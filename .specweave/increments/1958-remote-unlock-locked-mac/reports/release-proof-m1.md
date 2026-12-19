# Persi remote unlock release evidence

On December 19, 2026, GitHub published [Persi v1.3.11](https://github.com/anton-abyzov/persi/releases/tag/v1.3.11) at 3:17:42 a.m. EST. This is the first published version containing the final merge from [#1876](https://github.com/anton-abyzov/persi/pull/1876).

## Release and package verification on M5

The read-only command `bash scripts/release/request-release.sh --released 6efd33b851a785b804b25a457e757309d5d7f967` exited 0.

```text
6efd33b851a785b804b25a457e757309d5d7f967 is released in v1.3.11
```

GitHub's [comparison with the tag](https://github.com/anton-abyzov/persi/compare/6efd33b851a785b804b25a457e757309d5d7f967...v1.3.11) confirms that the merge is an ancestor of tag commit `2ac073960a21435fe54940fa45c2f9f9850666fc`. None of the five later commits changed the screen control or screen sharing files.

| Item | Evidence |
|---|---|
| ARM64 release | The [ZIP](https://github.com/anton-abyzov/persi/releases/download/v1.3.11/Persi-1.3.11-arm64.zip) and [disk image](https://github.com/anton-abyzov/persi/releases/download/v1.3.11/Persi-1.3.11-arm64.dmg) were published. The downloaded ZIP contains 186,216,726 bytes. Its SHA-256 matched the release asset digest `178eb9fbd4d481a5011b9a5221f52c7bbdd60605ee2228d1c55cfa0fbe692391`. |
| Bundle | The ZIP's `Persi.app/Contents/Info.plist` reports version `1.3.11`. |
| Helper | The archive member `Persi.app/Contents/Resources/screen-control/studio-screen-control` has SHA-256 `1f8ef9b2bde22aa8e897eaa10a32db97b271138ff6429a16b0ba8a57941a8340`. |
| Signature | `codesign --verify --strict` passed. The signer was `Developer ID Application: EasyChamp, Inc. (NMCB2JZ7QG)`. The identifier is `studio-screen-control`. |
| Architecture | `lipo -archs` reported `arm64`. This package does not establish an Intel build. |

The [review and merge record](./review.md) names the reviewed application commit `e84437224143679506dffbef6f48d2d7acb29ea8`. SpecWeave's proof resolver found [22 successful GitHub checks](https://github.com/anton-abyzov/persi/actions/runs/50455493587/job/155686697015) for that clean application checkout and accepted them for both configured application commands.

## Packaged helper on M1

On December 19, 2026, the M1 worker independently downloaded the release and ran its signed helper directly in the logged-in session. The ZIP and helper SHA-256 values matched those on M5. The helper's signature passed verification and its team identifier was `NMCB2JZ7QG`. This was a separate run from the [Tier 1 spike](./lock-spike-m1.md).

I checked the worker's command results for the digests, process versions, protocol replies, exit status and final lock state. The visual observations below come from the worker. The images stayed on M1.

| Check | Evidence |
|---|---|
| Capability | The released helper reported `gate=3` and `trusted=true`. The screen capture probe succeeded in the test session. |
| State transitions | The helper reported unlocked at the start. Its explicit re-lock command succeeded and macOS reported locked. A fresh helper blocked earlier clients and reported `lock_screen` for the approved test configuration. |
| Refusals | The helper rejected malformed records and requests outside the eligible lock screen. It denied both tested actions and reported zero posted events for a numbered text command. |
| Field input | The worker observed no click effect while clicks were disabled and an empty field while lock-screen input was disabled. With input enabled, one harmless key produced a single bullet. The worker cleared it and dismissed the field without submitting it. |
| End state | Both locked-phase processes exited with code 0. The Mac remained locked and the failed-login count stayed at zero. |

## Proof limit

No password was entered or submitted. Only the owner can demonstrate sign-in from M5 and the return of live desktop control. The explicit lock command does not test automatic re-lock after an authenticated unlock. Live Electron capture could not be tested headlessly with the earlier app instance running and no permission to start another interactive session or drive screen sharing. The session capture probe does not prove the installed app's permissions.

The [native gate tests](./task-T-24.txt) passed 760 of 760 checks. These include simulated session or focus changes between characters, immediate erasure and refusal to submit after a change. They also cover switching users. Those cases were not induced on the live Mac. See the [reviewed assertions](https://github.com/anton-abyzov/persi/blob/e84437224143679506dffbef6f48d2d7acb29ea8/native/screen-control/GateTests.swift#L733-L756).

## Paired session remains unverified

After publication, the owner reported a disabled Request control button. The viewer was still running `1.3.2`, with the `1.3.11` download in the updater cache. Its running client lacks the lock-screen opt-in and Unlock panel. The matching-time session receipt indicates a successful machine-link announcement and no control. It does not identify the host or confirm any host grant.

The running M1 desktop and service were both `1.3.9`. That version [advertises gate 2](https://github.com/anton-abyzov/persi/blob/v1.3.9/native/screen-control/main.swift#L935). The update service reported a failed installation of `1.3.10` followed by a downloaded `1.3.11` held for a manual retry. The [updater](https://github.com/anton-abyzov/persi/blob/v1.3.9/scripts/studio-fleet/update_agent.py#L1322-L1329) can hold a newer download after an earlier failure. This evidence does not show that installation of `1.3.11` was attempted. Neither running endpoint could negotiate the feature.

The [compatibility and negotiation tests](./negotiation-e844372241.log) passed 74 checks across five files. An older viewer stays on its locked notice even with an upgraded host and all permissions. Existing control approvals carry no automatic Can unlock permission. No live device grant was read or changed.

**Paired acceptance remains open.** Both installed apps need to be running a supporting release. The owner must confirm the viewing device's permission on the host, authenticate privately and observe the live desktop and control resume. No update or restart was forced.

The live pair has yet to demonstrate the local Can unlock approval, capture by the installed Electron app, sign-in, the control banner within two seconds and automatic re-lock after a successful unlock. Test results and the direct helper check cannot establish those observations. The [original verification record](./verify-original.json) ties AC-83 to T-13, the direct helper check with this explicit proof limit.

## Update, December 19, 2026, 1:22 PM EST (after the owner updated the Macs)

On m1, read only (the existing m1 verifier thread): desktop app, open `app.asar`, installed bundle, helper and service all run **Persi 1.3.13**, a supporting build. The installed helper's SHA-256 is `65f2e048137a88aeded241b19d687d49399a56a13270f2d3de97fbcf212246ab` (gate 3; differs from the standalone 1.3.11 binary tested earlier). A 1.3.13 helper has run under the app since 1:13:47 PM EST, and m1's console session reads unlocked. 1.3.14 is staged, not active.

On M5: Persi 1.3.13 runs as the viewer. The viewer receipt log (`logs/screen-share-sessions.ndjson`) has no session newer than 3:37 AM EST, before m1 was updated; a receipt is written when a session ends.

Neither fact proves a remote unlock: m1 may have been unlocked at the machine. The owner's paired unlock from M5 followed by resumed control stays the one open proof limit under AC-83.
