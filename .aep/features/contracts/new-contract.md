---
iteration: v0.15.0
proof: `apps/desktop/src/lib/contract/tests/router.test.ts` "a contract is created holding the units chosen for it, in one batch", `apps/desktop/src/lib/contract/tests/router.test.ts` "creation is refused a unit another contract holds over its term, and writes nothing", `apps/desktop/src/lib/contract/tests/started-from-a-record.svelte.test.ts` "a tenant's page opens the contract form with the tenant chosen"
---
# Make a contract with its tenant, units, dates and rent

One form takes the tenant, the units, the rent and how often it is paid: monthly, quarterly, every six months or
yearly. It works out the end date, which you may move by up to five days, and offers only units that are free for those
dates. You can start it from a tenant's or a unit's page with that one already chosen, or as a copy of another contract, whose
units you choose anew.
