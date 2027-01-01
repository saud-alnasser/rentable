---
iteration: v0.13.0
proof: `apps/desktop/src/lib/tenant/tests/router.test.ts` "several tenants are deleted by one action, and the rest are named", `apps/desktop/src/lib/tenant/tests/router.test.ts` "a deleted selection is put back whole, each tenant with the identity it had"
---
# Act on several records at once

Tick the records you mean in a list, and delete them or export only those; contracts can also be ended or restored
together. The question says first which ones can't go and why, and one undo takes the whole action back.
