# Setting to automatically install Persi pre-releases

## Problem

Persi has one release channel. Every build from 1.1.0 is published on GitHub as a plain `vX.Y.Z` tag flagged `prerelease: true`, with the macOS and service files attached. The Windows and Linux files follow 20 to 60 minutes later, and only then does the release train turn the same release into Latest (`docs/studio/release-train.md`). Some builds are never promoted: on December 17, 2026, `v1.2.5` (attach failed) and `v1.2.6` (attach running) were both pre-releases with macOS files only.

Nobody can choose to take those builds. `Settings > Machines > Updates` on Persi 1.2.4 has no such control, and each updater passes a flagged release by in its own place:

- the unsigned macOS app (`selectNewestRelease`, `apps/desktop/src/updates/githubReleaseFeed.ts`),
- the Windows and Linux apps (`selectFeedRelease`, `apps/desktop/src/updates/platformFeed.ts`),
- the signed macOS app, which reads only GitHub's Latest release through electron-updater,
- the macOS service agent (`unpromoted()`, `scripts/studio-fleet/update_agent_recovery.py`).

So a test machine cannot follow builds as they are cut, and a build that works on macOS but whose Windows attach failed reaches no one.

The mapping also found that "stable only" is not enforced everywhere today:

- `specweave-studio update` decodes the release list with a schema that has no `prerelease` field (`apps/server/src/cli/update.ts`, `ReleaseIndex`), so the promotion filter in `packages/shared/src/cliRelease.ts` never runs and the CLI already installs unpromoted builds.
- The mobile app's update lookup has the same gap (`apps/mobile/src/features/settings/environment-maintenance.ts`).
- The service agent's remote status check (`discover_version`, `scripts/studio-fleet/update_agent.py`) reports an unpromoted build as available.
- No selector looks at the release train's hold marker (`<!-- release-train: hold: ... -->`), which only ever sits on a pre-release.

## Scope

In:

- One per-machine setting, "Include pre-releases", default off, stored in that machine's server settings and settable for this machine and for paired or remote machines from `Settings > Machines > Updates`.
- Every automatic updater on the machine honors it: the desktop app on macOS (signed and unsigned), Windows and Linux, the macOS service agent, and `specweave-studio update` on a Linux or Windows service.
- Off means promoted releases only, in every one of those places, including the three that leak today.
- Turning it off never installs an older build and drops an app pre-release that was downloaded but not installed.
- Another machine is not handed a pre-release it did not opt into.
- A headless screenshot fixture for the Updates section, tests, and the docs that today say there is no setting.

Out:

- Publishing `-rc`, `-beta` or nightly builds, an npm `next` tag, or any change to how the release train creates, promotes or holds a release.
- A background update timer for a Linux or Windows service. None exists today; such a service updates only when someone runs `specweave-studio update` or asks from another machine.
- Maintainer rollouts that name an exact version (`fleet update --version`, `fleet_rollout.py`, `linux_rollout.py`, `desktop_app_rollout.py`). They install a build before it is promoted by design and stay ungated.
- A Team rules key for this setting.
- Readers that are not updaters: the website download page, download counts, `install.sh` and `install.ps1` first installs.

## Acceptance Criteria

Setting

- [ ] AC-01: Server settings gain `includePrereleases`, a boolean that decodes to `false` when absent, so every existing and new install is Stable only. No saved `nightly` or `preview` choice turns it on.
- [ ] AC-02: The setting is per machine: it is not a shared setting key (a patch reaches only the machine it names), a change needs `settings:write` on that machine and is refused without it, and the agent-facing environment preferences tool cannot change it.
- [ ] AC-03: A machine advertises the capability `prereleaseUpdateSetting`. For a machine without it, the UI shows the switch off and disabled with "runs a Persi version without this setting", never a false saved state.

Which release an opted-in machine takes

- [ ] AC-04: With the setting on, a release is eligible when it is not a draft, its tag is a version above the running one, it is not held by the release train, and the file this updater needs is attached and fully uploaded. That covers a plain `vX.Y.Z` flagged `prerelease: true` and a semver pre-release tag (`-rc.1`, `-beta.1`). `-nightly` and `-preview` developer tags are never eligible through this setting. The highest eligible version wins, so a promoted release above a stranded pre-release is still the one taken.
- [ ] AC-05: With the setting off, only a promoted release is eligible: `prerelease: false` with a plain version (the existing rule for versions below 1.1.0 stays). This holds in the desktop app, the service agent's own check and its remote status check, `specweave-studio update` and the mobile app's lookup.
- [ ] AC-06: Desktop app, unsigned macOS: the newest eligible release with `latest-mac.yml` is taken. When that release is a pre-release whose manifest is unreadable, names another version or has no zip for this Mac, the next eligible release is tried instead of failing the check.
- [ ] AC-07: Desktop app, Windows and Linux: when the newest eligible release is a pre-release that carries this platform's manifest (`latest.yml`, `latest-linux.yml`, `latest-linux-arm64.yml`), electron-updater is pointed at that release. When the newest pre-release has no manifest for this platform yet, the check uses the newest release that has one, or reports up to date. It never raises an error for a manifest that is not attached yet.
- [ ] AC-08: Desktop app, signed macOS: the same selection applies with `latest-mac.yml`, through a feed pinned to the release, because electron-updater's own GitHub lookup reads only Latest.
- [ ] AC-09: The service agent on macOS reads the setting from the machine's server settings on every pass. On, it takes an unheld unpromoted build after the same plan, checksum and helper verification as any build. Off, it refuses a cached pre-release as it does today. A request bound to an exact version still installs that version (rollouts).
- [ ] AC-10: `specweave-studio update` with no version reads the machine's setting. On, it takes the newest unheld build that has this platform's archive in the checksum files. Off, it takes only a promoted build, which requires the decode fix so the `prerelease` flag reaches the filter.

Safety

- [ ] AC-11: Nothing downgrades. `allowDowngrade` stays false, every selector requires a version above the installed one, and a machine that runs a pre-release with the setting off stays on it until a higher promoted release exists.
- [ ] AC-12: Turning the setting off drops an app pre-release that was found or downloaded but not installed: the next check clears it from the update state, removes the pending download and stops it from installing on quit or on idle. A build that has since been promoted is kept. The one exception is a signed Mac where Squirrel.Mac has already staged the build (see Edge Cases).
- [ ] AC-13: Signature and checksum checks are unchanged: sha512 from the manifest for the app, Developer ID identity for the unsigned-Mac swap, `SHA256SUMS` and the update plan for the service and the CLI. Idle restart, quiet-machine and work-pause guards are unchanged. A `-nightly` developer build keeps its channel behavior.
- [ ] AC-14: A machine with the setting off refuses a remote "Update" to a build GitHub still flags as a pre-release, with a reason that names the setting. A fleet request that names an exact version is not gated. When GitHub cannot be asked, the request proceeds as it does today.
- [ ] AC-15: The app on an opted-in machine does not offer its pre-release to a machine that has the setting off, and does not mark that machine as behind because of it.

Interface

- [ ] AC-16: `Settings > Machines > Updates` shows an "Include pre-releases" switch on each machine's update card (this machine and others), with the text "Pre-releases arrive earlier and may be unstable or incomplete on some platforms." and that turning it off never installs an older build. It is disabled when the machine is unreachable, lacks the capability, or the viewer lacks `settings:write`.
- [ ] AC-17: Turning it on or off for this machine starts a check of the app and of the Persi service at once. For another machine it applies at that machine's next check.
- [ ] AC-18: The card says so when this machine runs a pre-release, and when the update it found or downloaded is one. The desktop update state carries which of those versions GitHub lists as not yet promoted.
- [ ] AC-19: Settings search finds the switch for "pre-release", "prerelease", "beta" and "release candidate".
- [ ] AC-20: A headless fixture renders the Updates card in its off, on, running-a-pre-release and unsupported states, and its verifier saves light and dark screenshots outside the repository.
- [ ] AC-21: `docs/studio/release-train.md`, `docs/studio/releasing.md`, `docs/studio/updates.md`, `docs/user/updating.md` and `docs/operations/checks.md` describe the setting, its rules and the fixture. All new text a person reads says Persi.

## Edge Cases

| Case | Result |
| --- | --- |
| `v1.2.6` is a pre-release with macOS files only; Windows machine is opted in | No `latest.yml` on it, so it is not eligible there. The machine takes the newest release that has one, or stays up to date. No error. |
| The same, 40 minutes later, feeds attached | Eligible. Electron-updater is pinned to `v1.2.6` and verifies sha512 as usual. |
| Attach failed for good (`v1.2.5`) | Mac machines that opted in take it. Windows and Linux never see it. A higher promoted release replaces it for everyone. |
| Stranded pre-release below Latest | Never chosen: the highest eligible version wins and Latest is above it. |
| Manifest asset still uploading (`state` not `uploaded`) | Treated as absent. |
| A `replace=true` repair swaps files under a feed | The sha512 check fails the download; the next check retries. Same as a promoted build under repair. |
| Held build | Skipped by every selector while the marker is in its notes. |
| Pre-release later promoted | Same version, same bytes. The machine is simply up to date; the "runs a pre-release" note goes away at the next check. |
| On, pre-release downloaded, then off | Dropped (AC-12). The service agent already refuses its cached copy. |
| On, pre-release downloaded on a signed Mac and already staged for install on quit, then off | Kept, not dropped: Squirrel.Mac installs a staged build on any quit and has no way to unstage it. The update state keeps it as downloaded, lists it in `prereleaseVersions` and the card says it is a pre-release. A build downloaded while install on quit was off is dropped as in AC-12. |
| On, pre-release installed, then off | Stays installed. Next update is the first promoted release above it. |
| Opted-in app, service on a Linux boot service | The app updates itself. The service still updates only when asked, as with stable today. |
| Machine runs an older Persi (no capability) | Switch disabled with the reason; nothing is written. |
| Old service agent that ignores the setting | Stays Stable only until the app refreshes the bundled agent, which it does on every sync. |
| GitHub rate limit or offline | Same handling as today. The last known pre-release list is kept; no setting change is lost. |
| `-rc` tag appears one day | The desktop selectors order it correctly (`1.3.0-rc.1` below `1.3.0`). The service agent, fleet and CLI accept plain versions only, so the service would not follow. Proof limit, recorded below. |
| `STUDIO_UPDATE_FEED_URL` channel feed configured for the agent | The agent reads no GitHub release above the feed's stable pointer, so the setting has no effect there. Not configured today. |
| Team rules lock automatic updates | The switches they lock stay locked. This setting is not covered by Team rules in this increment. |

## Approach

One source of truth: the machine's server settings (`settings.json`). An app attached to a service on the same computer reads that service's file, since its windows show and change the service's settings. It is the only store a remote window can already write with a scope check, and the three updaters can all read the file: the server itself, the desktop main process (it already reads `serverSettingsPath` for other keys) and the Python agent (`<home>/userdata/settings.json`). No second copy in the desktop preferences, so the app and the service cannot disagree.

The rule itself lives in one pure module, `packages/shared/src/releasePromotion.ts`: what an unpromoted release is, what a held one is, which tags are developer builds, and `releaseEligibility(release, { includePrereleases })`. The desktop selectors, the CLI and the mobile lookup call it. The Python agent mirrors it, with a test that feeds both the same table of cases.

Desktop app. Selection stays in Persi's code, never in electron-updater's `allowPrerelease`: with the channel fixed to `latest` that flag matches no tag and fails the check. `resolveUpdateFeed` reads the release list on every platform (ETag cached, so an unchanged list costs no rate limit), picks the release and, when it is a pre-release, returns a generic feed pinned to `releases/download/<tag>`. On a signed Mac that path is new; on an unsigned Mac the swap updater receives the flag and iterates candidates. The same pass returns the versions GitHub lists as unpromoted, which the update state exposes as `prereleaseVersions` for the note, the cross-machine rule and the off-switch cleanup.

Service agent. `unpromoted()`, `load_release()` and `discover_version()` share one helper that reads the setting and the hold marker. `agentChannel()` keeps writing `stable`; the setting is orthogonal to the retired channel.

Containment. The destination enforces: the `server.updateServer` path asks GitHub whether the named tag is still a pre-release when its own setting is off. The asking app also filters, using `prereleaseVersions` and the target's reported setting.

Rejected:

- A Stable / Pre-release channel selector. There is one stream of builds; a pre-release is the same release earlier. A switch says that, and a selector would suggest a second track like the Insiders one retired on November 30, 2026.
- Reviving `updateChannel: nightly` or the agent's `channel: preview`. Both are read as Stable on purpose, and reusing them would opt former Insiders users in silently.
- Storing the flag in `DesktopUpdatePreferences`. It cannot be set remotely and never reaches a Linux service.
- Gating fleet requests. The release process installs unpromoted builds by exact version.

Risks: the desktop update state machine has many paths that keep a downloaded version (AC-12 touches staging, the pending cache and install-on-quit); the signed-Mac pinned feed is new and can only be proven on a real signed build.

## Decisions

### Asked
- none. The request names the feature, the default and the per-machine rule.

### Defaulted (change any before sw-do)
- D-01 Switch or selector → a switch, "Include pre-releases" (reversible).
- D-02 Where it is stored → server settings, per machine, with a capability flag (reversible).
- D-03 Off with a downloaded pre-release → drop the download; keep an installed one (reversible).
- D-04 `-rc` and `-beta` tags → supported and tested in the shared rule and the desktop selectors; the service agent, fleet and CLI stay plain `X.Y.Z` only, because nothing publishes suffixed tags (reversible).
- D-05 Remote "Update" to a pre-release on a machine with the setting off → refused by that machine; fleet requests stay ungated (reversible).
- D-06 Team rules → no key for this setting in this increment (reversible).
- D-07 Linux and Windows services → the setting changes what `specweave-studio update` and remote requests accept; no timer is added (reversible).

### Open
- none

## Proof limits

- The signed-macOS pinned feed and a real pre-release install are proven by unit tests against electron-updater's provider contract and by the feed tests, not by installing on a signed Mac. The first build after merge that m4 takes with the setting on is the live proof.
- On a signed Mac, a pre-release that Squirrel.Mac already staged installs on the next quit even after the setting goes off. Proven by unit tests against electron-updater 6.8.9's hand-over order, not on a signed Mac.
- Windows is proven by tests only.
- The service agent does not read an asset's upload state. Its macOS files are uploaded to a draft before the release is published, and it verifies every archive against `SHA256SUMS` and the plan before installing, so a partial file fails verification and is retried.
- The service agent reads `<service home>/userdata/settings.json` and refuses a symlinked file. A service run with a separate state directory or a linked settings file stays Stable only.
- When this app runs a pre-release, the sidebar and the handoff picker offer a machine that has the setting off the newest promoted release (`latestPromotedVersion`). Connections and the overview offer such a machine nothing until this app is on a promoted build again.
- `-rc` and `-beta` tags are proven on fixtures; no such release exists.

## Tasks

### T-01 Shared promotion rule and the setting's contract
- AC: AC-01, AC-02, AC-03, AC-04, AC-05 | Files: packages/shared/src/releasePromotion.ts, packages/shared/src/releasePromotion.test.ts, packages/shared/src/releasePromotion.cases.ts, packages/shared/src/releasePromotion.cases.json, packages/shared/package.json, packages/contracts/src/settings.ts, packages/contracts/src/environment.ts, packages/contracts/src/desktopUpdateState.ts, packages/client-runtime/src/state/sharedSettings.test.ts, apps/server/src/environment/ServerEnvironment.ts, apps/server/src/auth/RpcAuthorization.test.ts | Test: node node_modules/vite-plus/bin/vp test run packages/shared/src/releasePromotion.test.ts

### T-02 Desktop selectors: unsigned Mac, Windows, Linux, signed Mac
- AC: AC-04, AC-05, AC-06, AC-07, AC-08, AC-11, AC-13 | Files: apps/desktop/src/updates/githubReleaseFeed.ts, apps/desktop/src/updates/githubReleaseFeed.test.ts, apps/desktop/src/updates/platformFeed.ts, apps/desktop/src/updates/platformFeed.test.ts, apps/desktop/src/updates/updateFeedSource.ts, apps/desktop/src/electron/ElectronMacSwapUpdater.ts, apps/desktop/src/electron/ElectronMacSwapUpdater.test.ts, apps/desktop/src/electron/ElectronUpdater.ts | Test: node node_modules/vite-plus/bin/vp test run apps/desktop/src/updates/githubReleaseFeed.test.ts apps/desktop/src/updates/platformFeed.test.ts

### T-03 Desktop updater reads the setting, reports pre-releases, drops one on off
- AC: AC-11, AC-12, AC-13, AC-17, AC-18 | Files: apps/desktop/src/updates/DesktopUpdates.ts, apps/desktop/src/updates/DesktopUpdates.prereleases.test.ts, apps/desktop/src/updates/updateMachine.ts, apps/desktop/src/updates/updateMachine.test.ts, apps/desktop/src/updates/updatesTestHarness.ts, apps/desktop/src/updates/prereleaseSetting.ts, apps/desktop/src/updates/prereleaseSetting.test.ts, apps/desktop/src/updates/appActivationControl.ts, apps/desktop/src/updates/pendingAppUpdate.ts, apps/desktop/src/updates/updateFeedSource.test.ts, apps/desktop/src/electron/ElectronUpdater.test.ts, apps/desktop/src/ipc/methods/serviceUpdates.ts, apps/desktop/src/ipc/methods/serviceUpdates.test.ts, apps/desktop/src/window/DesktopApplicationMenu.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/desktop/src/updates/DesktopUpdates.prereleases.test.ts

### T-04 Service agent honors the setting and the hold marker
- AC: AC-05, AC-09, AC-11, AC-13 | Files: scripts/studio-fleet/update_agent.py, scripts/studio-fleet/update_agent_recovery.py, scripts/studio-fleet/test-update-agent-prereleases.py, scripts/studio-fleet/test-update-agent-one-channel.py | Test: python3 -B scripts/studio-fleet/test-update-agent-prereleases.py

### T-05 CLI update, mobile lookup and the remote-update gate
- AC: AC-05, AC-10, AC-14 | Files: packages/shared/src/cliRelease.ts, packages/shared/src/cliRelease.test.ts, apps/server/src/cli/update.ts, apps/server/src/cli/update.test.ts, apps/server/src/cloud/selfUpdate.ts, apps/server/src/cloud/selfUpdate.test.ts, apps/server/src/cloud/releasePromotionLookup.ts, apps/server/src/cloud/releasePromotionLookup.test.ts, apps/mobile/src/features/settings/environment-maintenance.ts, apps/mobile/src/features/settings/environment-maintenance.test.ts, apps/server/src/managedUpdates/ManagedUpdatesRpc.ts, apps/server/src/managedUpdates/ManagedUpdatesRpc.test.ts, apps/server/src/serverSettings.test.ts | Test: node node_modules/vite-plus/bin/vp test run packages/shared/src/cliRelease.test.ts apps/server/src/cli/update.test.ts apps/server/src/cloud/selfUpdate.test.ts

### T-06 The switch, its status note, search and cross-machine offers
- AC: AC-03, AC-15, AC-16, AC-17, AC-18, AC-19 | Files: apps/web/src/components/settings/UpdatePrereleaseRow.tsx, apps/web/src/components/settings/UpdatePrereleaseRow.test.tsx, apps/web/src/components/settings/ManagedUpdatesSection.tsx, apps/web/src/components/settings/ManagedUpdatesSection.test.tsx, apps/web/src/components/settings/settingsSearchItems.ts, apps/web/src/components/settings/settingsSearch.test.ts, apps/web/src/versionSkew.ts, apps/web/src/versionSkew.test.ts, apps/web/src/components/sidebar/SidebarServerUpdate.tsx, apps/web/src/components/handoff/HandoffDestinationUpdate.tsx, apps/web/src/components/handoff/HandoffDestinationUpdate.prereleases.test.tsx, apps/web/src/components/handoff/useHandoffDestinations.ts, apps/web/src/components/handoff/useHandoffDestinations.test.tsx, apps/web/src/components/sidebar/SidebarServerUpdate.prereleases.test.tsx, apps/web/src/components/settings/MachineSummary.tsx, apps/web/src/components/settings/MachineSummary.test.tsx, apps/web/src/components/settings/machineNextStep.logic.ts, apps/web/src/components/settings/ConnectionsSettings.tsx, apps/web/src/components/studio/StudioOverview.tsx, apps/web/src/i18n/phrases | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/settings/UpdatePrereleaseRow.test.tsx apps/web/src/versionSkew.test.ts

### T-07 Headless fixture and screenshots of the Updates card
- AC: AC-20 | Files: apps/web/tests/update-surface/vite.config.ts, apps/web/tests/update-surface/main.tsx, apps/web/tests/update-surface/mocks.tsx, apps/web/tests/update-surface/index.html, apps/web/tests/update-surface/verify.mjs, apps/web/tests/update-surface/README.md | Test: node apps/web/tests/update-surface/verify.mjs <absolute-evidence-directory>

### T-08 Docs
- AC: AC-21 | Files: docs/studio/release-train.md, docs/studio/releasing.md, docs/studio/updates.md, docs/user/updating.md, docs/operations/checks.md, CHANGELOG.md | Test: node scripts/studio-brand-audit.mjs

### T-09 Typecheck, builds, adversarial review, pull request and merge
- AC: AC-01 to AC-21 | Files: none | Test: web, server and desktop typecheck; web and server build; required CI green on the pull request
