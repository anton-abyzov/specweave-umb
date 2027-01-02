# Persi performance and log analysis for pull request sync

## Problem

On December 12, 2026, the new server process logged 238 GitHub not-found failures in 450 pull request sync groups over 15 sweeps. Retrying these reads once a minute also makes a mixed GitHub batch repeat healthy reads. A missing result can mean that the current account cannot see a repository.

## Scope

Reduce repeated background summary reads for unavailable pull requests. Preserve links, manual refresh, in-flight refresh requests, host pauses, stack handling and normal updates to other links. Leave interactive reads, credentials, the shared cache, watch notifications, persistence, release and desktop behavior unchanged.

## Acceptance Criteria

- [ ] AC-01: A link that repeatedly returns a structured not-found error incurs at most eight summary reads in 60 one-minute sweeps. An unrelated open link still refreshes in each sweep. Other provider errors and stack failures retain their retry behavior.
- [ ] AC-02: New refresh requests bypass the per-link delay while respecting host rate limits. A failed request does not bypass the delay forever. A refresh queued during a read survives that read. A recovered, removed or differently scoped link carries no stale delay.

## Approach

Use the existing one-minute sweep and its fifteen-minute slow interval. Delay retries after successive not-found summaries in memory, tracking the project, normalized pull request key and refresh generation. Keep rate limit handling separate. Compare summary call counts over an hour with a test clock and preserve the existing checks for host and stack recovery.

## Decisions

### Asked

- None.

### Defaulted

- Keep the first retry one minute away, then double the interval up to fifteen minutes. An explicit read can recover immediately. Never remove links based on provider visibility.

### Open

- None.

## Tasks

### T-01 Limit repeated not-found summary reads and verify recovery
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/PullRequestSyncReactor.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/PullRequestSyncReactor.test.ts, .specweave/increments/1824-pull-request-sync-retries/reports/performance.md | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/PullRequestSyncReactor.test.ts

### T-02 Consume a missing summary's refresh without losing a newer request
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/PullRequestSyncReactor.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/PullRequestSyncReactor.test.ts, .specweave/increments/1824-pull-request-sync-retries/reports/performance.md | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/PullRequestSyncReactor.test.ts
