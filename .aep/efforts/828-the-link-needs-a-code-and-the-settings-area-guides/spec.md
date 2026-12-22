---
status: implemented
title: Links with a code, and settings guides
---

# Outcome

**A link alone opens nothing, and the settings area reads as the one place accounts,
workspaces and your own way in are kept.**

Whoever finds a link, of any kind, weeks later, reads nothing with it: what it carries is
sealed under a code somebody read out, and the credential inside it lapses on its own. A
member connects their own next machine without asking anybody, and an owner whose every
machine is gone connects again with their Turso account and their password. The members and workspaces
sections say what they are for and show every act; the you section states facts and offers
its writes on the form surface; the rail's workspace menu is the workspace and the switch,
and its account menu reads as one.

## Scope

- **What a link carries**, in Rust: the sealed credential, the second-machine link, and what
  the organization's own link is for now.
- **The connect screen and the wall**: the code asked on every link, and where a
  second-machine link lands.
- **The settings area**: the members section, the workspaces section, and the you section,
  reshaped; the second-machine act added to you; the organization link's sentence in sync.
- **The rail's two menus**: the workspace menu narrowed, the account menu's rows cased.
- **The way in, on a machine holding nothing** (*added 2026-09-15 at the human's word, mid-run*):
  the first screen's two ways worded as the account or the link and its code; the first-run walk
  connecting to an organization the group already holds; a registry of connected machines in the
  organization database; the organization's own link retired; the connect screen as one form of
  link and code; and the owner deleting the organization from the settings area.
- **The directories** (*added 2026-09-16 at the human's word, mid-run, on seeing the members
  section*): the members and workspaces sections as directories of record cards; an account
  made before any link; one link act that admits a machine to an account; ownership transferred
  by the owner.
- The English and Arabic strings all of the above read, the tests that hold the shape, and
  the changeset.
- [[contexts/desktop/organization]], [[rules/credentials]] and effort 826's spec, corrected
  where this changes what they say.

## Requirements

*The link* (*decided 2026-09-15 with the human, two picker rounds*)

1. **A link carries no legible credential.** The organization database credential a link
   carries is sealed under the link's own secret and a six-character code together, the way
   the invited vault's password is sealed today (826, requirement 23), and it rides in the
   link's text because nothing reads a row before the credential is out. Opening any link,
   invitation, reset or second-machine, asks for the code before the organization is reached;
   a wrong code, a lapsed code or no code reaches nothing, and the refusal names which. The
   code is a key half and never a check: a modified client holding the link is no better off
   than an honest one. *Chosen over a code the client checks, which is a speed bump and not a
   lock, and over leaving the link as it is with the risk recorded.* **One code per link,
   living as long as the link.** *Corrected 2026-09-15 at the plan: the seal has to ride in the
   link's own text, since nothing reads a row before the credential is out, so a fresh code
   would be a fresh link text to re-send. The human chose one code for the link's life over
   ninety seconds with a fresh code being a fresh link. The clock never bounded an attacker; the
   derivation does, as 826's requirement 23 said. 826's ninety-second code and its fresh-code
   control are superseded.*
2. **The credential inside a link lapses on its own.** What a link seals is a credential that
   expires: for an invitation and a reset, the issuer's own grant on the organization
   database, which is minted for four weeks and renewed on the owner's machine; for a
   second-machine link, the member's own. A link whose code was guessed is dead within four
   weeks regardless. *The code bounds a leaked link to thirty-two to the sixth guesses at
   Argon2id, the bound the invitation already accepts; the lapse is what makes the bound
   finite in time.*
3. **A member connects their own next machine.** From the you section a signed-in member
   makes a link and a code for another machine. Opening the link on a machine holding no
   organization, with the code, connects the machine and lands on the wall, where the same
   username and password sign them in; the password does not change. The link admits one
   machine, once, and lapses after seven days like an invitation, or sooner where the
   credential it carries lapses first; the code is the link's own and lives as long as it,
   and a person who lost the pair makes another from the same place. Nobody but the member
   makes one: an administrator who needs to get a member back in issues a reset, which already
   exists. *Chosen over a holder of `resetPassword` making it from the member's row, which
   makes a person setting up a laptop call somebody, and over both.* *Superseded 2026-09-16 by
   requirement 20: a link is made by the owner or an administrator from the account's card, for
   an account with no machine signed in; the member's own act in the you section goes. The
   second-machine link of ticket 04 is the shape requirement 20 reuses.*
4. **The organization's own link is handed to nobody.** It stays in the sync section for the
   owner alone, named as the copy that recovers the organization when every machine is gone,
   with a sentence saying so and saying that a member connects another machine from their
   own you section. The connect screen still accepts it, without a code, because when every
   machine is gone nobody can make one. What it is still worth to whoever finds it is said
   beside it and recorded under Risks.
5. **What a link is worth is stated once.** [[rules/credentials]] and
   [[contexts/desktop/organization]] say what each kind of link carries, what stands between
   a found link and the directory, and that the organization's own link is the one credential
   that never lapses. 826's requirements 10 and 23 and its *Link* entry are corrected rather
   than contradicted.

*The settings area*

6. **The members section says what it is for, and every act is visible.** Under its legend
   one sentence says who is listed and that the owner and administrators make and change
   accounts here. The invite control leads the section rather than trailing the list. Every
   act on a person is reachable from a control a reader can see without hovering, and the
   acts read in four groups: what the person is called (rename); what they may do (role and
   permissions, workspaces and access); their way in (new link and sign out everywhere, and
   on a pending row copy link, fresh code and revoke); and leaving (remove, and for the owner
   lock out). The acts themselves, and what each is gated on, are unchanged from 826's
   requirement 15. The shape that does this is judged on the real organization, not on mock
   rows. *Superseded 2026-09-16 by requirement 19: the section is a directory of record cards,
   not a list of rows; ticket 07's rows were built and never looked at.*
7. **The workspaces section says what it is for, and every act is visible.** One sentence
   under the legend; new workspace leads the section for the owner holding the authority,
   and the refusal sentence stands in its place for an owner whose machine lost it; a row
   still says the name, whether it is the open one, the access this reader holds and how many
   people hold it; rename, members and delete are reachable without hovering. Export and
   import stay beneath, under the legend naming the open workspace. Otherwise 826's
   requirement 16 holds. *Superseded 2026-09-16 by requirement 21: a directory of cards.*
8. **The you section states facts and offers its writes on the form surface.** The identity
   block stays. The password is a row saying what it is, with a change-password control that
   opens the shared form surface carrying the current form's three fields and its floor
   sentence; nothing about the password is drawn until the person asks to change it. The
   other-machines act stays as it is. The second-machine act of requirement 3 joins them,
   under its own heading, and the link and code it produces are shown the way an invitation's
   are: the link with one copy control, the code large and with none, and the date the pair
   lapses. *Corrected 2026-09-16 by requirement 20: the second-machine act leaves the you
   section; the identity block, the password row and the other-machines act stay.*

*The rail*

9. **The workspace menu is the workspace and the switch.** It keeps its header, the list of
   workspaces the member holds with the open one marked, and one row to the workspaces
   section. Invite and new workspace leave it, with their refusal sentences; both remain in
   the settings area, in the sections they belong to. 826's requirement 17 is corrected.
10. **The two rail menus' rows take one casing.** Sign in and sign out are drawn with the
    treatment the settings row already takes. The strings stay lowercase in both locales;
    the treatment is the row's.

*Everything in scope*

11. **Links made before this effort are refused as links, and nothing migrates.** Nothing is
    published, so a link in the old shape is refused with the sentence a link that is not one
    already gets, and a pending invitation at upgrade is reissued.
12. **Both locales, and the tests that hold the shape.** Every section and menu this effort
    reshapes has a component test asserting what it renders and what each act is gated on;
    the Rust tests cover the sealed credential on every kind of link, the code refused by
    name, the second-machine link's single use and lapse, and that the organization link
    still connects without one; the Arabic strings are written, not copied. A changeset
    describes the user-visible change. *Corrected 2026-09-15 by requirement 16: no organization
    link connects any more, and the Rust test for it goes with it.*

*The way in, on a machine holding nothing* (*decided 2026-09-15 with the human, mid-implement,
in three rounds: the fix rides in this effort rather than a follow-on; the walk connects to an
organization the group already holds, gated on a registry of connected machines; the
organization's own link retires; the owner can delete the organization*)

13. **The first screen offers two ways in, and says what each needs.** A machine holding no
    organization offers the Turso account and the link with its code, worded as what the person
    holds: the account is for whoever owns the organization, made or already there; the link and
    the code are what an administrator or a member handed over. Nothing on that screen names a
    group, a database or a consent. The wall's disclosure for a machine already holding an
    organization is unchanged (826, requirement 11).
14. **The Turso account connects to the organization the group already holds.** After the
    consent, a group holding nothing runs the walk as today and creates. A group already holding
    an organization is said to hold one, in one sentence, and the walk asks for the owner's
    username and password and connects this machine to it, signed in, instead of refusing. Only
    the owner can: the owner's password is what re-derives the organization's key, so an
    administrator's or a member's password is refused by name and the machine is left holding
    nothing. **The way is open if and only if no owner's or administrator's machine is
    connected** (requirement 15 says what connected means): while one is, the walk refuses with a
    sentence saying that machine can hand out a link, and the consent is let go as today. One
    organization to a group still holds (826, requirement 21): the walk never creates in a group
    that holds one. *Chosen over a follow-on effort, and over a password-only way in, which can
    reach no database; the consent is what the owner holds outside any machine.* *Corrected
    2026-09-20 on the human's look at the closed build: the register gates nothing here. The
    owner is admitted whether or not another machine is in use, because the owner is handed no
    link and an account is held on as many machines as its holder signs in on (requirement 20);
    the sentence that pointed at a link the other machine could make went with the gate.*
15. **Every connected machine is registered in the organization, with whom it belongs to.** The
    organization database records each machine that holds it: the machine, the member signed in
    on it where one is, and when it was last seen. A machine registers when it connects, names
    its member at sign-in, drops the member at sign-out, refreshes itself on every launch, and
    leaves the registry on disconnect. **A machine counts as connected while it was seen within
    the last seven days**, so a machine that died without disconnecting stops standing in the
    owner's way after a week. The rows are unsigned, like the session epoch and the machine link,
    and the registry gates requirement 14 alone; nothing else reads it. *Corrected 2026-09-16:
    the members directory reads it too, for the standing line and the link act's gate
    (requirements 19 and 20); nothing lists machines and nothing acts on one.* *Corrected
    2026-09-20: the register gates nothing at all. It feeds the standing line on a card
    (requirement 19) and is read for nothing else; no way in and no link is refused on it.*
16. **The organization's own link retires.** With requirement 14 the copy that recovered the
    organization is the owner's account, so the organization link, the one credential that
    never lapses, is no longer minted, stored, shown or accepted. The sync section's link block
    goes; every link the application makes is an invitation, a reset or a second-machine link,
    each sealed under its code (requirement 1). Requirement 4 is superseded, and 826's
    requirement 10 and the *Link* entries are corrected again. *Chosen by the human over keeping
    it beside recovery.*
17. **The link way is one form: the link and its code together.** The connect screen asks for
    the link and the six-character code on one form, since every link now needs one. On
    continuing, an invitation link asks the person to choose their password and then joins; a
    second-machine link connects at once and lands at the wall. An unreadable link and a wrong
    code are each refused on their own field; a lapsed, opened, revoked or replaced link is
    refused by name as requirement 1 has it.
18. **The owner deletes the organization from the settings area.** Under the sync section's
    authority block, beside forgetting the account, the owner can delete the organization: a
    confirmation on the form surface names what goes (every workspace's records and every
    member's way in) and takes the owner's password; then every workspace database and the
    organization database are deleted on the owner's Turso account, this machine forgets the
    organization, and every other machine, finding the organization gone at its next launch,
    forgets it too and lands on the first screen. Nobody but the owner sees the control.

*The directories* (*decided 2026-09-16 with the human, mid-implement, on seeing the members
section of ticket 07 in the running build; two picker rounds and one elaboration*)

19. **The members section is a directory of accounts.** For the owner and administrators
    alone, as today; a member meets no members section. Each account is a record card, the
    way domain records are shown, naming the username, the role, the workspaces held and the
    account's standing: password not yet set, no machine signed in, or a machine signed in
    (requirement 15's register). The card's own menu carries the acts: edit (rename, role and
    permissions, workspaces and access), make a link (requirement 20), reset the password, sign
    out everywhere, remove; each gated as 826's requirement 15 gates it, in plain words. **The
    owner's account is removed by nobody and edited by nobody**, and nobody edits their own
    role, permissions or workspaces: the owner's card offers the transfer (requirement 22) and
    nothing else, and a reader's own card offers nothing. **An account is made from a tray
    above the cards**, the shape the contracts view has, by the owner or an administrator
    holding `inviteMember`: username, role, permissions and workspaces, on the form surface; it
    holds no password until its first link is opened. *Chosen by the human over the row list
    with one control per row, which was built as ticket 07 and never looked at. Corrected
    2026-09-16 on the human's look at the first build: the primary sat at the foot and the
    owner's own card offered their workspaces; both wrong.*
20. **A link is the one way a machine joins an account, and it is what an invitation is.** The
    owner or an administrator makes it from the account's card: a link and a six-character
    code, shown the way ticket 06's handover block shows them, offered while the account's
    password is not yet set or no machine is signed in on the account, and absent otherwise,
    with the card saying which. Opened with the code on a machine holding nothing: an account
    whose password is not yet set is asked to choose one and is signed in; an account with a
    password lands at the wall. A link admits one machine once and lapses after seven days or
    when the credential inside it does. Resetting the password, an act on the card for a holder
    of `resetPassword`, unsets it, so the next link asks for a new one; it is what a reset is.
    A member who wants another machine signs out of the one they have and is given a link. The
    you section keeps its identity block, its password row and its sign-out-everywhere act and
    no link act. *In the human's words: create the account, then click invite link if they have
    zero machines logged in or the account is new, give them the link and the code, and on the
    onboarding they are presented with the set-password form the first time.* *Corrected
    2026-09-20 on the human's look at the closed build: an account is held on as many machines
    as its holder is given links for, and the human ruled out one machine per account. A link is
    offered for an account with a password whether or not a machine is signed in on it, and the
    card says the standing as a fact rather than as the reason no link is offered; nobody signs
    out of one machine to be given another. Nothing else moves: one link admits one machine
    once.*
21. **The workspaces section is a directory of workspaces.** Record cards the same way: the
    name, one quiet mark on the open one, and how many people hold it; *corrected 2026-09-16 on
    the human's look: this reader's access left the card, since the members surface behind the
    card's menu is where who holds what is seen, and the open one is marked once rather than
    badged;* the card's menu carries rename, members and delete, gated as 826's requirement 16 gates
    them, in plain words; new workspace in a tray above the cards, as the contracts view has
    it, for the owner holding the authority, with the authority refusal standing in its place
    for an owner who lost it; export and import beneath, under the legend naming the open
    workspace. *Corrected 2026-09-16 with requirement 19: the tray, not the foot.*
22. **Ownership is handed over in two acts, and the new owner's password becomes the key.**
    *Reopened 2026-09-16 at the review: the first shape sealed the founder's key into the new
    owner's row and left it there as the anchor of their way back, which is a value read out of
    the database it judges; the human chose to redesign rather than record the limit.* The owner
    offers ownership from the account's card, with their own password, to an account whose
    password is set; an unset account is refused by name, and the owner can withdraw the offer
    from the same card. The offered member accepts from their you section, on a machine they are
    signed in on, with their password: the organization key becomes the one their own vault
    derives, the way the founder's did; every certificate is re-issued and every row the old
    owner signed is re-signed under it; a succession record, signed by the old key over the new,
    lets every other machine check the change against the key it already holds and pin the new
    one; the roles swap, the old owner becoming an administrator. The way back with the account
    (requirement 14) is then the same for a founder and for a transferee, their password and
    nothing read from the database, and the old owner is refused as an administrator. **The
    Turso authority follows the account that consented, not the ownership**: until the new owner
    reconnects the authority from the sync section, with a Turso account that holds the group,
    the acts that mint run on the founder's machine or not at all, and the sync section says so.

*A member's role, permissions and workspaces* (*decided 2026-09-16 with the human, at review
round one, as a sidenote: "we need to redesign the ui around permissions setting and roles"; two
picker rounds over
[[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/evidence/research/how-products-present-roles-and-permissions]]*)

23. **A member's role, what they may also do, and their workspaces are one surface, and every
    role and act is described in a sentence.** Opening a member's card, or edit on its menu,
    opens one sheet of three sections. *Role*: a chooser of the three roles, each with one
    sentence about who it is for, the administrator's saying the Turso account stays the
    owner's. *Also allowed*: for a member only, since an administrator holds every act, an
    additive list of the acts they were widened by, each a plain sentence about what the person
    will be able to do, grouped by people and by workspaces, added one at a time from a chooser
    and removed from the list; no toggle wall. *Workspaces*: one row per workspace with a
    named access level and its sentence. What each role may do is a read-only table opened
    from the members tray, never edited there. The acts, the roles, the widening rules and who
    may change what are 826's requirement 6 unchanged; the owner's card and a reader's own card
    still offer no edit. The menu's change-role and workspaces entries leave, edit taking their
    place. *Chosen over the role inline on the card with two acts on the menu, and over dropping
    the per-act surface, which the permission package's own reasoning refuses. The roles stay
    three: the human chose to describe them rather than change them.*

*The settings area's sections* (*decided 2026-09-16 with the human, at review round one, as a
sidenote: "the settings tabs structure is not that good; some needs to be merged into single tab
and named"; one picker round*)

24. **The settings area has four sections, named for what they hold.** *General*: what the
    general section holds today, updates and diagnostics. *Account*: what the you section holds
    today. *Organization*: the members directory, the Turso account (the authority block with
    forgetting it and reconnecting it) and deleting the organization. *Workspaces*: the
    workspaces directory with export and import beneath. Nothing a section held is lost and
    nothing moves between the four beyond this list; every address that named a retired section
    (`?section=you`, `members`, `sync`, `updates`, `diagnostics`) opens the section that
    now holds it, and every link into the area, the rail's row to workspaces among them, names
    the new one. The gates stay: a member meets no organization section beyond what they met
    before (the members directory is the owner's and administrators'; the account block is the
    owner's), so the organization section draws for a member what the sync section drew for
    them. *Chosen over seven sections, which put related things apart and named two of them
    for a mechanism rather than for what a person is looking for.*

*The sync block* (*decided 2026-09-16 with the human, on their look at the four sections:
"the sync section feels odd synced (sync) redesign this section"; one picker round*)

25. **The sync block states a fact about the organization and this machine, in a sentence.**
    At the top of the organization section, one block says where this machine stands with the
    organization on Turso: up to date, with when it last reached Turso ("up to date, checked
    two minutes ago"); or reached Turso once and not since, with that moment; or one of the
    standings that need something, said as what needs doing (the Turso account needs attention,
    this machine's access needs attention, this machine needs reconnecting), each with the
    sentence and the control that already exist for it. One quiet control asks Turso at once;
    no badge and no status word standing alone. *Corrected 2026-09-17 on the human's look: the
    control is named "sync", so the word lives on the control and nowhere else on the block;
    this said "check now" and the word nowhere.* The moment of the last replication that went through is recorded on this
    machine so the block can say it. The block speaks of the organization, not of a workspace.
    *Chosen over moving it under general as a fact about this machine, and over leaving it for
    the next effort.*

# Context

**The organization link reads the directory forever, and the settings area does not say
what it is for.**

Effort 826 rethought the organization and the way in, and on 2026-09-15 the human walked
the merged build and found six things. Five are about how the settings area and the rail
present what 826 built; one is about what a link is worth to whoever finds it.

- **Every link reads the organization database, and the organization's own link reads it
  forever.** A `rentable://join/` link carries a read-only credential over the organization
  database in the clear, whichever kind of link it is, and the organization's own link is
  minted with no expiry ([[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/evidence/research/what-a-link-exposes-and-what-a-code-can-bound]]).
  That link is what every member is handed to connect a second machine (826, requirement
  10), so it is in every chat history the organization has. Whoever finds one pulls a
  replica of every sealed vault and guesses passwords offline for as long as they like; the
  password floor is the only bound. The invitation code 826 added guards the invited vault's
  first opening and does not touch the credential in the same link.
- **The members section is a list of names with its acts hidden.** Every act on a person is
  a glyph drawn on hover, up to eight on one row, and the section carries no sentence saying
  what it is for. The owner could not tell that this is where accounts are made and changed,
  which is the one thing the section exists to be.
- **The workspaces section has the same shape**, and the same problem.
- **The password is a form drawn on every visit.** The you section draws three empty
  password fields under a heading, whether or not the person came to change anything, and a
  write drawn inline is off the rule that every write takes the shared form surface
  ([[rules/interface]], *Form surface*).
- **The workspace menu carries two acts that are not the workspace's.** Invite and new
  workspace sit inside the switcher, refused with a sentence for most readers, and both live
  in the settings area already, where the sections they belong to are.
- **Two rows in the account menu are lowercase where the row beside them is capitalized.**
  Sign in and sign out do not take the treatment the settings row takes.
- **An organization whose every machine is gone cannot be reached again.** *Found 2026-09-15
  by the human, mid-implement, on their own organization.* The only way onto a machine holding
  nothing is a link, and the organization's own link, the copy meant to recover it, lives inside
  the application: once no owner's or administrator's machine holds the organization, nobody can
  produce a link, and the first run refuses the owner's own Turso account because the group
  already holds an organization (826, requirement 21). The owner is locked out of what they own
  ([[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/evidence/research/what-a-consent-alone-can-recover]]).

## Assumptions

- Nothing is published, so a link in the previous shape has no holder to migrate
  (requirement 11); 826's requirement 19 assumed the same.
- The Argon2id cost the invited vault is sealed at makes thirty-two to the sixth guesses
  slow enough; 826 accepted the figure and nothing here re-argues it.
- "Capitalize" means the CSS treatment the settings row already carries, not a change to the
  strings.

# Constraints

- **The password and the keys never cross the IPC boundary** ([[rules/credentials]], *Client
  boundary*). The code is typed on one side and the unsealing happens in Rust; what crosses
  is the link's text, the code and facts.
- **A code is a key half, never a check.** 826's requirement 23 argued why once, and a
  second code that merely gates a screen would put a lock on the door and leave the wall
  down.
- **Only the owner's machine mints.** A member's link carries what their vault already holds;
  nothing here seals the Turso authority into anybody's vault (826, requirement 5). Connecting
  to an existing organization mints on the owner's own consent, which is the same rule.
- **Only the owner's password re-derives the organization's key**, and that key is the trust
  anchor a machine connected by the account verifies against; the key a row carries is compared
  and never trusted (826, requirement 6).
- **A delete on the platform is one of a fixed set of reasons** ([[references/turso]], *Never
  run*): the owner deleting the organization in the interface joins the two that exist, as a
  variant of the same type.
- **A write takes the shared form surface** ([[rules/interface]], *Form surface*), which is
  what requirement 8 restores rather than introduces.
- **The look is judged on the real organization.** Every reshaped section is checked against
  real rows before it is accepted, never against mock data.
- **No architecture here.** How the sealed credential is laid out in the link, what the
  second-machine row is, and what shape the members row takes are the plan's.

# Checks

## What the spec asked for

1. A Rust test decodes each kind of link and finds no field that a Turso client accepts as a
   token; a test opens each kind with the right code and reaches the organization, and with a
   wrong, a lapsed and a missing code reaches nothing, each refusal naming its cause. The
   connect screen's test shows the code field on every link that carries a sealed credential.
2. A Rust test reads the credential a fresh link seals and finds its expiry within four weeks
   of now, on an invitation, a reset and a second-machine link alike.
3. A signed-in member's you section offers a control that produces a link and a code; a Rust
   test opens the link with the code on a second store, lands connected with no member, signs
   in with the unchanged password, and finds the link refused on a second opening and after
   seven days; a wrong code is refused by name.
   *Superseded 2026-09-16 by criterion 20 with requirement 3: the link is made from the account's
   card by the owner or an administrator, and the you section offers none; ticket 04's tests
   still pin the machine kind's single use, lapse and wrong code.*
4. The sync section, for the owner, still shows the organization link under a sentence that
   names it as the recovery copy and points a member to their you section; for anybody else
   the block is absent. A Rust test connects a machine with it and no code.
   *Superseded 2026-09-16 by criterion 16: the link retires, the sync section shows no link
   block, and no Rust test connects with one. Ticket 06 met this criterion on 2026-09-15 and
   ticket 12 removed what it showed.*
5. [[rules/credentials]] and [[contexts/desktop/organization]] each carry one paragraph on
   what a link carries and what it is worth, and 826's requirement 10 and *Link* entry carry a
   dated correction pointing here.
6. The members section's test finds the sentence under the legend, the invite control before
   the first row, and every act of 826's requirement 15 reachable on a row without a hover,
   gated as before; the same test with a member session finds the section absent as before.
   *Superseded 2026-09-16 by criterion 19 with requirement 6: cards in a directory, not rows.*
7. The workspaces section's test finds the sentence, the create control before the first row
   for an owner holding the authority and the refusal for one who does not, every act
   reachable without a hover, and the transfer beneath under the open workspace's name.
   *Superseded 2026-09-16 by criterion 21 with requirement 7.*
8. The you section's test finds no password field until the change control is pressed, then
   the shared form surface with the three fields and the floor sentence; and finds the
   second-machine control, which on press shows a link with one copy control and a code with
   none. *The second clause superseded 2026-09-16 by criterion 20 with requirement 8: the you
   section offers no link act; the password half stands and is met.*
9. The workspace menu's test finds the header, the switch rows with the open one marked, and
   one row to the workspaces section, and finds no invite row, no create row and no refusal
   sentence.
10. The account menu's tests, signed in and signed out, find the sign-in and sign-out rows
    carrying the same class as the settings row; the locale tests find both strings lowercase.
11. A Rust test decodes a link in the previous shape and gets the refusal a non-link gets.
12. The component and Rust tests above exist and pass in the integration gate; the Arabic
    locale test finds no English string under an Arabic key; a changeset is on the branch.
13. The first screen's test, with no organization held, finds two controls, one leading to the
    account walk and one to the link form, and the sentence under each saying what it needs;
    neither names a group, a database or a consent.
14. A Rust test consents over a group holding an organization, connects with the owner's
    username and password on a machine holding nothing, and finds the machine holding the
    organization with the owner signed in and every grant renewed; the same with an
    administrator's password is refused by name and leaves the machine holding nothing; the
    same while an owner's or an administrator's machine was seen within seven days is refused by
    name; a group holding nothing still creates. The walk's test drives the consent to the
    connect-existing step on a held group and to the name step on an empty one. *Corrected
    2026-09-20: the same while an owner's or an administrator's machine was seen within seven
    days connects and signs in too, and no source formats the refusal that pointed at a link.*
15. A Rust test connects, signs in, signs out and disconnects a machine and reads the registry
    after each: a row with no member, the member, no member, no row; a row seen eight days ago
    does not count as connected and one seen six days ago does; the rows are read and written
    with no signature.
16. No Rust source mints, stores or reads a never-expiring credential, `link_credential_sealed`
    is not a column, `JoinLink` has no clear credential and no link decodes without a half; the
    sync section's test finds no link block for the owner; the connect screen's test finds no
    code-free path; 826's requirement 10 and the *Link* entries carry a second dated correction.
17. The connect screen's test finds the link field and the code field on one form before any
    link is read; an invitation link then shows the two password fields; a machine link connects
    with no further field; an unreadable link marks the link field and a wrong code marks the
    code field.
18. A Rust test deletes an organization as the owner with the password: every workspace database
    and the organization database are deleted on the platform with the deletion intent naming
    the owner's act, and the machine holds nothing after; an administrator is refused. A second
    machine holding the deleted organization forgets it at its next launch. The sync section's
    test finds the delete control for the owner and not for an administrator, and the
    confirmation on the form surface naming what goes.
19. The members section's test, with an administrator session, finds one record card per
    account with its standing, the add control in the tray above the cards, and every act of
    requirement 19 lists present or absent on the card's menu by the same gates (*corrected
    2026-09-16 at converge: this said every act of 826's requirement 15, which names revoke and
    copy link; requirement 19's menu leaves both out, a fresh link superseding a stale one and a
    reset resealing the vault, and the human accepted the menu on 2026-09-16*); the owner's
    card offers an administrator nothing and the owner the transfer alone; a reader's own card
    offers nothing; a member session finds no section. A Rust test makes an account with no
    password and finds it refused at the wall until its first link is opened.
20. A Rust test makes a link for an account whose password is not yet set, opens it with the
    code on a second store, chooses a password and lands signed in; makes one for an account
    with a password and no machine signed in, opens it and lands at the wall where the
    password admits; is refused making one for an account with a password and a machine signed
    in, and offered one for an account whose password is not set even while a machine is signed
    in; resets a password and finds the next link asking for a new one; and finds a link refused on a second
    opening and after seven days. The connect screen's test shows the choose-password fields
    for the first kind and the wall for the second. The you section's test finds no link act.
    *Corrected 2026-09-20: making one for an account with a password and a machine signed in is
    not refused, and that link lands at the wall like any other.*
21. The workspaces section's test finds one card per workspace with its facts, the create
    control in the tray for an owner holding the authority and the refusal for one who does
    not, rename, members and delete on the card's menu by their gates, and the transfer
    beneath under the open workspace's name.
22. A Rust test offers ownership to an administrator whose password is set and is refused for
    one whose is not and for a non-owner; the offered member accepts on a second store with their
    password and every row and certificate verifies under the new key, the organization row
    carries it, and the roles are swapped; a third store holding the old key follows the
    succession and verifies every row; the new owner connects a fresh machine with the account by
    their password alone; the founder is refused as an administrator; a seal planted on the row
    opens nothing on acceptance. The members section's test finds the offer and its withdrawal on
    the owner's card; the you section's test finds the acceptance for the offered member and the
    authority sentence for a new owner holding none. *Rewritten 2026-09-16 at the review with
    requirement 22.*
23. The members section's test opens a member's card and finds one surface with three
    sections: the role chooser with a sentence per role; the also-allowed list for a member
    with a sentence per act and a chooser that adds one, absent for an administrator; the
    workspaces rows with a named level and its sentence; a save that writes the role, the
    widening and the grants through the acts 826 built and refuses what they refuse; the
    menu without change-role and workspaces entries; the tray's control opening the read-only
    role table. The owner's card and the reader's own still open no edit. Both locales carry
    every sentence, the Arabic written.
24. The settings area's test finds four sections named general, account, organization and
    workspaces, each holding the blocks the requirement lists and none of the others; an
    address naming a retired section opens the section that holds it; a member session finds
    the organization section with no members directory and no account block; the rail's
    workspaces row leads to the workspaces section; both locales carry the four names.
25. The organization section's test finds the sync block stating one sentence for each
    standing (up to date with a relative moment, reached once with its moment, and the three
    that need something, each with its control), one control named "sync", no badge and the
    word "sync" on no element but the control; a Rust test finds the moment of the last replication that
    went through recorded on the machine and answered in the state, and absent before any went.

## What proved it, ticket by ticket

### 01 · fix(layout): the account menu's rows are cased alike

The sign-in row and the sign-out row of the rail's account menu are drawn with the same
capitalize treatment the settings row beside them already carries, signed in and signed out,
and the two strings stay lowercase in both locales.

Traces requirement 10 of [[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]],
and its criterion 10.

- [x] `layout/component/account-menu.svelte` puts `class="capitalize"` on the span that draws
      `$LL.common.actions.signOut()`, and `layout/component/account-signed-out.svelte` on the
      span that draws `$LL.common.actions.signIn()`; neither string changes in
      `i18n/en/index.ts` or `i18n/ar/index.ts`. *Verified 2026-09-15 on the effort branch:
      `git diff HEAD~1 HEAD -- apps/desktop/src/lib/layout/component` shows the two spans
      gaining `class="capitalize"` and nothing else; `git diff HEAD~1 HEAD -- apps/desktop/src/lib/i18n | wc -l`
      printed `0`.*
- [x] `layout/tests/account-menu.svelte.test.ts` asserts, with a session and without one,
      that the sign-out span and the sign-in span carry the class the settings span carries.
      *Verified: `pnpm exec vitest run src/lib/layout/tests/account-menu.svelte.test.ts`
      printed `Test Files 1 passed (1)`, `Tests 7 passed (7)`; the two new tests compare each
      span's `className` to the settings span's, and the child's mutation check (both classes
      stripped) failed exactly those two.*
- [x] `pnpm check`, `pnpm lint` and `pnpm test` pass. *Verified in the run's worktree:
      `pnpm check` exit 0 (`apps/desktop check: COMPLETED 9302 FILES 0 ERRORS 0 WARNINGS`,
      `packages/design check: COMPLETED 2807 FILES 0 ERRORS 0 WARNINGS`, Prettier clean);
      `pnpm lint` exit 0; `pnpm test` exit 0 (`Tasks: 4 successful, 4 total`, desktop
      `179 passed`, design `58 passed`).*

### 02 · feat(layout): the workspace menu is the workspace and the switch

The rail's workspace menu is its header, the workspaces the member holds with the open one
marked, and one row to the workspaces section of settings. Invite and new workspace, with
their refusal sentences, are gone from it; both remain in the settings area, where the
members and workspaces sections offer them.

Traces requirement 9 of [[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]],
and its criterion 9.

- [x] `layout/component/workspace-menu.svelte` loses the `canInvite`, `canCreateWorkspace`
      and `refusal` props, the side-by-side pair and the create row at the foot; it draws the
      header, the radio group of workspaces with the open one checked, and one full-width row
      to `withSection('workspaces')` at the foot, carrying `data-workspace-menu-workspaces`.
      *Verified 2026-09-15 on the effort branch: the component's props are `workspace`,
      `workspaces`, `openId`, `memberCount`, `onSwitch`; `grep` for `canInvite`,
      `canCreateWorkspace`, `refusal` and `openOrganizationDialog` in it prints nothing; the
      foot is one `DropdownMenu.Item` whose child is the anchor to `withSection('workspaces')`
      carrying the attribute.*
- [x] `layout/component/sidebar.svelte` stops computing `canInvite`, `canCreateWorkspace`
      and `refusal` for the menu; `workspaceMenu.invite`, `workspaceMenu.inviteRefused` and
      `workspaceMenu.workspaceRefusedOwner` are removed from both locales and from
      `i18n-types.ts`; `workspaceMenu.create` and `workspaceMenu.workspaceRefusedAuthority`
      stay, since the workspaces section reads them. *Verified: `grep -rn` for the three keys
      across `apps/desktop/src` and `packages` prints nothing; `git show --stat` has
      `i18n/ar/index.ts | 3 -`, `i18n/en/index.ts | 3 -`, `i18n-types.ts | 24 -` (regenerated by
      `typesafe-i18n --no-watch`); `workspaceMenu.create` and `workspaceRefusedAuthority` are
      still read by `workspace-dialog.svelte`, `workspaces.svelte` and `area.svelte`.*
- [x] `layout/tests/workspace-menu.svelte.test.ts` finds the header, the radio rows with the
      open one checked, one workspaces row, and no element carrying
      `data-workspace-menu-invite`, `data-workspace-menu-create` or
      `data-workspace-menu-invite-refusal`; the sidebar's test, where it asserted the refusal
      sentences, no longer does. *Verified: `pnpm exec vitest run
      src/lib/layout/tests/workspace-menu.svelte.test.ts` printed `Test Files 1 passed (1)`,
      `Tests 7 passed (7)`, including `one row leads to the settings area at the workspaces
      section` and `nothing in the menu invites anybody or makes a workspace`.*
- [x] The invite dialog and the workspace dialog still open from the members and workspaces
      sections through `openOrganizationDialog`; `layout/component/organization-dialogs.svelte`
      is unchanged. *Verified: `git diff HEAD~1 HEAD --stat` on `organization-dialogs.svelte`
      prints nothing; `openOrganizationDialog('invite')` is called from `members.svelte` and
      `openOrganizationDialog('workspace')` from `workspaces.svelte`.*
- [x] `pnpm check`, `pnpm lint` and `pnpm test` pass; a changeset for `@rentable/desktop`
      rides with the change. *Verified in the run's worktree: `pnpm check` exit 0 (desktop
      `9302 FILES 0 ERRORS 0 WARNINGS`, design `2807 FILES 0 ERRORS`), `pnpm lint` exit 0,
      `pnpm test` exit 0 (`Tasks: 4 successful`, desktop `176 passed`, design `58 passed`);
      `.changeset/the-workspace-menu-is-the-workspace-and-the-switch.md` is in the commit.*

### 03 · feat(organization): a link carries one sealed payload

No link but the organization's own carries a legible credential. An invitation or reset link
carries the issuer's own organization credential and the generated vault password sealed
under the link's secret and a six-character code together, the code lives as long as the
link, reading a link is a decode, and the act that takes the code unseals, reaches, connects
and judges. The organization's own link is unchanged and connects with no code. What a link
is worth is written once in the credentials rule and the organization context, and 826's
spec is corrected where this supersedes it.

Traces requirements 1, 2, 4, 5 and 11 of
[[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], and its criteria 1,
2, 4, 5, 11 and 12.

- [x] `link.rs`: `JoinLink` carries `credential: Credential::Clear(String) |
      Credential::Sealed(String)` serialised externally tagged, and `half: Option<Half { kind:
      HalfKind::Invitation | HalfKind::Machine, id, secret, expires_at }>`; `decode` refuses a
      text carrying `readOnlyCredential`, or a sealed credential with no half, or a half with a
      blank field, with the sentence a non-link gets; the fields test asserts the organization
      link's text names `credential.clear` and an invitation link's names `credential.sealed`
      and no `readOnlyCredential`, and a hand-written previous-shape link is refused as
      `InvalidInput`. *Verified 2026-09-15 on the effort branch: `cargo test -- --test-threads=1`
      ran `link::tests::the_organization_link_names_a_clear_credential_and_every_other_a_sealed_one`,
      `a_link_in_the_previous_shape_is_refused_as_a_link_that_is_not_one`,
      `a_sealed_credential_with_no_half_and_a_blank_half_are_not_links`,
      `a_sealed_link_round_trips_with_its_half` and `reading_a_link_answers_its_shape_from_the_text_alone`,
      all `ok`; `PREVIOUS_CREDENTIAL_FIELD = "readOnlyCredential"` is what `decode` refuses on.*
- [x] `invite::issue` seals `{ credential, vaultPassword }` as JSON with
      `seal_under_member_key(derive_member_key(code, code_salt(secret), kdf), context(kind, id,
      expires_at), payload)`, `credential` being the session's `organization_credential`, and
      builds the link with the sealed field and an invitation half whose `expires_at` is the
      earlier of seven days from `now` and `setup::credential_expiry` of that credential;
      `invitation.code_seal` and `invitation.code_expires_at` are removed from the schema,
      `InvitationRecord` and `write_invitation`, `sealed_secret` holds password, secret and
      code under `ISSUER_COPY_SEPARATOR`, and `invitation_link` answers `InvitationLink {
      join_link, code }` rebuilt identically for the issuer and refused for anybody else;
      `invitation_code` and `write_invitation_code` are removed. A test asserts the payload's
      credential is the session's and its expiry within four weeks of `now`, on an invitation
      and on a reset. *Verified: `invite::tests::a_link_seals_the_issuers_own_grant_and_lapses_no_later_than_it_does`
      and `the_issuer_copies_the_link_and_the_code_again_and_nobody_else_can` are `ok`;
      `grep invitation_code apps/desktop/tauri/src` outside tests prints nothing;
      `store::TABLES: [&str; 7]`.*
- [x] `join::inspect`, `LinkFacts`, `LinkStanding` and `InvitedFacts` are removed;
      `link::read(link) -> LinkShape { organization_id, organization_name, kind, expires_at }`
      answers from the text alone. `join::accept(store_for, machine, link, code, password,
      kdf, now)` unseals the payload first, refusing an empty code with `CODE_MISSING`, a link
      past its `expires_at` as a lapsed link before any key is derived, and a wrong code with
      `CODE_REFUSED`; then reaches with the unsealed credential, records the organization
      through `connect::connect` where the machine holds none and refuses another
      organization's link where it holds one, judges the row (lapsed, consumed, revoked, by
      name), opens the vault with the payload's password and runs the rest of today's accept.
      `CODE_LAPSED` is removed. Tests in `join.rs` cover the right code, a wrong, a lapsed-link
      and a missing code, a consumed row landing the machine connected, and the secrecy sweep
      adding the credential to what it sweeps a link's text and every row for. *Verified:
      `join::tests::reading_a_link_is_a_decode_and_says_nothing_about_the_row`,
      `the_link_secret_alone_opens_neither_the_payload_nor_the_vault`,
      `the_owner_signs_in_at_the_wall_and_the_invited_member_opens_their_link`,
      `a_lapsed_invitation_refuses_the_link_by_name_and_a_reissue_admits`,
      `a_revoked_invitation_is_refused_by_name_and_the_person_who_never_arrived_is_gone` and
      `the_rows_a_link_holder_reads_carry_no_username_and_no_workspace_name` are `ok`; `grep` for
      `LinkFacts`, `LinkStanding`, `InvitedFacts`, `CODE_LAPSED` outside tests finds one
      docstring naming what was.*
- [x] `connect::connect` and `organization_connect` accept the clear-credential link with no
      code and refuse a sealed link with a sentence saying it needs a code; a test in
      `connect.rs` connects with the organization's own link and no code. *Verified:
      `connect::tests::the_organizations_own_link_connects_with_no_code_and_a_sealed_one_is_refused`
      is `ok`.*
- [x] `command.rs` and `lib.rs`: `organization_link_read(link) -> LinkShape` replaces
      `organization_link_inspect`; `command::reached` takes the credential; `invitation_link`
      answers the code; `invitation_code` is removed; `Invited` loses `code_expires_at` and
      `expires_at` is the link's. `platform/host.ts`, `platform/tauri.ts`,
      `organization/router.ts` (`invitation.code` removed, `invitation.link` widened) and
      `organization/query.ts` (`useInvitationCode` removed) follow, and `router.test.ts`
      pins the procedures. `organization/dialogs.svelte.ts`'s `InvitedLink` carries `code:
      string` and `expiresAt`; `routes/settings/+page.svelte`, `settings/component/area.svelte`
      and `organization/component/members.svelte` lose `codeFor`, `freshCode` and
      `onFreshCode`, and the pending row's copy link opens the panel with the link and the
      code; `invite-form.svelte` shows the code with no countdown and no fresh-code control
      and the date the link lapses; `invite-form.svelte.test.ts` and
      `members.svelte.test.ts` follow. The connect screen compiles against the new host and
      is otherwise ticket 05's. *Verified: `pnpm check` exit 0 (desktop `9302 FILES 0 ERRORS 0
      WARNINGS`); `grep` for `useInvitationCode`, `codeExpiresAt`, `readOnlyCredential` in
      `apps/desktop/src` outside tests prints nothing; `typesafe-i18n --no-watch` regenerates
      `i18n-types.ts` with no drift after the merge with ticket 02; one test skipped for 05,
      `connect.test.ts`: `a lapsed, consumed or revoked invitation is refused by name (ticket 05)`.*
- [x] [[rules/credentials]] and [[contexts/desktop/organization]] each carry one dated
      paragraph saying what each kind of link carries, what stands between a found link and
      the directory, and that the organization's own link is the one credential that never
      lapses; 826's requirements 10 and 23 and the context's *Link* entry carry a dated
      correction pointing at this effort; the index is regenerated. *Verified by reading:
      `rules/credentials.md`, *What a link is worth to whoever finds it*, added 2026-09-15;
      `contexts/desktop/organization.md`, the boundary *What stands between a found link and the
      directory*, added 2026-09-15, and the *Link* entry's correction of 2026-09-15; 826's spec
      requirements 10 and 23 carry *Corrected 2026-09-15 by* the effort 828 spec link;
      `index.mjs` wrote the index and `validate.mjs` printed `256 artifacts checked, no failures`.*
- [x] Every new or changed string is written in both locales; `pnpm check`, `pnpm lint`,
      `pnpm test` and `cargo test` pass; a changeset for `@rentable/desktop` rides with the
      change. *Verified in the run's worktree: `pnpm check` exit 0, `pnpm lint` exit 0, `pnpm test`
      exit 0 (desktop `175 passed`, design `58 passed`), `cargo test -- --test-threads=1`:
      `365 passed; 0 failed; 10 ignored`; `.changeset/a-link-needs-its-code.md` rides in the
      commit; four dead strings retired and `organization.join.codeDescription` corrected in
      both locales.*

### 04 · feat(organization): a member connects their own next machine

A signed-in member makes a link and a code for another machine; opening the link on a machine
holding no organization, with the code, connects it and lands at the wall, where the same
username and password sign them in. The link admits one machine once and lapses after seven
days or when the credential it carries does, whichever is sooner. The row that spends it is
unsigned, like the session epoch, and says why.

Traces requirements 2 and 3 of
[[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], and its criteria 2,
3 and 12.

- [x] `store.rs`: `machine_link (id TEXT PRIMARY KEY NOT NULL, member_id TEXT NOT NULL,
      expires_at INTEGER NOT NULL, consumed_at INTEGER, created_at INTEGER NOT NULL)` is the
      eighth entry of `TABLES` and `SCHEMA`, with a docstring saying it is unsigned and why;
      `write_machine_link`, `machine_link(id)`, `consume_machine_link(id, now)` and
      `delete_open_machine_links_of(member_id)` are unsigned reads and writes; the
      seven-tables test becomes eight. *Verified 2026-09-15 on the effort branch: `store.rs` has
      `TABLES: [&str; 8]` and `SCHEMA: [&str; 8]` with `machine_link` as the plan spells it;
      `MachineLinkRecord` and `write_machine_link` are documented `Unsigned on purpose`; the
      renamed test `the_eight_tables_exist_and_an_organization_holds_two_workspaces_at_once` is `ok`
      in `cargo test -- --test-threads=1`.*
- [x] `tauri/src/organization/machine.rs`: `make(store, session, kdf, now) -> MachineLink {
      link, code, expires_at }` draws a secret and a code, deletes the member's open rows,
      writes one for the earlier of seven days and `credential_expiry` of the session's
      organization credential, and builds the link with that credential sealed as ticket 03
      seals it, a `Machine` half and no vault password; `connect(store_for, machine, link,
      code, now) -> HeldOrganization` refuses while held, unseals, reaches, refuses a missing,
      lapsed or consumed row by name, records the organization through `connect::connect`
      with no member, marks the row consumed and pushes. Tests: make then connect on a second
      store lands connected with no member; `sign_in_by_username` admits with the unchanged
      password; a second connect is refused as consumed; a connect after seven days as lapsed;
      a wrong code with `CODE_REFUSED`; a rewritten row reopens the link and still lands at the
      wall; the payload's credential is the session's with an expiry within four weeks.
      *Verified: `machine::tests::a_member_makes_a_link_for_their_next_machine_and_the_same_password_admits_them_there`,
      `one_machine_once_and_a_lapsed_link_or_a_wrong_code_reaches_nothing`,
      `a_rewritten_row_reopens_a_spent_link_and_the_machine_still_lands_at_the_wall` and
      `a_machine_link_seals_the_members_own_grant_and_lapses_no_later_than_it_does` are `ok`; the
      fixture signs in a plain member. `connect` takes `kdf_params` besides what is written here,
      as `join::accept` does, because the parameters are not in the sealed blob; see Notes.*
- [x] `command.rs` and `lib.rs`: `machine_link_make() -> MachineLink` for any member and
      `machine_connect(link, code) -> OrganizationState` public; `organization_link_read`
      answers `kind: machine` for one. `host.ts`, `tauri.ts`, `router.ts` (`machine.link`
      under `procedure.member`, `machine.connect` under `procedure.public`) and `query.ts`
      (`useMakeMachineLink`) follow; `router.test.ts` pins them. *Verified: both commands in
      `command.rs` and registered in `lib.rs`; `host.ts` carries `MachineLink`, `machineLinkMake`,
      `machineConnect`; `router.test.ts` lists `machine.connect` and `machine.link` and pins the
      gating in `making a machine link needs a session, and connecting with one reaches the host
      signed out`; `link::read` answers `LinkKind::Machine` in the first machine test.*
- [x] `pnpm check`, `pnpm lint`, `pnpm test` and `cargo test` pass; the changeset of ticket
      03 is extended with one line. *Verified in the run's worktree: `pnpm check` exit 0 (desktop
      `9302 FILES 0 ERRORS 0 WARNINGS`), `pnpm lint` exit 0, `pnpm test` exit 0 (`Tasks: 4
      successful`, desktop `175 passed`), `cargo test -- --test-threads=1`: `369 passed; 0
      failed; 10 ignored`; `.changeset/a-link-needs-its-code.md` carries the second paragraph.*

### 05 · feat(organization): the connect screen judges after the code

The connect screen reads a link without reaching anything, and what follows is the link's
kind: the organization's own link connects and leaves for the wall; an invitation link asks
for the code and the password and the accept judges; a second-machine link asks for the code
alone and the connect judges. A lapsed, consumed, revoked or foreign link is refused by name
after the code, on the step the screen already draws for refusals.

Traces requirements 1 and 3 of
[[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], and its criteria 1,
3 and 12.

- [x] `organization/connect.ts`: `JoinStep` gains `reading` in place of `inspecting`, keeps
      `paste`, `unreadable`, `unreachable`, `refused` and `password`, and gains `code` for a
      machine link; `linkKind` reads `LinkShape.kind`; `afterRead(link, shape)` answers the
      wall for an organization link, the `password` step for an invitation and the `code` step
      for a machine link, each with the organization's name from the shape; `joinFailed` maps
      the Rust codes of the accept and the machine connect onto `refused` (lapsed, consumed,
      revoked, another organization), `wrong` and `missing` code refusals onto the step's
      `codeRefusal`, and the network onto `unreachable`; `inspectionFailed` narrows to the
      decode. `organization/tests/connect.test.ts` drives every step with all three kinds.
      *Verified 2026-09-15 on the effort branch: `JoinStep` has `reading` and `code`,
      `linkKind` reads the shape, `afterRead` answers by kind, `joinFailed` reads
      `toTauriRefusalReason` first; `node --import tsx --test` over `connect.test.ts` and
      `error/tests/tauri.test.ts`: `tests 24, pass 24, fail 0`, the skipped test replaced by
      one driving both code-taking steps through lapsed, consumed, revoked, replaced,
      another organization and the network.*
- [x] `routes/organization/join/+page.svelte` calls `linkRead`, then `connect` for an
      organization link, `invitation.accept(link, code, password)` for an invitation, and
      `machine.connect(link, code)` for a machine link, and leaves for the way in on success
      through `startup.standingChanged()` as today.
      *Verified: the route calls `linkRead`, then `connect`, `machineConnect(link, code)` or
      `invitation.accept(link, code, password)` by the step it took, and is the only caller
      of the two; `pnpm check` exit 0.*
- [x] `organization/component/connect-screen.svelte` draws the `code` step as the code field
      and an accept, the `password` step as the code field over the two password fields as
      today with no username line, and the refusals by name; `CODE_LAPSED`'s sentence and
      `codeLapsed` string go, and the lapsed-link sentence is the refused step's;
      `connect-screen.svelte.test.ts` finds the code field on an invitation and a machine
      link, none on an organization link, and every refusal.
      *Verified: `codeLapsed` and `CODE_LAPSED` are gone; `vitest run
      src/lib/organization/tests/connect-screen.svelte.test.ts`: `Tests 26 passed (26)`,
      with `the code field is on an invitation and a machine link, and on no organization
      link` and `a machine link asks for the code alone and connects with it`.*
- [x] Every new or changed string is written in both locales; `pnpm check`, `pnpm lint` and
      `pnpm test` pass.
      *Verified in the run's worktree: strings in `en` and `ar`, no generated-types drift
      after the merge with 06; `pnpm check` exit 0 (desktop `9305 FILES 0 ERRORS 0
      WARNINGS`), `pnpm lint` exit 0, `pnpm test` exit 0 (desktop `184 passed`); `cargo test
      -- --test-threads=1`: `370 passed; 0 failed; 10 ignored`.*

### 06 · feat(settings): the you section states facts and writes on the form surface

The you section draws the identity block, a password row whose change control opens the
change-password form on the shared form surface, the other-machines block, and an
another-machine block that makes a link and a code and shows them the way an invitation's
are shown. The sync section names the organization's own link as the owner's recovery copy
and points a member to their you section. One handover block draws a link and its code for
the invite result and the another-machine result alike.

Traces requirements 3, 4 and 8 of
[[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], and its criteria 3,
4, 8 and 12.

- [x] `organization/component/link-handover.svelte` is extracted from `invite-form.svelte`'s
      result panel: the organization name, the cannot-send callout, the link with one copy
      control, the code large with no copy control and the sentence that it is read out and
      never sent, the date the pair lapses, and the unreachable list where there is one; it
      takes `copied` and `onCopy` from its host. `invite-form.svelte` draws it, and
      `invite-form.svelte.test.ts` still passes. *Verified 2026-09-15 on the effort branch:
      `link-handover.svelte` takes `copied` and `onCopy` and reads no clipboard (its docstring says
      the clipboard is the host's); `invite-form.svelte` shrinks by the panel it now delegates;
      `invite-form.svelte.test.ts` is unedited and its 14 tests pass in the five-file run below.*
- [x] `organization/component/change-password-dialog.svelte` is a `FormSurface` of weight
      `light` whose body is the three fields and the floor sentence
      `change-password-form.svelte` draws today; `settings/component/area.svelte` draws under
      the password legend one row, the description and an outline `change password` button
      opening it; a change that went through closes and empties it, a refusal keeps it open
      with the handler's sentence. `change-password.svelte.test.ts` follows the form into the
      dialog. *Verified: `change-password-dialog.svelte` is `FormSurface weight="light"`,
      `change-password-form.svelte` is deleted, and `change-password.svelte.test.ts` has `it is
      the shared form surface, and a closed one puts nothing in the document` and `a refused
      change marks the current password rather than standing in a callout`.*
- [x] `organization/component/another-machine.svelte`, under a legend of its own after the
      other-machines block: a description and an outline button; pressing runs
      `useMakeMachineLink` and shows the pair in a `FormSurface` of weight `light` through the
      handover block with a `done` control; `area.svelte.test.ts` finds the control and, with
      the mutation faked, a link with one copy control and a code with none. *Verified:
      `routes/settings/+page.svelte` owns `useMakeMachineLink` and hands `onMakeMachineLink` down;
      `area.svelte.test.ts` has `the you section offers another machine, and shows the pair the
      way an invitation is shown`, asserting one button inside `[data-link-handover]` labelled
      copy the link, none inside the code block, and the lapse date.*
- [x] `area.svelte.test.ts` finds no `input[type=password]` in the you section until the
      change control is pressed, then the form surface with three and the floor sentence.
      *Verified: `area.svelte.test.ts` has `the you section states the password and draws no
      field until the change control is pressed`, 0 `input[type=password]` before and 3 with the
      floor sentence after.*
- [x] The sync section's link block carries a description naming the link as the copy that
      recovers the organization when every machine is gone and pointing a member to the you
      section, and the block is drawn for the owner alone as today; `area.svelte.test.ts`
      with an owner finds the sentence and with an administrator finds no link block.
      *Verified: `area.svelte.test.ts` has `the sync section names the organization link as the
      recovery copy and points elsewhere` and `an administrator meets no link block at all`.*
- [x] Every new or changed string is written in both locales; `pnpm check`, `pnpm lint` and
      `pnpm test` pass; the changeset of ticket 03 is extended. *Verified in the run's worktree:
      strings in `en` and `ar`, `typesafe-i18n --no-watch` leaves no drift after the merge with 07;
      `vitest run` over invite-form, change-password, area, organization-link and members: `Tests
      57 passed (57)`; `pnpm check` exit 0 (desktop `9305 FILES 0 ERRORS 0 WARNINGS`), `pnpm lint`
      exit 0, `pnpm test` exit 0 (desktop `182 passed`, design `64 passed`); the changeset carries
      a fourth paragraph.*

### 09 · feat(organization): every connected machine is registered

The organization database records each machine that holds it, the member signed in on it where
there is one, and when it was last seen. A machine registers when it connects, names its member
at sign-in, drops the member at sign-out, refreshes itself on every launch and leaves the
registry on disconnect. A machine counts as connected while it was seen within the last seven
days. The rows are unsigned and one reader answers the one question they exist for.

Traces requirement 15 of
[[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], and its criteria 15
and 12.

- [x] `store.rs`: `machine (id TEXT PRIMARY KEY NOT NULL, member_id TEXT, seen_at INTEGER NOT
      NULL, created_at INTEGER NOT NULL)` is the ninth entry of `TABLES` and `SCHEMA`, with a
      docstring saying it is unsigned and why; `register_machine(id, member_id, now)` (insert or
      replace), `machine_seen(id, member_id, now)`, `unregister_machine(id)` and
      `connected_machines(now) -> Vec<(MachineRecord, Option<MemberRecord>)>`, the last answering
      rows with `seen_at` inside `MACHINE_PRESENCE_WINDOW` (seven days) joined to the member row
      where `member_id` names one; none takes a signer; the eight-tables test becomes nine.
      *Verified 2026-09-16 on the effort branch: `TABLES: [&str; 9]`,
      `MACHINE_PRESENCE_WINDOW = 7 * 24 * 60 * 60 * 1000`, `register_machine`,
      `machine_seen`, `unregister_machine` and `connected_machines` in `store.rs` with no
      signer; `cargo test -- --test-threads=1`:
      `the_nine_tables_exist_and_an_organization_holds_two_workspaces_at_once` and
      `a_machine_counts_as_connected_for_seven_days_and_carries_the_member_signed_in_on_it`
      ok. `connected_machines` also takes the verifying key, since a `MemberRecord` is
      produced only through the chain check.*
- [x] `HeldOrganization` gains `machine_id: String`; `connect::connect` draws it and registers
      the machine with no member; the sign-in names the member and the sign-out clears it; the
      launch read (`organization_state_get`) refreshes `seen_at`, and a record with no
      `machine_id` (written before this) is given one and registered there; `disconnect` deletes
      the row before it forgets locally; every one of these pushes. Tests in `connect.rs` or
      `session.rs` read the registry after connect, sign-in, sign-out and disconnect and find a
      row with no member, the member, no member, no row; and `connected_machines` counts a row
      seen six days ago and not one seen eight days ago.
      *Verified: `HeldOrganization.machine_id` in `mod.rs` under the struct's
      `#[serde(default)]`;
      `connect::tests::the_registry_follows_the_machine_through_the_connect_the_two_sessions_and_the_leave`
      and `a_record_written_before_the_machine_id_opens_and_carries_an_empty_one` ok; the
      writers are `connect::connect`, `session::machine_seen` from `join::admit` and
      `join::accept`, `command::sign_out`, `command::machine_registered` in the launch cell,
      and `command::leave_registry` before the forget. `connected_machines` has no caller
      outside its own test.*
- [x] `pnpm check`, `pnpm lint`, `pnpm test` and `cargo test` pass; the changeset of ticket 03
      is extended with one line saying that the organization knows which machines hold it.
      *Verified in the run's worktree: `pnpm check` exit 0 (desktop `9305 FILES 0 ERRORS 0
      WARNINGS`), `pnpm lint` exit 0, `pnpm test` exit 0 (desktop `184 passed`); `cargo test
      -- --test-threads=1`: `373 passed; 0 failed; 10 ignored`; the changeset carries the
      register's line.*

### 10 · feat(organization): the account connects to the organization the group holds

After the consent, a group holding nothing runs the walk as today; a group already holding an
organization is said to hold one, and the walk asks for the owner's username and password and
connects this machine to it, signed in, with every grant renewed. Only the owner's password
does it, because only the owner's password re-derives the organization's key, and that key is
what the machine verifies against. While an owner's or an administrator's machine is connected,
the walk refuses and says that machine can hand out a link.

Traces requirement 14 of
[[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], and its criteria 14
and 12.

- [x] `setup.rs`: `group_inspect(store, platform) -> GroupState { Empty | Held { organization_id
      } }` reads the listing through `discovery::organization` and recognises `org-<id>` as
      `one_organization_to_a_group` does; `connect_existing(store, machine, platform, username,
      password, kdf, now) -> HeldOrganization` mints a full-access four-week credential for the
      held database on the consent, opens a replica at the listing's hostname and pulls; reads
      `store::connected_machines(now)` and, where any row's member carries the owner's or an
      administrator's role, refuses with `PreconditionFailed` naming that a connected machine can
      hand out a link, calls `abandon_the_consent` and drops the replica; otherwise reads the
      member rows through an unverified read that exists for this caller alone and says so,
      finds the row whose sealed username matches and whose vault the password opens, derives the
      organization key from the vault's secret, refuses with `Forbidden` naming that only the
      owner connects this way where the derived key's public half is not the organization row's
      `verifying_key` or any member row fails to verify against it, and otherwise opens the name
      from `name_sealed`, writes `HeldOrganization` with a fresh `machine_id`, registers the
      machine, opens the session, runs `workspace::renew_credentials`, and pushes. Tests: over
      the in-memory platform holding a listing with `org-<id>`, the owner's password lands the
      machine holding the organization, signed in, with every grant's expiry within four weeks of
      `now`; an administrator's password is refused as `Forbidden` and the machine holds nothing;
      a registry row of an owner's machine six days old refuses as `PreconditionFailed` and the
      authority is gone; a wrong username or password is refused with the wall's one sentence;
      an empty listing still creates; the unverified read has one caller.
      *Verified 2026-09-16 on the effort branch: `setup::group_inspect`, `GroupState`,
      `connect_existing`, `store::members_unverified` with `setup.rs` as its one caller
      outside tests; `cargo test -- --test-threads=1`: `379 passed; 0 failed; 10 ignored`,
      with `the_owners_password_connects_this_machine_to_the_organization_the_group_holds`,
      `an_administrators_password_is_refused_and_the_machine_holds_nothing`,
      `a_machine_seen_six_days_ago_shuts_the_way_in_and_the_consent_is_let_go_of`,
      `a_wrong_username_or_password_meets_the_walls_one_sentence`,
      `the_inspect_says_whether_the_group_already_holds_an_organization`,
      `the_unverified_member_read_has_one_caller` and the create path's
      `a_group_already_holding_an_organization_refuses_the_run_and_gives_the_consent_back` all
      ok. `connect_existing` takes no `kdf`, since the vault row carries its cost; see Notes.*
- [x] `command.rs` and `lib.rs`: `organization_group_inspect() -> GroupState` and
      `organization_connect_existing(username, password) -> OrganizationState`, both public;
      `host.ts`, `tauri.ts`, `router.ts` (`organization.groupInspect` and
      `organization.connectExisting` under `procedure.public`) and `query.ts` follow;
      `router.test.ts` pins them.
      *Verified: both commands registered in `lib.rs` (lines 240 and 241); `router.ts` carries
      `organization.groupInspect` and `organization.connectExisting` under `procedure.public`;
      `query.ts` has `useInspectGroup` and `useConnectExisting`; `router.test.ts` lists both
      and pins the hand-off and the refused input; `pnpm test` exit 0.*
- [x] `organization/setup.ts`: `SetupStep` gains `existing`; after the consent the walk calls the
      inspect and goes to `name` on `empty` and to `existing` on `held`; `setup-walk.svelte`
      draws `existing` as one sentence saying the group already holds an organization and that
      its owner signs in to connect this machine, the username and password fields and a connect;
      a refusal keeps the step and marks the password field, or, for the connected-machine
      refusal, returns to the connect step carrying the sentence as requirement 21's refusal does;
      the `oneOrganization` statement on the connect step says a held group is connected to
      rather than refused; `setup.test.ts` and the walk's component test drive both outcomes.
      *Verified: `SetupStep = 'connect' | 'existing' | 'name' | 'workspace'` with
      `CONNECT_EXISTING_STEPS`, `stepAfterConsent` and `refusalAfterFailedConnect` in
      `setup.ts`; the walk draws the `existing` step (title `sign in to your organization`,
      one sentence, the two fields, `connect this machine`); `oneOrganization` reads that a
      held group is connected to, not refused; `setup.test.ts` and `setup-walk.svelte.test.ts`
      drive both outcomes and both refusals in the `pnpm test` run.*
- [x] Every new or changed string is written in both locales; `pnpm check`, `pnpm lint`,
      `pnpm test` and `cargo test` pass; the changeset of ticket 03 is extended with one
      paragraph on the owner connecting to their organization with the account.
      *Verified in the run's worktree: `existingTitle`, `existingDescription`,
      `existingConnect`, `existingConnecting` in `en` and `ar`, Arabic written, types
      regenerated with no drift; `pnpm check` exit 0 (desktop `9305 FILES 0 ERRORS 0
      WARNINGS`), `pnpm lint` exit 0, `pnpm test` exit 0 (desktop `189 passed`); the changeset
      carries the paragraph on the owner getting back in.*

### 11 · feat(organization): the way in is an account or a link and a code

A machine holding no organization offers two ways in and says what each needs: the Turso
account, for whoever owns the organization, made or already there; and a link with its code,
what an administrator or a member handed over. The connect screen is one form taking the link
and the code together; an invitation then asks the person to choose their password, and a
second-machine link connects at once. An unreadable link and a wrong code are refused on their
own fields.

Traces requirements 13 and 17 of
[[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], and its criteria 13,
17 and 12.

- [x] `layout/component/startup-sign-in.svelte`, in its no-organization state, draws the two
      controls it draws today each with one sentence under it, the account's saying it is for
      whoever owns the organization, new or already there, the link's saying it is what an
      administrator or a member handed over, and the strings under `layout.signIn` are rewritten
      to say so; no string on that screen names a group, a database or a consent. The layout
      test that renders that state finds the two controls, the two sentences, and none of those
      three words.
      *Verified 2026-09-16 on the effort branch: the no-organization state draws the two
      controls with one sentence each; `vitest run
      src/lib/layout/tests/startup-sign-in.svelte.test.ts`: 16 passed, the rewritten test
      asserting two buttons, both sentences and none of group, database or consent in either
      locale; the `signIn` strings hold none of the three words. At the human's word the
      sentences were cut to plain words at integration: `you own the organization.` and `you
      were given a link and a code.`*
- [x] `organization/connect.ts`: the `paste` step carries `code` beside `link`; `reading` takes
      both; `afterRead` runs the machine connect at once for a machine link with the held code
      and enters `password` for an invitation with the code held, so `password` is the two
      password fields alone; the `code` step goes; `joinFailed` on the `paste` step marks the
      link field for a decode refusal and the code field for `forbidden` and `invalidInput`, and
      lands lapsed, consumed, revoked and replaced on `refused` as today; `connect.test.ts`
      follows.
      *Verified: `connect.ts` has no `code` or `unreadable` step kind; `paste` carries `link`,
      `code`, `isUnreadable`, `codeRefusal`; `afterRead(link, code, shape)` answers the wall
      for a machine link and the `password` step for an invitation; `node --import tsx --test
      src/lib/organization/tests/connect.test.ts`: `tests 15, pass 15, fail 0`. The decode
      refusal is marked by `inspectionFailed` on the paste step and the code refusals by
      `joinFailed`, since both arrive as `invalidInput`; see Notes.*
- [x] `connect-screen.svelte` draws the `paste` step as the link field and the code field with
      one continue, and the `password` step as the two password fields; `routes/organization/join/+page.svelte`
      reads, then runs `machine.connect(link, code)` or, after the password step,
      `invitation.accept(link, code, password)`; `connect-screen.svelte.test.ts` finds both fields
      on the first step before any link is read, the two password fields after an invitation is
      read, a machine link connecting with no further field, an unreadable link marking the link
      field and a wrong code marking the code field.
      *Verified: the route calls `linkRead` (line 98), `machineConnect(link, code)` (114) and
      `invitation.accept(link, code, password)` (156); `vitest run
      src/lib/organization/tests/connect-screen.svelte.test.ts`: 27 passed, including both
      fields before any read, the two password fields after an invitation, a machine link
      connecting with no further field, an unreadable link marking the link field and a wrong
      code marking the code field.*
- [x] Every new or changed string is written in both locales; `pnpm check`, `pnpm lint` and
      `pnpm test` pass; the changeset of ticket 03 is extended with one line on the first
      screen and the one form.
      *Verified in the run's worktree: strings in `en` and `ar`, Arabic written, types
      regenerated with no drift; the locale tests pass; `pnpm check` exit 0 (desktop `9305
      FILES 0 ERRORS 0 WARNINGS`), `pnpm lint` exit 0, `pnpm test` exit 0 (desktop `185
      passed`); the changeset carries the first screen's line.*

### 12 · feat(organization): the organization's own link retires

No never-expiring credential is minted, stored, shown or accepted. Every link the application
makes is an invitation, a reset or a second-machine link, sealed under its code; the sync
section's link block is gone; the connect screen has no code-free path. The rule, the context
and 826's spec say so with a dated correction.

Traces requirement 16 of
[[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], and its criteria 16
and 12.

- [x] Rust: `LINK_CREDENTIAL_LIFETIME` and the second mint in `setup::finish` go;
      `link_credential_sealed` leaves `SCHEMA`, the organization record, `write_organization`
      and the select, and a replica still carrying the column opens (a test opens one);
      `JoinLink` loses `Credential::Clear`, its credential is the sealed payload and its `half`
      is required, so `decode` refuses a text with no half as not a link; `invite::organization_link`
      becomes `invite::locator` of four clear fields which the invitation, the reset and the
      machine link seal a payload onto; `connect::connect` takes the locator and the credential
      its caller unsealed; `connect::refuse_sealed`, `CODE_NEEDED`, `organization_connect` and
      `organization_own_link` go, and `lib.rs` follows. `grep` over `apps/desktop/tauri/src` for
      `LINK_CREDENTIAL_LIFETIME`, `link_credential_sealed`, `Credential::Clear` and `"never"`
      finds nothing outside a docstring naming what was; the three tests that used the link go
      and every fixture builds from the locator.
      *Verified 2026-09-16 on the effort branch: `grep -rn` over `apps/desktop/tauri/src` for
      `LINK_CREDENTIAL_LIFETIME`, `Credential::Clear`, `"never"`, `organization_own_link` and
      `fn organization_connect` finds nothing, `refuse_sealed` one docstring, and
      `link_credential_sealed` the `invite.rs` docstring plus the `store.rs` test that opens a
      replica still carrying the column; `cargo test -- --test-threads=1`: `379 passed; 0
      failed; 10 ignored`, with
      `a_replica_still_carrying_the_link_credential_column_opens_and_reads`,
      `a_text_with_no_half_and_a_blank_half_are_not_links` and
      `a_connect_with_no_credential_in_hand_records_nothing` ok.*
- [x] Boundary and surfaces: `LinkKind` loses `organization` and `linkKind` its case;
      `organization_connect` and `organization_own_link` leave `host.ts`, `tauri.ts`,
      `router.ts` and `query.ts`; `organization-link.svelte`, the sync section's link block and
      the strings only it read go from both locales; `area.svelte.test.ts` finds no link block for
      the owner; `connect-screen.svelte.test.ts` finds no code-free path; `router.test.ts` pins
      the procedures.
      *Verified: `LinkKind` is invitation or machine on both sides; `useOrganizationLink`,
      `organization_own_link` and `dashboard.linkTitle` are absent from `apps/desktop/src`;
      `organization-link.svelte` is deleted; `area.svelte.test.ts` asserts no link block for
      the owner or an administrator; `connect-screen.svelte.test.ts` asserts no code-free
      path; `router.test.ts` pins the procedures; types regenerated with no drift.*
- [x] [[rules/credentials]], [[contexts/desktop/organization]] (the *Link* entry and the boundary
      paragraph) and 826's requirement 10 carry a second dated correction saying no link carries
      a legible credential and the owner's way back is the account; the context's sentence that
      a lock-out rotates the organization database is corrected as the research file found; the
      changeset sentence of ticket 06 naming the link as the recovery copy is rewritten; the index
      is regenerated.
      *Verified by reading: 2026-09-16 corrections in `rules/credentials.md`,
      `contexts/desktop/organization.md` (the *Link* entry, the boundary paragraph, and the
      rotation sentence corrected in place citing finding 5) and 826's requirement 10 and
      criterion 10; the changeset's first and fourth paragraphs no longer name the link as the
      recovery copy; `validate.mjs`: `262 artifacts checked, no failures`.*
- [x] `pnpm check`, `pnpm lint`, `pnpm test` and `cargo test` pass.
      *Verified in the run's worktree: `pnpm check` exit 0 (desktop `9303 FILES 0 ERRORS 0
      WARNINGS`), `pnpm lint` exit 0, `pnpm test` exit 0 (desktop `185 passed`); `cargo test`:
      `379 passed`.*

### 13 · feat(organization): the owner deletes the organization

Under the sync section's authority block the owner can delete the organization: a confirmation
on the form surface names what goes and takes the owner's password; then every workspace
database and the organization database are deleted on the owner's Turso account, this machine
forgets the organization, and every other machine, finding the organization gone at its next
launch, forgets it too and lands on the first screen. Nobody but the owner sees the control.

Traces requirement 18 of
[[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], and its criteria 18
and 12.

- [x] `sync/turso/platform.rs`: `DeletionIntent` gains `OrganizationDeletedByHuman`, and
      [[references/turso]]'s *Never run* names it as the third reason. `removal::delete_organization(store,
      session, platform, password, now)` is refused for anybody but the owner, re-opens the
      owner's vault with the password and refuses a wrong one before anything is touched, lists
      the workspaces from the replica, deletes each workspace database and then the organization
      database through `delete_database` with the new intent, forgets the organization on this
      machine as `disconnect` does and lets the consent go. Tests: as the owner, every workspace
      database and the organization database are deleted in that order with that intent and the
      machine holds nothing after; an administrator is refused with nothing deleted; a wrong
      password is refused with nothing deleted.
      *Verified 2026-09-16 on the effort branch: `DeletionIntent::OrganizationDeletedByHuman`
      in `platform.rs`, named in the Turso reference's *Never run* dated 2026-09-16;
      `removal::delete_organization` with
      `the_owner_deletes_every_workspace_then_the_organization_and_keeps_nothing` and
      `an_administrator_and_a_wrong_password_are_each_refused_before_anything_is_deleted` ok
      in `cargo test -- --test-threads=1` (`383 passed; 0 failed; 10 ignored`). Its signature
      is `(app_state, platform, password)`, since the forget needs the locks a `store` and a
      `session` would hold; see Notes.*
- [x] `forget.rs`: a machine whose launch pull is refused because the organization database no
      longer exists on the platform forgets the organization and lands on the first screen; the
      ticket establishes what libsql answers for a deleted database and keys the sign on it, or
      records in Notes that it cannot be told from a network fault and what a machine meets
      instead. A test pins whichever it is.
      *Verified: `platform::database_is_gone` matches a 404 alone, pinned against a loopback
      server answering 404, 401 and no status (`a_database_that_is_not_there` ok);
      `forget::forget_deleted_organization` runs once a launch in `state_of` (`a_launch...`
      test ok); the reference's *Failure handling* records that a real deleted database
      answering 404 was not run, since that would delete one.*
- [x] `command.rs` and `lib.rs`: `organization_delete(password)`, owner only; `host.ts`,
      `tauri.ts`, `router.ts` (`organization.delete` under the owner's procedures) and `query.ts`
      follow; `router.test.ts` pins it. The sync section's authority block draws an outline
      destructive control for the owner alone, opening a `FormSurface` of `heavy` weight whose
      body names what goes (every workspace's records and every member's way in, on every
      machine) and takes the password; `area.svelte.test.ts` finds the control for the owner and
      not for an administrator, and the confirmation with its sentence and its password field.
      *Verified: `organization_delete` in `command.rs` and `lib.rs`; `organization.delete` in
      `router.ts`, `useDeleteOrganization`, `delete-organization.svelte` beside
      `forget-account.svelte`; `router.test.ts`: `pass 14`; `area.svelte.test.ts`: 17 passed,
      the owner finds the control and, on press, the form surface with one password field and
      the sentence naming what goes; an administrator finds neither the control nor the
      authority legend.*
- [x] Every new or changed string is written in both locales; `pnpm check`, `pnpm lint`,
      `pnpm test` and `cargo test` pass; the changeset of ticket 03 is extended with one line.
      *Verified in the run's worktree: five keys in both locales, no types drift;
      `validate.mjs`: `266 artifacts checked, no failures`; `pnpm check` exit 0 (desktop `9304
      FILES 0 ERRORS 0 WARNINGS`), `pnpm lint` exit 0, `pnpm test` exit 0 (desktop `187
      passed`); `cargo test`: `383 passed`; the changeset carries the delete's line.*

### 14 · feat(organization): a link admits a machine to an account

An account is made without a link and holds no password until its first link is opened; one
act makes a link for an account, choosing its kind by the account's standing and refused while
a machine is signed in on it; resetting a password unsets it; the member's own second-machine
act is gone from the you section. The onboarding is unchanged: the first kind asks a password,
the second lands at the wall.

Traces requirements 19 and 20 of
[[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], and its criteria 19
(its Rust half), 20 and 12.

- [x] Rust: `invite::create_account(session, username, role, permissions, workspaces)` writes
      the row as `issue` does up to the link (generated vault password, `must_change_password`,
      the certificate where the role needs one) and no invitation row; `link::make_for(session,
      store, member_id, kdf, now) -> MadeLink { link, code, expires_at }` refuses with
      `PreconditionFailed` where `store::connected_machines` shows a machine signed in on the
      account, and otherwise builds an invitation-kind link with an `invitation` row for an
      account whose `must_change_password` is set and a machine-kind link with a `machine_link`
      row for one whose it is not; `invite::unset_password(session, member_id)` seals a fresh
      generated vault password and sets `must_change_password`; `machine::make` and the
      self-service act go, `machine::connect` and the table stay. Tests: an account made with no
      link is refused at the wall until its link is opened; a link for an unset account opens
      with a chosen password on a second store and lands signed in; one for a set account lands
      at the wall where the password admits; an account with a machine signed in is refused a
      link; a reset unsets and the next link asks a password; a second opening and an opening
      after seven days are refused.
      *Verified 2026-09-16 on the effort branch: `invite::create_account`,
      `invite::make_link`, `invite::unset_password` exist and `machine::make` is gone; `cargo
      test -- --test-threads=1`: `385 passed; 0 failed; 10 ignored`, with
      `an_account_is_made_with_no_link_and_its_first_link_sets_its_password`,
      `a_machine_signed_in_is_refused_a_link_and_a_reset_makes_the_next_one_ask_a_password`,
      `a_link_for_an_account_with_a_password_lands_at_the_wall_where_that_password_admits` and
      the machine kind's single-use, lapse and rewritten-row tests ok. At integration the gate
      was aligned with requirement 20's wording: an account whose password is not set is
      offered a link even while a machine is signed in; the test now proves it.*
- [x] `command.rs` and `lib.rs`: `member_create`, `member_link_make` (both `inviteMember`),
      `member_password_unset` (`resetPassword`); `member_invite`, `member_reset` and
      `machine_link_make` go; `host.ts`, `tauri.ts`, `router.ts`, `query.ts` follow
      (`useMakeMachineLink` goes); `router.test.ts` pins them. `another-machine.svelte` and its
      legend leave the you section; `area.svelte.test.ts` finds no link act there. The invite
      form becomes the account form (username, role, permissions, workspaces, no link result),
      and the handover block is what the link act's result shows, from wherever the members
      section calls it (ticket 15 draws the card; this ticket keeps `members.svelte` compiling
      against the new commands with its present rows).
      *Verified: `lib.rs` registers `member_create`, `member_link_make`,
      `member_password_unset` and no `member_invite`, `member_reset` or `machine_link_make`;
      `router.test.ts` lists `member.create`, `member.linkMake`, `member.unsetPassword` and no
      `machine.link`; `useMakeMachineLink` and `machine.link` absent from `apps/desktop/src`;
      `another-machine.svelte` and `invite-form.svelte` gone, `account-form.svelte` and
      `made-link.svelte` in their place; `area.svelte.test.ts`: `the you section offers no
      link act, and nothing on it hands a link over`.*
- [x] `connect-screen.svelte.test.ts` still shows the choose-password fields for an
      invitation-kind link and the wall for a machine-kind one; every string in both locales;
      `pnpm check`, `pnpm lint`, `pnpm test` and `cargo test` pass; the changeset of ticket 03
      is extended with one paragraph on the account and the one link.
      *Verified in the run's worktree: `connect-screen.svelte.test.ts` and
      `area.svelte.test.ts` `44 passed`; both locales, no types drift; `pnpm check` exit 0
      (desktop `9305 FILES 0 ERRORS 0 WARNINGS`), `pnpm lint` exit 0, `pnpm test` exit 0
      (desktop `186 passed`); the changeset carries the account-and-link paragraph.*

### 15 · feat(settings): the members section is a directory of accounts

The members section is a directory of record cards, one per account, the way domain records
are shown, for the owner and administrators; each card names the account and its standing and
carries its acts in the card's own menu; the owner's card is removed by nobody and edited by
nobody but the owner; an account is added from the foot on the form surface. The rows and the
row-actions block of ticket 07 are gone.

Traces requirement 19 of
[[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], and its criteria 19
and 12.

- [x] `organization/component/members.svelte` draws the cards `complex/component/directory.svelte`
      draws, over `design/block/record-card.svelte`, one per account: the username, the role,
      the workspaces held and one line of standing (password not yet set, no machine signed in,
      a machine signed in) from the members query joined to the register (a read the members
      query gains); the card's `href` opens the account's edit surface in the section
      (`?section=members&account=<id>`); the card's `actions` are, by the same gates as today:
      edit (rename, role and permissions, workspaces and access), make a link, reset the
      password, sign out everywhere, remove; the owner's card carries none of these for an
      administrator and is not drawn with a menu, and carries the owner's own edits for the
      owner; the foot carries `add an account`, for a holder of `inviteMember`, opening the
      account form on the form surface; the section's sentence says accounts are made and
      changed here. `packages/design/src/lib/block/row-actions.svelte` and its test go, and the
      strings only the rows read go from both locales.
      *Verified 2026-09-16 on the effort branch: `members.svelte` draws `RecordCard`s with
      `actsOn` building the menu, `data-member-standing` per card, `recordOf(page.url)`
      opening the record named in the address; `row-actions.svelte` and its test are gone;
      `organization_member_standings` is registered in `lib.rs` and `member.standings` pinned
      in `router.test.ts`; `cargo test`: `386 passed`, with
      `a_standing_is_the_password_and_the_register_read_together` ok; the Rust half of
      criterion 19 is ticket 14's
      `an_account_is_made_with_no_link_and_its_first_link_sets_its_password`.*
- [x] `members.svelte.test.ts` finds, with an administrator session, one card per account with
      its standing, the add control at the foot, every act present or absent on the card's menu
      by its gate, and the owner's card without a menu; with the owner's session the owner's
      card offers the owner's edits; with a member session the area's test finds no section.
      *Verified: `vitest run` over `members.svelte.test.ts` and `area.svelte.test.ts`: `39
      passed`, the members file alone 22, covering one card per account, each standing line,
      the `href`, the address opening the edit, the acts per gate, the owner's card empty for
      an administrator and `workspaces and access` alone for the owner, the link act following
      the standing, and the add control after the last card; the member session's case stays
      the area's `a section this reader is not offered draws the default section`.*
- [x] The section was run against the human's organization from the run's worktree and the
      human looked at it before this ticket is resolved; what they said is recorded under Notes.
      *Verified 2026-09-16: the dev build from the run's worktree against the human's own
      organization, three looks. First look: four findings (plain words on the menu, no
      self-edits, the owner's own card empty, the primary in a tray above the cards like the
      contracts view), fixed on the branch. Second look: "everything looks good for members",
      one finding (the workspace chips), fixed: one counted line and the menu's workspaces
      entry. Third look: "Looks right, resolve 15".*
- [x] Every string in both locales; `pnpm check`, `pnpm lint` and `pnpm test` pass; the
      changeset of ticket 03 is extended.
      *Verified in the run's worktree: the three standing lines and the section sentence in
      both locales, Arabic written; no types drift; `pnpm check` exit 0 (desktop `9304 FILES 0
      ERRORS 0 WARNINGS`), `pnpm lint` exit 0, `pnpm test` exit 0 (desktop `190 passed`); the
      changeset's members paragraph replaced with the directory's.*

### 16 · feat(settings): the workspaces section is a directory of workspaces

The workspaces section is a directory of record cards, one per workspace, on the shape the
members section takes: the name, whether it is the open one, this reader's access and how many
hold it; rename, members and delete on the card's menu by their gates; new workspace in a
tray above the cards, as the contracts view has it, for the owner holding the authority, the
refusal in its place for one who lost it; export
and import beneath under the legend naming the open workspace.

Traces requirement 21 of
[[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], and its criteria 21
and 12.

- [x] `organization/component/workspaces.svelte` draws one record card per workspace with the
      four facts, the card's `href` opening the workspace's edit surface in the section, the
      three acts on the card's menu in plain words by today's gates, the tray above the cards
      carrying `new workspace` for `canCreate` or the `refusal` sentence, the shape the members
      directory and the contracts view take, and the transfer beneath unchanged; the hover
      cluster and the `action` snippet go.
      *Verified 2026-09-16 on the effort branch: `workspaces.svelte` draws `RecordCard`s under
      `DirectoryTray` with the create control or the refusal as the tray's action; `grep` for
      `opacity-0` and the `action` snippet prints nothing; the card carries the name with one
      quiet mark on the open one (the filled disc the status cell uses, `open` as tooltip and
      screen-reader text) and the member count, nothing about access after the human's first
      look; the transfer beneath is untouched; `settings/section.ts` gained `WORKSPACE_PARAM`
      and `recordOf(url, param)`.*
- [x] `workspaces.svelte.test.ts` finds one card per workspace with its facts, the create
      control or the refusal in the tray, each act by its gate, and the transfer legend under
      the list naming the open workspace.
      *Verified: `vitest run src/lib/organization/tests/workspaces.svelte.test.ts`: `Tests 18
      passed (18)`, covering one card per workspace, the tray's legend and sentence, the
      create control in the tray and the refusal in its place, each act by its gate, the
      card's address opening its edit, exactly one open mark carrying its word and no access
      text, the transfer legend after the last card, and Arabic.*
- [x] The section was checked against the human's organization the way ticket 15's was, and
      what they said is under Notes.
      *Verified 2026-09-16 over two looks at the dev build from the run's worktree: after the
      first, "the workspace card record feels odd to carry 'full access' and 'open' in the way
      they are shown ... try showing it in a different elegant way", fixed as the quiet mark
      and no access line; a stale Vite module cache after the rebase made the settings page
      answer 500 until the dev server was restarted; then "Looks right, resolve 16".*
- [x] Every string in both locales; `pnpm check`, `pnpm lint` and `pnpm test` pass; the
      changeset of ticket 03 is extended.
      *Verified in the run's worktree: one new key in both locales, Arabic written, no types
      drift; `pnpm check` exit 0 (desktop `9305 FILES 0 ERRORS 0 WARNINGS`), `pnpm lint` exit
      0, `pnpm test` exit 0 (desktop `198 passed`); the changeset carries the workspaces
      line.*

### 17 · feat(organization): ownership is transferred by the owner

From an account's card the owner names it owner, with their own password. The organization's
signing key is unchanged and nothing is re-signed: its seed is sealed into the new owner's
vault, the roles swap, and the way back with the account opens the key from the seal where
there is one. The Turso authority stays with the account that consented, and the sync section
on the new owner's machine says so and offers the reconnect.

Traces requirement 22 of
[[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], and its criteria 22
and 12.

- [x] `store.rs`: `member` gains `owner_seed_sealed`, nullable, folded into the signed preimage
      only where present, so a row without it hashes exactly as before (a test verifies a row
      written before the column, and one written with it). `role::transfer_ownership(session,
      store, member_id, password)` is the owner's alone: re-opens the owner's vault with the
      password (a wrong one refuses before anything is written), obtains the seed (derived for
      the founder, unsealed from `owner_seed_sealed` for a transferee), seals it to the new
      owner's public key into their row, writes the new owner's row `owner` and the old owner's
      `administrator` with a certificate, signs both, and pushes. Everything that derives the
      owner's key from the vault (the sign-in's owner path, `setup::connect_existing`) reads the
      seal first and derives only where there is none. Tests: the transfer swaps the roles;
      every row still verifies against the unchanged key; the new owner connects a fresh machine
      with the account through `connect_existing` by the sealed seed; the old owner is an
      administrator who can no longer transfer; an administrator is refused; a wrong password is
      refused with nothing written.
      *Verified 2026-09-16 on the effort branch: `member.owner_seed_sealed BLOB` nullable and
      last; `authority::MemberAuthority` appends it with a length prefix only where present;
      `setup::owner_key_from` is the one seed read, used by `connect_existing`,
      `role::change_role` and `invite::write_account`; `role::transfer_ownership` at
      `role.rs:106`; `cargo test -- --test-threads=1`: `393 passed; 0 failed; 10 ignored`,
      with the preimage-before-the-column, the preimage-with-the-seal, the byte-exact vector,
      the swap with every row verifying, the old owner and an administrator refused, the
      certificate for the new owner, and the fresh machine connecting by the sealed seed all
      ok.*
- [x] `command.rs` and `lib.rs`: `member_transfer_ownership(member_id, password)`, owner only;
      `host.ts`, `tauri.ts`, `router.ts` (under the owner's procedures) and `query.ts` follow;
      `router.test.ts` pins it. The owner's own card menu gains `transfer ownership` opening a
      `FormSurface` of `heavy` weight naming what changes (they become an administrator, the
      other account the owner, and the Turso account stays theirs) and taking the password;
      `members.svelte.test.ts` finds it for the owner and not for an administrator.
      *Verified: `member_transfer_ownership` registered in `lib.rs`;
      `member.transferOwnership` pinned in `router.test.ts` (`pass 16`);
      `transfer-ownership.svelte` is a heavy form surface; `members.svelte.test.ts` and
      `area.svelte.test.ts`: `50 passed`, with the owner card offering the owner the transfer
      alone, none for an administrator, the surface naming what changes and taking the
      password, and a refusal marking it.*
- [x] The sync section's authority block, on a machine whose owner holds no authority, says
      the authority follows the account that consented and offers the reconnect that exists;
      `area.svelte.test.ts` finds the sentence for such an owner.
      *Verified: `an owner holding no authority is told the authority follows the account that
      consented` and its absence for an owner who holds it, in the same run; the context's
      *Authority* entry carries the dated correction and names `setup::owner_key_from`.*
- [x] Every string in both locales; `pnpm check`, `pnpm lint`, `pnpm test` and `cargo test`
      pass; the changeset of ticket 03 is extended with one line.
      *Verified in the run's worktree: both locales, Arabic written, `i18n-types.ts`
      regenerated after the merge with 16 and folded in; `validate.mjs`: `266 artifacts
      checked, no failures`; `pnpm check` exit 0 (desktop `9307 FILES 0 ERRORS 0 WARNINGS`),
      `pnpm lint` exit 0, `pnpm test` exit 0 (desktop `206 passed`); `cargo test`: `393
      passed`; the changeset carries the transfer's line.*

### 18 · chore(organization): the dead surface goes and the Arabic sweep exists

Nothing the branch left with no caller ships: the revoke command, procedure and hook, the
pending invitation shape on the web side, and the issuer-copy reader that only tests read are
gone. A locale test sweeps every Arabic key for an English string, which criterion 12 asks for
and no test did.

Traces requirement 12 of
[[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], and its criterion 12.
Cut by converge round one
([[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/evidence/research/converge-round-one]],
sections A (criterion 12) and D).

- [x] `useRevokeInvitation`, `invitation.revoke` in `router.ts`, the revoke in `tauri.ts` and
      `host.ts`, and the `invitation_revoke` command with its `lib.rs` line are removed; the Rust
      `invite::revoke` stays only if something in the shipping surface calls it, otherwise it
      goes with its tests. `PendingInvitation` and `MemberFacts.pending` leave `host.ts` and
      whatever mirrors them, and the Rust side stops answering them if nothing reads them.
      `invite::invitation_link`, read by tests alone, goes with those tests, and
      `invitation.sealed_secret`'s docstring says the column holds the issuer's copy for no
      reader yet. `router.test.ts` pins the procedures without `invitation.revoke`.
      *Verified 2026-09-16 on the effort branch: `grep` over `apps/desktop/src` and
      `apps/desktop/tauri/src` for `invitation_revoke`, `useRevokeInvitation`,
      `PendingInvitation` and `invitation_link` prints nothing; `invite::revoke_invitation`
      went with its tests since nothing shipping called it; two join and invite tests were
      reworked to reach the same state without the revoke, keeping the `Revoked` refusal's
      coverage; `invitation.sealed_secret` stays as a column with a docstring saying it has no
      reader yet; `router.test.ts` pins the procedures without `invitation.revoke`. At
      integration the unread `organization.dashboard.revoked` key was removed from both
      locales and `organization.join.replaced` rewritten to send the person to whoever keeps
      the accounts.*
- [x] `apps/desktop/src/lib/i18n/tests/` gains a test that walks every leaf of the Arabic
      locale and fails on a string whose letters are Latin outside a fixed allowance (product
      and brand names such as rentable and turso, placeholders in braces, punctuation and
      digits), and the same walk over the English locale fails on an Arabic letter; both pass.
      *Verified: `apps/desktop/src/lib/i18n/tests/script.test.ts` with three tests, the Arabic
      and English sweeps and one proving the detector bites; `node --import tsx --test
      src/lib/i18n/tests/*.test.ts`: `tests 18, pass 18, fail 0`; the allowance is
      `app.turso.tech`, `rentable`, `turso`, `developer`, `csv` and the phone mask, each with
      its sentence; no real slip in either locale.*
- [x] `pnpm check`, `pnpm lint`, `pnpm test` and `cargo test` pass; no changeset line, since
      nothing a person sees changes.
      *Verified in the run's worktree: `pnpm check` exit 0 (desktop `9308 FILES 0 ERRORS 0
      WARNINGS`), `pnpm lint` exit 0, `pnpm test` exit 0 (desktop `206 passed`); `cargo test
      -- --test-threads=1`: `391 passed; 0 failed; 10 ignored`; no changeset line.*

### 19 · docs(organization): what the branch falsified is corrected

Every sentence the effort made false in the organization context, the credentials rule, the
Turso reference and effort 826's spec carries a dated correction pointing here, and the
changeset describes what the branch does and nothing it undid.

Traces requirements 5 and 12 of
[[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], and its criteria 5
and 12. Cut by converge round one
([[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/evidence/research/converge-round-one]],
sections C and E1).

- [x] Each sentence section C1 to C4 of the converge file lists as false carries a dated
      correction (2026-09-16) in place, in the artifact's own voice, naming this effort: the
      context's "a member makes for their own next machine"; the credentials rule's "a reset"
      as a third kind of link; the Turso reference's "all this API did for it was create it
      once"; 826's requirements 5, 8, 9, 12, 14, 15, 17, 18 and 20, criteria 8, 15, 17 and 23,
      and its two risks. No sentence is rewritten as if it had always been true.
      *Verified 2026-09-16 on the effort branch at the cherry-pick: 826's spec carries
      seventeen lines dated 2026-09-16 (requirements 5, 8, 9, 12, 14, 15, 17, 18, 20, criteria
      8, 15, 17, 23, the two risks, and the two from ticket 12); the context's *Organization*
      entry and its boundary sentence on the owner's password, the credentials rule's three
      kinds, and the Turso reference's "create it once" each carry an italic correction naming
      effort 828 and the requirement, the old sentence left where it stood.*
- [x] `.changeset/a-link-needs-its-code.md`: the paragraph on the member's own second-machine
      act is removed; the you section's paragraph no longer says another machine sits under its
      own heading; the first paragraph names no reset link; every remaining paragraph is read
      against the tree and any other false clause is cut. The file reads top to bottom as one
      account of what the person meets.
      *Verified: `.changeset/a-link-needs-its-code.md` is ten paragraphs, the member's own
      second-machine paragraph gone, the you paragraph's heading clause cut, no reset link in
      the first paragraph, and four more false clauses cut on reading the tree (a card opens
      the account's edit; the owner's own card carries the transfer; a member makes no link;
      the walk asks the group; an unset account is offered a link regardless).*
- [x] `node .aep/scripts/index.mjs` and `node .aep/scripts/validate.mjs` are clean.
      *Verified in the run's worktree: `index.mjs` wrote the index unchanged; `validate.mjs`:
      `269 artifacts checked, no failures`; `pnpm lint` exit 0.*

### 20 · fix(organization): the review's correctness findings are fixed

Nine defects the correctness review found in the whole branch are closed where they live: the
seal binds the link's address; removal and reset withdraw a member's open links and a machine
link refuses a removed member; the register's window is bounded above; the connect screen
requires the code and says the right thing on each machine-link refusal; the link act is absent
until an account's standing is known and sign-out-everywhere frees the gate; a refused way back
leaves nothing on disk and the walk tells a refusal from a lost consent; the link act also
follows `resetPassword`; a member table written before the owner-seed column is forgotten at
launch by the repository's own sign; two tests assert behaviour rather than implementation.

Traces requirements 1, 14, 15, 17, 19 and 20 of
[[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], and its criteria 1,
14, 15, 17, 19, 20 and 12. Cut by review round one (its correctness findings 4 to 12), and by
the human's word on two things converge recorded.

- [x] `link.rs`: the payload's associated data binds the locator (organization id, verifying
      key, remote URL) beside the half's kind, id and expiry, so a seal lifted onto a link with
      another address opens nothing; a test rewrites `remoteUrl` on a sealed link and finds the
      code refused before any replica is opened; the module docstring's claim is then true.
      *Verified 2026-09-16 on the effort branch: `payload_context(locator, half)` binds six
      length-prefixed fields;
      `a_link_whose_address_was_rewritten_opens_nothing_with_the_right_code` ok in `cargo test
      -- --test-threads=1` (`396 passed; 0 failed; 10 ignored`); the link module's docstring
      corrected.*
- [x] `removal.rs` and `invite.rs`: retiring a member deletes their open `invitation` and
      `machine_link` rows, and a reset deletes their open machine links; `machine::connect`
      reads the member row and refuses a removed member by name before `connect::connect`;
      tests: a removed member's earlier machine link is refused and pulls nothing, a reset
      member's is refused.
      *Verified: `retire_member` deletes open invitation and machine-link rows,
      `reseal_account` the machine links; `machine::connect` refuses a removed member before
      `connect::connect` with `RefusalReason::Revoked`;
      `a_link_made_before_a_removal_admits_nobody_and_records_nothing` and
      `a_link_made_before_a_reset_admits_nobody_afterwards` ok. The credential is inside the
      link, so the replica is opened before any row can be judged; the refusal records
      nothing.*
- [x] `store::connected_machines` counts a row only where `seen_at` lies within the window on
      both sides; a row dated in the future does not count; a test pins it.
      *Verified: `"seen_at" > ? AND "seen_at" <= ?`;
      `a_machine_seen_in_the_future_does_not_count_as_connected` ok.*
- [x] `connect-screen.svelte` requires six characters on every link (no zero-length path) and
      its test finds no code-free path; `machine.rs`'s three refusal sentences say what is true
      (a new link comes from whoever keeps the accounts; a consumed machine link does not say
      this machine is connected; re-opening a link on the machine that used it is refused as
      already opened, not as held); `connect.ts` and the screen's test follow.
      *Verified: `hasCode` is `code.length === CODE_LENGTH`; `machine_link_refused` sends the
      person to whoever keeps the accounts; re-opening on the machine that spent the link is
      refused as consumed with no mention of disconnecting; the screen's refused step carries
      `wasConnecting` and offers no wall on the machine path; `connect-screen` 28 passed,
      `connect.test.ts` 15 passed.*
- [x] `members.svelte`: the link act is absent while the standings are loading or failed, and
      present only where the standing allows; `session::end_sessions_elsewhere` (or its command)
      clears the member's rows in the register so the gate follows the sign-out; tests pin both.
      *Verified: `linkable` is false for a null standing and the members test asserts the act
      absent with no standings; `store::clear_member_from_machines` is called by
      `session::end_member_sessions`, the card's sign-out-everywhere, which is the act that
      reaches the gate; the you section's `end_elsewhere` was left, since its machine is
      legitimately still signed in.*
- [x] `setup::connect_existing`: every refusal after the pull removes the replica it pulled
      (the `leave_nothing` shape), and the walk tells a refusal that kept the consent from one
      that let it go by the error's code rather than by whether the authority is held; tests
      pin a wrong-password refusal leaving no replica and a network failure keeping the consent.
      *Verified: every refusal past the replica open in `connect_existing` drops the replica
      and `leave_no_replica` removes the files, every arm returning the error it returned
      before; `refusalAfterFailedConnect` keys on the error's code and the route no longer
      refetches state; the Rust test asserts no replica and the consent intact on a wrong
      password, `setup.test.ts` the network case.*
- [x] `invite::make_link` is offered to a holder of `inviteMember` or `resetPassword`, and the
      router follows; `router.test.ts` pins it. The spec's risk on `resetPassword` is struck
      with a dated note.
      *Verified: `permission::require_any`, `make_link` accepting either act,
      `procedure.permittedAny('inviteMember', 'resetPassword')` in the router with
      `router.test.ts` adding a `resetPassword`-only caller; the spec's risk struck with a
      dated note.*
- [x] `forget.rs` gains the sign for a `member` table without `owner_seed_sealed`, read from
      `PRAGMA table_info` like the two member signs it joins, forgetting the organization at
      launch and landing on the first screen; a test writes such a replica and finds it
      forgotten; the plan's Migration says so.
      *Verified: `OldShape::MemberWithoutOwnerSeed` read from `columns_of("member")`, the
      fixture gaining the column, a replica without it forgotten and its files swept; the
      plan's *Migration* says so.*
- [x] `members.svelte.test.ts` no longer reads a component's source for its weight and both
      directory tests prove "no hover" through rendered behaviour rather than a class name.
      *Verified: the transfer surface's weight is read off the rendered
      `[data-slot=form-surface]`; both directory tests prove no hover through the trigger
      being visible, unhidden, and answering a click with no pointer over the card; the two
      remaining `opacity-0` mentions are comments saying what the tests used to read.*
- [x] `pnpm check`, `pnpm lint`, `pnpm test` and `cargo test` pass; the changeset of ticket 03
      carries no new paragraph, since nothing here is a capability.
      *Verified in the run's worktree: `pnpm check` exit 0 (desktop `9308 FILES 0 ERRORS 0
      WARNINGS`), `pnpm lint` exit 0, `pnpm test` exit 0 (desktop `207 passed`); `cargo test`:
      `396 passed`; no changeset paragraph.*

### 21 · chore(organization): the review's standards findings are fixed

The branch passes the formatter, every sentence the review found false in a rule, a plan, a
docstring or an older changeset carries a correction, the connect screen marks a refusal on its
field, the record card's new props are tested in the package, the effort's changeset is a minor
release, and no name or key says "account" for a member or duplicates a term another key holds.

Traces requirement 12 of
[[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], and its criterion
12. Cut by review round one (its standards findings 1 to 8 and 10 to 12; 9 accepted by the
human).

- [x] `cargo fmt --check` from `apps/desktop/tauri` prints nothing; the run touches only the
      hunks this branch introduced (every one of the 26 the review counted was the branch's).
      *Verified 2026-09-16 on the effort branch: `cargo fmt --check` from `apps/desktop/tauri`
      prints nothing; the child checked each of the six files byte-identical to `HEAD` once
      whitespace and commas are stripped, so the run is formatting alone (the two `link.rs`
      hunks had already gone with an earlier ticket, so 24 rather than 26).*
- [x] `.aep/rules/api-layer.md` carries a dated correction restating the count of public
      procedures and naming the three this effort added; 826's spec's requirement 16, criterion
      16 and criterion 9 carry dated corrections; the plan's sentence that the register has one
      caller is corrected; the four Rust docstrings the review named (`command.rs` on the
      legible link and on the join link, `join.rs` on the organization's own link, `mod.rs` on
      the member's own link) say what is true.
      *Verified by reading: `rules/api-layer.md` corrected to fourteen with the three named
      and dated 2026-09-16; 826's spec carries twenty dated lines including requirement 16,
      criterion 16 and criterion 9; the plan's caller sentence now says one of three callers
      (`make_link`, `standings`, the gate; the review's five counted test sites); the four
      docstrings in `command.rs`, `join.rs` and `mod.rs` and `delete_open_machine_links_of`'s
      say what is true. At integration four more the child noticed were corrected: `store.rs`
      (two), a `join.rs` test comment, and the first screen's two comments naming a reset
      link.*
- [x] `connect-screen.svelte` marks a field refusal on the field with `Field.Error` and draws
      no summary callout for it; its test follows.
      *Verified: `connect-screen.svelte` draws `Field.Error` on the link and code fields and
      no callout for a field refusal (its callouts are the shell's alone);
      `connect-screen.svelte.test.ts`: 28 passed with the three refusal tests reading the
      field.*
- [x] The four unreleased changesets from 826 that describe retired behaviour are corrected in
      place to what the release will ship; `.changeset/a-link-needs-its-code.md` is `minor`.
      *Verified: the four 826 changesets rewritten in place to what ships;
      `a-link-needs-its-code.md` is `minor`; no em dash or curly quote in any added line
      outside `.aep/`.*
- [x] `packages/design/src/lib/block/tests/record-card.svelte.test.ts` covers `disabled` and
      `attributes`.
      *Verified: `record-card.svelte.test.ts` covers `disabled` (drawn, `aria-disabled`, not
      firing, on both routes) and `attributes` (reaching the entry verbatim): 6 passed, design
      `61 passed` in the run.*
- [x] `settings/section.ts`'s record parameter and the two keys name a member, not an account,
      with `i18n-types.ts` regenerated; the two "your password" keys and the second "link" key
      draw the key that already holds the term; the locale tests pass.
      *Verified: `RECORD_PARAM = 'member'` and the card's address
      `?section=members&member=<id>`; `memberTitle` and `addMember` in both locales; the two
      password keys and the dashboard's link key removed, their readers drawing
      `organization.setup.passwordLabel` and `organization.join.linkLabel`; types regenerated
      with no drift; the locale tests pass.*
- [x] `pnpm check`, `pnpm lint`, `pnpm test` and `cargo test` pass; `node .aep/scripts/index.mjs`
      and `validate.mjs` are clean.
      *Verified in the run's worktree: `pnpm check` exit 0 (desktop `9309 FILES 0 ERRORS 0
      WARNINGS`, design `2807`), `pnpm lint` exit 0, `pnpm test` exit 0 (desktop `210
      passed`); `cargo test -- --test-threads=1`: `400 passed; 0 failed; 10 ignored`;
      `validate.mjs`: `275 artifacts checked, no failures`.*

### 22 · feat(organization): ownership is handed over in two acts, and the directory re-keys

The owner offers ownership from the account's card to an account whose password is set, and
can withdraw it; the offered member accepts from their you section with their password, and
the organization key becomes the one their vault derives: every certificate is re-issued and
every owner-signed row re-signed under it, a succession record signed by the old key over the
new lets every other machine pin the new key, and the roles swap. The way back with the account
is then the owner's password alone, founder or transferee, and the old owner is refused.

Traces requirement 22 of
[[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], and its criteria 22
and 12. Reopened at review round one from ticket 17, whose offer half it keeps.

- [x] `store.rs`: `succession`, the tenth table, `(id, offered_member_id, offered_by,
      offered_at, old_verifying_key, new_verifying_key, accepted_at, signature)`, the offer
      signed by the current key and the completion by the old key over the new; reads and
      writes beside it; the nine-tables test becomes ten. `role::offer_ownership(session, store,
      member_id, password)` refuses a non-owner, an unset account, a removed account and self,
      seals the seed as ticket 17 does and writes the offer; `role::withdraw_offer` deletes it
      and clears the seal. `role::accept_ownership(session, store, held, password)` on the
      offered member's machine: derives the new key from their vault, unseals the old seed and
      refuses unless the key it derives is the one this machine pinned, re-issues every
      certificate under the new key with the same signing keys and ids, re-signs every row the
      old owner signed, writes the organization row's new verifying key, completes the
      succession signed by the old key over the new, swaps the roles (the old owner an
      administrator with a certificate), clears the seal, pins the new key in this machine's
      record and session, and pushes. `setup::connect_existing` derives the key from the
      password alone and reads no seal; `setup::owner_key_from` and its seal branch go.
      `organization_state_get` (and the session's read) on a machine whose pinned key no longer
      verifies the rows reads the succession, verifies the new key under the pinned one, pins it
      and re-reads; a machine that pinned neither refuses as today. Tests: the criterion's list,
      each by name.
      *Verified 2026-09-16 on the effort branch: `TABLES: [&str; 10]` with `succession`
      created on open like every table; `role::offer_ownership`, `withdraw_offer`,
      `accept_ownership`, `follow_succession`; `transfer_ownership` and `owner_key_of` gone;
      `setup::owner_key_from` one derivation with no seal branch; `cargo test --
      --test-threads=1`: `400 passed; 0 failed; 10 ignored`, with the eight named tests ok
      (the offer refused for an unset, removed, own and non-owner target; the acceptance
      re-keying with every row and certificate verifying; a second store following the
      succession; the new owner connecting a fresh machine by password alone; the founder
      refused as an administrator; a planted seal refused; the withdrawal clearing the offer
      and seal; two successions followed).*
- [x] `command.rs` and `lib.rs`: `member_offer_ownership(member_id, password)` and
      `member_withdraw_offer()` (owner), `ownership_accept(password) -> OrganizationState` (the
      offered member); `member_transfer_ownership` goes; `host.ts`, `tauri.ts`, `router.ts` and
      `query.ts` follow; `router.test.ts` pins them. The owner's own card offers `hand over
      ownership` opening the heavy surface ticket 17 built, reworded to say the other person
      accepts on their machine, and `withdraw the offer` while one stands; the you section, for
      the offered member, draws under its own legend one sentence naming the offer and an
      `accept ownership` act on a heavy form surface taking the password; `members.svelte.test.ts`
      and `area.svelte.test.ts` follow.
      *Verified: `member_offer_ownership`, `member_withdraw_offer`, `ownership_accept`
      registered in `lib.rs` and `member_transfer_ownership` gone; `router.test.ts` pins
      `member.offerOwnership`, `member.withdrawOffer`, `ownershipAccept`;
      `offer-ownership.svelte` is the renamed heavy surface; the you section draws the offer
      under its own legend with `accept ownership`; `pnpm test`: desktop `210 passed`.*
- [x] The organization context's *Chain* and *Authority* entries carry a dated correction
      saying the key is the current owner's derivation and how a succession is followed; the
      changeset's transfer paragraph is rewritten to the two acts.
      *Verified: the context's *Chain* and *Authority* entries carry 2026-09-16 corrections
      (37 added lines); the changeset's transfer paragraph is the two acts; `validate.mjs`:
      `275 artifacts checked, no failures`.*
- [x] Every string in both locales; `pnpm check`, `pnpm lint`, `pnpm test` and `cargo test`
      pass.
      *Verified in the run's worktree: both locales, `i18n-types.ts` regenerated and folded
      in; `pnpm check` exit 0 (desktop `9309 FILES 0 ERRORS 0 WARNINGS`), `pnpm lint` exit 0,
      `pnpm test` exit 0; `cargo test`: `400 passed`.*

### 23 · feat(settings): a member's role, permissions and workspaces are one sheet

Opening a member's card, or edit on its menu, opens one sheet of three sections: the role, a
chooser with a sentence per role; also allowed, for a member only, an additive list of the acts
they were widened by, each a sentence, grouped by people and workspaces, added from a chooser
and removed from the list; workspaces, one row per workspace with a named access level and
its sentence. What each role may do is a read-only table opened from the members tray. The
menu's change-role and workspaces entries leave. The roles, the acts, the widening rules and
who may change what are unchanged.

Traces requirement 23 of
[[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], and its criteria 23
and 12.

- [x] `organization/component/member-sheet.svelte` is a `FormSurface` of `light` weight
      replacing `role-dialog.svelte` and `access-dialog.svelte`, opened by the members section
      from a card's address and its `edit` entry; its three sections are the role `Select` with
      a sentence per item (the owner's role never offered; the reader's own card and the
      owner's card open no sheet), the also-allowed list for a member (each held act a
      sentence with a remove control, under people and workspaces; one add control opening a
      chooser of the acts not held with the same sentences, an act that signs rows offered to
      the owner alone), and the workspaces rows with the two levels as a `Select` with a
      sentence each; save runs the change-role, widening and grant acts that exist in one
      handler, a refusal marking its section; the menu loses `change role` and `workspaces`
      and gains `edit`. `organization/component/role-table.svelte` is read-only, opened from
      the tray by a quiet control beside add, one row per act with its sentence and a column
      per role, the acts nobody can be given listed under the owner with the reason.
      *Verified 2026-09-16 on the effort branch: `member-sheet.svelte` is a light
      `FormSurface` of three sections opened from the card's address and its `edit` entry;
      `role-table.svelte` is read-only and opened from the tray; `role-dialog.svelte` and its
      test are gone; `access-dialog.svelte` stays because the workspaces section draws it for
      a workspace's members, its docstring saying so, and the sheet imports its types; the
      workspaces rows keep the three stored levels, each with a sentence, since dropping the
      third would remove taking a grant back.*
- [x] `member-sheet.svelte.test.ts` and `members.svelte.test.ts` find the three sections, a
      sentence per role and per act, the chooser adding an act, no also-allowed section for
      an administrator, the save calling the three acts with what was chosen and a refusal
      marking its section, the menu without the two entries and with edit, the owner's and the
      reader's own card opening nothing, and the tray's control opening the table.
      *Verified: `vitest run` over `member-sheet.svelte.test.ts` (17) and
      `members.svelte.test.ts` (35): `52 passed`, covering the three sections, a sentence per
      role and per act, the chooser adding and the remove taking back, the administrator's one
      line in place of also-allowed, one save handing back the role, the permissions and only
      the changed grants, a refusal marking its section, the menu with `edit` and without the
      two entries, the owner's and the reader's own card opening nothing, and the tray opening
      the table.*
- [x] The section was run against the human's organization from the run's worktree and the
      human looked at the sheet and the table before this ticket is resolved; what they said
      is under Notes.
      *Verified 2026-09-16 over three looks at the dev build from the run's worktree against
      the human's organization: the first look asked for the edge panel instead of the dialog
      and the directory's shape inside it ("member edit form from dialog to sheet; also
      redesign the form still feels odd; what i'm looking for is the same design at top
      controls then records below directory"); the second found the also-allowed list off on
      all four readings offered (too much for a short list; adding one at a time fiddly; reads
      like a second permissions form; the words unclear), and it became "beyond their role", a
      plain list of sentences with an x each, one picker ticking several acts, and act
      sentences of the shape "can invite members"; the third: "Looks right, resolve 23".*
- [x] Every sentence in both locales, the Arabic written, under keys that keep one term to
      one key; `pnpm check`, `pnpm lint` and `pnpm test` pass; the changeset of ticket 03 is
      extended with one paragraph.
      *Verified in the run's worktree: every sentence in both locales, the Arabic sweep
      passing; five keys retired and two renamed to say member; types regenerated with no
      drift; `pnpm check` exit 0 (desktop `9312 FILES 0 ERRORS 0 WARNINGS`), `pnpm lint` exit
      0, `pnpm test` exit 0 (desktop `223 passed`); `cargo fmt --check` clean; the changeset
      carries the sheet's paragraph.*

### 24 · fix(organization): the organization schema completes itself after a pull

A machine that pulls an organization made by an earlier build creates, through the sync
connection, every table the schema names that the replica lacks, and pushes it, so the
organization on Turso gains the table for everybody and no launch fails on a table this build
knows and the organization does not. A replica holding every table writes nothing.

Traces requirements 14, 15 and 22 of
[[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], and its criterion 12.
Cut 2026-09-16 from the human's test: their organization, made by a build before ticket 22,
answered `no such table: succession` at every launch, because the schema is issued once on the
machine that creates the organization and every other machine receives it as pages; a table
added later reached nobody. Ticket 22's builder raised it and the orchestrator dismissed it on
the assumption that the schema runs on every open; it does not.

- [x] `OrganizationStore::pulled` completes the schema after a successful pull through
      `complete_schema`, which reads the tables the replica holds and executes the `CREATE TABLE
      IF NOT EXISTS` of each one `TABLES` names that is absent, answering whether any was, and
      pushes where one was; a test opens a replica holding the first nine statements, finds the
      tenth created and reported, and a second completion reporting nothing.
      *Verified 2026-09-16 on the effort branch: `OrganizationStore::pulled` calls
      `complete_schema` after a successful pull and pushes where a table was created;
      `complete_schema` reads `tables()` and executes the `CREATE TABLE IF NOT EXISTS` of each
      name in `TABLES` that is absent;
      `a_replica_lacking_a_table_the_schema_names_gains_it_and_says_so` opens a replica
      holding the first nine statements, finds the tenth created and reported, and a second
      completion reporting nothing.*
- [x] `cargo test`, `cargo fmt --check`, `pnpm check`, `pnpm lint` and `pnpm test` pass; the
      plan's *Migration* says the schema completes after a pull.
      *Verified in the run's worktree: `cargo test -- --test-threads=1`: `401 passed; 0
      failed; 10 ignored`; `cargo fmt --check` prints nothing; `pnpm check` exit 0 (desktop
      `9312 FILES 0 ERRORS 0 WARNINGS`), `pnpm lint` exit 0, `pnpm test` exit 0; the plan's
      Migration carries the dated correction.*

### 25 · feat(settings): the settings area has four sections

The settings area has four sections named for what they hold: general (general, updates,
diagnostics), account (the you blocks), organization (the members directory, the Turso account
block, deleting the organization), workspaces (the directory with export and import). Every
address naming a retired section opens the section that holds it, every link into the area
names the new one, and the gates stay as they were.

Traces requirement 24 of
[[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], and its criteria 24
and 12.

- [x] `settings/section.ts`: `SettingsSection` is `general | account | organization |
      workspaces`, with a map from each retired name (`you`, `members`, `sync`, `updates`,
      `diagnostics`) to the section that holds it, read by `withSection` and by the area's
      address reading; `DEFAULT_SECTION` stays general; `section.test.ts` asserts the map and
      that a retired name resolves.
      *Verified 2026-09-16 on the effort branch: `SETTINGS_SECTIONS` is the four,
      `SECTION_HOLDING` maps the five retired names, read by `holdingSection`, `withSection`
      and `sectionOf`; `DEFAULT_SECTION` unchanged; `section.test.ts` in the node run of 33
      passing.*
- [x] `settings/component/area.svelte` draws the four: general with the general blocks, then
      updates and diagnostics under their own legends; account with the you blocks; organization
      with the members directory, then the authority block and the delete; workspaces with the
      directory and the transfer beneath; every gate keeps its prop, so a member's organization
      section draws what the sync section drew for a member and no directory; the four names in
      both locales under `settings.section`, the retired names removed, `i18n-types.ts`
      regenerated; the rail's row and every other link into the area names a live section.
      *Verified: the area draws the four (general with updates and diagnostics under their own
      legends; account with the you blocks; organization with the directory where the reader
      administers a row, the sync status, the authority block and the delete, and the
      disconnect; workspaces with the directory and the transfer); the four names in both
      locales and the five retired keys gone, types regenerated with no drift; the rail's row
      still `withSection('workspaces')`; `pnpm check` exit 0.*
- [x] `area.svelte.test.ts` finds each section's blocks by their marks and none of the others,
      the retired addresses opening the right section, the member session's organization section
      without the directory or the account block, and the rail's workspaces row leading to the
      workspaces section.
      *Verified: `area.svelte.test.ts` 24 passed with `workspace-menu.svelte.test.ts` and
      `members.svelte.test.ts` alongside, 66; each section by its marks and the absence of the
      others, the five retired addresses, the member session's organization section with no
      directory and no account block, the rail's row.*
- [x] The area was run against the human's organization from the run's worktree and the human
      looked at the four sections before this ticket is resolved; what they said is under Notes.
      *Verified 2026-09-16 over two looks at the dev build from the run's worktree: after the
      first, "within the sections and tabs organize the elements in logical order", and the
      blocks were ordered (the offer first in account; sync status, the Turso account, the
      directory, then disconnect and delete under one "leaving" heading in organization); then
      "all good", with the sync block's look raised as a sidenote that became requirement 25
      and ticket 26.*
- [x] `pnpm check`, `pnpm lint` and `pnpm test` pass; the changeset of ticket 03 is extended
      with one paragraph.
      *Verified in the run's worktree: `pnpm check` exit 0 (desktop `9312 FILES 0 ERRORS 0
      WARNINGS`), `pnpm lint` exit 0, `pnpm test` exit 0 (desktop `228 passed`); the changeset
      carries the sections' paragraph.*

### 26 · feat(settings): the sync block says a fact

At the top of the organization section one block says, in a sentence, where this machine
stands with the organization on Turso: up to date with when it last reached Turso, reached once
with that moment, or one of the standings that need something, said as what needs doing with
the sentence and control that exist for it; one "check now" control; no badge, no status word
alone, and the word "sync" nowhere a person reads. The moment of the last replication that went
through is recorded on this machine.

Traces requirement 25 of
[[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], and its criteria 25
and 12.

- [x] Rust: the sync store records `last_reached_at` where a pull or push completes, and
      `RemoteSyncState` answers it as `lastReachedAt: number | null`, absent before any went;
      `host.ts` and `tauri.ts` follow; a Rust test finds it written after a completed
      replication and absent before.
      *Verified 2026-09-16 on the effort branch: `RemoteSyncStore.last_reached_at:
      Option<i64>`, persisted, cleared on forget, written through `sync::note_reached` by the
      replicate command's both arms, the push, and the sign-in pull;
      `RemoteSyncState.lastReachedAt: number | null` in `host.ts`; `cargo test --
      --test-threads=1`: `403 passed; 0 failed; 10 ignored`, with
      `the_moment_of_the_last_replication_that_went_through_is_recorded_and_absent_before` and
      `a_record_written_before_the_moment_existed_reads_with_none` ok; `cargo fmt --check`
      clean.*
- [x] `organization/component/standing.svelte` replaces `workspace/component/sync.svelte` at
      the top of the organization section: one sentence from the standing and the moment
      (relative where recent, the date where not, through the application's existing date
      formatting), and beneath it only what the standing calls for (the account refusal's
      sentence and the owner's dashboard control; the credential refusal's sentence; the
      reconnect where the machine holds no authority; the fault's sentence), then one outline
      `check now` control that runs the sync mutation; the badge, its status words, the `sync`
      verb and the workspace sentence go from both locales; the area's test and a
      `standing.svelte.test.ts` assert one sentence per standing with the moment, the control,
      no badge, and no element carrying the word "sync"; the old test goes.
      *Verified: `organization/component/standing.svelte` first in the organization section
      and `workspace/component/sync.svelte` gone; one sentence per standing (`up to date,
      checked 2 minutes ago`; `last reached turso on <date>`; `up to date`; the three that
      need something), then only what the standing calls for, then `check now`; no badge, no
      `syncNow`, `syncStatus*` or `syncDescription` key; `standing.svelte.test.ts` and
      `area.svelte.test.ts`: 37 passed, asserting per standing and locale one sentence, the
      control, no badge, no "sync".*
- [x] The section was run against the human's organization from the run's worktree and the
      human looked at the block before this ticket is resolved; what they said is under Notes.
      *Verified 2026-09-17 over three looks at the dev build from the run's worktree: the
      legend and purpose sentence after the first, the control renamed "sync" after the
      second, then "Looks right, resolve 26".*
- [x] Every sentence in both locales, the Arabic written; `pnpm check`, `pnpm lint`,
      `pnpm test` and `cargo test` pass; the changeset of ticket 03 is extended with one line.
      *Verified in the run's worktree: every sentence in both locales, Arabic written, the
      locale sweep passing (19); at integration three sentences still naming the retired sync
      section and the workspace toast were corrected in both locales; `pnpm check` exit 0
      (desktop `9313 FILES 0 ERRORS 0 WARNINGS`), `pnpm lint` exit 0, `pnpm test` exit 0
      (desktop `241 passed`); the changeset carries the block's line.*

### 27 · fix(organization): the handover holds at its seams

After a handover the founder's open session is an administrator's, on every gate and in what it
signs; a removed or signed-out-everywhere account cannot accept an offer; a machine closed or
open across the handover follows the succession at its next launch or heartbeat and keeps its
session; a withdrawal that finds the offer accepted is refused; the link act on a member's card
follows `resetPassword` as the router does; and a machine that never reached Turso does not
say it is up to date.

Traces requirements 20, 22 and 25 of
[[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], and its criteria 20,
22, 25 and 12. Cut by review round two (its correctness findings 1 to 5 and question 7,
resolved by the human).

- [x] `command::succession_followed` (and the resume's follow) re-reads the session's own row
      after pinning the new key, so `session.role` and `session.permissions` are the row's and
      the founder's session is an administrator's; every place that signs with
      `owner_key_from(&session.secret)` for a certificate (`invite.rs`, `role.rs`) signs only
      where the session's row is the owner's under the pinned key, refusing otherwise by name.
      Tests: after an acceptance elsewhere and a state read, the founder's session is refused
      `organization_delete` and a `member_create` of an administrator, and a certificate it did
      issue before the read is refused rather than written; the directory still verifies on
      every machine.
      *Verified 2026-09-17 on the effort branch: `session::repin` re-reads the session's row
      after `follow_succession`, `command::followed` calling both from the state read and the
      heartbeat; `role::organization_key_of` derives and refuses with `NOT_THE_KEY_IN_FORCE`
      where the derived key is not the pinned one, and `write_account` and `change_role` sign
      through it; `the_founders_open_session_is_an_administrators_after_a_handover_elsewhere`
      and `a_session_whose_vault_does_not_derive_the_pinned_key_certifies_nobody` ok in `cargo
      test -- --test-threads=1` (`409 passed; 0 failed; 10 ignored`).*
- [x] `role::accept_ownership` refuses an accepting row that is removed, or whose session epoch
      no longer admits the session (signed out everywhere), by name; `retire_member` deletes the
      member's standing succession row and clears their seal. Tests: offer to Ada, remove Ada,
      Ada's acceptance is refused and the founder stays owner; the same after sign-out-everywhere.
      *Verified: `accept_ownership` reads its row through `session::acting_row`, refusing a
      removed row and one whose epoch no longer admits; `retire_member` deletes the standing
      succession and clears the seal;
      `a_removed_or_signed_out_everywhere_account_cannot_accept_the_offer` ok.*
- [x] The launch's resume and the heartbeat follow the succession after the pull, not before:
      a machine closed across the handover launches, pulls, follows, and resumes its session
      under the new key with no sign-out; a machine open across it follows on the heartbeat that
      pulls the re-keyed rows. Tests for both launch paths.
      *Verified: the pull and its check moved out of `session::resumed`; the resume stores the
      session then runs `command::ended_elsewhere`, which follows the succession and re-pins
      where the check refuses after the pull;
      `a_machine_closed_across_a_handover_launches_signed_in_under_the_new_key` and
      `a_machine_open_across_a_handover_follows_it_on_the_heartbeat` ok. The tests' two stores
      share one file with no remote, so the launch test cannot stage a stale replica; the
      heartbeat test discriminates and the launch runs that routine.*
- [x] `role::withdraw_offer` refuses by name where the succession row it finds after its pull is
      completed; a test pins it.
      *Verified: `withdraw_offer` refuses with `THE_OFFER_WAS_ACCEPTED` where the succession
      it finds after the pull is completed under the session's key;
      `a_withdrawal_that_finds_the_offer_accepted_is_refused_by_name` ok.*
- [x] `members.svelte`'s link act is offered to a holder of `inviteMember` or `resetPassword`,
      the area computing the gate from both; `members.svelte.test.ts` pins `canReset` alone
      offering the link.
      *Verified: `members.svelte` gates the link act on `canLink = canInvite || canReset`;
      `members.svelte.test.ts` with `canReset` alone offers `link`, `unset-password`,
      `end-sessions`.*
- [x] `sync-status.ts` answers a standing for a machine that never reached Turso ("not yet
      reached turso" or the plainer sentence in both locales) rather than up to date, and the
      standing block and its tests follow.
      *Verified: `SyncStatus` gains `neverReached` after the three refusals, drawn as `this
      machine has not reached turso yet` in both locales; `sync-status.test.ts`,
      `standing.svelte.test.ts` and `area.svelte.test.ts` follow (72 passed across the three
      component files).*
- [x] `pnpm check`, `pnpm lint`, `pnpm test` and `cargo test` pass; `cargo fmt --check` prints
      nothing; no changeset line, since nothing here is a new capability.
      *Verified in the run's worktree: `pnpm check` exit 0 (desktop `9313 FILES 0 ERRORS 0
      WARNINGS`), `pnpm lint` exit 0, `pnpm test` exit 0 (desktop `241 passed`); `cargo test`:
      `409 passed`; `cargo fmt --check` prints nothing; no changeset line.*

### 28 · docs(organization): what the last six tickets falsified is corrected

Every sentence tickets 20 to 26 made false in the organization context, in governed source
text, in Rust docstrings, in the changesets and in the plan carries a correction; the one
duplicate-term key the handover reintroduced draws the existing key; the word "account" for
the reader's own section is recorded as the spec's exception on 826's spec and on the locale
guard; and the settings directories' card opening a sheet is recorded on the interface rule as
the accepted deviation.

Traces requirements 5, 12, 23 and 24 of
[[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], and its criterion 12.
Cut by review round two (its standards findings 1 to 6 and 8; 7 accepted by the human and
recorded here).

- [x] `.aep/contexts/desktop/organization.md` carries dated corrections (2026-09-17) for the
      table count (ten, with `succession`), the owner's key derivation (one derivation, no seal
      read; the round-one paragraph stands and the older sentence is corrected), the link act's
      gate (`inviteMember` or `resetPassword`), and every mention of the sync and you sections
      (organization and account now); 826's spec's requirement 20 correction likewise on the
      gate.
      *Verified 2026-09-20 on the effort branch: the organization context carries dated
      corrections for ten tables with `succession`, one derivation reading no seal, the link
      act on `inviteMember` or `resetPassword`, and the sync and you sections named as
      organization and account; 826's requirement 9 correction carries the two-permission
      gate.*
- [x] Governed source text: the refusal in `session.rs` pointing at the you section says the
      account section; `settings/section.ts`'s docstring says four sections and its note on the
      word "account" says the section is the exception; `command.rs`'s reconnect sentence names
      the organization section; `standing.svelte`'s docstring and the locale comment say the
      word "sync" lives on the control alone. The four stale Rust docstrings (`password.rs` on
      the reset, `invite.rs` on the never-expiring credential and the reset, the two `join.rs`
      fixture comments) say what is true.
      *Verified: `session.rs`'s refusal names the account section; `section.ts` says four
      sections and names `settings.section.account` the one exception; `command.rs` names the
      Turso account block in the organization section; `standing.svelte` and the locale
      comment say the word lives on the control alone; `password.rs`, `invite.rs` and the two
      `join.rs` fixture comments say what is true. At integration seven more present-tense
      comments naming the you section were corrected to the account section.*
- [x] `.changeset/a-link-needs-its-code.md` is read top to bottom against the tree and rewritten
      where false: the last paragraph no longer says the word is nowhere; the paragraphs placing
      things in the you or sync section name the account and organization sections; it reads as
      one account. `accounts-are-made-with-a-username.md`'s sync section, and the three older
      changesets `one-settings-area-replaces-four-pages.md`, `the-workspaces-and-sync-sections.md`
      and `the-members-section-is-one-list.md`, are corrected in place to what ships.
      *Verified: `a-link-needs-its-code.md` rewritten as one account at thirteen paragraphs,
      the last saying the control is named sync; `accounts-are-made-with-a-username.md`,
      `one-settings-area-replaces-four-pages.md`, `the-workspaces-and-sync-sections.md` and
      `the-members-section-is-one-list.md` rewritten in place to what ships. At integration
      `a-member-is-signed-out-of-every-machine.md` was corrected (the account section, the
      card's menu) and `three-pages-for-three-things.md` removed, since it described three
      pages the same release says are gone.*
- [x] `organization.dashboard.acceptOwnershipPassword` is removed and its reader draws
      `organization.setup.passwordLabel`, both locales, types regenerated; the locale tests pass.
      *Verified: `acceptOwnershipPassword` gone from both locales, `accept-ownership.svelte`
      drawing `organization.setup.passwordLabel`, types regenerated with no other drift; the
      locale tests pass (`13 pass`).*
- [x] 826's spec's requirement 18 correction carries a dated note that requirement 24 of this
      effort names the reader's own section "account"; `i18n/tests/organization.test.ts`'s guard
      says in its name or its comment that `settings.section` is the exception.
      *Verified: 826's requirement 18 correction carries the dated note on requirement 24; the
      guard is named `..., settings.section aside` with a comment on the key outside its
      prefixes.*
- [x] `.aep/rules/interface.md`, *Row activation*, carries a dated note: in the settings
      directories a record's page is its sheet, since a member or a workspace has no page of its
      own, and the card opens it; requirement 23 is the precedent and the human accepted it at
      review round two.
      *Verified: `rules/interface.md`, *Row activation*, carries the note dated 2026-09-17
      naming requirement 23 as the precedent and the human's acceptance at review round two.*
- [x] The plan's *The sync block says a fact* says the control is named "sync" and that the
      relative-time formatting was added by ticket 26; `node .aep/scripts/index.mjs` and
      `validate.mjs` are clean; `pnpm lint` and `pnpm test` pass.
      *Verified: the plan's sync section corrected in three places and its handover and
      migration sections on the follow after the pull; `index.mjs` and `validate.mjs` clean
      (`280 artifacts checked, no failures`); in the run's worktree `pnpm check` exit 0
      (desktop `9313 FILES 0 ERRORS 0 WARNINGS`), `pnpm lint` exit 0, `pnpm test` exit 0
      (desktop `241 passed`).*

### 29 · feat(organization): an account is held on as many machines as it is signed in on

Nothing refuses a second machine. The owner's Turso account connects a machine whether or not
another owner's or administrator's machine was seen this week, and a link is made for an account
with a password whether or not a machine is signed in on it. The register still feeds the
standing line on every card and gates nothing. The plan, the context, the changeset and the
docstrings say the same.

Traces requirements 14, 15 and 20 of
[[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]] as corrected 2026-09-20,
and criteria 14 and 20. Cut on the human's look at the closed build: the owner met the register's
refusal on a second machine and was pointed at a link no owner is handed, and the human ruled out
one machine per account for everybody.

- [x] `setup::connect_existing` reads the register for nothing: `in_use_by_somebody_who_can_invite`
      and `A_CONNECTED_MACHINE_CAN_HAND_OUT_A_LINK` are gone with the refusal, and no Rust source
      formats a sentence pointing at a link another machine can make. The test that found a
      machine seen six days ago shutting the way in is turned round: an owner's machine seen six
      days ago, with the owner signed in on it, and the consent still connects this machine and
      signs the owner in; the first machine's session and its register row stand. The docstrings
      on `connect_existing` and on the register's readers say the register gates nothing.
      *Verified 2026-09-20 on the ticket branch: no Rust source names `in_use_by_somebody_who_can_invite`, `A_CONNECTED_MACHINE_CAN_HAND_OUT_A_LINK` or "make a link on that machine"; `connected_machines` is reached from `setup.rs` only inside its tests; `a_machine_seen_six_days_ago_leaves_the_way_in_open_and_keeps_its_own_session` registers the owner's machine six days back, connects, finds both register rows naming the owner, `session::ended_elsewhere` false for the first machine and the consent kept (`organization::setup::tests` 21 passed); the docstrings on `connect_existing`, `connected_machines`, `MachineRecord`, `clear_member_from_machines` and the command say the register gates nothing.*
- [x] `invite::make_link` makes a link for an account with a password while a machine is signed in
      on it, and that link lands its machine at the wall like any other; the register read and the
      sentence "a machine is signed in on that account ..." are gone; the criterion 20 test is
      turned round the same way (the account with a machine signed in is offered a link, and it
      opens at the wall), and the docstring's paragraph on the refusal says what is true now.
      *Verified: `make_link` reads no register and formats no refusal; `a_machine_signed_in_is_offered_a_link_and_a_reset_makes_the_next_one_ask_a_password` finds the register naming the machine and the link made, machine-kind, no vault password (18 passed); `machine.rs`'s `a_link_for_an_account_with_a_password_lands_at_the_wall_where_that_password_admits` now makes the link while a machine is signed in and opens it at the wall (6 passed); the docstring and the module doc say an account is held on as many machines as it is given links for.*
- [x] The connect walk keeps nothing only that refusal produced: `setup.test.ts` no longer asserts
      that sentence in Rust, and the `preconditionFailed` return to the consent stays exactly where
      a connect refusal of that code still exists (`NOTHING_TO_CONNECT_TO` is one) and its test
      uses that sentence instead.
      *Verified: `refusalAfterFailedConnect` keeps the `preconditionFailed` return to the consent, since `NOTHING_TO_CONNECT_TO` and `connect::refuse_while_held` still raise it; its test drives it with that sentence, and the Rust-sentence test asserts `NOTHING_TO_CONNECT_TO` and `ONLY_THE_OWNER_CONNECTS` present and "make a link on that machine" absent (`setup.test.ts` 27 pass, 0 fail).*
- [x] The members directory offers the link act on every card it is allowed on, whatever the
      standing line says; the standing line stays as a fact in its three forms; every comment and
      locale string in `members.svelte`, `en/index.ts` and `ar/index.ts` that says the standing is
      why a link is absent, or that somebody signs out of one machine to be given another, is
      corrected; `members.svelte.test.ts` pins a card standing *signed in on a machine* offering
      the link act.
      *Verified: `linkable()` is gone from `members.svelte` and the link entry is `canLink && writable(member)`; the standing line keeps its three forms; the card docstring, the link-entry comment, the `standing*` comment in `en/index.ts`, `host.ts`, `router.ts` and `invite.rs`'s `MemberStanding` docstrings are corrected; `ar/index.ts` carried nothing to correct and no key changed; `the link act is offered whatever the standing says, and the line stays a fact` pins a card standing signed in on a machine offering `link` (`members.svelte.test.ts` 35 passed).*
- [x] The plan's *Every connected machine is registered*, *The account connects to the
      organization the group holds* and *An account is made first* sections carry a dated
      correction (2026-09-20), the last one's *Rejected* line included; the context's **Only the
      owner can** passage on the way in and its `machine` table entry are corrected the same way;
      `.changeset/a-link-needs-its-code.md` says in its second, fourth and seventh paragraphs
      that an account is held on as many machines as it is given links for, that the owner's
      Turso account connects a machine whatever other machines are in use, and that the standing
      line is a fact and not the reason for a missing link.
      *Verified: dated corrections of 2026-09-20 appended to the plan's register, way-in and link sections (the last is titled *A link admits a machine to an account*, the section the ticket described by its Rejected line); the context's one-group bullet retires the seven-day sentence and the language entry says the `machine` table gates nothing and is read in one place; the changeset's second, fourth and seventh paragraphs are corrected in place, the fourth no longer framing the Turso way in as a last resort.*
- [x] `pnpm check`, `pnpm lint`, `pnpm test` and `cargo test -- --test-threads=1` pass;
      `cargo fmt --check` prints nothing; no new changeset, since the existing one is corrected.
      *Verified on the ticket branch: `pnpm check` (desktop 9313 FILES 0 ERRORS 0 WARNINGS), `pnpm lint`, `pnpm test` (desktop 991 node and 241 vitest) exit 0; `cargo test -- --test-threads=1` 409 passed 0 failed 10 ignored; `cargo fmt --check` prints nothing; `validate.mjs` 281 artifacts checked, no failures; no new changeset. Re-run at integration in the run's worktree: see the run log.*

# Out of scope

- **An administrator connecting to an existing organization with the account.** Only the owner
  holds the consent and only the owner's password re-derives the key; an administrator whose
  every machine is gone asks the owner for a reset. *This entry replaced, 2026-09-15, the one
  that put restoring from the consent out of scope; the human brought it in when they found
  their own organization unreachable.*
- **A registry that lists machines or acts on one**: no list of machines in the settings area,
  no signing a machine out by name. *Corrected 2026-09-16: this said nothing but the
  connect-existing gate reads it; the members directory reads it for an account's standing.*
- **A clock-based code**, in the style of an authenticator: the joining machine would have
  to hold the secret the code is derived from, which is the thing being protected.
- **An administrator making or viewing a second-machine code for a member.** A reset exists
  for a member who lost every machine, and a member with a machine makes their own.
  *Withdrawn 2026-09-16 by requirement 20: the owner or an administrator makes every link from
  the account's card, and a member makes none.*
- **Sessions that expire on their own**, as 826 left them.
- **New acts, new roles or new access levels.** Every act a section offers is one 826 built.
  *Corrected 2026-09-16: requirement 22 adds one act, the transfer of ownership, and
  requirement 19 one, making an account before its link; both at the human's word.*
- **Moving the Turso account.** A transfer of ownership moves the organization's key and not
  the account the databases live on; who holds the Turso account is settled outside the
  application.
- **Casing anywhere but the two rail menus.** Buttons and legends across the application are
  lowercase by convention and are not touched.

# Decisions

## Risks

- **The organization's own link is still a never-expiring credential**, now in one person's
  hands rather than in every member's chat. *Superseded 2026-09-15 by requirement 16: the link
  retires and no never-expiring credential is minted. Corrected the same day by
  [[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/evidence/research/what-a-consent-alone-can-recover]]:
  this said a lock-out rotates the organization database; nothing in the repository rotates it,
  a lock-out rotates workspace databases alone.*
- **The registry of connected machines is unsigned and time-bounded.** A rewritten row could
  hold the owner's way in shut for seven days, or open it while a machine is connected; either
  way the password and the consent still stand between anybody and the organization, so the
  registry gates convenience and never authority. A machine that died holding the organization
  blocks the owner for a week.
- **A transferred ownership without the authority.** Until the new owner reconnects the
  authority, renewal and minting run on the founder's machine or not at all; grants lapse in
  four weeks. The sync section says so on the new owner's machine.
- **A holder of `resetPassword` without `inviteMember` can take a password away and cannot
  hand out the link that restores it.** *Found 2026-09-16 at converge.* Owners and
  administrators hold both by role, so the default roles are unaffected; a plain member widened
  with one and not the other is. Recorded, not changed: whether the link act should also follow
  `resetPassword` is the human's call. *Struck 2026-09-16: the human's call is that it does. The
  link act is held to `inviteMember` or `resetPassword`, in `invite::make_link` and in the router,
  so whoever may take a password away may hand back the link that gives one. No default role
  moves, and there is no longer a widening that locks somebody out with no way to let them in.*
- **A stale founder session on a replica that is truly offline** acts under the old key
  until its next heartbeat or state read reaches Turso; every write it makes is refused by every
  machine that verifies under the new key. *Recorded 2026-09-17 at the close, from ticket 27;
  the offline-first limit.*
- **A machine that stops at the wall learns the organization was deleted one launch late**,
  since it reaches no organization database until a sign-in pulls. *Recorded 2026-09-17 at the
  close, from ticket 13.*
- **Deleting the organization is irreversible on the platform.** The confirmation says so and
  takes the password; delete protection is lifted per database as the platform port already
  does for a workspace.
- **A second-machine link near the end of a four-week grant** connects a machine whose first
  read may lapse before the owner's machine renews; the sign-in that follows opens the vault,
  which holds the renewed one, so the window is the connect itself. The plan says how it is
  handled.
- **The row that spends a second-machine link is unsigned**, like the session epoch, because
  a plain member signs nothing. *Added 2026-09-15 at the plan.* A rewritten row reopens a
  spent link on one more machine, which lands at the wall where the password still admits;
  it gates availability and never authority.
- **Reshaping three sections at once** is where a look drifts; judging each on real rows is
  the guard, and a section can land on its own commit.

## Architecture

The spec is [[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]];
requirements and criteria are referenced by number and never restated here. Every path is
relative to `apps/desktop/` unless written out. The evidence behind the link decisions is
[[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/evidence/research/what-a-link-exposes-and-what-a-code-can-bound]].

**Three seams, and the model's lands first**, and a fourth added mid-run (*The way in, on a
machine holding nothing*, below, decided with the human on 2026-09-15 from
[[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/evidence/research/what-a-consent-alone-can-recover]]). What a link's text carries and what unseals it;
the second-machine link and the row that spends it; the settings area's rows and the you
section's writes. The two rail menus are small and independent and land before any of them.
Three approaches were put to the human on 2026-09-15 and the choices are recorded with what
lost.

### The link carries one sealed payload (requirements 1, 2, 4, 5, 11)

`JoinLink` in `tauri/src/organization/link.rs` becomes five clear fields and one of two
credentials:

```
{ organizationId, organizationName, verifyingKey, remoteUrl,
  credential: { clear: "<token>" } | { sealed: "<base64url>" },
  half?: { kind: "invitation" | "machine", id, secret, expiresAt } }
```

The organization's own link is the clear credential and no half, exactly what
`invite::organization_link` builds today from `organization.link_credential_sealed`. Every
other link is a sealed credential and a half. **A link in the previous shape names
`readOnlyCredential` and no `credential`, and `decode` refuses it as not a link** (requirement
11), which is the one migration this effort has.

**What is sealed, and under what.** The payload is JSON, `{ credential, vaultPassword? }`:
the issuer's own grant on the organization database, read from the session's
`organization_credential` slot, and on an invitation or a reset the generated vault password
that `invite::issue` draws today. It is sealed with `vault::seal_under_member_key` under the
key `derive_member_key(code, code_salt(secret), SHIPPING_KDF)`, which is the derivation
`invite::seal_under_code` already runs, with the half's kind, id and `expiresAt` bound as
associated data so a rewritten expiry opens nothing, the property `code_context` gives the row
today. The credential inside lapses when the issuer's grant does, four weeks at most
(requirement 2); `setup::credential_expiry` reads that moment off the token, and the link's
`expiresAt` is the earlier of seven days and that moment, so a link never outlives what it
carries and the panel says the true date.

**The code lives as long as the link, one code per link.** *Chosen by the human on 2026-09-15
over ninety seconds with a fresh code being a fresh link.* Nothing reads a row before the
credential is out, so the seal has to ride in the link's text, and a fresh code would be a
fresh text to re-send. The clock never bounded an attacker, since a credential once unsealed is
held and the barrier is the derivation (`invite.rs`, *the barrier is the derivation and not the
clock*); what it bounded was the honest person. So `invitation.code_seal` and
`invitation.code_expires_at` leave the row, `invite::invitation_code` and its command, router
procedure, hook, panel control and countdown are retired, and `invitation.sealed_secret`, the
issuer's copy, holds three parts, password, secret and code, so `invitation_link` rebuilds the
identical link and answers the code beside it. A pending row's copy link shows the same pair to
its issuer; anybody else with the act issues a new link, which is a reset, as today.

| | Advantages | Disadvantages | Risks | Maintenance |
| --- | --- | --- | --- | --- |
| **A. One sealed payload in the link, one code per link** (chosen) | the credential is never legible in any link; one derivation, one AAD, one seal for credential and vault password; the row loses two columns and one command | the link text is longer; a code read out and written down lives seven days beside a link that is elsewhere | the same 32^6 at Argon2id the invitation accepts today, now guarding the directory | one code path for three kinds of link |
| B. Clear credential, minted short-lived | no code on the way in; the smallest change | only the owner's machine mints, so an administrator's invitation and a member's second machine cannot make one; fails requirement 1 | a link leaks the directory for its whole life | none |
| C. Sealed credential in the link and a ninety-second code in the row | keeps the countdown the human tested | two codes, or one code that changes the link text every ninety seconds and forces a re-send; a second machine has to be reached inside ninety seconds | the honest flow fails often; the attacker's bound is unchanged | two seals to keep in step |
| D. Credential fetched from the row after the code | the link stays short | circular: nothing reads the row without the credential | none, because it cannot be built | none |

**Reaching before the code is gone, so reading a link is a decode.** `organization_link_inspect`
reached the organization with the link's clear credential and judged the invitation's standing
before the person had typed anything. It becomes `organization_link_read(link) -> LinkShape {
organizationId, organizationName, kind: organization | invitation | machine, expiresAt? }`, a
pure decode with no network, and the standing is judged inside the act that takes the code.
`join::inspect`, `LinkFacts`, `LinkStanding` and `InvitedFacts` go with it; the four
standings survive as the refusal sentences `invitation_refused` already writes.

**The act that takes the code does everything, in this order.** Unseal the payload with the
code, refusing a missing or wrong code by name with the sentences `join.rs` already carries
(`CODE_MISSING`, `CODE_REFUSED`; `CODE_LAPSED` retires with the clock, and a link past its
`expiresAt` is refused as a lapsed link before any key is derived); reach the organization with
the unsealed credential through `command::reached`, which takes the credential rather than
reading it off the link; record the organization on this machine through `connect::connect`
where it holds none, so a consumed link still lands a person at the wall as today; then judge
the row and act. `invitation_accept(link, code, password)` keeps its signature and, past the
unseal, runs exactly what `join::accept` runs today with the vault password from the payload
rather than from the row. `organization_connect(link)` stays for the clear-credential link
alone and refuses a sealed one with a sentence saying it needs a code.

### A second machine is a link with an unsigned row behind it (requirement 3)

`machine_link` is the organization database's eighth table:

```
machine_link (id TEXT PRIMARY KEY NOT NULL, member_id TEXT NOT NULL,
              expires_at INTEGER NOT NULL, consumed_at INTEGER, created_at INTEGER NOT NULL)
```

**It is unsigned, and that is the accepted limit, not an oversight.** A plain member holds no
certificate and signs nothing (826, requirement 6), and this is the one row a plain member
writes on their own account. It is written under the member's own organization credential the
way `member.session_epoch` already is (`store::set_session_epoch`), which is the precedent: a
column outside the chain that gates availability and never authority. What a rewritten row
buys is opening a consumed or lapsed machine link on one more machine, which lands at the wall,
where the password is still what admits; the credential inside the link is the member's own,
which their vault already yields. *Rejected: a signed row, which a plain member cannot write;
no row, which drops the single use requirement 3 names; and a machine link that only the owner
or an administrator makes, which the human chose against.*

`machine::make(store, session, kdf, now) -> MachineLink { link, code, expiresAt }` draws a
secret and a code, deletes the member's earlier open rows so one stands at a time, writes the
row for seven days or until the session's organization credential lapses, whichever is sooner,
and builds the link with the session's credential and no vault password in the payload. No
issuer copy is kept: the you section shows the pair once and making another is one press.

`machine::connect(store, machine, link, code, now)` refuses while an organization is held
(`connect::refuse_while_held`), unseals, reaches, reads the row and refuses a lapsed, consumed
or missing one naming which, records the organization through `connect::connect` with no
member, marks the row consumed, and pushes. The wall follows, and the sign-in fills the
credential slot from the vault as `sign_in_by_username` does today; the link's credential is
used for the one pull and held nowhere.

### The connect screen judges after the code (requirements 1, 3)

`organization/connect.ts` reorders its steps around the decode. `paste` → `reading` (the
decode; `unreadable` on refusal, no network) → by kind: an `organization` link runs the connect
and leaves for the wall, unchanged; an `invitation` link enters the `password` step straight
from the decode, with the organization's name from the link, the code field it already draws
and the two password fields, and the accept judges; a `machine` link enters a `code` step with
the code field alone and `machine_connect` judges. A refusal from either act, lapsed, consumed,
revoked or another organization, lands on the `refused` step the screen already draws, keyed
off the Rust code as `joinFailed` keys it today; `inspectionFailed` narrows to the decode and
the network. `linkKind` reads the shape, not a standing. The `connect-screen.svelte` steps
follow, and the component test drives every step with both new kinds of link.

### The you section states facts and writes on the form surface (requirements 3, 8)

**The password.** `settings/component/area.svelte` draws, under the password legend, one
`Field.Field` row: the existing description and an outline `change password` button. The
button opens `organization/component/change-password-dialog.svelte`, a `FormSurface` of
`light` weight whose body is the three fields and the floor sentence
`change-password-form.svelte` draws now; the form component becomes that dialog's body and
`change-password.svelte.test.ts` follows it. A change that went through closes the surface
and empties it; a refusal keeps it open with the shared handler's sentence, the shape
`invite-form.svelte` already has.

**Another machine.** `organization/component/another-machine.svelte` under a legend of its
own after the other-machines block: a description and an outline button. Pressing runs
`useMakeMachineLink`, and the pair is shown in a `FormSurface` of `light` weight with a `done`
control, through a block shared with the invite result: `organization/component/link-handover.svelte`,
extracted from the result panel `invite-form.svelte` draws today, taking the organization
name, the link, the code, the expiry and the unreachable list, with `copied` and `onCopy` from
its host so the clipboard stays the host's. The code is drawn large with no copy control and
no countdown; the sentence beside it says the link and the code are both needed and that the
code is read out, never sent. Nothing is stored for a copy later; a person who lost the pair
presses again.

### Members and workspaces rows carry one visible control (requirements 6, 7)

**One control per row, at its end, opening the row's acts in four groups.** The hover cluster
goes. In its place each row draws an outline `icon-sm` button with the ellipsis glyph, labelled
in the tooltip and to a screen reader, opening a `DropdownMenu` whose items are the row's acts
in the four groups requirement 6 names, separated by `DropdownMenu.Separator`, with the
destructive acts at the foot as `variant="destructive"` items. This is the record card's own
visible route ([[rules/interface]], *Record card actions*) for a row that has no page to open,
so the trigger is the control and the row itself opens nothing (*Row activation*). It is a new
package block, `packages/design/src/lib/block/row-actions.svelte`, taking a label and
`groups: RecordCardAction[][]` over the type `record-card.svelte` already exports, so a card
and a row offer an action looking the same; it reaches nothing but the design system, which is
what puts it in the package ([[rules/frontend]]). An act the session lacks is absent from the
menu, as it is absent from the cluster today, and every gate keeps its prop.

**The section head says what the section is for.** Above the list, one row: the legend and a
`Field.Description` sentence on the start side, and the section's primary on the end side,
`invite` for a holder of `inviteMember` and `new workspace` for the owner holding the
authority, with the authority refusal sentence standing where the button would for an owner
who lost it. The list follows, and in the workspaces section the transfer stays beneath under
the open workspace's name.

**Judged on the real organization before it is accepted.** The ticket that builds the members
section runs the application against the human's organization from the run's worktree, and the
human looks at it before the ticket is resolved; the workspaces section is built on the same
block and checked the same way.

*Rejected: keeping the hover cluster and adding a visible toggle, which is two routes to the
same acts; a sheet per member, which is a second surface to build and test for acts that are
each one dialog already; every act as a labelled button on the row, which is the wall of
controls the prototype of the settings area withdrew.*

### The two menus (requirements 9, 10)

`layout/component/workspace-menu.svelte` loses `canInvite`, `canCreateWorkspace` and
`refusal`, the side-by-side pair and the create row; it keeps the header, the radio group of
workspaces and one full-width row to the workspaces section at the foot.
`layout/component/sidebar.svelte` stops composing the two refusal sentences, and the strings
`workspaceMenu.invite`, `workspaceMenu.inviteRefused` and `workspaceMenu.workspaceRefusedOwner`
retire in both locales; `workspaceMenu.workspaceRefusedAuthority` and `workspaceMenu.create`
stay, since the workspaces section reads them. `account-menu.svelte` and
`account-signed-out.svelte` put `capitalize` on the sign-out and sign-in spans, the class the
settings span carries.

### Every connected machine is registered (requirement 15)

`machine` is the organization database's ninth table, unsigned like `machine_link` and for the
same reason: every machine writes its own row, and a plain member signs nothing.

```
machine (id TEXT PRIMARY KEY NOT NULL, member_id TEXT, seen_at INTEGER NOT NULL,
         created_at INTEGER NOT NULL)
```

A machine's own id is drawn once and kept in the local organization record
(`HeldOrganization.machine_id`); a record written before this field exists is given one at its
next launch, which is also when the row is first written. The writers are the acts that already
exist: `connect::connect` writes the row with no member; the sign-in names the member and the
sign-out clears it; `organization_state_get`, which every launch runs, refreshes `seen_at` and
writes the row where it is missing; `disconnect` deletes the row before forgetting locally. Each
write pushes. `store::connected_machines(now) -> Vec<(MachineRecord, Option<MemberRecord>)>`
answers the rows seen inside `MACHINE_PRESENCE_WINDOW`, seven days, joined to the member rows so
the caller can read a role; it is the registry's only reader and requirement 14's gate is its only
caller. *Rejected: a signed row, which a plain member cannot write; a row per session rather than
per machine, which the epoch already covers; and a registry the settings area lists, which the
spec puts out of scope.*

*Corrected 2026-09-16, against the tree the effort built: requirement 14's gate is one of three
callers, not the only one. `store::connected_machines` has three production call sites, and the
reader itself is still the registry's only one. `invite::make_link` reads it for the gate of
requirement 20, which refuses a link while a machine is signed in on the account;
`invite::standings`, behind `organization_member_standings`, reads it for the standing line each
card in the members directory carries; and `setup::in_use_by_somebody_who_can_invite`, reached
from `setup::connect_existing`, is requirement 14's own gate. The sentence was written when the
gate was the only reason the register existed, and requirements 19 and 20 gave it two more.*

*Corrected 2026-09-20, on the human's look at the closed build: the register gates nothing, and
`store::connected_machines` has one production call site. Both gates the correction above counted
are gone. `setup::in_use_by_somebody_who_can_invite` is gone with the refusal it answered for, and
`invite::make_link` reads the register for nothing; `invite::standings` is the reader that is left,
and what the register feeds is the standing line on a card (requirement 19) and nothing else. The
rows, the writers, the window and the reader are unchanged.*

### The account connects to the organization the group holds (requirement 14)

The walk today consents and then creates in one command. It splits at the consent: after the
consent `organization_group_inspect() -> GroupState { kind: empty | held, organizationId? }` reads
the listing through `discovery::organization` and recognises `org-<id>` as `setup.rs` already
does; on `empty` the walk goes to the name step and creates as today; on `held` it goes to a new
`existing` step, one sentence saying the group already holds an organization and that its owner
signs in to connect this machine, with the username and the password fields, and runs
`organization_connect_existing(username, password) -> OrganizationState`.

That command, `setup::connect_existing`, does everything in this order. It mints a full-access
four-week credential for `org-<id>` on the consent, opens a replica at the listing's hostname with
it and pulls. It reads the registry (`store::connected_machines`) and, where any row inside the
window belongs to a member whose row carries the owner's or an administrator's role, refuses with
`PreconditionFailed` naming that a connected machine can hand out a link, lets the consent go
through `abandon_the_consent` as requirement 21's refusal does, and drops the replica. Otherwise
it reads the member rows **unverified**, through a read that exists for this one caller and says
so, finds the row whose sealed username matches and whose vault the password opens, and derives
the organization key from that vault's secret (`derive_seed(ORGANIZATION_KEY_PURPOSE)`, the
derivation `create_organization` runs). **That derived key is the trust anchor**: its public half
is compared with the organization row's `verifying_key` and every member row is verified against
it; a mismatch means the password was not the owner's, and the command refuses with `Forbidden`
naming that only the owner connects this way and leaves the machine holding nothing. Past that it
opens the organization's name from `name_sealed` through the content key, writes
`HeldOrganization` with a fresh `machine_id`, registers the machine, opens the session as
`sign_in_by_username` does (which fills the credential slot from the owner's grant), and runs
`workspace::renew_credentials` so every grant, the owner's included, is fresh and the slot holds
a live one; then it pushes. The authority stays in the keyring as after a create.

| | Advantages | Disadvantages | Risks | Maintenance |
| --- | --- | --- | --- | --- |
| **A. The password is the anchor; connect and sign in are one act** (chosen) | nothing read out of the database is trusted before the owner's key verifies it; the name is known before the record is written; only the owner can, by construction | the wall's order is inverted for this one path, and a second unverified read exists | an unverified read that leaks into another caller; the docstring and the test that pins its one caller guard it | one command, one step in the walk |
| B. Trust the row's `verifying_key` | no unverified read | compares the database against itself, which `authority.rs` refuses on purpose; an administrator could connect by the account | the design's one prohibition | none |
| C. Ask the owner to type the organization's name and pin it | a name before sign-in | the name proves nothing and the owner may not remember it | a mismatch with no way to say why | none |

*Corrected 2026-09-20, on the human's look at the closed build: **the registry is not read here at
all.** The paragraph above has `connect_existing` read `store::connected_machines` and refuse with
`PreconditionFailed` while a machine an owner or an administrator is on was seen inside the window,
naming that such a machine can hand out a link. The owner is handed no link, so what that refusal
did was leave the owner outside their own organization pointing at something nobody could give
them; the human met it on a second machine. The read, the refusal, its sentence and
`setup::in_use_by_somebody_who_can_invite` are gone, and `abandon_the_consent` keeps its other
caller. Everything from the unverified member read onwards is unchanged, and the trust anchor is
still the owner's password.*

### The way in is an account or a link and a code (requirements 13, 17)

The first screen's no-organization state (`layout/component/startup-sign-in.svelte`) keeps its two
controls and gives each a sentence: the account, for whoever owns the organization, new or already
there; the link and the code, what an administrator or a member handed over. The strings under
`layout.signIn` change; nothing names a group, a database or a consent. The walk's
`oneOrganization` statement, which says a held group is refused, says instead that a held group is
connected to.

The connect screen's `paste` step gains the code field beside the link field, and `reading` takes
both. `afterRead` runs the machine connect at once for a machine link, with the code it holds, and
enters the `password` step for an invitation with the code already held, so that step is the two
password fields alone. The `code` step ticket 05 added goes. A decode refusal marks the link field
and a wrong code marks the code field, both on the paste step, through the `refused`,
`forbidden` and `invalidInput` reads `joinFailed` already makes; a lapsed, consumed, revoked or
replaced link lands on the `refused` step as today.

### The organization's own link retires (requirement 16)

Every reader of the never-expiring credential is one of two functions, and both throw it away
(the research file, finding 6). So: `LINK_CREDENTIAL_LIFETIME` and the second mint in
`setup::finish` go; `link_credential_sealed` leaves the schema, the record, the insert and the
select (a replica still carrying the column opens, since the write names its columns);
`JoinLink` loses `Credential::Clear`, its `credential` becomes the sealed payload and its `half`
is required, so `decode` refuses a link with no half as not a link; `invite::organization_link`
becomes `invite::locator`, four clear fields, which the invitation, the reset and the machine link
seal a payload onto; `connect::connect` takes the locator and the credential its caller unsealed,
which the accept and the machine connect already hand it; `connect::refuse_sealed` and
`CODE_NEEDED`, `organization_connect` and `organization_own_link` with their router procedures
and `useOrganizationLink`, `LinkKind::Organization`, `organization-link.svelte` and the sync
section's link block with its strings all go. The credentials rule, the organization context's
*Link* entry and 826's requirement 10 carry a second dated correction, and ticket 06's changeset
sentence about the recovery copy is rewritten.

### The owner deletes the organization (requirement 18)

`platform::DeletionIntent` gains `OrganizationDeletedByHuman`, the third reason the Turso
reference's *Never run* admits, and the reference says so. `removal::delete_organization(store,
session, platform, password)` is the owner's alone: it re-opens the owner's vault with the
password (a wrong one refuses before anything is touched), lists the workspaces from the replica,
deletes each workspace database and then the organization database through `delete_database`
with the new intent (protection lifted per database as the port already does), then forgets the
organization on this machine the way `disconnect` does and lets the consent go, since the group
is empty again. Every other machine holding it meets, at its next launch, a pull refused because
the database no longer exists; `forget` gains a sign for that answer, `OrganizationDeleted`, and
forgets the organization the way the old-shape signs do, landing on the first screen. The
settings area draws the control in the sync section's authority block, for the owner alone, and
the confirmation is a `FormSurface` of `heavy` weight naming what goes and taking the password.
*Rejected: deleting only the organization database and leaving the workspaces, which strands
ledgers on the owner's account; and a delete that keeps the consent, which leaves an authority
with nothing to govern.*

### A link admits a machine to an account (requirements 19, 20)

Today an invitation makes the account and the link in one act (`invite::issue`), a reset makes
a fresh invitation for an existing account, and a second-machine link is the member's own act
(`machine::make`). They become one account and one link act. **Making an account**,
`invite::create_account(session, username, role, permissions, workspaces)`, is `issue` up to
the row: the generated vault password, `must_change_password` set, the certificate where the
role needs one, no link and no invitation row. **Making a link**, `link::make_for(session, store,
member_id, kdf, now) -> MadeLink { link, code, expires_at }`, is offered to a holder of
`inviteMember` and refuses with `PreconditionFailed` where the register shows a machine signed
in on the account inside the window; it chooses the kind by the account's standing: an account
whose password is not yet set gets today's invitation-kind link (the vault password in the
payload, an `invitation` row behind it, single use, seven days) and an account with a password
gets today's machine-kind link (no vault password, a `machine_link` row). Nothing on the
onboarding changes: the connect screen already asks a password for the first kind and lands the
second at the wall. **Resetting a password**, `invite::unset_password(session, member_id)`, is
today's reset without the link: a fresh generated vault password sealed and `must_change_password`
set; the card then offers a link. The self-service act goes: `machine::make`,
`machine_link_make`, `machine.link`, `useMakeMachineLink` and `another-machine.svelte`, while
`machine::connect` and the `machine_link` table stay as the second kind's spending. The
invite form's result panel, the handover block, is what the card's link act shows.

*Rejected: keeping three acts, which is three places to explain one link; and offering a link
on an account with a machine signed in, which the human ruled out.*

*Corrected 2026-09-20, on the human's look at the closed build: **`invite::make_link` (the name
the tree gave `link::make_for`) refuses no standing, and the second rejection above is what the human reversed.** The paragraph has the act
refuse with `PreconditionFailed` where the register shows a machine signed in on the account inside
the window; the register read and that refusal are gone. An account is held on as many machines as
it is given links for, so a link is made for an account with a password whether or not a machine is
signed in on it, and that link is the machine kind, which lands its machine at the wall like any
other. Nothing else in the section moves: the account act, the two kinds, the reset and the
self-service act's retirement all stand, and one link still admits one machine once.*

### The directories (requirements 19, 21)

`members.svelte` and `workspaces.svelte` draw the record cards the complex directory draws
(`complex/component/directory.svelte` over `design/block/record-card.svelte`), one per account
or workspace, with the card's `actions` carrying the acts and its `href` opening the record's
edit surface in the section (`?section=members&account=<id>`), so activating a card is opening
its record ([[rules/interface]], *Row activation*). A card's content: for an account the
username, the role, the workspaces held and one line of standing (password not yet set, no
machine signed in, a machine signed in) read from the members query joined to the register; for a
workspace the name, the open marker, this reader's access and how many hold it. The foot carries
the section's one primary, add an account or new workspace, on the form surface. The owner's
card: removed by nobody, edited by nobody but the owner, its menu for an administrator empty and
so not drawn. `packages/design/src/lib/block/row-actions.svelte`, built for ticket 07's rows,
loses its only consumer and goes with its test. The strings of 07 that name rows go too.

### Ownership is handed over in two acts, and the directory re-keys (requirement 22)

*Return to plan, 2026-09-16.* The first shape of this section sealed the founder's seed into
the new owner's row and left the key unchanged. Review round one found that a transferee's way
back then rests on a seal read out of the very database it is meant to judge: a member holding a
full-access grant can replace the seal and re-sign the directory, and the recovery would pin the
attacker's key ([[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/evidence/research/converge-round-two]]
and the review's third correctness finding). The human chose to reopen the design rather than
record the limit. The shape below gives the new owner the same anchor the founder has, their own
password, and tells every other machine about the change in a way it can check against what it
already pinned.

**The offer.** From the account's card the owner offers ownership, with their own password,
to an account whose password is set (an unset account has no vault of its own to derive from, and
the first shape orphaned the organization on one; the offer refuses it by name). The owner
re-opens their vault, obtains the seed as ticket 17 does, seals it to the new owner's public key
into `member.owner_seed_sealed`, and writes a `succession` row: the offered account, the
offering owner, `offered_at`, signed by the organization key. Nothing else moves: roles stay,
the key stays, and the offer can be withdrawn by the owner from the same card.

**The acceptance.** On a machine the offered account is signed in on, the you section shows the
offer under its own legend and one act, accept, taking their password. Their vault yields their
own secret, and `derive_seed(ORGANIZATION_KEY_PURPOSE)` over it is the **new organization key**,
exactly the founder's derivation over the founder's secret. The acceptance unseals the old seed
from the row, checks that the old key it derives is the key this machine pinned (so a planted seal
opens nothing, since this machine's anchor came from its link or its first run), and then re-keys:
every administrator certificate is re-issued under the new key with the same signing keys and
ids, so rows administrators signed stay valid; every row the old owner signed directly is
re-signed under the new key; the organization row's `verifying_key` becomes the new key; the
succession row is completed with the new verifying key and `accepted_at`, signed by the old key
over the new, which is the one signature that lets a machine that pinned the old key trust the
new; the roles swap, the old owner becoming an administrator with a certificate under the new
key; `owner_seed_sealed` is cleared. One push carries it.

**Every other machine follows the succession.** A machine holding the old key meets rows it
cannot verify, reads the succession row, verifies the new key under the key it pinned, and pins
the new key in its local record; a session open on it re-reads under the new key. A machine that
pinned neither refuses, as it refuses any unverifiable row today. `connect_existing` needs no
seal any more: the owner's password derives the key, founder or transferee alike, and a founder
who handed over derives a key that no longer matches and is refused as an administrator, which
closes the review's second finding by construction.

*Corrected 2026-09-20 against the tree ticket 27 built: **a machine follows the succession after
its pull, not before.** The rows a succession re-keyed arrive with the pull, so the launch's
resume stores the session and then runs `command::ended_elsewhere`, which pulls, follows where
the check refuses under the old key, and re-pins; the heartbeat runs the same routine, so a
machine closed across a handover and one open across it take one path. The session is re-pinned
beside the record through `session::repin`, which re-reads the acting row under the new key, so
the founder's open session is an administrator's on every gate rather than an owner's carried
over.*

**What is signed and what is not.** The succession row's completion is signed by the old key;
the offer by the current key; the seal itself is data under the signed member row and is only
ever opened on a machine that already holds the old key by another route. The Turso authority
still follows the account that consented, as the first shape said, and the sync section still
says so.

| | Advantages | Disadvantages | Risks | Maintenance |
| --- | --- | --- | --- | --- |
| **A. Offer, accept, re-key, succession** (chosen) | the new owner's anchor is their password, outside the database, like the founder's; other machines check the change against what they pinned; the founder is refused afterwards by construction | two acts on two machines; every owner-signed row and every certificate is rewritten once | a machine offline across two successions has to walk a chain; the succession table keeps every row | one act more than the first shape, and one table |
| B. The first shape, the seal as anchor | one act | a transferee's way back trusts the database it judges | a planted seal pins an attacker's key | none |
| C. The founder's password stays the anchor forever | nothing re-keys | the founder can never leave, and their way back stays open after handing over | ownership is a label | none |

### A member's sheet (requirement 23)

*Added 2026-09-16 at review round one, on the human's sidenote.* The role dialog and the access
dialog become one `member-sheet.svelte`, a `FormSurface` of `light` weight the members
directory opens from a card's address or its edit entry, with three sections drawn from the
facts the members query and the standings already answer. *Role*: a `Select` of the three
roles whose items carry a sentence each (`organization.roles.<role>.who`), the owner's row not
offered and the reader's own not offered, as `change_role` refuses. *Also allowed*: drawn for a
member alone; the acts the row is widened by, each a sentence (`organization.acts.<act>.does`)
under two group headings, people and workspaces, each with a remove control; one `add` control
opening a chooser of the acts not yet held, with the same sentences, an act that signs rows
offered to the owner alone as 826's requirement 6 has it. *Workspaces*: one row per workspace,
the access as a `Select` of the two levels with a sentence each, the shape the access dialog
already draws. Save runs the three acts that exist (`change_role`, the widening, the grants) in
one handler, each refusing as it refuses today, a refusal marking its section. The role table:
`role-table.svelte`, read-only, opened from the tray by a quiet control beside the add, rows per
act with a sentence and a column per role, the acts nobody can be given (create and delete a
workspace, lock out, renew, the Turso account) listed under the owner with the reason. The
acts' sentences are the one place the seven names are explained, and the locale invariant of
one term per key is kept by drawing existing keys where the term exists.

*Rejected: the role inline on the card with two menu acts, which keeps two surfaces for one
edit; dropping the per-act surface, which the permission package's docstring argues against
(an administrator who cannot rename a member is a real want).*

### Four sections (requirement 24)

*Added 2026-09-16 at review round one, on the human's sidenote.* `settings/section.ts`'s
`SettingsSection` becomes `'general' | 'account' | 'organization' | 'workspaces'`, with a map
from every retired name to the section that holds it, read by `withSection` and by the area's
address reading, so nothing that linked into the area breaks. `settings/component/area.svelte`
draws the four: general carries the general blocks, then updates, then diagnostics under their
own legends; account carries the you blocks; organization carries the members directory, then the
authority block (forget the account, reconnect it, the authority sentence for an owner holding
none) and the delete; workspaces the directory and the transfer. The gates keep their props: a
member's organization section draws the authority block's member face and nothing else, as the
sync section did. The four names in both locales under `settings.section`; the retired names go.
The rail's row draws `withSection('workspaces')` as it does. Tests: the area's test asserts each
section's blocks by their marks and the absence of the others, the retired addresses, and the
member session; the section module's test asserts the map.

*Rejected: keeping sync as its own section, which named a mechanism; a fifth section for
updates and diagnostics, which nobody opens twice.*

### The sync block says a fact (requirement 25)

*Added 2026-09-16 on the human's look at the four sections.* `RemoteSyncState` gains
`lastReachedAt: number | null`, the moment of the last replication that went through, written
by the Rust sync store where a pull or push completes (the one place both paths pass) and read
with the state. `workspace/component/sync.svelte` becomes `organization/component/standing.svelte`,
drawn at the top of the organization section: one sentence from `sync-status.ts`'s standing and
the moment, rendered through the relative-time formatting the application already has for
dates, and beneath it only what the standing calls for: the account refusal's sentence and the
dashboard control for the owner, the credential refusal's sentence, the reconnect control where
the machine holds no authority, or the fault's own sentence; then one outline "check now"
control. The badge, its four status words and the "sync" verb go from both locales, with the
`syncDescription` sentence about a workspace. The component test asserts one sentence per
standing, the moment where there is one, the control, and the absence of a badge and of the word.

*Rejected: keeping the badge and renaming it, which leaves a status word standing alone; and a
block under general, which the human chose against since it speaks of the organization.*

*Corrected 2026-09-20 against the tree ticket 26 built, in three places. **The control is named
"sync"**, on the human's second look on 2026-09-17, so "check now" above is the name it had and
requirement 25 was corrected with it; the word leaves the badge and the four status words but
stays on the control, which is the one place it is a thing to press rather than a standing, and
the component test asserts it nowhere else. **The relative-time formatting did not already
exist**: the application had date formatting alone, and ticket 26 added
`formatLocaleRelativeTime` to `platform/locale.ts` for this sentence, which is what says "checked
two minutes ago" within a day and falls back to the date beyond it. **And a standing was added**:
a machine that never reached Turso says so (`neverReached`, ticket 27) rather than reading as up
to date with no moment to give.*

## Interfaces

Rust commands, in `tauri/src/organization/command.rs`, registered in `lib.rs`:

| Command | Change |
| --- | --- |
| `organization_link_read(link) -> LinkShape` | replaces `organization_link_inspect`; a decode, no network |
| `organization_connect(link) -> OrganizationState` | clear-credential links only; refuses a sealed one by name |
| `invitation_accept(link, code, password) -> OrganizationState` | unchanged signature; connects where nothing is held, then judges |
| `invitation_link(invitation_id) -> InvitationLink { joinLink, code }` | answers the code beside the link |
| `invitation_code` | removed |
| `machine_link_make() -> MachineLink { link, code, expiresAt }` | new, any member |
| `machine_connect(link, code) -> OrganizationState` | new, public |
| `member_invite`, `member_reset` | `Invited` loses `codeExpiresAt`; `expiresAt` is the link's |
| `organization_group_inspect() -> GroupState` | new, public, after the consent |
| `organization_connect_existing(username, password) -> OrganizationState` | new, public |
| `organization_delete(password)` | new, owner |
| `organization_connect`, `organization_own_link` | removed with the organization link |
| `organization_state_get`, `organization_sign_in`, `organization_sign_out`, `organization_disconnect` | write the machine registry |
| `member_create(username, role, permissions, workspaces) -> Member` | new, `inviteMember`; replaces `member_invite` |
| `member_link_make(member_id) -> MadeLink` | new, `inviteMember`; the one link act |
| `member_password_unset(member_id)` | replaces `member_reset`; `resetPassword` |
| `machine_link_make` | removed |
| `member_offer_ownership(member_id, password)`, `member_withdraw_offer()` | replace `member_transfer_ownership`; owner |
| `ownership_accept(password) -> OrganizationState` | new, the offered member |
| `organization_state_get` | follows a succession the machine has not pinned |
| `RemoteSyncState.lastReachedAt` | new, the last replication that went through |
| `member_change_role`, the widening, `workspace_grant` | unchanged; the sheet calls the three in one handler |

`platform/host.ts` and `platform/tauri.ts` carry `LinkShape`, `InvitationLink`, `MachineLink`
and the narrowed `Invited`; `LinkFacts` and `LinkStanding` go. `organization/router.ts` drops
`invitation.code`, widens `invitation.link`, and adds `machine.link` under `procedure.member`
and `machine.connect` under `procedure.public`; `organization/query.ts` drops
`useInvitationCode` and adds `useMakeMachineLink`. `organization/dialogs.svelte.ts`'s
`InvitedLink` carries `code: string` and `expiresAt`, never a null code, since a copy shows
it. `routes/settings/+page.svelte` loses `codeFor`, `freshCode` and `useInvitationCode`, and
`settings/component/area.svelte` and `members.svelte` lose `onFreshCode` and `codeFor`.

## Data Model

- The link text, as the first section spells it.
- `invitation` loses `code_seal` and `code_expires_at`; `sealed_secret` holds three parts under
  the separator `issuer_copy` uses, which the code alphabet and the password alphabet both
  exclude.
- `machine_link`, the eighth table, in `store::TABLES` and `SCHEMA`; the seven-tables test
  becomes eight.
- Nothing under a signature changes; `invitation.v2`'s preimage is untouched.
- *Added 2026-09-15.* `machine`, the ninth table, unsigned, in `store::TABLES` and `SCHEMA`;
  the eight-tables test becomes nine. `organization` loses `link_credential_sealed`.
  `HeldOrganization` gains `machine_id`, drawn at connect and at the next launch of a record
  that has none. `DeletionIntent` gains `OrganizationDeletedByHuman`.
- *Added 2026-09-16.* `member` gains `owner_seed_sealed`, nullable, in the signed preimage only
  where present; a member's standing is read, never stored.
- *Return to plan, 2026-09-16.* `succession`, the tenth table: `(id, offered_member_id,
  offered_by, offered_at, old_verifying_key, new_verifying_key, accepted_at, signature)`, the
  offer signed by the current key and the completion by the old key over the new; `HeldOrganization.verifying_key`
  is rewritten on a machine that follows a succession.

## Technical Approach

1. **The two menus first.** Casing and the narrowed workspace menu are two small commits with
   no dependency, and they are what the human sees first when they launch.
2. **The link's shape, in Rust.** `link.rs`, `invite::issue` and its two callers,
   `invitation_link`, `join::accept`, `command::reached`, the read command replacing the
   inspect, and the retirement of the code refresh; the boundary (`host.ts`, `tauri.ts`,
   `router.ts`, `query.ts`, `dialogs.svelte.ts`) rides in the same ticket because nothing
   compiles across it otherwise. The credentials rule, the organization context and 826's
   corrections ride here too, since this is the commit that changes what they describe, and
   so does the changeset.
3. **The machine link, in Rust**, on top of 2: the table, `machine::make`, `machine::connect`,
   the two commands and their boundary.
4. **The connect screen**, on top of 3, since it draws the machine kind.
5. **The handover block and the you section**, on top of 3: the block extracted from the
   invite result, the password dialog, the another-machine block.
6. **The members section**, on top of 2, since the pending row's acts change: the row-actions
   block lands here, then the section head and rows, judged on the real organization.
7. **The workspaces section**, on top of 6, on the same block.
8. *Added 2026-09-15.* **The registry**, in Rust: the table, the local record's id, the writers
   in the four acts, the reader and the window.
9. **The account connects to the held organization**, on top of 8: the inspect, the connect,
   the walk's step.
10. **The way in**: the first screen's sentences and the connect screen as one form, on top of
    ticket 05, independent of 8 and 9.
11. **The organization's own link retires**, on top of 9 and 10, since both stop needing it.
12. **The owner deletes the organization**, on top of 11, since both edit the sync section.
13. *Added 2026-09-16.* **A link admits a machine to an account**, in Rust and the boundary, on
    top of 12, since both touch the commands and the you section.
14. **The members directory**, on top of 13; then **the workspaces directory** on the same
    shape; then **the transfer**, on top of the members directory, which is where its act lives.
15. *Return to plan, 2026-09-16.* **The review's correctness fixes** (ticket 20), then **the
    handover in two acts with the re-key and the succession** (ticket 22) on top of them, then
    **the review's standards fixes** (ticket 21) last, since the formatter run is among them.
16. *Added 2026-09-16.* **The member's sheet** (ticket 23), after 21, judged on the human's
    organization; review round two runs over the branch with it.
17. *Added 2026-09-16.* **Four sections** (ticket 25), after 23, judged on the human's
    organization.
18. *Added 2026-09-16.* **The sync block says a fact** (ticket 26), after 25, judged on the
    human's organization; review round two runs over the branch with it.

## Migration

Nothing is published. A link in the previous shape is refused by `decode` with the sentence a
non-link gets; a pending invitation at upgrade holds a `code_seal` no new link opens and is
reissued from its row. A replica with the two dropped columns still opens: `write_invitation`
names its columns and both were nullable, and `machine_link` is created on open by
`CREATE TABLE IF NOT EXISTS` like every other table. `forget::old_shape` gains no variant.
*Added 2026-09-15:* `machine` is created on open the same way; a local record with no
`machine_id` is given one at its next launch; a replica still carrying
`link_credential_sealed` opens, since every write names its columns; `forget` gains one sign,
the organization database gone on the platform, which is a fact about the remote and not a
shape. *Added 2026-09-16 at the review:* `forget` gains one shape sign too, a `member` table with
no `owner_seed_sealed`, read from `PRAGMA table_info` beside the two member signs it joins; every
read of a member row names that column, so a replica written before requirement 22 added it answers
nothing at all, and the machine forgets the organization at its next launch and lands on the first
screen.

*Corrected 2026-09-16 on the human's test (ticket 24): the schema is issued once, on the machine
that creates the organization, and every other machine receives it as pages, so a table added by
a later build reached nobody and the human's organization answered "no such table: succession"
at launch. The store now completes its schema after every successful pull, creating through the
sync connection each table it names that the replica lacks and pushing it, so the organization on
Turso gains the table for everybody; a replica holding every table writes nothing. Not on open,
since a fresh connect opens an empty replica before its first pull.*

*Added 2026-09-20 with ticket 27: a machine whose key a handover replaced carries the same shape
and a stale key, and it is not a migration but it arrives at the same moment. The pull is what
brings the re-keyed rows, so the follow runs after it, not before: the launch resumes the
remembered session and then runs the heartbeat's own check, which pulls, follows the succession
where the read refuses under the pinned key, re-pins the record and the session, and asks again.
A machine closed across a handover and one open across it take that one path, and neither is
signed out by it.*

## Testing Strategy

| Criterion | Checked by |
| --- | --- |
| 1 | `link.rs`: the fields test asserts a clear credential on the organization link and no clear token in an invitation or machine link's text, and that the sealed field is not a Turso token by shape; `join.rs` and `machine.rs`: accept and connect with the right code reach the organization, and a wrong, a lapsed-link and a missing code are refused with `CODE_REFUSED`, the lapsed-link sentence and `CODE_MISSING`; `connect-screen.svelte.test.ts` finds the code field on an invitation and a machine link and none on an organization link |
| 2 | `invite.rs` and `machine.rs`: the payload's credential is the session's, and `credential_expiry` of it is within four weeks of `now`, on an invitation, a reset and a machine link |
| 3 | `area.svelte.test.ts` finds the another-machine control; `machine.rs`: make, connect on a second store with the code, the record holds the organization and no member, `sign_in_by_username` admits with the unchanged password, a second connect is refused as consumed, a connect past seven days as lapsed, and a wrong code by `CODE_REFUSED` |
| 4 | `area.svelte.test.ts` with an owner finds the link block and the recovery sentence, with an administrator finds neither; `connect.rs`: `organization_connect` with the clear link records the organization and no code is asked |
| 5 | read: the two paragraphs, and 826's requirement 10, requirement 23 and *Link* entry carry a dated correction |
| 6 | `members.svelte.test.ts`: the sentence, the invite control before the first row, and for each act the row-actions trigger opened and the item present or absent per gate, with an administrator session and a member session |
| 7 | `workspaces.svelte.test.ts`: the same, plus the create control for an owner holding the authority, the refusal for one who does not, and the transfer legend under the list |
| 8 | `area.svelte.test.ts`: no `input[type=password]` until the change control is pressed, then the form surface with three and the floor sentence; the another-machine control opens a surface with one copy control and a code element with no copy control |
| 9 | `workspace-menu.svelte.test.ts`: header, radio rows with the open one checked, one workspaces row, and no invite, create or refusal element |
| 10 | `account-menu.svelte.test.ts`, signed in and out: the sign-in and sign-out spans carry `capitalize`; `i18n/tests/organization.test.ts`: both strings lowercase in both locales |
| 11 | `link.rs`: a hand-written previous-shape link is refused with `InvalidInput` and the non-link sentence |
| 12 | the integration gate; the Arabic locale test; `.changeset/` on the branch |
| 13 | `startup-sign-in.svelte.test.ts` (or the layout test that renders the no-organization state): two controls, their two sentences, and no group, database or consent named |
| 14 | `setup.rs`: over the in-memory platform holding a listing with `org-<id>`, `connect_existing` with the owner's password lands the machine holding the organization, signed in, every grant fresh; an administrator's password refused as `Forbidden` with nothing held; a registry row of an owner's machine six days old refused as `PreconditionFailed`; an empty listing still creates. `setup.test.ts` and the walk's test: `held` reaches the `existing` step, `empty` the name step |
| 15 | `store.rs` and `connect.rs`: the row after connect, sign-in, sign-out and disconnect; `connected_machines` at six and eight days; no signer on any of the four writes |
| 16 | `grep` over the Rust source for `LINK_CREDENTIAL_LIFETIME`, `link_credential_sealed`, `Credential::Clear` and `"never"` finds nothing; `link.rs`: a text with no half is refused; `area.svelte.test.ts`: no link block for the owner; `connect-screen.svelte.test.ts`: no code-free path; read: the two corrections |
| 17 | `connect-screen.svelte.test.ts`: link and code fields on the first step; an invitation then the two password fields; a machine link connects with no further field; an unreadable link marks the link field and a wrong code the code field |
| 19 | `members.svelte.test.ts`: one card per account with its standing, the add control at the foot, each act on the menu by its gate, the owner's card empty for an administrator; `invite.rs`: an account made with no password refused at the wall until its link is opened |
| 20 | `link.rs` or `invite.rs`: the first kind opens with a chosen password and lands signed in, the second lands at the wall, an account with a machine signed in is refused, a reset unsets and the next link asks a password, single use and seven days; `connect-screen.svelte.test.ts`: the choose-password fields for the first kind, the wall for the second; `area.svelte.test.ts`: no link act in the you section |
| 21 | `workspaces.svelte.test.ts`: one card per workspace with its facts, the create control or the refusal at the foot, the three acts by their gates, the transfer beneath |
| 22 | `role.rs` and `setup.rs`: the offer is refused for an unset account and by a non-owner; the acceptance re-keys and every row and certificate verifies under the new key; a second machine holding the old key follows the succession and verifies; the new owner connects a fresh machine with their password; the founder is refused as an administrator; a planted seal opens nothing; `members.svelte.test.ts` finds the offer and the withdrawal on the owner's card; `area.svelte.test.ts` finds the acceptance in the you section of the offered member and the authority sentence for a new owner holding none |
| 23 | `members.svelte.test.ts` and a `member-sheet.svelte.test.ts`: the three sections, the sentence per role and per act, the chooser adding an act, the absence of also-allowed for an administrator, the save calling the three acts and a refusal marking its section, the menu without the two entries, the tray opening the role table; the locale tests over every new sentence |
| 24 | `area.svelte.test.ts` and `section.test.ts`: the four sections by their blocks and the absence of the others, the retired addresses opening the right section, the member session, the rail's row; the locale tests over the four names |
| 25 | the standing block's test: one sentence per standing with the moment, the control, no badge, no "sync"; the Rust sync store's test: `last_reached_at` written on a completed replication and absent before |
| 18 | `removal.rs`: every workspace database and the organization database deleted with `OrganizationDeletedByHuman`, the machine holding nothing after, an administrator refused, a wrong password refused before any delete; `forget.rs`: a machine whose pull says the database is gone forgets at launch; `area.svelte.test.ts`: the control for the owner and not for an administrator, the confirmation on the form surface |

## Operational Considerations

- **The organization's own link is the owner's recovery copy and nothing else now.** The
  sync section says so beside it. An owner with every machine gone connects with it and
  signs in; the walk is unchanged.
- **A link's life is the shorter of seven days and its credential's.** The panel prints the
  date, so an invitation made by an administrator whose grant renews in three days says three
  days, and the owner's machine renewing grants is what lengthens the next one.
- **A second machine is connected by the member alone.** Nobody else can make the pair, and a
  member who lost every machine asks for a reset, which is the path that already exists.

## Technical Risks

- *Added 2026-09-15.* **The unverified read.** `connect_existing` reads member rows before any
  key can verify them; the read is a function with one caller, its docstring says why, and a
  test pins that nothing else calls it. What it yields is used only to find a vault the
  password opens, and the key that vault derives is what verifies everything after.
- **What a deleted database answers.** Whether libsql reports a database deleted on the platform
  as a refusal the shell can tell from a network fault has not been run here; the delete ticket
  establishes it and keys `forget`'s new sign on it, or records that it cannot and says what a
  machine meets instead.
- *Added 2026-09-16.* **The signed preimage with an optional column.** A row without the seal
  must hash exactly as before; the test that verifies every row after a transfer, and one that
  verifies a row written before the column, are what guard it.
- **The listing's loose prefix.** `org-chart` in the owner's group reads as an organization
  database today and would be offered for connection; the connect then fails to find the rows
  and refuses, which is the same outcome the create's refusal gives, and no better.

- **The serde shape of `credential`.** An externally tagged enum serialises as
  `{"clear": "..."}` or `{"sealed": "..."}`, which is what the plan spells; the fields test
  pins both texts so a derive attribute cannot drift them.
- **The unsigned table.** A reviewer meeting `machine_link` with no signature reads it as a
  gap; the docstring on the table and the paragraph in the organization context say why it is
  the epoch's shape, and a test writes a rewritten row and shows it lands at the wall.
- **Dropdown menus under vitest.** The row-actions block is opened in tests the way
  `record-card`'s own test opens its menu; if the portal misbehaves under jsdom the block's
  test opens it through the primitive's `open` prop rather than a click.
- **The extracted handover block** has two hosts with different clipboard handlers; keeping
  `copied` and `onCopy` as props rather than reading the clipboard inside is what keeps the
  invite form's test renderable without one.

## Constraints and notes of each ticket

### 01 · fix(layout): the account menu's rows are cased alike

**Constraints.**

- **Casing anywhere else is out of scope** (spec, *Out of Scope*): the identity block's
  sign-out button and the wall's sign-in button are not touched.
- No changeset: the change is a class on two rows, and nothing a person reads changes.

### 02 · feat(layout): the workspace menu is the workspace and the switch

**Constraints.**

- **Read [[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], *The two
  menus*.**
- The menu's docstring is rewritten to say what the menu is now and to date what it was;
  the ClickUp reference of 2026-08-20 and 826's requirement 17 are named as what it was.
- Strings that retire are removed, never left as unused keys.

### 03 · feat(organization): a link carries one sealed payload

**Constraints.**

- **Read [[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], *The link
  carries one sealed payload* and *Interfaces*, and the research file it cites.**
- **The code is checked by being used, never compared** (826, requirement 23): no stored
  verifier, no boolean. A wrong code fails the AEAD tag.
- **[[rules/credentials]]**: the unsealed credential lives in the `CredentialSlot` for the one
  pull and is held nowhere on disk; the code crosses typed, as today.
- **Nothing under a signature changes.** `invitation.v2`'s preimage is untouched.
- **The old-shape refusal is the migration** (plan, *Migration*): `forget::old_shape` gains
  no variant, and the seven-tables pin stays seven until ticket 04.
- The connect screen's flow is ticket 05's; this ticket keeps it compiling and its existing
  tests passing where they still describe the flow, marking the rest for 05 rather than
  deleting them.

**Notes.**

- *2026-09-15, at integration.* `forget::OldShape::InvitationWithoutCodeSeal` was retired with
  the column it read: the sign took an `invitation` table with no `code_seal` for the old shape,
  and with the column dropped it would have read every replica this build writes as old and wiped
  the machine at launch. The ticket said `forget::old_shape` gains no variant; it gains none and
  loses one. What the sign uniquely caught was a replica written inside effort 826 between two of
  its tickets, and nothing is published, so the change is confined to the two dropped columns the
  plan states. The forget test now asserts that shape is kept.
- The connect screen keeps compiling and one of its tests is skipped for ticket 05 by name; two
  others were rewritten because their subject survives (the refused step written out literally,
  and no username named from a link alone).
- `layout/component/organization-dialogs.svelte` changed here, since it hosted the fresh-code
  path; ticket 02's claim that it is unchanged is about ticket 02's diff.

### 04 · feat(organization): a member connects their own next machine

**Constraints.**

- **Read [[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], *A second
  machine is a link with an unsigned row behind it*.**
- **The row is unsigned on purpose** (spec, *Risks*): no certificate is read or written, and
  the test that rewrites the row is what records the limit.
- **The link's credential is used for the one pull and held nowhere**; the wall's sign-in
  fills the slot from the vault as it does today.
- **[[rules/module-layout]]**: `machine.rs` is a module beside `join.rs`, registered in
  `organization/mod.rs`.

**Notes.**

- *2026-09-15, at integration.* `machine::connect` takes the Argon2id parameters from its caller,
  as `join::accept` and `machine::make` do, because the seal does not carry them and the tests
  cannot derive at shipping cost; the command passes `setup::SHIPPING_KDF`. The signature above
  omitted the parameter and is read with it.
- Four private helpers of `invite.rs` (`generate_link_secret`, `held_credential`, `link_expiry`,
  `random_id`) widened to `pub(super)` so the machine link is minted through the same
  seven-days-or-the-grant decision rather than a copy.
- The organization context's *Organization* entry said seven tables; corrected to eight, naming
  the machine link, in this commit.

### 05 · feat(organization): the connect screen judges after the code

**Constraints.**

- **Read [[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], *The
  connect screen judges after the code*.**
- **The screen holds the link's text and the code, never a credential** ([[rules/credentials]],
  *Client boundary*).
- **A machine already holding the organization** meets an invitation link at the wall's
  disclosure as today (826, requirement 11): the accept passes through the connect where the
  organization is the held one.

**Notes.**

- *2026-09-15, at integration.* The child stopped once: every link standing crossed the boundary
  as `forbidden`, the same code as a wrong code, and the plan's "keyed off the Rust code" had no
  code to key on. Decided by the orchestrator as a factoring call inside the plan: `error.rs`
  gains `Refused { reason: lapsed | consumed | revoked | replaced, message }`, which the module's
  own contract permits; `invitation_refused` and `machine_link_refused` return it; `refused`
  joins the TypeScript codes with `toTauriRefusalReason` beside `toTauriErrorCode`; eight Rust
  assertions moved from prose to the variant and a test in `error.rs` pins the wire shape.
- `JoinRefusal` has five values, `replaced` being a machine link's alone; `common.errors.refused`
  exists in both locales because that map is typed exhaustively over the codes.

### 06 · feat(settings): the you section states facts and writes on the form surface

**Constraints.**

- **Read [[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], *The you
  section states facts and writes on the form surface*.**
- **[[rules/interface]], *Form surface* and *Validation errors***: the dialog is one
  component of declared weight, and a refusal marks its field.
- **The clipboard stays the host's**: the handover block reads none, which is what keeps the
  invite form's test renderable without one.
- **[[rules/frontend]]**: the route owns the mutation and hands the area a callback, as every
  other act in the area is handed.

**Notes.**

- *2026-09-15, at integration.* A refusal from the change is marked on the current-password
  field with `aria-invalid` and a `Field.Error` rather than the callout the old form drew, which
  is what [[rules/interface]], *Validation errors*, asks. The handover block keeps the
  `data-invited-*` names inside it so the invite form's test stays unedited; its root is
  `data-link-handover`. The changeset conflicted with 07's paragraph at integration; both kept.
- The spec's constraint that the look is judged on the real organization is the orchestrator's
  for this section as for the members section; the dev build launched for ticket 07 serves it.

### 09 · feat(organization): every connected machine is registered

**Constraints.**

- **Read [[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], *Every
  connected machine is registered*.**
- **Unsigned on purpose** (spec, *Risks*): no certificate is read or written.
- **One reader.** `connected_machines` is called by nothing in this ticket; ticket 10 is its
  caller. Nothing in the settings area lists machines (spec, *Out of Scope*).
- **A record written before this field** is migrated on launch and never refused.

**Notes.**

- *2026-09-16, at integration.* `connected_machines(verifying_key, now)` takes the key beside
  `now`, as the ticket's signature did not say, because the store has no member read that skips
  the chain check; ticket 10 passes the session's. `join::accept` also names the member, since an
  accepted invitation is a sign-in. The launch read refreshes the row only where a replica is
  open, which is a machine that came back signed in; a machine at the wall has no credential, so
  its row is refreshed by the sign-in that follows. The organization context's table count moved
  from eight to nine in the same commit.

### 10 · feat(organization): the account connects to the organization the group holds

**Constraints.**

- **Read [[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], *The account
  connects to the organization the group holds*, and the research file it cites.**
- **The derived key is the anchor** (spec, *Constraints*): the row's key is compared and never
  trusted; the unverified read leaks into no other caller.
- **Only the owner's machine mints**, and this mints on the owner's own consent.
- **The password never crosses back** ([[rules/credentials]], *Client boundary*): it goes in,
  facts come out.
- **826's requirement 21 still holds**: nothing here creates in a held group.

**Notes.**

- *2026-09-16, at integration.* Seven departures from the ticket's letter, all reported by the
  child and accepted as factoring: `group_inspect(platform_token, mcp)` reads a fresh listing
  rather than the recorded account, because the recorded route skips the one-organization check
  on a later create; `connect_existing` takes no `kdf`, the vault row carrying its cost; the
  registry gate is read with the organization row's own key, since it runs before any password
  work, and the row's key is proved the derived one a moment later or the run is refused;
  the wall's one sentence names "the organization this turso account holds", since the name
  opens only after a vault does; the connect step still counts itself as step 1 of 3 and the
  existing step as 2 of 2; the organization context's one-organization bullet was corrected in
  the same commit; `cargo fmt --check` fails on this tree with the same 35 hunks it failed with
  before, none this ticket's, and it is not in the lint gate.
- `connect::record` is now the one writer of `HeldOrganization` outside the first run; nothing
  from the unverified read reaches the session, since past the key comparison the sign-in is the
  wall's own over verified rows.

### 11 · feat(organization): the way in is an account or a link and a code

**Constraints.**

- **Read [[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], *The way in
  is an account or a link and a code*.**
- **The organization link still decodes in this ticket** and takes its wall path with an empty
  code; ticket 12 retires it. Do not remove it here.
- **[[rules/interface]], *Validation errors***: a refusal marks its field.
- **The screen holds the link's text and the code, never a credential.**

**Notes.**

- *2026-09-16, at integration.* The decode and the acts both answer `invalidInput` for two
  different fields, so one function could not tell a non-link from an untyped code: the read's
  refusal is caught apart and `inspectionFailed(link, code, error, describe)` marks the link
  field on the paste step, and `joinFailed` marks the code field. The `unreadable` step kind
  folded into `paste.isUnreadable`, since it drew the same form. A link the operating system
  hands over lands in the field with the code still to type, since nothing can be acted on
  without the code.
- The human, seeing the first screen in the running build, asked for simple words and shorter
  lines under the options; the six strings were cut at integration in both locales (the
  subtitle, the two option sentences, the connect form's title, description and the two field
  labels).

### 12 · feat(organization): the organization's own link retires

**Constraints.**

- **Read [[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], *The
  organization's own link retires*, and finding 6 of the research file it cites.**
- **Nothing under a signature changes.**
- **A replica carrying the dropped column is opened, never refused**: `forget` gains no sign.

**Notes.**

- *2026-09-16, at integration.* The grep half of the first criterion and its test half cannot
  both hold literally: the test that opens a replica still carrying the column has to name it;
  the test stands. `OrganizationCreated` lost `joinLink` and `LinkShape.expiresAt` is no longer
  optional, since with `half` required neither had a producer. The changeset's first paragraph
  also named the link as the recovery copy and was cut; 826's criterion 10 carries a dated
  correction beside requirement 10's. `connect::connect` takes the credential its caller
  unsealed and spends it on one guard, a blank credential refused by name. The spec's own
  criterion 4, superseded by requirement 16, is struck with a dated note at integration.

### 13 · feat(organization): the owner deletes the organization

**Constraints.**

- **Read [[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], *The owner
  deletes the organization*.**
- **[[references/turso]], *Never run***: a delete is one of the fixed reasons, as a variant of
  the type, and nothing else in this ticket deletes.
- **[[rules/interface]], *Form surface***: the confirmation is the shared surface at declared
  weight; the password field is marked on a refusal.
- **No live test deletes anything the human did not provision for it.**

**Notes.**

- *2026-09-16, at integration.* `delete_organization(app_state, platform, password)`: the act
  both deletes and forgets, and the forget needs write access to the locks a `store` and a
  `session` would be borrowed from, so it takes the app state and reads them under short
  guards; `now` had nothing to stamp. `abandon_the_consent` is not called because `forget`
  already clears the token and the slug. The delete refuses any workspace name that is not a
  `ws-` database.
- **Raised, carried to the close:** a machine sitting at the wall at launch reaches no
  organization database, so it learns the organization is gone one launch after the sign-in
  whose pull fails, not at the launch itself. Reading the sign on the sign-in's pull would
  close it; the criterion does not ask for it.
- What a real deleted Turso database answers was not run, since running it deletes one; the
  sign fires on 404 alone and never on 401 or 403, which is the safe direction.

### 14 · feat(organization): a link admits a machine to an account

**Constraints.**

- **Read [[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], *A link
  admits a machine to an account*.**
- **Nothing under a signature changes.** The row an account is made with is the row `issue`
  wrote; only the link moves.
- **The two link kinds are ticket 03's and 04's**; this ticket chooses between them and adds
  none.

**Notes.**

- *2026-09-16, at integration.* Requirement 20 offers a link while the password is not set
  **or** no machine is signed in; the ticket's criterion and the spec's criterion 20 said the
  refusal unqualified, and the child built the unqualified one and raised it. The requirement
  wins: the gate in `invite::make_link` now bars only an account with a password, the test
  registers the machine again after the reset and still gets a link, and criterion 20 in the
  spec is reworded to match.
- The locale invariant reserves the word "account" for Turso in `organization.*` strings, so
  the screens say "member" ("add a member", "a new member"); the keys keep the engineering word.
  Ticket 15 meets the same choice.
- `invitation_link`, `invitation.link` and `useInvitationLink` are unreferenced by any screen
  and were left for ticket 15 to keep as a copy act on the card or remove.
- Forty-one Rust fixture sites keep a `#[cfg(test)]` pair, `make_account_and_link` and
  `reset_account`, named as scaffolding; the shipping surface is the three acts. `write_account`
  issues a certificate on `role == administrator || signs_rows(permissions)`, closing a row that
  could otherwise carry a signing act with no certificate behind it.

### 15 · feat(settings): the members section is a directory of accounts

**Constraints.**

- **Read [[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], *The
  directories*.**
- **[[rules/interface]], *Row activation* and *Record card actions***: activating a card opens
  its record; the acts are the card's menu.
- **The look is judged on real accounts**, never on mock data; the human is at the machine, so
  ask before driving the running application. Simple words, short lines.
- **The transfer act is ticket 17's**; leave room for it in the owner's menu and draw nothing.

**Notes.**

- *2026-09-16, the human's first look* (the dev build from the run's worktree, their own
  organization): "the card look in members is good; but for the dropdown options text is not
  simple plain words; and as an admin/owner you should not be able to change your own
  permissions right?; also for owner they already can view everything and have access to
  everything we let them change their view access this feels invalid state; the card looks
  good but the button is not; the members view should be similar to contracts view for example
  where there is a tray at the top and the records below also for workspaces view". Four
  findings, fixed on the branch before the second look: the menu's words go plain; nobody
  edits their own role, permissions or workspaces, so the owner's own card offers nothing
  until the transfer and a reader's own card rename alone; the add control moves from the
  foot into a tray above the cards, the contracts view's shape; requirements 19 and 21 and
  their criteria corrected the same day.

- *2026-09-16, at integration.* Five things the child raised, accepted: the parenthesis in
  "edit (rename, role and permissions, workspaces and access)" is read as the three acts 826
  gates separately, so a card's address opens the fullest edit this reader holds rather than a
  composite form; the owner's own edits resolve to workspaces and access alone, since Rust
  refuses a self-rename and a self-role-change; revoke left the section, since requirement 19's
  menu does not list it (a stale link is superseded by resetting the password or making a new
  link; the Rust act and its hook stay); the screens say "member" where the spec says account;
  `PendingInvitation` on the web side has no reader. `invitation_link`, `invitation.link` and
  `useInvitationLink` were removed from the boundary, the Rust reader of the issuer copy
  staying as the column's one reader; the credentials rule's aside naming them was corrected.
- *Second and third looks, 2026-09-16.* "everything looks good for members; but the workspaces
  in the record card feels odd; maybe an option from dropdown to view them or something like
  that; also what is the difference from remove and remove and lockdown". The chips became one
  counted line (`2 workspaces`, `1 workspace`, `no workspace yet`), the menu's workspaces
  entry opening the surface that lists every workspace with the access held; the difference
  between remove and lock out was explained (remove stops renewing, lock out also rotates the
  workspace databases held). Then: "Looks right, resolve 15". The tray is
  `organization/component/directory-tray.svelte`, reusable by ticket 16; a reader's own card
  offers nothing, since Rust refuses a self-rename; the counted line uses typesafe-i18n's real
  plural rather than the `(s)` habit the layer has elsewhere, which is raised, not taken.

### 16 · feat(settings): the workspaces section is a directory of workspaces

**Constraints.**

- **Read [[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], *The
  directories*.** The shape is ticket 15's; a need it does not meet is raised, not patched.
- **[[rules/interface]], *Row activation***: a card opens its record and nothing else.

**Notes.**

- *2026-09-16, the human's first look* (the dev build from the run's worktree): "the workspace
  card record feels odd to carry 'full access' and 'open' in the way they are shown maybe they
  don't need to be there since in the top left of the app shell already shows which one is
  open; maybe 'open' is enough; or maybe they should be shown in a different way; try showing
  it in a different elegant way". Fixed on the branch before the second look: the access line
  left the card and the open workspace carries one quiet mark; requirement 21 corrected.

- *2026-09-16, at integration.* The tray needed no new prop; the create control and the
  refusal ride as its action snippet. A card opens the members-and-access surface where the
  reader holds `grantWorkspace` and the rename only where that is all they hold, since the
  rename belongs to the open workspace alone. The member count keeps `layout.workspaceMenu.members`
  with its `(s)` habit, raised by ticket 15 and not taken here either. The menu's words draw
  the keys that already hold them, under the one-term-one-key invariant.
- The second look followed a 500 on the settings page that was not the code: Vite's hot cache
  held the settings section module from before the rebase that folded the fix in, without
  `WORKSPACE_PARAM`; a dev server restart cleared it. A rebase under a running dev server is
  where this recurs.

### 17 · feat(organization): ownership is transferred by the owner

**Constraints.**

- **Read [[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], *Ownership
  is transferred*, and its risk on the signed preimage.**
- **The key does not change**; a design that re-signs the directory is a return to plan.
- **[[rules/credentials]]**: the seed is unsealed in Rust and held in the session as the
  founder's is; nothing crosses.
- **The Turso account does not move** (spec, *Out of Scope*).

**Notes.**

- *2026-09-16, at integration.* The entry sits on the owner's own card, the account named on
  the surface (requirement 19 and criterion 19; requirement 22's "from an account's card" is
  read with them). The context's *Authority* entry carries the correction and states, in the
  same block, that the *Chain* entry's "derived from the owner's secret and stored nowhere" now
  holds for a founder alone. `invite::unset_password` already refuses an owner's row, which is
  what keeps a transferee's seal from being orphaned by a reset. The transfer surface reads
  "hand over ownership", two plain lines on what changes and what does not, a chooser, the
  password, and "hand it over".
- *Return to plan, 2026-09-16, at review round one.* The correctness axis found that a
  transferee's way back rested on the seal read out of the database it judges (a member with a
  full-access grant could replace it and re-sign the directory), that a transfer to an unset
  account orphaned the organization, and that the founder still connected afterwards. The human
  chose to reopen the design rather than record the limit. Requirement 22 is rewritten: the
  handover is two acts, the new owner's password becomes the key, and a succession record lets
  every machine follow. Ticket 22 builds it on top of this ticket's offer half; the seal stays
  as the offer's carrier and is opened only on a machine that already holds the old key.

### 18 · chore(organization): the dead surface goes and the Arabic sweep exists

**Constraints.**

- **Nothing under a signature changes**; a column stays even where its reader goes.
- **A removal is a removal**: no key, procedure or function is left renamed or commented out.

**Notes.**

- *2026-09-16, at integration.* Three stale sentences in source found by ticket 19 were folded
  in: the connect screen's docstring (two kinds of link, no organization link), the members
  section's docstring (why the account form is mounted in the shell), and
  `layout.signIn.disconnectDescription` in both locales, which named the organization's link.
  Two the child raised were closed at integration: the unread `organization.dashboard.revoked`
  key removed, and `organization.join.replaced` rewritten in both locales, since it sent the
  person to a you section act that ticket 14 retired. The `disconnectDescription` change is a
  correction of a false sentence rather than a new capability; no changeset line.

### 19 · docs(organization): what the branch falsified is corrected

**Constraints.**

- **Corrections are dated and additive** ([[protocol]]): the old sentence stays
  visible where the artifact's own convention keeps it, and the correction says what is true
  now and since when.
- **828's own spec is not this ticket's**; its contradictions were corrected by the
  orchestrator at converge.
- `.aep/` prose is exempt from the em-dash prohibition; the changeset is not.

**Notes.**

- *2026-09-16, at integration.* One correction beyond the enumerated list, the context's
  boundary sentence "only their password re-derives the organization key", true of the founder
  alone since requirement 22; accepted. Three stale sentences in source were noticed and handed
  to ticket 18: the connect screen's and the members section's docstrings, and the
  `disconnectDescription` string that still names the organization's link.

### 20 · fix(organization): the review's correctness findings are fixed

**Constraints.**

- **Each fix is the smallest that closes its finding**; nothing here redesigns.
- **The transfer is not touched here** (ticket 22 reopens it): findings 1 to 3 of the
  correctness review are its.
- **Nothing under a signature changes** beyond the seal's associated data, which is not a row.

**Notes.**

- *2026-09-16, at integration.* The review named `end_sessions_elsewhere`; the repository has
  two acts, the you section's `end_elsewhere` (keeps this machine) and the card's
  `end_member_sessions`; the gate is reachable from the second alone, so that one clears the
  register. `delete_open_machine_links_of`'s docstring still speaks of one link at a time and
  now has three callers; left for ticket 21's pass over docstrings.

### 21 · chore(organization): the review's standards findings are fixed

**Constraints.**

- **Last, so the formatter run lands on the final tree**: blocked by 22.
- **Corrections are dated and additive** ([[protocol]]).
- **Finding 9 is accepted by the human**: ticket 07's commit stays on the branch.

**Notes.**

- *2026-09-16, at integration.* Four more stale sentences the child noticed were corrected in
  this commit: two `store.rs` docstrings and a `join.rs` test comment saying a member makes a
  link for their own next machine, and the first screen's two comments naming a reset link. Two
  keys still naming a member as an account (`accountDescription`, `transferOwnershipAccount`)
  and the members section's prose calling a member an account go to ticket 23, which reshapes
  that section. The join namespace keeps the word "link", since it is the namespace about links.

### 22 · feat(organization): ownership is handed over in two acts, and the directory re-keys

**Constraints.**

- **Read [[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], *Ownership
  is handed over in two acts, and the directory re-keys*.**
- **The seal is opened only on a machine that already holds the old key by another route**,
  and the acceptance checks that before anything is rewritten.
- **Rows administrators signed are not re-signed**; their certificates are re-issued with the
  same ids so the rows stay valid. A design that re-signs them too is a return to plan.
- **[[rules/credentials]]**: the password goes in, facts come out; no key crosses.

**Notes.**

- *2026-09-16, at integration.* The plan spoke of re-signing every row the old owner signed
  directly; in this repository the owner signs through an ordinary certificate like every
  administrator, so re-issuing the certificates under the new key makes every existing row
  verify and the set to re-sign is the two swapped member rows. `accept_ownership` takes the
  machine's record by mutable reference, since pinning the new key is part of the act.
  `transfer-ownership.svelte` became `offer-ownership.svelte`. The child raised a mid-branch
  replica lacking the `succession` table; the table is in the schema applied on open with
  `CREATE TABLE IF NOT EXISTS`, so such a replica gains it at the next open.

### 23 · feat(settings): a member's role, permissions and workspaces are one sheet

**Constraints.**

- **Read [[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], *A member's
  sheet*, and the research file it cites.**
- **No act, role, level or rule changes** (826, requirement 6): the sheet calls what exists.
- **[[rules/interface]], *Form surface* and *Validation errors***: one surface of declared
  weight; a refusal marks its section.
- **Plain words, short lines**; the look is judged on real accounts, and the human is at the
  machine, so ask before driving the application.

**Notes.**

- *2026-09-16, at integration, three looks.* After the first the sheet took the form surface's
  heavy weight (the edge panel) and, inside, one tray with the role and two lists as rows; the
  save stays in the surface's footer, which the interface rule fixes as the actions' band, and
  the tray is the directory tray's shape rather than the block, since the block lacks a class
  and a legend variant for a panel (raised, not taken). After the second the acts list became
  "beyond their role": a plain list, one line per act with an x, "nothing beyond their role."
  when empty, one picker of the acts not held with checkboxes and one confirm, the signing acts
  absent for a non-owner, and the seven act sentences reworded to "can invite members" and the
  like in both locales, which the role table reads too. `access-dialog.svelte` stays for the
  workspaces section's own use; the workspaces rows keep the three stored levels.

### 24 · fix(organization): the organization schema completes itself after a pull

**Constraints.**

- **Not on open**: a fresh connect opens an empty replica before its first pull, and creating
  tables there would collide with the pages the pull brings; after the pull is the one moment
  every path passes with the remote's shape in hand.
- **Nothing under a signature changes.**

### 25 · feat(settings): the settings area has four sections

**Constraints.**

- **Read [[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], *Four
  sections*.**
- **Nothing a section held is lost, and no block changes**; this regroups and renames.
- **Plain words, short lines**; the look is judged on the real organization, and the human is
  at the machine, so ask before driving the application.

**Notes.**

- *2026-09-16, at integration, two looks.* After the first the blocks were ordered by the rule
  "what the section is about first, then what it holds, then what ends something last": the
  ownership offer first in account; sync status, the Turso account block, the members
  directory, then disconnect and delete under one "leaving" legend in organization; general and
  workspaces confirmed. The members gate moved from the section list to the directory block as
  `administersMembers`; three keys were added because two legends and the directory's name had
  been reading the rail's tab labels. Requirement 24 names the reader's own section "account"
  while 826's requirement 18 reserves the word for Turso; the guard test does not reach
  `settings.section`, and the spec's word was built. The second look: "all good", and the sync
  block raised as a sidenote (ticket 26).

### 26 · feat(settings): the sync block says a fact

**Constraints.**

- **Read [[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], *The sync
  block says a fact*.**
- **The standings and their order are `sync-status.ts`'s**; this reshapes what is drawn, not
  what is decided.
- **Plain words, short lines**; the look is judged on the real organization, and the human is
  at the machine, so ask before driving the application.

**Notes.**

- *2026-09-16, at integration.* Three decisions of the child accepted: a moment older than a
  day reads "last reached turso on <date, time>" rather than claiming up to date; the reconnect
  stays in the Turso account block beneath, the standing pointing at it where both hold; the
  nearest test was the status module's, rewritten for the sentence. Four strings outside the
  block were corrected here: three naming "the sync section", which ticket 25 retired, and the
  check-now toast that spoke of a workspace. Raised, not taken: the refusal clears key on a
  replication that brought or pushed something rather than one that completed, so a quiet
  heartbeat that reached Turso does not clear them (one word, for the close); nothing in Rust
  writes `last_error` today, so the needs-reconnect standing is latent; `note_reached` commits
  the local record on every completed replication, every five minutes.
- *Two looks, 2026-09-16 and 17.* After the first ("add more details about the section it's
  purpose not clear; maybe normal text about this section and description is the current
  status current text") the block took a legend, "this machine and turso", and a purpose
  sentence above the status line. After the second ("check now should be named sync") the
  control was renamed "sync" in both locales at integration, the word tests narrowed to outside
  the control, and requirement 25 and its criterion corrected.

### 27 · fix(organization): the handover holds at its seams

**Constraints.**

- **Each fix is the smallest that closes its finding**; the handover's design stands (plan,
  *Ownership is handed over in two acts*).
- **Rows administrators signed are not re-signed**; a certificate is issued under the pinned
  key or not at all.
- **Nothing under a signature changes** beyond what the acceptance already rewrites.

**Notes.**

- *2026-09-17, at integration.* Raised, not taken: on a replica that is truly offline a stale
  founder session can still act under the old key until the next heartbeat or state read
  reaches Turso; that is the offline-first limit, and every write it makes is refused by every
  other machine that verifies under the new key. Recorded in the spec's Risks at the close.

### 28 · docs(organization): what the last six tickets falsified is corrected

**Constraints.**

- **Corrections are dated and additive** ([[protocol]]); `.aep/` prose is exempt from
  the em-dash prohibition, source and changesets are not.
- **After 27**, so the corrections describe the final tree.

**Notes.**

- *2026-09-20, at integration.* The builder was cut by the weekly rate limit on 2026-09-17 with
  eleven files edited and uncommitted, and resumed on 2026-09-20 from that worktree; its
  corrections carry the date each was written. Two things it raised outside the findings were
  taken here, being this ticket's own subject: seven present-tense comments still placing an
  act in the you section, and two unreleased changesets, one corrected and one removed because
  the release it ships in already says those three pages are gone. The lesser duplicate keys
  (`settings.section.organization`, `settings.section.account`) stay: a section's name is its
  own term.

### 29 · feat(organization): an account is held on as many machines as it is signed in on

**Constraints.**

- **The register stays.** Machines still register, name their member, refresh and leave; the
  standing line still reads it. Only its two gates go.
- **One link admits one machine once**, and a link's kind still follows the account's password.
- **Sessions are untouched.** Signing in on a second machine ends nothing on the first; sign out
  everywhere is the only act that does.
- **Each edit is the smallest that makes the sentence true**; nothing under a signature changes.
- No em dashes in source comments, locale strings or the changeset.

**Notes.**

- *2026-09-20, at integration.* Raised by the builder and accepted: three test fixtures that existed only for the link gate went with it (the reset test's machine unregistering, `machine.rs`'s helper signing the member out, one `unregister_machine` call); two more false sentences found on a sweep were corrected (`host.ts`'s `connectExisting` docstring and the locale test's comment); `store::connected_machines` keeps its upper bound on a changed rationale, a rewritten row now buying a wrong line on a card rather than a shut way in, said in the docstring.
- *2026-09-20, at review.* One round over the ticket's diff, both axes. No functional defect. Standards found seven stale sentences the gates' removal left (a duplicated line in the context, `machine.rs`'s fixture docstring, the presence window's constant, `leave_registry`, a `session.rs` test comment, the plan naming `link::make_for`, `setup.ts`'s heading); correctness found four more (`member_link_make`'s comment, the new-organization page's docstring, `setup.ts` enumerating the refusals as if complete, the context's credential-renewal entry assuming one owner machine) and a fixture that pinned its precondition implicitly. All fixed at integration; the fixture now asserts the register names the machine. Raised, recorded in the changeset: one unopened machine link stands for an account at a time, since making the next replaces it, so a second machine is given its link after the first has used theirs.

## Tickets dropped as obsolete

### 07 · feat(settings): the members section says what it is for and every act is visible

The members section opens with a sentence saying who is listed and that the owner and
administrators make and change accounts here, with the invite control beside it; every row
carries one visible control opening the row's acts in four groups, and the hover cluster is
gone. The block that draws the control and its menu lives in the design package, so the
workspaces section draws the same one. The human has looked at it against the real
organization before this ticket is resolved.

Traces requirement 6 of
[[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], and its criteria 6
and 12.

- [x] `packages/design/src/lib/block/row-actions.svelte` takes `label` and `groups:
      RecordCardAction[][]` over the type `record-card.svelte` exports, draws an outline
      `icon-sm` button with the ellipsis glyph, labelled in a tooltip and to a screen reader,
      opening a `DropdownMenu` of the groups separated by `DropdownMenu.Separator`, each item
      the glyph and the label and a `destructive` variant where the action says so; a group
      with no actions draws no separator; a test under `packages/design/src/lib/block/tests`
      opens it and finds the groups and the separators. *Verified 2026-09-15 on the effort
      branch: `row-actions.svelte` takes `label: string` and `groups: RecordCardAction[][]` and
      draws only the groups with an action in them; `vitest run
      src/lib/block/tests/row-actions.svelte.test.ts` in `packages/design` printed `Tests 6
      passed (6)`; the menu opens on a click under jsdom, and the tooltip's content is asserted
      by the trigger's two names, the limit `back-control`'s test already records.*
- [x] `organization/component/members.svelte` draws above the list one row: the legend and a
      `Field.Description` sentence on the start side and the invite button on the end side
      for a holder of `inviteMember`; the `action` snippet and the hover cluster go; each row
      ends in one `row-actions` control whose groups are, in order, rename; role and
      permissions, workspaces and access; copy link on a pending row for its issuer, new
      link, sign out everywhere, revoke on a pending row; remove, and lock out for the owner;
      an act the session lacks is absent, and the owner's row and the reader's own offer what
      they offer today. The data attributes each act carried move onto the menu items.
      *Verified: `members.svelte` draws `Field.Set aria-labelledby="members-legend"`, the head
      row with `Field.Description data-members-description` and the invite, and one `RowActions`
      per row whose `actsOn` builds the four groups with every `data-member-*` attribute on the
      items; no `group-hover` or `opacity-0` remains in the file.*
- [x] `members.svelte.test.ts` finds the sentence, the invite control before the first row,
      and for an administrator session opens each row's control and finds every act present
      or absent by the same gates the test asserts today; with a member session the area's
      test still finds the section absent. *Verified: `vitest run
      src/lib/organization/tests/members.svelte.test.ts src/lib/settings/tests/area.svelte.test.ts`
      printed `Test Files 2 passed (2)`, `Tests 31 passed (31)`, including the section sentence,
      the owner seeing every action on every row but their own, each action drawn by its own act,
      the acts behind one visible control with the row opening nothing, and the plain member
      offered every section but members.*
- The section was run against the human's organization from this run's worktree and the
      human looked at it before the ticket is resolved; what they said is recorded under
      Notes.
- [x] Every new or changed string is written in both locales; `pnpm check`, `pnpm lint` and
      `pnpm test` pass; the changeset of ticket 03 is extended. *Verified in the run's worktree:
      `organization.dashboard.membersDescription` and `memberActions` in `en` and `ar`, the Arabic
      written; `typesafe-i18n --no-watch` leaves no drift; `pnpm check` exit 0 (desktop `9303
      FILES 0 ERRORS 0 WARNINGS`, design `2811 FILES 0 ERRORS`), `pnpm lint` exit 0, `pnpm test`
      exit 0 (design `64 passed`, desktop `177 passed`); the changeset carries a third paragraph.*

**Constraints.**

- **Read [[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], *Members
  and workspaces rows carry one visible control*.**
- **[[rules/interface]], *Row activation* and *Record card actions***: the row itself opens
  nothing; the control is the route.
- **[[rules/frontend]]**: the block reaches nothing but the design system, which is what puts
  it in the package; a reach past it moves it to `design/block/` here.
- **The look is judged on real rows** (spec, *Constraints*), never on mock data; the human is
  at the machine, so ask before driving the running application.
- **[[rules/interface]], *The visual reference***: this reshapes a surface, so the navigation
  file is opened where it exists; where it is absent, say so and proceed on the repository's
  own standards.

**Notes.**

- *2026-09-15, at integration.* `RecordCardAction` gained two optional fields, `disabled` and
  `attributes`, passed on the card's dropdown and context routes; the row needed the first for
  its busy states and the second for the data attributes the test selects by. No existing caller
  changed. A rendered `<legend>` leaves its fieldset's layout, so the legend sits inside the head
  row and `Field.Set` carries `aria-labelledby`; the workspaces section meets the same constraint.
- The changeset conflicted with ticket 04's paragraph at integration; both paragraphs kept, in
  order.

- *Obsolete 2026-09-16.* Superseded by requirement 19 and ticket 15: the human, seeing these rows in the running build, chose a directory of record cards instead; the rows and the row-actions block were built and never looked at.
- *Accepted by the human, 2026-09-16, at review round one* (standards finding 9): this ticket's
  commit stays on the branch though the ticket is obsolete and ticket 15's commit undoes it;
  dropping it would rebase fourteen later commits, and after the squash merge nothing of it
  reaches main.

### 08 · feat(settings): the workspaces section says what it is for and every act is visible

The workspaces section opens with a sentence saying what it is for, with new workspace beside
it for the owner holding the authority and the authority refusal standing in its place for an
owner who lost it; every row carries the same visible control the members rows carry, opening
rename, members and delete; the transfer stays beneath under the open workspace's name.

Traces requirement 7 of
[[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], and its criteria 7
and 12.

- `organization/component/workspaces.svelte` draws above the list one row: the legend and
      a `Field.Description` sentence on the start side, and on the end side the create button
      for `canCreate` or the `refusal` sentence where there is one; the `action` snippet and
      the hover cluster go; each row ends in one `row-actions` control whose groups are rename
      on the open row for a holder of `renameWorkspace`; members for a holder of
      `grantWorkspace`; delete for the owner. The row's two lines and the transfer beneath are
      unchanged.
- `workspaces.svelte.test.ts` finds the sentence, the create control before the first row
      for an owner holding the authority and the refusal for one who does not, opens each
      row's control and finds every act by the same gates the test asserts today, and finds
      the transfer legend under the list naming the open workspace.
- The section was checked against the human's organization the way ticket 07's was.
- Every new or changed string is written in both locales; `pnpm check`, `pnpm lint` and
      `pnpm test` pass; the changeset of ticket 03 is extended.

**Constraints.**

- **Read [[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], *Members
  and workspaces rows carry one visible control*.** The block is ticket 07's and is not
  changed here; a need it does not meet is raised, not patched around.
- **[[rules/interface]], *Row activation***: the row opens nothing.

**Notes.**

- *Obsolete 2026-09-16.* Superseded by requirement 21 and ticket 16: the section is a directory of record cards, on the shape ticket 15 builds.
