# rentable: iteration 29, what is there holds what it says

- becomes: 0.21.2
- agreed: not yet

A draft, put together from open jobs, open pull requests and what the old documents left open. Nobody agreed to its
lines yet. Who uses rentable can trust a search, and what shipped was also tried by hand where only tests saw it.

## must

- [ ] **A search finds only what belongs to the words typed**: a number typed into the contract list no longer lists a contract because an internal number of its tenant happens to hold those digits

## may

- [ ] **The parts it is built from are up to date**: the ten waiting updates are taken in or turned down (#93, #806, #849, #850, #864, #866, #867, #868, #869, #870). TypeScript 7 (#93) waits until the lint tool accepts it

## not in this iteration

- New features: none was asked for since 0.21.1

## limits

- No stored data changes its shape
- Nothing is put out without the person's yes

## next

Where a line has no name, the project's own old documents said it.

- A national ID typed into the contract list finds the contracts of its tenant (found 2027-01-01)
- The Arabic word for a contract's status or interval finds it, as the English one does (found 2027-01-01)
- Settle whether a contract's tenant may still change once payments exist: the app allows it, a note said it did not (found 2027-01-01)
- When two machines change the same thing apart, somebody is told which change was lost (found 2027-01-01; today nobody is)
- See whether the "needs reconnect" state can still come up: nothing seems to set it any more (found 2027-01-01)
- Changing a contract's units is saved whole or not at all: it is written one by one, so a failure halfway could leave half (read in the code, not tried)
- Statuses are worked out again in one write instead of record by record
- A contract's page shows which contract it renews, and which one renewed it
- A record's history says who did it, not only what and when
- Try by hand: printing and saving a PDF on a Mac and on Linux
- Try by hand: a printed refund voucher
- Try by hand: signing out a second real machine while it is offline, and while it is closed
- Try by hand: exporting a workspace that this machine never opened
- Try by hand: an update that installs itself on quitting, on Windows
- Try by hand: a data upgrade on a throwaway workspace with two machines
- Walk the settings and the record cards in Arabic, in dark, by keyboard alone and with reduced motion

## someday

Money:

- Expenses of a complex or a unit, VAT, and reports
- Deposits held apart from the payments
- Late fees, grace periods and rent for part of a month
- A debt paid in agreed parts, and cheques with a future date
- Money stored in whole halalas; it changes every stored amount
- On a receipt: the amount in words, Hijri dates, a letterhead
- Several receipts printed at once
- See whether a reminder was already sent
- A PDF saved without a dialog on a Mac

Lists and records:

- Mark a contract as "will not renew", so that it stops asking for attention
- Change the cycle, the tenant or the units while renewing
- A closed form keeps what was typed
- Files attached to a record, such as the scan of a cheque or a transfer
- A full copy of a workspace that can be put back exactly as it was
- Save a set of filters, or share one
- Change one thing on several records at once
- Fold a group of a long list away
- Shorten or export the history
- Open where one left off at launch

Organization:

- Somebody leaves an organization by themselves
- Lock a member by hand
- See who changed a role or a permission, and when
- Permissions that reach only one's own records
- Get an organization back when its owner is gone without handing it over
- Move an organization to another Turso account
- A setting that holds for the whole organization, such as the days of ending soon
- Rename a workspace, and see its sync, without opening it
- A colour or a symbol for a workspace

Signing in and safety:

- A second factor
- A session that ends by itself after a time
- A signed count of sign-outs in a row of its own, only if today's limit hurts
- An email address on an account
- A locked member's credential that can only read

Updating:

- Put a copy from before an upgrade back from inside the app
- A lowest allowed version, with a date, in the release
- Drop the move from releases 0.12 to 0.15 once nobody needs it

Look and inside:

- An accent colour of one's own
- Release notes drawn with their formatting
- Easier by keyboard and screen reader: status icons may each stop the tab key, and a confirmation's text isn't tied to it (read, not tried)
- From the review of 2026-10-09, not checked for being done since: one style of form validation, page titles and headings, loading of the unit panes, what the log leaves out, indexes, test speed
- More languages than Arabic and English
- Pull requests tested on Windows and macOS too, and the live Turso tests run by a workflow
- A check for packages nobody uses, more tests for the design parts, and staging for the sign-in screens
- Labels in sentence case instead of lower case
- Ctrl+N tried on a Mac and on Linux
- More than 53 permissions, which needs another way to store them
- The list of permissions in Rust made from the one in TypeScript
- The app's own blocks moved into the design package, and a page to look through its parts
