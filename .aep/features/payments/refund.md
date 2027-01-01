---
iteration: v0.20.0
proof: `apps/desktop/src/lib/payment/tests/router.test.ts` "a live contract paid 1,000 beyond its total refunds 1,000 and refuses 1,001, naming the limit", `apps/desktop/src/lib/payment/tests/router.test.ts` "a terminated contract that received 5,000 refunds 3,000 then 2,000 and refuses 1 more", `apps/desktop/src/lib/payment/tests/voucher.svelte.test.ts` "the voucher carries every field of requirement 29 in both languages"
---
# Record money given back to a tenant

On a running contract you can return what was paid beyond its total; on a terminated one, up to all it received. The form
says the most you can return. Each refund prints as a payment voucher, in Arabic or English, with a line for the tenant
to sign.
