# A search for a contract no longer finds unrelated ones by an internal id

## goal

Someone who types a number into the contract search sees only contracts that the number belongs to.

- serves: A search finds only what belongs to the words typed

## limits

- The search by the contract's number, the tenant's name and phone, and the cost stays as it is.

## proof

A test that gives a tenant an internal id holding the searched digits, sees the unrelated contract listed before the
change, and not after it.

## decisions

- none yet; whether it is repaired now is asked and not answered

## done

- 2027-01-01: found by reading. The search of the contract list also compares the tenant's internal random id
  (`s.contract.tenantId`, near line 230 of `apps/desktop/src/lib/contract/directory/router.ts`). The cause is inferred, not shown.
  It made `apps/desktop/src/lib/platform/database/tests/search.test.ts` (line 87) fail once by chance.
- 2027-01-01: the same list of columns was read once more. The tenant's national ID isn't in it, so typing one finds no
  contract; the internal id may have been taken for it. The status and the interval are compared as they are stored
  (`active`, `3m`), so the Arabic word on the screen finds nothing. Both are only read, not tried.

## next

- Waits for the person's word on whether to repair it.
