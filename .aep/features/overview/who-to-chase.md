---
iteration: v0.12.0
proof: `apps/desktop/src/lib/dashboard/tests/router.test.ts` "the queue is read overdue first, then owing, then ending soon", `apps/desktop/src/lib/dashboard/tests/router.test.ts` "each rank states its contract count and its money total", `apps/desktop/src/lib/dashboard/tests/router.test.ts` "a contract with a cycle falling due this week is under due soon, stating that cycle"
---
# See first which contracts need you today

The home screen lists contracts in four groups: overdue, owing, due within a week, and ending soon. Each group says how
many there are, and how much they owe where they do. It shows the first few and leads to the rest.
