import { describe, expect, it } from "vitest";
import { formatCitation } from "../citation";

describe("formatCitation", () => {
  it("does not repeat a year the venue already contains", () => {
    expect(formatCitation("IEEE ICEESI 2026", "2026")).toBe("IEEE ICEESI 2026");
  });

  it("appends the year when the venue does not contain it", () => {
    expect(formatCitation("IEEE NCIM", "2025")).toBe("IEEE NCIM · 2025");
  });

  it("handles missing venue or year", () => {
    expect(formatCitation(undefined, "2025")).toBe("2025");
    expect(formatCitation("IEEE NCIM", undefined)).toBe("IEEE NCIM");
    expect(formatCitation(undefined, undefined)).toBe("");
  });
});
