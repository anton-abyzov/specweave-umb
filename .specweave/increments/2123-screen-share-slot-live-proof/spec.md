# Screen share slot priority live proof and follow-ups

## Problem

Increment `2090-screen-share-slot-priority` shipped host-arbitrated screen-share slot priority, proof-before-preemption, single-use signed takeover tokens, and honest viewer busy notices in Persi `v1.3.48` through `v1.3.50` (`anton-abyzov/persi` PR #2172, merge `172b67dd14f3193db9382e38a0578d77c572956c`, head `4da41d94f9875082e1eff9826e74cd348c6b2156`).

Its live two-machine viewer proof on a Linux target host (formerly `2090 AC-09` / `T-06`) was **not run and not waived** when `2090` was narrowed for closure under the practical rule on December 29, 2026, because `noAgentPath` (1490 `AC-16`), non-extractable WebCrypto P-256 device keys in browser storage, and `SCREEN_SHARE_VIEWING_REFUSAL` prevent any agent from clicking the viewer UI without human interaction. Seven fail-safe low-severity items deferred from `2090` Round 1 and Round 2 cross-family reviews (review records retained locally) also remain open: self-takeover relock preservation, remote-unlock hold wording, same-device `preempted`/`asking` wording, slow relock vs. `RELAY_FIRST_WORD_MS`, busy retries vs. `SCREEN_SHARE_RELAY_OPENS`, `ScreenViewerRun.tsx` takeover-token handoff and old-viewer `ended` decode test coverage, and `screenShareSession.logic.ts` file length (>1,500 lines).

## Scope

In:
- Human-clicked live two-machine proof on a Linux target host (using an unapproved viewer device and an approved viewer device, with no new persistent grant) verifying automatic preemption of an unapproved pending consent prompt by an approved device, and competing live views demonstrating honest `viewing` / **Take over** / `preempted` notices, with sanitized evidence saved under this increment's local `reports/`.
- Deferred fail-safe low-severity refinements and assessments from `2090` Round 1 and Round 2 cross-family reviews.

Out:
- Weakening consent rules, `noAgentPath` (1490 `AC-16`), non-extractable viewer keys, or `SCREEN_SHARE_VIEWING_REFUSAL`.
- Creating or widening any persistent screen-share grant on the Linux target host.
- Running separate lock/unlock/reboot tests on the Linux target host.

## Acceptance Criteria

- [ ] AC-01: Live two-machine proof on a Linux target host (with a human performing the clicks on the unapproved viewer device, the approved viewer device, and the Linux target host, without any agent touching the approved viewer's screen or adding persistent grants) demonstrates: (a) an unapproved viewer device holding an unanswered consent prompt is automatically preempted by an approved viewer device with zero strike; and (b) after closing the approved viewer's session and allowing the unapproved viewer once (`Allow once` at the unlocked Linux target host with local authentication and, if prompted for first use, the 6-digit code on the unapproved viewer; tier 0, no new grant) until the unapproved viewer shows the live picture, opening from the approved viewer shows the honest `viewing` notice with **Take over**, clicking **Take over** takes the approved viewer live, and the unapproved viewer shows `preempted`. Non-secret viewer screenshots (covering `viewing`, **Take over**, and `preempted`, since refused busy challengers are not audited in `screenShareSession.logic.ts:1250`) and sanitized `persi-screen-host` audit excerpts are saved in local `reports/live-proof.md`.
- [ ] AC-02: Taking over one's own live session preserves unlock state instead of running teardown relock, with unit coverage in `screenShareSlot.session.test.ts` (deferred from `2090` Round 2 review).
- [ ] AC-03: Remote-unlock hold (`lock.hasPending()`) displays distinct copy from active human consent approval (`"approving"`), and same-device contention for `preempted` (`screenViewer.logic.ts:1183`) and `asking` (`screenViewer.logic.ts:1195`) displays accurate copy rather than `"Another device"` (`viewing` already uses `"Another window or device"` at `:1189-1190`), with unit and notice tests in `screenViewer.logic.test.ts` and `ScreenViewerNotice.test.tsx`.
- [ ] AC-04: Remaining `2090` Round 1 low items are addressed or explicitly bounded: (a) slow relock teardown against the relay's 5-second `RELAY_FIRST_WORD_MS` deadline and repeated busy retries against the relay `SCREEN_SHARE_RELAY_OPENS` cooldown budget are mitigated with tests or documented as accepted bounds in local `reports/round1-lows.md`; (b) `ScreenViewerRun.tsx` takeover-token forwarding (`ScreenViewerRun.tsx:616`) and old-viewer decoding of the new `ended` fields (`busy`/`takeOver`) have direct test coverage or a documented rationale; and (c) extracting promotion logic out of `screenShareSession.logic.ts` (currently 2,033 lines at `50567e0938`, above the 1,500-line guideline) is completed or explicitly scoped.

## Approach

1. **Live two-machine proof (T-01, human-clicked, no new persistent grant):**
   Note: The desktop app refuses a second view of the same machine in the same or another window (`apps/desktop/src/screenShare/screenViewing.logic.ts:220-224`), so competing views must use two separate viewer devices rather than two tabs on one device. On Persi `>= v1.3.52` (which includes `2a57bee94c` / `2101`), each Mac screen open, including **Take over**, also prompts for Touch ID or the account password (`apps/desktop/src/ipc/methods/screenShare.ts:388`).
   - **Precondition:** The Linux target host must be unlocked (a locked host refuses an unapproved device outright at `screenShareConsent.logic.ts:270-271`).
   - **Step A (auto-preemption of unanswered prompt):**
     1. On the unapproved viewer device: open the Linux target host's screen in Persi (complete Touch ID / password if on `>= v1.3.52`) to trigger the consent prompt on the Linux target host (do not approve).
     2. On the approved viewer device (within the 60-second prompt window): open the Linux target host's screen (complete Touch ID / password if on `>= v1.3.52`), confirming the approved viewer goes live automatically and the unapproved viewer shows the request-preempted notice with zero cooldown strike.
   - **Step B (competing live views `viewing` / Take over / `preempted`, zero persistent grants added):**
     3. On the approved viewer device: close the Linux target host's screen view.
     4. On the unapproved viewer device: open the Linux target host's screen in Persi again (complete Touch ID / password if on `>= v1.3.52`).
     5. On the unlocked Linux target host: choose **Allow once** and complete the local authentication dialog (tier 0, no persistent grant stored). If the unapproved viewer has not previously completed a first use on the host, enter the 6-digit code shown on the host into the unapproved viewer (`screenShareConsent.logic.ts:141-150`). Wait until the unapproved viewer displays the live picture (opening from the approved viewer earlier would show `approving`, not `viewing`).
     6. On the approved viewer device: open the Linux target host's screen (complete Touch ID / password if on `>= v1.3.52`). Capture a screenshot of the `viewing` notice and **Take over** button (since busy refusals are not audited on the host), then click **Take over** (and complete Touch ID / password if prompted).
     7. Confirm the approved viewer goes live and the unapproved viewer shows the live `preempted` notice (capture screenshot on the unapproved viewer), then close the approved viewer's session.
   - Collect sanitized, non-secret `persi-screen-host` audit excerpts from the Linux target host and save evidence in local `reports/live-proof.md`.
2. **Deferred Round 1 and Round 2 fail-safe lows (T-02, agent-runnable):**
   - Update `screenShareSlot.logic.ts` and `screenShareSession.logic.ts` for self-takeover unlock preservation with tests in `screenShareSlot.session.test.ts`, and evaluate extracting promotion helpers to bring `screenShareSession.logic.ts` back toward the 1,500-line guideline.
   - Update `screenViewer.logic.ts` and `ScreenViewerNotice.test.tsx` + `screenViewer.logic.test.ts` for distinct remote-unlock hold copy and same-device wording across `preempted` and `asking`, plus `ScreenViewerRun.tsx` takeover-token handoff and old-viewer `ended` decode coverage.
   - Assess and resolve (or document bounds for) the two Round 1 relay/relock lows in `ScreenShareRelay.ts` / local `reports/round1-lows.md`.

## Tasks

### T-01 Run human-clicked live two-machine proof on Linux target host
- AC: AC-01 | Files: .specweave/increments/2123-screen-share-slot-live-proof/reports/live-proof.md | Test: Human clicks on unapproved viewer, approved viewer, and unlocked Linux target host (`Allow once` + local auth + 6-digit code if asked, no new grant) with non-secret viewer screenshots and sanitized `persi-screen-host` audit evidence saved in local `reports/live-proof.md`

### T-02 Implement deferred Round 1 and Round 2 fail-safe low refinements
- AC: AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/screenShare.slot.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareSlot.logic.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareSession.logic.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareSlot.session.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/screenViewer.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/ScreenViewerRun.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/screenViewer.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/ScreenViewerNotice.test.tsx, repositories/anton-abyzov/specwithcode/apps/server/src/screenShare/ScreenShareRelay.ts, repositories/anton-abyzov/specwithcode/apps/server/src/screenShare/ScreenShareRelay.test.ts, .specweave/increments/2123-screen-share-slot-live-proof/reports/round1-lows.md | Test: `vp test run packages/contracts/src/screenShare.slot.test.ts apps/desktop/src/screenShare/screenShareSlot.session.test.ts apps/web/src/components/screenShare/screenViewer.logic.test.ts apps/web/src/components/screenShare/ScreenViewerNotice.test.tsx apps/server/src/screenShare/ScreenShareRelay.test.ts`
