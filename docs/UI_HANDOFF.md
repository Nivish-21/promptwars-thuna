# UI Handoff — Thuna client

**Branch:** `ui`
**UI commit:** `2ea7c74 feat(ui): build Thuna recovery support client`

## Delivered UI surface

The client implementation is complete and committed in the UI commit above.

- Shared shell: EN/ML switching, Individual/Caregiver switching, skip link, semantic landmarks, persistent 108 emergency strip, and `Not a medical service` notice.
- Local-only state in `src/providers/AppProvider.tsx`: consent, persona, language, safety plan, and up to three trusted contacts, persisted in `localStorage`.
- AI client boundary in `src/hooks/useAi.ts`: all client AI traffic uses `POST /api/ai` and sends only `mode`, `persona`, `lang`, a user/chip `situation`, and fixed non-identifying tags.
- TTS plus opt-in Chrome speech recognition in `src/hooks/useSpeech.ts`; every interaction also presents text on screen.
- Functional route pages:
  - `/` home
  - `/triage`
  - `/craving`
  - `/emergency`
  - `/crisis`
  - `/scripts`
  - `/companion`
  - `/safety`
  - `/onboarding`
  - `/learn`
- Triage imports and calls `routeTriage` from `src/lib/triage.ts`; medical and crisis paths intentionally do not invoke AI.
- Companion creates a client-side typewriter reveal after a completed API response and pins 14416/108 if `response.crisis` is true.

## Privacy and safety contract confirmed

- `safetyPlan` and `contacts` are only stored/read in the provider and UI. They are not passed to `useAi` or `fetch`.
- Search found exactly one UI fetch call: `src/hooks/useAi.ts` → `POST /api/ai`.
- No `dangerouslySetInnerHTML` exists under `src/`.
- AI output is rendered as JSX text only.
- API error states are shown inline: `invalid_request`, `rate_limited`, `ai_unavailable`, and network failure all retain the screen and offer a calm fallback.

## Verification already performed

- Browser smoke test succeeded for Home → Triage → Craving.
- Browser smoke test confirmed UI switches to Malayalam at runtime.
- `npm run lint` completes with no errors. It currently prints warnings from backend-owned test files.
- Scoped strict TypeScript check over every UI file passed.
- `next build` compiled the application successfully before TypeScript failed on backend test configuration dependencies.

## Current blockers for backend/integration owner

### 1. Missing test dependencies block full TypeScript and production build

`npx tsc --noEmit` and `npm run build` currently fail after UI compilation because `vitest.config.ts` imports packages that are not available in installed dependencies:

```text
Cannot find module 'vitest/config'
Cannot find module '@vitejs/plugin-react'
```

**Action for backend owner:** reconcile `package.json` / `package-lock.json` and installed dependencies for the backend test setup. Add the missing dev dependencies only if they are intended to remain part of the project, then run:

```bash
npx tsc --noEmit
npm run build
```

### 2. Multiple lockfiles cause a non-blocking Next/Turbopack workspace warning

Next detects both `/Users/nivish/package-lock.json` and this repository's `package-lock.json`, and selects the parent directory as the workspace root.

**Action for integration owner:** decide whether to remove/reconcile the parent lockfile, or make the permitted `next.config.ts` adjustment to set the Turbopack root to this repository. This was not changed by the UI work.

### 3. Prettier is not declared as a project dependency

A Prettier check succeeded during UI work when available through `npx`, but it is not a declared project dependency; a later direct invocation was unavailable. The UI files follow the successful prior check, but a deterministic project-level command requires Prettier to be added by the dependency owner.

**Action for integration owner:** if the Done Gate requires it, add/pin Prettier in the project toolchain and run:

```bash
npx prettier --check .
```

## Working-tree ownership note

At the time this handoff was written, the following are uncommitted or untracked parallel backend/project artifacts and were not staged by the UI agent:

```text
M  docs/PRD.md
M  docs/plan.md
M  next.config.ts
M  package.json
?? AGENTS.md
?? CLAUDE.md
?? package-lock.json
?? src/app/api/
?? src/lib/aiSchema.test.ts
?? src/lib/aiSchema.ts
?? src/lib/gemini.ts
?? src/lib/prompts.test.ts
?? vitest.config.ts
```

The UI implementation itself is cleanly isolated in commit `2ea7c74`.
