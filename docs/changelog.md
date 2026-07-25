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
