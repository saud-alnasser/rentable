---
when: a comment, a rule, a note or a commit names an effort, a ticket or a requirement by its number, and you need what it says
checked: 2027-01-01
source: the last commit that held them, fff5021f
---
# Old efforts

Until 2026-12-31 each piece of work had a folder in `.aep/efforts/`, named `<number>-<slug>`, the oldest only `<slug>`:
`spec.md` with the numbered requirements, `notes/tickets.md` with the tickets, `notes/plan.md`, and `evidence/`. What
still held went into the notes, the rules and the feature pages. The folders are in Git alone:

```sh
git ls-tree --name-only fff5021f .aep/efforts/                  # the folders
git show fff5021f:.aep/efforts/<folder>/spec.md                 # one of them
git grep -n "<words>" fff5021f -- .aep/efforts                  # search them all
```

Where one disagrees with the code, a rule or a note, it is the older and loses. A comment may also name
`.aep/references/<tool>.md` or `.aep/contexts/`: those are `.aep/notes/` now, under the same names.
