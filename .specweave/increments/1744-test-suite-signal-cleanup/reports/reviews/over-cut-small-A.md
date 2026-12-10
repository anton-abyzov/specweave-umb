# Over-cut review: lane `small`, pass `A` (increment 1744, task T-12)

Independent second-opinion review of all 483 held rows and a 40-row random sample (`seed = 1744`) of the 835 applied `delete` rows in `reports/ledger/small/`. No code was modified in `repositories/anton-abyzov/specwithcode`.

## Summary counts

| Scope | Total | `clear` | `restore` | `restore-trim` | Save / error rate |
|---|---:|---:|---:|---:|---:|
| Held (`*over-cut-review*` / `*hold*`) | 483 | 428 | 52 | 3 | 11.4% (55/483) |
| Applied sample (`seed = 1744`, out of 835) | 40 | 39 | 1 | 0 | 2.5% (1/40) |
| **Combined** | **523** | **467** | **53** | **3** | **10.7%** |

### Per-subarea breakdown

| Sub-area | Held total | Held `clear` | Held `restore` | Held `restore-trim` | Sampled total | Sampled `clear` | Sampled `restore` |
|---|---:|---:|---:|---:|---:|---:|---:|
| `contracts` | 164 | 159 | 5 | 0 | 4 | 4 | 0 |
| `desktop` | 102 | 90 | 11 | 1 | 9 | 9 | 0 |
| `client-runtime` | 94 | 81 | 13 | 0 | 8 | 8 | 0 |
| `mobile` | 48 | 37 | 11 | 0 | 11 | 11 | 0 |
| `scripts` | 39 | 31 | 6 | 2 | 5 | 5 | 0 |
| `relay` | 31 | 27 | 4 | 0 | 2 | 1 | 1 |
| `misc` | 5 | 3 | 2 | 0 | 1 | 1 | 0 |

## Reference commits used

Held rows were read on `origin/main` (`c6b1809d2`) except the 4 held files and 1 sampled file already removed by PR #1457 (`63546add6`, unused proof harnesses), which were read at `63546add6~1`. Applied-sample rows were read at each merged PR's parent and checked against surviving repo-wide coverage on `origin/main`:

- `mobile` (PR #1466 `08c4f5f1b`): parent `1ce870be1`
- `desktop` (PR #1468 `600c64b7d`): parent `2a41c370f`
- `contracts` (PR #1469 `7c3b9babf`): parent `9c4c8e7a9`
- `scripts` (PR #1470 `fbf5805fb`): parent `fbf5805fb~1`
- `misc` (PR #1474 `9c4c8e7a9`): parent `56431e55c`
- `relay` (PR #1475 `891c67250`): parent `7c3b9babf`
- `client-runtime` (PR #1476 `077d3db21`): parent `63546add6`

## Patterns caught

1. **False twin claims in the ledger**: `verify-preload-bundle.test.mjs` (`H259`, no surviving `ImportExpression` rejection test), `release-windows-linux.test.ts` (`H450`, `OWN_ASSETS` omits `VERSION_FREE_ASSETS` and `INSTALL_PS1`), `server.test.ts` (`H204`, `availableEditors` is a separate `ForwardCompatibleArray` field from `providers`), `DesktopProjectWindow.test.ts` (`H358`, L341 checks `loadURL`, not `additionalArguments`), `ManagedEndpointProvider.test.ts` (`H437`, second `claimRelease` site inside `withClaimedTunnel` distinct from L913; `H438`, L2040 tests the schedule directly without calling `limitCloudflareCall`).
2. **Multi-predicate `||` / allowlist / Set entries merged as one branch**: `device-stream-document.ts:44-45` (`streaming`, `error`), `legal-document-url.ts:34` (`/security-policy`), `pending-thread-creation.ts:59-60` (`stopped`, `interrupted`), `appLinking.ts:15` (`-dev`, `-preview`), `transport.ts:20,24,34` (`SocketOpenError`, WebSocket connect error, `ping timeout`), `presentation.ts:1395` (`cancelled` in `DIFFABLE_RUN_STATUSES`), `DesktopWindow.ts:332-336` (`crashed`/`oom`/`abnormal-exit`/`clean-exit`), `attachmentDownload.ts:24-26` (whitespace-only vs dotfile).
3. **Sole direct test of a helper that callers mock or duplicate**: `ElectronShell.openSystemSettings` (`H290`), `packages/ssh/src/command.ts` `baseSshArgs` (`H363`), `ArtifactAppUrl.ts` per-function `isArtifactAppInstallId` guards (`H341`, `H342`), `DesktopAppSettings.ts:487` `load()` `normalizeWslDistro` call site (`H351`), `DesktopOffscreen.ts:76` separate `focus` listener (`H344`), `client-runtime/src/connection/reach.ts` `isMachineReachDown` (`H019`).
4. **Encode / decode asymmetry and group-cut blind spots**: `ProjectIcon` plain-shape encode + Unicode combining-mark regex (`H145`), `ServerSettings.environmentIcon` known-kind decode/encode (`H223`), `CLAUDE_AUTO_COMPACT_WINDOW_PATTERN` numeric thresholds (`H211`), `PickedElementPayload.ts:42` `isStringOrNull` rejection (`H313`), `ConnectAdminActions.ts:272` non-owner empty 404 before body schema validation (`H415`), `background.js:743` Chrome Web Store `CLOSE_NOT_ALLOWED` 4403 branch (`H364`).
5. **Release and update-safety guards** (`scripts`): `release-macos.yml` optional version input (`H448`) and `ON_PUBLISH` forwarding (`H456`), `release-stage.yml` attempt-scoped log artifacts (`H449`), `install.ps1` real asset URL (`H454`) and no-`trap`/no-`exit`/no-auto-POST invariants (`H455`), `install.sh` no-resume on HTTP 500 (`H472`), `dev-share.ts` sole happy-path `localhost` proxy test (`H473`).

## Applied-sample finding (1 / 40 = 2.5%)

| File | Describe | Title | Occ | Verdict | Reason |
|---|---|---|---|---|---|
| `infra/relay/src/clientConfig.test.ts` | `reconcileEnvFile` | recognises every assignment form parseEnv accepts | `1` | `restore` | infra/relay/src/clientConfig.ts:60; sole test covering export-prefix and whitespace-around-= assignment regex branches in reconcileEnvFile (all surviving tests use plain KEY=val) |

## Held restorations (52 `restore` + 3 `restore-trim` = 55 / 483)

| Sub-area | File | Title | Occ | Verdict | Reason |
|---|---|---|---|---|---|
| `client-runtime` | `packages/client-runtime/src/connection/reach.test.ts` | keeps threads in their groups while the machine is connected, catching up or reconnecting | `1` | `restore` | packages/client-runtime/src/connection/reach.ts:148; sole test asserting true/false across all MachineReachState values used by 10 UI modules (other test at L116 only checks false once) |
| `client-runtime` | `packages/client-runtime/src/errors/transport.test.ts` | returns true for SocketOpenError | `1` | `restore` | packages/client-runtime/src/errors/transport.ts:20; sole test covering /\bSocketOpenError\b/i in TRANSPORT_ERROR_PATTERNS |
| `client-runtime` | `packages/client-runtime/src/errors/transport.test.ts` | returns true for the Studio server WebSocket message | `1` | `restore` | packages/client-runtime/src/errors/transport.ts:24; sole test covering /Unable to connect to the Studio server WebSocket\./i in TRANSPORT_ERROR_PATTERNS |
| `client-runtime` | `packages/client-runtime/src/errors/transport.test.ts` | returns true for ping timeout | `1` | `restore` | packages/client-runtime/src/errors/transport.ts:34; sole test covering /\bping timeout\b/i in TRANSPORT_ERROR_PATTERNS |
| `client-runtime` | `packages/client-runtime/src/markdownLinks.test.ts` | classifies %s for %s | `1/row8` | `restore` | packages/client-runtime/src/markdownLinks.ts:277; sole test covering labelPosition.column !== destination.column mismatch branch (row 6 only tests line mismatch) |
| `client-runtime` | `packages/client-runtime/src/markdownLinks.test.ts` | distinguishes file paths from code and hostnames in %s | `1/row13` | `restore` | packages/client-runtime/src/markdownLinks.ts:174,182; sole test verifying :line suffix is stripped before VERSION_SUFFIX_PATTERN so z-ai/glm-5.3:12 returns null |
| `client-runtime` | `packages/client-runtime/src/markdownLinks.test.ts` | distinguishes file paths from code and hostnames in %s | `1/row19` | `restore` | packages/client-runtime/src/markdownLinks.ts:19,182; sole test verifying [^.]*$ in VERSION_SUFFIX_PATTERN does not reject versioned filenames like vendor/jquery-3.6.0.min.js |
| `client-runtime` | `packages/client-runtime/src/markdownLinks.test.ts` | relates %s to %s | `1/row18` | `restore` | packages/client-runtime/src/markdownLinks.ts:363,368-369; sole test for child under Windows drive root ('c:/' -> normalizedRoot 'c:') verifying slice(+1) without off-by-one |
| `client-runtime` | `packages/client-runtime/src/mediaReference.test.ts` | preserves %s and only labels paths inside %s as relative | `1/row12` | `restore` | packages/client-runtime/src/mediaReference.ts:22,42; sole test where path is relative ('../clip.mp4'), guarding !target fallback in mediaFileReference |
| `client-runtime` | `packages/client-runtime/src/mediaSource.test.ts` | keeps protocol-relative URLs as authored; clients add the scheme | `1` | `restore` | packages/client-runtime/src/mediaReference.ts:66,68; sole test exercising mediaUrlReference on protocol-relative '//' URLs (mediaReference.test.ts:33 only calls mediaReferenceFileName) |
| `client-runtime` | `packages/client-runtime/src/operations/projects.test.ts` | keeps a numeric repository name that sits on a path | `1` | `restore` | packages/client-runtime/src/operations/projects.ts:246; sole test guarding segments.length === 2 on port stripping so https://github.com/acme/123 keeps numeric repo name '123' |
| `client-runtime` | `packages/client-runtime/src/state/threadRelationships.test.ts` | keeps an older activity run visible over a newer cancelled run | `1` | `restore` | packages/client-runtime/src/state/threadRelationships.ts:88; sole test exercising thread.activityRunStatus ?? thread.status on a child edge where activityRunStatus ('running') differs from status ('cancelled') |
| `client-runtime` | `packages/client-runtime/src/work-log/presentation.test.ts` | opens the ready diff of a %s run | `1/row3` | `restore` | packages/client-runtime/src/work-log/presentation.ts:1395,1416; sole test verifying 'cancelled' is included in DIFFABLE_RUN_STATUSES Set |
| `contracts` | `packages/contracts/src/project.test.ts` | sends and stores icons in their plain shape | `1` | `restore` | packages/contracts/src/project.ts:87,189-195; sole test verifying StoredProjectIcon/ReceivedProjectIcon encode outputs plain shape (not legacy fallback) and ProjectMonogramText accepts Unicode combining marks |
| `contracts` | `packages/contracts/src/providerCredits.test.ts` | rejects nonnumeric or unbounded balances (%#) | `1/row10` | `restore` | packages/contracts/src/providerUsageLimits.ts:84; sole test rejecting trailing dot '1.' (guarding required \d{1,24} after decimal point; row 9 '.5' only guards leading digits) |
| `contracts` | `packages/contracts/src/server.test.ts` | drops editor ids this build does not know | `1` | `restore` | packages/contracts/src/server.ts:898; false twin in ledger (providers at L895 is a separate field); sole guard that availableEditors uses ForwardCompatibleArray(EditorId) so unknown editors do not break ServerConfig decode |
| `contracts` | `packages/contracts/src/settings.test.ts` | accepts a supported auto-compaction threshold: %s | `1` | `restore` | packages/contracts/src/settings.ts:1115-1116; sole positive test of numeric thresholds (100000, 300000, 1000000) in CLAUDE_AUTO_COMPACT_WINDOW_PATTERN (surviving tests only check '', 'auto', and rejections) |
| `contracts` | `packages/contracts/src/settings.test.ts` | round-trips through encode | `1` | `restore` | packages/contracts/src/settings.ts:2367; group-cut guard: cutting H221-H223 leaves only unknown->null test at L942, so restoring H223 guards both decode and encode of known environmentIcon values |
| `desktop` | `apps/desktop/scripts/verify-preload-bundle.test.mjs` | rejects dynamic imports with comments before the opening parenthesis | `1` | `restore` | apps/desktop/scripts/verify-preload-bundle.mjs:28-30; ledger falsely claimed plain rejection survives, but no other test in verify-preload-bundle.test.mjs rejects ImportExpression |
| `desktop` | `apps/desktop/src/artifactApps/ArtifactAppName.test.ts` | drops lone surrogates | `1` | `restore` | apps/desktop/src/artifactApps/ArtifactAppName.ts:33,86; sole test asserting LONE_SURROGATE actually strips unpaired surrogates (idempotency at L101 would pass without L86) |
| `desktop` | `apps/desktop/src/computerUse/computerUseSteps.test.ts` | exposes windowId and pid in JXA_WINDOWS_SCRIPT and uses void* AX bindings without AXFocused | `1` | `restore-trim` | apps/desktop/src/computerUse/computerUseSteps.ts:1; keep negative security/SPI invariants at computerUseSteps.test.ts:711,717,724 (no _AXUIElementGetWindow, no AXFocused, no NSPasteboard); trim positive toContain source-grep lines |
| `desktop` | `apps/desktop/src/electron/ElectronShell.test.ts` | opens the Full Disk Access settings anchor | `1` | `restore` | apps/desktop/src/electron/ElectronShell.ts:82-88; sole direct test of ElectronShell.openSystemSettings (mocked by every other desktop test) verifying SYSTEM_SETTINGS_PANE_URLS lookup |
| `desktop` | `apps/desktop/src/preview/BrowserImport/Sources.test.ts` | pins the libsecret application attribute for each supported fork | `1` | `restore` | apps/desktop/src/preview/BrowserImport/Sources.ts:127-182; sole test checking BROWSER_IMPORT_SOURCES linuxSecretApplication mapping (edge->msedge, helium->chromium); ChromiumKeys.test.ts hardcodes strings |
| `desktop` | `apps/desktop/src/preview/PickedElementPayload.test.ts` | rejects payloads with %s | `1/row7` | `restore` | apps/desktop/src/preview/PickedElementPayload.ts:42; cutting rows 7-9 together drops all isStringOrNull rejection tests on isPickedElementPayload (group-cut blind spot); keeping row 7 guards isStringOrNull |
| `desktop` | `apps/desktop/src/artifactApps/ArtifactAppUrl.test.ts` | throws on a bad id | `1` | `restore` | apps/desktop/src/artifactApps/ArtifactAppUrl.ts:74; sole guard of the separate isArtifactAppInstallId check inside artifactAppWindowUrl (sibling tests do not cover L74) |
| `desktop` | `apps/desktop/src/artifactApps/ArtifactAppUrl.test.ts` | throws on a bad id | `1` | `restore` | apps/desktop/src/artifactApps/ArtifactAppUrl.ts:97; sole guard of the separate isArtifactAppInstallId check inside artifactAppUserModelId (sibling tests do not cover L97) |
| `desktop` | `apps/desktop/src/electron/DesktopOffscreen.test.ts` | fails if a native %s event bypasses the guards | `1/row2` | `restore` | apps/desktop/src/electron/DesktopOffscreen.ts:76-78; window.on('focus') is a separate listener registration from window.on('show') at L75, with no other test covering it |
| `desktop` | `apps/desktop/src/settings/DesktopAppSettings.test.ts` | drops invalid persisted wsl distro values on load | `1` | `restore` | apps/desktop/src/settings/DesktopAppSettings.ts:487; sole test verifying load() calls normalizeWslDistro (separate call site from setWslDistro at L699 tested by L556) |
| `desktop` | `apps/desktop/src/window/DesktopProjectWindow.test.ts` | tells a project window which project it is, whatever the key contains | `1` | `restore` | apps/desktop/src/window/DesktopWindow.ts:605; sole test verifying projectKey is URL-encoded inside webPreferences.additionalArguments (--studio-window-project=); L341 only checks loadURL and L303 uses plain 'atlas' |
| `desktop` | `apps/desktop/src/window/DesktopWindow.test.ts` | treats only a clean exit as nothing to recover from | `1` | `restore` | apps/desktop/src/window/DesktopWindow.ts:332-336; sole test verifying isRecoverableRendererExit for crashed/oom/abnormal-exit and returning false for clean-exit (L2153 only tests 'killed') |
| `misc` | `packages/ssh/src/command.test.ts` | builds interactive ssh args without forcing batch mode | `1` | `restore` | packages/ssh/src/command.ts:107-115; sole test calling baseSshArgs and asserting BatchMode=no default required for interactive SSH auth in packages/ssh/src/tunnel.ts:1189 |
| `misc` | `apps/chrome-extension/test/background.test.js` | explains a refusal of a copy that is not from the Chrome Web Store | `1` | `restore` | apps/chrome-extension/src/background.js:245,736,743-749; sole test of CLOSE_NOT_ALLOWED (4403) store-only refusal branch, group teardown and rejected phase |
| `mobile` | `apps/mobile/src/lib/threadActivity.test.ts` | marks permission prompts and secret requests without a padlock | `1` | `restore` | apps/mobile/src/lib/threadActivity.ts:339,447,565,627,689; sole test in apps/mobile/ exercising secret_request items and permission requestKind presentation |
| `mobile` | `apps/mobile/src/features/devices/device-stream-document.test.ts` | accepts stream %s feedback | `1/row2` | `restore` | apps/mobile/src/features/devices/device-stream-document.ts:44; sole test exercising message.status === 'streaming' predicate in the || chain (Pitfall 3) |
| `mobile` | `apps/mobile/src/features/devices/device-stream-document.test.ts` | accepts stream %s feedback | `1/row3` | `restore` | apps/mobile/src/features/devices/device-stream-document.ts:45; sole test exercising message.status === 'error' predicate in the || chain (Pitfall 3) |
| `mobile` | `apps/mobile/src/features/settings/lib/legal-document-url.test.ts` | allows a configured legal document: %s | `1/row5` | `restore` | apps/mobile/src/features/settings/lib/legal-document-url.ts:26,34; sole row verifying SECURITY_POLICY_URL (/security-policy) stays in ALLOWED_LEGAL_DOCUMENT_URLS allowlist |
| `mobile` | `apps/mobile/src/features/threads/thread-feed-live-follow.test.ts` | reconciles follow after a disclosure settles: %j | `1/row4` | `restore` | apps/mobile/src/features/threads/thread-feed-live-follow.ts:79-80; sole row where isAtEnd=true and userScrollSessionActive=true, proving !userScrollSessionActive suppresses re-arm on disclosure-settled |
| `mobile` | `apps/mobile/src/lib/appLinking.test.ts` | ignores scheme-only URL %s | `1/row3` | `restore` | apps/mobile/src/lib/appLinking.ts:15; sole test verifying -dev alternation in /^studio(-dev|-preview)?:\/*$/ ignores scheme-only studio-dev:// URLs |
| `mobile` | `apps/mobile/src/lib/appLinking.test.ts` | ignores scheme-only URL %s | `1/row4` | `restore` | apps/mobile/src/lib/appLinking.ts:15; sole test verifying -preview alternation in /^studio(-dev|-preview)?:\/*$/ ignores scheme-only studio-preview:// URLs |
| `mobile` | `apps/mobile/src/lib/attachmentDownload.test.ts` | uses a safe basename for %j | `1/row6` | `restore` | apps/mobile/src/lib/attachmentDownload.ts:24-26; sole row exercising !sanitized (whitespace-only after trim) fallback to 'attachment' distinct from /^\.+$/ |
| `mobile` | `apps/mobile/src/lib/attachmentDownload.test.ts` | uses a safe basename for %j | `1/row8` | `restore` | apps/mobile/src/lib/attachmentDownload.ts:25; sole row verifying dotfiles like '.env' are not stripped by the /^\.+$/ dot-only guard |
| `mobile` | `apps/mobile/src/state/pending-thread-creation.test.ts` | ends setup when startup is %s | `1/row2` | `restore` | apps/mobile/src/state/pending-thread-creation.ts:59; sole row testing terminalStatus === 'stopped' in the || guard that clears the preparing pill |
| `mobile` | `apps/mobile/src/state/pending-thread-creation.test.ts` | ends setup when startup is %s | `1/row3` | `restore` | apps/mobile/src/state/pending-thread-creation.ts:60; sole row testing terminalStatus === 'interrupted' in the || guard that clears the preparing pill |
| `relay` | `infra/relay/src/admin/ConnectAdminActions.test.ts` | hides the route from a non-owner whatever the body says | `1` | `restore` | infra/relay/src/admin/ConnectAdminActions.ts:272-286; sole guard that non-owner gets empty 404 before body schema validation on invalid payload, preventing route enumeration (L247 sends only valid bodies) |
| `relay` | `infra/relay/src/agentActivity/AgentActivityPublisher.test.ts` | gives active agents the display slots before finished ones | `1` | `restore` | infra/relay/src/agentActivity/agentActivityAggregate.ts:117-122; sole test verifying active agents take the 5 Live Activity display slots ahead of recently finished threads |
| `relay` | `infra/relay/src/environments/ManagedEndpointProvider.test.ts` | keeps a tunnel when a new provision replaces the release generation | `1` | `restore` | infra/relay/src/environments/ManagedEndpointProvider.ts:1026-1047; sole guard of second claimRelease inside withClaimedTunnel (expectedTunnelId/markReleased path), distinct from ordinary release at L913 tested by L1120 |
| `relay` | `infra/relay/src/environments/ManagedEndpointProvider.test.ts` | reaches the Cloudflare client through its retry service | `1` | `restore` | infra/relay/src/environments/ManagedEndpointCloudflareBindings.ts:35-36; sole test calling limitCloudflareCall to verify it wires CLOUDFLARE_CALL_RETRY into CloudflareRetry.Retry (L2040 only tests schedule directly) |
| `scripts` | `scripts/release-macos-workflow.test.ts` | needs no version from the caller | `1` | `restore` | .github/workflows/release-macos.yml:1; sole release-safety guard that workflow_dispatch.inputs.version.required is false so callers never pick a release version |
| `scripts` | `scripts/release-workflow.test.ts` | names each attempt's log artifact apart, so a re-run of failed jobs can upload | `1` | `restore` | .github/workflows/release-stage.yml:1; sole release-safety guard that log artifact names include -a${{ github.run_attempt }} so re-runs do not fail on artifact name collision |
| `scripts` | `scripts/release-windows-linux.test.ts` | are this workflow's to publish and never release.sh's | `1` | `restore` | scripts/release-windows-linux.ts:191-194; ledger falsely claimed OWN_ASSETS covers VERSION_FREE_ASSETS and INSTALL_PS1 (OWN_ASSETS at L60-64 omits them); sole guard for L191-194 regexes and SHA256SUMS.asc rejection |
| `scripts` | `scripts/release-windows-linux.test.ts` | names the release asset it is published as, not a placeholder host | `1` | `restore` | scripts/install.ps1:1; sole release-safety guard that install.ps1 does not leak studio.invalid placeholder host and publishes the real releases/latest/download/install.ps1 URL |
| `scripts` | `scripts/release-windows-linux.test.ts` | prints one prefilled issue link on failure and sends nothing | `1` | `restore-trim` | scripts/install.ps1:1; keep release-safety checks at release-windows-linux.test.ts:1076-1077,1082-1084 (no trap/exit under irm|iex and no auto-POST to issues); trim formatting regexes at L1073-1075,1078-1080 |
| `scripts` | `scripts/release-windows-linux.test.ts` | has the release-macos post-job read the on-publish variable | `1` | `restore` | .github/workflows/release-macos.yml:1; sole release-safety guard that release-macos post-job forwards ON_PUBLISH from vars.RELEASE_WINDOWS_LINUX_ON_PUBLISH |
| `scripts` | `scripts/install.test.ts` | prints a prefilled issue link when it fails, and sends nothing | `1` | `restore-trim` | scripts/install.sh:1; keep install.test.ts:484,495 verifying HTTP 500 exits 1 without resuming/retrying empty .tar.gz download (L533 does not assert request count); trim L485-493 issue-URL wording checks |
| `scripts` | `scripts/lib/dev-share.test.ts` | proxies to the localhost name Vite binds, not 127.0.0.1 | `1` | `restore` | scripts/lib/dev-share.ts:92; sole happy-path test of shareDevServer verifying http://localhost:<port> target instead of 127.0.0.1 (all 3 surviving cases test failures) |

## Deliverables

- Verdict ledger (523 rows: 483 held + 40 applied sample): `.specweave/increments/1744-test-suite-signal-cleanup/reports/ledger/small/over-cut-verdicts-A.tsv`
- Summary report: `.specweave/increments/1744-test-suite-signal-cleanup/reports/reviews/over-cut-small-A.md`
