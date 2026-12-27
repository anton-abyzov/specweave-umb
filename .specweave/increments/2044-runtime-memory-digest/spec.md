# 2044 10x win hunt in the runtime

## Problem

The server handled 573 successful linked project memory exports in 118.14 minutes of copied traces. They took 11.47 seconds altogether. Peers ask for a digest to avoid copying unchanged memory. The server still reads all note bodies, decodes all history, visits every merge base and sorts the full digest. One project in the isolated database has 915 notes and 3,236,925 bytes.

## Scope

Measure linked memory reads, history decoding, revision selection, full exports and digest polls on isolated server data. Only keep changes that remove substantial work without weakening consistency. Leave provider probes, recovery sweeps, shell, startup, project creation, client persistence, desktop, renderer, tools and unrelated cleanup with their existing owners.

## Acceptance Criteria

- [x] AC-01: Repeated unchanged digest requests on a 900+ note project avoid reading note bodies and take at most one fifth of the baseline median under the same headless workload.
- [x] AC-02: The digest and truncation flag match a fresh export after writes, deletion, same-name recreation, local-only changes and history changes. Excluded notes stay excluded.
- [x] AC-03: Full export pages and merge bases remain available, including retries after a failed version save. Invalid cursors and unlinked projects are still refused.

## Approach

Rank copied service spans and measure the real export service in a private test home before editing. Expect 10–20× lower warm digest latency from reusing an unchanged summary. Expect a smaller full-page benefit from skipping repeated history decoding. Validate against exact file revisions, local exclusions and history content. Bound any cache, keep it process-local and retain no note bodies. Compare identical inputs, digest, page fingerprints and timing distributions. Record rejected candidates in the report.

## Decisions

### Defaulted

- D-01 Use fresh reads for the validation keys. A time-based cache could hide a change during a peer confirmation.
- D-02 Treat trace spans as observed wall time. Report the isolated service speedup separately from end-to-end sync.

## Review

- Reviewer: google (gemini-4-neon)
- Depth: standard
- Required: yes

## Tasks

### T-01 Avoid rebuilding unchanged linked memory digests

- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/LinkedMemorySync.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/LinkedMemoryHistory.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectWorkspaceService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/LinkedMemorySync.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/LinkedMemorySync.testkit.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/project/LinkedMemorySync.test.ts apps/server/src/project/linkedMemoryMerge.test.ts apps/server/src/project/LinkedMemoryPeers.test.ts
