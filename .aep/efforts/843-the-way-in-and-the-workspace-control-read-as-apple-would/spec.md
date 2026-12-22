---
status: implemented
title: The way in and the workspace control
---

# Outcome

**A person meeting rentable for the first time sees one calm, confident sequence that looks like
an Apple application, and a person moving between workspaces never leaves the window they are
working in.**

The way in introduces the application, asks one thing per step, shows only what applies, and
moves from step to step as one continuous surface, in both directions and both appearances. The
workspace control names where the person is, lists where else they can go with the current one
checked, and switches in place.

## Scope

- **The way in**: the welcome and the sign-in wall (`startup/component/sign-in.svelte`), the
  first run (`organization/setup/component/{first-run,walk,connect-step,name-step,existing-step}.svelte`),
  the join (`organization/setup/component/{join,connect-screen}.svelte`), the no-workspace screen
  (`startup/component/no-workspace.svelte`), and the loading screen
  (`startup/component/loading.svelte`) where it is the step after the way in.
- **The frame they sit in**: how much of the shell (`shell/component/frame.svelte`, `sidebar.svelte`,
  `startup/component/root.svelte`'s chrome choice) is drawn while signed out.
- **The workspace control**: `workspace/component/{rail-row,menu,locked}.svelte`, and switching
  (`startup/switch.ts`) as far as it decides what the window shows during a switch.
- **The design package's shared surface** (`packages/design/src/lib/block/standalone-surface.svelte`)
  and any block the way in shares, where the new look belongs there rather than in the
  application.
- The English and Arabic strings these read, and the rules that fix how they look
  ([[rules/interface]], [[rules/frontend]]) where a decision here revises them, in the same change.

## Requirements

*The way in*

1. **The way in is one surface that changes step, not a sequence of cards.** The welcome, both
   first-run steps, the join's steps, the password choice, the wall and the no-workspace screen
   share one layout: the application's mark, one title, at most one line under it, the step's own
   controls, and its actions. The mark is on every step, the wall included (*the human, 2026-09-30,
   having taken it off the wall on 2026-08-20*). Moving between steps keeps that layout on screen and changes its
   contents with a short directional transition, mirrored in Arabic and absent under reduced
   motion.
2. **The welcome introduces rentable.** It shows the mark and the application's name and one line
   saying what the application is for, then the two ways in as a pair of equal-sized choices, at
   most one of them prominent, each named by what the person has ("a Turso account", "a link and
   a code") in no more than a label and one short line.
3. **Each step has one forward action**, placed where the reading order ends, carrying its verb.
   Secondary ways out (the consent's "before you connect", the wall's "trouble signing in?",
   forgetting the account) are quiet: a disclosure or a plain text control, never a second
   prominent button.
4. **A step with a position says it once, the same way on every multi-step path.** The first run
   and the join both show where the person is in the sequence, in one treatment shared by both.
   The welcome, the wall and the no-workspace screen show none.
5. **Back is one standard control in one place**, on every step that has somewhere to go (as 824
   requirement 1 decided), drawn as the platform's back symbol, pointing the reading direction's
   way.
6. **Icons appear where they carry meaning, and consistently where they do.** A button carries a
   glyph only when the glyph is recognisable on its own (back, a link, an external page). Fields
   carry no leading glyph; a label names each one. Within one group of controls, all carry an icon
   or none do. *Decided by the human on 2026-09-30, over keeping the glyphs effort 824 added at their
   request: Apple gives field glyphs no macOS source.*
7. **Nothing on the way in is a control that does not apply.** While no one is signed in the
   window shows the way in and the window's own controls; the rail, the workspace control, the
   breadcrumb, search and the shortcut sheet are not drawn. What the signed-out rail reached that
   still applies (the settings a machine has before sign-in: language and appearance) stays
   reachable from the way in through one quiet control. *Decided by the human on 2026-09-30, over
   the disabled rail they chose on 2026-08-20 so that signing in would not look like arriving
   somewhere else.*
8. **The first field of a step is focused on arrival, Enter submits the step, and a field's
   error appears at the field.** No password field is ever filled for the person; a link and a
   code can be pasted.
9. **The loading that follows the way in belongs to it.** After a first run, a join or a sign-in,
   the loading screen keeps the way in's layout and mark, so arriving reads as the last step of
   the same sequence rather than a new screen.

*The workspace control*

10. **The trigger names the open workspace**: its symbol and its name, and nothing that repeats
    what the menu holds. The member count leaves the trigger.
11. **The menu lists the held workspaces first with the open one checked, then one command to
    manage workspaces**, separated from the list. The header that repeats the trigger goes. A
    member who holds one workspace sees it checked and the command; the menu never shows a
    "switch to" group of one without saying it is the only one.
12. **Switching keeps the window.** Choosing another workspace keeps the rail and the titlebar on
    screen, shows progress where the page is as a page loads rather than as the application
    starts, and lands on the same destination in the other
    workspace, or its home where that destination does not exist there. *Decided by the human on
    2026-09-30, over keeping the full loading screen for a switch.*
13. **The control is keyboard-reachable and speaks its state**: it opens from the keyboard, arrow
    keys move through the workspaces, the checked one is announced as current, and focus returns
    to the trigger when the menu closes.

*Both directions, both appearances*

14. **Every screen this effort touches is judged in English and Arabic, light and dark**, on the
    smallest window (640x480) and the default one, with contrast holding for text and focus rings
    in all four.

# Context

**The way in works, and it does not yet feel like the application it leads to.** Efforts 824, 826,
828 and 832 settled what the screens before sign-in do: a welcome with two ways in, a two-step
first run (connect the Turso account, then name the organization with a username and password), a
join by link and code, a sign-in wall, and a no-workspace screen. What they look like was built
step by step alongside that behaviour, and on 2026-09-30 the human asked for it to be redesigned:
"make it more elegant; get inspiration from Apple style".

Read against Apple's guidance
([[efforts/843-the-way-in-and-the-workspace-control-read-as-apple-would/evidence/research/what-apple-does-for-the-way-in-and-the-workspace-control]]),
the screens as they are today:

- **Every step is the same boxed card** (`StandaloneSurface`, `max-w-lg rounded-3xl`, a shadow
  and a ring) dropped in the middle of the window, and a step change swaps one card for the next
  with a zoom. Nothing on screen says this is rentable except the loading screen's mark; the
  welcome is titled "welcome" and says "no organization on this machine yet", a statement about
  the machine rather than an introduction to the application.
- **The signed-out window shows a rail it cannot use.** On the welcome, the walk, the join
  screen and the wall the sidebar is drawn with every destination disabled, the workspace row
  reads "workspace / not available", and the titlebar's search and shortcut buttons are
  `aria-disabled`. Controls that do not apply to the machine's state are on screen at the moment
  a new person is deciding what the application is.
- **Every button carries a leading icon and every field a leading glyph.** The HIG gives field
  icons no macOS source and asks for an icon on a text button only where the icon is familiar;
  the screens use them uniformly because effort 824 found them too sparse, not because each one
  helps.
- **The welcome's two ways in are a primary and an outline button, each with a line under it**,
  stacked full width. Apple presents a choice between equals as equal-sized controls with at most
  one prominent, and keeps the explanation to the length of a label.
- **The steps do not read as one sequence.** The walk says "step n of 2" in a muted line, the
  join screen has no position, the loading screen that follows has its own layout, and the
  no-workspace screen is another card. Arriving takes four or five surfaces that were each
  designed alone.

**The workspace control at the head of the rail carries more than Apple's switchers do, and
switching leaves the window.** Its trigger shows the app mark tile, the workspace name and a
second line counting members; the menu repeats the mark, name and count as a header, lists the
held workspaces as a "switch to" radio group marked by a filled circle, and ends with a
"workspaces" link to settings. Apple's nearest precedents (Xcode's scheme menu, Safari's profile
button, System Settings' sidebar head) show the current context by name and symbol with no count,
mark the chosen item with a checkmark, and put the choices at the top and the one management
command at the bottom. And choosing another workspace runs the whole startup loading screen
(`startup/switch.ts`): the rail and the titlebar stay, but the page is replaced by the startup
surface, the mark and the stage bar, as if the application were launching, for a switch between
two places the person already holds. *Corrected 2026-09-30 by the plan, which read the frame: this
said the rail and titlebar vanished too.*

*Raised by the human on 2026-09-30: "let's redesign the onboarding ui, make it more elegant; get
inspiration from Apple style; also the workspace dropdown on the shell top side; after we finish
it we will amend changes about the settings about it later on".*

## Assumptions

- The rail's signed-out settings entry exists only to reach language and appearance before
  sign-in; nothing else a signed-out person needs lives behind it.
- A workspace's symbol can be the application's mark until workspaces carry one of their own; no
  workspace symbol or colour is added here.
- Landing on "the same destination" in another workspace is decidable from the route alone; a
  record page lands on its directory, not on a record of the same id.
- The Arabic plural of the member count stops mattering here once the count leaves the trigger;
  it is still wrong where else it is read.

# Constraints

- **Behaviour of the way in does not change.** What each step asks, what it does with the
  consent, the vault, the link, the code and the organization database, and the order of steps
  stay as 826 and 828 left them. *Why: those were settled over three efforts at the human's word;
  this effort is the look.*
- **The look is judged on screen before it is built across the way in**
  ([[rules/module-layout]], *Prototype code*): the shared layout, the welcome, one step with
  fields, and the workspace menu are prototyped against the developer database and judged by the
  human before any build ticket is started. *Why: a mock chooses the wrong winner.* *Corrected
  2026-09-30: this said before build tickets are cut; the human asked for the tickets first, so
  ticket 01 is the judgement and every build ticket waits on it by edge.*
- **Apple's guidance first where a behaviour or look is decided**, with the page cited in the rule
  or commit; where it conflicts with what Windows expects (button order, capitalisation) and the
  application runs on both, the plan names the conflict and the choice. *Why: the human's
  standing direction; the research found the two places they disagree.*
- **Custom window chrome stays as it is.** The titlebar and window controls are the application's
  own (decorations off); this effort draws less inside the window, not a different frame. *Why:
  Windows asks apps not to invent window UI, and the frame is shared with every signed-in page.*
- **Offline-first, no new dependency.** Every asset ships with the application; motion uses what
  [[rules/frontend]] already allows. *Why: the way in runs before any network is known to exist.*
- **Accessibility for the person in the worst position.** Every step is keyboard-complete with a
  visible focus ring; colour never carries meaning alone; someone at the wall without a username
  and password can still take the machine out of the organization from it.
- **Primitives are changed by hand, never regenerated** ([[rules/frontend]], *Components*).

# Checks

## What the spec asked for

1. From the welcome, through each first-run step, each join step and the wall, the mark, title,
   description line and action row stay in the same place; stepping forward and back changes
   their contents with a transition that runs the reading direction's way in both locales, and no
   transition runs with reduced motion on.
2. The welcome shows the mark, "rentable", one line saying what it is for, and two equal-sized
   choices; no line on it runs past one line at the default window width.
3. Every step has exactly one prominent button; every other way on or out is a disclosure or a
   text control. *Read 2026-10-01 at the human's word: at most one. A step with nothing to do, the
   join's refusals that end the way and the no-workspace screen of a member who is not the owner,
   offers nothing prominent.*
4. The first run and the join show their position in the same component; the welcome, the wall
   and the no-workspace screen show none.
5. Every step with somewhere to go has the one back control, in the same place, pointing left in
   English and right in Arabic; steps with nowhere to go have none.
6. No field on the way in carries a leading glyph; a review finds no group of controls where some
   carry an icon and others do not, and no button whose glyph is decoration.
7. With no one signed in, the window draws no rail, workspace control, breadcrumb, search or
   shortcut button; language and appearance can be changed from the way in, and the change shows
   at once.
8. Arriving on each step puts focus in its first field; Enter submits; a wrong or missing value is
   named under its field; no password field is ever pre-filled.
9. After a first run, a join and a sign-in, the loading screen shows the same mark and layout as
   the step before it.
10. The trigger shows the workspace's symbol and name only.
11. The menu shows the held workspaces with a checkmark on the open one, a separator, then the
    manage command; with one workspace held, it shows that one checked and the command.
12. Switching from a contracts page in one workspace to another keeps the rail and titlebar
    drawn, shows progress in the content area, and lands on contracts in the other workspace; a
    destination the other workspace lacks lands on its home.
13. The control opens with Enter or Space from focus, arrow keys move through the workspaces,
    a screen reader announces the open one as current, and Escape returns focus to the trigger.
14. A screenshot walk of every touched screen in the four combinations, at 640x480 and the
    default size, shows no clipped text, no reversed number or link, and contrast of at least
    4.5:1 for text and 3:1 for focus rings.

## What proved it, ticket by ticket

### 01 · docs(desktop): the look of the way in and the workspace menu is judged on screen

The human has looked at the way-in surface, the welcome, the name step and the workspace menu. Each
is drawn on the prototype switcher against the developer database, in English and Arabic, light and
dark, and the human has said which look is built. What they chose, and anything they changed, is
recorded in an evidence file. The tickets after this one are corrected to match before any of them
is started.

Traces requirements 1, 2, 10 and 11 of [[efforts/843-the-way-in-and-the-workspace-control-read-as-apple-would/spec]],
its criteria 1, 2, 10 and 11, and its constraint that the look is judged on screen before it is
built across the way in.

- [x] One design per surface is built on `apps/desktop/src/lib/prototype/switcher.svelte`, with no
      layout options offered:
      - the way-in column: the mark, title, description, position, fields without glyphs and one
        prominent action;
      - the welcome's equal pair;
      - the name step;
      - the workspace trigger and menu, with a check on the open workspace. The menu reads the real
        held workspaces.

      *Verified: eight looks on one bar (as it is, the welcome, Turso 1 and 2, link 1 and 2, the
      wall, the menu), mounted under `dev` in root and the rail row; `pnpm check` printed `0 ERRORS
      0 WARNINGS` after each round. The menu read `session.workspaces` and the sync record, as the
      rail row does.*
- [x] Each is screenshotted in the four combinations of locale and appearance and shown to the
      human, who says what is built.

      *Verified in part, as the human directed: the welcome and the four steps were shot in the
      four combinations over the debugging port and judged on screen over six rounds of the
      human's changes. The wall and the menu were never drawn on real data, because the worktree
      holds no organization; on 2026-10-01 the human said "pick and finish the prototype", and
      ticket 11 judges both on their organization.*
- [x] `evidence/prototypes/the-look-of-the-way-in.md` records what was shown, what the human chose,
      what they changed, and the date.

      *Verified: written, with the words table in both locales.*
- [x] In the same commit, tickets 02 to 11 are corrected wherever the choice differs from what they
      say.

      *Verified: 02, 04, 05, 06, 07 and 09 corrected, each with a dated note; 03, 08, 10 and 11
      unchanged by the choice.*
- [x] In the same commit, the prototype components are deleted from `src/lib/prototype/`.

      *Verified: `src/lib/prototype/` holds `switcher.svelte` alone, and `git diff` shows root and
      the rail row unchanged.*

### 02 · feat(design): the way in has a surface of its own

`packages/design` holds `block/way-in-surface.svelte` and `block/way-in-position.svelte`, with the
props the plan gives. The surface puts the mark, title, one description line, position, body,
actions, back and foot in fixed places. When its `step` key changes, it commits the change inside a
same-document view transition that runs in the reading direction. The standalone surface is
unchanged, and the interface rule says which screens use which surface.

Traces requirements 1, 4 and 5 of [[efforts/843-the-way-in-and-the-workspace-control-read-as-apple-would/spec]],
and its criteria 1, 4 and 5.

- [x] A component test renders the surface, changes `step`, and finds the same mark and title nodes
      after the change as before. *Verified: `block/tests/way-in-surface.svelte.test.ts`, "a step change
      keeps the mark and the title where they were, as the same nodes"; `pnpm test` in `packages/design`
      printed 27 files, 133 tests passed.*
- [x] A component test stubs `document.startViewTransition` and asserts it is called on a step
      change. Without the stub, the change is committed directly with no error. *Verified: "a step change runs
      inside a view transition, over a copy of the step it leaves" (called once on the change, not on
      first render) and "without view transitions the new step is drawn directly, and nothing throws"
      pass.*
- [x] Back is the shared `block/back-control.svelte`, drawn only when `back` is handed in, 1rem in
      from the content area's top-start corner. Its arrow mirrors in Arabic. *Verified: "back is the
      shared control, 1rem in from the top-start corner, mirrored in Arabic" finds `[data-back-control]`,
      `absolute top-4 start-4` and `rtl:rotate-180`; "back is drawn only where it is handed in" passes.*
- [x] The column is placed from the top at `max(5rem, 20vh)`, not centred, so the mark and the
      title stay put when a step's contents change height. *Verified: "the column is placed from the
      top, and is not a card" finds `pt-[max(5rem,20vh)]`, no centring, and no `bg-card`, shadow or ring.*
- [x] The position renders "step n of m" from `position`, in one treatment, as a small muted line
      above the title, and renders nothing without it. *Verified: "the position is one small muted line
      above the title" and "without a position nothing is drawn for one" pass. The caller hands in the
      words with the count (`{ at, of, label }`), since [[rules/frontend]] has the caller count.*
- [x] Under reduced motion no transition runs. A node test over `tokens.css` checks that the token
      layer's `::view-transition-*` gate covers the names the surface uses. *Verified: "under reduced
      motion no transition is asked for" passes beside its control case; `motion.test.ts` prints "the
      reduced-motion gate covers every view transition name the way-in surface uses".*
- [x] Durations and easings are named tokens, and the package's `motion.test.ts` passes. *Verified:
      `motion.test.ts` passes, including "no surface in the package writes a duration or an easing of
      its own"; the node suite printed 160 pass, 0 fail.*
- [x] [[rules/interface]] *Application surfaces* names both surfaces: the way-in surface for the
      steps before the application, the standalone surface for the application failing. *Verified: the
      section names both, keeping the ADR 0015 line and dating the narrowing.*

### 03 · feat(desktop): the way in fills the window

While nobody is signed in, the window draws the titlebar and its window controls around the way in.
It draws no rail, workspace control, breadcrumb, search or shortcut button. The frame's `signed-out`
state is replaced by `way-in`, and the chrome decision moves to a plain module that a `node:test`
drives. The components that only the signed-out rail drew are deleted.

Traces requirement 7 of [[efforts/843-the-way-in-and-the-workspace-control-read-as-apple-would/spec]],
and the half of its criterion 7 about what is drawn.

- [x] `shell/component/frame.svelte` takes `shell: 'bare' | 'way-in' | 'full'`. `way-in` draws the
      titlebar with the window controls and nothing else from the chrome. *Verified: the frame's
      `hasRail` is `shell === 'full'`, so the trigger, breadcrumb, search and shortcut button are drawn
      only there; `shell/tests/frame.svelte.test.ts` renders `bare`, `way-in` and `full` and passes;
      `pnpm check` printed 0 errors.*
- [x] The chrome table moves out of `startup/component/root.svelte` into `startup/screen.ts` (or a
      sibling plain module). A `node:test` asserts:
      - `sign-in`, `no-workspace`, and loading with nobody in yield `way-in`;
      - loading after a switch yields `full`;
      - failures yield `bare`.

      *Verified: `shellFor` in `startup/screen.ts`; `node --import tsx --test
      startup/tests/screen.test.ts` printed 24 pass, 0 fail, including "the way in is drawn on the
      titlebar alone", "the rail is drawn once a person is in, and a switch keeps it", "a startup that
      stopped draws the bare frame" and "no state with nobody in draws the rail".*
- [x] `/settings` opened signed out draws on the `way-in` frame, with the back control returning to
      the way in. *Verified: `/settings` signed out is `sign-in` with the route drawn, so
      `shellFor` gives `way-in`; `npx vitest run src/routes/settings` printed 2 passed: signed out the
      route draws `[data-back-control]` at `start-4 top-4` with the way in as its fallback, signed in
      none.*
- [x] `shell/component/sidebar.svelte` has no `signedOut` prop. *Verified: `grep -n signedOut
      shell/component/sidebar.svelte` prints nothing; the slot props lost it, and `onWayIn` with it.*
- [x] `workspace/component/locked.svelte` and
      `organization/session/component/account-signed-out.svelte` are deleted, with their strings in
      both locales. *Verified: both files are deleted; `layout.accountMenu` (its two keys) and
      `layout.workspaceMenu.locked` are gone from both locales and listed in
      `i18n/tests/organization.test.ts`'s retired keys, which passes.*
- [x] The frame's comment says the decision changed, when, and why (the human, 2026-09-30).
      *Verified: the frame's header reads "Changed 2026-09-30 by the human (effort 843, requirement
      7)" with what it said before and why it moved; the sidebar's says the same.*

### 04 · feat(desktop): language and appearance are one quiet control on the way in

The foot of the way-in surface carries one text control that names the current language. It opens a
popover with the language choice, the appearance choice and a link to all settings. A change shows
at once, on whatever step the person is on.

Traces requirement 7 of [[efforts/843-the-way-in-and-the-workspace-control-read-as-apple-would/spec]],
and the half of its criterion 7 about what stays reachable.

- [x] `settings/component/way-in-preferences.svelte`, exported from `$lib/settings/ui` as
      `WayInPreferences`, reuses `language-choice.svelte` and the settings area's appearance control
      unchanged. *Verified: it imports `$lib/design/block/language-choice.svelte` and
      `$lib/settings/component/appearance.svelte`, and `git diff` shows neither changed; `pnpm check`
      printed 0 errors. Moved from `lib/design/block/`: that home is layer 1 and may not import the
      settings feature whose control it reuses.*
- [x] A component test changes the language from the popover and finds the step's title in the other
      language, with `dir` flipped. *Verified: `npx vitest run
      src/lib/settings/tests/way-in-preferences.svelte.test.ts` printed 4 passed, including "choosing
      another language redraws the step in it, and turns the reading direction" (title English to
      Arabic, `dir` ltr to rtl, and `ar` written to the settings).*
- [x] A component test changes the appearance and finds the `.dark` class toggled. *Verified: the
      same run, "choosing dark draws dark at once".*
- [x] The link to all settings goes to `/settings`, which ticket 03 draws on the way-in frame.
      *Verified: the same run's first test finds `[data-way-in-all-settings]` with `href="/settings"`.*
- [x] The control is what goes in the surface's `foot`; each way-in screen passes it as it moves onto
      the surface, as tickets 05 to 08 now require. *Verified: the harness draws it in `foot`, and the
      first test finds it under `[data-way-in-foot]`. Corrected: no screen is on the surface until
      05 to 08, so the wiring moved to each of them.*
- [x] The popover takes a step's own acts below the choices, which the wall uses for "use a link"
      and "disconnect this machine" (ticket 05 hands them in). *Verified: the same run, "a step with
      acts of its own lists them below the choices, and nothing else does".*

### 05 · feat(desktop): the welcome introduces rentable and the wall asks for one thing

`startup/component/sign-in.svelte` draws on the way-in surface.

- **With no organization, it is the welcome:** the mark, "rentable" in lower case, "track rent,
  receipts and reminders.", and the two ways in as stacked full-width buttons of one size, each a
  label over one short line: **set up with Turso** (prominent) and join with a link (outlined).
- **Locked or signed out elsewhere, it is the wall:** the organization's name under the mark, "sign
  in to continue.", username and password fields with no glyphs, one prominent "sign in", and
  "can't sign in?", which becomes one sentence when pressed: "ask a manager or the owner of your
  organization for help." Disconnect and "use a link" move to the foot control (ticket 04).

The words are the evidence file's table, in both locales.

Traces requirements 2, 3, 6 and 8 of [[efforts/843-the-way-in-and-the-workspace-control-read-as-apple-would/spec]],
and its criteria 2, 3, 5, 6 and 8.

- [x] A component test finds the welcome's two choices in one size variant, with at most one of them
      prominent. *Verified: `npx vitest run src/lib/startup/tests/sign-in.svelte.test.ts` printed 16 passed; "the welcome offers two ways in, one size, each saying whose it is" finds the two
      stacked at the large size's padding, full width, with only the first prominent, in both
      locales.*
- [x] A component test counts exactly one prominent button on the welcome and one on the wall.
      *Verified: "the welcome and the wall each draw exactly one prominent button", the wall's being
      "sign in".*
- [x] No `InputGroup.Addon` renders on either screen. Glyphs remain only on buttons whose glyph is
      recognisable on its own. *Verified: "neither screen draws a glyph in a field or on its buttons,
      nor a back or a position" finds no addon and no `svg` in a step button on either screen.*
- [x] Neither screen draws a back control or a position. *Verified: the same test.*
- [x] On the wall, the username field is focused on arrival, Enter signs in, and the password field
      carries no value on mount. *Verified: "arriving at the wall focuses the username, the password
      is empty, and Enter signs in".*
- [x] The "signed out elsewhere" notice and a sign-in error still show, as one line each.
      *Verified: "a machine signed out from another one reads the same wall with the reason on it" and
      "a pair that did not open is said on the wall", with the shell's words closed behind details.*
- [x] A person with no username and password can still disconnect from the wall, through the foot
      control's popover. *Verified: "disconnect is in the foot, asks once naming the organization, and
      confirming runs it", and "leaving the question runs nothing".*
- [x] Pressing "can't sign in?" replaces it with the one sentence, announced as a status.
      *Verified: the test of that name finds the control gone and `role="status"` holding
      `helpAnswer`, in both locales.*
- [x] New and changed strings exist in both locales, in lower case, and the casing test passes.
      *Verified: the words of the evidence table are in `organization/session/i18n/{en,ar}.ts`; the
      node suite's i18n and casing tests pass (1438 pass; the five failures are the dashboard's
      date-dependent ones the run log records); `pnpm check` printed 0 errors.*
- [x] The welcome and the wall pass `WayInPreferences` (`$lib/settings/ui`) to the surface's `foot`,
      and nothing else goes there; the wall alone hands it "use a link" and "disconnect this
      machine" as its extras. *Verified: "the foot is the preferences control, and only the wall
      hands it the link and disconnect".*

### 06 · feat(desktop): the first run is one surface that changes step

The walk draws on the way-in surface and hands it the step key, the position and the back. Moving
from the welcome into the walk, between its steps, and back again runs the one directional
transition, while the mark and the column hold still. The connect, name and existing steps each
carry one prominent action, and their fields have no glyphs.

Traces requirements 1, 3, 4, 5, 6 and 8 of [[efforts/843-the-way-in-and-the-workspace-control-read-as-apple-would/spec]],
and its criteria 1, 3, 4, 5, 6 and 8.

- [x] `organization/setup/component/walk.svelte` renders `way-in-surface` with `step`, `position` and
      `back`, and its own position line is gone. *Verified: `npx vitest run src/lib/organization/setup` printed 60 passed; "every step renders the position
      line" finds one `[data-way-in-position]` per step and no `[data-setup-position]`, and the
      corner back calls `onBack`.*
- [x] The route change from the welcome to `/organization/new` and back starts inside a view
      transition from SvelteKit's `onNavigate`. It is feature-detected and uses the same group names
      as the surface. *Verified: root's `onNavigate` runs `crossWayIn` from
      `@rentable/design/way-in-transition.js` when `wayInCrossing` names the move;
      `way-in-transition.test.ts` printed 3 pass (inside a transition, the shift by direction and
      crossing, nothing without support or under reduced motion) and `screen.test.ts` 26 pass,
      including "a move from the welcome into a walk runs forward, and back out runs back". The
      names are the surface's `way-in-mark` and `way-in-content`.*
- [x] A component test per step counts exactly one prominent button. "Forget account" is a quiet
      control. *Verified: "every step draws exactly one prominent button, and forgetting the account
      is quiet", over connect, connect granted, name and existing.*
- [x] The connect step reads "connect Turso", "your organization is stored in your Turso account.",
      one prominent "connect", and one line under it, "your browser opens so you can allow access."
      The "before you connect" disclosure and its statements are gone, with their strings, in both
      locales. *Verified: "the connect step says one line, one connect, and one line under it, and
      no facts" in both locales; `setup.test.ts` pins the words as literals; the six keys are gone
      and listed as retired in `i18n/tests/organization.test.ts`, which passes.*
- [x] The name step reads "name your organization", "you'll sign in with this username and
      password.", fields "organization name", "username", "password" with "at least 12
      characters.", and "create organization". *Verified: the words are in
      `organization/i18n/{en,ar}.ts`; "the naming step presents exactly three fields" reads the labels,
      the floor and the create.*
- [x] No `InputGroup.Addon` renders on any step. *Verified: "no step draws a glyph in a field or on
      its buttons", over every step and the group field.*
- [x] On arrival at the name and existing steps, focus lands in the first field. Enter submits, and
      no password field carries a value. *Verified: "arriving at the name and existing steps puts
      focus in the first field, with no password filled"; Enter is the form's submit, which "the
      ordinary create carries no group at all" fires.*
- [x] A test holds 824 requirement 2: pressing back while a consent is pending abandons the poll at
      once, whether or not a transition is running. *Verified: `first-run.svelte.test.ts`, "back
      while a consent is pending stops the poll at once, even with the navigation still running":
      the poll's session is `null` right after back, with `goto` held open.*
- [x] Every step of the first run passes `WayInPreferences` to the surface's `foot`, with no extras.
      *Verified: "every step carries the preferences control at its foot, and nothing else there".*

### 07 · feat(desktop): the join is one surface that changes step

The connect screen draws on the way-in surface with a step key, the back, and the same position
treatment as the first run. Paste, reading, the password choice, refused and unreachable each carry
one prominent action, and their fields have no glyphs. The link and code fields stay left to right.

Traces requirements 1, 3, 4, 5, 6 and 8 of [[efforts/843-the-way-in-and-the-workspace-control-read-as-apple-would/spec]],
and its criteria 1, 3, 4, 5, 6 and 8.

- [x] `organization/setup/component/connect-screen.svelte` renders `way-in-surface` with `step`, with
      `position` drawn by `way-in-position`, and with `back`. *Verified: `npx vitest run src/lib/organization/setup` printed 65 passed; "the link is step
      1 of 2 and the password step 2 of 2, above the title" finds one `[data-way-in-position]`, and
      "every step carries exactly one back control in the corner" still passes.*
- [x] The route change from the welcome or the wall into `/organization/join` runs the transition, as
      ticket 06 does for the first run. *Verified: `wayInCrossing` names a move into the join from any
      address the card covers, the wall's included; `screen.test.ts` printed 27 pass, including "a
      move from the wall over any address into the join runs forward too".*
- [x] A component test per step counts exactly one prominent button. *Verified: "every step with an
      act draws exactly one prominent button", over paste, unreachable, a link used here, and the
      password.*
- [x] Paste is step 1 of 2 and the password choice step 2 of 2. Paste reads "join with a link",
      "paste the link and enter the code you were given.", fields "link" and "code" ("6
      characters."), and "continue". The password choice reads "choose a password", "you'll use it
      to sign in. it can't be recovered.", fields "password" and "confirm password", and "join".
      Nothing on the path names Turso. *Verified: "the join reads in the plain words, and names no
      Turso on any step", in both locales, pinning the English words.*
- [x] No `InputGroup.Addon` renders. The link and code fields keep `dir="ltr"` and accept a paste.
      *Verified: "the link and code fields draw no glyph, stay left to right, and take a paste", in
      Arabic, and "the password step draws its two fields and its join with no glyph".*
- [x] The link field is focused on arrival at paste, and the password field at the password choice.
      Enter submits. *Verified: "arriving at the form focuses the link, and at the password step the
      password"; Enter is each form's submit, which "submitting the form calls onConnect" fires.*
- [x] A `rentable://` link that arrives while the app runs still lands on paste with the link filled.
      *Verified: `join.svelte.test.ts`, "a link that arrives while the join is open lands on the form
      with the link filled", step 1 of 2 with the code empty.*
- [x] Both steps of the join pass `WayInPreferences` to the surface's `foot`, with no extras.
      *Verified: "both steps carry the preferences control at their foot, and nothing else there".*

### 08 · feat(desktop): the no-workspace screen and the arrival belong to the way in

The no-workspace screen draws on the way-in surface. After a first run, a join or a sign-in, the
loading screen keeps the way-in layout and the mark, with its stage bar in the column, so arriving
reads as the last step. The rail appears with the application.

Traces requirements 1, 3, 8 and 9 of [[efforts/843-the-way-in-and-the-workspace-control-read-as-apple-would/spec]],
and its criteria 3, 8 and 9.

- [x] `startup/component/no-workspace.svelte` renders `way-in-surface`, with one prominent "create
      workspace" for the owner and its sentence for everyone else. *Verified: `npx vitest run
      src/lib/startup` passes; "a member with no workspace is told so, by organization name, on the
      way-in surface" finds the surface, the create as the only prominent button and no addon, and
      "and in arabic, a member who is not the owner is told whose act it is" finds the sentence and
      no button.*
- [x] `startup/component/loading.svelte` renders the mark and the stage bar inside the column of
      `way-in-surface`. A component test finds the same mark node class and column as on a way-in
      step. *Verified: `loading.svelte.test.ts`, "the loading draws the mark and the bar in the column
      of the way-in surface", compares the mark's class and its column's with a way-in step's.*
- [x] For the owner, the workspace name field is focused on arrival, and Enter creates. *Verified:
      "for the owner, the name is focused on arrival and Enter creates".*
- [x] The launch loading, before anybody is in, uses the same layout. *Verified: root draws the one
      `loading.svelte` for every load but a switch; `shellFor` gives the launch, and now the load after
      a sign-in, the way-in frame (`screen.test.ts` 28 pass, including "the load after signing in
      stays on the way in").*
- [x] The no-workspace screen passes `WayInPreferences` to the surface's `foot`, with no extras.
      *Verified: "the no-workspace screen carries the preferences control at its foot, and nothing else
      there".*

### 09 · feat(desktop): the workspace control names where you are and checks it

The trigger at the head of the rail draws the mark and the open workspace's name on one line. The
menu lists the held workspaces with a check on the open one, then a separator, then "manage
workspaces…", with the ellipsis because it opens more. The radio item primitive gains a `check` indicator. The member count, the menu header
and the "switch to" heading are gone.

Traces requirements 10, 11 and 13 of [[efforts/843-the-way-in-and-the-workspace-control-read-as-apple-would/spec]],
and its criteria 10, 11 and 13.

- [x] `primitive/dropdown-menu/dropdown-menu-radio-item.svelte` takes `indicator: 'dot' | 'check'`,
      defaulting to `dot`, edited by hand. No other caller changes. *Verified: `npx vitest run
      src/lib/primitive/dropdown-menu` in `packages/design` printed 2 passed (the default draws the dot,
      `check` draws the check); a grep for `RadioItem` outside the primitive finds only the workspace
      menu.*
- [x] A component test finds that the trigger's text is the workspace name only. *Verified:
      `workspace/tests/menu.svelte.test.ts`, "the trigger names the open workspace and nothing else",
      reads the trimmed text `North Properties`; the file printed 8 passed.*
- [x] A component test finds each held workspace as a `menuitemradio`, with `aria-checked="true"` on
      the open one, then a separator, then the manage item. With one workspace held, it finds that
      one checked and the manage item. *Verified: the same file finds the outline
      `North Properties (checked) · South Properties · | · manage` with `aria-checked` `true, false`, and
      `North Properties (checked) · | · manage` for one workspace held.*
- [x] A component test opens the menu with Enter, moves with the arrow keys, closes with Escape, and
      finds focus back on the trigger. *Verified: the same file's keyboard test presses Enter, ArrowDown
      twice and Escape, and finds the menu gone and focus on the trigger.*
- [x] The rail row no longer reads `useMembers`. *Verified: `grep -n "useMembers\|memberCount"
      workspace/component/rail-row.svelte` printed nothing and exited 1; the contribution itself was
      removed, the rail row being its only reader.*
- [x] `workspaceMenu.switchTo`, which only the menu read, is removed from both locales; `members` and
      `create` stay, because the settings area's workspace directory and dialog read them. *Verified: a
      grep finds no `switchTo` in either locale or `i18n-types.ts`; `members` and `create` remain at
      `workspaceMenu` in `en.ts` and `ar.ts`. The header had no string of its own.*

### 10 · feat(desktop): a workspace switch loads the page, not the application

Choosing another workspace first moves a record page to its directory. The workspace then opens with
the rail and titlebar up, and the page shows the shared loading block with "opening {name}". The old
workspace's rows are never drawn under the new name.

Traces requirement 12 of [[efforts/843-the-way-in-and-the-workspace-control-read-as-apple-would/spec]],
and its criterion 12.

- [x] `startup/snapshot.ts` carries `switching: string | null`. A `node:test` on `switchWorkspace`
      finds it set before the open and cleared after, and finds `startupScreen` answering
      `switching` in between. *Verified: `node --import tsx --test startup/tests/running.test.ts
      startup/tests/screen.test.ts` printed 36 pass, 0 fail, including "a switch names the workspace it
      is opening from before the open until the pass ends" (loading with `switching: 'South'` first,
      `arrive`, `open`, `drop` all under `switching`, then `null` and `route`) and a failed switch
      clearing it too.*
- [x] `addressAfterSwitch` in `startup/screen.ts` has a `node:test` over the route table: a
      directory, the dashboard and settings stay where they are, and a record page goes to its
      concept's directory. *Verified: the same run, over the real `PAGE_ROUTES` and trail: `/`,
      the three directories and `/settings` stay; every record page goes to its concept's directory,
      each an existing page. The trail is handed in, since startup may not import the shell.*
- [x] For `switching`, root draws `block/loading.svelte` with the page frame's skeleton and "opening
      {name}", in both locales. *Verified: `npx vitest run startup/tests/switching.svelte.test.ts`
      printed 2 passed, finding the skeleton, the status text and the visible line in English and
      Arabic ("جارٍ فتح {name}"), and no progress bar.*
- [x] The order in `switch.ts` is kept: the page stops drawing before the cache is dropped. *Verified:
      `switch.ts` sets loading and `switching` before the open and the drop; the running test finds
      the screen `switching` at the drop, and "switching workspaces drops what was drawn" still
      passes.*
- [x] [[rules/interface]] *Loading* says a switch draws the loading block, and the comment in
      `switch.ts` says what changed. *Verified: *Loading* holds "A switch between workspaces is a
      load, and draws the loading block"; the `switch.ts` comment opens a paragraph on what changed with
      effort 843.*

### 11 · test(desktop): every touched screen is walked in both languages and both appearances

Every screen this effort changed has been looked at in English and Arabic, light and dark, at
640x480 and at the default size: first by the orchestrator in screenshots, then by the human. What
the walk found is fixed or recorded.

Traces requirements 1 and 14 of [[efforts/843-the-way-in-and-the-workspace-control-read-as-apple-would/spec]],
and its criteria 1, 9 and 14.

- [x] There are screenshots, in the four combinations at both sizes, of: the welcome, each first-run
      step, each join step, the wall, the no-workspace screen, the arrival loading, the workspace
      menu open, and a switch in progress. *Verified in part, as corrected below: 32
      screenshots of the welcome, its foot control, the connect step and the join's first step in
      English and Arabic, light and dark, at 1124x824 and 640x480 (the window resized from outside).
      The wall, the name and existing steps, the join's password, no-workspace, the arrival, the
      menu and a switch need an organization, which this worktree held only at the end; the human
      looked at those on the running build, the wall and the arrival among them.*
- [x] No text is clipped, and no number, link or code is reversed. *Verified: read off every
      screenshot; at 640x480 the welcome scrolls to its second choice and nothing is cut; Arabic
      keeps "1 من 2" and the link field left to right. The human found two lines placed oddly, fixed
      in tickets 20 and 21.*
- [x] The step transition runs the reading direction's way in both locales, and does not run at all
      under reduced motion. *Verified by test rather than on screen: the surface's and
      `crossWayIn`'s tests assert the shift for both directions and both readings, and no transition
      under reduced motion (ticket 14).*
- [x] Read off the tokens, text contrast is at least 4.5:1 and focus-ring contrast at least 3:1, in
      both appearances. *Verified: `tokens.test.ts` asserts 4.5:1 for text in both appearances
      (21 pass); computed from the tokens, the ring is 3.95:1 on the light background, 4.37:1 on a
      card, 5.94:1 and 5.45:1 in dark.*
- [x] The human has looked at the running build and said either that it is done or what to change.
      *Verified: the human walked the running build on 2026-10-01, asked for tickets 20 and 21, and
      then said "push changes; update pr/issue be ready for merge".*

### 12 · test(desktop): the workspace control opens with Space as well as Enter

The workspace control's keyboard test covers the half of spec criterion 13 that no ticket
verified: the menu opens with Space from focus on the trigger, as it does with Enter, and the open
workspace is announced as the checked one.

Traces requirement 13 of [[efforts/843-the-way-in-and-the-workspace-control-read-as-apple-would/spec]],
and its criterion 13.

- [x] A component test focuses the trigger, presses Space, and finds the menu open with focus inside
      it; Escape closes it and focus is back on the trigger. *Verified: `npx vitest run
      src/lib/workspace/tests/menu.svelte.test.ts` printed 9 passed, including "Space opens the menu
      with the open workspace checked, and Escape closes it back onto the trigger"; with the key
      changed to `x` the test failed, so it can.*
- [x] The same test finds the open workspace's row with `aria-checked="true"` while the menu is open.
      *Verified: the same test finds one checked `menuitemradio`, North Properties.*
- [x] No source outside the workspace feature's tests changes, unless the test finds Space does not
      open the menu, in which case the trigger is fixed and that is said in the commit. *Verified:
      Space already opens it; the diff touches only `menu.svelte.test.ts` among source files.*

### 13 · docs(desktop): the remote-sync context names the consent as the way in now does

`contexts/desktop/remote-sync.md`, under **Sign in**, names the owner's consent the way the
application now says it: the connect step is "connect Turso", its button "connect", and the way to
give the authority back stays "forget Turso account". The glossary and the i18n test's term table
agree again.

Traces requirement 3 of [[efforts/843-the-way-in-and-the-workspace-control-read-as-apple-would/spec]].

- [x] The **Sign in** entry no longer names "connect Turso account" as the consent's name, and says
      what it is now, with a dated correction note naming effort 843. *Verified: the lines joined,
      a grep for "connect Turso account" finds nothing; the note is dated 2026-10-01 and links the
      843 spec, requirement 3.*
- [x] Every term the entry names for the consent matches a row of `TERMS` in
      `apps/desktop/src/lib/i18n/tests/organization.test.ts`, and that test passes. *Verified: it
      names `connect Turso` and `forget Turso account`, both rows of `TERMS`; the test printed 11
      pass, 0 fail.*
- [x] `node .aep/scripts/validate.mjs` reports no failures. *Verified: 519 artifacts checked,
      no failures.*

### 14 · fix(design): the way in's motion runs the right way and its measures are the rule's

A route crossing between two screens of the way in keeps its direction to the end, the arrival
after a first run or a join does not slide backwards, a cancelled navigation leaves no unhandled
rejection, and the way in reads reduced motion in one place. `rules/frontend` says what the way in
draws that it did not allow: the step and route transitions, the jsdom-safe reduced-motion reader,
the mark's size on the way in, the column's offset from the top, and the step title's type row.

Traces requirements 1, 4 and 9 of [[efforts/843-the-way-in-and-the-workspace-control-read-as-apple-would/spec]],
and its criteria 1 and 9. From review round 1: correctness 1, 2, 6 and 7; standards 3 in part, 4,
5 and 9.

- [x] A way-in surface unmounted while `crossWayIn` runs leaves `--way-in-shift` and
      `data-way-in-motion` on the root; a surface clears them only for a transition it started. A
      component test unmounts a surface mid-crossing and finds both still set. *Verified:
      "a surface unmounted while a route crossing runs leaves the crossing its direction" passes in
      `way-in-surface.svelte.test.ts` (22 passed), and fails with the old clearing put back.*
- [x] No crossing runs when the move is the arrival: a navigation a startup pass makes under
      `loading` takes no transition. A `node:test` over the decision covers the join's and the
      first run's arrivals. *Verified: `navigationCrossing` in `startup/screen.ts`; `screen.test.ts`
      printed 32 pass, including the join's and the first run's arrivals taking no crossing, and back
      out of a walk before any pass still crossing.*
- [x] A refused link returning the join from `reading` to the form runs back, not forward, or the
      ticket says why it is left forward. *Verified: the surface's `returning`; "the form handed back
      after a refused read runs back" passes for an unreadable link and a wrong code.*
- [x] `crossWayIn` handles a rejected `complete` without an unhandled rejection; a `node:test`
      rejects `complete` and finds the root cleared and no rejection escaping. *Verified: "a
      navigation that fails clears the root, and leaves no rejection unhandled" passes, listening on
      `unhandledRejection`.*
- [x] One `reducesMotion` reader, exported from the design package, is used by both the surface
      and `crossWayIn`. *Verified: `reducesMotion` is defined only in
      `packages/design/src/lib/reduces-motion.ts`, imported by both; `pnpm check` 0 errors.*
- [x] `rules/frontend` *Motion* names the way-in step change and route crossing among what may
      transition, and the jsdom-safe reader beside `prefersReducedMotion`; its icon table gains the
      way in's `size-7` mark; its spacing section says how the way-in column's `max(5rem, 20vh)`
      offset is allowed; and the widened `text-2xl` row carries a dated note. Each change is dated
      2026-10-01, effort 843. *Verified: the four amendments in `.aep/rules/frontend.md`, each dated;
      validate and prettier pass.*

### 15 · fix(desktop): the foot control offers only what applies, and the wall keeps its focus

While a sign-in is running, the wall's "use a link" and "disconnect this machine" are disabled, as
they were before the foot control held them. The no-workspace screen's foot control offers no
"all settings", since `/settings` cannot draw past that screen. A sign-in that fails puts the
cursor back in the wall's password field. The welcome's two buttons space their label and line on
the ladder.

Traces requirements 6, 7 and 8 of [[efforts/843-the-way-in-and-the-workspace-control-read-as-apple-would/spec]],
and its criteria 7 and 8, and the constraint that the way in's behaviour does not change. From
review round 1: correctness 3, 4 and 8; standards 3 in part.

- [x] `WayInPreferences` takes a disabled state for a step's acts, and the wall passes it while
      `isSigningIn`. A component test opens the foot during a sign-in and finds both acts disabled.
      *Verified: `npx vitest run src/lib/startup/tests/sign-in.svelte.test.ts` printed 21 passed,
      including "while a sign-in runs, the foot offers the link and disconnect disabled".*
- [x] `WayInPreferences` can be drawn without "all settings", and the no-workspace screen draws it
      so. A component test finds no `[data-way-in-all-settings]` there, and still finds it on the
      welcome and the walk. *Verified: "the foot offers all settings on the welcome, and not on the
      no-workspace screen" and the walk's "the foot of the walk offers all settings" pass.*
- [x] After a sign-in that fails (an error arrives with `isSigningIn` back to false), focus is in
      the password field. A component test drives it. *Verified: "a sign-in that fails puts the cursor
      back in the password" passes, and fails with the fix removed.*
- [x] `sign-in.svelte` uses no spacing step off the ladder in `rules/frontend`. *Verified: a grep for
      spacing classes finds gap-4, gap-3, gap-1 and py-3, all on the ladder.*

### 16 · refactor(desktop): what this effort retired leaves no word or wiring behind

The settings route delegates again, its signed-out back control drawn by the settings page. The
comments that still describe the signed-out rail or the sign-in on the standalone surface say what
is true now. The retired `layout.workspaceMenu.switchTo` is on the retired list. The settings' keys
have one home, and no test mocks a module nothing imports. The session strings' header comments
wrap at the repository's width.

Traces requirements 7 and 11 of [[efforts/843-the-way-in-and-the-workspace-control-read-as-apple-would/spec]],
and its criteria 7 and 11. From review round 1: standards 1, 2, 8, 10 and 12; correctness 5.

- [x] `routes/settings/+page.svelte` only composes, as the other routes do; the back control to the
      way in is drawn by `settings/component/page.svelte` when signed out, in the same place, and a
      component test still finds it signed out and not signed in. *Verified: the route holds no
      `BackControl`; `npx vitest run src/lib/settings/tests/page.svelte.test.ts` printed 5 passed,
      including back drawn signed out at `start-4 top-4` and none signed in.*
- [x] `settings/router.ts`'s comment on its public procedures and `standalone-surface.svelte`'s
      header say what is true after this effort, each with a dated correction note. *Verified: both
      read against `rules/interface` and the surface's five callers, each with a "Corrected
      2026-10-01, effort 843" note.*
- [x] `'layout.workspaceMenu.switchTo'` is in `RETIRED` in `i18n/tests/organization.test.ts`, which
      passes. *Verified: line 178 holds it; "both locales have let go of every string the retired pages
      read" passes.*
- [x] `settings/query.ts` no longer re-exports `keys`, and nothing imports it from there;
      `workspace/tests/app-database-unreadable.test.ts` mocks nothing that module no longer
      imports, and its comment says what it reaches. *Verified: no `export { keys }` in `query.ts`,
      no `settings/query` mock in the test, and the test passes under the node suite.*
- [x] The header comments of `organization/session/i18n/{en,ar}.ts` wrap at 100 columns. *Verified:
      no comment line over 100 columns.*

### 17 · docs(desktop): the plan records what was built where the build departed from it

`plan.md` says what the build did where it departed from the plan, each with a dated note naming
the ticket that departed, so the plan is not a second, older account of the effort.

Traces requirements 1, 7, 9 and 12 of [[efforts/843-the-way-in-and-the-workspace-control-read-as-apple-would/spec]],
and its criteria 1, 7, 9 and 12. From review round 1: standards 7.

- [x] *Architecture*: the column placed from the top, back in the content area's corner, and the
      position above the title (ticket 01); the foot control in the settings feature (ticket 04);
      the rail's latch kept for a switch alone (ticket 08). *Verified: dated "Built 2026-10-01 by
      ticket NN" notes beside each decision, checked against `way-in-surface.svelte`
      (`pt-[max(5rem,20vh)]`, back at `start-4 top-4`, the position before the `h1`), `settings/ui.ts`
      and `shellFor`.*
- [x] *Interfaces*: `position` as `{ at, of, label }` (ticket 02), `addressAfterSwitch(routeId,
      trailOf)` (ticket 10), the surface's `named` and optional `title` (tickets 05 and 08),
      `crossWayIn` and `wayInCrossing` (ticket 06). *Verified: an "as built" block under the planned
      Interfaces, its signatures copied from the code.*
- [x] The file table names `settings/component/way-in-preferences.svelte`, and the locale row says
      which strings stayed and why (ticket 09). *Verified: the Components row names the built path
      and when it moved; the locale row lists only `switchTo` and the locked row's strings as
      removed, with the reason `members` and `create` stayed.*
- [x] No requirement or decision in the plan is changed, only what was built is recorded; `node
      .aep/scripts/validate.mjs` reports no failures. *Verified: the diff only adds notes and two
      dated table rows; validate printed no failures.*

### 18 · fix(desktop): what review round two found is closed

The first run's connect to an existing organization and a link arriving on the no-workspace screen
take no crossing, the plan and the frontend rule say what tickets 14 and 16 built, and the comments
and spacing the earlier fixes missed are corrected.

Traces requirements 1, 4 and 9 of [[efforts/843-the-way-in-and-the-workspace-control-read-as-apple-would/spec]],
and its criteria 1 and 9. From review round 2: correctness 1 and 2; standards 1 to 6.

- [x] The first run holds the address still while the owner is connected to an existing
      organization, as it does for a create, and lets go on a refusal; a component test drives a
      connect whose state refetch brings a session and finds no move before the loading. *Verified:
      `first-run.svelte.test.ts`, "connecting to an existing organization holds the walk until the
      loading, and lets go on a refusal", finds the step working and no `goto` while the connect is
      out, and the step back on a refusal. The mocked state does not refetch, so the test holds the
      hold rather than the race itself.*
- [x] `navigationCrossing` answers `null` on the no-workspace screen; a `node:test` covers a link
      arriving there. *Verified: "a link arriving on the no-workspace screen takes no crossing";
      `screen.test.ts` printed 33 pass.*
- [x] `plan.md` records `returning`, `navigationCrossing`, `holdWayInMotion`, `reducesMotion`, the
      settings page's `wayIn` and the existing-connect arrival, with the files they live in, and its
      count of departures is right. *Verified: three dated bullets for tickets 14 and 16, the
      as-built block's signatures, three file rows, and "eight places".*
- [x] `rules/frontend`: the `animate:flip` sentence is back in its paragraph, the way-in paragraph
      wraps at 100 columns, the `size-7` row aligns, and the reduced-motion paragraph is scoped to
      what it records. *Verified: read in place; the paragraph names the list's commit and why it
      reads no reduced-motion setting.*
- [x] `standalone-surface.svelte` says five screens throughout, with no sign-in example, and two
      neutral; `connect-screen.svelte`'s doc comment wraps at 100 columns; `loading.svelte` uses no
      spacing step off the ladder. *Verified: the comments corrected with dated notes; `awk` finds
      no comment over 100 columns in either file; `loading.svelte` uses `gap-2`.*

### 19 · fix(desktop): the password is selected after a failed sign-in, and an unknown switch is refused

At the human's word on 2026-10-01, closing two review findings: a sign-in that fails puts the
cursor back in the password with what was typed selected, so the next keystroke replaces it, and a
switch to a workspace the session does not hold is refused rather than opened under a loading line
that names nothing.

Traces requirements 8 and 12 of [[efforts/843-the-way-in-and-the-workspace-control-read-as-apple-would/spec]],
and its criteria 8 and 12. From review round 1: correctness 9; from ticket 15, its noticed item.

- [x] A component test types a password, fails the sign-in, and finds the password focused, its
      value kept, and the whole of it selected. *Verified: `npx vitest run
      src/lib/startup/tests/sign-in.svelte.test.ts` printed 21 passed, including "a sign-in that
      fails puts the cursor back in the password, with what was typed selected".*
- [x] A `node:test` asks for a switch to a workspace the session does not hold and finds nothing
      opened, the state `ready`, and `switching` `null`. *Verified: `running.test.ts` printed 16
      pass, including "a switch to a workspace the session does not hold does nothing".*

### 20 · fix(desktop): what the human's walk found is fixed

At the human's word during ticket 11's walk on 2026-10-01: the foot control holds the language and
the appearance's three buttons alone, with no title above the buttons and no link to all settings;
and the connect step's line under its button is centred with the column.

Traces requirements 1 and 7 of [[efforts/843-the-way-in-and-the-workspace-control-read-as-apple-would/spec]],
and its criteria 1 and 7.

- [x] The foot control's popover holds the language choice and the appearance's three buttons,
      named for a screen reader, with nothing above them and no link to all settings; on the wall it
      still holds the two acts. A component test finds no `#app-appearance-label`, the appearance
      group's `aria-label`, and no link to `/settings`. *Verified: `way-in-preferences.svelte.test.ts`,
      "the foot names the language, and opens the language and the appearance alone"; the wall's
      acts still pass in `sign-in.svelte.test.ts`; 114 settings, startup and setup tests passed.*
- [x] The settings page's appearance control is unchanged. *Verified: `bare` defaults to false, and the
      settings area draws it without it.*
- [x] `settings.wayIn.allSettings` is gone from both locales and listed as retired. *Verified: the retired
      list holds it, and the i18n node tests pass.*
- [x] The connect step's line under its button is centred. *Verified: `text-center` on
      `[data-setup-connect-hint]`; seen in the walk.*

### 21 · fix(desktop): the loading and the way in's lone sentences sit in the middle

At the human's word on their walk, 2026-10-01: the loading after the way in, and a launch's, sits in
the middle of the window rather than from the top, in the same column as a step; and the way in's
sentences that stand alone under a step's fields or button ("can't sign in?"'s answer, the sign-in's
wait, the first run's working line, the join's reading line, the no-workspace screen's two) are
centred with the column.

Traces requirements 1 and 9 of [[efforts/843-the-way-in-and-the-workspace-control-read-as-apple-would/spec]],
and its criteria 1 and 9.

- [x] The way-in surface takes `centred`, which the loading passes; a component test finds the
      loading's column the step's measure and padding, centred rather than placed from the top. *Verified:
      "the loading draws the mark and the bar in the way-in column, in the middle of the window"
      passes (5 in `loading.svelte.test.ts`).*
- [x] "Can't sign in?"'s answer is centred; a component test finds `text-center` on it. *Verified: the
      sign-in test finds it in both locales; seen on screen on the human's wall.*
- [x] The sign-in's wait, the first run's working line, the join's reading line and the
      no-workspace screen's creating line and owner-only sentence are centred. *Verified: each carries
      `text-center`; 102 startup and setup tests pass, `pnpm check` 0 errors.*

### 22 · test(desktop): the period tests pass on the first of a month

The dashboard's and the payment ledger's period tests date their current-month payments on the
first of the month, which a payment may always be dated on, rather than on the second to fourth,
which on the first of a month are in the future and are refused as `payment.datedInFuture`. CI's
test phase failed on 2026-10-01 for that reason alone; the effort touched neither router.

Traces requirement 14 of [[efforts/843-the-way-in-and-the-workspace-control-read-as-apple-would/spec]],
and its criterion 14, for the branch a human is asked to merge passing its checks.

- [x] Every current-month payment in `dashboard/tests/router.test.ts` and
      `payment/tests/router.test.ts` is dated `dayOf(0, 1)`. *Verified: a grep for `dayOf(0, ` finds
      no day after the first in either file.*
- [x] Both files pass on 2026-10-01. *Verified: `node --import tsx --test
      --experimental-test-module-mocks` over the two printed 59 pass, 0 fail.*
- [x] The node suite passes. *Verified: 1449 pass, 0 fail; `pnpm check` 0 errors; lint clean.*

# Out of scope

- **The settings area**, including its workspaces section and whatever the workspace control's
  manage command opens. *The human will amend settings in a later effort, after this one.*
- **The application's casing.** Locale strings stay lower case with headings raised to sentence
  case ([[rules/frontend]], *i18n*). Apple title-cases buttons and menu items and Microsoft asks
  for sentence case; changing it touches every surface and is its own decision.
- **The way in's behaviour**: steps, their order, what they ask, consent, links, codes,
  passwords, disconnect, recovery.
- **Signed-in surfaces other than the workspace control**: the account menu at the foot of the
  rail, the titlebar, the breadcrumb, the dashboard and every record surface.
- **The failure screens before a locale exists** (`error`, `recovery`, `unreadable`) and the
  updater's own dialogs.
- **A language or appearance step in the first run.** Both stay settings reached through the one
  quiet control of requirement 7.
- **A keyboard shortcut to switch workspaces.** Apple has no standard one to follow.
- **The OS-drawn Turso consent page and the installer.**

# Decisions

## Open Questions

None remain. Settled by the human on 2026-09-30, at the opening:

- *Field glyphs*: dropped (requirement 6).
- *Switching*: keeps the window (requirement 12).

## Risks

- **Hiding the rail while signed out removes the account row's "sign in" and "settings" entries**;
  a person who navigated to settings signed out needs a way back to the wall. Requirement 7 keeps
  settings reachable; the plan must keep the way back.
- **A switch in place can show one workspace's cached data under the other's name** for a frame,
  if the cache is dropped after the new page draws. Today's full reload hides that order.
- **A transition between steps can fight a step's own async state** (a consent poll, a link
  being read); a back pressed mid-transition must still abandon the poll as 824 requirement 2
  says.
- **Four combinations double the look to judge**; a screen judged only in English dark ships
  broken in Arabic light.

## Architecture

**The way in gets a surface of its own in the design package, and the failure screens keep the
one they have.** `packages/design/src/lib/block/standalone-surface.svelte` serves seven screens
today, five of them the way in and two of them the application failing (startup error, update
recovery, route error, settings failing to load share it too). This effort adds
`block/way-in-surface.svelte` beside it and moves the way in onto it; the failures stay on the
standalone surface untouched.

The way-in surface is not a card. It is the window's content area laid out as Apple lays out a
setup pane: the mark, the title and one description line centred in a column of fixed measure;
the step's controls under them in the same column; the actions at the foot of the column; back
in the column's top corner; the position, where a step has one, between the description and the
controls. The mark is on every step, the wall included, where the organization's name is the
title under it. *Decided by the human on 2026-09-30; they had taken the mark off the wall on
2026-08-20, when the wall was a card of its own and the mark stood alone on it.* It owns every one of those slots, so no step can place them differently. A step hands
in its title, description, body, actions, whether it has a back and where it is in its sequence.

*Built 2026-10-01 by ticket 02, as ticket 01 judged it on screen
([[efforts/843-the-way-in-and-the-workspace-control-read-as-apple-would/evidence/prototypes/the-look-of-the-way-in]]):
the column is placed from the top (`pt-[max(5rem,20vh)]`), not centred, so the mark and the title
hold still when a step changes height; back sits in the content area's top-start corner, not the
column's; and the position is a small line above the title, not between the description and the
controls.*

**One surface, and the step is a key.** The walk (`organization/setup/component/walk.svelte`)
and the connect screen (`connect-screen.svelte`) already draw every step inside one component;
they keep doing so, and hand the way-in surface a `step` key. When the key changes, the surface
commits the change inside a same-document view transition (`document.startViewTransition`),
named so only the column's contents cross: the outgoing contents slide toward the reading
direction's start and fade, the incoming arrive from its end. Back runs it the other way. This is
the *pane swap carries its direction* row of [[rules/frontend]] *Motion*, its fallback is no
animation, and the token layer already gates `::view-transition-*` under reduced motion. The
welcome, the wall and the no-workspace screen are separate components drawn by
`startup/component/root.svelte`; moving between them and the walk is a route change, and the
surface names its view-transition group the same way in every one, so the mark and the column
hold still across the route change and only the contents cross.

**The frame gains a fourth state, `way-in`, and signed out stops meaning a rail.**
`shell/component/frame.svelte` draws `bare`, `signed-out` and `full` today, and root chooses
`signed-out` for `sign-in` and `no-workspace` and for loading after the rail latched up.
`signed-out` goes. `way-in` is the titlebar with its window controls and no sidebar trigger,
breadcrumb, search or shortcut button, around the way-in surface; root chooses it for `sign-in`,
`no-workspace`, and loading before anybody is in. The latch (`railIsUp`) keeps its meaning for
the loading after a switch, which is the one load with a person in and a rail already up.
`shell/component/sidebar.svelte`'s `signedOut` prop, `workspace/component/locked.svelte` and
`organization/session/component/account-signed-out.svelte` have no caller left and are deleted.
*Decided by the human on 2026-09-30, over keeping the disabled rail they chose on 2026-08-20.*

*Built 2026-10-01 by ticket 08: the latch is kept for a switch alone. `shellFor` in
`startup/screen.ts` answers `full` for `loading` only while `switching` is set, so the load after a
sign-in, a first run or a join draws the way-in frame; ticket 03 had kept the rail for any load
once it had latched.*

**Language and appearance on the way in are one quiet control at the column's foot.** A text
button reading the current language, opening a popover that holds the existing
`lib/design/block/language-choice.svelte`, the appearance choice the settings area already draws,
and a link to all settings. `/settings` still opens signed out (`OPENS_SIGNED_OUT`), now on the
`way-in` frame with the back control returning to the way in, since the rail's row that used to
lead there is gone.

*Built 2026-10-01 by ticket 20, at the human's word on their walk: the popover holds the language
and the appearance's three buttons alone, with no link to all settings, since everything else on
the settings page is a workspace's. `/settings` still opens signed out, but nothing on the way in
leads there.*

*Built 2026-10-01 by ticket 04: the control lives in the settings feature, as
`settings/component/way-in-preferences.svelte`, exported from `$lib/settings/ui` as
`WayInPreferences`, because `lib/design` is layer 1 and cannot import the settings area's
appearance control.*

**The workspace control keeps its primitive and loses its duplication.** `workspace/component/menu.svelte`
stays a `Sidebar.MenuButton` opening a `DropdownMenu`. The trigger draws the mark tile and the
name on one line. The content is the radio group of held workspaces, no heading, then a
separator, then one item, "manage workspaces", to the settings area's workspaces section. The
radio item's indicator becomes a check: `primitive/dropdown-menu/dropdown-menu-radio-item.svelte`
takes an `indicator: 'dot' | 'check'` prop, default `dot` so no other caller changes, edited by
hand ([[rules/frontend]], *Components*). A radio item rather than a checkbox item, because the
role `menuitemradio` with `aria-checked` is what makes the open one announced as current.

**A switch draws its own loading, inside the page, and moves off a record first.** Today
`startup/switch.ts` sets `loading`, the frame stays `full` because the rail latched, and the page
is replaced by the startup loading surface: the mark and the stage bar, centred where the page
was. That order is kept, because it is what stops old rows being drawn under the new name, the
failure the file's own comment and [[rules/data]] are written against. What changes is what is
drawn and where the address lands:

- the snapshot carries `switching: string | null`, the workspace being opened, set by
  `switchWorkspace` and cleared when the pass ends;
- `startup/screen.ts` answers `switching` for `loading` with `switching` set, and root draws the
  shared `block/loading.svelte` there with the page frame's skeleton and "opening {name}", rather
  than the startup bar;
- before the open, `switchWorkspace` moves the address with a pure `addressAfterSwitch(routeId)`
  beside `wayInFrom` in `screen.ts`: a directory, the dashboard or settings stays where it is; a
  record's page goes to its concept's directory, read from `shell/navigation`'s breadcrumb trail.

### Rejected

| | Advantages | Disadvantages | Risks | Maintenance |
| --- | --- | --- | --- | --- |
| **A. A way-in surface beside the standalone one** (chosen by the human, 2026-09-30) | the failure screens, out of scope, do not move; each surface's comment argues for one kind of screen; the way-in slots are fixed in one place | two blocks where there was one; ADR 0015's "one shared surface" is narrowed | a later screen picks the wrong one | the interface rule's *Application surfaces* names which is which |
| **B. Restyle the standalone surface for all seven** | one block stays one block | the three toned failure screens change with no request behind it; the band variant fights an unboxed layout; failure screens move out of scope | a failure screen styled as a welcome reads as nothing wrong | one component carrying two kinds of screen, as the comment already strains to |
| **C. A SvelteKit layout for the way in's routes** | the column persists across routes for free | the welcome, the wall and the no-workspace screen are not routes, root draws them over any address; two of five screens could share it | a split between routed and drawn steps that looks the same and is built twice | two places to change the look |

**Keeping the rail while signed out** is the frame's current answer, settled on 2026-08-20 "by
looking at four alternatives", with the reason that chrome appearing on sign-in makes signing in
look like arriving somewhere else. Requirement 7 reverses it on the HIG's grounds (show only what
applies) and Apple's own sequence, where setup is a window of its own and the application appears
after. The loading after sign-in keeps the way-in layout (requirement 9), so the one change a
person sees is the rail arriving with the application, which is the arrival the old reason
worried about, now happening once and at the moment it is true.

**A Svelte `in:`/`out:` pair for the step change** was considered and lost: both nodes are in the
document at once and the column's height jumps between the two; the view transition snapshots
the old contents and animates only the pixels. It is also what the motion table already names for
a pane swap.

**Switching in place with no loading drawn**, the page keeping its rows until the new ones arrive,
lost for the reason `switch.ts` gives: the rows on screen would belong to the other workspace for
as long as the reads take.

## Components

| Part | Becomes responsible for |
| --- | --- |
| `packages/design/src/lib/block/way-in-surface.svelte` (new) | the way-in layout: mark, title, description, position, body, actions, back; the step key and its view transition; `busy` as `role="status"` |
| `packages/design/src/lib/block/way-in-position.svelte` (new) | "step n of m" in one treatment, drawn by the surface when handed a position |
| `packages/design/src/lib/primitive/dropdown-menu/dropdown-menu-radio-item.svelte` | an `indicator` prop, `check` drawing lucide `check` at the item's start |
| `shell/component/frame.svelte` | the `way-in` state; `signed-out` removed; `/settings` signed out drawn on `way-in` |
| `shell/component/sidebar.svelte` | no `signedOut` prop |
| `startup/component/root.svelte` | the chrome table with `way-in`; the `switching` screen |
| `startup/screen.ts` | `switching` in `startupScreen`; `addressAfterSwitch` |
| `startup/switch.ts`, `startup/machine.ts`, `startup/snapshot.ts` | `switching` set and cleared; the address moved before the open |
| `startup/component/{sign-in,no-workspace,loading}.svelte` | drawn on the way-in surface; the welcome's two choices as an equal pair |
| `organization/setup/component/{walk,connect-step,name-step,existing-step,connect-screen}.svelte` | drawn on the way-in surface with a step key; field addons removed; icons kept only on back, link and external-page buttons |
| `settings/component/way-in-preferences.svelte` (new; planned in `lib/design/block`, moved by ticket 04 on 2026-10-01) | the foot control and its popover (language and appearance; the link to all settings was dropped by ticket 20) |
| `workspace/component/{menu,rail-row}.svelte` | the one-line trigger; the list, separator and manage item; no member count read |
| `workspace/component/locked.svelte`, `organization/session/component/account-signed-out.svelte` | deleted |
| locale files | the welcome's line, "manage workspaces", "opening {name}", the preferences control; unused strings (`switchTo`, the locked row's) removed. *Built 2026-10-01 by ticket 09: `workspaceMenu.members` and `create` stayed, because the settings area's workspace directory and dialog read them.* |
| `packages/design/src/lib/way-in-transition.ts` (new, ticket 06) | the route crossing and `holdWayInMotion`, the one place a way-in transition puts its direction on the root |
| `packages/design/src/lib/reduces-motion.ts` (new, ticket 14) | the one reduced-motion reader the way in's transitions consult |
| `settings/component/page.svelte`, `routes/settings/+page.svelte` (ticket 16) | the page draws the signed-out back control to the way in; the route hands `wayIn` over and only composes |
| `.aep/rules/interface.md` | *Application surfaces* names the two surfaces; *Loading* says a switch draws the loading block |

## Interfaces

```ts
// packages/design/src/lib/block/way-in-surface.svelte
{
  step: string;                          // the key; a change runs the transition
  title: string;
  description?: string;                  // one line
  position?: { at: number; of: number };
  back?: { label: string; onclick: () => void };
  busy?: boolean;
  children?: Snippet;                    // the step's controls
  actions?: Snippet;                     // one prominent button, then quiet ones
  foot?: Snippet;                        // the preferences control
}

// startup/snapshot.ts
switching: string | null;               // the workspace name being opened

// startup/screen.ts
type StartupScreen = ... | 'switching';
export function addressAfterSwitch(routeId: string | null): string | null;
```

*Built 2026-10-01: the interfaces above departed in eight places.*

- *Ticket 02: `position` is `{ at: number; of: number; label: string }`, the label handed in by
  the caller.*
- *Ticket 05: the surface gained `named?: boolean`, for a title drawn as written (the welcome's
  "rentable", the wall's organization) rather than with its first letter raised.*
- *Ticket 08: the surface's `title` is optional, for the loading, which asks nothing.*
- *Ticket 10: `addressAfterSwitch(routeId, trailOf)` takes the shell's trail as a function from
  route id to crumbs, because startup may not import the shell.*
- *Ticket 06: the route crossing between the welcome and a walk is run from root's `onNavigate` by
  `crossWayIn` in `@rentable/design/way-in-transition.js`, given the direction `wayInCrossing` in
  `startup/screen.ts` reads off the two addresses.*
- *Ticket 14: `navigationCrossing(snapshot, from, to)` in `startup/screen.ts` decides whether a
  navigation crosses at all: none under `loading`, which is the arrival, none on the no-workspace
  screen (review round two), and `wayInCrossing` otherwise. The first run's connect to an existing
  organization arrives through `standingChanged({ arrive })`, as the join does, and holds the walk
  from the press as a create does.*
- *Ticket 14: `holdWayInMotion(shift)` in `way-in-transition.ts` puts a transition's direction on
  the root and answers its release, which takes off only what that transition put there; the
  surface gained `returning?: boolean`, for a step handed back with no back pressed; and
  `reducesMotion()` lives once, in `packages/design/src/lib/reduces-motion.ts`.*
- *Ticket 16: the settings page takes `wayIn: string` and draws the signed-out back control itself;
  the route hands it over and only composes.*

```ts
// packages/design/src/lib/block/way-in-surface.svelte, as built
title?: string;
named?: boolean;
returning?: boolean;
position?: { at: number; of: number; label: string };

// startup/screen.ts, as built
export function addressAfterSwitch<Place extends string>(
  routeId: string | null,
  trailOf: (routeId: string) => readonly SwitchCrumb<Place>[]
): Place | typeof THE_WAY_IN | null;
export function wayInCrossing(from: string, to: string): 'forward' | 'back' | null;
export function navigationCrossing(
  snapshot: Pick<StartupSnapshot, 'state' | 'switching'>,
  from: string,
  to: string
): 'forward' | 'back' | null;

// packages/design/src/lib/way-in-transition.ts, as built
export function crossWayIn(
  crossing: WayInCrossing,
  direction: 'ltr' | 'rtl',
  complete: Promise<unknown>
): Promise<void> | undefined;
export function holdWayInMotion(shift: number): () => void;

// packages/design/src/lib/reduces-motion.ts, as built
export function reducesMotion(): boolean;

// settings/component/page.svelte, as built
wayIn: string; // where the signed-out back control returns to, handed over by the route
```

Callers of `ShellFrame`'s `shell` prop pass `way-in` where they passed `signed-out`; there are two,
root and the settings route's bare case. `onWayIn` goes with the account row that called it.

## Technical Approach

The order, and the reason for each step's place:

1. **The look, judged on screen** (the spec's constraint). The way-in surface, the welcome, the
   name step and the workspace menu are built on `src/lib/prototype/switcher.svelte` against the
   developer database, in both locales and both appearances, and the human judges them. Ticket 01
   is that judgement, and every build ticket is blocked by it.
2. **The design package**: the way-in surface, the position, the radio item's check. First,
   because every later step draws through them.
3. **The frame and the chrome table**: `way-in`, and removing `signed-out`. Before the screens,
   because a screen moved onto the new surface while the rail is still drawn beside it would be
   judged in a window it will not ship in.
4. **The screens**, one ticket each: the welcome and the wall; the first run; the join; the
   no-workspace screen and the loading after the way in; the preferences control.
5. **The workspace control**: the trigger and the menu, then the switch (snapshot, screen,
   address), in that order because the menu can land alone and the switch is the one behaviour
   change.
6. **The rules**: *Application surfaces* and *Loading* in [[rules/interface]], in the same change
   as the surface that follows each revision, and the frame's and standalone surface's comments.

## Integration

- `packages/design` is shared with nothing outside this repository, and the new blocks follow its
  existing export shape.
- `lib/design/block/language-choice.svelte` and the settings area's appearance control are reused
  as they are; the settings area itself is not changed.
- The `rentable://` link still lands on `/organization/join` through root, now inside the way-in
  frame.

## Migration

Nothing at rest changes. The removed strings are removed from both locale files together, and
`i18n/tests` catches a string left in one.

## Testing Strategy

| Criterion | Checked by |
| --- | --- |
| 1 | a component test that the surface keeps its mark and title nodes across a step change and calls `startViewTransition` when present and not otherwise; the screenshot walk for direction and reduced motion |
| 2 | component test on the welcome's two buttons sharing one size variant; screenshot at the default width |
| 3 | component test per step counting prominent buttons (variant `default`) as exactly one |
| 4 | component test that the walk and the connect screen render `way-in-position` and the other three do not |
| 5 | component test that each step with somewhere to go renders one `back-control`; screenshots in both directions |
| 6 | a test over the way-in components that no `InputGroup.Addon` is rendered, and a review of button glyphs at ticket review |
| 7 | `node:test` on root's chrome table (moved to a plain module, as `screen.ts` was) that no signed-out state yields a rail; component test that the preferences control changes the locale |
| 8 | component tests: focus on the first field after mount and after a step change; Enter submits; no password field carries a value on mount |
| 9 | screenshot of the step before and the loading after a first run, a join and a sign-in |
| 10, 11 | component tests on the menu: trigger text is the name only; items are the held workspaces with `aria-checked` on the open one, a separator, the manage item; one workspace held |
| 12 | `node:test` on `addressAfterSwitch` over the route table; `node:test` on `switchWorkspace` that `switching` is set before the open and cleared after, and that the screen is `switching` meanwhile |
| 13 | component test driving the trigger with Enter, arrows and Escape, asserting focus return |
| 14 | the screenshot walk, in four combinations and two sizes, at the close; contrast read off the tokens |

## Operational Considerations

The screenshot walk is a person's check at the close ([[rules/testing]]); the tickets carry their
component and `node:test` checks and do not wait on it. The dev launch and screenshot how-to is
the one effort 832 used.

## Technical Risks

- **A view transition across a route change** (the welcome to the walk) runs through SvelteKit's
  navigation; `onNavigate` is where it is started, and a navigation that resolves before the
  snapshot is taken shows no transition. It would first show as the step jumping on that one
  crossing; the fallback is that it jumps, which is correct, only plain.
- **The walk's async state under a transition**: a consent poll started, then back pressed while
  the old contents are still animating. The transition is on pixels only; the state changes at
  once, so the poll is abandoned when back is pressed, as 824 requirement 2 requires. A test holds
  it.
- **Removing `signed-out` touches every caller of the frame's prop** and the settings route's
  signed-out case; a caller missed draws the full rail signed out, which the chrome-table test
  catches.
- **The check indicator's default** stays `dot`; a later caller copying the workspace menu gets
  the check by asking for it, and no other menu changes.

## Constraints and notes of each ticket

### 01 · docs(desktop): the look of the way in and the workspace menu is judged on screen

**Constraints.**

- **Ask the human before launching or driving the app** while they are at the machine.
- Use real query data only, never hand-written samples.
- Design calls follow Apple's guidance first and cite the page
  ([[efforts/843-the-way-in-and-the-workspace-control-read-as-apple-would/evidence/research/what-apple-does-for-the-way-in-and-the-workspace-control]]).
  Lean on Refactoring UI where its navigation file routes a question.

**Notes.** The spec said the look is judged before build tickets are cut. The human asked for the tickets on
2026-09-30, before the prototype ran. So this ticket gates every build ticket by edge instead, and
the spec's constraint was corrected to say so.

### 02 · feat(design): the way in has a surface of its own

**Constraints.**

- Follow [[efforts/843-the-way-in-and-the-workspace-control-read-as-apple-would/spec]], *Architecture*
  and *Interfaces*. The look is what ticket 01 recorded.
- The surface is not a card: no `bg-card`, shadow or ring around the column.
- No new dependency; the transition is feature-detected.

**Notes.**

*Corrected 2026-10-01 by ticket 01 ([[efforts/843-the-way-in-and-the-workspace-control-read-as-apple-would/evidence/prototypes/the-look-of-the-way-in]]): back moved to the content area's corner, the position above the title, and the column placed from the top.*

*Built 2026-10-01: the mark is the 3.5rem tile the look was judged at, not the rail's 2.5rem one;
the plan's `position` of `{ at, of }` gained a `label`, handed in by the caller.*

### 03 · feat(desktop): the way in fills the window

**Constraints.**

- The rail latch (`railIsUp`) keeps its meaning for a switch.
- This is a user-visible change: add the effort's changeset here. Later tickets amend it.

*Built 2026-10-01: `wayInFrom`, which only the signed-out account row called, went with it. The
effort's changeset is `.changeset/the-way-in-has-the-window-to-itself.md`; tickets 09 and 10 had
already added their own.*

### 04 · feat(desktop): language and appearance are one quiet control on the way in

**Constraints.**

- The settings area itself is not changed (spec, *Out of Scope*).

**Notes.**

*Corrected 2026-10-01 by ticket 01 ([[efforts/843-the-way-in-and-the-workspace-control-read-as-apple-would/evidence/prototypes/the-look-of-the-way-in]]): the wall's two ways out of a jam move into this popover.*

*Corrected 2026-10-01 while building: the control lives in the settings feature, since a layer-1
home cannot import the settings area's appearance control; criteria 5 and 6 were a screen's
wiring, and each screen reaches the surface only in tickets 05 to 08, so they carry it.*

### 05 · feat(desktop): the welcome introduces rentable and the wall asks for one thing

**Constraints.**

- What the wall does is unchanged: sign-in, disconnect, the link way in (spec, *Constraints*).

**Notes.**

*Corrected 2026-10-01 by ticket 01 ([[efforts/843-the-way-in-and-the-workspace-control-read-as-apple-would/evidence/prototypes/the-look-of-the-way-in]]): the human chose the welcome's look and asked for plain words and for "can't sign in?" to answer with a sentence.*

*Corrected 2026-10-01 while building ticket 04: the foot control is built there, and each way-in
screen passes it as it moves onto the surface, so the wiring is this ticket's criterion.*

*Built 2026-10-01: the way-in surface gained `named`, so the welcome's "rentable" and the
wall's organization are drawn as written; "rentable" stays in Latin in both locales, as the
wordmark.*

### 06 · feat(desktop): the first run is one surface that changes step

**Constraints.**

- Behaviour and step order are unchanged (spec, *Constraints*).

**Notes.**

*Corrected 2026-10-01 by ticket 01 ([[efforts/843-the-way-in-and-the-workspace-control-read-as-apple-would/evidence/prototypes/the-look-of-the-way-in]]): the human found "before you connect" odd and asked for plain words; the consent's facts leave the way in.*

*Corrected 2026-10-01 while building ticket 04: the foot control is built there, and each way-in
screen passes it as it moves onto the surface, so the wiring is this ticket's criterion.*

*Built 2026-10-01: back from the connect step now lets the consent go before the address moves,
since the route change runs inside a transition; the dashboard action that sat in the first fact
went with the facts.*

### 07 · feat(desktop): the join is one surface that changes step

**Constraints.**

- Behaviour and step order are unchanged (spec, *Constraints*).

**Notes.**

*Corrected 2026-10-01 by ticket 01 ([[efforts/843-the-way-in-and-the-workspace-control-read-as-apple-would/evidence/prototypes/the-look-of-the-way-in]]): the human asked for the link path to read like the first run, in plain words.*

*Corrected 2026-10-01 while building ticket 04: the foot control is built there, and each way-in
screen passes it as it moves onto the surface, so the wiring is this ticket's criterion.*

*Built 2026-10-01: the form's button reads "continue" (`join.continue`), and reading, unreachable
and refused count as step 1; the organization line on the password step stays, since it is read
from the link and is not a field.*

### 08 · feat(desktop): the no-workspace screen and the arrival belong to the way in

**Constraints.**

- [[rules/interface]] *Loading*: the startup bar reports stages, so it stays a bar.

**Notes.**

*Corrected 2026-10-01 while building ticket 04: the foot control is built there, and each way-in
screen passes it as it moves onto the surface, so the wiring is this ticket's criterion.*

*Built 2026-10-01: the surface's title became optional for the loading, which asks nothing;
the shared workspace field takes `glyph={false}` here and keeps its glyph in the settings dialog;
and `shellFor` gives the load after a sign-in to the way in, as the plan's Architecture says,
where ticket 03 had kept the rail for it.*

### 09 · feat(desktop): the workspace control names where you are and checks it

**Constraints.**

- Primitives are edited by hand, never regenerated ([[rules/frontend]], *Components*).
- The manage item goes to the same place the current "workspaces" item does; the settings area is not
  changed.

**Notes.**

*Corrected 2026-10-01 by ticket 01 ([[efforts/843-the-way-in-and-the-workspace-control-read-as-apple-would/evidence/prototypes/the-look-of-the-way-in]]): the menu was built but not drawn on real data; ticket 11's walk judges it on the human's organization.*

*Corrected 2026-10-01 while building: the plan's locale row called `workspaceMenu.members` and
`create` unused, but the settings area's workspace directory and dialog read both, and this ticket
leaves the settings area alone. Criterion 6 now removes only the string the menu alone read. The
spec asks for no string's removal, so no requirement narrows.*

### 10 · feat(desktop): a workspace switch loads the page, not the application

**Constraints.**

- [[rules/data]] on cached queries holds. The plan's *Rejected* table says why an in-place switch
  with no loading lost.

### 11 · test(desktop): every touched screen is walked in both languages and both appearances

**Constraints.**

- This is a human check: it is held to the close of the run, and earlier tickets do not wait on it.
- Ask before driving the app while the human is at the machine.

**Notes.**

*Corrected 2026-10-01 at the human's word: criterion 1's screenshots cover the screens this worktree
could reach, and the screens that need an organization were judged by the human on the running
build, who then called the build ready for merge.*

### 12 · test(desktop): the workspace control opens with Space as well as Enter

**Notes.**

*Appended 2026-10-01 by converge, round 1: ticket 09 tested Enter, the arrows and Escape, and
criterion 13 names Enter or Space.*

### 13 · docs(desktop): the remote-sync context names the consent as the way in now does

**Notes.**

*Appended 2026-10-01 by converge, round 1: ticket 06 renamed the consent's step and button, which
falsified this entry.*

### 14 · fix(design): the way in's motion runs the right way and its measures are the rule's

**Notes.**

*Appended 2026-10-01 from review round 1. The mark's size and the column's offset are the look the
human judged on screen (ticket 01), so the rule is amended to record them rather than the look
changed.*

### 15 · fix(desktop): the foot control offers only what applies, and the wall keeps its focus

**Notes.**

*Appended 2026-10-01 from review round 1.*

### 16 · refactor(desktop): what this effort retired leaves no word or wiring behind

**Notes.**

*Appended 2026-10-01 from review round 1.*

### 17 · docs(desktop): the plan records what was built where the build departed from it

**Notes.**

*Appended 2026-10-01 from review round 1.*

### 18 · fix(desktop): what review round two found is closed

**Notes.**

*Appended 2026-10-01 from review round 2, the last round; built by the orchestrator.*

### 19 · fix(desktop): the password is selected after a failed sign-in, and an unknown switch is refused

**Notes.**

*Appended 2026-10-01 at the human's answer to the close's questions. The same answers accepted one
changeset for the effort over one per ticket (review round 1, standards 6), and read criterion 3
as at most one prominent button, recorded in the spec.*

### 20 · fix(desktop): what the human's walk found is fixed

**Notes.**

*Appended 2026-10-01 from the human's walk. A change opening the window centred at most of the
screen was built and taken out at the human's word ("the app opens big this is wrong"): the
"quarter of the screen" they first saw was the walk's own 640 by 480 viewport emulation, drawn in
the window's corner, not the window. The walk resizes the window itself since. This ticket
reverses ticket 04's criterion 4 (the link to all settings), and with the link gone the settings
page is no longer reached signed out, which answers the human's note that "ending soon" read
oddly there.*

### 21 · fix(desktop): the loading and the way in's lone sentences sit in the middle

**Notes.**

*Appended 2026-10-01 from the human's walk. It narrows ticket 08's "the same column as on a way-in
step" to the same mark and measure: the loading asks nothing and changes no step, so it has nothing
to hold still for, and the human found its bar sitting high.*

### 22 · test(desktop): the period tests pass on the first of a month

**Notes.**

*Appended 2026-10-01 when the merge-ready branch's CI failed its test phase, at the human's word:
"test phase of ci faild read the logs of ci and fix the issue". Tests only, so no changeset.*
