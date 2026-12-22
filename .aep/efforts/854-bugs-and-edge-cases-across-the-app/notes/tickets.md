# Bugs and edge cases across the app: its tickets, with what proved each

## What proved it, ticket by ticket

### 01 · fix(desktop): undo is forgotten when the workspace or session changes

Authoritative: [[efforts/854-bugs-and-edge-cases-across-the-app/spec]], and [[efforts/854-bugs-and-edge-cases-across-the-app/spec]] (Part one, *R1*).

Nothing recorded in one workspace or session can be undone or redone in another: switching workspace, signing out, raising the sign-in wall, and selecting or removing an organization empty both stacks and withdraw the open undo offer.

Traces requirement 1 and criterion 1.

- [x] `forgetEveryChange()` exported from `undo/index.ts` and reached by startup through a new `undo.forget()` port wired in `startup/browser.ts`.
- [x] Called in `switchWorkspace` before `openWorkspace`, in `raiseSignInWall`, in `signOut`, and in the wall's `select` and `remove`.
- [x] Startup harness tests record an inverse, run each of the five acts, and find `undoable` and `redoable` both null; `undo/tests/move.test.ts` pins that clearing withdraws an outstanding offer.
- [x] The comments in `undo/undo.ts` and `undo/move.ts` that say nothing clears the stack are corrected.

### 02 · fix(desktop): undo and redo stand down while something covers the page

Authoritative: [[efforts/854-bugs-and-edge-cases-across-the-app/spec]], and [[efforts/854-bugs-and-edge-cases-across-the-app/spec]] (Part two, *12*).

The undo and redo keys do nothing while a form, sheet or confirmation is open over the page; with only the command palette open they behave as before.

Traces requirement 12 and criterion 12.

- [x] `isCovered` moves to `shortcut/covered.ts`, exported from `shortcut/index.ts`; `create/component/shortcut.svelte` imports it from there.
- [x] `toUndoShortcuts` takes an `isCovered` predicate and each `run` applies nothing while it answers true.
- [x] node test in `undo/tests/key.test.ts` and a Vitest test opening a sheet with a focused button: Ctrl+Z and Ctrl+Y apply nothing; with only the palette open they apply.

### 03 · fix(design): shortcuts answer the character the layout produces

Authoritative: [[efforts/854-bugs-and-edge-cases-across-the-app/spec]], and [[efforts/854-bugs-and-edge-cases-across-the-app/spec]] (Part two, *14*).

A shortcut matches the character the keyboard layout produces first, and falls back to the physical key only where the layout produces no Latin letter, so Ctrl+Y never undoes on QWERTZ and every shortcut still works on the Arabic layout.

Traces requirement 14 and criterion 14.

- [x] `matchesShortcutKey` in `packages/design/src/lib/shortcut.ts` follows the plan's three steps.
- [x] node tests: `key: y, code: KeyZ` with Ctrl does not undo; `key: w, code: KeyZ` does not undo; an Arabic-layout Ctrl with `code: KeyZ` undoes; Ctrl+Shift+`Z`, every row of the plan's Arabic table, `ArrowDown` and `Enter` all match.

### 04 · fix(desktop): undo refuses what is gone and redo remembers what it removed

Authoritative: [[efforts/854-bugs-and-edge-cases-across-the-app/spec]], and [[efforts/854-bugs-and-edge-cases-across-the-app/spec]] (Part one, *R8*, *R9*, *R24*).

Undoing a creation whose record was deleted elsewhere fails visibly and can never recreate it; a bulk deletion's redo remembers only what it actually deleted; undoing the creation of a complex with no units does not ask for the unit-deletion permission.

Traces requirements 8, 9 and 24, and criteria 8, 9 and 24.

- [x] `complex.units.delete`, `complex.delete`, `contract.delete` and `payment.delete` refuse a missing row with their existing keys, as `tenant.delete` does.
- [x] The bulk-delete declarations for tenants, units, payments, contracts (and the complex `records`) keep what the last redo removed; an undo after a redo that removed nothing does nothing.
- [x] `useCreateComplex`'s undo asks for `deleteUnit` only when the complex has units.
- [x] `api/tests/undo.test.ts` covers criterion 8 for units, contracts, renewals, payments and complexes; criterion 9 for each bulk kind; criterion 24 both ways. Each router gains "deleting a missing record is refused".

### 05 · fix(desktop): renewing a contract and changing its units write history

Authoritative: [[efforts/854-bugs-and-edge-cases-across-the-app/spec]], and [[efforts/854-bugs-and-edge-cases-across-the-app/spec]] (Part one, *R23*).

Renewing a contract records `renewed` on the predecessor and the successor, and changing a contract's units records `assigned`, the same as every other write.

Traces requirement 23 and criterion 23.

- [x] `useRenewContract` writes `renewed` on both contracts; its undo writes `deleted` on the successor.
- [x] `useSetContractUnits` captures the contract and writes `assigned`, and its inverse records too.
- [x] A history test renews a contract and changes its units and finds `renewed` and `assigned`.

### 06 · fix(desktop): a contract paid in full never ranks owing or overdue

Authoritative: [[efforts/854-bugs-and-edge-cases-across-the-app/spec]], and [[efforts/854-bugs-and-edge-cases-across-the-app/spec]] (Part one, *R3*).

A contract's rank compares money with the tolerance the rest of the domain uses, so a contract paid in full never ranks owing or overdue, never shows in those filters, and is never offered a reminder.

Traces requirement 3 and criterion 3.

- [x] `rank.ts` uses `hasSatisfiedContractPaymentRequirement`; the directory's SQL bound stays, with a comment saying why.
- [x] A unit test ranks 12 x 4166.67 with twelve such payments as neither owing nor overdue, inside and past the term; a directory router test excludes it from both filters; `contract.reminder` refuses it.

### 07 · fix(desktop): restoring a terminated contract refuses a unit taken since

Authoritative: [[efforts/854-bugs-and-edge-cases-across-the-app/spec]], and [[efforts/854-bugs-and-edge-cases-across-the-app/spec]] (Part one, *R4*).

Restoring a terminated contract, singly, in a selection, or by undoing a terminate, is refused naming the unit when another live contract now holds one of its units over intersecting dates; `contract.restoreMany` keeps its documented behaviour.

Traces requirement 4 and criterion 4.

- [x] `unterminate` and `unterminateMany` check assignments through a single helper in `assignment/assignment.ts`; new refusal `contract.unitsTakenNamed` and selection reason `units-taken`, with sentences in both languages.
- [x] Router and selection tests per criterion 4, including two overlapping terminated contracts selected together; an undo test shows the undone terminate refused and left on the stack; a test pins `restoreMany` unchanged.
- [x] [[contexts/desktop/contract]] says restoring a terminated contract obeys the overlap rule.

### 08 · fix(desktop): tenant import treats national id and phone as unique on their own

Authoritative: [[efforts/854-bugs-and-edge-cases-across-the-app/spec]], and [[efforts/854-bugs-and-edge-cases-across-the-app/spec]] (Part one, *R6*).

Importing tenants names in the plan any row whose national id or phone is already held or repeats in the file, and the write never fails with a raw constraint error.

Traces requirement 6 and criterion 6.

- [x] `ImportField.identity` accepts `boolean | string`; identity groups are checked separately in `planImport` and in held names (`toHeldIdentities`).
- [x] The tenant sheet uses one group per column; the tenant write reuses the checks `tenant.createMany` makes, factored into one function.
- [x] Tests per criterion 6 in `transfer/tests/{import,transfer,router}.test.ts`; a single-group sheet behaves as before.

### 09 · fix(desktop): contract import keeps terminated contracts and never double-books a unit

Authoritative: [[efforts/854-bugs-and-edge-cases-across-the-app/spec]], and [[efforts/854-bugs-and-edge-cases-across-the-app/spec]] (Part one, *R5* and its decision).

Importing contracts honours an exported terminated status, writing the contract's payments before the status lands, and refuses in the plan (naming the row) and in the write any row that names a unit twice, overlaps another row on a unit, or takes a unit a live contract holds.

Traces requirements 5 and 30, and criterion 5.

- [x] The contract sheet reads `Status` and honours `terminated`; a whole-workspace import applies it after the payments are written; a payments-only file onto an already-terminated held contract is still refused.
- [x] A repeated unit in one row is `invalid`; overlaps are found through the optional sheet `claims` member and `transfer.held`; the write refuses with `contract.unitRepeatedNamed` or `contract.unitsTakenNamed`.
- [x] Tests per criterion 5, each asserting no `contract_unit` row written; a test imports a terminated contract with payments and finds it terminated with its payments.
- [x] [[contexts/desktop/contract]] says transfer keeps terminated contracts.

### 10 · fix(desktop): every contract has a reference only it answers to

Authoritative: [[efforts/854-bugs-and-edge-cases-across-the-app/spec]], and [[efforts/854-bugs-and-edge-cases-across-the-app/spec]] (Part one, *R7*).

Two numberless contracts of one tenant starting the same day export with distinct references and import whole with each payment on its own contract; a reference that resolved uniquely before resolves the same way; an ambiguous reference is refused, never resolved silently.

Traces requirement 7 and criterion 7.

- [x] `toContractReferences` in `transfer/reference.ts` (bare, then `..end`, then ` #n` by id); every place that composes a contract reference uses it; the fallback pattern accepts all three shapes and `toGovIdFromReference` rejects them.
- [x] Resolution refuses a key two records answer to with `workspace.ambiguousReference`.
- [x] The Rust upgrade composer (`tauri/src/upgrade/record.rs`) applies the same rule, with a Rust test.
- [x] Tests per criterion 7; the existing `export.json` and `workbook.json` fixtures still import.

### 11 · fix(desktop): phone, national id, amount and cost accept Arabic-Indic digits

Authoritative: [[efforts/854-bugs-and-edge-cases-across-the-app/spec]], and [[efforts/854-bugs-and-edge-cases-across-the-app/spec]] (Part one, *R21*).

Arabic-Indic digits and the Arabic decimal separator typed or pasted into phone, national id, payment amount and contract cost are read as the Western digits they stand for, never erased or refused.

Traces requirement 21 and criterion 21.

- [x] One table and `toWesternDigits` in `platform/locale.ts`; search imports the table from there.
- [x] The four fields fold at validation and submit; router schemas are unchanged.
- [x] Tests per criterion 21 in the tenant, payment and contract form tests and a locale unit test.

### 12 · fix(desktop): record pages follow their address

Authoritative: [[efforts/854-bugs-and-edge-cases-across-the-app/spec]], and [[efforts/854-bugs-and-edge-cases-across-the-app/spec]] (Part two, *2*).

Every record page shows the record its address names, after a renewal, a palette jump, a link or the back button between two records of one kind.

Traces requirement 2 and criterion 2.

- [x] The six record routes read `$derived(page.params.id)` inside `{#key}`, as `settings/workspaces/[id]` does.
- [x] A Vitest route test per criterion 2 changes the parameter and sees the second record.

### 13 · fix(desktop): the way in shows its failures and keeps the workspace name

Authoritative: [[efforts/854-bugs-and-edge-cases-across-the-app/spec]], and [[efforts/854-bugs-and-edge-cases-across-the-app/spec]] (Part two, *10*, *11*).

A failure opening the workspace after sign-in, first-run or no-workspace setup reaches the error screen, and a failed workspace create keeps the typed name.

Traces requirements 10 and 11, and criteria 10 and 11.

- [x] `signIn` and `standingChanged` send a throw to `machine.fail`.
- [x] The workspace dialog and the no-workspace screen spread `surfaceForm`.
- [x] Startup harness tests end in `error`, never `loading` or a silent wall; Vitest tests fail a create from both surfaces and find the name kept.

### 14 · fix(desktop): an update download survives leaving the settings tab

Authoritative: [[efforts/854-bugs-and-edge-cases-across-the-app/spec]], and [[efforts/854-bugs-and-edge-cases-across-the-app/spec]] (Part two, *13*).

Leaving the general settings tab while an update downloads neither cancels nor forgets it, and restart cannot be pressed twice.

Traces requirement 13 and criterion 13.

- [x] Update state lives in a module-level `settings/update-download.svelte.ts`; the card no longer closes the handle on destroy.
- [x] Restart is disabled while its mutation is pending.
- [x] A Vitest test per criterion 13.

### 15 · fix(desktop): replica sync gives up on a silent network and frees the database

Authoritative: [[efforts/854-bugs-and-edge-cases-across-the-app/spec]], and [[efforts/854-bugs-and-edge-cases-across-the-app/spec]] (Part two, *15*).

Every replica push, pull and replication, for workspaces and the organization store, is treated as offline after 30 seconds without progress (ten-minute ceiling), and no network call holds the database lock so as to stall queries or launch.

Traces requirement 15 and criterion 15.

- [x] `database/bound.rs` with the inactivity bound; the five engine call sites wrapped; timeouts answer the existing offline values.
- [x] `open.rs` downgrades its write lock before the pull.
- [x] The workspace arm holds a fixed set of connections opened with the engine and never calls `connect()` once it is open; `execute_single_sql`, `execute_batch_sql` and `is_replica_ready` check one out exclusively (plan, *Measured, and replanned*).
- [x] Rust tests against a silent server per criterion 15, including a query completing while a pull is stalled against the silent server, and a request that waits for a checked-out connection and completes once one is returned.

### 16 · fix(desktop): the Turso consent keeps listening and trusts only its own callback

Authoritative: [[efforts/854-bugs-and-edge-cases-across-the-app/spec]], and [[efforts/854-bugs-and-edge-cases-across-the-app/spec]] (Part two, *16 + 20*).

The consent callback survives a silent or piecemeal connection and keeps listening; it checks `state` before anything else, leaving the consent open on a stranger's request, and escapes everything it echoes into its page.

Traces requirements 16 and 20, and criteria 16 and 20.

- [x] A reader thread per accepted connection with blocking reads to the end of the headers; a failed connection never settles the consent.
- [x] `state` is checked first; a mismatch is answered with a neutral page and the consent stays open; `escape_html` on every message.
- [x] Rust tests per criteria 16 and 20, and a `read_head` test with a request in three pieces.

### 17 · fix(desktop): a damaged settings or sync file no longer stops the app

Authoritative: [[efforts/854-bugs-and-edge-cases-across-the-app/spec]], and [[efforts/854-bugs-and-edge-cases-across-the-app/spec]] (Part two, *17*).

Records are fsynced before the rename and keep a last good copy; a record whose content cannot be read is set aside and recovered from the copy or defaults; a record that cannot be opened is never overwritten and ends in a message naming it rather than a panic.

Traces requirement 17 and criterion 17.

- [x] `Persisted::commit` fsyncs and writes `.bak` after the primary; `Persisted::recover` sets a bad file aside as `.corrupt-<ms>` and recovers.
- [x] The three plugin setups use `recover` and return I/O errors to a native message and exit instead of `.expect`.
- [x] Rust tests per criterion 17, including `remote-sync.json` recovering two held organizations from `.bak`, and a locked file left untouched.

### 18 · fix(desktop): a failed update can be retried

Authoritative: [[efforts/854-bugs-and-edge-cases-across-the-app/spec]], and [[efforts/854-bugs-and-edge-cases-across-the-app/spec]] (Part two, *18*).

A failed download can be retried in the same session, and a pending recovery record whose target is not the running version no longer blocks later updates; a failed new build with the route back showing still refuses a further update.

Traces requirement 18 and criterion 18.

- [x] `Update::settle_at_launch` resolves records whose target is not the running version; `prepare` refuses only while the target is the running version.
- [x] Rust tests per criterion 18; the existing pending test is rewritten to seed the target as running.

### 19 · fix(desktop): a failing credential store is not reported as not connected

Authoritative: [[efforts/854-bugs-and-edge-cases-across-the-app/spec]], and [[efforts/854-bugs-and-edge-cases-across-the-app/spec]] (Part two, *19*).

When the credential store cannot answer, a Turso act reports a credential error; "not connected" is reserved for a consent that is absent.

Traces requirement 19 and criterion 19.

- [x] `authority` maps only the absent case to `no_authority()`.
- [x] `Memory::refuse_the_next_read()` and a Rust test per criterion 19.

### 20 · feat(desktop): payments carry a direction

Authoritative: [[efforts/854-bugs-and-edge-cases-across-the-app/spec]], and [[efforts/854-bugs-and-edge-cases-across-the-app/spec]] (Part three, *Data model and migration*).

Payments carry a direction, received or refund, added by migration 0006 with every existing row reading received; nothing a user sees changes yet.

Traces requirement 25.

- [x] Schema, `PaymentSchema` and `serializePayment` carry `direction`; `0006_*.sql` generated and hand-finished.
- [x] The Rust lease seeds gain `SEEDED_AT_SIX` with every payment carried as received.
- [x] Every existing test passes; a migration test finds existing payments read as received.

### 21 · feat(desktop): what a contract counts as paid is net of refunds

Authoritative: [[efforts/854-bugs-and-edge-cases-across-the-app/spec]], and [[efforts/854-bugs-and-edge-cases-across-the-app/spec]] (Part three, *Net paid through every figure*).

Every figure that sums a contract's payments reads received less refunded: paid amount, status, schedule and allocation (refunds take cover from the newest covered cycle back), outstanding, paid in full, the directory row, and the receipt's remaining.

Traces requirement 27 and criterion 27.

- [x] `getReceivedAmount`, `getRefundedAmount`, net `getPaidAmount`, `getRefundableAmount` in `contract/contract.ts`.
- [x] Allocation in `schedule.ts`, the receipt's running total, and the directory `paymentCount` follow the plan.
- [x] Tests per criterion 27, with refunds seeded directly.
- [x] [[contexts/desktop/contract]] gains Refund and Voucher, and Paid reads net.

### 22 · feat(desktop): refunds are recorded within their limit

Authoritative: [[efforts/854-bugs-and-edge-cases-across-the-app/spec]], and [[efforts/854-bugs-and-edge-cases-across-the-app/spec]] (Part three, *The limit (req 26)*).

A refund can be created, edited and deleted through the payment procedures on any contract within its state's limit, a terminated one included; received payments on a terminated contract stay locked; every write keeps refunds within what was received.

Traces requirements 25 and 26, and criteria 25 and 26.

- [x] `payment.create` accepts a direction; update, delete, plan, deleteMany and createMany follow the plan's table; refusals `contract.refundAboveLimit` and `contract.refundsExceedReceived` and reason `refunds-exceed-received`.
- [x] Router and selection tests per criteria 25 and 26 (the router half), including restoring a refunded terminated contract going through and owing.

### 23 · feat(desktop): the landing page shows money returned

Authoritative: [[efforts/854-bugs-and-edge-cases-across-the-app/spec]], and [[efforts/854-bugs-and-edge-cases-across-the-app/spec]] (Part three, *Dashboard (req 28)*).

Collected stays every payment received in the period, and a returned figure, the refunds dated in the period, appears beside it when it is not zero.

Traces requirement 28 and criterion 28.

- [x] `collected` counts received rows only; `returned` sums refunds; `money.returned` present only above zero; the landing shows it.
- [x] Router and component tests per criterion 28.

### 24 · feat(desktop): refunds are recorded from the ledger and locked rows explain themselves

Authoritative: [[efforts/854-bugs-and-edge-cases-across-the-app/spec]], and [[efforts/854-bugs-and-edge-cases-across-the-app/spec]] (Part three, *Permissions, UI, history, i18n*).

A member who may record payments records, edits and deletes a refund from a contract's payments; refunds read as money going out; the form shows the most that may be refunded (and why when nothing may); locked payments on a terminated contract say why and how to change them; history and toasts name refunds.

Traces requirements 25 and 26, and criteria 25 and 26.

- [x] The "record refund" act with its unavailability reason; refund rows tagged and signed; month headers state received and returned.
- [x] The form's direction prop and limit hint; locked rows carry the note.
- [x] Payment page and palette show the direction; history freezes a refund's name; i18n in both languages.
- [x] Component and history tests per criteria 25 and 26 (the interface half), including the three limit hints.

### 25 · feat(desktop): a refund prints a payment voucher

Authoritative: [[efforts/854-bugs-and-edge-cases-across-the-app/spec]], and [[efforts/854-bugs-and-edge-cases-across-the-app/spec]] (Part three, *Voucher (req 29)*).

A refund prints a payment voucher (سند صرف) from the receipt's print preview, in Arabic or English, with every field the spec names; a payment's receipt is unchanged.

Traces requirement 29 and criterion 29.

- [x] `payment.receipt` answers a voucher for a refund; `voucher.svelte` renders it through the same print path.
- [x] Tests per criterion 29 in both languages; existing receipt tests unchanged.

### 26 · feat(desktop): export then import gives back the same state

Authoritative: [[efforts/854-bugs-and-edge-cases-across-the-app/spec]], and [[efforts/854-bugs-and-edge-cases-across-the-app/spec]] (Part three, *Transfer*, and Part one, *R5*, *R7*).

Exporting a workspace and importing it into an empty one gives back every record and every field a person entered, refunds and terminated contracts included; files exported before this effort still import with every payment received.

Traces requirement 30 and criterion 30.

- [x] The payments sheet exports refunds as negative amounts and gains optional `Method`, `Reference` and `Note` columns with Arabic headers; the ledger export follows.
- [x] Import enforces refunded within received per contract.
- [x] `transfer/tests/round-trip.test.ts` per criterion 30, compared field by field; the existing fixtures still import.

### 27 · fix(desktop): organization setup reports a failing credential store, not "not connected"

Authoritative: [[efforts/854-bugs-and-edge-cases-across-the-app/spec]], and [[efforts/854-bugs-and-edge-cases-across-the-app/spec]]. Appended by converge round 1 (2026-10-07).

Every Turso act, including setup, connect and reconnect through the organization setup path, tells a credential store that cannot answer from one that holds no token.

Traces requirement 19 and criterion 19.

- [x] `organization/setup` `authority()` keeps `TursoNotConnected` only for an absent token and passes any other `platform_token` error through as a credential error.
- [x] A Rust test with `Memory::refuse_the_next_read()` sees setup's authority answer a credential error, and the absent case still answers not connected.

### 29 · fix(desktop): a settings or sync file that has gone comes back from its last good copy

Authoritative: [[efforts/854-bugs-and-edge-cases-across-the-app/spec]], and [[efforts/854-bugs-and-edge-cases-across-the-app/spec]]. Appended by converge round 1 (2026-10-07).

A persisted record whose file is missing while its `.bak` is readable is restored from the copy rather than started from defaults, so no held organization is lost because one file vanished.

Traces requirement 17 (its constraint: the held organizations are carried over wherever a good copy exists).

- [x] `Persisted::recover` reads the `.bak` when the primary is missing, and writes the primary back from it before any commit can overwrite the copy.
- [x] A Rust test removes `remote-sync.json` with a good `.bak` beside it and finds both organizations after launch; a missing file with no copy still starts from defaults.

### 30 · fix(desktop): a database the sync engine never releases is bounded and logged

Authoritative: [[efforts/854-bugs-and-edge-cases-across-the-app/spec]], and [[efforts/854-bugs-and-edge-cases-across-the-app/spec]]. Appended by converge round 1 (2026-10-07).

A request waiting for the engine to finish applying a pull waits no longer than the sync bound, logs that it gave up, and answers an error, rather than hanging every request with nothing in the log.

Traces requirement 15 (no network call holds the database in a way that stalls queries past the bound).

- [x] `Held::checkout`'s wait while the engine answers Busy is capped at the sync bound and logs `replica.connection.busyTimedOut` when it gives up, answering an error the caller already handles.
- [x] A Rust test with a connection that answers Busy forever sees the checkout give up within a short test bound and the log line written; a Busy that clears still proceeds.

### 31 · fix(desktop): a contract's payments ledger exported to a file imports back

Authoritative: [[efforts/854-bugs-and-edge-cases-across-the-app/spec]], and [[efforts/854-bugs-and-edge-cases-across-the-app/spec]]. Appended by converge round 1 (2026-10-07).

A ledger exported from a contract's page names its contract by the reference the import resolves, so it reads back for a contract with no government number too.

Traces requirement 30 (the human: importing and exporting give back the same state, no defects).

- [x] The ledger's Contract cell writes the contract's transfer reference (`toContractReferences`), which a contract with a government number reads as that number, as today.
- [x] `payment/tests/ledger-export.test.ts` exports the ledger of a contract with no government number and imports it into the workspace it came from, getting every field back; the doc comment on `paymentLedgerColumns` and the test header state only what is true.

### 32 · docs(desktop): the contexts and rules say what the effort made true

Authoritative: [[efforts/854-bugs-and-edge-cases-across-the-app/spec]], and [[efforts/854-bugs-and-edge-cases-across-the-app/spec]]. Appended by converge round 1 (2026-10-07).

Every context, rule and release note this effort touched states what is now true, and the two criterion tests that were weak check what they claim.

Traces requirements 15, 17, 24, 25 and 30, and criteria 24 and 25.

- [x] [[contexts/desktop/contract]] says a terminated contract locks the contract and its received payments while its refunds are recorded, edited and deleted directly (the lines on termination and on a file adding payments to a held terminated contract), and that the workspace file writes a refund as a negative amount with its method, reference and note.
- [x] [[contexts/desktop/remote-sync]] says the opening downgrades to a read lock before its first pull and that queries run on held connections; [[contexts/desktop/persistence]] states the persisted-record convention (`.bak` as the last good copy, `.corrupt-<ms>` set aside, a missing primary restored from its copy, a locked file named and the app stopped, synced before the rename); [[rules/module-layout]] records `settings/update-download.svelte.ts` among its departures.
- [x] `api/tests/undo.test.ts` runs the undo of a complex created with no units as a member without the unit-deletion permission and sees it go through; a test undoes a refund on a terminated contract through `applyUndo` and sees it removed.
- [x] The `.changeset/` entries this effort added read as one set of release notes: each sits in the commit of the change it describes, no two describe the same change, the voucher entry is a minor, and no entry describes a file-format internal.

### 33 · fix(desktop): a refund is judged by one rule wherever it is written

Authoritative: [[efforts/854-bugs-and-edge-cases-across-the-app/spec]], and [[efforts/854-bugs-and-edge-cases-across-the-app/spec]]. Raised by review round 1 (2026-10-07).

Whether a payment may be written is decided in the payment and contract modules, never inline in a procedure, and every path that writes a refund (record, edit, delete, undo of one or of many, import) agrees with it; lowering a refund is never refused, and a state the app reaches on its own always exports and imports back.

Traces requirements 25, 26 and 30, and criteria 25, 26 and 30.

- [x] The rule that a refund escapes the terminated lock, and the limit check, live in one domain function the payment procedures ask (`rules/api-layer`, *Where things live*); `payment.delete` no longer restates it inline.
- [x] `payments.createMany` (the undo of a bulk deletion) checks returning refunds against the limit as `payment.create` does, so both undo paths agree; a router test reproduces the reviewer's case (cost 12,000, received 13,000, refund deleted in bulk, another refund recorded, the undo refused).
- [x] Editing a refund to a smaller amount is never refused, even where the contract already holds refunds past its limit (a restored contract); raising it past the limit still is; a router test covers both on a restored contract.
- [x] `transfer/tests/round-trip.test.ts` round-trips a contract that received 5,000, was terminated, refunded 3,000 and restored, and gets it back owing; the duplicate act on a terminated contract and the edit refusal read the same sentence, and the form's zero-limit reason comes from the same choice the act makes.

### 34 · docs(desktop): the rules name what the effort added

Authoritative: [[efforts/854-bugs-and-edge-cases-across-the-app/spec]], and [[efforts/854-bugs-and-edge-cases-across-the-app/spec]]. Raised by review round 1 (2026-10-07).

The interface, frontend and component rules say what is now true of undo, the refund control, the locked-row note and the voucher, and no source comment describes the code before this effort.

Traces requirements 1, 12, 25 and 29.

- [x] [[rules/interface]] *Undo* says a workspace switch, a sign-out, the wall and a change of organization forget the stack, and that undo and redo stand down under a cover as well as in a text field.
- [x] [[rules/interface]] *Create* and [[contexts/desktop/components]] record the record refund control on the ledger's balance footer as the one create drawn outside the bar, and why; [[rules/interface]] *Guidance* records the terminated contract's locked-row note as the one standing explanation of a refusal, and why (spec requirement 25).
- [x] [[rules/frontend]] *i18n* lists the voucher among the text handed to a tenant in the language chosen for it; the module comment in `tauri/src/database/corrupt.rs` no longer lists `Database::is_replica_ready` among reads it does not describe truly.

### 35 · fix(desktop): a contract's ledger file is written by the payments sheet

Authoritative: [[efforts/854-bugs-and-edge-cases-across-the-app/spec]], and [[efforts/854-bugs-and-edge-cases-across-the-app/spec]]. Raised by review round 1 (2026-10-07).

A contract's ledger export is written by the columns the payments sheet owns, with one sign rule for a refund, and names its tenant.

Traces requirement 30 and criterion 30.

- [x] The ledger's export columns live in `payment/transfer.ts` beside the sheet's (`rules/module-layout`), reusing its `toSignedAmount`; `payment/ledger.ts` no longer holds a column definition.
- [x] The ledger export's Tenant cell and file name carry the contract's tenant (the contract read gives the ledger what it needs), and `payment/tests/ledger-export.test.ts` checks the tenant is written and the file still reads back.

### 36 · fix(desktop): the app says plainly, in both languages, why it cannot start

Authoritative: [[efforts/854-bugs-and-edge-cases-across-the-app/spec]], and [[efforts/854-bugs-and-edge-cases-across-the-app/spec]]. Raised by review round 1 (2026-10-07).

When a settings or sync file is locked or unreadable for want of permission, the message the app shows before it stops is a plain sentence naming the file, in Arabic and English, and the raw reason goes to the log.

Traces requirement 17 and criterion 17.

- [x] `lib.rs`'s startup failure message has a bilingual title and a plain sentence naming the file and what to do, never the error's developer text (`rules/api-layer`, *Errors*); the raw reason is logged under a stable name.
- [x] A Rust test pins the message text built for a locked record (both languages, the file named, no raw error text) without opening a dialog.

### 37 · fix(desktop): a contract's reference and an import's collisions show only what they should

Authoritative: [[efforts/854-bugs-and-edge-cases-across-the-app/spec]], and [[efforts/854-bugs-and-edge-cases-across-the-app/spec]]. Raised by review round 2 (2026-10-07).

A contract read never hands a member a tenant's national id they may not view, an import's refusal lists every collision it found, and the payment modules say one thing about who owns the terminated lock.

Traces requirements 6, 7 and 30, and criterion 30.

- [x] `contract.get` returns `reference` in its fallback spelling (`<national id> @ <start day>`) only to a member who may view tenants, as the receipt gates the national id (effort 838, requirement 10); a reader without it gets no reference and the ledger export's Contract cell falls back to the contract's name; a router test covers both readers.
- [x] The import dialogs (`transfer/component/import-dialog.svelte`, `directory-import-dialog.svelte`) key their collision lists so two collisions on one unit both render; a component test with two clashing pairs on one unit sees both.
- [x] `payment/transfer.ts` asks the payment module's rule for the terminated lock rather than restating it, or its comment agrees with `payment/payment.ts`'s header; the comment in `payment/payment.ts` naming `ensureContractIsNotTerminated` names what `payments.delete` calls now.

### 38 · fix(desktop): a stopped launch names its file every time, and a failed commit leaves nothing open

Authoritative: [[efforts/854-bugs-and-edge-cases-across-the-app/spec]], and [[efforts/854-bugs-and-edge-cases-across-the-app/spec]]. Raised by review round 2 (2026-10-07).

Every path by which a settings, sync or update file cannot be written at launch names that file in the message the app shows, the message reads in one case style, and a write transaction whose COMMIT fails is rolled back at once.

Traces requirements 15 and 17, and criterion 17.

- [x] A failure to commit a recovered or defaulted record at launch (`settings.commit()`, `restored()`) goes through the same unopenable error as a failed open, so the launch names the file; a Rust test makes the commit fail and sees the file named.
- [x] The English and Arabic sentences of the startup message are lower case throughout, as `rules/frontend` asks; the Rust test pinning the text checks it.
- [x] A batch whose COMMIT fails on a held connection issues a ROLLBACK before the connection goes back to the pool; a Rust test with an injected failing COMMIT sees the next request on that connection find no open transaction.

### 39 · docs(desktop): the last contexts and rules match the code

Authoritative: [[efforts/854-bugs-and-edge-cases-across-the-app/spec]], and [[efforts/854-bugs-and-edge-cases-across-the-app/spec]]. Raised by review round 2 (2026-10-07).

The persistence and contract contexts and the frontend rule state what tickets 33 to 38 made true, and ticket 36 records why it carries no changeset.

Traces requirements 17, 25 and 26, and criteria 17 and 26.

- [x] [[contexts/desktop/persistence]] says the launch names the file in Arabic and English with what to do, and the reason goes to the log under `startup.failed`.
- [x] [[contexts/desktop/contract]]'s Refund entry says an edited refund may always keep or lower its amount, even past the limit; [[rules/frontend]] calls the create control the one control that draws a create but the contract's refund ([[rules/interface]] *Create*).
- [x] Ticket 36's Notes say `a-damaged-settings-file-no-longer-stops-the-app.md` already tells the user the file is named in a message.

### 40 · fix(desktop): undoing a refund's change puts back what was recorded

Authoritative: [[efforts/854-bugs-and-edge-cases-across-the-app/spec]], and [[efforts/854-bugs-and-edge-cases-across-the-app/spec]]. Raised by review round 2 (2026-10-07) and decided by the human the same day.

Undo takes a mistaken change back to the state before it, so undoing the edit or deletion of a refund restores exactly the amount that was recorded, even on a contract (a restored one) that already holds refunds past its live limit; refunds still never exceed what the contract received. Recording a new refund, or raising one by hand, stays held to the limit by state.

Traces requirements 25 and 26, and criteria 25 and 26.

- [x] A write that an undo or redo replays (a single payment's edit or deletion taken back, and `payments.createMany` restoring a bulk deletion) is checked only that refunds stay within what the contract received; a write a person makes by hand keeps the limit by state, and nothing else about permissions or the terminated lock changes.
- [x] Router and undo tests on a restored contract (received 5,000, terminated, refunded 3,000, restored): lowering the refund to 2,000 then undoing restores 3,000; deleting it then undoing brings it back; a new refund or raising one by hand is still refused above the limit; an undo that would take refunds past what was received is still refused.
- [x] [[contexts/desktop/contract]]'s Refund entry states the rule and why, in the human's terms: an intended change is reversed by another change, an unintended one is undone back to the state before it.

### 41 · feat(desktop): a refund is a tab of the payment form, opened from the bar's plus

Authoritative: [[efforts/854-bugs-and-edge-cases-across-the-app/spec]], and [[efforts/854-bugs-and-edge-cases-across-the-app/spec]]. Asked by the human on 2026-10-07, after checking the build.

A contract's payments keep the bar's one plus, and the payment form it opens has two tabs, a payment and a refund, each with its glyph pointing the way the money moves. The form opens on the payment where the contract takes one and on the refund where it does not; a tab the contract does not take is dimmed in place, says why on hover and focus, and cannot be chosen, so the form's create is never what is dimmed. The plus is refused only where neither may be made. The refund control on the ledger's balance footer is gone.

Traces requirement 25 as amended, and criterion 25.

- [x] The payment form draws, for a new payment only, a toggle group of `payment` (`banknote-arrow-down`) and `refund` (`banknote-arrow-up`); choosing one starts its amount afresh (a payment filled with what is due, a refund empty); a tab the contract does not take is dimmed with the create act's reason and cannot be chosen, and the form stands on the other; an edit or a duplicate draws no tabs.
- [x] The host answers a create naming no kind by opening the form on the payment where the contract takes one, else on the refund, and refuses it only where neither is taken, with the payment's reason.
- [x] The ledger keeps one plus, refused only where neither kind may be made, and draws no refund control of its own.
- [x] Component tests: the tabs and their glyphs, the refused tab dimmed with its reason and choosing nothing, the form opened on the tab taken, a refund written from its tab, a payment filled with what is due, no tabs on an edit; the ledger's plus opens the form on a terminated contract with money and is refused where neither may be made.
- [x] [[rules/interface]] *Create* and [[contexts/desktop/components]] say what is true now and why.

## Constraints and notes of each ticket

### 01 · fix(desktop): undo is forgotten when the workspace or session changes

**Constraints.**

- Startup reaches the stack only through the port, never by importing `$lib/undo` into `machine.ts` or `wall.ts` ([[rules/module-layout]]).
- Write the failing test first, at the level `rules/testing` fixes, and see it fail for the defect before the fix ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]), unless the change has nothing a user can observe; say so in Notes if none.

### 02 · fix(desktop): undo and redo stand down while something covers the page

**Constraints.**

- Write the failing test first, at the level `rules/testing` fixes, and see it fail for the defect before the fix ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]), unless the change has nothing a user can observe; say so in Notes if none.

### 03 · fix(design): shortcuts answer the character the layout produces

**Constraints.**

- The changeset is for `@rentable/desktop` if the design package releases through it; read [[references/changesets]] for which package carries it.
- Write the failing test first, at the level `rules/testing` fixes, and see it fail for the defect before the fix ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]), unless the change has nothing a user can observe; say so in Notes if none.

### 04 · fix(desktop): undo refuses what is gone and redo remembers what it removed

**Constraints.**

- Write the failing test first, at the level `rules/testing` fixes, and see it fail for the defect before the fix ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]), unless the change has nothing a user can observe; say so in Notes if none.

### 05 · fix(desktop): renewing a contract and changing its units write history

**Constraints.**

- Write the failing test first, at the level `rules/testing` fixes, and see it fail for the defect before the fix ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]), unless the change has nothing a user can observe; say so in Notes if none.

### 06 · fix(desktop): a contract paid in full never ranks owing or overdue

**Constraints.**

- Write the failing test first, at the level `rules/testing` fixes, and see it fail for the defect before the fix ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]), unless the change has nothing a user can observe; say so in Notes if none.

### 07 · fix(desktop): restoring a terminated contract refuses a unit taken since

**Constraints.**

- Regenerate the i18n types after adding keys.
- Write the failing test first, at the level `rules/testing` fixes, and see it fail for the defect before the fix ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]), unless the change has nothing a user can observe; say so in Notes if none.

### 08 · fix(desktop): tenant import treats national id and phone as unique on their own

**Constraints.**

- Write the failing test first, at the level `rules/testing` fixes, and see it fail for the defect before the fix ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]), unless the change has nothing a user can observe; say so in Notes if none.

### 09 · fix(desktop): contract import keeps terminated contracts and never double-books a unit

**Constraints.**

- Terminated rows are left out of claims.
- Write the failing test first, at the level `rules/testing` fixes, and see it fail for the defect before the fix ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]), unless the change has nothing a user can observe; say so in Notes if none.

### 10 · fix(desktop): every contract has a reference only it answers to

**Constraints.**

- Write the failing test first, at the level `rules/testing` fixes, and see it fail for the defect before the fix ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]), unless the change has nothing a user can observe; say so in Notes if none.

### 11 · fix(desktop): phone, national id, amount and cost accept Arabic-Indic digits

**Constraints.**

- Write the failing test first, at the level `rules/testing` fixes, and see it fail for the defect before the fix ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]), unless the change has nothing a user can observe; say so in Notes if none.

### 12 · fix(desktop): record pages follow their address

**Constraints.**

- Write the failing test first, at the level `rules/testing` fixes, and see it fail for the defect before the fix ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]), unless the change has nothing a user can observe; say so in Notes if none.

### 13 · fix(desktop): the way in shows its failures and keeps the workspace name

**Constraints.**

- Write the failing test first, at the level `rules/testing` fixes, and see it fail for the defect before the fix ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]), unless the change has nothing a user can observe; say so in Notes if none.

### 14 · fix(desktop): an update download survives leaving the settings tab

**Constraints.**

- Write the failing test first, at the level `rules/testing` fixes, and see it fail for the defect before the fix ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]), unless the change has nothing a user can observe; say so in Notes if none.

### 15 · fix(desktop): replica sync gives up on a silent network and frees the database

**Constraints.**

- **Measured** on 2026-10-06: a stalled sync holds `connect()` ([[efforts/854-bugs-and-edge-cases-across-the-app/evidence/research/a-stalled-sync-holds-connect]]); the plan took its fallback. If a query on a held connection still stalls behind a stalled sync, stop and record it.
- Rust tests run with `--test-threads=1` ([[references/cargo]]).
- Write the failing test first, at the level `rules/testing` fixes, and see it fail for the defect before the fix ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]), unless the change has nothing a user can observe; say so in Notes if none.

### 16 · fix(desktop): the Turso consent keeps listening and trusts only its own callback

**Constraints.**

- [[rules/credentials]]: no code or token in a log line or a page.
- Write the failing test first, at the level `rules/testing` fixes, and see it fail for the defect before the fix ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]), unless the change has nothing a user can observe; say so in Notes if none.

### 17 · fix(desktop): a damaged settings or sync file no longer stops the app

**Constraints.**

- The app has users: nothing here may make a held organization disappear ([[rules/data]]).
- Write the failing test first, at the level `rules/testing` fixes, and see it fail for the defect before the fix ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]), unless the change has nothing a user can observe; say so in Notes if none.

### 18 · fix(desktop): a failed update can be retried

**Constraints.**

- Write the failing test first, at the level `rules/testing` fixes, and see it fail for the defect before the fix ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]), unless the change has nothing a user can observe; say so in Notes if none.

### 19 · fix(desktop): a failing credential store is not reported as not connected

**Constraints.**

- [[rules/credentials]].
- Write the failing test first, at the level `rules/testing` fixes, and see it fail for the defect before the fix ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]), unless the change has nothing a user can observe; say so in Notes if none.

### 20 · feat(desktop): payments carry a direction

**Constraints.**

- [[rules/migrations]] and [[references/drizzle-kit]]: additive only, no `PRAGMA foreign_keys`.
- Write the failing test first, at the level `rules/testing` fixes, and see it fail for the defect before the fix ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]), unless the change has nothing a user can observe; say so in Notes if none.

**Notes.** No changeset: nothing a user can observe changes until ticket 22.

### 21 · feat(desktop): what a contract counts as paid is net of refunds

**Constraints.**

- Write the failing test first, at the level `rules/testing` fixes, and see it fail for the defect before the fix ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]), unless the change has nothing a user can observe; say so in Notes if none.

### 22 · feat(desktop): refunds are recorded within their limit

**Constraints.**

- Write the failing test first, at the level `rules/testing` fixes, and see it fail for the defect before the fix ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]), unless the change has nothing a user can observe; say so in Notes if none.

### 23 · feat(desktop): the landing page shows money returned

**Constraints.**

- Write the failing test first, at the level `rules/testing` fixes, and see it fail for the defect before the fix ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]), unless the change has nothing a user can observe; say so in Notes if none.

### 24 · feat(desktop): refunds are recorded from the ledger and locked rows explain themselves

**Constraints.**

- Read [[contexts/desktop/components]] before choosing a component ([[rules/interface]]).
- Write the failing test first, at the level `rules/testing` fixes, and see it fail for the defect before the fix ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]), unless the change has nothing a user can observe; say so in Notes if none.

### 25 · feat(desktop): a refund prints a payment voucher

**Constraints.**

- Write the failing test first, at the level `rules/testing` fixes, and see it fail for the defect before the fix ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]), unless the change has nothing a user can observe; say so in Notes if none.

### 26 · feat(desktop): export then import gives back the same state

**Constraints.**

- Write the failing test first, at the level `rules/testing` fixes, and see it fail for the defect before the fix ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]), unless the change has nothing a user can observe; say so in Notes if none.

### 27 · fix(desktop): organization setup reports a failing credential store, not "not connected"

**Constraints.**

- Rust tests run with `--test-threads=1` and a `CARGO_TARGET_DIR` of the implementer's own outside the worktree path (Windows path limit).
- Write the failing test first, at the level `rules/testing` fixes, and see it fail for the defect before the fix ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]), unless the change has nothing a user can observe; say so in Notes if none.

### 29 · fix(desktop): a settings or sync file that has gone comes back from its last good copy

**Constraints.**

- Rust tests run with `--test-threads=1` and a `CARGO_TARGET_DIR` of the implementer's own outside the worktree path (Windows path limit).
- Write the failing test first, at the level `rules/testing` fixes, and see it fail for the defect before the fix ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]), unless the change has nothing a user can observe; say so in Notes if none.

### 30 · fix(desktop): a database the sync engine never releases is bounded and logged

**Constraints.**

- Rust tests run with `--test-threads=1` and a `CARGO_TARGET_DIR` of the implementer's own outside the worktree path (Windows path limit).
- Write the failing test first, at the level `rules/testing` fixes, and see it fail for the defect before the fix ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]), unless the change has nothing a user can observe; say so in Notes if none.

### 31 · fix(desktop): a contract's payments ledger exported to a file imports back

**Constraints.**

- Write the failing test first, at the level `rules/testing` fixes, and see it fail for the defect before the fix ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]), unless the change has nothing a user can observe; say so in Notes if none.

### 32 · docs(desktop): the contexts and rules say what the effort made true

**Constraints.**

- Write the failing test first, at the level `rules/testing` fixes, and see it fail for the defect before the fix ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]), unless the change has nothing a user can observe; say so in Notes if none.

### 33 · fix(desktop): a refund is judged by one rule wherever it is written

**Constraints.**

- A changeset only where a user observes something no entry of this effort already says; otherwise extend nothing and say so in Notes ([[references/changesets]]).
- Write the failing test first, at the level `rules/testing` fixes, and see it fail for the defect before the fix ([[skills/tdd]]).

### 34 · docs(desktop): the rules name what the effort added

**Constraints.**

- Nothing a user observes changes; no changeset.
- Write the failing test first, at the level `rules/testing` fixes, and see it fail for the defect before the fix ([[skills/tdd]]).

### 35 · fix(desktop): a contract's ledger file is written by the payments sheet

**Constraints.**

- A changeset only where a user observes something no entry of this effort already says; otherwise extend nothing and say so in Notes ([[references/changesets]]).
- Write the failing test first, at the level `rules/testing` fixes, and see it fail for the defect before the fix ([[skills/tdd]]).

### 36 · fix(desktop): the app says plainly, in both languages, why it cannot start

**Constraints.**

- Rust tests run with `--test-threads=1` and a `CARGO_TARGET_DIR` of the implementer's own outside the worktree path (Windows path limit).
- A changeset only where a user observes something no entry of this effort already says; otherwise extend nothing and say so in Notes ([[references/changesets]]).
- Write the failing test first, at the level `rules/testing` fixes, and see it fail for the defect before the fix ([[skills/tdd]]).

**Notes.** No changeset: `a-damaged-settings-file-no-longer-stops-the-app.md`, ticket 17's entry, already tells the user the file is named in a message instead of a crash; this ticket changes how that message reads, not what the user is told happens.

### 37 · fix(desktop): a contract's reference and an import's collisions show only what they should

**Constraints.**

- A changeset only where a user observes something no entry of this effort already says; otherwise say so in Notes ([[references/changesets]]).
- Write the failing test first, at the level `rules/testing` fixes, and see it fail for the defect before the fix ([[skills/tdd]]).

### 38 · fix(desktop): a stopped launch names its file every time, and a failed commit leaves nothing open

**Constraints.**

- Rust tests run with `--test-threads=1` and a `CARGO_TARGET_DIR` of the implementer's own outside the worktree path (Windows path limit).
- A changeset only where a user observes something no entry of this effort already says; otherwise say so in Notes ([[references/changesets]]).
- Write the failing test first, at the level `rules/testing` fixes, and see it fail for the defect before the fix ([[skills/tdd]]).

**Notes.**

- No changeset. `a-damaged-settings-file-no-longer-stops-the-app.md` already says a file the app is not allowed to open is named in a message; a file that cannot be written at launch is the same message to the person. The held connections and the startup message are this effort's own unreleased work, so the open transaction and the capitals never reached a user.
- `Persisted::restored()` already committed through `unopenable`; its test (`a_missing_record_that_cannot_be_written_back_is_named`) passed before the fix and now pins it. The gaps were `settings::open`'s commit and the sync record's reconcile commit at launch, both now through `Persisted::commit_at_launch`.

### 39 · docs(desktop): the last contexts and rules match the code

**Constraints.**

- Nothing a user observes changes; no changeset.
- Write the failing test first, at the level `rules/testing` fixes, and see it fail for the defect before the fix ([[skills/tdd]]).

### 40 · fix(desktop): undoing a refund's change puts back what was recorded

**Constraints.**

- The human's ruling, verbatim: "my goal is once an actual intended change is done; it's undone by a new intened change; if a change is not intended then it can be mofified or deleted and gone to the prevous state; but if it's intened and part of the history then must undo it only by another change".
- Write the failing test first, at the level `rules/testing` fixes, and see it fail for the defect before the fix ([[skills/tdd]]).
- A changeset only where a user observes something no entry of this effort already says; otherwise say so in Notes ([[references/changesets]]).

### 41 · feat(desktop): a refund is a tab of the payment form, opened from the bar's plus

**Constraints.**

- The human, verbatim, first: "the refund button should be part of the action tray at the top with the search part and plus signt maybe since htis is a payment button it should show both optoins payment and refuend maybe it should and maybe use icon for plus icon similer to refuend bue the oppiste side in context to the used icon now for refuend".
- Then: "what i meant saprate buttons on the payment tray instead of just a plus and dropdown since the tray for actions".
- Then, which this ticket builds: "actuly i have a better solution the plus is returned and the two options become a two tabs inside the form instead".
- And: "the tab should be grayed out or a callout at top if this tab cannot refund/payment i'm not sure but the create button grayed out only it feels wrong find the best option".

**Notes.** Built in `_run` as a wave of one. Two earlier shapes, a menu behind the plus and two buttons in the bar, were built and replaced within this ticket at the human's word; the create control and the list shell are as they were before it. The changeset `refunds-are-recorded-from-the-ledger.md` now says where the refund is recorded.

The human then asked that a tab the contract does not take be greyed out or explained, not only the create button: it is dimmed with its reason, as every refused control here, and cannot be chosen. A contract never takes both kinds at once (a live one refunds only past its total, a terminated one takes no payment), so one tab is always the dimmed one.

The human found the dimmed tab's reason open as the form opened: the toggle group makes its first tab the one the keyboard enters by, so the surface's opening focus landed on the payment tab whatever was chosen. The reason now opens on hover and on a focus the reader moved there, never on the opening focus; a component test opens the form and finds no reason, then hovers and moves to the tab and finds it.

## Tickets dropped as obsolete

### 28 · fix(desktop): an imported refund is held to the same limit as one recorded by hand

Authoritative: [[efforts/854-bugs-and-edge-cases-across-the-app/spec]], and [[efforts/854-bugs-and-edge-cases-across-the-app/spec]]. Appended by converge round 1 (2026-10-07).

A refund that arrives in a file is weighed against the limit requirement 26 sets for the contract's state, the state the file gives it, so an import never leaves a live contract owing because of a refund.

Traces requirement 26 and criterion 26, and requirement 30.

- Workspace import refuses, naming the contract, a refund beyond `getRefundableAmount` for the contract as the file states it (live: surplus beyond the total cost less earlier refunds; terminated: received less refunds), counting held rows and the file's rows; a whole import's terminations, written last, are read as the file's status.
- Transfer router tests: a file refunding a live contract beyond its surplus is refused and writes nothing; the same refund on a contract the file states terminated goes through; `round-trip.test.ts` still passes.

**Constraints.**

- Write the failing test first, at the level `rules/testing` fixes, and see it fail for the defect before the fix ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]), unless the change has nothing a user can observe; say so in Notes if none.

**Notes.** Obsolete (review round 1, 2026-10-07): built and then withdrawn. Weighing an imported refund against the limit by state refused a state the app reaches on its own (a refunded terminated contract restored, requirement 27), so an export of it could not be imported back (requirement 30). The limit governs recording a refund; import keeps ticket 26's check that refunds stay within what was received.
