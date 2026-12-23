---
status: implemented
title: AEP 5.10.0
effort: low
time: "40m (AEP's files as released, each test command timed once, one gate run and one round of checks; not the wait for the human's answer)"
merge: auto              # the human's answer on 2026-12-23, written by a hook
bypass: allowed          # the human's answer on 2026-12-23, written by a hook
product: effort          # the human's answer on 2026-12-23, written by a hook
allow: []                # the human's answer on 2026-12-23, written by a hook
---

# Outcome
This repository runs AEP 5.10.0. Its settings say which tests run after each
fix, which run once on the finished change, and which take long, and a busy
machine no longer fails the component tests.

# Context
The human asked for every project on this machine to move to this release: "when
it passes merge, cleanup, update, delegate upgrades to threads". 5.9.0 asks each
project to name its tests at three speeds. 5.10.0 came out before this merged, so
both come in here.

# Constraints
- What this repository ships does not change.
- No page of its own is rewritten: they had this release's shape already.

# Checks
- [x] AEP's files are 5.10.0's, and `aep check` passes: 265 artifacts, 0 failures, 0 warnings
- [x] `aep upgrade` lists nothing new: it says nothing is left from an older release
- [x] `.aep/settings.md` names the tests at each speed, from commands timed here: one file takes seconds; the Rust tests took 839 s here with a full build, 636 s of it the tests: 980 passed, 0 failed, 17 ignored. They are `long:`, and run at night
- [x] The component tests pass with the 20-second limit: all 1,174 of the app's and 212 of the design package's, on 2026-12-23. The slowest take 2 to 3 seconds even on a good run
- [x] The repository's own gate passes: on this machine, 2026-12-23, in 354 s with the machine at 87 to 90% load: types, lint, 2,137 TypeScript tests, 1,386 component tests and `cargo fmt`, 0 failed

# Out of scope
Anything else outside `.aep/`, and any change to what the tests check.

# Decisions
- `long-when: nightly` is the human's answer, asked with the question tool on 2026-12-23. A merge only prepares a version, and CI runs the same tests on every change to the Rust code before it merges.
- The nightly run builds into `.aep/worktrees/_long`, about 13 GB: a worktree's own folder is too deep for Windows, and one shared with an effort would mix their results (`references/cargo.md`).
- The component tests may take 20 seconds each, where Vitest's own limit is 5. The human said yes on 2026-12-23, asked with the question tool. Four full runs of five had failed here on one component test over 5 seconds, while other projects were building. To undo: take `testTimeout` out of the two `vitest.config.js` files.
- No review round: AEP's files as released and a few settings, with every check run by a machine.

# Needs you
