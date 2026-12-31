# Verify the shipped Threads pane and recover M5 evidence

## Problem

The [1779 record](../1779-thread-status-followups/spec.md) cites a December 12, 2026 M5 audit and an isolated render. The original reports and images were unavailable for independent inspection on December 29. The isolated pane bypassed the packaged desktop, server, RPC and workspace. The released-app check has not been run here.

## Scope

Preserve the outstanding evidence for 1779 AC-07 and AC-08. Recover the historical materials where available and verify the shipped list on M5 separately. No product change or restoration of the old Working group is proposed. This plan grants no device, account, file or screen access.

## Acceptance Criteria

- [ ] AC-01: Reconcile the brand parent and retention child with the two original M5 audit records and the isolated pane image. Record whether the originals substantiate the 115-thread audit, zero open nodes and items for the two named threads, and the historical “Result not read” label. Compare the original composer screenshot with the context meter if it is available. Identify missing artifacts and leave any unsupported assertion explicitly unverified.
- [ ] AC-02 [live]: On M5, a headless capture of a released, packaged Persi build exercises the real server, RPC, workspace and Threads pane. Show a current waiting, stalled or unread result state and match it to the underlying thread state. Check the two original threads for stranded work when available. A representative thread can prove the current UI only, never the original threads' history.
- [ ] AC-03: An independent reviewer can trace the version, checks, images and each claim to its source. Record unavailable or unrun items separately. Do not substitute a source reconstruction, a unit test or an isolated render for packaged evidence.

## Approach

Start with the historical references in the [1779 ledger](../1779-thread-status-followups/ledger.jsonl). On M5 the recovery sources are:

- `/Users/anton/Projects/github/specweave-umb/.specweave/increments/1779-thread-status-followups/reports/2026-12-12-m5-thread-status-after-update-3d5fce-10362c.md`
- `/Users/anton/Projects/github/specweave-umb/.specweave/increments/1779-thread-status-followups/reports/m5-ac08-list.md`

Keep evidence in this increment's private reports folder. Record the source and digest of each recovered artifact. Keep original captures out of public Git. For the packaged check, use an authorized, available environment and existing tooling. Capture the released version, thread state, displayed group, counts and label together. Describe any difference from the historical wording. Do not start a session under the 1779 reassessment.

## Decisions

Use the shipped Working and Waiting groups introduced by [Persi #1843](https://github.com/anton-abyzov/persi/pull/1843). Treat the version 1.1.81 pane as historical evidence only. No screenshot of a newer version can prove an older run.

## Tasks

### T-01 Recover the two reports and historical captures
- AC: AC-01 | Files: [.specweave/increments/2120-m5-thread-status-evidence/reports/] | Test: test -s .specweave/increments/2120-m5-thread-status-evidence/reports/historical-audit.md

### T-02 Verify the packaged list and underlying state
- AC: AC-02 | Files: [.specweave/increments/2120-m5-thread-status-evidence/reports/] | Test: test -s .specweave/increments/2120-m5-thread-status-evidence/reports/packaged-threads.png

### T-03 Review the actual images and audit findings against the recorded build
- AC: AC-03 | Files: [.specweave/increments/2120-m5-thread-status-evidence/reports/] | Test: test -s .specweave/increments/2120-m5-thread-status-evidence/reports/independent-check.md

The file checks establish presence only. Review the contents against the criteria before completing any task.
