<!-- specweave review: reviewer=gpt-6.2-sol model=gpt-6.2-sol family=openai author=claude depth=standard repo=repositories/anton-abyzov/specwithcode base=d3f7ac117c887bb22617fa03a40ba25be9e47b41 head=1b450ffab3f766066a548c079fe6af603dcf3512 at=2026-11-30T19:18:13.852Z -->
# Review of SpecWithCode PR #1107, increment 1519, round 1
Verdict: fix first
Reviewer context: fresh cross-family review by GPT-6.2-Sol (Codex) of Claude Opus 5.5 code.

Reviewed `1b450ffab3f766066a548c079fe6af603dcf3512` on `screen-share-keys-characters`, against `d3f7ac117c887bb22617fa03a40ba25be9e47b41`. The 28-file three-dot diff is the PR's own slice. The merge also brings in changes from the base and has no manual resolution. Risk is high. There are **5 verified findings (0 critical, 2 high, 3 medium, 0 low)**. This revision supersedes the initial record for the same head. [PR #1107](https://github.com/anton-abyzov/specwithcode/pull/1107)

## [high] apps/web/src/components/screenShare/ScreenViewerTypeText.tsx:150 Stop leaves unsent text in the viewer queue

Stop and Close only change the run state. `ScreenViewerRun.tsx:331-339` passes each record to the session without a cancellation check, and `screenShareClient.ts:181-195,219-220` queues the send behind other work. A slow picture draw can therefore hold the records until after the user clicks Stop.

Re-verified with the actual sealed viewer session and a deferred frame draw. At Stop, zero input records had left the viewer. Releasing the draw sent both queued records, totaling 160 UTF-16 units. The harness waits for drawing to start, then drains the session queue after releasing the draw and checks the two decrypted payloads. Make unsent records cancel at the session queue on Stop or Close. [Viewer probe log](local-evidence/probes.log)

## [high] apps/web/src/components/screenShare/screenViewerText.logic.ts:240 Type text can lose content and report success

The run counts text before sending it and marks the final record done immediately. The viewer callback treats a reducer send effect as a successful send (`screenShareClient.ts:181-195,255-263`), even if the browser socket declined it (`screenShareBrowser.ts:87-94`). The desktop then silently drops rate-limited records (`screenShareSession.logic.ts:1294-1315`), and the Swift helper silently drops a stale text command (`native/screen-control/main.swift:525-528,783-795`). The run can continue with a hole and report the complete original count.

Re-verified with the real host session and its rate limiter. It silently dropped an 80-unit record after other records used its input budget, then accepted the next four units when the window rolled over. The run reported all 84 typed. A steady Type text run sends about 20 records per second against the host's 120-record limit. The rate test exercised a shared budget already used by other records. A separate client probe had the socket decline the write without throwing. It reported 11 typed with no bytes sent and no drop callback. Report progress from the outcome that the host can confirm, and stop the run when a record is rejected or the outcome is unknown. [Host probe log](local-evidence/host-probes.log) · [Viewer probe log](local-evidence/probes.log)

The lock path also exposes the gap. `screenViewer.logic.ts:522-533` records the helper's lock and `screenViewer.logic.ts:725-728` checks the capture lock only. After the sealed session processed `control.blocked = "locked"` while capture still showed live, its mock peer decrypted one text record and the drop callback stayed silent. The native gate checks each post against the current lock, and this probe exercised no native posting. The helper's stale timer starts at helper receipt (`native/screen-control/main.swift:776,795`), so an older viewer record arriving after unlock can pass it if control and the display are still valid. Delivery after an actual unlock was not tested. Latch the helper's lock for the active run and reject its unsent records in the session. [Viewer probe log](local-evidence/probes.log)

## [medium] apps/web/src/components/screenShare/screenControlInput.logic.ts:154 Characters mode loses a composed letter supplied by the browser

A printable `KeyboardEvent.key` can contain a single character made from multiple code points even in NFC. For the UI Events example `ḍ̇` (`U+1E0D U+0307`), the check returns null. `useScreenControlInput.ts:229-269` then sends the physical KeyD pair, and the remote layout types its own result without the accents. This is independent of the documented limitation for IME commits in the non-editable picture, since the browser supplied the character as the key value. `docs/studio/screen-sharing.md:206-215` promises to use that value for the viewer's composed character. [W3C UI Events key values](https://www.w3.org/TR/uievents-key/#key-string)

Re-verified using the built fixture in headless Chromium. Dispatching KeyD with the normalized printable key produced only `KeyD:down` and `KeyD:up`. The unit probe confirms the grapheme count is one, the value is already NFC, and single-code-point `é` goes as text. The event was supplied synthetically. Occurrence on a stock layout remains unverified. Accept a printable grapheme within the wire limit and preserve the raw path for named keys and shortcuts. [Headless probe log](local-evidence/characters-headless.log) · [Viewer probe log](local-evidence/probes.log)

## [medium] apps/web/src/components/screenShare/useScreenControlInput.ts:229 Characters mode bypasses the Command held by the app-switcher chord

After Option+Tab, `screenControlInput.logic.ts:429-444` has released remote Option and pressed remote Command. The character branch checks the browser's physical Command flag, which is false, before the chord logic can handle a printable key. Following Option+Tab with Q while still holding Option can therefore send `œ` as text with empty flags instead of KeyQ under the remote Command. The remote switcher loses the Command+Q input used to quit the highlighted app.

Re-verified headlessly on the same input hook. The DOM KeyQ event had `altKey: true` and `metaKey: false`. The record sequence was Alt down/up, Meta down, Tab down/up, `text:œ`, then Meta up. It contained no KeyQ. Apply shortcut precedence using the chord's effective modifier state. [Headless probe log](local-evidence/characters-headless.log)

## [medium] apps/desktop/src/screenShare/screenShareSession.logic.ts:849 The desktop announces text when the running helper cannot post it

The live feature list includes `text` whenever desktop control dependencies exist. The host sends this list before it starts the helper on the control request (`screenShareSession.logic.ts:1261-1270,1285-1290`). The helper's `ready` line sets its `text` capability before the link is returned (`ScreenControlHelper.ts:163-176`), and the capability affects filtering at the pipe only (`ScreenControlHelper.ts:115-128`). A mixed build with a gate-2 helper from before this PR enables Characters and Type text, loses every character, and can still post Return or Tab. The case is narrower than the normal installed app, which bundles its helper.

Re-verified with the real host session and helper adapter and a fake child that omitted the flag. The host advertised `text`. From a record containing “hello” and Return, the pipe got only Return down/up. Tie the viewer-facing capability to the active helper and cover the mixed build in one end-to-end negotiation test. [Host probe log](local-evidence/host-probes.log)

## Evidence

| Check | Result |
|---|---|
| Focused desktop, web and contracts screen-share suites | 32 files, 404 tests passed |
| `bash native/screen-control/test.sh` | Helper compiled. 191 of 191 gate tests passed |
| Browser fixture built with `vp build --config apps/web/tests/screen-share/vite.config.ts` and verified with the export's Playwright Core 1.60.0 | 65 headless checks passed, including paced sends, an ordinary mid-run capture lock, and the old-host menu |
| Server no-agent-path suite | 8 of 8 passed |
| Diff hygiene and file lengths | `git diff --check` passed. Longest changed file was 1,496 lines. `DesktopWindow.ts` is outside this slice |
| Private helpers and probes | 6 targeted tests, 2 headless keyboard cases, and native inspection of unposted Quartz events and helper startup |

All checks ran on M5 in the exact Git export. A byte comparison against Git confirmed all 28 changed files and three related client files in the export, including the desktop testkit and session code. The host probe adds a fake-helper injection seam in a separate copy of the testkit under `review-evidence` and imports the tracked implementations. The worker's `verify.log` and `receipt.json` are byte-identical. The counts above are from the independent run. [Exact-head comparison](local-evidence/exact-head.log) · [Focused tests](local-evidence/focused.log) · [Native tests](local-evidence/native.log) · [Browser receipt](local-evidence/receipt.json) · [No-agent-path tests](local-evidence/no-agent-path.log)

![Type text dialog in the headless fixture](local-evidence/control-text-typed.png)

### Design and owner rules

- **Unicode and pacing.** The renderer keeps normal graphemes together, splits overlong ones at code-point boundaries, and uses at most four events per 50 ms record. The textarea cap is 10,000 UTF-16 units, and the conversion filters a lone half if truncation cuts a surrogate pair. The JS parser and Swift gate enforce the 20-unit event limit. A 20-unit event ending in an emoji round-tripped in an unposted Quartz event with zero flags. Foundation rejected JSON containing a lone surrogate. Quartz also stored 21 units in an unposted event, which does not establish what a receiving app would process. Chrome Remote Desktop uses zero flags too, sends graphemes individually via the session tap, and uses the Space virtual key. This PR uses the HID tap and key code 0 (A). Receiving-app behavior at that tap and at up to 1,600 units per second remains unverified. [Quartz log](local-evidence/quartz.log) · [Chrome Remote Desktop injector](https://chromium.googlesource.com/chromium/src/+/2ea4cd09beb47ca62bb96133aeb66494de766db2/remoting/host/input_injector_mac.cc)
- **D-02 and D-05.** Capture publishes a locked state without a frame (`screenShareSession.logic.ts:951-959`). The desktop requires a separate active control grant before forwarding input (`screenShareSession.logic.ts:1241-1259,1285-1305`). The native gate checks the lock before each Unicode pair and permits an ordinary key-up only for a held key (`native/screen-control/main.swift:518-528`, `native/screen-control/Gate.swift:102-118`). The lock queue finding is about a record leaving the viewer. No live screen, lock screen or native keyboard event was exercised.
- **D-17 and clipboard.** The Unicode path clears event flags. Return and Tab use real key events. The dialog disables picture input and opening it lets go of held keys (`ScreenViewerRun.tsx:299-302,343-351`, `useScreenControlInput.ts:274-277,294-297,322-343`). The text path reads the textarea only, with no Clipboard API or Pasteboard call. This matches the explicit-send interaction in Jump Desktop. The missed ordinary key-up and last-Command release limits were excluded as agreed.
- **Skew and layout.** The older full desktop stays on physical keys because the viewer filters by its announced flags. The older-viewer compatibility test decodes the newer controlling state with the pre-change decoder. The current helper reported its localized name and all 16 samples when started with `env -i` and no input. Live layout changes and real macOS dead-key or IME delivery were outside this review's live test boundary. [Helper startup log](local-evidence/input-source.log)
