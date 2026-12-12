# Send a folder between Persi machines

## Problem

Moving a tree requires individual calls. A lost connection leaves the caller unsure which files arrived.

## Scope

Send ordinary files recursively to an explicit destination through the existing granted fleet connection. Keep project setup, secret approval and the 4 GB per-file limit unchanged.

## Acceptance Criteria

- [ ] AC-01: A full-access thread can send a nested folder with multi-chunk files. Reject links, protected files and secrets. Never replace a different file.
- [ ] AC-02: Repeating a transfer verifies completed files by SHA-256 and sends missing files. Demonstrate interruption and integrity with synthetic data on two machines through Persi.

## Approach

Use a sorted inventory and existing chunk transport. Resume at verified file boundaries. Keep the single-file API compatible.

## Decisions

### Asked
- None.

### Defaulted (change any before sw-do)
- Resume a partial file from its beginning. Preserve completed files. Reject unsupported entries explicitly.

### Open
- none

## Tasks

### T-01 Send and resume a folder with per-file verification
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/fleet/fileTransfer/folder.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/fileTransfer/offers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/fileTransfer/handlers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/fileTransfer/tools.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/fileTransfer/handlers.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/mcp/toolkits/fileTransfer/handlers.test.ts apps/server/src/fleet/fileTransfer/files.test.ts

### T-02 Verify transfer recovery between two machines
- AC: AC-02 | Files: .specweave/increments/1758-fleet-bulk-file-transfer/reports/verification.md | Test: Verify the two-machine receipts and compare the original and returned file hashes.
