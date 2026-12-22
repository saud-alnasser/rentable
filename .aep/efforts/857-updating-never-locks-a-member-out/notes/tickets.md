# Updating never locks a member out: its tickets, with what proved each

## What proved it, ticket by ticket

### 01 · refactor(upgrade): every step declares its kind and floors

Authoritative: [[efforts/857-updating-never-locks-a-member-out/spec]], and [[efforts/857-updating-never-locks-a-member-out/spec]] (*Architecture; Components, `upgrade/step.rs` and `upgrade/floor.rs`; Migration*).

Every shipped workspace migration and organization format step is declared in `upgrade/step.rs` as an addition or an upgrade with its floors, `upgrade/floor.rs` gives this build's standing against any database's floors, and data from before this effort reads as having floors equal to its version without anything being written.

Traces requirement 2, requirement 13, criterion 2 and criterion 13.

- [x] `WORKSPACE_STEPS` has one entry per embedded migration and `FORMAT_STEPS` one per transition; a test fails when a migration file or transition has none.
- [x] Every step declared an addition passes `addition_sql_is_additive` (only `CREATE TABLE`, `CREATE INDEX`, and `ALTER TABLE ... ADD COLUMN` that is nullable or has a default); a test proves a `DROP`, a `RENAME`, and a `NOT NULL` column without a default each fail it.
- [x] Shipped steps are declared as the plan's Migration says: upgrade steps with floors equal to their own number; `0006` and format 3 as their meaning requires.
- [x] `Floors::standing(known)` returns `Writable`, `ReadOnly` and `Unreadable` below, at and above each floor, in a table test.
- [x] A database with no floor record reads `{ level, read, write }` equal to its current version (workspace `schema_version`, organization `format`) and the read writes nothing.
- [x] [[rules/migrations]] gains the section the plan's Integration names.

### 02 · feat(organization): each machine records what it runs

Authoritative: [[efforts/857-updating-never-locks-a-member-out/spec]], and [[efforts/857-updating-never-locks-a-member-out/spec]] (*Components, `organization/store/`; Data Model*).

Each machine writes, for itself, the rentable version it runs and the workspace step and format step it knows into the organization's new `machine_version` table, whenever any of them changes, so an upgrade can name who is behind.

Traces requirement 4 and criterion 4.

- [x] `machine_version` is created by `complete_schema` as an addition, unsigned, one row per machine written only by that machine.
- [x] It is written at connect, sign-in, resume and on the heartbeat when the value differs from the row standing, on the `machine_name` pattern, and never on a pull that changed nothing.
- [x] A test signs in two sessions with different `known()` values and reads each machine's rentable version, workspace and format steps, and the machine's `seen_at`; changing one build's values changes its row on the next launch.

### 03 · feat(organization): additions arrive on their own

Authoritative: [[efforts/857-updating-never-locks-a-member-out/spec]], and [[efforts/857-updating-never-locks-a-member-out/spec]] (*Architecture, including Steps shipped before 857, Recording what ran and Where the verdict lives; Components, `organization/lease/` and `upgrade/format/`; Data Model*).

Opening a workspace or an organization on a newer build runs every pending step shipped before 857 exactly as 0.20 does, and every pending step declared an addition after it, by any member who can today; later upgrade steps are left for ticket 07; what ran above the workspace's `schema_version` is recorded, the first post-857 step writes the floor record, and the numbers pre-857 builds read are not moved by an addition.

Traces requirement 1, requirement 13, criterion 1 and criterion 13.

- [x] Every step shipped before 857 carries the `shipped_before_857` mark, and a workspace or organization behind one of them (a workspace at 5 or 6, an organization at format 1 or 2) opens on this build exactly as on 0.20: format 1 to 2 on the owner's machine, the rest by the first full-access member; a test per case.
- [x] `lease::upgrade` on open applies pending additions, records any step above `schema_version` in the workspace's `applied_step`, and leaves the organization's `workspace.schema_version` unchanged; the fresh-database check builds from the same prefix and set.
- [x] The format runner applies pending organization additions for any member and leaves `format` unchanged; `complete_schema` runs for an organization whose format is behind this build's when only additions separate them.
- [x] The first post-857 step applied writes `data_floor` and `workspace_floor` (or `organization_floor`) holding the floors read before it, so a test that applies a fake addition finds the addition applied, both floors and both legacy numbers unchanged, and the data read-write, opened as a member and as a manager.
- [x] A test with a fake pending upgrade step declared after 857 opens read-write, runs nothing of that step, and still applies a fake addition declared after it.

### 04 · fix(organization): the floors are judged at every way in, after a pull

Authoritative: [[efforts/857-updating-never-locks-a-member-out/spec]], and [[efforts/857-updating-never-locks-a-member-out/spec]] (*Components, `organization/session/`; Technical Approach, step 4*).

Every way in (launch, resume, sign-in, join by link or invitation, switching workspace, and reaching a workspace that is not open) pulls first, judges this build against the floors, and only then writes; resume carries a version refusal on `OrganizationState` instead of dropping it; and the heartbeat judges after the organization pull and before the workspace push.

Traces requirement 2, requirement 8, requirement 9, criterion 2 and criterion 9.

- [x] `refuse_another_format` and `lease::refuse_newer` become the floor verdict: refused below the read floor (`OrganizationNewer`, `WorkspaceNewer`), let through read-only below the write floor, read-write otherwise.
- [x] `open_replica`, `resume_remembered`, sign-in, `connect` for an organization already held, join and accept, and the launch's `open_database` pull before judging and write nothing before it, including `owner_row_repaired` and `carry_locks_over`.
- [x] A resume refused for its version sets `heldByVersion: { target, standing, reason }` on `OrganizationState` instead of logging only.
- [x] `session_replicate` judges the organization and the open workspace after the organization pull, sets the workspace's `standing`, and does not push a workspace this build may not write; the result carries `standing`.
- [x] Tests: each entry with the floors raised past this build is refused or read-only with nothing written after the pull; a floor raise pulled into a running session is judged before the heartbeat's next write.

### 05 · feat(database): a machine below the write floor is read-only

Authoritative: [[efforts/857-updating-never-locks-a-member-out/spec]], and [[efforts/857-updating-never-locks-a-member-out/spec]] (*Components, `database/` and `api/context.ts`; Technical Risks*).

While this build stands below a workspace's or the organization's write floor, every create, edit and delete is refused in Rust where it reaches the engine and in the routers, with the version as the reason, and nothing is pushed; reads go on as before.

Traces requirement 6 and criterion 6.

- [x] The ticket first measures whether the turso engine honours `PRAGMA query_only`, records the answer in Notes, and enforces the refusal with it or, failing that, by classifying the statement with the engine's parser.
- [x] `Database::execute_single_sql` and `execute_batch_sql` refuse every write while `ReadOnly` with `WorkspaceReadOnlyByVersion`; `replicate` pulls and does not push.
- [x] Organization acts through `act::as_member` refuse with `OrganizationReadOnlyByVersion` while the organization is `ReadOnly`.
- [x] `permissionsIn` folds the standing like a read-only grant, clearing `WRITE_FLAGS`, and `refusalOf` names the version; both reasons have Arabic and English sentences.
- [x] Tests: Rust refuses each write kind and no push happens; a router test refuses create, edit and delete with the version reason; reads succeed.

### 06 · feat(permission): the upgrade data permission

Authoritative: [[efforts/857-updating-never-locks-a-member-out/spec]], and [[efforts/857-updating-never-locks-a-member-out/spec]] (*Components, `organization/role/permission.rs`; Migration*).

A new administration permission, `upgradeData`, exists on bit 18: the owner always holds it, the manager role carries it by default, the member role does not, and a custom role or an override can carry or remove it. Existing organizations' certificates and stored manager role gain it in ticket 15.

Traces requirement 3 and criterion 3.

- [x] `upgradeData` is bit 18 in Rust and in `packages/workspace-permission`, in the administration family, in `MANAGER_ROLE`, not in `MEMBER_ROLE` or `OWNER_ONLY`; the test pinning the two sides passes.
- [x] An override granting it and one removing it both apply, under the existing override rules.
- [x] The flag has a name and description in Arabic and English wherever roles and overrides list flags.

### 07 · feat(organization): the upgrade is run on purpose

Authoritative: [[efforts/857-updating-never-locks-a-member-out/spec]], and [[efforts/857-updating-never-locks-a-member-out/spec]] (*Components, `organization/upgrade/`; Interfaces; Data Model*).

`organization_upgrade_preview` and `organization_upgrade_run` exist for the organization and for one workspace: the preview lists what the pending upgrade steps change and which machines they would stop or make read-only, and the run applies them whole or not at all under the lease, writes the floors, and moves the legacy number only when the new floor stops pre-857 builds.

Traces requirement 3, requirement 5, criterion 3 and criterion 5.

- [x] Both commands are gated by `upgradeData` through `GATES`; a step with `needs_owner` is refused to anyone but the owner with `UpgradeNeedsOwner`; tests cover the owner, a manager, a custom role, overrides granting and removing, and the member role.
- [x] The preview returns `steps`, `stopped`, `readOnly` and `unseen` from `machine_version` and `machine.seen_at` within seven days; a machine with no `machine_version` row is listed as on an unknown version.
- [x] The run takes the copy, applies the steps, checks against a fresh database, and writes `data_floor` inside the workspace and `workspace_floor` or `organization_floor` in the organization; a failure partway leaves version, floors, tables and legacy numbers as before, with the copy written.
- [x] A second session's write to the workspace while the lease is held waits or is refused; nothing lands between the steps.
- [x] `workspace.schema_version` or `format` moves only when the new read or write floor exceeds what any pre-857 build knows, and then to a value every pre-857 build refuses.

### 08 · feat(organization): the upgrade sheet, and a capability waits for its upgrade

Authoritative: [[efforts/857-updating-never-locks-a-member-out/spec]], and [[efforts/857-updating-never-locks-a-member-out/spec]] (*Components, frontend `organization/upgrade/`*).

Settings marks an organization or workspace that has an upgrade available to someone who may run it, the upgrade sheet shows what it changes and who is behind with not yet and upgrade now, and a capability gated with `useUpgraded(step)` shows its reason and who can upgrade until the step has run.

Traces requirement 1, requirement 3, criterion 1 and criterion 3.

- [x] The mark appears on the organization card and each workspace card only for a holder of `upgradeData` with a pending upgrade step.
- [x] The sheet is an edge panel per [[contexts/desktop/components]], lists the steps' sentences, the machines it would stop and make read-only (member, machine, rentable version) and, under its own heading, those not seen since a date; not yet changes nothing; upgrade now runs and reports through the usual outcome.
- [x] `useUpgraded(step)` answers from the data's level; a component test shows a gated control with its reason, naming who can upgrade, and the control available after the run.
- [x] Every sentence exists in Arabic and English; component tests cover the sheet's three lists and both choices.

### 09 · feat(update): the updater runs in Rust and installs at quit

Authoritative: [[efforts/857-updating-never-locks-a-member-out/spec]], and [[efforts/857-updating-never-locks-a-member-out/spec]] (*Components, Rust `update/`; Technical Risks*).

The updater is driven from Rust commands: a check, a background download whose bytes are held in app state with progress as events, an install now that relaunches, and an install at quit that runs a downloaded release without relaunching after the quit path has pushed.

Traces requirement 11, requirement 12, criterion 11 and criterion 12.

- [x] `update_check`, `update_download` and `update_install` exist, use the configured endpoint and key, and report no release, offline and failure distinctly.
- [x] The quit path installs a downloaded release with `restart_after_install(false)` after the workspace push, and a failed install never blocks quitting; tested against a stubbed updater.
- [x] `Recovery` (`update/mod.rs`) still writes its pending record before any install.
- [x] A human check on Windows that install at quit runs the installer and does not relaunch is listed for the close.

### 10 · feat(update): one update action, and the app looks for updates itself

Authoritative: [[efforts/857-updating-never-locks-a-member-out/spec]], and [[efforts/857-updating-never-locks-a-member-out/spec]] (*Components, frontend `update/`*).

The update state lives in `update/` and one `update-action` component in three variants draws it in the Settings card and wherever a person is held; the app checks at launch, downloads a release in the background and offers the restart without interrupting.

Traces requirement 11, requirement 12, criterion 11 and criterion 12.

- [x] `settings/update-download.svelte.ts` moves to `update/` and calls the ticket 09 commands; `update/tauri.ts` no longer uses the JS plugin directly.
- [x] `update-action` has `screen`, `notice` and `card` variants; the Settings card draws `card` and behaves as before.
- [x] A component test drives each variant through check, download, install and restart, and through no release and offline, each with its own sentence in both languages.
- [x] Startup's `continue()` checks with no press; a release found downloads in the background and a toast offers the restart; a test covers it.

### 11 · feat(startup): an organization that cannot open returns to the switcher with its reason

Authoritative: [[efforts/857-updating-never-locks-a-member-out/spec]], and [[efforts/857-updating-never-locks-a-member-out/spec]] (*Components, `startup/`; Integration*).

An organization that cannot be opened, for its version or any other refusal, at launch, resume, sign-in, switching or joining, returns the person to the organization switcher with a short callout above that organization saying why in their language, carrying the update action when the reason is the version; a workspace below its read floor meets an update-required screen in place of the workspace that lets them switch to another; the generic error screen draws the reason it was given; and retrying never loops on the same refusal.

Traces requirement 7, requirement 8, criterion 7 and criterion 8.

- [x] `fail()`, `admit()`, `wall.ts`, `switch.ts` and the join flow route an organization's refusal (a version refusal, `heldByVersion`, or any other refusal to open it that is not about the password) to the organization switcher with the refusal recorded against that organization, never to the generic error screen and never to a wall the person cannot leave.
- [x] The switcher draws a short callout above that organization with the reason sentence, and `update-action` as `notice` when the reason is the version; choosing another organization opens it, and the callout clears once that organization opens.
- [x] A `held` state and `update-required` screen stand in place of a workspace below its read floor, with the reason sentence, `update-action` as `screen`, and a list of the session's other workspaces that switches to one; [[rules/interface]] *Application surfaces* is amended to say where it stands.
- [x] `StartupError` draws the reason behind the existing detail disclosure; retry after a version refusal stays on the switcher callout or the update screen.
- [x] Route or component tests for each entry, in Arabic and English, find the callout or the screen, the sentence, and switching working from each.

### 12 · feat(sync): the running app follows a floor raise

Authoritative: [[efforts/857-updating-never-locks-a-member-out/spec]], and [[efforts/857-updating-never-locks-a-member-out/spec]] (*Components, `sync/` and `startup/heartbeat.ts`*).

When a pull brings a floor raise into a running app, it moves to read-only with a standing notice carrying the update action, or, below the read floor, to the organization switcher with its callout (the organization) or the update screen (a workspace), before anything else is written, including the reconcile that follows a pull.

Traces requirement 6, requirement 9, criterion 6 and criterion 9.

- [x] The sync outcome carries `standing` and the refusal code instead of flattening to text.
- [x] `applySyncOutcome` moves to read-only or `held` before `reconciliation.received()`, and the day-crossing reconcile does nothing while read-only.
- [x] A read-only notice in the shell's `notice` slot, on the `locked-notice.svelte` pattern, carries the sentence and `update-action` as `notice`.
- [x] Tests: a pulled raise moves the app before reconcile runs; the notice is drawn in both languages.

### 13 · fix(sync): unsent changes survive an upgrade

Authoritative: [[efforts/857-updating-never-locks-a-member-out/spec]], and [[efforts/857-updating-never-locks-a-member-out/spec]] (*Testing Strategy, criterion 10; Technical Risks*).

Changes a machine had not sent when an upgrade stopped it are sent once it has updated; where the upgrade removed what they name, the push is classified, nothing is dropped, and the person is asked before the changes are discarded.

Traces requirement 10 and criterion 10.

- [x] A workspace push that fails because the upgrade removed what the changes name is classified as `ChangesUnsendableAfterUpgrade`, kept, and surfaced with a sentence and a choice; nothing is dropped without the person's yes.
- [x] Live tests behind `RENTABLE_LIVE_TURSO=1`, on throwaway databases only, push captured changes after an addition (sent) and after a removal (asked).
- [x] Unit tests cover the classification and the choice.

### 14 · test(upgrade): every shipped version carries across

Authoritative: [[efforts/857-updating-never-locks-a-member-out/spec]], and [[efforts/857-updating-never-locks-a-member-out/spec]] (*Migration; Testing Strategy, criterion 13; Integration*).

Organizations and workspaces seeded at every version shipped since 0.14.0 open on this build as the owner and as a member with every row intact, both floors equal to their version, and nothing asked of anyone; the persistence and organization contexts describe the floors.

Traces requirement 13 and criterion 13.

- [x] A test per shipped workspace version (5, 6, 7) and organization format (2, 3) opens the seed as the owner and as a member and finds every row, floors equal to the version, and no setup step.
- [x] Format 1 still walks through the owner's upgrade as effort 838 built it.
- [x] [[contexts/desktop/persistence]] and [[contexts/desktop/organization]] describe the two kinds, the floors and the legacy numbers.

### 15 · feat(organization): a new permission reaches existing certificates

Authoritative: [[efforts/857-updating-never-locks-a-member-out/spec]], and [[efforts/857-updating-never-locks-a-member-out/spec]] (*Migration, the new permission*).

At the owner's first sign-in on a build whose owner role knows more flags than the owner's root certificate carries, the owner's machine re-issues the root with the full owner mask and retires the old one, adds `upgradeData` once to the stored manager role, and re-issues every live certificate whose standing now reaches further than its ceiling; every row and certificate still verifies, and the next new flag takes the same path.

Traces requirement 3 and criterion 3.

- [x] An organization seeded with a root whose ceiling lacks bit 18 is, after the owner's sign-in on this build, held under one live root whose ceiling is `OWNER_ROLE.mask`; the old root is revoked, and every row and certificate in the organization verifies (the handover's every-row test, applied here).
- [x] The stored manager role gains bit 18 as a signed write and keeps any other edit; a test covers an edited and an unedited manager role, and a manager role the owner later edited to drop bit 18 does not regain it at the next sign-in.
- [x] Each live manager's certificate, and any custom role holder's whose role carries bit 18, is re-issued with a ceiling holding it; a manager can then grant `upgradeData` by override and the owner can sign a custom role carrying it.
- [x] A second sign-in writes nothing; a member's or manager's sign-in writes nothing of this; a store holding the pre-857 code path (the rows as a pre-857 build reads them) still verifies every row.
- [x] Until the owner has signed in, a manager asking to upgrade is refused with the reason that the owner has not opened this version yet (the reason exists for ticket 07 to use).

### 16 · fix(organization): both verdicts cross, and the app follows each

Authoritative: [[efforts/857-updating-never-locks-a-member-out/spec]], and [[efforts/857-updating-never-locks-a-member-out/spec]].

Found at converge round one: the organization's and the open workspace's version verdicts both reach the frontend, at every way in and on the heartbeat, so a workspace read-only by version folds its writes away even when the organization is read-only too, and an unreadable workspace in a read-only organization meets the update-required screen.

Traces requirement 6, requirement 7, requirement 9, criterion 6, criterion 7 and criterion 9.

- [x] `heldByVersion` (or its successor) carries the organization's verdict and the open workspace's verdict separately on `OrganizationState`, `session_replicate`'s result and the launch path; `held_after` and `session/version.rs` no longer keep only one.
- [x] `permissionsIn` clears the workspace's writes when the workspace is read-only by version whatever the organization's standing; a router test covers the organization and the workspace both read-only.
- [x] With the organization read-only and the workspace unreadable, the heartbeat and the launch land on the update-required screen; a test covers it.
- [x] [[contexts/desktop/organization]] says what crosses, correctly.

### 17 · feat(organization): a link refused for its version offers the update

Authoritative: [[efforts/857-updating-never-locks-a-member-out/spec]], and [[efforts/857-updating-never-locks-a-member-out/spec]].

Found at converge round one: joining by link or invitation an organization this machine does not hold yet, refused for its version, shows the reason with the update action on the join screen, and the person can leave it for the switcher.

Traces requirement 7, requirement 8 and criterion 7.

- [x] The join screen draws `update-action` as `notice` beside the reason when the refusal is the version (`organizationNewer`, `workspaceNewer`, or read-only refusing the join's write).
- [x] A component test, in Arabic and English, finds the reason and the update action on the join screen for a version refusal, and only the reason for any other.
- [x] [[contexts/desktop/organization]] states what joining does on a version refusal for an organization not held.

### 18 · feat(update): the app looks for an update whenever it is held

Authoritative: [[efforts/857-updating-never-locks-a-member-out/spec]], and [[efforts/857-updating-never-locks-a-member-out/spec]].

Found at converge round one: besides the launch, the app looks for an update each time a version holds it (the switcher callout, the update-required screen, read-only), so a held person sees a release without pressing anything.

Traces requirement 12 and criterion 12.

- [x] Entering a version hold (an organization refused for its version, a workspace on update-required, read-only by version) triggers a check and a background download when none has run since the hold began; one hold never checks twice.
- [x] A test covers each of the three holds, and that staying in one hold does not check again.

### 19 · fix(organization): the organization's upgrade holds every other write

Authoritative: [[efforts/857-updating-never-locks-a-member-out/spec]], and [[efforts/857-updating-never-locks-a-member-out/spec]].

Found at converge round one: while an organization upgrade runs, every other machine's ordinary organization write waits or is refused, not only another upgrade; and the floor-moving workspace case is tested as a manager as well as a member.

Traces requirement 1, requirement 5, criterion 1 and criterion 5.

- [x] An organization write from another session while the organization upgrade's lease is held is refused with a reason, or waits, and lands nothing between the steps; a test covers a signed write and an unsigned one.
- [x] The test of a pending upgrade step on open (the floor-moving case in `lease/mod.rs`) runs as a member and as a manager.

### 20 · fix(sync): unsent organization changes survive an upgrade

Authoritative: [[efforts/857-updating-never-locks-a-member-out/spec]], and [[efforts/857-updating-never-locks-a-member-out/spec]].

Found at converge round one: the organization replica gets the protection ticket 13 gave workspaces; a push that fails because an organization upgrade removed what the changes name is classified, the replica is held from any further push or pull, and nothing is dropped without the person's yes.

Traces requirement 10 and criterion 10.

- [x] The organization store's push classifies a failure naming what an upgrade removed as `ChangesUnsendableAfterUpgrade`, records the hold beside the replica, and refuses further pushes and pulls of that replica until it is resolved.
- [x] The person sees the sentence and the choice; discarding needs a confirmed yes and reopens the organization from Turso; unit tests cover the classification, the hold and the choice.
- [x] The comment in `organization/store/mod.rs` saying what could not be sent goes with the next push is corrected.
- [x] A live test behind `RENTABLE_LIVE_TURSO=1`, on throwaway databases only in the group `rentable`, covers a removal after captured organization changes, and leaves no database behind.

### 21 · fix(upgrade): new data is born with its floor record

Authoritative: [[efforts/857-updating-never-locks-a-member-out/spec]], and [[efforts/857-updating-never-locks-a-member-out/spec]].

Found at converge round one: a workspace or organization created on this build writes its floor record at creation, with the floors its steps declare, so the first addition after 857 never refuses an older build that can read newly created data.

Traces requirement 2 and criterion 2.

- [x] Creating a workspace writes `data_floor` and `workspace_floor`, and creating an organization writes `organization_floor`, holding the read and write floors the steps declare, not the level.
- [x] A test with a fake addition declared after 857 creates a workspace and an organization and finds a build knowing one step less reads and writes them.
- [x] The legacy numbers written at creation stay what a pre-857 build accepts unless a declared floor says otherwise.

### 22 · feat(upgrade): a format step that re-signs nothing is a manager's to run

Authoritative: [[efforts/857-updating-never-locks-a-member-out/spec]], and [[efforts/857-updating-never-locks-a-member-out/spec]].

Found at converge round one: a format step declared `needs_owner: false` runs for any holder of `upgradeData` through the organization upgrade command; only a step that re-signs waits for the owner's key.

Traces requirement 3 and criterion 3.

- [x] The format runner refuses with `UpgradeNeedsOwner` only a step declared `needs_owner`; a fake format step with real work and `needs_owner: false` runs for a manager and moves the floors.
- [x] The test runs through the real runner, not a stub `work`.

### 23 · docs: the rules and contexts the effort moved

Authoritative: [[efforts/857-updating-never-locks-a-member-out/spec]], and [[efforts/857-updating-never-locks-a-member-out/spec]].

Found at converge round one: the rules and contexts that still describe what the effort changed say what is true now.

Traces requirement 1, requirement 6 and requirement 11.

- [x] [[rules/module-layout]] names the update state under `update/` instead of `settings/update-announcement.ts` and `settings/update-download.svelte.ts`.
- [x] [[contexts/desktop/components]] takes its `details` and spinning-glyph examples from `update/component/update-action.svelte`.
- [x] [[rules/migrations]] no longer says a reshape takes older builds off the moment one newer build opens it; it says an upgrade runs when someone runs it on purpose.
- [x] [[rules/interface]] no longer calls the terminated-payment note the only standing explanation of a refusal; it names the read-only notice too.
- [x] `node .aep/scripts/validate.mjs` passes and the index is regenerated.

### 24 · fix(organization): the organization's upgrade runs on Turso in one transaction

Authoritative: [[efforts/857-updating-never-locks-a-member-out/spec]], and [[efforts/857-updating-never-locks-a-member-out/spec]] (*Components, `organization/upgrade/`*).

Found at converge round two: the organization upgrade runs its steps, its floor record and any legacy number as one transaction at the primary, as the workspace upgrade does, so no other machine's write lands between its steps or is lost to it; the machine running it then pulls the result.

Traces requirement 5 and criterion 5.

- [x] `organization_upgrade_run` for the organization applies its pending steps, writes `organization_floor` and moves `format` only as ticket 07 decides, all in one transaction at the primary over the pipeline; a failure partway leaves the primary as it was, with the copy written.
- [x] A test with a second session's organization write pushed while the upgrade runs finds that write either refused or applied before the upgrade's transaction and carried through it, never lost and never landing between steps.
- [x] The steps shipped before 857 still run on open as in 0.20, and the lease and `UpgradeUnderWay` of ticket 19 still hold other members' acts while it runs.

### 25 · fix(startup): a refusal signs out only what it is about

Authoritative: [[efforts/857-updating-never-locks-a-member-out/spec]], and [[efforts/857-updating-never-locks-a-member-out/spec]].

Found at review round one (correctness 1, 13, 14; standards 2, 6): a refusal about one workspace never signs the person out of the organization, nothing of one organization carries over to the next, and a join refusal never signs the person out of another organization.

Traces requirement 7, requirement 8, criterion 7 and criterion 8.

- [x] Only an organization's refusal returns to the switcher: `workspaceBehind`, `workspaceNeedsOpening`, `copyNotTaken`, `shapeNotAsBuilt`, `workspaceReadOnlyByVersion`, `changesUnsendableAfterUpgrade` and every other workspace reason keep the person in the organization, on the screen that names the reason, with the other workspaces reachable; a test per reason.
- [x] A later sign-in after a workspace refusal does not reopen the refused workspace by itself; `#opening` is cleared on sign-out and on leaving an organization, so another organization opens its own last workspace; a test covers both.
- [x] A join refusal for organization A never signs the person out of organization B they are in, whatever the reason, and the accept path guards on the attempt as the connect path does; a test covers both paths.
- [x] The classifier is named for its job, not `refusal.ts` (reserved by [[rules/module-layout]]), and its reason lists are typed as `TauriRefusalReason`, as `organization/setup/connect.ts` does.

### 26 · fix(sync): only an upgrade's refusal holds a replica

Authoritative: [[efforts/857-updating-never-locks-a-member-out/spec]], and [[efforts/857-updating-never-locks-a-member-out/spec]].

Found at review round one (correctness 2 and 11): a replica is held only for a refusal an upgrade caused, never for a replay conflict such as a unique constraint, and a hold that cannot be recorded stops the push rather than letting it drop the changes.

Traces requirement 10 and criterion 10.

- [x] The unsendable classification for the workspace and the organization no longer matches the generic `failed to replay local change` wrapper alone; it holds only when the wrapped cause names something an upgrade removed or renamed (a missing table or column, an argument-count mismatch), and a unique or other constraint conflict is reported as the sync error it is, with no hold and no offer to discard; tests cover each.
- [x] Where the hold marker cannot be written, the push and pull of that replica are refused for the session (in memory) and the failure is surfaced, so no later push can answer Ok and drop the refused changes; a test simulates the write failing.
- [x] The live tests of tickets 13 and 20 still pass their classification against the measured strings, kept as fixtures.

### 27 · fix(organization): a verdict is judged with its pull and never guesses

Authoritative: [[efforts/857-updating-never-locks-a-member-out/spec]], and [[efforts/857-updating-never-locks-a-member-out/spec]].

Found at review round one (correctness 3, 4, 5, 6, 12, 15): a version verdict that cannot be read neither lets writes through nor freezes the organization on a transient error, the pull and its verdict happen under one hold so no write lands between them, acts never overlap a write hold, a read-only organization does not break opening a workspace, and the wall's hold belongs to the organization it is about.

Traces requirement 6, requirement 7, requirement 9, criterion 6 and criterion 9.

- [x] A workspace verdict whose floors cannot be read is not `Writable`: the heartbeat does not push and the reason is surfaced; a test with an unreadable `data_floor`.
- [x] A transient error reading the organization's verdict keeps the last verdict rather than turning the organization read-only; a test with a failing read after a good one.
- [x] The heartbeat's organization pull and the verdict that follows it run under one hold of the store, so no act commits between them; a test interleaves an act.
- [x] Acts that hold writes for the organization are serialised, so `release_writes` never lifts the hold another act relies on; a test runs two overlapping acts below the write floor and finds neither writes.
- [x] Opening a workspace that is behind in an organization that is read-only by version neither writes a lease into the organization nor fails after migrating: it is refused before any write with the read-only reason, or opens without recording; a test.
- [x] The version hold shown at the wall carries the organization it is about, and removing or leaving that organization clears it; a test.

### 28 · fix(organization): connect, the preview and the lease keep what 0.20 did

Authoritative: [[efforts/857-updating-never-locks-a-member-out/spec]], and [[efforts/857-updating-never-locks-a-member-out/spec]].

Found at review round one (correctness 7, 8, 10): connecting by link to an organization already held selects it as 0.20 did, the upgrade preview lists machines that signed out within the window, and a crashed upgrade does not hold everyone for the lease's whole lifetime.

Traces requirement 3, requirement 5, criterion 3 and criterion 5.

- [x] Connecting by link to an organization this machine already holds selects it before any format verdict, as 0.20 did, including one at format 2 waiting for its owner; a test.
- [x] The workspace and organization previews list a machine seen within seven days whose member signed out, by machine name and version; a test.
- [x] An upgrade lease left by a run that died is released by the same member's next start, or by any holder of `upgradeData` once the run is known dead, rather than holding every other member until it lapses; a test.

### 29 · refactor(update): the update feature owns its words, and one type each

Authoritative: [[efforts/857-updating-never-locks-a-member-out/spec]], and [[efforts/857-updating-never-locks-a-member-out/spec]].

Found at review round one (standards 1, 3, 4, 5, 7, 8, 10; correctness 9): the update's strings live in the update feature, one target type serves each language, the rules describe what exists, the read-only refusals carry their changeset, and a server error is never read as no release.

Traces requirement 6, requirement 11, criterion 11 and criterion 12.

- [x] The strings `update-action.svelte` draws from `settings` move to `update/i18n/{en,ar}.ts`, with nothing left unused in `settings`, and the update action uses one check label rather than both `update.actions.check` and `common.actions.checkForUpdates`.
- [x] TypeScript has one target type (`HeldByVersion.target` reuses `UpgradeTarget`), and Rust one (`VersionTarget` and the upgrade's `Target` become one serde enum).
- [x] [[rules/module-layout]] gains a departures row for `organization/upgrade/sheet.svelte.ts`, lists `organization/session/unsent.rs` among the test homes that construct the upgrader, names `upgrade/` among the organization's sub-concepts, and no longer says TypeScript has no upgrade concept.
- [x] A changeset in a user's words covers the read-only refusals of ticket 05, and `.changeset/updates-arrive-by-themselves.md` is a full sentence addressed to the user like the others.
- [x] A check that the server answers with an error is reported as a failure, not as no release; only a missing manifest or no newer version reads as no release; a test per case.

### 30 · fix(organization): the launch judges its pull before anything writes

Authoritative: [[efforts/857-updating-never-locks-a-member-out/spec]], and [[efforts/857-updating-never-locks-a-member-out/spec]].

Found while fixing review round one (ticket 27): at launch `open_database` pulls, lets go, then judges, so a write can land between the pull and its verdict, as it could on the heartbeat before ticket 27; the launch now holds saves between its pull and its verdict the same way, and the verdict's reason survives on the state read.

Traces requirement 8, requirement 9, criterion 8 and criterion 9.

- [x] The launch's workspace pull and its verdict run under the same hold ticket 27 gave the heartbeat, so a save arriving between them waits for the verdict; a test interleaves a save.
- [x] The reason a verdict carries (for example floors that could not be read) reaches `OrganizationState` on the state read, not only the heartbeat's answer; a test.

### 31 · fix(organization): a workspace's hold stays the workspace's, and saves wait only for a pull

Authoritative: [[efforts/857-updating-never-locks-a-member-out/spec]], and [[efforts/857-updating-never-locks-a-member-out/spec]].

Found at review round two (correctness 1 to 4): a workspace that is behind in a read-only organization is refused with a workspace reason, so the person stays in with the other workspaces reachable; saves wait only for a pull and its verdict, never for a push; a transient floor-read error never tells someone on the newest build to update; and refusals about the organization (for example `memberGone`) reach the switcher.

Traces requirement 6, requirement 7, requirement 9, criterion 6, criterion 7 and criterion 9.

- [x] A workspace behind in an organization read-only by version is refused with a workspace-scoped reason, and the front end keeps the person in the organization on the workspace-held screen with the other workspaces reachable; a Rust test and a startup test, including the next sign-in not looping.
- [x] `Database::judging` is held around the pull and its verdict only, never around the push; a test finds a save during a slow push commits without waiting.
- [x] A transient error reading a workspace's floors keeps its last verdict, as the organization's does, and is never reported as a newer version; a test.
- [x] `whose-refusal.ts` sends every reason that is about the organization or the member (`memberGone`, `machineMissing`, and the others raised by the state read and sign-in) to the switcher; a test per reason added.

### 32 · docs: the rules and contexts say what a refusal does now

Authoritative: [[efforts/857-updating-never-locks-a-member-out/spec]], and [[efforts/857-updating-never-locks-a-member-out/spec]].

Found at review round two (standards 1, 4, 5, 6): the rules, contexts, names and changesets describe the workspace-held screen and the switcher as tickets 25 and 31 left them.

Traces requirement 7 and requirement 8.

- [x] [[rules/interface]] describes both kinds of workspace hold (the version, with the update action; any other refusal, with try again), and [[contexts/desktop/organization]] says which refusals return a person to the switcher and which keep them in, including a link refused while in another organization.
- [x] `workspace-held.svelte`'s comment opens with what it now stands for, and the update action's `detailsKey` is named for the update concept.
- [x] `.changeset/a-version-check-never-guesses.md` and `the-opening-judges-before-it-writes.md` read as release notes in a user's words.
- [x] `node .aep/scripts/validate.mjs` passes.

### 33 · fix(database): the shared database refuses no duplicate

Authoritative: [[efforts/857-updating-never-locks-a-member-out/spec]], and [[efforts/857-updating-never-locks-a-member-out/spec]] (*Duplicates never cost a record*).

Workspace step `0007` drops the four user-field unique indexes, declared as a step that moves no floor and so runs on its own on any machine that opens the workspace; `schema.ts` stops declaring them; no push is ever refused for a duplicate again.

Traces requirement 14, requirement 1, requirement 2, criterion 14 and criterion 1.

- [x] Migration `0007` drops `tenant_phone_unique`, `tenant_national_id_unique`, `complex_name_unique` and `contract_gov_id_unique`; `schema.ts` no longer declares `.unique()` on the four columns, and regenerating migrations produces no change.
- [x] `0007` is declared in `database/step.rs` as a step that moves no floor, and the addition check admits `DROP INDEX` as a relaxation while still refusing every other removal; the declaration tests and the migrations rule say so.
- [x] Opening a workspace at 7 on this build, as a member, applies `0007` without the upgrade permission, records it in `applied_step`, leaves both floors and both legacy numbers unchanged, and the fresh-database shape check passes; a test.
- [x] A live test on throwaway databases: two replicas offline insert a tenant with the same phone, each with a contract on it; after both sync, in either order, every replica and the remote hold both tenants and both contracts, and no push is refused; a replica that has not yet pulled `0007` also syncs.

### 34 · fix(records): uniqueness is checked when saving, with today's words

Authoritative: [[efforts/857-updating-never-locks-a-member-out/spec]], and [[efforts/857-updating-never-locks-a-member-out/spec]] (*Duplicates never cost a record*).

The tenant, complex and contract acts refuse a phone, national ID, complex name or government ID already in use by reading the workspace, so a person online meets exactly today's messages without the shared database's rule.

Traces requirement 14 and criterion 14.

- [x] Creating or editing a tenant with a phone or national ID another live tenant has, a complex with another's name, or a contract with another's government ID is refused with today's message for that field (`tenant.phoneTaken` and its siblings), naming the other record where today's does; editing a record to its own value is not refused.
- [x] Records retired by a merge (`merged_into` set, ticket 35) are not counted as holding a value; the check is written so that column can join it without changing the acts.
- [x] Tests per act and per field, in Arabic and English, pass with the database's unique indexes absent.

### 35 · feat(records): identical records made apart heal into one

Authoritative: [[efforts/857-updating-never-locks-a-member-out/spec]], and [[efforts/857-updating-never-locks-a-member-out/spec]] (*Duplicates never cost a record*).

After every pull on a machine that may write, records sharing one of the four values whose every person-entered field is equal heal into the earliest; the later is retired, never deleted, what pointed at it moves to the survivor, and a later change that still arrives for it reaches the survivor. Records that differ are left as they are. Nothing of this is shown to anyone.

Traces requirement 14 and criterion 14.

- [x] A nullable `merged_into` column on `tenant`, `complex` and `contract` arrives as an addition (a workspace step declared so), and every read of those tables, through the routers and the reconcile, excludes a retired record; a test per table.
- [x] The healing pass keeps the earliest (`created_at`, then `id`), points contracts, units, payments and history that referred to the later at it, and sets `merged_into`; it is deterministic and idempotent: two machines healing the same pair at once, in either sync order, end with the same survivor and nothing lost; tests.
- [x] On later passes, a reference created to a retired record moves to its survivor, and a field changed on a retired record after its merge is carried to the survivor where the survivor has not changed since; tests.
- [x] Two records sharing a value but differing in any person-entered field are left untouched; a test per table.
- [x] The pass runs only where this build may write the workspace (not read-only, not held), writes nothing when there is nothing to heal, and never fails a sync: an error is logged and the pass retried on the next pull; tests.
- [x] A live test on throwaway databases: two replicas offline create the same tenant with a contract each; after both sync and heal, every replica shows one tenant with both contracts.

### 36 · fix(desktop): the interface no longer crashes reading toLowerCase

Authoritative: [[efforts/857-updating-never-locks-a-member-out/spec]], and [[efforts/857-updating-never-locks-a-member-out/spec]] (*Duplicates never cost a record*).

During the human's test of this branch on 2026-10-07 the dev log recorded `[Unhandled error] TypeError: Cannot read properties of undefined (reading 'toLowerCase')` in the client. Its cause is found and fixed.

Traces requirement 8 and requirement 11.

- [x] The cause is found from the code (every `.toLowerCase()` reachable in the flows of this effort: update, switcher, held screen, sync, roles) and recorded in Notes with the path that reaches it with an undefined value.
- [x] A test that fails first reproduces it, and passes after the fix.

### 37 · fix(organization): a step a reader does not need holds no reader

Authoritative: [[efforts/857-updating-never-locks-a-member-out/spec]], and [[efforts/857-updating-never-locks-a-member-out/spec]] (*Duplicates never cost a record*).

Found while building ticket 33: a member with a read-only grant cannot apply a step, so with `0007` pending every existing workspace refused them as `WorkspaceBehind` until a full-access member opened it. A step declares whether a reader needs it; one that only removes a rule (`0007`) does not, so a read-only member opens the workspace as it is and the next full-access member applies the step.

Traces requirement 1, requirement 13, criterion 1 and criterion 13.

- [x] Each step declared after 857 says whether reading needs it; `0007` says no, and a step that adds a table or a column reads say yes; the declaration test pins both.
- [x] A member with a read-only grant opens a workspace whose only pending steps a reader does not need, sees every record, writes nothing to the workspace or the organization, and is never refused `WorkspaceBehind`; a test.
- [x] A workspace with a pending step a reader needs still refuses a read-only member as `WorkspaceBehind`, as 0.20 does; a test.

### 38 · fix(records): the save check looks only at a value the person changed

Authoritative: [[efforts/857-updating-never-locks-a-member-out/spec]], and [[efforts/857-updating-never-locks-a-member-out/spec]] (*Duplicates never cost a record*).

Found by the research of 2026-10-07: once two different records share a value made apart, the save check of ticket 34 refused any edit of either, even one that left that value alone. An edit is checked only on a unique field it changes, so two records that already share a value stay fully editable.

Traces requirement 14 and criterion 14.

- [x] Editing a tenant, complex or contract that shares a value with another record, without changing that value, saves; a test per table over a workspace without the unique indexes.
- [x] Changing a unique field to a value another live record holds is still refused with today's message; the import writes keep their check; tests.

### 39 · fix(records): the heal never hides, doubles or misreads a record

Authoritative: [[efforts/857-updating-never-locks-a-member-out/spec]], and [[efforts/857-updating-never-locks-a-member-out/spec]] (*Duplicates never cost a record*).

Found by the review of the reopened work: the heal compared a contract's derived `status` as if a person entered it, left a copy hidden forever when its survivor was deleted, let an edit on a just-retired copy wait for another machine's sync, filtered only the first table of a comma join, and deleted contract links by `rowid`.

Traces requirement 14 and criterion 14.

- [x] A contract's `status`, and every other column the app derives rather than a person enters, is left out of the comparison and of the carry of later edits; two copies of the same contract, one paid and one not, pair, and the payment counts once; a test reproducing the review's case.
- [x] A retired record whose survivor no longer exists has `merged_into` cleared and reappears, on every build from this branch; a test with the survivor deleted (as a 0.20 user deleting the copy they see would).
- [x] The pass also runs after this machine's own writes when they touch a retired record, so an edit saved to a just-retired copy reaches its survivor without waiting for another machine; a test.
- [x] `keepRetiredOut` filters every retirable table of a comma join; a test.
- [x] The heal never targets `contract_unit` rows by `rowid`; it keys them by the link's own columns; a test, and the live heal test still passes on throwaway databases.

### 40 · fix(organization): a full-access machine brings every workspace up, so readers barely wait

Authoritative: [[efforts/857-updating-never-locks-a-member-out/spec]], and [[efforts/857-updating-never-locks-a-member-out/spec]] (*Duplicates never cost a record*).

Found by the review of the reopened work: `0008` adds columns every read names, so a member with a read-only grant cannot open a workspace still behind it until a full-access member opens that workspace on this build, which made ticket 37 inert on real data. A reader needs the columns and cannot add them, so the wait is shrunk instead: after sign-in, a machine on this build with full access brings every workspace it may write up to date in the background, and a reader meanwhile meets the workspace-held screen saying it waits for someone with full access to open it on the new version.

Traces requirement 1, requirement 7 and criterion 1.

- [x] After a sign-in, resume or heartbeat on this build, each workspace the member holds with full access and that is behind steps it may apply is brought up in the background, one at a time, under the lease, without opening it in the interface and without slowing the open workspace; a failure is logged and retried on a later beat; tests.
- [x] A member with a read-only grant whose workspace is behind a step a reader needs meets the workspace-held screen with a reason saying it is waiting for someone with full access to open it on the new version, in Arabic and English, with the other workspaces reachable; never a generic failure; a test.
- [x] Ticket 37's tests are complemented by one on the shipped ladder (pending `0007` and `0008`) showing the reader's screen, and one showing the reader opens once a full-access machine has brought the workspace up.

### 41 · docs: the rules, contexts and comments say what the duplicate fix did

Authoritative: [[efforts/857-updating-never-locks-a-member-out/spec]], and [[efforts/857-updating-never-locks-a-member-out/spec]] (*Duplicates never cost a record*).

Found by the standards review of the reopened work: the step declaration contract and the organization context say nothing of `readers_need`; comments describe three retirable tables where there are five, and a condition the helpers never got; three tickets do not say why they carry no changeset; two strings say devices where the app says machine; a tenant import comment still names the unique constraint; `api-layer.md` does not mention the statement rewrite; and a paragraph in `testing.md` sits in the wrong place.

Traces requirement 14.

- [x] `rules/migrations.md` *Every step declares its kind and its floors* names `readers_need` and its test, and `contexts/desktop/organization.md` says what a read-only member meets behind a step (tickets 37 and 40).
- [x] `retired.ts`, `client.ts` and `persistence.md` describe the five retirable tables and the six exclusion tests; the three save-check helpers' comments say retired records are kept out by the statement rewrite.
- [x] Tickets 34, 37 and 38 say in Notes why they carry no changeset; `duplicateValues` and `identicalRecords` say machines; `tenant/transfer.ts`'s comment no longer names the unique constraint; `rules/api-layer.md` says `createDatabase` rewrites every statement to keep retired rows out; the heal paragraph in `rules/testing.md` sits after the explanation it interrupted, wrapped as the file is.
- [x] `node .aep/scripts/validate.mjs` passes; `pnpm check` and `pnpm lint` pass.

## Constraints and notes of each ticket

### 01 · refactor(upgrade): every step declares its kind and floors

**Constraints.**

- No behaviour changes in this ticket: nothing reads the verdict yet, and the existing refusals stay as they are until ticket 04.
- Shipped migration files are not edited ([[rules/migrations]]).
- Write the failing test first, at the level [[rules/testing]] fixes ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]), unless nothing here is observable by a user; say so in Notes if none.

### 02 · feat(organization): each machine records what it runs

**Constraints.**

- A column on `machine` is ruled out: a pre-857 build's whole-row `INSERT OR REPLACE` would wipe it.
- Write the failing test first, at the level [[rules/testing]] fixes ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]), unless nothing here is observable by a user; say so in Notes if none.

### 03 · feat(organization): additions arrive on their own

**Constraints.**

- Reach the step declarations and floors through the structure ticket 04 settled under `guard/cycle.rs`.
- The copy and the fresh-database check of effort 838 still wrap anything applied.
- Shipped migration files are not edited ([[rules/migrations]]).
- Write the failing test first, at the level [[rules/testing]] fixes ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]), unless nothing here is observable by a user; say so in Notes if none.

### 04 · fix(organization): the floors are judged at every way in, after a pull

**Constraints.**

- The frontend's reaction to `heldByVersion` and `standing` is tickets 11 and 12; here they only cross the boundary, with their TS types.
- Write the failing test first, at the level [[rules/testing]] fixes ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]), unless nothing here is observable by a user; say so in Notes if none.

### 05 · feat(database): a machine below the write floor is read-only

**Constraints.**

- `contract.reconcile` writes after a pull; it must be refused or skipped while read-only, not fail loudly.
- The read-only notice is ticket 12.
- Write the failing test first, at the level [[rules/testing]] fixes ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]), unless nothing here is observable by a user; say so in Notes if none.

**Notes.**

- **`PRAGMA query_only` is honoured, measured first (2026-10-07)** on a workspace replica's own
  connection (`turso` as locked, `turso_core` 0.8.2): with it on, `INSERT`, `UPDATE`, `DELETE`,
  `CREATE TABLE` and `DROP TABLE` each answer `Parse error: Cannot execute write statement in
  query_only mode` and change nothing; a `SELECT` answers as before; a batch of reads inside a
  transaction runs; `PRAGMA query_only = 0` lets the next write through on the same connection.
  The pragma is a field of each connection (`Connection::query_only`, default false), so the sync
  engine's own connections, which apply a pull, are untouched. So the refusal is enforced with it,
  not by classifying statements; `database::floor::hold_writes` sets it on every checkout and
  `the_engine_refuses_every_write_under_query_only_and_reads_on` keeps the measurement as a test.
- Measured against the scripted server: a push is `POST /v2/pipeline` and a pull
  `POST /pull-updates`; the push test asserts on those targets.
- The organization's connection is held to reading only for the length of one `as_member` act and
  released after it, because an organization waiting for its owner is `ReadOnly` by the same
  verdict and the owner's upgrade writes through that connection.
- The frontend folds only a verdict on the workspace open (`readOnlyByVersionIn`); a verdict on the
  organization is the shell's refusal of the organization's acts, which crosses as
  `host.organizationReadOnlyByVersion` with its sentence.
- `contract.reconcile` is skipped while the identity is read-only by version, so a launch and a
  heartbeat do not fail on it; the owner's credential renewal (`workspace_renew_due`) is skipped
  while the organization is not writable, since it mints at Turso before writing.
- No changeset: nothing here is observable until a floor can be raised (ticket 07), and the notice
  a person sees is ticket 12's.

### 06 · feat(permission): the upgrade data permission

**Constraints.**

- No command uses the flag yet; ticket 07 does.
- Nothing is written to existing organizations here; ticket 15 re-issues the certificates (the plan's Migration).
- Write the failing test first, at the level [[rules/testing]] fixes ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]), unless nothing here is observable by a user; say so in Notes if none.

### 07 · feat(organization): the upgrade is run on purpose

**Constraints.**

- The `describes` keys of each step need sentences in Arabic and English, owned by this ticket.
- This ticket ships no interface; ticket 08 does.
- Write the failing test first, at the level [[rules/testing]] fixes ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]), unless nothing here is observable by a user; say so in Notes if none.

### 08 · feat(organization): the upgrade sheet, and a capability waits for its upgrade

**Constraints.**

- Read [[contexts/desktop/components]] and [[rules/interface]] before choosing a component.
- Write the failing test first, at the level [[rules/testing]] fixes ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]), unless nothing here is observable by a user; say so in Notes if none.

### 09 · feat(update): the updater runs in Rust and installs at quit

**Constraints.**

- The frontend still calls the JS plugin until ticket 10 moves it to these commands.
- Write the failing test first, at the level [[rules/testing]] fixes ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]), unless nothing here is observable by a user; say so in Notes if none.

### 10 · feat(update): one update action, and the app looks for updates itself

**Constraints.**

- Startup must not import settings internals; that is why the state moves.
- Write the failing test first, at the level [[rules/testing]] fixes ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]), unless nothing here is observable by a user; say so in Notes if none.

### 11 · feat(startup): an organization that cannot open returns to the switcher with its reason

**Constraints.**

- Read [[contexts/desktop/components]] before choosing components; the callout is short and sits above the chosen organization (the human's words: "small callout above when the org is choose about the kind of error it has").
- Write the failing test first, at the level [[rules/testing]] fixes ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]).

### 12 · feat(sync): the running app follows a floor raise

**Constraints.**

- Write the failing test first, at the level [[rules/testing]] fixes ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]), unless nothing here is observable by a user; say so in Notes if none.

### 13 · fix(sync): unsent changes survive an upgrade

**Constraints.**

- Live runs only in Turso group `rentable` of account `saud-alnasser`, creating and deleting throwaway databases; never an existing database. This is the human's bound of 2026-10-07.
- Write the failing test first, at the level [[rules/testing]] fixes ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]), unless nothing here is observable by a user; say so in Notes if none.

### 14 · test(upgrade): every shipped version carries across

**Constraints.**

- Write the failing test first, at the level [[rules/testing]] fixes ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]), unless nothing here is observable by a user; say so in Notes if none.

### 15 · feat(organization): a new permission reaches existing certificates

**Constraints.**

- Data at rest in every organization: the human chose this path on 2026-10-07; follow the plan's Migration and stop if it cannot be met.
- Only the owner's machine writes; nothing happens on a member's.
- Write the failing test first, at the level [[rules/testing]] fixes ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]).
- A live check on a throwaway organization in the Turso group `rentable` is listed for the close as a human check.

### 16 · fix(organization): both verdicts cross, and the app follows each

**Constraints.**

- Write the failing test first, at the level [[rules/testing]] fixes ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]), unless nothing here is observable by a user; say so in Notes if none.

### 17 · feat(organization): a link refused for its version offers the update

**Constraints.**

- Write the failing test first, at the level [[rules/testing]] fixes ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]), unless nothing here is observable by a user; say so in Notes if none.

### 18 · feat(update): the app looks for an update whenever it is held

**Constraints.**

- Write the failing test first, at the level [[rules/testing]] fixes ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]), unless nothing here is observable by a user; say so in Notes if none.

### 19 · fix(organization): the organization's upgrade holds every other write

**Constraints.**

- Write the failing test first, at the level [[rules/testing]] fixes ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]), unless nothing here is observable by a user; say so in Notes if none.

### 20 · fix(sync): unsent organization changes survive an upgrade

**Constraints.**

- Live tests touch only throwaway databases the test creates and deletes; no existing database is read or written.
- Write the failing test first, at the level [[rules/testing]] fixes ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]), unless nothing here is observable by a user; say so in Notes if none.

### 21 · fix(upgrade): new data is born with its floor record

**Constraints.**

- Write the failing test first, at the level [[rules/testing]] fixes ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]), unless nothing here is observable by a user; say so in Notes if none.

### 22 · feat(upgrade): a format step that re-signs nothing is a manager's to run

**Constraints.**

- Write the failing test first, at the level [[rules/testing]] fixes ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]), unless nothing here is observable by a user; say so in Notes if none.

### 23 · docs: the rules and contexts the effort moved

**Constraints.**

- No changeset; nothing here is observable by a user.

### 24 · fix(organization): the organization's upgrade runs on Turso in one transaction

**Constraints.**

- Signed rows a step writes are signed on the running machine and sent in the one transaction.
- Write the failing test first, at the level [[rules/testing]] fixes ([[skills/tdd]]).
- No changeset unless a user can observe it; no organization upgrade step ships yet.

### 25 · fix(startup): a refusal signs out only what it is about

**Constraints.**

- Each defect is pinned first by a test that fails on the code as it stands, at the level [[rules/testing]] fixes ([[skills/tdd]]); where a finding turns out not to reproduce, say so in Notes with the evidence and leave its box unticked for the orchestrator.
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]), unless nothing here is observable by a user; say so in Notes if none.

### 26 · fix(sync): only an upgrade's refusal holds a replica

**Constraints.**

- Each defect is pinned first by a test that fails on the code as it stands, at the level [[rules/testing]] fixes ([[skills/tdd]]); where a finding turns out not to reproduce, say so in Notes with the evidence and leave its box unticked for the orchestrator.
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]), unless nothing here is observable by a user; say so in Notes if none.

**Notes.**

- No changeset: the hold this narrows has not shipped, so no user sees a change; the existing unreleased changesets describe the behaviour as it now is (review round two, standards 2).

### 27 · fix(organization): a verdict is judged with its pull and never guesses

**Constraints.**

- Each defect is pinned first by a test that fails on the code as it stands, at the level [[rules/testing]] fixes ([[skills/tdd]]); where a finding turns out not to reproduce, say so in Notes with the evidence and leave its box unticked for the orchestrator.
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]), unless nothing here is observable by a user; say so in Notes if none.

### 28 · fix(organization): connect, the preview and the lease keep what 0.20 did

**Constraints.**

- Each defect is pinned first by a test that fails on the code as it stands, at the level [[rules/testing]] fixes ([[skills/tdd]]); where a finding turns out not to reproduce, say so in Notes with the evidence and leave its box unticked for the orchestrator.
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]), unless nothing here is observable by a user; say so in Notes if none.

### 29 · refactor(update): the update feature owns its words, and one type each

**Constraints.**

- Each defect is pinned first by a test that fails on the code as it stands, at the level [[rules/testing]] fixes ([[skills/tdd]]); where a finding turns out not to reproduce, say so in Notes with the evidence and leave its box unticked for the orchestrator.
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]), unless nothing here is observable by a user; say so in Notes if none.

**Notes.**

- No changeset for the release check: the Rust updater has not shipped, so no user ever saw a server error read as no release (review round two, standards 3).

### 30 · fix(organization): the launch judges its pull before anything writes

**Constraints.**

- Each defect is pinned first by a test that fails on the code as it stands, at the level [[rules/testing]] fixes ([[skills/tdd]]).
- A changeset only if a user can observe it; say so if none.

### 31 · fix(organization): a workspace's hold stays the workspace's, and saves wait only for a pull

**Constraints.**

- Each defect is pinned first by a test that fails on the code as it stands, at the level [[rules/testing]] fixes ([[skills/tdd]]).
- A changeset only if a user can observe it; say so if none.

### 32 · docs: the rules and contexts say what a refusal does now

**Constraints.**

- No changeset of its own.

### 33 · fix(database): the shared database refuses no duplicate

**Constraints.**

- Live tests touch only throwaway databases the test creates and deletes in the Turso group `rentable`; no existing database is read or written; the group is listed before and after.
- Write the failing test first, at the level [[rules/testing]] fixes ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]), unless nothing here is observable by a user; say so in Notes if none.

### 34 · fix(records): uniqueness is checked when saving, with today's words

**Constraints.**

- Write the failing test first, at the level [[rules/testing]] fixes ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]), unless nothing here is observable by a user; say so in Notes if none.

**Notes.**

- **No changeset.** Nothing a person sees changes: these four values were already refused by
  reading the workspace before each write, never by the database's own error, and every refusal
  keeps today's message. What moved is where the read is written, one helper per table, and the
  complex and contract imports asking it again when they write.

### 35 · feat(records): identical records made apart heal into one

**Constraints.**

- The pass changes nothing a person entered: it only moves references and retires an exact copy.
- Live tests touch only throwaway databases the test creates and deletes in the Turso group `rentable`; no existing database is read or written; the group is listed before and after.
- Write the failing test first, at the level [[rules/testing]] fixes ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]), unless nothing here is observable by a user; say so in Notes if none.

**Notes.**

- **An older build shows both copies, and is left so.** A build before `0008` does not know
  `merged_into`, so it reads a retired copy as the record it was. Before any pass ran it showed
  both copies anyway, so the heal makes nothing worse there; an edit it makes to the copy is
  carried to the record that stayed.
- **No changeset.** A person never sees a copy, and ticket 33's entry already says every record
  saved apart is kept.
- **Children heal one to one** (the coordinator's ruling at review): a unit, a contract or a payment
  under a retired copy pairs with an identical one under the survivor and is retired into it, or
  moves when it has none, so units are not listed twice and a paid amount does not double. `0008`
  adds the two columns to `unit` and `payment` as well, which it could since it had not shipped.
- **What a person entered** leaves out what the application derives: a unit's status and a
  contract's paid and expected amounts. `merged_as` holds a copy's fields as they last matched, the
  baseline a later edit of the copy is carried against.

### 36 · fix(desktop): the interface no longer crashes reading toLowerCase

**Constraints.**

- Write the failing test first, at the level [[rules/testing]] fixes ([[skills/tdd]]).
- A changeset for `@rentable/desktop` in a user's words, in the same commit ([[references/changesets]]), unless nothing here is observable by a user; say so in Notes if none.

**Notes.**

**Cause.** The dev log printed a stack after the error line, and it pins the path: `handleKeydown` (`apps/desktop/src/lib/shortcut/component/listener.svelte:12`) → `Shortcuts.answering` (`shortcut.svelte.ts:53`) → `ShortcutRegistry.answering` (`shortcut.ts:184-188`) → `matchesShortcut` → `matchesShortcutKey` (`packages/design/src/lib/shortcut.ts:51`), at `event.key.toLowerCase()`. The undefined value is the keydown's `key`, not a flag, reason, release field, locale or machine name. Chromium (WebView2 here) sends the window a plain `Event` named `keydown`, with no `key` or `code`, when a remembered sign-in is picked from the autofill list. The human signed in through a remembered session in that run. The code predates this effort (#793 and #855); the effort's flows only reached it through the sign-in fields.

**Fix.** `matchesShortcutKey` takes a keydown whose key and code are optional, and a keydown without a key matches no shortcut. The test `a keydown that carries no key is no shortcut, and does not throw` in `packages/design/src/lib/tests/shortcut.test.ts` failed first with the logged `TypeError`.

**No changeset.** Nothing here is observable to a user: the throw only cut short a keydown that no shortcut answered.

### 37 · fix(organization): a step a reader does not need holds no reader

**Constraints.**

- Write the failing test first, at the level [[rules/testing]] fixes ([[skills/tdd]]).
- A changeset only if a user can observe it; say so if none.

**Notes.**

- **No changeset.** The hold this lifts was never in a person's hands: `0007` is the only step a
  reader does not need, and it arrives in this same release, so no released build ever held a
  reader behind it. Every step shipped before 857 still holds a reader as 0.20 did.

### 38 · fix(records): the save check looks only at a value the person changed

**Constraints.**

- Write the failing test first, at the level [[rules/testing]] fixes ([[skills/tdd]]).
- A changeset only if a user can observe it; say so if none.

**Notes.**

- **No changeset.** Two records can share a value only since `0007` dropped the rules (ticket 33),
  which has not shipped, so no released build ever refused such an edit. Ticket 33's entry already
  says every record saved apart is kept.

### 39 · fix(records): the heal never hides, doubles or misreads a record

**Constraints.**

- Live tests touch only throwaway databases the test creates and deletes in the Turso group `rentable`; the group is listed before and after.
- Each defect is pinned first by a test that fails on the code as it stands, at the level [[rules/testing]] fixes ([[skills/tdd]]).
- A changeset only if a user can observe it; say why in Notes if none.

**Notes.**

- **The derived columns** on the five kinds that heal are a unit's `status`, and a contract's
  `paid_amount`, `expected_amount` and `status`; a tenant, a complex and a payment hold none.
  `deriveContractStatus` keeps `terminated` as it finds it, so whether a contract was terminated
  is a person's act: that much of `status` is still compared and carried, and the rest is not. A
  copy terminated after its merge terminates the contract that stayed; one unterminated is written
  `active`, which the reconcile after the pass derives from.
- **A copy is shown again** wherever its chain of `merged_into` does not reach a record shown,
  the record gone or the chain running round; both columns are cleared, and the next step of the
  same pass retires it again if it is still a copy of one shown.
- **This machine's own writes** owe the pass where a statement names a table that heals with a
  word that writes, and the workspace holds a retired record; the next heartbeat runs it.
- **No changeset.** The heal has not shipped; ticket 35 brought it on this branch, and nothing here
  is observable against a release.

### 40 · fix(organization): a full-access machine brings every workspace up, so readers barely wait

**Constraints.**

- Each defect is pinned first by a test that fails on the code as it stands, at the level [[rules/testing]] fixes ([[skills/tdd]]).
- A changeset only if a user can observe it; say why in Notes if none.

### 41 · docs: the rules, contexts and comments say what the duplicate fix did

**Constraints.**

- No changeset of its own.
