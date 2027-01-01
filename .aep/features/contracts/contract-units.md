---
iteration: v0.4.0
proof: `apps/desktop/src/lib/contract/assignment/tests/router.test.ts` "the assignable set offers every unit no overlapping contract holds", `apps/desktop/src/lib/contract/assignment/tests/router.test.ts` "assigning a unit already held by an overlapping contract is rejected", `apps/desktop/src/lib/contract/assignment/tests/router.test.ts` "a unit cannot be assigned once the contract has payments"
---
# Change which units a contract holds, never renting one twice

You add and remove units on the contract's page, from one building or several. A unit another contract holds over the
same dates is not offered and not accepted. From the first payment on, the units stay as they are.
