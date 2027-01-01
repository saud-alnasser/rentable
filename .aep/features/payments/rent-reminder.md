---
iteration: v0.16.0
proof: `apps/desktop/src/lib/contract/tests/reminder.svelte.test.ts` "the reminder shows its message first, then opens WhatsApp addressed to the tenant with it", `apps/desktop/src/lib/contract/tests/reminder.svelte.test.ts` "the message can be switched to the other language before it is sent", `apps/desktop/src/lib/contract/schedule/tests/router.test.ts` "an owing contract’s reminder states what its late and due cycles lack, since the earliest of them"
---
# Remind a tenant of the rent on WhatsApp

For a contract that owes rent, or has some due within a week, the app writes the message with the amount and the date, in
Arabic or English. You read it first, then WhatsApp opens on the tenant's number with it. You send it; the app sends
nothing by itself.
