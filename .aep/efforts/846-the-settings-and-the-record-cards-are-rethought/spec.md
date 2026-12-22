---
status: implemented
title: Settings and record cards, rethought
---

# Outcome

**The settings area reads like a well-made platform settings pane, and the record lists show
what a person came to see without a hover.**

Settings: each section is groups of rows, each row an icon, a name, its value or state, and its
control, with the destructive acts set apart and named for what they end. General holds only
application preferences. The reader's own account shows their machines and ends one or all. The
Turso account reads as a connection; the leaving block tells owner and member what each act
does; sync shows its state at a glance. A workspace's card exports and imports that workspace.

Records: tenants, complexes, units and contracts are cards in a grid of two or three columns,
each card carrying its key facts with icons and its status in words. The payment ledger stays a
statement read in time order, and each payment row says how it was paid.

## Scope

- **The settings area**: `settings/component/{area,page,ending-soon}.svelte`,
  `packages/design/src/lib/block/section-switch.svelte`, and every block the organization
  contributes: `organization/component/{settings-account,settings-organization,settings-workspaces,standing,mark,disconnect,disconnect-dialog,delete-organization}.svelte`,
  `organization/session/component/*`, `organization/setup/component/{forget-account,reconnect-authority}.svelte`,
  `organization/workspace/**`.
- **Machines and sessions**: the machine record and the session model in
  `tauri/src/organization/**` and `tauri/src/machine/**`, as far as listing a reader's machines,
  naming one, and ending one requires.
- **Ending soon**: its control on the dashboard (`dashboard/component/**`), and its removal from
  general.
- **Workspace transfer**: `transfer/**` and its router, as far as exporting and importing a
  workspace that is not open requires.
- **Record lists**: the list shell (`list/**`), `packages/design/src/lib/block/record-card.svelte`,
  the cells in `design/cell/**`, and the directories of tenants, complexes, units and contracts,
  wherever each is drawn (its own route, a tenant's contracts, a unit's contracts, a complex's
  units); the payment ledger (`payment/component/ledger.svelte`).
- The English and Arabic strings these read, and [[rules/interface]] where a decision here
  revises it, in the same change.

## Requirements

*The settings area*

1. **A section is groups of rows.** Each block in every section is drawn as a group of rows in the
   manner of a platform settings pane: a row carries a leading icon, a name, its current value or
   state where it has one, and its control, with at most one line of explanation, under the group
   rather than inside every row. The section switch names each section with an icon beside its
   word. The members and roles directories keep their tray and their cards; only their heading
   takes the group's treatment. *Revised 2026-10-02 after the human looked at the built cards, in
   their words: "in general settings what i mean is each card is under the next card; also for logs the open log oflder should be just hte icon; also whey there's a collapsoable on the diangostics; on the appearnce the explaintion on the button feels ood; also the same thing for the account tab each card needs to be in a sequeintal order these cards are looking good; the members grid record needs to be a gird of 3 columns or 2 like the other re cords shows more data better; the workspaces gird card needs to be more informative and better looking; also i've noticed a ting that red dangours actions title and action are in red; only the action button shoud be in red". So: a tab's cards stand one under the next in a single column,
   in every tab; in a card's ending rows only the act's button takes the error tone, the row's
   glyph and name stay neutral; the diagnostics card folds nothing and reveals its folder with an
   icon button; appearance carries no sentence of explanation under its choice; the members
   directory is a grid of member cards, two or three across, each saying more; and a workspace
   card says more and is drawn better. Then: "also for the check for updates button needs to be
   just hte icon and the unkown needs to be not their in the update version": check for updates
   is an icon button, and no *unknown* is drawn for the available version. Then: "the icon of update check needs to be rotating with anitmion while checking and the open log the folder icon needs to be look like it opend when clicked with animtion", and "the replace image button of seal; it should be the preview show if clicked it opens file system to replace it": the update check's glyph turns while a check runs and the log folder's glyph opens when
   pressed, both still under reduced motion; the seal's preview is itself the control that
   replaces it. Then: "the remove singtaure or seal section of the singtaure ore seal; needs to be integrated in into the parto f the iamge not a sapreate thing maybe a button or a thilng; also it should be named the section not "signature or seal" it should be "orgnizations stamp" or thing like that": the card is named the organization's stamp, and removing the
   stamp is a small act on the stamp's own picture, confirmed, rather than a row of its own. Then: "i like the information showen an d the icons on the members card in the org section; but the way their shown the place they are on; mabye there should be  on the card grid of tintied 4 filieds and thier icons and text on it thigns like that do your best desgin": a member card's facts sit as a grid of four tinted fields, each with its glyph, a label and its value.
   Then: "maybe i find it odd using the same icon of the sectio ntitle and descripto in the action button; espclillly on the leaving section hand over owenrhips should be named transfer ownership and the button should be transfer and in red and without icon the same for disconnect and delete without the icon; also i find it odd mutliple things change the org; the leavilng section the turso account section all feels odd and the same thing meabye tusro account section shoud'nt be there since disconnect this meachine does the same from what i understand; also i like that the roles are orderd cards but the looks of them and not using icons feels odd they should match the cards that use icons ad badges like the members card", and "the sync button should be the icon only with tooltip maybe". Asked whether the Turso account card should fold into sync, into
   leaving, or stay, the human chose "Fold it into Leaving". So: no button repeats its row's glyph; hand
   over ownership is *transfer ownership* with a red *transfer* button, and disconnect and delete are red
   text buttons; the Turso account card goes, its state, reconnect and forget joining the leaving card;
   the roles are cards in their order that match the member card; and sync is an icon button with its tooltip.
   Then: "make sure deangours actions have confirmation dialog even in domain records deletes have confirmation dialong and dangours actions": every act that deletes, ends, removes, signs out, disconnects, forgets or hands
   something over, in the settings and on every record, is confirmed first, signing this machine out
   included (this replaces requirement 2's exception for it).* *Added 2026-10-02, at the human's word mid-run ("maybe settings in
   a section tab does not need to be sequential linear maybe they are cards and section of
   grids"):* a section is not one linear column. Its groups are cards laid out in a grid, two
   columns where the section is wide enough and one where it is not, each card holding its own
   title and its line of explanation; a group whose rows are a list that grows (machines, a
   directory) spans the full width, and so does a group holding only an act that ends something,
   which stays last.
2. **Destructive acts are set apart and look destructive.** In every section an act that deletes,
   disconnects, forgets or signs somebody out sits at the end of its group, drawn in the error
   tone, with an icon. Where it cannot be undone, or it ends something on another machine, it is
   confirmed, and the confirmation names what ends and whether anything brings it back; signing
   this machine out, which signing in undoes, is not confirmed (HIG, *Alerts*: confirm only what
   cannot be undone). A benign act never takes that treatment. *Revised 2026-10-02 at the human's
   word ("make sure dangerous actions have confirmation dialog even in domain records deletes"):
   every dangerous act asks first, signing this machine out and every record's delete included;
   the exception above no longer holds. Its glyph and tone are as requirement 1's revisions give
   them (red on the button alone, no repeated glyph).*
   *Revised again 2026-10-03 at the human's word ("follow the tinted files and things like that in the reocrds cards of domain data"): the tenant, complex, contract and
   workspace cards take the member card's tinted fields, so every record card is one family. Then: "in the contract cards the progress circle bar the num text inside it needs to be a little bit smaller; the change password button maybe can be a simple icon on the top right of the card i'm not sure or better a text simple milimst on the right side of the card; the account sectio machiens and this machine merge them which is better and simpley an otpoin to login out of the mecahine; also the sinout of all feels od to be a complete section":
   the contract ring's figure is smaller; the password card's act is a quiet text button at its header's
   trailing edge; the machines and this machine cards are one card, this machine signed out from its own
   row's menu; and signing out every other machine is a small red text button in that card's header,
   confirmed, not a section of its own. Then, 2026-10-03: "the delete and add image in orgnization stamp feels ood the image neexsc on the righrt side no need to be under; and the button of delete and add a littilbe bit needs to be worked on; the workspaces card members showen feels odd (SA) 1 showing each member feels odd; also manage members in the workspaces the form looks bad the switch it needs to be a better looking maybe a page details like how records have pages record and dicreocty of members and at the top information": the stamp's picture sits at the
   row's trailing edge beside its name, not beneath it, and its replace and remove controls are drawn
   with more care; a workspace card says how many members hold it without a stack of initials; and a
   workspace's members are managed on a page of its own, the way a record has one: what the workspace
   is at the top, a directory of who can hold it below, each in or out by a well-drawn control. Then: "the details page of a workspace in the settings it should have a record search bar or feild that you search for a member then add them to the worksace and a grid of cards sohwen to existing members and have elipses as action for them regarding the workspace":
   the page adds a member by searching for them in a field and choosing them, and draws the members it
   has as a grid of member cards, each with its ellipsis menu of what can be done to them in this
   workspace; no switches. Then: "in the workspace details page the top bar needs to be like and records directory view and the plus is what opens a sheet and the user simlier ot the contract choooses members then adds them to the list and completes the addtion or something simlijer; for elispases the card in a workspaces when clicked it should open the tailor acess here; and the options in the card on the workspace view details should be edit permissions, remove; where edit permissions is only permissions on that workspace switches on a sheet; where open member is no longer there; so in a workspace the details page it has a searchbar filter,sort add button on the tray; then grid of cards like now; a card when clicked it opens the edit permissions option sheet; and the eliapess show edit permissions and remove options only; the edit permissions is a sheet with the permissions for this workspace only swtiches to edit and it sayss it is an override on the org and role pemirsisons for this workspace; and the plus button opens a form or sheet and a search filed that dropdown filtered with the searched and added muliipjle members; it only shows members that are not in the workspace and simply add them to the workspace to complete the operation": the page's members are a record directory with its tray
   (search, sort, and the plus); the plus opens a sheet where several members are chosen from a
   filtered search of those not yet in and added together; a card opens *edit permissions*, a sheet of
   this workspace's permission switches that says they override the organization's and the role's
   here; and a card's menu holds only edit permissions and remove. Then: "option in the workspace members section in the details page of a workspace; the add sheet desgin feels odd first when a member is choosen they just removed from the dropdown added in a free from list yet the dropdown remains; try to find the best way to add a member using the plus even if it's not a sheet try to find the best option": adding is one
   list, not a dropdown and a second list: the plus opens a sheet whose search field filters, in place,
   every member not yet in the workspace; pressing a row checks it and it stays where it is; the one
   button says how many it adds. Then: "in settings members and roles each one should havea 4x4 cards as masx then more will result in a scorlling area for that directory of records", and "what i mean by 4x4 i meant 4 cards on a 2 columns grid": the members and the
   roles directories in settings lay their cards in two columns and show four at most, two rows,
   scrolling within their own area past that, the tray staying put above. Then: "also seed roles; and make roles  and members seedning part of the seed script": the
   development seed also fills the organization with custom roles and members, through the running
   app's own signed commands. Then: "same thing also for thew orkapces seed workspaces and make the seeding part of the seed script; also make the workspaces under settings directory have 4 cards on a 2 column grid after that it goes to a scrolling area also when i said 4 cards for all priori requirements and this requirement of workspaces what i meant is not restricted on the reponsivines becuase i know it becomes 3 columns grid whne the screen is binger and 1 column when it's mobile size ; for mobile size 2 cards then becomes an area of scroll; for mid screen 2 columns become 4 cards meaning 2x2; for full screen 3x3 cards 9 cards then becomes scorllable area": the seed makes workspaces too; and the members, roles and
   workspaces directories in settings keep their responsive columns and show as many rows as fit the
   column count before scrolling in their own area: two cards at one column, four (two by two) at two,
   nine (three by three) at three. Then: "als the drop down of worksspaces maybe at a limit becomes scrollable": the sidebar's workspace menu lists a few workspaces
   and scrolls the rest, its manage row staying in view. Then: "in the workspace dropdwn scroollable area after 5 workspaces and only the upper section the choosing chosises part where the ma ager owksapces is not part of the scroable area; also the "mamnanger workspaces.." needs to be better worded": five rows before it scrolls,
   and the manage row reads *workspace settings*, without an ellipsis, since it opens a place.*
3. **General holds application preferences only**: language, appearance, updates and diagnostics.
   Ending soon is not in it.
4. **Every control in the area that applies a choice applies it at once**, as language and
   appearance do; none asks for a separate save. A choice that fails is put back and says why.
5. **Every button in the area carries an icon or none in its group does** (843, requirement 6),
   and the four iconless buttons named in the problem are resolved one way or the other.

*Ending soon*

6. **Ending soon is set from the dashboard, where it shows.** The ending-soon section of the
   landing screen carries a small icon control in its header that opens the number of days and
   changes it in place; the section and the counts that depend on it update without leaving the
   screen, and so does every other reading of the rank (the contracts filter, a contract's page,
   the schedule). The value stays a setting of this machine, as today. The command menu finds it.
7. **The setting stays reachable when nothing is ending soon.** Where no contract falls in the
   window, the ending-soon section's header is still drawn in its place, saying none end within
   the window, with the same control, so a reader can widen a window that catches nothing and see
   the section fill in place.

*The account section*

8. **The account section reads as the reader's sign-in and security**: who is signed in (the
   identity, the role and the organization), the password, and the machines, in that order, with
   sign-out of this machine last.
9. **The reader sees every machine signed in as them.** Each machine is a row with its name, when
   it was last seen, and when it was added to the organization, and the machine being used is
   marked as this machine and listed first. A machine is listed however long ago it was last seen,
   since a laptop closed for a month is the one a reader most needs to end, and last seen moves
   while a machine is running, not only when it starts.
10. **The reader can sign out one machine, or every machine but this one.** Signing out one is an
    act on that machine's row; signing out all others is one act at the foot of the list. Both are
    confirmed, name the machines they end, and leave the password unchanged. A machine that was
    signed out finds itself at the sign-in wall the next time it reaches Turso, as *sign out of
    other machines* does today. Offline, the act says it reaches the others once this machine is
    back online, as today. A machine that has not yet run this version cannot be signed out on its
    own, since it would not read the sign-out; its row says so and offers *sign out all other
    machines*, which reaches every machine. *Decided 2026-10-02 by the human, at converge: the
    one-machine sign-out moves off the row into the row's menu, so only *sign out all other
    machines* stands in the error tone, last in its group (requirement 2).*
11. **A machine has a name a person recognises.** A machine is named when it signs in, by the name
    its operating system gives it, so the list reads as the reader's own computers rather than
    identifiers.

*The organization section*

12. **Sync shows its state at a glance.** The sync group shows one named state (up to date,
    syncing, not yet reached, needs attention, needs reconnecting) with an icon and tone of its
    own, when it last reached Turso, and the *sync* control (named *sync* at the human's word of
    2026-09-17, kept on 2026-10-02). A problem keeps the explanation and the act
    it offers today, under the state rather than instead of it.
13. **The Turso account reads as a connection.** The Turso group is one row naming the
    connection and its state on this machine: connected, or not held here with the act that
    reconnects it. Forgetting it is the group's destructive act (requirement 2), and its
    confirmation says the token is not revoked and where to revoke it, as today.
14. **Leaving tells owner and member apart.** A member sees *disconnect this machine*, with an icon,
    and one line saying the organization stays on Turso and a new link brings them back. An owner
    sees the way to hand over ownership first (the act their member card already carries, shown
    refused with its reason where nobody can take it yet), then *disconnect this machine*, then
    *delete organization* last, set apart as the one act nothing undoes. Each act states its
    consequence in a line, and none of them looks like another.

*The workspaces section*

15. **A workspace's file moves from its card.** Every workspace card the reader may export from
    offers *export* and *import* among its acts, on that workspace, whether or not it is open on
    this machine. The transfer block below the directory is gone. An act the reader may not take
    on that workspace, by their access in that workspace, is shown refused with the reason, as
    every act is ([[rules/interface]], *Record card actions*). A workspace that is not open is
    read from and written to Turso directly, so its transfer needs Turso reachable: unreachable,
    the act says so when pressed, and nothing is written. A workspace not yet brought up to this
    version refuses with the sentence that opening it once on this machine brings it up to date.
    The open workspace's transfer works offline, as today.
16. **A workspace card says more than its name.** It shows that it is open on this machine in words
    as well as the mark, how many members hold it, and the reader's own access to it.
17. **The earlier records keep a way in.** The callout that brings in the records of 0.12.0 or
    0.13.0 stays reachable from the workspaces section, and brings them into the workspace it
    names.

*Record lists*

18. **Tenants, complexes, units and contracts are a grid of cards.** Wherever one of these is listed,
    its records are cards laid in two columns, or three where the window is wide enough, and one
    where it is narrow. Search, filter, sort, selection, keyboard movement, the transfer menu, the
    empty and loading states and virtualization work as they do in one column. *Narrowed
    2026-10-02, at the human's word on the prototype ("i liked all cards views except the units
    view feels odd since they are accessed via contract or complex also they feel too much space
    they occupy for no reason"):* units are not a grid. A unit is reached through its complex or its
    contract, so the units list keeps its compact rows; only tenants, complexes and contracts are
    grids.
19. **A card shows its record's key facts without a hover.** Each concept's card carries its name,
    the facts a reader scans for, each with an icon, and its status as an icon with its word. A
    count of zero is not drawn. What each card holds is decided per concept, the way
    [[rules/interface]] already gives each concept its own presentation. A contract card names the
    units it holds.
20. **The payment ledger stays a statement, and says how each payment was made.** Payments stay one
    column in time order, grouped by month with the month's total. Each row shows the date, the
    amount, the method with its icon where one was recorded, and the reference and note where
    there are any.

*Across all of it*

21. **Both directions, both appearances, the keyboard and reduced motion.** Every surface above
    mirrors in Arabic, reads in light and dark, is reachable and operable by keyboard, and has no
    motion under reduced motion.
22. **The rules say what was built.** [[rules/interface]] is revised in the same change where this
    effort departs from it: *Export and import* (a workspace's file moves from its card),
    *Landing screen* (a section may carry the control for the setting that defines it, and its
    header stands with no rows), *List presentation* (the four directories are grids), and *Status
    presentation* (a status on a grid card carries its word).

# Context

**The settings area does what it should and reads as a long column of legends, sentences and
outline buttons.** Effort 843 redesigned the way in and the workspace control after Apple; the
human said then that the settings would be amended after it. On 2026-10-02 they asked for that
rethink, and for the record lists across the application with it. Read against the code and
against how Apple and Google present the same things
([[efforts/846-the-settings-and-the-record-cards-are-rethought/evidence/research/how-apple-and-google-present-account-security-and-membership]]):

- **The area is flat.** `settings/component/area.svelte` draws a title, a row of plain underlined
  text tabs (`block/section-switch.svelte`, no icons), and each section as `Field.Set` blocks split
  by separators: a legend, one or two sentences, one outline button. Nothing groups related rows,
  nothing shows a value at a glance, and dangerous acts look like benign ones (*disconnect*,
  *forget Turso account* and *delete organization* are all outline buttons; only the last has red
  text). Four buttons carry no icon where their neighbours do (*connect*, *open Turso dashboard*,
  the mark's *remove*, ending soon's *save*).
- **Ending soon sits in general and does not belong there.** General holds application preferences
  (language, appearance, updates, diagnostics), and ending soon is a rule about contracts: the
  number of days before its end at which a contract ranks as ending soon on the dashboard, in the
  contracts filter and in the schedule. It is also the one row in general with a *save* button
  while its neighbours apply at once. The human: "the ending soon feels odd in the general tab".
  The HIG puts task options "in the screens they affect" (research, finding 5).
- **Signing out other machines is blind.** The account section offers one act, *sign out of other
  machines*, with no list: the reader cannot see which machines are signed in as them, when each
  was last seen, or end one. Google lists each device with when it was last active and signs out
  one at a time; Apple lists devices on the account page and removes one (research, finding 1).
  The backend has a `machine` table with `seen_at` and `created_at` per machine
  (`tauri/src/organization/store/session.rs`), but no machine name, and sessions end by a
  per-member epoch, so only *all others* can be ended today.
- **The Turso account block reads as two paragraphs and a button.** An owner whose machine holds
  the authority sees a sentence and *forget Turso account*; one whose machine does not sees two
  sentences and an iconless *connect*. Both vendors show a connection as an item with its state,
  and put its removal inside it, named for what ends (research, finding 2).
- **The leaving block does not say who may do what.** Everybody sees *disconnect* (this machine
  forgets the organization); an owner whose machine holds the authority also sees *delete
  organization*. Neither is told by an icon or a treatment which act is reversible, and an owner
  reading *leaving* is not shown that handing over ownership is how an owner steps away (that act
  lives only on the owner's own member card). Google gives the member *leave* and the manager
  *delete*, each with its consequence stated (research, finding 3).
- **Sync standing is a muted sentence.** "this machine and Turso" says "up to date, checked 2
  minutes ago" in muted text beside an outline *sync* button, and a problem appears as a callout
  under it. Nothing shows at a glance whether sync is healthy. Apple's iCloud pane marks state with
  a coloured status and names it (research, finding 4).
- **A workspace's file moves from beneath the directory, and only for the open workspace.**
  `organization/workspace/component/transfer.svelte` is drawn below the workspace cards, names the
  open workspace in its legend, and is not drawn when none is open; `api.transfer.get` takes no
  input and reads the open workspace. To export another workspace a person switches to it first.
  The card itself offers edit, members and delete. The HIG keeps commands with the item they act
  on (research, finding 7).
- **Record lists are one column of thin rows everywhere.** Tenants, complexes, units and contracts
  are 64 px horizontal cards in one column however wide the window is; status is an icon whose
  meaning needs a hover; a tenant row always shows six status counts, zeros included. The
  payment ledger shows a date and an amount, though a payment carries its method, reference and
  note. The list shell already lays records in columns (`recordMinWidth` on `list/component/list.svelte`)
  and no list turns it on.

## Assumptions

- A machine's operating-system name is readable from the shell on Windows and macOS without a new
  permission.
- Machines that signed in before this lands can be shown with a fallback name until they next sign
  in, and the fallback is acceptable to the human.
- The machine table can hold a name and a per-machine session marker without a workspace
  migration, since it lives in the organization's store rather than a workspace.
- A workspace that is not open can be read and written over Turso's pipeline with the credential
  the member's vault already unsealed for it; no token is minted (the plan, *Architecture*).
- The list shell's existing column support (`recordMinWidth`, `listRows`, keyboard movement across
  columns) is sound, and the missing column gap is its only visible defect.

# Constraints

- **Apple's HIG first, Google second**, for every look and behaviour decided here; a decision that
  leans on one names it. *Why: the human's standing direction since effort 843.*
- **Credentials stay in Rust** ([[rules/credentials]], *Client boundary*). Listing machines and
  ending one hands TypeScript machine names and times, never a token or a session secret.
- **Ending one machine must hold against a machine that is offline when it is ended**: the machine
  learns it on its next contact, as the epoch does today. *Why: the application is offline first,
  and a sign-out that only works while the target is online is no sign-out.*
- **Ending soon stays a per-machine setting.** *Why: the human chose the dashboard control over
  making it organization-wide on 2026-10-02.*
- **Exporting a workspace that is not open must not switch the window to it**, and must not leave
  that workspace's replica on a machine that did not already hold it.
- **Earlier decisions this reverses, at the human's choice of 2026-10-02**: effort 843 took the
  *open* word and the access line off the workspace card, and effort 828 (requirement 25) retired a
  coloured sync status word. Both come back here.
- **The record card keeps its two routes and one declaration** ([[rules/interface]], *Record card
  actions*): the grid changes how a card is laid out, not where its acts come from.
- **Strings follow the application's voice** (lower case, short), in English and Arabic.
- **No em dashes** in commits, pull requests or source comments ([[policies/reporting]]).

# Checks

## What the spec asked for

1. Each settings section, opened signed in as the owner, shows its blocks as grouped rows with a
   leading icon, a name and a value or control; the section switch shows an icon beside each
   section's name. At a width that fits two columns, a section's groups sit as cards in two
   columns, the growing lists and the ending groups spanning both and the ending groups last; at
   a narrow width every group is one column.
2. Every disconnect, forget, delete and sign-out act in the area is the last item in its group,
   drawn in the error tone with an icon; every one of them that cannot be undone or reaches another
   machine is confirmed, stating what ends and whether it can be undone; no other act uses that
   tone. *By the human's decision of 2026-10-02 (requirement 10): one machine's sign-out is an
   entry in that machine's row menu, confirmed and naming it, in the menu's default tone; it is the
   one ending act that is neither last in its group nor in the error tone.*
3. General shows language, appearance, updates and diagnostics, and no ending-soon control.
4. No control in the settings area has a separate save step; a failed change reverts and shows the
   reason (checked by forcing the settings write to fail).
5. Within each group of buttons in the area, either every button has an icon or none does.
6. On the dashboard, the ending-soon section's header has an icon control; changing the days there
   updates the section's contracts, the band's counts and the contracts list's ending-soon filter
   without a reload or a navigation, and the value survives a restart of the application. Typing
   *ending soon* in the command menu opens the control.
7. With no contract inside the window, the dashboard draws the ending-soon header saying none end
   within it, with the control, and widening the window until a contract falls inside it fills the
   section in place.
8. The account section shows, in order: identity with role and organization, password, machines,
   sign out of this machine.
9. Signed in as one member on two machines, each machine's account section lists both, with name,
   last seen and added, and marks itself as this machine, first; a machine last seen 30 days ago is
   still listed; another member's machines are not.
10. From machine A, signing out machine B by its row leaves A signed in, sends B to the sign-in wall
    on its next contact with Turso, and leaves the password unchanged; *sign out all other
    machines* does the same for every machine but A. Both confirm first, naming the machines.
    Offline, the act reports that it reaches the others once back online. B, closed when it was
    ended, lands at the wall at its next launch. Signing B in again with the same password keeps it
    signed in. A machine that has not run this version shows its single sign-out refused, with
    *sign out all other machines* offered.
11. A machine signing in after this lands appears in the list under its operating-system name; one
    that signed in before and has no name yet appears with a stated fallback, never a raw id.
12. The sync group shows each of the five states with a distinct icon and tone (checked by driving
    each state through the sync host), the last time Turso was reached, and *sync*; a problem
    shows its explanation and act beneath the state.
13. An owner whose machine holds the authority sees the Turso row as connected, with *forget* as
    the group's destructive act and its confirmation naming where to revoke the token; one whose
    machine does not sees it as not held, with an icon-bearing reconnect act.
14. A member's leaving group shows only *disconnect this machine* with its consequence line; an
    owner's shows *hand over ownership* (opening the existing offer form), then disconnect, then
    *delete organization* last and destructive.
15. A workspace card that is not open on this machine offers *export* and *import*; exporting it
    writes that workspace's records (checked against a workspace with known records while another
    is open), and importing writes into it and not into the open one. No transfer block is drawn
    below the directory, and no file for that workspace is left on the machine. A reader lacking
    the flags in that workspace sees both refused with the reason while the open card's are
    offered. With Turso unreachable, exporting a workspace that is not open says so and writes
    nothing.
16. Each workspace card shows *open on this machine* in words where it is, the member count, and the
    reader's access to it.
17. With 0.12.0 or 0.13.0 records left on the machine, the workspaces section still offers the
    callout, and bringing them in writes into the workspace it names.
18. With a wide window, the tenants, complexes and contracts lists show three columns; narrowed,
    two; narrower, one; a complex's units list keeps its rows (narrowed 2026-10-02, requirement 18). In each, `/` searches, the filter and sort work, arrow
    keys move across and down, selection selects, and a list of a thousand records scrolls without
    drawing all of them.
19. On each of the four concepts' cards, status reads as an icon and a word, every fact carries an
    icon, and no count of zero is drawn; a contract card names its units.
20. The ledger is one column grouped by month with totals; a payment recorded with a method,
    reference and note shows all three, and one recorded without them shows date and amount alone.
21. Every surface in criteria 1 to 20 is checked in Arabic and English, light and dark, by keyboard
    alone, and with reduced motion on.
22. [[rules/interface]]'s *Export and import*, *Landing screen*, *List presentation* and *Status
    presentation* sections describe what was built, and the index validates.

## What proved it, ticket by ticket

### 01 · feat(design): the settings group and row, and the section switch carries icons

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The design package holds shadcn-svelte's `item` primitive and two blocks built on it, `settings-group.svelte` and `settings-row.svelte`, as the plan's *The settings area* section describes them. The section switch draws an icon before each label, and the settings area's four glyphs live in one window-only module that the switch and the command menu both read. No section uses the blocks yet.

Traces requirements 1 and 5, and the section-switch half of criterion 1.

- [x] `item` is added with `add item --cwd packages/design -y` (never `--overwrite`) and formatted; the design package's node tests (shape, typography, motion, icons) pass. *Verified: the commit adds `primitive/item/` only (the separator primitive the CLI prompted over was restored, not in the diff); design `node --test` printed pass 165, fail 0.*
- [x] `block/settings-group.svelte` takes `title?`, `footer?`, `rows` and `end?`; `end` is drawn after a separator, so its rows are always last; the group carries `data-settings-group`. *Verified: read `settings-group.svelte`: `title?`, `footer?`, `rows`, `end?` after a decorative `Item.Separator`, `data-settings-group`; `settings-group.svelte.test.ts` passes.*
- [x] `block/settings-row.svelte` takes `icon`, `name`, `value?`, `control?` (given `{ labelId }`) and `tone?: 'neutral' | 'error'`; it carries `data-settings-row` and `data-row-tone`; an error row draws its icon and name in the destructive colour. *Verified: read `settings-row.svelte`: `icon`, `name`, `value?`, `control?({labelId})`, `tone?`, `data-settings-row`, `data-row-tone`, error tone gives `text-destructive` to icon and name; covered by the group test.*
- [x] A component test in `packages/design/src/lib/block/tests/` renders a group with two rows and an `end` row and finds the end row last, the label id handed to the control, and the error tone on it alone. *Verified: `vitest run settings-group.svelte.test.ts section-switch.svelte.test.ts` printed 2 files, 11 tests passed (end row last, label id on the control, error tone on that row alone).*
- [x] `block/section-switch.svelte` takes `icon?` and draws it before the label, the label in a span; `capitalize.test.ts` and the switch's tests pass, and a new test finds an svg in every link given an icon. *Verified: the same run covers the switch: an svg first in every link given an icon, none without; capitalize.test is in the design node run (pass 165).*
- [x] `apps/desktop/src/lib/settings/glyph.ts` maps each of the four sections to its glyph (general `sliders-horizontal`, account `circle-user`, organization `users`, workspaces `building`); `settings/surface.ts` and `settings/component/area.svelte` both read it, and the switch in the area shows them. *Verified: `glyph.ts` maps the four sections; `surface.ts` and `area.svelte` import it; `vitest run app/tests/settings-area.svelte.test.ts` printed 30 passed, including the lucide-class check on the tabs.*

### 02 · feat(desktop): the general section reads as grouped rows

Blocked by: 01

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

General is drawn as three groups on the shared blocks: language and appearance, updates, diagnostics, each row with its icon, as the plan's mapping table gives them. Updates and diagnostics use labelled buttons with icons instead of icon-only chips. Ending soon stays where it is until ticket 10 moves it. The page's loading skeleton takes the grouped shape.

Traces requirements 1, 4 and 5, and criteria 1, 4 and 5 for the general section.

- [x] Every row in general has an icon and a name (`app/tests/settings-area.svelte.test.ts`). *Verified: integrated on 07, `vitest run app/tests/settings-area.svelte.test.ts src/lib/settings src/lib/organization/workspace` printed 9 files, 103 tests passed; the area test finds five rows in general, each with an svg and a name.*
- [x] Within each group in general, every button carries an svg or none does. *Verified: the same area test: every button-role element in each general group carries an svg or none does (the language and appearance radios are segments, not buttons).*
- [x] With `api.settings.set` rejected, choosing another language or appearance puts the old one back and the shared handler says why. *Verified: two tests in `settings/tests/page.svelte.test.ts` (in the 103): the toast reads `common.errors.io`, the language returns to `en`, the dark class is gone and light is pressed again.*
- [x] No button in general is named *save* other than ending soon's, which ticket 10 removes. *Verified: the area test (in the 103) finds no button named save in general other than ending soon's.*
- [x] `settings/component/page.svelte`'s skeleton draws grouped rows. *Verified: the page test with fake timers (in the 103) finds the skeleton drawn as groups of rows; desktop `pnpm run check` over the integrated tree printed 0 errors, 0 warnings.*

### 03 · feat(desktop): the account section reads as sign-in and security

Blocked by: 01

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The account section is drawn on the shared blocks in the order requirement 8 gives: the ownership offer where one stands, signed in as, password, and a last group whose one row is *sign out of this machine*, moved out of `identity.svelte`, in the error tone and not confirmed. *Sign out of other machines* stays as it is until ticket 09 replaces it with the machines group.

Traces requirements 1, 2 and 8, and criteria 1, 2 and 8 for the account section.

- [x] Account's groups appear in the order of requirement 8, with sign out of this machine last, in the error tone, with its icon, and opening no confirmation. *Verified: `vitest run app/tests/settings-area.svelte.test.ts organization/session/tests` printed 4 files, 48 passed: the order assertions end in `data-sign-out`; the last of five groups holds one error-toned row with an svg; its press fires the sign-out once and opens no dialog.*
- [x] Every row has an icon and a name; within each group buttons all carry an svg or none do. *Verified: the same run: every `[data-settings-row]` has an svg and a name, each group's buttons agree on svgs, and error rows are last in their group.*
- [x] The rail's account menu still signs out, and its behaviour is unchanged. *Verified: the same run: the unmodified rail account menu's sign-out item fires the event once and opens no dialog.*

### 04 · feat(desktop): sync shows its state at a glance

Blocked by: 01

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The organization section's sync group is a state row on the shared blocks showing one of five named states with its own icon and tone, the last time Turso was reached on a line of its own, and *sync now*. Syncing is read from a small in-flight count kept where every run passes, as the plan's sync table gives it. The callouts and their acts sit under the state row; *open Turso dashboard* gains an icon.

Traces requirement 12 and criterion 12.

- [x] `sync/activity.svelte.ts` counts runs through `syncWorkspaceNow` and is exported from `sync/ui.ts`; the button and autosync both pass through it. *Verified: `activity.svelte.ts` wraps `syncWorkspaceNow`'s body in `countRun`, `sync/ui.ts` exports `syncActivity`; grep finds the control (`query.ts`), autosync (`autosync.ts`) and startup (`startup/browser.ts`) all calling `syncWorkspaceNow`; `node --test` over sync status, workspace and autosync tests printed pass 18, fail 0, including the overlapping-runs count.*
- [x] `syncStatusOf` maps to the five states; `sync/tests/status.test.ts` covers each, including in flight over `synced` and over `neverReached`, and a problem keeping its state during a retry. *Verified: the same run: `status.test.ts` covers each of the five states, in flight over up to date and over not yet reached, a problem keeping its state during a retry, the tones and the en and ar words.*
- [x] `syncStandingSentence` splits into the state word and a last-reached line drawn whenever `lastReachedAt` is set. *Verified: the same run covers `syncStatusWord` and `syncLastReachedLine`, the line drawn whenever `lastReachedAt` is set.*
- [x] `organization/tests/standing.svelte.test.ts` drives each state and finds a distinct icon and tone, the last-reached line, *sync now*, and a callout under the state where one applies. *Verified: `vitest run organization/tests/standing.svelte.test.ts` printed 18 passed: a distinct glyph and tone per state, the last-reached line, the control (labelled *sync*, the act sync now, the human's 2026-09-17 naming kept), and each callout inside the row after the state word.*
- [x] The state's icon does not animate (the design package's motion test passes). *Verified: design `node --test src/lib/tests/motion.test.ts` printed pass 9, fail 0; the component test asserts no `animate-` class on the glyph.*

### 05 · feat(desktop): the Turso account reads as a connection, and the mark as a row

Blocked by: 04

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The owner's Turso group is one row naming the connection and its state on this machine, connected or not held here with an icon-bearing reconnect, and *forget Turso account* as its error-tone end row, confirmed with the revoke sentence it has today. The signature or seal group is a row with its preview, choose or replace, and *remove* as its end row, now confirmed.

Traces requirements 2, 5 and 13, and criteria 2, 5 and 13.

- [x] Owner whose machine holds the authority: the Turso row reads connected; forget is last, error tone, with an icon, and its confirmation names where to revoke the token. *Verified: `vitest run app/tests/settings-area.svelte.test.ts setup/tests/turso-account.svelte.test.ts tests/mark.svelte.test.ts` printed 3 files, 52 passed; "an owner holding the authority reads the turso account as connected, and forget last" finds the error-toned end row with its icon and the confirmation naming app.turso.tech.*
- [x] Owner whose machine does not: the row reads not held here, with reconnect carrying an icon; the pending and failed callouts sit under the row. *Verified: the same run: the not-held row reads not held here, reconnect carries `plug`, and the turso-account test finds the pending line and both callouts under the row (through the new `beneath` slot; design block tests 113 passed).*
- [x] The mark's remove is the group's end row, error tone, with an icon, and is confirmed before the mark is removed. *Verified: the same run: `mark.svelte.test.ts` finds remove as the end row, error tone with `trash-2`, and cancelling the dialog removes nothing.*
- [x] No button in either group lacks an icon where another in the same group has one. *Verified: the same run: "the turso and mark groups agree on glyphs within each group", held and not held, and the mark test's two buttons.*

### 06 · feat(desktop): leaving tells owner and member apart

Blocked by: 05

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The leaving group shows a member *disconnect this machine* with its consequence line, and an owner *hand over ownership* first, then disconnect, then *delete organization* last and set apart. Hand over is projected from the member act declaration and runs through the member host, as the plan's *Hand over ownership in the leaving group* says; its condition moves from `appliesTo` to `unavailable`, so it is shown refused with its reason where nobody can take it yet.

Traces requirements 2 and 14, and criterion 14.

- [x] As a member, the group holds disconnect alone, with its icon and consequence line. *Verified: `vitest run app/tests/settings-area.svelte.test.ts organization/member` printed 5 files, 161 passed; as a member and as a manager the leaving group holds disconnect alone, with `unplug` and its consequence line.*
- [x] As an owner, the group holds hand over, disconnect, delete, in that order; disconnect and delete are error-tone end rows; delete states nothing undoes it. *Verified: the same run: the owner's group holds hand over, disconnect, delete with tones neutral, error, error, the two error rows after the separator, each line its own and delete's saying nothing puts them back.*
- [x] Pressing hand over calls `memberHost.run('member.offerOwnership', record)` (a spy), and opens the existing offer form. *Verified: the same run: a spy on `memberHost.run` sees `member.offerOwnership` with the owner's record, and with the host mounted the offer form renders.*
- [x] `member.offerOwnership` with nobody offerable is shown refused with *nobody has set a password yet* on the owner's card and in the leaving group; `act/tests/act.test.ts` passes. *Verified: `node --test src/lib/act/tests/act.test.ts` printed pass 89, fail 0, including the refused offer on the card, the page and the command menu; the member directory test finds the sole owner meeting it refused with the reason.*

### 07 · feat(desktop): a workspace card says it is open, who holds it and what you may do

Blocked by: 01

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

Each workspace card keeps the disc and adds *open on this machine* in words, the member count with its icon, and the reader's own access worded as what they may do, from the session's workspace entry, as the plan's *The workspace card* gives it. The directory's heading takes the group's treatment and keeps its tray.

Traces requirements 1 and 16, and criterion 16.

- [x] `organization/workspace/tests/directory.svelte.test.ts` finds *open on this machine* on the open card only, the member count on every card, and the access word for full access, read-only, pinned and owner. *Verified: `vitest run organization/workspace/tests/directory.svelte.test.ts` printed 30 passed: the open words on the open card only, a member count with an icon on every card, and the owner, edit, read (read-only grant, and a full grant under a view-only role) and set-for-you access words.*
- [x] No card uses the words *full access* or *no access*. *Verified: the same run: the test "no card says full access or no access" passes for an owner and a member.*

### 08 · feat(desktop): a machine is named, listed, and signed out on its own

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The Rust half of the plan's *Signing out one machine*: the `machine_sign_out` and `machine_name` tables, the acknowledged mark in the local record, the check beside the epoch at resume and on the heartbeat, `end_machine`, row clearing in `end_elsewhere`, the machine's sealed name, `seen_at` refreshed hourly on the heartbeat, the list with no presence window, and the `session_machines` and `session_end_machine` commands gated `Own`.

Traces requirements 9, 10 and 11, and criteria 9, 10 and 11 at the store and session layers.

- [x] Two `OrganizationStore`s over one replica, each with its own `machine_id`: both machines are listed, this one first and flagged; another member's are absent; one seen 30 days ago is present; a nameless row lists `name: None`. *Verified: the full suite over 08 integrated on 11 (`cargo test -- --test-threads=1` in the run tree) printed 668 passed, 0 failed, 11 ignored; it includes `session::machine::tests::every_machine_signed_in_as_the_reader_is_listed_this_one_first`.*
- [x] A ends B; one heartbeat on B reaches `sign_out` with `signed_out_elsewhere`, and B's keyring entry is gone; A and a third machine are untouched; `session_epoch` and the vault are unmoved. *Verified: the full suite over 08 integrated on 11 (`cargo test -- --test-threads=1` in the run tree) printed 668 passed, 0 failed, 11 ignored; `heartbeat::tests::a_machine_signed_out_on_its_own_is_gone_after_one_heartbeat_and_back_with_its_password` checks the wall, the keyring, A and C untouched, epoch and vault unmoved.*
- [x] B signed in again with the same password stays signed in across the next heartbeat. *Verified: the same heartbeat test signs B in again through `join::admit` with the same password and finds it still in after the next beat.*
- [x] B closed when it was ended is refused at `resume` before its key is spent. *Verified: `a_machine_closed_when_it_was_ended_is_refused_at_resume_before_its_key_is_spent` (in the 668) files a key that opens nothing, so a check after spending would fail differently.*
- [x] Ending one's own machine is refused; `sent` is false against a server that answers nothing. *Verified: `this_machine_an_old_one_and_somebody_elses_are_not_ended_alone` and `ending_a_machine_offline_says_it_was_not_sent` (in the 668).*
- [x] `end_elsewhere` clears the reader from every other machine's row. *Verified: `ending_every_other_session_clears_the_reader_from_every_other_machine` (in the 668); `end_elsewhere` now takes the machine id.*
- [x] A machine with no name row is listed with `mayEndAlone: false`, and `end_machine` refuses it. *Verified: the listing test lists a nameless row with `mayEndAlone: false`, and the not-ended-alone test refuses it (with `DatabaseRefused` for now; ticket 09 gives it its own reason).*
- [x] The stored name does not contain the plaintext; an unchanged name is not rewritten; `machine/name.rs` trims and caps at 64. *Verified: `the_name_is_sealed_written_once_and_capped` and the three `machine::name::tests` (in the 668).*
- [x] `TABLES` holds 17; `complete_schema` creates both tables on a format-three replica lacking them; the format-two walk test passes its shape check; the `machine` column pin stays at four. *Verified: `store::tests::a_format_three_replica_without_the_machine_tables_gains_both` asserts 17 tables and the four-column `machine` pin; the format-two walk test passes.*
- [x] `cargo test` passes. *Verified: the full suite over 08 integrated on 11 (`cargo test -- --test-threads=1` in the run tree) printed 668 passed, 0 failed, 11 ignored; `cargo fmt --check` clean.*

### 09 · feat(desktop): the account section lists your machines

Blocked by: 03, 08

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The machines group replaces *sign out of other machines*: a row per machine with its name or the fallback, last seen and added, this machine first and marked; *sign out* on every other row, refused with its reason where the machine has not run this version; *sign out all other machines* as the group's end row. Both confirm, naming the machines, and keep today's offline sentence.

Traces requirements 9, 10 and 11, and criteria 9, 10 and 11 at the router and interface.

- [x] `organization.session.machines` and `organization.session.endMachine({ machineId })` exist as `procedure.member`; `organization/tests/router.test.ts` maps them to their commands and gates. *Verified: `node --test organization/tests/router.test.ts .../sessions.test.ts` printed pass 34, fail 0; the router test maps `session.machines` and `session.endMachine` to their commands and to `Gate::Own`, read as member.*
- [x] `useFetchMachines` and `useEndMachine` announce sent and pending as `useEndOtherSessions` does, in both locales. *Verified: the same run: `sessions.test.ts` covers `useEndMachine` announcing sent and pending in en and ar beside `useEndOtherSessions`.*
- [x] A component test finds this machine first and marked, a nameless machine as *a machine added {date}*, sign out on other rows only, a machine that has not run this version refused with *sign out all other machines* offered, and the confirmation naming the machine or machines. *Verified: `vitest run organization/session/tests/machines.svelte.test.ts app/tests/settings-area.svelte.test.ts` printed 44 passed: this machine first and marked, the nameless fallback, sign out on other rows only, a not-updated machine refused (`MachineNotUpdated`, en and ar) with sign out all other machines offered, and both confirmations naming their machines.*
- [x] `end-other-sessions.svelte` is deleted. *Verified: `ls organization/session/component | grep -c end-other` printed 0.*
- [x] [[rules/api-layer]]'s procedure counts include the two procedures. *Verified: read rules/api-layer: 115 procedures, 14 member, both new procedures counted.*

### 10 · feat(desktop): ending soon is set from the dashboard

Blocked by: 02

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The ending-soon section's header carries the control the plan's *Ending soon on the dashboard* describes, and with no contract in the window the header is still drawn with it. Every reader of the rank refreshes when it changes. The command menu finds it. It leaves general, with its component and test deleted, and [[rules/interface]]'s *Landing screen* says what was built.

Traces requirements 3, 6, 7 and 22, and criteria 3, 6, 7 and 22.

- [x] `dashboard/tests/landing.svelte.test.ts`: the header control changes the days through the mutation and the refetched data redraws the section and the band. *Verified: `vitest run dashboard/tests/landing.svelte.test.ts shell/tests/places.svelte.test.ts app/tests/settings-area.svelte.test.ts` printed 3 files, 48 passed; the landing test sends `settings.set({endingSoonNoticeDays: 61})` and the refetch fills the section and moves the band's figure from 4750 to 4900.*
- [x] With no ending-soon rank, the header is drawn with *none end within the next {n} days* and the control; an answer holding the rank fills it. *Verified: the same run: with no ending-soon rank the header reads none end within the next 30 days with the control, and typing 90 fills it in place.*
- [x] An invalid value marks its own field; a rejected write puts the old value back. *Verified: the same run: 0, empty and 2.5 each set `aria-invalid` with the message tied to the field and write nothing; a rejected write puts 60 back.*
- [x] Changing the days invalidates the contracts list and record keys as well as the dashboard's. *Verified: the same run: the readers invalidate the dashboard key, the contract list keys and a contract's record and schedule keys (the dashboard surface contributes `[keys.all, prefixOf('contract')]`; narrowed to the dashboard key the test failed).*
- [x] The palette offers ending soon, and `/?ending-soon` opens the control and clears the parameter. *Verified: the same run: `places.svelte.test.ts` offers `/?ending-soon` for "ending soon" in English and Arabic, and the landing test opens the control and replaces the address with `/`.*
- [x] General shows no ending-soon control; `settings/component/ending-soon.svelte` and its test are gone. *Verified: the area test (same run) finds no ending-soon text, number field or save button in general; `ls settings/component | grep -c ending` printed 0.*
- [x] *Landing screen* says a section may carry the control for the setting that defines it, and its header stands with no rows. *Verified: read rules/interface's *Landing screen*: a section may carry the control for its defining setting and its header stands with no rows.*

### 11 · feat(desktop): a workspace that is not open is reached over Turso

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The Rust half of the plan's *A workspace that is not open*: the pipeline client generalised into `organization/workspace/remote.rs`, and the `workspace_query` and `workspace_batch` commands with their refusals.

Traces requirement 15 and criterion 15 at the shell.

- [x] Against the loopback server: a statement goes to the signed record's hostname with the member's token. *Verified: `cargo test --lib remote lease backup proxy -- --test-threads=1` printed 53 passed, 0 failed, 1 ignored (the live test); it includes `a_statement_goes_to_the_records_hostname_with_the_members_token_and_leaves_no_file`.*
- [x] Values map as `database/proxy.rs` maps them, for integers past 2^31, reals, text, null and blobs. *Verified: the same run: `values_map_as_the_proxy_maps_them` compares against `execute_single_sql` for 1757000000000, -9007199254740993, reals, Arabic text, null, blobs and bound values.*
- [x] A batch runs between `BEGIN` and `COMMIT` and rolls back on a failing step; a single statement with transaction control is refused. *Verified: the same run: `a_batch_runs_between_begin_and_commit_and_rolls_back_on_a_failing_step` checks order, rollback, and transaction control refused with nothing sent.*
- [x] Refusals: no grant, a schema newer than this build, a schema behind it (*open it once on this machine*), and unreachable, each with its sentence; a 401 or 403 collects again once. *Verified: the same run: `a_workspace_with_no_grant_or_another_schema_is_refused_before_any_request`, `an_unreachable_turso_says_so_naming_the_workspace`, `a_refused_credential_is_collected_again_once`; the behind refusal is the new `workspaceNeedsOpening` (en and ar), and `workspaceBehind` for a read-only reader who cannot open it up to date.*
- [x] No file is created in the data directory by either command. *Verified: the hostname test compares the data directory's file list before and after: unchanged.*
- [x] The lease and backup still pass their tests over the moved client; `cargo test` passes. *Verified: the lease, backup and proxy tests are in the 53 above; the builder's full `cargo test -- --test-threads=1` printed 657 passed, 0 failed, 11 ignored.*

### 12 · feat(desktop): the transfer procedures take a workspace

Blocked by: 11

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

`databaseOf` on the context, `procedure.permittedIn`, and `transfer.get`, `importWhole` and `held` taking `{ workspaceId? }`, as the plan's *Router* and *TypeScript* bullets give them, with contract status computed at read when the workspace is not the open one.

Traces requirement 15 and criterion 15 at the router.

- [x] On two memory workspaces, A open and B with known records: `get({ workspaceId: B })` equals B's file, `get()` A's. *Verified: `node --test transfer/tests/router.test.ts api/tests/flags.test.ts` printed pass 34, fail 0; "a workspace that is not open exports its own file" finds `get({workspaceId:'south'})` equal to south's file and `get()` to north's.*
- [x] `importWhole({ workspaceId: B, ... })` adds to B and leaves A's file unchanged; `held({ workspaceId: B })` answers B's. *Verified: the same run: "an import into a workspace that is not open" adds to south, leaves north unchanged, requests no push, and `held({workspaceId:'south'})` answers south's.*
- [x] B read-only refuses import there while A's import passes; a flag pinned off in B alone refuses there; a workspace with no grant is refused. *Verified: the same run: read-only south refuses the import while north's passes; a flag pinned off in south alone refuses there; `west` is refused with `host.noGrant` and nothing is reached.*
- [x] A contract whose stored status is stale in B exports its derived status. *Verified: the same run: "a contract whose stored status went stale" exports `active` while the stored value stays `scheduled`.*
- [x] `api/tests/flags.test.ts` walks the new declaration; [[rules/api-layer]]'s counts and kinds name it. *Verified: the same run includes `flags.test.ts` (11) walking `permittedIn` over the three transfer procedures; rules/api-layer says six ways and recounts 113 procedures (2 `permittedIn`).*
- [x] Every list import, which passes no workspace, is unchanged. *Verified: the list imports call `held()` with no input; the builder's full desktop run printed node 1470/1470 and vitest 674/674, and svelte-check needed no call-site change.*

### 13 · feat(desktop): a workspace's file moves from its card

Blocked by: 07, 12

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

Every workspace card offers *export* and *import* for that workspace, gated by the reader's standing in it; the host runs them; the block below the cards is gone; the earlier-records callout stands above the cards, naming the workspace it fills. [[rules/interface]]'s *Export and import* says what was built.

Traces requirements 15, 17 and 22, and criteria 15, 17 and 22.

- [x] A card not open on this machine offers both acts; a read-only grant refuses import on that card while the open card's is offered. *Verified: `vitest run organization/workspace palette/tests/organization.svelte.test.ts` printed 4 files, 70 passed: a non-open card offers export and import, and a read-only grant there refuses its import while the open card's is offered.*
- [x] Export writes the card's workspace through the save dialog and reveals it; the import dialog names the workspace and confirms with its id. *Verified: the same run: export goes through the save dialog, `transfer.get({ workspaceId })` and reveal; the import dialog is titled with the workspace and confirms with its id.*
- [x] An unreachable Turso refuses an export of a workspace that is not open with the sentence from ticket 11, and nothing is written. *Verified: the same run: with `get` rejecting as unreachable the error is shown and neither the write nor the reveal is called (the sentence itself is ticket 11's, pinned by its Rust test).*
- [x] No transfer block is drawn below the cards; `transfer.svelte` is deleted. *Verified: the same run finds no block below the cards; `ls organization/workspace/component | grep -c ^transfer` printed 0.*
- [x] The callout stands above the cards, names the open workspace, passes its id, and with nothing open keeps its line and no act. *Verified: the same run: the callout sits above the cards, names the open workspace, passes `ws-1`, and with nothing open shows its line and no act.*
- [x] The palette offers both acts through `organization/palette.ts`; `act/tests/act.test.ts` passes. *Verified: `node --test src/lib/act/tests/act.test.ts` printed pass 91, fail 0; the palette test in the run above offers both and runs them on a non-open workspace.*
- [x] *Export and import* says a workspace's file moves from its card. *Verified: read rules/interface: *Export and import* says a workspace's file moves from its card, by any route, refused by the reader's standing in that workspace, and over Turso when not open.*

### 14 · feat(desktop): the list shell lays tiles in a grid

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The shell and the card can draw a grid: `columnsFor` with a cap of three, the column gap, the selection box aligned to the top, `record-card.svelte`'s `tile` layout with its `heading`, and `Cell.Status`'s labelled form. No list turns it on yet. [[rules/interface]]'s *List presentation* and *Status presentation* say what the grid and the labelled status are.

Traces requirements 18, 19 and 22, and criteria 18 and 22.

- [x] `columnsFor` unit tests: one, two and three columns at their widths, never four, the gap counted. *Verified: `node --test list/tests/columns.test.ts list/tests/keyboard.test.ts` printed pass 33, fail 0; columns covers 1, 2, 3, never 4, and 600px giving 1 while 612px gives 2.*
- [x] `listRows` packs three to a row; `list/tests/keyboard.test.ts` moves across and down three columns in both directions. *Verified: the same run: keyboard.test packs three per row and moves across and down three columns in LTR and RTL.*
- [x] A thousand-record harness with columns draws fewer cards than records. *Verified: `vitest run src/lib/list src/lib/design/cell` printed 9 files, 44 tests passed; list-grid.svelte.test draws under 1000 cells for 1000 records, three per drawn row.*
- [x] The grid and its skeleton both carry the gap. *Verified: the same list-grid test finds `gap-3` and three columns on both the grid and the skeleton.*
- [x] A tile renders its heading, status, facts and the actions control, and both action routes still open the same acts. *Verified: design `vitest run record-card.svelte.test.ts` printed 15 passed: a tile shows heading, labelled status, fact with icon and the control, and the menu button and the right-click menu list the same acts.*
- [x] `Cell.Status` labelled shows the icon and the word; unlabelled is unchanged. *Verified: `design/cell/tests/status.svelte.test.ts` (in the 44 above): labelled draws icon and visible word; unlabelled keeps the sr-only word and its class list.*

### 15 · chore(desktop): the four cards are judged on real data

Blocked by: 14

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

A prototype of the tenant, complex, unit and contract tiles, drawn on the development workspace's real records through the live queries, in Arabic and English, light and dark, at the widths that give one, two and three columns, fixes each concept's `recordHeight` and what each card holds. The finding is recorded as evidence and the heights in the plan are corrected.

Traces requirements 18 and 19, and criterion 19.

- [x] `evidence/prototypes/the-cards-on-real-data.md` records each card's content and height, with screenshots in both languages and appearances. *Verified: the commit adds `evidence/prototypes/the-cards-on-real-data.md` with 24 screenshots (three columns at 1300 in en and ar, light and dark; two at 1000 and one at 640 in en-light and ar-dark) plus the rejected unit tile, and the human's verdict on units verbatim; every capture measured each tile's natural height at the fixed value.*
- [x] The plan's grid table carries the heights the prototype fixed. *Verified: the commit's plan diff changes only the grid table's height cells: tenant 144, complex 120, contract 184, unit 64 staying a row.*
- [x] The prototype code is deleted, not promoted. *Verified: `ls apps/desktop/src/lib/prototype/` in the run tree lists only `switcher.svelte`, unchanged, and `git status --short` is empty; the commit carries no source file.*

### 16 · feat(desktop): tenants are a grid of cards

Blocked by: 15

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The tenant directory draws tiles in the grid with the content and height ticket 15 fixed: the name, national id and phone with their icons, and a chip per non-zero contract status count with its word.

Traces requirements 18 and 19, and criteria 18 and 19 for tenants.

- [x] `tenant/component/card.svelte` has its own test: every fact has an svg, every status chip shows its word, no chip for a zero count, *no contracts* when all are zero. *Verified: `vitest run src/lib/tenant` printed 5 files, 21 passed; `card.svelte.test.ts` finds an svg and `leading-5` on every fact, chips reading `1 defaulted`, `2 active`, `3 fulfilled`, no chip for a zero count, and *no contracts* with its glyph when all are zero.*
- [x] The directory passes `recordMinWidth` and the fixed height; search, filter, sort, selection, transfer menu and empty states still pass their tests. *Verified: the same run: the directory test at width 1000 finds a three-column grid of `data-layout=tile` rows 144 px high; the builder's full desktop run printed 88 files, 711 tests passed, covering search, filter, sort, keyboard, selection, the transfer menu and empty states.*

### 17 · feat(desktop): complexes are a grid of cards, and units keep their rows

Blocked by: 15

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The complex directory draws tiles with the content and height ticket 15 fixed: a complex's location and its non-zero unit counts. A complex's unit directory keeps its compact rows (requirement 18, narrowed 2026-10-02 at the human's word: units are reached through their complex or contract, and a tile spends space a unit does not need); its row shows the unit's status with its word and its occupant, as the evidence of ticket 15 gives it, at the row height it has.

Traces requirements 18 and 19, and criteria 18 and 19 for complexes and units.

- [x] The complex card has its own test: every fact has an svg, no count of zero. *Verified: integrated on 16 with the card on the shared `Cell.Fact`, `vitest run src/lib/complex src/lib/tenant` printed 12 files, 54 passed; `complex/tests/card.svelte.test.ts` finds an aria-hidden svg on every fact, no count of zero, and the singular and Arabic forms for 1, 2, 3, 11 and 100.*
- [x] The complex directory passes `recordMinWidth` and the fixed height; the unit directory passes neither and stays one column of rows, its status showing its word; both lists' behaviour still passes its tests. *Verified: the same run: the complex directory test finds `[data-layout=tile]` at `RECORD_TILE_MIN_WIDTH` and 120; the unit directory test at 1200px finds no tile and the words vacant and occupied in `[data-status-labelled]`; desktop `pnpm run check` printed 0 errors.*

### 18 · feat(desktop): contracts are a grid of cards that name their units

Blocked by: 15

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

Contracts draw as tiles wherever they are listed (the directory, a tenant's contracts, a unit's contracts), with the content and height ticket 15 fixed, and each card names the units the contract holds, read through `contract_unit` and gated on unit view.

Traces requirements 18 and 19, and criteria 18 and 19 for contracts.

- [x] `contract.getMany` returns the units' names, empty without unit view; its router test covers both. *Verified: `node --test contract/directory/tests/router.test.ts` printed pass 35, fail 0: names in numeric order, `[]` for a contract with none, one row per contract, and the `unitNames` key left off without unit view (absent rather than empty, as `tenantName` and `paymentCount` already are).*
- [x] `contract/component/record.svelte` as a tile: status with its word, every fact with an svg, payments only above zero, the units named. *Verified: integrated on 16 with the card on the shared `Cell.Fact`, `vitest run src/lib/contract` printed 9 files, 40 passed: the labelled status, an svg on every fact, units reading Room 2, Room 10, no payment count at 0 and 1 reading 1 payment.*
- [x] The three surfaces pass `recordMinWidth` and the fixed height; the rank filter and the other list behaviour still pass. *Verified: the same run covers the directory, tenant-contracts and unit-contracts surfaces passing `RECORD_TILE_MIN_WIDTH` and `CONTRACT_TILE_HEIGHT` (184) and the rank filter; desktop `pnpm run check` printed 0 errors.*

### 19 · feat(desktop): the ledger says how each payment was made

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

Ledger rows become two lines as the plan's *The ledger* gives them, with a glyph per method, and the method labels move into one shared map used by the ledger, the payment's details and its form.

Traces requirement 20 and criterion 20.

- [x] A payment with method, reference and note shows all three, with the method's glyph and word; one without shows date and amount alone. *Verified: `npx vitest run src/lib/payment` printed 8 files, 41 tests passed; the new ledger test finds the method word, its aria-hidden svg, the ltr reference and the note, and a bare row with no `[data-payment-how]` and no svg.*
- [x] Month headers and totals are unchanged; the period filter and sort still pass. *Verified: the same test finds two month-total headers for two months; `node --test payment/tests/router.test.ts selection/tests/router.test.ts` printed pass 35, fail 0.*
- [x] `payment/component/details.svelte` and `form.svelte` read the shared map; no second copy remains. *Verified: `grep -rnE 'methods\.(cash|bankTransfer|cheque|ejar)|methodLabel =' src` outside i18n and tests finds only `payment/method.ts`; details, form and receipt import it.*

### 21 · feat(desktop): a settings section is a grid of cards, and its detail folds

Blocked by: 06, 09, 10, 13, 22

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

Every settings section draws its groups as cards in a grid rather than one linear column, as the plan's *The section is a grid of group cards* gives it: `settings-grid.svelte`, `settings-group.svelte`'s `span` and its title and footer inside the card, and each of the four sections on the grid with the spanning groups the plan names; and `settings-row.svelte`'s `details`, an expander on the `collapsible` primitive, used for exactly the rows the plan's *Detail that few readers need folds under its row* names. Added mid-run at the human's word of 2026-10-02, and widened the same day by their words "the tabs remain the same but each section ... everything is a card": every tab's content is the cards the plan's *Everything in a tab is a card* names, components chosen by the context ticket 22 writes.

Traces requirement 1 and criterion 1 as revised on 2026-10-02.

- [x] A component test in `packages/design/src/lib/block/tests/` renders a grid of three groups, one spanning, and finds the spanning group marked to span both columns, the others not, and every group's title and footer inside its card. *Verified: design `vitest run src/lib/block/tests` printed 17 files, 120 passed, including `settings-grid.svelte.test.ts` (a spanning group marked to span both columns, the others not) and `settings-group.svelte.test.ts` (title and footer inside the card).*
- [x] `app/tests/settings-area.svelte.test.ts` finds each section's groups inside one `settings-grid`, the groups the plan names marked as spanning, and the ending groups last in source order. *Verified: desktop `vitest run app/tests/settings-area.svelte.test.ts` printed 48 passed: each tab's cards inside one `settings-grid`, the plan's groups spanning, the ending groups last in source order.*
- [x] Every card has its header inside it (title and line), rows with their meta line under the name, and its ending acts after a separator in the error tone on the act alone; the directories are not boxed. *Verified: the same area run checks every card's header inside it, rows with the meta line under the name, end acts after a separator in the error tone on the act alone, and the directories unboxed; seen so in the screenshots.*
- [x] Screenshots of the running app on real data, all four sections, English and Arabic, light and dark, at a width giving two columns and one giving one, are attached under `evidence/prototypes/` and the look is judged against [[rules/interface]]'s *The visual reference*. *Verified: 40 PNGs under `evidence/prototypes/settings-as-cards/`: all four tabs, en and ar, light and dark, at 1400px (two columns of 480) and 960px (one of 630), organization with its foot; taken over CDP in the human's running app on real data; four faults found on the first look (directory spacing, leaving lines, cut meta lines, paths in Arabic) were fixed before the final set.*
- [x] A component test finds a row with `details` closed by default with its value and control visible, the chevron's `aria-expanded` and `aria-controls` tied to the detail, opened by Enter and Space, and no animation under reduced motion; a row in a group's `end` takes no `details`. *Verified: the design block run above includes the details tests (closed by default with value and control visible, `aria-expanded` and `aria-controls`, Enter and Space, no `details` in an end) and `reduced-motion.svelte.test.ts`.*
- [x] The area test finds the four folded rows the plan names, and finds the sync state word, a problem callout, the machines list and every `end` act outside any collapsed region. *Verified: the area run (48 passed) finds the four folded rows and finds the sync state word, a problem callout, the machines list and every end act outside any collapsed region.*
- [x] [[rules/interface]] says a settings section is a grid of group cards, and when detail folds under a row. *Verified: read rules/interface: a *Settings section* section (line 163) says a settings section is a grid of group cards and when detail folds under a row; `validate.mjs` reported no failures.*

### 22 · docs(aep): a context says which component shows what

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

Added mid-run at the human's word of 2026-10-02: "what it seems to me is that you struggle on what ui primitive components or type to use in what place; so i want you to categorize the usage of each of the package/desgin components and when based on a reasrch on these types of components then create a context in aep here to point to what to use on ui desgin and make it an instruciton for you when you choose a compnent ot show data or actions in the app".

Every primitive in `packages/design/src/lib/primitive/` and every block in `packages/design/src/lib/block/` (and the app's own cells in `apps/desktop/src/lib/design/cell/`) is categorised by what it is for (showing data, showing status, taking an action, choosing a value, entering text, disclosing detail, interrupting, guiding, navigating, laying out), with when to use it, when not to, and the nearest alternative, grounded in cited research on what each kind of component is for in established design systems. The result is a context the agent reads before choosing a component, and the interface rule makes reading it binding.

Traces the human's request of 2026-10-02 (requirement 1 as widened that day, and requirement 22).

- [x] `evidence/research/what-each-kind-of-component-is-for.md` cites primary sources (at least Apple's HIG, Material 3, Microsoft Fluent 2, shadcn/ui and Radix docs, and two of IBM Carbon, Shopify Polaris, Atlassian, GOV.UK) for each kind of component the package holds. *Verified: read `evidence/research/what-each-kind-of-component-is-for.md`: Apple HIG (28 pages), Material 3, Fluent 2, shadcn/ui and shadcn-svelte, Radix and bits-ui, Carbon, GOV.UK and Atlassian, each kind of component with a finding; Polaris recorded as not checked (its component pages redirect).*
- [x] `.aep/contexts/desktop/components.md` exists with `paths` over the design package, the cells and every `.svelte` file in the app, and a `use-when` naming the choice of a component to show data or take an action; it names every primitive and block in the package (a check script or test lists the folders and finds each named), each with its category, when to use, when not to, and the alternative. *Verified: `.aep/contexts/desktop/components.md` carries the briefed `paths` and `use-when`; `node --test src/tests/components-context.test.ts src/tests/governance.test.ts` printed pass 6, fail 0, the first listing the primitive and block folders and finding every one named (34 primitives, 22 blocks, 11 cells).*
- [x] It carries a decision table from need to component (a value to set, a status to read, a list of records, detail few need, an act that ends something, a short choice of two to five, and so on), and each row names the component this repository already uses for it, with one file where it is used. *Verified: read the decision table: 27 rows from need to component, each naming the component in use and one file.*
- [x] [[rules/interface]] says a component is chosen by that context, and the context points back to the rule for look and placement; `node .aep/scripts/validate.mjs` passes and the index is regenerated. *Verified: `grep` finds the binding paragraph at rules/interface line 37, the context points back to the rule for look and placement; `validate.mjs` printed 562 artifacts checked, no failures, after `index.mjs`.*

### 23 · feat(desktop): a machine is signed out from its row's menu

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

Converge round one, gap A, decided by the human on 2026-10-02 ("Move it off the rows"). Each other machine's row in the account's machines card carries the record menu (the components context's *a secondary act on a record*) holding *sign out this machine*, confirmed as today and naming the machine; a machine that has not run this version shows it refused with its reason, and *sign out all other machines* stays the one error-tone act, last in the card.

Traces requirements 2 and 10 as decided 2026-10-02, and criteria 2 and 10.

- [x] `machines.svelte.test.ts`: no row carries an error-tone button; each other machine's row has a menu control named for it whose item signs it out after the confirmation naming it; this machine's row has no sign-out; a not-updated machine's item is refused with its reason. *Verified: `vitest run organization/session/tests/machines.svelte.test.ts app/tests/settings-area.svelte.test.ts` printed 2 files, 57 passed: no row button in the error tone, a menu named for each other machine whose sign out confirms naming it and ends it, no menu on this machine's row, and a not-updated machine's entry refused with its reason.*
- [x] The area test finds *sign out all other machines* the only error-tone act in the machines card, and last. *Verified: the same run: the area test finds the only error-tone row in the machines card is the last, *sign out all other machines*, with one destructive button in the card.*

### 24 · fix(desktop): a machine signed out on its own cannot act before its next heartbeat

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

Converge round one, gap B. `acting_row` checks the epoch alone, so a machine ended by `end_machine` can still take organization acts after a pull until its next heartbeat. The act path refuses once this machine's own sign-out count is past its acknowledged mark, as the heartbeat and resume already do, and sends it to the wall.

Traces requirement 10 and criterion 10.

- [x] A Rust test: B ended by A, B pulls, then an organization act on B is refused as signed out elsewhere before any heartbeat, and B reaches the wall; an act on A and on a third machine still runs. *Verified: the run tree's `cargo test -- --test-threads=1` over 24 integrated includes `a_machine_signed_out_on_its_own_is_refused_its_next_act_and_walled`: with no heartbeat, B's act after A's `end_machine` is refused with `SessionsEnded` and B reaches the wall (session and replica dropped, key forgotten, `signed_out_elsewhere`), acts on A and C still run; disabled, the builder saw it fail.*
- [x] `cargo test` passes. *Verified: the same run printed 669 passed, 0 failed, 11 ignored; `cargo fmt --check` exited 0.*

### 25 · fix(desktop): a workspace that is not open exports its units' derived status

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

Converge round one, gap C. Ticket 12 made a contract's status derived at read for a workspace that is not open; the unit sheet still exports the stored status, which can be stale in the same way. The unit sheet derives through `unitStatuses` when the workspace is not open, as the contract sheet does.

Traces requirement 15 and criterion 15.

- [x] `transfer/tests/router.test.ts`: a unit whose stored status is stale in a workspace that is not open exports its derived status; the open workspace's export is unchanged. *Verified: `node --test transfer/tests/router.test.ts` printed pass 24, fail 0; "a unit whose stored status went stale exports the status it derives now" (failing before the fix with A1 vacant, A2 occupied) exports south's A1 occupied and A2 vacant, leaves south's stored values stale, and north's open export keeps the stored value.*

### 26 · fix(desktop): every ending act's confirmation says what brings it back

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

Converge round one, gap D, and two stale strings. Requirement 2 asks each confirmation to state what ends and whether anything brings it back: forget the Turso account (reconnecting with the Turso consent brings it back) and sign out all other machines (each signs in again with the password) say so in English and Arabic. `standing.reconnectBelow` no longer says *the block below*, which a grid does not guarantee, and the area's comment naming a transfer beneath the workspaces directory is corrected.

Traces requirement 2 and criterion 2.

- [x] The forget and sign-out-all confirmations each name what brings it back, in both locales; their tests read the sentence. *Verified: `node --test i18n/tests/organization.test.ts` passes, reading in en and ar that reconnecting the Turso account brings it back and that the password signs each other machine in again; the turso-account, machines and area component tests read the new en sentences.*
- [x] No string or comment refers to a block below or a transfer beneath the directory. *Verified: `grep -rniE 'block below|transfer beneath' apps/desktop/src` outside the generated types printed 0 lines; `reconnectBelow` became `reconnectOnAccount`.*

### 27 · docs(aep): the rules, contexts and references say what was built

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

Converge round one, gap F: the statements the effort falsified are corrected in the effort. [[rules/interface]]'s *List presentation* describes the tenant (144) and contract (184) tiles beside the complex tile; *Search* no longer names a transfer beneath the workspace cards; *Loading* describes the settings skeleton as it is. [[contexts/desktop/organization]] says the transfer procedures answer for a named workspace through `permittedIn`, and with [[contexts/desktop/remote-sync]] describes one machine's sign-out (`machine_sign_out`, the acknowledged mark, the resume, heartbeat and act checks). [[references/shadcn-svelte]] records that CLI 1.7.0's `add <x> -y` prompts over an existing dependency and defaults to overwriting it, and the family count in it and [[rules/frontend]] is the folder count.

Traces requirement 22 and criterion 22.

- [x] Each statement above reads as built, with file and line quoted in the commit body. *Verified: the commit body quotes each correction with file and line: interface List presentation (278-309, tenant 144, contract 184, complex 120, Cell.Fact, units as rows), Search (332-333), Loading (1074-1075); organization context 157-163 (permittedIn, databaseOf) and 360-377 (one machine's sign-out); remote-sync 150-156; shadcn-svelte reference 7-8, 37-45, 133-138 and frontend 53-54 (34 families, the folder count); plan 160 and 217 (the row menu, dated).*
- [x] `node .aep/scripts/validate.mjs` passes and the index is regenerated. *Verified: `node .aep/scripts/validate.mjs` printed 567 artifacts checked, no failures; `index.mjs` ran.*

### 28 · fix(desktop): the act gate knows its machine and its member

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

Review round one, correctness. Two holes in ticket 24's act gate, each open only until the next heartbeat: (1) the session an owner gets by connecting to an existing organization (`setup/connect.rs`, `signing_in` with an empty `machine_id`) carries no machine id, so `ended_alone` always answers false and that machine acts after being signed out alone; (2) `open_session` raises the session's sign-out number with the record's acknowledged mark even when the record names the previous member, so a member who signs in where another was signed out alone can act after their own machine is ended. Also, defensively, `remote::batch` refuses a statement carrying transaction control, as `remote::query` does.

Traces requirement 10 and criterion 10 (and 15 for the batch).

- [x] A Rust test: an owner connected to an existing organization on B, B signed out alone from A, B pulls; B's next act is refused and walls before any heartbeat. *Verified: the run tree's `cargo test -- --test-threads=1` over 28 integrated includes `an_owner_connected_on_the_account_is_refused_its_next_act_once_signed_out_alone` (B refused with `SessionsEnded` and walled, A still acts); the builder saw it panic without the fix.*
- [x] A Rust test: member X signed out alone on M twice, X signs out, Y signs in on M; Y's other machine ends M; M's next act is refused before any heartbeat. The record's mark is used only when it names the signing-in member. *Verified: the same run includes `a_member_signed_in_where_another_was_signed_out_alone_is_refused_after_their_own` (Y's session opens at 0, not X's 2; M refused and walled after Y's machine ends it); it failed without the fix.*
- [x] A Rust test: a `workspace_batch` carrying `COMMIT` (or `BEGIN`, `ROLLBACK`) in a step is refused with nothing sent. *Verified: the same run includes `a_batch_with_a_step_that_opens_or_closes_a_transaction_is_refused_with_nothing_sent` (COMMIT, begin, ROLLBACK each `InvalidInput`, the request count unchanged).*
- [x] `cargo test` passes; `cargo fmt --check` clean. *Verified: the same run printed 672 passed, 0 failed, 11 ignored; `cargo fmt --check` clean.*

### 29 · fix(design): a settings row carries its own menu

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

Review round one, standards. Ticket 23 built the machines card's row menu from `primitive/dropdown-menu` and `primitive/tooltip` by hand, and exported the record card's internals (`recordMenuControl`, `asEntry`, `unavailableEntry`, `unavailableLook`) to do it, against [[contexts/desktop/components]]'s *A block before a primitive*. The row menu becomes a block concern: `block/settings-row.svelte` takes the row's acts and draws the quiet menu control and its entries (refused entries with their reason) itself, sharing what the record card draws through one place inside the design package, so the record card's internals stay private and the machines card draws the block. [[contexts/desktop/components]] names the case (the settings row's menu, one or more entries, a secondary act on a row of a growing list).

Traces requirements 2, 10 and 22 as decided 2026-10-02, and criteria 2, 10 and 22, with the components context.

- [x] `machines.svelte` imports no primitive menu or tooltip; it passes the row's acts to `settings-row`. *Verified: `grep -cE 'dropdown-menu|tooltip' machines.svelte` printed 0; the card passes `menu={menuOf(machine, name)}` to `SettingsRow`.*
- [x] `record-card.svelte` exports nothing beyond what it exported before ticket 23, or what it shares lives in one internal module of the design package that both blocks import. *Verified: `git diff 8842531b fdb63350 -- record-card.svelte` adds no export; the shared helpers and menu live in the internal `packages/design/src/lib/record-menu.svelte`.*
- [x] A design component test: a settings row given acts draws a menu control named for the row, its entries, and a refused entry with `aria-disabled` and its reason; the machines and area tests still pass. *Verified: design `vitest run settings-row.svelte.test.ts record-card.svelte.test.ts` printed 18 passed (control named for the row, entries in order, a refused entry with `aria-disabled` and its reason); desktop machines and area tests printed 57 passed.*
- [x] `contexts/desktop/components.md` names the settings row's menu in its dropdown-menu row, its *A block before a primitive* paragraph and its need table; `validate.mjs` passes and the index is regenerated. *Verified: read components.md: the settings row's menu in the dropdown-menu row, *A block before a primitive*, the settings-row row and a new need row; `validate.mjs` printed 569 artifacts checked, no failures.*

### 30 · fix(desktop): a sign-in reads the sign-out count it has just pulled

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

Review round two, correctness, two low findings the human chose to fix on 2026-10-02 ("Fix both now"). (1) A password sign-in at the wall (`session/command.rs` calling `join::admit` before `store.pull()`) reads this machine's `machine_sign_out` count from the replica as it last pulled, so a machine signed out alone and then signed in again by its password opens under a stale mark and is walled once more on its first act; the sign-in acknowledges the count as Turso holds it. (2) A record written before effort 828 with no `machine_id` resumes into a session with an empty id; `machine_registered` draws the id into the record but never into the session, so the act gate stays silent until the heartbeat; the session takes the id the record is given.

Traces requirement 10 and criterion 10.

- [x] A Rust test: X signs out on M by hand, X signs M out alone from A, X signs in on M with the password; X's first act on M runs and M stays signed in across the next heartbeat. It fails without the fix. *Verified: the run tree's `cargo test -- --test-threads=1` over 30 integrated includes `a_sign_in_acknowledges_a_sign_out_alone_its_own_pull_brought` (the session opens under the pulled count; with the read before the pull the builder saw it fail, "the session opened under 0"); `admit` discards a failed pull, so an offline sign-in still opens.*
- [x] A Rust test: a record with an empty `machine_id` resumes, the machine is drawn its id, then it is signed out alone from another machine; its next act is refused and walls before any heartbeat. It fails without the fix. *Verified: the same run includes `a_session_resumed_before_its_machine_had_an_id_is_refused_once_signed_out_alone` (failing without the replica.rs change, "M acted after it was signed out on its own").*
- [x] `cargo test` passes; `cargo fmt --check` clean. *Verified: the same run printed 674 passed, 0 failed, 11 ignored; `cargo fmt --check` clean.*

### 31 · feat(desktop): the settings cards stand in one column, and only an act is red

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The human's walk of 2026-10-02 (requirement 1 as revised that day). Every settings tab draws its cards one under the next in a single column, no two-column grid; the cards themselves stay as built. In a card's ending rows only the act's button takes the error tone; the row's glyph and name are neutral, everywhere a settings row ends something (sign out, forget, remove, disconnect, delete). The diagnostics card folds nothing: the log folder's full path is its meta line, and reveal is an icon-only button named by a tooltip (the components context's icon control with its words). The appearance row carries no sentence of explanation under it; the choice explains itself, and *system* says what it follows in its own tooltip.

Traces requirement 1 and 2 as revised 2026-10-02, and criteria 1 and 2.

- [x] The area test finds each tab's cards in one column (no two-column grid at any width) in source order. *Verified: integrated on 32, desktop `vitest run` printed 90 files, 765 passed; the area test finds every tab's cards in one column in source order, with no grid columns, container query or spans; the design column test passes (design block tests 123 passed).*
- [x] In every ending row of the area, the row's glyph and name carry no destructive colour and its button does; the design row test pins it. *Verified: the same run: a new area test walks every ending row in all four tabs, finding no destructive class on glyph or name and one red element per row, its button.*
- [x] The diagnostics card has no collapsible; its reveal is an icon button whose accessible name and tooltip say open log folder. *Verified: the same run: diagnostics has no fold or chevron, the whole path is its meta line, and reveal is an icon button whose name and tooltip read open log folder.*
- [x] The general tab shows no explanation sentence under language and appearance; the *system* choice has a tooltip saying what it follows, in both locales. *Verified: the same run: no explanation sentence under language and appearance, and *system* carries a tooltip in en and ar without overwriting its pressed state.*
- [x] Added by the human the same day ("also for the check for updates button needs to be just hte icon and the unkown needs to be not their in the update version"): *check for updates* is an icon button named by its tooltip, and the available-version row draws no *unknown*. *Verified: the same run: check for updates is an icon button with its tooltip, and the available-version row shows no value and no unknown before a check, then 0.15.0 once a check finds it.*
- [x] [[rules/interface]]'s *Settings section* and [[contexts/desktop/components]] say one column and the act-only tone; `validate.mjs` passes. *Verified: read rules/interface *Settings section* (one column, the button alone red, three folding rows, the icon control, no stand-in value) and the components context rows; `validate.mjs` printed no failures; desktop `pnpm run check` 0 errors.*

### 32 · feat(desktop): members are a grid of cards that say more

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The human's walk of 2026-10-02: "the members grid record needs to be a grid of 3 columns or 2 like the other records shows more data better". The organization tab's members directory lays its members as tiles in the list's grid (`columnsFor`, `RECORD_TILE_MIN_WIDTH`, up to three across), each a record card in the tile layout with its avatar, username, role badge and the facts a member has (whether a password is set, how many machines are signed in, how many workspaces they hold, and anything else the member read already answers), each fact with its glyph through `Cell.Fact`, at a fixed height that holds in Arabic. The member's acts and its sheet stay as they are. The roles directory keeps its rows.

Traces requirement 1 as revised 2026-10-02, and requirements 18 and 19.

- [x] A member card test: avatar, username, role badge, and every fact with an svg and its word; no count of zero. *Verified: `vitest run organization/member app/tests/settings-area.svelte.test.ts` printed 6 files, 175 passed; `member/tests/card.svelte.test.ts` finds the avatar, username, role badge, every fact with its svg and word (password, signed in or not, workspaces, joined), no zero drawn, and the Arabic forms for 1, 2, 3, 11, 100. The read answers whether a member is signed in, not how many machines, so the card says signed in or not (a count needs a roster change the ticket rules out).*
- [x] The members directory passes `recordMinWidth` and its fixed height; at width 1000 it lays three across; its search, sort, selection, acts and sheet still pass their tests. *Verified: the same run: the grid test at width 1000 finds three columns at `RECORD_TILE_MIN_WIDTH` and `MEMBER_TILE_HEIGHT` (188); search, sort, selection, acts and sheet tests pass.*

### 33 · feat(desktop): a workspace card says more and looks better

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The human's walk of 2026-10-02: "the workspaces grid card needs to be more informative and better looking". The workspace tile is redrawn as a record card in the tile layout at the same standard as the tenant, complex and contract cards: a glyph tile and the name on its heading with *open on this machine* as a badge, then facts through `Cell.Fact` with their glyphs (the members, shown as a small avatar stack with the count; the reader's access; and what else the workspace read already answers or can derive without a schema change, such as when it was made or its record counts where readable for the open workspace), at a fixed height that holds in Arabic. Its acts stay as they are.

Traces requirements 16 and 19, and criteria 16 and 19.

- [x] The directory test finds on each card its name, the open badge on the open one only, the member avatar stack with its count, the access word, and every fact with an svg; no count of zero. *Verified: integrated on 31 and 32 (the organization strings merged by hand: 32's member card strings kept, 33's `workspaceMade` added), desktop `vitest run` printed 90 files, 774 passed and node tests 1488 passed; the directory test finds the name, the open badge on the open card only, up to three member initials with the count, the access word, created {date}, every fact with an svg, and no line for a count of zero.*
- [x] The directory passes `recordMinWidth` and its fixed height; acts, export and import still pass their tests. *Verified: the same run: the directory lays 3, 2 and 1 across at 1000, 620 and 500px at `RECORD_TILE_MIN_WIDTH` and `WORKSPACE_TILE_HEIGHT` (174); acts, export and import tests pass; Rust `cargo test` 674 passed with the session's `created_at`; `pnpm run check` 0 errors.*

### 34 · feat(desktop): the update and folder icons move, and the seal is its own control

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The human's walk of 2026-10-02, verbatim: "the icon of update check needs to be rotating with anitmion while checking and the open log the folder icon needs to be look like it opend when clicked with animtion", and "the replace image button of seal; it should be the preview show if clicked it opens file system to replace it". The updates card's icon-only check button turns its `refresh-cw` glyph while a check runs (and stops when it answers); the diagnostics card's icon-only reveal shows a closed folder that opens (`folder` to `folder-open`, with a short transition) when pressed; both follow the motion tokens and do not move under `prefers-reduced-motion` (the glyph state still changes, without animation). The organization's signature or seal card drops its *replace image* button: the preview is itself a button, named for replacing the image, that opens the system's file picker; with no image yet, the same place is an empty preview that chooses one. Remove stays as the card's ending act.

Traces requirement 1 as revised 2026-10-02, and requirements 5 and 21.

- [x] A test: while a check is pending the check button's glyph carries the spin animation and `aria-busy`, and none once it answers; under reduced motion it carries no animation class. *Verified: `vitest run settings/tests/icon-motion.svelte.test.ts organization/tests/mark.svelte.test.ts`: the check glyph carries the spin and the button `aria-busy` while pending, none once answered, and no animation class under reduced motion.*
- [x] A test: pressing reveal swaps the closed folder for the open one with its transition, and under reduced motion swaps without one; the design package's motion test passes. *Verified: the same run: pressing reveal crosses the closed folder to the open one with its transition, and under reduced motion swaps with none; the design motion test and the desktop motion scan pass.*
- [x] A test: the seal card has no *replace image* button; its preview is a button whose accessible name says it replaces the image and which opens the file picker; with no image the empty preview chooses one; remove is still the confirmed ending act. *Verified: the same run: no replace image button; the preview is a button named replace image (choose image when empty) that opens the picker; remove is still the confirmed ending act.*

### 35 · docs(aep): the plan and the rules follow the human's walk

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The documents the walk's tickets (31 to 34) left behind are corrected: plan.md's *Everything in a tab is a card*, *The section is a grid of group cards* and *Detail that few readers need folds under its row* describe one column, the button alone red, three folding rows and the icon controls, with a dated note; [[rules/interface]]'s *List presentation* names the member tile (188) and the workspace tile (174) beside the others; the motion of the two glyphs and the seal's preview as its own control are where [[rules/interface]] and [[contexts/desktop/components]] would look for them.

Traces requirement 22 and criterion 22.

- [x] Each statement above reads as built, with file and line quoted in the commit body. *Verified: the commit body quotes each correction: plan.md 136, 172, 191, 212, 230, 238, 253 (dated notes, old text kept); rules/interface 187 (the two glyphs' motion, the seal's preview), 297 and 315 (member tile 188, workspace tile 174); components context 184 (two need rows); and, at integration, rules/frontend's *Motion* no longer calls the way in reducesMotion's one reader.*
- [x] `node .aep/scripts/validate.mjs` passes and the index is regenerated. *Verified: `node .aep/scripts/validate.mjs` printed 575 artifacts checked, no failures; `index.mjs` ran.*

### 36 · feat(desktop): the organization stamp is removed from its own picture

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The human's walk of 2026-10-02, verbatim: "the remove singtaure or seal section of the singtaure ore seal; needs to be integrated in into the parto f the iamge not a sapreate thing maybe a button or a thilng; also it should be named the section not "signature or seal" it should be "orgnizations stamp" or thing like that". The organization tab's signature-or-seal card is named *organization stamp* (Arabic *ختم المؤسسة*) in its title and wherever the app names it (the command menu, confirmations, receipts' wording that names the thing, the strings). Its separate remove row goes: removing is a small icon button on the stamp preview's corner (`trash-2` or `x`), in the error tone on the button alone, named by its tooltip, confirmed as today. The preview stays the control that replaces the stamp; with no stamp there is no remove button and the empty preview chooses one.

Traces requirement 1 as revised 2026-10-02, and requirements 2 and 5.

- [x] The card's title reads organization stamp in English and its Arabic in Arabic, and no string the user meets still says signature or seal; the i18n tests pass. *Verified: `node --test src/lib/i18n/tests/*.test.ts` printed pass 29, fail 0; `mark.svelte.test.ts` finds the title organization stamp and ختم المؤسسة, and no card text, label or string saying signature, seal or توقيع.*
- [x] A test: the card has no remove row; the preview carries a remove icon button named by its tooltip, red on the button alone, opening the confirmation; with no stamp there is none; pressing the preview still opens the picker. *Verified: `vitest run organization/tests/mark.svelte.test.ts app/tests/settings-area.svelte.test.ts` printed 63 passed: no remove row; a round `trash-2` button on the preview's corner, red alone, labelled and tooltipped remove organization stamp, opening the confirmation; none with no stamp; the preview still opens the picker.*
- [x] [[rules/interface]] and [[contexts/desktop/components]] say the stamp's remove sits on its picture; `validate.mjs` passes. *Verified: read rules/interface (*Settings section*, the stamp's remove as the one ending act that sits on its picture) and the components context's new row; `validate.mjs` printed no failures; desktop check 0 errors.*

### 37 · feat(desktop): a member card shows its facts as four tinted fields

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The human's walk of 2026-10-02, verbatim: "i like the information showen an d the icons on the members card in the org section; but the way their shown the place they are on; mabye there should be  on the card grid of tintied 4 filieds and thier icons and text on it thigns like that do your best desgin". The member card (ticket 32) keeps its heading (avatar, username, role badge) and its information, and lays the four facts as a 2 by 2 grid of tinted fields: each field a softly tinted rounded tile holding its glyph, a small muted label (password, machine, workspaces, joined) and the value under it (set or not yet; signed in or none; the count, or none; the date). The two facts that appear only when they apply (permissions of their own, offered the organization) sit as small badges at the card's foot. The fixed tile height is recomputed so English and Arabic hold it. The agent makes the design call (tint, spacing, type sizes) by [[rules/interface]]'s visual reference and [[contexts/desktop/components]].

Traces requirement 1 as revised 2026-10-02, and requirement 19.

- [x] The member card test finds four fields in a two-column grid, each with an svg, a label and a value, in both locales; the conditional facts as badges only when they apply; no count of zero drawn as a figure. *Verified: integrated on 36, `vitest run src/lib/organization app/tests/settings-area.svelte.test.ts` printed 24 files, 435 passed; the member card test finds four fields in a two-column grid, each with an svg, a name and a value, in en and ar; the conditional facts as badges only when they apply; a zero drawn as none.*
- [x] `MEMBER_TILE_HEIGHT` is recomputed and the directory's grid, search, sort, acts and sheet tests pass. *Verified: the same run: `MEMBER_TILE_HEIGHT` 228 and the directory's grid, search, sort, acts and sheet tests pass; i18n tests pass 29; check 0 errors.*
- [x] [[rules/interface]]'s *List presentation* describes the member tile as built; `validate.mjs` passes. *Verified: read rules/interface *List presentation*: the member tile as built; `validate.mjs` printed no failures.*

### 38 · feat(desktop): leaving holds the Turso account, and a button says its act without a repeated glyph

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The human's walk of 2026-10-02, verbatim: "maybe i find it odd using the same icon of the sectio ntitle and descripto in the action button; espclillly on the leaving section hand over owenrhips should be named transfer ownership and the button should be transfer and in red and without icon the same for disconnect and delete without the icon; also i find it odd mutliple things change the org; the leavilng section the turso account section all feels odd and the same thing meabye tusro account section shoud'nt be there since disconnect this meachine does the same from what i understand; also i like that the roles are orderd cards but the looks of them and not using icons feels odd they should match the cards that use icons ad badges like the members card"; then "the sync button should be the icon only with tooltip maybe"; and, asked about the Turso card, "Fold it into Leaving". (1) No settings button repeats the glyph its row or card already shows: a row's control is words alone, or an icon alone named by a tooltip, never the row's own glyph again (this binds every tab; [[rules/interface]] and [[contexts/desktop/components]] say so). (2) The leaving card: *hand over ownership* is renamed *transfer ownership* (Arabic to match) and its button reads *transfer*, red, no glyph; *disconnect this machine* and *delete organization* have red text buttons, no glyph. (3) The Turso account card goes: in the leaving card, for an owner, a Turso account row states connected on this machine or not held here (with *reconnect*), and *forget Turso account* is a red act there, confirmed as today. A member's leaving card is unchanged but for the button words. (4) The sync card's *sync* control is an icon button named by its tooltip, its glyph turning while a sync runs and still under reduced motion, as the update check's does (ticket 34).

Traces requirement 1 as revised 2026-10-02, and requirements 2, 13 and 14.

- [x] The area test walks every settings card and finds no button whose glyph is its row's or card's own glyph. *Verified: integrated on 36, 37 and 39, desktop `vitest run` printed 92 files, 793 passed; the area test "no button in the area repeats its row's or its card's glyph" walks all four tabs, owner and member, and failed when the builder put the unplug glyph back on disconnect.*
- [x] The leaving card reads transfer ownership with a red text *transfer*, and red text disconnect and delete, in both locales; the transfer still opens the offer form, refused with its reason where nobody can take it. *Verified: the same run: "an owner leaves by the transfer" and "the transfer reads in arabic" pass; the offer form opens, refused with its reason where nobody can take it.*
- [x] There is no Turso account card; an owner's leaving card holds the Turso row (connected, or not held with reconnect) and forget, confirmed; a member's has neither. *Verified: the same run: no Turso account card; the owner's leaving card holds the Turso row, transfer, forget (confirmed), disconnect, delete; a member's holds disconnect alone (`turso-account.svelte.test.ts` too).*
- [x] Sync is an icon button named by its tooltip, its glyph spinning with `aria-busy` while a sync runs and not under reduced motion. *Verified: the same run: `standing.svelte.test.ts` finds `aria-busy` and the spin while a sync runs and a still glyph under reduced motion; the area test finds the sync tooltip.*
- [x] [[rules/interface]] and [[contexts/desktop/components]] say all of this; `validate.mjs` passes. *Verified: read rules/interface *Settings section* (merged by hand with ticket 36's stamp paragraph) and the components context; `validate.mjs` printed 579 artifacts checked, no failures; node tests 1489 passed; check 0 errors.*

### 39 · feat(desktop): roles are cards like the members, in their order

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The human's walk of 2026-10-02 ("also i like that the roles are orderd cards but the looks of them and not using icons feels odd they should match the cards that use icons ad badges like the members card"). The roles directory keeps its rank order and draws each role as a card matching the member card (ticket 37): a glyph tile (`shield`) and the role's name on the heading with a badge counting who holds it, then tinted fields with glyphs for what the role can do (what it may change, what it may read, the people acts it holds, how many members), at a fixed height that holds in Arabic, in the list's grid in rank order. Its acts and sheet stay as they are.

Traces requirement 1 as revised 2026-10-02, and requirement 19.

- [x] A role card test: glyph tile, name, holders badge, every field with an svg, a label and a value, in both locales; no zero drawn as a figure. *Verified: integrated on 37, desktop `vitest run` printed 92 files, 789 passed; `role/tests/card.svelte.test.ts` finds the shield tile, name, holders badge, and four fields (reads, changes, people, organization) each with an svg, a label and a value in en and ar, with no zero figure; the fields carry the member card's classes.*
- [x] The roles directory passes its fixed height and lays the cards in rank order; search, sort, acts and sheet tests pass. *Verified: the same run: the roles directory lays the cards in the grid in rank order at `ROLE_TILE_HEIGHT` (196); search, sort, acts and sheet tests pass; node tests 1489 passed; check 0 errors.*

### 40 · feat(desktop): every dangerous act asks first

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The human's walk of 2026-10-02, verbatim: "make sure deangours actions have confirmation dialog even in domain records deletes have confirmation dialong and dangours actions". Every act in the application that deletes, ends, removes, signs out, disconnects, forgets or transfers something opens a confirmation (the design package's `confirm-dialog` or `delete-dialog`) naming what ends and whether anything brings it back, before anything is written: the domain records' deletes (tenant, complex, unit, contract, payment) from every route that offers them (the card menu, the context menu, the record page, the command menu, a selection's bulk delete), and every settings act of that kind (workspace delete, member remove, role delete, withdraw an offer, transfer ownership, the sign-outs including signing this machine out, disconnect, forget Turso account, delete organization, remove the organization stamp). A guard keeps it so: every act declared destructive (by its tone or kind in the act declarations) is found to confirm.

Traces requirement 2 as revised 2026-10-02, and criterion 2.

- [x] A test enumerates every act the act declarations mark destructive, across every concept and the organization, and finds each one confirms before it runs; it fails if one is added without. *Verified: integrated, desktop `vitest run` printed 94 files, 820 passed, including `act/tests/dangerous-acts-ask.svelte.test.ts` (22 passed): every error-tone act in every `acts.ts` holds a declared confirmation and, run through its host, opens a dialog and writes nothing; it failed with withdraw reverted to run on the press; the act type refuses an error-tone act with no confirmation (svelte-check failed without one).*
- [x] Component tests: for each domain record delete, from the card menu and from a selection, cancelling the dialog deletes nothing and confirming deletes; signing this machine out now asks first. *Verified: the same run: `delete-hosts.svelte.test.ts` (11) and `selection-delete.svelte.test.ts` (5) find, for tenant, complex, unit, contract and payment, that cancelling deletes nothing and confirming deletes, from the card menu and from a selection; signing this machine out now asks first in settings and in the account menu.*
- [x] [[rules/interface]] says every dangerous act asks first, with no exception; `validate.mjs` passes. *Verified: read rules/interface *Delete and confirm*: every dangerous act asks first, with no exception; requirement 2 carries the dated revision; `validate.mjs` printed no failures; node 1484 and design 160 passed; check 0 errors.*

### 41 · refactor(desktop): a card's tinted field is one cell

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The human's word of 2026-10-03: "follow the tinted files and things like that in the reocrds cards of domain data". Before four cards take it, the tinted field the member card (ticket 37) and the role card (ticket 39) each draw becomes one shared cell, `Cell.Field` beside `Cell.Fact` (glyph, small muted name, value in the stronger weight, `bg-muted`, `rounded-lg`, `px-3 py-2`, fixed leading, an empty value muted, an optional tone only where a value is a state), and both cards draw it. No visible change.

Traces requirement 1 as revised 2026-10-03, and requirement 19.

- [x] `design/cell/field.svelte` exists with a component test (glyph, name, value, muted empty value, RTL); the member and role cards import it and carry no field markup of their own. *Verified: `vitest run design/cell organization/member organization/role` printed 13 files, 183 passed; `field.svelte.test.ts` covers glyph, name, value, the muted empty value, the status tone, the hooks and RTL; both cards import `Cell.Field` and keep no field markup of their own.*
- [x] The member and role card tests pass unchanged; the components context names `Cell.Field`. *Verified: the same run: the member and role card tests pass unchanged; `node --test src/tests/components-context.test.ts` printed 3 passed with the cell named; `validate.mjs` no failures.*

### 42 · feat(desktop): the tenant card takes tinted fields

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The human's word of 2026-10-03: "follow the tinted files and things like that in the reocrds cards of domain data". The tenant card is redrawn in the member card's family: its heading as today, then its facts (national id, phone) and its contracts by status as fields, the name and any badge on the heading, each a `Cell.Field`, in a grid two across; its declared height recomputed and exported. Acts, routes and list behaviour unchanged.

Traces requirement 1 as revised 2026-10-03, and requirements 18 and 19.

- [x] The tenant card test finds its fields as `Cell.Field`s with a glyph, a name and a value, in both locales, with no zero drawn as a figure. *Verified: `vitest run src/lib/tenant` passes: `card.svelte.test.ts` (9) finds national id (ltr), phone and contracts as `Cell.Field`s with glyph, name and value in en and ar, the tint and fixed leading, a chip per non-zero status with its word or a muted *no contracts*, and no zero figure.*
- [x] The directory passes the recomputed height, and its list tests (search, filter, sort, keyboard, selection, acts) pass. *Verified: the same run: the directory's grid lays rows at `TENANT_TILE_HEIGHT` (196); the builder's full run printed node 1484 and vitest 827 passed; check 0 errors.*

### 43 · feat(desktop): the complex card takes tinted fields

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The human's word of 2026-10-03: "follow the tinted files and things like that in the reocrds cards of domain data". The complex card is redrawn in the member card's family: its heading as today, then its location, units, occupied and vacant as fields (a count of zero said in words, muted), each a `Cell.Field`, in a grid two across; its declared height recomputed and exported. Acts, routes and list behaviour unchanged.

Traces requirement 1 as revised 2026-10-03, and requirements 18 and 19.

- [x] The complex card test finds its fields as `Cell.Field`s with a glyph, a name and a value, in both locales, with no zero drawn as a figure. *Verified: `vitest run src/lib/complex` passes: the card test finds location, units, occupied (its status glyph and tone) and vacant as `Cell.Field`s with glyph, name and value in en and ar, a zero as a muted none, never a figure; a reader without unit view sees location alone.*
- [x] The directory passes the recomputed height, and its list tests (search, filter, sort, keyboard, selection, acts) pass. *Verified: the same run: the directory lays each row at `COMPLEX_TILE_HEIGHT` (196); the builder's full desktop run printed 95 files, 825 passed; check 0 errors.*

### 44 · feat(desktop): the contract card takes tinted fields

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The human's word of 2026-10-03: "follow the tinted files and things like that in the reocrds cards of domain data". The contract card is redrawn in the member card's family: its heading as today, then its reference, dates, units, cost per interval and payments as fields, the paid-of-expected ring kept where it reads best, the tenant and labelled status on the heading, each a `Cell.Field`, in a grid two across; its declared height recomputed and exported. Acts, routes and list behaviour unchanged.

Traces requirement 1 as revised 2026-10-03, and requirements 18 and 19.

- [x] The contract card test finds its fields as `Cell.Field`s with a glyph, a name and a value, in both locales, with no zero drawn as a figure. *Verified: integrated on 42, 43 and 45, desktop `vitest run` printed 95 files, 831 passed; the contract directory test finds period (across the row), number, units, cost (its cycle in the name) and payments as `Cell.Field`s with glyph, name and value in en and ar, a muted none for no units or payments, no zero figure, fields hidden without view, and the Arabic separator between unit names.*
- [x] The directory passes the recomputed height, and its list tests (search, filter, sort, keyboard, selection, acts) pass. *Verified: the same run: each tile at `CONTRACT_TILE_HEIGHT` (328), every line at leading-5, the ring at the foot beside paid of expected; the three surfaces' lists and rank filters pass; node 1484 passed; check 0 errors.*

### 45 · feat(desktop): the workspace card takes tinted fields

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The human's word of 2026-10-03: "follow the tinted files and things like that in the reocrds cards of domain data". The workspace card is redrawn in the member card's family: its heading as today, then its members (with the initials), the reader's access and when it was made as fields, the open badge on the heading, each a `Cell.Field`, in a grid two across; its declared height recomputed and exported. Acts, routes and list behaviour unchanged.

Traces requirement 1 as revised 2026-10-03, and requirements 18 and 19.

- [x] The workspace card test finds its fields as `Cell.Field`s with a glyph, a name and a value, in both locales, with no zero drawn as a figure. *Verified: integrated on 42 and 43, `vitest run src/lib/organization src/lib/tenant src/lib/complex` printed 36 files, 449 passed; the workspace directory test finds members (initials then the figure, or a muted nobody), your access and created as `Cell.Field`s with glyph, name and value in en and ar, and no zero figure.*
- [x] The directory passes the recomputed height, and its list tests (search, filter, sort, keyboard, selection, acts) pass. *Verified: the same run: the directory lays each row at `WORKSPACE_TILE_HEIGHT` (196) in both languages; columns, search, sort, acts, export and import pass; check 0 errors.*

### 46 · feat(desktop): the account's machines are one card, and its acts sit quietly in the headers

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The human's walk of 2026-10-03, verbatim: "in the contract cards the progress circle bar the num text inside it needs to be a little bit smaller; the change password button maybe can be a simple icon on the top right of the card i'm not sure or better a text simple milimst on the right side of the card; the account sectio machiens and this machine merge them which is better and simpley an otpoin to login out of the mecahine; also the sinout of all feels od to be a complete section". (1) The contract card's paid-of-expected ring draws its figure a step smaller, still readable and centred. (2) The password card has no footer act: *change* is a quiet text button at the card header's trailing edge (the start edge mirrored in Arabic), opening the same password surface. (3) The account's machines card and this machine card become one machines card: this machine first, marked, with its own row menu holding *sign out of this machine* (confirmed, ticket 40); every other machine as today. (4) *Sign out all other machines* is no longer an end row or a section: it is a small red text button (*sign out others*) at the machines card header's trailing edge, confirmed, naming the machines it ends, refused where there are none. `settings-group` gains a header action slot if it lacks one.

Traces requirement 1 as revised 2026-10-03, and requirements 2, 8 to 10 and 20.

- [x] The contract card test finds the ring's figure at the smaller size, in both locales. *Verified: integrated, desktop `vitest run` printed 95 files, 835 passed; the contract directory test finds `[data-ring-figure]` at the new `text-2xs` step (11px, added to the type scale and its table as rules/frontend asks) in en and ar, centred.*
- [x] The password card has no footer and no row button; its header carries a text *change* that opens the password surface. *Verified: the same run: the password card has no footer and no rows; its header's text *change*, named change password, opens the surface.*
- [x] The account tab has one machines card and no this-machine card; this machine's row menu signs it out after the confirmation; the header's red text *sign out others* confirms, naming the others, and is refused with its reason when there are none; there is no end row. *Verified: the same run: one machines card and no this-machine card or end row; this machine's row menu signs it out after the confirmation; the header's red *sign out others* confirms naming the others and is refused with its tooltip reason when there are none; the dangerous-acts guard passes.*
- [x] [[rules/interface]] and [[contexts/desktop/components]] describe the header action; `validate.mjs` passes. *Verified: read rules/interface and the components context (the header action); `validate.mjs` printed 586 artifacts checked, no failures; design 162 and 165 passed; check 0 errors.*

### 47 · feat(desktop): the organization stamp sits beside its name, its controls drawn with care

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The human's walk of 2026-10-03, verbatim: "the delete and add image in orgnization stamp feels ood the image neexsc on the righrt side no need to be under; and the button of delete and add a littilbe bit needs to be worked on; the workspaces card members showen feels odd (SA) 1 showing each member feels odd; also manage members in the workspaces the form looks bad the switch it needs to be a better looking maybe a page details like how records have pages record and dicreocty of members and at the top information". (1) The stamp card's image row lays as every other settings row does: the glyph and name at the start, the preview at the trailing edge (mirrored in Arabic) on the same line, never wrapped beneath the name at any width the settings column takes. (2) The replace and remove controls on the preview are reworked so they read as deliberate, not stuck on: consistent in size and shape with each other, aligned to the preview's corners within its bounds or on a quiet overlay that shows on hover and focus (always reachable by keyboard and visible to touch), replace keeping its tooltip with the preview still the control, and remove red on the button alone, confirmed as today. Make the call the way a careful designer would (Apple's photo and avatar editors are the reference), minimal and clear.

Traces requirement 1 as revised 2026-10-03, and requirements 2 and 5.

- [x] A test: the image row's preview sits in the row's trailing value slot on the name's line (the row does not stack), in both locales. *Verified: read at the orchestrator's call on the human's 'no need to be under' (under the card's header, not under the row's name; a render at 360 to 800px showed the row never stacked): the preview now sits in the card header's trailing action slot and the image row is gone; `vitest run mark.svelte.test.ts` printed 17 passed, the new test asserting the picture in `[data-settings-group-action]`, 0 rows and no separator, in en and ar, with and without manageMark.*
- [x] A test: replace and remove are each named by label and tooltip and reachable by keyboard, remove red on itself alone and opening the confirmation; with no stamp there is no remove; pressing the preview still opens the picker. *Verified: the same run: replace and remove are matching 24px discs inside the picture's trailing edge, each named by label and tooltip and in tab order; remove red on itself alone and opening the confirmation; no remove without a stamp; the preview opens the picker; the dangerous-acts guard and mark tests printed 39 passed together; desktop 841 passed, design 162.*
- [x] The commit body says how the two controls are drawn and why. *Verified: the commit body says the pair is two matching discs inside the picture's edge, always shown for keyboard and touch, and the picture top-aligned in the header so the title reads first.*

### 48 · feat(desktop): a workspace card counts its members without a stack of initials

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The human's walk of 2026-10-03 ("the workspaces card members showen feels odd (SA) 1 showing each member feels odd"). The workspace card's members field drops the avatar stack: it reads as the other tinted fields do, its glyph, its label and a value saying how many hold it (*no members* where none), so a single initials disc beside a 1 is never drawn. The card keeps its fixed height in both locales.

Traces requirement 1 as revised 2026-10-03, and requirements 16 and 19.

- [x] The workspace directory test finds no avatar in a card; the members field has its svg, its label and the count words, in both locales. *Verified: the workspace directory test 'the members field counts who holds it and draws nobody' runs in en and ar: no avatar in any card, the members field carries its svg, its label and the count words; `vitest run src/lib/organization/workspace` printed 3 files, 74 passed.*
- [x] The directory's fixed-height, acts, export and import tests pass. *Verified: the same file holds the fixed-height (196), acts, export and import tests, all passing; the child's full desktop run printed 95 files, 835 passed; check 0 errors.*

### 49 · feat(desktop): a workspace's members are managed on a page of its own

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The human's walk of 2026-10-03 ("manage members in the workspaces the form looks bad the switch it needs to be a better looking maybe a page details like how records have pages record and dicreocty of members and at the top information"). The workspace card's *members* act opens a workspace page the way a complex or tenant record opens its details page (`routes/complexes/[id]` and `lib/complex/component/details.svelte` are the pattern; a route under settings, with back to the workspaces section): at the top, what the workspace is (its name, open here or not, the reader's access, when it was made, how many hold it), in the record pages' header manner with the card's acts (rename, export, import, delete as allowed); below, a directory of the members who can hold it, in the members directory's manner, each with a well-drawn in-or-out control (the switch reworked, or a clearer control the components context names) and the *custom here* mark, saving as [[rules/interface]] says (at once per change, or under one save if the refusals need it). The refusals, their reasons, the owner and reader exclusions and the Rust checks are unchanged. The dialog it replaces goes, its tests moved to the page.

Traces requirement 1 as revised 2026-10-03, and requirements 16, 18 and 19.

- [x] A route test: the workspace card's members act navigates to the workspace page; back returns to the workspaces section; an unknown id says so. *Verified: `vitest run src/lib/organization/workspace` (page and directory tests): the card and its members act navigate to `/settings/workspaces/ws-2`; back returns to `/settings?section=workspaces`; an unknown id says it was not found; 5 files, 111 passed with the act guard.*
- [x] A page test: the header shows the name, the open badge where open, access, made date and holder count with glyphs; its acts are the card's, refused as there. *Verified: the page test: the header carries the name, the open badge where open, the holder count, access and made date, each with its glyph, and the card's acts but members, refused as there.*
- [x] A page test: every holdable member is listed with an in-or-out control named for the member; changing one grants or withdraws through the same mutation; the refusals and their reasons hold; the owner and the reader are not listed; custom here marks the tailored. *Verified: the page test: every holdable member has a large switch named for them with its state in words; each change writes once through `useChangeAccess` and a refused one is put back; the not-held and grantWorkspace refusals hold; the owner and the reader are not listed; custom here marks the tailored.*
- [x] No access dialog remains for a workspace; desktop vitest, node tests and `pnpm check` pass. *Verified: `access/component/dialog.svelte` and its test are deleted; integrated desktop check 0 errors, node and vitest passed; design check 0 errors, node and vitest passed; the dangerous-acts guard passes.*
- [x] [[rules/interface]] and [[contexts/desktop/components]] say a workspace's members live on its page; `validate.mjs` passes. *Verified: rules/interface (Record surface, Row activation, members and access) and contexts/desktop/components say a workspace's members live on its page; `validate.mjs` passes.*

### 50 · feat(desktop): a workspace page adds a member by search and shows its members as cards

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The human's walk of 2026-10-03, verbatim: "the details page of a workspace in the settings it should have a record search bar or feild that you search for a member then add them to the worksace and a grid of cards sohwen to existing members and have elipses as action for them regarding the workspace". The workspace page (ticket 49) drops its list of switches. (1) Under the header, a search field in the record directories' manner (the same search control the members and record directories use, or a combobox the components context names) finds members who can hold the workspace and are not in it, by username; choosing one adds them at once through the same grant mutation, refused with its reason as today (a reader without `grantWorkspace`, or holding it read only, gets the field refused or absent with the reason said). With nobody left to add, the field says so. (2) Below, the members in the workspace as a grid of member cards in the members directory's look (the member card's glyph tile or avatar, username, role badge, tinted fields; reuse the member card component if it fits, at its fixed height, `columnsFor` and `RECORD_TILE_MIN_WIDTH`), with the *custom here* mark where tailored and an empty state when nobody holds it. (3) Each card carries the ellipsis record menu (`RecordMenu`) with the acts that concern this workspace: *remove from workspace* (red, confirmed, since it ends access: ticket 40's rule), *tailor access here* (opening that member's tailoring for this workspace where it lives today), and *open member* (their sheet or card in the members section); each refused with its reason as the router would. The owner and the reader are not cards here, as today.

Traces requirement 1 as revised 2026-10-03, and requirements 2, 16, 18 and 19.

- [x] A page test: the search field lists only members who can hold the workspace and are not in it, filters by username, and choosing one grants through the access mutation; a refused grant says its reason; a reader who cannot grant meets no usable field and the reason; with none left to add it says so; in both locales. *Verified: `vitest run page.svelte.test.ts` printed 26 passed: the find-a-member field (a command list in a popover, drawn as a search field) lists only members who can hold the workspace and are not in it, filters by username, and choosing one grants at full access through `useChangeAccess`; a refused grant shows its reason; a reader without grantWorkspace or holding it read only meets a dimmed field with the reason; nobody left is said; en and ar.*
- [x] A page test: the holders render as a grid of member cards (fixed height, `recordMinWidth`) with username, role badge and tinted fields, *custom here* on the tailored, and an empty state with no holders; no switch remains on the page. *Verified: the same file: holders render as member cards at `MEMBER_TILE_HEIGHT` in the columns grid with username, role badge, fields and custom here; an empty state with no holders; no `role=switch` remains.*
- [x] A page test: each card's ellipsis menu holds remove from workspace (red, confirmed before it withdraws), tailor access here and open member, each refused with its reason where the reader may not; the dangerous-acts guard passes. *Verified: the same file: each card's menu holds open member, tailor access here (refused without overrideMember or for a member at or above the reader) and remove from workspace (red, confirmed before it withdraws, refused without grantWorkspace); `dangerous-acts-ask` printed 24 passed with `declareHolderActs` registered.*
- [x] Desktop check, node and vitest; design tests; eslint and prettier on changed files. *Verified: orchestrator's run of `vitest run src/lib/organization src/lib/act`: 25 files, 435 passed; child's desktop check 0 errors, node 1485 and vitest 853 passed; design check 0 errors, 168 and 164 passed; eslint and prettier clean.*
- [x] [[rules/interface]] and [[contexts/desktop/components]] say the page adds by search and lists members as cards with a menu; `validate.mjs` passes. *Verified: rules/interface (Record surface; Members and access) and contexts/desktop/components (command, switch, the need table) updated; `validate.mjs` printed 590 artifacts checked, no failures.*

### 51 · feat(desktop): a workspace's members are a directory, added in a sheet and edited in one

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The human's walk of 2026-10-03, verbatim: "in the workspace details page the top bar needs to be like and records directory view and the plus is what opens a sheet and the user simlier ot the contract choooses members then adds them to the list and completes the addtion or something simlijer; for elispases the card in a workspaces when clicked it should open the tailor acess here; and the options in the card on the workspace view details should be edit permissions, remove; where edit permissions is only permissions on that workspace switches on a sheet; where open member is no longer there; so in a workspace the details page it has a searchbar filter,sort add button on the tray; then grid of cards like now; a card when clicked it opens the edit permissions option sheet; and the eliapess show edit permissions and remove options only; the edit permissions is a sheet with the permissions for this workspace only swtiches to edit and it sayss it is an override on the org and role pemirsisons for this workspace; and the plus button opens a form or sheet and a search filed that dropdown filtered with the searched and added muliipjle members; it only shows members that are not in the workspace and simply add them to the workspace to complete the operation". The workspace page (tickets 49, 50) keeps its header of facts and acts and replaces the find-a-member field: (1) its members are a record directory in the record directories' manner, the same tray (`DirectoryTray`: search filtering by username, sort, and the plus as the add act) over the grid of member cards, as a record page that holds a directory draws one. (2) The plus opens an edge sheet in the form surface's manner, as the contract form chooses its tenant: a search field whose dropdown lists only members not in the workspace, filtered by what is typed; choosing adds the member to a list of chosen members in the sheet (each removable before saving); the sheet's one save grants them all, refused with its reason as today (a reader without `grantWorkspace` or holding it read only has the plus refused with the reason). (3) Pressing a card opens *edit permissions* for that member here. (4) A card's ellipsis menu holds only *edit permissions* and *remove* (red, confirmed, as ticket 50); *open member* goes. (5) *Edit permissions* is a sheet of this workspace's permissions only, as switches, saying in its description that they override the organization's and the role's permissions for this workspace; it saves through the tailoring mutation the member's card uses today, refused as there (no `overrideMember`, or a member at or above the reader).

Traces requirement 1 as revised 2026-10-03, and requirements 2, 16, 18 and 19.

- [x] A page test: the members directory has the tray with search (filters by username), sort, and the plus; no find-a-member field remains; the grid and empty state as ticket 50. *Verified: `vitest run page.svelte.test.ts` printed 35 passed: the members directory has the DirectoryTray with search by username, sort and the plus (CreateControl); no find-a-member field remains; grid and empty state hold.*
- [x] A page test: the plus opens the add sheet; its search lists only members not in the workspace, filtered; choosing adds to the chosen list and removes from the dropdown; a chosen member can be taken off; save grants every chosen member and closes; a refusal says its reason; the plus is refused with its reason for a reader who cannot grant; en and ar. *Verified: the same file: the plus opens the add sheet (a FormSurface with a command-in-popover search, as the contract picks its tenant) listing only members not in the workspace, filtered; chosen members join the sheet's list, leave the dropdown and can be taken off; one save grants them all through `useChangeAccess`, a refusal keeps the rest listed with its reason; the plus is refused with its reason without grantWorkspace, read only, or with nobody left; en and ar.*
- [x] A page test: pressing a card opens edit permissions for it; the menu holds exactly edit permissions and remove; remove asks first; open member is absent; the dangerous-acts guard passes. *Verified: the same file: pressing a card opens edit permissions; the menu is exactly edit permissions and remove; remove asks first; open member is absent; orchestrator's `vitest run src/lib/organization src/lib/act`: 26 files, 449 passed, the dangerous-acts guard among them.*
- [x] A sheet test: edit permissions lists this workspace's permission switches only, its description says they override the organization's and the role's permissions here, saving writes through the tailoring mutation, and it is refused with its reason where the reader may not. *Verified: `permissions-sheet.svelte.test.ts` printed 5 passed: this workspace's switches only, its description saying they override the organization's and the role's permissions here, saving through `useSetWorkspaceOverride`, refused as the router would.*
- [x] Desktop check, node and vitest; design tests; eslint and prettier on changed files; [[rules/interface]] and [[contexts/desktop/components]] say all this; `validate.mjs` passes. *Verified: child's desktop check 0 errors, node 1485 and vitest 867 passed; design check 0 errors, 168 and 164; eslint and prettier clean; rules/interface and contexts/desktop/components updated; `validate.mjs` printed 591 artifacts checked, no failures.*

### 52 · feat(desktop): members are added to a workspace from one checklist

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The human's walk of 2026-10-03, verbatim: "option in the workspace members section in the details page of a workspace; the add sheet desgin feels odd first when a member is choosen they just removed from the dropdown added in a free from list yet the dropdown remains; try to find the best way to add a member using the plus even if it's not a sheet try to find the best option". The add sheet of ticket 51 had a search dropdown and, apart from it, a list of the chosen; a chosen member vanished from the dropdown into the other list while the dropdown stayed open. The design call (Apple's *add people* pickers and Contacts' multi-select are the reference; minimal, one place to look): the plus still opens the edge sheet (every write surface is the edge panel), and the sheet holds one list. At its top a search field; below it every member not yet in the workspace, always shown (no dropdown, nothing to open), filtered in place by what is typed, each row the member's glyph or avatar, username and role badge, with a check at the trailing edge. Pressing a row (or Space on it) checks or unchecks it; a checked row stays where it is, marked, so nothing jumps between lists. Rows are a listbox with `aria-multiselectable` (or checkbox rows), arrow keys moving between them. The footer's one button reads *add 1 member* / *add N members* (Arabic plural forms), disabled with none checked; saving grants them in order, closes on success, and on a refusal keeps the sheet open with the reason, those granted gone from the list and the rest still checked. With nobody left to add the sheet says so (and the plus's refusal for a reader who cannot grant stays as ticket 51). The chosen list and the dropdown go.

Traces requirement 1 as revised 2026-10-03, and requirements 2, 16 and 18.

- [x] A sheet test: the list shows every member not in the workspace without opening anything; typing filters it by username in place; with nothing matching it says so; with nobody left it says so. *Verified: add-sheet.svelte.test.ts: every candidate listed in an aria-multiselectable listbox with nothing to open; typing filters in place; no-match and nobody-left empty states*
- [x] A sheet test: pressing a row and pressing Space on it toggle its check, the row staying in the list and in place; arrow keys move between rows; no second list or dropdown exists. *Verified: add-sheet.svelte.test.ts: click and Space toggle a row which stays in place; roving focus with arrows, Home, End; one listbox, no popover or chosen list*
- [x] A sheet test: the button counts the checked in both locales and is disabled at none; save grants each in order and closes; a refusal keeps the sheet with its reason, the granted gone and the rest checked. *Verified: add-sheet and page tests: button counts in en and ar plural forms, disabled at none; save grants in list order through useChangeAccess and closes; refusal keeps the sheet with its reason, granted gone, rest checked*
- [x] Desktop check, node and vitest; design tests; eslint and prettier on changed files; [[rules/interface]] and [[contexts/desktop/components]] describe the checklist; `validate.mjs` passes. *Verified: check 0 errors; node 1485, vitest 879; design 168/164; eslint and prettier clean; interface rule and components context describe the checklist; validate 592 artifacts pass*

### 53 · feat(desktop): the settings directories show a few rows of cards and scroll

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The human's walk of 2026-10-03, verbatim: "in settings members and roles each one should havea 4x4 cards as masx then more will result in a scorlling area for that directory of records", then "what i mean by 4x4 i meant 4 cards on a 2 columns grid". In the settings page's members and roles sections, each directory lays its cards in a two-column grid (one column only where the settings column is too narrow for two at the card's minimum width) and shows four cards at most, two rows; more cards scroll inside the directory's own bounded area, not the settings page. The height is computed from the fixed card height and the grid gap (exactly two rows, no half-cut card unless that is the deliberate cue that more is below; prefer a quiet fade or the scroll area's own affordance). The tray (search, sort, plus) stays above the scroll area, outside it. The scroll area is the design package's scroll primitive or the directory's existing virtualised scroller bounded by height, keyboard reachable, honouring reduced motion and RTL. Fewer than four cards shows no empty scroll space: the area is as tall as its cards. The workspace page's members (ticket 51) and the workspaces section follow the same cap if they share the component; say in the commit which surfaces carry it.

**Revised 2026-10-03** by the human: "same thing also for thew orkapces seed workspaces and make the seeding part of the seed script; also make the workspaces under settings directory have 4 cards on a 2 column grid after that it goes to a scrolling area also when i said 4 cards for all priori requirements and this requirement of workspaces what i meant is not restricted on the reponsivines becuase i know it becomes 3 columns grid whne the screen is binger and 1 column when it's mobile size ; for mobile size 2 cards then becomes an area of scroll; for mid screen 2 columns become 4 cards meaning 2x2; for full screen 3x3 cards 9 cards then becomes scorllable area". So the columns stay responsive and are not forced to two: at one column two cards show (two rows), at two columns four (two by two), at three columns nine (three by three), and past that the grid scrolls in its own area. The workspaces directory in settings carries it as well as the members and roles directories. Where this paragraph and the one above disagree, this one holds.

Traces requirement 1 as revised 2026-10-03, and requirements 16 and 19.

- [x] A test: the members directory lays its cards in two columns; with more than four members the grid sits in a bounded scroll area whose height is two rows of the fixed card height plus the gap, and the tray is outside it; with few members the area is no taller than its cards. *Verified: member/tests/directory.svelte.test.ts: at 3, 2 and 1 across the grid is a named region with max-height of 3, 2 and 2 rows plus gaps, the tray before and outside it, the fade showing while more is below; few members leave no extra height*
- [x] The same for the roles and the workspaces directories, and the visible rows follow the live column count (two rows at one or two columns, three at three). *Verified: role and workspace directory tests repeat it at 1, 2 and 3 across, rows following the live column count (rowsInView = max(2, columns)); the workspace page's members are unbounded*
- [x] Keyboard focus moving to a card below the fold scrolls it into view; the area is named for screen readers; RTL and reduced motion hold. *Verified: focus on a card scrolls it into view instantly with nearest alignment and a press does not; the region is named by its legend; Arabic RTL uses logical classes only*
- [x] Desktop check, node and vitest; design tests; eslint and prettier on changed files; [[rules/interface]] and [[contexts/desktop/components]] say it; `validate.mjs` passes. *Verified: check 0 errors; node pass and vitest 890; design 168/164; eslint and prettier clean; interface rule and components context say it; validate passes*

### 54 · chore(desktop): the seed fills the organization with roles, members and workspaces

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The human's walk of 2026-10-03, verbatim: "also seed roles; and make roles  and members seedning part of the seed script". `pnpm db:seed` (`apps/desktop/scripts/seed.ts`) seeds the organization as well as the workspace records. Member and role rows are signed and carry sealed keys, so no script can write them: only a signed-in owner's running app holds the keys. The seed therefore reaches the running development app and calls its own commands, the way the orchestrator seeded by hand on 2026-10-03: over the webview's remote debugging port (Chrome DevTools Protocol, `Runtime.evaluate` of `window.__TAURI_INTERNALS__.invoke('plugin:organization|...')`), using `role_create` (`name`, `mask`, `afterRoleId`; a custom role goes below the manager and above the member, so chain each new role after the previous one starting from `manager`), `invitation_member_create` (`username`, `roleId`, `overrideMask`, `workspaces: [{id, access}]`, access `full-access` or `read-only`), `role_assign`, `role_list`, `member_list`, and the workspace list for the grants. It seeds a dozen custom roles with masks between the member and manager presets, and around thirty members across the presets and custom roles, some granted the current workspace full or read only and some not. It is safe to run twice: a username or role name already there is skipped, not an error. The development launch opens the debug port (on Windows the `WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS=--remote-debugging-port=<port>` environment, set by `scripts/tauri-with-env.mjs` for `dev` only, never for `build`); where no app answers on the port, or nobody is signed in, or the platform's webview has no such port (macOS, Linux), the organization step says so plainly and the records seed still runs. A flag (`--records-only` / `--organization-only`, or the repo's existing argument manner) picks one half. Nothing ships: the code lives in `scripts/` and the launch change is dev-only.

**Revised 2026-10-03** by the human: "same thing also for thew orkapces seed workspaces and make the seeding part of the seed script". The seed also creates about a dozen workspaces through `workspace_create` (each a hosted Turso database on the owner's account, said so in its output; names already present skipped; refused plainly on a machine that is not the owner's) and grants a few members into each through `workspace_grant`, some read only, one left with nobody; held grants skipped. Order: roles, members, workspaces, grants.

Traces requirement 1 as revised 2026-10-03.

- [x] A node test of the organization seed's plan (with the invoke stubbed): it chains role creation from the manager, creates the members with their roles and grants, creates the workspaces and grants members into them, skips names already present, and reports an unreachable app or a signed-out one without failing the records seed. *Verified: scripts/tests/organization.test.ts: 16 pass with invoke stubbed: role chain from manager, members with roles and grants, workspaces and grants in order, skips existing names, unreachable, signed-out and non-Windows cases resolve without failing the records seed*
- [x] `scripts/tauri-with-env.mjs` sets the debug port for `dev` on Windows and never for `build`; a test or the commit body shows it. *Verified: scripts/tests/debug-port.test.ts: 5 pass: dev on win32 sets the WebView2 debug port, build never does*
- [x] Run against the running app (the orchestrator does this), a second run creates nothing new and says so. *Verified: orchestrator, live app 2026-10-03: first run made 4 roles, 30 members, Al Rawdah Court and 33 grants; second run printed 'the organization already holds the 12 roles, 30 members, 12 workspaces and their grants, so nothing new was made'*
- [x] Desktop check and node tests; eslint and prettier on changed files; the remote-sync or organization context names the seed's organization step and why it goes through the app; `validate.mjs` passes. *Verified: check 0 errors; node 1506 and vitest 879 pass; eslint and prettier clean; organization context names the seed's organization step; validate passes*

### 55 · feat(desktop): the workspace menu scrolls past a few workspaces

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

The human's walk of 2026-10-03, verbatim: "als the drop down of worksspaces maybe at a limit becomes scrollable". The sidebar's workspace menu (`apps/desktop/src/lib/workspace/component/menu.svelte`) lists every workspace the member holds as radio rows; with a dozen it runs long. The list of workspaces is capped at a height of about seven rows (a part-shown eighth row is the cue that more is below, as macOS menus do) and scrolls within itself past that; the label above and the *manage workspaces* row below stay in view outside the scroll. When the menu opens with the open workspace below the fold it is scrolled into view; arrow keys moving to a row out of view scroll it in (the menu primitive's roving focus does this if the scroll container is the right element; check). Fewer workspaces than the cap: no scroll and no extra space. RTL and reduced motion hold; the scrollbar is the quiet one the app uses elsewhere.

**Revised 2026-10-03** by the human: "in the workspace dropdwn scroollable area after 5 workspaces and only the upper section the choosing chosises part where the ma ager owksapces is not part of the scroable area; also the "mamnanger workspaces.." needs to be better worded". The cap is five workspace rows, not seven; only the radio list scrolls, the manage row outside it. The manage row is reworded *workspace settings* (Arabic *إعدادات مساحات العمل*) without the ellipsis: it opens the settings workspaces section, a place rather than a command that asks for more (Apple's HIG keeps the ellipsis for those). Where this paragraph and the one above disagree, this one holds.

Traces requirement 1 as revised 2026-10-03.

- [x] A test: with more workspaces than the cap, the radio group sits in a scroll container whose max height is the cap, and the manage row is outside it; with few, no cap applies. *Verified: menu.svelte.test.ts: past five workspaces the radio group is the capped scroll container (max-h-44, five and a half rows) with the separator and settings row after and outside it; five or fewer draw no cap*
- [x] A test: opening with the open workspace past the cap scrolls it into view (or asserts `scrollIntoView` is asked for it); arrow keys keep the focused row in view. *Verified: menu.svelte.test.ts: opening with workspace 8 open asks scrollIntoView on its checked row; ArrowDown seven times keeps the highlighted row in view (bits-ui focuses with preventScroll, so the component scrolls on focusin)*
- [x] A test: the manage row reads workspace settings in English and its Arabic, with no ellipsis. *Verified: menu.svelte.test.ts: the row reads workspace settings in English and its Arabic, no ellipsis*
- [x] Desktop check, node and vitest; eslint and prettier on changed files; [[rules/interface]] says it; `validate.mjs` passes. *Verified: check 0 errors; node pass and vitest 883; eslint and prettier clean; interface rule has The workspace control; validate passes*

# Out of scope

- **A setting that is organization-wide.** Ending soon stays per machine; nothing here moves a
  setting into the organization.
- **A non-owner leaving the organization on Turso.** A member still has only *disconnect this
  machine*; being removed is done by somebody above them, as today.
- **Changing what ownership handover does.** The leaving group opens the existing offer; its
  behaviour is unchanged.
- **Renaming a workspace that is not open**, or any workspace act other than export and import
  gaining reach over a workspace that is not open.
- **Per-workspace sync standing** for workspaces that are not open. Sync describes this machine's
  open workspace and the organization, as today.
- **Payments as a card grid**, and the history list. The ledger is revisited only as far as
  requirement 20 says.
- ~~**The member and role directories as grids.**~~ *Withdrawn 2026-10-02 at the human's word on
  the walk ("the members grid record needs to be a grid of 3 columns or 2"; the roles "should
  match the cards that use icons and badges like the members card"): both are now grids of cards,
  requirement 1 as revised.*
- **The contract's unit transfer panes.**
- **The way in, the wall and the workspace control**, which effort 843 settled.

# Decisions

## Risks

- **Per-machine sign-out touches the credential path.** A mistake signs out the wrong machine or
  none, and shows up only across two machines, so it needs a two-machine check before merge.
- **A transfer of a workspace that is not open misses this machine's own writes to it that never
  reached Turso** (written offline, then switched away); they reach Turso when it is next opened.
- **Offline cannot be known before the press**, so a transfer of a workspace that is not open is
  offered and refused when pressed rather than shown refused in advance.
- **A grid with fixed row heights clips or overlaps a card whose content runs long**, worst in
  Arabic and at large text sizes; each concept's card height has to be checked in both languages.
- **Moving ending soon off settings hides it from a reader who looked for it there.** The command
  menu should still find it.

## Architecture

Four independent strands over one spec
([[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]]). Two of them carried a real
choice of architecture, and the human chose on 2026-10-02; the others are design and factoring
calls written down here so the implementer asks nothing.

### Signing out one machine: a sign-out table only the other machines write

*Chosen by the human, 2026-10-02.* Requirements 9 to 11.

Today a member's sessions end through `member.session_epoch` in the organization database
(`tauri/src/organization/session/epoch.rs`): `end_elsewhere` raises it, and every machine compares
it with the epoch filed beside its key at launch (`remember.rs` `resumed`) and on every heartbeat
(`heartbeat::ended_elsewhere`). It ends all of a member's machines but the one raising it, so it
cannot end one.

**Two new tables in the organization store**, appended to `TABLES`/`SCHEMA` in
`tauri/src/organization/store/mod.rs` and completed on pull by `complete_schema` the way
`succession` was in effort 828 (format three unchanged, no format bump, and the 2 to 3 walk's
`install_format_three` creates them so the shape check still matches):

- `machine_sign_out(id PK = "<machine>:<member>", machine_id, member_id, epoch INTEGER, at INTEGER)`,
  a monotone counter, written `max(held, new)` like `set_session_epoch`. **Only the member's other
  machines write it; the target only reads it.** That is what makes it hold against an offline
  target: the replica merges per column with the last push winning, and a target that never writes
  the row cannot overwrite a sign-out it has not seen yet.
- `machine_name(id PK = machine id, name BLOB, named_at INTEGER)`, the machine's name **sealed
  under the content key** (`seal_content`/`open_content`), since [[contexts/desktop/organization]]
  holds that every name in the organization database is sealed. Only the machine itself writes it,
  and only where the unsealed value differs (a seal draws a fresh nonce, so an unchanged name is not
  rewritten).

**The acknowledged mark** is `HeldOrganization::machine_signed_out: i64` (serde default 0) in
`remote-sync.json` (`tauri/src/machine/record.rs`), after the `format` precedent for a fact kept
outside the replicated database. It is set to the table's current value at every password or vault
sign-in (one helper, called from `join::admit`, the invitation accept, the first run and the
owner's connect), **never on resume**. A machine is ended when the table's epoch for it and its
member exceeds the mark; it is checked beside the epoch at both places the epoch is checked, and an
ended machine takes the existing `sign_out` path with `signed_out_elsewhere = true`.

**`end_machine(machine_id)`**: `settled()` first; refuse this machine's own id (`NotYourself`); the
member is always the session's, never input; write `epoch = max + 1`; `UPDATE machine SET
member_id = NULL WHERE id = ? AND member_id = ?` so the row leaves the list at once; push, and return
`sent` for the offline sentence, as `end_elsewhere` does. **`end_elsewhere` keeps the epoch** (it
still reaches machines with no row and machines older than this version) and gains the same row
clearing for every other machine of the reader, so the list does not keep showing ended machines.

**Refusing a machine that has not run this version** (spec requirement 10): a machine with no
`machine_name` row has not run this build and would ignore the table, so its single sign-out is
refused with that reason and *sign out all other machines* is offered.

**The list** is every `machine` row whose `member_id` is the reader's, **with no presence window**
(a laptop closed for a month still holds a remembered key and is the case that matters), this
machine first, then by `seen_at` descending. `seen_at` is refreshed on the heartbeat at most once an
hour, so last seen means last contact rather than last launch.

**The machine name** is read by `whoami::devicename()` in a new `tauri/src/machine/name.rs`
(`whoami` becomes a direct dependency; confirm the 2.x signature in its docs before relying on it),
trimmed and capped at 64 characters on read and display, falling back to `None`. A row with no name
crosses as `null` and the interface writes *a machine added {date}*, never the id.

**Authority.** Both tables are unsigned, like `machine`, `machine_link` and the epoch. A holder of
the organization credential could end another member's machine or rename a row; that is the
availability-not-authority limit [[contexts/desktop/organization]] already records (human,
2026-09-15). The command keeps an honest client to the reader's own machines.

| | Advantages | Disadvantages | Risks | Maintenance |
| --- | --- | --- | --- | --- |
| **B. Separate table (chosen)** | Holds offline by construction; no `ALTER` on a replicated store; *all others* unchanged | Two more tables; an acknowledged mark in the local record | Unsigned, as the epoch is | One table, one helper, two checks |
| A. Column on `machine` | Smallest schema | The target's own `INSERT OR REPLACE` at launch erases an unseen sign-out; `ALTER ADD COLUMN` pushed twice by two offline machines can be refused for good | Silent loss of a sign-out | Every `machine` write rewritten as a column-scoped update, forever |
| C. Per-machine epoch everywhere | One mechanism | Keyring entry format changes; *all others* must enumerate rows and misses machines with none | Regression on old machines | Largest change on the credential path |

### A workspace that is not open: straight to Turso

*Chosen by the human, 2026-10-02.* Requirement 15.

Today `api.transfer.get` and `importWhole` read and write `ctx.db`, the one open workspace
(`transfer/router.ts`). **The open workspace keeps that path**, offline included. For any other
workspace, Rust runs the transfer's SQL against that workspace's Turso database over Hrana
`/v2/pipeline`, with the `WorkspaceCredential` the member's vault already unsealed for every grant
(`MemberSession.workspace_credentials`), so nothing is minted and a non-owner can do it. A
read-only grant's token is read-only at Turso as well.

- **Rust**: generalise `OverThePipeline`, `Pipeline::of` and `decoded` out of
  `organization/lease/apply.rs` into `organization/workspace/remote.rs` (backup's `Source` and the
  lease keep using them). Two commands, `workspace_query(workspace_id, query)` and
  `workspace_batch(workspace_id, queries)`, under `as_member`: the credential from the session or
  `NoGrant`; the hostname and schema version from the signed workspace record, never from the
  caller; `lease::refuse_newer`, and a new refusal for a workspace behind this build's schema
  (*open it once on this machine to bring it up to date*); single statements pass
  `reject_transaction_control` as `database/proxy.rs` does; a batch is `BEGIN`, its steps,
  `COMMIT`, rolled back on a failing step; unreachable is `Error::Network` with a sentence naming
  the workspace; a 401 or 403 collects the credentials again once, then refuses. Rows map to
  `SQLRow` exactly as `proxy.rs` maps them.
- **TypeScript**: `WorkspaceHost` (`organization/workspace/host.ts`) gains `query` and `batch`,
  invoked from its adapter `organization/workspace/tauri.ts`. `api/context.ts` gains
  `databaseOf(workspaceId): Database`, built by `createDatabase(single, batch)` over them: a third
  transport through the same factory, which [[rules/api-layer]] allows.
- **Router**: a new declaration `procedure.permittedIn(...flags)` in `api/trpc.ts` takes
  `{ workspaceId?: string }`; absent or the open id changes nothing; otherwise it reads the session,
  refuses without a grant, and continues with `db: ctx.databaseOf(id)` and
  `identity.permissions = permissionsIn(session, id)` before `requirePermission`, because
  `procedure.permitted` gates before input is parsed. `transfer.get`, `transfer.importWhole` and
  `transfer.held` take it. `autosync` skips its sync request when the target is not open.
- **Derived status**: the contract sheet exports stored `status`, which a workspace nobody had open
  across a day may hold stale. A transfer read from Turso computes status at read time (the same
  derivation `contract/reconcile.ts` writes), never by writing, since a read-only grant cannot write.

| | Advantages | Disadvantages | Risks | Maintenance |
| --- | --- | --- | --- | --- |
| **B. Over the pipeline (chosen)** | No file, no switch, no second engine; the constraint holds by construction | Online only; a round trip per statement; misses this machine's own unpushed writes to a held replica | Credential expiry (one retry) | One remote module, two commands, one transport |
| A. Transient local replica | Export offline from a held replica | Two engines on one file corrupt silently unless a lock spans switch, open, release and heartbeat; temp files and a crash sweep; an import that fails to push leaves a file | Corruption nothing reports | High |
| C. Swap the open database | Reuses everything | Every visible query and the cache hit the wrong database meanwhile | Wrong data shown | Low code, high hazard |
| D. Switch, then run | No code | Breaks the spec's constraint | n/a | none |

### The settings area: one shared group and row

*A factoring call, the agent's.* Requirements 1 to 5, 8, 12 to 14, 16.

Add shadcn-svelte's `item` primitive to the design package (`add item --cwd packages/design -y`,
never `--overwrite`, then prettier; [[references/shadcn-svelte]]), and build two blocks on it in
`packages/design/src/lib/block/`:

- `settings-group.svelte`: `title?`, `footer?` (one line), `rows` (snippet), `end?` (snippet for
  the destructive rows, drawn after a separator, so they are always last). Marked
  `data-settings-group`.
- `settings-row.svelte`: `icon`, `name`, `value?`, `control?` (a snippet given `{ labelId }`, so a
  toggle group is labelled by the row's name), `tone?: 'neutral' | 'error'`. An error row draws its
  icon and name in the destructive colour and its control as a destructive ghost button (button
  emphasis, which *Tone* leaves to shadcn). Marked `data-settings-row` and `data-row-tone`.
  (*Corrected 2026-10-02, the human's walk: "only the action button" is red. An error row keeps
  its mark and its place last, its glyph and name neutral, and the caller's button alone carries
  the error tone; ticket 31.*)

Rejected: spelling the look per block with `Field.*`. It needs no new files, but a dozen blocks each
carrying the grouped look in their own classes is how today's area drifted (one red button among
outline ones), and nothing in the markup would say *row* for the tests to find.

Row controls are labelled outline buttons with an icon (`Button variant="outline" size="sm"`);
updates' and diagnostics' icon-only chips become labelled buttons so every group reads alike.

**The section switch** (`block/section-switch.svelte`) takes `icon?`, drawn before the label, the
label kept in a span so `capitalize.test.ts` holds. The four glyphs move out of `settings/surface.ts`
into a window-only `settings/glyph.ts` (general `sliders-horizontal`, account `circle-user`,
organization `users`, workspaces `building`), read by the surface and by `area.svelte`, so the switch
and the command menu cannot disagree. Not on `settings/section.ts`, which loads under Node.

**Every block, mapped** (icons are lucide names; *end* is the destructive tail):

| Section | Group | Rows | End |
| --- | --- | --- | --- |
| general | language and appearance | language (`languages`), appearance (`sun-moon`) | |
| general | updates | this version (`package`); available (`download`) with check, install or restart; notes and progress beneath | |
| general | diagnostics | the folder (`folder`), path as value; reveal (`folder-open`) | |
| account | ownership offered, when one stands | the offer (`crown`), offered by; accept (`crown`) | |
| account | signed in as | avatar, username, role and organization | |
| account | password | password (`key-round`); change (`key-round`) | |
| account | machines | one row per machine (`laptop`), this machine first; each other machine's sign out (`log-out`) is in its row's menu, not on the row (*corrected 2026-10-02: the human's "Move it off the rows", built by ticket 23*) | sign out all other machines (`log-out`) |
| account | this machine | | sign out of this machine (`log-out`), moved out of `identity.svelte`; not confirmed |
| organization | sync | the state row (below); sync now (`refresh-cw`); callouts and their acts under it; *open Turso dashboard* gains `external-link` | |
| organization | signature or seal | the mark (`image`), preview as value; choose or replace (`image`) | remove (`trash-2`), confirmed |
| organization | Turso account, owner only | Turso account (`database`): connected on this machine, or not held here with reconnect (`plug`) | forget Turso account (`unplug`), when connected |
| organization | roles, members | tray and cards unchanged; heading takes the group's treatment | |
| organization | leaving | owner: hand over ownership (`crown`) | disconnect this machine (`unplug`); owner: delete organization (`trash-2`) |
| workspaces | directory | the earlier-records callout above, then the cards | |

(*Corrected 2026-10-02, the human's walk, tickets 31 and 34*: updates' check and diagnostics'
reveal are icon buttons named by a tooltip, the check's `refresh-cw` turning while a check runs
and the reveal's closed `folder` crossing to `folder-open` when pressed; the available version
draws nothing until a check finds a release, never *unknown*; the signature or seal's row has no
control, its preview is itself the button that chooses or replaces the image (`image-up` on its
corner); the members are a grid of member tiles, not cards in a column.)

**The section is a grid of group cards** (*added 2026-10-02*, requirement 1 as the human widened
it mid-run). A third block, `block/settings-grid.svelte`, lays a section's groups out with a
container query: one column below the width two 340px columns and their gap need, two above it,
items aligned to their start so a short card does not stretch to its neighbour's height.
`settings-group.svelte` gains `span?: 'full'` and draws its title and footer inside the card (a
header and a footer of the card) rather than above and below it, so each group reads as one card
in the grid. The groups that span: account's machines and this machine, organization's roles and
members directories and leaving, workspaces' directory; the ending groups stay last in source
order. The look is judged on screenshots of the running app on real data, both languages and
appearances, one and two columns. Rejected: a masonry layout, which reorders what a keyboard and a
screen reader meet against what the eye sees.

(*Revised 2026-10-02, the human's walk of the built grid: "each card is under the next card";
ticket 31.*) The grid is gone. `block/settings-grid.svelte` keeps its name and draws a flex column,
every card one under the next at every width in every tab, capped near 1100 px, a directory spaced
further from its neighbours than a card is. `settings-group.svelte` has no `span`, and no tab
passes one: every card takes the column's width, the ending groups still written last. What stood
here before is kept above as the record of the day it held.

**Detail that few readers need folds under its row** (*added 2026-10-02*, after the human asked why
the collapsible primitive went unused; evidence: [[efforts/846-the-settings-and-the-record-cards-are-rethought/evidence/research/how-production-apps-organize-a-settings-section]]).
`settings-row.svelte` gains `details?` (a snippet): the row becomes an expander in the manner of
Fluent's SettingsExpander, built on the `collapsible` primitive. Its header keeps the icon, name,
value and control in view, a chevron after them opens the detail beneath, one level only, closed
by default and remembered for the session. Used where the detail is long and the header already
says what matters: updates' release notes under the available version; diagnostics' log path
under the folder row; sync's last-reached line and the machine detail under the state row;
the Turso connection's database and organization names under its row. **Never folded**: a
status word or its problem callout, a download in progress, the ownership offer, the machines
list, the earlier-records callout, and every act in a group's `end`. The grid's pairs, from the
evidence: general's preferences beside updates, diagnostics after; account's identity beside
password; organization's sync beside Turso (owner) or the mark (member).

(*Revised 2026-10-02, the human's walk; ticket 31.*) Three rows fold: updates' release notes,
sync's machine detail (the workspace this machine keeps and where its copy is), and the Turso
connection's database and organization. Diagnostics folds nothing: the whole log path is the
folder row's meta line, with room to stand whole. Sync's last-reached line is the state row's meta
line, never folded. The grid's pairs are gone with the grid: one column.

**Everything in a tab is a card** (*added 2026-10-02*, the human's third word on the settings:
"the tabs remain the same but each section ... everything is a card"; evidence: the four
`settings-*-as-cards` files in `evidence/research/`, from screenshots of Apple, Windows, Google,
Linear, Vercel, GitHub, Raycast, Zed, Discord, Notion, Neon, Supabase, Clerk, Tailscale, Turso,
1Password and Slack). One anatomy for all four tabs, `settings-group` grown into the card:

- **Header inside the card**: the group's glyph, its title, one muted line saying what the card is
  for, and an optional trailing value (a count, a state, a badge), never a destructive act.
- **Rows**: icon, name with a muted meta line *under* it (last seen, added, a path), a badge beside
  the name where one marks it (*this machine*, *open on this machine*), and the control at the
  trailing edge. Hairlines between rows.
- **End**: after a separator, the acts that end something, the error tone on the act alone, never
  on the card's border or a red band (*sharpened 2026-10-02, the human's walk, ticket 31*: on the
  act's button alone, the row's glyph and name neutral).
- **Footer** (optional): one note, a `progress`, or one act.
- **Directories** (roles, members, workspaces) are not boxed inside a card: their title takes the
  card's title style, the tray sits under it, the record cards follow, so no box sits in a box.

The tabs, as the research recommends and the agent decides:

| Tab | Cards, in source order, one under the next (*corrected 2026-10-02, the human's walk, tickets 31 to 34: the half and full widths are gone*) |
| --- | --- |
| general | display: language, appearance, no sentence under the choice, *system* saying what it follows in its own tooltip · updates: the header states the state in words (up to date, available, downloading, restart to finish), version rows, the available version drawn only once a check finds a release (never *unknown*), *check for updates* an icon button with a tooltip whose `refresh-cw` turns while a check runs, *what's new* in a collapsible, the download as `progress` · diagnostics: the folder, its whole path as the meta line, folded under nothing, reveal an icon button with a tooltip whose closed folder opens when pressed |
| account | the ownership offer as a `callout` with *accept*, only when one stands · identity as the card's header: `avatar` initials, username, role `badge`, organization · password: *change* · machines: header value *n signed in*, this machine first with its badge, meta line *last seen · added*, sign out in each other machine's row menu (*corrected 2026-10-02, ticket 23*), *sign out all other machines* in the end · this machine: sign out (last) |
| organization | sync: the state as the header's value, the last-reached line, *sync*, the problem callout under it, never folded · Turso account, owner only · the signature or seal, its preview itself the button that chooses or replaces the image, *remove* its ending act · roles (directory) · members: the tray, then member tiles in a grid (`columnsFor`, 300 min, up to 3; `MEMBER_TILE_HEIGHT` 188): avatar, username and role badge on the heading, then password set, a machine signed in, workspaces held, joined, and at the foot permissions of their own and an offered organization where they apply · leaving (last) |
| workspaces | the directory: title and its line, the tray, the earlier-records callout, then the tiles in a grid (`columnsFor`, 300 min, up to 3; `WORKSPACE_TILE_HEIGHT` 174), each with its `building` glyph in a muted tile, the name, an *open on this machine* badge on the open one, then the members as a stack of initials with their count, the reader's access, and the day it was created |

(*Corrected 2026-10-03, the human's later walks, tickets 36 to 55:* the signature or seal is the
*organization stamp*, its picture in the card's header with replace and remove on it; the Turso
account card folded into leaving; roles are tiles like the members'; a workspace tile counts its
members, no stack of initials, and its *members* act opens the workspace's own page under
`/settings/workspaces/[id]` (facts and acts on top, its members as a directory, added from one
checklist sheet, each card opening *edit permissions*); the members, roles and workspaces
directories show two cards at one column, four at two and nine at three, then scroll in their own
area; and the workspace menu scrolls past five, its last row *workspace settings*.)

The table read until the walk: general's display and updates at half, diagnostics full; account's
offer, machines and this machine full, identity and password half; organization's sync and leaving
full, Turso beside the mark at half.

The two-column grid rests on the human's request, not on a product picture (every settings pane
the researchers saw is one column of 750 to 1000 px); it is kept to short, independent cards, in
source order, content capped near 1100 px, and judged on screenshots of the running app.

(*Superseded 2026-10-02, the human's walk: "each card is under the next card"; ticket 31.*) Every
tab is one column, as every pane the researchers saw is.

**Hand over ownership in the leaving group** projects the reader's own member record through
`toPageActions` over `memberActs`, filtered to `member.offerOwnership` and `member.withdrawOffer`,
and runs `memberHost.run(act.id, record)`, so label, icon and refusal come from the one declaration.
`offerOwnership`'s condition that somebody can be offered moves from `appliesTo` to `unavailable`
(*nobody has set a password yet*), so the act is shown refused rather than missing, on the card and
here alike.

**Sync's five states** (requirement 12). `RemoteSyncState` has no in-flight fact, so a small
`sync/activity.svelte.ts` counts runs through `syncWorkspaceNow` (`sync/workspace.ts`), which both
the button and autosync go through, exported from `sync/ui.ts`. `syncStatusOf` maps:

| State | From | Tone, icon |
| --- | --- | --- |
| up to date | `synced` | success, `circle-check` |
| syncing | in flight, over `synced` or `neverReached` | info, `refresh-cw`, not animated |
| not yet reached | `neverReached` | neutral, `cloud-off` |
| needs attention | `accountRefused`, `credentialRefused` | warning, `triangle-alert` |
| needs reconnecting | `needsReconnect` | error, `octagon-x` |

A problem keeps its state while a retry runs. `syncStandingSentence` splits into the state word and
a *last reached* line drawn whenever `lastReachedAt` is set.

**The workspace card** (`organization/workspace/component/directory.svelte`) keeps the disc and adds
*open on this machine*; the member count with `users`; the reader's own access from
`session.workspaces[i]` (`accessLevel`, `pinned`), worded as what they may do (*you may edit*,
*you may read*, *set for you*, *owner*), never *full access* or *no access*, which the interface
rule bans on the member card. Its acts gain `workspace.export` (`file-down`) and `workspace.import`
(`file-up`) in `primary`, after members, on every card, each refused by
`refusalOfEvery(EXPORT_FLAGS | IMPORT_FLAGS, standingOf(workspace.id), t)`, a standing built from
`workspacePermissionsIn` and `accessIn` for that workspace, not from `memberPermissions`, which is
the open workspace's. The host runs them: export is the save dialog, `api.transfer.get({ workspaceId })`,
the workbook writer and a reveal; import mounts one `WorkspaceImportDialog` for the record's
workspace, naming it in its title. `transfer.svelte` is deleted.

**The earlier-records callout** stands between the tray and the cards, names the open workspace it
brings the records into (a `{workspace}` parameter on `earlier.description`, en and ar), passes its
id explicitly, and with nothing open keeps its *open a workspace to bring them in* line and no act.

### Ending soon on the dashboard

Requirements 3, 6, 7.

`api.dashboard.get` already returns `endingSoonNoticeDays`. A new `dashboard/component/ending-soon.svelte`
is a ghost icon button (`calendar-cog`) at the end of the ending-soon section's header, given to
`section.svelte` as an optional `control` snippet for that rank only. It opens a popover with the
setting's name, a number field with steppers, *days*, and one line; it writes through
`useSetEndingSoonNoticeDays` (exported from `settings/ui.ts`) a short wait after the last change,
marks an invalid value on its own field, and on a failed write puts the old value back and lets the
shared handler say why. The success toast goes; the change is visible in place.

**With no contract in the window** the section's header is drawn in the rank's own place, with no
rows, reading *none end within the next {n} days*, and the same control; under the empty state when
nothing ranks at all. Rejected: a text control above the sections (two homes for one setting, and
not in the section's header), an act on the empty state alone (fails when other ranks hold rows),
the command menu alone (not on the dashboard).

**Every reader refreshes.** `dashboard/surface.ts`'s `endingSoonReaders` becomes a list of keys and
the contract surface contributes its list and record prefixes, so the contracts filter, a contract's
page and the schedule stop going stale (an existing gap). The command menu gains a dashboard place
`/?ending-soon`; `landing.svelte` reads it, opens the popover, and clears it with
`replaceState`. `settings/component/ending-soon.svelte` and its test are deleted.

### The card grid and the ledger

Requirements 18 to 20.

The list shell already lays records in columns (`recordMinWidth`, `listRows` in
`packages/design/src/lib/group.ts`, column-aware movement in `list/keyboard.ts`); no list turns it
on. In `list/`:

- a pure `columnsFor(width, min, gap, max = 3)` in `list/list.ts`, used by the viewport and the
  skeleton alike, replacing `floor(width / recordMinWidth)`, which ignores the gap and has no cap;
- `gap-3` on `rows.svelte`'s multi-column grid, which the skeleton already has;
- the selection checkbox stays beside the card in its cell, aligned to the top.

`record-card.svelte` gains `layout?: 'row' | 'tile'` and an optional `heading` snippet. A tile is a
column: a heading row (title, status, the actions control at its end), then the facts. The link over
the content and both action routes are untouched.

`Cell.Status` gains a labelled form (icon and word), used on tiles; rows keep the bare icon.

| Concept | `recordMinWidth` | `recordHeight` | Heading | Facts (icon, `text-xs`) | Read change |
| --- | --- | --- | --- | --- | --- |
| tenant | 300 | 144 | name | national id (`id-card`, ltr), phone; a chip per non-zero contract status count, word included; *no contracts* when all are zero | none |
| complex | 300 | 120 | name | location (`map-pin`); units, occupied, vacant, zeros hidden | none |
| unit (a complex's units) | none, a row | 64, the row it has | name, status with word | occupant (`user`) | none |
| contract (all three surfaces) | 300 | 184 | tenant name or reference, status with word | reference (`hash`), dates (`calendar-range`), cost per interval, paid of expected with the ring, payments when above zero, its units | units' names through `contract_unit`, gated on unit view |

The heights are starting values, **prototyped in Arabic on real workspace data before they are
fixed**, since a card taller than its declared height overlaps the next. Each concept's card moves
into its own component (`tenant/component/card.svelte` and so on; contract keeps `record.svelte`).

**The ledger** (`payment/component/ledger.svelte`) stays one column by month. A row becomes two lines
at 64 px: date with the amount at its end; then, muted and truncated, the method with its glyph, the
reference (ltr) and the note (`sticky-note`). With none of the three, one line, centred. Method
glyphs: cash `hand-coins`, bank transfer `landmark`, cheque `pen-line`, Ejar `globe`; not `banknote`
(the contract card's payment count) nor `coins` (the dashboard's outstanding). The method labels
move into one shared map, replacing the copies in `payment/component/details.svelte` and
`form.svelte`. `payment.getMany` already returns all three; no read change.

## Interfaces

| Side | Added or changed |
| --- | --- |
| Rust commands | `session_machines -> Vec<MachineView>`, `session_end_machine(machine_id) -> SessionsEnded`, both `Gate::Own`; `workspace_query`, `workspace_batch`, `as_member` |
| `MachineView` | `{ id, name: string \| null, seenAt, createdAt, isThisMachine, mayEndAlone }` |
| tRPC | `organization.session.machines` (query), `organization.session.endMachine({ machineId })`; `transfer.get/importWhole/held` take `{ workspaceId? }` through `procedure.permittedIn` |
| TS host | `OrganizationHost` gains `machines`, `endMachine`; `WorkspaceHost` gains `query`, `batch`; `Context` gains `databaseOf` |
| Acts | `workspace.export`, `workspace.import`; `WorkspaceActContext.standingOf`; `WorkspaceHostRequests.exportFile/importFile`; `member.offerOwnership` refusal moves to `unavailable` |
| Callers that change | `transfer/component/import-dialog.svelte` (`held({ workspaceId })`, the workspace in its title); `workspace/query.ts` `useImportRecords` input; `app-database-records.svelte`; `transfer.svelte` deleted; `end-other-sessions.svelte` replaced by the machines group |
| Rule counts | [[rules/api-layer]]'s procedure counts and kinds move with the three new procedures and the new declaration, in the same change |

## Data Model

Organization store: `machine_sign_out` and `machine_name` (above), created by `SCHEMA` and
`complete_schema`; `TABLES` from 15 to 17; the `machine` table is not altered, so its column pin
stays at four. [[contexts/desktop/organization]]'s table count is corrected in the same change.
Local record: `HeldOrganization::machine_signed_out`. No workspace migration.

## Technical Approach

The strands are independent; within each the order below holds.

1. **The shared blocks first**: the `item` primitive, `settings-group`, `settings-row`, the section
   switch's icons. Every settings ticket draws on them.
2. **Settings sections** onto the blocks, one section per ticket: general (with ending soon removed
   only once 4 lands), account (without machines), organization (sync states with the activity
   count, the Turso row, the mark, leaving with handover), workspaces (cards' words and access).
3. **Machines**: Rust tables, name, mark, checks and `end_machine` with their tests; then the
   commands and router; then the machines group in the account section. The Rust half lands before
   the interface so the two-machine check runs against it.
4. **Ending soon on the dashboard**, then its removal from general in the same ticket, so the
   setting is never unreachable between commits.
5. **Workspace transfer**: the remote module and commands; then `databaseOf` and `permittedIn` with
   the router tests on two memory workspaces; then the acts, the host and the callout, deleting the
   block below the cards last.
6. **Grid**: `columnsFor`, the gap and the tile layout in the shell and the card; a prototype of the
   four cards on real data in Arabic and English to fix the heights; then one ticket per concept;
   the ledger rows.
7. **Rules**: [[rules/interface]]'s four sections with the tickets that change their subject, and
   [[rules/api-layer]]'s counts with the procedures.

## Integration

- The organization store and its replication, which effort 838's permissions and 828's register
  also read; the heartbeat, the sign-in paths and the upgrade walk.
- The lease's pipeline client, generalised and shared rather than copied.
- The command menu (a dashboard place, the workspace acts through `organization/palette.ts`).
- The dashboard's keys and the contract surface's, through the settings contribution.

## Migration

A machine on this version completes the two tables on its next pull; a machine on an older version
ignores them, which is why its single sign-out is refused and *all others* still reaches it. Rows
from before this land have no name until that machine signs in or resumes on this version, and show
the fallback. Nothing in a workspace changes.

## Testing Strategy

| Criterion | Check |
| --- | --- |
| 1, 2, 5 | `app/tests/settings-area.svelte.test.ts` over each section as owner and as member: every `[data-settings-row]` has an svg and a name; every `[data-row-tone=error]` is last in its group with an svg, no other control carries the tone; within a group buttons all carry an svg or none do; `section-switch` links carry an svg; each confirmation's text names what ends |
| 3, 4 | general's rows are exactly the four; no button named *save* anywhere; `api.settings.set` rejected reverts locale and appearance, and the dashboard popover |
| 6, 7 | `dashboard/tests/landing.svelte.test.ts`: the header control writes and the refetched data redraws; with no ending-soon rank the empty header and control are drawn, and an answer holding the rank fills it; the contracts list key is invalidated; the palette place opens the control; persistence rests on the existing set-then-get procedure test |
| 8 | settings-area: account's order |
| 9 to 11 | Rust, two `OrganizationStore`s over one replica with `Memory` credentials, each with its own `machine_id`: both machines listed with this one first and flagged, another member's absent, one seen 30 days ago present, a nameless row `null`; A ends B, one heartbeat on B reaches the wall and forgets the key, A and a third machine untouched, `session_epoch` and the vault unmoved, B signed in again stays in; B closed when ended is refused at `resume` before the key is spent; ending one's own refused; `sent = false` against a server that answers nothing; *all others* clears the rows; a machine with no name row refused alone; the name stored sealed, not rewritten when unchanged, trimmed and capped. TS: router map and gates, the sentences, a component test for order, fallback name and the confirmation naming the machines. **By hand before merge**: two installs, end one while it is offline, bring it back, it reaches the wall |
| 12 | `sync/tests/status.test.ts` over the mapping including in flight; `standing.svelte.test.ts` over each state's icon and tone, the last-reached line, sync now, the callout under the state |
| 13, 14 | settings-area: the Turso row connected with forget last and the revoke text, and not held with an icon-bearing reconnect; member leaving is disconnect alone; owner leaving is handover, disconnect, delete, and handover calls `memberHost.run('member.offerOwnership', ...)` |
| 15 | `transfer/tests/router.test.ts` on two memory workspaces, A open and B with known records: `get({ workspaceId: B })` equals B's file and `get()` A's; `importWhole` into B leaves A unchanged; B read-only refuses import there while A's passes; a flag pinned off in B alone refuses there; no grant refuses; status computed at read. Rust `remote.rs` against the loopback server: host and token from the signed record, value parity with `proxy.rs`, batch rollback, the four refusals, and no file created in the data directory. Component: a non-open card offers both, refusals per workspace, no block below the cards, the dialog's confirm carries the id. **By hand**: export a workspace never held while another is open; no `ws-<id>.db` appears |
| 16, 17 | `organization/workspace/tests/directory.svelte.test.ts`: the open words, member count, access word; the callout above the cards names its workspace and passes its id |
| 18 | `columnsFor` unit tests; `listRows` three to a row; keyboard across three columns in both directions; a thousand-record harness draws fewer cards than records. Column counts at real widths in the running app |
| 19 | one component test per concept card: the status word visible, every fact with an svg, no zero count, a contract's units |
| 20 | ledger: method, reference and note shown; date and amount alone without them; month headers stay |
| 21 | the design package's node tests (contrast, motion, typography, shape, mirrored icons) stay green; by hand in the running app: Arabic and English, light and dark, keyboard only, reduced motion |
| 22 | the rule sections read as built; `index.mjs` regenerated, `validate.mjs` clean |

## Operational Considerations

- The two by-hand checks (two-machine sign-out, export of a never-held workspace) are human checks,
  handed over together at the close.
- A transfer of a workspace that is not open is online only, and says so when pressed.
- Changesets ride with their tickets: the settings look, machines, the dashboard control, workspace
  transfer, and the grid are each user-visible.

## Technical Risks

- **The sign-out check placed wrong signs out every machine, or none.** It shows in the two-store
  tests first; the acknowledgement test (B signed in again stays in) is the one that catches a mark
  never written.
- **`whoami::devicename` differs from what the person calls the machine** on Windows (the computer
  name, not a friendly one). Shows on first run; the fallback stays honest.
- **Hrana value mapping drifts from the proxy's** (large integers, blobs). The parity test pins it.
- **Card heights clip in Arabic.** The prototype fixes them before the concept tickets.
- **`item` from the CLI fails the design package's shape or motion tests.** Shows on add; its
  spacing is the primitive's own and tolerated.

## Constraints and notes of each ticket

### 01 · feat(design): the settings group and row, and the section switch carries icons

**Constraints.**

- Read [[references/shadcn-svelte]] before running the CLI.
- `settings/section.ts` loads under Node; no lucide import there.
- The record surface also draws the switch; its icon stays optional and unset there.

### 02 · feat(desktop): the general section reads as grouped rows

**Constraints.**

- This is a user-visible change: it carries its own changeset ([[references/changesets]]).
- The two description lines of language and appearance become the group's one footer line, in both locales.

### 03 · feat(desktop): the account section reads as sign-in and security

**Constraints.**

- This is a user-visible change: it carries its own changeset ([[references/changesets]]).

### 04 · feat(desktop): sync shows its state at a glance

**Constraints.**

- This is a user-visible change: it carries its own changeset ([[references/changesets]]).
- This reverses effort 828's requirement 25 at the human's choice of 2026-10-02; say so in `sync/status.ts`'s header.

### 05 · feat(desktop): the Turso account reads as a connection, and the mark as a row

**Constraints.**

- This is a user-visible change: it carries its own changeset ([[references/changesets]]).
- Blocked by 04 only because both edit `settings-organization.svelte`.

### 06 · feat(desktop): leaving tells owner and member apart

**Constraints.**

- This is a user-visible change: it carries its own changeset ([[references/changesets]]).

### 07 · feat(desktop): a workspace card says it is open, who holds it and what you may do

**Constraints.**

- This is a user-visible change: it carries its own changeset ([[references/changesets]]).
- This reverses what effort 843 took off the card, at the human's choice of 2026-10-02; the directory's comment says so.

### 08 · feat(desktop): a machine is named, listed, and signed out on its own

**Constraints.**

- [[rules/credentials]] binds: no token or session secret crosses; the commands hand over names and times.
- Confirm `whoami`'s 2.x `devicename` signature in its docs before relying on it ([[protocol]]).
- Correct [[contexts/desktop/organization]]'s table count in the same commit.
- No changeset: nothing a person sees changes until ticket 09.

### 09 · feat(desktop): the account section lists your machines

**Constraints.**

- This is a user-visible change: it carries its own changeset ([[references/changesets]]).
- The two-machine check by hand is ticket 20's.

### 10 · feat(desktop): ending soon is set from the dashboard

**Constraints.**

- This is a user-visible change: it carries its own changeset ([[references/changesets]]).

### 11 · feat(desktop): a workspace that is not open is reached over Turso

**Constraints.**

- [[rules/credentials]]: the credential never leaves Rust; the caller names a workspace id, never a host.
- No changeset: nothing a person sees changes until ticket 13.

### 12 · feat(desktop): the transfer procedures take a workspace

**Constraints.**

- No changeset: nothing a person sees changes until ticket 13.

### 13 · feat(desktop): a workspace's file moves from its card

**Constraints.**

- This is a user-visible change: it carries its own changeset ([[references/changesets]]).
- The by-hand check of a never-held workspace is ticket 20's.

### 14 · feat(desktop): the list shell lays tiles in a grid

**Constraints.**

- No changeset: nothing a person sees changes until tickets 16 to 18.

### 15 · chore(desktop): the four cards are judged on real data

**Constraints.**

- Real query data, never mock data, on the workspace switcher.
- Read [[rules/interface]]'s *The visual reference* and open the book where it routes, for card hierarchy and balance.

### 16 · feat(desktop): tenants are a grid of cards

**Constraints.**

- This is a user-visible change: it carries its own changeset ([[references/changesets]]).

### 17 · feat(desktop): complexes are a grid of cards, and units keep their rows

**Constraints.**

- This is a user-visible change: it carries its own changeset ([[references/changesets]]).

### 18 · feat(desktop): contracts are a grid of cards that name their units

**Constraints.**

- This is a user-visible change: it carries its own changeset ([[references/changesets]]).
- [[rules/data]], under *List reads*: the units are read in the list's own query, not per row.

### 19 · feat(desktop): the ledger says how each payment was made

**Constraints.**

- This is a user-visible change: it carries its own changeset ([[references/changesets]]).

### 21 · feat(desktop): a settings section is a grid of cards, and its detail folds

**Constraints.**

- This is a user-visible change: it carries its own changeset ([[references/changesets]]).
- Reading order stays source order; no masonry.

### 22 · docs(aep): a context says which component shows what

**Constraints.**

- Say what the repository does, not what it might do; a component the package does not hold is named only as a gap.
- No source change.

### 23 · feat(desktop): a machine is signed out from its row's menu

**Constraints.**

- User-visible: it carries its own changeset ([[references/changesets]]).
- Choose the menu by [[contexts/desktop/components]].

### 24 · fix(desktop): a machine signed out on its own cannot act before its next heartbeat

**Constraints.**

- No schema change.

### 25 · fix(desktop): a workspace that is not open exports its units' derived status

**Constraints.**

- No schema change.

### 26 · fix(desktop): every ending act's confirmation says what brings it back

**Constraints.**

- User-visible: it carries its own changeset ([[references/changesets]]).

### 27 · docs(aep): the rules, contexts and references say what was built

**Constraints.**

- Say what the code does now; no source change.

### 28 · fix(desktop): the act gate knows its machine and its member

**Constraints.**

- No schema change.

### 29 · fix(design): a settings row carries its own menu

**Constraints.**

- No behaviour change: the menu, its confirmation and its refusal stay as ticket 23 built them.

### 30 · fix(desktop): a sign-in reads the sign-out count it has just pulled

**Constraints.**

- No schema change. Keep the order the context states (pull, then check) wherever it already holds.

### 31 · feat(desktop): the settings cards stand in one column, and only an act is red

**Constraints.**

- User-visible: it carries its own changeset ([[references/changesets]]).
- Choose components by [[contexts/desktop/components]].

### 32 · feat(desktop): members are a grid of cards that say more

**Constraints.**

- User-visible: it carries its own changeset ([[references/changesets]]).
- Read only what the member read already answers, or add a field the router can derive without a schema change.
- Choose components by [[contexts/desktop/components]].

### 33 · feat(desktop): a workspace card says more and looks better

**Constraints.**

- User-visible: it carries its own changeset ([[references/changesets]]).
- No schema change.
- Choose components by [[contexts/desktop/components]].

### 34 · feat(desktop): the update and folder icons move, and the seal is its own control

**Constraints.**

- User-visible: it carries its own changeset ([[references/changesets]]).
- Motion through the repository's motion tokens and its reduced-motion rule ([[rules/interface]]).
- Choose components by [[contexts/desktop/components]].

### 35 · docs(aep): the plan and the rules follow the human's walk

**Constraints.**

- No source change.

### 36 · feat(desktop): the organization stamp is removed from its own picture

**Constraints.**

- User-visible: it carries its own changeset ([[references/changesets]]).
- Keep code identifiers (`mark`) as they are; only the words change.

### 37 · feat(desktop): a member card shows its facts as four tinted fields

**Constraints.**

- User-visible: it carries its own changeset ([[references/changesets]]).

### 38 · feat(desktop): leaving holds the Turso account, and a button says its act without a repeated glyph

**Constraints.**

- User-visible: it carries its own changeset ([[references/changesets]]).
- Choose components by [[contexts/desktop/components]].

### 39 · feat(desktop): roles are cards like the members, in their order

**Constraints.**

- User-visible: it carries its own changeset ([[references/changesets]]).
- Match the member card's look ([[contexts/desktop/components]]).

### 40 · feat(desktop): every dangerous act asks first

**Constraints.**

- User-visible where something was unconfirmed: it carries its own changeset ([[references/changesets]]).
- Choose components by [[contexts/desktop/components]].

### 41 · refactor(desktop): a card's tinted field is one cell

**Constraints.**

- User-visible: it carries its own changeset ([[references/changesets]]).
- Choose components by [[contexts/desktop/components]]; every line at a fixed leading so the declared height holds in Arabic.

### 42 · feat(desktop): the tenant card takes tinted fields

**Constraints.**

- User-visible: it carries its own changeset ([[references/changesets]]).
- Choose components by [[contexts/desktop/components]]; every line at a fixed leading so the declared height holds in Arabic.

### 43 · feat(desktop): the complex card takes tinted fields

**Constraints.**

- User-visible: it carries its own changeset ([[references/changesets]]).
- Choose components by [[contexts/desktop/components]]; every line at a fixed leading so the declared height holds in Arabic.

### 44 · feat(desktop): the contract card takes tinted fields

**Constraints.**

- User-visible: it carries its own changeset ([[references/changesets]]).
- Choose components by [[contexts/desktop/components]]; every line at a fixed leading so the declared height holds in Arabic.

### 45 · feat(desktop): the workspace card takes tinted fields

**Constraints.**

- User-visible: it carries its own changeset ([[references/changesets]]).
- Choose components by [[contexts/desktop/components]]; every line at a fixed leading so the declared height holds in Arabic.

### 46 · feat(desktop): the account's machines are one card, and its acts sit quietly in the headers

**Constraints.**

- User-visible: it carries its own changeset ([[references/changesets]]).
- Choose components by [[contexts/desktop/components]].

### 47 · feat(desktop): the organization stamp sits beside its name, its controls drawn with care

**Constraints.**

- User-visible: it carries its own changeset ([[references/changesets]]).
- Choose components by [[contexts/desktop/components]].

### 48 · feat(desktop): a workspace card counts its members without a stack of initials

**Constraints.**

- User-visible: it carries its own changeset ([[references/changesets]]).
- Choose components by [[contexts/desktop/components]].

### 49 · feat(desktop): a workspace's members are managed on a page of its own

**Constraints.**

- User-visible: it carries its own changeset ([[references/changesets]]).
- Choose components by [[contexts/desktop/components]].
- No schema change; no change to what the router or Rust allows.

### 50 · feat(desktop): a workspace page adds a member by search and shows its members as cards

**Constraints.**

- User-visible: it carries its own changeset ([[references/changesets]]).
- Choose components by [[contexts/desktop/components]].
- No schema change; no change to what the router or Rust allows.

### 51 · feat(desktop): a workspace's members are a directory, added in a sheet and edited in one

**Constraints.**

- User-visible: it carries its own changeset ([[references/changesets]]).
- Choose components by [[contexts/desktop/components]].
- No schema change; no change to what the router or Rust allows.

### 52 · feat(desktop): members are added to a workspace from one checklist

**Constraints.**

- User-visible: it carries its own changeset ([[references/changesets]]).
- Choose components by [[contexts/desktop/components]].
- No schema change; no change to what the router or Rust allows.

### 53 · feat(desktop): the settings directories show a few rows of cards and scroll

**Constraints.**

- User-visible: it carries its own changeset ([[references/changesets]]).
- Choose components by [[contexts/desktop/components]].

### 54 · chore(desktop): the seed fills the organization with roles, members and workspaces

**Constraints.**

- Development only: nothing under `src/` or `tauri/src/` changes; no changeset (it is not user-visible).
- No credentials in the script; it never reads the vault or the keyring.

### 55 · feat(desktop): the workspace menu scrolls past a few workspaces

**Constraints.**

- User-visible: it carries its own changeset ([[references/changesets]]).
- Choose components by [[contexts/desktop/components]].

## Tickets dropped as obsolete

### 20 · chore(desktop): the human checks

Blocked by: 06, 09, 10, 13, 16, 17, 18, 19, 21, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55

Authoritative: [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]], and [[efforts/846-the-settings-and-the-record-cards-are-rethought/spec]] for the approach.

Everything a test cannot see is checked in the running application and handed to the human together at the close: both directions, both appearances, the keyboard alone and reduced motion across every surface the effort changed, the two-machine sign-out, and the export of a never-held workspace.

Traces requirements 9, 10, 15 and 21, and criteria 10, 15, 18 and 21.

- Every surface in criteria 1 to 20 walked in Arabic and English, light and dark, by keyboard alone, and with reduced motion on, with screenshots.
- The grids show three, two and one columns at real widths.
- Two installs: one machine ended while offline reaches the wall when it comes back; ended while closed, at its next launch.
- A workspace never held on this machine is exported while another is open, and no `ws-<id>.db` appears.
- The human's verdict on each is recorded here.

**Verdict.** Obsolete 2026-10-03, released by the human: "push changes; update pr/issue be ready for merge". The human walked the running app across 2026-10-02 and 2026-10-03 (tickets 30 to 55 are those walks' notes), in English, at the window widths they used. The boxes above stay unticked because no one recorded each check as passed: Arabic, dark appearance, keyboard alone and reduced motion were not walked as a set; the two-install sign-out and the export of a never-held workspace were not run. They are named in the pull request for whoever merges.

**Constraints.**

- Ask before driving the application while the human is at the machine.
