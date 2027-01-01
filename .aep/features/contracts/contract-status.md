---
iteration: v0.4.0
proof: `apps/desktop/src/lib/contract/tests/router.test.ts` "derived status is active within the period when not fully paid", `apps/desktop/src/lib/contract/tests/router.test.ts` "derived status is defaulted after the period without full payment", `apps/desktop/src/lib/contract/tests/router.test.ts` "derived status is expired after the period once fully paid"
---
# Know where each contract stands without setting it

A contract says by itself whether it has not started yet, is running, is running and paid in full, has ended unpaid, or
has ended paid. Dates and payments decide it; the only status you set yourself is terminated.
