# Dependencies — Thuna

All free / open-source. Only one external API (Gemini free tier). Node 20+.

## Runtime dependencies
| Package | Purpose |
|---|---|
| `next` (15.x) | App Router framework + server routes (secure API key handling). |
| `react`, `react-dom` (19.x) | UI. |
| `@google/generative-ai` | Gemini SDK — server-side only. |
| `zod` | Validate + cap all input at the API boundary (security). |
| `tailwindcss`, `postcss`, `autoprefixer` | Styling. |
| `class-variance-authority`, `clsx`, `tailwind-merge` | shadcn/ui class utilities. |
| `@radix-ui/react-slot`, `@radix-ui/react-dialog`, `@radix-ui/react-label`, `@radix-ui/react-select` | Accessible primitives behind shadcn/ui components we use. |
| `lucide-react` | Accessible icons. |

## Dev dependencies
| Package | Purpose |
|---|---|
| `typescript`, `@types/react`, `@types/react-dom`, `@types/node` | Types (strict mode). |
| `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom`, `@vitejs/plugin-react` | Testing. |
| `eslint`, `eslint-config-next` | Lint (code-quality score). |
| `prettier` | Format (per global standard). |

## Browser-native (no package)
- **Web Speech API** — `SpeechRecognition` (STT) + `SpeechSynthesis` (TTS). Zero-typing voice.

## Environment variables
| Var | Scope | Notes |
|---|---|---|
| `GEMINI_API_KEY` | Server only | Never `NEXT_PUBLIC_`. Set in `.env.local` and Vercel project settings. |

Provide `.env.example` with `GEMINI_API_KEY=` (empty) and never commit real keys.

## Install (bootstrap)
```bash
npx create-next-app@latest thuna --typescript --tailwind --eslint --app --src-dir --use-npm --no-import-alias
cd thuna
npm i @google/generative-ai zod lucide-react class-variance-authority clsx tailwind-merge \
      @radix-ui/react-slot @radix-ui/react-dialog @radix-ui/react-label @radix-ui/react-select
npm i -D vitest @testing-library/react @testing-library/jest-dom jsdom @vitejs/plugin-react prettier
```
(shadcn/ui components added via `npx shadcn@latest add button dialog input label select card`.)

## Static data (no external service)
- `src/data/centres.ts` — 14 Kerala district de-addiction centres (name, district, phone).
- `src/data/knowledge.ts` — small trusted knowledge base (WHO/Vimukthi facts, myth-vs-fact)
  used to ground the AI companion and education Q&A.
- `src/i18n/en.json`, `src/i18n/ml.json` — UI strings.
