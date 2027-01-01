---
iteration: v0.16.0
proof: `apps/desktop/tauri/src/organization/role/mod.rs` "only_strictly_below_succeeds_for_every_management_flag", `apps/desktop/tauri/src/organization/role/mod.rs` "a_custom_role_lives_between_member_and_manager_and_its_holders_fall_to_member", `apps/desktop/tauri/src/organization/role/mod.rs` "a_workspace_override_is_set_replaced_and_cleared_and_read_everywhere"
---
# Decide what each person may do

Everybody has one role: owner, manager, member, or one you make yourself. One person can be allowed more or less than
their role, everywhere or in a single workspace. Nobody can change somebody who ranks level with or above them.
