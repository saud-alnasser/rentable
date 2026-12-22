---
use-when: "about to create or delete anything on disk, choosing where a build writes, or writing a brief for an agent that will"
---

# The project directory is the boundary

This tightens `[[protocol]]`'s rule *Write only inside the project*, for the
session and for every agent it sends out.

## Nothing is made or deleted outside the project

Every file or folder an agent makes, edits or deletes sits inside the repository.
Notes, drafts and helper scripts go in `.aep/scratch/`. The system's temp folder
is reached only through a language's temp API, never by a typed path, and what
goes there is removed before the run ends. A build or a worktree never goes there.

What a tool writes on its own (cargo's registry, the pnpm store) is not an act of
the run. Choosing where it writes is: `CARGO_TARGET_DIR` and `--out-dir` point
inside the project.

*Why: agents of efforts 851 and 854 made `C:/ct`, `C:/t`, `C:/w851` and more at
the root of the drive, one of them 15 GB: clutter the human found by chance and
never asked for.*

## Where things go inside it

- **A worktree** goes under `.aep/worktrees/`, whatever the work.
- **Rust build output** has a short folder of its own
  (`[[references/cargo]]`), because a worktree's own `target` is too deep for
  Windows. That is what sent builds to the drive's root.

## Blocked inside it, stop and report

An agent that cannot work inside the boundary, over a path too long, a full disk
or a tool that insists on a place, **stops and says what blocked it**. It never
picks a place of its own.

*Why: an agent of effort 854 hit the path limit and moved a 15 GB build to
`C:/t854-18` without saying so.*

## A brief names the places

A brief for another agent gives the worktree and the build folder by full path
and says nothing is written anywhere else. It never offers a place outside them.

*Why: an agent reads its brief before any rule, and one that said `C:/t/r851-18`
was where the folders at the drive's root started.*

## What a run makes, it removes

A build folder goes when its worktree does, and a report names anything left on
disk and why. **Windows refuses to remove a folder a shell stands in**: step out
of a worktree before closing its effort.

*Why: build folders outlive the work they served, and nobody else knows they are
spent.*
