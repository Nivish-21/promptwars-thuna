# Status — Thuna

**Phase:** Planning v2 complete (stress-tested by 3-persona agent panel). Awaiting approval
to build. No app code written yet.

## Current state
- PRD v2 (`docs/PRD.md`), dependencies (`docs/dependencies.md`), build plan v2 (`docs/plan.md`).
- Kerala research + clinical, security, and feasibility reviews done, all sourced (PRD §12).

## Locked decisions
- Product: **Thuna (തുണ)** — tap-first, safety-first GenAI recovery companion for Kerala.
- Stack: Next.js 15 + TS + Tailwind + shadcn/ui, Gemini 2.0 Flash (server-side, data-minimised),
  Web Speech API as enhancement only, localStorage (no server DB, no PII to AI), Vercel.
- Serves Individual + Caregiver. EN + Malayalam.

## v2 changes from panel review (the important ones)
1. **Triage gate before any intervention** — never answer a medical/suicidal emergency with a
   coping script. Tiered emergency routing: 108/112 (medical), 14416/1056 (crisis), 14405
   (de-addiction), 181/1098 (safety). Was: everything → breathing. [clinical]
2. **Data minimisation** — free-tier Gemini trains on data, so the safety plan/contacts never
   leave the device or reach the AI; consent notice added; paid/Vertex+ZDR = production path.
   Plus output safety filter, CSP, rate limit. [security]
3. **Zero-typing via taps, not voice STT** — Web Speech STT is unreliable (no iOS Safari);
   core flows are tap-driven and reliable, voice is opt-in enhancement, TTS falls back to text.
   [feasibility]

## Next steps
1. Get build approval.
2. Execute plan Phase 0 → 6 (safety spine first).

## Known issues / watch-items
- Malayalam TTS voice may be absent on judge's machine → always show text.
- Gemini free-tier limits → keep prompts short, pre-warm before demo, use Chrome.
- Do not propagate the unverified "52%/Nature" AI-undertriage stat (PRD §12 note).
