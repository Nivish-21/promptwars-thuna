import { describe, it, expect } from "vitest";
import {
  routeTriage,
  outcomeToTier,
  type Persona,
  type TriageOutcome,
} from "./triage";

describe("triage", () => {
  describe("routeTriage — individual persona", () => {
    it("routes 'craving' to craving outcome", () => {
      expect(routeTriage("individual", "craving")).toBe("craving");
    });

    it("routes 'unwell' to medical outcome", () => {
      expect(routeTriage("individual", "unwell")).toBe("medical");
    });

    it("routes 'selfharm' to selfharm outcome", () => {
      expect(routeTriage("individual", "selfharm")).toBe("selfharm");
    });

    it("is case-insensitive", () => {
      expect(routeTriage("individual", "CRAVING")).toBe("craving");
      expect(routeTriage("individual", "Unwell")).toBe("medical");
      expect(routeTriage("individual", "SELFHARM")).toBe("selfharm");
    });

    it("trims whitespace", () => {
      expect(routeTriage("individual", "  craving  ")).toBe("craving");
      expect(routeTriage("individual", "\tunwell\n")).toBe("medical");
    });

    it("throws on invalid choice", () => {
      expect(() => routeTriage("individual", "invalid")).toThrow(
        /Invalid choice for individual/
      );
      expect(() => routeTriage("individual", "unsafe")).toThrow(
        /Invalid choice for individual/
      );
    });
  });

  describe("routeTriage — caregiver persona", () => {
    it("routes 'unsafe' to unsafe outcome", () => {
      expect(routeTriage("caregiver", "unsafe")).toBe("unsafe");
    });

    it("routes 'safe' to support outcome", () => {
      expect(routeTriage("caregiver", "safe")).toBe("support");
    });

    it("is case-insensitive", () => {
      expect(routeTriage("caregiver", "UNSAFE")).toBe("unsafe");
      expect(routeTriage("caregiver", "Safe")).toBe("support");
    });

    it("trims whitespace", () => {
      expect(routeTriage("caregiver", "  unsafe  ")).toBe("unsafe");
      expect(routeTriage("caregiver", "\nsafe\t")).toBe("support");
    });

    it("throws on invalid choice", () => {
      expect(() => routeTriage("caregiver", "invalid")).toThrow(
        /Invalid choice for caregiver/
      );
      expect(() => routeTriage("caregiver", "craving")).toThrow(
        /Invalid choice for caregiver/
      );
    });
  });

  describe("routeTriage — invalid persona", () => {
    it("throws on unrecognised persona", () => {
      expect(() =>
        routeTriage("invalid" as Persona, "craving")
      ).toThrow(/Invalid persona/);
    });
  });

  describe("outcomeToTier mapping", () => {
    it("maps craving to null (self-manage)", () => {
      expect(outcomeToTier["craving"]).toBe(null);
    });

    it("maps medical to 'medical' tier", () => {
      expect(outcomeToTier["medical"]).toBe("medical");
    });

    it("maps selfharm to 'crisis' tier", () => {
      expect(outcomeToTier["selfharm"]).toBe("crisis");
    });

    it("maps unsafe to 'safety' tier", () => {
      expect(outcomeToTier["unsafe"]).toBe("safety");
    });

    it("maps support to 'deaddiction' tier", () => {
      expect(outcomeToTier["support"]).toBe("deaddiction");
    });

    it("contains all outcomes", () => {
      const outcomes: TriageOutcome[] = [
        "craving",
        "medical",
        "selfharm",
        "unsafe",
        "support",
      ];
      outcomes.forEach((outcome) => {
        expect(outcomeToTier).toHaveProperty(outcome);
      });
    });
  });

  describe("truth table: all persona + choice branches", () => {
    const individualChoices: Array<[string, TriageOutcome]> = [
      ["craving", "craving"],
      ["unwell", "medical"],
      ["selfharm", "selfharm"],
    ];

    const caregiverChoices: Array<[string, TriageOutcome]> = [
      ["unsafe", "unsafe"],
      ["safe", "support"],
    ];

    individualChoices.forEach(([choice, expectedOutcome]) => {
      it(`individual + "${choice}" → "${expectedOutcome}" → tier "${outcomeToTier[expectedOutcome]}"`, () => {
        const outcome = routeTriage("individual", choice);
        expect(outcome).toBe(expectedOutcome);
        expect(outcomeToTier[outcome]).toBeDefined();
      });
    });

    caregiverChoices.forEach(([choice, expectedOutcome]) => {
      it(`caregiver + "${choice}" → "${expectedOutcome}" → tier "${outcomeToTier[expectedOutcome]}"`, () => {
        const outcome = routeTriage("caregiver", choice);
        expect(outcome).toBe(expectedOutcome);
        expect(outcomeToTier[outcome]).toBeDefined();
      });
    });
  });
});
