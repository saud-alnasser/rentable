---
status: accepted
title: AEP 5.9.0
effort: low
time: "40m (AEP's files as released, each test command timed once, one gate run and one round of checks; not the wait for the human's answer)"
merge: auto              # the human's answer on 2026-12-23, written by a hook
bypass: allowed          # the human's answer on 2026-12-23, written by a hook
product: effort          # the human's answer on 2026-12-23, written by a hook
allow: []                # the human's answer on 2026-12-23, written by a hook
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
- [x] AEP's files are 5.9.0's, and `aep check` passes: 263 artifacts, 0 failures, 0 warnings
- [x] `aep upgrade` lists nothing new: it says nothing is left from an older release
- [x] `.aep/settings.md` names the tests at each speed, from commands timed here: one file takes seconds; the Rust tests took 839 s here with a full build, 636 s of it the tests: 980 passed, 0 failed, 17 ignored. They are `long:`, and run at night
- [x] The repository's own gate passes: on this machine, 2026-12-23, in 270 s: types, lint, 2,137 TypeScript tests and the 1,174 component tests of the app with 0 failed, and `cargo fmt`. Two earlier runs failed on a component test's 5-second limit, a different one each time, while another project's build had the machine at 90 to 100%; the first of the two passes alone

# Out of scope
Anything outside `.aep/`, and any change to the tests themselves.

# Decisions
- `long-when: nightly` is the human's answer, asked with the question tool on 2026-12-23. A merge only prepares a version, and CI runs the same tests on every change to the Rust code before it merges.
- The nightly run builds into `.aep/worktrees/_long`, about 13 GB: a worktree's own folder is too deep for Windows, and one shared with an effort would mix their results (`references/cargo.md`).
- The component tests' 5-second limit is left as it is, though a busy machine can break it: the tests are outside this effort.
- No review round: AEP's files as released and a few settings, with every check run by a machine.

# Needs you
