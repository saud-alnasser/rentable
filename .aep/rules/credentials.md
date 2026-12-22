---
paths:
  - apps/desktop/tauri/src/credential/**
  - apps/desktop/tauri/src/machine/**
  - apps/desktop/tauri/src/sync/**
  - apps/desktop/tauri/src/turso/**
  - apps/desktop/tauri/src/organization/**
  - apps/desktop/tauri/src/upgrade/**
  - apps/desktop/src/lib/sync/**
  - apps/desktop/src/lib/organization/**
use-when: "a credential this application holds is being stored, refreshed, or handed to somebody"
---

# Credentials

## Client boundary

**Every network call that spends a credential, and every credential, stays in Rust.**

The Turso consent's PKCE verifier and code exchange, the Platform API token it produces, a
member's vault and the keys it unseals, and a workspace's sync token all live behind the Tauri
boundary. No credential crosses to TypeScript, and no command hands one over.

*Why: the credential boundary and the network boundary have to be the same boundary — where they
differ, the gap is exactly what an incident occupies.*

**Where a credential is kept, it is kept through `credential/`, and that module is private to the
crate.** `credential::CredentialStore` is a port with two adapters: `Os`, the operating system's
store, which `lib.rs` manages at launch before any plugin, and `Memory`, which each test builds
for itself. A command that files, reads or forgets a credential takes the store as managed state
(`tauri::State<Credentials>`) and hands it down; it never hands back what the store answered. The
trait is `pub(crate)`, so a command that takes it is `pub(crate)` too, and nothing outside the
crate can name it. Service names, account names and what is filed under them are data on installed
machines and do not change with the code that reaches them.

**This is the rule for every credential the application holds**
([[efforts/a-workspace-follows-its-user/spec]], decision 09). The workspace's sync token is a credential
and lives on the same side of the same boundary, for the same reason.

**What crosses is facts *about* a credential, never one.** `OrganizationState` carries whether
this machine holds the Turso authority and `OrganizationSession` carries a member's identity (their
id and username), their role (its kind, id, name and rank), their override, their effective
permissions, the workspaces their grants reach, the owner's username and whether an offer of the
organization stands for them; the side that draws a screen needs those facts and needs nothing
else. **Nothing about a certificate crosses**: not its id, its key, its ceiling or its issuer
(effort 838). `OrganizationState` carries
the organizations this machine holds, each with whether this machine holds that organization's
Turso consent (`holdsTursoAuthority`), and which is selected; the session also carries whether the
member is locked (effort 851).

**Two things cross that look like credentials, and the specs that made them sanction both.**

- **The link**, as a string in both directions, because a person sends it.
- **Its six-character code**, once, out of `invitation_link_make`, because the person who reads it
  out on a call is on the other side of the boundary. Nothing hands either over a second time, so a
  fresh code means a fresh link.

Neither is a key, a token that reaches a ledger, or the Turso authority. No generated password crosses. A
third thing that looks like these two is a finding, not a third exception.

### What a link is worth to whoever finds it

**No link carries a legible credential** ([[efforts/828-the-link-needs-a-code-and-the-settings-area-guides/spec]]).
There are two kinds, `HalfKind::Invitation` and `HalfKind::Machine`: the first invites a person,
the second connects another machine of an account no machine is signed in on. Each seals a grant on
the organization database and, where it opens a vault, the password that vault was made under. The
key is derived by Argon2id from the code, salted with the link's own thirty-two byte secret, with
the link's kind, its row and the moment it lapses bound as associated data. What stands between a
found link and the directory is thirty-two to the sixth guesses at Argon2id.

- Reading a link is a decode and reaches nothing. The code is checked by being used, never
  compared, and lives as long as the link.
- **The maker chooses how long it lasts**: one hour to one week, three days unless changed
  ([[efforts/851-the-way-out-the-password-fields-and-the-organizations-name/spec]], requirements 10
  and 11). A spent, lapsed or revoked link is refused before the machine records anything.
- **An owner's link dies with its credential**: the owner's machine mints a token Turso itself
  expires at the link's lifetime. An owner offline cannot make one, and the act is refused.
- **A manager's link seals the manager's own four-week grant**, since that machine holds no Turso
  consent to mint with. The grant outliving the link is the risk the spec accepted.

**The links waiting to be opened are listed and revoked, and only facts about one cross.**
`invitation_link_list` answers whom each is for, what opening it does, who made it, when it was
made and when it lapses, with the row's id, which `invitation_link_revoke` names. The link's text,
its code, its secret and the sealed payload never cross. The id opens nothing by itself.

**A password reset makes no link.** `invitation::account::unset_password`, held to `resetPassword`,
takes the password away and reseals the account's grants; an ordinary link then asks the person to
choose a new one.

**The owner's way back is the Turso account.** An owner whose every machine is gone repeats the
consent and signs in with their own username and password, so no recovery copy has to be kept where
a finder could read it.

## Transport testing

**A transport is tested against a real local HTTP server**, `sync/test/server.rs`, and never
against a mocked transport trait: a mock tests its own idea of HTTP, so the serialisation and
status handling that actually break are never exercised. Every request to Turso is tested that way:
the consent, the Platform API, the MCP lookup, a workspace's pipeline and the sync engine's own.

A test that reaches a live service is a declared exception, and
[[rules/testing]] counts them under *Tests that reach a live remote*. Read that section before
writing one.
