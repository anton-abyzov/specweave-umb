# Recover remote thread lists without reporting stale data as live

## Problem

One window losing one machine can move many cached threads into the unavailable group. The relay handshake has a separate owner in PR #1605. Once a session returns, the list can report old data as live after 15 seconds of silence, even when the HTTP refresh failed and the socket has yet to send the list. This can reactivate stale attention counts.

## Scope

Keep cached rows visible during recovery, with accurate freshness for delayed replies and outages. Cover the list and its existing reconnect paths. Leave relay setup, machine reach grace, sign-in, permissions, identity checks and PR #1598 untouched.

## Acceptance Criteria

- [ ] AC-01: A failed HTTP refresh followed by a silent socket cannot promote a cached list. Metadata or a marker without the requested full snapshot cannot certify it either. A delayed full snapshot and confirmation restore the list.
- [ ] AC-02: A reconnect using the same server build keeps its cursor, stays incomplete on silence and recovers on confirmation. A real disconnect leaves data unavailable. A current full snapshot still handles a missing marker.
- [ ] AC-03: The thread pane groups inaccessible rows together, removes the grouping on recovery, and retains the incomplete indication until the list is current. A separate inventory cannot bypass reach or permission checks.

## Approach

Reproduce stale promotion with the client runtime test clock. Distinguish a current full snapshot from an older cursor and from an unrefreshed cache. Keep late replies eligible, ignore superseded session data and preserve the existing bounded fallback for a current full snapshot. Verify with shell, connection and project thread tests. Record the trace observations separately from the controlled reproduction.

## Decisions

### Asked
- None.

### Defaulted (change any before sw-do)
- Keep transport recovery with the existing owner. A cached or replaying list alone cannot satisfy the completion timeout.

### Open
- None.

## Review
- Reviewer: google
- Depth: standard
- Required: yes

## Tasks

### T-01 Keep the remote thread list incomplete until recovery is confirmed
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/shell.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/shell-resync.test.ts | Test: cd /Users/antonabyzov/.specwithcode/m4/worktrees/specweave-umb/specweave-studio-75cf4980/repositories/anton-abyzov/specwithcode && HOME=/Users/antonabyzov/.specwithcode/m4/scratch/2026-12-12-thread-reach-75cf4980/home PWDEBUG=0 PLAYWRIGHT_HTML_OPEN=never node node_modules/vite-plus/bin/vp test run packages/client-runtime/src/state/shell-resync.test.ts packages/client-runtime/src/state/shell-sync.test.ts packages/client-runtime/src/state/projectAttention.test.ts packages/client-runtime/src/connection/presentation.test.ts packages/client-runtime/src/connection/supervisor.test.ts packages/client-runtime/src/rpc/session.test.ts apps/web/src/studio/shellModel.test.ts apps/web/src/studio/useProjectAttention.test.ts
