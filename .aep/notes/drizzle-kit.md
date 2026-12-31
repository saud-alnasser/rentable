---
when: the database schema changed and a migration has to be generated
checked: 2026-12-22
version: drizzle-kit 0.31.10
source: the code and configuration, read on 2026-12-22
---
# drizzle-kit

Generates migration SQL from a schema module. The workspace schema is generated here and applied
elsewhere, which is the part most often misread.

Docs: <https://orm.drizzle.team/docs/kit-overview>. Fetch before any command not listed
here, and before changing a config.

## One schema, one config

| | `apps/desktop/drizzle.config.ts` |
| --- | --- |
| what it describes | the **workspace** schema, a user's ledger, in SQLite |
| schema read from | `apps/desktop/src/lib/platform/database/schema.ts` |
| SQL written to | `packages/workspace-migrations/migrations/` |
| who applies it | **the desktop, over the wire**, at creation and under a lease |

**Nothing applies the workspace set to a replica at startup**, and that is the row most often
misread: it is applied to the workspace's database on the organization's account through its
pipeline endpoint, by whichever member creates or opens it, and every replica receives it as
pages. Who applies a *workspace* migration is [[notes/desktop/persistence]]'s, under
*Boundaries*.

**The desktop's `out` deliberately leaves the package** — it writes to
`packages/workspace-migrations/`, because the SQL is not the desktop's alone (`build.rs` embeds it
for Rust, and `memory.ts` builds the test database from it) and a copy in either one is a second
place it can change.

## Generate a migration

```bash
pnpm db:generate:desktop         # the workspace schema
```

The script's name says which database the verb means. Run it after every schema change. It writes one `.sql` file
and updates `meta/`; read the file before committing it, because a generated migration that also
has to *move* data is rewritten by hand rather than replaced.

**Format what it wrote.** drizzle-kit rewrites `meta/_journal.json` with its own indentation, which
`prettier --check .` fails and the `integration` gate runs — so a generated migration lands with a
hundred-line diff over a seven-line change unless `pnpm format` follows it.

## The dev-only commands

```bash
pnpm db:migrate:desktop   # applies to DATABASE_URL — a convenience database, not the app's
pnpm db:studio:desktop
pnpm db:seed:desktop      # faker data
pnpm db:purge:desktop
```

**`DATABASE_URL` is not the running app's database.** It is read from `apps/desktop/.env` by drizzle-kit
and by the seed and purge scripts only; the app resolves its own path from Tauri settings.
Pointing one at the other is a mistake, not a shortcut.
