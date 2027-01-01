---
iteration: v0.12.0
proof: `apps/desktop/src/lib/payment/tests/router.test.ts` "the ledger lists every payment of its contract, newest first", `apps/desktop/src/lib/payment/tests/ledger.test.ts` "a month group carries the first of its month and what its rows add up to"
---
# Read a contract's payments month by month

A contract's page lists its payments, newest first, under each month with that month's total. Each one opens a page of
its own.
