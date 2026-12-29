# 1964 · Answers to the December 28 review

The review is in [post-verify-review.md](post-verify-review.md): fix first, five findings. Each is answered below. Fixes are in [Persi #2198](https://github.com/anton-abyzov/persi/pull/2198), branch `specweave-studio/1964-classic-local-speech`, first commit `f80cbcd4f540d737fec46c36ae4535413d832cc1` on app `main` `32524f0cbca6f90450e1846dae047f1499549bb7`. The pull request is open and unmerged. Its new tests have run only in CI: the verification copy on linux-mini holds another thread's untracked `apps/server/.local/` and could not be moved, and nothing was installed.

| # | Finding | Answer |
| --- | --- | --- |
| 1 | High. The new Persi Jarvis (Jarvis 2), the macOS default since #2168, has no local answers. | **Moved to increment 2100** on the owner's go-ahead of December 28. See below. |
| 2 | High. A carried speech prefix switches off the local answers. | **Fixed in #2198** for final words. One limit stays, see below. |
| 3 | Medium. A bare "make it bigger" is refused before the focus check. | **Fixed in #2198.** |
| 4 | Medium. No saved headless images. | **Open.** See below. |
| 5 | Low. Parser details. | Two of three **fixed in #2198**, one answered. |

## 1. Jarvis 2 is the default on macOS

True, and it stays open. #2168 merged on December 28, four days after 1964's last task. 1964's tasks name only the classic files (`apps/desktop/src/liveAgent/`) and the web dialog, and its criteria say "Desktop Persi Jarvis", which on a fresh Mac now means Jarvis 2.

This is not a port of the shared parser into `Jarvis2TurnEngine`. Checked in the code at `32524f0cb`:

- Jarvis 2 already maps "zoom in" and "zoom out" to the app in front and blocks them when Persi is in front (`packages/shared/src/jarvis2/safetyAndCommands.ts`). The shared parser gives the same words to Persi's own window. One of the two has to win, and that is a product choice.
- Jarvis 2 may only open Persi pages (`navigatePersi`). It has no route to change a Persi setting. Font size needs a new one, with its own approval rule.
- A typed turn with no session running asks for cloud consent, takes the control lease and starts the macOS helper before the engine sees the words, then drops the engine. A local answer placed in the engine would still do all that, and would forget a font question between two typed turns.
- Two open pull requests, #2123 and #2143, change the same folder.

It needs its own increment with a design and a check on a Mac. That check is: typed and spoken "what is this window?", "how do I make the font bigger?" and "make it bigger" on the default Persi Jarvis of a fresh macOS profile, with no screen capture, no planner request and no consent prompt, and "zoom in" tried with Persi in front and with another app in front. m4 is the reachable Mac that has the app repository; M5 was unreachable on December 28.

Until then AC-02, AC-03, AC-04 and AC-06 hold for classic Persi Jarvis and the web dialog only.

## 2. Carried prefix

`liveAgentLoop.ts` computed `final` as false whenever the words finished an earlier sentence, so the joined sentence skipped the project, Jarvis and assistant answers and went to the planner. #2198 reads those three from the joined final words (`settled`). The checks that look at the new words alone still need `final`. No separate check parks partial speech for the joined words: a partial over a running request is already parked, and the check first added for it was removed as dead code in `74a57e1c8`. The joined words are not answered here once the earlier words were spoken or drawn for.

Test: "1964: answers a font question split by a pause on this Mac, with the joined words".

Limit that stays: the first half ("how do I make the") is not recognisable as local, so its own plan can start before the second half arrives. The ledger recorded this on December 24. No paid call was made to measure it.

## 3. Bare "make it bigger"

The loop returned no intent for a bare size command unless a font question came in the 2 minutes before, so the focus check in `jarvisPreferences.ts` never ran. #2198 reads the window in front on the final words: with a Persi window focused the command changes Persi's font, otherwise it keeps its earlier meaning (the other app's window). Partial speech for it no longer starts a plan. This is D-03 as written.

Test: "1964: a bare make it bigger changes Persi's font while Persi is in front, with no font question before it". The earlier test for the unfocused case is unchanged.

## 4. Saved images

The ledger says a headless check of the dialog passed on December 24 and that its images were saved outside the repository. They are not in the increment and not on linux-mini. New ones need the web fixture built in a checkout with dependencies. linux-mini has one such copy and it could not be moved (see the top). This needs either that copy freed by its owner or a slot on a Mac with the app's dependencies.

## 5. Parser details

- "Who are you!?" went to the planner because only "." and "!" were stripped before the optional "?". Fixed: closing marks that contain a "?" count as one "?". A command with a "?" is still never a write.
- "Persi, who are you?" needed the word Jarvis. Fixed: "Persi" alone is accepted as the name in front.
- "Where am I" answers with the place, not the window, on the desktop. Kept: the location answer in `packages/shared/src/liveAgent/jarvisProject.ts` owns those words there and is checked first on purpose. The web dialog does the same: `ProjectAgent.tsx` runs `projectRequest` before the assistant parser and answers with the place.

Test for the first two: "1964: answers who it is on this Mac with mixed closing marks or Persi's name in front".

## What closing still needs

1. #2198 green in CI, reviewed and merged.
2. Done: finding 1 is increment [2100](../../2100-jarvis2-local-answers/spec.md), planned, and 1964's scope now names Jarvis 2 as out.
3. The dialog images of finding 4.
4. `specweave verify 1964` on the merged revision, then a new independent review.

## Status, December 28, 2026 (after the merge)

1. Done. Persi #2198 merged as `4d1c746ea0441c6e4a26de96eacb5d24b2bd02b1`. Two independent rounds by Gemini 4 Neon: `f80cbcd4f` ship with 2 medium and 2 low; `74a57e1c8` ship with 0 medium and 2 low. All 16 PR checks passed on `74a57e1c8`, and the full Checks run 52411416248 passed on the merge commit. Left as follow-ups: a sentence finished in three parts can still be answered on this Mac after its first part was spoken for, and four tests are not written (round 2 report in this folder).
2. Done, as above.
3. Not in this repository. Five headless captures (a to e) exist on m3 at `/Users/antonabyzov/.specwithcode/m3/evidence/1964-dialog-2026-12-28/`, taken from the server bundled in Persi 1.3.49. This thread may not move files off m3, and M5, which may, is unreachable. Limits: opened from the project composer glyph, not File > Ask Persi in Project; no model reply in the project thread; driven by the worker's own `capture.mjs`.
4. `specweave verify 1964` passed on app `4d1c746ea` (receipt `verify.json` in this folder, CI proof for both app commands). The new independent review is the closure review that follows this note.
