<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=. base=e9335f748671f6005adeaecb2ee55308339ba797 head=e9335f748 at=2026-12-28T15:30:09.276Z -->
# Review: 1724 Hetzner cloud control close review (post-verify addendum)
Verdict: ship · risk: low · 19 files · 4 findings (0 critical, 0 high, 0 medium, 4 low)
Reviewer context: fresh session (gemini-4-neon on Antigravity; reviewed umbrella `e9335f748671f6005adeaecb2ee55308339ba797` and app `origin/main` `377464c15cdd897068a0b975e0db917a8a79701b`, containing PR #1516 `099df1757c3053faa1e62ed7a50b7fb928238719`)

## Post-verify addendum (`e9335f748`)

Verified that commit `e9335f748` adds only `.specweave/increments/1724-hetzner-cloud-control-test/reports/verify.md` and `reports/verify.json` with no code or spec changes since `86eb6f323`. Checked `verify.md`, `verify.json`, `/Users/anton/.specwithcode/checks-receipts/377464c15cdd897068a0b975e0db917a8a79701b.json`, and `/Users/anton/.specwithcode/m4/scratch/2026-12-28-1724-close/run.{out,err}`:

- `verify.json`: `ok: true`, `strictClose.errors: []`, `ranAt: 2026-12-28T15:28:19.234Z`, 7/7 ACs met, 4/4 tasks done, 0 skipped, 0 malformed ledger entries.
- Umbrella checks passed: `fleet-project-sync.py --self-test` (13 tests OK), `test_handoff_evidence.py` (46 tests OK), `timing.py --self-test` (17 tests OK), `findings.md` and `live.md` non-empty, and `099df1757` is an ancestor of `origin/main`.
- App checks at clean `377464c15cdd897068a0b975e0db917a8a79701b`: checks receipt confirms `npm run verify:pr -- --jobs 1 --no-server` exited 0 (`2026-12-28T15:02:52.850Z`); green GitHub CI (47 passing checks) covers sharded server tests; `run.out` confirms copy at `377464c15cdd897068a0b975e0db917a8a79701b`, `contains PR 1516`, `Test Files 87 passed (87)`, `1033 passed | 1 skipped (1034)`, and `run.err` ends with `exit 0`.

Verification evidence is sound and changes nothing in the AC audit or findings from `review-gemini-4-neon-5.md` and `review-gemini-4-neon-6.md`.

## Acceptance Criteria Audit (AC-01 to AC-07)

| AC | Status | Verified evidence |
|---|---|---|
| AC-01 | Holds | `.specweave/increments/1724-hetzner-cloud-control-test/reports/findings.md:1-22`, `reports/headless-plan.md:9-22`, confirmed in `repositories/anton-abyzov/specwithcode/apps/server/src/cloudEnvironments/CloudEnvironments.ts:156-196` and `cloudEnvironmentCore.ts:32`. |
| AC-02 | Holds | `.specweave/increments/1724-hetzner-cloud-control-test/reports/live.md:19,37-39,46-50,60-61` (server `179976255`/`180051957`, M5 & m4 pairing, EasyChamp Claude sign-in `sha256:c3a319b1…`, distinct control receipts from M5 and m4). |
| AC-03 | Holds | `.specweave/increments/1724-hetzner-cloud-control-test/reports/findings.md:23-154` (6-provider comparison, Vultr recommendation, DigitalOcean runner-up, generic VPS over SSH evaluation with RAM floor). |
| AC-04 | Holds | `.specweave/increments/1724-hetzner-cloud-control-test/reports/live.md:64-69` (Anton's December 11, 2026 decision card executed 08:18-08:22 UTC; Claude signed out, old 1 GB env destroyed, test VM sleeping with snapshot `467652396`, 0 running servers). |
| AC-05 | Holds | `cloudEnvironmentCore.ts:37-39,339-343,369-375,874-883` (`MIN_MEMORY_GB = 2`, wake preserves `enrolmentHash` when `fleetMachineId === null`), `cloudInit.ts:111,179-194` (marker guard, 20x15 s invite retry, `curl --retry 5`); covered by `cloudEnvironmentCore.test.ts:428-465`, `HetznerCloudProvider.test.ts:35`, `CloudLinkBroker.test.ts:69-74`. |
| AC-06 | Holds | `cloudEnvironmentCore.ts:916-929,938-978,1071-1074` and `CloudEnvironments.ts:52,113-129,307-318,381-391`; covered by `cloudEnvironmentCore.test.ts:343-426`. 10-minute `ALLOW_RETRY_MS` bound is not a blocking gap (Finding 1). |
| AC-07 | Holds | `deviceApprover.ts:41-50,130-139`, `EnvironmentAuth.ts:1001-1004`, `connectDevicesHttp.ts:39-47,77-89,127-210`, `studioFleetHttp.ts:793-847`; covered by `deviceApprover.fleetManager.test.ts:25-73`, UI tests, and live receipt at `reports/live.md:37`. |

## Findings (unchanged from prior close review)

1. `[low]` `repositories/anton-abyzov/specwithcode/apps/server/src/cloudEnvironments/cloudEnvironmentCore.ts:939,954-962` — AC-06 10-minute retry cap (`ALLOW_RETRY_MS`) is an intentional safety bound and not a blocking gap; disclosed in `reports/acceptance.md:12`.
2. `[low]` `repositories/anton-abyzov/specwithcode/apps/server/src/cloudEnvironments/cloudEnvironmentCore.ts:38-39,369-375` — 2 GB create floor fails open if `provider.listSizes()` errors transiently on a direct RPC call.
3. `[low]` `repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/CloudEnvironmentsSection.tsx:482-490` — AC-07 "share it" has no one-click UI on the cloud card (tracked as open follow-up in `reports/acceptance.md:17`).
4. `[low]` `repositories/anton-abyzov/specwithcode/apps/server/src/studioFleetHttp.ts:793-847` — no HTTP route test in `studioFleetHttp.test.ts` for `approveDeviceOnFleetMachine`.

Nits: `CloudLinkBroker.test.ts:48-95` does not assert `seq 1 20` or `curl --retry 5`; `studioFleetHttp.ts:838-844` logs `"Approved this app's device..."` on non-approved statuses.
