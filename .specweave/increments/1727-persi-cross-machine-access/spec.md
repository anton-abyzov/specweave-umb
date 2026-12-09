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

For a missing grant on m1, the proposed text is “I don’t have access to m1. On m1, open Settings > Machines and allow M5 to start work.”

## Tasks

### T-01 Enable approved launches and return scoped search results

- AC: AC-01, AC-02, AC-04 | Files: project toolkit launch handlers and tests | Test: permitted, denied, narrow and onward launches.

### T-02 Verify transfer and reporting

- AC: AC-03 | Files: file transfer and worker reporting tests | Test: authorized file, outside-folder file and secret approval.
