---
iteration: v0.13.0
proof: `apps/desktop/src/lib/history/tests/router.test.ts` "entries are read most recent first", `apps/desktop/src/lib/history/tests/router.test.ts` "the account survives a restart", `apps/desktop/src/lib/history/tests/router.test.ts` "the workspace grows by a reported amount per entry"
---
# See what happened to a contract or a payment, and when

A history tab lists each change, newest first: added, edited, units changed, renewed, ended, restored, deleted. Undo and
redo are in it too, and it is still there after a restart. An entry takes under 500 bytes.
