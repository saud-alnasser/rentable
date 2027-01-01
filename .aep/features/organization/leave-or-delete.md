---
iteration: v0.14.0
proof: `apps/desktop/tauri/src/organization/session/forget.rs` "forgetting_leaves_no_replica_no_record_and_no_authority", `apps/desktop/src/lib/organization/tests/disconnect.svelte.test.ts` "confirming calls the port once, and cancelling calls nothing", `apps/desktop/tauri/src/organization/member/removal.rs` "the_owner_deletes_every_workspace_then_the_organization_and_keeps_nothing"
---
# Leave an organization, or end it

Anybody can disconnect their machine: its copy is deleted there and nothing on Turso changes. The owner can delete the
whole organization with their password, with every workspace in it.
