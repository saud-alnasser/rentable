---
iteration: v0.12.0
proof: `apps/desktop/src/lib/design/tests/delete-and-confirm.test.ts` "puts back a tenant with no contracts", `apps/desktop/src/lib/undo/tests/move.test.ts` "takes the change back, and the announcement of that offers to apply it again", `apps/desktop/src/lib/undo/tests/key.test.ts` "ctrl or command with z takes a change back"
---
# Take back what you just did

Adding, editing, deleting, renewing, ending a contract and changing its units can each be undone and done again, from
the message that reports it or with Ctrl or Cmd and Z. It lasts while the app is open and you stay in the same workspace.
