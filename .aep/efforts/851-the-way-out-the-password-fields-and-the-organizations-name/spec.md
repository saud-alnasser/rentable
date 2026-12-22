---
status: implemented
title: Signing out, passwords, and renaming
---

# Outcome

A machine holds as many organizations as its people need. The wall shows which one it is signing
in to, and from there a person switches to another, adds one, or removes one after one confirm,
and nobody is ever stuck on a way-in screen. Every surface that chooses a new password asks for it
twice, and every password field shows its contents for exactly as long as a person holds the eye
at its end. The owner renames the organization from the organization tab, and every member's
machine shows the new name once it has synced. Every machine that holds an organization today
holds the same one, the same way, after the update.

## Scope

- The machine's record, the refusals, disconnect, the Turso consent token, and the session, as far
  as holding several organizations needs.
- The wall (`sign-in.svelte`) and the no-workspace screen (`no-workspace.svelte`): the switcher.
- The wall's foot control: it loses both extras.
- Invitation and machine links: spent means spent, on every machine.
- The carry-over of every existing install.
- The owner's first password in the walk's name step: a confirmation field.
- Every password field in the desktop application, eleven today:

  | Surface | File | Field |
  | --- | --- | --- |
  | the wall | `startup/component/sign-in.svelte` | password |
  | joining by a link | `organization/setup/component/connect-screen.svelte` | password, confirmation |
  | the walk's name step | `organization/setup/component/name-step.svelte` | password, and the new confirmation |
  | the walk's existing-organization step | `organization/setup/component/existing-step.svelte` | password |
  | change password | `organization/session/component/change-password-dialog.svelte` | current, new, confirmation |
  | delete organization | `organization/component/delete-organization.svelte` | password |
  | offer ownership | `organization/member/component/offer-ownership.svelte` | password |
  | accept ownership | `organization/member/component/accept-ownership.svelte` | password |

- The organization tab, for the owner: a rename, the signed name in the replicated organization
  row, what each machine shows afterwards, and what links do.

## Requirements

### Several organizations on one machine

1. **With no organization held, the way in is today's.** The welcome offers set up and join by a
   link, and the walk and the connect screen run as they do now.
2. **With one or more held, the wall shows the organization switcher above the sign-in form.** A
   square, drawn as part of the wall's column in the way-in surface's own look, carrying the
   selected organization's tile and name and a chevron that says it opens. The organization's
   name is drawn once on the wall. The wall opens on the organization last signed in to.
3. **The switcher shows the chosen organization, answers a hover, and opens on a click into a
   dropdown** listing every organization this machine holds, each with its tile and name, the
   chosen one marked, and an x at the end of each row that removes that organization (requirement
   5). The last option is "add organization" with a plus. Choosing another organization makes it
   the wall's, and the wall asks for that organization's username and password.
4. **"Add organization" goes through the same process as the welcome**: set up, or join by a link
   and its code. Leaving it without finishing brings back the wall of the organization that was
   selected; finishing selects the new one.
5. **Removing an organization asks once, in a confirm dialog, and forgets that one alone.** The
   confirm is the disconnect confirm, naming the organization being removed. Confirming deletes
   that organization's replica, its workspaces' replicas, its remembered sign-in, its entry in the
   machine's record, and its Turso consent where this machine held one. Every other organization
   held keeps all of its own. Removing the last one brings back the welcome. Cancelling changes
   nothing.
6. **The switcher cannot be used while the screen is busy**: on the wall while a sign-in runs, on
   the no-workspace screen while a workspace is being created.
7. **The no-workspace screen carries the same switcher**, for the owner and every other member, so
   a member there can switch, add or remove.
8. **Switching happens signed out.** A signed-in person reaches the switcher by signing out, which
   is unchanged: it forgets the remembered sign-in of the open organization and lands on its wall.
9. **One organization is open at a time.** Only the open one replicates and runs the heartbeat. An
   organization not open learns that it was signed out from elsewhere, deleted, or renamed when it
   is next opened.
10. **A link and its code admit one machine, once.** Once a machine has used them, opening them
    again, on that machine or any other, is refused before anything is connected, recorded or
    pulled, and the refusal says to ask the owner or a manager for a new link. Today a spent
    invitation link still connects a machine that holds nothing before the spent row is read
    (`organization/invitation/join.rs`), which lands that machine on the organization's wall.
11. **Whoever makes a link chooses how long it and its code last.** One lifetime covers both,
    since the code is half of the key that opens the link and the pair lapses together. The
    choice runs from one hour to one week: every hour from 1 to 23 hours, then every day from 1 to
    6 days, then 1 week, and nothing else. It starts at 3 days. It is offered wherever a link is
    made, for invitation links and machine links alike, and the link lapses at the chosen moment
    or sooner where the credential sealed inside it dies. The handover says when the pair lapses,
    with the time of day as well as the date. Today every link lasts a week
    (`INVITATION_LIFETIME_MS`) and the handover prints a date alone
    (`organization/member/component/link-handover.svelte`). **A link the owner's machine makes
    carries a database credential minted to die at the link's own lapse**, so once it lapses it
    reaches nothing on Turso either; a link a manager makes carries the manager's own grant, as
    today, since only the owner's machine can mint.
12. **Adding an organization again takes a new link.** A person who removed an organization, or
    whose link was spent, comes back only by a link and code the owner or a manager makes for
    them, or, for the owner, by connecting the existing organization from set up. Nothing left on
    the machine admits it again.
13. **A link for an organization not held adds it; one for an organization held opens that
    organization's wall.** There the link is judged against the organization's own replica, with no
    session open: a password-reset link for a member of that organization lets them choose a new
    password as today; any other link (an invitation, a machine link, or one used or lapsed) is
    refused with the "already used" sentence, and nothing is added or recorded. *Settled by the
    human on 2026-10-05, while the effort was being built: the plan's short-circuit admitted
    nothing, which refused a spent link silently and stranded a member whose password was reset.*
14. **Each organization keeps its own Turso consent.** An owner who owns two organizations on two
    Turso accounts holds both consents on one machine, and owner-only acts in one use that
    organization's consent and no other.
15. **The wall's foot control carries the language and the appearance, and nothing else.**
    "Disconnect" and "use a link" leave it, for the switcher's remove and "add organization".
16. **Every machine that holds an organization today holds the same organization after the
    update, the same way.** Signed in stays signed in, a remembered sign-in still opens with no
    password, its replicas are kept and not pulled again, and an owner's Turso consent still
    works. Nobody is asked to set up, connect, or sign in again because of this change.

### Passwords

17. **The owner's first password is asked for twice.** The walk's name step draws a confirmation
    field directly under the password, labelled as the join and change-password confirmations are.
    The organization is not created while the two differ, and the refusal is the walk's own field
    error on the confirmation field, saying the two differ.
18. **Every surface that chooses a new password keeps asking twice.** Joining by a link and
    changing the password keep their confirmation fields and refusals unchanged.
19. **Every password field carries an eye at its trailing end.** At rest it is a closed eye and the
    field draws dots. While a person presses and holds it, the field shows the characters and the
    eye is drawn open. On release the field draws dots again and the eye closes. It never stays
    open: it closes when the pointer is released anywhere, when the press is cancelled, and when
    the window loses focus.
20. **The eye works without a mouse.** It is a button named for what it does ("show password" in
    English, its counterpart in Arabic), reachable with Tab, and holding Space on it shows the
    password until Space is released. Enter in a password field still submits its form.
21. **Holding the eye does not disturb the field.** The cursor stays where it was, what was typed is
    unchanged, and typing after release continues in the field. While the field is disabled the eye
    is disabled with it.

### The organization's name

22. **The owner sees a rename in the organization tab**, beside the organization's name, and nobody
    else sees it: not a manager, not a member holding any combination of flags.
23. **The rename takes the same name rules as setting up.** The name is trimmed, may not be empty,
    and may not exceed `ORGANIZATION_NAME_LIMIT`, refused with the sentences the walk's name step
    uses.
24. **Only the owner's rename is accepted.** A rename sent by anybody else is refused in the shell
    with no change, whatever the interface drew.
25. **The owner's machine shows the new name at once**, in the organization tab, the shell, the
    switcher and its own record.
26. **Every other member's machine shows the new name once it has synced while signed in**, in the
    shell, the switcher and its record. A machine that has not opened the organization since keeps
    naming the last name it saw.
27. **Links already handed out keep working.** Joining by one still succeeds; the link's text may
    name the old name, and the machine that joins shows the current name once it is in.
28. **Links made after the rename carry the new name.**
29. **A name the owner did not write is not shown.** The organization's name is put under the
    owner's signature, as the mark is, and a machine reading a name whose signature does not check
    keeps showing the last name that did.

### The walk's group field

30. **Asking for the group keeps what was typed.** When the create is refused because Turso needs
    the group named, the name step keeps the organization's name, the username, the password and
    its confirmation exactly as typed, adds the group field with its sentence, and puts the focus
    in it. Creating again sends the kept values with the group; nothing has to be retyped.

### A new member starts locked

31. **Every account made from now on starts locked.** An account an invitation makes is locked
    from its creation, and stays locked through the join and the first password.
32. **A locked member signs in, sets their password and views, and does nothing else.** They see
    the records their role lets them view, and the directory where their role shows it; every
    control that adds, edits, deletes or administers is drawn dimmed with the locked reason, as
    [[rules/interface]] draws every refused act, and every such act is refused: organization acts in Rust, record writes by the
    procedures that already refuse a missing flag. A sentence on their screen says the account is
    locked until an owner or a manager unlocks it.
33. **The member's card carries a locked badge** while they are locked, on every machine that
    shows the directory.
34. **Who unlocks.** The owner, or a member holding `AssignRole` or `OverrideMember` who outranks
    the locked member, sees an unlock on the locked member's card once that member has set a
    password, and unlocking asks for confirmation. Nobody unlocks themselves. Before the password
    is set the card says the member has not signed in yet and offers no unlock.
35. **The lock is signed.** Locked and unlocked are written under the signature of whoever set
    them, as the mark and the overrides are, and a lock row that does not verify reads as locked.
    A locked member cannot unlock themselves by writing to their own replica.
36. **Existing members carry over.** A member who had set a password before this change is not
    locked. A member invited before it who has not yet set one is locked, by the first machine of a
    member able to unlock that opens the organization after the update.
37. **A password reset locks again.** A reset hands the account to whoever holds the new link, so
    the account is locked until it is unlocked again.
38. **A machine added by a machine link keeps its member's lock.** A machine link made for a
    locked member carries that the member was locked, and the machine it connects reads that
    member locked with no lock row, as a machine that joined by an invitation does, until a
    verifying unlock is read. *Added 2026-10-06 by the human from review round two.*
39. **A setup interrupted by a restart keeps its Turso consent's details.** The Turso organization
    a consent was granted over, while it waits for the organization it will belong to, is written
    to the machine's record and read back at the next launch, apart from the copy kept for older
    builds. *Added 2026-10-06 by the human from review round two.*

### The walk's existing step

40. **The owner's connect to an existing organization keeps what they typed.** A refused connect
    on the walk's existing step leaves the username and the password in their fields with the
    refusal beside them. *Added 2026-10-06 by the human; the same defect as requirement 30's, on
    the step beside it, present on `main` before this effort.*

### Found in the app before merge

41. **Adding an organization starts its Turso step unconnected.** The setup walk reads the setup's
    own consent, never the selected organization's. *Added 2026-10-06 by the human.*
42. **An owner whose Turso consent stopped working is told to connect again.** A consent Turso
    answers as an invalid token reads as not connected, and the act that met it says to connect
    Turso again from the organization settings. Where a newer consent over the same Turso account
    supersedes an older one, the organizations on that account keep working. *Added 2026-10-06 by
    the human, after a link was refused by Turso.*
43. **A card shows an edit the moment it is made.** Any record edited from a card or a list is
    shown changed as soon as the edit is done, everywhere it is drawn, with no tab switch or
    reload. *Added 2026-10-06 by the human, from a workspace rename in the settings.*
44. **The account menu opens each settings tab.** It lists Settings, Account, Organization and
    Workspaces, each opening the settings on that tab, then Sign out. The workspace menu's entry
    reads "Manage Workspaces". *Added 2026-10-06 by the human.*
45. **Sign out is immediate.** It asks nothing and goes straight to the sign-in wall, with no reload
    of the page. *Added 2026-10-06 by the human.*
46. **A link's lifetime is chosen on a slider.** The same steps as requirement 11, on a slider with
    the chosen lifetime written beside it, in place of the dropdown. *Added 2026-10-06 by the human.*
47. **Outstanding links can be seen and revoked.** Whoever may make a link for a member sees the
    links outstanding for the members they could make one for, with who each is for, what it does
    and when it lapses, and revokes one after a question; a revoked link reads as revoked when
    opened. *Added 2026-10-06 by the human: "a menu to manage invites to revoke them from the app
    for who has the permissions for it".*

# Context

Four things the human asked for on 2026-10-05, read against the code, and a fifth they added the
same day while the effort was being built: the walk's group field. A sixth followed that day: a
new member starts locked.

## A machine holds one organization, and the wall hides the way off it

**A person on the wall cannot find how to leave the organization this machine holds.** The human,
reading the sign-in screen: "there's no option ... to leave the current [organization], so the user
will be stuck with the org". The act exists. `disconnect` sits in the foot control's popover on the
wall (`startup/component/sign-in.svelte`, the `extras` handed to
`settings/component/way-in-preferences.svelte`), behind the confirm the organization page uses
(`organization/component/disconnect-dialog.svelte`). But that popover is a ghost button labelled
with the language's name, and nothing on the wall says a way out is inside it. Effort 843 ticket 01
moved it there; the human's report is that the move made it unfindable.

**The no-workspace screen has the same trap with no exit at all.** A member admitted to an
organization whose owner has not created a workspace yet lands on
`startup/component/no-workspace.svelte`. For anyone but the owner it is a name and a sentence, and
its foot control hands in no extras: no sign-out, no disconnect.

**And a machine cannot hold a second organization.** The human then asked for "an option to switch
between orgs on the same machine on the login page": above the sign-in form, the organization shown
as a square that is part of the view, a dropdown of the organizations this machine holds, switching
between them, adding one, and removing one with a confirm, fitting the current design. This
reverses a decision of the human's own: on 2026-09-13 they withdrew a wall that listed
organizations as selectable rows, because "the rows made the wall a choice between organizations
rather than a login page" ([[efforts/824-the-way-in-and-the-workspace-control-are-redesigned/spec]]
requirements 7 and 17; [[efforts/826-the-organization-and-the-way-in-are-rethought/spec]]
requirement 3). On 2026-10-05, shown that decision, they chose to reconsider it. The new shape
keeps the sign-in form as the wall's subject and puts the choice in one compact control above it.

The one-organization rule is built into the shell, not only drawn on the wall:

- **The machine's record holds one.** `RemoteSyncStore.organization: Option<HeldOrganization>`
  (`tauri/src/machine/record.rs:280`, "the one organization this machine holds, or none ... It was
  `organizations`, a list, until 2026-09-13"), in `remote-sync.json`. Beside it, one current
  `workspace`, one `turso_organization`, one in-memory `workspace_token`, and `replicas` whose
  entries carry a workspace and a member but **no organization**.
- **A second is refused in five places**, all with `RefusalReason::AnotherOrganizationHeld`: link
  connect, first run, connect existing (`organization/invitation/connect.rs` `refuse_while_held`,
  `organization/setup/command.rs`, `organization/setup/connect.rs`), invitation accept
  (`organization/invitation/join.rs:206-218`) and machine link (`organization/invitation/machine.rs:136-153`).
- **Disconnect forgets everything, not one organization.** `forget::forget`
  (`organization/session/forget.rs`) sweeps every `org-*` and `ws-*` replica file in the data
  directory, clears every replica entry and the Turso organization, and deletes the Turso
  consent token, which sits under one fixed keyring account, `rentable.turso-platform` / `owner`
  (`tauri/src/turso/consent.rs:110-115`).
- **One session at a time.** One open organization store, one member session, one signed-out flag,
  one workspace engine (`organization/state.rs`, `tauri/src/database/mod.rs`); sign-in signs out
  any open session first, and sign-out deletes the remembered key for that organization.
- **Already keyed per organization:** the organization replica (`org-<id>.db`) and the remembered
  member key (`rentable.member-key`, account `<organization id>:<member id>`).

**A spent link still admits a machine to the wall.** An invitation link and its code, and a
machine link and its code, are each marked spent once used (`consumed_at`) and lapse within a
week; the human asked for a lifetime the maker chooses, from an hour to a week, three days unless changed. A spent machine link is refused. A spent invitation link is refused only after
`connect::connect` has already recorded the organization on a machine that held nothing
(`organization/invitation/join.rs`), so that machine is left on the organization's wall. The
human: the code should be spent at once so it cannot be used again unless the owner or a manager
gives a new one, and the link too if possible.

## Passwords

**The owner chooses the organization's first password once, and is never asked to type it again.**
The walk's name step (`organization/setup/component/name-step.svelte`) takes it in one field. A
typo there is the owner's password from then on, and nobody can reset it. The two other places a
new password is chosen already ask twice: joining by a link (`connect-screen.svelte`) and changing
the password from settings (`change-password-dialog.svelte`).

**A password field gives no way to check what was typed.** Every password field draws dots and
nothing else. The human asked for an eye at the field's end that shows the password while pressed
and held, and hides it on release.

## The walk's group field

**Asking for the Turso group costs the owner everything they typed.** Where Turso takes none of
the group names the application can work out, the first create is refused and the walk's name
step grows a group field (`askGroup` in `organization/setup/component/first-run.svelte`). The
human, 2026-10-05: when that field appears after the first submit, every other field is cleared,
so the name, the username and the password have to be typed again. It should only add the new
field, ask for it, and carry on from there.

## A new member starts locked

**A new account can act the moment its person signs in.** An invitation makes a signed member row
with a generated password (`invitation/account.rs`, `write_account`); the person sets their own at
the join or first sign-in, and from then on acts with every flag their role carries. Nobody who
made the account sees that the right person got in and chose a password before the account can
change anything. The human, 2026-10-05: a new member is locked by default, able to sign in, set
the password and view data and nothing more, shown with a locked badge on their card, until a
member able to change permissions (an owner or a manager) unlocks them. Members who already set
their password are not locked; members invited but not yet in are.

**What enforces a flag today.** Organization acts are refused in Rust off the actor's verified row
(`session::actor`, `permission::require`). Record writes (complexes, units, tenants, contracts,
payments) are refused by the frontend's procedures alone (`procedure.permitted` in `api/trpc.ts`);
the SQL runs with the member's grant and Rust checks no flag on it. The only bar a modified client
cannot pass is a read-only credential, which the owner alone mints. `must_change_password` is an
unsigned column the member's own machine can rewrite, so it cannot carry a lock.

## The organization's name

**The owner cannot rename the organization.** It is typed once in the walk's name step and nothing
changes it afterwards; the organization tab of settings (`settings-organization.svelte`) draws the
standing, the mark, roles, members and leaving, none of which touches the name. The human asked for
a rename in that tab, shown to the owner only.

**The name is not one value in one place:** the replicated organization row holds it sealed
(`organization.name_sealed`); each machine keeps it in the clear in its record so the wall can name
it before anybody unlocks (`HeldOrganization.name`); every invitation link carries it as it stood
when made (`organization/invitation/link.rs`). **The organization row is under no signature**:
`Authority` in `organization/authority/preimage.rs` covers member, role, override, mark,
invitation, succession, workspace and grant rows, and not the organization, so any member holding
the database's credential could write a name. A workspace's name already has a rename under
`renameWorkspace`.

## Assumptions

- "The logo" in the human's picture is a tile that tells organizations apart. The organization's
  mark cannot be opened at the wall, so the tile is the name's first letter on a tinted square.
- "User settings password" refers to change password, which already asks twice; requirement 18
  keeps it so.
- The eye goes on every password field, including the ones that check a current password.
- A keyboard user is served by holding Space on the eye, matching the press-and-hold the human
  described.
- "The organization settings tab" is the tab drawn by `settings-organization.svelte`.
- A machine refreshes an organization's clear name in its record on a sync while signed in, and
  only then, because the sealed name cannot be opened without an open vault.

# Constraints

- **The application has users** ([[contexts/repository]], *Constraints*). Requirement 16 is the
  bar for the record, the keyring, the replicas and the Turso consent, and the organization row's
  signature (requirement 29) is added to organizations that already exist without locking any
  member out. Nothing is reset to land this.
- **Data at rest changes under [[rules/migrations]] and [[contexts/desktop/persistence]]**: the
  machine's record shape, the keyring account of the Turso consent, the replica entries, and the
  organization row's signature.
- **Credentials stay where [[rules/credentials]] puts them.** The password's value is shown on the
  screen only and no new command, store or log line sees it. Each organization's Turso consent stays
  in the keyring on the owner's machine. The name stays sealed in the replica.
- **Owner only is a constant, not a flag.** The owner's role always carries everything
  ([[contexts/desktop/organization]]), so no `renameOrganization` flag is added.
- **The confirm is the existing one.** The disconnect dialog's wording is effort 824 requirement
  20's; this change opens it from the switcher, naming the organization being removed.
- **Both locales.** Every new string in English and Arabic; the eye and the switcher's chevron
  follow the reading direction.
- **Design calls follow Apple's HIG first**, then [[rules/interface]] and
  [[contexts/desktop/components]]. The switcher fits the way-in surface effort 843 settled; it is
  not a second card.
- **Contexts that state one organization per machine are corrected in the same change**:
  [[contexts/desktop/remote-sync]], [[contexts/desktop/organization]] and the code comments that
  name the rule (`machine/record.rs`, `sign-in.svelte`, `setup/command.rs`, `invitation/machine.rs`).

# Checks

## What the spec asked for

1. A component test with no organization held draws today's welcome with set up and join by a
   link, and no switcher. Rust tests: with one organization held, setting up a second, connecting
   an existing one, accepting an invitation for another and connecting by a machine link for
   another each succeed, and the record then holds both; `AnotherOrganizationHeld` is no longer
   produced; a first run into a group that already holds an organization is still refused.
2. A component test of the wall with two held organizations finds the switcher above the username
   field, naming the organization last signed in to, and finds that name drawn once on the wall.
3. Component tests: the switcher names the chosen organization and opens on a click; the dropdown
   lists both organizations with the chosen one marked and an x on each row, and "add organization"
   with a plus last; pressing a row's x opens the remove confirm for that row's organization and
   does not switch to it; choosing the other draws its wall asking for its username and password.
4. Component tests: "add organization" shows set up and join by a link; going back restores the
   previous selection; a finished add selects the new organization.
5. A Rust test with two organizations held, each with a workspace replica, a remembered key and,
   for one, a Turso consent: removing one deletes exactly its `org-<id>.db`, its workspaces' replica
   files, its keyring entry, its record entry and its consent, and the other organization's files,
   key, entry and consent are byte-for-byte unchanged. Removing the last held organization leaves
   the welcome. Component tests: remove opens the disconnect confirm naming that organization, and
   cancelling changes nothing.
6. With `isSigningIn` true on the wall and `isCreating` true on the no-workspace screen, the switcher
   is disabled. Covered by component tests.
7. A component test of the no-workspace screen, for `canCreate` true and false, finds the switcher
   with switch, add and remove.
8. A test signs out of one of two held organizations and asserts its keyring entry alone is
   deleted and the wall shows the switcher on that organization.
9. A Rust test with two held organizations: a heartbeat replicates the open one only; an
   organization signed out from elsewhere while not open shows as signed out when next opened.
10. Rust tests, for an invitation link and for a machine link: used once, then opened again on the
    same machine and on a machine holding nothing, each second opening is refused with the
    "already used" reason, the record is unchanged, and no replica file is written.
11. Component tests of the link act: the lifetime choice offers exactly 1 to 23 hours, 1 to 6
    days and 1 week, in that order, starting at 3 days, and the handover prints the lapse with date
    and time. Rust tests: a link made with each of 1 hour, 3 days and 1 week carries an expiry of
    exactly that long after it was made, or the credential's death where sooner; a lifetime under
    an hour, over a week, or off the steps is refused by the shell; a link opened past its expiry
    is refused as lapsed. A link the owner's machine makes seals a credential whose own expiry
    equals the link's; a manager's seals the manager's grant.
12. A Rust test removes an organization and opens the link that first added it: refused as in 10. A
    new link for the same account admits it.
13. Rust tests: a link for an organization not held adds it; a link for a held organization selects
    it and adds nothing; on a held organization a spent link and an unused invitation are refused as
    "already used" with the record unchanged, and a reset link for a member lets them set a new
    password and sign in.
14. A Rust test holds two organizations owned on two Turso accounts: each owner-only act reaches the
    Platform API with its own organization's consent, and forgetting one consent leaves the other.
15. Opening the wall's foot control shows the language and the appearance and no other act. Covered
    by a component test.
16. A test starts from a `remote-sync.json`, keyring and data directory written by the current
    release (one organization, signed in with a remembered key, two workspace replicas, an owner's
    Turso consent) and asserts that after the update the same organization is held, the session
    resumes with no password, no replica is deleted or pulled again, and an owner-only act reaches
    Turso.
17. In the walk's name step, a password and a different confirmation do not create the
    organization, and the confirmation field carries the walk's field error saying they differ; matching values create it
    as today. Covered by a component test.
18. The existing tests of the join and change-password confirmations pass unchanged.
19. For every field in the scope table, a test shows `type="password"` at rest, `type="text"` while
    the eye is held, and `type="password"` after pointer release, after `pointercancel`, and after
    the window's `blur`. The eye's icon is the closed eye at rest and the open eye while held. In
    Arabic the eye sits at the field's left end, its trailing end there.
20. Keyboard: Tab reaches the eye; Space held shows the password and Space released hides it; Enter
    in the field submits the form. The eye's accessible name is "show password" in English and the
    Arabic string in Arabic. Covered by component tests.
21. Holding and releasing the eye leaves the field's value and cursor position unchanged, and focus
    returns to the field after a pointer hold. With the field disabled the eye is disabled. Covered
    by component tests.
22. A component test of the organization tab draws the rename for an owner session and draws no
    rename for a manager session and for a member session holding every flag.
23. A rename to blank, to whitespace, and to one character past the limit is refused with the walk's
    sentences; a valid name is trimmed before it is written. Covered by tests on the form and in
    the shell.
24. A Rust test calls the rename as a non-owner session and asserts a refusal and an unchanged
    `name_sealed`.
25. After a rename on the owner's machine, the organization tab, the shell, the switcher and the
    record read the new name without a restart. Covered by a test on the record and a component
    test on the tab.
26. A Rust test with two replicas: after the owner renames and the member's replica syncs while
    signed in, the member's record names the new name. A replica that has not synced still names
    the old one.
27. A Rust test joins by a link minted before the rename; the join succeeds and the joined machine's
    record names the new name.
28. A link minted after the rename carries the new name. Covered by a Rust test.
29. A Rust test writes a new `name_sealed` straight into a replica without the owner's signature and
    asserts that a member's machine keeps naming the previous signed name; an organization set up
    before this change still opens and names its name.
30. A component test of the first run, through the real create path and its refusal (not a
    rerender of the walk with new props), fills the name step, has the create refused with the
    group asked for, and asserts the name, username, password and confirmation fields still hold
    what was typed, the group field is shown and focused, and a second create sends the kept
    values with the group.
31. A Rust test: an account made by an invitation has a verifying locked row; after the join and
    the first password it is still locked.
32. A Rust test: a locked member's organization acts (an invite, a role change, a rename of a
    workspace, an ownership offer) are refused with a locked refusal and change nothing; their
    sign-in, password change and reads succeed. A component test: a locked session draws every write
    control on a record list dimmed with the locked reason, and its procedures refuse a record write;
    the locked sentence shows.
33. A component test of the directory draws the locked badge on a locked member's card and not on
    an unlocked one's.
34. A Rust test: the owner and an outranking manager holding `AssignRole` unlock a locked member who
    set a password; a manager without either flag, a member who does not outrank, and the member
    themselves are refused; an unlock before the password is set is refused. A component test: the
    unlock is drawn only for those readers, opens a confirmation, and is absent before the password
    is set.
35. A Rust test writes an unlocked lock row straight into a replica without a valid signature and
    asserts the member still reads as locked.
36. A Rust test starts from an organization made before this change with one member who set a
    password and one invited who has not: after an owner's machine opens it, the first is unlocked
    and the second is locked.
37. A Rust test resets an unlocked member's password and asserts they read as locked.
38. A Rust test: a locked member's machine link, opened on a new machine after the member's lock
    row and the owner's marker were deleted, leaves that member reading locked there and refused an
    organization act; an unlocked member's machine link does not latch.
39. A Rust test: a consent granted for an added organization, then a reload of the record before
    the create, finds the pending Turso organization again, and the selected organization's own is
    unchanged.
40. A component test of the first run through the real connect path: a refused connect leaves the
    username and password as typed and shows the refusal.
41. A component test: with the selected organization holding its own consent and no setup consent,
    the walk asks to connect and does not say connected.
42. A Rust test: a 401 invalid token from an organization's own consent reads that organization as
    not connected and refuses with the reason that names connecting again.
43. A component test: a workspace renamed from its settings card shows the new name once the rename
    resolves, with no tab change.
44. A component test: each account menu entry opens the settings on its tab; the workspace menu
    reads "Manage Workspaces".
45. A component test: sign out asks nothing and draws the wall with no loading pass.
46. A component test: moving the link form's slider by keyboard changes the lifetime written beside
    it, and the link is made with that lifetime in hours.
47. Rust tests: the list shows only unconsumed, unlapsed links for members below the reader and
    carries no secret; a revoked link is refused as revoked on accept and on machine connect; a
    reader without the permission, or locked, is refused. A component test: the list is drawn only
    with the permission, and a revoke asks, then removes the row.

## What proved it, ticket by ticket

### 01 · feat(desktop): every password field shows its contents while an eye is held

Authoritative: [[efforts/851-the-way-out-the-password-fields-and-the-organizations-name/spec]], and [[efforts/851-the-way-out-the-password-fields-and-the-organizations-name/spec]] for the approach (*The password fields: one block in the design package*).

The design package holds `block/password-input.svelte`, the hold-to-reveal input the plan describes, and all eleven password fields in the spec's scope table draw it. At rest each shows dots and a closed eye at its trailing end; while the eye is pressed and held, or Space is held on it, the field shows its characters and the eye is open; release, a cancelled press, or the window losing focus hides them again.

Traces requirements 19, 20 and 21, and criteria 19, 20 and 21.

- [x] `packages/design/src/lib/block/password-input.svelte` exists as the plan describes: bindable `value` and `ref`, `disabled`, `lead` (leading `KeyRound`), `label` (the eye's accessible name), `class` to the Root, the rest to the input; the eye is an `InputGroup.Button` with `type="button"` in an `inline-end` addon.
- [x] Package tests in `packages/design/src/lib/block/tests/`: `type="password"` at rest; `type="text"` between `pointerdown` and `pointerup`; `password` again after `pointerup` on `window`, after `pointercancel`, and after the window's `blur`; `eye-closed` at rest and `eye` while held; Space `keydown` shows and `keyup` hides, a repeated keydown changes nothing; Enter in the field submits its form; the value and the caret position are unchanged by a hold, and focus is in the field after a pointer hold; disabled field means disabled eye. In `dir="rtl"` the eye's addon is the last child, so it sits at the left end.
- [x] The eleven fields in the spec's scope table draw the block (the dialog fields with `lead`), with their ids, names, `autocomplete`, `aria-invalid`, `bind:ref` and focus behaviour unchanged; the eye's `label` is a new `$LL` string, "show password" in English and its Arabic counterpart, in lower case per the i18n rule.
- [x] Each surface's existing test still passes, and each gains one assertion that its password field has the eye (sign-in, connect-screen, walk, existing-step, change-password, delete-organization, offer- and accept-ownership).
- [x] [[contexts/desktop/components]] names the block in its Blocks table, so `components-context.test.ts` passes.
- [x] A changeset for the desktop package describes the eye in a user's words.

### 02 · feat(organization): the owner types the first password twice

Authoritative: [[efforts/851-the-way-out-the-password-fields-and-the-organizations-name/spec]], and [[efforts/851-the-way-out-the-password-fields-and-the-organizations-name/spec]] (*The owner's confirmation*).

The setup walk's name step asks for the owner's password and then for it again. The organization is not created while the two differ, and the confirmation field carries the walk's own field error saying so.

Traces requirements 17 and 18, and criteria 17 and 18.

- [x] `SetupField` and `SETUP_WALK` in `organization/setup/setup.ts` include `confirmation` after `password`; `data-setup-fields` and the walk's description follow.
- [x] The walk's `SetupSchema` (`organization/setup/component/walk.svelte`) carries `confirmation` and a `superRefine` putting a mismatch on `['confirmation']` with `organization.join.mismatch`; the defaults object and the `SuperForm` type in `name-step.svelte` include it.
- [x] `name-step.svelte` draws the confirmation under the password with the password block (ticket 01), labelled `organization.join.confirmLabel`, `autocomplete="new-password"`, its error through `FieldError`.
- [x] `walk.svelte.test.ts`: a password and a different confirmation do not call the create, and the confirmation field is marked invalid with the mismatch sentence; matching values create as today. Its field-list assertions are updated for the new field.
- [x] The join and change-password tests pass unchanged (criterion 18).
- [x] A changeset.

### 03 · fix(organization): a spent link is refused before anything is recorded

Authoritative: [[efforts/851-the-way-out-the-password-fields-and-the-organizations-name/spec]], and [[efforts/851-the-way-out-the-password-fields-and-the-organizations-name/spec]] (*Links are spent before anything is recorded*).

Opening an invitation link or a machine link a second time, on the machine that used it or on any other, is refused as already used before the machine's record, the registry or the remembered keys change, and the replica file the link pulled is deleted. The refusal tells the person to ask the owner or a manager for a new link. This lands on today's single-organization shape.

Traces requirement 10 and criterion 10.

- [x] `join::accept` judges the invitation's standing (lapsed, consumed, revoked) and the removed-member check on the store reached with the link's credential, reading invitations under `JoinLink::verifying_key_bytes`, before `connect::connect`; `connect::connect` runs only after the vault opens.
- [x] `leave_no_replica` moves out of `organization/setup/mod.rs` to a place `invitation/join.rs`, `invitation/machine.rs` and setup all reach; every refusal after the replica was pulled goes through it, with the store dropped first.
- [x] Rust tests, for an invitation link and for a machine link: used once, then opened again on the same machine and on a machine holding nothing; each second opening is refused with `RefusalReason::Consumed`, `remote-sync.json` is byte-for-byte unchanged, no remembered key is written, and no `org-*.db` file is left on the machine that held nothing.
- [x] The connect screen's consumed branch (`wasConnecting`, "go to the sign-in") is retired; a consumed link reads one sentence saying the link was already used and to ask the owner or a manager for a new one, in English and Arabic; `connect-screen.svelte.test.ts` and `organization/setup/tests/connect.test.ts` are updated.
- [x] A changeset.

### 04 · feat(organization): the maker of a link chooses how long it lasts

Authoritative: [[efforts/851-the-way-out-the-password-fields-and-the-organizations-name/spec]], and [[efforts/851-the-way-out-the-password-fields-and-the-organizations-name/spec]] (*Links are spent before anything is recorded, and lapse when their maker says*).

Making a link asks how long it and its code last, from one hour to one week in the plan's steps, three days unless changed. The shell refuses anything else. An owner's machine seals a database credential minted to die at the link's lapse; a manager's seals the manager's grant. The handover prints when the pair lapses with date and time.

Traces requirement 11 and criterion 11.

- [x] `make_link` and its command and router take `lifetimeHours`; Rust refuses any value outside {1..23, 24, 48, 72, 96, 120, 144, 168} with a new `RefusalReason::LinkLifetime`; the router's zod schema says the same; `INVITATION_LIFETIME_MS` retires and `link_expiry` is `min(now + lifetime, credential expiry)`.
- [x] Where `owner_platform` answers for the maker's organization, `make_link` mints a token for the organization database with `expiration` equal to the lifetime and seals it in place of the maker's grant; otherwise it seals the maker's grant. The Turso duration for hours is checked against [[references/turso]] and written in minutes where `h` is not accepted; the reference records what was confirmed.
- [x] Rust tests: links made with 1 hour, 72 hours and 168 hours carry exactly that expiry, or the credential's death where sooner; 0, 25, 169 and 200 hours are refused; a link opened past its expiry is refused as lapsed; on an owner's machine (in-memory platform) the sealed credential's own `exp` equals the link's expiry, on a manager's it is the manager's grant.
- [x] The link act offers the lifetime as a choice (`primitive/select`, per [[contexts/desktop/components]], *choose a value*) listing 1 to 23 hours, 1 to 6 days and 1 week in that order, starting at 3 days, in English and Arabic with the reader's digits; the handover (`link-handover.svelte`) prints the lapse with date and time in the reader's locale. Component tests cover both.
- [x] Offline, an owner's link is refused with the network sentence the link act already uses, never sealed with the grant instead.
- [x] A changeset.

### 05 · refactor(sync): the machine's record holds a list of organizations

Authoritative: [[efforts/851-the-way-out-the-password-fields-and-the-organizations-name/spec]], and [[efforts/851-the-way-out-the-password-fields-and-the-organizations-name/spec]] (*The machine's record holds a list, and still writes the old key*).

`remote-sync.json` holds `heldOrganizations` and `selectedOrganization`, still writes `organization` as a copy of the selected entry, and a record written by the current release is converted in place at load with nothing forgotten. Replica entries carry their organization's id, each held entry its own Turso organization and last workspace, and opening a workspace never judges another organization's replica. Behaviour with one organization is unchanged; nothing yet adds a second.

Traces requirement 16 and criterion 16 (the record half; the keyring half is ticket 06).

- [x] **First, test-first**: a frozen fixture of a current-release `remote-sync.json` (one organization with `machineId`, `memberId`, `role`, `format`, `machineSignedOut`, `tursoOrganization`, two `replicas`, a `workspace` with `remoteId`) is checked in beside the record's tests, with a failing test that loads it and asserts the converted shape.
- [x] `RemoteSyncStore` carries `held_organizations` (`heldOrganizations`) and `selected_organization`; `HeldOrganization` carries `turso_organization`, `workspace_id` and `name_signed` (all `serde(default)`); `LocalReplica` carries `organization_id`.
- [x] `sanitize` converts: one `organization` and an empty list become a list of one, selected; the top-level `turso_organization` moves into it; every replica entry with no organization takes its id. Each entry is sanitized as `organization` is today. The key `organizations` is never written.
- [x] Every commit writes `organization` as the selected entry (or nothing); a test reads a converted record back with only the fields an older build knows and finds the selected organization intact.
- [x] Every reader and writer of `.organization` and the top-level `turso_organization` that the evidence lists goes through the list by id or through the selected entry; behaviour with one organization is unchanged and the Rust suite passes.
- [x] `workspace::open`'s `organization_standing` skips a workspace whose replica entry names another organization; a Rust test with replica entries for two organizations shows the other's file is not released.
- [x] `upgrade/shape.rs` still forgets the pre-2026-09-13 shape and never mistakes `heldOrganizations` for it; its tests pass, with one added for the new key.

### 06 · refactor(turso): each organization keeps its own Turso consent

Authoritative: [[efforts/851-the-way-out-the-password-fields-and-the-organizations-name/spec]], and [[efforts/851-the-way-out-the-password-fields-and-the-organizations-name/spec]] (*Each organization keeps its own Turso consent*).

The Turso consent token lives under `org:<organization id>` in the keyring, `owner` is only the pending slot a consent fills before an organization exists, and the existing `owner` token moves to its organization at the first launch on this build. Every owner-only act reaches the Platform API with its own organization's consent and Turso organization.

Traces requirements 14 and 16, and criteria 14 and 16 (the keyring half).

- [x] `store_platform_token` writes `owner`; `setup::finish`, `setup::connect` and `setup_reconnect_authority` move it to `org:<id>` (read, set, read back, delete) once the id is known; `platform_token`, `setup::authority`, `owner_platform` and `PlatformApi` take the organization id; `consented_organization` caches nothing across organizations; `abandon_the_consent` and `forget` delete only their own account.
- [x] The once-per-launch cell in `state_of` moves an `owner` token to the one held organization that has a `turso_organization` and no `org:<id>` entry, after the old-shape check and before `resume_remembered`; a test pins that order.
- [x] Criterion 16's test, extended: from the frozen fixture plus an `owner` token in the keyring, after load and the launch cell the token is under `org:<id>`, `owner` is empty, and an owner-only act reaches the in-memory platform.
- [x] Criterion 14's test: two organizations on two Turso organizations; each owner-only act reaches the platform with its own token and slug; forgetting one leaves the other's token.
- [x] `nothing_but_this_module_names_the_platform_token_service` is widened to the new account names and passes.

### 07 · feat(organization): a machine holds several organizations, one open at a time

Authoritative: [[efforts/851-the-way-out-the-password-fields-and-the-organizations-name/spec]], and [[efforts/851-the-way-out-the-password-fields-and-the-organizations-name/spec]] (*One organization open; select, remove, resume*).

Setting up, connecting an existing organization, accepting an invitation and connecting by a machine link each add an organization and select it. `session_select` and `session_remove` exist; removing forgets exactly one organization's files, key, entry and consent. A link or connect-existing for a held organization selects it before anything is opened. Resume opens the selected organization only, and only the open one replicates.

Traces requirements 1, 5, 8, 9, 12 and 13, and criteria 1 (the Rust half), 5 (the Rust half), 8, 9, 12 and 13.

- [x] The five `AnotherOrganizationHeld` refusals become adds that select the new entry; the reason, its strings and the frontend's mapping are removed; a first run into a group that already holds an organization is still refused. Rust tests for each path over a machine already holding one.
- [x] `forget_one(id)` replaces the prefix-wide sweep, as the plan describes; `session_disconnect`, delete-organization, `forget_deleted_organization` and the old-shape check call it. Criterion 5's Rust test: two organizations, each with a workspace replica and a remembered key, one with a consent; removing one leaves the other's files, key, entry and consent byte-for-byte; removing the last leaves no entry and no selection.
- [x] `session_select(id)` persists the selection and is refused while a session is open; `session_remove(id)` forgets that organization; both are commands with router procedures and host methods.
- [x] Sign-out forgets only the open organization's key (criterion 8); resume tries the selected entry only; the heartbeat replicates the open organization only, and one signed out elsewhere while not open shows as signed out at its next sign-in (criterion 9). Rust tests.
- [x] A link, machine link or connect-existing for a held organization selects it, signing any open session out, before any store is opened over a live replica; a connect-existing then admits nothing, and a link is judged on the held replica: a reset link for a member of it admits them to set a new password, anything else (an invitation, a machine link, a spent or lapsed link) is refused as already used with the record unchanged. For one not held it adds it (criterion 13, as settled by the human 2026-10-05). A removed organization's old link is refused as used, and a new link for the same account admits it (criterion 12).
- [x] `signed_out_elsewhere`, `last_reached_at` and the refusals are cleared on select, sign-out and remove.

### 08 · feat(desktop): the wall switches between organizations

Authoritative: [[efforts/851-the-way-out-the-password-fields-and-the-organizations-name/spec]], and [[efforts/851-the-way-out-the-password-fields-and-the-organizations-name/spec]] (*The switcher*, *Interfaces*).

With no organization the welcome is today's. With one or more, the wall and the no-workspace screen show the switcher above their content: the chosen organization's tile and name, a hover, and on a click a dropdown of every held organization with the chosen one checked and an x on each row, then "add organization" with a plus. Choosing one shows its wall; an x opens the remove confirm for that row; adding goes through set up or join and comes back to the selection. The wall's foot control carries language and appearance alone.

Traces requirements 1 to 7 and 15, and criteria 1 (the component half), 2, 3, 4, 5 (the component half), 6, 7 and 15.

- [x] `OrganizationState` carries `organizations` and `selected` in Rust and TypeScript, `organization` is gone, and every fixture and test the plan's evidence lists builds the new shape; `admission.ts` reads `organizations.length`; `startup/wall.ts` gains `select(id)` and `remove(id)` guarded by `isSigningIn` and `isCreating`.
- [x] `organization/component/switcher.svelte` as the plan describes; component tests for criterion 3 (opens on a click, both organizations, check on the chosen, an x per row that opens the confirm for that row and does not switch, "add organization" last, choosing the other shows its wall).
- [x] The wall draws the switcher at the top of its content, its title is "sign in" and the organization's name appears once (criterion 2); the welcome with no organization has no switcher (criterion 1).
- [x] The no-workspace screen draws the switcher for owner and member (criterion 7); its select and add sign out first, removing another organization does not; `startupScreen` lets it reach the first run and the join.
- [x] Adding returns to the selected organization's wall when abandoned and selects the new one when finished (criterion 4); the switcher is disabled while signing in and while creating (criterion 6).
- [x] The remove confirm is `DisconnectDialog` named for the row's organization; its Turso clause appears only where that organization holds this machine's consent (criterion 5).
- [x] `way-in-preferences.svelte` loses `extras`; its test asserts language and appearance only (criterion 15).
- [x] Every new string in English and Arabic; a changeset.

### 09 · feat(organization): the organization's name is signed by the owner

Authoritative: [[efforts/851-the-way-out-the-password-fields-and-the-organizations-name/spec]], and [[efforts/851-the-way-out-the-password-fields-and-the-organizations-name/spec]] (*The organization's signed name*).

The organization database has a signed `organization_name` table; the owner's machine signs the existing name at its next sign-in, resume or heartbeat; every machine reads the signed name where it verifies, falls back to today's unsigned name only until it has once seen a signed one, and refreshes its held name when the verified name differs.

Traces requirements 26 and 29, and criteria 26 and 29.

- [x] `organization_name` is appended last to `TABLES`/`SCHEMA`, completed by `complete_schema`, with no format change; the table-count and format-three structure tests are updated.
- [x] `Authority::OrganizationName { name_sealed, updated_at }` with its own domain constant; `covers` answers `certificate.is_root()`; `needed_for` names the owner's certificate; preimage vectors added; re-signed in `re_sign_rows_of_certificates_but`, with a test that a handover leaves it valid.
- [x] Beside `repair_owner_row`, the owner's machine writes a signed row from the current `name_sealed` where none exists, and pushes.
- [x] `facts_of` reads the signed name where it verifies; where none exists and the entry's `name_signed` is false it falls back to `name_sealed`; reading a signed name sets `name_signed`; once set, a missing or forged row shows the held name.
- [x] `state_of` refreshes the selected entry's held name where the verified name differs.
- [x] Criterion 29's Rust test: a forged unsigned `name_sealed` written straight into a replica after a signed name was seen does not show; an organization made before this change still opens and names its name before the owner signs. Criterion 26's two-replica test: a member's held name follows after a sync while signed in, and a replica that has not synced keeps the old one.

### 10 · feat(organization): the owner renames the organization

Authoritative: [[efforts/851-the-way-out-the-password-fields-and-the-organizations-name/spec]], and [[efforts/851-the-way-out-the-password-fields-and-the-organizations-name/spec]] (*The organization's signed name*, the rename and the tab).

The organization tab opens with a card showing the organization's name; the owner alone sees an edit control there, opening a light form that renames the organization. The rename writes the signed row and the unsigned column, updates the owner's record, the shell and the switcher at once, and reaches new links; old links keep working.

Traces requirements 22 to 28, and criteria 22 to 28.

- [x] `organization_rename(name)` behind a flagless `require_owner_alone` and a new `Gate::OwnerAlone` in the command gate table; the router uses `procedure.member`; a non-owner is refused with `name_sealed` unchanged (criterion 24).
- [x] Rust trims, refuses empty (`OrganizationNameMissing`) and over 120 characters (new `OrganizationNameTooLong`), for rename and for setup (criterion 23); the form refuses with the walk's two sentences.
- [x] The rename writes the signed row and `organization.name_sealed` with one sealed value, pushes, updates the owner's held entry, and returns the whole `OrganizationState`; the tab, the shell and the switcher read the new name with no restart (criterion 25).
- [x] Rust tests: a link minted before the rename still joins and the joined machine names the new name (criterion 27); one minted after carries the new name (criterion 28).
- [x] The organization tab's first card shows the name; the edit control is drawn for an owner session and not for a manager or a member holding every flag (criterion 22); the form follows `workspace/component/rename-form.svelte`, and an unchanged name closes with no write.
- [x] Every new string in English and Arabic; a changeset.

### 11 · docs(desktop): the contexts say a machine holds several organizations

Authoritative: [[efforts/851-the-way-out-the-password-fields-and-the-organizations-name/spec]] (*Constraints*, the contexts that state one organization per machine), and [[efforts/851-the-way-out-the-password-fields-and-the-organizations-name/spec]] (*Technical Approach*, step 10).

[[contexts/desktop/remote-sync]] and [[contexts/desktop/organization]] describe what the effort built: several organizations held, one open, how each keeps its replicas, key and Turso consent, how a link is spent and how long it lasts, the signed name, and the rename. No context or code comment still says a machine holds one organization.

Traces requirement 1 and criterion 1, through the spec's constraint that the contexts are corrected in the same change.

- [x] `remote-sync.md` and `organization.md` are corrected where they state or imply one organization per machine, the shared consent account, the prefix-wide forget, or the week-long link, each with a dated note saying what it read before.
- [x] A search for "one organization or none", "holds one organization" and `AnotherOrganizationHeld` across `apps/desktop/` and `.aep/contexts/` finds nothing current.
- [x] `node .aep/scripts/index.mjs` and `node .aep/scripts/validate.mjs` pass.

### 12 · fix(organization): asking for the Turso group keeps what the owner typed

Authoritative: [[efforts/851-the-way-out-the-password-fields-and-the-organizations-name/spec]], and [[efforts/851-the-way-out-the-password-fields-and-the-organizations-name/spec]] (*The group field keeps the form*).

When a create is refused because Turso needs the group named, the walk's name step keeps the organization's name, the username, the password and its confirmation as typed, adds the group field with its sentence, and focuses it; creating again sends the kept values with the group.

Traces requirement 30 and criterion 30.

- [x] **First, a failing test** of the first run through the real create path: the create mutation refuses with the group asked for, and the test asserts the four fields still hold what was typed. It fails on the current code for the reason found, and the cause is named in the commit body.
- [x] The fix is where the cause is; the same test passes, and asserts the group field is shown and focused.
- [x] Filling the group and creating again calls the create with the kept name, username and password and the typed group.
- [x] The existing walk and first-run tests pass, including the rerender test of the group field; any other failed create that keeps the form today still keeps it.
- [x] A changeset.

### 13 · feat(organization): a new member starts locked until an owner or a manager unlocks them

Authoritative: [[efforts/851-the-way-out-the-password-fields-and-the-organizations-name/spec]], and [[efforts/851-the-way-out-the-password-fields-and-the-organizations-name/spec]] (*A new member starts locked*).

The organization database has a signed `member_lock` table. An account an invitation makes, and an account whose password is reset, is locked; `member_unlock` unlocks a member who has set a password, for the owner or an outranking holder of `AssignRole` or `OverrideMember`. Rust refuses a locked actor every organization act but sign-in, sign-out, the password change and reads. Members invited before this change who never set a password are locked by the first machine able to sign the row; everybody else carries over unlocked. The session and the roster say who is locked.

Traces requirements 31, 32 (the Rust half), 34 (the Rust half), 35, 36 and 37, and criteria 31, 32 (the Rust half), 34 (the Rust half), 35, 36 and 37.

- [x] `member_lock` is appended last to `TABLES`/`SCHEMA` (after `organization_name`), completed by `complete_schema`, with no format change; the table-count and format-three structure tests are updated.
- [x] `Authority::MemberLock { member_id, locked, updated_at }` with its own domain constant and preimage vectors; `covers` answers the root, or a certificate holding `AssignRole` or `OverrideMember` that outranks the member and is not the member's own; re-signed in `re_sign_rows_of_certificates_but`, with a test that a handover leaves it valid.
- [x] A verifying row reads as it says; a row that does not verify reads locked; no row reads unlocked. Criterion 35's Rust test: an unlocked row written into a replica without a valid signature leaves the member locked.
- [x] `write_account` writes a locked row beside the member row; the reset (`unset_password`) writes a locked row. Criteria 31 and 37's Rust tests.
- [x] `member_unlock(member_id)` is a command with a gate-table entry, a router procedure and a host method; it is refused before the member's password is set, for the actor's own id, and for an actor lacking the flags or the rank. Criterion 34's Rust test.
- [x] Every organization command reached through the actor refuses a locked actor with a new `RefusalReason::Locked` (mapped in the frontend's refusal table with an English and Arabic sentence), except sign-in, sign-out, the password change and reads. Criterion 32's Rust test.
- [x] Beside `repair_owner_row`, a machine whose member could sign the row writes a locked row for every member with no lock row, no password set and no consumed invitation, and pushes. Criterion 36's Rust test.
- [x] `SessionFacts` carries `locked` and `MemberStanding` carries `locked`, in Rust and TypeScript, with every fixture building the new field.
- [x] A changeset.

### 14 · feat(desktop): a locked member views only, wears a badge, and is unlocked from their card

Authoritative: [[efforts/851-the-way-out-the-password-fields-and-the-organizations-name/spec]], and [[efforts/851-the-way-out-the-password-fields-and-the-organizations-name/spec]] (*A new member starts locked*, the enforcing and the card).

A locked session views what its role allows and draws every write control dimmed with the locked reason; its record writes are refused by the procedures; a sentence says the account is locked until an owner or a manager unlocks it. The directory shows a locked badge on a locked member's card, and the unlock, with a confirmation, to those who may unlock once the member has set a password; before that the card says the member has not signed in yet.

Traces requirements 32 (the frontend half), 33 and 34 (the frontend half), and criteria 32 (the component half), 33 and 34 (the component half).

- [x] `permissionsIn` masks a locked session's permissions to the view flags, so every `procedure.permitted` record write refuses and every control keyed on a write flag is drawn dimmed with the locked reason. A component test of a record list under a locked session draws every write control dimmed with that reason, and a test of a procedure refuses a record write (criterion 32).
- [x] The locked sentence shows for a locked session where the workspace is drawn, in English and Arabic, and disappears once the session reads unlocked.
- [x] `card.svelte` draws a `locked` outline badge beside the existing footer badges for a locked member and none for an unlocked one (criterion 33).
- [x] `acts.ts` gains `canUnlock`; the unlock is drawn for the owner and an outranking holder of `AssignRole` or `OverrideMember`, never on the reader's own card, only once the member's password is set, and opens a confirmation before calling `member_unlock`; before the password is set the card says the member has not signed in yet (criterion 34).
- [x] Every new string in English and Arabic, lower case per the i18n rule; a changeset.

### 15 · fix(organization): the settings disconnect names the Turso consent only where this machine holds it

Authoritative: [[efforts/851-the-way-out-the-password-fields-and-the-organizations-name/spec]] (requirement 5, criterion 5). *Appended by converge, round one, 2026-10-05.*

The disconnect in the organization tab's leaving card asks through the same confirm as the wall's switcher, and says the Turso account is forgotten only where this machine holds that organization's consent; a member, and an owner whose consent is not on this machine, are not told it.

Traces requirement 5 and criterion 5.

- [x] `organization/component/disconnect.svelte` takes whether this machine holds the organization's consent and passes it to `DisconnectDialog` as `forgetsTurso`; `leaving.svelte` passes its `holdsTursoAuthority`.
- [x] A component test: the leaving card's disconnect confirm carries the Turso clause for an owner holding the consent, and not for a member nor for an owner without it.
- [x] `pnpm test` and `pnpm check` pass.

### 16 · fix(desktop): a locked member with no workspace is told the account is locked

Authoritative: [[efforts/851-the-way-out-the-password-fields-and-the-organizations-name/spec]] (requirement 32, criterion 32). *Appended by converge, round one, 2026-10-05.*

A locked member who lands on the no-workspace screen reads the same locked sentence the workspace shell shows, and it is gone once they are unlocked.

Traces requirement 32 and criterion 32 (the locked sentence).

- [x] The no-workspace screen draws the locked notice (`organization/component/locked-notice.svelte`) for a locked session and not for an unlocked one, placed per [[contexts/desktop/components]] and [[rules/interface]].
- [x] A component test of the no-workspace screen in English and Arabic, locked and unlocked.
- [x] `pnpm test` and `pnpm check` pass.

### 17 · test(organization): an install from the current release updates whole, with nothing typed and nothing pulled again

Authoritative: [[efforts/851-the-way-out-the-password-fields-and-the-organizations-name/spec]] (requirement 16, criterion 16, *Constraints*: the application has users). *Appended by converge, round one, 2026-10-05.*

One Rust test walks the whole update a user meets: a data directory written by the current release, with its `remote-sync.json`, organization and workspace replica files on disk, a remembered member key and an `owner` Turso consent in the keyring, is opened by this build; the launch converts the record, moves the consent, and resumes the selected organization with no password typed; the replica files are the same files, not pulled again; an owner-only act reaches Turso.

Traces requirement 16 and criterion 16.

- [x] A Rust test as the outcome describes, built from the frozen `remote-sync.0.19.0.json` and replica files laid down beside it, asserting: the record converted with nothing forgotten; the consent under `org:<id>` and `owner` empty; the session resumed with no password; each replica file's bytes or identity unchanged by the launch (no pull replaced it); an owner-only act reaching the in-memory or loopback platform with that consent.
- [x] The full Rust suite, `cargo fmt --check` and clippy pass with no new warnings.

### 18 · fix(organization): a machine added by a machine link keeps its member's lock

Authoritative: [[efforts/851-the-way-out-the-password-fields-and-the-organizations-name/spec]] (requirement 38, criterion 38; requirement 35). *From review round two, decided by the human 2026-10-06.*

A machine link made for a locked member carries that the member was locked, sealed inside the link and bound as the link's other fields are; the machine it connects latches that member's own lock (`own_lock_latched`), so the member reads locked there with no lock row until a verifying unlock is read. A link made for an unlocked member latches nothing; a link made before this change reads as unlocked.

Traces requirement 38 and criterion 38.

- [x] The machine link's sealed payload carries whether its member was locked when it was made, bound so it cannot be changed without the code; an older link without it reads as not locked.
- [x] Connecting by a machine link that says locked sets `own_lock_latched` for that member on the new entry; signing in there reads the member locked with no verifying row, and a verifying unlock clears it.
- [x] Criterion 38's Rust test, with the latch shown failing when removed; the existing machine-link tests pass.
- [x] The full Rust suite, `cargo fmt --check` and clippy pass with no new warnings.

### 19 · fix(sync): a setup interrupted by a restart keeps its Turso consent's details

Authoritative: [[efforts/851-the-way-out-the-password-fields-and-the-organizations-name/spec]] (requirement 39, criterion 39; requirement 14). *From review round two, decided by the human 2026-10-06.*

The machine's record writes the pending consent's Turso organization under a key of its own, apart from the top-level `tursoOrganization` that mirrors the selected organization's for older builds, and reads it back at load; a restart between a consent and its create finds it again.

Traces requirement 39 and criterion 39.

- [x] `remote-sync.json` carries the pending Turso organization under its own key (never `organizations`), written whenever it is set and cleared when a create or connect takes it; the top-level `tursoOrganization` still mirrors the selected organization's for older builds.
- [x] Criterion 39's Rust test: consent granted while another organization with its own Turso organization is selected, the record reloaded, the pending one found and the selected one unchanged; the existing record, consent-move and end-to-end update tests pass.
- [x] The full Rust suite, `cargo fmt --check` and clippy pass with no new warnings.

### 20 · fix(organization): the owner's connect to an existing organization keeps what they typed

Authoritative: [[efforts/851-the-way-out-the-password-fields-and-the-organizations-name/spec]] (requirement 40, criterion 40). *Added by the human 2026-10-06; the same cause ticket 12 found, on the step beside it.*

A refused connect on the walk's existing step leaves the username and the password in their fields, with the refusal beside them, as `first-run.svelte` already says it does.

Traces requirement 40 and criterion 40.

- [x] **First, a failing test** of the first run through the real connect path (the `applyAction` the test owns, as ticket 12's), refusing the connect and asserting both fields keep what was typed.
- [x] The `setup-existing` form stops resetting after a caught refusal; the same test passes and shows the refusal.
- [x] `pnpm test` and `pnpm check` pass; a changeset.

# Out of scope

- **Several organizations open at once.** One is open; the others wait on disk.
- **Replicating organizations that are not open**, in the background or otherwise.
- **Switching while signed in.** The switcher lives on the wall; a signed-in person signs out to
  reach it, and nothing in the rail or the account menu switches organizations.
- **The organization's mark in the switcher.** The mark is sealed and cannot be read before
  sign-in; the tile is drawn from the name.
- **Leaving an organization's membership.** Remove forgets the organization on this machine; it
  does not take the person off the member list.
- **One Turso group holding several organizations.** Unchanged.
- **A reveal that stays on.** The eye shows only while held; no toggle and no preference.
- **Password strength, password manager integration, or a reset flow.**
- **Locking a member who is already unlocked by hand**, other than by a password reset.
- **A read-only credential for a locked member.** The lock is held by Rust and the procedures, as
  every record flag is today; see *Risks*.
- **Renaming the Turso group or databases, renaming for anybody but the owner, rewriting links
  already handed out, or changing the mark or the organization's id.**

# Decisions

## Risks

- **A rolled-back build finds no Turso consent for an owner.** The consent moves from the keyring
  account `owner` to `org:<id>` (requirement 14), and a build from before this effort reads only
  `owner`, so after a rollback the owner reconnects Turso once; nothing in the organization is
  lost. *Accepted by the human on 2026-10-06, from review round one.*
- **A modified client can write records while locked.** Record writes are refused by the
  frontend's procedures, as every record flag is today; a member running a changed build with the
  grant they hold could still write. Closing that needs a read-only credential while locked, which
  only the owner can mint, and is left out (*Out of Scope*). Organization acts are refused in
  Rust, and other machines verify the signed lock, so nobody can unlock themselves.
- **A manager's link carries a credential that outlives the link.** Turso has no per-token
  revocation; rotating invalidates every token for the database ([[references/turso]], under
  revocation). A manager's machine holds no Turso consent and cannot mint, so a manager's link
  seals the manager's own grant, which lives up to four weeks from its mint whatever the link's
  lifetime. Whoever holds both that link and its code could read the grant out by hand and reach
  the organization database until the grant lapses, though the application refuses the link
  itself once spent or lapsed (requirements 10 and 11). An owner's link does not carry this risk:
  its credential is minted to die with the link.
- **Remove deleting another organization's data.** Today's forget sweeps every replica file and the
  one consent token. Criterion 5 checks the other organization byte for byte for this reason.
- **The update stranding an existing install.** Moving the record from one organization to many,
  and the consent token to a per-organization key, touches every machine in the field. Criterion 16
  starts from a real current-release machine.
- **A workspace replica file named by workspace id alone** could collide between organizations only
  if two organizations shared a workspace id; ids are generated, so this is held as unlikely, and
  the plan says whether replica entries carry the organization.
- **Organizations set up before the name was signed** have an unsigned name; criterion 29 checks
  that they still open.
- **The eye adds a tab stop** between the password and the submit button; Enter still submits.
- **The window losing focus while the eye is held** could leave a field shown if `blur` is not
  handled; criterion 19 tests it.
- **Two machines naming an organization differently** until the stale one opens it and syncs;
  requirement 26 accepts this.

## Architecture

Four strands over one spec ([[efforts/851-the-way-out-the-password-fields-and-the-organizations-name/spec]]):
several organizations on one machine, links that are spent and lapse, the password fields, and
the organization's signed name. Paths are relative to `apps/desktop/` unless written in full.

Four choices were put to the human on 2026-10-05. They answered the switcher's anatomy directly
(the chosen organization shown, a hover, a click opening a dropdown with an x on each row and
"add +" last; written into requirement 3) and left the other three to be decided "for usability
and security"; each is recorded below with what lost.

### The machine's record holds a list, and still writes the old key

`RemoteSyncStore` (`tauri/src/machine/record.rs`) gains:

- `held_organizations: Vec<HeldOrganization>`, serialized as **`heldOrganizations`**. Never
  `organizations`: `upgrade/shape.rs` reads that key as the pre-2026-09-13 shape and forgets the
  machine, and so does every older build.
- `selected_organization: Option<String>`, serialized as `selectedOrganization`: the organization
  the wall opens on, the one last signed in to (requirement 2).
- **`organization` stays, written as a copy of the selected entry on every commit**, and is
  read only by the conversion below. *Chosen for the human, who did not answer this question:
  the updater has a way back to the previous release (`tauri/src/startup/mod.rs`, "the route back
  after a failure"), and a rolled-back build that finds `organization` keeps working on the chosen
  organization. List-only lost because a rollback would land the person on the welcome with their
  data unreachable.* An older build drops the unknown `heldOrganizations` at its next commit, so
  after a rollback the other organizations' entries are gone from the record while their files
  stay on disk; that is the accepted cost of a rollback, and adding them again takes a link.

`HeldOrganization` gains, each `serde(default)`:

- `turso_organization: Option<TursoOrganization>`, moved down from the top level, so each
  organization knows its own Turso organization and group (requirement 14). The top-level field
  stays readable for the conversion and is no longer written.
- `workspace_id: Option<String>`: the workspace this organization last had open, so a switch
  back opens it again.
- `name_signed: bool`: the latch for the signed name (below).

`LocalReplica` gains `organization_id: String` (`serde(default)`), so removing one organization
finds exactly its workspace replicas (requirement 5). The alternative, deriving them from the
organization replica's workspace table, misses deleted workspaces and every workspace when that
replica is damaged; it is used only as a second source when the field is empty.

**The conversion runs in `RemoteSyncStore::sanitize`**, at load, with no keyring: where
`held_organizations` is empty and `organization` is present, the one organization becomes the
list's only entry, `selected_organization` its id, the top-level `turso_organization` moves into
it, and every `LocalReplica` with an empty `organization_id` takes its id. `Persisted::load`
commits the cleaned record at once. The keyring half of the move (the Turso consent, below) runs
in the once-per-launch cell, which holds the credential store.

**The current `workspace` stays one top-level value and means the open organization's.** It is
set from the entry's `workspace_id` on every sign-in and switch, and `workspace::open`'s
`organization_standing` (`organization/workspace/open.rs`) refuses to judge a workspace whose
replica entry names another organization. Without that guard, signing in to B with A's
workspace current reads as `GrantEnded` and deletes A's `ws-<id>.db`. `last_reached_at` and the
two in-memory refusals are cleared on sign-out, switch and remove, since each describes the open
organization.

### Each organization keeps its own Turso consent

The consent token moves from the keyring account `owner` to **`org:<organization id>`** under the
same service, `rentable.turso-platform` (`tauri/src/turso/consent.rs`). `owner` stays as the
**pending slot**: a consent finishes before setup or connect-existing has an organization id, so
`store_platform_token` keeps writing `owner`, and `setup::finish`, `setup::connect` and
`setup_reconnect_authority` move it to `org:<id>` (read, set, read back, delete, as `result()`
already does) once the id is known. `platform_token`, `setup::authority`, `owner_platform`
(`organization/act.rs`) and `PlatformApi` take the organization id and read that account;
`consented_organization` stops caching a slug across organizations; `abandon_the_consent` and
`forget` delete only the account they own. The test pinning the account names
(`consent.rs`, `nothing_but_this_module_names_the_platform_token_service`) is widened.

**The existing `owner` entry moves at launch**, in the once-per-launch cell in `state_of`
(`organization/session/command.rs`, beside `forget_old_shape`), before `resume_remembered` and
before anything calls `owner_platform`: where `owner` holds a token and exactly one held
organization carries a `turso_organization` but no `org:<id>` entry, the token moves to it. A
lazy fallback in `owner_platform` lost because it leaves two names for one token for as long as
nobody happens to call it, and [[rules/credentials]] wants one home.

### One organization open; select, remove, resume

- **`session_select(organization_id)`** persists `selected_organization`. It is refused while a
  session is open (requirement 9). `session_sign_in` is unchanged and signs in to the selected
  entry, which `open_replica` already takes by reference.
- **`session_remove(organization_id)`** is the switcher's x, through **`forget_one(id)`**, the
  per-organization form of `organization/session/forget.rs`. Where the id is the open one it does
  today's first three steps (leave the registry, sign out, release the engine). For any id it
  deletes the remembered key for `id:member_id`, `org-<id>.db*` and the `ws-<wid>.db*` of that
  organization's replica entries (through `Database::remove_replica_files`, which handles the
  sidecars), the entry and its replica entries, and the `org:<id>` consent. If the removed entry
  was selected, the selection moves to the first remaining entry or to none, which is the
  welcome. A removed organization that is not open leaves its registry row to age out, as a
  disconnect from the wall already accepts. **The prefix-wide `sweep_replicas` is retired**;
  delete-organization, `forget_deleted_organization` and the old-shape check all call
  `forget_one` for the organization they concern. `session_disconnect` (the settings area's
  disconnect, signed in) is `forget_one` of the open organization.
- **Resume at launch tries the selected organization only**, keeping one open.
- **Sign-out, `held_here`, the heartbeat and ownership** key off `member.organization_id` and
  find their entry in the list. `signed_out_elsewhere` is cleared on select, and an organization
  that was signed out from elsewhere while not open learns it at its next sign-in through the
  epoch check that already runs there (requirement 9).
- **Adding**: the five `AnotherOrganizationHeld` refusals go. `connect::record`, `setup::finish`,
  `setup::connect`, `join::accept` and `machine::connect` insert an entry and select it.
  `RefusalReason::AnotherOrganizationHeld` is removed with its strings and the frontend's mapping
  (`error/tauri.ts`, `organization/setup/setup.ts`, `organization/setup/connect.ts`).
- **A link or a connect-existing for an organization already held** is answered before anything
  is opened: its entry is selected and nothing is admitted (requirement 13). This is what keeps a
  refused link from ever touching a held organization's `org-<id>.db`, which sits at the same
  path.

### Links are spent before anything is recorded, and lapse when their maker says

**`join::accept`** (`organization/invitation/join.rs`) is reordered so the invitation's standing
(lapsed, consumed, revoked) and the removed-member check run on the store reached with the link's
credential, read with the link's own pinned key (`JoinLink::verifying_key_bytes`), before
`connect::connect` records anything; and the record itself moves to after the vault opens, so a
wrong code or an altered link also records nothing. `machine::connect` already judges its row
first. **On any refusal for an organization not held, the replica the link pulled is deleted**
through `leave_no_replica`, moved out of `organization/setup/mod.rs` into a shared place both
commands and setup reach (the store dropped first, for Windows). *Chosen over opening every link
at a scratch path and renaming it into place: that adds a second open path to every link command
and a rename across Windows file locks, and the held-organization short-circuit above already
removes the only case where deleting could hurt.* The connect screen's "go to the sign-in" branch
for a consumed link is retired: a consumed link is refused with "ask the owner or a manager for a
new link" (requirement 10).

**The lifetime** is chosen by the maker in hours from the set {1..23, 24, 48, 72, 96, 120, 144,
168}, 72 by default (requirement 11). `make_link` (`organization/invitation/mod.rs`) takes
`lifetime_hours` and refuses any value outside the set with a new `RefusalReason::LinkLifetime`;
`link_expiry` becomes `min(now + lifetime, credential expiry)`, and `INVITATION_LIFETIME_MS`
retires.

**An owner's link carries a credential minted for it.** Where the maker's machine holds its
organization's consent (`owner_platform` answers), `make_link` mints a token for the organization
database with `expiration` equal to the lifetime and seals that in place of the maker's grant.
A manager's machine has no consent and seals its own grant, as today. *Chosen for the human, who
asked for the option that serves the person without compromising security: it makes every
owner's link dead on Turso when it lapses, costs one Platform API call per owner link, and needs
no network a link does not already need (the invitation row is pushed when it is made). Sealing
the grant everywhere lost because it leaves an owner's link reaching the database for up to four
weeks. A mint service the owner's machine runs for managers lost because it does not exist and
would put the owner's machine on the path of every invitation.* The Turso duration spelling for
hours is confirmed against [[references/turso]] before relying on `h`; where it is not accepted,
the lifetime is written in minutes (`180m`).

### The password fields: one block in the design package

**`packages/design/src/lib/block/password-input.svelte`**, a composite of
`primitive/input-group` reaching nothing past the design system, so it belongs in the package
([[rules/frontend]], *Components*). It always draws `InputGroup.Root`, an optional leading
`KeyRound` addon (`lead`, for the fields that carry one today), `InputGroup.Input` with
`type={held ? 'text' : 'password'}`, and an `inline-end` addon holding an `InputGroup.Button`
(`size="icon-xs"`, `type="button"`). `value` and `ref` are bindable; `class` goes to the Root (so
the bare fields pass `h-9` and the dialog fields `insetControl`); everything else goes to the
input, which is what keeps it working inside `Form.Control`, since this repository puts the
control directly as its child and formsnap hands it nothing. **Its accessible name comes in as a
`label` prop** from `$LL`, so the `DesignStrings` contract does not grow for one string.

The glyph is `eye-closed` at rest and `eye` while held (the human's "closed eye"), crossing with
the motion row of [[contexts/desktop/components]] and `motion-reduce:`. **No tooltip**: while held,
a tooltip would cover the field it is revealing, and the name is carried by `aria-label`.

The hold: `pointerdown` with `preventDefault` (the caret and the focus stay in the field), released
by `pointerup` and `pointercancel` on `window` and by the window's `blur`; Space `keydown`
(repeats ignored) and `keyup` on the button, and the button's `blur`. All eleven fields in the
spec's table move to it. The block is tested in the package; each surface's own test checks its
field (criterion 19).

### The owner's confirmation

`SetupField` and `SETUP_WALK` (`organization/setup/setup.ts`) gain `confirmation`, after
`password`, and the walk's `SetupSchema` (`organization/setup/component/walk.svelte`) a
`superRefine` putting the mismatch on `['confirmation']`, after the tenant form's precedent. The
label and the mismatch sentence are `organization.join.confirmLabel` and `organization.join.mismatch`,
which already say this. The refusal is the walk's own field error (requirement 17).

### The group field keeps the form

*Added 2026-10-05 for requirement 30, while the effort was being built.* The walk's test of the
group field rerenders the walk with `askGroup` and finds the values kept, yet the human sees them
cleared after a real refused create, so the cause lies on the path the test skips: the form's
own handling after `onUpdate` resolves (superforms resets a valid SPA form by default once the
submit handler returns, and `create` in `first-run.svelte` catches the refusal so the handler
returns normally), or the walk being torn down while `isCreating` holds. Ticket 12 pins it with a
failing test through the real path first ([[skills/implement/diagnosing]]), then fixes it where
the cause is; the form state stays in the walk.

### A new member starts locked

*Added 2026-10-05 for requirements 31 to 37, while the effort was being built.*

- **A new table, `member_lock`**, appended to `TABLES`/`SCHEMA` after `organization_name` and
  completed by `complete_schema` with no format change, as `machine_sign_out` was: one row per
  member, `member_id`, `locked`, `updated_at`, signer and signature. A field on `MemberAuthority`
  was ruled out: it changes the member row's preimage, which breaks every existing signature and
  needs a format bump.
- **`Authority::MemberLock { member_id, locked, updated_at }`** with its own domain constant.
  `covers`: the root, or a certificate holding `AssignRole` or `OverrideMember` that outranks the
  member and is not the member's own, after `WorkspaceOverrideAuthority`'s arm. Re-signed at
  handover with the other rows of certificates.
- **Reading it.** A member with a verifying row reads what it says; a member with a row that does
  not verify reads locked; a member with no row reads unlocked (the carried-over members, until
  the backfill below says otherwise). The verified answer rides `SessionFacts` (`locked`) and the
  roster's `MemberStanding` (`locked`).
- **Writing it.** `write_account` writes a locked row beside the member row; `unset_password`
  (the reset) writes a locked row; the new `member_unlock(member_id)` writes an unlocked row, and
  is refused for a member whose password is not yet set, for the actor's own id, and for an actor
  without the flags or the rank.
- **The backfill**, beside `repair_owner_row`: the first machine of a member who could sign the
  row and opens the organization writes a locked row for every member with no lock row whose
  password is not set and who has no consumed invitation, and pushes.
- **Enforcing it.** `acting_row` (or the `actor()` path every organization command goes through)
  refuses a locked actor every act but sign-in, sign-out, the password change and reads, with a
  new `RefusalReason::Locked`. On the frontend, `permissionsIn` masks a locked session's
  permissions to the view flags, so every `procedure.permitted` record write refuses and every
  control keyed on a flag is drawn dimmed with the locked reason ([[rules/interface]]); the wall-to-workspace screens show the locked sentence.
- **The card.** `organization/member/component/card.svelte` draws a `locked` outline badge beside
  the existing footer badges, and the unlock where `acts.ts` says the reader may (a new
  `canUnlock`), confirmed through the destructive-confirm pattern the directory already uses.

### The switcher

**`organization/component/switcher.svelte`**, an application component (it reads `$LL` and the
state), over `primitive/dropdown-menu`, which [[contexts/desktop/components]] gives to several
commands behind one control. The trigger is a plain outline `Button` sized as a row, carrying the
tile, the name in `<bdi>` and `ChevronsUpDown`, with the hover the human asked for. The tile is a
tinted square holding the name's first letter (`primitive/avatar` is for people). The content is
the workspace menu's anatomy (`workspace/component/menu.svelte`): a `RadioGroup` of the held
organizations with the check on the chosen one, each row carrying a trailing x (`aria-label`
"remove <name>", its click stopped so it never selects the row) that opens the remove confirm for
that row; then a separator and "add organization" with `Plus`. It scrolls past five rows as that
menu does.

**On the wall** it heads the `children` of `way-in-surface`, above the username. The wall's title
becomes "sign in" and its description goes, since the switcher now names the organization
(requirement 2, the name drawn once). **On the no-workspace screen** it replaces the name line.
Its acts from there sign out first where they change the organization (select, add) and not
where they do not (removing another organization), since switching happens signed out
(requirement 8).

**Removing** opens `DisconnectDialog` named for the row's organization. Its sentence keeps effort
824's wording; the clause about forgetting the Turso account is said only where that organization
holds this machine's consent, since it is false otherwise.

**Adding** goes to `THE_FIRST_RUN` or `THE_JOIN` as the welcome does. The selection lives in the
record, not in component state, so going back from either brings the wall up on it and a finished
add has already selected the new one. `startupScreen` (`startup/screen.ts`) lets the
no-workspace screen reach those two addresses. The wall's foot control drops both extras
(requirement 15); the `extras` prop of `way-in-preferences.svelte` goes with them, since nothing
else hands any in.

### The organization's signed name

**A new signed table, `organization_name`**: `(id TEXT PK = 'name', name_sealed BLOB, updated_at
INTEGER, certificate_id TEXT, signature BLOB)`, appended last to `TABLES`/`SCHEMA` in
`organization/store/mod.rs` and completed on pull by `complete_schema`, with no format change, as
effort 846 added its tables. A new `Authority::OrganizationName { name_sealed, updated_at }` with
its own domain, `covers` answering `certificate.is_root()` (the owner, with no flag), and
`needed_for` saying "the owner's certificate". It is re-signed in
`re_sign_rows_of_certificates_but`, so an ownership handover keeps it valid. *Chosen for the
human, who asked for the most secure option that stays easy to use. A signature column on
`organization` lost: no mechanism adds a column to a replica, it would likely need a format bump
that takes members on older builds off the organization, and an older build accepting ownership
rewrites that row with `INSERT OR REPLACE` and would wipe the column.*

**Reading**: `facts_of` (`organization/session/mod.rs`) takes the name from the signed row where
it verifies. Where there is no signed row and the machine's entry has `name_signed: false`, it
falls back to `organization.name_sealed`, which is what every organization shows today. **Once a
machine has read a signed name it sets `name_signed`, and never falls back again**: a missing or
forged row then shows the name it last held. *The latch is what keeps existing organizations
readable on day one without leaving the unsigned column forgeable forever. Showing only the held
name until the owner signs lost on usability: members of an organization whose owner rarely
signs in would see a name nobody can change.*

**The owner's machine signs the existing name** at its next sign-in, resume or heartbeat, beside
`repair_owner_row` (`organization/ownership/repair.rs`), where no signed row exists.

**The rename** is `organization_rename(name)`: the gate is the session's role alone, a flagless
`require_owner_alone` beside `require_owner` (`organization/workspace/mod.rs`), with a new
`Gate::OwnerAlone` in the command gate table (`organization/mod.rs`); the router procedure is
`procedure.member`, the documented case whose check is Rust's alone (`api/trpc.ts`). Rust trims,
refuses empty (`OrganizationNameMissing`) and over 120 characters (new
`OrganizationNameTooLong`, applied to setup as well, which checks only for empty today). It writes
the signed row **and** `organization.name_sealed` with the same sealed value, through
`write_organization` with `..organization`, so members on older builds see the rename too; then
pushes, updates the owner's held entry at once (as `rename_held_workspace` does) and returns the
whole `OrganizationState`.

**Other machines' held names** are refreshed in `state_of`, after `current_facts`, writing the
entry only where the verified name differs. The frontend rereads the state on every heartbeat and
after sign-in, so the wall and the switcher follow (requirements 25 and 26).

**In the organization tab** a new first card, before the standing, shows the organization's name
as a row; for the owner it carries an edit control opening a light `FormSurface` after
`workspace/component/rename-form.svelte` (trim, the walk's two sentences, an unchanged name closes
with no write).

## Interfaces

| Seam | Today | After |
| --- | --- | --- |
| `OrganizationState` (Rust `session/command.rs`, TS `organization/host.ts`) | `organization: HeldOrganization \| null` | `organizations: HeldOrganization[]`, `selected: string \| null`; `holdsTursoAuthority` is the selected organization's |
| `OrganizationHost` | `disconnect()` | `select(id)`, `remove(id)`, `disconnect()` (the open one), `rename(name)` |
| Commands | `session_disconnect` | `session_select`, `session_remove`, `organization_rename`; `session_disconnect` forgets the open organization |
| `make_link` / its command and router | no lifetime | `lifetimeHours`, validated in Rust |
| `admission.ts` | `organization === null` | `organizations.length === 0` |
| `startup/wall.ts` | `disconnect()` | `select(id)`, `remove(id)`, guarded by `isSigningIn` and `isCreating` |

Every fixture and test listed by the evidence that builds `organization: {...}` moves to the new
shape in the ticket that changes it; a derived `organization` kept for compatibility lost, since
it would be a second answer to "which organization" in the one state the shell reads.

## Technical Approach

Steps, in the order they land. *Cut on 2026-10-05 into eleven tickets under `tickets/`: step 5 became tickets 05 (the record) and 06 (the consent), and the steps after it moved up one. The tickets' `blocked-by` is the order from here on.*

1. **The password input block** and the eleven fields. Independent of everything else.
2. **The owner's confirmation** in the walk.
3. **Spent links refused before anything is recorded**, and the replica a refused link pulled
   deleted (for an organization not held). Lands before the multi-organization work because it is
   a fix on today's single-organization shape, and the held short-circuit (ticket 07) builds on it.
4. **The link's lifetime and the owner's minted credential**, with the making UI's choice and the
   handover's date and time.
5. **The record holds a list**: the conversion, the mirror, the replica's organization id, the
   per-organization Turso organization and consent with its launch move, and the workspace guard.
   **Its first step is the frozen fixture of a current-release machine** (criterion 16), written
   test-first, so the conversion is built against the real shape ([[skills/tdd]]).
6. **One organization open; select, remove, add**: `forget_one`, `session_select`,
   `session_remove`, the refusals turned into adds, the held short-circuit for links and
   connect-existing, resume of the selected only.
   *Amended 2026-10-05 by the human's ruling on requirement 13: a link for a held organization
   selects it, then is judged on that organization's own replica with no session open; only a
   reset link for one of its members is let through.*
7. **The state and the switcher**: the frontend shape, the wall and the no-workspace screen, the
   foot control, the startup routing.
8. **The signed name**: the table, the authority, the re-sign, the owner's backfill, the latch,
   the held-name refresh.
9. **The rename**: the command, the gate, the length check, the tab's card and form.
10. **Contexts, comments and the changeset**: [[contexts/desktop/remote-sync]] and
    [[contexts/desktop/organization]] say a machine holds several organizations and how each is
    kept; the code comments naming the old rule (`machine/record.rs`, `sign-in.svelte`,
    `setup/command.rs`, `invitation/machine.rs`) are corrected where their tickets touch them; one
    changeset per user-visible ticket rides with it ([[references/changesets]]).
11. **The group field keeps the form** (ticket 12, added 2026-10-05): built on the owner's
    confirmation, since both live in the walk's one form.
12. **The lock** (tickets 13 and 14, added 2026-10-05): the signed row, the backfill and Rust's
    refusal, built on the signed name since both append a table and an authority; then the badge,
    the unlock and the read-only session.

5 precedes 6 because every command in 6 reads the list; 6 precedes 7 because the switcher calls
its commands; 8 precedes 9 because the rename writes the signed row.

## Migration

- **The record**: converted in place at load (above). Nothing is forgotten; the test in
  criterion 16 starts from a frozen current-release record.
- **The keyring**: the Turso consent moves from `owner` to `org:<id>` at the first launch;
  remembered member keys are already keyed by organization and do not move.
- **The replicas**: no file is renamed or pulled again; replica entries gain their organization's
  id from the record.
- **The organization database**: one new table, created by `complete_schema` on every machine's
  next pull; no format change, so members on older builds keep opening the organization and keep
  reading `organization.name_sealed`, which the rename also writes.
- **Existing names** are signed by the owner's machine at its next sign-in; until then every
  machine shows today's name.

## Testing Strategy

| Criteria | Where |
| --- | --- |
| 1, 12, 13 | Rust: `invitation/join.rs`, `invitation/machine.rs`, `invitation/connect.rs`, `setup/command.rs`, `setup/connect.rs` tests over two held organizations; component test of the welcome |
| 2, 3, 4, 6, 7, 15 | component tests of the switcher (`organization/tests/`), `startup/tests/sign-in.svelte.test.ts`, a no-workspace test, `settings/tests/way-in-preferences.svelte.test.ts` |
| 5, 8, 9 | Rust: `session/forget.rs` (two organizations, byte-for-byte), `session/command.rs` (sign-out of one, heartbeat of the open one only), `session/replica.rs` (resume the selected) |
| 10, 11 | Rust: `invitation/join.rs` and `invitation/machine.rs` (second opening refused, record unchanged, no replica file; each lifetime; off-step refused; owner's sealed credential's expiry equals the link's); component tests of the link act |
| 14 | Rust: two organizations on two Turso accounts against the in-memory platform |
| 16 | Rust: a frozen current-release `remote-sync.json` with a keyring and data directory, through load, the launch cell and a resume |
| 17, 18 | `organization/setup/tests/walk.svelte.test.ts`; the existing join and change-password tests unchanged |
| 19, 20, 21 | the block's tests in `packages/design/src/lib/block/tests/`, with `fireEvent` pointer, key and window events (the repository has no user-event); one test per surface for its field |
| 22, 23 | `organization/tests/` component test of the tab; form and router tests |
| 24, 25, 26, 27, 28, 29 | Rust: the rename command's gate and refusals, two-replica refresh, old and new links, the forged unsigned row against the latch, an organization made before this change |

## Operational Considerations

- **Rollback**: a rolled-back build keeps the selected organization (the mirror) and drops the
  others' entries from the record at its next commit; their files stay on disk, and a link adds
  them back.
- **An owner's link needs Turso reachable** to mint; offline, making it is refused with the
  network sentence the link act already says, rather than falling back to sealing the grant.
- **The owner must sign in once** on the new build for the name to be signed; until then nothing
  changes for anybody.

## Technical Risks

- **The launch move of the consent runs before anything uses it**, or an owner-only act on the
  first launch would find no token. The cell's order (old shape, consent move, resume) is tested.
- **Turso's `h` duration** may not be accepted; ticket 04 checks it against the reference and uses
  minutes where it is not.
- **Fixture churn**: about thirty test files build the old state shape. Ticket 08 moves them in
  one pass; a missed one fails typecheck rather than passing silently.
- **Two stores over one file**: the held short-circuit must run before `reached` opens a store, or
  an accept for the open organization opens a second store over its live replica.

## Constraints and notes of each ticket

### 01 · feat(desktop): every password field shows its contents while an eye is held

**Constraints.**

- A block, not a primitive ([[rules/frontend]], *Components*); no tooltip on the eye (plan).
- The words come in through `label` from the app; the `DesignStrings` contract does not grow.
- Icons from `@lucide/svelte/icons/eye` and `@lucide/svelte/icons/eye-closed`; the swap follows the motion row of [[contexts/desktop/components]] with `motion-reduce:`.
- Tests use `fireEvent`; the repository has no user-event.

**Notes.** The walk's confirmation field (ticket 02) is drawn with this block too, so 02 is built on this one.

### 02 · feat(organization): the owner types the first password twice

**Constraints.**

- The confirmation is never sent past the form; `onUpdate` passes the password alone, as today.

### 03 · fix(organization): a spent link is refused before anything is recorded

**Constraints.**

- While a machine holds an organization, a link for that same organization must never delete its replica: until ticket 07 lands the short-circuit, the cleanup runs only where the machine holds no organization or another one ([[rules/data]]).
- [[rules/credentials]]: nothing about the refused link's credential is kept.

### 04 · feat(organization): the maker of a link chooses how long it lasts

**Constraints.**

- Minting goes through the Platform API only from the owner's machine; never rotate anything ([[references/turso]]).
- Until ticket 06 makes the consent per organization, `owner_platform` is today's single one; 06 re-keys it without changing this ticket's behaviour.

### 05 · refactor(sync): the machine's record holds a list of organizations

**Constraints.**

- [[rules/migrations]] and [[contexts/repository]], *Constraints*: the application has users; nothing is reset to land this.
- No command signature changes here; ticket 07 adds select and remove.
- [[skills/tdd]] for the fixture.

### 06 · refactor(turso): each organization keeps its own Turso consent

**Constraints.**

- [[rules/credentials]]: the token is never printed or logged; the old account stays readable until moved.
- Ticket 04's minting keeps working through the move.

### 07 · feat(organization): a machine holds several organizations, one open at a time

**Constraints.**

- The held short-circuit runs before `reached` opens a store, so no second store opens over a live replica.
- This ticket changes the commands; the frontend state shape moves in ticket 08, so `OrganizationState` here may carry both the list and today's `organization` until 08 removes the latter.

### 08 · feat(desktop): the wall switches between organizations

**Constraints.**

- Choose the dropdown and the tile per [[contexts/desktop/components]]; follow Apple's HIG first, then [[rules/interface]].
- The selection lives in the record (ticket 07), not in component state.
- Correct the code comments naming one organization per machine in the files this touches.

### 09 · feat(organization): the organization's name is signed by the owner

**Constraints.**

- [[rules/migrations]]: no format bump; members on older builds keep opening the organization.
- The mark is the precedent for writing and reading a signed row; follow it.

### 10 · feat(organization): the owner renames the organization

**Constraints.**

- No `renameOrganization` flag (spec, *Constraints*).
- The card uses the settings group and row blocks the tab already uses.

### 11 · docs(desktop): the contexts say a machine holds several organizations

**Constraints.**

- `.aep/` prose; the changesets rode with their tickets.

### 12 · fix(organization): asking for the Turso group keeps what the owner typed

**Constraints.**

- [[skills/implement/diagnosing]]: build the failing signal before the theory.
- The form state stays in the walk; no copy of the values in the route.

### 13 · feat(organization): a new member starts locked until an owner or a manager unlocks them

**Constraints.**

- [[rules/migrations]]: no format bump; members on older builds keep opening the organization (they ignore the table).
- The override and the mark are the precedents for a signed row about another member; follow them.
- Record writes are not refused here; ticket 14 masks the session's permissions.

### 14 · feat(desktop): a locked member views only, wears a badge, and is unlocked from their card

**Constraints.**

- Choose components per [[contexts/desktop/components]]; follow Apple's HIG first, then [[rules/interface]].
- No new flag; the lock is its own fact, not a role.
