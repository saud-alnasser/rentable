---
use-when: "running a task across this monorepo's packages, or explaining why one was skipped"
version: turbo 2.10.11
source: `turbo.json`, read on 2026-12-22
---

# Reference — Turborepo

## The tasks that exist here

**`turbo.json` defines three, and `build` is not one of them.** Turbo refuses a task it
has no definition for, so a command naming one runs nothing:

| Task | Runs | Caches |
| --- | --- | --- |
| `build:web` | the frontend bundle, after `^build:web` | `build/**` |
| `test` | the TypeScript suites | nothing |
| `test:rust` | the Rust suites | nothing |

**`build:web` rather than `build` is deliberate**, and `turbo.json` carries the reasoning:
the desktop's `build` bundles installers through the Tauri CLI, which is minutes of cargo
and outputs the task's `outputs` do not describe. So no package's installer build is
reachable from turbo at all.

**Building is therefore a pnpm script here, never a turbo task.** Root `build` is
`pnpm --filter "./apps/*" build` and includes those installers; `build:desktop` reaches the
one application. The `integration` workflow runs `pnpm build:web`, and nothing anywhere runs
`turbo run build`.

## Commands

```sh
turbo run test                   # every package, in dependency order
turbo run test --filter=<pkg>    # one package
turbo run test --filter=<pkg>... # a package and everything it depends on
turbo run test --force           # ignore the cache
turbo run test --dry=json        # what would run, and why
```

The root scripts are the entry points and each wraps exactly one of them: `pnpm test`,
`pnpm test:rust`, `pnpm build:web`.

## The cache is the thing to understand

A task reported as **cached** did not run. That is the point, and it is also the
trap: a passing `turbo run test` may have executed nothing at all.

**When a result matters as evidence, say whether it was cached** — and re-run
with `--force` if it was (`[[protocol]]`). A task whose `inputs` are
declared too narrowly caches across a change that should have invalidated it,
which is a finding about `turbo.json`, not about the run.

## Failure handling

- A task that "does not exist" is usually undeclared in `turbo.json` for that
  package, even though the script is in its `package.json`.
- Remote caching, where enabled, shares results between machines. A local result
  can come from CI. `--dry=json` shows the source.
- Never run a `publish`, `release`, or `deploy` task.
