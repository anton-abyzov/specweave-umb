<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=unknown depth=standard repo=repositories/anton-abyzov/specwithcode base=fd1623d2cf87789c90214504392e935f33aa1c2a head=28daaaa290844f2018633a0e6a4364fe25dbd063 at=2026-12-30T00:08:23.894Z -->
# Review: 2111 PR #2258 Restore tests for rules only deleted tests covered
Verdict: ship · risk: low · 78 files · 8 findings (0 critical, 0 high, 6 medium, 2 low)
Reviewer context: new session (Gemini 4 Neon on Antigravity reviewing Claude Opus 5.6; commit `28daaaa290844f2018633a0e6a4364fe25dbd063`, base `50567e09384d187b4923fa98e3629efee633daa2`)

## [medium] apps/server/src/cli/mods.test.ts:59-71 T-0362 does not prove mod-approvals.json is read
`T-0362` targets `apps/server/src/cli/mods.ts:101-121`, including reading `paths.modApprovalsPath` (`:101-108`) as well as printing `mod.status` and `mod.permissions`. The restored test writes a mod folder with no `mod-approvals.json` and only asserts `"status-clock 1.0.0: pending (permissions: threads:read)"`. If `cli/mods.ts:101-105` skipped reading `mod-approvals.json` and defaulted `approvals` to `{}`, this test would still pass. The `m-1.json` mutation only replaced `${mod.status}` with `installed` at `cli/mods.ts:117`, so it verified output formatting rather than approvals-file loading. Fix: write an approval entry to `mod-approvals.json` (for example for a second mod) and assert its approved/denied status alongside the pending mod.

## [medium] apps/desktop/src/screenShare/screenShareWindows.logic.test.ts:118-125 T-0099 omits `#who { min-width: 0 }`
In `apps/desktop/src/screenShare/screenShareWindows.logic.ts:305-309`, `#who` is the flex item wrapping `#name` (`#who { display: flex; min-width: 0; font-weight: 600; }`). In CSS flexbox, without `min-width: 0` on `#who`, `#who` defaults to `min-width: auto` and cannot shrink below the remote name's min-content width, so `#name`'s own truncation rules cannot stop a long name from pushing `#fixed` and `#stop` off the 620 px banner. `T-0099` names `/#who \{[^}]*min-width: 0;/`, but `screenShareWindows.logic.test.ts:118-125` only asserts `#name`, `#fixed`, and `#elapsed, #stop`. Fix: add `expect(html).toMatch(/#who \{[^}]*min-width: 0;/);`.

## [medium] apps/server/src/preview/localServerPage.test.ts:16-22 T-0514 omits the upper code-point bound `<= 0x10ffff`
`codePointToString` (`apps/server/src/preview/localServerPage.ts:48-54`) guards `codePoint > 0`, `codePoint <= 0x10ffff`, and `!(codePoint >= 0xd800 && codePoint <= 0xdfff)` before calling `String.fromCodePoint(codePoint)` (which throws `RangeError` above `0x10ffff`). `localServerPage.test.ts:18-20` checks `&bogus;`, `&#0;`, and `&#xD800;`, but omits an out-of-range entity such as `&#x110000;`, and `m-1.json` only mutated `codePoint > 0`. Fix: include `&#x110000;` in both the input and expected output at `:18-20`.

## [medium] apps/web/src/components/chat/ChatSettingsDialog.test.tsx:90-96 T-0925 never tests `assistant = false`
`T-0925` covers both `CHAT_SETTINGS_LEAD` (`ChatSettingsDialog.tsx:79`) and the `{assistant ? ... : null}` cross-machine personal-data notice (`ChatSettingsDialog.tsx:133-138`). Every case in `ChatSettingsDialog.test.tsx` leaves `state.assistant = true`, so dropping the `assistant` guard (rendering the personal-data notice unconditionally) still passes. Fix: add a check with `state.assistant = false` asserting `"Facts about you belong with your personal assistant"` is absent.

## [medium] apps/web/src/components/onboarding/MacAppsRow.test.tsx:92-98 T-1580 never tests `open = true`
`MacAppsRow.tsx:88` renders the `"Not allowed"` chip when `state.kind === "not-allowed" && !open`. `MacAppsRow.test.tsx:92-98` tests `off` closed and `requested: true` (`needs-reopening`) closed, but never tests `off` with `open = true`, so dropping `&& !open` at `MacAppsRow.tsx:88` passes every test. Fix: add an open-row render for `off` asserting `chips()` is empty.

## [medium] apps/web/src/components/settings/PhoneConnectSettings.test.tsx:136-144 T-1855 drops the private-address scope assertion
`PhoneConnect.logic.ts:103` states `"Signed in as {account}. It gets a private address that only your account can use."`. `T-1855` names both the signed-in account identity and the private-address access-scope disclosure, and `PhoneConnect.logic.test.ts:1-23` never exercises `connect.kind === "off"`. `PhoneConnectSettings.test.tsx:141` asserts only `"Signed in as sam@example.com."`, so deleting the private-address scope clause would pass. Fix: assert `"Signed in as sam@example.com. It gets a private address that only your account can use."`.

## [low] apps/web/src/components/onboarding/IPhoneRow.test.tsx:69-82 T-1574 omits two of the three privacy/takeover limits
`T-1574` notes that no test guards the camera/mic/Face ID limit (`IPhoneRow.tsx:136-138`) or the inactivity/unlock stop limit (`IPhoneRow.tsx:141-143`) alongside pickup pause (`IPhoneRow.tsx:146`). Neither `IPhoneRow.test.tsx` nor `IPhoneRow.container.test.tsx` checks those two lines; `IPhoneRow.test.tsx:71-77` asserts only the pickup pause line, approval step, and Apple support link (matching the TSV's `Smallest test` sketch). Fix (optional): add both lines to the `for` list at `:71-75`.

## [low] apps/web/src/components/chat/ComposerSkillsPopover.test.tsx:1-155 withdrawn T-0986 adds a slow jsdom suite duplicating T-0985
`T-0986` was withdrawn (`clear` in `tests-verdicts.tsv`), is the slowest file in `q-base.json` (378.8 ms + 129.4 ms = 508.2 ms), and its first case (`:92-107`) duplicates the 1 ms pure-logic `composerSkillsSourceLine` test in `T-0985` (`ComposerSkillsPopover.logic.test.ts`). Its second case (`:109-154`) uniquely tests the Settings compare deep-link query params for `divergent: true` (`ComposerSkillsPopover.tsx:521-534`), which is real UI wiring though not a security rule. Fix (optional): drop the file if staying strictly security-scoped, or drop case 1 and keep only the compare deep-link check.

## Coverage of all 89 `restore` rows and evaluation of the 18 withdrawn rows
- All 107 restored items (89 active `restore` rows + 18 withdrawn `clear` rows) were read against `/Users/anton/.specwithcode/m4/scratch/2026-12-29-active-ci/census/tests-verdicts.tsv`, `tests.md`, the full PR diff (78 files, +1,651 / -51), and commit `28daaaa290`.
- **89 `restore` rows:** Every row has a corresponding restored test that fails when its rule is broken. Six rows (`T-0099`, `T-0362`, `T-0514`, `T-0925`, `T-1580`, `T-1855`) guard one part of their stated rule while leaving a named sub-clause unguarded (reported as `medium` above), and `T-1574` omits two of three privacy-limit sentences (`low`). The remaining 82 `restore` rows guard their full stated rules cleanly.
- **18 withdrawn (`clear`) rows:**
  - **Recommend removing (4):**
    - `T-0485` (`apps/server/src/mcp/toolkits/pullRequests/handlers.test.ts`): tests a trivial static fallback getter `PullRequestLinkFailedError.message`; MCP encodes `cause: Schema.Defect()`, not `.message`.
    - `T-0974` (`apps/web/src/components/chat/ComposerSkillsPopover.logic.test.ts`): completely subsumed by restored `T-0976` and `T-0977` (whose cases also failed under `T-0974`'s own `"Matching file"` mutation in `q-1.json`) plus existing line 544.
    - `T-0986` (`apps/web/src/components/chat/ComposerSkillsPopover.test.tsx`): slow 155-line jsdom file (508 ms) whose first case duplicates `T-0985`; optionally keep only its second compare deep-link case if desired.
    - `T-1982` (`apps/web/src/components/settings/ThemeImportDialog.test.ts:18-20`): mostly redundant with existing lines 6-16 (which already cover both sides of `MAX_THEME_FILE_BYTES` and assert `"256 KB"`), only narrowing the untested gap between 256 KB and 100 MB.
  - **Cheap and uniquely guarding real non-security behavior; fine to keep (14):**
    - `T-3493`..`T-3499` (`packages/shared/src/htmlRender.test.ts`): 7 compact `it.each` rows (~13 lines total, <1 ms) uniquely guarding `<title>`, `<xmp>`, `<iframe>`, `<noembed>`, `<noframes>`, `<noscript>`, and nested `<template>` depth tracking in `blankNonMarkup`.
    - `T-0982` (`ComposerSkillsPopover.logic.test.ts`, case-insensitive skill name collision), `T-0985` (`ComposerSkillsPopover.logic.test.ts`, `composerSkillsSourceLine` provenance copy), `T-1560` (`quickWhiteboard.test.ts`, strict `?new=whiteboard` parsing), `T-3429` (`coordinatorReplySources.test.ts`, 80-char title cap), `T-3434` (`decisionModel.test.ts`, `DECISION_STATE_MAX_CHARS` truncation), `T-3567` (`officeSheet/export.test.ts`, standalone `\r` normalization), `T-3859` (`scripts/studio-projects/tutorial-capture.test.mjs`, WebVTT caption ordering and markup rejection in offline dev script).

## Rule-break mutations (`m-1.json`..`m-4.json` and `q-base.json`, `q-0.json`..`q-7.json`)
- Re-ran `cmp2.py`: `base 966 failed 0`, `caught 106 of 107` (plus `T-3859` via `node --test`).
- **Mutation fidelity notes:**
  - In the 6 `medium` findings above (`T-0099`, `T-0362`, `T-0514`, `T-0925`, `T-1580`, `T-1855`), each mutation broke the *tested* half of the TSV rule rather than the untested sub-clause, so `cmp2.py` reported caught without exposing those sub-clause gaps.
  - `T-0617` (`apps/server/src/terminal/openInTerminal.ts`): wrapping single-quoted `${quotedFile}` inside double quotes (`trap "/bin/rm -f -- ${quotedFile} ${quotedHandoff}" EXIT`) broke shell quoting on `it's $(touch pwned) dir` and caused the existing `survives a folder name with spaces, quotes and $( )` test (`openInTerminal.test.ts:68-96`) to fail alongside `T-0617`. Code inspection confirms no other test runs `exec`, so `T-0617` genuinely uniquely guards `exec` cleanup.
  - `T-0974` (`ComposerSkillsPopover.logic.ts`): mutating `"Matching file"` also failed `T-0976` and `T-0977` in `q-1.json`, confirming redundancy.
  - `T-3140` (`packages/client-runtime/src/state/assets.ts`): mutating extension parsing to split on `[?#]` also failed the existing `literal filename characters` test in `q-0.json` as expected, while `T-3140` specifically catches the `/tmp/frame.png?report.html` spoofing path.
  - `T-3859` (`scripts/studio-projects/tutorial-capture.mjs`): verified `node --test` passes 6/6 on HEAD and confirmed by inspection that changing `!/[<>\r\n]/` to `!/[\r\n]/` at `tutorial-capture.mjs:163` fails `tutorial-capture.test.mjs:115`.
  - All other mutations directly break the stated production guard in their TSV row.

## Deleted lines (51 lines across 16 files)
- `packages/shared/src/htmlRender.test.ts` (-15 lines): no coverage lost; the 2-item and 1-item `it.each` tables were replaced verbatim by the expanded 8-item and 2-item tables from `268b32b73:packages/shared/src/htmlRender.test.ts:53-78`.
- `apps/web/src/components/design/editor/ShareDialog.test.tsx` (-7 lines): intentionally removes `says there are no public web links` added in PR #2257, which was flagged as static-copy-only in `review-gemini-4-neon-1.md:6-7`.
- Remaining 14 files (-29 lines): import adjustments, blank-line cleanup, expanding `it.each([1])` to `it.each([1, 2])` in `LinuxSnapShot.test.ts`, and expanding `afterEach` while preserving `vi.unstubAllGlobals()`. Zero unintended coverage, assertion, or mock loss.

## Expectations fitted to today's product (`28daaaa290` vs `268b32b73`)
- Verified every expectation adaptation in `28daaaa290` against current production code; none hides a loss of protection:
  - `ModelPickerEffortStrip.test.tsx` (`T-1102`): `ModelPickerEffortStrip.tsx:103-125` replaced the hover `title` attribute with `aria-description` plus an always-visible `[data-model-picker-fast-cost]` paragraph (stronger UX disclosure).
  - `extension.test.js` (`T-0007`): keeps all 7 badge texts and `"Agents cannot use this profile"` revocation text on `disconnected` and `paused`, dropping only `timingText` and color-hex assertions.
  - `screenShareReadiness.logic.test.ts` (`T-1720`) and `screenViewer.logic.test.ts` (`T-1722`): updated `SpecWithCode` -> `Persi` and `On Mac Studio: ` prefix to match current production copy; dropping `.not.toMatch(/—|Studio\b/)` removes only brand-style pinning.
  - `ConnectDevicesSection.test.tsx` (`T-1808`): loosened hardcoded `Nov 13, 2026` to `/Approved .+ by this machine/`, removing a timezone/locale flake while preserving approval-provenance and `Remove` assertions.
  - `AddDeviceDialog.test.tsx` (`T-1737`) and `CommandLineCard.test.tsx` (`T-1781`): `PHONE_APP_URL` (`PhoneConnect.logic.ts:7`) is intentionally still `https://specwithcode.com/get` and the CLI binary (`CommandLineTool.tsx:357`) is still `specwithcode`.
  - `projectOrigin.test.ts` (`T-3635`): `"proof"` is not in `AUTOMATED_FOLDER_WORDS` (`projectOrigin.ts:28-34`), so `grok-fixture` uniquely hits `"fixture"`.

## Flakiness, speed, lint and wording checks
- No flaky timers, wall-clock races, or unseeded randomness introduced. Slowest file in `q-base.json` is `ComposerSkillsPopover.test.tsx` (508.2 ms total, withdrawn `T-0986`); slowest active `restore` test is `openInTerminal.test.ts` `T-0617` (253.1 ms, real shell `exec` check) and `nodeRuntime.test.ts` `T-3552` (252.0 ms, real hard-link + `resolveNodeExecutable`).
- All 4 lint errors and 2 warnings in `q-check.log` (`DesktopOpenFile.test.ts:15,106`, `extension.test.js:146,165`, `tutorial-capture.test.mjs:1,2`) are on pre-existing lines untouched by PR #2258.
- Copy-heavy restored tests (`T-1583`, `T-1722`, `T-1743`, `T-1821`, `T-1862`, `T-1863`, etc.) guard user-facing consent, risk, billing, or revocation disclosures rather than arbitrary layout wording; `TraitsPicker.advisor.test.tsx` (`T-1174`) passes its description string as test fixture data rather than pinning static copy.

## Could not check
- `prove/e.sh` printed the `T-3859` `node --test` mutation check to stdout without saving a log file, so `T-3859`'s mutation failure was verified by reading `scripts/studio-projects/tutorial-capture.mjs:147-170` and running `node --test` read-only on HEAD (6/6 pass) rather than from a saved mutation log.
- At review time on December 29, 2026, 35 of 38 non-skipped PR #2258 GitHub checks were green (including `PR Gate`, all 12 server shards, all 8 web shards, all 3 packages shards, `Scripts (macos-15)`, and `PR Gate (typecheck)`), 0 failed, and 3 desktop unpack/install builds (`Linux x64`, `macOS arm64`, `Windows x64`) were still in progress.

Nits: `apps/web/src/components/settings/ProviderInstanceCard.test.ts:87-126` nests the `ProviderInstanceCard` test inside `describe("deriveProviderModelsForDisplay")`; `apps/server/src/cli/mods.test.ts:61` does not clean up its `mkdtempSync` temp dir (matching sibling test `:75`); `apps/desktop/src/app/DesktopObservability.test.ts:516` indexes `requests[0]` instead of finding `/v1/logs` (safe today since only logs URL is configured); `apps/web/src/components/settings/ThemeImportDialog.test.ts:18-20` asserts `"256 KB"` where both the size (`256*1024+1`) and the limit format as `"256 KB"`.
