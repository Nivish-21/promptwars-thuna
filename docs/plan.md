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
Status: PLAN v2 (post panel review) — awaiting approval to execute. No app code written yet.
