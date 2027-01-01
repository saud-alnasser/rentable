---
iteration: v0.4.0
proof: `apps/desktop/src/lib/update/tests/updater.svelte.test.ts` "a launch with a release out downloads it in the background and offers the restart", `apps/desktop/tauri/src/update/release.rs` "quitting_installs_a_downloaded_release_without_relaunching_after_the_route_back", `apps/desktop/src/lib/startup/tests/launch.test.ts` "a pending recovery stops startup and shows what is waiting"
---
# Stay on the newest version without looking for it

Rentable looks for a new version when it starts, fetches it in the background and offers to restart; otherwise it installs
when you quit. If an update did not finish, the next start says so.
