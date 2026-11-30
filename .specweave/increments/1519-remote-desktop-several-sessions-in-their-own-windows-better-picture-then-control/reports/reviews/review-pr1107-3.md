# Review of SpecWithCode PR #1107, increment 1519, round 3
Verdict: fix first
Reviewer context: GPT-6.2-Sol on Codex, reviewing Claude Opus 5.5's code in a fresh session.

Reviewed `95b637f21e3adf491e3c8b61537455b2018a0c48` against `main` at `daab97f1a91b5f5cb442a2485ce74f8c17c9c1bb`. The 36-file diff includes the key ordering, release handling and viewer backpressure from PR #1103. **Two verified findings: 0 critical, 1 high, 1 medium, 0 low.** [PR #1107](https://github.com/anton-abyzov/specwithcode/pull/1107) · [PR #1103](https://github.com/anton-abyzov/specwithcode/pull/1103)

## [high] native/screen-control/main.swift:569 A record already draining can keep typing after the host stops it for a lock

The helper reads the numbered command's cutoff once, before dispatching its events at `native/screen-control/main.swift:574`. The reader can then accept `typing_stop` and update the cutoff at `native/screen-control/main.swift:791–794` while that command is still running. The remaining events consult the current desktop lock at `native/screen-control/main.swift:469–471` and never read the cutoff again. If the host observes a lock after the first fragment and the Mac has unlocked by the next helper gate sample, the suffix can reach the app focused after unlock. The host's acknowledgment latch stops the next record but cannot take those posts back. The host sends the stop line from the picture lock path at `apps/desktop/src/screenShare/screenShareSession.logic.ts:835–842,1332–1333`.

Re-verified with the exact helper's queue, gate and input handlers. Quartz calls were replaced with a recorder. The probe posted the first fragment, processed the host's stop line through the real reader handler, and gave the next gate sample an unlocked desktop. The helper posted both fragments and returned `ok:true, posted:2`. The expected result was one post and `ok:false, posted:1`. Recheck the cutoff before each numbered press or text event, and let any held key from the posted prefix release. [Probe script](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1107-review-3/evidence/native-probe/script.swift) · [Probe log](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1107-review-3/evidence/native-probe.log)

## [medium] apps/desktop/src/screenShare/screenShareTyping.logic.ts:62 Numbered text accepts ordinary key pairs that bypass host held-key accounting

The host says numbered records accept text and paired Return or Tab events. The parser at `apps/desktop/src/screenShare/screenControl.logic.ts:171–185` accepts all supported physical key codes, and the numbered-record validator checks only that the adjacent down and up match. The numbered path posts that pair at `apps/desktop/src/screenShare/screenShareSession.logic.ts:1247` without updating `control.held`. A viewer that sends a numbered pair for a key it already holds can release the helper's copy early, leaving the host's held state out of sync. The shipped dialog generates only Return and Tab pairs. Restrict the numbered validator to those codes and preserve a key already held when a numbered pair arrives.

Re-verified with the exported host parser and validator. They accepted matching pairs for Enter, Tab and an ordinary letter through the same check used by the session. No input was posted. [Validator log](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1107-review-3/evidence/typing-validation.log)

## Round 2 verification

| Finding | Result at the reviewed head |
| --- | --- |
| Stop during Web Crypto | The exact-head client test pauses encryption while stopping. The peer receives an empty input record and then opens the following control record in order. |
| Queued record resumes after an observed lock | The helper drops a record still queued when it sees the lock or reads the host stop line. The host also refuses a late whole-record acknowledgment for a record that waited through a lock. The active-command race above remains. |
| Missed Option-up changes the next character into a physical key | The headless hook trace showed Command-up followed by the intended character. |
| Partly posted record shown as wholly refused | The helper returned a one-event prefix after a lock between events. Focused viewer tests confirmed that the prefix contributes to the displayed count. |

The cancellation probe separately observed two AES-GCM calls under the same key and counter-derived nonce at `packages/shared/src/screenShareChannel.ts:752–756`. At the wire boundary, the peer received only the replacement and opened the following record in order. [Sealer probe log](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1107-review-3/evidence/sealer-cancellation.log)

## Checks

| Check | Result |
| --- | --- |
| Export and diff | All 36 changed files matched Git. `git diff --check` passed. The longest changed file had 1,434 lines. |
| Focused desktop, web and shared tests | 33 files, 459 tests passed. Includes key and button releases over the host rate limit and viewer backpressure. |
| Native gate suite | Helper compiled. 209 of 209 tests passed. |
| Built browser fixture | 70 checks passed headlessly. |
| Independent Swift probe | Five control cases passed. The active-command lock case reproduced the high finding. |

All native posting in the independent probe was simulated. The accepted limits remain those documented for missed key releases, network bunching, the viewer inbound queue and live Mac verification of Unicode posting, secure fields, IME, dead keys and input-source changes. [Exact-head comparison](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1107-review-3/evidence/exact-head.log) · [Focused log](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1107-review-3/evidence/focused.log) · [Native log](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1107-review-3/evidence/native.log) · [Browser receipt](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1107-review-3/evidence/fixture/receipt.json)

![Type text progress in the headless fixture](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1107-review-3/evidence/fixture/control-text-typed.png)

## Response (fixed in `ebf9d14a0`)

- **[high] Mid-command `typing_stop`:** fixed. The helper now reads the cutoff before every event of a numbered command (`TypedCommand.take(_:allowed:takenBack:)` in `native/screen-control/Gate.swift`, called from `handleInput` in `main.swift` with the command's line). After a stop, no further press or text goes, a key the posted prefix pressed still goes up, and `input_done` reports `ok:false` with the prefix count. A new gate test covers it, and Swift passes 213 of 213. The reviewer's own probe, rebuilt against the fixed helper, now gives `posts=["first"], ok=false, posted=1`: `/Users/anton/.specwithcode/m4/scratch/2026-11-30-1519-workers/keys-text-evidence/pr-b-r3/native-probe.log`.
- **[medium] Numbered key pairs:** fixed both ways. `isTypingEvents` now accepts only `Enter` and `Tab` pairs; any other key ends the session as a protocol error. The host refuses a numbered record out loud, posting nothing, when its Return or Tab would let go of the same key held by other input. Two session tests cover this, and the held-key one fails without the fix. Result: 460 tests.
- **Sealer nonce note:** the discarded ciphertext from `sealRevocable` never leaves the viewer; only the replacement goes on the wire under that counter. So no two ciphertexts under one nonce reach the peer. Kept as is, and documented here.
- The headless fixture passes 70 checks at `ebf9d14a0`.
