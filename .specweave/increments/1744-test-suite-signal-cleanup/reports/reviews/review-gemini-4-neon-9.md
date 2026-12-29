<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=repositories/anton-abyzov/specwithcode base=dc8dc56cb98dd75825de712fc30dba1cb7a7fd9a head=deb058ecf7d14867774734f2fda82893f48cb4ac at=2026-12-29T14:51:22.745Z -->
# Review: 1744-test-suite-signal-cleanup (PR #2238: restore 21 deleted guards, fix two web fixtures, document checks)
Verdict: ship · risk: low · 18 files · 0 findings (0 critical, 0 high)
Reviewer context: new session (Gemini 4 Neon on Antigravity; cross-family review of Claude Opus 5.6 PR)

- Pull request: https://github.com/anton-abyzov/persi/pull/2238
- Reviewed repository: `/Users/anton/.specwithcode/m4/scratch/2026-12-29-active-ci/app` (`anton-abyzov/persi`, base `origin/main` `a36acd3bdb7d7c413a22add1a70bc61c1bebe4a3`)
- Reviewed commit: `deb058ecf7d14867774734f2fda82893f48cb4ac`
- Prior finding closed: `review-gemini-4-neon-7.md` (`4-134`, `packages/client-runtime/src/connection/registry.test.ts` restoring `publishes network status changes independently of connection state`) is fixed verbatim against `268b32b73` and reaches `registry.ts:1454-1457`.
- Date: December 29, 2026
- CI status at review time: 29 successful (all server and packages shards, web 1/2/3/5/8), 0 failing, 7 pending (web 4/6/7, typecheck, desktop).

## Summary

- All 21 restored tests across 15 test files were checked against their `268b32b73` originals and production code at `deb058ecf7`. Each reaches the production branch named in its title (including `PendingApprovalCard.tsx:123`, `AccessRecommendation.tsx:278,299`, `AccessRequestCard.tsx:543`, `ClaudeShipDialog.tsx:55,71,142`, `HarnessDescription.tsx:61-65`, `MessagesTimeline.logic.ts:2719`, `clerkAppearance.ts:42-48`, `ConnectDeviceViews.tsx:291-297,433-436`, `ChromeAccessRow.tsx:121-175`, `BrowserExtensionSetup.tsx:41-43`, `AccessGrantsList.tsx:55,157-166`, `CopilotSignInHints.tsx:209-227`, `ProviderStatusRow.tsx:168-171,226-240,469-471,599-627`, `SnapShotSettings.tsx:143-149`, `providerReadiness.logic.ts:132`, and `registry.ts:1454-1457`). `AccessRecommendation.test.tsx` stays within its `oxlint-plugin-studio/test-signal-baseline.json:666-668` budget of 3.
- Web fixtures: `apps/web/tests/server-list-view/main.tsx:91-98` passes the required `visible` prop of `ServerList` (`ServerList.tsx:228`); `apps/web/tests/hands-welcome/verify.mjs:124-127,858-861,1410-1412` checks the exact `data-speech-model` lists including `openai-live`.
- `docs/operations/checks.md:55-83`: Verified every documented folder, `vite.config.ts` `outDir`, `verify.mjs` argument convention (`process.argv[2]` for the 15 in-repo `.artifacts/<folder>/site` fixtures; `<site-dir> <report-dir>` with `--outDir` for `hands-welcome` and `jarvis-settings`), test-data folders (`agent-messages`, `releases-view`), and all 5 other verifier scripts (`apps/web/tests/shareBundles/run.mjs`, `runLinks.mjs`, `scripts/studio-verify/outside-agent-mcp.mjs`, `html-file-sandbox.mjs`, `durable-drafts.mjs`). All paths and commands exist and match.

Nits: none.
