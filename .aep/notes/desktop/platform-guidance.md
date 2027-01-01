---
when: a design question is settled by what Apple or Microsoft advises, or the two disagree, or Apple's guideline pages come back empty
checked: 2027-01-01
source: efforts 843 and 846, which read both companies' pages on 2026-09-30 and 2026-10-02; what the app does was checked against the code
---
# What Apple and Microsoft advise, and what rentable does

The app runs on both, and the owner asked for Apple's guidelines first. Where the two disagree, this is the choice made.
One look serves every system; nothing changes by platform.

| Matter | Apple | Microsoft | rentable |
| --- | --- | --- | --- |
| Capitals | title case on buttons and menu items; above all the same everywhere | sentence case, and never all lower case as a style | lower case in the locale files, headings raised ([[rules/frontend]]). Neither company's way; changing it touches every screen and is the owner's decision |
| Main button in a row | at the trailing end | leftmost | trailing, cancel before it |
| The chosen item in a menu | a check mark | a radio item | a check mark in the workspace menu; the dot is the primitive's default |
| The window's frame | don't draw your own | a custom title bar is normal | its own, on every system: a known departure from Apple |

Said by Apple, and easy to get wrong:

- One or two prominent buttons in a view. Choices of equal standing get equal size; style marks the preferred one, not size.
- Never fill in a password field beforehand.
- Nothing critical at the bottom edge of a window or a sidebar: on a Mac it may hang below the screen.
- In one menu group either every item has an icon or none has.
- An ellipsis only where the act still needs something from the person.
- Icons inside a field's leading end are advised for iPhone and iPad only.

Apple says nothing on: a shortcut for switching workspaces, a second line under the current one, or a switcher at the
head of a sidebar at all. Don't claim Apple for these.

Its guideline pages are drawn by script, so a plain fetch is empty. The same text is JSON at
`https://developer.apple.com/tutorials/data/design/human-interface-guidelines/<page>.json`. Material 3's pages are drawn
by script too, and no such address was found.
