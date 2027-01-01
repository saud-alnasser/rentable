---
iteration: v0.21.1
proof: `apps/desktop/src/lib/notification/tests/notification.test.ts` "an error raised through notify stands until it is closed, and carries the control", `apps/desktop/src/lib/list/tests/list-empty.svelte.test.ts` "a list whose read failed says so, and offers no create, no nothing yet and no count", `apps/desktop/src/lib/shell/tests/caught-error.svelte.test.ts` "with the shell standing it offers home and retry, retry last, and retry draws it again"
---
# Be told what went wrong, and try again

An error stays on screen until you close it. A list or a page that could not be loaded says so, never that it is empty,
and offers to try again. A screen that breaks leaves the rest of the app standing, with a way home.
