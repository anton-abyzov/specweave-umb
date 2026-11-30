<!-- specweave review: reviewer=gpt-6.2-sol model=gpt-6.2-sol family=openai author=claude depth=standard repo=repositories/anton-abyzov/specwithcode base=45f4fdb44c375f1c78e2015a1891b775ca507750 head=d8254ef099c727de881d7df6fe88604d3c962cf3 at=2026-11-30T00:29:23.167Z -->
# Review of SpecWithCode PR #1089 for increment 1519
Verdict: fix first
Reviewer context: fresh GPT-6.2 Sol session reviewing Claude Opus 5.5’s change at standard depth.

Reviewed `d8254ef099c727de881d7df6fe88604d3c962cf3` against `origin/main` at `45f4fdb44c375f1c78e2015a1891b775ca507750`. Nine files changed. The review covers the follow-up fixes for AC-18, AC-21 and AC-25 and their effect on AC-17 through AC-25.

## [high] `apps/server/src/screenShare/ScreenShareHttp.ts:449` writes raw URL data to refusal logs

The unsigned branch splits `request.url` at `?`. The router matches both setup routes after stripping an absolute request target’s authority and recognizing additional query delimiters. The handler still receives the raw target, so its log can retain authority credentials or non-path parameters. This violates the refusal log’s path-only guarantee. Re-verified against the installed Effect router and the expression at line 449 with synthetic markers for both route registrations. Ordinary query strings were stripped. The other target forms matched and retained the marker. Log the registered route path and add a refusal-log assertion for each route.

## [medium] `apps/desktop/src/ipc/methods/screenShare.ts:503` lets an older permission probe overwrite a newer grant

The mount, five-second interval, focus and visibility handlers in `apps/web/src/components/screenShare/ScreenShareSettings.tsx:602` can overlap. Each `getState` starts an independent `osascript` probe while the in-process reading is denied. A newer probe can report the grant, then an older denied or timed-out result can put Settings back on “Not allowed in macOS” until the next successful poll. Re-verified with the head’s probe function and two deferred responses resolved newest first. Coalesce overlapping probes and queue a follow-up when Settings regains focus during a read. The subprocess is asynchronous and carries a five-second timeout, so a single poll can delay its IPC reply without blocking Electron’s event loop.

## Verification

- At the exact head, the focused server and desktop suites passed 265 tests and the web suite passed 74. The real HTTP suite checks 401 or 403 for unsigned, paired browser, local app, worker and unapproved device requests on both routes. Its refusal matrix at `apps/server/src/screenShare/ScreenShareHttp.test.ts:792` has no explicit management-key case or log assertion. The person-device gate still excludes management credentials.
- Authentication failures converted by `Effect.option` still return 401. A standalone check with the installed Effect version confirmed the 403 fallback for typed failures and that `catchCause` also converts defects the old `orElseSucceed` let escape. The fallback log omits the cause. Both handlers still require the approved-device gate before reading readiness or notifying the host.
- The supplied headless receipt records 48 passed checks, including the unsupported card and granted-but-reopen row in both themes and sizes. The fixture injects the answer and desktop state. The production branches at `apps/web/src/components/screenShare/MachineScreenReadiness.tsx:91` and `:129` were checked separately in source. An explicit false shows the unsupported message without a setup request, a config lacking the capability shows the update message, and a missing config renders no line. The native grant and relaunch were not exercised.
- The base and head desktop-state decoders accepted each other’s payloads. The optional field stays on the local desktop IPC bridge, and `unsupported` is a web-only answer. The diff introduces no change to host or viewer records, grants, or the local enable switch. All nine changed files are below 1,500 lines and `git diff --check` passed.
