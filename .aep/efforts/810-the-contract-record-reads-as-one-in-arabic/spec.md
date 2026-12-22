---
status: implemented
title: The contract record in Arabic
---

# Outcome

Every number the contract record draws reads the way the same number reads everywhere else in
this application, in both locales, because the record draws it through the same thing every
other surface draws it through rather than through a second spelling of the rule.

A sign-in that the control plane accepts admits the person who made it.

## Scope

- The unit pane's two count headings.
- The contract record's phone row.
- What a new session does with the replica window the session before it left behind.

## Requirements

1. A count rendered by the unit pane reads in the digits the reader's locale uses.
2. The contract record renders a phone number with its country code leading in Arabic.
3. Each number is drawn through the mechanism that already exists for it, rather than through
   a second spelling of the same rule.
4. A session this machine has just established is not constrained by the replica window of the
   session before it.

# Context

Two numbers on the contract record are drawn by hand where every other surface in this
application draws them through something that knows the locale. In Arabic both come out wrong,
and they come out wrong in different ways, so there is no single thing a reader can learn that
predicts which number on the screen they can trust.

**The unit pane counts in Latin digits.** Its heading reads `المسندة (1)` while every other
count on the same screen reads in Arabic-Indic digits: `١ نتيجة` on the list beside it,
`١٠ نتيجة` on the complex it belongs to. `unit-pane.svelte` interpolates `units.length`
straight into markup, so it renders in whatever digits `toString` produces, which is Latin in
every locale. Both panes are affected; the available pane is invisible in the measurement only
because the contract that was open is locked, which draws one pane rather than two.

**The phone row puts the country code on the wrong end.** It reads `966570493924+` where the
tenant record, the tenant directory and the dashboard all render `+966570493924`. It is the
same number, on the same screen size, in the same locale. The contract record draws it through
a hand-rolled span that inherits `rtl`, and `cell/phone.svelte` — the component that exists for
exactly this — states the rule in its own header: a number carrying a leading `+` is read left
to right in both locales, and letting it inherit `rtl` moves the country code to the wrong end
of the number.

**Neither is a regression from the design package effort.** Both were found by #784's Arabic
pass over the thirteen routes. `git log -L 100,106` on the unit pane returns #457 as the last
commit to touch the line, and `git log -L 224,228` on the contract record returns #399, which
predates the effort by several hundred pull requests. What that effort changed is that it put a
person in front of the screen in Arabic; it is not what broke it.

**And a sign-in that succeeds does not let the person in.** Found while opening the contract
record to check the two defects above, on a machine whose replica credential had lapsed.
`record_control_plane_session` in `tauri/src/sync/control.rs` carries a held `replica_expires_at`
forward whenever the answer does not carry one. That is right for a refresh, which mints nothing,
and the comment above it says so. A sign-in is not a refresh: it starts a new session, nothing has
been minted under it yet, and the value carried forward belongs to the session before it. Where
that value is already in the past, `windowClosesAt` in `sync/session.ts` takes the earliest of the
three moments and reports the window closed, `workspaceAdmission` answers `windowClosed`, and the
wall comes back with the workspace unreachable behind it. Signing in again cannot clear it: what
expired is not what a sign-in renews, and the mint that would renew it runs inside `bootstrap`,
behind the gate that is refusing.

Measured on 2026-08-27. The control plane answered the sign-in `200` and the shell wrote
`sync.session.established`, while the state it held read `expiresAt` 2026-08-30,
`absoluteExpiresAt` 2026-09-26, and `replicaExpiresAt` 2026-08-26 — fifteen hours past. The screen
went on saying *sign in again to continue*.

The cost of the first two is the same failure twice, and it is not that a number is ugly. It is
that the application has one rule for how it writes a number and two surfaces that do not follow
it, which means the rule is not enforced by anything and the next surface will be the third. The
cost of the third is that the application is unusable and the only action it offers is the one
that cannot work.

*This third defect is not what the effort was opened for. It was found while verifying the first
two, it blocked that verification, and it was folded in here by the human's decision on 2026-08-27
rather than cut as an effort of its own.*

## Assumptions

- `formatLocaleNumber` handles a bare count correctly in both locales. It is what the rest of
  the application counts with, so this is believed rather than measured here.

# Constraints

- **The phone fix is not `dir="ltr"` on that span.** `Cell.Phone` exists, states the rule, and
  carries the `tabular-nums` and `whitespace-nowrap` that go with it. *Why: two spellings of
  one rule is how this happened, and a third spelling does not fix it — it adds a fourth place
  the rule can be got wrong.*
- **Whether the parentheses want localising is answered, not skipped.** They are neutral
  characters next to a number inside a right-to-left heading, which is the same class of
  question the number is. *Why: answering one without the other leaves half a fix and no record
  that the other half was considered.*
- **The packaged `Specification` block does not change.** Both surfaces pass the number into it
  as a snippet, so this is a change to what is passed in.
- **The sign-in fix is not to drop a lapsed replica window wherever it is found.** A refresh that
  forgot one would leave the client believing it may replicate on a credential that has died, which
  is the drift the two fields exist to prevent and which `record_control_plane_session` documents.
  What separates the cases is whether the session is new, not whether the window has lapsed.

# Checks

## What the spec asked for

1. `/contracts/[id]?section=units` renders both pane headings with locale digits in Arabic.
2. `/contracts/[id]` renders the phone row with the leading `+` at the start of the number in
   Arabic.
3. The unit pane's count goes through `formatLocaleNumber` in
   `apps/desktop/src/lib/platform/locale.ts`, and the contract record's phone goes through
   `Cell.Phone`, as the tenant record already does. Neither renders a number through string
   interpolation or a hand-rolled span.
4. Signing in on a machine whose replica window has lapsed admits that machine, without a
   relaunch and without a second sign-in.
5. A refresh still keeps the replica window it was holding, so a lapsed replica credential goes
   on stopping replication.
6. `pnpm check`, `pnpm lint` and `pnpm test` pass.

## What proved it, ticket by ticket

### 01 · fix(contract): the unit pane counts in the reader's digits

Both unit pane headings report their count in the digits the reader's locale uses, through the
same formatter every other count in this application goes through, so the heading agrees with
the list beside it.

Traces requirement 1 and requirement 3 of the spec, and its criterion 1 and criterion 3.

- [x] `/contracts/[id]?section=units` renders both pane headings with locale digits in Arabic.
      Verified in the running application on an unlocked contract, which draws both panes:
      `المسندة (٢)` and `المتاحة (٠)`. The locked contract from the original measurement draws
      one pane and reads `المسندة (١)`, against `المسندة (1)` before the change.
- [x] The number goes through `formatLocaleNumber` rather than through string interpolation.
      `unit-pane.svelte` derives `count` from it and the heading interpolates that.
- [x] Whether the parentheses want localising is answered and the answer is recorded here,
      either as a change or as a line saying why they stay. **They stay**, and the comment above
      `count` says why: they are neutral characters, the bidi algorithm resolves a matched pair
      between two Arabic-Indic digits to the paragraph direction and mirrors both, so `(٢)` comes
      out the right way round without anything being localised. Confirmed on screen rather than
      only reasoned: both headings render their parentheses correctly in Arabic.
- [x] `pnpm check`, `pnpm lint` and `pnpm test` pass. `check` reported
      `9137 FILES 0 ERRORS 0 WARNINGS`, `lint` exited 0, `test` reported `4 successful, 4 total`.

### 02 · fix(contract): the contract record draws its phone through the cell that states the rule

The contract record renders a phone number through `Cell.Phone`, the way the tenant record
already does, so the country code leads in both locales and there is one spelling of the rule
rather than two.

Traces requirement 2 and requirement 3 of the spec, and its criterion 2 and criterion 3.

- [x] `/contracts/[id]` renders the phone row with the leading `+` at the start of the number
      in Arabic. Verified on two contracts in the running application: `+966570493924` on the one
      the ticket measured, which read `966570493924+` before the change, and `+966517920133` on a
      second.
- [x] The row is drawn by `Cell.Phone` rather than by a hand-rolled span. The stand-in is not:
      `$LL.common.messages.unknown()` is the reader's word and stays outside the cell, which holds
      its content at `ltr`. That is [[rules/frontend]] under *i18n*, where the attribute is
      conditional on there being a figure.
- [x] `pnpm check`, `pnpm lint` and `pnpm test` pass. `check` reported
      `9137 FILES 0 ERRORS 0 WARNINGS`, `lint` exited 0, `test` reported `4 successful, 4 total`.

### 04 · fix(sync): a new session does not inherit the replica window of the one before it

A sign-in the control plane accepts admits the machine that made it. The replica window a new
session starts with is the one the mint gives it, not the one the previous session left behind, so
a machine whose replica credential lapsed while it was offline gets back in by signing in, which
is the only thing the screen offers it.

Traces requirement 4 of the spec, and its criterion 4 and criterion 5.

- [x] Signing in on a machine holding a lapsed `replica_expires_at` reaches the workspace, with no
      relaunch and no second sign-in. Verified against the running application by putting a lapsed
      window back and watching one process through it:

      ```
      09:45:28  process start, replicaExpiresAt 2026-08-26, lapsed
      09:45:32  the wall
      09:45:38  sync.signIn.started        one sign-in
      09:45:52  sync.session.established
      09:45:52  startup.started            the gate opened
      09:45:54  sync.workspace.minted      a live replica window
      09:45:55  startup.completed          the workspace
      ```

      Against the same machine before the change, from the same lapsed state:
      `sync.session.established` at 09:28:26 and then nothing at all, with the wall still up.
- [x] A refresh still carries the replica window it was holding, so a lapsed replica credential
      goes on refusing replication. `renewing_keeps_a_replica_window_the_answer_did_not_carry`
      passes unchanged in what it asserts.
- [x] A Rust test covers both directions: a session established fresh drops the held window, and a
      refresh keeps it. `signing_in_does_not_inherit_a_lapsed_replica_window` is the first;
      `renewing_keeps_a_replica_window_the_answer_did_not_carry` is the second.
- [x] `pnpm check`, `pnpm lint` and `pnpm test` pass, and the Rust suite passes.
      `cargo test` reported `155 passed; 0 failed; 4 ignored`, `cargo fmt --check` is clean, and
      `clippy` reports nothing new — its two warnings are in `settings.rs` and `sync/store.rs`,
      neither of which this touches.

# Out of scope

- **The other eleven routes #784 walked in Arabic.** This effort takes the two defects that
  pass were raised for. Anything else it found is its own issue or nothing.
- **Moving `Cell.Phone` into `@rentable/design`.** It is a cell, it knows about this
  application's concepts, and #807 left it in the desktop deliberately.
- **A general audit of every number this application renders.** The requirement is that these
  two go through the shared mechanism, not that the mechanism is proved complete.
- **The test that holds the phone rule shut.** It was a requirement here until 2026-08-27,
  when it turned out to need a component test harness `apps/desktop` does not have. Building
  that harness is
  `[[efforts/811-the-gates-and-the-contract-follow-the-code-into-the-package/spec]]`'s sixth
  criterion, so the test moved there rather than holding this effort open behind another
  effort's deliverable. *Why the move rather than the wait: the two render fixes and the
  sign-in fix are done and gated, and the third of them is what makes the application usable.*
- **Anything else about the sign-in wall.** The three situations it tells apart, the retry it
  offers, and what the control plane answers are all left as they are. What is in scope is one
  merge rule on one field.

# Decisions

## Risks

- **Nothing stops the fourth surface being written the hand-rolled way.** This effort fixes the
  two that were, and the rule goes on being enforced by nobody until
  `[[efforts/811-the-gates-and-the-contract-follow-the-code-into-the-package/spec]]` lands the
  test that holds it shut. That is the whole reason the test exists as a criterion somewhere
  rather than nowhere, and it is why moving it was the answer rather than dropping it.

## Constraints and notes of each ticket

### 01 · fix(contract): the unit pane counts in the reader's digits

**Constraints.**

- **Both panes, not the one that is visible.** The available pane is invisible in the
  measurement only because the contract that was open is locked, which draws one pane rather
  than two.

**Notes.** Found by #784's Arabic pass over the thirteen routes, and raised as #805 before efforts carried
their tasks as files. Not a regression: `git log -L 100,106` returns #457 as the last commit to
touch the line, well before the design package effort started.

### 02 · fix(contract): the contract record draws its phone through the cell that states the rule

**Constraints.**

- **The fix is not `dir="ltr"` on that span.** The spec's first constraint has the reason.
- **The packaged `Specification` block does not change.** Both surfaces pass the number into it
  as a snippet, so this changes what is passed in and nothing else.
- **The unknown-phone fallback has to survive the substitution.** The hand-rolled span falls
  back to `$LL.common.messages.unknown()`; check what the tenant record does with a missing
  number before assuming the cell handles it.

**Notes.** Found by #784's Arabic pass, and raised as #804. Measured on
`/contracts/01a01f2c-32f9-74aa-8038-3a2836a5e758` with the locale set to Arabic: the phone row
reads `966570493924+`, and `/tenants/01a01f2c-3288-703b-bf9e-b35b7eeb25c5` on the same run
reads `+966541389231`.

Not a regression: `git log -L 224,228` returns #399 as the last commit to touch the snippet.

### 04 · fix(sync): a new session does not inherit the replica window of the one before it

**Constraints.**

- **Do not drop a lapsed window wherever it is found.** The spec's fourth constraint has the
  reason. What separates the cases is whether the session is new.
- **The control plane is not changed.** What it answers is already right; this is about what the
  client does with the answer.
- **The three situations the wall tells apart stay three.** `noAccount`, `windowClosed` and
  `noSession` are not merged, renamed, or re-derived here.

**Notes.** Folded into this effort by the human's decision on 2026-08-27, having been found while verifying
tickets 01 and 02 and having blocked that verification. It is not what the effort was opened for,
and the spec says so where it describes the defect.

Measured on 2026-08-27: the control plane answered `POST /account/sign-in` with `200`, the shell
wrote `sync.session.established` with `expiresAt` 2026-08-30, and the held state carried
`replicaExpiresAt` 2026-08-26, fifteen hours past. `absoluteExpiresAt` was 2026-09-26. The screen
went on reading *sign in again to continue* through four consecutive sign-ins.
