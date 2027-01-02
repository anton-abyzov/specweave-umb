# 782 deleted test cases still to read

These cases guarded persistence, orchestration, git and worktree safety, handoff and fleet sync, or provider protocol. The test cleanup (1744) deleted them and no reader from another model family has read them. An independent reader sorted them on December 29, 2026 and found no security rule in them.

Old code: `git show 268b32b73:<file>` in the app repository. Add one verdict per id, `clear` or `restore`, when you read them.

## apps/desktop/src/artifactApps/ArtifactAppUrl.test.ts

- T-0035 newArtifactAppInstallId > differs between calls with the default source

## apps/desktop/src/backend/DesktopBackendManager.test.ts

- T-0042 DesktopBackendManager > does not notify shutdown when a scheduled restart starts from non-ready state

## apps/desktop/src/backend/backendLiveness.test.ts

- T-0048 backend liveness settings > checks every 10 s, waits 5 s for an answer, and allows nine misses

## apps/desktop/src/cli/commandLineTool.test.ts

- T-0050 what is already there > reports unknown when the shell cannot be read

## apps/desktop/src/preview/Manager.test.ts

- T-0085 PreviewManager > still registers a guest that refuses the mute reassert

## apps/desktop/src/screenShare/screenShareActions.session.test.ts

- T-0097 displays connected during a session (1519 AC-51) > compares display lists by id, name and primary

## apps/desktop/src/screenShare/screenViewerWindows.logic.test.ts

- T-0103 screen viewer window > forgets what it cannot read

## apps/desktop/src/settings/DesktopAppSettings.test.ts

- T-0104 DesktopSettings > ignores a damaged saved monitor without losing the bounds
- T-0105 DesktopSettings > does not persist an unchanged project window that is already the newest
- T-0106 DesktopSettings > moves a re-saved project window to the end of the list
- T-0107 DesktopSettings > keeps the last entry when a persisted project key repeats
- T-0108 DesktopSettings > loads a non-list project window value as empty without resetting settings
- T-0109 DesktopSettings > rejects empty and over-long project window keys
- T-0110 DesktopSettings > leaves project window bounds out of the document until one is saved

## apps/desktop/src/settings/DesktopClientSettings.test.ts

- T-0111 DesktopClientSettings > reports the failed client settings write operation and path
- T-0112 DesktopClientSettings > loads defaults from empty client settings documents

## apps/desktop/src/telemetry/RendererHeapProfile.test.ts

- T-0143 heap profile files on disk > pruning a folder that is missing does nothing
- T-0144 heap profile files on disk > keeps the newest six profiles and every other file

## apps/desktop/src/updates/studioServiceUpdates.test.ts

- T-0151 studioServiceUpdates > reports the agent's write time

## apps/desktop/src/voice/linuxSpeech.test.ts

- T-0152 assets > keeps earlier good files and retries only what is missing

## apps/desktop/src/voice/voice.test.ts

- T-0157 VoiceHelper > times out a request that never answers

## apps/mobile/src/features/review/reviewModel.test.ts

- T-0183 buildReviewParsedDiff > preserves repository paths from %s to %s

## apps/mobile/src/features/terminal/terminalBufferReplay.test.ts

- T-0196 terminalBufferReplay > keys replay readiness by terminal identity and font metrics

## apps/mobile/src/features/terminal/terminalInput.test.ts

- T-0197 chunkTerminalWrite > does not cut a surrogate pair in half at the boundary

## apps/mobile/src/features/terminal/terminalLaunchContext.test.ts

- T-0199 resolvePreferredThreadWorktreePath > prefers thread detail worktree paths over thread shell paths
- T-0200 resolvePreferredThreadWorktreePath > falls back to the thread shell worktree path when detail is unavailable

## apps/mobile/src/features/threads/background-work-status.test.ts

- T-0207 backgroundFloatingStatus > passes the stop control through untouched

## apps/mobile/src/features/threads/new-task-project-selection.test.ts

- T-0215 filterProjectScopes > preserves the whole logical project and preferred environment when a workspace matches
- T-0216 resolveDraftProjectSelection > selects one logical project even when it has multiple physical workspaces

## apps/mobile/src/features/threads/projectThreadCreationValidation.test.ts

- T-0218 resolveProjectThreadCreationBranch > keeps the explicit base branch for a worktree draft

## apps/mobile/src/features/threads/replySourceModel.test.ts

- T-0219 mobile coordinator reply source links > allows archived or unloaded thread navigation without requiring a sidebar shell

## apps/mobile/src/features/threads/thread-provider-instance.test.ts

- T-0225 createThreadRowProviderInstanceResolver > hands out a new identity when the server-config generation changes

## apps/mobile/src/features/threads/threadQueueControlPresentation.test.ts

- T-0242 threadQueueControlPresentation > builds cancelQueuedRun command arguments for removal

## apps/mobile/src/lib/composerFiles.test.ts

- T-0263 composer file attachments > photo library image conversion > renders a %s photo to JPEG natively and previews the rendered file

## apps/mobile/src/lib/threadActivity.test.ts

- T-0306 buildThreadFeed > retains Claude Read image previews without tool output
- T-0307 buildThreadFeed > folds settled V2 run work while keeping the terminal assistant message visible
- T-0308 retained v2 feed presentation > retains assistant image attachments from the wire

## apps/mobile/src/native/composerEditorRevision.test.ts

- T-0309 isComposerNativeEcho > matches an assumed state when selection is uncontrolled
- T-0310 pruneAcknowledgedComposerNativeEvents > releases an arbitrarily long acknowledged backlog without a fixed-size cliff

## apps/mobile/src/state/asset-url-state.test.ts

- T-0312 deriveAssetUrlState > stops waiting once the environment is offline, retrying, or in error

## apps/mobile/src/state/pending-thread-creation.test.ts

- T-0314 isPendingThreadCreationVisible > keeps standing in when the thread holds only unrelated messages

## apps/mobile/src/state/preferences.test.ts

- T-0315 mobile preferences state > shares one preference load across consumers

## apps/mobile/src/state/thread-order.test.ts

- T-0318 shared mobile pending move > releases a %s without restoring old canonical keys

## apps/mobile/src/state/use-model-option-memory.test.ts

- T-0319 model option memory state > ignores empty option sets when recording
- T-0320 withRememberedModelOptions > keeps incoming selections when nothing is remembered

## apps/mobile/src/state/use-thread-pr.test.ts

- T-0322 presentThreadLinkedPullRequests > retains merged state from the persisted snapshot
- T-0326 resolveThreadPrSource compatibility > keeps the legacy reference for a server without either capability

## apps/server/src/background/NotificationTarget.test.ts

- T-0341 electNotificationTarget > breaks a tie on the newer report, then on the lower client id

## apps/server/src/browserBridge/chromeBridgeFacts.test.ts

- T-0345 Chrome facts > counts native hosts whose process is alive

## apps/server/src/channels/telegramChannelLogic.test.ts

- T-0349 chunkTelegramText > keeps short text whole

## apps/server/src/cli/app.test.ts

- T-0353 specweave-studio app > rejects unsupported platforms without creating state
- T-0354 specweave-studio server command safety > shows help without creating state

## apps/server/src/cli/config.test.ts

- T-0357 cli config resolution > gives every signal the protocol named without one
- T-0358 cli config resolution > reads the OTLP logs URL from env

## apps/server/src/cli/consoleStdin.test.ts

- T-0360 needsConsoleStdin > hands interactive children the inherited stdin when no console was reopened

## apps/server/src/cli/server.test.ts

- T-0363  > *

## apps/server/src/cli/thread.test.ts

- T-0366 thread arguments > maps send flags onto studio_thread_send

## apps/server/src/cli/triage.test.ts

- T-0369  > says the server version is unknown when the state file has none

## apps/server/src/cli/workspace.test.ts

- T-0378 refusals > says where the manifest should be when there is none
- T-0380 what a review found > reads an option written as false as the option left out

## apps/server/src/cloudEnvironments/launchWake.test.ts

- T-0381 wake on launch (1648) > launches at once on a machine that is not a cloud environment

## apps/server/src/config.test.ts

- T-0383 ensureServerDirectories > leaves the worktrees folder alone on other platforms
- T-0384 ensureServerDirectories > keeps an existing marker's contents

## apps/server/src/configAsCode/live.test.ts

- T-0385 the app's data in the manifest's terms > skips a trigger this build does not know

## apps/server/src/configAsCode/manifest.test.ts

- T-0386 workspace manifest > reports text that is not YAML
- T-0387 workspace manifest > reads and prints durations in the largest whole unit

## apps/server/src/design/DesignService.guards.test.ts

- T-0388 DesignService copy > numbers names past the ones taken

## apps/server/src/design/DesignService.test.ts

- T-0391 DesignService export > exports a decodable PNG and a PDF with one page per slide not skipped
- T-0392 DesignService export > exports SVG text that xmllint and librsvg read outside a browser

## apps/server/src/design/import/pptxImport.pictures.test.ts

- T-0396 readPptxDeck pictures > imports a picture-filled placeholder with no geometry of its own as a rectangle

## apps/server/src/device/DeviceActions.test.ts

- T-0409 runDeviceAction > fails clearly when the helper is missing

## apps/server/src/device/DeviceHubOperations.test.ts

- T-0410 simulatorModels > returns no models for output it cannot read

## apps/server/src/device/DeviceService.test.ts

- T-0411  > publishes update detail for the correct host

## apps/server/src/environmentTheme.test.ts

- T-0423 environment theme > never replays a set older than the snapshot it started from

## apps/server/src/htmlRender/motionDeck.browser.test.ts

- T-0432 motion deck runtime > refuses a scene id that is another scene's beat link

## apps/server/src/httpEarlyRequests.test.ts

- T-0441 holdEarlyHttpRequests > skips a request whose client went away while it waited

## apps/server/src/keybindings.test.ts

- T-0446 keybindings > encodes resolved plus-key shortcuts
- T-0448 keybindings > caches loaded resolved config across repeated reads

## apps/server/src/loginShellPathPrefetch.test.ts

- T-0450 startsServer > is true for the commands that run the server

## apps/server/src/mcp/AdvisorConsult.test.ts

- T-0451 advisorConsultResult > says working with the task id while the advisor runs
- T-0453 advisorWaitMs > waits 4 minutes on Claude Code and 45 seconds on every other driver

## apps/server/src/mcp/McpHttpServer.test.ts

- T-0455  > returns fresh $mode snapshots on repeated MCP calls

## apps/server/src/mcp/PreviewAutomationBroker.test.ts

- T-0459  > classifies a remote non-editable target without collapsing it to execution
- T-0460  > distinguishes malformed remote failures

## apps/server/src/mcp/toolkits/coordinatorMessage/reportRead.test.ts

- T-0463 named report pages > never splits a character between two pages

## apps/server/src/mcp/toolkits/decision/handlers.test.ts

- T-0464  > asks Jev one choice question built from the options

## apps/server/src/mcp/toolkits/design/handlers.slides.test.ts

- T-0465  > *

## apps/server/src/mcp/toolkits/design/handlers.test.ts

- T-0467  > returns a design screenshot as an MCP image

## apps/server/src/mcp/toolkits/office/whiteboard.test.ts

- T-0472 WhiteboardToolkit > publishes reference-free object schemas

## apps/server/src/mcp/toolkits/preview/handlers.test.ts

- T-0477 normalizePreviewOpenInput > preserves an explicit background-only opt-out

## apps/server/src/mcp/toolkits/project/launchWorkspace.test.ts

- T-0478  > treats more than four named repositories as a list and starts with none

## apps/server/src/mcp/toolkits/project/projectCreate.test.ts

- T-0480 studio_project_create with github > only adds the remote when there is no first commit

## apps/server/src/mcp/toolkits/project/remoteLaunch.load.test.ts

- T-0481 studio_thread_launch load-based skipping (Skip and say why) > reports a busy note when the only configured worker machine is busy
- T-0482 studio_thread_launch load-based skipping (Skip and say why) > reports a busy note when the only configured worker machine is local and busy

## apps/server/src/mcp/toolkits/project/remoteLaunch.test.ts

- T-0483  > reports where each thread runs and why
- T-0484  > passes the increment ref on for the other machine to resolve

## apps/server/src/mcp/toolkits/pullRequests/handlers.test.ts

- T-0486 pull request toolkit handlers > reports an older Forgejo link's HTTP port when listing thread links

## apps/server/src/mods/ModSummaries.test.ts

- T-0487 buildModGitSummary > keeps the same number from two repositories, and one link once
- T-0488 buildModGitSummary > leaves out folders that are not repositories or could not be read

## apps/server/src/observability/DiskSpaceMonitor.test.ts

- T-0490 DiskSpaceMonitor > caps statfs readings past 2^53 so the config still encodes

## apps/server/src/observability/StallWatchdog.test.ts

- T-0492 stall watchdog step > does nothing while the beat moves
- T-0493 stall watchdog step > reports all the counted time when a stall ends after a wake
- T-0494 stall watchdog step > names a sample by its time first, so the oldest is removed first whatever the pid

## apps/server/src/observability/serverLifecycleLog.test.ts

- T-0495 server lifecycle record > tells the long-running server from a one-shot command
- T-0496 server lifecycle record > trims a file that others grew past the cap

## apps/server/src/preview/Manager.test.ts

- T-0500 PreviewManager > rejects resize for an unknown tab
- T-0501 PreviewManager > close removes the session and emits closed
- T-0502 PreviewManager > list returns every snapshot for the thread sorted by updatedAt
- T-0503 PreviewManager > multiple subscribers receive every event independently

## apps/server/src/preview/PortScanner.test.ts

- T-0504  > uses the current configured fragment when readiness comes from cache
- T-0506  > does not swallow process probe interruption

## apps/server/src/processRunner.test.ts

- T-0520 runProcess > accepts output at the byte limit followed by an empty chunk

## apps/server/src/project/AgentSessionPrompt.test.ts

- T-0521 humanPromptText > reads %s
- T-0522 isHarnessMarkupTitle > flags %s
- T-0523 isHarnessMarkupTitle > keeps %s

## apps/server/src/provision/runner.test.ts

- T-0529 checkTarget > supports Ubuntu 24.04 on x64

## apps/server/src/pullRequest/AzureDevOpsPullRequestCli.test.ts

- T-0531 AzureDevOpsPullRequestCli.layer > reads the page unnarrowed when asked to search, having nothing to search with
- T-0532 AzureDevOpsPullRequestCli.layer > asks Azure for every status on the All tab
- T-0533 AzureDevOpsPullRequestCli.layer > narrows to the reviewer on the reviewing tab
- T-0534 AzureDevOpsPullRequestCli.layer > rewrites through the provider, which says it takes one
- T-0535 AzureDevOpsPullRequestCli.layer > reads where a pull request lives once, however often it is asked about
- T-0536 AzureDevOpsPullRequestCli.layer > asks Azure nothing when no file has been ticked off
- T-0537 AzureDevOpsPullRequestCli.layer > reads a long review's threads, which are past the default output limit

## apps/server/src/pullRequest/AzureDevOpsPullRequestProvider.test.ts

- T-0538 getDiff reads > holds the number of files it reads at once down

## apps/server/src/pullRequest/BitbucketPullRequestApi.test.ts

- T-0539 BitbucketPullRequestApi.layer > asks for no filter at all when the reader typed only spaces
- T-0540 BitbucketPullRequestApi.layer > asks for declined pull requests on the closed tab
- T-0541 BitbucketPullRequestApi.layer > reads an empty conflict list as mergeable

## apps/server/src/pullRequest/PullRequestService.test.ts

- T-0543  > passes a reaction through with its subject id on a host that has them
- T-0546  > does not ask the host again for a linked summary it already holds
- T-0547  > passes a rewritten remark through with the id and kind it arrived under
- T-0548  > reads the marks without asking the host what the head has every time

## apps/server/src/pullRequest/azureDevOpsDiff.test.ts

- T-0550 azureDevOpsFilePatch > counts nothing for a file it never diffed
- T-0551 azureDevOpsFilePatch > marks a file that does not end in a newline, as git does

## apps/server/src/pullRequest/azureDevOpsPullRequestJson.test.ts

- T-0552 decodeIterationChangesJson > reads the last page, which names no page after it, as the end of the change
- T-0553 decodePullRequestListJson > prefers the web link Azure sends when asked for one
- T-0554 decodePullRequestListJson > reads the %s status as %s

## apps/server/src/pullRequest/bitbucketDiffRevisions.test.ts

- T-0555 parseDiffFileRevisions > reads nothing out of an empty patch
- T-0556 parseDiffFileRevisions > leaves out an added file that Bitbucket sent no index line for
- T-0557 parseDiffFileRevisions > names a quoted rename that changed nothing, which states no paths of its own
- T-0558 parseDiffFileRevisions > drops that tab from a quoted name too, where it lands past the closing quote
- T-0559 parseDiffFileRevisions > drops the timestamp other producers of the format write past that tab

## apps/server/src/pullRequest/bitbucketPullRequestJson.test.ts

- T-0560 decodeCommitsJson > skips commits whose hash is empty
- T-0561 decodePullRequestPageJson > fails when Bitbucket did not answer with a page

## apps/server/src/pullRequest/pullRequestChecks.test.ts

- T-0562 dedupeChecks > keeps the newest run of a check the host listed twice

## apps/server/src/releases/ReleaseRunService.test.ts

- T-0564 ReleaseRunService > parses what run_record.py writes and orders runs that started together by id

## apps/server/src/resetAnnouncements/recordTool.test.ts

- T-0565 recording a reset announcement (1340 AC-09) > records a page once under its plain spelling
- T-0566 recording a reset announcement (1340 AC-09) > lets the feed replace a recorded page with a query

## apps/server/src/review/AdversarialReviewReactor.test.ts

- T-0578 threadTakesAutoReview > keys one review per increment

## apps/server/src/review/AdversarialReviewService.test.ts

- T-0579 isAdversarialReviewThread > still reads the title of a review thread made before the mark

## apps/server/src/review/incrementReview.test.ts

- T-0580 readIncrementReviews > is empty without a reports folder or a review in it
- T-0581 readIncrementReviews > feeds the plan card's latest review from the same records

## apps/server/src/review/reviewRounds.test.ts

- T-0584 reviewDeltaLines > reaches the automatic review prompt

## apps/server/src/review/reviewerUsageRefresh.test.ts

- T-0585 refreshReviewerUsage > returns the list as given when no reading is stale

## apps/server/src/rpcInitialItems.memory.test.ts

- T-0586  > releases delivered %s history while RPC subscriptions remain open

## apps/server/src/scheduledTasks/Schedule.test.ts

- T-0587 scheduled task schedule calculation > treats %s and %s as the same fixed-time schedule

## apps/server/src/scheduledTasks/ScheduledTaskCheck.test.ts

- T-0588 isModelPinned > pins only a routine set to use a specific model

## apps/server/src/serverConfigProvider.test.ts

- T-0591 serverConfigProvider (1452) > Effect's own env provider misses Windows' Path, which is the bug

## apps/server/src/serverRuntimeState.test.ts

- T-0596 serverRuntimeState > preserves runtime state persistence failures

## apps/server/src/serverSettings.test.ts

- T-0597 server settings > identifies provider history query failures
- T-0599 server settings > preserves enabled text generation selections for non-built-in drivers
- T-0600 server settings > drops stale text generation options when resetting model selection
- T-0602 server settings > trims provider path settings when updates are applied
- T-0603 server settings > trims observability settings when updates are applied

## apps/server/src/studio/SwitchSeen.test.ts

- T-0607  > counts Switch as seen when no store is provided

## apps/server/src/teamRules/TeamRulesRecords.test.ts

- T-0609 teamRulesRecordLines > closes the record reader and output after a write fails

## apps/server/src/terminal/Manager.test.ts

- T-0614 TerminalManager > resizes running terminal on open when a different size is requested
- T-0615 TerminalManager > pushes PTY callbacks to direct event subscribers

## apps/server/src/terminal/nodePtyConsoleList.test.ts

- T-0616 node-pty console process list lookup > leaves processes without a Windows agent alone

## apps/server/src/textGeneration/ClaudeTextGeneration.test.ts

- T-0619 ClaudeTextGeneration > unwraps a JSON title in $label Claude output
- T-0620 ClaudeTextGeneration > falls back when Claude thread title normalization becomes whitespace-only

## apps/server/src/textGeneration/CursorTextGeneration.test.ts

- T-0621 CursorTextGeneration > generates thread titles through Cursor SDK text generation

## apps/server/src/textGeneration/GrokTextGeneration.test.ts

- T-0626 GrokTextGeneration > extracts the JSON object when Grok wraps it in conversational text
- T-0627 GrokTextGeneration > decodes a structured PR title + body
- T-0628 GrokTextGeneration > fails with TextGenerationError when output is unparseable JSON

## apps/server/src/textGeneration/OpenCodeTextGeneration.test.ts

- T-0629 OpenCodeTextGeneration > parses JSON returned as plain text output

## apps/server/src/textGeneration/TextGenerationOperations.test.ts

- T-0631  > routes skill generation with the exact chosen model and preserves Markdown

## apps/server/src/voice/live/VoiceBridge.voices.test.ts

- T-0643 ElevenLabs speaks the answers > when ElevenLabs refuses an earlier answer, every unspoken answer plays in order
- T-0644 ElevenLabs speaks the answers > an answer whose text fell in the interrupt squelch plays in GPT-Live's voice
- T-0645 ElevenLabs speaks the answers > many answers behind a slow refused one all play, in order
- T-0646 ElevenLabs speaks the answers > an audio-only answer waits for the one before it

## apps/server/src/voice/live/elevenLabsSpeaker.test.ts

- T-0648  > limits and unknown voices have their own reasons
- T-0649  > punctuation alone is never sent to ElevenLabs

## apps/server/src/workspace/WorkspaceEntries.test.ts

- T-0652 WorkspaceEntries > list > browses a workspace with more than 25,000 entries without truncation
- T-0658 WorkspaceEntries > searchContents > matches punctuation-edged regex queries as whole words

## apps/server/src/workspace/WorkspaceSearchIndex.test.ts

- T-0661  > preserves unexpected FileFinder creation failures
- T-0663  > waits for the full content index warmup before returning

## apps/web/src/artifactShelf.test.ts

- T-0671 logs > still finds a log by search

## apps/web/src/browser/browserRecording.test.ts

- T-0679 browser recording > uses the configured recording frame rate
- T-0680 browser recording > records the native $width x $height stream at $frameRate fps

## apps/web/src/browser/browserRecordingScope.test.ts

- T-0681 resolveBrowserRecordingStopTarget > returns null when no matching recording is active

## apps/web/src/browser/externalBrowserOptions.test.ts

- T-0688 buildLinkTargetOptions > selects SpecWithCode when links open in the app
- T-0689 buildLinkTargetOptions > marks a browser saved without a profile as not found once it is uninstalled

## apps/web/src/browser/previewRuntimeTabId.test.ts

- T-0692 previewRuntimeTabId > is stable for the same runtime tab

## apps/web/src/browserFaviconStore.test.ts

- T-0694 browser favicon store > keeps pending captures in store-owned state independent of bridge lifetime
- T-0695 browser favicon store > finds a persisted IPv6 environment icon without a live connection

## apps/web/src/browserHistoryStore.test.ts

- T-0697 upsertHistoryEntry > prepends new urls
- T-0698 useBrowserHistoryStore > does not persist when a thread is already registered to the same project
- T-0699 useBrowserHistoryStore > does not persist when the title is already set
- T-0700 useBrowserHistoryStore > updates only the most recent entry when several share a trailing-slash comparison key

## apps/web/src/components/ChatMarkdown.bare-names.test.tsx

- T-0707  > drops a deleted file named again with a line in another message
- T-0708  > caches negative host misses within the short TTL and re-checks after expiry

## apps/web/src/components/ChatView.logic.test.ts

- T-0726 agent browser close confirmation > counts every agent-controlled browser in a bulk close
- T-0728 branchMismatchKey > builds a key from thread id and both branches
- T-0730 checkout Git memory > does not answer for a checkout it has not seen
- T-0731 draft hero submission transition > does not auto-navigate a background submission after server promotion
- T-0732 environment reconnect warning grace > does not reuse elapsed grace from another environment
- T-0738 reconcileMountedTerminalThreadIds > keeps open threads and makes the active thread most recent
- T-0739 resolveComposerProviderSelection > keeps imported %s history selectable through its custom instance
- T-0740 resolveComposerProviderSelection > keeps imported %s history selectable through its custom instance
- T-0742 resolveThreadSwitchTimeline > keeps the held thread workspace cwd with the snapshot
- T-0743 resolveThreadSwitchTimeline > treats a foreign held timeline as paint-only
- T-0744 resolveThreadSwitchTimeline > does not hold another environment's timeline across a jump
- T-0745 session branch mismatch dismissal > tracks dismissed keys and treats other keys as active
- T-0754 shouldShowBranchMismatchBanner > stays hidden during passive browsing (even though the composer autofocuses)
- T-0755 startNewThreadForProject > starts a thread through the supplied shared handler for the active project
- T-0756 startNewThreadForProject > does nothing when the active project is unavailable

## apps/web/src/components/DiffPanel.test.tsx

- T-0764 Open diff links > shows its own notice for $label
- T-0765 Open diff links > opens the diff of a %s turn
- T-0766 turn provenance and attribution > omits the branch when HEAD was detached
- T-0767 turn provenance and attribution > shows turn, repository, folder, branch at short HEAD and the capturing machine

## apps/web/src/components/LowDiskSpaceBanner.test.tsx

- T-0771 app folder size > keeps a dismissed low card hidden and shows it again when the disk turns critical

## apps/web/src/components/ProviderUpdateLaunchNotification.logic.test.ts

- T-0786 provider update launch notification logic > collects only attempted provider snapshots from update responses
- T-0792 provider update launch notification logic > multi-backend update outcomes > ignores backends that did not return the targeted instance

## apps/web/src/components/Sidebar.logic.test.ts

- T-0833 pinOrderKeyBetween > stays strictly ordered under repeated middle insertion
- T-0841 shouldRecedeSidebarThread > keeps input-required threads prominent with unread=%s

## apps/web/src/components/StudioThreadLink.test.tsx

- T-0859 StudioThreadLink > says a link names a deleted thread

## apps/web/src/components/ThreadNotificationCoordinator.test.tsx

- T-0866 thread notifications > compares the environment as well as the thread

## apps/web/src/components/ThreadStatusIndicators.test.ts

- T-0872 resolveDisplayedThreadPr + nextThreadChangeRequestSnapshot > retains a merged PR after a main checkout
- T-0873 resolveThreadPr > hides PR indicators when a dedicated worktree has switched away from the thread branch
- T-0874 shared pull request state > shows a panel-observed merge instead of an older sidebar summary

## apps/web/src/components/ViewerOverlayRouteGuard.test.tsx

- T-0879 ViewerOverlayRouteGuard > closes on a new machine or checkout for the same thread

## apps/web/src/components/artifactApps/ArtifactAppUninstall.test.tsx

- T-0884 ArtifactAppFrame uninstall > still offers the menu on a shell without app menu requests

## apps/web/src/components/artifactApps/artifactAppPage.test.ts

- T-0889 artifactAppViewState > shows a found page
- T-0890 newestArtifactAppPage > finds nothing in a thread without the page

## apps/web/src/components/away/AwayDialog.test.tsx

- T-0892  > shows the plan grouped by kind with an action and reason per row
- T-0893  > says when nothing left this machine
- T-0894  > preselects the remembered machine when online, else the first online one

## apps/web/src/components/chat/BackgroundWorkBlockRecovery.dom.test.tsx

- T-0912 useBackgroundWorkBlockRecovery > shows the stop in progress as busy

## apps/web/src/components/chat/BackgroundWorkStrip.test.tsx

- T-0913  > *

## apps/web/src/components/chat/ComposerPendingUserInputPanel.compact.dom.test.tsx

- T-0950 folding the question card > keeps a host without a key on its own per-question fold and stores nothing

## apps/web/src/components/chat/ComposerSkillsPopover.logic.test.ts

- T-0963 buildComposerSkillGroups > reads no version once the snapshot answers without one, and filters by search
- T-0965 composerSkillCatalog > counts user and system skill-creator copies once, preserving an enabled native path

## apps/web/src/components/chat/ComposerStashMenu.test.tsx

- T-0987  > *

## apps/web/src/components/chat/FailureDetail.test.tsx

- T-1004  > *

## apps/web/src/components/chat/HarnessDescription.test.tsx

- T-1005 HarnessDescription > does not turn a disabled snapshot's installed=false into a missing binary claim
- T-1007 HarnessDescription > names the configured ACP agent rather than inventing a vendor

## apps/web/src/components/chat/MessagesTimeline.logic.test.ts

- T-1017 deriveMessagesTimelineRows > shows the CUA action title for a retained tool item
- T-1018 deriveMessagesTimelineRows > keeps context compaction visible outside folded work
- T-1035 work entry labels > uses the active summary state for legacy tools without a lifecycle status
- T-1039 work entry labels > keeps custom titles and output for unrecognized tools
- T-1041 work entry labels > renders a settled legacy %s call directly with its completed presentation

## apps/web/src/components/chat/MessagesTimeline.test.tsx

- T-1046 MessagesTimeline > renders progressive history controls ahead of the bounded timeline
- T-1047 MessagesTimeline > keeps an empty bounded timeline actionable while earlier history loads
- T-1064 MessagesTimeline > keeps steer intent visible on committed user messages
- T-1066 MessagesTimeline > exposes a per-response fork action for completed assistant items
- T-1070 MessagesTimeline > renders context compaction entries in the normal work log
- T-1074 MessagesTimeline > renders V2 provider retries in the normal work log
- T-1075 MessagesTimeline > keeps inherited V2 work provenance on the rendered row
- T-1082 MessagesTimeline > failed turns > explains a legacy generic failure by its class

## apps/web/src/components/chat/PinnedPageTab.test.tsx

- T-1107 PinnedPageTab > shows Loading page while neither the link nor the check has answered
- T-1108 PinnedPageTab > says Unable to load, with Try again, when the server cannot be reached

## apps/web/src/components/chat/ProviderSubagentBar.test.tsx

- T-1124  > *

## apps/web/src/components/chat/QueuedRunsControl.dom.test.tsx

- T-1126 QueuedRunsControl compact header > shows no steer hint when only automatic deliveries wait

## apps/web/src/components/chat/ReportArtifact.test.tsx

- T-1129 ReportArtifactCard > can hand the report to the conversation from the reader

## apps/web/src/components/chat/ThreadAdvisorMenu.test.tsx

- T-1139 ThreadAdvisorMenu > offers Follow project, On and Off with the project's value beside Follow
- T-1141 threadAdvisorMenuState > mode %s with the project %s
- T-1142 threadAdvisorMenuState > mode %s with the project %s

## apps/web/src/components/chat/ThreadErrorBanner.test.tsx

- T-1149 ThreadErrorBanner > gives ordinary nested provider errors a readable title and message

## apps/web/src/components/chat/ThreadPlanCriteria.test.tsx

- T-1164 ThreadPlanCriteria > shows evidence without a check and keeps the verified count at zero

## apps/web/src/components/chat/ThreadPlanReview.test.tsx

- T-1165 ThreadPlanReview > shows who reviewed which commit and the verdict, and opens the report

## apps/web/src/components/chat/ThreadRelationshipsControl.agents.test.tsx

- T-1168  > shows the parent's own visible status as parent and child activity change

## apps/web/src/components/chat/ThreadRelationshipsControl.test.tsx

- T-1170  > *

## apps/web/src/components/chat/ThreadRepositories.test.tsx

- T-1171 ThreadRepositoriesList > lists each repository with its base, changes, dependencies and pull request

## apps/web/src/components/chat/V2ItemInspector.test.tsx

- T-1200 command output, one page at a time > says when SpecWithCode's ingestion kept only the tail
- T-1201 inline edit patches > splits a multi-file edit per file and opens the first three in Verbose
- T-1204 tool output and input, first page first > pages a command longer than one page and copies all of it

## apps/web/src/components/chat/V2LifecycleRow.advisor.test.tsx

- T-1205  > *

## apps/web/src/components/chat/assistantCitationCommentDismissal.test.ts

- T-1210 resolveAssistantCitationCommentDismissal > commits an edited comment when focus leaves the popover

## apps/web/src/components/chat/composerAttachmentFiles.test.ts

- T-1228 composer attachment files > claims image pastes even when clipboard text is present

## apps/web/src/components/chat/composerPromptHistory.test.ts

- T-1240 recallableComposerPrompt > does not strip a terminal label embedded in ordinary prose

## apps/web/src/components/chat/composerProviderState.test.tsx

- T-1241 getComposerProviderState > preserves explicit options while the catalog is empty

## apps/web/src/components/chat/limitHopGroups.test.ts

- T-1269 limit hop groups (1460 AC-06) > takes a stopped run's refusal text into the group

## apps/web/src/components/chat/logicalProjectEnvironments.test.ts

- T-1270  > labels each machine with its nickname and marks a saved fleet

## apps/web/src/components/chat/modelPickerKeys.test.ts

- T-1273 model picker item keys > round-trips arbitrary strings without throwing

## apps/web/src/components/chat/questionSendOutcome.test.ts

- T-1286 settledSendReason > keeps a waiting request's reason as it is
- T-1287 shownAnswerProblem > judges a settled reason only by its own thread's questions

## apps/web/src/components/chat/runOnDeviceCard.logic.test.ts

- T-1292 runOnDeviceRowId > matches no row when a time does not parse

## apps/web/src/components/chat/threadTiming.test.ts

- T-1299 recorded turn timing > accepts explicitly absent optional fields from runtime records
- T-1300 recorded turn timing > does not infer live work from a provider session or missing run

## apps/web/src/components/chat/toolOutputPresentation.test.tsx

- T-1318 projected tool inspector > keeps a native command and its result in distinct selectable panels
- T-1319 projected tool inspector > separates Codex dynamic exec command, metadata, result and failed exit
- T-1320 system notice inspector > shows the full notice and copies it
- T-1322 terminal output and paging > says how much of a tool body was cut when saved
- T-1324 terminal output and paging > opens command output at its end with Load earlier above it, and copies the full text
- T-1325 terminal output and paging > opens other text at its start with Load more below it
- T-1326 terminal output and paging > shows a load failure without dropping the window

## apps/web/src/components/chat/unlistedCustomModel.test.ts

- T-1330 isUnlistedCustomModel > covers ACP registry agents only
- T-1332 noModelsReason > gives only the machine's own reason, and only while the agent is ready

## apps/web/src/components/chat/useClaudeShip.intercept.test.tsx

- T-1333  > leaves other drafts to the composer

## apps/web/src/components/chat/useMissingArtifactFiles.test.ts

- T-1343 useArtifactFileChecks > asks an offline machine nothing and calls its files unreachable

## apps/web/src/components/chat/workspaceFileDrop.test.ts

- T-1346 makeWorkspaceFileDropHandlers > uses files when the browser does not expose drag items

## apps/web/src/components/composerImageInput.test.ts

- T-1366 modelRejectsImages > is true only for a model that reports no image input

## apps/web/src/components/copilotIcon.test.tsx

- T-1372 Copilot icon sources > passes ACP identity wherever a provider icon names an instance

## apps/web/src/components/design/canvas/DesignCanvas.test.tsx

- T-1373 DesignCanvas double-click > finishes a pen path without a stray segment when the double-click jitters

## apps/web/src/components/design/canvas/tools.test.ts

- T-1377 tools > creates a top-level frame with the default size on a click outside frames

## apps/web/src/components/design/editor/ImplementFrameDialog.test.tsx

- T-1382 ImplementFrameDialog > sends the frame when a provider is ready

## apps/web/src/components/design/editor/designAssets.test.tsx

- T-1383 design image assets > renders a design with an image node through the real asset hook without throwing

## apps/web/src/components/design/editor/editorSystem.test.ts

- T-1385 systemChangeOperations > then shows None

## apps/web/src/components/design/gallery/ConnectToProjectDialog.test.tsx

- T-1386 ConnectToProjectDialog > says where the files go and that links keep working

## apps/web/src/components/design/gallery/DesignActions.test.tsx

- T-1388 designMenuEntries > disables Copy to project… when there is no other project

## apps/web/src/components/design/gallery/NewSlidesDialog.test.tsx

- T-1394 Slides in Make something new (AC-01) > the gallery offers a Slides card that reports the slides kind
- T-1395 Slides in Make something new (AC-01) > a plain design keeps the design kind

## apps/web/src/components/design/gallery/boardOwner.test.ts

- T-1400 problems with an exact owner > keys problems by project id, so same-titled clones never collide

## apps/web/src/components/design/gallery/deckImport.test.tsx

- T-1403 Import PowerPoint entry (1051 AC-03) > lists what was not imported for each slide and opens the deck

## apps/web/src/components/design/slides/SlideRail.test.tsx

- T-1415 SlideRail (AC-02) > the compact strip keeps every slide, the menu and New slide

## apps/web/src/components/design/systems/DesignSystemReview.test.tsx

- T-1420 DesignSystemReview > shows a conflict plainly and still lets the user discard

## apps/web/src/components/design/systems/NewDesignSystemDialog.test.tsx

- T-1421 NewDesignSystemDialog > lists the tools Figma's desktop server exposes and marks the variables tool (AC-09)

## apps/web/src/components/design/systems/StartFromScratchPanel.test.tsx

- T-1422 Start from scratch > says so when the server cannot create systems

## apps/web/src/components/design/systems/closeReview.test.tsx

- T-1423  > *

## apps/web/src/components/design/systems/figmaDesktopStatus.test.tsx

- T-1425  > *

## apps/web/src/components/design/systems/reviewModel.test.ts

- T-1428 values and errors > explains a revision conflict plainly

## apps/web/src/components/design/systems/workspace/SystemMenu.test.tsx

- T-1449 deleteWarning > agrees with one design and with several

## apps/web/src/components/design/systems/workspace/SystemWorkspace.test.tsx

- T-1454 SystemWorkspace > says the Add was not added only when this dialog's own Add was refused

## apps/web/src/components/device/DeviceSetupSteps.test.tsx

- T-1491  > says when a saved SDK folder waits for the open device to close
- T-1492  > keeps Check again on a ready platform, whose helpers can still fail to start

## apps/web/src/components/files/OfficeDocumentPreview.test.tsx

- T-1520 HostWorkbookPreview > renders SheetView with workbook JSON and note banner when features are omitted

## apps/web/src/components/files/projectFilesQueryState.test.tsx

- T-1550 project query refresh > retains decoded read failure context for the connected environment

## apps/web/src/components/office/form/newForm.test.ts

- T-1559 a new form > is named by the second it was made, with a random tail

## apps/web/src/components/preview/PreviewEmptyState.test.tsx

- T-1598 PreviewEmptyState > renders an out-of-range lastVisitedAt entry without throwing

## apps/web/src/components/pullRequest/pullRequestDetail.logic.test.ts

- T-1643 a second ask into the same composer > keeps what the reader wrote next to the chip an earlier ask left
- T-1646 fix findings handoff > names the pre-change side, and a thread the host pinned to the file rather than a line
- T-1648 how the branch stands against its base > says nothing where the host has no merge verdict yet
- T-1649 how the branch stands against its base > reports a count only where the host counted
- T-1660 which actions need the host read again after they run > sends update-branch back to the host, having moved the head commit
- T-1661 which actions need the host read again after they run > leaves every action that only changes metadata to the cheaper detail refresh

## apps/web/src/components/pullRequest/pullRequestDiff.logic.test.ts

- T-1663 isLineInFileDiff > places a line inside a hunk, on the side that hunk counts

## apps/web/src/components/pullRequest/pullRequestFilesViewed.logic.test.ts

- T-1669 isFileViewed > answers a file the host has said nothing about, before its answer arrives
- T-1670 revertFileViewedOverlay > leaves a path the request never carried

## apps/web/src/components/pullRequest/pullRequestList.logic.test.ts

- T-1688 resolveProjectScope > keeps an id the environment has
- T-1689 resolveProjectScope > drops an id once the environment is known to have no projects
- T-1690 the server a saved selection names > falls back to nothing when no server names a fallback either
- T-1691 the server a saved selection names > uses the fallback outright when nothing was named
- T-1694 which environments a listing should ask > keeps the single-environment case unchanged

## apps/web/src/components/pullRequest/pullRequestPresentation.test.ts

- T-1700 resolvePullRequestState > keeps lifecycle and conflict presentation independent for an open conflicting pull request

## apps/web/src/components/pullRequest/pullRequestProjectAssignment.logic.test.ts

- T-1701 where a pull request can be acted on > matches copies however the remote is cased
- T-1702 where a pull request can be acted on > offers nothing while the projects are still arriving

## apps/web/src/components/pullRequest/pullRequestProjectFilter.logic.test.ts

- T-1703 pull request project filter choices > keeps repositories on different hosts separate
- T-1704 pull request project filter choices > can distinguish unresolved project records that also share a checkout path

## apps/web/src/components/quickAsk/quickAsk.logic.test.ts

- T-1711 resolveQuickAskStart > starts a plain chat when asked, with no word about the assistant

## apps/web/src/components/screenShare/screenViewerMeasure.logic.test.ts

- T-1723 what a view measures (1519) > keeps how announcing this device's machine went, with its failed step (AC-52)

## apps/web/src/components/settings/ActiveThreadCapSetting.test.tsx

- T-1735  > defaults to 200 chats and explains what is archived and what is protected

## apps/web/src/components/settings/AddProviderInstanceDialog.environment.test.tsx

- T-1745 AddProviderInstanceDialog environment routing > opens existing agent settings on this machine without creating another instance

## apps/web/src/components/settings/AdvisorSettings.test.tsx

- T-1752 AdvisorSettings > resets only its own field of the project override
- T-1753 AdvisorSettings > marks only the field that differs between machines as mixed

## apps/web/src/components/settings/BrowserLinkTargetSetting.test.tsx

- T-1766 BrowserLinkTargetSetting > shows a saved profile, not the default browser, while the list loads

## apps/web/src/components/settings/ModelTracksSettings.effort.test.tsx

- T-1843 ModelTracksSettings effort > shows a saved entry's effort and Medium for a saved entry without one
- T-1844 ModelTracksSettings effort > shows the start level read-only for a model nothing here lists

## apps/web/src/components/settings/ProjectIconPickerPanel.test.tsx

- T-1887 ProjectIconPickerPanel > leaves the icon alone when untouched letters are tabbed through
- T-1888 ProjectIconPickerPanel > keeps letters typed while a recolor is saving when that save lands
- T-1889 ProjectIconPickerPanel > after Reset lands the controls show the automatic icon, not the old custom one
- T-1890 ProjectIconPickerPanel > keeps a color chosen on an emoji when the emoji save lands
- T-1891 ProjectIconPickerPanel > keeps an unsent color across a second emoji pick

## apps/web/src/components/settings/ProjectSkillsSettings.logic.test.ts

- T-1905 versions, levels and labels > normalises the level by path and labels bundled and system skills

## apps/web/src/components/settings/ProjectSkillsSettings.test.tsx

- T-1920 ProjectSkillsView > scope and discovery > renders a payload without the new fields as before

## apps/web/src/components/settings/ProviderStatusRow.test.tsx

- T-1953 the selected agent's status row > reads this agent only, and looks again after an install

## apps/web/src/components/settings/ReplaceModelDialog.test.tsx

- T-1955 ReplaceModelControls > offers the newer release with the rows that still name the old one (AC-06)
- T-1956 ReplaceModelDialog > previews each machine's rows and the machines that wait (AC-04, AC-05)

## apps/web/src/components/settings/customModelEditor.logic.test.ts

- T-1993 customModelEditor.logic > collapses a blank name and no options back to a bare definition

## apps/web/src/components/settings/projectOverrideRows.test.ts

- T-2012 groupProjectSettingOverrides > lists each real override with the app value

## apps/web/src/components/settings/settingsScope.test.ts

- T-2026 settings scope search > ignores the retired scope key from older links

## apps/web/src/components/sidebar/SidebarRestartToUpdate.automaticPause.test.tsx

- T-2059 an automatic install waiting for running work > says when running work pauses and continues, with Install now and Later

## apps/web/src/components/sidebar/SidebarRestartToUpdate.heldFailure.logic.test.ts

- T-2060 an app install refused because the service is behind > keeps the plain sentence when main sent no gate

## apps/web/src/components/sidebar/SidebarRestartToUpdate.run.test.tsx

- T-2067 Update now as one run > says in amber that nothing moved for 2 minutes, with no button and no failure

## apps/web/src/components/sidebar/SidebarRestartToUpdate.serviceError.test.tsx

- T-2068 Update now beside a failed service update pass > is offered with the failure in its description

## apps/web/src/components/sidebar/SidebarServerUpdate.test.tsx

- T-2072 SidebarServerUpdate > keeps naming the machine's server in the update toast

## apps/web/src/components/sidebar/latestAppUpdate.test.ts

- T-2077 installWhenUpdaterFree > asks a busy updater again a quarter second later

## apps/web/src/components/skills/SkillsManagementSlot.test.tsx

- T-2082 skills management slot > renders search, repos and updates for the page's machine and level

## apps/web/src/components/studio/AddFolderPanel.test.tsx

- T-2086  > names creating a folder that is not there

## apps/web/src/components/studio/FolderLinkSuggestion.test.tsx

- T-2098 folder link suggestion > names the copy, its match summary and the repositories missing here

## apps/web/src/components/studio/NewProjectFolderPicker.test.tsx

- T-2101  > names the machine it browses
- T-2106  > blocks folder controls while creating

## apps/web/src/components/studio/ProjectFolderChange.test.ts

- T-2115 folder check summaries > describes each layout with a bounded list of repositories
- T-2116 folder check summaries > builds the result line from the check the change was applied with
- T-2118 folder check summaries > names a deleted project that used exactly this folder
- T-2119 repositorySummary > keeps the same and different repository lines

## apps/web/src/components/studio/ProjectFolderChange.test.tsx

- T-2122 ProjectFolderChange > says a repository's threads keep running in place when moving up to the umbrella
- T-2123 ProjectFolderChange > says an empty new folder leaves the code behind and labels archived overlaps

## apps/web/src/components/studio/ProjectFolderCopies.test.tsx

- T-2125  > shows an unlinked member's folder in the list

## apps/web/src/components/studio/ProjectFolderDetach.test.tsx

- T-2129 Detach folder (1646) > falls back to a plain sentence when the refusal has no words

## apps/web/src/components/studio/ProjectKnowledge.test.tsx

- T-2130 Project knowledge card > shows the mode, how full the index is, each source and what was left out
- T-2131 Project knowledge card > fills the bar by the host's size and document limits, not by extracted text
- T-2132 Project knowledge card > names a first build that failed, says why once, and never says Indexed
- T-2134 Project knowledge card > says when nothing matches, without claiming more passages
- T-2135 Project knowledge card > does not call a search of an index still being built definitive

## apps/web/src/components/studio/ProjectModelsTab.test.tsx

- T-2141 Project settings > Models > shows a following project as lines, with no editor and Customize off
- T-2142 Project settings > Models > names the machines when they disagree on Tracks or One model

## apps/web/src/components/studio/ProjectRoutines.test.tsx

- T-2143 Personal routines > names each routine's thread and opens the one it has

## apps/web/src/components/studio/ProjectWorkspace.question.test.tsx

- T-2155  > shows the actual coordinator question in attention instead of a circular instruction

## apps/web/src/components/studio/ProjectWorkspace.render.test.tsx

- T-2159 the coordinator's ask in the Threads pane > goes once the question is answered, because the shell stops reporting it

## apps/web/src/components/studio/ProjectWorkspace.test.tsx

- T-2162 project coordinator surface > shows no other-machine notice on a linked seat: its chats are in Persi's one list
- T-2180 project coordinator surface > carries worker provenance onto the reply and the folded checked line
- T-2181 project coordinator surface > keeps a short worker receipt available on request
- T-2183 project coordinator surface > shows no record in a thread nothing was typed in
- T-2186 project coordinator surface > gives an open thread a Resolve button and an actions menu

## apps/web/src/components/studio/ProjectWorkspace.threads.test.tsx

- T-2189 thread links inside the project > keeps one thread opener across renders and lets go of links once the project is left

## apps/web/src/components/studio/ProjectWorkspaceSettings.test.tsx

- T-2195 project folder placement > shows the project's Use worktrees switch under Where it runs, scoped to this project
- T-2201 project settings and memory > keeps the model rows in the project's scope on Models
- T-2203 project settings and memory > lists this project's overrides on the General tab
- T-2206 project settings and memory > shows the saved text right after a save, before the file is read again
- T-2207 project settings and memory > says Use worktrees is off in Environment when the scoped setting is off
- T-2209 rename from a double click on the sidebar row > repository entries > has no checkout fields or URL editing: a repository is listed or cloned
- T-2211 rename from a double click on the sidebar row > repository entries > shows a rejected save beside the repository list
- T-2212 rename from a double click on the sidebar row > repository entries > tells an older server's user to update, and lists what is saved

## apps/web/src/components/studio/assistantEntries.test.ts

- T-2229 assistantEntries > offers 'Use my Persi on <machine>' while the switch is off and another machine has Persi
- T-2230 assistantEntries > offers 'Set up' when no personal assistant exists on any machine

## apps/web/src/components/studio/projectRepositoryRows.logic.test.ts

- T-2262 repository list wording > says what the Use worktrees switch acts on

## apps/web/src/components/studio/shell/BoardIncrementView.test.tsx

- T-2272 BoardIncrementView > a copy from outside the project folder > says where the shown copy comes from, and when its branch was fetched
- T-2273 BoardIncrementView > a copy from outside the project folder > names a worktree, and says nothing for the project folder's own copy
- T-2274 BoardIncrementView > a copy from outside the project folder > does not call an unread copy's spec missing, nor offer to plan it
- T-2275 BoardIncrementView > an older server > says so when the increment is not on the board either
- T-2280 BoardIncrementView > missing and loading states > says the read failed
- T-2282 BoardIncrementView > missing and loading states > takes the card from the answer when the board does not hold it
- T-2284 BoardIncrementView > refresh > reads again when the card moves to another copy at the same time
- T-2287 BoardIncrementView > spec file > names a report's copy from the detail, not an older Board card
- T-2288 BoardIncrementView > spec file > names the copy for a Windows report whose folder differs only in ASCII case
- T-2289 BoardIncrementView > spec file > offers to plan an increment that has no spec
- T-2293 BoardIncrementView > threads > says which task a thread holds, or that it is unknown, and where a moved thread came from
- T-2295 BoardIncrementView > why it sits in its column > explains a column the status file disagrees with
- T-2296 BoardIncrementView > why it sits in its column > explains Ready to close reached by tasks, and that an agent closes it
- T-2297 BoardIncrementView > why it sits in its column > says nothing when the column follows the status file

## apps/web/src/components/studio/shell/BoardPane.test.tsx

- T-2302 BoardPane > says how many increments are not done, and how far the project folder lags
- T-2304 BoardPane > adds up the columns for an older server, with no behind line
- T-2307 BoardPane > says so when there are no increments or the read fails

## apps/web/src/components/studio/shell/BoardPane.view.test.tsx

- T-2331 BoardPane increment view > missing parts > shows a failed increment read without breaking the board

## apps/web/src/components/studio/shell/BoardPolish.test.tsx

- T-2336 BoardPane polish and provenance > keeps the active question prompt in tooltips when an earlier report blocker also exists

## apps/web/src/components/studio/shell/BoardSetup.test.tsx

- T-2342 BoardSetupView > names the plans written before setup and offers to finish it
- T-2343 BoardSpecweaveSetup > offers Git after an older server refused a folder outside one

## apps/web/src/components/studio/shell/LibraryFileViewer.test.tsx

- T-2354  > says a missing spec is no longer there and where the Board found it

## apps/web/src/components/studio/shell/ProjectArtifactShelf.test.tsx

- T-2367 with an observer > says so when a file cannot be read, and shows no kind label

## apps/web/src/components/studio/shell/ProjectArtifactsLibrary.test.tsx

- T-2376 resizable artifact columns > renders defaults over a corrupt value and still saves the next resize
- T-2377 resizable artifact columns > keeps a resize for the session when storage refuses the write
- T-2378 resizable artifact columns > keeps another column's refused width when a later reset lands
- T-2379 resizable artifact columns > takes another window's change to a different column
- T-2380 resizable artifact columns > follows another list's reset back to empty storage
- T-2381 resizable artifact columns > drops a refused write's session width once storage moves on
- T-2382 resizable artifact columns > in a pane narrower than a stored width > keeps the stored width when a drag never moves the edge
- T-2383 resizable artifact columns > in a pane narrower than a stored width > keeps the stored width at a fractional cap, by drag and by key
- T-2385 resizable artifact columns > in a pane narrower than a stored width > keeps the stored width when the pane shrinks under a widening drag
- T-2387 resizable artifact columns > in a pane narrower than a stored width > stores what the pane draws when it shrinks under a held arrow key
- T-2389 resizable artifact columns > in a pane narrower than a stored width > keeps the stored width when a drag goes back to where it started

## apps/web/src/components/studio/shell/ProjectModelsPopover.test.tsx

- T-2394 ProjectModelsPopover > says once that a saved coordinator effort above High is capped

## apps/web/src/components/studio/shell/RoutingDecisionChip.test.tsx

- T-2419 RoutingDecisionChip > renders model lane, skipped models, and learned preference in popover

## apps/web/src/components/studio/shell/SidebarChatRow.rename.test.tsx

- T-2427 SidebarChatRow rename > saves when the person tabs away

## apps/web/src/components/studio/shell/SidebarProjectList.designs.test.tsx

- T-2433 designsProjectId > picks the checkout on the primary environment

## apps/web/src/components/studio/shell/StudioSidebar.test.tsx

- T-2460 saved project names across grouped checkouts > shows %s's saved checkout name despite conflicting proof titles
- T-2461 saved project names across grouped checkouts > shows %s's saved checkout name despite conflicting proof titles

## apps/web/src/components/studio/shell/artifactColumns.test.ts

- T-2473 serializeArtifactColumnWidths > restores a default when a column is reset
- T-2474 serializeArtifactColumnWidths > round-trips through JSON

## apps/web/src/components/studio/shell/useProjectLinkSuggestions.test.tsx

- T-2481  > offers each unlinked row of a repository on three machines its own link

## apps/web/src/components/studio/specweaveSetup.logic.test.ts

- T-2485 specweaveCardShown > polls only while Setting up
- T-2487 specweaveSnapshotToolKey > reads the name Codex and ACP agents give a studio-code tool
- T-2488 specweaveSnapshotToolKey > finds the newest message the person sent

## apps/web/src/components/threadActionMenu.logic.test.ts

- T-2494 buildThreadActionMenuItems > flips lifecycle labels with thread state

## apps/web/src/components/usage/delivered/usageDeliveredMerge.test.ts

- T-2530 labels > treats title matches as the weakest binding

## apps/web/src/diffPanelStore.test.ts

- T-2611 diffPanelStore > preserves an explicit branch selection
- T-2612 diffPanelStore > restores the selected branch base after visiting another scope

## apps/web/src/environmentGrouping.test.ts

- T-2615 environment grouping > groups matching repository identities across environments
- T-2616 environment grouping > counts cross-environment copies as one new-thread project choice
- T-2617 environment grouping > builds one picker entry per logical project and targets the preferred environment

## apps/web/src/hooks/threadUndo.test.ts

- T-2625 thread action ownership > rejects a late unpin completion after a newer pin started

## apps/web/src/hooks/useOpenThread.test.tsx

- T-2632 openThreadInProject > passes the thread and its environment to the project

## apps/web/src/hooks/useResizableWidth.test.tsx

- T-2636 panel resize cleanup > saves the final width when release is followed by lost capture

## apps/web/src/hooks/useScratchProject.newChat.test.ts

- T-2637 New chat > keeps the first press's clock when the control is pressed again and again
- T-2638 New chat > gives a later press its own wait after another way of starting a chat replaced the first

## apps/web/src/hooks/useTheme.test.ts

- T-2641 theme failure handling > reads the persisted Orchid theme preference

## apps/web/src/hooks/useThreadActions.test.ts

- T-2642 ThreadArchiveBlockedError > keeps the blocked thread context with the fixed message

## apps/web/src/hooks/useWorkspaceMutationRefresh.test.ts

- T-2643 workspace mutation refresh > scopes the same mutation to each preview resource

## apps/web/src/lib/attachmentUploadQueue.test.ts

- T-2691 attachmentUploadQueue > retries rejected uploads

## apps/web/src/lib/chatThreadActions.test.ts

- T-2694 chatThreadActions > prefers the active thread project when resolving thread actions

## apps/web/src/lib/contextWindow.test.ts

- T-2698 live provider-turn usage (#8144) > carries the provider's auto-compact threshold to the meter

## apps/web/src/lib/diffFileContents.test.ts

- T-2701 createGitDiffFileContentsLoader > passes command failures through to Pierre's expansion handling

## apps/web/src/lib/diffRendering.test.ts

- T-2702 getRenderablePatch > preserves repository paths from %s to %s

## apps/web/src/lib/folderLayoutGuidance.test.ts

- T-2736 workspace recommendation by folder layout > recommends worktrees for sibling service clones

## apps/web/src/lib/imageCompression.test.ts

- T-2741 compressImageForStash > compressImageToByteLimit reports too-large when no encoding fits
- T-2743 prepareImageForAttachment > matches Claude Code's per-image limits by default

## apps/web/src/modelSelection.test.ts

- T-2819 instance-scoped model selection > preserves server-provided legacy model metadata
- T-2820 instance-scoped model selection > resolves a custom slug against the selected custom instance
- T-2821 instance-scoped model selection > includes Grok custom models from the selected provider instance
- T-2822 instance-scoped model selection > does not inject an unknown selected slug into the stock instance list

## apps/web/src/mods/modStatsRuntime.test.ts

- T-2824 example mods draw every stat's list > increment-standup with %i tasks per increment
- T-2825 example mods draw every stat's list > increment-standup never lists a stale claim

## apps/web/src/notificationProjectScope.test.ts

- T-2828 device choice > tells subscribers about a change

## apps/web/src/onboarding/firstRunModels.logic.test.ts

- T-2831 firstRunModels > never names a model of the everyday family on the Review line, for any ready set
- T-2832 firstRunModels > shows a saved same-family reviewer while a second family is ready

## apps/web/src/onboarding/projectImport.logic.test.ts

- T-2834 resolveOnboardingLandingProject > keeps an earlier successful import available on retry

## apps/web/src/pendingUserInput.test.ts

- T-2839 pending user input question progress > counts only answered questions
- T-2840 pending user input question progress > treats multi-select questions as answered when they have selected options

## apps/web/src/projectScripts.test.ts

- T-2851 projectScripts helpers > omits the shortcut for legacy script ID %j without crashing script menus

## apps/web/src/providerInstances.test.ts

- T-2860 resolveDefaultProviderModelSelection > uses the only available %s instance
- T-2861 resolveDefaultProviderModelSelection > uses the only available %s instance

## apps/web/src/pullRequestReference.test.ts

- T-2868 parsePullRequestReference > accepts gh pr checkout commands with #number references
- T-2869 parsePullRequestReference > accepts az repos pr checkout commands with extra flags

## apps/web/src/rightPanelStore.test.ts

- T-2872 rightPanelStore > keeps %j and %j in separate file tabs
- T-2873 rightPanelStore > keeps %j and %j in separate file tabs
- T-2875 rightPanelStore > keeps the page's panel tabs reachable when the set of connected servers changes

## apps/web/src/session-logic.runtime-diagnostics.test.ts

- T-2884 runtime diagnostics in the v2 work log > shows the retained diagnostic message beyond its truncated title

## apps/web/src/session-logic.test.ts

- T-2885 image asset requests > does not scan history when no handoff is pending
- T-2886 incremental v2 timeline entries > updates fallback timestamps when the provider has not supplied a message start time
- T-2887 incremental v2 timeline entries > keeps unchanged message previews while tool output rebuilds the work log
- T-2888 native provider presentation in the v2 timeline > labels a read of a bare filename from its structured input
- T-2889 native provider presentation in the v2 timeline > retains Claude Read image previews without tool output
- T-2891 work-log failure policy (#7999/#7893) > recovered failure text no longer counts as success

## apps/web/src/sidebarPendingFileDropStore.test.ts

- T-2895 sidebarPendingFileDropStore > clears only the drop matching a stale navigation's id

## apps/web/src/state/chatGitStatus.test.ts

- T-2896 chat view git status > keeps only the fields the chat view reads

## apps/web/src/state/desktopSshHosts.test.ts

- T-2897 desktopSshHostsState > retains discovered hosts when the settings screen remounts
- T-2898 desktopSshHostsState > retains the desktop bridge failure as the discovery error cause

## apps/web/src/state/desktopWslState.test.ts

- T-2902 desktopWslState > retains the loaded snapshot when the settings screen remounts
- T-2903 desktopWslState > retains the desktop bridge failure as the load error cause

## apps/web/src/state/query.test.ts

- T-2904 formatEnvironmentQueryError > keeps the reason for a machine that is not connected or offline

## apps/web/src/state/shell.test.ts

- T-2905 first load of chats > waits for several silent machines side by side

## apps/web/src/state/terminalSessions.test.ts

- T-2906 selectKnownTerminalSessions > returns stable empty results without a connected environment or matching sessions
- T-2907 selectKnownTerminalSessions > does not materialize unrelated raw thread identifiers

## apps/web/src/state/waitForAtomValue.test.ts

- T-2909 waitForAtomValue > returns immediately when the current value is ready

## apps/web/src/studio/artifactPreview.test.ts

- T-2912 ArtifactPreviewCache > keeps a preview larger than the limit until the next one

## apps/web/src/studio/awayRequest.test.ts

- T-2921 awayRequest > keeps the last intent an entry point asked for

## apps/web/src/studio/connected.test.ts

- T-2930 connectedPhaseAtom > is the difference from reading the whole presentation, which restarts on every rebuild

## apps/web/src/studio/coordinatorFailure.test.ts

- T-2938 the coordinator failure card's text > parses the host's reset when an older host sent no structured time

## apps/web/src/studio/coordinatorMessages.test.ts

- T-2940 stepsToRaise > keys the notification by machine and message, so a merged repeat stays silent

## apps/web/src/studio/coordinatorRunningModel.test.ts

- T-2943 coordinatorModelDisplay > follows the thread itself before its runs are loaded

## apps/web/src/studio/duplicateProjectLink.test.ts

- T-2947  > skips two single copies on other machines, and two linked projects

## apps/web/src/studio/nextNeedsYou.test.ts

- T-2957 nextNeedsYouKey > walks every waiting thread once before repeating

## apps/web/src/studio/personalAssistant.linkOffer.test.ts

- T-2959 the sidebar's assistant offer (1448 AC-11) > never offers a separate set-up beside another machine's assistant

## apps/web/src/studio/personalAssistant.test.ts

- T-2960 Set up > names each machine's assistant once more than one machine is connected

## apps/web/src/studio/projectBoardModel.test.ts

- T-2967  > keeps %s cards parked despite historical blockers
- T-2976 boardAsk for blocked and paused work > asks nothing of a done card, paused or not
- T-2977 cards moved into Active by their threads > leaves a board with nothing to move as it was
- T-2978 projectBoardModel > groups cards by column and keeps the server's order
- T-2982 projectBoardModel > still asks to Start a card that names no task

## apps/web/src/studio/projectCoordinatorMessageDisplay.test.ts

- T-2990 coordinator messages that carry a worker's report > leaves a conversation with no reports alone
- T-2991 coordinator system notices > shows a background notification's summary
- T-2992 relayedReplyNotes > is not fooled by a later message that only contains the letters

## apps/web/src/studio/projectCoordinatorThreads.test.ts

- T-2993 projectCoordinatorRole > recognizes coordinator ids by the host's prefix

## apps/web/src/studio/projectDomain.test.ts

- T-2999 logical project execution > labels historical requests from the recorded run, preserving unknown provenance

## apps/web/src/studio/projectKnowledgeModel.test.ts

- T-3002 project knowledge presentation > counts left-out files by reason, or says nothing when none are

## apps/web/src/studio/projectThreadMentions.test.ts

- T-3011 thread mentions in the coordinator conversation > reads host DateTimes, ISO strings and Dates, and nothing else

## apps/web/src/studio/provisionRunState.test.ts

- T-3017 provision run state > keeps only the last log lines of a step

## apps/web/src/studio/routineRunMessage.test.ts

- T-3021 helpers > reads the trigger from the message id

## apps/web/src/studio/shellModel.test.ts

- T-3026 a project's Threads pane > summarises what needs the person first
- T-3028 chats in the sidebar > keeps a chat under its date heading and in the recency filter while it streams
- T-3030 chats in the sidebar > reads the shared minute clock as UTC, whatever zone the browser is in
- T-3031 dependency waiting > keeps %s separate from user attention
- T-3032 dependency waiting > keeps %s separate from user attention
- T-3033 dependency waiting > keeps %s separate from user attention

## apps/web/src/studio/standaloneChats.test.ts

- T-3037 helper chats another machine's thread started > groups a helper whose requester is not loaded under From <project> on <machine>

## apps/web/src/studio/threadPlanProgress.test.ts

- T-3044 deriveThreadPlanView > is null with neither

## apps/web/src/studio/useProjectFolderHealth.test.tsx

- T-3049 projectFolderHealth > reads a folder without a repository as ok (truncated %s)

## apps/web/src/studio/workerMessagePresentation.test.ts

- T-3058 folded relay attention > counts a question only where a sentence ends in one
- T-3066 workerMessagePresentation by timeline detail (1068) > cuts plainly when bold leaves no room, so the Blockers line still shows

## apps/web/src/studio/workspaceGuidanceToast.test.ts

- T-3069 workspace guidance after adding a project > advises worktrees for one Git repository

## apps/web/src/threadRoutes.test.ts

- T-3083 threadRoutes > builds canonical thread route params from a scoped ref

## apps/web/src/threadSync.test.ts

- T-3097 threadSyncLabel > says when visible messages may be out of date

## apps/web/src/versionSkew.test.ts

- T-3106 versionSkew > does not warn when versions match
- T-3107 versionSkew > treats a nightly server built past the client as ahead, not skew
- T-3108 versionSkew > reads the server version from config descriptors
- T-3109 versionSkew > reads desktop-managed update capabilities from config descriptors
- T-3110 versionSkew > matches version-drift guidance to the advertised update path

## apps/web/src/vscodeThemeImport.test.ts

- T-3119 VS Code theme import > keeps a pair whose stripped name is reserved as two single themes

## apps/web/src/workspaceBasenameLookup.test.ts

- T-3120 claimWorkspaceBasenameLookup > stays valid while it is the only claim

## apps/web/src/wslPaths.test.ts

- T-3121 applyWslEnvironmentConfiguration > preserves a live default-distro backend instance id

## packages/client-runtime/src/device/stream.test.ts

- T-3131 serve-emu frames > treats a frame without the header as raw data

## packages/client-runtime/src/environment/knownEnvironment.test.ts

- T-3132 scoped refs > returns typed scoped refs

## packages/client-runtime/src/filePreview.test.ts

- T-3133 readFilePreviewResponse > supports native AbortSignal implementations without throwIfAborted

## packages/client-runtime/src/projectFaviconCache.test.ts

- T-3137 persistent project favicon cache > discards a download that starts while the environment is being cleared

## packages/client-runtime/src/providerSkills.test.ts

- T-3139 providerSkillInvocation > is the dollar mention of the provider's own id, never the display name

## packages/client-runtime/src/state/customSnooze.test.ts

- T-3144 custom snooze > rejects invalid duration %s
- T-3145 custom snooze > rejects invalid or non-future calendar input %s %s
- T-3146 custom snooze > rejects invalid or non-future calendar input %s %s

## packages/client-runtime/src/state/server.test.ts

- T-3152 server state projection > applies every config category to the projected snapshot

## packages/client-runtime/src/state/terminalSession.test.ts

- T-3159 terminal session reducers > preserves a BOM code point at a new output chunk boundary
- T-3160 terminal session reducers > preserves a leading BOM in the retained snapshot tail

## packages/client-runtime/src/state/threadExecution.test.ts

- T-3162 presentPendingBackgroundWork > names generic work, including rosters from servers that predate kinds

## packages/client-runtime/src/state/threadSearch.test.ts

- T-3166  > creates keys without array methods unavailable in Hermes

## packages/client-runtime/src/state/threadSort.test.ts

- T-3167 generateSpreadPinOrderKeys > leaves unique, insertable keys for %i threads
- T-3168 generateSpreadPinOrderKeys > leaves unique, insertable keys for %i threads
- T-3169 generateSpreadPinOrderKeys > leaves unique, insertable keys for %i threads
- T-3170 sortActiveThreadsByOrderKey > materializes a large active list without changing the requested order

## packages/client-runtime/src/studioToolSummary.test.ts

- T-3173 summarizeStudioToolCalls > describes control requests without claiming that a thread stopped or a task was deleted

## packages/client-runtime/src/voice-call/voiceCall.test.ts

- T-3174 VoiceCallController > keeps the call going after a transcription error

## packages/client-runtime/src/work-log/itemDetail.test.ts

- T-3268 live detail refresh > stops refetching when the row closes

## packages/client-runtime/src/work-log/presentation.test.ts

- T-3270 browser group summaries > keeps browser screenshots in the browser count while preserving their image path
- T-3274 pull request tool presentation > recognizes the native linking tool: %s
- T-3275 pull request tool presentation > recognizes the native linking tool: %s
- T-3281 resolveWorkEntryToolPresentation > recognizes browser tool names across providers: %s
- T-3282 resolveWorkEntryToolPresentation > recognizes browser tool names across providers: %s

## packages/contracts/src/settings.test.ts

- T-3292 ClientSettings appearance contrast > accepts an appearance contrast in range: %s
- T-3293 ClientSettings browser recording frame rate > defaults to 30 fps
- T-3294 ClientSettings chat width > keeps the comfortable width for existing settings without a saved width
- T-3295 ClientSettings chat width > round-trips the %s width
- T-3296 ClientSettings chat width > rejects unsupported widths
- T-3297 ClientSettings composer collapse > collapses on scroll by default and accepts opting out
- T-3298 ClientSettings composer context strip > defaults to draft-only and accepts a persistent strip preference
- T-3299 ClientSettings context window meter > defaults on and preserves an explicit opt-out
- T-3300 ClientSettings default diff file state > preserves a saved collapsed preference of %s
- T-3301 ClientSettings diff colors > keeps red and green for existing settings without a saved palette
- T-3302 ClientSettings diff colors > round-trips the %s palette
- T-3303 ClientSettings environment identification > defaults to artwork and accepts each presentation mode
- T-3304 ClientSettings environment identification > rejects unsupported presentation modes
- T-3305 ClientSettings external browser target > defaults to the OS browser when the key is missing
- T-3306 ClientSettings follow-up behavior > defaults to queue and accepts either behavior
- T-3307 ClientSettings glass opacity > defaults to a readable translucent surface
- T-3309 ClientSettings notifications > round-trips in-app notifications set to %s
- T-3310 ClientSettings notifications > rejects an invalid in-app notification preference %s
- T-3311 ClientSettings notifications > round-trips the %s mode
- T-3312 ClientSettings notifications > rejects unsupported notification mode %s
- T-3313 ClientSettings panel animations > defaults to instant changes
- T-3314 ClientSettings panel animations > accepts a panel animation duration: %s
- T-3315 ClientSettings pull request merge methods > defaults to no project overrides and accepts supported methods
- T-3316 ClientSettings quit confirmation > defaults to hold
- T-3317 ClientSettings quit confirmation > accepts the %s mode
- T-3318 ClientSettings send shortcut > defaults to Enter and validates the supported choices
- T-3319 ClientSettings sidebar > defaults to the current sidebar
- T-3320 ClientSettings sidebar > preserves an explicit legacy sidebar opt-in
- T-3321 ClientSettings sidebar > keeps the inbox sidebar off until someone opts in
- T-3322 ClientSettings timeline detail > keeps today's timeline for settings without a saved level
- T-3323 ClientSettings timeline detail > round-trips the %s level
- T-3324 ClientSettings word wrap > defaults word wrap on

## packages/shared/src/adversarialReview.test.ts

- T-3330 isAdversarialReviewThreadTitle > tells a review thread by its title
- T-3331 resolveReviewer > picks Gemini 4 Neon for work Claude did
- T-3332 resolveReviewer > reviews Codex work with Claude
- T-3333 reviewerChain > follows each named reviewer with the same model on other providers
- T-3334 the family rule with a saved reviewer order > says no reviewer can run when the order holds only the author's family

## packages/shared/src/advisor.test.ts

- T-3337 advisorGuidance > names both tools and when to consult
- T-3338 advisorOrder > never takes the Review track
- T-3339 preferredAdvisor > follows a saved model
- T-3340 resolveAdvisor > tries a saved model first
- T-3341 threadAdvisorPreview > a thread on another provider always takes the brief

## packages/shared/src/agentAwareness.test.ts

- T-3342 projectThreadAwarenessV2 > projects V2 run state

## packages/shared/src/claudeCompaction.test.ts

- T-3364 claude resume compaction copy > matches its own formatted question (%o)
- T-3365 claude resume compaction copy > matches its own formatted question (%o)
- T-3366 claude resume compaction copy > formats ages above and below one hour

## packages/shared/src/composerContextLegacy.test.ts

- T-3383 upgradeLegacyContextMessage > allows an empty nested element block
- T-3385 upgradeLegacyContextMessage > does not replace terminal labels embedded in %s
- T-3386 upgradeLegacyContextMessage > does not replace terminal labels embedded in %s
- T-3387 upgradeLegacyContextMessage > does not replace terminal labels embedded in %s
- T-3388 upgradeLegacyContextMessage > does not replace terminal labels embedded in %s
- T-3389 upgradeLegacyContextMessage > does not replace terminal labels embedded in %s
- T-3390 upgradeLegacyContextMessage > does not replace terminal labels embedded in %s
- T-3391 upgradeLegacyContextMessage > upgrades terminal labels before punctuation %s
- T-3392 upgradeLegacyContextMessage > upgrades terminal labels before punctuation %s
- T-3393 upgradeLegacyContextMessage > upgrades terminal labels before punctuation %s
- T-3394 upgradeLegacyContextMessage > upgrades terminal labels before punctuation %s
- T-3395 upgradeLegacyContextMessage > upgrades terminal labels before punctuation %s
- T-3396 upgradeLegacyContextMessage > upgrades terminal labels before punctuation %s
- T-3397 upgradeLegacyContextMessage > upgrades terminal labels before punctuation %s
- T-3399 upgradeLegacyContextMessage > keeps a trailing review beside a terminal chip whose payload follows it

## packages/shared/src/composerContextLegacySend.test.ts

- T-3400 serializeLegacyContextMessage > preserves the separator between a skill and a trailing PR through an older server: %j

## packages/shared/src/composerInlineTokens.test.ts

- T-3401 collectComposerInlineTokens > collects %s skill names that begin with a digit
- T-3402 collectComposerInlineTokens > collects %s skill names that begin with a digit
- T-3403 collectComposerInlineTokens > collects %s skill names that begin with a digit
- T-3404 collectComposerInlineTokens > collects %s skill names that begin with a digit
- T-3405 collectComposerInlineTokens > collects %s skill names that begin with a digit
- T-3406 collectComposerInlineTokens > leaves %s currency amounts as text
- T-3407 collectComposerInlineTokens > leaves %s currency amounts as text
- T-3408 collectComposerInlineTokens > leaves %s currency amounts as text
- T-3409 collectComposerInlineTokens > leaves %s currency amounts as text
- T-3410 collectComposerInlineTokens > leaves %s currency amounts as text
- T-3411 collectComposerInlineTokens > keeps the delimiter after a token outside its source range
- T-3412 collectComposerInlineTokens > keeps scoped package reference %s as plain text
- T-3413 collectComposerInlineTokens > keeps scoped package references plain across incomplete input and IME whitespace
- T-3414 collectComposerInlineTokens > keeps bare non-scoped file paths as mentions
- T-3415 collectComposerInlineTokens > keeps canonical file links for scoped paths as mentions

## packages/shared/src/composerTrigger.test.ts

- T-3420 detectComposerTrigger > detects %s skill prefixes and their source range
- T-3421 detectComposerTrigger > detects %s skill prefixes and their source range
- T-3422 detectComposerTrigger > detects %s skill prefixes and their source range
- T-3423 detectComposerTrigger > detects %s skill prefixes and their source range
- T-3424 detectComposerTrigger > detects %s skill prefixes and their source range
- T-3425 serializeComposerFileLink > uses the basename as the markdown label
- T-3426 serializeComposerFileLink > preserves paths that legitimately start with an at sign

## packages/shared/src/coordinatorDefault.test.ts

- T-3427 providersSettled > reports a pending check only for an enabled placeholder
- T-3428 withDefaultModelOptions > leaves a model it cannot find as it is

## packages/shared/src/decisionModel.test.ts

- T-3433 routingDecisionRequest > asks the lane and the kind of work about the task's title and brief

## packages/shared/src/delimitedPreview.test.ts

- T-3435 delimited file previews > with delimiter %j > preserves a final quoted empty record without requiring a line ending
- T-3436 delimited file previews > with delimiter %j > keeps a quoted empty record at the row limit

## packages/shared/src/designOps.test.ts

- T-3437 designOps > creates a one-page document with a frame sized for its kind

## packages/shared/src/designRender.test.ts

- T-3442 detachDesignTokens > does nothing without a system

## packages/shared/src/designSystemOps.test.ts

- T-3443 applyDesignSystemOperations > sets and removes the name and description
- T-3447 newDesignSystem > starts empty with Light and Dark at revision 0

## packages/shared/src/effortLevel.test.ts

- T-3449 effort helpers > finds the effort descriptor, not a boolean thinking toggle
- T-3450 effort helpers > replaces an earlier value for the same option
- T-3451 effort helpers > reads a selection's effort value

## packages/shared/src/expiringQuota.test.ts

- T-3453 expiringQuota > is null without usage windows
- T-3454 expiringQuota > rounds the wait up to whole minutes, at least 1

## packages/shared/src/git.test.ts

- T-3486 applyGitStatusStreamEvent > treats a remote-only update as a repository when local state is missing
- T-3487 formatGeneratedBranchName > joins static prefix %s with one slash

## packages/shared/src/logging.test.ts

- T-3506 RotatingFileSink > reports invalid $option configuration structurally
- T-3507 RotatingFileSink > preserves directory initialization failures
- T-3508 RotatingFileSink > only treats a missing log file as an empty current size
- T-3509 RotatingFileSink > preserves write failures
- T-3510 RotatingFileSink > preserves rotation failures without an artificial write wrapper
- T-3511 RotatingFileSink > never reports a rotation failure after successfully appending a chunk
- T-3512 RotatingFileSink > preserves backup pruning failures

## packages/shared/src/model.test.ts

- T-3526 descriptor helpers > stores option selection arrays in model selections
- T-3527 descriptor helpers > reads typed option selection values
- T-3528 model slug normalization > preserves exact custom slugs instead of expanding provider aliases
- T-3529 provider-reported option display > ignores reports after changing the model, instance, or option: %j

## packages/shared/src/modelOptionCarry.test.ts

- T-3532 carryModelOptions > does not name Claude's Thinking toggle on a model that reasons at an effort level
- T-3533 carryModelOptions > does not name a toggle left at its default on a model without it
- T-3534 carryModelOptions > names Effort only when the next model truly has none
- T-3535 carryModelOptions > names other options the new model lacks by their label

## packages/shared/src/modelTrackRules.test.ts

- T-3545 moves that cannot work > names the family when every reviewer is in one
- T-3547 track rows > keeps a built-in model nothing lists, with no sources

## packages/shared/src/modelVariants.test.ts

- T-3549 strongVariantBases > agrees with the built-in Muse tiers: the frontier model is the regular one's Full

## packages/shared/src/observability.test.ts

- T-3554 observability > node services > flushes buffered trace records on close
- T-3556 observability > node services > serializes interrupted spans with an interrupted exit status
- T-3557 trace sampling > node services > writes every record without sampling or at a rate of one

## packages/shared/src/officeForm/officeForm.test.ts

- T-3559 answers > starts an empty responses Sheet with only its header row
- T-3560 form files > gives questions with the same title their own headers
- T-3561 review round 1: columns, tabs and long answers > counts no responses in a Sheet without a Responses tab

## packages/shared/src/officeSheet/edit.test.ts

- T-3564 parseCellInput > shows inputs back as typed

## packages/shared/src/officeSheet/formula.test.ts

- T-3570 sheet formulas > computes a three-statement model and follows a changed input
- T-3571 sheet limits and validation > keeps a SUMIF sum range inside the sheet's last column
- T-3572 sheet limits and validation > does not report false #CYCLE! when clipped SUMIF/AVERAGEIF formula sits in the unclipped criteria tail
- T-3573 sheet limits and validation > gives an error for a number no cell can hold and for AND over no logical values

## packages/shared/src/officeSheet/formulaFinance.test.ts

- T-3574 cash flow functions > IRR is the rate at which NPV is zero
- T-3575 cash flow functions > reads a range row by row even when the file lists cells out of order
- T-3576 financial function errors and limits > answers #NUM! when the balance only fades toward zero and never crosses it
- T-3577 financial function errors and limits > does not take an amount that rounded away to nothing for a zero balance
- T-3578 financial function errors and limits > finds the rate of tiny amounts instead of accepting the guess
- T-3579 financial function errors and limits > IFERROR catches a solver that finds nothing
- T-3580 financial function errors and limits > follows the cells it reads, so a change upstream recomputes
- T-3581 loan and annuity functions > NPER holds a term whose growth ratio is far from one
- T-3582 loan and annuity functions > every payment is its interest plus its principal
- T-3583 loan and annuity functions > keeps its precision at a rate close to zero

## packages/shared/src/officeSheet/formulaNumbers.test.ts

- T-3584 decimal rounding > is what ROUND, ROUNDUP and ROUNDDOWN answer
- T-3585 lookups > orders text the same way on every machine
- T-3586 numbers as a spreadsheet holds them > keeps two different whole numbers apart, and the largest number comparable
- T-3587 rounding a computed number > keeps every digit of a whole number
- T-3588 rounding a computed number > answers for a unit larger than any number

## packages/shared/src/orchestrationV2RunHealth.test.ts

- T-3602 activeWorkPhrase > reads the kind from a fixed label when an older server sends none

## packages/shared/src/orchestrationV2ThreadError.test.ts

- T-3605 threadErrorIsLive > hides an error from days ago
- T-3606 timelineFailureIsHistory > keeps the latest run's fresh failure prominent
- T-3607 timelineFailureIsHistory > treats an old failure as history when its run is unknown

## packages/shared/src/planProgress.test.ts

- T-3615 isPlaceholderStepText > matches only titles a spec template left unfilled

## packages/shared/src/processExitState.test.ts

- T-3622 isProcessExiting > follows the state the reader returns

## packages/shared/src/projectNotifications.test.ts

- T-3627 projectNotificationLevel of a project nobody works in > keeps alerts on %s
- T-3628 projectNotificationLevel of a project nobody works in > keeps alerts on %s
- T-3629 projectNotificationLevel of a project nobody works in > gives alerts back when the person moves it to their projects
- T-3630 projectNotificationLevel of a project nobody works in > keeps the personal assistant's alerts wherever its folder is

## packages/shared/src/reportDocument.test.ts

- T-3673 reportBlocker > reads none followed by long notes as not blocked

## packages/shared/src/schemaJson.test.ts

- T-3684 schemaJson helpers > returns trimmed input when no JSON object starts

## packages/shared/src/schemaYaml.test.ts

- T-3687 schemaYaml helpers > can be used as a schema transformation directly

## packages/shared/src/sheetCollab/sheetYDoc.test.ts

- T-3690 sheet as a Yjs document > summarizes a change for the activity list

## packages/shared/src/studioMcpToolPresentation.test.ts

- T-3712 resolveStudioMcpToolPresentation > matches the separator variants ACP registry agents emit

## packages/shared/src/studioProjectFile.test.ts

- T-3714 StudioProjectFileFromJson > fails on malformed JSON
- T-3715 buildStudioProjectFileJsonSchema > emits a draft 2020-12 schema with the published $id
- T-3716 buildStudioProjectFileJsonSchema > documents every supported field
- T-3717 buildStudioProjectFileJsonSchema > stays JSON-serializable

## packages/shared/src/taskRepositories.test.ts

- T-3720 repositoriesNamedInTask > reads a repository path with a space or bracket in it as one path

## packages/shared/src/taskRouting.test.ts

- T-3722 classifyTask > keeps release notes routine

## packages/shared/src/terminalLabels.test.ts

- T-3724 nextTerminalId > allocates term-1 when no terminals are listed yet
- T-3725 nextTerminalId > allocates term-2 when only term-1 exists
- T-3726 nextTerminalId > ignores blank/whitespace-only ids
- T-3730 resolveTerminalTabTitle > decodes a fallback folder on open

## packages/shared/src/threadModelIdentity.test.ts

- T-3736 launchFallbackAfterMove > gives null or undefined back for a thread that stands in for nothing

## packages/shared/src/usageLimits.unreported.test.ts

- T-3747 collectUnreportedLimitAccounts for the Subscriptions board > leaves the default result without the board's fields

## packages/shared/src/usageMerge.test.ts

- T-3749 mergeUsage > returns empty totals with no environments

## packages/ssh/src/tunnel.test.ts

- T-3755 ssh tunnel scripts > preserves primitive readiness reason values in diagnostic output

## scripts/dev-runner.test.ts

- T-3793 dev-runner > createDevRunnerEnv > uses custom studioHome when provided

## scripts/studio-chaos/check.test.mjs

- T-3842  > a fallback that starts and ends in the same millisecond is still one move
- T-3843  > a single worker's wake says 'reached a terminal state'
- T-3844  > tied timestamps give the same verdict in any projection order
- T-3845  > a same-millisecond stop with unknowable order is a note, not a pass in silence
- T-3846  > a fallback in another thread starting as a hold begins is a return

## scripts/studio-projects/first-feature.test.mjs

- T-3849 the pieces > leaves the feature closed, every task done, with one review from a second family
- T-3850 the pieces > turns SpecWeave on the way `specweave init` does, offline

## scripts/studio-projects/native-acceptance.test.mjs

- T-3852  > second cycle directs ordinary retained-thread continuation, with one bounded wait and no new delegated lifecycle

## scripts/studio-projects/specweave-on-demand.test.mjs

- T-3856 the fake agent > reads a tool's JSON from its structured content or its text
- T-3857 the stand-in specweave > refuses create-increment in a folder that was never set up, and writes nothing
- T-3858 the stand-in specweave > sets up, then plans increments the Board can read, from any folder below the root

## scripts/studio-verify/copilot-coordinator-native.test.mjs

- T-3879  > JSONC generated comments parse without accepting malformed JSON
- T-3884  > the actual final color and selected model must occur on the same native event

## scripts/sync-reference-repos.test.ts

- T-3894 sync-reference-repos > runs the planned git subtree command through the process service
