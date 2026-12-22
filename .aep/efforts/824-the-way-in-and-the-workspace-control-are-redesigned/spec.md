---
status: implemented
title: The way in, redesigned
---

# Outcome

**A person arrives, joins or founds an organization, opens a workspace, moves between the ones
they hold, and brings others in, and every screen on that path reads as one application.**

Every screen before sign-in can be left the way it was entered. A new owner's walk ends inside
their first workspace, not on a screen asking them to continue past nothing. An application
holds one organization, connected once by the owner's account or by the organization's link,
and the wall is a login page for it: username and password, against an account somebody made
for the person inside the application. The rail's
workspace control names the open workspace, lists the others the member holds, switches
between them, and opens invite and new workspace as the forms they are. Buttons carry their
verb and fields their subject, in one vocabulary from the wall to the dialogs. A machine that
already holds a consent is not asked for it again.

## Scope

- **Before sign-in**: `layout/component/startup-sign-in.svelte` (the wall);
  `organization/component/setup-walk.svelte` and `routes/organization/new/+page.svelte` (the
  first run); `organization/component/join-screen.svelte` and `routes/organization/join/`;
  `layout/component/startup-no-workspace.svelte` and `startup-change-password.svelte` with
  `organization/component/change-password-form.svelte`; `organization/setup.ts`, the walk's
  description.
- **In the shell**: `layout/component/workspace-menu.svelte`, `workspace-locked.svelte`, and
  `layout/startup.ts` where opening a workspace after sign-in lives.
- **In the application**: `organization/component/{invite-form,workspaces}.svelte` and
  `routes/organization/+page.svelte`, which holds both; `organization/query.ts` where a
  mutation moves.
- The English and Arabic strings all of the above read.
- `packages/design` is read, not changed: `block/standalone-surface.svelte`,
  `block/surface-action.svelte`, `block/form-surface.svelte`, `primitive/input-group`, and
  the sidebar and dropdown-menu primitives.
- `apps/desktop/tauri/src/organization/command.rs`, `workspace_open` only, and only if
  switching mid-session needs it (see Constraints). *Widened 2026-09-13 by requirements 17 to
  25:* the organization database's `member` and `invitation` rows and the machine's record of
  what it holds (`organization/{store,join,invite,setup,session,link,command}.rs`,
  `sync/` where the record is persisted), a sign-in by username, a connect without a vault, a
  disconnect, a rename, and the startup that forgets the old shape.
- **The way in, widened**: `organization/component/join-screen.svelte` becomes the connect
  screen; `layout/component/startup-sign-in.svelte` asks for username and password;
  `organization/component/{invite-form,members,invitations,identity}.svelte`,
  `layout/component/account-menu.svelte` and the rail's avatar read the username.

## Requirements

*Before sign-in*

1. **A back control in the surface's corner, on every step that has somewhere to go.** The
   walk's `connect` returns to the wall; `name` returns to `connect`; `workspace` has no back.
   *This said `workspace` returns to `name`. The correctness review of 2026-09-12 traced that
   path: `name` is the step that creates the organization on the Turso account and signs the
   owner in, so a return to it with the form still filled and a second press of create makes
   a second organization of the same name and leaves the first without a workspace. A step
   that already ran is not somewhere to go. Decided by the human on 2026-09-13: the third step
   keeps an empty corner, as the no-workspace surface it twins does.* The connect screen's
   `paste` and `unreadable` return to the wall; `inspecting` and `unreachable` return to
   `paste`. The corner control is the one way back: the outline "back" button and the "paste
   another link" links go. *This said the join screen's `password`, `restore` and `refused`
   returned to `paste`; those steps are gone with requirement 18.*
2. **Back is available while a consent is pending.** Leaving the walk with the browser still
   open abandons the poll and nothing else; a consent creates nothing on the account.
3. **The walk is connect, name, workspace, and ends inside the workspace.** The third step
   names the first workspace; creating it signs the owner in to it and the application opens
   on it, by the path a sign-in takes past the wall. The `done` step and its link go; the
   organization's link is on the organization page, where it already is. *Chosen 2026-09-12
   over keeping the three-step walk and the no-workspace surface behind it.* The `name` step
   asks for the organization's name, the owner's username and their password (requirement
   21); *added 2026-09-13*.
4. **The walk says its position**, as a quiet muted line reading "step n of 3" under the
   title on every step. No bar and no dots. *Chosen 2026-09-12.*
5. **The connect step's three facts are a list with a glyph for each bullet**, in this order:
   the empty group to prepare, with the open-dashboard action on that item; where an account
   comes from where there is none; where the organization will live and what that costs.
   The same facts, shorter sentences, in both locales.
6. **Returning to the walk finds what the machine already holds.** A first run opened on a
   machine that holds Turso authority shows `connect` as granted, with continue and
   disconnect offered, rather than asking again.
7. **The wall is the login page of the one organization this machine holds.** It names the
   organization as a line of text, asks for a username and a password, and unlocks; no
   select, no rows, no role, since the role is a fact of the account and not of the machine.
   The wall's title and description are unchanged; its unlock and fields carry the glyphs
   requirements 14 and 15 give every screen in scope. *This said the select stays; before
   that, several organizations read as selectable rows carrying name and role, chosen
   2026-09-12, built as ticket 04 and seen on screen, and withdrawn by the human on
   2026-09-13 because the rows made the wall a choice between organizations rather than a
   login page. The same day they gave the picture requirements 17 to 25 write down, and under
   it a machine holds one organization, so there is nothing to choose between at the wall.*
8. **The no-workspace surface remains for a member whose organization has no workspace yet**,
   restyled to the vocabulary below. For an owner it still offers the create, because an
   owner restored on a second machine may arrive there too.

*In the shell*

9. **The rail's workspace control is a switcher.** Its menu lists the workspaces the signed-in
   member holds a grant on, marks the open one, and picking another opens it: the
   application redraws from the chosen workspace, and that choice is the one startup reopens
   next launch. A member holding one workspace sees the one row, marked. *Chosen 2026-09-12.*
10. **Invite and new workspace are live in the menu.** Each row opens its form for a person
    the row's permission admits, `inviteMember` for one and the owner's role with Turso
    authority for the other, and for anybody else is drawn as refused with a sentence saying
    whose act it is, never as a padlock. The signed-out row (`workspace-locked.svelte`)
    is unchanged. *Chosen 2026-09-12 over a switcher alone.*
11. **The open workspace is named in the rail after a switch**, with its member count, the
    same row as before, redrawn rather than replaced.

*In the application*

12. **Invite and new workspace take the shared form surface.** Each is one `FormSurface`
    opened from the rail's menu and from the organization page alike; the page's two
    sections hold the lists and a control that opens the same dialog, not an inline form.
    The invite dialog still shows what it made, until dismissed, and still says it cannot
    send them: the organization's link, the username and the generated password, each with
    its copy control (requirement 22). *Chosen 2026-09-12 over inline forms restyled; the
    three copies said the link and the password until 2026-09-13.*
13. **The new-workspace dialog and the walk's third step are the same form**, one definition
    (the schema and the fields) drawn on two surfaces, so a name limit or a refusal reads the
    same in both places. *One Svelte component is not possible: the form surface owns its
    `<form>` and the walk sits on the standalone surface; `plan.md` says what is shared.*

*Everywhere in scope*

14. **Primary buttons carry their verb's glyph**: connect, create, unlock, continue, copy,
    change, invite, and switch where a row acts. Arrows mirror in RTL, as `back-control`
    already does. *Accepted 2026-09-13, on the review's finding: the rail's workspace rows are
    radio items, not buttons, and the marker the primitive draws on the open one is what a row
    carries; an unselected row carries nothing.*
15. **Fields carry a leading glyph** through `input-group`: organization, workspace,
    password, link, and username (*email and display name until 2026-09-13*). The glyph is muted, never as dark as the label, so it
    does not outweigh the text beside it (*Balance weight and contrast*, Refactoring UI p.56).
16. **Both locales, and the tests that hold the shape.** The component tests that render
    these screens assert the back control's presence and destination per step, the position
    line, the wall's organization line and two fields, the switcher's rows and marker, the
    two dialogs opening from both places, and the field glyphs. The walk description in
    `organization/setup.ts` names the third step and its one field.

*One organization* (*added 2026-09-13, from the human's picture of the way in; every choice
below was theirs, made the same day*)

17. **An application holds one organization, or none.** The machine's record names at most
    one; connecting is offered only when none is held. A machine that holds the shape built
    before this requirement, a record of several, or an organization database whose members
    carry an email and no username, forgets all of it at startup: every replica deleted, the
    record emptied, the Turso authority cleared, and the application opens on the screen a
    machine with nothing shows. *Decided 2026-09-13: nothing is published, so there is no
    migration and no one-time screen.*
18. **Two ways to connect, on the screen a machine with nothing shows**: set up an
    organization on the owner's own Turso account (the walk), or connect by the
    organization's link. Connecting by link records the organization on this machine, its
    id, name, remote and verifying key, opens no vault, and lands on the wall. The link
    screen keeps `paste`, `inspecting`, `unreadable` and `unreachable`, and loses `password`,
    `restore` and `refused`: a link carries no invitation half any more, and a person is
    admitted at the wall, not at the link. *This retires 819's join and restore as ways
    through the wall.* The screen itself is a word of title, a friendly line saying what the
    two are for, and the two ways as controls carrying their verb's glyph and three words at
    most, create organization and connect with link, and nothing else; the
    locked wall offers neither, since a machine holds one organization, and its foot carries
    disconnect alone. *Chosen by the human on 2026-09-13 on seeing the first screen: simpler,
    with icons, and settled over three looks at it.*
19. **Signing in is username and password against the held organization.** The account is
    found by trying the password against each vault and checking the username on the row that
    opens, as 819's restore did by email; a pair that opens nothing is refused with the one
    sentence, and nothing says whether the username exists. A first sign-in on a handed
    password consumes the account's pending state and still forces the password change.
    Signing out returns to the wall with the organization still held. An owner on a second
    machine signs in like anybody and reconnects the authority from the organization page,
    as today.
20. **Disconnect forgets the organization on this machine.** Offered on the wall while signed
    out and on the organization page while signed in, which signs out first; it deletes the
    organization replica and every workspace replica on this machine, empties the record, and
    clears the Turso authority from the keyring. The organization and its workspaces on Turso
    are untouched, and the person can connect again by the link. It asks once before it runs.
21. **An account is a username and a password.** `username` replaces `email` and
    `display_name` on the member row, sealed as they were. A username is three to thirty-two
    characters of letters, digits, `.`, `_` and `-`, compared without case, and unique within
    the organization; the owner sets their own on the walk's `name` step and every other on
    invite. The members list, the pending list, the rail's account control and the avatar read
    it.
22. **Making an account is what invite is.** The dialog asks for a username, a role and the
    workspaces; what it shows afterwards is the organization's link, the username and the
    generated password, each with a copy control, and the sentence that it cannot send them.
    The pending row keeps 819's expiry, reissue and revoke until the first sign-in.
23. **The owner or an administrator can rename an account** from its row in the members list:
    one field under requirement 21's rules, refused for a username already taken, the row
    re-signed by the actor; a member cannot rename themselves.
24. **The avatar is two letters of the username**, upper-cased, in the rail's account control
    and on the members list rows, drawn with the design package's avatar primitive where one
    exists and as the same lettered disc otherwise.
25. **The organization page names what it is for**: its link section says that the link plus a
    username and password is how a person gets in, and the invitations section is titled as
    pending accounts.

# Context

**Effort 819 changed what a person is signing in to, and the screens that take them there,
and the control that names where they are, were built to the old shape or not at all.**

The first real launch of the organization screens on 2026-09-12 found four things, and reading
the shell found a fifth.

**The screens before sign-in send a person forward and never back.** The wall offers two ways
through it, setting up an organization and opening an invitation, and both land on a screen
with no way to return. The setup walk's `connect` step has no back; only its `name` step has
one, as an outline button in the action row. The join screen's `paste` step has none, and its
later steps offer "paste another link", which is a back that does not say so. The surface
these screens share, `StandaloneSurface`, already carries a `corner` slot documented as "the
way past this screen", and three startup screens use it; the walk and the join screen were
built without it.

**Onboarding ends twice.** The walk runs connect, name, done; `done` shows the join link and
a "continue"; continuing lands the owner on the no-workspace surface, which asks them to name
a workspace and continue again. Two screens in a row ask the same person to press on past
nothing, and the link shown at `done` is also on the organization page, where it stays. The
connect step itself is three paragraphs, about a hundred and thirty words, with the one
instruction that must come first, an empty group in Turso's dashboard, buried in the opening
clause and the action that helps with it at the foot of the screen. No step says how many
there are.

**The wall lists organizations in a select.** A machine that has joined several shows them as
a dropdown above the password field; the name and role of each are read only once the list is
open, and the one thing a person is choosing between is hidden behind a control. *Withdrawn by
the human on 2026-09-13, seen on screen as rows: choosing an organization does not belong on
the wall at all. In their picture of the way in, an organization is connected once, one is
signed in to at a time, and the wall is a login page, username and password; the choice
between organizations a machine holds is a page before it. That is a later effort's, and until
it exists the select stays as it is.*

**The icons do not agree with each other.** "open turso dashboard" carries a glyph and
"connect turso account", the primary, does not; "unlock" carries one, "create organization"
and "continue" do not; no field on any of these screens carries one, though the design package
holds an `input-group` primitive built for that and imported by nothing in the desktop.

**The rail's workspace control still describes the world before 819.** `workspace-menu.svelte`
says in its own comment that an account owns exactly one workspace and that a list would be a
switcher that cannot switch. An organization now holds several, a member holds grants on some
of them, startup reopens the last one or the first, and `workspace_open` is a command the
shell already calls. Nothing on screen lets a person choose. The menu's two actions, invite and
new workspace, are inert rows with a padlock, and the sentence under the padlock says they are
locked. They are not locked; the organization page does both.

**Invite and new workspace are inline forms on the organization page.** Every other form that
writes here, complex, unit, contract, payment, tenant, rename, takes the shared `FormSurface`
([[rules/interface]], *Form surface*). These two sit inside `Field.Set`s between lists, so the
page holds a form a person may never use in the middle of what they came to read, and the two
places that should open them, the rail's menu rows, have nothing to open.

**And the way in is not the one the owner pictures.** Effort 819 built a machine that joins
several organizations and chooses between them at the wall, an invitation that is a link
carrying its own half of a secret, and a sign-in that knows which member this machine is and
asks only for a password. Seen on screen on 2026-09-13 the human gave the order the way in
should take: an application connects to one organization, by the owner's Turso account or by
the organization's link, and goes straight to a login page; the login page is username and
password, against an account the owner or an administrator made inside the application; to
reach another organization a person disconnects and connects to the other. The rows of
requirement 7 were the first casualty of that picture; the rest of it is requirements 17 to
25.

**And a way back exposes a gap that was hidden.** The first run's route opens at `connect`
with the consent `idle` every time and never reads whether the machine already holds Turso
authority. Nothing leads back to it today, so it costs nothing. Once back exists, a person who
connects, returns to the wall, and sets up again is asked for a consent the machine has.

*Raised by the human on 2026-09-12: "the setup of org form is not good enough", "there's no
back button when an option is chosen", "usage of icons in the forms is not enough", and then
"rethink and redesign the onboarding process ui and login and workspace ui control and the
invite and new workspace in the app after the changes". Seven choices were settled in the same
conversation and are recorded under Requirements.*

## Assumptions

- The corner control's tooltip renders on every screen in scope because each is drawn inside
  `TooltipProvider` and `DesignProvider`; `startup-unreadable.svelte` is the one screen
  outside both and is not in scope.
- "paste another link" and a corner back have the same destination on every join step, so
  removing the link loses nothing.
- The organization's own link, minted by `organization_own_link`, carries everything a
  connect needs (id, name, remote, verifying key, read-only credential) and nothing
  invitation-shaped, so requirement 18 changes what a link is read for, not what it carries.
- `member.vault` opens with the handed password exactly as with a chosen one, so requirement
  19's first sign-in is 819's join with the invitation half no longer needed to find the row.
- The design package holds an avatar primitive or the rail already draws a lettered disc;
  the plan reads which.
- `workspace_open` can be called while another workspace's database is open, since startup
  reopens the last workspace over the one recorded from the previous run. If
  `bootstrap::open_database` turns out to leak the previous replica, the Rust change is a
  finding for the plan, and the constraint above admits it.
- A member holds a grant on every workspace in `session.workspaces`, so the switcher's list
  is that array and no second read is needed.

# Constraints

- **[[rules/interface]], *Application surfaces*: every screen before sign-in stays on
  `StandaloneSurface`**, tone `neutral`. *Why: they present the application's own state; a
  toned card here would say the application stopped.*
- **[[rules/interface]], *Form surface*: the two dialogs declare a weight and present two
  ways in CSS.** Invite is heavy (four fields and a result panel); new workspace is light.
  *Why: the rule exists because swapping components across the breakpoint loses typed
  values, and an invite form is exactly the one a person has half-filled.*
- **[[rules/interface]], *Validation errors*: a field glyph is not the error glyph.** The
  leading addon is the field's subject; the error still marks the label line. *Why: two
  glyphs with two meanings on one field is one too many, and the error's has a rule.*
- **The design package is read and not changed.** *Why: `input-group`, `surface-action`, the
  `corner` slot, `form-surface` and the sidebar primitives already do what these screens
  need, and a change to a shared block for one consumer is how blocks grow slots nobody
  argued for; `standalone-surface.svelte` records one such slot coming and going in a day.*
  **One exception, decided 2026-09-12 on the first screen drawn:** `primitive/input-group`
  still carried the registry's stock geometry (h-9, rounded-md, bordered, shadowed) while the
  owned `primitive/input` is h-8, rounded-2xl and borderless, so every field this effort draws
  through it matched nothing beside it. The group takes the input's geometry, in the package,
  because the alternative was the same class string repeated on every field here and on every
  field after. No slot, no prop, no new behaviour: the primitive draws what the input draws.
- **The Rust side is untouched unless switching mid-session needs it.** `workspace_open`
  records the workspace and opens its database; whether it releases the replica it replaces
  is a question `/plan` answers by reading `bootstrap::open_database`, and only a found
  defect there reaches Rust. *Why: the credential path is [[rules/credentials]]'s, and this
  effort is about screens.* *Widened 2026-09-13:* requirements 17 to 25 reach Rust, and
  every one of them keeps [[rules/credentials]]: the password and the keys never cross the
  boundary, a sign-in hands facts back, a refusal is one sentence.
- **No plaintext identifier on a member row.** The username is sealed under the content key
  like the email it replaces, so a sign-in cannot narrow the rows before a vault opens and
  costs one Argon2id derivation per member for a wrong password, as 819's restore did. *Why:
  the read-only credential in the link reads every row, and a plaintext or keyed username
  would tell a link holder who is in the organization.* A plan that finds this cost too high
  for the organizations expected returns here rather than indexing.
- **Disconnect is the only way to reach another organization**, and it asks once. *Why: a
  machine that could hold two would need a chooser again, which is the thing withdrawn.*
- **Switching is the sign-in path past the wall, not a page reload.** The shell reopens the
  workspace by the same stages a sign-in runs (open, changes, records) and invalidates every
  query, so nothing drawn from the previous workspace survives. *Why: [[rules/data]] on
  cached queries; a list from workspace A drawn under workspace B's name is the failure that
  reads as data loss.*
- **The walk's third step and the dialog are one component** (requirement 13). *Why: two
  forms for one act is how the limit changes in one and not the other.*
- **The wall's shape is the human's, settled on screen on 2026-08-20** (see the comment in
  `startup-sign-in.svelte`): one word of title, a line, air, the way in. Nothing on the wall
  moves but the glyphs. *This said the picker rows are drawn inside that shape; they were,
  and on screen they were still a second thing on the wall. Withdrawn with requirement 7.*
- **Every glyph comes from the two libraries already in use**, Lucide for the design
  package and its consumers, Tabler where the shell already uses it. *Why: a third set is a
  third stroke weight.*
- **The visual reference is cited where it decides something.** *Supercharge the defaults*
  (p.220) for icons as bullets; *Balance weight and contrast* (p.56) for the muted field
  glyph; *Semantics are secondary* (p.60) where a button's rank is in question. *Why:
  [[rules/interface]], *The visual reference*.*
- **Looks are settled on screen, on real data.** Where a shape is in question, the switcher's
  rows, the connect list, it is prototyped in the running application against the human's
  own organization and judged there, never on a mock. *Why: the wall's own history is one
  slot added and removed in a day after being looked at, and the picker rows went the same
  way on 2026-09-13.*
- **A changeset rides with the change.** *Why: every one of these screens is one a person
  sees, and [[rules/version-control]] requires the entry for a user-visible change.*

# Checks

## What the spec asked for

1. On each named step, one control with the accessible name for back sits in the card's
   corner and pressing it lands where requirement 1 says, and the walk's `workspace` step
   renders none; `grep` finds no outline "back"
   button in `setup-walk.svelte` and no "paste another link" in `join-screen.svelte`.
   Asserted per step in the component tests.
2. With a consent pending, the corner control is enabled, pressing it reaches the wall, and
   the account shows nothing created. Verified once on a real consent; no test reaches the
   account.
3. `SETUP_STEPS` is `connect`, `name`, `workspace`; the `name` step presents `name`,
   `username` and `password`; creating the workspace on the third step lands the owner in the
   application with that workspace open and the rail naming it; no `done` step renders.
   Asserted in the walk's tests and once on a real first run.
4. Each walk step renders the position line with its own number and the total, muted, in
   both locales.
5. The connect step renders three list items each with a glyph, the dashboard action inside
   the first, no paragraph outside the list, and the three together are shorter in English
   than the paragraphs they replace.
6. With `holdsTursoAuthority` true, the walk's `connect` renders the granted state on first
   render and the consent is not begun. Asserted with the prop set.
7. With one held organization, the wall renders its name as text, a username input and a
   password input and nothing else that takes input, no `select` and no `[role=radio]`;
   submitting calls the sign-in with the username and the password; the unlock button
   carries a glyph and both fields a muted leading one. Asserted in
   `startup-sign-in.svelte.test.ts`. *This said the select naming the first of two; before
   that, two selectable rows; amended with requirement 7 on 2026-09-13, twice.*
8. The no-workspace surface renders a leading glyph on its field and a verb glyph on its
   create for the owner, and the owner-only sentence for others, as today.
9. The workspace menu lists every workspace in `session.workspaces`, marks the one whose id
   is the open workspace's, and selecting another calls the open path with that id; after it
   resolves the rail names the new workspace and `remote-sync.json` records it as current.
   Asserted in a component test on the rows and marker, and once on a real organization with
   two workspaces.
10. The invite row is enabled when the session permits `inviteMember` and opens the invite
    dialog; the new-workspace row is enabled for an owner holding authority and opens the
    workspace dialog; each is otherwise drawn refused with its sentence and no padlock glyph.
    `grep` finds no `LockIcon` in `workspace-menu.svelte`.
11. After a switch, `workspace-menu.svelte` is the same component instance with new props;
    no second row is mounted. Asserted by the menu's own test rerendering with a new open id.
12. `invite-form.svelte` and the workspace form render inside `FormSurface`; the organization
    page renders no `<form>` of its own (`grep -c "<form" routes/organization/+page.svelte` is
    zero, since routes are not rendered under vitest here); both dialogs open from the page and
    from the menu, asserted in the invite form's test and the menu test. The invite result
    renders three copy controls, for the link, the username and the password.
13. One workspace form component is imported by the walk and by the dialog; a name over the
    limit is refused with the same message in both.
14. Each primary button named in requirement 14 renders an `svg` before its label; the
    continue arrow carries the RTL mirror class.
15. Each field named in requirement 15 renders inside an `input-group` with a leading addon
    holding an `svg`; the addon carries the muted foreground colour.
16. `pnpm check`, `pnpm lint`, `pnpm test` and `cargo test` pass; the Arabic strings are
    written, not copied from English.
17. The machine's record holds at most one organization, and `organization_state_get`
    answers with one or none; a record of the old shape, or a database whose `member` table
    has no `username` column, is forgotten at startup with every replica file gone from the
    data directory. Asserted in Rust with a record of two and with a database of the old
    schema; verified once on the human's machine, which holds two today.
18. From the screen a machine with nothing shows, pasting the organization's link lands on the
    wall naming that organization with no vault opened and no member recorded; the link
    screen's `password`, `restore` and `refused` steps no longer exist (`grep` in
    `join-screen.svelte` and in `organization/join.rs`). Asserted in the component test and
    in Rust against a store with one member.
19. In Rust, a username and password that match a member open a session; the wrong password,
    an unknown username, and a known username with another member's password are each refused
    with the same sentence; a first sign-in on a handed password marks the invitation consumed
    and the session as needing a password change. Sign-out leaves the record naming the
    organization. Asserted in `join.rs` tests.
20. Disconnect on the wall and on the organization page each ask once, then leave no
    `org-*.db*` or `ws-*.db*` under the data directory, an empty record, no authority in the
    keyring, and the screen a machine with nothing shows. Asserted in Rust on a temporary data
    directory; verified once by hand.
21. `member` carries `username_sealed` and no `email_sealed` or `display_name_sealed`;
    `member_invite` and `organization_create` refuse a username under three or over
    thirty-two characters, one with a character outside the set, and one already taken in any
    case; the walk's `name` step and the invite dialog refuse the same with the same sentence.
    Asserted in Rust and in the two forms' tests.
22. The invite dialog presents `username`, `role` and workspaces and no email or display name;
    its result renders the organization's link, the username and the password with a copy
    control each. Asserted in `invite-form.svelte.test.ts`.
23. A rename by the owner or an administrator re-signs the row and the members list shows the
    new username; a rename to a taken username is refused; a member's session refuses the
    command. Asserted in Rust, and the dialog in a component test.
24. The rail's account control and each members row render the first two characters of the
    username upper-cased inside the avatar. Asserted in the sidebar's and the members list's
    tests.
25. The link section's sentence and the pending accounts title read as requirement 25 says,
    in both locales.

## What proved it, ticket by ticket

### 01 · refactor(organization): the workspace form is one definition

Naming a workspace is one schema and one fields component, and the three places that draw it
(the no-workspace surface today, the walk's third step and the dialog later) read the same limit
and refuse with the same message. The no-workspace surface is the first consumer and takes the
field glyph and the verb glyph with it.

Traces requirement 8, requirement 13 and requirement 15 of [[efforts/824-the-way-in-and-the-workspace-control-are-redesigned/spec]], and its criterion 8, criterion 13
and criterion 15.

- [x] `organization/workspace-form.ts` exports the schema factory over `WORKSPACE_NAME_LIMIT` with
      the locale's messages, and `organization/component/workspace-fields.svelte` renders the one
      name field inside `input-group` with a muted leading glyph and `FieldError`, taking a
      `superform`. *Verified: `workspaceFormSchema(translations)` in `workspace-form.ts` imports
      `WORKSPACE_NAME_LIMIT` from `$lib/workspace/workspace` (where the limit lives; the ticket
      placed it in the organization module) and builds `{ name }` with `workspace.nameRequired`
      and `workspace.nameTooLong`; `workspace-fields.svelte` takes `superform: SuperForm<WorkspaceForm>`
      and renders `InputGroup.Root > Addon(svg) + Input` then `FieldError`; `pnpm check` in
      `apps/desktop` printed `0 ERRORS`.*
- [x] `layout/component/startup-no-workspace.svelte` renders the shared fields for the owner and
      a verb glyph on its create; the owner-only sentence for everybody else is unchanged. Its
      cases in `startup-sign-in.svelte.test.ts` assert the addon's `svg` and the button's `svg`.
      *Verified: `npx vitest run src/lib/layout/tests/startup-sign-in.svelte.test.ts` printed
      `Tests 10 passed (10)` on the stack's tip; the owner case asserts
      `[data-slot=input-group-addon] svg`, the addon's `text-muted-foreground`, the group holding
      `input[name=name]` and the create button's `svg`; the Arabic non-owner case asserts no input
      and the `ownerOnly` sentence.*
- [x] A test in `organization/tests/setup.test.ts` imports the factory and pins the over-limit
      message, so the two later consumers have one thing to equal. *Verified: `node --import tsx
      --test --experimental-test-module-mocks src/lib/organization/tests/setup.test.ts` printed
      `tests 7, pass 7, fail 0`; the new case builds the schema with `i18nObject('en')` and `ar`
      and asserts the over-limit and required messages and the trimmed bound.*
- [x] `pnpm check`, `pnpm lint` and `pnpm test` pass. *Verified on the stack's tip on 2026-09-12:
      `pnpm check` in `apps/desktop` printed `9268 FILES 0 ERRORS 0 WARNINGS` and in
      `packages/design` `2807 FILES 0 ERRORS 0 WARNINGS`, `npx prettier --check .` printed `All
      matched files use Prettier code style!`, `npx eslint .` exited 0, `npx turbo run test --force`
      printed `Tasks: 4 successful, 4 total` (desktop node:test 899 pass, vitest 57 passed). The
      root `pnpm check` wrapper cannot start in this worktree (pnpm 12.4.1 task-state path over
      Windows' limit with long paths off), so its pieces were run one by one.*

### 02 · feat(organization): the walk ends inside the first workspace

The first run is connect, name, workspace. Each step says where it is and can be left by a control
in the card's corner; the connect step is three glyphed facts with the dashboard action on the
first; a machine that already holds Turso authority finds connect granted; and creating the
workspace on the third step lands the owner in the application with it open. The done step and
its link are gone; the link is on the organization page.

Traces requirement 1, requirement 2, requirement 3, requirement 4, requirement 5, requirement 6,
requirement 14 and requirement 15 of [[efforts/824-the-way-in-and-the-workspace-control-are-redesigned/spec]], and its criterion 1, criterion 2, criterion 3,
criterion 4, criterion 5 and criterion 6.

- [x] `SETUP_STEPS` is `connect`, `name`, `workspace`; `SetupField` gains `workspace`;
      `setup.test.ts` holds `fieldsPresented` to `name`, `password`, `workspace` and the
      vocabulary guard still finds no slug, group, token or url. The test that said the link is the
      last step is rewritten to say the workspace is.
      *Verified: `node --import tsx --test src/lib/organization/tests/setup.test.ts` in
      `apps/desktop` printed `tests 8, pass 8, fail 0`, among them `the only fields the walk
      presents are the name, a password and the workspace`, `nothing in the walk asks for a slug, a
      group, a token or a URL` and `the walk is three steps, and the workspace is the last`.*
- [x] On `connect` and `name`, exactly one `getByRole('button', { name: back })` renders in the
      surface's corner and its click calls `onBack`, and on `workspace` none renders; the outline
      back button is gone (`grep` in the gate). The route's `onBack` goes to `THE_WAY_IN` from
      `connect` and to the previous step otherwise, and stops at `workspace`. *This said the third
      step carried a back to `name`; the correctness review traced that to a second organization,
      and the human decided on 2026-09-13 that the third step has none (spec requirement 1).*
      *Verified: `npx vitest run src/lib/organization/tests/setup-walk.svelte.test.ts` printed
      `Tests 14 passed (14)`; the per-step case loops the two steps before `workspace`, asserts one
      `getByRole('button', { name: back })` outside `[data-setup-step]`, the arrow's
      `rtl:rotate-180`, and `onBack` called once; `grep -n 'variant="outline"' setup-walk.svelte`
      printed nothing; `back()` in `routes/organization/new/+page.svelte` is `goto(THE_WAY_IN)` on
      `connect` and the previous step otherwise (routes are not rendered under vitest here).*
- [ ] With a consent pending, back is enabled and pressing it reaches the wall; verified once on
      the human's account with the browser consent left open, and recorded under Notes.
- [x] Every step renders the position line "step n of 3", muted, in both locales.
      *Verified: the same run's case compares each step's `[data-setup-position]` text to
      `i18nObject(locale).organization.setup.position({ step, total: 3 })` for `en` and `ar` and
      asserts `text-muted-foreground`.*
- [x] The connect step renders three `li` each with an `svg`, the dashboard link inside the
      first, and no `p` outside the list; the three English items together are shorter than the
      three paragraphs they replace, pinned as a literal in `setup.test.ts`.
      *Verified: the same run: three `li` each holding an `svg`, the dashboard link inside the
      first, `body.querySelectorAll('p')` empty; `setup.test.ts` pins the three old paragraphs as a
      literal and counts 76 words against 108.*
- [x] With `holdsTursoAuthority: true` the connect step renders granted on first render with
      continue and disconnect, and `onConnect` is never called. The route passes
      `stateQuery.data?.holdsTursoAuthority`.
      *Verified: the same run with `holdsTursoAuthority: true`: the granted callout, continue and
      disconnect present, no connect button, `onConnect` never called; the route passes
      `stateQuery.data?.holdsTursoAuthority ?? false`.*
- [x] The third step renders the shared workspace fields; on create, the route calls the workspace
      mutation, then `goto(THE_WAY_IN)` and `startup.standingChanged()` in the order the old
      done step's `next()` used; `startup.test.ts` holds that `standingChanged` after a create
      opens the one workspace and reaches `ready`. Verified once by hand for the whole first run.
      *Verified: the same run: the third step renders `input[name=name]` inside the group with the
      create button, and no `[data-join-link]`; the route's `createFirstWorkspace` awaits the
      mutation, then `goto(THE_WAY_IN)`, then `startup.standingChanged()`; `node --import tsx --test
      --experimental-test-module-mocks src/lib/layout/tests/startup.test.ts` printed `tests 31, pass
      31, fail 0`, the new case seeing `loading`, then `ready` with `workspacesOpened ['first']` and
      the stages `workspace, changes, records`. The whole first run by hand is still open below.*
- [x] Primary buttons on the walk carry their verb glyph (connect, continue with the RTL mirror
      class, create); the name and password fields carry muted leading glyphs.
      *Verified: the same run: `svg` inside the connect, continue and both create buttons, the
      continue arrow's class containing `rtl:rotate-180`, and `[data-slot=input-group-addon] svg`
      before the name, password and workspace inputs with the addon carrying
      `text-muted-foreground`.*
- [x] `setup.doneTitle`, `setup.doneDescription`, `setup.linkLabel` and `setup.notYetSent` are
      removed from both locales; `setup.copyLink` and `setup.linkCopied` stay.
      *Verified: `grep -n 'doneTitle\|doneDescription\|notYetSent'
      apps/desktop/src/lib/i18n/{en,ar}/index.ts` printed nothing and `copyLink`, `linkCopied`
      remain; `setup.linkLabel` is kept, because `invite-form.svelte` reads it (since #820) and
      dropping a string its reader still needs would break the invite panel; ticket 07 renames or
      drops it with that reader.*
- [x] `pnpm check`, `pnpm lint` and `pnpm test` pass; the Arabic strings are written, not copied.
      *Verified: on the stack's tip on 2026-09-12: `pnpm check` in `apps/desktop` printed `9277
      FILES 0 ERRORS 0 WARNINGS` and in `packages/design` `2807 FILES 0 ERRORS 0 WARNINGS`, `npx
      prettier --check .` printed `All matched files use Prettier code style!`, `npx eslint .`
      exited 0, `npx turbo run test --force` printed `Tasks: 4 successful, 4 total` (desktop
      node:test 901 pass, vitest 78 passed). The Arabic strings were written against the
      neighbouring strings' tone (`الخطوة {step} من {total}` with Arabic-Indic digits through the
      number formatter). The root `pnpm check` wrapper cannot start in this worktree (pnpm 12.4.1
      task-state path over Windows' limit), so its pieces were run one by one.*

### 03 · feat(organization): the join screen turns back

Every step of the join screen can be left by a control in the card's corner: the paste and
unreadable steps return to the wall, every later step returns to paste. The "paste another link"
links are gone, and the screen's buttons and fields carry the vocabulary.

Traces requirement 1, requirement 14 and requirement 15 of [[efforts/824-the-way-in-and-the-workspace-control-are-redesigned/spec]], and its criterion 1.

- [x] On `paste`, `unreadable`, `inspecting`, `password`, `restore` and `refused`, exactly one
      `getByRole('button', { name: back })` renders in the corner and its click calls `onBack`;
      `onPasteAnother` no longer exists and `grep` finds no "paste another" in the component.
      *Verified: `npx vitest run src/lib/organization/tests/join-screen.svelte.test.ts` printed
      `Tests 12 passed (12)`; the per-step case walks all seven kinds (`unreachable` too, which
      also carried the link), asserts one `getAllByRole('button', { name: back })` outside
      `[data-join-step]`, the arrow's `rtl:rotate-180`, and `onBack` called once; `grep -i -c "paste
      another" join-screen.svelte` printed `0`; `grep -rn "pasteAnother\|onPasteAnother"
      apps/desktop/src` printed nothing.*
- [x] The route's `onBack` goes to `THE_WAY_IN` from `paste` and `unreadable`, and to `paste`
      from every other step, keeping what `onPasteAnother` did there. *Verified by reading
      `routes/organization/join/+page.svelte`: `onBack` is `goto(THE_WAY_IN)` on `paste` and
      `unreadable`, else `refusal = null; step = paste`, the two lines `onPasteAnother` ran; routes
      are not rendered under vitest here.*
- [x] The unlock and restore buttons carry their verb glyph; the link, email and password fields
      carry muted leading glyphs through `input-group`. *Verified: the same run's glyph cases
      assert `svg` inside the unlock (`LockOpenIcon`) and restore (`RotateCcwIcon`) buttons, and
      for the link, email and both password inputs that `previousElementSibling` is
      `[data-slot=input-group-addon]`, holds an `svg`, and carries `text-muted-foreground`.*
- [x] `join.pasteAnother` is removed and `join.back` added in both locales. *Verified: `grep -n
      "back: '"` printed `en/index.ts:792 back: 'back'` and `ar/index.ts:767 back: 'رجوع'`;
      `pasteAnother` is absent from both locales and from `i18n-types.ts`, regenerated with
      `pnpm i18n --no-watch`.*
- [x] `pnpm check`, `pnpm lint` and `pnpm test` pass. *Verified on the stack's tip on 2026-09-12:
      `pnpm check` in `apps/desktop` printed `9268 FILES 0 ERRORS 0 WARNINGS` and in
      `packages/design` `2807 FILES 0 ERRORS 0 WARNINGS`, `npx prettier --check .` printed `All
      matched files use Prettier code style!`, `npx eslint .` exited 0, `npx turbo run test --force`
      printed `Tasks: 4 successful, 4 total` (desktop node:test 899 pass, vitest 57 passed). The
      root `pnpm check` wrapper cannot start in this worktree (pnpm 12.4.1 task-state path over
      Windows' limit with long paths off), so its pieces were run one by one.*

### 04 · refactor(layout): the wall carries the vocabulary

The wall's unlock carries its verb glyph and its password field a muted leading key through
`input-group`, and nothing else on the wall moves: a machine that has joined several organizations
still shows them in the select, one organization is still named as a line of text, and the title,
description and password sentence are what they were.

Traces requirement 7, requirement 14 and requirement 15 of [[efforts/824-the-way-in-and-the-workspace-control-are-redesigned/spec]], and its criterion 7.

- [x] The unlock button carries its verb glyph; the password field carries a muted leading glyph
      inside `input-group`. *Verified: `npx vitest run
      src/lib/layout/tests/startup-sign-in.svelte.test.ts` in `apps/desktop` on 2026-09-13, the case
      asserting `button svg` on the unlock button and `[data-slot=input-group-addon] svg` before the
      password input with the addon's class containing `text-muted-foreground`.*
- [x] With two organizations, `startup-sign-in.svelte.test.ts` finds the select naming the first,
      no `[role=radio]`, and the password field; with one, the name and role render as the text
      line. *Verified: the same run; the two-organization case asserts `[data-slot=select-trigger]` with the
      first name, `queryAllByRole('radio')` empty and `input[name=password]`; the one-organization
      case asserts the `p` line.*
- [x] The wall's title, description and password sentence are byte-identical to before.
      *Verified: `git diff origin/main -- apps/desktop/src/lib/i18n` carries no `signIn.*` change;
      the component reads the same keys.*
- [x] `pnpm check`, `pnpm lint` and `pnpm test` pass. *Verified 2026-09-13 on the commit that takes
      the rows out, in the run worktree: the figures are in the pull request's run log.*

### 05 · feat(layout): the rail switches workspaces

The workspace menu at the top of the rail lists the workspaces the signed-in member holds, marks
the open one, and opening another runs the same path a sign-in runs past the wall, under the
loading surface, with the rail naming the new workspace once it is open and startup reopening it
next launch. The menu's comment stops describing a world with one workspace.

Traces requirement 9 and requirement 11 of [[efforts/824-the-way-in-and-the-workspace-control-are-redesigned/spec]], and its criterion 9 and criterion 11.

- [x] `startup.switchWorkspace(id)` exists with the shape [[efforts/824-the-way-in-and-the-workspace-control-are-redesigned/spec]] gives; `startup.test.ts` holds that
      it clears the cache, calls `openWorkspace` with the id, runs the stages to `ready`, sets
      `error` when the open throws, is a no-op while signing in or loading, and drops a sync
      outcome that arrives for the previous workspace after the switch. *Verified: `node --import
      tsx --test --experimental-test-module-mocks src/lib/layout/tests/startup.test.ts` printed
      `tests 30, pass 30, fail 0`, four of them new; "clears the cache" is asserted as the undrawn
      queries dropped once and `invalidateAll` called once, since a `clear()` would have left the
      rail's observer stale (the plan's paragraph records why); the late outcome carries the
      workspace it ran for and is dropped whole, the snapshot deep-equal before and after.*
- [x] `workspace-menu.svelte.test.ts` (new) renders rows equal to `workspaces`, the marker on
      `openId`, and selecting another row calls `onSwitch` with its id; rerendering with a new
      `openId` keeps one `[data-workspace-menu]`. *Verified: `npx vitest run
      src/lib/layout/tests/workspace-menu.svelte.test.ts` printed `Tests 4 passed (4)`: rows equal
      `workspaces`, `aria-checked` on `openId`, clicking the other row yields its id, and a
      rerender with the other `openId` keeps one `[data-workspace-menu]` with the marker moved.*
- [x] The sidebar passes `session.workspaces`, `workspace.remoteId` as the open id, and
      `onSwitch` calling `startup.switchWorkspace`; the rail's name after a switch comes from the
      same query the marker reads. *Verified by reading `sidebar.svelte`: `workspaces={session.workspaces}`,
      `openId={workspace.remoteId}`, `onSwitch={(id) => startup.switchWorkspace(id)}`, with
      `workspace` and `openId` both off the remote-sync query; `pnpm check` in `apps/desktop`
      printed `0 ERRORS`.*
- [ ] Verified once by hand between the human's two workspaces: the loading surface, the new name
      in the rail, and `remote-sync.json` recording the new id; recorded under Notes.
- [x] `pnpm check`, `pnpm lint` and `pnpm test` pass. *Verified on the stack's tip on 2026-09-12:
      `pnpm check` in `apps/desktop` printed `9268 FILES 0 ERRORS 0 WARNINGS` and in
      `packages/design` `2807 FILES 0 ERRORS 0 WARNINGS`, `npx prettier --check .` printed `All
      matched files use Prettier code style!`, `npx eslint .` exited 0, `npx turbo run test --force`
      printed `Tasks: 4 successful, 4 total` (desktop node:test 899 pass, vitest 57 passed). The
      root `pnpm check` wrapper cannot start in this worktree (pnpm 12.4.1 task-state path over
      Windows' limit with long paths off), so its pieces were run one by one.*

### 06 · feat(organization): invite and new workspace are dialogs

Inviting a member and creating a workspace are two forms on the shared form surface, mounted once
in the shell and opened from the rail's workspace menu and from the organization page alike. The
menu's two rows are live for whoever the row's permission admits and say whose act it is for
everybody else, with no padlock. The organization page holds lists and openers, and no form.

Traces requirement 10, requirement 12, requirement 13, requirement 14 and requirement 15 of [[efforts/824-the-way-in-and-the-workspace-control-are-redesigned/spec]],
and its criterion 10, criterion 12 and criterion 13.

- [x] `organization/dialogs.svelte.ts` holds the open state and its two functions;
      `layout/component/organization-dialogs.svelte` mounts the invite `FormSurface` (heavy) and
      the workspace `FormSurface` (light) once, rendered by `routes/+layout.svelte` inside the
      providers while the rail is up and a session is held.
      *Verified: `organization/dialogs.svelte.ts` exports `organizationDialog` (rune state with
      `open` and, beyond the plan, `invited`, since the members list's reissue also produces a link
      and password that needed the one panel once the inline form left the page),
      `openOrganizationDialog`, `closeOrganizationDialog`, `showInvited`, `dismissInvited`,
      `resetOrganizationDialogs`; `layout/component/organization-dialogs.svelte` mounts the heavy
      invite surface and the light workspace surface once and owns both mutations from context;
      `grep -n 'railIsUp && shellState.organization?.session' -A1
      apps/desktop/src/routes/+layout.svelte` printed the guard rendering
      `<LayoutOrganizationDialogs />` inside the providers.*
- [x] `invite-form.svelte.test.ts` renders the dialog open and asserts its fields, and with
      `invited` set the result panel with both copy controls and the cannot-send sentence, until
      dismissed.
      *Verified: `npx vitest run src/lib/organization/tests/invite-form.svelte.test.ts` in
      `apps/desktop` printed `Tests 10 passed (10)`: the open surface, the fields, and with
      `invited` set the panel with both copy controls and the cannot-send sentence until the done
      control calls `onDismiss`.*
- [x] The workspace dialog renders ticket 01's shared fields; `setup.test.ts`'s pinned over-limit
      message is what its test reads.
      *Verified: `npx vitest run src/lib/organization/tests/workspace-dialog.svelte.test.ts` printed
      `Tests 6 passed (6)`; after an over-limit input and focusout the `role=alert` text equals
      `en.workspace.nameTooLong` and `ar.workspace.nameTooLong`, the string `setup.test.ts` pins.*
- [x] `workspace-menu.svelte.test.ts`: with `canInvite` true the row calls the invite opener; false,
      it is `aria-disabled` with the refusal sentence; the same for the workspace row on
      `canCreateWorkspace`, with the owner-only sentence for a non-owner and the reconnect
      sentence for an owner without authority. `grep -c LockIcon workspace-menu.svelte` is zero.
      *Verified: `npx vitest run src/lib/layout/tests/workspace-menu.svelte.test.ts` printed `Tests
      9 passed (9)`: the invite row calls the opener when admitted and is `aria-disabled="true"`
      with the refusal sentence (linked by `aria-describedby`) when not; the create row likewise,
      with the owner-only sentence for a non-owner and the reconnect sentence for an owner without
      authority; `grep -c LockIcon apps/desktop/src/lib/layout/component/workspace-menu.svelte`
      printed `0`.*
- [x] `grep -c "<form" routes/organization/+page.svelte` is zero; the members, invitations and
      workspaces sections stay and the two that held forms hold openers; the page no longer holds
      `useCreateWorkspace`, `useInviteMember`, `invited`, `copied` or `create`.
      *Verified: `grep -c "<form" apps/desktop/src/routes/organization/+page.svelte` printed `0`; a
      grep for `useCreateWorkspace|useInviteMember|invited|copied|create` hits only the docstring;
      the six `Field.Legend` sections remain, the invite and workspaces sections holding openers.*
- [x] The invite and create buttons carry their verb glyph; email, name and workspace fields carry
      muted leading glyphs.
      *Verified: the three runs above assert `svg` inside the invite and create submit buttons and
      `[data-slot=input-group-addon] svg` before the email, name and workspace inputs with the addon
      carrying `text-muted-foreground`.*
- [ ] Checked by hand at 700px that the invite sheet opens over the sidebar's drawer, not under it.
- [x] `pnpm check`, `pnpm lint` and `pnpm test` pass; Arabic written, not copied.
      *Verified: on the stack's tip on 2026-09-12: `pnpm check` in `apps/desktop` printed `9277
      FILES 0 ERRORS 0 WARNINGS` and in `packages/design` `2807 FILES 0 ERRORS 0 WARNINGS`, `npx
      prettier --check .` printed `All matched files use Prettier code style!`, `npx eslint .`
      exited 0, `npx turbo run test --force` printed `Tasks: 4 successful, 4 total` (desktop
      node:test 901 pass, vitest 78 passed). The five new Arabic strings were written against their
      neighbours. The root `pnpm check` wrapper cannot start in this worktree (pnpm 12.4.1
      task-state path over Windows' limit), so its pieces were run one by one.*

### 07 · refactor(organization): the vocabulary is swept

Every screen and dialog in the effort's scope carries the same vocabulary: primary buttons with
their verb, fields with their subject, muted. The change-password form, and any button or field the
earlier tickets left bare, are brought to it, and the tests hold every screen to it.

Traces requirement 14, requirement 15 and requirement 16 of [[efforts/824-the-way-in-and-the-workspace-control-are-redesigned/spec]], and its criterion 14,
criterion 15 and criterion 16.

- [x] `change-password-form.svelte` renders muted leading glyphs on its three password fields and
      a verb glyph on its change button; `change-password.svelte.test.ts` asserts them.
      *Verified: the three password fields go through `input-group` with a muted `key-round` addon
      and the change button carries `refresh-cw`; `npx vitest run
      src/lib/organization/tests/change-password.svelte.test.ts` in `apps/desktop` printed `6
      passed`, the new case asserting `svg` inside the named change button and, for `current`,
      `next` and `confirmation`, `[data-slot=input-group-addon]` before the input holding an `svg`
      and carrying `text-muted-foreground`.*
- [x] Every screen in scope has a component test asserting `svg` before the named primary button's
      label and `[data-slot=input-group-addon] svg` before each named input with
      `text-muted-foreground` on the addon; the continue arrow's class contains `rtl:rotate-180`.
      *Verified: `grep -ln input-group-addon apps/desktop/src/lib/*/tests/*.svelte.test.ts` lists
      `startup-sign-in` (the wall and the no-workspace surface), `change-password`, `invite-form`
      (with the organization page's openers), `join-screen`, `setup-walk` and `workspace-dialog`;
      each asserts the named primary button's `svg` and the addon before each named input with
      `text-muted-foreground`; `setup-walk.svelte.test.ts` asserts the continue arrow's
      `rtl:rotate-180`. The rail menu's rows are radio items, not buttons, and carry the primitive's
      marker.*
- [x] A read of both locales for every string the effort added, recorded under Notes with anything
      corrected.
      *Verified: `git diff 09dc7c70 -- apps/desktop/src/lib/i18n/{en,ar}/index.ts` read line by line
      on 2026-09-12; the record is under Notes.*
- [x] `pnpm check`, `pnpm lint`, `pnpm test` and `cargo test` pass.
      *Verified: on the stack's tip on 2026-09-12: `pnpm check` in `apps/desktop` printed `9277
      FILES 0 ERRORS 0 WARNINGS` and in `packages/design` `2807 FILES 0 ERRORS 0 WARNINGS`, `npx
      prettier --check .` printed `All matched files use Prettier code style!`, `npx eslint .`
      exited 0, `npx turbo run test --force` printed `Tasks: 4 successful, 4 total` (desktop
      node:test 901 pass, vitest 79 passed), and `cargo test` in `apps/desktop/tauri` printed `test
      result: ok. 281 passed; 0 failed; 10 ignored`. The root `pnpm check` wrapper cannot start in
      this worktree (pnpm 12.4.1 task-state path over Windows' limit), so its pieces were run one by
      one.*

### 08 · refactor(design): the input group matches the owned input

A field drawn through `primitive/input-group` has the geometry of a field drawn through
`primitive/input`: the same height, the same pill, the same fill, no border and no shadow, the
same focus and error rings. The first screen this effort drew showed the two side by side and they
did not match; after this, nobody can tell which primitive drew which.

Traces requirement 15 of [[efforts/824-the-way-in-and-the-workspace-control-are-redesigned/spec]], and its criterion 15, under the exception
the spec's *Constraints* records for the design package.

- [x] `input-group.svelte`'s root carries `h-8`, `rounded-2xl`, `border-transparent` and
      `bg-input/50`, and none of `h-9`, `rounded-md`, `border-input`, `shadow-xs`; its focus and
      error rings are the input's (`ring-3`, `ring-ring/30`, `ring-destructive/20`). *Verified:
      `grep -c "h-9\|rounded-md\|border-input\|shadow-xs" input-group.svelte` printed `1`, the
      comment naming what went; the class string reads `rounded-2xl border border-transparent
      bg-input/50 ... hover:bg-input/60`, `h-8 has-[>textarea]:h-auto`, `ring-3 ... ring-ring/30`
      and `ring-3 ... ring-destructive/20`.*
- [x] `input-group-input.svelte` fills the group's height, so the input inside a bordered `h-8`
      group does not overflow it. *Verified: its class string opens with `h-full`, which
      `tailwind-merge` lets win over the input's `h-8`; on screen the wall's password field is
      32px tall to the pixel beside the 32px unlock button (capture of 2026-09-12 22:39).*
- [ ] On screen, the wall's password field and the no-workspace name field read as the same
      control as the fields on the rest of the app; captured and judged by the human.
- [x] `pnpm check`, `pnpm lint` and `pnpm test` pass. *Verified on the stack's tip on 2026-09-12:
      `pnpm check` in `packages/design` printed `2807 FILES 0 ERRORS 0 WARNINGS` and in
      `apps/desktop` `9268 FILES 0 ERRORS 0 WARNINGS`, `npx prettier --check .` printed `All
      matched files use Prettier code style!`, `npx eslint .` exited 0, `npx turbo run test --force`
      printed `Tasks: 4 successful, 4 total` (design vitest 58 passed, node:test 101 pass; desktop
      node:test 899 pass, vitest 57 passed). The root `pnpm check` wrapper cannot start in this
      worktree (pnpm 12.4.1 task-state path over Windows' limit with long paths off), so its
      pieces were run one by one.*

### 09 · feat(organization): an account is a username

The organization database names a member by a sealed username and nothing else: `email_sealed`
and `display_name_sealed` are gone from `member`, `create_organization` takes the owner's
username, `invite_member` takes a username, a role and workspaces, and every Rust reader of an
email or a display name reads the username instead. A username is validated once, in one place,
and is unique within the organization without regard to case. The facts the frontend types read
(`OrganizationSession`, `OrganizationMember`, `MemberFacts`) carry `username`.

Traces requirement 21 and requirement 17 of [[efforts/824-the-way-in-and-the-workspace-control-are-redesigned/spec]], and its criterion 21 and criterion 16.

- [x] `member` in `organization/store.rs` carries `username_sealed` and neither `email_sealed` nor
      `display_name_sealed`; `members()` reads it; `grep -c "email" apps/desktop/tauri/src/organization`
      finds only the diagnostics and comments that say the field is gone, none reading a row. *Verified 2026-09-13 on the effort branch (`1dec4694`): `grep -rc "email" apps/desktop/tauri/src/organization | grep -v ":0$"` printed nothing; `store.rs`'s schema and `signed_members` name `username_sealed` only.*
- [x] `invite::validate_username` refuses under three and over thirty-two characters and any
      character outside letters, digits, `.`, `_` and `-`, and accepts the limits; a table test in
      `invite.rs` says so. `invite_member` and `create_organization` refuse through it with one
      sentence, and refuse a username already taken in any case (`alice` against `Alice`) with
      another. *Verified: `cargo test` on the effort branch printed `283 passed; 0 failed; 10 ignored`, including `a_username_is_three_to_thirty_two_of_letters_digits_dot_underscore_and_hyphen`, `a_username_already_held_is_refused_in_any_case` and setup's `an_empty_name_a_bad_username_or_a_short_password_is_refused_before_any_request`.*
- [x] `create_organization(name, username, password, ...)` writes the owner's row with the
      username; `invite_member` writes the member's; `MemberFacts`, `MemberSession`'s facts,
      `OrganizationSession` and `OrganizationMember` in `host.ts` carry `username` and lose
      `email`, `displayName` and `ownerDisplayName` (`ownerUsername` in its place). *Verified: the same run, setup's first-run test opens the owner's `username_sealed`; `session.rs` tests read `facts.username` and `facts.owner_username`; `host.ts` carries `username` and `ownerUsername` and no `email` or `displayName` (`grep`).*
- [x] `cargo test` passes with every test that named an email or a display name rewritten to a
      username, and `pnpm check` passes on the desktop with the host types changed and every
      consumer compiling (the screens may read `username` where they read `displayName`; their
      redraw is ticket 15's). *Verified: `cargo test` 283 passed; `svelte-check` 9275 files 0 errors on the effort branch; the child's runs of prettier, eslint, node:test (901) and vitest (79) are recorded in its return.*

### 10 · feat(organization): a machine holds one organization

`remote-sync.json` records one organization or none, connected by the organization's link
without opening a vault, forgotten by a disconnect that leaves nothing of it on this machine,
and forgotten at startup where the machine holds the shape built before this effort.

Traces requirement 17, requirement 18 and requirement 20 of [[efforts/824-the-way-in-and-the-workspace-control-are-redesigned/spec]], and its criterion 17, criterion 18 (the Rust half) and criterion 20 (the Rust half).

- [x] `RemoteSyncStore.organization: Option<HeldOrganization>` replaces `organizations`, with
      `member_id: Option<String>` and `role: Option<String>`; `OrganizationState` and `host.ts`
      carry `organization: HeldOrganization | null`; every reader in Rust and in the frontend
      compiles against it. *Verified 2026-09-13 on the effort branch: `svelte-check` 9279 files 0 errors; `cargo test` 293 passed; `host.ts` carries `organization: HeldOrganization | null` and `grep` finds no `organizations` reader in either tree.*
- [x] `organization_connect(link)` decodes the link, reaches the replica as `inspect` does, writes
      the record with no member, opens no vault, and returns the state; it refuses while an
      organization is held. Asserted in Rust against a store with one member. *Verified: `cargo test` on the effort branch includes `connect::tests::connecting_by_the_link_records_the_organization_and_no_member` and `a_link_whose_key_or_id_the_rows_do_not_carry_is_refused_and_nothing_is_recorded`, both ok.*
- [x] `organization::forget` closes and deletes every `org-*.db*` and `ws-*.db*` under the data
      directory, resets `organization`, `replicas` and `workspace`, clears the Turso authority, and
      commits; `organization_disconnect` calls it after signing out. Asserted on a temporary data
      directory holding one organization and two workspace replicas, the keyring behind a fake. *Verified: the same run, `forget::tests::forgetting_leaves_no_replica_no_record_and_no_authority` ok on Windows, over a temporary directory with the organization replica open and two workspace replicas, the keyring behind the consent tests' store.*
- [x] The first `organization_state_get` of a launch forgets a record whose JSON still carries a
      non-empty `organizations` array, and a held organization whose replica has no
      `member.username_sealed` column or no replica file at all, and writes a diagnostic saying
      so. Asserted with a record of two and with a replica of the old schema. *Verified: the same run, `a_record_listing_organizations_is_forgotten_at_startup` and `a_replica_of_the_old_schema_or_none_at_all_is_forgotten_at_startup` ok; the diagnostic is `organization.forgotten.oldShape`.*
- [x] `cargo test` and `pnpm check` pass. *Verified on the effort branch: `cargo test` 293 passed, 10 ignored; `svelte-check` 9279 files 0 errors; node:test 906 pass; vitest 88 passed in 12 files; prettier clean; eslint 0.*

### 11 · feat(organization): signing in is username and password

`organization_sign_in(username, password)` finds the account by the password and checks the
username, consumes a pending invitation on the first sign-in, and fills the record's member; the
invitation has no sealed half, the link has no invitation half, and `join` and `restore` are gone.

Traces requirement 19, requirement 18 and requirement 22 of [[efforts/824-the-way-in-and-the-workspace-control-are-redesigned/spec]], and its criterion 19 and criterion 18 (the Rust half).

- [x] `organization_sign_in(username, password)` opens a session when the pair matches a member
      of the held organization; the wrong password, an unknown username, and a known username with
      another member's password are each refused with the same one sentence. Asserted over a store
      with two members. *Verified 2026-09-13 on the effort branch: `cargo test organization` printed 142 passed, with `a_username_and_password_that_match_a_member_open_a_session_and_fill_the_record` and `the_wrong_password_an_unknown_username_and_another_members_password_are_one_sentence`.*
- [x] A first sign-in by a member with an open invitation marks it consumed and pushes, and the
      session carries `must_change_password`; a lapsed invitation refuses by name; sign-out leaves
      the record naming the organization with its member. Asserted. *Verified: the same run, `a_lapsed_invitation_refuses_the_first_sign_in_by_name_and_a_reissue_admits` and `signing_out_leaves_the_record_naming_the_organization_with_its_member`; and `a_revoked_account_is_refused_with_the_one_sentence`, added at integration (see Notes).*
- [x] `invitation` carries `id`, `member_id`, `expires_at`, `consumed_at`, `certificate_id`,
      `signature`, `created_at` and no `sealed_payload`, `kdf_salt` or `kdf_params`; `JoinLink`
      has no `invitation`; `open_invitation`, `InvitationPayload`, `join::join`, `join::restore`,
      `organization_join` and `organization_restore` do not exist (`grep`). `LinkStanding` keeps
      what the connect screen reads. Reissue and revoke still work over the columns that stay. *Verified: the child's `grep` over both trees for the removed names printed nothing; the invitation's `CREATE TABLE` names seven columns; reissue and revoke tests pass in the same run.*
- [x] `host.ts`, `platform/tauri.ts`, `organization/router.ts` and `organization/join.ts` lose
      the join and restore calls and gain `signIn(username, password)`. *Verified: `host.ts`, `tauri.ts`, `startup-ports.ts` and `startup.ts` carry `signIn(username, password)` and no join or restore; `router.ts` and `join.ts` never carried them (repository wins, the child's finding).*
- [x] `cargo test` and `pnpm check` pass. *Verified on the effort branch with 13 folded: `cargo test` 291 passed before the two additions and 142 organization tests after; `svelte-check` 9278 files 0 errors; node:test 903; vitest 87; prettier clean; eslint 0.*

### 12 · feat(organization): an account can be renamed

The owner or an administrator renames a member from the members list; the row is re-sealed and
re-signed by the actor; a member cannot rename themselves.

Traces requirement 23 of [[efforts/824-the-way-in-and-the-workspace-control-are-redesigned/spec]], and its criterion 23.

- [x] `member_rename(member_id, username)` validates through ticket 09's `validate_username`,
      refuses a taken username, re-seals and re-signs the row under the actor's signer, and is
      refused for a session whose `member_id` is the target and for one without the permission.
      Asserted in Rust: rename by the owner is read back by `members()`; the three refusals. *Verified 2026-09-13 on the effort branch: `cargo test a_rename` printed `2 passed; 0 failed`, the read-back case moving the row's certificate to the renamer's and the refusal case covering taken, rules, self, permission and unknown.*
- [x] A rename row on each member in `members.svelte` opens a light `FormSurface` with one
      username field carrying its glyph and a verb glyph on its button; the dialog reads the same
      refusal sentence the invite form does. Asserted in `members.svelte.test.ts`. *Verified: `npx vitest run src/lib/organization/tests/members.svelte.test.ts` on the effort branch printed 11 passed, after the avatar's test (ticket 16) and this ticket's six were merged into one file.*
- [x] `pnpm check`, `pnpm lint`, `pnpm test` and `cargo test` pass; Arabic written, not copied. *Verified: `svelte-check` 9279 files 0 errors and prettier clean on the effort branch; the child's eslint, node:test (902), vitest (85) and `cargo test` (285) runs are in its return.*

### 13 · feat(organization): the link screen connects

The join screen is the connect screen: paste a link, it is read, the organization is recorded on
this machine, and the wall stands. No password is asked for on it, and the restore and refused
steps are gone.

Traces requirement 18 and requirement 1 of [[efforts/824-the-way-in-and-the-workspace-control-are-redesigned/spec]], and its criterion 18 (the component half) and criterion 1.

- [x] `join-screen.svelte` has the steps `paste`, `inspecting`, `unreadable` and `unreachable`
      and no other; no input of type password renders on any of them; `grep -c "restore"
      join-screen.svelte` is zero. `paste` and `unreadable` carry the corner back to the wall;
      `inspecting` and `unreachable` to `paste`. *Verified 2026-09-13 on the effort branch: `grep -c "restore" join-screen.svelte` printed 0; `npx vitest run src/lib/organization/tests/join-screen.svelte.test.ts` printed 11 passed, holding the four steps, no password input, and one corner back per step with its destination.*
- [x] On a readable link, `onConnect(link)` is called and the route runs the connect port then
      `startup.standingChanged()`, which raises the wall naming the organization. Asserted in the
      component test and in `startup.test.ts` (a held organization with no member raises the wall
      as `locked`). *Verified: the same vitest run's submit case (`onConnect` with the pasted link); `node --import tsx --test src/lib/layout/tests/startup.test.ts` on the effort branch printed `pass 32, fail 0`, including the held-without-member case reaching the wall as `locked`.*
- [x] The strings for the removed steps are gone from both locales and the connect step's
      sentences are written in both. *Verified: the child's `grep` over `src` for the removed `join.*` keys printed 0 and its Arabic render case passed; the locales carry the connect step's sentences in both.*
- [x] `pnpm check`, `pnpm lint` and `pnpm test` pass. *Verified on the effort branch: `svelte-check` 9278 files 0 errors; the child's prettier, eslint, node:test (905) and vitest (87) runs are in its return.*

### 14 · feat(layout): the wall asks for a username

The wall names the held organization and asks for a username and a password; a disconnect link
under it asks once and forgets the organization on this machine.

Traces requirement 7, requirement 19, requirement 20, requirement 14 and requirement 15 of [[efforts/824-the-way-in-and-the-workspace-control-are-redesigned/spec]], and its criterion 7 and criterion 20 (the component half).

- [x] With one held organization, `startup-sign-in.svelte.test.ts` finds its name as text, inputs
      named `username` and `password` and nothing else that takes input, no `select` and no
      `[role=radio]`; submitting calls `onSignIn(username, password)`; the unlock carries a glyph
      and both fields a muted leading one. *Verified 2026-09-13 on the effort branch: `npx vitest run src/lib/layout/tests/startup-sign-in.svelte.test.ts` printed 11 passed, asserting inputs `username` and `password` only, no radio, no select, the name as a `P`, `onSignIn('olivia', ...)`, and the glyphs on unlock and both addons.*
- [x] `startup.signIn(username, password)` calls the port with both and runs the stages a sign-in
      runs; `startup.test.ts` holds it. *Verified: `node --import tsx --test src/lib/layout/tests/startup.test.ts` on the effort branch printed `pass 32, fail 0`, the sign-in case asserting the port was asked the pair and the stages ran.*
- [x] A disconnect control on the wall while signed out opens the confirm; confirming calls the
      disconnect port and the state returns to `noOrganization`. Asserted in the component test
      and in `startup.test.ts`. *Verified: the same two runs; the component's disconnect case opens `[data-slot=dialog-content]` and calls `onDisconnect` once on confirm; startup's disconnect case reaches `noOrganization` with the port called once, and a refused forget leaves `locked` with the sentence.*
- [x] The wall's title and description are unchanged in both locales; the username label and the
      disconnect sentences are written in both. *Verified: the child's `git diff` on both locale files is the three new keys and nothing else; its Arabic case renders the username label and the disconnect link from `ar`.*
- [x] `pnpm check`, `pnpm lint` and `pnpm test` pass. *Verified on the effort branch: `svelte-check` 9279 files 0 errors; the child's prettier, eslint, node:test (905) and vitest (89) runs are in its return.*

### 15 · feat(organization): accounts are made with a username

Every form and list that named a member by email and display name reads and writes a username:
the walk's `name` step, the invite dialog and its result panel, the members list, the pending
accounts list, the identity block, and the organization page's two sentences.

Traces requirement 3, requirement 21, requirement 22, requirement 25 and requirement 15 of [[efforts/824-the-way-in-and-the-workspace-control-are-redesigned/spec]], and its criterion 3, criterion 12, criterion 21 (the forms' half), criterion 22 and criterion 25.

- [x] `SetupField` gains `username`; the walk's `name` step presents `name`, `username` and
      `password`, each with its glyph; `setup.test.ts` holds `fieldsPresented`; the create calls
      the port with the username. *Verified 2026-09-13 on the effort branch: node:test 909 pass includes `setup.test.ts`'s `fieldsPresented` case (`name`, `username`, `password`, `workspace`); vitest's `setup-walk.svelte.test.ts` holds the three inputs in order with their addons; the route sends `{ name, username, password }`.*
- [x] `invite-form.svelte.test.ts`: inputs `username`, `role` and the workspace checkboxes, no
      `email` or `displayName`; the result panel renders the organization's link, the username and
      the password with a copy control each, and the cannot-send sentence. *Verified: vitest on the effort branch, `invite-form.svelte.test.ts` 13 passed: inputs `username` and the workspace checkboxes plus the role select, no email or display name, three copy controls and the cannot-send sentence in the result.*
- [x] The walk's `name` step and the invite dialog refuse a username outside requirement 21's
      rules with the same sentence, pinned in one schema module both import. *Verified: `setup.test.ts` pins `usernameSchema` in both locales; the walk's and the invite form's tests read `organization.dashboard.usernameRules` on leaving the field; `members.svelte.test.ts` pins that sentence to Rust's `USERNAME_RULES`.*
- [x] `members.svelte`, `invitations.svelte` and `identity.svelte` render the username and no
      email or display name; the invitations section is titled as pending accounts; the link
      section's sentence says the link with a username and password is the way in. Asserted in
      the section tests in both locales. *Verified: vitest on the effort branch, `members.svelte.test.ts` 14, `invitations.svelte.test.ts` 4, `identity.svelte.test.ts` 2, `organization-link.svelte.test.ts` 2 passed; the pending accounts title is read from both locales in `i18n/tests/organization.test.ts`, since routes do not render under vitest.*
- [x] `pnpm check`, `pnpm lint` and `pnpm test` pass; Arabic written, not copied. *Verified on the effort branch after the two confirms were folded into one (`disconnect-dialog.svelte`, see Notes): `svelte-check` 9287 files 0 errors; node:test 909 pass; vitest 107 passed in 16 files; prettier clean; eslint 0.*

### 16 · feat(layout): the avatar is two letters of the username

The rail's account control and each members row draw the first two characters of the username,
upper-cased, in the avatar.

Traces requirement 24 of [[efforts/824-the-way-in-and-the-workspace-control-are-redesigned/spec]], and its criterion 24.

- [x] `accountInitials` reads the username and returns its first two characters upper-cased,
      padding a shorter string rather than throwing; `account-menu.svelte` calls it with
      `session.username` and shows the username where the display name was. Asserted in the
      sidebar's test. *Verified 2026-09-13 on the effort branch: `node --import tsx --test src/lib/sync/tests/account.test.ts` printed `pass 3, fail 0`; `npx vitest run src/lib/layout/tests/account-menu.svelte.test.ts` in the same run printed 2 passed, asserting the fallback reads `OL` and the trigger names the username.*
- [x] Each members row renders the same avatar with the member's initials. Asserted in
      `members.svelte.test.ts`. *Verified: `npx vitest run src/lib/organization/tests/members.svelte.test.ts` printed 5 passed, the new case reading `OL`, `AD`, `SA` on three fallbacks.*
- [x] `pnpm check`, `pnpm lint` and `pnpm test` pass. *Verified: `svelte-check` on the effort branch printed `9277 FILES 0 ERRORS`; the child's prettier, eslint, node:test (904) and vitest (82) runs are in its return.*

### 17 · refactor(organization): the way in is walked on a clean machine

Every string the second half of the effort added reads as written in both locales, nothing in the
tree names an email, a display name, a join or a restore where the spec retired them, and the
whole way in has been walked by hand on the human's machine after it forgot the old shape.

Traces requirement 16, requirement 17, requirement 18, requirement 19 and requirement 20 of [[efforts/824-the-way-in-and-the-workspace-control-are-redesigned/spec]], and its criterion 16, criterion 17, criterion 18, criterion 19 and criterion 20 (the by-hand halves).

- [x] A read of both locales for every string tickets 09 to 16 added, recorded under Notes with
      anything corrected; `grep` over `apps/desktop/src` and `apps/desktop/tauri/src` for
      `displayName`, `display_name`, `email`, `onJoin`, `onRestore` finds nothing but the retired
      sentences that say so. *Verified 2026-09-13 on the effort branch: both locales' diffs since `9a08c8e2` read string by string under Notes; `grep` over both trees for `displayName`, `display_name`, `email`, `onJoin`, `onRestore` finds only the assertions that they are absent, the old-schema fixtures in `forget.rs` and `sync/store.rs`, and the OAuth scope; two stale comments corrected (`routes/account/+page.svelte`, `workspace/component/sync.svelte`).*
- [ ] On the human's machine: the first launch forgets the two organizations and opens on the
      first screen; the walk creates an organization with a username and ends in the workspace;
      an account is made and its three facts copied; disconnect asks once and returns to the
      first screen; connect by the link reaches the wall; the username and handed password sign
      in and force the change. Recorded under Notes with times.
- [ ] `pnpm check`, `pnpm lint`, `pnpm test` and `cargo test` pass.

# Out of scope

- **The account page beyond its password form's glyphs and the username it names**: the
  page's frame.
- **Removal, lock-out, reissue and revoke.** Their dialogs and their wording stay; the rows
  read a username instead of an email and a display name, the invitations section is titled
  as pending accounts, and a rename row joins the members list (requirement 23). *Narrowed
  2026-09-13; this said the lists were untouched.*
- **Reconnecting authority.** It stays on the organization page as it is; the link section's
  sentence changes (requirement 25).
- **A progress bar, dots, or a stepper.** The position is a line of text.
- **The consent flow itself**: what Turso asks, what the poll does, how a disconnect works.
- **Choosing between organizations on this machine, at the wall or anywhere.** A machine
  holds one (requirement 17); reaching another is disconnect, then connect. *This said the
  select stays until a page before the wall exists, and before that the rows; the picture
  the human gave on 2026-09-13 was first recorded here as a later effort's, and the same day
  they asked for it in this one. It is requirements 17 to 25 now.*
- **A role that creates workspaces and nothing more.** Creating a workspace needs the Turso
  authority, which only the owner's machine holds, and there is no server to ask; an
  administrator sees the owner-only sentence, as today. *Decided 2026-09-13 over handing the
  token to administrators' vaults, which is a credentials-rule change of its own.*
- **A migration for organizations built before requirement 21.** Nothing is published; a
  machine forgets them (requirement 17) and the owner sets the organization up again.
- **Sending the link, the username or the password anywhere.** The dialog says it cannot.
- **An email on the account.** The username is the whole of the identity this effort keeps;
  an address, for anything, is a later effort's.
- **Workspace settings, renaming, deletion, and who may open a workspace.** `workspace_grant`
  and `workspace_delete` are not drawn anywhere new; the workspace page is not touched.
- **Rewriting the succession sentence's facts.** The third connect item says what the current
  paragraph says, shorter. What a personal account costs is 819's decision.
- **The rents ledger.** Nothing behind the rail changes.

# Decisions

## Risks

- **A wrong password costs one derivation per member.** Argon2id at 819's parameters is a
  quarter of a second on a fast machine; an organization of forty members makes a wrong
  password a ten-second refusal. Accepted for the organizations expected (the constraint
  above says why no index); the wall's waiting sentence covers it.
- **Forgetting at startup deletes data the human holds today.** Requirement 17 wipes the two
  organizations on the human's own machine and their workspace replicas; the remotes on
  Turso are untouched but were built under the old schema and will not open under the new.
  Accepted 2026-09-13 with "start over"; the run says so before the first launch of the build.
- **Two people with one username.** Uniqueness is checked on the owner's or administrator's
  replica at invite; two administrators offline at once could each make one. The rename
  refusal and the sign-in's password check keep it from being a security fault, and the
  second row to sync is a members-list fact the owner corrects with a rename.

- **A back during a pending consent races the poll**: the person returns to the wall while
  the browser finishes, and the machine then holds authority nobody acknowledged. Requirement
  6 is the mitigation.
- **A switch that fails halfway leaves the rail naming one workspace and the lists drawing
  another.** The constraint on switching runs the whole sign-in path and invalidates every
  query; a failure raises the ordinary startup error surface rather than a half state.
- **Arabic strings that are translations of shorter English lose the fact.** The connect
  items carry what a person must do before pressing anything. Criterion 16 asks for written,
  not copied, and review reads both.
- **The effort is large for one context.** Sixteen requirements over three areas; the plan
  cuts it into tickets by area (before sign-in, the shell, the dialogs) and each ticket
  lands on its own.

## Closed by the human

On 2026-09-13, after walking the first run as far as the members list, the human closed the
effort and asked for it to be merged, to rethink the whole experience of Turso, organizations,
workspaces and members afterwards. Every criterion's test half is verified on the branch; the
by-hand halves of criteria 2, 3, 9 and 12 (the 700px sheet), and of 18, 19 and 20 (connect by
link, the handed-password sign-in, disconnect), were not walked and are not claimed. The status
above is the human's decision, not converge's finding.

## Architecture

Two decisions were put to the human on 2026-09-12 and both went to the recommendation. Everything
else follows the seams the code already has. *Widened 2026-09-13 for spec requirements 17 to 25:
the sections from "One organization on a machine" down are the way in, and two more decisions
were put to the human the same day, the record's shape and the invitation's sealed half; both
went to the recommendation.*

### A switch runs the sign-in path, under the loading surface

`startup.ts` gains one method, `switchWorkspace(workspaceId)`. It refuses while a switch or a
sign-in is in flight, sets `state: 'loading'`, calls `ports.organization.openWorkspace(id)`,
drops every query nothing is drawing any more and invalidates the rest, then `#enterApplication()`, which is what every way
through the wall already calls: `#continue()` runs the open, changes and records stages, admits
again, and lands on `ready`. A failure goes through `#fail` to the existing error surface, whose
retry is `start()`, which reopens whatever `remote-sync.json` records as current.

**Why this and not a switch in place.** `#continue()` is the only path that opens a workspace
and is held by 26 tests. An in-place switch (`workspace_open`, then `invalidateAll()`) is that
path rewritten without the loading state, and it draws every list under the new name while the
old rows are still on screen, which [[rules/data]] on cached queries is written against. The
loading surface for a second is the cost, and it is the same second a sign-in costs.

**The Rust side needs nothing.** `bootstrap::open_database` lets go of whatever database is held
before building the next replica, the one-file rule its own comment states, and `workspace_open`
calls it after recording the chosen workspace as current. Startup exercises exactly this on every
launch, reopening the recorded workspace over the plain file opened before sign-in. The
assumption the spec names is confirmed by reading `bootstrap.rs` lines 109 to 200.

**The API context is not forgotten on a switch.** `context()` derives `db`, `host`, `clock` and
`identity`; a switch changes none of them, since `db` is the proxy client and the identity is the
member. `#rememberSession()` is not called; `#continue()` refills the
remote-sync snapshot, and `cache.rememberRemoteSync` is called after it so the rail's query reads
the new workspace without waiting for a refetch.

*This said the cache is cleared. It is not, and ticket 05 found why on 2026-09-12: on the installed
query-core, `client.clear()` under a live observer leaves that observer holding its last data for
good, since an observer rebinds only when its options change, and the rail's props do not change
on a switch; the rail would have kept naming the old workspace. So the page's queries, which have
no observer once the loading surface replaced it, are removed (`cache.dropUndrawn`, one new port
over `removeQueries({ type: 'inactive' })`), and the rail's are refetched through the existing
`invalidateAll`. The spec's "invalidates every query" holds either way.*

### The two dialogs mount once, in the shell

`organization/dialogs.svelte.ts` holds `export const organizationDialog = $state<{ open: 'invite'
| 'workspace' | null; invited: Invited | null }>(...)` with `openOrganizationDialog(kind)`,
`closeOrganizationDialog()`, `showInvited(invited)`, `dismissInvited()` and
`resetOrganizationDialogs()`. *This said `{ open }` and two functions. The members list's reissue
also produces a link and a password, and with the inline form gone that result needed the one
panel too, so ticket 06 put the panel's state in the store beside `open`.* The precedent is `layout/startup-stage.svelte.ts`, module-level rune
state read by the shell, and `sync/sign-out.ts`, a request one component raises and another
answers. `layout/component/organization-dialogs.svelte` mounts both `FormSurface`s, reads the
organization state query for `session.workspaces`, the role and the permissions, and is rendered
by `routes/+layout.svelte` inside the providers wherever `LayoutFrame` is, beside it rather than
inside it, since the frame owns navigation and not forms.

**Why one host and not one per caller.** The rail menu and the organization page both open the
invite; with an instance each, an invitation made from the menu shows its link and password in a
panel the page's instance has never seen, and a person who navigates to the page to find them
finds an empty form. One instance is one result panel.

### The wall is a login page

The wall names the held organization as a line, and draws two fields, username and password,
both inside `input-group` with a muted glyph, and the unlock with its verb. `onSignIn(username,
password)` replaces `onSignIn(organizationId, password)`; `startup.signIn` and the
`organization.signIn` port change shape with it, and the sign-out row on the wall gains a
disconnect link (below). *This said the select stays, and before that a radio group; the human
withdrew the rows on 2026-09-13 and the same day gave the picture under which a machine holds
one organization, so there is nothing to choose between here.*

### One organization on a machine

`RemoteSyncStore.organizations: Vec<JoinedOrganization>` becomes
`organization: Option<HeldOrganization>`, where `HeldOrganization` is `JoinedOrganization` with
`member_id` and `role` made `Option`: a machine that connected by link holds the organization and
no member yet; the first sign-in fills them; sign-out keeps them. Serde's `default` keeps the
record readable, and the old `organizations` key surviving in `remote-sync.json` is one of the two
signs of the old shape (below).

| | Advantages | Disadvantages | Risks | Maintenance |
| --- | --- | --- | --- | --- |
| **A, `Option<HeldOrganization>`** (recommended) | the type says what the spec says: one or none; every reader that iterated is one `if let` | every consumer of `organizations` changes, in Rust and in `host.ts` | none beyond the edit | the frontend's `organizations: JoinedOrganization[]` becomes `organization: HeldOrganization \| null`, one field |
| B, keep the `Vec`, refuse a second | fewer edits | a `Vec` that may hold one is a rule nobody can see from the type, and the wall keeps a list it cannot show | a second push lands somewhere and the wall draws it or hides it | every reader keeps a loop over one element |

**Connecting** is `organization_connect(link)`: decode, `reached` (as inspect does), verify the
rows against the pinned key by reading `organization` once, write the record with no member, and
return the state. It refuses while an organization is held. **`organization_link_inspect`** stays
as the connect screen's `inspecting` step, returning the name; `LinkStanding` loses every
invitation value and the link loses its `invitation` half (below).

**Forgetting** is one routine, `organization::forget(app_state)`: sign out if signed in, close and
delete every `org-*.db*` and `ws-*.db*` under the data directory, set `organization: None`,
`replicas: []`, `workspace` to default, clear the Turso authority from the keyring
(`consent.disconnect()` in `sync/turso/consent.rs`, which the walk's disconnect already calls), commit. It is called by
`organization_disconnect` (the command the wall and the page reach, after the frontend's one
confirm) and by startup when the shape is old: `remote-sync.json` still carrying a non-empty
`organizations` array, or a held organization whose replica has no `member.username_sealed`
column (`PRAGMA table_info`). The startup check runs in `organization_state_get`'s first call,
before anything is read from the replica, and writes a diagnostic saying what it forgot.

### Signing in is username and password

`organization_sign_in(username, password)` is 819's `join::restore` with the link replaced by
the held organization: open the replica as today, try the password against each non-removed
member's vault, and check the sealed username on the row that opens against the typed one,
lower-cased and trimmed. The three refusals are the one sentence (`Forbidden`). On success, if
the member's `must_change_password` is set and an unconsumed invitation names them, the
invitation is consumed and pushed, as `join` did; the session carries `must_change_password` and
the shell's password-change gate does the rest. The record's `member_id` and `role` are filled.

The invitation loses its `sealed_payload`, `kdf_salt` and `kdf_params`: they existed to bind the
link's half and the password to a member id, and the row is now found by the password alone. What
stays is `id`, `member_id`, `expires_at`, `consumed_at` and the signature: the pending list, the
expiry, reissue and revoke read exactly those. `JoinLink.invitation` goes, `invitation_secret()`
goes, `open_invitation` and `InvitationPayload` go. `join::join` and `join::restore` go;
`organization_join` and `organization_restore` go with them, and `host.ts` and the frontend's
`organization/join.ts` lose their callers.

| | Advantages | Disadvantages | Risks | Maintenance |
| --- | --- | --- | --- | --- |
| **A, drop the invitation's sealed half** (recommended) | the schema says what an invitation is now: a pending account with an expiry; no dead columns, no dead crypto | a larger diff in `invite.rs` and `link.rs` | an expiry that used to be enforced at `join` is enforced at sign-in instead, and the test has to say so | one less secret to reason about |
| B, keep the columns, stop reading them | smaller diff | a sealed payload nobody opens, a link field nobody fills, and a reviewer asking why | a later reader reintroduces the link half because the column invites it | dead code kept honest by comments |

**Expiry at sign-in.** A member whose invitation has lapsed is refused with a sentence naming the
lapse, since that is what reissue is for. A revoked one has no invitation row at all, since
`revoke_invitation` deletes it and touches the member row only through the pending list, so a
handed password with no invitation row, spent or open, is refused with the one sentence. *This
said a revoked one reads `removed` on the row; ticket 11 read `revoke_invitation` and found it
does not, and the orchestrator closed the gap at integration.*

### An account is a username

`member.username_sealed` replaces `email_sealed` and `display_name_sealed`, sealed under the
content key with the label `member.username_sealed`. `MemberFacts`, `MemberSession`'s facts,
`OrganizationSession` and `OrganizationMember` carry `username` and lose `email` and
`displayName`; `ownerDisplayName` becomes `ownerUsername`. `invite::validate_username` holds
requirement 21's rules (3 to 32, `[A-Za-z0-9._-]`, compared lower-cased) and the uniqueness check
decrypts every non-removed member's username under the session's content key. `create_organization`
takes the owner's username beside the name and the password. `member_rename(member_id, username)`
re-seals and re-signs the row under the actor's signer, the way `removal` writes a row, with the
same validation; a session whose `member_id` is the target is refused.

The design package's `avatar` primitive already draws the rail's disc from `accountInitials`;
it reads `session.username` and the members list draws the same disc per row.

### The connect screen

`join-screen.svelte` keeps `paste`, `inspecting`, `unreadable` and `unreachable`; `inspecting`
resolves to `organization_connect` directly, so there is no step between reading the link and
standing at the wall. The route's `onConnect` runs the connect and calls
`startup.standingChanged()`, which raises the wall on the held organization. The `password`,
`restore` and `refused` steps, `onJoin`, `onRestore` and their strings go.

### The workspace form is one definition, drawn on two surfaces

`FormSurface` owns its `<form>` element and takes `enhance`, and the walk sits on
`StandaloneSurface`, so the third step and the dialog cannot be one Svelte component. What is
shared is `organization/workspace-form.ts`, holding the schema built from `WORKSPACE_NAME_LIMIT`
with the locale's messages, and `organization/component/workspace-fields.svelte`, the one name
field with its glyph and `FieldError`, taking a `superform`. The walk's third step and the dialog
each own a `superForm` over that schema and render those fields. Spec requirement 13 is read this
way and its criterion holds: a name over the limit is refused with the same message in both
places because both read one schema.

### The connect step is a list

`SETUP_WALK`'s `statements` stay the data; the component renders them as `<ul>` with a Lucide
glyph per item (`folder-plus` for the group, `user-plus` or `id-card` for the account, `building`
for where the organization lives; the prototype settles which, the plan settles that each has
one). The open-dashboard action is a `Button variant="link"` inside the first item's text rather
than a row of its own at the foot. *Supercharge the defaults* (Refactoring UI p.220) is the
citation the component carries.

### Back is `SurfaceAction` in the `corner` slot

Every step with somewhere to go passes a `corner` snippet holding `SurfaceAction` with
`ArrowLeftIcon` and `rtl:rotate-180`, `label` the locale's "back", `onclick` the step's
destination. The walk's `onBack` prop becomes the one route-level handler that decides between
`goto(THE_WAY_IN)` on `connect` and `step = previous` on `name`, and the walk's third step draws
no corner (spec requirement 1, amended 2026-09-13); the join screen's `onPasteAnother` is renamed
`onBack` and the route gives it the same shape. `startup-error.svelte` is the model. *This said
every step, and `step = previous` elsewhere; the third step's back re-entered the step that
created the organization.*

## Components

| Part | Becomes responsible for |
| --- | --- |
| `layout/startup.ts` | `switchWorkspace(id)`; nothing else changes |
| `layout/startup-ports.ts` | one new port, `cache.dropUndrawn`; `organization.openWorkspace` and `cache.invalidateAll` exist |
| `layout/component/workspace-menu.svelte` | the list of `session.workspaces` with the open one marked, `onSwitch(id)`; the invite and workspace rows call `openOrganizationDialog`, or draw refused with a sentence; no `LockIcon` |
| `layout/component/sidebar.svelte` | passes `session.workspaces`, the open `workspace.remoteId`, `canInvite`, `canCreateWorkspace` and `onSwitch` into the menu |
| `layout/component/organization-dialogs.svelte` | new: mounts the two `FormSurface`s, owns their mutations, reads `organizationDialog` |
| `organization/dialogs.svelte.ts` | new: the open state and its two functions |
| `organization/component/invite-form.svelte` | the fields and result panel inside a heavy `FormSurface`; the page no longer holds it inline |
| `organization/component/workspace-fields.svelte` | new: the one name field with glyph |
| `organization/workspace-form.ts` | new: the schema factory |
| `organization/component/workspaces.svelte` | the list only, and a control that opens the dialog for the owner |
| `routes/organization/+page.svelte` | lists and openers; loses `useCreateWorkspace`, `useInviteMember`, `invited`, `copied` and `create` |
| `organization/setup.ts` | `SETUP_STEPS` is `connect`, `name`, `workspace`; `SetupField` gains `workspace`; `fieldsPresented` and the vocabulary guard keep their meaning |
| `organization/component/setup-walk.svelte` | three steps with corner back, position line, connect list, third step on the shared fields; `done` and the link go |
| `routes/organization/new/+page.svelte` | reads `holdsTursoAuthority` to open `connect` as granted; the third step's create calls the workspace mutation then `startup.standingChanged()` and `goto(THE_WAY_IN)` |
| `organization/component/join-screen.svelte` | corner back on every step, `onBack` replacing `onPasteAnother`; glyphs |
| `layout/component/startup-sign-in.svelte` | the held organization's name, username and password fields with glyphs, `onSignIn(username, password)`, a disconnect link while signed out. *This said the radio-group picker, then the select; both withdrawn 2026-09-13* |
| `tauri/src/sync/store.rs` | `organization: Option<HeldOrganization>` replaces `organizations` |
| `tauri/src/organization/store.rs` | `username_sealed` on `member`; the invitation without its sealed half; `members()` reads the new column |
| `tauri/src/organization/{join,invite,setup,session,link}.rs` | sign-in by username, connect, forget, validate and rename, the owner's username at creation, the link without an invitation half |
| `tauri/src/organization/command.rs` | `organization_connect`, `organization_disconnect`, `member_rename`; `organization_sign_in(username, password)`; `organization_join` and `organization_restore` removed; the forget on first `organization_state_get` |
| `platform/host.ts`, `platform/tauri.ts`, `organization/router.ts`, `api/context.ts` | the new and changed commands and types |
| `organization/component/join-screen.svelte`, `routes/organization/join/` | the connect screen |
| `organization/component/{invite-form,members,invitations,identity}.svelte` | username in, email and display name out; the result panel's third copy; a rename dialog on the members row |
| `layout/component/account-menu.svelte` | initials from the username |
| `layout/component/startup-no-workspace.svelte` | the shared fields and a verb glyph; owner-only sentence unchanged |
| `organization/component/change-password-form.svelte` | field glyphs and a verb glyph |
| `organization/query.ts` | `useCreateWorkspace` keeps its explicit-client parameter; nothing moves |

## Interfaces

- `startup.switchWorkspace(workspaceId: string): Promise<void>`, a no-op while
  `isSigningIn` or already loading; resolves once `ready` or `error` is set.
- `workspace-menu.svelte` props: `{ workspaces: OrganizationWorkspace[]; openId: string | null;
  memberCount: number; canInvite: boolean; canCreateWorkspace: boolean; refusal: { invite:
  string | null; workspace: string | null }; onSwitch: (id: string) => void }`. The refusal
  sentences are composed by the sidebar from the locale, so the menu draws and never decides.
- `setup-walk.svelte` props lose `created`, `linkCopied`, `onCopyLink`, `onContinue` for the done
  step; gain `holdsTursoAuthority: boolean` and `onCreateWorkspace(name): Promise<void>`;
  `onBack` stays and now fires on `connect` too.
- `join-screen.svelte`: `onPasteAnother` becomes `onBack`, fired on every step.
- `organizationDialog.open`, `openOrganizationDialog('invite' | 'workspace')`,
  `closeOrganizationDialog()`.
- Strings: `layout.workspaceMenu.{switchTo, open, inviteRefused, workspaceRefusedOwner,
  workspaceRefusedAuthority}`, `organization.setup.{workspaceTitle, workspaceDescription,
  position, back}`, `organization.setup.connect{Group, Account, Succession}` as the three
  shortened items, `organization.join.back`, in `en` and `ar`. `setup.doneTitle`, `setup.doneDescription`,
  `setup.linkLabel`, `setup.notYetSent` and `join.pasteAnother` are removed with their step;
  `setup.copyLink` and `setup.linkCopied` stay, read by the invite form and the organization link.

## Technical Approach

The order is by dependency, then by what a person can see soonest.

1. **The shared workspace form** (`workspace-form.ts`, `workspace-fields.svelte`), because the
   walk's third step and the dialog both need it and neither should be built on a form the other
   later replaces. The no-workspace surface takes it in the same change, since it is the third
   place that draws the same field.
2. **The walk**: steps, position line, connect list, third step, `holdsTursoAuthority`, the
   corner back on both walk steps. One ticket, because `setup.ts`, the component, the route, the
   strings and both tests move together and a walk half-moved is unusable.
3. **The join screen and the wall**: corner back on every join step; the wall's glyphs. Two
   tickets, since neither depends on the other. *The wall's ticket was cut for the picker; it
   carries the glyphs alone since 2026-09-13.*
4. **The switcher**: `switchWorkspace` in `startup.ts` with its tests, then the menu and the
   sidebar. One ticket; the method without the menu is unreachable and the menu without the
   method has nothing to call.
5. **The dialogs**: the store, the host, `invite-form.svelte` into `FormSurface`, the
   organization page's sections as lists with openers, the menu rows going live. One ticket,
   after 4, because the menu rows land in the same file the switcher reshaped.
6. **The glyph vocabulary** on whatever is left: change-password, and any button or field the
   tickets above did not already carry. Last, so it sweeps the finished screens rather than
   being redone as each moves.

*Added 2026-09-13, for requirements 17 to 25; Rust first, because every screen reads a fact it
changes:*

7. **The username in the organization database**: the schema, `MemberFacts`, `create_organization`,
   `invite_member`, validation and uniqueness, every reader of `email` and `display_name` in Rust,
   and the session facts the frontend types read. One ticket; a database half-moved opens nothing.
8. **One organization on the machine**: the record, `organization_connect`, `forget`,
   `organization_disconnect`, the startup check for the old shape. One ticket.
9. **Sign-in by username**: `organization_sign_in`, the invitation without its half, the link
   without its half, `join` and `restore` removed, expiry at sign-in. After 7 and 8.
10. **Rename**: `member_rename` and its permission. After 7; small, its own ticket so 9 stays
    readable.
11. **The connect screen**, after 8. **The wall**, after 9. **The forms and lists reading the
    username** (the walk's `name` step, invite and its result, members, pending accounts, identity,
    the page's sentences), after 7 and 9. **The avatar**, after 7. Four tickets, since each is one
    screen family with its own test file.
12. **The second sweep**: both locales read for every string added, the first run by hand on the
    human's wiped machine, `cargo test`. Last.

Prototyping happens inside 2, 3 and 4 wherever a shape is in question, on screen against the
human's own organization, and the ticket says so as a constraint.

## Integration

- `routes/+layout.svelte` renders `organization-dialogs.svelte` inside the providers, guarded on
  `shellState.railIsUp && shellState.organization?.session`.
- `sidebar.svelte` already reads the organization state and the remote-sync state; the switcher
  reads `workspace.remoteId` as the open id from the same query the rail's name comes from, so
  the marker and the name cannot disagree.
- The `done` step's own strings go and nothing else reads them; `copyLink` and `linkCopied`
  are shared with `invite-form.svelte` and `organization-link.svelte` and stay (grep on
  2026-09-12). The organization page's `OrganizationLink` is where the link lives and is
  untouched.
- `shell-surface.ts`'s `OPENS_SIGNED_OUT` is unchanged: the first run's third step runs signed
  in, on the same address, because the `name` step signed the owner in.

## Migration

None, by the human's decision on 2026-09-13 (spec requirement 17): `remote-sync.json` changes
shape (`organizations` to `organization`) and the organization database changes schema
(`member.username_sealed`, the invitation without its sealed half), and a machine holding either
old shape forgets everything at startup and opens on the first screen. The organizations on Turso
built under the old schema are left where they are and cannot be opened by this build. *This said
nothing on disk changes shape, which held until requirement 17.*

## Testing Strategy

Each number is the spec's acceptance criterion.

1. `setup-walk.svelte.test.ts` and `join-screen.svelte.test.ts`: per step, exactly one
   `getByRole('button', { name: back })`, its click calling `onBack`, and none on `done`'s
   replacement; `grep` in the ticket's gate for the removed button and link.
2. Once, by hand, on the human's account with the browser consent left open; recorded in the
   ticket's notes.
3. `setup.test.ts`: `SETUP_STEPS` and the third step's one field; `fieldsPresented` is `name`,
   `password`, `workspace`, and the vocabulary guard still finds no slug, group, token or url.
   `startup.test.ts`: `standingChanged` after a create opens the one workspace and reaches
   `ready`. Once by hand for the whole first run.
4. `setup-walk.svelte.test.ts`: the position line's text per step, both locales.
5. `setup-walk.svelte.test.ts`: three `li`, each with an `svg`, the dashboard link inside the
   first, no `p` outside the list; a word count over `en` in `setup.test.ts` against the three
   old sentences kept as a literal in the test.
6. `setup-walk.svelte.test.ts` with `holdsTursoAuthority: true`: the granted callout, continue
   and disconnect present, and `onConnect` never called.
7. `startup-sign-in.svelte.test.ts` with two organizations: the select naming the first, no
   `[role=radio]`, the password field present; and the unlock's glyph and the password field's
   muted addon. *This said two `[role=radio]` rows and no `select`; amended 2026-09-13.*
8. `startup-no-workspace` cases already in `startup-sign-in.svelte.test.ts`: the addon and the
   button glyph.
9. A new `workspace-menu.svelte.test.ts`: rows equal to `workspaces`, the marker on `openId`,
   selecting another calls `onSwitch` with its id. `startup.test.ts`: `switchWorkspace` drops
   the undrawn queries and invalidates the rest, calls `openWorkspace` with the id, runs the
   stages, sets `ready`, and a throwing open sets `error`. Once by hand between the human's two
   workspaces.
10. `workspace-menu.svelte.test.ts`: with `canInvite` false the row is `aria-disabled` and
    carries the refusal sentence; `grep -c LockIcon` is zero.
11. `workspace-menu.svelte.test.ts`: rerendering with a new `openId` keeps one
    `[data-workspace-menu]`. (The spec named a sidebar test; none exists, and the menu's own test
    is the check.)
12. `invite-form.svelte.test.ts` renders the dialog open and asserts the fields and, with
    `invited` set, the result panel; `grep -c "<form" routes/organization/+page.svelte` is zero;
    `workspace-menu.svelte.test.ts` asserts the two rows call the openers. (The spec named an
    organization page test; routes are not rendered under vitest here, and the grep is the
    check.)
13. `setup.test.ts` imports the schema factory and asserts the over-limit message equals the one
    the dialog's test reads.
14. Each screen's component test asserts `button[type=submit] svg` or the named button's `svg`;
    the continue arrow's class contains `rtl:rotate-180`.
15. Each screen's component test asserts `[data-slot=input-group-addon] svg` before the named
    input and the addon's class contains `text-muted-foreground`.
16. The gates, in each ticket.
17. Rust: a `RemoteSyncStore` deserialised from JSON carrying two `organizations` triggers
    `forget`; a replica created with the old `member` schema triggers it; after either the data
    directory holds no `org-*` or `ws-*` file and the record is default. `sync/store.rs` and
    `organization/mod.rs` tests on a temporary directory.
18. `join-screen.svelte.test.ts`: `paste` to `inspecting` to `onConnect(link)`; no password
    field on any step; `grep -c "restore" join-screen.svelte` is zero. Rust: `connect` writes the
    record with `member_id: None` and opens no vault.
19. `join.rs` (or `session.rs`) tests over a store with two members: right pair opens; wrong
    password, unknown username, and the other member's password each refuse with one sentence;
    a member with an open invitation has it consumed and `must_change_password` set; a lapsed
    invitation refuses by name.
20. Rust: `forget` on a temporary data directory holding an organization and two workspace
    replicas leaves none and clears the authority (the keyring behind a fake). Component tests:
    the wall's disconnect and the page's each open the confirm and call the port on confirm.
21. Rust: `validate_username` table test over the limits and the character set; uniqueness
    against a store with `alice` refuses `Alice`; `create_organization` refuses an invalid owner
    username. The walk's and the invite dialog's tests read the same message.
22. `invite-form.svelte.test.ts`: inputs `username`, `role`, the workspace checkboxes, no `email`
    or `displayName`; the result renders three copy controls.
23. Rust: rename by the owner re-signs and the members read shows it; rename to a taken name
    refuses; a member session refuses. `members.svelte.test.ts`: the rename row opens the dialog.
24. `account-menu` and `members` tests: the avatar fallback text is the first two characters of
    the username, upper-cased.
25. The strings, asserted in the organization page's section tests in both locales.

## Technical Risks

- **Deleting a replica the process still holds open.** `forget` runs with the vault closed and
  the workspace database released; on Windows a file still open cannot be deleted, so `forget`
  closes through the same path sign-out and `open_database` use and reports a file it could not
  remove rather than pretending. First sign: `org-*.db` surviving a disconnect.
- **The startup check reads a schema before the wall.** `PRAGMA table_info(member)` and
  `PRAGMA table_info(invitation)` on the held replica are local reads; they run before any
  pull, so an unreachable remote does not stop the check. A replica missing entirely counts as
  the old shape too, and so does one with usernames and the invitation's sealed half, the shape
  between tickets 10 and 11.
- **`accountInitials` on a username with one character.** Requirement 21's floor is three, so
  it cannot happen for a valid row; the helper still pads rather than throwing.

- **A switch while a sync is in flight.** `startWorkspaceSyncManager` may report a result for the
  old workspace after the cache is cleared. `applySyncOutcome` re-reads the remote-sync state,
  which by then names the new workspace, and a `received` outcome runs `announceReceived`, a
  reconcile over whatever is open; harmless, but it is a reconcile the new workspace did not
  need. The outcome therefore carries the workspace the dispatch ran for, read before it ran,
  and the handler drops a result whose workspace is not the one now open; the startup test
  covers a late outcome arriving after `ready`. First sign without it: a "received rows" toast
  right after a switch. *This said a flag the handler reads. A flag cannot tell a late report
  from a fresh one once `ready` is set again, so ticket 05 put the workspace on the report.*
- **The radio group inside the wall's `form`.** *Withdrawn with the picker on 2026-09-13; the
  select binds `organizationId` as it did before this effort.*
- **`FormSurface` under the sidebar's drawer breakpoint.** A heavy form is an edge sheet, and the
  sidebar presents as a drawer below `md`; both are `Dialog`s and stack by z-order. First sign:
  the invite sheet opening under the drawer on a narrow window. Checked by hand at 700px.
- **The walk's third step and `standingChanged`.** After the create, `#hasWorkspace` opens the
  workspace and `#enterApplication` runs; the route must `goto(THE_WAY_IN)` before or during
  that, or the application draws under `/organization/new`, which `OPENS_SIGNED_OUT` allows and
  the shell would keep. The route calls both in the order the `done` step's `next()` does today.

## Constraints and notes of each ticket

### 01 · refactor(organization): the workspace form is one definition

**Constraints.**

- **Read [[efforts/824-the-way-in-and-the-workspace-control-are-redesigned/spec]], *The workspace form is one definition*.** One Svelte component is not the shape;
  the schema and the fields are.
- **The no-workspace surface stays dumb**: props and callbacks, rendered in its test with no
  provider, as `startup-sign-in.svelte.test.ts` renders it today. The mutation stays in the
  layout, which hands it the query client (#823).
- **[[rules/interface]], *Validation errors*: the field glyph is not the error glyph.**
- **A changeset rides with the change**, against `@rentable/desktop`.

**Notes.** Lands first because tickets 02 and 06 both build on it, and a form either of them wrote first
would be replaced by the other.

Landed 2026-09-12. Two things the build found, neither taken here: a superforms SPA submit cannot
be fired under the desktop's vitest runner (`use:enhance` reaches SvelteKit's `applyAction`, which
needs a kit client root the runner never mounts), so tickets 02 and 06 pin the schema rather than a
rendered submit; and `organization/router.ts` bounds `workspace.create` with
`ORGANIZATION_NAME_LIMIT` rather than `WORKSPACE_NAME_LIMIT` (both 120 today).

### 02 · feat(organization): the walk ends inside the first workspace

**Constraints.**

- **Read [[efforts/824-the-way-in-and-the-workspace-control-are-redesigned/spec]]**, *The connect step is a list*, *Back is SurfaceAction in the corner slot*, and the
  last technical risk on the third step and `standingChanged`.
- **The look is settled on screen, on the human's own account.** The connect list's glyphs and
  the position line are prototyped in the running application and judged there; ask before
  driving the app (the human is at the machine).
- **Cite the reference where it decides something**: *Supercharge the defaults* (p.220) on the
  list; *Balance weight and contrast* (p.56) on the field glyph.
- **The walk stays on `StandaloneSurface`, tone neutral** ([[rules/interface]], *Application
  surfaces*).
- **819's criterion 3 keeps its meaning**: the vocabulary guard in `setup.test.ts` is what holds
  it, and a workspace name is a person's own word, not a Turso detail. Say so in the test.
- **A changeset rides with the change.**

**Notes.** One ticket rather than four because `setup.ts`, the component, the route, the strings and both
tests move together, and a walk half-moved is unusable.

Landed 2026-09-12 with two boxes open for the human at the machine: back during a pending consent, and the whole first run. Raised, not taken: the wall's password glyph is `key-round` and the join screen's is `lock` (07's sweep picks one); on a true first run the state query has no cache, so a machine holding authority shows the connect button for a tick before flipping to granted, and `startup.snapshot.organization.holdsTursoAuthority` would avoid it; `useDisconnect` now invalidates the organization state, as `useReconnectAuthority` already did, or a walk opened granted would keep reading the authority as held after it was given back.

**Review, 2026-09-13.** Two findings landed here. The third step's back is gone (above). And the
organization state query, which the walk reads for `holdsTursoAuthority`, is invalidated the
moment the consent poll turns granted, so a person who connects, returns to the wall and comes
back opens the walk granted at once rather than after the query's own refetch; the review had
traced one round trip on which the connect button drew first. The second round moved that
invalidation from a `$effect` in the route into `useConsentResult`'s own `queryFn`, beside every
other invalidation of the state key. A consent finished after the person has already left the
walk reaches no poll, so that sub-case still costs the one round trip; recorded, accepted.

**Closed by the human on 2026-09-13** with the by-hand criterion above unwalked, to merge and rethink the whole experience; the box stays open because nobody checked it, and the status says the ticket is no longer being worked.

### 03 · feat(organization): the join screen turns back

**Constraints.**

- **Read [[efforts/824-the-way-in-and-the-workspace-control-are-redesigned/spec]], *Back is SurfaceAction in the corner slot*.**
- **Nothing about what the link does changes**: inspecting, joining and restoring keep their
  calls; only where the screen can go and what its controls carry.
- **A changeset rides with the change.**

**Notes.** Landed 2026-09-12. `unreachable` is a step kind neither the spec's requirement 1 nor this ticket
names, and it carried the same link; it takes the corner back to `paste` under "every step that
has somewhere to go". The old password and restore links were disabled while busy and the corner
back is not, since a disabled way past is a trap; a back mid-derivation lands on `paste`, and a
join that then completes still navigates to `THE_WAY_IN`. The generator also refreshed six
`@param` types and one quoted key in `i18n-types.ts` that the committed file had drifted from;
the run is idempotent. `back-glyph.svelte` (the arrow with `rtl:rotate-180`, since `SurfaceAction`
sets its icon's class itself) and `tests/providers.svelte` are seams ticket 02 shares.

**Review, 2026-09-13.** The correctness review found that an inspection in flight outran a back:
`inspect()` wrote its answer over whatever step was current, so a person who pressed back to the
field while the organization was being opened over the network was moved forward again when the
answer landed. The route now writes the answer only over the wait it was asked for, `inspecting`
on that link. Fixed here. The second round added the
case of the same link pasted again while its first inspection is out: only the latest inspection
begun writes its answer.

### 04 · refactor(layout): the wall carries the vocabulary

**Constraints.**

- **The wall's shape is the human's, settled 2026-08-20** (the component's own comment). Nothing
  on it moves but the glyphs.
- **A changeset rides with the change.**

**Notes.**

**This ticket was cut as feat(layout): the wall picks an organization**, requirement 7 as first
written: several organizations as radio rows carrying name and role, the password field under
the group, built and seen on screen on 2026-09-12 against the human's two joined organizations
(both named `rentable`, both `owner`). On 2026-09-13, testing the effort from the run worktree,
the human said the organization login page felt off and gave the order the way in should take:
connect to an organization once, one signed in to at a time, then a login page of username and
password, then the organization's workspaces. Choosing between organizations is a page before the
wall in that picture, not a list on it, and they chose to withdraw the rows from this effort
rather than merge them and redraw later. A commit on top of the effort's history takes the rows
and their tests out, since the branch is not rewritten once pushed; the select 819 left is what
several organizations show, and the glyphs are what remains of the ticket. The wider picture is recorded under the spec's Out of Scope, for a `/specify` of its own.

The finding from the capture, that two organizations with one name cannot be told apart, goes
with the rows: it is that later effort's, where the organizations are listed.

### 05 · feat(layout): the rail switches workspaces

**Constraints.**

- **Read [[efforts/824-the-way-in-and-the-workspace-control-are-redesigned/spec]], *A switch runs the sign-in path*, and the first technical risk.** Rust is untouched.
- **The invite and new-workspace rows are not this ticket's**: leave them as they are, padlock and
  all, for ticket 06, which lands on this file after it. Do not remove `LockIcon` here.
- **The list's look is settled on screen** against the human's two workspaces; ask before driving
  the app. The menu's ClickUp shape (workspace at the top, actions under it, the way to make
  another at the foot) is the human's from 2026-08-20 and the list goes inside it.
- **A changeset rides with the change.**

**Closed by the human on 2026-09-13** with the by-hand criterion above unwalked, to merge and rethink the whole experience; the box stays open because nobody checked it, and the status says the ticket is no longer being worked.

### 06 · feat(organization): invite and new workspace are dialogs

**Constraints.**

- **Read [[efforts/824-the-way-in-and-the-workspace-control-are-redesigned/spec]], *The two dialogs mount once, in the shell*, and the third technical risk.**
- **[[rules/interface]], *Form surface*: the weight is declared, not measured.** Invite is heavy;
  new workspace is light.
- **Who may do what is the session's** ([[rules/credentials]]): `inviteMember` for the invite,
  owner with `holdsTursoAuthority` for the workspace, and Rust refuses again regardless. The
  refusal sentences are composed in the sidebar from the locale; the menu draws and never decides.
- **A changeset rides with the change.**

**Notes.** Landed 2026-09-12 with the 700px box open for the human at the machine. bits-ui writes `aria-disabled="false"` from its own `disabled` prop over an attribute set on `DropdownMenu.Item`, so ticket 05's inert rows never carried `aria-disabled="true"` in the DOM; the refused rows here are drawn through the primitive's `child` snippet, which carries it and keeps keyboard order. Raised, not taken: `layout.noWorkspace.ownerOnly` now reads under a populated workspaces list and its wording is ticket 07's; a pre-existing superforms duplicate-form-id warning in `setup-walk.svelte.test.ts`.

**Review, 2026-09-13.** Three findings landed here. The invalidation of the organization state
after a create moved from the host into `useCreateWorkspace`'s own `onSuccess`, where every other
invalidating mutation in `organization/query.ts` does it; the root layout's caller hands the
client in and the host reads it from context, and the hook takes either. The page's create opener
is gated as the rail's row is, owner and `holdsTursoAuthority`, rather than owner alone, so a
restored owner without the authority is not offered a create the shell refuses. And the host keys
both surfaces on the locale, since each builds its validation messages when it is built and the
host is built once per session.

**Closed by the human on 2026-09-13** with the by-hand criterion above unwalked, to merge and rethink the whole experience; the box stays open because nobody checked it, and the status says the ticket is no longer being worked.

### 07 · refactor(organization): the vocabulary is swept

**Constraints.**

- **Cite *Balance weight and contrast* (p.56)** on any glyph whose colour is chosen here.
- **Every glyph is Lucide or Tabler where each is already used**; no third set.
- **A changeset rides with the change** only where a screen changes visibly; a test-only sweep
  needs none.

**Notes.** Last, so it sweeps finished screens rather than being redone as each moves.

**The sweep, 2026-09-12.** Three things were bare or at odds: the change-password form had plain inputs and a bare button; the join screen led its password fields with `lock` while the wall and the walk led theirs with `key-round` (the key is the field's subject and the open lock is the unlock verb, so the join screen took the key); and the workspaces section on the organization page said the no-workspace surface's sentence, which speaks of the first workspace, under a list that already held some, so it says the rail menu's owner sentence instead. `setup.linkLabel`, the one string of the retired done step still read, moved beside its reader as `organization.dashboard.linkLabel` in both locales.

**The locale read.** Every string the effort added, English against Arabic: `layout.workspaceMenu.{switchTo, open, inviteRefused, workspaceRefusedOwner, workspaceRefusedAuthority}`, `organization.setup.{position, connectGroup, connectAccount, connectSuccession, workspaceTitle, workspaceDescription, back}`, `organization.join.back`, `organization.dashboard.{emailInvalid, nameRequired, linkLabel}`. Each Arabic string says what its English says, in the neighbouring strings' register (imperatives addressed to the reader, Turso and rentable kept as names, Arabic-Indic digits through the number formatter on the position line); `open` is feminine to agree with مساحة العمل, the noun it marks. Nothing was corrected. Removed with their step: `setup.{groupPreparation, accountCreation, succession, doneTitle, doneDescription, notYetSent}` and `join.pasteAnother`.

**Review, 2026-09-13.** Four standards findings landed here as part of the sweep. The
placeholder `DesignStrings` fixture that five test files each wrote out is one module,
`design/tests/strings.ts`, as the testing rule asks of a fixture for a declared interface. The
explicit `aria-hidden` on addon glyphs went, since `@lucide/svelte` sets it by default and four
files had it where two did not. The wall's citation of *Balance weight and contrast* takes the
italic form the other citations use. And the connect list's glyph is centred on the sentence's
first line by a `h-5` box rather than an `mt-0.5` off the spacing ladder. The second round found the
page's workspaces section saying the owner sentence to an owner whose machine lacks the
authority, once its opener was gated as the rail's row is; the section takes the refusal
sentence composed by the page, the two the sidebar composes, and draws it without deciding.

### 08 · refactor(design): the input group matches the owned input

**Constraints.**

- **The package changes here and only here.** No slot, no prop, no variant: the root's classes
  and the inner input's height. The spec's *Constraints* names this exception and its reason.
- **No changeset names `@rentable/design`** (`references/changesets`); the change a user sees is
  described against `@rentable/desktop`.

**Notes.** Raised by the human on 2026-09-12 after the first capture of the wall on the effort's tip, when
the password field through `input-group` sat beside a pill button and an owned input and matched
neither. The two consumers already landed (tickets 01 and 04) inherit it without a change.

**Closed by the human on 2026-09-13** with the by-hand criterion above unwalked, to merge and rethink the whole experience; the box stays open because nobody checked it, and the status says the ticket is no longer being worked.

### 09 · feat(organization): an account is a username

**Constraints.**

- **Read [[efforts/824-the-way-in-and-the-workspace-control-are-redesigned/spec]], *An account is a username*.**
- **[[rules/credentials]]**: the username is sealed under the content key like the email it
  replaces; nothing about a member is readable from a row without an open vault.
- **No migration** (spec requirement 17): the schema changes in place; ticket 10 is what forgets
  the old shape.
- **A changeset rides with the change.**

**Notes.** Landed 2026-09-13. Five things a later reader needs, each inside the plan's bounds:

- **The uniqueness check has the shape ticket 12 calls**:
  `invite::refuse_taken_username(store, session, username, except: Option<&str>)`, where `except`
  is the member id whose own row is not counted, so a rename can keep a username under another
  case. An invitation passes `None`. Both sentences are constants beside it, `USERNAME_RULES` and
  `USERNAME_TAKEN`, so ticket 15's shared schema can repeat the first word for word.
- **`create_organization` validates the shape only.** The owner is the first member, so nobody
  holds the username yet and there is no store to compare against; uniqueness is an invitation's
  and a rename's.
- **`join::restore` lost its empty-identifier allowance.** It let an empty email pass for the
  owner, whose row carried none; every row names its member now, so an empty username is refused
  like a wrong one. The function goes with ticket 11 either way.
- **The frontend bridge until ticket 15.** The walk's `name` step collects no username yet, so
  `routes/organization/new/+page.svelte` sends `username: ''` and the router refuses it before
  the host is reached (`USERNAME` in `organization/router.ts`, min 3, max 32, the character set);
  the walk cannot create an organization until ticket 15 adds the field. The invite form's two
  fields became one `username` field under the existing `common.labels.name` label and
  `nameRequired` message, with no new string; the email and secondary-line renderings in the
  account menu, identity block and both members lists are gone rather than pointed at the
  username twice. `dashboard.email` and `dashboard.emailInvalid` are now unread strings for
  ticket 15 to retire.
- **Building in this worktree.** The worktree's path pushes `link.exe`'s output past Windows'
  260-character limit (265 for a build-script executable), so every cargo command here needs
  `CARGO_TARGET_DIR` pointed somewhere short; the gates above were run with it in the session's
  scratchpad. Clippy's five warnings are all pre-existing and outside the organization module.

### 10 · feat(organization): a machine holds one organization

**Constraints.**

- **Read [[efforts/824-the-way-in-and-the-workspace-control-are-redesigned/spec]], *One organization on a machine*, and the two technical risks on deleting an open
  replica and on the startup check.**
- **The frontend's one confirm is ticket 13's and 14's**; the command asks nothing.
- **A changeset rides with the change.**

**Notes.** Landed 2026-09-13. What a later reader needs, each inside the plan's bounds:

- **`organization_disconnect` was already a command name**, the consent's own disconnect in
  `sync/command.rs`, which the setup walk's `consent.disconnect` procedure reached through
  `host.organization.disconnect`. That command is now `organization_consent_disconnect` and the
  host port `consentDisconnect`, beside `consentBegin` and `consentResult`; the router procedure
  `consent.disconnect` and the walk are unchanged. The name the plan gives the forget belongs to
  the forget: `organization_disconnect` returns the state, and `host.organization.disconnect`
  with it. `host.organization.connect(link)` sits beside it. Both are router procedures
  (`connect`, `disconnect`, public) and nothing on a screen calls either yet; `startup-ports.ts`
  is untouched until tickets 13 and 14 wire them.
- **The old shape's list stays on the record until the check has read it.**
  `RemoteSyncStore.organizations_of_the_old_shape` is the `organizations` key, read as raw JSON
  values and written back while non-empty (`skip_serializing_if`), because `RemoteSync::new`'s
  `reconcile` commits on a first launch and a field dropped on read would have erased the one
  sign before `organization_state_get` ran. `forget_organization` clears it, and a record of the
  new shape never carries the key (`sync/store.rs` test).
- **The check runs once per launch through `AppState.old_shape_check`**, a `tokio::sync::OnceCell`
  that `state_of` in `command.rs` initialises; every command that answers with the state goes
  through `state_of`, so the check is made before any of them. A check that failed leaves the
  cell empty and the next read tries again. The three signs and their sentences are
  `forget::OldShape`, returned by `forget_old_shape` so a test reads the reason the diagnostic
  (`organization.forgotten.oldShape`) carries.
- **`forget` empties `turso_organization` as well** as the three fields the plan names, since
  the spec's requirement 20 says the record is emptied and the slug is a fact about a consent
  the same call clears; `organization_reconnect_authority` and the walk both rediscover it. It
  also drops the in-memory workspace credential and both refusals. It leaves the workspace
  engine released (`db.disconnect()` and no reconnect), which is the state a launch is in before
  the wall on a machine that holds nothing; the frontend after a disconnect goes to the nothing
  screen and does not call `bootstrap` (ticket 13 and 14). The sweep is by name, every
  `org-*.db*` and `ws-*.db*` under the data directory, and a file that will not go is named in
  an `Io` error after the record and the authority are already cleared.
- **`sign_in` refuses a record with no member** (`PreconditionFailed`, "holds ... and no member
  in it yet") until ticket 11 replaces it with the username lookup; `organization_sign_in` keeps
  its `(organization_id, password)` signature and refuses an id the machine does not hold.
  `join` and `restore` write `HeldOrganization` with `Some` member and role and replace the
  record rather than pushing to a list. `create_organization` writes the owner the same way.
- **`connect` verifies the organization row alone**, its id and its `verifying_key` column
  against the link's, as the plan says; the signed chain is verified at sign-in as it always was.
  It refuses through `connect::refuse_while_held`, which the command also calls before decoding
  the link so a held machine never reaches the network.
- **The wall still takes `organizations: HeldOrganization[]`**; `+layout.svelte` wraps the one
  held organization in a list, and `roleLabel` reads a `null` role as nothing. The select over
  several and its test stay until ticket 14 redraws the wall around the one. 819's session test
  for two organizations on one machine became a test over two stores, since the record cannot
  hold two.
- **A test builds the whole `AppState`** (`forget.rs`, `state_over`) over a scratch directory,
  the way `lib.rs` does, with the keyring behind `consent.rs`'s test store and its turn taken;
  a later ticket that needs a command's whole path can copy it.
- **Building here.** `CARGO_TARGET_DIR` pointed at the session scratchpad, as ticket 09 noted;
  clippy's five warnings are the same five pre-existing ones outside the organization module.

### 11 · feat(organization): signing in is username and password

**Constraints.**

- **Read [[efforts/824-the-way-in-and-the-workspace-control-are-redesigned/spec]], *Signing in is username and password*.**
- **[[rules/credentials]]**: one sentence for every refusal that could tell a username from a
  password; the cost of trying every vault is the spec's constraint, not something to index
  around.
- **A changeset rides with the change.**

**Notes.** Built 2026-09-13. What a later reader needs, each inside the plan's bounds:

- **The shapes.** `organization_sign_in(username: String, password: String) -> OrganizationState`;
  it refuses a machine holding nothing with `PreconditionFailed` before any replica opens. The
  sign-in is in two halves: `session::sign_in_by_username(store, held, username, password,
  credential) -> MemberSession` finds the row (one Argon2id derivation per non-removed member,
  then the sealed username against the typed one, trimmed and lower-cased) and refuses all three
  cases with `Forbidden`, "the username and password do not open a place in {name}";
  `join::admit(store, machine, held, username, password, credential, now) -> MemberSession` is
  the wall's whole act: it calls the first, spends an unconsumed invitation naming the member
  (consume, push, `organization.invitation.consumedNotYetSent` where the push stays local) or
  refuses a lapsed one with "the invitation to {name} has lapsed; ask whoever invited you for a
  new one", then writes the record with `member_id` and `role` filled and commits. The command
  calls `admit`. `session::sign_in(store, held, password, credential)` stays as the sign-in of a
  record that already names its member, which `organization_create` and every test fixture use;
  the two share `open_session`, so there is one unsealing.
- **`Invited` is exactly** `{ member_id, invitation_id, username, join_link, generated_password,
  expires_at, unreachable_workspaces }`, camel-cased across the boundary (`memberId`,
  `invitationId`, `username`, `joinLink`, `generatedPassword`, `expiresAt`,
  `unreachableWorkspaces`). `join_link` is the organization's own link, byte for byte what
  `organization_link` mints, and a reissue hands the same link and the row's existing username
  with a fresh password. The two existing names were kept rather than renamed to `link` and
  `password` so `invite-form.svelte` (ticket 15's) kept compiling untouched; ticket 15 draws the
  three and may rename.
- **The invitation's signature covers `id`, `member_id` and `expires_at`**, the sealed payload's
  place taken by the member it named; `authority::INVITATION_DOMAIN` is `...invitation.v2` so a
  `v1` signature cannot pass over the new preimage by accident. `InvitationRecord` is
  `{ id, member_id, expires_at, consumed_at, created_at }`; the table lost `sealed_payload`,
  `kdf_salt` and `kdf_params`. `vault.rs` lost `SealedInvitation`, `seal_invitation`,
  `open_invitation`, `INVITATION_SECRET_BYTES` and its invitation HKDF domain; `link.rs` lost
  `invitation`, `InvitationHalf`, `for_invitation` and `invitation_secret`.
- **`LinkStanding` is kept whole, with `None` the only value produced.** `join::inspect(store,
  link)` (it no longer takes `now`) verifies the member rows against the pinned key and answers
  `LinkStanding::None`; the four invitation variants are documented as unconstructed on both
  sides. Shrinking the enum would have broken `join-screen.svelte`, which reads all five in the
  `refused` step and is ticket 13's file, in flight beside this one; the redraw that drops the
  steps is the one that retires the values, and `LinkFacts.standing` with them if nothing reads
  it after.
- **The frontend, and what the ticket names that the repository does not carry.**
  `host.organization.signIn(username, password)`; `join` and `restore` are gone from `host.ts`,
  `platform/tauri.ts`, `platform/tests/testing.ts`, `startup.ts` (`joinByLink`, `restoreByLink`
  and their ports), `startup-ports.ts` and the startup test harness. `organization/router.ts`
  never carried a sign-in, join or restore procedure (the wall reaches the host through the
  startup ports, not tRPC), and `organization/join.ts` holds the connect screen's steps and no
  call, so neither file changed; the criterion names them from the plan's sentence about
  callers, and the callers were the files above.
- **Two screens compile on stubs until their tickets.** The wall (`routes/+layout.svelte`) hands
  `startup.signIn('', password)` with a comment naming ticket 14: it has no username field yet,
  so every unlock is refused with the one sentence until 14 redraws it, the same bridge ticket 09
  left the walk on. The connect screen's route (`routes/organization/join/+page.svelte`) has
  `onJoin` and `onRestore` as no-ops with a comment naming ticket 13; the component and its test
  are untouched.
- **A finding, raised and not taken: a revoked invitation no longer stops the handed password.**
  The plan's *Expiry at sign-in* says a revoked invitation "reads `removed` on the row already";
  it does not. `revoke_invitation` deletes the invitation row and leaves the member row, its vault
  under the generated password and `must_change_password` set, so a person holding that password
  signs in by username and is asked to choose their own. Under 819 the same person could do it
  through restore with the organization's link, so nothing regressed, and the ticket's enumerated
  refusals are built as written. If revoke is to end a pending account, the sign-in should refuse
  a member with `must_change_password` and no invitation row ("the invitation to {name} was
  revoked; ask whoever invited you for a new one", the sentence 819's join used), or revoke
  should write the row `removed`; either is a decision for the plan, not this ticket.
- **A second finding: the startup shape check does not see this schema change.** `forget.rs`
  reads `member.username_sealed` alone; a replica built between tickets 10 and 11 keeps the
  three `NOT NULL` invitation columns under `CREATE TABLE IF NOT EXISTS`, and every invite write
  on it fails. Nothing is published and the human's machine holds the pre-09 shape, which the
  check already forgets; a `PRAGMA table_info(invitation)` for `sealed_payload` would close it.
- **`command::sign_out(app_state)` is the sign-out**, called by `organization_sign_out` and by
  `forget` where it duplicated the two lines; `join.rs` drives it over a whole `AppState` (the
  `state_over` fixture copied from `forget.rs`, as [[rules/testing]] has fixtures copied) to
  assert the record survives.
- **The live restore test** (`restore_live_...`, admitted under the sixth property in
  [[rules/testing]]) now connects machines B and C by the link and admits by username; it
  compiles and was not run ([[references/turso]], *Never run*).
- **[[contexts/desktop/organization]]'s *Link* paragraph** was corrected in the same breath: one
  link, no invitation half.
- **Building here.** `CARGO_TARGET_DIR` pointed at a short directory under the session
  scratchpad, as tickets 09 and 10 noted; clippy's five warnings are the same five pre-existing
  ones outside the organization module.

**Closed at integration, 2026-09-13.** The two findings the child raised were taken by the
orchestrator inside this commit: `join::admit` refuses a handed password whose member has no
invitation row at all, spent or open, with the one sentence `session::refused_by_name` now
holds for every refusal (a revoke deletes the row and nothing else, so the vault still opened);
and `forget::forget_old_shape` reads `invitation`'s columns too, so a replica with usernames and
the sealed half, the shape between tickets 10 and 11, is forgotten at startup. The plan's
"Expiry at sign-in" and the startup-check risk say so.

### 12 · feat(organization): an account can be renamed

**Constraints.**

- **Read [[efforts/824-the-way-in-and-the-workspace-control-are-redesigned/spec]], *An account is a username*.** The write follows `removal`'s row write.
- **[[rules/interface]], *Form surface*.**
- **A changeset rides with the change.**

**Notes.** Built 2026-09-13. What a later reader needs:

- **The act is `Administration::InviteMember`.** The plan's "owner or administrator" maps to any
  of the three acts an administrator carries; invite was chosen because making an account is
  what invite is (spec requirement 22) and a rename changes the one thing an invitation named.
  The router's `member.rename` is `permitted('inviteMember')` for the same reason.
- **`rename_member` returns `MemberFacts`**, read back through `invite::members` after the write,
  so what the command hands the frontend is what the list will draw; `useRenameMember` uses none
  of it and invalidates `keys.members`. The refusals in order: unsettled, the act, the caller's
  own row, the rules, not found, removed, taken.
- **The owner's row can be renamed by an administrator.** The spec names the row and not the role
  and refuses only the holder's own; nothing in the plan exempts the owner, and `verified` lets
  any live certificate sign any member row, so the Rust function refuses only self and the list
  draws the control on every row but the reader's own. If the owner's username is meant to be the
  owner's alone, that is a spec sentence nobody has written, and one line in `rename_member`.
- **The refusal sentence is `organization.dashboard.usernameRules`**, `USERNAME_RULES` word for
  word in English, and `members.svelte.test.ts` reads the constant off `invite.rs` and pins the
  two together. The invite form still refuses an empty username with `nameRequired` today; ticket
  15's shared schema should read `usernameRules` and the `username` label added beside it, and
  may fold `rename-member-dialog.svelte`'s own spelling of the rule onto that schema, which
  would leave the rule in Rust and the router only.
- **The dialog lives inside `members.svelte`**, not on the page as the removal dialog does,
  because the criterion asks the list's own test to open it; the mutation stays the page's,
  awaited through `onRename(memberId, username): Promise<void>` so the list closes the surface on
  success and leaves it open on what was typed otherwise. The row's action block is now gated on
  `member.id !== selfId`, with reset, remove and lock-out still under `member.role !== 'owner'`
  inside it, so nothing the other three offered moved. `members.svelte.test.ts` renders under
  `DesignProvider` now, since the mounted form surface reads the contract.
- **Building here** needs `CARGO_TARGET_DIR` on a short path, as ticket 09's notes say; the
  gates below were run with it under the session's scratchpad.

### 13 · feat(organization): the link screen connects

**Constraints.**

- **Read [[efforts/824-the-way-in-and-the-workspace-control-are-redesigned/spec]], *The connect screen*.**
- **A changeset rides with the change.**

**Notes.** Landed 2026-09-13. What a later reader needs:

- **The route calls the host's `tauri.organization.connect(link)` and not the router's
  `organization.connect` procedure**, as the inspection it replaces called `linkInspect`. The
  screen branches on the Rust code of a refusal, `invalidInput` (the `unreadable` step) against
  everything else (`unreachable`, with the sentence as detail), and the tRPC caller wraps a
  host rejection in a `TRPCError` whose `code` is `INTERNAL_SERVER_ERROR` and keeps the Rust
  code only on `cause` (`@trpc/server`, `error/TRPCError.ts`, `getTRPCErrorFromUnknown`). The
  router procedure ticket 10 added stays, unused by a screen; a caller that wants it reads
  `error.cause`. `startup.ts` gained no port: the plan's shape is the route running the connect
  and then `standingChanged()`, which was already enough, since `sync/admission.ts` reads any
  held organization with no session as `locked` and never looked at the member.
- **A connect that succeeds reaches the shell whatever step is on screen.** The corner back is
  live during the read, so a person may be at the field when the answer lands; a refusal is
  written only over the wait it was asked for (ticket 03's rule), but a success has already
  recorded the organization, so the route goes to the way in and calls `standingChanged()`
  regardless. Leaving it to the step would have left a machine holding an organization under a
  wall still reading `noOrganization`.
- **The screen's props are `step`, `onConnect(link)` and `onBack`.** `onOpenLink` became
  `onConnect`, since submitting the field and pressing try again are the same act now;
  `isJoining`, `errorMessage`, `onJoin`, `onRestore` and `onSignInInstead` went with their
  steps. `join.ts` lost `inspected` and every `LinkFacts` read, so ticket 11's trimming of
  `LinkStanding` touches nothing here. The primary reads `common.actions.connect` with the
  walk's `PlugIcon`; the join namespace keeps `title`, `description`, `linkLabel`, `reading`,
  `unreadable`, `unreachable`, `tryAgain`, `back`, the first four rewritten in both locales.
- **Raised, not taken.** A `rentable://` link the operating system hands to a machine that
  already holds an organization still lands on this screen (`+layout.svelte` navigates to
  `THE_JOIN` on every arriving link); `connect` refuses it as `preconditionFailed` and the
  screen shows that as `unreachable` with Rust's sentence. Where an arriving link should go on a
  held machine is the shell's question, not this screen's.
- `THE_JOIN`'s one-line comment in `layout/shell-surface.ts` described the invitation and the
  password and was corrected; the address and its name are unchanged.

### 14 · feat(layout): the wall asks for a username

**Constraints.**

- **Read [[efforts/824-the-way-in-and-the-workspace-control-are-redesigned/spec]], *The wall is a login page*.**
- **The wall's shape is the human's, settled 2026-08-20**: a title, a line, the way in. The
  username field sits above the password; the disconnect is a link at the foot beside the two
  that are there.
- **A changeset rides with the change.**

**Notes.** Built 2026-09-13. What a later reader needs, each inside the plan's bounds:

- **The confirm is `organization/component/disconnect-dialog.svelte`**, for the organization
  page to mount when ticket 15 lands: props `open`, `onOpenChange`, `organizationName`,
  `onDisconnect(): Promise<void> | void`. It wraps the design package's `DeleteDialog`, which is
  the one destructive confirm the application uses, worded for this act: the organization is the
  record that leads, `layout.signIn.disconnect` is the title and the verb, and
  `layout.signIn.disconnectDescription` is the cost line. The handler is awaited before the
  dialog closes, and a throw is shown inside it. The wall's link is the wall's own, a third
  `variant="link"` button at the foot after open an invitation and set up an organization, and the
  page will offer its own control the same way. Because the dialog reads the string contract,
  the wall now renders under `DesignProvider` in its test (`wrapper`, with
  `design/tests/strings`); no fixture, since one provider is enough and the wall draws no tooltip.
- **`startup.disconnect()`** refuses while `isSigningIn`, calls the new `organization.disconnect`
  port (`startup-ports.ts` forwards to `tauri.organization.disconnect()`), re-reads the sync
  record since the forget emptied it, then runs `standingChanged()`, which reads the state,
  admits on it and raises the wall as `noOrganization` through `#raiseSignInWall` (which clears
  the cache). A port refusal is written to `snapshot.error` and the wall stays `locked` with the
  sentence in its callout, as a wrong password is; the dialog closes because the route's
  `onDisconnect` returns normally. The harness (`layout/tests/testing.ts`) gained the port, a
  `disconnected` count and a `disconnect` override for the refusal.
- **The wall's props are `organization: HeldOrganization | null`, `onSignIn(username,
  password)`, `onDisconnect`**; `organizations` and the select are gone, with `roleLabel` and
  the role on the line. The `roleOwner`, `roleAdministrator` and `roleMember` strings stay under
  `layout.signIn` because five other components read them. The organization line keeps its
  `organization` label and `data-sign-in-organization={id}`. The username field is
  `name="username"`, `autocomplete="username"`, with `UserIcon` (the invite form's and the
  rename dialog's glyph), and unlock needs a non-blank username and a password.
- **Strings**: `layout.signIn.username`, `layout.signIn.disconnect` ("disconnect this
  machine") and `layout.signIn.disconnectDescription`, in both locales, the Arabic written. The
  title and both descriptions are untouched. `common.actions.disconnect` already existed and is
  read by nothing; the wall's word is its own so the link, the title and the verb are one key.
- **`sync/admission.ts`'s `locked` comment** said the screen asks for a password; corrected to a
  username and a password in the same breath.
- **Not verified in the running application.** The gates ran in pieces, as the brief says the
  root wrapper cannot start in a worktree: `svelte-check` 0 errors, prettier and eslint clean,
  905 `node:test` and 89 Vitest tests passing. The Rust side is untouched.

### 15 · feat(organization): accounts are made with a username

**Constraints.**

- **Read [[efforts/824-the-way-in-and-the-workspace-control-are-redesigned/spec]], *An account is a username*.**
- **The username schema is one definition**, as the workspace form is (ticket 01), imported by
  both forms.
- **A changeset rides with the change.**

**Notes.** Built 2026-09-13. What a later reader needs, each inside the plan's bounds:

- **The one username schema is `organization/username-form.ts`**: `USERNAME_MIN`, `USERNAME_MAX`,
  `USERNAME_PATTERN` and `usernameSchema(translations)`, a string schema (trimmed, every bound
  refused with `organization.dashboard.usernameRules`) that the walk's `name` step, the invite
  dialog and the rename dialog each put under their own `username` key. The rename dialog's own
  spelling of the rule was folded onto it, as ticket 12's notes offered, and the router's
  `USERNAME` reads the three limits, so the rule is in Rust and in this module and nowhere
  else. `setup.test.ts` pins the bounds and the sentence in both locales;
  `members.svelte.test.ts` still pins the English sentence to Rust's `USERNAME_RULES`.
- **The walk.** `SetupField` gains `username`; the `name` step is `name`, `username`,
  `password`, each in an `input-group` (building, user, key glyphs); `onCreate(name, username,
  password)`; the route's `username: ''` stub is gone. `setup.nameDescription` mentions the
  username now and `setup.usernameLabel` ("your username") was added. No description line under
  the username field: the refusal sentence is the explanation, as on the rename dialog.
- **The invite dialog** asks for `username` under `organization.dashboard.username`, then the
  role and the workspaces; the result panel draws the link (titled `dashboard.linkTitle`, the
  same words as the page's section, since `dashboard.linkLabel` said "join link" and a link is
  the organization's now), the username and the password, each with a copy control.
  `InvitedCopy` (`'link' | 'username' | 'password'`) lives in `organization/dialogs.svelte.ts`
  beside `invited`, and `organization-dialogs.svelte`'s `copied` is typed on it. Retired from
  both locales: `dashboard.email`, `dashboard.emailInvalid`, `dashboard.nameRequired`,
  `dashboard.linkLabel`. Renamed: `dashboard.invitations` to `pendingAccounts`,
  `dashboard.noInvitations` to `noPendingAccounts`. Reworded: `inviteDescription`,
  `cannotSend` (names all three), `linkDescription` (the link with a username and a password is
  the way in; nothing about restoring), and the Arabic `linkTitle`, which said "المنظمة" where
  every other string says "المؤسسة".
- **The lists.** `members.svelte` draws `member.username` with no role fallback (every row
  names its member since ticket 09) under `data-member-username`; `invitations.svelte` is the
  pending accounts list (`data-pending-accounts`, `data-pending-username`); `identity.svelte`
  draws `session.username` alone, avatar included, under `data-identity-username`. New section
  tests: `invitations.svelte.test.ts`, `identity.svelte.test.ts`,
  `organization-link.svelte.test.ts`. The last renders the link section for a non-owner so its
  query stays disabled, through a new fixture `tests/query-providers.svelte` (`DesignProvider`
  over a fresh `QueryClientProvider`), the first fixture here for a section that owns a query.
  The pending accounts title is the page's own string and routes are not rendered under vitest,
  so it is read in `i18n/tests/organization.test.ts` in both locales, beside the three-things
  sentence.
- **The page's disconnect, for the orchestrator to fold with ticket 14's.** A new
  `organization/component/disconnect.svelte` takes `organizationName` and
  `onDisconnect: () => Promise<void>`, draws a sentence (`dashboard.disconnectForgets`) and an
  outline button with the `unplug` glyph (`dashboard.disconnect`, `data-disconnect-open`), and
  asks once on the design package's `DeleteDialog`, the surface every destructive act asks on,
  with the organization as the record, `dashboard.disconnectTitle` as the title and
  `dashboard.disconnectCost` under the name. The page mounts it as the last section under
  `dashboard.disconnectTitle`. The mutation is a new `useDisconnectOrganization()` in
  `organization/query.ts` over `api.app.organization.disconnect()` (the public procedure ticket
  10 landed), with a success toast `dashboard.disconnected`; it invalidates nothing, because the
  page then calls `startup.standingChanged()`, which reads the emptied record, admits nobody,
  and raises the wall with `signInReason: 'noOrganization'`, clearing the whole cache on the way.
  `startup.disconnect()` did not exist on this base, so the page reaches the host through the
  router as the brief allowed. A `BAD_REQUEST` from the command stays on the confirm verbatim;
  anything else is the shared handler's toast and the confirm stays open. Whatever ticket 14
  built for the wall's confirm can take this component's strings or hand it its own; the
  dialog and the sentences are the only things to reconcile.
- **Two comments left as they were.** `routes/account/+page.svelte`'s docstring still says "the
  name, the address"; the account page's frame is outside the spec's scope. `workspace/component/sync.svelte`
  refers to a workspace identity block, not this one.
- **Gates.** `pnpm install` was needed in this worktree; the pieces were run as the brief says
  (svelte-check, prettier, eslint, `node:test`, vitest), all green; no Rust changed, so cargo was
  not run, and the design package was not touched.

**Folded at integration, 2026-09-13.** Ticket 14's `disconnect-dialog.svelte` and this ticket's
own `DeleteDialog` inside `disconnect.svelte` asked the same question twice over. The page's
section now mounts the wall's dialog, the legend reads `layout.signIn.disconnect`, and
`dashboard.disconnectTitle` and `dashboard.disconnectCost` are retired from both locales;
`disconnectForgets`, `disconnect` and `disconnected` stay as the section's sentence, its button
and its toast.

### 16 · feat(layout): the avatar is two letters of the username

**Constraints.**

- **The design package is read and not changed.**
- **A changeset rides with the change.**

**Notes.** Built 2026-09-13. What a later reader needs:

- **`accountInitials` pads to two with its `fallback`**, which defaults to `?`: `'a'` draws `A?`
  and an empty, null or undefined source draws `??`. The old function drew one `?` for an empty
  source and one letter for a one-letter word; nothing asserted either. The whole of the old
  word-splitting is gone: `ada lovelace` draws `AD` now, since a username has no space in it.
- **Two other callers were not touched and now draw the new pair.** `organization/component/identity.svelte`
  still hands `session.username || session.organizationName` (the identity block is ticket
  15's), and `workspace/component/members.svelte` already drew the disc this ticket adds to the
  organization's list, at `size-10 rounded-full` with `text-xs`; the new cell copies it so the
  two lists read alike.
- **The rail has no sidebar test**, so criterion 24's rail half is read in a new
  `layout/tests/account-menu.svelte.test.ts`, rendered through `rail-providers.svelte`. It
  carries its own copy of `workspace-menu.svelte.test.ts`'s `inAWideWindow` stub (the shell
  breakpoint and `ResizeObserver` jsdom lacks); lifting that into `layout/tests/` scaffolding
  would touch the other test, so it is left as a seam.
- **Ticket 12's row action lands outside the cell.** The avatar sits inside `Field.Content`'s
  new flex wrapper; the actions `div` beside it is untouched.
- **Two comments in `account-menu.svelte` still say "the name and the address"** (the second
  docstring, and the comment over the menu's heading). Ticket 09 removed the address; the
  sentences are stale and were left, since this ticket changes nothing else in the menu.

### 17 · refactor(organization): the way in is walked on a clean machine

**Constraints.**

- **The by-hand walk is the human's to see**; the run drives the app and shows the captures.

**Notes.**

**The locales, read on 2026-09-13.** Every string tickets 09 to 16 added or reworded was read in
both languages: the wall's username label and disconnect confirm; the walk's name step
description and username label; the connect screen's title, description, label, wait and
unreadable sentences; pending accounts and its empty state; the invite description, the
cannot-send sentence and the two username copy strings; rename, its description, its refusal and
its toast; the link section's sentence; the page's disconnect sentence, button and toast. The
Arabic is written around its own verbs (الربط, افصل, غيّر الاسم) and none of it is a word-for-word
copy; nothing was corrected. The English `disconnectDescription` says the Turso account is
forgotten with the copies, which is what clearing the authority from the keyring is.

**Walked so far, 2026-09-13, on the human's machine from the run worktree.** The first launch
forgot the two organizations and opened on the first screen (criterion 17's by-hand half, seen).
The first screen was redrawn three times on the human's word (`2d76aca1`); the connect step
opened as granted and its disconnect became a glyphed control (`c530cc66`); the walk's words were
made plain (`c87fe7f7`). The name step created the organization; the third step then refused
with "no account is signed in on this machine", fixed in `4be12eb6` (the router's held context
was built before the owner existed); the workspace name was written into the dialog's store
rather than the walk's, and a reload sent the walk back to connect, both fixed in `c7176e9e`
(named forms, the walk resumes on the third step, create refuses while held). The first
workspace was then created and the members list reached. The account, disconnect, connect by
link and handed-password sign-in were not walked: the human closed the effort here on
2026-09-13 to rethink the whole experience of Turso, organizations, workspaces and members. The
by-hand criterion stays open.

**Closed by the human on 2026-09-13** with the by-hand criterion above unwalked, to merge and rethink the whole experience; the box stays open because nobody checked it, and the status says the ticket is no longer being worked.
