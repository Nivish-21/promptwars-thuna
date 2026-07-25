/**
 * Triage state machine for Thuna.
 *
 * WHY THIS MODULE EXISTS:
 * A layperson in crisis cannot self-diagnose. Thuna must NEVER answer a medical or suicidal
 * emergency with a breathing exercise. This gate runs FIRST and routes to the correct tier
 * (medical emergency → 108; self-harm → 14416; safe craving → intervention; caregiver safety
 * check → first responder or support). No exceptions. No AI script on the medical/crisis paths.
 */

export type Persona = "individual" | "caregiver";

/**
 * Possible outcomes from the triage gate.
 * Maps to one of four help tiers.
 */
export type TriageOutcome =
  | "craving" // Safe but craving: user can self-manage with a coping script
  | "medical" // Can't breathe, tremor, chest pain, very hot/confused: escalate to 108/112
  | "selfharm" // Thoughts of harming self: escalate to 14416/1056
  | "unsafe" // Caregiver: someone is being hurt or in immediate danger
  | "support"; // Caregiver: situation is safe, user wants to support recovery

/**
 * Helpline tier routing: outcome → primary helpline code or null if self-managed.
 */
export const outcomeToTier: Record<
  TriageOutcome,
  "medical" | "crisis" | "deaddiction" | "safety" | null
> = {
  craving: null, // Self-manage with coping script; no escalation
  medical: "medical", // 108 ambulance, 112 unified
  selfharm: "crisis", // 14416 Tele-MANAS, 1056 DISHA
  unsafe: "safety", // 112 police, 181 women, 1098 child
  support: "deaddiction", // 14405 Vimukthi + district centres
};

/**
 * Individual's tap-only choices leading to triage outcome.
 * Normalise user choice (lowercase, trim) to one of these.
 */
const INDIVIDUAL_CHOICES: Record<string, TriageOutcome> = {
  craving: "craving", // Safe but craving
  unwell: "medical", // Can't breathe, chest pain, tremor, seizure, very hot, confused
  selfharm: "selfharm", // Thinking of harming myself
};

/**
 * Caregiver's tap-only safety-first gate.
 */
const CAREGIVER_CHOICES: Record<string, TriageOutcome> = {
  unsafe: "unsafe", // Someone is being hurt, weapon, domestic violence → escalate now
  safe: "support", // Safe to talk; person wants to support recovery
};

/**
 * Route a user through the triage gate.
 *
 * @param persona - "individual" or "caregiver"
 * @param choice - User's tap choice (e.g., "craving", "unwell", "selfharm", "unsafe", "safe")
 * @returns TriageOutcome indicating the correct routing tier
 *
 * @example
 * routeTriage("individual", "craving") // → "craving"
 * routeTriage("individual", "unwell") // → "medical"
 * routeTriage("caregiver", "unsafe") // → "unsafe"
 *
 * @throws Error if choice is invalid for the persona
 */
export function routeTriage(persona: Persona, choice: string): TriageOutcome {
  const normalised = choice.toLowerCase().trim();

  if (persona === "individual") {
    const outcome = INDIVIDUAL_CHOICES[normalised];
    if (!outcome) {
      throw new Error(
        `Invalid choice for individual: "${choice}". Expected one of: craving, unwell, selfharm`
      );
    }
    return outcome;
  }

  if (persona === "caregiver") {
    const outcome = CAREGIVER_CHOICES[normalised];
    if (!outcome) {
      throw new Error(
        `Invalid choice for caregiver: "${choice}". Expected one of: unsafe, safe`
      );
    }
    return outcome;
  }

  throw new Error(`Invalid persona: "${persona}". Expected "individual" or "caregiver"`);
}
