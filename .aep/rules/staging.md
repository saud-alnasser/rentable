---
use-when: "a job's `needs you` holds a check the owner makes by looking at the interface, or a job holding one is handed over"
---

# Rule: an on-screen check is handed over staged

This rule tightens what a job leaves in its `needs you`. A check the owner makes
by looking at the interface (how something reads, where it sits, what opens, what asks first) is
not handed over as a sentence to go and find in the running app. It is handed over as staged
states the owner steps through, already entered and looked at by the run. How staging works and
how a state is written is [[notes/stage]].

## Every on-screen check is a state

Each such item gets a state that puts the interface exactly where the check needs it: the
records, who is looking, what the shell answers, and the steps a person would take. One item may
need several states (each form, each appearance of a toast); a state's `look` line says in one
sentence what to look at.

The states are written in the job's own worktree, as one untracked file,
`state/<job>.ts` under `apps/desktop/src/lib/prototype/stage/`. They never enter a
commit, so stage the other files by name while it is there: they are the check's scaffolding, and
the job's tests already hold what is true.

## The run looks first

Before the owner sees anything, `pnpm stage:shots <job>.` enters every state in English
and Arabic, light and dark, and every shot passes. A screen is judged at the smallest window,
640x480, and at the default one; smaller sizes and touch are not supported. Each screenshot is looked at.
There are no tests that compare screenshots, by decision (effort 861). A state that
does not reach its screen is fixed; a screen that shows a defect is a defect, fixed in the job
like any other found one. What each state showed, in each language and appearance, is written in
the job's page, and the `needs you` line points to its state.

## Then the owner gets the window and the list

The hand-off runs `pnpm stage:open` from that worktree, which opens a window (opening it is
not driving the app: the owner steps through it), and gives the list: each state's number on the
bar, its label, and what to look at. The state file is removed once the owner has looked.

## Mock data only

Staging never reads or writes the owner's database, credentials, session or sync: no command the
interface sends reaches the shell but the window's own, and the shell it opens in runs under an
identifier of its own, so none of the app's directories or data are its. A state reaches its
screen through mock records, host answers and on-screen steps, never through real data or a flag
product code reads. A check staging cannot
show (what [[notes/stage]] lists under *What it cannot show*) stays in `needs you` as a
check in the running app, saying why it is not staged.

## Not variant judging

Variants go on the switcher ([[rules/module-layout]]) for the human to pick between, on real
query data. Staging shows the one built interface in one state each; it is for checking what was
built, not for choosing what to build.

*Why: the owner asked to see, after each piece of work, the visible parts that need a look, by simply
stepping through them, on mock data that reads as the real data would and never touches it (effort
861, requirements 11 and 12).*
