---
status: implemented
title: Rent receipts, schedule and reminders
---

# Outcome

Collecting rent is done inside the application, from recording the payment to handing over the
receipt to chasing the next one:

- a payment says how it was paid, with a reference and a note;
- every payment produces a receipt the landlord can print or save and hand to the tenant, in
  Arabic and English;
- every contract shows its schedule, cycle by cycle, and the schedule can be printed;
- what falls due in the coming week is on the landing screen, and the tenant can be reminded on
  WhatsApp in one act, with the message already written.

## Scope

The payment record and its form, the contract record, the landing screen, and a new printed
surface for a receipt and a schedule, in `apps/desktop/src`. One schema change: three optional
columns on `payment`, with their migration. The rank vocabulary gains one rank. The interface rule
on notifying ([[rules/interface]], *Notifying is these two and nothing else*) is kept, not revised.

## Requirements

### Payment details

1. **A payment records how it was paid**: one of cash, bank transfer, cheque, or Ejar (paid
   through the Ejar platform's SADAD bill). Optional. A payment recorded before this effort, or
   recorded without it, reads as *not recorded* rather than as any one method.
2. **A payment carries a reference and a note.** The reference is a short line (a transfer, cheque
   or SADAD number); the note is free text. Both optional, both set on the payment form, both
   shown on the payment's record.
3. **The reference is searchable.** Typing a payment's reference into the payments search finds it.
4. **A payment keeps a history, and the new fields are part of it.** Recording, editing and
   deleting a single payment each write an entry, as deleting several already does
   (`useDeleteManyPayments` is the only payment write that records one today), and a payment's
   record shows its history as a contract's does. An edit to the new fields is undone by undo,
   exactly as an edit to the date or amount is ([[rules/data]], *Undo*).

   *Decided by the human on 2026-09-25, at the plan:* the draft said an edit is "recorded in
   history, exactly as an edit to the date or amount is"; reading the code showed neither is, and
   the human chose to record payment history rather than drop the clause.

### Schedule

5. **A contract's record shows its schedule**: one row per cycle across the whole period, each
   with its due date, the amount due for it, the amount covered, and its state.
6. **Payments cover cycles oldest first.** Every payment against the contract, taken in date
   order, fills the earliest cycle not yet covered before the next. A cycle is:
   - **paid** when it is covered in full;
   - **late** when its due date is before today and it is not covered in full, stating the part
     covered where there is one;
   - **due** when its due date is today and it is not covered in full;
   - **partly paid** when its due date is after today and part of it is covered;
   - **upcoming** when its due date is after today and nothing covers it.

   A terminated contract's schedule shows no cycle as late or due: termination makes the debt a
   closed matter ([[contexts/desktop/contract]], *Owing*).
7. **The schedule can be printed**, carrying the contract, its tenant, its units, and every row,
   in Arabic or in English, as the person printing chooses (requirement 10).

### Receipt

8. **Every payment has a receipt**, reached wherever a payment's acts are offered: its record,
   its card in a contract's ledger, and the palette.

   *Decided by the human on 2026-09-25, at the plan:* the draft also offered it in the confirmation
   after recording; that confirmation carries one offer, undo, and the human chose to keep it so.
9. **A receipt states**, on one page, in Arabic or in English as the person printing chooses
   (requirement 10):
   - that it is a receipt (سند قبض), and a reference that identifies this payment and no other;
   - who issued it: the organization the workspace belongs to, by its name (requirement 13);
   - the date received and the amount, in riyals;
   - who paid: the tenant's name and national identity number;
   - how it was paid, and its reference, where recorded;
   - what it was for: the contract (with its Ejar number where recorded), its units and their
     complex, and the cycles this payment covers, by the order of requirement 6;
   - what remains of the contract's total cost after this payment, counting the payments the
     allocation takes before it and this one.
10. **A receipt or a schedule is shown first inside the application, then printed or saved as a
    PDF.** The print act opens a preview in the application's own surface: the page as it will be
    on paper, a choice of Arabic or English (starting on the language the application shows), and
    two acts, *save as PDF* and *print*. The page is in the chosen language alone, and it looks
    like a document: who issued it at the head, then what it states, set out for paper.
    - *Save as PDF* asks where to save and writes the file without a print dialog on Windows. On
      macOS and Linux it opens the operating system's print panel, whose PDF option (*Save as
      PDF*, *Print to File*) saves one: that panel is already the system's own, and writing the
      file silently there needs native code this effort cannot compile or check off a Mac.
    - *Print* opens the operating system's own print dialog, never the webview's browser-style
      print preview (the one Windows showed).
    The page is the receipt or the schedule alone, never the application around it
    ([[efforts/835-the-rent-is-receipted-scheduled-and-chased/evidence/research/printing-a-page-from-the-webview]]).

    *Revised by the human on 2026-09-25, after trying the first build:* the two-language page was
    cluttered and plain, and the system's print preview did not feel part of the application; each
    page is now in one chosen language, and the preview is the application's own.

### The organization on its pages

13. **A printed page carries the organization, and its mark.** A receipt and a schedule are headed
    by the organization's name, not the workspace's, and an organization may keep one image, a
    signature or a seal, that is printed at the foot of every receipt and schedule it issues.
    - The mark is set, replaced and removed in the organization's settings, by its owner or an
      administrator; a member sees it and cannot change it.
    - It is one image (PNG, JPEG or WebP, up to 512 KB), kept in the organization's own database
      sealed like its name, so every member's machine has it once it has pulled, offline included.
    - A page with no mark set simply has none; nothing asks for one at print time.

    *Added by the human on 2026-09-25, after trying the first build:* the workspace's name was the
    wrong issuer, and a printed receipt needs the landlord's signature or seal to be handed over.

### A record in a list, under the pointer

14. **A record card says it is the one under the pointer with a tint, and does not move.** A card
    in any list takes a muted fill under the pointer and under keyboard focus, and a deeper one
    while pressed; it no longer lifts. *Asked by the human on 2026-09-25, while trying the build:
    the lift threw the row off under the pointer.*

### Reminders

11. **The landing screen shows what falls due in the next seven days**: a contract whose next
    cycle's due date is within the next seven days and which that cycle is not already covered
    in full. It is a rank, *due soon*, read after *owing* and before *ending soon*, and a contract
    in a money rank stays in that rank, as a contract is in one rank only today.
12. **A tenant can be reminded on WhatsApp**, on a contract in *overdue*, *owing* or *due soon*,
    wherever a contract's acts are offered: the landing screen, the contract's record, the
    contracts directory, and the palette ([[rules/interface]], *Record card actions*: an act
    offered on one of them is offered on all). The act is named *remind tenant* and sits beside
    the other act that hands something to the tenant, *print*. It shows the message first, with a
    choice of Arabic or English (starting on the language the application shows), and opens
    WhatsApp addressed to the tenant's phone with that message written: it names the tenant, the
    amount, the date it is or was due, and the contract by its number (*your contract* where it has
    none). The landlord reads it and sends it; the application sends nothing.

    *Revised by the human on 2026-09-25, after trying the first build:* the message's language is
    chosen each time, and the act's name was too long. *And again the same day:* the message names
    the contract rather than listing its units, so it fits every contract.

# Context

The application records that rent arrived and works out what is owed, and stops there. The daily
work of collecting rent happens outside it.

- **A payment is a date and an amount** (`payment` in `platform/database/schema.ts`). How it was
  paid, the transfer or cheque number, and anything said about it have nowhere to go, so a payment
  cannot be matched against a bank statement or told apart from another of the same amount on the
  same day.
- **Nothing is handed to the tenant.** A landlord who receives rent owes the payer a receipt
  (سند قبض), and the application has no way to produce one; it is written by hand or in another
  program, from figures copied out of this one.
- **A contract's debt is one number.** The contract record states what is outstanding
  ([[contexts/desktop/contract]], *Outstanding*) but not which cycles it is made of: which were
  paid, which were paid in part, which are late, which come next. The cycle arithmetic exists
  (`countExpectedPayments` in `contract/contract.ts` counts a cycle as due on its first day) and
  is never shown cycle by cycle, and a tenant asking "what do I still owe, and for when?" gets an
  answer the landlord has to work out on paper.
- **The application waits to be asked.** The landing screen ranks what is already overdue, owing,
  or ending soon (`CONTRACT_RANKS` in `contract/rank.ts`). A cycle falling due in three days is on
  none of them until the day it is due, and chasing it means leaving the application to write a
  message by hand to a number copied from the tenant's record.

The cost: every collection is finished in some other program, the figures in that program drift
from the ones here, and the landlord does the arithmetic the application already knows.

*Deferred before, not declined.* [[efforts/work-the-surfaces-cannot-do/spec]] put desktop
reminders, notes and printing out of scope because the schema held no free-text column and a
server and browser client were expected to change their meaning. No server is coming: the
organization lives on the customer's own Turso account and everything runs in the desktop
application ([[contexts/desktop/organization]]). The premise of the deferral is gone, and this
effort adds the columns it was waiting for.

## Assumptions

- **The issuer named on a receipt is the organization**, by its name, which every member holds
  (requirement 13, revised by the human on 2026-09-25; it was the workspace's name).
- **Seven days is the right window for *due soon*,** fixed rather than a setting. *Ending soon*
  has a setting because notice periods vary by contract; rent reminders do not.
- **A payment is taken in date order for allocation, and payments on the same day by the order
  they were recorded.**
- **`wa.me` opens the WhatsApp desktop application where it is installed and WhatsApp Web where it
  is not**, through the opener plugin the application already carries.

# Constraints

- **No system notification.** [[rules/interface]] settles that the application notifies through a
  toast or a callout and nothing else (effort 832, requirement 12). The digest is the landing
  screen, which is what the application opens on. Revising the rule would be a separate decision.
- **The status model is not reopened.** Allocation (requirement 6) is a reading of payments
  against cycles for display. It changes no contract status, no outstanding figure, no rank
  outside *due soon*, and no refusal; a schedule that disagreed with the outstanding figure would
  be a second answer to the question [[contexts/desktop/contract]] already answers.
- **Whole days, UTC**, as every date in the contract domain is. A cycle's due date and "today" are
  UTC days.
- **Western digits in both locales**, as effort 832 decided; that includes the receipt and the
  schedule.
- **Offline first.** The schedule, the receipt and the printed pages work with no network. Only
  opening WhatsApp needs one, and it is the landlord's WhatsApp that does.
- **A migration reaches a workspace through the Rust wire runner**, generated from the schema and
  hand-finished ([[contexts/desktop/persistence]]). The three columns are nullable, so no row
  written before them needs a value.
- **The new text columns can hold Arabic.** They are not ASCII-only and are not added to
  `ASCII_ONLY_COLUMNS`.
- **The new acts follow workspace permissions.** Setting the new fields is part of recording or
  editing a payment and needs what that needs; reading a receipt or a schedule needs only what
  reading the payment or contract needs.

# Checks

## What the spec asked for

1. (a) The payment form offers the four methods and leaves none chosen by default. (b) A payment
   saved with a method shows it on its record. (c) A payment written before the migration opens,
   edits and saves, and its record says the method is not recorded.
2. (a) A reference and a note saved on the form are shown on the payment's record and survive a
   restart. (b) A payment saved with neither shows neither, and no empty label stands in for them.
3. A payment whose reference is `SADAD-7731` is found by searching `7731` in the payments search,
   in both locales.
4. (a) Editing a payment's method, reference or note and pressing undo restores the old values.
   (b) Recording a payment, editing it, and undoing the edit each add an entry, and the payment's
   record lists them, newest first. (c) Deleting a single payment writes an entry, as deleting
   several does.
5. A twelve-month contract on a quarterly interval shows four rows, due on the start date and on
   the first day of each following quarter, each due the contract's cost.
6. (a) On any contract that is not terminated, the sum of what is not covered across every late
   and due cycle equals the contract's outstanding as the record already states it. (b) A contract
   of four quarterly cycles, each 3,000, with payments of 3,000 and 1,000 and today inside the
   second cycle, shows paid, late with 1,000 covered, upcoming, upcoming; with today before the
   second cycle's due date it shows paid, partly paid, upcoming, upcoming. (c) A terminated
   contract shows no late and no due row. (d) The allocation is computed on read and nothing it
   produces is stored.
7. Printing the schedule from a contract's record produces a page carrying every row of
   criterion 5's contract, entirely in the language chosen, in both appearances of the
   application.
8. The receipt act is offered on every payment's record, on its ledger card, and in the palette,
   and is not refused on a terminated contract's payments (a receipt changes nothing).
9. (a) A receipt carries every item of requirement 9, and omits method and reference, not their
   labels only, where they are not recorded. (b) Two different payments never produce the same
   receipt reference. (c) A page chosen in Arabic reads right to left throughout and carries no
   English; a page chosen in English reads left to right and carries no Arabic. (d) A payment covering the second cycle and part of the third names both.
10. (a) The print act opens the preview inside the application, on the language the application
    shows, and switching the language redraws the page. (b) On Windows, *save as PDF* writes the
    file chosen without any print dialog; on macOS and Linux it opens the system print panel. The
    PDF's Arabic is shaped, reads right to left, and is selectable. (c) *Print* opens the
    operating system's print dialog on Windows, macOS and Linux, not the webview's print preview.
    (d) The page carries no sidebar, titlebar, header, footer, or address of the application's own.
11. (a) A contract whose next cycle is due in three days and is not covered is under *due soon*.
    (b) The same contract with that cycle prepaid is not. (c) A contract that owes today and has a
    cycle due in three days is under *owing* only. (d) Nothing is under *due soon* for a cycle due
    in eight days.
12. (a) The act opens `https://wa.me/<number>?text=<message>`, where the number is the tenant's
    phone without its `+`, and the message is URL-encoded. (b) The message names the tenant, the
    amount, the date and the contract's number, or *your contract* where it has none, in the
    language chosen, which starts on the language the
    application shows. (c) The act is not offered on a contract in no rank or on a terminated
    one.
13. (a) A receipt and a schedule name the organization at their head, and never the workspace.
    (b) The owner or an administrator can set, replace and remove the mark in the organization's
    settings; a member is shown it and offered no way to change it, and a write from a member is
    refused. (c) A mark set on one machine appears on the pages printed by another member's machine
    after it pulls. (d) An image over 512 KB, or not PNG, JPEG or WebP, is refused with a sentence
    saying why. (e) With a mark set, it is printed at the foot of every receipt and schedule; with
    none, the foot is empty.

14. A record card under the pointer, focused from the keyboard, or pressed changes its fill and
    nothing else: no transform, no change of shadow.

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

# Out of scope

- **System notifications, and anything running while the application is closed.** See
  *Constraints*.
- **Sending a message.** No WhatsApp Business API, SMS or email; the application opens WhatsApp
  and the landlord sends. Whether a reminder was sent is not recorded.
- **Sequential receipt numbers.** A gap-free sequence cannot be issued safely by several machines
  recording offline against replicas; the receipt reference identifies the payment instead.
- **A tax invoice.** A receipt is not a ZATCA e-invoice, carries no VAT, and says nothing that
  claims to be one.
- **The amount in words** (تفقيط) and **Hijri dates** on the receipt. The ledger pins the Gregorian
  calendar (`PAYMENT_LEDGER_MONTH_FORMAT`), and a second calendar is its own decision.
- **Choosing which cycle a payment pays.** Allocation is always oldest first.
- **Late fees, grace periods, and partial-cycle proration.**
- **A logo or letterhead** on the receipt, and printing several receipts at once. The
  organization's one mark, a signature or a seal at the foot (requirement 13), is the exception.
- **Freezing a receipt.** A receipt is produced from the payment as it stands; editing the payment
  and printing again gives the edited receipt.
- **Attachments** (a scan of the cheque or the transfer).
- **Offering the receipt in the confirmation after recording.** It carries undo alone
  ([[rules/interface]], *Undo*).
- **A contract's history listing its payments' entries.** A payment's entries are read on the
  payment's record; a deleted payment's entries are recorded and have no record to be read on,
  as is already true of a bulk deletion.
- **Writing a PDF without the print dialog on macOS and Linux.** On Windows WebView2 writes one
  (requirement 10, revised); on macOS it needs native code this repository cannot compile off a
  Mac, and on Linux it is not dependable (WebKit bug 212814), so there the print panel's PDF
  option saves it.
- **A PDF produced in JavaScript.** No library found shapes Arabic (pdf-lib, jsPDF, pdfmake), so a
  receipt built that way would be unreadable in the language it is for.

# Decisions

## Risks

- **Float dust in the allocation.** Amounts are floats; a cycle covered to within a halala must
  read as paid, or criterion 6(a) fails on rounding. The contract domain already tolerates this
  with `EPSILON`, and the allocation has to use the same tolerance.
- **A receipt reference taken from a short prefix of the payment id could collide** as a
  workspace grows. Criterion 9(b) is what catches it.
- **Arabic on a printed page.** If the print path does not shape Arabic, or reverses mixed
  Arabic and digits, the receipt is unreadable to the person it is for. Criterion 10 is judged on
  a printed or saved page, not on the screen.
- **The research is read from source, not run.** macOS's refusal without the print permission,
  WebView2 applying print styles, and two reported print bugs on macOS 26 are unconfirmed on a
  machine. The first build of a printed page is where they show, and criterion 10 is walked on
  each platform before the effort closes.
- **WebView2 may print its own header and footer** carrying `https://tauri.localhost/` unless
  they are switched off in the dialog; criterion 10(c) catches it.

## Architecture

Four pieces, each placed where the repository already keeps its kind of thing. Paths are under
`apps/desktop/src/lib/` unless they say otherwise.

1. **The allocation is one pure function in the contract domain** (`contract/schedule.ts`). It takes
   a contract and its payments and returns the cycles, each with its due date, amount, covered
   amount and state, plus which cycles each payment covers. The schedule, the receipt, the
   due-soon rank and the reminder all read it; none of them allocates for itself. It is computed on
   read and never stored ([[rules/data]], *Derived state*; spec *Constraints*).
2. **The rank gains `due-soon`, decided in `contract/rank.ts` like the other three**, from the
   contract's own fields. It is **not a money rank**: `isMoneyRank` answers "does it owe today",
   and a due-soon contract does not. So the landing screen's outstanding total (which sums money
   ranks, `dashboard/component/landing.svelte:52`) is untouched, and a due-soon row shows the
   amount of the cycle coming due instead of a debt.
3. **Printing is a print sheet in the main window.** A module `print/` owns one sheet mounted in the
   layout frame, hidden on screen, and the only thing visible under `@media print`. Printing
   something means handing the sheet a snippet, waiting for it and its fonts to render, calling
   `window.print()`, and clearing the sheet on `afterprint`. The receipt and the schedule are
   snippets it prints. See the alternatives below.
4. **The reminder is a contract act** (`contract.remind`), declared once in `contract/acts.ts` like
   every other act ([[rules/interface]], *Record card actions*), run by the contract host, which
   reads one procedure for the message's facts and opens `wa.me` through the opener.

### Printing: the approaches weighed

| | Advantages | Disadvantages | Risks | Maintenance |
| --- | --- | --- | --- | --- |
| **A. Print sheet in the main window** (chosen) | One window, one capability line (`core:webview:allow-print`); no second startup; the sheet reuses the query cache, the loaded locales and the font already in the page | Every print goes through `@media print` rules that must hide the whole shell; the page is what the dialog previews, so there is no on-screen preview of our own | A shell element that escapes the hide rule prints; caught by a component test that renders the frame with a sheet and asserts every other region carries the hidden rule | One module; anything printed later is a new snippet |
| B. A second window on a print route | The printed document is only the receipt, no hide rules | The root layout runs startup, the sync manager, the close handler and deep links for every window (`routes/+layout.svelte`), so a second window is a second app instance against the same replica unless a new `shell` mode strips all of that; needs window-creation permissions and a second capability label | A second sync manager on one replica; startup gates re-run | Two window lifecycles to keep in step |
| C. A print route inside the shell, with a preview and a print button | An on-screen preview before the dialog | Still needs A's hide rules to keep the shell off paper, plus a route per printable; one more page in the trail | Same as A | A plus routes |

**A is chosen, by the human on 2026-09-25,** because B's cost is a second application instance and C is A with an extra page.
The system dialog already previews on all three platforms (the research's F1.1, F1.4, F3.1).
Iframe printing is out: it does nothing on macOS (F1.6).

### Revised 2026-09-25: the preview is the application's own

The human tried the first build and found the two-language page cluttered and plain, and the
system's print preview foreign to the application (spec, requirements 7, 9, 10 and 12, revised).
A stays: one print sheet in the main window is still what paper sees. What changes is the way in
and the page.

- **A preview panel before anything prints** (`print/component/preview.svelte`), the application's
  own surface: a centred panel whose header carries the title and an Arabic/English toggle group
  (two options, [[rules/interface]], toggle group), whose body shows the page as paper (white, A4
  proportion, scaled to fit), and whose footer holds *save as PDF* and *print*. It opens on the
  language the application shows. The page is the same snippet the sheet prints, drawn with the
  chosen locale, so what is previewed is what prints.
- **Pages in one language, drawn as documents.** `printed-schedule.svelte` and `receipt.svelte`
  take a `locale` and read that locale's strings through `i18nObject(locale)`: a head with the
  issuer (the workspace's name) at the start and the document's title, number and date at the end,
  a rule, then the facts, then the table or the amount set apart. `lang` and `dir` are the chosen
  locale's on the page's root.
- **A `print_page` command** (`tauri/src/print.rs`), `{ mode: 'print' | 'pdf', path? }`, run after
  the sheet has drawn:
  - Windows: `pdf` calls `ICoreWebView2_7::PrintToPdf` with backgrounds on and the header and
    footer off, and settles when the file is written; `print` calls
    `ICoreWebView2_16::ShowPrintUI(COREWEBVIEW2_PRINT_DIALOG_KIND_SYSTEM)`, the OS dialog rather
    than the browser preview. Reached through `Webview::with_webview`, the controller and a cast
    (research F3.1), with `webview2-com` and `windows` as `cfg(windows)` dependencies at the
    versions the lockfile already holds (0.38.2, 0.61.3).
  - macOS and Linux: both modes call Tauri's `Webview::print()`, the system panel, whose PDF
    option saves the file. Silent PDF there is out (F3.2 would be uncompiled here, F3.3 is
    unreliable).
  The web side asks for the path through the existing save dialog (`platform/tauri.ts`) before
  `pdf`, and `print()` in `print/sheet.svelte.ts` settles on the command's answer for `pdf` and on
  `afterprint` (or the command's answer) for `print`.
- **The reminder shows its message first** (`contract/component/reminder-preview.svelte`), a light
  panel with the same toggle and one act, *open WhatsApp*. The act is labelled *remind tenant* and
  moves beside *print* in the contract's acts, both being what is handed to the tenant.

### Corrected 2026-09-25: on Windows the page prints from a window of its own

The human saw the application turn light for a moment whenever a page was saved or printed, and
the preview open and close again with it. Printing lays the printing window out for paper, and
the main window printing itself showed that layout on screen: light, the page alone, and every
surface put back after, its entry animation replayed. A, one sheet in the main window, stays the
way a page is drawn and previewed; on Windows it is no longer the window that prints.

- `print()` hands the host the page whole (`PrintedPage`: every stylesheet of the document, the
  sheet's markup, its language and direction), and `print_page` draws it in a print window made
  for the job (`static/print.html`, plain HTML, so nothing of the application starts there and it
  holds no capability), then prints or writes the PDF from that window and closes it.
- The window stands exactly behind the application, below every other window, with no frame,
  focus or taskbar entry: the system print dialog opens over the window that asked, so it has to
  be where the reader is, and a webview never shown may lay nothing out. The host polls the page's
  two flags (drawn and fonts ready; `afterprint`) through `ExecuteScript`.
- B, weighed and rejected above, was a second window running the application's own route; this is
  a window running nothing but the page, which is what made B expensive.
- macOS and Linux keep the system panel over the main window; the flash there is unknown and is
  one of the hand checks.

### Added 2026-09-25: the organization and its mark on the page

Requirement 13, from the human's second look.

- **The issuer is the organization's name**, which every signed-in member already holds: the
  session opens `organization.name_sealed` with the content key (`SessionFacts.organization_name`),
  read on the web side as `useFetchOrganizationState().data.session.organizationName`, offline
  included. Both hosts take it from there instead of the workspace's name.
- **The mark lives in the organization database**, one row of a new table, `mark` (see the
  correction below), the eleventh `CREATE TABLE IF NOT EXISTS` in `organization/store.rs`. An
  older replica gains it through `complete_schema` on its next pull, as every table added since the
  first has. The image is sealed under the content key (`seal_content`, as a workspace's name is),
  so a member's machine reads it after its pull.
- **Who may write it is read off the verified row's role**, owner or administrator, and not through
  a new permission bit: a bit would change the package's masks and every signed row that carries
  one, for an act the two roles already share.
- *Corrected 2026-09-25 at review:* **the row is signed**, under the setter's administrator
  certificate (`authority::MarkAuthority`), and read only where it verifies. Review found that a
  member holds the database's credential and the content key, so an unsigned row could be written
  around the gate and printed as the organization's signature. The table is `mark`, with
  `certificate_id` and `signature`; the unsigned `organization_mark` an earlier build of this
  effort created stays on any replica that ran it, and nothing reads it.
- **Commands** in `organization/mark.rs` and `organization/command.rs`: `organization_mark_get`
  answers `{ mediaType, data }` (base64) or nothing; `organization_mark_set { path }` reads the file
  the open dialog chose, refuses anything over 512 KB or not PNG, JPEG or WebP by its first bytes,
  seals and writes it, and pushes; `organization_mark_clear` removes it and pushes.
- **Web**: `organization/mark` query and mutations; a *mark* field in the organization section of
  settings (the image shown, *choose image*, *remove*), for the owner and administrators, and the
  image alone for a member; the pages draw it at the foot, end-aligned, at a fixed height.

### Where the receipt is offered after recording

The draft spec offered it in the success toast beside undo. The toast carries one offer
(`design/mutation.ts:239-276`; [[rules/interface]], *Undo*), so this was put to the human as two
approaches: a second toast action, amending the rule, or no offer, the new ledger card's receipt act
being one click away. **The human chose no offer** (2026-09-25); the spec's requirement 8 is
corrected, and `design/mutation.ts` does not change.

## Components

**`platform/database/schema.ts`**: `payment` gains `method` (`text` enum `cash | bank-transfer |
cheque | ejar`, nullable), `reference` (`text`, nullable), `note` (`text`, nullable), and
`PaymentSchema` gains the three as `.nullish()`. Not added to `ASCII_ONLY_COLUMNS`.

**`payment/router.ts`**: `serializePayment` returns the three; `update`'s input pick and its `.set`
list them (today they list only `date` and `amount`, `router.ts:314-357`, so without this undo would
drop them); `PAYMENT_SEARCH_COLUMNS` gains `payment.reference`. New read `receipt({ id })`: the
payment, its tenant (name, national identity), its contract (govId, cost, interval, period), its
units with their complex names, and from `schedule.ts` the cycles this payment covers and what
remains of the contract's total cost after it.

**`payment/component/form.svelte`**: the method as a toggle group of four ([[rules/interface]],
toggle group for two to four options; `design/tests/few-options.test.ts` refuses a select), with
none chosen and a chosen one clearable; the reference as an input; the note as the `textarea`
primitive, the first in an application form. **`details.svelte`** shows the three in its
specification, omitting what is not recorded except the method, which says *not recorded*.

**Payment history**: `useCreatePayment`, `useUpdatePayment` and `useDeletePayment`
(`payment/query.ts:190-295`) declare `records`, and their inverses `records(direction)`, as
`useUpdateContract` does (`contract/query.ts:287-309`), each through `toPaymentHistoryEntry`
(`payment/query.ts:57-65`) with `created`, `edited` and `deleted`. `payment/component/details.svelte`
renders `RecordHistory concept="payment"` as `contract/component/details.svelte:125` does. The
history table and its reads do not change.

**`payment/acts.ts`**: a `receipt` act, primary group, applying to every payment, run through the
payment host, which reads `receipt` and prints the receipt snippet. It projects onto the ledger card,
the record page and the palette, as every act does.

**`payment/component/receipt.svelte`**: the receipt, two blocks on one page, each with its own
`lang` and `dir`, strings from `i18nObject('ar')` and `i18nObject('en')` side by side (both locales
are loaded at startup, `layout/startup.ts:493-497`), money and dates through `platform/locale.ts`
with the locale passed in. The Arabic block sets `lang="ar"` on itself so the Arabic line height in
`tokens.css` applies there. **`payment/receipt.ts`**: the receipt reference (below) and the shape
the component renders, pure and tested.

**`contract/schedule.ts`**: `scheduleContract(contract, payments, now)` →
`{ cycles: ScheduleCycle[], coverage: Map<paymentId, cycleIndex[]> }`. Cycle count from
`getContractCycleCountForPeriod`, falling back to `countExpectedPayments(contract, end)` as
`getContractTotalCost` does; due dates from `getContractCycleStartDate`; payments sorted by date
then id (UUIDv7, so id order is recording order: `platform/database/identity.ts:47`); covered
compared with the domain's `EPSILON`, which this exports. A cycle is due today exactly when
`countExpectedPayments` first counts it, so the schedule and the outstanding figure agree by
construction.

**`contract/router.ts`**: new read `schedule({ id })` loading the contract and all its payments.
New read `reminder({ id })` returning the tenant's name and phone, the unit names, and the amount
and date the message states: for `overdue` and `owing`, the uncovered total of late and due cycles
and the earliest of their due dates; for `due-soon`, the next cycle's uncovered amount and due date.
`contract.get` gains `rank`, so the record page's acts can gate on it as directory rows already do.

**`contract/rank.ts`**: `CONTRACT_RANKS = ['overdue', 'owing', 'due-soon', 'ending-soon']`.
`getContractRank` takes the contract object rather than four positional fields (it needs start,
interval, cost and paid amount now), and files a contract under `due-soon` when it has no rank from
money and `scheduleContract` finds its next cycle due within seven days and not covered.
`isMoneyRank` becomes an explicit set (`overdue`, `owing`) instead of "not ending soon", which would
make `due-soon` a money rank silently. `getContractRankBounds` gains a `due-soon` branch: excludes
terminated, requires an unpaid balance, `endFrom: today` (a superset; the TS pass decides).
`compareContractsByRank` orders due-soon by due date, then name.

**Every place that enumerates ranks** (found exhaustive by the type checker where it is a `Record`):
`rank-filter.ts` (`toRankKey` gains `dueSoon`), `dashboard/component/section.svelte` (glyph, label,
the row's amount), `contract/router.ts` bounds and filter, i18n `contracts.ranks.dueSoon` in both
locales (the Arabic must not be مستحق, which `owing` already is), and the rank tests.

**`contract/acts.ts`**: `contract.remind`, primary group, `appliesTo` a contract whose `rank` is
`overdue`, `owing` or `due-soon`; shown `unavailable` with the reason where the tenant has no phone
(it always has one today; the gate costs a line and survives a schema change). A new host request
`remind`. Because acts project everywhere, the act appears on the landing row, the record page, the
contract directory's cards and the palette, not only the two the spec names; the spec is corrected
to say so. The landing row renders it as the renew act is rendered (`section.svelte:135-147`).

**`contract/reminder.ts`**: `toWhatsAppUrl(phone, message)`, stripping the `+` and URL-encoding,
and the message composed from the reminder read in the showing locale. Pure and tested.

**`contract/component/schedule.svelte`**: the schedule pane, a new record section `schedule` after
`payments` (`contract/section.ts`, `details.svelte` collections), its rows through the cells the
ledger uses, the state through the status presentation (an icon and a label for screen readers,
[[rules/interface]], *Status presentation*). A *print* act on the contract prints the same rows as
a snippet with Arabic and English headings.

**`print/`**: `sheet.svelte.ts` (the state: the snippet being printed, `print(snippet)` returning
when `afterprint` fires), `component/sheet.svelte` (mounted in `layout/component/frame.svelte`
outside the scrolling main), and the `@media print` rules in `app.css`: everything but the sheet
`display: none`, the sheet static, full width, no overflow, light tokens forced, `@page` margins set.

**`apps/desktop/tauri/capabilities/default.json`**: `core:webview:allow-print`, without which
`window.print()` does nothing on macOS (research F1.5).

### The receipt reference

Taken from the payment's UUIDv7: its 48-bit timestamp, 12-bit counter and the last 20 bits of the
id, 80 bits in Crockford base32, printed `XXXX-XXXX-XXXX-XXXX`. Two payments share one only by
being made in the same millisecond with the same counter on two machines and drawing the same last
20 bits.

*Corrected 2026-09-25 at the effort's review.* This said the first 20 random bits, after the
variant. Migration 0003 rewrote every payment recorded before ids were UUIDs as one timestamp,
counter 5, a zeroed tail and the old row number in the last 48 bits
(`packages/workspace-migrations/migrations/0003_serious_synch.sql`), so every such payment gave the
same reference and criterion 9(b) failed. The last 20 bits hold the row number there and random
bits on an id minted since; nothing else about the reference changes.
The reference is not a sequence and says nothing about order (spec *Out of Scope*).

## Data Model

Migration `0005`, generated by `pnpm db:generate:desktop` from the schema change above and
hand-finished as [[contexts/desktop/persistence]] requires: three `ALTER TABLE payment ADD COLUMN`,
all nullable, no default, no backfill. Nothing else in the schema changes. The allocation, the
schedule, the rank and the reminder are all derived.

## Technical Approach

The order, and why:

1. **Allocation** (`contract/schedule.ts` and its tests). Everything else reads it; it has no
   dependencies and its criterion 6 cases pin the rule before anything renders it.
2. **Payment history** (the three declarations and the record's history section). Its own
   commit, before the new fields, so the fields' commit shows its edits entering history rather
   than building history at the same time.
3. **Payment details** (schema, migration, router, form, details). Independent of 1; ordered here
   because the receipt shows the details.
4. **Schedule pane** on the contract record (reads 1).
5. **Print sheet** and the capability, printing the schedule as its first snippet: the schedule
   has no new read beyond 3, so the print path is proven on the smaller page first.
6. **Receipt** (reads 1, 3, 5).
7. **Due-soon rank** (reads 1), then **the reminder** (reads 1 and the rank).

Each is one ticket, one commit, on the effort branch ([[rules/version-control]]).

## Integration

- **[[rules/interface]] *Attention rank*** names the ranks; it gains *due soon* in the rank commit.
- **`layout/component/frame.svelte`** mounts the sheet; nothing else in the frame changes.
- **`workspace/router.ts:71`** (the transfer) picks `{ date, amount }` from `PaymentSchema`. It keeps
  doing so: a transferred payment arrives without method, reference or note. Noted, not changed.
- **[[contexts/desktop/contract]]** gains *Schedule*, *Allocation* and *Due soon* in its language.

## Migration

Schema version 5. `migration::refuse_newer` means a machine on a build before this one refuses a
workspace once any member opens it on this build, with its message asking to update. That is how
every schema change here has shipped; the changeset says so. Existing payments read method, reference
and note as null, which the form and the record show as not recorded (criterion 1(c)).

## Testing Strategy

| Criterion | Check |
| --- | --- |
| 1, 2 | router tests through the real caller on `memory.ts` (create and update round-trip the fields, a pre-existing payment reads null); component tests on `payment/tests/form.svelte.test.ts` and `record.svelte.test.ts` |
| 3 | router test: `getMany` and `search` find by a reference fragment, in both foldings |
| 4 | router test: update then the captured inverse restores all three fields; mutation tests that create, update, its undo, and a single delete each append an entry through `api.history.append`; component test that the payment record lists them |
| 5, 6 | `contract/tests/schedule.test.ts`, pure: the four-quarter cases of 6(b), terminated 6(c), and a property sweep that the uncovered sum of late and due cycles equals `getOutstandingExpectedAmount` for generated contracts and payments (6(a)); 6(d) holds by there being no column |
| 7 | component test that the schedule snippet renders every row with both headings; the printed page by hand |
| 8 | acts test (the receipt act on every payment, a terminated contract's included, in `design/tests/acts.test.ts`) |
| 9 | `payment/tests/receipt.test.ts` (the reference: distinct for two ids a millisecond and a counter apart; coverage names two cycles); component test for both blocks' `lang` and `dir` and the omitted fields |
| 10 | **by hand on each platform**: print, save as PDF, open the PDF, select Arabic text. Nothing automated can drive a system print dialog |
| 11 | `contract/tests/rank.test.ts` cases (a) to (d), the bounds soundness sweep extended to four ranks, dashboard router test |
| 12 | `contract/tests/reminder.test.ts` for the URL and message in both locales; acts test for the gate |

Frame test: rendering the frame with a sheet, every region but the sheet carries the print-hidden
rule, so a region added later that escapes it fails.

## Operational Considerations

- **The print path is checked by a person on Windows, macOS and Linux** before the effort closes
  (criterion 10). This is one of the checks held for the end of the run.
- WebView2 may print its own header and footer with the page address. `@page` margins can't
  switch them off from the page; the dialog's *Headers and footers* option can, and it is remembered
  per machine. If it shows, the fix is native (`PrintToPdf` settings) and is out of scope; the
  close says so.

## Technical Risks

- **`@media print` under WebView2 is not traced in source** (research F5.2). If it does not apply,
  the whole shell prints; the Windows check in criterion 10 finds it first.
- **`window.print()` returning before the dialog closes** on some platform would clear the sheet
  early; clearing on `afterprint` rather than on return is the guard, and the hand check shows it.
- **macOS 26 print bugs** (research F1.7) could truncate or crash; the macOS hand check finds them.
- **A rank's signature change reaches three callers and their tests** (`dashboard/router.ts:110`,
  `contract/router.ts:1277`); the type checker finds each.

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
