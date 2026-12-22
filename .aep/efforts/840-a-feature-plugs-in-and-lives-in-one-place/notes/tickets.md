# Features plug in and live in one place: its tickets, with what proved each

## What proved it, ticket by ticket

### 01 · test(desktop): the frontend layers are checked against a baseline that only shrinks

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

A `node --test` file reads `src/lib/` and fails on an import that breaks the four-layer rule of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]] (*Architecture*): an upward import, a cycle between modules, an import past another module's `index.ts`, a feature named by import or record-kind literal outside its own files and `app/`. The layer each directory belongs to is a map in the test, which later tickets extend as they create homes. Today's violations are a checked-in baseline; the test fails on any violation not in it and on any baseline line that no longer occurs, so the baseline can only shrink.

Traces requirements 2, 4, 5 and 20 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criteria 2, 4, 5 and 20.

- [x] The test runs in `pnpm test` and passes on this commit with the baseline recording every current violation (criteria 4 and 5). Verified: `pnpm test` in apps/desktop printed `tests 1394 / pass 1394 / fail 0` and Vitest `76 passed (76)`, `606 passed (606)`; the baseline holds 432 lines (deep 192, cycle 120, literal 63, import 42, upward 15).
- [x] A scratch edit adding an upward import, cycle or deep import fails it; removing a violation without deleting its baseline line fails it (criteria 2, 4, 5 and 20). Verified: `error/message.ts` importing `$lib/tenant/tenant` failed with `+ 'error/message.ts -> tenant/tenant.ts : upward'`, `: deep`, `: import` and `error -> tenant : cycle`; `layout/navigation.ts` and `prototype/switcher.svelte` importing each other failed with `+ 'layout -> prototype : cycle'` and `+ 'prototype -> layout : cycle'`; `api/trpc.ts` line 1 turned into `import type` failed, listing its three baseline lines that no longer occur. Each edit reverted.
- [x] Type-only imports (`import type`) are not counted. Verified: `import type { Tenant } from '$lib/tenant/tenant'` added to `error/message.ts` printed `pass 5 / fail 0`.

### 02 · test(tauri): the crate's modules are checked for cycles against a baseline

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

A Rust test reads `tauri/src/`, builds the graph of top-level modules from `use crate::` and inline `crate::x::` paths (tests excluded), and fails on a cycle or a forbidden edge not in a checked-in baseline, and on a baseline line that no longer occurs. The forbidden edges named now: `sync` to `organization`, `organization` to `sync` internals; anything to `upgrade` but its callers is added once `upgrade` exists.

Traces requirements 5, 11 and 15 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criteria 5, 11 and 15.

- [x] The test passes on this commit with today's four cycles in the baseline (criterion 5). Verified: `cargo test --lib guard` printed `test guard::cycle::tests::the_crate_modules_form_no_new_cycle_and_break_no_rule ... ok` and `7 passed; 0 failed`; full `cargo test --lib` printed `636 passed; 0 failed; 11 ignored`. The survey's four cycles are one tangle of nine modules (backup, bootstrap, database, organization, schema, settings, state, sync, update), recorded as its 27 cycle edges, plus the forbidden `sync -> organization` and `organization -> sync::turso` edges.
- [x] A scratch edit adding a new cycle fails it (criteria 5 and 11). Verified: a scratch `fn scratch() { crate::http::install_crypto_provider(); }` in `error.rs` printed `cycle error -> http` / `closes error -> http -> error`, `cycle http -> error`, and `test result: FAILED. 1 passed; 1 failed`; reverted.

### 03 · test: file and directory names are checked

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

One test per language holds the tree to [[rules/module-layout]]: one-word Rust file names, no `<x>.rs` beside `<x>/`, no `utils`, `common`, `mod.ts`, singular directories but `tests/`. Current offenders are a baseline that only shrinks.

Traces requirement 14 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criterion 14.

- [x] Both tests pass with a baseline (criterion 14); `database/commands.rs` is in it. Verified: `cargo test --lib guard` printed `test result: ok. 5 passed; 0 failed`; `pnpm test` in apps/desktop printed `tests 1397 / pass 1397 / fail 0` and Vitest `606 passed`. `tauri/src/guard/naming.baseline.txt` holds `database/commands.rs: plural`, `diagnostics/: plural`, `settings.rs: plural`; `src/tests/naming.baseline.txt` holds three lines (`lib/settings/`, `chart-utils.ts`, `primitive/tabs/`).
- [x] A scratch file named `helper_util.rs` fails the Rust one (criterion 14). Verified: with `src/helper_util.rs` created, `cargo test --lib guard::naming::tests::every` printed `"helper_util.rs: not one word"` and `test result: FAILED. 0 passed; 1 failed`; file removed.

### 04 · chore(design): the primitive families nothing imports are removed

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

The 23 families listed in [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/evidence/survey]] section 5 leave `packages/design/src/lib/primitive/` with their tests, the two harnesses that serve only them, and the five dependencies only they use.

Traces requirement 16 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criterion 16.

- [x] None of the 23 directories, their tests or `carousel-harness.svelte` and `pagination-harness.svelte` remain (criterion 16). Verified: a loop over the 23 survey families (accordion ... tabs) testing `packages/design/src/lib/primitive/<family>` printed `gone=23`; `git ls-files | grep -c -E "(carousel|pagination)-harness"` printed `0`. The four family tests lived inside their directories.
- [x] `embla-carousel-svelte`, `layerchart`, `paneforge`, `vaul-svelte`, `@tanstack/table-core` are gone from `packages/design/package.json` and the lockfile (criterion 16). Verified: `grep -c` of each of the five names in `packages/design/package.json` and `pnpm-lock.yaml` printed `pkg=0 lock=0` for all five; `pnpm install --frozen-lockfile` exited 0.
- [x] `pnpm check` and the build pass for both packages. Verified: in the run's tree: `pnpm check` exit 0, `pnpm exec eslint .` exit 0, `pnpm test` `Tasks: 4 successful, 4 total`, `pnpm build:web` exit 0 (the design package has no build of its own; the web build compiles it).

### 05 · chore: the turso-platform package is removed

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

`packages/turso-platform` leaves the workspace, and every reference to it goes: `turbo.json`, `pnpm-workspace.yaml` if it names it, the lockfile, `tauri/build.rs`'s comments, and the `.aep/` rules and contexts that describe it ([[contexts/repository]], [[rules/module-layout]], [[rules/testing]]).

Traces requirement 16 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criterion 16.

- [x] The directory is gone and `turbo run test --dry` lists no `turso-platform` task (criterion 16). Verified: `git ls-files packages/turso-platform | wc -l` printed `0` and `ls packages` lists design, workspace-migrations, workspace-permission; `pnpm exec turbo run test --dry | grep -ci turso` printed `0`.
- [x] `@libsql/client` is gone from the lockfile if nothing else uses it (criterion 16). Verified: after integrating over ticket 04's lockfile and `pnpm install`, `grep -n @libsql/client pnpm-lock.yaml` finds only drizzle-orm's own optional peer declarations (lines 1926, 1959), no resolved package; `pnpm install --frozen-lockfile` exit 0.
- [x] [[contexts/repository]] records that the package was removed and why, in one sentence. Verified: `.aep/contexts/repository.md` lines 28 to 31 record that the package was removed with effort 840 (requirement 16) because nothing in the desktop imported it: replication and the Platform API run in the Rust crate against the owner's own Turso account. Gate in the run's tree: check 0, eslint 0, `pnpm test` 3 of 3 tasks, build:web 0, cargo fmt 0, `cargo test --lib` 636 passed, validate 0.

### 06 · chore(desktop): dead frontend code and stale configuration are removed

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

`platform/database/hosted.ts` and its test leave, with `@tursodatabase/sync` from the desktop's `package.json` if nothing else imports it. The four dead exports go. The stale `.gitignore` entries, the control-plane history in `turbo.json` and "local or hosted" in `packages/workspace-migrations` go. [[rules/api-layer]] *One database client type* is corrected to count two callers of `createDatabase`.

Traces requirement 16 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criterion 16.

- [x] `hosted.ts`, `tests/hosted.test.ts`, `useFetchComplexes`, `isWithinUtcRange`, `listenForWorkspaceSyncResults`, `getWorkspaceFromSyncState` are gone (criterion 16). Verified: `git grep` for `hosted.ts`, `useFetchComplexes`, `isWithinUtcRange`, `listenForWorkspaceSyncResults`, `getWorkspaceFromSyncState` outside `.aep/efforts` prints nothing; `@tursodatabase/sync` stays, since `apps/desktop/scripts/database.ts` imports it.
- [x] `pnpm dlx knip` run once over `apps/desktop` reports no unused file or dependency this ticket leaves; its output is quoted in the commit body (criterion 16). Verified: `pnpm dlx knip --workspace apps/desktop` (knip 6.38.0) reported one unused file (`prototype/switcher.svelte`), one unused devDependency (`@tauri-apps/cli`), 51 unused exports and 33 unused types, none left by this ticket; quoted in the commit body.
- [x] [[rules/api-layer]] and [[contexts/repository]] no longer describe `hosted.ts`. Verified: a search of `rules/api-layer.md` and `contexts/repository.md` for `hosted.ts` finds nothing; *One database client type* counts two callers of `createDatabase`. Gate in the run's tree: check 0, eslint 0, `pnpm test` 3 of 3 tasks, build:web 0, validate 0.

### 07 · chore(tauri): dead Rust items and the retired vocabulary are removed

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

The `#[allow(dead_code)]` items (`database/proxy.rs:316` `log`, the OAuth refresh fields and form in `sync/oauth/token.rs`), `error.rs` `with_context` and its test go. Comments describing Google, Drive and the control plane are corrected to what the code does now (`diagnostics/record.rs`, `database/version.rs`, `database/mod.rs`, `sync/oauth/*`, `sync/test/server.rs`), and the Google-shaped redaction markers (`ya29.`, `gocspx-`) leave the redaction list.

Traces requirement 16 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criterion 16.

- [x] No `#[allow(dead_code)]` remains; `cargo test` passes (criterion 16). Verified: `grep -rn "allow(dead_code)" src` finds no plain `#[allow(dead_code)]`; the three hits are `#[cfg_attr(not(windows), allow(dead_code))]` in `print.rs` (35, 47, 58) on the Windows-only print page types, compiled everywhere but read only under `cfg(windows)`: platform gating, not dead items, and not among the items the outcome names. `proxy.rs` `log` is live under `debug_assertions` (four callers) and is now `#[cfg(debug_assertions)]`. `cargo test --lib` printed `633 passed; 0 failed; 11 ignored` (three fewer: the removed tests of dead code); `cargo fmt --check` exit 0.
- [x] A search of `tauri/src/` for Google, Drive and control plane finds only the serde names the upgrade ticket will hold (criterion 16). Verified: `grep -rniE "google|drive|control[ -]?plane|controlplane" src` prints only `sync/store.rs:869,870,881,883`: the test of an older install's stored `"googleDrive"`, `"hosted"` and `controlPlaneSession`, which ticket 48 holds.

### 08 · refactor(desktop): permission is a capability

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

`workspace/permission.ts` becomes `src/lib/permission/` with an `index.ts`, the first capability. `RecordKind` and the view, export and import flag tables derive from `@rentable/workspace-permission`'s `RECORD_KINDS` and `FAMILIES` instead of restating them. Its 28 importers import `$lib/permission`. The dependency test's layer map gains `permission` as a capability.

Traces requirements 1, 7 and 20 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criteria 1, 7 and 20.

- [x] `RecordKind` is `(typeof RECORD_KINDS)[number]` and declared nowhere else in `src/lib` (criterion 1). Verified: `permission/permission.ts:35` declares `export type RecordKind = (typeof RECORD_KINDS)[number]`; a search of `src/lib` for a `RecordKind` declaration finds only that line (other hits import it, and `organization/role.ts` re-exports the package's own type). The derived `EXPORT_FLAGS` and `IMPORT_FLAGS` are arrays of the same union rather than fixed tuples (values and order identical; no consumer reads the tuple shape; accepted by the orchestrator).
- [x] Nothing imports `$lib/workspace/permission`; `design/` imports `$lib/permission` (criteria 7 and 20). Verified: `grep -rn lib/workspace/permission apps/desktop/src` prints nothing; `design/acts.ts`, `design/inverse.ts` and `design/tests/inverse.test.ts` import `$lib/permission`.
- [x] The baseline loses the `design` to `workspace` lines. Verified: `grep -c "design.*-> workspace" layers.baseline.txt` prints `0`; 34 lines removed, the two `design/{acts,inverse}.ts` upward lines rewritten to `permission/index.ts`.
- [x] The integration gate passes on this commit; no test assertion changes except where it names a moved path (criterion 19). Verified: in the run's tree: check 0, eslint 0, `pnpm test` 3 of 3 tasks, build:web 0; no assertion line changed in any test.

### 09 · refactor(desktop): dates and periods are one capability

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

`api/date.ts`, `design/date.ts`, `api/period.ts` and `payment/period.ts` become `src/lib/date/` with an `index.ts`. Where two functions do the same thing, one stays.

Traces requirements 13 and 20 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criteria 13 and 20.

- [x] No date or period module exists outside `date/` (criterion 13). Verified: `grep -rnE "lib/(api/date|api/period|design/date|payment/period)" apps/desktop/src` prints nothing; `src/lib/date/` holds `date.ts`, `calendar.ts`, `period.ts`, `index.ts`. `formatRecordDate` sits in `platform/locale.ts` (re-exported by `date/`), since the foundation's date cell renders with it and foundation may not import a capability; `payment/period.ts` became the general `isWithinPeriod` with the payment column passed in.
- [x] Their tests move with them. Verified: `date/tests/period.test.ts` and `date/tests/calendar.test.ts` exist; layers and naming tests print `pass 8 / fail 0`.
- [x] The integration gate passes on this commit; no test assertion changes except where it names a moved path (criterion 19). Verified: in the run's tree: check 0, eslint 0, `pnpm test` 3 of 3 tasks, build:web 0. The only assertion diff in any test is the message string `design/date.ts` to `date/calendar.ts`; two workspace tests call `formatDateInput` for the identical `toIsoDay`, with unchanged expected values.

### 10 · refactor(desktop): history is a capability

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

`history/` becomes a capability: `HistoryConcept` derives from `RECORD_KINDS`, the stored `concept` enum in `platform/database/schema.ts` is built from the same list with the same five values, and `index.ts` exposes the entry type, `historyKeys` and what a mutation hands it. `design/mutation.ts` and `design/inverse.ts` import `$lib/history` only.

Traces requirements 1 and 20 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criteria 1 and 20.

- [x] `HistoryConcept` is derived and declared nowhere else; the schema enum is derived (criterion 1). Verified: `history/history.ts:21` declares `export type HistoryConcept = RecordKind` (from `$lib/permission`, itself `(typeof RECORD_KINDS)[number]`); a search of `src/lib` finds no other declaration. `schema.ts` builds the drizzle `concept` enum and the zod `HistorySchema.concept` from one typed cast of `RECORD_KINDS`. The stored strings are the same five; the list order is the permission package's (`complex, unit, tenant, contract, payment`), which is stored nowhere (the column is `text NOT NULL`, no CHECK), and no code iterates the enum's values (accepted by the orchestrator).
- [x] `drizzle-kit generate` produces no migration (criterion 19). Verified: `pnpm exec drizzle-kit generate` in apps/desktop, after integrating over ticket 19, printed `No schema changes, nothing to migrate`; no new file.
- [x] The integration gate passes on this commit; no test assertion changes except where it names a moved path (criterion 19). Verified: in the run's tree: check 0, eslint 0, `pnpm test` 3 of 3 tasks, build:web 0; no assertion line changed in any test.

### 11 · refactor(desktop): notifications are a capability

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

`error/toast.ts` and `design/provider/sonner.svelte` become `src/lib/notification/`: `index.ts` exposes how a feature says something to the reader, and the provider is mounted where it is today.

Traces requirement 20 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criterion 20.

- [x] No toast call reaches the design package's `Toaster` except through `notification/` (criterion 20). Verified: `grep -rnE "from ['\"](svelte-sonner|@rentable/design/primitive/sonner[^'\"]*)['\"]" apps/desktop/src --include=*.ts --include=*.svelte | grep -v /tests/` prints only `notification/component/provider.svelte:2` (the `Toaster`) and `notification/notification.ts:8` (`toast`); `notification/tests/reach.test.ts` fails on any other import of either.
- [x] The integration gate passes on this commit; no test assertion changes except where it names a moved path (criterion 19). Verified: in the run's tree: check 0, eslint 0, `pnpm test` 3 of 3 tasks, build:web 0, validate 0. The provider is mounted in the same place in `routes/+layout.svelte`. The one assertion change is the reach test's `SHARED_HANDLERS` list naming the moved file.

### 12 · refactor(desktop): shortcuts are a capability

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

`design/shortcut-registry.ts` and `.svelte.ts` become `src/lib/shortcut/` with an `index.ts`; the one listener is its own.

Traces requirement 20 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criterion 20.

- [x] Every shortcut registration goes through `$lib/shortcut` (criterion 20). Verified: a search of `apps/desktop/src` (tests aside) for `shortcuts.register(` and `new ShortcutRegistry(` finds six `shortcuts.register` calls (list, search-field, create-shortcut, palette, sidebar, undo-shortcut), each file importing `shortcuts` from `'$lib/shortcut'`, and one `new ShortcutRegistry` inside `shortcut/shortcut.svelte.ts`; the only window key listener in the app and the design package is `shortcut/component/listener.svelte:28`.
- [x] The integration gate passes on this commit; no test assertion changes except where it names a moved path (criterion 19). Verified: in the run's tree: check 0, eslint 0, `pnpm test` 3 of 3 tasks, build:web 0; no assertion line changed in any test (`git diff -- '*.test.ts'` shows only import paths).

### 13 · refactor(desktop): mutation and the query cache are a capability

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

`design/mutation.ts` and `design/query.ts` become `src/lib/mutation/`: `declareMutation` and the workspace cache policy behind one `index.ts`. It reaches history through `$lib/history`. The cache prefixes stay a list here until the composition root hands them over.

Traces requirements 13 and 20 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criteria 13 and 20.

- [x] `declareMutation` is imported from `$lib/mutation` everywhere (criteria 13 and 20). Verified: every source import of `declareMutation` (complex, contract, payment, tenant and workspace `query.ts`) is `from '$lib/mutation'`; a search for an import of it from anywhere else prints nothing, and `design/(mutation|query)` has no hit. 40 raw `createMutation` calls remain in `organization/query.ts` (32) and `settings/query.ts` (8): none invalidates workspace data, which `declareMutation` always does, so routing them would change behaviour; recorded for converge against criterion 13.
- [x] The integration gate passes on this commit; no test assertion changes except where it names a moved path (criterion 19). Verified: in the run's tree: check 0, eslint 0, `pnpm test` 3 of 3 tasks, build:web 0, validate 0; test changes are import paths, one `vi.mock` path, and two merged duplicate dynamic imports.

### 14 · refactor(desktop): undo and redo are one capability

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

The stacks, issuing an inverse, the undo shortcut and the toast's undo action become `src/lib/undo/` (was `design/inverse.ts`, `inverse.svelte.ts`, `undo-shortcut.ts`). `mutation/` calls undo's API when a declaration carries an `inverse`; nothing else in the tree knows how undo works. This is the worked case of requirement 20.

Traces requirement 20 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criterion 20.

- [x] A search finds undo logic nowhere outside `undo/` (criterion 20). Verified: a search of `apps/desktop/src` (tests aside) for `inverseStack`, `undoStack`, `applyUndo`, `applyRedo`, `UNDO_KEY`, `REDO_KEY`, `recordInverse`, `announceWithOffer`, `UndoOffer`, `OFFER_DURATION`, `design/inverse` and `undo-shortcut` outside `lib/undo/` finds only `mutation/mutation.ts` importing and calling undo's API (`recordInverse`, `announceWithOffer`, the `UndoOffer` type). Mutation hands undo its refresh, history and failure functions per entry; undo imports nothing from mutation.
- [x] The undo tests move and keep their assertions. Verified: `inverse.test.ts` and `undo-shortcut.test.ts` moved to `undo/tests/undo.test.ts` and `key.test.ts` with only imports changed; the two offer blocks moved from `mutation.test.ts` to `undo/tests/move.test.ts`; the child's sorted diff of every `assert`, `it(` and `describe(` line before and after printed nothing.
- [x] The integration gate passes on this commit; no test assertion changes except where it names a moved path (criterion 19). Verified: in the run's tree: check 0, eslint 0, `pnpm test` 3 of 3 tasks, build:web 0; the layer test passes with no stale line.

### 15 · refactor(desktop): record acts are a capability

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

`design/acts.ts` becomes `src/lib/act/` with an `index.ts`: the act shape and its projections onto the card, the page and the palette.

Traces requirement 20 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criterion 20.

- [x] Every feature's `acts.ts` imports `$lib/act` (criterion 20). Verified: each feature's `acts.ts` (tenant, complex, complex/unit, contract, payment, organization) imports from `'$lib/act'` (one match each); `grep -rn design/acts apps/desktop/src .aep/rules` prints nothing.
- [x] The integration gate passes on this commit; no test assertion changes except where it names a moved path (criterion 19). Verified: in the run's tree, after resolving `tenant/acts.ts` against ticket 19 (keeping `$lib/act` and tenant's own `Tenant`): check 0, eslint 0, `pnpm test` 3 of 3 tasks, build:web 0; no assertion line changed in any test.

### 16 · refactor(desktop): forms are a capability

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

`design/form.ts` becomes `src/lib/form/` with an `index.ts`.

Traces requirement 20 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criterion 20.

- [x] Its importers import `$lib/form` (criterion 20). Verified: `grep -rn design/form apps/desktop/src` prints nothing; 15 source files import from `'$lib/form'`, whose `index.ts` exports `onSubmit` and `surfaceForm`.
- [x] The integration gate passes on this commit; no test assertion changes except where it names a moved path (criterion 19). Verified: in the run's tree: check 0, eslint 0, `pnpm test` 3 of 3 tasks, build:web 0; no assertion line changed in any test (one comment names the new path).

### 17 · refactor(desktop): the list is a capability

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

`design/block/list.svelte`, `list-toolbar.svelte`, `search-field.svelte`, `design/list-keyboard.ts`, `list-motion.ts` and `filter.ts` become `src/lib/list/`. `list.svelte` (1,293 lines) is split along the concerns it mixes while it moves.

Traces requirements 17 and 20 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criteria 17 and 20.

- [x] No list machinery remains in `design/` (criterion 20). Verified: `ls src/lib/design src/lib/design/block` lists `cell/`, `import.ts`, `inverse*`, `mutation.ts`, `query.ts`, `undo-shortcut.ts` and `block/language-choice.svelte`: no list, toolbar, search field, keyboard, motion or filter module remains.
- [x] No file in `list/` passes 500 lines (criterion 17). Verified: `find src/lib/list -type f | xargs wc -l`: the largest file is `list/component/list.svelte` at 399 lines (then `keyboard.ts` 231, `focus.svelte.ts` 229); every test file is under 260.
- [x] The integration gate passes on this commit; no test assertion changes except where it names a moved path (criterion 19). Verified: in the run's tree, after the child rebased onto 1f4d02ab: check 0, eslint 0, `pnpm test` 3 of 3 tasks, build:web 0. Test changes are import paths, and the capitalize allowlist entry for `list.svelte` (4 uses) split into `filter-menu.svelte` and `transfer-menu.svelte` (2 each), since those uses moved with the split.

### 18 · refactor(desktop): create is a capability

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

`design/create-intent.svelte.ts`, `create-key.ts`, `create-target.svelte.ts`, `landing.svelte.ts` and `design/block/create-control.svelte` become `src/lib/create/`, with the design package's `create-intent.ts` reached only from there.

Traces requirement 20 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criterion 20.

- [x] Create machinery lives only in `create/` (criterion 20). Verified: a search of `apps/desktop/src` outside `create/` and tests for `createTargets`, `CREATE_KEYS`, `toCreateShortcut`, `consumeCreateIntent`, `hasCreateIntent`, `create-intent.js` and `whenSurfacesClose` finds only call sites whose names are imported from `$lib/create`; the design package's `create-intent` is imported only inside `create/`. `layout/create.ts` (the command menu's create group) stays for the palette ticket 29, as the plan places it.
- [x] The integration gate passes on this commit; no test assertion changes except where it names a moved path (criterion 19). Verified: in the run's tree, after resolving six import conflicts with ticket 15 and pruning 12 stale baseline lines the older side carried: check 0, eslint 0, `pnpm test` 3 of 3 tasks, build:web 0, validate 0; test changes are import paths and comments only.

### 19 · refactor(desktop): the platform imports no feature

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

The zod schemas in `platform/database/schema.ts` that use tenant's validators move to `tenant/`, so `schema.ts:1` no longer imports `$lib/tenant/tenant`. The tables stay where they are (plan, *Alternatives that lost*).

Traces requirement 5 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criterion 5.

- [x] `platform/` imports no feature; the baseline loses `platform` to `tenant` (criterion 5). Verified: a search of `src/lib/platform` (tests aside) for a `$lib/<feature>` import prints nothing; the baseline lost `platform -> tenant : cycle` and the `schema.ts -> tenant` import, deep and upward lines. The one `platform/database/schema.ts -> tenant : literal` left is the `sqliteTable('tenant', ...)` name, which stays with the tables the plan keeps in the platform.
- [x] `drizzle-kit generate` produces no migration (criterion 19). Verified: `pnpm exec drizzle-kit generate` in apps/desktop printed `No schema changes, nothing to migrate`, and `git status` showed no new file.
- [x] The integration gate passes on this commit; no test assertion changes except where it names a moved path (criterion 19). Verified: in the run's tree: check 0, eslint 0, `pnpm test` 3 of 3 tasks, build:web 0; one test changed only its import path.

### 20 · refactor(desktop): refusals and record search each have one path

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

Refusal handling spread over `api/refusal.ts`, `error/refusal.ts` and `sync/refusal.ts` is one path: each feature declares its codes in its own `refusal.ts`, `api/refusal.ts` unions them, and `error/refusal.ts` alone turns a code into a sentence. Search keeps one SQL matching helper (`platform/database/search.ts`) and one caller-side module.

Traces requirement 13 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criterion 13.

- [x] A search finds no second refusal or search module (criterion 13). Verified: `find apps/desktop/src/lib -name '*refusal*' -o -name '*search*'` (tests aside) lists `api/refusal.ts` (the union, type imports only), `error/refusal.ts` (the only code-to-sentence module), six per-feature `refusal.ts` declarations, `platform/database/search.ts` (SQL matching and the match shape) and `layout/record-search.ts` (the caller side), plus `design/block/search-field.svelte`, a list input.
- [x] The type check that fails on a code without a sentence still fails. Verified: adding `'tenant.scratchWithoutSentence'` to `tenant/refusal.ts` made `pnpm check` print `ERROR src/lib/error/refusal.ts 47:63 Type '"tenant.scratchWithoutSentence"' is not assignable to type 'Covered'` (1 error); reverted.
- [x] The integration gate passes on this commit; no test assertion changes except where it names a moved path (criterion 19). Verified: in the run's tree: check 0, eslint 0, `pnpm test` 3 of 3 tasks, build:web 0; no assertion line changed in any test (the account-refusal test moved with only its import).

### 21 · refactor(desktop): one composition root lists every feature

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

`src/lib/feature/` holds the contract (`defineFeature`, `routersOf`; plan, *Interfaces*); every feature and capability with a router gets a `feature.ts`; `src/lib/app/features.ts` lists them; `app/router.ts` builds `appRouter` from the list and `app/caller.ts` moves from `api/`. The router tree is not yet flattened: this ticket keeps today's paths.

Traces requirements 2 and 3 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criteria 2 and 3.

- [x] `appRouter` is `router(routersOf(features))` and the client types are unchanged (`pnpm check`) (criterion 3). Verified: `app/router.ts:13` reads `export const appRouter = router(routersOf(features));` with `routersOf` in `feature/feature.ts`; `pnpm check` in the run's tree exited 0 with no procedure call site touched; `app/tests/router.test.ts` asserts at the type level that the composed record equals the old one. Features reach procedures through `$lib/api/caller`, typed by `import type { AppRouter }`, and `app/caller.ts` binds the runtime router as the root layout's first import (orchestrator's call, so nothing below the composition layer imports `app/`; the baseline has no `-> app` line).
- [x] Every router is `export default` (criterion 3). Verified: every concept `router.ts` (ten) has `export default`; the one other `router.ts` is the root `app/router.ts`; no `export const ...Router = router(` remains in a concept.
- [x] The layer map gains `app` (composition) and `feature` (foundation). Verified: `LAYERS` in `layers.test.ts` holds `app: 'composition'` and `feature: 'foundation'`.
- [x] The integration gate passes on this commit; no test assertion changes except where it names a moved path (criterion 19). Verified: in the run's tree: check 0, eslint 0, `pnpm test` 3 of 3 tasks, build:web 0; test changes are import and mock paths for moved files, and `boundaries.test.ts` scans `app/` as it scanned `api/`.

### 22 · refactor(desktop): every router mounts at the root

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

`payment` and `dashboard` leave `contract/router.ts`; `api/app.ts` dissolves: `settings` and `organization` mount at the root, `remoteSync` becomes `sync`, the updater becomes the `update` feature, `bootstrap` goes to a `startup` feature, `state.reconcile` becomes `contract.reconcile` (plan, *tRPC paths*). Every caller changes with it.

Traces requirement 3 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criterion 3.

- [x] No router mounts another feature's router; `appRouter._def.record`'s keys are the feature names (criterion 3). Verified: the child's search for a `$lib/*/router` import outside tests found only `app/caller.ts -> ./router`; `appRouter._def.record` keys printed `tenant complex contract payment dashboard history workspace organization settings sync update startup` (113 procedures, as before); `app/tests/router.test.ts` asserts each procedure sits one level under its own feature.
- [x] `api/tests/flags.test.ts` walks the new paths and passes. Verified: `api/tests/flags.test.ts` walks `payment.*`, `dashboard.get`, `contract.reconcile` and passes; `contract.reconcile` joins `OPEN_TO_EVERY_MEMBER`, still asserted `procedure.member`.
- [x] Before moving, a grep of diagnostics and `tauri/src/` for a recorded procedure path finds none, and the commit says so. Verified: before moving, the child searched `platform/diagnostics.ts`, every `recordDiagnostic*` call and `tauri/src` including capabilities for a recorded procedure path and found none; the commit says so.
- [x] The integration gate passes on this commit; no test assertion changes except where it names a moved path (criterion 19). Verified: in the run's tree, after integrating over ticket 27 (one context paragraph merged; five cycle lines added: `app -> dashboard`, `app -> startup`, `app -> update`, `startup -> api`, `update -> api`, the existing cycles through the new homes): check 0, eslint 0, `pnpm test` 3 of 3 tasks, build:web 0, validate 0.

### 23 · refactor(desktop): the organization owns its host port

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

The organization's types and methods in `platform/host.ts` (about lines 240-561 and 660-980) and its invokes in `platform/tauri.ts` move to `organization/host.ts` (the port) and `organization/tauri.ts` (the adapter). `app/host.ts` composes the `Host`; the test fake moves to `app/tests/`.

Traces requirement 7 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criterion 7.

- [x] `platform/host.ts` holds no organization type (criterion 7). Verified: a search of `platform/host.ts` for every moved organization type and for `organization:` prints nothing; the port is `organization/host.ts` (`OrganizationHost`), the adapter `organization/tauri.ts`, and `app/host.ts` composes `Host = PlatformHost & { organization: OrganizationHost }`. The child compared the 75 `invoke`/`listen` argument lists before and after: identical.
- [x] The integration gate passes on this commit; no test assertion changes except where it names a moved path (criterion 19). Verified: in the run's tree, after integrating over 22, 27 and 35 (one context paragraph merged; `app -> platform : cycle` added, the existing platform cycle now through `app/host.ts`): check 0, eslint 0, `pnpm test` 3 of 3 tasks, build:web 0, validate 0. Two test changes beyond paths: the facade boundary test's allowlist covers `organization/tauri` and `app/host.ts`, and `roles.test.ts` calls `tauri.roles()` with its expected command list unchanged.

### 24 · refactor(desktop): every feature that crosses to Rust owns its host port

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

The rest of `platform/host.ts` that is a feature's (remote sync, update, print, export, import, earlier records, settings, bootstrap) moves the way the organization's did. `platform/host.ts` keeps window, dialog, the database transport and diagnostics.

Traces requirement 7 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criterion 7.

- [x] `platform/host.ts` holds only platform capabilities (criterion 7). Verified: `platform/host.ts` declares only `PlatformHost` (`window`, `opener`, `dialog`, `diagnostics`), `DiagnosticRecord` and `Unlisten`; a search of `src/lib/platform` for an import of any feature or capability that owns a port prints nothing. sync, update, settings, startup, workspace, print and transfer each own `host.ts` and `tauri.ts`, composed in `app/host.ts`; `remoteSync` became `sync` and `bootstrap` became `startup.bootstrap` everywhere. The child's comparison of every invoke, listen and event constant: identical apart from one added `settings_get` call behind `diagnostics.directory()`, the command `revealDiagnostics` already read.
- [x] The integration gate passes on this commit; no test assertion changes except where it names a moved path (criterion 19). Verified: in the run's tree, after the child rebased onto 38's split: check 0, eslint 0, `pnpm test` 3 of 3 tasks, build:web 0, `cargo test --lib` 642 passed; tests changed only in paths, mock targets and the composed fake.

### 25 · refactor(desktop): cache prefixes come from what features declare

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

Each record feature's `feature.ts` declares its `kind` and cache `prefix`; `mutation/`'s cache policy is built by `app/` from the list (plan, *How a capability is configured*), and the `workspacePrefixes` table and `workspace/query.ts`'s hand list go.

Traces requirements 1 and 2 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criteria 1 and 2.

- [x] No cache prefix is listed outside a feature's own declaration (criteria 1 and 2). Verified: `grep -rn workspacePrefixes apps/desktop/src` prints nothing; `prefix: [` appears only in the five record declarations (tenant, complex, complex/unit, contract, payment `feature.ts`); `app/cache.ts` builds the policy from the list and provides it at the root layout's second import; the child's run printed the same prefixes in the old table's order, and `app/tests/cache.test.ts` shows a key read before the policy throws.
- [x] The integration gate passes on this commit; no test assertion changes except where it names a moved path (criterion 19). Verified: in the run's tree, after merging five `feature.ts` files with ticket 28's `pages` and narrowing `layout/navigation.ts`'s read of `pages` for the unit's declaration (the orchestrator's seam fix): check 0, eslint 0, `pnpm test` 3 of 3 tasks, build:web 0, validate 0; assertions changed only where they named `workspacePrefixes`.

### 26 · refactor(desktop): import and export are a capability built from declarations

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

`design/import.ts` and the whole-workspace transfer in `workspace/workspace.ts` and `workspace/router.ts` become `src/lib/transfer/`. Each record feature declares its `transfer` (sheet, columns, order, reader, writer) in `feature.ts`; `app/` hands the list to `transfer/`, which builds the importer, exporter and router from it. The sheets, columns and order stay exactly as they are, since `tauri/src/earlier.rs` reads them.

Traces requirements 1, 2 and 20 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criteria 1, 2 and 20.

- [x] No per-kind transfer list remains in `workspace/` (criteria 1, 2 and 20). Verified: a search of `workspace/` (tests aside) for sheet, column or order declarations finds only a doc comment in `workspace/query.ts`; each record feature declares its sheet in its own `transfer.ts`, passed as `transfer` in its `feature.ts` (the units sheet in `complex/unit/feature.ts`), and `transfer/` builds the importer, exporter and router from the list `app/` hands it. The procedures moved from `workspace.*` to `transfer.*`.
- [x] A test round-trips a seeded workspace and compares the sheets and columns with an export taken before the change. Verified: `transfer/tests/workbook.test.ts` printed `a seeded workspace exports the workbook it always has` and `the workbook read back into an empty workspace exports the same workbook` (`pass 2`) against `workbook.json`, which the child generated from the unchanged code before the move and diffed unchanged after; import order stays tenants, complexes, units, contracts, payments.
- [x] The integration gate passes on this commit; no test assertion changes except where it names a moved path (criterion 19). Verified: in the run's tree: check 0, eslint 0, `pnpm test` 3 of 3 tasks, build:web 0, `cargo test --lib` `642 passed` (the Rust `include_str!` of `app-database.json` resolves), validate 0; assertions changed only for `workspace.*` becoming `transfer.*`.

### 27 · refactor(desktop): the frame mounts the hosts features declare

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

`feature/surface.ts` holds the `Surface` contract (plan, *Interfaces*); each feature with a host gets a `surface.ts`; `app/surfaces.ts` lists them; `frame.svelte` mounts `surface.host` for each instead of importing each host.

Traces requirements 1 and 2 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criteria 1 and 2.

- [x] `frame.svelte` imports no feature (criterion 2). Verified: a search of `layout/component/frame.svelte` for an import of any feature prints nothing, and the layer baseline has no `layout/component/frame` line; the frame mounts each `host` from `app/surfaces.ts` in its order. The four capability hosts (shortcut listener, undo and create shortcuts, print sheet) stay mounted through their `ui.ts`, since they take the frame's props or sit outside the print-hidden root; the palette now mounts after the hosts, which the orchestrator accepted: every dialog involved portals on open, and the palette still registers its shortcut before the shortcut sheet.
- [x] The integration gate passes on this commit; no test assertion changes except where it names a moved path (criterion 19). Verified: in the run's tree: check 0, eslint 0, `pnpm test` 3 of 3 tasks, build:web 0; no assertion line changed in any test.

### 28 · refactor(desktop): navigation is read from surfaces

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

`layout/navigation.ts` (`PAGE_ROUTES`, `TRAIL_PLACES`, `PLACE_KINDS`), `layout/destination.ts` and `breadcrumb.svelte`'s labels are built from each surface's `places`.

Traces requirements 1 and 2 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criteria 1 and 2.

- [x] None of the four names a feature (criterion 2). Verified: a search of `layout/navigation.ts`, `layout/destination.ts` and `layout/component/breadcrumb.svelte` for any feature name or a `'/x` route literal prints nothing; the pages come from each feature's `feature.ts` `pages` (Node-loadable) and the names and icons from each surface's `places`, listed in order in `app/surfaces.ts`; the baseline lost the five `layout/destination.ts` and `layout/navigation.ts` feature lines.
- [x] The navigation tests keep their assertions. Verified: `layout/tests/navigation.test.ts` has no diff and passes with the layer test (`pass 20 / fail 0`); a new `places.svelte.test.ts` pins the rail and command menu order and that every trail place has a name.
- [x] The integration gate passes on this commit; no test assertion changes except where it names a moved path (criterion 19). Verified: in the run's tree: check 0, eslint 0, `pnpm test` 3 of 3 tasks, build:web 0.

### 29 · refactor(desktop): the command menu is a capability built from surfaces

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

`layout/palette.ts`, `palette.svelte`, `record-search.ts` and `create.ts` become `src/lib/palette/`: its search group, create group and acts are built from each surface's `search`, `create` and `acts`, handed over by `app/`. The organization's offerings become the organization surface's.

Traces requirements 2 and 20 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criteria 2 and 20.

- [x] `palette/` imports no feature (criteria 2 and 20). Verified: a search of `src/lib/palette` (tests aside) for an import of any feature prints nothing; the layer baseline's only `palette` lines are three cycle lines (`palette -> i18n`, `platform`, `shortcut`), the existing cycle through `organization/directory.ts`'s `matchesTerm` at its new address. Search, create and act entries are declared in each surface and handed over as `createPalette(surfaces)` from `app/surfaces.ts`.
- [x] The palette tests keep their assertions. Verified: the child diffed each moved palette test from its first test to the end against HEAD: all five identical; `create.test.ts` became `create.svelte.test.ts` (surfaces load only under vitest) with only imports and harness changed.
- [x] The integration gate passes on this commit; no test assertion changes except where it names a moved path (criterion 19). Verified: in the run's tree, after pruning 99 stale lines the union carried back: check 0, eslint 0, `pnpm test` 3 of 3 tasks, build:web 0, validate 0.

### 30 · refactor(desktop): record pages render the sections other features contribute

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

A record page renders the sections whose `on` names its kind. Contract contributes the contracts section to tenant, complex and unit pages; payment contributes the ledger to the contract page; history contributes its tab. The seven cross-feature component imports go.

Traces requirements 4 and 5 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criteria 4 and 5.

- [x] No record feature (tenant, complex with unit, contract, payment) imports another's `component/` (criterion 4). Verified: a search of each of `tenant/`, `complex/` (with `unit/`), `contract/` and `payment/` (tests aside) for an import of another of them's `component/` prints nothing: contract contributes the tenant and unit contract lists and payment the ledger as sections, history places its tab through `historySection` from `history/ui.ts`, and each route passes `sectionsOn(kind)` from `app/surfaces.ts`. Every page shows the same tabs, order, labels and permission checks; the baseline lost 16 lines and gained the three section `on` literals in `contract/surface.ts` and `payment/surface.ts`, which ticket 62 exempts.
- [x] The integration gate passes on this commit; no test assertion changes except where it names a moved path (criterion 19). Verified: in the run's tree, after merging `app/surfaces.ts` and `contract/surface.ts` with ticket 28's places: check 0, eslint 0, `pnpm test` 3 of 3 tasks, build:web 0, validate 0; tests changed only by the new `sections` prop, the moved import path and `recordId`.

*Narrowed on 2026-09-28 when the plan changed: the cycles with contract survive through domain and query imports, which ticket 62 turns into contributions; the other features' component imports belong to tickets 26, 31, 32 and 37.*

### 31 · refactor(desktop): settings renders the sections features contribute

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

`settings/component/area.svelte` renders the sections surfaces declare `on: 'settings'`; the organization contributes its panels and `settings/` imports nothing from `organization/`.

Traces requirements 4 and 5 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criteria 4 and 5.

- [x] `settings/` imports no `organization` module; the baseline loses `settings -> organization : cycle` and every `settings/... -> organization/...` line (criteria 4 and 5). Verified: a search of `src/lib/settings` for any organization import prints nothing; the baseline has no `settings -> organization` line (the organization's account, organization and workspaces panels are sections it contributes `on: 'settings'`, handed to the area by its route). `organization -> settings : cycle` remains through the longer paths the note names.
- [x] The integration gate passes on this commit; no test assertion changes except where it names a moved path (criterion 19). Verified: in the run's tree, after merging `settings/component/area.svelte`, its test and `contexts/repository.md` with ticket 24 and repointing two test imports to `sync/host` and `sync/tests`: check 0, eslint 0, `pnpm test` 3 of 3 tasks (including the hidden-section `load` test), build:web 0, validate 0. The area test moved to `app/tests/` with assertions unchanged; `sectionsFor` assertions changed signature.

*Narrowed on 2026-09-29 at integration: `organization -> settings : cycle` remains only through longer paths that do not start in `settings/` (settings to dashboard to contract to organization; update to sync to workspace to organization), which converge checks against criterion 5.*

### 32 · refactor(desktop): the shell holds only the shell

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

`layout/` becomes `shell/`. The organization and workspace menus and dialogs in it (`organization-dialogs`, `account-menu`, `account-signed-out`, `workspace-menu`, `workspace-locked`) move to their features and reach the shell as surface `slots`.

Traces requirement 7 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criterion 7.

- [x] `shell/` contains no organization or workspace module (criterion 7). Verified: `src/lib/layout` no longer exists; a search of `src/lib/shell` (tests aside) for any import from `$lib/organization` or `$lib/workspace` prints nothing. The workspace menu and locked state moved to `workspace/component/`, the account menu, signed-out row and dialogs to `organization/component/`, and they reach the rail and the root layout as typed slots (`slotsAt(place)` in `app/surfaces.ts`); `shell/tests/slots.svelte.test.ts` holds each place to the one component the shell drew there.
- [x] The baseline loses the organization and layout cycle. Verified: the baseline holds no `layout` line of any kind (the organization and layout cycle left when ticket 29 moved the command menu out of `layout/`, and no line names `layout` now).
- [x] The integration gate passes on this commit; no test assertion changes except where it names a moved path (criterion 19). Verified: in the run's tree: check 0, eslint 0, `pnpm test` 3 of 3 tasks, build:web 0, validate 0; tests changed only in paths.

### 33 · refactor(desktop): startup is a feature of its own

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

`layout/startup*.ts` and the seven `startup-*.svelte` become `src/lib/startup/`; `startup.ts` (1,027 lines) is split along its concerns.

Traces requirements 7 and 17 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criteria 7 and 17.

- [x] `shell/` holds no startup module (criterion 7). Verified: `find src/lib/shell -iname '*startup*' -o -iname '*migration*'` prints nothing; startup lives in `src/lib/startup/`, and the rail gets `onSwitchWorkspace` from the root layout through the frame, so the shell imports startup by type only.
- [x] No file in `startup/` passes 500 lines (criterion 17). Verified: `find src/lib/startup -type f | xargs wc -l`: the largest files are `tests/sign-in.svelte.test.ts` at 500 (unchanged by the move) and `tests/launch.test.ts` at 452; the largest source file is `machine.ts` at 435.
- [x] The integration gate passes on this commit; no test assertion changes except where it names a moved path (criterion 19). Verified: in the run's tree: check 0, eslint 0, `pnpm test` 3 of 3 tasks, build:web 0, validate 0; the old `startup.test.ts` split into three files holding the same 39 tests and assert lines.

### 34 · refactor(desktop): the four fat routes delegate

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

`routes/+layout.svelte`, `routes/organization/new/+page.svelte`, `routes/organization/join/+page.svelte` and `routes/settings/+page.svelte` move their state and mutation wiring into their features, as the entity routes already do; the route tests under `routes/organization/` follow their subject.

Traces requirement 17 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criterion 17.

- [x] None of the four holds mutation wiring (criterion 17). Verified: a search of the four routes for `useMutation`, `declareMutation`, `createMutation`, `.mutate(` and `mutateAsync` counts 0 in each; the root layout composes (its first imports `$lib/app/caller`, `cache`, `transfer`, `surfaces` in order, with a comment) and hands the window to `startup/component/root.svelte`; the organization routes render `organization/setup/component/first-run.svelte` and `join.svelte`, and settings renders `settings/component/page.svelte`.
- [x] The dependency test gains the rule that a `routes/` file imports only `$lib/*/component` and `$lib/app`. Verified: `layers.test.ts` has a `route` kind: a `routes/` file imports only `$lib/*/component/...`, `$lib/*/ui`, `$lib/app/...`, `$app/*`, third-party code and types; the child's scratch `routes/scratch/+page.svelte` importing `$lib/tenant/query` failed it with `+ 'routes/scratch/+page.svelte -> tenant/query.ts : route'`; the baseline holds no `route` line.
- [x] The integration gate passes on this commit; no test assertion changes except where it names a moved path (criterion 19). Verified: in the run's tree, integrated over ticket 53: check 0, eslint 0, vitest `623 passed` (run on its own), build:web 0, validate 0; node tests fail only the date-dependent receipt test. The route tests moved to `organization/setup/tests/` taking props, assertions unchanged.

### 35 · refactor(desktop): the record features carry their own strings

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

Each record feature's namespace and its `common.refusals.<feature>` move to `<feature>/i18n/en.ts` and `ar.ts`, composed back at the same key path in `i18n/en/index.ts` and `i18n/ar/index.ts` with `.js` import specifiers (plan, *Integration*).

Traces requirement 8 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criterion 8.

- [x] `i18n-types.ts` regenerates identical (criterion 8). Verified: `pnpm exec typesafe-i18n --no-watch` regenerates the committed `i18n-types.ts` byte for byte; against HEAD it holds the same lines (`diff` of the two sorted files is empty), with the `contracts.payments` block moved to the end of `contracts` because the index composes `payments` after the contract piece. The orchestrator accepted the reorder: the fully composed `en` and `ar` objects serialised before (HEAD's monolithic files) and after compare equal (`en true ar true`).
- [x] A key removed from one locale's piece fails `pnpm check` (criterion 8). Verified: deleting `semiAnnual` from `contract/i18n/ar.ts` made `pnpm check` print `ERROR src/lib/contract/i18n/ar.ts 73:2 Property 'semiAnnual' is missing`; restored. Each piece `satisfies` its slice of the generated types.
- [x] The integration gate passes on this commit; no test assertion changes except where it names a moved path (criterion 19). Verified: in the run's tree: check 0, eslint 0, `pnpm test` 3 of 3 tasks, build:web 0. The layer test counts a locale index reading its own locale's piece as no edge (accepted: the plan puts the composition in `i18n/`).

### 36 · refactor(desktop): every other feature and capability carries its own strings

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

The rest of each locale file moves the same way; `i18n/{en,ar}/index.ts` hold only the imports, the shared vocabulary (`common.actions`, `labels`, `nav` and the like) and the composed object.

Traces requirement 8 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criterion 8.

- [x] A test holds each locale index to imports, shared vocabulary and the composed object (criterion 8). Verified: `i18n/tests/composition.test.ts` parses each locale index with the TypeScript API and allows only type imports, same-locale piece imports, the composed object and `export default`, with strings only under the listed shared paths; it passes in the run's tree, and the child ran it red against HEAD's `en/index.ts` (`common.export.description: a string written in the index`).
- [x] `i18n-types.ts` regenerates identical. Verified: after integration, `pnpm exec typesafe-i18n --no-watch` leaves `i18n-types.ts` unchanged and the file is byte-identical to HEAD (`git diff --cached --quiet HEAD` passes); the child's esbuild serialisation of HEAD's and the new composed `en` and `ar` came out identical, ordered and sorted.
- [x] The integration gate passes on this commit; no test assertion changes except where it names a moved path (criterion 19). Verified: in the run's tree: check 0, eslint 0, `pnpm test` 3 of 3 tasks, build:web 0; no assertion line changed in any test.

### 37 · refactor(desktop): the organization groups its sub-concepts

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

`organization/` becomes `member/`, `role/`, `access/`, `workspace/`, `setup/`, `session/` sub-directories in the canonical shape; the workspace sub-domain that belongs to `workspace/` moves there; `organization/query.ts` (1,142 lines) splits per sub-concept and its 34 raw `createMutation` calls become `declareMutation`; `component/host.svelte` and `setup-walk.svelte` split.

Traces requirements 6, 13 and 17 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criteria 6, 13 and 17.

- [x] No raw `createMutation` in `organization/` (criterion 13). Verified: a search of `src/lib/organization` (tests aside) for `createMutation(` prints nothing.
- [x] Sub-concepts are directories, not filename prefixes (criterion 6). Verified: `find src/lib/organization -type f | grep -E '/(member|role|access|workspace|setup|session)-'` prints nothing; the sub-concepts are `member/`, `role/`, `access/`, `workspace/`, `setup/` and `session/`, and the workspace's name form and fields moved to the `workspace` feature.
- [x] No file in `organization/` passes 500 lines (criterion 17). Verified: no source file in `organization/` passes 500 lines (largest `member/component/host.svelte` 498, `setup/connect.ts` 489); nine test files are longer, read as outside spec criterion 17's source files.
- [x] The baseline loses `workspace -> organization : cycle` and the workspace's imports of organization modules. Verified: the baseline holds no `workspace -> organization` line and no `workspace/... -> organization/...` line; the workspace reads the organization's session and members through a surface contribution.
- [x] The integration gate passes on this commit; no test assertion changes except where it names a moved path (criterion 19). Verified: in the run's tree, after merging two routes with ticket 33's `startup/` paths and adding the no-workspace screen's two lines at their new `workspace/` address: check 0, eslint 0, build:web 0, validate 0; `pnpm test` fails only the date-dependent receipt test that fails at the tip without this ticket.

*Narrowed on 2026-09-29 at integration: `organization -> workspace : cycle` survives only through workspace to settings to dashboard to contract to organization, edges outside this ticket, which converge checks against criterion 5.*

### 38 · refactor(desktop): settings holds only settings

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

`settings/query.ts` splits: sync state to `sync/`, workspace rename and earlier records to `workspace/`, updates and restart to `update/`; its nine raw `createMutation` become `declareMutation`; the shell's sidebar reads sync state from `sync/`.

Traces requirements 7 and 13 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criteria 7 and 13.

- [x] `settings/query.ts` holds only settings, and no raw `createMutation` remains outside `mutation/` (criteria 7 and 13). Verified: `settings/query.ts` exports only `keys`, `useFetchSettings`, `useSetEndingSoonNoticeDays` and `useSetAppearance`; sync state is in `sync/query.ts` (key value unchanged), updates and restart in `update/query.ts`, the workspace rename and settling older records in `workspace/query.ts`. A search of `apps/desktop/src` outside `src/lib/mutation/` and tests for `createMutation(` prints nothing: all 40 raw calls (8 settings, 32 organization) are declared through new `declareMutation` options that default to the old behaviour.
- [x] The integration gate passes on this commit; no test assertion changes except where it names a moved path (criterion 19). Verified: in the run's tree, after merging `app-database-records.svelte` with ticket 26's `$lib/transfer` import and pruning 109 stale baseline lines: check 0, eslint 0, `pnpm test` 3 of 3 tasks, build:web 0, validate 0. Test edits: the mark test spies on `toRefusalText` (its assertion unchanged), two mocks point at `$lib/sync/query`, one mock stubs `createQuery`, and new cases cover each declaration option.

### 39 · refactor(desktop): the contract groups its sub-concepts

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

Contract's eleven flat helpers group into sub-directories by what they serve; `contract/router.ts` (1,637), `component/form.svelte` (1,087), `contract.ts`, `query.ts` and `component/host.svelte` split along their concerns.

Traces requirements 6 and 17 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criteria 6 and 17.

- [x] No file in `contract/` passes 500 lines (criterion 17). Verified: `find src/lib/contract -type f -not -path '*/tests/*' | xargs wc -l`: the largest source files are `component/form.svelte` 496, `query.ts` 485, `router.ts` 435 (and `contract.ts` 422). Three router test pieces pass 500 after splitting with their subject (`tests/router.test.ts` 706, `directory/tests/router.test.ts` 825, `selection/tests/router.test.ts` 580); the criterion is read as spec criterion 17's source files. Sub-concepts: `schedule/`, `renewal/`, `rank/`, `assignment/` (the contract-unit link, avoiding a clash with `$lib/transfer`), `directory/`, `selection/`.
- [x] `contract/tests/router.test.ts` keeps its assertions, split with its subject where it is. Verified: the child's sorted `assert` and `test(` lines across the six router test pieces diff identically against the original `contract/tests/router.test.ts`; 127 tests pass.
- [x] The integration gate passes on this commit; no test assertion changes except where it names a moved path (criterion 19). Verified: in the run's tree: check 0, eslint 0, build:web 0, validate 0; `pnpm test` fails one test, `payment/tests/router.test.ts` `a payment's receipt states who paid...`, and fails the same way at the tip without this ticket: `monthsFromNow(-7)` from 2026-09-29 is 29 February, which rolls into March, so the cycle dates move three days. That date dependence predates the effort; every other test passes.

### 40 · refactor(desktop): the remaining oversized files are split

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

Every source file under `src/lib` still over 500 lines is split along its concerns: at least `complex/router.ts`, `complex/query.ts`, `payment/router.ts`, `workspace/router.ts`, `settings/component/area.svelte`.

Traces requirement 17 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criterion 17.

- [x] No non-generated source file under `src/lib` passes 500 lines, or it is named in [[rules/module-layout]] with why (criterion 17). Verified: `find src/lib` over non-test `.ts` and `.svelte` files, the generated `i18n/i18n-types.ts` aside, finds none over 500 lines; the largest is `organization/member/component/host.svelte` at 498. `complex/router.ts` 865 to 408 (with `complex/unit/router.ts` 479), `complex/query.ts` 515 to 268, `payment/router.ts` 675 to 449, `mutation/mutation.ts` 615 to 412, `transfer/transfer.ts` 599 to 391; nothing is named in `rules/module-layout`.
- [x] The integration gate passes on this commit; no test assertion changes except where it names a moved path (criterion 19). Verified: in the run's tree: check 0, eslint 0, build:web 0, validate 0; node tests fail only the date-dependent receipt test that fails at the tip without this ticket, and since that failure stops the desktop script before vitest, vitest was run on its own: `80 passed (80)`, `623 passed (623)`; the design package's vitest `114 passed`. Tests moved with their subject; the child's `assert`/`test(` counts match before and after (201 complex, 158 payment).

### 41 · refactor(desktop): every feature and capability has one shape and an entry

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

Each feature and capability has an `index.ts` re-exporting only Node-loadable modules, and follows the canonical shape of the plan (*Components*). Every cross-module import goes through an entry. [[rules/module-layout]] states the shape and the layer rule. The TypeScript baseline is empty.

Traces requirements 4 and 6 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criteria 4 and 6.

- [x] The dependency test's baseline is empty (criteria 4 and 5). Verified: `apps/desktop/src/lib/tests/layers.baseline.txt` holds no violation line (all 248 gone: 139 cycles, 82 deep, 25 literal, 1 upward, 1 import); the layer and naming tests print `pass 10 / fail 0`. Every feature and capability reaches another through `index.ts` (Node-loadable) or `ui.ts` (window-side), per the human's decision of 2026-09-29.
- [x] [[rules/module-layout]] states the canonical shape and lists each deviation with its reason (criterion 6). Verified: `rules/module-layout` states the four layers, the canonical concept shape with both entries, the kind rule, and a deviations table with each row's reason (notification and undo, whose `index.ts` loads only with svelte-sonner mocked, among them); `validate.mjs` exit 0.
- [x] The integration gate passes on this commit; no test assertion changes except where it names a moved path (criterion 19). Verified: in the run's tree: check 0, eslint 0, vitest `623 passed` (on its own), build:web 0, `cargo test --lib` 645 passed, validate 0; node tests fail only the date-dependent receipt test. `receipt.svelte` writes the tenant's `<dt>` out with the same class and `data-receipt-label` the `fact` snippet drew; tests changed only by two import paths.

### 42 · test(desktop): each runner has one shared harness

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

The four `tests/testing.ts` and four `providers.svelte` become one harness per runner under `src/tests/`, and the design package's and the desktop's copies of the source-reading helper become one.

Traces requirement 13 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criterion 13.

- [x] One harness per runner (criterion 13). Verified: the desktop's runner scaffolding is `src/tests/{providers.svelte, mutation.ts, source.ts, palette-harness.svelte, permission.ts}`: the three smaller provider copies (organization, settings, cell) folded into `providers.svelte`, and `design/tests/testing.ts`'s binding into `mutation.ts`; the source scanner and the Vitest setup exist once, in the dev-only `@rentable/testing` package (`packages/testing/{source,setup}.ts`), which both runners load; the design package keeps its own `providers.svelte`, since it may not import the app. A concept's own port fakes stay beside the port, and `rules/testing` says where each runner's harness lives. The orchestrator added `packages/testing` to the naming guard's trees.
- [x] The integration gate passes on this commit; no test assertion changes except where it names a moved path (criterion 19). Verified: in the run's tree: `pnpm install --frozen-lockfile` 0, check 0, eslint 0, desktop vitest `623 passed` and design vitest `114 passed` (each on its own), build:web 0, validate 0; node tests fail only the date-dependent receipt test. Test edits are imports, provider setup and one comment path.

### 43 · refactor(tauri): the clock is a port

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

`timestamp.rs` becomes `clock/`: a `Clock` trait with `System` and `Fixed` adapters, managed with `Builder::manage`. No production logic outside `clock/` reads the system time.

Traces requirement 12 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criterion 12.

- [x] A test finds no `SystemTime::now` outside `clock/` in production sources (criterion 12). Verified: `guard::clock::tests::nothing_outside_the_clock_reads_the_system_time` passes; a scratch `std::time::SystemTime::now()` appended to `settings.rs` made `cargo test --lib guard::clock` fail naming `settings.rs:286`; reverted. Production code reads the time through `clock::Shared` (managed) or a holder (`Database`, `RemoteSync`, `OrganizationStore`); `RemoteSyncStore::sanitize`'s fills moved into `RemoteSync::reconcile`, the only production load.
- [x] The integration gate passes on this commit; no test assertion changes except where it names a moved path (criterion 19). Verified: in the run's tree: `cargo fmt --check` 0, `cargo test --lib` `637 passed; 0 failed; 11 ignored`, no new clippy warning, check 0, `pnpm test` 0; test changes are the clock argument only.

### 44 · refactor(tauri): the credential store is a port

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

`keyring.rs` becomes `credential/`: a `CredentialStore` trait with `Os` and `Memory` adapters, managed with `Builder::manage`, replacing the 18 `cfg(test)` switches. Tests construct their own `Memory` and stop serialising on `take_the_credential_store()`.

Traces requirement 12 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criterion 12.

- [x] No `cfg(test)` or `cfg(not(test))` switches credential behaviour in production code (criterion 12). Verified: `grep -rn "cfg(not(test))" src` prints nothing; in `src/credential` the only `cfg(test)` lines declare the `Memory` adapter (`mod.rs:24`, `:32`) and a doc comment; production has the one `Os` adapter, managed as `Credentials` in `lib.rs`, and nothing branches on the flag.
- [x] No test takes a shared credential lock (criterion 12). Verified: `grep -rn "take_the_credential_store|CredentialStoreTurn|crate::keyring|mod keyring" src` prints nothing; each test builds its own `Memory::new()`; `setup.rs`'s fixed-id list is `thread_local!`.
- [x] The integration gate passes on this commit; no test assertion changes except where it names a moved path (criterion 19). Verified: in the run's tree: `cargo fmt --check` 0, `cargo test --lib` `633 passed; 0 failed; 11 ignored`, check 0, `pnpm test` 0. Test changes are the store argument and `keyring::read` becoming `credentials.get`. The orchestrator added a type alias in `credential/memory.rs` for a new clippy `type_complexity` warning.

### 45 · refactor(tauri): Turso is a module of its own

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

`sync/turso/*` and `sync/oauth/*` become the top-level `turso/` module; `database` and `organization` import it rather than `sync` internals. The side error enums stay until the error ticket.

Traces requirement 11 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criterion 11.

- [x] `organization` and `database` import nothing from `sync::turso` (criterion 11). Verified: `grep -rn "sync::turso|sync::oauth" apps/desktop/tauri/src` finds only the cycle guard's own synthetic fixture in `guard/cycle.rs`; `src/organization` and `src/database` have no hit. `cycle.baseline.txt` has no `forbidden organization` line, and five cycle lines left with it (backup and database named `sync` only to reach Turso). `discovery::organization` moved to `sync::consented_organization`, beside the record it writes, so `turso` imports no `sync`.
- [x] The integration gate passes on this commit; no test assertion changes except where it names a moved path (criterion 19). Verified: in the run's tree: `cargo fmt --check` 0, `cargo test --lib` `633 passed; 0 failed; 11 ignored`, check 0, eslint 0, `pnpm test` 3 of 3 tasks, build:web 0. The one assertion change is the consent test's expected source path, now `src/turso/consent.rs`.

### 46 · refactor(tauri): the machine record leaves sync, and the cycle breaks

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

`sync/store.rs`'s `RemoteSyncStore` becomes the `machine/` module; `sync/command.rs`'s calls into `organization` move to `organization` (`remote_sync_rename_workspace` and the `organization_consent_*` commands go to where their subject is). `sync` is the workspace replica and its credential only.

Traces requirements 5 and 11 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criteria 5 and 11.

- [x] `sync` imports nothing from `organization` and `organization` nothing from `sync` internals; the Rust baseline loses the cycle (criteria 5 and 11). Verified: `grep -rn crate::organization src/sync` prints nothing; `grep -rn crate::sync:: src/organization` finds only `crate::sync::test::` in test code. `cycle.baseline.txt` loses `cycle bootstrap -> sync`, `organization -> sync`, `state -> sync`, `sync -> database`, `sync -> organization`, `sync -> settings`, `sync -> state` and `forbidden sync -> organization`, and gains nothing; `sync` has left the tangle. The record is `machine/record.rs`, reading the database path through a `machine::DatabasePath` port.
- [x] The integration gate passes on this commit; no test assertion changes except where it names a moved path (criterion 19). Verified: in the run's tree: `cargo fmt --check` 0, `cargo test --lib` `637 passed; 0 failed; 11 ignored`, clippy at its seven pre-existing warnings, check 0, eslint 0, `pnpm test` 3 of 3 tasks, build:web 0. Test changes: five moved commands added to the organization command-gate table, and the two consent mutations joined `COMMAND_OF` in `router.test.ts`; same checks.

### 47 · refactor(tauri): the shell has one error type and one scratch helper

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

`PlatformError`, `SyncRefusal`, `ReplicationRefusal` fold into `error::Error`; `Result<_, String>` goes (`transition/two.rs`, `print.rs`, `authority.rs`); repeated `map_err` becomes `From` where the mapping is the same; the local `refused()` and `integrity()` helpers go. The 28 test scratch-directory helpers become one in `test/`.

Traces requirement 13 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criterion 13.

- [x] No error enum beside `error::Error`, no `Result<_, String>`, one scratch helper (criterion 13). Verified: `guard::error::tests::the_crate_has_one_error_type_and_one_scratch_directory` passes; a scratch `fn scratch_bad() -> Result<(), String>` appended to `settings.rs` failed it with `settings.rs:300: a Result that carries a String`; reverted. `PlatformError`, `SyncRefusal`, `ReplicationRefusal` and the private `Refusal` enums are gone; 33 scratch-directory copies call `test::scratch`.
- [x] Every refusal reason string crossing to the interface is unchanged. Verified: the pinning tests `each_failure_crosses_with_the_words_it_always_had` and `a_replication_crosses_with_its_refusal_as_one_word` were run green against the old types, then pass unchanged after the fold; `Replication.refusal` still serialises as `none`, `account` or `credential`; `error/tests/tauri.test.ts` passes. The orchestrator checked `print.rs`: `failed()` and the new `From<tauri::Error>` both give `Internal` with the error's text, and the non-Windows path compiles by reading.
- [x] The integration gate passes on this commit; no test assertion changes except where it names a moved path (criterion 19). Verified: in the run's tree: `cargo fmt --check` 0, `cargo test --lib` `642 passed; 0 failed; 11 ignored` (five new tests), clippy at its seven pre-existing warnings, check 0, `pnpm test` 0. Tests that named a removed type now name its constructor or `Option<Error>`, comparing the same values.

### 48 · refactor(tauri): the upgrade paths for older installs are one module

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

`upgrade/` holds `records.rs` (was `earlier.rs`), `format/` (was `organization/transition/`, `upgrade.rs` and format-one signing from `authority.rs`) and `shape.rs` (the old-shape machine record reads and `organization/forget.rs`'s startup check). Only `startup` and `organization/session` call it. The TypeScript side's earlier-records module moves to `workspace/` under a name that says what it reads.

Traces requirements 14 and 15 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criteria 14 and 15.

- [x] Only the one caller per path imports `upgrade`; the Rust module test holds it (criterion 15). Verified: the cycle guard's new `Callers` rule admits only `organization/session` to `upgrade`; outside `upgrade/` the only other `crate::upgrade` hits are the guard's own fixtures and a doc link; the child's scratch reference from `organization/command.rs` failed it with `forbidden organization/command.rs -> upgrade`, reverted.
- [x] The upgrade tests keep their assertions (criterion 15). Verified: the child diffed every moved upgrade test against HEAD: only imports changed, and the assertion count across the old and new files is equal; `cargo test --lib` `642 passed; 0 failed; 11 ignored`, as before.
- [x] `earlier` no longer names a module (criterion 14). Verified: `git ls-files` outside `.aep/efforts` finds no path containing `earlier`: `earlier.rs` is `upgrade/record.rs`, the TypeScript module is `workspace/app-database.ts`, and the orchestrator renamed the component and its test to `app-database-records.svelte` at integration (their baseline lines rewritten). Command names `earlier_find` and `earlier_read`, diagnostic events and stored keys keep their spelling.
- [x] The integration gate passes on this commit; no test assertion changes except where it names a moved path (criterion 19). Verified: in the run's tree: `cargo fmt --check` 0, check 0, eslint 0, `pnpm test` 3 of 3 tasks, build:web 0, validate 0.

### 49 · refactor(tauri): organization commands act through one helper

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

`organization/act.rs` holds `as_member` (plan, *Ports*): the signed-in check, the pull and the machine lock in the order `command.rs` runs them. Every command uses it; one whose order differs keeps its own and says why in a comment.

Traces requirement 10 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criterion 10.

- [x] No organization command calls `signed_in(` inline (criterion 10). Verified: the only `signed_in(` calls left in `organization/command.rs` are lines 3744 and 3800, both `super::signed_in` inside `mod tests`; 35 command bodies go through `organization/act.rs` `as_member` or `if_member` (member lock for writing, organization lock for reading, the signed-out refusal, then the optional pull), and `workspace_open`, `organization_renew_due` and `organization_account_refusal_detail` keep their own order with a comment saying why. The helper reads no clock and takes no machine lock, since either would move an effect.
- [x] Every organization command test passes unchanged. Verified: no test file changed; `cargo test --lib` `642 passed; 0 failed; 11 ignored`, including `every_organization_command_names_its_gate` and the cycle guard.
- [x] The integration gate passes on this commit; no test assertion changes except where it names a moved path (criterion 19). Verified: in the run's tree: `cargo fmt --check` 0, the tests above, clippy at its seven pre-existing warnings; the change touches three Rust files and no TypeScript.

### 50 · refactor(tauri): the organization store is partitioned by sub-concept

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

`OrganizationStore` stays one type; its 92 methods and 21 tables move into one file per sub-concept under `organization/store/` (an `impl OrganizationStore` block each), with sealing and format policy apart from the repository methods.

Traces requirements 10 and 17 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criteria 10 and 17.

- [x] `store/` has one file per sub-concept; none passes 1,000 production lines (criteria 10 and 17). Verified: `organization/store/` holds `mod.rs` plus one file per sub-concept (member, role, invitation, workspace, ownership, session, setup, authority, mark, lease) and `signature.rs` (sealing) and `format.rs` (format policy), each an `impl OrganizationStore` block. Production lines counted up to each file's `#[cfg(test)]` line: the largest are `workspace.rs` 641, `format.rs` 616, `mod.rs` 551. The child compared every non-comment line: SQL literals match one for one.
- [x] The integration gate passes on this commit; no test assertion changes except where it names a moved path (criterion 19). Verified: in the run's tree: `cargo fmt --check` 0, `cargo test --lib` `642 passed; 0 failed; 11 ignored`, clippy at its seven pre-existing warnings, `pnpm test` 0, validate 0; tests stay in `mod.rs` with assertions unchanged (one skip path names `store/`).

### 51 · refactor(tauri): organization commands live with their sub-concept

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

`organization/command.rs` (49 commands) splits into `member/`, `role/`, `invitation/`, `workspace/`, `ownership/`, `session/`, `setup/`, `mark/`, `lease/` modules, each with its commands and the logic it owns (`role.rs`, `invite.rs`, `session.rs`, `setup.rs`, and `migration.rs` with `migrate.rs` as `lease/`). The `GATES` table and the tests that read it follow.

Traces requirements 10 and 14 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criteria 10 and 14.

- [x] One subdirectory per sub-concept with its own commands (criterion 10). Verified: `organization/` holds `act.rs`, `mod.rs` and a directory per sub-concept (setup, session, invitation, member, role, ownership, workspace, mark with a `command.rs` each; authority and lease without commands; store); `organization/command.rs` is gone. The 75 names in `lib.rs`'s `generate_handler!` sorted before and after: `diff` printed nothing.
- [x] `migrate.rs` and `migration.rs` no longer sit side by side (criterion 14). Verified: `find src -name 'migrat*'` prints nothing: `migration.rs` is `lease/mod.rs` and `migrate.rs` is `lease/apply.rs`.
- [x] The integration gate passes on this commit; no test assertion changes except where it names a moved path (criterion 19). Verified: in the run's tree: `cargo fmt --check` 0, `cargo test --lib` `642 passed; 0 failed; 11 ignored`, clippy at its seven pre-existing warnings, check 0, eslint 0, `pnpm test` 0, validate 0. Tests changed only where they read a moved source file; the gate test takes the last path segment of each `lib.rs` handler.

### 52 · refactor(tauri): the remaining oversized Rust files are split

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

Every Rust source file still over 1,000 production lines is split along its concerns (at least `authority.rs`, `role`, `invitation`, `turso/platform.rs` with its live and fake adapters apart, `schema.rs`, `discovery.rs`), and `database/commands.rs` is `command.rs`.

Traces requirements 14 and 17 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criteria 14 and 17.

- [x] No Rust production file passes 1,000 lines, or it is named in [[rules/module-layout]] with why (criterion 17). Verified: a production-line count of every `.rs` under `tauri/src` outside `test/` directories (lines before a `#[cfg(test)]` followed by `mod tests`) finds no file over 1,000; the largest is `organization/ownership/mod.rs` at 871. Eleven files were split, among them `role/` (ownership logic now in `ownership/`), `invitation/`, `authority/`, `session/`, `setup/`, `turso/platform/` (live and memory adapters apart), `upgrade/format/{two,runner}/`, `schema/` and `turso/discovery/`.
- [x] The Rust naming baseline is empty (criterion 14). Verified: `tauri/src/guard/naming.baseline.txt` holds no offence line; `database/commands.rs` is `command.rs`, and the guard's `UNCOUNTABLE` list (`diagnostics`, `settings`) matches the same list in `rules/module-layout` with the reason for each.
- [x] The integration gate passes on this commit; no test assertion changes except where it names a moved path (criterion 19). Verified: in the run's tree, after repointing `organization/setup/tests/setup.test.ts`'s Rust path one directory deeper (moved there by ticket 37): `cargo fmt --check` 0, `cargo test --lib` `642 passed; 0 failed; 11 ignored`, clippy at its seven pre-existing warnings, check 0, eslint 0, build:web 0, validate 0; `pnpm test` fails only the date-dependent receipt test that fails at the tip without this ticket. The child hashed every test body before and after: none missing or new, 22 differ only in a moved path or visibility.

### 53 · refactor(tauri): the plugin machinery lands with diagnostics, window and settings

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

Each of `diagnostics`, `window`, `settings` becomes an inline plugin with its own `plugin.rs` (plan, *Tauri IPC*); `build.rs` derives each plugin's command list from its `generate_handler!` and registers it as an `InlinedPlugin` with `AllowAllCommands`; `capabilities/default.json` gains `"<plugin>:default"`; their TypeScript adapters invoke `plugin:<name>|<command>`.

Traces requirement 9 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criterion 9.

- [x] A Rust test asserts each derived list equals its handler (criterion 9). Verified: `guard::acl::tests::each_plugin_allows_exactly_what_its_handler_answers` passes: it compares `build.rs`'s list, parsed from each `src/*/plugin.rs` `generate_handler!`, with the names each handler matches; the child's scratch rename to `"display"` failed it, and a misspelled `windows:default` in the capability failed the build (`Permission windows:default not found`).
- [x] `diagnostics` registers first; state shared across plugins is managed before them (criterion 9). Verified: `guard::acl::tests::diagnostics_registers_first_after_the_shared_state` passes: both `.manage` calls precede every `.plugin`, then single-instance, diagnostics, window, settings. The log now installs in the diagnostics plugin's setup, slightly before the app's `.setup`, which the plan's *Tauri IPC* asks for (registered first so later failures are recorded).
- [x] The integration gate passes on this commit; no test assertion changes except where it names a moved path (criterion 19). Verified: in the run's tree: `cargo fmt --check` 0, `cargo build` finished, `cargo test --lib` `645 passed; 0 failed; 11 ignored`, check 0, eslint 0, vitest 0 (run on its own), validate 0; node tests fail only the date-dependent receipt test. No assertion changed. The running-app checks (settings, diagnostics, window controls, startup window, link launch) are held for the human at the close.

### 54 · refactor(tauri): database, print, update, transfer and startup become plugins

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

The five become plugins the same way; `export.rs` and `import.rs` become `transfer/`. The two hot database commands keep their shape behind `plugin:database|`.

Traces requirement 9 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criterion 9.

- [x] Each is a plugin with a derived list; `lib.rs` names none of their commands (criterion 9). Verified: `database`, `print`, `update`, `transfer` and `startup` each have a `plugin.rs` whose list `build.rs` derives; a search of `lib.rs` for their command names finds only the five `.plugin(x::plugin())` lines and `use crate::update::Update`; a search of the frontend's invoke strings finds none of the old names (`db_execute_*`, `print_page`, `update_prepare`, `bootstrap`, `export_*`, `import_*`), now `plugin:database|execute_single_sql` and the like; `guard::acl` expects all eight plugins.
- [x] The integration gate passes on this commit; no test assertion changes except where it names a moved path (criterion 19). Verified: in the run's tree: `cargo fmt --check` 0, `cargo build` finished, `cargo test --lib` `645 passed; 0 failed; 11 ignored`, check 0, eslint 0, vitest 0 (run on its own), build:web 0, validate 0; node tests fail only the date-dependent receipt test. No assertion changed; four cycle-baseline lines name `startup` for `bootstrap`. Running-app checks (startup to ready, a print, an export and import, an update) are held for the human at the close.

### 55 · refactor(tauri): sync becomes a plugin

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

`sync` becomes a plugin managing its own state; its TypeScript adapter follows.

Traces requirement 9 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criterion 9.

- [x] `sync` is a plugin; `lib.rs` names none of its commands (criterion 9). Verified: `sync/plugin.rs` registers `sync_state_get` and `sync_push` (IPC `plugin:sync|state_get`, `plugin:sync|push`); `git grep` for `remote_sync_state_get` and `remote_sync_push` finds nothing, and `lib.rs`'s handler names no `sync::` command. The sync plugin runs no setup: `machine::RemoteSync` stays in `AppState` under the one lock the organization also writes, built in the app's `.setup` (ticket 57 removes `AppState`). `remote_sync_replicate` and `remote_sync_rename_workspace` are organization commands (ticket 46) and move with ticket 56.
- [x] The integration gate passes on this commit; no test assertion changes except where it names a moved path (criterion 19). Verified: in the run's tree: `cargo fmt --check` 0, `cargo build` finished, `cargo test --lib` `645 passed; 0 failed; 11 ignored`, check 0, eslint 0, vitest 0, build:web 0, validate 0; node tests fail only the date-dependent receipt test. The only assertion edit adds `sync` to `acl.rs`'s expected list.

### 56 · refactor(tauri): the organization becomes a plugin

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

`organization` becomes one plugin whose handler lists its sub-concepts' commands; Rust names follow `<sub-concept>_<act>` and IPC names drop the plugin prefix (plan, *Tauri IPC*); the link arrival moves from `lib.rs`'s `arrive` to the plugin's `on_event(Ready)` or stays in the app `.setup`, never a plugin `setup`. `every_organization_command_names_its_gate` reads the plugin's handler, and `roles.test.ts` records the new strings.

Traces requirement 9 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criterion 9.

- [x] `organization` is a plugin; `lib.rs` names none of its commands (criterion 9). Verified: `organization/plugin.rs` registers all 52 organization commands as `organization_<sub>_<act>` with IPC names `<sub>_<act>`; `lib.rs`'s `generate_handler!` holds only `upgrade::record::earlier_find` and `earlier_read`, and the frontend's only bare invoke strings are those two; `acl.rs` and `every_organization_command_names_its_gate` (now reading `plugin.rs` and `rename`) pass. The child's before-and-after comparison: all 52 invoke pairs match its map, argument shapes unchanged.
- [x] A link launch while closed still shows the window: a test where one can reach it, and the human check at the close. Verified: `links_are_received_once_the_window_and_the_state_exist` passes: in `lib.rs`, `.setup(` precedes `handle.manage(AppState` precedes `arrival::receive(app)`, and no `src/*/plugin.rs` receives links; the link arrival lives in `organization/invitation/arrival.rs`, still called from the app's `.setup`. That the window shows on a link launch while closed is held for the human check at the close (the mock runtime cannot observe it).
- [x] The integration gate passes on this commit; no test assertion changes except where it names a moved path (criterion 19). Verified: in the run's tree, integrated over ticket 41: `cargo fmt --check` 0, `cargo build` finished, `cargo test --lib` `646 passed; 0 failed; 11 ignored`, check 0, eslint 0, vitest 0, build:web 0, validate 0; node tests fail only the date-dependent receipt test.

### 57 · refactor(tauri): lib.rs composes plugins and nothing else

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

`upgrade` becomes a plugin; `state.rs` and `AppState` go, each plugin managing its own state; `lib.rs` holds the plugins in order, one line each, with the ordering documented beside it. The Rust module baseline is empty.

Traces requirements 5 and 9 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criteria 5 and 9.

- [x] `lib.rs` has no `generate_handler!` and no command path; `state.rs` is gone (criterion 9). Verified: `lib.rs` holds no `generate_handler!`, `invoke_handler` or `#[tauri::command]` (count 0), and `src/state.rs` does not exist; `guard::acl::lib_composes_plugins_and_names_no_command_or_state` passes. Each plugin builds its own state in its setup; `machine::Shared` stays one `RemoteSync` lock shared by sync and organization. A state-building failure still ends the launch with the same `.expect` messages the old app `.setup` panicked with, now before a window appears; the old path showed no screen either.
- [x] The Rust module test's baseline is empty (criterion 5). Verified: `tauri/src/guard/cycle.baseline.txt` holds no line: the last cycle (organization and upgrade) broke through an `Upgrade` port the session defines and the upgrade plugin implements, so only `lib.rs` names `upgrade`.
- [x] The integration gate passes on this commit; no test assertion changes except where it names a moved path (criterion 19). Verified: in the run's tree: `cargo fmt --check` 0, `cargo build` finished, `cargo test --lib` `647 passed; 0 failed; 11 ignored`, check 0, eslint 0, vitest 0, build:web 0, validate 0; node tests fail only the date-dependent receipt test. Assertions changed only in the link-arrival test and `acl.rs`'s plugin list.

### 58 · docs(aep): the tree and its description agree

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

Every rule's and context's `paths:` glob matches the tree, a test holds that, [[contexts/repository]] lists the homes and the four layers as they are, and one artifact lists what adding a feature touches; the naming baselines are empty. The list is checked by adding a throwaway record kind in a scratch branch and counting the files it touched.

Traces requirements 2, 14 and 18 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criteria 2, 14 and 18.

- [x] A test fails on a `paths:` glob matching no file (criterion 18). Verified: `apps/desktop/src/tests/governance.test.ts` reads every `paths:` glob in `.aep/rules/*.md` and `.aep/contexts/**/*.md` and matches it against `git ls-files`; it failed on two dead globs (`apps/desktop/tauri/migrations/**`, a gitignored mirror since #593), which were corrected, and now passes with the layer and naming guards (`pass 13 / fail 0`) in the desktop node suite.
- [x] `validate.mjs` passes (criterion 18). Verified: `node .aep/scripts/validate.mjs` printed `488 artifacts checked, no failures`.
- [x] A throwaway kind was added and reverted, and the commit body and `rules/module-layout` list every file it took (criterion 2). Verified: a throwaway `parcel` kind (router, feature, surface, page, strings) was added, checked and reverted; the commit body and `rules/module-layout`'s new "What adding a feature touches" list every file it took, the ones beyond criterion 2's set included, which ticket 63 removes.
- [x] Both naming baselines are empty (criterion 14). Verified: `wc -c` of `src/tests/naming.baseline.txt` and `tauri/src/guard/naming.baseline.txt` prints 0 for both; the TypeScript guard shares the Rust guard's `UNCOUNTABLE` list (`diagnostics`, `settings`). Gate in the run's tree: check 0, eslint 0, vitest 0, build:web 0, `cargo test --lib` 647 passed; node tests fail only the date-dependent receipt test.

*Split on 2026-09-29 at integration: the throwaway kind took files beyond criterion 2's set (the kind glyphs, the per-kind refusal on both sides, the layer map, a router test pinning the five kinds); making it take only the allowed set is ticket 63.*

### 59 · docs(aep): the feature context says how features are handled

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

`.aep/contexts/desktop/feature.md` describes, from the finished tree and never from the plan, how a feature and a capability are built, declared, registered, added and removed on both sides of the IPC boundary, with the layer rule and tenant and undo as worked examples. [[contexts/repository]] links it.

Traces requirement 21 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criterion 21.

- [x] The file exists with a `use-when` for adding, removing or changing a feature or capability, and `paths:` covering `src/lib/app/`, `src/lib/feature/` and `tauri/src/lib.rs` (criterion 21). Verified: `.aep/contexts/desktop/feature.md` exists with `use-when: "adding, removing or changing a feature, a record kind or a capability, on either side of the IPC boundary"` and `paths:` holding `apps/desktop/src/lib/app/**`, `apps/desktop/src/lib/feature/**` and `apps/desktop/tauri/src/lib.rs` (plus each `plugin.rs`, `build.rs` and the capability); `contexts/repository` links it.
- [x] Every path it names exists (criterion 21). Verified: a script extracting every backticked path from the context and checking it on disk printed `149 path tokens, 0 missing` (placeholder patterns skipped); `governance.test.ts` passes.
- [x] `validate.mjs` passes and the index is regenerated. Verified: `node .aep/scripts/validate.mjs` printed `489 artifacts checked, no failures`, and `.aep/index.md` was regenerated in this commit.

### 60 · build(tauri): the crate builds on Windows against the webview it links

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

Found while building tickets 02 and 03: at `origin/main` the crate's library does not compile on Windows. The lockfile resolves tauri 2.12.0, which links `webview2-com` 0.39.1 and `windows` 0.62.2, while `Cargo.toml` still names 0.38.2 and 0.61.3 for the print dialog. The print module is handed the controller from the newer crate and fails to type-check (six errors, E0271, E0277, E0308). Those two dependencies name the versions tauri already links, as their comment says they should, so the crate builds and its tests run on Windows, with no source change. It lands first, because every Rust ticket after it is verified by `cargo test` here.

Traces requirement 19 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criterion 19.

- [x] `cargo test --lib` in `apps/desktop/tauri` compiles and passes on Windows (criterion 19). Verified: `cargo test --lib` printed `test result: ok. 631 passed; 0 failed; 11 ignored`; before the change it failed with 6 errors in the print module.
- [x] The lockfile only drops the duplicate older `webview2-com` and `windows` versions; nothing is added. Verified: `git diff Cargo.lock` removes the 0.38.2 and 0.61.3 package entries; its only added lines are dependency references losing their version suffix now that one version remains.

### 61 · refactor(desktop): a capability's shared components are reached through its ui entry

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

The human decided on 2026-09-28 that a capability's components are rendered by other concepts only through a `ui.ts` beside its `index.ts`, which re-exports by name the components it shares; `component/` stays private and `index.ts` stays loadable under Node (plan, *Architecture* and *The canonical concept shape*). The layer test learns the rule: an import of `$lib/<capability>/ui` is an entry import, an import of `$lib/<capability>/component/...` from outside that capability stays `deep`. `list/` and `create/` gain their `ui.ts`, every feature and shell import of their components goes through it, and the `deep` lines those imports carried leave the baseline. Any other capability whose component is imported from outside it today gets the same treatment.

Traces requirements 4 and 20 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criteria 4 and 20.

- [x] The layer test treats `$lib/<capability>/ui` as an entry and still reports an outside import of a capability's `component/` as `deep`; a scratch import of `$lib/list/component/list.svelte` from a feature fails it (criterion 4). Verified: `layers.test.ts` passes on the tree; a scratch `tenant/component/scratch.svelte` importing `$lib/list/component/list.svelte` failed it with `+ 'tenant/component/scratch.svelte -> list/component/list.svelte : deep'`; scratch removed.
- [x] No file outside a capability imports that capability's `component/`; the baseline holds no `-> <capability>/component/` line (criteria 4 and 20). Verified: a search of `apps/desktop/src` for `$lib/<capability>/component/` outside each capability finds only data labels in `design/tests/capitalize.test.ts`; `grep -E -- "-> (list|create|history|print|shortcut|notification|act|form|date|permission|mutation|undo|palette|transfer)/component" layers.baseline.txt` prints nothing (21 deep lines removed). `ui.ts` exists in list, create, history, print, shortcut and notification.
- [x] [[rules/module-layout]] states the `ui.ts` entry in the canonical layout. Verified: `rules/module-layout.md` gains a section stating the `index.ts`, `ui.ts` and private `component/` entries; `validate.mjs` exit 0.
- [x] The integration gate passes on this commit; no test assertion changes except where it names a moved path (criterion 19). Verified: in the run's tree: check 0, eslint 0, `pnpm test` 3 of 3 tasks, build:web 0; no assertion line changed in any test.

### 62 · refactor(desktop): a feature's reverse needs are contributions, and the record cycles break

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

The human decided on 2026-09-28 that record features depend one way (contract on tenant and unit, payment on contract) and that the reverse needs become contributions (plan, *Architecture*, "A feature's reverse needs are contributions"). `Feature` gains a typed `contributes`, keyed by the kind a contribution serves; `app/` composes every feature's contributions and hands each feature its own through the router context and, where a page needs one, through the route as sections are. Tenant and complex stop importing contract; contract stops importing payment; each thing they read (deletion guards, counts, settlement and the like) arrives as a contribution from the feature that owns it. The layer test lets a declaration file (`feature.ts`, `surface.ts`) name the kinds it contributes to, and the `surface.ts` section `on` literals leave the baseline with that rule.

Traces requirements 4 and 5 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criteria 4 and 5.

- [x] No `tenant`, `complex` or `contract` module imports a feature that depends on it, and the baseline loses the reverse edges `tenant -> contract`, `complex -> contract`, `complex -> payment` and `contract -> payment` (criterion 5). Verified: a search of `tenant/` and `complex/` for any import from `$lib/contract` or `$lib/payment`, and of `contract/` for `$lib/payment` (type imports included, tests aside), prints nothing; the baseline holds no `tenant -> contract`, `complex -> contract`, `complex -> payment` or `contract -> payment` line, and after integrating over 29 every `payment -> *` cycle line left too. Each need is a type the needing feature declares; the dependent feature contributes it in `feature.ts` (routers read `ctx.contributions`) or `surface.ts` (the window reads `contributionsTo(kind)`), merged in `app/` and typed so a missing member fails the check.
- [x] A declaration file naming the kind it contributes to is not a violation; a scratch literal kind in a feature's other module still fails the layer test (criterion 2). Verified: the child's scratch `'tenant'` in `contract/reconcile.ts` failed the layer test with `+ 'contract/reconcile.ts -> tenant : literal'`; declaration files naming the kinds they contribute to pass.
- [x] Every refusal, guard and settlement answers as before; the tests covering them keep their assertions (criterion 19). Verified: `pnpm test` passes in the run's tree with no assertion changed; the paid-amount test moved with `getPaidAmount` into `contract.ts`, and three host tests import `$lib/app/surfaces` so the contributions are provided.
- [x] The integration gate passes on this commit; no test assertion changes except where it names a moved path (criterion 19). Verified: in the run's tree, after merging `app/surfaces.ts`, `feature/surface.ts` and `contract/surface.ts` with ticket 29 and pruning 17 stale payment cycle lines: check 0, eslint 0, `pnpm test` 3 of 3 tasks, build:web 0, validate 0.

*Narrowed on 2026-09-29 at integration: the forward edges (`contract -> tenant`, `contract -> complex`, `payment -> contract`) still lie on longer cycles through `workspace`, `settings`, `dashboard`, `organization` and `layout`, which tickets 31, 32 and 37 unwind; converge checks criterion 5 over the whole tree.*

### 63 · refactor(desktop): adding a record kind touches only what the spec allows

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

Ticket 58 added a throwaway record kind and found it hand-edits files beyond criterion 2's set: `organization/glyph.ts` (`KIND_GLYPH` is a `Record<RecordKind>`), the per-kind "needs viewing" refusal in `tauri/src/error.rs` and `src/lib/error/tauri.ts`, the layer map in `src/lib/tests/layers.test.ts`, and tests that pin today's five kinds (`app/tests/router.test.ts`). Each is derived instead from what the kind already declares: its glyph from its surface, its refusal from the one list of kinds on each side, its layer from its place in the composition root's list, and the tests from that list. The signed Rust fixtures that encode the permission mask change with the permission package and its Rust mirror, which the allowed set already holds. `rules/module-layout`'s "What adding a feature touches" is updated to match.

Traces requirement 1 and 2 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criteria 1 and 2.

- [x] Adding a throwaway kind hand-edits, outside its own directory, only the composition root's list, the permission package and its Rust mirror (with the fixtures that sign its mask), the schema, its routes and its locale entries; the commit body lists the files it took (criterion 2). Verified: the child's throwaway `parcel` kind (router, feature, surface, page, strings, table, migration) edited, outside its own directory, only `app/features.ts`, `app/surfaces.ts`, `packages/workspace-permission/index.ts` and its mirror `permission.rs`, `schema.ts` (with its migration seed), `routes/parcels/+page.svelte` and the locale files, plus the generated `i18n-types.ts` and migration; it was reverted and the list is in the commit body. Glyphs come from each surface's `record: { kind, glyph }`, the needs-viewing refusal from the one list on each side, the layer map from the composition root's imports. Disclosed: tests that pin each kind's flags, groups, places and the signed mask fixtures also change with a kind, since they state a kind's expected behaviour; `rules/module-layout` records them.
- [x] Every refusal code, glyph and message is unchanged for today's five kinds (criterion 19). Verified: `error::tests::a_kind_needing_viewing_is_one_word_spelled_from_the_kind` pins all five `<kind>NeedsViewing` words on the wire; `tauri.test.ts` still compares the frontend decoder with Rust; `message.test.ts` passes unchanged; glyphs render from the same icons.
- [x] The integration gate passes on this commit; no test assertion changes except where it names a moved path or reads the list instead of spelling it (criterion 19). Verified: in the run's tree: `cargo fmt --check` 0, `cargo test --lib` `648 passed`, check 0, eslint 0, vitest 0, build:web 0, validate 0; node tests fail only the date-dependent receipt test. Assertion changes: the permission test compares the serialised words and `tauri.test.ts` parses the list.

### 64 · refactor(tauri): the upgrade steps are named for what they do

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

Converge round one: requirement 14 names `transition/two.rs` and `transition/three.rs` among the names that say nothing, and they are still `upgrade/format/two/` and `upgrade/format/three.rs`. Each is renamed for the change it makes to the stored format, with its tests, fixtures and every reference (Rust, TypeScript comments, rules and contexts) following; the format numbers themselves, which are stored, keep their values.

Traces requirement 14 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criterion 14.

- [x] No module under `upgrade/` is named by a number; each name says the change it makes (criterion 14). Verified: `find tauri/src/upgrade -type f` lists `format/{chain/, overriding.rs, runner/, signature.rs, test/}` and `upgrade/{mod,plugin,record,shape}.rs`; no module is named by a number (`two/` became `chain/`, which re-signs every row from the chain's root; `three.rs` became `overriding.rs`, which adds the workspace override table; `override` is reserved in Rust).
- [x] The upgrade tests pass with their assertions unchanged, and no stored format number or spelling changes (criteria 15 and 19). Verified: `cargo test --lib` `648 passed; 0 failed; 11 ignored`, the upgrade tests among them with assertions unchanged; `plan.rs` renamed with 0 lines changed; `from: 1/2`, the transition names, `FORMAT_VERSION` and the step order are untouched.
- [x] The integration gate passes on this commit; no test assertion changes except where it names a moved path (criterion 19). Verified: in the run's tree: `cargo fmt --check` 0, the Rust tests above with no warning (the orchestrator dropped an unused test import ticket 63 left in `role/permission.rs`), check 0, eslint 0, vitest 0, validate 0; node tests fail only the date-dependent receipt test.

### 65 · docs(aep): the rules say what the code does

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

Converge round one found statements the finished tree contradicts: `rules/data` says there are no optimistic updates while the appearance write is one (before and after this effort); `rules/api-layer` does not describe the plugin IPC names (`plugin:<name>|<command>`, the Rust name `<feature>_<act>` with its `rename`); `rules/interface` says switching workspace empties the undo stack while nothing in production clears it; `print/host.ts` names `tauri/src/print.rs`, now `tauri/src/print/`; `rules/module-layout` names `pnpm db:generate` as a root script where it is the desktop's. Each is corrected to what the code does, never the code to the text.

Traces requirement 18 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criterion 18.

- [x] Each statement above reads as the code does; a search finds no rule or context naming a path that does not exist (criterion 18). Verified: `rules/data` confines "no optimistic updates" to workspace data and names the appearance and language writes applied before they are written; `rules/api-layer` states the plugin IPC convention (`plugin:<name>|<command>`, `<feature>_<act>` with `rename`, the three unprefixed transfer and startup commands, the derived lists and `"<name>:default"`); `rules/interface` and the `undo/` comments say a workspace switch does not empty the undo stack; `print/host.ts` names `tauri/src/print/`; `rules/module-layout` and `contexts/desktop/feature.md` place `db:generate` in the desktop package; `rules/frontend`'s block count and chevron bullet match what is left. A sweep of every backticked path in `.aep/rules/` and `.aep/contexts/` finds only dated historical notes, gitignored paths and placeholders missing.
- [x] `validate.mjs` and the governance test pass (criterion 18). Verified: `validate.mjs` passes and the governance test prints `pass 3 / fail 0` in the run's tree; check 0, eslint 0, prettier 0. Source edits are three comments.

### 66 · fix(tauri): the application's window plugin is not replaced by Tauri's own

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

Review round one (correctness, confirmed against tauri 2.12.0): ticket 53 registered the application's window plugin as `"window"`, the name of Tauri's own core window plugin, which `register_core_plugins` registers and which replaces ours by name before plugins initialise; the ACL still passes against our manifest, so `plugin:window|drag`, `restart` and the maximize toggle reach Tauri's commands and fail or differ. The plugin takes a name of its own, every frontend invoke and the capability follow, and a guard fails when any feature plugin takes the name of one of Tauri's core plugins.

Traces requirements 9 and 19 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criteria 9 and 19.

- [x] No feature plugin is named after a Tauri core plugin (path, event, window, webview, app, resources, image, menu, tray), and a test in `src/guard/` fails when one is (criterion 9). Verified: the application's window plugin registers as `frame` (`tauri/src/window/plugin.rs`), the capability grants `frame:default`, and `guard::acl::tests::no_plugin_takes_the_name_of_a_core_plugin` passes; the child's scratch rename back to `window` failed it with the core-plugin message. The child confirmed against tauri 2.12.0 that only `window` collided (`register_core_plugins` runs after the builder's plugins, and `PluginStore::register` replaces by name).
- [x] Every frontend window call reaches the application's own command with its old behaviour: drag, restart, the maximize toggle, close through `destroy` (criterion 19). Verified: `grep -rn plugin:window| apps/desktop/src` prints nothing; `platform/tauri.ts` invokes `plugin:frame|show`, `hide`, `minimize`, `maximize`, `drag`, `close` and `restart`, and the command bodies (toggle through `is_maximized`, `start_dragging`, `destroy()`, `app.restart()`) are unchanged. Held for the human at the close: drag, the maximize toggle, close, restart, minimize, show, hide in the running app.
- [x] The integration gate passes on this commit; no test assertion changes except where it names a moved path (criterion 19). Verified: in the run's tree: `cargo fmt --check` 0, `cargo build` finished, `cargo test --lib` `649 passed`, check 0, eslint 0, vitest 0, build:web 0, validate 0; node tests fail only the date-dependent receipt test. No assertion changed.

### 67 · fix(desktop): the settings reads and the palette start where they did

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

Review round one (correctness): the organization's settings reads (session, members, standings, roles, sync state) now start from each section's `load` inside the area, which mounts only once the settings query has data, so they run after it instead of beside it, and not at all when it fails; and the command palette now mounts after every host instead of between the workspace permissions and the tenant host. Both start where they did before: the reads when the settings page mounts, whatever the settings query does, and the palette at its old position in the host order. The history `concept` values are pinned by a test as the same five strings, and `machine/record.rs` prevents or documents loading the record outside `RemoteSync::new`, since `sanitize` no longer fills it.

Traces requirement 19 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criterion 19.

- [x] The organization's settings reads start when the settings page mounts, before and independent of the settings query; a test holds it (criterion 19). Verified: each contributed settings section's `load` runs in `settings/component/page.svelte`'s own setup, straight after `useFetchSettings()`, not in the area; `settings/tests/page.svelte.test.ts` (loaded, pending, failed) passes, and the child ran its pending and failed cases red against the previous page.
- [x] The palette mounts between the workspace permissions and the tenant host, as before the effort; a test holds the order (criterion 19). Verified: the palette is a host (`palette/surface.ts`) listed in `app/surfaces.ts` between `workspace` and `tenant`; `shell/tests/hosts.svelte.test.ts` pins `workspace, palette, tenant, complex, unit, contract, payment, organization`, the old frame's order, and the search button opens it. The menu's open state is palette rune state, reset closed when the frame mounts (the orchestrator added the reset so an open menu does not outlive its frame, as the frame's own state did not).
- [x] A test pins the stored history `concept` values; the machine record's load outside `RemoteSync::new` is prevented or documented at the type (criterion 19). Verified: `platform/database/tests/schema.test.ts` pins the column's `enumValues` and the zod `options`, sorted, to the five stored strings; `machine/record.rs` documents at `RemoteSyncStore` that only `RemoteSync::new` loads the record, and why.
- [x] The integration gate passes on this commit; no test assertion changes except where it names a moved path (criterion 19). Verified: in the run's tree: check 0, eslint 0, vitest `627 passed`, build:web 0, `cargo test --lib` 649 passed, validate 0; node tests fail only the date-dependent receipt test. The area's test became the page's, its two assertions kept word for word.

### 68 · refactor(desktop): type imports go through entries, and the refusal list lives in the composition root

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

Review round one (standards): the layer guard exempts every `import type`, while `rules/module-layout` has no such exemption and `rules/frontend` says a type-only import is a reach; 20 type imports point up and 31 reach past an entry. Types pointing up to the composition root are how the client is typed from the list (`AppRouter`, `SurfaceContributions`, the feature list), so that exemption is written into `rules/module-layout`'s departures with its reason and `rules/frontend` agrees; every other type import obeys the entry rule, and the guard counts type imports for past-an-entry and for a feature named outside its own files. `api/refusal.ts`'s per-feature union moves to the composition root, the one place that names every feature.

Traces requirements 2, 4 and 5 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criteria 2, 4 and 5.

- [x] The layer test counts type-only imports for the deep and feature-naming kinds, and only an upward type import of the composition root is exempt, written in `rules/module-layout` and `rules/frontend` alike (criteria 4 and 5). Verified: `layers.test.ts` counts type-only imports for the upward, deep and feature-naming kinds, exempting only an upward type import of `app/`; the child's scratch type import of `$lib/update/host` from `startup/` failed it as `deep`, one of `$lib/sync/host` from `list/` failed it as `import`, `deep` and `upward`, and a type import of `$lib/app/features` passed. The exemption is a departures row in `rules/module-layout`, and `rules/frontend` agrees.
- [x] The baseline stays empty; no file below `app/` lists the features' refusal codes (criterion 2). Verified: the layer baseline holds no violation line (layer test `pass 8 / fail 0` after integrating over 67); the features' refusal union is `app/refusal.ts`, re-exported as a type by `api/refusal.ts`, and a search for the feature refusal-code types finds them only in each feature's own files and `app/refusal.ts`.
- [x] The integration gate passes on this commit; no test assertion changes except where it names a moved path (criterion 19). Verified: in the run's tree: check 0, eslint 0, prettier 0, vitest `627 passed`, build:web 0, validate 0; node tests fail only the date-dependent receipt test. No assertion changed.

### 69 · refactor(desktop): names and comments say what the code is

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

Review round one (standards and correctness) found what the guards cannot see: the organization's gate test re-parses `generate_handler!` and lists eight files by hand where `build.rs`'s `FeaturePlugin` already derives it; `sync/tauri.ts` invokes two organization-plugin commands, a departure `contexts/desktop/feature.md` does not record; adapter headers say command names are unchanged when they changed, and a dozen comments name files this effort moved; `startup/shell-surface.ts` and `app/wall.ts` are named for what they are not; the sync standing lives in `workspace/sync-status.ts`; `LayoutFrame` and a `remoteSync` port key keep the retired vocabulary; one new comment carries an em dash; and `i18n/{en,ar}/index.ts` still hold feature strings (`common.actions.newComplex`, `newContract`, `newPayment`, the organization's refusal texts), so changing them edits a shared locale file. Each is corrected or recorded as a departure with its reason, and the four test modules that construct `upgrade::Upgrader` reach it through a test helper the upgrade module owns or are named in `rules/module-layout`'s departures.

Traces requirements 8, 13, 14, 15 and 18 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criteria 8, 13, 14, 15 and 18.

- [x] One derivation of each plugin's commands; the gate test reads it (criterion 13). Verified: the organization's gate test reads the plugin's commands from `build.rs`'s derivation (`guard::acl::plugin_in("organization")`); the hand-kept file list and the second parse are gone. The child had dropped the test's registered-versus-declared assertion; the orchestrator restored it against a walk of `src/organization/` for declared commands, and a scratch unregistered `scratch_orphan` failed it. `cargo test --lib` 649 passed.
- [x] No comment or name in the diff describes a moved file or a retired name, and no source comment the effort added carries an em dash (criteria 14 and 18). Verified: the child's script checked every backticked path in comments against the tree, and a grep for the retired names finds only dated historical notes; `startup/screen.ts` (`StartupScreen`), `sync/status.ts`, `Shell*` for `Layout*`, and startup's `sync` port key (neither stored nor on the wire) replace the old names; `app/wall.ts` is gone. The effort's staged diff adds no line with an em dash.
- [x] Changing a feature's string edits only that feature's locale pieces (criterion 8). Verified: the five create labels and the organization's shell refusals moved into their features' locale pieces; the composed `en` and `ar` are deep-equal to before, `i18n-types.ts` a pure reorder (same 8996 lines), and `composition.test.ts` passes.
- [x] Every departure the review named is fixed or recorded with its reason in `rules/module-layout` or `contexts/desktop/feature.md` (criteria 15 and 18). Verified: `sync/tauri.ts` calling the organization plugin, the test modules building `upgrade::Upgrader`, and the refusal-field map (now contributed by each feature and composed in `app/refusal.ts`) are recorded in `rules/module-layout` and `contexts/desktop/feature.md`; `rules/api-layer` states the core-plugin-name ban; `validate.mjs` passes.
- [x] The integration gate passes on this commit; no test assertion changes except where it names a moved path (criterion 19). Verified: in the run's tree: `cargo test --lib` 649 passed with no warning, check 0, eslint 0, prettier 0, vitest `627 passed`, build:web 0, the layer, naming and governance tests `pass 14 / fail 0`, validate 0; node tests fail only the date-dependent receipt test. Test changes: startup tests use the `sync` key and `startupScreen`, two form tests gained a `bindRefusalFields` setup line.

### 70 · fix(desktop): what review round two found is fixed

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

Review round two found no defect in behaviour and nine smaller ones, all closed here since there is no third round. Correctness: the organization gate test's source walk counts only `#[tauri::command(rename = ..)]`, so a bare `#[tauri::command]` declared and left out of the handler passes; and `guard/acl.rs` refuses Tauri's core plugin names but not the third-party plugins registered after the feature plugins (deep-link, opener, dialog, fs, updater, single-instance), any of which would replace a feature plugin of the same name. Standards: `contexts/desktop/feature.md` calls `sync/tauri.ts` the one port reaching another plugin while `workspace/tauri.ts` invokes `plugin:upgrade|earlier_*` and `platform/tauri.ts` invokes `plugin:settings|get`, neither recorded; `i18n/{en,ar}/index.ts` still hold single-concept strings under `common.actions` and `common.labels` (update, startup, contract, settings), and the unit's refusal sentences sit in the complex's locale piece; `palette/menu.svelte.ts` holds host state under a name the canonical shape reserves elsewhere (`host.svelte.ts`); a doc line in `organization/mod.rs` sits above the wrong function; the layer test exempts route type imports without the rule saying so; and the feature context writes `"<feature>:default"` where the capability grants `"<plugin>:default"` (the window module's plugin is `frame`).

Traces requirements 8, 9, 13, 14 and 18 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criteria 8, 9, 13, 14 and 18.

- [x] The gate test counts every `#[tauri::command]` in `organization/`, renamed or bare; a scratch bare command left out of the handler fails it (criterion 13). Verified: `declared_in_source` in `organization/mod.rs` reads both `#[tauri::command(rename = ..)]` and bare `#[tauri::command]` by the next `fn` name; the child's scratch bare `organization_member_scratch` failed the gate test; the misplaced doc line is back above `ungated`.
- [x] No feature plugin takes the name of a core plugin or of any plugin `lib.rs` registers; a scratch name `dialog` fails the guard (criterion 9). Verified: `guard::acl::tests::no_plugin_takes_the_name_of_a_registered_plugin` holds every feature plugin clear of the plugins `lib.rs` registers from crates (deep-link, dialog, fs, opener, single-instance, updater); a scratch `Builder::new("dialog")` failed it.
- [x] Every port that invokes another plugin's command is recorded, with its reason, in `rules/module-layout` and `contexts/desktop/feature.md`, or no longer does (criterion 18). Verified: `rules/module-layout` departures and `contexts/desktop/feature.md` record the three ports reaching another plugin (`sync/tauri.ts` to organization, `workspace/tauri.ts` to upgrade, `platform/tauri.ts` to settings) with their reasons.
- [x] Changing a feature's or a sub-concept's string edits only its own locale piece; the shared index holds only vocabulary more than one concept speaks, the composed `en` and `ar` stay deep-equal and `i18n-types.ts` a pure reorder (criterion 8). Verified: 53 single-concept keys moved from `common.actions` and `common.labels` into their concepts' pieces, and the unit's refusals into `complex/unit/i18n`; the keys read by nothing stay, named beside `SHARED`. The orchestrator loaded the base's (`1aa8d6a5`) and HEAD's composed locales: `en true ar true` (`isDeepStrictEqual`); `i18n-types.ts` is a pure reorder.
- [x] The palette's host state follows the canonical shape, the misplaced doc line is corrected, the route type-import rule and the guard agree, and the context names `"<plugin>:default"` (criteria 14 and 18). Verified: `palette/menu.svelte.ts` is `palette/host.svelte.ts`; the layer test counts route type imports (a scratch route type import of `$lib/tenant` failed it) and the rule says so; the context names `"<plugin>:default"` and the name ban.
- [x] The integration gate passes on this commit; no test assertion changes except where it names a moved path (criterion 19). Verified: in the run's tree: `cargo fmt --check` 0, `cargo test --lib` `650 passed` with no warning, check 0, eslint 0, prettier 0, vitest `627 passed`, build:web 0, validate 0; node tests fail only the date-dependent receipt test. No assertion changed; every guard baseline is empty.

### 71 · fix(tauri): the window shows, and its controls answer

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

Found on the running app at the close, 2026-09-30: the window never appeared, and the application stopped answering every command. Ticket 53 moved the window commands into the `frame` plugin and kept them synchronous. Tauri runs a plugin's synchronous command on the event loop's thread while it holds the plugin store's lock; `window.show()` there calls `SetWindowPos`, which sends the window a message at once, and the event loop's handler for it asks for the same lock, so the thread waits on itself (the stack: `window_show` > `Window::set_visible` > `SetWindowPos` > `on_event_loop_event` > `Mutex<PluginStore>::lock`). Before the effort the commands were the application's own and held no plugin lock. Every window command is now `async`, as Tauri's own window plugin's are, and a guard fails on a synchronous plugin command that takes a window or the app handle.

Traces requirements 9 and 19 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criteria 9 and 19.

- [x] The window shows at startup and the application answers (criterion 19). Verified: launched from `_run`, the main window is visible and the process responding; before the fix the window stayed hidden, the process did not respond, and `plugin:settings|get` timed out.
- [x] Maximize, restore and a settings read answer through IPC (criterion 19). Verified over the webview's debugging port: `plugin:frame|maximize` twice and `plugin:settings|get` each returned.
- [x] A test fails on a synchronous plugin command that takes a window or the app handle (criterion 9). Verified: `guard::acl::tests::no_plugin_command_that_reaches_a_window_is_synchronous` failed with `window_show` made synchronous again and passes with it `async`.
- [x] The integration gate passes on this commit (criterion 19). Verified: `cargo fmt --check` 0, `cargo test --lib` `651 passed; 0 failed; 11 ignored`.

### 72 · fix(desktop): the ending-soon field can be emptied

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

Found by the human on the running app, 2026-09-30: editing the ending-soon notice in settings replaced the page with "this screen could not be shown". A number field bound in Svelte 5 reads `null` while it holds no number, emptied or partway through an edit, and `settings/component/ending-soon.svelte` called `.trim()` on it (`Cannot read properties of null (reading 'trim')`, logged as `layout.boundary`). The fault predates the effort: `main` has the same line. The field now reads `null` as empty, so it stays on screen and a save without a number says a notice needs one. Out of this effort's scope (requirement 19 holds behaviour still), fixed here because it blocks the running-app checks; a patch changeset rides with it.

Traces requirement 19 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]].

- [x] An emptied ending-soon field stays on screen. Verified: `settings/tests/ending-soon.svelte.test.ts` failed with `Cannot read properties of null (reading 'trim')` before the fix and passes after it; on the running app, emptying the field on `/settings` left the page up and the field in place.
- [x] No other number field trims its bound value. Verified: of the components with `type="number"`, only `ending-soon.svelte` calls `.trim()`.
- [x] The integration gate passes on this commit. Verified: `svelte-check` 0 errors, eslint and prettier clean on the changed files, the settings and settings-area component tests `35 passed`.

### 73 · fix(design): a refused delete closes as it was

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

Found by the human on the running app, 2026-09-30: a tenant's delete that a contract refuses says so, and pressing close showed the delete form (no record named, "this cannot be undone", a delete control) while the dialog left. Every host closes its dialog by forgetting the record it asked about, so `record` and `blockers` empty in the same moment `open` goes false, and the dialog, still on screen for its closing, is redrawn from them. The fault predates the effort (`main` has the same props and host logic) and reaches every delete and confirmation. The design package's `heldWhileOpen` reads what a confirmation shows afresh only while it is open and keeps the last of it after; `delete-dialog.svelte` and `confirm-dialog.svelte` both read through it. Fixed here because it blocks the running-app checks; a patch changeset rides with it.

Traces requirement 19 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]].

- [x] A refused delete keeps saying what refuses it until it is gone. Verified on the running app over the webview's debugging port: Abe Mohr's delete (one contract) was opened, closed, and the dialog sampled every 25 ms: before the fix it passed through `Delete | this record | this cannot be undone. | cancel | delete`, after it only the refusal and then nothing.
- [x] What a confirmation shows is held while it closes and read afresh when it opens again. Verified: `tests/confirmation.test.ts` "a closing surface keeps showing what it asked, whatever its caller forgets".
- [x] The integration gate passes on this commit. Verified: the design package's node tests `pass 159`, vitest `114 passed`, `svelte-check` 0 errors 0 warnings, eslint and prettier clean on the changed files.

### 74 · feat(desktop): a complex whose units no contract holds is deleted with its units

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

Requirement 22, added by the human on 2026-09-30. Today a complex is deleted only when it holds no unit (`complex/complex.ts`, `isComplexDeletable`, refusal `complex.holdsUnits`). From here a complex is deleted if and only if no contract, of any status, holds any of its units (every `contract_unit` row counts, as `whatRefusesUnitDeletion` already reads it). Deleting one that has units deletes them in the same write (one batch, so a refusal anywhere removes nothing). It needs `deleteUnit` as well as `deleteComplex` where there are units (`refuseMissing`), and none extra where there are none. It asks first, through the delete dialog, naming the units that go with it (the act's `confirmation` is `cascade` exactly when the complex has units; a complex with none still deletes at once with undo, per [[rules/interface]] *Delete and confirm*). It is undone whole: the complex and every unit back with their ids and every column a unit has. The same holds for a selection: `planMany`, `deleteMany` and its inverse `createMany` (which now puts units back too), and whatever the selection surface shows for a refused complex. A refused complex names the units a contract holds, in both locales, replacing the "holds units" sentence and refusal.

Traces requirement and criterion 22 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]], and criterion 19.

- [x] A complex with units, none held by a contract, is deleted with its units, one at a time and in a selection; a router test holds that the units are gone and that undoing puts the complex and each unit back as they were (criterion 22). Verified: `complex/tests/router.test.ts` holds a complex with units and no contract deleted with its units, singly and through `deleteMany`, and undo putting the complex and each unit back with their ids and columns (39 of 39 pass); `design/tests/delete-and-confirm.test.ts` undoes it through the declared mutation.
- [x] A complex one of whose units any contract holds, terminated or expired included, is refused, at the procedure and in the plan a selection reads; the refusal names held units; a router test holds each (criterion 22). Verified: router tests refuse a complex whose unit an active, a terminated and an expired contract holds, at `delete` (`complex.unitsUnderContract`) and in `planMany` (`units-under-contract`); on the running app, Ebert Neck 1's delete said "a contract mentions one or more of its units" with close as the only control.
- [x] A member without `deleteUnit` is refused a complex with units and allowed one with none; a router test holds both (criterion 22). Verified: router tests: without `deleteUnit`, `delete` of a complex with units is refused and of one without units goes through; `planMany` refuses the former as `deletes-units`.
- [x] The delete asks, naming the units that go with it, where the complex has units, shows the refusal where a contract holds one, and runs at once with undo where it has none; a component or host test holds the three (criterion 22). Verified: `design/tests/delete-hosts.svelte.test.ts`: no units runs at once, units ask and name how many go, a held unit shows the refusal (10 of 10).
- [x] The strings are in both locales' complex pieces, `en` and `ar` agree in shape, and no shared locale file changes (criterion 8). Verified: the new strings sit in `complex/i18n/en.ts` and `ar.ts`; `i18n/tests/composition.test.ts` passes; no file under `src/lib/i18n/en/` or `ar/` changed.
- [x] The integration gate passes on this commit; tests whose assertions change are only those requirement 22 changes, each named in the commit body (criterion 19). Verified: in the run's tree: `pnpm check` 0, `eslint .` 0, `prettier --check .` 0, `turbo run test --concurrency=1` 0 (desktop `pass 1431`, design `pass 159`, permission `pass 23`, `fail 0` each), `build:web` 0. The commit body names each changed assertion and why requirement 22 changes it.

### 75 · fix(desktop): a complex is deleted once, and asked about on what it has now

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

What the human found on the running app on 2026-09-30, and what the correctness review of ticket 74 found:
- **"toasts appear for all":** a confirmed delete ran twice. The complex's own write refetched the deletion plan while the dialog was still up. The complex was gone, so the plan said no units go, and a delete with none runs at once: the host issued a second `complex.delete` behind the dialog, and a second announcement with no undo. The host no longer runs a delete for the complex whose confirmed delete is in flight.
- **A stale plan skipped the question:** the plan is cached, and a workspace write only marks it stale. Read again, it answers with what it held before while it refetches, so a complex that had come to have units could be deleted at once. The host now waits on the refetch, not only on the first fetch.
- **Undo and redo lose no unit:** undoing a creation deletes the complex with whatever units it has by then, and redoing it puts back exactly those rows. A redo of a delete records what it took, so the next undo puts that back, a unit added in between included.

Traces requirement and criterion 22 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]].

- [x] A confirmed delete of a complex with units issues one delete and one announcement. Verified: `design/tests/delete-hosts.svelte.test.ts`, with the plan moving to "gone" while the delete is in flight, holds exactly one delete, and fails with the guard removed. On the running app, "ZZ check B" (two units) was deleted, undone and deleted again from its card's menu: each time one `complex.delete` call and one toast with undo, and undo brought it back with both units.
- [x] A plan being refetched neither runs a delete nor asks. Verified: the host test "a complex whose plan is being fetched again waits, and deletes nothing" fails before the fix and passes after; on the running app, the delete after an undo asked, naming its 2 units.
- [x] Undo and redo of a creation, and redo then undo of a deletion, keep every unit. Verified: `design/tests/delete-and-confirm.test.ts` "takes back and puts back a unit added after a complex was deleted and restored" and "undoes a creation whole, and redoing it brings back every unit it took" fail before the fix and pass after.
- [x] The integration gate passes on this commit. Verified: in the run's tree `pnpm check` 0, `eslint .` 0, `prettier --check .` 0, `turbo run test --concurrency=1` 0 (desktop `pass 1433`, design `pass 159`, permission `pass 23`, `fail 0` each), `build:web` 0.

### 76 · fix(desktop): a complex's form keeps what was typed, and needs a name

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

Found by the human on the running app, 2026-09-30: with a unit name typed into a new complex's entry and plus not pressed, Create moved the unit onto the list, as it should, and also emptied the name and location; a second Create then wrote a complex with no name and only units. Two faults, both older than the effort (`main` has the same form). Superforms resets a form after every submit it counts as valid, and the press that only collects the entry is one, as is a refusal said as an announcement; so every form on the shared surface emptied itself whenever it stayed open. `surfaceForm` now sets `resetForm: false` (every such form loads or resets its fields when it opens), and the contract's and complex's own copies of the setting go. The complex form requires a name (`complexes.form.nameRequired`, in `en` and `ar`). Fixed here because it blocks the running-app checks; a patch changeset rides with it.

Traces requirement 19 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]].

- [x] Create with a unit still in the entry adds it to the list, writes nothing, and keeps the name and location. Verified: `complex/tests/form.svelte.test.ts` "a unit still in the entry joins the list on Create, and the name and location stay" fails on the old form and passes; on the running app, "ZZ form check" with "ZZ-9" typed and plus not pressed kept its name and location on Create, listed the unit, and the second Create wrote the complex with 1 unit (removed afterwards).
- [x] A complex without a name is refused on its name. Verified: "a complex with units and no name is refused on its name" fails on the old form and passes; on the running app, a unit and no name showed "give the complex a name." under the name field and wrote nothing.
- [x] No other form's behaviour moves except keeping what was typed. Verified: every form spreading `surfaceForm` (tenant, unit, contract, payment, complex, account, workspace rename) sets or resets its fields when it opens; the contract form already set `resetForm: false`.
- [x] The integration gate passes on this commit. Verified: `pnpm check` 0, `eslint .` 0, `prettier --check .` 0, `turbo run test --concurrency=1` 0 (desktop `pass 1433`, design `pass 159`, permission `pass 23`, `fail 0` each), `build:web` 0.

### 77 · fix(desktop): create asks for + where a unit is still in the entry

The spec is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]; the approach is [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]]. Both are authoritative over this ticket.

Asked by the human on 2026-09-30, after ticket 76: "why create acts as a + in the complex new record, why not required of the user to add the plus if there's data in it". Their choice, from three offered: stop and point to +. A unit name still in the entry when Create is pressed (on a new complex, and on units being added to one, which share the entry) stops the press: nothing is written or moved, focus goes to the entry, and the line under it says "add this unit with + first, or clear it." (`complexes.form.unitNotAdded`, in `en` and `ar`). Clearing the entry takes the line away, as + does. The changeset ticket 76 added is rewritten to say what the form now does.

Traces requirement 19 of [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/spec]].

- [x] Create with a unit still in the entry writes and moves nothing, focuses the entry and asks for +; clearing the entry takes the line away. Verified: `complex/tests/form.svelte.test.ts` "a unit still in the entry stops Create and asks for +, and nothing moves"; on the running app, "ZZ plus check" with "ZZ-7" typed stayed open on Create with the entry focused and the line shown, and after + the next Create wrote it with 1 unit (removed afterwards).
- [x] + lists the unit and readies the entry. Verified: "a unit added with + is listed, and the entry is ready for the next".
- [x] The integration gate passes on this commit. Verified: `pnpm check` 0, `eslint .` 0, `prettier --check .` 0, `turbo run test --concurrency=1` 0 (desktop `pass 1433`, design `pass 159`, permission `pass 23`, `fail 0` each), `build:web` 0.

## Constraints and notes of each ticket

### 01 · test(desktop): the frontend layers are checked against a baseline that only shrinks

**Constraints.**

- Behaviour does not change (requirement 19); anything found that would change it is written down for a follow-up effort, not fixed here.
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A violation this removes deletes its line from the dependency or naming baseline in the same commit.
- No new dependency: read the tree with `node:fs` as `boundaries.test.ts` does (plan, *Testing Strategy*).

### 02 · test(tauri): the crate's modules are checked for cycles against a baseline

**Constraints.**

- Behaviour does not change (requirement 19); anything found that would change it is written down for a follow-up effort, not fixed here.
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A violation this removes deletes its line from the dependency or naming baseline in the same commit.

### 03 · test: file and directory names are checked

**Constraints.**

- Behaviour does not change (requirement 19); anything found that would change it is written down for a follow-up effort, not fixed here.
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A violation this removes deletes its line from the dependency or naming baseline in the same commit.

### 04 · chore(design): the primitive families nothing imports are removed

**Constraints.**

- Behaviour does not change (requirement 19); anything found that would change it is written down for a follow-up effort, not fixed here.
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A violation this removes deletes its line from the dependency or naming baseline in the same commit.
- Re-grep each family against the whole repository before deleting; the survey is a snapshot.

### 05 · chore: the turso-platform package is removed

**Constraints.**

- Behaviour does not change (requirement 19); anything found that would change it is written down for a follow-up effort, not fixed here.
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A violation this removes deletes its line from the dependency or naming baseline in the same commit.
- `build.rs` logic is unchanged; only comments naming the package change.

### 06 · chore(desktop): dead frontend code and stale configuration are removed

**Constraints.**

- Behaviour does not change (requirement 19); anything found that would change it is written down for a follow-up effort, not fixed here.
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A violation this removes deletes its line from the dependency or naming baseline in the same commit.
- Leave the Rust engine's `turso` crate alone; only the web-layer package goes.

### 07 · chore(tauri): dead Rust items and the retired vocabulary are removed

**Constraints.**

- Behaviour does not change (requirement 19); anything found that would change it is written down for a follow-up effort, not fixed here.
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A violation this removes deletes its line from the dependency or naming baseline in the same commit.
- The serde reads of `"googleDrive"`, `"hosted"` and `controlPlaneSession` in `sync/store.rs` stay: they are live compatibility and move in the upgrade ticket.

### 08 · refactor(desktop): permission is a capability

**Constraints.**

- Behaviour does not change (requirement 19); anything found that would change it is written down for a follow-up effort, not fixed here.
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A violation this removes deletes its line from the dependency or naming baseline in the same commit.
- The rules and contexts whose `paths:` or prose describe what this moves are rewritten in the same commit (spec, *Constraints*).

### 09 · refactor(desktop): dates and periods are one capability

**Constraints.**

- Behaviour does not change (requirement 19); anything found that would change it is written down for a follow-up effort, not fixed here.
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A violation this removes deletes its line from the dependency or naming baseline in the same commit.
- The rules and contexts whose `paths:` or prose describe what this moves are rewritten in the same commit (spec, *Constraints*).

### 10 · refactor(desktop): history is a capability

**Constraints.**

- Behaviour does not change (requirement 19); anything found that would change it is written down for a follow-up effort, not fixed here.
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A violation this removes deletes its line from the dependency or naming baseline in the same commit.
- The stored values must not change spelling or order (spec, *Constraints*).
- The rules and contexts whose `paths:` or prose describe what this moves are rewritten in the same commit (spec, *Constraints*).

### 11 · refactor(desktop): notifications are a capability

**Constraints.**

- Behaviour does not change (requirement 19); anything found that would change it is written down for a follow-up effort, not fixed here.
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A violation this removes deletes its line from the dependency or naming baseline in the same commit.
- The rules and contexts whose `paths:` or prose describe what this moves are rewritten in the same commit (spec, *Constraints*).

### 12 · refactor(desktop): shortcuts are a capability

**Constraints.**

- Behaviour does not change (requirement 19); anything found that would change it is written down for a follow-up effort, not fixed here.
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A violation this removes deletes its line from the dependency or naming baseline in the same commit.
- The rules and contexts whose `paths:` or prose describe what this moves are rewritten in the same commit (spec, *Constraints*).

### 13 · refactor(desktop): mutation and the query cache are a capability

**Constraints.**

- Behaviour does not change (requirement 19); anything found that would change it is written down for a follow-up effort, not fixed here.
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A violation this removes deletes its line from the dependency or naming baseline in the same commit.
- The rules and contexts whose `paths:` or prose describe what this moves are rewritten in the same commit (spec, *Constraints*).

### 14 · refactor(desktop): undo and redo are one capability

**Constraints.**

- Behaviour does not change (requirement 19); anything found that would change it is written down for a follow-up effort, not fixed here.
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A violation this removes deletes its line from the dependency or naming baseline in the same commit.
- The rules and contexts whose `paths:` or prose describe what this moves are rewritten in the same commit (spec, *Constraints*).

### 15 · refactor(desktop): record acts are a capability

**Constraints.**

- Behaviour does not change (requirement 19); anything found that would change it is written down for a follow-up effort, not fixed here.
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A violation this removes deletes its line from the dependency or naming baseline in the same commit.
- The rules and contexts whose `paths:` or prose describe what this moves are rewritten in the same commit (spec, *Constraints*).

### 16 · refactor(desktop): forms are a capability

**Constraints.**

- Behaviour does not change (requirement 19); anything found that would change it is written down for a follow-up effort, not fixed here.
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A violation this removes deletes its line from the dependency or naming baseline in the same commit.
- The rules and contexts whose `paths:` or prose describe what this moves are rewritten in the same commit (spec, *Constraints*).

### 17 · refactor(desktop): the list is a capability

**Constraints.**

- Behaviour does not change (requirement 19); anything found that would change it is written down for a follow-up effort, not fixed here.
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A violation this removes deletes its line from the dependency or naming baseline in the same commit.
- The rules and contexts whose `paths:` or prose describe what this moves are rewritten in the same commit (spec, *Constraints*).

### 18 · refactor(desktop): create is a capability

**Constraints.**

- Behaviour does not change (requirement 19); anything found that would change it is written down for a follow-up effort, not fixed here.
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A violation this removes deletes its line from the dependency or naming baseline in the same commit.
- The rules and contexts whose `paths:` or prose describe what this moves are rewritten in the same commit (spec, *Constraints*).

### 19 · refactor(desktop): the platform imports no feature

**Constraints.**

- Behaviour does not change (requirement 19); anything found that would change it is written down for a follow-up effort, not fixed here.
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A violation this removes deletes its line from the dependency or naming baseline in the same commit.
- The rules and contexts whose `paths:` or prose describe what this moves are rewritten in the same commit (spec, *Constraints*).

### 20 · refactor(desktop): refusals and record search each have one path

**Constraints.**

- Behaviour does not change (requirement 19); anything found that would change it is written down for a follow-up effort, not fixed here.
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A violation this removes deletes its line from the dependency or naming baseline in the same commit.
- The rules and contexts whose `paths:` or prose describe what this moves are rewritten in the same commit (spec, *Constraints*).

### 21 · refactor(desktop): one composition root lists every feature

**Constraints.**

- Behaviour does not change (requirement 19); anything found that would change it is written down for a follow-up effort, not fixed here.
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A violation this removes deletes its line from the dependency or naming baseline in the same commit.
- The rules and contexts whose `paths:` or prose describe what this moves are rewritten in the same commit (spec, *Constraints*).

### 22 · refactor(desktop): every router mounts at the root

**Constraints.**

- Behaviour does not change (requirement 19); anything found that would change it is written down for a follow-up effort, not fixed here.
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A violation this removes deletes its line from the dependency or naming baseline in the same commit.
- The rules and contexts whose `paths:` or prose describe what this moves are rewritten in the same commit (spec, *Constraints*).

### 23 · refactor(desktop): the organization owns its host port

**Constraints.**

- Behaviour does not change (requirement 19); anything found that would change it is written down for a follow-up effort, not fixed here.
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A violation this removes deletes its line from the dependency or naming baseline in the same commit.
- [[rules/api-layer]]'s *every invoke belongs in the Tauri facade* becomes *in its concept's `tauri.ts` adapter* in this commit.
- The rules and contexts whose `paths:` or prose describe what this moves are rewritten in the same commit (spec, *Constraints*).

### 24 · refactor(desktop): every feature that crosses to Rust owns its host port

**Constraints.**

- Behaviour does not change (requirement 19); anything found that would change it is written down for a follow-up effort, not fixed here.
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A violation this removes deletes its line from the dependency or naming baseline in the same commit.
- The rules and contexts whose `paths:` or prose describe what this moves are rewritten in the same commit (spec, *Constraints*).

### 25 · refactor(desktop): cache prefixes come from what features declare

**Constraints.**

- Behaviour does not change (requirement 19); anything found that would change it is written down for a follow-up effort, not fixed here.
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A violation this removes deletes its line from the dependency or naming baseline in the same commit.
- The rules and contexts whose `paths:` or prose describe what this moves are rewritten in the same commit (spec, *Constraints*).

### 26 · refactor(desktop): import and export are a capability built from declarations

**Constraints.**

- Behaviour does not change (requirement 19); anything found that would change it is written down for a follow-up effort, not fixed here.
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A violation this removes deletes its line from the dependency or naming baseline in the same commit.
- The rules and contexts whose `paths:` or prose describe what this moves are rewritten in the same commit (spec, *Constraints*).

### 27 · refactor(desktop): the frame mounts the hosts features declare

**Constraints.**

- Behaviour does not change (requirement 19); anything found that would change it is written down for a follow-up effort, not fixed here.
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A violation this removes deletes its line from the dependency or naming baseline in the same commit.
- The rules and contexts whose `paths:` or prose describe what this moves are rewritten in the same commit (spec, *Constraints*).

### 28 · refactor(desktop): navigation is read from surfaces

**Constraints.**

- Behaviour does not change (requirement 19); anything found that would change it is written down for a follow-up effort, not fixed here.
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A violation this removes deletes its line from the dependency or naming baseline in the same commit.
- The rules and contexts whose `paths:` or prose describe what this moves are rewritten in the same commit (spec, *Constraints*).

### 29 · refactor(desktop): the command menu is a capability built from surfaces

**Constraints.**

- Behaviour does not change (requirement 19); anything found that would change it is written down for a follow-up effort, not fixed here.
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A violation this removes deletes its line from the dependency or naming baseline in the same commit.
- The rules and contexts whose `paths:` or prose describe what this moves are rewritten in the same commit (spec, *Constraints*).

### 30 · refactor(desktop): record pages render the sections other features contribute

**Constraints.**

- Behaviour does not change (requirement 19); anything found that would change it is written down for a follow-up effort, not fixed here.
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A violation this removes deletes its line from the dependency or naming baseline in the same commit.
- The rules and contexts whose `paths:` or prose describe what this moves are rewritten in the same commit (spec, *Constraints*).

### 31 · refactor(desktop): settings renders the sections features contribute

**Constraints.**

- Behaviour does not change (requirement 19); anything found that would change it is written down for a follow-up effort, not fixed here.
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A violation this removes deletes its line from the dependency or naming baseline in the same commit.
- The rules and contexts whose `paths:` or prose describe what this moves are rewritten in the same commit (spec, *Constraints*).

### 32 · refactor(desktop): the shell holds only the shell

**Constraints.**

- Behaviour does not change (requirement 19); anything found that would change it is written down for a follow-up effort, not fixed here.
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A violation this removes deletes its line from the dependency or naming baseline in the same commit.
- The rules and contexts whose `paths:` or prose describe what this moves are rewritten in the same commit (spec, *Constraints*).

### 33 · refactor(desktop): startup is a feature of its own

**Constraints.**

- Behaviour does not change (requirement 19); anything found that would change it is written down for a follow-up effort, not fixed here.
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A violation this removes deletes its line from the dependency or naming baseline in the same commit.
- The rules and contexts whose `paths:` or prose describe what this moves are rewritten in the same commit (spec, *Constraints*).

### 34 · refactor(desktop): the four fat routes delegate

**Constraints.**

- Behaviour does not change (requirement 19); anything found that would change it is written down for a follow-up effort, not fixed here.
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A violation this removes deletes its line from the dependency or naming baseline in the same commit.
- The rules and contexts whose `paths:` or prose describe what this moves are rewritten in the same commit (spec, *Constraints*).

### 35 · refactor(desktop): the record features carry their own strings

**Constraints.**

- Behaviour does not change (requirement 19); anything found that would change it is written down for a follow-up effort, not fixed here.
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A violation this removes deletes its line from the dependency or naming baseline in the same commit.
- A locale piece imports nothing but types; the generator transpiles it.
- The rules and contexts whose `paths:` or prose describe what this moves are rewritten in the same commit (spec, *Constraints*).

### 36 · refactor(desktop): every other feature and capability carries its own strings

**Constraints.**

- Behaviour does not change (requirement 19); anything found that would change it is written down for a follow-up effort, not fixed here.
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A violation this removes deletes its line from the dependency or naming baseline in the same commit.
- The rules and contexts whose `paths:` or prose describe what this moves are rewritten in the same commit (spec, *Constraints*).

### 37 · refactor(desktop): the organization groups its sub-concepts

**Constraints.**

- Behaviour does not change (requirement 19); anything found that would change it is written down for a follow-up effort, not fixed here.
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A violation this removes deletes its line from the dependency or naming baseline in the same commit.
- The rules and contexts whose `paths:` or prose describe what this moves are rewritten in the same commit (spec, *Constraints*).

### 38 · refactor(desktop): settings holds only settings

**Constraints.**

- Behaviour does not change (requirement 19); anything found that would change it is written down for a follow-up effort, not fixed here.
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A violation this removes deletes its line from the dependency or naming baseline in the same commit.
- The rules and contexts whose `paths:` or prose describe what this moves are rewritten in the same commit (spec, *Constraints*).

### 39 · refactor(desktop): the contract groups its sub-concepts

**Constraints.**

- Behaviour does not change (requirement 19); anything found that would change it is written down for a follow-up effort, not fixed here.
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A violation this removes deletes its line from the dependency or naming baseline in the same commit.
- The rules and contexts whose `paths:` or prose describe what this moves are rewritten in the same commit (spec, *Constraints*).

### 40 · refactor(desktop): the remaining oversized files are split

**Constraints.**

- Behaviour does not change (requirement 19); anything found that would change it is written down for a follow-up effort, not fixed here.
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A violation this removes deletes its line from the dependency or naming baseline in the same commit.
- The rules and contexts whose `paths:` or prose describe what this moves are rewritten in the same commit (spec, *Constraints*).

### 41 · refactor(desktop): every feature and capability has one shape and an entry

**Constraints.**

- Behaviour does not change (requirement 19); anything found that would change it is written down for a follow-up effort, not fixed here.
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A violation this removes deletes its line from the dependency or naming baseline in the same commit.
- The rules and contexts whose `paths:` or prose describe what this moves are rewritten in the same commit (spec, *Constraints*).

### 42 · test(desktop): each runner has one shared harness

**Constraints.**

- Behaviour does not change (requirement 19); anything found that would change it is written down for a follow-up effort, not fixed here.
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A violation this removes deletes its line from the dependency or naming baseline in the same commit.
- The rules and contexts whose `paths:` or prose describe what this moves are rewritten in the same commit (spec, *Constraints*).

### 43 · refactor(tauri): the clock is a port

**Constraints.**

- Behaviour does not change (requirement 19); anything found that would change it is written down for a follow-up effort, not fixed here.
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A violation this removes deletes its line from the dependency or naming baseline in the same commit.
- The rules and contexts whose `paths:` or prose describe what this moves are rewritten in the same commit (spec, *Constraints*).

### 44 · refactor(tauri): the credential store is a port

**Constraints.**

- Behaviour does not change (requirement 19); anything found that would change it is written down for a follow-up effort, not fixed here.
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A violation this removes deletes its line from the dependency or naming baseline in the same commit.
- [[rules/credentials]] governs this move; the module stays private to the crate.
- The rules and contexts whose `paths:` or prose describe what this moves are rewritten in the same commit (spec, *Constraints*).

### 45 · refactor(tauri): Turso is a module of its own

**Constraints.**

- Behaviour does not change (requirement 19); anything found that would change it is written down for a follow-up effort, not fixed here.
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A violation this removes deletes its line from the dependency or naming baseline in the same commit.
- The rules and contexts whose `paths:` or prose describe what this moves are rewritten in the same commit (spec, *Constraints*).

### 46 · refactor(tauri): the machine record leaves sync, and the cycle breaks

**Constraints.**

- Behaviour does not change (requirement 19); anything found that would change it is written down for a follow-up effort, not fixed here.
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A violation this removes deletes its line from the dependency or naming baseline in the same commit.
- The machine record's file format and serde names do not change (spec, *Constraints*).
- The rules and contexts whose `paths:` or prose describe what this moves are rewritten in the same commit (spec, *Constraints*).

### 47 · refactor(tauri): the shell has one error type and one scratch helper

**Constraints.**

- Behaviour does not change (requirement 19); anything found that would change it is written down for a follow-up effort, not fixed here.
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A violation this removes deletes its line from the dependency or naming baseline in the same commit.
- The rules and contexts whose `paths:` or prose describe what this moves are rewritten in the same commit (spec, *Constraints*).

### 48 · refactor(tauri): the upgrade paths for older installs are one module

**Constraints.**

- Behaviour does not change (requirement 19); anything found that would change it is written down for a follow-up effort, not fixed here.
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A violation this removes deletes its line from the dependency or naming baseline in the same commit.
- The rules and contexts whose `paths:` or prose describe what this moves are rewritten in the same commit (spec, *Constraints*).

### 49 · refactor(tauri): organization commands act through one helper

**Constraints.**

- Behaviour does not change (requirement 19); anything found that would change it is written down for a follow-up effort, not fixed here.
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A violation this removes deletes its line from the dependency or naming baseline in the same commit.
- The rules and contexts whose `paths:` or prose describe what this moves are rewritten in the same commit (spec, *Constraints*).

### 50 · refactor(tauri): the organization store is partitioned by sub-concept

**Constraints.**

- Behaviour does not change (requirement 19); anything found that would change it is written down for a follow-up effort, not fixed here.
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A violation this removes deletes its line from the dependency or naming baseline in the same commit.
- The public methods keep their names and signatures in this ticket.
- The rules and contexts whose `paths:` or prose describe what this moves are rewritten in the same commit (spec, *Constraints*).

### 51 · refactor(tauri): organization commands live with their sub-concept

**Constraints.**

- Behaviour does not change (requirement 19); anything found that would change it is written down for a follow-up effort, not fixed here.
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A violation this removes deletes its line from the dependency or naming baseline in the same commit.
- The rules and contexts whose `paths:` or prose describe what this moves are rewritten in the same commit (spec, *Constraints*).

### 52 · refactor(tauri): the remaining oversized Rust files are split

**Constraints.**

- Behaviour does not change (requirement 19); anything found that would change it is written down for a follow-up effort, not fixed here.
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A violation this removes deletes its line from the dependency or naming baseline in the same commit.
- The rules and contexts whose `paths:` or prose describe what this moves are rewritten in the same commit (spec, *Constraints*).

### 53 · refactor(tauri): the plugin machinery lands with diagnostics, window and settings

**Constraints.**

- Behaviour does not change (requirement 19); anything found that would change it is written down for a follow-up effort, not fixed here.
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A violation this removes deletes its line from the dependency or naming baseline in the same commit.
- Evidence: [[efforts/840-a-feature-plugs-in-and-lives-in-one-place/evidence/research/how-a-tauri-feature-becomes-a-plugin]].
- The rules and contexts whose `paths:` or prose describe what this moves are rewritten in the same commit (spec, *Constraints*).

### 54 · refactor(tauri): database, print, update, transfer and startup become plugins

**Constraints.**

- Behaviour does not change (requirement 19); anything found that would change it is written down for a follow-up effort, not fixed here.
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A violation this removes deletes its line from the dependency or naming baseline in the same commit.
- The rules and contexts whose `paths:` or prose describe what this moves are rewritten in the same commit (spec, *Constraints*).

### 55 · refactor(tauri): sync becomes a plugin

**Constraints.**

- Behaviour does not change (requirement 19); anything found that would change it is written down for a follow-up effort, not fixed here.
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A violation this removes deletes its line from the dependency or naming baseline in the same commit.
- The rules and contexts whose `paths:` or prose describe what this moves are rewritten in the same commit (spec, *Constraints*).

### 56 · refactor(tauri): the organization becomes a plugin

**Constraints.**

- Behaviour does not change (requirement 19); anything found that would change it is written down for a follow-up effort, not fixed here.
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A violation this removes deletes its line from the dependency or naming baseline in the same commit.
- The rules and contexts whose `paths:` or prose describe what this moves are rewritten in the same commit (spec, *Constraints*).

### 57 · refactor(tauri): lib.rs composes plugins and nothing else

**Constraints.**

- Behaviour does not change (requirement 19); anything found that would change it is written down for a follow-up effort, not fixed here.
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A violation this removes deletes its line from the dependency or naming baseline in the same commit.
- The rules and contexts whose `paths:` or prose describe what this moves are rewritten in the same commit (spec, *Constraints*).

### 58 · docs(aep): the tree and its description agree

**Constraints.**

- Behaviour does not change (requirement 19); anything found that would change it is written down for a follow-up effort, not fixed here.
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A violation this removes deletes its line from the dependency or naming baseline in the same commit.

### 59 · docs(aep): the feature context says how features are handled

**Constraints.**

- Behaviour does not change (requirement 19); anything found that would change it is written down for a follow-up effort, not fixed here.
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A violation this removes deletes its line from the dependency or naming baseline in the same commit.

### 60 · build(tauri): the crate builds on Windows against the webview it links

**Constraints.**

- Behaviour does not change (requirement 19); the print module's source is untouched.
- One commit, and it passes the integration gate alone ([[rules/version-control]]).

### 61 · refactor(desktop): a capability's shared components are reached through its ui entry

**Constraints.**

- Behaviour does not change (requirement 19).
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A violation this removes deletes its line from the dependency baseline in the same commit.

### 62 · refactor(desktop): a feature's reverse needs are contributions, and the record cycles break

**Constraints.**

- Behaviour does not change (requirement 19).
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A violation this removes deletes its line from the dependency baseline in the same commit.

### 63 · refactor(desktop): adding a record kind touches only what the spec allows

**Constraints.**

- Behaviour does not change (requirement 19).
- One commit, and it passes the integration gate alone ([[rules/version-control]]).

### 64 · refactor(tauri): the upgrade steps are named for what they do

**Constraints.**

- Behaviour does not change (requirement 19).
- One commit, and it passes the integration gate alone ([[rules/version-control]]).

### 65 · docs(aep): the rules say what the code does

**Constraints.**

- No code behaviour changes; a comment is the only source edit.
- One commit ([[rules/version-control]]).

### 66 · fix(tauri): the application's window plugin is not replaced by Tauri's own

**Constraints.**

- Behaviour does not change (requirement 19).
- One commit, and it passes the integration gate alone ([[rules/version-control]]).

### 67 · fix(desktop): the settings reads and the palette start where they did

**Constraints.**

- Behaviour does not change (requirement 19).
- One commit, and it passes the integration gate alone ([[rules/version-control]]).

### 68 · refactor(desktop): type imports go through entries, and the refusal list lives in the composition root

**Constraints.**

- Behaviour does not change (requirement 19).
- One commit, and it passes the integration gate alone ([[rules/version-control]]).

### 69 · refactor(desktop): names and comments say what the code is

**Constraints.**

- Behaviour does not change (requirement 19).
- One commit, and it passes the integration gate alone ([[rules/version-control]]).

### 70 · fix(desktop): what review round two found is fixed

**Constraints.**

- Behaviour does not change (requirement 19).
- One commit, and it passes the integration gate alone ([[rules/version-control]]).

### 71 · fix(tauri): the window shows, and its controls answer

**Constraints.**

- Behaviour does not change (requirement 19).
- One commit, and it passes the integration gate alone ([[rules/version-control]]).

### 72 · fix(desktop): the ending-soon field can be emptied

**Constraints.**

- One commit, and it passes the integration gate alone ([[rules/version-control]]).

### 73 · fix(design): a refused delete closes as it was

**Constraints.**

- One commit, and it passes the integration gate alone ([[rules/version-control]]).

### 74 · feat(desktop): a complex whose units no contract holds is deleted with its units

**Constraints.**

- No workspace migration, and no table or column changes shape (criterion 19).
- One commit, and it passes the integration gate alone ([[rules/version-control]]).
- A changeset (`'@rentable/desktop': minor`) rides in the same commit, in the user's words.

### 75 · fix(desktop): a complex is deleted once, and asked about on what it has now

**Constraints.**

- One commit, and it passes the integration gate alone ([[rules/version-control]]).

### 76 · fix(desktop): a complex's form keeps what was typed, and needs a name

**Constraints.**

- One commit, and it passes the integration gate alone ([[rules/version-control]]).

### 77 · fix(desktop): create asks for + where a unit is still in the entry

**Constraints.**

- One commit, and it passes the integration gate alone ([[rules/version-control]]).
