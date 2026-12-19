# No-SSH file transfer guidance, one-click macOS System Settings links, and forgiving settings search

## Problem

An agent on `m1` (`ff6122ed-fe39-4c7f-b8c0-6a9403aaf518`) told the user to enable macOS Remote Login (SSH) in `System Settings > General > Sharing > Remote Login` to copy files between SpecWithCode machines instead of using SpecWithCode's built-in file transfer. When the user searched SpecWithCode Settings for "sharing word" or "remote login", Settings search returned "No settings found" because `settingsSearchModel.ts` only performs exact substring matching on every token with no synonyms, typo tolerance, or partial-token fallback, and Machines lacked file-transfer/sharing aliases. Furthermore, when a macOS System Settings step is genuinely needed, agents have no allowlisted clickable `x-apple.systempreferences:` link support in chat markdown.

## Scope

In:
- Strengthen shipped agent instructions (`StudioOrchestrationInstructions.ts`) and `studio_file_transfer` tool description to forbid asking users for SSH / Remote Login / Tailscale / AirDrop / `scp` / `rsync` between SpecWithCode machines and require exact allowlisted `x-apple.systempreferences:` links with accurate macOS System Settings paths when an OS step is genuinely needed.
- Extend the allowlisted `SystemSettingsPane` contract and macOS `MAC_PERMISSION_SETTINGS_URLS` with `"sharing"` (`x-apple.systempreferences:com.apple.Sharing-Settings.extension`), and render allowlisted `x-apple.systempreferences:` links in `ChatMarkdown.tsx` as safe one-click controls on local macOS desktop (and machine-aware non-clickable labels when viewed from another machine, web, or phone).
- Upgrade `settingsSearchModel.ts` with ranked exact → synonym → typo/fuzzy (length >= 4, edit distance <= 1) → partial-token fallback matching, add Machines file-transfer/sharing/remote-login/SSH aliases in `settingsSearch.ts`, and add a secondary macOS-desktop-only search result that opens `System Settings > General > Sharing` in one click.

Out:
- Bulk multi-hundred-GB LAN/resumable/external-volume `studio_file_transfer` protocol and owner approval cards (tracked as a separate follow-up increment; `m4` currently has no external drive mounted).
- `vskill` skills (verified no `vskill` skill covers fleet file transfer or macOS System Settings).

## Acceptance Criteria

- [ ] AC-01: Shipped orchestration instructions (`StudioOrchestrationInstructions.ts`) and `studio_file_transfer` tool description explicitly forbid asking users to enable SSH / Remote Login / Tailscale / AirDrop / `scp` / `rsync` for fleet file copies, direct agents to use `studio_file_transfer` or report its limit instead, and instruct agents to include allowlisted `x-apple.systempreferences:` links with exact macOS paths when a System Settings step is genuinely required.
- [ ] AC-02: `SystemSettingsPaneSchema` and `MAC_PERMISSION_SETTINGS_URLS` include `"sharing"` (`x-apple.systempreferences:com.apple.Sharing-Settings.extension`), and a shared exact allowlist helper maps only known `x-apple.systempreferences:` URLs to their pane ID and macOS path (rejecting arbitrary or query-injected URLs).
- [ ] AC-03: `ChatMarkdown.tsx` preserves only exact allowlisted `x-apple.systempreferences:` URLs and renders them as a clearly labeled one-click button calling `openSystemSettings(pane)` when viewing on the local macOS desktop, and as a non-clickable machine-aware label when viewing from another machine, web, or non-macOS platform.
- [ ] AC-04: `settingsSearchModel.ts` ranks exact matches above synonym matches above typo/fuzzy matches (edit distance 1 on tokens >= 4 chars) above partial-token fallback (dropping unmatched extra words like `"sharing word"` when at least one >= 4-char token matches strongly), while keeping zero-match nonsense queries empty.
- [ ] AC-05: Searching Settings (sidebar and command palette) for `"sharing"`, `"sharing word"`, `"remote login"`, `"ssh"`, or `"file transfer"` returns SpecWithCode's Machines / file transfer result first, and on macOS desktop also offers a secondary `"Open macOS Sharing (Remote Login)"` action that calls `openSystemSettings("sharing")` in one click.

## Approach

1. `packages/contracts/src/ipc.ts` & `packages/shared/src/systemSettingsLinks.ts` & `apps/desktop/src/permissions/MacPermission.ts`: add `"sharing"` to `SystemSettingsPaneSchema` and `MAC_PERMISSION_SETTINGS_URLS`, and export a strict exact-match allowlist helper (`parseAllowlistedSystemSettingsHref`, `SYSTEM_SETTINGS_PANE_LABELS`).
2. `apps/server/src/provider/StudioOrchestrationInstructions.ts` & `apps/server/src/mcp/toolkits/fileTransfer/tools.ts`: tighten the no-SSH file-transfer rule and add the macOS System Settings deep-link rule.
3. `apps/web/src/components/ChatMarkdown.tsx`: allow only exact allowlisted `x-apple.systempreferences:` URLs through `CHAT_MARKDOWN_SANITIZE_SCHEMA` + `markdownUrlTransform`, and render a safe `SystemSettingsLinkChip` in `MarkdownAnchor` (clickable only on local macOS desktop via `canOperateHost && isElectron && isMacPlatform`).
4. `apps/web/src/components/settings/settingsSearchModel.ts`, `settingsSearch.ts`, `SettingsSidebarNav.tsx`, `CommandPalette.tsx`: implement tiered exact → synonym → fuzzy → partial-token matching, enrich Machines search terms, and wire the secondary `systemSettingsPane: "sharing"` action item.
5. Add focused unit tests covering all new behaviors and edge cases.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01: Split instructions + deep links + settings search (1670) from bulk/external-volume fleet file transfer (follow-up) → recommended, low risk, ships immediately while `m4` has no external drive attached.
- D-02: Allowlist `x-apple.systempreferences:` by exact URL map only, never prefix matching → prevents social-engineering arbitrary System Settings panes from markdown.
- D-03: Rank Machines / file transfer above the macOS Sharing System Settings shortcut in Settings search → makes clear SpecWithCode moves files without Remote Login.
### Open
- none

## Tasks

### T-01 Add allowlisted macOS System Settings sharing pane and link parser
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/ipc.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/systemSettingsLinks.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/systemSettingsLinks.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/permissions/MacPermission.ts | Test: pnpm --dir repositories/anton-abyzov/specwithcode --filter @specweave-studio/shared test -- src/systemSettingsLinks.test.ts

### T-02 Update shipped orchestration instructions and file transfer tool description
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/provider/StudioOrchestrationInstructions.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/fileTransfer/tools.ts | Test: pnpm --dir repositories/anton-abyzov/specwithcode --filter @specweave-studio/server typecheck

### T-03 Render allowlisted macOS System Settings links safely in ChatMarkdown
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/ChatMarkdown.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/ChatMarkdown.test.tsx | Test: pnpm --dir repositories/anton-abyzov/specwithcode --filter @specweave-studio/web test -- src/components/ChatMarkdown.test.tsx

### T-04 Upgrade settings search matching and add Machines sharing aliases and macOS Sharing action
- AC: AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/settingsSearchModel.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/settingsSearchModel.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/settingsSearch.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/settingsSearch.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/SettingsSidebarNav.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/CommandPalette.tsx | Test: pnpm --dir repositories/anton-abyzov/specwithcode --filter @specweave-studio/web test -- src/components/settings/settingsSearchModel.test.ts src/components/settings/settingsSearch.test.ts
