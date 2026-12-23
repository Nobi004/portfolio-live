// src/lib/__tests__/delivery-steps.test.ts
import { describe, expect, it } from "vitest";
import profile from "../../content/profile.json";
import { DELIVERY_STEPS } from "../../components/content/delivery-steps";

type Job = { title: string; points: Array<{ text: string }> };

const normalize = (text: string) => text.toLowerCase().replace(/\.$/, "").trim();

// Only the Team Lead job and the Independent builds entry may supply examples.
const allowedText = (profile.experience as Job[])
  .filter((job) => /Team Lead|Independent AI Engineer/.test(job.title))
  .flatMap((job) => job.points.map((point) => normalize(point.text)))
  .join(" \n ");

describe("delivery steps", () => {
  it("lists the five steps in order", () => {
    expect(DELIVERY_STEPS.map((s) => s.step)).toEqual([
      "Discovery",
      "Scope",
      "Build",
      "Deploy",
      "Handoff",
    ]);
  });

  it.each(DELIVERY_STEPS.map((s) => [s.step, s.example] as const))(
    "%s example is a verbatim fragment of profile.json",
    (_step, example) => {
      expect(example.split(/\s+/).length).toBeLessThanOrEqual(12);
      expect(allowedText).toContain(normalize(example));
    },
  );
});
