# A workspace follows its user: the questions it settled, one by one

## 01 — research(persistence): what a libSQL embedded replica actually guarantees

Status: **resolved** — the finding at [[efforts/a-workspace-follows-its-user/evidence/research/libsql-embedded-replica-guarantees]],
verified 2026-08-13 against `@libsql/client` 0.17.4 and Turso Cloud's published documentation.
Part of: a-workspace-follows-its-user
Type: research
Blocked by: —

**The load-bearing answer is no.** A `@libsql/client` embedded replica in its default
configuration does not accept writes while disconnected: writes are sent to the primary and are
not written to the local file first, so a disconnected default replica is **read-only**. Reads
are local and stay local. The shape recorded under *Decisions so far* — remote of record, local
replica — therefore **does not preserve offline-first on its default configuration**, and the
Constraint is either kept by taking one of the two non-default paths below or explicitly traded.

Two paths keep offline writes, and neither is free:

- **`@tursodatabase/sync`** — Turso's own recommendation for offline writes, fully local-first
  with explicit `push()`/`pull()` and **last-push-wins** conflict resolution, where a losing
  writer's values are overwritten with no signal, per statement rather than per row-version. It
  runs on the Turso engine rather than libSQL: pre-1.0, and **early preview on Turso Cloud**.
  A first launch needs the remote reachable unless `bootstrapIfEmpty` is set false.
- **`@libsql/client` with `offline: true`** — the legacy flag Turso now steers away from. Its
  conflict path **errors** with no published recovery story, and in the pinned version the
  builder silently drops `syncInterval` in the offline branch, so periodic sync does not run and
  nothing reports it. Both of those are code-derived from a newer revision than the pinned one.

What the finding settles for the rest of the map:

- **Transactions survive (02, [[rules/data]], under *Multi-table writes*).** A batch stays atomic on every
  transport examined — synthesised client-side as `BEGIN`/conditional statements/conditional
  `COMMIT`/`ROLLBACK` in one pipelined request. But the mode argument becomes load-bearing where
  it is inert today, and in **opposite directions** on the two stacks: `@libsql/client`'s
  `batch()` defaults to `deferred`, which can fail on its read-to-write mode change against a
  replica; the new stack's `batch()` without a mode is **not transactional at all**. Interactive
  transactions exist and lock for writing with a 5-second timeout.
- **Credentials are finer than expected, and revocation is coarser (05).** Tokens scope by
  group, database, read-only, expiry, and **table plus action**. There is no row-level scoping
  documented anywhere. Revocation is **bulk-only** — invalidating one database's tokens rotates
  keys and kills every token in its group — with no published propagation time, and the free
  tier permits only one group. The Platform API endpoint an application would call to mint a
  per-user token exposes only `full-access | read-only`, not the fine-grained flags the CLI
  documents; the two pages disagree and the finding did not settle which is stale.
- **Migrations have a documented path and an undocumented hazard (06).** drizzle-kit with
  `dialect: "turso"` pointed at the remote is the documented route, and it is the same
  `drizzle-kit generate` this repository already runs — only `migrate` moves. `PRAGMA
  user_version` is read-only on Turso Cloud, so a `_schema_version` table replaces it. The one
  feature built for propagating a schema across many databases — exactly the per-workspace shape
  — is **deprecated for new users**. On client/schema version skew Turso publishes one sentence,
  scoped to that deprecated feature, and pushes it to the application. Decision 06 gets no help.
- **Per-workspace databases are affordable and metered in a surprising unit (05, 09).** Free
  gives 100 databases; paid tiers are unlimited. There is no documented per-database size cap and
  **no documented concurrent-connection limit at all**. Exceeding any single quota metric blocks
  the databases outright unless overages are enabled. "Rows read" bills **scans, not results** —
  which prices the unbounded reads of *List reads* in [[rules/data]] directly — and sync bills 4 kB frames even
  for a one-byte row.
- **Read latency is a non-issue on a replica and write latency is the real cost (09).** Replica
  reads are local, documented as microseconds, and not network-bound. Commits carry a documented
  **ceiling of added latency by plan** — 100/50/25/10 ms — on top of the round trip, per commit.
  That prices reconcile's one-`UPDATE`-per-changed-row loops brutally against a remote, and it is
  the number the Drift section of the map is about. Turso publishes no response-size cap; the
  open-source server defaults are 10 MB per response and 32 MB total.

**What stayed open**, carried forward rather than closed by inference: what `offline: true`
actually guarantees, since Turso publishes nothing on it; whether `@tursodatabase/sync` can
target a libSQL rather than a tursodb database, which decides whether choosing offline writes
also means choosing the preview engine; how fast revocation propagates and what an already
connected or offline replica does when its token is invalidated; and client/schema version skew.

## 10 — grilling(persistence): which client, and where the engine runs

Status: **reopened and re-decided 2026-08-19 — the `turso` Rust crate, version 0.8.0-pre.4, with
the non-default `sync` feature.** *Directed by the human: the sync engine moves into the Rust
layer. The version was chosen by the human from the two the research put on the table.*
Part of: a-workspace-follows-its-user
Type: grilling
Blocked by: 01 (resolved)

**What this decision used to say, and why it stopped being true.** It chose
**`@tursodatabase/sync`** — the npm package — as a JavaScript client driven from
`src/lib/platform/database/`. Decision 11 validated that choice against a live account on
2026-08-18 and it passed every question.

**It cannot run here.** The package is a **native NAPI addon**: its entry reaches `node:fs`
through `createRequire`. This frontend is `adapter-static` inside a WebView2 with **no Node**.
The failure is not a build error — referencing it from `client.ts` **builds successfully**,
emitting raw source with bare specifiers — so it would have shipped and failed the first time a
workspace opened. #548 built exactly that and its commit is invalid for this reason.

**The engine choice never changed.** It is the same engine, at the same version number, that
decision 11 measured. What changed is which side of the Tauri boundary it runs on, and therefore
which artifact delivers it.

### The options, as they stood on 2026-08-19

| | Advantages | Disadvantages | Risks | Maintenance |
| --- | --- | --- | --- | --- |
| **A — the `turso` crate in Rust** *(chosen)* | Coexists with `sqlx` — **demonstrated, not inferred**: both link into one binary and run, reporting SQLite 3.51.3 and 3.50.4 from one process. Deferred open and token rotation are **named builder methods** with in-crate tests, where JavaScript had a callback convention. Credentials never cross IPC, which is where [[rules/credentials]] already puts them | Two row mappings in `proxy.rs` that must agree, with nothing forcing them to. +154 crates. `simsimd` is a non-optional C dependency of `turso_core` on every desktop target | Every one of decision 11's measurements was taken through the NAPI binding; none has been re-run through the Rust API. Same engine, so they are expected to carry — **inference, not observation** | One more arm on every method of `Database` |
| **B — `@tursodatabase/sync-wasm`** | Published, identical surface, one import specifier different. Runs in the WebView with no Node | **Moves where the replica's files live**, away from the `localDatabasePath` Rust owns — and the engine writes six sidecars beside the database. Credentials would cross IPC into the web layer | Puts the record of truth inside a WebView's storage, which is not a place this repository has ever kept one | A second place files live, forever |
| **C — a Node sidecar** | Runs the validated npm package unchanged, so decision 11's evidence carries exactly | A third process to ship, supervise, and **sign per platform**. Doubles the installer's moving parts | A supervised child process is a whole class of failure this application does not currently have | Highest of the three |
| **D — `sqlx` on turso's C-ABI shim** | Dissolves the two-engine problem entirely: one engine, one file, one mapping | The enabling symbols are **no-op stubs** (`update_hook`, `commit_hook`, `rollback_hook` return NULL). `PRAGMA foreign_keys` is **intercepted and answered with `SELECT 1`** rather than enforced — its own author flags it temporary. The shim is **not published on crates.io** | Foreign keys answered rather than enforced, on a payments ledger | Building a cdylib out of the vendor's repository |

**Chosen: A**, by the human. **D is the one worth naming hardest**, because it is the shape that
would make everything else simpler and it is the one a later reader will re-propose: the research
surfaced it and explicitly declined to rank it. It loses on foreign keys, and on a payments ledger
that is not a detail.

### The version, and it is a real choice rather than a formality

**`0.8.0-pre.4` (2026-08-11), chosen over `0.7.2` (2026-07-30), the max stable.**

`0.7.2` predates PR [#8103](https://github.com/tursodatabase/turso/pull/8103), merged 2026-08-07:
*"A crash before the first checkpoint used to leave the main database file empty (0 bytes) while
every committed, fsync-acknowledged transaction — including page 1 itself — lived only in the
-wal… **The whole first WAL epoch was silently lost** and `PRAGMA integrity_check` reported ok
against the blank image."* The research's own offline probe ended in exactly that state: main file
0 bytes, 45 kB of committed writes in the WAL.

**So the trade is a known pre-release against a known silent-data-loss window**, and it was taken
towards the pre-release. Its sync API was read at 0.8.0-pre.4 and differs from 0.7.2 only in
`IoBackend` / `page_codec` / `open_flags` config fields and test-harness changes — **but it was not
built**, and *Risks* carries that.

**Features: `default-features = false, features = ["sync"]`.** Not a style preference. Default
features install `mimalloc` as the **global allocator for the whole Tauri process**
(`turso/src/lib.rs:35–37`) and pull `tantivy` in through `fts`. Turning them off drops both,
confirmed by lockfile inspection.

### What is no longer live under this decision

**Option C of the original four — offline reads only — stays rejected**, and its rejection is now
structural rather than a choice: requirement 7 is hard, and there is no local mode left to carry
offline writes on its behalf. **The legacy `libsql` crate is excluded by evidence**: it fails
outright beside `sqlx` with **292 multiply-defined `sqlite3_*` symbols, LNK1169** — demonstrated by
building a binary, not inferred. `turso_core` is a pure-Rust rewrite, links no C SQLite, declares
no `links` key, and appears nowhere near `libsqlite3-sys`.

**Removal condition.** If the C-ABI shim is published to crates.io and enforces foreign keys, option
D becomes strictly better than A and this decision should be re-read: it would collapse two mappings
into one and remove the one-file constraint that *Architecture* is built around.

## 11 — prototype(persistence): confirm the chosen client against a live database

Status: **the gate ran 2026-08-18 against a live account and it is a GO. Amended 2026-08-19: the
client it validated is not the client that ships.** Every measurement below was taken through the
`@tursodatabase/sync` NAPI binding at 0.7.2; the application now runs the `turso` Rust crate.
Part of: a-workspace-follows-its-user
Type: prototype
Blocked by: 10 (decided)

Evidence:
[[efforts/a-workspace-follows-its-user/evidence/prototypes/turso-sync-against-a-live-database]]
and, for the Rust half,
[[efforts/a-workspace-follows-its-user/evidence/research/turso-sync-in-the-rust-layer]].

**Requirement 7 is met.** A replica accepts writes with no network and pushes them when the network
returns. Nothing found here ends the effort.

### What it settled, and what each is worth now

| # | What it established | Carries to Rust? |
| --- | --- | --- |
| 1 | A `libsql://` database created through the Platform API is a valid sync target | **Yes, by construction.** `normalize_base_url` maps `libsql://` and `turso://` to `https://` and has a unit test asserting it |
| 2a | Contended loss is **per column**, not per statement or row; a row deleted under a concurrent edit goes whole with no error either side | **Expected, not observed.** Server-side behaviour, same engine — but no conflict has been driven through the Rust API |
| 2b | Two disconnected replicas creating unrelated records collide on the primary key, silently, and one payment is simply gone — while client-assigned `TEXT` keys keep both | **Closed at the schema**, not at the client. `4bc35646` |
| 3 | An offline first launch works **only** where `url` is a function rather than a string | **Yes, and better.** Rust names it `bootstrap_if_empty(false)` — a builder method with an in-crate test, verified against a non-routable remote |
| 5 | Rotating the auth token costs **63 bytes**, identical to not rotating | **Yes, and better.** `with_auth_token_fn` is documented as resolved before every request, with two tests |
| 6 | The reconcile pass sends **zero bytes**, followed by one batched push | **Expected, not observed** |

**So the three questions the credential model and the offline story rest on — 1, 3 and 5 — are
*stronger* in Rust than in JavaScript**, because what was a convention is a named API with tests
behind it. The two that are weaker are the two that were *measurements*: 2a and 6.

**What this costs, stated plainly.** The gate is believed to have passed for a client nobody ran it
against. It is recorded in *Risks*, and **acceptance criterion 9's kept test is what discharges
it** — that criterion already demands a kept test rather than a deleted prototype, and it is now a
Rust test whose expected finding is known in advance.

### Question 4, answered without an account, and it still matters

*Resolved 2026-08-17 by reading package source at named versions.* In `libsql-js` 0.5.29 / Rust
`libsql` 0.9.30, the `offline: true` branch **silently drops `syncInterval` and
`encryption_config`**, and `PushStatus::Conflict` returns `SyncError::InvalidPushFrameConflict`
with **no library-provided recovery path**.

**It is worth keeping now that the fallback it priced is gone**, because the Rust crate has the
same shape and it is worse: `Error::DatabaseSyncEngineConflict` is constructed in exactly one place
and **handled nowhere** — three hits in the whole crate, being the declaration, the doc comment and
the construction — and it is then **flattened on the way out**, every sync-engine failure mapped to
one string in `turso_async_operation.rs:217–221`. `turso::Error` has variants for `Busy`,
`Constraint`, `Readonly`, `Corrupt` and `NotAdb`, and **none for conflict**.

**A caller cannot distinguish a push conflict from a network failure except by matching the
substring `"database sync engine conflict"`.** That is a constraint on how push failures are
reported to a user, and it is written here so it is not discovered at the surface.

### What the run needed, kept because it is still how the next one runs

Two values in **`apps/desktop/.env`**, which is gitignored: `TURSO_API_TOKEN` — a **Platform API**
token, not a database token — and `TURSO_ORG`. Both are present today, which is why the remaining
live questions are cheap rather than blocked.

### What is still not established

- **turso's transaction and batch semantics**, and whether a transaction's writes are captured and
  pushed as one unit. Not in the research and not inferable from it. `execute_batch_sql` runs its
  batch in a transaction and #536's import is a single batch of ~6,500 statements, so this is
  load-bearing. **Answerable from crate source before any account is involved, and it should be
  taken first.**
- **Whether Turso Cloud speaks the MVCC protocol.** One request against a real database. It
  decides whether the replica file stays readable by stock SQLite — and *Architecture*'s one-file
  rule makes it moot, deliberately.
- **macOS and Linux.** Every build and run in the research was x86_64-pc-windows-msvc.
- **Whether `turso_core`'s SQL dialect covers this schema.** The README says compatibility is *"not
  at 100% yet"*; no migration has been run through it. **This lands on the control plane's runner
  rather than the client**, since requirement 11 moved migrations there.

## 03 — grilling(persistence): what a user is, and where the control plane lives

Status: **mostly directed 2026-08-18 — the control plane is built here, as an API.** What remains
open is narrow and is named at the foot of this section.
Part of: a-workspace-follows-its-user
Type: grilling
Blocked by: — *(was 11; the human directed the shape rather than waiting for the gate)*

**Directed by the human, 2026-08-18:** *"the api is used for sync/backup and for auth"*, and
*"there's an online db for all accounts auth and workspaces association."* So the control plane
is **one always-online database behind an API this repository builds**, holding accounts,
workspace records and membership — not a hosted identity service, and not bought. It also mints
the token a client syncs with, which is what puts it in the credential path without putting it
in the data path (*Architecture*).

**And it answers the monorepo effort's open removal condition.** Its plan defers extracting the
database schema into a package until a second consumer exists, and named this decision as what
would produce one. **It does not**: the control plane describes accounts and membership, not the
domain, so it is a separate description rather than a second consumer. The extraction stays
deferred and its condition stays unfired.

**What is still open here**, and it is now a design question rather than an architectural one:
~~what a user record holds beyond what `RemoteSyncAccount` already carries~~ — *answered
2026-08-18 by #549, and the answer with its cost is in `Data Model`: the identity half of that
type carries over and everything else on it belongs to Drive or to a credential* — what the
session is on the wire, given requirement 15 makes it a token with a lifetime; and what the
client holds while offline so that *signed in three days ago* is something it can prove rather
than a flag it sets about itself.

**Question.** What a user record holds, and whether the control plane is built here or is a
hosted identity service. Also: what the request context becomes, given it carries no identity
today and every procedure in the application is written against a context that never needed one.

**How they authenticate is no longer part of this question. Directed 2026-08-17: sign in with
Google.** The OAuth 2 + PKCE flow, the refresh handling, the account shape carrying email and
display name, and the credential boundary that keeps tokens out of the web layer all exist in
`tauri/src/sync/google/auth.rs` and `RemoteSyncAccount`. 03 starts from reusing them and reports
what it costs, rather than weighing providers.

Bounded by *Out of Scope*: if the answer is a hosted identity service, no service is written
here at all.

**Reshaped 2026-08-17.** Two additions, both binding:

- **Identity is optional, not merely new.** A user with only local workspaces never signs in, so
  the context must carry no identity as an *ordinary* state rather than an error one. A design
  that makes identity required and then fakes an anonymous user for local workspaces has chosen
  the harder of the two failures.
- **This decision now owes the monorepo effort an answer.** Its accepted plan defers extracting
  the database schema into a package until a second consumer exists and names this decision as
  what produces one. So 03 states explicitly whether the control plane's schema is a second
  consumer of the domain schema or a separate description — that answer fires, or does not fire,
  the extraction's removal condition.

## 04 — grilling(persistence): how a permission bitfield is stored

Status: **decided 2026-08-17 — option A, one column capped at 53 and guarded by a test**
Part of: a-workspace-follows-its-user
Type: grilling
Blocked by: —

**The decision, so it is not read out of the table below.** A permission set is **one `INTEGER`
column**. Flags occupy bits 0–52 and **no flag may be defined at bit 53 or above**. The cap is
enforced by a test that fails when a 54th flag is added — the cap is not a comment, because a
comment does not fail a build. `permissions & mask` stays ordinary SQL.

**Removal condition**, so that "capped" is a state rather than an intention: **the column is
extracted to option D — a row per granted permission — the moment a 54th flag is wanted.** That
is a migration, not a rewrite, and reaching it is a signal that the bitfield model itself has
outgrown the storage rather than an emergency.

*Chosen 2026-08-17 by the human, from the options below, on the recommendation recorded there.*

**Question.** The proxy reads every `INTEGER` as an `i64` into a JSON number, which arrives in
JavaScript as a double — exact only to 2⁵³−1. A single 64-bit bitflag column therefore offers
53 usable bits before **silent** precision loss, and [[contexts/desktop/persistence]]'s promise that an
unmappable value fails the query does not cover it, because nothing fails: the value rounds on
the far side. Options include several integer columns, a text or blob representation, a row per
granted permission, or capping the flag set below the ceiling. This is answerable now and does
not wait on 11.

### What was assumed, and what was measured *(2026-08-17)*

The premise above was recorded from reading `tauri/src/database/proxy.rs:66` —
`"INTEGER" => Ok(Value::from(row.try_get::<i64, _>(index)?))`. It was **not** measured, and
[[contexts/desktop/persistence]] is explicit that value conversion is *per-transport*, so the two halves
could have disagreed. They were run against both.

| Stored | Memory transport (`better-sqlite3`) | Production wire (`JSON.parse` of Rust's i64) |
| --- | --- | --- |
| `9007199254740991` (2⁵³−1) | `9007199254740991` — exact | `9007199254740991` — exact |
| `9007199254740993` | `9007199254740992` | `9007199254740992` |
| `4611686018427387905` (2⁶²+1) | `9007199254740992`→`4611686018427388000` | `4611686018427388000` |
| `9223372036854775807` (i64 max) | `9223372036854776000` | `9223372036854776000` |

**Three findings, and the second was not in the premise:**

- **Neither transport throws.** `better-sqlite3` runs with default `safeIntegers` — the tree sets
  no other value, verified at `src/lib/platform/database/memory.ts` — and returns a lossy
  `number`. Rust's i64 is exact on the wire and degrades at `JSON.parse`. Two different routes,
  one identical silent result.
- **The two transports agree exactly**, which the premise did not establish and which matters:
  [[contexts/desktop/persistence]] warns that a router test can pass over a conversion broken in the
  running application. That warning does **not** apply here. A router test over the memory
  transport pins this faithfully, so whatever is chosen below is testable at the cheap tier.
- **The cliff is sharper than "53 usable bits" suggests.** A value using only bits 0–52 is
  exact. The moment bit 53 is set the value passes 2⁵³ and the **low-order** bits round away —
  so *the 54th flag defined silently corrupts the first flags defined*, retroactively, on every
  row already written. That is the worst available shape for a permission field: the failure
  lands on the oldest and most fundamental permissions, on read, with no error.

### A second ceiling, twenty-two bits lower *(found 2026-08-18, building #549)*

Everything above is about **storage**, and it is right. What it does not cover is the
**operators**, and they have a ceiling of their own that is far lower and just as silent.

**JavaScript's bitwise operators coerce their operands to a signed 32-bit integer.** So
`1 << 40` is `256`, `2 ** 52 | 0` is `0`, and `permissions & mask` — the exact expression this
decision's option A is named for — discards every flag above bit 30 without erroring. The
53-bit ceiling this decision chose is unreachable through the operators that made option A look
cheap.

It costs nothing to avoid, which is why this is a note rather than a reopening: **distinct
powers of two sum to exactly what an OR of them produces**, and a single bit reads back as
`Math.floor(permissions / 2 ** bit) % 2`. `apps/control-plane/src/workspace/permission.ts` is written that
way and `permission.test.ts` pins the reason, so the next person to reach for `|` finds a test
saying why it is not there.

**Option A's SQL half is unaffected**, and that is the reason the decision stands: SQLite's `&`
is 64-bit, so `WHERE permissions & 4` — the advantage option A was chosen for — works to the
full 53 bits. Only the JavaScript side needed the arithmetic form.

### The correction this forces to `contexts/persistence`

Its line 38 reads *"A value the conversion cannot map fails the query. Nothing degrades to null."*
That is **true as written and true of what it was written about** — the `other =>` arm of
`value_at` errors on an unknown storage class, which is the bug (#287) it was written from.
It is *read* as a wider guarantee than it makes: this value maps fine and then degrades
downstream, in JSON and in JavaScript, outside the conversion's reach. The promise is scoped to
storage classes rather than value ranges, and the context now says so.

### The options

| | Advantages | Disadvantages | Risks | Maintenance |
| --- | --- | --- | --- | --- |
| **A — one column, flags capped at 53, guarded by a test** | Cheapest. One `INTEGER` column; `permissions & mask` stays ordinary SQL; nothing about the schema changes when organizations arrive | The ceiling is a convention, not a type. 53 is invisible at the call site | The cliff stays silent unless the guard is written and kept. A guard that is deleted takes the protection with it | A test asserting the defined flag count ≤ 53, failing loudly on the 54th. One test, forever |
| **B — several integer columns** | Each column stays under the ceiling; bitwise SQL survives per column | Every check spans columns; "which column holds this flag" is a mapping to keep; a new column is a migration | The cliff moves rather than closing — each column still has 53 — and now there are several of them to know about | Worse than A at every point, for the same class of protection |
| **C — text or blob** | No ceiling; exact at any width. The proxy maps `TEXT` verbatim (`proxy.rs:68`), so no precision path exists | **Bitwise SQL is gone.** `WHERE permissions & 4` cannot be written against a string, so every check moves into application code over full rows | Pushes filtering to the client, which is the shape [[rules/data]], under *List reads*, reasons against | Parse and serialize on every read and write |
| **D — a row per granted permission** | No ceiling and no precision path at all. Checks are `EXISTS`, which SQLite does well; the schema documents the permission set instead of encoding it in a constant | More rows and a join. A role's whole set is an aggregate rather than a value | Lowest correctness risk of the four | Conventional relational maintenance; the most code, none of it clever |

**Recommendation: A.** Not because the ceiling is comfortable but because the real objection to A
is that its failure is *silent*, and silence is the cheap part to fix. A test that fails when the
54th flag is defined converts the whole risk into a red build, at a cost of one test — and a
realistic permission set for organization roles on a rents tracker is well under 53. B buys
nothing A does not, at more cost. C surrenders SQL-side checks, which is a real loss for a
question that is asked on every request. D is the correct answer if the flag count were genuinely
open-ended, and it is the one to take if you would rather not carry a convention at all — it is
strictly safer and strictly more work.

**What each costs when organizations arrive** *(acceptance criterion 15)*: A and B are values on
a membership row, so adding organizations adds rows, not shapes. C is the same. D adds a table
that membership joins to. **None of the four forecloses organizations**, and A→D is a migration
rather than a rewrite if the ceiling is ever approached — which is the removal condition, stated
so that "capped" is a state rather than an intention: **extract to D the moment a 54th flag is
wanted.**

**Is this a live defect today? No — checked, not assumed.** Every `INTEGER` column in
`src/lib/platform/database/schema.ts` is one of three things: a `primaryKey()` rowid, a foreign
key to one, or a `timestamp_ms`. Reaching 2⁵³−1 needs nine quadrillion rows, or a date past the
year 287396. **So no ticket is warranted against the current application** — this is a latent
hazard that decision 04 is about to walk into deliberately, not a bug shipping to users. It is
recorded here rather than in the tracker for exactly that reason ([[rules/tracker]]: work that
produces no branch is not a ticket).

**One note for decision 11, recorded here so it is not rediscovered.** Hrana encodes integers as
*strings* on the wire precisely to avoid this class of loss, so a hosted transport may well be
exact where both current transports are lossy. That does not change the recommendation — the
memory transport stays lossy either way, and the schema must be correct on the transport the
tests run over — but it means the hosted client is not a new source of this problem.

## 05 — grilling(api): where the domain runs once organizations arrive

Status: **decided 2026-08-18 — the first shape: membership grants full workspace access, and
roles govern administration only.**
Part of: a-workspace-follows-its-user
Type: grilling
Blocked by: — *(was 11)*

**The decision, so it is not read out of the prose below.** A member of a shared workspace has
full access to its data. Roles govern *administration* — inviting, removing, changing settings —
and not which records a member may read or write. **Fine-grained per-record permissions are not
available to an offline-capable client and this effort stops pretending otherwise.**

*Chosen by the human 2026-08-18, with the cost stated: it is the price of requirement 7 on a
shared workspace.* The reasoning is the question below, unchanged — a client that writes to a
local replica offline holds a credential good for that whole workspace database for the length
of the offline window, so the enforcement point would have to be a server it is by definition
not talking to.

**Routing data through the API would not have rescued it**, which is worth recording because it
is the obvious counter-proposal: it moves the enforcement point onto a server the offline client
still is not talking to. The only shape that makes fine-grained permissions enforceable is
denying shared workspaces an offline replica — put to the human as an option 2026-08-18 and not
taken.

**What removing a member does**, since it follows directly: access ends when their token is next
due for renewal and the API declines it, which is bounded by the token lifetime rather than
immediate. That bound is this repository's to set, and it is the same mechanism requirement 15
runs on.

**Question.** A client that writes to a local replica offline necessarily holds a credential
good for that whole workspace database for the length of the offline window. So a bitflag
permission model **cannot be enforced** against an offline client: the enforcement point would
have to be a server it is by definition not talking to, and removing a member cannot take
effect until they reconnect.

Three shapes, and one has to be chosen before organizations are designed: membership grants
full access and roles govern administration only; the domain moves behind the API for shared
workspaces and [[rules/api-layer]]'s no-repository-layer reasoning is reversed for them; or
shared workspaces simply do not get an offline replica. What this effort owes the answer is a
seam that makes it a change rather than a rewrite.

## 06 — grilling(persistence): who applies migrations to a hosted workspace

Status: **decided 2026-08-18 — the control-plane API owns a hosted workspace's schema, and the
token mint is where it acts.** *Taken under the standing instruction recorded at the head of this
section, on the recommendation written below.*
Part of: a-workspace-follows-its-user
Type: grilling
Blocked by: — *(was 11, decided 2026-08-18)*

**Question.** Rust owns applying migrations today and the TypeScript side never runs them
against the app's database ([[contexts/desktop/persistence]]). With the database hosted and several
client versions able to connect, that ownership has to move somewhere — the API, the client on
connect, or a deploy step — and whichever it is has to answer what an older client does when it
meets a newer schema. That answer is requirement 11, and its check is acceptance criterion 12 —
which also holds this decision to leaving a local workspace's migrations exactly where they are.

**The named owner requirement 11 asks for is the control-plane API.** It is the only party that
knows every workspace database, already holds a credential that reaches each one, and is already
in the credential path continuously and the data path never (*Architecture*). Nothing else on
this map has all three, and the third is what makes this cheap: the API does not have to be put
anywhere new to do the job.

**Where it acts: at the token mint, not at deploy time alone.** A client that wants to sync asks
the API for a workspace token. The API compares the workspace record's schema version against the
version the running API targets, applies whatever migrations are missing to that workspace
database, and only then issues the token. A deploy that ships a migration therefore does not have
to sweep an unbounded and growing set of databases before it is safe — each workspace takes its
migration the next time somebody opens it, and a workspace nobody opens costs nothing. *A sweep
is still available and is kept as a mechanism rather than as the owner: it is how a migration
reaches workspaces ahead of their users, which matters for anything with a deadline.*

**What an older client does, which is requirement 11's second half.** The client sends the schema
version it was built against with its token request, and there are three answers:

- the client's version equals the workspace's — mint;
- the client's version is **newer** — migrate the workspace up to it, then mint. This is the
  ordinary upgrade path and it is why the mint is the right place: the first client to arrive
  after a deploy is the one that pays for the migration, and it is by definition online;
- the client's version is **older** than the workspace's — **refuse, typed**, naming the action:
  update the application. The client shows that message and issues no write, because it never
  received a token.

**Refusing at the mint rather than at the write is the whole of the reasoning.** An older client
allowed to sync would replicate a schema it does not understand and then write against columns it
does not know about; by the time a write fails, its local replica has already diverged and the
divergence is what has to be repaired. Withholding the credential stops it before the first byte,
and it does so through a mechanism this architecture already has rather than a second one built
to answer the same question.

| | Advantages | Disadvantages | Risks | Maintenance |
| --- | --- | --- | --- | --- |
| **A — the API, at the token mint** *(chosen)* | One named owner, and nothing races because one process holds the credential. Migration is lazy per workspace, so cost tracks use. The refusal path for an old client falls out of the mechanism rather than being built beside it | A workspace's first open after a deploy pays for the migration, so that open is slower and needs a network it already needed | The mint is now inside the migration's failure path — a migration that fails leaves a user unable to **sync**, rather than merely unmigrated. Local work continues, which is what makes it survivable | One migration runner in the API and one schema-version column on the workspace record |
| **B — the client applies on connect** | No API work at all; a runner already exists in Rust | **Several client versions racing to apply DDL to one database.** An old client never applies, a new one applies while an old one is live, and the DDL then replicates to every other replica with no coordination | High, and silent | Every client kind reimplements it, including the ones that have no Rust |
| **C — a deploy step sweeping every workspace** | Simple to reason about, and the whole estate sits at one version | Cannot answer for a workspace created after it ran, and the sweep grows without bound | A partial sweep leaves the estate at two versions with nothing recording which is which | An operational procedure rather than code, which is the kind that rots unwatched |

**Chosen: A.** B is disqualified by concurrency rather than by cost — it is the cheapest to build
and the only one that can corrupt a workspace. C is kept as a mechanism inside A and rejected as
the owner.

~~**A local workspace's migrations do not move.** Rust applies them at launch from
`tauri/migrations/`, exactly as today.~~ **Struck 2026-08-19 with local-of-record.** There is no
workspace Rust migrates, so **this decision's ownership is now total rather than partial**: the
control plane owns every workspace schema, and the client applies nothing.

*This makes decision 06 stronger, not weaker.* Its option B — the client applying on connect —
was disqualified for concurrency: several client versions racing to apply DDL to one database. That
hazard is now sharper than when it was written, because **DDL issued through the sync connection is
captured as CDC and replicates**, so a client applying a migration would push schema changes to
every other replica. The research establishes the mechanism; the decision had already ruled it out
on reasoning alone.

**What survives on the client** is `tauri/migrations/` as `build.rs`'s input for
`WORKSPACE_SCHEMA_VERSION` — the number the client sends to the mint, which is this decision's own
mechanism. [[contexts/desktop/persistence]] needs correcting: it describes Rust applying migrations
at launch, and that stops being true.

**What it costs when organizations arrive** *(acceptance criterion 15)*: nothing. A workspace
database is per workspace regardless of how many people are in it, and the mint already runs per
member — the same comparison runs, per member, against the same workspace record.

**Removal condition.** None that this effort can reach. If the data path ever moves through the
API — the shape *Architecture* names and rejects — migration ownership is already where that
shape would want it, and this decision does not have to be revisited.

## 07 — grilling(sync): what becomes of Google Drive sync

Status: **decided 2026-08-18 by the human — Google Drive sync is retired, and Turso sync
replaces it.** *This reverses the recommendation taken under the standing instruction earlier the
same day, which kept Drive scoped to local workspaces. That recommendation is kept in full below,
as a rejected option with its reasoning — it was flagged at the time as the one of the four that
changes what a user is promised, and it is the one the human came back through.*
Part of: a-workspace-follows-its-user
Type: grilling
Blocked by: — *(was 11, decided 2026-08-18)*

**Simplified 2026-08-19, and this decision got cheaper rather than reopened.** The retirement
carried one qualification — requirement 12's *"and whatever it becomes still serves local
workspaces"* — and it was the expensive half: it is what made the whole-workspace export the
answer to a question about sync, and what put *"everything since the last export"* into *Risks* as
the price a local user paid. **With local-of-record removed there is no such user**, so retirement
is now unqualified deletion with nothing owed in its place, and the largest loss this decision
recorded is no longer borne by anybody.

**Two obligations survive the simplification, and neither is automatic.** The **Drive OAuth scopes
go when the Drive code does, and the sign-in scopes stay** — an application still asking for Drive
access after deleting Drive is the shape *Risks* names. And #536's export stays in the tree as a
user-facing exchange format, which is what it always was; acceptance criterion 13 explicitly
refuses to accept it as a sync route.

**Question.** A hosted remote of record makes Drive redundant as a sync mechanism while leaving
it plausible as a user-owned backup. Whether it survives, becomes an export path, or is retired
decides the fate of a large and carefully-built Rust surface — the manifest, conflict analysis,
retention, the link session — and of [[rules/credentials]] entire, every section of it —
*Client boundary*, *Concurrency*, and *Transport testing* — and of [[contexts/desktop/remote-sync]] with
it. Requirement 12 is that the answer is executed, not merely reached.

**Constrained again 2026-08-17, from the other side.** Sign-in is now Google, so **the OAuth half
of this surface is load-bearing for identity and survives whatever happens to sync.** `auth.rs`,
the token refresh, the account model and the credential boundary are no longer Drive's to retire.
What decision 07 may still retire is the *sync* surface — the manifest, conflict analysis,
retention, the link session — and it now has to separate the two, which nothing in the code
currently forces it to do. [[contexts/desktop/remote-sync]] treats them as one domain.

**Reshaped 2026-08-17, and this is the decision the two-mode choice constrains hardest.** With
local workspaces permanently first-class, retiring Drive would strand every local workspace on
one device — the problem this effort exists to solve, reimposed on the users who did not opt
into the new mode. So the real question narrows to: does Drive stay as it is for local
workspaces, or is it replaced by something else that serves them? A hosted workspace almost
certainly does not need it either way.

**And the premise under that narrowing broke on 2026-08-18.** It rested on Drive being the
*only* route a local workspace has off its machine. #536 landed a whole-workspace export and
import — five sheets in write order, round-tripped in the running application against 5,000
tenants and 941 contracts — so there is now a second route, and "retiring Drive strands every
local workspace" is **false as stated**.

**What that does and does not change**, because the difference is the decision:

- It **reopens** retirement as an option. It was closed by an argument that no longer holds, and
  a closed option nobody re-opened when its reason expired is the failure this spec records
  rejected options to avoid.
- It does **not** make the two routes equivalent, and the gap is not small. Drive is automatic,
  continuous, versioned and retained, and it preserves the workspace exactly. The export is a
  human action producing a spreadsheet; it **names records rather than carrying their ids**, and
  it deliberately refuses to carry derived state — status, paid and expected amounts, unit
  status are recomputed on the far side rather than trusted. A user who loses a laptop between
  exports loses everything since the last one.
- So the choice is now a real three-way rather than the two the narrowing left, and **it is the
  human's**: Drive stays as it is for local workspaces; Drive is replaced by something that
  serves them; or Drive retires and the whole-workspace export is what a local workspace gets.
  Each answer prices differently against requirement 12 — the third is the cheapest to execute
  and the one that most changes what a local user is promised.

**Whatever is chosen, the OAuth half still survives it** — that was settled above and is
untouched by any of this.

**Answered 2026-08-18, and then reversed by the human the same day. Google Drive sync is
retired, and Turso sync is what replaces it.** *The recommendation below was taken under the
standing instruction and was wrong about what the human wanted; it is kept in full, as a rejected
option with its reasoning intact, because the spec records rejected options rather than deleting
them — and because whoever reopens this needs the argument against, not a note that there was
one.*

**The direction, verbatim:** *"google-drive sync will be dropped in favor of turso sync."*

So the three-way resolves to the third option, with the second half of its framing accepted rather
than avoided: it is the cheapest to execute **and** the one that most changes what a local user is
promised, and the human has taken both halves knowingly. The flag this section carried — *07 is
the only one of the four that changes what a user is promised* — is what the reversal came back
through, which is the whole reason it was flagged.

**What a workspace gets off its machine now, per mode.** This is the part the reversal has to
answer, because "dropped" alone does not say what stands in its place:

- **A hosted workspace** replicates through Turso. That is the answer to the whole effort, and it
  is now the *only* automatic one.
- **A local workspace** keeps its local snapshots — the backup machinery is not Drive's and does
  not go with it — and the whole-workspace export and import (#536) as its route to another
  machine. **It is a manual route and it loses things**, named rather than left to be discovered:
  it names records instead of carrying their ids, so a workspace that arrives that way is
  equivalent in content and not identical in rows; it deliberately refuses to carry derived state,
  recomputing status, paid and expected amounts and unit status on the far side; and **a user who
  loses a laptop between exports loses everything since the last one.**
- **A local workspace that wants better than that converts** — requirement 6, which is the answer
  the effort was built to give and which retirement now makes the only one.

**Requirement 2 is unaffected and that is worth stating plainly.** Local-of-record stays
first-class and permanent, a user may keep it indefinitely with no account, and nothing here
retires the mode. What is retired is one mode's *automatic off-machine route*, not the mode.

**What survives retirement, and it is more than it looks.** Sign-in is Google — decision 03,
directed 2026-08-17 and independent of this — so `tauri/src/sync/google/auth.rs`, the OAuth 2 +
PKCE flow, the token refresh, `RemoteSyncAccount` and the credential boundary are all load-bearing
for identity and are **not** Drive's to take with it. Local backup, snapshots and the protected
update snapshot are separate machinery and stay. Retirement removes the *sync* surface: the
manifest, conflict analysis, retention, the link session, and the Drive transport.

**What executing it means, because requirement 12 says decided is not enough.** Four things:

1. **The Drive sync surface is deleted, and the OAuth half is lifted out of it first.** That
   ordering is not optional: signing in happens *inside* `remoteSync.googleDrive.link()` today, so
   deleting the link session before the extraction takes identity with it. #543 is the extraction
   and it is now a prerequisite for the deletion rather than a tidy-up beside it.
2. **[[rules/credentials]] is superseded, not scoped.** *Concurrency* and *Transport testing* describe a
   transport that will not exist; they go with it, with their reasoning recorded as retired rather
   than silently dropped. ***Client boundary* does not go** — decision 09 widened it from Drive's
   credentials to every credential this application holds, and a workspace sync token is one. It
   survives its file and moves.
3. **[[contexts/desktop/remote-sync]] loses its Drive half** and keeps local backup and the OAuth
   session.
4. **The surfaces go too** — linking, unlinking, conflict resolution, sync reporting. Requirement
   12's *the surface is not left running with no stated purpose* is what this clause is for, and a
   retired mechanism whose buttons are still on screen fails it exactly as a kept one with no
   purpose would.

**What acceptance criterion 13 now demands, and it is a different demonstration.** The route
decision 07 chose is the whole-workspace export and import for a local workspace, and Turso for a
hosted one. So the criterion's *demonstrated end to end on two installations, by the route this
decision chose* is now **two demonstrations, not one** — because there are two modes and they no
longer share a route. And its second half, *name what the route loses*, is answered above for the
export and by decision 11 for Turso: **per column for the hosted route, and everything since the
last export for the local one.** The local number is the larger of the two by a wide margin, and
that is the price of the reversal stated where a criterion can check it.

**What it costs when organizations arrive** *(acceptance criterion 15)*: nothing, and retirement
makes it cleaner rather than worse. An organization workspace is hosted by construction, and there
is now one sync mechanism in the product rather than two.

**Removal condition.** None — this deletes a mechanism rather than deferring one. What *would*
reopen it is a local-of-record user population large enough that a manual export is a support
problem; there is none today, and the release data behind *Problem* says there is none at all.

### The recommendation this reversed, kept whole

*Recorded 2026-08-18 under the standing instruction, and overruled the same day. Everything below
argued for keeping Drive scoped to local workspaces.*

- **Retiring it and leaving local users the whole-workspace export is a product regression for
  exactly the population requirement 2 exists to protect.** The export is a human action producing
  a spreadsheet that names records rather than carrying their ids, and it deliberately refuses to
  carry derived state. Drive is automatic, continuous, versioned, retained, and preserves the
  workspace exactly. A local user who loses a laptop between exports loses everything since the
  last one — and requirement 2 makes that population permanent rather than transitional.
  **Cheapest to execute is not the same as cheapest to own.**
- **Retirement does not buy the deletion it looks like it buys.** Sign-in is Google, so the OAuth
  client, the token refresh, the account model and the credential boundary survive whatever
  happens to sync. What retirement actually removes is the manifest, conflict analysis, retention
  and the link session: working, tested Rust with a rule and a context already written against it.
- **Replacing it with something else is the most expensive answer and it competes with this
  effort's own.** A local workspace that wants automatic multi-device sync has an answer already —
  convert to hosted, requirement 6.

**Why it was overruled, as far as this can be read from the direction rather than guessed:** the
first argument prices a regression against a population, and *Problem* establishes that the
population is empty. The second prices deletion against maintenance, and a mechanism kept for
users who do not exist is maintained for nobody. **The argument was sound and its premise was the
one this spec had already struck.** That is worth recording precisely, because it is the second
time on this effort that a conclusion outlived the installed base it rested on.

## 08 — grilling(platform): what a non-desktop client does for host capabilities

Status: **decided 2026-08-17 — the inventory below, and `Host` is inverted into a declared interface**
Part of: a-workspace-follows-its-user
Type: grilling
Blocked by: — (was 02, now decided)

**The decision, so it is not read out of the prose below.** `Host` stops being
`typeof import('$lib/platform/tauri').tauri` and becomes a **declared interface that the Tauri
facade satisfies**. Nothing else changes: no browser client, no second implementation, no
capability added or removed, and every current call site keeps working because the facade still
satisfies the type.

**What this buys**, and it is the whole reason: a second client kind becomes an *implementation*
rather than a *rewrite*, which is what requirement 14 asks for and what acceptance criterion 15
checks. **What it costs when organizations arrive: nothing** — it is orthogonal to membership.

**What is still not decided:** what a browser client does for each *Ports differently* row in
the inventory. That is the browser client's design, and none is being built.

*Chosen 2026-08-17 by the human, on the recommendation recorded below.*

**Question.** `Host` is typed as the Tauri facade (`src/lib/api/context.ts:27`), so a browser
client has no host at all — export, diagnostics, settings and the updater all live behind it.
What the port looks like for a client that is not the desktop shell, and which capabilities
simply have no meaning there.

**Sharpened 2026-08-17.** Sign-in is now Google OAuth executed in Rust, so *authentication itself*
joins the list of things a browser client has no host for — and it is the one capability a
browser client cannot simply do without. This does not have to be solved here, but 08 now has to
say what the seam admits, because *Client boundary* in [[rules/credentials]] — "credentials belong in Rust
and there is no second place they could be" — was written when no browser client was contemplated.

### The capability inventory *(worked 2026-08-17)*

Read off `src/lib/platform/tauri.ts` rather than recalled. Each group has one of **four** fates,
and the fourth is the finding:

| Capability | Fate off the desktop | Why |
| --- | --- | --- |
| `window` — show, hide, minimize, maximize, drag, close, restart | **No meaning** | The browser owns its chrome. `restart` is the only one with an analogue, and it is a reload |
| `opener.openUrl` | **Ports as-is** | `window.open` |
| `opener.revealItemInDir` | **No meaning** | No file manager to reveal into |
| `export.write` | **Ports differently** | Today it returns *where it landed*, and its own comment says "where an export may go is Rust's to decide, and the web layer has no say in it." A browser cannot answer that — the destination is the user's and is not reported back |
| `diagnostics.write` | **Ports differently** | Same call, different destination |
| `update` — prepare, check | **No meaning** | A browser client is always the deployed version. This capability does not port; it disappears |
| `settings` — get, set | **Ports differently** | The store moves off the Rust side |
| `backup` — list, create, delete, restore | **Ports differently, and only in local mode** | It is file-based. A hosted workspace's record of truth is not a local file, so this means something else there |
| `remoteSync` — getState, snapshotNow, autosaveNow | **No meaning in hosted mode** | Both snapshot calls need a local file that is of record. Decision 07 owns the Drive half |
| **authentication** | **Must be extracted before it can port** | — |

**The fourth fate has exactly one member, and it is the answer to this decision.**
Authentication is **not a capability of this port today.** There is no `auth` group; signing in
happens *inside* `remoteSync.googleDrive.link()`, as a step in linking a workspace to Drive. So
the one capability a browser client cannot do without is currently reachable only through the
one surface decision 07 may retire. **Decision 07's "separate identity from sync" and decision
08's "what the seam admits" are therefore the same edit, not two.** That is worth knowing before
either is worked.

### The structural finding, and what it costs to leave

`export type Host = typeof import('$lib/platform/tauri').tauri` (`src/lib/api/context.ts:27`).
The type is **read off the concrete facade**, deliberately — its comment says "a port over what
is already there, not a new abstraction," which was right when there was one client.

The consequence is precise: **there is no interface to implement.** A second client kind cannot
satisfy `Context` without shipping the Tauri facade itself, because `Host` *is* that facade's
type. Every capability above could be classified correctly and it would still be true.

So what this effort owes acceptance criterion 15 is not a browser client and not a port — it is
that `Host` stops being derived from one implementation. Two ways, and **this is a choice, not a
conclusion**:

| | Advantages | Disadvantages | Risks | Maintenance |
| --- | --- | --- | --- | --- |
| **Invert it now** — declare `Host` as an interface, and have the Tauri facade satisfy it | The seam admits a second client the moment one is wanted. Cheap while the facade is the only implementer | Two things to keep in step where there is one today, for a client nobody is building | Low. A `satisfies` check fails loudly if they drift | One declaration, kept honest by the compiler |
| **Leave it derived, and record the condition** | No work now, no second artifact | The foreclosure stays real, and it is discovered by whoever first tries to add a client | The inversion gets harder as the facade grows — and it grows in this effort, since identity is being added to it | None until the day it is paid, all at once |

**Recommendation: invert it now**, and only that — no browser client, no second implementation,
no capability removed. It is the smallest possible change that turns "a second client is a
rewrite" into "a second client is an implementation", which is exactly what requirement 14 asks
for and what acceptance criterion 15 checks. **What it costs when organizations arrive: nothing
— it is orthogonal to membership.**

**What is deliberately not decided here:** what a browser client actually does for each
*Ports differently* row above. That is the browser client's design, and no browser client is
being built ([[policies/execution]] — the seam is in scope, the implementation is not).

## 09 — grilling(design): which accepted decisions survive

Status: **decided 2026-08-18 — ten rows scoped or restated, one supersession, one code change, and
the organizations sketch acceptance criterion 15 waits on.** *Taken under the standing instruction
above.*
Part of: a-workspace-follows-its-user
Type: grilling
Blocked by: — *(was 11 and 05; both decided 2026-08-18)*

**One of its inputs arrived 2026-08-18, and it makes the job smaller.** Decision 11 measured
what divergence actually costs, and it is **per column, not per row**: two replicas editing
different columns of one contract both keep their edit, and only two writes to the *same*
column produce a loser. A row deleted under a concurrent edit is the exception — the delete
wins whole, with no error on either side. So the *Undo* reasoning in [[rules/data]] does not
have to survive "a row replaced wholesale"; it has to survive "a column overwritten by a later
push, and a deleted row that took an edit with it". That is a smaller thing to re-scope and a
smaller thing to explain to a user.

**Question.** The premise every one of these was argued from is changing. Each is either still
true under a remote of record, or is superseded here with its reasoning stated afresh:

| Rule | What it rests on |
| --- | --- |
| [[rules/data]], under *List reads* | whole result sets, argued from "there is no server" — and Turso bills rows *scanned* |
| [[rules/data]], under *Query cache* | `staleTime: Infinity`, argued from three enumerable writers and no unseen one |
| [[rules/data]], under *Undo* | a session stack of inverses, argued from a workspace being one syncable unit resolved by choosing a side |
| [[rules/credentials]], under *Concurrency* | concurrency detected rather than prevented, argued from Drive offering no compare-and-set |
| [[rules/credentials]], under *Client boundary* | credentials in Rust, which a browser client does not have |
| [[rules/api-layer]] | no repository layer — routers reach the database directly |
| [[rules/data]], under *Reconcile scope* | reconcile scoped by trigger, priced by decision 01 at one round trip per changed row |
| [[rules/api-layer]], under *One database client type* | one client type over two function types, which holds only if the chosen client can be driven through that seam — decision 11 is what tells us |
| [[contexts/repository]] | its first Boundary is **"There is no server"**, and it changes with them |

**This is bigger than it was when it was written.** The 2.x transition converted all thirty-four
ADRs into repository rules, each citing its origin — so what is being reviewed is live governance
that loads on the paths it names, not a folder of accepted records. A rule left standing after
its premise moved is worse than a stale ADR, because it is loaded and obeyed.

**Reshaped 2026-08-17, and mostly in a helpful direction.** With local workspaces permanently
first-class, the premise these rules rest on has not been *replaced* — it has been **narrowed**.
"There is no server" stays true of a local workspace and stops being true of a hosted one, so
the common answer is a scope rather than a supersession, and requirement 13 says so. That is
cheaper for most of the table. It is not cheaper for [[rules/data]], under *Query cache*, whose reasoning is
that the writers are enumerable and there is no unseen one: a hosted workspace has an unseen
writer by construction — another device — and no scoping makes that go away.

One ADR had no citing rule until 2026-08-17: ADR 0001, *One database client type*, restored as
[[rules/api-layer]], under *One database client type*, and now in the table above like the rest.

**This decision also carries the organizations gate, assigned 2026-08-17.** Acceptance criterion
15's promise — that nothing decided here forecloses organization workspaces — is checked here and
nowhere else. 09 produces a **written sketch of how an organization workspace would be added**,
re-reads every decision on this map against it, and reports what would have to be unpicked. The
criterion is met when the sketch exists and the answer is *nothing*. *Why it lives here: 09 is
already the decision that re-reads every other one against a changed premise, and a promise with
no owner is a promise that passes by default.*

**Three of the rules in that table now have landed code under them that was not there when it
was written** *(2026-08-18)*, and in each case the code moved the premise rather than the rule:

- ***List reads*** — #528 landed declared filters that narrow the read rather than the loaded
  rows. The rule's *why* is still "there is no server", and the new fact cuts **for** it against
  a hosted database rather than against it: Turso bills rows *scanned*, and a filter that reaches
  SQL is the thing that stops a full read being billed. 09 should say so instead of treating the
  rule as pure exposure.
- ***Undo*** — #532 landed a durable `history` table (`schema.ts:178`). Undo is still a session
  stack of inverses and the rule is unchanged, but the reasoning under it — a workspace is one
  syncable unit resolved by choosing a side — now has an append-only table of its own to answer
  for. **History is the first table in this schema whose rows are only ever inserted**, which is
  the shape that collides worst under last-push-wins (*Risks*): two devices' histories do not
  merge, one replaces the other, and the entry that says what happened is the thing lost.
- ***Query cache*** — unchanged, and still the row this decision cannot make cheap. Noted here
  only so that a reader does not assume the 2026-08-18 pass softened it.

Tickets #492, #493, #494 and #495 on [[efforts/work-the-surfaces-cannot-do/spec]] (#487) carried a
standing warning to be re-read against whatever this decision produces. **They are now landed
code rather than pending work** — complete 2026-08-18 — so the warning is discharged by re-reading
the tree, not by constraining a build. 09 does that re-reading.

**Answered 2026-08-18.** *Taken under the standing instruction recorded at the head of this
section.* **Ten rows, one supersession, one code change, and the organizations sketch.** The
common answer the 2026-08-17 reshaping predicted holds: the premise was narrowed rather than
replaced, so most of the table is scoped rather than rewritten. The exceptions are named
individually, because a table that says *scoped* nine times and hides the tenth is the failure
this decision exists to prevent.

| Rule | Verdict | What changes in the file |
| --- | --- | --- |
| [[rules/data]], *List reads* | **Holds, in both modes, with its *why* restated** | one sentence |
| [[rules/data]], *Query cache* | **Holds — by extending the writer list, not by relaxing the cache** | the writer enumeration gains a fourth |
| [[rules/data]], *Undo* | **Holds, and costs one code change in hosted mode** | a named exception |
| [[rules/data]], *Reconcile scope* | **Holds unchanged**; decision 01's pricing of it is superseded by the replica | nothing |
| [[rules/data]], *Payment aggregates*, *Mutation declaration*, *Multi-table writes* | **Untouched.** None of the three ever rested on there being no server | nothing |
| [[rules/credentials]], *Client boundary* | **Holds, and generalises beyond Drive** — it outlives its file | moves |
| [[rules/credentials]], *Concurrency* | ~~Holds, scoped~~ **Retired with the transport it describes** *(2026-08-18)* | deleted, with its reasoning recorded |
| [[rules/credentials]], *Transport testing* | ~~Holds, scoped~~ **Retired the same way** *(2026-08-18)* | deleted, with its reasoning recorded |
| [[rules/api-layer]], no repository layer | **Holds**, and it is what makes a third transport free | nothing |
| [[rules/api-layer]], *One database client type* | **Holds, and the gate confirmed the thing it depended on** | one sentence |
| [[contexts/repository]], first Boundary | **Superseded** — the only outright supersession on this map | rewritten |

**List reads.** The rule holds and its argument gets *stronger* under a hosted database rather
than weaker. Its stated *why* is "there is no server", which stops being true of a hosted
workspace; what replaces it is better than what it loses. Reads are served from the **local
replica**, so a list read is still a local query at local latency — decision 01 established it and
decision 11's run measured it. And Turso bills rows **scanned**, not rows returned, so the
declared filters #528 landed, which narrow the read in SQL rather than filtering loaded rows, are
precisely what keeps a whole-result-set read from being billed as a full-table scan. **The rule
that looked like the most exposed row on this table is the one the hosted mode most rewards.**
What would genuinely break it is a read that went over the wire per keystroke, and nothing in this
architecture does.

**Query cache.** This is the row the 2026-08-17 pass called the one no scoping makes go away, and
that assessment was right about the premise and wrong about the conclusion. The reasoning under
`staleTime: Infinity` is that the writers are enumerable and each announces itself — **not that
there are only three of them.** A hosted workspace has an unseen writer by construction, another
device, and the rule already carries the shape that answers it: the second of its three writers is
*a remote-sync pull reconciles fully and then invalidates the root*. Hosted mode adds a fourth
writer of exactly that kind — the replica's own pull — and the cache stays trusted because the
enumeration stayed complete. **The rule survives by naming the writer rather than by relaxing the
cache**, and that is the whole of it: `staleTime: Infinity` with an unannounced writer is a bug,
and with an announced one it is the same rule it always was. *What it costs if this is got wrong:
a stale surface, never a wrong write. The window is between another device's push and this
device's next pull, and closing it is the pull's job.*

**Undo.** The rule holds and this is the row that costs code. Undo is a **session** stack of
inverses replayed through the real procedures, so it never depended on the workspace being one
syncable unit — it depended on the inverse still making sense when it runs. Under the per-column
merge decision 11 measured, an inverse issued after another device changed a *different* column
does exactly the right thing, and one issued after another device changed the *same* column
overwrites their value, which is what any ordinary edit would have done and is not undo's problem.
**The exception is the one decision 11 also measured: a row deleted on another device takes a
concurrent edit with it, whole and with no error on either side.** So an inverse naming a row that
no longer exists must **fail visibly rather than silently write nothing** — and it must not
recreate the row, because recreating it would resurrect a record somebody deleted. That is a
change to the inverse path in hosted mode, it is small, and it is a ticket. **Local mode is
unaffected**: nothing can delete a row out from under a local session.

**Reconcile scope.** Unchanged. The rule is written against the *trigger* rather than the
mechanism, so "a remote-sync pull" gains a second source and needs no new words. What is
superseded is decision 01's **pricing** of it — one round trip per changed row — which was a price
for reading over the wire. Reconcile reads the local replica, so a whole-table pass costs what it
costs today and decision 11's run says so in as many words: nothing over the wire, followed by one
batched push.

**Payment aggregates, Mutation declaration, Multi-table writes.** Untouched, and listed here so a
reader can see they were considered rather than skipped. Materialised aggregates are argued from
the cost of computing them per request; a mutation declared once is argued from duplication; a
multi-table write batched is argued from atomicity, which the transport gives in both modes.
Nothing in any of the three cites the absence of a server.

**Drive, *Client boundary*.** Holds, and **generalises**: it becomes the rule for every credential
this application holds rather than Drive's alone. A workspace sync token is a credential, and it
lives on the same side of the same boundary for the same reason — the credential boundary and the
network boundary have to be the same boundary. *(A client with no Rust is decision 08's inventory,
and is not this effort's to build.)* **It therefore outlives the file it is in**: decision 07
retires the rest of [[rules/credentials]], and this section moves rather than going with it.

**Drive, *Concurrency* and *Transport testing*.** ~~Both hold and both are scoped to
local-workspace Drive sync.~~ **Retired 2026-08-18 with the transport they describe**, after the
human reversed decision 07. Both are about the Drive transport rather than about the domain, and
that transport is being deleted — a rule describing code that does not exist is worse than no
rule, because it is loaded and obeyed by whoever next touches something near it. **Their reasoning
is recorded as retired rather than deleted silently**: Drive v3 offers no compare-and-set, which
is why concurrency there was detected and repaired rather than prevented; and a mocked transport
trait tests the mock's idea of HTTP, which is why the transport was tested against a real local
server. Both facts stay true of Drive. Neither is a fact about this application any more.

**API layer, no repository layer.** Holds, and it is the quiet reason most of this effort is
affordable. Routers reach the database directly, so a hosted workspace changes *what `db` is* and
not *what a router does*. A repository layer would have been the thing every hosted-mode change
had to be threaded through.

**API layer, *One database client type*.** Holds, and the condition it was flagged with on
2026-08-17 — "which holds only if the chosen client can be driven through that seam" — is
discharged: decision 11's run drove `@tursodatabase/sync` through `createDatabase(single, batch)`
against a live database. Acceptance criterion 10 is the standing check.

**`contexts/repository`, first Boundary — superseded.** It reads **"There is no server. The API
layer is a direct caller executing in the webview. The only process boundary it crosses is Tauri's
IPC into Rust — never HTTP."** Two of those three sentences survive and the first does not. What
replaces it, and requirement 13 and acceptance criterion 14 are what check that it lands: a local
workspace has no server and the sentence is true of it word for word; a hosted workspace has a
remote of record and a control-plane API, and **neither is in the data path** — the API layer still
executes in the webview, reads and writes still reach a local file, and the only HTTP in the
picture belongs to the replica's own sync and to the credential the API mints. **The application
still never makes an HTTP call to fetch a record.** That is the property the original boundary was
really protecting, and it is worth more than the sentence that stated it.

*Why this is a supersession and not a scoping, when so much else here scoped cleanly:* a context's
Boundaries are read as facts about the repository rather than as rules with a scope, and
[[contexts/repository]] is the file every other artifact is read against. A boundary that is true
of one mode and false of the other cannot be left standing with a footnote — a reader who takes it
at face value and finds "never HTTP" builds against it.

### The organizations sketch — acceptance criterion 15

*The criterion is met when the sketch exists and names nothing that would have to be unpicked.
Here it is, and it names one addition and no unpicking.*

**How an organization workspace would be added.**

1. **The control-plane database gains an `organization` table**, and its `membership` row moves
   from *(account, workspace)* to *(account, workspace, role, permissions)* — which is what
   decision 04's capped bitfield column already is and where decision 05 already put it.
2. **A workspace record's owner becomes an account *or* an organization.** One nullable column
   more, on a table this effort creates anyway.
3. **The workspace database is unchanged**, and this is the load-bearing claim of the whole
   sketch. No domain table gains an owner column, because the workspace database is already the
   unit of ownership and a member's access is decided *before a token is minted*, not per row.
4. **Sign-in is unchanged.** A user signs in as themselves and reaches the workspaces they are a
   member of; today that list has one entry.
5. **The mint is unchanged in shape.** Today it asks *is this the owner*; then it asks *is this a
   member*, which is decision 05's chosen first shape already written down.
6. **Permissions stay coarse**, knowingly. An organization is where that cost is actually felt,
   and *Architecture* accepts it in advance with its reasoning: fine-grained per-record
   permissions and offline writes are mutually exclusive, and requirement 7 chose.

**Every decision on this map, re-read against that sketch:**

| Decision | What it would cost an organization |
| --- | --- |
| **01, 10, 11** — replica, client, gate | Nothing. All three are per workspace database and indifferent to how many people hold a token against it |
| **03** — control plane built here, as an API | Nothing. The sketch **needs** exactly this and could not be drawn without it |
| **04** — permission bitfield, capped at 53 | Nothing. It was sized for this and has never had a second use |
| **05** — membership grants full workspace access; roles govern administration | Nothing. It **is** the organization answer, chosen in advance of the need |
| **06** — the API owns migrations, at the mint | Nothing. Per workspace; the mint already runs per member |
| **07** — Drive stays, local-only | Nothing. An organization workspace is hosted by construction and never meets it |
| **08** — `Host` is a declared interface | Nothing, and it helps: an organization's second client kind is exactly what the inversion was for |
| **09** — this decision | Nothing. The rules above are scoped by **mode**, never by tenancy, so an organization workspace inherits the hosted scoping unchanged |
| **12** — conversion | Nothing. A personal workspace becoming an organization's is a change to the **owner row in the control plane**, not a data move — precisely because membership lives there and the workspace database carries none of it |
| **13** — UUIDv7 identity | Nothing, and it helps hardest: an organization has more concurrent writers, which is what the scheme exists for |

**One addition, named rather than buried.** A person in two organizations wants two workspaces on
one machine, and requirement 2 says an installation holds exactly one. That is *Out of Scope*'s
"more than one workspace per installation" and it is an **addition, not an unpicking**: the mode
discriminator, the session, the transport and the conversion are all per workspace already, and
what is missing is a workspace list and a switcher — which acceptance criterion 2 currently
forbids finding in the tree, deliberately and for this release. Adding one later changes no
decision above; it changes a criterion this effort wrote for itself.

**So the answer is: nothing would have to be unpicked.** Acceptance criterion 15 is met by this
sketch, and by decision 06's, 07's and 12's own organizations lines, which are the per-decision
half of the same promise.

## 12 — grilling(persistence): how a local workspace becomes a hosted one

Status: **decided 2026-08-18, and its question was withdrawn 2026-08-19. The answer is retained
because the mechanism outlived the feature.** *Opened 2026-08-17, when local workspaces became
permanently first-class; the human removed local-of-record on 2026-08-19, so there is nothing to
convert and requirement 6 no longer asks for it.*
Part of: a-workspace-follows-its-user
Type: grilling
Blocked by: 03 *(was 11 and 03; 11 decided 2026-08-18)*

**What survives, and why this decision is amended rather than struck.** The chosen answer was **a
row-by-row copy through `createDatabase`'s two functions, ids carried verbatim**. No user will run
it as a conversion. **It is still the only safe way to put existing rows into a workspace
database**, and that is now a fact established by the Rust research rather than a preference:

- against an **MVCC** remote the engine **rejects** a populated foreign local file outright —
  *"local database contains tables without CDC history … the sync engine cannot preserve their
  data across the initial sync"*;
- against a **non-MVCC** remote it is worse, and silent: whether bootstrap runs is decided
  **solely by whether `{path}-info` exists**, nothing inside the `.db` is consulted, and the
  bootstrap branch writes remote pages with `truncate_on_first_response: true`. **There is no
  "is this already a database?" guard.**

*So this decision dodged both failure modes before either was known*, and anything that ever seeds
a workspace from existing rows — a fixture, a support recovery, an import at scale — inherits its
shape. **Requirement 16 is what keeps it simple**: identity is a client-minted UUIDv7, so *carry
it* is the whole of the id story.

**What is withdrawn with the question**: the mode flip and its ordering, the verification pass as
a user-facing step, the safety copy left on disk, and everything below about what the application
says about a dormant local file. *The reasoning is left in place unedited* — it is the record of a
decision taken properly, and a reader who meets the copier elsewhere should be able to find why it
is shaped as it is.

**What the two rejected routes are still rejected for**, since both would be re-proposed by anyone
reaching for a seeding mechanism: #536's export and import **names records instead of carrying ids
and mints fresh ones on the far side**, so `history.record_id` would point at nothing with no
foreign key to catch it; and a provider-side import from a dump puts a whole workspace through
infrastructure this repository would have to operate and pay for.

---

*What follows is the decision as taken on 2026-08-18, unedited.*

**Question.** Requirement 6 says a user may convert a local workspace to a hosted one, losing
nothing. Nothing in this effort had covered how, because until the two-mode decision there was
only a one-way migration nobody had scoped either.

What the answer has to settle:

- **What the conversion actually moves.** A local workspace is a SQLite file with a schema Rust
  migrated. A hosted workspace is a database created through a provider API with a schema
  something else migrated. Whether the conversion is a row-by-row copy through the client, a
  file upload the provider accepts, or a dump-and-replay decides how long it takes and what it
  can fail halfway through.

  **A fourth route exists now and did not when this was written** *(2026-08-18)*: #536's
  whole-workspace export and import already moves a whole workspace between two databases, in
  write order, resolving every reference before the write and issuing the result as one batch.
  It is the obvious thing to reach for and **it is not obviously right**, which is exactly why it
  is named here rather than assumed: it names records instead of carrying their ids, so a
  converted workspace's rows come out with **different ids from the ones they had** — every
  history entry points at `record_id`, and the local file kept as a safety copy under acceptance
  criterion 6 would no longer describe the same rows as the hosted workspace it came from. 12
  decides whether that is acceptable, repairable, or disqualifying.
- **What happens to the local file afterwards.** Acceptance criterion 6 says it is not destroyed
  as part of the conversion — so it becomes a stale copy of a workspace that has moved, and
  something has to say what the application does when it finds one.
- **What happens to a Drive link the workspace already had.** Existing installs may be linked,
  and after conversion the workspace's record of truth is somewhere Drive knows nothing about.
  Leaving both running means two sync mechanisms writing one workspace, which is the shape
  [[rules/credentials]], under *Concurrency*, exists to reason about and was never designed to survive.
- **Whether it is interruptible and what a half-finished conversion leaves behind.** It needs a
  network by definition, and the user running it is the one most likely to have a bad one.
- **What it costs to reverse**, which is the open question about one-way conversion. The answer
  here is what makes that question cheap or expensive to revisit later.

**Answered 2026-08-18. A row-by-row copy through the existing client seam, ids carried verbatim,
and the mode flips only after the copy verifies.** *Taken under the standing instruction recorded
at the head of this section.*

**The obvious candidate is the wrong one, and it is worth saying why first.** #536's
whole-workspace export and import already moves a workspace between two databases, in write order,
as one batch — and it is disqualified here for exactly the reason it was named: it resolves
records **by name** and mints fresh ids on the far side. Under requirement 16 a record's identity
is the record's own, and `history.record_id` carries no foreign key, so a workspace converted that
way would arrive with every row renumbered and every history entry pointing at nothing, with
nothing in the schema to catch it. The local file kept as a safety copy under acceptance criterion
6 would then describe different rows than the workspace it came from — the failure that criterion
exists to make visible. **The export stays what it is: a user-facing exchange format, not a
migration tool.**

**What is chosen instead: a row-by-row copy through `createDatabase`'s two functions**, table by
table in write order, issued as batches, with every column carried verbatim — ids included.
**Requirement 16 is what makes this simple**: after #541 an identity is already a client-minted
UUIDv7, so *carry it* is the whole of the id story and there is nothing to remap. This is the one
place the identity work pays for itself twice — it was done for replication, and it turns
conversion from a translation into a copy.

Rejected, and named so neither is re-proposed:

- **A dump-and-replay.** Correct, and it needs a SQL dump the desktop would have to produce and
  the hosted database to accept statement by statement. It buys nothing the copy does not give and
  it goes around the one client type acceptance criterion 10 protects.
- **A file the provider seeds a database from.** The provider can create a database from a dump at
  a URL, which means putting the whole of a user's workspace through infrastructure this
  repository would then have to operate, secure and pay for, for the duration of the upload. The
  copy needs no third party and no bucket.

**Whether it is interruptible, and what a half-finished conversion leaves behind.** The conversion
runs against a freshly created, empty hosted database and **never writes to the local file**. The
mode flips at the very end, after a verification pass — a per-concept count comparison and a
spot-value comparison, which is acceptance criterion 6's check run as part of the conversion
rather than only in a test. So there are exactly two states to be found in afterwards: *mode still
local, and a partial hosted database exists* — resumable, because the copy is idempotent by
primary key, or discardable, because the provider database can be deleted and made again; or
*mode hosted, and the copy verified*. **There is no state in which a user's records live anywhere
but the local file until the copy has been checked**, which is the property that makes a bad
network survivable, and the user running this is the one most likely to have one.

**What happens to the local file afterwards.** It stays where it is and the application stops
treating it as the workspace. It is not opened, it is not listed as a second workspace, and
acceptance criterion 2's prohibition on *a mechanism for opening a second workspace* is
unaffected. What the application says about it is one line in settings — the file, the date it was
converted, and a reveal-in-folder action, the shape the export already uses. **What it must not do
is offer to open it**, because an offer to open it is the switcher this effort does not have.

**What happens to a Drive link the workspace already had.** *Simplified 2026-08-18 by the reversal
of decision 07, which retires Drive sync outright.* There is no link to unlink by the time a
conversion exists: retirement happens on this effort, ahead of conversion, so a converting
workspace has no Drive relationship to end. **What the retirement itself owes is a separate
obligation and it is decision 07's, not this one's** — snapshots already in a user's Drive are the
user's, and retiring the mechanism does not delete them.

*What this clause used to say, kept because the reasoning is the reason the ordering matters:* the
conversion unlinked Drive deliberately and visibly, because leaving both running would put two
sync mechanisms on one workspace — the shape [[rules/credentials]], under *Concurrency*, was never
designed to survive. **Retirement makes the problem not arise rather than solving it**, which is
the cheapest form of an answer and worth noticing as a second, unadvertised gain of the
reversal.

**What it costs to reverse**, which is the open question this decision was asked to make cheap or
expensive. Converting hosted back to local is *Out of Scope* here, and this choice is what keeps
it cheap: the same copier run the other way, over a client type that is identical in both
directions, against records whose ids never changed. **Nothing in this decision makes reversal a
rewrite** — and had the export route been taken, reversal would have been a second renumbering on
top of the first.

**What it costs when organizations arrive** *(acceptance criterion 15)*: nothing. A personal
workspace becoming an organization's is a change to the owner row in the control plane rather than
a data move, precisely because membership lives in the control plane and the workspace database
carries none of it. Decision 09's sketch works the same point from the other side.

**Removal condition.** If a provider-side import ever accepts a whole SQLite file with no
intermediary, it is strictly better for a large workspace and this decision should be re-read.
The verification pass and the flip-the-mode-last ordering survive that change unaltered; only the
copy loop is replaced.

## 13 — grilling(persistence): what a record's identity is under replication

**Confirmed against a live database 2026-08-18.** Two disconnected replicas each inserting a
row into a table keyed by a client-assigned `TEXT` produced two rows, both present and both
distinct — where the same experiment against `INTEGER PRIMARY KEY` produced one row and lost
the other with no error on either side. The scheme chosen here is not merely reasoned to work;
it has been run. See
[[efforts/a-workspace-follows-its-user/evidence/prototypes/turso-sync-against-a-live-database]].

Status: **decided 2026-08-18 — a UUIDv7 held as `TEXT`, generated on the client that creates the
record, one scheme for both modes, migrated onto a populated workspace.** *The delivery clause
was struck and restored on 2026-08-18: struck because there are no existing installs, restored
because acceptance criterion 1 requires a populated pre-effort workspace to survive into this
effort's release. **The choice of scheme was never in question in either direction** — it
answers how two replicas avoid producing one identity, which has nothing to do with who is
running v0.12.0.*
Part of: a-workspace-follows-its-user
Type: grilling
Blocked by: —

**Opened and closed on 2026-08-18**, because the premise was found rather than asked. Every
primary key in this schema is a bare rowid taking the next id above the highest in use — verified
in the tree, and stated by the application in its own code at `src/lib/contract/router.ts:435-446`.
That is correct for one writer and collides by construction for two, so two replicas of one
hosted workspace assign the same id to different records and last-push-wins merges them. *Risks*
carries the consequence; this is where the answer lives.

**It is upstream of the data path rather than part of it.** Sync through the vendor and two
records merge; sync through an API this repository writes and the convergence code has to invent
an identity scheme anyway. No choice at decision 10 or decision 11 reaches it.

**Question.** What replaces the rowid, given the scheme must be assignable with no coordination
— a client creating a record offline cannot ask anything what the next id is.

| | Advantages | Disadvantages | Risks | Maintenance |
| --- | --- | --- | --- | --- |
| **A — UUIDv7 as `TEXT`** *(chosen)* | Time-ordered, so inserts stay sequential and index locality behaves like the rowid it replaces. No coordination, so offline creation works by construction. A standard, understood by every tool that understands UUID | 36 characters per key instead of 8 bytes, on every key and every foreign key. The table stops being an `INTEGER PRIMARY KEY` rowid alias | Size and index behaviour at scale — bounded here: the largest real workspace measured is 5,000 tenants and 941 contracts | One generator, called at the point of creation. The two `max(id)` call sites are **deleted** |
| **B — ULID as `TEXT`** | The same properties in 26 characters, case-insensitive base32, easier to read in a log | Not a standard the way UUID is, so nothing understands it natively | Low, and the same as A | The same as A, plus owning the encoding |
| **C — per-device integer ranges** | Keeps integer keys and the rowid alias entirely | A device that exhausts its block offline **cannot create records** | Allocation needs the API, which puts a network dependency back into the write path that requirement 7 exists to keep out | Block allocation, exhaustion, and reclamation — all new, all this repository's |
| **D — composite key: device plus counter** | Keeps integers, needs no coordination at all | **Every primary key becomes two columns, so every foreign key does too** — `contract_unit`, `payment`, and every `history` row. Every join widens | Low correctness risk, highest blast radius on code that exists | The most invasive of the four by a wide margin |

**Chosen: A**, by the human, on the recommendation recorded here. B is A with a worse
interoperability story and no offsetting gain. C reintroduces exactly the network dependency in
the write path that requirement 7 exists to remove. D is safe and correct and touches nearly
every query in the application to buy an integer nobody needs.

**What it costs when organizations arrive** *(acceptance criterion 15)*: nothing. Identity is
orthogonal to membership, and a workspace with several members needs collision-free ids more
than a personal one does — a second writer stops being one person on two laptops and becomes two
people at once.

**Removal condition.** None — this replaces a scheme rather than deferring one. What *is*
conditional is the migration: if requirement 16 is ever narrowed back to hosted workspaces only,
the local schema keeps rowids and the remapping moves into decision 12's conversion. That path
was offered on 2026-08-18 and not taken.

## 14 — grilling(platform): how maintenance and revocation are invoked

Status: **decided 2026-08-19 — a command a person runs, taking an email address, refusing an
ambiguous one, and keeping no record of itself.** *Three questions put to the human on
2026-08-19 during `/refine` of requirements 18 and 19, and answered together.*
Part of: a-workspace-follows-its-user
Type: grilling
Blocked by: —

**Question.** Requirement 18 says declining to renew must be *invokable* and requirement 19 says
the `session` table must not grow without bound. Both mechanisms exist and neither is reachable.
What was open was the shape of the invocation, which the Constraint added with those requirements
deferred here by name, and what the invocation is allowed to leave behind.

**A command, not a route.** `pnpm --filter ./apps/control-plane sweep` is the precedent this
effort already set: wiring in `src/sweep.ts`, the work in a module taking its database and its
Turso as arguments so the tests run the real thing. A second mechanism for the same job is one
too many.

**What the route would have bought, and what it costs.** It is reachable without a shell, which
is the one thing a command cannot offer. It needs an operator identity, a credential for one, and
an audit trail, and this control plane has none of the three: it has exactly one caller class, an
account holder identified by Google. Building those to reach a mechanism that already exists is
three new things to be wrong about, on a service nothing has deployed. **What is given up is
named rather than dismissed:** whoever operates this must be able to reach the machine the
process runs on, which *Assumptions* already records and nothing can verify until something is
deployed. If that turns out to be false, this decision is the one that reopens.

**Named by an email address, and an ambiguous one is refused.** Criterion 19 asks for something
an operator actually holds, and that is an address rather than an id. But `account.email` carries
no unique index and that is deliberate: a reassigned address is a different Google subject and a
different row, so a unique index would refuse the new person's first sign-in. Acting on every
match would therefore end a stranger's sessions on a shared address, and the answer looks the
same either way. So the invocation resolves the address, and where it matches more than one
account it names the ids it found and does nothing.

**No record of a decline, and the absence is stated.** The operation deletes the rows that would
have said somebody was removed, so nothing afterwards says a decision was made, by whom, or when.
Under one operator that is tolerable, which is what *Assumptions* records. It was taken as a
deliberate trade rather than an omission: **a record needs a notion of who acted, and there is no
operator identity to record.** The risk stays where it is written, under *Risks*: declining for
the wrong account is silent until somebody is locked out.

**Removal condition.** Requirement 14's organization work. A second person operating this ends
the assumption the whole decision rests on, and all three halves reopen together: a route needs
the operator identity that work introduces, an audit trail becomes recordable because there is
somebody to record, and *who is entitled to decline* stops being obvious.
