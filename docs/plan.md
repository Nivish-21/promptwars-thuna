# Build Plan — Thuna (3-hour window)

Goal: ship the P0 connected core loop of the PRD as a deployed, bug-free web app.
Sequence rule: scaffold → shared foundation → AI backend → hero flow → supporting
flows → hardening → deploy. P1 items only if buffer remains.

## Phase 0 — Scaffold (target 10 min)

- [ ] `create-next-app` (TS strict, Tailwind, ESLint, App Router, src dir).
- [ ] Install runtime + dev deps (see dependencies.md).
- [ ] Add shadcn/ui: button, dialog, input, label, select, card.
- [ ] `.env.example`, `.gitignore` check, Prettier config, `vitest.config.ts`.
- [ ] Folder structure: `src/app`, `src/components`, `src/lib`, `src/data`, `src/i18n`, `src/hooks`.

## Phase 1 — Shared foundation (target 25 min)

- [ ] i18n: `en.json` + `ml.json`, `I18nProvider` + `useTranslation` hook, language toggle.
- [ ] App context: role (Individual/Caregiver) + language, persisted to localStorage.
- [ ] Design tokens: high-contrast palette, ≥56px targets, focus rings, reduced-motion.
- [ ] Layout shell: header (role + language switch), skip link, crisis banner, ARIA landmarks.
- [ ] `src/data/centres.ts` (14 district centres) + `src/data/knowledge.ts` (trusted facts).

## Phase 2 — Safety spine: triage + emergency routing (target 30 min) — BUILD FIRST

- [ ] `src/data/helplines.ts` — tiered routing (108, 112, 14416, 1056, 14405, 181, 1098) with
      labels, numbers, and which tier each serves (see PRD §4A).
- [ ] `src/lib/triage.ts` — **pure** triage state machine: input (branch choices) → routed
      outcome (`craving` | `medical` | `selfharm` | `unsafe` | `support`). Fully testable.
- [ ] Triage Gate UI (tap-only): individual 3-way + caregiver safety-first gate.
- [ ] Emergency screen + Crisis screen: big `tel:` buttons per tier, medical number always first.
- [ ] Vitest: `triage.ts` truth table (every branch → correct tier).

## Phase 3 — Secure AI backend (target 30 min)

- [ ] `src/lib/gemini.ts` — server-only Gemini client, one exported `generate()` helper.
- [ ] `src/lib/prompts.ts` — hardened system prompts (intervention, scripts individual +
      caregiver, companion, education): non-judgmental, **no medical/dosing/diagnosis**,
      append crisis resources, prompt-injection resistant. Content in selected language.
- [ ] `src/lib/safety.ts` — (a) input crisis-signal detector, (b) **post-generation output
      filter** blocking unsafe content + forcing escalation on red-flag terms.
- [ ] `src/app/api/ai/route.ts` — POST; zod-validate + cap payload; **strip/deny any PII**;
      route by `mode`; call Gemini; run output filter; return `{ text, crisis }`. Per-IP rate
      limit. Never log prompt content.
- [ ] Vitest: prompt builder + input detector + output filter (pure functions).

## Phase 4 — Hero + supporting flows (target 40 min)

- [ ] `useSpeech` hook: **TTS always + opt-in STT** (Chrome), capability + fallback flags.
- [ ] `/` home: giant role-aware "I need help now" → routes into the Triage Gate.
- [ ] Craving branch: tap-guided breathing (visual + spoken) → AI coping script (local
      non-PII tags only) → "It passed" / "Still struggling" → escalate to Crisis/Support.
- [ ] Onboarding: role, language, **consent notice**, safety plan (triggers/coping/reasons/
      contacts) → localStorage; contacts + plan never sent to AI.
- [ ] Emergency Scripts page: tap-pick situation chips (or voice/text) → AI script (role-
      specific) passed through output filter → TTS + copy.
- [ ] Safety Tools page: tiered one-tap helplines, saved contact, searchable centres list.

## Phase 5 — Hardening (target 25 min)

- [ ] Security headers in `next.config` (CSP with `connect-src` locked to Gemini endpoint,
      `X-Frame-Options: DENY`, nosniff, referrer-policy).
- [ ] Accessibility pass: keyboard walk, focus order, `aria-live` on AI output, ≥4.5:1
      contrast, ≥56px targets (WCAG 2.2 AA: 2.5.8, 1.4.3, 2.4.7, 4.1.3).
- [ ] Error/empty/loading states; graceful degradation when speech/AI unavailable.
- [ ] "Not a medical service" disclaimer + medical-emergency number persistent in the shell.
- [ ] Vitest: a component test + API validation test. Run lint + format + tests green.
- [ ] `README.md`: overview, alignment, setup, env, architecture, **safety/triage model,
      data-use & consent notes**, accessibility & security.

## Phase 6 — Deploy (target 15 min)

- [ ] Push to GitHub.
- [ ] Vercel import + `GEMINI_API_KEY` env + deploy.
- [ ] Smoke test all P0 journeys on the live URL (Chrome).

## P1 — only if buffer remains

- [ ] AI Companion Chat (voice, grounded in knowledge base, crisis routing).
- [ ] Education / Myth-vs-Fact library (static cards + AI Q&A).

## Demo video golden path (record last)

1. Language switch EN→ML on home.
2. Individual: "I need help now" → **triage** → "safe but craving" → tap-guided + spoken AI
   script → "still struggling" → support (14405 / contact).
3. Individual triage → "feeling physically unwell" → **108/112 emergency screen** (shows the
   app knows when NOT to give a coping script — the alignment money shot).
4. Caregiver: safety-first gate → tap-pick situation → spoken de-escalation script.
5. Safety Tools: nearest centre + tiered one-tap helplines.
6. Show: no keyboard used; API key server-side; **safety plan never sent to AI**; consent notice.

---

## Phase 3–6 execution — PARALLEL SPLIT (added after review, this session)

Two agents, **disjoint file ownership**, single seam = `POST /api/ai` JSON contract.
Deps installed once by the backend thread to kill the `package.json` race; the UI agent
must NOT run `npm install`.

**Backend / safety / security (this thread):**

- [x] Install all deps (backend + UI set) + `vitest.config.ts` + `.env.example` — unblocks UI agent
- [x] `src/lib/aiSchema.ts` — zod request schema (security boundary) + `AiResponse` type
- [x] `src/lib/gemini.ts` — `server-only` Gemini 2.0 Flash client, `generate()` helper
- [x] `src/app/api/ai/route.ts` — POST: rate-limit → zod → crisis-detect → buildPrompt → generate → filter
- [x] `next.config.ts` — CSP (connect-src 'self'; AI is server-proxied) + XFO/nosniff/referrer/HSTS/permissions
- [x] Tests: `prompts.test.ts` + `aiSchema.test.ts` (+ existing triage 18, safety 30 kept green)
- [ ] README (safety/triage model, data-use & consent, a11y, security) — backend drafts
- [ ] Integrate UI branch, smoke-test live on Vercel

**UI / client (second agent — branch `ui`, brief handed to user):**

- [ ] Providers (i18n, app context, `useSpeech`), app shell, home, triage gate
- [ ] Craving flow, emergency/crisis screens, scripts, safety tools, onboarding/consent
- [ ] Companion Chat (`mode:"companion"`) — PROMOTED to core, headline GenAI surface
- [ ] Education Q&A (`mode:"education"`) if time remains

**Decisions locked this session:**

- Backend exposes ALL 4 AI modes (coping/script/companion/education); each passes guardrails + output filter.
- `/api/ai` is non-streaming JSON for reliability; UI fakes a client-side typewriter reveal for "live AI" feel.
- Testing NOT downscoped (reviewer suggested triage-only): triage + safety suites are already green =
  banked rubric points; only cheap new pure-function tests added.

---

Status: PLAN v2 (post panel review) — Phases 0–2 shipped; Phase 3–6 in progress via parallel split.
Phase 3–6 integration session (below): steps 0–3 done, step 4 (push + live verify) pending a
working Gemini key.

---

## Phase 3–6 integration session (this thread, branch `ui`, backend+integration+build+README+deploy owner)

Goal: finish the backend/integration owner's remaining checklist from `docs/status.md`. Two-agent
split stays in force — UI-owned files are off-limits to this thread. `docs/COORDINATION.md` is the
shared bus the UI agent's loop watches.

**Blocker resolved (key acquired):** user pasted the real AI Studio key (project `Promptwars`,
972592820181), confirmed against the AI Studio API-key-details screenshot. Written to
`.env.local` (gitignored) and already present in Vercel (Preview + Production, confirmed via
`vercel env ls`).

- [x] 0. Create `docs/COORDINATION.md` (STATUS / CONTRACT / FROM BACKEND / FROM UI), commit,
      post opening FROM BACKEND note. Commit `d587af5`. UI agent has since restructured/used it
      correctly (their commit `d57678d`); a live two-way thread is running in the file.
- [x] 1. `npx next build` — 0 errors. Also fixed the `turbopack.root` workspace-warning from
      `UI_HANDOFF.md` (stray parent lockfile) in `next.config.ts`. Commit `4a894c2`.
- [x] 2. Put `GEMINI_API_KEY` in `.env.local`, ran `npm run dev`, hit `/api/ai` directly.
      **Route logic verified correct**: returns the contracted `502 {"error":"ai_unavailable"}`
      on provider failure exactly as designed (`route.ts`'s try/catch around `generate()` needed
      no fix). The UI's earlier "raw 500" report was traced to a stale dev server squatting on
      :3000 from an earlier session, an unrelated process, not this route — logged in
      `docs/COORDINATION.md`, UI acknowledged.
      **New finding, NOT code-fixable here:** the Gemini call itself 429s with
      `limit: 0` for `generate_content_free_tier_requests` on the `Promptwars` GCP project — no
      free-tier quota provisioned on that project. Live end-to-end AI response text has NOT been
      observed yet; blocked on the user getting a working key (see docs/status.md watch-items).
      UI is using its mocked-200 path for now, which is a legitimate substitute per
      `docs/COORDINATION.md`.
- [x] 3. Wrote `README.md` (overview, hackathon alignment, setup, env, architecture,
      safety/triage model, data-use & consent, accessibility, security). Ran through humanizer:
      removed 12 em dashes, no promotional/AI-vocabulary tells found. Commit `4a894c2`.
- [ ] 4. Push branch `ui` to `origin` (github.com/Nivish-21/promptwars-thuna). Vercel env is
      already set (user did this manually with the same not-yet-working key; will need updating
      once a working key is confirmed). Live-URL smoke test still pending a working key.

**Also done, not in the original 4 steps:** cleared 3 eslint warnings in backend-owned test
files (`aiSchema.test.ts`, `safety.test.ts`) to reach 0 errors/0 warnings — commit `2fc65e8`.
Full suite: 77/77 vitest tests pass, `tsc --noEmit` clean, eslint clean, prettier clean.

**Explicit scope guard held throughout:** no edits made to any UI-owned file (pages,
`ThunaApp.tsx`, `AppShell.tsx`, hooks, `src/i18n/*`, `src/providers/*`, `globals.css`,
`layout.tsx`).

---

## 2026-08-09 — README accuracy and release-blocker repair

**Status:** APPROVED by the user's repeated `go` instructions and standing direction to repair
README blockers autonomously.

Goal: publish a source-accurate README without moving production, while correcting the smallest
high-stakes data and dependency defects found by verification.

- [x] Create `docs/readme-current-state-20260809`; preserve the three user-owned untracked files
      and the secret-bearing stash exactly as found.
- [x] Upgrade `next` and `eslint-config-next` from 16.2.11 to exact 16.3.0, regenerate only
      `package-lock.json`, and constrain only any vulnerable compatible transitive that remains.
- [x] Remove standalone KIRAN claims from current helpline/knowledge data because it merged into
      Tele-MANAS in 2022; retain current Tele-MANAS and DISHA crisis routing.
- [x] Update `README.md` from source and project ledgers, including demo scope, routes, commands,
      Gemini 3.5 Flash-Lite, split-screen architecture, consent/data flow, safety and limitations.
- [x] Append status, changelog and lessons without rewriting history.
- [x] Pass clean install, production audit, Prettier, typecheck, ESLint, full tests, production
      build, fence-aware README validation, route/link probes and diff hygiene.
- [x] Commit only authorised files, push the branch, open a draft PR and verify remote content;
      do not merge production-tracked `main` without separate deployment approval.

Out of scope: the duplicated `CompanionScreen.tsx` response tools can leave an inert Malayalam
Listen control when no compatible voice exists. Record the known issue in status for a later
functional change.

---

## 2026-08-09 — Publish PromptWars PR #1 to `main`

**Status:** APPROVED by the user's “You could push the promptwars one” instruction, given after
the branch publication and possible production consequence were stated explicitly.

**Assumption:** “push” means publish the already-pushed draft PR to `main`; pushing only the
review branch would be a no-op because remote commit `ba00ba2` is already present.

- [x] Reconfirm the PR target, head SHA, clean merge state, configured checks, repository merge
      settings and current remote `main` without touching the three user-owned untracked files.
- [x] Record the merge-method decision and append the publication status/changelog entries.
- [x] Commit and push only the task-owned documentation records to the existing PR branch.
- [x] Rerun the documentation formatter plus the repository's direct release gates on the final
      PR head.
- [x] Mark PR #1 ready and rebase-merge it into `main`; retain the source branch and accept the
      repository's automatic production deployment if configured.
- [x] Verify the PR state, remote `main` SHA and README content, then observe any reported
      deployment check without bypassing it.
