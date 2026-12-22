---
status: implemented
title: A workspace follows its user
---

# Outcome

A workspace follows its user: they sign in once and find it on whichever client they opened.
Every workspace is a database of its own — of record in Turso, replicated locally — and the
application stays fully usable with no network.

**One record of truth, and it is remote.** *Directed by the human 2026-08-19, reversing the
two-mode shape settled 2026-08-18.* There is no local-of-record workspace and no mode to
choose. Signing up with Google creates the account and its one personal workspace together, and
that workspace is a Turso database from the moment it exists. The replica on the machine serves
every read and takes every write, and it is not the record.

**What the reversal costs, said here rather than discovered in the requirements.** An account is
now required to use the application at all, and a first run needs a network, because signing up
is what brings the workspace into being. Offline-first survives everywhere except that one
moment — which is the trade, and it is accepted knowingly.

**What it buys** is the whole of the two-mode tax: no conversion, no adoption path, no rule that
has to be true twice, no discriminator with two live values to answer for, and no second
persistence story to test.

When this lands, a second client kind could be added, and organization workspaces with several
members and per-workspace permissions could be added, without reopening any decision made here.
**Neither is built.**

## Scope

*Rewritten 2026-08-19 for one record of truth. The 2026-08-18 note below is kept because its
lesson applied again: a section that survives a premise change untouched is usually the one
nobody re-read.*

- **One record of truth, and it is Turso.** Every workspace is a Turso database with a local
  replica. This is the decision that shapes every other item in this list, and it replaces *Two
  records of truth, both first-class* — which shaped the same list until 2026-08-19 and required
  each item to answer twice.

  *What the struck bullet said, kept so the reversal is legible: "A workspace is local-of-record
  or hosted-of-record, and the application supports both for as long as both exist. Each one
  below answers for two modes, not one."*
- ~~**The adoption path** — how a user converts a local workspace to a hosted one.~~ **Struck
  2026-08-19. There is nothing to convert.** Decision 12 answered it, and its answer is retained
  for a different reason: its row-by-row copier is the only safe way to put existing rows into a
  workspace database, because the sync engine rejects or truncates a file handed to it.

  *The 2026-08-18 note on this bullet is what caught the previous premise change late, and it is
  restated because it earned it: that respecify edited Problem, Goal, Requirements, Acceptance
  Criteria, Constraints, Assumptions, Risks, Architecture, Migration and Decisions, and left
  Scope alone.*
- **Identity, and it starts from Google.** A user record, how long a session lasts, and what the
  request context carries as a result. **How they authenticate is directed as of 2026-08-17:
  sign in with Google**, reusing the OAuth 2 + PKCE flow, refresh handling and account shape that
  already exist in Rust. Decision 03 works out what that means for the user record and the
  control plane; it does not reopen the choice of provider.

  *One clause of this bullet is struck 2026-08-19: "including what it carries when there is no
  user because the workspace is local." There is no such case. Identity is present on every
  request, which is a simplification decision 03 and the built `Context` should both be re-read
  against.*
- **The control plane, and it is built here.** Accounts, workspaces and the association between
  them: one always-online multi-tenant database behind **an API this repository designs**, which
  also creates each workspace database and mints the token a client syncs with. *Directed by the
  human 2026-08-18.* Designed here, deployed elsewhere — see *Out of Scope*.
- **Where the data path runs, and where it does not.** Clients sync **directly** with their
  workspace database; the API is in the credential path continuously and in the data path never.
  It is the property three requirements rest on, and *Architecture* has the reasoning.
- **Domain logic stays on the client.** *Stated 2026-08-19, because one record of truth invites
  the opposite reading.* Moving the database to Turso moves where rows live, not where rules run:
  routers, reconciliation and every derived status keep running locally against the replica. The
  control plane holds accounts and workspace association and knows nothing of contracts.
- **Workspace persistence, and the engine moves layers.** A Turso database of record with a local
  replica, reached through the transport seam that already exists — `createDatabase(single,
  batch)` at `src/lib/platform/database/client.ts:47` takes two function types, and a workspace is
  a caller at that seam. **The sync engine runs in Rust behind the existing `db_execute_*`
  commands** *(directed by the human 2026-08-19)*, not in the web layer: the npm client is a
  native NAPI addon and the frontend is `adapter-static` inside a WebView2 with no Node.
  Decisions 10 and 11 carry it.
- **What a workspace replicates, and `history` is the question that forces it**
  *(added 2026-08-18)*. #532 landed a durable `history` table, so the workspace holds a record of
  what was done to it as well as the records themselves. **It replicates** — a user who opens
  their workspace on a second machine and finds no account of what they did on the first has been
  handed half a workspace, and requirement 4 says the workspace follows them.

  **The consequence is not free and belongs here rather than in a footnote.** History is the
  first table in this schema whose rows are only ever inserted and never updated, which is the
  worst shape under last-push-wins: two devices' histories do not merge into one longer history,
  one replaces the other, and what is lost is the very record that would have said so. It is the
  same finding as *Risks*' identity collision seen from the other side, and decision 11's
  question 2b covers both.
- ~~**The workspace discriminator.**~~ **Struck 2026-08-19.** `provider` was `local |
  googleDrive` and was to gain a third value. With one record of truth there is nothing to
  discriminate: what remains is retiring the enum and the nine sites that branch on it, which is
  deletion rather than a new value. *Components* carries the count.
- **Migrations against a workspace database.** Who applies them, and what a client older than the
  schema it meets does about it. Decision 06 answers both, and its *"a local workspace's
  migrations stay Rust's"* clause is now moot — see requirement 11.
- **Google Drive sync's fate.** **Decided 2026-08-18: it retires in favour of Turso sync**,
  directed by the human. *Simplified 2026-08-19:* the clause that made this expensive was "and
  whatever it becomes still serves local workspaces." There are no local workspaces, so
  retirement is now unqualified deletion of the Rust sync surface and its user surfaces, with no
  replacement owed. What #536's whole-workspace export and import remains is a user-facing
  exchange format, which is what it always was.
- **The rules resting on "there is no server."** Which survive the premise change and which are
  superseded with their reasoning written afresh, and the first Boundary of
  [[contexts/repository]] with them. *Amended 2026-08-19: "scoped to local workspaces" is no
  longer one of the three available answers, which makes this stricter rather than easier — a
  rule that was going to be narrowed now has to be superseded or defended.*
- **The backup surface retires.** *Added 2026-08-19, directed by the human: "there are no longer
  a backup; backup is turso in the cloude."* Turso holds the record and carries its own
  point-in-time restore, so the application stops keeping snapshot files. This is deletion —
  `tauri/src/backup/` is 1,899 lines across four modules, with a manifest, a protected-snapshot
  concept the updater uses, `startup-recovery.svelte`, the settings surface and i18n strings in
  both `ar` and `en`. Requirement 17 states what has to be true before it goes.

## Requirements

1. **An update never asks for a re-login, a manual step, or anything else of the user in order to
   reopen the workspace they already had.** After a new version arrives through the updater, the
   application opens the same workspace, with the same data, and needs nothing from the user.

   *Rewritten twice. It read "An existing local workspace survives the update untouched" and
   existed to protect an installed base that turns out to be empty; it was rewritten 2026-08-18 to
   promise no account and no network. **2026-08-19 removes "an account" and "a network" from the
   promise**, because one record of truth makes both preconditions of running the application at
   all rather than costs the updater imposes. What survives is the part that is still the
   updater's to keep: a version change must not invalidate a session, and must not put a user who
   was working behind a login page.*
2. **An installation holds exactly one workspace, and it is a Turso database with a local
   replica.** There is no second workspace, no switcher, and no mode. Converting is not something
   a user can do, because there is nothing to convert from.

   *Rewritten 2026-08-19. It read: "An installation holds exactly one workspace, and that
   workspace has a mode. It is local-of-record or hosted-of-record, both are first-class, and a
   user may keep it local indefinitely without an account."*
3. **An account is required, and authenticating establishes who the acting user is.** Signing up
   with Google creates the account and its one personal workspace in the same act; the
   application has no usable state before that and does not pretend to.

   *Rewritten 2026-08-19. It read: "An account is required for a hosted workspace and for nothing
   else — a local-only user never creates one, and the application knows of no user at all in
   that case." That population no longer exists.*
4. A user's workspace is reachable from any device that user signs in on, with no file copied and
   no per-device link step.
5. A workspace is one database, of record in Turso, with a local replica that serves reads.
6. **An account owns exactly one workspace, and it is created for them at sign-up.** *Rewritten
   2026-08-19; it read "A user may convert a local workspace to a hosted one, deliberately, losing
   nothing."* Several workspaces per account, workspaces with several members, and per-workspace
   permissions are the organization work named in requirement 14, and are not built here.
7. **After the first sign-in, the application remains fully usable with no network — reads and
   writes — for as long as the session's refresh window is open.** **This is hard, and confirmed
   as hard on 2026-08-17.** A workspace that cannot record a payment without signal does not
   satisfy this effort, and shipping one is not an available outcome. The consequence is written
   into decision 11: if the chosen client cannot deliver offline writes, **this architecture does
   not ship** and the effort stops rather than degrading.

   *Amended 2026-08-19 at both ends. The phrase "in both modes" is gone. So is the unbounded
   reading of "with no network": requirement 15 closes the window at three days, and past it the
   application locks behind a login page — so this is now explicitly scoped to the open window
   rather than to all time, and requirement 15 is where that boundary is argued.*
8. Divergence between two devices on one workspace resolves without silent, unreportable loss.
9. The database client type does not fork. A workspace's transport is a caller at the existing
   seam, not a second persistence layer.
10. The request context carries identity on every request, and every procedure needing the acting
    user takes it from there rather than from an argument a caller supplies.

    *Rewritten 2026-08-19. It read: "carries identity when the workspace is hosted … A local
    workspace's requests carry none, and no procedure breaks for want of one." **This is a
    simplification with a built consequence**: #547 shipped `identity` as an optional member
    precisely because the local case had to be absent. Whether it becomes required is a real
    change to `Context` and to `context.test.ts`, and it is named here rather than assumed.*
11. **A workspace's schema has one named owner who applies migrations, and a client meeting a
    schema it does not understand refuses in a way the user can act on.**

    *Amended 2026-08-19; the sentence "A local workspace's migrations stay Rust's, as they are
    today" is struck.* **Rust applies no migrations at all** — directed by the human 2026-08-19.
    The control plane owns the workspace schema and applies it at the token mint (decision 06);
    the replica receives that schema as replicated pages. `tauri/migrations/` survives only as the
    input `build.rs` counts to produce `WORKSPACE_SCHEMA_VERSION`, which is what the client sends
    to the mint.
12. **Google Drive's fate is decided and executed** — the surface is not left running with no
    stated purpose.

    **Decided 2026-08-18: it retires, in favour of Turso sync** *(decision 07, directed by the
    human)*. *Simplified 2026-08-19: the clause "and whatever it becomes still serves local
    workspaces" is struck with the mode it served.* Retirement is now unqualified — the Rust sync
    surface and its user surfaces are deleted, and nothing is owed in their place.
13. Every rule and boundary resting on "there is no server" is restated as still true, or
    superseded with its reasoning written afresh. *Amended 2026-08-19: "scoped explicitly to local
    workspaces" was the third available answer and is withdrawn.*
14. Organization workspaces — several members on one workspace, and permissions per workspace —
    are not built, and nothing built here forecloses them. *Confirmed by the human 2026-08-19 as
    the next body of work rather than as a hypothetical.*
15. **A session has two windows, and the client believes the earlier.** *Directed by the human
    2026-08-19, replacing the single sliding window directed 2026-08-18.*

    - **Three days is the refresh window.** A signed-in client works offline for three days;
      reaching the API at any point inside the window refreshes the credential and the window
      restarts from there. Past three days with no contact the application **locks behind the
      login page until a network is available** — and when one is, the refresh happens without the
      user typing anything, provided the second window is still open.
    - **One month is the absolute lifetime.** It is set when the user signs in, it is **never
      moved by a refresh**, and past it a real Google re-login is required however faithfully the
      client has been reaching the API.

    **The second window does not exist yet.** `apps/control-plane/src/session/session.ts`
    implements the three-day window as purely sliding, with nothing capping the renewals, so a
    user who opens the application daily stays signed in forever. `tauri/src/sync/control.rs`
    already carries two moments and believes the earlier, but they are *session* and *replica
    credential* rather than *refresh* and *absolute*.
16. **A record's identity is assigned so that two replicas cannot produce the same one.**
    *Directed 2026-08-18.*

    **Built and landed 2026-08-18 at `4bc35646`** — `0003_serious_synch.sql` builds an `idmap`,
    rewrites all six tables to `TEXT` UUIDv7 keys, and drops `idmap`. *Amended 2026-08-19:* the
    clause "one scheme covers both modes" is moot with one mode, and the reasoning that made this
    "the largest single piece of work on this effort" is spent — it is done. On a freshly created
    workspace database the migration finds empty tables and simply produces the right schema.

    **Collapsing `0000`–`0003` into one migration is now available and is not required.** It was
    unavailable while acceptance criterion 1 named a release pair that had applied all three; with
    no installed base and no local-of-record workspace, nothing carries integer keys forward. It
    is tidying, it would move `WORKSPACE_SCHEMA_VERSION` from 4 to 1, and it would touch #557's
    tests.
17. **The backup surface is removed, and what depended on it has an answer first.** *Added
    2026-08-19, directed by the human: Turso in the cloud is the backup.* Two things depend on it
    today and neither may be deleted silently: the updater takes a protected snapshot before
    installing, and `startup-recovery.svelte` offers a route back from a workspace that will not
    open. Each is either shown to be unnecessary under a remote record of truth, or replaced.
18. **Declining to renew is invokable on a running control plane, per account.** *Added
    2026-08-19 from a review of #550 (#564). **Accepted 2026-08-19**, after `/refine` reached its
    floor and the human agreed: three deferred decisions became decision 14, and criterion 19 now
    says what plays the client.*

    *Architecture* rests on this and the vendor gives no help: Turso's own revocation is
    bulk-only, rotates every token in its group, and has no published propagation time (decision
    01), which cannot remove one member of one workspace. **Declining to renew is what this
    repository offers instead.** `declineRenewal` exists in
    `apps/control-plane/src/session/session.ts`, is tested, and is reachable from **no route, no
    command and no timer** — so on a deployed control plane there is no way to perform it. **An
    answer nobody can call is not an answer**, and the requirement is that it becomes callable,
    not that it becomes a product.

    **What it buys is bounded, and the bound is already accepted rather than a shortfall.** A
    Turso token already minted is the vendor's to honour for its three days, so declining takes
    effect within one token lifetime — the bound *Architecture* names, and the reason the window
    is three days rather than thirty. A requirement promising immediacy would be promising
    something this shape cannot deliver.

    **Who decides to remove somebody, and through what interface, is not this.** Requirement 14's
    organization work owns that surface.
19. **The control plane's own database does not grow without bound.** *Added 2026-08-19 (#564).
    **Accepted 2026-08-19**, after `/refine`: the accrual driver `asking` writes a row per Google
    token is recorded as an assumption rather than answered, and the documentation half now has a
    criterion.*

    A `session` row is written on every sign-in and on **every request that presents a Google
    access token** — `asking` in `server/server.ts` starts one whenever the credential is not
    already a session. Nothing removes a row. `forgetExpiredSessions` exists, keys on the
    absolute lifetime rather than the refresh window — the only correct key, since a session
    three days past its last reach is still refreshable — and is reachable from a test and from
    nowhere else.

    **An expired row is inert, so this is accrual and not a correctness failure**: `resumeSession`
    does not match one. That is why the requirement is about growth rather than behaviour. A table
    nobody prunes is a bill and an incident nobody has scheduled, on the one database here that is
    single, always online, and has no replica to lose.

    *Found while specifying this, and it is drift rather than a second defect:*
    `apps/control-plane/README.md` says a session is issued by "the two routes that hand one back
    and not by the others, which would otherwise write a row per request". **Both halves are false
    now.** Every route hands a session back — #557's mint returns one too — and none of them
    decline to issue, so a row per request is exactly what happens. `server/server.ts:98` links
    `askingForASession` to explain the behaviour, and **that function was never written**. Nothing
    is broken by it — the rows go to the client rather than being orphaned — but the file that
    says how many are written is wrong, and it is the file somebody would size this against.

    **So the requirement corrects the two documents and does not change what they describe**
    *(settled by the human 2026-08-19 during `/refine`)*. The README says what `asking` does, and
    the dangling link goes. Writing `askingForASession` — a route reached with a Google token
    reusing the account's live session rather than starting another — was put on the table as the
    way to remove the cause instead of sweeping after it, and was declined as scope. That makes
    the correction part of this requirement rather than incidental to it, so **criterion 20 checks
    it**: a requirement whose second half nothing checks is a requirement with a half nobody
    delivers.

# Context

A workspace is a file on one machine, and the application has never asked who is using it.

The database is local SQLite and it is of record. The only way a workspace reaches a second
machine is a Google Drive exchange of whole-file snapshots, resolved when the two sides
disagree by choosing a side ([[rules/credentials]], under *Concurrency*). The request context carries a
database, a clock and a host and nothing else (`src/lib/api/context.ts:36`); the schema has no
user table and no ownership column anywhere.

**The domain has never asked who. The application has.** That distinction was blurred until
2026-08-17, and it matters: `RemoteSyncAccount` already carries an `id`, `email`, `display_name`,
`avatar_url`, `provider_user_id`, `token_expires_at` and `refresh_token_available`, and
`tauri/src/sync/google/auth.rs` implements OAuth 2 with PKCE and refresh behind the credential
boundary [[rules/credentials]], under *Client boundary*, describes. So identity is **not** built from nothing —
there is a working sign-in flow, an account shape, and a place credentials already live safely.
What is genuinely absent is identity reaching the *domain*: the schema and the request context.

So a person who owns rental property and works from more than one machine has no account, no
way to reach their workspace from a machine they have not linked by hand, and a recovery story
that is a file copy. Three costs follow:

- **The application is bound to a device rather than to its user.** Losing the machine is
  losing the workspace unless a link was set up in advance and a sync happened to be current.
- **Every future client kind is unreachable.** A web or mobile client cannot be added without
  first answering who a user is and where the record of truth lives, so the question is not
  deferred by not asking it — it is only made more expensive.
- **Organizations are unreachable for the same reason.** Multiple people on one property
  portfolio needs identity, membership and a shared record of truth, none of which exist.

~~**And this is not a greenfield application.**~~ **Struck 2026-08-18. There is no installed
base.** The human withdrew the assumption it rested on, and the release data corroborates it:
every running install polls `latest.json` on the newest release, and that asset on `v0.13.0`
has been fetched **twice, both times by this session**. Nothing has ever asked this application
for an update. The one release that looks like a population — `v0.10.1`, 39 installer
downloads — spreads them almost evenly across rpm, deb, AppImage, dmg, msi and exe with
exactly one download on every `.sig` file, which is a scraper's shape and not a user base's;
`v0.11.0` and `v0.11.1` have no installer downloads at all between them.

It is struck rather than deleted because it was load-bearing for a full day and shaped
requirement 1, acceptance criterion 1, the first Constraint and two Risks. A reader who finds
those in the history and not the reason they went should be able to see it here.

**So the problem is a greenfield one after all**, and every version prior to this effort's is
to be deleted rather than carried. What this changes is only *arrival*: no data has to survive
this change, so the effort keeps its architecture and loses its migration.

*The ordering clause is struck 2026-08-19.* It read: *"after acceptance criterion 1 has used the
last of them as its subject, not before"*, and it existed because that criterion manufactured a
populated pre-effort workspace to prove the identity migration on. **Criterion 1 no longer names
a release pair** — the identity migration landed at `4bc35646` and, with one record of truth,
runs against an empty database the control plane just created. So the deletion is unblocked and
depends on nothing.

**What did change on 2026-08-19 is the shape of the product**, which every prior amendment to
this section was careful to say it had not: there is no longer a local-of-record workspace. The
diagnosis above is untouched and is in fact sharpened — *the application is bound to a device
rather than to its user* was the first cost listed, and one record of truth is the direct answer
to it.

## Assumptions

- ~~**The chosen client can target a database this application can create.**~~ **Answered, twice,
  and struck 2026-08-19.** Decision 11 pointed `@tursodatabase/sync` at a `libsql://` database
  created through the Platform API and it synced; the Rust crate accepts the same scheme by
  construction — `normalize_base_url` maps `libsql://` and `turso://` to `https://` and has a unit
  test asserting it
  ([[efforts/a-workspace-follows-its-user/evidence/research/turso-sync-in-the-rust-layer]] §5).
- **Per-workspace databases are affordable.** The free tier gives 100 databases and paid tiers are
  unlimited, with no documented per-database size cap. Established by decision 01 against
  published pricing, not against a bill.

  **This assumption got materially heavier on 2026-08-19** and the change is worth naming: it used
  to cover the subset of users who chose a hosted workspace. **Every user now has a database from
  the moment they sign up**, including one who opens the application once and never returns. The
  free tier's hundred is now a ceiling on total accounts, not on hosted ones.
- **The user accepts that the application requires an account.** *Withdrawn 2026-08-17, and
  **restored 2026-08-19** when the human removed local-of-record.* It is the same assumption,
  worded the same way, load-bearing again for the same reason — and its round trip is left visible
  because an assumption that was explicitly retired and then quietly re-adopted is the kind that
  nobody re-examines.

  *What it said when it was withdrawn:* "It does not require one: an account is required for a
  hosted workspace and for nothing else, and local workspaces stay first-class."
- ~~**Real users other than the author run the published releases**, so the installed base is a
  population rather than a machine.~~ **Withdrawn by the human 2026-08-18, and false.**

  **Checked rather than merely withdrawn**, because it had shaped four sections: every running
  install polls `latest.json` on the newest release, and that asset on `v0.13.0` has two fetches,
  both from the session that went looking. Nothing has ever asked this application for an update.
  `v0.10.1`'s 39 installer downloads spread evenly across all six platforms with exactly one
  download per `.sig`, which is a scraper; `v0.11.0` and `v0.11.1` have none.

  **This is the assumption doing its job**: it was recorded as an assumption rather than absorbed
  into a requirement, it named what depended on it, and when it fell the blast radius was already
  written down.
- **Every user has, or will create, a Google account.** Follows from directing sign-in to Google on
  2026-08-17. It is an assumption rather than a fact because nobody has checked it against the
  actual user base, and for a Saudi rents tracker it is plausible without being established.

  *Amended 2026-08-19: the clause "A local workspace is unaffected — it needs no account of any
  kind" is struck. **There is no unaffected population.** A user without a Google account is now a
  user who cannot open the application at all, which turns a plausible assumption into a hard
  gate.*
- ~~**Record identity is assignable independently on two replicas.**~~ **Never written down, and
  false — added and struck in one line, 2026-08-18.** Every primary key was a bare rowid taking the
  next id above the highest in use, so two replicas agree on the id and disagree on the record. It
  is struck rather than omitted because a reader who does not see it here will assume, as this spec
  did, that identity is somebody else's problem. **Closed at `4bc35646`** by
  `0003_serious_synch.sql`.
- **Turso stays the vendor.** No alternative has been evaluated, and this effort does not evaluate
  one.

  **The cost of this assumption being wrong rose sharply on 2026-08-19**, and it is the single
  largest consequence of removing local-of-record that is not written as a requirement. Until then
  a vendor failure degraded the product to its local mode, which was a complete, shipping,
  first-class product. **There is now no mode to fall back to** — a vendor that fails, prices the
  application out, or discontinues the sync product takes every user's workspace with it. The
  *Open Questions* entry on an exit route is where this stops being a shrug.
- **Rust remains present on the desktop client.** Credential handling assumes it
  ([[rules/credentials]], under *Client boundary*), and as of 2026-08-19 **so does the sync engine** — it
  runs in the Rust layer behind the existing `db_execute_*` commands. A browser client would have
  neither, which is why that is an open question rather than an assumption.
- **The Rust crate behaves as the npm binding did.** *Added 2026-08-19.* Every measurement in
  decision 11 — per-column contended loss, 63-byte token rotation, a zero-byte reconcile pass — was
  taken through the NAPI binding at 0.7.2. The Rust crate is the same engine at the same version
  number, so they are expected to carry, **but that is inference and not observation**. Acceptance
  criterion 9's kept test is what converts it.
- **Whoever runs the control plane can reach the machine it runs on.** *Added 2026-08-19
  (#564).* A command a person runs assumes a person with a shell, where the process and its
  database are. It is unverifiable today because nothing is deployed, and it is written down
  rather than absorbed because **it is the whole difference between a command and a route**: the
  second needs no shell and costs an operator credential this repository does not have.
- **One person operates this.** *Added 2026-08-19 (#564).* One author, one caller class, no
  second administrator — so nothing here has to answer who acted. It is an assumption rather than
  a fact because requirement 14's organization work is the thing that ends it.
- **A client presents its session token after the first request, so a sign-in costs about one
  session row.** *Added 2026-08-19 during `/refine` of requirement 19.* `asking` in
  `server/server.ts` calls `startSession` for every request carrying a Google access token, so a
  client that keeps presenting one writes a row per request and pruning cannot catch up. **The
  desktop does not**: `sync/control.rs` sends the Google token once at sign-in and `rws_` on
  every call after it, and it is the only client. So the accrual requirement 19 answers is bounded
  by a client's good behaviour rather than by anything the control plane enforces, and nothing
  refuses a client that behaves otherwise. Writing the `askingForASession` the README already
  describes would have made it a fact instead; it was put to the human and declined as scope.

# Constraints

- **No install may be forced to lose data.** An update reaches a machine through an updater, not
  through a decision its user made about architecture, so a version that requires a manual step
  in order to reopen data the user already had is a data-loss event with a friendly name.

  *Amended twice. It opened "No existing install may break" and justified itself with five
  shipped releases holding real people's rent records; **neither half survived** 2026-08-18 —
  there are no existing installs and no real records on them. It was kept because it is about
  what an updater owes anyone it ever reaches. **2026-08-19 removes "an account" and "a network"
  from the list of things a version may not require**, because one record of truth makes both
  preconditions of running the application at all. What remains is the manual step, and the
  session: an update must not put a working user behind a login page.*

  *What this stopped doing on 2026-08-18 was carrying the local mode. **What it stopped
  protecting on 2026-08-19 is the mode itself** — see the struck Constraint below.*
- ~~**Two modes are a permanent shape, not a transition period.**~~ **Struck 2026-08-19,
  directed by the human. This Constraint has been reversed, not outgrown, and it is written out
  in full because a Constraint that simply vanished would read as an oversight.**

  *What it said:* "Why: it would be cheap to treat local-of-record as a compatibility shim to be
  removed in a later release, and that is a different product than the one chosen here. A
  decision that only works if local is temporary is the wrong decision."

  **It was right about the risk and wrong about which product was wanted.** Local-of-record was
  not treated as a shim and then quietly dropped; it was put to the human on 2026-08-18 at its
  strongest, kept on its own merits, and then removed on 2026-08-19 as a deliberate product
  choice — *"everything is turso; apps have local replica."* The distinction matters because the
  failure this Constraint existed to prevent is the one where nobody ever decides.
- **Offline-first, for as long as the session's refresh window is open.** The application is
  fully usable with no network. *Why: it is a repository Constraint ([[contexts/repository]]),
  and recording a payment is close to the primary action — an operator standing in a building
  with no signal who cannot record one has lost the product.*

  **The trade was offered and refused, 2026-08-17**, and the refusal still governs: offline
  writes are required, and the cheapest, best-documented client configuration available is still
  the one that erodes them. There is no version of this Constraint that gets traded — only one
  that gets met or stops the work.

  **What 2026-08-19 changes is its edges, in two directions, and both are new exposure.** It used
  to be unbounded in time and satisfied by local mode in the worst case. Now it starts *after* a
  first sign-in, which needs a network, and it ends at three days, after which the application
  locks behind a login page. **The Constraint is genuinely weaker than it was**, requirement 15
  is where the boundary is argued, and it is recorded here rather than left to be discovered by
  the first user who travels.
- **One database client type.** *Why: production and test clients are the same
  `SqliteRemoteDatabase<typeof schema>` and run the same row mapping, which is what lets a router
  test exercise the real boundary. A decision that forks the client type is answering the wrong
  question.* Recorded originally as ADR 0001, and **now a live rule again**:
  [[rules/api-layer]], under *One database client type*, restored 2026-08-17.
- **Arabic and English, RTL and LTR, both first-class.** Sign-in, account and error surfaces are
  new surfaces and inherit this.
- **Never `add --overwrite` or `init --reinstall`** on design primitives.
- **Organization workspaces are designed for and not built.** *Why: a decision that makes them
  unreachable is the wrong decision even where it is the simplest one, and this effort is where
  they become reachable or do not.* **Reinforced 2026-08-19**: the human named organizations,
  several members per workspace and per-workspace permissions as the next body of work.
- **The transport seam is where the change lands.** *Why: a workspace database is a caller at a
  seam that already exists; a decision that introduces a new persistence layer instead has
  mistaken the size of the change.* *Amended 2026-08-19: the seam holds, and what moved is which
  side of the Tauri boundary the engine sits on — see decision 10.*
- **Maintenance is invoked, never scheduled here.** *Added 2026-08-19 (#564).* *Why: nothing is
  deployed and deployment is out of scope, so a timer would be a schedule with nowhere to run and
  a second thing to be wrong about.* `pnpm --filter ./apps/control-plane sweep` is the precedent
  this effort already set — a command a person runs on a day they picked — and **a second
  mechanism for the same job is one too many**. What shape the invocation takes is
  [[skills/plan]]'s and is not settled here.
- **An operation that removes rows answers how many it removed.** *Added 2026-08-19 (#564).*
  *Why: both mechanisms already do, and it is not decoration — it is what tells "nobody was signed
  in" from "somebody was and is not now". An operator who cannot tell those apart has run a
  command and learned nothing.*

# Checks

*Rewritten 2026-08-19 for one record of truth. Six criteria existed to check a mode that no
longer exists, and a criterion that checks nothing reads at review exactly like one that passes —
the defect this section has now caught five times. What each struck criterion said is kept beside
its replacement.*

1. **A signed-in installation updated through the real updater reopens the same workspace, with
   the same data, and never shows a login page.** *(requirement 1)* No CI run substitutes for it:
   it needs a real installed build, a real session, and a real update.

   *Rewritten 2026-08-19, and it is much smaller than it was.* It read: *"Install the previous
   release, populate it, and update to the current one through the real updater: the same
   workspace opens, with the same data, and nothing asks for a sign-in"* — and it carried five
   sub-checks on the identity migration, because it was the only thing standing between a
   populated pre-effort workspace and a botched remap.

   **All five are struck, and the reason is that the thing they guarded is gone twice over.**
   `0003_serious_synch.sql` landed at `4bc35646`, and with one record of truth every workspace
   database is created empty by the control plane and has the migration applied to nothing. There
   is no populated pre-effort workspace, there is no local file to carry forward, and a per-concept
   count comparison across an update compares a replica to itself. **What replaces them is
   criterion 6**, which checks the schema the migration actually produces, on the database it
   actually runs against.

   *Kept from the struck version, because it is still true and still owed:* the interruption
   guarantee is a property of how a migration is written, not one it inherits —
   `apply_migration` commits a file's statements and its `__migrations__` row in one transaction,
   so a migration split across two files loses it silently. That constraint now belongs to the
   control plane's runner rather than to Rust's, and requirement 11 is why.

   *And kept as a record of what the 2026-08-18 rehearsal bought:* a `v0.12.0` install populated
   with 5,000 tenants, 10 complexes, 95 units, 1,177 contracts, 1,729 assignments and 709 payments
   was updated in place to `v0.13.0`; migration `0002` applied, every count identical, all five
   references resolving at zero dangling. It verified the updater end to end — the endpoint, the
   version comparison, the artifact choice and the install — and **it did not verify the plugin's
   own check-download-relaunch**, which this criterion still needs and which is cheap to close.
2. **The application opens exactly one workspace, and there is nothing to choose.**
   `RemoteSyncState.workspace` stays singular; a search of the tree finds **no mechanism for
   opening a second workspace** — nothing that selects one, nothing that creates one, no
   per-workspace database path, and **no mode discriminator**, the `provider` enum and every site
   branching on it being gone.

   **Naming what is open is not a mechanism.** A surface may show the workspace this account has
   and mark it as the open one; what it may not do is offer a second, or offer a way to reach
   one. The test is whether activating the thing can change which workspace is open, and while
   an account owns exactly one, nothing can.

   *Rewritten 2026-08-20, on the human's decision, for
   [[efforts/the-shell-says-whose-workspace-this-is]]. It read: "a search of the tree finds no
   workspace list, no switcher". That wording made a rendered list of length one a violation, and
   what this criterion is defending is that there is nothing to switch to rather than that the
   open workspace goes unnamed. The prohibition is on the mechanism, and it is stricter than the
   old words in every direction that matters: creating and per-workspace paths were implied
   before and are named now.*

   *Rewritten 2026-08-19. It read: "The workspace's mode is visible to the user and choosable by
   them — neither mode is reached only by editing configuration." There is no mode to show, and
   the half of it worth keeping — no list, no switcher — is kept above and strengthened.*
3. **There is no route into a usable workspace without signing in.** A clean install presents
   sign-in and nothing else; no surface renders workspace data, and no write is accepted, before
   an account exists.

   *Rewritten 2026-08-19. It read: "Creating a hosted workspace requires an account; creating or
   opening a local one never prompts for sign-in at any point." The second clause described the
   population this effort no longer has, and the criterion now checks the opposite property.*
4. On a clean install, signing in with valid credentials reaches that user's workspace; invalid
   credentials do not, and the refusal says what to do. Signing out and back in on the same
   machine restores the same workspace.
5. A workspace created on machine A is present, with its data, on machine B after signing in as
   the same user — no snapshot exported, no folder linked.
6. **Signing up creates exactly one workspace, and the schema it is created with is the one the
   client expects.** *(requirements 3, 6, 11 — new 2026-08-19, replacing the conversion
   criterion.)* After a first sign-up: one workspace database exists for that account, every table
   the schema declares is present, **every primary and foreign key is `TEXT`**, and no `idmap`
   table survives. The client's `WORKSPACE_SCHEMA_VERSION` equals the version the control plane
   recorded against the workspace.

   *What this replaces:* **"Converting the workspace from local to hosted moves every record, and
   a row-count and spot-value comparison before and after matches. The old local file is left on
   disk as a safety copy, not as a second workspace."** There is nothing to convert. Decision 12's
   copier survives for a different reason — see that decision.
7. With the network disconnected, every list and record surface renders its data from the local
   replica.
8. With the network disconnected, recording a payment succeeds; after both devices reconnect the
   payment is present on the second.
9. Where the chosen client resolves divergence by overwriting, a test demonstrates **exactly what
   a losing writer loses** — per statement, per row, per field, or **per record identity** — and
   that answer is written into this spec rather than discovered later. The test covers **two
   devices creating unrelated records**, not only two editing one — the second is the contended
   case and the first is the guaranteed one.

   **Half of this is answered and the criterion did not say so** *(2026-08-18)*. Decision 11
   measured it live: the contended loss is **per column**, not per statement, row or field, and a
   row deleted under a concurrent edit is taken whole with no error on either side. The
   uncontended case is the identity collision, and requirement 16 closes it. So *"that answer is
   written into this spec"* **is satisfied** — it is in decision 11 and in decision 09's preamble.
   What is **not** satisfied is *"a test demonstrates"*: the demonstration was a prototype, and
   [[rules/module-layout]] had it deleted. **A criterion met by a deleted prototype is not met**,
   so what remains here is a kept test, and the finding it must reproduce is now known in advance
   rather than being what the test discovers.

   *Amended 2026-08-19: the measurements behind "half is answered" were taken through the npm
   NAPI binding. The engine moves to the Rust crate at the same version, so they are expected to
   carry — but the kept test this criterion demands is now a Rust test, and it is the thing that
   turns that expectation into an observation.*
10. `createDatabase` still returns one client type. Production and test transports both satisfy
    it, and a search of the tree finds no second database client type.
11. **Identity is present on every request**, every procedure needing the acting user reads it
    from the context, and `src/lib/api/tests/context.test.ts` covers it.

    *Rewritten 2026-08-19. It read: "…covers a request carrying identity and one carrying none —
    the second being an ordinary local-workspace request rather than an error case." That second
    case is gone, and **the criterion now has teeth it did not have**: #547 shipped `identity` as
    optional precisely to allow the absent case, so satisfying this means changing `Context` and
    the test that was written around the old shape.*
12. **Applying a migration to a workspace database is a documented path that has been exercised
    end to end**, and a client older than the workspace schema shows a message naming the action
    to take and issues no write.

    *Rewritten 2026-08-19.* Its second half read: *"A local workspace's migrations are applied by
    Rust exactly as now, demonstrated by a Rust migration harness, which does not exist yet and is
    part of this work."* **That harness is no longer owed** — requirement 11 moved migration
    ownership entirely to the control plane, so what this criterion checks in the client is the
    opposite: **a search of the tree finds no migration runner on the client's startup path**, and
    `tauri/migrations/` is read only by `build.rs`.

    *The 2026-08-18 correction that produced the harness clause is kept, because its lesson
    outlives its subject:* `database/migrations.rs` and `database/mod.rs` contained no tests at
    all, and this criterion had read since it was written as though its local half were covered by
    something that never existed — the one shape of defect this spec has now caught five times.
13. **Google Drive is gone from the tree, and a workspace reaches a second machine through
    Turso** — demonstrated end to end on two installations.

    *Rewritten 2026-08-19, and it collapses from two demonstrations to one.* The 2026-08-18
    version required two, because the two modes no longer shared a route: an export-and-import
    round trip for a local workspace, and Turso for a hosted one. With one record of truth there
    is one route, and **what it loses is named: per column**, per decision 11's live measurement.

    **What is struck with the mode, and it was the larger number:** *"everything since the last
    export"* — the price a local workspace paid for Drive's retirement. It is no longer paid by
    anybody, which is the one place this reversal makes a user strictly better off.

    #536's whole-workspace export and import stays in the tree as a user-facing exchange format.
    It is not a sync route and this criterion does not accept it as one.

    *Rewritten three times. 2026-08-17: the original ("can still reach its remote by whatever
    route the decision leaves it") passed whatever decision 07 decided, which is not a criterion.
    2026-08-18: the replacement had gone stale within the day — #536 landed a whole-workspace
    export and import, so "data reaches a second machine and comes back" became true of this
    application with Drive deleted and no decision taken at all. **A criterion that a broken
    version passes is the defect this one keeps acquiring**, which is why the route is named and
    the loss is part of what is shown.*
14. Each affected rule file either states that it still holds, or is superseded in place. A search
    for "there is no server" returns only text that is still true when it is read.

    *Amended 2026-08-19: "states the mode it is now scoped to" was the middle option and is
    withdrawn with the mode. This is stricter — a rule that could have been narrowed must now be
    defended or superseded.*
15. Each decision below records, in writing, what adding organization workspaces would cost
    against the choice it made. **The promise that none of them forecloses organizations is
    checked by decision 09 and nowhere else**: that grill produces a written sketch of how an
    organization workspace would be added, re-reads every decision on this map against it, and the
    criterion is met when the sketch exists and names nothing that would have to be unpicked.

    *Amended 2026-08-19: the human confirmed organizations, several members per workspace and
    per-workspace permissions as the next body of work rather than as a hypothetical, which raises
    what this criterion is worth without changing what it asks.*
16. **Both session windows are demonstrated, and the client believes the earlier.**
    *(requirement 15, rewritten 2026-08-19.)* Tested by moving the clock rather than by waiting:

    - **The refresh window.** Sign in, disconnect, advance past three days: the application locks
      behind the login page. Repeat with one successful reach inside the window and it does not.
      **Reconnecting inside the absolute lifetime lifts the lock with no typing** — the refresh is
      silent, and a run that makes the user sign in again fails this criterion.
    - **The absolute lifetime.** Sign in, reach the API every day, advance past one month: a real
      Google re-login is required. A window that slides past a month fails.
    - **No write made during either window is discarded to produce the lock.** An expiry that eats
      unsynced work fails this criterion.

    *What is struck: "A local workspace run through the same test never asks for anything."*
17. **Two clients, each disconnected, each creating records the other has never seen, produce
    records that are all present and all distinct after both sync.** *(requirement 16)* Counted,
    not spot-checked: the number of records afterwards equals the number created. Run for every
    concept the schema carries, `history` included, since it is the table whose rows are only
    inserted. **The pre-migration behaviour is captured as a failing test first** — the collision
    is demonstrated before it is fixed, so the fix is shown to be what closed it.
18. **The backup surface is gone, and nothing that depended on it fails silently.**
    *(requirement 17 — new 2026-08-19.)* A search of the tree finds no `tauri/src/backup/`, no
    backup manifest, and no backup surface in settings or i18n. The updater still protects a user
    mid-update by whatever mechanism replaces the protected snapshot, and that mechanism is named
    and exercised; `startup-recovery.svelte`'s job is either shown to be impossible under a remote
    record of truth or is done by something else. **Deleting either without an answer fails this
    criterion**, which is the whole reason it exists.
19. **Declining renewal for one account is performed against a running control plane, by
    whoever operates it, with no code change and no hand-written `delete`.** *(requirement 18 —
    new 2026-08-19.)* Performed for one named account: that account's sessions end and no other
    account's do; the invocation answers how many ended, so *nobody was signed in* is
    distinguishable from *somebody was and is not now*; a client holding one of those sessions is
    refused at its next reach with `session_expired` and mints no further workspace token.

    **What plays that client is a request carrying the ended session token, against the locally
    running server** *(settled by the human 2026-08-19 during `/refine`)*. It is what a client
    does on the wire and it needs nothing this repository does not already have. The desktop
    application meeting a closed window is criterion 16's subject and is covered there, so
    requiring it here would only make this wait on the two-machine setup #558 needs. **The
    invocation itself reaches the database rather than the server** — it is a command, per
    decision 14, exactly as `sweep.ts` is — so *a running control plane* in requirement 18 means
    one that is in service rather than one whose process the command talks to. Running a control
    plane locally is in scope and deploying one is not, which is the distinction #558 already
    draws.
    **The account is named by an email address, and an address matching more than one account is
    refused rather than acted on** *(settled by the human 2026-08-19, decision 14)*. An invocation
    taking only an internal id, when what an operator has is an email address, is one they will
    get wrong. An invocation acting on every match is the other way to get it wrong: `account.email`
    carries no unique index, deliberately (`database/schema.ts`, on the `account` table), because a
    reassigned address is a different Google subject and a different person. So the refusal names
    the ids it matched, and the operator picks.

    *An invocation demonstrated only by a test fails this criterion*, and that is the whole reason
    it exists: #550's mechanism was tested, and being tested is precisely the state being
    corrected.
20. **Pruning is invokable, and it removes what is dead and nothing else.** *(requirement 19 —
    new 2026-08-19.)* Run **through the invocation** against a database holding all three: a
    session past its absolute lifetime is gone; a session **three days past its last reach but
    inside its month** survives, because requirement 15 promises it is still refreshable and
    removing it would fail criterion 16; a live session survives. The invocation answers how many
    it removed. Tested by moving the clock rather than by waiting.

    *Pruning demonstrated only by a test fails this criterion* — added 2026-08-19 during
    `/refine`, because without it the criterion was met by adding one row to
    `session/tests/session.test.ts`, which already covers two of the three cases and the count.
    Criterion 19 carried this clause from the day it was written and this one did not, and the
    asymmetry was an oversight rather than a decision: `forgetExpiredSessions` being tested is
    precisely the state requirement 19 exists to correct.

    **And `apps/control-plane/README.md` describes the number of session rows that are actually
    written, with no dangling `{@link askingForASession}` left in `server/server.ts`** — added
    2026-08-19 during `/refine`, because requirement 19's second half had no criterion at all and
    an unchecked half of a requirement is one nobody delivers.

# Out of scope

- **The repository restructure.** [[efforts/the-repository-becomes-a-monorepo/spec]] owns it, and
  this effort **depends on it**. That effort is now `accepted` and its layout is known:
  `apps/desktop/` holds the application, the root is private and unversioned. Its plan defers
  extracting the database schema into a package until a second consumer exists, and **names
  decision 03 of this effort as the thing that produces one** — so decision 03 owes an explicit
  answer to whether the control plane's schema is a second consumer of the domain schema or a
  separate description. *(Since satisfied in one direction by #557, which extracted
  `packages/workspace-migrations`.)*
- ~~**Retiring local workspaces, ever. Not deferred — excluded.**~~ **Struck 2026-08-19. This is
  the exclusion the effort reversed, and it is the largest single change in this respecify.**

  *What it said:* "A later effort may revisit it; this one is built on both modes being
  permanent."

  It is not a later effort that revisited it — it is this one, four days after the exclusion was
  written, on the human's direction. **What it costs is written where it lands** rather than
  summarised here: requirements 2, 3, 6, 7 and 11, criteria 2, 3, 6, 12, 13 and 16, the struck
  Constraint above, and decisions 07 and 12.
- ~~**Converting a hosted workspace back to a local one.**~~ **Moot 2026-08-19** — there is no
  local workspace to convert back to. The reasoning that kept it cheap is retained under decision
  12 for the copier, which survives its decision.
- **More than one workspace per installation.** Settled 2026-08-17 against the alternative: no
  workspace list, no switcher, no per-workspace database paths. `RemoteSyncState.workspace` is
  singular and `Database::FILENAME` is the constant `"app.db"`, and this effort leaves both that
  way. The field `RemoteSyncWorkspace.local_database_path` half-anticipates the other answer and
  is **not** an invitation to take it here.

  *Reinforced 2026-08-19 and given a second reason it did not have: the sync engine's replica is
  a file plus six sidecars that only that engine may open, so a second workspace is no longer
  merely a surface this effort declined to build — it is a second live engine, which
  [[efforts/a-workspace-follows-its-user/evidence/research/turso-sync-in-the-rust-layer]] §3
  establishes is a corruption path.*
- **Organization workspaces themselves.** Designed for, not built. Personal workspaces only: one
  user, one workspace per installation, any number of that user's devices.
- **Multiple people editing one workspace.** Follows from the above and is stated separately
  because it is the exclusion most likely to be built by accident once membership is designed.
- **Shipping a web or mobile client.** The destination is readiness, not a second client. No
  package for one is created speculatively.
- **The control-plane dashboard website.** Named by the human 2026-08-18 as part of the shape and
  **not built here.** It is the always-online surface the *Architecture* describes reaching the
  API directly, and naming it is what stops the API being designed as though the desktop were its
  only caller. *Why this is a separate exclusion from the line above: a dashboard administering
  accounts and workspaces is not a client of a workspace database, so "no web client" does not
  already cover it — and an exclusion that has to be inferred is the one that gets built.*
- ~~**Building or deploying an API service.**~~ **Struck 2026-08-18**, on the human's direction:
  *"the api is used for sync/backup and for auth"*, and *"there's an online db for all accounts
  auth and workspaces association."* So an API service is **this effort's to design**, and the
  control-plane question decision 03 was to weigh — build it or buy a hosted identity service —
  is answered in favour of building.

  **What is still excluded:** nothing is *deployed* by this effort, and no production environment,
  domain, or operational surface is stood up here. The API is designed, and how it reaches users
  is a later effort's.
- **The domain model.** Contract statuses, payment rules, unit assignment and the Saudi identity
  forms are untouched. **Reinforced 2026-08-19**: one record of truth moves where rows live, not
  where rules run — the domain keeps executing on the client against the replica, and the control
  plane knows nothing of contracts.
- **Everything in [[efforts/work-the-surfaces-cannot-do/spec]] (#487).** It is still out of scope
  — but **it was built *before* this effort, not after, and it is complete as of 2026-08-18.**

  **The declared edge was wrong rather than violated.** Its tickets #492, #493, #494 and #495 each
  carried `blocked-by: #497` and every one of them shipped without a single platform decision
  being made, because none of them needed one. The dependency was asserted when this effort was
  expected to run first and was never tested; the tracker is the record that it did not hold. So
  the standing warning under decision 09 changes direction: those four are **landed code to
  re-read against whatever 09 produces**, not unbuilt work waiting on it.

  Three things it landed are now inputs to this effort rather than exclusions from it, and each is
  written where it lands: a durable `history` table, a whole-workspace export and import, and
  server-side list filtering. They are the reason this spec was re-opened on 2026-08-18.
- **The surface that decides to remove somebody.** *Added 2026-08-19 (#564).* Requirement 18 is
  that declining to renew can be *performed*. Who is entitled to decide it, and through what
  interface, belongs with organizations and membership administration — requirement 14, not built
  here. *Why this needs saying: the mechanism and the surface are one sentence apart, and
  building the second while reaching for the first is how an unowned administrative surface
  appears.*
- **An operator identity, and an audit trail.** *Added 2026-08-19 (#564).* The control plane has
  exactly one caller class — an account holder, identified by Google — and no notion of an
  administrator, no credential for one, and nothing recording who did what. **A route would need
  all three.** That is a cost for [[skills/plan]] to weigh against the command, not a thing this
  effort builds on the way past.
- **Scheduling any of it, and deploying anything.** *Added 2026-08-19 (#564), and it does not
  reverse the exclusion above.* What is in scope is that the operation can be performed at all;
  when, how often, and by what runner belongs to the later effort that stands the service up.
- **A user-facing "sign out everywhere".** *Added 2026-08-19 (#564).* The same mechanism would
  serve it, and the requirement is not it: this is an operator being able to act, not a person
  managing their own devices. Named because it is one route away.
- **Anything else that accrues.** *Added 2026-08-19 (#564).* The ticket asks for maintenance
  "and whatever else accrues", and `session` is the only table that grows without a user asking
  it to. `account`, `workspace` and `membership` grow one row per thing somebody made, which is
  data rather than garbage; a workspace database nobody deletes is decision 12's territory.
  **A requirement to prune "whatever accrues" would have no acceptance criterion**, which is the
  definition of a wish.

# Decisions

- The plan it was built from, section by section, is `notes/plan.md`.
- The questions it settled first, each with its answer and why, are `notes/questions.md`.

## Open Questions

- **Where does a workspace credential live on a client with no Rust process?**
  [[rules/credentials]], under *Client boundary*, puts credentials in Rust and says there is no second
  place they could be. A browser client has no Rust at all. Nothing here requires answering it for
  a browser client that is not being built — but the seam has to admit an answer.

  *Sharper as of 2026-08-19: the sync engine is now in Rust too, so a browser client needs a second
  answer for the engine as well as for the credential. The two are the same question asked twice,
  and `@tursodatabase/sync-wasm` is the candidate for the second half — see decision 10.*
- **What does an offline client do when its token is revoked or expires?** Decision 01 established
  that revocation is bulk-only, rotates every token in the group, and has no published propagation
  time. What an already-connected or offline replica does when its token is invalidated is
  undocumented.
- ~~**What does a genuinely offline first launch do**, before any successful connect has
  happened?~~ **Answered twice and struck 2026-08-19.** Decision 11 established that the client
  must be given its remote URL as a *function* answering `null` until online, never as a string —
  and the Rust crate names the same property `bootstrap_if_empty(false)`, verified against a
  non-routable remote. **And the question stopped arising**: signing up is what creates a workspace,
  so a first launch is online by definition. *The mechanism is kept in* Architecture *anyway,
  because it still governs every launch after the first.*
- ~~**Is three days the session window, or a placeholder?**~~ **Answered 2026-08-18, and
  superseded 2026-08-19.** It is not one window but two — a three-day refresh window and a
  one-month absolute lifetime — and the client believes the earlier. Now requirement 15, checked by
  acceptance criterion 16. What is *not* settled by that answer, and is decision 03's: what the
  session is on the wire, and what the client holds while offline so that "signed in three days
  ago" is a fact it can prove rather than a flag it sets itself.
- ~~**What does a reconcile pass cost over the wire?**~~ **Measured 2026-08-18 and struck.** The
  reconcile pass sends **zero bytes** and is followed by one batched push (decision 11, question
  6). It is not free of the concern that produced it — the whole-table pass still runs at every
  application start — but it is no longer an unknown, and it does not decide whether the
  architecture is usable.
- **Is there a route out?** *Rewritten 2026-08-19, and it is now the most consequential question
  in this section.*

  It used to read *"Is the conversion one-way?"*, and its answer was cheap because local-of-record
  existed: a user who stopped paying, lost trust in the vendor, or changed their mind had a
  complete product to fall back to, and *Out of Scope* declined to build the route only because
  nobody had asked for it. **Neither half is true now.** There is no local mode to return to, and
  the *Assumptions* entry above records that a vendor failure now takes every workspace with it.

  What has to be settled is not a conversion but an **exit**: whether a user can get their whole
  workspace out in a form that outlives this application and this vendor, and whether that is a
  product surface or an operational favour. #536's whole-workspace export is the nearest thing that
  exists and it is not equal to the job — it names records instead of carrying ids and recomputes
  derived values, so what comes out is equivalent in content and not identical in rows. **This is a
  product call and it is the human's.**
- ~~**Does a local workspace get an account-free identity at all?**~~ **Moot 2026-08-19.** There is
  no local workspace and no user the application does not know.
- ~~**What does the mode choice look like the first time a new user opens the application?**~~
  **Moot 2026-08-19 as asked, and it leaves a real question behind.** There is no fork and no mode
  to present. What survives is that **every user this application will ever have arrives through
  the first-run screen** — there is no population that inherits a workspace — and that screen is now
  a sign-in wall rather than a choice. Getting it wrong no longer makes an optional account feel
  mandatory; it is the only door, and a user who cannot get through it has no product at all.
- ~~**Where does ADR 0001 live now?**~~ **Resolved 2026-08-17.** It is [[rules/api-layer]], under
  *One database client type*, restored from `.claude/decisions/` in history and verified against the
  tree first: `memory.ts` does build its client through `createDatabase`, and `seed.ts`/`purge.ts`
  are still on `drizzle-orm/better-sqlite3`, so the rule's obligation and its named exclusion both
  still hold.
- ~~**Does declining to renew owe a record of itself?**~~ **Answered by the human 2026-08-19: it
  does not, and the absence is stated rather than left to be noticed.** Decision 14 carries it.

  *What it asked, kept because the reasoning is what makes the answer conditional rather than
  permanent:* it deletes rows and answers a count, and **the rows that would have said somebody
  was removed are the ones it removes** — so afterwards nothing anywhere says a decision was made,
  by whom, or when. Under one operator that is tolerable; under requirement 14's organizations it
  is not, and the cheap moment to settle it was before the invocation exists rather than after.

## Risks

- **There is no longer a mode to fall back to, and that is the largest risk on this effort.**
  *Added 2026-08-19 with the removal of local-of-record.* Until then, every vendor risk below
  terminated somewhere survivable: a preview engine that broke, a price that moved, a product that
  was discontinued, a gate that closed — each degraded the application to its local mode, which was
  a complete, shipping, first-class product. **Every one of them is now unbounded.** It shows up as
  a class of incident this application has never had to have a plan for: not a feature failing, but
  every user's workspace becoming unreachable at once, for a reason nobody here controls.

  The mitigations are not in this file yet and each is small next to what it insures: an exit route
  that gets a workspace out whole (*Open Questions*), and a vendor-independent artifact the user
  already holds. **Naming it as the top risk is what stops it being absorbed as the cost of the
  architecture**, which is how it will otherwise read once the requirements are built.
- ~~**Two replicas of one workspace assign the same record ids, and nothing in the schema prevents
  it.**~~ **Closed 2026-08-18 at `4bc35646`.** Every primary key was `integer('id').primaryKey()` —
  a bare rowid with no `AUTOINCREMENT` — so two disconnected replicas computed the same next id for
  different records and, under last-push-wins, one insert overwrote the other. **Two payments became
  one payment**, with no contention and nothing to point at.

  `0003_serious_synch.sql` replaces every primary and foreign key with a client-minted UUIDv7 held
  as `TEXT`. It is struck rather than deleted because it is the reason the identity work was
  sequenced first and sized largest, and because acceptance criterion 17 exists to keep it closed —
  that criterion demands the collision be captured as a failing test *before* the fix, so what
  closed it is demonstrated rather than assumed.
- **The engine is pre-1.0, in early preview on Turso Cloud, and the chosen crate version is a
  pre-release.** *Sharpened 2026-08-19.* This puts the foundation of the whole application on a
  preview offering, and a breaking change in it is a change to the layer everything else stands on.
  **`turso` 0.8.0-pre.4 was chosen over the 0.7.2 stable deliberately** — 0.7.2 predates PR #8103,
  which fixed a crash before the first checkpoint silently losing the entire first WAL epoch while
  `integrity_check` reported ok — so the exposure is knowingly taken and the alternative was worse.
  It shows up as an upgrade that cannot be taken and cannot be refused.
- **Last-push-wins overwrites a losing writer's values silently.** For a payments ledger that is a
  data-loss shape rather than a merge policy. *Amended 2026-08-18: decision 11 measured it live and
  the loss is **per column**, not per statement — materially better than this risk assumed, and
  still a loss.* A row deleted under a concurrent edit is taken whole with no error on either side.
  It shows up as a payment that was recorded and is not there, with nothing to point at.

  **`history` is where this bites hardest** and it is worth keeping beside the risk rather than in
  *Scope*: it is the only table whose rows are inserted and never updated, so two devices' histories
  do not merge into one longer history — one replaces the other, and what is lost is the very record
  that would have said so.
- **Offline-first erodes by accident, and that is a violation rather than a trade.** The simplest,
  best-documented and production-supported configuration is read-only when disconnected, every
  pressure during implementation points at it, and it has been explicitly rejected — so drifting
  into it is not a decision anybody may make quietly at build time. It shows up as a workspace that
  reads fine offline and fails to save, discovered by a user with no signal.
- ~~**The hosted architecture can fail its gate, and the effort has agreed to stop rather than
  degrade.**~~ **The gate ran 2026-08-18 and it is a GO.** Requirement 7 is met: a replica accepts
  writes with no network and pushes them when the network returns.

  **What replaces it is narrower and is not discharged** *(2026-08-19)*: every one of decision 11's
  measurements was taken through the npm NAPI binding, and the engine now runs in Rust. It is the
  same engine at the same version, so they are expected to carry — **but no push, pull, conflict,
  rotation or reconcile has been observed through the Rust API against a live database.** It shows
  up as a gate everybody believes passed, for a client nobody ran it against. Acceptance criterion
  9's kept test is the mitigation.
- ~~**The update that reaches existing machines is the highest-consequence moment in this
  effort.**~~ **Struck 2026-08-18 — it was the largest risk here, and it reached no machines.**

  It is struck rather than deleted because **the failure mode it names is still real** — a workspace
  that opens fine and is quietly wrong — and is simply no longer reachable by this route. If this
  application ever ships a change to identity *after* it has users, this risk comes back exactly as
  written.

  *The remainder it left behind — that the keys still change over a populated workspace under
  acceptance criterion 1 — is discharged as of 2026-08-19: criterion 1 no longer manufactures a
  populated pre-effort workspace, and the migration runs against an empty database.*
- ~~**Two permanent modes double the surface every decision has to answer for**, and the second mode
  is the one nobody is excited to build.~~ **Struck 2026-08-19, by the removal of the second mode.**
  It said local-of-record would quietly rot — a path that still compiles, is never exercised, and
  breaks in a release nobody tested it in.

  **It was a correct risk and it was resolved in the direction it warned about**, which is worth
  recording plainly: the mode that nobody was excited to build is the mode that was removed. The
  saving is real — criteria 7, 8, 12 and 16 each shed a second half, and no rule has to be true
  twice.
- **Identity and backup shared one provider, and one of them is leaving.** The application keeps a
  Google dependency for authentication while deleting the feature that dependency was originally
  built for. It shows up as an OAuth scope set that outlives its justification and nobody prunes —
  a concrete obligation on the retirement rather than a hazard: **the Drive scopes go when the Drive
  code does, and the sign-in scopes stay.**
- ~~**A local workspace's off-machine route is now manual, and nothing warns a user who is not
  exporting.**~~ **Moot 2026-08-19** — there is no local workspace, and every workspace's off-machine
  route is continuous replication. *This is the one place the reversal makes a user strictly better
  off, and it is recorded so the ledger of this change is not read as all cost.*
- **Requiring a Google account excludes whoever does not have one**, and **there is no longer an
  answer for them.** *Sharpened 2026-08-19.* This risk previously ended "…cannot be answered with
  'then use local mode' for a user who specifically wants their workspace on two machines" — the
  escape hatch existed for everyone else. It exists for nobody now. It shows up as a user who wants
  the product and cannot have it, for a reason unrelated to rent.
- **The backup surface is being deleted and two things depend on it.** *Added 2026-08-19.* The
  updater takes a protected snapshot before installing, and `startup-recovery.svelte` offers a route
  back from a workspace that will not open. Deleting 1,899 lines of Rust plus its surfaces is
  straightforward; deleting the guarantees underneath them is not, and the deletion looks complete
  either way. It shows up as a failed update with nothing to roll back to, discovered by the first
  user it happens to. Requirement 17 and acceptance criterion 18 are the mitigation.
- **Two live engines must never hold the replica file, and nothing enforces it.** *Added 2026-08-19
  from the Rust research.* `sqlx` and `turso` are in disjoint locking domains — turso's WAL index is
  `-tshm` where SQLite's is `-shm`, its Windows lock byte is at `0x4000000000000000` where SQLite's
  lock page is at `0x40000000`, and its Unix `F_SETLK` is invisible to a second descriptor in the
  same process. `COMPAT.md` forbids the arrangement; no error reports it. It shows up as corruption
  with no event at the moment of the mistake. **Change capture is the second half of the same
  problem**: a write made through `sqlx` produces no `turso_cdc` row and therefore cannot be pushed,
  so a mixed write path yields a workspace that syncs some writes and silently drops the rest.
- **`simsimd` is a non-optional C dependency of `turso_core` on every desktop target**, with the
  opt-out PR still unmerged. *Added 2026-08-19.* This repository has been careful to keep its Rust
  tree free of C build dependencies it does not need — the `sqlite-bundled` choice is the one
  deliberate exception. It shows up as a build that breaks on a platform or toolchain nobody tested,
  most likely at release time.
- **Turso's schema-propagation feature is deprecated for new users** — the one feature built for
  exactly the per-workspace shape this effort chose. It shows up at decision 06 as an absence rather
  than an obstacle.
- ~~**Nine open decisions are a lot of unresolved architecture for one spec.**~~ **Reduced to a
  narrow remainder, and reopened in one place.** 06, 07, 09 and 12 are decided; what 2026-08-19
  reopened is **10 and 11**, which the engine's move to Rust invalidated as written.

  *The sentence also ended "which is why the sizing below reports the top floor", and there is no
  sizing section in this file. A cross-reference to a section that does not exist is the cheapest
  kind of defect to leave and the most annoying to meet, so it is removed rather than repaired.*
- **Declining renewal for the wrong account is silent until somebody is locked out.** *Added
  2026-08-19 (#564).* The operation takes an account, ends every session it has, and answers a
  number that looks identical whether it was the right one. There is no undo worth the name — the
  person signs in again — but there is no signal either, so it surfaces hours later as a user
  reporting that the application asked them to sign in.
- **A prune written against the wrong window would eat live sessions.** *Added 2026-08-19
  (#564).* `forgetExpiredSessions` keys on the absolute lifetime, which is correct; a caller that
  writes its own `delete` against `expires_at` instead removes exactly the sessions requirement 15
  promises are refreshable. It shows up as criterion 16 failing on a machine that was merely
  offline for a weekend.
