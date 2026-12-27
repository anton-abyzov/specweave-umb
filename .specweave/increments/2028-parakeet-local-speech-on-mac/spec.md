# Parakeet local speech on Mac

## Problem

Persi Jarvis can run NVIDIA Parakeet on a Mac, but the choice is switched off in the Mac app (`LIVE_AGENT_LOCAL_SPEECH` is false). Increment 1923 left eight gaps, the largest being commands lost while the Mac is busy (2 of 35 in two of three runs). On December 24, 2026 the owner asked for Parakeet to be the recommended download, Apple's recognizer to be the other choice, the recommendation to follow the device, and our own copy of the model to be published.

Measured on December 18 and 19, 2026 on M5: 3.21% word errors for Parakeet against 12.17% for Apple on 75 clips of real speech. Apple still does better on the word "Persi" and is as fast on short commands.

## Scope

In: a published copy of the model, the app downloading from it first, the open gaps from 1923, a recommendation by device, turning the choice on, measurements on M5, M3 Pro and M1 Max.

Out: training or fine-tuning the model, a second local model, Windows changes, Intel Macs (they keep Apple's recognizer), changing anyone's saved choice without their action.

## Acceptance Criteria

- [x] AC-01: Our copy is public with the license, NVIDIA and sherpa-onnx attribution, the changes named, and SHA-256 sums equal to the app's pins.
- [x] AC-02: The app downloads from our copy first and from the original when ours is missing or its server fails; a file is used only after its pinned SHA-256 matches, and a partial file resumes across the two sources.
- [x] AC-03: With CPU load on M5, Parakeet loses no more of the test commands than Apple does in the same paired run (at least 20 rounds a clip), and a spoken "Stop" is never lost.
- [x] AC-04: Noise clips give no text, including speech with less than 20 dB between it and the noise giving either the right words or none that act.
- [x] AC-05: A Settings permission probe neither loads the model nor writes `load-failed`; a load failure between hello and start reaches the person as one note, and Apple's recognizer takes over.
- [x] AC-06: Settings and setup mark one on-device choice as recommended: Parakeet on Apple silicon with at least 16 GB of memory and a system language it knows, Apple otherwise. Nothing downloads without a click, and a saved choice never changes by itself.
- [x] AC-07: The choice shows only when the installed helper reports `localSpeech`, and a release build carries the engine with its notices.
- [x] AC-08: Decode time and memory are measured on M5, M3 Pro and M1 Max, and the memory limit in AC-06 follows from them.

## Approach

1. Publish the four pinned files unchanged as an immutable release in the public repository `anton-abyzov/persi-models`. A separate repository, because the app's updater reads the releases of the main one.
2. Put our URL first in each asset's `urls`; try the next source on 401, 403, 404, 410, 429, 451, 5xx, a failed connection, a stall or a short body, never on a wrong hash.
3. Helper: a final never waits behind a partial decode that is no longer useful, and a slow local final is delivered late instead of dropped. The local segment gets a longer final limit than Apple's.
4. The host's speech model status says whether the model is recommended on this computer, from CPU, memory and language. The page only shows it.
5. Turn the flag on last, after the paired runs pass.

No fine-tuning: brand words are already corrected after recognition (98 of 180 against Apple's 108), and no recordings of real users exist to train on.

## Decisions

### Asked
- D-01 Parakeet is recommended, Apple is the other choice, by device (owner, December 24, 2026)
- D-02 Publish our own copy (owner, December 24, 2026). Replaces D-01 of 1923.

### Defaulted (change any before sw-do)
- D-03 The memory limit starts at 16 GB: the model uses about 2.1 GB. Kept after AC-08: 1.2 to 1.35 GB for one loaded model on M5 Max, M3 Pro and M1 Max. No 16 GB Mac was measured.
- D-04 Setup keeps Speech Recognition as optional when Parakeet is chosen: it is only the backup.

### Open
- none

## Tasks

### T-01 Publish the copy and download from it
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/speechModel/**, repositories/anton-abyzov/specwithcode/THIRD_PARTY_NOTICES.md | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/speechModel

### T-02 No lost commands, quiet probes and fallback in the helper
- AC: AC-03, AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/native/live-control/** | Test: bash native/live-control/tests/check.sh agent

### T-03 Recommendation by device and the choice in Settings and setup
- AC: AC-05, AC-06, AC-07 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/speechModel.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/liveAgent/**, repositories/anton-abyzov/specwithcode/apps/server/src/speechModel/**, repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent/**, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/**, repositories/anton-abyzov/specwithcode/apps/web/tests/hands-welcome/**, repositories/anton-abyzov/specwithcode/docs/user/computer-use.md | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/settings apps/server/src/speechModel

### T-04 Measurements on three Macs
- AC: AC-03, AC-04, AC-08 | Files: repositories/anton-abyzov/specwithcode/native/live-control/tests/** | Test: bash native/live-control/tests/check.sh localspeech

### T-05 Turn it on and prove the packaged build
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/liveAgent/protocol.ts, repositories/anton-abyzov/specwithcode/scripts/**, repositories/anton-abyzov/specwithcode/THIRD_PARTY_NOTICES.md | Test: node node_modules/vite-plus/bin/vp test run scripts/build-desktop-artifact.test.ts

## Review

- Reviewer: google (gemini-4-neon)
- Depth: standard
- Required: yes
