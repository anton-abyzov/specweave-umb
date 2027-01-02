# Use Persi across the Chrome extension and Connect

## Problem

Chrome still shows an old name for Anton. Current sources also present Browser and Connect as separate product names.

## Scope

Chrome, app and phone copy, translations, help, packaging and listing sources. Preserve existing installs, service IDs, legacy recognition, settings and attribution. No store submission.

## Acceptance Criteria

- [x] AC-01: The packaged extension, action, popup, pairing and listing say Persi. Identify how old installations receive changes.
- [x] AC-02: App and Connect copy use Persi and existing pairing and account compatibility checks pass.

## Approach

Trace the release inputs, inspect ZIP contents, check translation collisions and exercise pairing and account UI tests.

## Decisions

Anton requested one name. Keep descriptive terms for Chrome and remote access.

## Tasks

### T-01 Rename and package Chrome
- AC: AC-01 | Files: apps/chrome-extension, scripts/studio-brand-audit.mjs | Test: cd /Users/anton/.specwithcode/worktrees/specweave-umb/specweave-studio-6f5b9399/repositories/anton-abyzov/specwithcode && node scripts/studio-brand-audit.mjs

### T-02 Align connected clients
- AC: AC-02 | Files: apps/web, apps/server, apps/android, apps/ios, apps/mobile, apps/marketing, packages, docs | Test: cd /Users/anton/.specwithcode/worktrees/specweave-umb/specweave-studio-6f5b9399/repositories/anton-abyzov/specwithcode && git diff --check HEAD~1 HEAD

### T-03 Correct iOS recovery assertions after review
- AC: AC-02 | Files: apps/ios/SWCKit/Tests/SWCSyncTests/OfflineRecoveryTests.swift, docs/operations/connect-launch.md | Test: cd /Users/anton/.specwithcode/worktrees/specweave-umb/specweave-studio-6f5b9399/repositories/anton-abyzov/specwithcode && swiftc -frontend -parse apps/ios/SWCKit/Tests/SWCSyncTests/OfflineRecoveryTests.swift
