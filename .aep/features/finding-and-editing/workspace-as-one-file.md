---
iteration: v0.13.0
proof: `apps/desktop/src/lib/transfer/tests/round-trip.test.ts` "a workspace exported and imported into an empty one is the same workspace", `apps/desktop/src/lib/transfer/tests/router.test.ts` "a refused write leaves the workspace exactly as it was", `apps/desktop/src/lib/transfer/tests/transfer.test.ts` "a reference nothing answers to refuses the file whole, naming the sheet and the row"
---
# Move a whole workspace as one file

Export every tenant, complex, unit, contract and payment to one workbook, a sheet for each kind, and import it into
another workspace. It comes back as it was, renewals, refunds and ended contracts included. A file that
names a record it doesn't hold changes nothing.
