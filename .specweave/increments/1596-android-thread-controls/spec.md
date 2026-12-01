# Android thread controls: model picker, handoff, increment progress, thread info and withheld output

## Problem

The native Android app (`apps/android`) cannot steer a thread once it runs. The iPhone app (`apps/ios`, the specification for the joint 1.0.0) lets a person switch a thread's model and set its options (reasoning effort, Ultracode, fast mode) from the composer, hand a thread off to another machine, read the thread's SpecWeave increment progress, see thread details, and fetch tool output the server withheld. On Android today:

- The model choice exists only on the new thread screen, as a flat dropdown (`ui/newthread/NewThreadScreen.kt`), with no per-model options. The wire type `ProviderOptionDescriptor` is missing, so option descriptors from `ServerProviderModel.capabilities.optionDescriptors` are dropped.
- The thread menu (`ui/chat/ChatScreen.kt`) has pin, resolve, rename, runtime mode, unread and archive only. There is no handoff, increment progress (`projects.threadIncrementProgressRead` is not called) or thread info.
- `orchestration.getTurnItem` is defined in `wire/Rpc.kt` but never called, so a command whose output was withheld (`outputOmitted`) can never be read on the phone.
- No provider logos exist on Android, while the iPhone shows the provider's mark wherever a provider is named.

## Scope

In: the `ProviderOptionDescriptor` wire type; a port of `ModelChoice`, `ModelTraits` and `ModelPicker` (layout, search, unlisted models); a model picker sheet and model options chip usable mid-thread, also used by the new thread screen; sending the picked model and options with the next message; the handoff sheet (options, check, continue, journal of uncertain handoffs); the increment progress sheet and its task pill; the thread info sheet; withheld tool output on demand; provider logos; sample data for all of the above; unit tests including the fake-machine `LiveEngineTest` flows; README updates.

Out: transcript rendering, composer photos and voice, push, account deletion, phone approval and `secret_request` items, machines fleet and linked projects (other lanes). Coordinator model editing. Google Play publishing.

## Acceptance Criteria

- [ ] AC-01: `ServerProviderModel` decodes `capabilities.optionDescriptors` into `ProviderOptionDescriptor` (select with choices, or boolean, with optional `currentValue`), drops unknown option types without failing the model, and encodes them back.
- [ ] AC-02: A thread's model choices, grouping, family-first layout, recent picks, search (typos and capability words) and option summary match the iPhone's `ModelChoice`, `ModelPicker` and `ModelTraits` on the same inputs.
- [ ] AC-03: In an open thread, a model chip opens a model picker sheet (current family, recent, providers with logos, search); an options menu sets each option the model takes and the runtime mode. The pick and options show as pending and are sent once, as `modelSelection` on the next `message.dispatch`; a failed send restores them.
- [ ] AC-04: The new thread screen uses the same picker and options instead of the flat dropdown, and launches with the chosen model and options.
- [ ] AC-05: The thread menu opens a handoff sheet that lists eligible machines and the reasons others are not, checks one with `handoffMode.preflight`, continues with `handoffMode.handOff` (or `handoffMode.continueHere` from a saved checkpoint), and opens the continued thread. An uncertain result is journaled before dispatch, never retried automatically, and shown as in doubt.
- [ ] AC-06: A thread bound to a SpecWeave increment shows a task pill; it and the thread menu open an increment sheet read with `projects.threadIncrementProgressRead` (tasks, criteria, verification, source path), with distinct unbound and unavailable states.
- [ ] AC-07: The thread menu opens a thread info sheet: title, project, machine, provider with its logo, model, status, tasks, updated time, a copyable ID and the latest message.
- [ ] AC-08: A command or tool row whose output was withheld offers "Show full output", which calls `orchestration.getTurnItem` and shows the output, with an error state when it fails.
- [ ] AC-09: Sample data covers model options, handoff, a bound increment and withheld output; `./gradlew test :app:assembleDebug` passes, including fake-machine `LiveEngineTest` cases for send with a model, increment read, getTurnItem and handoff.

## Approach

Port behaviour from the iPhone sources named in each task, in Kotlin idioms, keeping shared files (`ChatScreen.kt`, `TranscriptRows.kt`, `AppNavHost.kt`, `LiveEngine.kt`, `Rpc.kt`, `FixtureSample.kt`) to small additive edits.

1. Wire: `ProviderOptionDescriptor` in `wire/Environment.kt`, read from `ServerProviderModel.capabilities.optionDescriptors` with a lossy list.
2. Sync pure parts: `ModelChoices.kt` (`ModelChoice` in the iPhone shape, with `label`/`model` kept as computed properties for existing callers), `ModelTraits.kt`, `ModelPicker.kt`. `ThreadSummary` gains `modelSelection`, `modelChoices`, `traits`, `runtimeMode` and `latestRunStartedAt`, filled in `ShellSummaries`.
3. Engine: an `AppEngine.send` overload with a `ModelSelection`; `handoffOptions`, `checkHandoff`, `continueThread`; `incrementProgress`; `turnItemOutput`. Live versions in new files (`LiveHandoff.kt`, `LiveThreadControls.kt`) beside `LiveSessions.kt`; fixture versions in `FixtureEngine`. The handoff journal is a small interface the app backs with its settings store, so an uncertain handoff survives a restart.
4. App: `ui/components/ProviderMark.kt` with the iPhone's marks rasterised from `apps/ios/.../ProviderMarks.xcassets` (template marks tinted with the theme's ink, coloured marks drawn as is); `ui/chat/ModelPickerSheet.kt`, `ModelOptionsChip.kt`, `HandoffSheet.kt`, `IncrementSheet.kt`, `ThreadInfoSheet.kt`; the chat view model owns the model and option drafts, sent model and recent picks as the iPhone's `ChatView` does.

Rejected: converting the logos to vector drawables by hand (gradients and masks in several marks make it error-prone; the raster copies are exact at the sizes shown). Calling `getTurnItem` automatically for every withheld item (traffic on long threads; the iPhone and desktop fetch on demand).

Risks: other lanes edit `ChatScreen.kt`, `TranscriptRows.kt` and `FixtureSample.kt`; rebase before merge. Handoff and increment RPC shapes come from the iPhone port and the server contracts, not a live capture.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Provider logos → PNG copies of the iPhone's PDF marks at xxxhdpi, tinted for template marks (reversible: swap for vector drawables later).
- D-02 Recent model picks and the handoff journal → kept in the app's settings store on this phone, like the iPhone's `AppStorage` and `UserDefaults`.
- D-03 Model picker presentation → a Material bottom sheet with a search field, the Android equivalent of the iPhone's sheet.
- D-04 Mid-thread model and options → sent with the next message only, as on the iPhone; nothing is written to the thread until then.
### Open
- none

Thread info copies the ID to the clipboard (in scope). Delete stays out of scope: the thread menu keeps Archive, as before.

## Tasks

### T-01 Provider option descriptors on the wire
- AC: AC-01 | Files: apps/android/wire/src/main/kotlin/com/specwithcode/wire/Environment.kt, apps/android/wire/src/test/kotlin/com/specwithcode/wire/ProviderOptionDescriptorTest.kt | Test: cd apps/android && ./gradlew :wire:test

### T-02 Model choices, traits and picker logic
- AC: AC-02 | Files: apps/android/sync/src/main/kotlin/com/specwithcode/sync/ModelChoices.kt, apps/android/sync/src/main/kotlin/com/specwithcode/sync/ModelTraits.kt, apps/android/sync/src/main/kotlin/com/specwithcode/sync/ModelPicker.kt, apps/android/sync/src/main/kotlin/com/specwithcode/sync/Model.kt, apps/android/sync/src/main/kotlin/com/specwithcode/sync/ShellSummaries.kt, apps/android/sync/src/test/kotlin/com/specwithcode/sync/ModelPickerTest.kt | Test: cd apps/android && ./gradlew :sync:test

### T-03 Engine: send with a model, handoff, increment progress, withheld output
- AC: AC-03, AC-05, AC-06, AC-08, AC-09 | Files: apps/android/sync/src/main/kotlin/com/specwithcode/sync/AppEngine.kt, apps/android/sync/src/main/kotlin/com/specwithcode/sync/LiveThreadControls.kt, apps/android/sync/src/main/kotlin/com/specwithcode/sync/LiveSessions.kt, apps/android/sync/src/main/kotlin/com/specwithcode/sync/LiveEngine.kt, apps/android/sync/src/main/kotlin/com/specwithcode/sync/FixtureEngine.kt, apps/android/sync/src/main/kotlin/com/specwithcode/sync/FixtureSample.kt, apps/android/sync/src/main/kotlin/com/specwithcode/sync/FixtureThreadControls.kt, apps/android/sync/src/main/kotlin/com/specwithcode/sync/ThreadControls.kt, apps/android/sync/src/main/kotlin/com/specwithcode/sync/TranscriptMapper.kt, apps/android/sync/src/test/kotlin/com/specwithcode/sync/LiveEngineTest.kt, apps/android/sync/src/test/kotlin/com/specwithcode/sync/FixtureEngineTest.kt | Test: cd apps/android && ./gradlew :sync:test

### T-04 Model picker and options in the chat and new thread screens
- AC: AC-03, AC-04 | Files: apps/android/app/src/main/kotlin/com/specwithcode/android/ui/components/ProviderMark.kt, apps/android/app/src/main/res/drawable-nodpi/provider_*.png, apps/android/app/src/main/res/drawable/provider_unknown.xml, apps/android/app/src/main/kotlin/com/specwithcode/android/app/ThreadControlPrefs.kt, apps/android/app/src/main/kotlin/com/specwithcode/android/app/AppSession.kt, apps/android/app/src/main/kotlin/com/specwithcode/android/app/AppViewModel.kt, apps/android/app/src/main/kotlin/com/specwithcode/android/AppNavHost.kt, apps/android/app/src/main/kotlin/com/specwithcode/android/MainActivity.kt, apps/android/sync/src/main/kotlin/com/specwithcode/sync/ModelDraft.kt, apps/android/sync/src/test/kotlin/com/specwithcode/sync/ModelDraftTest.kt, apps/android/app/src/main/kotlin/com/specwithcode/android/ui/chat/ModelPickerSheet.kt, apps/android/app/src/main/kotlin/com/specwithcode/android/ui/chat/ModelOptionsChip.kt, apps/android/app/src/main/kotlin/com/specwithcode/android/ui/chat/ChatViewModel.kt, apps/android/app/src/main/kotlin/com/specwithcode/android/ui/chat/ChatScreen.kt, apps/android/app/src/main/kotlin/com/specwithcode/android/ui/newthread/NewThreadScreen.kt, apps/android/app/src/main/kotlin/com/specwithcode/android/ui/newthread/NewThreadViewModel.kt, apps/android/app/src/test/kotlin/com/specwithcode/android/ThreadControlsTest.kt | Test: cd apps/android && ./gradlew :app:testDebugUnitTest

### T-05 Handoff, increment and thread info sheets, withheld output row
- AC: AC-05, AC-06, AC-07, AC-08 | Files: apps/android/app/src/main/kotlin/com/specwithcode/android/ui/chat/ThreadSheets.kt, apps/android/app/src/main/kotlin/com/specwithcode/android/ui/chat/ChatViewModel.kt, apps/android/app/src/main/kotlin/com/specwithcode/android/ui/chat/ChatScreen.kt, apps/android/app/src/main/kotlin/com/specwithcode/android/ui/chat/TranscriptRows.kt, apps/android/app/src/test/kotlin/com/specwithcode/android/ThreadControlsTest.kt, apps/android/app/src/androidTest | Test: cd apps/android && ./gradlew test :app:assembleDebug

### T-06 Docs and full check
- AC: AC-09 | Files: apps/android/README.md, docs/studio/provider-logos.md | Test: cd apps/android && ./gradlew test :app:assembleDebug
