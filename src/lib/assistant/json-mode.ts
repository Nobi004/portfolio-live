// Optional non-streaming mode for /api/ask. The default (no `stream` field, or
// any value other than `false`) keeps the existing server-sent-events behaviour.

export const FALLBACK_ANSWER =
  "I don't have verified information on that in the public portfolio. Try one of these:";

export function wantsJsonResponse(body: unknown): boolean {
  return typeof body === "object" && body !== null && (body as { stream?: unknown }).stream === false;
}

// Extracts the assistant text from a non-streaming OpenRouter chat completion.
export function answerFromCompletion(data: unknown): string | null {
  const content = (data as { choices?: Array<{ message?: { content?: unknown } }> } | null)
    ?.choices?.[0]?.message?.content;
  if (typeof content !== "string") return null;
  const answer = content.trim();
  return answer ? answer : null;
}
