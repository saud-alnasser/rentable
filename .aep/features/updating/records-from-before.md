---
iteration: v0.16.0
proof: `apps/desktop/tauri/src/upgrade/record.rs` "every_record_of_each_version_is_read_into_the_export_and_written_as_its_workbook", `apps/desktop/src/lib/organization/workspace/tests/app-database-records.svelte.test.ts` "brought in, the records are written and the offer goes", `apps/desktop/src/lib/organization/workspace/tests/app-database-records.svelte.test.ts` "dismissed, the offer is written to this machine and goes, and stays gone"
---
# Bring in records from before organizations existed

Records that version 0.12 or 0.13 left on a machine are offered for import into a workspace, and kept as a workbook. You
bring them in or put the offer away.
