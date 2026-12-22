---
status: implemented
title: Permissions are a role and an override
---

# Outcome

A member's permissions are computed, the way Discord computes them, from two things an
organization can see and reason about: **the one role they hold**, a named set of flags, and **an
override on their own row**, a set of flags that changes that role for them alone. Every act in
the application, administrative or on a record, is a flag. Three roles exist in every organization
and cannot be removed: owner, manager and member. Between manager and member, an organization adds
its own roles, ranked, and whoever holds the flag to manage roles shapes them, below their own
rank, without the owner present.

## Scope

- The permission vocabulary: one flag per act, administrative and record acts alike, in one
  bitmask.
- Roles: the three built in, custom roles between manager and member, their rank, and what each
  carries.
- The per-member override and how a member's effective permissions are computed from it.
- Who may change roles, assignments and overrides, and the rule that nobody grants what they do not
  hold.
- The chain of trust that lets a manager put a signing act into effect without the owner.
- Enforcement of every flag, in the interface and at the command or router that performs the act.
- An in-place upgrade of an organization in the format that exists today, run by its owner, and a
  clear refusal of a newer format.
- A copy of the organization database taken before its format changes, and of a workspace database
  before a migration changes its schema.
- The organization's format transitions written one to a file, so the next format is one file added.
- A change of shape that commits whole with its version, is checked before it commits, and is
  tested from every version ever shipped; a corrupt local replica rebuilt from its remote.
- The releases this build carries forward, 0.14.0 and after, and a guided move for a machine
  still holding the records of 0.12.0 or 0.13.0, which kept them in one local file.
- The surfaces in the settings area where roles are defined and a member's role and override are
  set.

## Requirements

1. **Every act is a flag.** Each act the application performs on behalf of a member, in the
   organization or in a workspace, is gated by exactly one named flag, and a member's permissions
   are one bitmask of those flags. The families are: the organization's administration (today's
   seven acts, the organization's mark, and the acts over roles and members below), and, for each
   record kind (complexes, units, tenants, contracts, payments), viewing, creating, editing and
   deleting. Ending, renewing and restoring a contract are edits of it. One vocabulary is held in
   `packages/workspace-permission` and mirrored in Rust, held together by a test, as today.
2. **Some flags are the owner's alone.** The acts that need the Turso authority (creating and
   deleting a workspace, minting a read-only grant, locking a member out, renewing credentials, the
   Turso account) and handing the organization over are flags the owner holds and that no role and
   no override can carry.
3. **Three roles exist in every organization, and none can be removed or renamed.** **Owner**
   carries every flag, is held by exactly one member (the owner), and its mask cannot be edited.
   **Manager** replaces administrator and carries every flag except the owner's. **Member** is the
   role every other member holds until given another: it carries viewing every record kind and
   creating and editing records, and no deleting and no administration. The manager's and the
   member's masks are editable, within requirement 7.
4. **An organization adds its own roles.** A holder of the flag to manage roles creates a role with
   a name and a mask, renames it, changes its mask, moves it in the ranking, and deletes it. Every
   custom role ranks above member and below manager, and custom roles are strictly ordered among
   themselves. Deleting a role moves each member who held it to member.
5. **Each member holds exactly one role.** A holder of the flag to assign roles gives a member a
   role. Assigning owner is not assignment: it remains the handover, which is the owner's.
6. **Each member may carry one override, and it changes their role for them alone.** The override
   is a bitmask, empty by default. A member's effective permissions are their role's mask
   exclusive-or'd with their override: a flag set in the override turns the role's flag off where
   the role carries it, and on where it does not. The owner carries no override. A holder of the
   flag to override members sets and clears it. *Amended 2026-09-27, the human's call: a member
   given another role loses their override and holds the new role exactly; and adding, editing or
   deleting a kind of record needs viewing it, so no role mask or effective permissions that carry
   one of those without the kind's view flag is ever written.*
7. **Nobody reaches above themselves or grants what they do not hold.** Roles are ranked owner,
   manager, the custom roles in order, member. A member acts on a role (editing, re-ranking,
   deleting, assigning it) only where that role ranks below their own, and on another member
   (assigning their role, setting their override) only where that member's role ranks below their
   own. No member changes their own role or override. And a member changes a flag, in a role's mask
   or in anybody's effective permissions, only where they hold that flag themselves.
8. **One computation, everywhere it is asked.** A member's effective permissions are computed by one
   routine per language from the role row and the member row, and the interface, the router, every
   Rust command, and the verification of a signed row read the same answer. A change to a role or
   an override reaches an open session within one sync heartbeat, as a narrowing does today.
9. **A manager puts a signing act into effect without the owner.** Whoever holds the flag to assign
   roles or override members can give a member any flag they hold themselves, a flag that makes the
   member sign rows included, and it takes effect on the next sync, with the owner's machine off.
   The chain of trust is redesigned so that this holds while every property it protects today still
   holds (see Constraints).
10. **Every flag is enforced where the act happens.** The interface does not offer a control whose
    flag the member lacks, and says why where the control would be expected; the router or the Rust
    command refuses the act again, naming the flag. A member without a record kind's view flag does
    not see records of that kind anywhere in the application. A member on a read-only grant holds
    no create, edit or delete flag in that workspace, whatever their role says.
11. **An older organization is upgraded in place by its owner, and a newer one is refused by name.**
    An organization this build creates carries a format version. When the owner signs in, or
    resumes, on this build against an organization made by an earlier version, the owner's machine
    upgrades it before anything else is read: every member keeps the role they held
    (`administrator` becomes `manager`) and exactly what they could do, through their role and an
    override, record acts included; removed members stay removed; workspaces, grants, pending
    invitations and the mark carry across and verify. Until the owner has done this, any other
    member's sign-in, resume, connect or join reads nothing and says the organization is waiting for
    its owner to open this version. A build meeting an organization of a newer format reads nothing
    from it and says the application is to be updated. *The human's call at /plan, 2026-09-25, was
    no migration, with the one user exporting and importing. Amended 2026-09-26, the human's call on
    the running application: an update replaces the old build, and a refused organization cannot
    sign in, so an export is out of reach; the upgrade is part of the update. Settled at the
    review of tickets 22 and 23: the upgrade also runs when the owner connects on their Turso
    account; it runs only online, after what the machine held is pushed and a pull has completed,
    and otherwise writes nothing and asks the owner for a connection; a member's machine pulls first
    with its own grant and goes on once the owner has upgraded; a machine link is among the ways in
    that wait for the owner.*
12. **Roles are defined in the settings area, and a member's role and override on their card.** The
    organization section lists the roles by rank, each with its flags grouped by family, and lets a
    holder of the flag create, rename, re-rank, edit and delete them. A member's card sets their role
    and their override, and shows, flag by flag, what their role gives, what the override changes,
    and what they end up with. Where the viewer may not change something, the control says why.
    *Amended 2026-09-27, the human's call on the running application, from [[efforts/838-permissions-are-a-role-and-an-override/evidence/research/how-permissions-are-presented]]:
    each permission is a switch, in one list the role editor and the member's card share, grouped
    by kind of record under its icon with viewing as the group's main switch and adding, editing
    and deleting beneath it only while viewing is on, and administration as one group that folds
    to a summary. A member's card names their role above the switches, which show what the member
    ends up with; where any differs from the role the member reads as custom, each difference is
    marked, and a reset puts them back to the role exactly. The override stays out of sight. The
    owner's own acts are one quiet line, not switches. A roles card says, by kind of record and
    with its icon, what the role can do in plain words (full access, can edit, view only), with a
    short line for administration where it has any.*
    *Amended again 2026-09-27, the human's call on the running application: the workspaces a member
    is in sit on their card as one switch each, in or out, and not as a level beside the role. An
    owner-only switch beneath a workspace the member is in locks it to read-only, and says what
    that is: nothing in it can be changed by that member, even outside the application, which is
    the one limit a role cannot give. The grant itself, full access re-sealed or read-only minted,
    is unchanged.*
    *Amended a third time 2026-09-27, the human's call: a member's permissions are three layers,
    their role, then what is changed for them across the organization, then what is changed for
    them in one workspace. The last changes only the kinds of record (viewing, adding, editing and
    deleting each), is set by whoever may change the organization-wide layer, under the same
    rules, and is cleared with it when the member is given another role or reset to their role.
    Beneath a workspace the member is in, their card tailors it with the same switches, measured
    against what they hold across the organization, with a reset and a *read only* preset that
    turns every add, edit and delete off there. The owner's lock to read-only leaves the card and
    the workspace's dialog: *read only* is those switches, enforced by the application, and a grant
    already minted read-only keeps working, reads as read only, and becomes a full-access grant when
    a write is turned back on.*
    *Amended a fourth time 2026-09-28, the human's call on the running application: the switch list
    is a list of groups, each folding as administration folds, and beneath each group its
    permissions, each with its icon, its name and a line saying what it allows. A workspace on a
    member's card is one main switch, access, with its permissions folded beneath it as that same
    list; the read only and reset buttons go, and a switch turned back to what the member holds
    across the organization is no longer set for that workspace. A roles card says little: the
    role's name, who holds it, and one plain line of what it can do.*
13. **Nothing changes an organization's format or a workspace's schema without a copy of it first.**
    Before the owner's machine transforms the organization, and before the member holding a
    workspace's lease applies a pending migration to it, the machine writes a copy of every table
    the database holds, as it stands at that moment, to a file of its own on this machine. Where the
    machine also holds the owner's Turso account, it makes a copy of the database on that account
    too, protected from deletion. The change starts only once the local copy is written and read
    back complete. A local copy that cannot be written stops the change, writes nothing to the
    database, and says so. A copy on the account that cannot be made is logged, and the change goes
    on with the local copy. The log names where each copy is. *The human's call, 2026-09-27: both
    copies, and workspace migrations as well as the organization.*
14. **An organization's next format is one file added.** Each change of format, from one version to
    the next, is written in a file of its own and listed, in order, in one place. The upgrade walks
    that list from the format the organization is in to the one this build ships, in one
    transaction, and writes the `format` row last. What every change of format needs (finding the
    owner, the push and pull before it, the copy, the refusal of a directory that was once newer,
    the transaction and the `format` row) is written once, outside those files, and the version the
    build ships is counted from the list. *The human's call, 2026-09-27.*
15. **A change of shape commits whole with its version, or not at all, and only once checked.** A
    workspace's pending migrations, and the version they bring it to, commit in one transaction on
    the workspace database, and the version is kept in that database as well as recorded in the
    organization; a failure anywhere leaves the workspace exactly as it was, and a second attempt
    finds nothing half done. Before either change of shape commits, a workspace migration or an
    organization's change of format, the database is checked: SQLite's own structural checks
    pass, and its schema is the one a fresh database of that version is built with. A check that
    fails rolls the change back, writes nothing, and says so. *The human's call, 2026-09-27: the
    practice of Android, Room, Signal Desktop and Firefox, as [[efforts/838-permissions-are-a-role-and-an-override/evidence/research/how-updates-migrate-and-fall-back]] finds it.*
16. **Every version ever shipped is migrated in the tests.** For each workspace schema version and
    each organization format this build can meet, which are those of 0.14.0 and after (workspace
    schema 5 on, organization format 1 on; the human's call, 2026-09-27), a test builds a database of that version with
    rows in it, walks it to the shipped version by the path the application takes, and finds the
    schema a fresh build makes and every row carried. A version shipped without such a database
    fails the tests. *The human's call, 2026-09-27, Room's practice.*
17. **A local replica found corrupt is rebuilt from its remote.** Where the engine reports a local
    replica of a workspace or of the organization corrupt, or not a database, the application
    moves the file aside, keeps it under a name that says so, logs it, and pulls the database
    again from its remote, rather than failing every open. What the damaged file held and had not
    sent is lost, and the log says so. Damage the engine reports after the replica opened marks it,
    and the next open sets it aside. *The human's call, 2026-09-27, Firefox's practice.*
18. **The records of 0.12.0 and 0.13.0 are moved over by a guided step, not migrated in place.**
    Those releases came before organizations and Turso and kept every record in one local file.
    Where this build finds such a file holding records, it says so on the way in, and once the
    person has an organization and a workspace, it offers to bring them in: the old file is read
    as the whole-workspace export is, written out as that export file beside the copies so the
    person keeps it, and brought in through the workspace import the application already has, which
    shows what would be created and what turned away before anything is written. The old file is
    never changed or deleted. *The human's call, 2026-09-27: releases before Turso move over by an
    export and an onboarding step.*

# Context

What a member of an organization may do is one hand-edited number with a label beside it, and the
label means almost nothing.

- **A role is a starting point, not a thing.** `owner`, `administrator` and `member` pick the mask a
  row is created with (`mask_of_role` in `tauri/src/organization/permission.rs`,
  `ADMINISTRATION_BY_ROLE` in `packages/workspace-permission/index.ts`); after that a holder of
  `changeRole` edits the row's mask one act at a time (`role::change_role`). Two members both called
  "administrator" can carry different acts, and nothing in the directory says which differs from
  what, or why. Changing what every administrator may do means editing every administrator's row.
- **An organization cannot name its own kinds of people.** A landlord with a bookkeeper, a
  collector and a building supervisor has three roles in mind and two words to choose from.
- **Permissions stop at administration.** The seven acts are all about the organization's
  directory. Inside a workspace every member who holds a grant may create, edit and delete every
  complex, unit, tenant, contract and payment; the one lever is the owner minting a read-only
  grant, which is all or nothing per workspace. A collector who should record payments and never
  delete a contract cannot be expressed.
- **Only the owner can widen anyone into an act that signs rows.** Six of the seven acts write a
  signed row, and a member's first signing act needs a certificate under the organization key,
  which only the owner's password derives (`role::change_role`, the `widens` refusal). An
  administrator who manages people day to day cannot hand anybody an administrative act without the
  owner at their machine.

The cost: the owner is the bottleneck for every change to who may do what, the directory cannot
say what a person is for, and the record data has no permission model at all.

## Assumptions

- **Discord's model as this spec reads it**: a server owner holds every permission; `@everyone`
  is a role every member holds; roles are ranked, and a member manages only roles and members
  ranked below their highest role and grants no permission they lack; basic features (viewing a
  channel, sending, deleting others' messages) are permissions like any other
  (discord.com/developers/docs/topics/permissions). Taken as known, not researched here, because
  the spec departs from it deliberately wherever the human chose (one role, an XOR override, no
  channel overrides).
- **The override is XOR, by the human's call**, with the drift under Risks shown before the choice
  was made.
- **The member role's default** (view everything, create and edit records, delete nothing,
  administer nothing) is this spec's reading of "normal basic permissions" and is the human's to
  correct.
- **A trust chain that lets a manager certify a signer is buildable** within the constraints above,
  as delegation: a certified signer certifies others for no more than they hold, and a row is
  verified by walking to the organization key. `plan.md` sets the design out against the chain as
  the code has it; the design is argued, not prototyped.

# Constraints

- **The bitmask holds 53 flags and no more.** It is one JavaScript number and one SQLite integer,
  and decision 04's guard (`packages/workspace-permission/tests/permission.test.ts`) fails at a
  54th flag, because a value past 2^53 rounds away its low bits and corrupts every row already
  written. The vocabulary this spec asks for is about forty flags.
- **What a row says about authority is signed, and verified against the key the machine pinned,
  never one read out of the database it judges.** A role row, an override and a member's role are
  authority, so each is signed, and a read meeting a row it cannot verify refuses, as every
  verified reader does today (`store.rs`, the module header; `contexts/desktop/organization`,
  *Chain*). This is what stops a member who holds the
  organization database's credential from writing themselves a wider role.
- **The redesigned chain keeps every property the current one has.** Revocation still retires a
  signer without bricking the rows they signed (`store::re_sign_rows_of_certificate` today);
  removal still ends authority; a handover still re-keys under the new owner's own derivation;
  nothing seals one member's key to another; no escrow and no master key.
- **The password and the keys never cross the IPC boundary** (`rules/credentials`). Effective
  permissions are a fact and may; a signing key may not.
- **The owner-only acts stay the owner's because of where the Turso authority is**, not because of
  a flag: it sits in one machine's keyring and in no row, so no role can deliver it. Requirement 2
  names them as flags so the owner's mask is every bit and a refusal names what was missing.
- **There is no service of ours.** Everything is computed and enforced on the members' own
  machines from the replicated organization database, offline included.

# Checks

## What the spec asked for

1. The package names every flag with a bit below 53 and its test still fails a 54th; a test walks
   every mutation in every router and every organization command and fails on one that names no
   flag; the Rust and TypeScript vocabularies are held equal by a test.
2. A test tries to write each owner-only flag into the manager's mask, a custom role's mask, and an
   override, as the owner and as a manager, and every write is refused; the owner's effective
   permissions contain every flag.
3. A newly created organization has exactly the three roles with the masks requirement 3 gives; a
   test tries to delete and to rename each, and to edit the owner's mask, as the owner, and each is
   refused; editing the manager's and the member's masks as the owner succeeds.
4. A test creates, renames, re-masks, re-ranks and deletes a custom role; it ranks between member
   and manager every time; after deletion every member who held it holds member and reads the
   member role's mask XOR their override.
5. Every member row names exactly one role; assigning the owner role through assignment is refused;
   a test assigns each role and reads the effective permissions back.
6. For a role mask R and an override O, a test over every role and a set of overrides reads
   effective permissions equal to R XOR O in both languages; a flag set in O turns off a flag R
   carries and turns on one it does not; the owner's row refuses an override.
7. A test, for each pair of ranks, has a holder of each management flag try to edit, re-rank,
   delete and assign a role at, above and below their own rank, and to set the role and override of
   a member at, above and below them, and of themselves: only the strictly-below cases succeed. A
   holder of every management flag who lacks one record flag tries to switch that flag in a role
   and in an override, on and off, and is refused both ways.
8. The same inputs give the same effective permissions from the TypeScript and Rust routines (a
   shared table of cases); a test narrows a signed-in member's role on one machine and their open
   session refuses the act after one heartbeat.
9. With the owner's machine offline, a manager gives a member who signed nothing before a flag that
   signs rows; after a sync the member's signed row verifies on a third machine. A member who writes
   a role row, an override, or their own member row straight into the database, around the command,
   produces rows every other machine refuses on read. Removing a member, or taking the signing flag
   away, stops rows they sign afterwards from verifying, and the rows they signed before still
   verify.
10. For each flag, a test with a member lacking it finds the control absent or disabled with its
    reason, and the router or command refusing with the flag's name; a member without a kind's view
    flag finds no records of that kind in lists, search, the dashboard, or printouts; a member on a
    read-only grant is refused every create, edit and delete in that workspace.
11. A test builds an organization in the format before this effort (an owner, an administrator
    narrowed by the owner, a member granted administration flags, a removed member, a pending
    invitation, full-access and read-only grants, a mark) and signs in as the owner on the new
    build: afterwards the organization reads as format 2, every member's effective permissions
    equal what they could do before, every row verifies on a second machine, and a half-finished
    upgrade still reads as the old format. The same organization opened first by a member is
    refused, naming the owner, and written to not at all. One carrying a newer format version is
    refused, naming the update, and written to not at all.
12. On the running application, the roles list, the role editor and a member's card show and change
    what requirement 12 says, and a control the viewer may not use says why. Checked by the human.
    Component tests cover the switch list's groups, the view dependency, the custom mark, the
    reset and the roles card's words; a Rust and a TypeScript test refuse a role mask and an
    override leaving a write flag without its view flag; a test gives a member with an override
    another role and finds the override gone.
    *Amended 2026-09-27 with the workspace layer:* the shared table of criterion 6 gains a
    workspace override, read by both languages; a Rust test sets, refuses (an administration flag,
    a flag not held, a rank not above, one's own, a write without its view) and clears one (another
    role, a reset, a withdrawal, a removal, a deleted workspace), and a row written around the
    command beyond its signer's reach is refused on read; the format 2 to 3 change is walked by the
    runner; a TypeScript test finds a record procedure answering by the workspace's layer; component
    tests cover the tailoring, its reset and its read only preset, and no lock anywhere.
13. A test upgrades a format 1 organization and finds a local copy holding every table and row the
    organization held before, and none of the changes; one where the account is reachable finds a
    protected copy made on it from the organization database. A test whose local copy cannot be
    written finds the organization and the workspace unchanged and the refusal given. A test
    applies a pending workspace migration and finds the same two copies of the workspace as it was.
    A copy the account refuses leaves the change going on and a line in the log.
14. The format 1 to 2 change sits in a file of its own. The version the build ships equals the count
    of changes listed plus one, and a test fails a list that skips or repeats a version. A test
    registers a change from the shipped format to the next, under test only, and an organization
    in the shipped format is walked through it by the same upgrade, with the copy, the transaction
    and the `format` row, and no other code touched.
15. A test fails a workspace migration part way and finds the workspace at the version it started
    from, every table as it was, and a second attempt applying the whole tail. A test fails the
    check after a migration, and one after a change of format, and finds each rolled back and the
    refusal given. The workspace's version is read from the workspace database inside the
    transaction, and a test where the organization's record is behind finds nothing applied twice.
16. A test walks every shipped workspace version, seeded with rows, to the shipped version, and
    the format 1 organization to format 2, comparing each with a fresh build's schema and rows.
    Adding a migration without its seeded database fails a test.
17. A test gives the application a replica file that is not a database, and a truncated one, and
    finds each set aside, the database pulled again, and the log naming what was lost. Checked by
    the human against a real replica on the running application.
18. A test builds the local file of 0.12.0 and of 0.13.0 with records, from the migrations each
    shipped, and reads each into the whole-workspace export, every record present; the export file
    written; and the import plan over it creating every record. On the running application, a
    machine holding 0.13.0's file is told on the way in and brings the records into a new
    workspace. Checked by the human.

## What proved it, ticket by ticket

### 01 · feat(organization): one vocabulary of flags, roles and the effective computation

`packages/workspace-permission` and `organization/permission.rs` name every flag the plan lists, on
the bits it gives them, with the families, the owner's flags, the built-in roles' ids, ranks and
default masks, and one `effective` routine per language that a shared table of cases holds equal.
Nothing else reads the new names yet: the old ones stay as aliases on the same bits.

Traces requirements 1, 2, 3 and 6 of [[efforts/838-permissions-are-a-role-and-an-override/spec]], and criteria 1 and 6.

- [x] `FLAGS` holds bits 0 to 39 exactly as [[efforts/838-permissions-are-a-role-and-an-override/spec]], *Components*, lists them; `changeRole` is an alias
      of `assignRole` on bit 2, and `ADMINISTRATION`, `EVERY_ADMINISTRATION` and
      `ADMINISTRATION_BY_ROLE` still export for today's importers (criterion 1).
- [x] The 53-bit guard test still fails a flag at bit 53, and a test holds every flag below it.
- [x] `FAMILIES`, `OWNER_ONLY`, `MEMBER_ADMINISTRATION`, `WRITE_FLAGS` and `BUILT_IN` export, with the
      masks and ranks the plan gives.
- [x] `effective`, `effectiveIn`, `xorOf`, `maskOf` and `permits` are arithmetic; a test at bit 39
      shows `xorOf` and `permits` right where `^` and `&` would coerce to 32 bits.
- [x] A JSON table of `(mask, override, effective)` cases, checked in once, is read by a TS test and
      a Rust test, and both pass (criterion 6).
- [x] The Rust test that reads the package source asserts the names, bits, families and built-in
      defaults, and fails when either side drifts (criterion 1).

### 02 · feat(organization): an organization carries a format, and one from another version is refused by name

A `format` table holds the organization format version, 2. An organization with no format row, or a
newer one, is read no further and written to not at all, at connect, sign-in and launch, and the
refusal tells the person what to do: an older organization is exported workspace by workspace,
deleted, and made again; a newer one needs the application updated.

Traces requirement 11 of [[efforts/838-permissions-are-a-role-and-an-override/spec]], and criterion 11.

- [x] `store::TABLES` and `SCHEMA` carry `format (id, version)`; organization creation writes
      version 2.
- [x] A Rust test opens an organization database in today's schema (no `format`), and one with
      version 3, through connect and through a held replica at launch: each is refused with its own
      `RefusalReason` and sentence, and a table listing before and after shows nothing written.
- [x] A local replica in today's shape is forgotten on launch by the `forget::forget_old_shape`
      pattern, so it never meets the new reader.
- [x] Both refusals have `i18n/en` and `i18n/ar` text and reach the wall or the connect step.
- [x] A TS test imports an export fixture written by today's build (`workspace.get`'s shape) whole
      through `importWhole` into an empty workspace (criterion 11).

### 03 · feat(organization): certificates are delegated and carry a ceiling and a rank

A certificate names its issuer, its ceiling and its rank under its signature, and verifies by
walking to the pinned key; a revocation is a signed row; a row verifies only when its certificate
verifies and the row is within it, by the row-kind table. This ticket builds the chain and its
readers; the flows that write rows move onto it in 04 to 06.

Traces requirement 9 of [[efforts/838-permissions-are-a-role-and-an-override/spec]], and criterion 9.

- [x] `certificate.v2` and `revocation.v1` preimages as [[efforts/838-permissions-are-a-role-and-an-override/spec]], *Architecture*, gives them; the old
      certificate preimage and `revoked_at` are no longer read.
- [x] The walk: issuer signature (the pinned key at a root), issuer not revoked, ceiling within the
      issuer's, rank below the issuer's, issuer holding a `MEMBER_ADMINISTRATION` flag; a cycle and
      a depth past 16 refused. One test per check, each shown failing before it passes.
- [x] A revocation verifies only when its revoker's certificate verifies and outranks the revoked
      one, or is the root; a certificate below a revoked one reads as revoked.
- [x] The row-kind table in `authority.rs` is exactly the plan's; a test per row kind signs it under
      a certificate lacking the flag, and under one not outranking the subject, and both are refused.
- [x] The verified readers in `store.rs` verify through the walk, with a per-read certificate cache.

### 04 · feat(organization): members and roles are rows the chain signs

A member row is `member.v3`, carrying its id, `role_id` and `override` under signature, and a removal
as signed `removed_at`; roles are `role.v1` rows; a new organization is created with its format, the
owner's root certificate, and the manager and member role rows. The shared routine that issues a
fresh certificate, revokes the old one and re-signs its rows (mark and roles included) exists and is
tested, ready for 05 to 07.

Traces requirements 3, 5 and 9 of [[efforts/838-permissions-are-a-role-and-an-override/spec]], and criteria 3, 5 and 9.

- [x] `member` and `role` tables, and their preimages, as [[efforts/838-permissions-are-a-role-and-an-override/spec]], *Data Model* and *Components*, give
      them; the `role` and `permissions` columns are gone; the owner role is the constant, not a row.
- [x] `create_organization` yields exactly the owner (root certificate, ceiling every flag), and the
      manager and member rows with `BUILT_IN`'s masks and ranks (criterion 3).
- [x] Every member row names exactly one role, and a member row naming the owner role verifies only
      for the owner (criterion 5).
- [x] A member row whose signer does not outrank the role it names is refused on read.
- [x] `store::re_sign_rows_of_certificate` covers `mark` and `role`; a test retires the certificate
      that set the mark and still reads the mark.
- [x] The issue-revoke-re-sign routine writes the new certificate, the revocation and the re-signed
      rows in one transaction, and refuses, naming the flag, where the actor cannot sign a row the
      old certificate signed.

### 05 · refactor(organization): invitation, reset and removal run on the delegated chain

Inviting, making a link, resetting a password, ending sessions, removing and locking out read the
actor's effective permissions and rank from their verified row, and issue or revoke delegated
certificates through 04's routine. `member_create` takes a role id and an override. Reset and
removal are no longer the owner's alone; lock-out still is.

Traces requirements 5, 7 and 9 of [[efforts/838-permissions-are-a-role-and-an-override/spec]], and criteria 5, 7 and 9.

- [x] `member_create` takes `role_id` and `override`, refuses a role not strictly below the actor,
      and refuses an override or role carrying a flag the actor lacks (criterion 7).
- [x] The new member's certificate is issued from the actor's, with the ceiling and rank of their
      effective permissions; no organization key is derived.
- [x] A manager resets a member's password with no organization key derivable in the test; the
      member's fresh certificate verifies and the rows their old one signed still verify.
- [x] A manager removes a member; rows signed under the removed member's certificate afterwards are
      refused; rows signed before verify (criterion 9).
- [x] A removal whose departing certificate signed a row the actor cannot sign is refused, naming
      the flag.
- [x] Lock-out stays the root's; the `session.role` snapshot checks in these files read the verified
      row.

### 06 · refactor(organization): grants, workspaces, the mark and the handover run on the delegated chain

Granting and withdrawing, renaming a workspace, setting the mark, renewing credentials and handing
the organization over run on the delegated chain and on flags: the mark on `manageMark`, the owner's
acts on the owner's verified row. The handover re-issues the root certificate under the new key and
every certificate the previous owner issued directly.

Traces requirements 2 and 9 of [[efforts/838-permissions-are-a-role-and-an-override/spec]], and criteria 2 and 9.

- [x] `mark::require_administrator` is gone; setting and clearing the mark require `manageMark`.
- [x] `require_owner` and every `session.role == OWNER` check in these files read the verified row.
- [x] For each `OWNER_ONLY` act, a manager holding every other flag is refused and the owner
      succeeds; the owner's effective permissions equal every flag (criterion 2).
- [x] After a handover, every certificate verifies under the new pinned key, the previous owner reads
      as a manager, and a certificate they issued as owner is re-issued under the new owner.
- [x] A grant made by a manager verifies on a third store; a read-only grant signed by a non-root is
      refused on read.

### 07 · feat(organization): a manager shapes roles and assigns them below their rank

The role commands, `member_assign_role` and `member_set_override` exist, each gated on its flag, on
rank, on "never yourself" and on "only flags you hold", and each change re-issues the affected
members' certificates in the same act. A manager gives a member a signing flag with the owner's
machine off, and it verifies on the next sync.

Traces requirements 3, 4, 5, 6, 7 and 9 of [[efforts/838-permissions-are-a-role-and-an-override/spec]], and criteria 1, 3, 4, 5, 6, 7 and 9.

- [x] `organization_roles`, `role_create`, `role_rename`, `role_set_mask`, `role_move`,
      `role_delete`, `member_assign_role` (replacing `member_change_role`) and `member_set_override`
      exist with the signatures and gates in [[efforts/838-permissions-are-a-role-and-an-override/spec]], *Interfaces*.
- [x] Deleting or renaming a built-in role, or editing the owner's mask, is refused; the owner edits
      the manager's and the member's masks (criterion 3).
- [x] The role lifecycle: custom ranks stay strictly between member and manager after every move,
      a renumbering included; deleting a role moves its holders to member, reading the member mask
      XOR their override (criterion 4).
- [x] Assigning the owner role is refused (criterion 5); the owner's row refuses an override
      (criterion 6).
- [x] The rank matrix: for each management flag and each of above, equal, below and self, every act;
      only strictly below succeeds. A holder of every management flag lacking one record flag
      switches it in a role and in an override, on and off, and is refused both ways (criterion 7).
- [x] Three stores on one database, no organization key derivable: a manager assigns a role holding
      `inviteMember` to a member, and after a sync that member's invitation row verifies on the
      third store; editing a role's mask re-issues every holder's certificate (criterion 9).
- [x] A Rust test lists every organization command with its gate and fails on one with none
      (criterion 1, the Rust half).

### 08 · feat(desktop): effective permissions and roles cross the boundary

`SessionFacts`, `OrganizationMember` and the roles list carry the role, its rank, the override and
the effective permissions; the tRPC identity holds the effective permissions for the current
workspace, with a read-only grant's writes cleared; and a change on another machine reaches the
router and the interface within one sync heartbeat.

Traces requirements 8 and 10 of [[efforts/838-permissions-are-a-role-and-an-override/spec]], and criteria 8 and 10.

- [x] `SessionFacts` and `OrganizationMember` gain `roleId`, `roleName`, `rank` and `override`;
      `permissions` is effective; `RoleFacts` crosses from `organization_roles`; the TS types in
      `platform/host.ts` match, and nothing about a certificate crosses.
- [x] `actingIdentity` sets `permissions` to `effectiveIn(session.permissions, accessLevel)` for the
      current workspace; on a read-only grant every `WRITE_FLAGS` bit is clear (criterion 10).
- [x] After a heartbeat pull the organization state and the context's identity are re-read; a test
      changes the host's state across a heartbeat and the next call's permissions follow it
      (criterion 8).
- [x] `requirePermission`'s refusal names the flag and does not say "in this workspace" for an
      organization flag.

### 09 · feat(desktop): every record procedure names its flag

Every procedure in the app router names its flag in tRPC `meta` and is gated on it, as [[efforts/838-permissions-are-a-role-and-an-override/spec]],
*Components*, maps the record routers; the dashboard leaves out each figure whose kind the member
cannot view; and a test walks the router and fails on a procedure that names nothing.

Traces requirements 1 and 10 of [[efforts/838-permissions-are-a-role-and-an-override/spec]], and criteria 1 and 10.

- [x] `initTRPC` carries a typed `meta`; `procedure.permitted` records its flags there;
      `procedure.member` records that it is a member's own act.
- [x] Every complex, unit, tenant, contract, payment, history, dashboard and workspace procedure is
      gated as the plan maps it; export needs every `view*`, import every `create*`.
- [x] A test walks `appRouter._def.procedures` and fails on a procedure with no flag and no member
      meta (criterion 1).
- [x] For each record flag, a router test calls a procedure it gates with an identity lacking it and
      is refused naming the flag; on a read-only grant every create, edit and delete is refused
      (criterion 10).
- [x] `contract.dashboard` returns no payment figure to an identity lacking `viewPayment`, and no
      contract figure to one lacking `viewContract`.

### 10 · feat(desktop): the interface offers only the record acts a member may perform

Record acts, creates, bulk actions, imports and undo check the member's flags; an act the member
lacks is shown refused with a reason on a card or a page and is not offered in the palette; a kind
the member cannot view is absent from navigation, search, cross-kind panes, the dashboard and print.

Traces requirement 10 of [[efforts/838-permissions-are-a-role-and-an-override/spec]], and criterion 10.

- [x] Each concept's `acts.ts` sets `unavailable` with a reason naming the missing flag; component
      tests per concept show the reason, and show the palette not offering the act.
- [x] `layout/create.ts`, the directories' bulk actions, the import dialogs and `design/inverse.ts`
      check the same flags, each with a test.
- [x] Without a kind's view flag, `layout/navigation.ts` omits it, `layout/record-search.ts` does not
      search it, the tenant's and the unit's contracts panes and the contract's payment ledger are
      absent, and the receipt and the schedule are not offered; each with a test.
- [x] On a read-only grant every create, edit and delete control reads as refused with the read-only
      reason.

### 11 · feat(organization): roles are defined in settings and set on a member's card

The organization section of the settings area lists roles by rank with their flags grouped by
family, and a role editor in the edge panel creates, renames, moves, edits and deletes them. The
member sheet sets a member's role and override and shows, per flag, the role's value, the override
and the result. Every "administrator" a person reads says "manager", and the vocabulary's old aliases
are removed.

Traces requirements 3 and 12 of [[efforts/838-permissions-are-a-role-and-an-override/spec]], and criterion 12.

- [x] A roles block in the organization section, and the role editor as an edge panel, per
      [[rules/interface]]; component tests for the order, the grouping, and each write calling its
      command.
- [x] The member sheet's role picker and override editor replace the segmented control and
      `member-acts.svelte`; a component test shows role, override and result for a flag the override
      flips each way.
- [x] A control the viewer may not use is disabled with its reason (rank, self, or the flag), with a
      component test for each reason.
- [x] `role-table.svelte` is removed; "administrator" appears in no `i18n/en` or `i18n/ar` value;
      `ADMINISTRATION`, `ADMINISTRATION_BY_ROLE`, `EVERY_ADMINISTRATION` and `changeRole` have no
      importer and are deleted.
- [x] Criterion 12 is handed to the human at the close, on the running application.

### 12 · docs(organization): the context describes the new chain, and the changeset says it breaks

`contexts/desktop/organization` is rewritten for delegated certificates, signed revocations, roles,
overrides and the format version, with the corrections that describe the old chain retired rather
than stacked; `rules/credentials` says what the session carries now; a changeset marks the release as
breaking and says how an organization made by an earlier version crosses over.

Traces requirements 9 and 11 of [[efforts/838-permissions-are-a-role-and-an-override/spec]], and criterion 11.

- [x] The *Chain*, *Authority* and *Boundaries* entries describe this effort's chain and cite the
      spec and the plan; no sentence describes `revoked_at` as a revocation, an administrator, or
      the seven acts as the whole vocabulary.
- [x] The *Client boundary* sentence in `rules/credentials` names what `OrganizationSession` carries.
- [x] A minor changeset says the organization format changed, that an older one is refused, and the
      export, delete, create and import steps.
- [x] `node .aep/scripts/index.mjs` and `validate.mjs` pass.

### 13 · feat(desktop): a record kind the member cannot view is absent from every other kind's results

Converge, round 1. Requirement 10 says a member without a kind's view flag does not see records of
that kind anywhere in the application; tickets 09 and 10 left the kind's own procedures, lists,
panes and palette out, but other kinds' results still carry its fields. A contract's rows, queue
and ranks carry the tenant's name and phone, a payment carries its contract's reference, a tenant's
directory row carries a count of their contracts, and the export control is offered without the
view flags `workspace.get` requires. After this, every field of a kind the member cannot view is
left out of every other kind's results and printouts, and the export is offered only with every
view flag.

Traces requirement 10 of [[efforts/838-permissions-are-a-role-and-an-override/spec]], and criterion 10.

- [x] A router test per record router shows every field of another kind left out of its results
      for an identity lacking that kind's view flag: the contract's rows, queue, ranks and reminder
      without `viewTenant` carry no tenant name or phone, a payment without `viewContract` carries
      no contract reference, a tenant's row without `viewContract` carries no contract count, and
      any unit or complex field without its view flag likewise.
- [x] The contract's printed page and the receipt and schedule leave out the fields of a kind the
      member cannot view, with a test for each printout.
- [x] The export control is unavailable, with the reason naming the missing view flag, unless every
      `view*` flag is held, with a component test.
- [x] The interface draws a row whose other-kind field is left out without a broken cell: a test per
      directory shows the column absent or the cell empty with nothing named.

### 14 · fix(organization): a role and an override set together are one act

Converge, round 1. Ticket 11's member card saves a changed role and a changed override as two
commands, `member_assign_role` and then `member_set_override`, so requirement 7's "flags held" is
checked on the state between them: a combination that changes only flags the actor holds can be
refused at the first step, and a refusal at the second leaves the first applied. After this,
assigning a role takes the override with it, the check compares the member's effective permissions
before and after the whole change, and the card saves both in one call.

Traces requirements 5, 6 and 7 of [[efforts/838-permissions-are-a-role-and-an-override/spec]], and criteria 5 and 7.

- [x] `member_assign_role` takes an optional override, and with one given, "flags held" compares the
      member's effective permissions before and after the role and the override together; the
      command stays gated on `assignRole`, and on `overrideMember` too where the override changes.
- [x] A Rust test gives a member a role whose mask carries a flag the actor lacks together with an
      override switching that flag back, so their effective permissions move only in flags the actor
      holds: one act succeeds where the two steps were refused; and a combination moving a flag the
      actor lacks is refused whole, the row and the certificate unchanged.
- [x] The member card saves a changed role and a changed override in one call, with a component test
      showing one command asked with both.

### 15 · refactor(organization): the old role word retires

Converge, round 1. Requirement 3 replaces the administrator with the manager, and the plan makes a
member's `role` the built-in kind. Tickets 04 to 08 kept bridges for the flows still speaking the
old word: `permission::word_of_role` and `MemberRecord::role_word()` give `MemberSession.role` and
the machine's `HeldOrganization.role` the words owner, administrator, member and removed, and
`permission::role_id_of_word`, `override_for_acts` and `acts_of` translate the seven acts of effort
826. After this, the session and the machine record carry the role's kind, a removal is read from
`removed_at`, and the bridges are gone.

Traces requirement 3 of [[efforts/838-permissions-are-a-role-and-an-override/spec]], and criterion 3.

- [x] `MemberSession.role` and `HeldOrganization.role` hold the role's kind (owner, manager, member
      or custom), and a removed member is known by `removed_at`; a machine record written by an
      earlier build of this effort is read or forgotten by the existing startup pattern.
- [x] `word_of_role`, `MemberRecord::role_word`, `role_id_of_word`, `override_for_acts` and `acts_of`
      have no caller and are deleted; the tests that compared the seven acts compare effective
      permissions instead.
- [x] A grep of the Rust and TypeScript sources finds the word administrator in no role value, no
      role constant and no user-facing string; what is left is named in the commit (the signing
      key's type and derivation purpose, whose value is fixed by every vault).

### 16 · docs(desktop): the rules and the comments follow the flags

Converge, round 1: what the effort falsified is corrected in the effort. `rules/interface` still
describes `member-acts.svelte` under *Form surface* and "a member's role (two)" under *Field kinds*,
and its *Record card actions* does not name the act's `flag`; `rules/api-layer` *Who may call*
describes two procedure kinds and counts member procedures; `api/context.ts` and `api/trpc.ts` say
forty-six of the procedures are member procedures; `workspace/component/permitted.svelte` says every
act on a workspace is administrative. After this, each says what the code does.

Traces requirements 1 and 10 of [[efforts/838-permissions-are-a-role-and-an-override/spec]], and criterion 1.

- [x] `rules/interface` describes the member card's role picker and override editor, the role field
      as a choice among the organization's roles, and the act's `flag` under *Record card actions*.
- [x] `rules/api-layer` *Who may call* names `procedure.permitted`, `permittedAny` and `permittedBy`,
      the meta the router walk reads, and when a procedure is `member` or `public`, with a count that
      matches the walk.
- [x] The comments in `api/context.ts`, `api/trpc.ts` and `permitted.svelte` say what the code does.
- [x] `node .aep/scripts/index.mjs` and `validate.mjs` pass; `pnpm lint` passes.

### 17 · fix(desktop): every organization mutation names its flag

Converge, round 2. Criterion 1 asks for a test that walks every mutation in every router and fails
on one that names no flag. Ticket 09's walk admits a `member` procedure as naming whose act it is,
and the organization router still marks as `member` mutations whose Rust command is gated on a
flag: deleting the organization, creating a workspace, removing a member, renewing credentials,
offering and withdrawing ownership, and setting and clearing the mark. After this, each names the
flag its Rust command checks, the walk fails on a mutation gated in Rust that names none, and the
router's stale sentence about the owner's acts is corrected.

Traces requirements 1 and 10 of [[efforts/838-permissions-are-a-role-and-an-override/spec]], and criterion 1.

- [x] Every organization-router mutation whose Rust command checks a flag names that flag in its
      meta (`deleteOrganization`, `createWorkspace`, `removeMember`, and `lockOut` where the removal
      locks out, `renewCredentials`, `transferOwnership`, `manageMark`), matching the Rust `GATES`
      table; a member's own acts (their password, their sessions elsewhere, accepting an offer made
      to them, opening a workspace they hold) stay `member` and say so.
- [x] A test pairs each organization-router mutation with the Rust command it calls and fails where
      the router names a different flag from the command's gate, or none where the command has one.
- [x] For each of those mutations, an identity lacking its flag is refused by the router, naming it,
      and the owner's own path is unchanged.
- [x] The organization router's sentence that the permission package has no `createWorkspace` or
      `deleteWorkspace` act is corrected.

### 18 · fix(organization): a signed row never reaches wider than its certificate

Review, round one, correctness. Four defects, each shown by a failing test: a member or role row
wider than its signer's ceiling verified everywhere, a member's own row included, and a later role
edit then re-issued the widened member's certificate with that width; an invitation or a reset by
an actor without `grantWorkspace` wrote the account's directory grant, which every reader then
refused, bricking the grants for the whole organization; a rename by a holder of `renameMember` of
somebody at or above them, the owner included, wrote a member row every reader refused; and a
handover left the new owner two live certificates. After this, the chain bounds what a row gives by
the ceiling of the certificate that signs it and refuses a certificate signing its own holder's
row, per the corrected row-kind table in [[efforts/838-permissions-are-a-role-and-an-override/spec]],
*Architecture*; the store refuses to write a row the signer's certificate does not cover, so no
command can write a row every reader refuses; and each command refuses before it writes.

Traces requirements 7 and 9 of [[efforts/838-permissions-are-a-role-and-an-override/spec]], and criteria 7 and 9.

- [x] `authority::covers` refuses a member row whose effective permissions carry a flag the signing
      certificate's ceiling lacks, and one signed by a delegated certificate naming the row's own
      member; and a role row whose mask carries a flag the ceiling lacks. A test per case, each
      shown failing first, reproducing the review's cases: a member widening their own override,
      the widened certificate re-issued by a later role edit, and a manager writing a role with a
      flag they lack.
- [x] The store's writes of a signed row refuse, naming what is needed (`authority::needed_for`),
      a row the signer's certificate does not cover, before anything is written, with a test.
- [x] Making an account and resetting one refuse, naming `grantWorkspace`, an actor who does not
      hold it, since each writes the account's directory grant; with a test that nothing is written
      and the grants still read.
- [x] Renaming a member is refused at or above the actor's rank, of the owner, and of oneself where
      the rules of rank say so, like every other act on an account, with a test that the directory
      still reads.
- [x] After a handover the new owner holds exactly one live certificate, the root; the rows their
      earlier certificate signed are re-signed under it first. The handover test asserts it.
- [x] The Rust comments the effort made false are corrected: `authority.rs` on who sets the mark,
      `error.rs` on `NotAdministrator`, and any other the grep for administrator finds in a comment
      that describes the present.

### 19 · fix(desktop): the roles block and its tests follow the rules

Review, round one, standards. The roles block breaks `rules/interface` in two places: a role card
opens the role editor, where *Row activation* says a row opens its record's page and names only the
members and workspaces directories as settings directories whose page is a sheet; and the list draws
its own head with no sort control and its create outside `directory-tray.svelte`, where *Sort*,
*Search* and *Create* say every list and settings directory has the bar. Beside those, comments and
test titles in the TypeScript the effort changed still describe administrators and the seven acts, a
test writes out a role fixture a shared builder already gives, the palette harness several modules
render lives in one module's tests, the new component tests stub `ResizeObserver` beside the helper
that already does, the member card's role reason is drawn outside the tray the rule says holds it,
and the role editor's comment cites a rule for a weight the rule does not name. After this, each
follows the rule it breaks, or the rule says why it does not.

Traces requirement 12 of [[efforts/838-permissions-are-a-role-and-an-override/spec]], and criterion 12.

- [x] The roles block draws the settings directories' bar (`directory-tray.svelte`) with the one sort
      control (rank, the default, and name) and the create last at its end; its search filters by
      name; component tests for the order, the sort and the create.
- [x] A role card opening its editor is named in `rules/interface`, *Row activation*, beside the
      members and workspaces directories, for the same reason (in the settings directories a record's
      page is its sheet), with the italic history.
- [x] `rules/interface`, *Form surface*, names the role editor's weight and its reason, and the
      editor's comment cites it; the member card's role reason is drawn in the tray, with its test.
- [x] The comments and test titles in the TypeScript the effort changed that describe an
      administrator, the seven acts or `changeRole` describe the present (a grep lists none that
      does not); `acts.test.ts` builds its roles from the shared `fakeOrganizationRole`; the palette
      harness lives in `apps/desktop/src/tests/` and is reached through `#tests/`; the new component
      tests use the shared `ResizeObserver` stub.
- [x] `pnpm check`, `pnpm test`, root `pnpm lint`, `index.mjs` and `validate.mjs` pass.

### 20 · fix(organization): two machines acting together never brick the directory

The human's decisions after review round two. Correctness finding B: a member row was bounded by its
whole effective permissions, which reads the role's mask as it stands now, so two machines acting
offline together made every member read refuse (the owner widening the member role on one while a
lead invited on the other). Finding C: a removed member's row was bounded the same way, so a
removal was refused wherever the member role carried a flag the remover lacked. The human chose
that the race be fixed without anybody having to act, and that a removed member's row grant
nothing. After this, per the table as corrected again in
[[efforts/838-permissions-are-a-role-and-an-override/spec]], *Architecture*, a member row is bounded
by the signer's ceiling in the flags its override switches, a row a certificate no longer covers
grants nothing on read instead of refusing the directory, and a removed member's row grants
nothing and is never refused for what the member role carries.

Traces requirements 7 and 9 of [[efforts/838-permissions-are-a-role-and-an-override/spec]], and criteria 7 and 9.

- [x] `authority::covers` bounds a member row by the ceiling in the flags its override switches, not
      its whole effective permissions; it still refuses a delegated certificate signing its own
      member's row, an override switching a flag the ceiling lacks, and a role row whose mask the
      ceiling does not hold. The review's own-row, override and role-row cases still fail on read.
- [x] The review's race (a lead invites on one replica while the owner widens the member role on
      another, merged) reads the whole directory on every machine, with the new member holding the
      widened member role's permissions; a test, shown failing before the change.
- [x] A member row whose signature and chain verify but which its certificate no longer covers (a
      concurrent rank move leaves one) is read with no permissions rather than refusing the read;
      a test.
- [x] A removed member's row grants nothing, and a removal is not refused for any flag the member
      role carries; the check ticket 18 added for it is gone, and a test removes a member below a
      manager who lacks a flag the member role carries.
- [x] Every command that judged a member row by its effective permissions against a ceiling
      (`role::apply`, the store's write guard, the re-sign pre-check) judges it by the corrected
      table, and the organization context's *Chain* entry says so.
- [x] An uncovered row's content is never carried forward as authority: every act on an uncovered
      row is refused by name but its removal by an actor outranking the member's certified rank; the
      owner's machine repairs the owner's own row from what the owner's secret opens and derives,
      never from the row. Tests for the review's probes: a forged promotion laundered by a rename, a
      covered removal reversed by a re-signed row, a forger's signing key certified by a saving
      assignment, a row naming a gone role; each refused, and each removable.

### 21 · refactor(desktop): the unused workspace gate is deleted

The human's decision after review round two. `workspace/component/permitted.svelte` and the helpers
it alone used (`workspace/permitted.ts`) had no caller before the effort, and beside the gates this
effort built, a documented permission gate that nothing uses misleads. After this, they are gone,
with their test, and nothing names them.

Traces requirement 10 of [[efforts/838-permissions-are-a-role-and-an-override/spec]].

- [x] `workspace/component/permitted.svelte`, `workspace/permitted.ts` and its test are deleted, and
      a grep of the sources and the rules names neither.
- [x] `pnpm check`, `pnpm test` and `pnpm lint` pass.

### 22 · feat(organization): an older organization is upgraded by its owner

The human's call on the running application, 2026-09-26. The effort refused an organization made
by an earlier build and told the person to export each workspace there; an update replaces that
build and a refused organization cannot sign in, so nobody could reach an export. After this, the
owner's first sign-in or resume on this build upgrades a format 1 organization in place, as
[[efforts/838-permissions-are-a-role-and-an-override/spec]], *Migration*, gives it: every member
keeps their role and exactly what they could do, every row is re-signed from the root and verifies
on every machine, and the `format` row is written last. Until then any other member is told the
organization waits for its owner, and nothing is written.

Traces requirement 11 of [[efforts/838-permissions-are-a-role-and-an-override/spec]].

- [x] `ALTER TABLE ... ADD COLUMN` and `DROP COLUMN` are measured through the organization's sync
      connection before the upgrade relies on either; the result is recorded where the 2026-08-20
      drop-and-rename measurement is, and the member columns change by an approach that replicates.
- [x] A Rust test builds a format 1 organization in the main-branch shape (the old tables, `member.v2`
      rows, `certificate.v1` in `administrator_certificate`, the unsigned `revoked_at`) holding an
      owner, an administrator the owner narrowed, a member granted administration flags, a removed
      member, a pending invitation, a full-access and a read-only grant, and a mark; the owner signs
      in on the new build, and afterwards the organization reads as format 2 with the three built-in
      roles and no `administrator_certificate`.
- [x] In that test each member's effective permissions equal the plan's mapping: the old bits 0 to 6
      (`changeRole` as `assignRole` and `overrideMember`), every record flag with delete, and for an
      administrator `manageMark` and `manageRoles`; the owner's row is `owner` with no override; the
      member with administration flags is a `manager` holding exactly their flags; the removed
      member is removed and grants nothing.
- [x] In that test a second store on the same database, which never held the organization key,
      verifies every member, role, certificate, workspace, grant, invitation and mark row, and the
      administrator's and the member's signed acts afterwards verify there too.
- [x] An upgrade cut short before the `format` row is written leaves an organization that still
      reads as format 1, and the owner's next sign-in completes it.
- [x] The same format 1 organization opened first by a member (sign-in, resume, connect, join and a
      machine link) is refused with `OrganizationOlder`, saying it waits for its owner to open this
      version, in English and Arabic, and nothing is written.
- [x] The owner's resume (the remembered key, no password) and `setup::connect_existing` upgrade the
      same way the sign-in does.
- [x] An organization of `format` version 3 is still refused naming the update, and nothing is
      written.
- [x] Remembered sessions survive: `session_epoch` is kept on every row.
- [x] `cargo test`, `pnpm check`, `pnpm test` and `pnpm lint` pass.

### 23 · fix(organization): the upgrade happens once, online, and every machine follows it

Review of ticket 22, correctness. The upgrade as built could strand the organization in four ways:

- a member machine that updated before the owner stayed format 1 and was refused forever, because
  nothing pulled before the refusal;
- an owner upgrading offline, or after a failed push of changes the old build captured, committed
  a local upgrade whose push then failed forever (the measured `Number of arguments mismatch`);
- two owner machines could each upgrade;
- a remote left with only part of the upgrade matched neither format and refused everyone.

After this:
- the upgrade runs only against the organization's latest state;
- it resumes a partial one;
- every machine that meets a format 1 replica pulls before it answers;
- a row an old build signs after the upgrade never breaks a directory read for everyone.

The plan's *Migration* section gets the order as built, the measurement's result and the online
condition, as italic notes.

Traces requirement 11 of [[efforts/838-permissions-are-a-role-and-an-override/spec]].

- [x] The owner's upgrade runs only after the changes already captured on the machine have been
      pushed, or there were none, and a pull has completed. Offline, or with either step failing,
      nothing is transformed and the owner is refused with a reason that asks for a connection, in
      English and Arabic. A test drives each case with nothing written.
- [x] A member machine holding a format 1 replica pulls before it answers, using the member's own
      format 1 credential verified under the format 1 rules. Once the remote reads as format 2, the
      member's sign-in and resume go through. While the remote is still format 1, they get the
      waits-for-its-owner refusal. A test covers both.
- [x] A remote left with part of the upgrade is recognised as unfinished, not as format 2 or as a
      stranger. The owner's next sign-in (from the same machine or another) completes it, and every
      other machine is told it waits for its owner. A test builds each partial state the upgrade's
      order can leave.
- [x] Two owner machines cannot both transform: the second finds the upgrade done, or unfinished and
      completes it, and never replays the first's schema change. A test runs one after the other on
      one database.
- [x] A workspace, grant, invitation or mark row an old build signs after the upgrade never makes the
      directory unreadable for everyone. It is either verified or left out of what is read. A test
      writes one.
- [x] The owner is recognised by the organization key alone:
      - an unsigned `revoked_at` on the owner's format 1 certificate is ignored;
      - `must_change_password` on the owner's row neither hides their vault nor stops the upgrade;
      - a pin that a format 1 handover left stale is settled before the owner test runs.
      Each case has a test.
- [x] A non-key-holder's row saying `owner` maps from its own `permissions` column, as the old
      session read it, and the doc comment says so.
- [x] The join and machine-link refusals are tested against a format 1 organization in the
      main-branch shape, not a format 2 one with `format` dropped.
- [x] `plan.md`, *Migration*, records in italic notes:
      - the order as built, including the push before the pull;
      - the measured result in place of the conditional;
      - the online condition.
- [x] `cargo test`, `pnpm check`, `pnpm test` and `pnpm lint` pass.

### 24 · refactor(organization): the upgrade shares the store's readers and signers

Review of ticket 22, standards. The upgrade copies signing preimages, row readers and sign-in
helpers the store and session already have. Two copies of a preimage can drift apart without
failing to compile. It also threads a test-only cut-short variant through the release build. After
this there is one of each, and nothing compiled into production exists for a test alone.

Traces requirement 11 of [[efforts/838-permissions-are-a-role-and-an-override/spec]].

- [x] The upgrade builds workspace, grant, invitation and mark authorities with the store's own
      helpers, and no copy of a signing preimage remains in the upgrade.
- [x] The format 1 directory reader shares one unverified reader per table with the `signed_*`
      readers. The column lists and row mapping are written once.
- [x] The upgrade reuses the session's username opener and content-key opener, and no copy remains.
- [x] Nothing in the release build exists only so a test can cut the upgrade short. The cut-short
      test drives the writes before `format` and fails the transaction itself.
- [x] Every doc comment in the upgrade says what its code does, including the remembered-key path.
      Every function has one. The places that name where the upgrade runs all name sign-in, resume
      and connect.
- [x] A dropped row is named by a typed value, not a table string and a joined id.
- [x] The upgrade's standing type is private and does not reuse the name `role::Standing`, and the
      record flag set sits in `permission.rs` beside the other flag sets.
- [x] `cargo test`, `pnpm check`, `pnpm test` and `pnpm lint` pass.

### 25 · fix(organization): an upgraded organization is never upgraded again

Review round two of the upgrade, correctness. Today a format 2 organization can be made to look
older, because the `format` row is unsigned. A member holds full access to the organization
database, so they can:

- delete the `format` row;
- recreate `administrator_certificate`;
- add back the old member columns;
- replay a `member.v2` row they once held.

The owner's next sign-in then signs that replayed promotion from the root, undoes a removal, and
deletes every member who holds a custom role.

The review found more problems:

- An owner whose grant had lapsed could never upgrade, and was told to connect.
- Captured old-build changes left the owner's machine refused with the wrong sentence.
- A `format` row written into a remote still in format 1 shape stopped everyone.
- An unsigned `revoked_at` wrote away the workspaces the administrator had signed.
- A row signed under a revoked or unknown certificate made the directory unreadable for everyone.

After this:

- A machine that has once read the organization as format 2 never transforms it again.
- The owner's upgrade transforms nothing where genuine format 2 rows are present, and custom roles
  survive.
- A lapsed owner grant is renewed from the owner's own account.
- Each stuck case names its way out.
- A row that does not verify is left out of what is read, and logged, rather than refusing the
  directory. That is the rule ticket 20 set for member rows, now applied to every row kind.

Traces requirement 11 of [[efforts/838-permissions-are-a-role-and-an-override/spec]].

- [x] A machine that has read the organization as format 2 keeps that fact locally, outside the
      organization database. It never transforms the organization again, whatever the remote's
      `format` row says. A test covers each step:
      1. upgrade;
      2. delete the `format` row;
      3. recreate the old table and columns;
      4. replay an old `member.v2` promotion;
      5. sign in and resume as the owner.

      The test finds nothing written and the replayed row granting nothing.
- [x] The owner's upgrade, on a machine with no such local fact, refuses to transform when the
      organization holds a root certificate that verifies under the pinned key. A test covers it.
- [x] Where a `role` table exists, the upgrade judges members against its verified role rows, so a
      holder of a custom role is carried, not deleted. A test covers it.
- [x] A `format` row present on a database that still carries format 1's table or columns reads as
      unfinished. A missing `format` table is created by the upgrade's last step. A test covers each
      case.
- [x] The owner's upgrade, when the grant on the organization database is lapsed or missing, renews
      it through the owner's own Turso account, the way `setup::connect_existing` mints one, before
      it pushes. A test covers it.
- [x] A member whose pull is refused for a lapsed or missing credential is told the machine needs a
      new link from their organization, not that it waits for its owner. This is in English and
      Arabic, and a test covers it.
- [x] Captured old-build changes a reshaped remote cannot accept (the measured
      `Number of arguments mismatch`) give their own reason, in English and Arabic. The reason says
      that disconnecting this machine and connecting again drops those unsent changes. Nothing is
      written, and a test covers it.
- [x] A workspace row whose format 1 signature verifies is carried, whatever an unsigned
      `revoked_at` says of its certificate. Grants, invitations and member rows still follow the
      revocation. A test covers it.
- [x] A workspace, grant, invitation or mark row signed under a revoked or unknown certificate, or
      beyond what its certificate covers, is left out of what the directory reads and logged. It
      never refuses the whole read. The rows beside it still read. A test covers each row kind.
- [x] `planned` meets a replica without a `succession` table the way `settled` does, and a test
      covers it.
- [x] Where more than one member row's vault opens with the owner's password, the owner's row is the
      one whose format 1 signature verifies as the owner's. A test inserts a copy.
- [x] Two comments are corrected:
      - `database/test/workspace.rs` points the 2026-09-26 measurement at
        `OrganizationStore::format_one_reshape`;
      - the `refuse_another_format` doc and the `waits_for_its_owner` doc in `store.rs` say what is
        true ("nothing was written to the organization").
- [x] `cargo test`, `pnpm check`, `pnpm test` and `pnpm lint` pass.

### 26 · refactor(organization): each format change is a file of its own

The human's call, 2026-09-27. `upgrade.rs` holds the runner and the format 1 to 2 change in one
file, so the next format would be written into the middle of the first. After this, each change of
format is a file under `organization/transition/`, listed in order in `transition/mod.rs`; the
runner in `upgrade.rs` walks the list from the format the organization is in to the one this build
ships, in one transaction, and writes the `format` row last; and `FORMAT_VERSION` is counted from
the list. Nothing an organization, an owner or a member meets changes, as
[[efforts/838-permissions-are-a-role-and-an-override/spec]], *Each format change is a file*, gives it.

Traces requirement 14 of [[efforts/838-permissions-are-a-role-and-an-override/spec]].

- [x] `organization/transition/mod.rs` holds `TRANSITIONS`, each entry naming the format it starts
      from, a name for the log, a refusal check over the directory as it stands, and the plan it
      makes and applies inside the runner's transaction. Its module comment says how the next
      format is added.
- [x] `organization/transition/two.rs` holds what is format 1's alone (the judge, the
      carried permissions, the plan and its steps, `holds_a_root`), and `upgrade.rs` holds none of
      it.
- [x] `FORMAT_VERSION` is `TRANSITIONS.len() + 1`, and a test fails a list whose starting formats
      are not 1, 2, 3 in order.
- [x] The runner reads the format as the `format` row, or 1 where the table does not stand; the
      machine's own `known_format` refuses any entry starting below it; and each entry's refusal
      check runs before anything is written.
- [x] A test-only entry from the shipped format to the next is walked by the same runner for an
      organization in the shipped format, with the transaction and the `format` row, and nothing
      outside the test touched.
- [x] Every test of tickets 22 to 25 passes unchanged but for the paths it imports from.
- [x] `cargo test`, `pnpm check`, `pnpm test` and `pnpm lint` pass.

### 27 · feat(organization): a copy is taken before the organization changes format

The human's call, 2026-09-27. The owner's upgrade rewrites and re-signs every row of the
organization, and if it finishes wrong there is nothing to go back to. After this, the owner's
machine writes a copy of every table of the organization, as it stands after the pull, to a file of
its own under the application's data directory before the transaction starts, and reads it back
complete; where the machine holds the owner's Turso account it also makes a protected copy of the
database there. A local copy that cannot be written refuses the upgrade and nothing is written. The
copy module is shared, and ticket 28 uses it for workspaces. [[efforts/838-permissions-are-a-role-and-an-override/spec]], *A copy before every
change*, gives the shape.

Traces requirement 13 of [[efforts/838-permissions-are-a-role-and-an-override/spec]].

- [x] `tauri/src/backup.rs` writes a logical copy: every table but SQLite's own and the engine's,
      created with its own statement and filled row by row, written as a `.partial` file, each
      table's row count compared with the source's, then renamed into
      `<data_dir>/backups/<database>/`. The three newest per database are kept.
- [x] `TursoPlatform::copy_database` makes a copy seeded from a database in the same group,
      protected from deletion, and removes one it cannot protect; the in-memory platform records
      it. The name fits Turso's 64 characters.
- [x] The owner's upgrade takes the local copy, and the remote one where `ItsRemote::account` is
      present, after the pull and the refusal checks and before the transaction; a test opens the
      local copy as a plain file and finds every table and row the organization held before and
      none of the changes, and finds the protected copy on the in-memory account.
- [x] A local copy that cannot be written refuses with `CopyNotTaken`, in English and Arabic,
      naming the directory, and the organization is unchanged. A test covers it.
- [x] A remote copy the account refuses is logged as `backup.remoteCopyRefused` and the upgrade
      goes on. A test covers it.
- [x] The log names where each copy is.
- [x] `cargo test`, `pnpm check`, `pnpm test` and `pnpm lint` pass.

### 28 · feat(organization): a copy is taken before a workspace migration

The human's call, 2026-09-27: the workspaces as well as the organization. A pending workspace
migration drops and renames tables on the database every member reads, and a migration that
finishes wrong has nothing to go back to. After this, the member holding the workspace's lease
copies the workspace, read over the pipeline the migration goes over, to a file of its own before
the first statement, and makes a protected copy on the owner's Turso account where this machine
holds it. A local copy that cannot be written releases the lease, refuses, and applies nothing.

Traces requirement 13 of [[efforts/838-permissions-are-a-role-and-an-override/spec]].

- [x] `backup.rs` reads a workspace through `migrate::Pipeline` as its second source, and
      `migration::upgrade` takes the copy once the lease is held and before `apply_between`,
      labelled with the two versions.
- [x] A test applies a pending migration against the pipeline test double and finds a local copy
      holding the workspace as it was before, and the protected copy where the account is held.
- [x] A local copy that cannot be written releases the lease and refuses with `CopyNotTaken`, and
      nothing is applied. A test covers it.
- [x] A remote copy the account refuses is logged and the migration goes on. A test covers it.
- [x] `cargo test`, `pnpm check`, `pnpm test` and `pnpm lint` pass.

### 29 · fix(organization): the format runner heals as before and finds the owner in any format

Review round one of tickets 26 to 28, the runner. Two things the split promised do not hold yet.
A `format` row set below 2 on an upgraded organization, with nothing of format 1 left, is now
refused as a transform the owner already made, and the owner and every member are locked out;
before the split the owner's next sign-in wrote the row back. And the runner still finds the
owner's vault and grant through format 1's readers alone, so a format 3 would mean editing
`upgrade.rs` too, which requirement 14 says it does not. After this, a directory with nothing of
format 1 left reads as at least format 2 and is given its row as before; each entry in
`TRANSITIONS` supplies the readers that find the vault and the grant in the format it starts
from, and the runner calls the first due entry's; and the whole sign-in path, not only `walked`,
runs a test-only next format end to end.

Traces requirement 14, and requirement 11, of [[efforts/838-permissions-are-a-role-and-an-override/spec]].

- [x] Where nothing of format 1 is left, a `format` row of 1, 0 or below reads as 2, so no format
      1 change is due and only the row is written. A test sets the row to 1 on an upgraded
      organization, with the owner's machine holding `known_format` and without it, and the
      owner's next sign-in writes 2 and signs in.
- [x] Each entry of `TRANSITIONS` carries the readers that find the owner's vault and their own
      grant in the format it starts from; `upgrade.rs` imports nothing of `transition/two.rs`.
- [x] The runner is given its list end to end (the shipped format is the list's length plus one),
      and a test runs the owner's sign-in and a member's through `with_password` over a list
      with a test-only next entry: the owner's walks the organization to the next format with the
      copy and the `format` row, and the member's waits and then follows.
- [x] The tests of `carried_by`, `planned` and `applied` sit at the foot of `transition/two.rs`
      (`rules/testing`), and the module comment of `transition/mod.rs` names every move a next
      format takes, its lines wrapped at 100.
- [x] `cargo test`, `pnpm check`, `pnpm test` and `pnpm lint` pass.

### 30 · fix(organization): a copy is whole, stands, and says what failed

Review round one of tickets 26 to 28, the copy. A copy is not yet what requirement 13 asks. Its
row check compares the file with the rows the copy itself inserted, never with the source, so a
short read passes as complete. It keeps tables only, so a database restored from it loses the
workspace's unique indexes. A workspace is read one table per request with no transaction, so a
write between two reads makes a copy of no moment that existed, and one table too large for one
response would refuse every migration for good. Retention can remove the copy it just wrote.
Every failure says the folder could not be written, a dropped connection included. And the copy
on the account is named `org-...` in the owner's group, which `setup::held_organization_id` reads
as an organization and may offer to connect. After this, each of these holds as the criteria say.

Traces requirement 13 of [[efforts/838-permissions-are-a-role-and-an-override/spec]].

- [x] Each table's rows in the copy are compared with the source's own `COUNT(*)`, read in the
      same snapshot as the rows. A test with a source answering fewer rows than it counts refuses.
- [x] The copy holds every index, view and trigger the source's schema holds, created after the
      rows, and leaves out only what the engine owns; what is left out is named in one place, and
      `OrganizationStore::tables` uses it rather than a second copy of the filter. A test finds a
      unique index in the copy.
- [x] A workspace is read as one snapshot, in one transaction over the pipeline, and in bounded
      pages, so no one response holds a whole table. A test pages a table larger than one page.
- [x] Retention never removes the copy just written. A test with three newer copies keeps it.
- [x] A copy that failed to read its source and one that failed to write are told apart in the
      log; the reader's sentence covers both ("check the connection and that the backups folder
      can be written"), says "nothing was changed" as its siblings do, in English and Arabic.
- [x] A copy on the account is named so no reader of the account's databases takes it for an
      organization or a workspace, and short enough that its hostname label stays within 63
      characters with the account's slug; `setup::held_organization_id`'s comment says so. A test
      covers the name.
- [x] `.aep/references/turso.md` records the seeded create, its source, and that copies count
      against the account's database quota and are removed only by the owner. `update.rs`'s
      history of the retired snapshot points at `backup.rs`. The changeset says a member's
      machine copies a workspace locally only. `migrate.rs`'s `unreadable` has its doc comment.
- [x] `cargo test`, `pnpm check`, `pnpm test` and `pnpm lint` pass.

### 31 · fix(organization): review round two of the copy and the runner is settled

Review round two of tickets 29 and 30 found nothing blocking and a handful of small defects, and
there is no third round, so they are settled here by the orchestrator. After this, a message the
copy logs reads as one sentence, the comments say a copy not *taken* (unread or unwritten)
refuses, the engine's prefixes point at each other from both places that write them, the moved
test builder no longer names `origin/main`, and the transition module tells the next format to
teach `format_as_it_stands` the shape of the one before it, since a directory whose row is gone
reads as the shipped format.

Traces requirement 13 and requirement 14 of [[efforts/838-permissions-are-a-role-and-an-override/spec]].

- [x] `migrate.rs`'s unreadable-answer message and two test statements in `backup.rs` carry no run
      of spaces from a lost line continuation.
- [x] `upgrade.rs` and `migration.rs` say a copy that cannot be *taken* refuses.
- [x] `database/mod.rs`'s `HAS_A_SCHEMA` names `backup::NOT_THE_ENGINES` as the same three
      prefixes, and the source of each.
- [x] `transition/mod.rs`'s fourth move names `format_as_it_stands`.
- [x] The plan, `contexts/desktop/organization`, and `references/turso` say what tickets 29 and
      30 built.
- [x] The shared format 1 builder under `transition/test/` is admitted in `rules/testing` by the
      human's call, and its module comment cites that admission.
- [x] `cargo test`, `pnpm check`, `pnpm test` and `pnpm lint` pass.

### 32 · fix(organization): a workspace migration commits whole, checked, with its version inside

The research found the workspace tail sent as autocommitted statements, so a failure part way
leaves a workspace at no version and a retry replays what already ran, and the version kept in a
different database from the schema. After this, the tail, a check of the result and a version row
in the workspace commit in one transaction or not at all, as [[efforts/838-permissions-are-a-role-and-an-override/spec]], *Whole, checked, tested
from every version, and rebuilt*, gives it, and the check is one function the organization's
change of format uses too (ticket 33).

Traces requirement 15 of [[efforts/838-permissions-are-a-role-and-an-override/spec]].

- [x] `apply_between` runs `BEGIN`, the version read, the tail, the check and the version row on one
      baton-held stream, then `COMMIT`, and `ROLLBACK` on any failure. A test fails a middle
      statement and finds every table as it was and the retry applying the whole tail.
- [x] The workspace keeps its version in a one-row table; where it already says the shipped version
      nothing is applied and only the organization's record is brought up. A test covers it.
- [x] `tauri/src/schema.rs` holds the check: `quick_check`, `foreign_key_check`, and the schema
      compared with a fresh database's of that version. A mismatch refuses with `ShapeNotAsBuilt`
      in English and Arabic, rolled back. A test covers it.
- [x] An `#[ignore]`d live test applies every shipped migration inside one explicit transaction on
      a real Turso database, for the human to run.
- [x] `cargo test`, `pnpm check`, `pnpm test` and `pnpm lint` pass.

### 33 · fix(organization): a change of format is checked before it commits

The owner's upgrade commits whatever its steps wrote. After this, inside the same transaction and
before it commits, the organization is checked by `schema.rs` (ticket 32): structure sound, and its
schema the one `install_schema` builds, with the tables the upgrade leaves alone named once as
allowed. A check that fails rolls the whole walk back and refuses with `ShapeNotAsBuilt`.

Traces requirement 15 of [[efforts/838-permissions-are-a-role-and-an-override/spec]].

- [x] `upgrade::walked` runs the check after the last change and the `format` row, inside the
      transaction. A test with a change that leaves a column behind finds the organization as it
      was and the refusal given.
- [x] The format 1 fixture upgraded passes the check. *0.14.0, 0.15.0 and main create `member`
      with the same statement and never alter it, so the fixture's shape is every real format 1
      organization's.*
- [x] `cargo test`, `pnpm check`, `pnpm test` and `pnpm lint` pass.

### 34 · test(organization): every shipped version is migrated in the tests

No test builds a workspace at an old version with rows and walks it forward. After this, one seeded
database per shipped workspace version is walked to the shipped version through `apply_between`
against a local stand-in for the pipeline, and compared with a fresh build's schema and the rows
expected; a shipped version without a seed fails; and `rules/migrations` is what a next migration
follows.

Traces requirement 16 of [[efforts/838-permissions-are-a-role-and-an-override/spec]].

- [x] A seed per workspace version shipped from 0.14.0 on (schema 5 and after), each walked to the shipped version, schema and rows
      compared. *No carried version passes through `0003` since the human's call put the oldest at
      5; its drops and renames are the guided move's (requirement 18), not this walk's.*
- [x] A test fails a shipped version from 5 on without a seed.
- [x] The format 1 organization walked to format 2 is compared with a fresh build's schema.
      *Moved to ticket 33, whose check does it inside the upgrade: the reshaped `member` table is
      not a fresh one's, measured here and at 33.*
- [x] `cargo test`, `pnpm check`, `pnpm test` and `pnpm lint` pass.

### 35 · fix(desktop): a corrupt replica is rebuilt from its remote

A local replica the engine finds corrupt fails every open today, and nothing moves the user on.
After this, as Firefox does with a damaged database, the file is set aside under a name that says
so, the log names what was lost, and the database is pulled again from its remote.

Traces requirement 17 of [[efforts/838-permissions-are-a-role-and-an-override/spec]].

- [x] Opening or first reading a workspace or organization replica that answers `Corrupt` or
      `NotADB` renames it and its sync metadata to `<name>.corrupt-<ms>`, logs it, and opens it
      again from its remote. Tests cover a file that is not a database and a truncated one.
- [x] The rebuild happens once per open; a second failure is refused as today.
- [x] `cargo test`, `pnpm check`, `pnpm test` and `pnpm lint` pass.

### 36 · feat(desktop): the records of an earlier version are read as an export

0.12.0 and 0.13.0 kept every record in `app.db` and this build never reads them, so a person
updating from either finds nothing. After this, a command reads that file, read-only, at schema 2
or 3, into the whole-workspace export's tables, and writes the same tables as the export workbook
under `backups/app/`, as [[efforts/838-permissions-are-a-role-and-an-override/spec]], *Before Turso, a guided move*, gives it. Ticket 37 puts it
in front of the person.

Traces requirement 18 of [[efforts/838-permissions-are-a-role-and-an-override/spec]].

- [x] A command answers whether `app.db` holds records of an earlier version, and which, without
      writing to it.
- [x] A command reads them into the tables `import_read_book` returns, in `TRANSFER_COLUMNS`, and
      writes them as the export workbook to `backups/app/workspace-<version>.xlsx`. Tests build
      the file at schema 2 and 3 from the migrations 0.12.0 and 0.13.0 shipped, with a record of
      every kind, and find every record in the tables and the workbook written.
- [x] A TS test runs `planWorkspaceImport` over those tables and finds every record created.
- [x] `cargo test`, `pnpm check`, `pnpm test` and `pnpm lint` pass.

### 37 · feat(desktop): the way in offers to bring the earlier records

With ticket 36 the records can be read; nothing yet tells the person they are there. After this,
the way in says in one line that the earlier version's records are on this machine and will be
brought in once a workspace exists, and the workspace group of settings shows a callout offering to
bring them in, through the existing import dialog, until they are brought in or dismissed, as
[[efforts/838-permissions-are-a-role-and-an-override/spec]], *Before Turso, a guided move*, gives it.

Traces requirement 18 of [[efforts/838-permissions-are-a-role-and-an-override/spec]].

- [x] The way in shows the line only where the file holds records. A component test covers both.
- [x] The callout opens the import dialog over the earlier records, with the plan shown before
      anything is written, and names the workbook kept in `backups/app/`. It needs the import
      flags; without them it says why. Brought in or dismissed, it goes, and stays gone.
- [x] English and Arabic; the design follows `rules/interface` and the design system.
- [x] `pnpm check`, `pnpm test` and `pnpm lint` pass; `cargo test` passes.

### 38 · fix(organization): the check before a change commits compares structure, not text

Review round one of tickets 32 to 37. The check compares each table's `CREATE` text with a fresh
database's, but a workspace's fresh reference is built on local SQLite while the workspace lives on
Turso's server, which may record the same table differently; one difference and every migration of
every workspace is refused for good. The organization needed a declared statement for the one table
it reshapes for the same reason. After this, as [[efforts/838-permissions-are-a-role-and-an-override/spec]]'s review note gives it, tables compare by
their columns, indexes by name, uniqueness and columns, and views and triggers by normalised text;
the declared statement is gone; the refusal's sentence names a way out; and the live test that
settles the server's side follows the repository's rules for live tests.

Traces requirement 15 of [[efforts/838-permissions-are-a-role-and-an-override/spec]].

- [x] `schema.rs` compares each table by its columns (name, declared type, `NOT NULL`, primary key
      position), whatever their order or defaults; each index by name, uniqueness and columns;
      views and triggers by normalised text. Tests: two statements of one table in different
      column order and with defaults compare equal; a missing column, a changed type, a lost
      `NOT NULL` and a missing index each differ.
- [x] Both paths read the structure through the engine they hold (the pipeline for a workspace, the
      turso connection for the organization, sqlx for the reference). `Shape::or`, `reshaped` and
      `MEMBER_AS_RESHAPED` are gone, and the format 1 fixture still passes the check.
- [x] `ShapeNotAsBuilt`'s sentence names a way out in English and Arabic, as its siblings do.
- [x] The live test of the whole tail in one transaction sits at the foot of `migrate.rs`, reads
      `RENTABLE_LIVE_TURSO` and fails without it, and is admitted in `rules/testing`'s live-test
      section with its property and the count; `database/test/workspace.rs`'s docs and
      `references/turso`'s count of live databases say what is true.
- [x] `contexts/desktop/organization`'s *Format* names the check before commit and its refusal.
- [x] `cargo test`, `pnpm check`, `pnpm test` and `pnpm lint` pass.

### 39 · fix(desktop): damage found after the open is set aside at the next open

Review round one of tickets 32 to 37. A replica is set aside only when its damage shows at the open
or the first read of the schema, so a damaged data page is met by every later query and never
rebuilt. The truncation check also runs before the sync engine can finish restoring a replica it
was replacing, and would set that aside with the unsent writes the engine would have kept. And the
earlier records' export leaves out rows whose parent is missing without a word. After this, as
[[efforts/838-permissions-are-a-role-and-an-override/spec]]'s review note gives it, damage reported later marks the replica and its next open sets
it aside; a replica with the engine's replace-base marker is left to the engine; and rows left out
of the earlier records are counted in the log.

Traces requirement 17 and requirement 18 of [[efforts/838-permissions-are-a-role-and-an-override/spec]].

- [x] A query on an open replica answering `Corrupt` or `NotAdb` records the replica as damaged
      beside it and logs it; the next open sets it aside as a damaged open does. A test covers it.
- [x] Where the sync engine's replace-base marker stands beside a replica, the truncation check
      leaves it to the engine. A test covers it.
- [x] The earlier records' reader logs how many units, contracts and payments it left out for a
      missing parent, by kind. A test covers it.
- [x] `database/corrupt.rs` spells SQLite's magic with its escape, with no raw NUL in the source.
- [x] `cargo test`, `pnpm check`, `pnpm test` and `pnpm lint` pass.

### 40 · fix(desktop): the earlier records say what they do

Review round one of tickets 32 to 37, the earlier records. The way-in line promises the records
will be brought in once there is a workspace, which nothing does by itself; `rules/interface` does
not name the new way into the import; the release note is a second paragraph and says 0.12 where
everything else says 0.12.0; one diagnostic name breaks the pattern; and some comments run past the
line width. After this, each says what is true.

Traces requirement 18 of [[efforts/838-permissions-are-a-role-and-an-override/spec]].

- [x] The way-in line says the earlier version's records are on this machine and can be brought in
      from settings once there is a workspace, in English and Arabic.
- [x] `rules/interface`, *Export and import*, names the earlier-records callout, what it opens,
      and why it skips choosing a file, as a stated exception.
- [x] The release note is one line with the rest of the effort's, naming 0.12.0 and 0.13.0;
      `.changeset/a-payment-says-how-it-was-paid.md` names the schema version the payment change
      raises a workspace to, which is 6.
- [x] The diagnostic is `earlier.unreadable`; comments wrap at 100; the margin is on the ladder.
- [x] The plan's *Before Turso* bullet says the callout shows with the workspace open and refuses
      the bring-in without the import flags, saying why.
- [x] `pnpm check`, `pnpm test` and `pnpm lint` pass.

### 41 · fix(organization): review round two of the whole, checked change is settled

Review round two of tickets 38 to 40 found nothing blocking, and there is no third round. The
structural check cannot see a UNIQUE constraint, a foreign key or a partial index a rebuild loses;
a sync error whose text carries SQLite's not-a-database words can mark a healthy replica; the
earlier records drop a contract's link to a missing unit without a count; and a context, a module
doc, the plan and `rules/interface` say more or less than the code. After this, each is as the
criteria say.

Traces requirement 15, requirement 17 and requirement 18 of [[efforts/838-permissions-are-a-role-and-an-override/spec]].

- [x] The check compares every index a table has, SQLite's own included, by table, origin,
      uniqueness, partial or not and ordered columns, and each table's foreign keys. A test finds a
      lost inline UNIQUE, a lost REFERENCES and a lost partial predicate each a difference.
- [x] Text matching of the not-a-database words is kept to the open; push and pull mark a replica
      only on the engine's kinds. A test covers it.
- [x] The earlier records count contract links left out for a missing unit.
- [x] `contexts/desktop/remote-sync` and `database/corrupt.rs` say which reads are watched.
- [x] The plan's *Before Turso* note gives the way-in line as built, its Testing Strategy rows run
      in order, and its superseded note renders; `rules/interface`'s earlier-records exception
      sits after the 832 section's provenance with its own; `rules/testing`'s eighth property
      says whose call admitted it.
- [x] `cargo test`, `pnpm check`, `pnpm test` and `pnpm lint` pass.

### 42 · feat(organization): writing a record needs viewing it, and a new role clears the override

The human's calls of 2026-09-27. Today a role can let someone edit contracts they cannot see, and
a member given another role keeps an override that now switches different flags. After this, no
role mask and no member's effective permissions carrying a kind's add, edit or delete without its
view flag is written, by the package's check and by Rust's, and assigning a role clears the
member's override, as [[efforts/838-permissions-are-a-role-and-an-override/spec]], *Permissions as switches*, gives it.

Traces requirement 6 and requirement 12 of [[efforts/838-permissions-are-a-role-and-an-override/spec]].

- [x] `packages/workspace-permission` exports the check (each kind's write flags need its view
      flag) and a test covers every kind; the TS routers refuse a role or override that breaks it.
- [x] Rust's `role::apply`, `set_override` and role creation refuse the same, naming the kind, in
      English and Arabic. A test covers a role mask and an override.
- [x] `assign_role` clears the member's override in the same signed write; a test finds a member
      with an override given another role holding it exactly.
- [x] The built-in masks pass the check.
- [x] `cargo test`, `pnpm check`, `pnpm test` and `pnpm lint` pass.

### 43 · feat(desktop): permissions are switches, and a custom member resets to their role

The human's call on the running application: the role editor is thirty checkbox rows, and the
member's card a three-column table whose checkbox means *differs from the role*, so the reader
works the arithmetic out. After this, both use one switch list grouped by kind of record, and a
member's card names the role, shows what they end up with, marks what differs, reads custom where
anything does, and resets to the role, as [[efforts/838-permissions-are-a-role-and-an-override/spec]], *Permissions as switches*, gives it.

Traces requirement 12 of [[efforts/838-permissions-are-a-role-and-an-override/spec]].

- [x] `permission-switches.svelte` groups each kind under its icon with view as the main switch and
      add, edit and delete beneath it only while view is on; administration folds to a summary;
      the owner's acts are one line. The role editor and the member's card both use it, and the
      checkboxes and the three-column table are gone.
- [x] The member's card names the role, marks each switch that differs from it, shows *custom* when
      any does, and *reset to <role>* clears the override. Saving writes the override the switches
      come to.
- [x] A switch the reader may not change is dimmed with its reason; one sentence at the top says
      why; the rank and self reasons still read where they did.
- [x] `rules/interface`'s *Field kinds* names a permission as a switch, by the human's call; the
      design system's switch slides the right way in Arabic.
- [x] Component tests cover the groups, the view dependency, the custom mark and the reset, in
      English and Arabic.
- [x] `pnpm check`, `pnpm test` and `pnpm lint` pass.

### 44 · feat(desktop): a roles card says what the role can do

A roles card today lists each family's flags in prose, with no icons. After this it sums the role
per kind of record, with the kind's icon and one plain word for the level (full access, can edit,
can add, view only), the owner as everything, and a short administration line where the role has
any, in the same words the switch list's folded groups use, as [[efforts/838-permissions-are-a-role-and-an-override/spec]], *Permissions as
switches*, gives it.

Traces requirement 12 of [[efforts/838-permissions-are-a-role-and-an-override/spec]].

- [x] The card shows each kind the role can see with its icon and level word, the kinds it cannot
      see left out, holders and rank as today.
- [x] Owner reads everything; the administration line counts what the role holds.
- [x] One helper gives the level word, used by the card and the switch list's folded groups.
      *The switch list folds only administration, so what the two share is its count and words.*
- [x] Component tests in English and Arabic; `pnpm check`, `pnpm test` and `pnpm lint` pass.

### 45 · fix(desktop): the switches save what they show and foresee what a save refuses

Review round one of tickets 42 to 44, correctness. A member's card that changes the role and then
sets the same override the member had saves the role with no override, and says it saved. Picking a
role, and deleting one, move every flag of the override they clear, but only a reset is gated for
it. A role editor whose view switch a holder's override depends on is refused on save by a sentence
about the role, naming nobody. A new role opens on the member mask, which can hold switches its
maker cannot turn. After this, what the card shows is what it saves, and every one of these is
foreseen at its control with its reason.

Traces requirement 7 and requirement 12 of [[efforts/838-permissions-are-a-role-and-an-override/spec]].

- [x] A role change sends the override the switches come to whenever it is not 0 (and the reader
      may override); a test changes the role, sets the old override again, saves, and finds it.
- [x] Picking the member's saved role again restores their saved override on the card.
- [x] Picking another role, and deleting a role, are refused at their control where clearing the
      override would move a flag the reader does not hold, naming the flag; tests cover both.
- [x] In the role editor, turning a kind's view off is refused at the switch where a holder's
      override needs it, naming the holder, with the way on (reset them first); a test covers it.
- [x] A new role opens on the member mask less the flags the maker does not hold.
- [x] `pnpm check`, `pnpm test` and `pnpm lint` pass; `cargo test` passes. *No Rust changed; the
      suite ran at the orchestrator's landing.*

### 46 · fix(desktop): the switches and cards follow the repository's rules

Review round one of tickets 42 to 44, standards. Payments are drawn with a second glyph; the switch
verbs duplicate `flagVerbs` and call creating *add* where refusals say *create*; spacing is off the
ladder; record kinds are defined twice; the group heads are raw labels in lower case; two comments
and the router's refusal codes say what the rules do not; and the organization context, the
interface rule and the plan describe the code before these tickets. After this, each follows its
rule.

Traces requirement 12 of [[efforts/838-permissions-are-a-role-and-an-override/spec]].

- [x] Payments are drawn with `banknote`, the glyph they already have; the plan and the research's
      observation say so.
- [x] One verb set: `flagVerbs.create` reads *add* in both languages, and the switches and level
      words read `flagVerbs`; the duplicate keys go.
- [x] `gap-y-0.5` becomes a ladder step; group heads use `Field.Label` and render in sentence case.
- [x] `role.ts` takes `RECORD_KINDS` and `RecordKind` from the package.
- [x] The dimmed switch's tooltip and the header read one string, and `levelWord`'s doc says what
      uses it.
- [x] `rules/api-layer` *Errors* states that the organization router raises the shell's
      `host.*` codes for acts it foresees, and why.
- [x] `contexts/desktop/organization` says a new role and a deleted role clear the override and
      that writing a kind needs viewing it; `rules/interface` names the switch list; the plan's
      *Permissions as switches* says what was built.
- [x] `pnpm check`, `pnpm test` and `pnpm lint` pass.

### 47 · fix(desktop): review round two of the switches is settled

Review round two of tickets 45 and 46 found one fault and no third round follows, so it is settled
here by the orchestrator. Ticket 46 set the application's own create action to *add*, relabelling
every create form's submit and the palette, and left the permission verb reading *create*. A role
refused for a flag in the member card's picker used the platform's disabled, so its reason never
reached the keyboard. The Arabic reason naming holders who would write blind did not agree with
several of them, and the research's recommendations still named `coins` for payments.

Traces requirement 12 of [[efforts/838-permissions-are-a-role-and-an-override/spec]].

- [x] `common.actions.create` reads create again in both languages and `flagVerbs.create` reads
      add; a test checks the words, not only the keys.
- [x] A role refused for a flag is `aria-disabled` with its reason and the pick is refused, as
      `rules/interface` asks of a refused control; a role out of rank reach is disabled as before.
- [x] The Arabic holders sentence reads for one holder or several; the research's recommendations
      point at the banknote correction.
- [x] `pnpm check`, `pnpm test` and `pnpm lint` pass; `cargo test` passes.

*Not taken: the interface's foresight counts a holder whose row is uncovered, which Rust skips;
that row is a tampered one, whose way on is removal, and the refusal is the safe side.*

### 48 · feat(desktop): a workspace is in or out, with a lock to read-only

The human's call on the running application: a member's card offers full access, read-only and no
access per workspace beside a role, which reads as a second permission system. After this, as
[[efforts/838-permissions-are-a-role-and-an-override/spec]], *A workspace is in or out, with a lock*, gives it, each workspace is one switch,
in or out, and beneath one that is in, an owner-only switch locks it to read-only and says what
that means.

Traces requirement 12 of [[efforts/838-permissions-are-a-role-and-an-override/spec]].

- [x] The member's card and the add-member form draw each workspace as a switch; on grants full
      access, off withdraws, through the existing acts; the level choice is gone.
- [x] Beneath a workspace switched on, *lock to read-only* re-grants it read-only, and unlocking
      re-grants full access; its line says the member cannot change anything there, even outside
      the application. For anyone but the owner it is dimmed with the reason.
- [x] Refusals (grantWorkspace, withdrawing, rank) stay at their controls with their reasons.
- [x] English and Arabic; `rules/interface` and `contexts/desktop/organization` say what the card
      now draws; component tests cover in, out, lock, unlock and each refusal.
- [x] `pnpm check`, `pnpm test` and `pnpm lint` pass.

### 49 · feat(desktop): a workspace's people are in or out, with a lock to read-only

Ticket 48 made a member's workspaces switches, in or out, with an owner-only lock to read-only.
The dialog opened from a workspace's card, which lists who holds it, still offers full access,
read-only and no access per member: the same choice from the workspace's side, in the words the
human's call retired. After this it draws each member as the member's card draws each workspace,
as [[efforts/838-permissions-are-a-role-and-an-override/spec]], *A workspace is in or out, with a lock*, gives it.

Traces requirement 12 of [[efforts/838-permissions-are-a-role-and-an-override/spec]].

- [x] `access-dialog.svelte` draws each member as a switch, in or out, with the owner-only lock
      beneath one who is in, the same refusals at the same controls, and no level choice; it shares
      the member card's row, not a second copy.
- [x] `rules/interface` drops the exception ticket 48 recorded for this dialog.
- [x] Component tests in English and Arabic; `pnpm check`, `pnpm test` and `pnpm lint` pass.

### 50 · fix(desktop): the workspace switches offer only what they can do, and say it

Review round one of tickets 48 and 49. A reader holding a workspace read only can switch a member
out and then not back in, though that writes nothing. The lock is offered to an owner whose machine
has not the Turso authority, and the save is refused. The lock's line is not read with it and reads
as done before it is. The dialog's save carries the key glyph, its empty line names workspaces for
a list of people, its act is hidden where the card's section is refused, members share the tenant's
glyph there, and the read-only act has two names. After this each is as the criteria say.

Traces requirement 12 of [[efforts/838-permissions-are-a-role-and-an-override/spec]].

- [x] Switching a row back to what it held is never refused; a test switches a full-access member
      out and in as a reader holding the workspace read only, and nothing is written.
- [x] The lock is offered only where the reader is the owner and this machine holds the Turso
      authority; otherwise it is dimmed with the reason. `canGrantReadOnly` means that at every
      caller and its doc says so.
- [x] The lock's line is tied to the lock by `aria-describedby` and says what locking does.
- [x] The dialog's save carries the save glyph, its empty line names people, and the workspace
      card's act that opens it is refused with its reason rather than hidden.
- [x] Members are drawn with a glyph of their own, not the tenant's; one name for the read-only act
      in both languages; "the owner's Turso account" where prose says whose account; the i18n
      test comment and the plan agree with the spelling in use; `acts.ts`'s member.edit doc says
      what the sheet draws.
- [x] Tests in English and Arabic; `pnpm check`, `pnpm test` and `pnpm lint` pass.

### 51 · fix(desktop): review round two of the workspace switches is settled

Review round two of ticket 50 found no blocking fault, and no third round follows, so it is settled
here by the orchestrator. Refusing *who is in a workspace* rather than hiding it put a row in the
command menu that could never run, which `rules/interface` keeps out. The owner on a machine
without the Turso authority could not unlock, though unlocking re-seals their own full access and
needs no authority. And nothing tested that the host passes the authority at all.

Traces requirement 12 of [[efforts/838-permissions-are-a-role-and-an-override/spec]].

- [x] The menu offers an act only where some record admits it; one refused on every record for
      anything but a write already running is left out; a test finds *who is in a workspace* left
      out for a reader without `grantWorkspace`, and the running-write test still lists its act.
- [x] The owner without the authority may unlock; a test saves the unlock.
- [x] A host-level test opens the dialog as the owner with and without the authority and finds the
      lock refused, then live.
- [x] `pnpm check`, `pnpm test` and `pnpm lint` pass.

### 52 · fix(desktop): a hunt for faults closes the gaps it found

After the close, the human asked for faults to be looked for and fixed. Four readers went over the
branch (the updates and migrations, the roles and permissions in Rust, the permission surfaces,
and the record routers), and what they found and the orchestrator confirmed in the code is closed
here. The owner's lock could be lifted by a manager, directly or by withdrawing and granting again;
the organization's own directory grant could be withdrawn as though it were a workspace; a grant
could reach a removed member; an account refused for a workspace was left half made, holding its
username; an account could be made with an override by somebody without the flag to override
members. A retried upgrade made a protected copy on the owner's account each time; a failure after
a workspace's migration committed kept its lease for half an hour; a failed release hid the
refusal it followed. The selection plans asked `create*` where they preview deletes; a complex
entered with units made units without `createUnit`; undoing a contract's deletion logged a
creation, which the restore's editor could not append; records read before a narrowing stayed
drawn; a member card left open over a refusal compared the next save with the row as it was; a
refused role pick left the list marking it; and the owner without the Turso authority could not
lock again a grant they had just unlocked.

Traces requirement 12 of [[efforts/838-permissions-are-a-role-and-an-override/spec]], with
requirements 6, 7, 8 and 13.

- [x] A manager holding `grantWorkspace` is refused both lifting a read-only grant and withdrawing
      it, the owner withdraws it, and the directory grant is refused as no workspace; a test.
- [x] An account refused for a workspace writes nothing and its username stays free; a test.
- [x] An override on a new account asks `overrideMember`, in Rust and on the form; a test.
- [x] The account's copy is made once per database and change; a test.
- [x] The lease is released after a failed record, and a failed release is logged rather than
      answered.
- [x] `planMany` takes the kind's `view*`, and `complex.create` with units asks `createUnit`;
      tests.
- [x] A heartbeat that moves the permissions or a grant's level reads every record again; a test.
- [x] Only the owner switches out a locked row, and the owner without the authority may lock again
      what was locked; tests.
- [x] `pnpm check`, `pnpm test`, `pnpm lint` and `cargo test` pass.

### 53 · feat(organization): a workspace carries its own override

A member's permissions in a workspace are their organization-wide permissions switched by an
override for that workspace, over record flags only. The override is a signed row that arrives with
format 3, is set and cleared under the organization override's rules, and is read by the session
and by the frontend context for the workspace open.

Traces requirements 6, 7, 8, 10 and 12 of
[[efforts/838-permissions-are-a-role-and-an-override/spec]], and requirement 14.

- [x] `transition/three.rs` adds `workspace_override`; `FORMAT_VERSION` is 3; the runner walks a
      format 2 organization to 3 with its copy, and the format 1 walk still passes.
- [x] `Authority::WorkspaceOverride` covers as the plan says; a row written around the command
      beyond its signer's ceiling or rank, naming an administration flag, or about the signer's
      own member, is left out on read.
- [x] `set_workspace_override` sets, replaces and clears (zero deletes) the row, and refuses an
      administration flag, a flag the actor does not hold, a member at or above the actor, oneself,
      a workspace the member holds no grant on, and a result with a write and not its view; each
      refusal is named and tested.
- [x] `assign_role`, a deleted role's holders, `set_override` to zero, `withdraw_grant`, removal
      and `delete_workspace` clear the member's workspace overrides; tested.
- [x] The session and the member facts carry each workspace's override and permissions; the shared
      effective table gains workspace cases, read by the Rust and the package tests
      (`effectiveInWorkspace`).
- [x] The frontend context answers record procedures by the open workspace's permissions folded by
      its level; a test.
- [x] A Tauri command and a `platform` binding for the act; the host types carry the new fields.
- [x] `cargo test`, `pnpm check`, `pnpm test` and `pnpm lint` pass.

### 54 · feat(desktop): a member is tailored per workspace, and the lock goes

Beneath each workspace a member is in, their card tailors what they may do there with the record
switches, measured against their organization-wide permissions, with a reset and a read only
preset. The owner's lock leaves the card, the add-member form and the workspace's dialog.

Traces requirement 12 of [[efforts/838-permissions-are-a-role-and-an-override/spec]] as amended a
third time.

- [x] A workspace switched on shows a disclosure that opens its record switches (the shared list,
      record groups only), with the difference dots against the organization-wide permissions, a
      *custom* mark where any differs, a reset and a read only preset. A switch the reader does not
      hold is dimmed with its reason, and without `overrideMember` all are, naming it.
- [x] Saving writes each changed workspace's override through the act of ticket 53, beside the
      in/out grants. A grant minted read-only reads with its writes off and the preset on; turning
      a write on re-grants it full access, refused with its reason where the reader does not hold
      the workspace at full access.
- [x] No lock switch on the card, the add-member form or the workspace's dialog; the dialog marks a
      person tailored there; the interface makes no read-only grant.
- [x] Words in English and Arabic; component tests for each of the above, and the existing lock
      tests replaced.
- [x] `pnpm check`, `pnpm test` and `pnpm lint` pass.

### 55 · fix(organization): what is tailored in a workspace is pinned

Review round one of tickets 53 and 54 found three faults and some stale docs. The human decided
the first: what is tailored in a workspace is pinned.

- **A workspace override inverted when the layers beneath it moved.** It is now stored as the
  flags set for the workspace and their values.
- **The sheet kept showing cleared tailoring after a partly refused save.**
- **A role pick or a reset was not refused in advance** where clearing the tailoring moves a flag
  the reader does not hold.
- **A grant already minted read-only was still the owner's alone to change.** That rule belonged
  to the lock the human has dropped.

Traces requirement 12, and requirement 7, of [[efforts/838-permissions-are-a-role-and-an-override/spec]].

- [x] `workspace_override` holds `pinned` and `granted`; the workspace's permissions are
      `(effective & !pinned) | granted` with a write dropped where its kind's view is not held,
      in Rust and the package; the shared table's workspace cases cover a layer beneath moving
      (read only staying read only when a write is taken away across the organization, and when
      the role gains one).
- [x] The act, the authority and the store take the two masks; a flag pinned is one the signer
      holds; refusals as before; tests updated.
- [x] The card pins a switch turned, pins every write off for *read only*, unpins all for *reset*,
      and marks what is pinned; saving sends the two masks.
- [x] After a partly refused save, a role or reset that went through shows every workspace's
      tailoring cleared; a test.
- [x] A role pick or a reset whose clearing would move a pinned flag the reader does not hold is
      refused at the control, saying why; a test.
- [x] `grant_workspace` and `withdraw_grant` no longer ask the owner for a grant minted read-only,
      and the interface drops `ownerMadeReadOnly`; tests.
- [x] Docs name the workspace layer where record permissions are folded (`rules/interface`,
      `rules/api-layer`, `contexts/desktop/organization`), the garbled sentence in
      `rules/interface` is rewritten, and the long comment in `workspace/component/permissions.svelte`
      is wrapped; the plan's lock section notes it is superseded.
- [x] `cargo test`, `pnpm check`, `pnpm test` and `pnpm lint` pass.

### 56 · fix(organization): review round two of the workspace layer is settled

Review round two of ticket 55 found three faults and a stale comment, and no third round follows,
so the orchestrator settles them here.

- **A pin the act refused.** The card never pins a write that its kind's view hides, but the act
  judged every write the layers beneath carry. Turning a kind's view off beside writes the role
  carries was therefore refused, with nothing said beforehand.
- **A read-only grant lifted too early.** A grant minted read-only was lifted to full access before
  the pins that keep its other writes off, so a refused pin left the member with every write.
- **Switching back to the role by hand** is the reset, and clears every workspace's pins with it,
  but it was not refused where the reset is.

Traces requirement 12, and requirement 6, of [[efforts/838-permissions-are-a-role-and-an-override/spec]].

- [x] The act refuses only a write turned on there without its view, in Rust and at the router; a
      view pinned off beside the writes the role carries is accepted; tests in both languages.
- [x] A read-only grant is lifted after that workspace's pins are written, and not where they are
      refused; a test.
- [x] A switch that brings the override back to the role is refused where the reset is, saying
      why; a test.
- [x] The router test's comment says what the test now does.
- [x] `cargo test`, `pnpm check`, `pnpm test` and `pnpm lint` pass.

### 57 · feat(desktop): permissions are groups that fold, and a workspace is access with its permissions beneath

The shared switch list is a list of groups that fold, each opening to its permissions with an
icon, a name and a line of what each allows. A workspace on a member's card is one access switch,
with its permissions folded beneath it, and no read only or reset buttons.

Traces requirement 12 of [[efforts/838-permissions-are-a-role-and-an-override/spec]] as amended a
fourth time.

- [x] Every group, each kind of record and administration, folds and opens from its head (glyph,
      name, how many are on, chevron). A folded head shows a difference or a refusal inside it.
- [x] Inside a group, each permission is a row with its own icon, its name and a one-line
      description, in English and Arabic, and its switch. The view dependency and the refusals
      keep their behaviour and reasons.
- [x] The role editor, a member's card and a workspace's permissions all draw this one list.
- [x] A workspace row is its access switch; beneath one that is in, a folded *permissions* row opens
      the record groups measured against the member's organization-wide permissions. No read only
      or reset button.
- [x] What is pinned is what differs from the organization-wide permissions when saved, so a switch
      turned back unsets it; a grant minted read-only still reads with its writes off; tests.
- [x] Unused strings retired; component tests updated; `pnpm check`, `pnpm test`, `pnpm lint` pass.

### 58 · feat(desktop): a roles card says little

A roles card in the settings area is quiet: the role's name, how many hold it, and one plain line
of what it can do. The detail is the role editor's.

Traces requirement 12 of [[efforts/838-permissions-are-a-role-and-an-override/spec]] as amended a
fourth time.

- [x] A card shows the role's name, its holder count and one line summarising what it can do, in
      plain words, in English and Arabic; no per-kind rows of glyphs and levels.
- [x] The order, the search, the sort, opening a role and every refusal on the card keep their
      behaviour.
- [x] Unused strings and helpers retired; component tests updated; `pnpm check`, `pnpm test`,
      `pnpm lint` pass.

### 59 · fix(desktop): each layer on a member's sheet is titled by its scope

The human's call on the running application, 2026-09-28: the sections of a member's sheet say
where each reaches and that the last two are overrides. They read *role*, then *organization
override* (overrides their role across the organization), then *workspace overrides* (which
workspaces they can open, and in each one, overrides of their organization permissions). The sheet
that adds a member uses the same titles. *Worded as overrides at the human's second call.*

Traces requirement 12 of [[efforts/838-permissions-are-a-role-and-an-override/spec]].

- [x] The three sections are titled role, organization override and workspace overrides, each
      of the last two with a line saying its scope, in English and Arabic; a test.
- [x] The sheet that adds a member keeps the same titles; the line the old workspaces section
      carried is retired.
- [x] `pnpm check`, `pnpm test` and `pnpm lint` pass.

### 60 · fix(organization): a hunt for faults in the workspace layer closes what it found

Before the merge, the human asked for faults to be looked for and fixed again. Three readers went
over tickets 53 to 59, covering the Rust layer, the frontend logic and the switch surfaces. What
the orchestrator confirmed is closed here:

- **A handover was refused.** Handing the organization to a member with something pinned in a
  workspace was refused, and the root it had written was left behind.
- **A switch turned back was refused.** Turning an organization-wide switch back was refused as a
  reset where the member had nothing changed across the organization, so it cleared nothing.
- **A sheet redrawn over a refusal.** A sheet left open over a refusal drew the workspaces as they
  were before the save, so a grant change that went through was undone on screen and not sent
  again.
- **The dialog marked the wrong people as custom.** The workspace dialog marked someone custom
  there when the card did not, for a mask stored before a write needed its view.

Traces requirement 12, and requirement 7, of [[efforts/838-permissions-are-a-role-and-an-override/spec]].

- [x] Accepting the organization clears what is pinned for the new owner before anything is
      written; the acceptance test pins something for the manager first, and fails without it.
- [x] A switch brought back to the role is refused only where the saved override is not empty; a
      test.
- [x] Each grant change that went through is what a sheet left open is measured from; a test.
- [x] `isTailored` measures against what the member holds at full access with nothing pinned.
- [x] `cargo test`, `pnpm check`, `pnpm test` and `pnpm lint` pass.

# Out of scope

- **More than one role per member.** One role and one override, by the human's call: this is not a
  chat application, and the combination Discord allows is more flexibility than a landlord's office
  needs.
- **Per-workspace roles or overrides.** A member's permissions apply in every workspace they hold a
  grant for. Which workspaces they are in stays the grant's, as today. Discord's channel overrides
  are the thing this declines.
- **Cryptographic enforcement of record flags.** A full-access grant is a credential that writes
  anything to the workspace database; the record flags are enforced by the application, and a
  member who takes the credential to another SQLite client is not stopped by them. Read-only grants
  remain the one cryptographic limit on a workspace.
- **Hiding data at rest.** A member without a view flag does not see those records in the
  application; the rows are still in the replica on their disk.
- **Ownership-scoped flags** such as "edit only the payments I recorded".
- **An audit log** of who changed which role or override.
- **Giving anyone but the owner the Turso authority**, or the acts that need it.
- **A 54th flag**, and the row-per-flag migration decision 04 names for it.
- **Down migrations.** No client read in [[efforts/838-permissions-are-a-role-and-an-override/evidence/research/how-updates-migrate-and-fall-back]] ships them; the fallback is the
  transaction's rollback, the copy, and the rebuild from the remote.
- **Restoring a copy from inside the application.** A copy is the record to restore from, by hand
  or on the Turso account; a restore button, and deciding what a restore does to the machines that
  moved on, are a later effort's.

# Decisions

## Risks

- **An XOR override drifts when its role changes.** An override stores differences, so when a
  role's mask gains a flag a member's override had turned on, that member loses it; when a role
  loses a flag the override had turned off, the member gains it. Moving a member to another role,
  or deleting their role, re-reads their override against a different mask. The member's card
  showing role, override and result flag by flag is the mitigation; it does not remove the effect.
- **The chain redesign is security-critical.** A mistake in it lets a member who holds the database
  credential sign themselves authority, which is the attack the current chain exists to stop.
- **Record flags look like security and are not.** A reader of the roles screen may believe a
  member without the delete flag cannot delete; they cannot in the application, and can with the
  credential and another tool. The out-of-scope entry states it; the interface should not imply
  more.
- **A machine on an older build refuses the new organization's rows** as rows it cannot verify,
  because a delegated certificate is not signed by the organization key. Accepted: there is one
  user, and the format version is what makes the next break a clear refusal instead.
- **Deleting a signed row is still possible.** Anybody holding the organization database's
  credential can delete a revocation and so revive a certificate, or replay an older signed row,
  as they can delete any row today. There is no server to hold the latest state; this is the
  limit `contexts/desktop/organization` already records, and this effort does not close it.

## Architecture

Three layers, each with one job, and each of the spec's requirements lands in exactly one of them.

1. **The vocabulary** (`packages/workspace-permission`, mirrored in `permission.rs`): every flag, its
   family, which are the owner's, the built-in roles' default masks, and the one computation
   `effective(roleMask, override) = roleMask XOR override`, with the owner's answer fixed at every
   flag. Pure arithmetic, no I/O, the same table of cases run in both languages.
2. **The chain of trust** (`authority.rs`, `store.rs`): what makes a row *authority* rather than a
   claim. It is rebuilt as **delegated certificates with a signed ceiling**, below. This is the only
   layer that is cryptographic, and it answers "may this signer have written this kind of row about
   this person", never "which exact flags did they change".
3. **The gates**: the Rust command for every organization act, the tRPC procedure for every record
   act, and the interface. Requirement 7's precise rule (strictly below, never yourself, only flags
   you hold) is enforced here, at write time, where the before and the after are both in hand.

### The chain: delegated certificates with a signed ceiling

Today a certificate is a bare licence to sign: `authority::verify` checks the row's signature, the
certificate's signature by the pinned organization key, and that `revoked_at` is empty
(authority.rs:532-563), and nothing asks whether the signer may write *that* row. Any certified
member can sign any row straight into the database, their own wider member row included, and
`revoked_at` is unsigned, so a revocation can be undone by writing a column. Only the owner can
certify, because a certificate is signed by the organization key.

After this effort:

- **Every live member holds exactly one live certificate**, not only those with a signing act, so
  the `signs_rows` / `SIGNS_NOTHING` special case retires. A certificate (`certificate.v2`) signs:
  `id`, `member_id`, `signing_public_key`, `issuer_certificate_id` (absent for a root certificate),
  `ceiling` (the holder's effective permissions when it was issued), `rank` (their role's rank) and
  `issued_at`. Every issue takes a fresh id (`cert-<member>-<issued_at>`), so an older, wider
  certificate is a different row that a revocation names, not a version of this one.
- **Only the owner's certificate is a root**, signed by the organization key, ceiling every flag,
  rank the owner's. Every other certificate is signed by its issuer's signing key, the key the
  issuer's vault derives (`AdministratorKey`, setup.rs:112-113), which is already certified and
  already under signature on every member row.
- **A certificate verifies by walking to the pinned key.** Each link: the signature by the issuer
  (the pinned organization key at a root), the issuer itself not revoked, `ceiling ⊆
  issuer.ceiling`, `rank < issuer.rank`, and the issuer's ceiling holding at least one of the
  member-administration flags (below). The walk refuses a cycle and a depth past 16, and never
  reads a key out of the database it judges.
- **A revocation is a signed row** in a new `revocation` table: `certificate_id`,
  `revoker_certificate_id`, `revoked_at`, signed by the revoker, who must verify and must outrank
  the revoked certificate (or be the root). `administrator_certificate.revoked_at` is no longer
  read. A certificate is revoked when a verified revocation names it or any certificate above it.
- **A row verifies when its certificate verifies and the row is within it.** The second half is a
  table from row kind to what the certificate must carry, in `authority.rs`:

  | Row | The signing certificate must |
  | --- | --- |
  | `member` | hold any of `inviteMember`, `removeMember`, `assignRole`, `overrideMember`, `renameMember`, `resetPassword`, outrank the member's role, hold every flag the row's override switches, and not be the row's own member's; or be the root |
  | `role` | hold `manageRoles`, outrank the role's rank, and hold every flag its mask carries; the manager role is therefore the root's alone |
  | `certificate`, `revocation` | the walk above |
  | `grant` | hold `grantWorkspace`; a read-only grant, the root |
  | `workspace` | hold `renameWorkspace` or `grantWorkspace`; creating one is the root's by where the Turso authority is |
  | `invitation` | hold `inviteMember` or `resetPassword` |
  | `mark` | hold `manageMark` |
  | `succession` | the organization key, unchanged |

  So a member holding the organization database's credential who signs around a command gets no
  further than their certificate: rows of the kinds its ceiling names, about people ranked below
  them, switching for nobody a flag the ceiling does not carry, and never their own row. That is
  the cryptographic bound. Which flags inside it they may switch, where the before and the after are
  both in hand, is the command's.

  *Corrected 2026-09-25 at /implement's review, round one (return to plan, the row-kind table
  only; the requirements and the approach are unchanged). The table left the flags a row carries to
  the command, and the correctness review proved what that let through: a member holding a
  certificate wrote their own member row with a wider override and it verified everywhere; the next
  unrelated role edit re-issued their certificate with that width as its ceiling; and a manager
  wrote a role row carrying `grantWorkspace` and `createWorkspace`, flags their own ceiling lacked,
  which every reader accepted. Criterion 9 asks that an override or a member's own row written
  around the command be refused on read, which the table as written could not do. The member row is
  now bounded by the ceiling in what it gives and refused to its own member's certificate, and the
  role row by the ceiling in its mask.*

  *Corrected again 2026-09-25, on the human's decision after review round two (the row-kind table
  only). Bounding a member row by its whole effective permissions judged it by the role's mask as
  it stands now, so two machines acting offline together bricked the directory: the owner widened
  the member role on one while a lead invited on the other, and the lead's row for the new member
  was then wider than the lead's ceiling on every reader. A member row's signer chooses two things,
  the role and the override; the role's mask is vouched for by the role row's signer and bounded by
  theirs. So a member row is bounded by the ceiling in the flags its override switches, and still
  refused to its own member's certificate; assigning a role wider than oneself is refused at the
  command, as requirement 7 puts it, and criterion 9's cases (an override, a role row, one's own
  row, written around the command) are still refused on read. A member row a certificate no longer
  covers, as a concurrent rank move leaves one, grants nothing on read rather than refusing the
  directory. A removed member's row grants nothing, so a removal is never refused for what the
  member role carries.*

  *And again, on the focused review of that change: an uncovered row's content is never carried
  forward as authority. A rename that re-signed one kept the role a non-covering signer had named,
  so a forged promotion became real under whoever renamed next, a flag they lacked included. So an
  uncovered row is saved only by assigning its role (with an override, where one is given), by an
  actor who holds every flag the result gives, as though the member held nothing before; every
  other act on it is refused by name; an assignment tolerates a row naming a role that is gone;
  and an uncovered row that says the member was removed reads as removed, fail-safe, and is
  restored by such an assignment, which a covered removal still does not allow.*

  *And finally, on the re-check of that: saving an uncovered row by an assignment still carried
  forward what a forger had written on it, a lifted removal and a signing key of the forger's own
  that the new certificate then named at the member's rank. An uncovered row is content anybody
  holding the credential may have written, and nothing the directory holds says which of its fields
  are genuine. So an uncovered row is never saved: every act on it is refused by name but its
  removal, by an actor outranking the member's certified rank, after which the person is made an
  account again. The owner's machine still repairs the owner's own row, taking the signing key and
  the vault from what the owner's own secret opens and derives, never from the row. The rows this
  costs are the rare ones a concurrent rank move or a role's deletion leaves; the common race, a
  role's mask widened beside an invitation, leaves none.*
- **Order is well-founded and not circular.** Certificates verify from the pinned key alone; role
  rows verify from certificates; member rows verify from certificates and the role rows they
  name. No row authorizes its own signer.
- **What a change does to certificates.** Whoever changes a member's effective permissions or rank
  (assigning a role, setting an override, editing the mask of their role, re-ranking it, resetting
  their password) issues them a fresh certificate from their own and revokes the old one, in the
  same act, and re-signs under their own certificate the rows the old one signed. Where the old
  certificate issued others, those whose ceiling or rank no longer fits under their issuer are
  re-issued by the actor too. **Where a row the old certificate signed is one the actor's own
  ceiling could not sign, the act is refused**, naming the flag the actor would need: re-signing a
  grant needs `grantWorkspace`, and deleting it instead would take another member's access away.
- **The mark is re-signed with everything else.** `store::re_sign_rows_of_certificate` does not
  re-sign `mark` today (store.rs:1903-1946), so removing the member who set it makes the mark read as
  none; the routine gains it and role rows.

#### Why this and not the others

| | Advantages | Disadvantages | Risks | Maintenance |
| --- | --- | --- | --- | --- |
| **Delegated certificates with a signed ceiling** (chosen) | Authority is frozen into the certificate, so verifying a row needs no role row's history; demoting somebody re-issues one certificate; a manager certifies without the owner; closes "any certificate signs anything" | A role edit re-issues every holder's certificate; revoking an issuer re-parents what they issued | A hole in the walk (a cycle, an unchecked ceiling) is a hole in security | One verifier and one row-kind table |
| Everyone certified at join, authority recomputed on read from signed role and member rows | Certificates stay simple | A role row authorizes its own signer unless rank is threaded through every read; the reader sees only results, so its check is stricter than requirement 7; demoting a manager invalidates every row they ever signed | Replication order shows up as refusals; one replayed role row widens every holder | Authority logic in every reader |
| The owner certifies (today) | Nothing to redesign | Contradicts requirement 9 | none new | none |

The human asked for "the most secure yet flexible, quick in effect and efficient" and left the
choice here; the first row is the one that is all four.

### Record flags are enforced at the procedure

Record writes reach SQLite as raw SQL through `db_execute_single_sql` / `db_execute_batch_sql`
(`database/proxy.rs`), which know nothing of meaning, so a check there would mean parsing SQL. The
tRPC layer already has `procedure.permitted(...acts)` and `requirePermission` (`api/trpc.ts`), and
that is where every record procedure gets its flag. Rejected: a Rust gate parsing statements for
table and verb, which would be a second, weaker SQL parser standing between the application and its
own database, and which the credential bypasses anyway (spec, Out of Scope).

## Components

**`packages/workspace-permission/index.ts`**
- `FLAGS`, name to bit, replacing `ADMINISTRATION` (bits below):
  - 0 to 9, the member's administration: `inviteMember` 0, `removeMember` 1, `assignRole` 2 (was
    `changeRole`; same bit), `renameWorkspace` 3, `resetPassword` 4, `renameMember` 5,
    `grantWorkspace` 6, `manageRoles` 7, `overrideMember` 8, `manageMark` 9.
  - 10 to 17, the owner's: `createWorkspace`, `deleteWorkspace`, `mintReadOnly`, `lockOut`,
    `renewCredentials`, `tursoAccount`, `transferOwnership`, `deleteOrganization`.
  - 20 to 39, records: for complex, unit, tenant, contract, payment in that order, `view*`,
    `create*`, `edit*`, `delete*` (so `viewComplex` 20 … `deletePayment` 39).
  - 18, 19 and 40 to 52 free. The 53-bit guard and its test stay as they are.
- `FAMILIES` (administration, owner, and one per record kind), which the editors group by.
- `OWNER_ONLY`, `MEMBER_ADMINISTRATION` (the six that make a member-row signer), `WRITE_FLAGS` (create,
  edit and delete of every kind).
- `BUILT_IN = { owner, manager, member }`, each with its id, rank and default mask: owner every flag
  and rank `2_000_000`; manager every flag outside `OWNER_ONLY` and rank `1_000_000`; member the
  five `view*`, the five `create*` and the five `edit*`, rank 0.
- `effective(roleMask, override)`, `effectiveIn(permissions, accessLevel)` (a read-only grant
  clears `WRITE_FLAGS`), `xorOf`, `maskOf`, `permits`, all by arithmetic: bitwise operators coerce to
  32 bits and bit 39 is past that, which the package header already explains for `|`.
- `Role` becomes the built-in role kind union `'owner' | 'manager' | 'member' | 'custom'`.

**`tauri/src/organization/permission.rs`**: the same table as `Flag`, the same constants, the
`effective` routine, and the test that reads the package source extended to the new names, the
families and the defaults. `require` and `require_any` refuse naming the flag, as now.

**`tauri/src/organization/authority.rs`**: `certificate.v2` and `revocation.v1` preimages; the walk;
the row-kind table; `member.v3` preimage `id ‖ public_key ‖ signing_public_key ‖ role_id ‖ override ‖
owner_seed_sealed?` (the id enters the signature, so no member row stands in for another's);
`role.v1` preimage `id ‖ kind ‖ name_sealed ‖ mask ‖ rank`. The old preimages are deleted, not kept.

**`tauri/src/organization/store.rs`**: the schema below, the readers verifying through the walk,
`re_sign_rows_of_certificate` covering `mark` and `role`, and a certificate cache per read so a walk
is not repeated per row.

**`tauri/src/organization/role.rs`**: `change_role` is replaced by `assign_role`, `set_override`,
`create_role`, `rename_role`, `set_role_mask`, `move_role`, `delete_role`, plus the shared
`reissue(actor, member, now)` that issues, revokes, re-signs and re-parents (Architecture). The
handover (`accept_ownership`) re-issues the root certificate under the new key and every certificate
the previous owner's certificate issued directly, since the previous owner now ranks as a manager.

**`tauri/src/organization/invite.rs`, `removal.rs`, `session.rs`, `workspace.rs`, `mark.rs`,
`setup.rs`**: every place that reads a role string or `permissions` reads the effective permissions
and rank instead. `require_owner` and the other `session.role == OWNER` checks read the verified row,
not the session snapshot. `mark::require_administrator` becomes `require(ManageMark)`. Reset and
removal are no longer the owner's alone because they no longer need the organization key; they need
the flag, the rank, and a certificate to issue from. `setup::create_organization` writes the format
row, the root certificate, and the manager and member role rows.

**`apps/desktop/src/lib/api`**: `procedure.permitted(flag)` records the flag in tRPC `meta` (typed on
`initTRPC.meta<{ flag?: Flag; flags?: Flag[] }>()`), so a test can walk `appRouter._def.procedures`.
`procedure.member` remains only for procedures that are a member's own (sign-out, their own
password) and says so in its meta. `actingIdentity` sets `identity.permissions` to
`effectiveIn(session.permissions, currentWorkspace.accessLevel)`. The refusal message stops saying
"in this workspace" for organization flags.

**Record routers** (complex, unit, tenant, contract, payment, history, dashboard, workspace): each
procedure names its flag. `get`, `search`, `getMany`, `receipt`, `schedule`, `reminder` take the
kind's `view*`; `create`, `createMany` `create*`; `update`, `renew`, `terminate*`,
`unterminate*`, `restoreMany`, `contract.units.set` `editContract`; `delete`, `deleteMany`
`delete*`. `workspace.get` (export) needs every `view*`, `importWhole` every `create*`. *`planMany`
took `create*` until ticket 52, which gave it the kind's `view*`: it only reads, and it is the
preview of a delete, a termination or a restore, which a role without `create*` may make; the act
it previews asks its own flag. `complex.create` asks `createUnit` as well where it carries units.*
`history.append` takes the flag of the record it logs. `contract.dashboard` stays open to every
member and leaves out each figure whose kind the member cannot view.

**Record interface**: each concept's `acts.ts` gates its acts through `unavailable` with a reason
naming what is missing, the pattern `rules/interface` already sets for record card actions; the
palette drops what is unavailable, as it does now. `layout/create.ts`, the directories' bulk
actions, the import dialogs, and undo's inverses (`design/inverse.ts`) check the same flags.
`layout/navigation.ts`, `layout/record-search.ts` and the cross-kind panes leave out a kind the
member cannot view.

**Organization interface**: the organization section of the settings area gains a roles block,
listing roles by rank with each role's flags grouped by family, and a role editor in the edge
panel (create, rename, move, edit mask, delete), following `rules/interface` for write surfaces.
The member sheet replaces the administrator/member segmented control and `member-acts.svelte` with
a role picker and an override editor that shows each flag's role value, override and result.
`role-table.svelte` retires into the roles block. Every "administrator" string becomes "manager"
in `i18n/en` and `i18n/ar`. A control the viewer may not use is disabled with the reason (rank,
self, or the flag they lack).

## Interfaces

New and changed Tauri commands (`organization/command.rs`), each re-checking on the verified row:

| Command | Takes | Gate |
| --- | --- | --- |
| `organization_roles` | nothing | signed in |
| `role_create` | `name`, `mask`, `after_role_id` | `manageRoles`, rank, flags held |
| `role_rename` | `role_id`, `name` | `manageRoles`, rank |
| `role_set_mask` | `role_id`, `mask` | `manageRoles`, rank, flags held |
| `role_move` | `role_id`, `after_role_id` | `manageRoles`, rank of both |
| `role_delete` | `role_id` | `manageRoles`, rank |
| `member_assign_role` (replaces `member_change_role`) | `member_id`, `role_id` | `assignRole`, rank of member and role, flags held |
| `member_set_override` | `member_id`, `override` | `overrideMember`, rank, flags held |
| `member_create` | `role_id` and `override` in place of `role` and `permissions` | `inviteMember`, as the two above |

"Flags held" is requirement 7: every bit that differs between the before and the after, in the
role's mask or the member's effective permissions, is one the actor holds, and no `OWNER_ONLY` bit
is set anywhere but the owner.

`SessionFacts` and `OrganizationMember` gain `roleId`, `roleName`, `rank` and `override`;
`permissions` is the effective value; `role` is the built-in kind. A `RoleFacts { id, kind, name,
mask, rank, holders }` list crosses from `organization_roles`. Nothing about a certificate crosses.

Callers that change: every importer of `ADMINISTRATION`, `ADMINISTRATION_BY_ROLE`,
`EVERY_ADMINISTRATION` and `Role` (the TS read lists them: `api/trpc.ts`, `organization/acts.ts`,
the four organization components, `settings/section.ts`, `workspace/permitted.ts` and
`permitted.svelte`, and their tests).

## Data Model

The organization database, created fresh by this build; one made by an earlier build is upgraded
in place by its owner (see *Migration*).

- `format (id TEXT PRIMARY KEY, version INTEGER)`: one row, version 2. Unsigned: rewriting it only
  makes the organization refuse to open, which the credential already allows by deleting rows.
- `role (id, kind, name_sealed, mask, rank, certificate_id, signature)`: the manager and member rows,
  created with the organization, and the custom ones. The owner role is the constant, never a row.
  Custom ranks are integers strictly between 0 and `1_000_000`; `move_role` takes the midpoint of its
  neighbours and renumbers the custom roles below the actor when a gap closes.
- `member`: `role` and `permissions` are replaced by `role_id` and `override`, and the row is
  `member.v3`. A removed member keeps `role_id` of member and carries `removed_at`, which replaces the
  `removed` role string, and is signed.
- `administrator_certificate` becomes `certificate`, with `issuer_certificate_id`, `ceiling` and
  `rank`, and without `revoked_at`.
- `revocation (certificate_id, revoker_certificate_id, revoked_at, signature)`.
- Every other table keeps its shape; its rows are signed under the new certificates.

## Technical Approach

The order the tickets land in, and why:

1. **The vocabulary**, in both languages, with the old names kept as aliases until step 7 so
   nothing else moves yet. Everything after reads it.
2. **The format and the clean break**: the `format` table, the refusal of an organization with none
   or a newer one (at connect, sign-in and launch), and the local replica of the old shape forgotten
   by the existing `forget::forget_old_shape` pattern. It comes before the chain because it is what
   keeps the chain's new rows away from an old reader and the old rows away from the new one.
3. **The chain**: certificate v2, revocations, the walk, the row-kind table, `member.v3`, `role`
   rows, and organization creation writing the root. Tested on its own, against rows written around
   every command.
4. **The existing flows onto the chain**: invite, reset, removal, lock-out, grants, workspace
   rename, mark, handover and renewal issue and revoke delegated certificates and read effective
   permissions and rank. After this, today's behaviour holds on the new chain, with administrator
   renamed manager.
5. **Roles and assignment**: the role commands, `member_assign_role`, `member_set_override`, and
   `reissue`. Requirements 4 to 7 and 9.
6. **Across the boundary**: the facts, `organization_roles`, the context's effective and read-only
   fold, and the organization state re-read on the sync heartbeat (the TS read found nothing that
   invalidates it today; `sync/autosync.ts` is where the heartbeat is).
7. **Record gates in the routers**, with the meta flag on every procedure and the walk test.
8. **Record gates in the interface**: acts, creates, bulk, import, undo, navigation, search,
   panes, dashboard, print.
9. **The organization interface**: roles block, role editor, member sheet, the manager wording.
10. **Docs**: `contexts/desktop/organization` rewritten for the new chain and roles (not corrected
    in place; the *Chain* entry and every correction under it describe a chain that no longer
    exists), `rules/credentials`' sentence about what `OrganizationSession` carries, and the
    changeset.

Steps 3 and 4 can each be more than one ticket; `/tasks` splits them where a commit would carry two
changes.

## Integration

- **Turso**: nothing new. Creating, deleting, minting read-only and renewing stay the root's, by
  where the authority is.
- **The workspace export and import** (`workspace.get`, `importWhole`) change no shape. *They were
  how the one existing user crossed over, until the amendment of 2026-09-26 (see* Migration*).*
- **`rules/interface` and `rules/frontend`** govern the new blocks and the edge panel; the design
  calls follow the minimal, guiding direction and Apple's HIG.

## Migration

*Amended 2026-09-26, the human's call (spec, requirement 11): the plan said none in place, with the
one user exporting in the old build; an update replaces that build and a refused organization
cannot sign in, so the export was out of reach.* An organization of format 1 (no `format` table) is
upgraded in place, once, by the owner's machine.

**Who.** Only the owner, because every row the new format holds is signed from the root, and the
root is the organization key, derived from the owner's vault secret (`owner_key_from`, the test
`repair_owner_row` uses). A vault is the owner's exactly when that key's verifying key equals the
pinned one. Every other member's sign-in, resume, connect, join or machine link meets
`OrganizationOlder` with a sentence saying the organization waits for its owner to open this
version; nothing is written.

**Where.** In the sign-in and the launch resume, and in `setup::connect_existing`, before the format
is refused: open the replica, read the old member rows unverified to find the vault, open it (the
password, or the remembered key on resume), confirm the organization key, unseal the credential,
pull, verify every old row under the format 1 rules (`member.v2`, `certificate.v1` against the pinned
key, the unsigned `revoked_at`), then transform, push, and carry on into the ordinary sign-in. A row
that does not verify under the old rules is not carried; the upgrade names what it dropped in the
log.

*The order as built, tickets 22 and 23 (`upgrade.rs`): open the replica; read the member rows as they
lie to find the vault the password or the remembered key opens; settle the pinned key along any
completed succession a format 1 handover left; confirm the organization key; unseal the member's own
grant on the organization database where the machine holds no credential yet. Anybody but the owner
then pulls with it, and goes on into the ordinary sign-in only where what arrived is format 2. The
owner's machine pushes what the old build left captured, then pulls, then judges every row under the
format that signed it, then transforms in one transaction in the order `upgrade::planned` gives: the
member columns added and dropped where still needed, the tables, the rows that verify under neither
format removed, the root and the two role rows, each member's certificate and row, the standing offer
withdrawn, the workspaces, grants, invitations and mark, `administrator_certificate` dropped, and the
`format` row. Then it pushes. Each certificate keeps format 1's id, `cert-<member>`, and its key, so a
row an old build signs afterwards still verifies.*

*The online condition, ticket 23: the transform runs only once that first push has gone and the pull
has completed. Offline, or with either failing, nothing is written and the owner is refused with
`OrganizationUpgradeOffline`, asking for a connection. Where the pull brings format 2, another of the
owner's machines finished first and nothing is written. An upgrade cut short anywhere reads as older,
every other machine waits, and the owner's next sign-in, resume or connect online finishes it from any machine, each
step running only on the shape it finds. Narrowed by ticket 25: a machine that has read the
organization in this format keeps that locally and never transforms it again, and one without that
record refuses to transform where a root the organization key signed is present. So a remote cut
short after its root was written is finished by the push of the machine that ran the upgrade, which
holds the whole change, and not from another machine.*

**What.**

- `member`: `role` and `permissions` give way to `role_id`, `override` and `removed_at`, and every
  row is re-signed as `member.v3` under the root. The owner keeps `owner` with no override. An
  `administrator` becomes `manager`, a `member` stays `member`, and a `removed` member becomes
  `member` with `removed_at` set to the row's `updated_at` and no live certificate. **The override
  keeps what each member could do**: the effective permissions are the old bits 0 to 6 (`changeRole`
  read as `assignRole` and `overrideMember`), every record flag with delete included (the old build
  gated no record act), and, for an administrator, `manageMark` and `manageRoles`; the override is the
  role's mask XOR that. A `member` holding any administration flag would rank 0 and so could certify
  nobody; they become `manager` instead, with the override keeping exactly their flags.
- `role`: the manager and member rows, as `create_organization` writes them.
- `certificate`: one per live member, issued from the root with the member's own
  `signing_public_key`, ceiling their effective permissions and rank their role's; the owner's is the
  root. `administrator_certificate` is dropped. Every workspace, grant, invitation and mark row is
  re-signed under the root, so none depends on an old certificate id or on a ceiling the old build
  never checked.
- `format`: written **last**, so an upgrade cut short still reads as format 1 and runs again at the
  next sign-in. The whole runs in one local transaction and one push. *Superseded by the order as
  built, above: a push, a pull, one transaction, a push; a cut-short upgrade reads as older, which
  covers every partial shape, and is finished at the owner's sign-in, resume or connect.*
- Unsigned tables carry as they are; `session_epoch` is kept, so remembered sessions stay valid. A
  standing handover offer is withdrawn (its `succession` row deleted and the seal cleared); the owner
  offers again. The leftover `organization_mark` table is left alone.

**The schema change is the risk.** The organization store has never altered a table, and a
drop-and-rename does not replicate through a sync connection (measured 2026-08-20, noted at
`store.rs` and `database/test/workspace.rs`). The ticket measures `ALTER TABLE ... ADD COLUMN` and
`DROP COLUMN` through the sync connection first; if either fails, the member columns are handled by
the approach that does replicate, and the measurement is recorded where the earlier one is.

*Measured 2026-09-26 on a live account (ticket 22), recorded at `store.rs` and
`database/test/workspace.rs`: `ADD COLUMN`, `DROP COLUMN` and `DROP TABLE` all replicate through a
sync connection, so the member columns are altered in place. The one failure is a row change captured
under a column set that a later statement in the same push drops, which fails that push with `Number
of arguments mismatch`; so the reshape runs before any row is written, and what the old build left
captured is pushed before the upgrade runs.*

A machine still on the old build after the upgrade reads a directory it cannot parse. That is the
cost of the owner updating first; the old build is not changed.

### Each format change is a file (spec, requirement 14)

*Amended 2026-09-27, the human's call.* `upgrade.rs` today is the runner and the format 1 to 2
change in one file. It splits in two, with no change of behaviour:

- **`organization/transition/mod.rs`** holds the list, `TRANSITIONS`, in order, and the shape one
  entry has: the format it starts from, a name for the log, a refusal check over the directory as it
  stands (format 1 to 2's is `holds_a_root`), and the plan it makes and applies inside the
  runner's transaction. A table of plain `fn` items returning boxed futures, not an `async` trait
  object, because `async fn` in a trait is not object safe on this toolchain and the list is
  static. `FORMAT_VERSION` becomes `TRANSITIONS.len() as i64 + 1`, a `const`, so a change added is
  the shipped format moved, the way `build.rs` counts the workspace migrations. A test fails a list
  whose `from` values are not 1, 2, 3 in order.
- **`organization/transition/two.rs`** takes what is format 1's alone: `Judge`,
  `Carried`, `carried_by`, `planned`, `applied`, `Step`, the format 1 readers the upgrade calls, and
  `holds_a_root`.
- **`upgrade.rs` stays the runner**: the vault, the settled key, the owner, the grant and the mint,
  following the owner, the push and pull, `known_format`, then the copy (below), then one
  transaction that walks `TRANSITIONS` from the format read to the shipped one and writes the
  `format` row last, then the push. The format read is the `format` row, or 1 where no such table
  stands. `known_format` refuses any entry whose `from` is below it, which generalises ticket 25's
  guard.
  *As built, ticket 26 (`store::format_as_it_stands`): the format read is 1 wherever anything of
  format 1 is left, whatever row stands beside it, and otherwise the `format` row, or the shipped
  format where no row stands; so ticket 25's stray row still reads as unfinished and a directory
  with nothing of format 1 left is only given its `format` row. The next format whose row can go
  missing adds its own shape check there. The file is `two.rs`, named for the format it makes,
  since a Rust file name is one word (`rules/module-layout`).* *Ticket 29: a row below 2 where
  nothing of format 1 is left reads as 2 and is written back, as before the split; each entry
  carries the readers that find the owner's vault and grant in the format it starts from; and the
  runner counts the shipped format from the list it is handed, so a test walks a whole sign-in
  through a test-only next format. A missing row still reads as the shipped format, which is why
  the next format adds the shape of the one before it to `format_as_it_stands`.*
- The module comment of `transition/mod.rs` says in five lines how the next format is added: a file,
  a line in the list, the new tables in `install_schema`, and a test in the file. A test-only entry
  from the shipped format to the next proves it (spec, criterion 14).

### A copy before every change (spec, requirement 13)

*Amended 2026-09-27, the human's call: both copies, and the workspaces too.* The engine refuses to
copy a replica's file (#569, `update.rs`), so the local copy is **logical**: every table in
`sqlite_master` but SQLite's own and the engine's, read row by row, written into a new plain SQLite
file with the same `CREATE` statements, through `sqlx` as the rest of the plain files are.

- **`tauri/src/backup.rs`**, one module both paths call:
  - `local_copy(source, data_directory, database, label, at) -> Result<PathBuf, Error>`: `source`
    is a trait of `begin`, `read` and `end` whose statements `backup.rs` owns, with two
    implementations, the organization replica's connection and a workspace's pipeline stream
    (`migrate::OverThePipeline`). The file is written as
    `<name>.partial`, every table's row count read back and compared with the source's, then renamed
    to `<data_dir>/backups/<database>/<label>-<unix ms>.sqlite`. The three newest per database are
    kept, the rest removed after the new one stands.
  - `remote_copy(platform, database, label) -> Result<String, PlatformError>`: a new
    `TursoPlatform::copy_database`, a `POST /databases` with `seed: {type: "database", name}` in the
    same group, then delete protection, as `create_database` does (a copy that cannot be protected
    is removed). The name is `copy-<id>-<label>-<unix s>`, at most 40 characters, never `org-` or
    `ws-` at its start (ticket 30). Every copy is kept; the owner removes them on the account.
- **Organization**: in the owner's upgrade, after the pull and the refusal checks and before the
  transaction, the replica is copied, labelled `format-<from>-to-<to>`. The remote copy is made
  where `ItsRemote::account` is present. A new `Replication::copied` carries it so the test double
  records it.
- **Workspace**: in `migration::upgrade`, once the lease is `Held` and before `apply_between`, the
  workspace is copied over the pipeline the migration uses, labelled `schema-<from>-to-<to>`; the
  remote copy where this machine holds the account. A local copy that fails releases the lease,
  as a failed migration does.
- *As built, ticket 30: every index, view and trigger is copied with the tables, after the rows;
  what the engine owns is one filter, `backup::NOT_THE_ENGINES`; each table's rows are compared
  with the source's own `COUNT(*)` in the same read transaction; a workspace is read in one
  transaction over one pipeline stream, a page of rows at a time; the copy just written is never
  the one retention removes; and a copy on the account is named `copy-<id prefix>-<label>-<s>`,
  forty characters at most, so no reader takes it for an organization or a workspace.*
- **A new refusal, `CopyNotTaken`**, in English and Arabic: the copy before the upgrade could not be
  taken, its source unread or its file unwritten (told apart in the log), nothing was changed, and
  the Rust message names the directory. A remote copy refused is
  `backup.remoteCopyRefused` in the log and nothing else.

### Whole, checked, tested from every version, and rebuilt (spec, requirements 15 to 17)

*Amended 2026-09-27, the human's call, from [[efforts/838-permissions-are-a-role-and-an-override/evidence/research/how-updates-migrate-and-fall-back]].*

- **The workspace tail is one transaction.** `migrate::apply_between` sends `BEGIN`, every
  statement of the tail, the checks below and the version row on one Hrana stream held by its
  baton, then `COMMIT`; any failure sends `ROLLBACK`. The version is kept in a one-row table in the
  workspace database, read first inside the same transaction: where it already says the shipped
  version, nothing is applied and only the organization's record is brought up. The
  organization's record stays the gate read before a replica is opened, and is written after the
  commit as today. *Whether libSQL's server takes every statement of `0003` inside one explicit
  transaction is not measured; the live test that does so is `#[ignore]`d and the human's, and
  where it does not, one transaction per migration file with its version row is the fallback.*
- **The check before commit**, one function in a new `tauri/src/schema.rs`, used by both paths:
  `PRAGMA quick_check` answering `ok`, `PRAGMA foreign_key_check` answering nothing, and the schema
  read from `sqlite_master` (tables, columns, indexes, views, triggers, normalised) equal to a
  fresh database's of the same version. For a workspace the fresh one is the embedded migrations
  applied to an in-memory SQLite; for the organization it is `install_schema` on a fresh store,
  with the tables the upgrade leaves alone named once as allowed extras. A mismatch refuses with
  `ShapeNotAsBuilt`, in English and Arabic.
  *Superseded by ticket 38, below, which compares structure. Measured at ticket 33 on turso
  0.8.0-pre.12: an organization upgraded in place records its `member` table as the engine rewrote
  it after the ALTERs (the added columns last, with the defaults a `NOT NULL` ADD COLUMN needs,
  quotes dropped), which is not the statement a fresh store records, and a drop-and-rename does not
  replicate (2026-08-20, 2026-09-26). So a change of format also declares the statement the engine
  records for each table it reshapes in place, and the check accepts that or the fresh one for that
  table alone, strict everywhere else; a change names the tables it leaves alone
  (`organization_mark`) and each entry builds the fresh organization of the format it arrives at.
  `PRAGMA quick_check` answers on the engine; `foreign_key_check` is not in its `pragma_list` and is
  silently ignored, so it is logged as not checkable, which the organization's schema, declaring no
  foreign key, makes safe.*
- **Every version in the tests.** One seed per shipped workspace version, the rows a database of
  that version holds, is walked by the same `apply_between` against a local stand-in for the
  pipeline, and a test fails a shipped version with no seed. The format 1 organization already
  has its builder.
- **A corrupt replica rebuilt.** Where opening or reading a replica answers the engine's `Corrupt`
  or `NotADB`, the file and its sync metadata are renamed to `<name>.corrupt-<ms>`, the log says
  what was set aside, and the replica is opened again from its remote.
  *Measured at ticket 35 on turso 0.8.0-pre.12: a file that is not a database fails the open with
  the kind flattened to text by the sync kit, so it is matched there by turso_core's wording, and by
  kind on the first read; a truncated file is never reported as corrupt (a short read, a `Busy`, or
  an open that never returns), so a truncated main file is found before the engine is given it,
  from the header's page size and count against the file's length, where no write-ahead log holds
  the rest (`database/corrupt.rs`). Damage met after the first read was not handled here until ticket 39, below.*
  *Review round one of tickets 32 to 37: the schema check compares structure, not statement text,
  as Room's `TableInfo` does: each table by its columns' names, declared types, `NOT NULL` and
  primary key positions, whatever their order or defaults; each index by its name, uniqueness and
  columns; views and triggers by their normalised text. So the reference built on local SQLite and
  a database held by Turso's server compare equal where their text differs, and a table reshaped in
  place needs no declared statement (ticket 38). Damage the engine reports after the open marks the
  replica, and its next open sets it aside; a replica the sync engine is restoring (its
  replace-base marker present) is left to the engine (ticket 39).*
- **What is carried forward.** Releases from 0.14.0 on, the first on Turso: workspace schema 5 on
  and organization format 1 on are seeded and walked in the tests (ticket 34). *The human's call,
  2026-09-27.*
- **Before Turso, a guided move** (spec, requirement 18). 0.12.0 and 0.13.0 kept records in
  `app.db`, at workspace schema 2 and 3 (their own runner's `__migrations__` ledger names which,
  exactly {0000, 0001} or {0000, 0001, 0002}; ticket 36). A new command reads that file read-only, whatever of the two it is, into the tables `import_read_book` returns, in the
  whole-workspace export's columns (`TRANSFER_COLUMNS`), and writes the same tables as the export
  workbook to `backups/app/workspace-<version>.xlsx` through `export_write_workbook`'s writer.
  The interface takes those tables into the existing `planWorkspaceImport` and import dialog, as
  if the person had chosen that file. It is offered on the way in, where the file holds records,
  as one line saying the earlier version's records are here and will be brought in once a
  workspace exists; and, once the person holds a workspace they may import into, as a callout in
  the workspace group of settings above the transfer controls, until they have brought them in
  or dismissed it. Nothing writes to `app.db`.
  *As built (ticket 40): the line on the way in reads "records from version X are on this
  machine. bring them in from settings once there is a workspace." The callout shows to anyone
  with the workspace open, and refuses the bring-in at its control without the import flags,
  saying why; dismissing is not gated, and it settles the offer for the machine.*
- **A rule for shipping migrations**, `rules/migrations`: add before removing, so an older build
  keeps working while a newer one migrates; a migration never edited once shipped; each shipped
  version seeded in the tests.

### Permissions as switches (spec, requirements 6 and 12, as amended 2026-09-27)

*The human's calls on the running application, from [[efforts/838-permissions-are-a-role-and-an-override/evidence/research/how-permissions-are-presented]].*

- **One switch list**, `organization/component/permission-switches.svelte`, used by the role editor
  and the member's card. Each kind of record is a group headed by its lucide icon (complexes
  `house`, units `layout-grid`, tenants `user`, contracts `scroll-text`, payments `banknote`) with
  *view* as the group's main switch and *add*, *edit*, *delete* as smaller switches beneath it,
  shown only while view is on; turning view off turns them off. Administration is one group that
  folds to a summary (`4 of 10`). The owner's acts are one quiet line with the crown icon.
  A switch the reader may not change is dimmed with its reason in a tooltip, and one sentence at
  the top says why when any is, the same sentence the tooltip of a switch dimmed for that reason
  reads; the per-row refusal lines go. The verbs are the ones a refusal names a flag by
  (`organization.flagVerbs`), so a create flag reads *add* everywhere.
- **The member's card** names the role at the top; the switches show the member's effective
  permissions; a switch that differs from the role carries a small mark; where any does, the role
  reads with a *custom* mark and a *reset to <role>* button clears the override. The override is
  computed from the switches (role XOR effective) when saved, and never shown.
- **The roles card** sums the role by level per kind, with icons: *full access*, *can edit* (view,
  add, edit), *can add* (view, add), *view only*, or nothing; the owner reads *everything*, and
  administration gets a short line where the role holds any. Only administration folds in the
  editor, and its folded head shares the card's count and words (`4 of 10`); the levels are the
  card's alone.
- **Rules.** `rules/interface`'s *Field kinds* row for a switch is amended: a permission is a
  switch even though it takes effect when the editor is saved, as Discord's role editor does, by
  the human's call. The design system's switch is made to slide the right way in Arabic.
- **Behaviour** (requirement 6 as amended): the package and Rust refuse a role mask, and an
  effective result of an override, that carries a kind's add, edit or delete without its view;
  `assign_role` clears the member's override.

### A workspace is in or out, with a lock (spec, requirement 12, amended again 2026-09-27)

*Superseded by the next section: the lock left, and read only became a preset of the tailoring.*

*The human's call.* The member's card and the add-member form list the organization's
workspaces as switches: on is a full-access grant, off is none. Beneath a workspace switched on,
the owner sees *lock to read only*, a smaller switch whose line says the member cannot change
anything in it, even outside the application; for anyone else it is shown, dimmed, with the reason
(only the owner's Turso account mints a read-only credential). The words *full access*, *read
only* and *no access* leave the card; *read only* stays as the lock's name and on the workspace's
own readers. Behaviour is unchanged: switching on grants, off withdraws, locking re-grants read
only, unlocking re-grants full access, each through the acts that exist. *Ticket 50: the lock is
offered to the owner only on a machine holding the Turso authority, and switching a workspace back
to what it held is never refused.*

### A workspace is tailored, and the lock is its preset (spec, requirement 12, amended a third time 2026-09-27)

*The human's call.* What a member may do in a workspace is `effective(role, override) XOR
workspace override`, then folded by the grant's level as today (`effectiveIn`). The workspace
override carries record flags only (the `FAMILIES` of the five kinds); a mask naming any other bit
is refused on write and on read.

**Stored as its own signed row, not on the grant.** A grant is signed under `grantWorkspace` and
carries a sealed credential; the override is set by a holder of `overrideMember`, who may hold no
grant rights at all. So a new table, `workspace_override`, keyed by member and workspace, signed
like every other row and judged by a new `Authority::WorkspaceOverride`: covered where the
certificate is the root, or carries `overrideMember`, outranks the member (as a member row's rank
is judged), carries every flag the mask switches, and is not the member's own. The table arrives
by **format 3**, one file (`transition/three.rs`) added to `TRANSITIONS`, so the owner's upgrade and
its copy run as requirement 14 built them; an empty table is the whole change.

**The act.** `set_workspace_override(member, workspace, mask)`: `overrideMember`, the member ranked
below, not oneself, the member holding a grant on that workspace, record flags only, no flag moved
that the actor does not hold, and no write left without its view in the result. A mask of zero
deletes the row. Cleared with the member's organization layer: `assign_role`, a deleted role's
holders, `set_override` to zero (the reset); and with the grant: `withdraw_grant`, removal,
`delete_workspace`.

**Read.** The session carries, per workspace, `permissions`: the member's organization-wide
effective switched by that workspace's override. The frontend context answers a record procedure by
the open workspace's `permissions` folded by its access level; the organization-wide `permissions`
still answers administration. A member's facts carry each grant's override, so the card can draw it.

**The card.** Each workspace the member is in keeps its in/out switch; beneath it, a disclosure
(*tailor for this workspace*, reading *custom* where it differs) opens the record groups of the
shared switch list, measured against the member's organization-wide permissions, with the
difference dots, a *reset* and a *read only* preset (every add, edit and delete off). The lock
switch leaves the card, the add-member form and the workspace's dialog; the dialog marks a person
tailored there. A grant already minted read-only is drawn with its writes off and the preset on;
turning a write on re-grants it full access (the reader must hold the workspace at full access) and
writes the override. The Rust read-only grant and its renewal stay, for grants already minted; the
interface makes no new one.

*Amended at review round one, the human's call: what is tailored is pinned.* An override switched
against the organization-wide layer inverts when that layer moves under it (a workspace set read
only gains a write when the write is taken away across the organization). So the row holds two
masks, `pinned` (the record flags set for this workspace) and `granted` (which of them are on,
within `pinned`), and the workspace's permissions are `(effective & !pinned) | granted`, then any
add, edit or delete whose kind's view is not held is dropped, since the layers beneath can move.
A switch turned on the card pins it; *read only* pins every add, edit and delete off; *reset*
unpins all. The dots mark what is pinned. Covered, and set, where the signer holds every pinned
flag. Format 3 has not shipped, so `three.rs` is changed in place. *And:* the owner-only rule
for a grant already minted read-only goes with the lock, so anybody who may grant the workspace
at full access re-grants it, and anybody who may withdraw it withdraws it.

### Groups that fold, and quiet role cards (spec, requirement 12, amended a fourth time 2026-09-28)

*The human's call on the running application.* The shared switch list becomes a list of groups:
each kind of record and administration is a head (its glyph, its name, a count of what is on, and a
chevron) that folds open to its permissions, one row each with the permission's own icon, its name
and a one-line description, and a switch. The view dependency stays: adding, editing and deleting a
kind are refused, saying why, while viewing it is off. A group holding a difference or a refused
switch says so on its head while folded. A workspace on a member's card is its access switch, and
beneath a workspace that is in, one folded *permissions* row opens the record groups. What is
pinned for a workspace is what differs from the member's organization-wide permissions when saved,
so turning a switch back unsets it; the read only and reset buttons leave. A roles card is the
role's name, how many hold it, and one plain line of what it can do; the detail is the editor's.

## Testing Strategy

| Criterion | Checked by |
| --- | --- |
| 1 | the package's bit guard; a Rust test reading the package source for names, bits, families and defaults; a TS test walking `appRouter._def.procedures` that fails on a procedure with no flag and no `member` meta; a Rust test over `command.rs`'s handler list naming each command's gate |
| 2 | Rust: each `OWNER_ONLY` flag written into the manager mask, a custom mask and an override by the owner and a manager, each refused; the owner's effective equals every flag |
| 3 | Rust: `create_organization` yields the three roles with `BUILT_IN`'s masks; delete, rename and owner-mask edit refused; manager and member mask edits by the owner succeed |
| 4 | Rust: the role lifecycle, rank stays between member and manager after every move; a deleted role's holders read the member mask XOR their override |
| 5 | Rust: every member row names one role; assigning the owner role refused; effective read back per role |
| 6 | a shared JSON table of `(mask, override, effective)` cases read by a TS test and a Rust test; the owner's row refuses an override |
| 7 | Rust: for each management flag and each rank pair (above, equal, below, self), every act; the flag-held case switching a flag on and off, both refused |
| 8 | the shared table of criterion 6; Rust: a narrowed member's open session refused after one pull (the existing test at role.rs:1781 re-pointed); TS: the context's permissions follow a changed state after the heartbeat |
| 9 | Rust, three stores on one database: owner offline (no organization key derivable in the test), a manager assigns a signing flag, the member's signed row verifies on the third store; a member row, a role row and an override written around every command by a certified member, beyond their ceiling or at or above their rank, refused on read; removal and narrowing, then a row signed under the old certificate refused and the rows signed before still verifying; a certificate cycle and a walk past 16 refused; a revocation by a certificate that does not outrank refused |
| 10 | TS: for each record flag, the procedure refuses without it; component tests on each concept's acts for the reason text; navigation, search and dashboard leave out a kind without its view flag; a read-only grant refuses every write |
| 11 | Rust: a format 1 organization written by the main-branch shape (owner, narrowed administrator, member with administration flags, removed member, pending invitation, both grant levels, mark) upgraded by the owner's sign-in, then every member's effective permissions compared with the old and every row verified from a second store; the upgrade cut short before `format` still reads as format 1 and completes on the next sign-in; a member first refused naming the owner, nothing written; `format` version 3 refused naming the update, nothing written. *Tickets 23 and 25 add:* offline, or a failed push or pull, nothing written; a member pulling first and following the owner; every partial state finished; a second owner machine writing nothing; a late old-build row read verified; the owner found by key alone; a format 2 organization made to look older never transformed |
| 12 | the human, on the running application, at the close |
| 13 | Rust: the format 1 fixture upgraded, then its local copy opened as a plain file and every table and row compared with a copy read before the upgrade; the in-memory platform recording one protected copy; a directory that cannot be written refusing with `CopyNotTaken` and the organization unchanged; a pending workspace migration against the pipeline test double leaving its copy; a refused remote copy logged and the change done; retention keeping three |
| 14 | Rust: the list's `from` values contiguous from 1 and `FORMAT_VERSION` equal to its length plus one; a test-only entry from the shipped format to the next, walked by the runner with the copy, the transaction and the `format` row; the format 1 to 2 tests unchanged and green after the split |
| 15 | Rust: a tail failing at a middle statement against the local stand-in, the workspace unchanged and the retry whole; a failing check rolling back each path; the version row read first |
| 16 | Rust: every shipped version seeded and walked; a missing seed failing |
| 17 | Rust: a not-a-database and a truncated replica each set aside and pulled again; the human on the running application |
| 18 | Rust: `app.db` built at schema 2 and 3 from the shipped migrations, read into the transfer tables, every record present, the workbook written; TS: the import plan over those tables creates every record; the human on the running application with 0.13.0's file |

## Operational Considerations

- **A breaking release.** The changeset is a minor bump, the pull request carries the breaking flag,
  and the changeset says an
  organization made by an earlier version is upgraded when its owner first signs in, and that other
  members wait until then.
- **Every role edit writes one certificate, one revocation and the re-signed rows per holder.** At
  the sizes this application serves (tens of members) that is a few hundred rows at the most, in one
  push.
- **A refusal can now come from a manager's missing flag during removal or narrowing** (the rows the
  departing certificate signed that the actor cannot re-sign). The sentence names the flag and who
  holds it.

## Technical Risks

- **The walk is the security boundary.** A missed check (ceiling, rank, revocation above, cycle)
  lets a certified member sign themselves authority. First sign: criterion 9's around-the-command
  tests passing where they should refuse, so each is written to fail first.
- **Re-issuing on every change can leave a half-written state** if the push fails between the new
  certificate and the revocation. Both are written in one transaction on the replica before the
  push, and a reader treats a member with two live certificates as holding the newer.
- **Unverifiable rows refuse the whole read.** A manager whose certificate is revoked while their
  signed rows are still arriving could make a member's directory refuse until the re-signed rows
  land. The re-sign is in the same transaction as the revocation for that reason.
- **A copy holds the organization's sealed and signed rows as they lie.** It is no more exposed
  than the replica beside it on the same disk, and the remote copy is on the owner's own account;
  neither holds a key. Copies on the account are never deleted by the application, so they collect,
  one per change, which is rare.
- **The alias window in step 1** lets old names linger; step 9 removes them, and a lint-level grep in
  that ticket's criteria holds it.

## Constraints and notes of each ticket

### 01 · feat(organization): one vocabulary of flags, roles and the effective computation

**Constraints.**

- No caller changes in this ticket; the aliases are what keep it one commit.
- The case table lives in the package's `tests/`, and the Rust test reads it by path, as the existing
  test reads `index.ts`.

### 02 · feat(organization): an organization carries a format, and one from another version is refused by name

**Constraints.**

- `complete_schema` must not create the `format` table in an old organization, because its absence
  is how an old organization is told apart; the check runs before `complete_schema` does.
- The version is unsigned, per [[efforts/838-permissions-are-a-role-and-an-override/spec]], *Data Model*.

### 03 · feat(organization): certificates are delegated and carry a ceiling and a rank

**Constraints.**

- Nothing reads a key out of the database it judges; the root is the pinned key alone.
- The fixed-vector test (`a_checked_in_certificate_and_row_match_an_implementation_outside_this_crate`)
  is regenerated for v2, not deleted.
- The chain-level half of criterion 9 lives here; 04 to 07 add the flow-level half.

### 04 · feat(organization): members and roles are rows the chain signs

**Constraints.**

- Where the routine lives is the implementer's call; its three steps in one transaction are not.

### 05 · refactor(organization): invitation, reset and removal run on the delegated chain

**Constraints.**

- "administrator" becomes "manager" in every identifier this ticket touches.

### 06 · refactor(organization): grants, workspaces, the mark and the handover run on the delegated chain

**Constraints.**

- 05 and 06 touch disjoint files except `command.rs`; each changes only its own commands there.

### 07 · feat(organization): a manager shapes roles and assigns them below their rank

**Constraints.**

- "Flags held" compares before and after at the command, per [[efforts/838-permissions-are-a-role-and-an-override/spec]], *Interfaces*; nothing here moves
  that check into the reader.

### 08 · feat(desktop): effective permissions and roles cross the boundary

**Constraints.**

- Rust's gates already re-read the row per act; this ticket brings the TS side level with them and
  changes no Rust gate.

### 09 · feat(desktop): every record procedure names its flag

**Constraints.**

- Bulk procedures take the single act's flag; `history.append` takes the flag of the record kind it
  logs.

### 10 · feat(desktop): the interface offers only the record acts a member may perform

**Constraints.**

- [[rules/interface]], *Record card actions*, governs the `unavailable` pattern; every reason is in
  `i18n/en` and `i18n/ar`.

### 11 · feat(organization): roles are defined in settings and set on a member's card

**Constraints.**

- The design calls follow the minimal, guiding direction and Apple's HIG, made rather than offered.

### 12 · docs(organization): the context describes the new chain, and the changeset says it breaks

**Constraints.**

- [[references/changesets]] has the form; the changeset rides in this ticket's commit.

### 13 · feat(desktop): a record kind the member cannot view is absent from every other kind's results

**Constraints.**

- The router leaves the field out, as `contract.dashboard` does since ticket 09; the interface does
  not fetch a field and hide it.

### 14 · fix(organization): a role and an override set together are one act

**Constraints.**

- The check stays at the command, per [[efforts/838-permissions-are-a-role-and-an-override/spec]],
  *Interfaces*; nothing moves into the reader.

### 15 · refactor(organization): the old role word retires

**Constraints.**

- The derivation purpose string that makes a member's signing key is not changed: changing it
  changes every key a vault derives.

### 16 · docs(desktop): the rules and the comments follow the flags

**Constraints.**

- A rule states the present and marks what it replaced, in the repository's italic history form.

### 17 · fix(desktop): every organization mutation names its flag

**Constraints.**

- The Rust command stays the gate that decides; the router's flag is the refusal in front of it, as
  for every other procedure.

### 18 · fix(organization): a signed row never reaches wider than its certificate

**Constraints.**

- The walk and the revocation rules are unchanged; only the row-kind table and the writes change.
- Every row a command writes today that the corrected table would refuse is either refused at the
  command by name or shown not to occur, never left to the reader.

### 19 · fix(desktop): the roles block and its tests follow the rules

**Constraints.**

- The design calls follow the minimal, guiding direction and Apple's HIG, made rather than offered.

### 20 · fix(organization): two machines acting together never brick the directory

**Constraints.**

- A row whose signature or chain does not verify still refuses the read: only a genuine row its
  certificate has stopped covering grants nothing instead.

**Accepted.** Two costs of the rule that an uncovered member row is never saved, accepted by the human on
2026-09-26, in the question put at the close:

- A member holding the organization database's credential can force a manager out by forging
  their row; the manager is then removed and made an account again. Recoverable, where the failure
  this replaced made the directory unreadable, and of a kind with deleting a row, which the chain
  already says it cannot stop.
- Removing a lead who forged a member's row waits for that member's removal, because retiring the
  lead's certificate would otherwise re-sign the forged row under the remover. The refusal names
  the member to remove first.
