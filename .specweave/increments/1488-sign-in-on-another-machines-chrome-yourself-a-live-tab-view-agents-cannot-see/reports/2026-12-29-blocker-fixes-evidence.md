# 1488: review blockers fixed, evidence per criterion

December 29, 2026. App pull request [2218](https://github.com/anton-abyzov/persi/pull/2218), reviewed at `66effc9862`. Merge commit: `db0badef5a`.

All tests use synthetic tabs, sessions and keys. No real sign-in was made and no live tab was read.

## Blockers from the closing review

| Blocker | On main before | Now |
|---|---|---|
| AC-07: only coordinators were refused | Confirmed | Fixed. Every call needs a person's session. |
| AC-02: holds lived only in memory | Confirmed | Fixed. Holds are saved before the page loads and survive a crash. |
| AC-06: a tab closed while the extension was away never ended the view | Confirmed | Fixed. |
| AC-09: one call could wait 9 minutes, a card could not be resumed, a phone could use it up | Confirmed | Fixed. |
| AC-10: the passkey notice survived reload and Back | Confirmed | Fixed. |

## Per criterion

Paths are under `apps/server/src/` in the app repository.

| Criterion | State | Evidence |
|---|---|---|
| AC-01 | Proven in tests | `browserExtension/signInView.test.ts`: "opens a fresh https tab", "lets no thread take a new tab while a sign-in tab is being created" |
| AC-02 | Proven in tests | `signInView.test.ts`: "hides the held tab from threads", "refuses calls into a held tab at dispatch", and the suite "a sign-in tab the service lost sight of". `chrome_peer`: a one-off test on `66effc9862` had five tools refused and the tab missing from `chrome_tabs`. It is not in the repository. |
| AC-03 | Proven in tests | "reports a passkey request only to the view", "maps errors to fixed reasons, never the text the person typed". The one-off test above also found no audit entry and no address in the extension's status. Logs: by reading the code only. |
| AC-04 | Proven in tests | "seals frames to the viewer, with the origin Chrome reports, at most every 450 ms" (2.2 frames per second at most) |
| AC-05 | Proven in tests | "sends named keys only and types only sealed, fresh text", "refuses input aimed at a frame it never showed" |
| AC-06 | Proven in tests | "Done keeps the tab; Cancel and idle close it", "ends as tab_closed when the tab was closed while the extension was away", "lets go of the tab after Done, and does not close it, when the service died in between" |
| AC-07 | Proven in tests | `browserExtension/signInAccess.integration.test.ts`, over the real login and WebSocket authorization code: only the app on its own machine and an approved device with its own key get through. It fails with the guard removed. `access/AccessRequests.test.ts`: Allow on the card follows the same rule. |
| AC-08 | Proven in tests | "holds popups and their popups", "ends with a popup nobody reported", "holds popups that opened while the service was down" |
| AC-09 | Proven in tests | `mcp/toolkits/chrome/signInTool.test.ts`: "waits four minutes in all, and a second call keeps waiting on the same card" |
| AC-10 | Proven in tests | `signInView.test.ts`: the suite "the passkey notice" |

## Reviews

Gemini 4 Neon on Antigravity, a different model family from the author's. It was told to try to open the view as an agent.

| Round | Commit | Verdict | Findings |
|---|---|---|---|
| 1 | `f04b22d3c8` | Fix first | 4 high, 1 medium, all fixed |
| 2 | `046211b5b0` | Fix first | 3 high, all fixed |
| 3 | `2ad023cb26` | Fix first | 1 blocker, 2 high, all fixed |
| 4 | `66effc9862` | Ship | 1 low, left open |

The open low finding is in `movePersonState` in `browserExtension/relayHub.ts`. After a damaged holds file, a newer Chrome profile can take over an older profile's hold when both share a label. The reviewer counted five rare failures that must happen together. The fix is one more condition in that function.

## Changed behavior

- A window paired with a one-time code, and a browser signed in with an approved code, can no longer open the view or allow its card. A shell can create such a code, so it does not prove a person.
- The phone apps have no viewer, so their sign-in card now offers only "Not now". Phone apps installed before this change still show Allow, and the server refuses it.
- After some restarts and reconnects, tabs that may belong to a sign-in are set aside. Agents cannot use them until they close. The person can.
- An older extension that does not name its Chrome session loses an open view when it reconnects.

No stored grant, setting or schema changed.

## Not verified

- A live sign-in on another machine from a second device. This needs a person.
- The changed phone cards on a real phone.
- A process that can rewrite this user's own files can still defeat a local guard. That is outside this increment.

## Why the increment stays open

It has 10 criteria and the closing cap is 8. The live sign-in above is also still missing.
