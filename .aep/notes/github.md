---
when: reading or writing this repository's issues, pull requests, labels, checks or rules on GitHub
checked: 2026-12-27
version: gh 2.106.1
source: gh --help, and the repository's settings read with gh api on 2026-12-22
---
# GitHub

`origin` is `saud-alnasser/rentable`, **public**, default branch `main`. What is
written here is read by anyone: nothing private from another project goes in.

## How this repository runs it

**The ruleset on `main`:** pull requests only, squash merges only, a linear
history, a code owner's review, and the check `integration` passing on a branch
that is up to date.

**Labels**, one writer per family:

| Family | Written by |
| --- | --- |
| `status:`, `size:`, `type:` on pull requests, `flag: dependencies`, `flag: breaking changes`, `flag: release` | `.github/workflows/effort-status.yml` |
| `type:` on issues, `priority:`, every other flag | people and agents; the issue forms set the first ones |

**Workflows:**

| Workflow | Does |
| --- | --- |
| `integration.yml` | the required check: AEP's own check, types and format, ESLint, both test suites, the frontend build, and a release build of the shell |
| `pull-request-title.yml` | lints the title |
| `effort-status.yml` | the labels above |
| `warm-cache.yml` | on `main`, writes the cargo cache every pull request reads |
| `release.yml` | on `main`: opens the "version package" pull request, and once it merges builds and signs the installers and puts them on a draft release, which a person publishes |

## Traps

- **A green `integration` may not have run.** It remembers the tree: the same
  files under a new commit pass in seconds without a step running. To see the run
  that did the work, `gh run list --workflow integration.yml`, then
  `gh run view --job=<id>`.
- **A `cancelled` run may still have proved the tree.** On #748 every step passed
  and the cancellation landed on the clean-up. Read its steps.
- **The Rust steps are skipped where the change cannot affect the Rust side.** What
  counts is the `inputs` of `test:rust` in `turbo.json`, and how CI runs those steps;
  the step "classify the change" prints which file it was.
- Label names carry their emoji and are matched byte for byte. Copy them from
  `gh label list --limit 500`.
- **A closed issue blocks nothing**, so an issue closed by a stray `Closes #N`
  looks delivered. Reopen it with a comment that says why.
- The efforts before #773 kept their tickets as sub-issues, 143 of them, all
  closed. Read them with
  `gh issue view <number> --json subIssues,subIssuesSummary`.
- Renovate's and the release bot's pull requests are theirs: never edit them.
