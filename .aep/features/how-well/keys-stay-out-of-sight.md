---
iteration: v0.14.0
proof: `apps/desktop/tauri/src/turso/consent.rs` "the_platform_token_reaches_the_keyring_and_nothing_the_caller_can_read", `apps/desktop/tauri/src/organization/invitation/outstanding.rs` "the_list_never_carries_a_link_a_code_or_a_secret"
---
# Keys never reach the screen side of the app

The key to the owner's Turso account goes into the computer's own password store and is never handed to the part that
draws the screens. The list of waiting links shows facts about each link, never the link, its code or its secret.
