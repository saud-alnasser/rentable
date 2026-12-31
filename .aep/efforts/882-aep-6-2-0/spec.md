---
status: implemented
title: AEP 6.2.0
effort: medium
time: "45m (the move and its follow-ups; the gate took 487 s last time, counted twice)"
merge: auto             # the human's usual answer for this project, written by aep open
bypass: allowed          # the human's usual answer for this project, written by aep open
product: effort           # the human's usual answer for this project, written by aep open
took: 8m
---

# Outcome
This repository runs AEP 6.2.0, and nothing in it points at a page of version 5 that moved.

# Context
The Claude project "aep" announced the release, and this project's coordinator passed it on
(2026-12-31), with the human's answer on what may change outside `.aep/`. No effort was open.

# Constraints
- What this repository ships does not change.
- Outside `.aep/`, only what belonged to version 5 changes.

# Checks
- [x] The move ran, and no tracked file outside `.aep/` still calls version 5's program or first page: `git grep` finds none; the comments that name `.aep/references/` and the lint's ignore of `.aep/scripts/` stay true
- [x] The two tests that read `.aep/` read the moved notes, and each was seen failing on a broken page: a glob to a folder that is gone, and a component note without its blocks
- [x] A new test holds every link in the rules and notes, and was seen failing on a broken one: `[[contexts/gone]]` in `rules/data.md`
- [x] The repository's own gate passes: `aep gate`, 2026-12-31, 333 s: types, format, lint, both test suites and `cargo fmt`

# Out of scope
The application, and the pages of finished efforts.

# Decisions
- The step in `integration.yml` that ran version 5's check goes: it fails once `protocol.md` moves. The link test takes over what still matters of it.
- Version 5's `contexts/` and `references/` stay as they were, so that the way back works; the rules, the tests and `AGENTS.md` read the notes.
- No review round: beside the moved pages the change is small, and each test was seen failing.

# Needs you
