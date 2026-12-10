# Harness map (task T-04, increment 1744)

**Result.** `apps/web/tests/`: 196 folders and 1,315 files before, 7 folders and 89 files after. `scripts/`: 502 files before, 403 after (92 verifier files removed, `scripts/studio-verify` down to the gate, first-run walk, shard coverage and a handful of kept live checks). Ledger rows: 191 web (`reports/ledger/harness/web.tsv`) and 92 script (`reports/ledger/harness/scripts.tsv`), category `proof-harness`.

**Merged:** specwithcode PR #1457, squash `63546add68bd15676855157525fd0b42a9bc65bd` (PR run green with 44 checks, full `checks.yml` dispatch green). One PR, not alphabetical ranges, because it merged green the same day. `project-workspace` stays until open PR #1354 (Persi agenda, edits that folder) merges; delete it in a follow-up.

## Decisions in short

- **keep-ci (run by a workflow):** web `first-run-walk`, `access-recommendation` (checks.yml "First-run fixtures"), `load-bench` (load-bench.yml, label or dispatch); `pr-gate.sh`, `jobs.sh`, `typecheck-gate.*`, shard coverage, `first-run-walk.mjs`, `studio-google/verify.mjs`, all of `studio-chaos/` (nightly, green since November 25), all of `desktop-e2e/` (desktop-windows-linux.yml nightly), the `scripts/studio-*/**/*.test.mjs` unit tests (260 tests, 256 pass, 4 skipped, run by the scripts package).
- **keep-release / keep-infra:** the 16 `studio-projects` files in the `verify-release.mjs` closure, all `studio-toolchain/`.
- **keep-documented (built and run headless once on December 9, 2026, passed):** web `sign-in-view`; `durable-drafts`, `html-file-sandbox`, `claude-account-switch`, `provider-install-detect`, `outside-agent-mcp`, `studio-mods/verify` and `verify-examples`, `studio-telegram/verify`. Each has a row in `docs/operations/checks.md`.
- **keep-manual:** `scripts/computer-use/` (live iPhone Mirroring, cited in `docs/user/computer-use.md`).
- **keep-paired (owned by the lane that owns the test):** `mcp-after-restart`, `design-systems-easychamp`, `notify-active`, `studio-folder-transfer/verify`, `opencode-runtime.py`.
- **defer:** `apps/web/tests/project-workspace` (64 files). Open PR #1354 edits it. `agent-messages` and `releases-view` keep only the data files that unit tests import.
- **delete after a failed headless run (broken, nobody noticed):** `theme-contrast` (stale selector), `thread-move` (button gone), `studio-workspaces/verify` (combobox never appears), `studio-limit-handoff/verify` (transport error), `studio-logical-projects` check, verify, link-existing, two-orchestrators and link-launch-agent (missing coverage dependency, stale locator, covered click, `needs_update`), `verify-handoff-mode/run` (wrapper over unit tests).
- **delete, never run by anything:** the other 189 web fixtures and the other verifiers listed in the ledger. `first-run-walk.test.mjs` lost its six deleted walkers from its list.


## Workflows (last 30 conclusions) and who would notice

| workflow | last 30 | noticed if it fails? | recommendation |
|---|---|---|---|
| `checks.yml` | 20 success, 5 cancelled, 2 failure | yes, required PR gate | keep |
| `chaos-nightly.yml` | scheduled runs green nightly since November 25; PR runs skipped | nightly only | keep |
| `desktop-windows-linux.yml` | nightly green, one failure on November 27 | nightly only | keep |
| `security.yml` | green daily | yes | keep |
| `scripts-macos`, `machine-tools-live`, `screen-control-macos` | mostly success | yes | keep |
| `android.yml` | 23 success, 2 failure | yes | keep |
| `ios-device-layout.yml` | 11 success, 17 cancelled, 1 failure | cancelled by newer pushes | keep |
| `load-bench.yml` | 30 of 30 skipped (opt-in by label) | no | keep, opt-in by design; dispatch run 48389681453 started |
| `platform-tests.yml` | every scheduled run fails except 2 for 30 days (Windows server and desktop jobs); PR runs skipped | no, nobody acts | **recommend: fix or retire the two Windows jobs; not deleted here, it still runs useful Linux jobs** |
| `ci.yml`, `windows-tests.yml`, `mobile-showcase-screenshots.yml` | one dispatch run each, all failed | no | **recommend delete in a follow-up** (stale, dispatch only); not deleted here because they carry release or Windows duties I could not rule out |
| `linux-update-proof.yml` | 9 success, 6 failure, dispatch only | no | recommend keep, wire into the nightly (see missing-coverage.md) |
| `probe-concurrency-queue.yml`, `quick-ask-chord-probe.yml` | labelled "temporary" | no | recommend delete once their owners confirm |
| `release-windows-linux.yml` | scheduled runs failing since December 6 | release owner | not touched (release workflow) |
| `thread-transfer-report.yml` | skipped | no | recommend review with the transfer owner |

No workflow was deleted: none runs only a harness removed here.

## Journeys with an automated check

| journey | on every PR or nightly? | what runs |
|---|---|---|
| first run | yes | PR: first-run-walk and access-recommendation fixtures (English and German); nightly: `desktop-e2e/installed-e2e.mjs` on Linux and Windows |
| pair a machine | partly | PR: `studio-fleet/run-tests.sh` (fleet job, Linux and macOS); no end-to-end pairing between two real servers (the logical-project two-server scripts were broken and are removed) |
| a thread with a replay-provider reply | yes, nightly | `desktop-e2e/nogit-chat-e2e.mjs` with `fake-acp-agent.mjs` against the installed desktop build |
| handoff | unit tests only | `vp test run src/handoff` in the server and web unit suites; no scenario |
| review | none | no automated scenario |
| update | partly | `studio-projects/verify-release.mjs` and the release flow on release; `linux-update-proof.yml` by dispatch only (6 of 15 failed) |

Three scenarios worth one deterministic headless run each (private home, replay provider): handoff of a thread between two servers, a review round with the replay reviewer, and an update from the previous build to the current one. None was added in this PR; they are written up in `missing-coverage.md`.

# Appendix: per-path table

## apps/web/tests folders

| path | last | files | KB | referenced by | verdict |
|---|---|---|---|---|---|
| `apps/web/tests/access-recommendation` | 2026-11-18 | 6 | 29 | workflow:checks.yml, checks-doc | keep-ci (checks.yml gate job "First-run fixtures" builds and runs it;) |
| `apps/web/tests/access-request` | 2026-11-04 | 5 | 20 | none | delete |
| `apps/web/tests/access-waiting` | 2026-11-04 | 5 | 10 | none | delete |
| `apps/web/tests/account-identity` | 2026-12-08 | 6 | 8 | none | delete |
| `apps/web/tests/account-menu` | 2026-11-12 | 5 | 5 | none | delete |
| `apps/web/tests/active-model` | 2026-11-12 | 7 | 22 | none | delete |
| `apps/web/tests/active-project-pickers` | 2026-10-25 | 7 | 12 | none | delete |
| `apps/web/tests/activity-diffs` | 2026-10-29 | 8 | 134 | checks-doc, doc:docs/studio/activity-diffs.md, other:scripts/studio-verify/activity-diffs-verify.sh | delete |
| `apps/web/tests/add-folder` | 2026-11-12 | 6 | 35 | checks-doc | delete |
| `apps/web/tests/add-provider-dialog` | 2026-12-04 | 11 | 12 | none | delete |
| `apps/web/tests/advisor` | 2026-11-19 | 6 | 41 | checks-doc | delete |
| `apps/web/tests/agent-messages` | 2026-11-20 | 9 | 36 | other:apps/web/src/components/studio/RelayedMessage.test.tsx, other:apps/web/src/studio/messagePresentation.test.ts, other:apps/web/src/studio/workerMessagePresentation.test.ts | delete |
| `apps/web/tests/approval-card` | 2026-10-18 | 5 | 14 | none | delete |
| `apps/web/tests/assistant-identity` | 2026-12-06 | 6 | 16 | none | delete |
| `apps/web/tests/away-mode` | 2026-11-19 | 6 | 12 | none | delete |
| `apps/web/tests/blocked-thread` | 2026-12-09 | 5 | 18 | none | delete |
| `apps/web/tests/browser-live` | 2026-10-23 | 8 | 8 | none | delete |
| `apps/web/tests/chat-density` | 2026-10-26 | 6 | 12 | none | delete |
| `apps/web/tests/chat-settings` | 2026-11-19 | 1 | 9 | none | delete |
| `apps/web/tests/chats-new-chat` | 2026-12-05 | 1 | 16 | none | delete |
| `apps/web/tests/claude-ship` | 2026-11-30 | 5 | 5 | checks-doc | delete |
| `apps/web/tests/codex-speed` | 2026-11-30 | 5 | 11 | none | delete |
| `apps/web/tests/compact-stack` | 2026-11-19 | 10 | 26 | checks-doc | delete |
| `apps/web/tests/composer-controls` | 2026-11-19 | 6 | 9 | none | delete |
| `apps/web/tests/composer-foot` | 2026-11-19 | 9 | 38 | none | delete |
| `apps/web/tests/composer-host-status` | 2026-11-19 | 10 | 28 | none | delete |
| `apps/web/tests/composer-model-intent` | 2026-11-20 | 3 | 2 | none | delete |
| `apps/web/tests/composer-stack` | 2026-11-01 | 5 | 16 | none | delete |
| `apps/web/tests/computer-use-permissions` | 2026-10-18 | 6 | 9 | none | delete |
| `apps/web/tests/connect-account-page` | 2026-11-12 | 5 | 9 | none | delete |
| `apps/web/tests/connect-admin-filters` | 2026-12-08 | 7 | 12 | none | delete |
| `apps/web/tests/connect-admin-usage` | 2026-11-12 | 5 | 8 | none | delete |
| `apps/web/tests/connect-sign-in-notice` | 2026-11-16 | 5 | 11 | checks-doc | delete |
| `apps/web/tests/connect-signed-out` | 2026-11-18 | 7 | 21 | checks-doc | delete |
| `apps/web/tests/connection-clarity` | 2026-11-03 | 6 | 11 | none | delete |
| `apps/web/tests/connections-library` | 2026-11-28 | 5 | 17 | doc:docs/connections-library.md, checks-doc | delete |
| `apps/web/tests/coordinator-call-readiness` | 2026-11-03 | 7 | 12 | none | delete |
| `apps/web/tests/coordinator-menu` | 2026-12-06 | 10 | 30 | none | delete |
| `apps/web/tests/coordinator-pick-back` | 2026-10-25 | 6 | 13 | none | delete |
| `apps/web/tests/coordinator-review` | 2026-11-01 | 5 | 34 | none | delete |
| `apps/web/tests/coordinator-source-links` | 2026-11-06 | 4 | 3 | none | delete |
| `apps/web/tests/core-recovery` | 2026-10-25 | 7 | 24 | none | delete |
| `apps/web/tests/cursor-usage-warning` | 2026-11-20 | 6 | 7 | checks-doc | delete |
| `apps/web/tests/decision-card-reply` | 2026-10-25 | 6 | 32 | none | delete |
| `apps/web/tests/deck-preview` | 2026-10-27 | 13 | 22 | none | delete |
| `apps/web/tests/default-model` | 2026-11-08 | 6 | 15 | none | delete |
| `apps/web/tests/design-canvas` | 2026-10-25 | 8 | 64 | none | delete |
| `apps/web/tests/design-create` | 2026-12-06 | 5 | 22 | none | delete |
| `apps/web/tests/design-systems` | 2026-10-26 | 8 | 41 | none | delete |
| `apps/web/tests/design-workspace` | 2026-10-26 | 13 | 139 | other:scripts/studio-verify/design-boards-slides.mjs | delete |
| `apps/web/tests/design-workspace-1046` | 2026-12-05 | 7 | 81 | none | delete |
| `apps/web/tests/device-approval` | 2026-12-08 | 6 | 45 | other:apps/web/src/components/devices/ConnectDeviceViews.tsx | delete |
| `apps/web/tests/dialog-chrome` | 2026-11-12 | 6 | 33 | none | delete |
| `apps/web/tests/dictation-shortcut` | 2026-11-13 | 6 | 15 | none | delete |
| `apps/web/tests/effectiveness-index` | 2026-11-24 | 5 | 13 | checks-doc | delete |
| `apps/web/tests/environment-repositories` | 2026-11-13 | 6 | 24 | none | delete |
| `apps/web/tests/fallback-composer` | 2026-11-12 | 10 | 70 | other:apps/web/tests/usage-limit-recovery/verify.mjs | delete |
| `apps/web/tests/fallback-options` | 2026-10-26 | 5 | 11 | none | delete |
| `apps/web/tests/featured-providers` | 2026-10-14 | 7 | 14 | none | delete |
| `apps/web/tests/file-links` | 2026-11-30 | 6 | 13 | none | delete |
| `apps/web/tests/first-feature` | 2026-11-18 | 6 | 28 | none | delete |
| `apps/web/tests/first-run` | 2026-11-12 | 6 | 26 | none | delete |
| `apps/web/tests/first-run-walk` | 2026-11-19 | 7 | 55 | workflow:checks.yml | keep-ci (checks.yml gate job "First-run fixtures" runs it on first-ru) |
| `apps/web/tests/floating-preview` | 2026-12-02 | 5 | 19 | none | delete |
| `apps/web/tests/folder-copy` | 2026-11-19 | 13 | 115 | none | delete |
| `apps/web/tests/ghost-suggestion` | 2026-11-03 | 5 | 13 | none | delete |
| `apps/web/tests/google-send-approval` | 2026-11-04 | 7 | 13 | none | delete |
| `apps/web/tests/guided-add` | 2026-11-28 | 7 | 16 | doc:apps/web/tests/integrations-layout/README.md | delete |
| `apps/web/tests/handoff-mode` | 2026-11-19 | 7 | 44 | none | delete |
| `apps/web/tests/harness-description` | 2026-10-23 | 4 | 4 | none | delete |
| `apps/web/tests/idle-cpu` | 2026-12-05 | 7 | 40 | none | delete |
| `apps/web/tests/incoming-worker-access` | 2026-11-20 | 7 | 34 | none | delete |
| `apps/web/tests/increment-traceability` | 2026-11-04 | 6 | 15 | none | delete |
| `apps/web/tests/inline-media` | 2026-11-11 | 9 | 23 | none | delete |
| `apps/web/tests/installed-follow` | 2026-11-14 | 4 | 47 | none | delete |
| `apps/web/tests/integrations-layout` | 2026-11-28 | 9 | 53 | checks-doc | delete |
| `apps/web/tests/integrations-tabs` | 2026-11-28 | 6 | 24 | doc:apps/web/tests/integrations-layout/README.md, checks-doc | delete |
| `apps/web/tests/join-code-popup` | 2026-11-20 | 8 | 15 | none | delete |
| `apps/web/tests/lifecycle-delivery` | 2026-11-03 | 5 | 8 | checks-doc | delete |
| `apps/web/tests/link-dialog` | 2026-11-18 | 6 | 16 | none | delete |
| `apps/web/tests/live-activity` | 2026-10-20 | 6 | 19 | checks-doc | delete |
| `apps/web/tests/load-bench` | 2026-10-25 | 2 | 35 | workflow:load-bench.yml, other:apps/server/integration/fixtures/loadBenchFixture.ts, doc:docs/internals/performance-regressions.md | keep-ci (load-bench.yml (dispatch or load-bench label) and `vp run be) |
| `apps/web/tests/machine-account-grid` | 2026-12-08 | 5 | 10 | none | delete |
| `apps/web/tests/machine-basics` | 2026-11-13 | 6 | 9 | none | delete |
| `apps/web/tests/machine-folders` | 2026-11-19 | 6 | 12 | none | delete |
| `apps/web/tests/machine-handoff` | 2026-11-19 | 5 | 17 | none | delete |
| `apps/web/tests/machine-nicknames` | 2026-11-07 | 9 | 7 | none | delete |
| `apps/web/tests/machines-page` | 2026-11-19 | 18 | 68 | none | delete |
| `apps/web/tests/mod-status` | 2026-11-03 | 5 | 8 | none | delete |
| `apps/web/tests/model-lanes` | 2026-10-23 | 5 | 20 | none | delete |
| `apps/web/tests/model-search` | 2026-10-30 | 5 | 12 | none | delete |
| `apps/web/tests/model-tracks` | 2026-11-23 | 5 | 17 | none | delete |
| `apps/web/tests/needs-you-filter` | 2026-12-01 | 5 | 12 | none | delete |
| `apps/web/tests/notifications` | 2026-10-25 | 6 | 8 | none | delete |
| `apps/web/tests/office-document` | 2026-11-24 | 5 | 14 | none | delete |
| `apps/web/tests/office-form` | 2026-11-28 | 5 | 17 | none | delete |
| `apps/web/tests/office-sheets` | 2026-11-24 | 7 | 43 | checks-doc | delete |
| `apps/web/tests/office-whiteboard` | 2026-12-01 | 7 | 39 | none | delete |
| `apps/web/tests/old-app-versions` | 2026-11-13 | 5 | 6 | none | delete |
| `apps/web/tests/one-percy` | 2026-12-06 | 7 | 38 | none | delete |
| `apps/web/tests/open-host-file` | 2026-12-09 | 1 | 41 | none | delete |
| `apps/web/tests/output-formatting` | 2026-10-13 | 5 | 7 | none | delete |
| `apps/web/tests/output-highlighting` | 2026-10-25 | 5 | 10 | none | delete |
| `apps/web/tests/outside-agent` | 2026-10-29 | 9 | 16 | none | delete |
| `apps/web/tests/outside-document` | 2026-11-13 | 4 | 4 | none | delete |
| `apps/web/tests/overview-1249` | 2026-12-06 | 6 | 27 | none | delete |
| `apps/web/tests/paths-everywhere` | 2026-12-04 | 10 | 14 | none | delete |
| `apps/web/tests/phone-setup` | 2026-11-12 | 6 | 12 | none | delete |
| `apps/web/tests/picker-calm` | 2026-11-20 | 9 | 69 | none | delete |
| `apps/web/tests/picker-open-model` | 2026-11-28 | 6 | 18 | none | delete |
| `apps/web/tests/picker-usage` | 2026-11-19 | 8 | 71 | checks-doc | delete |
| `apps/web/tests/pinned-page` | 2026-12-04 | 6 | 18 | doc:docs/studio/installed-pages.md | delete |
| `apps/web/tests/plan-progress` | 2026-11-06 | 4 | 16 | doc:docs/studio/plan-progress.md, other:scripts/studio-verify/plan-progress.mjs | delete |
| `apps/web/tests/popup-presentation` | 2026-11-04 | 5 | 8 | none | delete |
| `apps/web/tests/popup-standard` | 2026-11-19 | 7 | 66 | doc:docs/studio/design-guidelines.md | delete |
| `apps/web/tests/project-artifacts` | 2026-12-04 | 7 | 43 | checks-doc | delete |
| `apps/web/tests/project-board` | 2026-12-06 | 8 | 110 | none | delete |
| `apps/web/tests/project-folder-choice` | 2026-12-06 | 7 | 46 | none | delete |
| `apps/web/tests/project-models` | 2026-12-09 | 6 | 24 | checks-doc | delete |
| `apps/web/tests/project-settings-shortcut` | 2026-11-14 | 1 | 13 | other:apps/server/integration/projectSettingsShortcutSeed.ts | delete |
| `apps/web/tests/project-sync` | 2026-11-19 | 5 | 75 | none | delete |
| `apps/web/tests/project-workspace` | 2026-12-06 | 64 | 466 | other:.gitignore, other:apps/web/src/components/ChatMarkdown.outside.test.tsx, other:apps/web/src/components/chat/ArtifactViewer.tsx | defer (open PR #1354 edits this folder; delete after it merges or c) |
| `apps/web/tests/provider-auto-enable` | 2026-10-21 | 6 | 6 | none | delete |
| `apps/web/tests/provider-device-auth` | 2026-11-20 | 8 | 30 | none | delete |
| `apps/web/tests/provider-errors` | 2026-11-11 | 4 | 15 | none | delete |
| `apps/web/tests/provider-install-step` | 2026-12-04 | 7 | 29 | checks-doc | delete |
| `apps/web/tests/provider-probe-repair` | 2026-11-19 | 7 | 10 | none | delete |
| `apps/web/tests/provider-updates` | 2026-10-23 | 5 | 4 | checks-doc | delete |
| `apps/web/tests/provider-updates-dialog` | 2026-10-30 | 10 | 9 | none | delete |
| `apps/web/tests/provider-usability` | 2026-10-14 | 5 | 9 | checks-doc, other:scripts/studio-verify/muse-picker.mjs, other:scripts/studio-verify/provider-usability.mjs | delete |
| `apps/web/tests/provision-machine` | 2026-11-08 | 6 | 9 | none | delete |
| `apps/web/tests/question-cards` | 2026-11-19 | 5 | 15 | checks-doc | delete |
| `apps/web/tests/question-reply` | 2026-10-25 | 8 | 42 | none | delete |
| `apps/web/tests/question-step` | 2026-10-22 | 5 | 11 | none | delete |
| `apps/web/tests/releases-view` | 2026-11-12 | 8 | 57 | other:apps/web/src/components/releases/ReleasesView.test.tsx | delete |
| `apps/web/tests/remote-worker-row` | 2026-11-18 | 5 | 8 | none | delete |
| `apps/web/tests/replace-model` | 2026-11-29 | 13 | 14 | none | delete |
| `apps/web/tests/reply-chip` | 2026-12-06 | 6 | 12 | none | delete |
| `apps/web/tests/report-experience` | 2026-12-04 | 14 | 68 | checks-doc | delete |
| `apps/web/tests/report-links` | 2026-10-26 | 9 | 14 | none | delete |
| `apps/web/tests/report-readability` | 2026-11-27 | 9 | 36 | none | delete |
| `apps/web/tests/reset-banner` | 2026-11-30 | 5 | 5 | none | delete |
| `apps/web/tests/restart-work-list` | 2026-11-13 | 6 | 12 | none | delete |
| `apps/web/tests/reviewer-order` | 2026-11-20 | 13 | 16 | none | delete |
| `apps/web/tests/roomier-volume` | 2026-11-13 | 5 | 5 | none | delete |
| `apps/web/tests/routine-list` | 2026-10-30 | 5 | 18 | none | delete |
| `apps/web/tests/run-on-machines` | 2026-11-13 | 7 | 27 | none | delete |
| `apps/web/tests/runs-on-chip` | 2026-12-06 | 5 | 14 | none | delete |
| `apps/web/tests/screen-share` | 2026-12-01 | 5 | 79 | other:apps/web/src/components/screenShare/ScreenViewer.tsx, checks-doc | delete |
| `apps/web/tests/settings-design` | 2026-11-04 | 6 | 11 | other:scripts/studio-verify/settings-design.mjs | delete |
| `apps/web/tests/settings-presentation` | 2026-10-25 | 5 | 18 | none | delete |
| `apps/web/tests/settings-scope` | 2026-10-16 | 5 | 6 | none | delete |
| `apps/web/tests/setup-checks` | 2026-11-12 | 1 | 3 | none | delete |
| `apps/web/tests/shared-setup` | 2026-12-09 | 10 | 18 | none | delete |
| `apps/web/tests/shell-code-run` | 2026-11-21 | 6 | 13 | checks-doc | delete |
| `apps/web/tests/sidebar-stable-order` | 2026-12-05 | 17 | 109 | checks-doc | delete |
| `apps/web/tests/sign-in-view` | 2026-11-25 | 5 | 11 | checks-doc | keep-documented (headless pass 18 s) |
| `apps/web/tests/skill-authoring` | 2026-11-06 | 5 | 7 | none | delete |
| `apps/web/tests/skill-commands` | 2026-10-27 | 5 | 16 | none | delete |
| `apps/web/tests/skill-install-scope` | 2026-12-06 | 6 | 12 | checks-doc | delete |
| `apps/web/tests/skill-management` | 2026-11-07 | 8 | 23 | none | delete |
| `apps/web/tests/skill-repos` | 2026-11-18 | 7 | 12 | none | delete |
| `apps/web/tests/skill-rollout` | 2026-11-18 | 7 | 17 | none | delete |
| `apps/web/tests/skills-and-logos` | 2026-11-28 | 6 | 8 | doc:docs/studio/provider-logos.md | delete |
| `apps/web/tests/skills-clarity` | 2026-12-04 | 7 | 21 | none | delete |
| `apps/web/tests/skills-counts` | 2026-11-03 | 5 | 3 | none | delete |
| `apps/web/tests/skills-machines` | 2026-11-20 | 7 | 17 | none | delete |
| `apps/web/tests/status-page` | 2026-10-31 | 4 | 11 | checks-doc, other:scripts/studio-verify/status-page.mjs | delete |
| `apps/web/tests/subagent-handoff-continuity` | 2026-10-25 | 6 | 23 | none | delete |
| `apps/web/tests/subscription-resets` | 2026-12-06 | 6 | 37 | none | delete |
| `apps/web/tests/team-rules` | 2026-11-18 | 7 | 24 | none | delete |
| `apps/web/tests/thread-header-chip` | 2026-11-07 | 9 | 32 | none | delete |
| `apps/web/tests/thread-machine` | 2026-11-13 | 6 | 18 | none | delete |
| `apps/web/tests/thread-resize` | 2026-11-08 | 6 | 17 | none | delete |
| `apps/web/tests/thread-row-meta` | 2026-11-16 | 10 | 67 | doc:docs/studio/plan-progress.md | delete |
| `apps/web/tests/timeline-detail` | 2026-12-06 | 8 | 35 | none | delete |
| `apps/web/tests/ultracode-toggle` | 2026-10-28 | 7 | 17 | none | delete |
| `apps/web/tests/umbrella-worktrees` | 2026-11-12 | 2 | 17 | none | delete |
| `apps/web/tests/unified-permissions` | 2026-10-14 | 2 | 4 | checks-doc | delete |
| `apps/web/tests/update-surface` | 2026-10-30 | 5 | 51 | none | delete |
| `apps/web/tests/usage-by-machine` | 2026-10-26 | 5 | 21 | none | delete |
| `apps/web/tests/usage-dashboard` | 2026-12-04 | 8 | 24 | none | delete |
| `apps/web/tests/usage-identity` | 2026-12-04 | 6 | 15 | none | delete |
| `apps/web/tests/usage-limit-recovery` | 2026-10-26 | 6 | 25 | none | delete |
| `apps/web/tests/usage-limits` | 2026-10-29 | 7 | 13 | none | delete |
| `apps/web/tests/usage-machine-share` | 2026-11-20 | 5 | 24 | checks-doc | delete |
| `apps/web/tests/usage-remaining` | 2026-12-04 | 6 | 10 | none | delete |
| `apps/web/tests/usage-ring` | 2026-11-06 | 5 | 9 | none | delete |
| `apps/web/tests/viewer-links` | 2026-10-26 | 7 | 19 | none | delete |
| `apps/web/tests/viewer-video` | 2026-12-04 | 8 | 27 | other:apps/web/src/viewerStageVideo.guard.test.ts | delete |
| `apps/web/tests/voice-finder-search` | 2026-12-07 | 7 | 30 | none | delete |
| `apps/web/tests/voice-vocabulary` | 2026-11-12 | 6 | 10 | none | delete |
| `apps/web/tests/what-you-can-do` | 2026-11-02 | 6 | 4 | none | delete |
| `apps/web/tests/workflow-settings` | 2026-10-12 | 2 | 13 | none | delete |
| `apps/web/tests/workspace-handoff` | 2026-10-28 | 5 | 6 | none | delete |
| `apps/web/tests/workspace-lifecycle` | 2026-10-28 | 6 | 10 | none | delete |

## script folders and files

| path | last | files | KB | referenced by | verdict |
|---|---|---|---|---|---|
| `scripts/computer-use/iphone-mirroring-check.mjs` | 2026-11-19 | 1 | 61 | doc:CHANGELOG.md, doc:docs/user/computer-use.md | keep-manual (live iPhone Mirroring check cited in docs/user/computer-use.) |
| `scripts/computer-use/iphone-mirroring-check.test.mjs` | 2026-11-19 | 1 | 60 | none | keep-manual (live iPhone Mirroring check cited in docs/user/computer-use.) |
| `scripts/computer-use/iphone-mirroring-icons.mjs` | 2026-11-19 | 1 | 4 | none | keep-manual (live iPhone Mirroring check cited in docs/user/computer-use.) |
| `scripts/computer-use/iphone-mirroring-judge.mjs` | 2026-11-19 | 1 | 14 | none | keep-manual (live iPhone Mirroring check cited in docs/user/computer-use.) |
| `scripts/computer-use/iphone-mirroring-live.mjs` | 2026-11-19 | 1 | 14 | none | keep-manual (live iPhone Mirroring check cited in docs/user/computer-use.) |
| `scripts/computer-use/iphone-mirroring-live.test.mjs` | 2026-11-19 | 1 | 3 | none | keep-manual (live iPhone Mirroring check cited in docs/user/computer-use.) |
| `scripts/computer-use/iphone-mirroring-open.test.mjs` | 2026-11-19 | 1 | 10 | none | keep-manual (live iPhone Mirroring check cited in docs/user/computer-use.) |
| `scripts/computer-use/iphone-mirroring-simulated.mjs` | 2026-11-19 | 1 | 10 | none | keep-manual (live iPhone Mirroring check cited in docs/user/computer-use.) |
| `scripts/computer-use/iphone-mirroring-tabs.test.mjs` | 2026-11-19 | 1 | 4 | none | keep-manual (live iPhone Mirroring check cited in docs/user/computer-use.) |
| `scripts/desktop-e2e/command-line-tool.mjs` | 2026-11-14 | 1 | 8 | workflow:desktop-windows-linux.yml | keep-ci (desktop-windows-linux.yml runs it nightly and on desktop PRs) |
| `scripts/desktop-e2e/fake-acp-agent.mjs` | 2026-10-24 | 1 | 3 | other:apps/desktop/tests/quick-entry/check.mjs | keep-ci (desktop-windows-linux.yml runs it nightly and on desktop PRs) |
| `scripts/desktop-e2e/installed-e2e.mjs` | 2026-11-18 | 1 | 31 | workflow:desktop-windows-linux.yml, other:apps/desktop/tests/quick-entry/check.mjs, other:scripts/release/verify-built-app.mjs | keep-ci (desktop-windows-linux.yml runs it nightly and on desktop PRs) |
| `scripts/desktop-e2e/nogit-chat-e2e.mjs` | 2026-11-18 | 1 | 21 | workflow:desktop-windows-linux.yml, other:scripts/studio-verify/first-run-walk.test.mjs | keep-ci (desktop-windows-linux.yml runs it nightly and on desktop PRs) |
| `scripts/desktop-e2e/service-e2e.mjs` | 2026-10-24 | 1 | 28 | workflow:desktop-windows-linux.yml | keep-ci (desktop-windows-linux.yml runs it nightly and on desktop PRs) |
| `scripts/harness-support/opencode-runtime.py` | 2026-10-23 | 1 | 6 | other:apps/server/src/orchestration-v2/Adapters/OpenCodeAdapterV2.live.test.ts, checks-doc, doc:docs/providers/harnesses.md | keep-paired (documented in checks.md and used by OpenCodeAdapterV2.live.t) |
| `scripts/perf/trace-rates.py` | 2026-12-02 | 1 | 7 | none | delete |
| `scripts/studio-bench/load-bench-compare.mjs` | 2026-10-25 | 1 | 7 | workflow:load-bench.yml, checks-doc, pkg:package.json | keep-ci (run by a workflow (checks.yml, platform-tests.yml or load-be) |
| `scripts/studio-chaos/README.md` | 2026-11-24 | 1 | 4 | none | keep-ci (chaos-nightly.yml runs the chaos rigs nightly; green every n) |
| `scripts/studio-chaos/chaos-agent.mjs` | 2026-11-24 | 1 | 10 | other:scripts/studio-chaos/lib/scratch-server.mjs | keep-ci (chaos-nightly.yml runs the chaos rigs nightly; green every n) |
| `scripts/studio-chaos/check.mjs` | 2026-11-24 | 1 | 19 | workflow:chaos-nightly.yml | keep-ci (chaos-nightly.yml runs the chaos rigs nightly; green every n) |
| `scripts/studio-chaos/check.test.mjs` | 2026-11-24 | 1 | 20 | workflow:chaos-nightly.yml | keep-ci (chaos-nightly.yml runs the chaos rigs nightly; green every n) |
| `scripts/studio-chaos/fallback-storm.mjs` | 2026-11-24 | 1 | 11 | workflow:chaos-nightly.yml, doc:scripts/studio-chaos/README.md | keep-ci (chaos-nightly.yml runs the chaos rigs nightly; green every n) |
| `scripts/studio-chaos/lib/group-supervisor.mjs` | 2026-11-24 | 1 | 1 | other:scripts/studio-chaos/lib/scratch-server.mjs | keep-ci (chaos-nightly.yml runs the chaos rigs nightly; green every n) |
| `scripts/studio-chaos/lib/scratch-server.mjs` | 2026-11-24 | 1 | 13 | other:scripts/studio-chaos/fallback-storm.mjs | keep-ci (chaos-nightly.yml runs the chaos rigs nightly; green every n) |
| `scripts/studio-copilot/probe.mjs` | 2026-10-12 | 1 | 3 | none | delete |
| `scripts/studio-folder-transfer/fingerprint.mjs` | 2026-10-20 | 1 | 8 | doc:scripts/studio-folder-transfer/m3-live-check.md | delete |
| `scripts/studio-folder-transfer/m3-live-check.md` | 2026-10-20 | 1 | 5 | none | delete |
| `scripts/studio-folder-transfer/ministorm-verify.mjs` | 2026-10-22 | 1 | 13 | none | delete |
| `scripts/studio-folder-transfer/remote-fixture.mjs` | 2026-10-22 | 1 | 4 | other:scripts/studio-folder-transfer/ministorm-verify.mjs | delete |
| `scripts/studio-folder-transfer/verify.mjs` | 2026-10-20 | 1 | 2 | other:apps/server/src/fleet/folderTransfer/twoServer.verify.test.ts | keep-paired (only runner of apps/server/src/fleet/folderTransfer/twoServe) |
| `scripts/studio-google/verify.mjs` | 2026-12-06 | 1 | 34 | workflow:checks.yml, doc:docs/studio/google-account.md, doc:docs/studio/releasing.md | keep-ci (run by a workflow (checks.yml, platform-tests.yml or load-be) |
| `scripts/studio-limit-handoff/verify.mjs` | 2026-10-24 | 1 | 62 | none | delete |
| `scripts/studio-logical-projects/check.mjs` | 2026-10-20 | 1 | 4 | checks-doc, doc:docs/studio/logical-projects.md | delete |
| `scripts/studio-logical-projects/link-existing.mjs` | 2026-11-15 | 1 | 26 | checks-doc | delete |
| `scripts/studio-logical-projects/link-launch-agent.mjs` | 2026-11-02 | 1 | 11 | other:scripts/studio-limit-handoff/verify.mjs, other:scripts/studio-logical-projects/two-orchestrators.mjs, other:scripts/studio-logical-projects/verify.mjs | delete |
| `scripts/studio-logical-projects/notify-active.mjs` | 2026-11-12 | 1 | 6 | other:apps/web/src/notifyActive.proof.test.ts, doc:docs/studio/logical-projects.md | keep-paired (only runner of apps/web/src/notifyActive.proof.test.ts; deci) |
| `scripts/studio-logical-projects/two-orchestrators.mjs` | 2026-11-13 | 1 | 43 | doc:docs/studio/logical-projects.md | delete |
| `scripts/studio-logical-projects/verify.mjs` | 2026-11-08 | 1 | 65 | checks-doc, doc:docs/studio/logical-projects.md | delete |
| `scripts/studio-mods/example-cases.mjs` | 2026-12-05 | 1 | 13 | none | keep-documented (kept, see report) |
| `scripts/studio-mods/example-fixtures.mjs` | 2026-12-05 | 1 | 14 | none | keep-documented (kept, see report) |
| `scripts/studio-mods/harness.mjs` | 2026-12-05 | 1 | 8 | none | keep-documented (kept, see report) |
| `scripts/studio-mods/verify-examples.mjs` | 2026-12-05 | 1 | 16 | doc:docs/studio/mods.md | keep-documented (headless pass) |
| `scripts/studio-mods/verify.mjs` | 2026-12-05 | 1 | 12 | doc:docs/studio/mods.md, other:scripts/studio-mods/verify-examples.mjs | keep-documented (headless pass) |
| `scripts/studio-projects/acceptance.mjs` | 2026-11-18 | 1 | 44 | other:scripts/studio-projects/verify-release.mjs, other:scripts/studio-verify/first-run-walk.test.mjs | keep-release (release tooling (release.sh, release_train.py, brand audit, ) |
| `scripts/studio-projects/coordinator-quality.mjs` | 2026-11-18 | 1 | 43 | other:scripts/studio-verify/first-run-walk.test.mjs | delete |
| `scripts/studio-projects/coordinator-quality.test.mjs` | 2026-10-14 | 1 | 19 | none | delete |
| `scripts/studio-projects/environment-acceptance.mjs` | 2026-10-12 | 1 | 7 | none | keep-release (release tooling (release.sh, release_train.py, brand audit, ) |
| `scripts/studio-projects/first-feature.mjs` | 2026-11-18 | 1 | 19 | none | delete |
| `scripts/studio-projects/first-feature.test.mjs` | 2026-11-18 | 1 | 3 | none | delete |
| `scripts/studio-projects/mac-signature.mjs` | 2026-10-20 | 1 | 8 | other:scripts/release/release.sh, other:scripts/studio-projects/verify-release.mjs | keep-release (release tooling (release.sh, release_train.py, brand audit, ) |
| `scripts/studio-projects/mac-signature.test.mjs` | 2026-10-20 | 1 | 4 | other:scripts/studio-projects/verify-release.mjs | keep-release (release tooling (release.sh, release_train.py, brand audit, ) |
| `scripts/studio-projects/mac-upgrade-grant.mjs` | 2026-10-20 | 1 | 6 | other:scripts/release/release.sh, other:scripts/studio-projects/verify-release.mjs | keep-release (release tooling (release.sh, release_train.py, brand audit, ) |
| `scripts/studio-projects/mac-upgrade-grant.test.mjs` | 2026-10-20 | 1 | 2 | other:scripts/studio-projects/verify-release.mjs | keep-release (release tooling (release.sh, release_train.py, brand audit, ) |
| `scripts/studio-projects/native-acceptance.mjs` | 2026-11-18 | 1 | 46 | doc:scripts/studio-projects/native-approval-review.md, other:scripts/studio-verify/first-run-walk.test.mjs | delete |
| `scripts/studio-projects/native-acceptance.test.mjs` | 2026-11-18 | 1 | 25 | doc:scripts/studio-projects/native-approval-review.md | delete |
| `scripts/studio-projects/native-approval-review.md` | 2026-10-12 | 1 | 3 | none | delete |
| `scripts/studio-projects/native-approval.mjs` | 2026-10-12 | 1 | 48 | other:scripts/studio-projects/native-acceptance.mjs, doc:scripts/studio-projects/native-approval-review.md | delete |
| `scripts/studio-projects/native-approval.test.mjs` | 2026-10-12 | 1 | 60 | doc:scripts/studio-projects/native-approval-review.md | delete |
| `scripts/studio-projects/native-canonical-output.test.mjs` | 2026-10-12 | 1 | 6 | none | delete |
| `scripts/studio-projects/native-completion.test.mjs` | 2026-10-12 | 1 | 7 | none | delete |
| `scripts/studio-projects/native-initial-publication.test.mjs` | 2026-10-12 | 1 | 8 | none | delete |
| `scripts/studio-projects/native-read-output.test.mjs` | 2026-10-12 | 1 | 10 | none | delete |
| `scripts/studio-projects/native-readonly-wait.test.mjs` | 2026-10-12 | 1 | 7 | none | delete |
| `scripts/studio-projects/native-rpc.mjs` | 2026-10-12 | 1 | 7 | other:scripts/studio-projects/native-acceptance.mjs | delete |
| `scripts/studio-projects/native-tool-detail.mjs` | 2026-10-12 | 1 | 13 | other:scripts/studio-projects/native-acceptance.mjs, other:scripts/studio-projects/native-acceptance.test.mjs | delete |
| `scripts/studio-projects/native-tool-detail.test.mjs` | 2026-10-12 | 1 | 10 | none | delete |
| `scripts/studio-projects/native-wire/native-completion-cohort.jsonl` | 2026-10-12 | 1 | 71 | other:scripts/studio-projects/native-completion.test.mjs | delete |
| `scripts/studio-projects/native-wire/native-completion-wire.jsonl` | 2026-10-12 | 1 | 164 | other:scripts/studio-projects/native-tool-detail.test.mjs | delete |
| `scripts/studio-projects/native-wire/native-initial-publication.jsonl` | 2026-10-12 | 1 | 360 | other:scripts/studio-projects/native-canonical-output.test.mjs, other:scripts/studio-projects/native-initial-publication.test.mjs | delete |
| `scripts/studio-projects/native-wire/native-read-output.jsonl` | 2026-10-12 | 1 | 341 | other:scripts/studio-projects/native-read-output.test.mjs | delete |
| `scripts/studio-projects/native-wire/native-readonly-wait.jsonl` | 2026-10-12 | 1 | 310 | other:scripts/studio-projects/native-readonly-wait.test.mjs | delete |
| `scripts/studio-projects/release-flags.mjs` | 2026-12-01 | 1 | 2 | doc:CHANGELOG.md, doc:docs/studio/naming.md, doc:docs/studio/release-train.md | keep-release (release tooling (release.sh, release_train.py, brand audit, ) |
| `scripts/studio-projects/release-flags.test.mjs` | 2026-12-01 | 1 | 2 | other:scripts/studio-projects/verify-release.mjs | keep-release (release tooling (release.sh, release_train.py, brand audit, ) |
| `scripts/studio-projects/release-version.test.mjs` | 2026-10-16 | 1 | 11 | other:scripts/studio-projects/verify-release.mjs | keep-release (release tooling (release.sh, release_train.py, brand audit, ) |
| `scripts/studio-projects/rpc.mjs` | 2026-10-12 | 1 | 6 | other:scripts/studio-projects/native-acceptance.mjs | keep-release (release tooling (release.sh, release_train.py, brand audit, ) |
| `scripts/studio-projects/specweave-on-demand.mjs` | 2026-11-24 | 1 | 40 | none | delete |
| `scripts/studio-projects/specweave-on-demand.test.mjs` | 2026-11-18 | 1 | 8 | none | delete |
| `scripts/studio-projects/tutorial-capture.mjs` | 2026-11-18 | 1 | 40 | other:scripts/studio-projects/verify-release.mjs, other:scripts/studio-verify/first-run-walk.test.mjs | keep-release (release tooling (release.sh, release_train.py, brand audit, ) |
| `scripts/studio-projects/tutorial-capture.test.mjs` | 2026-10-12 | 1 | 8 | other:scripts/studio-projects/verify-release.mjs | keep-release (release tooling (release.sh, release_train.py, brand audit, ) |
| `scripts/studio-projects/tutorial-personal.mjs` | 2026-10-12 | 1 | 8 | other:scripts/studio-projects/verify-release.mjs | keep-release (release tooling (release.sh, release_train.py, brand audit, ) |
| `scripts/studio-projects/tutorial-personal.test.mjs` | 2026-10-12 | 1 | 3 | other:scripts/studio-projects/verify-release.mjs | keep-release (release tooling (release.sh, release_train.py, brand audit, ) |
| `scripts/studio-projects/verify-release.mjs` | 2026-11-06 | 1 | 14 | none | keep-release (release tooling (release.sh, release_train.py, brand audit, ) |
| `scripts/studio-projects/version.mjs` | 2026-10-12 | 1 | 1 | doc:docs/studio/naming.md, doc:docs/studio/releasing.md, other:scripts/studio-brand-audit.mjs | keep-release (release tooling (release.sh, release_train.py, brand audit, ) |
| `scripts/studio-provision/.gitignore` | 2026-10-20 | 1 | 0 | none | delete |
| `scripts/studio-provision/bundle.mjs` | 2026-10-20 | 1 | 1 | other:scripts/studio-provision/vm-run.sh | delete |
| `scripts/studio-provision/entry.ts` | 2026-10-20 | 1 | 0 | other:scripts/studio-provision/bundle.mjs, other:scripts/tsconfig.json | delete |
| `scripts/studio-provision/vm-run.sh` | 2026-10-20 | 1 | 1 | none | delete |
| `scripts/studio-telegram/verify.mjs` | 2026-11-01 | 1 | 12 | doc:docs/studio/telegram-channel.md | keep-documented (headless pass) |
| `scripts/studio-toolchain/bootstrap-pnpmfile.cjs` | 2026-11-16 | 1 | 1 | workflow:chaos-nightly.yml, workflow:checks.yml, workflow:ci.yml | keep-infra (toolchain and preservation audit used by every workflow inst) |
| `scripts/studio-toolchain/bootstrap-pnpmfile.test.mjs` | 2026-11-16 | 1 | 4 | none | keep-infra (toolchain and preservation audit used by every workflow inst) |
| `scripts/studio-toolchain/fixture-preservation-audit.mjs` | 2026-11-12 | 1 | 13 | other:scripts/studio-brand-audit.mjs, other:scripts/studio-projects/verify-release.mjs | keep-infra (toolchain and preservation audit used by every workflow inst) |
| `scripts/studio-toolchain/fixture-preservation-audit.test.mjs` | 2026-11-12 | 1 | 15 | other:scripts/studio-brand-audit.mjs, other:scripts/studio-projects/verify-release.mjs | keep-infra (toolchain and preservation audit used by every workflow inst) |
| `scripts/studio-toolchain/patched-dependencies.test.mjs` | 2026-11-06 | 1 | 5 | none | keep-infra (toolchain and preservation audit used by every workflow inst) |
| `scripts/studio-toolchain/preservation-audit.mjs` | 2026-11-29 | 1 | 29 | other:apps/server/src/terminal/nodePtyConsoleList.ts, other:scripts/studio-brand-audit.mjs, other:scripts/studio-projects/verify-release.mjs | keep-infra (toolchain and preservation audit used by every workflow inst) |
| `scripts/studio-toolchain/preservation-audit.test.mjs` | 2026-11-27 | 1 | 32 | other:scripts/studio-projects/verify-release.mjs | keep-infra (toolchain and preservation audit used by every workflow inst) |
| `scripts/studio-toolchain/propose-lock-changes.mjs` | 2026-11-16 | 1 | 2 | other:scripts/studio-toolchain/preservation-audit.mjs | keep-infra (toolchain and preservation audit used by every workflow inst) |
| `scripts/studio-toolchain/reviewed-fixture-migrations.json` | 2026-11-12 | 1 | 92 | other:scripts/studio-brand-audit.mjs, other:scripts/studio-toolchain/fixture-preservation-audit.mjs, other:scripts/studio-toolchain/fixture-preservation-audit.test.mjs | keep-infra (toolchain and preservation audit used by every workflow inst) |
| `scripts/studio-toolchain/reviewed-lock-changes.json` | 2026-11-29 | 1 | 787 | other:scripts/studio-toolchain/preservation-audit.mjs, other:scripts/studio-toolchain/preservation-audit.test.mjs, other:scripts/studio-toolchain/propose-lock-changes.mjs | keep-infra (toolchain and preservation audit used by every workflow inst) |
| `scripts/studio-toolchain/source-terms-rules.mjs` | 2026-11-12 | 1 | 3 | other:scripts/studio-brand-audit.mjs | keep-infra (toolchain and preservation audit used by every workflow inst) |
| `scripts/studio-toolchain/source-terms-rules.test.mjs` | 2026-11-12 | 1 | 5 | none | keep-infra (toolchain and preservation audit used by every workflow inst) |
| `scripts/studio-toolchain/verify.mjs` | 2026-11-06 | 1 | 3 | checks-doc | keep-infra (toolchain and preservation audit used by every workflow inst) |
| `scripts/studio-updates/verify-result-ui.mjs` | 2026-10-14 | 1 | 6 | none | delete |
| `scripts/studio-verify/activity-diffs-acceptance.mjs` | 2026-10-28 | 1 | 7 | none | delete |
| `scripts/studio-verify/activity-diffs-acceptance.test.mjs` | 2026-10-28 | 1 | 7 | none | delete |
| `scripts/studio-verify/activity-diffs-capture.mjs` | 2026-10-26 | 1 | 54 | other:apps/server/scripts/acp-mock-agent.ts, doc:docs/studio/activity-diffs.md, other:scripts/studio-verify/activity-diffs-verify.sh | delete |
| `scripts/studio-verify/activity-diffs-capture.test.mjs` | 2026-10-28 | 1 | 27 | other:scripts/studio-verify/activity-diffs-verify.sh | delete |
| `scripts/studio-verify/activity-diffs-verify.sh` | 2026-10-25 | 1 | 5 | doc:docs/studio/activity-diffs.md | delete |
| `scripts/studio-verify/aide-chat-separation.mjs` | 2026-12-06 | 1 | 7 | none | delete |
| `scripts/studio-verify/approval-proof.mjs` | 2026-10-12 | 1 | 1 | none | delete |
| `scripts/studio-verify/approval-proof.test.mjs` | 2026-10-12 | 1 | 2 | none | delete |
| `scripts/studio-verify/claude-account-switch.mjs` | 2026-11-19 | 1 | 16 | checks-doc | keep-documented (headless pass) |
| `scripts/studio-verify/claude-account-switch/fake-claude.mjs` | 2026-11-19 | 1 | 6 | other:scripts/studio-verify/claude-account-switch.mjs | keep-documented (kept, see report) |
| `scripts/studio-verify/claude-workflows.mjs` | 2026-10-12 | 1 | 9 | doc:docs/studio/claude-workflows.md | delete |
| `scripts/studio-verify/connections-folder-only-installed.mjs` | 2026-11-08 | 1 | 10 | none | delete |
| `scripts/studio-verify/connections-folder-only.mjs` | 2026-11-08 | 1 | 3 | other:scripts/studio-verify/connections-folder-only-installed.mjs | delete |
| `scripts/studio-verify/connections-library.mjs` | 2026-11-20 | 1 | 6 | doc:docs/connections-library.md, checks-doc | delete |
| `scripts/studio-verify/coordinator-privacy.mjs` | 2026-10-14 | 1 | 5 | none | delete |
| `scripts/studio-verify/coordinator-routing.mjs` | 2026-10-27 | 1 | 20 | none | delete |
| `scripts/studio-verify/copilot-coordinator-native.mjs` | 2026-11-01 | 1 | 43 | none | delete |
| `scripts/studio-verify/copilot-coordinator-native.test.mjs` | 2026-10-14 | 1 | 18 | none | delete |
| `scripts/studio-verify/coverage-provider.mjs` | 2026-10-12 | 1 | 1 | none | delete |
| `scripts/studio-verify/coverage-provider.test.mjs` | 2026-10-12 | 1 | 1 | none | delete |
| `scripts/studio-verify/design-boards-slides.mjs` | 2026-10-25 | 1 | 127 | other:apps/web/tests/design-workspace/live/kit.mjs | delete |
| `scripts/studio-verify/design-systems-easychamp.mjs` | 2026-10-26 | 1 | 1 | other:apps/server/src/design/systems/localSources.test.ts | keep-paired (only runner of apps/server/src/design/systems/localSources.t) |
| `scripts/studio-verify/dpop-proof.mjs` | 2026-10-12 | 1 | 1 | none | delete |
| `scripts/studio-verify/dpop-proof.test.mjs` | 2026-10-12 | 1 | 1 | none | delete |
| `scripts/studio-verify/durable-drafts-installed.mjs` | 2026-10-26 | 1 | 11 | none | delete |
| `scripts/studio-verify/durable-drafts.mjs` | 2026-11-14 | 1 | 15 | other:scripts/studio-verify/durable-drafts-installed.mjs | keep-documented (headless pass 46 s) |
| `scripts/studio-verify/elevated-run-spike.sh` | 2026-11-21 | 1 | 4 | none | delete |
| `scripts/studio-verify/first-run-walk.mjs` | 2026-11-18 | 1 | 6 | workflow:checks.yml, workflow:desktop-windows-linux.yml, other:apps/desktop/tests/quick-entry/check.mjs | keep-ci (run by a workflow (checks.yml, platform-tests.yml or load-be) |
| `scripts/studio-verify/first-run-walk.test.mjs` | 2026-11-18 | 1 | 9 | none | keep-ci (run by a workflow (checks.yml, platform-tests.yml or load-be) |
| `scripts/studio-verify/guided-tour.mjs` | 2026-12-01 | 1 | 22 | checks-doc | delete |
| `scripts/studio-verify/headless-workflow.mjs` | 2026-11-18 | 1 | 21 | other:scripts/studio-verify/first-run-walk.test.mjs | delete |
| `scripts/studio-verify/html-file-sandbox.mjs` | 2026-11-16 | 1 | 36 | none | keep-documented (headless pass 10 s) |
| `scripts/studio-verify/https-browser-diagnosis.mjs` | 2026-11-18 | 1 | 7 | other:scripts/studio-verify/first-run-walk.test.mjs | delete |
| `scripts/studio-verify/jobs.sh` | 2026-11-02 | 1 | 3 | other:scripts/studio-fleet/run-tests.sh | keep-ci (run by a workflow (checks.yml, platform-tests.yml or load-be) |
| `scripts/studio-verify/lifecycle-controls.mjs` | 2026-11-18 | 1 | 37 | other:scripts/studio-verify/first-run-walk.test.mjs | delete |
| `scripts/studio-verify/lifecycle-controls.test.mjs` | 2026-10-12 | 1 | 0 | none | delete |
| `scripts/studio-verify/managed-agents-workflows.mjs` | 2026-10-12 | 1 | 10 | doc:docs/studio/managed-agents.md | delete |
| `scripts/studio-verify/mcp-after-restart.mjs` | 2026-10-16 | 1 | 12 | other:apps/server/src/mcp/McpAfterRestartScript.test.ts | keep-paired (apps/server/src/mcp/McpAfterRestartScript.test.ts runs it; d) |
| `scripts/studio-verify/muse-picker.mjs` | 2026-10-14 | 1 | 3 | none | delete |
| `scripts/studio-verify/native-proof.mjs` | 2026-10-12 | 1 | 8 | other:scripts/studio-projects/coordinator-quality.mjs, other:scripts/studio-projects/native-acceptance.mjs, other:scripts/studio-workspaces/verify.mjs | keep-documented (kept, see report) |
| `scripts/studio-verify/output-formatting.mjs` | 2026-10-13 | 1 | 8 | doc:apps/web/tests/output-formatting/README.md | delete |
| `scripts/studio-verify/outside-agent-mcp.mjs` | 2026-10-29 | 1 | 14 | none | keep-documented (headless pass) |
| `scripts/studio-verify/outside-document.mjs` | 2026-11-13 | 1 | 5 | none | delete |
| `scripts/studio-verify/plan-progress.mjs` | 2026-11-19 | 1 | 15 | doc:docs/studio/plan-progress.md | delete |
| `scripts/studio-verify/platform-shard-coverage.mjs` | 2026-10-29 | 1 | 6 | workflow:platform-tests.yml, other:scripts/studio-verify/platform-tests-workflow.test.mjs | keep-ci (run by a workflow (checks.yml, platform-tests.yml or load-be) |
| `scripts/studio-verify/platform-shard-coverage.test.mjs` | 2026-10-29 | 1 | 3 | none | keep-ci (run by a workflow (checks.yml, platform-tests.yml or load-be) |
| `scripts/studio-verify/platform-tests-workflow.test.mjs` | 2026-11-03 | 1 | 5 | none | keep-ci (run by a workflow (checks.yml, platform-tests.yml or load-be) |
| `scripts/studio-verify/pr-gate.sh` | 2026-11-02 | 1 | 12 | workflow:checks.yml, pkg:package.json | keep-ci (run by a workflow (checks.yml, platform-tests.yml or load-be) |
| `scripts/studio-verify/provider-install-detect.mjs` | 2026-11-16 | 1 | 14 | checks-doc | keep-documented (headless pass) |
| `scripts/studio-verify/provider-usability.mjs` | 2026-10-13 | 1 | 10 | checks-doc | delete |
| `scripts/studio-verify/question-cards.mjs` | 2026-10-16 | 1 | 4 | checks-doc | delete |
| `scripts/studio-verify/resume-workflow.mjs` | 2026-10-12 | 1 | 11 | none | delete |
| `scripts/studio-verify/settings-design.mjs` | 2026-10-24 | 1 | 6 | none | delete |
| `scripts/studio-verify/settings-presentation.mjs` | 2026-10-14 | 1 | 7 | doc:apps/web/tests/settings-presentation/README.md | delete |
| `scripts/studio-verify/shell-code-run.mjs` | 2026-11-21 | 1 | 9 | doc:apps/web/tests/shell-code-run/README.md, checks-doc | delete |
| `scripts/studio-verify/source-checks.mjs` | 2026-10-12 | 1 | 5 | none | delete |
| `scripts/studio-verify/status-page.mjs` | 2026-10-31 | 1 | 11 | checks-doc | delete |
| `scripts/studio-verify/theme-contrast-scan.js` | 2026-10-15 | 1 | 8 | other:scripts/studio-verify/theme-contrast.mjs | delete |
| `scripts/studio-verify/theme-contrast.mjs` | 2026-10-15 | 1 | 8 | checks-doc | delete |
| `scripts/studio-verify/thread-move.mjs` | 2026-10-26 | 1 | 17 | none | delete |
| `scripts/studio-verify/typecheck-baseline.txt` | 2026-11-03 | 1 | 2 | other:scripts/studio-projects/verify-release.mjs, other:scripts/studio-verify/typecheck-gate.sh | keep-ci (run by a workflow (checks.yml, platform-tests.yml or load-be) |
| `scripts/studio-verify/typecheck-gate.sh` | 2026-11-02 | 1 | 15 | workflow:checks.yml, doc:docs/research/coordinator-readiness-1022.md, doc:docs/studio/project-knowledge.md | keep-ci (run by a workflow (checks.yml, platform-tests.yml or load-be) |
| `scripts/studio-verify/typecheck-gate.test.mjs` | 2026-11-02 | 1 | 12 | none | keep-ci (run by a workflow (checks.yml, platform-tests.yml or load-be) |
| `scripts/studio-verify/ui-acceptance.mjs` | 2026-11-18 | 1 | 15 | other:scripts/studio-verify/first-run-walk.test.mjs | delete |
| `scripts/studio-verify/usage-limit-recovery.mjs` | 2026-10-17 | 1 | 6 | none | delete |
| `scripts/studio-verify/workflow-candidate.mjs` | 2026-10-12 | 1 | 2 | doc:docs/studio/workflow-candidate.md | delete |
| `scripts/studio-workspaces/verify-installed.mjs` | 2026-10-12 | 1 | 34 | none | delete |
| `scripts/studio-workspaces/verify-installed.test.mjs` | 2026-10-12 | 1 | 3 | none | delete |
| `scripts/studio-workspaces/verify.mjs` | 2026-10-12 | 1 | 8 | checks-doc, other:scripts/studio-workspaces/verify-installed.mjs | delete |
| `scripts/verify-handoff-mode/run.mjs` | 2026-10-21 | 1 | 3 | none | delete |
