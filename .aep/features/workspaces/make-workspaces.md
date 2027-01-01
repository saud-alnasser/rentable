---
iteration: v0.14.0
proof: `apps/desktop/tauri/src/organization/workspace/mod.rs` "an_owner_creates_a_workspace_migrated_recorded_signed_and_granted", `apps/desktop/src/lib/organization/workspace/tests/rename.svelte.test.ts` "the card names the workspace by its new name the moment the rename resolves, with no tab switch", `apps/desktop/tauri/src/organization/workspace/mod.rs` "deleting_a_workspace_is_the_human_intent_and_removes_the_rows"
---
# Keep separate books in separate workspaces

The owner makes as many workspaces as they need, each with its own records, and deletes one after being asked. A workspace
can be renamed by whoever is allowed to.
