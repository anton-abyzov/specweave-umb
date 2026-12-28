# Save a picture from an iPhone chat to Photos

## Problem

On December 27, 2026 the owner reported that a picture generated in a chat cannot be saved from the iPhone. The iPhone app is the native SwiftUI app in `apps/ios` (sessions on m4 carry `SpecWithCode/1.0.5 (iOS; build 1994)`, the format of `SWCKit/Sources/SWCTransport/PhoneUserAgent.swift`). Paths below are relative to `repositories/anton-abyzov/specwithcode/apps/ios`, read at app commit `0fc75f4f2`.

- No picture surface offers Save or Share. A reply picture is an `AsyncImage` in a plain button with no menu (`SWCKit/Sources/Weave/Markdown/MarkdownMedia.swift:230-258`). The file viewer's header has only Copy path and Close (`SWCKit/Sources/SWCFeatures/Chat/HostFileViewer.swift:75-90`). A message photo's full-screen view has only Close (`SWCKit/Sources/SWCFeatures/Chat/ChatAttachments.swift:171-181`). `UIActivityViewController`, `PHPhotoLibrary` and `UIImageWriteToSavedPhotosAlbum` appear nowhere in `apps/ios`.
- The app has no `NSPhotoLibraryAddUsageDescription` (`project.yml:64-67` lists camera, local network, microphone and speech only). The viewer shows a picture in a `WKWebView` with default settings (`HostFileViewer.swift:261-280`), so WebKit's own long-press menu is the only save path, and its "Save to Photos" writes to the library from the app process: without the usage string iOS terminates the app, and with it WebKit reports no result.
- WebKit's "Share…" in that menu shares the signed asset URL, which carries a one-hour bearer token (`apps/server/src/http.ts:534`), instead of the picture.
- The machine is not the cause. On m4 the iPhone sessions hold `filesystem:read`, and in `userdata/logs/server.trace.ndjson*` 100 of 104 `ws.rpc.assets.createUrl` calls and 24 of 24 `assetFileResponse` calls succeeded; the 4 failures are `AssetWorkspaceAssetNotFoundError: Media file was not found.` The machine's session records are per device and carry no account email, so the reporting account could not be told apart further.
- A HEIC picture on the machine never draws: `heic` is in `MarkdownMedia.drawable` (`MarkdownMedia.swift:22`) but not in `HostFileLink.kinds` (`SWCKit/Sources/Weave/Markdown/HostFileLink.swift:19-26`), and `hostImagePath` needs both.

## Scope

In: Save to Photos and Share for a picture in a reply (touch and hold), in the file viewer (header buttons) and in a message photo's full-screen view; the Photos add-only usage string; turning off WebKit's own image menu in the file viewer; HEIC as a picture kind; a fixture picture, unit tests and a simulator UI test with before and after screenshots.

Out: the Expo app in `apps/mobile` (Android; it already has "Save or share"); videos, PDFs and other files; copying a picture to the clipboard; tool-output images (the iPhone app does not draw them); a TestFlight upload; a desktop release.

## Acceptance Criteria

- [ ] AC-01: Touch and hold on a picture in a reply opens a menu with "Save to Photos" and "Share…". For a picture on the machine both use the full-size file, also when the reply shows a thumbnail. A web picture offers the same two actions.
- [ ] AC-02: The file viewer's header shows Share for every picture and Save to Photos for PNG, JPEG, GIF, WebP, AVIF and HEIC (not SVG), with labels "Save to Photos" and "Share" and identifiers `hostFile.save` and `hostFile.share`. Other file kinds show neither.
- [ ] AC-03: A message photo's full-screen view has the same two actions (`message.attachment.save`, `message.attachment.share`). They use the machine's copy when it exists, not the 320-pixel preview.
- [ ] AC-04: Save to Photos asks for add-only access the first time, writes the original bytes (a GIF stays animated, no re-encode) and answers "Saved to Photos". When access is denied it says so and offers Open Settings. A file that is too large (over 64 MB), not a picture, or missing gets a sentence that names the reason. No state leaves a spinner behind.
- [ ] AC-05: Share opens the system share sheet with a file named after the picture, with an extension that matches its bytes. The signed URL is never shared, and the temporary copy is removed after the sheet closes and at the next launch.
- [ ] AC-06: The built app's Info.plist has `NSPhotoLibraryAddUsageDescription` and no `NSPhotoLibraryUsageDescription`. Long press inside the file viewer's web view no longer opens WebKit's image menu.
- [ ] AC-07: `![photo](/abs/path/photo.heic)` draws in a reply and opens in the viewer.
- [ ] AC-08: `swift test` covers naming, type detection from bytes, the size limit, HTTP status handling, fixture file URLs and Photos error mapping. A simulator UI test on the `artifacts` fixture saves the fixture picture from the reply and from the viewer and opens the share sheet, with screenshots before and after the change in `reports/`.

## Approach

Order: fixture and the failing UI test (T-01), export logic (T-02), UI (T-03), proof (T-04).

- New `SWCKit/Sources/SWCFeatures/Chat/PictureExport.swift`: pure rules (`PictureExport`: type from the first bytes, file name, limit, error mapping), a downloader on an ephemeral `URLSession` with the phone's user agent that stages `tmp/picture-export/<uuid>/<name>`, and a `PHAssetCreationRequest` saver behind `#if os(iOS)`. The package also builds for macOS, where `swift test` runs.
- New `SWCKit/Sources/SWCFeatures/Chat/PictureActions.swift`: one `PictureExporter` (state: busy, toast, share item, denied alert) and one modifier that presents the share sheet and the alert. All three surfaces use it, so the words and failures are the same everywhere.
- `MarkdownImageLoader` gains optional `save` and `share` closures (Weave cannot see the engine); `MarkdownImageView` adds the context menu only when they are set. `ChatView.swift` is already over the 1,500-line limit, so the loader moves out of it into the new modifier and the file shrinks.
- The viewer keeps the web view for display and sets `allowsLinkPreview = false`.
- Rejected: `UIImageWriteToSavedPhotosAlbum` (re-encodes, loses animation); only adding the usage string (WebKit's save stays silent and its Share leaks the token); `ShareLink` (no completion, so the temporary file cannot be removed when the sheet closes); saving the bytes already on screen (a fallback picture is a thumbnail).
- Risks: a share sheet presented from inside a sheet or a full-screen cover; the context menu inside selectable text and inside a user bubble that has its own menu. Both are checked in the simulator.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Two actions, "Save to Photos" and "Share…", instead of one "Save or share" as on Android: saving is the request, and one tap is shorter than the share sheet.
- D-02 Add-only Photos access; the app never reads the library.
- D-03 SVG gets Share only: Photos takes no vector files.
- D-04 Limit 64 MB per picture.
- D-05 WebKit's long-press menu is turned off in the viewer for every file kind, since its Share hands out the signed URL.
- D-06 The usage string: "Save pictures from your chats to your photo library."
### Open
- none

## Tasks

### T-01 Fixture picture and a UI test that fails today
- AC: AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/FixtureArtifacts.swift, repositories/anton-abyzov/specwithcode/apps/ios/UITests/PictureSaveUITests.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCFeaturesTests/FixtureEngineTests.swift | Test: cd apps/ios && make sim-build && make sim-test ONLY=SpecWithCodeUITests/PictureSaveUITests (red before T-03)

### T-02 Export rules, downloader and Photos saver
- AC: AC-04, AC-05, AC-07, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat/PictureExport.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCFeaturesTests/PictureExportTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/Weave/Markdown/HostFileLink.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCFeaturesTests/HostFileLinkTests.swift, repositories/anton-abyzov/specwithcode/.github/workflows/ios-device-layout.yml | Test: cd apps/ios/SWCKit && swift test --filter "PictureExportTests|HostFileLinkTests|MarkdownMediaTests"

### T-03 Save and Share on the three surfaces, usage string
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat/PictureActions.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/Weave/Markdown/MarkdownMedia.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat/ChatView.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat/HostFileViewer.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat/ChatAttachments.swift, repositories/anton-abyzov/specwithcode/apps/ios/App/SpecWithCodeApp.swift, repositories/anton-abyzov/specwithcode/apps/ios/project.yml, repositories/anton-abyzov/specwithcode/apps/ios/README.md, repositories/anton-abyzov/specwithcode/CHANGELOG.md | Test: cd apps/ios && make sim-build && make sim-test ONLY=SpecWithCodeUITests/PictureSaveUITests && make test-core

### T-04 Proof: screenshots, review, pull request
- AC: AC-06, AC-08 | Files: .specweave/increments/2082-iphone-save-chat-picture/reports/ | Test: plutil -p on the built app's Info.plist shows the usage string; before and after screenshots saved; ArtifactRenderingUITests still green
