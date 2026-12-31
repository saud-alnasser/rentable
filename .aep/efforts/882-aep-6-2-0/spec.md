---
status: accepted
title: AEP 6.2.0
effort: medium
time: "45m (the move and its follow-ups; the gate took 487 s last time, counted twice)"
merge: auto             # the human's usual answer for this project, written by aep open
bypass: allowed          # the human's usual answer for this project, written by aep open
product: effort           # the human's usual answer for this project, written by aep open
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
- [ ] The move ran, and no tracked file outside `.aep/` still calls version 5's program or first page
- [ ] The two tests that read `.aep/` read the moved notes, and each was seen failing on a broken page
- [ ] A new test holds every link in the rules and notes, and was seen failing on a broken one
- [ ] The repository's own gate passes

# Out of scope
The application, and the pages of finished efforts.

# Decisions
- The step in `integration.yml` that ran version 5's check goes: it fails once `protocol.md` moves. The link test takes over what still matters of it.

# Needs you
