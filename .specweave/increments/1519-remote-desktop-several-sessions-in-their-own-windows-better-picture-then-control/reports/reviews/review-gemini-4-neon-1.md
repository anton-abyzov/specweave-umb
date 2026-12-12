<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=openai depth=standard repo=. base=d41b933da0698cc530afe3eeeab2abd61a19ea61 head=9b7f483f448a7d3a5ba77c75fb524560b895eceb at=2026-12-12T13:04:25.212Z -->
# Review: 1519 Remote desktop sessions and control
Verdict: ship · risk: low

- **Date**: December 12, 2026
- **Reviewer context**: new session (Gemini 4 Neon on Antigravity, reviewing GPT-6.3-Astra on Codex)
- **Reviewed commit**: `9b7f483f448a7d3a5ba77c75fb524560b895eceb`
- **Repository**: `/Users/anton/.specwithcode/worktrees/specweave-umb/specweave-studio-abbfeb43/repositories/anton-abyzov/specwithcode`

## Area Coverage

| Area | Status | Key Verified Properties |
| --- | --- | --- |
| 1. Screen sharing windows | Pass | Strict CSP (`default-src 'none'; style-src 'unsafe-inline'`), HTML escaping, color hex allowlist, isolated preload without desktop bridge, banner counts only after Stop wiring and `ready` IPC, `isClosedOnlyByOwner` skipped by `ElectronWindow.destroyAll`. |
| 2. Separate grants | Pass | Separate `grants` (view) and `controlGrants` (control) in AES-256-GCM sealed store wrapped with Electron `safeStorage` (per-write random key + nonce + AAD); `removeGrant` clears both + `known`; local Touch ID (`LocalAuthentication`) required for opt-in and control grants; no remote HTTP/WS route enables sharing or grants control. |
| 3. Agent refusal | Pass | `personDeviceOf`, `isOwnApp`, `ownAppProofKind`, and `windowVouchHttp` refuse agents, MCP, coordinator/worker principals, management keys, CLI, bots, and voice-only tokens across view, readiness, setup-ask, and window vouching; `computerUse.ts:197-201` blocks all non-`status` computer-use calls while `screenControlled.active` or `screenViewing.active()`. |
| 4. Teardown & update quit guard | 2 follow-ups | Screen-share quit guard (`screenShareUpdateQuit.ts`) cleanly fences new sessions, refuses while viewing/controlling, and confirms banner/helper teardown. Two narrow post-`faf360873` (`#1189`) recovery races remain in `DesktopUpdates.ts` (1 medium, 1 low; neither breaks a screen-share security boundary). |
| 5. Control & input rules | Pass | Native Swift helper enforces fresh lock-screen check per event/action, fixed action allowlist, 64-event cap, 1s command expiry, 2m silence exit, 5s held-key release, and `Control+Option+Escape` rescue. |
| 6. Keyboard & apps | Pass | Fresh UUID per focus/retry, blur teardown in renderer and main (`win.once("blur")`), `isAppWindowSender` mainFrame enforcement, `Capture.swift` frontmost-parent + `!IsSecureEventInputEnabled()` + 1s lease, Type text validation/pacing/revocation, PNG magic + IHDR `<= 64x64` icon check, E2E AEAD crypto with strict monotonic counters (`sealRevocable`). |

## Findings

### [medium] `apps/desktop/src/updates/DesktopUpdates.ts:1225-1231` (coupled with `973-1015` and `apps/desktop/src/backend/DesktopBackendManager.ts:827-835,1200-1286`)
**Stale install attempt can restart backends underneath a newly admitted install attempt**

- **Failure mode**:
  1. Attempt 1 commits quit holds, sets `handedOff = true` and `desktopState.quitting = true`, and runs `instance.stop({ timeout: Duration.seconds(5) })` (`DesktopUpdates.ts:1218-1222`). Inside `DesktopBackendManager.ts:1200-1236`, `stop` sets `desiredRunning = false` and awaits `closeRun` (up to 5s).
  2. If an updater `"error"` triggers `recoverFailedInstall` (`DesktopUpdates.ts:1526-1528`, `973-1015`) while `closeRun` is still running, `recoverFailedInstall` calls `instance.start` (`DesktopUpdates.ts:1001`). Because `Option.isSome(current.active)` is still true, `DesktopBackendManager.ts:827-835` only flips `desiredRunning = true` and returns immediately. `recoverFailedInstall` then transitions state to installable error (`errorContext: "install"`) and clears `"install-recovery"` (`DesktopUpdates.ts:1013`), reopening install admission while Attempt 1's `instance.stop` is still in flight.
  3. If Attempt 2 is admitted in that window, commits quit holds, sets `quitting = true`, and begins stopping backends (`desiredRunning = false`), Attempt 1's `instance.stop` finishes and hits `if (!(yield* ownsInstall(attempt)))` (`DesktopUpdates.ts:1225`). It then unconditionally executes `instance.start` for every backend (`DesktopUpdates.ts:1226-1229`). Since `active` is now `None`, Attempt 1 spawns fresh backend child processes right as Attempt 2 calls `quitAndInstall()`, breaking the graceful-stop guarantee documented at `DesktopUpdates.ts:1210-1216` (backends get hard-killed by Squirrel's quit).
- **Risk context**: Narrow trigger window (requires an async `electronUpdater` error event during Attempt 1's `<= 5s` backend stop plus Attempt 2 admission before `closeRun` finishes). Does not bypass the screen-share quit fence, which is attempt-scoped.
- **Fix direction**: Before restarting backends at `DesktopUpdates.ts:1226`, verify no newer install or quit owns the updater (`Option.isNone(yield* activeUpdateAction)` and `!(yield* Ref.get(desktopState.quitting))`), or await in-flight backend stops before finishing `"install-recovery"`.

### [low] `apps/desktop/src/updates/DesktopUpdates.ts:1263-1265` (with `838-846`)
**Post-handoff `onInterrupt` runs `resetInstallAction` without checking attempt ownership**

- **Failure mode**: Pre-handoff cleanup (`giveUpAttempt`, `DesktopUpdates.ts:1134`) guards shared state with `if (attempt !== installAttempt) return;`, and post-handoff `releaseQuitHolds(attempt)` (`DesktopUpdates.ts:1264`) is likewise scoped to `attempt`. However, `resetInstallAction` (`DesktopUpdates.ts:838-846`) unconditionally clears `"install"`, resets `desktopState.quitting` to `false`, and deletes the restart marker and install-attempt file. If Attempt 1 loses ownership to recovery during `instance.stop`, Attempt 2 takes ownership, and Attempt 1's fiber is then interrupted before leaving the inner `Effect.gen`, Attempt 1 wipes Attempt 2's `"install"` reservation, `quitting` flag, and restart markers, causing Attempt 2's own `ownsInstall(2)` check (`DesktopUpdates.ts:1225`) to fail.
- **Reachability note**: Current production callers (`ipc/methods/updates.ts`, `DesktopRemoteUpdates.ts`, `DesktopApp.ts`, `runFollowUp.ts`) only interrupt their fibers during app/scope shutdown, not mid-session; this breaks the attempt-scoped contract explicitly exercised by `Effect.forkScoped` tests in `DesktopUpdates.quitGuard.test.ts`.
- **Fix direction**: Guard `resetInstallAction` at `DesktopUpdates.ts:1264` on `attempt === installAttempt` (or `ownsInstall(attempt)`), matching `giveUpAttempt` and `releaseQuitHolds(attempt)`.

## Verification Evidence

- `bash native/screen-control/test.sh`: **394 / 394 passed** (Swift gate tests in temporary directory).
- `apps/desktop` (`src/updates/DesktopUpdates.quitGuard.test.ts`, `src/screenShare/`): **29 test files, 360 / 360 passed**.
- `apps/server` (`src/screenShare/`, `src/fleet/windowVouch.test.ts`, `src/fleet/windowVouchHttp.test.ts`, `src/auth/personDevice.test.ts`): **7 test files, 102 / 102 passed**.
- `packages/shared` (`src/screenShareChannel.test.ts`): **1 test file, 32 / 32 passed**.
- `apps/web` (`src/components/screenShare/`): **12 test files, 175 / 175 passed**.
- Repository working tree confirmed clean at `9b7f483f448a7d3a5ba77c75fb524560b895eceb` (`git status --short` empty).

## Proof Limits

- Interactive macOS checks (live Touch ID prompt, Screen Recording / Accessibility TCC dialogs, real `CGEventTap` shortcut interception across spaces, and live Squirrel.Mac `quitAndInstall` execution) were not run in this read-only review.
- Running `pnpm --filter` initially triggered pnpm v11's automatic `node_modules` population inside this worktree and touched `pnpm-lock.yaml`; `pnpm-lock.yaml` was immediately restored via `git checkout -- pnpm-lock.yaml` and subsequent test runs invoked `vp` directly.
- `specweave review --record` was not run because this review assignment is strictly read-only (no file or ledger edits) and this worktree contains no `.specweave/` directory.

## Nits

None beyond the two recovery follow-ups above.
