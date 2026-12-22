# Rent receipts, schedule and reminders: its tickets, with what proved each

## What proved it, ticket by ticket

### 01 · feat(contract): payments cover cycles oldest first

A pure function in the contract domain lays a contract's period out as cycles and takes its payments
against them oldest first, returning each cycle's due date, amount, covered amount and state, and
which cycles each payment covers. Nothing renders it yet; every later ticket reads it.

Traces requirement 6 of [[efforts/835-the-rent-is-receipted-scheduled-and-chased/spec]], and its
criteria 5 and 6.

- [x] `scheduleContract(contract, payments, now)` in `contract/schedule.ts` returns one cycle per
      cycle of the period, due on the start date and on the first day of each following interval
      (criterion 5, pure test on a twelve-month quarterly contract).
- [x] States follow requirement 6, and both cases of criterion 6(b) pass as written.
- [x] A terminated contract yields no `late` and no `due` cycle (criterion 6(c)).
- [x] A sweep over generated contracts and payments finds the uncovered sum of `late` and `due`
      cycles equal to `getOutstandingExpectedAmount` for every non-terminated contract, to the
      domain's tolerance (criterion 6(a)).
- [x] For a payment spanning two cycles, the coverage names both (feeds criterion 9(d)).
- [x] Nothing it produces is stored: this commit makes no schema change (criterion 6(d)).

### 02 · feat(payment): a payment keeps a history

Recording, editing and deleting a single payment each write a history entry, as deleting several
already does, and a payment's record shows its history the way a contract's does.

Traces requirement 4 of [[efforts/835-the-rent-is-receipted-scheduled-and-chased/spec]], and its
criteria 4(b) and 4(c).

- [x] `useCreatePayment`, `useUpdatePayment` and `useDeletePayment` declare `records`, and their
      inverses `records(direction)`, writing `created`, `edited` and `deleted` through
      `toPaymentHistoryEntry`. Mutation tests show each appends through `api.history.append`, and
      that undoing an edit appends one.
- [x] The payment's record renders `RecordHistory concept="payment"`, newest first (component test
      on the payment record; criterion 4(b)).
- [x] Deleting one payment writes one entry (criterion 4(c)).

### 03 · feat(payment): a payment says how it was paid

A payment carries an optional method, reference and note. All three are stored, set on the form and
shown on the record; the reference is searchable; and undo carries all three.

Traces requirements 1, 2, 3 and 4 of [[efforts/835-the-rent-is-receipted-scheduled-and-chased/spec]],
and its criteria 1, 2, 3 and 4(a).

- [x] The schema and migration `0005` add the three nullable columns
      ([[efforts/835-the-rent-is-receipted-scheduled-and-chased/spec]], *Data Model*), generated
      and hand-finished per [[contexts/desktop/persistence]]; the `memory.ts` router tests pass on it.
- [x] The form offers the four methods as a toggle group with none chosen and a chosen one
      clearable, plus a reference input and a note textarea (criterion 1(a), component test).
- [x] Create and update round-trip all three through the real caller. A payment inserted without
      them reads null, opens, edits and saves, and its record says the method is not recorded
      (criteria 1(b), 1(c), 2(a), 2(b)).
- [x] `getMany` and `search` find a payment by a fragment of its reference, in both locales'
      foldings (criterion 3).
- [x] Editing the three and undoing restores them (criterion 4(a)); the edit enters history through
      ticket 02's declaration.
- [x] Labels exist in both locales; the i18n suites pass.

### 04 · feat(contract): a contract shows its schedule

The contract record has a *schedule* section after *payments*: one row per cycle with its due date,
amount, covered amount and state, read through a new `contract.schedule` procedure.

Traces requirements 5 and 6 of [[efforts/835-the-rent-is-receipted-scheduled-and-chased/spec]], and
its criteria 5 and 6.

- [x] `contract.schedule({ id })` returns ticket 01's cycles for the contract and all its payments
      (router test through the real caller: criterion 5's contract, and the first case of 6(b)).
- [x] `schedule` is a section in `contract/section.ts` after `payments`, reached by
      `?section=schedule` (section test updated).
- [x] Each row shows the due date, the amount due, the amount covered, and the state as an icon with
      an accessible name; a late row with a partial cover states the part (component test).
- [x] A terminated contract's schedule shows no late and no due row (criterion 6(c), component test).
- [x] It works in both locales and both appearances; the i18n suites pass.

### 05 · feat(desktop): the schedule prints

A print sheet in the main window prints whatever snippet it is handed and nothing else. The
contract's schedule is the first thing printed through it, with Arabic and English headings.

Traces requirements 7 and 10 of [[efforts/835-the-rent-is-receipted-scheduled-and-chased/spec]], and
its criteria 7 and 10.

- [x] `print/` exposes `print(snippet)`, which resolves on `afterprint`. The sheet is mounted in the
      layout frame outside the scrolling main
      ([[efforts/835-the-rent-is-receipted-scheduled-and-chased/spec]], *Components*, `print/`).
- [x] Under `@media print`, every frame region but the sheet is hidden. A frame test asserts each
      region carries the hidden rule, so a region added later fails it.
- [x] `core:webview:allow-print` is in `capabilities/default.json`.
- [x] A *print* act on the contract prints the schedule: every row, headings in both languages,
      Western digits (criterion 7, component test on the snippet).

### 06 · feat(payment): every payment has a receipt

A *receipt* act on every payment prints a one-page receipt in Arabic and English through the print
sheet. It is assembled by a `payment.receipt` read and a pure receipt module.

Traces requirements 8, 9 and 10 of [[efforts/835-the-rent-is-receipted-scheduled-and-chased/spec]],
and its criteria 8, 9 and 10.

- [x] The act is offered on the payment's record, its ledger card and the palette, including on a
      terminated contract's payments (criterion 8, `design/tests/acts.test.ts`).
- [x] `payment.receipt({ id })` returns every fact requirement 9 lists, the covered cycles from
      ticket 01, and what remains of the total cost after this payment (router test).
- [x] The receipt reference is built as
      [[efforts/835-the-rent-is-receipted-scheduled-and-chased/spec]], *The receipt reference*,
      describes, and two ids a millisecond and a counter apart give different references
      (criterion 9(b), `payment/tests/receipt.test.ts`).
- [x] The Arabic block carries `lang="ar" dir="rtl"` and the English block `lang="en" dir="ltr"`.
      Method and reference are omitted, labels included, where not recorded. The issuer is the
      workspace's name (criteria 9(a) and 9(c), component test).
- [x] A payment covering the second cycle and part of the third names both (criterion 9(d)).

### 07 · feat(contract): what falls due this week is on the landing screen

`due-soon` is a fourth attention rank, after *owing* and before *ending soon*. It is decided in the
contract domain from ticket 01's schedule, shown on the landing screen with the amount coming due,
and filterable wherever ranks filter.

Traces requirement 11 of [[efforts/835-the-rent-is-receipted-scheduled-and-chased/spec]], and its
criterion 11.

- [x] `CONTRACT_RANKS` holds four ranks in that order; `isMoneyRank` is the explicit set of
      `overdue` and `owing`; `getContractRank` takes the contract and its paid amount
      ([[efforts/835-the-rent-is-receipted-scheduled-and-chased/spec]], *Components*,
      `contract/rank.ts`).
- [x] Cases 11(a) to 11(d) pass in `contract/tests/rank.test.ts`, and the bounds soundness sweep
      covers four ranks.
- [x] The landing screen shows a due-soon section whose rows state the cycle's amount and due date,
      and the outstanding figure does not change because of it (dashboard router and component tests).
- [x] `rank-filter.ts` offers *due soon* in the contracts, tenant and unit lists.
- [x] Labels exist in both locales, and the Arabic label is not مستحق.

### 08 · feat(contract): a tenant is reminded on WhatsApp

A `contract.remind` act, offered on a contract in *overdue*, *owing* or *due soon* wherever contract
acts are, opens WhatsApp addressed to the tenant with the message already written in the language
the application is showing.

Traces requirement 12 of [[efforts/835-the-rent-is-receipted-scheduled-and-chased/spec]], and its
criterion 12.

- [x] `contract.reminder({ id })` returns the name, phone, units, amount and date
      ([[efforts/835-the-rent-is-receipted-scheduled-and-chased/spec]], *Components*,
      `contract/router.ts`), with a router test for each of the three ranks.
- [x] `toWhatsAppUrl` builds `https://wa.me/<number>?text=<message>` with the `+` stripped and the
      message URL-encoded, and the message names tenant, amount, date and units in Arabic and in
      English (criteria 12(a) and 12(b), `contract/tests/reminder.test.ts`).
- [x] `contract.get` returns `rank`. The act applies only to the three ranks, and is absent on a
      contract in no rank or a terminated one (criterion 12(c), acts test).
- [x] The landing row carries the act as it carries renew, and the host opens the URL through the
      opener.

### 09 · docs(desktop): the contract context names payment details and the reminder

The contract context says what a payment now records beyond its date and amount, and names the
WhatsApp reminder, so the language a reader looks up matches what the effort built. Appended by
converge, round one.

Traces requirements 1, 2 and 12 of [[efforts/835-the-rent-is-receipted-scheduled-and-chased/spec]].

- [x] *Payment* in [[contexts/desktop/contract]] names the optional method (one of four), reference
      and note, and that the reference is what a payment is searched by (criteria 1, 2 and 3).
- [x] A *Reminder* entry says what it is, the three ranks it is offered on, that it opens WhatsApp
      with the message written, and that the application sends nothing and records nothing
      (criterion 12).
- [x] `node .aep/scripts/validate.mjs` exits zero.

### 10 · feat(desktop): Windows prints and saves a PDF without the browser preview

A `print_page` command prints what the sheet holds: on Windows it writes a PDF to a chosen path
with no dialog, or opens the operating system's print dialog instead of the webview's browser-style
preview; on macOS and Linux it opens the system print panel.

Traces requirement 10 of [[efforts/835-the-rent-is-receipted-scheduled-and-chased/spec]], as
revised on 2026-09-25.

- [x] `print_page({ mode: 'pdf', path })` on Windows writes the file through `PrintToPdf`, with
      backgrounds printed and no header or footer, and answers once it is written (criterion 10(b),
      `cargo check` and a Rust test of the settings it builds).
- [x] `print_page({ mode: 'print' })` on Windows opens `ShowPrintUI` with the system dialog kind;
      on macOS and Linux either mode calls `Webview::print()` (criteria 10(b), 10(c)).
- [x] The command is registered and the capability allows it; `webview2-com` and `windows` are
      `cfg(windows)` dependencies at the lockfile's versions.
- [x] `print()` in `print/sheet.svelte.ts` takes the mode and, for `pdf`, a path, and settles on the
      command's answer (sheet test).
- [x] By hand on Windows: *save as PDF* writes the file with no dialog, and *print* shows the OS
      dialog, not the browser preview (criteria 10(b), 10(c)).
      Confirmed by the human on 2026-09-25 ("everything good"), on Windows.

### 11 · feat(desktop): printing opens the application's own preview

The print act on a contract or a payment opens a preview inside the application: the schedule or
the receipt drawn as a one-language document, an Arabic/English choice starting on the language
the application shows, and *save as PDF* and *print*.

Traces requirements 7, 9 and 10 of [[efforts/835-the-rent-is-receipted-scheduled-and-chased/spec]],
as revised on 2026-09-25, and criteria 7, 9(c) and 10.

- [x] The preview opens on the application's language, and switching the toggle redraws the page in
      the other (criterion 10(a), component test).
- [x] The printed schedule and the receipt each take one locale: an Arabic page carries no English
      and reads right to left, an English page carries no Arabic (criteria 7 and 9(c), component
      tests); every fact of requirement 9 is still on the receipt.
- [x] Each page reads as a document: the issuer at the head's start, title, number and date at its
      end, then the facts; spacing on the ladder of [[rules/frontend]] (component test on structure).
- [x] *Save as PDF* asks for a path through the save dialog, then prints with `mode: 'pdf'`; *print*
      prints with `mode: 'print'`; a refusal is one sentence (host test).
- [x] [[rules/interface]], *Print*, and [[rules/frontend]], *i18n*, say what is now true.
- [x] By hand on Windows, macOS and Linux: the preview, both languages, the PDF's Arabic shaped and
      selectable, paper light in the dark appearance, no shell on the page (criteria 10(a) to
      10(d)).
      Confirmed by the human on 2026-09-25 ("everything good") on Windows; macOS and Linux were not walked, and are the one risk carried to merge.

### 12 · feat(contract): remind tenant shows the message first

The reminder act is *remind tenant*, beside *print*, and it opens a small panel showing the
message with an Arabic/English choice (starting on the application's language) and one act, *open
WhatsApp*.

Traces requirement 12 of [[efforts/835-the-rent-is-receipted-scheduled-and-chased/spec]], as
revised on 2026-09-25, and criterion 12.

- [x] The act is labelled *remind tenant* in English and its Arabic equivalent, and sits right after
      *print* in every projection (criterion 12(c), acts test).
- [x] The panel shows the message in the application's language; switching redraws it in the other;
      *open WhatsApp* opens the address with the message in the chosen language (criteria 12(a),
      12(b), component test).
- [x] The landing row still carries the act.

### 13 · feat(desktop): the organization heads its printed pages

A receipt and a schedule are headed by the organization's name, which every member holds, instead
of the workspace's.

Traces requirement 13 of [[efforts/835-the-rent-is-receipted-scheduled-and-chased/spec]].

- [x] Both hosts take the issuer from the session's organization name, never the workspace's
      (criterion 13(a), host tests on the preview opening with it).
- [x] The preview opens on the application's language, and a refusal from the host is one sentence
      (host test, carrying ticket 11's fourth criterion).

### 14 · feat(organization): an organization keeps one mark

An organization database holds one image, a signature or a seal, sealed under the content key,
which the owner or an administrator sets, replaces or removes, and which every member's machine
reads after it pulls.

Traces requirement 13 of [[efforts/835-the-rent-is-receipted-scheduled-and-chased/spec]].

- [x] `organization_mark` is the eleventh table, created by `CREATE TABLE IF NOT EXISTS`, and an
      older replica gains it on pull (store test).
- [x] Setting, replacing and clearing the mark as the owner or an administrator round-trips the
      image sealed; as a member it is refused (criterion 13(b), Rust tests).
- [x] An image over 512 KB, or whose first bytes are not PNG, JPEG or WebP, is refused with a
      sentence (criterion 13(d), Rust tests).
- [x] A mark written through one store is read through another after a push and a pull (criterion
      13(c), Rust test over two replicas, as the store's own sync tests do).
- [x] [[contexts/desktop/organization]] names the mark and counts eleven tables.

### 15 · feat(desktop): the mark is set in settings and printed

The organization section of settings shows the mark and, for the owner and administrators, lets
them choose an image or remove it; every receipt and schedule prints it at the foot.

Traces requirement 13 of [[efforts/835-the-rent-is-receipted-scheduled-and-chased/spec]].

- [x] The owner or an administrator sees *choose image* and *remove*; a member sees the image and
      no control (criterion 13(b), component test).
- [x] A refused image is answered with the host's sentence (criterion 13(d), component test).
- [x] With a mark, the receipt and the schedule draw it at the foot; with none, the foot is empty
      (criterion 13(e), component tests).
- [x] Labels in both locales; the i18n suites pass.
- [x] By hand: a mark chosen on one machine prints on a receipt from another member's machine
      (criterion 13(c)).
      Confirmed by the human on 2026-09-25 ("everything good"); the second-replica read is also pinned by `mark::tests`.

### 16 · fix(design): a record card is tinted under the pointer, not lifted

A record card in any list answers the pointer, keyboard focus and a press with a muted fill, and
no longer lifts or deepens its shadow.

Traces requirement 14 of [[efforts/835-the-rent-is-receipted-scheduled-and-chased/spec]].

- [x] `recordCard` carries no transform and no hover shadow, and tints on hover, focus and press
      (criterion 14; `packages/design` tests, including the reduced-motion sweep, pass 158 and 28
      files; the desktop's 61 component files pass).
- [x] [[rules/frontend]] no longer names a lifted card among what floats (`shadow-overlay`).

### 17 · feat(contract): the reminder names the contract

The WhatsApp reminder names the contract by its number, or the tenant's contract where it has
none, instead of listing the units, so one message fits every contract.

Traces requirement 12 of [[efforts/835-the-rent-is-receipted-scheduled-and-chased/spec]], as
revised on 2026-09-25, and criterion 12(b).

- [x] `contract.reminder` answers the contract's number and no unit names (criterion 12(b),
      `contract/tests/router.test.ts`, the three rank tests, pass).
- [x] In both languages the message names the tenant, the amount, the date and the contract, and a
      contract with no number is *your contract* (criterion 12(b), `contract/tests/reminder.test.ts`;
      node run of the reminder, router and i18n suites: pass 159, fail 0).
- [x] The panel shows and sends that message (`contract/tests/reminder.svelte.test.ts`, 5 passed).

### 18 · fix(desktop): the preview closes before the page prints

Saving a page as a PDF or printing it closes the preview once, cleanly: the panel is closed and
gone before the page is laid out for paper, so it no longer opens and closes again with every
print pass.

Traces requirement 10 of [[efforts/835-the-rent-is-receipted-scheduled-and-chased/spec]], as
revised on 2026-09-25, criterion 10(a): the preview is the application's own, and it closes as one.

- [x] `sendPage` clears the screen once nothing can be cancelled and before anything prints, and
      not where the save dialog was walked away from (`print/tests/sheet.svelte.test.ts`, 16 passed
      with the host test).
- [x] Both hosts close their preview and wait for it to finish animating out
      (`surfacesSettled`) as that step.
- [x] By hand: *save as PDF* and *print* close the preview once, with no flicker.
      Confirmed by the human on 2026-09-25 ("everything good"), on Windows.

### 19 · fix(desktop): Windows prints from a window of its own

On Windows the application never changes on screen while a page prints or saves: the page is drawn
in a print window behind the application and printed from there, so the window the reader is
looking at does not turn light or show the page alone for a moment.

Traces requirement 10 of [[efforts/835-the-rent-is-receipted-scheduled-and-chased/spec]], as
revised on 2026-09-25, criteria 10(b) to 10(d).

- [x] On Windows `print()` hands the host the page whole (stylesheets, the sheet, its language and
      direction), and paper is done when the host answers (`print/tests/sheet.svelte.test.ts`,
      15 passed).
- [x] `print_page` with a page draws it in a print window made from `static/print.html`, behind the
      application, prints or writes the PDF from it, and closes it; without one it prints the main
      window as before (`cargo check` and `clippy` clean; Rust suite passes).
- [x] By hand on Windows: saving a PDF and printing leave the application as it is, with no light
      flash, and the print dialog opens over it.
      Confirmed by the human on 2026-09-25 ("everything good"), on Windows.

## Constraints and notes of each ticket

### 01 · feat(contract): payments cover cycles oldest first

**Constraints.**

- The shape and the sort order are [[efforts/835-the-rent-is-receipted-scheduled-and-chased/spec]],
  *Components*, `contract/schedule.ts`: payments by date, then by id (UUIDv7 is recording order).
- `EPSILON` and `ContractLike` are exported from `contract.ts` rather than restated.
- Whole UTC days, through `toUtcDay`.

**Notes.** [[contexts/desktop/contract]] gains *Schedule* and *Allocation* in its language in this commit.

### 02 · feat(payment): a payment keeps a history

**Constraints.**

- The history table and its reads do not change ([[rules/data]], *Undo* and *Mutation declaration*).

### 03 · feat(payment): a payment says how it was paid

**Constraints.**

- The columns are not added to `ASCII_ONLY_COLUMNS`.
- `workspace/router.ts`'s transfer keeps picking `{ date, amount }`
  ([[efforts/835-the-rent-is-receipted-scheduled-and-chased/spec]], *Integration*).
- A changeset notes schema version 5 and what an older build does with it (plan, *Migration*).

### 04 · feat(contract): a contract shows its schedule

**Constraints.**

- [[rules/interface]], *Record surface*, *Switching sections*, *Status presentation*.
- The pane reads the procedure and never allocates over rows it loaded ([[rules/data]]).

### 05 · feat(desktop): the schedule prints

**Constraints.**

- No second window and no iframe (plan, *Printing: the approaches weighed*).
- Light tokens on paper, whatever the appearance.
- The act follows [[rules/interface]], *Record card actions*: it asks the host and never opens
  anything itself.

**Revised.** The hand check of criterion 10 left this ticket on 2026-09-25, when the human revised requirement
10 after trying the first build: printing now goes through the application's own preview, and the
check is ticket 11's and ticket 10's.

### 06 · feat(payment): every payment has a receipt

**Constraints.**

- No offer in the success toast (spec, *Out of Scope*).
- A receipt is not a tax invoice and says nothing that reads as one.

**Revised.** The hand check of criterion 10 left this ticket on 2026-09-25, when the human revised requirement
10 after trying the first build: printing now goes through the application's own preview, and the
check is ticket 11's and ticket 10's.

### 07 · feat(contract): what falls due this week is on the landing screen

**Constraints.**

- [[rules/interface]], *Attention rank*, gains *due soon* in this commit, and
  [[contexts/desktop/contract]] gains the word.
- The dashboard never derives a rank.

### 08 · feat(contract): a tenant is reminded on WhatsApp

**Constraints.**

- The application sends nothing and records nothing about a reminder.
- The phone is a machine string, shown with `dir="ltr"` wherever it appears ([[rules/frontend]],
  *i18n*).

### 10 · feat(desktop): Windows prints and saves a PDF without the browser preview

**Constraints.**

- A flag: dependencies moved.

### 14 · feat(organization): an organization keeps one mark

**Constraints.**

- The data at rest changes: one new table in every organization database. Decided by the human on
  2026-09-25.
