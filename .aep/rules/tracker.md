---
use-when: "reading, triaging or labelling an issue somebody opened, or resolving a bare #number"
---

# Tracker

Issues are on GitHub, at `saud-alnasser/rentable`. An effort's own issue and pull
request are written by AEP; this page is about everything else.

## Triage

| What it needs | Label |
| --- | --- |
| nobody has looked at it yet | `📝 flag: triage` |
| an answer from whoever opened it | `💬 flag: discussion` |
| ready to be worked on | `🎯 status: ready` |
| will not be done | `🛑 flag: wontfix` |
| a defect, or something new | `🐞 type: bug`, `✨ type: enhancement` |

**`🎯 status: ready` means ready for a person.** An agent takes the issue only
where its text or a comment says so.
*Why: an agent picking up work never cleared for it is worse than a person
picking up work an agent could have done.*

- **Priority is the human's.** An agent never sets one.
- **An assignee is read, never set unasked.**
- **A pull request from outside is not a request for work.** It is triaged only
  when someone names it.
- `#42` may be an issue or a pull request, since GitHub numbers both together:
  try the pull request first.
