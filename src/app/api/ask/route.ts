import { NextRequest } from "next/server";
import { assistantConfig, openRouterKey, openRouterModel } from "@/lib/assistant/config";
import { KB_CHUNKS } from "@/lib/assistant/kb-data";
import { buildContext, retrieve } from "@/lib/assistant/kb";
import { buildMessages, type ChatTurn } from "@/lib/assistant/prompt";
import { validateAskRequest } from "@/lib/assistant/validate";
import { createRateLimiter } from "@/lib/assistant/ratelimit";
import {
  FALLBACK_ANSWER,
  answerFromCompletion,
  wantsJsonResponse,
} from "@/lib/assistant/json-mode";
import { siteUrl } from "@/lib/site";

const limiter = createRateLimiter({
  limit: assistantConfig.rateLimit,
  windowMs: assistantConfig.rateWindowMs,
});

const FALLBACK_SUGGESTIONS = [
  { q: "What is his work experience?", route: "/about" },
  { q: "Explain the architecture of AURA.", route: "/projects/aura" },
  { q: "What has he published?", route: "/research/insulator-fault-detection" },
  { q: "Who are the authors of the IEEE paper?", route: "/research/insulator-fault-detection" },
];

function sse(data: string): string {
  return `data: ${data}\n\n`;
}

function clientIp(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    req.headers.get("x-real-ip") ??
    "unknown"
  );
}

async function jsonAnswer(
  controller: AbortController,
  timeout: ReturnType<typeof setTimeout>,
  context: string,
  sources: Array<{ title: string; route: string }>,
  message: string,
  history: ChatTurn[],
): Promise<Response> {
  try {
    const upstream = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${openRouterKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": siteUrl,
        "X-Title": "Portfolio assistant",
      },
      body: JSON.stringify({
        model: openRouterModel,
        stream: false,
        max_tokens: assistantConfig.maxOutputTokens,
        messages: buildMessages([...history, { role: "user", content: message }], context),
      }),
    });
    const answer = upstream.ok
      ? await upstream.json().then(answerFromCompletion, () => null)
      : null;
    if (!answer) {
      return Response.json(
        { error: "The assistant is unavailable right now — browse the case studies or get in touch." },
        { status: 502 },
      );
    }
    return Response.json({ answer, sources });
  } catch {
    return Response.json({ error: "The assistant timed out — please try again." }, { status: 504 });
  } finally {
    clearTimeout(timeout);
  }
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const validated = validateAskRequest(body);
  if (!validated.ok) {
    return Response.json({ error: validated.error }, { status: 400 });
  }
  const { message, history } = validated;
  const jsonMode = wantsJsonResponse(body);

  const rl = limiter.check(clientIp(req));
  if (!rl.ok) {
    return Response.json(
      { error: "Too many questions too quickly — please wait a minute and try again." },
      { status: 429 },
    );
  }

  const { chunks, topScore } = retrieve(message, KB_CHUNKS, assistantConfig.maxChunks);
  if (topScore < assistantConfig.minScore || chunks.length === 0) {
    if (jsonMode) {
      return Response.json({
        answer: FALLBACK_ANSWER,
        sources: [],
        fallback: true,
        suggestions: FALLBACK_SUGGESTIONS,
      });
    }
    return Response.json({
      fallback: true,
      message: FALLBACK_ANSWER,
      suggestions: FALLBACK_SUGGESTIONS,
    });
  }

  if (!openRouterKey) {
    return Response.json(
      {
        error:
          "The assistant is unavailable right now — browse the case studies or get in touch.",
      },
      { status: 503 },
    );
  }

  const context = buildContext(chunks, assistantConfig.wordBudget);
  const seen = new Set<string>();
  const sources = chunks
    .map((c) => ({ title: c.sourceTitle, route: c.sourceRoute }))
    .filter((s) => (seen.has(s.route) ? false : (seen.add(s.route), true)));

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), assistantConfig.requestTimeoutMs);
  if (jsonMode) {
    return jsonAnswer(controller, timeout, context, sources, message, history);
  }
  let upstream: Response;
  try {
    upstream = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${openRouterKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": siteUrl,
        "X-Title": "Portfolio assistant",
      },
      body: JSON.stringify({
        model: openRouterModel,
        stream: true,
        max_tokens: assistantConfig.maxOutputTokens,
        messages: buildMessages([...history, { role: "user", content: message }], context),
      }),
    });
  } catch {
    clearTimeout(timeout);
    return Response.json({ error: "The assistant timed out — please try again." }, { status: 504 });
  }
  clearTimeout(timeout);

  if (!upstream.ok || !upstream.body) {
    return Response.json(
      { error: "The assistant is unavailable right now — browse the case studies or get in touch." },
      { status: 502 },
    );
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(ctrl) {
      const reader = upstream.body!.getReader();
      const decoder = new TextDecoder();
      let buf = "";
      try {
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          buf += decoder.decode(value, { stream: true });
          const lines = buf.split("\n");
          buf = lines.pop() ?? "";
          for (const line of lines) {
            const t = line.trim();
            if (!t.startsWith("data:")) continue;
            const payload = t.slice(5).trim();
            if (payload === "[DONE]") continue;
            try {
              const delta = JSON.parse(payload).choices?.[0]?.delta?.content;
              if (typeof delta === "string" && delta) {
                ctrl.enqueue(encoder.encode(sse(JSON.stringify({ token: delta }))));
              }
            } catch {
              // ignore malformed SSE lines
            }
          }
        }
        ctrl.enqueue(encoder.encode(sse(JSON.stringify({ sources }))));
        ctrl.enqueue(encoder.encode("data: [DONE]\n\n"));
      } finally {
        ctrl.close();
      }
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache" },
  });
}
