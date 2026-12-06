# 1669 Redesign Google account settings and permission clarity

## Problem

In `Settings > Google account`, users cannot quickly tell what each Google permission actually allows or blocks. Four bare checkboxes (`Gmail`, `Calendar`, `Drive`, `Gmail drafts`) sit permanently right above four identically named toggles under `Percy`, making it look like duplicated switches and hiding the fact that the top checkboxes only pick Google OAuth scopes for the next sign-in while Percy and Project toggles control live agent access. The page also fails to explain the difference between read-only `Gmail` (`gmail.readonly`) and `Gmail drafts` (`gmail.compose`, restricted by SpecWithCode to reply drafts with person-only Send cards per decision 1550), what Percy shares across machines vs keeps local to this machine, and how per-account grants, per-project switches, and `Other machines` permissions stack.

## Scope

In:
- Redesign `Settings > Google account` (`GoogleAccountSettings.tsx` plus extracted capability/Percy subcomponents) and `PersonalDataAccessSection.tsx` in `repositories/anton-abyzov/specwithcode`.
- Replace bare labels with action-oriented capability names (`Read mail`, `Draft replies (you send)`, `Read calendar`, `Read Drive`), inline plain-language descriptions, exact Google OAuth scope names, and an accurate two-part security boundary ("Google does not grant" vs "SpecWithCode blocks", plus "Sign-in stays on this machine").
- Separate Google OAuth grant management from live agent toggles: when connected, show actual server-granted capabilities per account as status badges and move the OAuth scope checkboxes into an expandable "Change Google permissions" panel ("Takes effect after you confirm in Google"), with inline "Grant in Google" actions on ungranted Percy/Project switches.
- Make Percy's default access, Proactive briefing trigger, and local-vs-shared-Percy boundary explicit (reading `personalAssistantShared` and linking to `Settings > General#percy-shared`).
- Make the three-gate model (Google grant + Percy/Project switch + Other machines) and per-project effective-access summaries clear across single- and multi-account setups, keeping wire IDs (`gmail`, `calendar`, `drive`, `gmailDrafts`), owner-only RPCs, and decision 1550 intact.
- Add/update unit and component tests, plus before/after headless screenshots in `reports/`.
- Fold in all critical, high, and low-cost medium findings from the Google data security & performance audit (`review-gemini-4-neon-1.md`):
  - Store Google OAuth refresh tokens and client secrets in OS Keychain on macOS (migrating and removing plaintext `.bin` files when Keychain is available), and stop running/upgrading Proactive Briefing in unrestricted `full-access` mode.
  - Enforce `PersonalDataAccess` strictly: fail closed on `grant.legacy === true`, block non-own remote machines from Gmail draft/send tools, and gate `studio_google_status` (including `checkConnection: true`) by allowed peer sources.
  - Extend `memorySecretScan.ts` for URL query-string/magic-link tokens and memoize secret checks in `LinkedMemorySync.ts` alongside content hashing.
  - Fix backend `gmailDrafts` coupling (`gmailDrafts` requires `gmail`), stop silently auto-granting `gmailDrafts` on Percy at sign-in, and fix misleading callback/comment copy.
  - Gate duplicate 08:00 Proactive Briefings on non-runner linked Percy seats, purge declined/expired/disconnected `gmail-approval-v2-*.bin` snapshots, and add a short-TTL in-memory metadata cache for `gmailSearch`.

Out:
- Changing OAuth wire IDs (`gmail`, `calendar`, `drive`, `gmailDrafts`), owner-only RPC authorization scopes, or `CardAnswerGate` provenance rules (decisions 1316/1350/1550 stay unchanged).
- Redesigning other settings pages or adding new Google write scopes (such as Calendar or Drive write).

## Acceptance Criteria

- [ ] AC-01: Every Google capability displays an action-oriented name (`Read mail`, `Draft replies (you send)`, `Read calendar`, `Read Drive`), a plain-language explanation of what agents can do, its exact Google OAuth scope (`gmail.readonly`, `gmail.compose`, `calendar.readonly`, `drive.readonly`), and an explicit security boundary distinguishing what Google does not grant from what SpecWithCode blocks (including person-only reply Send cards) and confirming sign-ins stay on this machine.
- [ ] AC-02: When connected, the page no longer shows duplicated permanent checkboxes directly above Percy's live switches; each connected account shows its server-granted capabilities as status indicators and puts OAuth scope selection inside an expandable "Change Google permissions" panel noting that changes take effect only after confirming in Google.
- [ ] AC-03: Enabling `Draft replies (you send)` clearly reflects its dependency on `Read mail` in both UI and server validation (auto-including `Read mail` when turned on, disabling `Draft replies` when `Read mail` is turned off), excludes `gmailDrafts` from bulk enable-all and silent Percy auto-grant, and offers an inline "Grant in Google" action on ungranted Percy/Project rows.
- [ ] AC-04: The Percy section states Percy's default access (read-only granted permissions when connected; Draft replies opt-in), notes the daily Proactive briefing trigger (`Read mail` or `Read calendar`), shows whether `Use my Percy across machines` is currently On or Off on this machine with a link to `Settings > General#percy-shared`, and explains what stays local vs what syncs; `memorySecretScan` blocks URL query-string tokens and `LinkedMemorySync` memoizes secret scans by revision.
- [ ] AC-05: The `Project access` section states the default for regular projects ("New projects start with no Google access"), scopes controls per selected account in multi-account setups, clarifies which projects are counted in bulk active totals, and shows each project's effective access (including when blocked by an ungranted Google permission).
- [ ] AC-06: Cross-machine `PersonalDataAccess` fails closed on `grant.legacy === true`, forbids non-own remote machines from Gmail draft/send tools, gates `studio_google_status` (including `checkConnection: true`) by allowed peer sources, and `PersonalDataAccessSection` accurately explains the three-gate model, read-only remote access, and local-vs-shared Percy sync.
- [ ] AC-07: Google OAuth secrets prefer OS Keychain on macOS (removing plaintext files on save/migrate), Proactive Briefing avoids unrestricted `full-access` and deduplicates across linked Percy seats, `GmailSendApproval` cleans up declined/expired/disconnected snapshots, `gmailSearch` caches message metadata with a short TTL, and all web + server tests/checks pass with files under 1,500 lines.
- [ ] AC-08: Before and after headless screenshots of `Settings > Google account` are saved in `.specweave/increments/1669-google-access-permission-clarity/reports/` and all UI + security fixes are confirmed closed by an adversarial review before merge.

## Approach

1. Extract pure capability metadata, copy, dependency logic (`toggleServiceWithDependencies`), and effective-access summaries into `apps/web/src/components/settings/googleAccountCapabilities.ts` with unit tests in `googleAccountCapabilities.test.ts`.
2. Extract reusable UI components so `GoogleAccountSettings.tsx` stays well under 1,000 lines:
   - `apps/web/src/components/settings/GoogleAccountCapabilitiesOverview.tsx` (capability matrix, two-part security boundary, per-account granted capability pills, and expandable "Change Google permissions" scope editor).
   - `apps/web/src/components/settings/GooglePercyAccessSection.tsx` (Percy card with live switches, inline "Grant in Google" for ungranted capabilities, Proactive briefing note, and explicit local-vs-shared-Percy callout reading `personalAssistantShared`).
3. Update `apps/web/src/components/settings/GoogleAccountSettings.tsx` to compose the extracted components, add a machine-scope header ("On <machine>"), rename "Projects that may read it" to "Project access" with explicit defaults and per-project effective access summaries, and keep single- and multi-account flows clean.
4. Update `apps/web/src/components/settings/PersonalDataAccessSection.tsx` and `PersonalDataAccessSection.test.tsx` to align capability labels (`Read mail (Gmail)`, `Read calendar`, `Read Drive`), explain the three-gate model + default no access + person-only Send card, and verify SSR output.
5. Add component render tests in `apps/web/src/components/settings/GoogleAccountSettings.test.tsx` covering connected/disconnected states, expandable OAuth scope panel, `Draft replies` + `Read mail` dependency, Percy shared-on vs shared-off notice, and multi-account effective access.
6. Capture headless before/after screenshots into `.specweave/increments/1669-google-access-permission-clarity/reports/`, fold in any applicable findings from the parallel Google security/performance audit report, run checks via `specweave-studio checks`, get a fresh-thread Gemini 4 Neon adversarial review, and merge/release/verify.

## Decisions

### Asked
- none (clear user request; advisor consulted before implementation).
### Defaulted (change any before sw-do)
- D-01 Capability labels → `Read mail`, `Draft replies (you send)`, `Read calendar`, `Read Drive`; keep wire IDs `gmail`, `gmailDrafts`, `calendar`, `drive` unchanged for cross-machine compatibility (reversible).
- D-02 Security boundary wording → Split into "Google does not grant" (read-only scopes: no deleting mail, no editing/deleting Calendar or Drive) vs "SpecWithCode blocks" (no sending without a person clicking Send on a reply card, no deleting drafts) plus "Sign-in stays on this machine and is never synced" (reversible).
- D-03 OAuth checkboxes when connected → Replace permanent duplicate checkboxes with server-granted capability status badges plus an expandable "Change Google permissions" panel ("Takes effect after you confirm in Google") and inline "Grant in Google" buttons on ungranted Percy/Project rows (reversible).
- D-04 `Draft replies` dependency on `Read mail` → Turning `Draft replies (you send)` on automatically includes `Read mail`; turning `Read mail` off also turns `Draft replies (you send)` off because `gmailCreateDraft` requires both `gmail` and `gmailDrafts` (reversible).
- D-05 File structure → Extract `googleAccountCapabilities.ts`, `GoogleAccountCapabilitiesOverview.tsx`, and `GooglePercyAccessSection.tsx` so `GoogleAccountSettings.tsx` stays well under the 1,500-line limit (reversible).
### Open
- none

## Tasks

### T-01 Capture baseline screenshot and define capability metadata + pure helpers
- AC: AC-01, AC-03, AC-07, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/googleAccountCapabilities.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/googleAccountCapabilities.test.ts | Test: pnpm --dir repositories/anton-abyzov/specwithcode/apps/web test -- src/components/settings/googleAccountCapabilities.test.ts

### T-02 Build GoogleAccountCapabilitiesOverview and GooglePercyAccessSection components
- AC: AC-01, AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/GoogleAccountCapabilitiesOverview.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/GooglePercyAccessSection.tsx | Test: pnpm --dir repositories/anton-abyzov/specwithcode/apps/web test -- src/components/settings/GoogleAccountSettings.test.tsx

### T-03 Redesign GoogleAccountSettings and align PersonalDataAccessSection
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-06, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/GoogleAccountSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/PersonalDataAccessSection.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/PersonalDataAccessSection.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/GoogleAccountSettings.test.tsx | Test: pnpm --dir repositories/anton-abyzov/specwithcode/apps/web test -- src/components/settings/GoogleAccountSettings.test.tsx src/components/settings/PersonalDataAccessSection.test.tsx src/components/settings/googleAccountCapabilities.test.ts src/components/settings/googleAccountSettings.logic.test.ts

### T-04 Capture after screenshots, fold in audit findings, run checks and adversarial review
- AC: AC-07, AC-08 | Files: .specweave/increments/1669-google-access-permission-clarity/reports/ | Test: pnpm --dir repositories/anton-abyzov/specwithcode/apps/web typecheck

### T-05 Harden Google OAuth secret storage, Proactive Briefing mode, and duplicate briefing gating
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/integrations/google/googleKeychainStore.ts, repositories/anton-abyzov/specwithcode/apps/server/src/integrations/google/GoogleAccountService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/AideBriefingSetup.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskPersonalRunner.ts | Test: pnpm --dir repositories/anton-abyzov/specwithcode/apps/server test -- src/project/AideBriefingSetup.test.ts src/integrations/google/GoogleAccountService.test.ts

### T-06 Harden cross-machine PersonalDataAccess, studio_google_status, and gmailDrafts coupling
- AC: AC-03, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/personalData/personalDataGate.ts, repositories/anton-abyzov/specwithcode/apps/server/src/personalData/PersonalDataAccess.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/google/handlers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/integrations/google/googleAccountLogic.ts, repositories/anton-abyzov/specwithcode/apps/server/src/integrations/google/GoogleAccountService.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/GooglePercyAccessSection.tsx | Test: pnpm --dir repositories/anton-abyzov/specwithcode/apps/server test -- src/personalData/PersonalDataAccess.test.ts src/integrations/google/GoogleAccountService.test.ts

### T-07 Clean up Gmail approval snapshots, cache Gmail metadata, and harden LinkedMemorySync secret scan
- AC: AC-04, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/integrations/google/GmailSendApproval.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/google/sendApproval.ts, repositories/anton-abyzov/specwithcode/apps/server/src/integrations/google/GoogleAccountService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/memorySecretScan.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/LinkedMemorySync.ts | Test: pnpm --dir repositories/anton-abyzov/specwithcode/apps/server test -- src/integrations/google/GmailSendApproval.test.ts src/project/memorySecretScan.test.ts src/project/LinkedMemorySync.test.ts

