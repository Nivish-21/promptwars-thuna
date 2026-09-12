# Codex task — Efficiency + Code Quality refactor (branch-isolated, hard-gated)

**Context:** Hackathon eval scores — Efficiency 80, Code Quality 88 are the only weak spots
(all others 94–99). Both trace to ONE root cause: `src/components/ThunaApp.tsx` is a
**1115-line `"use client"` monolith** rendering all 11 screens via a `screen` prop, and every
route (`src/app/<x>/page.tsx`) imports the whole thing — so every page ships the entire app.

**Goal:** shrink per-route bundles and cut the god-component down, WITHOUT changing any behaviour,
text, or logic, and WITHOUT breaking the build or the 77 tests.

## Starting-state reconciliation (do first)
1. `git status` — confirm clean-ish. `git rev-parse main`.
2. `git checkout -b perf` (branch off current `main`). Do ALL work here. **Never touch `main`.**
3. Confirm baseline is green BEFORE editing: `npm test && npx tsc --noEmit && npx next build`.
   If baseline is already red, STOP and report — do not start.

## Scope (touch ONLY these)
- `src/components/ThunaApp.tsx`
- `src/app/*/page.tsx` (the per-screen route files)
- new files under `src/components/screens/`

## Do NOT touch (off-limits — another agent owns / tests depend on these)
- `src/lib/**` (triage, safety, prompts, gemini, aiSchema)
- `src/app/api/ai/route.ts`, `src/data/**`, `src/i18n/**`, `src/providers/**`, `src/hooks/**`
- any `*.test.ts` file, `next.config.ts`, `docs/**`

## The refactor (one screen at a time)
Screens: `home, triage, craving, emergency, crisis, unsafe, scripts, companion, safety,
onboarding, learn`.

For each screen:
1. Extract its `screen === "x"` JSX block from `ThunaApp.tsx` into
   `src/components/screens/<Screen>.tsx` (a client component). Move only that screen's local
   state/handlers with it. Keep shared helpers (AppShell, `words` map, helpline rendering,
   hooks) imported from their existing modules.
2. Point `src/app/<x>/page.tsx` at the new component directly (so the route bundles only its
   screen), removing the `<ThunaApp screen="x"/>` indirection for that route.
3. Preserve ALL visible text (EN + ML), `aria-*`, `tel:` links, and tap targets byte-for-byte.
4. **GATE:** run `npm test && npx tsc --noEmit && npx next build`. Only if ALL green:
   `git add -A && git commit -m "perf: extract <screen> screen from ThunaApp monolith"`.
   If ANY of the three fails → revert that screen's changes (`git checkout -- .`) and move on;
   do not debug past a couple of minutes. A partial-but-green result is fine.

Secondary, if time: wrap expensive derived values in `useMemo`, stable handlers in `useCallback`,
`React.memo` on the extracted screens. Same gate applies.

## Done / hand-back
- Every commit on `perf` is green (tests + tsc + build). Tree clean (no `.bak`/scratch files).
- Do NOT merge to main. Do NOT push. Print: `git diff --stat main..perf`, the final
  `npx next build` route-size table, and `npm test` summary, then STOP.
- If reality contradicts this brief (files differ, seams aren't where described), flag it and
  stop — don't improvise a bigger change.
