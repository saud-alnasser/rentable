---
status: implemented
title: A faster lint
effort: medium
merge: auto             # the human's usual answer for this project, written by aep open
bypass: allowed          # the human's usual answer for this project, written by aep open
product: effort           # the human's usual answer for this project, written by aep open
time: "1h (a one-line change if it holds; a few measured lint runs of minutes each and one gate of up to 20 minutes)"
reviewed: 9915e856d4d6921f4f7d2a25c4cee146b6f00a83
rounds: 1
review: 1 round, 1 Nit and 1 Pre-existing, both fixed
took: 21m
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
- [x] The time before and after, measured the same way on the same files, repeated, with what limits it: 199 s and 208 s before, 77 s and 80 s with 4 threads, over 1,285 files on a machine other work kept 70 to 90 % busy; the processor limits it (TypeScript, once for each Svelte file), and memory limits the threads (2.9 GB before, 10 GB with 4, 17 GB with 8)
- [x] The same files are linted and the same problems reported as before, on the tree as it is and on one with planted errors, one of them caused by a change in another file: 1,285 files, 0 differing; with five planted files 1,290, 0 differing, 4 errors both ways; the error a change in another file causes is reported with threads
- [x] The gate, CI and the pages that name the lint command agree: `git grep "eslint \."` shows the flag in the gate, `integration.yml`, the root `lint`, `AGENTS.md` and three references
- [x] The repository's own gate passes: `aep gate` passed on 9915e856, and `land` runs it again on the last files

# Out of scope
The other parts of the gate. Which rules are on.

# Decisions
- Threads, not a cache: ESLint's cache kept a component clean after a type in another file made it wrong, tried with `--cache-strategy content`.
- 4 threads, not 8 or `auto`: each holds a TypeScript program of its own, about 2.5 GB, and CI's runner has 16 GB. 8 would save 20 s more.
- `.aep/worktrees/` is no longer linted from the main checkout: those are other branches, each linted in its own worktree. `.aep/scratch/`, throwaway files git ignores, is left out too. CI and a worktree lint the same tracked files as before.

# Needs you
