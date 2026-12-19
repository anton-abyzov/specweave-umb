# Make Tracks the default and recommended thread model mode for every project

## Problem

Tracks shipped on November 15, 2026 (app PR #423) but existing projects were left on "One model": the schema default for `threadModelMode` is `"model"` (`packages/contracts/src/settings.ts`), new-project seeding writes `"tracks"` only for non-personal, non-named-model, non-arriving projects (`ProjectService.ts` seedNewProjectSettings), and the handoff bundle drops `threadModelMode` when a project is added to another machine (`handoffBundle.ts` destinationModelPolicy). EasyChamp on m1 and m4 (created October 2026) therefore shows "One model". The owner approved a cross-machine migration to make Tracks the default and recommended mode everywhere.

Evidence: `.specweave/reports/threads/2026-12-05-easychamp-one-model-vs-tracks-6c7a75-5aa558.md` (file:line audit of m1, m4, M5).

## Scope

In:
1. Explicit `"model"` writes for personal-assistant and named-model new projects; handoff bundle carries the source's resolved `threadModelMode`.
2. One-time per-machine migration: unset-mode projects with no pinned worker model get explicit `"tracks"`; unset-mode projects with a pinned model get a one-time card "Move N projects to Tracks (Recommended)".
3. Flip the schema default to `"tracks"` guarded against `stripDefaultServerSettings` erasure and fleet version skew (explicit values written first).
4. UI: Tracks labeled "(Recommended)"; Reset clears the override instead of writing `"model"`; `usesTracks` in `ProjectWorkspaceSettings.tsx` reads scoped settings, not one machine; `QuotaAlertBanner.tsx` reads the project's resolved mode; offline linked machines get the change queued (1564 `pendingModelReplacements` pattern) or are named as skipped.

Out: changes to track contents/order, Ultracode behavior, favorites, `modelRoutes`, routines, the Review track, and any server-to-server settings sync.

## Acceptance Criteria

- [ ] AC-01: A new personal-assistant project and a new project created with an explicit worker model both get an explicit `projectSettingsOverrides[id].threadModelMode = "model"`; a plain new code project still gets explicit `"tracks"`.
- [ ] AC-02: Adding or copying a project to another machine carries the source project's resolved `threadModelMode` in the handoff bundle and writes it on the destination.
- [ ] AC-03: On upgrade, a one-time migration writes explicit `threadModelMode: "tracks"` for every project with no saved mode and no pinned worker model, exactly once per machine, and never touches projects with an explicit mode.
- [ ] AC-04: Projects with no saved mode but a pinned worker model are not silently migrated; a one-time card offers "Move N projects to Tracks (Recommended)" listing the projects and their pinned models; accepting writes explicit `"tracks"`, dismissing writes explicit `"model"`.
- [ ] AC-05: The schema default for `threadModelMode` is `"tracks"`, an explicitly chosen top-level `"model"` survives save/load despite `stripDefaultServerSettings`, and the migration (AC-03) runs before the default matters so no project changes meaning from the flip alone.
- [ ] AC-06: In Project settings > General, Tracks is labeled "Tracks (Recommended)" and Reset clears the project override instead of writing `"model"`.
- [ ] AC-07: `usesTracks` in ProjectWorkspaceSettings and the quota alert read the project's resolved scoped mode, not one machine's host config or top-level settings.
- [ ] AC-08: Editing New threads use with a linked machine offline queues the change for that machine (applied on reconnect, 1564 pattern) or the UI names the skipped machines inline.

## Approach

Order of changes in `repositories/anton-abyzov/specwithcode`:
1. `apps/server/src/project/ProjectService.ts` (seedNewProjectSettings): write explicit `"model"` for `kind === "personal"` or named-model projects, keep `"tracks"` for the rest.
2. `apps/server/src/fleet/handoffBundle.ts` (destinationModelPolicy): include the source's resolved `threadModelMode`; destination applies it in `MachineHandoff`/arrival path.
3. New one-time migration keyed in server settings (e.g. `migrations.threadModelModeExplicit`): iterate projects, write explicit values per AC-03; collect pinned-model projects for the AC-04 card (pending-request/card pattern already used for one-time confirmations).
4. `packages/contracts/src/settings.ts`: flip `withDecodingDefault` to `"tracks"`. Guard: `apps/server/src/serverSettings.ts` `stripDefaultServerSettings` must not strip an explicit top-level `"model"`; exempt `threadModelMode` from stripping (simplest skew-safe move: an explicit value always persists).
5. Web: `ThreadModelModeSetting.tsx` (label + Reset clears override), `ProjectWorkspaceSettings.tsx` (`usesTracks` from scoped settings), `QuotaAlertBanner.tsx` (resolved project mode), offline-machine handling in `scopedSettings.ts` write path (queue per 1564 `pendingModelReplacements` pattern or inline "skipped: <machine>" notice).

Risks: fleet version skew (older servers decode absent as `"model"`) is tolerated because the migration writes explicit values on each machine as it upgrades; the card only appears once per machine. Rejected: bare schema-default flip (erased defaults, silently moves Percy and pinned-model projects; see the audit report).

## Decisions

### Asked
- D-01: Owner chose "Plan the full migration": Tracks becomes default and recommended for every project, existing ones included; pinned-model projects get a one-time confirmation card (coordinator message, December 5, 2026).
### Defaulted (change any before sw-do)
- D-02: No `stripDefaultServerSettings` exemption needed: the migration writes each live project's mode as an explicit per-project override, which always persists (override entries are never stripped). The top-level `threadModelMode` stripping an explicit "tracks" to absent is harmless since absent now decodes "tracks"; `threadModelModeMigrated: true` differs from its default and persists.
- D-03: Offline linked machines: the scoped write cannot queue cheaply, so the setting saves on reachable machines and a toast names the offline ones ("Not saved on {machines} (offline). Set it again when it reconnects."), satisfying AC-08's inline fallback.
- D-04 (amended per advisor): the migration itself writes explicit `"model"` to every pinned project immediately; the card's accept rewrites those overrides to `"tracks"` via `projectSettingsOverrideChanges`, and dismiss only clears `threadModelModePrompt` — either way the question is asked once.
- D-05: Pinned-model detection: a project is pinned iff its settings override has `defaultModelSelection != null`, or its `projection_projects` row carries a model on a provider that `isModelSelectionProviderEnabled` accepts. Row models are deliberate pins because migration 044_ClearAutomaticProjectModelDefaults already cleared the auto-seeded ones. Personal projects (kind "personal") always get explicit "model" and never join the card.
### Open
- none

## Tasks

### T-01 Explicit mode on creation and handoff
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/handoffBundle.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/MachineHandoff.ts | Test: targeted vitest for seedNewProjectSettings and destinationModelPolicy covering personal, named-model, plain and arriving projects

### T-02 One-time migration and pinned-model card
- AC: AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/serverSettings.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectService.ts (or a new migration module under apps/server/src) | Test: vitest covering migration idempotence, pinned-model exclusion, card accept/dismiss writes

### T-03 Schema default flip with strip guard
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/settings.ts, repositories/anton-abyzov/specwithcode/apps/server/src/serverSettings.ts | Test: vitest round-trip: explicit "model" survives stripDefaultServerSettings + save/load; absent decodes "tracks"

### T-04 Web UI fixes and offline queueing
- AC: AC-06, AC-07, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ThreadModelModeSetting.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspaceSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/alerts/QuotaAlertBanner.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/scopedSettings.ts | Test: web vitest from apps/web for the changed components

### T-05 Verify on EasyChamp, release and close
- AC: AC-03, AC-05 | Files: .specweave/increments/1653-tracks-default-migration/reports/ | Test: after release, EasyChamp shows Tracks on m1 and m4 (settings.json or UI evidence); specweave verify 1653
