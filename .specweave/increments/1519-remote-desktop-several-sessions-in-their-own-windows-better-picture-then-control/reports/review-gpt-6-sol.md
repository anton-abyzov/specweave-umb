<!-- specweave review: reviewer=gpt-6-sol model=gpt-6-sol family=openai author=unknown depth=standard repo=repositories/anton-abyzov/specwithcode base=c7ed3e1eb3b51f4c897c8f7c1cca59dd6cc3be48 head=683578dbd101378c80a7648d506bfe36288132b9 at=2026-11-29T01:16:10.567Z -->
# Review: 1519 Screen sharing readiness and setup ask
Verdict: ship

Reviewer context: fresh Codex session, GPT-6 Sol. Reviewed commit `683578dbd101378c80a7648d506bfe36288132b9` against `origin/main...screen-share-readiness`.

## [should-fix, medium] apps/web/src/components/screenShare/MachineScreenReadiness.tsx:100 stops checking after a refusal

An approved-device request can receive 403 while the Mac has not yet approved that device. If the person approves it later while the card stays mounted, `refused` remains true (line 107), and both the 30-second timer and focus handler return at line 100. The card keeps saying the device is unapproved and never shows the setup steps until it remounts. Keep a slow retry after a refusal, or retry once on focus; preserve a limit on repeat 403 requests.

The two POST routes check `authenticateHttpRequest` and `personDeviceOf` before `act` (`ScreenShareHttp.ts:445-463`); `EnvironmentAuth.ts:931-953` rejects cross-origin cookie POSTs. The readiness payload has bounded state fields (`ScreenShareRelay.ts:83-98`), and the ask returns only an outcome. A 404 from an old server maps to `old`, not `refused` (`screenShareBrowser.ts:251-254`). The macOS guidance at `screenShareReadiness.logic.ts:103-119` and `ScreenShareSettings.tsx:183-198,277-284` follows the toggle-first order and never advises removing Screen Recording.

Verification: `git diff --check origin/main...screen-share-readiness` passed. Focused server and desktop tests passed (33 tests); the web readiness logic tests passed (5 tests). No full suite was run for this read-only review.

Verdict: ship | Reviewed commit: `683578dbd101378c80a7648d506bfe36288132b9`.
