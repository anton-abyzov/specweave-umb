# Screen sharing readiness per machine (1519, T-10)

Read on November 29, 2026, at about 7:50 PM EST, from M5.

Agents cannot read another machine's screen sharing readiness. AC-18 refuses every agent credential on `POST /api/screen-share/readiness`. So the per-Mac state below is what an agent can see: platform, reachability and app version. The owner reads the rest from each machine's card in Settings > Machines.

## What ships where

| Change | Merge commit | In a release |
|---|---|---|
| #1064 readiness | `1a5cbcbea` | v1.0.473 (Latest), v1.1.0 and v1.1.1 (pre-releases) |
| #1085 speed and keyboard | `a06e73561` | tonight's 1.1.x cut (11:00 PM EST) |
| #1089 readiness fixes | `3c7114a17` | tonight's 1.1.x cut |
| #1090 card wording, refusal tests | `bf72a43e3` | tonight's 1.1.x cut |

## Machines

| Machine | System | Agent can see | What is missing |
|---|---|---|---|
| M5 | macOS | app 1.0.473: has #1064, not #1085 or #1089 | Install tonight's 1.1.x. Then read its own Settings checklist. |
| m4 | macOS | reachable | Readiness is visible only to the owner on its card |
| m1 | macOS | reachable | Readiness is visible only to the owner on its card |
| m3 | macOS | reachable | Readiness is visible only to the owner on its card |
| win | Windows | reachable | Cannot share its screen (AC-25). Its card says so after 1.1.x. |
| linux-mini | Linux | unreachable | Cannot share its screen. Not reached tonight. |

## Steps

1. On each Mac (M5, m4, m1, m3): install the 1.1.x release when it is out, then quit and reopen SpecWithCode.
2. On M5: open Settings > Machines and read each Mac's screen sharing line. It names the one step that Mac still needs, or says it is ready.
3. On each Mac whose line names a step: open Settings > Screen sharing on that Mac and follow its checklist. Typical steps are allow Screen Recording, then quit and reopen. For control, turn on Accessibility, then turn on screen sharing there. Sharing is turned on only at the machine itself (D-01).
4. On M5: open a session to a ready Mac and check that it feels fast. After the session, `logs/screen-share-sessions.ndjson` in the app's data folder on both machines holds the view receipts. These are frame times, input and prep times, and times per key press.

## Proof limits

- No agent read a Mac's actual Screen Recording, Accessibility or switch state. That is by design.
- A Screen Recording grant followed by "reopen to apply" was proved only in the headless fixture. It was not tried on a signed Mac.
- The first press of "Open System Settings" does not show the macOS prompt. Chromium never reports `not-determined`. This predates #1064, and the pane and drag helper still let the owner grant access.
- The setup-route refusal tests cover the management key in its bearer form only, not the proof-bound form (review of #1090). The production guard refuses a coordinator principal either way.
