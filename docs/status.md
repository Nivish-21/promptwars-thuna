# Status — Thuna

**Phase:** Foundation complete + deployed. **Integration phase is next — start it in a FRESH
session** (this one is near its context limit; no mid-build compaction, per project rules).

## Resume here (first message for the new session)
> "Continue Thuna from docs/. Do the integration phase in docs/plan.md Phases 3–6."

## Links (already live)
- Live app: https://promptwars-ruby-psi.vercel.app  (Vercel prod, public, auto-deploys from main)
- Repo: https://github.com/Nivish-21/promptwars-thuna  (branch: main)

## What EXISTS on disk + committed (do not rebuild)
- Scaffold: Next.js 16.2, TS strict, Tailwind v4, ESLint, App Router, `src/`. Local install done.
- `src/app/page.tsx` — real landing (hero + tiered emergency helplines + disclaimer).
- `src/app/layout.tsx` — metadata set. `src/app/globals.css` — Tailwind v4 default tokens.
- `src/data/helplines.ts` — `Helpline` type, `HELPLINES` (108/112/14416/1056/KIRAN/14405/181/1098), `helplinesForTier()`.
- `src/data/centres.ts` — `Centre` type, `CENTRES` (14 districts, verified numbers), `centresByDistrict()`, `VIMUKTHI_TOLLFREE`.
- `src/data/knowledge.ts` — `KnowledgeItem` type, `KNOWLEDGE_BASE` (9 sourced items), helpers.
- `src/i18n/en.json` + `ml.json` — ~60 parallel keys (EN + Malayalam).
- `src/lib/triage.ts` — `Persona`, `TriageOutcome`, `routeTriage()`, `outcomeToTier`. (+ triage.test.ts, 18 cases)
- `src/lib/safety.ts` — `detectCrisisSignals()`, `filterAiOutput()`, `UNSAFE_PATTERNS`. (+ safety.test.ts, 30+ cases)
- `src/lib/prompts.ts` — `SYSTEM_GUARDRAILS`, `buildPrompt(mode,persona,lang,situation,tags)`, injection-hardened.
- Source files typecheck clean (strict). Test files error only on missing `vitest` (install below).

## Integration phase — exact next steps (main-thread, single-writer)
1. Install remaining deps (per docs/dependencies.md):
   `npm i @google/generative-ai zod lucide-react class-variance-authority clsx tailwind-merge`
   `npm i -D vitest @testing-library/react @testing-library/jest-dom jsdom @vitejs/plugin-react`
   Add `vitest.config.ts` (jsdom env). Run `npx vitest run src/lib` — triage + safety tests must pass.
2. `src/lib/gemini.ts` — server-only client (`GEMINI_API_KEY`), `generate()` helper. `.env.example` with `GEMINI_API_KEY=`.
3. `src/app/api/ai/route.ts` — POST, zod-validate + cap payload, strip PII, `buildPrompt`, call Gemini,
   run `filterAiOutput`, return `{text, crisis}`. Per-IP rate limit. Never log prompt content.
4. i18n provider + `useTranslation` hook (reads en/ml json) + `useSpeech` hook (TTS always, opt-in STT).
5. App context (role + language) → localStorage; **never send safety plan/contacts to the AI**.
6. Pages: onboarding+consent+safety-plan; Triage Gate; craving intervention; emergency + crisis screens;
   emergency scripts; safety tools (tel: + centres). Wire via `routeTriage`/`outcomeToTier`/`HELPLINES`.
7. Layout shell: header (role+lang switch), skip link, persistent crisis banner + disclaimer, ARIA landmarks.
8. Security: CSP + headers in `next.config.ts` (`connect-src` → Gemini endpoint), text-only rendering.
9. A11y pass (WCAG 2.2 AA: 2.5.8, 1.4.3, 2.4.7, 4.1.3). Lint + format + `npx vitest run`. README.
10. Commit + push after each phase (user preference). Vercel auto-deploys main; verify live.

## Locked decisions (unchanged)
Next.js 16 + TS + Tailwind v4 + shadcn/Radix; Gemini 2.0 Flash server-side, data-minimised
(plan/contacts never sent); Web Speech as enhancement only; localStorage (no server DB); Vercel.

## Watch-items
- Malayalam TTS voice may be absent → always show text. Demo in Chrome.
- Free-tier Gemini trains on data → send only non-identifying situation text; consent notice required.
- Don't propagate the unverified "52%/Nature" AI-undertriage stat (PRD §12 note).
- Vercel: `GEMINI_API_KEY` must be added in project env settings before the AI route works in prod.
