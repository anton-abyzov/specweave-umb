# iPhone model picker: remembered labels and search punctuation

## Problem

The GPT-6.2 Sol review of the iPhone model picker (specwithcode PR #854, merged as `5420f6b6f`) left two minor bugs open. Both are still on main (`f109ab8ae`).

1. A model sent with a queued message can leave the machine's list. The sheet then shows it under "No longer listed", named from the choices picked in that chat. `ChatView.setModel` keeps only the last four picks, so after four others the row shows a raw identifier and no logo. Going back to the thread's own model while another is queued is never remembered, with the same result.
2. Search splits the query on spaces but provider labels on punctuation. `Copilot (Work)` becomes `copilot` and `(work)`, and `(work)` never matches the provider word `work`, so nothing is found.

## Scope

In: the phone's remembered picks and the phone's search. Out: the desktop picker, models queued from another device (the phone never had their label), capability words, and dropping the sent model when the chat is left or the app goes to the background (existing behaviour at `ChatView.swift:164-167`, review finding 2).

## Acceptance Criteria

- [ ] AC-01: After a queued model leaves the list, its row keeps the name, provider and logo it was picked with, however many other models were picked in that chat since.
- [ ] AC-02: The thread's own model, picked again while another is queued, is remembered the same way.
- [ ] AC-03: Searching a provider's label as written, with brackets or other punctuation (`Copilot (Work)`), lists that provider's models as exact matches. A closed bracket ends its word, so `(Work)` does not match `Copilot (Workshop)`.
- [ ] AC-04: A half-typed label (`Copilot (`, `Copilot (wo`) keeps finding them. A query with no letters or digits finds nothing.
- [ ] AC-05: Searches without punctuation and model names with it (`gpt-6.2`, `5.5`) find what they found before. A provider whose own label carries the typed text (`GPT-6.2 Labs`) is listed too, per AC-03.

## Approach

1. `ModelPicker.remembering(_: ModelChoice, in:)` moves a pick to the front and drops only its own duplicate. `setModel` calls it for every pick. The list lives in memory per chat and is bounded by the distinct models picked by hand.
2. `ModelPicker.search` drops tokens without letters or digits. A token with punctuation also matches when its words are consecutive words of the provider label or instance, the last one as a prefix unless the token ends in punctuation. `unlisted` prefers the exact remembered model over a variant of it. Model names keep the literal match, so `gpt-6.2` stays precise. A bracketed token is stripped before typo matching.

Rejected: a larger limit (moves the bug), pinning the queued model (misses a failed send that restores an earlier queued one), splitting every token on punctuation (`gpt-6` would match GPT-5.6).

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01: No limit on remembered picks per chat, in memory only.
### Open
- none

## Review

Order: Gemini 4 Neon on Copilot Enterprise, then GPT-6.2 Sol. Fresh context, exact head.

## Tasks

### T-01 Remember every pick and search labels with punctuation
- AC: AC-01, AC-02, AC-03, AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/ModelPicker.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Navigation/Router.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat/ChatView.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCSyncTests/ModelPickerTests.swift | Test: `swift test --filter ModelPickerTests` in `apps/ios/SWCKit` of the app repository
