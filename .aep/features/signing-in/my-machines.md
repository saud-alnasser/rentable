---
iteration: v0.14.0
proof: `apps/desktop/src/lib/organization/session/tests/machines.svelte.test.ts` "this machine is listed first and marked, with when each machine was seen and added", `apps/desktop/src/lib/organization/session/tests/machines.svelte.test.ts` "signing every other machine out asks first, naming every other machine and not this one", `apps/desktop/tauri/src/organization/session/heartbeat.rs` "a_machine_signed_out_on_its_own_is_gone_after_one_heartbeat_and_back_with_its_password"
---
# See your machines and sign one out from afar

Your account lists every machine you are signed in on and when it was last seen. Sign out one of them, or all the others;
your password stays the same and lets you back in.
