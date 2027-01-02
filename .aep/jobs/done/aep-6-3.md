# The documents stand as if the project had begun with AEP 6.3

## goal

What the app does, what is still to come and what was learned each stand in one place, in the form of AEP 6.3, and the
documents of version 5 are gone. The app itself doesn't change.

- serves: none; it puts the project's own documents in order

## limits

- Nothing outside `.aep/` changes, unless the person says so. Source comments that name an old effort are read with `.aep/notes/old-efforts.md`.
- The repository is public: nothing private goes in.
- Nothing is posted on, closed or labelled at an issue or pull request of others.
- `finish.md` is a draft until the person agreed to it. The stage, the users and the goals wait for them.
- The merge waits for the person's yes.

## proof

`node <AEP>/lib/finish.mjs .` reads the pages, each feature names a test that exists and passes, the project's own
check passes, and a fresh agent finds nothing in the old documents that has no place.

## decisions

- 2027-01-01: built on the branch of pull request 883, so that one merge carries both (the project's chat).
- 2027-01-01: each old effort goes, and one note says how to read it in Git, since comments in the code name efforts by number.
- 2027-01-01: the iterations are the releases that went out; no other acceptance is written down.

- 2027-01-01: the notes say what the code does where the two disagreed: a contract's tenant and interval can be changed
  by an edit. Whether they should be is a line under `next`.
- 2027-01-01: `rules/credentials.md` said that a machine's link is only for an account no machine is signed in on. The code
  makes one either way, and tests in `organization/invitation/mod.rs` hold that; the rule says so now. Nothing that is allowed changed.
- 2027-01-01: a fresh agent held the old documents against the new ones: three facts had no home, a few sentences said too
  much or stood in the wrong place. All put right; some old specs it did not read, which the readers of the job had.
- 2027-01-01: the bot's ten open pull requests are one line that may come in; none was overtaken by main, and nothing was posted.

## done

- 67 feature pages, each with a test that shows it; 28 iterations; a draft of `finish.md`.
- Eleven new notes, the old ones and the rules set right, and everything of version 5 taken out.

## next

- Nothing here: it went in as #884 on 2027-01-01. `finish.md` says itself that it is a draft until the person agreed to it.

## where each old document went

`git show fff5021f:.aep/<file>` still shows each. "Additions" are what this job added to the notes and rules; `D/` is
`.aep/notes/desktop/`; "never built" is `finish.md`.

- `contexts/` and `references/`: `notes/` had them already; only the links differed
- `product.md`: `rules.md`, principles and what it will not be; what it is stands in `project.md`
- `settings.md`: its check, setup, base and long check were in `project.md` and `rules.md` already
- `protocol-5.md`, `index.md`, `from-5.json`, `agents/`, `skills/`, `templates/`, `scripts/`: version 5 itself, nowhere

`.aep/efforts/819-an-organization-hosts-its-own-workspaces/`
- `spec.md`: the designs turned down (escrow, rotating at every removal, a version on signed rows) are now in `notes/desktop/vault.md`. The rest is in `notes/desktop/organization.md`, `rules/credentials.md` and the code, or was replaced by 826, 828, 838, 846 and 851.
- `notes/plan.md`: nothing: the plan of work that is built; its choices stand in the module comments of `organization/`.
- `notes/tickets.md` (constraints and notes read; the proofs skimmed): the measured cost of the password derivation is now in `notes/desktop/vault.md`. Nothing else: the rest is in code comments and tests.
- `evidence/threat-model-of-the-vault.md`: the attackers, the accepted limits and what would break the design are now in `notes/desktop/vault.md`. Its part on invitations is replaced by the link and its code (`rules/credentials.md`).
- `evidence/prototypes/one-real-consent.md`: nothing: the consent, the scopes, the missing expiry and how the slug is found are in the comments of `turso/consent.rs`, `turso/discovery/mod.rs` and `turso/platform/mod.rs`.
- `evidence/research/what-turso-lets-a-desktop-client-do-alone.md`: the closed ways (outside identity provider, roles per table, probing the consent) and the group transfer are now in `notes/turso-account.md`. The rest is in `notes/turso.md`.
`.aep/efforts/824-the-way-in-and-the-workspace-control-are-redesigned/`
- `spec.md`: why usernames have no index is now in `notes/desktop/vault.md`. The rest was replaced by 826, 828, 843, 846 and 851, or is in `rules/interface.md`.
- `notes/plan.md`: nothing: built, and the screens were redrawn since.
- `notes/tickets.md` (constraints and notes read; the proofs skimmed): one trap with disabled menu entries, see *additions*. Nothing else: the cache trap is in `startup/ports.ts`, the form trap in `form/form.ts`.
`.aep/efforts/826-the-organization-and-the-way-in-are-rethought/`
- `spec.md`: the possible way out of the unsigned session epoch is now in `notes/desktop/vault.md`. The rest is in `notes/desktop/organization.md` and `notes/desktop/remote-sync.md`.
- `notes/plan.md`: nothing: built, its later changes are in `notes/desktop/organization.md`.
- `notes/tickets.md` (read in part, the rest skimmed): nothing: the group's name, the remembered key and the refusals are in code comments and tests.
- `evidence/prototypes/the-settings-area-on-screen.md`: why the settings area has its tabs above, see *additions*. Nothing else: its rows became cards.
- `evidence/research/what-a-turso-member-can-do-through-the-consent.md`: what a group token can never do, roles and the untried questions are now in `notes/turso-account.md`.
- `evidence/research/what-an-organization-with-members-costs-on-turso.md`: plans, the free limits, the one-day restore and the terms are now in `notes/turso-account.md`.
`.aep/efforts/828-the-link-needs-a-code-and-the-settings-area-guides/`
- `spec.md`: links, codes, making an account before its link, deletion, handover: in `notes/desktop/organization.md`, `rules/credentials.md`, `rules/interface.md` and the head comments of `organization/invitation/`, `ownership/`, `session/forget.rs`. Turned-down ways: the new note.
- `notes/plan.md`: nothing: what was built is described at the code; the rest was order of work.
- `notes/tickets.md`: nothing but one trap for development, see additions (`notes/tauri.md`).
- `evidence/research/converge-round-one.md`: nothing: its findings were repaired or are accepted limits in `organization.md`, *Boundaries*.
- `evidence/research/converge-round-two.md`: a missing column is answered with its own name as text; had no home, see additions (`persistence.md`).
- `evidence/research/how-products-present-roles-and-permissions.md`: nothing: what was taken from it is in `rules/interface.md`.
- `evidence/research/what-a-consent-alone-can-recover.md`: nothing: scopes and group limits are in `turso/consent.rs`, `turso/discovery/mod.rs`, `setup/group.rs` and `notes/turso.md`.
- `evidence/research/what-a-link-exposes-and-what-a-code-can-bound.md`: what leaked, what a code can bound, the ways turned down: now `notes/desktop/links-and-codes.md`.
`.aep/efforts/838-permissions-are-a-role-and-an-override/`
- `spec.md`: roles, override, chain, format, copies: in `notes/desktop/organization.md`, `rules/migrations.md`, `rules/interface.md`, `authority/mod.rs`. What an override does when its role changes had no home, see additions.
- `notes/plan.md`: nothing: the chain and the order of a change are at `authority/mod.rs`, `role/apply.rs`, `lease/apply.rs`.
- `notes/tickets.md`: nothing: the live measurement of altering tables is in `database/test/workspace.rs` and `store/format.rs`; the uncovered-row rule in `role/apply.rs`.
- `evidence/research/how-permissions-are-presented.md`: nothing: the reasons for the switch list are retold in `rules/interface.md`.
- `evidence/research/how-updates-migrate-and-fall-back.md`: nothing: what follows from it is in `rules/migrations.md` and `notes/repository.md`.
- `.aep/efforts/773-the-design-system-becomes-a-package/spec.md`: what the package may hold, and that it ships source: in rules/frontend, rules/module-layout, `packages/design/tsconfig.json` and `svelte.config.js` comments. Out of scope: see never built
- `.aep/efforts/773-the-design-system-becomes-a-package/notes/plan.md`: no build, `#lib/` and not `$lib`, `paths` without `baseUrl`, the string contract as context: in the comments of `packages/design/{tsconfig.json,svelte.config.js}`, notes/shadcn-svelte, rules/frontend. Two small facts have no home: see additions 1
- `.aep/efforts/773-the-design-system-becomes-a-package/notes/tickets.md`: nothing: what was built, all in the code and rules/testing
- `.aep/efforts/773-the-design-system-becomes-a-package/evidence/prototypes/a-source-exported-package-without-lib.md`: aliases, the extension on every specifier, the CLI's output: in notes/shadcn-svelte and rules/frontend. The wildcard export map: additions 1
- `.aep/efforts/773-the-design-system-becomes-a-package/evidence/research/packaging-a-svelte-design-system.md`: nothing: the choice it led to stands in `packages/design/svelte.config.js`; `svelte-package` becomes right only if the package is ever published, which is out
- `.aep/efforts/773-the-design-system-becomes-a-package/evidence/research/the-arabic-pass-over-the-thirteen-routes.md`: nothing: screens as they stood then; the lasting rules (isolates, Western digits) are in rules/frontend, *i18n*
- `.aep/efforts/773-the-design-system-becomes-a-package/evidence/research/what-a-package-may-use-for-its-own-imports.md`: nothing more: subpath imports over self-reference is in notes/shadcn-svelte
- `.aep/efforts/832-the-interface-speaks-one-language-and-guides/spec.md`: all in rules/interface, rules/frontend, rules/api-layer (*Errors*). Out of scope: see never built
- `.aep/efforts/832-the-interface-speaks-one-language-and-guides/notes/plan.md`: refusals as codes: rules/api-layer. The reasons against `light-dark()` and `setTheme` stand nowhere but here (`appearance.ts` only points at it): additions 2
- `.aep/efforts/832-the-interface-speaks-one-language-and-guides/notes/tickets.md`: nothing: what was built
- `.aep/efforts/832-the-interface-speaks-one-language-and-guides/evidence/prototypes/list-motion.md`: view transition over `animate:flip`, and the fallback: rules/frontend, *Motion*, and `apps/desktop/src/lib/list/motion.ts`
- `.aep/efforts/832-the-interface-speaks-one-language-and-guides/evidence/prototypes/the-create-key.md`: the WebView2 finding is in `apps/desktop/src/lib/create/key.ts`; that macOS and Linux were never tried is not: additions 3
- `.aep/efforts/832-the-interface-speaks-one-language-and-guides/evidence/prototypes/the-light-appearance.md`: nothing: the chosen values are in `packages/design/src/lib/tokens.css`
- `.aep/efforts/832-the-interface-speaks-one-language-and-guides/evidence/prototypes/the-typeface-pair.md`: Readex Pro for both languages and its missing tabular digits: rules/frontend and `packages/design/src/lib/font/README.md`
- `.aep/efforts/832-the-interface-speaks-one-language-and-guides/evidence/research/diff-resolution.md`: nothing: the rows it settled are in the code
- `.aep/efforts/832-the-interface-speaks-one-language-and-guides/evidence/research/how-the-app-does-each-act-today.md`: nothing: a picture of the app before the change
- `.aep/efforts/832-the-interface-speaks-one-language-and-guides/evidence/research/what-the-best-designed-apps-do.md`: what was taken is in rules/interface; what was not: see never built
- `.aep/efforts/843-the-way-in-and-the-workspace-control-read-as-apple-would/spec.md`: the way in and the workspace control: rules/interface. Out of scope: see never built
- `.aep/efforts/843-the-way-in-and-the-workspace-control-read-as-apple-would/notes/plan.md`: two surfaces instead of one restyled: rules/interface, *Application surfaces*; one transition for step and route: rules/frontend, *Motion*
- `.aep/efforts/843-the-way-in-and-the-workspace-control-read-as-apple-would/notes/tickets.md`: nothing: what was built
- `.aep/efforts/843-the-way-in-and-the-workspace-control-read-as-apple-would/evidence/prototypes/the-look-of-the-way-in.md`: nothing more: the chosen look is in rules/interface and `packages/design/src/lib/block/way-in-surface.svelte`
- `.aep/efforts/843-the-way-in-and-the-workspace-control-read-as-apple-would/evidence/research/what-apple-does-for-the-way-in-and-the-workspace-control.md`: where Apple and Microsoft disagree, what Apple does not say, and how to read its pages: NEW notes/desktop/platform-guidance.md
- `.aep/efforts/846-the-settings-and-the-record-cards-are-rethought/spec.md`: settings as one column of cards, tiles, sign-out of one machine, moving a closed workspace's file: rules/interface, notes/desktop/organization, notes/desktop/components. One accepted limit has no home: additions 4
- `.aep/efforts/846-the-settings-and-the-record-cards-are-rethought/notes/plan.md`: why a table of its own for a machine's sign-out: comment in `tauri/src/organization/store/session.rs`. Why a closed workspace is reached over Turso and not through a second copy: additions 4
- `.aep/efforts/846-the-settings-and-the-record-cards-are-rethought/notes/tickets.md`: nothing in the built ones. Ticket 20 was dropped with checks never made: see never built
- `.aep/efforts/846-the-settings-and-the-record-cards-are-rethought/evidence/prototypes/the-cards-on-real-data.md`: fixed leading so Arabic keeps the height, and units staying rows: rules/interface and `design/cell/fact.svelte`. The heights in it are replaced by later tiles
- `.aep/efforts/846-the-settings-and-the-record-cards-are-rethought/evidence/research/how-apple-and-google-present-account-security-and-membership.md`: nothing more: what was taken is in rules/interface; the way to read Apple's pages is in notes/desktop/platform-guidance.md
- `.aep/efforts/846-the-settings-and-the-record-cards-are-rethought/evidence/research/how-production-apps-organize-a-settings-section.md`: when to fold, status and ending acts always in view: rules/interface, *settings section* (line 349 on)
- `.aep/efforts/846-the-settings-and-the-record-cards-are-rethought/evidence/research/settings-account-as-cards.md`: nothing: a proposal, replaced by what was built
- `.aep/efforts/846-the-settings-and-the-record-cards-are-rethought/evidence/research/settings-general-as-cards.md`: nothing: a proposal, replaced by what was built
- `.aep/efforts/846-the-settings-and-the-record-cards-are-rethought/evidence/research/settings-organization-as-cards.md`: nothing: a proposal, replaced by what was built
- `.aep/efforts/846-the-settings-and-the-record-cards-are-rethought/evidence/research/settings-workspaces-as-cards.md`: nothing: a proposal, replaced by what was built
- `.aep/efforts/846-the-settings-and-the-record-cards-are-rethought/evidence/research/what-each-kind-of-component-is-for.md`: its result is notes/desktop/components.md, which cites it by number: additions 5
- `.aep/efforts/846-the-settings-and-the-record-cards-are-rethought/evidence/prototypes/settings-as-cards/*.png` (40): nothing: pictures of prototypes, not opened; the app looks different since
- `.aep/efforts/846-the-settings-and-the-record-cards-are-rethought/evidence/prototypes/the-cards-on-real-data/*.png` (25): nothing: pictures of prototypes, not opened; the app looks different since
840-a-feature-plugs-in-and-lives-in-one-place
- spec.md: how features, entries, slots and plugins fit is in D/feature.md and rules/module-layout.md, held by the layer and guard tests; deleting a complex with its units is in rules/interface.md and the feature page delete-property.
- notes/plan.md: the ways that lost (self-registration, glob discovery, split stores, split schema) had no home: addition 1. The rest is built.
- notes/tickets.md: nothing: all done; the window-command deadlock is in `guard/acl.rs`, the launch link in `organization/invitation/arrival.rs`.
- evidence/survey.md: nothing: describes the tree before the move.
- evidence/research/how-a-tauri-feature-becomes-a-plugin.md: in D/feature.md, `guard/acl.rs` and `build.rs`; the two naming limits are in addition 2.
- evidence/research/how-features-plug-into-a-shell.md: its result is in addition 1; the survey of other products is not needed.
851-the-way-out-the-password-fields-and-the-organizations-name
- spec.md: several organizations on a machine is in D/remote-sync.md; lock, signed name, links and the accepted risks are in D/organization.md and rules/credentials.md; the accepted cost of going back a release is now in D/versions.md.
- notes/plan.md: why the signed name has its own table is now in D/versions.md; the rest is in `machine/record.rs` and D/organization.md.
- notes/tickets.md: nothing: all done, each with its test.
854-bugs-and-edge-cases-across-the-app
- spec.md: refunds are in D/contract.md, the 30-second limit in D/remote-sync.md, leaving empties undo in rules/interface.md; the rest is held by tests.
- notes/plan.md: why a refund is a direction and not a negative amount or a table had only half a home: addition 3.
- notes/tickets.md: nothing: all done; the key event without a key is in `packages/design/src/lib/shortcut.ts`, `resetForm` in `form/form.ts`.
- evidence/research/a-stalled-sync-holds-connect.md: in D/remote-sync.md, `database/held.rs` and `database/bound.rs`, the measurement included.
- evidence/research/app-wide-bug-hunt.md: nothing: its findings are repaired; the UTC day is in D/contract.md; what collected counts is in `dashboard/router.ts`.
- evidence/research/money-back-to-the-tenant.md: nothing more: what was chosen is in D/contract.md; expenses is under never built.
857-updating-never-locks-a-member-out
- spec.md: floors, additions, upgrades, read-only, the held screen and retired copies are in D/persistence.md, D/organization.md and rules/migrations.md.
- notes/plan.md: the ways that lost are now in D/versions.md; installing at quit is in `update/release.rs`.
- notes/tickets.md: nothing more: the measured loss is in `database/unsendable.rs`, and in D/sync-conflicts.md.
- evidence/prototypes/an-older-replica-pushes-after-an-added-column.md: now in D/sync-conflicts.md.
- evidence/prototypes/what-a-duplicate-value-does-to-sync.md: the consequence was in D/persistence.md and `0007`; the mechanism is now in D/sync-conflicts.md.
- evidence/research/how-synced-apps-keep-every-machine-on-a-version-that-can-read.md: its conclusions are in D/versions.md and rules/migrations.md.
- evidence/research/how-synced-apps-treat-a-conflict-with-the-source-of-truth.md: why the remote can't judge is now in D/sync-conflicts.md.
- `767-the-control-plane-says-when-its-token-expires/spec.md`: nothing: the control plane and its token are retired
- `810-the-contract-record-reads-as-one-in-arabic/spec.md`: nothing: the phone goes through `Cell.Phone` and the count through the locale formatter, in the code
- `811-the-gates-and-the-contract-follow-the-code-into-the-package/spec.md`: test split and providers are in `notes/vitest.md` and `rules/testing.md`; parts that only fail once opened: additions
- `812-the-desktop-declares-what-it-uses/spec.md`: three packages without an import that must stay: additions; the rest is done
- `861-the-app-never-shows-something-false/evidence/staging/needs-you.md`: nothing: every check was accepted; how to stage is in `notes/stage.md`
- `861-the-app-never-shows-something-false/notes/plan.md`: why renewals are recognised at every pass is in `contract/reconcile.ts` and `notes/desktop/contract.md`; the accepted wrong guess: additions
- `861-the-app-never-shows-something-false/notes/tickets.md`: nothing: pairing copies and the staging traps are in `notes/desktop/contract.md` and `notes/stage.md`
- `861-the-app-never-shows-something-false/spec.md`: renewal link, failed reads, asking before discarding and toasts are in `notes/desktop/contract.md`, `rules/interface.md`, `rules/frontend.md` and tests; what it left out: never built
- `871-aep-5-8-fresh/spec.md`: nothing: an AEP update, over
- `872-book-and-long-specs/spec.md`: nothing: where the design book lies is in `rules/interface.md`
- `873-aep-5-8-3/spec.md`: nothing: an AEP update, over
- `874-aep-5-8-4/spec.md`: nothing: an AEP update, over
- `875-aep-5-9-0/spec.md`: nothing: the 20 s limit is explained in `apps/desktop/vitest.config.js`, the long Rust check in `rules.md`
- `876-aep-5-10-1/spec.md`: nothing: an AEP update, over
- `877-aep-5-10-2/spec.md`: nothing: an AEP update, over
- `878-aep-5-12-0/spec.md`: nothing: an AEP update, over
- `879-aep-5-14-0/spec.md`: nothing: an AEP update, over
- `880-the-lint-uses-the-machine/spec.md`: nothing: threads and why no cache are in `notes/eslint.md`
- `881-the-rust-tests-run-for-rust/spec.md`: nothing: when CI skips the Rust tests is in `notes/github.md`, `turbo.json` and `rust-affected.mjs`
- `882-aep-6-2-0/spec.md`: nothing: an AEP update, over
- `a-workspace-follows-its-user/evidence/prototypes/turso-sync-against-a-live-database.md`: timings: `.aep/notes/desktop/sync-engine.md`; loss per column and token facts are in `rules/data.md` and `notes/turso.md`
- `a-workspace-follows-its-user/evidence/research/libsql-embedded-replica-guarantees.md`: nothing: token scope is in `notes/turso.md`, billing by rows scanned in `rules/data.md`; plan limits of 2026-08-13 go stale, read them at Turso
- `a-workspace-follows-its-user/evidence/research/turso-sync-in-the-rust-layer.md`: engine traps and rejected clients: `.aep/notes/desktop/sync-engine.md`; locking, crypto provider and sidecars are in the code
- `a-workspace-follows-its-user/evidence/research/turso-transaction-and-batch-semantics.md`: nothing: the batch trap is in `database/proxy.rs`
- `a-workspace-follows-its-user/notes/plan.md`: nothing: planning of the control plane and the move, over
- `a-workspace-follows-its-user/notes/questions.md`: nothing: living answers are in the rules, the rest was reversed (Google sign-in, control plane, two modes)
- `a-workspace-follows-its-user/spec.md`: living decisions are in `rules/data.md`, `rules/credentials.md`, `notes/desktop/persistence.md` and `remote-sync.md`; the open question of a full way out: never built
- `permissions-cross-the-boundary-and-the-workspace-page-reads-as-one/spec.md`: nothing: the 53-flag limit and the arithmetic rule are in `packages/workspace-permission/index.ts`; roles and grants replaced the rest (`notes/desktop/organization.md`)
- `settings-and-the-workspace-finish-what-they-offer/evidence/prototypes/the-updates-section-needs-one-home.md`: nothing: replaced by the update card, `update/component/update-action.svelte` says why
- `settings-and-the-workspace-finish-what-they-offer/spec.md`: settings were rebuilt as cards later; what it left out: never built
- `the-control-plane-declares-what-it-accepts/evidence/prototypes/fastify-under-tsx-and-node-test.md`: nothing: retired with the server
- `the-control-plane-declares-what-it-accepts/spec.md`: nothing: retired with the server
- `the-control-plane-keeps-its-records-on-turso/spec.md`: nothing: retired; that its two databases are never deleted is in `notes/turso.md`
- `the-shell-says-whose-workspace-this-is/spec.md`: nothing: the account menu and settings were rebuilt later; `rules/interface.md` holds what stands
835-the-rent-is-receipted-scheduled-and-chased
- spec.md: meanings are in notes/desktop/contract.md and organization.md, the print pattern in rules/interface.md *Print*; what it left out is below.
- notes/plan.md: nothing: the approaches weighed are in `print/mod.rs`, `print/sheet.svelte.ts` and rules/interface.md.
- notes/tickets.md: nothing: built; the unused `organization_mark` table of an early build is explained in `organization/store/mark.rs`.
- evidence/research/printing-a-page-from-the-webview.md: platform limits, now notes/desktop/printing.md (new).
a-contract-keeps-its-units-through-a-transfer
- spec.md: nothing: a repaired fault, held by the transfer tests.
a-record-card-carries-its-actions-twice
- spec.md: nothing: rules/interface.md *Record card actions*; the unit page it left without acts has them now.
answers-menus-and-scrollbars
- spec.md: nothing: built, and in rules/interface.md.
capabilities-only-one-surface-got
- spec.md: tone in rules/interface.md *Tone*, selection in *Bulk selection*, signed-out calls in rules/api-layer.md. The index figures stand whole in migration 0004 and in `schema.ts`.
- evidence/prototypes/the-shell-before-the-application-is-ready.md: nothing: the choice is in `startup/screen.ts`.
- evidence/prototypes/what-the-loading-screen-should-be.md: nothing: in `startup/component/loading.svelte` and `startup/stage.ts`.
- evidence/prototypes/where-the-failure-screens-are-wrong.md: nothing: repaired; rules/interface.md *Tone* and *Error*.
- evidence/research/what-a-rank-filtered-list-costs.md: the figures, now notes/desktop/read-cost.md (new); the how is in `contract/directory/router.ts`.
contract-work-queue-and-directory
- spec.md: nothing: the queue was replaced by the landing screen's sections; units are on the contract card now.
- evidence/prototypes/contract-queue-group-header.md: nothing: that queue is gone.
counts-cards-and-confirmations
- spec.md: nothing: rules/interface.md *Delete and confirm* and the count cell.
- evidence/prototypes/directory-row-card-treatment.md: nothing: later card work replaced it.
- evidence/prototypes/the-blocked-confirmation.md: nothing: rules/interface.md *Delete and confirm*.
dependency-backlog-consolidation
- spec.md: nothing: sqlx 0.9 and keyring 4 are in; TypeScript 7 is under additions.
- evidence/research/dependency-backlog-consolidation.md: nothing else: versions of August 2026, since moved on.
drive-command-surface-cutover
- spec.md: nothing: Google Drive sync is retired.
- evidence/research/google-drive-conditional-update.md: nothing: the same.
form-presentation-spec
- spec.md: nothing: rules/interface.md *Form surface* and *Validation errors*.
- evidence/prototypes/contract-form-interior.md: nothing: the transparent border that hides an error's red is explained in `form-surface.svelte`.
integration-gate-cost
- spec.md: nothing: notes/github.md and the comments of integration.yml, the ten-gigabyte cache limit included.
interface-feedback-first-pass
- spec.md: nothing: built or replaced.
list-presentation-spec
- spec.md: nothing: rules/interface.md *List presentation*; the gap-inside-the-row trap is in `list/component/list.svelte`.
national-identity-validation
- spec.md: nothing: notes/desktop/tenant.md.
record-surface-and-visual-vocabulary
- spec.md: nothing: rules/interface.md *Record surface*.
- evidence/prototypes/the-record-surface-treatment.md: nothing: the same.
record-vocabulary-and-missing-views
- spec.md: nothing: rules/interface.md *Status presentation*.
- evidence/prototypes/status-glyphs-and-the-payment-ring.md: nothing: the chosen glyphs are the status and fulfillment cells.
records-rows-and-decisions
- spec.md: nothing: built; its Drive conflict panel is gone.
- evidence/prototypes/directory-row-colour.md: nothing: the count cell holds the result.
reversible-work-and-quieter-surfaces
- spec.md: nothing: rules/data.md *Undo* and *Mutation declaration*.
shell-presentation-spec
- spec.md: nothing: built; the shell tests and a step of integration.yml hold the breakpoint.
sql-proxy-value-conversion
- spec.md: nothing: notes/desktop/persistence.md, on storage classes.
surfaces-the-overhaul-left-behind
- spec.md: nothing: built, and its Drive half retired.
the-landing-screen-is-figures-over-sections
- spec.md: nothing: rules/interface.md *Landing screen* and *Attention rank*.
- evidence/prototypes/the-landing-screen-shape.md: nothing: the same.
the-repository-becomes-a-monorepo
- spec.md: nothing: notes/repository.md, pnpm.md, turborepo.md and changesets.md.
- evidence/research/tauri-frontend-path-in-a-workspace.md: one trap, the hooks' `cwd`: under additions, notes/tauri.md.
- evidence/research/the-updater-contract.md: already whole in notes/changesets.md *The tag, and what the updater actually reads*; only its link and one fact are under additions.
ui-overhaul
- spec.md: nothing: rules/interface.md and rules/frontend.md.
- evidence/research/interface-performance-baseline.md: nothing: the reconcile cost is in rules/data.md; the rest was repaired or replaced.
- evidence/research/rhea-geometry-scale.md: nothing: the scale is in `tokens.css`.
- evidence/research/svelte-motion-mechanism.md: nothing: rules/frontend.md *Motion*.
work-the-surfaces-cannot-do
- spec.md: history size, now notes/desktop/read-cost.md (new).
- evidence/prototypes/what-the-folded-search-actually-costs.md: the figures and the limit at which to change, now notes/desktop/read-cost.md (new).
- evidence/research/where-the-spreadsheet-format-belongs.md: nothing: the reason is in `apps/desktop/tauri/Cargo.toml`.
