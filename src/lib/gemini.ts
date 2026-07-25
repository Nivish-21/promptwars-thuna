/**
 * Server-only Gemini client.
 *
 * The API key lives ONLY in server env (GEMINI_API_KEY, never NEXT_PUBLIC_). The
 * `server-only` import makes any accidental client import a build error, so the key
 * cannot leak into a browser bundle.
 *
 * One exported helper, `generate()`, takes a PromptPair (system + user) from
 * prompts.ts and returns plain text. Response length is capped to keep replies short,
 * speakable, and cost-bounded on the free tier.
 */

import "server-only";
import { GoogleGenerativeAI } from "@google/generative-ai";
import type { PromptPair } from "./prompts";

const MODEL = "gemini-2.0-flash";
const MAX_OUTPUT_TOKENS = 300;
const TEMPERATURE = 0.7;

function getClient(): GoogleGenerativeAI {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    // Explicit boundary error; the route maps this to a generic 502 so no
    // configuration detail leaks to the client.
    throw new Error("GEMINI_API_KEY is not configured");
  }
  return new GoogleGenerativeAI(key);
}

/**
 * Generate a completion from a hardened PromptPair. The system guardrails are
 * passed as `systemInstruction`; only the delimited user situation goes in the
 * content body. Throws on missing key, transport failure, or empty output.
 */
export async function generate(prompt: PromptPair): Promise<string> {
  const model = getClient().getGenerativeModel({
    model: MODEL,
    systemInstruction: prompt.system,
    generationConfig: {
      maxOutputTokens: MAX_OUTPUT_TOKENS,
      temperature: TEMPERATURE,
    },
  });

  const result = await model.generateContent(prompt.user);
  const text = result.response.text().trim();
  if (!text) {
    throw new Error("Empty response from Gemini");
  }
  return text;
}
