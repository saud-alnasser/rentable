---
when: changing how a password opens a vault, its Argon2id cost or its failures, or judging a proposal for a recovery key, a second factor or faster sign-in
checked: 2027-01-01
source: effort 819, its threat model of the vault, and effort 824; compared with member/vault.rs, setup/mod.rs and session/signin.rs. The times are from 2026-08-30
---
# What the vault defends, and what it does not

[[notes/desktop/organization]] says what a vault is, and `member/vault.rs` how it works. This is the
threat model those comments name: what the design rests on, and what would break it.

## Who attacks, and what each gets

A credential covers a whole database, so every member can read every row of the organization's:
each ciphertext, salt, cost and public key. Assume every attacker has them.

- **A reader of the database**, Turso and a removed member included: an offline guess at a
  password, and nothing else.
- **A member, a manager too**: what their own password opens. That is why a reset can only restore the
  workspaces that the person resetting can reach.
- **Somebody who found a link**: nothing without the code read out beside it.
- **Somebody at a machine that is signed in**: everything that session has. Not defended.

## The only defence is the cost of a guess

Guesses run on the attacker's hardware, so no counter or delay in the app slows them. What helps is
the twelve-character floor (`MINIMUM_PASSWORD_LENGTH`) and Argon2id (`SHIPPING_KDF`).

- **Memory is what counts.** 256 MiB a guess is what keeps graphics cards out. Lowering `m` weakens it
  most; lowering `t` costs less.
- Measured on a fast 16-core desktop: 257 to 273 ms in release, 4.7 s in an unoptimized build. Hence the
  `opt-level = 3` for `argon2` in `Cargo.toml`.
- **The wall derives one key per member until the name fits**, since usernames are sealed. Forty members
  would be about ten seconds at worst. An index or a hash of the name would be faster and was left out on
  purpose: it would let any reader test names. A remembered key makes the wall rare.

## Accepted limits

- A member can delete rows, and can read their own workspaces outside the app.
- Row counts, times and the number of members are readable. Only the named columns are sealed.
- Scrubbing keys from memory doesn't stop a debugger, a core dump or swap.
- Turso withholding the database is not covered.
- The session epoch is unsigned. If that ever hurts, the way out is a row of its own, signed and merged by
  the highest number. That changes the data model.

## What would break the design

- a copy of a vault, or a key that opens several: a recovery key, an organization-wide key
- a stored value that a password is compared with: a changed client skips the comparison
- a cost fixed in the code: raising it would need a migration
- a wrong password that fails differently from a damaged row
- signing inside `vault.rs`: a reviewer of one question would think both were checked

## Considered and turned down

- **Sealing the organization key, or the Turso token, into managers' vaults.** It can't be taken back from
  somebody who once held it.
- **The owner's machine handing out credentials on request.** Nobody could work while it is off.
- **Rotating credentials at every removal.** It cuts off colleagues who are offline; the lock-out does it
  where it is wanted.
- **A rising version on signed rows, against replaying old ones.** A new or restored machine doesn't know
  the highest number yet.

**A second factor was left for later, not turned down.** Without a service it is a secret on one device, and
then the password no longer opens the vault on any machine. That has to be answered first.
