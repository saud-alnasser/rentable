---
iteration: v0.14.0
proof: `apps/desktop/tauri/src/organization/invitation/mod.rs` "a_link_lapses_when_its_maker_said_or_when_its_credential_dies_if_sooner", `apps/desktop/src/lib/organization/member/tests/links.svelte.test.ts` "each link is a row named for its member, saying what it does, when it lapses and who made it", `apps/desktop/tauri/src/organization/invitation/outstanding.rs` "a_revoked_link_reads_revoked_on_the_accept_and_the_connect"
---
# Let somebody in with a link and a code

You send the link yourself and read its six-character code out separately. It works once and lasts from an hour to a week,
as you choose. The links nobody has opened yet are listed, and you can withdraw any of them.
