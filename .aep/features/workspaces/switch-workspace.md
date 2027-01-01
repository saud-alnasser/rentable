---
iteration: v0.14.0
proof: `apps/desktop/src/lib/workspace/tests/menu.svelte.test.ts` "the menu is the held workspaces with the open one checked, a separator, and manage", `apps/desktop/src/lib/startup/tests/running.test.ts` "switching workspaces drops what was drawn, opens the chosen one, and runs the stages to ready"
---
# Move from one workspace to another

The menu at the top of the side bar lists the workspaces you are in. Choose one and it opens, with nothing left on screen
from the one before.
