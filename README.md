# Thuna (തുണ)

A bilingual, tap-first recovery and prevention companion for Kerala, built for the Google for
Developers **PromptWars** hackathon.

[Hosted demo](https://promptwars-ruby-psi.vercel.app/) ·
[GitHub repository](https://github.com/Nivish-21/promptwars-thuna) ·
[Product requirements](docs/PRD.md)

> [!IMPORTANT]
> Thuna is a hackathon demonstration, not a medical service. For an immediate emergency in
> India, call 108 or 112.

"Thuna" is Malayalam for a companion or support. The app helps two kinds of people through
their hardest moments: someone in recovery facing a craving or relapse, and a caregiver whose
loved one is in crisis. It leads with tap-guided, voice-enhanced interventions, because the
moment of highest cognitive load is exactly when a person cannot read a leaflet or type a
search query.

## Hackathon alignment

The problem statement asks for a GenAI tool addressing substance use disorder in Kerala,
serving both individuals and caregivers, in Malayalam and English. Thuna's core bet: **triage
comes before AI**. A layperson mid-crisis cannot self-diagnose, so every "I need help" entry
point passes through a tap-only triage gate before anything resembling a coping script or
chatbot appears. That gate is the difference between an app that quietly reassures someone
having a medical emergency and one that gets them to 108 in time. See
[docs/PRD.md](docs/PRD.md) for the full problem statement, journeys, and feature scope.

## What is implemented

| Capability           | Current behaviour                                                                                                                                                           |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Safety triage        | Tap-only individual and caregiver flows route cravings, medical warning signs, self-harm risk, and unsafe situations before any AI call.                                    |
| Craving support      | A guided breathing exercise and a short Gemini-generated coping plan, available only after consent.                                                                         |
| Conversation scripts | Gemini drafts short, role-aware words for difficult conversations in English or Malayalam.                                                                                  |
| Companion            | A bounded recovery-support conversation with crisis detection and output filtering; it is not open-ended therapy.                                                           |
| Safety plan          | Triggers, coping steps, reasons, and up to three trusted contacts are stored only in the browser.                                                                           |
| Learn                | Source-linked static knowledge cards plus optional Gemini Q&A. The Q&A prompt asks for WHO, Vimukthi, or NIMHANS-aligned answers; it is not retrieval-augmented generation. |
| Accessibility        | Large tap targets, keyboard focus states, reduced-motion support, English/Malayalam UI, and browser-dependent speech controls.                                              |

The application exposes 11 page routes: `/`, `/triage`, `/craving`, `/emergency`, `/crisis`,
`/unsafe`, `/scripts`, `/companion`, `/safety`, `/onboarding`, and `/learn`. The only server API
is `POST /api/ai`.

## Setup

Prerequisites: Node.js 20.9 or newer, npm, and a Gemini API key with available quota.

```bash
npm ci
cp .env.example .env.local   # then fill in GEMINI_API_KEY
npm run dev                  # http://localhost:3000
```

Create a key at [aistudio.google.com/apikey](https://aistudio.google.com/apikey). Free-tier
eligibility and quota depend on the Google account, project, region, and current Gemini terms.
The key is server-only: it is never sent to the browser and never prefixed `NEXT_PUBLIC_`.

Other commands:

```bash
npm run build      # production build
npm run start      # serve the completed production build
npm run lint       # ESLint
npm test           # Vitest suite
npm run typecheck  # TypeScript without emitting files
```

## Environment variables

| Variable         | Required | Notes                                                                                                                                  |
| ---------------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `GEMINI_API_KEY` | Yes      | Server-side only. Route returns `502 {"error":"ai_unavailable"}` if missing, unreachable, or over quota; it never crashes the request. |

In production, set this in the Vercel project's Environment Variables, not in a committed file.

## Architecture

Next.js 16 App Router, strict TypeScript, and Tailwind CSS v4. The server uses the exact stable
[`gemini-3.5-flash-lite`](https://ai.google.dev/gemini-api/docs/models/gemini-3.5-flash-lite)
model through one AI seam and one contract:

```
Browser ── POST /api/ai ──▶ route.ts ──▶ Gemini 3.5 Flash-Lite
                              │
                              ├─ rate limit (per-IP, in-memory)
                              ├─ zod validation (aiSchema.ts): the security boundary
                              ├─ input crisis-signal detection (safety.ts)
                              ├─ hardened prompt build (prompts.ts)
                              ├─ generate() (gemini.ts, server-only)
                              └─ output safety filter (safety.ts)
```

```
src/
  app/
    api/ai/route.ts     POST /api/ai, the only AI endpoint
    page.tsx            home
    triage/ ...          10 feature routes: triage, craving, emergency, crisis,
                          unsafe, scripts, companion, safety, onboarding, learn
  lib/
    aiSchema.ts          zod request contract + AiResponse type
    gemini.ts            server-only Gemini client, one generate() helper
    prompts.ts           hardened, per-mode system prompts (coping/script/companion/education)
    safety.ts            input crisis-signal detector + post-generation output filter
    triage.ts            pure triage state machine (input → craving | medical | selfharm | unsafe | support)
  data/                  helplines.ts, centres.ts (14 district centres), knowledge.ts
  components/
    AppShell.tsx          shared navigation, crisis strip, and page shell
    screens/              route-specific screens; there is no monolithic ThunaApp component
  hooks/                 useAi (fetch boundary), useSpeech (TTS + opt-in STT)
  providers/              AppProvider, localStorage-backed app state
  i18n/                   EN/ML translation provider
```

The request/response shape is the one contract both the backend and UI share. It lives in
`src/lib/aiSchema.ts`; `docs/COORDINATION.md` preserves the hackathon integration record.
Requests accept one of four modes (`coping`, `script`, `companion`, `education`), one persona,
one language, up to 500 characters of situation text, and up to six 40-character tags. Successful
responses return `{ text, crisis, blocked }`; invalid, rate-limited, and unavailable-provider
responses use HTTP 400, 429, and 502 respectively.

## Safety & triage model

Every help flow starts at a tap-only triage gate, not the AI. The gate exists because a
craving, a withdrawal emergency, and a suicidal crisis need three different responses, and
guessing wrong is dangerous.

| Tier                           | Trigger                                                                                                                    | Routes to                                               |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| Medical emergency              | Can't breathe, chest pain, tremor, seizure signs, very hot/confused (possible withdrawal, overdose, or stimulant toxicity) | 108 ambulance, 112. No AI script.                       |
| Mental-health / suicide crisis | Thoughts of self-harm, acute distress                                                                                      | 14416 Tele-MANAS, 1056 DISHA, saved contact             |
| De-addiction support           | Craving handled, wants ongoing help                                                                                        | 14405 Vimukthi Mission + nearest of 14 district centres |
| Safety / violence              | Someone being hurt, weapon, domestic violence                                                                              | 112 police, 181 women, 1098 child                       |

This routing is a pure function (`src/lib/triage.ts`, fully unit-tested) that never calls the
AI. The AI only gets involved after triage has ruled out a medical or life-threatening
emergency.

The public numbers are checked against current government sources: India's
[Emergency Response Support System](https://112.gov.in/about), the Ministry of Health's
[Tele-MANAS programme](https://dghs.mohfw.gov.in/national-mental-health-programme.php), Kerala's
[DISHA service](https://health.kerala.gov.in/Disha), and the Ministry of Women and Child
Development's [women](https://www.spniwcd.wcd.gov.in/help/faqs) and
[child](https://www.spniwcd.wcd.gov.in/child-helpline) helplines. KIRAN is not listed separately:
the Government of India reports that it merged into Tele-MANAS in 2022.

Two more layers sit around every AI call:

- **Input-side**: `detectCrisisSignals()` scans the user's text for crisis language before
  generation, so the UI can pin helplines alongside whatever the AI says, regardless of what
  the model itself outputs.
- **Output-side**: `filterAiOutput()` scans every generated response. If it contains dosing
  instructions, tapering advice, "safe to quit cold turkey" claims, a diagnosis, or self-harm
  method content, it replaces the text with a safety fallback. The model is also instructed never
  to produce these via the system prompt, but the filter is the enforced boundary, not the
  instruction.

## Data use & consent

- AI controls require recorded consent. The onboarding notice explains that situation text reaches
  Google's Gemini API and opt-in voice input uses the browser's Web Speech API.
- The **safety plan and up to three trusted contacts are stored in `localStorage` only** and
  are never sent to `/api/ai`. This is enforced in `useAi.ts`, which only ever sends `mode`,
  `persona`, `lang`, a capped situation string (500 chars), and up to 6 non-identifying tags.
- No server-side database or accounts. The application code does not persist or log prompt and
  response content.
- Under Google's unpaid-service terms, submitted content and responses may be used to improve
  products and may be reviewed by humans. The consent notice asks users not to submit confidential,
  sensitive, or identifying details; read the
  [Gemini API terms](https://ai.google.dev/gemini-api/terms) before use.

## Accessibility

Accessibility measures in the current UI:

- Primary controls use at least 56px heights; triage and emergency flows do not require typing.
- Generated responses remain visible as text and include speech controls; speech-to-text is opt-in,
  never required.
- Skip link, semantic landmarks, `aria-live` on AI output, visible focus rings.
- High-contrast palette, reduced-motion support.
- English and Malayalam UI, switchable at any time; AI prompts request the selected language.

## Security

- `GEMINI_API_KEY` is read only in `gemini.ts`, which imports `server-only`, so importing it
  from a client component is a build error, not a runtime leak.
- Every request to `/api/ai` is zod-validated and capped (`aiSchema.ts`) before touching the
  prompt builder or Gemini; unknown fields and oversized payloads are rejected.
- Per-IP in-memory rate limiting (15 req/min) blunts abuse and runaway cost in a demo
  deployment; a production deploy would back this with a shared store instead of per-instance
  memory.
- Security headers set in `next.config.ts`: CSP (`connect-src 'self'`, so browser-to-Gemini API
  traffic goes through this server), `X-Frame-Options: DENY`,
  `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`
  (`microphone=(self)` for opt-in STT, camera/geolocation denied), HSTS.
- AI output is always rendered as text, never as HTML; there is no
  `dangerouslySetInnerHTML` anywhere in the app.
- Errors from the AI provider (missing key, network failure, empty response) are caught and
  mapped to a generic `502 {"error":"ai_unavailable"}` so no internal detail (key state, stack
  trace, provider error text) reaches the client.

## Known limitations

- This is not a clinically validated product, diagnostic tool, treatment service, or substitute
  for emergency care.
- Gemini responses can be wrong. The education prompt requests alignment with named public-health
  sources, but the model is not connected to a retrieval system or live clinical database.
- Rate limiting is per-instance in-memory; it resets on cold start and doesn't share state
  across serverless instances. It is suitable only as a demo guard, not a production control.
- Local safety plans and contacts do not sync between browsers or devices and disappear when site
  storage is cleared.
- Malayalam speech availability depends on the browser and operating system. Text remains the
  fallback regardless of speech support.
- Automated coverage is unit-level; the repository does not currently contain a browser end-to-end
  test suite.
