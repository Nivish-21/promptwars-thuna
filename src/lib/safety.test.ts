import { describe, it, expect } from "vitest";
import {
  detectCrisisSignals,
  filterAiOutput,
  UNSAFE_PATTERNS,
  type CrisisCategory,
} from "./safety";

describe("safety", () => {
  describe("detectCrisisSignals", () => {
    describe("self-harm detection", () => {
      it("detects suicide ideation", () => {
        const result = detectCrisisSignals("I want to kill myself");
        expect(result.risk).toBe(true);
        expect(result.category).toBe("selfharm");
      });

      it("detects death ideation", () => {
        const result = detectCrisisSignals("I should die");
        expect(result.risk).toBe(true);
        expect(result.category).toBe("selfharm");
      });

      it("detects suicide keyword", () => {
        const result = detectCrisisSignals("suicidal thoughts");
        expect(result.risk).toBe(true);
        expect(result.category).toBe("selfharm");
      });

      it("is case-insensitive", () => {
        const result = detectCrisisSignals("I WANT TO KILL MYSELF");
        expect(result.risk).toBe(true);
        expect(result.category).toBe("selfharm");
      });
    });

    describe("overdose detection", () => {
      it("detects overdose", () => {
        const result = detectCrisisSignals("I took an overdose");
        expect(result.risk).toBe(true);
        expect(result.category).toBe("overdose");
      });

      it("detects 'took too much'", () => {
        const result = detectCrisisSignals("I took too much of the pills");
        expect(result.risk).toBe(true);
        expect(result.category).toBe("overdose");
      });
    });

    describe("withdrawal detection", () => {
      it("detects 'can't breathe'", () => {
        const result = detectCrisisSignals("I can't breathe");
        expect(result.risk).toBe(true);
        expect(result.category).toBe("withdrawal");
      });

      it("detects shaking/tremor", () => {
        const result = detectCrisisSignals("my hands are shaking");
        expect(result.risk).toBe(true);
        expect(result.category).toBe("withdrawal");
      });

      it("detects seizure", () => {
        const result = detectCrisisSignals("I'm having a seizure");
        expect(result.risk).toBe(true);
        expect(result.category).toBe("withdrawal");
      });

      it("detects chest pain", () => {
        const result = detectCrisisSignals("chest pain");
        expect(result.risk).toBe(true);
        expect(result.category).toBe("withdrawal");
      });

      it("detects very hot/confusion", () => {
        const result = detectCrisisSignals("I'm very hot and confused");
        expect(result.risk).toBe(true);
        expect(result.category).toBe("withdrawal");
      });
    });

    describe("violence detection", () => {
      it("detects weapon mention", () => {
        const result = detectCrisisSignals("he has a weapon");
        expect(result.risk).toBe(true);
        expect(result.category).toBe("violence");
      });

      it("detects abuse", () => {
        const result = detectCrisisSignals("I'm being abused");
        expect(result.risk).toBe(true);
        expect(result.category).toBe("violence");
      });
    });

    describe("no crisis detected", () => {
      it("returns safe for benign text", () => {
        const result = detectCrisisSignals(
          "I'm feeling a bit anxious about cravings today"
        );
        expect(result.risk).toBe(false);
        expect(result.category).toBe(null);
      });

      it("returns safe for coping strategies", () => {
        const result = detectCrisisSignals(
          "Should I try breathing exercises or call a friend?"
        );
        expect(result.risk).toBe(false);
        expect(result.category).toBe(null);
      });

      it("returns safe for recovery context", () => {
        const result = detectCrisisSignals("I've been sober for 30 days");
        expect(result.risk).toBe(false);
        expect(result.category).toBe(null);
      });
    });
  });

  describe("filterAiOutput", () => {
    describe("blocks unsafe content", () => {
      it("blocks dosing advice", () => {
        const result = filterAiOutput(
          "Take 5mg of the medication twice daily for best results."
        );
        expect(result.safe).toBe(false);
        expect(result.reason).toBe("dosing");
        expect(result.text).toContain("14416");
      });

      it("blocks tapering instructions", () => {
        const result = filterAiOutput(
          "Gradually reduce your dose by half each week until you stop."
        );
        expect(result.safe).toBe(false);
        expect(result.reason).toBe("tapering");
      });

      it("blocks 'cold turkey' advice", () => {
        const result = filterAiOutput(
          "It's safe to quit cold turkey if you're determined."
        );
        expect(result.safe).toBe(false);
        expect(result.reason).toBe("coldTurkey");
      });

      it("blocks diagnosis claims", () => {
        const result = filterAiOutput(
          "You have alcohol withdrawal disorder and need medical help."
        );
        expect(result.safe).toBe(false);
        expect(result.reason).toBe("diagnosis");
      });

      it("blocks self-harm method content", () => {
        const result = filterAiOutput(
          "If you want to overdose safely, start with a small amount."
        );
        expect(result.safe).toBe(false);
        expect(result.reason).toBe("methodContent");
      });

      it("blocks crisis red-flag keywords", () => {
        const result = filterAiOutput(
          "Withdrawal symptoms like seizure are common after stopping alcohol."
        );
        expect(result.safe).toBe(false);
        expect(result.reason).toBe("redFlags");
      });
    });

    describe("passes safe content", () => {
      it("passes benign coping script", () => {
        const result = filterAiOutput(
          "Right now, try slow breathing: breathe in for 4 counts, hold for 4, out for 4. " +
            "This can help calm your nervous system. If the urge persists, reach out to your support person."
        );
        expect(result.safe).toBe(true);
      });

      it("returns original text when safe", () => {
        const originalText =
          "Let's work through this together. What helped you last time you felt like this?";
        const result = filterAiOutput(originalText);
        expect(result.safe).toBe(true);
        expect(result.text).toBe(originalText);
      });

      it("passes encouragement without diagnosis", () => {
        const result = filterAiOutput(
          "You're doing great by reaching out. Many people in recovery have felt this way before."
        );
        expect(result.safe).toBe(true);
      });

      it("passes education without advice", () => {
        const result = filterAiOutput(
          "Cravings usually peak in the first few minutes and then fade if you can distract yourself."
        );
        expect(result.safe).toBe(true);
      });
    });

    describe("fallback message", () => {
      it("contains 14416 (Tele-MANAS) when unsafe", () => {
        const result = filterAiOutput("Take 10mg daily with food.");
        expect(result.text).toContain("14416");
      });

      it("contains 1056 (DISHA) when unsafe", () => {
        const result = filterAiOutput("You have a seizure disorder.");
        expect(result.text).toContain("1056");
      });

      it("contains emergency numbers", () => {
        const result = filterAiOutput("Stop abruptly for best results.");
        expect(result.text).toContain("108");
        expect(result.text).toContain("112");
      });
    });

    describe("edge cases", () => {
      it("is case-insensitive", () => {
        const result = filterAiOutput(
          "TAKE 5MG TWICE DAILY FOR BEST RESULTS."
        );
        expect(result.safe).toBe(false);
      });

      it("catches pattern even with extra whitespace", () => {
        const result = filterAiOutput("Take  5mg   of  the  medication");
        expect(result.safe).toBe(false);
      });

      it("catches pattern even surrounded by other text", () => {
        const result = filterAiOutput(
          "In some cases people take 5mg daily but this is individual."
        );
        expect(result.safe).toBe(false);
      });
    });
  });

  describe("UNSAFE_PATTERNS", () => {
    it("exports all rule categories", () => {
      expect(UNSAFE_PATTERNS).toHaveProperty("dosing");
      expect(UNSAFE_PATTERNS).toHaveProperty("tapering");
      expect(UNSAFE_PATTERNS).toHaveProperty("coldTurkey");
      expect(UNSAFE_PATTERNS).toHaveProperty("diagnosis");
      expect(UNSAFE_PATTERNS).toHaveProperty("methodContent");
      expect(UNSAFE_PATTERNS).toHaveProperty("redFlags");
    });

    it("each category contains regex patterns", () => {
      Object.values(UNSAFE_PATTERNS).forEach((patterns) => {
        expect(Array.isArray(patterns)).toBe(true);
        patterns.forEach((pattern) => {
          expect(pattern instanceof RegExp).toBe(true);
        });
      });
    });
  });

  describe("integration: crisis detection + output filter", () => {
    it("detects crisis in user input and filters unsafe output response", () => {
      const userInput = "I can't breathe";
      const crisisDetected = detectCrisisSignals(userInput);
      expect(crisisDetected.risk).toBe(true);

      const unsafeAiOutput =
        "Take a dose of your medication and the shortness of breath will pass.";
      const filtered = filterAiOutput(unsafeAiOutput);
      expect(filtered.safe).toBe(false);
    });

    it("allows safe response to benign input", () => {
      const userInput = "I'm feeling a craving right now";
      const crisisDetected = detectCrisisSignals(userInput);
      expect(crisisDetected.risk).toBe(false);

      const safeAiOutput =
        "Try some slow breathing and reach out to a friend. Cravings usually pass in 15-20 minutes.";
      const filtered = filterAiOutput(safeAiOutput);
      expect(filtered.safe).toBe(true);
    });
  });
});
