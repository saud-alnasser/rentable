---
when: updating the `turso` crate, proposing another client or engine for the replica, copying a replica's files, or writing a step that drops a column and adds one
checked: 2027-01-01
source: effort a-workspace-follows-its-user (evidence of 2026-08-13 to 2026-08-19), read again on 2027-01-01 against the source of turso 0.8.2, the version in `Cargo.lock`. A line marked "then" was not checked again
---
# The sync engine

What the code does because of the engine is said in the code (`database/mod.rs`, `held.rs`,
`corrupt.rs`, `unsendable.rs`). This page holds what it does not say.

## Traps

- **A replica's files are one set.** Putting an older copy of them back makes the engine take later
  writes, say yes, and never send them, with no error on either side (tursodatabase/turso issue 8129,
  open then). To repair a replica, set all its files aside and let a pull fill an empty one, as
  `corrupt.rs` does.
- **Drop a column and add one in the same table only when nothing is waiting to be sent.** A captured row
  is matched to the column names by position when it is sent (`database_replay_generator.rs`), so old
  values can land in the wrong column without an error (issue 5640, open then).
- **Never hand the engine a database it did not make.** With `bootstrap_if_empty` on, a file without
  its `-info` sidecar was written over, then; against a remote that speaks the MVCC protocol it is
  refused. Rows go in through the engine.
- **The remote decides the file's format.** Against an MVCC remote, the first pull turns the local
  file into MVCC mode, and ordinary SQLite can't open it any more. Which one Turso Cloud speaks was
  not established. So no tool or second driver may count on reading a replica.
- **The log is not emptied by itself.** The engine turns automatic checkpoints off, Turso's docs say
  to call `checkpoint()`, and the app never does. Applying a pull runs a passive one. How large
  the `-wal` file gets on a machine that writes much was never measured.
- **A push conflict is known only by its text**, "database sync engine conflict": `turso::Error` has no
  variant for it. Look for that text again after an update.
- **Keep `default-features = false`.** The defaults make mimalloc the allocator of the whole program
  and bring in a full-text search engine nobody uses.

## Measured

On 2026-08-18, through the JavaScript binding, against a live database:

- 1000 updates, one after another: 1457 ms, about 1.5 ms a row, and nothing sent meanwhile.
- The push of those 1000: one request of 307 ms, 329 kB. A pull that finds nothing: 260 ms.

So the cost of recomputing many rows is the local writes, not the network. Batch those first.

## Other ways, and why not (as of 2026-08, not tried again)

- **The `libsql` crate**: it does not link beside sqlx's bundled SQLite; 292 `sqlite3_*` symbols clash
  (`LNK1169`).
- **`@tursodatabase/sync` in the interface**: it is a native Node addon, and the WebView has no Node.
- **sqlx on top of turso's C interface**: then unpublished, its hooks were empty, and it did not
  enforce foreign keys. Worth another look if it is published and enforces them.
