# rentable

An offline-first desktop tracker for rent payments: a Tauri 2 (Rust) shell around
a SvelteKit 2 and Svelte 5 frontend, on a local SQLite replica that syncs with a
Turso account the organization's owner holds. Everything runs in the desktop app.

## Start here

Read `.aep/rules.md`, which names the rule page for each kind of work, and
`.aep/project.md`: what this project is and how it is checked. `.aep/notes/` holds what
to know about an area or a tool; open a note when its `when:` line applies.

Check a change with `pnpm check && pnpm exec eslint . --concurrency 4 && pnpm test`, and one
under `apps/desktop/tauri/` also with `pnpm test:rust`.
