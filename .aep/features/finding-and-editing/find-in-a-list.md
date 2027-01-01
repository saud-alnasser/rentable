---
iteration: v0.13.0
proof: `apps/desktop/src/lib/platform/database/tests/search.test.ts` "an alef variant on either side finds the same name", `apps/desktop/src/lib/contract/directory/tests/router.test.ts` "the directory orders by every key the sort control offers", `apps/desktop/src/lib/payment/tests/router.test.ts` "a period narrows which payments the read returns"
---
# Search, sort and narrow any list

Every list of records has one bar above it to search and to choose the order. A name is found however its Arabic letters
are spelled, and a number in Arabic or western digits. Contracts also narrow to overdue, owing, due soon or ending soon,
and payments to this or last month or year.
