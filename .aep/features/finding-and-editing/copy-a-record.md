---
iteration: v0.12.0
proof: `apps/desktop/src/lib/platform/tests/clipboard.test.ts` "a record’s details are one line each, in the order the surface reads them", `apps/desktop/src/lib/payment/tests/host.svelte.test.ts` "a duplicate keeps the method and starts without the reference and the note", `apps/desktop/src/lib/contract/tests/router.test.ts` "a duplicate of a renewal does not carry the contract it renews"
---
# Copy a record’s details, or start a new one from it

Copy details puts what a record says on the clipboard, a line for each fact, ready to paste into a message. A contract or
a payment can also be duplicated: the form opens filled in, without what belongs to the first one alone.
