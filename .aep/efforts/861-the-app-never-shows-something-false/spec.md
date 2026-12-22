---
status: implemented
title: The app never shows something false
---

# Outcome

What the application shows is true. A read that failed says it failed, a figure that is not known
is not drawn as zero, an error stays long enough to read, a renewed contract stops asking to be
renewed, every label on a coloured fill is readable in both appearances, and typed input is never
thrown away without the reader choosing to.

## Scope

- The list shell, the record surface and its callers, the workspace page, and the landing screen's
  figure band, for the failed and loading states.
- The toaster's duration for errors and its placement in either reading direction, and the
  [[rules/interface]] *Feedback* paragraph that fixes the duration.
- Contract renewal: recording which contract a renewal continues, recognising renewals made
  before this change, the ending-soon rank, the renew act, and the rent on the renew form.
- The design tokens a label on a filled tone uses, and the token test.
- The form surface's dismissal.
- Staging: a development mode that draws the real interface on mock data, with a bar that steps
  through forced states, so the owner looks at each on-screen check without causing it and
  without touching real data; the project rule and reference that make every later effort hand
  its on-screen checks over this way; and this effort's own on-screen checks, staged.

## Requirements

1. **A read that failed is drawn as a failure.** Every list drawn by the list shell, every record
   surface, and the workspace page, whose read fails, draws a failed state in the reader's
   language with a way to try the read again. It never draws *nothing here yet*, a create
   offer, or *not found* for a failed read. A record whose read succeeded and returned nothing is
   still *not found*.
2. **The landing screen never states a figure it does not know.** While the figures are loading
   the band draws the loading treatment, and if their read fails the band says it failed, with a
   way to try again. Neither state draws a zero, and *nothing to chase* is drawn only when the
   ranks' read succeeded and holds no section.
3. **An error toast stays until the reader is done with it.** An error toast, raised by any path
   (`notify.error`, `showErrorToast`, `showErrorSentence`, the mutation handlers), stays until the
   reader dismisses it, and carries a control to dismiss it. Success and warning toasts keep their
   short shared duration, and one carrying an offer keeps its longer one (*Undo*).
4. **The toaster mirrors with the reading direction.** Toasts stand at the bottom end of the
   window: bottom-right in English, bottom-left in Arabic.
5. **A renewal records the contract it continues.** A contract created by renewal stores which
   contract it renews. The link survives undo and redo of the renewal, a workspace export and
   import, and replication. A duplicate does not carry it.
6. **Renewals the application did not link are recognised.** Whenever the contracts are
   reconciled on a machine that may write (at startup, after a sync brings rows, at a day
   crossing), a contract that names no predecessor is linked as renewing another when both name
   the same tenant, it starts on the day after the other ends, the two hold the same set of units,
   and it is not terminated. Where more than one contract would qualify on either side, none is
   linked (see *Risks*). A link once written is never removed by this pass. This covers renewals
   made before this change, by a build without it, and in a file imported without the link.
   *The human's call, 2026-10-09: "Yes, recognise them", over linking only renewals made after
   the update; and, at /plan, "Every recalculation", over a pass that runs once per workspace and
   over inferring the link at read time with no column.*
7. **A renewed contract is not up for renewal.** A contract with a successor that is not
   terminated does not rank as ending soon anywhere the rank is read (the landing screen, the
   contracts directory's rank filter, the command menu), and *renew* is not offered on it. If the
   successor is deleted, or terminated, the predecessor is up for renewal again.
8. **A renewal may change the rent.** The renew form shows the rent, filled with the
   predecessor's, and the reader may change it. The successor carries the rent entered; the
   predecessor is not written. The interval, tenant and units are still the predecessor's. The
   comment in `contract/renewal/router.ts` that rules this out is corrected. *The human's call,
   2026-10-09: "Yes, prefilled", over keeping the rule that a renewal copies the cost.*
9. **Every label on a filled tone is readable in both appearances.** Text drawn on a filled
   destructive, primary, success, warning, info or permitted colour meets WCAG AA (4.5:1) in light
   and dark, and the token test fails when one does not.
10. **A form with changes asks before it is closed.** Closing a form on the form surface by
    Escape, a click on the overlay, the close control or its cancel button, after the reader has
    changed something in it, asks whether to discard the changes or keep editing. Keep editing is
    the default and returns focus to the form. A form with no changes closes at once, and a
    submit never asks.

11. **The owner sees each on-screen state without causing it, and without real data.** A staging
    mode runs the desktop frontend's real routes and components with nothing behind them reaching
    the owner's data, over an in-memory workspace database built from the real migrations and seeded
    with mock records shaped like real ones (Arabic and English names; contracts active, ending,
    ended, renewed, overdue and paid), and a fake host the type checker holds to the real host's
    port. A staged state names its route, the member and what they may do, any change to the records
    or to what the shell answers, and any steps taken on screen to reach it, and is built fresh on
    entry. A bar drawn only in staging steps through the states, names each and what to look at, and
    switches language and appearance. One command opens it in the app's own desktop window, from
    development only and with no entry code changed, from any checkout or worktree; the shell it
    opens in runs under an identifier of its own, and only the window's own commands reach it.
    Nothing of it reaches a production build. *The human's call, 2026-10-09: "make sure that this
    way of showing me and putting in the right state doesn't affect real data meaning you will use
    mock data", and "amend it to this effort and use what you built to build need the owner ui
    states in this effort as a test"; and, on looking, "why not open a desktop window for it ...
    only in dev while developing, so it actually appears like how it would in the app".*
12. **Every effort hands its on-screen checks over staged.** A project rule makes staging part of
    handing over an effort whose `## Needs you` holds an on-screen check: its states are written
    on a throwaway branch and the owner is given the window and the list. A reference says how
    staging is operated. This effort's on-screen checks are its first use.

# Context

A read-only review of the whole application on 2026-10-09 found six places where rentable shows
the reader something that is not true, or takes away something they cannot get back. The full
review is kept outside the repository; these six are the ones the human chose to fix first.

- **A failed read looks like an empty set or a missing record.** The query client retries
  nothing and handles no error globally (`startup/component/root.svelte`, `retry: false`). The
  list shell picks its empty state from `rows.length` alone (`list/component/list.svelte`,
  `hasResults`), so when the tenants read fails the reader is told *no tenants yet* and offered
  a create button. The record surface takes only `isLoading` and `found`
  (`packages/design/src/lib/block/record-surface.svelte`), and its six callers pass
  `found={Boolean(record)}`, so a record whose read failed is drawn as *not found*. The workspace
  page (`organization/workspace/component/page.svelte`) does the same. [[rules/interface]], under
  *Error*, says what failed says so and that what is not there is not a failure; these surfaces
  say the opposite.
- **The landing screen reads as "everyone has paid" while it loads, and forever after a failed
  read.** The figure band sits outside the loading block and falls back to `?? 0` for collected,
  due, occupancy and outstanding (`dashboard/component/landing.svelte`), next to the *nothing to
  chase* empty state.
- **An error toast is gone before it can be read.** The toaster is mounted with
  `duration={1500}` (`notification/component/provider.svelte`) and `notify.error`,
  `showErrorSentence` and the mutation handlers raise errors with no override. A refusal toast is
  the only channel [[rules/interface]] gives an act that failed. The toaster also stays at
  sonner's default bottom-right in Arabic, where every other surface mirrors.
- **A renewed contract keeps asking to be renewed.** A renewal records no link to the contract it
  continues (`contract/renewal/renewal.ts`: "Nothing here records lineage", deferred by
  [[efforts/work-the-surfaces-cannot-do/spec]]). `isContractEndingSoon` (`contract/rank/rank.ts`)
  therefore keeps the predecessor in the ending-soon rank until its end date passes, the landing
  screen keeps listing it as work, and *renew* is still offered on it. A renewal also cannot
  change the rent (`contract/renewal/router.ts`: "a renewal that could restate the cost would be
  an edit wearing another name"), so a renewal at a new rent, the common case, is entered as a
  new contract by hand, which no link could ever reach.
- **Labels on red are hard to read in dark mode.** The dark `--destructive`
  (`oklch(0.704 0.191 22.216)`, `packages/design/src/lib/tokens.css`) carries white labels at
  about 2.9:1: the destructive button, the field-error bubble, the destructive badge and the
  ending-soon bubble. `packages/design/src/lib/tests/tokens.test.ts` checks text on surfaces and
  never a label on a filled tone. Light mode is about 4.6:1.
- **A half-filled form is lost to a stray key or click.** `block/form-surface.svelte` closes on
  Escape, a click on the overlay or the close control, with no check for what was typed. The
  contract and tenant forms are long, and undo does not cover a draft.

What it costs: a reader can act on a false picture (create a tenant that exists, believe nothing
is owed, renew a contract twice) and is not told when something went wrong.

## Assumptions

- *try again* re-runs the failed read in place and needs no new procedure.
- An error toast that stays does not pile up without bound in practice; the toaster's own stacking
  is enough. If it is not, the plan caps how many stand at once.
- The dark destructive fill can reach 4.5:1 for its label without failing the 4.5:1 the same token
  needs as text on the surfaces, by a separate fill or label token. The plan decides which.
- The renew form's rent field is the contract form's existing cost field, enabled for renewal.

# Constraints

- **The application has users** ([[contexts/repository]], *Constraints*). Recording the link and
  recognising earlier renewals change data at rest, so they follow [[rules/migrations]]: the step
  is declared in `apps/desktop/tauri/src/database/step.rs` with its kind and floors, the database
  of the version before it is seeded in the tests, and no organization is reset to land it.
- **Reconciliation owns derived state** ([[contexts/repository]], *Boundaries*). Whether a contract
  is renewed is read from the link, not stored as a status: contract status stays the derivation
  [[contexts/desktop/contract]] defines.
- **Arabic and English, light and dark are first-class.** Every new state and sentence has both
  locales, mirrors, and reads in both appearances.
- **One way per act, and HIG first.** The failed state is one shared treatment across lists,
  records and the dashboard, built from the existing blocks
  ([[contexts/desktop/components]]); the discard question follows Apple's guidance to confirm
  before dismissing a sheet with unsaved changes.
- **A rule this changes is changed in the same effort.** The *Feedback* paragraph of
  [[rules/interface]] (toast duration) and any other rule text the change contradicts are amended
  where they stand.

- **Staging changes nothing it shows.** The real routes, components and API run unchanged; a
  state is reached by what the records and the shell say and by acting on screen, never by a
  branch in product code that knows about staging. No new runtime dependency; a development
  dependency is allowed where staging needs one.

# Checks

## What the spec asked for

1. With the tenants, complexes or contracts read made to fail, each directory draws the failed
   state with *try again*, no create offer and no *no ... yet* title; *try again* re-runs the read.
   With a record read made to fail, each of the six record surfaces and the workspace page draws
   the failed state and not *not found*; a record id that does not exist still draws *not found*.
   Component tests cover the list shell and the record surface in all three cases.
2. With the dashboard read held pending, the figure band draws the loading treatment and no `0`;
   with it made to fail, the band draws the failed state with *try again* and the empty state is
   not drawn. A component test covers both.
3. An error toast raised through each path is still on screen after ten seconds, closes from its
   dismiss control, and a success toast still leaves in the shared duration. The *Feedback*
   paragraph of [[rules/interface]] states the new rule.
4. In Arabic the toaster stands at the bottom left, in English at the bottom right, checked in the
   running application in both.
5. A renewal's successor stores the predecessor's id; undoing the renewal and redoing it restores
   the same link; a workspace exported and imported keeps it; a duplicated contract has none.
   Router tests cover each.
6. Opening a workspace seeded at the version before this change with a renewal (same tenant,
   next-day start, same units) shows the predecessor out of ending soon once the contracts are
   reconciled. A pair that differs in tenant, units or start date is not linked, an ambiguous set
   links nothing, a terminated candidate is not linked, and an existing link is not moved. A
   successor written without the link after the change is linked at the next reconcile. Tests
   cover each.
7. A renewed contract inside its notice window appears in no ending-soon list and offers no
   *renew*; deleting or terminating its successor puts it back in both. Rank and act tests cover
   it.
8. Renewing at a different rent creates a successor with that rent and leaves the predecessor's
   rent, payments and status unchanged; renewing without touching the rent keeps the old one.
9. `packages/design/src/lib/tests/tokens.test.ts` checks every label-on-fill pairing in both
   appearances at 4.5:1 and passes; the four surfaces named in *Problem* read at 4.5:1 or more in
   dark mode.
10. For the contract, tenant and payment forms, and one organization form: changing a field then
    pressing Escape, clicking the overlay, the close control and cancel each ask first; *keep
    editing* leaves the values in place; *discard* closes; an untouched form closes at once; a
    submit closes without asking. Component tests cover the form surface.

11. With staging running in a browser window: no Rust process from this repository runs; in the
    desktop window, the only one is the shell under `com.rentable.stage`, whose directories are
    removed when it closes. The window's network log holds no request to any host but the local dev
    server; a record created in it is gone on entering another state; the developer database and
    `%APPDATA%/com.rentable.app` are unchanged by the run. `pnpm check` fails when the fake host
    stops satisfying the real port, and a shell call the fake does not answer fails naming the
    command. Every list, record kind and the dashboard are filled on entry, in Arabic under Arabic.
    A state that changes records, permissions and the shell's answers and clicks through the
    interface lands on its screen, and stepping away and back shows it again unchanged. The bar
    steps both ways, shows `n/N`, the label and what to look at, and redraws the same state in the
    other language or appearance. One command from a worktree opens the window at the app's size. A
    production build contains no staging module, mock record or state.
12. The rule is under `.aep/rules/` and the reference under `.aep/references/`, both indexed and
    `aep.mjs check` passes. Each of this effort's on-screen checks under `## Needs you` is a
    state, every state was entered and screenshotted in both languages and both appearances,
    and the owner has the window and the list.

# Out of scope

- The rest of the 2026-10-09 review: the interface consistency items (dialog descriptions, the two
  form validation styles, page titles and headings, unit-pane loading, casing, spacing, status
  icon tab stops), every product item (reports, instalment plans, post-dated cheques, expenses,
  deposits, chasing, receipts, attachments, history authorship, restore, VAT), and every
  engineering item (live Turso tests in CI, reconcile batching, indexes, CI on Windows and
  macOS, unit assignment atomicity, log redaction, test speed).
- **Recording "will not renew" or "vacating".** A contract that will not be renewed stays in
  ending soon until it ends, as today.
- **Changing the interval, tenant or units at renewal.** Only the rent becomes editable.
- **Showing the link on a contract's page** (*renewed by*, *renews*) beyond what requirement 7
  needs. It may follow once the link exists.
- **Retrying reads automatically.** A failed read is offered to the reader to retry; the query
  client's `retry: false` stays.
- **Keeping drafts across a close.** A form asks before discarding; it does not save a draft.
- **Staging inside the Tauri window.** The shell is what reaches real data, so staging leaves it
  out; what only the shell draws (native dialogs, the window frame's own behaviour) is not staged.
  Nor the first-run, sign-in and setup screens, which need the shell's account flows.
- **Screenshots as tests.** Staging is for looking; it adds no visual regression suite.

# Decisions

- The plan it was built from, section by section, is `notes/plan.md`.
- Every ticket, with its constraints, notes and what proved it, is `notes/tickets.md`.

## Risks

- **A wrong link hides a contract that needs renewing.** Requirement 6 matches on tenant, next-day
  start and the same units; a hand-made next contract, made before or after this change, that matches but was not meant as a renewal
  is taken as one. Harmless, since it does continue the term, but it is a guess written into data.
  Contracts holding no units match on tenant and date alone, which is weaker, and an ambiguous
  match links nothing.
- **An older build on the same workspace.** A build without this change renews without writing
  the link and drops it if it restores a successor from its own undo. Requirement 6 links such a
  successor again at the next reconcile where it matches the rule; a renewal whose start was moved
  off the next day stays unlinked, and its predecessor reappears in ending soon until it ends.
- **The discard question fires where it should not.** A form that seeds values on open (the
  renew form, a duplicate) must count only the reader's changes, or every such form asks on close.

## Staging

Requirements 11 and 12, added 2026-10-09 after the close.

**The cut is the shell.** Everything past `@tauri-apps/api/core`'s `invoke` is what reaches real
data, so staging runs the frontend in a Chromium app window on the Vite dev server with no Tauri
process at all, and answers `invoke` itself. Nothing in product code knows about it.

- **Mode.** `vite dev --mode stage` on its own port. A Vite plugin, applied only in that mode,
  redirects the resolved `src/lib/app/host.ts` to `src/lib/prototype/stage/host.ts`; every other
  build resolves it as before, so no staging module enters a production bundle.
- **Boot.** The stage host module is the first thing `$lib/app/caller` imports, so a top-level
  `await` there runs before any procedure: it installs `mockIPC` and `mockWindows` from
  `@tauri-apps/api/mocks`, opens an in-memory sql.js database, runs the migrations from
  `@rentable/workspace-migrations` (read with `import.meta.glob(..., { query: '?raw' })`), seeds
  the mock records, applies the state, and mounts the bar on `document.body` outside the app.
- **Database.** `plugin:database|execute_single_sql` and `execute_batch_sql` are answered from
  sql.js in the Rust proxy's row shape (`columns`, `rows`, blobs base64), batches in one
  transaction, as `platform/database/memory.ts` does for tests. Any other command rejects naming
  itself.
- **Host.** `fakeHost()` from `app/tests/host.ts`, whose ports refuse by name and are typed
  against `Host`, with the members boot needs answered: startup, settings (locale and
  appearance from the stage's selection), the organization session and its one workspace with
  the state's permissions and grant, sync state, update check, and no-op listeners.
- **Records.** A deterministic generator (faker, fixed seed, `ar` and `en`) writes a small
  workspace through drizzle: complexes, units, tenants, contracts across every status and a
  renewal pair, and payments paid, partial and overdue.
- **State.** `{ id, label, look, route, permissions?, access?, records?(db), host?(host),
  steps?(screen) }` in `src/lib/prototype/stage/state/<effort>.ts`, collected by
  `import.meta.glob`. The selection, language and appearance sit in `localStorage`; changing any
  of them reloads the window, so each state is built from nothing. `steps` act on the real DOM
  (find by role or text, click, type, press) after the route draws.
- **Bar.** Like `prototype/switcher.svelte`, dev-only and deliberately unlike the product: prev,
  `n/N` and label, next, the look-at line, and EN/AR and light/dark toggles.
- **Launch.** `pnpm stage:open` from the desktop package (and the root alias) starts the dev server in
  stage mode and opens Edge with `--app`, a throwaway profile in the OS temp dir, and the app's
  1124 x 824 window size.

**Per effort.** The kept part is the machinery and an example state file that tours the main
screens. An effort's own states are untracked files in a `_stage` worktree at the effort's tip
([[rules/module-layout]], *Prototype code*), removed at the hand-off.
