---
when: a change to the schema, to ids or to a push or a pull relies on what becomes of a change the remote refuses, of two records with one id, or of unsent changes when a table changed
checked: 2026-10-07
source: effort 857, live runs on throwaway databases with turso 0.8.2 and a reading of turso_sync_engine 0.8.2; the lines marked "read again" were checked in that source on 2027-01-01
---
# What the sync engine does with a conflict

Measured, not documented by Turso. Measure again when the `turso` version moves. The engine's other traps, its speed and the
clients that lost: [[notes/desktop/sync-engine]].

## A change the remote refuses is lost

- **A push is not all or nothing.** It is one batch in which every step runs while the transaction is open (`IsAutocommit`,
  read again). A refused row aborts only its own statement; the other rows, the marker of what was sent, and the commit go
  through. A contract landed this way without its refused tenant, and every other machine would pull it.
- **Only the first push says so.** The marker already stands past the refused row, so the next push answers `Ok`, and the row is
  gone everywhere after the next pull. A pull before any push fails to replay and changes nothing, each time it is tried.
- **The engine has no call to list, keep, retry or drop a refused change.** `stats().cdc_operations` is a local hint. The table
  `turso_cdc` keeps its rows after they are sent, so counting it doesn't say what is waiting.

So the shared database holds no unique rule on a value a person types ([[notes/desktop/persistence]]), and a push refused after an
upgrade holds the replica at once (`apps/desktop/tauri/src/database/unsendable.rs`).

## The same id from two machines becomes one record

An insert is sent as `ON CONFLICT(<primary key>) DO UPDATE` (read again). The later push overwrites the earlier record, with no
error. An id made from a phone or a national ID would therefore replace a different person's record without a word. Ids stay
random, and two equal records are brought together afterwards (`apps/desktop/tauri/src/database/heal.rs`).

## Which table changes an unsent change survives

| change at the remote | unsent changes of an older machine |
| --- | --- |
| a new table, a column that may be empty or has a default | sent and pulled without loss, in either order |
| a dropped index | the same; the index leaves the replica with the next pull |
| a dropped or renamed column | refused, and then lost as above |

Not tested: an older app that also carries an older engine.

## Why the remote doesn't judge the changes instead

"Pull, check, then push" was weighed for duplicates and lost. Another machine can push between the check and the push; none of our
code runs at the remote; and the engine's hook for changing what is sent is switched off in the Rust SDK
(`use_transform: false`, read again). No design keeps a value unique among machines that are offline.
