# Status — Thuna

**Phase:** Phase 3–6 integration session in progress on branch `ui`. Build/lint/tests all green,
README written, coordination bus with the UI agent live. **Blocked on: a working Gemini API key
(quota issue, not code).**

## Where things stand (branch `ui`)

Git log (newest first): `4a894c2` README + turbopack.root fix · `2fc65e8` lint fixes + quota
diagnosis logged · `d57678d` UI safety-routing fix · `d587af5` COORDINATION.md added ·
`9ba5d09` earlier backend snapshot · `77901b3` backend Phase 3–6 · `2ea7c74` UI client build.

- **All 77 vitest tests pass; `tsc --noEmit` clean; `eslint` clean (0 errors, 0 warnings);
  prettier clean.**
- `npx next build` succeeds with 0 errors, 0 warnings (Turbopack workspace-root warning fixed).
- Two-agent parallel split (backend this thread, UI a separate agent) is holding: disjoint file
  ownership, coordinating live through `docs/COORDINATION.md`.

### Backend / integration (this thread, committed)
- `src/lib/aiSchema.ts`, `src/lib/gemini.ts`, `src/app/api/ai/route.ts`, `next.config.ts` — all
  from the prior session, unchanged this session except the `turbopack.root` addition.
- `docs/COORDINATION.md` — new. Live two-way log with the UI agent; contract frozen and copied
  in. Current `STATUS: clear`.
- `README.md` — new. Overview, hackathon alignment, setup, env, architecture, safety/triage
  model, data-use & consent, accessibility, security. Passed through the humanizer skill.
- `.env.local` — created locally (gitignored), holds the real key from AI Studio's `Promptwars`
  project. Same key already set in Vercel (Preview + Production) by the user directly.

### The Gemini quota issue (read before touching this again)
`/api/ai`'s error handling is confirmed correct: on any provider failure it returns the
contracted `502 {"error":"ai_unavailable"}`, nothing leaks, nothing crashes. The problem is one
level up: calling Gemini directly with the real key throws a `429` with
`limit: 0` on `generate_content_free_tier_requests` for the `Promptwars` GCP project
(972592820181). That project has no free-tier quota provisioned. This is **not fixable in
code**. Two paths forward, both need the user:
1. Generate a fresh key via aistudio.google.com/apikey using "Create API key in **new**
   project" instead of attaching to the existing `Promptwars` project.
2. If that also 429s with `limit: 0`, check free-tier eligibility at
   ai.google.dev/gemini-api/docs/rate-limits for this Google account.
User also floated swapping to an OpenAI/GPT key as a fallback; flagged as a bad idea given this
is explicitly a Google for Developers hackathon and the submission form asks which Gen AI
service was used. Only worth reconsidering if Gemini is provably unfixable before the deadline.

An earlier UI report of a raw `HTTP 500` from `/api/ai` was traced to a stale `next dev` process
squatting on port 3000 from an earlier session, not this route. Logged and acknowledged in
`docs/COORDINATION.md`.

### UI (parallel agent, branch `ui`, own commits)
- Commit `2ea7c74` (full client build) + `d57678d` (safety-routing + tap-access fixes, made
  after reading `docs/COORDINATION.md`). UI is using a mocked-200 response path for smoke
  testing while the live key is blocked, which is a legitimate substitute per the coordination
  log.

## NOT done yet
1. **Get a working `GEMINI_API_KEY`** (see above) — everything else in the AI path is verified
   and waiting on this.
2. Once the key works: re-run the local end-to-end smoke test for all 4 modes
   (coping/script/companion/education) + crisis + blocked flags with real model output (not
   just the 502 path, which is already confirmed).
3. Update the Vercel env var with the working key (`vercel env rm` + `vercel env add`, since a
   non-working key is already set there).
4. Push branch `ui` to `origin` (github.com/Nivish-21/promptwars-thuna) — code-ready now, will
   do this pass regardless of the key blocker per user instruction.
5. Verify the live Vercel URL once the key + push are both in place.

## Watch-items / gotchas
- `.gitignore` `.env*` also ignores `.env.example` → it was force-added once. Consider a
  `!.env.example` exception (not yet done, low priority).
- `AGENTS.md` + `CLAUDE.md` are still UNTRACKED (predate this work) — user's call whether to
  commit.
- Malayalam TTS voice may be absent → text always shown. Free-tier Gemini may train on inputs;
  only non-identifying situation text is sent; safety plan/contacts never leave the device.
- Port 3000 can be squatted by a stale `next dev` process across sessions — always check
  `lsof -i :3000` or read the actual `next dev` startup log for the real port before testing
  `/api/ai` manually.

## Locked decisions (unchanged from prior sessions)
Next.js 16 + TS strict + Tailwind v4; Gemini 2.0 Flash server-side, data-minimised; all 4 AI
modes exposed; `/api/ai` non-streaming JSON; localStorage only; Vercel. Parallel two-agent split
with disjoint file ownership, coordinating through `docs/COORDINATION.md` this session.

---

## CURRENT STATUS — 2026-07-25, post-submission (supersedes everything above)

Everything above is historical (pre-deploy-fix). Submission is in. Live app and `origin/main`
are both current and match.

- **`origin/main` = `bdc9307`.** Live URL (`promptwars-ruby-psi.vercel.app`) verified serving
  this exact commit (fetched the deployed JS bundle to confirm, not just a green deploy log).
- **Final eval score: 92.19 → 94.01** after the ThunaApp monolith split (see changelog "Final
  submission sprint").
- **Model in use:** `gemini-3.5-flash-lite` (not `gemini-2.0-flash` as the locked-decisions
  line above still says — that line is stale, kept for history).
- **Architecture:** `src/components/ThunaApp.tsx` (the 1115-line monolith) no longer exists.
  Every route imports its own screen component directly from `src/components/screens/`.
- **Malayalam TTS fix (commit `bdc9307`):** `useSpeech` now detects real per-language voice
  availability instead of assuming `ml-IN` works; UI shows an honest fallback note when no
  Malayalam voice is installed, rather than mispronouncing text in the wrong voice. See
  changelog "Malayalam TTS honesty fix" for detail.

### Outstanding — not done yet
1. **Rotate the Gemini API key.** It was committed into local git history (`docs/status.md` in
   commit `a1a31d9`, dropped before it reached GitHub) and also sits in `git stash@{0}`. It
   never reached GitHub, but it is a live key and must be rotated in AI Studio, then updated in
   `.env.local` and Vercel.
2. **Clean the stash.** `git stash list` still holds `stash@{0}` containing the leaked key
   (`git stash show -p stash@{0} | grep` confirmed 2 matches). Drop it after rotation
   (`git stash drop stash@{0}`) — don't drop it before rotating, in case anything else useful
   is in there; check first.
3. `docs/CODEX_BRIEF.md` and `AGENTS.md`/`CLAUDE.md` remain untracked — user's call whether to
   commit.
4. `docs/COORDINATION.md` (the two-agent coordination bus) is now stale/no longer needed —
   fine to leave as historical record, not blocking anything.

---

## CURRENT STATUS — 2026-08-09, README accuracy release

This section supersedes the operational state above. Work is on
`docs/readme-current-state-20260809`, based on `origin/main` at `873af12`; `main` and the
production deployment have not moved.

- `README.md` now describes the shipped hackathon demo, all 11 page routes, exact setup and npm
  scripts, `gemini-3.5-flash-lite`, the route-specific screen architecture, API contract,
  consent/data boundary, government-verified safety contacts, security controls and honest
  limitations. It no longer claims Gemini 2.0, a deleted `ThunaApp`, separate active KIRAN service,
  retrieval grounding or formal WCAG compliance.
- KIRAN's standalone entry and number were removed from `src/data/helplines.ts` and
  `src/data/knowledge.ts` because the Government of India reports that KIRAN merged into
  Tele-MANAS in 2022. `src/data/safetyContacts.test.ts` now locks the current Tele-MANAS/DISHA
  crisis routing and prevents the superseded number returning.
- Next.js and `eslint-config-next` are at 16.3.0. Range-scoped npm overrides resolve patched Nano
  ID, brace-expansion and JS-YAML versions without changing unrelated direct dependencies.
- Verification is green: clean `npm ci`; full and production audits at 0; Prettier; TypeScript;
  ESLint; 79/79 Vitest tests; Next.js production build with 14 generated routes; README
  fence-aware structure, secret, stale-wording and local-link checks; and HTTP 200 from every
  hosted page route.
- User-owned untracked `AGENTS.md`, `CLAUDE.md`, `docs/CODEX_BRIEF.md`, `.env.local`, and the
  secret-bearing stash remain untouched and uncommitted.

### Next step

Commit the authorised files, push the documentation branch, open and verify a draft PR, then
append the publication reference. Do not merge `main` or trigger a production deployment without
separate approval.

### Known issues outside this release

- Rotate the exposed local Gemini key, then inspect and remove the secret-bearing stash. This
  remains a user-authorised credential operation and was not attempted here.
- `CompanionScreen.tsx` duplicates response-tool rendering and can leave an inert Malayalam
  Listen control when no compatible voice exists. Fix it in a separate functional change.

### Publication — 2026-08-09

Draft PR [#1](https://github.com/Nivish-21/promptwars-thuna/pull/1) is open and mergeable from
`docs/readme-current-state-20260809` into `main`. GitHub reported no configured status checks at
publication time. The pushed branch SHA matched the local commit, the remote README SHA-256 matched
the local file byte-for-byte, and remote `main` remained at `873af12`. The PR was not merged and no
production deployment was requested. Credential rotation and stash cleanup still require separate
explicit user authorisation.

### Main publication authorised — 2026-08-09

The user separately authorised publishing PromptWars after being told that the review branch was
already pushed and that moving `main` could trigger production. Immediately before the release,
PR #1 remained open, draft, clean and mergeable from `ba00ba2` into `main` at `873af12`, with no
configured status checks. The repository permits merge, squash and rebase methods; rebase merge was
selected to preserve its recent linear history and the task's logical commits. The source branch
will be retained. The credential and duplicated-response-tool issues above remain out of scope.

### Main publication complete — 2026-08-09

PR [#1](https://github.com/Nivish-21/promptwars-thuna/pull/1) was marked ready and rebase-merged
into `main` at `2026-08-09T11:59:48Z` after the final branch head passed Prettier, ESLint,
TypeScript, 79/79 tests, both zero-vulnerability audits and the 14-route production build. GitHub
reported merged `main` commit `d7cd375`, retained source branch `ad3100b`, and no configured status
checks. The remote README Git blob matched the validated local file at
`3ce75d43ef83ad56f56fd4a089bf1715d0b12714`.

No automatic production deployment followed the merge: GitHub reported no deployment record,
Vercel's newest `promptwars` production deployment remained 15 days old, and the public domain
continued returning its older cached build. No manual deployment was attempted. The separate
credential-rotation and duplicated-response-tool issues remain unchanged and out of scope.
