# Persi Jarvis works on a busy Mac

## Problem

Persi Jarvis was unusable on December 24 to 26, 2026. Every voice request that needed the screen was refused before the model saw anything. The timing log and the macOS log show why:

1. Each look opened a new ScreenCaptureKit stream. On this Mac macOS needed 1.9 to 8.1 s to start one. Jarvis gave up at 3 s and queued the retry behind the stuck start.
2. A ChatGPT plan reading of 100% used counted as blocked, although OpenAI still answered.
3. Half-heard speech cancelled a running request. 16 of 66 logged requests ended that way, 12 of them with nothing done.
4. One late answer from the local server (over 10 s) or the helper (over 2 s) ended the whole session.
5. One unconfirmed input event ended the request. This happened 6 times in 66.
6. The settings page opened with about 47 controls.

Only 5 of 66 logged requests ended done with an action.

## Scope

In: the picture, the plan limit rule, speech handling, recovery from late answers, the settings page.

Out: the rules that ask before irreversible steps, stored permissions, sign-in, new paid services.

Added on December 26 after live tests on the real Mac: per-minute model limits, clicks and typing in Chrome, Safari, Numbers, Keynote and Spotify, and the answer at the end of a request (AC-09, AC-10).

## Acceptance Criteria

- [ ] AC-01: A look takes a screenshot instead of starting a stream. On a Mac where a stream start takes over 3 s, at least 24 of 25 looks with an ordinary app in front succeed, median under 1 s.
- [ ] AC-02: A plan reading of 100% used does not block Jarvis or plan voice when OpenAI says ordinary use is allowed and no paid credits can be spent. An explicit limit still blocks. Bought credits are never used.
- [ ] AC-03: A partial sentence never ends a running request. A repeat or filler keeps it. Stop words still act at once, on partial speech too. "Stop the music" with nothing running is handled as a request.
- [ ] AC-04: A late or missing permission answer posts nothing and is asked again. A late read-only helper answer fails alone. An explicit refusal, a revoke, or an action with no proof of released keys still ends the session.
- [ ] AC-05: An unconfirmed harmless step leads to a new look and the same deed is not repeated blindly. Approved, send, pay, delete and typed text steps keep today's stop.
- [ ] AC-06: With Persi full screen in front, a request reaches the app behind it when macOS takes up to 3.5 s to switch.
- [ ] AC-07: With Jarvis on and ready, the settings page shows 5 controls and one closed Advanced section. Opening the page saves nothing. Every saved choice, the consent text and the confirmations keep working.
- [ ] AC-08: On the released build, harmless real tasks by typed and spoken request reach the model and finish, with before and after numbers recorded. What still fails is named.
- [ ] AC-09: A model refused for its per-minute limit never ends a request while another model on the same plan can answer. No per-token spend. A saved model choice is kept.
- [ ] AC-10: On a real Mac, 17 harmless everyday tasks (Calculator, TextEdit, Finder, Maps, Chrome, Safari, YouTube, Spotify, Keynote, Numbers, a flight form) finish with GPT-6.2 Sol and with GPT-6.1 Terra. No approval is skipped before a send, a purchase, a delete or a sign-in.

## Approach

- One screenshot after another feeds the existing frame store (`ScreenshotFeed`), with the same filter, masking and before and after checks.
- The rules that ask before irreversible steps are not changed. Recovery applies only where the fixed rules already class a step as harmless.
- Settings are folded, not removed. No config field or version changes. One default changes: a new ChatGPT plan setup starts on GPT-6.2 Sol (D-03).

## Decisions

### Asked
- D-04 AC-10, December 27, 2026: Anton chose "Accept the result" on a decision card. The tasks finished with GPT-6.1 Terra selected, but GPT-6.2 Sol gave 49 of the 51 answers because Terra was over its per-minute limit. This covers AC-10 only. AC-06 (Persi full screen), typed AC-08 and spoken AC-08 stay open until proven in the installed app.
- D-05 AC-08 spoken, December 28, 2026: Anton answered "just release, skip this test!". The spoken part of AC-08 is skipped on his decision, not passed. Typed AC-08 and AC-06 stay open until checked in the installed app.

### Defaulted (change any before sw-do)
- D-01 GPT-Live chosen but Speak replies off: this Mac's own recognition hears, no paid session opens (reversible)
- D-02 An approval question stays up for 30 s instead of 8 s; no answer still means no (reversible)
- D-03 New ChatGPT plan setups start on GPT-6.2 Sol: Terra is refused after about 5 quick steps a minute, Sol after about 20. A saved choice stays as it is (reversible)

### Open
- none

## Tasks

### T-01 Picture from repeated screenshots, longer switch from Persi
- AC: AC-01, AC-06 | Files: [native/live-control/] | Test: [check.sh agent, check.sh streams, check.sh capture-soak 25]
### T-02 Plan limit rule and server checks
- AC: AC-02 | Files: [apps/server/src/liveAgent/] | Test: [codexPlan.test.ts, LiveAgentCodexVoice.test.ts]
### T-03 Speech that cancels, repeats or is dropped
- AC: AC-03 | Files: [packages/shared/src/liveAgent/voiceIntent.ts, apps/desktop/src/liveAgent/] | Test: [voiceIntent.test.ts, liveAgent.test.ts]
### T-04 Recovery from late answers and unconfirmed harmless steps
- AC: AC-04, AC-05 | Files: [apps/desktop/src/liveAgent/] | Test: [liveAgent.test.ts]
### T-05 Settings page
- AC: AC-07 | Files: [apps/web/src/components/settings/, docs/user/computer-use.md] | Test: [LiveAgentSettings.test.tsx]
### T-07 Rate limits, everyday apps and the last answer
- AC: AC-09, AC-10 | Files: [apps/server/src/liveAgent/, apps/desktop/src/liveAgent/, packages/shared/src/liveAgent/, native/live-control/, native/live-control-windows/src/protocol.rs] | Test: [codexPlan.test.ts, liveAgent.test.ts, stepClass.test.ts, check.sh all, live task runs]
### T-06 Real tasks before and after, report, release
- AC: AC-08 | Files: [reports/] | Test: [live runs on the released build]
