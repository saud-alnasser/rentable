---
iteration: v0.16.0
proof: `apps/desktop/src/lib/payment/tests/router.test.ts` "a payment's receipt states who paid, what for, the cycles it covers and what remains", `apps/desktop/src/lib/payment/tests/receipt.svelte.test.ts` "the page carries every fact of requirement 9, headed by the workspace that issued it", `apps/desktop/src/lib/payment/tests/receipt-host.svelte.test.ts` "the receipt opens in the preview, headed by the organization, on the application’s language"
---
# Give a tenant a receipt

Every payment has a one-page receipt with a number of its own: who paid and how, for which contract, units and due
dates, and what is left to pay. You see it first, then print it or save it as a PDF, in Arabic or English.
