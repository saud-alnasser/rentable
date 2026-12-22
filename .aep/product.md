---
use-when: "starting a vision or an effort, to judge it against what the product is for its whole life"
---

# Product

A desktop application for people who rent out property and have to know who has
paid, who has not, and which contracts are ending. It works with no network, in
Arabic and in English, and the records sit on a Turso account the owner holds.
[README.md](../README.md) describes it as shipped.

# Pillars

- **It works offline.** After the first run, signing in, reading and writing
  need no network. Changes sync when one comes back.
- **The owner's data stays on the owner's account.** There is no service of ours
  in between, and nothing collects diagnostics.
- **The app never shows something false.** A figure it cannot stand behind is not
  drawn as if it could.
- **A team shares it safely.** Each member reaches the workspaces they were
  granted and does what their role allows.
- **Arabic and English, light and dark, are equals.** A screen that reads in only
  one of them is broken.

# Core rules

- The application has users. A change to stored data carries what is already
  there across to the new shape: nobody sets up again, and no replica is dropped.
- A credential never leaves the Rust side.
- A read or a write goes to the local replica, never over HTTP.
- What a person just did to their data can be undone.

# Non-goals

- A web or phone version.
- A server or an account system of ours.
- Google Drive sync, retired in August 2026.

Changes to this page are rare and the human's call: an agent proposes one in
its report and never edits the page itself.
