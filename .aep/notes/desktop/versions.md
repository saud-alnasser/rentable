---
when: changing how machines on different versions share one workspace, or proposing another way for an upgrade to run
checked: 2026-10-07
source: effort 857, its plan and its research into how other synced apps do it; effort 851 for the separate tables
---
# Why versions work the way they do

How it works is in [[notes/desktop/persistence]], [[notes/desktop/organization]] and [[rules/migrations]]. These are the ways that lost.

- **A newer app that runs on the older tables until somebody upgrades.** Drizzle names every column in every select, insert and
  `returning`, so one missing column fails the whole query. Each query would need two forms, in every release.
- **A list of abilities in each database**, as Git does with its extensions. It has to be checked everywhere, and drifts from
  the code.
- **An upgrade that runs by itself once every machine can read the result.** The person who upgrades decides, having seen who is
  stopped. One forgotten laptop would otherwise hold it back for good.
- **Translating newer data back for an older app.** The older app reads only, or updates.
- **Running the organization's upgrade on a replica under a lease.** Another machine's write could land between the steps, so it
  is one transaction at the remote.

**A new fact about a member, a machine or the organization gets a table of its own, never a column on a table older apps write.**
They write a row with `INSERT OR REPLACE` naming the columns they know, which empties the new one. That is why the
signed name, the lock and a machine's version each have a table.

Accepted: an app from before effort 857 that is open during an upgrade judges nothing until it is started again. After going back to
a release before effort 851, the owner connects Turso once more, and the machine remembers only the chosen organization; the files of
the others stay on disk, and a link adds them again.
