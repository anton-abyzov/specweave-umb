<!-- specweave review: reviewer=gpt-6.2-sol model=gpt-6.2-sol family=openai author=claude depth=standard repo=repositories/anton-abyzov/specwithcode base=8ccd6afb69d56ec9d02e18a0f911431ff635bb5e head=b009e936fcd4bd6444837c483db7e9b42713dd8c at=2026-11-30T19:54:14.361Z -->
# Review of SpecWithCode PR #1107, increment 1519, round 2
Verdict: fix first
Reviewer context: GPT-6.2-Sol on Codex, reviewing code written by Claude Opus 5.5 in a fresh session.

Reviewed `b009e936fcd4bd6444837c483db7e9b42713dd8c` against `8ccd6afb69d56ec9d02e18a0f911431ff635bb5e`, including the commits from #1103. Checked the round-one changes from `1b450ffab` first. The 34-file slice has **4 verified findings (0 critical, 2 high, 2 medium, 0 low)**. [PR #1107](https://github.com/anton-abyzov/specwithcode/pull/1107)

## [high] apps/web/src/components/screenShare/screenShareClient.ts:366 Stop can still send a record that has not reached the socket

The run checks `typingStopped` before it calls `step` at line 246. The send effect then waits for Web Crypto and writes to the socket at line 373 with no further cancellation check. If the owner clicks Stop or Close during that wait, the record leaves after the action even though the socket held no bytes for it when the action occurred. This is a separate timing window from round one's frame-draw backlog, which now cancels correctly.

Re-verified using the real sealed viewer session and its peer. The probe paused the encryption promise after the cancellation check, called the same run and session stop methods used by `ScreenViewerTypeText.tsx:89–103`, and verified the socket had sent nothing. When encryption resumed, the peer decrypted the delayed text. Cancellation has to cover the socket write while preserving the contiguous wire counter in `packages/shared/src/screenShareChannel.ts:694–695,755–760`. [Viewer probe and log](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1107-review-2/review-evidence/viewer-probes.test.ts) · [Test log](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1107-review-2/review-evidence/probes.log)

## [high] native/screen-control/main.swift:815 An admitted record can resume typing after a lock the helper observed

The host forwards an admitted record immediately at `apps/desktop/src/screenShare/screenShareSession.logic.ts:1243–1245`. A later lock stops new admissions, but `apps/desktop/src/screenShare/screenShareTyping.logic.ts:103–114` keeps the admitted record waiting for the helper and will still relay its success. The helper's queue remembers when each record arrived. If the helper reports a lock and the Mac unlocks before the already queued command drains within its freshness window, the new gate read sees an unlocked desktop and posts the old run's text. The docs say that a lock stops the rest of the run for good, including across unlock.

Re-verified at both boundaries. The host session probe admitted one record, processed the lock and unlock, relayed the pending record's success, and refused the next record in the same run. A scratch Swift harness ran the exact queue, gate and input handlers with controlled lock readings and Quartz posting replaced by a recorder. It queued a command while unlocked, observed a lock through `block(fresh: true)`, then drained after the simulated unlock. It reached `postText` and returned `input_done ok:true`. The native queue needs to invalidate numbered work across a lock transition it observes. [Host probe](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1107-review-2/review-evidence/host-probes.test.ts) · [Swift probe](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1107-review-2/review-evidence/native-probe/main.swift) · [Native probe log](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1107-review-2/review-evidence/native-probe.log)

## [medium] apps/web/src/components/screenShare/useScreenControlInput.ts:229 A missed Option release sends the next printable character as a physical key

The hook decides whether a printable key goes as text before it reconciles the current browser flags. When the Option release from Option+Tab never reaches the viewer, its chord still reports Command held at line 229. The next printable event reports both modifiers up. Reconciliation at line 269 ends the chord and queues Command up, but the hook has already selected the physical-key path. On a target layout that maps the physical key to a different character, the next keystroke can type that character in place of the one supplied by the viewer.

Re-verified headlessly with the actual hook. An unmodified `KeyQ` whose browser key is `й` emits `text:й` normally. With a synthetic missed Option-up after the app-switch chord, that same key instead emits remote Command up followed by `KeyQ:down` and `KeyQ:up`, with no text event. The normal round-one case with Option still held correctly emits physical Q under Command. Reconcile the modifier state before selecting the character or shortcut path. [Headless probe](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1107-review-2/review-evidence/characters-headless.mjs) · [Record trace](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1107-review-2/review-evidence/characters-headless.log)

## [medium] apps/web/src/components/screenShare/ScreenViewerTypeText.tsx:119 A partly posted record is described as entirely refused

The helper checks the lock before each text event at `native/screen-control/main.swift:532–539`. A leading event can reach the posting call and the next can be refused. The single Boolean reply at line 567 makes `screenViewerText.logic.ts:295–300` count zero from that record. The dialog then says the Mac refused the rest, including the part that had already reached the posting call. An owner using the displayed count to decide where to resume can start at the wrong place.

Re-verified with the native harness. The first fragment reached the posting call, a lock refused the second, and the third stayed refused even after a fresh unlocked reading. The helper returned only `ok:false`. The real sealed viewer probe delivered that reply for a four-event record and got `stopped` with zero characters. Show the count as the confirmed prefix and identify the final record as potentially partial, or carry the executed prefix in the acknowledgment. [Native probe log](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1107-review-2/review-evidence/native-probe.log) · [Viewer probe](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1107-review-2/review-evidence/viewer-probes.test.ts)

## Verification

| Check | Result |
| --- | --- |
| Exact export and diff hygiene | 34 changed files byte-matched against Git. `git diff --check` passed. Longest changed file was 1,427 lines. |
| Focused desktop, web and contracts | 118 files, 1,616 tests passed. Includes held key and button releases after rate saturation. |
| `bash native/screen-control/test.sh` | Helper compiled. 200 of 200 gate tests passed. |
| Built browser fixture | 69 headless checks passed. Includes move and key order, composition suppression, mixed helper capability, and lock and Stop dialog paths. |
| Adapted round-one probes and additional cases | 10 targeted tests plus the independent headless keyboard and instrumented Swift probes. |

The original draw-queue Stop case, refused socket write, saturated input rate, helper lock before viewer send, composed grapheme, active Option+Tab chord, and older-helper negotiation passed their updated probes. The timeout probe sent one record, isolated the late acknowledgment from the next run and never retried the uncertain record. All browser checks ran headless. No live sharing or lock-screen capture was exercised. Findings at the native posting boundary use controlled lock readings with Quartz posts replaced by a recorder. The two accepted release limits were excluded from the findings. [Exact-head comparison](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1107-review-2/review-evidence/exact-head.log) · [Focused suite](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1107-review-2/review-evidence/focused.log) · [Native suite](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1107-review-2/review-evidence/native.log) · [Browser receipt](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1107-review-2/review-evidence/fixture/receipt.json) · [Independent test log](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1107-review-2/review-evidence/probes.log)

![Type text progress in the headless fixture](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1107-review-2/review-evidence/fixture/control-text-typed.png)
