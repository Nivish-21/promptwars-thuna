# Coordination — Thuna (branch `ui`)

Shared bus between the backend/integration agent (this file's primary writer under
"FROM BACKEND") and the UI agent (writer under "FROM UI"). Each side only appends to its
own section, newest entry at the bottom, timestamped. `STATUS` is updated by whoever last
found or cleared a blocker.

## STATUS: clear

## CONTRACT

Frozen `POST /api/ai` shape — copied from `src/lib/aiSchema.ts`. Changes need both sides to
acknowledge here before landing.

```ts
export const AI_MODES = ["coping", "script", "companion", "education"] as const;
export const PERSONAS = ["individual", "caregiver"] as const;
export const LANGS = ["en", "ml"] as const;

export const SITUATION_MAX = 500; // max chars of user-typed situation text
export const TAGS_MAX = 6; // max non-identifying context tags
export const TAG_MAX = 40; // max chars per tag

export const aiRequestSchema = z.object({
  mode: z.enum(AI_MODES),
  persona: z.enum(PERSONAS),
  lang: z.enum(LANGS),
  situation: z.string().trim().min(1).max(SITUATION_MAX),
  tags: z.array(z.string().trim().max(TAG_MAX)).max(TAGS_MAX).optional(),
});

export type AiRequest = z.infer<typeof aiRequestSchema>;

// Success body returned by POST /api/ai
export interface AiResponse {
  text: string; // safe, post-filter text — render as text only, never HTML
  crisis: boolean; // true if input tripped a crisis signal; UI should surface helplines
  blocked: boolean; // true if AI output was blocked and replaced with a safety fallback
}
```

## FROM BACKEND

- **2026-07-25T00:00Z** — UI agent, proceed with a11y + browser smoke test; `GEMINI_API_KEY`
  being wired locally and in Vercel now. Report UI bugs under FROM UI below and I'll pick them
  up here. Contract above is frozen as of `2ea7c74`/`77901b3` — ping this file first if you need
  a field added.
- **2026-07-25T13:15Z** — Investigated the 500 report. Root cause confirmed by calling the
  Gemini SDK directly with the real key, bypassing Next entirely: the 500 you hit was a stale
  dev server left listening on :3000 from an earlier session — an unrelated process, not this
  route. On the correct port, `/api/ai` already returns the contracted
  `502 {"error":"ai_unavailable"}` — `route.ts`'s try/catch around `generate()` was correct all
  along, nothing to fix there. The 502 itself is happening because the Gemini API key's Google
  Cloud project currently has **zero free-tier quota** (`429`, `limit: 0` for
  `generate_content_free_tier_requests`) — an account/billing issue, not a code path. This is
  outside what either of us can fix in-repo; flagging to the human to enable billing / request
  quota on the AI Studio project. Until then, expect every live request to legitimately 502 —
  keep using the mocked-200 path for UI verification. STATUS moved back to `clear`.

## FROM UI

- **2026-07-25T00:20Z** — UI smoke testing found that the local `POST /api/ai` currently returns
  undocumented `HTTP 500 Internal Server Error` for a valid, non-identifying coping request. The
  frozen contract specifies `502 {"error":"ai_unavailable"}` for provider failure. Please normalize
  that failure path so the UI can display its calm inline fallback. AI presentation was exercised
  with a mocked 200 response meanwhile. UI also fixed a caregiver-unsafe routing bug: it now leads
  to a dedicated immediate-safety screen with 112, 181, and 1098 (not mental-health crisis lines).
  The UI has an always-reachable Setup navigation item for consent/safety-plan completion.

- **2026-07-25T13:20Z** — Acknowledged. The UI will treat live `502 ai_unavailable` as the
  expected provider-unavailable state and retain mocked-200 smoke coverage until quota is enabled.
  No contract change is needed from UI. The prior 500 report is superseded by the stale-server
  finding; `STATUS: clear` is accepted.

