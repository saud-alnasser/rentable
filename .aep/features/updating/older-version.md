---
iteration: v0.21.0
proof: `apps/desktop/tauri/src/database/mod.rs` "a_workspace_below_its_write_floor_refuses_every_write_and_serves_reads", `apps/desktop/src/lib/organization/tests/read-only-notice.svelte.test.ts` "a workspace held read-only says it needs updating to make changes, with the update action", `apps/desktop/src/lib/startup/tests/held.svelte.test.ts` "en: a workspace a newer rentable upgraded stands on the workspace-held screen, and another opens from it"
---
# Go on with an older version after others have updated

Where your version can still read the data, you keep reading it, and a notice offers the update you need to make changes.
Where it cannot, a screen says so with the update on it, and your other workspaces still open.
