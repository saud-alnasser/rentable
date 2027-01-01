---
when: the request touches complexes or units
checked: 2026-08-27
---
# Property

The physical things being rented: the buildings, and the spaces inside them.

## Language

**Complex**:
A named building or property at a location. Owns units.

**Unit**:
A rentable space within a complex. Carries a status of `occupied` or `vacant`.

## Boundaries

- **Nothing writes unit status directly.** It is derived from the unit's assignments and
  written back by reconciliation; the rule that computes it belongs to the contract
  context, because occupancy is a question about contracts.
- **A unit belongs to exactly one complex**, and a complex owns its units — deleting either
  is constrained by what still references it. A complex is deleted together with its units, which
  needs the permission to delete units too, and undo brings all of it back. Where any contract,
  whatever its state, holds one of them, nothing is deleted.
