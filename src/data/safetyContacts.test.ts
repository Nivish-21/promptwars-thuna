import { describe, expect, it } from "vitest";
import { HELPLINES, helplinesForTier } from "./helplines";
import { KNOWLEDGE_BASE } from "./knowledge";

describe("current safety contacts", () => {
  it("routes mental-health crises to Tele-MANAS and DISHA", () => {
    expect(
      helplinesForTier("crisis").map((helpline) => helpline.number),
    ).toEqual(["14416", "1056"]);
  });

  it("does not expose the superseded standalone KIRAN number", () => {
    const publicSafetyData = JSON.stringify({ HELPLINES, KNOWLEDGE_BASE });

    expect(publicSafetyData).not.toContain("KIRAN");
    expect(publicSafetyData).not.toContain("1800-599-0019");
  });
});
