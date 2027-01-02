# AEP's own merge rule decides here

## goal

The project has no merge rule of its own. It says how far along it is and what makes a release, and AEP's built-in
rule does the rest.

- serves: none
- release: i29

## limits

- Nothing outside `.aep/` changes, and nothing is released.

## proof

AEP's `merge.mjs` answers from the lines in `project.md`, and no page under `.aep/` says otherwise.

## decisions

- 2027-01-02: the stage and the users stand in `project.md`. The users' date is the one in `.aep/notes/repository.md`.
- 2027-01-02: `auto-merge: low` is what AEP does here anyway; it stands there all the same.

## done

- The section on merges that an earlier state of this branch had is out again, and so is the old line that made every
  merge wait. Its stricter lines were an agent's, none the person's.
- What makes a release is now described as the workflow and its scripts do it.
- `merge.mjs`: low goes in; medium and high ask, because the app is live and others use it.

## next

- Nothing.
