# Review: 1519 · SpecWithCode PR #1099 · round 6
Verdict: ship

Reviewer context: fresh Codex review by GPT-6.2 Sol of Claude Opus 5.5's changes. Reviewed head `8ccd6afb69d56ec9d02e18a0f911431ff635bb5e` against `c8231fddeedf4b7be27602834c66c399c3e4139a`. 27 changed files. One medium finding. Both round-five findings are resolved.

## [medium] apps/web/src/components/screenShare/screenViewer.logic.ts:554 — An expired first Apps request can leave the strip empty

If the initial `apps` request spends more than one second in the helper queue, `native/screen-control/main.swift:728` marks it stale. `runAction` reports failure before enabling app updates at `native/screen-control/main.swift:554`. The viewer clears `actions.asked` on that failure, but runs `askApps` only on a state or control record at `apps/web/src/components/screenShare/screenViewer.logic.ts:497` and `:541`. In a session that stays unlocked with the same displays and control state, neither the ticks nor the usual picture updates retry the request. Keys actions still work, but the user can have an empty Apps strip until another state update or a new control request (AC-49).

Re-verified with the exact Swift action and gate functions and the exact viewer reducer. The Swift probe supplied the queue's stale flag, got `{"name":"apps","ok":false}`, and confirmed that the app subscription stayed off without reading a lock. The viewer probe then processed 29 ticks with control active and the display unlocked. It emitted zero Apps requests and still sent Spotlight on demand. The probes simulate the queue delay and use no live session. A bounded retry while the viewer can act would recover from a transient stall. [Swift probe](local-evidence/stale-apps-helper-probe.swift) · [Viewer probe](local-evidence/stale-apps-viewer-probe.mjs) · [Result](local-evidence/stale-apps-viewer-probe.log)

## Round-five fixes

- **Other Option lost after Option+Tab.** At `apps/web/src/components/screenShare/screenControlInput.logic.ts:386`, `:402` and `:420`, the viewer tracks the suppressed side and restores it after sending synthetic Command-up. The round-five baseline still sends bare Tab and KeyA. At the new head, the mocked host receives Command-up, Right Option-down, and then either an ordinary key under Right Option or a new Command+Tab chord. Right Option-up ends the second chord. The probe also passed with an Option pressed mid-chord, a simultaneously held physical Command, either Option release order, blur, missing Option flags and the old key set. [Baseline](local-evidence/round-5-chord-baseline.log) · [Exact-head probe](local-evidence/chord-followup-probe.log)
- **Keep used one release slot.** At `native/screen-control/main.swift:684` and `:704`, at most one keep waits and it is excluded from both input limits. The extracted Swift enqueue probe admitted the 1,024th release with and without a queued keep. It also admitted the 256th ordinary input in both cases, rejected the next ordinary input, and still admitted a release. The round-five baseline reproduced the dropped key-up. [Baseline](local-evidence/round-5-queue-baseline.log) · [Exact-head probe](local-evidence/queue-probe.log)

## Scope and checks

- The requested `origin/main...8ccd6afb6` uses `c8231fdde` as its merge base. Main already contains #1100 at `55e1fc5e6` as the parent of #1098 at `c8231fdde`. The round-six delta changes three files. The complete slice passes `git diff --check`, and the longest changed file is 1,488 lines. [Refs](local-evidence/refs.txt) · [Round-six diff](local-evidence/round-6.diff) · [Line counts](local-evidence/file-line-counts.tsv)
- The action receiver requires active control at `apps/desktop/src/screenShare/screenShareSession.logic.ts:1334`. The capture branch sends a placard and returns before frame processing on a lock at `:945`. The helper checks the lock for each named shortcut press and again before system app opens and running-app activation at `native/screen-control/main.swift:528`, `:571` and `:586`. The focused server suite includes the no-agent-path tests. The review used simulated input and capture only.
- The exact archive passed 364 desktop and web screen-share tests, 46 focused server tests, 166 Swift gate checks and 57 headless fixture checks. The fixture used Playwright Core 1.60.0. The build emitted a chunk-size warning. [Desktop and web](local-evidence/focused.log) · [Server](local-evidence/server-focused.log) · [Swift](local-evidence/swift.log) · [Fixture receipt](local-evidence/receipt.json) · [Build](local-evidence/fixture-build.log)

![Keys bar and Apps strip in the headless fixture](local-evidence/control-apps-light.png)

## Response (head `5a534903`, November 30, 2026)

Ship, under the bounded loop. The only change after `8ccd6afb6` is `ScreenViewerActions.tsx:42` (label-only Actions buttons outlined, for the quiet-button guard that arrived from main).

1. Medium (an expired first Apps request can leave the strip empty): follow-up. Keys actions still work, and the next state update or control request asks again. Follow-up: a bounded retry of the Apps request while the viewer can act.
