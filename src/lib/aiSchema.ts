/**
 * Shared contract for the POST /api/ai route.
 *
 * This is the ONE seam between the backend (this file + gemini.ts + api/ai/route.ts)
 * and the UI layer. The request schema is the security boundary: every field is
 * validated and capped here before any of it reaches the prompt builder or Gemini.
 *
 * Modes/personas/langs mirror the unions in prompts.ts. Keeping them as literal
 * arrays lets zod validate at runtime; the route relies on TypeScript to prove the
 * parsed values are assignable to buildPrompt's parameters.
 */

import { z } from "zod";

export const AI_MODES = ["coping", "script", "companion", "education"] as const;
export const PERSONAS = ["individual", "caregiver"] as const;
export const LANGS = ["en", "ml"] as const;

/** Max characters of user-typed situation text we forward to the AI. */
export const SITUATION_MAX = 500;
/** Max non-identifying context tags the app may attach. */
export const TAGS_MAX = 6;
/** Max characters per tag. */
export const TAG_MAX = 40;

export const aiRequestSchema = z.object({
  mode: z.enum(AI_MODES),
  persona: z.enum(PERSONAS),
  lang: z.enum(LANGS),
  situation: z.string().trim().min(1).max(SITUATION_MAX),
  tags: z.array(z.string().trim().max(TAG_MAX)).max(TAGS_MAX).optional(),
});

export type AiRequest = z.infer<typeof aiRequestSchema>;

/** Success body returned by POST /api/ai. */
export interface AiResponse {
  /** Safe, post-filter text to render (text only — never as HTML). */
  text: string;
  /** True if the input tripped a crisis signal; UI should surface helplines. */
  crisis: boolean;
  /** True if the AI output was blocked and replaced with a safety fallback. */
  blocked: boolean;
}
