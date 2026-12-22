# Organization and way in, rethought: its tickets, with what proved each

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
