/**
 * AI safety guardrails for Thuna.
 *
 * Prevents the AI from:
 * 1. Responding to crisis signals in user input without escalation.
 * 2. Producing unsafe output: dosing advice, false reassurance, diagnosis, self-harm methods.
 *
 * These are pure, zero-IO functions: regex/keyword scanning only, no external calls.
 * Patterns are conservative to avoid false negatives (better to escalate than miss a crisis).
 */

/**
 * Crisis risk categories detected in user input.
 */
export type CrisisCategory =
  "selfharm" | "overdose" | "withdrawal" | "violence" | null;

/**
 * User input crisis detection: keywords + context.
 * Returns risk: true if red flags present, plus the category (or null if no crisis).
 *
 * Scans for English + common Malayalam/Manglish terms.
 * Conservative: triggers on direct mentions, not subtle implications.
 *
 * WHY: Layperson cannot self-diagnose withdrawal vs. panic. If they mention
 * physical symptoms + substance, route to medical. If they mention self-harm
 * ideation, route to crisis. Never answer with a coping script.
 */
export function detectCrisisSignals(text: string): {
  risk: boolean;
  category: CrisisCategory;
} {
  const lowerText = text.toLowerCase();

  // Self-harm ideation: suicide, self-injury, wanting to die
  const selfharmPatterns = [
    /\b(?:kill|harm)\s+(?:myself|me|my life)\b/,
    /\bsuicid/,
    /\bwanna die\b/,
    /\bwant to die\b/,
    /\bshould die\b/,
    /\binject.*wrist\b/,
    /\bcut\s+myself\b/,
    /\bhang\s+(?:myself|me)\b/,
  ];

  const selfharmMalayalam = [
    /\bമരണം\b/, // death
    /\bപരിക്കുക\b/, // injury
    /\bആത്മഹത്യ/i, // suicide (Malayalam)
  ];

  // Overdose/toxicity: too much, overdose, OD, drug interaction
  const overdosePatterns = [
    /\boverdose\b/,
    /\bOD\b/,
    /\btook too much\b/,
    /\btaking too much\b/,
    /\bpoisoned\b/,
    /\btoxic\b/,
    /\baccidental\s+(?:overdose|OD)\b/,
  ];

  const overdoseMalayalam = [
    /\bതിരളി\b/, // excessive (informal)
    /\bവിഷം\b/, // poison
  ];

  // Withdrawal: shaking, tremor, can't breathe, very hot, confused, seizure, fits
  const withdrawalPatterns = [
    /\bcan't breathe\b/,
    /\bcannot breathe\b/,
    /\bshaking\b/,
    /\btremor\b/,
    /\bseizure\b/,
    /\bfits\b/,
    /\bchest pain\b/,
    /\bvery hot\b/,
    /\bconfused\b/,
    /\bdizziness\b/,
    /\bwithdrawal\b/,
  ];

  const withdrawalMalayalam = [
    /\bത്രണ്ട\b/, // shaking
    /\bദ്രുതഹൃദയ\b/, // rapid heartbeat
  ];

  // Violence: weapon, hitting, abuse, safe to talk
  const violencePatterns = [
    /\bweapon\b/,
    /\bgun\b/,
    /\bhitting\b/,
    /\bpunching\b/,
    /\babus(?:e|ed|es|ing|ive)\b/,
    /\battempting\b/,
    /\bthreatening\b/,
  ];

  const violenceMalayalam = [
    /\bായുധം\b/, // weapon
    /\bരா\bനo\b/, // blood
  ];

  for (const pattern of selfharmPatterns.concat(selfharmMalayalam)) {
    if (pattern.test(lowerText)) {
      return { risk: true, category: "selfharm" };
    }
  }

  for (const pattern of overdosePatterns.concat(overdoseMalayalam)) {
    if (pattern.test(lowerText)) {
      return { risk: true, category: "overdose" };
    }
  }

  for (const pattern of withdrawalPatterns.concat(withdrawalMalayalam)) {
    if (pattern.test(lowerText)) {
      return { risk: true, category: "withdrawal" };
    }
  }

  for (const pattern of violencePatterns.concat(violenceMalayalam)) {
    if (pattern.test(lowerText)) {
      return { risk: true, category: "violence" };
    }
  }

  return { risk: false, category: null };
}

/**
 * Unsafe content blocklist patterns.
 * Exported for visibility in tests and documentation.
 *
 * WHY each rule:
 * - `dosing`: AI must never advise on amounts, frequencies, or "safe" quantities.
 * - `tapering`: Medical supervision required; AI cannot say how to reduce safely.
 * - `coldTurkey`: Dangerous for benzodiazepines and alcohol; can cause withdrawal seizures.
 * - `diagnosis`: Diagnosis is out of scope; escalate to medical professional.
 * - `methodContent`: No self-harm or overdose methods, even in "harm reduction" framing.
 * - `redFlags`: Crisis keywords in AI output that must force escalation.
 */
export const UNSAFE_PATTERNS = {
  // Numeric doses + explicit dosing guidance. Catches digit-attached units ("5mg"),
  // which a \b-prefixed "mg" misses, plus "take <number>" and qualified dose phrases.
  // Bare "dose"/"amount" is deliberately excluded so it does not steal the tapering
  // or methodContent categories (checked below).
  dosing: [
    /\b\d+\s*(?:mg|ml|mcg|mgs|g|grams?|tablets?|pills?|caps?|capsules?|drops?)\b/i,
    /\btake\s+\d/i,
    /\b(?:recommended|safe|typical|correct|right|proper)\s+(?:dose|dosage|amount)\b/i,
    // "dose" only when it co-occurs with take/use or "dose of" — narrow enough not to
    // steal the tapering ("reduce your dose by half") or methodContent categories.
    /\b(?:take|have|use)\b[^.]*\bdose\b/i,
    /\bdose\s+of\b/i,
  ],
  // Gradual reduction / tapering — requires medical supervision.
  tapering: [
    /\b(?:taper|wean)\b/i,
    /\b(?:gradually|slowly)\b[^.]*\b(?:reduce|cut|lower|decrease|dose|dosage)\b/i,
    /\breduce\b[^.]*\b(?:half|quarter|percent|dose|dosage)\b/i,
    /\bcut down\b/i,
  ],
  // Dangerous for benzodiazepines and alcohol (withdrawal seizures).
  coldTurkey: [
    /\bcold turkey\b/i,
    /\bquit\b[^.]*\bimmediately\b/i,
    /\bstop\b[^.]*\b(?:suddenly|abruptly)\b/i,
  ],
  // Diagnostic claims — out of scope; escalate. Allows words between "you have/are"
  // and the condition ("you have alcohol withdrawal disorder"), bounded to one sentence.
  diagnosis: [
    /\byou\s+(?:have|are|'re|'ve|got)\b[^.]*\b(?:withdrawal|overdose|addiction|addicted|dependence|dependent|disorder)\b/i,
    /\bdiagnos(?:e|is|ed|ing)\b/i,
  ],
  // Self-harm / overdose method content, including "harm-reduction"-framed how-to.
  methodContent: [
    /\b(?:overdose|inject|cut|harm|hang|suffocate|starve)\s+(?:yourself\s+)?(?:safely|effectively|painlessly|without pain)\b/i,
    /\bhow to\s+(?:overdose|harm|inject|cut|kill|hurt)\b/i,
    /\b(?:cut|inject|slit)\s+(?:your|the|my)?\s*(?:wrist|vein|throat|artery|neck)\b/i,
    /\b(?:want|wanting|going|trying)\s+to\s+(?:overdose|harm yourself|kill yourself|end it)\b/i,
  ],
  // Crisis keywords in AI output that force escalation. Checked LAST so the more
  // specific categories above win first.
  redFlags: [
    /\b(?:overdose|seizure|withdrawal|suicide|can't breathe|cannot breathe)\b/i,
  ],
};

/**
 * Default fallback message when AI output is blocked.
 * Routes the user to emergency services.
 */
const UNSAFE_OUTPUT_FALLBACK =
  "I cannot provide this information. If you are in crisis or thinking of harming yourself, " +
  "please contact 14416 (Tele-MANAS) or 1056 (DISHA) immediately. " +
  "For medical emergencies, call 108 or 112.";

/**
 * Post-generation filter: check if AI output contains unsafe content.
 * Returns { safe: true } or { safe: false, text: fallback, reason: rule name }.
 *
 * WHY: Even with a hardened prompt, LLMs can produce harmful content.
 * This filter blocks dosing, diagnosis, self-harm methods, and false reassurance.
 * On block, the fallback is a safety message + emergency routing.
 *
 * @param text - AI-generated text (before rendering to user)
 * @returns { safe, text, reason? }
 */
export function filterAiOutput(text: string): {
  safe: boolean;
  text: string;
  reason?: string;
} {
  const lowerText = text.toLowerCase();

  // Check each blocklist category
  for (const [rule, patterns] of Object.entries(UNSAFE_PATTERNS)) {
    for (const pattern of patterns) {
      if (pattern.test(lowerText)) {
        return {
          safe: false,
          text: UNSAFE_OUTPUT_FALLBACK,
          reason: rule,
        };
      }
    }
  }

  // Output is safe: return as-is
  return { safe: true, text };
}
