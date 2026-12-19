<!-- specweave review: reviewer=claude-opus-5-5 model=claude-opus-5-5 family=claude author=claude depth=standard repo=repositories/anton-abyzov/specwithcode base=d7baca2b3c8ff0acac836a972113bbd164aaf741 head=d5c911045659334caca557748eeac78b73750a0d at=2026-11-30T17:25:04.899Z -->
# Review: 1519 T-12, PR #1100 round 1 (viewer name on the controlled Mac)
Verdict: fix first · risk: medium · 16 files · 3 findings (1 high, 2 low)
Reviewer context: new session, Claude Opus 5.5 on Claude. Per the brief the code was written by GPT-6.2 Astra (OpenAI), which makes this the cross-family review.

Reviewed commit: `d5c911045659334caca557748eeac78b73750a0d` (branch `screen-share-viewer-name`), `git diff origin/main...d5c911045`, read-only checkout `local-evidence/t12-viewer-name`. Scratch logs: `local-evidence/2026-11-30-pr1100-review`.

Security result: no security finding at medium or above. The one blocking finding is a red typecheck gate.

## [high] apps/web/src/components/screenShare/viewerVouch.logic.test.ts:68 web typecheck fails on `Promise.withResolvers`

`apps/web/tsconfig.json:10` sets `"lib": ["ES2023", "DOM", "DOM.Iterable"]`, and `Promise.withResolvers` is ES2024. The new test calls it at lines 68 and 69. The package's own typecheck (`tsc --noEmit` in `apps/web`, tsc `7.0.2+effect-tsgo.0.46.1`) exits 1 with exactly these two errors:

```
src/components/screenShare/viewerVouch.logic.test.ts(68,29): error TS2550: Property 'withResolvers' does not exist on type 'PromiseConstructor'. Do you need to change your target library? Try changing the 'lib' compiler option to 'es2024' or later.
src/components/screenShare/viewerVouch.logic.test.ts(69,32): error TS2550: Property 'withResolvers' does not exist on type 'PromiseConstructor'. Do you need to change your target library? Try changing the 'lib' compiler option to 'es2024' or later.
```

Neither is in `scripts/studio-verify/typecheck-baseline.txt`. The repository's own gate fails on them: `bash scripts/studio-verify/typecheck-gate.sh --package apps/web` printed `new: apps/web/src/components/screenShare/viewerVouch.logic.test.ts TS2550 (+2)` and `Typecheck gate: 1 packages, 2 new diagnostics, FAILED` (exit 1). `PR Gate (typecheck)` on GitHub was still pending for `d5c911045` when this was written, so it is expected to go red on these lines. The test itself passes under the runner (7 of 7), which is why it was missed. Fix: build the two deferreds with `new Promise<void>((resolve) => { ... })`, as the "times out during signing" test in the same file already does. Logs: `tsc-web-script.log`, `gate-web.log`, `gate-web/apps__web.log`.

## [low] apps/desktop/src/screenShare/screenShareWindows.logic.ts:37 a claimed name can close its own quotes in the banner

`displayName` (line 21) strips control and bidi characters and caps at 60 characters, and `escapeHtml` (line 17) makes the claim inert HTML. But `"` is escaped to `&#34;`, which still renders as a visible quote. A stand-in device that calls itself `M5" (Office Mac, ID Q4MX` produces a banner reading `A Mac, calls itself "M5" (Office Mac, ID Q4MX" (ID VEE7) is viewing this screen`, which imitates the linked-machine form `M5 (Office Mac, ID Q4MX)` (line 43). Impact is limited: only an already approved device reaches the banner, the approved label still leads the line, the real ID still follows, and nothing is authorized on the claim (`standIn` and the machine link are read by no decision; checked with `grep -rn standIn`). Fix: drop `"` (and the typographic quotes) from the claim before quoting, or show it in a separate element rather than inline in the sentence.

## [low, plausible] apps/web/src/components/screenShare/screenShareBrowser.ts:189 every machine request now waits up to 6 s for a prepared connection

`requestMachine` now waits on `waitForViewerValue` (up to `VIEWER_VOUCH_TIMEOUT_MS`, `viewerVouch.logic.ts:20`) before sending, where it used to answer `unreachable` at once. It is shared by `readMachineReadiness` (line 331) and `askMachineToSetUp` (line 343), so a readiness check to a machine with no prepared connection now takes 6 s before the same `unreachable`, and up to 12 s with the request's own 6 s timeout. Likewise `primary` (line 252) now waits 6 s in a desktop window that never gets a primary environment, where it used to skip at once, delaying every view by 6 s. Consent is unaffected in both cases (the view opens as before and the host decides from its own records); this is latency only. Read from the code, not demonstrated in a running app. Fix: pass the wait only from the announce path, or keep the immediate read for the other callers.

## Focus questions, answered

- **Spoofing and authorization.** The claim changes nothing about who is authorized: `personDeviceOf` (`apps/server/src/auth/personDevice.ts:122-128`) keeps the approved label and key; `standIn` comes only from the approved list's `named === false` (line 147), passes as `Schema.Literal(true)` (`packages/contracts/src/screenShare.ts:427`) and is accepted on the desktop only as `=== true` (`ScreenShareHost.ts:84`). The claim is shown only when `standIn && !machine && claimedLabel` (`screenShareSession.logic.ts:1103`), always after the approved label and inside "calls itself". It is escaped and capped at 60 characters where shown; the host log (`ScreenShareHttp.ts:382-386`) records only the short ID, kind and an enum `machineLink`, never the name. Quote breakout is the low finding above.
- **Vouch-then-link.** The PR changes only the test for this path; `windowVouchHttp.ts` and `ConnectDeviceTrust.linkMachine` are unchanged from `main`. The link requires an authenticated session of an approved device (`windowVouchHttp.ts:115-117`; a pending device is not on `devices` and is refused, and `linkMachine` returns false for a key not on `devices`, `ConnectDeviceTrust.ts:1128-1129`), a vouch whose `window` equals that device's own thumbprint and `aud` this machine (`windowVouchHttp.ts:125-130`), signed by a machine this host names (line 136) with the key its live, unrevoked worker grant is bound to (lines 151-165). Signing needs the signing machine's own app (line 77). `linkMachine` does replace an existing different link (line 1131-1139, pre-existing), but only with a vouch from another of the owner's machines that this host already trusts as a worker, delivered by the device itself; it does not touch the approval. No bypass of a pending approval found.
- **Six-second wait.** `announceViewerMachine` never rejects (`viewerVouch.logic.ts:69-76`); on timeout it resolves `timed_out` and aborts the outstanding requests, and the "late signature" test shows nothing is delivered after it. The client ignores the result and opens the socket as before (`screenShareClient.ts:135`). The result never reaches the host, and the host decides naming from its own records at socket open (`ScreenShareHttp.ts:237-238`), so a failed or timed-out announcement leaves the device as its stand-in and the prompt and grants unchanged. A deliver that lands after the abort can still link for the next view, which only names the device.
- **Secrets in receipts and logs.** The receipt adds `announce: { outcome, step }`, two literal unions (`packages/contracts/src/screenShare.ts:844-848`). The renderer logs the same object (`screenShareBrowser.ts:277`). The vouch token, keys and thumbprints are not logged or written.
- **Public repository.** No personal paths, account names or new machine names in added lines; "M5" in tests was already used on `main` (25 times in `screenShareViewerName.session.test.ts`).
- **Banner start time.** `goLive` now takes `startedAt` from `bannerView` (`session.startedAt ?? now()`, `screenShareSession.logic.ts:1106`) instead of `now()`. Its three callers (lines 557, 675, 708) run once each from pre-live phases, and `session.startedAt` is set only inside `goLive` (line 789), after the banner, so the value is still `now()` at go-live.
- **File size.** `screenShareSession.logic.ts` is 1,416 lines here; a trial merge with #1099's head `24fc2d109` is clean and gives 1,492, under 1,500 with 8 lines to spare.

## Checks run

- `vp test run` on the 6 changed test files: 86 of 86 passed (`test-web.log`, `test-rest.log`).
- Typecheck: `apps/desktop` clean; `apps/web` 2 new errors (the high finding), confirmed by the repository's typecheck gate; `apps/server` 35 diagnostics under the plain TypeScript compiler, all Effect language-service codes (TS377023 to TS377069) in 24 files this PR does not touch, none a type error from the contract change (`tsc-server.log`).

Nits: the comment "Subscribe until the primary ID or a prepared connection appears" (`viewerVouch.logic.ts:9`) omits that it gives up after 6 s and returns null.
