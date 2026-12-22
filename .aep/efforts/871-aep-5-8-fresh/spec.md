---
status: accepted
title: AEP 5.8, as if started on it
effort: medium
time: 2h
merge: human
bypass: never
allow: []
---

# Outcome
This repository runs AEP 5.8.1 and reads as if it had started there: its pages
say what is true of the code today, its finished efforts are in this release's
format, and its issues, labels, templates and checks are this release's.

# Context
The human asked for every project on this machine to be brought to 5.8 this
way, its issues, pull requests, contexts and entrypoints included.

# Constraints
- No application code changes.
- No finished effort is deleted: each keeps its outcome, checks, evidence and decisions, in one `spec.md`.
- `AGENTS.md` and `CLAUDE.md` change only once the human accepted the diff.
- Nothing under `apps/` or `packages/` changes.
- The repository is public: nothing private from another project goes in it.

# Checks
- [ ] AEP's files are 5.8.1's, and `aep check` passes
- [ ] `aep upgrade` lists nothing but what waits for the human's word
- [ ] Every decision of a finished effort that still binds stands in a page, with its reason
- [ ] Every finished effort is one `spec.md` in this release's format, with nothing recorded lost
- [ ] `git diff --stat` against `main` shows no application code
- [ ] The checks pass on the pull request

# Out of scope
Any change to what the product does, and the updates Renovate has open.

# Decisions

# Needs you
