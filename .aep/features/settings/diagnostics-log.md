---
iteration: v0.11.0
proof: `apps/desktop/src/lib/app/tests/settings-area.svelte.test.ts` "diagnostics folds nothing, shows the whole path, and reveals by an icon named for it", `apps/desktop/tauri/src/diagnostics/writer.rs` "the_log_stays_within_its_limits_however_much_is_written", `apps/desktop/tauri/src/diagnostics/writer.rs` "a_secret_never_reaches_the_file_by_any_route"
---
# Find the log when something fails

Settings shows where the app keeps its own log and opens the folder, so a failure can be looked into. The log stays on
this machine, leaves out passwords and tokens, and never grows past about 2 MB.
