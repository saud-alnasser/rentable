---
status: accepted
title: Rust tests only for Rust
effort: medium
time: "1h (a small script with its tests; one full CI run of about 20 minutes)"
merge: auto             # the human's usual answer for this project, written by aep open
bypass: allowed          # the human's usual answer for this project, written by aep open
product: effort           # the human's usual answer for this project, written by aep open
allow: []
reviewed: 37856cc1083481d53177359fb6bc73ed3f55fa93
rounds: 2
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
- [ ] #880's own change is classified as no Rust, and so is a bump of an npm package
- [ ] A change to each file the Rust side reads outside its folder is classified as Rust, and a test fails when the Rust side starts to read one that is not listed
- [ ] A change to a Rust step of `integration.yml`, to its environment, or to the `test:rust` script or task is classified as Rust
- [ ] A diff that cannot be read, or a classifier that fails, runs everything
- [ ] The wait, before and after, on the same change
- [ ] This pull request, which changes the `test:rust` task, runs the Rust steps in full in CI and passes
- [ ] The repository's own gate passes

# Out of scope
How long the Rust tests take when they do run.

# Decisions

# Needs you
