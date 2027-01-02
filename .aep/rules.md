# Rules of this project

- Issues and pull requests are on GitHub; `.aep/rules/version-control.md` says how work lands and what makes a release.
- Changes may be stacked, with Graphite.
- The long check, the Rust tests, takes over nine minutes on Windows, so it is not part of the check.
  CI runs it on each change to the Rust code before that merges. Run it here for work on the Rust
  side, in the background, from a work folder in `.aep/worktrees/`: it builds into the short
  `.aep/worktrees/_long`, since a deeper path is too long for Windows.
- Windows long paths should be on. A drive letter is never mapped instead.

## principles

- **It works offline.** After the first run, signing in, reading and writing need no network. Changes sync when one comes back.
- **The owner's data stays on the owner's account.** There is no service of ours in between, and nothing collects diagnostics.
- **The app never shows something false.** A figure it cannot stand behind is not drawn as if it could.
- **A team shares it safely.** Each member reaches the workspaces they were granted and does what their role allows.
- **Arabic and English, light and dark, are equals.** A screen that reads in only one of them is broken.

These always hold:

- The app has users. A change to stored data carries what is already there across to the new shape: nobody sets up again, and no replica is dropped.
- A credential never leaves the Rust side.
- A read or a write goes to the local replica, never over HTTP.
- What a person just did to their data can be undone.

It will not be: a web or phone version, a server or an account system of ours, or Google Drive sync, retired in August 2026.

Turned down in earlier work, with the reason, so that nobody starts them again unasked:

- The app sends no message itself and does nothing while it is closed: it opens WhatsApp, and the person sends.
- A receipt is no tax invoice, has no running number, since machines that work offline can't share one, and shows the payment as it stands now.
- A payment always pays the oldest cycle first.
- One role for each member, the same in every workspace; only the owner holds the Turso account's authority; one single Turso token can't be ended.
- Permissions on records are held by the app and not by encryption. Only a read-only grant is a hard limit.
- An upgrade of the data is a deliberate act and never runs by itself. An older app reads newer data or updates, and translates nothing.
- Every date is a UTC day. An exported file holds no history. An import isn't undone as one step, and undo ends with the session.
- A password shows only while it is held. Language and appearance are no steps of the first run.

A change to these waits for the person's yes.

## pages

Open the page whose moment has come. Where one names an effort, a ticket or a requirement by its number, `.aep/notes/old-efforts.md` says how to read it.

- `.aep/rules/api-layer.md`: adding or changing a router, a domain module, a database client or transport, or anything crossing the Tauri IPC boundary; in apps/desktop/src/lib/api/**, apps/desktop/src/lib/app/**, apps/desktop/src/lib/feature/**, apps/desktop/src/lib/*/router.ts, apps/desktop/src/lib/*/*/router.ts, apps/desktop/src/lib/contract/row.ts, apps/desktop/src/lib/*/reconcile.ts, apps/desktop/src/lib/*/host.ts, apps/desktop/src/lib/*/tauri.ts, apps/desktop/src/lib/platform/database/**
- `.aep/rules/credentials.md`: a credential this application holds is being stored, refreshed, or handed to somebody; in apps/desktop/tauri/src/credential/**, apps/desktop/tauri/src/machine/**, apps/desktop/tauri/src/sync/**, apps/desktop/tauri/src/turso/**, apps/desktop/tauri/src/organization/**, apps/desktop/tauri/src/upgrade/**, apps/desktop/src/lib/sync/**, apps/desktop/src/lib/organization/**
- `.aep/rules/data.md`: a read, a write, a cached query, derived state, or undo is in question; in apps/desktop/src/lib/design/**, apps/desktop/src/lib/mutation/**, apps/desktop/src/lib/undo/**, apps/desktop/src/lib/transfer/**, apps/desktop/src/lib/api/**, apps/desktop/src/lib/platform/database/**, apps/desktop/src/lib/payment/**, apps/desktop/src/lib/contract/reconcile.ts, apps/desktop/tauri/src/database/**
- `.aep/rules/frontend.md`: writing or changing Svelte components, routes, styles, or client state; in apps/desktop/src/lib/**, apps/desktop/src/routes/**, apps/desktop/src/app.css, packages/design/src/**, packages/design/components.json
- `.aep/rules/interface.md`: a surface is being placed, built, or restyled — a screen, a block, a list row, a form, or a cell; in apps/desktop/src/lib/**/component/**, apps/desktop/src/lib/design/block/**, apps/desktop/src/lib/design/cell/**, apps/desktop/src/lib/dashboard/**, apps/desktop/src/lib/contract/**, apps/desktop/src/lib/payment/component/**, apps/desktop/src/routes/**, apps/desktop/src/app.css, packages/design/src/lib/block/**, packages/design/src/lib/primitive/**, packages/design/src/lib/tokens.css
- `.aep/rules/migrations.md`: adding or changing a workspace migration or an organization's change of format; in packages/workspace-migrations/**, apps/desktop/tauri/src/upgrade/format/**
- `.aep/rules/module-layout.md`: adding a module, a file, or a directory under src/ or tauri/src/, including throwaway prototype code; in apps/desktop/src/**, apps/desktop/tauri/src/**, packages/design/src/**
- `.aep/rules/staging.md`: a job's `needs you` holds a check the owner makes by looking at the interface, or a job holding one is handed over
- `.aep/rules/testing.md`: writing or changing a test, or deciding what a change must be tested at; in apps/desktop/src/**, apps/desktop/tauri/src/**, packages/design/src/**, packages/testing/**
- `.aep/rules/tracker.md`: reading, triaging or labelling an issue somebody opened, or resolving a bare #number
- `.aep/rules/version-control.md`: committing, branching, starting a job, or preparing work to land
- `.aep/rules/workstation.md`: about to create or delete anything on disk, choosing where a build writes, or writing a brief for an agent that will
