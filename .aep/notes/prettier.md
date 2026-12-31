---
when: formatting, or a CI formatting failure has to be reproduced locally
checked: 2026-12-24
version: prettier 3.9.6
source: the code and configuration, read on 2026-12-22
---
# prettier

The formatter, and half of the CI gate — `pnpm check` runs `prettier --check .`, so a
formatting miss fails the run exactly like a type error. Configured in `.prettierrc`: tabs,
single quotes, no trailing commas, **printWidth 100**, with the Svelte and Tailwind plugins
loaded.

Docs: <https://prettier.io/docs/en/options>. Fetch before changing an option or adding a
plugin — the Tailwind plugin must stay last in the `plugins` array or it stops sorting
classes.

## Format, and check without writing

```bash
pnpm format                    # prettier --write .
pnpm exec prettier --check .   # what CI runs, via `pnpm check`
```

`pnpm lint` also runs the check, so `pnpm check` and `pnpm lint` overlap on prettier. That
is why CI runs `pnpm exec eslint . --concurrency 4` directly rather than `pnpm lint` — see `eslint.md`.

## Format one file

```bash
pnpm exec prettier --write apps/desktop/src/lib/contract/router.ts
```

## What prettier does not touch

`.prettierignore` excludes the lockfiles, `/apps/desktop/static/`, `build`, `**/tauri/target`,
the generated `**/src/lib/i18n/i18n-*.ts`, `.turbo`, and **`/.aep/`** with **`/.claude/`**.

The config stays at the root and most of what it names lives in `apps/desktop/`, so the entries
are either rooted at the package or written `**/`-first. An entry still anchored at the
repository root matches nothing and reports nothing — the failure is silent.

The `.aep/` entry matters: most files there are installed from AEP, and reflowing them would make
every update show changes nobody made. `AGENTS.md` is not ignored, so it is formatted like the rest
of the root.

The Svelte plugin means `.svelte` files are formatted by prettier, not by any editor-specific
formatter. Check `.vscode/` settings before blaming prettier for a diff it did not make.

## On Windows, an old clone fails `--check` on every file

`.gitattributes` holds `* text=auto eol=lf`, so a fresh clone or worktree has LF and passes. A
clone made before that line keeps its CRLF copies until each file is checked out again, and
prettier flags every one while CI is green. **Do not fix it with `pnpm format`**: that rewrites the
whole tree. Read past it instead:

```bash
pnpm exec prettier --check . --end-of-line auto
```
