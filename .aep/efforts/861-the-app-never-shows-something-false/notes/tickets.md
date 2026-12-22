# The app never shows something false: its tickets, with what proved each

## What proved it, ticket by ticket

### 01 · fix(design): labels on fills read in both appearances

Authoritative: [[efforts/861-the-app-never-shows-something-false/spec]], and [[efforts/861-the-app-never-shows-something-false/spec]] (*Architecture, Labels on fills; Components, `pkg/tokens.css`*).

Every label drawn on a primary, destructive or permitted fill reads at 4.5:1 or more in light and dark, through fill tokens beside the text tokens, and the token test fails when a pairing does not.

Traces requirement 9 and criterion 9.

- [x] `packages/design/src/lib/tokens.css` declares `--primary-fill`, `--destructive-fill`, `--permitted-fill` and `--destructive-foreground` in both appearances, mapped under `@theme inline`; no `text-white` remains on a destructive fill. Verified: the diff declares all four in both blocks and maps each under `@theme inline`; `tokens.test.ts` asserts the mappings and refuses `text-white` in the design package; a grep finds no `text-white` on a destructive fill in either package.
- [x] Every label site the plan lists draws on the fill token; the error badge's `/70` fill is solid. Verified: the diff moves button, badge, field-error, calendar-day, checkbox, input, way-in-surface, ending-soon, end-date-field and add-sheet onto the fill tokens, plus the rail mark to match the way-in mark; the badge's error fill is solid, and the test refuses any fill alpha its table does not list.
- [x] `packages/design/src/lib/tests/tokens.test.ts` checks each `{ fill, label }` pair in both appearances at 4.5:1, including each fill composited at the alpha its hover uses over the background, card and popover, and passes; text tokens still pass their existing checks. Verified: `node --test src/lib/tests/tokens.test.ts` in packages/design: 32 tests, 32 pass, 0 fail; lowest pair 4.62:1 (dark primary and destructive, solid).

### 02 · fix(desktop): error toasts stay until closed and mirror in Arabic

Authoritative: [[efforts/861-the-app-never-shows-something-false/spec]], and [[efforts/861-the-app-never-shows-something-false/spec]] (*Architecture, Error toasts*).

An error toast, from any path, stays until the reader closes it and carries a close control; success, warning and offer toasts keep their durations; the toaster stands at the bottom end in either reading direction.

Traces requirement 3, requirement 4, criterion 3 and criterion 4.

- [x] `notify.error` and `showErrorSentence` raise with `{ duration: Number.POSITIVE_INFINITY, closeButton: true }`; `notification/tests/notification.test.ts` asserts it for both and asserts a success toast carries neither. Verified: `node --test notification.test.ts reach.test.ts`, 11 pass 0 fail.
- [x] The sonner primitive sets `position`, `dir` and `closeButtonAriaLabel` from the design contract; a component test reads `data-x-position` as right under LTR and left under RTL. Verified: `vitest run src/lib/notification`, 4 of 4 pass (`provider.svelte.test.ts`: x-position right under ltr, left under rtl, close named `{close}`).
- [x] [[rules/interface]], under *Feedback*, says an error toast stands until closed. Verified: the *Feedback* section of `.aep/rules/interface.md` says an error toast stands until the reader closes it.
- [x] In the running application an error toast is still up after ten seconds, closes from its control, and sits bottom-left in Arabic and bottom-right in English; recorded under `## Needs you` for the close if the application cannot be driven. Verified: the app was not driven; recorded under `## Needs you` with `aep.mjs record --needs-you`, for the close.

### 03 · fix(desktop): a failed list read says it failed

Authoritative: [[efforts/861-the-app-never-shows-something-false/spec]], and [[efforts/861-the-app-never-shows-something-false/spec]] (*Architecture, A failed read; Components, `pkg/block/empty.svelte`, `pkg/strings.ts`, `error/read.ts`, `list/component/list.svelte`*).

The empty block has a `failed` kind with *try again*, the design contract carries its words, `error/read.ts` decides what a failed read is, and every list drawn by the list shell draws the failed state instead of *nothing here yet* when its read fails.

Traces requirement 1 and criterion 1 (the lists).

- [x] `Empty` accepts `kind="failed"` with `onRetry`, marks `data-empty="failed"`, and offers *try again*; `pkg/block/tests/empty.svelte.test.ts` covers it. Verified: `vitest run src/lib/block/tests/empty.svelte.test.ts` in packages/design, 6 of 6 pass, including the two failed-kind tests (`data-empty="failed"`, try again calls `onRetry`).
- [x] `toReadFailure` reports failed only for an error with no data; a unit test covers an error with data, an error without, and a success with none. Verified: `node --test src/lib/error/tests/read.test.ts`, 5 pass 0 fail (error with data, error without, success with none, pending, retry re-runs).
- [x] The list shell takes `failed` and `onRetry` and draws the failed state with no create, no *nothing yet* title and no count; `list/tests/list-empty.svelte.test.ts` covers it, and *try again* calls `onRetry`. Verified: `vitest run list-empty.svelte.test.ts directory-read.svelte.test.ts`, 14 of 14 pass; the three failed-state tests check no create, no nothing-yet title, no count, and try again calling `onRetry`.
- [x] All eight list callers pass both from `toReadFailure`; one directory test with a rejecting host shows the failed state and re-runs the read on *try again*. Verified: a grep finds `toReadFailure` in the tenant, complex, unit and contract directories, tenant-contracts, unit-contracts, record-history and the payment ledger; `tenant/tests/directory-read.svelte.test.ts` rejects `tenant.getMany`, shows the failed state, and draws the tenant after try again.
- [x] [[rules/interface]], under *Empty* and *Error*, names the failed situation. Verified: `.aep/rules/interface.md` names the failed read under *Empty* and under *Error*.

### 04 · fix(desktop): a failed record read says it failed

Authoritative: [[efforts/861-the-app-never-shows-something-false/spec]], and [[efforts/861-the-app-never-shows-something-false/spec]] (*Components, `pkg/block/record-surface.svelte`*).

The record surface draws the failed state for a read that failed, keeps *not found* for a record that does not exist, and its five record callers and the workspace page pass the failure.

Traces requirement 1 and criterion 1 (the records).

- [x] `RecordSurface` takes `failed` and `onRetry`, draws the failed state before *not found*, and leaves the breadcrumb's record name unset rather than absent; `pkg/block/tests/record-surface.svelte.test.ts` covers failed, not found and found. Verified: `vitest run record-surface.svelte.test.ts` in packages/design: 16 of 16 pass, covering failed with retry, not found, found, and the trail's name left `undefined` on a failed read.
- [x] The tenant, complex, unit, contract and payment record pages and the workspace page pass `toReadFailure`; the workspace page's `isLoading` no longer special-cases `isError`; a test with a rejecting host covers the workspace page and one record page. Verified: a grep finds `toReadFailure` in all six callers; the workspace page's `isLoading` is `stateQuery.isLoading`; `vitest run details-read.svelte.test.ts page-read.svelte.test.ts`: 5 of 5 pass (tenant page and workspace page against a rejecting host, and a missing tenant still not found, read through `readRecord`).

### 05 · fix(desktop): the landing screen states no figure it does not know

Authoritative: [[efforts/861-the-app-never-shows-something-false/spec]], and [[efforts/861-the-app-never-shows-something-false/spec]] (*Components, `dashboard/component/landing.svelte`*).

The figure band and the sections load together under one loading block, a failed read draws the failed state in place of both, and *nothing to chase* appears only after a read that succeeded.

Traces requirement 2 and criterion 2.

- [x] One `<Loading>` wraps the band and the sections with a band-shaped skeleton; no `?? 0` remains on a figure. Verified: `grep -c "?? 0" landing.svelte` prints 0; one `<Loading>` wraps the band and the sections with a three-card band skeleton (`data-dashboard-band-skeleton`); a figure the member may not view is left out, as the human chose.
- [x] `dashboard/tests/landing.svelte.test.ts`: with `host.dashboardGet` pending the band draws no `0`; rejected, the failed state is drawn, the empty state is not, and *try again* re-runs the read. Verified: `vitest run src/lib/dashboard/tests/landing.svelte.test.ts`: 19 of 19 pass; pending draws no `0`, rejected draws the failed state and not the empty one, try again re-runs the read, and one test per permission (contracts, payments, units).

### 06 · fix(design): the form surface asks before discarding changes

Authoritative: [[efforts/861-the-app-never-shows-something-false/spec]], and [[efforts/861-the-app-never-shows-something-false/spec]] (*Architecture, Closing a form with changes; Interfaces, `FormSurface`, `ConfirmDialog`*).

The form surface takes `dirty`, asks discard or keep editing on Escape, an outside click, the corner close or `requestClose` while dirty, closes at once while clean, and hands its actions a `requestClose` that every cancel button uses.

Traces requirement 10 and criterion 10 (the surface).

- [x] `ConfirmDialog` takes `cancelLabel`; the discard question uses the contract's `discardChangesTitle`, `discardChangesDescription`, `discard` and `keepEditing`, in the destructive tone, with keep editing focused first. Verified: `vitest run confirm-dialog.svelte.test.ts form-surface.svelte.test.ts` in packages/design, 23 of 23 pass; the surface passes `cancelLabel={keepEditing}` and the four contract strings, `tone` defaults to `error` (destructive).
- [x] `pkg/block/tests/form-surface.svelte.test.ts`: each of the four closes asks when dirty and closes when clean; keep editing keeps the form open with focus inside it; discard closes; Escape in the question closes only the question. Verified: the same run; the file covers Escape, outside press, corner close and `requestClose`, dirty and clean, keep editing, discard, Escape inside the question, and a submit never asking.
- [x] Every cancel button on the 22 forms calls `requestClose`. Verified: a grep over every desktop file that uses `FormSurface`: the 19 with a cancel or dismiss control call `requestClose`; reminder-preview, made-link and print preview have none.
- [x] [[rules/interface]], under *Form surface*, says a form with changes asks before it closes. Verified: `.aep/rules/interface.md`, *Form surface*, says a form with changes asks before it closes.

### 07 · fix(desktop): the schema forms report their changes

Authoritative: [[efforts/861-the-app-never-shows-something-false/spec]], and [[efforts/861-the-app-never-shows-something-false/spec]] (*Technical Approach, step 6*).

The nine forms built on superforms seed without tainting and pass `dirty` from their taint, so an untouched edit, duplicate or renew closes at once and a changed one asks.

Traces requirement 10 and criterion 10 (the schema forms).

- [x] The complex, unit, contract, tenant and payment forms, the organization rename, the workspace rename, the workspace dialog and the member account form seed through `reset({ data, newState })`; async fills pass `{ taint: false }`; each passes `dirty={isTainted($tainted)}`. Verified: each of the nine seeds through `seed(reset, data)` in `form/form.ts`, which calls `reset({ data, newState: data })`; the payment's async amount fill passes `{ taint: false }`; each passes `dirty` from `isTainted($tainted)`, and the complex, unit and account forms also count what they keep outside their fields; a grep finds `seed(` and `dirty` in all nine.
- [x] A tenant form test: an edit opened on a record closes without asking, and asks after a field changes. A contract form test does the same for renew and duplicate. Verified: `vitest run` over the five new `*-discard.svelte.test.ts` files: 26 of 26 pass; the tenant edit closes untouched and asks after a change, and the contract test does the same for renew and duplicate.
- [x] In the running application the contract, tenant and payment forms ask only after a change; recorded under `## Needs you` for the close if the application cannot be driven. Verified: not driven; recorded under `## Needs you` with `aep.mjs record --needs-you`, for the close.

### 08 · fix(desktop): the forms without a schema report their changes

Authoritative: [[efforts/861-the-app-never-shows-something-false/spec]], and [[efforts/861-the-app-never-shows-something-false/spec]] (*Technical Approach, step 6*).

The thirteen forms on the surface that are not superforms pass `dirty` from a comparison of their editable state with a snapshot taken at open, through one `form/dirty.ts` helper; the previews and the upgrade sheet pass nothing.

Traces requirement 10 and criterion 10 (the other forms).

- [x] `form/dirty.ts` compares a `$state.snapshot` taken at open with the current state; a unit test covers equal, changed, and changed back. Verified: `node --test src/lib/form/tests/dirty.test.ts`: 6 pass, 0 fail (equal, changed, changed back, key order, undefined keys, no snapshot); each form takes `$state.snapshot` at open and compares it with the current one through `isDirty`.
- [x] The member sheet, the role editor, the workspace add and permissions sheets, the link form, offer and accept ownership, delete organization and change password pass `dirty`; the made link, the reminder preview, the print preview and the upgrade sheet pass none. Verified: a grep finds `dirty` passed in all nine named forms, and 0 occurrences in made-link, reminder-preview, print preview and the upgrade sheet.
- [x] A component test for a sheet of switches and one for a dialog of fields each ask after a change and close at once without one. Verified: `vitest run permissions-sheet.svelte.test.ts change-password.svelte.test.ts`: 18 of 18 pass; each asks after a change, closes at once without one, and closes at once after a change is undone.

### 09 · feat(desktop): a contract can name the contract it renews

Authoritative: [[efforts/861-the-app-never-shows-something-false/spec]], and [[efforts/861-the-app-never-shows-something-false/spec]] (*Architecture, The renewal link; Data Model; Integration*).

`contract` carries a nullable `renews_contract_id`, added by migration `0009` declared as an addition, carried by the serialized contract and through delete and restore, and never writable through create, duplicate or edit.

Traces requirement 5 and criterion 5 (the column, undo and restore, duplicate).

- [x] Migration `0009` adds the column, generated with `pnpm db:generate:desktop`; `tauri/src/database/step.rs` declares it **an addition** with `readers_need: true` and a `describes` sentence in both locales; the step tests pass. Verified: `0009_black_star_brand.sql` is one `ALTER TABLE contract ADD renews_contract_id text`, generated by drizzle-kit (the pnpm wrapper cannot run at this path depth); `step.rs` declares step 10 `Kind::Addition`, `readers_need: true`, `describes: "renewalLink"`, worded in `organization/i18n/en.ts` and `ar.ts`; the child's `cargo test` run printed 974 passed, 0 failed, including `the_contract_a_renewal_continues_arrives_as_an_addition`.
- [x] The version-9 seed joins `SEEDS`, `SEEDED_AT_TEN` is added, and the contract rows in `with_nothing_merged` and every `carried_*` are widened; the seed walk opens version 9 at 10 with its rows. Verified: `seed.rs` moves the version-9 seed into `SEEDS` and adds `SEEDED_AT_TEN`, a renewal of d0001, with contract rows widened to 13; `every_shipped_version_from_the_first_carried_has_one_seed` and `every_shipped_workspace_version_opens_for_its_owner_and_a_member_with_every_row` pass in that run.
- [x] `ContractSchema` and `serializeContract` carry `renewsContractId`; the create, update and fields schemas omit it; a router test shows create and a duplicate cannot write it, and delete then `restoreMany` keeps it. Verified: `node --test contract/tests/router.test.ts contract/selection/tests/router.test.ts`: 68 pass, 0 fail, including create, duplicate and edit not writing it and `delete` or `deleteMany` then `restoreMany` keeping it.
- [x] [[contexts/desktop/contract]] gains the renewal link in its vocabulary. Verified: `.aep/contexts/desktop/contract.md` has a *Renewal link* entry; `aep.mjs check` ok.

### 10 · fix(desktop): merging copies keeps the renewal link

Authoritative: [[efforts/861-the-app-never-shows-something-false/spec]], and [[efforts/861-the-app-never-shows-something-false/spec]] (*Components, `tauri/src/database/heal.rs`*).

When identical records made apart heal into one, a successor naming a retired copy is moved to the survivor, and two copies of a successor whose predecessors were themselves copies still pair.

Traces requirement 5 and criterion 5 (replication).

- [x] `heal.rs` moves `renews_contract_id` off a retired contract to its target, beside `links_moved`; a Rust test shows the survivor keeps its successor's link. Verified: `cargo test renew` in apps/desktop/tauri with the warm `_t10` target: 8 passed, 0 failed, including `a_renewal_of_a_retired_copy_names_the_contract_that_stayed` (the successor names the survivor, counted beside `links_moved`; a second pass writes nothing); the child's full Rust run printed 977 passed, 0 failed.
- [x] Copies are compared with `renews_contract_id` normalised to its final target, as `parent` is; a Rust test pairs two such copies. Verified: the same run: `copies_of_a_renewal_of_copies_pair` pairs two copies whose predecessors were copies, under one tenant and under two copies of one tenant, in either order, and `renewals_of_one_copy_pair_in_the_pass_that_retires_it` covers a predecessor retired in the same pass.

### 11 · feat(desktop): renewing records the link and may change the rent

Authoritative: [[efforts/861-the-app-never-shows-something-false/spec]], and [[efforts/861-the-app-never-shows-something-false/spec]] (*Components, `contract/renewal/router.ts`, `contract/component/form.svelte`; Interfaces, `contract.renew`*).

`contract.renew` takes the rent, writes the successor's link to the predecessor, refuses a contract already renewed, and the renew form offers the rent filled with the predecessor's.

Traces requirement 5, requirement 8, criterion 5 (renew, undo and redo) and criterion 8.

- [x] A renewal's successor stores the predecessor's id; undoing then redoing it restores the same link and rent under the same id. Verified: `node --test contract/renewal/tests/*.test.ts api/tests/undo.test.ts`: 74 pass, 0 fail; the successor's `renewsContractId` is the predecessor's id, and renew, undo, redo restores the same id, link and rent, through the router and the real undo stack.
- [x] Renewing at a different rent creates a successor with that rent, and the predecessor's row is unchanged; renewing without touching the rent keeps the old one. These replace the copied-cost pin in `renewal/tests/router.test.ts`. Verified: the same run: a rent of 2750 reaches the successor with the predecessor's row and payments identical before and after; sending the old rent keeps it; the copied-cost pin is replaced.
- [x] Renewing a contract a live successor already renews is refused with `contract.alreadyRenewed`, worded in both locales. Verified: the same run: a live successor is refused `contract.alreadyRenewed` with nothing written; a terminated, retired or deleted successor allows renewing again; worded in `contract/i18n/en.ts` and `ar.ts`.
- [x] The form enables the cost field in renew mode and sends it; `renewDescription` in both locales says the rent may change; the comments in `renewal/router.ts` and `renewal/renewal.ts` that ruled cost and lineage out are rewritten. Verified: `vitest run contract/tests/renew-form.svelte.test.ts`: 3 of 3 pass (enabled and prefilled, a changed cost sent, an untouched one sent as the old rent); `renewDescription` reworded in both locales; the comments in `renewal/router.ts` and `renewal/renewal.ts` rewritten.

### 12 · feat(desktop): reconcile links the renewals it did not record

Authoritative: [[efforts/861-the-app-never-shows-something-false/spec]], and [[efforts/861-the-app-never-shows-something-false/spec]] (*Architecture, The renewal link; Components, `contract/renewal/recognize.ts`, `contract/reconcile.ts`*).

A pure `recognizeRenewals` finds unlinked pairs by the rule in requirement 6, and the whole-table reconcile writes the links it finds in one batch, so renewals made before this change, by an older build, or imported without the link are linked.

Traces requirement 6 and criterion 6.

- [x] `contract/renewal/tests/recognize.test.ts` covers a match, a different tenant, different units, a start not on the next UTC day, a terminated candidate, ambiguity on either side, an existing link left alone, and two contracts holding no units. Verified: `node --test recognize.test.ts router.test.ts version.test.ts`: 69 pass, 0 fail; `recognize.test.ts` has 15 tests over every listed case, with two contracts holding no units pairing on tenant and date, as spec requirement 6 and *Risks* say.
- [x] A router test seeds an unlinked pair, runs `contract.reconcile`, and finds the link; a second run changes nothing. Verified: the same run: `contract/tests/router.test.ts` seeds an unlinked pair, `contract.reconcile` links it, and a second run leaves the table identical and sends no contract update.
- [x] Reconcile on a build read-only by version writes no link. Verified: the same run: `api/tests/version.test.ts` reconciles below the write floor, writes no statement and leaves the link null; a caller that may write then links the same pair.
- [x] The Rust seed walk's version-9 workspace, opened at 10 and reconciled, shows its seeded renewal linked (or a TS test seeded at the same shape, where the walk does not reconcile). Verified: the TS form, since the seed walk never reconciles: a test inserts the seed's d0001, d0002 and d0003 (without its link) at version 10, reconciles, and finds d0003 naming d0001 and the other two naming nothing; it passes in the same run.

### 13 · fix(desktop): a renewed contract is not up for renewal

Authoritative: [[efforts/861-the-app-never-shows-something-false/spec]], and [[efforts/861-the-app-never-shows-something-false/spec]] (*Components, `contract/row.ts`, `contract/rank/rank.ts`, the three reads, `contract/acts.ts`*).

A contract that a non-terminated successor names is read as renewed by the contract read, the directory and the dashboard; it ranks as ending soon nowhere and is not offered *renew*; deleting or terminating its successor puts it back.

Traces requirement 7 and criterion 7.

- [x] `renewedColumn` in `contract/row.ts` is the one SQL expression; `contract.get` and `directory.list` select it, and the dashboard builds the same fact from the rows it reads. Verified: the diff selects `renewedColumn` in `contract.get` and `getMany`, and the dashboard builds the set from the `renewsContractId` of its non-terminated rows; the three router test files pass in the run below.
- [x] `isContractEndingSoon`, `getContractRank` and `getContractRankBounds` exclude a renewed contract from ending soon; `rank/tests` cover it. Verified: `node --test` over `contract/rank/tests`, `contract/tests/router.test.ts`, `contract/directory/tests` and `dashboard/tests/router.test.ts`: 169 pass, 0 fail, with renewed cases in `rank.test.ts` and the bounds sweep run with and without `renewed`.
- [x] Directory, `get` and dashboard router tests: a renewed contract inside its window is in no ending-soon list; after its successor is deleted, and separately terminated, it is again; a retired successor does not count. Verified: the same run: a renewed contract in its window is in no ending-soon list, is back after its successor is deleted and, separately, terminated, and a retired successor does not count.
- [x] `contract.renew` has `appliesTo: (contract) => !contract.renewed`; an acts test covers it. Verified: `acts.ts` line 141 reads `appliesTo: (contract) => !contract.renewed`; `node --test src/lib/act/tests/act.test.ts`: 98 pass, 0 fail, including `renewing is offered on a contract nothing renews, and on no renewed one`.
- [x] [[contexts/desktop/contract]], under *Ending soon*, excludes a renewed contract. Verified: `.aep/contexts/desktop/contract.md` gains a *Renewed* entry and *Ending soon* excludes a renewed contract.

### 14 · feat(desktop): an export carries the renewal link

Authoritative: [[efforts/861-the-app-never-shows-something-false/spec]], and [[efforts/861-the-app-never-shows-something-false/spec]] (*Technical Approach, step 11; Interfaces, Transfer file*).

The contracts sheet writes a `Renews` column naming the predecessor by its reference, an import resolves it softly at write, and the import runs recognition once at its end.

Traces requirement 5 and criterion 5 (export and import).

- [x] A workspace exported and imported keeps every link, including a successor and predecessor in the same sheet. Verified: `node --test src/lib/transfer/tests/*.test.ts` in the child: 116 node tests pass (the one failure is `collisions.svelte.test.ts`, a vitest file the glob swept in); `transfer/tests/router.test.ts` round-trips a chain of three contracts with their rows reversed, each holding a different unit so recognition cannot stand in, and compares the links and the re-export.
- [x] A `Renews` reference that resolves to nothing writes no link and refuses no row; a file with no `Renews` column imports as before. Verified: the same run: a `GOV-404` reference leaves nothing unresolved or rejected, imports all 3 contracts and writes no link; a file without the column imports as before, and the older-file tests still pass.
- [x] An import of an unlinked renewal that matches the rule is linked by the end of the import. Verified: the same run: same tenant, same unit, next-day start and no `Renews` value, linked once `importWhole` returns, through `linkRecognizedRenewals` in the contracts sheet's `settle`.

### 15 · fix(design): try again shows that it is trying

Authoritative: [[efforts/861-the-app-never-shows-something-false/spec]], and [[efforts/861-the-app-never-shows-something-false/spec]] (*Architecture, A failed read*). Found at converge round 1.

While a failed read runs again after *try again*, the failed block says so: its *try again* control shows it is busy and cannot be pressed twice, and keeps the keyboard focus it had, so the reader is never left wondering whether the press did anything.

Traces requirement 1 and criterion 1 (*try again* re-runs the read).

- [x] `Empty kind="failed"` takes a `retrying` flag; while it is set the *try again* control is marked busy (`aria-busy`), ignores a second press, and keeps focus; `pkg/block/tests/empty.svelte.test.ts` covers it. Verified: `vitest run src/lib/block/tests/empty.svelte.test.ts` in packages/design: 8 of 8 pass; while `retrying`, try again is `aria-busy`, a second press does nothing, and the button, never `disabled`, keeps focus.
- [x] `toReadFailure` reports `retrying` from the query's refetch in flight; its unit test covers it. Verified: `node --test src/lib/error/tests/read.test.ts`: 12 pass, 0 fail, including four `retrying` cases (no data, a run in flight, an earlier error).
- [x] The list shell, the record surface and the landing screen pass it through; one list test shows the control busy while a held read reruns and the list drawn once it answers. Verified: `vitest run tenant/tests/directory-read.svelte.test.ts`: 3 of 3 pass, holding the reread: the control is busy, focused and still in the failed block, a second press calls nothing, then the tenants are drawn; record-surface and landing tests added beside it.

### 16 · fix(desktop): the money card links only where the member may go

Authoritative: [[efforts/861-the-app-never-shows-something-false/spec]] (requirement 2), and the human's call recorded for ticket 05: a figure a member may not view is left out. Found at converge round 1.

On the landing screen the money card is a link to the contracts only for a member who may view contracts; for a member who may not, it shows the figures it may and is not a link.

Traces requirement 2.

- [x] The money card's link to `/contracts` is drawn only where the member may view contracts (`CONTRACT_KIND`); otherwise the card is the same figures with no link. Verified: in `landing.svelte` the `<a href=/contracts>` is drawn only under `{#if viewsContracts}` (`memberPermissions.views(CONTRACT_KIND)`), and `{:else}` draws the same figures snippet in a `div`.
- [x] `dashboard/tests/landing.svelte.test.ts`: a member who may view payments and not contracts sees the collected figure and no link to the contracts; a member who may view both still has the link. Verified: `vitest run src/lib/dashboard/tests/landing.svelte.test.ts`: 21 of 21 pass (1 failed before the fix); the member without contracts sees collected and no `/contracts` link, the member with both keeps it.

### 17 · docs(aep): the interface rule names how a form reports its changes

Authoritative: [[efforts/861-the-app-never-shows-something-false/spec]] (requirement 10, *Constraints*: a rule this changes is changed in the same effort). Found at converge round 1.

[[rules/interface]], under *Form surface*, says how a form tells the surface it has changes: a schema form opens through `seed` and reports its taint, and a form without a schema compares a snapshot taken at open through `isDirty`, so the next form written follows one of the two.

Traces requirement 10.

- [x] *Form surface* in `.aep/rules/interface.md` names `seed` (`$lib/form`) for a schema form and `isDirty` (`$lib/form`) for a form without one, and says a preview with nothing to lose passes no `dirty`. Verified: the diff adds to *Form surface* that a schema form opens through `seed` from `$lib/form` and passes its taint, a form without a schema passes `isDirty` from `$lib/form` of snapshots, and a preview with nothing to lose passes no `dirty`; checked against `form/form.ts`, `form/dirty.ts` and `form/index.ts`.
- [x] `node .aep/scripts/validate.mjs` reports no failures. Verified: the child's run printed "733 artifacts checked, no failures", exit 0.

### 18 · fix(desktop): copies pair when one alone names what it renews

Authoritative: [[efforts/861-the-app-never-shows-something-false/spec]] (requirement 5, replication; requirement 6, *Risks*), and ticket 10. Found at review round 1 (correctness).

Two copies of one contract made apart still heal into one when one copy carries the renewal link and the other does not yet, as happens when one machine's reconcile recognised the renewal before the copies met or when an older build made the other copy; the survivor keeps the link.

Traces requirement 5 and criterion 5 (replication).

- [x] `heal.rs` compares `renews_contract_id` so that an empty link pairs with a set one, two set links pair only when they name the same contract once normalised to its final target, and the survivor carries the set link whichever copy survives; a Rust test lays the pair down in both orders and gets the same survivor and link, and a second pass writes nothing. Verified: `cargo test heal` with the `_t10` target: 24 passed, 0 failed; `copies_pair_when_one_alone_names_what_it_renews` runs either copy holding the link in both insertion orders, under one tenant and two tenant copies, finds survivor C1 naming P1 each time, identical tables across orders, and a second pass returning `Healed::default()`; it failed before the fix.
- [x] Two copies naming different predecessors still do not pair; a Rust test covers it. Verified: the same run: `copies_naming_two_predecessors_do_not_pair` passes under one tenant and under two tenant copies; `a_contract_never_pairs_with_the_one_it_renews` covers a copy naming the other.
- [x] Kinds without the link pair exactly as before; the existing heal tests pass. Verified: the key and partner choice are unchanged for them, and every earlier heal test passes in the same run; the child's full `cargo test` printed 980 passed, 0 failed.

### 19 · fix(desktop): a failed list offers no create and no export

Authoritative: [[efforts/861-the-app-never-shows-something-false/spec]] (requirement 1: a failed read never draws a create offer; criterion 1), and ticket 03. Found at review round 1 (correctness).

While a list's read has failed, its toolbar offers neither create nor export, so the list makes no offer and no statement about a set it could not read; once the read answers, both return as before.

Traces requirement 1 and criterion 1 (the lists).

- [x] The list shell draws no toolbar create and no export control while `failed`; `list/tests/list-empty.svelte.test.ts` asserts both are absent on a failed read and present after it answers, replacing the case that kept the toolbar's create. Verified: `vitest run src/lib/list/tests`: 39 of 39 pass; the new case finds no create and no export entry on a failed read and both after a rerender with `failed: false`, replacing the case that kept the toolbar's create.
- [x] No export control anywhere reads *nothing to export* for a read that failed. Verified: `nothingToExport` is read only in `list.svelte`, as the export entry's reason, and a failed list draws no export entry; both new tests assert the sentence is absent.
- [x] [[rules/interface]], under *Empty* (the failed situation), says the toolbar offers no create and no export while a read has failed. Verified: `.aep/rules/interface.md`, *Failed* under *Empty*, says the toolbar offers no create and no export while a read has failed, and *Create* and *Export and import* agree; `validate.mjs` reports no failures.

### 20 · fix(desktop): an import writes only a renewal link that can stand

Authoritative: [[efforts/861-the-app-never-shows-something-false/spec]] (requirement 5; requirement 7: a renewed contract is renewed once), and ticket 14. Found at review round 1 (correctness).

A workspace file's `Renews` value writes a link only where the renewal can stand: the predecessor ends before the successor starts, and no other standing successor, already held or earlier in the same file, renews it. Any other value writes no link and refuses no row, as an unresolved one does, so a hand-edited file cannot make two contracts renew each other or give one contract two successors.

Traces requirement 5, requirement 7 and criterion 5 (export and import).

- [x] Rows A renews B and B renews A in one file import with at most the one link the dates allow, and no cycle; a router test covers it. Verified: a router test in `transfer/tests/router.test.ts` imports the pair in both row orders and finds only the link the dates allow; it failed before the fix with both links written.
- [x] A `Renews` naming a contract a standing successor already renews, held or earlier in the file, writes no link and refuses no row; a router test covers both. Verified: two router tests, one with the successor earlier in the file and one held in the workspace, write no second link and refuse no row; both failed before the fix.
- [x] A `Renews` naming a contract that ends on or after the successor's start writes no link; the round trip of ticket 14 still keeps every link. Verified: two router tests, in the file and held, write no link (they fail with the dates check turned off); `node --test` over the transfer node tests and `contract/renewal/tests`: all pass, ticket 14's round trip among them.

### 21 · fix(desktop): a failed members read on the workspace page says it failed

Authoritative: [[efforts/861-the-app-never-shows-something-false/spec]] (requirement 1 names the workspace page; criterion 1), and ticket 04. Found at review round 2 (correctness).

The workspace page reads its state and its members, and a failure of either draws the failed state with *try again*, which runs every read that failed again; the page never says the workspace is held by nobody, nor offers to add holders, from a members read that failed.

Traces requirement 1 and criterion 1 (the workspace page).

- [x] The workspace page's failure is the state read's or the members read's, through `toReadFailure`, and *try again* reruns each that failed; no *no members* sentence and no holders empty state is drawn from a failed members read. Verified: `page.svelte` takes `failed`, `onRetry` and `retrying` from `toReadsFailure(toReadFailure(stateQuery), toReadFailure(membersQuery))`, whose retry reruns only the reads that failed (`read.test.ts`, 16 pass); it loads while either read is on its way, so no *no members* is drawn from members not yet read either.
- [x] `organization/workspace/tests/page-read.svelte.test.ts`: with `organization.members` rejecting and the state read answering, the failed state is drawn and *no members* is not; *try again* draws the members once the read answers. Verified: `vitest run src/lib/organization/workspace/tests`: 139 of 139 pass; with the members rejecting and the state answering the failed state is drawn and *no members*, *nobody holds* and the holders' empty block are not; try again reruns the members and draws ada; members held pending draw none of those either.

### 22 · fix(desktop): the figure band never shows another period's figures

Authoritative: [[efforts/861-the-app-never-shows-something-false/spec]] (requirement 2: while the figures are loading the band draws the loading treatment; criterion 2), and ticket 05. Found at review round 2 (correctness).

When the reader changes the landing screen's period, the band draws the loading treatment until the new period's figures arrive, never the previous period's figures under the new period's name.

Traces requirement 2 and criterion 2.

- [x] While the dashboard read holds the previous period's answer as a placeholder for the new one (`isPlaceholderData`), the band and the sections draw the loading treatment; once the new answer arrives they draw it. Verified: `landing.svelte` reads `isPlaceholderData`: while it holds, the money figures, occupancy, outstanding and the sections draw the loading block in their cards' height, and the band's frame and the period control stay mounted and focused; the new answer is drawn once it arrives.
- [x] `dashboard/tests/landing.svelte.test.ts`: with the first period answered and the second held pending, the band draws no figure from the first period; once the second answers, its figures are drawn. Verified: `vitest run src/lib/dashboard`: 23 of 23 pass; the new test failed against the earlier landing with `expected [ 800, 1000 ] to deeply equal []`, and now finds no first-period figure while the second is held, the trigger connected and focused, then 2500 and 3000 drawn.

### 23 · fix(desktop): an edit keeps a renewal after the contract it renews

Authoritative: [[efforts/861-the-app-never-shows-something-false/spec]] (requirement 5: the link survives a workspace export and import), and tickets 11 and 20. Found at review round 2 (correctness).

An edit cannot make a renewal start on or before the end of the contract it renews, from either side: moving a successor's start back, or a predecessor's end forward past a standing successor's start, is refused with `contract.renewalBeforeEnd`, as renewing is. So every link held can stand, and an export and import keeps it.

Traces requirement 5 and criterion 5 (export and import).

- [x] `contract.update` refuses, with `contract.renewalBeforeEnd`, an edit that moves a successor's start on or before its predecessor's end, and one that moves a predecessor's end on or after a standing successor's start; an edit that keeps the order goes through; router tests cover each. Verified: `node --test` over `contract/tests/router.test.ts`, `contract/renewal/tests` and `api/tests/undo.test.ts`: 158 pass, 0 fail; refused for a successor moved onto and before its predecessor's end and a predecessor moved onto and past its successor's start, allowed for edits keeping the order and past a deleted, terminated or retired renewal; restoring a terminated renewal is held to the same order and to `contract.alreadyRenewed`.
- [x] The rule is `ensureRenewalFollowsPredecessor` from the renewal module, not restated. Verified: `update` and `unterminate` import `ensureRenewalFollowsPredecessor` (and `ensureNotRenewed`) from `contract/renewal/renewal.ts`; no date comparison is written in the router.
- [x] The refusal is worded for an edit in both locales if the renewal's wording does not read for one. Verified: reworded in both locales to read for an edit from either side and for renewing; a router test reads it in Arabic and English for both moves.

### 24 · fix(design): a toast reads on its wash in both appearances

Authoritative: [[efforts/861-the-app-never-shows-something-false/spec]] (requirement 3: an error toast is the only channel a failed act has; requirement 9: text on a filled tone meets 4.5:1), and ticket 01. Found at review round 2 (correctness).

A toned toast's text reads at 4.5:1 or more on its tinted background in light and dark, and the token test fails when one does not.

Traces requirement 9 and criterion 9.

- [x] The success, error, warning and info toasts' text reaches 4.5:1 on their wash, composited over the popover, in both appearances; the wash keeps its tone. Verified: `node --test src/lib/tests/tokens.test.ts` in packages/design: 40 pass, 0 fail; at an 8% wash the light ratios are success 4.62, error 4.65, warning 4.66, info 4.96, and dark 11.58, 5.85, 11.21, 9.09; the wash is still a tint of its tone.
- [x] `packages/design/src/lib/tests/tokens.test.ts` checks each toast tone's text on its wash in both appearances and passes, and fails on today's light values (about 4.4:1). Verified: the 8 toast cases read the primitive's own `color-mix` and text, run in both appearances, failed 3 of 40 at the old 12% wash (4.37, 4.41, 4.41), and pass now; the frontend rule's *Styling* names the check.

### 25 · feat(desktop): the interface runs staged on mock data, with no shell behind it

Authoritative: [[efforts/861-the-app-never-shows-something-false/spec]] (requirement 11), and [[efforts/861-the-app-never-shows-something-false/spec]] (*Staging*).

`pnpm stage:open` opens a window of the real interface, signed in to one mock workspace full of records shaped like real ones, with no Tauri process running, so nothing it does can reach the owner's database, credentials, session or sync.

Traces requirement 11 and criterion 11.

- [x] With staging running no Rust process from this repository runs, and the window's network log holds no request to any host but the local dev server. Verified: `tasklist` holds no rentable process while staging runs; across 48 runs (12 states, both languages, both appearances) and the probes, the CDP network log's hosts are `localhost:1430` alone.
- [x] A record created in staging is gone after a reload, and the developer database and `%APPDATA%/com.rentable.app` are unchanged by a staging run. Verified: a tenant inserted through the staged host made the count 31, and after a reload it was 30; `%APPDATA%/com.rentable.app` was last written 2026-10-07, before staging existed, and is unchanged after every run.
- [x] The stage host is `fakeHost()` with overrides, so `pnpm check` fails when it stops satisfying `Host`; a shell call it does not answer rejects naming the call. Verified: with `markGet` answering `5` `pnpm check` reports 1 error, and 0 once restored; an unanswered member rejected as `fake host was asked for diagnostics.write` before it was answered, and an unstaged command rejects as `stage: the shell command <name> is not staged`.
- [x] Every list, each record kind and the dashboard show filled mock data, with contracts active, ending, ended, renewed, overdue and paid, and Arabic names under Arabic. Verified: the tour and 861's states show 30 tenants, 4 complexes of 10 units, 30 contracts across paid, overdue, ending, renewed, scheduled, fulfilled, expired, defaulted and terminated, payments, and the dashboard's figures; under Arabic the names, workspace and units are Arabic.
- [x] One command from a worktree opens the window at 1124 x 824 on the stage server. Verified: `pnpm stage:open` runs `scripts/stage.mjs`, which starts `vite dev --mode stage` on 1430 and opens Edge or Chrome as an app window sized from `tauri.conf.json` (1124 x 824) on a temp profile it removes on exit; launched for the owner at the hand-off.
- [x] `pnpm build:web` output holds no staging module or mock record. Verified: `pnpm build:web` exits 0, and `build/` and `.svelte-kit/output` hold none of `stage-adapter`, `rentable:stage`, `sql-wasm`, `heldHost`, `faker`, `Randexp`, `North Properties`, `olivia.owner`, `staged failure`, `stage: the shell`, while the same grep finds product copy (`discard changes?`).

### 26 · feat(desktop): a staged state is described once and stepped through on a bar

Authoritative: [[efforts/861-the-app-never-shows-something-false/spec]] (requirement 11), and [[efforts/861-the-app-never-shows-something-false/spec]] (*Staging*).

A state is a few lines naming its route, who is looking, what the records and the shell say, and what is done on screen to reach it; a bar steps through every state in the stage's files and switches language and appearance over any of them.

Traces requirement 11 and criterion 11.

- [x] A state that changes records, the member's permissions and a shell answer, and clicks through the interface, lands on its screen on entry; stepping away and back shows it again unchanged. Verified: a probe state inserting a tenant, signing in a member who may view tenants and complexes, answering the workspace name from the host and clicking into the tenant landed with all four in place, and after stepping to `example.contracts` and back its screenshot was byte-identical; 861's 12 states reached their screens in all 48 combinations.
- [x] The bar steps both ways, shows `n/N`, the state's label and what to look at, and switching language or appearance redraws the same state in the other one. Verified: the bar reads `n/N · label`, steps with its arrows (wrapping), shows the look line, and EN/AR and light/dark reload the same state in the other choice, as the 48 screenshots show.
- [x] Outside stage mode the bar and every state are absent. Verified: the plugin applies only to `serve` in `stage` mode; the web build holds none of `previous state`, `move the bar`, `example.landing`.
- [x] An example state file tours the main screens and is the default with no effort states present. Verified: `state/example.ts` holds the landing, tenants, complexes and contracts, sorts last, and is what the bar opened on (`1/4 · landing`) with 861's file moved out.

### 27 · docs(aep): every effort hands its on-screen checks over staged

Authoritative: [[efforts/861-the-app-never-shows-something-false/spec]] (requirement 12).

A project rule makes staging part of handing over an effort whose `## Needs you` holds an on-screen check, and a reference says how staging is run and how a state is written, so a later run does it without being told.

Traces requirement 12 and criterion 12.

- [x] A rule under `.aep/rules/` with a `use-when` that fires when an effort's `## Needs you` holds an on-screen check, requiring its states in a `_stage` worktree, each entered and screenshotted in both languages and both appearances, before the owner gets the window and the list. Verified: `.aep/rules/staging.md` fires on `an effort's ## Needs you holds a check the owner makes by looking at the interface, or an effort holding one is handed over`; it requires the states untracked in `.aep/worktrees/<effort>/_stage`, every one shot by `pnpm stage:shots` in both languages and appearances and looked at, defects fixed, `evidence/staging/needs-you.md` written, then `pnpm stage` and the list. `pnpm stage:shots` (6f9fa690) makes the shooting one command; a broken state fails it with exit 1.
- [x] A reference under `.aep/references/` on launching staging, writing a state, and what it cannot show. Verified: `.aep/references/stage.md`: the two commands, how the shell is stood in for (and that a new `tauri.ts` joins `ADAPTERS`), the mock records, a state's shape, the screen helpers, seven gotchas met in this effort, and *What it cannot show*.
- [x] [[rules/module-layout]] *Prototype code* and [[contexts/repository]] name the stage machinery; `node .aep/scripts/index.mjs && node .aep/scripts/aep.mjs check` passes. Verified: *Prototype code* gains *Staging is the other machinery there, and it is committed*; the repository context's `prototype/` row and `references/pnpm.md`'s run list name `stage/`, `pnpm stage` and `pnpm stage:shots`; index and check: 0 failures.

### 28 · docs(861-the-app-never-shows-something-false): this effort's on-screen checks are staged

Authoritative: [[efforts/861-the-app-never-shows-something-false/spec]] (requirement 12).

Every on-screen check this effort left under `## Needs you` is a state the owner steps to, and each was entered and looked at in both languages and appearances before the hand-off.

Traces requirement 12 and criterion 12.

- [x] A state for each on-screen check: the error toast staying and closing on its side (ticket 02), the fills (ticket 01), the discard question's focus (ticket 06), each form asking only after a change (ticket 07), the four toast washes (ticket 24), and the landing screen of a member who may view nothing (converge). Verified: twelve states in the `_stage` worktree's untracked `state/861.ts`, one per item or form, each named in `## Needs you` by its number on the bar.
- [x] Each state was entered and screenshotted in Arabic and English, light and dark, and what was seen is written in `evidence/staging/needs-you.md`. Verified: `pnpm stage:shots 861.` wrote 48 shots, all passing, after the bar learned to take off a ring the steps' script focus drew and a pointer would not; each was looked at, and [[efforts/861-the-app-never-shows-something-false/evidence/staging/needs-you]] records them.
- [x] The owner has the window and the list. Verified: `pnpm stage:open` was launched from the `_stage` worktree at the hand-off, with the twelve states listed in the reply.

### 29 · fix(design): a date picker names each weekday in Arabic, and a chosen day is round at the edges

Authoritative: [[efforts/861-the-app-never-shows-something-false/spec]] (the effort's premise: the app never shows something false; requirement 9's selected day). Found while staging ticket 01's check (ticket 28).

Every date picker's weekday header names each day in both languages, and a chosen day in the first or last column of a week is the same circle as any other.

Traces requirement 9.

- [x] In Arabic the header reads one distinct letter per weekday, and in English one per weekday as the system pickers do. Verified: the staged end-date picker reads ح ن ث ر خ ج س under Arabic and M T W T F S S under English; before, every Arabic column read ال, since the header sliced the short name, which in Arabic is the whole word, to two characters.
- [x] A chosen day on the week's edge is a full circle. Verified: the staged end-date picker's chosen 31, on the edge in both directions, is round in en and ar; the cell no longer rounds a selected day's outer side for a range calendar the app does not have. `pnpm check`, `pnpm lint` and `pnpm test` in packages/design pass (212 tests).

### 30 · fix(design): an error toast closes from its X over an open form

Authoritative: [[efforts/861-the-app-never-shows-something-false/spec]] (requirement 4: an error toast stays until closed, and closes from its control). Found by the owner in ticket 28's staged error toast.

The X on an error toast closes it while a form is open behind it, and pressing it leaves the form as it was.

Traces requirement 4.

- [x] The X closes the toast over an open dialog. Verified: in the staged error toast, a real click on the X removed the toast in English and Arabic; before, a modal dialog's `pointer-events: none` on `<body>` reached the toaster, and the press fell through to the form under the X.
- [x] Pressing a toast does not close the form or ask to discard. Verified: after the click the changed tenant form is still open with its change and no discard question; the provider test holds that a press on a toast never reaches the document, where a dialog reads a press as leaving it. `pnpm test` passes in apps/desktop (1917 and 1172) and packages/design (194 and 212); lint and check are clean.

### 31 · feat(desktop): staging opens in the desktop window

Authoritative: [[efforts/861-the-app-never-shows-something-false/spec]] (requirement 11), and [[efforts/861-the-app-never-shows-something-false/spec]] (*Staging*). Asked by the owner after ticket 28: staging should open as a desktop window, not a browser, from development only and with no entry code changed.

`pnpm stage:open` opens the staged interface in the app's own desktop window, on mock data, while no release build can open it and nothing of the owner's data is reached.

Traces requirement 11.

- [x] The staged states open in the desktop shell. Verified: `pnpm stage:open` built the shell into `target/stage` and opened its window at the app's size; the bar reached state 3 with the staged records drawn and no error, and the owner used it.
- [x] Only development reaches it, with no entry code changed. Verified: the shell runs through `tauri dev --config tauri/tauri.stage.conf.json`, which merges over the app's config at build time and points the window at the stage server; the staging plugin applies only to `vite dev --mode stage`, so a build resolves every module as before.
- [x] Nothing of the owner's data is reached. Verified: the shell runs as `com.rentable.stage`, so its data, config and WebView directories are its own and removed on exit, and it registers no link scheme; every command the application's modules send goes to the staged answer (`@tauri-apps/api/core` resolves to the real one with `invoke` from `ipc.ts`), but the window's own, which the shell answers. The Rust side's setups read only the identifier's own directories, and credentials are reached only through commands, none of which reach it.
- [x] The browser window and the shots still work. Verified: `pnpm stage:open --browser` keeps the Chromium window; `pnpm stage:shots 861.` passed all 52 shots after the change.

### 32 · feat(desktop): a landing screen with nothing the reader may view says so

Authoritative: [[efforts/861-the-app-never-shows-something-false/spec]] (requirement 2: the app states no figure it does not know). The owner's answer to the converge question on staged state 12: the empty landing should say in its middle what is happening.

A member with no permission to view contracts, payments or units sees, in the middle of the landing screen, that they have no permission to view anything there, what it shows, and that someone who can edit their permissions can let them. The words speak of permissions in both languages, as the owner asked on looking.

Traces requirement 2.

- [x] The screen says it in its middle. Verified: staged state 12 shows the title and the line centred in the window in English and Arabic, light and dark; the empty block takes a fifth kind, `not-permitted`, and the landing frame fills the window while still growing with what it holds.
- [x] Only where the reader may view none of it, and only under a read that answered. Verified: `landing.svelte.test.ts` holds that a reader without contracts, payments and units is told so and not *nothing to chase*, and a reader who may view payments alone is not told it; 25 of 25 pass.

### 33 · fix(design): a toast's action is drawn in the toast's tone

Authoritative: [[efforts/861-the-app-never-shows-something-false/spec]] (requirement 9: every toast reads on its wash). Found by the owner in the staged window: the undo and redo buttons on a toast look plain.

Undo and redo on a toast read as buttons of that toast: the label and a hairline outline in the toast's tone, a pill like the app's buttons, firmer under the pointer.

Traces requirement 9.

- [x] The action is drawn in the toast's tone. Verified: staged state 13 (undo on a toast) shows undo on the success toast as a green outlined pill, in English and Arabic, light and dark; before, sonner drew it as a chip in the reverse of the popover whatever the tone.
- [x] Its label still reads at 4.5:1. Verified: it has no fill of its own and no state paints one, so it sits on the wash the toast text is held to; `tokens.test.ts` holds both, and packages/design passes 212 of 212.

## Constraints and notes of each ticket

### 01 · fix(design): labels on fills read in both appearances

**Constraints.**

- Write the failing test first, at the level [[rules/testing]] fixes ([[skills/tdd]]).
- The text tokens keep their values unless a light fill aliases one that already passes; text on surfaces must not regress.
- [[rules/frontend]], under *Styling*, is amended where it describes the token layer.
- A changeset for `@rentable/desktop` in a user's words rides in the same commit ([[references/changesets]]).

### 02 · fix(desktop): error toasts stay until closed and mirror in Arabic

**Constraints.**

- Write the failing test first, at the level [[rules/testing]] fixes ([[skills/tdd]]).
- `notification/notification.ts` stays the only importer of `toast` (`reach.test.ts`).
- A changeset for `@rentable/desktop` in a user's words rides in the same commit ([[references/changesets]]).

### 03 · fix(desktop): a failed list read says it failed

**Constraints.**

- Write the failing test first, at the level [[rules/testing]] fixes ([[skills/tdd]]).
- New strings in both locales; run the i18n generator ([[references/pnpm]]).
- A changeset for `@rentable/desktop` in a user's words rides in the same commit ([[references/changesets]]).

### 04 · fix(desktop): a failed record read says it failed

**Constraints.**

- Write the failing test first, at the level [[rules/testing]] fixes ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words rides in the same commit ([[references/changesets]]).

### 05 · fix(desktop): the landing screen states no figure it does not know

**Constraints.**

- Write the failing test first, at the level [[rules/testing]] fixes ([[skills/tdd]]).
- The ending-soon header with no rows stays as [[rules/interface]], under *Landing screen*, fixes it.
- A changeset for `@rentable/desktop` in a user's words rides in the same commit ([[references/changesets]]).

### 06 · fix(design): the form surface asks before discarding changes

**Constraints.**

- Write the failing test first, at the level [[rules/testing]] fixes ([[skills/tdd]]).
- A submit still closes through the form's own path and never asks.
- A changeset for `@rentable/desktop` in a user's words rides in the same commit ([[references/changesets]]).

**Notes.** No changeset: on its own this commit makes no form ask, since every form passes no `dirty` and the surface defaults it to false. Tickets 07 and 08 wire the forms and carry the changesets that announce it.

### 07 · fix(desktop): the schema forms report their changes

**Constraints.**

- Write the failing test first, at the level [[rules/testing]] fixes ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words rides in the same commit ([[references/changesets]]).

### 08 · fix(desktop): the forms without a schema report their changes

**Constraints.**

- Write the failing test first, at the level [[rules/testing]] fixes ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words rides in the same commit ([[references/changesets]]).

### 09 · feat(desktop): a contract can name the contract it renews

**Constraints.**

- Write the failing test first, at the level [[rules/testing]] fixes ([[skills/tdd]]).
- [[rules/migrations]] throughout; no shipped migration is edited.
- No changeset: nothing here is observable by a user yet; say so in Notes.

### 10 · fix(desktop): merging copies keeps the renewal link

**Constraints.**

- Write the failing test first, at the level [[rules/testing]] fixes ([[skills/tdd]]).
- The heal stays deterministic across machines and idempotent.
- No changeset: nothing here is observable by a user on its own; say so in Notes.

**Notes.** No changeset: nothing here is observable by a user on its own. The heal only meets a renewal
link once a renewal writes one (ticket 11) or reconcile recognises one (ticket 12).

`retired.ts` needs no change. It keeps retired rows out of every read, including a join on
`renews_contract_id`, and points nothing anywhere; moving references to the survivor is the
heal's alone, as it is for `tenant_id` and the rest.

### 11 · feat(desktop): renewing records the link and may change the rent

**Constraints.**

- Write the failing test first, at the level [[rules/testing]] fixes ([[skills/tdd]]).
- The interval, tenant and units stay the predecessor's.
- A changeset for `@rentable/desktop` in a user's words rides in the same commit ([[references/changesets]]).

### 12 · feat(desktop): reconcile links the renewals it did not record

**Constraints.**

- Write the failing test first, at the level [[rules/testing]] fixes ([[skills/tdd]]).
- Dates compare as whole UTC days, as every date in the domain does.
- A changeset for `@rentable/desktop` in a user's words rides in the same commit ([[references/changesets]]).

### 13 · fix(desktop): a renewed contract is not up for renewal

**Constraints.**

- Write the failing test first, at the level [[rules/testing]] fixes ([[skills/tdd]]).
- *Renewed* is read, never stored ([[contexts/repository]], *Reconciliation owns the derived columns*).
- A changeset for `@rentable/desktop` in a user's words rides in the same commit ([[references/changesets]]).

### 14 · feat(desktop): an export carries the renewal link

**Constraints.**

- Write the failing test first, at the level [[rules/testing]] fixes ([[skills/tdd]]).
- `Renews` is not in the sheet's `references`, which would drop a row and which the planning pass caches per sheet.
- A changeset for `@rentable/desktop` in a user's words rides in the same commit ([[references/changesets]]).

### 15 · fix(design): try again shows that it is trying

**Constraints.**

- Write the failing test first, at the level [[rules/testing]] fixes ([[skills/tdd]]).
- No automatic retry: the query client's `retry: false` stays (spec, *Out of Scope*).
- A changeset for `@rentable/desktop` in a user's words rides in the same commit ([[references/changesets]]).

### 16 · fix(desktop): the money card links only where the member may go

**Constraints.**

- Write the failing test first, at the level [[rules/testing]] fixes ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words rides in the same commit ([[references/changesets]]).

### 17 · docs(aep): the interface rule names how a form reports its changes

**Constraints.**

- No changeset: nothing here is observable by a user.

### 18 · fix(desktop): copies pair when one alone names what it renews

**Constraints.**

- Write the failing test first, at the level [[rules/testing]] fixes ([[skills/tdd]]).
- The heal stays deterministic across machines and idempotent.
- No changeset: it restores what replication did before the link existed; say so in Notes.

**Notes.** No changeset: this restores what replication did before the link existed, when two copies of
one contract made apart always paired.

What a copy names it renews is left out of the key the heal groups and pairs by, and
`kin_fits` decides it: a copy naming none fits any, two naming one must name the same once
normalised, and neither may name the other, so a contract alike in all else to the one it renews
never pairs with it and the survivor never renews itself. A copy pairs first with one naming what
it names; under a retired parent it falls back to one it merely fits only in the round that would
otherwise move it, so a renewal of a copy still waits for that copy to be retired, as ticket 10
needs. Where two copies name two predecessors and a third names none, the third joins the
earliest set it fits, by id, the same on every machine. The survivor takes
the link where it named none, written as one statement and counted as carried.

### 19 · fix(desktop): a failed list offers no create and no export

**Constraints.**

- Write the failing test first, at the level [[rules/testing]] fixes ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words rides in the same commit ([[references/changesets]]).

### 20 · fix(desktop): an import writes only a renewal link that can stand

**Constraints.**

- Write the failing test first, at the level [[rules/testing]] fixes ([[skills/tdd]]).
- Reuse the renewal module's rules rather than restating them in the import.
- A changeset for `@rentable/desktop` in a user's words rides in the same commit ([[references/changesets]]).

### 21 · fix(desktop): a failed members read on the workspace page says it failed

**Constraints.**

- Write the failing test first, at the level [[rules/testing]] fixes ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words rides in the same commit ([[references/changesets]]).

### 22 · fix(desktop): the figure band never shows another period's figures

**Constraints.**

- Write the failing test first, at the level [[rules/testing]] fixes ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words rides in the same commit ([[references/changesets]]).

### 23 · fix(desktop): an edit keeps a renewal after the contract it renews

**Constraints.**

- Write the failing test first, at the level [[rules/testing]] fixes ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words rides in the same commit ([[references/changesets]]).

### 24 · fix(design): a toast reads on its wash in both appearances

**Constraints.**

- Write the failing test first, at the level [[rules/testing]] fixes ([[skills/tdd]]).
- The text tokens keep their values; text on surfaces must not regress.
- A changeset for `@rentable/desktop` in a user's words rides in the same commit ([[references/changesets]]).

### 25 · feat(desktop): the interface runs staged on mock data, with no shell behind it

**Constraints.**

- No product module changes to make staging work; the plugin's redirect and the mocks are the whole seam.
- sql.js is a development dependency of the desktop package only ([[references/pnpm]]).
- The browser profile is a temp directory, removed when the run ends ([[rules/workstation]]).

### 26 · feat(desktop): a staged state is described once and stepped through on a bar

**Constraints.**

- A state reaches its screen through records, host answers and on-screen steps only, never a flag read by product code.

### 27 · docs(aep): every effort hands its on-screen checks over staged

**Constraints.**

- The rule tightens and never restates the protocol; it names [[skills/prototype/ui]] only to say staging is not variant judging.

### 28 · docs(861-the-app-never-shows-something-false): this effort's on-screen checks are staged

**Constraints.**

- The states are untracked files in the `_stage` worktree; only the evidence file is committed.

### 29 · fix(design): a date picker names each weekday in Arabic, and a chosen day is round at the edges

**Constraints.**

- A changeset for `@rentable/desktop` in a user's words rides in the same commit ([[references/changesets]]).

**Notes.**

- Fixed in 06f9b266.

## Review rounds

- converge 1: gap, tickets 15 16 17
- converge 2: no gap
- review 1: 9 findings: 6 fixed (stale retrying, reconcile rule and repository context, renewed helper, form changeset, layout stand-in, comment wrap), 3 ticketed (18 heal, 19 failed list toolbar, 20 import link)
- review 2: 8 findings: 3 fixed (repository context on the heal, the act rule on create, comment wrap), 4 ticketed (21 to 24), 1 for the human (read-only members held by 0009)

## Recorded while building

- opened in the full lane, from main, the current branch, because rules/version-control sets stack: true
- 03: after try again the failed block shows no sign of work while the read reruns; weigh at converge
- 05: the human chose to leave out a figure the member may not view (no card, no ring unless due and collected are both known, no nothing-to-chase without view-contracts), over keeping zeros or a marked placeholder
- seam after 11: the ticket 09 section comment in contract/tests/router.test.ts still says nothing writes the link
- converge: rules/interface Form surface could name seed (schema forms) and isDirty (the others) as how a form reports its changes
- staging: the layers rule leaves prototype/stage/ out as it leaves tests/ out; the database-client rule is kept, the stage telling the plugin's two commands apart by their arguments
- staging found 29 (calendar header and edge day) in ticket 01's state; fixed in the effort
- staging: Edge synced the owner's extensions into the stage window's fresh profile, and a dark mode one repainted light; the window and the shots now run with extensions and sync off
- the owner, on the staged error toast: its X moves to the top end corner, where the reading ends; the provider test reads the toaster's properties, and only the staged shot shows where the X lands
- staging: the owner pressed the staged error toast's X and nothing happened; found 30 (a modal dialog's pointer-events reached the toaster), fixed in the effort
- staging: the launcher is `pnpm stage:open`, since pnpm 12 answers the bare `pnpm stage` with its own publish-staging command; found at the hand-off
- the owner, on staging: open it as the app's desktop window, from development only, with no entry code changed; found 31. The shell's IPC cannot be mocked, so the application's own `@tauri-apps/api/core` resolves to a staged `invoke`, and the shell runs under its own identifier
- the owner, on staged state 12: the empty landing says in its middle what is happening; found 32
- the owner, on the staged landing message: it speaks of permissions, not roles, in both languages
- the owner, on the staged undo toast: its undo and redo look plain; found 33, staged as state 13
- converge: 05 shows an empty landing screen to a member who may view none of contracts, payments or units; the money card links to /contracts when only collected is shown
- the owner, 2026-10-11: every staged on-screen check accepted (states 1 to 13); migration 0009 stays `readers_need: true`, as the plan chose; the changesets stay `patch`
