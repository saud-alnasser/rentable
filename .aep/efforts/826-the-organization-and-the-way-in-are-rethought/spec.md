---
status: implemented
title: Organization and way in, rethought
---

# Outcome

**One Turso account, connected once; one link to hand a colleague; one place to administer;
and the application opens where you left it.**

The person who sets rentable up brings a Turso account and nothing else, and the walk tells
them the truth about what the consent covers. A member gets in by opening one link and
choosing a password, and from then on that machine opens straight into their last workspace.
What a person may do is a set of granular permissions, given as a named role and adjustable
one person at a time, and everything administrative, members, workspaces, the Turso account,
sync, the person's own password, the language, updates, lives in one settings surface the
rail's two menus open. Every concept has one name.

## Scope

- **The organization model**, in Rust and in the organization database: the permission set,
  the fixed roles, per-member widening and narrowing, the invitation link that carries
  everything, the reset that is a fresh link, the session that survives a launch.
- **The way in**: the first-run walk, the connect screen, the wall, the change-password
  surface, and what startup does with a remembered session.
- **The settings area**: one surface replacing `routes/organization`, `routes/workspace`,
  `routes/account` and `routes/settings`, with the invite and workspace dialogs, the members
  list and the workspaces list rebuilt inside it.
- **The rail's two menus**, redrawn to open the settings area's sections.
- `packages/workspace-permission`: the act table and the role table.
- The English and Arabic strings all of the above read, and the tests that pin them.
- `[[contexts/desktop/organization]]`, `[[contexts/desktop/remote-sync]]` and
  `[[contexts/repository]]`, corrected where this changes what they say.

## Requirements

*The organization* (*round one, 2026-09-13*)

1. **Only the owner holds a Turso account.** The organization lives on the owner's account
   as 819 built it; members are made inside the application and never touch Turso. *Chosen
   over every member holding a Turso account: a Turso organization with members needs the
   Scaler plan, 29 dollars a month, and the documentation says only an owner or admin may
   mint the token the consent produces, so a plain member may not be able to sign in at all
   ([[efforts/826-the-organization-and-the-way-in-are-rethought/evidence/research/what-an-organization-with-members-costs-on-turso]],
   [[efforts/826-the-organization-and-the-way-in-are-rethought/evidence/research/what-a-turso-member-can-do-through-the-consent]]).
   Chosen over a single-person application because it drops what 819 and 824 built.*
2. **An organization holds several workspaces, and a member reaches only the ones they were
   given**, at full or read-only access. This is 819's model and the human's picture of
   2026-09-13; the switcher in the rail stays. *Chosen over workspaces shared by everybody
   and over one workspace per organization.*
3. **A machine holds one organization, or none**, and reaching another is disconnect, then
   connect. Unchanged from 824's requirement 17.

*Permissions and roles* (*round two, 2026-09-13*)

4. **What a member may do is a set of granular permissions.** The grantable acts are:
   `inviteMember` (invite, and revoke or renew a pending invitation), `removeMember`
   (ordinary removal), `changeRole` (change another member's role and permissions),
   `resetPassword` (issue a member a fresh link), `renameMember`, `grantWorkspace` (give or
   withdraw full access to a workspace the actor holds full access on), and
   `renameWorkspace`. `transferOwnership` leaves the table (see Out of Scope).
5. **The acts that need the Turso authority belong to the owner and cannot be granted**:
   creating and deleting a workspace, minting a read-only credential, locking a member out,
   renewing credentials, the Turso account itself, and the organization's own link. The
   interface never offers them to anybody else, and a refusal names the owner. *Chosen over
   sealing the token into a granted member's vault: a nine-scope token with no expiry held
   on several machines is a credentials-rule change with a revocation story of its own.*
   *Corrected 2026-09-16 by
   [[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], requirement 16:
   **there is no organization's own link, so the list ends at the Turso account.** Nothing
   mints, stores, shows or accepts one. What joins the list in its place is deleting the
   organization (that spec's requirement 18): every workspace database and the directory
   itself go from the owner's account, on the owner's password, and it is refused for
   everybody else like the rest.*
6. **Roles are fixed bundles, and a member's permissions can be widened or narrowed
   individually.** rentable ships three: `owner` (every act, including requirement 5's),
   `administrator` (every grantable act), `member` (none). A role is what a person is
   invited as and what the members list calls them; the stored permissions are the truth,
   and a holder of `changeRole` can add or remove single acts on another member's row. Nobody
   changes their own permissions and nobody changes the owner's. **Giving somebody an act
   that signs rows is the owner's alone**: only the owner's vault derives the key that
   certifies a signer, so a holder of `changeRole` who is not the owner narrows anybody and
   widens only with `renameWorkspace`, the one act that signs nothing, and inviting into a
   signing role is likewise the owner's. *Chosen over owner-defined roles, which need a role
   editor, and over permissions with no role name, which leave the members list with no
   one-word summary. The owner-only sentence was chosen on 2026-09-13 in the plan over sealing
   the organization key into administrators' vaults.*
7. **A member who is given an act that writes another member's row can sign it.** The chain
   819 built stays: what a member may do is what their signed row carries, every command
   refuses again on the row, and a row is verified against the key the link pinned. How a
   widened member comes to hold a certificate, and when it is retired, is `plan.md`'s.

*The way in* (*round two, 2026-09-13*)

8. **An invitation is one link.** Inviting asks for a username, a role and the workspaces
   with their access; what it produces is a single `rentable://` link and the sentence that
   rentable cannot send it. Opening the link on a machine that holds no organization
   connects the machine, names the organization, and asks the person to choose a password;
   on choosing it they are signed in and inside their first workspace. *Corrected
   2026-09-14: the link named the username too, which meant opening the invited vault with
   the link's secret alone; requirement 23 makes that secret one half of what opens it, so
   the username is named only once the person is in.*
   The link admits whoever opens it first, once, and lapses after seven days; the pending row
   offers it to copy again until then, to the person who issued it, and a new link to anybody
   else with the act. No password is handed over or shown: the secret that opens the vault
   the first time is inside the link. *Chosen over the organization link plus a username and
   a handed password.*
   *Corrected 2026-09-16 by
   [[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], requirements 19 and
   20: **inviting is two acts now, and the first of them produces no link.** An account is made
   from the members section's tray with a username, a role, its permissions and its workspaces,
   and `member_create` answers the account and nothing to hand over; it holds no password until
   its first link is opened. The link is the second act, on the account's card:
   `member_link_make` answers the link and its six-character code together, and it is what an
   invitation is. **Nothing offers a link to copy a second time.** A fresh link supersedes a
   stale one, so the copy-again control and the pending row that carried it are gone, and a
   link is offered while the account has no password or no machine is signed in on it. The rest
   holds: one link, admitting whoever opens it first, once, lapsing after seven days.*
9. **A reset is a fresh link.** A holder of `resetPassword` issues a member a new link; the
   member opens it and chooses a new password. The member's grants are re-sealed as reissue
   does today, only over the workspaces the issuer holds full access on, and the rest are
   named as unreachable. The member's own password change, from the settings area, still
   needs the current password.
   *Corrected 2026-09-16 by
   [[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], requirement 20:
   **a reset is not a link.** `member_password_unset`, held to `resetPassword` as before, takes
   the account's password away and hands nothing over; the re-sealing of grants over the
   workspaces the issuer reaches happens there, and the rest are still named as unreachable.
   What restores the person is the next link made for that account, a separate act on the
   card held to `inviteMember`, and it asks them to choose a new password because the account
   has none. The member's own password change is unchanged.*
   *Corrected 2026-09-17 by the same spec's Risks, struck at converge: the link act is held to
   `inviteMember` or `resetPassword`, in `invite::make_link`, in the router and on the card, so
   whoever may take a password away may hand back the link that gives one. "Held to
   `inviteMember`" above was the gate before the human's call.*
10. **The organization link stays, for a second machine.** An existing member connects a new
    machine with the organization's link and signs in with their username and password, as
    824 built. The connect screen takes either kind of link in one field and reads which it
    is. The owner restored on a second machine repeats the consent from the settings area.
    *Corrected 2026-09-15 by
    [[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], requirements 3 and 4:
    the organization link is not what a member is handed for a second machine any more. It carries
    the never-expiring read-only credential in the clear, so every copy of it in every chat reads
    the directory forever; it stays as the owner's recovery copy, for when every machine is gone,
    and a member makes their own second-machine link and code from their you section. The connect
    screen still takes one field and still reads which kind a link is, from the link's own text
    rather than from a row behind it.*
    *Corrected again 2026-09-16 by the same spec, requirement 16, which supersedes its own
    requirement 4: **the organization link is gone.** It was the one credential this application
    held that never lapsed, and nothing here rotated it, so every copy of it read the directory
    forever. Nothing mints, stores, shows or accepts one now; a member connects their own next
    machine from their you section, and an owner whose every machine is gone repeats the Turso
    consent and signs in with their username and password (828, requirement 14). The connect screen
    still takes one field for the link, and now a second for the code that comes with it, because
    every link left has one.*
11. **The wall is the login page of the held organization**: its name, a username, a
    password, unlock, and at the foot disconnect and a way to the connect screen for a
    person holding a link, since a reset link is opened by somebody whose machine already
    holds the organization. Otherwise unchanged from 824's requirement 7. It is reached after
    a sign-out or on a machine connected by the organization link. *Corrected 2026-09-15, on
    the human's first run: the organization's name is the card's title with "sign in to
    continue" beneath it, the fields are username and password and the primary is sign in;
    the link and the disconnect sit behind one quiet "trouble signing in?" disclosure at the
    foot, so neither competes with the form and both stay reachable for a person who cannot
    sign in; and signing out lands on the wall from any address, `/settings` included.*
12. **A signed-in machine stays signed in.** After a sign-in the machine keeps what it needs
    to open the member's vault, and the next launch opens straight into the last workspace
    under the loading surface. Signing out forgets it and shows the wall. The password is
    asked again only to change it. *Chosen over a password on every launch, on the reading
    that a machine is nearly always one person's; the risk on a shared machine is recorded
    below.*
    *Corrected 2026-09-16 by
    [[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], requirements 18 and
    22: **the password is asked again for three acts, not one.** Changing it is the first.
    Deleting the organization (`organization_delete`) and handing it to another account
    (`member_transfer_ownership`) each ask for it too, because each needs the owner's own vault
    open, and each is confirmed on the form surface that takes it. Nothing else asks, and a
    launch still does not.*

*The first run*

13. **The walk is connect, name, workspace, as 824 built it, and its connect step says what
    the consent covers.** No instruction to create a group. The step says that the consent
    covers every database in the group chosen, that on a Free or Developer account there is
    exactly one group, so a Turso account used for rentable alone is the clean choice, and
    that on a paid account an empty group is the one to pick. The succession sentence stays,
    shorter. Nothing is typed but the organization's name, the owner's username, a password
    and the first workspace's name. *Corrected 2026-09-15, on the human's first run: the
    name step also asks for the Turso group picked on the consent screen. Turso's create
    began refusing a request that names no group, and on an empty group the application
    cannot learn the name (the listing is empty, the token carries the group's uuid and not
    its name, and the MCP tool set has no group tool); the person who picked it a moment
    earlier can say it. The connect step still carries no instruction to create a group.
    Corrected again the same day, on the human's second run: the field is the last resort,
    not a step. The application first tries the create without a group, then with Turso's
    default group, then with the group uuid the consent token carries, and asks for the
    name only where all three are refused over the group; a group that already holds
    anything never asks, since the listing names it. Corrected a third time on the third
    run, where Turso refused all three: the application first learns the name on its own,
    from a group-listing tool where the MCP server offers one and otherwise from the
    Platform API's user endpoint and the groups under the personal organization it names,
    picking the group by the token's uuid; the field stays the last resort. On the fourth
    run both answered nothing: a group-scoped token is refused every organization-level read,
    the user endpoint included, and on an empty group there is no database to read the
    organization's slug from, so no listing and no chooser is possible there. The one case
    left, an empty group not named `default`, asks the name once as a step said beforehand
    on the connect step, not as a refusal.*

*The settings area* (*round three, 2026-09-13*)

14. **One settings surface, sectioned, replaces four pages.** `/organization`, `/workspace`
    and `/account` are retired; `/settings` holds a section rail and these sections, in this
    order: `general` (language, ending soon), `you` (username, role, organization, change
    password, sign out), `members`, `workspaces`, `sync` (sync status and sync now, the
    account refusal, the Turso account with reconnect and forget, the organization link,
    disconnect this machine), `updates`, `diagnostics`. Each section is addressable so a
    menu can open it. What a section shows is gated by what the session permits, and a
    section with nothing to show for this member is absent, not empty.
    *Corrected 2026-09-16 by
    [[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], requirement 16:
    **the sync section shows no link.** The organization's own link retired, so what that
    section holds is the sync status and sync now, the account refusal, the Turso account with
    reconnect and forget, and disconnect this machine, with the owner's delete of the
    organization beside the account (that spec's requirement 18). The seven sections and their
    order are unchanged, and so is what gates each one.*
15. **The members section is one list.** A row is a username, an avatar, a role, the
    workspaces held with their access, and for an invited person who has not yet signed in
    a pending mark with the expiry. Row actions, each behind its act: change role and
    permissions, workspaces and access, rename, new link, remove. Remove asks once and
    offers lock out in the same dialog, for the owner, with its cost; a pending row offers
    copy link to its issuer, new link, and revoke, and revoking a person who never signed in
    removes them. The invite button opens the invite dialog. *Pending
    invitations as rows in the list was chosen over a section of their own.*
    *Corrected 2026-09-16 by
    [[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], requirement 19:
    **the section is a directory of record cards, and three of the details above went with the
    rows.** A card carries one standing line of three, no password yet, no machine signed in, or
    a machine signed in, in place of the pending mark and its expiry; the standing is read from
    requirement 15's register of that effort. Remove and lock out are two entries on the card's
    menu, each with its own confirm, rather than one dialog offering both. **And there is no
    pending row**, so copy link, a fresh code and revoke are gone: a fresh link supersedes a
    stale one and unsetting the password reseals the vault, which is what those three were for.
    What the card's menu carries is the edit, one link act, the reset, signing out everywhere
    and leaving, each on the gate this requirement gave it, and an account is added from the
    tray above the cards rather than from an invite button.*
16. **The workspaces section is one list.** A row is the name, the member count and whether
    it is the open one; row actions are rename (`renameWorkspace`), members (who holds it
    and at what access, `grantWorkspace`), and delete (owner, asking once and naming what is
    lost). New workspace is the owner's button and opens the workspace dialog. Export and
    import stay, acting on the open workspace, in this section.
    *Corrected 2026-09-16 by
    [[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], requirement 21:
    **the section is a directory of cards, not a list of rows.** A card is one workspace, the
    shape the members section takes: the name, how many people hold it, and a solid disc before
    the name of the one open on this machine, whose word reaches the reader through a tooltip and
    an accessible name rather than as a badge. Activating a card opens that workspace's members
    and access surface, and rename, members and delete are in the card's own menu, each still
    behind the gate this entry gave it, with an act the reader does not hold simply absent. The
    control that makes a workspace is in the tray above the cards with the section's name and its
    sentence, rather than a button beside the list, and the reason stands in its place where this
    machine cannot reach the Turso account. Export and import stay, beneath the cards, under the
    name of the workspace they act on.*
17. **The rail's two menus open the sections.** The workspace menu keeps the switcher and
    offers workspaces and invite; the account menu offers you, settings and sign out. The
    two dialogs (invite, new workspace) open from the rail and from the settings area alike,
    as 824's requirement 12 built. *Corrected 2026-09-15, on the human's first run: the
    account menu offers settings and sign out only (settings and sign in when nobody is
    signed in); the you section is reached from the rail, the palette and the address.*
    *Corrected 2026-09-16 by
    [[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], requirement 9:
    **invite left the workspace menu, and so did new workspace.** The menu is the workspace and
    the switch: its header, the workspaces this member holds with the open one marked, and one
    row to the workspaces section, with no refusal sentence standing in for either act. Both
    live in the settings sections they belong to, where an account is added from the members
    tray and a workspace from the workspaces tray. The two forms are still mounted once in the
    shell, as 824's requirement 12 built, but the settings area is the only place that opens
    either, so they no longer open from the rail and the settings area alike.*

*Vocabulary*

18. **One name per thing, in both locales.** `organization` is the business on its Turso
    account; `member` is a person in it; `Turso account` is the only thing called an
    account, and a member's own row is `you` or their username; `workspace` is a set of
    records; `invitation link` and `organization link` are the two links; `access` is full
    or read-only on a workspace; `role` is the bundle and `permissions` the acts;
    `connect` and `disconnect` are a machine and the organization; the Turso consent is
    `connect Turso account` and `forget Turso account`; `sign in` and `sign out` are the
    member. `pending account`, `unlock your place` and every string the retired pages read
    go.
    *Corrected 2026-09-16 by
    [[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], requirements 16 and
    20: **`organization link` names nothing, and the two links are the invitation and the
    machine link.** The organization's own link retired with the never-expiring credential it
    carried, so the pair this entry fixed is now an `invitation link`, which asks the person to
    choose a password, and a `machine link`, which lands its machine at the wall; one act,
    `member_link_make`, makes either, and which one it makes follows the account it is made for.
    Every other word in this requirement stands: a person in the organization is still a
    `member` on every screen, down to the control that adds one, and `Turso account` is still
    the only thing called an account in what a reader meets.*
    *Corrected 2026-09-17 by the same spec, requirement 24: **the reader's own section of the
    settings area is named "account"**, the one exception. The four sections are named for what
    they hold, and the section holding your username, your password and your other machines is
    `settings.section.account` in both locales; the human chose the name on 2026-09-16 and the
    locale guard test names it as the exception. The organization strings still call nothing but
    the Turso account an account, and the guard test holds that.*

*Everything in scope*

19. **A machine holding the previous shape forgets it at startup**, as 824's requirement 17
    did: an invitation table without the column this effort adds is the signal; every
    replica is deleted, the record emptied, the Turso authority cleared, the remembered
    session forgotten, and the application opens on the first screen. Nothing is published,
    so there is no migration.
20. **Both locales, and the tests that hold the shape.** Every screen and section this
    effort adds or moves has a component test asserting what it renders and what each act
    is gated on; the Rust model tests cover every permission against every role, the
    invitation link's single use and lapse, the reset link, the remembered session and its
    forgetting on sign-out; the Arabic strings are written, not copied.
    *Corrected 2026-09-16 by
    [[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], requirement 20:
    **there is no reset link to cover.** A reset unsets the account's password, so what the Rust
    tests pin in its place is that the next link made for that account asks the person to choose
    a new one. Everything else this requirement asks for is unchanged and still covered: every
    permission against every role, the invitation link's single use and lapse, the remembered
    session and its forgetting on sign-out, and Arabic written rather than copied.*

*Added on 2026-09-14, mid-implement, at three notes the owner gave while the run was on its
third wave. Each is a decision, made in one picker round the same day; the plan and tickets
13 to 15 carry them, and nothing before them is reopened.*

21. **One Turso group holds one organization.** The first run's consent is over one group, and
    a group that already holds a rentable organization database, one named `org-` and an id,
    refuses the run on the connect step with a sentence naming the database it found and
    saying that a group holds one organization, so the person picks another group or another
    Turso account. Nothing is created and the consent is abandoned. Other databases in the
    group do not count, so a Free or Developer account's one group with unrelated databases
    in it still serves. *Chosen over requiring an empty group, which a Free or Developer
    account cannot make, and over letting two organizations share a group, which the owner
    ruled out: an organization is one group's.*
22. **A member can be signed out of every machine.** A member signs themselves out of every
    other machine from the you section and stays signed in on the one they are at; the owner,
    and whoever holds `resetPassword`, signs any member out of every machine from the
    member's row, never the owner. A machine signed out this way forgets what it remembered:
    the next launch shows the wall, and a session that is open at the time ends at its next
    sync heartbeat with the wall saying it was signed out from another machine. The
    member's password is not changed by it. *Chosen over a reset as the only remedy, which
    ends the password too, and over a session that expires on its own, which stays out of
    scope; the reading is that a person who loses a laptop, or an owner who doubts one, wants
    the sessions gone and nothing else.* The act is `resetPassword`'s because whoever may
    end a member's password may end their sessions, and administrators hold it.
23. **An invitation link is confirmed by a short code that lapses.** Beside the link, inviting
    and resetting produce a six-character code of letters and digits, shown to the issuer
    with the seconds it has left, ninety from when it was made; the issuer makes a fresh one
    from the pending row as often as they like, and anybody else with the act issues a new
    link instead. The person opening the link types the code beside the password they choose;
    a wrong code, a lapsed code or no code opens nothing, by name. **The code is a key half,
    not a check**: the link's secret and the code together are what opens the invited vault,
    so a link that leaks, is forwarded on, or is found in a chat weeks later opens nothing
    without a code that was alive when it was typed. The issuer reads the code out on a call
    or in person; it is never sent beside the link. *Chosen over a code the row checks and
    the client refuses, which a modified client holding the link walks past, and over sixty
    seconds, which leaves no room for the row to replicate to the person's machine.*
    *Corrected 2026-09-15 by
    [[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], requirements 1 and 2.
    **The code is a key half, not a check, and that half of this requirement stands.** What it
    guarded did not: the link beside the code carried the organization database's credential in the
    clear, so the code bounded the invited vault and left the directory open to whoever found the
    link. The credential is sealed in the link's own text now, under the same code and the same
    secret, because nothing reads a row before the credential is out. **The ninety seconds and the
    fresh-code control are superseded.** A fresh code would be a fresh link text to re-send, so
    there is one code per link and it lives as long as the link; the clock never bounded an
    attacker, since a credential once unsealed is held, and what does bound one is the derivation
    and the four-week life of the grant inside. A wrong code, a lapsed link or no code still opens
    nothing, by name.*

# Context

**The organization is sound and heavy, and the weight is the model's, not the screens'.**

Effort 819 put an organization on the customer's own Turso account so that rentable ships
with no server. What it built to do that is a vault per member sealed under a password, a
chain of administrator certificates signing every row, a grant per member per workspace at
two access levels, one permanent organization link, invitations that expire, generated
passwords handed over beside the link, removal at two speeds, reissue, reset, rename and a
lock-out cost. Effort 824 rebuilt the screens on top of it, and on 2026-09-13 the human
closed it after walking the first run, not because a screen was wrong but because the
experience was: too many things to hand a colleague, too many places to administer, a login
page every morning, and four pages saying pieces of one thing.

Reading the code and the evidence found five things underneath that feeling.

- **The first run asks for something the free plan cannot do.** The walk's connect step tells
  the owner to create an empty group in Turso's dashboard and pick it on the consent screen.
  `turso group create` says creating more than one group is limited to Scaler, Pro and
  Enterprise ([[efforts/826-the-organization-and-the-way-in-are-rethought/evidence/research/what-an-organization-with-members-costs-on-turso]]),
  so on a Free or Developer account the only group to pick is the one already holding
  everything, and the instruction cannot be followed.
- **Three strings to hand over, and one of them shown once.** An invitation is the
  organization's link, a username and a generated password, copied one at a time from a
  panel that says it cannot send them. The person connects with one, signs in with the other
  two, and is made to change the third.
- **A password every launch.** The vault opens for the run of the process and nowhere else,
  so every launch is the login page, on a machine that is nearly always one person's.
- **Four pages for one job.** Organization, workspace, account and settings each carry a
  slice: members and pending accounts on one, a members list with no actions and the sync
  status on another, the password on a third, the language and updates on a fourth. The
  workspace page's members row still reads "one person, and only one is possible today".
- **Half the permission model reaches no screen.** `changeRole`, `deleteWorkspace` and
  `transferOwnership` sit in `packages/workspace-permission` and in Rust with no interface,
  and the acts that do have one are gated by two coarse roles, so "administrator" is the
  only answer to "what may this person do".

*Directed by the human on 2026-09-13: rethink what an organization, a workspace, a member, an
invitation and an account are, and how onboarding, sign-in, roles, permissions and their
settings work and look; keep the domain logic, the record screens, the shell and Turso as
the sync engine. Ten choices were made the same day in three rounds and are recorded under
Requirements with their reasons.*

## Assumptions

- The OS credential store on Windows, macOS and Linux can hold what a remembered session
  needs, as it holds the Turso authority today.
- An invitation link can carry a secret that opens a vault built under it, as 819's original
  join did before 824 retired it, and the same path serves a reset.
- Opening an invitation link on a machine that already holds an organization is refused with
  the disconnect-first sentence, as connecting is today.
- The settings area's section rail fits the design package's existing sidebar and field-set
  blocks without a new block; if it needs one, the plan says so.
- The seven acts of requirement 4 are enough for the organizations expected; a 54th flag is
  the permission package's own migration story and is far away.

# Constraints

- **[[rules/credentials]], *Client boundary*: the password, the keys, the Turso authority and
  every credential stay in Rust.** A remembered session (requirement 12) is held in the OS
  credential store by Rust, and what crosses to the web layer is still facts. *Why: the
  credential boundary and the network boundary have to be the same boundary.*
- **No server, no mail, no service registered on the customer's behalf.** The invitation and
  the reset are links a person hands over themselves. *Why: 819's constraint, and the reason
  this application can ship.*
- **No key opens more than its holder's own credentials.** A reset is a reissue over what the
  issuer reaches; no escrow arrives as a convenience. *Why: 819's requirement 13 and its
  reasoning.*
- **The chain stays, and every act that writes another member's row is signed by a certified
  key.** *Why: Turso's permissions are per table, so every writer of the organization
  database can write every row, and the signatures are what make a row's authority proof
  against that (819's requirement 16).*
- **Removal keeps its two speeds.** Ordinary removal ends renewal; lock out rotates and says
  its cost. *Why: 819's requirement 14, settled twice, and nothing here changes the
  revocation radius Turso offers.*
- **Usernames stay sealed.** A wrong password still costs one derivation per member. *Why:
  824's constraint; a link holder must not learn who is in the organization.*
- **Every screen before sign-in stays on `StandaloneSurface`, every writing form on
  `FormSurface`, and the settings area is built from the design package's blocks.**
  `[[rules/interface]]`. *Why: the two rules exist so a screen reads as this application.*
- **Looks are settled on screen, on real data.** The settings area's section rail, the
  members rows and the invite result are prototyped in the running application against the
  human's own organization before the tickets that build them are cut. *Why: 824's
  history is one slot and one row set added and withdrawn after being looked at.*
- **A changeset rides with the change.** *Why: every screen here is one a person sees.*
- **Nothing here changes the rents ledger, the record screens, or the shell frame.** *Why:
  the human said these are good.*

# Checks

## What the spec asked for

1. `grep` over `apps/desktop/src` and `apps/desktop/tauri/src` finds no path that asks a
   member for a Turso consent, and the walk's connect step is reached only by the first run.
   The organization context records the declined reading and why.
2. A member invited with two of three workspaces sees two rows in the switcher and cannot
   open the third; a read-only member's write is refused by Turso, as 819's criterion 11
   already pins.
3. `organization_state_get` answers with one organization or none; connecting while one is
   held is refused. Unchanged tests from 824 still pass.
4. `packages/workspace-permission/index.ts` exports exactly the seven acts of requirement 4,
   the Rust mirror test still reads it as text and passes, and `transferOwnership` appears
   nowhere in the tree.
5. Every command that needs the Turso authority calls the owner check before anything else
   and, for a non-owner, refuses with a sentence naming the owner; a test calls each with an
   administrator holding every grantable act. No interface control for any of them renders
   for a non-owner, asserted in the workspaces and members section tests.
6. `ADMINISTRATION_BY_ROLE` gives the owner every act, the administrator every grantable
   act and the member none; `member_change_role(member_id, role, permissions)` writes both,
   refuses the caller's own row and the owner's row, and the members list shows a widened
   member's role and their extra acts. Asserted in Rust and in the section's test.
7. A member widened with `inviteMember` can invite, and the invited row verifies on every
   other client; narrowed back, a row they newly sign is refused. Asserted in Rust with the
   chain's existing tests extended.
8. `member_invite(username, role, workspaces)` returns one link and no password; opening it
   on a store holding no organization records the organization, presents the organization's
   name, the code field and a password field (the username is not presented, corrected
   2026-09-14 with requirement 8), and on submit opens the vault and signs in with `must_change_password`
   false; a second open of the same link is refused, and an open after seven days says the
   invitation lapsed. Asserted in Rust and in the connect screen's test; the invite dialog's
   test finds one copy control.
   *Corrected 2026-09-16 by
   [[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], requirement 20, with
   requirement 8 above: `member_invite` is two commands. `member_create` answers the account and
   no link, and the account form's test finds no copy control, because the form shows nothing to
   copy; `member_link_make` answers the link and its code, and the one copy control is on the
   handover block that act opens. What the link then does on a store holding no organization is
   criterion 20 of that spec.*
9. `member_reset(member_id)` returns a link; opening it on the member's machine asks for a
   new password and re-seals their grants over the issuer's reachable workspaces, naming the
   rest. Asserted in Rust. The you section's change-password form asks for the current
   password, asserted in its test.
   *Corrected 2026-09-16 by
   [[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], requirement 20:
   **there is no `member_reset`, and a reset hands over nothing.** It is two commands on the same
   account. `member_password_unset(member_id)` takes the password away: a fresh vault under a
   fresh secret, everything the resetting administrator reaches re-sealed to it, the member's
   permissions kept, and the answer naming the workspaces it could not restore. Then
   `member_link_make(member_id)` answers the link and its code, and what kind of link it is
   follows the account, so the one made after an unset asks the person to choose a new password
   when they open it. Both are asserted in Rust. The change-password half of this criterion
   stands.*
10. The connect screen accepts an organization link and lands on the wall, and accepts an
    invitation link and lands on the choose-password step, from one field. Asserted in its
    test with both link kinds. *Corrected 2026-09-16 with requirement 10: there is no
    organization link to accept. The test asserts the two kinds that are left, an invitation and a
    second machine's link, and that neither is read before its code is given.*
11. `startup-sign-in.svelte.test.ts` from 824 passes unchanged for the locked wall. *Corrected
    2026-09-15 with requirement 11: the test asserts the redesigned card (the title, the
    subtitle, the disclosure closed by default and its two rows) in both locales, and
    `shell-surface.test.ts` asserts where a sign-out lands.*
12. With a remembered session, `startup.start()` reaches `ready` with the last workspace open
    and never shows `sign-in`; after `signOut()` the next `start()` shows `sign-in` as
    `locked`; nothing under the data directory or the machine record holds a password or a
    private key in the clear, asserted by a Rust test that reads what was written. Verified
    once by hand across a relaunch.
13. `setup.test.ts` holds `fieldsPresented` to name, username, password, workspace, and the
    vocabulary guard finds no group instruction; the group field the name step shows only
    where Turso refused every way of naming the group (2026-09-15, requirement 13's second
    correction) is asserted in the walk's test as absent by default and present when asked;
    the connect step's three statements are pinned as literals in both locales and name the
    one-group fact.
14. `routes/organization`, `routes/workspace` and `routes/account` do not exist;
    `routes/settings` renders the seven sections in order for the owner, and for a plain
    member renders `general`, `you`, `workspaces` limited to what they hold, `sync` without
    the owner's items, `updates` and `diagnostics`, with no `members` section. Asserted in
    the page's test with two sessions.
15. The members section's test renders an active row and a pending row with the fields of
    requirement 15, finds each row action present only when the session permits its act,
    and finds the invite button opening the dialog.
    *Corrected 2026-09-16 by
    [[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], requirement 19,
    with requirement 15 above: the test renders cards, not rows, one per account with its
    standing line, and there is no pending row to render. Each act is read off the card's own
    menu and is still present only where the session permits it, and what the test finds
    opening the account form is the control in the tray above the cards.*
16. The workspaces section's test renders rows with the fields of requirement 16, finds
    rename, members and delete each behind their gate, finds new workspace only for the
    owner holding authority, and finds export and import present.
    *Corrected 2026-09-16 by
    [[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], requirement 21,
    with requirement 16 above: the test renders cards, not rows, one per workspace with its name,
    how many hold it and the disc marking the one open here. Rename, members and delete are read
    off the card's own menu and are each still found only behind their gate, new workspace is
    found in the tray above the cards for the owner holding the authority and is the reason
    sentence for an owner whose machine lost it, and export and import are still found, beneath
    the cards under the name of the workspace they act on.*
17. The workspace menu's test finds the switcher rows, a workspaces row opening
    `/settings` at the workspaces section and an invite row opening the dialog; the account
    menu's test finds settings and sign out and no row for the you section (corrected
    2026-09-15).
    *Corrected 2026-09-16 by
    [[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], requirement 9, with
    requirement 17 above: the workspace menu's test finds no invite row, no create row and no
    refusal sentence. What it finds is the switch rows with the open one marked and one row to
    the workspaces section. The account menu half of this criterion stands.*
18. `src/lib/i18n/tests/organization.test.ts` asserts the retired strings are absent from
    both locales and that each term of requirement 18 has one key; a read of both locales
    for every string the effort added is recorded in the run log.
19. A store of the previous shape is forgotten on the first `organization_state_get` of a
    launch, asserted in Rust with a fixture built by the shape 824 left; verified once on the
    human's machine.
20. `pnpm check`, `pnpm lint`, `pnpm test` and `cargo test` pass.
21. A first run whose group listing carries a database named `org-` and an id is refused on
    the connect step with the sentence naming it; nothing is created and the consent's token
    is gone from the credential store, asserted in Rust over a scripted listing; a listing
    with unrelated databases proceeds. The connect step's coverage statement names the
    one-organization rule, pinned in both locales.
22. Signing out elsewhere leaves the caller's own session and remembered key working and, on
    a second store connected to the same organization, makes the remembered key open nothing
    at the next launch and ends the open session at the next heartbeat, both asserted in Rust
    over two stores; `member_end_sessions` under `resetPassword` does the same to another
    member and refuses the owner's row. The you section's control and the member row's
    action render behind their gates, asserted in their tests, and the wall's sentence for a
    machine signed out from another is present in both locales.
23. `member_invite` and `member_reset` answer a link and a six-character code with its expiry
    ninety seconds out; `invitation_code` answers a fresh one to the issuer and refuses
    anybody else; accepting with the link and no code, a wrong code, or a lapsed code is
    refused by name and opens nothing, and a Rust test shows the link's secret alone opens
    neither the code seal nor the vault. The connect screen's password step has the code
    field, and the invite result and the issuer's pending row show the code with its seconds
    left and a control for a fresh one, asserted in their tests.
    *Corrected 2026-09-16 by
    [[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], requirements 1 and
    20. Requirement 23 above carries the first half of this and the criterion was not given it:
    **one code lives as long as its link**, so no expiry is ninety seconds out and nothing
    answers a fresh code. The three commands are one, `member_link_make`, which answers a link
    and its code together; `member_invite`, `member_reset` and `invitation_code` are gone, and
    so is the pending row that showed the seconds. What stands: the link's secret alone opens
    neither the seal nor the vault, a wrong, lapsed or missing code opens nothing and is refused
    by name, and the connect screen asks for the code, now on the same form as the link.*

## What proved it, ticket by ticket

### 01 · refactor(organization): the permission table is seven acts

`packages/workspace-permission` and `organization/permission.rs` carry the seven grantable acts
of requirement 4 on bits 0 to 6, the owner and the administrator carry every one of them and a
member none, every `require` call site names the act that now covers it, the acts that need the
Turso authority stay behind `require_owner`, the invitation table carries the two columns the
one-link invitation needs, and a replica written under the six-act table is forgotten at
startup. Nothing a person sees changes yet.

Traces requirement 4, requirement 5, requirement 6 (the role masks) and requirement 19 of
[[efforts/826-the-organization-and-the-way-in-are-rethought/spec]], and its criterion 4,
criterion 5 (the Rust half) and criterion 19 (the Rust half).

- [x] `packages/workspace-permission/index.ts` exports `ADMINISTRATION` as `inviteMember 0`,
      `removeMember 1`, `changeRole 2`, `renameWorkspace 3`, `resetPassword 4`, `renameMember 5`,
      `grantWorkspace 6` and nothing else; `ADMINISTRATION_BY_ROLE` reads `owner:
      maskOf(...EVERY_ADMINISTRATION)`, `administrator: maskOf(...EVERY_ADMINISTRATION)`,
      `member: 0`; `tests/permission.test.ts` is rewritten for the seven and passes; `grep -r
      transferOwnership` over `packages/` and `apps/desktop/src` finds nothing.
- [x] `organization/permission.rs` mirrors it: the enum, `ALL`, `name`, `mask_of_role`, the
      three literal lines the text-reading test pins, `mask_of_role(OWNER) == 0b111_1111`;
      `setup::OWNER_PERMISSIONS` is `0b111_1111`; the package-reading tests pass.
- [x] `workspace::grant_workspace` requires `GrantWorkspace`; `invite::rename_member` requires
      `RenameMember`; `invite::reissue_invitation` requires `ResetPassword`;
      `invite::revoke_invitation` and `invite_member` keep `InviteMember`; `removal` keeps
      `RemoveMember`; `rename_workspace` keeps `RenameWorkspace`. Every `require_owner` call is
      unchanged, and one test each in `workspace.rs` and `removal.rs` calls create, delete,
      renew and lock-out with an administrator holding all seven bits and is refused with the
      sentence naming the owner.
- [x] The `invitation` table carries `sealed_secret BLOB NOT NULL` and `issued_by TEXT NOT
      NULL`, `InvitationRecord` carries both, neither is under the invitation signature, `issue`
      writes the generated password sealed to the issuer's public key and the issuer's id, and
      the seven-tables test in `store.rs` pins the columns.
- [x] `forget::OldShape` gains a variant for an `invitation` table without `sealed_secret`;
      `old_shape` reads it after the username check; the startup test in `forget.rs` builds a
      replica of the six-act shape and asserts it is forgotten.
- [x] `organization/router.ts` gates `workspace.grant` on `grantWorkspace`, `member.rename` on
      `renameMember`, `invitation.reissue` on `resetPassword`, and `workspace.remove` on
      `procedure.member`; `organization/tests/administration.test.ts` and
      `sync/tests/router.test.ts` name the seven acts.
- [x] `pnpm check`, `pnpm lint`, `pnpm test` and `cargo test` pass.

### 02 · refactor(sync): the credential store is one module

`tauri/src/keyring.rs` holds the one way this application reaches the OS credential store,
with the test static and its turn lock, and the Turso consent files and reads its token
through it. No behaviour changes; the second entry the remembered session needs has somewhere
to go.

Traces requirement 12 of [[efforts/826-the-organization-and-the-way-in-are-rethought/spec]],
and its criterion 12 (the keyring fake the Rust tests run over).

- [x] `tauri/src/keyring.rs` exports `store(service, account, value)`, `read(service,
      account)` answering `Option<String>`, and `forget(service, account)`, over the `keyring`
      crate under `#[cfg(not(test))]`, and over a process-wide static keyed by `(service,
      account)` under `#[cfg(test)]`, with `take_the_credential_store()` and
      `CredentialStoreTurn` moved here.
- [x] `sync/turso/consent.rs`'s `store_platform_token`, `platform_token` and
      `forget_platform_token` call it with the existing service and account names; the
      `keyring` crate is imported in `keyring.rs` and nowhere else (`grep`).
- [x] Every test that took the credential store's turn (`forget.rs`, the consent's own) takes
      it from the new module and passes.
- [x] A missing entry reads as `None`, and a store refusal is an `Error::Credential` that
      never quotes the value; asserted over the fake.
- [x] `cargo test` passes.

### 03 · feat(organization): an invitation is one link

Inviting produces one `rentable://` link carrying the organization and an invitation half, and
opening it opens the member's vault with the secret inside it, reseals the vault under the
password the person chooses, consumes the invitation, and signs them in; a reset is the same
link freshly issued with the member's permissions kept; the issuer can copy a link again,
anybody else with the act issues a new one, and revoking a person who never accepted removes
them. No generated password crosses on its own.

Traces requirement 8, requirement 9 and requirement 15 (copy, new link, revoke) of
[[efforts/826-the-organization-and-the-way-in-are-rethought/spec]], and its criterion 8 (the
Rust half) and criterion 9 (the Rust half).

- [x] `JoinLink` carries `invitation: Option<InvitationHalf { id, secret }>`, encoded only when
      present; `link.rs`'s field test pins five keys on an organization link and six on an
      invitation link, and asserts neither text contains `"password"`.
- [x] `invite_member(store, session, link, invitation, kdf, now)` takes workspaces as `(id,
      access)` pairs, refuses `read-only` for a caller who is not the owner, and answers
      `Invited { member_id, invitation_id, username, join_link, expires_at,
      unreachable_workspaces }` with `join_link` the invitation link and no password field;
      `issue` takes the permissions to write, and `reissue_invitation` passes the row's own.
- [x] `join::accept(store, machine, held, link, password, credential, now)` finds the invitation
      by the link's id, refuses a lapsed, consumed or revoked one with a sentence naming which,
      refuses a link whose organization is not the held one, opens the member's vault with the
      secret, reseals it under the password with `SHIPPING_KDF` and `must_change_password`
      false, consumes the invitation, pushes, records `member_id` and `role`, and answers the
      session. A second accept of the same link is refused as consumed. Asserted in `join.rs`
      over the `invited` builder.
- [x] `join::inspect` answers `LinkFacts` with `standing` produced again for an invitation link
      and `invitation: Some(username)` where the secret opens the row; `none` and `None` for an
      organization link. Asserted.
- [x] `invite::invitation_link(store, session, invitation_id)` rebuilds the link from
      `sealed_secret` for the issuer and refuses everybody else; `revoke_invitation` on a member
      who never accepted removes them through `removal::remove_member`'s ordinary path, and on a
      reset link deletes the row alone. Asserted, including that the removed member's vault
      unseals no grant.
- [x] `join::admit` loses its handed-password branches: a member with `must_change_password`
      set is not a state this build produces, and the sign-in path treats the flag as false.
- [x] `command.rs`, `host.ts`, `platform/tauri.ts` and `organization/router.ts` carry
      `invitation_accept(link, password)` (public), `invitation_link(invitation_id)`,
      `member_reset(member_id)` in place of `invitation.reissue`, and `member_invite` with
      `workspaces: { id, access }[]`; `Invited` and `LinkFacts` in `host.ts` match the Rust
      shapes; `invite-form.svelte` and its test compile against `Invited` with the result panel
      showing one link and one copy control (its full redraw is ticket 10's).
- [x] The secrecy sweep in `join.rs` still finds no plaintext secret in any row, the generated
      password included, and a changeset for `@rentable/desktop` rides with the change.
- [x] `pnpm check`, `pnpm lint`, `pnpm test` and `cargo test` pass.

### 04 · feat(organization): a member's role, permissions and workspaces change from their row

A holder of `changeRole` writes another member's role and permissions to their row, re-signed,
and the certificate follows: gaining a first signing act earns one from the owner, losing the
last retires it after re-signing; a holder of `grantWorkspace` gives and withdraws a
workspace; and the members list reads each member's workspaces with their access and whether
an invitation is pending, from one command.

Traces requirement 6, requirement 7, requirement 5 and requirement 15 (the row's facts) of
[[efforts/826-the-organization-and-the-way-in-are-rethought/spec]], and its criterion 6,
criterion 7 and criterion 5 (the Rust half).

- [x] `organization/role.rs` exports `change_role(store, session, member_id, role,
      permissions, now)`: requires `ChangeRole`, refuses the caller's own row and the owner's,
      refuses for a caller who is not the owner any role or permission set carrying a signing
      act the target does not already hold, with one sentence naming the owner; writes the row
      re-signed with both fields; and reads it back as `MemberFacts`. Asserted in `role.rs`.
- [x] The `member` table carries `signing_public_key BLOB NOT NULL`, the verifying half of the
      key `derive_seed(ADMINISTRATOR_KEY_PURPOSE)` yields; `MemberRecord` carries it;
      `setup::create_organization` and `invite::issue` write it from the fresh secret; it is under
      `MemberAuthority` with the domain `member.v2`, the fixed vectors in `authority.rs` updated
      and the seven-tables test in `store.rs` pinning the column; `forget::OldShape` gains a
      variant for a `member` table without it, read after the invitation check, and the startup
      test in `forget.rs` asserts a replica lacking it is forgotten.
- [x] A target gaining its first signing act has `cert-<member id>` issued by the owner's
      organization key over the row's `signing_public_key` in the same call; a target losing its
      last has its rows re-signed under the actor and its certificate revoked through
      `re_sign_rows_of_certificate` and `Certificate::revoked`. A test widens a member with
      `inviteMember`, has them invite, and verifies the invited row on a second store; narrows
      them, and asserts a row they newly sign is refused with `revoked`.
- [x] `workspace::withdraw_grant(store, session, workspace_id, member_id)` requires
      `GrantWorkspace`, refuses the owner's own grant, deletes the grant and pushes; the
      member's credential is not rotated, asserted by every other row being byte-identical.
- [x] `MemberFacts` carries `workspaces: Vec<{ id, access }>` in place of `workspace_ids`, and
      `pending: Option<{ invitation_id, expires_at, standing, can_copy }>` where `can_copy` is
      whether the caller issued it; `organization_invitations` and `InvitationFacts` do not
      exist (`grep`).
- [x] `command.rs`, `host.ts`, `platform/tauri.ts` and `organization/router.ts` carry
      `member_change_role(member_id, role, permissions)` under `changeRole` and
      `workspace_grant_withdraw(workspace_id, member_id)` under `grantWorkspace`;
      `OrganizationMember` in `host.ts` matches; every consumer of `workspaceIds` and of the
      invitation list compiles (the members and invitations components read the new shape
      minimally; their redraw is ticket 10's).
- [x] `pnpm check`, `pnpm lint`, `pnpm test` and `cargo test` pass.

### 05 · feat(organization): a signed-in machine stays signed in

After a sign-in, an accepted link or a password change, the derived member key is in the OS
credential store; the first state read of the next launch opens the vault with it and the
application goes straight to the last workspace; sign-out and disconnect forget it; a key that
no longer opens the vault is forgotten and the wall shows. The forced password-change surface
and its startup state retire, since no first sign-in is on a handed password any more.

Traces requirement 12 of [[efforts/826-the-organization-and-the-way-in-are-rethought/spec]],
and its criterion 12.

- [x] `session::remember(session, organization_id)` files the member key under service
      `rentable.member-key`, account `<organization id>:<member id>`, base64url, and
      `session::resume(store, held, credential)` reads it, opens the vault through
      `open_sealed_secret_key` and `open_session`, and forgets the entry on any failure;
      `sign_in_by_username`, `join::accept`, `password::change_password` and
      `setup::create_organization` remember; `command::sign_out` and `forget::forget` forget.
      Asserted over the keyring fake in `session.rs` and `command.rs`, including resume after a
      reset elsewhere failing and forgetting.
- [x] `command::state_of` resumes inside the once-per-launch cell after the old-shape check,
      when the record names a member and the `member` slot is empty; a store refusal on
      remember is a diagnostic and the sign-in still succeeds.
- [x] A Rust test signs in, then reads `remote-sync.json` and every replica file under the data
      directory and asserts neither the member key's bytes nor the password appear.
- [x] `sync/admission.ts` has two kinds, `signInRequired` and `admitted`; `layout/startup.ts`
      loses the `change-password` state, the `changePassword` method and its port;
      `layout/component/startup-change-password.svelte` and `layout.changePassword.*` in both
      locales are deleted; `shell-surface.ts` and `+layout.svelte` lose the branch;
      `OrganizationSession` loses `mustChangePassword`.
- [x] `startup.test.ts`: a state whose first `getState` carries a session reaches `ready` with
      the last workspace open and never shows `sign-in`; after `signOut()` the next `start()`
      shows `sign-in` as `locked`.
- [x] Verified once by hand across a relaunch on the human's machine, recorded under Notes.
- [x] `pnpm check`, `pnpm lint`, `pnpm test` and `cargo test` pass; a changeset rides with the
      change.

### 06 · feat(organization): the connect screen takes either link, and the wall points at it

One field takes an organization link or an invitation link: the first connects the machine and
lands on the wall, the second names the organization and the username and asks for a
password, and on submit the person is signed in and inside their first workspace; a lapsed,
consumed or revoked link, and a link for another organization, are refused by name on the
screen. The locked wall carries a way to this screen for a person holding a reset link.

Traces requirement 10 and requirement 11 of
[[efforts/826-the-organization-and-the-way-in-are-rethought/spec]], and its criterion 10,
criterion 11 and criterion 8 (the screen half).

- [x] `organization/component/join-screen.svelte` has the steps `paste`, `inspecting`,
      `unreadable`, `unreachable`, `refused` and `password`; `refused` names which of lapsed,
      consumed, revoked or another organization; `password` shows the organization's name and
      the username as text, a password and a confirmation at `PASSWORD_FLOOR` with the floor
      sentence, a primary "join" carrying its glyph, and the corner back to `paste`.
- [x] The route inspects on paste; an organization link runs `connect` then
      `startup.standingChanged()` (the wall); an invitation link runs `connect` where nothing
      is held, shows `password`, and on submit runs `invitation.accept` then
      `startup.standingChanged()`, which enters the application. `organization/join.ts` holds
      the step transitions and `linkKind(facts)`, tested under `node:test`.
- [x] `join-screen.svelte.test.ts` renders both link kinds from one field and asserts the
      landing step of each, the four refusals, and the password step's fields and glyphs.
- [x] The locked wall renders one text control beside disconnect that navigates to the connect
      screen; `startup-sign-in.svelte.test.ts` finds it, and the wall's title, description and
      fields are otherwise unchanged.
- [x] Every new string is written in both locales, not copied.
- [x] `pnpm check`, `pnpm lint` and `pnpm test` pass; a changeset rides with the change.

### 07 · feat(organization): the walk says what the consent covers

The first run's connect step no longer asks the owner to create a group. Its three statements
say that the consent covers every database in the group chosen, that a Free or Developer
account has exactly one group so a Turso account for rentable alone is the clean choice and a
paid account should offer an empty one, and what succession costs, shorter than today.

Traces requirement 13 of [[efforts/826-the-organization-and-the-way-in-are-rethought/spec]],
and its criterion 13.

- [x] `organization/setup.ts`'s `SetupStatement` is `groupCoverage`, `accountCreation`,
      `succession`; `setup.test.ts` pins the three English statements as literals and the
      Arabic three beside them, and its vocabulary guard finds no instruction to create a
      group in either.
- [x] The connect step renders the three as the glyphed list 824 built, the dashboard action
      still inside the first item, and `setup-walk.svelte.test.ts` asserts it.
- [x] Both locales are written, not copied; the two research files under the effort's
      `evidence/research/` are cited in the ticket's commit body as where the one-group fact
      comes from.
- [x] `pnpm check`, `pnpm lint` and `pnpm test` pass; a changeset rides with the change.

### 08 · spike(design): the settings area is seen on screen before it is built

The section rail, the members list with an active row and a pending row, and the invite
result panel with one link are drawn in the running application against the human's own
organization and judged there; what was settled and what was withdrawn is written up under
the effort's `evidence/prototypes/` and the prototype code is deleted.

Traces requirement 14, requirement 15 and requirement 8 (the result panel) of
[[efforts/826-the-organization-and-the-way-in-are-rethought/spec]], and its constraint *Looks
are settled on screen, on real data*; it gates criterion 14, criterion 15 and criterion 16.

- [x] A prototype under `src/lib/prototype/`, driven by `pnpm prototype`, draws the settings
      frame with the rail of seven sections in the sidebar menu button style, a members list
      with the fields of requirement 15 including a pending row with its expiry and copy
      control, and the invite result panel with one link and its copy control, on the real
      query data of the human's organization.
- [x] The human looks at each of the three on screen and says what stays and what changes; the
      write-up `evidence/prototypes/the-settings-area-on-screen.md` follows
      `[[templates/prototype.template]]` and records both, with captures where the judgement
      turned on one.
- [x] The prototype code is deleted; `git status` is clean of it.

### 09 · feat(settings): one settings area replaces four pages

`/settings` is one surface with a section rail and seven addressable sections, the general,
you, updates and diagnostics sections drawn from the components that exist, the members,
workspaces and sync sections drawn from today's components until their tickets rebuild them;
the organization, workspace and account routes are gone, the command palette and the rail's two
menus open sections, and the page still opens signed out with only the sections that need no
session.

Traces requirement 14 and requirement 17 of
[[efforts/826-the-organization-and-the-way-in-are-rethought/spec]], and its criterion 14 and
criterion 17.

- [x] `settings/section.ts` exports the ordered section list, `sectionOf(url)` (unknown or
      absent reads as `general`), `sectionsFor(session, holdsTursoAuthority)` as the plan's
      *Interfaces* gives it, and `withSection(name)` typed as `create-intent.ts` types
      `withCreateIntent`; tested under `node:test`.
- [x] `settings/component/area.svelte` is pure props (settings, session, `holdsTursoAuthority`,
      remote-sync state, members, the chosen section) and renders the title, the rail and the
      chosen section's blocks; `settings/component/rail.svelte` is a `nav` of anchors drawn as
      tabs above the body, as ticket 08's write-up settled it, the current one underlined and
      `aria-current`, read from
      `page.url.searchParams` and never from `isActiveRoute`.
- [x] `area.svelte.test.ts` renders an owner session and finds the seven sections in order,
      and a plain member session and finds `general`, `you`, `workspaces`, `sync`, `updates`,
      `diagnostics` and no `members`; with no session, `general`, `updates`, `diagnostics`.
- [x] `routes/settings/+page.svelte` owns the queries and renders the area; `routes/organization`,
      `routes/workspace` and `routes/account` do not exist; `OPENS_SIGNED_OUT` and
      `shell-surface.test.ts` are unchanged.
- [x] `layout/destination.ts`'s `secondaryDestinations` are the sections through
      `withSection`, `Destination.url` admits them, and `palette.svelte` keys rows on the full
      string; `palette.test.ts` and `navigation.test.ts` pass.
- [x] `workspace-menu.svelte` offers the switcher, a workspaces row to the workspaces section
      and the invite row; `account-menu.svelte` offers you, settings and sign out; both tests
      assert the rows and their hrefs.
- [x] The section names exist in both locales under `settings.section.*`, written, not copied.
- [x] `pnpm check`, `pnpm lint` and `pnpm test` pass; a changeset rides with the change.

### 10 · feat(organization): the members section is one list

The members section is one list of rows, active and pending alike, each carrying the username,
the avatar, the role, the workspaces held with their access and a pending mark with its
expiry; each row action sits behind its act; the invite dialog asks for a username, a role and
per workspace an access, and its result is one link with one copy control, the same panel a
new link and a copy link show.

Traces requirement 15, requirement 8 (the dialog and its result) and requirement 6 (what the
list shows) of [[efforts/826-the-organization-and-the-way-in-are-rethought/spec]], and its
criterion 15, criterion 8 (the dialog half) and criterion 6 (the list half).

- [x] `organization/component/members.svelte` renders one row per member from `MemberFacts`:
      avatar initials, username, role badge, the workspaces with `full` or `read-only`, and for
      a pending row the mark with its expiry; row actions are change role and permissions
      (`changeRole`, opening `role-dialog.svelte`), workspaces and access (`grantWorkspace`,
      opening `access-dialog.svelte`), rename (`renameMember`), new link (`resetPassword`),
      remove (`removeMember`, the `DeleteDialog` with lock out for the owner and its cost), and
      on a pending row copy link (for its issuer), new link and revoke (`inviteMember`).
- [x] `role-dialog.svelte` offers the three roles and a checkbox per grantable act, with the
      signing acts drawn refused for a caller who is not the owner and the sentence naming the
      owner; `access-dialog.svelte` offers every workspace with none, full or read-only,
      read-only drawn refused for a non-owner; both are light `FormSurface`s.
- [x] `invite-form.svelte` asks for a username, a role and per workspace a checkbox with an
      access choice; its result renders the organization's name, one link and one copy control
      and the cannot-send sentence; `invitations.svelte` and its test do not exist.
- [x] `dialogs.svelte.ts`'s `invited` carries a link and a username and is shown by invite, new
      link and copy link alike.
- [x] `members.svelte.test.ts` renders an active row and a pending row with every field, finds
      each action present only when the session permits its act, finds copy link only for the
      issuer, and finds the invite button opening the dialog; `invite-form.svelte.test.ts` finds
      the access choice and one copy control; the two dialogs have tests of their own.
- [x] Every string is written in both locales; `organization.dashboard.pendingAccounts` and the
      pending list's strings are gone.
- [x] `pnpm check`, `pnpm lint` and `pnpm test` pass; a changeset rides with the change.

### 11 · feat(organization): the workspaces and sync sections

The workspaces section is one list of rows with the name, the member count and the open mark,
rename, members and delete behind their gates, new workspace for the owner holding authority,
and export and import beneath acting on the open workspace; the sync section carries the sync
status and sync now, the account refusal, the Turso account with reconnect and forget, the
organization link and disconnect this machine, each shown to whom the spec says. The
workspace page's identity and members components are gone.

Traces requirement 16, requirement 14 (the sync section) and requirement 5 (what the
interface offers) of [[efforts/826-the-organization-and-the-way-in-are-rethought/spec]], and
its criterion 16, criterion 14 (the sync section) and criterion 5 (the interface half).

- [x] `organization/component/workspaces.svelte` renders one row per workspace the session
      holds: name, member count, the open mark; rename opens `workspace/component/rename-form.svelte`
      behind `renameWorkspace`; members opens `access-dialog.svelte` for that workspace behind
      `grantWorkspace`; delete opens a `DeleteDialog` naming what is lost, for the owner; new
      workspace is the owner's button opening the workspace dialog, drawn with the reconnect
      sentence for an owner without authority and absent for everybody else.
- [x] `workspace/component/transfer.svelte` renders beneath the list under a legend naming the
      open workspace; `workspace/component/{identity,members}.svelte` and their strings do not
      exist.
- [x] The sync section composes `workspace/component/sync.svelte`,
      `organization/component/reconnect-authority.svelte` (owner without authority), a
      forget-Turso-account control over `consent.disconnect` (owner with authority, asking
      once), `organization-link.svelte` (owner) and `disconnect.svelte`; a plain member sees
      the sync status and disconnect only.
- [x] `workspaces.svelte.test.ts` (new) renders the rows, finds rename, members and delete
      each behind its gate, new workspace only for an owner with authority, and export and
      import present; a sync section test finds the owner's items present and a member's
      absent.
- [x] Every string is written in both locales; `workspace.membersDescription`,
      `workspace.roleOwner`, `workspace.groupIdentity` and `workspace.groupMembers` are gone.
- [x] `pnpm check`, `pnpm lint` and `pnpm test` pass; a changeset rides with the change.

### 12 · refactor(organization): the vocabulary is swept and the contexts corrected

Every concept has one name in both locales and every retired string is gone; the connect
screen is named for what it does; the three contexts this effort falsified say what is true
now; and the three criteria held by code this effort did not touch are verified on the whole
branch.

Traces requirement 18 and requirement 20 of
[[efforts/826-the-organization-and-the-way-in-are-rethought/spec]], and its criterion 18,
criterion 20, criterion 1, criterion 2 and criterion 3.

- [x] `organization/component/join-screen.svelte` and its test are renamed `connect-screen`,
      with `organization/join.ts` renamed `connect.ts` and every import following.
- [x] `i18n/tests/organization.test.ts` asserts, in both locales, that `organization.dashboard.*`'s
      retired keys, `workspace.*`'s stale keys, `account.*`, `layout.changePassword.*` and the
      five control-plane leftovers under `organization` are absent, and that each term of
      requirement 18 has exactly one key; the dead `settings.*` keys the survey named are
      removed too.
- [x] A read of both locales for every string the effort added is recorded in the pull
      request's run log, with anything corrected.
- [x] `[[contexts/desktop/organization]]`'s *Link*, *Chain* and boundary paragraphs,
      `[[contexts/desktop/remote-sync]]`'s *Sign in* and credential boundary, and
      `[[contexts/repository]]`'s first-run paragraph say what this effort made true, each
      correction dated; `node .aep/scripts/validate.mjs` passes.
- [x] Criterion 1: `grep -r consent_begin` over `apps/desktop/src` and `apps/desktop/tauri/src`
      finds the walk, the reconnect control and their commands only. Criterion 2: 819's live
      read-only test compiles and the switcher's rows test passes. Criterion 3: `connect.rs`'s
      tests pass unchanged.
- [x] `pnpm check`, `pnpm lint`, `pnpm test` and `cargo test` pass.

### 13 · feat(organization): one Turso group holds one organization

A first run whose consent lands on a group that already holds a rentable organization database
is refused on the connect step with a sentence naming the database and saying a group holds
one organization; nothing is created, the consent is abandoned so another account or group can
be chosen, and the connect step's coverage statement says the rule in both locales.

Traces requirement 21 of [[efforts/826-the-organization-and-the-way-in-are-rethought/spec]],
and its criterion 21.

- [x] `discovery::organization` reports, beside the slug, the names of the databases listed in
      the consented group (the shape is the ticket's; `OrganizationLookup::Found` carrying them
      is the obvious one), and the scripted-listing tests in `discovery.rs` assert the names
      and that databases of other groups are not among them.
- [x] `setup::create_organization` refuses, before any create, when a listed name is `org-`
      followed by anything, with `Error::PreconditionFailed` and the sentence "this group
      already holds the organization database `<name>`; a group holds one organization, so pick
      another group or another Turso account"; a listing with unrelated names proceeds. Asserted
      in `setup.rs` over the loopback listing, including that the `InMemoryPlatform` saw no
      create and that the consent's keyring entry is gone after the refusal.
- [x] The walk shows the sentence on the connect step and offers the consent again, the way a
      failed create is shown today; `setup.test.ts` drives the refusal and asserts the step and
      the sentence.
- [x] The connect step's coverage statement gains a fourth literal in both locales, written not
      copied: a group holds one organization, so a group already holding one is refused.
      `setup.test.ts`'s pinned literals and `i18n/tests/organization.test.ts` follow.
- [x] `pnpm check`, `pnpm lint`, `pnpm test` and `cargo test` pass; a changeset rides with the
      change.

### 14 · feat(organization): a member is signed out of every machine

A member signs themselves out of every other machine from the you section and stays signed in
where they are; the owner and a holder of `resetPassword` sign any member but the owner out of
every machine from the member's row. A machine that is behind forgets its remembered key at the
next launch and shows the wall; a session open at the time ends at the next sync heartbeat and
the wall says it was signed out from another machine.

Traces requirement 22 of [[efforts/826-the-organization-and-the-way-in-are-rethought/spec]],
and its criterion 22.

- [x] `member` carries `session_epoch INTEGER NOT NULL DEFAULT 0` outside the member
      signature; `MemberRecord` and `MemberSession` carry it; the keyring entry files
      `<epoch>:<base64url key>` and `session::resume` refuses an entry whose epoch is behind
      the row's, forgetting it; `forget::OldShape` gains a variant for a `member` table
      without it with a startup test; the seven-tables pin in `store.rs` follows.
- [x] `session::end_elsewhere(store, session, now)` bumps the caller's row and pushes, moves
      the open session to the new epoch and rewrites the keyring entry; a Rust test over two
      stores signs the same member in on both, ends elsewhere on the first, and asserts the
      first still resumes and the second's resume forgets its entry and answers the
      signed-out-elsewhere standing.
- [x] `session::end_member_sessions(store, session, member_id, now)` requires `ResetPassword`,
      refuses the caller's own row and the owner's row for anybody but the owner with one
      sentence each, bumps the target's epoch and pushes; asserted in `session.rs` with an
      administrator and a plain member.
- [x] The command the sync heartbeat calls (read `sync/autosync.ts` for which) pulls the
      organization replica and, where the session's epoch is behind the row's, empties the
      `member` slot, forgets the entry and answers a standing the frontend reads;
      `autosync.ts` calls `startup.standingChanged()` on it and the wall shows the
      signed-out-elsewhere sentence, present in both locales; a Rust test over two stores
      asserts the open session on the second is gone after one heartbeat call, and
      `autosync.test.ts` asserts the call.
- [x] `command.rs`, `host.ts`, `platform/tauri.ts` and `organization/router.ts` carry
      `session_end_elsewhere()` under `procedure.member` and `member_end_sessions(member_id)`
      under `resetPassword`; `router.test.ts` pins them.
- [x] The you section carries a "sign out of other machines" control with a confirm dialog,
      asserted in the section's test; the member row's action cluster carries "sign out
      everywhere" behind `resetPassword` and never on the owner's row, asserted in the members
      section's test; every new string is written in both locales.
- [x] `pnpm check`, `pnpm lint`, `pnpm test` and `cargo test` pass; a changeset rides with the
      change.

### 15 · feat(organization): the invitation link is confirmed by a code

Inviting and resetting produce a link and a six-character code that lapses ninety seconds
after it is made; the issuer makes a fresh one from the pending row; the person opening the
link types the code beside the password they choose, and a wrong, lapsed or missing code opens
nothing, by name. The code is a key half: the vault's password is sealed under the link's
secret and the code together, so the link alone opens nothing.

Traces requirement 23 of [[efforts/826-the-organization-and-the-way-in-are-rethought/spec]],
and its criterion 23.

- [x] `invite::issue` draws the vault password, a 32-byte link secret and a six-character code
      from the 32-symbol alphabet the plan names; the link's invitation half carries the link
      secret; the `invitation` row gains `code_seal BLOB` and `code_expires_at INTEGER`
      outside its signature, `code_seal` being the vault password sealed under the key
      `derive_member_key(code, salt = the first 16 bytes of the link secret, SHIPPING_KDF)`
      with the invitation id and the expiry as AAD; `sealed_secret` seals the password and
      the link secret together; consuming clears `code_seal`; `forget::OldShape` gains a
      variant for an `invitation` table without `code_seal` with a startup test; the
      seven-tables pin in `store.rs` follows.
- [x] `Invited` carries `code` and `code_expires_at`, ninety seconds from `now`;
      `invite::invitation_code(store, session, invitation_id, now)` unseals the issuer's copy,
      draws a fresh code, rewrites `code_seal` and `code_expires_at`, pushes and answers
      `{ code, expires_at }`, and refuses anybody but the issuer as `invitation_link` does.
      Asserted in `invite.rs`.
- [x] `join::accept` takes the code: a lapsed `code_expires_at` is refused as lapsed, a wrong
      code fails to open `code_seal` and is refused with "the code is wrong or has lapsed; ask
      whoever invited you for a fresh one", a missing code is `InvalidInput`, and the right
      code opens the password and the rest is ticket 03's path. A test in `join.rs` shows the
      link's secret alone opens neither `code_seal` nor the vault, and that a rewritten
      `code_expires_at` opens nothing. The secrecy sweep in `join.rs` adds the code and the
      vault password to what it sweeps for.
- [x] `command.rs`, `host.ts`, `platform/tauri.ts` and `organization/router.ts` carry
      `invitation_code(invitation_id)` under `inviteMember` and `invitation_accept(link, code,
      password)` public with a six-character `code`; `router.test.ts` pins them;
      `member.reset` answers the code as `member.invite` does.
- [x] The invite result panel shows the link, then the code large beside the seconds it has
      left and a "fresh code" control calling `invitation.code`; the issuer's pending row
      opens the same panel from its code action; `invite-form.svelte.test.ts` and the members
      section's test assert the code, the countdown and the control, and that a non-issuer
      sees no code action.
- [x] The connect screen's password step carries the code field above the password, six
      characters, upper-cased as typed; the two refusals are shown by name;
      `join-screen.svelte.test.ts` asserts the field and both refusals.
- [x] Every new string is written in both locales; `pnpm check`, `pnpm lint`, `pnpm test`
      and `cargo test` pass; a changeset rides with the change.

### 16 · fix(organization): the session epoch survives a stale write and a narrowed session is refused

A whole-row write of a member never moves their session epoch backwards, so a rename, a role
change, a removal or a reissue written from a replica that has not pulled cannot re-admit the
machines a sign-out-everywhere locked out; the epoch is bumped over a freshly pulled row and a
bump made offline is said to be pending and goes out at the next heartbeat; every act's gate
reads the member's permissions off the row rather than off the session opened at sign-in, so a
narrowing reaches an open session within one heartbeat; and the three announcements the settings
route raised itself are raised by declared mutations.

Traces the correctness review of 2026-09-15 over the effort branch (findings 1, 2, 4, 5 and 6)
and its standards review (findings 1, 2 and 4), recorded in the pull request's run log, against
requirement 22 and requirement 6 of
[[efforts/826-the-organization-and-the-way-in-are-rethought/spec]] and criteria 22 and 7.

- [x] `store::write_member` never lowers `session_epoch`: the row keeps the greater of what it
      holds and what the record carries, and `store::set_session_epoch` does the same. A
      `store.rs` test bumps a member to 1, writes the row back whole from a record carrying 0
      (the shape `rename_member`, `change_role` and `retire_member` write) and reads 1; and
      `invite::issue` on a reissue carries the row's epoch through instead of the literal `0`,
      its comment corrected, asserted in `invite.rs` over a reset of a member at epoch 3.
- [x] Every `permission::require(session.permissions, ...)` gate in `invite.rs`, `removal.rs`,
      `role.rs`, `session.rs` and `workspace.rs` reads the acting member's permissions off
      their row on the replica through one helper in `session.rs`, and refuses a row that is
      gone or `removed`. A `role.rs` test narrows a member out of `inviteMember` while they
      keep `removeMember`, then has their still-open session issue an invitation and is
      refused with the act named; a `workspace.rs` test narrows a member out of
      `renameWorkspace` and has their open session's rename refused. The organization
      context's boundary on what a member may do gains a dated sentence saying the gate is the
      row and the window is one heartbeat.
- [x] `organization_session_end_elsewhere` and `member_end_sessions` pull the organization
      replica before the bump, as `invitation_accept` does; `session::end_elsewhere` and
      `session::end_member_sessions` answer whether the push went through; the commands answer
      `{ sent: boolean }` and `host.ts`, `platform/tauri.ts`, `platform/tests/testing.ts` and
      `organization/router.ts` follow with `router.test.ts` pinning it; the frontend's two
      hooks choose their success sentence from the answer, a bump not yet sent being said as
      pending in both locales ("this machine is offline; the sign-out reaches the others once
      it is back online", written not copied), asserted in the you section's test.
- [x] The heartbeat's `command::ended_elsewhere` pushes the organization replica after its
      pull, so a bump written offline goes out at the next heartbeat with a connection; a
      `command.rs` test asserts a push is attempted on the heartbeat.
- [x] The three `toast.success` calls in `routes/settings/+page.svelte` are gone: the removal
      announcement is chosen from the result inside `useRemoveMember`, and the two access loops
      become one declared mutation `useChangeAccess` in `organization/query.ts` whose
      `mutationFn` performs the grants and withdrawals and whose one success is
      `accessSaved`; `isChangingAccess` reads off it; `grep -n "toast\." routes/settings/+page.svelte`
      finds the pre-existing opener error alone.
- [x] The doc comment on `invite::Invited` cites `[[rules/credentials]]` and amends nothing
      in prose; the doc comment on `command::member_invite` says the generated password leaves
      `issue` in two sealed columns and the link carries the invitation id and the link
      secret, which is what the code does.
- [x] `pnpm check`, `pnpm lint`, `pnpm test`, `cargo test -- --test-threads=1` and
      `cargo fmt --check` pass; a changeset (`@rentable/desktop`, patch) rides with the change.

### 17 · feat(organization): the first create names its group

The walk's name step asks for the Turso group the person picked on the consent screen, beside
the organization's name, the owner's username and the password; the first run's create names
that group, so a first run into an empty group succeeds again now that Turso refuses a create
that names none; a group that does not match the one the listing shows is refused by name; and
the vocabulary guard keeps forbidding a slug, a token, a URL and a group *instruction* while
admitting the field.

Traces requirement 13 of [[efforts/826-the-organization-and-the-way-in-are-rethought/spec]] as
corrected on 2026-09-15, and its criterion 13.

- [x] `CreateOrganization` carries `group: &str` and `setup::create_organization` refuses an
      empty one as `InvalidInput` naming the field; `discovery::create_first_database` takes
      the group and passes it as the tool's `group` argument, asserted in `discovery.rs` over
      the scripted server (the argument is `{ name, group }` and nothing else); where the
      listing already names the consented group, a typed group that differs is refused as
      `PreconditionFailed` with "the group this consent is over is called `<listed>`, not
      `<typed>`", and one that matches proceeds through the Platform API path as today,
      asserted in `setup.rs`.
- [x] `organization_create(name, username, password, group)` in `command.rs`, mirrored in
      `host.ts`, `platform/tauri.ts`, `platform/tests/testing.ts` and `organization/router.ts`
      (the input schema requiring a non-empty trimmed `group`); `router.test.ts` pins it.
- [x] `organization/setup.ts`'s name step lists `group` among its fields, and
      `setup-walk.svelte` draws it after the password with a label and a description saying it
      is the group picked on Turso's consent screen, in both locales, written not copied;
      `setup.test.ts` holds `fieldsPresented` to `['name', 'username', 'password', 'group',
      'workspace']`, and its vocabulary guard keeps forbidding `slug`, `token`, `url`, `host`
      and `secret` in every statement and forbids a group *instruction* (create, empty, pick)
      while admitting the field's label and description; `setup-walk.svelte.test.ts` drives
      the field and asserts the create receives it and that an empty one is refused on the
      step.
- [x] The refusal a mismatched group earns reaches the walk the way a failed create does today
      and names both groups; asserted in `setup-walk.svelte.test.ts`.
- [x] `pnpm check`, `pnpm lint`, `pnpm test`, `cargo test -- --test-threads=1` and
      `cargo fmt --check` pass; a changeset (`@rentable/desktop`, patch) rides with the change.

### 18 · fix(organization): the walk asks for the group only when turso needs it, and hands over at once

The name step carries no group field until Turso refuses every way the application has of
naming the group on its own: the first create is tried without a group, then with `default`,
then with the group uuid the consent token carries, and only where all three are refused
over the group does the name step show a group field with the refusal above it. Once the
first workspace is created the form gives way to the loading surface at once rather than
sitting there while the machine's standing is read. And a machine that already holds an
organization and a workspace is sent home by the walk rather than shown its steps again.

Traces requirement 13 of [[efforts/826-the-organization-and-the-way-in-are-rethought/spec]] as
corrected on 2026-09-15 (second correction), criterion 13, and the human's first run of the
build.

- [x] `CreateOrganization.group` is `Option<&str>`; on an empty listing
      `setup::create_organization` tries `discovery::create_first_database` with the typed
      group where one was given, and otherwise with no group, then `default`, then
      `discovery::group_uuid_of(platform_token)` (the `group_uuid` claim of the token's JWT
      payload, base64url decoded, `None` where absent), moving to the next only on a refusal
      whose reason mentions the group, and returning any other refusal as it is; where all
      are refused, `Error::PreconditionFailed` whose message begins with the fixed phrase
      `the turso group's name is needed` and carries Turso's last reason. Asserted in
      `setup.rs` over a scripted server (the argument shapes of the three attempts, the
      stop on a non-group refusal, the final sentence) and in `discovery.rs` for
      `group_uuid_of` over a hand-built token. `create_first_database(token, endpoint, name,
      group: Option<&str>)` sends `group` only where given.
- [x] `organization_create`'s `group` is optional through `command.rs`, `host.ts`,
      `platform/tauri.ts` and `organization/router.ts` (`z.string().trim().min(1).optional()`);
      `router.test.ts` pins both shapes.
- [x] `SETUP_WALK`'s name step lists `name`, `username`, `password`; `setup.test.ts` holds
      `fieldsPresented` to `['name', 'username', 'password', 'workspace']` and its guard
      forbids the word `group` in every statement again; `setup-walk.svelte` draws the group
      field on the name step only when the route hands it `askGroup: true`, with the refusal
      sentence above it; `refusalAfterFailedCreate` (or a sibling in `organization/setup.ts`)
      recognises the fixed phrase and answers the name step with `askGroup`; the route keeps
      the person's other fields; `setup-walk.svelte.test.ts` asserts the field is absent by
      default, present with the sentence when asked, and sent with the create.
- [x] `startup.standingChanged()` sets `state: 'loading'` before it reads where the machine
      stands, so the surface drawn until then gives way at once; `createFirstWorkspace` in
      `routes/organization/new/+page.svelte` awaits the navigation to the way in before it
      calls `standingChanged`, and the walk's `isCreating` stays true from the create until
      the hand-over; `startup.test.ts` asserts `loading` is observed before `ready` on a
      `standingChanged` that admits.
- [x] The walk's resume effect sends a session that holds a workspace to the way in
      (`goto(THE_WAY_IN)`) rather than drawing a step; `useCreateWorkspace` invalidates the
      organization state so the walk's query does not keep saying no workspace; asserted in
      the walk's or the route's tests where one can drive it, otherwise in `setup.ts` as a
      pure decision (`stepFor(session)` answering `'workspace' | 'leave' | null`).
- [x] Every new string is written in both locales; `pnpm check`, `pnpm lint`, `pnpm test`,
      `cargo test -- --test-threads=1` and `cargo fmt --check` pass; a changeset
      (`@rentable/desktop`, patch) rides with the change.

### 19 · fix(layout): the account menu holds settings and sign out

The account menu no longer offers the "you" row: signed in, it holds settings and sign out;
signed out, it holds settings and sign in. The you section is still reached from the settings
rail, the palette and the address.

Traces requirement 17 of [[efforts/826-the-organization-and-the-way-in-are-rethought/spec]] as
corrected on 2026-09-15, and its criterion 17.

- [x] `layout/component/account-menu.svelte` draws settings and sign out for a signed-in
      member and nothing else below the identity; `account-signed-out.svelte` keeps settings
      and sign in; `account-menu.svelte.test.ts` asserts the rows are exactly those two, that
      no row names the you section, and that settings opens `/settings`.
- [x] Any string that existed only for the removed row is gone from both locales; the
      `settings.section.you` key stays, since the rail reads it.
- [x] `pnpm check`, `pnpm lint` and `pnpm test` pass; a changeset (`@rentable/desktop`,
      patch) rides with the change.

### 20 · fix(layout): the sign-in wall is minimal, names the organization, and guides

The locked wall reads as one clear card: the organization's name is its title, "sign in to
continue" its subtitle, username and password its only fields and "sign in" its one primary.
The two ways out of a jam, a link somebody was given and disconnecting this machine, sit
behind one quiet "trouble signing in?" disclosure at the foot, so a person who cannot sign in
finds them without either competing with the form. Signing out always lands on the wall,
whichever address the person was at.

Traces requirements 9, 11 and 12 of
[[efforts/826-the-organization-and-the-way-in-are-rethought/spec]] as corrected on 2026-09-15
and criterion 11, and the human's first run of the build.

- [x] `layout/component/startup-sign-in.svelte`, locked: the card's heading is the held
      organization's name (`data-sign-in-organization` on it), a muted subtitle beneath it
      says sign in to continue, the labelled organization line is gone, the fields are
      username and password with their glyphs as today, and the primary is "sign in"; the
      signed-out-elsewhere and error callouts keep their place above the fields.
- [x] Beneath the form, one muted text control "trouble signing in?" (`data-sign-in-help`)
      discloses two text rows and nothing else: "open a link you were given" (the way to the
      connect screen, for a reset link) and "disconnect this machine" (the confirm dialog as
      today, whose description says what is lost and that the link connects again). Nothing
      of the two is drawn until the disclosure opens; the disclosure is a button with
      `aria-expanded`, keyboard reachable, and the rows are focusable in order.
- [x] No organization held: the heading is "welcome", the subtitle says an organization is
      created on your own turso account or joined with a link, and the two primaries stay
      (create organization, connect with link), one primary and one outline as today.
- [x] Signing out lands on the wall from any address: `shell-surface.ts` gains
      `addressAfterSignOut(pathname)` answering the way in for an address that opens signed
      out and `null` otherwise, with a `node:test`; `routes/+layout.svelte`'s sign-out listener
      navigates there before reading the standing, so `/settings` never keeps drawing over a
      signed-out machine.
- [x] `startup-sign-in.svelte.test.ts` asserts the heading, the subtitle, the absence of the
      labelled line, the disclosure closed by default and its two rows once opened, both in
      `en` and `ar`; every new string is written in both locales; `pnpm check`, `pnpm lint`
      and `pnpm test` pass; a changeset (`@rentable/desktop`, patch) rides with the change.

### 21 · fix(organization): the first run learns its group's name on its own

A first run into an empty group learns the group's name without asking: from the MCP server
where it now offers a tool that lists groups, and otherwise from the Platform API through the
one slug-free endpoint that names the user, whose username is a personal account's
organization slug, and the groups listing under it; the group is picked by the `group_uuid`
claim the consent token carries, or is the only one. The create then names it. The field
ticket 18 left as the last resort stays the last resort, reached only where both ways answered
nothing.

Traces requirement 13 of [[efforts/826-the-organization-and-the-way-in-are-rethought/spec]] as
corrected on 2026-09-15 (third correction) and criterion 13, and the human's third run of the
build, where Turso refused the no-group create (`403 group-scoped tokens must specify a group
in the request`), `default` (`404 group default not found`) and the uuid (`404 group <uuid> not
found`) in turn.

- [x] `discovery::group_from_mcp(token, endpoint, group_uuid) -> Result<Option<String>, Error>`
      asks `tools/list`, and where a tool named `list_groups` (or the one tool whose name
      carries `group` and lists) exists calls it and reads records carrying a name and a
      uuid (both `structuredContent` and text content, the shapes `databases_from` reads),
      answering the name whose uuid matches, else the only name, else `None`; a server
      without such a tool answers `None` without error. Asserted in `discovery.rs` over the
      scripted server, both ways.
- [x] `TursoPlatform::group_named(&self, platform_token, group_uuid) -> Result<Option<String>, Error>`:
      the real client calls `GET /v1/user` and, with `user.username` as the organization
      slug, `GET /v1/organizations/{username}/groups`, answering the group whose `uuid`
      matches, else the only one, else `None`; a 403 or 404 on either call is `None` and not
      an error (a team organization's slug is not the username); `InMemoryPlatform` answers a
      configured name. Asserted in `platform.rs` over the scripted server, with the 403 case.
- [x] `setup::create_organization`, on an empty listing and with no typed group, learns the
      name through `group_from_mcp` then `group_named` and creates with it first; the cascade
      ticket 18 built (no group, `default`, the uuid) runs only where both answered nothing;
      the field is reached only after that. Asserted in `setup.rs`: a scripted MCP that lists
      the group creates with its name and makes no other create attempt; one that lists none
      falls to the platform's answer; both answering nothing runs the cascade as before.
- [x] `pnpm check`, `pnpm lint`, `pnpm test`, `cargo test -- --test-threads=1` and
      `cargo fmt --check` pass; a changeset (`@rentable/desktop`, patch) rides with the change.

### 22 · fix(organization): the group is asked once, and said plainly

Where the first run cannot learn the group's name on its own (an empty group not named
`default`, under a token that may not list groups), the walk asks for it as a one-time step
rather than as a refusal: the connect step says beforehand that a group holding nothing yet
will need its name typed once, the name step draws the group field with a calm sentence and
the hint that it is the group picked on Turso's consent screen, and Turso's own refusal is
kept beneath as detail rather than as the headline. Nothing else changes: every other account
still passes through with no field.

Traces requirement 13 of [[efforts/826-the-organization-and-the-way-in-are-rethought/spec]] as
corrected on 2026-09-15 and criterion 13, and the human's fourth run.

- [x] The connect step's coverage statements gain a fifth literal in both locales, written
      not copied, saying that a group holding no database yet is asked its name once, on the
      next step, because Turso names it nowhere the application may read; `setup.test.ts`'s
      pinned literals and `i18n/tests/organization.test.ts` follow, and the vocabulary guard
      admits it as a statement about the field and not an instruction to make a group.
- [x] On the name step, when `askGroup` is on, the sentence above the field
      (`groupNeeded`) is rewritten in both locales as a one-time step ("turso could not tell
      rentable which group you picked, so type its name once as it reads on the consent
      screen" or better), the field's description says where the name is found, and Turso's
      last reason is shown beneath the sentence as muted detail (`data-setup-group-detail`)
      rather than as the toast's headline; `setup-walk.svelte.test.ts` asserts the sentence,
      the detail and the field.
- [x] The route keeps the person's name, username and password when the group is asked
      for, so nothing is retyped; asserted in `setup-walk.svelte.test.ts` through the props
      the route hands.
- [x] `pnpm check`, `pnpm lint` and `pnpm test` pass; a changeset (`@rentable/desktop`,
      patch) rides with the change.

# Out of scope

- **Every person on their own Turso account.** Declined on the cost and the unverified
  consent; recorded as a repository boundary in `[[contexts/desktop/organization]]`.
- **Owner-defined roles and a role editor.** Roles are the three fixed bundles.
- **Transfer of ownership.** The owner is whoever holds the Turso authority and the
  organization key; succession is Turso's, as 819's requirement 22 states. The act leaves
  the permission table rather than staying as a promise.
- **A session that expires on its own.** A remembered session ends at sign-out, at a reset,
  or when somebody signs the member out of every machine (requirement 22), and nowhere else.
- **Two-factor authentication, sending mail, a hosted tier, Turso account creation, per-table
  permissions.** 819's boundaries, unchanged.
- **Creating a Turso group from the application.** A group-scoped token cannot.
- **A migration for organizations built before this effort.** Nothing is published; a
  machine forgets them (requirement 19).
- **The rents ledger, the record screens, the command palette, the shell frame, the
  dashboard.**
- **Renaming the organization.** Not asked for; the name is set on the walk.

# Decisions

## Open Questions

- Whether the invitation link should also carry the workspace access levels the invite chose,
  so that the person's first screen can name what they hold before they choose a password.
  Cosmetic; the plan decides.
- Whether the `sync` section's name reads right in Arabic beside `members` and `workspaces`,
  or whether `Turso` should head it. Settled on screen.

## Risks

- **The session epoch is unsigned, and that is accepted** (*the human's decision, 2026-09-15,
  on the correctness review's finding 3*). `member.session_epoch` sits outside the row's
  signature because a member ends their own sessions without holding a signing certificate, so
  a member who holds the organization credential can write another member's epoch, the
  owner's included, and force them to the wall. Accepted as inside the class the chain never
  covered: the chain proves authority, not availability, and a member holding that credential
  can already delete the owner's row outright. The same acceptance covers the residual review
  round two recorded, a machine offline when sessions were ended writing a stale epoch back
  and pushing it later. What would close both is the epoch in a row of its own, signed and
  merged by maximum, which is a data model change for a later effort if the limit ever bites.
- **A remembered session weakens a shared machine.** Anyone at the machine opens the ledger.
  Sign-out is the answer and the you section says so; a session that expires is out of
  scope by decision and this is the cost. *Since 2026-09-14, requirement 22 gives a person
  who cannot reach the machine a way to end its session from another.*
- **An invitation link is a credential for seven days.** Whoever opens it first is the
  member. The invite result says to hand it over the way you would a password; revoke is
  one press away. *Narrowed on 2026-09-14 by requirement 23: the link alone opens nothing
  without a code that was alive when it was typed, so the seven days are the row's, not the
  secret's.* *Corrected 2026-09-16 by
  [[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], requirement 19:
  **revoke is not one press away, because it is not there.** The members directory's card menu
  carries no revoke: a fresh link supersedes a stale one and unsetting the password reseals the
  vault, so what answers a link handed to the wrong person is making another or taking the
  password away. What the handover block says in place of this risk's sentence is that rentable
  sends nothing, that the person who made the link hands it over themselves and reads the code
  out separately, and that it admits one machine, once.*
- **The code is a second thing to hand over, and it hurries the person.** Ninety seconds is
  a call, not a message. The invite result shows the code beside the seconds it has left and
  a fresh one is one press away, so a lapsed code costs a press and not a reissue; and the
  issuer's clock and the person's may disagree, so the lapse the person's machine reads is
  the row's expiry against their own clock, with the cryptographic barrier being the code's
  entropy under the vault's cost rather than the clock.
  *Corrected 2026-09-16 by
  [[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]], requirement 1, which
  requirement 23 above already carries: **the ninety seconds are gone and so is the fresh-code
  control.** One code lives as long as its link, because the seal rides in the link's own text
  and a fresh code would be a fresh link to re-send, so the hurry this risk describes went with
  the clock and there is no lapsed code to answer with a press. The code is still a second thing
  to hand over and is still read out rather than sent, and what bounds a found link is the
  derivation and the four-week life of the credential sealed inside it.*
- **The chain's complexity survives, and widening spreads it.** Certificates were the
  owner's and administrators'; a widened member needs one too. The plan owns when it is
  issued and retired, and the existing re-signing routine is what it extends.
- **Forgetting at startup wipes the human's own machine again.** As 824 did; the run says so
  before the first launch of the build.
- **The effort is large.** Twenty-three requirements across Rust, four retired routes, one new
  area, both menus, both locales. The plan cuts it by area and may propose landing the model
  before the screens; the human decides whether it stays one effort.
- **The workspace page's export and import move.** A person who knew where they were finds
  them in the workspaces section; the command palette still searches them.

## Architecture

The spec is [[efforts/826-the-organization-and-the-way-in-are-rethought/spec]]; requirements
and criteria are referenced by number and never restated here. Every path below is relative to
`apps/desktop/` unless written out.

**The model changes land first and the screens second, and the model changes are four,
each cutting one seam 819 built.** Four alternatives were put to the human on 2026-09-13 and
the choices are recorded with what lost.

### The invitation link carries the generated password as its secret (requirements 8, 9)

`JoinLink` regains 819's optional invitation half, `invitation: { id, secret }`, and `secret`
is the 23-character password `invite::generate_password` already draws. Nothing in
`organization/vault.rs` changes: the vault is built with `create_vault_with_secret(secret,
SHIPPING_KDF)` exactly as today, and accepting the link opens it with `open_vault(secret,
&vault)` and reseals it with `reseal_vault(&secret_key, chosen_password, SHIPPING_KDF)`, the
path `password::change_password` already takes. The password is never shown and never
crosses on its own; it crosses once, inside the opaque link string `Invited.join_link`, which
[[rules/credentials]] already sanctions crossing.

*Rejected: a 32-byte secret with a key derived by HKDF and no Argon2. It matches the spec's
wording more literally and costs a second vault construction: `KdfParams` would need a
sentinel the AAD binds, `MemberKey` a public constructor, and the fixed vectors at
`vault.rs:1148` a second set. The property is identical, since a 23-character password from a
32-symbol alphabet is 115 bits of entropy, so the cheaper construction wins.*

**The issuer can copy the link again; nobody else can.** The `invitation` row gains
`sealed_secret`, the secret sealed with `seal_to_public_key` to the issuer's public key, and
`issued_by`, the issuer's member id. `invitation_link(invitation_id)` unseals it with the
session's secret key and rebuilds the link; for anybody else the row offers only "new link",
which is a reset. *Why not seal it under the content key: every member holds that key, and a
member who opened a pending colleague's vault would hold that colleague's grants, which may
reach workspaces the member does not.* Neither column is under the invitation signature,
whose preimage stays `...invitation.v2` over `{ id, member_id, expires_at }`: a tampered
`sealed_secret` fails to open for the issuer and opens for nobody, and a tampered `issued_by`
only misplaces a copy control.

**Revoking a pending account is an ordinary removal.** `invitation_revoke` on a member who has
never accepted deletes the invitation row and then writes the member row `removed` with its
grants deleted, through `removal::remove_member`'s ordinary path, so a link somebody kept opens
a vault that holds nothing. Revoking a reset link on an active member deletes the row only; the
member's vault is the reset one and opens on nothing until another reset, which the dialog
says.

**A reset is `reissue_invitation` with one correction.** `issue` takes the permissions to
write rather than deriving them from the role, so a reset keeps a widened member widened
(requirement 6). Everything else stays: the fresh vault, the re-sealed grants over what the
issuer reaches, the unreachable list.

### A remembered session is the derived member key in the keyring (requirement 12)

`derive_member_key` produces the 32-byte Argon2id output that `open_sealed_secret_key`
turns into the X25519 secret; that function is `pub(crate)` and the seam is one visibility
level down. After every successful `sign_in_by_username`, `invitation_accept` and
`change_password`, Rust files the member key in the OS credential store under service
`rentable.member-key` and account `<organization id>:<member id>`, base64url. The first
`organization_state_get` of a launch, inside the `old_shape_check` cell after the old-shape
check, reads the record's `member_id`, reads that entry, opens the vault with it, and fills the
`member` slot through `session::open_session`; any failure at any step forgets the entry and
leaves the wall up. `sign_out` and `forget` delete the entry. A keyring that refuses to store
is a diagnostic, never a failure: the person signs in again next launch.

*Why the member key and not the X25519 secret: the AAD on `sealed_secret_key` binds the salt
and the cost, so the entry stops opening anything the moment the vault is resealed by anyone,
a reset elsewhere included, with no comparison to write. The price is that the member's own
password change rewrites the entry, which `change_password` does in the same call. Rejected:
the secret key, which survives a password change and holds the long-term secret rather than
the key that opens it; and a session file, which [[rules/credentials]] forbids.*

**The keyring becomes one module.** `tauri/src/keyring.rs` holds `store(service, account,
value)`, `read`, `forget`, the `#[cfg(test)]` static keyed by `(service, account)` and the
`take_the_credential_store` turn lock, all lifted from `sync/turso/consent.rs`, whose three
functions become callers. One fake for two entries rather than two statics.

### Certification stays the owner's (requirements 4, 6, 7)

The permission table becomes the seven acts of requirement 4, in `packages/workspace-permission/index.ts`
and `organization/permission.rs` together (the Rust test reads the TypeScript as text and pins
three literal lines, `permission.rs:143`): `inviteMember 0`, `removeMember 1`, `changeRole 2`,
`renameWorkspace 3`, `resetPassword 4`, `renameMember 5`, `grantWorkspace 6`. Bits 4 and 5
change meaning; that is safe because nothing is published and requirement 19 forgets every
organization written under the old table. `mask_of_role` gives the owner and the administrator
every act and the member none; `OWNER_PERMISSIONS` in `setup.rs` follows.

Six of the seven acts sign a row; `renameWorkspace` writes the sealed name outside the
signature (`workspace::rename_workspace`) and is the one that does not. `signer_of` in
`workspace.rs` already finds a certificate by member id, key and `revoked_at` and never reads
the role, so a widened member signs as soon as a certificate row names them. **Only the owner's
vault derives the organization key that issues one**, and that stays so: `member_change_role`
and `member_invite` refuse, for a caller who is not the owner, any role or permission set that
carries a signing act the target does not already hold, with one sentence naming the owner. A
holder of `changeRole` who is not the owner narrows anybody and widens only with
`renameWorkspace`.

`member_change_role(member_id, role, permissions)` writes the member row re-signed with the new
role and permissions (both under `MemberAuthority`), and keeps the certificate in step: a target
gaining its first signing act gets `cert-<member id>` issued by the owner; a target losing its
last signing act has its rows re-signed under the actor and its certificate revoked, through
`store::re_sign_rows_of_certificate` and `Certificate::revoked`, the routine removal already
uses. Nobody changes their own row and nobody changes the owner's.

*Rejected: sealing the organization key into every administrator's vault so that they can
certify. It is a second master secret, and a removed administrator's copy of it cannot be
rotated out of the replica on their disk.*

*Corrected on 2026-09-13, on the return-to-plan ticket 04 raised: a certificate names the Ed25519
key a member derives from their own vault secret (`derive_seed` under `ADMINISTRATOR_KEY_PURPOSE`),
which only their password unseals, and the member row kept no copy of its public half, so an owner
widening a member into a signing act held the organization key and nothing to certify. Every
certificate issued until then was issued at the one moment its issuer held the target's fresh
secret. **The member row carries `signing_public_key`**, the verifying half of that key, written by
whoever makes the vault: the first run for the owner, `invite::issue` for an invited or reset
member; an accept and a password change keep the keypair, so the key stands. It sits under
`MemberAuthority`, whose domain moves from `member.v1` to `member.v2` with the fixed vectors in
`authority.rs` updated; `signer_of` is unchanged and still matches the session's derived key to
the certificate. Nothing is published, so the bump costs nothing, and a replica whose `member`
table lacks the column is one more shape `forget::old_shape` forgets. Rejected: an owner-drawn
signing key sealed to the member, which changes `signer_of` and what a sign-in unseals; and
widening through a reset, which ends the member's password and changes requirement 6.*

### The settings area is one component, sectioned by `?section=` (requirements 14 to 17)

`routes/settings/+page.svelte` becomes thin: it owns the queries the four pages own today
(settings, organization state, members, remote sync) and renders
`settings/component/area.svelte` with what they answered and the section read from the
address. The area is pure props, so criterion 14 is asserted by rendering it with two
sessions; no route page renders under vitest and none starts to.

The section is `?section=<name>` on `/settings`, the idiom `record-surface.svelte` established
and `contracts/[id]` reads: the pathname stays `/settings`, so `opensSignedOut` in
`layout/shell-surface.ts` still admits it for the language control and `back.ts` still keys the
trail by pathname, so moving between sections is not leaving the page. `settings/section.ts`
holds the ordered list, `sectionOf(url)`, `sectionsFor(session, holdsTursoAuthority)` and
`withSection(name)`, typed the way `create-intent.ts` types `withCreateIntent` so `resolve`
keeps its route type.

The section control is `settings/component/rail.svelte`: a `nav` of anchors, one per visible
section, styled with `sidebarMenuButtonVariants` from the sidebar primitive so it reads as the
application's rail, the current one marked `aria-current`. *Rejected: vertical `Tabs`. The
wrapper does not type `orientation`, the pill styling is horizontal, and tab semantics say
"same page, other view" where these are seven pages sharing a frame. Also rejected: a path
segment per section, which `opensSignedOut` would refuse unless it moved from exact to prefix
matching, which its own comment argues against.*

*Superseded on 2026-09-13 by the on-screen judgement recorded in
[[efforts/826-the-organization-and-the-way-in-are-rethought/evidence/prototypes/the-settings-area-on-screen]]:
beside the real sidebar the column read as a second one, and the owner chose the tabs the
paragraph above rejects. The rail is drawn as a horizontal nav of anchors above a full-width
body, the current one underlined. The mechanism is unchanged: a `nav` of anchors carrying
`?section=`, `aria-current` on the current one, and the `Tabs` primitive still unused, since
these remain seven addressable pages sharing a frame.*

### Three additions of 2026-09-14 (requirements 21, 22, 23)

*Three notes the owner gave while wave three was building; each was put to them in one picker
round and the picks are recorded here. Tickets 13, 14 and 15 carry them, after the tickets
whose surfaces they extend; ticket 12's sweep waits for all three.*

#### One group holds one organization (requirement 21)

`discovery::organization` already reads the whole listing to find the slug and filters it to
the consented group. It reports, beside the slug, the names of the databases it saw in that
group, and `setup::create_organization` refuses when any of them is `org-` followed by an id,
the name `setup.rs:199` gives an organization's own database, before anything is created:
`Error::PreconditionFailed` with "this group already holds the organization database
`org-...`; a group holds one organization, so pick another group or another Turso account".
The refusal reaches the walk's connect step the way a failed create does today, and the consent
is abandoned (`consent::forget`, the path a declined consent already takes) so the person can
consent again with another account or group. Databases with any other name do not count. The
connect step's coverage statement (ticket 07's three literals) gains the one-organization
sentence in both locales and `setup.test.ts` pins it.

*Rejected: refusing any database at all, which is the empty-group instruction requirement 13
just removed; and a check at connect time on a second machine, which is the owner reconnecting
to the organization the group already holds, and must succeed.*

#### A member is signed out of every machine (requirement 22)

**The row carries a session epoch, and a session that was opened under an older one ends.**
`member` gains `session_epoch INTEGER NOT NULL DEFAULT 0`, outside the member signature as
the vault columns are: it is the member's own to write, and the acts that reseal their vault
may write it too. `MemberSession` carries the epoch it opened under, and the keyring entry
files it beside the key (`<epoch>:<base64url key>`), so a resume compares before it opens.

- `session::end_elsewhere(store, session, now)`: bumps the caller's own row, pushes, moves the
  open session to the new epoch and rewrites the keyring entry, so this machine stays signed
  in and every other one is behind.
- `session::end_member_sessions(store, session, member_id, now)`: `require(ResetPassword)`,
  refuses the owner's row for anybody but the owner (the same sentence `change_role` uses),
  refuses the caller's own row (that is `end_elsewhere`), bumps the target's epoch, pushes.
- **A remembered key behind the row opens nothing.** `session::resume` pulls, reads the row,
  and where the filed epoch is behind the row's it forgets the entry and leaves the wall up,
  with a standing the state carries, `signedOutElsewhere`, so the wall can say "you were
  signed out of this machine from another; sign in again", in both locales.
- **An open session behind the row ends at the next heartbeat.** `autosync.ts` runs its sync
  every `HEARTBEAT_MS`; the Rust side of that call pulls the organization replica as well and
  compares the session's epoch with the row's; behind, it empties the `member` slot, forgets
  the entry and answers with the standing, and `autosync.ts` calls
  `startup.standingChanged()`, which shows the wall with the sentence. The exact command the
  heartbeat calls is the ticket's to read; the property is that a machine with the application
  open is at the wall within one heartbeat of the push reaching it.

Commands `session_end_elsewhere()` (`procedure.member`) and `member_end_sessions(member_id)`
(`resetPassword`); the you section carries "sign out of other machines" with a confirm dialog;
the member row's action cluster carries "sign out everywhere" behind `resetPassword`, drawn in
the row ticket 10 builds. A `member` table without `session_epoch` is one more `OldShape`.

*Rejected: a signed-out-at timestamp, which two machines' clocks would read differently; and
resealing the vault under the same password with a fresh salt, which signs the member out
everywhere including here, and gives the owner no way in since only the member's password
opens their vault. Not a new act: whoever may end a member's password may end their sessions.*

#### The first create names its group (requirement 13, corrected 2026-09-15)

On the human's first run of the finished build, Turso's MCP `create_database` answered
`HTTP 403: group-scoped tokens must specify a group in the request`, where on 2026-09-11 the
tool defaulted to the token's group. On an empty group nothing in the application can learn
the group's name, so the walk's name step asks for it, beside the organization's name, the
username and the password: `CreateOrganization.group`, passed to `create_first_database` as
the tool's `group`, and checked against the listing's group where the listing names one.
The connect step's four statements do not change. Ticket 17 carries it, after tickets 07 and
13. *Corrected the same day, on the human's second run (ticket 18): the field is the last
resort. `create_organization` on an empty listing tries the create with no group, then with
`default`, then with the `group_uuid` claim decoded from the token, and asks for the name
only where all three are refused over the group; `CreateOrganization.group` is optional and
the walk shows the field on that refusal alone. Ticket 18 also hands the walk over to the
loading surface the moment the first workspace exists, and sends a machine that already holds
a workspace home rather than drawing the steps again.*

*Rejected: guessing `default`, which a real account refused the same day; reading the group's
uuid out of the token, which the tool does not take; and asking the person to seed the group
with a database so the listing names it, which leaves a stray database in the group.*

#### The invitation link is confirmed by a code that is a key half (requirement 23)

**The vault's password is sealed under the link's secret and the code together, and the link
carries only its half.** `issue` draws three things: the vault password `P` (the 23-character
password `generate_password` draws today, which the vault is built under exactly as now), a
32-byte link secret `L`, and a six-character code `C` from a 32-symbol alphabet (digits and
upper-case letters without `I`, `L`, `O`, `U`, so it is read out on a call without ambiguity).
The link's invitation half is `{ id, secret: L }`; the row gains `code_seal BLOB` and
`code_expires_at INTEGER`, where `code_seal` is `P` sealed under the key
`derive_member_key(C, salt = the first 16 bytes of L, SHIPPING_KDF)` with the invitation id
and `code_expires_at` as AAD, through the same AEAD `sealed_secret_key` uses; and
`sealed_secret`, the issuer's copy, now seals `P` and `L` together so the issuer can make
another code. Consuming the invitation clears `code_seal`.

- **Accept** takes the link, the code and the chosen password: after the standing check, a
  row whose `code_expires_at` is behind the person's clock is refused as lapsed; the code key
  is derived and `code_seal` opened, and a wrong code fails the AEAD and is refused as "the
  code is wrong or has lapsed; ask whoever invited you for a fresh one"; then `P` opens the
  vault and everything from there is ticket 03's path.
- **A fresh code** is `invitation_code(invitation_id)`: the issuer's row, as `invitation_link`
  is, since only the issuer unseals `sealed_secret`; it draws a new code, rewrites `code_seal`
  and `code_expires_at = now + 90 s`, pushes, and answers `{ code, expiresAt }`. Anybody else
  with the act issues a new link, which is a reset, as for the link copy.
- **What the code protects.** The link alone holds `L` and the read-only credential, so its
  holder can read the row and the vault; opening either needs `P`, which needs `C`, which is
  32^6 guesses under Argon2id at the vault's own cost, and the seal's AAD binds the expiry so
  a rewritten expiry opens nothing. The ninety seconds are read from the row against the
  person's clock; they hurry the person and lapse a code that was read out and forgotten, and
  the barrier a leaked link meets is the derivation, not the clock.

`Invited` gains `code` and `codeExpiresAt`; `invitation_accept(link, code, password)`;
`invitation.code` in the router under `inviteMember`, `invitation.accept` public with a
six-character `code`. The invite result panel shows the link, then the code large beside the
seconds it has left and a "fresh code" control; the issuer's pending row offers the same panel;
the connect screen's password step carries the code field above the password. An `invitation`
table without `code_seal` is one more `OldShape`.

*Rejected: a code the row holds hashed and the client checks, which the owner declined because
a modified client holding the link walks past it; a code alone with no link secret, which is
thirty bits against the vault; and sixty seconds, for the replication the row needs.*

## Components

**Rust, `tauri/src/`**

| Module | Becomes responsible for |
| --- | --- |
| `keyring.rs` (new) | the credential store: store, read, forget, the test static and its turn lock |
| `sync/turso/consent.rs` | calls `keyring::` for the Turso token; nothing else moves |
| `organization/permission.rs` | the seven acts, the role masks; `Administration::ALL`, `name`, the pinned literals |
| `organization/link.rs` | `JoinLink.invitation: Option<InvitationHalf { id, secret }>`; `for_invitation`, `invitation_half` |
| `organization/invite.rs` | `invite_member` taking `[(workspace id, access)]`; `issue` taking permissions; `sealed_secret` and `issued_by` written; `invitation_link`; `revoke_invitation` removing a pending member; `rename_member` under `RenameMember`; `reissue_invitation` under `ResetPassword` |
| `organization/join.rs` | `accept(store, machine, held, link, password, credential, now)`: find the invitation, judge its standing, open the vault with the secret, reseal under the password, consume, record the member, file the key. `inspect` produces the standing again and the invited username. `admit` loses the `must_change_password` branches |
| `organization/session.rs` | `open_session` reused by resume; `remember(session)` and `resume(store, held)` over `keyring::` |
| `sync/turso/discovery.rs` | `organization` reports the names listed in the consented group beside the slug |
| `organization/setup.rs` | refuses a group already holding an `org-` database before creating anything; abandons the consent |
| `organization/session.rs` | `end_elsewhere`, `end_member_sessions`; `resume` and the heartbeat compare the epoch; a standing for a machine signed out elsewhere |
| `organization/invite.rs` | `issue` draws the link secret and the code, writes `code_seal`; `invitation_code` |
| `organization/join.rs` | `accept` takes the code and opens `code_seal` before the vault |
| `organization/role.rs` (new) | `change_role`: the row rewrite, the certificate issue and revoke, the owner-only refusal for signing acts |
| `organization/workspace.rs` | `grant_workspace` under `GrantWorkspace`; `withdraw_grant`; `create`, `delete`, `renew` unchanged under `require_owner` |
| `organization/removal.rs` | unchanged; called by `revoke_invitation` for a pending member |
| `organization/forget.rs` | one more signal: an `invitation` table without `sealed_secret` |
| `organization/command.rs` | the commands in Interfaces; `state_of` resumes a remembered session; `sign_out` forgets the entry |
| `organization/setup.rs` | `OWNER_PERMISSIONS` over seven bits; the walk's `create_organization` files the owner's key |

`must_change_password` stays on the row and in `MemberAuthority`'s neighbours but is written
`false` by `accept`; the column is not removed, because removing it changes nothing a person
sees and widens the diff.

**TypeScript, `src/lib/`**

| Module | Becomes responsible for |
| --- | --- |
| `platform/host.ts`, `platform/tauri.ts` | the payloads and calls in Interfaces |
| `organization/router.ts` | the gates in Interfaces |
| `sync/admission.ts` | two kinds only, `signInRequired` and `admitted`; `passwordChangeRequired` goes |
| `layout/startup.ts` | `changePassword` and the `change-password` state go; `StartupState` loses it; `#admit` has one refusal |
| `layout/component/startup-change-password.svelte` | deleted |
| `layout/component/startup-sign-in.svelte` | the locked wall gains a "use a link" text control beside disconnect, to `/organization/join` |
| `organization/component/join-screen.svelte` | renamed `connect-screen.svelte` in the vocabulary ticket; steps `paste`, `inspecting`, `unreadable`, `unreachable`, `refused` (lapsed, consumed, revoked, another organization), `password` (organization name, username, password and confirmation at the floor, one primary "join") |
| `organization/join.ts` | `JoinStep` grows the two steps; `linkKind(facts)` |
| `organization/setup.ts` | `SetupStatement` becomes `groupCoverage`, `accountCreation`, `succession` |
| `settings/section.ts` (new) | the section list and helpers above |
| `settings/component/area.svelte` (new) | the frame: title, rail, the chosen section's blocks; pure props |
| `settings/component/rail.svelte` (new) | the section control |
| `settings/component/{locale,ending-soon,updates,diagnostics}.svelte` | unchanged, drawn by `general`, `updates`, `diagnostics` |
| `organization/component/identity.svelte`, `change-password-form.svelte` | drawn by `you`; the form keeps `currentLabel` |
| `organization/component/members.svelte` | rebuilt: one list, active and pending rows, the row actions of requirement 15 behind their acts; owns `role-dialog.svelte` (new), `access-dialog.svelte` (new), `rename-member-dialog.svelte`, and the remove `DeleteDialog` that lives on the organization page today |
| `organization/component/invitations.svelte` | deleted |
| `organization/component/invite-form.svelte` | asks username, role, and per workspace a checkbox and an access choice; the result panel is one link with one copy control |
| `organization/component/workspaces.svelte` | rebuilt: rows with name, member count, open mark; rename, members, delete behind their gates; new workspace for the owner; `workspace/component/transfer.svelte` beneath, acting on the open workspace |
| `workspace/component/{identity,members}.svelte` | deleted; `rename-form.svelte` opens from the workspaces row |
| `workspace/component/sync.svelte`, `organization/component/{reconnect-authority,organization-link,disconnect}.svelte` | drawn by `sync`, plus a "forget Turso account" control for the owner over `consent.disconnect` |
| `organization/dialogs.svelte.ts`, `layout/component/organization-dialogs.svelte` | `invited` carries a link and a username; shown by invite, new link and copy link alike |
| `layout/destination.ts` | `secondaryDestinations` become the sections, `url` typed to admit `withSection`; `palette.svelte` keys rows on the full string |
| `layout/component/workspace-menu.svelte`, `account-menu.svelte` | rows as requirement 17 |
| `routes/{organization,workspace,account}/+page.svelte` | deleted |
| `i18n/{en,ar}/index.ts` | `settings.section.*`, `settings.you.*`, the members and workspaces strings under `organization.*`; `organization.dashboard.*`, `workspace.*` stale keys, `account.*`, `layout.changePassword.*`, the five control-plane leftovers under `organization` removed |

**`packages/workspace-permission`**: the act table, `Role` unchanged, `ADMINISTRATION_BY_ROLE`
with owner and administrator both `maskOf(...EVERY_ADMINISTRATION)`; `tests/permission.test.ts`
rewritten for the seven acts.

## Interfaces

**Commands, in `command.rs` and mirrored in `host.ts` and `router.ts`.** A row says the gate
Rust enforces; the router's `permitted(...)` names the same act and is the earlier refusal.

| Command | Gate | Answers |
| --- | --- | --- |
| `organization_link_inspect(link)` | public | `LinkFacts { organizationId, organizationName, remoteUrl, standing, invitation: { username } \| null }`; `standing` is `none` for an organization link and `open`, `lapsed`, `consumed` or `revoked` for an invitation link |
| `organization_connect(link)` | public | as today for an organization link; for an invitation link, records the organization where none is held, and refuses with `preconditionFailed` where another is |
| `invitation_accept(link, password)` | public | `OrganizationState` with a session; refuses a lapsed, consumed or revoked invitation by name, a password under the floor, and a link for an organization other than the held one |
| `organization_sign_in`, `organization_sign_out`, `organization_disconnect` | as today | as today; sign-in files the key, the other two forget it |
| `organization_state_get()` | public | as today; the first call of a launch resumes a remembered session |
| `organization_change_password(current, next)` | member | as today, and rewrites the keyring entry |
| `member_invite(username, role, workspaces: [{ id, access }])` | `inviteMember`; a signing role needs the owner; `read-only` needs the owner | `Invited { memberId, invitationId, username, joinLink, expiresAt, unreachableWorkspaces }` and no password field |
| `member_reset(member_id)` | `resetPassword` | `Invited`, the link carrying a new invitation half; permissions kept |
| `invitation_link(invitation_id)` | `inviteMember`, and the issuer's row | the link again; `forbidden` for anybody else |
| `invitation_revoke(invitation_id)` | `inviteMember` | removes a never-accepted member as an ordinary removal; deletes the row alone for a reset |
| `member_change_role(member_id, role, permissions)` | `changeRole`; a signing act the target lacks needs the owner | `MemberFacts` |
| `member_rename(member_id, username)` | `renameMember` | as today |
| `member_remove(member_id, lock_out)`, `member_lock_out_cost` | `removeMember`; lock-out the owner's | as today |
| `workspace_grant(workspace_id, member_id, access)` | `grantWorkspace`; `read-only` the owner's | as today |
| `workspace_grant_withdraw(workspace_id, member_id)` | `grantWorkspace`; never the owner's own | deletes the grant; the credential dies at its expiry, as an ordinary removal's does |
| `workspace_create`, `workspace_delete`, `organization_renew_credentials`, `organization_own_link` | the owner, in Rust; `procedure.member` in the router | as today; `permitted('deleteWorkspace')` goes with the act |
| `session_end_elsewhere()` | member | bumps the caller's epoch; this machine stays signed in |
| `member_end_sessions(member_id)` | `resetPassword`; never the owner's row | every machine of the member is behind the row |
| `invitation_code(invitation_id)` | `inviteMember`, and the issuer's row | `{ code, expiresAt }`; `forbidden` for anybody else |
| `invitation_accept(link, code, password)` | public | the accept of ticket 03, with the code opening `code_seal` first |
| `organization_members()` | member | `MemberFacts[]` |
| `organization_invitations()` | removed | folded into `MemberFacts.pending` |

**Payloads.** `MemberFacts { id, username, role, permissions, workspaces: [{ id, access }],
pending: { invitationId, expiresAt, standing, canCopy } | null, createdAt }`. `canCopy` is
whether the caller issued it. `OrganizationSession` loses `mustChangePassword`. `Invited` loses
`generatedPassword` and gains `code` and `codeExpiresAt` (2026-09-14). `JoinLink`'s JSON gains an optional `invitation: { id, secret }` and the
test at `link.rs:153` pins five keys on an organization link and six on an invitation link,
with `"password"` absent from both.

**Router gates that move**: `workspace.grant` and `workspace.withdraw` to `grantWorkspace`;
`member.rename` to `renameMember`; `invitation.reissue` to `resetPassword` and renamed
`member.reset`; `member.changeRole` new under `changeRole`; `invitation.accept` and
`invitation.link` new; `workspace.remove` to `procedure.member`.

**Frontend helpers**: `withSection(section)` returns `` `/settings?section=${section}` ``
typed as a template literal over the route, as `withCreateIntent` does;
`sectionsFor(session, holdsTursoAuthority)` returns the visible sections in order:
`general`, `you`, `members` (session permits any of `inviteMember`, `removeMember`,
`changeRole`, `resetPassword`, `renameMember`, `grantWorkspace`), `workspaces` (a session),
`sync` (a session), `updates`, `diagnostics`; with no session, `general`, `updates`,
`diagnostics`.

## Data Model

`invitation` gains `sealed_secret BLOB NOT NULL` and `issued_by TEXT NOT NULL`, both outside
the signature. `member` gains `signing_public_key BLOB NOT NULL` under the member signature
(corrected 2026-09-13, under *Certification stays the owner's*). On 2026-09-14, `member` gains
`session_epoch INTEGER NOT NULL DEFAULT 0` outside the signature, and `invitation` gains
`code_seal BLOB` and `code_expires_at INTEGER`, both outside its signature, with `sealed_secret`
now sealing the vault password and the link secret together. No other table changes. `member.permissions` carries the seven-bit table.
`remote-sync.json` is unchanged; the member key is in the credential store, never in it.

## Technical Approach

The order is model first, screens second, and inside each half the ticket that others
build on lands first. `blocked-by` on the tickets says which.

1. **The permission table and the forget signal** (requirements 4, 5, 6 without the change
   command, 19). Package, Rust mirror, `OWNER_PERMISSIONS`, `require` call sites moved to
   their acts, `require_owner` unchanged, the `sealed_secret` column and its signal in
   `forget.rs`, the per-module fixtures updated. Everything after this builds on the table.
2. **The keyring module** (requirement 12's foundation). Lift the credential store out of
   `consent.rs`; no behaviour change; the consent's tests keep passing through it.
3. **The invitation link, accept, reset, revoke, copy** (requirements 8, 9). `link.rs`,
   `invite.rs`, `join.rs`, the commands, `host.ts`, `router.ts`. `Invited` and `LinkFacts`
   change shape here, so the invite form's test is adjusted in the same ticket to compile.
4. **Change role, grant withdraw, member facts** (requirements 6, 7, 15's data). `role.rs`,
   `workspace::withdraw_grant`, `MemberFacts.workspaces` and `pending`, the invitation list
   command removed.
5. **The remembered session** (requirement 12). `session::remember` and `resume`, `state_of`,
   sign-in, accept, change password, sign-out and forget. Then the frontend half: admission
   loses `passwordChangeRequired`, startup loses `change-password`, the surface is deleted.
6. **The connect screen and the wall's link control** (requirements 10, 11). Both link kinds,
   the choose-password step, the refusals; the wall's control.
7. **The walk's connect step** (requirement 13). Strings and `setup.ts` only.
8. **A prototype of the settings area on screen**, against the human's organization, before
   9 to 11 are built: the rail, the members rows with a pending row, the invite result. The
   write-up lands under `evidence/prototypes/` and the code is deleted
   ([[rules/module-layout]], *Prototype code*). The spec's constraint requires this and the
   tickets for 9 to 11 declare it as a `blocked-by`.
9. **The settings area and its sections that move unchanged** (requirement 14, 17 for the
   general, you, updates, diagnostics sections). `section.ts`, `area.svelte`, `rail.svelte`,
   the route, `destination.ts`, both menus, the three routes deleted, `shell-surface.ts`
   untouched. The members, workspaces and sync sections are stubs drawn from today's
   components until 10 and 11 replace them, so the route works at every commit.
10. **The members section** (requirement 15). `members.svelte` rebuilt, the two new dialogs,
    the invite form's access choice and one-link result, `invitations.svelte` deleted.
11. **The workspaces and sync sections** (requirement 16, the rest of 14). `workspaces.svelte`
    rebuilt with rename, members and delete; transfer beneath; the sync section composed
    from the existing pieces plus the forget-Turso control; `workspace/component/{identity,
    members}.svelte` deleted.
12. **The vocabulary sweep** (requirements 18, 20). Rename `join-screen` to `connect-screen`,
    remove every retired string in both locales, the i18n test, the contexts corrected
    (organization: Link, Chain, the boundaries on owner-only acts and on the remembered key;
    remote-sync: Sign in, the credential boundary; repository: the first-run paragraph), and a
    read of both locales recorded in the run log.

13. **One group holds one organization** (requirement 21; added 2026-09-14). `discovery.rs`
    reports the names, `setup.rs` refuses, the consent is abandoned, the connect step's
    fourth sentence in both locales.
14. **Signed out of every machine** (requirement 22; added 2026-09-14). The epoch column and
    its `OldShape`, `end_elsewhere`, `end_member_sessions`, the resume and heartbeat checks,
    the two commands, the you section's control, the row action, the wall's sentence.
15. **The join code** (requirement 23; added 2026-09-14). The link secret and the code in
    `issue`, `code_seal` and its `OldShape`, `accept` with the code, `invitation_code`, the
    commands and the router, the invite result and the pending row's code panel, the connect
    screen's code field.

Steps 1 and 2 are independent of each other; 3 needs 1; 4 needs 1 and 3; 5 needs 2 and 3; 6
needs 3 and 5; 7 stands alone; 8 needs nothing built; 9 needs 5 (the area's `you` section
draws the change-password form without a forced state); 10 needs 4, 8 and 9; 11 needs 4, 8
and 9; 13 needs 7; 14 needs 4, 5, 9 and 10 (the you section and the row it draws into); 15
needs 3, 6 and 10 (the password step and the pending row it extends); 12 needs everything,
13 to 15 included.

## Integration

- **`layout/shell-surface.ts`** is read and not changed; `/settings` stays the one address
  that opens signed out, and the sections that need a session are absent there.
- **`layout/startup.ts`'s ports**: `organization.changePassword` leaves `StartupPorts` (the
  form in the `you` section calls its own mutation); `organization.getState` is what resumes,
  so `start()` is unchanged.
- **The command palette** searches the sections through `secondaryDestinations`; the
  `{#each}` in `palette.svelte` is keyed on the full string so seven rows on one pathname
  are seven keys.
- **`organization-dialogs.svelte`** stays mounted in the shell; the members section and the
  rail's invite row both call `openOrganizationDialog('invite')`, and `showInvited` draws one
  link for invite, reset and copy.
- **`workspace/component/permitted.svelte`** keeps its one remaining caller, `sync/router.ts`'s
  rename gate consumers; the workspaces section gates on the props the area hands it.
- **`packages/workspace-permission`** is consumed by `api/procedure.ts`'s `permitted`; the
  new act names flow through the existing type.

## Migration

Nothing is published. A machine holding an organization written under the six-act table has
an `invitation` table without `sealed_secret`; `forget::old_shape` reads that as the old shape
and forgets everything at the first `organization_state_get`, as 824 did. The human's own
machine is wiped again, and the run says so before the first launch of a build past step 1.
The two organizations left on the human's Turso account from before are untouched and will
not open under the new build; deleting them is the human's, in Turso's dashboard. From step
13 on they also refuse a first run into that group (requirement 21), so the run says, before
the first launch, that the group has to be cleared of `org-` databases or another one chosen.

## Testing Strategy

Where a criterion names a test, this says which file and at what level ([[rules/testing]]).

| Criterion | Checked by |
| --- | --- |
| 1 | `grep -r consent_begin src tauri/src` finds `setup-walk`, `reconnect-authority` and their commands only; the context's boundary read in review |
| 2 | 819's live test for read-only stands (`workspace.rs`, armed by `RENTABLE_LIVE_TURSO`); the switcher's rows in `workspace-menu.svelte.test.ts` |
| 3 | `connect.rs` tests unchanged |
| 4 | `permission.rs` reads `index.ts`; `packages/workspace-permission/tests/permission.test.ts` rewritten; `grep transferOwnership` empty |
| 5 | a test in `workspace.rs` and `removal.rs` calling each owner act with an administrator holding all seven bits; the section tests assert no control for a non-owner |
| 6 | `role.rs` tests: role and permissions written and read back, self refused, owner refused; `members.svelte.test.ts` renders a widened row |
| 7 | `role.rs` and `authority.rs` tests: a widened member's signed invitation verifies on a second store; after narrowing, their new signature is refused with `revoked` |
| 8 | `join.rs` tests: accept opens, reseals, consumes, files the key; second open refused; lapsed refused by name; `connect-screen.svelte.test.ts` finds the password step; `invite-form.svelte.test.ts` finds one copy control and no password text |
| 9 | `invite.rs` test: reset keeps permissions, names unreachable; `join.rs`: the reset link accepts; `change-password.svelte.test.ts` asserts the current field |
| 10 | `connect-screen.svelte.test.ts` with an organization link and an invitation link from one field |
| 11 | `startup-sign-in.svelte.test.ts` unchanged, plus one case for the link control |
| 12 | `startup.test.ts`: a state with a session reaches `ready` with no `sign-in`; `session.rs` and `command.rs` tests over the keyring fake: resume, sign-out forgets, change password rewrites; a Rust test reads `remote-sync.json` and every replica for the key bytes; one relaunch by hand |
| 13 | `setup.test.ts` literals and the vocabulary guard |
| 14 | `area.svelte.test.ts` with an owner session and a member session, asserting the rail's entries and the sections' headings in order |
| 15 | `members.svelte.test.ts`: an active row and a pending row, each action present only with its act, invite opening the dialog |
| 16 | `workspaces.svelte.test.ts` (new): rows, the three gates, new workspace for the owner with authority, export and import present |
| 17 | `workspace-menu.svelte.test.ts` and `account-menu.svelte.test.ts` |
| 18 | `i18n/tests/organization.test.ts` extended with the retired keys and the one-key-per-term list |
| 19 | `forget.rs` test with a replica whose `invitation` table lacks `sealed_secret`; once by hand |
| 20 | the four gates |
| 21 | `discovery.rs` scripted-listing tests name the databases in the consented group; `setup.rs` refuses an `org-` name over the loopback listing with no create and the consent's entry gone; `setup.test.ts` drives the refusal and pins the fourth literal; `i18n/tests/organization.test.ts` reads it in both locales |
| 22 | `session.rs` two-store tests: `end_elsewhere` keeps the caller in and the other store's resume forgets its entry; `end_member_sessions` under `resetPassword` with the owner's and the caller's rows refused; `command.rs` heartbeat test; `autosync.test.ts`; the you section's and the members section's tests; the wall's sentence in both locales |
| 23 | `invite.rs`: three things drawn, `code_seal` under the code, a fresh code to the issuer alone; `join.rs`: lapsed, wrong and missing refused by name, the link secret alone opens nothing, the rewritten expiry opens nothing, the secrecy sweep; `router.test.ts` pins `invitation.code` and the six-character `code`; `invite-form.svelte.test.ts`, `members.svelte.test.ts` and `connect-screen.svelte.test.ts` for the code, the countdown and the field |

Every Rust module keeps its own fixture; the builders named in the survey (`invite.rs::owned`,
`join.rs::invited`, `removal.rs::organization`, `store.rs::populated`) are extended in place.
The fixed vectors in `authority.rs` are unchanged, because no preimage changes. The link test
and the secrecy sweep in `join.rs:882` are extended rather than replaced.

## Operational Considerations

- **A keyring that refuses.** Linux without a secret service, or a locked keychain: sign-in
  succeeds, the store fails, a diagnostic is written, and the next launch shows the wall. Never
  a failure surface.
- **A stale remembered key.** After a reset elsewhere, the key opens nothing; the entry is
  forgotten and the wall names the organization, where the person uses the reset link.
- **The link screen while signed in.** An OS-delivered `rentable://` link while a session is
  open still routes to the connect screen, which refuses a link for another organization and
  offers a reset link's password step only after a sign-out; simplest is to refuse with "sign
  out first", said on the screen.
- **The human's machine** is wiped once by the forget, and the walk is re-run to create a
  fresh organization for the on-screen checks.
- **One username on many machines** (added 2026-09-14, at the owner's note). A member signs in
  on as many machines as they like under one username: the invitation is spent once, on the
  first machine, and every further machine is connected by the organization link and signed in
  at the wall with the password the person chose (requirement 10). The remembered key is one
  machine's entry, so machines sign out independently; a reset retires every machine's entry
  at once, since the vault is resealed. Nothing in the member row, the machine record or the
  session binds a member to a machine, and nothing here may start to.

## Technical Risks

- **`issue` taking permissions touches every caller and fixture in `invite.rs`.** Shows up as
  a compile error, which is the good failure.
- **The keyring fake's turn lock now guards two entries.** A test that takes the turn and
  awaits a store call that takes it again deadlocks; the lock is taken once per test, at the
  top, as `forget.rs` does.
- **The area's queries fire under vitest for the owner case.** `organization-link.svelte` owns
  its query; under the query-providers fixture it fails to fetch and shows its error branch,
  which the area test does not assert on. Where that proves noisy, the link becomes a prop.
- **Seven sections on one pathname collide in `isActiveRoute`.** The rail marks the section
  from `page.url.searchParams`, never from `isActiveRoute`.
- **A reset link revoked leaves a member with an unopenable vault.** Recorded above and said
  in the dialog; the remedy is another reset.

## Constraints and notes of each ticket

### 01 · refactor(organization): the permission table is seven acts

**Constraints.**

- **Read [[efforts/826-the-organization-and-the-way-in-are-rethought/spec]], *Certification
  stays the owner's* and *Data Model*.**
- **Bits 4 and 5 change meaning, and that is safe only because the forget signal lands in
  this same ticket.** Never ship the table without the signal.
- **The preimages in `authority.rs` do not change**; the two new columns sit outside the
  invitation signature. If a change here makes a fixed vector in `authority.rs:1008` fail, stop:
  something was signed that the plan says is not.
- **[[rules/testing]]**: each Rust module keeps its own fixture; extend `store.rs::populated`
  and the builders in place.

**Notes.** The sealed secret and the issuer land here rather than in the link ticket so that the forget
signal has a column to read; until ticket 03 the link still carries no invitation half and the
secret is written and read by nobody.

### 02 · refactor(sync): the credential store is one module

**Constraints.**

- **Read [[efforts/826-the-organization-and-the-way-in-are-rethought/spec]], *A remembered
  session is the derived member key in the keyring*, its last paragraph.**
- **[[rules/module-layout]]**: one word, at the crate root, since neither `sync` nor
  `organization` owns the store.
- **[[rules/credentials]]**: the module hands values to callers in this crate only; nothing
  here is a command.

**Notes.** Cut as a ticket of its own so the lift is reviewable apart from the session it enables; a
child building it needs no knowledge of the organization.

### 03 · feat(organization): an invitation is one link

**Constraints.**

- **Read [[efforts/826-the-organization-and-the-way-in-are-rethought/spec]], *The invitation
  link carries the generated password as its secret* and *Interfaces*.**
- **[[rules/credentials]]**: the secret crosses inside the link string and nowhere else; no
  command answers a password.
- **`vault.rs` is not changed.** `create_vault_with_secret`, `open_vault` and `reseal_vault` are
  what accept and issue use. A change there is a return to plan.
- **The invitation signature's preimage is unchanged** (`...invitation.v2` over `id`,
  `member_id`, `expires_at`).

**Notes.**

`sealed_secret` and `issued_by` already exist from ticket 01; this ticket is what reads them.

Built 2026-09-13, with three departures from the criteria's literal signatures, each recorded
here rather than taken silently:

- `invite_member`, `reissue_invitation` and `issue` take `platform: Option<&P>` after the
  session, because a read-only grant is minted and minting is the owner's machine's; the command
  hands in `owner_platform`. A reissue mints a read-only grant again where the reissuer is the
  owner with the authority, and lists it unreachable otherwise.
- `join::accept` takes `kdf_params` before `now`, as `password::change_password` does, so the
  tests reseal at the test cost; the command passes `SHIPPING_KDF`.
- The wall refuses, rather than treats as false, a row whose link has not been opened:
  `sign_in_by_username` refuses `must_change_password` with the one sentence. Treating the flag
  as false left a revoked reset link's secret admitting its holder at the wall by username, which
  a test in `invite.rs` now pins closed. `admit` has no branch on the flag, as the criterion asks.

A reset keeps the member's consumed invitation as the record that they arrived once; that is what
`revoke_invitation` reads to tell a never-opened link from a reset link.

### 04 · feat(organization): a member's role, permissions and workspaces change from their row

**Constraints.**

- **Read [[efforts/826-the-organization-and-the-way-in-are-rethought/spec]], *Certification
  stays the owner's*.**
- **`signer_of` in `workspace.rs` is not changed**; a widened member signs because a certificate
  names them, never because the role is read.
- **The `MemberAuthority` domain moves to `member.v2` and nothing else in `authority.rs` moves**:
  the certificate and invitation preimages are unchanged, and `signer_of` still matches the
  session's derived key.
- **[[rules/module-layout]]**: `role.rs` is one word for one concept; the certificate issue and
  revoke it performs call `authority.rs` and `store.rs`, never copy them.

**Notes.** Stopped on 2026-09-13 at the return-to-plan trip-wire before anything was written: the row kept
no copy of the member's signing key, so the owner had nothing to certify on widening. The plan's
*Certification stays the owner's* is corrected in place; the row carries the key from here, and
this ticket writes it.

Built by a second implementer against the re-cut criteria and landed on 2026-09-14, after
tickets 06 and 09; the cherry-pick met ticket 09's settings area, and the resolution takes this
ticket's removal of the invitation list through the area (the `invitations` prop and the route's
query are gone, `invitations.svelte` reads the members' `pending`). Departures: `invite::members`
takes `now`, since `pending.standing` turns on the clock, and the command passes it;
`MemberFacts` loses `must_change_password` (the row's column and `MemberSession`'s flag stay,
nearly dead); `MemberFacts.workspaces` reuses `WorkspaceGrant`; `change_role` also refuses an
unknown role and a non-owner naming somebody `administrator`; `withdraw_grant` refuses a grant
nobody holds; `invitations.svelte` takes `members` alone; no changeset, since nothing
user-visible ships until ticket 10 draws the actions.

Raised, not taken: withdrawing the organization database's own grant is not refused (no
interface offers it); `useChangeRole` and `useWithdrawGrant` hooks belong with ticket 10's
dialogs; a widened member's open session keeps its old permissions until the next sign-in.

### 05 · feat(organization): a signed-in machine stays signed in

**Constraints.**

- **Read [[efforts/826-the-organization-and-the-way-in-are-rethought/spec]], *A remembered
  session is the derived member key in the keyring*.**
- **[[rules/credentials]]**: the key is filed by Rust and read by Rust; nothing about it
  crosses. `remote-sync.json` never carries it.
- **A keyring that refuses never fails a sign-in or a launch**; the wall is the fallback.
- **The by-hand relaunch is asked for first** where the human is at the machine.

**Notes.** Built by an implementer on 2026-09-13 and landed on 2026-09-14 with six criteria verified and
the by-hand relaunch left open: the human asked that every by-hand check wait until the effort
is built, when they launch and test the application themselves. The machine is wiped once by the
forget at the first launch of this build, so the walk is re-run before the relaunch is tried.

The key `remember` files is the Argon2id output that opens `sealed_secret_key`, not the X25519
secret it unseals, so a re-seal anywhere retires it: a reset elsewhere fails the resume with
`Error::Integrity`, the entry is forgotten and the wall goes up. `remember` is
`remember(organization_id, member_id, member_key)` rather than taking a session, since
`setup::create_organization` has no session to hand it; it returns nothing, so a store refusal
is handled in the one place. Recorded, not acted on: `MemberSession::settled()` and the
`must_change_password` column are nearly dead after this and ticket 03.

A member signs in on as many machines as they like under one username: the keyring entry is
one machine's, the invitation is spent once, and every further machine is connected by the
organization link and signed in at the wall (requirement 10). Nothing binds a member to a
machine.

Verified by the human on 2026-09-15 on their own machine, across the relaunches of their test of the finished build ("all good"); the ticket closes with it.

### 06 · feat(organization): the connect screen takes either link, and the wall points at it

**Constraints.**

- **Read [[efforts/826-the-organization-and-the-way-in-are-rethought/spec]], *Components* (the
  connect screen row) and *Operational Considerations*.**
- **[[rules/interface]]**, *Application surfaces*: the screen stays on `StandaloneSurface`,
  tone `neutral`; the corner back is `SurfaceAction`.
- **The rename to `connect-screen` is ticket 12's**, so the file keeps its name here.
- **A link for another organization while one is held is refused with the disconnect-first
  sentence**; a reset link for the held organization is accepted from the wall.

**Notes.** Built by an implementer and landed on 2026-09-14. Departures from the literal criteria, on the
orchestrator's reading of the owner's note that one person signs in on many machines: the
`consumed` refusal says the link was already opened and offers one primary to the wall, since
the same link pasted on a second machine has connected it and the password chosen the first
time is what opens it; `lapsed` and `revoked` carry Rust's sentence and offer nothing;
`anotherOrganization` says disconnect first with the shell's sentence beneath. The route runs
inspect, then connect on every readable link, then judges: `invitation_accept` refuses a
machine holding nothing, so a refused link on a fresh machine ends connected, which is
harmless for a person waiting on a new link. `linkKind` reads the standing rather than the
invited username, since a consumed link comes back with no username. The password step reuses
the walk's floor sentences; `confirmLabel` and `mismatch` are new under `organization.join`,
the primary is `common.actions.join`, the wall's control `layout.signIn.useALink`.

Raised, not taken: `linkInspect` then `connect` open the replica twice; the route calls the
host command for the accept rather than the router procedure, which stays as the gate for
other callers; an accept refused after the password is typed stays on the password step with
the shell's sentence. Ticket 15 adds the code field to the password step.

On 2026-09-14 ticket 15 made the link's secret one half of what opens the invited vault, so the
password step no longer names the username; requirement 8 was corrected with it.

### 07 · feat(organization): the walk says what the consent covers

**Constraints.**

- **Nothing but strings and the statement keys changes**; the walk's steps, fields and back
  controls are 824's and stay.
- **The succession fact is 819's requirement 22** and is shortened, not rewritten.

**Notes.** Nothing yet.

### 08 · spike(design): the settings area is seen on screen before it is built

**Constraints.**

- **[[rules/module-layout]], *Prototype code***: untracked, under `src/lib/prototype/`, deleted
  once answered.
- **[[rules/interface]], *The visual reference***: open the reference for the rail and the row;
  say so where it is not there.
- **Driving the running application is asked for first** where the human is at the machine;
  the on-screen judgement is theirs.

**Notes.** Cut because the spec's constraint requires it and the two screen tickets that follow declare it
as a gate; a child building this stops at the judgement and reports, since the judgement is
the human's.

### 09 · feat(settings): one settings area replaces four pages

**Constraints.**

- **Read [[efforts/826-the-organization-and-the-way-in-are-rethought/spec]], *The settings area
  is one component, sectioned by `?section=`*, and ticket 08's write-up for the rail's look.**
- **[[rules/interface]]**: sections keep the `Field.Group`, `Field.Set`, `Field.Legend` trio
  the four pages use, so `Field orientation="responsive"` keeps its container.
- **[[rules/frontend]]**: the route owns queries, the area owns none; anchors carry resolved
  paths.
- **The members, workspaces and sync sections are stubs here**, composed from today's
  `members.svelte`, `invitations.svelte`, `workspaces.svelte`, `sync.svelte`,
  `organization-link.svelte`, `reconnect-authority.svelte` and `disconnect.svelte` with the
  organization page's dialogs moved with them, so the route works at this commit.

**Notes.** Built by an implementer and landed on 2026-09-14; three em dashes in source comments were
replaced on landing. Departures from the literal criteria: the area takes `invitations`, the
in-flight markers and a callback per act beside the listed props, since the members stub draws
`invitations.svelte` and a pure-props component cannot own the mutations it does not run;
`section.ts` also exports `shownSection(section, offered)` so the tab marked is always the
section drawn; `sectionsFor`'s second parameter is taken and not read (the flag decides what
the sync section contains, which the area reads from its own prop), carried under an eslint
disable with the reason, for ticket 11 to use or the plan's Interfaces line to drop;
`useFetchInvitations` gained an `enabled` thunk so `/settings` opens signed out without
asking a member's procedure (ticket 04 removes the hook); `workspace/component/members.svelte`
resolves the members section since `/organization` is gone (ticket 11 deletes it); the
removal dialog stays at the route because it reads a query. `workspace/component/{identity,
members,transfer}.svelte` are unreachable until ticket 11 puts transfer in the workspaces
section, so export and import have no way in between this commit and that one; the effort
lands as one branch. The changeset is `minor`, matching the changeset that split settings
into the pages this reverses; it is the line that decides the effort's bump.

Raised, not taken: the palette no longer answers the word "settings" since rows are the
section names; `layout.workspaceMenu.settings`, the breadcrumb's `account` and `workspace`
cases and `common.nav.{organization,account}` are retired strings for ticket 12's sweep; the
first group of six sections carries no legend because the tab names it.

### 10 · feat(organization): the members section is one list

**Constraints.**

- **Read [[efforts/826-the-organization-and-the-way-in-are-rethought/spec]], *Components* (the
  members rows), and ticket 08's write-up for the row's look.**
- **[[rules/interface]]**, *Form surface* and *Validation errors*; *Row activation*: a row's
  action is a control on the row, never the row.
- **The two organization dialogs stay mounted in the shell**; the section opens them.
- **Every gate is drawn from the session's permissions and refused again in Rust**; a control
  for an act the session lacks is absent, not disabled, except the owner-only sentences the
  spec names.

**Notes.** Built by an implementer and landed on 2026-09-14. Departures: the role dialog offers two
roles, since `member.changeRole` admits `administrator` and `member` and ownership does not
transfer; "new link" on a pending row is gated on `resetPassword`, the act of the one command
that issues a fresh link, while copy link and revoke stay under `inviteMember`; the invite
button lives in `members.svelte` so the list's test finds it; `inviteDescription` was rewritten
in both locales since it still promised three things; `design/form.ts` and
`design/tests/select.ts` are two helpers outside the relevant areas; read-only is gated on the
owner as the lock-out already is. `access-dialog.svelte` takes `rows: AccessRow[]`,
`canGrantReadOnly`, `onSave(changes)` and a title and description, so ticket 11 mounts it with
one row per member of the open workspace.

Raised, not taken: which acts sign a row is spelled in both `role-dialog.svelte` and
`permission.rs`; a change of access is several commands in sequence; `PendingInvitation.standing`
still admits `consumed`; the panel state is still called `invited`; the area's prop list is
long. Ticket 14 adds "sign out everywhere" to the cluster and ticket 15 the code under the link.

### 11 · feat(organization): the workspaces and sync sections

**Constraints.**

- **Read [[efforts/826-the-organization-and-the-way-in-are-rethought/spec]], *Components* (the
  workspaces and sync rows) and *Integration*.**
- **[[rules/interface]]**, *Form surface*; the delete dialog is the packaged `DeleteDialog`.
- **`workspace_delete` is the owner's in Rust**; the section gates on the session's role and
  authority, never on a permission bit.
- **`permitted.svelte` is not used here**; the section gates on the props the area hands it.

**Notes.** Built by an implementer and landed on 2026-09-14. Departures: rename is drawn on the open
workspace's row alone, since `remoteSync.rename` renames this machine's open workspace and
takes no id, and a rename per row would have changed the port; delete is gated on `isOwner`
alone, as the criterion says, and an owner without the authority meets Rust's refusal through
the shared handler; `workspace.identityDescription` was removed with `identity.svelte`, its
only reader; `layout.workspaceMenu.workspaceRefusedAuthority` now points at the sync section
rather than the retired organization page; the two workspaces tests that lived in
`invite-form.svelte.test.ts` moved to the new `workspaces.svelte.test.ts`; the transfer block
is drawn only where a workspace is open, since the legend names it. The forget control is its
own `forget-account.svelte` over `consent.disconnect`; `useDeleteWorkspace` was added to
`query.ts`; the members action is `access-dialog.svelte` read the other way round, rows being
members with their access on that one workspace.

Raised, not taken: a rename from any row is a port change and needs its own ticket; deleting
the open workspace is permitted by Rust and here, and nothing says what the shell should do
with a replica whose database is gone; `workspace.{groupSync,groupTransfer,title}` are dead
keys left for ticket 12's sweep; `sectionsFor` still takes a flag it does not read;
`rename-form.svelte`'s input carries no `name` attribute.

### 12 · refactor(organization): the vocabulary is swept and the contexts corrected

**Constraints.**

- **[[policies/artifacts]]**: a context is corrected in place with the date; nothing under
  `.aep/` is cited from source.
- **[[rules/module-layout]]**: a rename the change is not about waits for its own ticket, and
  this is that ticket.
- **[[policies/reporting]]** governs every string a person reads.

**Notes.** Built here as a wave of one and landed on 2026-09-14. The rename is the four files and their
imports; the route `/organization/join` and the `rentable://join/` scheme keep their names,
since a URL is not vocabulary. The sweep: `account.*` moved to `settings.you.*` (`groupIdentity`
became `signedInAs`, `title` went); the five `organization.*` leaves became
`organization.dashboard.{forgetAccountDescription, forgetAccountRevokes, forgetAccountRevokesAt,
accountForgotten}` with the walk's abandon control reading `forgetAccount`; `sign in` became one
key, `common.actions.signIn`, read by the wall's button and the account menu, the wall's title
now `welcome back`; `members` and `workspaces` are `settings.section.*` alone; the dead keys
under `organization.setup`, `workspace`, `layout`, `settings`, `settingsHooks`, `common.nav`
and three sync-era `common.actions` went; and eleven sentences were reworded off `unlock your
place`, `Login`, `their account`, `their place` and a hyphenated `read only`. The i18n test
pins the retired keys by name, each requirement-18 term as one english key with arabic
written, the retired words absent, and `account` meaning the turso account wherever an
organization string says it. The contexts carry dated paragraphs rather than rewrites.

Raised, not taken: 86 leaves still have no static reader across the whole application, most
of them the domain's status and label tables read by index (`common.status[...]`,
`common.errors[code]`) and a dozen genuinely dead ones outside this effort's groups
(`common.labels.*`, `contracts.payments.*`, `dashboard.title`), which are a sweep of their own;
`LinkFacts.invitation` and `InvitedFacts` are vestigial since ticket 15 and stay, since the
plan's interface table names them; `organization.dashboard.disconnect` and
`layout.signIn.disconnect` are two labels for one act on two surfaces; the `dashboard` group
name under `organization` is itself a retired word, kept because renaming a group moves every
reader for no reader's benefit.

### 13 · feat(organization): one Turso group holds one organization

**Constraints.**

- **Read [[efforts/826-the-organization-and-the-way-in-are-rethought/spec]], *One group holds
  one organization*.**
- **Only an `org-` name counts.** A Free or Developer account's one group holds whatever else
  the person has; that is not a refusal.
- **Nothing is created before the check**, so the refusal leaves the account as it was.
- **The one live test in `discovery.rs` stays ignored** and is not the evidence here.

**Notes.** Built by an implementer and landed on 2026-09-14. Departures: the refusal also clears the
remembered `turso_organization`, since a kept slug would build the next consent's paths out of
the account this one was over; `discovery::organization` answers `Option<ConsentedGroup>` whose
`databases` is `None` when the store answered and nothing was asked, apart from a group holding
nothing, and `organization_reconnect_authority` is untouched so a second machine's reconnect
succeeds; the walk detects the refusal by refetching the organization state and finding the
authority gone rather than by the error's prose, so any create that fails with the authority
gone returns the walk to connect with the sentence; the fourth statement sits second, after
what the group covers; `refusalAfterFailedCreate` carries `string | null`.

Raised, not taken: the prefix matches `org-chart` as well as `org-<id>`, which errs toward
refusing; the refusal offers no deletion of the database it found; `setup.rs` is 1140 lines;
the discovery module's header still frames the group filter as the token's alone.

### 14 · feat(organization): a member is signed out of every machine

**Constraints.**

- **Read [[efforts/826-the-organization-and-the-way-in-are-rethought/spec]], *A member is
  signed out of every machine*.**
- **[[rules/credentials]]**: the epoch is not a secret and the key never crosses; the entry
  is read and written by Rust alone.
- **A machine that ends its own other sessions stays signed in**; nothing here asks the
  person for their password.
- **No new act.** The gate is `resetPassword`, and the owner's row is only the owner's to end.

**Notes.** Built by an implementer and landed on 2026-09-14. Departures: `session::resume` answers
`Resumption::{Opened, SignedOutElsewhere}` rather than an error, since being signed out from
elsewhere is not a failure and the wall must tell it from one; `resume` pulls, and the pull in
`command::resume_remembered` was removed so there is one round trip; the member row's action
acts on the press with no confirm, matching the new link beside it, and the you section alone
confirms; `end_member_sessions` refuses the owner's row unconditionally, the owner reaching
their own row being caught first by the own-row refusal; `remote_sync_replicate` asks the
standing before the workspace replication, so a signed-out machine does not push under a
credential the organization moved past; `Replication::from` became `Replication::of(replicated,
standing)`; `AppState` carries `signed_out_elsewhere`, answered on
`OrganizationState.signedOutElsewhere` and cleared whenever a session exists;
`organizationAdmission` returns a third reason and `autosync.ts` gained `onSessionEnded`, wired
in the layout to `startup.standingChanged()`; the keyring entry's reader `read_entry` is
`pub(crate)` for the tests beside sign-in, accept and password change; six hand-built
`OrganizationState` and `replicate` fixtures took the new field.

Raised, not taken: `end_elsewhere` cannot rewrite an entry the credential store never took,
so such a machine stays in for the run and meets the wall at its next launch; a machine
offline when its sessions are ended stays in until it reconnects, which is the requirement's
"within one heartbeat of the push reaching it"; the two-store tests model a second machine
over the same replica file, a true two-machine test needing the live remote; a fourth standing
would be the moment to fold the booleans on `OrganizationState` into one union; nothing
invalidates the members list when a heartbeat ends the session, since the wall clears the
whole cache.

### 15 · feat(organization): the invitation link is confirmed by a code

**Constraints.**

- **Read [[efforts/826-the-organization-and-the-way-in-are-rethought/spec]], *The invitation
  link is confirmed by a code that is a key half*.**
- **The vault is built exactly as today**, under the generated password; only what wraps that
  password changes. `signer_of`, the certificates and the member signature do not move.
- **[[rules/credentials]]**: the code crosses once, typed, as the password does; the link
  secret crosses inside the opaque link string; neither is written under the data directory.
- **The expiry is the row's against the person's clock**; the barrier is the derivation, and
  no test may rely on the clock for the refusal a wrong code gets.

**Notes.** Built by an implementer and landed on 2026-09-14. Departures: `invitation_code` takes
`kdf_params` as a fourth argument so tests derive at the cheap fixture, `command.rs` passing
`INVITED_KDF`, which is `SHIPPING_KDF`; a lapsed code is `PreconditionFailed` and a wrong one
`Forbidden`, two kinds so the connect screen names the two refusals in the reader's own
language, keeping Rust's sentence as the detail beneath; Rust refuses only a blank code as
`InvalidInput` and any other length fails the AEAD, the router refusing anything but six
before a round trip; `store::write_invitation_code` is an unsigned `UPDATE` since both columns
sit outside the signature; `vault.rs` gained `seal_under_member_key`/`open_under_member_key`
under a domain of their own; the five test-only `secret_of` helpers became a shared
`invite::vault_password_of` opening the code seal the way a person does.

**A link alone no longer names the invited person.** Requirement 8 said opening a link names
the organization and the username, which meant `inspect` opening the invited vault with the
link's secret; requirement 23 makes that secret one half of what opens it, so `inspect` no
longer tries, `LinkFacts.invitation` is always `null` for an invitation link, and the connect
screen draws the username line only where there is one. Requirement 8 and criterion 8 were
amended on landing to say so, dated.

Raised, not taken: `invitation_code` does not refuse a consumed invitation, which the pending
row never offers; `InvitedFacts` and `LinkFacts.invitation` are vestigial and are ticket 12's
to delete; the countdown is a per-second interval in the one panel; `joinFailed` reads meaning
into two error kinds, and a third refusal on that step wants a discriminant on the Rust error.

### 16 · fix(organization): the session epoch survives a stale write and a narrowed session is refused

**Constraints.**

- **Read the two review reports first**, recorded finding by finding in the pull request's run
  log; each names its lines and its failure scenario.
- **The epoch stays outside the signature.** Signing it is the review's finding 3 and is the
  human's decision, not this ticket's; what this ticket makes true is that no write of this
  application's own lowers it.
- **[[rules/credentials]]**: nothing new crosses; `{ sent }` is a fact about a push.
- **[[rules/frontend]]**, *Data access*: the shared success and error handlers, never a
  `toast` call in a component.
- **No new act, no new column, no schema change.**

**Notes.** Built by an implementer and landed on 2026-09-15. Departures: `useGrantWorkspace` and
`useWithdrawGrant` are deleted, `useChangeAccess` having replaced their only caller; the you
section's assertions live in a new `organization/tests/sessions.test.ts` over the hooks, since
the area test renders `onEndOtherSessions` as a prop and cannot see them;
`platform/tests/testing.ts` needed no edit because its organization entries all refuse;
`organization_session_end_elsewhere` answers `SessionsEnded { sent }` rather than
`OrganizationState`, which the router discarded and the hook refetches; the heartbeat test reads
the wire against a scripted server and pins that the first request is the pull and the second
is not, rather than the push's private path.

Review round two (2026-09-15) found four things in this ticket's own work and they were fixed
here, after the second and last review round and so without a pass of their own: a machine
whose sessions had been ended could bump past its own revocation from the you section and file
its key under the new number, so the acting row is now read through one `session::acting_row`
that refuses a session behind its row before any act and before the bump, asserted in
`session.rs`; the epoch floor read the same replica the stale record came from, so the five
commands that write a member row whole (`member_rename`, `member_change_role`,
`member_remove`, `member_reset`, `invitation_revoke`) pull first, as the two session-ending
ones do; the gate read every member row and one tampered row would have stopped every act, so
`OrganizationStore::member` reads the acting row alone, verified on its own, asserted beside
the tampered-row test in `store.rs`; and `useChangeAccess` refreshes the list on a refusal part
way as on success, asserted in `sessions.test.ts`. What remains of the first: a machine offline
when the sessions were ended can still write a stale epoch back and push it later, which the
pull cannot help; the robust shape is the epoch in a row of its own merged by maximum, a data
model change for the human to weigh with the unsigned epoch.

Raised, not taken: the epoch stays unsigned (the review's finding 3, the human's call);
`change_role`'s widening check and `require_owner` still read `session.role` rather than the
row; `procedure.permitted(...)` on the TypeScript side still gates on the session snapshot, so
the screen and Rust can disagree for up to one heartbeat about what a narrowed member may
reach.

### 17 · feat(organization): the first create names its group

**Constraints.**

- **Why**: on 2026-09-15 a real first run into an empty group answered `HTTP 403:
  group-scoped tokens must specify a group in the request` from Turso's MCP `create_database`
  tool, which until then defaulted to the token's group. On an empty group nothing in the
  application can learn the group's name: the listing is empty, the token's claims carry
  `group_uuid` and not a name, and the MCP tool set has no group tool. The person knows it,
  because they picked it on Turso's own screen a moment earlier.
- **Read `discovery::create_first_database` as it stands** (commit `c6887d28`): it already reads
  a tool refusal, a record in the reply, and retries the listing. Add the argument; do not
  redo the rest.
- **[[rules/credentials]]**: the group's name is a fact, not a credential; it crosses as the
  organization's name does.
- **The connect step's statements do not change.** Requirement 13's four literals stay; the
  field lives on the name step.
- **No new act, no schema change.**

**Notes.** Built by an implementer and landed on 2026-09-15, the human waiting to retry the first run.
Departures: the instruction guard (create, empty, pick) is applied to the field's label and
description, not to the connect statements, which keep the narrower make-a-group guard since
the pinned literal "on a paid account, pick an empty group" is one of them; the mismatched
group's sentence is pinned in `setup.test.ts` against `setup.rs` rather than in the component
test, since the refusal keeps the consent and goes to the shared toast, and the component test
asserts that the step stays filled in so the group is correctable; `setup-walk.svelte.test.ts`
mocks `$app/forms`' `applyAction` so a real submit runs; `nameDescription` was corrected in
both locales to the four fields.

Raised, not taken: `join.rs`'s live test now fails at the create rather than later where
`TURSO_GROUP` is merely plausible; an invalid superforms SPA submit sets no `$errors` under
vitest, so the empty-group refusal is asserted on blur; `refusalAfterFailedCreate` carries two
consent-keeping refusals with no way to put the cursor back in the field at fault.

Superseded on the field the same day by ticket 18: the group is asked for only where Turso refuses every way of naming it; the rest of this ticket stands.

### 18 · fix(organization): the walk asks for the group only when turso needs it, and hands over at once

**Constraints.**

- **Why**: ticket 17 made the group a required field; the human found that a first run into
  a group holding anything never needed it (the listing names the group) and does not want a
  field for the one case, and Turso's default group and the token's own claim cover most of
  that case without asking. The field is the last resort, shown when it is the only way.
- **The three attempts happen only on an empty listing**, which is the one first run of a
  fresh account; a listing that names the group takes the Platform API path as before, and a
  typed group that differs from it is still refused by both names (ticket 17).
- **[[rules/credentials]]**: decoding the token's payload happens in Rust and only the
  `group_uuid` claim is read; nothing of the token crosses.
- **The walk's tests drive the surface, not the route**: put the decisions in
  `organization/setup.ts` where a `node:test` can reach them.
- **In `pnpm dev` the Vite dependency optimizer reloads the page on a first run**; that is
  not this ticket's, but the walk leaving an admitted machine is what makes such a reload
  harmless.

**Notes.** Built by an implementer and landed on 2026-09-15. Departures: criterion 3's guard forbids the
word `group` in every field the walk presents rather than in every statement, since
requirement 13 has the connect step say what the consent covers in the group chosen, so two
statements carry the word by design; the statements keep ticket 17's instruction guard, and
two named constants carry the reason; `standingChanged` restores the prior state where the
read of the standing throws, so a failed read is not stranded under a loading surface.

Raised, not taken: each attempt of the cascade opens its own MCP handshake; whether a refusal
is about the group is read off the substring `group` in Turso's free-text reason, the only
signal there is; Turso's last reason reaches the person through the shared toast and not
under the field; from a worktree of this path length the node gates need `ESBUILD_BINARY_PATH`
pointed at a short copy of `esbuild.exe`, a tooling fact of the worktree and not of the tree.

### 19 · fix(layout): the account menu holds settings and sign out

**Constraints.**

- **Why**: the human, on their first run of the finished build (2026-09-15): the menu should
  hold settings and the way in or out and nothing else.
- **The section itself does not move.** Only the menu's row goes.

**Notes.** Built by an implementer and landed on 2026-09-15. No departures; `account-signed-out.svelte`
already held sign in and settings and nothing else, and the removed row read only
`settings.section.you`, which the rail and the palette still read.

Raised, not taken: `account-signed-out.svelte` spells the settings address as a literal where
`account-menu.svelte` reads `THE_SETTINGS_AREA`; the signed-out control orders sign in before
settings while the signed-in menu orders settings before sign out.

### 20 · fix(layout): the sign-in wall is minimal, names the organization, and guides

**Constraints.**

- **Why**: the human, on their first run (2026-09-15): the wall did not read well, the link
  control showed on a machine already connected, the disconnect felt oddly placed, and
  signing out did not reach the wall. Their direction: minimal yet elegant, clear language,
  a design that guides and stays accessible, and a person who cannot sign in must still be
  able to take this machine out of the organization from the wall.
- **[[rules/interface]]**: the wall stays on `StandaloneSurface`; the packaged primitives
  (`Field`, `InputGroup`, `Button`, `Callout`, the collapsible or disclosure primitive the
  design package offers) and nothing bespoke; Refactoring UI's *de-emphasise secondary
  actions* and *labels are a last resort* are the two pages this leans on.
- **Nothing about sign-in itself changes**: the same fields, the same command, the same
  refusals, the same remembered session.
- **The disclosure is the only new state**; it starts closed on every render.

**Notes.** Built by an implementer and landed on 2026-09-15. Departures: `data-sign-in-organization`
sits on the card's body wrapper rather than on the heading, since the heading is
`StandaloneSurface`'s own `h1`, which takes a title string and spreads no rest props, and
widening the design package's API is not this ticket's; the test asserts the attribute and,
separately, that the heading reads the organization's name; the disclosed link row reuses
`useALink`; four locale keys retired rather than one (`organizationDescription`,
`organization`, `noOrganizationDescription` had no reader left); no chevron on the disclosure.

Raised, not taken: whether the disclosure reads as pressable without a chevron is the human's
to judge on screen; `StandaloneSurface` taking rest props would let the heading carry the
attribute.

### 21 · fix(organization): the first run learns its group's name on its own

**Constraints.**

- **Why**: the human wants the first run seamless; the consent screen already had them pick
  the group, so the application should know it. The name is not in the token (only
  `group_uuid`), not in an empty listing, and not in the MCP tool set as read on 2026-09-11;
  the two probes here are the two places it can be, and both are reads.
- **[[rules/credentials]]**: the token stays in Rust; nothing new crosses.
- **[[references/turso]], *Never run***: nothing here creates, deletes or mints beyond the
  one create the first run already makes; the two probes are `GET`s and `tools/list`.
- **No live test**; the scripted servers are the evidence, and the human's next run is the
  proof.

**Notes.** Built by an implementer and landed on 2026-09-15. Departures: `group_named` answers
`PlatformError`, the trait's own vocabulary, converted by `?` in `setup.rs`; a probe that errors
is treated as one that answered nothing, logged at warn, so a new read cannot fail a run that
ticket 18's path would have finished; one `organization.setup.groupNamed` diagnostic records
which way named the group (`mcp`, `platform`, `cascade`, `typed`) and never the name.

Raised, not taken: the empty-group first run opens three MCP conversations where one session
would do; `ScriptedServer`'s `platform_answering` deadlocks silently when called twice in a
test; a group record without a `uuid` is dropped and falls through to the cascade.

### 22 · fix(organization): the group is asked once, and said plainly

**Constraints.**

- **Why**: the human wanted a chooser; a group-scoped consent token may not list groups and,
  on an empty group, cannot even learn the organization's slug, so a chooser would be empty
  exactly when it is needed. The one-time typed name is the honest shape, and the connect
  step saying so beforehand is what keeps it from reading as a failure.
- **No Rust change.** Ticket 21's probes and ticket 18's cascade stand; this ticket is words
  and one detail line.
- **[[rules/interface]]** and the human's direction: minimal, clear language, guides.

**Notes.** Built by an implementer and landed on 2026-09-15. Departures: the implementer had the route
raise the create's error toast itself, since `MutationOptions.toast.error` could not decide
per error; the orchestrator folded the proper shape in before landing: `toast.error` may be a
decider over the error answering `true`, a sentence or `null` for a refusal said in place,
`useCreateOrganization` declares one that keeps the group refusal quiet, and the route raises
nothing, asserted in `design/tests/mutation.test.ts`; the connect step's word budget was split
rather than widened, the fifth sentence held against the Rust refusal it replaced;
`groupDetail` clears when a new consent begins.

Raised, not taken: `askGroup` never resets (harmless, Rust refuses a group that is not the
consented one); `groupRequired` left alone; the detail line is the tree's first `dir="auto"`.
