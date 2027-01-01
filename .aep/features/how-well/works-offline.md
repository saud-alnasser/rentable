---
iteration: i26
proof: `apps/desktop/tauri/src/database/mod.rs` "a_query_runs_while_a_replication_waits_on_a_silent_remote", `apps/desktop/tauri/src/database/mod.rs` "a_silent_remote_reads_as_offline_within_the_bound", by hand against a live Turso account: `apps/desktop/tauri/src/database/mod.rs` "unsent_changes_live_are_sent_after_an_addition"
---
# Records work without a connection

Records are read and saved on this machine, and a save and a read take under a second while the network hangs. A
network that says nothing for 30 seconds counts as offline. Changes are sent once it is back.
