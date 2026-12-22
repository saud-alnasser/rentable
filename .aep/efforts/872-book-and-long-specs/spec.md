---
status: accepted
title: The design book and the long specs
effort: low
time: 40m
merge: human
bypass: never
allow: []
---

# Outcome
The design book has a home AEP 5.8.1 never calls stale, and a finished effort's
`spec.md` can be read in one go, with its plan and tickets beside it.

# Context
The human, 2026-12-22, on what #871 left: "resolve stated issues by tailor
things to fit in aep 5.8 without changes aep v5.8 or making compromise on its
structure". `aep check` calls `.aep/position/` retired and says to delete it, and
the book was in it. Sixteen specs were 67 to 272 KB.

# Constraints
- Nothing recorded is lost: a line leaves `spec.md` only for a file in the same effort's `notes/`.
- The book stays out of the repository.
- No application code changes.

# Checks
- [ ] The rule names the book's new home, both files are there byte for byte, and `aep check` gives no warning in the main checkout
- [x] No `spec.md` is over 80 KB, and no line is lost: the largest is 78 KB, where it was 272, and a script compared every line of the 16 split specs: 0 lost
- [x] `aep check` passes, and nothing under `apps/` or `packages/` changed: 254 artifacts, 0 failures, 0 warnings; `git diff --stat` shows `.aep/` alone
- [ ] The checks pass on the pull request

# Out of scope
What the finished efforts decided, and any page not named here.

# Decisions
- The book lives in `~/.aep/references/`, the human's own and shared by every project. `.aep/scratch/` is for throwaway files, and the repository must not hold a licensed book.
- `notes/plan.md` and `notes/tickets.md` are AEP's own place for what a spec outgrows. The outcome, requirements, constraints, risks and open questions stay in `spec.md`.
- No review round: pages only, with every check run by a machine.

# Needs you
