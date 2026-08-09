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

## Phase 3–6 integration session (this session, branch `ui`)
- Added `docs/COORDINATION.md`: shared STATUS/CONTRACT/FROM BACKEND/FROM UI bus with the
  parallel UI agent. Frozen `/api/ai` contract copied in from `aiSchema.ts`.
- `npx next build`: 0 errors. Fixed the Turbopack workspace-root warning from `UI_HANDOFF.md`
  by pinning `turbopack.root` in `next.config.ts` (a stray lockfile in the parent directory was
  making Next infer the wrong root).
- Investigated a UI-reported raw `HTTP 500` from `/api/ai`: traced to a stale `next dev` process
  squatting on port 3000 from an earlier session, not this route. On the real dev server, the
  route already returns the contracted `502 {"error":"ai_unavailable"}` correctly; no code
  change needed. Logged the finding and the real root cause (Gemini free-tier quota `limit: 0`
  on the `Promptwars` GCP project, an account issue) to `docs/COORDINATION.md`.
- Cleared 3 eslint warnings (1 unused import, 2 destructure-to-omit patterns needing scoped
  disables) in `aiSchema.test.ts` / `safety.test.ts`. Project now lints at 0 errors/0 warnings.
- Wrote `README.md`: overview, hackathon alignment, setup, env, architecture, safety/triage
  model, data-use & consent, accessibility, security. Passed through the humanizer skill (12 em
  dashes removed, no promotional/AI-vocabulary language found).
- **Blocked, not code:** live Gemini calls 429 with zero free-tier quota on the current key's
  GCP project. `.env.local` holds this key locally; the same (currently non-working) key is set
  in Vercel by the user. Full live end-to-end AI verification is pending a working key.

## Final submission sprint (2026-07-25 afternoon)

**What:** Fixed stale production deploy; dissolved the ThunaApp monolith; recovered from a
blocked GitHub push; final eval score 92.19 → 94.01.

- **Deploy fix:** live URL had been alias-pinned to the Phase-0 warm-up stub the whole time;
  `vercel --prod` re-pointed `promptwars-ruby-psi.vercel.app` to the real app.
- **Push protection incident:** GitHub rejected `main` because commit `a1a31d9` embedded the
  live Gemini key in `docs/status.md`. Dropped that commit (reset to `d431db0`, cherry-picked
  clean src-only work). The key never reached GitHub but lives in local history + stash@{0}.
  **Action required: rotate the key.**
- **Refactor (files):** deleted `src/components/ThunaApp.tsx` (1115-line client monolith);
  created `src/components/screens/` — shared.tsx, HomeScreen, TriageScreen, CravingScreen,
  EmergencyScreen, ScriptsScreen, SafetyScreen, LearnScreen (Companion/Onboarding were
  extracted earlier by the Codex agent); rewrote all 9 routes to import their screen directly
  (per-route code splitting). Added `test`/`typecheck` scripts to package.json.
- **Why:** eval was code-based (two identical 92.19 scores proved re-runs scored the same
  commit); Efficiency 80 / Code Quality 88 both traced to the monolith.
- **Gates:** 77/77 vitest, tsc clean, eslint clean, prettier, `next build` 14/14 routes.
  Commits `14e65ac`, `94f62ad`; pushed (verified via ls-remote) and deployed.

## Malayalam TTS honesty fix (2026-07-25, post-submission)

**What:** `useSpeech`'s text-to-speech silently mispronounced Malayalam responses on devices
with no installed Malayalam voice, instead of failing visibly.

- **Root cause:** `speechSynthesis.speak()` was called with `utterance.lang = "ml-IN"` but no
  voice was ever matched against `speechSynthesis.getVoices()`. When no matching voice exists —
  confirmed on the dev machine, which has Hindi/Tamil/Telugu/Kannada/Bengali system voices but
  no Malayalam one — the browser silently substitutes a different-language voice, reading
  Malayalam text in the wrong language rather than erroring.
- **Fix:** `src/hooks/useSpeech.ts` now loads `getVoices()` (with `onvoiceschanged` handling for
  async voice loading), computes `ttsAvailable` per the current language by checking for a real
  matching voice, and binds the matched voice object explicitly on the utterance when one
  exists. `src/components/screens/shared.tsx`'s `ResponseTools` now shows an honest fallback
  note ("ഈ ഉപകരണത്തിൽ മലയാളം ശബ്ദം ലഭ്യമല്ല" / "Spoken playback isn't available in this
  language on this device") instead of rendering a "Listen" button that would mispronounce the
  response. English TTS, Malayalam speech-to-text (voice input), and Gemini's Malayalam text
  output are unaffected — this only touches TTS playback honesty.
- **Gates:** 77/77 vitest, tsc clean, eslint clean, `next build` 14/14 routes. Commit `bdc9307`;
  pushed (verified via ls-remote) and deployed; confirmed live by fetching the deployed JS
  bundle and finding the fallback string present.

## README accuracy and release-blocker repair (2026-08-09)

**Why:** The public README still described Gemini 2.0 Flash and the deleted `ThunaApp`
monolith, presented KIRAN as a separate current crisis line, omitted the live/repository links
and route map, used non-lockfile setup commands, and overstated accessibility and AI grounding.
Dependency verification also found vulnerable production and development paths.

- **`README.md`:** documented the shipped hackathon/demo boundary, hosted demo, all 11 page
  routes, Node/npm setup, exact scripts and environment contract, Gemini 3.5 Flash-Lite, split
  screen architecture, API schema/statuses, triage and AI safety layers, consent/data use,
  government-verified contacts, accessibility measures, security controls and current
  limitations. Removed stale model/component/command claims and explicit retrieval/WCAG
  overclaims.
- **`src/data/helplines.ts`, `src/data/knowledge.ts`:** removed KIRAN's standalone entry and
  superseded number after the Government of India reported its 2022 merger into Tele-MANAS;
  retained Tele-MANAS 14416 and Kerala DISHA 1056 routing.
- **`src/data/safetyContacts.test.ts`:** added two regression tests for the current crisis-line
  set and absence of the superseded KIRAN data.
- **`package.json`, `package-lock.json`:** updated `next` and `eslint-config-next` from 16.2.11
  to 16.3.0. Added range-scoped overrides for patched `nanoid@3.3.17`,
  `brace-expansion@1.1.18`/`5.0.9`, and `js-yaml@4.3.1`; no unrelated direct dependency changed.
- **`docs/plan.md`, `docs/status.md`, `docs/lessons.md`:** appended the approved execution plan,
  current state, verification evidence, exact audit/tool incidents and next steps.

**Verification:** clean `npm ci`; full and production `npm audit` at 0; Prettier; TypeScript;
ESLint; 79/79 Vitest tests; Next.js 16.3.0 production build with 14 generated routes; fence-aware
README structure/secret/stale-wording/local-link checks; `git diff --check`; and HTTP 200 for all
11 hosted page routes. Work remains isolated on `docs/readme-current-state-20260809`; no
production deployment was triggered.

**Publication:** committed as `5ba3b39`, pushed `docs/readme-current-state-20260809`, and opened
draft PR [#1](https://github.com/Nivish-21/promptwars-thuna/pull/1). Verified the initial remote
branch SHA, byte-identical remote README, mergeable draft state, and unchanged remote `main` at
`873af12`. No GitHub status checks were configured at publication time; the PR remains unmerged.

## PromptWars PR #1 main-publication authorisation (2026-08-09)

**Why:** The user separately approved publishing the already-pushed PromptWars review after the
possible production consequence was stated.

- **`docs/plan.md`:** appended the exact authorised merge and post-publication verification gates.
- **`docs/decisions.md`:** created the prescribed decision ledger and recorded why rebase merge was
  selected over squash, merge-commit and direct-push alternatives.
- **`docs/status.md`:** appended the pre-publication remote state, authorisation and retained
  out-of-scope boundaries.
- **`docs/lessons.md`:** recorded the harmless failed assumption that the optional decision ledger
  already existed.

At this record point, PR #1 was still open and draft. The release plan requires the final head to
pass formatting and repository gates before GitHub is allowed to move `main`.

## PromptWars README release published to `main` (2026-08-09)

**What changed:** PR [#1](https://github.com/Nivish-21/promptwars-thuna/pull/1) was marked ready
and rebase-merged into `main`. GitHub recorded merged commit `d7cd375`; the review branch remains
available at `ad3100b`. These final status, changelog and plan entries record the completed release.

**Why:** The user explicitly authorised publishing the already-pushed PromptWars review after the
possible production consequence was disclosed.

**Verification:** The final PR head passed Prettier, ESLint, strict TypeScript, 79/79 Vitest tests,
full and production audits at zero and a 14-route Next.js build. After merge, remote `main`, PR
state and the README Git blob were verified independently. No Vercel deployment was created; the
newest production deployment remained 15 days old, so no manual production action was inferred.
