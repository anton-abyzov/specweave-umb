# Share files dialog: links and Share with a person work or say how to turn them on

## Problem

The owner, December 27, 2026, with a screenshot of **Share files** on his own machine: "Investigate deeply why this share doesn't work with, for example, a Persi account. Also, other buttons are not clickable and not working."

In the screenshot only **Save as zip** works. **Private link**, **Public link** and **Share with a person** are dimmed, and the one line under them says "Turn on Web links and connect this machine to Connect."

Evidence (app `origin/main` `30f8d48f7`; five read-only maps in `reports/maps/`):

1. **Web links is off, and the dialog cannot turn it on.** The setting defaults to off (`packages/contracts/src/settings.ts:2028`). On the owner's machine it was never set (no `shareWebLinks` key in the settings file, no `web_links_toggled` event, no grants), while the machine is linked to Connect and runs its managed tunnel. The only switch is in Settings > Integrations > Sharing (`SharingSettings.tsx:551-605`), and no other screen links there. The dialog shows a plain `<span>` (`LinkGrantDialog.tsx:506-508`).
2. **The hint names the wrong cause.** One sentence covers `setting === false || linked === false` (`LinkGrantDialog.tsx:476-480`), so a linked machine is told to "connect this machine to Connect".
3. **"Share with a person" is a dead control.** `ShareDialog.tsx:939-943` renders it with a literal `disabled`, no handler and no reason. Named-account sharing is increment 1785, planned and unbuilt; the `account` channel always refuses (`Grants.ts:168-170`). 1930 AC-20 asked for "shown as unavailable until 1785 ships", but the dialog never says so.
4. **Other disabled states give no reason.** The link buttons need settings write access, a connected machine and a known Connect state (`LinkGrantDialog.tsx:481-487`); none of those has a message. The hint is also hidden when the selection has a conflict.
5. **A person can already share with one other person, but nothing says how.** A private link with **Allow copies** gives the recipient **Open in Persi** and "Receive from a link" (`bundlePolicy.ts:143-146`, `ReceiveLinkDialog.tsx`). The grant form defaults to view only (`LinkGrantDialog.tsx:259`), which a recipient's app refuses.
6. **Smaller control defects in the same dialog** (from the code audit, to be reproduced in the fixture before fixing): a disabled label can be selected as text (the highlighted "a" in the screenshot; disabled buttons are `pointer-events-none` with no `select-none`); leaving out the only page empties the dialog with no way back (`ShareDialog.tsx:878-884`); a failed preview locks every Include and Leave out (`:864`); the Excluded list opens and closes by itself at 6 or 7 rows (`:465`); Create link can stop without a message (`LinkGrantDialog.tsx:288`); the footer puts the hint between the buttons.

## Scope

In:
- The three channel buttons are clickable whenever the selection can be shared. Each blocking cause gets its own sentence and its own action inside the dialog: Web links off (turn it on there), machine not linked to Connect (open Machines settings), signed out of Connect, no settings access, machine offline.
- **Share with a person** makes a private link that allows copies and shows what the recipient does with it. It says plainly that it does not send to a named Persi account.
- The control defects in Problem 6 that reproduce.
- Unit tests, a headless fixture with before and after screenshots, the user guide, eight catalogs.

Out:
- Sharing with a named Persi account (People, invites, delivery, per-person revoke). That is increment 1785: an auth and relay change that needs the owner's approval.
- Any server, contract or relay change. The person-only check on the setting and on grants stays as it is.
- Turning Web links on by default, or for the owner on his machine.
- The Sharing settings page layout.

## Acceptance Criteria

- [ ] AC-01: With Web links off on a linked machine, **Private link**, **Public link** and **Share with a person** are enabled. The line under them says Web links is off and does not mention connecting the machine.
- [ ] AC-02: Opening any of the three with Web links off shows the Web links switch in that form. Turning it on sends exactly `{ patch: { shareWebLinks: true } }` for that machine; when the setting arrives the form's **Create link** becomes usable without reopening anything. A refused save shows an error and leaves the switch off.
- [ ] AC-03: With the machine not linked to Connect (or linked without a tunnel) the form says so and offers **Open Machines settings**, which goes to `/settings/machines` for that machine. Create link stays disabled. The Sharing settings page shows no second Web links switch in its own grant forms when the setting is on.
- [ ] AC-04: Signed out of Connect, without settings write access, and with the machine offline each show their own sentence, and the buttons are disabled only in those cases, while the preview is loading, or when the selection is empty or has a name conflict.
- [ ] AC-05: **Share with a person** opens a form titled so, with access preset to **Allow copies**, that sends `channel: "private-link"`, `permission: "copy"`. The form states that anyone with the link and passcode can open it and that sending to a named Persi account is not available yet. The receipt lists the recipient's steps (Open in Persi, or Receive from a link).
- [ ] AC-06: Each Problem 6 defect that reproduces in the fixture is fixed: disabled labels are not selectable; leaving out the last page offers **Restore selection**; Include and Leave out work after a failed preview; the Excluded list keeps the state the person chose; an interrupted Create link shows a message; the footer keeps the four actions in one group with the hint below.
- [x] AC-07: `apps/web/tests/share-dialog/verify.mjs` drives the real dialog headless with real clicks through AC-01 to AC-06, fails on the `origin/main` components, passes on the branch, and writes before and after screenshots. `docs/operations/checks.md` lists it.
- [x] AC-08: `docs/user/sharing.md` describes the new behaviour; every new phrase is in the eight catalogs and no stale phrase remains; the web typecheck, the web build and the touched test files pass.

## Approach

All changes are in `apps/web` and `docs`.

1. **Fixture first** (`apps/web/tests/share-dialog/`, from the `copy-link` template, real `ui/dialog`): scenes for Web links off, on, not linked, signed out, no access, offline, last page, failed preview. Capture "before" on `origin/main` before touching components.
2. **`LinkGrantDialog.tsx`**: `useLinkEnvironment` returns one `blocker` (`signed-out`, `no-access`, `offline`, `web-links-off`, `not-linked`, or none). `LinkActions` takes the list of channels to offer (`private-link`, `public-link`, `person`) and an `inlineSetup` flag; buttons stay enabled for `web-links-off` and `not-linked`. `LinkGrantDialog` gets a `mode` (`person` presets copy, own title and notes) and renders the existing `WebLinksSetting` for `web-links-off`, a router link for `not-linked`. The receipt carries `person: true` to show recipient steps.
3. **`ShareDialog.tsx`**: drop the placeholder buttons; always render `LinkActions` (disabled with the preview state); footer regrouped with `buttonOrder="source"` and `select-none`; Restore selection; choices usable after a preview error; Excluded list state owned by the person.
4. **`SharingSettings.tsx`**: pass `inlineSetup={false}`-equivalent so its forms keep one switch; show the server's refusal text when the save is refused.
5. Tests: update `ShareDialog.test.tsx`, `LinkGrantDialog.test.tsx`, `SharingSettings.test.tsx`; catalogs; guide.

Rejected: building 1785 here (auth change, relay work, owner approval). An "unavailable" label on Share with a person (keeps a dead button; the owner asked for it to work). A link to Settings instead of an inline switch (leaves the dialog and loses the selection). Enabling Web links by default (the setting is a recorded person decision).

Risk: the public repository. Fixtures use generic names; the owner's screenshot and machine name stay out of the repository and the pull request.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Share with a person is a private copy link with recipient steps, not named-account sharing (reversible; replaced when 1785 ships). This reverses 1930 AC-20's "shown as unavailable".
- D-02 Web links can be turned on from the share form with the same switch and the same person-only server check as Settings (reversible).
- D-03 Not linked to Connect: route to Machines settings rather than linking from the dialog (reversible).
### Open
- D-04 Whether to build 1785 (named Persi account sharing). Owner decision; not needed to close this increment.

## Tasks

### T-01 Headless fixture and before screenshots
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/web/tests/share-dialog/vite.config.ts, repositories/anton-abyzov/specwithcode/apps/web/tests/share-dialog/index.html, repositories/anton-abyzov/specwithcode/apps/web/tests/share-dialog/main.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/share-dialog/mocks.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/share-dialog/fixture.css, repositories/anton-abyzov/specwithcode/apps/web/tests/share-dialog/verify.mjs | Test: node apps/web/tests/share-dialog/verify.mjs <evidence>/before-main (fails on main: 9 of 10 scenes)

### T-02 Link blockers, inline Web links switch and Machines link
- AC: AC-01, AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/shareBundles/LinkGrantDialog.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/shareBundles/LinkGrantDialog.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/shareBundles/SharingSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/shareBundles/SharingSettings.test.tsx | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/shareBundles/LinkGrantDialog.test.tsx apps/web/src/components/shareBundles/SharingSettings.test.tsx

### T-03 Share with a person
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/shareBundles/LinkGrantDialog.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/shareBundles/LinkGrantDialog.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/shareBundles/ShareDialog.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/shareBundles/sharePreviewModel.ts | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/shareBundles/LinkGrantDialog.test.tsx

### T-04 Share dialog controls
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/shareBundles/ShareDialog.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/shareBundles/ShareDialog.test.tsx | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/shareBundles/ShareDialog.test.tsx

### T-05 Catalogs, guide, checks row
- AC: AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/shareBundles/de.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/shareBundles/es.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/shareBundles/fr.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/shareBundles/ja.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/shareBundles/ko.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/shareBundles/pt.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/shareBundles/ru.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/shareBundles/zh.ts, repositories/anton-abyzov/specwithcode/docs/user/sharing.md, repositories/anton-abyzov/specwithcode/docs/operations/checks.md | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/i18n/i18n.test.ts

### T-06 After screenshots, checks, review, pull request
- AC: AC-07, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/web/tests/share-dialog/verify.mjs | Test: node apps/web/tests/share-dialog/verify.mjs <evidence>/after
