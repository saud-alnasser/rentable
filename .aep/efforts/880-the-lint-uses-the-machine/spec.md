---
status: accepted
title: A faster lint
effort: medium
merge: auto             # the human's usual answer for this project, written by aep open
bypass: allowed          # the human's usual answer for this project, written by aep open
product: effort           # the human's usual answer for this project, written by aep open
---

# Outcome
The lint over the whole repository, the longest part of the gate, takes clearly less time, and
still reports everything it reports today. For the agents and people who wait for the gate.

# Context
The note `slowed-eslint-over-the-whole-repository-in-319e`: 673 s in one gate, beside three other
checks on a machine other work kept at 100 %. Handed out by the project's coordinator, 2026-12-24.

# Constraints
- Nothing the lint catches today is missed: not an error that a change in another file, in the
  ESLint config or in a dependency causes.
- Where no safe way gains enough, the lint stays as it is and the numbers say why.

# Checks
- [ ] The time before and after, measured the same way on the same files, repeated, with what limits it
- [ ] The same files are linted and the same problems reported as before, on the tree as it is and on one with planted errors, one of them caused by a change in another file
- [ ] The gate, CI and the pages that name the lint command agree
- [ ] The repository's own gate passes

# Out of scope
The other parts of the gate. Which rules are on.

# Decisions

# Needs you
