# Changelog — Thuna

## Phase 0 — Scaffold + warm-up deploy
- Scaffolded Next.js 16.2 + TypeScript (strict) + Tailwind v4 + ESLint (App Router, src dir).
- Replaced boilerplate landing (`src/app/page.tsx`) with a real Thuna home: hero, tiered
  emergency helplines (108 / 14416 / 14405), "not a medical service" disclaimer. Semantic
  HTML, ≥56px targets, visible focus rings.
- Set app metadata (`src/app/layout.tsx`).
- Git init + first commit; created public GitHub repo **Nivish-21/promptwars-thuna** and pushed.
- Deployed to Vercel production (public, HTTP 200):
  - Live: https://promptwars-ruby-psi.vercel.app
  - Repo: https://github.com/Nivish-21/promptwars-thuna
- **Warm-up challenge submittable link delivered.**

## Phase 1/2 groundwork — dispatched to 3 parallel subagents (isolated files)
- Agent A: `src/data/helplines.ts`, `centres.ts`, `knowledge.ts`, `src/i18n/en.json`, `ml.json`.
- Agent B: `src/lib/triage.ts` (+test), `src/lib/safety.ts` (+test).
- Agent C: `src/lib/prompts.ts` (hardened, injection-resistant system prompts).
- Anti-hallucination: agents instructed not to fabricate centre phone numbers or source URLs.
- Pending: commit + push once files land; then main-thread integration.

## Phase 3–6 — Secure AI backend + parallel UI (this session)
Executed as a two-agent parallel split with disjoint file ownership; seam = POST /api/ai JSON.
- **Backend/security (this thread):**
  - Installed all runtime + dev deps once (backend + UI set) to avoid a `package.json` race;
    clean reinstall after an interrupted install left truncated native binaries (rolldown/sharp).
  - `src/lib/aiSchema.ts` — zod request schema (mode/persona/lang/situation≤500/tags≤6) +
    `AiResponse` type. The security boundary for the AI route.
  - `src/lib/gemini.ts` — `server-only` Gemini 2.0 Flash client; `generate()` (maxOutputTokens 300).
  - `src/app/api/ai/route.ts` — POST: per-IP rate limit → zod → `detectCrisisSignals` →
    `buildPrompt` → `generate` → `filterAiOutput`. Node runtime, force-dynamic, no content logging.
  - `next.config.ts` — CSP (`connect-src 'self'`; AI is server-proxied) + X-Frame-Options DENY,
    nosniff, referrer-policy, HSTS, Permissions-Policy (mic=self for opt-in STT).
  - Tests: `prompts.test.ts` (10) + `aiSchema.test.ts` (9).
  - **Fixed real safety-filter gaps** surfaced by the previously-unrun `safety.test.ts`:
    `filterAiOutput` missed digit-attached doses (`5mg`), `detectCrisisSignals` missed inflected
    "abused", and several categories were mis-attributed. Rewrote `UNSAFE_PATTERNS` +
    broadened the violence detector. **All 77 tests now pass; tsc + eslint clean.**
- **UI (parallel agent, same branch `ui`):** built the full client — app shell, home, triage,
  craving, emergency, crisis, scripts, safety, companion chat, onboarding, learn; `useAi`,
  `useSpeech`, i18n provider, AppProvider (`2ea7c74`). Zero overlap with backend files.
- **PRD tweaks (review feedback):** fixed intro "voice-first" → "tap-guided, voice-enhanced"
  contradiction; added a Rubric-alignment column to §8; corrected stale "Next.js 15"→16.
- **Pending (next session):** end-to-end integration check (`useAi.ts` vs the contract),
  `next build`, dev smoke test of all P0 journeys, README, deploy verify.
