# Review: 1989 iPhone Persi returns to the picked machine, AC-06 fix (round 3)
Verdict: ship

Reviewer context: fresh session, Gemini 4 Neon (google) on Antigravity, reading only.

Reviewed commit: `f6df3fde356870a8a54729707430aec592a76878` (`anton-abyzov/persi`, PR 2206), last step `9799620ae0..f6df3fde35`, full change `5261e72392..f6df3fde35`.

Rounds 1 (`50d250713d`) and 2 (`9799620ae0`) also said ship. Each named one more path where the seat could still move in the background. Both paths were fixed with a test that fails without the fix.

## Findings

- [low] `apps/ios/SWCKit/Sources/SWCFeatures/Navigation/Router.swift:485`: with a second, unlinked Persi at the root and a thread of the linked Persi open while the machines still load, `setAppActive` remembers the root's seat instead of the column's. If the linked Persi's machine goes offline in the background then, its column moves to the fallback. Optional, not fixed.
- [low, round 1] `apps/ios/SWCKit/Sources/SWCSync/LiveEngine.swift:665`: in Automatic mode the seat used last can be stored anew in the background. The open chat does not move; a later new chat or relaunch can. Not fixed.
- [low, round 1] the other 1989 suites are not in the hosted CI filter. `PersiSeatReturnTests` now is.

## Not checked

- No tests, build, simulator or device run by the reviewer.
