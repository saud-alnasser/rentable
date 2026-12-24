---
status: implemented
title: AEP 5.13.0
effort: low
time: "20m (AEP's files as released, one gate run and one round of checks)"
merge: auto             # the human's usual answer for this project, written by aep open
bypass: allowed          # the human's usual answer for this project, written by aep open
product: effort           # the human's usual answer for this project, written by aep open
took: 20m
---

# Outcome
This repository runs AEP 5.13.0: agents keep the chores, the speed targets and what is noted for later,
and 3D work, mockups, lasting proposals and every new screen get a second look.

# Context
The Claude project "aep" announced the release, and this project's coordinator passed it on
(2026-12-24). No effort was in progress here. 5.13.0 came out before 5.12.0 had merged, so this
effort took it in and keeps its name.

# Constraints
- What this repository ships does not change.

# Checks
- [x] AEP's files are 5.13.0's, and `aep check` passes: 274 artifacts, 0 failures, 0 warnings
- [x] `aep upgrade` lists nothing new: it says nothing is left from an older release; three workflow files that differ from the kit's are a look, not a change
- [x] The repository's own gate passes: on this machine, 2026-12-24, in 1,291 s beside other work: types, lint, 2,137 TypeScript tests, 1,386 component tests and `cargo fmt`, 0 failed

# Out of scope
Anything outside `.aep/`.

# Decisions
- No review round: AEP's files as released, with every check run by a machine.

# Needs you
