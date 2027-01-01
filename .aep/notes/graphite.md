---
when: stacking one job's branch on another, or repairing a stack, with gt
checked: 2026-12-22
version: gt 1.8.6
source: gt --help --all, and runs in this repository
---
# Graphite

The repository is on Graphite: `.git/.graphite_repo_config` exists. Look at that
file, never at `gt`, to tell: most `gt` commands set a repository up as a side
effect, and still exit 0.

Several verbs read like git's and do something else, so check
`gt <command> --help` before using one not listed here.

## Commands

```sh
gt track --parent <branch> --no-interactive     # adopt a branch aep open made
gt modify -m "type(scope): summary"             # amend, and restack what is above
gt modify -c -m "type(scope): summary"          # a second commit on this branch
gt log --stack                                  # the stack, drawn
gt restack                                      # rebase each branch onto its parent
gt continue                                     # after resolving a conflict; gt abort gives up
gt move --onto <branch> --no-interactive        # change the parent; descendants follow
```

## Traps

- **`git commit --amend` leaves everything above it on the old commit.** Use
  `gt modify`, which restacks.
- **After a parent is squash-merged, `gt restack` does not help**: the branch it
  would rebase onto is gone. Fetch `main` (`git fetch origin main:main`), then
  `gt move --onto main`. Until then the child's pull request reads `DIRTY`, and
  auto-merge stays on without ever firing.
- **Every prompt hangs where nobody can answer.** Stage first and pass
  `--no-interactive`. `gt move` and `gt rename` with no name both prompt.
- `gt track --force` picks the parent itself and beats `--parent`. Never pass both.
- `gt modify` has no `--file`. Pass a long message with `-m "$(cat message.txt)"`.
- **Rename a branch before its pull request exists.** `gt` drops the link instead
  of moving it, and the next submit opens a second one.

## Not without the human's word

`gt submit` pushes and opens pull requests, unfilled: it takes no title or body.
`gt sync` rewrites local branches against the remote and offers to delete some.
