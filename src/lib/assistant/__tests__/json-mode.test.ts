import { describe, expect, it } from "vitest";
import { answerFromCompletion, wantsJsonResponse } from "../json-mode";

describe("wantsJsonResponse", () => {
  it("is true only when stream is exactly false", () => {
    expect(wantsJsonResponse({ message: "hi", stream: false })).toBe(true);
    expect(wantsJsonResponse({ message: "hi", stream: true })).toBe(false);
    expect(wantsJsonResponse({ message: "hi" })).toBe(false);
    expect(wantsJsonResponse({ message: "hi", stream: "false" })).toBe(false);
    expect(wantsJsonResponse(null)).toBe(false);
  });
});

describe("answerFromCompletion", () => {
  it("returns trimmed assistant content", () => {
    const data = { choices: [{ message: { role: "assistant", content: "  Fourteen people.  " } }] };
    expect(answerFromCompletion(data)).toBe("Fourteen people.");
  });
  it("returns null for empty or malformed completions", () => {
    expect(answerFromCompletion({ choices: [{ message: { content: "   " } }] })).toBeNull();
    expect(answerFromCompletion({ choices: [] })).toBeNull();
    expect(answerFromCompletion({ error: "boom" })).toBeNull();
    expect(answerFromCompletion(null)).toBeNull();
  });
});
