---
status: accepted
title: AEP 5.8.3
effort: low
time: "45m (AEP's files as released, the pages it lists written again, one gate run and one round of checks)"
merge: human
bypass: never
allow: []
---

# Outcome
This repository runs AEP 5.8.3, and its own pages under `.aep/` have this
release's shape.

# Context
The human asked that every project on this machine moves to each release, "just
like before". The last one brought 5.8.2.

# Constraints
- The app does not change.
- A page keeps every requirement, reason and fact.

# Checks
- [ ] AEP's files are 5.8.3's, and `aep check` passes
- [ ] `aep upgrade` lists nothing

# Out of scope
Anything outside `.aep/`.

# Decisions
- No review round: AEP's files as released, and pages, with every check run by a machine.

# Needs you
