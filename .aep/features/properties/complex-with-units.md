---
iteration: v0.12.0
proof: `apps/desktop/src/lib/complex/tests/router.test.ts` "a complex and its units are created in one submission", `apps/desktop/src/lib/complex/unit/tests/name.test.ts` "a run names every unit from the first number to the last", `apps/desktop/src/lib/complex/unit/tests/router.test.ts` "a run colliding with a unit the complex already holds writes none of it"
---
# Record a building with its units

You enter a complex, its name, location and units, in one go. A run such as `A1-18` names eighteen units at once, and
more can be added later the same way. Two complexes never take one name, nor do two units of one complex; if a name is
taken, nothing is saved and you are told which.
