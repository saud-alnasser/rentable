---
iteration: v0.20.0
proof: `apps/desktop/src/lib/startup/tests/sign-in.svelte.test.ts` "choosing the other organization draws its wall, asking for its username and password", `apps/desktop/tauri/src/organization/session/signin.rs` "two_organizations_open_with_their_own_passwords_and_roles", `apps/desktop/tauri/src/organization/session/forget.rs` "removing_one_organization_forgets_that_one_alone_and_the_last_leaves_the_welcome"
---
# Keep several organizations on one machine

The sign-in page lists the organizations on this machine. Choose one, add another or remove one; each has its own username
and password, and removing one leaves the others alone.
