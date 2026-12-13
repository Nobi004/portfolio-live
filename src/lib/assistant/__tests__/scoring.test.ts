import { describe, expect, it } from "vitest";
import { buildContext, retrieve, tokenize, type KbChunk } from "../kb";

const CHUNKS: KbChunk[] = [
  { sourceRoute: "/projects/aura", sourceTitle: "AURA", heading: "Overview", text: "Personal AI agent runtime exploring how to coordinate tools while keeping execution control" },
  { sourceRoute: "/projects/aura", sourceTitle: "AURA", heading: "Architecture", text: "runtime kernel orchestration governance execution events" },
  { sourceRoute: "/about", sourceTitle: "About", heading: "Experience: Team Lead", text: "Led a client delivery team and built AI features" },
  { sourceRoute: "/projects/other", sourceTitle: "Other project", heading: "Problem", text: "manual work slowed the team" },
  { sourceRoute: "/writing/x", sourceTitle: "Other", heading: "", text: "completely unrelated baking recipes" },
];

describe("tokenize", () => {
  it("lowercases, drops stopwords and short tokens", () => {
    expect(tokenize("What IS the AURA runtime?")).toContain("aura");
    expect(tokenize("What IS the AURA runtime?")).not.toContain("what");
  });
});

describe("retrieve", () => {
  it("ranks the overlapping chunk first", () => {
    const r = retrieve("Explain the AURA runtime kernel architecture", CHUNKS, 4);
    expect(r.chunks[0].sourceRoute).toBe("/projects/aura");
    expect(r.topScore).toBeGreaterThan(0);
  });
  it("matches plurals and -ic adjectives to their stems", () => {
    const r = retrieve("What agentic systems has he built?", CHUNKS, 4);
    expect(r.chunks[0].sourceRoute).toBe("/projects/aura");
    expect(r.topScore).toBeGreaterThan(0);
  });
  it("sends career questions to the experience section", () => {
    expect(retrieve("What is his work experience?", CHUNKS, 4).chunks[0].sourceRoute).toBe("/about");
    expect(retrieve("Where has he worked?", CHUNKS, 4).chunks[0].sourceRoute).toBe("/about");
  });
  it("returns empty chunks and zero score for unrelated queries", () => {
    const r = retrieve("quantum banana teleportation zebra", CHUNKS, 4);
    expect(r.chunks).toEqual([]);
    expect(r.topScore).toBe(0);
  });
});

describe("buildContext", () => {
  it("stays within the word budget", () => {
    const ctx = buildContext(CHUNKS, 5);
    expect(ctx.split(/\s+/).length).toBeLessThanOrEqual(20);
  });
});
