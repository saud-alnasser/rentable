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
- [x] AEP's files are 5.8.1's, and `aep check` passes: it finds 0 failures and 0 warnings
- [x] `aep upgrade` lists nothing but what waits for the human's word: it lists only `AGENTS.md` and `CLAUDE.md`
- [x] Every decision of a finished effort that still binds stands in a page, with its reason: the rules and contexts already held them, and they stay
- [x] Every finished effort is one `spec.md` in this release's format, with nothing recorded lost: the converter compares every line of the old files with the new ones, over 49 efforts: 0 lost
- [x] `git diff --stat` against `main` shows no application code: nothing under `apps/` or `packages/` changed
- [ ] The checks pass on the pull request

# Out of scope
Any change to what the product does, and the updates Renovate has open.

# Decisions
- The 49 finished efforts keep every word: spec, plan, tickets and log are one `spec.md` each. Only each ticket's "Relevant areas" was left out, a list of where to start reading at the time. The commit before this one has it.
- The pages were corrected rather than rewritten, because most of what they say is true and specific. What went is their own history: what a sentence used to say, and when it changed. Every "Why" and every quotation of the human's stays.
- `rules/credentials.md` describes the one kind of link there is today. It had told the story of three, each correcting the one before.
- `version-control.md`, `tracker.md` and `references/github.md` were about AEP 4's tickets and are rewritten short. Stacking on Graphite stays, `stack: true`.
- `references/git.md` went, being generic git, and `friction.md` went into the pages for pnpm, cargo and the workstation.
- A staged state is written in the effort's own worktree, where it had one of its own: AEP 5.8 makes one worktree per effort.
- The step of `integration` that checked AEP's index now runs `aep check`, which covers more. The job keeps its name, since the ruleset requires it.
- `integration` now also builds the Rust side when `packages/workspace-migrations/` changes: `build.rs` compiles those files into the binary, and such a change skipped the build before.
- The label job replaces the two labelers, which ran on `pull_request_target`. `labels.yml` went with them: nothing read it.
- Effort 824 is finished with six checks nobody ticked. They stay unticked, as recorded.
- No review round: pages, settings and workflows, with every check run by a machine.

# Needs you
- Accept or change the new `AGENTS.md`, and let `CLAUDE.md` go: `aep upgrade` prints both diffs.
- Confirm `.aep/product.md`, which is new.
