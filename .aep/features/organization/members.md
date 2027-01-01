---
iteration: v0.14.0
proof: `apps/desktop/tauri/src/organization/invitation/account.rs` "an_account_is_made_with_no_link_and_its_first_link_sets_its_password", `apps/desktop/src/lib/organization/member/tests/directory.svelte.test.ts` "each card says where its account stands, its password and its machine", `apps/desktop/tauri/src/organization/invitation/username.rs` "a_rename_is_read_back_by_the_members_list_and_the_row_is_signed_by_the_renamer"
---
# Add people and see where each one stands

Add somebody by username, role and workspaces. Each person has a card that says whether they have a password yet and
whether they are signed in on a machine, and their username can be changed later.
