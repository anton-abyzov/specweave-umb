# Jarvis opens any installed app

## Problem

On December 27, 2026, at 12:43 PM EST, Anton asked Persi Jarvis by voice to find and open an app that is installed. Jarvis refused, and did not use Spotlight either.

The timing log of the installed app (1.3.44) holds 13 spoken requests from 12:42 to 12:44 PM EST. Four of them found an app by its exact name and were then refused with `denied_app`. One looked up a name no app has. One opened a web page. The rest ended with talk or were replaced.

So the search worked. A fixed safety rule refused to open Persi, any terminal, System Settings and password apps. The planner text also said "never use Spotlight", so Jarvis answered that it can't. The log does not keep spoken words, so which of those apps Anton named is not proven. Persi is the most likely one.

The Chrome extension was not the cause: Persi never opens the extension's popup page as a tab.

## Scope

In: on a Mac, Jarvis finds and opens every installed app the way Spotlight does, protected apps included; requests that name Spotlight or Launchpad; app names the index missed.

Out: clicking or typing in a protected app (still refused); what Jarvis may look at (unchanged: never Persi, System Settings or a password app, while a terminal can be seen by a later request); Windows (unchanged); Jarvis settings and model choice.

## Acceptance Criteria

- [ ] AC-01: "Open Persi", "open Terminal", "open System Settings" and "open Passwords" bring that app to the front on a Mac. The launch takes no picture, and the request ends there.
- [ ] AC-02: Clicking and typing in a protected app are still refused. A planner line alone never opens one: the person's own words must name the app, and must not refuse it. In a longer request it opens only as the last step.
- [ ] AC-03: "Search Spotlight for X and open it", "use Spotlight to open X" and "open X from Launchpad" open X. "Open Spotlight" opens the search field.
- [ ] AC-04: With the real app list of a Mac, "Persi", "Percy", "Keychain Access", "Launchpad" and "Codex" each resolve to the right app.
- [ ] AC-05: The planner writes an `open` line for a request that names Spotlight, on GPT-6.1 Terra and GPT-6.2 Sol, and does not answer that it can't.
- [ ] AC-06: In the installed app on M5, one protected app and one ordinary app open, and "open Spotlight" shows the search field.

## Approach

A protected app may open only as a launch bound to its bundle id (`facts` with `openBundle`, then `act open`). This path takes no picture and ends the request. The helper itself confirms that the app is in front, so the desktop never has to look at it. The system's own password prompt (`com.apple.SecurityAgent`) never opens. TypeScript and Swift keep the same rule.

The app index already used Spotlight's data. It now also covers `/System/Library/CoreServices/Applications`, skips helper apps inside other apps, and has aliases for how "Persi" is heard.

Risk: a request can now bring a terminal or a password app forward. It changes nothing in that app, and the person could do the same with Spotlight.

## Decisions

### Asked
- none

### Defaulted (change any before sw-do)
- D-01 Which protected apps may open → all of them, password apps included, because Spotlight opens them too and nothing is read or typed there (reversible).
- D-02 A request with two apps, one protected → Jarvis asks for one app at a time.
- D-04 Text on the screen could make the model write an `open` line → a protected app opens only when the person's own words name it. Found in review.
- D-03 Windows → unchanged, because this report is about a Mac.

### Open
- none

## Scope narrowed on December 29, 2026

Anton asked, through the board owner, to see which criteria can be omitted or accepted as they are. The agent doing the board pass chose this one.

- Criterion accepted as it is, not verified: AC-06. Nobody has opened a protected app, an ordinary app and Spotlight in the installed app on M5 since the fix shipped in v1.3.45. The Jarvis timing log on M5 has no app launch after that release, so it neither proves nor disproves the fix.
- Accepted limitation: the behaviour rests on the unit tests, the native agent checks and the shipped release. A fault that only shows on a real screen would not be known yet.
- Where it lives now: nowhere, dropped. If Jarvis refuses an installed app again, open a new increment.
- Not accepted at first: AC-02 and AC-05. The closing review found AC-02 not fully met and AC-05 without saved proof.

Later the same day, by the Jarvis owner:

- Not narrowed: AC-02. It is a safety rule. Its gaps were worked on in app pull request 2232, which was then open and not merged. The guard became a positive grammar over the person's own words. Six cross-family review rounds and six adversarial probe rounds (964 phrasings) were run. The sixth and last review round allowed for that branch, at `b2d04f57`, still found five ways for a person's framed or half-retracted words to open a protected app ("Don't do it, open Terminal", "Open Terminal and close it please"). A heuristic over free speech did not converge under review, so AC-02 stayed open at that point. The proposed next step is a strict rule: a protected app opens from a planner line only when the whole request is a plain open command.
- Criterion accepted as it is, not verified: AC-05. No reply from GPT-6.1 Terra or GPT-6.2 Sol to a request that names Spotlight was saved on the shipped planner text. Only the planner wording is tested (`apps/server/src/liveAgent/liveAgent.test.ts`, substring and hash checks).
- Accepted limitation: if one of those models still answers "I can't use Spotlight", nothing would show it until a person hears it.
- Why it fits: since v1.3.47 (increment 2069) Jarvis 2, with its own planner, is the default Persi Jarvis on macOS. The classic planner this criterion tests runs only after a person turns on "Use classic Persi Jarvis". A live model run is a measurement on a rollback path.
- Where it lives now: nowhere, dropped.
- Met later on December 29, 2026: the AC-02 safety rule, by app pull request 2247 (merged as `fd1623d2cf`), which replaced 2232 (closed unmerged, branch kept). The strict rule was built as a separate change: a protected app opens from a planner line, the quick open path, a tie question or "try again" only when the person's whole request is a plain open command, an exact grammar of verb, name and courtesy words. Everything else refuses, and Jarvis says which app to ask for. The answer to a tie must plainly pick the app. 997 phrasings that opened or could open a protected app, from the 2232 reviews, this PR's reviews and the probe hunts, are regression tests (`apps/desktop/src/liveAgent/protectedOpenBypasses.json`); each refuses. Review rounds 1 to 5 said fix first and were answered; rounds 6 and 7 said ship, with only low findings (`reports/reviews/review-gemini-4-neon-14.md` and `-15.md`). Tests: 2069 of 2069 passed. All 40 CI checks passed on `d984129`, 11 skipped.
- Accepted cost of the rule: of 348 natural requests collected during the work, 70 open and 278 refuse (`reports/ac02-natural-requests.md`, local on M5). Refused are multi-step requests that name a protected app ("open Terminal and run ls"), so the clause "in a longer request it opens only as the last step" now holds by never opening there, plus reasons and looser verbs ("it's not working, open Terminal", "bring Terminal back up"). The person says "open Terminal" on its own instead. Ordinary apps are unaffected.
- No longer short of proof: AC-04, the real app list of M5 resolves all five names (`reports/ac04-real-app-list.md`, local on M5).

## Tasks

### T-01 Open protected apps by themselves
- AC: AC-01, AC-02 | Files: [packages/shared/src/liveAgent/safetyRules.ts, packages/shared/src/liveAgent/progress.ts, apps/desktop/src/liveAgent/liveAgentLoop.ts, apps/desktop/src/liveAgent/liveAgentOpen.ts, native/live-control/LiveAgent.swift, native/live-control/LiveCapture.swift, native/live-control/LiveInput.swift] | Test: node node_modules/vite-plus/bin/vp test run apps/desktop/src/liveAgent/liveAgent.test.ts

### T-02 Understand Spotlight and Launchpad requests
- AC: AC-03, AC-04, AC-05 | Files: [packages/shared/src/liveAgent/openRequests.ts, packages/shared/src/liveAgent/instantCommands.ts, packages/shared/src/liveAgent/appNames.ts, apps/server/src/liveAgent/LiveAgentModels.ts] | Test: node node_modules/vite-plus/bin/vp test run packages/shared/src/liveAgent/openApps.test.ts

### T-03 Check it in the installed app
- AC: AC-06 | Files: [.specweave/increments/2077-jarvis-opens-any-app/reports/] | Test: live check on M5 in a screen slot from the coordinator
- Depends: T-01, T-02
