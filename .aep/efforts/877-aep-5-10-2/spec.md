---
status: accepted
title: AEP 5.10.2
effort: low
time: "20m (AEP's files as released, one gate run and one round of checks)"
merge: auto             # the human's usual answer for this project, written by aep open
bypass: allowed          # the human's usual answer for this project, written by aep open
product: effort           # the human's usual answer for this project, written by aep open
---

# Outcome
This repository runs AEP 5.10.2: it takes later releases in by itself when told of one, and a
Claude project's instructions renew themselves as its cards do.

# Context
The Claude project "aep" announced the release, and this project's coordinator passed it on
(2026-12-23). No effort was in progress here.

# Constraints
- What this repository ships does not change.

# Checks
- [ ] AEP's files are 5.10.2's, and `aep check` passes
- [ ] `aep upgrade` lists nothing new
- [ ] The repository's own gate passes

# Out of scope
Anything outside `.aep/`.

# Decisions
- No review round: AEP's files as released, with every check run by a machine.

# Needs you
