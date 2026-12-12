# 1551 Installed page apps get their own icon

## Problem

The owner compared our "Install as app" with Claude's artifact apps (video `https://www.youtube.com/watch?v=ZUJA9v42Lx8`, November 28, 2026) and saw no icon of the app's own. That's accurate. Every launcher we write copies SpecWithCode's icon:

- on macOS, `buildMacBundle` copies `host.icons.macIcns` into `Contents/Resources/AppIcon.icns`;
- Windows shortcuts use `host.icons.windowsIcon`;
- Linux entries use `host.icons.linuxIcon`;
- page windows on Windows and Linux use SpecWithCode's icon too.

So the Dock, Finder, Spotlight, Launchpad and app switcher show the ">=" icon for every installed page. The installed app on M5 proves it: `~/Applications/SpecWithCode Apps/Work that keeps going.app`.

Claude desktop 7.37095.0 gives each app its own icon. The details come from `app.asar`, `.vite/build/index.chunk-COy-FIv6.js`:

- A page can declare an icon: `<link rel="apple-touch-icon" data-artifact-icon href="data:image/png;base64,…">`, a square PNG of 16 to 1024 px and at most 256 KB.
- Otherwise Claude draws one: the first letter of the name in white on a gradient, with a hue taken from the artifact id.
- On macOS the image is masked to the system squircle and written as a multi-size `app.icns`.

The video also shows other differences. They are collected in a gap table under `reports/`.

## Scope

**In:**

- a per-app icon on macOS (bundle, Dock, Finder, Spotlight), Windows (Start menu and Desktop shortcuts, taskbar window) and Linux (desktop entry, window);
- a page-declared PNG icon, read from the installed version's file;
- a letter-and-hue icon when the page declares none;
- existing installs get their own icon at the next start;
- a short "Updated" notice when the window shows a newer version than it showed last time;
- the gap table with proof, checked by a review from another model family.

**Out:**

- per-OS packaging or signing beyond today's ad-hoc signing (decision "Installed page apps");
- refreshing the icon when a later version declares a different one;
- keeping a menu bar app running after its window closes;
- a central list of installed apps.

The last two are follow-ups named in the gap table. See D-04.

## Acceptance Criteria

- [ ] AC-01: A page installed on macOS gets a launcher whose `Contents/Resources/AppIcon.icns` is not SpecWithCode's icon. On macOS 26 and later the art fills the canvas, so the system masks it with no grey frame (D-10). It is a valid icns with 16, 32, 64, 128, 256, 512 and 1024 px PNG entries. The bundle still verifies with `codesign --verify --strict`, and its cdHash is recorded. On M5, with the released build, a newly installed page shows its own icon in the Dock. A screenshot of it is in `reports/`.
- [ ] AC-02: The page declares `<link rel="apple-touch-icon" data-artifact-icon href="data:image/png;base64,…">`, a square PNG of 16 to 1024 px and at most 256 KB, in the installed version's file. When the page is one of this machine's own pages, that image becomes the app's icon; a page served by another machine gets the letter icon (D-08). Any other form is ignored, and the letter icon is used. That covers a remote URL, a non-PNG image, a non-square or oversized image, and a file over 256 KB.
- [ ] AC-03: Without a declared icon, the icon is the first character of the app's name, uppercased, in white on a gradient. Its hue comes from the page's identity (environment, thread and title), so the same page always gets the same hue and different pages usually differ (360 hues, so two pages can share one).
- [ ] AC-04: On Windows, the Start menu and Desktop shortcuts point at a per-install `.ico`. On Linux, the entry's `Icon=` points at a per-install `.png`. On both, the page's window uses that icon. Uninstall removes the per-install icon files.
- [ ] AC-05: At start, an existing install without an icon marker gets its own icon and a marker. A macOS shim bundle is re-signed and its hash re-recorded; Windows shortcuts and Linux entries are rewritten. An install with a marker is left alone, also when its drawing failed; a Windows shortcut that could not be rewritten gets no marker, so it is tried again. A launcher whose text files were changed by hand is left alone, as today; one with a Finder custom icon keeps that icon and is only marked, until a rebuild (D-09). A hand-replaced `AppIcon.icns` is replaced once (D-09). A migrated macOS install shows its new icon in Finder and the Dock, with a screenshot in `reports/`.
- [ ] AC-06: When the icon cannot be drawn, the install still succeeds with SpecWithCode's icon and a warning is logged. Drawing can fail because there is no GPU, the renderer crashes or it times out after 10 s.
- [ ] AC-07: The page's window shows an "Updated" notice in its header when it opens a version other than the one it showed last time, and only then. The notice counts from when that version's page reported from the frame (the published page's own bootstrap script sends its size; an error response or failed load never does) and goes away on its own; a newer version arriving meanwhile gets its own count.
- [ ] AC-08: The gap table in `reports/gap-table.md` covers icon, Dock, Spotlight, window chrome, updates, offline, close, uninstall, permissions, platforms and the apps list. Each row has Claude's behaviour, ours and the proof. A review by another model family checks it, and its findings are answered in the report.

## Approach

### Drawing

`ArtifactAppIcons.ts` is a new pure module. It holds:

- the hue hash (`h = (h*31 + code) % 360` over the install id);
- the first grapheme of the name (`Intl.Segmenter`);
- the declared-icon reader: parse5 over the head (D-11), the first `<link>` with `rel` containing `apple-touch-icon` and a `data-artifact-icon` attribute, then a base64 data-URL check; PNG width and height are read from the IHDR chunk;
- the icns and ico encoders: PNG entries only, `ic04`-free; ico entries are Vista PNG entries;
- the page script that draws the icon.

### Rendering

A new `renderIcon` on `ArtifactAppInstallerHost` opens one detached, sandboxed `WebContentsView` on `about:blank`, with no preload and no node (see D-07). The script waits for a declared image's `load` event; `decode()` never settles in a view that is not on screen. In it, `executeJavaScript` runs the drawing script on a canvas and returns PNG data URLs for every size:

- a squircle-masked set for macOS, a 1024 canvas with the art at 824 px;
- a full-bleed rounded set for Windows and Linux.

The window is destroyed in `finally`, and a 10 s timeout applies. A declared image passes the static checks first, then is drawn into the same canvas, so it goes through the same masking.

### Writing

`ArtifactAppIconFiles.ts` is a new Effect service. It:

- reads the installed version's file through the local pages folder (the same path the power service reads);
- renders the icon and encodes it;
- for Windows and Linux, writes `<stateDir>/artifact-app-icons/<installId>.{ico,png}` through a temp file and a rename;
- removes those files on uninstall.

The service owns this so `ArtifactAppInstaller.ts` stays under 1,500 lines.

### Installer

- `buildMacBundle` takes the icns bytes and writes them in place of the stock copy. It falls back to the stock icon when there are none.
- `locateLauncher` takes an icon path override for Windows and Linux.
- `upgradeOne` also rebuilds an owned, current-shim bundle that has no icon marker (D-05). The marker, not the icon's bytes, is the one-time trigger.
- A small pass for Windows and Linux gives each owned launcher without a per-install icon file its icon, rewriting the shortcut or entry. Ownership checks ignore the icon (Windows compares target, args and AppUserModelID; Linux drops `Icon=`), so ownership is unchanged.

### Windows

`ArtifactAppWindows.ts` uses the per-install icon on Windows and Linux when the file exists.

### Updated notice

`ArtifactAppView.tsx` keeps the last shown attachment id per install in `localStorage`. When the shown version differs from it, a chip reads "Updated" for 4 s.

### Rejected

- **Node-side rasterising** (sharp, canvas npm): a native dependency per OS, and text rendering needs fonts.
- **`sips` or `iconutil`:** macOS only.
- **Reading the icon from the live page's DOM after it loads:** the page sits in a sandboxed cross-origin iframe, and the file read is the same source the power consent already trusts.

### Risks

- Offscreen rendering on a headless Linux box with no GPU. Covered by AC-06's fallback.
- Changing `AppIcon.icns` changes the cdHash. The upgrade path already re-records the hash and keeps a running old shim accepted until quit.

## Decisions

### Asked
- none (the owner asked for parity; the coordinator set "per-app icon first, within decision Installed page apps")

### Defaulted (change any before sw-do)
- **D-01 Icon source:** the page-declared PNG (Claude's exact contract, data URL only), else a letter on a hue gradient. Claude's hosted stock glyph URLs are not supported, because they live on Claude's origin. Reversible.
- **D-02 When the icon is fixed:** at install, from the installed version. Later versions do not change it. Reversible; a later increment can refresh it at start.
- **D-03 Where Windows and Linux icons live:** `<desktop stateDir>/artifact-app-icons/`, private to the app, removed on uninstall. Reversible.
- **D-04 Out of this increment:**
  - Keeping a menu bar page running after its window closes. It changes the page lifecycle and the power sessions.
  - A central apps list. It is new UI in SpecWithCode's menu.

  Both go in the gap table as follow-ups. Reversible.
- **D-05 Migration trigger:** a private per-install marker, `<stateDir>/artifact-app-icons/<installId>.json`, written once the icon is in place. It is also written when drawing failed, so a failure never loops. An install without one gets its icon at the next start, whatever stock icon its bundle carries. Script launchers (development builds only) are not migrated. Reversible.
- **D-06 Hue source:** a hash of the page's identity (environment, thread, title), so reinstalling a page keeps its colour. Reversible.
- **D-07 Rendering view:** a detached `WebContentsView` (a hidden window broke the next load and could end the app on Windows), sandboxed, no preload, its own partition with every request other than `data:` and `about:` cancelled, created only after the app is ready. Only the document head is scanned for the declared icon. Reversible.
- **D-08 Pages from another machine:** the declared icon is read only from this machine's own page files, so a page installed from another machine gets the letter icon. Fetching it would need a new remote read path at install time. Found by the cross-family review; reversible.
- **D-09 Hand-edited macOS icons:** a Finder custom icon (`Icon\r`) is kept and the install is only marked, until the launcher must be rebuilt because SpecWithCode moved or its launcher changed: a signed bundle cannot hold a Finder icon, so the rebuild keeps the bundle's existing icon file; a replaced `AppIcon.icns` is not part of the ownership check and is replaced once at migration. Found by the cross-family review; reversible.
- **D-10 macOS 26 and later:** the icon fills the whole canvas and the system masks it, because macOS 26 puts any icon that leaves transparent margins inside a grey frame. Older macOS gets the squircle on the icon grid. Checked with `NSWorkspace iconForFile` on macOS 27 (`reports/macos-icon-before-after.png`). Reversible.

- **D-11 Head parsing:** the declared link is found with parse5, the HTML standard's parser, with scripting on as in the page's frame, so the shell reads the head as the browser does (round-2 and round-3 reviews; a hand tokenizer missed implied head ends, `--!>` and character references). parse5 8.0.1 was already in the lock. Reversible.

### Open
- none

## Tasks

### T-01 Icon drawing script, declared-icon reader, hue and icns/ico encoders
- AC: AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/artifactApps/ArtifactAppIcons.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/artifactApps/ArtifactAppIcons.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/artifactApps/ArtifactAppIcons.test.ts

### T-02 Rendering on the host and the per-install icon files service
- AC: AC-04, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/artifactApps/ArtifactAppInstallerHost.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/artifactApps/ArtifactAppIconFiles.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/artifactApps/ArtifactAppIconFiles.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/main.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/artifactApps/ArtifactAppIconFiles.test.ts

### T-03 Installer: own icon at install, uninstall cleanup, migration at start
- AC: AC-01, AC-04, AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/artifactApps/ArtifactAppInstaller.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/artifactApps/artifactAppInstallerTestHarness.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/artifactApps/ArtifactAppInstaller.icons.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/artifactApps/

### T-04 Page windows on Windows and Linux use the page's icon
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/artifactApps/ArtifactAppWindows.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/artifactApps/ArtifactAppWindows.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/artifactApps/ArtifactAppWindows.test.ts

### T-05 "Updated" notice in the page window
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/artifactApps/ArtifactAppView.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/artifactApps/artifactAppUpdated.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/artifactApps/artifactAppUpdated.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/artifactApps/artifactAppUpdated.test.ts

### T-06 Docs: icons and the updated notice
- AC: AC-01, AC-02, AC-07 | Files: repositories/anton-abyzov/specwithcode/docs/studio/installed-pages.md | Test: grep -q "## Icons" repositories/anton-abyzov/specwithcode/docs/studio/installed-pages.md

### T-07 Gap table with proof and a cross-family review
- AC: AC-08 | Files: .specweave/increments/1551-installed-page-app-icons/reports/gap-table.md | Test: grep -q "Review" .specweave/increments/1551-installed-page-app-icons/reports/gap-table.md

### T-08 Released build on M5: new and migrated installs show their own icon
- AC: AC-05, AC-01 | Files: .specweave/increments/1551-installed-page-app-icons/reports/dock-icon.png | Test: test -s .specweave/increments/1551-installed-page-app-icons/reports/dock-icon.png
