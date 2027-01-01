---
iteration: v0.14.0
proof: `apps/desktop/tauri/src/organization/lease/mod.rs` "every_shipped_workspace_version_opens_for_its_owner_and_a_member_with_every_row", `apps/desktop/tauri/src/organization/lease/mod.rs` "a_pending_migration_copies_the_workspace_as_it_stood_before_applying", `apps/desktop/src/lib/organization/upgrade/tests/sheet.svelte.test.ts` "it lists the machines it stops and makes read-only by member, machine and rentable, and those not seen since apart, with the date"
---
# Bring old data along to a new version

A workspace from an earlier version opens with every record in it, and a copy is kept before it is changed. An upgrade
that would stop other people’s machines waits for somebody allowed to run it, who first sees whose those are.
