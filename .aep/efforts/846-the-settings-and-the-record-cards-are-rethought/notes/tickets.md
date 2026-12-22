# Settings and record cards, rethought: its tickets, with what proved each

## What proved it, ticket by ticket

### 01 · feat(design): the settings group and row, and the section switch carries icons

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The design package holds shadcn-svelte's `item` primitive and two blocks built on it, `settings-group.svelte` and `settings-row.svelte`, as the plan's *The settings area* section describes them. The section switch draws an icon before each label, and the settings area's four glyphs live in one window-only module that the switch and the command menu both read. No section uses the blocks yet.

Traces requirements 1 and 5, and the section-switch half of criterion 1.

- [x] `item` is added with `add item --cwd packages/design -y` (never `--overwrite`) and formatted; the design package's node tests (shape, typography, motion, icons) pass. *Verified: the commit adds `primitive/item/` only (the separator primitive the CLI prompted over was restored, not in the diff); design `node --test` printed pass 165, fail 0.*
- [x] `block/settings-group.svelte` takes `title?`, `footer?`, `rows` and `end?`; `end` is drawn after a separator, so its rows are always last; the group carries `data-settings-group`. *Verified: read `settings-group.svelte`: `title?`, `footer?`, `rows`, `end?` after a decorative `Item.Separator`, `data-settings-group`; `settings-group.svelte.test.ts` passes.*
- [x] `block/settings-row.svelte` takes `icon`, `name`, `value?`, `control?` (given `{ labelId }`) and `tone?: 'neutral' | 'error'`; it carries `data-settings-row` and `data-row-tone`; an error row draws its icon and name in the destructive colour. *Verified: read `settings-row.svelte`: `icon`, `name`, `value?`, `control?({labelId})`, `tone?`, `data-settings-row`, `data-row-tone`, error tone gives `text-destructive` to icon and name; covered by the group test.*
- [x] A component test in `packages/design/src/lib/block/tests/` renders a group with two rows and an `end` row and finds the end row last, the label id handed to the control, and the error tone on it alone. *Verified: `vitest run settings-group.svelte.test.ts section-switch.svelte.test.ts` printed 2 files, 11 tests passed (end row last, label id on the control, error tone on that row alone).*
- [x] `block/section-switch.svelte` takes `icon?` and draws it before the label, the label in a span; `capitalize.test.ts` and the switch's tests pass, and a new test finds an svg in every link given an icon. *Verified: the same run covers the switch: an svg first in every link given an icon, none without; capitalize.test is in the design node run (pass 165).*
- [x] `apps/desktop/src/lib/settings/glyph.ts` maps each of the four sections to its glyph (general `sliders-horizontal`, account `circle-user`, organization `users`, workspaces `building`); `settings/surface.ts` and `settings/component/area.svelte` both read it, and the switch in the area shows them. *Verified: `glyph.ts` maps the four sections; `surface.ts` and `area.svelte` import it; `vitest run app/tests/settings-area.svelte.test.ts` printed 30 passed, including the lucide-class check on the tabs.*

### 02 · feat(desktop): the general section reads as grouped rows

Blocked by: 01

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

General is drawn as three groups on the shared blocks: language and appearance, updates, diagnostics, each row with its icon, as the plan's mapping table gives them. Updates and diagnostics use labelled buttons with icons instead of icon-only chips. Ending soon stays where it is until ticket 10 moves it. The page's loading skeleton takes the grouped shape.

Traces requirements 1, 4 and 5, and criteria 1, 4 and 5 for the general section.

- [x] Every row in general has an icon and a name (`app/tests/settings-area.svelte.test.ts`). *Verified: integrated on 07, `vitest run app/tests/settings-area.svelte.test.ts src/lib/settings src/lib/organization/workspace` printed 9 files, 103 tests passed; the area test finds five rows in general, each with an svg and a name.*
- [x] Within each group in general, every button carries an svg or none does. *Verified: the same area test: every button-role element in each general group carries an svg or none does (the language and appearance radios are segments, not buttons).*
- [x] With `api.settings.set` rejected, choosing another language or appearance puts the old one back and the shared handler says why. *Verified: two tests in `settings/tests/page.svelte.test.ts` (in the 103): the toast reads `common.errors.io`, the language returns to `en`, the dark class is gone and light is pressed again.*
- [x] No button in general is named *save* other than ending soon's, which ticket 10 removes. *Verified: the area test (in the 103) finds no button named save in general other than ending soon's.*
- [x] `settings/component/page.svelte`'s skeleton draws grouped rows. *Verified: the page test with fake timers (in the 103) finds the skeleton drawn as groups of rows; desktop `pnpm run check` over the integrated tree printed 0 errors, 0 warnings.*

### 03 · feat(desktop): the account section reads as sign-in and security

Blocked by: 01

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The account section is drawn on the shared blocks in the order requirement 8 gives: the ownership offer where one stands, signed in as, password, and a last group whose one row is *sign out of this machine*, moved out of `identity.svelte`, in the error tone and not confirmed. *Sign out of other machines* stays as it is until ticket 09 replaces it with the machines group.

Traces requirements 1, 2 and 8, and criteria 1, 2 and 8 for the account section.

- [x] Account's groups appear in the order of requirement 8, with sign out of this machine last, in the error tone, with its icon, and opening no confirmation. *Verified: `vitest run app/tests/settings-area.svelte.test.ts organization/session/tests` printed 4 files, 48 passed: the order assertions end in `data-sign-out`; the last of five groups holds one error-toned row with an svg; its press fires the sign-out once and opens no dialog.*
- [x] Every row has an icon and a name; within each group buttons all carry an svg or none do. *Verified: the same run: every `[data-settings-row]` has an svg and a name, each group's buttons agree on svgs, and error rows are last in their group.*
- [x] The rail's account menu still signs out, and its behaviour is unchanged. *Verified: the same run: the unmodified rail account menu's sign-out item fires the event once and opens no dialog.*

### 04 · feat(desktop): sync shows its state at a glance

Blocked by: 01

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The organization section's sync group is a state row on the shared blocks showing one of five named states with its own icon and tone, the last time Turso was reached on a line of its own, and *sync now*. Syncing is read from a small in-flight count kept where every run passes, as the plan's sync table gives it. The callouts and their acts sit under the state row; *open Turso dashboard* gains an icon.

Traces requirement 12 and criterion 12.

- [x] `sync/activity.svelte.ts` counts runs through `syncWorkspaceNow` and is exported from `sync/ui.ts`; the button and autosync both pass through it. *Verified: `activity.svelte.ts` wraps `syncWorkspaceNow`'s body in `countRun`, `sync/ui.ts` exports `syncActivity`; grep finds the control (`query.ts`), autosync (`autosync.ts`) and startup (`startup/browser.ts`) all calling `syncWorkspaceNow`; `node --test` over sync status, workspace and autosync tests printed pass 18, fail 0, including the overlapping-runs count.*
- [x] `syncStatusOf` maps to the five states; `sync/tests/status.test.ts` covers each, including in flight over `synced` and over `neverReached`, and a problem keeping its state during a retry. *Verified: the same run: `status.test.ts` covers each of the five states, in flight over up to date and over not yet reached, a problem keeping its state during a retry, the tones and the en and ar words.*
- [x] `syncStandingSentence` splits into the state word and a last-reached line drawn whenever `lastReachedAt` is set. *Verified: the same run covers `syncStatusWord` and `syncLastReachedLine`, the line drawn whenever `lastReachedAt` is set.*
- [x] `organization/tests/standing.svelte.test.ts` drives each state and finds a distinct icon and tone, the last-reached line, *sync now*, and a callout under the state where one applies. *Verified: `vitest run organization/tests/standing.svelte.test.ts` printed 18 passed: a distinct glyph and tone per state, the last-reached line, the control (labelled *sync*, the act sync now, the human's 2026-09-17 naming kept), and each callout inside the row after the state word.*
- [x] The state's icon does not animate (the design package's motion test passes). *Verified: design `node --test src/lib/tests/motion.test.ts` printed pass 9, fail 0; the component test asserts no `animate-` class on the glyph.*

### 05 · feat(desktop): the Turso account reads as a connection, and the mark as a row

Blocked by: 04

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The owner's Turso group is one row naming the connection and its state on this machine, connected or not held here with an icon-bearing reconnect, and *forget Turso account* as its error-tone end row, confirmed with the revoke sentence it has today. The signature or seal group is a row with its preview, choose or replace, and *remove* as its end row, now confirmed.

Traces requirements 2, 5 and 13, and criteria 2, 5 and 13.

- [x] Owner whose machine holds the authority: the Turso row reads connected; forget is last, error tone, with an icon, and its confirmation names where to revoke the token. *Verified: `vitest run app/tests/settings-area.svelte.test.ts setup/tests/turso-account.svelte.test.ts tests/mark.svelte.test.ts` printed 3 files, 52 passed; "an owner holding the authority reads the turso account as connected, and forget last" finds the error-toned end row with its icon and the confirmation naming app.turso.tech.*
- [x] Owner whose machine does not: the row reads not held here, with reconnect carrying an icon; the pending and failed callouts sit under the row. *Verified: the same run: the not-held row reads not held here, reconnect carries `plug`, and the turso-account test finds the pending line and both callouts under the row (through the new `beneath` slot; design block tests 113 passed).*
- [x] The mark's remove is the group's end row, error tone, with an icon, and is confirmed before the mark is removed. *Verified: the same run: `mark.svelte.test.ts` finds remove as the end row, error tone with `trash-2`, and cancelling the dialog removes nothing.*
- [x] No button in either group lacks an icon where another in the same group has one. *Verified: the same run: "the turso and mark groups agree on glyphs within each group", held and not held, and the mark test's two buttons.*

### 06 · feat(desktop): leaving tells owner and member apart

Blocked by: 05

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The leaving group shows a member *disconnect this machine* with its consequence line, and an owner *hand over ownership* first, then disconnect, then *delete organization* last and set apart. Hand over is projected from the member act declaration and runs through the member host, as the plan's *Hand over ownership in the leaving group* says; its condition moves from `appliesTo` to `unavailable`, so it is shown refused with its reason where nobody can take it yet.

Traces requirements 2 and 14, and criterion 14.

- [x] As a member, the group holds disconnect alone, with its icon and consequence line. *Verified: `vitest run app/tests/settings-area.svelte.test.ts organization/member` printed 5 files, 161 passed; as a member and as a manager the leaving group holds disconnect alone, with `unplug` and its consequence line.*
- [x] As an owner, the group holds hand over, disconnect, delete, in that order; disconnect and delete are error-tone end rows; delete states nothing undoes it. *Verified: the same run: the owner's group holds hand over, disconnect, delete with tones neutral, error, error, the two error rows after the separator, each line its own and delete's saying nothing puts them back.*
- [x] Pressing hand over calls `memberHost.run('member.offerOwnership', record)` (a spy), and opens the existing offer form. *Verified: the same run: a spy on `memberHost.run` sees `member.offerOwnership` with the owner's record, and with the host mounted the offer form renders.*
- [x] `member.offerOwnership` with nobody offerable is shown refused with *nobody has set a password yet* on the owner's card and in the leaving group; `act/tests/act.test.ts` passes. *Verified: `node --test src/lib/act/tests/act.test.ts` printed pass 89, fail 0, including the refused offer on the card, the page and the command menu; the member directory test finds the sole owner meeting it refused with the reason.*

### 07 · feat(desktop): a workspace card says it is open, who holds it and what you may do

Blocked by: 01

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

Each workspace card keeps the disc and adds *open on this machine* in words, the member count with its icon, and the reader's own access worded as what they may do, from the session's workspace entry, as the plan's *The workspace card* gives it. The directory's heading takes the group's treatment and keeps its tray.

Traces requirements 1 and 16, and criterion 16.

- [x] `organization/workspace/tests/directory.svelte.test.ts` finds *open on this machine* on the open card only, the member count on every card, and the access word for full access, read-only, pinned and owner. *Verified: `vitest run organization/workspace/tests/directory.svelte.test.ts` printed 30 passed: the open words on the open card only, a member count with an icon on every card, and the owner, edit, read (read-only grant, and a full grant under a view-only role) and set-for-you access words.*
- [x] No card uses the words *full access* or *no access*. *Verified: the same run: the test "no card says full access or no access" passes for an owner and a member.*

### 08 · feat(desktop): a machine is named, listed, and signed out on its own

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The Rust half of the plan's *Signing out one machine*: the `machine_sign_out` and `machine_name` tables, the acknowledged mark in the local record, the check beside the epoch at resume and on the heartbeat, `end_machine`, row clearing in `end_elsewhere`, the machine's sealed name, `seen_at` refreshed hourly on the heartbeat, the list with no presence window, and the `session_machines` and `session_end_machine` commands gated `Own`.

Traces requirements 9, 10 and 11, and criteria 9, 10 and 11 at the store and session layers.

- [x] Two `OrganizationStore`s over one replica, each with its own `machine_id`: both machines are listed, this one first and flagged; another member's are absent; one seen 30 days ago is present; a nameless row lists `name: None`. *Verified: the full suite over 08 integrated on 11 (`cargo test -- --test-threads=1` in the run tree) printed 668 passed, 0 failed, 11 ignored; it includes `session::machine::tests::every_machine_signed_in_as_the_reader_is_listed_this_one_first`.*
- [x] A ends B; one heartbeat on B reaches `sign_out` with `signed_out_elsewhere`, and B's keyring entry is gone; A and a third machine are untouched; `session_epoch` and the vault are unmoved. *Verified: the full suite over 08 integrated on 11 (`cargo test -- --test-threads=1` in the run tree) printed 668 passed, 0 failed, 11 ignored; `heartbeat::tests::a_machine_signed_out_on_its_own_is_gone_after_one_heartbeat_and_back_with_its_password` checks the wall, the keyring, A and C untouched, epoch and vault unmoved.*
- [x] B signed in again with the same password stays signed in across the next heartbeat. *Verified: the same heartbeat test signs B in again through `join::admit` with the same password and finds it still in after the next beat.*
- [x] B closed when it was ended is refused at `resume` before its key is spent. *Verified: `a_machine_closed_when_it_was_ended_is_refused_at_resume_before_its_key_is_spent` (in the 668) files a key that opens nothing, so a check after spending would fail differently.*
- [x] Ending one's own machine is refused; `sent` is false against a server that answers nothing. *Verified: `this_machine_an_old_one_and_somebody_elses_are_not_ended_alone` and `ending_a_machine_offline_says_it_was_not_sent` (in the 668).*
- [x] `end_elsewhere` clears the reader from every other machine's row. *Verified: `ending_every_other_session_clears_the_reader_from_every_other_machine` (in the 668); `end_elsewhere` now takes the machine id.*
- [x] A machine with no name row is listed with `mayEndAlone: false`, and `end_machine` refuses it. *Verified: the listing test lists a nameless row with `mayEndAlone: false`, and the not-ended-alone test refuses it (with `DatabaseRefused` for now; ticket 09 gives it its own reason).*
- [x] The stored name does not contain the plaintext; an unchanged name is not rewritten; `machine/name.rs` trims and caps at 64. *Verified: `the_name_is_sealed_written_once_and_capped` and the three `machine::name::tests` (in the 668).*
- [x] `TABLES` holds 17; `complete_schema` creates both tables on a format-three replica lacking them; the format-two walk test passes its shape check; the `machine` column pin stays at four. *Verified: `store::tests::a_format_three_replica_without_the_machine_tables_gains_both` asserts 17 tables and the four-column `machine` pin; the format-two walk test passes.*
- [x] `cargo test` passes. *Verified: the full suite over 08 integrated on 11 (`cargo test -- --test-threads=1` in the run tree) printed 668 passed, 0 failed, 11 ignored; `cargo fmt --check` clean.*

### 09 · feat(desktop): the account section lists your machines

Blocked by: 03, 08

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The machines group replaces *sign out of other machines*: a row per machine with its name or the fallback, last seen and added, this machine first and marked; *sign out* on every other row, refused with its reason where the machine has not run this version; *sign out all other machines* as the group's end row. Both confirm, naming the machines, and keep today's offline sentence.

Traces requirements 9, 10 and 11, and criteria 9, 10 and 11 at the router and interface.

- [x] `organization.session.machines` and `organization.session.endMachine({ machineId })` exist as `procedure.member`; `organization/tests/router.test.ts` maps them to their commands and gates. *Verified: `node --test organization/tests/router.test.ts .../sessions.test.ts` printed pass 34, fail 0; the router test maps `session.machines` and `session.endMachine` to their commands and to `Gate::Own`, read as member.*
- [x] `useFetchMachines` and `useEndMachine` announce sent and pending as `useEndOtherSessions` does, in both locales. *Verified: the same run: `sessions.test.ts` covers `useEndMachine` announcing sent and pending in en and ar beside `useEndOtherSessions`.*
- [x] A component test finds this machine first and marked, a nameless machine as *a machine added {date}*, sign out on other rows only, a machine that has not run this version refused with *sign out all other machines* offered, and the confirmation naming the machine or machines. *Verified: `vitest run organization/session/tests/machines.svelte.test.ts app/tests/settings-area.svelte.test.ts` printed 44 passed: this machine first and marked, the nameless fallback, sign out on other rows only, a not-updated machine refused (`MachineNotUpdated`, en and ar) with sign out all other machines offered, and both confirmations naming their machines.*
- [x] `end-other-sessions.svelte` is deleted. *Verified: `ls organization/session/component | grep -c end-other` printed 0.*
- [x] [[rules/api-layer]]'s procedure counts include the two procedures. *Verified: read rules/api-layer: 115 procedures, 14 member, both new procedures counted.*

### 10 · feat(desktop): ending soon is set from the dashboard

Blocked by: 02

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The ending-soon section's header carries the control the plan's *Ending soon on the dashboard* describes, and with no contract in the window the header is still drawn with it. Every reader of the rank refreshes when it changes. The command menu finds it. It leaves general, with its component and test deleted, and [[rules/interface]]'s *Landing screen* says what was built.

Traces requirements 3, 6, 7 and 22, and criteria 3, 6, 7 and 22.

- [x] `dashboard/tests/landing.svelte.test.ts`: the header control changes the days through the mutation and the refetched data redraws the section and the band. *Verified: `vitest run dashboard/tests/landing.svelte.test.ts shell/tests/places.svelte.test.ts app/tests/settings-area.svelte.test.ts` printed 3 files, 48 passed; the landing test sends `settings.set({endingSoonNoticeDays: 61})` and the refetch fills the section and moves the band's figure from 4750 to 4900.*
- [x] With no ending-soon rank, the header is drawn with *none end within the next {n} days* and the control; an answer holding the rank fills it. *Verified: the same run: with no ending-soon rank the header reads none end within the next 30 days with the control, and typing 90 fills it in place.*
- [x] An invalid value marks its own field; a rejected write puts the old value back. *Verified: the same run: 0, empty and 2.5 each set `aria-invalid` with the message tied to the field and write nothing; a rejected write puts 60 back.*
- [x] Changing the days invalidates the contracts list and record keys as well as the dashboard's. *Verified: the same run: the readers invalidate the dashboard key, the contract list keys and a contract's record and schedule keys (the dashboard surface contributes `[keys.all, prefixOf('contract')]`; narrowed to the dashboard key the test failed).*
- [x] The palette offers ending soon, and `/?ending-soon` opens the control and clears the parameter. *Verified: the same run: `places.svelte.test.ts` offers `/?ending-soon` for "ending soon" in English and Arabic, and the landing test opens the control and replaces the address with `/`.*
- [x] General shows no ending-soon control; `settings/component/ending-soon.svelte` and its test are gone. *Verified: the area test (same run) finds no ending-soon text, number field or save button in general; `ls settings/component | grep -c ending` printed 0.*
- [x] *Landing screen* says a section may carry the control for the setting that defines it, and its header stands with no rows. *Verified: read rules/interface's *Landing screen*: a section may carry the control for its defining setting and its header stands with no rows.*

### 11 · feat(desktop): a workspace that is not open is reached over Turso

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The Rust half of the plan's *A workspace that is not open*: the pipeline client generalised into `organization/workspace/remote.rs`, and the `workspace_query` and `workspace_batch` commands with their refusals.

Traces requirement 15 and criterion 15 at the shell.

- [x] Against the loopback server: a statement goes to the signed record's hostname with the member's token. *Verified: `cargo test --lib remote lease backup proxy -- --test-threads=1` printed 53 passed, 0 failed, 1 ignored (the live test); it includes `a_statement_goes_to_the_records_hostname_with_the_members_token_and_leaves_no_file`.*
- [x] Values map as `database/proxy.rs` maps them, for integers past 2^31, reals, text, null and blobs. *Verified: the same run: `values_map_as_the_proxy_maps_them` compares against `execute_single_sql` for 1757000000000, -9007199254740993, reals, Arabic text, null, blobs and bound values.*
- [x] A batch runs between `BEGIN` and `COMMIT` and rolls back on a failing step; a single statement with transaction control is refused. *Verified: the same run: `a_batch_runs_between_begin_and_commit_and_rolls_back_on_a_failing_step` checks order, rollback, and transaction control refused with nothing sent.*
- [x] Refusals: no grant, a schema newer than this build, a schema behind it (*open it once on this machine*), and unreachable, each with its sentence; a 401 or 403 collects again once. *Verified: the same run: `a_workspace_with_no_grant_or_another_schema_is_refused_before_any_request`, `an_unreachable_turso_says_so_naming_the_workspace`, `a_refused_credential_is_collected_again_once`; the behind refusal is the new `workspaceNeedsOpening` (en and ar), and `workspaceBehind` for a read-only reader who cannot open it up to date.*
- [x] No file is created in the data directory by either command. *Verified: the hostname test compares the data directory's file list before and after: unchanged.*
- [x] The lease and backup still pass their tests over the moved client; `cargo test` passes. *Verified: the lease, backup and proxy tests are in the 53 above; the builder's full `cargo test -- --test-threads=1` printed 657 passed, 0 failed, 11 ignored.*

### 12 · feat(desktop): the transfer procedures take a workspace

Blocked by: 11

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

`databaseOf` on the context, `procedure.permittedIn`, and `transfer.get`, `importWhole` and `held` taking `{ workspaceId? }`, as the plan's *Router* and *TypeScript* bullets give them, with contract status computed at read when the workspace is not the open one.

Traces requirement 15 and criterion 15 at the router.

- [x] On two memory workspaces, A open and B with known records: `get({ workspaceId: B })` equals B's file, `get()` A's. *Verified: `node --test transfer/tests/router.test.ts api/tests/flags.test.ts` printed pass 34, fail 0; "a workspace that is not open exports its own file" finds `get({workspaceId:'south'})` equal to south's file and `get()` to north's.*
- [x] `importWhole({ workspaceId: B, ... })` adds to B and leaves A's file unchanged; `held({ workspaceId: B })` answers B's. *Verified: the same run: "an import into a workspace that is not open" adds to south, leaves north unchanged, requests no push, and `held({workspaceId:'south'})` answers south's.*
- [x] B read-only refuses import there while A's import passes; a flag pinned off in B alone refuses there; a workspace with no grant is refused. *Verified: the same run: read-only south refuses the import while north's passes; a flag pinned off in south alone refuses there; `west` is refused with `host.noGrant` and nothing is reached.*
- [x] A contract whose stored status is stale in B exports its derived status. *Verified: the same run: "a contract whose stored status went stale" exports `active` while the stored value stays `scheduled`.*
- [x] `api/tests/flags.test.ts` walks the new declaration; [[rules/api-layer]]'s counts and kinds name it. *Verified: the same run includes `flags.test.ts` (11) walking `permittedIn` over the three transfer procedures; rules/api-layer says six ways and recounts 113 procedures (2 `permittedIn`).*
- [x] Every list import, which passes no workspace, is unchanged. *Verified: the list imports call `held()` with no input; the builder's full desktop run printed node 1470/1470 and vitest 674/674, and svelte-check needed no call-site change.*

### 13 · feat(desktop): a workspace's file moves from its card

Blocked by: 07, 12

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

Every workspace card offers *export* and *import* for that workspace, gated by the reader's standing in it; the host runs them; the block below the cards is gone; the earlier-records callout stands above the cards, naming the workspace it fills. [[rules/interface]]'s *Export and import* says what was built.

Traces requirements 15, 17 and 22, and criteria 15, 17 and 22.

- [x] A card not open on this machine offers both acts; a read-only grant refuses import on that card while the open card's is offered. *Verified: `vitest run organization/workspace palette/tests/organization.svelte.test.ts` printed 4 files, 70 passed: a non-open card offers export and import, and a read-only grant there refuses its import while the open card's is offered.*
- [x] Export writes the card's workspace through the save dialog and reveals it; the import dialog names the workspace and confirms with its id. *Verified: the same run: export goes through the save dialog, `transfer.get({ workspaceId })` and reveal; the import dialog is titled with the workspace and confirms with its id.*
- [x] An unreachable Turso refuses an export of a workspace that is not open with the sentence from ticket 11, and nothing is written. *Verified: the same run: with `get` rejecting as unreachable the error is shown and neither the write nor the reveal is called (the sentence itself is ticket 11's, pinned by its Rust test).*
- [x] No transfer block is drawn below the cards; `transfer.svelte` is deleted. *Verified: the same run finds no block below the cards; `ls organization/workspace/component | grep -c ^transfer` printed 0.*
- [x] The callout stands above the cards, names the open workspace, passes its id, and with nothing open keeps its line and no act. *Verified: the same run: the callout sits above the cards, names the open workspace, passes `ws-1`, and with nothing open shows its line and no act.*
- [x] The palette offers both acts through `organization/palette.ts`; `act/tests/act.test.ts` passes. *Verified: `node --test src/lib/act/tests/act.test.ts` printed pass 91, fail 0; the palette test in the run above offers both and runs them on a non-open workspace.*
- [x] *Export and import* says a workspace's file moves from its card. *Verified: read rules/interface: *Export and import* says a workspace's file moves from its card, by any route, refused by the reader's standing in that workspace, and over Turso when not open.*

### 14 · feat(desktop): the list shell lays tiles in a grid

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The shell and the card can draw a grid: `columnsFor` with a cap of three, the column gap, the selection box aligned to the top, `record-card.svelte`'s `tile` layout with its `heading`, and `Cell.Status`'s labelled form. No list turns it on yet. [[rules/interface]]'s *List presentation* and *Status presentation* say what the grid and the labelled status are.

Traces requirements 18, 19 and 22, and criteria 18 and 22.

- [x] `columnsFor` unit tests: one, two and three columns at their widths, never four, the gap counted. *Verified: `node --test list/tests/columns.test.ts list/tests/keyboard.test.ts` printed pass 33, fail 0; columns covers 1, 2, 3, never 4, and 600px giving 1 while 612px gives 2.*
- [x] `listRows` packs three to a row; `list/tests/keyboard.test.ts` moves across and down three columns in both directions. *Verified: the same run: keyboard.test packs three per row and moves across and down three columns in LTR and RTL.*
- [x] A thousand-record harness with columns draws fewer cards than records. *Verified: `vitest run src/lib/list src/lib/design/cell` printed 9 files, 44 tests passed; list-grid.svelte.test draws under 1000 cells for 1000 records, three per drawn row.*
- [x] The grid and its skeleton both carry the gap. *Verified: the same list-grid test finds `gap-3` and three columns on both the grid and the skeleton.*
- [x] A tile renders its heading, status, facts and the actions control, and both action routes still open the same acts. *Verified: design `vitest run record-card.svelte.test.ts` printed 15 passed: a tile shows heading, labelled status, fact with icon and the control, and the menu button and the right-click menu list the same acts.*
- [x] `Cell.Status` labelled shows the icon and the word; unlabelled is unchanged. *Verified: `design/cell/tests/status.svelte.test.ts` (in the 44 above): labelled draws icon and visible word; unlabelled keeps the sr-only word and its class list.*

### 15 · chore(desktop): the four cards are judged on real data

Blocked by: 14

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

A prototype of the tenant, complex, unit and contract tiles, drawn on the development workspace's real records through the live queries, in Arabic and English, light and dark, at the widths that give one, two and three columns, fixes each concept's `recordHeight` and what each card holds. The finding is recorded as evidence and the heights in the plan are corrected.

Traces requirements 18 and 19, and criterion 19.

- [x] `evidence/prototypes/the-cards-on-real-data.md` records each card's content and height, with screenshots in both languages and appearances. *Verified: the commit adds `evidence/prototypes/the-cards-on-real-data.md` with 24 screenshots (three columns at 1300 in en and ar, light and dark; two at 1000 and one at 640 in en-light and ar-dark) plus the rejected unit tile, and the human's verdict on units verbatim; every capture measured each tile's natural height at the fixed value.*
- [x] The plan's grid table carries the heights the prototype fixed. *Verified: the commit's plan diff changes only the grid table's height cells: tenant 144, complex 120, contract 184, unit 64 staying a row.*
- [x] The prototype code is deleted, not promoted. *Verified: `ls apps/desktop/src/lib/prototype/` in the run tree lists only `switcher.svelte`, unchanged, and `git status --short` is empty; the commit carries no source file.*

### 16 · feat(desktop): tenants are a grid of cards

Blocked by: 15

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The tenant directory draws tiles in the grid with the content and height ticket 15 fixed: the name, national id and phone with their icons, and a chip per non-zero contract status count with its word.

Traces requirements 18 and 19, and criteria 18 and 19 for tenants.

- [x] `tenant/component/card.svelte` has its own test: every fact has an svg, every status chip shows its word, no chip for a zero count, *no contracts* when all are zero. *Verified: `vitest run src/lib/tenant` printed 5 files, 21 passed; `card.svelte.test.ts` finds an svg and `leading-5` on every fact, chips reading `1 defaulted`, `2 active`, `3 fulfilled`, no chip for a zero count, and *no contracts* with its glyph when all are zero.*
- [x] The directory passes `recordMinWidth` and the fixed height; search, filter, sort, selection, transfer menu and empty states still pass their tests. *Verified: the same run: the directory test at width 1000 finds a three-column grid of `data-layout=tile` rows 144 px high; the builder's full desktop run printed 88 files, 711 tests passed, covering search, filter, sort, keyboard, selection, the transfer menu and empty states.*

### 17 · feat(desktop): complexes are a grid of cards, and units keep their rows

Blocked by: 15

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The complex directory draws tiles with the content and height ticket 15 fixed: a complex's location and its non-zero unit counts. A complex's unit directory keeps its compact rows (requirement 18, narrowed 2026-10-02 at the human's word: units are reached through their complex or contract, and a tile spends space a unit does not need); its row shows the unit's status with its word and its occupant, as the evidence of ticket 15 gives it, at the row height it has.

Traces requirements 18 and 19, and criteria 18 and 19 for complexes and units.

- [x] The complex card has its own test: every fact has an svg, no count of zero. *Verified: integrated on 16 with the card on the shared `Cell.Fact`, `vitest run src/lib/complex src/lib/tenant` printed 12 files, 54 passed; `complex/tests/card.svelte.test.ts` finds an aria-hidden svg on every fact, no count of zero, and the singular and Arabic forms for 1, 2, 3, 11 and 100.*
- [x] The complex directory passes `recordMinWidth` and the fixed height; the unit directory passes neither and stays one column of rows, its status showing its word; both lists' behaviour still passes its tests. *Verified: the same run: the complex directory test finds `[data-layout=tile]` at `RECORD_TILE_MIN_WIDTH` and 120; the unit directory test at 1200px finds no tile and the words vacant and occupied in `[data-status-labelled]`; desktop `pnpm run check` printed 0 errors.*

### 18 · feat(desktop): contracts are a grid of cards that name their units

Blocked by: 15

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

Contracts draw as tiles wherever they are listed (the directory, a tenant's contracts, a unit's contracts), with the content and height ticket 15 fixed, and each card names the units the contract holds, read through `contract_unit` and gated on unit view.

Traces requirements 18 and 19, and criteria 18 and 19 for contracts.

- [x] `contract.getMany` returns the units' names, empty without unit view; its router test covers both. *Verified: `node --test contract/directory/tests/router.test.ts` printed pass 35, fail 0: names in numeric order, `[]` for a contract with none, one row per contract, and the `unitNames` key left off without unit view (absent rather than empty, as `tenantName` and `paymentCount` already are).*
- [x] `contract/component/record.svelte` as a tile: status with its word, every fact with an svg, payments only above zero, the units named. *Verified: integrated on 16 with the card on the shared `Cell.Fact`, `vitest run src/lib/contract` printed 9 files, 40 passed: the labelled status, an svg on every fact, units reading Room 2, Room 10, no payment count at 0 and 1 reading 1 payment.*
- [x] The three surfaces pass `recordMinWidth` and the fixed height; the rank filter and the other list behaviour still pass. *Verified: the same run covers the directory, tenant-contracts and unit-contracts surfaces passing `RECORD_TILE_MIN_WIDTH` and `CONTRACT_TILE_HEIGHT` (184) and the rank filter; desktop `pnpm run check` printed 0 errors.*

### 19 · feat(desktop): the ledger says how each payment was made

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

Ledger rows become two lines as the plan's *The ledger* gives them, with a glyph per method, and the method labels move into one shared map used by the ledger, the payment's details and its form.

Traces requirement 20 and criterion 20.

- [x] A payment with method, reference and note shows all three, with the method's glyph and word; one without shows date and amount alone. *Verified: `npx vitest run src/lib/payment` printed 8 files, 41 tests passed; the new ledger test finds the method word, its aria-hidden svg, the ltr reference and the note, and a bare row with no `[data-payment-how]` and no svg.*
- [x] Month headers and totals are unchanged; the period filter and sort still pass. *Verified: the same test finds two month-total headers for two months; `node --test payment/tests/router.test.ts selection/tests/router.test.ts` printed pass 35, fail 0.*
- [x] `payment/component/details.svelte` and `form.svelte` read the shared map; no second copy remains. *Verified: `grep -rnE 'methods\.(cash|bankTransfer|cheque|ejar)|methodLabel =' src` outside i18n and tests finds only `payment/method.ts`; details, form and receipt import it.*

### 21 · feat(desktop): a settings section is a grid of cards, and its detail folds

Blocked by: 06, 09, 10, 13, 22

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

Every settings section draws its groups as cards in a grid rather than one linear column, as the plan's *The section is a grid of group cards* gives it: `settings-grid.svelte`, `settings-group.svelte`'s `span` and its title and footer inside the card, and each of the four sections on the grid with the spanning groups the plan names; and `settings-row.svelte`'s `details`, an expander on the `collapsible` primitive, used for exactly the rows the plan's *Detail that few readers need folds under its row* names. Added mid-run at the human's word of 2026-10-02, and widened the same day by their words "the tabs remain the same but each section ... everything is a card": every tab's content is the cards the plan's *Everything in a tab is a card* names, components chosen by the context ticket 22 writes.

Traces requirement 1 and criterion 1 as revised on 2026-10-02.

- [x] A component test in `packages/design/src/lib/block/tests/` renders a grid of three groups, one spanning, and finds the spanning group marked to span both columns, the others not, and every group's title and footer inside its card. *Verified: design `vitest run src/lib/block/tests` printed 17 files, 120 passed, including `settings-grid.svelte.test.ts` (a spanning group marked to span both columns, the others not) and `settings-group.svelte.test.ts` (title and footer inside the card).*
- [x] `app/tests/settings-area.svelte.test.ts` finds each section's groups inside one `settings-grid`, the groups the plan names marked as spanning, and the ending groups last in source order. *Verified: desktop `vitest run app/tests/settings-area.svelte.test.ts` printed 48 passed: each tab's cards inside one `settings-grid`, the plan's groups spanning, the ending groups last in source order.*
- [x] Every card has its header inside it (title and line), rows with their meta line under the name, and its ending acts after a separator in the error tone on the act alone; the directories are not boxed. *Verified: the same area run checks every card's header inside it, rows with the meta line under the name, end acts after a separator in the error tone on the act alone, and the directories unboxed; seen so in the screenshots.*
- [x] Screenshots of the running app on real data, all four sections, English and Arabic, light and dark, at a width giving two columns and one giving one, are attached under `evidence/prototypes/` and the look is judged against [[rules/interface]]'s *The visual reference*. *Verified: 40 PNGs under `evidence/prototypes/settings-as-cards/`: all four tabs, en and ar, light and dark, at 1400px (two columns of 480) and 960px (one of 630), organization with its foot; taken over CDP in the human's running app on real data; four faults found on the first look (directory spacing, leaving lines, cut meta lines, paths in Arabic) were fixed before the final set.*
- [x] A component test finds a row with `details` closed by default with its value and control visible, the chevron's `aria-expanded` and `aria-controls` tied to the detail, opened by Enter and Space, and no animation under reduced motion; a row in a group's `end` takes no `details`. *Verified: the design block run above includes the details tests (closed by default with value and control visible, `aria-expanded` and `aria-controls`, Enter and Space, no `details` in an end) and `reduced-motion.svelte.test.ts`.*
- [x] The area test finds the four folded rows the plan names, and finds the sync state word, a problem callout, the machines list and every `end` act outside any collapsed region. *Verified: the area run (48 passed) finds the four folded rows and finds the sync state word, a problem callout, the machines list and every end act outside any collapsed region.*
- [x] [[rules/interface]] says a settings section is a grid of group cards, and when detail folds under a row. *Verified: read rules/interface: a *Settings section* section (line 163) says a settings section is a grid of group cards and when detail folds under a row; `validate.mjs` reported no failures.*

### 22 · docs(aep): a context says which component shows what

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

Added mid-run at the human's word of 2026-10-02: "what it seems to me is that you struggle on what ui primitive components or type to use in what place; so i want you to categorize the usage of each of the package/desgin components and when based on a reasrch on these types of components then create a context in aep here to point to what to use on ui desgin and make it an instruciton for you when you choose a compnent ot show data or actions in the app".

Every primitive in `packages/design/src/lib/primitive/` and every block in `packages/design/src/lib/block/` (and the app's own cells in `apps/desktop/src/lib/design/cell/`) is categorised by what it is for (showing data, showing status, taking an action, choosing a value, entering text, disclosing detail, interrupting, guiding, navigating, laying out), with when to use it, when not to, and the nearest alternative, grounded in cited research on what each kind of component is for in established design systems. The result is a context the agent reads before choosing a component, and the interface rule makes reading it binding.

Traces the human's request of 2026-10-02 (requirement 1 as widened that day, and requirement 22).

- [x] `evidence/research/what-each-kind-of-component-is-for.md` cites primary sources (at least Apple's HIG, Material 3, Microsoft Fluent 2, shadcn/ui and Radix docs, and two of IBM Carbon, Shopify Polaris, Atlassian, GOV.UK) for each kind of component the package holds. *Verified: read `evidence/research/what-each-kind-of-component-is-for.md`: Apple HIG (28 pages), Material 3, Fluent 2, shadcn/ui and shadcn-svelte, Radix and bits-ui, Carbon, GOV.UK and Atlassian, each kind of component with a finding; Polaris recorded as not checked (its component pages redirect).*
- [x] `.aep/contexts/desktop/components.md` exists with `paths` over the design package, the cells and every `.svelte` file in the app, and a `use-when` naming the choice of a component to show data or take an action; it names every primitive and block in the package (a check script or test lists the folders and finds each named), each with its category, when to use, when not to, and the alternative. *Verified: `.aep/contexts/desktop/components.md` carries the briefed `paths` and `use-when`; `node --test src/tests/components-context.test.ts src/tests/governance.test.ts` printed pass 6, fail 0, the first listing the primitive and block folders and finding every one named (34 primitives, 22 blocks, 11 cells).*
- [x] It carries a decision table from need to component (a value to set, a status to read, a list of records, detail few need, an act that ends something, a short choice of two to five, and so on), and each row names the component this repository already uses for it, with one file where it is used. *Verified: read the decision table: 27 rows from need to component, each naming the component in use and one file.*
- [x] [[rules/interface]] says a component is chosen by that context, and the context points back to the rule for look and placement; `node .aep/scripts/validate.mjs` passes and the index is regenerated. *Verified: `grep` finds the binding paragraph at rules/interface line 37, the context points back to the rule for look and placement; `validate.mjs` printed 562 artifacts checked, no failures, after `index.mjs`.*

### 23 · feat(desktop): a machine is signed out from its row's menu

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

Converge round one, gap A, decided by the human on 2026-10-02 ("Move it off the rows"). Each other machine's row in the account's machines card carries the record menu (the components context's *a secondary act on a record*) holding *sign out this machine*, confirmed as today and naming the machine; a machine that has not run this version shows it refused with its reason, and *sign out all other machines* stays the one error-tone act, last in the card.

Traces requirements 2 and 10 as decided 2026-10-02, and criteria 2 and 10.

- [x] `machines.svelte.test.ts`: no row carries an error-tone button; each other machine's row has a menu control named for it whose item signs it out after the confirmation naming it; this machine's row has no sign-out; a not-updated machine's item is refused with its reason. *Verified: `vitest run organization/session/tests/machines.svelte.test.ts app/tests/settings-area.svelte.test.ts` printed 2 files, 57 passed: no row button in the error tone, a menu named for each other machine whose sign out confirms naming it and ends it, no menu on this machine's row, and a not-updated machine's entry refused with its reason.*
- [x] The area test finds *sign out all other machines* the only error-tone act in the machines card, and last. *Verified: the same run: the area test finds the only error-tone row in the machines card is the last, *sign out all other machines*, with one destructive button in the card.*

### 24 · fix(desktop): a machine signed out on its own cannot act before its next heartbeat

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

Converge round one, gap B. `acting_row` checks the epoch alone, so a machine ended by `end_machine` can still take organization acts after a pull until its next heartbeat. The act path refuses once this machine's own sign-out count is past its acknowledged mark, as the heartbeat and resume already do, and sends it to the wall.

Traces requirement 10 and criterion 10.

- [x] A Rust test: B ended by A, B pulls, then an organization act on B is refused as signed out elsewhere before any heartbeat, and B reaches the wall; an act on A and on a third machine still runs. *Verified: the run tree's `cargo test -- --test-threads=1` over 24 integrated includes `a_machine_signed_out_on_its_own_is_refused_its_next_act_and_walled`: with no heartbeat, B's act after A's `end_machine` is refused with `SessionsEnded` and B reaches the wall (session and replica dropped, key forgotten, `signed_out_elsewhere`), acts on A and C still run; disabled, the builder saw it fail.*
- [x] `cargo test` passes. *Verified: the same run printed 669 passed, 0 failed, 11 ignored; `cargo fmt --check` exited 0.*

### 25 · fix(desktop): a workspace that is not open exports its units' derived status

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

Converge round one, gap C. Ticket 12 made a contract's status derived at read for a workspace that is not open; the unit sheet still exports the stored status, which can be stale in the same way. The unit sheet derives through `unitStatuses` when the workspace is not open, as the contract sheet does.

Traces requirement 15 and criterion 15.

- [x] `transfer/tests/router.test.ts`: a unit whose stored status is stale in a workspace that is not open exports its derived status; the open workspace's export is unchanged. *Verified: `node --test transfer/tests/router.test.ts` printed pass 24, fail 0; "a unit whose stored status went stale exports the status it derives now" (failing before the fix with A1 vacant, A2 occupied) exports south's A1 occupied and A2 vacant, leaves south's stored values stale, and north's open export keeps the stored value.*

### 26 · fix(desktop): every ending act's confirmation says what brings it back

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

Converge round one, gap D, and two stale strings. Requirement 2 asks each confirmation to state what ends and whether anything brings it back: forget the Turso account (reconnecting with the Turso consent brings it back) and sign out all other machines (each signs in again with the password) say so in English and Arabic. `standing.reconnectBelow` no longer says *the block below*, which a grid does not guarantee, and the area's comment naming a transfer beneath the workspaces directory is corrected.

Traces requirement 2 and criterion 2.

- [x] The forget and sign-out-all confirmations each name what brings it back, in both locales; their tests read the sentence. *Verified: `node --test i18n/tests/organization.test.ts` passes, reading in en and ar that reconnecting the Turso account brings it back and that the password signs each other machine in again; the turso-account, machines and area component tests read the new en sentences.*
- [x] No string or comment refers to a block below or a transfer beneath the directory. *Verified: `grep -rniE 'block below|transfer beneath' apps/desktop/src` outside the generated types printed 0 lines; `reconnectBelow` became `reconnectOnAccount`.*

### 27 · docs(aep): the rules, contexts and references say what was built

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

Converge round one, gap F: the statements the effort falsified are corrected in the effort. [[rules/interface]]'s *List presentation* describes the tenant (144) and contract (184) tiles beside the complex tile; *Search* no longer names a transfer beneath the workspace cards; *Loading* describes the settings skeleton as it is. [[contexts/desktop/organization]] says the transfer procedures answer for a named workspace through `permittedIn`, and with [[contexts/desktop/remote-sync]] describes one machine's sign-out (`machine_sign_out`, the acknowledged mark, the resume, heartbeat and act checks). [[references/shadcn-svelte]] records that CLI 1.7.0's `add <x> -y` prompts over an existing dependency and defaults to overwriting it, and the family count in it and [[rules/frontend]] is the folder count.

Traces requirement 22 and criterion 22.

- [x] Each statement above reads as built, with file and line quoted in the commit body. *Verified: the commit body quotes each correction with file and line: interface List presentation (278-309, tenant 144, contract 184, complex 120, Cell.Fact, units as rows), Search (332-333), Loading (1074-1075); organization context 157-163 (permittedIn, databaseOf) and 360-377 (one machine's sign-out); remote-sync 150-156; shadcn-svelte reference 7-8, 37-45, 133-138 and frontend 53-54 (34 families, the folder count); plan 160 and 217 (the row menu, dated).*
- [x] `node .aep/scripts/validate.mjs` passes and the index is regenerated. *Verified: `node .aep/scripts/validate.mjs` printed 567 artifacts checked, no failures; `index.mjs` ran.*

### 28 · fix(desktop): the act gate knows its machine and its member

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

Review round one, correctness. Two holes in ticket 24's act gate, each open only until the next heartbeat: (1) the session an owner gets by connecting to an existing organization (`setup/connect.rs`, `signing_in` with an empty `machine_id`) carries no machine id, so `ended_alone` always answers false and that machine acts after being signed out alone; (2) `open_session` raises the session's sign-out number with the record's acknowledged mark even when the record names the previous member, so a member who signs in where another was signed out alone can act after their own machine is ended. Also, defensively, `remote::batch` refuses a statement carrying transaction control, as `remote::query` does.

Traces requirement 10 and criterion 10 (and 15 for the batch).

- [x] A Rust test: an owner connected to an existing organization on B, B signed out alone from A, B pulls; B's next act is refused and walls before any heartbeat. *Verified: the run tree's `cargo test -- --test-threads=1` over 28 integrated includes `an_owner_connected_on_the_account_is_refused_its_next_act_once_signed_out_alone` (B refused with `SessionsEnded` and walled, A still acts); the builder saw it panic without the fix.*
- [x] A Rust test: member X signed out alone on M twice, X signs out, Y signs in on M; Y's other machine ends M; M's next act is refused before any heartbeat. The record's mark is used only when it names the signing-in member. *Verified: the same run includes `a_member_signed_in_where_another_was_signed_out_alone_is_refused_after_their_own` (Y's session opens at 0, not X's 2; M refused and walled after Y's machine ends it); it failed without the fix.*
- [x] A Rust test: a `workspace_batch` carrying `COMMIT` (or `BEGIN`, `ROLLBACK`) in a step is refused with nothing sent. *Verified: the same run includes `a_batch_with_a_step_that_opens_or_closes_a_transaction_is_refused_with_nothing_sent` (COMMIT, begin, ROLLBACK each `InvalidInput`, the request count unchanged).*
- [x] `cargo test` passes; `cargo fmt --check` clean. *Verified: the same run printed 672 passed, 0 failed, 11 ignored; `cargo fmt --check` clean.*

### 29 · fix(design): a settings row carries its own menu

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

Review round one, standards. Ticket 23 built the machines card's row menu from `primitive/dropdown-menu` and `primitive/tooltip` by hand, and exported the record card's internals (`recordMenuControl`, `asEntry`, `unavailableEntry`, `unavailableLook`) to do it, against [[contexts/desktop/components]]'s *A block before a primitive*. The row menu becomes a block concern: `block/settings-row.svelte` takes the row's acts and draws the quiet menu control and its entries (refused entries with their reason) itself, sharing what the record card draws through one place inside the design package, so the record card's internals stay private and the machines card draws the block. [[contexts/desktop/components]] names the case (the settings row's menu, one or more entries, a secondary act on a row of a growing list).

Traces requirements 2, 10 and 22 as decided 2026-10-02, and criteria 2, 10 and 22, with the components context.

- [x] `machines.svelte` imports no primitive menu or tooltip; it passes the row's acts to `settings-row`. *Verified: `grep -cE 'dropdown-menu|tooltip' machines.svelte` printed 0; the card passes `menu={menuOf(machine, name)}` to `SettingsRow`.*
- [x] `record-card.svelte` exports nothing beyond what it exported before ticket 23, or what it shares lives in one internal module of the design package that both blocks import. *Verified: `git diff 8842531b fdb63350 -- record-card.svelte` adds no export; the shared helpers and menu live in the internal `packages/design/src/lib/record-menu.svelte`.*
- [x] A design component test: a settings row given acts draws a menu control named for the row, its entries, and a refused entry with `aria-disabled` and its reason; the machines and area tests still pass. *Verified: design `vitest run settings-row.svelte.test.ts record-card.svelte.test.ts` printed 18 passed (control named for the row, entries in order, a refused entry with `aria-disabled` and its reason); desktop machines and area tests printed 57 passed.*
- [x] `contexts/desktop/components.md` names the settings row's menu in its dropdown-menu row, its *A block before a primitive* paragraph and its need table; `validate.mjs` passes and the index is regenerated. *Verified: read components.md: the settings row's menu in the dropdown-menu row, *A block before a primitive*, the settings-row row and a new need row; `validate.mjs` printed 569 artifacts checked, no failures.*

### 30 · fix(desktop): a sign-in reads the sign-out count it has just pulled

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

Review round two, correctness, two low findings the human chose to fix on 2026-10-02 ("Fix both now"). (1) A password sign-in at the wall (`session/command.rs` calling `join::admit` before `store.pull()`) reads this machine's `machine_sign_out` count from the replica as it last pulled, so a machine signed out alone and then signed in again by its password opens under a stale mark and is walled once more on its first act; the sign-in acknowledges the count as Turso holds it. (2) A record written before effort 828 with no `machine_id` resumes into a session with an empty id; `machine_registered` draws the id into the record but never into the session, so the act gate stays silent until the heartbeat; the session takes the id the record is given.

Traces requirement 10 and criterion 10.

- [x] A Rust test: X signs out on M by hand, X signs M out alone from A, X signs in on M with the password; X's first act on M runs and M stays signed in across the next heartbeat. It fails without the fix. *Verified: the run tree's `cargo test -- --test-threads=1` over 30 integrated includes `a_sign_in_acknowledges_a_sign_out_alone_its_own_pull_brought` (the session opens under the pulled count; with the read before the pull the builder saw it fail, "the session opened under 0"); `admit` discards a failed pull, so an offline sign-in still opens.*
- [x] A Rust test: a record with an empty `machine_id` resumes, the machine is drawn its id, then it is signed out alone from another machine; its next act is refused and walls before any heartbeat. It fails without the fix. *Verified: the same run includes `a_session_resumed_before_its_machine_had_an_id_is_refused_once_signed_out_alone` (failing without the replica.rs change, "M acted after it was signed out on its own").*
- [x] `cargo test` passes; `cargo fmt --check` clean. *Verified: the same run printed 674 passed, 0 failed, 11 ignored; `cargo fmt --check` clean.*

### 31 · feat(desktop): the settings cards stand in one column, and only an act is red

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The human's walk of 2026-10-02 (requirement 1 as revised that day). Every settings tab draws its cards one under the next in a single column, no two-column grid; the cards themselves stay as built. In a card's ending rows only the act's button takes the error tone; the row's glyph and name are neutral, everywhere a settings row ends something (sign out, forget, remove, disconnect, delete). The diagnostics card folds nothing: the log folder's full path is its meta line, and reveal is an icon-only button named by a tooltip (the components context's icon control with its words). The appearance row carries no sentence of explanation under it; the choice explains itself, and *system* says what it follows in its own tooltip.

Traces requirement 1 and 2 as revised 2026-10-02, and criteria 1 and 2.

- [x] The area test finds each tab's cards in one column (no two-column grid at any width) in source order. *Verified: integrated on 32, desktop `vitest run` printed 90 files, 765 passed; the area test finds every tab's cards in one column in source order, with no grid columns, container query or spans; the design column test passes (design block tests 123 passed).*
- [x] In every ending row of the area, the row's glyph and name carry no destructive colour and its button does; the design row test pins it. *Verified: the same run: a new area test walks every ending row in all four tabs, finding no destructive class on glyph or name and one red element per row, its button.*
- [x] The diagnostics card has no collapsible; its reveal is an icon button whose accessible name and tooltip say open log folder. *Verified: the same run: diagnostics has no fold or chevron, the whole path is its meta line, and reveal is an icon button whose name and tooltip read open log folder.*
- [x] The general tab shows no explanation sentence under language and appearance; the *system* choice has a tooltip saying what it follows, in both locales. *Verified: the same run: no explanation sentence under language and appearance, and *system* carries a tooltip in en and ar without overwriting its pressed state.*
- [x] Added by the human the same day ("also for the check for updates button needs to be just hte icon and the unkown needs to be not their in the update version"): *check for updates* is an icon button named by its tooltip, and the available-version row draws no *unknown*. *Verified: the same run: check for updates is an icon button with its tooltip, and the available-version row shows no value and no unknown before a check, then 0.15.0 once a check finds it.*
- [x] [[rules/interface]]'s *Settings section* and [[contexts/desktop/components]] say one column and the act-only tone; `validate.mjs` passes. *Verified: read rules/interface *Settings section* (one column, the button alone red, three folding rows, the icon control, no stand-in value) and the components context rows; `validate.mjs` printed no failures; desktop `pnpm run check` 0 errors.*

### 32 · feat(desktop): members are a grid of cards that say more

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The human's walk of 2026-10-02: "the members grid record needs to be a grid of 3 columns or 2 like the other records shows more data better". The organization tab's members directory lays its members as tiles in the list's grid (`columnsFor`, `RECORD_TILE_MIN_WIDTH`, up to three across), each a record card in the tile layout with its avatar, username, role badge and the facts a member has (whether a password is set, how many machines are signed in, how many workspaces they hold, and anything else the member read already answers), each fact with its glyph through `Cell.Fact`, at a fixed height that holds in Arabic. The member's acts and its sheet stay as they are. The roles directory keeps its rows.

Traces requirement 1 as revised 2026-10-02, and requirements 18 and 19.

- [x] A member card test: avatar, username, role badge, and every fact with an svg and its word; no count of zero. *Verified: `vitest run organization/member app/tests/settings-area.svelte.test.ts` printed 6 files, 175 passed; `member/tests/card.svelte.test.ts` finds the avatar, username, role badge, every fact with its svg and word (password, signed in or not, workspaces, joined), no zero drawn, and the Arabic forms for 1, 2, 3, 11, 100. The read answers whether a member is signed in, not how many machines, so the card says signed in or not (a count needs a roster change the ticket rules out).*
- [x] The members directory passes `recordMinWidth` and its fixed height; at width 1000 it lays three across; its search, sort, selection, acts and sheet still pass their tests. *Verified: the same run: the grid test at width 1000 finds three columns at `RECORD_TILE_MIN_WIDTH` and `MEMBER_TILE_HEIGHT` (188); search, sort, selection, acts and sheet tests pass.*

### 33 · feat(desktop): a workspace card says more and looks better

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The human's walk of 2026-10-02: "the workspaces grid card needs to be more informative and better looking". The workspace tile is redrawn as a record card in the tile layout at the same standard as the tenant, complex and contract cards: a glyph tile and the name on its heading with *open on this machine* as a badge, then facts through `Cell.Fact` with their glyphs (the members, shown as a small avatar stack with the count; the reader's access; and what else the workspace read already answers or can derive without a schema change, such as when it was made or its record counts where readable for the open workspace), at a fixed height that holds in Arabic. Its acts stay as they are.

Traces requirements 16 and 19, and criteria 16 and 19.

- [x] The directory test finds on each card its name, the open badge on the open one only, the member avatar stack with its count, the access word, and every fact with an svg; no count of zero. *Verified: integrated on 31 and 32 (the organization strings merged by hand: 32's member card strings kept, 33's `workspaceMade` added), desktop `vitest run` printed 90 files, 774 passed and node tests 1488 passed; the directory test finds the name, the open badge on the open card only, up to three member initials with the count, the access word, created {date}, every fact with an svg, and no line for a count of zero.*
- [x] The directory passes `recordMinWidth` and its fixed height; acts, export and import still pass their tests. *Verified: the same run: the directory lays 3, 2 and 1 across at 1000, 620 and 500px at `RECORD_TILE_MIN_WIDTH` and `WORKSPACE_TILE_HEIGHT` (174); acts, export and import tests pass; Rust `cargo test` 674 passed with the session's `created_at`; `pnpm run check` 0 errors.*

### 34 · feat(desktop): the update and folder icons move, and the seal is its own control

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The human's walk of 2026-10-02, verbatim: "the icon of update check needs to be rotating with anitmion while checking and the open log the folder icon needs to be look like it opend when clicked with animtion", and "the replace image button of seal; it should be the preview show if clicked it opens file system to replace it". The updates card's icon-only check button turns its `refresh-cw` glyph while a check runs (and stops when it answers); the diagnostics card's icon-only reveal shows a closed folder that opens (`folder` to `folder-open`, with a short transition) when pressed; both follow the motion tokens and do not move under `prefers-reduced-motion` (the glyph state still changes, without animation). The organization's signature or seal card drops its *replace image* button: the preview is itself a button, named for replacing the image, that opens the system's file picker; with no image yet, the same place is an empty preview that chooses one. Remove stays as the card's ending act.

Traces requirement 1 as revised 2026-10-02, and requirements 5 and 21.

- [x] A test: while a check is pending the check button's glyph carries the spin animation and `aria-busy`, and none once it answers; under reduced motion it carries no animation class. *Verified: `vitest run settings/tests/icon-motion.svelte.test.ts organization/tests/mark.svelte.test.ts`: the check glyph carries the spin and the button `aria-busy` while pending, none once answered, and no animation class under reduced motion.*
- [x] A test: pressing reveal swaps the closed folder for the open one with its transition, and under reduced motion swaps without one; the design package's motion test passes. *Verified: the same run: pressing reveal crosses the closed folder to the open one with its transition, and under reduced motion swaps with none; the design motion test and the desktop motion scan pass.*
- [x] A test: the seal card has no *replace image* button; its preview is a button whose accessible name says it replaces the image and which opens the file picker; with no image the empty preview chooses one; remove is still the confirmed ending act. *Verified: the same run: no replace image button; the preview is a button named replace image (choose image when empty) that opens the picker; remove is still the confirmed ending act.*

### 35 · docs(aep): the plan and the rules follow the human's walk

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The documents the walk's tickets (31 to 34) left behind are corrected: plan.md's *Everything in a tab is a card*, *The section is a grid of group cards* and *Detail that few readers need folds under its row* describe one column, the button alone red, three folding rows and the icon controls, with a dated note; [[rules/interface]]'s *List presentation* names the member tile (188) and the workspace tile (174) beside the others; the motion of the two glyphs and the seal's preview as its own control are where [[rules/interface]] and [[contexts/desktop/components]] would look for them.

Traces requirement 22 and criterion 22.

- [x] Each statement above reads as built, with file and line quoted in the commit body. *Verified: the commit body quotes each correction: plan.md 136, 172, 191, 212, 230, 238, 253 (dated notes, old text kept); rules/interface 187 (the two glyphs' motion, the seal's preview), 297 and 315 (member tile 188, workspace tile 174); components context 184 (two need rows); and, at integration, rules/frontend's *Motion* no longer calls the way in reducesMotion's one reader.*
- [x] `node .aep/scripts/validate.mjs` passes and the index is regenerated. *Verified: `node .aep/scripts/validate.mjs` printed 575 artifacts checked, no failures; `index.mjs` ran.*

### 36 · feat(desktop): the organization stamp is removed from its own picture

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The human's walk of 2026-10-02, verbatim: "the remove singtaure or seal section of the singtaure ore seal; needs to be integrated in into the parto f the iamge not a sapreate thing maybe a button or a thilng; also it should be named the section not "signature or seal" it should be "orgnizations stamp" or thing like that". The organization tab's signature-or-seal card is named *organization stamp* (Arabic *ختم المؤسسة*) in its title and wherever the app names it (the command menu, confirmations, receipts' wording that names the thing, the strings). Its separate remove row goes: removing is a small icon button on the stamp preview's corner (`trash-2` or `x`), in the error tone on the button alone, named by its tooltip, confirmed as today. The preview stays the control that replaces the stamp; with no stamp there is no remove button and the empty preview chooses one.

Traces requirement 1 as revised 2026-10-02, and requirements 2 and 5.

- [x] The card's title reads organization stamp in English and its Arabic in Arabic, and no string the user meets still says signature or seal; the i18n tests pass. *Verified: `node --test src/lib/i18n/tests/*.test.ts` printed pass 29, fail 0; `mark.svelte.test.ts` finds the title organization stamp and ختم المؤسسة, and no card text, label or string saying signature, seal or توقيع.*
- [x] A test: the card has no remove row; the preview carries a remove icon button named by its tooltip, red on the button alone, opening the confirmation; with no stamp there is none; pressing the preview still opens the picker. *Verified: `vitest run organization/tests/mark.svelte.test.ts app/tests/settings-area.svelte.test.ts` printed 63 passed: no remove row; a round `trash-2` button on the preview's corner, red alone, labelled and tooltipped remove organization stamp, opening the confirmation; none with no stamp; the preview still opens the picker.*
- [x] [[rules/interface]] and [[contexts/desktop/components]] say the stamp's remove sits on its picture; `validate.mjs` passes. *Verified: read rules/interface (*Settings section*, the stamp's remove as the one ending act that sits on its picture) and the components context's new row; `validate.mjs` printed no failures; desktop check 0 errors.*

### 37 · feat(desktop): a member card shows its facts as four tinted fields

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The human's walk of 2026-10-02, verbatim: "i like the information showen an d the icons on the members card in the org section; but the way their shown the place they are on; mabye there should be  on the card grid of tintied 4 filieds and thier icons and text on it thigns like that do your best desgin". The member card (ticket 32) keeps its heading (avatar, username, role badge) and its information, and lays the four facts as a 2 by 2 grid of tinted fields: each field a softly tinted rounded tile holding its glyph, a small muted label (password, machine, workspaces, joined) and the value under it (set or not yet; signed in or none; the count, or none; the date). The two facts that appear only when they apply (permissions of their own, offered the organization) sit as small badges at the card's foot. The fixed tile height is recomputed so English and Arabic hold it. The agent makes the design call (tint, spacing, type sizes) by [[rules/interface]]'s visual reference and [[contexts/desktop/components]].

Traces requirement 1 as revised 2026-10-02, and requirement 19.

- [x] The member card test finds four fields in a two-column grid, each with an svg, a label and a value, in both locales; the conditional facts as badges only when they apply; no count of zero drawn as a figure. *Verified: integrated on 36, `vitest run src/lib/organization app/tests/settings-area.svelte.test.ts` printed 24 files, 435 passed; the member card test finds four fields in a two-column grid, each with an svg, a name and a value, in en and ar; the conditional facts as badges only when they apply; a zero drawn as none.*
- [x] `MEMBER_TILE_HEIGHT` is recomputed and the directory's grid, search, sort, acts and sheet tests pass. *Verified: the same run: `MEMBER_TILE_HEIGHT` 228 and the directory's grid, search, sort, acts and sheet tests pass; i18n tests pass 29; check 0 errors.*
- [x] [[rules/interface]]'s *List presentation* describes the member tile as built; `validate.mjs` passes. *Verified: read rules/interface *List presentation*: the member tile as built; `validate.mjs` printed no failures.*

### 38 · feat(desktop): leaving holds the Turso account, and a button says its act without a repeated glyph

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The human's walk of 2026-10-02, verbatim: "maybe i find it odd using the same icon of the sectio ntitle and descripto in the action button; espclillly on the leaving section hand over owenrhips should be named transfer ownership and the button should be transfer and in red and without icon the same for disconnect and delete without the icon; also i find it odd mutliple things change the org; the leavilng section the turso account section all feels odd and the same thing meabye tusro account section shoud'nt be there since disconnect this meachine does the same from what i understand; also i like that the roles are orderd cards but the looks of them and not using icons feels odd they should match the cards that use icons ad badges like the members card"; then "the sync button should be the icon only with tooltip maybe"; and, asked about the Turso card, "Fold it into Leaving". (1) No settings button repeats the glyph its row or card already shows: a row's control is words alone, or an icon alone named by a tooltip, never the row's own glyph again (this binds every tab; [[rules/interface]] and [[contexts/desktop/components]] say so). (2) The leaving card: *hand over ownership* is renamed *transfer ownership* (Arabic to match) and its button reads *transfer*, red, no glyph; *disconnect this machine* and *delete organization* have red text buttons, no glyph. (3) The Turso account card goes: in the leaving card, for an owner, a Turso account row states connected on this machine or not held here (with *reconnect*), and *forget Turso account* is a red act there, confirmed as today. A member's leaving card is unchanged but for the button words. (4) The sync card's *sync* control is an icon button named by its tooltip, its glyph turning while a sync runs and still under reduced motion, as the update check's does (ticket 34).

Traces requirement 1 as revised 2026-10-02, and requirements 2, 13 and 14.

- [x] The area test walks every settings card and finds no button whose glyph is its row's or card's own glyph. *Verified: integrated on 36, 37 and 39, desktop `vitest run` printed 92 files, 793 passed; the area test "no button in the area repeats its row's or its card's glyph" walks all four tabs, owner and member, and failed when the builder put the unplug glyph back on disconnect.*
- [x] The leaving card reads transfer ownership with a red text *transfer*, and red text disconnect and delete, in both locales; the transfer still opens the offer form, refused with its reason where nobody can take it. *Verified: the same run: "an owner leaves by the transfer" and "the transfer reads in arabic" pass; the offer form opens, refused with its reason where nobody can take it.*
- [x] There is no Turso account card; an owner's leaving card holds the Turso row (connected, or not held with reconnect) and forget, confirmed; a member's has neither. *Verified: the same run: no Turso account card; the owner's leaving card holds the Turso row, transfer, forget (confirmed), disconnect, delete; a member's holds disconnect alone (`turso-account.svelte.test.ts` too).*
- [x] Sync is an icon button named by its tooltip, its glyph spinning with `aria-busy` while a sync runs and not under reduced motion. *Verified: the same run: `standing.svelte.test.ts` finds `aria-busy` and the spin while a sync runs and a still glyph under reduced motion; the area test finds the sync tooltip.*
- [x] [[rules/interface]] and [[contexts/desktop/components]] say all of this; `validate.mjs` passes. *Verified: read rules/interface *Settings section* (merged by hand with ticket 36's stamp paragraph) and the components context; `validate.mjs` printed 579 artifacts checked, no failures; node tests 1489 passed; check 0 errors.*

### 39 · feat(desktop): roles are cards like the members, in their order

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The human's walk of 2026-10-02 ("also i like that the roles are orderd cards but the looks of them and not using icons feels odd they should match the cards that use icons ad badges like the members card"). The roles directory keeps its rank order and draws each role as a card matching the member card (ticket 37): a glyph tile (`shield`) and the role's name on the heading with a badge counting who holds it, then tinted fields with glyphs for what the role can do (what it may change, what it may read, the people acts it holds, how many members), at a fixed height that holds in Arabic, in the list's grid in rank order. Its acts and sheet stay as they are.

Traces requirement 1 as revised 2026-10-02, and requirement 19.

- [x] A role card test: glyph tile, name, holders badge, every field with an svg, a label and a value, in both locales; no zero drawn as a figure. *Verified: integrated on 37, desktop `vitest run` printed 92 files, 789 passed; `role/tests/card.svelte.test.ts` finds the shield tile, name, holders badge, and four fields (reads, changes, people, organization) each with an svg, a label and a value in en and ar, with no zero figure; the fields carry the member card's classes.*
- [x] The roles directory passes its fixed height and lays the cards in rank order; search, sort, acts and sheet tests pass. *Verified: the same run: the roles directory lays the cards in the grid in rank order at `ROLE_TILE_HEIGHT` (196); search, sort, acts and sheet tests pass; node tests 1489 passed; check 0 errors.*

### 40 · feat(desktop): every dangerous act asks first

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The human's walk of 2026-10-02, verbatim: "make sure deangours actions have confirmation dialog even in domain records deletes have confirmation dialong and dangours actions". Every act in the application that deletes, ends, removes, signs out, disconnects, forgets or transfers something opens a confirmation (the design package's `confirm-dialog` or `delete-dialog`) naming what ends and whether anything brings it back, before anything is written: the domain records' deletes (tenant, complex, unit, contract, payment) from every route that offers them (the card menu, the context menu, the record page, the command menu, a selection's bulk delete), and every settings act of that kind (workspace delete, member remove, role delete, withdraw an offer, transfer ownership, the sign-outs including signing this machine out, disconnect, forget Turso account, delete organization, remove the organization stamp). A guard keeps it so: every act declared destructive (by its tone or kind in the act declarations) is found to confirm.

Traces requirement 2 as revised 2026-10-02, and criterion 2.

- [x] A test enumerates every act the act declarations mark destructive, across every concept and the organization, and finds each one confirms before it runs; it fails if one is added without. *Verified: integrated, desktop `vitest run` printed 94 files, 820 passed, including `act/tests/dangerous-acts-ask.svelte.test.ts` (22 passed): every error-tone act in every `acts.ts` holds a declared confirmation and, run through its host, opens a dialog and writes nothing; it failed with withdraw reverted to run on the press; the act type refuses an error-tone act with no confirmation (svelte-check failed without one).*
- [x] Component tests: for each domain record delete, from the card menu and from a selection, cancelling the dialog deletes nothing and confirming deletes; signing this machine out now asks first. *Verified: the same run: `delete-hosts.svelte.test.ts` (11) and `selection-delete.svelte.test.ts` (5) find, for tenant, complex, unit, contract and payment, that cancelling deletes nothing and confirming deletes, from the card menu and from a selection; signing this machine out now asks first in settings and in the account menu.*
- [x] [[rules/interface]] says every dangerous act asks first, with no exception; `validate.mjs` passes. *Verified: read rules/interface *Delete and confirm*: every dangerous act asks first, with no exception; requirement 2 carries the dated revision; `validate.mjs` printed no failures; node 1484 and design 160 passed; check 0 errors.*

### 41 · refactor(desktop): a card's tinted field is one cell

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The human's word of 2026-10-03: "follow the tinted files and things like that in the reocrds cards of domain data". Before four cards take it, the tinted field the member card (ticket 37) and the role card (ticket 39) each draw becomes one shared cell, `Cell.Field` beside `Cell.Fact` (glyph, small muted name, value in the stronger weight, `bg-muted`, `rounded-lg`, `px-3 py-2`, fixed leading, an empty value muted, an optional tone only where a value is a state), and both cards draw it. No visible change.

Traces requirement 1 as revised 2026-10-03, and requirement 19.

- [x] `design/cell/field.svelte` exists with a component test (glyph, name, value, muted empty value, RTL); the member and role cards import it and carry no field markup of their own. *Verified: `vitest run design/cell organization/member organization/role` printed 13 files, 183 passed; `field.svelte.test.ts` covers glyph, name, value, the muted empty value, the status tone, the hooks and RTL; both cards import `Cell.Field` and keep no field markup of their own.*
- [x] The member and role card tests pass unchanged; the components context names `Cell.Field`. *Verified: the same run: the member and role card tests pass unchanged; `node --test src/tests/components-context.test.ts` printed 3 passed with the cell named; `validate.mjs` no failures.*

### 42 · feat(desktop): the tenant card takes tinted fields

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The human's word of 2026-10-03: "follow the tinted files and things like that in the reocrds cards of domain data". The tenant card is redrawn in the member card's family: its heading as today, then its facts (national id, phone) and its contracts by status as fields, the name and any badge on the heading, each a `Cell.Field`, in a grid two across; its declared height recomputed and exported. Acts, routes and list behaviour unchanged.

Traces requirement 1 as revised 2026-10-03, and requirements 18 and 19.

- [x] The tenant card test finds its fields as `Cell.Field`s with a glyph, a name and a value, in both locales, with no zero drawn as a figure. *Verified: `vitest run src/lib/tenant` passes: `card.svelte.test.ts` (9) finds national id (ltr), phone and contracts as `Cell.Field`s with glyph, name and value in en and ar, the tint and fixed leading, a chip per non-zero status with its word or a muted *no contracts*, and no zero figure.*
- [x] The directory passes the recomputed height, and its list tests (search, filter, sort, keyboard, selection, acts) pass. *Verified: the same run: the directory's grid lays rows at `TENANT_TILE_HEIGHT` (196); the builder's full run printed node 1484 and vitest 827 passed; check 0 errors.*

### 43 · feat(desktop): the complex card takes tinted fields

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The human's word of 2026-10-03: "follow the tinted files and things like that in the reocrds cards of domain data". The complex card is redrawn in the member card's family: its heading as today, then its location, units, occupied and vacant as fields (a count of zero said in words, muted), each a `Cell.Field`, in a grid two across; its declared height recomputed and exported. Acts, routes and list behaviour unchanged.

Traces requirement 1 as revised 2026-10-03, and requirements 18 and 19.

- [x] The complex card test finds its fields as `Cell.Field`s with a glyph, a name and a value, in both locales, with no zero drawn as a figure. *Verified: `vitest run src/lib/complex` passes: the card test finds location, units, occupied (its status glyph and tone) and vacant as `Cell.Field`s with glyph, name and value in en and ar, a zero as a muted none, never a figure; a reader without unit view sees location alone.*
- [x] The directory passes the recomputed height, and its list tests (search, filter, sort, keyboard, selection, acts) pass. *Verified: the same run: the directory lays each row at `COMPLEX_TILE_HEIGHT` (196); the builder's full desktop run printed 95 files, 825 passed; check 0 errors.*

### 44 · feat(desktop): the contract card takes tinted fields

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The human's word of 2026-10-03: "follow the tinted files and things like that in the reocrds cards of domain data". The contract card is redrawn in the member card's family: its heading as today, then its reference, dates, units, cost per interval and payments as fields, the paid-of-expected ring kept where it reads best, the tenant and labelled status on the heading, each a `Cell.Field`, in a grid two across; its declared height recomputed and exported. Acts, routes and list behaviour unchanged.

Traces requirement 1 as revised 2026-10-03, and requirements 18 and 19.

- [x] The contract card test finds its fields as `Cell.Field`s with a glyph, a name and a value, in both locales, with no zero drawn as a figure. *Verified: integrated on 42, 43 and 45, desktop `vitest run` printed 95 files, 831 passed; the contract directory test finds period (across the row), number, units, cost (its cycle in the name) and payments as `Cell.Field`s with glyph, name and value in en and ar, a muted none for no units or payments, no zero figure, fields hidden without view, and the Arabic separator between unit names.*
- [x] The directory passes the recomputed height, and its list tests (search, filter, sort, keyboard, selection, acts) pass. *Verified: the same run: each tile at `CONTRACT_TILE_HEIGHT` (328), every line at leading-5, the ring at the foot beside paid of expected; the three surfaces' lists and rank filters pass; node 1484 passed; check 0 errors.*

### 45 · feat(desktop): the workspace card takes tinted fields

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The human's word of 2026-10-03: "follow the tinted files and things like that in the reocrds cards of domain data". The workspace card is redrawn in the member card's family: its heading as today, then its members (with the initials), the reader's access and when it was made as fields, the open badge on the heading, each a `Cell.Field`, in a grid two across; its declared height recomputed and exported. Acts, routes and list behaviour unchanged.

Traces requirement 1 as revised 2026-10-03, and requirements 18 and 19.

- [x] The workspace card test finds its fields as `Cell.Field`s with a glyph, a name and a value, in both locales, with no zero drawn as a figure. *Verified: integrated on 42 and 43, `vitest run src/lib/organization src/lib/tenant src/lib/complex` printed 36 files, 449 passed; the workspace directory test finds members (initials then the figure, or a muted nobody), your access and created as `Cell.Field`s with glyph, name and value in en and ar, and no zero figure.*
- [x] The directory passes the recomputed height, and its list tests (search, filter, sort, keyboard, selection, acts) pass. *Verified: the same run: the directory lays each row at `WORKSPACE_TILE_HEIGHT` (196) in both languages; columns, search, sort, acts, export and import pass; check 0 errors.*

### 46 · feat(desktop): the account's machines are one card, and its acts sit quietly in the headers

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The human's walk of 2026-10-03, verbatim: "in the contract cards the progress circle bar the num text inside it needs to be a little bit smaller; the change password button maybe can be a simple icon on the top right of the card i'm not sure or better a text simple milimst on the right side of the card; the account sectio machiens and this machine merge them which is better and simpley an otpoin to login out of the mecahine; also the sinout of all feels od to be a complete section". (1) The contract card's paid-of-expected ring draws its figure a step smaller, still readable and centred. (2) The password card has no footer act: *change* is a quiet text button at the card header's trailing edge (the start edge mirrored in Arabic), opening the same password surface. (3) The account's machines card and this machine card become one machines card: this machine first, marked, with its own row menu holding *sign out of this machine* (confirmed, ticket 40); every other machine as today. (4) *Sign out all other machines* is no longer an end row or a section: it is a small red text button (*sign out others*) at the machines card header's trailing edge, confirmed, naming the machines it ends, refused where there are none. `settings-group` gains a header action slot if it lacks one.

Traces requirement 1 as revised 2026-10-03, and requirements 2, 8 to 10 and 20.

- [x] The contract card test finds the ring's figure at the smaller size, in both locales. *Verified: integrated, desktop `vitest run` printed 95 files, 835 passed; the contract directory test finds `[data-ring-figure]` at the new `text-2xs` step (11px, added to the type scale and its table as rules/frontend asks) in en and ar, centred.*
- [x] The password card has no footer and no row button; its header carries a text *change* that opens the password surface. *Verified: the same run: the password card has no footer and no rows; its header's text *change*, named change password, opens the surface.*
- [x] The account tab has one machines card and no this-machine card; this machine's row menu signs it out after the confirmation; the header's red text *sign out others* confirms, naming the others, and is refused with its reason when there are none; there is no end row. *Verified: the same run: one machines card and no this-machine card or end row; this machine's row menu signs it out after the confirmation; the header's red *sign out others* confirms naming the others and is refused with its tooltip reason when there are none; the dangerous-acts guard passes.*
- [x] [[rules/interface]] and [[contexts/desktop/components]] describe the header action; `validate.mjs` passes. *Verified: read rules/interface and the components context (the header action); `validate.mjs` printed 586 artifacts checked, no failures; design 162 and 165 passed; check 0 errors.*

### 47 · feat(desktop): the organization stamp sits beside its name, its controls drawn with care

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The human's walk of 2026-10-03, verbatim: "the delete and add image in orgnization stamp feels ood the image neexsc on the righrt side no need to be under; and the button of delete and add a littilbe bit needs to be worked on; the workspaces card members showen feels odd (SA) 1 showing each member feels odd; also manage members in the workspaces the form looks bad the switch it needs to be a better looking maybe a page details like how records have pages record and dicreocty of members and at the top information". (1) The stamp card's image row lays as every other settings row does: the glyph and name at the start, the preview at the trailing edge (mirrored in Arabic) on the same line, never wrapped beneath the name at any width the settings column takes. (2) The replace and remove controls on the preview are reworked so they read as deliberate, not stuck on: consistent in size and shape with each other, aligned to the preview's corners within its bounds or on a quiet overlay that shows on hover and focus (always reachable by keyboard and visible to touch), replace keeping its tooltip with the preview still the control, and remove red on the button alone, confirmed as today. Make the call the way a careful designer would (Apple's photo and avatar editors are the reference), minimal and clear.

Traces requirement 1 as revised 2026-10-03, and requirements 2 and 5.

- [x] A test: the image row's preview sits in the row's trailing value slot on the name's line (the row does not stack), in both locales. *Verified: read at the orchestrator's call on the human's 'no need to be under' (under the card's header, not under the row's name; a render at 360 to 800px showed the row never stacked): the preview now sits in the card header's trailing action slot and the image row is gone; `vitest run mark.svelte.test.ts` printed 17 passed, the new test asserting the picture in `[data-settings-group-action]`, 0 rows and no separator, in en and ar, with and without manageMark.*
- [x] A test: replace and remove are each named by label and tooltip and reachable by keyboard, remove red on itself alone and opening the confirmation; with no stamp there is no remove; pressing the preview still opens the picker. *Verified: the same run: replace and remove are matching 24px discs inside the picture's trailing edge, each named by label and tooltip and in tab order; remove red on itself alone and opening the confirmation; no remove without a stamp; the preview opens the picker; the dangerous-acts guard and mark tests printed 39 passed together; desktop 841 passed, design 162.*
- [x] The commit body says how the two controls are drawn and why. *Verified: the commit body says the pair is two matching discs inside the picture's edge, always shown for keyboard and touch, and the picture top-aligned in the header so the title reads first.*

### 48 · feat(desktop): a workspace card counts its members without a stack of initials

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The human's walk of 2026-10-03 ("the workspaces card members showen feels odd (SA) 1 showing each member feels odd"). The workspace card's members field drops the avatar stack: it reads as the other tinted fields do, its glyph, its label and a value saying how many hold it (*no members* where none), so a single initials disc beside a 1 is never drawn. The card keeps its fixed height in both locales.

Traces requirement 1 as revised 2026-10-03, and requirements 16 and 19.

- [x] The workspace directory test finds no avatar in a card; the members field has its svg, its label and the count words, in both locales. *Verified: the workspace directory test 'the members field counts who holds it and draws nobody' runs in en and ar: no avatar in any card, the members field carries its svg, its label and the count words; `vitest run src/lib/organization/workspace` printed 3 files, 74 passed.*
- [x] The directory's fixed-height, acts, export and import tests pass. *Verified: the same file holds the fixed-height (196), acts, export and import tests, all passing; the child's full desktop run printed 95 files, 835 passed; check 0 errors.*

### 49 · feat(desktop): a workspace's members are managed on a page of its own

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The human's walk of 2026-10-03 ("manage members in the workspaces the form looks bad the switch it needs to be a better looking maybe a page details like how records have pages record and dicreocty of members and at the top information"). The workspace card's *members* act opens a workspace page the way a complex or tenant record opens its details page (`routes/complexes/[id]` and `lib/complex/component/details.svelte` are the pattern; a route under settings, with back to the workspaces section): at the top, what the workspace is (its name, open here or not, the reader's access, when it was made, how many hold it), in the record pages' header manner with the card's acts (rename, export, import, delete as allowed); below, a directory of the members who can hold it, in the members directory's manner, each with a well-drawn in-or-out control (the switch reworked, or a clearer control the components context names) and the *custom here* mark, saving as [[rules/interface]] says (at once per change, or under one save if the refusals need it). The refusals, their reasons, the owner and reader exclusions and the Rust checks are unchanged. The dialog it replaces goes, its tests moved to the page.

Traces requirement 1 as revised 2026-10-03, and requirements 16, 18 and 19.

- [x] A route test: the workspace card's members act navigates to the workspace page; back returns to the workspaces section; an unknown id says so. *Verified: `vitest run src/lib/organization/workspace` (page and directory tests): the card and its members act navigate to `/settings/workspaces/ws-2`; back returns to `/settings?section=workspaces`; an unknown id says it was not found; 5 files, 111 passed with the act guard.*
- [x] A page test: the header shows the name, the open badge where open, access, made date and holder count with glyphs; its acts are the card's, refused as there. *Verified: the page test: the header carries the name, the open badge where open, the holder count, access and made date, each with its glyph, and the card's acts but members, refused as there.*
- [x] A page test: every holdable member is listed with an in-or-out control named for the member; changing one grants or withdraws through the same mutation; the refusals and their reasons hold; the owner and the reader are not listed; custom here marks the tailored. *Verified: the page test: every holdable member has a large switch named for them with its state in words; each change writes once through `useChangeAccess` and a refused one is put back; the not-held and grantWorkspace refusals hold; the owner and the reader are not listed; custom here marks the tailored.*
- [x] No access dialog remains for a workspace; desktop vitest, node tests and `pnpm check` pass. *Verified: `access/component/dialog.svelte` and its test are deleted; integrated desktop check 0 errors, node and vitest passed; design check 0 errors, node and vitest passed; the dangerous-acts guard passes.*
- [x] [[rules/interface]] and [[contexts/desktop/components]] say a workspace's members live on its page; `validate.mjs` passes. *Verified: rules/interface (Record surface, Row activation, members and access) and contexts/desktop/components say a workspace's members live on its page; `validate.mjs` passes.*

### 50 · feat(desktop): a workspace page adds a member by search and shows its members as cards

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The human's walk of 2026-10-03, verbatim: "the details page of a workspace in the settings it should have a record search bar or feild that you search for a member then add them to the worksace and a grid of cards sohwen to existing members and have elipses as action for them regarding the workspace". The workspace page (ticket 49) drops its list of switches. (1) Under the header, a search field in the record directories' manner (the same search control the members and record directories use, or a combobox the components context names) finds members who can hold the workspace and are not in it, by username; choosing one adds them at once through the same grant mutation, refused with its reason as today (a reader without `grantWorkspace`, or holding it read only, gets the field refused or absent with the reason said). With nobody left to add, the field says so. (2) Below, the members in the workspace as a grid of member cards in the members directory's look (the member card's glyph tile or avatar, username, role badge, tinted fields; reuse the member card component if it fits, at its fixed height, `columnsFor` and `RECORD_TILE_MIN_WIDTH`), with the *custom here* mark where tailored and an empty state when nobody holds it. (3) Each card carries the ellipsis record menu (`RecordMenu`) with the acts that concern this workspace: *remove from workspace* (red, confirmed, since it ends access: ticket 40's rule), *tailor access here* (opening that member's tailoring for this workspace where it lives today), and *open member* (their sheet or card in the members section); each refused with its reason as the router would. The owner and the reader are not cards here, as today.

Traces requirement 1 as revised 2026-10-03, and requirements 2, 16, 18 and 19.

- [x] A page test: the search field lists only members who can hold the workspace and are not in it, filters by username, and choosing one grants through the access mutation; a refused grant says its reason; a reader who cannot grant meets no usable field and the reason; with none left to add it says so; in both locales. *Verified: `vitest run page.svelte.test.ts` printed 26 passed: the find-a-member field (a command list in a popover, drawn as a search field) lists only members who can hold the workspace and are not in it, filters by username, and choosing one grants at full access through `useChangeAccess`; a refused grant shows its reason; a reader without grantWorkspace or holding it read only meets a dimmed field with the reason; nobody left is said; en and ar.*
- [x] A page test: the holders render as a grid of member cards (fixed height, `recordMinWidth`) with username, role badge and tinted fields, *custom here* on the tailored, and an empty state with no holders; no switch remains on the page. *Verified: the same file: holders render as member cards at `MEMBER_TILE_HEIGHT` in the columns grid with username, role badge, fields and custom here; an empty state with no holders; no `role=switch` remains.*
- [x] A page test: each card's ellipsis menu holds remove from workspace (red, confirmed before it withdraws), tailor access here and open member, each refused with its reason where the reader may not; the dangerous-acts guard passes. *Verified: the same file: each card's menu holds open member, tailor access here (refused without overrideMember or for a member at or above the reader) and remove from workspace (red, confirmed before it withdraws, refused without grantWorkspace); `dangerous-acts-ask` printed 24 passed with `declareHolderActs` registered.*
- [x] Desktop check, node and vitest; design tests; eslint and prettier on changed files. *Verified: orchestrator's run of `vitest run src/lib/organization src/lib/act`: 25 files, 435 passed; child's desktop check 0 errors, node 1485 and vitest 853 passed; design check 0 errors, 168 and 164 passed; eslint and prettier clean.*
- [x] [[rules/interface]] and [[contexts/desktop/components]] say the page adds by search and lists members as cards with a menu; `validate.mjs` passes. *Verified: rules/interface (Record surface; Members and access) and contexts/desktop/components (command, switch, the need table) updated; `validate.mjs` printed 590 artifacts checked, no failures.*

### 51 · feat(desktop): a workspace's members are a directory, added in a sheet and edited in one

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The human's walk of 2026-10-03, verbatim: "in the workspace details page the top bar needs to be like and records directory view and the plus is what opens a sheet and the user simlier ot the contract choooses members then adds them to the list and completes the addtion or something simlijer; for elispases the card in a workspaces when clicked it should open the tailor acess here; and the options in the card on the workspace view details should be edit permissions, remove; where edit permissions is only permissions on that workspace switches on a sheet; where open member is no longer there; so in a workspace the details page it has a searchbar filter,sort add button on the tray; then grid of cards like now; a card when clicked it opens the edit permissions option sheet; and the eliapess show edit permissions and remove options only; the edit permissions is a sheet with the permissions for this workspace only swtiches to edit and it sayss it is an override on the org and role pemirsisons for this workspace; and the plus button opens a form or sheet and a search filed that dropdown filtered with the searched and added muliipjle members; it only shows members that are not in the workspace and simply add them to the workspace to complete the operation". The workspace page (tickets 49, 50) keeps its header of facts and acts and replaces the find-a-member field: (1) its members are a record directory in the record directories' manner, the same tray (`DirectoryTray`: search filtering by username, sort, and the plus as the add act) over the grid of member cards, as a record page that holds a directory draws one. (2) The plus opens an edge sheet in the form surface's manner, as the contract form chooses its tenant: a search field whose dropdown lists only members not in the workspace, filtered by what is typed; choosing adds the member to a list of chosen members in the sheet (each removable before saving); the sheet's one save grants them all, refused with its reason as today (a reader without `grantWorkspace` or holding it read only has the plus refused with the reason). (3) Pressing a card opens *edit permissions* for that member here. (4) A card's ellipsis menu holds only *edit permissions* and *remove* (red, confirmed, as ticket 50); *open member* goes. (5) *Edit permissions* is a sheet of this workspace's permissions only, as switches, saying in its description that they override the organization's and the role's permissions for this workspace; it saves through the tailoring mutation the member's card uses today, refused as there (no `overrideMember`, or a member at or above the reader).

Traces requirement 1 as revised 2026-10-03, and requirements 2, 16, 18 and 19.

- [x] A page test: the members directory has the tray with search (filters by username), sort, and the plus; no find-a-member field remains; the grid and empty state as ticket 50. *Verified: `vitest run page.svelte.test.ts` printed 35 passed: the members directory has the DirectoryTray with search by username, sort and the plus (CreateControl); no find-a-member field remains; grid and empty state hold.*
- [x] A page test: the plus opens the add sheet; its search lists only members not in the workspace, filtered; choosing adds to the chosen list and removes from the dropdown; a chosen member can be taken off; save grants every chosen member and closes; a refusal says its reason; the plus is refused with its reason for a reader who cannot grant; en and ar. *Verified: the same file: the plus opens the add sheet (a FormSurface with a command-in-popover search, as the contract picks its tenant) listing only members not in the workspace, filtered; chosen members join the sheet's list, leave the dropdown and can be taken off; one save grants them all through `useChangeAccess`, a refusal keeps the rest listed with its reason; the plus is refused with its reason without grantWorkspace, read only, or with nobody left; en and ar.*
- [x] A page test: pressing a card opens edit permissions for it; the menu holds exactly edit permissions and remove; remove asks first; open member is absent; the dangerous-acts guard passes. *Verified: the same file: pressing a card opens edit permissions; the menu is exactly edit permissions and remove; remove asks first; open member is absent; orchestrator's `vitest run src/lib/organization src/lib/act`: 26 files, 449 passed, the dangerous-acts guard among them.*
- [x] A sheet test: edit permissions lists this workspace's permission switches only, its description says they override the organization's and the role's permissions here, saving writes through the tailoring mutation, and it is refused with its reason where the reader may not. *Verified: `permissions-sheet.svelte.test.ts` printed 5 passed: this workspace's switches only, its description saying they override the organization's and the role's permissions here, saving through `useSetWorkspaceOverride`, refused as the router would.*
- [x] Desktop check, node and vitest; design tests; eslint and prettier on changed files; [[rules/interface]] and [[contexts/desktop/components]] say all this; `validate.mjs` passes. *Verified: child's desktop check 0 errors, node 1485 and vitest 867 passed; design check 0 errors, 168 and 164; eslint and prettier clean; rules/interface and contexts/desktop/components updated; `validate.mjs` printed 591 artifacts checked, no failures.*

### 52 · feat(desktop): members are added to a workspace from one checklist

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The human's walk of 2026-10-03, verbatim: "option in the workspace members section in the details page of a workspace; the add sheet desgin feels odd first when a member is choosen they just removed from the dropdown added in a free from list yet the dropdown remains; try to find the best way to add a member using the plus even if it's not a sheet try to find the best option". The add sheet of ticket 51 had a search dropdown and, apart from it, a list of the chosen; a chosen member vanished from the dropdown into the other list while the dropdown stayed open. The design call (Apple's *add people* pickers and Contacts' multi-select are the reference; minimal, one place to look): the plus still opens the edge sheet (every write surface is the edge panel), and the sheet holds one list. At its top a search field; below it every member not yet in the workspace, always shown (no dropdown, nothing to open), filtered in place by what is typed, each row the member's glyph or avatar, username and role badge, with a check at the trailing edge. Pressing a row (or Space on it) checks or unchecks it; a checked row stays where it is, marked, so nothing jumps between lists. Rows are a listbox with `aria-multiselectable` (or checkbox rows), arrow keys moving between them. The footer's one button reads *add 1 member* / *add N members* (Arabic plural forms), disabled with none checked; saving grants them in order, closes on success, and on a refusal keeps the sheet open with the reason, those granted gone from the list and the rest still checked. With nobody left to add the sheet says so (and the plus's refusal for a reader who cannot grant stays as ticket 51). The chosen list and the dropdown go.

Traces requirement 1 as revised 2026-10-03, and requirements 2, 16 and 18.

- [x] A sheet test: the list shows every member not in the workspace without opening anything; typing filters it by username in place; with nothing matching it says so; with nobody left it says so. *Verified: add-sheet.svelte.test.ts: every candidate listed in an aria-multiselectable listbox with nothing to open; typing filters in place; no-match and nobody-left empty states*
- [x] A sheet test: pressing a row and pressing Space on it toggle its check, the row staying in the list and in place; arrow keys move between rows; no second list or dropdown exists. *Verified: add-sheet.svelte.test.ts: click and Space toggle a row which stays in place; roving focus with arrows, Home, End; one listbox, no popover or chosen list*
- [x] A sheet test: the button counts the checked in both locales and is disabled at none; save grants each in order and closes; a refusal keeps the sheet with its reason, the granted gone and the rest checked. *Verified: add-sheet and page tests: button counts in en and ar plural forms, disabled at none; save grants in list order through useChangeAccess and closes; refusal keeps the sheet with its reason, granted gone, rest checked*
- [x] Desktop check, node and vitest; design tests; eslint and prettier on changed files; [[rules/interface]] and [[contexts/desktop/components]] describe the checklist; `validate.mjs` passes. *Verified: check 0 errors; node 1485, vitest 879; design 168/164; eslint and prettier clean; interface rule and components context describe the checklist; validate 592 artifacts pass*

### 53 · feat(desktop): the settings directories show a few rows of cards and scroll

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The human's walk of 2026-10-03, verbatim: "in settings members and roles each one should havea 4x4 cards as masx then more will result in a scorlling area for that directory of records", then "what i mean by 4x4 i meant 4 cards on a 2 columns grid". In the settings page's members and roles sections, each directory lays its cards in a two-column grid (one column only where the settings column is too narrow for two at the card's minimum width) and shows four cards at most, two rows; more cards scroll inside the directory's own bounded area, not the settings page. The height is computed from the fixed card height and the grid gap (exactly two rows, no half-cut card unless that is the deliberate cue that more is below; prefer a quiet fade or the scroll area's own affordance). The tray (search, sort, plus) stays above the scroll area, outside it. The scroll area is the design package's scroll primitive or the directory's existing virtualised scroller bounded by height, keyboard reachable, honouring reduced motion and RTL. Fewer than four cards shows no empty scroll space: the area is as tall as its cards. The workspace page's members (ticket 51) and the workspaces section follow the same cap if they share the component; say in the commit which surfaces carry it.

**Revised 2026-10-03** by the human: "same thing also for thew orkapces seed workspaces and make the seeding part of the seed script; also make the workspaces under settings directory have 4 cards on a 2 column grid after that it goes to a scrolling area also when i said 4 cards for all priori requirements and this requirement of workspaces what i meant is not restricted on the reponsivines becuase i know it becomes 3 columns grid whne the screen is binger and 1 column when it's mobile size ; for mobile size 2 cards then becomes an area of scroll; for mid screen 2 columns become 4 cards meaning 2x2; for full screen 3x3 cards 9 cards then becomes scorllable area". So the columns stay responsive and are not forced to two: at one column two cards show (two rows), at two columns four (two by two), at three columns nine (three by three), and past that the grid scrolls in its own area. The workspaces directory in settings carries it as well as the members and roles directories. Where this paragraph and the one above disagree, this one holds.

Traces requirement 1 as revised 2026-10-03, and requirements 16 and 19.

- [x] A test: the members directory lays its cards in two columns; with more than four members the grid sits in a bounded scroll area whose height is two rows of the fixed card height plus the gap, and the tray is outside it; with few members the area is no taller than its cards. *Verified: member/tests/directory.svelte.test.ts: at 3, 2 and 1 across the grid is a named region with max-height of 3, 2 and 2 rows plus gaps, the tray before and outside it, the fade showing while more is below; few members leave no extra height*
- [x] The same for the roles and the workspaces directories, and the visible rows follow the live column count (two rows at one or two columns, three at three). *Verified: role and workspace directory tests repeat it at 1, 2 and 3 across, rows following the live column count (rowsInView = max(2, columns)); the workspace page's members are unbounded*
- [x] Keyboard focus moving to a card below the fold scrolls it into view; the area is named for screen readers; RTL and reduced motion hold. *Verified: focus on a card scrolls it into view instantly with nearest alignment and a press does not; the region is named by its legend; Arabic RTL uses logical classes only*
- [x] Desktop check, node and vitest; design tests; eslint and prettier on changed files; [[rules/interface]] and [[contexts/desktop/components]] say it; `validate.mjs` passes. *Verified: check 0 errors; node pass and vitest 890; design 168/164; eslint and prettier clean; interface rule and components context say it; validate passes*

### 54 · chore(desktop): the seed fills the organization with roles, members and workspaces

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The human's walk of 2026-10-03, verbatim: "also seed roles; and make roles  and members seedning part of the seed script". `pnpm db:seed` (`apps/desktop/scripts/seed.ts`) seeds the organization as well as the workspace records. Member and role rows are signed and carry sealed keys, so no script can write them: only a signed-in owner's running app holds the keys. The seed therefore reaches the running development app and calls its own commands, the way the orchestrator seeded by hand on 2026-10-03: over the webview's remote debugging port (Chrome DevTools Protocol, `Runtime.evaluate` of `window.__TAURI_INTERNALS__.invoke('plugin:organization|...')`), using `role_create` (`name`, `mask`, `afterRoleId`; a custom role goes below the manager and above the member, so chain each new role after the previous one starting from `manager`), `invitation_member_create` (`username`, `roleId`, `overrideMask`, `workspaces: [{id, access}]`, access `full-access` or `read-only`), `role_assign`, `role_list`, `member_list`, and the workspace list for the grants. It seeds a dozen custom roles with masks between the member and manager presets, and around thirty members across the presets and custom roles, some granted the current workspace full or read only and some not. It is safe to run twice: a username or role name already there is skipped, not an error. The development launch opens the debug port (on Windows the `WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS=--remote-debugging-port=<port>` environment, set by `scripts/tauri-with-env.mjs` for `dev` only, never for `build`); where no app answers on the port, or nobody is signed in, or the platform's webview has no such port (macOS, Linux), the organization step says so plainly and the records seed still runs. A flag (`--records-only` / `--organization-only`, or the repo's existing argument manner) picks one half. Nothing ships: the code lives in `scripts/` and the launch change is dev-only.

**Revised 2026-10-03** by the human: "same thing also for thew orkapces seed workspaces and make the seeding part of the seed script". The seed also creates about a dozen workspaces through `workspace_create` (each a hosted Turso database on the owner's account, said so in its output; names already present skipped; refused plainly on a machine that is not the owner's) and grants a few members into each through `workspace_grant`, some read only, one left with nobody; held grants skipped. Order: roles, members, workspaces, grants.

Traces requirement 1 as revised 2026-10-03.

- [x] A node test of the organization seed's plan (with the invoke stubbed): it chains role creation from the manager, creates the members with their roles and grants, creates the workspaces and grants members into them, skips names already present, and reports an unreachable app or a signed-out one without failing the records seed. *Verified: scripts/tests/organization.test.ts: 16 pass with invoke stubbed: role chain from manager, members with roles and grants, workspaces and grants in order, skips existing names, unreachable, signed-out and non-Windows cases resolve without failing the records seed*
- [x] `scripts/tauri-with-env.mjs` sets the debug port for `dev` on Windows and never for `build`; a test or the commit body shows it. *Verified: scripts/tests/debug-port.test.ts: 5 pass: dev on win32 sets the WebView2 debug port, build never does*
- [x] Run against the running app (the orchestrator does this), a second run creates nothing new and says so. *Verified: orchestrator, live app 2026-10-03: first run made 4 roles, 30 members, Al Rawdah Court and 33 grants; second run printed 'the organization already holds the 12 roles, 30 members, 12 workspaces and their grants, so nothing new was made'*
- [x] Desktop check and node tests; eslint and prettier on changed files; the remote-sync or organization context names the seed's organization step and why it goes through the app; `validate.mjs` passes. *Verified: check 0 errors; node 1506 and vitest 879 pass; eslint and prettier clean; organization context names the seed's organization step; validate passes*

### 55 · feat(desktop): the workspace menu scrolls past a few workspaces

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The human's walk of 2026-10-03, verbatim: "als the drop down of worksspaces maybe at a limit becomes scrollable". The sidebar's workspace menu (`apps/desktop/src/lib/workspace/component/menu.svelte`) lists every workspace the member holds as radio rows; with a dozen it runs long. The list of workspaces is capped at a height of about seven rows (a part-shown eighth row is the cue that more is below, as macOS menus do) and scrolls within itself past that; the label above and the *manage workspaces* row below stay in view outside the scroll. When the menu opens with the open workspace below the fold it is scrolled into view; arrow keys moving to a row out of view scroll it in (the menu primitive's roving focus does this if the scroll container is the right element; check). Fewer workspaces than the cap: no scroll and no extra space. RTL and reduced motion hold; the scrollbar is the quiet one the app uses elsewhere.

**Revised 2026-10-03** by the human: "in the workspace dropdwn scroollable area after 5 workspaces and only the upper section the choosing chosises part where the ma ager owksapces is not part of the scroable area; also the "mamnanger workspaces.." needs to be better worded". The cap is five workspace rows, not seven; only the radio list scrolls, the manage row outside it. The manage row is reworded *workspace settings* (Arabic *إعدادات مساحات العمل*) without the ellipsis: it opens the settings workspaces section, a place rather than a command that asks for more (Apple's HIG keeps the ellipsis for those). Where this paragraph and the one above disagree, this one holds.

Traces requirement 1 as revised 2026-10-03.

- [x] A test: with more workspaces than the cap, the radio group sits in a scroll container whose max height is the cap, and the manage row is outside it; with few, no cap applies. *Verified: menu.svelte.test.ts: past five workspaces the radio group is the capped scroll container (max-h-44, five and a half rows) with the separator and settings row after and outside it; five or fewer draw no cap*
- [x] A test: opening with the open workspace past the cap scrolls it into view (or asserts `scrollIntoView` is asked for it); arrow keys keep the focused row in view. *Verified: menu.svelte.test.ts: opening with workspace 8 open asks scrollIntoView on its checked row; ArrowDown seven times keeps the highlighted row in view (bits-ui focuses with preventScroll, so the component scrolls on focusin)*
- [x] A test: the manage row reads workspace settings in English and its Arabic, with no ellipsis. *Verified: menu.svelte.test.ts: the row reads workspace settings in English and its Arabic, no ellipsis*
- [x] Desktop check, node and vitest; eslint and prettier on changed files; [[rules/interface]] says it; `validate.mjs` passes. *Verified: check 0 errors; node pass and vitest 883; eslint and prettier clean; interface rule has The workspace control; validate passes*

## Constraints and notes of each ticket

### 01 · feat(design): the settings group and row, and the section switch carries icons

**Constraints.**

- Read [[references/shadcn-svelte]] before running the CLI.
- `settings/section.ts` loads under Node; no lucide import there.
- The record surface also draws the switch; its icon stays optional and unset there.

### 02 · feat(desktop): the general section reads as grouped rows

**Constraints.**

- This is a user-visible change: it carries its own changeset ([[references/changesets]]).
- The two description lines of language and appearance become the group's one footer line, in both locales.

### 03 · feat(desktop): the account section reads as sign-in and security

**Constraints.**

- This is a user-visible change: it carries its own changeset ([[references/changesets]]).

### 04 · feat(desktop): sync shows its state at a glance

**Constraints.**

- This is a user-visible change: it carries its own changeset ([[references/changesets]]).
- This reverses effort 828's requirement 25 at the human's choice of 2026-10-02; say so in `sync/status.ts`'s header.

### 05 · feat(desktop): the Turso account reads as a connection, and the mark as a row

**Constraints.**

- This is a user-visible change: it carries its own changeset ([[references/changesets]]).
- Blocked by 04 only because both edit `settings-organization.svelte`.

### 06 · feat(desktop): leaving tells owner and member apart

**Constraints.**

- This is a user-visible change: it carries its own changeset ([[references/changesets]]).

### 07 · feat(desktop): a workspace card says it is open, who holds it and what you may do

**Constraints.**

- This is a user-visible change: it carries its own changeset ([[references/changesets]]).
- This reverses what effort 843 took off the card, at the human's choice of 2026-10-02; the directory's comment says so.

### 08 · feat(desktop): a machine is named, listed, and signed out on its own

**Constraints.**

- [[rules/credentials]] binds: no token or session secret crosses; the commands hand over names and times.
- Confirm `whoami`'s 2.x `devicename` signature in its docs before relying on it ([[protocol]]).
- Correct [[contexts/desktop/organization]]'s table count in the same commit.
- No changeset: nothing a person sees changes until ticket 09.

### 09 · feat(desktop): the account section lists your machines

**Constraints.**

- This is a user-visible change: it carries its own changeset ([[references/changesets]]).
- The two-machine check by hand is ticket 20's.

### 10 · feat(desktop): ending soon is set from the dashboard

**Constraints.**

- This is a user-visible change: it carries its own changeset ([[references/changesets]]).

### 11 · feat(desktop): a workspace that is not open is reached over Turso

**Constraints.**

- [[rules/credentials]]: the credential never leaves Rust; the caller names a workspace id, never a host.
- No changeset: nothing a person sees changes until ticket 13.

### 12 · feat(desktop): the transfer procedures take a workspace

**Constraints.**

- No changeset: nothing a person sees changes until ticket 13.

### 13 · feat(desktop): a workspace's file moves from its card

**Constraints.**

- This is a user-visible change: it carries its own changeset ([[references/changesets]]).
- The by-hand check of a never-held workspace is ticket 20's.

### 14 · feat(desktop): the list shell lays tiles in a grid

**Constraints.**

- No changeset: nothing a person sees changes until tickets 16 to 18.

### 15 · chore(desktop): the four cards are judged on real data

**Constraints.**

- Real query data, never mock data, on the workspace switcher.
- Read [[rules/interface]]'s *The visual reference* and open the book where it routes, for card hierarchy and balance.

### 16 · feat(desktop): tenants are a grid of cards

**Constraints.**

- This is a user-visible change: it carries its own changeset ([[references/changesets]]).

### 17 · feat(desktop): complexes are a grid of cards, and units keep their rows

**Constraints.**

- This is a user-visible change: it carries its own changeset ([[references/changesets]]).

### 18 · feat(desktop): contracts are a grid of cards that name their units

**Constraints.**

- This is a user-visible change: it carries its own changeset ([[references/changesets]]).
- [[rules/data]], under *List reads*: the units are read in the list's own query, not per row.

### 19 · feat(desktop): the ledger says how each payment was made

**Constraints.**

- This is a user-visible change: it carries its own changeset ([[references/changesets]]).

### 21 · feat(desktop): a settings section is a grid of cards, and its detail folds

**Constraints.**

- This is a user-visible change: it carries its own changeset ([[references/changesets]]).
- Reading order stays source order; no masonry.

### 22 · docs(aep): a context says which component shows what

**Constraints.**

- Say what the repository does, not what it might do; a component the package does not hold is named only as a gap.
- No source change.

### 23 · feat(desktop): a machine is signed out from its row's menu

**Constraints.**

- User-visible: it carries its own changeset ([[references/changesets]]).
- Choose the menu by [[contexts/desktop/components]].

### 24 · fix(desktop): a machine signed out on its own cannot act before its next heartbeat

**Constraints.**

- No schema change.

### 25 · fix(desktop): a workspace that is not open exports its units' derived status

**Constraints.**

- No schema change.

### 26 · fix(desktop): every ending act's confirmation says what brings it back

**Constraints.**

- User-visible: it carries its own changeset ([[references/changesets]]).

### 27 · docs(aep): the rules, contexts and references say what was built

**Constraints.**

- Say what the code does now; no source change.

### 28 · fix(desktop): the act gate knows its machine and its member

**Constraints.**

- No schema change.

### 29 · fix(design): a settings row carries its own menu

**Constraints.**

- No behaviour change: the menu, its confirmation and its refusal stay as ticket 23 built them.

### 30 · fix(desktop): a sign-in reads the sign-out count it has just pulled

**Constraints.**

- No schema change. Keep the order the context states (pull, then check) wherever it already holds.

### 31 · feat(desktop): the settings cards stand in one column, and only an act is red

**Constraints.**

- User-visible: it carries its own changeset ([[references/changesets]]).
- Choose components by [[contexts/desktop/components]].

### 32 · feat(desktop): members are a grid of cards that say more

**Constraints.**

- User-visible: it carries its own changeset ([[references/changesets]]).
- Read only what the member read already answers, or add a field the router can derive without a schema change.
- Choose components by [[contexts/desktop/components]].

### 33 · feat(desktop): a workspace card says more and looks better

**Constraints.**

- User-visible: it carries its own changeset ([[references/changesets]]).
- No schema change.
- Choose components by [[contexts/desktop/components]].

### 34 · feat(desktop): the update and folder icons move, and the seal is its own control

**Constraints.**

- User-visible: it carries its own changeset ([[references/changesets]]).
- Motion through the repository's motion tokens and its reduced-motion rule ([[rules/interface]]).
- Choose components by [[contexts/desktop/components]].

### 35 · docs(aep): the plan and the rules follow the human's walk

**Constraints.**

- No source change.

### 36 · feat(desktop): the organization stamp is removed from its own picture

**Constraints.**

- User-visible: it carries its own changeset ([[references/changesets]]).
- Keep code identifiers (`mark`) as they are; only the words change.

### 37 · feat(desktop): a member card shows its facts as four tinted fields

**Constraints.**

- User-visible: it carries its own changeset ([[references/changesets]]).

### 38 · feat(desktop): leaving holds the Turso account, and a button says its act without a repeated glyph

**Constraints.**

- User-visible: it carries its own changeset ([[references/changesets]]).
- Choose components by [[contexts/desktop/components]].

### 39 · feat(desktop): roles are cards like the members, in their order

**Constraints.**

- User-visible: it carries its own changeset ([[references/changesets]]).
- Match the member card's look ([[contexts/desktop/components]]).

### 40 · feat(desktop): every dangerous act asks first

**Constraints.**

- User-visible where something was unconfirmed: it carries its own changeset ([[references/changesets]]).
- Choose components by [[contexts/desktop/components]].

### 41 · refactor(desktop): a card's tinted field is one cell

**Constraints.**

- User-visible: it carries its own changeset ([[references/changesets]]).
- Choose components by [[contexts/desktop/components]]; every line at a fixed leading so the declared height holds in Arabic.

### 42 · feat(desktop): the tenant card takes tinted fields

**Constraints.**

- User-visible: it carries its own changeset ([[references/changesets]]).
- Choose components by [[contexts/desktop/components]]; every line at a fixed leading so the declared height holds in Arabic.

### 43 · feat(desktop): the complex card takes tinted fields

**Constraints.**

- User-visible: it carries its own changeset ([[references/changesets]]).
- Choose components by [[contexts/desktop/components]]; every line at a fixed leading so the declared height holds in Arabic.

### 44 · feat(desktop): the contract card takes tinted fields

**Constraints.**

- User-visible: it carries its own changeset ([[references/changesets]]).
- Choose components by [[contexts/desktop/components]]; every line at a fixed leading so the declared height holds in Arabic.

### 45 · feat(desktop): the workspace card takes tinted fields

**Constraints.**

- User-visible: it carries its own changeset ([[references/changesets]]).
- Choose components by [[contexts/desktop/components]]; every line at a fixed leading so the declared height holds in Arabic.

### 46 · feat(desktop): the account's machines are one card, and its acts sit quietly in the headers

**Constraints.**

- User-visible: it carries its own changeset ([[references/changesets]]).
- Choose components by [[contexts/desktop/components]].

### 47 · feat(desktop): the organization stamp sits beside its name, its controls drawn with care

**Constraints.**

- User-visible: it carries its own changeset ([[references/changesets]]).
- Choose components by [[contexts/desktop/components]].

### 48 · feat(desktop): a workspace card counts its members without a stack of initials

**Constraints.**

- User-visible: it carries its own changeset ([[references/changesets]]).
- Choose components by [[contexts/desktop/components]].

### 49 · feat(desktop): a workspace's members are managed on a page of its own

**Constraints.**

- User-visible: it carries its own changeset ([[references/changesets]]).
- Choose components by [[contexts/desktop/components]].
- No schema change; no change to what the router or Rust allows.

### 50 · feat(desktop): a workspace page adds a member by search and shows its members as cards

**Constraints.**

- User-visible: it carries its own changeset ([[references/changesets]]).
- Choose components by [[contexts/desktop/components]].
- No schema change; no change to what the router or Rust allows.

### 51 · feat(desktop): a workspace's members are a directory, added in a sheet and edited in one

**Constraints.**

- User-visible: it carries its own changeset ([[references/changesets]]).
- Choose components by [[contexts/desktop/components]].
- No schema change; no change to what the router or Rust allows.

### 52 · feat(desktop): members are added to a workspace from one checklist

**Constraints.**

- User-visible: it carries its own changeset ([[references/changesets]]).
- Choose components by [[contexts/desktop/components]].
- No schema change; no change to what the router or Rust allows.

### 53 · feat(desktop): the settings directories show a few rows of cards and scroll

**Constraints.**

- User-visible: it carries its own changeset ([[references/changesets]]).
- Choose components by [[contexts/desktop/components]].

### 54 · chore(desktop): the seed fills the organization with roles, members and workspaces

**Constraints.**

- Development only: nothing under `src/` or `tauri/src/` changes; no changeset (it is not user-visible).
- No credentials in the script; it never reads the vault or the keyring.

### 55 · feat(desktop): the workspace menu scrolls past a few workspaces

**Constraints.**

- User-visible: it carries its own changeset ([[references/changesets]]).
- Choose components by [[contexts/desktop/components]].

## Tickets dropped as obsolete

### 20 · chore(desktop): the human checks

Blocked by: 06, 09, 10, 13, 16, 17, 18, 19, 21, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

Everything a test cannot see is checked in the running application and handed to the human together at the close: both directions, both appearances, the keyboard alone and reduced motion across every surface the effort changed, the two-machine sign-out, and the export of a never-held workspace.

Traces requirements 9, 10, 15 and 21, and criteria 10, 15, 18 and 21.

- Every surface in criteria 1 to 20 walked in Arabic and English, light and dark, by keyboard alone, and with reduced motion on, with screenshots.
- The grids show three, two and one columns at real widths.
- Two installs: one machine ended while offline reaches the wall when it comes back; ended while closed, at its next launch.
- A workspace never held on this machine is exported while another is open, and no `ws-<id>.db` appears.
- The human's verdict on each is recorded here.

**Verdict.** Obsolete 2026-10-03, released by the human: "push changes; update pr/issue be ready for merge". The human walked the running app across 2026-10-02 and 2026-10-03 (tickets 30 to 55 are those walks' notes), in English, at the window widths they used. The boxes above stay unticked because no one recorded each check as passed: Arabic, dark appearance, keyboard alone and reduced motion were not walked as a set; the two-install sign-out and the export of a never-held workspace were not run. They are named in the pull request for whoever merges.

**Constraints.**

- Ask before driving the application while the human is at the machine.
