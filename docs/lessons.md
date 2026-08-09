# Lessons

## 2026-08-09 — Production audit failed before README release

`npm audit --omit=dev --json` at commit `873af12` exited 1 with four high-severity
production findings: direct `next@16.2.11` retained vulnerable PostCSS and Sharp
versions, and the installed tree retained `nanoid@3.3.16`. The README release stopped
before editing. Upgrade only the compatible affected dependency paths, then require a
clean install, zero-advisory production audit, typecheck, lint, tests and build before
publication.

## 2026-08-09 — Multi-route curl flags were scoped to one URL

The first live-route probe supplied three URLs to one `curl` invocation but placed
`--output /dev/null` and `--write-out` only once. Curl applied output handling per URL,
so the second response body flooded the tool output and the route evidence was
incomplete. Probe each route in its own bounded invocation and record one status line
per URL.

## 2026-08-09 — Compatible Nano ID resolution stayed vulnerable

After changing Next.js and its ESLint config to 16.3.0 and regenerating the npm
lockfile, `npm audit --omit=dev --json` still exited 1 because npm retained
`nanoid@3.3.16` under compatible PostCSS ranges. The Next/PostCSS/Sharp findings were
gone. Constrain only the affected Nano ID 3.x range to patched 3.3.17, regenerate the
lockfile, then repeat clean-install and audit gates.

## 2026-08-09 — Production-only audit hid dev-toolchain advisories

After the production audit reached zero, a full `npm audit --json` exited 1 with two
high-severity development-tree findings: vulnerable `brace-expansion` paths under the
lint toolchain and `js-yaml@4.1.1`. These packages do not ship in the production tree,
but the repository gate is not clean. Trace both ranges and constrain only their
patched compatible releases before the final clean install and full audit.

## 2026-08-09 — README patch used stale paragraph context

An `apply_patch` intended to remove KIRAN from the README table and insert official
service links failed without changing the file because its expected paragraph context
did not match the current line wrapping. The README had already received earlier edits.
Re-read the literal target region after each substantial documentation patch and use the
smallest current context for follow-up edits.

## 2026-08-09 — Optional decisions ledger was assumed to exist

While preparing the authorised PR merge, `tail docs/decisions.md` failed because this
repository had never created that optional ledger. The failure did not change local or
remote state. Check optional ledger paths before reading them; when the first qualifying
decision occurs, initialise the missing file explicitly instead of assuming it exists.
