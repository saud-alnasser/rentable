---
status: accepted
title: AEP 5.9.0
effort: low
time: "40m (AEP's files as released, each test command timed once, one gate run and one round of checks; not the wait for the human's answer)"
merge: human
bypass: never
product: human
allow: []
---

# Outcome
This repository runs AEP 5.9.0, and its settings say which tests run after each
fix, which run once on the finished change, and which take long.

# Context
The human asked for every project on this machine to move to this release: "when
it passes merge, cleanup, update, delegate upgrades to threads". 5.9.0 asks each
project to name its tests at three speeds.

# Constraints
- What this repository ships does not change.
- No page of its own is rewritten: they had this release's shape already.

# Checks
- [ ] AEP's files are 5.9.0's, and `aep check` passes
- [ ] `aep upgrade` lists nothing new
- [ ] `.aep/settings.md` names the tests at each speed, from commands timed here
- [ ] The repository's own gate passes

# Out of scope
Anything outside `.aep/`, and any change to the tests themselves.

# Decisions
- No review round: AEP's files as released and a few settings, with every check run by a machine.

# Needs you
