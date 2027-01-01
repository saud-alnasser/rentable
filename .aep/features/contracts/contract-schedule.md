---
iteration: v0.16.0
proof: `apps/desktop/src/lib/contract/schedule/tests/schedule.svelte.test.ts` "each row shows its due date, the amount due, the amount paid, and its state as a named icon", `apps/desktop/src/lib/contract/schedule/tests/printed-schedule.svelte.test.ts` "every cycle of the contract is a row, with its due date, amount, what is paid, and its state", `apps/desktop/src/lib/contract/schedule/tests/printed-schedule.svelte.test.ts` "chosen in Arabic, it reads right to left in Arabic alone, with every figure in Western digits"
---
# See and print when each rent is due and what is paid

A contract lists every due date with its amount, how much of it is paid, and whether it is paid, late, due today, partly
paid or upcoming. Payments always fill the oldest first. You can print it or save it as a PDF, in Arabic or English.
