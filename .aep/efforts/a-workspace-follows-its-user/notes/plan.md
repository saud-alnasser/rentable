# A workspace follows its user: the plan it was built from

## Architecture

*Rewritten 2026-08-19 for one record of truth and a Rust-layer sync engine. What the two-mode
version said is kept where the reasoning still earns its place, and struck where it does not.*

### The shape, as directed

**Three tiers, and the middle one is never in the data path.**

1. **A workspace database per workspace, hosted on Turso.** Of record remotely, replicated
   locally. Every client holds a replica and syncs **directly** with Turso. *Why not through the
   API: every read and write would cross infrastructure this repository operates and pays for, to
   add nothing the vendor is not already doing.*
2. **A control-plane API and its database, built here.** Accounts, Google sign-in, workspace
   records, the account-to-workspace association, workspace-database creation, and **minting the
   token a client syncs with**. Always-online clients — the control-plane dashboard site — read
   and write through it directly, because it already holds the credentials that make that
   possible.
3. **The desktop client**, which is what exists today, gaining a session and losing its local
   record of truth.

**Domain logic does not move.** Routers, reconciliation and every derived status keep running on
the client against the replica; the control plane holds accounts and workspace association and
knows nothing of contracts. *Stated because one record of truth invites the opposite reading, and
because the alternative — the domain on the server — is the shape this Architecture rejects
below.*

### The engine runs in Rust, and that is a change

**Directed by the human 2026-08-19.** The sync engine sits in the Rust layer, behind the
`db_execute_single_sql` and `db_execute_batch_sql` commands that already exist. The web layer is
unchanged: `createDatabase(single, batch)` still receives two functions that call `invoke`, and
still returns one `SqliteRemoteDatabase<typeof schema>`.

**Why it moved, and it is not a preference.** Decision 10 chose `@tursodatabase/sync` and decision
11 validated it against a live account — in Node. The package is a **native NAPI addon** whose
entry imports `node:fs` through `createRequire`, and this frontend is `adapter-static` inside a
WebView2 with no Node. Referencing it from `client.ts` **still builds**, emitting raw source with
bare specifiers, so the failure is silent until a workspace opens. Decisions 10 and 11 carry the
reversal and the options that lost.

**The crate is `turso` 0.8.0-pre.4, `default-features = false, features = ["sync"]`.** *Chosen by
the human 2026-08-19 over the 0.7.2 stable.* Default features are off deliberately: `mimalloc`
installs a global allocator for the whole Tauri process, and `fts` pulls `tantivy` into the
binary. Decision 10 carries the version reasoning.

**Three properties of the engine are fixed by evidence rather than chosen**, and each is invisible
until the day it matters:

- **The remote URL is given as a function, never as a string.** Handed a string naming a remote
  that cannot be reached, the client throws and leaves no usable local database. In Rust this is
  `bootstrap_if_empty(false)`, a named builder method verified against a non-routable remote:
  `build()` returns, offline writes are accepted, and `push()` fails with a named error rather
  than hanging.
- **The auth token is given as a function too** — `with_auth_token_fn`, resolved per request, so a
  short-lived token is replaced without the replica being rebuilt. Rotation costs 63 bytes,
  measured. **The whole credential model rests on this**, and it is a first-class API rather than
  a hope.
- **The crypto provider must be installed before the engine's first request.** `turso/sync` forces
  `aws-lc-rs` in beside `ring`, and with both rustls providers present and none installed the
  failure is a panic on turso's IO thread that reaches the caller as a **hang**. This repository's
  `install_crypto_provider()` in `src/http.rs` already prevents it — which turns a hazard into a
  startup-ordering requirement rather than work.

### One file, one engine — the constraint everything else bends around

**`sqlx` and `turso` must never hold the replica open at the same time, and nothing enforces it.**
The two are in disjoint locking domains: turso's WAL index is `{db}-tshm` where SQLite's is
`-shm`; on Windows turso's open-time lock is one byte at `0x4000_0000_0000_0000` where SQLite's
lock page is at `0x40000000`; on Unix its `fcntl(F_SETLK)` is invisible to a second descriptor in
the same process. `COMPAT.md` states the prohibition — *"We don't support mixed SQLite and Turso
in multi-process scenarios"* — and no error reports a breach.
[[efforts/a-workspace-follows-its-user/evidence/research/turso-sync-in-the-rust-layer]] §3 has the
citations.

**Change capture is the second half of the same constraint.** CDC is armed per connection with
`PRAGMA capture_data_changes_conn`, a turso-only pragma. A write made through `sqlx` produces no
`turso_cdc` row and **cannot be pushed**. A mixed write path yields a workspace that syncs some
writes and silently drops the rest.

**So the engine owns the file outright**, and this is the single structural decision the Rust move
forces. `Database` holds one engine, and for a workspace replica that engine is `turso`. Nothing
else opens the file — not the migration runner, not a backup, not diagnostics.

**Designing so that nothing but the engine touches the replica also closes an open unknown for
free.** If the remote speaks the MVCC protocol, the engine runs `PRAGMA journal_mode = 'mvcc'`
against the local database on first contact, after which the header still reads `SQLite format
3\0` and stock SQLite answers `SQLITE_NOTADB`. **Whether Turso Cloud speaks it is not
established** — it is one request against a real database. It does not have to be answered,
because no code path depends on the replica being readable by anything else.

*Three obligations already fell away before this rule was written, which is why it is cheap:*
decision 06 moved migrations to the control plane, decision 07 retires Drive, and requirement 17
retires the backup surface. The three things that would otherwise want to open that file are gone.

### The API is in the credential path continuously and in the data path never

That single property is what makes the shape work, and three requirements land on it:

- **Requirement 15 is enforced by token lifetime rather than asserted by the client.** Tokens are
  short-lived and refreshed against the API. A client that cannot reach the API cannot renew, and
  when its refresh window closes it cannot sync. *Why this matters: a window implemented as a
  client-side flag is a window the client can simply not close. Implemented as a TTL, the client
  cannot fake it, because the thing it needs is issued elsewhere.*

  **Two windows, and the client believes the earlier** *(2026-08-19)*. The three-day refresh window
  slides on every successful reach; the one-month absolute lifetime is set at sign-in and **never
  moves**. `control.rs` already carries two moments and believes the earlier — but they are
  *session* and *replica credential*, and the absolute lifetime is a third thing that does not
  exist yet on either side.
- **Revocation gets an answer the vendor does not give.** Decision 01 established Turso's own
  revocation is bulk-only, rotates every token in its group, and has no published propagation time
  — unusable for removing one member. **Declining to renew is per-user and takes effect at the
  next refresh**, which is a bound this repository sets rather than inherits.
- **A second client kind stops being a rewrite.** An always-online client needs no vendor SDK and
  holds no workspace token; it uses the API. An offline-capable one syncs direct. *Amended
  2026-08-19: with the engine in Rust, an offline-capable client that is not the desktop shell now
  needs an engine as well as a credential — see* Open Questions.

**The cost, accepted knowingly: permissions on a shared workspace will be coarse.** A disconnected
client holds a credential good for its whole workspace database for the length of its offline
window, so **membership grants full workspace access and roles govern administration only**.
Fine-grained per-record permissions and offline writes are mutually exclusive; routing data
through the API would not fix it, only move the enforcement point to a server the offline client
is by definition not talking to. This is decision 05's first shape, chosen. *It binds nothing
today — one account, one workspace, one member — and it is what requirement 14's organization work
inherits.*

*Rejected, and named so it is not re-proposed:* **all data through the API.** It buys enforceable
fine-grained permissions and vendor independence, and costs this repository the convergence engine
and the offline write queue — the work decision 10 chose its client specifically to avoid — plus
the infrastructure usage the direct path exists to avoid. It is the right answer only where
fine-grained permissions outrank offline writes, and requirement 7 says they do not.

### Identity comes before all of it, and it is built

**A record's identity is a UUIDv7 held as `TEXT`, generated on the client that creates the
record.** *Chosen by the human 2026-08-18 from four options; the alternatives and their costs are
decision 13.* Time-ordered, so inserts stay sequential and index locality behaves like the rowid it
replaces; generated with no coordination, so it works offline by construction.

**Landed 2026-08-18 at `4bc35646`.** `0003_serious_synch.sql` builds an `idmap`, rewrites all six
tables, and drops `idmap`. *Amended 2026-08-19: this section described the migration as "the
largest single piece of work on this effort" and as being applied to a populated workspace. It is
done, and with one record of truth it runs against a database the control plane created moments
earlier.*

**It deletes code rather than adding it**, which is the one cheerful consequence: `importWhole`
read `max(id)` for five concepts (`src/lib/workspace/router.ts:260-276`) and renewal read
`max(contract.id)` (`src/lib/contract/router.ts:435-446`). A client-generated identity is known
before the insert, so both disappear.

### What was settled by the code, and what 2026-08-19 changed about it

*Each row was checked in the tree rather than recalled.*

**The transport seam still admits this, and it is the reason the change is affordable.**
`createDatabase(single, batch)` (`src/lib/platform/database/client.ts:47`) takes two functions and
returns one `SqliteRemoteDatabase<typeof schema>`; production passes Tauri's `invoke` (`:61`),
tests pass an in-memory engine (`memory.ts:63`). **The engine moving to Rust makes this *more*
true, not less** — the two functions keep calling `invoke`, and what changes is which engine is
behind the command. [[rules/api-layer]], under *One database client type*, is satisfied
structurally.

*One sentence of that rule is now imprecise and should be corrected where it lives:* it records
that "the gate drove the chosen sync client through `createDatabase(single, batch)` against a live
database and it went through unchanged." True, and it was driven in Node. The conclusion holds;
the evidence behind it does not describe the client this application will ship.

**The mode discriminator is being removed rather than extended.** *Reversed 2026-08-19.*
`RemoteSyncProvider` is `Local | GoogleDrive` (`tauri/src/sync/store.rs:37`), `#[default] Local`,
mirrored in TypeScript at `apps/desktop/src/lib/platform/host.ts:88`. The plan was to add a third
value; with one record of truth there is nothing to discriminate, so the enum and every site
branching on it are deleted. *Components* carries the count, which is nine and not seven.

**Identity is a member of the request context, and it stops being optional.** ***Built 2026-08-18
by #547.*** `Context` was `{ db, clock, host }` and is now `{ db, clock, host, identity? }`.
**The `?` was built for a case that no longer exists** — it was optional precisely because a
local-only user never signed in. Requirement 10 now says identity is present on every request, so
making it required is a real change to `Context`, to `context()`, and to
`src/lib/api/tests/context.test.ts`, and it is named here rather than discovered.

*Three things #547 settled that survive the change:* the key was omitted rather than set to
`undefined`; a shell that cannot answer has not said the workspace is hosted, because the read runs
while the application is still starting; and the context is built once at module load, so the
identity it resolves is the one the workspace had then.

*Rejected:* a required identity with an anonymous placeholder. Decision 03 names it "the harder of
the two failures" — it makes a request carry a fiction indistinguishable from a real user at every
call site. **Requirement 3 removes the need for it**: there is no request without a signed-in user.

## Components

*Each row was read in the tree on 2026-08-19.*

| Component | Where | What changes |
| --- | --- | --- |
| the transport seam | `src/lib/platform/database/client.ts:47` | **Nothing.** It already admits this; recorded so it is not "improved" |
| **the Rust database engine** | `tauri/src/database/mod.rs` — `Database` holds `Option<Pool<Sqlite>>` | becomes a two-variant engine; `connect()` builds one arm and stops running migrations |
| **the proxy row mapping** | `tauri/src/database/proxy.rs:58` — `value_at` decodes by storage class | a second mapping for turso's value types, behind the same `SQLRow`; the two must agree and nothing forces them to |
| **the mode discriminator** | `tauri/src/sync/store.rs:37`, mirrored `src/lib/platform/host.ts:88` | **deleted**, not extended |
| the flows that branch on it | **five files**, listed below | each loses its branch |
| the request context | `src/lib/api/context.ts:36` and its builder at `:52` | `identity?` becomes required |
| the host port | `src/lib/api/context.ts:27` | decision 08's inversion, **taken** |
| every primary and foreign key | `src/lib/platform/database/schema.ts` — twelve columns | **done** at `4bc35646` |
| the two `max(id)` call sites | `src/lib/workspace/router.ts:260-276`, `src/lib/contract/router.ts:443` | **deleted** |
| **the local migration runner** | `tauri/src/database/migrations.rs` (770 lines), called from `mod.rs`'s `connect()` | **retired from the startup path.** `tauri/migrations/` survives only as `build.rs`'s input for `WORKSPACE_SCHEMA_VERSION` |
| **the backup surface** | `tauri/src/backup/` — 1,899 lines across four modules — plus `startup-recovery.svelte`, the settings surface, and `ar`/`en` strings | **deleted**, once requirement 17's two dependants have answers |
| **the Drive sync surface** | `tauri/src/sync/google/**`, `src/lib/sync/**` | **deleted** (decision 07) |
| the control-plane API | `apps/control-plane/` | accounts, sign-in, workspace records, association, database creation, token minting |
| **the session** | `tauri/src/sync/control.rs`, `apps/control-plane/src/session/session.ts` | the three-day refresh window exists; **the one-month absolute lifetime does not** |

**The discriminator's population, counted 2026-08-19 and stated as files rather than as a
number.**

| File | `'googleDrive'` occurrences |
| --- | --- |
| `src/lib/settings/component/sync.svelte` | 7 |
| `src/lib/sync/workspace.ts` | 3 |
| `src/lib/layout/component/startup-workspace-choice.svelte` | 2 |
| `src/lib/sync/pending-conflict.ts` | 1 |
| **`src/routes/+layout.svelte:247`** | 1 |

**This count has now been wrong twice, and the second time is instructive.** It was first recorded
as **seven**, which was the whole population of the *sync dispatcher* rather than of the tree —
`sync.svelte` labelled the provider and `startup-workspace-choice.svelte` badged it, both by
elimination (`=== 'googleDrive' ? … : local`), and both were missed. It was then corrected to
**nine**, and **nine is also wrong**: `src/routes/+layout.svelte:247` branches on the provider at
startup and appears in no previous inventory.

**So the lesson is not "count more carefully" — it is that a number in this table decays.**
The files are named instead, the per-file occurrences are given so a reader can tell whether the
tree has moved, and **whoever removes the discriminator derives the count fresh rather than
trusting this one.** The check that closes it is acceptance criterion 2's tree search returning
nothing, which cannot be satisfied by a stale inventory.

## Data Model

*Written 2026-08-18, after the shape was directed. Two databases, and they share nothing.*

**The workspace database** is today's schema with one change applied uniformly: every `id`
becomes `text` holding a UUIDv7, and every column referencing one follows —
`contract_unit.contractId` and `.unitId`, `payment.contractId`, and `history.recordId`. Nothing
else about the domain moves; requirement 13's *Out of Scope* keeps contract statuses, payment
rules and unit assignment untouched.

**`history` is the table to watch**, and it is worth its own line because it is the newest and
the least like the others. Its rows are only ever inserted, its `recordId` points at a record it
does not constrain with a foreign key, and it stores `record` — the name a record had at the
time — precisely so that a deleted record still reads. Under the identity migration its
`record_id` values must be remapped by the *same* mapping applied to the records themselves, or
every history entry in a converted workspace silently points at nothing. **Nothing in the schema
would catch that**, because there is no foreign key to violate — which is why acceptance
criterion 1 names history explicitly.

**The control-plane database** holds accounts, workspaces, membership, and nothing about the
domain. It is a separate description rather than a second consumer of the domain schema — **which
answers the question the monorepo effort's plan left open**: its removal condition for extracting
the schema into a package was "a second consumer exists", and the control plane is not one. The
schema stays where it is, in `apps/desktop/`, until something else consumes it.

***Built 2026-08-18 by #549, so the paragraph above now describes code.*** It is
`@rentable/control-plane` at `apps/control-plane/`, and its schema is three tables — `account`,
`workspace`, `membership` — with `apps/control-plane/src/database/tests/schema.test.ts` asserting that the set
is exactly those three. **"No domain table" is therefore a test rather than an intention**, which
matters because nothing else in the tree would object to one: a contract table here is the first
step of the shape *Architecture* rejects, and it would arrive looking like a convenience.

Three things the build settled that were open, each because the package forced the question:

- **What an account holds beyond `RemoteSyncAccount`, which is decision 03's remaining design
  question and its instruction to report what reuse costs.** The answer is that reuse costs
  almost nothing and keeps almost nothing: `id`, `email`, `displayName` and `avatarUrl` carry
  over unchanged; `googleUserId` occupies the same *slot* as `providerUserId` and is
  ***a different identifier*** — corrected 2026-08-18 by #555, and the correction matters, see
  below — and it is not nullable, because an account exists here *because* Google vouched for
  it where the desktop's row can precede the profile fetch. **Everything else on that type is
  Drive's or the credential's** —
  quota and usage bytes, `tokenExpiresAt`, `refreshTokenAvailable`, `lastSyncedAt`, `status`,
  `lastError`. None of it describes a person. So the control-plane account is the identity half
  of `RemoteSyncAccount` and nothing more, and the two are not one type shared across a boundary.
- **Where a workspace's database coordinates go is not here yet, deliberately.** The record
  carries id, name, owner and timestamps; the `libsql://` database #556 creates and the schema
  version #557 settles are columns those tickets add. A column null on every row documents
  nothing.
- **Foreign keys are declared in the control-plane schema and are absent from the workspace
  schema**, which is a difference rather than an inconsistency: this database is single and
  always online, where the workspace database is replicated to machines that write to it
  offline — a constraint one replica satisfies can be violated by the merge. Its migrations are
  also drizzle-kit's applied by drizzle-kit, not the Rust runner that rejects any file
  containing a `PRAGMA`.

***Signing in was built 2026-08-18 by #555**, and it settled the protocol question #549 left
open, along with one thing nobody had noticed.*

**Plain JSON over HTTP.** `POST /account/sign-in` takes a Google access token and answers with
an account. tRPC's whole return is end-to-end inference into a TypeScript client, and the only
client there will be is the Rust side — credentials never cross the IPC boundary, so the web
layer is not the caller and cannot become one. The desktop's own tRPC is not a precedent either:
it runs in-process in the webview with no HTTP under it. *Rejected, so it is not re-proposed:
tRPC over HTTP for the sake of matching the desktop, which would buy a shape and cost the Rust
side a hand-written encoding of a wire format designed to be generated.*

**`RemoteSyncAccount.providerUserId` is not Google's subject, and the two had been treated as
one.** The desktop fills it from Drive's `permissionId`
(`apps/desktop/tauri/src/sync/google/files.rs`, `DriveAbout::into_account_details`), which
identifies the same person under Drive's own scheme rather than under OpenID Connect's. The
control plane matches accounts on the `sub` claim, per acceptance criterion 4's requirement that
it not match on an email address — so the column is a **different identifier occupying the same
slot**, and a future ticket that copies one into the other would silently make one person two
accounts.

**Which forced a change to the desktop's scopes**: `openid` is now requested alongside `email`
and `profile` (`apps/desktop/tauri/src/sync/google/auth.rs`). It is OpenID Connect that defines
`sub` and requires it in a UserInfo answer; without `openid` the grant is plain OAuth 2 and `sub`
is undefined rather than promised. It asks for no data the other two do not already grant, and a
Rust test fails if it is ever dropped — the failure would otherwise surface at the API, on a
machine nobody is looking at.

**Verification is a call to Google's UserInfo endpoint, not a signature check.** An access token
is opaque, so asking the issuer is both the only way to learn who it belongs to and the only way
to learn it is still live — a token revoked a minute ago fails immediately, where a self-contained
ID token would have kept verifying until it expired. It costs one request per sign-in, against a
control plane that is talking to Turso on most operations anyway.

**Three refusals, typed, because the client's next move differs for each**: Google refused the
token (sign in again), Google could not be reached (retry with the same token), and Google
answered without a subject (a defect, and it refuses rather than falling back to the email —
which is the exact thing criterion 4 rules out). An unexpected failure tells the caller nothing:
its text names tables and paths.

**The unique index on the account's email is gone, and #549 was wrong to have written it.**
Implementing the matching is what showed it: an address can be freed and reassigned — a workspace
domain giving a departed employee's address to their replacement is the ordinary case — and the
replacement is a different Google subject, so a different person and a different row. The
constraint would have refused their *first* sign-in with a violation, which is an email address
deciding who somebody is by the back door, in the same breath as a criterion forbidding exactly
that. It is a second migration on this package rather than an edit to the first, because the two
are two tickets. Nothing looks an account up by email.

**Finding an account is one statement, not a read and then a write.** Two first sign-ins for one
person arriving together both find nothing, both insert, and the second is refused — somebody's
very first sign-in failing because they were quick. An upsert on the subject removes the window,
and `createdAt` is absent from its update half so an account that was found keeps the day it was
made.

**Nothing on the desktop calls any of it**, which is requirement 3 rather than an omission: a
local-only workspace reaches no account, and the occasion to sign in to the control plane arrives
with the mode choice (#553), not with signing in to Google.

***A workspace and its token were built 2026-08-18 by #556.*** Creating a workspace creates a
database of its own on Turso, a record naming it, and the asking account's membership as owner;
`POST /workspace/{id}/token` mints a Turso token scoped to that one database.

**The token lives three days, and that number is requirement 15 rather than a tuning choice.**
The requirement is that a signed-in client survives three days without a connection and that any
connection inside the window renews it — so the window *is* the expiry, and picking a different
number would be picking a different requirement. #550 demonstrates it and gets to disagree.

**Membership is read on every mint, which is the whole of how somebody is removed.** Decision 01
found Turso's own revocation is bulk-only and rotates every token in its group with no published
propagation time, so it cannot remove one person. Declining to renew can: per-user, effective at
the next refresh, bounded by the token lifetime. There is nothing to propagate and nothing to
expire — the account either has a row when it next asks or it does not.

**The database is created before the record naming it, and removed again if that record cannot be
written.** The other order leaves a workspace naming no database, which every reader then has to
carry for a state only a crash produces; this order leaves at worst an unreferenced database, and
only where the removal also fails, which is logged. The record and the owner's membership are one
transaction, because the failure *between* them is worse than either alone — a workspace nobody
is a member of is one nobody can reach and nobody can delete.

***Run against the live Turso account 2026-08-18, at the human's request***, creating a database,
minting a token and attempting to delete it. Four things confirmed and one found:

- `expiration=3d` yields a token whose `exp - iat` is exactly 259200 seconds, and whose `id`
  claim is the database's own id — so *scoped to one database* and *short-lived* are properties
  of the credential rather than promises about it.
- The documented capitalised `Hostname` is real, the hostname carries the organization slug, and
  a `ws-<uuid>` name is 39 of the 64 characters Turso allows.
- **A delete-protected group refuses to delete the databases inside it**, answering about the
  group rather than about what was asked, on a database whose own protection is off. This
  account's group is protected, so **the cleanup path cannot run here**: an interrupted creation
  leaves an unreferenced database behind, logged, until somebody removes it by hand. The code was
  already best-effort and is unchanged in shape; what changed is that its failure is now known
  rather than hypothetical, and a permanent refusal from Turso no longer advises a retry that
  cannot succeed. [[references/turso]] carries it.

**Every route but `/health` takes `Authorization: Bearer`, and there are two credentials on
it.** *`/account/sign-in` was moved onto the same header by #556, correcting #555 one commit
later*: it read the token from a JSON body, which was fine while it was the only route and became
two ways of saying one thing the moment there was a second.

**The session exists, and #550 built it.** A Google access token is what somebody signs in with;
it buys a session — a token the control plane issues, held in a `session` row as a SHA-256 digest,
good for three days, and told apart from Google's on the wire by an `rws_` prefix. **Every route
renews the session it was reached with**, which is what makes requirement 15's *any connection
inside the window renews it* a property of the API rather than of any one route;
`POST /session/refresh` is there for a client that is doing nothing else. Signing in is still not
a precondition for the other routes: each performs it, so a client whose first request creates a
workspace reaches the account it would have reached and is issued a session on the way.

**What the session replaced is re-verifying with Google on every request.** The cost, accepted:
a Google token revoked mid-window is unnoticed until the session runs out — which is the bound
removing somebody already had, and part of why the window is three days rather than thirty.

**Two windows, and they are started by different calls.** The session's is moved by any reach;
the Turso credential the replica syncs with is restarted only by the mint. Equal lengths do not
make them one clock, so **the mint answers with both** and is the renewal a client holding a
workspace uses, and **the client believes the earlier of the two numbers it holds**. Left
unstated, this reads as one window and a client goes on replicating after the credential that
carries replication has died.

**What remains open, and it is a spec question rather than a defect**: `asking` accepts a Google
access token on any route, and the desktop holds a Google refresh token behind the credential
boundary. So a client whose three-day window has closed can obtain a fresh access token with no
user interaction and start a new session silently. Whether requirement 15's *asks for a sign-in*
means **the client reaches the API again** — satisfied — or **the user acts** — not satisfied —
was not decided here. #550 recorded it rather than choosing, and the refusal string it wrote
(*sign in with google again*) is written for the second reading.

**Acceptance criterion 5 — no route returns a domain row — is asserted structurally rather than
route by route**, because the failure it guards against arrives *with* a new route and a list of
routes covers only the ones somebody remembered. A domain row could come from a domain table in
this database, which one test fixes at exactly three, or from a module imported out of the desktop
application, which a second test forbids. There is nowhere else it could come from.

*What #555 did **not** satisfy, stated rather than quietly reinterpreted:* its acceptance
criterion that an account carry **at least what `RemoteSyncAccount` already carries** is not met
on its letter. That type has sixteen fields and the control-plane account has seven; the nine
missing are Drive quota and usage, app usage, token expiry, whether a refresh token exists, the
last sync, the account status and the last error — none of which describes a person, and several
of which would be a lie on a row this database owns. Decision 03's own instruction is to *start
from reusing them and report what it costs*, which is what `Data Model` above does. The letter of
the criterion is unmet and the departure is recorded here rather than accepted silently.

***A hosted workspace's schema was settled at the mint 2026-08-18 by #557**, which is decision 06
built.* The workspace record carries `schema_version`, the client sends the version it was built
against with its token request, and the mint answers in one of four ways: equal — mint; newer —
migrate that workspace database up to the client's version, then mint; older — refuse
`client_out_of_date` and issue no token; newer than anything the running API ships a migration
for — refuse `service_out_of_date`.

**The refusal is decided twice, and the second time is against the version the workspace database
actually reached.** *A defect found in review: the first commit compared the client against the
workspace **record**, which is an index of the database's own ledger and can lag it — a sweep
running while a mint runs is the ordinary way there. A client above the stale number passed the
test, triggered a migration that applied nothing, corrected the column upward, and was handed a
credential for a schema it did not understand.* The migration therefore answers with where the
database got to, and a mint whose migration reached higher than the client asked for refuses. The
same failure path now records the version reached even when a migration fails part-way, so the
column does not lag the ledger after a failure at all.

**The fourth answer is not in decision 06 and the mechanism produces it anyway.** The API cannot
migrate a workspace to a version it holds no migration for, and minting at its own version would
hand a newer client a database missing the columns it is about to write to — the same divergence
the refusal exists to stop, arriving from the other side. It is retryable, because the deploy
carrying those migrations is what ends it.

**The mint migrates up to the *client's* version and no further, where the sweep migrates to the
API's.** Decision 06's sentence about applying "whatever migrations are missing" reads against
the API's target, and taking a workspace there at a mint would refuse the very client that just
paid for it — an API is deployed before its clients update, so the target is routinely ahead of
whoever is asking. So the target is a **ceiling** at the mint and a **destination** in the sweep,
and the sweep taking a workspace past a client is not a side effect: it is what a deadline means,
and it is why nothing runs it automatically.

**Where the client's number comes from is a build, not a memory.** It is the count of `.sql` files
in `packages/workspace-migrations`, derived on each side from that one directory: counted at
runtime by the API, and counted into the desktop binary by `tauri/build.rs`. A migration generated
moves it and nothing else can.

***`packages/workspace-migrations` exists as of this ticket's review, and it discharges the
monorepo effort's removal condition.*** That spec deferred extracting the schema with a condition
written into it — *"the schema is extracted into its own package the moment a second consumer
exists"* — and named decisions 03 and 05 as what would produce one. **Decision 03 answered for
the control plane's *own* schema, which is a different description and rightly stayed separate.
The *workspace* schema is the question it did not answer, and decision 06 produced its second
consumer**: a hosted workspace's migrations are applied by the API, and they are the same
migrations the desktop applies to a local one.

**The first commit copied them into `apps/control-plane/` instead, and both halves of its
reasoning were wrong.** The copy was to be held identical by a test — but the test was hashed
only against the control plane's own files, so the commit that broke it (a desktop migration
added, the copy forgotten) would not have run it: green, and then a desktop at version 5 against
an API target of 4, which refuses **every** client until somebody notices. And the reason given
for copying — that this package's boundary test forbids reaching for a workspace package — was
false on its face: the clause banned every `@rentable/` specifier rather than the desktop
application, and it is this package's own test, one line the same commit was free to narrow. It
is narrowed now to permit exactly `@rentable/workspace-migrations`, which carries no module and no
row and so threatens nothing acceptance criterion 5 rests on.

**What holds the arrangement together is where each guard is hashed.** `turbo.json` now names the
package in the `inputs` of both the control plane's `test` and the desktop's `test:rust`, so a
change to a migration re-runs the tests that read it — which is the property the copy's guard
never had. `apps/desktop/tauri/migrations/` remains, generated by `tauri/build.rs` from the
package and gitignored, because the Rust runner takes a directory, Tauri bundles one, and the
`#542` harness resolves one from `CARGO_MANIFEST_DIR` — none of which could follow the migrations
into a package without changing a harness this criterion requires to pass **unchanged**.

**A hosted database carries the same `__migrations__` ledger a local one carries**, written as
`apps/desktop/tauri/src/database/migrations.rs` writes it. Not tidiness: a replica reaches
machines whose Rust runner decides what to apply by reading exactly that table, and a hosted
database with no ledger would have it start at `0000` and fail on a table that already exists —
a working replica broken by the thing meant to prepare it. **The record's `schema_version` is
this database's index of that ledger and is written from it**, never from what a client asked
for, so a migration that fails part-way is recorded as where it actually got to.

**A workspace is created at version 0 and no client may ask for it.** The mint's floor is 1, which
is the smallest version any build can produce — so the first token on a workspace is always
preceded by a migration, and a full-access token never exists for a database with no tables in it.
A client holding one would have nothing to sync and every reason to build the schema itself, which
is decision 06's rejected option B arriving through the one door that would have been left open.

~~**A local workspace's migrations did not move**, which acceptance criterion 12 holds this to in
as many words.~~ **Superseded 2026-08-19.** The fact recorded here — that #557 left
`database/migrations.rs` untouched and the #542 harness passing, verified against a tree with
`tauri/migrations/` deleted and restored by `build.rs` — was true when it was written and is worth
keeping as a record of what that ticket did. **What it asserts about the future is not**:
requirement 11 retires the client's migration runner entirely, so `database/migrations.rs` leaves
the startup path and `tauri/migrations/` survives only as `build.rs`'s input.

**Permissions are one `INTEGER` column capped at bits 0–52**, per decision 04, and they live on
the membership row in the control plane. That decision was taken against the domain schema's
transports; it applies unchanged here, and the control plane is where it was always going to
land.

## Technical Approach

*Rewritten 2026-08-19 by [[skills/plan]] for the Rust-layer engine. The version this replaces
planned one slice — requirement 16's identity migration — and **that slice is built and landed at
`4bc35646`**: twelve columns converted, a UUIDv7 generator on the client, 18 insert sites
supplying an id, and `0003_serious_synch.sql` carrying it. Its inventory is not restated here;
the code is the record.*

### Where the engine sits, and what `Database` becomes

**`Database` holds one engine at a time.** *Chosen by the human 2026-08-19 over a boxed trait and
over layering `sqlx` on turso's C-ABI shim; decision 10 carries both alternatives and why they
lost.*

```rust
pub enum Engine {
    Local(Pool<Sqlite>),
    Workspace(turso::sync::Database),
}
```

`Database` currently holds `pool: Option<Pool<Sqlite>>` (`tauri/src/database/mod.rs:25`). It
becomes `engine: Option<Engine>`, and **every method that reaches for the pool has to answer for
the second arm** — which is the property this shape was chosen for. `create_backup`,
`restore_backup`, `is_ready`, `execute_single_sql` and `execute_batch_sql` all take a pool today,
and Rust's exhaustive matching is what makes forgetting one a compile error rather than a runtime
surprise.

**Why `Local` survives at all, when there is no local-of-record workspace.** It does not serve a
user's workspace. It is retained for the seeded and test paths, and for the copier under decision
12 — which needs to read an ordinary SQLite file and write through the engine **at the same time,
to two different files**. That is allowed: the prohibition is on two engines holding *one file*,
not on two engines existing. If no such caller survives review, the enum collapses to a struct and
that is a simplification to take, not a design to preserve.

### `connect()` stops running migrations

Today `connect()` opens the pool and then calls `migrations::run(&pool, &migration_dir)`
unconditionally (`mod.rs:59`). **Under requirement 11 it runs nothing.** The control plane applies
the schema at the token mint (decision 06) and the replica receives it as replicated pages.

What replaces it in the `Workspace` arm:

1. read the workspace record and the session from `RemoteSyncStore`;
2. build the engine with `bootstrap_if_empty(false)`, the remote URL **as a function** answering
   `None` until a workspace is known, and `with_auth_token_fn` resolving the current token per
   request;
3. **do not block on a pull.** The replica opens and serves reads and writes whether or not the
   remote is reachable — that is requirement 7, and it is the property `bootstrap_if_empty(false)`
   buys.

**`install_crypto_provider()` must have run before the engine's first request.** It is already
idempotent and already called from each construction site in `src/http.rs`; the engine's builder
becomes one more such site. Getting this wrong presents as a **hang**, not an error.

**`tauri/migrations/` stays in the tree** and is read only by `build.rs`, which counts it to
produce `WORKSPACE_SCHEMA_VERSION` (`tauri/src/database/version.rs`). Its two tests still hold and
should be kept: they catch a build that did not re-run when a migration was added, which would have
the client tell the control plane it was built against a schema it was not.

### The proxy grows a second mapping, and the two must agree

`proxy.rs` decodes **by the storage class a value carries, never by its declared column type** —
`value_at` matches `INTEGER`, `REAL`, `TEXT`, `BLOB` and **errors on anything else rather than
falling back to null**, because that fallback is what let #287 ship silently. The turso mapping
must reproduce all three properties: storage class not declared type, null matched first, and no
silent fallback.

**This is the sharpest cost of the two-variant shape and it is named rather than mitigated.** Two
mappings that must agree, with nothing forcing them to, and the TypeScript test suite exercises
*neither* — `memory.ts` is a third transport that never crosses the language boundary. **The
mitigation is a Rust test that runs one statement set through both arms and asserts identical
`SQLRow` output**, and it belongs in the testing strategy rather than in a reviewer's memory.

**`execute_batch_sql` needs an answer that is not yet established.** It opens an `sqlx` transaction
and runs the batch inside it (`proxy.rs:112`), and `execute_single_sql` explicitly refuses
`BEGIN`/`COMMIT`/`ROLLBACK` so that batching is the only transactional path. Whether the turso
connection offers equivalent semantics — and whether a transaction's writes are captured as CDC
rows and pushed as one unit — **is not in the research and is not inferable from it**. It is the
first thing to establish when this is built, and #536's whole-workspace import makes it
load-bearing: that import is a single batch of roughly six and a half thousand statements.

### The session gains its second window

`apps/control-plane/src/session/session.ts` implements the three-day window as **purely sliding**,
renewed by any reach with nothing capping the renewals. Requirement 15 adds an absolute lifetime:

- one column on the session row, set at sign-in, **never moved by a renewal**;
- the renewal route compares against it and refuses past it with a **typed** answer distinguishable
  from an expired refresh window, because the two demand different things of the user — one is
  satisfied by reconnecting, the other by a real Google re-login;
- the desktop already carries two moments and believes the earlier (`tauri/src/sync/control.rs`,
  `expires_at` and `replica_expires_at`). The absolute lifetime is a **third**, and the "believe
  the earliest" rule extends to it unchanged.

**The lock is a gate, not a sign-out.** Past the refresh window the application locks behind the
login page; when a network returns and the absolute lifetime is still open, the refresh happens
**with no typing**. A build that makes the user re-authenticate on every reconnect fails acceptance
criterion 16 and is the likeliest way to get this wrong.

**No write is discarded to produce either lock** — also criterion 16. Unsynced work sits in the
replica and pushes when replication resumes.

### What is deleted, and the order matters

1. **Drive sync** (decision 07) — `tauri/src/sync/google/**` and `src/lib/sync/**`. The **Drive
   OAuth scopes go with it and the sign-in scopes stay**; that is the concrete obligation under
   *Risks*.
2. **The mode discriminator** — the enum and nine branch sites.
3. **The backup surface** — 1,899 lines plus its user surfaces. **This one is gated**: requirement
   17 and criterion 18 require the updater's protected snapshot and `startup-recovery.svelte` to
   have answers first. *Deleting it is easy and deleting the guarantees underneath it looks
   identical, which is why it is last.*

### What is not established, and where each is closed

| Unknown | How it closes | Blocks |
| --- | --- | --- |
| turso's transaction and batch semantics, and whether a transaction pushes as a unit | read the crate, then a Rust test issuing #536's import shape | the batch transport |
| whether Turso Cloud speaks the MVCC protocol | one request against a real database; `apps/desktop/.env` has the credentials | **nothing** — the one-file rule makes it moot |
| push, pull, conflict, rotation and reconcile **through the Rust API** | acceptance criterion 9's kept test | trusting decision 11's numbers |
| whether `turso_core`'s SQL dialect covers this schema | run the four migrations through a turso connection | the control plane's runner, not the client |
| macOS and Linux builds with `turso/sync` and `sqlx` together | build them | release |

**The first row is the one to take first.** It is cheap, it is answerable from the crate source
before any live account is involved, and it decides the shape of the batch transport rather than a
detail inside it.

## Migration

> **Invalidated for four hours on 2026-08-18, and restored in full the same day.** This section
> carried a banner saying no data had to survive this change and nothing had to be rewritten in
> place. That followed from the installed base being withdrawn, and it was wrong — not about
> the installed base, but about what makes a migration owed. **Acceptance criterion 1 requires
> a populated pre-effort workspace to open, with the same data, on the release that carries
> requirement 16.** So the migration runs over populated rows and remaps every reference,
> whether or not anyone but the person running the criterion ever sees it. *Directed by the
> human 2026-08-18, from three options, at the widest of them: write it in full, backup step
> included.*
>
> **The record is left here rather than tidied because the mistake is instructive.** A
> withdrawn premise looks like it cancels everything downstream of it, and it does not — the
> obligations below were never owed *only* to an installed base, they were owed to the promise
> that data survives an update. That promise outlived the population it was written for.

**The migration this effort must survive is not one it performs.** It is the updater delivering
a new version to a machine holding a populated workspace whose owner made no choice about
architecture. *Restated 2026-08-18: that machine is no longer a stranger's, it is criterion 1's
test machine — and the obligations are identical, because the criterion was written to stand in
for the stranger rather than to be easier than one.*

Part of it is still safe structurally: `RemoteSyncProvider::Local` is the serde default *and* the
existing value, so a persisted store written by `v0.12.0` deserializes into the new enum
untouched. `Database::FILENAME` stays `"app.db"` and `RemoteSyncState.workspace` stays singular,
both by *Out of Scope*.

**But "no data migration runs" is no longer true, and it was the load-bearing sentence here.**
*Corrected 2026-08-18.* Requirement 16 applies one identity scheme to both modes, so **a real
data migration runs on every machine that takes this update** — rewriting the primary key of
every row in a populated workspace, unattended.

**And at least one such machine exists on purpose.** The population is empty, so the honest
reading is that this migration is written for a test rather than for users. That does not
reduce a single obligation below it: a migration correct only under observation is not correct,
and the criterion exists precisely because nobody will be watching the second time.

What holds it together, and each of these is an obligation on whoever builds it rather than a
description of something that exists:

- ~~**It is Rust's, like every other migration a local workspace has.**~~ **Reassigned
  2026-08-19.** It was written and landed as Rust's, at `4bc35646`; requirement 11 then moved every
  workspace schema to the control plane's runner. `0003_serious_synch.sql` lives in
  `packages/workspace-migrations/` and is applied there. **Every obligation below still binds —
  they are properties of the migration, not of which runner applies it.**
- **It runs in one transaction.** A workspace is fully migrated or untouched; there is no
  third state, which is what acceptance criterion 1's interruption case checks.
- **The mapping is built once and applied everywhere.** Old id to new UUIDv7, per concept, then
  applied to the records, to `contract_unit` on both columns, to `payment.contractId`, and to
  `history.recordId`. **History has no foreign key to violate**, so nothing would catch it being
  missed — it is listed last here and first in the criterion for that reason.
- **The old file is not the safety net** — and **the application already builds the net.**
  *Corrected 2026-08-18 by [[skills/tasks]], reading the tree.* This bullet said the backup was
  work to be built, and the plan written earlier the same day named `create_backup_from_pool` as
  where it would hook. **Both were wrong, and they were wrong in the direction that costs most:
  they would have added a second backup mechanism beside one that already does the job.**

  What exists: `update.rs`'s `prepare_update` creates a **protected** snapshot —
  `BackupSource::Recovery` with `BackupRecoveryKind::Update` — and
  `settings/component/updates.svelte:107` awaits it **before** `downloadAndInstall`. So the copy
  is taken before the new version is installed, and therefore before the migration ever runs. On
  success `complete()` releases the protection and ordinary retention keeps the last
  `UPDATE_RECOVERY_RETENTION_LIMIT` = **3**, so the pre-migration workspace survives roughly
  three update generations and is restorable through the recovery path already built for it.

  **So no backup ticket is cut**, decided by the human 2026-08-18 over a narrower ticket and
  over building it anyway. The obligation as this section words it — *a user who takes an update
  does not have a copy of what they had before it* — is exactly what that mechanism provides.

  **The one path it does not cover is an install that bypasses the in-app updater**, which is
  how acceptance criterion 1 was rehearsed: the run drove `msiexec` on the artifact directly, so
  no snapshot was taken. That run is manual and its operator can copy the file by hand, which is
  why it does not justify a second mechanism — **but it is the reason criterion 1's backup check
  is worded against the snapshot the updater takes rather than against any file on disk.**

  *This is the second plan-level statement in one day that the tree contradicted, after the
  claim that the design primitives' `{ id: number }` constraint was architectural. Both were
  written from the spec rather than from the source, and both were caught by reading it. The
  identity ticket has no seam either way: schema, migration and every call site fail to build
  unless they move together, which is why it stays one ticket however large it reads.*

*Why this is stated at length: the previous version of this section said no migration ran, and a
reader who skims it would carry that belief into the build. The sentence is struck rather than
edited quietly.*

~~A local workspace's migrations stay Rust's, exactly as now.~~ **Struck 2026-08-19 with
local-of-record.** Requirement 11 puts every workspace schema on the control plane, and the
client's runner leaves the startup path.

~~The local-to-hosted conversion is decision 12's and is not planned here.~~ **There is no
conversion.** Decision 12's copier survives as the mechanism for seeding a workspace database from
existing rows, and that decision says why it is still the only safe one.

**Where this section now stands, 2026-08-19.** The identity migration it plans is **built and
landed at `4bc35646`**, and with one record of truth it runs against a database the control plane
created moments earlier rather than over a populated workspace. So the obligations above are
discharged rather than pending — with one exception worth carrying forward, because it is the only
one that was never about the data: **the identity change must remain one file**, since the
all-or-nothing guarantee is a property of one file and nothing warns when it is split.

## Testing Strategy

*Rewritten 2026-08-19 against the criteria as they now stand. The version this replaces was built
around a two-mode world and its central mitigation — run the local-mode criteria early so the mode
nobody is excited to build does not rot — **is discharged by the mode being removed**.*

| AC | Checked by |
| --- | --- |
| 1 | **Manual, unavoidably so, and not met.** A signed-in install, updated through the real updater, reopening its workspace with no login page. Rehearsed 2026-08-18 on `v0.12.0` → `v0.13.0`, which proved the procedure and not the criterion. The plugin's own check-download-relaunch is still unexercised |
| 2 | A search of the tree for anything that selects or creates a workspace, for a per-workspace database path, or for the `provider` discriminator, all returning nothing; plus `RemoteSyncState.workspace` still singular and `Database::FILENAME` still `"app.db"`. **A surface naming the open workspace passes**, and the check is that activating it changes nothing |
| 3 | A clean-install run reaching sign-in and nothing else. Partly automatable — that no surface renders workspace data before an account exists is a routing assertion; that the application *feels* like a wall is not |
| 4, 5 | Two installations and one account, manual. 5 is the one that cannot be faked: a workspace created on A, present with its data on B, with no file copied |
| 6 | After a first sign-up: one workspace database for the account, every declared table present, **every primary and foreign key `TEXT`**, no `idmap` surviving, and the client's `WORKSPACE_SCHEMA_VERSION` equal to the version recorded against the workspace. Automatable end to end against a live account, and it is the criterion that replaced the conversion one |
| 7, 8 | Network disconnected, against a replica: every surface renders, and a payment records. 8's second half — present on the second device after both reconnect — needs two installations |
| 9 | **A kept Rust test**, not a prototype. Two replicas, separate directories, both disconnected, both pushed; assert the loss is per column and that a row deleted under a concurrent edit goes whole. *The finding it must reproduce is known in advance — decision 11 measured it through the npm binding — so this test converts an inference into an observation* |
| 10 | A search of the tree finding one database client type, and the existing router tests still passing over `createMemoryDatabase()` **unchanged** — the second being the real check, since it is what a forked client type would break |
| 11 | `src/lib/api/tests/context.test.ts`, covering identity present on every request. **The existing test asserts the opposite** — a request carrying none — so this criterion is met by changing that test, and a run that leaves it untouched has not met it |
| 12 | The mint's migrate-then-issue path exercised end to end against a live account, plus an older client receiving the typed refusal and issuing no write. **The client half is now a tree search**: no migration runner on the startup path, and `tauri/migrations/` read only by `build.rs` |
| 13 | Two installations, one account, one route: a workspace reaching the second through Turso. Plus a search finding no Drive code and **no Drive OAuth scope** |
| 14 | A search for "there is no server" returning only text that is still true when read. Decision 09 owns the rewriting; this is how the result is checked |
| 15 | Decision 09's written sketch existing, and naming nothing that would have to be unpicked |
| 16 | **Two clock tests, not one.** Advance past three days with no reach: locked. Reconnect inside the month: **unlocked with no typing** — that assertion is the one most likely to be missing, and its absence is indistinguishable from a pass. Advance past one month while reaching daily: a real re-login. And in every case, no write made during the window is discarded. `Clock` is already injected at `src/lib/api/context.ts:36`, so no new seam is needed |
| 17 | Two clients, separate directories, both disconnected, each creating records the other has never seen, both synced — then a count per concept, `history` included. **Written first as a failing test against the rowid schema**, so the collision is demonstrated before it is fixed |
| 18 | A search finding no `tauri/src/backup/`, no manifest, no backup surface in settings or i18n — **and** a positive demonstration that whatever replaced the updater's protected snapshot works. The search half is easy and proves the deletion happened; the demonstration half is the criterion |

**Three criteria cannot be automated at all** — 1 entirely, 4 and 5 in their two-machine halves —
and the tree searches in 2, 10, 13, 14 and 18 only ever prove that something is *absent*. They are
named so a green suite is not mistaken for a met spec.

### The two engines need a test that nothing else will produce

*Added 2026-08-19, and it is the one test this plan owes that no criterion asks for.*

`proxy.rs` will carry **two row mappings** — one over `sqlx`, one over `turso` — that must agree on
every storage class, on nulls, and on refusing to fall back. Nothing forces them to agree:
the TypeScript suite exercises neither, because `memory.ts` is a third transport that never crosses
the language boundary, and the criteria are all about behaviour a user can see.

**The test is a Rust test that runs one statement set through both arms and asserts identical
`SQLRow` output**, over every class `value_at` names — `INTEGER`, `REAL`, `TEXT`, `BLOB` — plus a
null, plus an aggregate expression with no declared column type. That last one is not decoration:
it is #287, where a numeric aggregate arrived as null because the declared type was consulted
instead of the storage class, and it is the specific bug a second mapping is most likely to
reintroduce.

### What became of the Rust migration harness

*Found 2026-08-18: `database/migrations.rs` and `database/mod.rs` contain no tests at all, so
criterion 12's local half had never been runnable. It was written up here as work this effort
owed.*

**It is no longer owed on the client, and the obligation moved rather than vanished.** Requirement
11 puts migration ownership entirely on the control plane, so the runner that needs a harness is
that one. The checks the harness was specified to make survive the move almost unchanged — apply
the real files through the real runner; assert every generated id matches the UUIDv7 grammar
`[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}`; assert the identity change
is **one file**, because the all-or-nothing guarantee is a property of one file and not of a
migration; and assert migrated rows come back in the order their rowids had, because
`contract/router.ts:789` sorts a user-facing search by id alone and a regression there is invisible
in every other query.

**What drops away with the populated workspace** is the count-per-concept and
reference-resolution half: there are no rows to carry across, so those assertions would compare an
empty database to itself. Criterion 6 checks the schema the migration produces instead, which is
what is actually at stake now.

**The lesson is kept because it outlived its subject.** A criterion read for four days as though
its cheap half were already covered by tests that had never existed — the shape this spec has now
caught five times, and the reason every row in the table above names a mechanism rather than an
intention.

**What `status: accepted` means here, and what it does not.** Accepted 2026-08-17, after
`/refine` reached its floor. It settles the WHAT and the WHY: the problem, the goal, the scope,
fourteen requirements and the fifteen criteria that check them, the constraints, and the
boundaries. **Requirements 18 and 19 and criteria 19 and 20 joined them on 2026-08-19**, after a
second `/refine` over the two that #604 had specified and left unaccepted. **It does not settle the HOW**, and the HOW is now **partly** written.

*Corrected 2026-08-17.* This paragraph used to say there was no `# Architecture` section and
would not be one until decision 11 had run, "because every architectural piece in this effort
sits downstream of" the gate. Tested against the code rather than repeated, **that was
overstated.** Four pieces are not downstream of it — the transport seam, the mode discriminator,
the optional identity on the context, and the local-mode testing strategy — and they are now
written, above, explicitly scoped as the half that holds whichever way the gate lands. The claim
was true of everything that *builds a hosted workspace*, which is most of the effort, and it is
still true of decisions 03, 05, 06, 07 and 12.

**The partial architecture cuts *some* tickets — reversed by the human, 2026-08-18.** This
paragraph used to say it cut none, and that the gate-free half would wait. The effort stays
**one effort** rather than splitting, and the half that does not wait on decision 11 is cut into
work now. *Why the reversal: the spec's own Testing Strategy says every gate-free criterion is
runnable today "before a line of hosted code exists", and the risk it names — local-of-record
rotting into a path that compiles and is never exercised — is paid by waiting, not by building.*

**The old reasoning was right about two items and wrong as a general claim.** [[rules/tracker]]'s
test is whether work produces **a branch that lands as one unit of review** — not whether the
outcome is visible to a user. Applying that test item by item, and this is what
[[skills/tasks]] inherits rather than re-derives:

| Gate-free item | Branch-shaped? |
| --- | --- |
| **Decision 08's `Host` inversion** — declare the interface, have the Tauri facade satisfy it | **Yes.** A real diff at `src/lib/api/context.ts:27`, decided already, and the compiler holds it honest. The clearest ticket on this effort today |
| **Separating authentication from Drive sync** | **Probably** — 08 established it is needed whichever way 07 and 11 land, since sign-in is Google and the OAuth half survives regardless. It sits inside decision 07's territory, so `/tasks` confirms rather than assumes |
| ~~**The `Hosted` enum variant and its seven call sites**~~ | **Inverted 2026-08-19.** The judgement was right and its subject is gone: with one record of truth the variant is never added, and **the enum is deleted instead**. Deletion *is* branch-shaped — it needs no gate, constructs nothing, and the compiler finds every site. It moves from *waits on the gate* to *ready*, and the count is not seven ([[#Components]]) |
| **The optional identity member on `Context`** | **Inverted 2026-08-19, for the same reason.** It was "no" because a test covering a request carrying identity could not be written while nothing could carry any. Requirement 10 makes identity **required**, so the work is making the existing optional member mandatory and rewriting the test that asserts the opposite — a real diff, gated on nothing |
| **Decision 09's rule re-scoping** | **Changed shape 2026-08-19.** "Scoping a rule to local workspaces" is no longer one of the available answers (requirement 13), so what is left is supersede-or-defend, which needs no gate. Still not first — it is best done after the deletions, so the rules are rewritten against the tree that exists rather than the one being removed |
| **Acceptance criterion 1** — the real updater against a populated install | **Not a ticket at all** — it produces no branch, so under [[rules/tracker]] it is a verification rather than work. **Rehearsed 2026-08-18 and still open**: the run used a release pair predating this effort, so it proved the procedure and not the criterion. It is no longer runnable today — it waits on this effort having a release. The result is recorded at the criterion itself, there being no `evidence/` kind for a criterion run ([[protocol]] declares exactly `research` and `prototypes`) |

So the frontier is small and it is not empty, which is the point.

**The gate ran on 2026-08-18 and came back a go, which reopens three rows of that table.**
The `Hosted` variant, the optional identity member on `Context`, and decision 09's rule
re-scoping were all marked *waits on the gate*; nothing waits on it now. The reasoning above
is left standing rather than rewritten, because it was right when it was written and the
record of why is worth more than a table that reads as though the answer was always known.
**Deciding what those become is [[skills/tasks]]'s, not this section's** — and one of them
grew: the identity migration decision 13 settled is now the largest piece of work on this
effort, and requirement 1 is what makes it risky rather than merely large.

**Accepting does not make requirement 7 achievable.** It is hard, decision 11 is a go/no-go, and
a negative result ends the hosted half of this effort. If that happens the spec is changed
deliberately under [[policies/execution]] rather than quietly relaxed — the requirement is what
would be renegotiated, in the open, and the local-mode half stands either way.

**The last four were taken under a standing instruction, and that is recorded rather than
disguised** *(2026-08-18)*. [[protocol]]'s *Humans decide* forbids choosing silently between two
reasonable architectures; it does not forbid the human delegating a batch of them, which is what
happened here — the direction was to work the effort to its end without interruption and, where a
decision was needed, to take the recommended one. So 06, 07, 09 and 12 each carry a
**recommendation argued in full with its rejected alternatives named**, and each was then taken.
**Every one of them is reversible by reading its own reasoning and disagreeing with it**, which is
the property that makes a delegated decision different from an assumed one. Where a decision would
have changed the *product* rather than its construction it is flagged at the decision itself —
decision 07 is the only one of the four that does, and it is flagged there.

**And 07 was in fact reversed, within the day** — the human dropped Drive sync in favour of Turso
sync. **That is the flag working rather than the delegation failing**, and it is recorded here as
well as at the decision because it is the evidence for how much weight the other three should
carry: the one that changed the product came back, and the three that changed only its
construction did not.

Worked one per session, except research, which runs alongside. Resolving one means writing the
answer here and appending one line to the map's **Decisions so far**;
[#497](https://github.com/saud-alnasser/rentable/issues/497) gists and links, and nothing here
is mirrored back onto it.

Decision 02 has moved to [[efforts/the-repository-becomes-a-monorepo/spec]] and keeps its
number there. It is **decided** — a minimal workspace, `apps/desktop/`, no `packages/` yet — so
decision 08 is no longer blocked.

**Two things reshaped these questions on 2026-08-17**, after most of them were written, and each
affected section says so at its head: local workspaces stay first-class, so every question below
answers for **two modes**; and ~~the installed base is real, so *what happens to what already
exists* is a requirement rather than a footnote~~ — **the second half is struck 2026-08-18.**
There is no installed base, and *what happens to what already exists* is a question about a
developer's seeded database. **Two modes survive that unchanged**, confirmed by the human on
the same day: they were never held up by the installed base alone.
