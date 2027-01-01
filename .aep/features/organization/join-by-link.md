---
iteration: v0.14.0
proof: `apps/desktop/src/lib/organization/setup/tests/connect-screen.svelte.test.ts` "an invitation link pasted into the field lands on the password step, naming the organization", `apps/desktop/tauri/src/organization/invitation/join.rs` "the_owner_signs_in_at_the_wall_and_the_invited_member_opens_their_link", `apps/desktop/tauri/src/organization/invitation/machine.rs` "a_link_for_an_account_with_a_password_lands_at_the_wall_where_that_password_admits"
---
# Join with the link you were given

Open or paste the link, type its code and choose your own password, and you are in. If you have a password already, the
link adds this machine and you sign in with it.
