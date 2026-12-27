---
status: implemented
title: Rust tests only for Rust
effort: medium
time: "1h (a small script with its tests; one full CI run of about 20 minutes)"
merge: auto             # the human's usual answer for this project, written by aep open
bypass: allowed          # the human's usual answer for this project, written by aep open
product: effort           # the human's usual answer for this project, written by aep open
allow: []
reviewed: 37856cc1083481d53177359fb6bc73ed3f55fa93
rounds: 2
review: 2 rounds, 3 Important, 3 Pre-existing and 4 Nit; all fixed but one Pre-existing, recorded under Decisions
took: 24m
---

# Outcome
A pull request that cannot affect the Rust code no longer waits for the Rust tests and the release
build in CI, and one that can is still tested in full. For the agents and people who wait for CI.

# Context
The note `slowed-the-rust-tests-in-ci-run-5f0b`: 596 s of a 20 min 40 s run, on #880, which changed
only an ESLint flag in `package.json` and `integration.yml`. Handed out by the project's coordinator,
2026-12-27. Two causes: the step "classify the change" counts every workflow, manifest and lockfile
as Rust, and main never holds a cached pass of `test:rust` that a pull request could restore.

The same list also misses files the Rust tests do read, so a change to one skips them today: the
organization's two locale files, `packages/workspace-permission/`, and `app-database.json`.

# Constraints
- Whatever the Rust build or its tests read counts as Rust, and so does a change to how CI runs them.
- Where the change cannot be read, everything runs.
- The required check keeps its name, `integration`.

# Checks
- [x] #880's own change is classified as no Rust, and so is a bump of an npm package: `node apps/desktop/scripts/rust-affected.mjs <base>` prints `false` for the commits of #880, #878 and #870, and for a `tailwind-variants` and lockfile bump on top of this branch
- [x] A change to each file the Rust side reads outside its folder is classified as Rust, and a test fails when the Rust side starts to read one that is not listed: 9 of 9 in `scripts/tests/rust-affected.test.ts`; its last test failed for a read planted in `build.rs`, a source, `Cargo.toml` and `tauri/tests/`, and before the two locale files were listed
- [x] A change to a Rust step of `integration.yml`, to its environment, or to the `test:rust` script or task is classified as Rust: the same tests, one case each, and any step of the workflow that is not named as other counts
- [x] A diff that cannot be read, or a classifier that fails, runs everything: an unknown base makes the script exit 1 and the step say `rust=true`; anything but `false` does
- [x] The wait, before and after, on the same change: the change of #880: Rust tests 596 s and release build 127 s before, 0 s now, beside about 110 s of toolchain, cache and library steps, read from run 51652999135 and the steps this change skips; not yet seen on a later pull request
- [x] This pull request, which changes the `test:rust` task, runs the Rust steps in full in CI and passes: run 52094776621 printed `rust=true` for the `test:rust` task; 980 Rust tests passed in 574 s, the release build in 150 s
- [x] The repository's own gate passes: `aep gate` passed in 154 s, and `land` runs it again on the last files

# Out of scope
How long the Rust tests take when they do run.

# Decisions
- `turbo.json` is the one list of what Rust reads. CI reads it from there, so the two cannot drift.
- A manifest or the lockfile is not Rust, except its `test:rust` script. A dependency bump no longer waits for the Rust tests.
- A change to one of the organization's locale files or to `packages/workspace-permission/` now does wait: the Rust tests read them, and nothing tested that before.
- Every step of `integration.yml` counts as Rust but six that are named, so a new step fails safe. A bump of node or of an action there still runs everything.
- The remembered pass of a tree now says whether the Rust steps ran, so a run that skipped them is no pass for one that needs them.
- Left as it was: moving a pull request to another base without a push starts no new run. Listening for `edited` would restart CI at every edit of a title or body.

# Needs you
