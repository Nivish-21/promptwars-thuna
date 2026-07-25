/**
 * POST /api/ai — the single AI endpoint.
 *
 * Pipeline (order matters):
 *   1. Per-IP rate limit (cheap DoS / cost guard, best-effort in-memory).
 *   2. zod validation + payload cap (the security boundary — aiSchema.ts).
 *   3. Input crisis detection (informs the UI to surface helplines).
 *   4. buildPrompt (hardened, injection-resistant guardrails).
 *   5. generate (server-only Gemini; key never reaches the client).
 *   6. filterAiOutput (blocks unsafe output, forces safety fallback).
 *
 * Privacy: we never log prompt or response content. Only the user-typed situation
 * text + non-identifying tags ever reach this route; the safety plan and contacts
 * stay on the device and are never sent here (enforced client-side).
 */

import type { NextRequest } from "next/server";
import { aiRequestSchema, type AiResponse } from "@/lib/aiSchema";
import { buildPrompt } from "@/lib/prompts";
import { detectCrisisSignals, filterAiOutput } from "@/lib/safety";
import { generate } from "@/lib/gemini";

// Node runtime: the Gemini SDK needs full Node APIs (not Edge).
export const runtime = "nodejs";
// Always run at request time; never cache AI responses.
export const dynamic = "force-dynamic";

// --- Best-effort per-IP rate limit -----------------------------------------
// In-memory: resets on cold start and is per-instance. Enough to blunt abuse /
// runaway cost in a demo; a production deploy would back this with a shared store.
const RATE_LIMIT = 15; // requests
const WINDOW_MS = 60_000; // per minute
const hits = new Map<string, { count: number; reset: number }>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const rec = hits.get(ip);
  if (!rec || now > rec.reset) {
    hits.set(ip, { count: 1, reset: now + WINDOW_MS });
    return false;
  }
  rec.count += 1;
  return rec.count > RATE_LIMIT;
}

function clientIp(req: NextRequest): string {
  const fwd = req.headers.get("x-forwarded-for");
  return fwd ? fwd.split(",")[0].trim() : "unknown";
}

function json(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

export async function POST(req: NextRequest): Promise<Response> {
  if (rateLimited(clientIp(req))) {
    return json({ error: "rate_limited" }, 429);
  }

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return json({ error: "invalid_request" }, 400);
  }

  const parsed = aiRequestSchema.safeParse(raw);
  if (!parsed.success) {
    return json({ error: "invalid_request" }, 400);
  }
  const { mode, persona, lang, situation, tags } = parsed.data;

  // Input-side crisis signal: does not block generation, but tells the UI to
  // pin crisis helplines alongside whatever the AI returns.
  const crisis = detectCrisisSignals(situation).risk;

  const prompt = buildPrompt(mode, persona, lang, situation, tags);

  let aiText: string;
  try {
    aiText = await generate(prompt);
  } catch {
    // Swallow the internal error (no key/prompt/response leakage); return generic.
    return json({ error: "ai_unavailable" }, 502);
  }

  const filtered = filterAiOutput(aiText);
  const body: AiResponse = {
    text: filtered.text,
    crisis,
    blocked: !filtered.safe,
  };
  return json(body, 200);
}
