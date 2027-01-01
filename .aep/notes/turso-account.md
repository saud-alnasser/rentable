---
when: somebody proposes roles, sign-in or members through Turso itself, asks what a Turso plan allows, or the owner's Turso account or group changes hands
checked: 2026-09-13
source: efforts 819 and 826, from Turso's documentation and OpenAPI file, and one real consent on 2026-08-30. Plans and prices change, so read them again
---
# What a Turso account allows, beyond the calls we make

[[notes/turso]] has the calls the app makes. Here is what was looked up when its design was chosen.
"Documented" means read, never run.

## Ways that are closed

- **Roles per table through an outside identity provider (JWKS).** Turso can enforce them, and it would
  end the handing out of credentials. It took only Clerk and Auth0, and each customer would depend on a
  service registered with one of them. The app needs no such service on purpose.
- **Roles per table without one.** Documented for tokens made by the command line or through JWKS. The call
  the app uses mints `full-access` or `read-only` for a whole database.
- **Making the Turso group for the owner.** A token scoped to a group can't create, delete or transfer a
  group, whatever its scopes, and can't reach the member routes. The owner makes the group in the dashboard.
- **Testing the consent without a person.** The authorize address answers everything, a wrong client or a
  hostile redirect too, with the same 307 to the login page. Only a person granting one tells.

## Members and plans

- Free and Developer allow one group. Inviting people starts at Scaler, with no price per seat.
- Free: 100 databases, 5 GB, 500 million rows read, 10 million written and 3 GB synced a month.
  **Its point-in-time restore reaches back one day**, and that restore is the app's answer to deleted rows.
- Turso checks a person's role on each call, apart from the token's scopes. Its documentation says that
  minting a token for a group needs an admin or the owner.
- Never tried: what the consent shows a plain member, and whether its token appears in
  `GET /v1/organizations/{slug}/api-tokens`, where tokens can be revoked one by one.
- Turso publishes nothing for or against an app whose users each bring their own account. Its terms allow
  use for one's own purposes, which fits an owner running their own.

## When the account changes hands

Handing over ownership in the app is in [[notes/desktop/organization]]. On Turso's side, all documented only:

- A second admin of the Turso organization can grant the consent.
- A group can move to another Turso organization that the person owns or administers. Database addresses and
  tokens go on working. The consent does not: it is tied to the group and is revoked when the group is
  deleted or moved, so the new owner connects again.
