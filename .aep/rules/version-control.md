---
use-when: "committing, branching, opening an effort, or preparing work to land"
---

# Version control

This file is yours. The check and the base branch are in `project.md`, and what
else was settled is in `rules.md`.

## What an agent may do

| Without asking | Only when the human allows it |
| --- | --- |
| commit, branch, local rebase, worktrees through `aep open`, local tags | merge a pull request |
| push the effort's own branch and open its draft pull request; `aep land` marks it ready | push `main`, force-push, push tags, release, `gt submit`, `gt sync` |
| read remotes: fetch, the forge's read commands | change the repository's settings, rulesets or labels |

*Why the line sits there: a draft reaches nobody. Merging the "version package"
pull request sends an update to every installed application.*

## One effort, one branch, one pull request

An effort's branch is named for its directory, `<number>-<slug>`, and is created
by `aep open`. The number is the effort's; the `(#N)` on `main` is the pull
request's, and older efforts have two different ones (issue #135 landed as #142).

**Changes may be stacked**, on Graphite (`stack: true`): an effort built on
another branches from it, and `gt track` adopts the branch into the stack
(`[[notes/graphite]]`). Stacking is for work that needs the change beneath
it, so nothing waits for a merge it could be built on.

A session that only settles decisions lands them together, as one `docs:` pull
request.

## Commits

Conventional Commits, `type(scope): summary`. In use: `build`, `chore`, `ci`,
`docs`, `feat`, `fix`, `perf`, `refactor`, `revert`, `test`. A scope names an
engineering domain, so `misc` and `update` are not scopes; leave it out where
none fits. Never write `(#N)` in a subject: GitHub adds it on merge, and a second
one reads like the wrong number.

## How work lands

**Squash is the only merge**, and it drops the commit body:

- **The pull request's title becomes the commit on `main`**, so
  `.github/workflows/pull-request-title.yml` lints it. That check is not
  required, so read it before asking for a merge.
- **A closing keyword goes in the pull request's body**, never in a commit: a
  later cherry-pick would close an issue nobody merged.

`integration` is the one required check, and the branch has to be up to date with
`main`. **Packaging is not proved before merge**: the check compiles the binary
and stops, and bundling and signing run in `release.yml` on `main`.

**A change a user can notice needs a changeset**, in the same commit
(`[[notes/changesets]]`). Nothing checks for a missing one, and without it
the change ships unannounced. Dependency bumps and refactors nobody can observe
need none.
