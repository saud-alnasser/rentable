# rentable

An offline-first desktop tracker for rent payments: a Tauri 2 (Rust) shell around
a SvelteKit 2 and Svelte 5 frontend, on a local SQLite replica that syncs with a
Turso account the organization's owner holds. Everything runs in the desktop app.

## Start here

Read `.aep/protocol.md`: the rules, who decides what, the loop, and where
things live. Everything else loads when it applies.

Check a change with `pnpm check && pnpm exec eslint . --concurrency 4 && pnpm test`, and one
under `apps/desktop/tauri/` also with `pnpm test:rust`.
