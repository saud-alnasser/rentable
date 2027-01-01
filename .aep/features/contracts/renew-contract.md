---
iteration: v0.13.0
proof: `apps/desktop/src/lib/contract/renewal/tests/router.test.ts` "renewing produces a successor whose term follows the original’s", `apps/desktop/src/lib/contract/renewal/tests/router.test.ts` "renewing at a different rent gives the successor that rent and leaves the renewed contract as it was", `apps/desktop/src/lib/contract/tests/router.test.ts` "the reconcile links a renewal nothing recorded, and a second pass changes nothing"
---
# Renew a contract for another term

The new contract starts the day after the old one ends, with the same tenant and units, and with the old rent unless you
change it. The old one stays as it was, no longer counts as ending soon, and cannot be renewed twice. A follow-on
contract you made by hand is recognised as a renewal too.
