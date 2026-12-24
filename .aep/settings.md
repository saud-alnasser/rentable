---
# What this project settled, read by aep.mjs. ~/.aep/settings.md comes before
# this file and .aep/settings.local.md after it, the later one winning; what
# only the team may set says so. aep settings shows what is in force.

# The team's: none, github, or gitlab. none: no issue, pull request, label, or forge call.
tracker: github
# The team's: run in every new worktree before work starts.
setup: pnpm install --frozen-lockfile
# The team's: after each fix, by hand, in seconds: one file, from its package's
# folder. [[references/vitest]] and [[references/cargo]] have the component and Rust ones.
quick: node --import tsx --test <file>.test.ts
# The team's: what a finished change has to pass before it closes or lands, read
# from main. The fast part of what CI runs: the Rust tests and the builds take
# over nine minutes on Windows, so CI runs them, and main requires it.
gate: pnpm check && pnpm exec eslint . --concurrency 4 && pnpm test && cargo fmt --check --manifest-path apps/desktop/tauri/Cargo.toml
# The team's: what takes longer than the gate may: the Rust tests. The build folder
# is short, since a worktree's own is too deep for Windows, and it is only theirs.
long: cargo test --manifest-path apps/desktop/tauri/Cargo.toml --target-dir ../_long -- --test-threads=1
# The team's: the human's answer on 2026-12-23. A merge only prepares a version, and
# CI runs these tests on every change to the Rust code before it merges.
long-when: nightly
# The team's: true where changes are stacked: a new effort branches from the
# current branch, where the effort's spec or vision grants allow: [stack].
stack: true
# The team's: the branch merges land on. The guard asks before any push to it.
base: main
# The team's, on Windows: warn, or required, which refuses to make a worktree
# while Windows long paths are off. AEP never maps a drive letter instead.
long-paths: warn

# Nothing here builds outside the checkout, so there is no outside: entry. The
# rest fits a machine or a person and is on its default: cap, model,
# runtime-setup, disk-floor, disk-warn, builder-worktrees, trim-after, output-warn,
# pages.
---

# Settings

What the team shares: values above, and one-line preferences here, each with its
date. Longer rules go in `rules/`. Your own for this project go in
`settings.local.md`, beside this file and never committed.
