# Clear button in search and filter fields

## Problem

On December 29, 2026 the owner had "Video factory for viral SpecWithCode reels" in the Threads panel's search field and no way to empty it in one click: the field shows a search icon and a microphone only. He asked for a clear control "here and in other places where it's applicable". About 45 other search and filter fields of the desktop and web app have the same gap or only the browser's own X, which a keyboard cannot reach. The sidebar thread search, settings search, project settings search and Move thread dialog already have one, as do the iPhone and Android drawer searches.

## Scope

In: one shared clear button on the web and desktop app's search and filter fields, and the native iPhone, Android and Expo mobile search fields that lack one.

Out: form fields, path, address and name fields, the message composer, and the two find bars (conversation, report), whose X already closes them in one click.

## Acceptance Criteria

- [x] AC-01: With text in the Threads panel's search field, a button named "Clear search" shows beside the microphone. One press empties the field, brings the full list back, and leaves focus in the field. It is absent while the field is empty.
- [x] AC-02: The button is reached with Tab and pressed with Enter or Space, and has a 44 px touch target.
- [x] AC-03: Every other web search and filter field in scope shows the same shared button. Fields that had their own keep it, and none shows two.
- [x] AC-04: Existing Escape actions are unchanged: the Threads field clears when filled and closes when empty.
- [x] AC-05: Clearing a field that is being dictated into turns its microphone off.
- [x] AC-06: The iPhone project thread search, the Android project thread search and model search, and the mobile branch, archived threads and license searches show a clear button while they hold text.

## Approach

1. `components/ui/search-clear.tsx`: `SearchClearButton` empties the nearest input through a real `input` event, so each field's own `onChange` resets its page, timers and popup.
2. `Input` draws it for `type="search"` (or `clearable`), `ComboboxSearchInput` and `CommandPaletteContent` draw it by default, so new search fields get it without extra code.
3. Bare `<input>` fields place it as a sibling. The browser's own X is hidden once, in `index.css`.
4. Native: the same control each platform's drawer search already uses.

Rejected: a clear callback per field, which would repeat and drift from `onChange`; the browser's own X, which has no name and no keyboard access.

## Decisions

### Asked
- none
### Defaulted
- D-01 The X sits after the microphone, as in the sidebar and phone drawers.
- D-02 Find bars keep only their close button; a second X beside it would be ambiguous.
### Open
- none

## Tasks

### T-01 Shared clear button on web and desktop
- AC: AC-01, AC-02, AC-03, AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/** | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/chat/ModelPickerContent.test.tsx

### T-02 Clear button in native search fields
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/ios/**, repositories/anton-abyzov/specwithcode/apps/android/**, repositories/anton-abyzov/specwithcode/apps/mobile/** | Test: cd repositories/anton-abyzov/specwithcode/apps/ios/SWCKit && swift build
