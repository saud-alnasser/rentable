---
status: implemented
title: The design book and the long specs
effort: low
time: 40m
merge: human
bypass: never
allow: []
---

# Outcome
This repository runs AEP 5.8.2. The design book has a home AEP never calls stale, and a finished effort's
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
- [x] The rule names the book's new home, both files are there whole, and `aep check` gives no warning in the main checkout: `cmp` finds the PDF identical, the guide gained only its header, and the check finds 0 warnings
- [x] AEP's files are 5.8.2's, and `aep upgrade` lists nothing: it says nothing is left from an older release
- [x] No `spec.md` is over 80 KB, and no line is lost: the largest is 78 KB, where it was 272, and a script compared every line of the 16 split specs: 0 lost
- [x] `aep check` passes, and nothing under `apps/` or `packages/` changed: 254 artifacts, 0 failures, 0 warnings; `git diff --stat` shows `.aep/` alone
- [x] The checks pass on the pull request: `integration`, the title and the labels, on cd550c2, and `main` requires `integration` on the last commit too

# Out of scope
What the finished efforts decided, and any page not named here.

# Decisions
- AEP 5.8.2 came out before this merged, so it came in here rather than in a pull request of its own.
- The book lives in `~/.aep/references/`, the human's own and shared by every project. `.aep/scratch/` is for throwaway files, and the repository must not hold a licensed book.
- `notes/plan.md` and `notes/tickets.md` are AEP's own place for what a spec outgrows. The outcome, requirements, constraints, risks and open questions stay in `spec.md`.
- `gate:` is the fast part of what CI runs: types, lint, TypeScript tests and the Rust format. With the Rust tests and the app's build it passed AEP's 540 s limit on Windows. Both stay in `integration`, which `main` requires.
- No review round: pages only, with every check run by a machine.

# Needs you
