---
status: implemented
title: AEP 5.14.0
effort: low
time: "40m (AEP's files as released; the gate took 1,291 s last time, counted once or twice)"
merge: auto             # the human's usual answer for this project, written by aep open
bypass: allowed          # the human's usual answer for this project, written by aep open
product: effort           # the human's usual answer for this project, written by aep open
took: 10m
---

# Outcome
This repository runs AEP 5.14.0: an agent that finishes an effort names what slowed it down, and
the worst of it gets fixed.

# Context
The Claude project "aep" announced the release, and this project's coordinator passed it on
(2026-12-24). No effort was in progress here.

# Constraints
- What this repository ships does not change.

# Checks
- [x] AEP's files are 5.14.0's, and `aep check` passes: 275 artifacts, 0 failures, 0 warnings; every file matches the release
- [x] `aep upgrade` lists nothing new: it says nothing is left from an older release; three workflow files that differ from the kit's are a look, not a change
- [x] The repository's own gate passes: each of its parts run on this machine, 2026-12-24: types, format, lint, 2,137 TypeScript tests, 1,386 component tests and `cargo fmt`, 0 failed; `aep gate` runs it whole again on the final files before landing

# Out of scope
Anything outside `.aep/`.

# Decisions
- No review round: AEP's files as released, with every check run by a machine.

# Needs you
