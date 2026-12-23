// Parses the assistant's plain-text answer into text and link segments.
// Only internal site routes become links. An absolute URL (the model sometimes
// invents a domain) is reduced to its path when that path is a site route;
// anything else is shown as plain text, so the widget never sends visitors off-site.
export type Segment = { kind: "text"; text: string } | { kind: "link"; text: string; href: string };

const SITE_ROUTE = /^\/(about|contact|projects|research|writing|resume)(\/[a-z0-9-]+)?\/?$/;

export function toInternalRoute(href: string): string | null {
  let path = href.trim();
  if (/^https?:\/\//i.test(path)) {
    try {
      path = new URL(path).pathname;
    } catch {
      return null;
    }
  }
  path = path.replace(/[?#].*$/, "");
  if (!SITE_ROUTE.test(path)) return null;
  return path.length > 1 ? path.replace(/\/$/, "") : path;
}

export function parseAnswer(text: string): Segment[] {
  const out: Segment[] = [];
  const re = /\[([^\]\n]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  for (const m of text.matchAll(re)) {
    const idx = m.index ?? 0;
    if (idx > last) out.push({ kind: "text", text: text.slice(last, idx) });
    const route = toInternalRoute(m[2]);
    out.push(route ? { kind: "link", text: m[1], href: route } : { kind: "text", text: m[1] });
    last = idx + m[0].length;
  }
  if (last < text.length) out.push({ kind: "text", text: text.slice(last) });
  // Drop markdown emphasis markers so answers read cleanly as plain text.
  return out.map((s) => (s.kind === "text" ? { ...s, text: s.text.replace(/\*\*|__/g, "") } : s));
}

export function splitParagraphs(text: string): string[] {
  return text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
}
