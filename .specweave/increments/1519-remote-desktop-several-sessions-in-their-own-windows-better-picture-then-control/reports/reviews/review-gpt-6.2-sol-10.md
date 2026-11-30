<!-- specweave review: reviewer=gpt-6.2-sol model=gpt-6.2-sol family=openai author=claude depth=standard repo=repositories/anton-abyzov/specwithcode base=f2d58879ff271b08d83d838e011ef217e93f9a07 head=d902dd74c701b58c9dc6a39f0906b98354cf68ab at=2026-11-30T08:45:31.733Z -->
# Review of SpecWithCode PR #1095 for increment 1519, round 2
Verdict: ship
Reviewer context: GPT-6.2 Sol on Codex, fresh cross-family review of Claude Opus 5.5 at standard depth.

Reviewed `d902dd74c701b58c9dc6a39f0906b98354cf68ab` against `origin/main` at `f2d58879ff271b08d83d838e011ef217e93f9a07`. The PR diff covers 26 files. One medium finding remains.

## [medium] `apps/web/src/components/screenShare/screenViewerMeasure.logic.ts:120` times a press the host discarded during a display switch

When a viewer switches from display 1 to 2, it sends the switch request and continues accepting input for display 1 until the new live state arrives. A key batch can follow the switch on the same socket. The viewer queues and sends both in order and retains the timing sample. The host has already switched and discards the old-display key at `apps/desktop/src/screenShare/screenShareSession.logic.ts:1269`. The next accepted record, even a pointer move, advances the frame's input number. The measurement treats that number as acknowledgment of every earlier record and times the discarded key. The base already assumes contiguous acceptance. The round 1 transition-wide clear masked this display-switch case and also discarded valid samples.

I re-opened the viewer's switch and input rules at `apps/web/src/components/screenShare/screenViewer.logic.ts:554` and line 590 and ran the client queue, real record sealing, the host input handler with a stub helper, and the measurement at the reviewed head. After the switch, the host posted only the pointer move. The viewer's only latency sample was 1,950 ms for the discarded key. A follow-up should account for gaps in host acceptance while preserving samples already acknowledged across transitions. [Targeted reproduction](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1095-review-round-2/review-checks.mjs)

## Round 1 fixes

- Setup replies use the existing `nothing_missing` literal and send no notice for unsupported hosts. The contract matches the base byte for byte. I ran both schema versions against the reply and checked the relay regression test. An unsupported host is identified in fresh readiness data.
- The queue runs `apply` and `sendInput` through the same serialized reducer and awaits effects before handling the next event. Its callback removes only the timed number that got no input effect. The test confirms a 50 ms sample on the first frame acknowledging a press after control stops. The host-side discard case above remains. Production batches carry at most 64 bounded events and fit below the 64 KiB viewer record limit.
- Two frames 200 ms apart read 5.0 fps at the second frame. I ran the stats function against the original case.
- The resolved `invalid` IPC result goes to the retryable failure state. I exercised all three contract literals against the handler mapping and checked the retry remount.
- The unsendable-key line requires picture focus and is cleared by the keyboard callback on blur and control cleanup. I traced the hook, callback and render condition.

## Safety and verification

- Turning sharing on still requires local system authentication (`apps/desktop/src/screenShare/screenShareSession.logic.ts:581`). Capture checks the lock before and after taking a picture (`apps/desktop/src/screenShare/screenCapture.logic.ts:115`, line 122). Key presses still take a fresh gate read for secure input, system prompts, supported browsers and lock (`native/screen-control/Gate.swift:51`, `native/screen-control/main.swift:102`). The control request still checks a separate grant or prompts locally (`apps/desktop/src/screenShare/screenShareSession.logic.ts:1107`). Normal helper cleanup releases only what that helper held. The fresh recovery helper is the only caller that sets the rescue flag.
- Both viewer access and setup require an approved person device (`apps/server/src/screenShare/ScreenShareHttp.ts:217`, line 455). The viewer socket checks possession of the approved device key before asking the relay to open (`apps/server/src/screenShare/ScreenShareHttp.ts:345`). Focused tests passed for refusal of agent callers, slice-1 compatibility in both directions, and setup logging.
- Native helper build and 85 gate assertions passed. Desktop and server passed 269 tests across 22 files. Web passed 83 tests across seven files. `git diff --check` passed. The PR's [macOS helper CI job](https://github.com/anton-abyzov/specwithcode/actions/runs/46383644212/job/141728499356) passed on the reviewed SHA. The optional browser fixture, signed native input, physical lock and a live two-machine session were outside this run.
