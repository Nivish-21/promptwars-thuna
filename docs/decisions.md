# Technical decisions

## 2026-08-09 — Rebase-merge PromptWars PR #1

**Decision:** Mark draft PR #1 ready and use GitHub's rebase-merge path into `main`, retaining
the source branch.

**Alternatives considered:** A squash merge would collapse the substantive repair and its
publication record into one commit. A merge commit would preserve both but introduce the first
non-linear merge in the recent project history. A direct refspec push would bypass the PR's
review record.

**Reasoning:** The repository permits all three methods and recent `main` history is linear.
Rebase merge preserves the two logical commits while keeping that history shape and recording
the publication through PR #1. Retaining the branch avoids an unnecessary destructive deletion.
