# Basic scans for pending vskill submissions

## Problem

The dashboard groups waiting and in-flight submissions. At current throughput even a free model cannot provide timely coverage.

## Scope

Read-only measurement, offline deterministic screening of supplied content, and Queue Monitor dead-letter readback. No deployment, production writes, model requests, new credentials, software installation or publication. Leave 0752 alone.

## Acceptance Criteria

- [ ] AC-01: A dated report reconciles counts, age, throughput, queue alerts and limits, with rollout, cost and rollback.
- [ ] AC-02: A bounded offline batch produces one basic-only result per input, reuses identical content and distinguishes missing or invalid content. It cannot publish or call models.
- [ ] AC-03: Queue Monitor can display the retained DLQ page, keeps cumulative count separate and distinguishes read failure from empty.

- [ ] AC-04: Opt-in public discovery records a matched commit, tree, file path, Git blob and SHA-256 on new submissions only. Missing provenance conveys no trust. Tests cover mismatch and default-off behavior.
- [ ] AC-05: Document current-only pilot coverage, isolation, costs, limitations and a reversible rollout separate from historical evidence.

## Approach

Reuse Tier 1 on exact SKILL.md bytes in an isolated offline batch. Keep output outside approval state. Hydrate the existing bounded admin index in small groups.

## Review

- Required: yes
- Depth: deep

## Tasks

### T-01 Measure backlog and plan production stages
- AC: AC-01 | Files: .specweave/increments/2108-pending-skill-basic-scans/reports/backlog.md | Test: test -s .specweave/increments/2108-pending-skill-basic-scans/reports/backlog.md

### T-02 Screen local batches
- AC: AC-02 | Files: repositories/anton-abyzov/vskill-platform/scripts/basic-screen.ts, repositories/anton-abyzov/vskill-platform/src/lib/scanner/basic-screen.ts, repositories/anton-abyzov/vskill-platform/src/lib/scanner/__tests__/basic-screen.test.ts | Test: npm --prefix repositories/anton-abyzov/vskill-platform test -- basic-screen

### T-03 Resolve dead-letter entries
- AC: AC-03 | Files: repositories/anton-abyzov/vskill-platform/src/app/api/v1/admin/queue/dlq/route.ts, repositories/anton-abyzov/vskill-platform/src/app/api/v1/admin/queue/dlq/__tests__/route.test.ts, repositories/anton-abyzov/vskill-platform/src/app/admin/queue/page.tsx, repositories/anton-abyzov/vskill-platform/src/app/admin/queue/__tests__/page.test.tsx | Test: npm --prefix repositories/anton-abyzov/vskill-platform test -- admin/queue/dlq

### T-04 Capture discovery provenance
- AC: AC-04 | Files: repositories/anton-abyzov/vskill-platform/crawl-worker/lib/discovery-receipt.js, repositories/anton-abyzov/vskill-platform/crawl-worker/sources/github-sharded.js, repositories/anton-abyzov/vskill-platform/crawl-worker/__tests__/discovery-receipt.test.js, repositories/anton-abyzov/vskill-platform/src/app/api/v1/submissions/bulk/route.ts, repositories/anton-abyzov/vskill-platform/src/app/api/v1/submissions/bulk/__tests__/route.test.ts, repositories/anton-abyzov/vskill-platform/src/lib/submission/upsert.ts, repositories/anton-abyzov/vskill-platform/src/lib/submission/__tests__/upsert.test.ts, repositories/anton-abyzov/vskill-platform/src/lib/submission/discovery-receipt.ts | Test: node --test repositories/anton-abyzov/vskill-platform/crawl-worker/__tests__/discovery-receipt.test.js

### T-05 Assess current public snapshots
- AC: AC-05 | Files: .specweave/increments/2108-pending-skill-basic-scans/reports/current-snapshots.md | Test: test -s .specweave/increments/2108-pending-skill-basic-scans/reports/current-snapshots.md
