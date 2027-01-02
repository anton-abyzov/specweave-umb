# Screen share slot priority and honest busy notices

## Problem

An unapproved device waiting for local consent can lock an already-approved full-permission device out of viewing a Mac or Linux machine for up to 60 seconds, and the viewer displays an ambiguous notice (`"<machine> is already being viewed, or someone there is being asked. Try again in a moment."`) with no explanation of what is holding the slot and no Take over action when another device is viewing.

**Observed live incident on a Linux host (December 28, 2026, 8:20-8:22 AM EST; raw diagnostic capture retained locally):**

- An unapproved viewer device (zero grants on the Linux host) opened `GET /api/screen-share/view` at `08:20:57 AM EST` and held the 60-second consent prompt until `prompt_timeout` at `08:21:58 AM EST`.
- During that window, an approved viewer device (holding `view`, `control`, `unlock`, and `login` grants on the Linux host) tried three times (`08:21:22`, `08:21:25`, `08:21:43 AM EST`). `ScreenShareRelay` immediately rejected every attempt (`503` in `89-133 ms`, `{ refused: "busy" }`) because `ScreenShareRelay.openViewer` blocks whenever `host.status.busy || this.sessions.size > 0`, before `persi-screen-host` ever saw the approved device.
- Once the unapproved device's prompt timed out, the approved device reconnected at `08:22:57 AM EST` without a prompt (`allowed_by_grant`). Nothing was stale.

## Scope

In:
- Backward-compatible contract and handshake support for host-arbitrated slot priority, sealed busy details (`viewing`, `asking`, `approving`, `preempted`), and single-use cryptographically authenticated takeover tokens (`takeOver` in sealed `ended` state; signed `to` claim in `proof` JWS).
- Bounded concurrent challenger forwarding in `ScreenShareRelay` gated on `host.status.arbitrates === true` (preserving single-slot behavior for older hosts and per-device caps + rate limits against slot starvation).
- Shared Mac and Linux host arbitration in `ScreenShareSessions` + `screenShareSlot.logic.ts` enforcing cryptographic proof before any preemption, protecting active local approval (`authenticating`, `code`) and local blocks (`viewerBusy`/Jarvis, `updateFences`, `teardowns`, `lock.hasPending()`), serializing promotion across `controlGone()`, and rechecking grants/fences after awaits.
- Honest viewer notices and one-click **Take over** action in `apps/web/src/components/screenShare/` replacing the ambiguous `"already being viewed, or someone there is being asked"` copy while staying backward-compatible with older hosts and viewers.
- Unit/session tests across contracts, shared handshake, server relay, desktop/Linux host, and web viewer, plus isolated in-process real-crypto E2E verification (log retained locally; this increment's `reports/` are kept local under `.gitignore`).

Out:
- Changing consent rules (unapproved devices still ask for local approval and never bypass consent).
- Live two-machine viewer proof on the Linux host (formerly `AC-09` / `T-06`): **not run and not waived**, moved on December 29, 2026 to named follow-up `2123-screen-share-slot-live-proof` (`.specweave/increments/2123-screen-share-slot-live-proof/spec.md`).
- Adding `viewerBusy` / `admitViewer` Jarvis exclusion to Linux `persi-screen-host` (Linux system host does not currently expose Jarvis live-control exclusion; tracked separately if needed).
- Running separate lock/unlock/reboot tests on the Linux host.

## Acceptance Criteria

- [x] AC-01: When an unapproved device holds an unanswered consent prompt (`hello`, `proof`, or `prompt`) on Mac or Linux and an approved device (`!firstUse && hasGrant`) completes cryptographic `proof`, the host automatically preempts the unanswered prompt, hides the prompt window, notifies the displaced device with sealed `{ phase: "ended", reason: "busy", busy: "preempted" }` without adding a cooldown strike, and takes the approved device live.
- [x] AC-02: No preemption or slot disclosure occurs before `acceptScreenShareProof` succeeds on the host; a forged `open`, bad signature, wrong device key, or incomplete handshake from a challenger never disrupts the incumbent session, prompt, banner, capture, or control.
- [x] AC-03: Active human confirmation (`authenticating`, `code`) and local blocks (`viewerBusy`/Jarvis, `updateFences`, `teardowns`, `lock.hasPending()`) are never preempted; challengers while `authenticating`/`code` receive sealed `busy: "approving"`, and unapproved challengers while a prompt is open receive sealed `busy: "asking"`.
- [x] AC-04: While a healthy session is `live`, unapproved challengers and lower-tier challengers (`view`-only against a `control`-granted incumbent) receive sealed `busy: "viewing"` with no `takeOver` token; approved challengers with equal or higher tier (`control >= control/view/once`, `view >= view/once`; `unlock`/`login` confer capabilities, not extra priority) receive sealed `busy: "viewing"` plus a single-use `takeOver` token bound to `(incumbent.sid, challenger.thumbprint)` and 60s expiry.
- [x] AC-05: Reconnecting with a valid `takeOver` token signed inside the `proof` JWS (`to`) cleanly ends the bound live incumbent with sealed `busy: "preempted"`, awaits `controlGone()` (helper teardown + pending unlock/relock verification), rechecks grants and local fences, acquires `admitViewer()`, and takes the challenger live; expired, replayed, cross-device, or mismatched-incumbent tokens never evict the incumbent.
- [x] AC-06: Stale live sessions past `SCREEN_SHARE_SILENCE_MS` (120s, preserving 20s heartbeats with no false eviction) are reaped on challenger arrival so an eligible challenger is admitted immediately without waiting for the next frame tick.
- [x] AC-07: `ScreenShareRelay` forwards bounded concurrent challengers (max 4 total sessions, max 1 concurrent handshaking session per device) only when `host.status.arbitrates === true`, preserves single-slot refusal for older hosts, keeps rate limits and `noAgentPath.test.ts` invariants intact, and mixed old/new hosts and viewers degrade cleanly.
- [x] AC-08: Viewer UI replaces `"already being viewed, or someone there is being asked"` with distinct honest messages for `viewing` (with primary **Take over** button when `takeOver` is present), `asking`, `approving`, `preempted`, and a plain fallback `"{machine} is busy right now. Try again in a moment."` when talking to older hosts or local fences.

### Moved to follow-up `2123-screen-share-slot-live-proof` on December 29, 2026

This criterion was **not run and is not waived**. It moves out of `2090` into the named follow-up `2123-screen-share-slot-live-proof` (`.specweave/increments/2123-screen-share-slot-live-proof/spec.md`). Note on wording: host/device labels are generalized for public publication, and while the original `2090` wording barred touching the approved viewer's screen at all, the moved follow-up `AC-01` explicitly permits human clicks while still barring any agent from touching that screen. The original live-proof requirement is preserved unwaived:

| Criterion | Wording | State when it moved | Now in |
|---|---|---|---|
| AC-09 | Live proof on a Linux target host (human clicks allowed; no agent touching the approved viewer machine's screen) demonstrates an unapproved device holding a consent prompt being automatically preempted by an approved device, and two competing views demonstrating honest `viewing` / **Take over** / `preempted` behavior, with evidence saved in the increment's local `reports/`. | **Not run, and not waived.** No agent can click the viewer UI because of `noAgentPath` (1490 `AC-16`), the approved viewer's non-extractable WebCrypto P-256 device key, and `SCREEN_SHARE_VIEWING_REFUSAL`. Isolated in-process real-crypto E2E verification (retained locally) does not substitute for live proof. | `2123-screen-share-slot-live-proof` AC-01 (`.specweave/increments/2123-screen-share-slot-live-proof/spec.md`) |

### Narrowed closure record (December 29, 2026)

Prepared under Anton's December 29, 2026 practical closure direction (Option 2: close shipped `AC-01`..`AC-08` scope with unrun live `AC-09` recorded honestly in a named follow-up). Zero security requirements are waived. Detailed operational logs, verification logs, review files, and in-process E2E logs are retained locally (this increment's `reports/` are kept local under `.gitignore`).

| Criterion | Status | Evidence |
|---|---|---|
| AC-01 through AC-08 | Built, verified, shipped | Merged in `anton-abyzov/persi` PR #2172 (`172b67dd14`, branch head `4da41d94f9`), 38 passing CI checks across four workflow runs (`52315919929` with 33 passing + 8 skipped, `52315919889`, `52315919890`, `52315919901`), 3-round Claude Opus 5.6 code review (Round 3 on `dde3689994`, `ship`, 0C/0H/0M/0L; post-Round-3 commit `4da41d94f9` changed 2 files / 3 lines: a tier comment and a `retiredIcons` guard allowlist entry, with zero runtime code changes; review records retained locally), isolated in-process real-crypto E2E (2/2 passed, log retained locally), Connect relay deployed (`52344552294`), shipped in Persi `v1.3.48`, `v1.3.49`, and `v1.3.50`. Checked `origin/main` through `50567e0938` on December 29, 2026: `2a57bee94c` (`2101`) added pre-arbitration relay refusals, remote take-back routes (extending the `noAgentPath.test.ts` allowlist under `personDeviceOf`), session time-left fields, and Mac Touch ID/password checks at open while preserving all `2090` slot arbitration, consent, takeover-token, and busy-notice invariants; subsequent commits through `50567e0938` touched zero `screenShare` or `screenViewer` files. |
| AC-09 | Not run, not waived, moved to follow-up | Moved to named follow-up `2123-screen-share-slot-live-proof` (`.specweave/increments/2123-screen-share-slot-live-proof/spec.md`), alongside deferred fail-safe low items from `2090` Round 1 and Round 2 cross-family reviews (review and operational records retained locally). |

## Approach

1. **Contracts & handshake (`packages/contracts/src/screenShare.ts`, `packages/shared/src/screenShareChannel.ts`):**
   - Add optional `arbitrates: Schema.optionalKey(Schema.Boolean)` to `ScreenShareHostStatus`.
   - Add `ScreenShareBusyDetail` (`"viewing" | "asking" | "approving" | "preempted"`) and optional `busy: Schema.optionalKey(ScreenShareWord)` + `takeOver: Schema.optionalKey(Schema.String)` to the `ended` member of `ScreenShareSessionState` (leaving closed `reason` and `why` unions unchanged for full backward compatibility).
   - Add optional `takeOver?: string` to `answerScreenShareChallenge` (encoded as `to` in the signed JWS payload) and expose validated `takeOver?: string` on `ScreenShareSession` returned by `acceptScreenShareProof`.
2. **Server relay (`apps/server/src/screenShare/ScreenShareRelay.ts`):**
   - Retain `arbitrates: true` in `host.status` reconstruction.
   - When `host.status.arbitrates === true`, admit up to `SCREEN_SHARE_RELAY_MAX_CONCURRENT = 4` sessions with at most 1 handshaking session (`!hostSpoke`) per thumbprint (and max 2 total sessions per thumbprint), preserving existing `mayOpen` cooldown/rate limits and stage/life timers.
3. **Host arbitration (`apps/desktop/src/screenShare/screenShareSlot.logic.ts`, `screenShareSession.logic.ts`, `ScreenShareHost.ts`):**
   - Publish `arbitrates: true` from `ScreenShareHost.publishStatus()`.
   - Extract slot arbitration, tier ranking (`once = 0`, `view = 1`, `control = 2`), challenger cap (max 2 concurrent challengers, max 1 per thumbprint), and single-use `takeOver` token issuance/verification into `screenShareSlot.logic.ts` to keep `screenShareSession.logic.ts` slim and under control.
   - Run challenger `hello -> challenge -> proof` in an isolated challenger map without touching `this.session`, prompt, banner, capture, or control.
   - Post-proof, evaluate priority, serialize promotions through `this.promoting`, await `this.controlGone()` and incumbent viewer release, recheck grants/enabled/recording/fences/admitViewer/turnedAway, and promote cleanly.
4. **Web viewer (`apps/web/src/components/screenShare/screenViewer.logic.ts`, `screenShareClient.ts`, `ScreenViewer.tsx`, `ScreenViewerRun.tsx`, `screenViewerTone.logic.ts`):**
   - Carry `busy` and `takeOver` on the `ended` model state and thread `takeOver` through `ScreenViewerRun` -> `ScreenViewerSession` -> `answerScreenShareChallenge`.
   - Render distinct honest notices and the primary **Take over** action when `takeOver` is present.

**Risks & mitigations:**
- Relay `RELAY_FIRST_WORD_MS` (5s) after `proof`: refusals send sealed `ended` immediately; promotions await `controlGone()` which normally completes in <200ms, and any second challenger arriving during `this.promoting` is refused immediately with `busy: "viewing"`.
- Cross-version compatibility: all new fields are optional and closed literal unions (`ScreenShareEndReason`, `why`) are untouched; tests cover old host + new viewer and new host + old viewer.

## Decisions

### Asked
- none (Full access; sensible reversible defaults selected per user request and advisor review).

### Defaulted (change any before sw-do)
- D-01: Permission priority tiers -> `0 = unapproved/allowed_once` (unless live with a stored control grant), `1 = view grant`, `2 = control grant` (including a live `allowed_once` session holding a stored control grant); `unlock` and `login` grants confer lock/login capabilities rather than extra priority over `control` (reversible).
- D-02: Healthy active live viewer vs higher/equal-tier approved challenger -> explicit one-click **Take over** via single-use signed token bound to `(incumbent.sid, challenger.thumbprint)` rather than silent auto-eviction of a healthy live session; unanswered pending asks (`hello`, `proof`, `prompt`) auto-preempt immediately with zero clicks (reversible).
- D-03: Active human confirmation (`authenticating`, `code`) -> protected from preemption; challengers receive `busy: "approving"` (reversible).
- D-04: Stale session threshold -> preserve existing 20s heartbeat and 120s `SCREEN_SHARE_SILENCE_MS` (reaped immediately on challenger arrival if expired; authorized devices also have 1-click Take over anytime before 120s) to avoid false evictions on slow networks (reversible).

### Open
- none

## Tasks

### T-01 Contracts and authenticated takeover handshake
- AC: AC-02, AC-04, AC-05, AC-07 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/screenShare.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/screenShareChannel.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/screenShareChannel.test.ts | Test: `vp test run packages/shared/src/screenShareChannel.test.ts packages/contracts/src/screenShare.slot.test.ts`

### T-02 Relay bounded concurrent challengers gated on host arbitration
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/screenShare/ScreenShareRelay.ts, repositories/anton-abyzov/specwithcode/apps/server/src/screenShare/ScreenShareRelay.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/screenShare/noAgentPath.test.ts | Test: `vp test run apps/server/src/screenShare/ScreenShareRelay.test.ts apps/server/src/screenShare/noAgentPath.test.ts`

### T-03 Host slot arbitration, proof-before-preemption, and serialized promotion
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareSlot.logic.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareSession.logic.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareSessionState.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/ScreenShareHost.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/ScreenShareHost.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareSession.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareSlot.session.test.ts | Test: `vp test run apps/desktop/src/screenShare/ScreenShareHost.test.ts apps/desktop/src/screenShare/screenShareSession.logic.test.ts apps/desktop/src/screenShare/screenShareSlot.session.test.ts apps/desktop/src/screenShare/screenShareSecurity.session.test.ts apps/desktop/src/screenShare/screenShareImports.test.ts`

### T-04 Web viewer honest busy notices and one-click Take over action
- AC: AC-04, AC-05, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/screenViewer.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/screenViewerTone.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/screenShareClient.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/ScreenViewer.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/ScreenViewerRun.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/screenViewer.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/screenViewerTone.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/ScreenViewerNotice.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/screenShareClient.test.ts | Test: `vp test run apps/web/src/components/screenShare/screenViewer.logic.test.ts apps/web/src/components/screenShare/screenViewerTone.logic.test.ts apps/web/src/components/screenShare/ScreenViewerNotice.test.tsx apps/web/src/components/screenShare/screenShareClient.test.ts`

### T-05 Full checks, cross-family review, PR, and merge
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-06, AC-07, AC-08 | Files: repositories/anton-abyzov/specwithcode | Test: `specweave-studio checks run` + cross-family review + green required CI merged to `main`

### T-06 Live two-machine proof on Linux host
- AC: AC-09 | Files: .specweave/increments/2123-screen-share-slot-live-proof/spec.md | Test: Moved unrun (not waived) to named follow-up `2123-screen-share-slot-live-proof`
