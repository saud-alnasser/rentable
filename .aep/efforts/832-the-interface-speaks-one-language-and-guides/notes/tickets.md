# One language across the interface: its tickets, with what proved each

## What proved it, ticket by ticket

### 01 · feat(design): two appearances follow the system, with an override in settings

The application draws in a light or a dark appearance. It follows the operating system live by
default, and general settings offer system, light and dark, persisted in the settings file and
applied before the window is shown, so no frame paints in the wrong appearance. Every colour and
chart token has both values. Toasts follow the resolved appearance. `mode-watcher` is gone, and
the token layer no longer says "one palette, no modes".

Traces requirement 2 of [[efforts/832-the-interface-speaks-one-language-and-guides/spec]] and its
criterion 2.

- [x] `packages/design/src/lib/tokens.css` holds light values on `:root` and dark values under
      `.dark`. The light block starts from
      [[efforts/832-the-interface-speaks-one-language-and-guides/evidence/prototypes/the-light-appearance]]
      and is adjusted until the contrast test passes. The header's single-palette paragraph is
      rewritten to describe two appearances. Verified: `tokens.css` holds light on `:root` and dark under `.dark`, started from the prototype draft (warning, success, permitted, money adjusted); header rewritten.
- [x] A node test parses both blocks and asserts every colour token declared in one is declared
      in the other, and that foreground, muted-foreground and each tone meet WCAG AA (4.5:1)
      against background, card and popover, in both. It uses a hand-written oklch-to-luminance
      function and adds no colour library. Verified: design `tokens.test.ts` (parity plus WCAG AA, hand-written oklch luminance) passes on the effort branch with motion tests, 24 of 24; worst light margins: muted-foreground 5.4, success 4.65, permitted 4.64.
- [x] `apps/desktop/src/lib/platform/appearance.ts` resolves `system | light | dark`. It follows
      `prefers-color-scheme` live under system and sets the `dark` class and `color-scheme` on
      `<html>`. A node test covers resolution for each setting and the live follow. Verified: `platform/appearance.ts` resolves system, light, dark and follows `prefers-color-scheme` live; `appearance.test.ts` with startup, motion and toast tests passes 47 of 47 on the effort branch.
- [x] Rust `Settings`, `SettingsStored` and `SettingsChangeset` carry `appearance`, defaulting to
      system through `serde(default)`. A Rust test round-trips the key and reads an old file as
      system. `host.ts`, the settings router's input and the host fake follow. Verified: `cargo test settings` on the effort branch: 4 passed (round trip, old file reads as system, changeset); host.ts, router input and host fake updated.
- [x] Startup applies the stored appearance before `window.show()`. General settings shows the
      choice as a toggle group of three, applied at once, following the locale's optimistic
      pattern. Verified: a startup port applies the appearance before any `window.show()`, pinned by two tests in `startup.test.ts` (in the 47); general settings shows a three-option toggle group via optimistic `useSetAppearance`; `pnpm check` 0 errors.
- [x] `app.html` no longer hard-codes `class="dark"`. The chart primitive's `.dark` selectors
      still match in dark. Sonner takes its theme from the resolved appearance, and `mode-watcher`
      is removed from `packages/design/package.json`. Verified: `app.html` has no `class=\"dark\"` (grep count 0); no source imports `mode-watcher` and it is gone from the design package.json; chart keeps `.dark` selectors; Sonner takes the resolved appearance as `theme`.
- [x] `[[contexts/repository]]` Constraints and `[[rules/frontend]]` *Styling* say there are two
      appearances.
 Verified: `contexts/repository.md` Constraints and `rules/frontend.md` *Styling* state two appearances; validate.mjs no failures.

### 02 · feat(design): Readex Pro and one type scale

Both locales render in Readex Pro, bundled with the design package and loaded offline. Every text
size and weight in application and package code comes from one named scale. Money and counts use
tabular numerals, and no letter spacing ever applies to Arabic text.

Traces requirements 1 and 22 of [[efforts/832-the-interface-speaks-one-language-and-guides/spec]],
and its criteria 1 and 22(d).

- [x] Readex Pro (variable) ships as subset `woff2` under `packages/design/src/lib/fonts/`, with its
      SIL Open Font License beside it. `@font-face` in `tokens.css` uses `font-display: block`, and
      `--font-sans` names it first, then `system-ui`. A node test asserts every file `@font-face`
      names exists. Verified: Readex Pro Latin and Arabic subsets (54,020 bytes) and OFL.txt under `packages/design/src/lib/fonts/`; `@font-face` uses `block`, `--font-sans` leads with it then `system-ui`; `typography.test.ts` asserts the files exist; design node suite 133 of 133 on the merged effort branch.
- [x] The type scale is written in `[[rules/frontend]]` *Styling*: which Tailwind sizes and weights
      are in use, and for what. A node lint test finds no arbitrary `text-[` in
      `apps/desktop/src` or `packages/design/src`, and the existing arbitrary sizes are replaced. Verified: the scale is written in *Styling*; both packages' typography lint finds no `text-[` (desktop node 1016 of 1016, design 133 of 133 on the merged tree).
- [x] The money and count cells render `tabular-nums` (a component test on each). Verified: `design/cell/tests/figures.svelte.test.ts` (money, count, status count) passes in desktop vitest 250 of 250; Readex Pro has no `tnum`, so the Latin subset is patched with one (every digit advances 672 units at wght 160 to 700, HarfBuzz), and a node test fails on the unpatched file.
- [x] No `tracking-*` class sits on an element that renders reader's text. A node lint test fails
      on `tracking-` outside an allowlist of machine strings (for example the link code). Verified: the typography lint fails on `tracking-` outside the link code and shortcut primitives, and passes on the merged tree; the record surface's eyebrow and title lost their tracking at integration.
- [x] Arabic line height is set so mixed-script lines do not clip, and it is checked by eye on a
      contract record in Arabic.
 Verified: the human looked at a contract record in Arabic in the running app on 2026-09-24 and reported it works; `:root:lang(ar)` sets 1.8 across the scale (HarfBuzz floor 1.75). Folded into this commit: the dev server's `fs.allow` now admits the design package's fonts, which it refused.

### 03 · refactor(desktop): one icon family, and a written list of what mirrors

Every icon is lucide, at sizes from a named set. A menu's items either all carry icons or none do.
Which glyphs mirror in Arabic is written as one list, and every glyph on it mirrors. The two
bidirectional suspects in the evidence inventory are resolved.

Traces requirements 3 and 22 of [[efforts/832-the-interface-speaks-one-language-and-guides/spec]],
and its criteria 3 and 22(c).

- [x] `@tabler/icons-svelte` leaves `apps/desktop/package.json`. A node test asserts no source file
      imports it. Each tabler glyph is replaced by its lucide equivalent, and the concept keeps the
      same glyph everywhere (plus, x, chevron-down, search, edit is `square-pen`). Verified: `@tabler/icons-svelte` is gone from apps/desktop/package.json and the lockfile; `design/tests/icons.test.ts` forbids the import and passes on the merged effort branch (with motion and toast lint, 8 of 8); edit is `square-pen`.
- [x] The icon size set is written in `[[rules/frontend]]` *Styling*, and the outliers from
      `size-2` to `size-7` are brought onto it. Verified: the size set (`size-3.5`, `size-4`, `size-5`) is written in *Styling*; the 2, 3, 4.5 and 7 outliers moved onto it; primitives keep ported sizes.
- [x] A component test over the shared menus asserts items carry icons all or none. Verified: `design/tests/menu-icons.svelte.test.ts` (filter, sort, transfer, account, workspace menus) and the record card's two-route test pass; desktop vitest 247 of 247, design 78 of 78 on the merged tree.
- [x] `[[rules/frontend]]` *i18n* carries the mirror list: back and next, sequence chevrons,
      progress and sliders mirror; a clock, check, search glass, logo or slash does not. Verified: *i18n* in `rules/frontend.md` carries the mirror list; `icons.test.ts` holds the tree to both halves; the slider takes `contract.direction`, pinned by a test.
- [x] `primitive/sidebar/sidebar-rail.svelte:28` no longer pairs `start-*` with a physical
      `-translate-x-1/2`. The `rtl:flex-row-reverse` on `block/record-surface.svelte:150` is either
      removed or justified in a comment, after both directions are looked at.
 Verified: the rail is placed by logical `-end-2`/`-start-2` with no translate (sidebar test); `rtl:flex-row-reverse` removed from the record surface with a comment explaining the frame's direction already places back at the start edge.

### 04 · feat(design): named shape and elevation

Radii and shadows come from named tokens in Tailwind's `--radius-*` and `--shadow-*` namespaces:
a `raised` and an `overlay` shadow with a value per appearance, and a radius ladder. No surface
uses an arbitrary radius or shadow, and elevation reads the same way in light and dark.

Traces requirement 5 of [[efforts/832-the-interface-speaks-one-language-and-guides/spec]] and its
criterion 5.

- [x] `tokens.css` declares the radius ladder and the two shadows for each appearance. `--radius`
      stops being the input group's alone, or is folded into the ladder. Verified: `tokens.css` clears stock radii and shadows, declares the ladder xs to 3xl and `--elevation-raised/-overlay/-sunken` in both `:root` and `.dark`; `--radius` removed (input group takes `rounded-lg`); design `shape.test.ts` compiles Tailwind and passes 11 of 11 on the effort branch.
- [x] A node lint test finds no `shadow-[` or `rounded-[` in `apps/desktop/src` or
      `packages/design/src`. The record card's arbitrary shadows (`record-card.svelte:27-29`) use
      the tokens. Verified: both `shape.test.ts` lint files pass on the merged tree (desktop node 1025 of 1025, including ticket 06's new list code); the child showed both fail on the 15 old uses; the record card takes `shadow-raised` and `hover:shadow-overlay`.
- [x] The ladder and which surface takes which step are written in `[[rules/frontend]]` *Styling*.
 Verified: the ladder and elevation tables are in `rules/frontend.md` *Styling*; validate.mjs no failures.

### 05 · feat(design): a motion vocabulary

Motion is drawn from named tokens: `--ease-enter`, `--ease-exit`, `--ease-move`, and
`--duration-quick`, `--duration-base` and `--duration-slow` (150, 200, 250 ms). No component sets
its own duration or easing. Nothing animates on keyboard list navigation or in the command menu.
Reduced motion turns every transform and fade off, view transitions included. The frontend rule's
motion section describes the vocabulary and no longer calls moving an element unavailable.

Traces requirement 4 of [[efforts/832-the-interface-speaks-one-language-and-guides/spec]] and its
criteria 4(a), 4(b) and 4(d).

- [x] The tokens are declared in `tokens.css`, with utilities or `@theme` entries so a component
      names them rather than a number. Verified: `tokens.css` declares the three easings and three durations in a `@theme static` block; design `src/lib/tests/motion.test.ts` compiles the tokens with Tailwind and passes 6 of 6 on the effort branch.
- [x] A node lint test finds no raw `duration-<n>`, `ease-in`, `ease-out`, `ease-in-out`,
      `ease-linear` or `animation-duration-*` outside the tokens' definition. The ad hoc values
      listed in the evidence inventory are replaced. Verified: `apps/desktop/src/lib/design/tests/motion.test.ts` scans both trees and passes 2 of 2 on the combined tree (including ticket 15's new loading block); the child showed it fails on the old sheet's `duration-3`/`ease-in-out`.
- [x] The reduced-motion block in `tokens.css` also stops `::view-transition-*` animations. A
      component test with reduced motion asserts no transform or opacity animation is applied to
      a sheet, a dialog and the record card. Verified: the reduced-motion block stops `::view-transition-*`; `reduced-motion.svelte.test.ts` covers sheet, dialog and record card; design vitest passes 74 of 74 on the effort branch.
- [x] The palette and `list-keyboard` movement carry no transition. Verified: the command dialog passes `motion={false}`, pinned by `command.svelte.test.ts`; `record-card.svelte.test.ts` asserts focusing a card starts no transition; both in the 74 passing.
- [x] `[[rules/frontend]]` *Motion* states the vocabulary, the mechanisms (CSS, `tw-animate-css`,
      `svelte/motion`, `svelte/animate`, view transitions with a fallback), and drops
      "unavailable".
 Verified: `rules/frontend.md` *Motion* holds the vocabulary and mechanisms tables and no longer says unavailable (grep finds none); validate.mjs no failures.

### 06 · feat(desktop): directories move with view transitions

When a mutation, an undo or a sort changes a directory's result set, the list commits it inside a
same-document view transition. A record created arrives, a record deleted leaves, an undone delete
comes back in place, and a re-sorted record moves, including rows the virtualiser adds or removes.
A search keystroke does not animate. Snapshots stay inside the list's clip. Where
`startViewTransition` is missing, the set is committed directly.

Traces requirement 4 of [[efforts/832-the-interface-speaks-one-language-and-guides/spec]] and its
criterion 4(c).

- [x] `design/block/list.svelte` draws from a displayed copy of `data` and commits a changed copy
      inside `document.startViewTransition` when available. Each record cell carries
      `view-transition-name` from a sanitised id. The root snapshot does not animate, and groups
      use the motion tokens. Verified: `list.svelte` draws from a displayed copy and commits gain, loss or reorder inside `startViewTransition` (directly where missing); cells carry `list-<id>-<sanitised id>`; the root is `view-transition-name: none` during the list's transition; groups use `--duration-base` with the move, exit and enter easings; `list-motion.test.ts` with the motion, type and icon lint passes 14 of 14 on the effort branch.
- [x] Only a change the list did not cause by its own search transitions: a component test commits
      a search-driven change without calling `startViewTransition`, and a mutation-driven one
      calling it (stubbed). Verified: `list-motion.svelte.test.ts` passes 4 of 4 on the effort branch: a search commits without calling the stub, a mutation calls it once.
- [x] The animated snapshots are clipped to the list's container during the transition. Verified: the same vitest file asserts `data-list-motion` and an `inset(...)` clip are on the root while the transition runs and removed after; `pnpm check` 0 errors.
- [x] Checked by hand on `/contracts` against the seeded workspace, on a duplicated contract:
      create, delete, Ctrl+Z, re-sort, and a click straight after a delete lands on the row it
      aimed at.
 Verified: the human checked on /contracts in the running app on 2026-09-24. The first look found staying cards flashing and a re-sort crossfading; the fix (one image per staying card, a move on `--ease-move` over `--duration-slow`) was folded into this commit, and the second look reported all good.

### 07 · fix(i18n): figures use Western digits in both locales

Money, counts, dates and relative times format with Western digits in Arabic as in English. The
calendar receives the reader's locale. A search typed in Arabic-Indic digits still matches.

Traces requirement 22 of [[efforts/832-the-interface-speaks-one-language-and-guides/spec]] and its
criterion 22(b).

- [x] `platform/locale.ts` maps `ar` to `ar-SA-u-nu-latn`. Every `Intl` and `DateFormatter`
      construction goes through `getIntlLocale`, including `history/component/record-history.svelte`
      and the calendar captions, which receive the locale instead of defaulting to `en-US`. Verified: `locale.ts` maps ar to `ar-SA-u-nu-latn`; the contract and payment calendars pass `getIntlLocale($locale)`; a grep of apps/desktop/src (non-test) for `new Intl.`, `new DateFormatter`, `'en-US'` outside getIntlLocale prints nothing; record-history already used it.
- [x] Tests asserting Arabic-Indic output are rewritten to Western: `i18n/tests/formatters.test.ts`,
      `platform/tests/locale.test.ts`, `platform/database/tests/search.test.ts:84-95`,
      `organization/tests/standing.svelte.test.ts:136`, `payment/tests/ledger.test.ts`. The tests
      proving Arabic-Indic input still matches (`search.test.ts` `52-55`, `102-126`;
      `layout/tests/palette.test.ts:213`) stay green unchanged. Verified: formatters, locale, search, ledger and palette node tests pass 61 of 61 on the effort branch; vitest standing.svelte.test.ts passes 10 of 10; search.test.ts 52-55, 102-126 and palette.test.ts:213 are unedited in the diff.
- [x] `i18n/formatters.ts`'s comment about Arabic-Indic numerals is corrected, and
      `[[rules/frontend]]` *i18n* records the digits decision.
 Verified: diff corrects the formatters.ts and search.ts comments and adds the digits decision to rules/frontend *i18n*; validate.mjs reports no failures.

### 08 · fix(contract): the units tab shows every unit the contract holds

A contract's units tab lists every unit the contract holds, including one that another contract
with an overlapping term also holds. So the count a delete refusal reports is the count the tab
shows.

Traces requirement 20 of [[efforts/832-the-interface-speaks-one-language-and-guides/spec]] and its
criterion 20(c).

- [x] `contract.units.getAssignableMany` never drops a unit the contract itself holds: the conflict
      filter keeps a unit whose assignment names this contract. Verified: router test "the held pane lists a unit an overlapping contract also holds" asserts `isAssigned: true`; it failed before the fix ("a unit the contract holds was dropped") and passes on the effort branch (pass 1, fail 0).
- [x] A router test builds a contract holding a unit that a second, overlapping contract also
      holds. It asserts the unit is listed with `isAssigned: true`, and that `units.getMany` and the
      held pane agree on the count. Verified: the same test builds the overlap through terminate, a second contract and unterminate, and asserts the held pane length equals `units.getMany`; `router.test.ts` pass 97, fail 0.
- [x] The delete dialog's blocker count for that contract equals the held pane's length (component
      or router-level assertion). Verified at router level in the same test: `contract.delete` refuses with /associated units/ and `units.getMany` has length 1, equal to the held pane; both dialogs count from `units.getMany`.

### 09 · refactor(contract): a contract's acts are declared once, and one host runs them

The record-act shape exists, and contract is its first concept. The contract's acts are one
ordered list in `contract/acts.ts`. One contract host, mounted in the frame, owns the contract form
and every contract dialog. The card's menu, its context menu, the record page's cluster and the
command menu are projections of that list: same labels, icons, order, tones and shortcuts, with copy
details and duplicate on the card too. There is one `ContractForm` in the tree.

Traces requirements 6, 7 and 8 of [[efforts/832-the-interface-speaks-one-language-and-guides/spec]],
and its criteria 7(b) and 8.

- [x] `apps/desktop/src/lib/design/acts.ts` holds `RecordAct<T>` as the plan's *Interfaces* states,
      and `toCardActions`, `toPageActions` and `toPaletteVerbs`. Verified: `design/acts.ts` holds `RecordAct<T>` with `toCardActions`, `toPageActions`, `toPaletteVerbs` (plus `toPaletteActs`); `pnpm check` 0 errors on the merged tree.
- [x] `packages/design/src/lib/block/record-card.svelte`'s `RecordCardAction` gains `shortcut?` (a
      `Kbd` in both menus) and `group?` (a separator), and `variant` becomes
      `tone: 'neutral' | 'error'`. Its component test covers the separator and the shortcut hint. Verified: `RecordCardAction` has `shortcut?`, `group?` and `tone`; three new tests in `record-card.svelte.test.ts`; design vitest 81 of 81 on the effort branch.
- [x] `contract/acts.ts` declares copy details, duplicate, renew, edit, terminate, restore, delete,
      with `appliesTo` and `unavailable` from the contract's own rules. Verified: `contract/acts.ts` declares copy details, duplicate, renew, edit, terminate, restore, delete in order, `appliesTo` from `contract.ts` rules; covered by `acts.test.ts`.
- [x] `contract/component/host.svelte` mounts the form (keyed as today) and the dialogs once, in
      `layout/component/frame.svelte`, and exposes `run(actId, contract)` and `create(prefill?)`
      through a module store. `contract/component/actions.svelte` and
      `layout/component/record-verbs.svelte` are deleted, and `contract/component/details.svelte`
      mounts no form or dialog. Verified: `actions.svelte` and `record-verbs.svelte` are gone (ls: no such file); `<ContractForm` is rendered only in `host.svelte`, mounted once in `frame.svelte`; `details.svelte` mounts no form or dialog.
- [x] A node test asserts that for a contract in each status, the card, page and palette
      projections yield the same ids, labels, icons and order. Verified: `design/tests/acts.test.ts` covers all six statuses, same ids, labels, icons and order across the three projections; desktop node 1032 of 1032 on the merged tree.
- [x] The command menu lists every contract act that applies, with its shortcut where it has one. Verified: the palette's asking mode lists every contract act with icon and key hint, and the host refuses an act that does not apply; read from the code and the node test (no contract act carries a key yet).
- [x] `[[rules/interface]]` *Record card actions* is revised: one declaration per concept, three
      surfaces plus the command menu, groups and shortcuts.
 Verified: `rules/interface.md` *Record card actions* rewritten: one declaration per concept, three surfaces plus the command menu, groups and shortcuts.

### 10 · refactor(desktop): tenant, complex, unit and payment acts are declared once

Tenant, complex, unit and payment each declare their acts in `<concept>/acts.ts` and run them
through a host mounted in the frame, as contract does. Their cards and pages offer the same set in
the same order, copy details included. A unit's page offers edit and delete.

Traces requirements 8 and 14 of [[efforts/832-the-interface-speaks-one-language-and-guides/spec]],
and its criteria 8 and 14(d).

- [x] `tenant/acts.ts`, `complex/acts.ts`, `complex/unit-acts.ts` (or `unit/acts.ts` under the
      complex, per `[[rules/module-layout]]`) and `payment/acts.ts`, each with a host in the frame.
      The forms and delete dialogs mounted by `*/directory.svelte`, `*/details.svelte`,
      `complex/component/unit-directory.svelte` and `payment/component/ledger.svelte` move into the
      hosts. Verified: tenant, complex, `complex/unit` and payment each have `acts.ts` and a host mounted in `frame.svelte`; on the merged tree a grep for the forms and `<DeleteDialog` under `src/lib` finds them only in the hosts, their own form files, and organization dialogs (ticket 11).
- [x] The node projection test from ticket 09 covers all five concepts. Verified: `design/tests/acts.test.ts` covers all five concepts; desktop node 1043 of 1043 on the effort branch.
- [x] `complex/component/unit-details.svelte` offers edit and delete. Verified: `unit-details.svelte` renders copy details, edit and delete from the unit acts, pinned by its test; vitest 254 of 254.
- [x] The command menu lists each concept's acts through the palette's asking mode.
 Verified: each concept in `layout/record-search.ts` lists its acts and hands them to its host; read from the code; `pnpm check` 0 errors.

### 11 · refactor(organization): member and workspace acts are declared once

The members and workspaces directories in settings declare their acts in `organization/acts.ts`
and project them onto card, context menu and command menu like every domain concept. The wording
settles on one verb per act: edit, not rename and edit side by side. The edit glyph is the same as
everywhere else.

Traces requirements 6 and 8 of [[efforts/832-the-interface-speaks-one-language-and-guides/spec]],
and its criterion 8.

- [x] `organization/acts.ts` declares the member acts (as `members.svelte:445` lists them today) and
      the workspace acts (as `workspaces.svelte:230` lists them), with `appliesTo` and `unavailable`
      carrying today's conditions. Verified: `organization/acts.ts` declares 8 member and 3 workspace acts carrying today's gates; the existing members and workspaces component tests pass unchanged apart from rename to edit (desktop vitest 258 of 258 on the merged tree).
- [x] The callbacks `routes/settings/+page.svelte:403` passes in are replaced by the host's `run`. Verified: a grep for the old act callbacks in `routes/settings/+page.svelte` and `settings/component/area.svelte` finds none; `organization/component/host.svelte` is mounted in `frame.svelte` beside the other four hosts after integration.
- [x] The node projection test covers member and workspace. Verified: `design/tests/acts.test.ts` holds member and workspace cases under each kind of reader beside ticket 10's; desktop node 1071 of 1071 on the merged tree.
- [x] The accepted deviation in `[[rules/interface]]` *Row activation* (a settings card opens its
      sheet) still holds.
 Verified: the members and workspaces tests 'a card opens its own record' pass; `rules/interface.md` *Row activation* notes it.

### 12 · feat(desktop): one create control, one create key

Every set a person can add to has one create control, in the same position. Ctrl/Cmd+N creates in
the set on screen. The command menu creates tenants, complexes, units, contracts and payments. Every
route to create calls the concept host's `create`.

Traces requirements 6 and 9 of [[efforts/832-the-interface-speaks-one-language-and-guides/spec]],
and its criterion 9.

- [x] The list shell's create control and the settings directories' create control are one
      component, in one position. The dashboard's text "renew" becomes the contract act's control. Verified: `design/block/create-control.svelte` stands last in 14's `list-toolbar` for the list shell and both settings directories (markers `data-set-bar`/`-end` in the toolbar); the dashboard's renew is `RecordActionControl` from the `contract.renew` act; `create-control.svelte.test.ts`, members and workspaces tests pass on the merged tree.
- [x] `create` is an application shortcut on Mod+N in the registry, answered by the set on screen
      and unavailable, with its reason, where no set is. Verified: `design/create-key.ts` and `layout/component/create-shortcut.svelte` register Mod+N; the last control drawn answers, and with no set the key is refused with `nothingToCreateHere`; `design/tests/create-key.test.ts` passes.
- [x] The palette's create group covers the five concepts. A unit asks for its complex and a
      payment for its contract through the palette's asking mode. `?create` is consumed by the
      host, not by each directory. Verified: `layout/create.ts` declares five palette entries (unit asks for its complex, payment for its contract); `?create` is read by the tenant, complex and contract hosts through `create-intent.svelte.ts`; `layout/tests/create.test.ts` passes.
- [x] Component tests for the control's position and the key's registration. A node test that the
      create group covers five concepts. Verified: component tests for position and key, node test for five concepts; desktop node 1110 of 1110 and vitest all passing on the merged tree after steadying the tenant focus test, which raced the dialog's opening focus once 12 landed.
- [x] `[[rules/interface]]` gains a *Create* section.
 Verified: `rules/interface.md` gains *Create*; validate.mjs no failures.

### 13 · feat(desktop): an ordinary delete offers undo, and a confirmation names its act

Deleting a record that takes nothing else with it happens at once and offers undo. A confirmation
appears only for a delete that removes more than the record, or that cannot be undone, and its
button names the verb. Acts that are not deletes (terminate, restore, sign out elsewhere, and the
other organization confirmations) use a confirm dialog titled and labelled with their own verb.

Traces requirements 6 and 11 of [[efforts/832-the-interface-speaks-one-language-and-guides/spec]],
and its criterion 11.

- [x] `RecordAct` gains a confirmation policy (`none | cascade | irreversible`), declared per act.
      The hosts open the delete dialog only when the policy asks. Verified: `RecordAct` has `confirmation?: 'none' | 'cascade' | 'irreversible'` and `toDeleteStep`; record deletes are `none`, workspace delete and member removal `irreversible`; `delete-and-confirm.test.ts` requires every destructive act to declare one; desktop node 1087 of 1087 on the merged tree.
- [x] `packages/design/src/lib/block/confirm-dialog.svelte` is added. Terminate, restore,
      end-other-sessions, forget account and disconnect move to it. `delete-dialog.svelte` keeps the
      cascading deletes and the organization. Verified: `block/confirm-dialog.svelte` serves terminate, restore, end-other-sessions, forget account and disconnect; its test passes in design vitest 87 of 87 on the effort branch.
- [x] Router and component tests. Deleting a tenant with no contracts, a unit, a payment, or a
      contract with no payments opens no dialog, and the toast offers undo that restores it. Deleting
      a complex with contracts asks. Terminate uses the confirm dialog. Verified: `delete-and-confirm.test.ts` (in-memory database) restores a tenant, unit, payment and payment-free contract through the toast's undo, and still refuses a tenant with contracts; `delete-hosts.svelte.test.ts` opens no dialog for those, opens the dialog for a complex with contracts (refused, since no record delete cascades today), and the confirm dialog for terminate and restore; desktop vitest 267 of 267.
- [x] The delete dialog's own line "you can undo this while the app is open" goes where no dialog
      is shown any more. Verified: the line moved into the delete toast's description as `common.undo.lasts` (en, ar); the dialog now says the act cannot be undone.
- [x] `[[rules/interface]]` gains a *Delete and confirm* section.
 Verified: `rules/interface.md` gains *Delete and confirm*; validate.mjs no failures.

### 14 · feat(desktop): one search, and the command menu on every screen

Every searchable set searches the same way: the list shell's field, its debounce and `/`. That
covers the contract's unit panes and the settings members and workspaces directories. The command
menu opens on Ctrl/Cmd+K from every route, settings and record pages included.

Traces requirements 6 and 7 of [[efforts/832-the-interface-speaks-one-language-and-guides/spec]],
and its criterion 7.

- [x] The search field is one component, shared by the list shell, `contract/component/units.svelte`
      and the settings directories. Component tests assert the icon, the debounce and that `/`
      focuses it on each. Verified: `design/block/search-field.svelte` (glass, 250 ms debounce, registers `/`) serves the list shell, the contract units panes and the settings directories; tests on each through `design/tests/search.ts`; desktop vitest passes on the merged tree.
- [x] The settings members and workspaces directories are drawn by the list shell or share its
      toolbar, with search and sort. Export is left out there unless it applies. Verified: members and workspaces use the shared `list-toolbar` with search and sort and no export; `organization/tests/directory.test.ts` covers Arabic-Indic digits; desktop node 1100 of 1100 on the merged tree.
- [x] A component test opens the palette with Mod+K on settings and on a record page. Verified: `layout/tests/palette.svelte.test.ts` opens the palette with Mod+K on the settings area and on a record page, 4 of 4 on the merged tree (its settings marker moved from the deleted rail to `data-section-switch` at integration).
- [x] `[[rules/interface]]` gains a *Search* section.
 Verified: `rules/interface.md` gains *Search*; validate.mjs no failures.

### 15 · feat(design): one loading treatment, and feedback through one path

Lists, records, settings and the dashboard load the same way: a skeleton shaped like what it
replaces, shown only after 200 ms and held at least 300 ms. Every toast goes through the shared
handlers. Every notice is a callout in the tone vocabulary.

Traces requirements 6 and 12 of [[efforts/832-the-interface-speaks-one-language-and-guides/spec]],
and its criterion 12.

- [x] `packages/design/src/lib/block/loading.svelte` takes a snippet for the shape and replaces the
      spinners in the list, dashboard, record surface and settings. A component test covers the
      delay and the hold. Verified: `packages/design/src/lib/block/loading.svelte` takes a `skeleton` snippet (delay 200, hold 300) and replaces the spinners in the list block, dashboard landing, record surface and settings page; on the effort branch vitest loading + record-surface tests pass 9 of 9.
- [x] The direct `toast` calls in `contract/component/form.svelte:306`,
      `organization/component/made-link.svelte:57`, `routes/settings/+page.svelte:110`,
      `design/block/list.svelte:261` and `settings/update-announcement.ts:89-91` go through the
      shared handlers. A node test fails on a `toast` import outside them. Verified: the five named sites plus ending-soon and transfer go through `error/toast.ts`; `error/tests/toast-reach.test.ts` passes 3 of 3 on the effort branch, and the child showed it fails (fail 2) with a probe file importing `toast`.
- [x] The contract units lock notice is a callout. Verified: `contract/component/units.svelte` renders `<Callout tone="info" data-lock-notice>`; `pnpm check` on the effort branch reports 0 errors, 0 warnings.
- [x] `[[rules/interface]]` gains a *Loading and feedback* section.
 Verified: `.aep/rules/interface.md` gains `## Loading and feedback` (35 lines); validate.mjs reports no failures.

### 16 · feat(desktop): empty states say what comes next

An empty set says what it will hold and offers its create act. A search or filter with no match
says so and offers to clear it. The two never read the same, and a missing record says it is gone
rather than "no results".

Traces requirements 6 and 13 of [[efforts/832-the-interface-speaks-one-language-and-guides/spec]],
and its criterion 13.

- [x] The list shell distinguishes *nothing here yet* (the concept's words and its create control)
      from *no match* (clear search and filters). Each concept supplies its empty words. Verified: `list.svelte` draws `block/empty.svelte`: no match offers clearing search, filters or both; nothing yet shows the concept's required `emptyTitle` (en, ar) and its create; `list-empty.svelte.test.ts` passes within desktop vitest 311 of 311 on the merged tree.
- [x] The dashboard's empty and the unit panes' hand-built empties use the same block. Verified: the dashboard and the contract unit panes draw the same block (unit panes also get no match); `pnpm check` 0 errors.
- [x] The record surface's not-found and the unknown route's error page say the record or page
      does not exist, and offer the way back. Verified: the record surface's not-found says the record does not exist and offers go back; `+error.svelte` says the page does not exist on a 404 and keeps go to dashboard; record-surface tests pass (design vitest 101 of 101).
- [x] Component tests for both list states and the not-found. Verified: `list-empty.svelte.test.ts`, `empty.svelte.test.ts` and two record-surface not-found tests pass on the merged tree.
- [x] `[[rules/interface]]` gains an *Empty* section.
 Verified: `rules/interface.md` gains *Empty*; validate.mjs no failures.

### 17 · feat(desktop): navigation holds

The breadcrumb links only to routes that exist and names the record it ends on. One back control
serves every surface, onboarding included. Record sections and settings sections switch with one
link-based control on `?section=`, so every section is addressable, a contract's history included.

Traces requirements 6 and 14 of [[efforts/832-the-interface-speaks-one-language-and-guides/spec]],
and its criteria 14(a), 14(b) and 14(c).

- [x] `layout/navigation.ts` builds the trail from route ids, skipping `/complexes/units`,
      `/contracts/units` and `/contracts/payments`. Its last crumb names the record. A node test
      asserts every link target is a route. Verified: `layout/navigation.ts` builds the trail from `PAGE_ROUTES` (checked against `RouteId`), skips the three non-routes, and ends on the record named through `shown-record.svelte.ts`; `navigation.test.ts` checks targets against the routes folder; desktop node 1094 of 1094 on the merged tree.
- [x] `organization/component/back-glyph.svelte` is removed, and the onboarding screens use
      `block/back-control.svelte`. Verified: `back-glyph.svelte` is removed; `setup-walk` and `connect-screen` use `block/back-control.svelte` (gained `onclick`, `label`); organization vitest passes within desktop vitest 268 of 268.
- [x] `packages/design/src/lib/block/section-switch.svelte` replaces the record surface's `Tabs`
      plus `goto`, and the settings rail's `<nav>`. Component tests on a record and in settings. Verified: `block/section-switch.svelte` replaces the record surface's Tabs plus goto and the deleted `settings/component/rail.svelte`; `section-switch.svelte.test.ts` and `record-surface.svelte.test.ts` pass in design vitest 97 of 97, and the settings area switch test passes.
- [x] `routes/contracts/[id]/+page.svelte` reads every section, so `?section=history` opens
      history. A test asserts it. Verified: the contract page reads sections through `contract/section.ts`; `contract/tests/section.test.ts` asserts `?section=history` opens history.
- [x] `[[rules/interface]]` gains a *Navigation* section.
 Verified: `rules/interface.md` gains *Navigation*; the testing and frontend rules no longer say the record surface calls goto; validate.mjs no failures.

### 18 · feat(desktop): forms take one weight per concept, and each field its control

A concept's form weight follows the plan's rule and holds for create and edit, so the complex is
heavy for both. Each field takes the control the field-kind map gives it: the contract's cycle is a
toggle group, money is an input group with the riyal sign, and a setting that applies at once is a
switch. Submitting an invalid form focuses its first invalid field. Submits are labelled with
their verb and follow one icon convention.

Traces requirements 6, 10 and 15 of
[[efforts/832-the-interface-speaks-one-language-and-guides/spec]], and its criteria 10 and 15.

- [x] `[[rules/interface]]` *Form surface* carries the weight rule, and a new *Field kinds* section
      carries the plan's map. Verified: `rules/interface.md` *Form surface* carries the weight rule, submit convention and focus-on-error; a new *Field kinds* section carries the plan's map (grep).
- [x] `complex/component/form.svelte:118` takes heavy for both create and edit. Verified: `complex/component/form.svelte` takes `weight=\"heavy\"` for create and edit (grep).
- [x] The contract cycle is a toggle group. Cost and payment amount use the input group with the
      riyal sign and `inputmode="decimal"`. The payment date picker takes the controlled open state
      and collision padding the contract pickers have. Verified: the contract cycle is `ToggleGroup.Root`; cost and payment amount are `InputGroup` with the riyal addon and `inputmode=\"decimal\"`; the payment picker binds `open` and sets `collisionPadding={16}`; `pnpm check` 0 errors in both packages on the merged tree.
- [x] A component test submits an invalid tenant form and asserts focus on its first invalid field. Verified: `tenant/tests/form.svelte.test.ts` submits an invalid tenant form and asserts focus on national id, failing with `autoFocusOnError` off; desktop vitest 269 of 269 on the merged tree.
- [x] Every submit carries its verb, with icons on all or none, as the rule states.
 Verified: all 21 desktop submits carry their verb and a glyph (grep), icons on all per the rule.

### 19 · feat(api): router refusals travel as codes

Every refusal a router or domain module raises carries a stable code and its parameters. The client
turns the code into a sentence in the reader's language, and each form maps a code to its field
instead of matching English substrings. The API layer's errors rule says so.

Traces requirement 23 of [[efforts/832-the-interface-speaks-one-language-and-guides/spec]] and its
criterion 23.

- [x] **The first commit checks the premise.** A test calls a procedure whose `ctx.host` call
      throws a Tauri-shaped `{ code, message }` and asserts what reaches the client. If tRPC wraps it
      and keeps `code` only on `cause`, `toTauriErrorCode` reads `cause` and the test pins it.
      This fixes the onboarding refusal matching if it is broken today. Verified: the premise held: a Tauri-shaped host error reaches the client as INTERNAL_SERVER_ERROR with `code` only on `cause`, so `toTauriErrorCode` returned null and onboarding's matching was broken; `toTauriError` now reads `cause`, pinned by `error/tests/tauri.test.ts` (failed before, 11 pass after).
- [x] `refuse(code, params?)` builds the `BAD_REQUEST` with `cause.refusal`, and `errorFormatter`
      copies `refusal` into `shape.data`. The 31 `new TRPCError` sites and the 24 `badRequest` calls
      use it with codes from per-concept `RefusalCode` unions. Verified: `api/refusal.ts` `refuse` sets `cause.refusal` and the `errorFormatter` copies it to `shape.data` (`error/tests/refusal.test.ts`); grep finds 0 `badRequest` and 50 `refuse(` with per-concept `RefusalCode` unions. Accepted deviation: the three UNAUTHORIZED and FORBIDDEN middlewares in `trpc.ts` stay `TRPCError`, since they are not refusals a person causes.
- [x] `common.refusals` holds a sentence per code in `en` and `ar`. `error/refusal.ts`
      `toRefusalText` and `fieldOfRefusal` replace the forms' substring matching (contract 7,
      complex 2, unit 2, tenant 2, payment 1). Verified: `common.refusals` holds 49 codes in en and hand-written ar, a type check fails on a missing sentence or code; `toRefusalText` and `fieldOfRefusal` replace the 14 substring matches (grep 0).
- [x] Router tests assert the payment and contract refusals render in Arabic through
      `toRefusalText`. Verified: payment and contract router tests assert exact Arabic sentences through `toRefusalText`; desktop node 1126 of 1126 on the merged tree.
- [x] `[[rules/api-layer]]` *Errors* is revised: a refusal is a code, and its message is a
      developer's description.
 Verified: `rules/api-layer.md` *Errors* rewritten: a refusal is a code, its message a developer's description; validate.mjs no failures.

### 20 · feat(organization): refusals from the shell carry reasons, and Turso's text sits behind details

Every refusal the Rust shell raises that a person can cause reaches the interface as a
`Refused { reason }` whose reason is translated like a router's code. Turso's own error text is
never part of a sentence. It sits behind a details disclosure where it helps.

Traces requirement 23 of [[efforts/832-the-interface-speaks-one-language-and-guides/spec]] and its
criterion 23.

- [x] The user-facing `Error` constructions in `apps/desktop/tauri/src/organization/**` and
      `sync/**` use `Refused { reason }` with a reason from one list mirrored in `error/tauri.ts`.
      A Rust test asserts each command's user-facing refusals carry a reason. Verified: `RefusalReason` (60 reasons) in `tauri/src/error.rs`, used by about 130 constructions under organization and sync via `Error::refused`; mirrored by `TAURI_REFUSAL_REASONS` in `error/tauri.ts` with a test comparing both lists; `refusals_in_the_shell_carry_a_reason` fails on a leftover variant; `cargo test` 417 passed on the merged tree, `cargo fmt --check` clean.
- [x] `setup-walk.svelte:277` (`consentFailed` plus the raw error), the group detail
      (`setup-walk.svelte:654-661`), and `routes/organization/new/+page.svelte:180` show a
      translated sentence, with the raw text in a disclosure. Verified: the setup walk's consent failure and group detail and the new-organization page show a translated sentence with the raw text in `error/component/detail-disclosure.svelte`; the phrase match is gone, the walk keys on `groupNeeded`; `setup-walk.svelte.test.ts` (Arabic case) and `setup.test.ts` pass within desktop vitest 318 of 318.
- [x] `toErrorText` callers (`sync/autosync.ts:135`, `members.svelte:399,407`,
      `settings/component/area.svelte:245-315`, `startup-ports.ts:77`) render the reason's
      sentence in the reader's language.
 Verified: a shell refusal becomes `host.<reason>` with en and ar sentences in `common.refusals.host`; `message.test.ts` checks both languages through a procedure wrapper and that an I/O failure keeps its generic sentence; desktop node 1148 of 1148.

### 21 · feat(desktop): the interface fills what it can and lands where the next step is

A field the application can fill is filled: a payment opens with today and the amount due. After
an act the user lands where the next step is: a created record opens or is brought into view, with
focus on its next act. An act that cannot run is shown disabled with a one-line reason on hover and
focus, instead of a paragraph.

Traces requirement 16 of [[efforts/832-the-interface-speaks-one-language-and-guides/spec]] and its
criterion 16.

- [x] The payment form opens with today's date and the amount due this cycle, capped at what
      remains. A component test asserts both. Verified: `payment/tests/form.svelte.test.ts` fixes the clock and asserts today's date and the amount due (500 part-paid, 1000 at the cap); `getAmountDueThisCycle` node tests pass; desktop vitest 315 of 315 on the merged tree.
- [x] Creating a contract opens its record. Creating a tenant, complex or payment brings it into
      view in its set and focuses it. Checked by a component test on the contract host, and by hand
      in the walk for the rest. Verified: `contract/tests/landing.svelte.test.ts` asserts creating a contract navigates to its record; tenant, complex and payment hosts record the new id and the list scrolls to and focuses it after the dialog closes (by hand in the walk, ticket 27); `toPositionOf` node test passes.
- [x] `RecordAct.unavailable` renders as a disabled control with its reason in a tooltip, on every
      surface. The payments ledger's `fullyPaidNotice` and `terminatedNotice` paragraphs become the
      create act's reasons. Component test. Verified: `unavailable` renders `aria-disabled`, focusable, with its reason in a tooltip on the card, page cluster and create control (package and app tests); the palette shows the reason inline because focus stays in its field; the ledger's notices are the create act's reasons via `toPaymentCreateUnavailable` (`acts.test.ts`).
- [x] `[[rules/interface]]` gains a *Guidance* section.
 Verified: `rules/interface.md` gains *Guidance*; validate.mjs no failures.

### 22 · feat(organization): creating an organization is two steps and one loading pass

The walk is: connect the Turso account, then name the organization and choose a username and
password. After that the owner is in the application. The first workspace is created for them,
named after the organization, as the first stage of the one loading pass that follows. The connect
card shows one line and a disclosure instead of five statements.

Traces requirement 18 of [[efforts/832-the-interface-speaks-one-language-and-guides/spec]] and its
criterion 18.

- [x] `SETUP_STEPS` is `['connect', 'name']`, and the workspace step, its form and its schema use
      are removed from `setup-walk.svelte` and `routes/organization/new/+page.svelte`. The
      connect-existing branch is unchanged. Verified: `SETUP_STEPS` is `['connect', 'name']`; the workspace step, form and schema use are gone from the walk and the page, connect-existing untouched; `setup.test.ts` asserts two steps; `pnpm check` 0 errors on the merged tree.
- [x] `startup.standingChanged` takes an optional `prepare`, shown as the loading surface's first
      stage. The page passes one that creates the workspace. A failed `prepare` lands on the
      existing no-workspace surface. Tests in `layout/tests/` cover both. Verified: `standingChanged({ prepare })` runs `prepare` as the loading pass's first stage (prepare, workspace, changes, records); the page's creates the workspace named after the organization; a failed prepare lands on no-workspace; `layout/tests/startup.test.ts` and `startup-stage.test.ts` cover both; desktop node 1156 of 1156 on the merged tree.
- [x] Component test: the walk has two steps, and after the create no second busy surface precedes
      the loading pass. Verified: `routes/organization/new/tests/page.svelte.test.ts` renders the real route with a real startup: two steps, then `loading` with no other busy surface, the workspace created under loading, then `ready`; a second test covers failure; desktop vitest 320 of 320.
- [x] The connect card's five statements become one line, with the rest behind a disclosure. Verified: the connect card reads one short sentence with a closed 'before you connect' disclosure holding the five facts, en and ar; covered in `setup-walk.svelte.test.ts` and `setup.test.ts`.
- [x] Checked by the human against a real Turso account: consent, name, and in, with one loading
      pass. Ticked on the human's word on 2026-10-09 ("all efforts are implemented"), after the effort merged as #833; the check itself is not recorded here.

### 23 · feat(organization): joining reaches the application in one loading pass

Joining is the link and its code, then the password, then the application, with exactly one
loading pass after the password. Every refusal says what to do next in one line.

Traces requirement 19 of [[efforts/832-the-interface-speaks-one-language-and-guides/spec]] and its
criterion 19.

- [x] After `join` succeeds, the connect screen hands straight to the loading surface, with no busy
      surface of its own in between. Component test. Verified: `routes/organization/join/tests/page.svelte.test.ts`: after the accept the next state is `loading`, only `loading -> ready` follows, and the address arrives before `ready`; the real fault was an unawaited `goto` racing the pass, fixed by `standingChanged({ arrive })` (node tests in `startup.test.ts`); desktop vitest 323 of 323 on the merged tree.
- [x] The seven refusal texts (lapsed, consumed, consumedElsewhere, revoked, replaced,
      anotherOrganization, unreachable) are one line each, and each names the next step. Verified: the seven refusals are rewritten in en and ar; a component test checks in both locales that each is at most 80 characters, the only callout, shown once, with the shell's words behind a closed disclosure, and in English that each names a next step; desktop node 1158 of 1158.
- [x] Checked by the human with a real invitation link. Ticked on the human's word on 2026-10-09 ("all efforts are implemented"), after the effort merged as #833; the check itself is not recorded here.

### 24 · feat(contract): a contract is created with its units

The contract form chooses the tenant and the units, and one submission creates the contract and
assigns its units in one write. The units offered are the ones free for the form's term, before
the contract exists. Undo removes both. The units tab stays for later changes, and the interface
rule says so.

Traces requirement 20 of [[efforts/832-the-interface-speaks-one-language-and-guides/spec]] and its
criteria 20(a) and 20(b).

- [x] `ContractCreateSchema` takes `unitIds` (default empty). `create` checks
      `ensureUnitsAssignable` against the proposed term, then inserts the contract and its
      `contract_unit` rows in one `ctx.db.batch` and reconciles `{ contractIds, unitIds }`, as
      `renew` does (`router.ts:579`). Verified: `ContractCreateSchema` takes `unitIds` (default empty); `create` checks `ensureUnitsAssignable` then writes the contract and its `contract_unit` rows in one `ctx.db.batch` and reconciles contracts and units; the router test's spy saw one batch with one contract and two unit inserts.
- [x] `units.getAssignableForTerm({ start, end, search? })` answers the form before a contract
      exists, with the same conflict rule as `getAssignableMany`. Verified: `units.getAssignableForTerm` shares the conflict helper with `getAssignableMany`; two router tests cover held, free, differently-termed and terminated holders, and search.
- [x] `useCreateContract` touches contracts and units. Its inverse clears the units and then deletes,
      and redo recreates both, as `useRenewContract` does. Verified: `useCreateContract` touches contracts and units; undo clears units then deletes, redo recreates both; `api/tests/undo.test.ts` failed on the old hook (`contract.holdsUnits`) and passes now.
- [x] The form gains a units field drawn with the field-kind map's control for choosing other
      records, and a refusal on overlap maps to that field by code. Verified: the form gains a multi-pick units combobox fed by `getAssignableForTerm` on create; `contract.unitsTaken` maps to `unitIds` (`refusal.test.ts`), en and ar sentences; merged with 21's `onCreated` so the created contract still opens; `pnpm check` 0 errors.
- [x] Router tests: create with units in one batch, refusal on an overlapping unit, and undo
      leaving neither. Verified: router tests for create in one batch, refusal on an overlapping unit leaving the list unchanged, and undo leaving neither; desktop node 1142 of 1142 on the merged tree.
- [x] `[[rules/interface]]` *Contract unit transfer* says units are chosen on create and changed on
      the tab.
 Verified: `rules/interface.md` *Contract unit transfer* says units are chosen on create and changed on the tab.

### 25 · feat(contract): a contract starts from a tenant or a unit

A tenant's page and a unit's page each offer "new contract", opening the contract form with that
tenant or unit already chosen.

Traces requirement 21 of [[efforts/832-the-interface-speaks-one-language-and-guides/spec]] and its
criterion 21.

- [x] The contract host's `create` takes `{ tenantId?, unitIds? }`. The tenant and unit acts lists
      gain "new contract", calling it with the record. Verified: `contractHost.create(prefill?)` takes `{ tenantId?, unitIds? }`; `tenant.newContract` and `unit.newContract` join the acts lists and call it with the record; `design/tests/acts.test.ts` asserts both, 51 pass; desktop node 1142 of 1142 on the merged tree.
- [x] Component tests: from a tenant's page the form opens with the tenant chosen, and from a
      unit's page with the unit chosen.
 Verified: `contract/tests/started-from-a-record.svelte.test.ts` renders the tenant and unit pages beside the contract host and asserts the form opens with the tenant, and with the unit and its complex, chosen: 2 pass; desktop vitest 317 of 317 on the merged tree.

### 26 · docs(i18n): the words are short and plain

Visible text is short and plain in both locales. An explanation the interface cannot make obvious
sits behind a disclosure or in a tooltip. Only confirmations of irreversible acts carry a full
sentence of consequence. The currency is no longer written into a sentence.

Traces requirement 17 of [[efforts/832-the-interface-speaks-one-language-and-guides/spec]] and its
criterion 17.

- [x] A node test fails on any English string over 120 characters outside a listed set of
      irreversible-confirmation keys. Verified: `i18n/tests/length.test.ts` fails on any English string over 120 characters outside one listed irreversible confirmation (`layout.signIn.disconnectDescription`); it failed on the prior locale files and passes on the merged tree (desktop node 1161 of 1161).
- [x] The 26 long strings in the evidence inventory are cut or moved behind a disclosure, and the
      Arabic follows. Verified: today's recount found 41 English strings over 120 characters (22 over 160; the inventory's 26 counted over 160); all are cut to one or two short sentences with Arabic rewritten, 42 keys in both locales; a recount finds none left.
- [x] `contracts.payments.remaining` no longer embeds "sar". The money cell carries the sign.
 Verified: `contracts.payments.remaining` is `'{amount:string} remaining'` and `'متبقٍ {amount}'`; the test fails on 'sar' or 'ريال'.

### 27 · test(desktop): every route walked in both directions and both appearances

Every route has been looked at in English and Arabic, light and dark, on the seeded workspace, with
screenshots attached to the pull request. Every act in the evidence inventory's [DIFF] list is
resolved or recorded in `[[rules/interface]]` as a stated exception. Whatever the walk finds is
fixed or ticketed.

Traces requirements 6 and 22 of [[efforts/832-the-interface-speaks-one-language-and-guides/spec]],
and its criteria 6 and 22(a).

- [x] Screenshots of every route (dashboard, the three directories, each record page with its
      sections, settings' four sections, the wall, the walk and the join) in four combinations are
      attached to pull request 833. Verified: the walk was driven through WebView2's debugging port with no pointer or keyboard input: 20 routes (dashboard, three directories, a no-match search, each record page and the contract's three sections, a payment, settings' four sections, not-found, an unknown route, and the two organization routes) in en and ar, light and dark, 80 screenshots, with the reader's settings restored after. GitHub's CLI cannot attach images, so they are published as one private page, https://claude.ai/artifact/2Gg8BXvnf7oqAgNzdCCtfX, linked from pull request 833. The organization walk and join redirect for a signed-in reader; they are the human's checks on 22 and 23.
- [x] The [DIFF] list in
      [[efforts/832-the-interface-speaks-one-language-and-guides/evidence/research/how-the-app-does-each-act-today]]
      is copied into the pull request, and every line is ticked or points at its exception in the
      rule. Verified: the [DIFF] list is copied into pull request 833 by ticket 31, 19 ticked with their ticket and 2 pointing at their exception.
- [x] `[[rules/interface]]` holds a section per act named in requirement 6. Verified: `rules/interface.md` holds the catalogue table and a section per act of requirement 6 (ticket 31).
- [x] Findings become fixes on this ticket or new tickets. None is left in prose.
 Verified: the first walk's 15 findings became tickets 28, 29, 30 and 32 (one withdrawn by its reviewer), and the second walk's with ticket 31's became ticket 33; none is left in prose.

### 28 · docs(i18n): counts, create labels and titles read right in both locales

Counts read as real plurals in English ("1 member", "103 contracts"), as Arabic already does. A
create act names what it makes rather than "new record". No text transform changes what a person
typed or what the words are: a workspace named "default" stays "default", and "and" is never
capitalised. Headings follow one case across settings. A period is written with one dash in every
place, and "ID" is written as a person reads it.

Traces requirements 13 and 17 of [[efforts/832-the-interface-speaks-one-language-and-guides/spec]],
and its criteria 13 and 17. Found by the walk of ticket 27 (findings 1, 9, 11 and 14).

- [x] Every count string in `en` uses typesafe-i18n's plural form, so no visible English string
      contains "(s)". A node test fails on "(s)" in the English locale. Verified: every English count uses `{{singular|plural}}`; `i18n/tests/plural.test.ts` fails on '(s)' and checks '1 member', '103 contracts', '5,000 results'; desktop node 1170 of 1170 on the merged tree.
- [x] The empty state's create act names the concept ("new contract", "new payment", in both
      locales), never "new record". Component test on a list's empty state. Verified: the list takes a `createLabel` (new tenant, new contract and so on, in en and ar); `list-empty.svelte.test.ts` asserts the empty state's act; desktop vitest 335 of 335.
- [x] No `capitalize` or title-case transform sits on a heading that renders a user's value or a
      sentence; settings headings follow one case in every section. A lint test fails on
      `capitalize` outside an allowlist, with a reason for each entry. Verified: capitalize lint tests in both packages allow only listed files with reasons; `toTitleCase` keeps 'and' lower case; settings headings are sentence case; merged with 32's segmented locale control at integration.
- [x] A date range reads with the en dash everywhere (record header and lists), through one
      formatter. "National ID" and "Government ID" in English.
 Verified: `joinDateRange` and `formatRecordDateRange` in `design/date.ts` give one en dash everywhere, held by a source-scan test; English reads 'National ID' and 'Government ID'.

### 29 · fix(desktop): direction and legibility hold in both reading directions

In Arabic the breadcrumb's separator points the way the trail reads. A person's name or an address
written in Latin letters keeps its own order inside Arabic text, so "Adeline Wiegand Sr." and
"4253 Russel Motorway" read as typed. A unit's status is never colour alone. A disabled control is
legible in both appearances. No stray scrollbar shows where nothing scrolls.

Traces requirements 3, 5 and 22 of [[efforts/832-the-interface-speaks-one-language-and-guides/spec]],
and its criteria 3 and 22. Found by the walk of ticket 27 (findings 2, 3, 8, 13 and 15).

- [x] The breadcrumb separator is on the mirror list and mirrors in Arabic. Component test in `rtl`. Verified: the separator already mirrored (the walk's ar screenshot at pixel scale points left); an rtl component test in `breadcrumb.svelte.test.ts` pins it, and headless Edge confirmed it against the built CSS.
- [x] Every cell or title that renders user-entered text isolates it (`dir="auto"` or `<bdi>`), so a
      Latin value keeps its order in an Arabic line. A component test renders a name ending in a
      period and an address starting with a number under `rtl` and asserts the isolation. Verified: user text renders through one inline `<bdi>` isolate: the new `design/cell/text.svelte` for rows, the record surface's title and eyebrow, specification values and the record crumb; `text.svelte.test.ts` and `isolation.svelte.test.ts` pass (desktop vitest 334 of 334, design 108 of 108 on the merged tree).
- [x] A unit's status on its page and on unit rows carries its word (visible or as the accessible
      name with a tooltip), like every other status cell. Component test. Verified: a unit's status carries its word as accessible name and tooltip; `complex/tests/unit-status.svelte.test.ts` focuses it and reads the tooltip.
- [x] Disabled buttons meet 3:1 against their surface in both appearances; the contrast test from
      ticket 01 covers the disabled pair. Verified: disabled labels use `--disabled-foreground` and filled variants `bg-muted`; `tokens.test.ts` holds the pair to 3:1 and fails on `disabled:opacity-`; Edge measured 3.40:1 light and 3.71:1 dark.
- [x] The tab strip and lists show no scrollbar thumb when their content does not overflow.
 Verified: the section switch no longer overflows downward (its `-mb-px`), and scrollbar thumbs have a 2rem minimum so a long list's thumb is not a dot.

### 30 · fix(desktop): every set and every missing page behaves alike

Every list sorts, the unit directory and the payment ledger included. The contract's units pane
looks and acts like every other list: the shared search field, and cards with their menu. An empty
set whose create act is unavailable shows it disabled with the same reason the toolbar gives,
never an enabled button. A missing record and an unknown route are one treatment with one way
back. The members toolbar orders its controls as every other toolbar does, and its description is
muted like every other.

Traces requirements 6, 7, 13 and 16 of
[[efforts/832-the-interface-speaks-one-language-and-guides/spec]], and its criteria 7, 13 and 16.
Found by the walk of ticket 27 (findings 6, 7, 10 and 12) and by the [DIFF] "the unit directory
and the payment ledger have no sort".

- [x] The unit directory and the payment ledger pass `sortOptions`. Component test on each. Verified: the unit directory and the payment ledger pass `sortOptions`, with sort on both routers; `ledger.svelte.test.ts` and `unit-directory.svelte.test.ts` pass; desktop node 1172 of 1172 on the merged tree.
- [x] The contract units pane uses the shared search field and draws its units as record cards with
      their acts. Component test asserts the field's icon, debounce and `/`. Verified: the units pane uses the shared search field and draws its units as record cards with the unit's acts; `contract/tests/units.svelte.test.ts` passes 5 of 5 on the merged tree (its label assertion now reads 28's title-cased menu).
- [x] An empty state's create act takes the create act's `unavailable` reason: disabled, with the
      reason, when the toolbar's is. Component test on a terminated contract's payments. Verified: the empty state's create takes the create act's `unavailable` reason, disabled with the reason in a tooltip and to assistive tech, and keeps 28's concept label; the terminated-contract test in `ledger.svelte.test.ts` passes.
- [x] Not-found and the unknown route share one block and one back control. Component test on both. Verified: the new `block/not-found.svelte` serves the record surface and `+error.svelte` with one back control; `not-found.svelte.test.ts`, `record-surface.svelte.test.ts` and `layout/tests/unknown-route.svelte.test.ts` pass (design vitest 113 of 113).
- [x] The members and workspaces toolbars order search, count, sort, select and create as the list
      shell does, and their descriptions use the muted tone.
 Verified: the members and workspaces toolbars follow the list shell's order and their descriptions are muted; `design/tests/set-bar.svelte.test.ts` and the members, workspaces and standing tests pass.

### 31 · docs(desktop): the catalogue holds every act, and every difference is resolved or excepted

`[[rules/interface]]` holds a section for each act requirement 6 names, and the evidence
inventory's [DIFF] list is copied into the pull request with every line ticked or pointing at a
stated exception in the rule.

Traces requirement 6 of [[efforts/832-the-interface-speaks-one-language-and-guides/spec]] and its
criterion 6.

- [x] `[[rules/interface]]` gains sections for the acts it lacks: filter, sort, edit, undo, bulk
      selection, export and import, error and not found, and notifying (or points each at the
      section that already covers it). Verified: `rules/interface.md` gains a catalogue table mapping each act of requirement 6 to its section, and new sections Filter, Sort, Undo, Edit, Bulk selection, Export and import, and Error; not found points at Empty, notifying at Feedback.
- [x] The stated exceptions are written where they apply: the dashboard's period picker is a text
      control because the chosen period is what its figures mean; deleting the organization is a
      heavy form with a password because it cannot be undone. Verified: both stated exceptions are written: the period picker under *Filter*, deleting the organization under *Delete and confirm* (grep finds both).
- [x] The [DIFF] list is copied into pull request 833, each line ticked with the ticket that
      resolved it or pointing at its exception.
 Verified: the [DIFF] list from `evidence/research/diff-resolution.md` is copied into pull request 833 as a collapsed block: 21 lines, 19 ticked with their ticket, 2 pointing at their exception, none open.

### 32 · feat(organization): a choice of four or fewer takes a segmented control

No form uses a select for a choice of four or fewer options. A member's role, a workspace's access
and the language take the toggle group the field-kind map gives such a choice, the way Apple's
guidelines use a segmented control for a few mutually exclusive options. Where an option needs a
description line, it moves under the control, for the option chosen.

Traces requirement 15 of [[efforts/832-the-interface-speaks-one-language-and-guides/spec]] and its
criterion 15. Left open by ticket 18.

- [x] The role select and the access selects in `account-form`, `member-sheet` and `access-dialog`,
      and the settings locale select, are toggle groups. Their tests drive the new control and keep
      today's gates. Verified: the role and access controls in account-form, member-sheet and access-dialog, and the settings locale, are toggle groups with the chosen option's description beneath where it has one; organization and settings tests click segments and keep the administrator and read-only gates; desktop vitest 326 of 326 on the merged tree.
- [x] A lint or component test fails on a `Select` whose options number four or fewer. Verified: `design/tests/few-options.test.ts` passes, and fails against the prior files naming each select; two stated exceptions are allowlisted with reasons (the one-option country code picker the field-kind map names a select, and the offer-ownership account picker, a list of records).
- [x] `[[rules/interface]]` *Field kinds* states the rule with the Apple guideline it follows.
 Verified: `rules/interface.md` *Field kinds* states the rule and links Apple's HIG on segmented controls; validate.mjs no failures.

### 33 · fix(desktop): the last inconsistencies the walk and the catalogue found

A unit's status reads without colour, as every status does. A set with nothing in it shows no
count above its empty state. The payment record matches its siblings: its eyebrow, a breadcrumb
through its contract, and its unavailable acts shown disabled with their reason rather than
missing. Descriptions start the same way everywhere, and Turso is written one way. The workspace's
edit sheet is titled edit, export says why it cannot run, the ledger shows a refused import with its
reason, and a failed route offers retry as the caught error does.

Traces requirements 6, 14, 16 and 17 of
[[efforts/832-the-interface-speaks-one-language-and-guides/spec]], and its criteria 6, 14 and 16.
Found by the second walk of ticket 27 (unit status, the count above an empty set, the payment
record, description casing) and by ticket 31's catalogue (the four acts that depart from their
sections).

- [x] A unit's status, on its page and its rows, is drawn with a shape or glyph per status as
      the status cells are, never a bare coloured dot; the lock beside a payment's contract number
      carries its word. Component test. Verified: occupied is `circle-user-round` and vacant `circle-dashed` on the unit page, rows and complex counts; the payment page shows the contract's status as a labelled field; `unit-status.svelte.test.ts` and `payment/tests/record.svelte.test.ts` pass (desktop vitest 362 of 362 on the merged tree).
- [x] The toolbar hides its count while the set is empty and unfiltered. Component test. Verified: `list-toolbar` hides its count when the set is empty and unnarrowed; `list-transfer.svelte.test.ts` passes.
- [x] The payment record's eyebrow follows its siblings' convention, its breadcrumb runs through
      its contract, and its acts that do not apply render disabled with their reason. Component
      test. Verified: the payment eyebrow is `nav.payments`; its trail runs through the contract (`RECORD_PARENTS`, the record surface's `parent`); on a terminated contract its writing acts are `unavailable` with the reason; record, navigation, acts and record-surface tests pass.
- [x] Every description in both locales starts in the same case, and Turso is written one way in
      both locales. A node test holds both. Verified: descriptions read in lower case as written on every surface, headings in sentence case, and Turso is capitalised; `i18n/tests/casing.test.ts` holds both; desktop node 1176 of 1176.
- [x] The workspace edit sheet is titled edit; export disabled on an empty set carries its reason;
      a locked ledger shows import refused with its reason; `+error.svelte` offers retry beside the
      way back. Each matches its section of `[[rules/interface]]`.
 Verified: the workspace edit sheet is titled edit; export on an empty list and import on a locked ledger stay in the menu refused with their reason; `+error.svelte` offers go home and retry; workspaces, list-transfer, ledger and unknown-route tests pass; the rule's sections are updated.

### 34 · feat(organization): the command menu reaches member and workspace acts

A member's and a workspace's acts are offered in the command menu through its asking mode, as
every other concept's are, with the same gates the settings directories apply. Found by converge
round 1: the acts are declared and projected (ticket 11), but the command menu never lists them.

Traces requirements 7 and 8 of [[efforts/832-the-interface-speaks-one-language-and-guides/spec]],
and its criterion 8.

- [x] `layout/record-search.ts` lists member and workspace, each asking for its record and running
      the act through the organization host (a `runOn(actId, id)` or equivalent), with the reader's
      gates read where the directory reads them. Verified: `useRecordConcepts` adds member and workspace; the reader's gates are built once (`memberReaderOf`, `toMemberActContext`, `workspaceContextOf` in `organization/acts.ts`) and used by settings, members and the palette; `runOn` rechecks through `toPaletteVerbs` and runs the organization host; `pnpm check` 0 errors on the merged tree.
- [x] A test opens the command menu, asks for a member act and a workspace act, and asserts each
      reaches the organization host with the record; an act the reader may not take is not offered
      or is shown refused with its reason. Verified: `layout/tests/palette-organization.svelte.test.ts` (5 pass): a member act and a workspace act reach the host with the record and context, acts the reader may not take are not offered, a record with a running write is refused with its reason; desktop vitest 369 of 369 on the merged tree.
- [x] `[[rules/interface]]` no longer states anything the command menu does not do.
 Verified: `rules/interface.md` says how the menu gates member and workspace acts and that they are found through an act.

### 35 · fix(api): every failure reads in the reader's language

No English text from a router reaches a reader. A refusal already reads through its code (ticket
19) and a shell refusal through its reason (ticket 20); what remains, a permission failure, an
unexpected failure and an input the schema rejected, shows a translated sentence, with the
developer's message kept for diagnostics or behind the details disclosure. Found by converge
round 1.

Traces requirement 23 of [[efforts/832-the-interface-speaks-one-language-and-guides/spec]] and its
criterion 23.

- [x] `design/mutation.ts`, `error/message.ts` and `error/refusal.ts` never place a router's
      message in visible text: `FORBIDDEN` and `UNAUTHORIZED` read as a translated sentence of their
      own, any other unexpected failure as the generic one, and a `BAD_REQUEST` without a refusal
      (a zod input error) as a translated invalid-input sentence mapped to its field where the path
      names one. Verified: `toRouterFailureText` gives FORBIDDEN, UNAUTHORIZED and a refusal-less BAD_REQUEST a translated sentence, other failures the generic one; `message.ts` titles a TRPCError in translation; `mutation.ts` sends the message to diagnostics only; zod paths map to fields through `fieldOfFailure`; desktop node 1180 of 1180 on the merged tree.
- [x] Tests render each of those in Arabic and assert no English from the error's message is
      visible. Verified: `refusal.test.ts`, `message.test.ts` and `mutation.test.ts` render FORBIDDEN, UNAUTHORIZED, INTERNAL_SERVER_ERROR, a zod rejection and a bare BAD_REQUEST in ar, asserting the exact sentence, no Latin letters and no message; desktop vitest 364 of 364.
- [x] `[[rules/api-layer]]` *Errors* says what a failure that is not a refusal shows.
 Verified: `rules/api-layer.md` *Errors* says what a failure that is not a refusal shows; root `pnpm check` (prettier) passes.

### 36 · fix(desktop): every record's trail runs through its parent, and the context says what is there

A unit's breadcrumb runs through its complex, as a payment's runs through its contract, so the
navigation rule's sentence holds for every record reached through another. A host's `run` refuses
an act whose `unavailable` names a reason, as the palette path already does. The repository
context names the application's design home as it now is. Found by converge round 1.

Traces requirements 6 and 14 of [[efforts/832-the-interface-speaks-one-language-and-guides/spec]],
and its criterion 14.

- [x] `layout/navigation.ts` `RECORD_PARENTS` names the unit's complex; `navigation.test.ts`
      asserts the unit trail runs through its complex. Verified: `RECORD_PARENTS` maps the unit route to its complex and `unit-details.svelte` passes `parent`; `navigation.test.ts` expects place, parent, record; desktop node 1176 of 1176, vitest 364 of 364 on the merged tree.
- [x] Every concept host's `run` (and organization's `runDeclared`) checks `unavailable` as well
      as `appliesTo`, and a test pins it on one host. Verified: `mayRun` in `design/acts.ts` checks `appliesTo` and `unavailable`; all six concept hosts' `run` and organization's `runDeclared` use it; `payment/tests/host.svelte.test.ts` fails with the old check and passes with it.
- [x] `[[contexts/repository]]` no longer describes `list.svelte` as the only composite in the
      application's design home, and its block count is correct.
 Verified: `contexts/repository.md` names the design home's four block composites and its create, landing and list-motion modules, and counts 77 files.

### 37 · fix(desktop): the shell's own words stay behind details

A shell failure nobody can act on (an I/O failure, a corrupt file) shows its translated sentence,
and the shell's own English message is reachable only behind the details disclosure, in a toast
and inline alike. Found by converge round 2, after ticket 35 closed the router's half.

Traces requirement 23 of [[efforts/832-the-interface-speaks-one-language-and-guides/spec]] and its
criterion 23.

- [x] `error/toast.ts` `showErrorToast` no longer shows `toErrorMessage`'s `detail` as visible
      text; a toast offers it behind a details affordance or not at all. `toErrorText` no longer
      joins the detail inline. The organization host and startup ports read the translated title
      alone, with the detail behind `error/component/detail-disclosure.svelte` where the surface has
      room. Verified: toasts show the translated title only and send the detail to diagnostics; `toErrorText` returns the title (falling back to the detail only with no locale loaded); the sign-in wall, the standing callout and startup recovery keep the shell's words behind `DetailDisclosure`; organization refusals under a field show the title only; `pnpm check` 0 errors on the merged tree.
- [x] Tests render a non-refusal shell failure in Arabic, through a toast and through
      `toErrorText`, and assert the shell's English message is not visible text. Verified: Arabic tests render a plain and a router-wrapped I/O failure through `showErrorToast`, `toErrorText` and the sign-in wall, and the standing and recovery surfaces, asserting the English is not visible until details open; desktop node 1182 of 1182, vitest 373 of 373.
- [x] `[[rules/interface]]` and `[[rules/api-layer]]` still describe what the code does.
 Verified: `rules/interface.md` *Error* and `rules/api-layer.md` *Errors* describe the new behaviour; root `pnpm check` passes.

### 38 · fix(contract): a contract with its units deletes at once, and every refusal is heard

A contract without payments deletes at once with its units released, and undo restores both, as
the create's own undo already does. No form swallows a refusal: a code a form cannot place on a
field is still said, through the shared handler. Duplicating a payment is refused on a contract
paid in full, as creating one is. A permission failure reads as its own sentence even where a
declaration turned the generic error toast off. A create's undo that fails halfway leaves the
screen true to what was written. Found by review round 1 (correctness findings 1, 2, 3 and 7).

Traces requirements 11, 16 and 23 of [[efforts/832-the-interface-speaks-one-language-and-guides/spec]],
and its criteria 11(a), 16 and 23.

- [x] `whatBlocksContractDeletion` no longer refuses a payment-free contract for its units;
      `contract.delete` removes its `contract_unit` rows and the contract in one batch and
      reconciles both; `useDeleteContract`'s inverse restores the contract and its units. Router
      test: create with units, delete, undo, and the contract holds the same units again. Verified: `whatBlocksContractDeletion` refuses only for payments; `contract.delete` removes `contract_unit` rows and the contract in one batch and reconciles the released units; `useDeleteContract`'s undo recreates the contract holding them; router test (two units, delete, undo, same units, statuses vacant then occupied) and the toast-undo test pass; desktop node 1192 of 1192 on the merged tree.
- [x] Each form's catch maps what it can to a field and hands every other refusal to the shared
      handler, so it is said in the reader's language; `payment.duplicate` is refused with the same
      reason as create on a contract paid in full. Component tests on the payment and tenant forms. Verified: the payment, tenant, complex and unit forms hand refusals they cannot place to `onMutationError`; `payment.duplicate` is refused as paid in full; `form-refusal.svelte.test.ts` for payment and tenant failed on the old forms and pass; desktop vitest 385 of 385.
- [x] `design/mutation.ts` shows a FORBIDDEN or UNAUTHORIZED failure's own sentence whether or not
      the declaration set `error: false`. Test. Verified: FORBIDDEN and UNAUTHORIZED show their own sentence whatever `error` says; `mutation.test.ts` failed before and passes.
- [x] A multi-step inverse refreshes what it touched even when a later step fails. Test on the
      contract create's undo.
 Verified: a failed undo refreshes the workspace before reporting; `api/tests/undo.test.ts` fails the contract create's second call and asserts contracts and units refresh and the entry stays.

### 39 · fix(desktop): the error page, landing and list motion each stay in their own lane

The route error page shows a translated sentence and keeps SvelteKit's own text behind details. A
request to land on a created record is answered once or dropped, never answered later by an
unrelated visit. Two lists changing in the same moment each animate within their own frame without
undoing the other. Found by review round 1 (correctness findings 4, 5 and 6).

Traces requirements 4, 16 and 23 of [[efforts/832-the-interface-speaks-one-language-and-guides/spec]],
and its criteria 4(c), 16 and 23.

- [x] `+error.svelte` never draws `page.error.message` as visible text: a `handleError` hook or the
      page maps it to a translated sentence, with the raw text behind the details disclosure. Test
      in Arabic. Verified: `+error.svelte` and `caught-error.svelte` show a translated sentence and keep the thrown message behind `DetailDisclosure`; Arabic tests in `unknown-route.svelte.test.ts` and `caught-error.svelte.test.ts` assert 'Internal Error' is hidden until details open; desktop vitest 381 of 381 on the merged tree.
- [x] The landing request is cleared when its list does not hold the record, or on the next
      navigation; a later visit does not move focus. Test. Verified: each landing request is its own object, answered once by the list holding the record and dropped on navigation; `design/tests/landing.svelte.test.ts` (3 pass) fails with the fix disabled for the filter and navigation cases.
- [x] List motion keeps its marker and clip per instance, or serialises transitions, so a second
      list's transition neither skips nor unclips the first. Test with two lists.
 Verified: `queueListMove` serialises list transitions so a second waits for the first; a two-list test in `list-motion.svelte.test.ts` failed on the old list ('expected [0, 1] to equal [0, 0]') and passes; desktop node 1184 of 1184.

### 40 · refactor(desktop): the tree follows its own layout rules

The unit concept has one home. A fixture several modules share lives where the testing rule puts
shared scaffolding, and no module keeps a copy. The package's font directory is singular and ships
only what consumers need. Each package's lint tests scan their own tree through one shared scanner.
New comments carry no em dash. The frontend rule lists what stays in the application as it now is.
Found by review round 1 (standards findings 1, 2, 5, 6, 7, 8 and 9).

Traces requirement 6 of [[efforts/832-the-interface-speaks-one-language-and-guides/spec]] and its
criterion 6.

- [x] Unit's acts, host store and host component live in one place under `[[rules/module-layout]]`
      (all under `complex/unit/`, or all behind the `unit-` prefix), imports updated. Verified: all of unit (acts, host store, `name.ts`, components, tests) lives under `complex/unit/`, as module-layout prefers a directory; `pnpm check` 0 errors and desktop node 1192 of 1192, vitest 385 of 385 on the merged tree.
- [x] `query-providers.svelte` sits where `[[rules/testing]]` puts scaffolding shared across
      modules, and `tenant/tests/providers.svelte`'s copy is replaced by it. Verified: the fixture is `apps/desktop/src/tests/query-providers.svelte`, reached as `#tests/*`; the tenant copy is deleted; the testing and module-layout rules say where shared scaffolding lives.
- [x] `packages/design/src/lib/fonts/` is `font/` (or a declared exception, as `tests/` is), and
      its README, licence and patch script are not reachable through the package's `exports`. Verified: `packages/design/src/lib/font/`, with `exports` mapping `./font/*` to null so README, OFL and the patch script resolve as not exported while `tokens.css` still loads them; root `pnpm build:web` emits both fonts.
- [x] `apps/desktop/src/lib/design/tests/motion.test.ts` scans only the application; the package
      holds its own motion lint. The duplicated source scanner is one helper per package. Verified: each package has one `src/tests/source.ts` scanner used by its lint tests; the package holds its own motion scan and the desktop one scans only the app; design node 158 of 158, vitest 115 of 115.
- [x] The em dashes at `design/block/list.svelte` and `block/record-surface.svelte` are gone. Verified: the two cited em dashes are gone; the only em dash the effort adds to source is a date test's regex that detects dashes.
- [x] `[[rules/frontend]]` lists `create-control`, `list-toolbar` and `search-field` among what
      stays in the application and says why, reconciled with `[[rules/interface]]` *Create*.
 Verified: `rules/frontend.md` lists `create-control`, `list-toolbar` and `search-field` among what stays in the application and why, matching *Create* in `rules/interface.md`.

### 41 · fix(contract): undoing a delete restores exactly what was deleted

Undoing a contract's delete puts back the contract as it was, its status included, holding the
same unit assignments it held, without asking whether those units are free today: the undo
restores rows, it does not make a new contract. A contract's create undo is one delete, now that
delete releases the units itself. An import refused for permission says so once. Found by review
round 2 (correctness finding 1, the question on the create undo, and finding 2).

Traces requirement 11 of [[efforts/832-the-interface-speaks-one-language-and-guides/spec]] and its
criterion 11(a).

- [x] The inverse of `contract.delete` and of `contract.deleteMany` restores each contract with
      its original status and its `contract_unit` rows in one batch, and reconciles, without the
      create path's status derivation or assignability check. Router tests: delete and undo a
      terminated contract holding a unit (it comes back terminated, the unit's status as before),
      and the same after another contract has taken that unit over an overlapping term (the undo
      succeeds and leaves the other contract's hold untouched). Verified: `contract.restoreMany` replaces the create path for both delete undos, restoring status and `contract_unit` rows in one batch, then reconciling; router tests A (terminated contract with a unit comes back terminated) and B (after another contract took the unit, the undo succeeds and leaves its hold) failed first ('active' !== 'terminated', `contract.unitsTaken`) and pass; desktop node 1199 of 1199 on the merged tree.
- [x] `useCreateContract`'s inverse is the single `contract.delete`; redo still recreates both. Verified: `useCreateContract`'s undo is the single `contract.delete` (recorded calls equal `['contract.delete']`, failing with the old two calls); redo recreates both; the renew undo was made the same single delete at integration; undo and router tests pass 134 of 134.
- [x] The import dialog raises a failure once: either its own toast or the shared handler, not
      both, for a permission failure and an unexpected one. Test. Verified: `useImportRecords` no longer raises failures so the dialog's toast is the only one; `workspace/tests/import-toast.test.ts` failed first ('FORBIDDEN was said 2 times') and passes.
- [x] `[[rules/data]]` *Undo* states that an undo restores rows rather than re-running a create.
 Verified: `rules/data.md` *Undo* says an undo restores rows rather than re-running a create.

### 42 · fix(organization): the new member sheet reads like the edit sheet, and every segment keeps its padding

A segmented control's segments keep their side padding however narrow the row, so "administrator"
never touches its edges. The sheet that adds a member is laid out the way the sheet that edits one
is: the same sections, legends, order and spacing for the role, the acts and the workspaces, so the
two read as one surface in two moments. Found by the human in the running app on 2026-09-25.

Traces requirements 6 and 15 of [[efforts/832-the-interface-speaks-one-language-and-guides/spec]],
and its criteria 6 and 15.

- [x] A toggle-group item never shrinks below its content and padding; the member sheet's role
      control shows "administrator" with its padding in both locales. Component test on the item's
      classes, and the orchestrator's screenshot of both sheets. Verified: toggle-group items use `min-w-fit` instead of `min-w-0`; `toggle-group.svelte.test.ts` failed 2 of 2 before and passes; a screenshot of the running app shows 'Administrator' with its padding in both member sheets.
- [x] `account-form.svelte` (new member) uses the member sheet's structure for the role, the acts
      and the workspaces: the same section blocks, legends, order and control shapes, sharing the
      pieces rather than copying them where they can be shared. Existing gates and tests hold. Verified: the role tray, acts picker, workspace rows and section heads are shared components (`member-role`, `member-acts`, `member-workspaces`, `member-section-head`) that both sheets use; tests render both sheets in en and ar and compare sections, legends and control shapes; desktop vitest 390 of 390 on the merged tree; the screenshot shows the two sheets alike.
- [x] `[[rules/interface]]` *Form surface* or the members' section says the add and edit sheets
      share one layout.
 Verified: `rules/interface.md` *Form surface* says the add and edit member sheets share one layout.

### 43 · fix(desktop): the dashboard's two rings sit on one line

The occupied units card heads itself with its label, as the collected card does, on a row as tall
as the period control, so the two progress rings line up across the band. Found by the human in
the running app on 2026-09-25.

Traces requirement 6 of [[efforts/832-the-interface-speaks-one-language-and-guides/spec]] and its
criterion 6.

- [x] The occupied units label sits at the top of its card and the two rings share one baseline,
      checked on a screenshot of the dashboard in both directions. Built in `landing.svelte` (the label heads the card, lines 202-216). Ticked on the human's word on 2026-10-09 ("all efforts are implemented"), after the effort merged as #833; the check itself is not recorded here.

## Constraints and notes of each ticket

### 01 · feat(design): two appearances follow the system, with an override in settings

**Constraints.**

- The plan's *Architecture 2* is the mechanism. `light-dark()` and Tauri `setTheme` were rejected
  there.
- Borders and inputs in light are black alpha, not white alpha.
- Every tone keeps its meaning in both appearances. A tone darkened for light is still the same
  token.

**Notes.** The prototype's light values are a draft, and the human accepted light on sight rather than
value by value. Expect to adjust muted-foreground and the tones for contrast.

### 02 · feat(design): Readex Pro and one type scale

**Constraints.**

- The fontsource packages used by the prototype are not added. The font files are committed.
- Offline-first: nothing loads from a network.

**Notes.** The typeface was chosen on the seeded workspace, over Inter with IBM Plex Sans Arabic and Inter
with Noto Sans Arabic
([[efforts/832-the-interface-speaks-one-language-and-guides/evidence/prototypes/the-typeface-pair]]).

### 03 · refactor(desktop): one icon family, and a written list of what mirrors

**Constraints.**

- Primitives are changed by hand, never regenerated.

### 04 · feat(design): named shape and elevation

**Constraints.**

- Built on ticket 01's two token blocks, because a shadow that reads in dark can vanish in light.

### 05 · feat(design): a motion vocabulary

**Constraints.**

- No motion dependency is added.
- The looping indicators (spinner, skeleton, caret) keep moving under reduced motion, as the token
  layer's comment explains.

### 06 · feat(desktop): directories move with view transitions

**Constraints.**

- The plan's *Architecture 4*. `animate:flip` lost.
- The list query's `placeholderData: previous` stays, so a search change never flashes empty.

**Notes.** The dev database syncs to the human's Turso workspace. Test deletes on a duplicate.

### 07 · fix(i18n): figures use Western digits in both locales

**Notes.** This reverses effort 810's reading of the reader's digits, by the human's decision of 2026-09-24.

### 08 · fix(contract): the units tab shows every unit the contract holds

**Constraints.**

- The available pane still hides units an overlapping contract holds. Only the held pane changes.

**Notes.** Found on 2026-09-24 in the prototype run on the seeded workspace: a contract's delete was refused
for units its tab did not show. The human folded it into this effort.

### 09 · refactor(contract): a contract's acts are declared once, and one host runs them

**Constraints.**

- The plan's *Architecture 1*. The per-surface wiring and the runtime registry were rejected.
- The mutations and their inverses are unchanged. This ticket moves who opens what, not what is
  written.
- The terminate and restore dialogs stay the delete dialog until ticket 13 replaces them.

### 10 · refactor(desktop): tenant, complex, unit and payment acts are declared once

**Constraints.**

- The shape is ticket 09's. Nothing here changes `RecordAct`. If a concept needs a field the type
  lacks, stop and raise it.

### 11 · refactor(organization): member and workspace acts are declared once

**Constraints.**

- Owner-only and permission-gated acts keep exactly today's gates. This ticket moves declarations,
  not permissions.

### 12 · feat(desktop): one create control, one create key

**Notes.** WebView2 lets the page answer Ctrl+N
([[efforts/832-the-interface-speaks-one-language-and-guides/evidence/prototypes/the-create-key]]).

### 13 · feat(desktop): an ordinary delete offers undo, and a confirmation names its act

**Constraints.**

- Undo lasts for the session, as today. The spec's *Risks* accepts that.
- A blocked delete (a tenant with contracts) is still refused with its blockers, not deleted.

### 15 · feat(design): one loading treatment, and feedback through one path

**Constraints.**

- The startup progress bar stays. It reports stages, not a load.

### 18 · feat(desktop): forms take one weight per concept, and each field its control

**Constraints.**

- The plan's *Technical Approach* holds the weight rule and the map. Do not re-derive them.

### 19 · feat(api): router refusals travel as codes

**Constraints.**

- The plan's *Architecture 3*.
- The contract form's catch is replaced here, not in ticket 24. That ticket writes its new unit
  refusals as codes from the start.

### 20 · feat(organization): refusals from the shell carry reasons, and Turso's text sits behind details

**Constraints.**

- A shell failure nobody can act on (an I/O failure, a corrupt file) stays an unexpected error with
  its generic sentence. Only refusals a person can cause get reasons.

### 22 · feat(organization): creating an organization is two steps and one loading pass

**Constraints.**

- What the walk does with the consent, the vault and the organization database does not change.
- Onboarding copy is short from the start (requirement 17).

**Notes.** The human tests the build against their own Turso account, as for 826 and 828. Ask before driving
the app while they are at the machine.

### 24 · feat(contract): a contract is created with its units

**Constraints.**

- `[[rules/data]]` *Multi-table writes*, *Undo*, *Reconcile scope*, and `[[rules/api-layer]]`
  *Writes* (reconcile, autosync) bind the procedure.

### 26 · docs(i18n): the words are short and plain

**Constraints.**

- Lower case, as the locale files already are. Arabic is rewritten, not transliterated from the
  English.

### 27 · test(desktop): every route walked in both directions and both appearances

**Constraints.**

- Ask before driving the app while the human is at the machine.
- The dev database syncs to the human's Turso workspace. Nothing destructive happens during the
  walk.

### 28 · docs(i18n): counts, create labels and titles read right in both locales

**Constraints.**

- Lower case, as the locale files are. Arabic is rewritten, not transliterated.

### 32 · feat(organization): a choice of four or fewer takes a segmented control

**Constraints.**

- Owner-only and permission-gated choices keep exactly today's gates.

### 34 · feat(organization): the command menu reaches member and workspace acts

**Constraints.**

- Owner-only and permission-gated acts keep exactly today's gates.

### 38 · fix(contract): a contract with its units deletes at once, and every refusal is heard

**Constraints.**

- `[[rules/data]]` *Multi-table writes*, *Undo* and *Reconcile scope* bind the delete.

### 41 · fix(contract): undoing a delete restores exactly what was deleted

**Constraints.**

- `[[rules/data]]` *Multi-table writes*, *Undo* and *Reconcile scope* bind the procedure.

### 42 · fix(organization): the new member sheet reads like the edit sheet, and every segment keeps its padding

**Constraints.**

- Owner-only and permission-gated choices keep exactly today's gates.
