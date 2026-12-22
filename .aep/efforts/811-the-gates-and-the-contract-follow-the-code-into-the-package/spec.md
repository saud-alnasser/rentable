---
status: implemented
title: Gates and contract follow the code
---

# Outcome

Code that lives in `@rentable/design` is judged by the same gates that judged it in
`apps/desktop`, and the package's public contract is held by a test rather than by a docstring
nobody executes.

## Scope

- `eslint.config.js`, and how a SvelteKit-aware rule reaches a second project.
- `packages/design`'s component runner, and what supplies `$app/*` under it.
- A component test harness for `apps/desktop`, which has none.
- `callout.svelte`'s root attribute, and the two block tests written around its absence.
- What `record-surface` says while a record is on its way, in the contract and at the caller.
- The phone rule the desktop states in `cell/phone.svelte` and nothing holds shut.

## Requirements

1. A `goto` or a bare `href` written in a packaged component is judged by the same rule that
   judges one written in `apps/desktop`, or the gap is recorded where somebody adding a
   component would meet it.
2. `pnpm lint` reports zero warnings.
3. A component test in `packages/design` can render a subject that imports `$app/navigation`.
4. `record-surface`'s two contract keys and `back-control`'s reads of `previous` are covered.
5. A test can name the callout on a composed surface the way it names a dialog title.
6. `apps/desktop` can render a component in a test.
7. Rendering `startup-unreadable` outside its providers fails a test, and the message names the
   guard that was dropped.
8. A reader waiting on a record is told the record is on its way, in words about the record, in
   both locales, and the contract key and what the desktop supplies for it agree.
9. A phone number rendered under `dir="rtl"` is covered by a test, so the next surface that
   hand-rolls one is caught before a locale is opened.

# Context

Across #778, #779 and #781, 38 primitive families, fourteen helper modules and a set of blocks
crossed out of `apps/desktop/src/lib/design/` and into `@rentable/design`. **Every mechanism
that would have caught a mistake in that code stayed behind, and nothing failed when they did.**

**The lint gate half-sees SvelteKit navigation.** *This paragraph said the gate was inert in the
package, on a probe taken at #778. Re-measured on 2026-08-27 while building ticket 01, that is no
longer true, and the correction is left in place rather than rewritten away because it is what the
requirements below were cut against.* The rule does reach `packages/design/src/**`:
`packages/design/package.json` now declares `@sveltejs/kit` under `devDependencies`, which is what
the plugin resolves a SvelteKit version from, and the dependency arrived when the package started
importing `$app/*`. A probe in the same place carrying `goto('/somewhere')` and a bare
`<a href="/elsewhere">` reported both.

What is blind is the half that reads types. `no-navigation-without-resolve` accepts any value whose
type is `ResolvedPathname`, `@sveltejs/kit` ships that defaulting to `string`, and `svelte-kit sync`
is what narrows it per application. The package runs no sync and has no routes, so every `string`
passes and only a literal written in the package is caught. The same `goto(where ?? fallback)`
reports in `apps/desktop` and is silent in `packages/design`. **Nothing closes that from inside the
package**, because narrowing the type would mean naming a consumer's routes in the library written
not to know them. `[[references/eslint]]` carries the measurement and `[[rules/frontend]]` the
obligation it leaves on both sides.

The signal that remained was **four** `eslint-disable` directives eslint reports as unused, not two:
`back.svelte.ts`, `block/record-card.svelte`, `block/record-surface.svelte` and
`primitive/button/button.svelte`. Every one of them was measured to suppress nothing.

**The package's own test runner cannot load a component that navigates.** Four modules in
`@rentable/design` import `$app/*` — `back.svelte.ts`, `create-intent.ts`,
`block/record-surface.svelte`, and `back-control.svelte` transitively — and not one of them can
have a test, because `packages/design/vitest.config.js` declares no alias and
`svelte.config.js` deliberately declares none either. The attempt at #781 failed at resolution
rather than at an assertion: `Failed to resolve import "$app/navigation" from
"src/lib/block/record-surface.svelte"`.

**The desktop cannot render a component in a test at all.** Its `test` script is
`node --import tsx --test` alone; `vitest`, `jsdom` and `@testing-library/svelte` are
configured in `packages/design` only. That was survivable while the desktop owned its
components. It stopped being survivable at #779, when ten families became context reads:
`routes/+layout.svelte` draws `startup-unreadable` **outside** `DesignProvider` and
`TooltipProvider`, and that is the one screen with no error boundary above it and no way out
but quitting. Two things could make it throw, and both are held shut by a prop value rather
than by structure — `tone="error"` on the standalone surface, and `tooltip={false}` on two
`SurfaceAction` calls, against a prop that defaults to `true`. Neither guard is covered by
anything, and `svelte-check` cannot see either, because a missing context is a runtime throw.

**A primitive that no test can name is the same gap one layer down.** `callout.svelte` is the
one primitive with no `data-slot`, so the two block tests that need it anchor on
`div.rounded-md.border` — a class list rather than a name — and both carry a comment saying so.
A test asserting on the error line is then held to the callout's styling, and a purely visual
change breaks a test about words.

**And with nothing reading the contract, the contract is already wrong.** #781 inverted
`record-surface`'s strings onto the package's public contract, documenting `loadingRecord` as
what a record surface says while the record is still being read. Its only consumer supplies
`$LL.common.messages.loadingApp()`, so every record page in this application says `loading
app...` while a record is on its way, and the application loaded some time ago. The words on
screen did not change at #781; what changed is that the mismatch is now written into a
docstring saying one thing and the only consumer supplying another. The desktop's own locale
file has carried `loadingTenant: 'loading tenant...'` since long before, so the sentence this
wants already exists and is not used.

Four gaps and one defect, and the defect is the point: **the contract went wrong immediately,
and the only reason anybody knows is that a human read the docstring against the locale file.**

**And a rule the desktop already wrote down is waiting on the same harness.**
`[[efforts/810-the-contract-record-reads-as-one-in-arabic/spec]]` fixed two surfaces that drew a
number by hand, and the test that would catch the third could not be written, for the reason
above: the desktop cannot render a component in a test. That effort carried the test as a
criterion until 2026-08-27, when the human moved it here rather than hold two shipped fixes
behind an effort that had not started. It is the first thing the harness is for.

## Assumptions

- The vitest configuration in `packages/design` is a shape the desktop can follow rather than
  one that has to be redesigned for a SvelteKit application.

# Constraints

- **The package may import `$app/*`, and that is settled.** It is answered in
  `[[efforts/773-the-design-system-becomes-a-package/spec]]` under Open Questions, and it is an
  acceptance criterion of #781. This effort makes the runner agree with the decision; it does
  not reopen it.
- **Nothing added for the tests may reach a consumer.** The package's `exports` map is an
  identity wildcard over `src/lib/`, so a stub written there is public. `src/tests/` is not.
- **`data-slot="callout"` is the convention, not an addition.** Check what the other families
  spell it as before writing it, so the callout joins them rather than starting a second
  spelling.
- **Do not delete the two `eslint-disable` directives to clear the warnings.** Both are live
  surface: `back.svelte.ts` calls `goto`, and `button.svelte` renders anchors. Removing them
  clears the signal without closing the gap.
- **Decide whether the loading sentence is the contract's or the caller's before writing
  either.** `record-surface` is shared by every concept, so one contract key cannot name the
  record's kind. A per-concept sentence is a prop; a sentence that works for any record is a
  key. `[[rules/frontend]]` under the packaged-component rules has the test.
- **The lint fix stays narrow.** The gap is one rule scoped to one project, not the plugin.

# Checks

## What the spec asked for

1. `svelte/no-navigation-without-resolve` reports on `packages/design/src/**`, or a rule records
   that it does not and why.
2. The two `eslint-disable` directives eslint reports as unused resolve one way or the other:
   they suppress a rule that fires, or they go. `pnpm lint` reports zero warnings.
3. A component test in `packages/design` renders a subject importing `$app/navigation` without
   the run failing to resolve it. Whatever supplies `$app/*` is scaffolding under
   `packages/design/src/tests/`, reachable by no consumer, and `[[rules/testing]]` records the
   arrangement.
4. Tests cover what `record-surface` says while the record is on its way and where there is no
   such record, and `back-control`'s reads of `previous`.
5. `packages/design/src/lib/primitive/callout/callout.svelte` renders `data-slot="callout"` on
   its root, as every other primitive family does, and the two block tests that anchor on its
   shape ask for the slot instead. The comments explaining why they could not go with the
   workaround.
6. `apps/desktop` can render a component in a test, following `packages/design/vitest.config.js`
   and its `.svelte.test.ts` convention, with the split governed by `[[rules/testing]]`.
7. A test renders `startup-unreadable` with no `DesignProvider` and no `TooltipProvider` above
   it, as `+layout.svelte` does, and it passes. Removing `tooltip={false}` from either call site
   makes it fail, and the failure names the provider rather than surfacing as an unrelated
   render error. ~~Giving `StandaloneSurface` a `busy`, or a tone other than `error`, fails the
   same way.~~ **`or` is wrong, and the measurement is under ticket 05: it takes both.** The two
   are redundant guards rather than one condition each, which is what
   `startup-unreadable.svelte`'s own comment says and what this line lost. `busy` added with
   `tone="error"` kept passes; `tone="error"` dropped with no `busy` passes; the two together
   throw `a @rentable/design component rendered outside DesignProvider`. The criterion is met by a
   test that renders `StandaloneSurface` busy and untoned directly and asserts on that throw,
   which pins the mechanism rather than one mutation of it.
8. A record surface that is still loading renders a sentence about the record rather than about
   the application, in both locales, and the contract key and what the desktop supplies for it
   agree, so a second consumer reading the docstring supplies the same kind of sentence.
9. A component test renders `Cell.Phone` under `dir="rtl"` and asserts that the country code
   leads. It runs on the harness criterion 6 builds rather than on a second one.

   **Met with one stated deviation, recorded at converge rather than negotiated during the
   build.** jsdom lays nothing out, so the order the glyphs appear in is not observable and no
   assertion can watch the country code move. What the test asserts instead is the mechanism that
   moves it: under a body that is `rtl`, the element states `dir="ltr"` of its own rather than
   taking the direction above it. Deleting `dir="ltr"` from the cell fails the file, so the
   coverage is real, and it is one step removed from the words this line used. Asserting the order
   itself would need a layout engine, which means a browser-mode runner and a decision of its own.
10. `pnpm check`, `pnpm lint`, `pnpm test` and `pnpm build:web` pass.

## What proved it, ticket by ticket

### 01 · fix(tools): the lint gate judges navigation in the design package

A `goto` or a bare `href` written in a packaged component is judged by the same rule that judges
one written in `apps/desktop`, or a rule records that it is not and why, where somebody adding a
component would meet it. Either way `pnpm lint` reports zero warnings and the two live
directives mean what they say.

Traces requirement 1 and requirement 2 of the spec, and its criterion 1 and criterion 2.

- [x] `svelte/no-navigation-without-resolve` reports on `packages/design/src/**`, or a rule
      records that it does not and why. **Both, and that is the finding.** A probe component at
      `packages/design/src/lib/primitive/probe-nav.svelte` carrying `goto('/somewhere')` and
      `<a href="/elsewhere">` reported `5:8 error Unexpected goto() call without resolve()` and
      `9:4 error Unexpected href link without resolve()`, so the rule reaches the package. What
      it cannot see is a value typed `string`: `goto(where ?? fallback)` written identically in
      both projects reported in `apps/desktop` and was silent in `packages/design`.
      `[[references/eslint]]` records the mechanism and both measurements;
      `[[rules/frontend]]` records what that leaves the two sides owing. The probes were deleted.
- [x] The two `eslint-disable` directives eslint reports as unused resolve one way or the other:
      they suppress a rule that fires, or they go. **Four, not two, and they went.** Each was
      deleted in turn and `eslint <file>` run against the result: all four reported nothing, so
      none of them suppresses a rule that fires. The prose above each one stayed, and the three
      props that carry a path now say in their own docstrings that it arrives resolved.
- [x] `pnpm lint` reports zero warnings. `prettier --check . --end-of-line auto && eslint .`
      printed `All matched files use Prettier code style!` and nothing else.

### 02 · fix(design): the callout carries the slot attribute every other primitive carries

A test that wants the callout on a composed surface asks for the callout, the way it asks for a
dialog title or a dialog footer, rather than for a class list.

Traces requirement 5 of the spec, and its criterion 5.

- [x] `packages/design/src/lib/primitive/callout/callout.svelte` renders `data-slot="callout"`
      on its root, as every other primitive family does. The spelling was read off the 241 files
      that already carry one, and the attribute sits where they put it: after `bind:this`, before
      `class` and `{...restProps}`, so a caller can still override it.
- [x] The two block tests that anchor on its shape instead ask for the slot, and the comment
      explaining why they could not goes with the workaround. Both now select
      `[data-slot="dialog-content"] [data-slot="callout"]`, and both comments naming #796 went with
      the class list. `vitest run` on the two files: `Test Files 2 passed (2)`, `Tests 16 passed`.
      **The anchor was measured to be load-bearing**: with `data-slot="callout"` deleted from the
      primitive, `delete-dialog.svelte.test.ts` reported `1 failed | 7 passed`.
- [x] `pnpm check`, `pnpm lint` and `pnpm test` pass. `check` reported `0 ERRORS 0 WARNINGS` for
      both `packages/design` and `apps/desktop` and `All matched files use Prettier code style!`;
      `lint` printed the prettier line and nothing else; `test` reported
      `Tasks: 4 successful, 4 total`.

### 03 · fix(desktop): a record that is still loading says so about the record

A reader waiting on a record is told the record is on its way, in words that are about the
record, in both locales. The package's contract key and what the desktop supplies for it say
the same kind of thing, so a second consumer reading the docstring supplies the same kind of
sentence.

Traces requirement 8 of the spec, and its criterion 8.

- [x] A record surface that is still loading renders a sentence about the record rather than
      about the application, in both locales. `common.messages.loadingRecord` is
      `loading record...` and `جاري تحميل السجل...`, added beside `loadingSettings` in both locale
      files and regenerated into `i18n-types.ts` with `pnpm i18n`.
- [x] The contract key and what the desktop supplies for it agree. `+layout.svelte:93` supplies
      `$LL.common.messages.loadingRecord()` where it supplied `loadingApp()`, and
      `DesignStrings.loadingRecord`'s docstring now says the sentence is about the record and not
      about the application, and why this key cannot name the record's kind. **`loadingApp` went
      with it**: this change was its only reader, and a grep over `apps/` returns it in the locale
      files alone.
- [x] The spec's Open Question is answered in the spec before this is built, not during it:
      whether the sentence is the contract's or the caller's. Answered under `# Open Questions`,
      by applying `[[rules/frontend]]`'s *who knows the words* test. It is a contract key.
- [x] `pnpm check`, `pnpm lint` and `pnpm test` pass. `check` reported `0 ERRORS 0 WARNINGS` for
      both projects and `All matched files use Prettier code style!`; `lint` printed the prettier
      line and nothing else; `test` reported `Tasks: 4 successful, 4 total`.

### 04 · test(design): the package can test a component that navigates

A packaged component that navigates is tested in the package, the way a packaged component that
does not is, and the three subjects #781 left uncovered are covered.

Traces requirement 3 and requirement 4 of the spec, and its criterion 3 and criterion 4.

- [x] A component test in `packages/design` can render a subject that imports `$app/navigation`
      without the run failing to resolve it. `vitest.config.js` aliases the specifier to
      `src/tests/app-navigation.ts`, and both new files render subjects that reach it:
      `record-surface.svelte.test.ts` and `back-control.svelte.test.ts`, `Tests 3 passed` each.
- [x] `record-surface`'s two contract keys are covered: what it says while the record is on its
      way, and what it says where there is no such record. Both are asserted against a word the
      test supplies through the contract, so a hard-coded string would fail rather than pass by
      coincidence, and the not-found test asserts the loading sentence is **absent** as well.
- [x] `back-control`'s reads of `previous` are covered. Two of the three are reachable at render,
      the `aria-label` and the `sr-only` span, and both are asserted. The third is
      `Tooltip.Content`, which bits-ui instantiates only on open, so a render-time test cannot
      reach it: that is the limit the spec already names for eight families, and the test file
      says so. Where the control navigates to is covered too, and the fallback is a different
      screen from the trail so neither assertion can pass for the wrong reason.
- [x] Whatever supplies `$app/*` under test is scaffolding under `packages/design/src/tests/`,
      reachable by no consumer, and `[[rules/testing]]` records the arrangement. **Measured, not
      argued**: `await import('@rentable/design/tests/app-navigation.js')` from `apps/desktop`
      gives `ERR_MODULE_NOT_FOUND`, because the `exports` map sends `./*` to `./src/lib/*` and
      this file is one directory above that. The rule records the alias, why it is the runner's
      rather than the package's, and why `apps/desktop` needs none of it.
- [x] `pnpm check`, `pnpm lint` and `pnpm test` pass. `check` reported `0 ERRORS 0 WARNINGS` on
      2807 and 9209 files; `lint` printed the prettier line and nothing else; `test` reported
      `Tasks: 4 successful, 4 total`, with the package's vitest half at `Tests 58 passed`.

### 05 · test(desktop): the screen with no boundary above it is held shut by a test rather than by three comments

`apps/desktop` can render a component in a test, and rendering the startup subtree outside its
providers fails one, with a message that names the guard that was dropped.

Traces requirement 6 and requirement 7 of the spec, and its criterion 6 and criterion 7.

- [x] `apps/desktop` can render a component in a test. `apps/desktop/vitest.config.js` follows
      `packages/design/vitest.config.js` line for line except the plugin, which is `sveltekit()`
      rather than `svelte()` because a component here reaches `$lib/...` and `$app/...`;
      `src/tests/setup.ts` carries the same bits-ui scroll-restore wait; and `vitest`, `jsdom` and
      `@testing-library/svelte` joined the desktop's `devDependencies`. The `test` script is now
      the extglob and then `vitest run`, as the package's is. **The split was measured, not
      assumed**: the new glob collects `ℹ tests 877 / pass 877 / fail 0` under `node:test` plus
      `Test Files 1 passed / Tests 3 passed` under vitest, and the old `src/**/*.test.ts` collects
      `ℹ tests 878 / pass 877 / fail 1`, which is the misleading shape `[[rules/testing]]`
      describes. Nothing was dropped and the component file is off `node:test`.
- [x] A test renders `startup-unreadable` with no `DesignProvider` and no `TooltipProvider`
      above it, as `+layout.svelte` does, and it passes.
      `apps/desktop/src/lib/layout/tests/startup-unreadable.svelte.test.ts` renders it with no
      wrapper at all and asserts the name, the message and both controls' accessible names.
- [x] Removing `tooltip={false}` from either call site in `startup-unreadable.svelte` makes that
      test fail, and the failure names the provider rather than surfacing as an unrelated render
      error. Measured on both call sites in turn: each gives `1 failed | 2 passed` and
      `Error: Context "Tooltip.Provider" not found`, thrown by `Tooltip.Root` while rendering.
- [x] Giving `StandaloneSurface` a `busy`, or a tone other than `error`, makes it fail the same
      way. **It takes both, and the `or` in this line was wrong.** Measured one mutation at a
      time: `busy` added with `tone="error"` kept gives `3 passed`; `tone="error"` dropped with no
      `busy` gives `3 passed`; the two together give `1 failed | 2 passed` and
      `Error: a @rentable/design component rendered outside DesignProvider`. That is what
      `startup-unreadable.svelte`'s own comment already said, and the spec's criterion 7 is
      corrected to match. The suite holds the mechanism rather than one mutation: the third test
      renders `StandaloneSurface` busy and untoned directly and asserts on that throw.
- [x] `pnpm check`, `pnpm lint`, `pnpm test` and `pnpm build:web` pass. `check` reported
      `0 ERRORS 0 WARNINGS` on 2803 and 9208 files; `lint` printed the prettier line and nothing
      else; `test` reported `Tasks: 4 successful, 4 total`; `build:web` reported
      `Tasks: 1 successful, 1 total`.

### 06 · test(contract): a test holds the phone rule shut

A phone number rendered under `dir="rtl"` is covered by a component test, so the next surface
that hand-rolls one fails a gate rather than a locale.

Traces requirement 9 of the spec, and its criterion 9.

- [x] A component test renders `Cell.Phone` under `dir="rtl"` and asserts that the country code
      leads. `apps/desktop/src/lib/design/cell/tests/phone.svelte.test.ts` renders it under a body
      that is `rtl` and asserts the span states `dir="ltr"` of its own. **jsdom lays nothing out,
      so glyph order is not observable**; what is asserted is the mechanism that produces it, and
      the file says so where a reader would otherwise expect an assertion about order. **Measured
      to be load-bearing**: with `dir="ltr"` deleted from `phone.svelte` the file reports
      `1 failed | 1 passed` and `expected '' to be 'ltr'`.
- [x] The test runs on the harness ticket 05 builds, under `apps/desktop`, rather than on a
      second runner or from `packages/design`. It is collected by
      `apps/desktop/vitest.config.js` and the subject stayed where #807 left it.
- [x] `pnpm check`, `pnpm lint`, `pnpm test` and `pnpm build:web` pass. `check` reported
      `0 ERRORS 0 WARNINGS` on 2803 and 9209 files; `lint` printed the prettier line and nothing
      else; `test` reported `Tasks: 4 successful, 4 total` with the desktop's vitest half at
      `Tests 5 passed`; `build:web` reported `Tasks: 1 successful, 1 total`.

# Out of scope

- **Backfilling tests for the other 37 primitive families.** This effort makes them testable and
  covers the four subjects named above. A coverage campaign is its own decision.
- **The eight families whose contract read happens inside a `*-Content` that bits-ui
  instantiates only on open.** Their throw surfaces on first interaction rather than at render,
  so a render-time test does not reach them. Named here so the gap is on the record.
- **Moving `Cell.Phone` or anything else across the boundary.** #807 settled what is in the
  package. Criterion 9 tests it where it lives, in `apps/desktop`, and that is the point of
  putting it behind criterion 6 rather than criterion 3.
- **The other numbers #810 left alone.** That effort fixed two surfaces and declined a general
  audit. Criterion 9 inherits the same line: it holds the phone rule shut, not every number the
  application renders.

# Decisions

## Open Questions

- **Is the loading sentence a prop or a contract key?** ~~The constraint above has the test to
  apply. The answer belongs in this spec before criterion 8 is built, not during it.~~
  **Answered 2026-08-27, before ticket 03 was built: it is a contract key, and it stays where it
  is.** `[[rules/frontend]]`'s test is *who knows the words*, and the words wanted here are that a
  record is on its way. `record-surface` is the thing that knows it is in the loading state, and
  the sentence is true of any record, so the package knows it. What the package cannot know is
  which **kind** of record, and requirement 8 does not ask for the kind: it asks for words about
  the record rather than about the application. Criterion 8 settles the same way from the other
  end, since *the contract key and what the desktop supplies for it agree* presupposes there is
  still a key to agree with.

  So the desktop supplies `common.messages.loadingRecord`, `loading record...` and
  `جاري تحميل السجل...`, in place of `loadingApp()`. **A per-concept sentence remains available and is a
  prop when somebody wants one** — `loadingTenant` already exists and is what such a prop would be
  handed. Nothing here forecloses that; it establishes what the surface says when no caller has an
  opinion, which is the case every record page is in today.

## Risks

- **A second component runner in the repository is a second thing to keep working.** The
  mitigation is that the desktop's follows the package's rather than being designed fresh, and
  `[[rules/testing]]` records which is which.
- **Criterion 1's escape hatch is the easy one to take.** Recording that the rule does not apply
  is a legitimate answer and also the answer that requires no work, so a run that reaches for it
  first has not tested whether the rule can be made to apply.

## Constraints and notes of each ticket

### 01 · fix(tools): the lint gate judges navigation in the design package

**Constraints.**

- **The gap is narrow and the fix should be too.** Measured at #778 with a probe component under
  `packages/design/src/lib/primitive/`: `svelte/no-at-html-tags` reported and
  `svelte/no-navigation-without-resolve` did not, on the same file carrying a live
  `goto('/somewhere')` and a bare `href`. So the Svelte plugin runs there; it is the
  SvelteKit-aware half that does not.
- **Do not delete the directives to clear the warnings.** Both are live surface:
  `back.svelte.ts` calls `goto`, and `button.svelte` renders anchors. Removing them clears the
  signal without closing the gap.

  *Measured on 2026-08-27, this constraint's premise does not hold. With each directive deleted,
  eslint reported nothing at its site: the value at all four is typed `string`, and a `string` is
  what the rule accepts in a package with no route types. They suppress nothing, so the criterion's
  second branch is the one that applies and they go. The prose above each stays.*

**Notes.** Found by the correctness axis reviewing #778, which moved 38 primitive families and fourteen
helper modules into the package. The rule stopped applying to those files the moment they
crossed, and nothing failed. Raised as #792 before efforts carried their tasks as files.

CI runs `pnpm exec eslint .` with no `--max-warnings`, so this gates nothing today.

`.aep/scripts/**` is ignored by this config and stays ignored: the protocol ships those files
and every `/aep:update` replaces them.

### 02 · fix(design): the callout carries the slot attribute every other primitive carries

**Constraints.**

- **The attribute is the convention and not an addition.** Check what the other families spell
  it as before writing it, so the callout joins them rather than starting a second spelling.

**Notes.** Found while writing the first tests that render a callout, at #781, and raised as #796. Nothing
is broken today: the surfaces draw correctly and the tests pass. What the gap costs is that a
test asserting on the error line is held to the callout's styling, so a change that is purely
visual breaks a test about words.

### 03 · fix(desktop): a record that is still loading says so about the record

**Constraints.**

- **Decide whether the sentence is the contract's or the caller's before writing either.**
  `record-surface` is shared by every concept, so one contract key cannot name the record's
  kind. A per-concept sentence is a prop; a sentence that works for any record is a key.
  `[[rules/frontend]]` under the packaged-component rules has the test.

**Notes.** Not a regression. `record-surface.svelte` read the same key before #781 inverted it onto the
contract, so the words on screen are unchanged. What #781 changed is that the mismatch is now
written into the package's public contract, where it is a docstring saying one thing and the
only consumer supplying another. Found by the correctness axis reviewing #781, by comparing each
new key against what the block renders and against the locale file. Raised as #798.

This lands before ticket 04, so the test written there asserts the corrected sentence rather
than pinning the wrong one and being rewritten.

### 04 · test(design): the package can test a component that navigates

**Constraints.**

- **The package may import `$app/*` and that is settled.** It is answered in
  `[[efforts/773-the-design-system-becomes-a-package/spec]]` under Open Questions, and it is an
  acceptance criterion of #781. This ticket makes the runner agree with the decision; it does
  not reopen it.
- **Nothing added here may reach a consumer.** The package's `exports` map is an identity
  wildcard over `src/lib/`, so a stub written there is public. `src/tests/` is not.

**Notes.** Found at #781, which moved `record-surface` and `back-control` into the package and added the
keys `loadingRecord`, `noResults` and a third reader of `previous`. All three were left
uncovered, and both review axes flagged it independently. The attempt failed at resolution
rather than at an assertion: `Failed to resolve import "$app/navigation" from
"src/lib/block/record-surface.svelte"`. Raised as #797.

Ticket 01 is the same root cause on the other gate: the lint gate does not judge navigation in
this package, and this runner cannot load it. Neither gates the other; they are separate fixes.

Gated on ticket 03 so the loading-sentence test pins the corrected string rather than the wrong
one.

### 05 · test(desktop): the screen with no boundary above it is held shut by a test rather than by three comments

**Constraints.**

- **Follow the package's runner rather than designing a second one.** A repository with two
  unrelated component runners has two things to keep working and no rule for which a new test
  belongs to.

**Notes.** Found while building #779, raised rather than taken because that ticket's constraint was no edit
beyond the direction read and the specifier substitution. Raised as #794.

`useDesignContract` in `@rentable/design/strings.js` throws
`a @rentable/design component rendered outside DesignProvider`, which is a good message to
assert on.

**The throw fires at different times depending on the family.** Eight of the ten families that
crossed at #779 read the contract inside a `*-Content` that bits-ui instantiates only when the
overlay opens, so a missing provider surfaces on the first interaction rather than at render. On
this screen the tooltip root's own throw comes first, so a render-time test is enough here. It is
worth knowing before writing the assertion, and the spec lists the other eight as out of scope.

The `tooltip={false}` guard is the newer of the two: `tooltip` became a packaged family at #779,
so before that it was a locale read that degraded silently rather than a context read that
throws.

### 06 · test(contract): a test holds the phone rule shut

**Constraints.**

- **This ticket does not build the test harness.** Ticket 05 does. Adding a second component
  runner beside the one that ticket is building is how a repository ends up with two.
- **The subject stays in `apps/desktop`.** `Cell.Phone` is a cell, it knows about this
  application's concepts, and #807 left it in the desktop deliberately. The test follows it
  rather than moving it.

**Notes.**

**Moved here from `[[efforts/810-the-contract-record-reads-as-one-in-arabic/spec]]` on
2026-08-27, by the human's decision.** It was that effort's fourth criterion and its third
ticket. Two of that effort's surfaces were fixed and a third defect found and fixed alongside
them, all gated green, while this one could not be built at all: `apps/desktop`'s `test` script
is `node --import tsx --test` alone, and `vitest`, `jsdom` and `@testing-library/svelte` are
configured in `packages/design` only. Holding three shipped fixes behind an effort that had not
started was the alternative, and the sign-in fix among them is what makes the application
usable.

The defect it guards against is on the record at #810: `/contracts/[id]` rendered
`966570493924+` in Arabic where the tenant record, the tenant directory and the dashboard all
rendered `+966570493924`, because the contract record drew the number through a hand-rolled span
that inherited `rtl`.
