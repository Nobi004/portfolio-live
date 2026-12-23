import { describe, expect, it } from "vitest";
import { parseAnswer, splitParagraphs, toInternalRoute } from "../links";

describe("assistant answer links", () => {
  it("keeps internal routes", () => {
    expect(toInternalRoute("/projects/aura")).toBe("/projects/aura");
    expect(toInternalRoute("/about")).toBe("/about");
    expect(toInternalRoute("/resume")).toBe("/resume");
  });

  it("reduces invented absolute URLs to the site route", () => {
    expect(toInternalRoute("https://www.example.com/projects/aura")).toBe("/projects/aura");
  });

  it("refuses off-site or unknown targets", () => {
    expect(toInternalRoute("https://evil.example/login")).toBeNull();
    expect(toInternalRoute("javascript:alert(1)")).toBeNull();
    expect(toInternalRoute("/admin")).toBeNull();
  });

  it("splits text and links and strips bold markers", () => {
    const segs = parseAnswer("See **AURA** [AURA](/projects/aura) and [x](https://evil.example/a).");
    expect(segs).toEqual([
      { kind: "text", text: "See AURA " },
      { kind: "link", text: "AURA", href: "/projects/aura" },
      { kind: "text", text: " and " },
      { kind: "text", text: "x" },
      { kind: "text", text: "." },
    ]);
  });

  it("splits paragraphs on blank lines", () => {
    expect(splitParagraphs("a\n\nb\n\n\nc")).toEqual(["a", "b", "c"]);
  });
});
