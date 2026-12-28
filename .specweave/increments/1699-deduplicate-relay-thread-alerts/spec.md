# 1699 Deduplicate relay thread alerts

## Problem
When a device has no Live Activity token the relay rings for the first waiting row on every publish across linked machines.

## Scope
Fix standalone APNs selection, repeated attention alerts and APNs replacement. Preserve Live Activity behavior and current completion preferences.

## Acceptance Criteria
- [ ] AC-01 Many unrelated publishes while a thread waits produce one ordinary alert. A later attention transition alerts again.
- [ ] AC-02 A short cooldown limits rapid repeat alerts for the same thread independently of other threads.
- [ ] AC-03 Ordinary thread alerts use a stable environment-scoped APNs collapse identifier within Apple's 64-byte limit.
- [ ] AC-04 Required CI, cross-family review and production relay deployment succeed.

## Approach
Use the published thread and its durable transition history for standalone alerts. Keep aggregate selection for Live Activities. Exercise delivery and transport through relay tests.

## Decisions
Keep Done enabled by default because changing which events owners subscribe to is a product decision.

## Tasks

### T-01 Gate standalone push on thread transitions and cooldown
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/infra/relay/src/agentActivity/AgentActivityPublisher.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/agentActivity/ApnsDeliveries.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/agentActivity/AgentActivityRows.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/agentActivity/DeliveryAttempts.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/agentActivity/AgentActivityPublisher.test.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/agentActivity/AgentActivityRows.test.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/agentActivity/threadAlertTransitions.test.ts | Test: targeted relay regression tests

### T-02 Collapse ordinary alerts per environment and thread
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/infra/relay/src/agentActivity/ApnsClient.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/agentActivity/ApnsClient.test.ts | Test: targeted APNs transport tests

### T-03 Review, merge and deploy
- AC: AC-04 | Files: .github/workflows | Test: green PR gate and Deploy Studio Connect relay
