---
status: implemented
title: AEP 5.10.1
effort: low
time: "20m (AEP's files as released, one gate run and one round of checks)"
merge: auto             # the human's usual answer for this project, written by aep open
bypass: allowed          # the human's usual answer for this project, written by aep open
product: effort           # the human's usual answer for this project, written by aep open
allow: []
---

# Outcome
This repository runs AEP 5.10.1, so a Claude project can keep a card about it, and
a merge past checks that never started says which they were.

# Context
The human asked for all six projects on this machine to move to this release:
"we update all other 6 projects. You have all permissions. I want it to be done as
fast as possible", and on merging: "i give you permission for the upgrade for every
project it handles auto merge and skip ci when biliing" (both 2026-12-23).

# Constraints
- What this repository ships does not change.

# Checks
- [x] AEP's files are 5.10.1's, and `aep check` passes: 268 artifacts, 0 failures, 0 warnings
- [x] `aep upgrade` lists nothing new: it says nothing is left from an older release
- [x] The repository's own gate passes: on this machine, 2026-12-23, in 348 s: types, lint, 2,137 TypeScript tests, 1,386 component tests and `cargo fmt`, 0 failed

# Out of scope
Anything outside `.aep/`.

# Decisions
- No review round: AEP's files as released, with every check run by a machine.

# Needs you
