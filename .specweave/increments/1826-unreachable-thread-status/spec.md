# Fix stale unreachable thread status

## Problem

One remote window session can put 58 cached threads in the unavailable group. Traces show the socket opened but setup interrupted initial config near the 30 second two-route deadline. Successful attempts took 25 to 27 seconds.

## Scope

Bound the extra wait to open remote sockets awaiting config. Keep access checks, machine identity, reach grace, cache warnings and loopback handling.

## Acceptance Criteria

- [ ] AC-01: A delayed first snapshot on reconnect can complete past the original two-route deadline without losing the session or claiming readiness early.
- [ ] AC-02: A silent session still times out and releases resources. Preparation and unopened sockets retain their deadlines. Cached rows recover with the connection.

## Approach

Expose socket opening to the driver, report synchronization only after opening, and allow a single extra 30 seconds for relay synchronization. Verify with the supervisor test clock and existing reach and list tests.

## Decisions

Defaulted to one bounded extension. Fleet visibility alone never authorizes a connection.

## Tasks

### T-01 Handle delayed config and test recovery
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/packages/client-runtime/src/rpc/session.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/rpc/session.test.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/connection/driver.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/connection/supervisor.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/connection/supervisor.test.ts | Test: cd /Users/anton/.specwithcode/worktrees/specweave-umb/specweave-studio-6fce317b/repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run packages/client-runtime/src/connection/supervisor.test.ts
