---
status: implemented
title: AEP 5.8.4
effort: low
time: "15m (AEP's files as released, one gate run and one round of checks; not the wait for the human's answer)"
merge: auto              # the human's answer on 2026-12-22, written by a hook
bypass: allowed          # the human's answer on 2026-12-22, written by a hook
product: effort          # the human's answer on 2026-12-22, written by a hook
allow: []                # the human's answer on 2026-12-22, written by a hook
---

# Outcome
This repository runs AEP 5.8.4, so an agent here asks the human once at the
start and carries the work to its merge.

# Context
The human asked for every project on this machine to move to this release, as
with 5.8.3. Its changelog asks for nothing by hand.

# Constraints
- What this repository ships does not change.
- No page of its own is rewritten: they had this release's shape already.

# Checks
- [x] AEP's files are 5.8.4's, and `aep check` passes: 257 artifacts, 0 failures, 0 warnings
- [x] `aep upgrade` lists nothing new: it says nothing is left from an older release
- [x] The repository's own gate passes: on this machine, 2026-12-22, in 269 s: types, lint, 2,137 TypeScript tests with 0 failed, and `cargo fmt`. The Rust tests run in CI

# Out of scope
Anything outside `.aep/`.

# Decisions
- No review round: AEP's files as released, with every check run by a machine.

# Needs you
