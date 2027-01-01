---
use-when: "committing, branching, starting a job, or preparing work to land"
---

# Version control

This file is yours. The check and the base branch are in `project.md`, and what
else was settled is in `rules.md`.

## What an agent may do

| Without asking | Only when the human allows it |
| --- | --- |
| commit, branch, local rebase, work folders in `.aep/worktrees/`, local tags | merge a pull request that waits, as the next section says |
| push the job's own branch, open its draft pull request and mark it ready; merge it when the next section lets it | push `main`, force-push, push tags, release, publish a draft release, `gt submit`, `gt sync` |
| read remotes: fetch, the forge's read commands | change the repository's settings, rulesets or labels |

## Which merges wait

The application is in production and has users (`project.md`), so the risk of a
change decides. Its pull request names it: `Merge risk: low, medium or high,
because …`.

**A job's own pull request goes into `main` without asking** when its risk is low, or
when it touches only files under `.aep/`, and nothing in the list below applies. Its
checks have passed on the last commit: the project's own, `integration` and the
title's. Never get past a check or a review with `--admin`, and never approve in the
owner's name.

**It waits for the human's yes**, whatever its risk and also under `.aep/`, when it

- is above low risk and touches anything outside `.aep/`;
- comes from a bot or from somebody else: the ruleset wants the owner's review there;
- releases, or changes how a release is made, such as the "version package" pull
  request, the name or version in `apps/desktop/package.json` or
  `apps/desktop/tauri/Cargo.toml`, `.changeset/config.json`,
  `.github/workflows/release.yml`, the `.github/changeset-*.cjs` scripts, or the
  updater's settings and key;
- does what can't be undone, or removes what is saved nowhere else;
- costs money;
- touches keys or access, a workflow's secrets and permissions among them;
- changes what waits for a yes: this section, the table above, the principles in
  `rules.md`, any rule about keys, access or releases (`rules/credentials.md` among
  them), or the stage, the users and `auto-merge` in `project.md`.

*Why the line sits there: an ordinary merge only collects in `main`. `release.yml`
runs on it and gathers the changesets in the "version package" pull request. Merging
that one pushes the version's tag and builds signed installers onto a draft release,
and publishing the draft offers the update to every installed application. Where that
build failed or its draft is gone, the next ordinary merge makes the draft again; it
still reaches nobody until a person publishes it.*

## One job, one branch, one pull request

A job's branch has the job's short name. The `(#N)` on `main` is the pull request's
number. Up to #882 the work was done in efforts, `<number>-<slug>`, and older ones have
two numbers (issue #135 landed as #142); `[[notes/old-efforts]]` says how to read one.

**Changes may be stacked**, on Graphite: a job built on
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
  required, so read it before a merge.
- **A closing keyword goes in the pull request's body**, never in a commit: a
  later cherry-pick would close an issue nobody merged.

`integration` is the one required check, and the branch has to be up to date with
`main`. **Packaging is not proved before merge**: the check compiles the binary
and stops, and bundling and signing run in `release.yml` on `main`.

**A change a user can notice needs a changeset**, in the same commit
(`[[notes/changesets]]`). Nothing checks for a missing one, and without it
the change ships unannounced. Dependency bumps and refactors nobody can observe
need none.
