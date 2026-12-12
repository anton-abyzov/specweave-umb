# Explain fleet grant renewal and delegation limits

## Problem

A refusal reported three hops on a route showing two. Settings promises onward access and says a return is impossible. Agents suggested renewing the wrong pair.

## Scope

In scope are delegation diagnostics, machine discovery guidance and the incoming grant tooltip. Existing authorization, expiry and wire formats stay intact.

## Acceptance Criteria

- [x] AC-01: A fresh two-hop launch passes. A third hop after a return reports the hidden count and the receiving limit. Discovery distinguishes a direct expired credential from a refused relay.
- [x] AC-02: Settings shows the incoming limit for direct and relayed work without promising onward access.

## Approach

Use the authenticated sender path and cumulative count already checked by the receiver. Show earlier hops separately and describe the direction of Allow.

## Decisions

### Asked
- none

### Defaulted
- Keep the per-sender ceiling and automatic renewal. A shorter visible route cannot prove a fresh launch.

### Open
- none

## Tasks

### T-01 Explain sender grants and cumulative hops
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/fleet/workGrantPolicy.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/workGrantPolicy.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/machines/tools.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/machineWorkGrants.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/MachineWorkGrants.test.tsx | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/fleet/workGrantPolicy.test.ts apps/web/src/components/settings/MachineWorkGrants.test.tsx
