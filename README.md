# Thuna (തുണ)

A GenAI-powered recovery and prevention companion for Kerala, built for the Google for
Developers **PromptWars** hackathon (3-hour build window).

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

## Setup

```bash
npm install
cp .env.example .env.local   # then fill in GEMINI_API_KEY
npm run dev                  # http://localhost:3000
```

Get a free key at [aistudio.google.com/apikey](https://aistudio.google.com/apikey). The key
is server-only: it is never sent to the browser and never prefixed `NEXT_PUBLIC_`.

Other commands:

```bash
npm run build   # production build
npm run lint    # eslint
npx vitest run  # unit tests
npx tsc --noEmit # type check
```

## Environment variables

| Variable | Required | Notes |
|---|---|---|
| `GEMINI_API_KEY` | Yes | Server-side only. Route returns `502 {"error":"ai_unavailable"}` if missing, unreachable, or over quota; it never crashes the request. |

In production, set this in the Vercel project's Environment Variables, not in a committed file.

## Architecture

Next.js 16 App Router, TypeScript strict, Tailwind v4. One AI seam, one contract:

```
Browser ── POST /api/ai ──▶ route.ts ──▶ Gemini 2.0 Flash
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
    triage/ ...          10 route pages: triage, craving, emergency, crisis,
                          scripts, companion, safety, onboarding, learn, unsafe
  lib/
    aiSchema.ts          zod request contract + AiResponse type (frozen, see docs/COORDINATION.md)
    gemini.ts            server-only Gemini client, one generate() helper
    prompts.ts           hardened, per-mode system prompts (coping/script/companion/education)
    safety.ts            input crisis-signal detector + post-generation output filter
    triage.ts            pure triage state machine (input → craving | medical | selfharm | unsafe | support)
  data/                  helplines.ts, centres.ts (14 district centres), knowledge.ts
  components/            AppShell, ThunaApp (client shell)
  hooks/                 useAi (fetch boundary), useSpeech (TTS + opt-in STT)
  providers/              AppProvider, localStorage-backed app state
  i18n/                   EN/ML translation provider
```

The request/response shape is intentionally the only file both the backend and UI need to
agree on. It's frozen in `src/lib/aiSchema.ts`; `docs/COORDINATION.md` has the change process.

## Safety & triage model

Every help flow starts at a tap-only triage gate, not the AI. The gate exists because a
craving, a withdrawal emergency, and a suicidal crisis need three different responses, and
guessing wrong is dangerous.

| Tier | Trigger | Routes to |
|---|---|---|
| Medical emergency | Can't breathe, chest pain, tremor, seizure signs, very hot/confused (possible withdrawal, overdose, or stimulant toxicity) | 108 ambulance, 112. No AI script. |
| Mental-health / suicide crisis | Thoughts of self-harm, acute distress | 14416 Tele-MANAS, 1056 DISHA, KIRAN 1800-599-0019, saved contact |
| De-addiction support | Craving handled, wants ongoing help | 14405 Vimukthi Mission + nearest of 14 district centres |
| Safety / violence | Someone being hurt, weapon, domestic violence | 112 police, 181 women, 1098 child |

This routing is a pure function (`src/lib/triage.ts`, fully unit-tested) that never calls the
AI. The AI only gets involved after triage has ruled out a medical or life-threatening
emergency.

Two more layers sit around every AI call:

- **Input-side**: `detectCrisisSignals()` scans the user's text for crisis language before
  generation, so the UI can pin helplines alongside whatever the AI says, regardless of what
  the model itself outputs.
- **Output-side**: `filterAiOutput()` scans every generated response. If it contains dosing
  instructions,
  tapering advice, "safe to quit cold turkey" claims, a diagnosis, or self-harm method content.
  The model is also instructed never to produce these via the system prompt, but the filter is
  the enforced boundary, not the instruction.

## Data use & consent

- The onboarding flow shows a one-time consent notice before anything is sent anywhere:
  situation text reaches Google's Gemini API; opt-in voice input streams audio to Google via
  the browser's Web Speech API.
- The **safety plan and up to three trusted contacts are stored in `localStorage` only** and
  are never sent to `/api/ai`. This is enforced in `useAi.ts`, which only ever sends `mode`,
  `persona`, `lang`, a capped situation string (500 chars), and up to 6 non-identifying tags.
- No server-side database. No accounts. No prompt or response content is logged.
- Google's free tier may use API input for model improvement; the consent notice says so
  explicitly and asks users not to share identifying details in the free-text field.

## Accessibility

Targets WCAG 2.2 AA:

- ≥56px tap targets throughout, tap-only triage and emergency flows (no typing required).
- Text-to-speech on every AI response; speech-to-text is opt-in, never required.
- Skip link, semantic landmarks, `aria-live` on AI output, visible focus rings.
- High-contrast palette, reduced-motion support.
- Full UI and AI output in both English and Malayalam, switchable at any time.

## Security

- `GEMINI_API_KEY` is read only in `gemini.ts`, which imports `server-only`, so importing it
  from a client component is a build error, not a runtime leak.
- Every request to `/api/ai` is zod-validated and capped (`aiSchema.ts`) before touching the
  prompt builder or Gemini; unknown fields and oversized payloads are rejected.
- Per-IP in-memory rate limiting (15 req/min) blunts abuse and runaway cost in a demo
  deployment; a production deploy would back this with a shared store instead of per-instance
  memory.
- Security headers set in `next.config.ts`: CSP (`connect-src 'self'`, so the browser only ever
  talks to Gemini through this server, never directly), `X-Frame-Options: DENY`,
  `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`
  (`microphone=(self)` for opt-in STT, camera/geolocation denied), HSTS.
- AI output is always rendered as text, never as HTML; there is no
  `dangerouslySetInnerHTML` anywhere in the app.
- Errors from the AI provider (missing key, network failure, empty response) are caught and
  mapped to a generic `502 {"error":"ai_unavailable"}` so no internal detail (key state, stack
  trace, provider error text) reaches the client.

## Known limitations

- Rate limiting is per-instance in-memory; it resets on cold start and doesn't share state
  across serverless instances. Fine for a hackathon demo, not for production scale.
- Malayalam TTS voice availability depends on the browser/OS; the app always shows text as a
  fallback regardless of speech support.
