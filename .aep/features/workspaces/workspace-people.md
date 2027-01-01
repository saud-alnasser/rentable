---
iteration: v0.14.0
proof: `apps/desktop/src/lib/organization/workspace/tests/page.svelte.test.ts` "the save grants every checked member at full access in the list order, then closes", `apps/desktop/src/lib/organization/workspace/tests/page.svelte.test.ts` "remove from workspace asks first, and withdraws only once answered", `apps/desktop/tauri/src/organization/workspace/mod.rs` "a_member_is_added_to_a_second_workspace_after_joining_without_their_password"
---
# Choose who can open a workspace

Each workspace has a page with the people in it. Add several at once, or take somebody out after being asked; those you
add need no new link or password.
