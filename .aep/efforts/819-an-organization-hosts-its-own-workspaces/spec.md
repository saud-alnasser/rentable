---
status: implemented
title: An organization hosts its own workspaces
---

# Outcome

**An organization runs rentable entirely on storage it owns, and we run nothing.**

An owner installs the application, names their organization, and connects their own Turso
account through a browser consent. The application creates the organization's records and
its workspaces there. Staff are invited from a dashboard inside the application, join by a
link, and sign in with an email and a password. Nothing is pasted, no token is typed, and
no process of ours is reachable, running, or billed.

**The credential path stops being a service and becomes a vault.** What a member may do is
decided by which credentials their password unlocks, rather than by what the interface
chooses to show them.

## Scope

- Organizations, as a new concept: created, named, held locally, switched between.
- Workspaces as the property of an organization rather than of an account, with several
  per organization.
- The organization database: what replaces `control-plane`'s four tables, on the
  customer's account.
- Acquiring the customer's Turso authority by browser consent, from inside the
  application.
- Provisioning: creating the group, the databases, and applying
  `@rentable/workspace-migrations` to them, from a client rather than a server.
- Invitation, sign-in, password change, password reset, member removal.
- The credential vault: what is sealed, to whom, and what unlocks it.
- Roles and administration, enforced by credential rather than by interface.
- Retirement of `apps/control-plane/` and of Google sign-in.
- What the repository keeps so that a hosted tier remains possible later.

## Requirements

1. **An organization exists, and it owns workspaces.**
    A workspace belongs to exactly one organization. An organization holds one or more
    workspaces. `workspace.ownerAccountId` being `.unique()` is the constraint this removes.

2. **An organization's records live on the customer's own Turso account, in one database.**
    The organization database replaces `control-plane`'s `account`, `workspace`, `membership`
    and `session` tables. It holds no rents record: a ledger is a workspace database, and the
    separation the control plane had between the credential path and the data path survives as
    a separation between two databases rather than between a service and its clients.

    **The two are never collapsed into one database**, not even for an organization holding a
    single workspace. A workspace credential is whole-database, so a directory sharing a file
    with a ledger is a directory every full-access member can read outside the application, and
    requirement 15 would then rest entirely on requirement 16's signatures. *Settled 2026-08-30;
    it was an open question, and the answer follows from the credential granularity rather than
    from a preference.*

3. **The owner grants the application authority over their Turso account by browser
    consent, and types nothing into this application.**
    No Platform API token is pasted, no organization slug is typed, no group name is typed here,
    and no URL is entered. **One preparation happens in Turso's own dashboard first**: the
    customer creates an empty group and picks it on the consent screen. That is not a preference.
    A consent grants authority over one group, the application cannot create a group, and the
    screen offers no way to make one ([[efforts/819-an-organization-hosts-its-own-workspaces/evidence/prototypes/one-real-consent]]). An empty
    group is what keeps the credential's reach to databases this application made, which is why
    this requirement no longer claims the consent is the whole of the setup.

4. **The application asks for the narrowest Turso authority that does the job, and states what
    it is actually given.**
    It requests reading, creating databases, and minting credentials for them. **Turso grants
    nine scopes regardless**, `db:delete` and `db:rotate-creds` among them, so the request is
    intent and not a boundary ([[efforts/819-an-organization-hosts-its-own-workspaces/evidence/prototypes/one-real-consent]]). Two things follow.
    The narrow set is still what is requested, so what was intended is on the record. And
    **delete protection is turned on for every workspace database the application creates**,
    which is the only barrier available: it stops a stray delete, and it stops nothing that turns
    the protection off first, because the same grant carries `db:configure`.

5. **The owner's Turso authority is held on the owner's machine, never written to any
    database, and can be given up.**
    It is re-obtainable by repeating the consent, which is why it is never sealed into the
    vault: a credential a person can re-acquire for themselves is not one worth storing where
    an attacker could reach it. **The token does not expire**, measured 2026-08-30 as
    `{"exp":-1}` ([[efforts/819-an-organization-hosts-its-own-workspaces/evidence/prototypes/one-real-consent]]), so nothing retires it on
    its own. The owner therefore gets a disconnect action that forgets it locally and names where
    it is revoked in Turso, and every provisioning path is written to re-consent rather than to
    assume a token is still there.

6. **An owner moves to a new machine without losing the organization.**
    Install, join, sign in, and repeat the consent once. No device is the organization's
    keeper.

7. **A member is invited by email, from a dashboard inside the application.**
    The invitation names their role and which workspaces they belong to, and produces a link
    and a generated password. **The application sends no mail**: we have registered with no
    mail service, so the interface says so and offers what a person needs to send it
    themselves.

8. **A member joins by opening the link, which registers the organization on that machine.**
    The link carries what the machine needs to find the organization and nothing that is
    useful on its own.

9. **A member signs in with an email and a password, and the password unlocks their
    credentials rather than being compared against a stored value.**
    A wrong password yields no usable key. There is no comparison for a modified client to
    skip.

10. **A first sign-in requires the password to be changed.**

11. **Roles decide administration, and administration is enforced by what a member's vault
    holds.**
    An owner creates and destroys workspaces and removes members. An administrator invites,
    resets passwords, and manages membership.

    **Only an owner creates or destroys a workspace, and this is forced rather than chosen.**
    Creating one means creating a database on the customer's Turso account, which needs the
    platform authority requirement 5 keeps on the owner's machine and out of every database. An
    administrator therefore has nothing to create a database with. *Settled 2026-08-30; the open
    question asked whether administrators should be permitted to, and requirement 5 had already
    answered it.* A member reads and writes the workspaces they
    belong to. A member who is granted read-only access cannot write, and the refusal comes
    from Turso rather than from the interface.

12. **Administration is not the owner's alone.**
    `packages/workspace-permission` already names `inviteMember`, `removeMember`, `changeRole`,
    `renameWorkspace`, `deleteWorkspace` and `transferOwnership` as separate acts. Which of
    them a role carries is what a role means.

13. **A member can change their own password, and an administrator can reset one they do
    not know.**
    A reset does not require the old password and does not reveal the member's existing
    credentials to the administrator performing it.

    **A reset is a reissue, and no escrow copy of anybody's vault exists.** A vault is sealed to
    its member's password, so an administrator cannot open one; a reset builds a fresh vault
    from credentials the administrator already holds, under a new password, by the same path an
    invitation takes. **The limit is deliberate**: an administrator restores access only to
    workspaces they can reach themselves, and a member locked out of a workspace no present
    administrator belongs to waits for one who does.

    *Settled 2026-08-30. The alternative was a copy of every vault sealed to an organization
    administration key, which would let any administrator restore anything. It was rejected
    because that key opens every member's credentials at once, which is a second master secret
    beside the owner's Turso authority and the obvious thing to steal. Reissue creates no secret
    that did not already exist.*

    **A member may choose their own password at first change, subject to a strength floor
    checked on the machine.** The password is the only thing between an attacker holding the
    ciphertext and the workspace, and there is no server to slow them down, so the interface
    says exactly that rather than showing a meter. *Settled 2026-08-30; risk 4 raised it. A
    password nobody can remember is written on a note beside the machine, which is worse than a
    chosen one that clears the floor.*

14. **Removing a member ends their access, and how fast is the administrator's choice.**

    Turso rotates credentials per database and totally, so cutting off one member cuts off every
    member of that workspace at once. Removal therefore has two paths and the interface offers
    both:

    - **Remove** stops renewing. The member's credential dies when it expires, access ends within
      its lifetime, and nobody else is disturbed. This is what the control plane does today, and
      it is the default.
    - **Remove and lock out now** rotates the workspace's credentials. The removed member is cut
      off immediately, and every remaining member's sync stops until their application reaches
      the organization database and collects a re-sealed credential. The interface says so before
      it does it.

    **What removal never does is take back what is already on their disk.** Their replica holds
    the rows it held, and requirement 18 means their application still opens. Removal ends future
    synchronisation and nothing else, and saying otherwise would be a promise the architecture
    cannot keep.

    **Ordinary Remove ends renewal, not a determined replay.** A member row signs a public key, a
    role and permissions, and nothing that makes one signing of it newer than another; the
    organization-database credential is deliberately not rotated on an ordinary Remove, by the
    settlement below. So a removed member who keeps a modified client and that credential can
    replay their own old, still-validly-signed `role=member` row, and the owner's next renewal,
    unable to tell it from a legitimate one, re-seals them a credential. **Remove and lock out now
    is the answer to a departure that turns hostile**, because it rotates the credential the replay
    rides on; ordinary Remove is for the ordinary departure, where the person is not fighting to
    stay in.

    *Settled 2026-08-30. Rotating always was rejected because an ordinary departure would break
    every colleague's sync, including anybody offline at the time. Never rotating was rejected
    because it leaves no answer at all for the departure that is not ordinary.*

    *Settled 2026-09-12. That an ordinary Remove is defeatable by a member replaying their own row
    was surfaced by the effort's second correctness review (finding F-A). Closing it inside the
    ordinary path needs either a monotonic version on every signed row, whose high-water mark no
    fresh or restored machine holds to judge a replay against, or rotation on every removal, which
    is the offline breakage rejected above. Both were rejected again; the limitation is recorded
    here as behaviour, and lock-out is its answer.*

15. **The holder of an invite link alone learns nothing about who is in the organization.**
    Names, email addresses and workspace names are not legible to somebody holding only what
    the link carries.

16. **A member's role, permissions and identity cannot be altered by another member.**
    Turso's permissions are per table and not per row, so every member who can write the
    organization database can write every row of it. The fields that carry authority must be
    proof against that.

17. **The login screen lists the organizations this machine has joined, and switches
    between them.**
    One person may hold different roles in different organizations, and one machine may be
    used by more than one of them.

18. **Signing in works with no network.**
    Only synchronising needs one. This replaces the three-day refresh window, which
    [[contexts/desktop/remote-sync]] describes and which exists because a service had to be
    reachable.

19. **Google sign-in is retired.**
    It is a service we registered with, its client id and secret ship in every build, and its
    only remaining job is answering who somebody is — which the organization now answers.
    *This is the second retirement of a Google integration here; Drive sync went at #554 and
    sign-in is what survived it.*

20. **`apps/control-plane/` is retired, and what it knew that is still true survives as a
    package.**
    The Turso Platform API client, provisioning, and the workspace migration runner are used
    by the desktop now. A hosted tier remains possible later without being planned: what makes
    it possible is that the knowledge lives somewhere neither application owns.

21. **Both locales, both directions.**
    Every surface this effort adds — consent, join, sign-in, the administration dashboard —
    is first-class in Arabic and English, as everything here is.

22. **An organization outlives the person who created it.**
    The organization is whichever one holds the group the owner picked during consent, and there
    is no selection for the application to make. A group-scoped credential cannot list
    organizations and cannot tell a personal account from a team one
    ([[efforts/819-an-organization-hosts-its-own-workspaces/evidence/prototypes/one-real-consent]]). So **the application states plainly
    what succession costs, at the moment the organization is created** rather than in
    documentation somewhere, and it states it in every case rather than only for a personal
    account, because it cannot tell which it is in.

    *Succession is the customer's to perform and both mechanisms live in Turso rather than here.
    A second administrator on the customer's Turso organization can complete the consent. The
    group transfer endpoint moves a group to another organization with, in Turso's words,
    existing database URLs and tokens continuing to work, and it is **out of reach for a
    group-scoped token**, so the application names it rather than offering it. Neither
    reprovisions anything and neither reseals a vault. Requiring an organization outright was
    rejected because whether one needs a paid plan could not be established; that question is now
    moot rather than answered, since the application never chooses an organization.*

23. **An invitation expires; the link does not.**
    The link is a locator and carries no credential (requirement 8), so nothing about it goes
    stale. The invitation it points at is a row in the organization database with a lifetime,
    revocable and reissuable from the dashboard. A link opened after its invitation lapsed still
    finds the organization, and says the invitation lapsed rather than failing.

24. **A workspace is never opened by a build that does not understand its schema.**
    With no server, a migration is applied by a client, and a second client on an older build
    must not read the result. The older build says the workspace needs a newer version of the
    application and offers nothing else. **Which client applies a pending migration, and under
    what lock, is [[skills/plan]]'s**; that no build ever reads a schema it was not written
    against is this requirement.

25. **A refusal belonging to the customer's Turso account is explained as one.**
    When Turso refuses for quota or for billing, the member is told the organization's account
    needs attention rather than shown a synchronisation error. **The local replica keeps serving
    every read and every write throughout**, because requirement 18 does not depend on the
    account being in good standing. Account detail reaches the owner and nobody else.

# Context

**rentable cannot ship, because shipping it means running a service.**

`apps/control-plane/` is built and deployed nowhere. It holds accounts, workspaces,
membership and sessions, it is in the credential path continuously, and the desktop
refuses to open a workspace without one (`sync/admission.ts`, `+layout.svelte`). So the
application is finished up to the point where somebody other than its author could use it,
and the last step is a hosted process with a database, an uptime obligation, a Turso bill,
and a Google Cloud project — all carried by us, for every customer, forever.

That obligation is the problem, and it has three faces:

- **Cost sits on the wrong side.** Every workspace's storage is billed to our Turso
  account. A customer's ledger grows and our bill grows with it, with no relationship to
  anything the customer pays.
- **We are a dependency we did not agree to be.** A control plane that stops answering
  locks every customer out of their own rents ledger within three days, because the session
  window is what admits them. Nobody signed up to be that.
- **The setup burden lands on whoever installs it.** `apps/desktop/.env.example` asks for a
  control-plane URL, a Google OAuth client id and secret, and — for anyone running the
  control plane too — a Turso Platform API token, an organization slug and a group. That is
  a developer's checklist standing between a person and a rent tracker.

**And the model underneath it is one workspace per account, which is not how the customer
is shaped.** `workspace.ownerAccountId` is `.unique()`, sign-up creates exactly one
workspace (#615), and there is no route to list what an account belongs to. A rental
business has several properties and several staff, and it has one relationship with us.
Requirement 14 of [[efforts/a-workspace-follows-its-user/spec]] noted organizations as the
place membership starts ending routinely and left them unbuilt.

*Directed by the human, 2026-08-30: the application ships as a desktop application and
nothing else. We write the software. The customer owns the account it runs against and
pays for it directly, and we register with no service on their behalf.*

## Assumptions

*Two assumptions stood here and both were settled on 2026-08-30 by three real consents against a
free-tier account ([[efforts/819-an-organization-hosts-its-own-workspaces/evidence/prototypes/one-real-consent]]). The authorize endpoint
**does** honour a loopback redirect from a client that is not an MCP agent, once RFC 8707's
`resource` parameter is present, so what the whole effort stands on is a fact. The consent screen
**does not** let the caller request a scope set: three were asked for and nine granted, which is
what requirement 4 is now written against.*

- **A `read-only` credential is enough for a member to reach the organization database
  before their vault is open, and a `full-access` one after.** If a joining member must
  write before they have unlocked anything, requirement 15's protection is harder.
- **`turso` 0.8.0-pre.7's sync client accepts a database token minted by the Platform API
  and behaves the same as the one the control plane mints today.** It is the same kind of
  token, minted by the same endpoint, so this is expected rather than hoped for.
- **A small organization is under fifty people.** Every design here reads the whole member
  table onto the client and works over it locally, which is right at that size and wrong at
  ten thousand.
- **The customer's usage stays inside Turso's free tier for a long time.** 5 GB, 100
  databases, 500 million row reads per month, against a rents ledger for a few properties.
  This is an assumption about cost landing on the customer being tolerable, not about it
  being free forever.

# Constraints

- **Credentials never cross the IPC boundary.** [[rules/credentials]], under *Client
  boundary*. Everything this effort adds — the consent, the key derivation, the vault, the
  Turso Platform calls — is Rust's. The web layer observes outcomes. This is the existing
  boundary and this effort does not get to relax it because it has more credentials to
  handle than the last one did.
- **The customer's account is the customer's.** We hold no token for it, keep no copy, and
  reach it only from a machine a member is sitting at.
- **We register with no service on the customer's behalf.** No identity provider, no mail
  provider, no error collector, no analytics. *This is what rules out the Clerk and Auth0
  route that Turso's JWKS support would otherwise open, which is recorded in the evidence
  because it is the obvious answer and somebody will propose it again.*
- **A password check that a modified client can skip is not a check.** With no server there
  is nothing to verify against, so the password must be what makes a credential usable.
  This is the constraint the whole credential design answers to, and requirement 9 is its
  acceptance criterion.
- **There is no rate limiting, and there cannot be.** An attacker attacks the ciphertext on
  their own hardware, so a counter kept locally protects nothing. Cost per guess is the
  only defence available, which makes the key derivation parameters a security decision
  rather than a performance one.
- **Offline-first survives, and gets stronger.** Every read and every write is served from
  the local replica, as today. Sign-in joins them, which the three-day window prevented.
- **Turso mints database credentials at two levels only.** `full-access` and `read-only`.
  The per-table permissions its CLI documents are not on the REST endpoint that mints
  tokens — confirmed against the OpenAPI specification, in the evidence. So a full-access
  member holds a credential that reaches the whole ledger outside the application, which is
  what decision 05 of [[efforts/a-workspace-follows-its-user/spec]] already accepted.
- **Revocation is per database and total.** Rotating a workspace's credentials invalidates
  every token for it at once, so removing one member is an act against everybody's
  credential. Nothing finer exists.
- **No key exists that opens more than its holder's own credentials.** Requirement 13
  settles reset as reissue for this reason. A design that introduces an organization-wide
  unlocking key is a different effort with a different threat model, and it must not arrive
  as a convenience during implementation.
- **The desktop is the only client.** [[contexts/repository]] already says every layer
  including the one shaped like a backend runs inside the application; this makes it true
  of the last layer that did not.

# Checks

## What the spec asked for

1. A workspace row names an organization, and two workspaces of one organization can exist
   at once. Nothing constrains an account to one workspace.
2. A schema test fails if a rents domain table appears in the organization database, as
   `apps/control-plane/src/tests/boundary.test.ts` does today for the control plane.
3. A first run creates an organization and the only text entered into this application is the
   organization's name and a password. No token, no slug, no group name and no URL is typed
   here. The group is created by the customer in Turso's dashboard beforehand, which the setup
   screens explain. The walk-through test asserts the fields the setup path offers.
4. The consent requests a scope set that excludes database deletion, and a test pins the
   set requested. A second test asserts delete protection is on for every workspace database the
   application creates, because the granted set carries deletion whatever is asked for.
5. Nothing writes the Platform API token into any database. A test reads the organization
   database's schema and its writers and fails if the token can reach either.
6. An owner's organization is restored on a second machine from the link, the email, the
   password, and one consent, with the first machine offline.
7. Inviting produces a link and a generated password, and the interface states that it
   cannot send them. The generated password is not derived from the email or the name.
8. Opening the link on a machine that has never seen the organization adds it to the login
   screen's list.
9. A wrong password produces no credential. A test replaces the sign-in check with one
   that always succeeds and shows that the workspace still cannot be opened.
10. A member whose password has never been changed is required to change it before
    reaching any other surface.
11. A read-only member's write is refused by Turso, demonstrated against a live database.
    An administrator's attempt to delete a workspace database is refused for want of
    authority, not for want of a button.
12. Each act in `ADMINISTRATION` is granted or withheld by role, and a test covers each
    act against each role.
13. A password change re-seals the member's own credentials and leaves every other
    member's untouched. An administrator's reset restores a member's access without the
    administrator learning the member's previous password. A test asserts that no key an
    administrator holds opens a vault the administrator did not build, so an escrow copy
    cannot be added later without failing it. A password below the strength floor is refused
    at first change.
14. After an ordinary removal a member who does not tamper is issued no new credential and every
    remaining member's sync is unbroken, demonstrated against a live database; a member who
    replays their own old signed row is re-credentialed, and a test pins that replay as the
    documented limitation of the ordinary path. After a lock out, the removed member's existing
    credential is refused by Turso and a remaining member recovers by reaching the organization
    database once. A test pins that removal leaves the removed member's local replica readable,
    so the limit is recorded as behaviour rather than discovered later as a bug.
15. Given only what the invite link carries, no email address, display name, or workspace
    name is readable. A test asserts this against a populated organization database.
16. A member who writes another member's row with an altered role or key is rejected by
    every other client on read, and a test performs exactly that write.
17. Two organizations are joined on one machine and both appear at sign-in; switching
    between them changes what is open and requires no reinstall.
18. Sign-in succeeds with the network down, on a machine that has signed in before.
19. No Google OAuth client id, secret, or scope remains in the tree, and a test fails if
    one returns.
20. `apps/control-plane/` no longer exists as an application. `pnpm build` and the
    `integration` gate pass without it.
21. Every new surface renders correctly in Arabic and in English, right to left and left
    to right.
22. The application provisions into the organization holding the selected group, and the screen
    states what succession costs before the organization is created. A test covers the statement
    being shown, and a test asserts the application never asks Turso to list organizations.
23. An invitation past its lifetime is refused, and opening its link shows the organization
    by name with the reason. An administrator revokes an unused invitation and the link stops
    working.
24. A build older than a workspace's schema refuses to open it and says why. A test opens a
    migrated workspace with the previous schema version and asserts nothing is read.
25. A quota refusal from Turso produces a message naming the account rather than the sync,
    and reads and writes continue against the local replica while it stands. A member who is
    not the owner sees no account detail.

## What proved it, ticket by ticket

### 01 · docs(aep): the live remote rule admits this effort's tests by name

`[[rules/testing]]`, under *Tests that reach a live remote*, names the tests this effort adds
and the property each one is there for, before any of them is written. The section's own
instruction is that a fourth live test is a decision taken in that section rather than a file
that quietly appears, and this effort adds four at once.

Traces criterion 6, criterion 11 and criterion 14 of
[[efforts/819-an-organization-hosts-its-own-workspaces/spec]], each of which reaches a live
Turso account and none of which can be written until this lands.

- [x] *Tests that reach a live remote* names each admission separately, with the property it
      measures and why a local file, a loopback server, or an in-memory engine cannot answer it.
      The four are: provisioning a group and a database from Rust (ticket 05); a `read-only`
      grant's write being refused **by Turso** rather than by the application (criterion 11); the
      two removal paths and what each costs the remaining members (criterion 14); and a second
      machine reading what the first wrote (criterion 6).
      *Verified: the fourth, fifth and sixth properties each name the ticket that builds them and rule out a fake, a loopback server and a `file:` database in turn.*
- [x] The count in the heading sentence is corrected rather than left stale. It reads "three"
      today and the section says in as many words that the count is the thing that goes stale.
      *Verified: `grep -c 'Seven sets are admitted, in six properties'` returns 1, and `grep -n 'Three sets'` returns nothing.*
- [x] Where two of these measure the same property, they are admitted as one property with two
      instances rather than as two admissions. The section already distinguishes a third property
      from a third instance, and repeating that distinction is the point of writing it down.
      *Verified: the fifth property is headed *Two instances* and says in bold that it is one property with two instances rather than two admissions. Seven sets over six properties is that arithmetic.*
- [x] The opt-in flag is stated for the Rust ones. `RENTABLE_LIVE_TURSO=1` arms both TypeScript
      files today and the section warns that setting it for a whole run provisions databases
      nobody asked for; whether the Rust tests join that flag or take their own is decided here
      and written down, not discovered by whoever runs the suite next.
      *Verified: the four Rust tests join `RENTABLE_LIVE_TURSO` on top of `#[ignore]`, both required, and fail rather than skip when the flag is unset. The rejected second flag is recorded beside the decision.*
- [x] `node .aep/scripts/validate.mjs` passes and `.aep/index.md` is regenerated rather than
      edited.
      *Verified: `node .aep/scripts/index.mjs` wrote `.aep/index.md` and left no diff, and `node .aep/scripts/validate.mjs` printed `188 artifacts checked, no failures`.*

### 02 · refactor(sync): the OAuth core stops being Google's

The provider-agnostic half of `sync/google/auth.rs` moves to `sync/oauth/` with no behaviour
change, so a second authorization server can be driven through it. Google sign-in still works
exactly as it does today and its tests still pass unchanged, because nothing about what the code
does is altered by this ticket.

Traces requirement 3 of [[efforts/819-an-organization-hosts-its-own-workspaces/spec]]. It builds
none of requirement 3 itself; it is what ticket 03 needs in order to build it without writing a
second copy of a PKCE implementation.

- [x] `sync/oauth/` holds the parts that name no provider: `random_url_safe_token`,
      `pkce_challenge`, `build_authorization_url`, `authorization_code_form`,
      `parse_token_response`, `parse_http_request_path`, `parse_query_map`, and the loopback
      listener `sync/session.rs::begin_google_sign_in` builds inline today.
      *Verified: all eight live under `sync/oauth/` in `pkce.rs`, `authorization.rs`, `token.rs` and `loopback.rs`. Only test fixtures and doc comments there name Google, which criterion 4 requires, since a moved test is not rewritten.*
- [x] The loopback listener is a function that takes the callback path and returns the bound port
      and the parsed query, rather than a block inside a Google-named function. It is the piece
      ticket 03 cannot re-derive, and leaving it inline is what would force a second copy.
      *Verified: `LoopbackCallback::bind(path)` returns the bound redirect and `accept` returns the parsed query. `session.rs` imports neither `TcpListener` nor `std::io` any more. It is two calls rather than one because the port must be known before the browser opens and the query only exists afterwards.*
- [x] What stays in `sync/google/` is what is Google's: the endpoint URLs, the client id and
      secret, the scope strings, and the shape of Google's own token response.
      *Verified: `sync/google/auth.rs` keeps both endpoints, the three scope constants, the client id and secret reads, and `rentable.google-drive`. It went from 941 lines to 351.*
- [x] **No behaviour changes and it is demonstrated rather than asserted.** Every existing test
      over `sync/google/auth.rs` passes with its assertions untouched, and where a test moves it
      moves without being rewritten. A test whose expectations had to change means this was not a
      refactor.
      *Verified: 105 assertion lines before the move and 105 after, byte-identical when sorted, over 34 tests before and 34 after. Two error strings lose the word google, which nothing asserts and which no provider-neutral function can keep; it is named in the commit and carried to the close.*
- [x] `cargo test`, `cargo clippy` and the repository's gates pass.
      *Verified: `cargo test` 155 passed, 0 failed, 4 ignored. `cargo fmt --check` clean. `cargo clippy --all-targets` 5 warnings, every one pre-existing and none in the moved code. `pnpm check`, `pnpm exec eslint .` and `pnpm test` (4 of 4) pass. `188 artifacts checked, no failures`.*

### 03 · feat(sync): the application asks Turso for the authority it needs

`sync/turso/consent.rs` drives Turso's authorization code flow through the core ticket 02
extracted: registers the client, builds the authorization URL with a PKCE challenge and a loopback
redirect, exchanges the code, and puts the resulting Platform API token in the OS keyring. The
scope set it asks for is pinned by a test. Nothing yet drives a real consent; that is ticket 04.

Traces requirement 4 and requirement 5 of
[[efforts/819-an-organization-hosts-its-own-workspaces/spec]], and its criterion 4 and
criterion 5.

- [x] The requested scope set is a constant with a test over it, and the test asserts the set by
      value rather than asserting it is non-empty. Database deletion is absent from it. **The test
      is what makes criterion 4 checkable at all**, because the consent screen itself is the
      human's and cannot be asserted from here.
      *Verified: `TURSO_CONSENT_SCOPES` is `["read", "db:create", "db:mint-token"]` and two tests pin it: one asserts the array by value, the other asserts no scope in it destroys anything. Deletion and rotation are both absent.*
- [x] The token exchange and the authorization URL are exercised against a loopback HTTP server,
      as [[rules/credentials]] endorses under *Transport testing*. The serialisation and the status
      handling are the subject, and a live server tests them worse.
      *Verified: 17 tests drive registration, the authorization URL, the exchange and the listing against one scripted loopback server at the paths Turso publishes, which is what *Transport testing* endorses.*
- [x] The Platform API token reaches the OS keyring under one new service, `rentable.turso-platform`,
      beside the two that exist. A test asserts it is written nowhere else: not a file, not a
      column, not an environment variable, not a log line.
      *Verified: `rentable.turso-platform` appears in `consent.rs` and nowhere else in the tree. `nothing_but_this_module_names_the_platform_token_service` walks the source and `the_consent_writes_no_log_line_that_could_carry_the_token` covers the log. The grep test was mutation-checked: planting the service name in `settings.rs` fails it.*
- [x] `organization_consent_begin` and `organization_consent_result` exist as Tauri commands with
      the shapes [[efforts/819-an-organization-hosts-its-own-workspaces/spec]] gives under
      *Interfaces*. `organization_consent_result` returns the organizations the token can reach and
      whether each is personal, which is what requirement 22 needs, and it returns **no token**.
      *Verified: both exist in `sync/command.rs` and return the plan's shapes, `{ session_id, authorization_url }` and `{ status, organizations: [{ slug, is_personal }] }`. `TursoConsentResult` carries no token and its doc comment says so. It carries one field beyond the plan, `error`, because a status of `failed` with nothing to show is a screen that can only say something went wrong.*
- [x] A failed or abandoned consent leaves nothing in the keyring and says which of the two it was.
      A user who closes the browser tab is the common case, not the exceptional one.
      *Verified: six tests cover it: declined, refused, unanswered until the patience runs out, a state that does not match, a refused exchange and a refused listing. Each asserts the keyring is empty, and `Declined` is a separate outcome from `Failed`, which is what tells the two apart. Nothing is filed until the exchange and the listing have both succeeded, so a failure has nothing to clean up.*
- [x] `cargo test`, `cargo clippy` and the repository's gates pass.
      *Verified: `cargo test --manifest-path ./tauri/Cargo.toml -- --test-threads=1`, which is what `pnpm test:rust` runs and what `[[references/cargo]]` says is required, reports 204 passed, 0 failed, 4 ignored. `cargo fmt --check` clean, `cargo clippy --all-targets` five warnings all pre-existing and none in this ticket's files, `pnpm check`, `eslint`, `pnpm test` (4 of 4) and `pnpm build:web` pass, and 189 artifacts validate.*

### 04 · spike(sync): one real consent settles what no probe could

A human completes one Turso consent against a real account through ticket 03's flow, and the
effort's load-bearing assumption is answered rather than assumed. What the run observes is written
to `evidence/prototypes/` with the same source, observation, interpretation, conclusion separation
the research file uses, and both remaining open questions in the spec close or are recorded as
still open with what was learned.

Traces requirement 3, requirement 4 and requirement 22 of
[[efforts/819-an-organization-hosts-its-own-workspaces/spec]], and its criterion 3. It is the only
ticket that can settle the spec's first assumption, which is why it is placed before everything it
does not gate.

- [x] **The authorize endpoint is driven with a loopback redirect and the result is recorded**,
      whichever way it goes. If it is honoured, the assumption becomes a fact and the first risk in
      the spec is struck. If it is refused, the refusal is recorded verbatim with its status and
      body, and the spec's requirement 3 is rewritten to the pasted-token fallback in the same
      change.
      *Verified: it is honoured. Three consents completed, the callback arrived on the loopback,
      and the token exchange answered 200 for a public client with no secret. The spec's first
      risk now reads `~~The consent flow is refused at the authorize step~~ **Struck 2026-08-30.**`
      and its Assumptions section records both assumptions as settled, with what settled them. The
      refusal that preceded the fix is recorded verbatim in the evidence file, which is where the
      missing `resource` parameter was found.*
- [x] Open question one is answered: whether the consent screen grants the scope set the caller
      requests, or presents the human the full picker. What the screen actually showed is
      described, and the scopes on the issued token are read back and compared with what was asked.
      *Verified: the screen is described in the evidence file as a group picker with no create
      option. Three scopes were asked for and the token's `scopes` claim carries nine, the three
      plus `db:configure`, `db:delete`, `db:rotate-creds`, `group:configure`, `group:mint-token`
      and `group:rotate-creds`. It is the full picker.*
- [x] Open question two is recorded as **moot rather than answered**, with why. `GET /v1/organizations`
      answers 403 to a group-scoped token, so it cannot be read back, and requirement 22 no longer
      has two branches to make reachable: the organization is whichever holds the group the human
      picked. The account's tier is still described, because the run happened on one.
      *Verified: the spec's second open question reads `**Moot rather than answered.**` and gives
      the reason. The tier is described in two places, the spec's Assumptions note and the
      evidence file's Findings, both as free tier.*
- [x] The spec's *Open questions* section is edited to reflect what closed, in the same change, and
      **`flag: discussion` is left on the issue for the human to remove**. That label is theirs by
      [[skills/specify]] and this ticket does not take it off.
      *Verified: the section is rewritten, both questions are struck through with what closed them,
      and a third is opened that the prototype raised and could not close. `gh issue view 819`
      still lists `flag: discussion` among the labels.*
- [x] The evidence file names what was **not** checked, in the shape the research file already
      uses. A prototype that reports only what it found reads as more complete than it is.
      *Verified: `evidence/prototypes/one-real-consent.md` carries a `Not checked` section of seven
      items, including the one that matters most, that the token's own claims were never decoded.*

### 05 · feat(sync): the Platform API client moves into Rust

`sync/turso/platform.rs` does what `apps/control-plane/src/workspace/turso.ts` does today: create a
database, mint a credential for it with an expiry, and delete one. It keeps `turso.ts`'s port
shape, so its tests answer in memory the way the control plane's do. It is **given** the
organization slug and the group rather than discovering either, and it creates one database against
a live account once to prove the port is honest.

Traces requirement 4 and requirement 20 of
[[efforts/819-an-organization-hosts-its-own-workspaces/spec]], and its criterion 11.

- [x] The operations `createDatabase`, `mintToken` and `deleteDatabase` exist in Rust with the same
      arguments and the same failure vocabulary they have in TypeScript, and a fake implementation
      of the port answers them in memory so every caller above is testable without a network.
      *Verified: `sync/turso/platform.rs` is the `TursoPlatform` trait with `create_database(name)`,
      `mint_token(database_name, expiration)` and `delete_database(name, intent)`, `PlatformApi` as the
      real implementation and `InMemoryPlatform` under `#[cfg(test)]` as the fake every caller above is
      tested against. The failure vocabulary is `PlatformError::{Unreachable, Refused}`, `turso.ts`'s two,
      with the same sentences (*try again in a moment*, *trying again will not help*) and Turso's own text
      never in them; `AccountRefused` and `NoAuthority` are the two additions the criteria below ask for.
      Fourteen scripted-server tests pin the paths, the method, the bearer header, the body, both hostname
      spellings, the query, and each failure mapping; `the_in_memory_platform_keeps_the_facts_turso_keeps`
      pins the fake's unique names, protected creates, recorded mints and recorded deletions.*
- [x] **Nothing here lists organizations.** A group-scoped token answers 403 at that endpoint
      ([[efforts/819-an-organization-hosts-its-own-workspaces/evidence/prototypes/one-real-consent]]), and requirement 22 no longer
      needs it. A test asserts no call is ever made to `/v1/organizations`.
      *Verified: `assert_never_lists_organizations` walks every request the scripted server recorded across
      the create, the mint and the delete and fails on a target of `/v1/organizations`; nothing in the
      module builds that path, and every URL is under `/v1/organizations/{slug}/databases`.*
- [x] **Delete protection is turned on for every database this creates**, in the same operation that
      creates it rather than in a later pass, so a database is never briefly unprotected. Requirement
      4 asks for it because the granted scope set carries deletion whatever was requested. The
      module's own documentation states that a caller holding `db:configure` can turn it off again,
      so nobody reads it as a guarantee.
      *Verified: Turso's create takes no protection field (checked against
      `docs.turso.tech/api-reference/databases/create` on 2026-09-11), so the protection is a second
      request, `PATCH .../databases/{name}/configuration {"delete_protection": true}`, made inside
      `create_database` before it returns. The window is one request wide and unavoidable; what the
      operation guarantees is that nothing unprotected is handed back: a create whose protection request
      fails removes the database it made and reports the create failed, which
      `a_database_that_cannot_be_protected_is_removed_and_the_create_fails` pins, and
      `creating_a_database_names_it_groups_it_protects_it_and_reads_the_hostname_back` asserts the create is
      exactly two requests. The module comment states that the same grant carries `db:configure`, so the
      protection is a barrier and not a guarantee, and `delete_database` is the one path that lifts it.*
- [x] **No group is created.** Nothing available to the application can create one, and requirement
      3 puts that step in the customer's hands before the consent. The group is a value this port is
      handed.
      *Verified: `PlatformApi::new(endpoint, organization)` takes a `TursoOrganization` carrying the slug and
      the group, and the group appears only in the create's body. No request in the module targets
      `/groups`.*
- [x] **Deletion is behind an explicit caller-supplied intent**, not merely a method that exists.
      Requirement 4 permits deleting only while the human is deleting a workspace in the interface
      at that moment, and a port that offers deletion as freely as creation makes that requirement
      unenforceable from the outside.
      *Verified: `delete_database` takes `DeletionIntent`, an enum with the two reasons [[references/turso]]
      permits under *Never run*, `WorkspaceDeletedByHuman` and `CreatedAndUnreferenced`, so there is no
      way to call it without naming one, and the intent is written to the diagnostics log with the
      database name. The fake records `(name, intent)` per deletion so a caller's reason is assertable.*
- [x] A quota or billing refusal is a distinguishable error rather than a generic HTTP failure.
      Requirement 25 needs to tell an account problem from a network problem, and the place that
      distinction is made is here, at the response, not three layers up by guessing at a message.
      *Verified: `PlatformError::AccountRefused` is decided in `call`, at the response: `402`, or a 4xx whose
      `error` body carries the words Turso publishes for the condition (*quota*, *blocked*, *billing*,
      *exceeded*). Turso documents no status for it on any endpoint, which the function's comment says,
      along with what will correct it: the first real one anybody sees.
      `a_refusal_that_belongs_to_the_account_is_told_apart_from_one_about_the_request` drives a 402 and a
      quota body to `AccountRefused` and a `group not found` to `Refused`, and asserts the account message
      names the account and not sync. Its crossing to the web layer is `PreconditionFailed` with that
      message for now; the code requirement 25's surface needs is ticket 17's.*
- [x] Live, once, and asked for first: a database is created in the group the consent named, a
      credential is minted for it, delete protection is asserted on, and the database is deleted
      again by the same run after the protection is lifted. Admitted by name in ticket 01.
      *Verified: 2026-09-11, asked for first and the database named beforehand.
      `platform_live_creates_protects_mints_and_removes_one_database` ran with the 2026-08-30 consent's
      token handed through the test process's environment, `TURSO_ORG=saud-alnasser`,
      `TURSO_GROUP=rentable`. It created `t819-05-18d450c2cbb1d764` at
      `t819-05-18d450c2cbb1d764-saud-alnasser.aws-eu-west-1.turso.io`, read `delete_protection: true`
      back from `GET .../configuration` rather than from the port's own belief, minted a three-part JWT
      for `1h`, lifted the protection and deleted the database, all in one run that printed `ok`. The
      account holds nothing this run made. The `PATCH .../databases/{name}/configuration` path the
      reference doubted is the one that worked, and the reference is corrected in the same commit.*
- [x] `cargo test`, `cargo clippy` and the repository's gates pass.
      *Verified: `cargo test --manifest-path ./apps/desktop/tauri/Cargo.toml -- --test-threads=1` gives
      `264 passed; 0 failed; 6 ignored`, sixteen of them this module's and the sixth ignored its live
      test. `cargo clippy --all-targets` gives the same five warnings that stand at the branch point,
      none in `platform.rs`. `cargo fmt --check` is clean.*

### 06 · feat(organization): the vault is a key schedule and nothing else

`organization/vault.rs` derives a member key from a password, seals and unseals an X25519 secret
under it, seals a credential to a member's public key, and re-seals everything under a new
password. It is pure functions over bytes: no database, no network, no Turso, no rows. It is built
test-first, alone, while there is nothing else in the diff to look at instead.

Traces requirement 9 and requirement 13 of
[[efforts/819-an-organization-hosts-its-own-workspaces/spec]], and its criterion 9 and
criterion 13. The key schedule is given in
[[efforts/819-an-organization-hosts-its-own-workspaces/spec]] under *The key schedule* and is not
restated here.

- [x] Every operation in the schedule exists and round-trips under test: derive, seal the secret
      key, seal to a public key, unseal, re-seal under a new password.
      *Verified: all six round-trip under test, the five the outcome names and the invitation seal the plan's schedule also lists, over 29 tests. Built test-first: the interface went in with unimplemented bodies and all 29 were watched failing before a line of it existed.*
- [x] **A wrong password yields no usable key and no distinguishable failure.** The AEAD tag fails
      and that is the whole of it. There is no comparison, no boolean, and no branch a modified
      client could take, which is requirement 9's actual content and criterion 9's test.
      *Verified: over the shipping half of the file, lines 1 to 603, there is no `==`, no `!=`, no function returning `bool` and no stored verifier. Every unseal failure returns one shared `unopenable()` carrying one fixed message, and a wrong password, a tampered ciphertext, a truncated one, another member's key and a low-order curve point all reach it.*
- [x] `kdf_params` is a value the caller passes and the module stores, never a constant compiled in.
      Raising the cost later must be a re-seal on next sign-in rather than a migration, and a
      hard-coded parameter is what makes it a migration.
      *Verified: `KdfParams` has no `Default` and no constant, and the shipping half holds no cost literal at all. `a_vault_opens_at_the_cost_it_was_sealed_at_rather_than_a_current_one` is the test.*
- [x] **Argon2id at `m = 256 MiB, t = 3, p = 1` is measured on real hardware and the number is
      written into the ticket**, on the slowest machine available. If it is unusable the parameters
      move, and moving them weakens the only defence this design has, so the trade is recorded
      here rather than discovered at sign-in.
      *Verified: measured on an AMD Ryzen 9 9950X at 257, 258 and 273 ms in release against 4.71 s unoptimized, recorded above under *The Argon2id measurement* with the caveat that this is the fastest machine here rather than the slowest. The parameters stand and nothing moved.*
- [x] A test asserts that **no key held by one member opens another member's sealed secret key**.
      This is what stops an escrow copy arriving later as a convenience, which the spec forbids
      under *Constraints* and requirement 13 settles.
      *Verified: `no_key_one_member_holds_opens_another_members_sealed_secret_key` tries every key anybody ever holds against a vault they did not build, and `a_credential_sealed_to_one_member_does_not_open_for_another` covers the grant.*
- [x] Test vectors are fixed rather than generated: a known password, a known salt, and a known
      ciphertext checked in, so a dependency upgrade that silently changes an algorithm fails the
      suite instead of re-deriving a different answer and passing.
      *Verified: five vectors are checked in and four were computed outside this crate: OpenSSL 3.5.7 for the member key and the key agreement, RFC 5869 for the expansion, RFC 7748 for x25519, and a standalone XChaCha20-Poly1305 checked against RFC 8439. Mutating `Argon2id` to `Argon2i` and dropping the public key from the associated data each failed exactly three tests, and 26 of the 29 passed under both, which is why round trips alone would have shipped both defects.*
- [x] The new dependencies are `argon2`, `chacha20poly1305`, `x25519-dalek` and `hkdf`, each
      justified in the commit. `sha2`, `base64`, `rand` and `keyring` are already in the manifest.
      *Verified: all four are justified in the commit and again where each is added in `Cargo.toml`. This criterion's own parenthetical is wrong and is left as written: the crate already in the manifest is `getrandom` 0.4.3 rather than `rand`, and it is what this module draws bytes through. Nothing was added for it and nothing is missing.*
- [x] `cargo test`, `cargo clippy` and the repository's gates pass.
      *Verified: `cargo test` 184 passed, 0 failed, 4 ignored. `cargo fmt --check` clean. `cargo clippy --all-targets` five warnings, every one pre-existing and none in `src/organization/`. `pnpm check`, `pnpm exec eslint .` and `pnpm test` (4 of 4 tasks) pass, and `189 artifacts checked, no failures`.*

### 07 · feat(organization): authority is signed along a chain

`organization/authority.rs` issues an administrator certificate under the organization key, signs
the authority fields of a row, verifies a row against the chain, and refuses a row signed by a
revoked certificate. It is the only place in the tree where a signature is checked, and like the
vault it is pure functions over bytes.

Traces requirement 16 of [[efforts/819-an-organization-hosts-its-own-workspaces/spec]] and its
criterion 16. The two-level chain and the fields it covers are given in
[[efforts/819-an-organization-hosts-its-own-workspaces/spec]] under *Authority is signed along a
two-level chain* and *Data model*, and are not restated here.

- [x] The organization key signs an administrator's signing key as a certificate; an administrator
      signs rows; a verifier checks the row's signature **and** the certificate that authorises it
      **and** that the certificate is not revoked, in that order and with no path that skips the
      last one.
      *Verified: `verify` runs the three checks in that order, the row against the key its certificate names, the certificate against the key the caller pinned, then revocation, and the only `Ok` in the function is below the third. `verify_signature` is private, so a caller cannot reach the first check without the other two.*
- [x] A test performs exactly the attack criterion 16 names: a member writes another member's row
      with an altered `role`, and the verifier rejects it. The same test covers an altered
      `public_key` and an altered `certificate_id`, because forging any of the three is the same
      attack wearing a different field.
      *Verified: `a_member_row_rewritten_by_another_member_is_rejected` is exactly that attack and covers all three in one test: the member promotes their own `role`, points the row at a key they hold the secret half of, and points it at another certificate.*
- [x] **A row signed by a certificate that was later revoked is rejected**, and a test covers it
      separately from the forged-row test. The plan names the failure mode by name: a client that
      verifies the row and forgets the certificate accepts a revoked administrator.
      *Verified: `a_row_signed_by_a_certificate_that_was_later_revoked_is_rejected` and `a_revoked_certificate_still_carries_the_signature_it_was_issued_with` are separate from the forged-row test, and the second is what proves the third check is not the second one in disguise. Deleting the revocation check fails four tests; it was deleted, watched failing, and restored.*
- [x] The fields under signature are exactly those the plan lists, and a test fails if a new field
      is added to a signed row without being covered. `sealed_secret_key`, `kdf_salt` and
      `kdf_params` are deliberately **not** signed, and a test pins that too, because it is what
      makes a password change a write a member may perform on a database they hold full access to.
      *Verified: `MemberAuthority` is `public_key`, `role` and `permissions` with `certificate_id` bound in through the preimage; `WorkspaceAuthority` is the database identity; `GrantAuthority` is the whole of the row. `the_fields_under_signature_are_exactly_the_ones_the_plan_lists` pins the set, and a new field left uncovered is a compile error, `E0027`. `a_members_vault_is_not_under_signature_so_a_password_change_needs_no_administrator` pins the exclusion through the real vault: create, sign, `reseal_vault` under a new password, and the signature still verifies.*
- [x] The organization's verifying key is an input to verification, never read from the database
      being verified. A test that hands the verifier a database whose stored verifying key was
      swapped still rejects the rows.
      *Verified: the key is a parameter of `verify` and nothing in the module reads one from anywhere. `a_database_re_signed_under_another_organization_key_is_still_rejected` is the swapped-key test.*
- [x] `ed25519-dalek` is added and justified in the commit.
      *Verified: justified in the commit and again where it is added in `Cargo.toml`, on the ground that `curve25519-dalek` 5 is already compiled here for the vault, so this is the same family over the same field rather than a second curve to review.*
- [x] `cargo test`, `cargo clippy` and the repository's gates pass.
      *Verified: `cargo test --manifest-path ./tauri/Cargo.toml -- --test-threads=1` reports 230 passed, 0 failed, 4 ignored. `cargo fmt --check` clean, `cargo clippy --all-targets` the same five pre-existing warnings and none in this module, `pnpm check`, `eslint` and `pnpm test` (4 of 4) pass, and 189 artifacts validate.*

### 08 · feat(organization): the organization database is a replica

`organization/store.rs` holds the organization database's schema and the queries over it, and the
desktop opens it as a second `turso::sync::Database` beside the workspace engine. What the control
plane's four tables knew now lives on the customer's account, sealed and signed, and a second
machine reads what the first wrote.

Traces requirement 1, requirement 2 and requirement 15 of
[[efforts/819-an-organization-hosts-its-own-workspaces/spec]], and its criterion 1, criterion 2 and
criterion 15. The schema is given in
[[efforts/819-an-organization-hosts-its-own-workspaces/spec]] under *Data model* and is not
restated here.

- [x] The seven tables exist with the columns the plan lists, and a workspace names an organization.
      Two workspaces of one organization exist at once and nothing constrains an account to one,
      which is what `workspace.ownerAccountId` being `.unique()` prevented.
      *Verified: `organization/store.rs` creates the seven tables of the plan's data model as `SCHEMA`, and
      `TABLES` names them; `the_seven_tables_exist_and_an_organization_holds_two_workspaces_at_once`
      compares `TABLES` against `sqlite_master`, writes two workspaces into one organization and reads
      both back verified, and reads `PRAGMA table_info(workspace)` to assert no column names an owner.
      A workspace names its organization by living in that organization's database, which is the one
      the row is in; there is no account to constrain. One column the plan lists is deliberately absent:
      `member.email_local_hint`, which the plan's own paragraph beneath the schema calls a locally-stored
      convenience rather than a column, and which in the database would be an address in the clear
      against criterion 15. Recorded in the run log rather than edited into the plan.*
- [x] A boundary test over the organization schema fails if a rents domain table appears in it, in
      the shape `apps/control-plane/src/tests/boundary.test.ts` already has for the control plane.
      **The organization database and a workspace database are never one database**, and the spec
      settles why under requirement 2.
      *Verified: `no_rents_domain_table_and_no_session_table_appears_in_the_organization_schema` reads every
      `CREATE TABLE` out of the shipped workspace migrations, seven concepts, and fails if any of them
      is among the organization's tables, in the shape the control plane's boundary test has: the list
      is read rather than written down, so an eighth concept arrives in the test on its own. It also
      asserts `session` is absent, which is requirement 18. The two databases are two files by
      construction: `OrganizationStore::replica_path` is `org-<id>.db` and a test asserts it differs from
      `Database::replica_path` for the same id.*
- [x] Given only what an invite link carries and a `read-only` credential, no email address, display
      name, or workspace name is readable from a populated organization database. A test asserts
      this against real rows rather than against an empty table.
      *Verified: `a_link_holder_reads_no_email_no_display_name_and_no_workspace_name` populates two members,
      two workspaces and an organization row, then reads every text and blob cell of every table through
      the raw connection, as a read-only credential would, and asserts neither address, neither name,
      neither workspace name nor the organization's name appears in any of the 60-odd cells. It then
      reads the verified rows and shows a content key the link does not carry opens nothing, while the
      organization's does. `vault.rs` gained the content key for it: `ContentKey`,
      `generate_content_key`, `seal_content` and `open_content`, with the column name bound as
      associated data so a ciphertext moved between columns does not open, and two vault tests cover
      the key and its travel to a member as a sealed box.*
- [x] Every write through this module signs what ticket 07 says is signed, and every read verifies
      it. A row that fails verification is refused rather than logged and used.
      *Verified: `write_member`, `write_workspace` and `write_grant` each call `authority::sign` over the
      fields ticket 07 names, and `members`, `workspaces` and `grants` each pass every row through
      `verified`, which finds the certificate and calls `authority::verify`; there is no read path
      without it. `what_was_written_signed_is_read_back_verified` reads everything back.
      `a_row_another_member_altered_is_refused_on_read_and_named` performs criterion 16's write through
      the raw connection and asserts the read is refused naming `member-staff`.
      `a_row_signed_under_a_revoked_or_unknown_certificate_is_refused` covers a revoked certificate and
      one nobody issued, and `a_database_signed_under_another_key_verifies_for_nobody_holding_the_real_one`
      covers a database rewritten under another organization key. A refusal is an `Integrity` error
      that ends the read, not a row dropped and the rest used.*
- [x] **Two synced databases are open at once and it is proved rather than assumed.** The plan
      records this as an untested capability of `turso` 0.8.0-pre.7 that would first appear as a
      hang on turso's IO thread, the same shape `install_crypto_provider` guards. A test opens the
      organization replica and a workspace replica together and does work on both.
      *Verified: `the_organization_replica_and_a_workspace_replica_are_open_at_once` opens the organization
      store and a workspace replica through `Database::open_replica` in one process, with no remote as
      the application runs offline, interleaves writes and reads on both, and reads both back. The live
      test below did the same with two engines against real remotes. Neither hung. `AppState` gained
      `organization: Arc<RwLock<Option<OrganizationStore>>>` beside `db`, `None` until sign-in.*
- [x] Live, admitted by ticket 01: machine A writes, machine B reads it back, against a database
      this run provisions and removes.
      *Verified: 2026-09-11, asked for first and the database named beforehand.
      `organization_live_a_second_machine_reads_what_the_first_wrote` provisioned
      `t819-08-18d4538af90c43f0` in group `rentable` through `PlatformApi`, minted a `1h` token, opened
      replica A, installed the schema over the sync connection, wrote the populated organization and
      pushed; opened replica B in a second directory, pulled, read two members and two workspaces
      verified against the pinned key, and opened a sealed display name; then deleted the database as
      `CreatedAndUnreferenced`. It printed `ok`. The account holds nothing the run made.*
- [x] `cargo test`, `cargo clippy` and the repository's gates pass.
      *Verified: `cargo test --manifest-path ./apps/desktop/tauri/Cargo.toml -- --test-threads=1` gives
      `275 passed; 0 failed; 7 ignored`, eleven of them new and the seventh ignored the live test above.
      `cargo clippy --all-targets` gives the same five warnings that stand at the branch point, none in
      this diff. `cargo fmt --check` is clean.*

### 09 · feat(organization): a first run creates an organization and types nothing

An owner installs the application, names their organization, sets a password, and grants the
consent in a browser over a group they prepared in Turso's dashboard. The application discovers the
organization slug, provisions the organization database into that group, writes the organization
key and the owner's member row, and the owner is signed in. No token, slug, group name, or URL is
typed into this application.

Traces requirement 3, requirement 21 and requirement 22 of
[[efforts/819-an-organization-hosts-its-own-workspaces/spec]], and its criterion 3, criterion 21
and criterion 22.

- [x] A walk-through test of the setup path asserts that **the only text entered is the
      organization's name and a password**. It asserts over the fields the walk presents, so a
      field added later that asks for a slug fails the test rather than passing review.
      *Verified: the walk is data before it is a screen. `src/lib/organization/setup.ts` describes the
      three steps with the fields each presents, and `component/setup-walk.svelte` draws its inputs
      from that description. `tests/setup.test.ts` asserts `fieldsPresented()` is exactly
      `['name', 'password']` and that no field matches slug, group, token, url, host or secret;
      `tests/setup-walk.svelte.test.ts` renders the naming step and asserts the document holds exactly
      two inputs, `name` and `password`, and renders the connect step and asserts it holds none. A
      field added later fails one or both.*
- [x] The application provisions into the organization holding the selected group, without asking,
      because there is nothing to ask: a group-scoped token cannot list organizations and cannot tell
      a personal account from a team one. **The screen states what succession costs before the
      organization is created**, in every case rather than only for a personal account, and names
      group transfer as something the customer performs in Turso rather than something offered here.
      A test covers the statement being shown and asserts no organization listing is attempted.
      *Verified: `organization/setup.rs` never lists organizations: it discovers the slug through
      `discovery::organization`, or creates the first database through the MCP server on an empty group
      and reads the slug off the listing that follows, and provisions into that. `tests/router.test.ts`
      pins the router's four procedures by name and that none lists anything; the Rust `platform.rs` test
      walks every request and fails on `/v1/organizations`. The succession statement is the connect
      step's `succession` statement, shown before any field is typed:
      `statementsBeforeCreation()` includes it, the component test finds its text on the connect step,
      and `the_succession_statement_names_turso_as_where_a_group_moves_in_both_locales` asserts both
      locales name Turso as where a group moves and say rentable does neither.*
- [x] **The group preparation is explained, not asked for.** The setup walk tells the owner to
      create an empty group in Turso's dashboard and why it matters, before sending them to the
      consent. A test asserts the walk presents no field for it, so explaining it never becomes
      asking for it.
      *Verified: the connect step's `groupPreparation` statement tells the owner to create an empty group
      in Turso's dashboard and why, with an `open turso dashboard` action beside the consent. The step
      declares `fields: []`, `setup.test.ts` asserts the explaining step asks for nothing, and the
      component test asserts the connect step renders no input at all.*
- [x] The organization key is generated here and the owner's certificate is issued under it. Where
      the organization key lives is a decision this ticket makes and records in the commit; it is
      not in the database it protects.
      *Verified: **the organization key is derived from the owner's vault secret and stored nowhere**, and
      so is the owner's administrator signing key; `MemberSecretKey::derive_seed` (HKDF-SHA256 over the
      X25519 secret with a purpose string) is the derivation and `setup.rs`'s module comment records why
      the two other homes were rejected: a column is the database the key protects, and this machine's
      keyring fails requirement 6 on the second machine. A derived key follows the password to any
      machine, survives a password change because a change re-seals the same secret, and is replaced by
      a reset, which is when certificates are reissued. The owner's certificate is issued under it at
      creation and written first. `a_first_run_creates_the_database_the_keys_the_rows_and_the_link...`
      opens the owner's vault with the password, derives the key, and asserts its verifying key is the
      one the join link pinned; `a_seed_follows_from_the_secret_and_the_purpose_and_survives_a_password_change`
      pins the derivation. Recorded in the commit as the ticket asks.*
- [x] The join link the owner can hand out is produced, carrying the organization's verifying key,
      its remote URL, and a read-only credential, and carrying nothing that is useful alone.
      *Verified: `organization/link.rs` is `JoinLink { organization_id, verifying_key, remote_url,
      read_only_credential }` under `rentable://join/<base64url>`; the read-only credential is minted
      with `never` as its lifetime so the link does not go stale (requirement 23).
      `a_link_carries_the_four_fields_and_nothing_else` pins the field set; the first-run test decodes
      the link and asserts the remote and the credential are the organization database's. What the
      link is useful for alone is a read of sealed, signed rows, which ticket 08's secrecy test covers.*
- [x] Every screen this adds renders correctly in Arabic and in English, right to left and left to
      right, and the strings are keyed the way this repository already keys them.
      *Verified: the strings are under `organization.setup.*` and `layout.signIn.setUpOrganization` in both
      `en/index.ts` and `ar/index.ts`, keyed as the neighbouring `organization.disconnect*` keys are, and
      `i18n-types.ts` carries them in the generator's own format. The component test renders the naming
      step and the done step under `ar` and asserts the same two fields, the Arabic title, and `dir="ltr"`
      on the link, which is a machine's string ([[rules/frontend]], *i18n*). The surface is the shared
      `StandaloneSurface`, which every other application screen already renders in both directions.*
- [x] A consent the human abandons leaves no half-created organization: either the run completes or
      it leaves nothing, and a test drives the abandonment.
      *Verified: `an_abandoned_consent_leaves_a_first_run_nothing_to_spend_and_nothing_is_created` in
      `consent.rs` drives a consent to `Abandoned` through the scripted authorization server and asserts
      `setup::authority()` refuses with `NotConfigured` naming the consent, with no request made. The
      screen shows `consentAbandoned` and offers the consent again, which the component test covers.
      And a run that fails after the database exists leaves nothing either:
      `a_first_run_that_fails_after_the_database_exists_leaves_nothing` refuses the first mint and
      asserts the database is deleted as `CreatedAndUnreferenced`, the replica file is gone, and this
      machine records no organization.*
- [x] `pnpm check`, `pnpm lint`, `pnpm test`, `cargo test` and `cargo clippy` pass.
      *Verified: `pnpm check` 0 errors over 9219 files; root `pnpm lint` (prettier and eslint) clean;
      `pnpm test` 891 node tests and 11 component tests pass; `vite build` builds;
      `cargo test --manifest-path ./apps/desktop/tauri/Cargo.toml -- --test-threads=1` gives
      `289 passed; 0 failed; 7 ignored`; `cargo clippy --all-targets` the same five pre-existing warnings;
      `cargo fmt --check` clean. `pnpm build` through `tauri-with-env.mjs` cannot run in this deep
      worktree for the pnpm path reason the run log already records; `vite build` is what it wraps.*

### 10 · feat(organization): a password unlocks a vault, offline, in any organization

The login screen lists the organizations this machine has joined and switches between them. A
member picks one, types an email and a password, and the password unlocks their credentials rather
than being compared against anything. It works with the network down.
`apps/desktop/src/lib/sync/admission.ts` is rewritten: its three reasons are replaced by the
organization's own.

Traces requirement 9, requirement 10, requirement 17, requirement 18 and requirement 21 of
[[efforts/819-an-organization-hosts-its-own-workspaces/spec]], and its criterion 9, criterion 10,
criterion 17, criterion 18 and criterion 21.

- [x] **The sign-in check is replaced with one that always returns true, and the workspace still
      cannot be opened.** This is criterion 9 and it is the test that proves the password is not a
      comparison. Everything else here is ordinary; this one is the point.
      *Verified: there is no check to replace, and
      `a_client_that_skips_the_password_check_still_cannot_open_a_grant` in `organization/session.rs`
      performs the skip: it takes the owner's grant and sealed content key off the replica, carries on
      with a secret the password did not produce, as a client that ignored the vault refusing to open
      would, and asserts neither opens. It then reads the module's shipping half and asserts no function
      returns a `bool` and nothing compares a password. `a_wrong_password_opens_nothing_and_says_only_that`
      asserts the one sentence a wrong password gets and that no credential was unsealed.*
- [x] A member whose password has never been changed is refused every other command until they
      change it, and the refusal is at the command rather than at the screen. An interface that
      merely declines to render the next page is not this.
      *Verified: `MemberSession::settled()` is the refusal, `PreconditionFailed` naming the password change,
      and `a_member_who_must_change_their_password_is_refused_by_the_guard` pins it. It is at the
      command layer by construction: a command asks the session before it acts. **Stated plainly: no
      command exists yet for it to guard**, because the four this ticket and the last landed are the
      state read, the sign-in, the sign-out and the first run, none of which a locked-out member may be
      refused. Every command tickets 11, 13 and 14 add calls it first, and the session facts carry
      `mustChangePassword` so the screen that follows sign-in is the change-password surface. Recorded
      in the run log for the reviewer rather than ticked around.*
- [x] Sign-in succeeds with the network down on a machine that has signed in before. The local
      replica serves it, which is what removed the three-day window
      [[contexts/desktop/remote-sync]] describes.
      *Verified: `a_password_opens_the_vault_with_no_remote_and_the_facts_follow_from_the_rows` signs in over a
      replica opened with no remote at all, and the facts, the role and the unsealed credential all
      follow from the rows on the machine. `organization_sign_in` opens the replica through the same
      `open_replica` every replica uses, which opens whether or not the remote answers, and pulls only
      after the vault is open, best effort. `admission.ts` takes no clock any more, and its test asserts
      `organizationAdmission.length === 1`.*
- [x] Two organizations are joined on one machine, both appear at sign-in, and switching between
      them changes what is open and requires no reinstall. One person may hold different roles in
      each.
      *Verified: `two_organizations_on_one_machine_open_with_their_own_passwords_and_roles` records two joined
      organizations on one machine, opens the first as its owner and the second as a member who must
      change their password, asserts each password opens only its own, and reads each organization's
      facts. The card lists what the machine has joined and picks one with a select where there are
      several, and `two_joined_organizations_are_still_one_locked_door` covers the wall's side.
      Switching is a sign-out and a sign-in: `organization_sign_out` drops the keys and the replica
      and the next `organization_sign_in` opens another, with no reinstall and no second machine.*
- [x] `admission.ts` no longer answers `noAccount`, `windowClosed` or `noSession`. What replaces
      them is stated in terms of the organization and the vault, and every caller of
      `workspaceAdmission` is updated rather than left with a compatibility shim.
      *Verified: `workspaceAdmission(state, now)` is gone and `organizationAdmission(state)` answers
      `noOrganization` or `locked` off the organization state, or admits with the session. Every caller
      moved: `layout/startup.ts` admits on `organization.getState()`, signs in with an organization and
      a password, signs out through the shell, and lost `retrySession`, the consent phase and the
      Google port; `api/context.ts` resolves the acting identity off the session, with the member id
      where the account id stood; `routes/+layout.svelte` hands the card the organizations and reads
      who is in off the session. No shim remains: `signInWithGoogle` has no caller on the startup path
      and `sync/tests/admission.test.ts` is rewritten in the organization's terms.*
- [x] Argon2id runs where a person is waiting, so the screen says it is working. The measurement
      from ticket 06 decides whether that is a spinner or something more honest.
      *Verified: the card marks the surface busy and says `unlocking your place in the organization. this takes
      a moment on purpose.` while the shell derives the key, and the button says working. Ticket 06
      measured 257 to 273 ms in release on the fastest machine available, which is too short to fill a
      bar and too long to show nothing, so it is a sentence.*
- [x] Both locales, both directions, for every screen this adds.
      *Verified: `layout.signIn.*` gained ten keys and `layout.noWorkspace.*` two, in `en` and `ar`, keyed as
      their neighbours are; `startup-sign-in.svelte.test.ts` renders the locked card in English and in
      Arabic and asserts the same one field, and renders the no-workspace surface in both. The surfaces
      are the shared `StandaloneSurface`, which every application screen already renders in both
      directions.*
- [x] `pnpm check`, `pnpm lint`, `pnpm test`, `cargo test` and `cargo clippy` pass.
      *Verified: `pnpm check` 0 errors over 9221 files; root `pnpm lint` clean; `pnpm test` 889 node tests and
      17 component tests pass; `vite build` builds; `cargo test` single-threaded
      `294 passed; 0 failed; 7 ignored`; `cargo clippy --all-targets` the same five pre-existing
      warnings; `cargo fmt --check` clean.*

### 11 · feat(organization): an administrator invites a member

The administration dashboard invites a member by email, names their role and the workspaces they
belong to, and produces a link and a generated password. The application says plainly that it
cannot send them. An invitation has a lifetime, is revocable, and is reissuable. Which acts a
member may perform is decided by their role, and every act in `ADMINISTRATION` is covered.

Traces requirement 7, requirement 11, requirement 12, requirement 21 and requirement 23 of
[[efforts/819-an-organization-hosts-its-own-workspaces/spec]], and its criterion 7, criterion 12,
criterion 21 and criterion 23.

- [x] Inviting produces a link and a generated password, and the interface states that it cannot
      send them and offers what a person needs in order to send them themselves. **The generated
      password is not derived from the email or the display name**, and a test asserts that rather
      than asserting it merely differs.
      *Verified: `organization/invite.rs::invite_member` writes the member's vault under a drawn
      password, seals the content key and the grants to them, and returns `Invited` with the join
      link carrying the invitation's half and the password shown once;
      `an_invitation_makes_a_member_a_link_and_a_password_and_both_halves_open_it` pins it. The
      dashboard's `invite-form.svelte` shows a warning callout, `organization.dashboard.cannotSend`,
      above the link and the password as `dir="ltr"` machine strings with a copy control each;
      `invite-form.svelte.test.ts` asserts the statement, the two strings, and the two controls in
      both locales. `the_generated_password_is_drawn_and_not_derived` invites twice with identical
      inputs, gets different passwords, and asserts no word of the email or the display name
      appears in either, and that every character is from the alphabet; `generate_password` draws its bytes from the operating
      system and nothing about the person enters it.*
- [x] The invitation needs both halves to open: the link carries the invitation secret, the person
      carries the generated password, and neither alone yields anything. The schedule is in
      [[efforts/819-an-organization-hosts-its-own-workspaces/spec]] and is not restated here.
      *Verified: the payload is sealed under `HKDF(invitation secret, Argon2id(generated password,
      salt))`, `invite.rs::seal_invitation`, and the row carries the salt and the cost with no key.
      `an_invitation_makes_a_member_a_link_and_a_password_and_both_halves_open_it` opens the payload
      with both halves and finds the member row, then asserts the link's secret with a wrong
      password and the right password with a wrong secret each fail to open it.*
- [x] An invitation past its lifetime is refused, and opening its link still names the organization
      and says the invitation lapsed rather than failing. An administrator revokes an unused
      invitation and the link stops working. **The link itself never expires**, which is requirement
      23's distinction.
      *Verified: the row carries `expires_at`, `INVITATION_LIFETIME_MS` (seven days) from issue, and
      `invitations()` reports `InvitationStanding::{Open,Lapsed,Consumed}` against the clock it is
      given; the link is `JoinLink` with the organization's id, name, and read-only locator and no
      expiry of its own. `an_invitation_lapses_is_revocable_and_is_reissuable_while_the_link_stands`
      moves the clock past the lifetime and reads `Lapsed`, parses the link afterwards and still
      finds the organization by name, revokes and finds the invitation half naming nothing, then
      reissues and opens the fresh vault with the fresh password and not the old. The dashboard's
      `invitations.svelte` draws the three standings and offers revoke on the unused ones, and
      `members.svelte` offers reissue on every row but the owner's. Opening a link end to end is
      ticket 12's, which this row's standing is what it reads.*
- [x] A table test covers every act in `ADMINISTRATION` against every role, and it iterates the
      package's own export rather than a copied list, so an act added to
      `packages/workspace-permission` without a role decision fails the test.
      *Verified: `organization/tests/administration.test.ts` iterates `EVERY_ADMINISTRATION` from
      `@rentable/workspace-permission` against `ADMINISTRATION_BY_ROLE` for all three roles, with the
      decided table typed `Record<Administration, Record<Role, boolean>>` so a new act fails the
      typecheck, and a `deepEqual` of the table's keys against the export so it fails at runtime too.
      The Rust side, `organization/permission.rs`, reads the package's own source in a test and holds
      the six bits and the three role masks to it.*
- [x] Administration is enforced by what a member's vault holds and not by what the interface
      shows. A member without the authority who calls the command directly is refused by the
      command.
      *Verified: `invite_member`, `reissue_invitation`, and `revoke_invitation` take the
      `MemberSession` the vault opened and refuse on `permission::require(.., Administration::InviteMember)` against the
      signed row's mask, before any write; `administration_is_what_the_row_carries_and_the_organization_key_is_the_owners`
      has a member refused an invite, an administrator refused inviting an administrator (the
      organization key is the owner's), and the owner inviting both; and
      `an_unsettled_inviter_and_an_unreachable_workspace_are_both_refused` has a member who must
      still change their password refused, and an invitation into a workspace the inviter holds no
      grant on refused by name. The commands `member_invite`, `invitation_reissue`, and
      `invitation_revoke` go through `signed_in` and these functions and add no gate of their own,
      so the interface's `canInvite` changes nothing about what is refused.*
- [x] Only an owner may create or destroy a workspace, and an administrator asking for one is told
      to ask the owner. There is **no request queue**: the spec puts it out of scope by name and it
      is the obvious thing to build unasked.
      *Verified: ticket 14's `workspace_create` and `workspace_delete` refuse anybody but the owner
      before any request. The dashboard's `workspaces.svelte` draws the create form for the owner
      and `layout.noWorkspace.ownerOnly` for everybody else, with no control behind it;
      `invite-form.svelte.test.ts` asserts the form is present for the owner and absent, with no
      input at all, for an administrator, who gets the sentence. No table, command, or procedure
      records a request.*
- [x] Both locales, both directions.
      *Verified: `organization.dashboard.*` (28 strings) and `common.nav.organization` added to
      `en/index.ts`, `ar/index.ts`, and the generated `i18n-types.ts`; `pnpm check` reports 0 errors
      so no key is referenced without both. The link and the password are `dir="ltr"` inside either
      direction, asserted in the Arabic render of the result panel.*
- [x] `pnpm check`, `pnpm lint`, `pnpm test`, `cargo test` and `cargo clippy` pass.
      *Verified: 2026-09-12. `pnpm check` 0 errors, 0 warnings; root `pnpm lint` (prettier and
      eslint) clean; `pnpm test` 892 node tests and 23 component tests pass; `vite build` builds.
      `cargo test --test-threads=1` 316 passed, 0 failed, 8 ignored; `cargo clippy --all-targets`
      the same five warnings that stand at the branch point, none in `organization/`;
      `cargo fmt --check` clean.*

### 12 · feat(organization): a member joins by opening a link

Opening an invite link on a machine that has never seen the organization registers it there and
adds it to the login screen's list. The link carries what the machine needs to find the
organization and nothing that is useful on its own. Joining consumes the invitation, builds the
member's vault under the generated password, and leaves them required to change it.

Traces requirement 8, requirement 15, requirement 21 and requirement 23 of
[[efforts/819-an-organization-hosts-its-own-workspaces/spec]], and its criterion 8, criterion 15
and criterion 21.

- [x] Opening the link on a machine with no prior state adds the organization to the login screen's
      list, with its name and remote, and the organization's verifying key is pinned locally from
      the link rather than read from the database it protects.
      *Verified: `organization/join.rs::join` writes a `JoinedOrganization` into the machine's
      `RemoteSyncStore.organizations` with the id, name, remote and verifying key copied from the
      decoded link, which is what `organization_state_get` lists for the sign-in card.
      `opening_the_link_on_a_fresh_machine_records_the_organization_as_the_link_spelled_it` starts
      from an empty second-machine store and asserts every field of the record against the link.
      `a_link_carrying_another_key_is_refused_by_the_rows_it_finds` replaces the link's key with a
      stranger's and has both `inspect` and `join` refused on verification, which is what pinning
      from the link rather than reading from the database means.*
- [x] **Holding the link alone yields nothing about who is in the organization.** Given the link's
      contents and the read-only credential it carries, no email address, display name, or
      workspace name is readable from a populated database. A test asserts it against real rows.
      *Verified: `the_rows_a_link_holder_reads_carry_no_email_no_name_and_no_workspace_name` reads
      every text and blob cell of every table an actual first run, workspace creation and
      invitation wrote, and asserts the member's email, display name, the workspace name, the
      owner's password and the generated password appear in none of them, and that the link text
      carries none of them either; the organization's name is the one name the link carries, which
      is requirement 23's. `inspect` reads with the pinned key and answers the name and the
      standing, and nothing else crosses.*
- [x] Joining requires the generated password as well as the link, and neither alone opens the
      invitation payload.
      *Verified: `join` opens the payload with `open_invitation(link secret, password)` and refuses
      before any write when it does not open; `neither_half_alone_joins_and_a_wrong_password_records_nothing`
      joins with the link and a wrong password and is refused with nothing recorded and the
      invitation still open, then joins with the organization's own link, which carries no half,
      and the right password, and is refused naming the organization. The other direction, the
      secret without the password, is ticket 11's
      `an_invitation_makes_a_member_a_link_and_a_password_and_both_halves_open_it`.*
- [x] A consumed invitation cannot be consumed a second time, and a test drives the second attempt.
      A lapsed or revoked one is refused with the organization still named, which is ticket 11's
      criterion seen from this side.
      *Verified: `a_spent_lapsed_or_revoked_invitation_is_refused_and_the_organization_is_still_named`
      joins once, drives the second attempt with the same link and password and has it refused as
      `Forbidden` naming the organization and saying already used, with the machine's record not
      written twice; then invites two more members, moves the clock past the lifetime for one and
      revokes the other, and has `inspect` answer `Lapsed` and `Revoked` with the name and `join`
      refuse each naming the organization. The join screen draws the three refusals as sentences
      of the locale with the organization named above them, and `join-screen.svelte.test.ts`
      asserts each with no field drawn.*
- [x] The joined member's vault is written, their grants are sealed to their new public key, and
      `must_change_password` is set, which ticket 13 is what clears.
      *Verified: under ticket 11's design the inviter writes the vault under the generated password
      and seals the content key and every grant to the member's public key at invitation time,
      which is what lets a grant be made without the member present; joining opens that vault with
      the password through the same `session::sign_in` every launch uses. The fresh-machine test
      asserts the session holds the workspace credential the inviter granted, that the slot holds
      the member's own organization credential on the way out, and `must_change_password` is set.
      Clearing it is ticket 13's.*
- [x] The link opens the application. How a link reaches the application on each platform is a
      decision this ticket makes and records; a link that only works when pasted into a field is a
      worse answer than one that does not, and either is better than an undocumented one.
      *Verified: decided and recorded in `organization/join.rs`'s module note and in
      `references/tauri.md`, *Open the app with a join link*. The `rentable` scheme is declared
      under `plugins.deep-link.desktop.schemes` in `tauri.conf.json`, which the installer registers
      on Windows and Linux and `Info.plist` carries on macOS; `lib.rs` registers it for the running
      executable in a development build (`register_all`), and `tauri-plugin-single-instance` with
      its `deep-link` feature forwards a second launch's link to the instance already running. A
      link is held in `AppState.arriving_link` and announced as the `organization:link` event;
      the shell takes the held one once after startup and listens for the rest, and puts
      `/organization/join` on with the link already read. The pasted field on the same screen is
      the fallback, and the sign-in card offers the screen in both of its situations. Not driven
      end to end on this machine in this wave; the app run stands offered.*
- [x] Both locales, both directions.
      *Verified: `organization.join.*` (17 strings, one with a `{name}` parameter) and
      `layout.signIn.openInvitation` in `en/index.ts`, `ar/index.ts` and the generated
      `i18n-types.ts`; `pnpm check` 0 errors. The link field is `dir="ltr"` in either direction,
      and `join-screen.svelte.test.ts` renders the password step and a refusal in Arabic.*
- [x] `pnpm check`, `pnpm lint`, `pnpm test`, `cargo test` and `cargo clippy` pass.
      *Verified: 2026-09-12. `pnpm check` 0 errors, 0 warnings; root `pnpm lint` clean; `pnpm test`
      900 node tests and 30 component tests pass; `vite build` builds. `cargo test
      --test-threads=1` 321 passed, 0 failed, 8 ignored; `cargo clippy --all-targets` the same five
      warnings that stand at the branch point, none in `organization/`; `cargo fmt --check` clean.*

### 13 · feat(organization): a member changes their password and an administrator resets one

A member changes their own password, which re-seals their own credentials and touches nobody
else's row. An administrator resets a password they do not know by reissuing the member a fresh
vault from credentials the administrator already holds, and the call says which workspaces the
administrator could not restore. No key anywhere opens a vault its holder did not build.

Traces requirement 10, requirement 13 and requirement 21 of
[[efforts/819-an-organization-hosts-its-own-workspaces/spec]], and its criterion 13 and
criterion 21.

- [x] A password change re-seals the member's own credentials and leaves every other member's row
      **byte-identical**, asserted rather than argued.
      *Verified: `organization/password.rs::change_password` re-seals the session's own secret key
      under the new password with `vault::reseal_vault` and writes it through
      `store::reseal_member`, an unsigned `UPDATE` of `sealed_secret_key`, `kdf_salt`,
      `kdf_params`, `must_change_password` and `updated_at` on one row, refused if the public key
      would change. Every credential is sealed to the public key, which does not move, so no grant
      is touched. `a_password_change_touches_the_members_own_vault_and_no_other_row` reads every
      cell of every table before and after, asserts exactly one row differs, that it is the member's
      own, and that within it the id, email, name, public key, sealed content key, role,
      permissions, certificate, signature and `created_at` are byte-identical while the sealed
      secret key, the salt and the flag changed; then signs in with the new password, finds both
      grants, and finds the old password dead.*
- [x] An administrator's reset restores a member's access without the administrator learning the
      member's previous password, and without the member's previous password being needed.
      *Verified: the reset is `invite::reissue_invitation`, now behind the `member_reset` command:
      a fresh vault under a fresh generated password, the content key and every grant the
      resetting administrator holds a full credential on re-sealed to it, and a fresh invitation.
      It takes the member's id and nothing about their old vault;
      `a_reset_restores_what_the_administrator_reaches_and_names_what_they_do_not` has an
      administrator who never knew the member's password reset them, and the member sign in with
      the generated password and hold the workspace the administrator reaches.*
- [x] **A test asserts that no key an administrator holds opens a vault that administrator did not
      build.** This is what stops an escrow copy arriving later as a convenience, which the spec
      forbids under *Constraints* and which requirement 13 settles by making reset a reissue.
      *Verified: `no_key_an_administrator_holds_opens_a_vault_they_did_not_build` takes every
      thirty-two-byte value the owner and an administrator hold, their X25519 secret, the content
      key, their public key, the organization key seed and the administrator key seed derived from
      their secret, and the verifying key, and tries each as a member key against every other
      member's vault before and after that member changed their password; and tries their secret
      against every other member's sealed content key. None opens. `MemberKey::from_bytes` and
      `open_sealed_secret_key` are exposed to the test alone for it.*
- [x] `member_reset` returns `unreachable_workspaces`: the workspaces the resetting administrator
      cannot reach themselves and therefore cannot restore. Requirement 13 states this limit and
      the plan puts it at the call rather than leaving the member to discover it.
      *Verified: `reissue_invitation` splits the member's grants by whether the resetting
      administrator holds a full credential on the workspace: the reachable ones are re-sealed to
      the fresh vault, the rest are deleted (`store::delete_grant`, because a grant sealed to a
      vault that is gone is a sign-in that fails) and returned as
      `Invited.unreachable_workspaces`, id and name. The test above has an administrator holding
      North and not South reset a member holding both, asserts the answer names South, that the
      member signs in holding North and not South, and that the owner grants South again with
      nothing but the public key. The dashboard's result panel draws the list in a warning callout,
      and `invite-form.svelte.test.ts` asserts it is present on a reset and absent on an invite.*
- [x] A member may choose their own password at first change, subject to a strength floor checked
      on the machine, and a password below the floor is refused. The interface says why the floor
      exists rather than showing a meter: there is no server to slow an attacker down and the
      password is the whole defence.
      *Verified: the floor is the first run's, `setup::MINIMUM_PASSWORD_LENGTH` (12), checked in
      `change_password` before any derivation and again in the router's `password.change` input
      and the form's submit gate;
      `the_floor_and_the_current_password_are_both_checked_before_anything_is_written` has a
      password one under the floor refused as `InvalidInput` and a wrong current password refused,
      with every row byte-identical afterwards. `change-password-form.svelte` shows
      `organization.setup.passwordFloor`, the sentence saying there is no server to slow a guess
      down, under the new-password field, and `change-password.svelte.test.ts` asserts the sentence
      is there and no meter or progress element is.*
- [x] Clearing `must_change_password` is what ends ticket 12's requirement to change, and a member
      who has not cleared it still reaches nothing else.
      *Verified: `reseal_member` writes the flag false in the same statement as the vault, and the
      session's copy is cleared with it. Before that, `MemberSession::settled` refuses every act
      that reads it, opening a workspace included (`workspace_open`), so the shell reaches nothing;
      on the web side `sync/admission.ts` answers `passwordChangeRequired` for such a session, the
      startup unit draws the `change-password` state over every address (`shell-surface.test.ts`),
      opens no workspace and runs no bootstrap (`startup.test.ts`, the 4c group), and
      `changePassword` goes on in only once the shell answers with the flag cleared. The join test
      now stops at the password and goes on after it.*
- [x] Both locales, both directions.
      *Verified: `account.password.*`, `layout.changePassword.*`,
      `organization.dashboard.resetPassword` and `organization.dashboard.unreachableWorkspaces`
      (with a `{workspaces}` parameter) in `en/index.ts`, `ar/index.ts` and the generated
      `i18n-types.ts`; `pnpm check` 0 errors. The startup screen is rendered in Arabic in
      `change-password.svelte.test.ts` with the same three fields.*
- [x] `pnpm check`, `pnpm lint`, `pnpm test`, `cargo test` and `cargo clippy` pass.
      *Verified: 2026-09-12. `pnpm check` 0 errors, 0 warnings; root `pnpm lint` clean; `pnpm test`
      904 node tests and 36 component tests pass; `vite build` builds. `cargo test
      --test-threads=1` 325 passed, 0 failed, 8 ignored; `cargo clippy --all-targets` the same five
      warnings that stand at the branch point, none in `organization/`; `cargo fmt --check` clean.*

### 14 · feat(organization): an owner creates a workspace and grants it

An owner creates a workspace: a database on the customer's account, migrated to the current schema,
recorded as a signed row, and granted to members as credentials sealed to their public keys. A
member opens a workspace their vault holds a grant for. An organization holds several workspaces
and a read-only member's write is refused by Turso rather than by the interface.

Traces requirement 1, requirement 11 and requirement 21 of
[[efforts/819-an-organization-hosts-its-own-workspaces/spec]], and its criterion 1, criterion 11
and criterion 21.

- [x] Creating a workspace provisions a database through ticket 05's port, applies
      `@rentable/workspace-migrations` to it, and writes a signed `workspace` row. Two workspaces
      of one organization exist and both open.
      *Verified: `organization/workspace.rs::create_workspace` creates the database through the port
      (protected inside the create), mints a `30m` credential for the migration and applies the
      shipped schema through `organization/migrate.rs`, which `build.rs` now embeds in the binary in
      `drizzle-kit`'s order and posts as one `/v2/pipeline` request, then mints the owner's credential
      and writes a signed `workspace` row and a signed `grant` row.
      `an_owner_creates_a_workspace_migrated_recorded_signed_and_granted` pins every step against the
      fake port and a scripted pipeline; `two_workspaces_of_one_organization_exist_and_both_open`
      creates two, reads both back verified, and opens a replica of each with the credential the
      owner's session holds. `the_embedded_migrations_are_the_shipped_files_in_order` holds the
      embedded set to the mirrored directory, and the live run below applied it to a real database.*
- [x] A grant is a credential sealed to the member's X25519 public key, which is what lets an
      administrator grant a workspace to a member whose password they do not know. **A member
      added to a second workspace after joining is a test**, because it is the property the whole
      asymmetric design exists for and a symmetric shortcut would pass every other test here.
      *Verified: `grant_workspace` seals the credential to the member's `vault.public_key` with
      `seal_to_public_key`, and a member's sign-in unseals every grant with the secret their password
      opened. **The property is a test**:
      `a_member_is_added_to_a_second_workspace_after_joining_without_their_password` writes a member,
      grants them the first workspace, signs them in and finds one credential, then creates a second
      workspace and grants it with nothing but their public key on hand, signs them in again and
      finds two, the second being the owner's own credential re-sealed, with no mint made for the
      member. A symmetric shortcut has no way to pass it.*
- [x] Live, admitted by ticket 01: a `read-only` grant's write is refused **by Turso**, and an
      administrator's attempt to delete a workspace database is refused for want of authority
      rather than for want of a button.
      *Verified: 2026-09-11, asked for first.
      `workspace_live_a_read_only_credential_is_refused_by_turso_and_a_full_one_is_not` provisioned
      `t819-14-18d45efc9d0474b0` in `rentable`, applied the shipped schema over the wire, minted a
      read-only and a full-access credential, opened a replica with each, inserted a `complex` row on
      each and pushed. Turso refused the read-only push with `BLOCKED: SQL write operations are
      forbidden (current session doesn't have write permission)` and accepted the full-access one; the
      database was deleted by the same run, which printed `ok`. The other half, an administrator's
      delete refused for want of authority, needs no live account: `workspace_delete` refuses before any
      request on a machine without the platform authority, and
      `anybody_but_the_owner_is_refused_a_create_and_a_delete_before_any_request` performs it.*
- [x] Only an owner creates or destroys a workspace, and the refusal for anybody else is at the
      command. Requirement 11 records that this is forced rather than chosen: creating a database
      needs the platform authority requirement 5 keeps on the owner's machine and out of every
      database.
      *Verified: `create_workspace` and `delete_workspace` refuse any session whose role is not `owner`
      with `Forbidden` saying to ask the owner, before any request, and the commands refuse first on
      the authority: `owner_platform` is `None` on any machine without the consent token, so the
      refusal is forced by requirement 5 rather than chosen. The test above asserts a member's create
      makes no request and a member's delete deletes nothing. `permission.rs` carries the package's
      six acts and role masks, held to `packages/workspace-permission/index.ts` by a test that reads
      the package's source, and `every_act_is_granted_or_withheld_by_role` is criterion 12's table.*
- [x] Deleting a workspace is the one moment requirement 4 permits deletion, and it goes through
      the explicit intent ticket 05 requires. Nothing else in the tree can reach deletion.
      *Verified: `delete_workspace` calls the port with `DeletionIntent::WorkspaceDeletedByHuman`, the
      port lifts the protection and deletes, and `OrganizationStore::delete_workspace` removes the row
      and its grants; `deleting_a_workspace_is_the_human_intent_and_removes_the_rows` pins the intent
      and the rows. The only other deletion in the organization is a create that could not finish,
      under `CreatedAndUnreferenced`, which `a_create_whose_migration_fails_removes_the_database_it_made`
      covers; nothing else in the tree constructs an intent.*
- [x] A credential has an expiry and is renewed while the member still holds the grant. What
      happens when it lapses is what ticket 15's ordinary removal relies on, so the renewal path is
      built here rather than assumed.
      *Verified: every credential is minted with `WORKSPACE_CREDENTIAL_LIFETIME = "4w"` and its `exp` is
      recorded on the grant as `credential_expires_at`. `renew_credentials` mints one fresh credential
      per database and level and re-seals it to every member who still holds a grant, moving the
      owner's own with the rows; a member with no grant row gets nothing, which is what an ordinary
      removal is. `renewal_reseals_every_standing_grant_from_one_mint_per_database_and_level` pins
      three grants renewed from two mints and the member's next sign-in holding the same fresh
      credential the owner does. `organization_renew_credentials` is the command; scheduling it is
      ticket 15's, which takes the credential and its renewal.*
- [x] Both locales, both directions.
      *Verified: `layout.noWorkspace.*` gained five keys in `en` and `ar`; the no-workspace surface draws the
      create form for the owner and the owner-only sentence for everybody else, and
      `startup-sign-in.svelte.test.ts` renders both in English and in Arabic.*
- [x] `pnpm check`, `pnpm lint`, `pnpm test`, `cargo test` and `cargo clippy` pass.
      *Verified: `pnpm check` 0 errors over 9221 files; root `pnpm lint` clean; `pnpm test` 890 node tests
      and 17 component tests; `vite build` builds; `cargo test` single-threaded
      `311 passed; 0 failed; 8 ignored`; `cargo clippy --all-targets` the same five pre-existing
      warnings; `cargo fmt --check` clean.*

### 15 · feat(organization): removal has two speeds

Removing a member stops renewing their credential, which ends their access within its lifetime and
disturbs nobody. Removing and locking out rotates the workspace's credentials, which cuts the
member off at once and stops every remaining member's sync until their application collects a
re-sealed credential. The interface says what the second one costs before it does it, and neither
takes back the replica already on the removed member's disk.

Traces requirement 14 and requirement 21 of
[[efforts/819-an-organization-hosts-its-own-workspaces/spec]], and its criterion 14 and
criterion 21.

- [x] Live, admitted by ticket 01, both paths. After an ordinary removal no new credential is
      issued to the removed member and **every remaining member's sync is unbroken**. After a lock
      out, the removed member's existing credential is refused by Turso and a remaining member
      recovers by reaching the organization database once.
      *Verified: 2026-09-12, asked for first.
      `removal_live_an_ordinary_removal_breaks_nobody_and_a_lock_out_is_refused_by_turso`
      provisioned `t819-15-18d475ec76bf64fc` in `rentable`, applied the shipped schema, minted two
      full-access credentials, the removed member's and a remaining member's, and pushed a row
      under each. After the ordinary removal, which rotates nothing, the remaining member's push
      landed again. After `rotate_credentials` on that one database, the removed member's push was
      refused by Turso with `401 Unauthorized: invalid JWT token: role was invalidated after token
      was issued`, the remaining member's old credential was refused the same way, and a credential
      minted after the rotation landed, which is the re-sealed grant their application collects.
      The database was deleted by the same run. The recovery itself,
      `session::refresh_credentials` run by `organization::reconnect` when a replication fails,
      needs no live account and is `a_lock_out_rotates_the_workspaces_held_re_seals_everybody_else_and_says_the_cost`,
      where the remaining administrator reads their grants again and holds the fresh credential.*
- [x] **A test pins that removal leaves the removed member's local replica readable.** The limit is
      recorded as behaviour rather than discovered later as a bug, which is requirement 14's own
      instruction.
      *Verified: `removal_leaves_the_removed_members_local_replica_readable` copies the
      organization replica's files to a second directory before the removal, as the member's own
      machine would hold them, removes the member, opens the copy with no remote, and signs in on
      it with the member's password: the rows verify, the row still says member, and both
      workspace credentials unseal. Removal ends synchronisation and reaches into nothing; the
      dialog says so in both locales.*
- [x] The lock-out path states, before it runs, that every remaining member of that workspace will
      stop syncing until their application reconnects, and names how many members that is. Turso
      revokes per database and totally; nothing finer exists and the interface does not pretend
      otherwise.
      *Verified: `removal::lock_out_cost` reads which workspaces the member holds and how many
      other members hold each, and `remove_member` uses the same reading for its answer, so the
      number stated is the number the act uses; the lock-out test asserts `[("North", 1),
      ("South", 0)]` and `members_affected: 1` beforehand and `others_must_reconnect: 1` after. The
      dashboard's lock-out dialog waits on `member.lockOutCost` and draws
      `organization.dashboard.lockOutDescription` with the count and the workspace names, saying
      Turso revokes per workspace and totally and that the others reconnect on their own. The
      Turso reference is corrected: revocation is per database, not group-only, seen live.*
- [x] Ordinary removal is the default. `member_remove(member_id, lock_out: bool)` defaults to
      false, and the destructive path is chosen rather than fallen into.
      *Verified: the command takes `lock_out: Option<bool>` and reads it `unwrap_or(false)`; the
      router's `member.remove` input defaults `lockOut` to false; the dashboard draws the ordinary
      removal as the outline control and the lock-out as a separate ghost control for the owner
      alone, each behind its own dialog. `members.svelte.test.ts` asserts the two are drawn apart,
      the lock-out for the owner only, and neither on the owner's row or the reader's own. A
      lock-out by an administrator is refused by name before any write, and by an owner on a
      machine without the authority too (`the_refusals_come_before_any_write`).*
- [x] A removed member's grants are deleted and their member row is marked, both signed under
      ticket 07's chain, so a client that still holds a stale replica of the organization database
      sees a verified removal rather than an unexplained absence.
      *Verified: `remove_member` deletes every grant row of the member and rewrites their member
      row through the signed `write_member` with role `removed` and permissions 0, signed by the
      remover's certificate; `store.members` verifies it on every read, and
      `an_ordinary_removal_stops_renewing_and_disturbs_nobody` reads the row back verified as
      removed, finds no grant, finds the dashboard's list without them, has their sign-in refused
      saying they were removed, and asserts every other member's rows byte-identical with nothing
      minted or rotated and the remaining administrator's credentials unmoved. A second removal is
      refused as already done.*
- [x] Both locales, both directions.
      *Verified: `organization.dashboard.{remove, removeDescription, removeAndLockOut,
      lockOutReading, lockOutDescription, removed, lockedOut}` in `en/index.ts`, `ar/index.ts` and
      the generated `i18n-types.ts`, the counts through the number formatter; `pnpm check` 0
      errors; `members.svelte.test.ts` renders the two controls in Arabic and asserts they are
      named apart.*
- [x] `pnpm check`, `pnpm lint`, `pnpm test`, `cargo test` and `cargo clippy` pass.
      *Verified: 2026-09-12. `pnpm check` 0 errors, 0 warnings; root `pnpm lint` clean; `pnpm test`
      904 node tests and 40 component tests pass; `vite build` builds. `cargo test
      --test-threads=1` 329 passed, 0 failed, 9 ignored; `cargo clippy --all-targets` the same five
      warnings that stand at the branch point, none in `organization/`; `cargo fmt --check` clean.*

### 16 · feat(organization): a migration reaches a workspace under a lease

Whichever client notices a pending migration takes a lease with a deadline and applies it over the
wire, so no machine is special and an organization whose owner is away still upgrades. A build
older than a workspace's schema refuses to open it and says why, rather than reading rows it was
not written against.

Traces requirement 20 and requirement 24 of
[[efforts/819-an-organization-hosts-its-own-workspaces/spec]], and its criterion 24.

- [x] `apps/desktop/tauri/src/database/test/workspace.rs::apply_schema_remotely` is promoted out of
      `#[cfg(test)]` into shipping code rather than written again. It already posts to
      `https://{host}/v2/pipeline`, which is the wire path a migration needs, and a sync connection
      cannot carry `0003`'s drops and renames (measured 2026-08-20 by #552).
      *Verified: `organization/migrate.rs` is the promotion, made in ticket 14 for the create and
      extended here with `statements_between` and `apply_between` for the tail a pending workspace
      needs; `apply_schema_remotely` no longer posts anything itself and calls
      `migrate::apply` through `Pipeline::of(host)`, so the runner the live tests rely on is the
      runner the application ships.
      `the_statements_between_two_versions_are_the_tail_and_nothing_before_it` holds the tail to the
      whole.*
- [x] A client that finds a pending migration takes the `migration_lease` row for that workspace
      with a deadline, applies the migration, records the new `schema_version`, and releases the
      lease. Two clients racing for the same lease is a test, not an assumption.
      *Verified: `organization/migration.rs::upgrade` takes the lease through a `LeaseAuthority`,
      applies `apply_between(current, shipped)` over the member's own full-access credential,
      records the version through the unsigned `store::record_schema_version` (the plan keeps the
      version outside the signature so any member can write it), pushes, and releases. The lease
      is taken where it is atomic: `PipelineLease` posts one conditional upsert and a read of the
      row to the organization database's primary under the member's organization credential, and
      the row's holder is the answer; `StoreLease` runs the same statements against a local
      primary. `two_clients_racing_for_the_lease_and_a_leaked_lease_that_expires` has two members
      race, one held and the other told who holds it and until when, then the holder release and
      the other take it; `a_pending_migration_is_applied_under_the_lease_and_recorded` drives the
      whole path against a scripted pipeline and asserts the request carries exactly the last
      migration's statements under the member's credential, the version recorded, and the lease
      gone; `the_pipeline_lease_reads_the_holder_out_of_the_answer` pins the production authority's
      request and its reading of the database's answer.*
- [x] **A leaked lease expires.** A client that takes a lease and dies leaves a workspace
      unupgradable only until the deadline passes, and the deadline is a value a human can read out
      of the row.
      *Verified: the row's `expires_at` is the moment the lease was taken plus
      `MIGRATION_LEASE_LIFETIME_MS` (thirty minutes, the control plane's migration credential
      lifetime), a millisecond timestamp readable out of the row and shown to a waiting member as a
      time; the upsert takes a row whose deadline is at or before `now`. The race test reads the
      deadline off the row, has a take before the deadline refused and one at the deadline held
      with the holder gone, and `a_client_waits_on_anothers_lease_and_a_failure_releases_it` has a
      failed migration release the lease so nobody waits out a deadline on a dead client.*
- [x] **A build older than a workspace's schema refuses to open it and says so**, offering nothing
      else. A test opens a migrated workspace with the previous schema version and asserts nothing
      is read.
      *Verified: `migration::refuse_newer` refuses a workspace recorded above `shipped_version()`
      with both numbers and "update rentable", and `workspace_open` calls it right after
      `openable`, before the workspace is recorded as current, before the replica is opened, and
      before anything of it is read; it is a function of the facts alone.
      `a_build_older_than_the_workspace_refuses_to_open_it_and_reads_nothing` records a workspace
      one above what this build ships and asserts the refusal names `schema N+1`, `knows N`, and
      what to do, and that it is not read as pending.*
- [x] A member watching a migration run sees that it is running rather than seeing the application
      appear stuck. It is the one moment the local replica is not enough.
      *Verified: `upgrade` reports `MigrationPhase::{Applying, Waiting, Done}` and the command
      emits each as the `organization:migration` event; the shell records it in
      `layout/migration-notice.svelte.ts` and the loading screen draws a sentence under the stage,
      applying or waiting on another member until their deadline, in both locales.
      `startup-loading.svelte.test.ts` renders the three cases. The phases are asserted in order by
      the two upgrade tests.*
- [x] `pnpm check`, `pnpm lint`, `pnpm test`, `cargo test` and `cargo clippy` pass.
      *Verified: 2026-09-12. `pnpm check` 0 errors, 0 warnings; root `pnpm lint` clean; `pnpm test`
      911 node tests and 44 component tests pass; `vite build` builds. `cargo test
      --test-threads=1` 337 passed, 0 failed, 9 ignored; `cargo clippy --all-targets` the same five
      warnings that stand at the branch point; `cargo fmt --check` clean.*

### 17 · feat(organization): a refusal from the account is explained as the account's

When Turso refuses for quota or for billing, the member is told the organization's Turso account
needs attention rather than being shown a synchronisation error. Every read and every write keeps
being served from the local replica while it stands, because offline-first does not depend on the
account being in good standing. Account detail reaches the owner and nobody else.

Traces requirement 21 and requirement 25 of
[[efforts/819-an-organization-hosts-its-own-workspaces/spec]], and its criterion 21 and
criterion 25.

- [x] A quota or billing refusal produces a message naming the account rather than the sync, and it
      is driven by the distinguishable error ticket 05 makes at the response rather than by
      pattern-matching a string three layers up.
      *Verified: `platform::read_sync_refusal` reads the sync engine's error at the response, the
      `status=NNN, body=...` the engine carries from Turso's answer, through the same
      `belongs_to_the_account` ticket 05 made, and answers `SyncRefusal::Account { detail }`,
      `Credential`, or `None`; `Database::replicate` reads it on each half and
      `remote_sync_replicate` notes an account refusal on the sync state and clears it when a
      replication goes through. The Platform API path answers `PlatformError::AccountRefused` as
      before. `a_replication_refusal_is_read_off_the_status_and_the_body_the_engine_carries`
      pins a `402`, a `BLOCKED ... exceeded` body, the `401` seen live on 2026-09-12 as the
      credential's, the permission `BLOCKED` seen live on 2026-09-11 as the credential's and not
      the account's, and a `500` and a transport error as neither. The web side reads
      `state.accountRefusal` and never the fault text.*
- [x] **Reads and writes continue against the local replica while the refusal stands**, and a test
      drives exactly that: refuse at the remote, then read and write locally and succeed.
      *Verified: `a_refusal_for_the_account_is_read_as_the_accounts_and_the_replica_goes_on_serving`
      opens a replica against a loopback server answering every request `402 {"error":"BLOCKED:
      quota exceeded, ..."}`, replicates and reads `Account` with Turso's sentence as the detail,
      then creates a table, inserts a row and reads it back through the same replica; and opens a
      second replica against a server that hangs up, which reads as `None`. Nothing in
      `remote_sync_replicate` or the shell blocks a write on a refusal; the sync state records it
      and the local engine is untouched.*
- [x] A member who is not the owner sees no account detail. They are told the organization's
      account needs attention and who to tell, and nothing about quotas, plans, or usage.
      *Verified: Turso's sentence is held on the shell's `RemoteSync` and crosses only through
      `organization_account_refusal_detail`, which answers `None` for anybody but the owner;
      `RemoteSyncState.accountRefusal` carries `since` alone. `SessionFacts.owner_display_name`
      names whom to tell, and `sync/refusal.ts::accountRefusalSentence` builds the member's
      sentence from that and nothing else; `sync/tests/refusal.test.ts` hands it a detail naming a
      quota, a size, a plan and `BLOCKED`, and asserts none of the words appear in the member's
      sentence, in both locales.*
- [x] The owner sees enough to act: which limit, and where on Turso to go. This is the one place
      the application talks about a Turso account to a person, and it should not require them to
      already know what a group is.
      *Verified: the owner's sentence carries Turso's own detail, which is where the limit is
      named, says the place is Turso's own dashboard at `app.turso.tech` under the organization that
      holds their group, and the sync section offers the dashboard through the opener, which is
      Turso's page and spends nothing; there is no billing surface or upgrade control here. The
      test asserts the detail and `app.turso.tech` are in the owner's sentence in both locales.*
- [x] The message is distinguishable from an ordinary offline state. A person whose network is down
      and a person whose account is over quota need different things, and telling them the same
      thing is the failure this requirement exists to prevent.
      *Verified: `sync-status.ts` answers `accountRefused` before every other reading, with its own
      badge label and a warning callout rather than the fault's error callout; the refusal test
      asserts the status and its label differ from the offline and no-control-plane readings in
      both locales, and that a machine whose remote hangs up reads as no refusal at all.*
- [x] Both locales, both directions.
      *Verified: `workspace.{syncStatusAccountRefused, accountRefusedMember, accountRefusedOwner,
      accountRefusedOwnerNoDetail}` in `en/index.ts`, `ar/index.ts` and the generated
      `i18n-types.ts`; `pnpm check` 0 errors; the refusal test runs every assertion under both
      locales.*
- [x] `pnpm check`, `pnpm lint`, `pnpm test`, `cargo test` and `cargo clippy` pass.
      *Verified: 2026-09-12. `pnpm check` 0 errors, 0 warnings; root `pnpm lint` clean; `pnpm test`
      911 node tests and 40 component tests pass; `vite build` builds. `cargo test
      --test-threads=1` 331 passed, 0 failed, 9 ignored; `cargo clippy --all-targets` the same five
      warnings that stand at the branch point; `cargo fmt --check` clean.*

### 18 · test(organization): a second machine restores the organization

An owner moves to a new machine and gets their organization back from the link, the email, the
password, and one consent, with the first machine offline. No device is the organization's keeper,
and the property is measured rather than argued.

Traces requirement 6 of [[efforts/819-an-organization-hosts-its-own-workspaces/spec]] and its
criterion 6.

- [x] Live, admitted by ticket 01: provision on machine A, then restore on machine B from the link,
      the email, the password and one consent, **with machine A offline**. The offline part is the
      requirement; a test that leaves A running proves something weaker.
      *Verified: 2026-09-12, asked for first.
      `restore_live_a_second_machine_restores_the_organization_with_the_first_offline` ran the
      first run on directory A against the account, `org-ca7d9cb6ce5bdc7ae03a24d448292c71` in
      `rentable`, created `ws-01b62de2db96be1170025b345a69c8d3` migrated over the wire, invited a
      member, and pushed; then closed A's replica and read nothing of A's directory again. Directory
      B started empty, opened a replica with the link's read-only credential, pulled, and
      `join::restore` opened the owner's place with the password alone: role `owner`, the same
      member id, the workspace credential unsealed, every row verified against the key the link
      carried. Directory C restored the member by their email and the generated password and
      opened a replica of the workspace under the credential their grant unsealed, which pulled the
      schema. Both databases were deleted by the same run. **What two directories in one process
      do not cover**: two operating-system accounts and two keyrings; the consent's product, the
      platform token, was read from the environment as every live test reads it and filed once in
      this process's one keyring. What they do cover is that nothing about the organization is
      machine-local, which is the property.*
- [x] The restored owner holds what they held: the same role, the same workspaces, the same
      grants, all verified against the chain rather than trusted because the machine says so.
      *Verified: `restore` reads every row through `store.members` and `store.grants`, which verify
      against the verifying key pinned from the link and refuse a row whose signature or
      certificate does not hold, then runs `session::sign_in` on the row the password opened, which
      verifies again and unseals every grant. The offline test
      `the_organizations_own_link_restores_an_owner_and_a_member_on_a_fresh_machine` asserts the
      restored owner's role, member id, permissions, workspace credential set and organization
      credential equal the originals; the live test asserts the role, the id, the workspace held,
      and that B's members and grants verify and say what A wrote.*
- [x] The owner's Turso authority is re-obtained by repeating the consent and **is not restored
      from anywhere**. Requirement 5 keeps it off every database on purpose: a credential a person
      can re-acquire for themselves is not one worth storing where an attacker could reach it.
      *Verified: the offline test reads every text and blob cell of every table and the second
      machine's own store file and finds the platform token in none of them, and no credential
      string either. `OrganizationState.holds_turso_authority` says whether this machine holds the
      authority and knows the account, false on a restored machine; the dashboard draws the
      reconnect card for the owner then, which is the first run's consent again, and
      `organization_reconnect_authority` discovers the account the way the first run did and
      records it. The live test minted on the workspace with the consent's product after the
      restore, which is the authority working on B and nothing pulled standing in for it.*
- [x] The same path works for an ordinary member, not only for an owner. A member restoring on a
      new machine repeats the join, and the only difference is that they have no consent to give.
      *Verified: the same `restore`, by their email and the password they hold; the offline test
      restores the member on a third directory and finds their role, their requirement to change
      the password, and their workspace credential; the live test does the same on directory C and
      opens the workspace's replica under that credential. Nothing about the consent is asked of
      them, and the dashboard draws no reconnect card for anybody but the owner.*
- [x] What the second machine cannot recover is named. If anything about the organization is
      genuinely machine-local, this is where it is found, and finding it here is the point of doing
      this as its own ticket rather than assuming ticket 12 covered it.
      *Verified, and named: (1) the Turso authority, by design, re-obtained by the consent above;
      (2) the owner's email, which the first run never asked for, so their row carries none and
      the restore takes an empty address from an owner and the password as the whole proof, which
      is why `restore` treats the address as what a person offers where they were invited with one;
      (3) which workspace this machine had open last, `RemoteSyncWorkspace.remote_id`, so a restored
      machine opens the first workspace the session holds rather than the one A had open; (4) the
      workspace replicas themselves and every machine-local setting, the locale included, which are
      pulled and chosen again. Nothing else was found: every row a place is made of is on the
      organization database and verifies from the link's key.*
- [x] `cargo test` and the repository's gates pass.
      *Verified: 2026-09-12. `pnpm check` 0 errors, 0 warnings; root `pnpm lint` clean; `pnpm test`
      913 node tests and 45 component tests pass; `vite build` builds. `cargo test
      --test-threads=1` 338 passed, 0 failed, 10 ignored; `cargo clippy --all-targets` the same
      five warnings that stand at the branch point; `cargo fmt --check` clean.*

### 19 · chore(desktop): the control plane and Google sign-in are retired

`apps/control-plane/` no longer exists as an application, Google sign-in is gone from every build,
and what the control plane knew that is still true survives as `packages/turso-platform`. This is
last, deliberately: until everything above it lands, the control plane is the only thing that signs
anybody in.

Traces requirement 19 and requirement 20 of
[[efforts/819-an-organization-hosts-its-own-workspaces/spec]], and its criterion 19 and
criterion 20.

- [x] **No Google OAuth client id, secret, or scope remains in the tree, and a test fails if one
      returns.** The client id and secret ship in every build today and its only remaining job is
      answering who somebody is, which the organization now answers.
      *Verified: `apps/desktop/tauri/src/sync/google/` is deleted with `sync/{control,session,sign_in}.rs`;
      the loopback server it held is `sync/test/server.rs`. `src/lib/platform/tests/no-google.test.ts`
      walks the desktop's `src/`, `tauri/src/`, `Cargo.toml`, `tauri.conf.json`, `.env.example`
      and `package.json`, plus `packages/` and `.github/`, for `GOOGLE_OAUTH_CLIENT_ID`,
      `GOOGLE_OAUTH_CLIENT_SECRET`, `accounts.google.com/o/oauth2`, `googleapis.com/auth/` and the
      keyring service `rentable.google-drive`, and fails on any; it caught one literal in a comment
      of `consent.rs` on the first run, which is what it is for. `oauth/` keeps the provider-agnostic
      protocol, whose example endpoints are `https://auth.example/...`.*
- [x] `apps/control-plane/` no longer exists as an application. `pnpm build` and the `integration`
      gate pass without it.
      *Verified: `git rm -r apps/control-plane` (73 files); root `package.json` loses
      `build:control-plane`, `dev:control-plane` and `db:*:control-plane`; `integration.yml` loses the
      control plane build step; `pnpm-lock.yaml` regenerated. `pnpm --filter ./apps/desktop build:web`
      (vite) built clean; `pnpm exec prettier --check .` passes. The full `pnpm build` bundles Tauri
      installers, which this machine does not run for a gate; `build:web` is what `integration` runs.*
- [x] `packages/turso-platform` holds the Platform API knowledge in TypeScript, so a hosted tier
      remains possible later without being planned. **It is not on the credential path** and
      nothing in the desktop imports it: the desktop's client is the Rust one from ticket 05.
      *Verified: `packages/turso-platform/{index.ts,migration.ts,failure.ts}` are the control
      plane's `workspace/turso.ts`, `workspace/migration.ts` and its `Refusal`, with their tests
      (21 pass, `pnpm check` clean). `grep -rn turso-platform apps/` finds only comments; the
      desktop's `package.json` does not depend on it, and `tsconfig.json`'s comment says why.*
- [x] `apps/desktop/.env.example` loses `RENTABLE_CONTROL_PLANE_URL`, `GOOGLE_OAUTH_CLIENT_ID` and
      `GOOGLE_OAUTH_CLIENT_SECRET`. `TAURI_UPDATER_PUBLIC_KEY` stays.
      *Verified: the file names `DATABASE_URL` and `TAURI_UPDATER_PUBLIC_KEY`, and, commented out,
      the live-test variables (`RENTABLE_LIVE_TURSO`, `TURSO_CONSENT_TOKEN`, `TURSO_ORG`,
      `TURSO_GROUP`, and `TURSO_API_TOKEN` for the older #552 tests). The guard test above would fail on either Google name returning.*
- [x] `[[rules/testing]]`, under *Tests that reach a live remote*, loses the two admissions that
      belonged to `apps/control-plane/` and keeps its count honest. Ticket 01 added four; this
      removes two, and the section says the count is the thing that goes stale.
      *Verified: the heading sentence counts six sets, the two control plane admissions are recorded
      as retired on 2026-09-12 in the paragraph that held them, and the rule's `paths` swap
      `apps/control-plane/**` for `packages/turso-platform/**`. `validate.mjs`: 193 artifacts, no
      failures.*
- [x] Every reference to the control plane in `.aep/` prose that is now false is corrected:
      `[[contexts/repository]]`, `[[contexts/desktop/remote-sync]]`, `[[references/turso]]` and
      `[[rules/credentials]]` are where to start looking. A retired application named as present is
      a document that misleads the next session.
      *Verified: those four, plus `contexts/desktop/persistence`, `rules/module-layout`,
      `references/{pnpm,turborepo,changesets,drizzle-kit,tauri}`, and the new
      `contexts/desktop/organization`; `references/fastify` is deleted, because no Fastify code
      remains for its `use-when` to fire on. `grep -rn "control plane" .aep/{rules,contexts,references}`
      leaves only past-tense sentences. The same pass went through source comments in
      `apps/desktop` and the two packages, which had named the control plane as the authority on
      renames and permissions; they name the signed row and the organization now. `CLAUDE.md` and
      `AGENTS.md` no longer say "optional Google Drive backup". `index.md` regenerated.*
- [x] `pnpm check`, `pnpm lint`, `pnpm test`, `cargo test` and `cargo clippy` pass.
      *Verified: `svelte-check` 0 errors; `eslint .` clean; node tests 893 pass, vitest 45 pass;
      `packages/turso-platform` 21 pass; `cargo test` 274 pass / 10 ignored, four runs in a row
      after the consent and platform tests were made to take turns on the shared test credential
      store (they raced, and two failed at random); `cargo clippy --all-targets` at the same five
      pre-existing warnings; `cargo fmt --check` and `prettier --check .` clean. `pnpm test` through
      turbo does not run in this worktree (a pnpm shim path defect unrelated to the change), so each
      package was run directly.*

### 20 · fix(sync): the consent carries its resource and can be given up

`sync/turso/consent.rs` completes a real Turso consent, which it cannot do today, and the owner
can hand the resulting authority back. The authorization and token requests carry RFC 8707's
resource indicator, and a disconnect forgets the token locally and tells the owner where Turso
revokes it.

Traces requirement 3 and requirement 5 of
[[efforts/819-an-organization-hosts-its-own-workspaces/spec]], and its criterion 4 and criterion 5.

- [x] **The authorization request and the token request both carry `resource`.** Without it the
      authorize endpoint answers *this authorization request is missing required OAuth parameters*
      and no consent screen is ever reached, which is measured in
      [[efforts/819-an-organization-hosts-its-own-workspaces/evidence/prototypes/one-real-consent]].
      The value is read from Turso's published protected-resource document rather than guessed, and
      a test pins the parameter and its value on both requests.
      *Verified: `TURSO_RESOURCE_INDICATOR` is `https://mcp.turso.ai/mcp`, with the
      protected-resource document quoted above it.
      `the_authorization_url_carries_the_resource_turso_publishes` pins it on the authorization URL and
      pins the constant by value, and `a_granted_consent_exchanges_the_code_and_asks_turso_nothing_else`
      pins it on the form the token endpoint receives and asserts it is the same value the authorization
      request carried. `the_provider_parameters_a_caller_gives_reach_the_grant` covers the neutral core's
      new hook.*
- [x] The requested scope set is unchanged and its test still passes. Requirement 4 keeps asking
      narrowly even though nine scopes come back, because what was intended belongs on the record.
      *Verified: the array is still `["read", "db:create", "db:mint-token"]`, and
      `the_consent_asks_for_creating_databases_and_minting_their_credentials` and
      `the_consent_asks_for_no_authority_to_destroy_anything` are untouched and pass.*
- [x] **A test asserts the application never treats the granted set as the requested set.** The
      token carries `db:delete` and `db:rotate-creds` whatever is asked for, and a reader of this
      module should not be able to come away believing otherwise.
      *Verified: `the_set_turso_grants_is_not_the_set_this_application_requests` writes the measured nine
      down and asserts the six that arrive unasked, `db:delete` and `db:rotate-creds` among them, and that
      neither was requested. `the_requested_scope_set_is_readable_nowhere_but_here` scans the crate source
      and asserts only this module names the constant. The constant lost its `pub(crate)`, so the compiler
      enforces that too, and the module documentation states the nine-scope grant where it used to say the
      answer was unknown.*
- [x] `organization_disconnect` exists as a Tauri command, removes the token from the OS keyring,
      and leaves nothing behind that a later run could mistake for a live grant. A test asserts the
      keyring entry is gone and that the next provisioning call reports there is no authority
      rather than failing at Turso.
      *Verified: the command is registered in `lib.rs` and defined in `sync/command.rs`.
      `a_disconnect_forgets_the_token_and_leaves_no_authority_to_find` grants, asserts the token is filed,
      disconnects, asserts the store is empty, and asserts the next read answers `Error::NotConfigured`
      naming no Turso authority without a request reaching the loopback server.
      `a_disconnect_leaves_no_consent_a_later_read_could_take_for_a_grant` and
      `disconnecting_what_was_never_connected_is_not_an_error` cover the rest.*
- [x] The disconnect surface names where Turso revokes the token, in both locales, because
      forgetting it locally does not revoke it and a screen that implies otherwise is worse than
      one that says nothing.
      *Verified as copy rather than as a rendered screen. `i18n/tests/organization.test.ts` passes three
      tests: both locales carry the action, the description and the confirmation; both put
      `app.turso.tech` inside the sentence saying the grant survives; and neither confirmation claims a
      revocation, checked against each language's own word. **No component renders it yet**, because
      ticket 09 owns every organization screen and ticket 03 landed its two commands unbound in the same
      way. Recorded for the reviewer rather than smuggled.*
- [x] `pnpm test:rust` passes with `--test-threads=1`, and `cargo clippy` is clean.
      *Verified on the integrated effort branch rather than only on the child's:
      `cargo test --manifest-path ./tauri/Cargo.toml -- --test-threads=1` gives
      `234 passed; 0 failed; 4 ignored`. `cargo clippy --all-targets` gives five warnings, in
      `settings.rs`, `sync/store.rs`, `database/version.rs` and `database/mod.rs`, all of them predating
      this diff and none in a file it touches. `pnpm check` is 0 errors and 0 warnings, and `pnpm lint`
      and `pnpm test` are green.*

### 21 · feat(sync): the organization slug is discovered once

`sync/turso/discovery.rs` turns a consented token into the organization slug every Platform API
path needs, by asking Turso's MCP server to list the group's databases and reading the slug out of
a hostname. It is the only module in the tree that speaks to `mcp.turso.ai`, and the slug it
returns is stored locally so nothing asks twice.

Traces requirement 3 and requirement 22 of
[[efforts/819-an-organization-hosts-its-own-workspaces/spec]], and its criterion 3 and criterion 22.

- [x] The module completes an MCP `initialize` and one `tools/call` of `list_databases` over
      streamable HTTP against the resource the consent was granted for, and reads the reply. The
      shape is recorded in
      [[efforts/819-an-organization-hosts-its-own-workspaces/evidence/prototypes/one-real-consent]].
      *Verified: `look_up_organization` posts `initialize` then `tools/call` of `list_databases` to
      `https://mcp.turso.ai/mcp`, protocol `2025-06-18`, and echoes the `mcp-session-id` the handshake
      returns. `one_lookup_reads_the_slug_and_the_group_out_of_the_listing` drives both against a
      scripted server, `the_session_the_handshake_opens_is_carried_into_the_call` asserts the header is
      carried, and `a_reply_framed_as_an_event_stream_is_read_the_same_way` covers the SSE framing the
      prototype measured. `the_token_is_sent_as_a_bearer_credential_and_nothing_else_is` asserts the
      credential appears in no other header and in no query parameter.*
- [x] **The slug is derived by removing the record's own `Name` from its `hostname`**, never by
      splitting on dashes. A hostname is `<name>-<slug>.<region>.turso.io` and both a database name
      and an organization slug may contain dashes, so the only unambiguous parse is the one that
      subtracts a value the same record supplies. A test covers a slug containing a dash and a
      database name containing several.
      *Verified: `slug_from_hostname` strips `.turso.io`, takes the first label, then strips the
      record's own `Name` and the dash after it. There is no `split('-')` anywhere in the module.
      `dashes_in_both_the_name_and_the_slug_are_not_a_parse_problem` is the criterion's own case, reading
      `rentable-co` out of `control-plane-live-test-rentable-co.aws-eu-west-1.turso.io` where the name
      carries three dashes and the slug one.
      `a_hostname_that_does_not_carry_the_name_yields_no_slug` covers the three ways the parse can find
      nothing, an empty remainder among them.*
- [x] **An empty group is not a failure.** Requirement 3 asks the customer to prepare an empty
      group, so the common first run has nothing to list. The module reports *no database yet*
      distinguishably, and the caller creates the first database and reads the slug from what comes
      back.
      *Verified: the return type is `OrganizationLookup::{Found, NoDatabaseYet}`, so the two answers
      cannot be confused at a call site. `an_empty_group_is_an_answer_rather_than_a_failure` asserts an
      empty listing returns `NoDatabaseYet` rather than an error, and
      `an_empty_group_is_not_remembered_as_an_answer` asserts nothing is written to the store, so the
      next run asks again instead of believing the account has no organization. Creating that first
      database is ticket 05's, and is deliberately not here.*
- [x] The slug is stored locally, beside the organizations this machine has joined, and is not a
      credential and not in the organization database. A test asserts a second provisioning call
      makes no MCP request.
      *Verified: `RemoteSyncStore` gained `turso_organization: Option<TursoOrganization>`, in
      `remote-sync.json` beside `replicas`, not in the keyring and not in the organization database. The
      field is additive under the store's existing `serde` defaults, so a file written before this change
      loads unchanged; `sanitize` drops a remembered organization whose slug is blank.
      `the_second_call_reads_the_store_and_makes_no_request` asserts the second `organization()` call
      leaves the scripted server's request count where the first left it, and then reopens the store from
      disk and finds the slug still there, which is what makes it storage rather than a cache.*
- [x] A refusal from the MCP server is distinguishable from a network failure and from an empty
      group, and its message names setup rather than sync. This is a first-run lookup and a
      customer who hits it has no workspace yet.
      *Verified: three answers, three shapes. `a_refusal_names_setting_up_rather_than_syncing` asserts a
      403 yields a message containing "Setting up an organization" and not the word "sync".
      `a_network_failure_is_not_a_refusal` asserts an unreachable server is `Error::Network`, not a
      refusal. `a_json_rpc_error_is_a_refusal_even_though_the_status_is_200` covers the case the
      transport calls success. Turso's own error text is never quoted into the message a customer
      reads.*
- [x] Live, once, and asked for first: one real consent, one `list_databases`, and the slug that
      comes back matches the account it was granted on. Admitted by name in ticket 22.
      *Verified 2026-09-11, asked for first. `discovery_live_reads_the_slug_off_a_real_account` ran
      against `mcp.turso.ai` with the token the 2026-08-30 consent filed in the keyring, handed to the
      test through the child process's environment and printed nowhere. `initialize` answered, the
      listing answered, and the parse read `saud-alnasser` out of a real hostname, which is the personal
      account the consent was granted on: Turso names a personal organization after its user. The first
      pass asserted against `rentable-co`, a value guessed from the module's own example hostname, and
      failed on the guess rather than on the lookup; the human confirmed the account and directed the
      work on. The token stays in the keyring and is in nothing committed.*
- [x] `pnpm test:rust` passes with `--test-threads=1`, and `cargo clippy` is clean.
      *Verified on the integrated effort branch.
      `cargo test --manifest-path ./apps/desktop/tauri/Cargo.toml -- --test-threads=1`, which is what the
      script runs, gives `247 passed; 0 failed; 5 ignored` — thirteen of them this module's, and the
      fifth ignored is its live test. `cargo clippy --all-targets` gives five warnings, at
      `database/mod.rs:681` and `:682`, `settings.rs:122`, `sync/store.rs:485` and `database/version.rs:54`;
      all five stand at the branch point and none is in `discovery.rs` or at a line this diff touches.
      `cargo fmt --check`, which `.github/workflows/integration.yml:239` runs and ticket 20 landed
      failing, is clean — the reformat of `oauth/token.rs` and `turso/consent.rs` rides this commit.
      The root `pnpm test:rust` still cannot run in a deep worktree for the turbo reason already recorded
      in the pull request, and `pnpm --filter ./apps/desktop test:rust` is the form that passes.*

### 22 · docs(aep): the live remote rule catches up with the amended plan

`.aep/rules/testing.md`, under *Tests that reach a live remote*, admits the one live test the
re-planned approach added and corrects the one whose description the same evidence falsified. Every
live test this effort will write is named there before it exists, which is what that section asks
for.

Traces requirement 3 of [[efforts/819-an-organization-hosts-its-own-workspaces/spec]], and its
criterion 3.

- [x] **A seventh property is admitted, named to ticket 21**: whether Turso's MCP server yields the
      organization slug for the group a consent was granted over. It is a new property rather than
      an instance of an existing one, and the reason is stated: it is the only route to the slug
      that exists, since the token's `org_id` claim 404s in every Platform API path
      ([[efforts/819-an-organization-hosts-its-own-workspaces/evidence/prototypes/one-real-consent]]).
      A loopback server would answer whatever we scripted it to, which is the belief restated as a
      fixture, and the thing under test is precisely whether Turso's reply carries a hostname in the
      shape the parse depends on.
      *Verified: the seventh property is at `.aep/rules/testing.md:340`, named to ticket 21 and to
      its criterion 3. It states it is the only route to the slug, gives the 404 and the 403 as the
      reason, cites the evidence file, and rules out a loopback server, an in-memory fake and a
      `file:` database each with why. It argues separately that it is not an instance of the fourth
      property, the subject being a different server speaking a different protocol.*
- [x] **The fourth property's description is corrected.** It says ticket 05's live half creates a
      group and a database. No group is created: nothing available to the application can create
      one, and requirement 3 puts that step in the customer's hands. The corrected text says a
      database in a group the consent named, with delete protection asserted and lifted before the
      teardown.
      *Verified: `grep -n "creates a group and a database" .aep/rules/testing.md` returns nothing.
      The property now reads `creates a database in a group the consent named, mints a credential
      against that database, asserts delete protection is on, and deletes the database it just made
      once that protection has been lifted`, followed by **No group is created.** and why, citing
      the evidence file.*
- [x] **The count in the heading sentence is corrected**, since that section says in as many words
      that the count is the thing which goes stale.
      *Verified: it reads `Eight sets are admitted, in seven properties` at line 250, from `Seven
      sets are admitted, in six properties`. Two further counts about this effort's own admissions
      moved with it, four Rust tests to five in the opt-in flag paragraph and in the third binding
      bullet, because a fifth Rust live test makes both false as they stood.*
- [x] Nothing else in the section moves. The three properties admitted before this effort are not
      touched, and no test is written by this ticket.
      *Verified: the diff is one file and removes eight lines, all of them the heading sentence, the
      fourth property's opening, and the two counts named above. Nothing from the first three
      properties appears in it, and no file outside `.aep/rules/testing.md` was changed.*
- [x] `node .aep/scripts/validate.mjs` passes and the index is regenerated.
      *Verified: `193 artifacts checked, no failures`. No frontmatter moved in the rule, so the
      regenerated index is unchanged.*

### 23 · fix(organization): authority survives a reset and ends at a removal

Resetting an administrator no longer orphans the rows they signed, removing an administrator ends
their authority over the organization database rather than leaving it live, and a removed member's
replayed rows earn them no fresh credential. These are the three defects the effort's own review
found in the certificate and revocation model (F1, F2, F3), which requirement 13's *Why* and the
spec's risk 4 both anticipated: a key schedule that reviews well and is broken anyway.

Traces requirement 13, requirement 14 and requirement 16 of
[[efforts/819-an-organization-hosts-its-own-workspaces/spec]], and its criterion 13 and criterion 14.

- [x] **Resetting an administrator leaves every row they signed still verifiable, and everyone can
      still sign in.** Before the certificate changes, the rows it signed are re-signed under the
      resetter's own certificate (the resetter has authority over all of them), so no row is left
      naming a key that no longer exists. A test resets an administrator who has invited a member
      and granted a workspace, then signs in as the owner, as the reset administrator under the new
      password, and as the member, and reads members, grants and invitations without a refusal.
      *Verified: `organization::invite::tests::resetting_an_administrator_leaves_every_row_verifiable_and_everyone_signs_in`.
      The owner resets an administrator who holds a workspace and has invited a member; without the
      re-sign the members read is bricked (the test failed on exactly that line before the fix,
      which is F1), and with it members, grants and invitations all read, the owner, the reset
      administrator under the new generated password, and the invited member all sign in, and the
      old password no longer opens the reset administrator's vault. The re-sign is
      `invite::issue`'s call to `store::re_sign_rows_of_certificate` before `write_certificate`.*
- [x] **Removing an administrator ends their authority.** Their certificate is revoked, and the
      rows it signed are first re-signed under the remover's certificate so revoking it bricks
      nothing. A test removes an administrator who signed rows, then shows a row that administrator
      newly signs after removal is refused by every other client on read, while the rows they had
      legitimately signed still verify.
      *Verified: `organization::removal::tests::removing_an_administrator_revokes_their_certificate_and_re_signs_what_they_signed`.
      An administrator invites a member, then is removed; the test asserts their certificate now
      carries `revoked_at` (it failed on that assertion before the fix, which is F2), that members,
      grants and invitations still read and the invited member still signs in and holds the
      workspace, and that a self-promotion row the removed administrator writes under their revoked
      certificate is refused on read naming their id and the revocation. The revoke and re-sign are
      `removal::remove_member`'s call to `store::re_sign_rows_of_certificate` then
      `write_certificate(..revoked)`.*
- [x] **A removed administrator's re-inserted rows are refused, and the replay that earns a
      credential is closed by ticket 24's renewal filter, which this ticket depends on for the
      whole of F2.** This ticket revokes the certificate; ticket 24 stops a replayed grant earning
      a credential. Neither closes F2 alone.
      *Verified for this ticket's half: the removal test above shows a row a removed administrator
      newly signs under their now-revoked certificate refused on read. The credential-replay half
      is ticket 24's renewal filter and is left to it, as the criterion says; `workspace::renew_credentials`
      is unchanged here.*
- [x] The re-signing is one routine used by reset, removal, and any future revocation, so the three
      cannot drift; `[[efforts/819-an-organization-hosts-its-own-workspaces/spec]]`'s "revoked by one row, nothing resealed" is corrected to say what the
      code does, and the limit (a revocation re-signs the revoked certificate's rows first) is
      recorded in `[[contexts/desktop/organization]]`.
      *Verified: the one routine is `store::re_sign_rows_of_certificate`, called by both
      `invite::issue` (reset) and `removal::remove_member` (removal), and it refuses to re-sign a
      certificate's rows onto itself; `organization::store::tests::re_signing_a_certificates_rows_lets_it_be_retired_without_bricking_them`
      signs one of every kind of row (member, workspace, grant, invitation) under a certificate,
      shows a bare revocation bricks the read (F3), then re-signs all four under the owner and shows
      the same revocation bricks nothing while a fresh row under the retired certificate is still
      refused. `plan.md`'s two-level-chain row and `contexts/desktop/organization.md`'s *Chain* and
      removal boundary are updated.*
- [x] `pnpm check`, `pnpm lint`, `pnpm test`, `cargo test` and `cargo clippy` pass.
      *Verified: in `apps/desktop/tauri`, `cargo test -- --test-threads=1` reports 277 passed, 0
      failed, 10 ignored, stable across three consecutive runs; `cargo clippy --all-targets` adds no
      warning to the 5 pre-existing (settings.rs, sync/store.rs, database/version.rs, database/mod.rs
      x2), none in the changed files; `cargo fmt --check` is clean. In `apps/desktop`, `pnpm check`
      reports 0 errors, `pnpm lint` is clean, `node --import tsx --test ...` reports 893 passed 0
      failed, and `pnpm exec vitest run` reports 45 passed. `pnpm test` through turbo does not run in
      this worktree, so the desktop's own runners were invoked directly, as the brief directs.*

### 24 · fix(organization): credentials renew before they lapse, and never for a removed member

An organization's credentials are renewed before they expire rather than never, so a workspace does
not stop syncing four weeks after it is created (F4), and a renewal seals nothing to a member whose
row is `removed` (F2's second half).

Traces requirement 14 and requirement 18 of
[[efforts/819-an-organization-hosts-its-own-workspaces/spec]], and its criterion 14.

- [x] **The owner's machine renews credentials before they lapse.** On the owner's machine, when a
      grant it can reach is within a renewal window of its expiry, `renew_credentials` is called
      without the owner pressing anything. Renewal needs the platform authority, which only the
      owner holds, so this is the owner's machine and no other; a member's machine that finds its
      credential refused already reconnects (`organization::reconnect`). A test shows a near-expiry
      grant triggers a renewal and a comfortably-live one does not.
      *Verified: `workspace::credentials_due` answers whether any grant expires within a window of
      now, and `organization_renew_due` (owner-only via `owner_platform`, no-op and `false` for
      anyone else or when nothing is due) calls `renew_credentials` when it is. The frontend fires
      it best effort from `startup.#enterApplication` after entry, never awaited, so an offline
      sign-in is unaffected (requirement 18). `credentials_due_answers_on_the_soonest_expiry` shows
      a grant three days out is due within a week and not within a day, and that nothing is due
      within a second of now.*
- [x] **A renewal seals nothing to a removed member.** `renew_credentials` skips a grant whose
      member row is `removed`, so a replayed grant earns no credential. A test pins it.
      *Verified: `renew_credentials` builds its member map filtering `role != REMOVED`, so a
      grant whose member is removed finds no public key and is skipped.
      `renew_credentials_seals_nothing_to_a_removed_member` marks a granted member removed while
      leaving their grant in place, as a replay would, and asserts the renewal count drops from
      three to two.*
- [x] The window and the trigger are named where the four-week lifetime is, so the two are read
      together.
      *Verified: `CREDENTIAL_RENEWAL_WINDOW_MS` sits beside `WORKSPACE_CREDENTIAL_LIFETIME` in
      `workspace.rs`, and [[contexts/desktop/organization]] records the renewal, the owner-only
      limit, and the inherent lapse when an owner does not launch for a month.*
- [x] `pnpm check`, `pnpm lint`, `pnpm test`, `cargo test` and `cargo clippy` pass.
      *Verified: `svelte-check` 0 errors, `eslint` clean, node 894, vitest 45, `cargo test --
      --test-threads=1` 279 / 10 ignored (stable ×3, the repo's gate mode), `cargo clippy
      --all-targets` at the five pre-existing warnings, `cargo fmt` clean.*

### 25 · fix(desktop): a credential refusal is shown rather than read as synced

When a replication is refused for the credential rather than the account, the member sees that
something needs attention instead of "synced" (F5), so a lapsed credential, a lock-out, or a
read-only member's refused write is visible rather than silent.

Traces requirement 11 and requirement 25 of
[[efforts/819-an-organization-hosts-its-own-workspaces/spec]], and its criterion 11 and criterion 25.

- [x] **A credential refusal produces a distinct sync status**, separate from an account refusal and
      from synced, and the workspace sync surface says the credential needs renewing or reconnecting
      rather than showing nothing wrong. A test over `syncStatusOf` covers the credential case.
      *Verified: a persistent credential refusal is now recorded on the remote-sync store
      (`credential_refusal`, set in `sync/command.rs` when a reconnect does not settle the retry,
      cleared when a replication goes through) and crosses to the web layer on `RemoteSyncState`.
      `syncStatusOf` returns `credentialRefused`, read after `accountRefused` and before a fault,
      and `sync.svelte` draws a warning callout telling the member their access is being refreshed
      and to ask the owner if it does not clear.
      `sync-status.test.ts`'s new case asserts the status and that the account refusal still reads
      first. Node tests 894 pass.*
- [x] The status is drawn in both locales.
      *Verified: `workspace.syncStatusCredentialRefused` and `workspace.credentialRefused` are in
      `en` and `ar` and the hand-generated `i18n-types.ts`; `pnpm check` clean.*
- [x] `pnpm check`, `pnpm lint`, `pnpm test`, `cargo test` and `cargo clippy` pass.
      *Verified: `svelte-check` 0 errors, `eslint` clean, node 894, vitest 45, `cargo test` 274 /
      10 ignored, `cargo clippy --all-targets` at the five pre-existing warnings, `cargo fmt`
      clean. `pnpm test` through turbo is the known worktree shim defect; run per package.*

### 26 · fix(organization): the schema guard reads a pulled row, and the loopback closes cleanly

`workspace_open`'s schema-version guard reads a freshly pulled organization row rather than whatever
this machine last saw (F6), so an older build does not pass the guard on a stale row and then pull
migrated pages it cannot understand; and the consent loopback closes its socket cleanly rather than
aborting it, so the callback test does not flake on Windows (F8).

Traces requirement 24 of [[efforts/819-an-organization-hosts-its-own-workspaces/spec]], and its
criterion 24.

- [x] **The guard reads a pulled row.** `workspace_open` pulls the organization replica before
      reading `schema_version`, so a version another machine raised is seen before the guard runs.
      The lease serialises the writers; the pull is what keeps a reader from opening across one.
      *Verified: `command.rs::workspace_open` now calls `store.pull().await` before
      `store.workspaces(...)` and the `refuse_newer`/`is_pending` guard, with the reason in the
      comment. `cargo build --tests` clean; the residual instant between pull and open is bounded by
      the lease and is a live-only proof, out of scope for a non-live fix.*
- [x] **The loopback closes cleanly.** `LoopbackRequest::respond` flushes, shuts the write half
      (a FIN rather than an RST), and drains the peer before dropping the socket, so a Windows client
      reads the page instead of a reset connection.
      *Verified: `sync/oauth/loopback.rs::respond` does so; the consent suite
      (`a_callback_whose_state_does_not_match_...` among it) passed five runs in a row after the
      change, where it had failed one in four before.*
- [x] `cargo test` and `cargo clippy` pass.
      *Verified: `cargo test` 274 passed / 10 ignored; consent subset 20/20 over five runs;
      `cargo clippy --all-targets` at the pre-existing warnings; `cargo fmt --check` clean.*

### 27 · fix(organization): the organization's own link can be read again

An owner can read their organization's own join link after setup, not only in the one moment it is
shown (F7), so an owner whose first machine is gone and who kept no link can still restore.

Traces requirement 6 of [[efforts/819-an-organization-hosts-its-own-workspaces/spec]], and its
criterion 6.

- [x] **The owner can read the organization's own link from inside the application at any time**, on
      a surface an owner reaches, in both locales. A command returns it and a test covers the
      command refusing a non-owner and returning the link to the owner.
      *Verified: `invite::own_link` rebuilds the link from the stored rows, opening the sealed name
      and the sealed link credential with the content key, so it needs the open vault and not the
      Turso authority a restored owner lacks. `organization_own_link` delegates to it, refusing
      anyone but the owner. `the_organizations_own_link_is_the_owners_to_read_again` reads the link
      as the owner and decodes it to the same organization and verifying key the setup link named,
      no invitation half, a credential present, then invites a settled member and asserts they are
      refused with `Forbidden`. The owner's dashboard draws an `organization link` section
      (`organization-link.svelte`, `useOrganizationLink`) with the link and a copy button, in en
      and ar.*
- [x] `pnpm check`, `pnpm lint`, `pnpm test`, `cargo test` and `cargo clippy` pass.
      *Verified: `svelte-check` 0 errors, `eslint` clean, node 894, vitest 45, `cargo test --
      --test-threads=1` 280 / 10 ignored, `cargo clippy --all-targets` at the five pre-existing
      warnings, `cargo fmt` clean.*

### 28 · fix(organization): removal durably ends access, against a replayed row

An ordinary removal ends a removed member's access even against a modified client that still holds
the organization-database credential. Today it does not: this is finding F-A of the effort's second
correctness review, left open deliberately and scheduled here rather than accepted.

Traces requirement 14 and requirement 16 of
[[efforts/819-an-organization-hosts-its-own-workspaces/spec]], and its criterion 14.

- [x] The plan decision above is taken and recorded where it was asked for: requirement 14 in
      `spec.md` is amended to state that an ordinary removal ends renewal but not a determined
      replay, and that "remove and lock out now" is the answer to a hostile departure.
      *Verified: requirement 14 gained the "Ordinary Remove ends renewal, not a determined replay"
      paragraph and a *Settled 2026-09-12* note; acceptance criterion 14 narrowed to the untampered
      case plus the replay limitation; `plan.md` row 14 mirrors it.*
- [x] A test performs exactly the replay: a removed member writes back their own old signed
      `role=member` row and grant, and the owner's renewal re-credentials them, pinning the
      limitation as behaviour rather than a latent bug.
      *Verified: `an_ordinary_removal_does_not_defeat_a_members_replay_of_their_own_row` in
      `organization/workspace.rs` asserts `renew_credentials` returns 2 after an ordinary removal
      and 3 after the replay; `cargo test -- --test-threads=1` -> `281 passed; 0 failed`.*
- [x] The accepted design keeps requirement 18 (offline sign-in) and requirement 6 (restore)
      untouched: no credential rotation and no new signed field is added on the ordinary path.
      *Verified: the diff adds only a test and documentation; no runtime code path, credential
      rotation, or signed-row schema changed, so offline sign-in and restore are unaffected.*
- [x] `pnpm check`, `pnpm lint`, `pnpm test`, `cargo test` and `cargo clippy` pass.
      *Verified below at landing: `cargo test` 281 passed / 10 ignored, `cargo clippy` at the 5
      pre-existing warnings and none in the new code, `pnpm check`/`lint`/`test` unchanged (no
      TypeScript changed).*

# Out of scope

- **A hosted tier.** Requirement 20 keeps it possible and this effort does not build it,
  configure it, or leave a switch for it. A second entry under `apps/` is a later effort's,
  if ever.
- **Turso account creation.** The consent screen is where a person without an account makes
  one, and it is Turso's screen. We do not wrap it, mirror it, or explain it beyond a
  sentence.
- **Sending mail.** Requirement 7 is explicit that the application cannot. Adding a mail
  provider would be registering with a service on the customer's behalf, which the
  constraints forbid.
- **Recovering an organization whose owner is gone.** Transfer of ownership is named in
  `ADMINISTRATION` and is a real requirement, but it is an open question here rather than
  scope, because the answer changes what a vault holds and that is not settled.
- **A request queue for workspace creation.** Requirement 11 leaves only the owner able to
  create one, so an administrator who needs a workspace asks the owner out of band. Modelling
  the request as a row somebody approves is a second approval mechanism next to invitation,
  and it is the obvious thing to build without being asked for.
- **Two-factor authentication.** A second factor with no service to carry it is a device
  secret, which breaks requirement 6. If it is wanted it is a later effort with its own
  argument.
- **Migrating the existing hosted workspace.** One database on one account belongs to the
  author and is not a customer. Whether it is carried across or recreated is an operational
  question for the day this lands.
- **Anything about how the rents ledger works.** Contracts, payments, tenants, units and
  every derived status are untouched. This effort changes where a workspace lives and who
  may open it, and not one thing about what is in it.
- **Per-table permissions.** The REST mint does not offer them, so roles bind
  administration and access level and not the shape of a query.

# Decisions

## Open Questions

*Six questions stood here on 2026-08-30 and four were settled the same day, into requirements
11, 13, 14 and 22 to 25. The remaining two were taken to a prototype and neither survived as a
question.*

- ~~Whether the consent screen grants the scope set the caller asks for~~ **Answered: it does
  not.** Three scopes were requested and nine granted, the full set for the group. Requirement 4
  carries the consequence.
- ~~Whether a Turso organization requires a paid plan~~ **Moot rather than answered.** It
  mattered while the application chose between an organization and a personal account.
  It cannot: the organization is whichever holds the selected group, and the listing that would
  distinguish them answers 403 to a group-scoped token. Requirement 22 is rewritten around
  having no choice to make, and the price of an organization no longer decides anything here.

**One question the prototype opened and did not close.** Whether `{"exp":-1}` from
`/v1/auth/validate` means no expiry, which is how requirement 5 reads it, or a lifetime that is
simply not reported. Turso documents neither. It is answerable only by keeping a token and using
it much later, and requirement 5's disconnect action is what makes either answer survivable.

## Risks

- ~~The consent flow is refused at the authorize step~~ **Struck 2026-08-30.** It is not
  refused. Three consents completed and the loopback redirect is honoured.
- **The credential reaches further than the application does.** The consent grants nine scopes
  over a whole group and the token never expires, so every database sharing that group is inside
  its reach. Requirement 3's empty-group preparation is the mitigation and it is a customer's
  step performed outside this application, which means it is the step most likely to be skipped.
  A customer who picks a populated group hands this application deletion rights over databases it
  did not create.
- **The setup depends on a surface Turso built for AI agents.** The organization slug is not in
  the token and no Platform API path yields it to a group-scoped caller, so it is read once from
  a database hostname returned by `mcp.turso.ai`, whose tool schemas Turso versions at `v0.1.0`
  and documents for agents rather than for clients. It is one lookup at first run rather than the
  provisioning path, which is what bounds the damage when it changes.
- **The credential design is wrong in a way that reviews well.** This is real cryptographic
  plumbing — a key derivation, a sealed credential, a signature over authority fields, a
  rotation path — and it is the kind of thing that passes every test and is broken anyway.
  It shows up as nothing at all until somebody competent looks. The mitigation is a written
  threat model before code and building it test-first, and both belong in the plan.
- **Turso's authorization surfaces are in beta.** JWKS issuers are limited to two named
  providers and the sync client is a pre-release. *The third ground fell on 2026-08-30: the
  OAuth endpoints were recorded as an MCP integration, and the authorization server metadata
  is in fact served from `api.turso.tech`'s own well-known path, byte-identical to
  `mcp.turso.ai`'s. There is one authorization server, it is the account's, and `mcp`
  in the authorize path is a fact about the URL rather than about who may call it.* The
  remaining two can still move.
- **A generated password ends up weak in practice**, because an administrator replaces it
  with something they can say over the phone. It shows up as a compromise nobody attributes
  to this decision. Requirement 7 says generated; whether the interface permits a chosen one
  is a design question with a security answer.
- **Deleting the control plane deletes the only account system that works today.** The
  application currently signs somebody in. If this effort lands half-built, it lands
  unusable, so the order it is built in matters more than usual.
- **A support burden lands where nobody is watching.** Every customer now operates a Turso
  account, and every failure it can have is a failure of our application from where they are
  sitting. That is not a technical risk and it is the one most likely to actually happen.

## Architecture

**The organization database is a replica like any workspace, and a member's authority is what
their password unlocks inside it.**

Four decisions carry the whole approach. The first three were put to the human on 2026-08-30 with
their alternatives and delegated back on one criterion, most secure and most usable. The fourth
was forced by evidence on the same day and decided the same way.

### The credential reaches a member as a sealed grant

Every member holds an X25519 keypair. The secret half is sealed under a key derived from their
password; a workspace credential is sealed *to the public half*. **An administrator can therefore
grant a workspace to a member whose password they do not know**, which is the property the whole
design turns on and the reason a symmetric scheme cannot be used here: sealing symmetrically would
require the sealer to hold the member's password at every later grant, so a member could never be
added to a second workspace after joining.

| | Advantages | Disadvantages | Risks | Maintenance |
| --- | --- | --- | --- | --- |
| **Sealed vault** (taken) | member is autonomous; later grants need no password; offline sign-in falls out of the replica | real cryptographic plumbing, written once and load-bearing forever | a key-schedule defect passes every test and is invisible until somebody competent looks | the parameters are data in a column, so raising them is a re-seal rather than a migration |
| Owner's machine brokers | nothing sealed, nothing stored, smallest surface | owner must be reachable whenever any credential expires | one laptop becomes the service the effort exists to not run | trivial, but the availability problem is permanent |
| Long-lived keyring credential | simplest by a wide margin | a second machine needs a fresh invitation | requirement 6 fails outright | nothing to maintain and nothing to recover |

### Authority is signed along a two-level chain

Turso mints whole-database credentials, so every member who can write `organization.db` can write
every row of it. **Signatures are what make requirement 16 true, and Turso cannot do it.**

The organization key signs each administrator's key as a certificate. Each administrator signs the
member rows, grants and workspace records they create. A client verifies the chain against the
organization's verifying key, which arrives pinned in the join link and is stored locally, never
read from the database it protects.

| | Advantages | Disadvantages | Risks | Maintenance |
| --- | --- | --- | --- | --- |
| **Two-level chain** (taken) | a compromised administrator is revoked by one row; no vault or credential is resealed and no join link changes | two key kinds and a verification order to get right, and a revocation that must re-sign the revoked certificate's rows first or it bricks every one of them (ticket 23) | a client that verifies the row and forgets the certificate accepts a revoked administrator | revoking is a row written back with `revoked_at` set, preceded by re-signing under the actor the rows the certificate signed, so `verify` refusing every one of a revoked certificate's rows ends its authority rather than orphaning what it legitimately signed; reset and removal share that one routine so they cannot drift |
| One shared org key | one key, one verification step | compromise means replacing the key, resigning every row, and reissuing every join link, because the pinned verifying key changed | the recovery is so expensive it will be deferred, which means running compromised | cheap until the day it is not |
| Owner key only | smallest blast radius available | an administrator cannot create a member row without the owner present | requirement 12's delegated administration becomes decorative | least to build, most to operate |

**A member can still delete or corrupt rows they cannot forge.** Nothing available stops that; the
answer is Turso's point-in-time restore, which belongs to the customer's account. It is recorded
under *Operational considerations* rather than designed around, because designing around it means
inventing an append-only log on top of a database that has no compare-and-set.

### A migration is applied by whichever client notices, under a lease

`0003` drops and renames tables, which a sync connection cannot carry (measured 2026-08-20 by
#552). So a migration reaches a workspace database over the wire, and
`database/test/workspace.rs::apply_schema_remotely` already does exactly this against
`https://{host}/v2/pipeline`. It is promoted from `#[cfg(test)]` to shipping code rather than
written again.

| | Advantages | Disadvantages | Risks | Maintenance |
| --- | --- | --- | --- | --- |
| **Any member, under a lease** (taken) | no machine is special; an organization whose owner is away still upgrades | a lease with an expiry, and two clients racing for it | a lease that leaks leaves a workspace unupgradable until it expires | the lease is a row with a deadline, inspectable by a human |
| Owner's machine only | one writer, so no lease and no race | every member waits for the owner to launch the application | on a small team that is days of everybody blocked | nothing to maintain, plenty to explain |
| Only when asked | nothing surprising happens to a live ledger | an organization that never presses it stops receiving fixes silently | the failure is invisible by construction | a support burden with no signal behind it |

### Turso authority arrives by consent, and the slug arrives by one MCP lookup

**The consent yields authority over one group, not over an account, and it does not carry the
organization slug that every Platform API path needs** ([[efforts/819-an-organization-hosts-its-own-workspaces/evidence/prototypes/one-real-consent]]).
Three consents established it. `org_id` in the token is a number, and
`/v1/organizations/26543` answers *organization 26543 not found*, so nothing maps the claim to a
slug. `/v1/auth/validate` answers 200, so the credential itself is accepted by the Platform API
and the slug is the only thing missing.

**So the slug is read once, from a database hostname, through the MCP server the token was issued
for.** `list_databases` returns `Name` and `hostname` per database, and a hostname is
`<name>-<organization slug>.<region>.turso.io`. Removing the `Name` the same record carries leaves
the slug with no ambiguity about where the dashes belong. Where the group is empty, which
requirement 3 asks the customer to arrange, the first `create_database` returns the hostname that
answers it. **The slug is then stored locally and every later call is the REST Platform API**, the
one `apps/control-plane/src/workspace/turso.ts` already speaks.

| | Advantages | Disadvantages | Risks | Maintenance |
| --- | --- | --- | --- | --- |
| **Consent, one MCP lookup, then REST** (taken) | requirement 3 survives whole; the credential path stays on the documented REST API; `turso.ts` ports across as costed | two Turso surfaces instead of one | Turso changes an MCP tool schema and first-run setup breaks, with an obvious failure and no effect on a provisioned installation | one lookup and one hostname parse, both exercised on every first run |
| REST alone, slug from the token | one surface, nothing to parse | **impossible**: measured 404 on every organization path, and no route yields the slug | none, it does not exist | none |
| MCP alone | one surface; no slug needed anywhere | **cannot mint a database token**, and requirement 9's grants are made of minted tokens | the whole credential path on agent-facing schemas versioned `v0.1.0` | a surface nobody else in this codebase reads |
| REST, the customer types the slug | one surface, nothing agent-facing | requirement 3 loses a field for a string that is already discoverable | a mistyped slug is a 404 a customer cannot interpret | a field to validate and explain forever |
| Pasted Platform API token | known to work; it is today's control plane | reinstates the setup checklist this effort exists to delete | the effort ships without its headline | unchanged from today |

**The consent request is not complete without RFC 8707's `resource` parameter**, value
`https://mcp.turso.ai/mcp` from `api.turso.tech/.well-known/oauth-protected-resource`. Without it
the authorize endpoint answers *this authorization request is missing required OAuth parameters*
and never reaches a consent screen. `sync/turso/consent.rs` does not send it today, and that is a
defect ticket 03 landed with rather than a new decision.

**What this design accepts.** The token carries nine scopes, `db:delete` and `db:rotate-creds`
among them, and never expires. Requirement 3's empty group is what bounds its reach, requirement
4's delete protection is what blunts the accident, and requirement 5's disconnect is what ends it.
None of the three is enforced by Turso, and the plan says so rather than implying otherwise.

### What is reused rather than built

**The consent flow already exists.** `sync/session.rs::begin_google_sign_in` binds
`TcpListener::bind("127.0.0.1:0")`, builds a PKCE authorization URL, opens the browser through
`tauri-plugin-opener`, and settles the session from a thread handling the loopback callback. Every
generic part of it is already separate in `sync/google/auth.rs`: `random_url_safe_token`,
`pkce_challenge`, `build_authorization_url`, `authorization_code_form`, `parse_token_response`,
`parse_http_request_path`, `parse_query_map`.

**So requirement 3 is a re-parameterisation of working code, not new machinery.** Turso's side of
it was the effort's load-bearing assumption and is now settled: three consents completed on
2026-08-30 ([[efforts/819-an-organization-hosts-its-own-workspaces/evidence/prototypes/one-real-consent]]).

## Components

| Component | Becomes responsible for |
| --- | --- |
| `apps/desktop/tauri/src/sync/oauth/` | the provider-agnostic PKCE and loopback core, lifted out of `sync/google/auth.rs` unchanged in behaviour |
| `apps/desktop/tauri/src/sync/turso/consent.rs` | the Turso authorization code flow including the `resource` indicator, the scope set requested, the token's home in the OS keyring, and forgetting it on disconnect |
| `apps/desktop/tauri/src/sync/turso/discovery.rs` | the one MCP call and the hostname parse that yield the organization slug. **Separate from `platform.rs` on purpose**: it is the only thing in the tree that speaks to `mcp.turso.ai`, and when that surface moves the diff is one file |
| `apps/desktop/tauri/src/sync/turso/platform.rs` | the Platform API calls, ported from `apps/control-plane/src/workspace/turso.ts` and keeping its port shape so tests answer in memory. Takes the slug rather than discovering it, and turns delete protection on at create |
| `apps/desktop/tauri/src/organization/vault.rs` | the key schedule: derive, seal, unseal, re-seal. Knows nothing about Turso or about rows |
| `apps/desktop/tauri/src/organization/authority.rs` | the certificate chain: sign, verify, revoke. The only place a signature is checked |
| `apps/desktop/tauri/src/organization/store.rs` | the organization replica, its schema, and the queries over it |
| `apps/desktop/tauri/src/organization/migrate.rs` | the lease, and applying migrations over `/v2/pipeline` |
| `apps/desktop/tauri/src/database/mod.rs` | a third `Engine` arm is **not** added; the organization replica is a second `turso::sync::Database` held beside the workspace engine, because `Engine` answers *what is the workspace open as* and an organization is not a workspace |
| `packages/workspace-permission` | unchanged. `ADMINISTRATION`, `ADMINISTRATION_BY_ROLE` and `Role` are already the vocabulary |
| `packages/workspace-migrations` | unchanged. It already carries the SQL for both callers |
| `packages/turso-platform` | where `apps/control-plane/`'s Platform API knowledge lands so requirement 20 keeps a hosted tier possible. **TypeScript, and not on the credential path** |
| `apps/desktop/src/lib/organization/` | the web layer: the setup walk, the join screen, sign-in, the administration dashboard |
| `apps/desktop/src/lib/sync/admission.ts` | rewritten. Its three reasons are replaced by the organization's own |

**The vault and the authority chain are separate modules on purpose.** One answers *can this
password open this*, the other answers *is this row telling the truth*, and a module that answered
both would let a reviewer check one and believe they had checked both.

## Interfaces

Everything below is Rust behind Tauri commands. **No key, token, or password crosses to
TypeScript** ([[rules/credentials]], *Client boundary*); the web layer sees outcomes and facts
about credentials, never credentials.

```
organization_consent_begin()            -> { session_id, authorization_url }
organization_consent_result(session_id) -> { status, organization_slug, group }
organization_disconnect()               -> ()
organization_create(name, slug)         -> { organization_id, join_link }
organization_join(link, email, password)-> { organization_id, must_change_password }
organization_sign_in(org_id, email, password) -> { member_id, role, permissions, workspaces }
organization_change_password(old, new)  -> ()
organization_list()                     -> [{ id, name, email, last_signed_in_at }]

member_invite(email, display_name, role, workspace_ids)
                                        -> { join_link, generated_password }
member_reset(member_id)                 -> { generated_password, unreachable_workspaces }
member_remove(member_id, lock_out: bool)-> { others_must_reconnect: bool }
workspace_create(name)                  -> { workspace_id }
workspace_open(workspace_id)            -> () | SchemaTooNew { required_version }
```

`organization_consent_result` returns the slug and the group it discovered rather than a list to
choose from, because there is nothing to choose: the organization is whichever holds the group the
human picked, and a group-scoped token cannot enumerate the alternatives. Requirement 22's
statement about succession is shown on the strength of that, in every case.

`organization_disconnect` is requirement 5's, and it exists because the token has no expiry to
wait for.

`member_reset` returning `unreachable_workspaces` is requirement 13's stated limit made visible at
the call rather than discovered by the member.

## Data Model

`organization.db`, on the customer's account. Every `_sealed` column is ciphertext under the
organization content key; every `signature` covers the authority fields of its own row and names
the certificate that signed it.

```
organization(id, name_sealed, verifying_key, remote_url, created_at)
member(id, email_sealed, email_local_hint, display_name_sealed,
       public_key, sealed_secret_key, sealed_content_key,
       kdf_salt, kdf_params, role, permissions,
       must_change_password, certificate_id, signature, created_at, updated_at)
administrator_certificate(id, member_id, signing_public_key,
       signature_by_organization_key, issued_at, revoked_at)
workspace(id, name_sealed, database_name, database_hostname,
       schema_version, certificate_id, signature, created_at, updated_at)
grant(member_id, workspace_id, sealed_credential, access_level,
       credential_expires_at, certificate_id, signature)
invitation(id, sealed_payload, expires_at, consumed_at,
       certificate_id, signature, created_at)
migration_lease(workspace_id, holder_member_id, expires_at)
```

**The signed fields are `role`, `permissions`, `public_key` and `certificate_id` on `member`, the
database identity on `workspace`, and the whole of `grant`.** `sealed_secret_key`, `kdf_salt` and
`kdf_params` are deliberately *not* signed: they are the member's own and rewriting them harms
nobody but the rewriter, which is what makes a password change a write a member may perform on a
database they hold full access to.

### The key schedule

```
member_key      = Argon2id(password, kdf_salt, kdf_params)
sealed_secret_key = XChaCha20-Poly1305(member_key, nonce, x25519_secret)
sealed_content_key = sealed_box(member.public_key, organization_content_key)
grant.sealed_credential = sealed_box(member.public_key, workspace_token)
invitation.sealed_payload = XChaCha20-Poly1305(
      HKDF-SHA256(invitation_secret, Argon2id(generated_password, salt)), ... )
```

`kdf_params` starts at Argon2id `m = 256 MiB, t = 3, p = 1` and **lives in the row rather than in
the code**, so raising the cost later is a re-seal on next sign-in and never a migration. There is
no rate limiting and cannot be, so this parameter is the entire defence and is a security decision
([[efforts/819-an-organization-hosts-its-own-workspaces/spec]], *Constraints*).

**The invitation needs both halves.** The link carries `invitation_secret`; the person carries the
generated password. Neither alone opens the payload, which is what makes requirement 8's "nothing
useful on its own" true of a link that also carries a read-only organization credential.

**No blinded email lookup is needed, and the earlier design's HMAC is dropped.** Requirement 17
keeps a local list of the organizations this machine has joined, so sign-in already knows the
member id before a password is typed. `email_local_hint` is a locally-stored convenience for
telling two members apart on a shared machine, not a lookup key in the database.

## Technical Approach

The order is fixed by what can still fail, and by risk 5: deleting the only working account system
half-way leaves the application unusable.

1. **Prove the consent.** Done, 2026-08-30, three times
   ([[efforts/819-an-organization-hosts-its-own-workspaces/evidence/prototypes/one-real-consent]]). What remains of this step is
   sending the `resource` indicator that `consent.rs` currently omits, without which no consent
   completes at all.
2. **Port the Platform API client into Rust**, keeping `turso.ts`'s port shape so its tests still
   answer in memory. Slug discovery lands here as its own module, and provisioning creates a
   database in the group the consent named and turns delete protection on. **A group is not
   created**: nothing available to the application can, and requirement 3 puts that step in the
   customer's hands before the consent.
3. **Build the vault and the authority chain, test-first, with no database and no network.** They
   are pure functions over bytes. This is where the cryptographic review happens, while there is
   nothing else in the diff to hide it.
4. **Stand up the organization replica** and its schema, and prove a second machine reads what the
   first wrote.
5. **Join, sign in, change password.** `admission.ts` is rewritten here, and this is the first
   step where a human can use any of it.
6. **The administration dashboard**: invite, grant, reset, remove, and both removal paths.
7. **The migration lease and the wire runner**, promoted from `database/test/workspace.rs`.
8. **Retire `apps/control-plane/` and Google sign-in**, and move what survives into
   `packages/turso-platform`. **Last, deliberately**: until step 7 lands, the control plane is the
   only thing that signs anybody in.
9. **Both locales**, alongside each surface rather than after all of them.

Steps 3 and 4 are independent of 1 and 2 and can proceed while the consent question is open.

## Integration

- **`tauri-plugin-opener`** opens the consent page, as it already does for Google sign-in.
- **The OS keyring** gains one service, `rentable.turso-platform`, beside the two that exist. It is
  where requirement 5 keeps the platform token, and it is the reason the token is never a column.
- **`packages/workspace-migrations`** is consumed by the desktop now as well as by the control
  plane, which it was already built for.
- **New Rust dependencies**, each justified because #817 removed four that nothing imported:
  `argon2`, `chacha20poly1305`, `x25519-dalek`, `ed25519-dalek`, `hkdf`. `sha2`, `base64`, `rand`
  and `keyring` are already in the manifest.

## Migration

- **`control-plane` and `control-plane-live-test` are not deleted by this effort.**
  [[references/turso]] forbids it under *Never run*, and the author's own hosted workspace is a
  person's data rather than a customer's.
- **The author's existing workspace is out of scope** by the spec's own exclusion. Whether it is
  carried across or recreated is decided on the day this lands.
- **`.env` shrinks.** `RENTABLE_CONTROL_PLANE_URL`, `GOOGLE_OAUTH_CLIENT_ID` and
  `GOOGLE_OAUTH_CLIENT_SECRET` leave `apps/desktop/.env.example`. `TAURI_UPDATER_PUBLIC_KEY` stays.
- **No user data migrates**, because no customer exists yet. This is the one moment in this
  application's life when that is true, and it is why the effort is worth doing now rather than
  after the first customer.

## Testing Strategy

| Criterion | Checked by |
| --- | --- |
| 1 | schema test: two workspaces of one organization, no unique constraint on an account |
| 2 | boundary test over the organization schema, the shape `control-plane/src/tests/boundary.test.ts` already has |
| 3 | a walk-through test of the setup path asserting the typed fields are name and password only, and that the group preparation is explained rather than asked for |
| 4 | the requested scope set is pinned in a unit test against the authorization URL builder, and a second test asserts delete protection is on for every database the application creates |
| 5 | a test that greps the organization schema and every writer for the platform token's keyring handle |
| 6 | live: provision on machine A, restore on machine B from link, email, password and one consent, A offline |
| 7 | invite returns a link and a password; the password is asserted independent of email and name |
| 8 | join on a machine with no prior state adds the organization to the local list |
| 9 | **the sign-in check is replaced with one that always returns true, and the workspace still cannot be opened.** This is the criterion that proves the password is not a comparison |
| 10 | a member with `must_change_password` is refused every other command |
| 11 | live: a `read-only` grant's write is refused by Turso; an administrator's delete is refused for want of authority |
| 12 | a table test over every act in `ADMINISTRATION` against every role |
| 13 | a password change leaves other members' rows byte-identical; a reset restores access; **a test asserts no administrator-held key opens a vault that administrator did not build**, which is what stops an escrow copy arriving later |
| 14 | live, both paths: ordinary removal leaves others syncing; lock-out refuses the removed credential and others recover after one reach. A test pins that the removed member's local replica still reads, and one pins the documented limitation that an ordinary removal is defeatable by a member replaying their own signed row (F-A, ticket 28), for which lock-out is the answer |
| 15 | given only the link's contents and a read-only credential, no email, display name or workspace name is readable from a populated database |
| 16 | a member writes another member's row with an altered role, and every other client rejects it on read |
| 17 | two organizations joined on one machine, both listed, switching without reinstall |
| 18 | sign-in with the network down on a machine that has signed in before |
| 19 | a test fails if any Google OAuth client id, secret or scope returns to the tree |
| 20 | `pnpm build` and `integration` pass with `apps/control-plane/` gone |
| 21 | both locales rendered for each new surface, right to left and left to right |
| 22 | the succession statement is shown before the organization is created, and a test asserts no call is ever made to list organizations |
| 23 | a lapsed invitation is refused and its link still names the organization; a revoked one stops working |
| 24 | a migrated workspace opened by the previous schema version reads nothing and says why |
| 25 | a quota refusal produces an account message; reads and writes continue locally; a non-owner sees no account detail |

**Six of these reach a live Turso account.** [[rules/testing]], under *Tests that reach a live
remote*, counts three today and requires a new one to be admitted deliberately, by name, with its
property. Criteria 6, 11, 14 and the provisioning step of 2 are candidates and **each needs that
section edited before it is written**, not after.

## Operational Considerations

- **Every customer now operates a Turso account**, and every failure it can have arrives as a
  failure of this application. Requirement 25 is the surface; the support burden behind it is the
  spec's last risk and has no technical answer.
- **A member who can write the organization database can destroy rows they cannot forge.** Recovery
  is Turso's point-in-time restore, run by whoever administers the customer's account. It is not
  in the application and this plan does not put it there.
- **A leaked migration lease blocks upgrades until it expires.** The expiry is what bounds it; a
  human can read the row.
- **The first run needs a network and a browser.** Everything after it does not.

## Technical Risks

- **The key schedule is wrong in a way that reviews well.** It is the spec's second risk and the
  reason step 3 is built alone, test-first, before there is any other code in the diff to look at
  instead. It shows up as nothing at all.
- ~~The consent is refused at the authorize step~~ **Settled 2026-08-30 and not a risk.** Three
  consents completed against a free-tier account.
- **A customer picks a populated group.** Requirement 3 asks them to prepare an empty one in
  Turso's dashboard, and nothing enforces it. The consent then grants nine scopes over databases
  the application never created. It is the one step of setup that happens outside this application
  and therefore the one most likely to be skipped.
- **The MCP tool schema moves.** `turso-cloud-mcp` reports `v0.1.0` and Turso documents it for
  agents. `discovery.rs` is one file and one call so that the failure is a first run that cannot
  find a slug, with every provisioned installation unaffected.
- **`{"exp":-1}` does not mean what it reads as.** Requirement 5 treats it as no expiry. If a
  lifetime exists and is simply unreported, provisioning starts failing at a moment nobody
  predicted, which is why every path re-consents on refusal rather than assuming a live token.
- **`turso` 0.8.0-pre.7 holding two synced databases at once is unproven.** The organization
  replica and the workspace replica are two engines over two files, which `database/mod.rs` says is
  permitted, but nothing here has ever opened two. It would first show up as a hang on turso's IO
  thread, the same shape `install_crypto_provider` guards.
- **Argon2id at 256 MiB on a low-end machine.** Sign-in is the only place it runs, and if it is too
  slow the parameters move down, which weakens the only defence there is. Measuring it on real
  hardware is step 3's, not a later discovery.

## Constraints and notes of each ticket

### 01 · docs(aep): the live remote rule admits this effort's tests by name

**Constraints.**

- **This ticket writes no test.** It is the decision that licenses four, and it is separated from
  them so the decision is reviewable on its own rather than buried under the code it permits.
- **`[[references/turso]]` still governs what a live test may do.** It forbids deleting a database
  the run did not just create, forbids touching `control-plane` and `control-plane-live-test`, and
  forbids a live create or mint against the human's account without being asked. Admitting a test
  here does not grant any of that; each live test still asks.

**Notes.** Two of the three existing admissions belong to `apps/control-plane/`, which ticket 19 retires. The
section will need revisiting then, and that is ticket 19's rather than this one's: removing an
admission for a test that no longer exists is a different act from adding one for a test that does
not exist yet.

### 02 · refactor(sync): the OAuth core stops being Google's

**Constraints.**

- **A refactor that changes behaviour is not this ticket.** If moving something requires changing
  what it does, leave it and say so in the ticket rather than doing both under one heading.
- **[[rules/credentials]], *Client boundary*, is unchanged by this.** Nothing moves closer to
  TypeScript. Everything here is and stays Rust.

**Notes.** The plan records this as the discovery that mattered most: requirement 3 is a re-parameterisation
of code that ships and works, not new machinery. What is unknown about the consent is Turso's side
of it, and ticket 04 is where that is settled.

Nothing gates this ticket. It is one of three that can start immediately.

### 03 · feat(sync): the application asks Turso for the authority it needs

**Constraints.**

- **[[references/turso]], *Never run*, holds throughout.** This ticket mints nothing against the
  human's account, creates nothing, and rotates nothing. Its live half is ticket 04's and is asked
  for there.
- **[[rules/credentials]], *Client boundary*.** The token never crosses to TypeScript. The web
  layer learns that a consent succeeded and which organizations it reaches, and nothing else.
- **The scope set is a request, not a guarantee.** Whether the consent screen honours it is an open
  question in the spec that only ticket 04 answers. Write the request; do not write code that
  assumes the answer.

**Notes.** If ticket 04 finds the authorize endpoint refuses a loopback redirect, requirement 3 falls back to
a pasted token and **this ticket's work survives**: the Platform API token still lands in the same
keyring service, and everything downstream is unchanged. That is why the fallback costs the effort
onboarding quality rather than architecture.

### 04 · spike(sync): one real consent settles what no probe could

**Constraints.**

- **This ticket cannot be run by an agent alone and must not be attempted as though it can.** It
  needs a human at a browser, signed into a real Turso account, choosing to grant. Ask, and wait.
- **[[references/turso]], *Never run*, is absolute here.** No database is created, deleted, or
  minted against as part of this. The consent is the whole of what is exercised, and the token it
  yields is not spent until ticket 05, which asks separately.
- **A token obtained here is the human's.** It is not printed, not committed, not pasted into an
  artifact, and not carried into a later session. The evidence records the token's **scopes**, not
  the token.

**Notes.** Placed first among the things that can fail, which is the ordering
[[efforts/819-an-organization-hosts-its-own-workspaces/spec]] gives under *Technical approach*.
Tickets 06 and 07 are deliberately independent of it, so the cryptographic work proceeds while this
is open rather than waiting on a browser.

The fallback is not a catastrophe and the plan says so: requirement 3 falls back to a pasted token,
onboarding gets worse, and steps 2 onwards are unchanged.

**Parked, 2026-08-30.**

**Two consents were completed and the ticket is not finished.** What they found is in
`evidence/prototypes/one-real-consent.md`. The run stopped at the return-to-plan trip-wire, because
the two criteria still open ask for edits to `spec.md` and the evidence changes what those edits
should say.

- **The loopback redirect is honoured and the effort's load-bearing assumption is a fact.** The
  consent screen rendered, the callback arrived, and the token exchange answered 200. The spec's
  first risk is struck in substance and **not yet struck in the file**, which is why criterion 1
  is not ticked.
- **The authorize endpoint requires RFC 8707's `resource`**, value `https://mcp.turso.ai/mcp` from
  `https://api.turso.tech/.well-known/oauth-protected-resource`. The shipping code does not send
  it, so `sync/turso/consent.rs` cannot currently complete a consent, and the comment beside its
  empty provider parameter list is wrong. A defect ticket 03 landed with, left unfixed because the
  plan round decides what the code should send.
- **Requirement 4 is defeated by the grant.** Three scopes asked for, nine granted, including
  `db:delete` and `db:rotate-creds`. The application would hold a credential that can delete a
  customer's databases whatever it asked for, and nothing at the authorization server enforces the
  restraint requirement 4 describes.
- **The token has no `exp`, no `aud` and no `iss`.** Four claims: `group_uuid`, `jti`, `org_id`,
  `scopes`. A bearer credential that does not age changes what requirement 5's *re-obtainable by
  repeating the consent* is worth as a mitigation.
- **The authority is one group of one organization.** `GET /v1/organizations` answers 403
  `group-scoped token cannot access org-level resources`, so open question two is still unreached.
  But `org_id` is in the claims, so requirement 22 has a route that does not need the listing, and
  it is a different route from the one the plan assumed.
- **Requirement 3 itself survives, amended.** Nothing is typed and nothing is pasted; the human
  selects a group on Turso's own screen. Criterion 3 is the one in trouble, because the screen
  cannot create a group and this token cannot create an organization.

**The plan round ran, 2026-08-30.**

`/plan` took the evidence and the human decided the product questions it raised. `spec.md` and
`plan.md` now carry the outcome, so **the spec edits this ticket's criteria 1 and 4 ask for are
done**; `/implement` verifies and ticks them rather than this note doing it.

- **Criterion 1's spec edit is in.** The first risk is struck and both assumptions are recorded
  as settled, with what settled them.
- **Criterion 4's spec edit is in.** *Open questions* is rewritten. `flag: discussion` was not
  touched and remains the human's to remove.
- **Criterion 3 could not be met as written and was superseded rather than failed.** It asked
  for `GET /v1/organizations` to be read back so requirement 22's two branches were each known
  reachable. Requirement 22 no longer has two branches: the organization is whichever holds the
  selected group, the listing answers 403 to this credential, and the paid-plan question is
  recorded as moot. That contradiction went to [[skills/tasks]] rather than being ticked around,
  **and the criterion above is what came back** — it now asks for the question to be recorded moot,
  which is what the spec says.

**The remaining work is not this ticket's.** Three consents answered what a prototype could
answer. What follows is a re-derivation of the tickets against the amended spec, because the
approach changed under several of them.

### 05 · feat(sync): the Platform API client moves into Rust

**Constraints.**

- **[[references/turso]], *Never run*.** Do not delete a database this run did not just create. Do
  not touch `control-plane` or `control-plane-live-test`. Do not rotate or revoke the Platform API
  token. **Ask before the live half**, every time, and name the database it will create.
- **[[rules/credentials]], *Client boundary*.** Minted credentials do not cross to TypeScript.
- **The TypeScript client is not deleted here.** `apps/control-plane/` is still the only thing that
  signs anybody in until ticket 19, and requirement 20's package is that ticket's.

**Notes.** Blocked on ticket 21 because the live half needs both a Platform API token and the organization
slug every Platform API path is built from. Ticket 04 obtained the first and found that the second
is not in the token, so ticket 21 is what supplies it. *This paragraph named ticket 04 until the
re-plan on 2026-08-30 moved the edge, and the frontmatter moved before the prose did.*

The port shape is worth defending under review. It is what lets tickets 09, 14 and 15 be tested
without a network, and the alternative, a client that talks to `reqwest` directly from every call
site, is the thing the control plane deliberately did not do.

### 06 · feat(organization): the vault is a key schedule and nothing else

**The Argon2id measurement.** Measured 2026-08-30 on an AMD Ryzen 9 9950X, 16 cores, Windows 11, deriving a 32-byte member key
at `m = 256 MiB, t = 3, p = 1` with `argon2` 0.6.0.

| Build | Per derivation, three runs |
| --- | --- |
| release | 257 ms, 258 ms, 273 ms |
| development, with `argon2` at `opt-level = 3` | 253 ms, 262 ms, 263 ms |
| development, unoptimized | 4.71 s |

**The parameters stand and nothing moves.** A quarter of a second is a sign-in. It is paid once
when a member signs in and once when they change their password, and nowhere else.

**The unoptimized row is why `[profile.dev.package.argon2] opt-level = 3` is in the manifest.**
Without it a developer waits five seconds at every sign-in against a debug build, and the test
that proves the cost is usable measures the build profile instead of the cost. The two optimized
rows agreeing is what says the override makes the two profiles equivalent for this function.

**This is the fastest machine available rather than the slowest, so the number is a floor**, and
that is said plainly rather than dressed up: there is one machine here. A low-end laptop four
times slower still lands near a second, which is a sign-in rather than a wait, and what the
parameter is really buying is the 256 MiB an attacker needs per parallel guess rather than the
time. If a machine somebody actually uses measures somewhere that reads as a wait, that is the
moment to reopen the trade, and it is the orchestrator's to reopen: lowering `m` is the change
that weakens the only defence this design has, while lowering `t` costs proportionally less.

**Constraints.**

- **This module knows nothing about rows, Turso, or the organization.** A module that answered both
  "can this password open this" and "is this row telling the truth" would let a reviewer check one
  and believe they had checked both. The chain is ticket 07 and stays separate.
- **Test-first, and the tests are the deliverable as much as the code is.** The spec's second risk
  is that this is wrong in a way that reviews well, and it shows up as nothing at all until
  somebody competent looks.
- **No key crosses to TypeScript** ([[rules/credentials]], *Client boundary*).

**Notes.** Nothing gates this. It is one of three tickets that can start immediately, and it is deliberately
independent of the consent question so the cryptographic work is not waiting on a browser.

A written threat model belongs with this ticket rather than after it. The spec's second risk names
it as the mitigation and the plan agrees; a threat model produced once the code exists is a
description of the code.

### 07 · feat(organization): authority is signed along a chain

**Constraints.**

- **Verification has one implementation and every reader goes through it.** A second verifier
  written for convenience at a call site is how the revoked-certificate case gets forgotten.
- **This module knows nothing about passwords.** The vault is ticket 06 and stays separate, for the
  reason that ticket records.
- **What this cannot stop is deletion.** A member who can write the organization database can
  destroy rows they cannot forge, and nothing available prevents that. It is recorded under
  *Operational considerations* in the plan and answered by Turso's point-in-time restore, which
  belongs to the customer's account. Do not invent an append-only log here.

**Notes.** Gated on ticket 06 for the shared files rather than for the cryptography: both add dependencies to
`apps/desktop/tauri/Cargo.toml` and both land under a new `organization/` module tree, and two
agents writing those concurrently collide. There is no algorithmic dependency between them.

### 08 · feat(organization): the organization database is a replica

**Constraints.**

- **[[references/turso]], *Never run*.** The live half creates and removes its own database and
  touches nothing else.
- **[[rules/credentials]], *Client boundary*.** The credential that opens this replica stays in
  Rust, as the workspace credential already does.
- **Nothing here decides who may sign in.** That is ticket 10. This ticket stands the database up
  and proves it replicates.

**Notes.** The three edges are real and none is convenience: the schema's sealed columns are shaped by ticket
06, its signature columns by ticket 07, and standing a replica up at all needs a database, which is
ticket 05.

`session` having no successor is worth saying out loud in review. It is the table whose absence is
requirement 18, and somebody porting the schema faithfully will re-add it.

### 09 · feat(organization): a first run creates an organization and types nothing

**Constraints.**

- **[[rules/credentials]], *Client boundary*.** The web layer drives the walk and observes
  outcomes. The consent, the token, the organization key, and the password all stay in Rust.
- **Requirement 22 is not a question put to the human.** The application selects, and where it
  selects the weaker option it says what that costs. A picker asking somebody to choose an
  organization slug fails criterion 3.
- **Turso account creation is out of scope.** A person without an account makes one on Turso's own
  screen. Do not wrap, mirror, or explain it beyond a sentence.

**Notes.** This is the first ticket a human can see anything from, and it is the first that costs a live
account something. Ask before running it end to end.

If ticket 04 found the consent refused, this ticket's walk gains a token paste and loses criterion
3, and everything else about it is unchanged. That substitution is the fallback the spec's first
risk describes.

### 10 · feat(organization): a password unlocks a vault, offline, in any organization

**Constraints.**

- **No password, key, or credential crosses to TypeScript** ([[rules/credentials]], *Client
  boundary*). The web layer sends a password to a Rust command and receives an outcome.
- **A wrong password produces no distinguishable failure beyond "that did not open".** Do not add a
  message that tells an attacker which half was wrong.
- **The local list is not authority.** What a member may do comes from their verified row and the
  grants their vault opens, never from what the machine remembers about them.

**Notes.** This is where the effort stops being infrastructure. Everything before it is provable in a test;
from here a person can use it.

The `session` table has no successor and this ticket is where that becomes visible. There is no
refresh window, no absolute expiry, and nothing to renew: the vault is open or it is not.

**Two readings taken while building, 2026-09-11.** The outcome says a member types an email and a
password; the card asks for the password alone. This machine already knows which member it is in
each organization it joined, and an email typed here would be compared against that local record,
which is the check requirement 9 forbids being trusted; the organization is chosen and the password
is what opens it. And the state a member is admitted to with no workspace is `no-workspace`, a
surface of its own over every address with nothing to press: creating a workspace is ticket 14's,
and a screen offering it before it existed would be a promise.

### 11 · feat(organization): an administrator invites a member

**Constraints.**

- **We register with no mail service.** Requirement 7 is explicit and the constraint is in the
  spec: adding one would be registering with a service on the customer's behalf.
- **[[rules/credentials]], *Client boundary*.** The generated password is shown to the
  administrator once, from a Rust command, and the sealed payload never crosses.
- **An invitation is signed** by the administrator who created it, under ticket 07's chain. An
  unsigned invitation row is one any member could have written.

**Notes.** Gated on ticket 10 because an administrator has to be signed in to invite anybody, and the owner
created in ticket 09 is the first one.

Ticket 12 is what makes an invitation usable. They are split because inviting and joining fail in
different places and are worth reviewing apart.

### 12 · feat(organization): a member joins by opening a link

**Constraints.**

- **[[rules/credentials]], *Client boundary*.** The link's contents are parsed in Rust. The web
  layer receives the organization's name and whether the invitation is still good.
- **A read-only credential in the link is deliberate and bounded.** The spec's third assumption is
  that read-only is enough for a member to reach the organization database before their vault is
  open. If it turns out a joining member must write first, requirement 15's protection is harder
  and that is a finding worth raising rather than working around quietly.
- **The invitation's signature is verified before it is consumed.** An unsigned or badly signed
  invitation is refused.

**Notes.** Requirement 6 is nearly this ticket seen from the owner's side, and ticket 18 is what proves it. A
join implementation that only works for a member and not for an owner returning on a new machine
will be found there rather than here.

### 13 · feat(organization): a member changes their password and an administrator resets one

**Constraints.**

- **No escrow, no organization-wide unlocking key, no exceptions.** The spec's constraint says a
  design that introduces one is a different effort with a different threat model, and that it must
  not arrive as a convenience during implementation. The test above is what enforces it.
- **[[rules/credentials]], *Client boundary*.** Old and new passwords go to a Rust command. Nothing
  comes back but an outcome and the unreachable list.
- **A reset is signed** by the administrator performing it, under ticket 07's chain.

**Notes.** The limit is worth stating to the human in review, because it will read as a bug the first time it
bites: a member locked out of a workspace that no present administrator belongs to waits for one
who does. That is the price of there being no master key, and the spec accepted it deliberately.

The risk about generated passwords is answered here. The spec's fourth risk is that an
administrator replaces a generated password with something they can say over the phone; permitting
a chosen password with a floor is the answer it settled on, because a password nobody can remember
is written on a note beside the machine.

### 14 · feat(organization): an owner creates a workspace and grants it

**Constraints.**

- **[[references/turso]], *Never run*.** The live half creates and removes only what it created. Do
  not touch `control-plane` or `control-plane-live-test`. Ask before running it.
- **[[rules/credentials]], *Client boundary*.** A workspace credential is unsealed in Rust, spent
  in Rust, and never returned to TypeScript.
- **The workspace's data model is untouched.** Contracts, payments, tenants, units and every
  derived status are out of scope by the spec's own exclusion. This changes where a workspace lives
  and who may open it, and nothing about what is in it.

**Notes.** Gated on ticket 10 rather than on the dashboard, because creating a workspace is the owner's and
the owner is signed in as soon as ticket 10 lands. It can therefore proceed in parallel with
tickets 11 to 13.

Three tickets depend on this one and each takes a different piece of it: 15 takes the credential and
its renewal, 16 takes the schema version, and 17 takes what happens when the account refuses.

**Recorded while building, 2026-09-11.** A full-access grant is the granter's own credential
re-sealed, so an administrator grants what they can reach themselves; a read-only grant is minted,
which is the owner's, because minting needs the platform authority. Opening a workspace at startup
is `workspace_open` followed by the existing bootstrap: the command records the workspace as this
machine's current one and holds the unsealed credential, and `open_database` takes that in place of
the control-plane mint. The rest of the control-plane path stands untouched until ticket 19.

### 15 · feat(organization): removal has two speeds

**Constraints.**

- **[[references/turso]], *Never run*, and rotation is named in it.** Do not rotate or revoke
  anything belonging to the human's own account outside a database this run created. Ask before the
  live half.
- **Do not promise more than the architecture can keep.** Removal ends future synchronisation. It
  does not reach into a machine that is already holding data, and the interface must not imply that
  it does.
- **The recovery after a lock-out is automatic, not a support call.** A remaining member's
  application reaches the organization database, finds a re-sealed grant, and resumes. If that
  needs a human step, say so plainly rather than shipping it quietly.

**Notes.** The spec settled this on 2026-08-30 after rejecting both simpler answers. Rotating always was
rejected because an ordinary departure would break every colleague's sync, including anybody
offline at the time. Never rotating was rejected because it leaves no answer at all for the
departure that is not ordinary.

### 16 · feat(organization): a migration reaches a workspace under a lease

**Constraints.**

- **Any member may hold the lease.** The alternatives were rejected in the plan: owner-only makes
  every member wait for the owner to launch the application, and on a small team that is days of
  everybody blocked. Do not quietly narrow it to the owner because that is easier to reason about.
- **A migration is not applied to a workspace nobody is opening.** The trigger is a client noticing
  on open, not a background sweep across every workspace in the organization.
- **[[references/turso]], *Never run*.** A live exercise of this creates and removes its own
  database.

**Notes.** Requirement 24's refusal is the half that protects data and it is cheap; the lease is the half that
is interesting and can race. Reviewing them together is fine, but if the lease turns out to need
more than one context, the refusal is the part that can be split off and landed first, because it
is what stops an older build reading a newer schema and that is the actual harm.

### 17 · feat(organization): a refusal from the account is explained as the account's

**Constraints.**

- **Requirement 18 does not bend for this.** The local replica serves everything regardless. An
  implementation that blocks writes while the account is refused has inverted the requirement.
- **Account detail is the owner's.** Requirement 25 says so, and a staff member seeing a customer's
  billing state is a leak even though it is their own employer's.
- **We do not fix the account.** There is no billing surface, no upgrade button, and no link that
  spends money. The customer's account is the customer's.

**Notes.** The spec's last risk sits behind this requirement and has no technical answer: every customer now
operates a Turso account, and every failure it can have arrives as a failure of this application
from where they are sitting. This ticket is the surface. The support burden is not something a
ticket closes.

Independent of tickets 15 and 16 and can be built alongside either.

### 18 · test(organization): a second machine restores the organization

**Constraints.**

- **[[references/turso]], *Never run*.** This creates and removes its own database and touches
  nothing belonging to anything else. Ask before running it.
- **Two machines, or a faithful stand-in for two.** If a single-process test is what is achievable,
  say what it does not cover rather than claiming the criterion. Two separate application data
  directories and two separate keyring entries is the minimum honest version.
- **The first machine must actually be offline**, not merely idle.

**Notes.** This is the ticket that proves the whole design does what the spec's second face of the problem
demanded: nobody, including us, is a dependency the organization did not agree to.

It is gated on ticket 12 rather than on everything, because join is the mechanism it exercises.
Workspaces existing makes the test stronger, so running it after ticket 14 is better even though
nothing forces it.

### 19 · chore(desktop): the control plane and Google sign-in are retired

**Constraints.**

- **[[references/turso]], *Never run*: do not delete `control-plane` or `control-plane-live-test`.**
  Retiring the application does not touch the databases. They are the human's and the spec puts the
  author's own hosted workspace out of scope by name.
- **Nothing is deleted while it is still the only thing that works.** Every ticket above must be
  resolved. If any of them parked, this one waits rather than proceeding around it, because the
  spec's fifth risk is exactly this: if the effort lands half-built it lands unusable.
- **A changeset rides with this commit**, as it does with every change here.

**Notes.** The five edges are not conservatism. Deleting the only working account system is the one act in
this effort that cannot be half-done, and each of those tickets is a piece of what replaces it.

Google Drive sync went at #554; sign-in is what survived that retirement, and this is the second
and last one.

### 20 · fix(sync): the consent carries its resource and can be given up

**Constraints.**

- **No live consent is required to build this.** The transport tests drive a scripted loopback
  server at the paths Turso publishes, which is what [[rules/credentials]] endorses under
  *Transport testing*, and it is how ticket 03 tested the same module.
- **[[references/turso]], *Never run*.** Nothing here creates, mints or deletes.
- The disconnect does not call Turso. There is no revocation endpoint in the authorization server
  metadata, so the honest surface is local forgetting plus a pointer.

**Notes.**

**The organizations listing was removed here**, which no criterion names and this ticket's outcome
requires. The consent's redemption called `GET /v1/organizations` and treated the answer as part of
redeeming, and that endpoint answers 403 to a group-scoped token, so a consent carrying `resource`
would still have ended `failed`. The amended requirement 22 no longer needs the listing and the
amended plan's *Interfaces* no longer return it. Discovering what replaces it is ticket 21 and was
deliberately not started here.

**This repairs a defect ticket 03 landed with**, found by ticket 04 on 2026-08-30. It is a separate
ticket rather than an amendment because ticket 03 is already a commit on the effort branch.

The disconnect rides here rather than in a later interface ticket because requirement 5 gained it
for one reason: the token has no expiry, measured as `{"exp":-1}`. The code that holds the token
and the code that gives it up belong in one diff.

### 21 · feat(sync): the organization slug is discovered once

**Constraints.**

- **[[references/turso]], *Never run*.** `list_databases` reads. Nothing here creates, mints or
  deletes, and the first-database path belongs to ticket 05 rather than to this module.
- **The reply carries the customer's database names.** They are not logged, not surfaced, and not
  carried anywhere but into the slug this returns.
- **MCP is touched here and nowhere else.** A second caller means the boundary moved, and moving it
  is a plan question rather than an implementation one.

**Notes.**

`turso-cloud-mcp` reported `v0.1.0` and protocol `2025-06-18` on 2026-08-30. Turso documents the
tool set for agents rather than for clients, which is the risk the plan records and the reason this
is a setup-time lookup rather than anything on the provisioning path.

`list_databases` also returns `organization_id`, a UUID that is **not** the numeric `org_id` in the
token's claims. Neither is the slug and neither works in a Platform API path; only the hostname
answers. That was measured rather than assumed.

### 22 · docs(aep): the live remote rule catches up with the amended plan

**Constraints.**

- **This ticket writes no test and changes no code.** It is the decision the rule requires to exist
  before a test does, and a ticket that also wrote the test would be the thing that section forbids.
- **Do not renumber or reword the properties admitted before this effort.** Two of the three predate
  it and are somebody else's record.

**Notes.** Raised during the re-plan on 2026-08-30. The run log for this effort already carried a related
observation: the plan's testing section said six live tests and named four. That count moves again
here, which is why the heading sentence is a criterion rather than an incidental edit.

### 23 · fix(organization): authority survives a reset and ends at a removal

**Background.** An administrator's signing key and the owner's organization key are derived from the vault secret
(`vault::MemberSecretKey::derive_seed`). A reset draws a fresh secret, so the derived key changes,
and `invite::reissue_invitation` -> `issue` writes a new certificate under the same `cert-{member_id}`
id (`store::write_certificate` is INSERT-OR-REPLACE). Every row that administrator previously signed
still names `cert-{member_id}` and was signed by the old key, so `authority::verify` now fails them,
and `store::members`/`grants`/`invitations` refuse the whole read on the first bad row. Result: after
`member_reset` of an administrator, no member, **including the owner**, can sign in.

Removal (`removal::remove_member`) re-signs the member row as `removed` and deletes their grants, but
never revokes a removed administrator's certificate (`Certificate::revoked` has no shipping caller)
and never rotates the organization database credential (deliberately, for restore). Authority
payloads carry no nonce or issue time, so a removed member who still holds the organization
credential can write their old, validly-signed grant rows back, and `workspace::renew_credentials`
(no role filter) re-seals a fresh credential to them at the owner's next renewal. A removed
administrator, whose certificate is not revoked, can author new verified rows outright.

**Constraints.**

- **No escrow key is introduced.** The re-signing is done by an administrator who already holds
  authority over the rows, using their own key; nothing seals one member's signing key to another,
  which requirement 13's *Constraints* forbid.
- **The organization credential is not rotated on an ordinary removal**, because restore and every
  offline member depend on it (requirement 14). Replay is answered by revocation and the renewal
  filter, not by cutting everyone off.
- A changeset is not written: this corrects code added in this same unlanded effort, which ships as
  one minor a user has not seen yet.

**Notes.** This is the crypto-critical cluster. Build it test-first, and keep the re-signing routine in one
place (`organization/authority.rs` or `organization/store.rs`) so reset, removal and revocation
share it.

### 24 · fix(organization): credentials renew before they lapse, and never for a removed member

**Background.** Every grant is minted at four weeks (`workspace::WORKSPACE_CREDENTIAL_LIFETIME`, `setup`'s
organization credential). `organization_renew_credentials` exists and reaches
`workspace::renew_credentials`, but nothing calls it except a lock-out and the tests. So on the
ordinary path every credential lapses at four weeks and the organization stops replicating, with no
interface to recover it but a removal. `renew_credentials` also iterates grants with no role filter,
so it re-seals to a removed member whose grant row was replayed (see ticket 23).

**Constraints.**

- A changeset is not written, for the reason ticket 23 gives.

**Notes.** The trigger is the design-consistent answer to "no server renews anything": the owner's machine is
the only one that can, so it does, opportunistically, when it is running. An organization whose
owner never launches the application still lapses, which is inherent and belongs in
`[[contexts/desktop/organization]]` as a stated limit rather than a hidden one.

### 25 · fix(desktop): a credential refusal is shown rather than read as synced

**Background.**

`ReplicationRefusal::Credential` crosses to TypeScript on `RemoteSyncState` and no code reads it;
`syncStatusOf` returns `synced` while nothing replicates. Requirement 11 says the refusal comes from
Turso; today it does and reaches nobody.

**Constraints.**

- A changeset is not written, for the reason ticket 23 gives.

### 26 · fix(organization): the schema guard reads a pulled row, and the loopback closes cleanly

**Constraints.**

- A changeset is not written, for the reason ticket 23 gives.

### 27 · fix(organization): the organization's own link can be read again

**Background.** The organization's own link is rendered once at `setup-walk.svelte` and never again; there is no
command to re-read it. Requirement 6's restore depends on holding that link, so a link shown once and
never recoverable is a way to lose the organization.

**Constraints.**

- The link carries a read-only credential (requirement 8); showing it again is the same exposure as
  showing it once, to the owner who already holds it. It is not shown to a member.
- A changeset is not written, for the reason ticket 23 gives.

### 28 · fix(organization): removal durably ends access, against a replayed row

**Background.** Ordinary removal re-signs the member row as `removed` and deletes the grant, and
`renew_credentials` skips members whose row reads `removed` (ticket 24). But `MemberAuthority` signs
only `{public_key, role, permissions}` with no id, nonce, or monotonic field, and the organization
database credential is deliberately not rotated on an ordinary removal (requirement 14 keeps offline
members and restore working). So a removed member with a modified client can `INSERT OR REPLACE`
their own old, still-validly-signed `role=member` row, flipping `removed` back; the signature
verifies because it covers exactly the replayed bytes and the signing certificate is still live.
The owner's next renewal (ticket 24's `organization_renew_due`) then re-seals them a fresh
credential. Requirement 16 does not cover this, because it forbids a member altering *another*
member's row; this is a member replaying *their own* historical row.

Requirement 14 promises no new credential reaches a removed member, and this defeats it. The plan's
existing answer to row corruption, Turso point-in-time restore, does not restore this promise: the
replay leaves the database internally consistent.

**The design question this carries.** There is no obviously-correct fix inside the current model, which is why this is a ticket with a
plan decision in front of it rather than a straightforward build. The candidates, each with a cost:

- **A monotonic version on every signed authority row, rejected when it goes backwards.** Closes
  replay, but a fresh machine and a restored machine have no local high-water mark to judge
  "backwards" against, so where the mark lives and how it survives a restore is the hard part.
- **Rotate the organization-database credential on every removal.** Simple and total, but it breaks
  requirement 18's offline members and the restore path the effort deliberately protects by not
  rotating it. Rejected once already in spirit; revisit only with that cost named.
- **Accept it as a documented limitation** with lock-out and point-in-time restore as the
  recovery. This is the option the run did not take; if the plan lands here, requirement 14 is
  amended to say what removal actually guarantees.

**This likely warrants a plan revision** ([[skills/plan]]) rather than being built straight from
this ticket, because it changes the authority model or a requirement. Whoever picks it up decides
that first.

**Decision (2026-09-12).** The human took the third option: **accept it as a documented limitation.** A monotonic version was
rejected again because no fresh or restored machine holds a high-water mark to judge a replay
against, and rotate-on-removal was rejected again because it is the offline breakage requirement 14
settled against on 2026-08-30. Requirement 14 in `spec.md` is amended to state what the ordinary
path guarantees, that a determined replay defeats it, and that "remove and lock out now" is the
answer to a hostile departure; a test pins the replay as behaviour. The authority model does not
change, so requirements 18 and 6 are untouched.

**Constraints.**

- **No escrow key, and no rotation that breaks an offline member without that cost being named and
  accepted in the spec.** The effort's constraints on the credential model still hold.
- A changeset rides with the change if it reaches a user.

**Notes.** Surfaced by the second correctness review on 2026-09-12; the human chose to schedule it rather than
accept it, which is why requirement 14 is not amended and the effort's pull request is left not
ready with this open.
