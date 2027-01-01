---
iteration: v0.4.0
proof: `apps/desktop/src/lib/contract/tests/router.test.ts` "updating the cost updates the expected amount on reads", `apps/desktop/src/lib/contract/tests/router.test.ts` "a terminated contract is locked against updates", `apps/desktop/src/lib/contract/tests/router.test.ts` "a contract carrying a payment is still refused deletion, and keeps its units"
---
# Correct or delete a contract

You can change a contract's details, and what it should bring in follows. A terminated contract is locked until you
restore it. One that has payments cannot be deleted.
