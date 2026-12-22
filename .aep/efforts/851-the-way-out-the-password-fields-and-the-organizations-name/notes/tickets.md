# Signing out, passwords, and renaming: its tickets, with what proved each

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
