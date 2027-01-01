---
when: provisioning a workspace database, minting a token to sync with one, or reading what the desktop does to Turso
checked: 2026-12-22
version: turso 0.8.0-pre.7
source: https://docs.turso.tech/api-reference and the live runs dated below; the code and configuration, read on 2026-12-22
---
# Turso

This page is the Platform API: how it is reached from `apps/desktop/tauri/src/turso/`. Where the
repository differs from Turso's documentation, the repository is right and this page is corrected.
**Never guess an endpoint or a parameter name**: fetch the docs when a call is not below. The
response fields are Go struct names showing through, not what a JSON API usually looks like.
How the sync engine behaves is [[notes/desktop/sync-engine]].

## How this repository runs it

It does two things, and neither is in the data path: **it creates the database a workspace's data
lives in, and it mints the short-lived token a client syncs with.** Reads and writes go between a
client's replica and its database directly, so this API never sees a row of anybody's ledger.

**The organization's own directory, `org-<id>`, is on Turso too.** It is an ordinary database every
member's machine keeps a replica of, and its rows are the sync engine's. This API touches it three
times (effort 828):

- it creates it, once;
- it mints over it for a machine that joins an organization the group already holds
  (`setup::connect_existing`, requirement 14), as a first run mints over the database it just made;
- it deletes it when the owner deletes the organization (`removal::delete_organization`,
  requirement 18), after every `ws-` database the directory names. *Never run* carries that as the
  third reason to delete.

### What it needs

**The shipping application needs one thing, a consent.** The owner grants the application authority
over a group of their own account in the browser, the token is filed in the keyring, and the
organization slug is discovered once through the MCP server (`turso/discovery/`). Nothing is typed
and no environment variable is read.

The live tests have no browser, so they read three values from the environment:

| | |
| --- | --- |
| `TURSO_CONSENT_TOKEN` | the Platform API token a consent produced, read out of the keyring for the run |
| `TURSO_ORG` | the organization slug the paths are built from |
| `TURSO_GROUP` | an existing group the databases are created in |

`apps/desktop/.env.example` names them, beside `RENTABLE_LIVE_TURSO=1`, which arms the run. The
tests that provision through `database/test/workspace.rs` (the older `losing_writer` four and the
workspace migration's) read the token as `TURSO_API_TOKEN`. **The token is the human's to rotate: do
not print it, do not commit it, and do not assume it is the one production uses.**

### Who calls it

There is no CLI in this repository's path. Everything is HTTP, against `https://api.turso.tech`, with
`Authorization: Bearer <TURSO_API_TOKEN>`. There are two callers, and one ships:

- `apps/desktop/tauri/src/turso/platform/` ships. It spends the token a browser consent filed in the
  keyring, on the customer's own account.
- `apps/desktop/tauri/src/database/test/workspace.rs` is `#[cfg(test)]` and `#[ignore]`d. It makes and
  destroys a database per test, so two replicas have something to diverge against and the migration's
  live test in `organization/lease/apply.rs` has a server to run the whole tail on.
  [[rules/testing]], under *Tests that reach a live remote*, bounds it.

A deletion takes an intent the caller states, rather than being a method that merely exists.

### The calls

```
POST   /v1/organizations/{org}/databases
       {"name": "ws-<workspace id>", "group": "<TURSO_GROUP>"}

POST   /v1/organizations/{org}/databases
       {"name": "copy-<id>-<label>-<unix s>", "group": "<TURSO_GROUP>",
        "seed": {"type": "database", "name": "<the database copied>"}}
                                            desktop only; the copy before a change of shape

POST   /v1/organizations/{org}/databases/{database}/auth/tokens?expiration=3d&authorization=full-access

DELETE /v1/organizations/{org}/databases/{database}

PATCH  /v1/organizations/{org}/databases/{database}/configuration
       {"delete_protection": true}          desktop only; on at create, lifted before a delete
GET    /v1/organizations/{org}/databases/{database}/configuration
```

They answer:

```json
{ "database": { "DbId": "…", "Hostname": "ws-….turso.io", "Name": "ws-…" } }
{ "jwt": "…" }
{ "database": "ws-…" }
```

- **`Hostname` has a capital H**, and so do the other two. Both clients read either spelling, because
  a change to it would be a silent total failure of the one route that creates a workspace.
- **The hostname carries no scheme.** `libsql://` is put before it where it is used. That URL and the
  one the sync client takes are the same string, confirmed by the decision 11 prototype.
- **`authorization` is `full-access` or `read-only`, and nothing finer.** Decision 01 found that the
  fine-grained flags the CLI documents are not on this endpoint.
- **A create takes no protection field**, so on the desktop the protection is a second request made
  inside the create.

### How long a token lasts

`expiration` takes Turso's own spelling, `2w1d30m`. It defaults to `never`, which is never what this
repository wants.

**Hours are written in minutes** *(checked 2026-10-05, effort 851, requirement 11)*. The create-token
page documents the spelling by that one example and lists no units, so it confirms `w`, `d` and `m`
and not `h`. A `1h` token minted live on 2026-09-11 was accepted, but nobody read its `exp - iat`, so
whether `h` means an hour was never measured. A link's credential, which `invitation::make_link` mints
on the owner's machine to die with the link, is therefore written by
`invitation::LinkLifetime::turso_expiration` as `<n>d` for whole days (`3d` was measured exactly,
below) and as `<n×60>m` under a day, `300m` for five hours. The other `1h` mints in the code are tests
and copies, and were left as they are.

### A copy before a change of shape

*Added 2026-09-27 (effort 838, requirement 13).* A create with a `seed` makes the new database from
the one named. The source has to be on the account, and the copy goes in the same group.
`TursoPlatform::copy_database` in `platform/live.rs` makes it, turns delete protection on as
`create_database` does, and removes a copy it could not protect. `backup::remote_copy` calls it before
the owner's machine upgrades the organization, and before a pending migration changes a workspace,
where the machine holds the owner's account.

`backup::remote_name` names it: `copy-`, the first eight characters of the database's id, the label
and the second. It is at most 40 characters, so the hostname's first label, `<name>-<slug>`, stays
within DNS's 63 with room for the slug. It never begins `org-` or `ws-`, so
`setup::held_organization_id` does not read it as an organization.

**Every copy counts against the owner's database quota, and nothing here removes one.** They are
protected and kept, and the owner removes them on the account.

## Traps

Comments in the code call this section *Failure handling*, its earlier name.

### What a refusal means

Every failure becomes a typed `workspace_unavailable` refusal. Turso's own message goes to this
process's log and never to the caller: it names a database and sometimes an organization, and the
caller is asking about a workspace. **A 5xx or a dropped connection is a 503 saying try again; a 4xx is
a 502 saying it will not help**, because a 4xx is Turso refusing on purpose and no number of attempts
changes that.

- **A group that does not exist** fails the create. `TURSO_GROUP` has to name a real one.
- **A name already taken** fails the create. Names are `ws-<workspace id>`, so the id was reused, which
  is a defect here and not a Turso problem.
- **A quota exceeded blocks the databases outright**, unless overages are enabled (decision 01).

### Migrations cannot go through a sync connection

`0003` drops and renames its tables, and the push that follows fails with `no such table:
main.complex`, measured 2026-08-20 against a live account. That is not a defect: a replica receives
the schema as pages. It means a replica is no way to install a schema, so every runner here applies
over the pipeline endpoint, `organization/lease/apply.rs` and #552's tests alike.

### Revoking is per database, and total

`POST /v1/organizations/<org>/databases/<name>/auth/rotate` invalidates every token ever minted for
that one database, and the group-level rotate does the same for every database in the group. There is
no per-token revocation, so rotating cannot remove one person without cutting off everybody on that
database. That is why the desktop removes somebody by declining to renew, and rotates only on a
lock-out (`apps/desktop/tauri/src/organization/member/removal.rs`).

Seen live on 2026-09-12: a token minted before the rotation is refused on its next request with
`401 {"error":"Unauthorized: \`unauthorized access attempt on database: invalid JWT token: role was
invalidated after token was issued\`"}`, and one minted after it lands.

### A consent's own token can stop being accepted

Turso then says `401 {"error":"invalid api token"}` *(added 2026-10-06, effort 851, after review round
two)*. Seen on the human's machine that day: the owner's link mint for their organization
(`invitation::link_credential`, spending the organization's own consent at `org:<id>`) was refused with
exactly that. It came a short while after the owner granted a second consent on the same Turso account
in an add-organization walk, which the record shows as a `pendingTursoOrganization` with no
organization made from it.

| What is known | How |
| --- | --- |
| the token did not lapse, and there is nothing to refresh it with | `GET https://api.turso.tech/.well-known/oauth-authorization-server`, fetched 2026-10-06, lists `grant_types_supported: ["authorization_code"]` and no revocation endpoint; effort 819's `one-real-consent` read no `exp` claim and no `refresh_token` or `expires_in` in the answer |
| the sentence means Turso does not accept that bearer | a well-formed JWT Turso did not issue, sent 2026-10-06 to `POST /v1/organizations/<org>/databases/x/auth/tokens`, answers `401 {"error":"invalid api token"}`; a malformed one answers `401 {"error":"token contains an invalid number of segments"}`. No credential of the human's was sent |
| the application did not file a wrong token | every token the desktop files came from Turso's own token endpoint, and the only writes to `org:<id>` are the moves after a create, a connect or a reconnect; none ran for this organization after the second consent. A token Turso issued over another group would answer a 403 about scope, not this |
| **inferred, not measured**: a newer consent on the same account retires the older one | Turso's MCP page says the consent "mints the scoped token" on the dashboard (<https://docs.turso.tech/integrations/mcp>), registration answers every caller with one fixed `client_id`, and token names are unique per user ("token names are not unique across users in an organization", <https://docs.turso.tech/api-reference/tokens/revoke-organization>). A dashboard that names the minted token after the client would replace the earlier one. The owner revoking it by hand in the dashboard would look the same from here |

What the desktop does, whichever reading holds:

- **The refusal lets the consent go.** `consent_no_longer_accepted` in `platform/mod.rs` reads that
  status and that sentence and nothing broader. `platform/live.rs` forgets the organization's own token
  and answers `TursoConsentLost`, which tells the owner to connect Turso again from the organization's
  settings. The state then reads `holdsTursoAuthority` false, so the connect card is there. The record
  keeps its Turso organization and group, and a reconnect moves the next consent in.
- **A setup's pending consent refused the same way answers `ConsentNeededAgain`** and is not forgotten
  there, since it and its Turso organization go together.
- **A newer consent is handed to the organization it covers.** Once a setup or a connect learns which
  Turso organization and group a consent is over, `setup::share_the_consent` files it as the own
  consent of every held organization recorded over the same slug and group, before anything can refuse
  the run. Only the same group: a consent is scoped to the group picked on the screen and could not
  mint over another group's databases.

**If the inference holds, two organizations of one owner on two groups of one Turso account cannot both
stay connected**: the second consent retires the first, and the first reads as not connected the next
time it is spent. Measuring it costs two consents and a mint on a real account, and is the human's call.

### A missing database answers with a string

`turso` 0.8.0-pre.7 carries no variant for a remote's answer, nor does 0.8.2, the version locked on 2027-01-01. Every refusal and every transport fault
arrive as `turso::Error::Error(String)`: an HTTP refusal has `status=NNN, body=…` inside it, and a
transport fault has no status at all. `database_is_gone` in `platform/mod.rs` reads a `404` out of that
text, which is how a machine learns that the owner deleted the organization
(`organization/session/forget.rs`, effort 828, requirement 18). `401` and `403` are the credential's and
never that. Pinned on 2026-09-16 in `organization/session/forget.rs`, against a loopback server
answering each.

**What a database deleted on this account really answers has not been run**, because running it means
deleting one. If it is not a `404`, a machine keeps what it holds and the person disconnects by hand,
which is the direction that mistake should fail in.

### Delete protection has already failed to hold once

**Treat it as a barrier against a stray delete, never as a guarantee, and build no cleanup path on it.**

- **It refuses, and names the group.** A `DELETE .../databases/<name>` on a database whose own
  `delete_protection` is `false` answered `403 {"error":"group rentable is delete-protected and cannot be
  deleted"}`, measured 2026-08-18. The group on this account is protected. Turning that off changes the
  human's account and is theirs to do.
- **It then did not refuse.** On 2026-08-20 thirty deletes into this group succeeded, while both attempts
  to lift the protection answered 404. The group read `true` at 05:48, `false` at 05:53, and `true` again
  on 2026-08-23. Either a 404 applies the change while reporting that it did not, or the 403 is narrower
  than it was read on 2026-08-18. Neither has been tested.
- **Both 404s came from a guessed path.** `PATCH .../groups/{group}` is not a route. The documented ones
  are `PATCH /v1/organizations/{org}/groups/{group}/configuration` for a group and
  `PATCH /v1/organizations/{org}/databases/{name}/configuration` for one database.
- **The database's own path works.** Run live on 2026-09-11 at the human's request: effort 819's
  `platform.rs` created `t819-05-18d450c2cbb1d764` in group `rentable` with a group-scoped token from a
  consent, set `delete_protection` to `true`, read it back as `true`, minted a `1h` token, set it to
  `false` and deleted the database, in one run. The grant that sets the protection can lift it, which is
  why it is no guarantee. **The group's path is still untested.**

### A live run costs, and leaves databases behind

It creates a real database, is billed, and counts against the quota: the free tier permits 100. **It is
the human's call**, the same standing rule as pushing.

The tests that provision through `database/test/workspace.rs` add one each per run, named
`t552-<case>-<nonce>`: #552's four `losing_writer` tests, and effort 838's `migration_live`, whose case is
`t32`, so five when every one is run. #572's add two, named `ws-<uuid>` like any other workspace. Nothing
in this repository can remove one from a delete-protected group, so watch the count.

It does not only climb, though. The Platform API token can remove any database, and a script holding it
did. On the morning of 2026-08-20 an audit found thirty: `gate-11`, seventeen `t552-*`, eleven orphan
`ws-*` whose control-plane records no longer existed, and one real workspace. Asked which should go, the
human answered *delete everything, we will start over*, and ran `wipe-turso.mjs` by hand from
`apps/control-plane/`. It was written for that one run and never tracked. It printed:

```
delete_protection -> false: 404
deleted 30, failed 0
delete_protection -> true: 404
delete_protection now: false
remaining: 0 (none)
```

Counted on 2026-08-23, before that day's run: one database,
`ws-c8aa62a6-d4ea-45a6-a317-d2ca2530dd46`, and the group's `delete_protection` read `true`. The two named
here on 2026-08-18, and everything #552 and #572 had left, were gone.

## Never run

- **Do not delete a database this process did not just create, unless a human deleted the
  workspace in the interface.** A workspace's database is somebody's ledger, and nothing else is a
  reason to call it. **On the desktop the rule is a type**: `platform/`'s `delete_database` takes
  a `DeletionIntent`, and its variants are exactly the reasons named here, an owner deleting the
  workspace in the interface now, and a database this process just created and could not finish
  making into a workspace. Every live test removes what it provisioned by the second intent.
  **A third reason arrived on 2026-09-16 with effort 828's requirement 18**, and it is the owner
  deleting the whole organization in the interface: `OrganizationDeletedByHuman` removes every
  `ws-` database the organization's directory names and then the `org-<id>` directory itself, on
  the owner's own account, after their password has opened their own vault.
- **Do not delete `control-plane` or `control-plane-live-test`.** They are the retired control
  plane's, one holding every account, workspace, membership and session it decided on and the other
  what its live test wrote into; the application is gone and the databases are the human's. No
  code path in this repository may delete either, and `delete_database` cannot reach them anyway:
  every caller removes something it just created or a workspace a human deleted. **The group's delete protection is not the guarantee here.**
  A script holding the Platform API token cleared all thirty databases out of this group on
  2026-08-20, and these two would have gone with them.
- **Do not rotate or revoke the Platform API token.** It is the human's, and revoking it stops
  every mint.
- **Do not run a live create or mint against the human's account without being asked to.**

## What has been checked

The tests in `turso/platform/live.rs` run the port against a scripted server, and pin the path, the
credential, the query parameters and the shape read back. The rest was run live, at the human's request:

| When | What it settled | How it shows |
| --- | --- | --- |
| 2026-08-18, one database made, a token minted, a delete tried | `Hostname` really is capitalised | the client read it |
| | the hostname carries the org slug | `ws-<uuid>-<org>.aws-eu-west-1.turso.io` |
| | a `ws-<uuid>` name is 39 characters | inside the 64 cap |
| | `expiration=3d` gives exactly three days | the token's `exp - iat` is 259200 |
| | a token is scoped to one database | its `id` claim is that database's id |
| | a delete-protected group refuses to delete its databases | a surprise: see *Traps* |
| 2026-08-20 | the whole shipped migration set applies over the wire | `0000` through `0003_serious_synch.sql`, identity rewrite included, leaves `TEXT` keys throughout and no `idmap`. The desktop's live workspace test applies the same set now |
| 2026-08-23 (#757), which made the retired control plane's `control-plane` and `control-plane-live-test` | `expiration=52w` is accepted | the token's `exp - iat` is 31449600, exactly 364 days |
| | a token for a database that is not a workspace is scoped like one | its `id` claim is that database's `DbId` |
| | a remote honours an interactive transaction | a `db.transaction()` that throws leaves none of its writes |

## Where the docs are

- The API: <https://docs.turso.tech/api-reference>
- A create, and its `seed`: <https://docs.turso.tech/api-reference/databases/create>
- A token, and its `expiration`: <https://docs.turso.tech/api-reference/databases/create-token>
- Plans, roles, and ways that are closed: [[notes/turso-account]]
