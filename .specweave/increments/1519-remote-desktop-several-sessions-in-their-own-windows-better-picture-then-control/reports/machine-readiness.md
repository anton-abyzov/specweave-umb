# Screen sharing readiness per machine (1519, T-10)

Refreshed November 30, 2026, on M5, for v1.1.2 and the fix release after it (PR #1095).

Agents cannot read another machine's screen sharing readiness: AC-18 refuses every agent credential on `POST /api/screen-share/readiness`. The table shows what an agent can see, which is platform, reachability and app version. The owner reads the rest from each machine's card in Settings > Machines.

## What ships where

| Change | Merge commit | First release |
|---|---|---|
| #1064 readiness | `1a5cbcbea` | v1.0.473 |
| #1085 speed and keyboard | `a06e73561` | v1.1.2 (Latest) |
| #1089 readiness fixes | `3c7114a17` | v1.1.2 |
| #1090 card wording, refusal tests | `bf72a43e3` | v1.1.2 |
| #1095 tested input gate, no stray key-ups, viewer fixes | see the report back | the release after v1.1.3 |

v1.1.3 (pre-release) also contains #1085, #1089 and #1090.

## Machines

| Machine | System | App | What is missing |
|---|---|---|---|
| M5 | macOS | 1.0.473: has #1064 only | Update now, to v1.1.2 or later |
| m1 | macOS | 1.1.2 | Its card in Settings > Machines names any step left |
| m4 | macOS | 1.1.2 | Its card names any step left |
| m3 | macOS | 1.1.2 | Its card names any step left |
| PRCTY-AABYZOV | not read | not read | Version could not be read. If it runs Windows or Linux it cannot share its screen (AC-25). |
| minisforum | Linux | unreachable | Cannot share its screen. Not reached. |
| win | Windows | | Cannot share its screen. Its card says so. |

## Steps

1. On M5: open SpecWithCode and press Update now. Then quit and reopen it. M5 is the viewing machine, and until it updates it lacks the faster picture, the keyboard fixes and the readiness fixes.
2. On M5: open Settings > Machines and read the screen sharing line on the m1, m4 and m3 cards. Each line names the one step that Mac still needs, or says it is ready.
3. On each Mac whose line names a step: open Settings > Screen sharing on that Mac and follow its checklist. Typical steps are to allow Screen Recording and then quit and reopen, and for control to turn on Accessibility. Sharing is turned on only at the machine itself (D-01).
4. On M5: open a session to a ready Mac and try typing and clicking. After the session, `logs/screen-share-sessions.ndjson` in the app's data folder on M5 holds the view's numbers: frame rate, frame times, input to picture and keys pressed.
5. On each Mac: when the release with #1095 is out, install it there too. The fix to the input helper runs on the machine being controlled.

## Proof limits

- No agent read a Mac's actual Screen Recording, Accessibility or switch state. That is by design.
- A Screen Recording grant followed by "reopen to apply" was proved only in the headless fixture. It was not tried on a signed Mac.
- The first press of "Open System Settings" does not show the macOS prompt, because Chromium never reports `not-determined`. The pane and drag helper still let the owner grant access.
- The input gate is proved by Swift tests with the blocks stubbed (`native/screen-control/test.sh`). It was not proved by typing into a real secure field or browser on a controlled Mac.
- The setup-route refusal tests cover the management key in its bearer form only. The production guard refuses a coordinator principal either way.
