---
when: a change touches what a link carries, its six-character code, how long either lasts, or what somebody who finds a link can do
checked: 2027-01-01
source: effort 828, its research on what a link exposes and what a code can bound; compared with `organization/invitation/` and `organization/setup/mod.rs`, nothing measured again
---

# Links and codes: what they protect, and what was turned down

The rule is in [[rules/credentials]], under *What a link is worth to whoever finds it*; how it is built is in the head
comment of `apps/desktop/tauri/src/organization/invitation/link.rs`. This is why it has to be that way.

## What a readable credential in a link gave away

Nothing in the organization's database can be read without a credential, so a link has to bring one. Before effort 828
it stood in the link readable, read-only and without an end. Whoever found an old link in a chat could download the whole
directory and guess every member's password on their own computer, as fast as they liked. No server slows that down, so
only the strength of each password stood in the way. That is why the credential is sealed, and why a password has a
minimum length (`MINIMUM_PASSWORD_LENGTH`).

## What the code does, and what it can't

- Six characters from 32 are about 1.07 billion codes, 30 bits. Each guess costs one Argon2id pass (256 MiB, 3 rounds).
  **That cost is the protection, not the clock**: making it cheaper, or the code shorter, weakens every link.
  How long all the guesses take on today's hardware was never measured.
- A wrong code simply doesn't open the seal. Nothing compares or stores the code, so a changed app has no check to skip.
- A lapsed link doesn't take back a credential that somebody already unsealed. Only the credential's own end does.
  Turso can't withdraw one token, only all tokens of a database at once, and the organization's database is never
  rotated: the remaining members fetch their renewed access from it.
- Only the owner's machine can have Turso make a token that ends with the link. Anybody else's link seals their own
  four-week access.

## Turned down, with the reason

- **A short-lived credential left readable:** only the owner could make one, and it leaks for as long as it lives.
- **A code that runs out after ninety seconds:** every fresh code means sending the link again, and somebody guessing on
  their own computer isn't held up.
- **Fetching the sealed credential from the database once the code is typed:** reading that row already needs the credential.
- **A code from a clock, as authenticator apps have:** the joining machine would have to hold the secret it protects.
- **The app only checking the code:** a changed app leaves the check out.

## Accepted

The row behind a machine's link, and the list of connected machines, carry no signature, since a plain member signs
nothing. Somebody who can write to the database can therefore spoil a link or bring a used one back. That gives no
access: the machine lands at sign-in and still needs the account's password.
