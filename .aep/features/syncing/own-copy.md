---
iteration: v0.14.0
proof: `apps/desktop/tauri/src/database/mod.rs` "a_query_runs_while_a_replication_waits_on_a_silent_remote", `apps/desktop/src/lib/startup/tests/running.test.ts` "closing a running application pushes what it holds before the window goes", `apps/desktop/tauri/src/database/corrupt.rs` "a_replica_that_is_not_a_database_is_set_aside_and_pulled_again"
---
# Keep working without internet

Your machine has its own copy of the workspace, so reading and writing go on while the connection is bad or gone. Changes
are sent when it is back and when you close rentable. A damaged copy is put aside and fetched again,
without what it had not sent yet.
