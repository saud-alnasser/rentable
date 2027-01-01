---
when: a list, a search or a rank filter feels slow, or an index, a stored search column, paging or pruning of the history is proposed
checked: 2026-08-21
source: work-the-surfaces-cannot-do and capabilities-only-one-surface-got, measured 2026-08-17 to 2026-08-21 on copies of the seeded workspace, 5,000 tenants
---
# What reading costs, measured

The figures say when a change is worth it. The payment index has its own in `schema.ts`, and why
lists are not paged is in [[rules/data]], *List reads*.

**Search.** The slowest was 19.6 ms, over 5,000 tenants, with every column folded. Folding only
the columns that can hold a foldable character brought it to 7.5 ms, and contracts from 11.2 to
1.8 ms. `search.ts` does that.
- No index helps: a search matches inside the text, so SQLite scans every row with or without one.
- A stored folded column is worth it from about 30,000 tenants, where the search would pass 50 ms.
  Then use a `STORED` generated column, which keeps itself right and read in 0.4 ms. SQLite adds
  one only by rebuilding the table. A `VIRTUAL` one gains nothing (7.5 ms), and a column filled by
  our own writes can fall out of step.

**One attention rank.** Reading every contract and ranking it took 67 ms for 1,138 contracts;
narrowing first on stored columns took 1.1 to 4.2 ms. The rank itself stays in TypeScript: in SQL
it would be a second copy of the rules about what is owed.

**The history.** About 57 bytes an entry, so a hundred changes a day is about 2 MB a year. Nothing
prunes it. `history/tests/router.test.ts` prints the current figure.
