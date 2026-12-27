# Persi cross-machine access

## Problem

An M5 assistant chat refused to start a worker on a paired machine. The launch handler rejects personal assistant callers before remote grant evaluation.

## Scope

Let an owner request a remote worker from a Persi conversation. Keep the conversation and its history local. The worker receives only its task and runs under the destination machine's grant.

## Acceptance Criteria

- [ ] AC-01 A permitted worker searches inside the destination grant and returns results to the originating conversation.
- [ ] AC-02 A refused launch names the destination and directs the owner to Settings > Machines.
- [ ] AC-03 File retrieval uses studio_file_transfer and preserves folder checks and secret approvals.
- [ ] AC-04 A narrow conversation cannot delegate broader file or shell access than authorized. A remote worker cannot relay its grant to a third machine.

## Approach

Trace the assistant caller restriction in the project launch handler and the conversation tool allowlist. Reuse destination authorization, worker attribution, result delivery and file transfer.

## Decisions

For a missing grant on m1, Persi on M5 says “I don’t have access to m1. On M5, open Settings > Machines and choose Allow on m1’s card to let agents start work there.” The step is on the sending machine, as in the app's other worker-access refusals: that is where the Allow button for the destination's card is.

The remote worker runs under the destination machine's grant for the sending machine, capped at approval-required, and stays on that machine: it cannot start, read, move or drive a browser on a further machine. A destination that allows only some projects refuses a worker outside them, so Persi passes the destination's project when it has one.

The remote worker does its task with the files and shell its thread has, under approval, and replies. Of the app's own tools it may read, start and steer its own work on that machine, and ask the user; every other tool that changes something is refused to it in one place (`McpToolAccess.ts`, `SINGLE_HOP_TOOLS`). That also takes away the destination's Chrome, preview, computer use, report saving, memory, plans, routines, worktree changes and secret requests for this worker, which is more than the relay rule alone needs: whatever such a tool wrote would act later without the limit.

## Tasks

### T-01 Enable approved launches and return scoped search results

- AC: AC-01, AC-02, AC-04 | Files: project toolkit launch handlers and tests | Test: permitted, denied, narrow and onward launches.

### T-02 Verify transfer and reporting

- AC: AC-03 | Files: file transfer and worker reporting tests | Test: authorized file, outside-folder file and secret approval.
