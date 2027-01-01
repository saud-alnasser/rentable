---
iteration: v0.14.0
proof: `apps/desktop/tauri/src/organization/session/signin.rs` "a_password_opens_the_vault_with_no_remote_and_the_facts_follow_from_the_rows", `apps/desktop/src/lib/startup/tests/launch.test.ts` "a machine that stayed signed in opens its last workspace and never shows the wall", `apps/desktop/tauri/src/organization/member/password.rs` "a_password_change_touches_the_members_own_vault_and_no_other_row"
---
# Sign in with your own password, even offline

A username and a password open your place in the organization, with or without internet. After that rentable opens straight
on your last workspace until you sign out. You can change your password whenever you like.
