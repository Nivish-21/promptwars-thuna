# Status — Thuna

**Phase:** Phases 3–6 backend COMPLETE + UI built in parallel. Both committed on branch `ui`.
**Next: end-to-end verification + deploy — do in a FRESH session** (this one hit its context limit).

## Resume here (first message for the new session)
> "Continue Thuna on branch `ui`. Verify end-to-end, run `next build`, smoke-test the P0
> journeys, write the README, then push + deploy."

## Where things stand (branch `ui`, tree clean)
Git log (newest first): `77901b3` backend · `97cb354` UI handoff doc · `2ea7c74` UI client · `eed9407` base.
- **All 77 vitest tests pass; `tsc --noEmit` clean; `eslint` clean; prettier formatted.**
- The two-agent parallel split worked: **zero file overlap** between backend and UI.

### Backend (committed, verified green)
- `src/lib/aiSchema.ts` — zod request contract (mode/persona/lang/situation≤500/tags≤6) + `AiResponse`.
- `src/lib/gemini.ts` — `server-only` Gemini 2.0 Flash client, `generate()` (maxOutputTokens 300).
- `src/app/api/ai/route.ts` — POST: per-IP rate-limit → zod → `detectCrisisSignals` → `buildPrompt`
  → `generate` → `filterAiOutput`. Node runtime, force-dynamic, never logs prompt/response content.
- `next.config.ts` — CSP (`connect-src 'self'`; AI is server-proxied) + XFO DENY, nosniff, referrer, HSTS,
  Permissions-Policy (mic=self for opt-in STT).
- Tests added: `prompts.test.ts`, `aiSchema.test.ts`.
- **Fixed real safety-filter gaps** in `safety.ts` (the committed `safety.test.ts` had never been run):
  digit-attached doses (`5mg`), inflected "abused", and category mis-attribution. `UNSAFE_PATTERNS` rewritten.

### UI (committed by parallel agent `2ea7c74`)
- Pages: home, triage, craving, emergency, crisis, scripts, safety, companion, onboarding, learn.
- `src/components/ThunaApp.tsx` (~1100 lines) + `AppShell.tsx`, `src/hooks/useAi.ts`, `useSpeech.ts`,
  `src/i18n/index.tsx`, `src/providers/AppProvider.tsx`, rewritten `globals.css` + `layout.tsx`.
- **Contract seam VERIFIED:** `useAi.ts` matches `/api/ai` exactly (request fields, 500-cap,
  `{text,crisis,blocked}`, error codes). Should work end-to-end once a key is set.

## NOT done yet (next session — in priority order)
1. `npx next build` — confirm the whole app (UI + route + CSP) compiles under Next 16. Fix any errors.
2. Add `GEMINI_API_KEY` to `.env.local`; `npm run dev`; smoke-test every P0 journey in Chrome
   (triage → craving AI script; unwell → 108; self-harm → 14416; caregiver; companion chat; safety tools;
   EN↔ML switch; tap-only). Verify `useSpeech` TTS + crisis banner.
3. Read `docs/UI_HANDOFF.md` (added by the UI agent) — reconcile any notes/assumptions.
4. `README.md` — overview, alignment, setup, env, architecture, **safety/triage model, data-use &
   consent notes**, accessibility & security. (DoD item, not started.)
5. Push branch `ui` (or merge to `main`) → Vercel; add `GEMINI_API_KEY` in project env; verify live.

## Watch-items / gotchas
- **`GEMINI_API_KEY` is required** for the AI route (`.env.local` + Vercel). Without it the route returns 502.
- `.gitignore` `.env*` also ignores `.env.example` → it was force-added once. Consider a `!.env.example` exception.
- `AGENTS.md` + `CLAUDE.md` are still UNTRACKED (predate this work) — user's call whether to commit.
- An earlier interrupted `npm install` left truncated native binaries; a clean reinstall fixed it. If
  vitest/rolldown ever errors with "load command content extends beyond end of file", `rm -rf node_modules
  package-lock.json && npm install`.
- Malayalam TTS voice may be absent → text always shown. Demo in Chrome. Free-tier Gemini trains on inputs —
  only non-identifying situation text is sent; safety plan/contacts never leave the device.

## Locked decisions (unchanged)
Next.js 16 + TS strict + Tailwind v4; Gemini 2.0 Flash server-side, data-minimised; all 4 AI modes exposed
(each passes guardrails + output filter); `/api/ai` non-streaming JSON (UI fakes typewriter reveal);
localStorage only; Vercel. Parallel two-agent split with disjoint file ownership; deps installed once by backend.
