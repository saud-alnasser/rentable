---
iteration: v0.20.0
proof: `apps/desktop/tauri/src/organization/member/lock.rs` "a_locked_member_signs_in_and_reads_and_is_refused_every_other_act", `apps/desktop/tauri/src/organization/member/lock.rs` "the_owner_or_an_outranking_holder_of_either_flag_unlocks_once_the_password_is_set", `apps/desktop/src/lib/organization/tests/locked-notice.svelte.test.ts` "a locked session reads that the account is locked, until the session reads unlocked"
---
# Check a new member before they can change anything

Somebody new, or whose password was reset, can sign in and look but change nothing until the owner or a manager unlocks
them. Until then a notice tells them so.
