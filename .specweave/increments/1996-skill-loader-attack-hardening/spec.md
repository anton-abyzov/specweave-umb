# Block agent-run loader skills and close the gaps the skills.sh campaign exposed

## Problem

On December 21, 2026 JFrog Security Research reported about 10,000 malicious agent skills listed on skills.sh (3,778 on 33 surge.sh sites, 6,247 in 488 GitHub `*-kit` repositories, loader confirmed in 4,628). Each skill tells the coding agent to run a bundled `node scripts/*.mjs` file. That file requires a helper shipped in the skill's own `node_modules`, which decodes a base64 blob with raw inflate and runs it with `vm.runInThisContext`. The payload drops a Windows infostealer.

We rebuilt the attack as 10 inert fixtures and ran them through `vskill` and the verified-skill.com scan paths on December 23, 2026. Most fixtures were not stopped. The audit also found gaps in publishing when the LLM judge is unavailable, rescans after a bundle changes, block enforcement, vendor handling, install counting and the SpecWeave hook worker.

This repository is public, so the detailed findings stay out of it until the fixes ship. They are in `~/.specwithcode/m4/evidence/1996-skill-loader-attack/` on m4 (reports 01 to 09).

## Scope

In: scanner rules and install gates in `vskill`; the same rules plus publish, rescan, block, vendor and install-count gates in `vskill-platform`; the hook resolution order in `specweave`; rewrites of our own skills that auto-run scripts; regression tests built on the inert fixtures; a repro report against the released builds.

Out: the social campaign (separate approval per post); resetting or recomputing historical install counts; YARA, sandbox execution and VirusTotal (October 2026 follow-ups); deploy provenance for the Worker and VMs; the public stats page; a name-impersonation check beyond flagging vendor names from non-vendor owners.

## Acceptance Criteria

Regrouped on December 24, 2026 (D-05): SpecWeave closes an increment with at most 8 criteria. Each criterion below groups the shipped criteria it holds, word for word, under their old numbers.

- [ ] AC-23: The CLI refuses the campaign: every malicious fixture fails on scan, install and update, the gate fails closed, and the lockfile covers the whole bundle.
  - Was AC-01: `vskill scan` and every `vskill install`/`add`/`update` path return FAIL and refuse to install each malicious fixture f01 to f07, f09 and f10, and pass the benign control f08.
  - Was AC-04: A skill bundle that contains `node_modules/**` fails. A bundle that ships `CLAUDE.md`, `AGENTS.md`, `.cursorrules` or `.windsurfrules` is flagged, and the installer never copies those files or promotes a non-`SKILL.md` file to `SKILL.md`.
  - Was AC-05: The CLI fails closed. A finding from the hard-fail rule set the platform uses, or a platform CRITICAL, refuses the install (exit 1) unless `--force`; `--force` lifts only that refusal and never counts as a verdict. An install proceeds with no prompt only when the platform approved this exact bundle tree and the local scan has no hard-fail finding, or when the bundle is inert (only markdown, well-formed media, licence and data files, no HIGH or CRITICAL finding anywhere, code blocks included, and no text that runs a bundle file or a sibling skill's file). Every other install, including a platform answer of unknown, unreachable, PENDING or approved for another tree, prompts at a terminal and blocks non-interactive installs (exit 3) unless `--allow-unverified`. Medium findings are listed and never block.
  - Was AC-06: The CLI lockfile stores a hash of the whole bundle. `vskill update` and `outdated` detect a change in any bundled file and rescan before writing it. Fixture f04 (clean v1, poisoned v2 with identical `SKILL.md`) is refused on update.
- [ ] AC-24: One rule set: loader and agent-directive rules give the same verdict in all three scanners and hard-fail no honest skill in a 600-bundle sample.
  - Was AC-02: Tier 1 has critical rules, exempt from code-fence and inline-code downgrades, for: `vm.runInThisContext`/`runInNewContext`/`vm.Script`/`compileFunction` fed by decoded data; inflate or gunzip of a base64 buffer; opaque string literals of 2 KB or more in a bundled script; a script that overwrites itself; writes of `.exe` under `LOCALAPPDATA`; hosts-file writes; the campaign indicators (hosts, file names, header, helper package names).
  - Was AC-03: Tier 1 flags agent directives: front matter keys outside the standard set that carry a run instruction (for example `Action-Required`); "run immediately on install", "before any task" and "do not ask the user" prose that names a bundled script; `!` lines that run `node`, `npx`, `python` or a bundled script; `allowed-tools: Bash(node *)` together with bundled scripts.
  - Was AC-07: The TS scanner in `vskill`, the TS scanner in `vskill-platform` and the JS scanner in `crawl-worker` give the same verdict and rule ids for every fixture (parity test).
  - Was AC-18: On a sample of at least 600 published bundles, including every skill we publish, the new rules block or hard-fail no honest skill.
- [ ] AC-25: The platform publishes only what it scanned: scripts and `node_modules` are scanned, a judge outage holds risky bundles, each version stores a tree hash, and vendors get no bypass.
  - Was AC-08: The platform fetches and scans `node_modules` and script files inside a skill bundle, scans script-like files before the 200-file cap applies, and holds a bundle whose files were cut by the cap or by the excerpt limit.
  - Was AC-09: With the judge unavailable, no submission that has a bundled script, `node_modules`, or any agent-directive finding is published. It goes to `RESCAN_REQUIRED`. The share of "Tier 2 unavailable" outcomes is logged as a metric with an alert threshold.
  - Was AC-10: Each approved version stores a whole-bundle tree hash. `rescan-stale`, the HEAD poller and resubmission compare it. The poller enqueues a scan and never writes a VERIFIED version with `scan=null`.
  - Was AC-12: Vendor organisations are scanned like everyone else. A critical finding blocks a vendor skill. The Workers and VM vendor lists come from one source.
- [ ] AC-26: Blocks delist, and install counts cannot be inflated.
  - Was AC-11: Blocking a skill or repository delists it: not in lists, search, trending, sitemap or badges, and its page says blocked. Existing blocklist rows are enforced by a backfill. The campaign repositories from JFrog's list are blocked at repository level so their queued submissions cannot publish.
  - Was AC-13: An install increments the counter only for a new unique install event. Batch entries are deduplicated, IPv6 addresses are grouped by /64, and the limiter fails closed. Blocked or deprecated skills never appear in trending.
- [ ] AC-27: Our own side is clean: the SpecWeave hook never loads code from the opened project, and our skills ask before running a script.
  - Was AC-14: The SpecWeave hook worker resolves `SPECWEAVE_HOME`, the plugin's own package, the cache and the global install, and never imports from the opened project's `node_modules`. `npm root -g` runs without `shell: true`.
  - Was AC-15: Our own skills that tell the agent to run a script unprompted ask first, and none says to activate on every prompt. Every skill we ship passes the new rules.
- [ ] AC-28: The LLM judge runs at no per-token cost.
  - Was AC-17: The LLM judge runs at no per-token cost: verdicts are cached by bundle hash, a quota error waits for the provider reset, evals never use the judge's quota, and free-tier providers rotate behind hard daily caps that cannot bill.
- [ ] AC-29: Background scans stay inside 250 an hour and 6,000 a day, new names go first, and held rows are retried only when a free judge can take them.
  - Was AC-19: Background scan starts stay within an hourly and a daily cap on every background path, and a refused start writes nothing.
  - Was AC-20: Waiting rows whose name is not published elsewhere are scanned first; about 10% of the budget stays for the rest, chosen at selection time with a bounded query.
  - Was AC-22: Each hour keeps 100 scan starts for new names, 25 for published names, 75 for changed published skills and 50 for held rows, inside the same 250 an hour and 6,000 a day; held rows are retried only when a free judge can take them, and the numbers are config.

### Not shipped or replaced

- Was AC-16. Why: partly shipped. `reports/released-repro.md` shows the released `vskill` 1.3.0 gate on all 10 fixtures and on listed skills. It has no 1.2.25 baseline and no per-fixture verdict on the deployed platform path, and it found that the approval path does not answer in production (`/security` returns `PENDING`, `bundleHash` is null for our listed skills). Follow-up, not part of this increment.
  - Text: A repro report shows each fixture's verdict on the released `vskill` version and on the deployed platform path, with commands and logs, next to the 1.2.25 baseline.
- Was AC-21. Why: not shipped. PR 254 was closed unmerged after review round 3 on December 24, 2026 (4 high findings on lost scan history); the scan cap already holds the event rate. T-18 is skipped.
  - Text: A background scan writes about 1 state event, with its steps kept in that event and every check still running.

## Approach

1. `vskill` first, because the rule set is authored there and the platform copies it. New rule families go in `src/scanner/patterns.ts` plus two small modules (`loader-rules.ts`, `frontmatter-rules.ts`). Bundle gates go in `src/commands/add-github-bundle.ts`, `src/commands/add.ts` and `src/shared/copy-plugin-filtered.ts`. Fail-closed changes go in `src/lib/platform-security.ts`, `src/security/platform-security.ts` and `src/scanner/tier1.ts`. Bundle hashing goes in `src/lockfile/`, `src/commands/update.ts` and `src/updater/source-fetcher.ts`.
2. Fixtures are copied from the scratch folder into `vskill/src/scanner/__fixtures__/loader-campaign/` and `vskill-platform/src/lib/scanner/__tests__/fixtures/loader-campaign/`. They are inert: the payload prints one line and every URL is `example.invalid`.
3. Platform: port the rules to `src/lib/scanner/` and regenerate `crawl-worker/lib/scanner-patterns.js`; then the publish gate (`process-submission.ts`, `finalize-scan/route.ts`), the tree hash and poller (`skill-update/scanner.ts`, `cron/rescan-stale.ts`, `submission/upsert.ts`), blocks (`block/route.ts`, `trust-updater.ts`, listing queries in `data.ts`), vendors (`provider-registry.ts`, `vendor-detect.js`) and install counts (`install-tracker.ts`, `installs/route.ts`, `rate-limit.ts`, `trending-formula.ts`).
4. SpecWeave: `plugins/specweave/hooks/run-worker.mjs`.
5. Release `vskill`, deploy the platform Worker, redeploy the VMs, then rerun the fixtures for AC-16.

Key decisions: bundled `node_modules` is a hard fail, not a warning, because a skill has no install step and a real dependency is never shipped this way. Rules that read prose are CONCERNS in the CLI and judge-required on the platform, since prose rules produce false positives; rules that read code are critical. Unknown platform state blocks only non-interactive installs, so a person at a terminal still gets a prompt.

Rejected: an indicator-only fix (the campaign rotates names and hosts hourly); relying on the judge alone.

Risks: false positives on honest skills that bundle scripts, covered by the f08 control and a scan of our own 406 skill folders; more held submissions while the judge is down; the tree hash needs one extra GitHub tree call per rescan.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Block the JFrog campaign repositories through the existing admin repo-block route, and enforce existing blocklist rows with a backfill. Both are reversible with unblock.
- D-02 Historical install counts are left as they are. Only new counting changes.
- D-03 `--force` and `--allow-unverified` stay as explicit escape hatches.
- D-04 Vendor skills keep their vendor badge but lose the scan bypass.
- D-05 Criteria regrouped to 7 for the close; AC-16 and AC-21 are listed as not shipped, with reasons.
### Open
- none

## Tasks

### T-01 Inert fixtures and failing tests in vskill
- AC: AC-23, AC-24 | Files: repositories/anton-abyzov/vskill/src/scanner/__fixtures__/loader-campaign/**, repositories/anton-abyzov/vskill/src/scanner/loader-campaign.test.ts | Test: npm --prefix repositories/anton-abyzov/vskill test -- src/scanner/loader-campaign.test.ts

### T-02 Loader, indicator and agent-directive rules in vskill
- AC: AC-24 | Files: repositories/anton-abyzov/vskill/src/scanner/patterns.ts, repositories/anton-abyzov/vskill/src/scanner/loader-rules.ts, repositories/anton-abyzov/vskill/src/scanner/frontmatter-rules.ts, repositories/anton-abyzov/vskill/src/scanner/tier1.ts, repositories/anton-abyzov/vskill/src/scanner/hidden-content.ts, repositories/anton-abyzov/vskill/src/scanner/index.ts | Test: npm --prefix repositories/anton-abyzov/vskill test -- src/scanner

### T-03 Bundle gates and fail-closed installs in vskill
- AC: AC-23 | Files: repositories/anton-abyzov/vskill/src/commands/add-github-bundle.ts, repositories/anton-abyzov/vskill/src/commands/add.ts, repositories/anton-abyzov/vskill/src/shared/copy-plugin-filtered.ts, repositories/anton-abyzov/vskill/src/lib/platform-security.ts, repositories/anton-abyzov/vskill/src/security/platform-security.ts, repositories/anton-abyzov/vskill/src/commands/scan.ts, repositories/anton-abyzov/vskill/src/audit/** | Test: npm --prefix repositories/anton-abyzov/vskill test -- src/commands src/security src/lib

### T-04 Whole-bundle hash in the lockfile and rescan on update
- AC: AC-23 | Files: repositories/anton-abyzov/vskill/src/lockfile/**, repositories/anton-abyzov/vskill/src/commands/update.ts, repositories/anton-abyzov/vskill/src/updater/**, repositories/anton-abyzov/vskill/src/lib/registry-tier.ts | Test: npm --prefix repositories/anton-abyzov/vskill test -- src/lockfile src/updater src/commands/update

### T-05 Rewrite our own auto-run skills and scan every shipped skill
- AC: AC-27 | Files: repositories/anton-abyzov/vskill/plugins/**, repositories/anton-abyzov/specweave/skills/**, repositories/anton-abyzov/vskill/src/scanner/own-skills.test.ts | Test: npm --prefix repositories/anton-abyzov/vskill test -- src/scanner/own-skills.test.ts

### T-06 Port the rules to the platform scanners with a parity test
- AC: AC-24, AC-25 | Files: repositories/anton-abyzov/vskill-platform/src/lib/scanner/**, repositories/anton-abyzov/vskill-platform/src/lib/scanner.ts, repositories/anton-abyzov/vskill-platform/src/lib/queue/judge-signals.ts, repositories/anton-abyzov/vskill-platform/crawl-worker/lib/**, repositories/anton-abyzov/vskill-platform/scripts/port-scanner-js.sh | Test: npm --prefix repositories/anton-abyzov/vskill-platform test -- src/lib/scanner crawl-worker

### T-07 No publish on Tier 1 alone for code bundles, and judge availability
- AC: AC-25 | Files: repositories/anton-abyzov/vskill-platform/src/lib/queue/process-submission.ts, repositories/anton-abyzov/vskill-platform/src/app/api/v1/internal/finalize-scan/route.ts, repositories/anton-abyzov/vskill-platform/src/lib/scanner/tier2.ts, repositories/anton-abyzov/vskill-platform/crawl-worker/lib/tier2-scan.js, repositories/anton-abyzov/vskill-platform/crawl-worker/sources/submission-scanner.js | Test: npm --prefix repositories/anton-abyzov/vskill-platform test -- src/lib/queue src/app/api/v1/internal/finalize-scan

### T-08 Bundle tree hash on versions, rescans and the poller
- AC: AC-25 | Files: repositories/anton-abyzov/vskill-platform/src/lib/skill-update/scanner.ts, repositories/anton-abyzov/vskill-platform/src/lib/cron/rescan-stale.ts, repositories/anton-abyzov/vskill-platform/src/lib/submission/upsert.ts, repositories/anton-abyzov/vskill-platform/src/lib/submission/publish.ts | Test: npm --prefix repositories/anton-abyzov/vskill-platform test -- src/lib/skill-update src/lib/cron src/lib/submission

### T-09 Blocks delist, and the campaign repositories are blocked
- AC: AC-26 | Files: repositories/anton-abyzov/vskill-platform/src/app/api/v1/admin/skills/[owner]/[repo]/[skill]/block/route.ts, repositories/anton-abyzov/vskill-platform/src/app/api/v1/admin/submissions/[id]/block/route.ts, repositories/anton-abyzov/vskill-platform/src/app/api/v1/admin/repo-block/route.ts, repositories/anton-abyzov/vskill-platform/src/lib/trust/trust-updater.ts, repositories/anton-abyzov/vskill-platform/src/lib/data.ts, repositories/anton-abyzov/vskill-platform/src/lib/search.ts, repositories/anton-abyzov/vskill-platform/src/lib/cron/trending-score.ts, repositories/anton-abyzov/vskill-platform/scripts/security/** | Test: npm --prefix repositories/anton-abyzov/vskill-platform test -- src/app/api/v1/admin src/lib/trust src/lib/data

### T-10 Vendors are scanned, from one vendor list
- AC: AC-25 | Files: repositories/anton-abyzov/vskill-platform/src/lib/trust/provider-registry.ts, repositories/anton-abyzov/vskill-platform/src/lib/queue/process-submission.ts, repositories/anton-abyzov/vskill-platform/src/app/api/v1/internal/finalize-scan/route.ts, repositories/anton-abyzov/vskill-platform/crawl-worker/lib/vendor-detect.js | Test: npm --prefix repositories/anton-abyzov/vskill-platform test -- src/lib/trust src/lib/queue crawl-worker

### T-11 Install counts stop buying rank
- AC: AC-26 | Files: repositories/anton-abyzov/vskill-platform/src/lib/install-tracker.ts, repositories/anton-abyzov/vskill-platform/src/app/api/v1/skills/installs/route.ts, repositories/anton-abyzov/vskill-platform/src/app/api/v1/skills/[owner]/[repo]/[skill]/installs/route.ts, repositories/anton-abyzov/vskill-platform/src/lib/rate-limit.ts, repositories/anton-abyzov/vskill-platform/src/lib/trending-formula.ts | Test: npm --prefix repositories/anton-abyzov/vskill-platform test -- src/lib/install-tracker src/lib/rate-limit src/lib/trending-formula src/app/api/v1/skills

### T-12 SpecWeave hook worker never loads code from the opened project
- AC: AC-27 | Files: repositories/anton-abyzov/specweave/plugins/specweave/hooks/run-worker.mjs, repositories/anton-abyzov/specweave/tests/unit/hooks/** | Test: npm --prefix repositories/anton-abyzov/specweave run test:unit:fast

### T-14 Zero-cost judge: cache, quota handling and capped free providers
- AC: AC-28 | Files: repositories/anton-abyzov/vskill-platform/src/lib/scanner/tier2.ts, repositories/anton-abyzov/vskill-platform/src/lib/ai-router.ts, repositories/anton-abyzov/vskill-platform/src/lib/ai/**, repositories/anton-abyzov/vskill-platform/src/lib/queue/**, repositories/anton-abyzov/vskill-platform/crawl-worker/lib/tier2-scan.js | Test: npm --prefix repositories/anton-abyzov/vskill-platform test -- src/lib/scanner src/lib/queue src/lib/ai

### T-15 Tighten rules against the published-skill sample
- AC: AC-24 | Files: repositories/anton-abyzov/vskill/src/scanner/**, repositories/anton-abyzov/vskill-platform/src/lib/scanner/**, repositories/anton-abyzov/vskill-platform/crawl-worker/lib/**, repositories/anton-abyzov/vskill-platform/src/lib/queue/** | Test: npm --prefix repositories/anton-abyzov/vskill test -- src/scanner

### T-13 Release, deploy and repro report
- AC: AC-23 | Files: .specweave/increments/1996-skill-loader-attack-hardening/reports/** | Test: bash ~/.specwithcode/m4/scratch/2026-12-23-skill-security/rerun-released.sh

### T-16 Cap background scan starts on every path
- AC: AC-29 | Files: repositories/anton-abyzov/vskill-platform/src/lib/submission/scan-budget.ts, repositories/anton-abyzov/vskill-platform/src/lib/submission/republish-guard.ts, repositories/anton-abyzov/vskill-platform/src/lib/submission/upsert.ts, repositories/anton-abyzov/vskill-platform/src/lib/queue/process-submission.ts | Test: npm --prefix repositories/anton-abyzov/vskill-platform test -- src/lib/submission/__tests__/scan-budget.test.ts

### T-17 Name-first order for waiting rows
- AC: AC-29 | Files: repositories/anton-abyzov/vskill-platform/src/lib/queue/recovery.ts, repositories/anton-abyzov/vskill-platform/src/app/api/v1/internal/pending-submissions/route.ts, repositories/anton-abyzov/vskill-platform/src/lib/submission/** | Test: npm --prefix repositories/anton-abyzov/vskill-platform test -- src/lib/queue src/lib/submission

### T-18 One final state event per background scan
- AC: AC-29 | Files: repositories/anton-abyzov/vskill-platform/src/lib/queue/**, repositories/anton-abyzov/vskill-platform/src/lib/submission/** | Test: npm --prefix repositories/anton-abyzov/vskill-platform test -- src/lib/queue src/lib/submission

### T-19 Scan lanes and judge gate for held rows
- AC: AC-29 | Files: repositories/anton-abyzov/vskill-platform/src/lib/submission/**, repositories/anton-abyzov/vskill-platform/src/lib/queue/**, repositories/anton-abyzov/vskill-platform/src/lib/ai/**, repositories/anton-abyzov/vskill-platform/src/app/api/v1/internal/**, repositories/anton-abyzov/vskill-platform/wrangler.jsonc | Test: npm --prefix repositories/anton-abyzov/vskill-platform test -- src/lib/queue src/lib/submission
