# Jarvis click delivery

## Problem

Persi Jarvis refused six clicks in a modal. Only one refusal distinguished a changed element. A preliminary hit check stops after six nodes even though the final path check supports 64. A timer also erases local approval guidance within 250 ms. The incident does not establish a specific accessibility tree.

## Scope

Native click validation and the local approval card, with isolated fixtures. Keep physical approval, deadlines, takeover, secure input, window and target checks. Exclude account interactions, memory, unified entry and changes to policy.

## Acceptance Criteria

- [ ] AC-01: A deeply wrapped ordinary control passes both click paths only with the same observed target and safe ancestry. Changed, missing, nested actionable, secure and wrong-window targets and takeover still stop delivery. Stale diagnostics contain no labels.
- [ ] AC-02: Rejected approval guidance survives countdown ticks. Timeout and cancel return control without authorizing a step. The card identifies the required local action.

## Approach

Use bounded ancestry for clicks alone. Keep the final full-chain and identity checks. Exercise native synthetic paths and render the card offscreen.

## Decisions

Keep voice informational. Protected prompts remain manual.

## Tasks

### T-01 Validate nested hits and record refusal stages
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/native/live-control/LiveElements.swift, repositories/anton-abyzov/specwithcode/native/live-control/LiveInput.swift, repositories/anton-abyzov/specwithcode/native/live-control/tests/AgentTests.swift | Test: bash native/live-control/tests/check.sh agent

### T-02 Keep approval feedback visible
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/native/live-control/LiveCompanion.swift, repositories/anton-abyzov/specwithcode/native/live-control/tests/AgentTests.swift | Test: bash native/live-control/tests/check.sh agent
