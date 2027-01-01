---
iteration: v0.4.0
proof: `apps/desktop/src/lib/payment/tests/router.test.ts` "recording a payment increases the contract paid amount", `apps/desktop/src/lib/payment/tests/form.svelte.test.ts` "a new payment opens on today and on the amount due this cycle", `apps/desktop/src/lib/payment/tests/router.test.ts` "a payment records how it was paid, its reference and its note, and reads them back"
---
# Record a rent payment

The form opens on today and on what is due now. You may add how it was paid (cash, bank transfer, cheque or Ejar), its
number and a note. A date in the future is refused, and so is a payment on a contract that is paid in full or
terminated. A payment can be corrected or deleted later, or copied to start the next one.
