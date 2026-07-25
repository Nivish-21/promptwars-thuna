import { describe, it, expect } from "vitest";
import { aiRequestSchema, SITUATION_MAX, TAGS_MAX } from "./aiSchema";

const valid = {
  mode: "coping",
  persona: "individual",
  lang: "en",
  situation: "I have a strong craving right now",
  tags: ["trigger:work-stress"],
};

describe("aiRequestSchema", () => {
  it("accepts a well-formed request", () => {
    const result = aiRequestSchema.safeParse(valid);
    expect(result.success).toBe(true);
  });

  it("accepts a request with no tags (tags optional)", () => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { tags: _tags, ...noTags } = valid;
    expect(aiRequestSchema.safeParse(noTags).success).toBe(true);
  });

  it("rejects an unknown mode", () => {
    const result = aiRequestSchema.safeParse({
      ...valid,
      mode: "intervention",
    });
    expect(result.success).toBe(false);
  });

  it("rejects an unknown persona", () => {
    expect(
      aiRequestSchema.safeParse({ ...valid, persona: "doctor" }).success,
    ).toBe(false);
  });

  it("rejects an unknown language", () => {
    expect(aiRequestSchema.safeParse({ ...valid, lang: "fr" }).success).toBe(
      false,
    );
  });

  it("rejects an empty situation", () => {
    expect(
      aiRequestSchema.safeParse({ ...valid, situation: "   " }).success,
    ).toBe(false);
  });

  it("caps situation length at SITUATION_MAX", () => {
    const tooLong = "a".repeat(SITUATION_MAX + 1);
    expect(
      aiRequestSchema.safeParse({ ...valid, situation: tooLong }).success,
    ).toBe(false);
  });

  it("caps the number of tags at TAGS_MAX", () => {
    const tooMany = Array.from({ length: TAGS_MAX + 1 }, (_, i) => `t${i}`);
    expect(aiRequestSchema.safeParse({ ...valid, tags: tooMany }).success).toBe(
      false,
    );
  });

  it("rejects a missing situation field", () => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { situation: _s, ...noSituation } = valid;
    expect(aiRequestSchema.safeParse(noSituation).success).toBe(false);
  });
});
