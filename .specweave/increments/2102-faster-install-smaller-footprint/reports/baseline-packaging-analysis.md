# Baseline: packaging analysis and size cuts (Persi 1.3.49)

Analysis only, December 28, 2026. Source: `anton-abyzov/persi` at `origin/main` `66dab9b3a9`. Installed app: `/Applications/Persi.app`, version 1.3.49 (`Contents/Info.plist`). Release assets: GitHub release `v1.3.49` and `v1.1.66` (the December 9 release). Scratch scripts and raw output: `~/.specwithcode/m4/scratch/2026-12-28-install-footprint-baseline/packaging/` (`asar_report.py`, `out/asar-report.json`, `out/asar-files.tsv`, `release-sizes*.tsv`, `zipcd.py`, `zipfiles.py`, `dmgfmt.py`, `winzip/*.files.tsv`).

"Measured" means a byte count read from a file, a release asset or a test compression on this Mac. "Hypothesis" means an inference not yet checked by a build.

## Summary

The DMG did not grow 38 MB. December 9's DMG (`SpecWithCode-1.1.66-arm64.dmg`) is 186,013,988 bytes (177.4 MiB) and today's (`Persi-1.3.49-arm64.dmg`) is 215,128,465 bytes (205.2 MiB). The real growth is +29,114,477 bytes; "177 to 215" compared MiB with MB.

About 73% of that growth (21.2 MB compressed) is two macOS Jarvis helpers that each statically link sherpa-onnx and ONNX Runtime and ship unstripped. The rest is app.asar JavaScript growth (+14.8 MB raw, +5.65 MB compressed) and a new icon (+0.9 MB).

The biggest single cut is outside the app: the macOS server tarball `studio-<version>-<hash>.tar.gz` (168.5 MB) carries 212.7 MB of source maps and 130 MB of natives for other platforms. Dropping both takes it to roughly 70 MB compressed (measured parts, combined total is a hypothesis).

There is no artifact size budget anywhere in CI or the release scripts.

## 1. Packaging pipeline

### Desktop app (electron-builder 26.15.6)

There is no `electron-builder.yml`. `scripts/build-desktop-artifact.ts` (5,134 lines) writes the whole config into a staged `package.json` `build` key (`createBuildConfig`, `scripts/build-desktop-artifact.ts:3436-3766`), installs production dependencies in the stage, then runs `electron-builder --projectDir <stage> --publish never` (`:4938-4962`).

| Setting | Value | Where |
|---|---|---|
| `files` | exclusions only: `@cursor/sdk-*`, `@anthropic-ai/claude-agent-sdk-*`, `**/*.map`, `**/*.d.cts`, staging copies of helpers | `DESKTOP_FILE_EXCLUSIONS`, `:1145-1186` |
| mac extra `files` | drop node-pty `win32-*` prebuilds, `conpty`, the other darwin arch | `:1188-1210` |
| linux extra `files` | also drop darwin prebuilds | `:1194-1197` |
| `asar` | default (on) on mac and linux; Windows `asar.smartUnpack: false` with `asarUnpack` `{**/*.node,**/*.dll,**/*.exe,**/*.so,**/*.so.*,**/*.dylib}` | `:3489-3491`, `:1222-1223` |
| `compression` | not set, so electron-builder `normal` | absent in `:3466-3505` |
| `electronLanguages` | `["en-US"]` | `:1144`, `:3473` |
| `extraResources` | cursor-sdk platform package to `node_modules/@cursor`, resource-monitor, CLI shims, mac updater, mac voice helpers (`studio-voice`, `persi-live-control`, `persi-jarvis2-control`), screen-control; Linux capture helpers, whisper, browser-secret; Windows `server.asar` sidecar, WSL runtime tarball, Jarvis helper | `:3492-3504`, `:1290-1424` |
| `mac` | targets `dmg` + `zip`, custom `sign` script when signed | `:3544-3596` |
| `dmg` | title, background, window, icon layout; no `format`, so `UDZO` | `:3599-3619`; default in `dmg-builder/out/dmg.js:122-131` |
| `linux` | `AppImage` + `deb`, `afterPack` = `scripts/linux-after-pack.ts`, `toolsets.appimage` 1.0.3 | `:3621-3665` |
| `deb` | fpm, xz (electron-builder default `FpmTarget.js:276`), `XZ_DEFAULTS=-T0` | `:3667-3732`, `:4903-4907` |
| `appImage` | no `compression`, so squashfs gzip | `app-builder-lib/out/targets/appimage/AppImageTarget.js:84-92` |
| `nsis` | `differentialPackage: true`, custom include | `:3740` |
| `publish` | GitHub feed per channel, `null` for unconfigured Windows | `:3506-3527` |
| `afterSign` | none | |

The stage `package.json` merges server and desktop runtime externals into one dependency list on mac and linux (`:4760-4773`) and installs them with `vp install --prod` (`STAGE_INSTALL_ARGS`, `:1143`; run at `:4843-4851`). That is a real pnpm install into the stage, not `pnpm deploy`. Windows instead packs the server tree into `resources/server.asar` with a hoisted install (`:3924-3956`).

A self-containment check extracts the built app.asar and loads the server bundle the way WSL does (`:4973-4990`). The Windows payload has a file-count limit of 80 (`WINDOWS_PACKAGED_PAYLOAD_FILE_LIMIT`, `:1252`).

### Bundlers

| Bundle | Tool | Minify | Source maps | Splitting | Externals |
|---|---|---|---|---|---|
| Server `apps/server/dist` | tsdown via `vp pack` | off (not set) | emitted (`sourcemap: !packExecutable`, `apps/server/vite.config.ts:91`) | yes, rolldown chunks (`binCli-*.mjs`, `Effect-*.mjs`, ...) | `CLI_RUNTIME_EXTERNAL_PREFIXES` (`scripts/lib/cli-external-packages.ts:28-55`): cursor sdk, playwright-core, node-pty, ffi-rs, fff, keyring, passkeys, node-addon-api, typescript-legacy, plus Cursor's disk closure (zod, protobuf, connectrpc, statsig, undici) |
| Desktop main and workers `apps/desktop/dist-electron` | tsdown via `vp pack`, CJS | off | emitted (`sourcemap: true`, `apps/desktop/vite.config.ts:79` and every entry) | `codeSplitting: false` for main | electron plus desktop runtime externals |
| Web client `apps/server/dist/client` | Vite (rolldown) | on (default) | controlled by `STUDIO_WEB_SOURCEMAP` (`apps/web/vite.config.ts:71-84`, `:376`) | yes | n/a |

Source maps: the desktop app excludes them (`"!**/*.map"`, `scripts/build-desktop-artifact.ts:1157`; measured zero `.map` files in app.asar). The Windows sidecar excludes them (`:1235`). The CLI archive strips client maps (`scripts/build-cli-archive.ts:272-281`). The macOS and Linux server tarballs ship every map (below). Nothing enables source maps at runtime: no `--enable-source-maps`, `setSourceMapsEnabled` or `source-map-support` in `apps/server/src`, `apps/desktop/src` or `scripts/studio-fleet` (the only hit is a process-label regex, `apps/server/src/resourceTelemetry/ProcessLabels.ts:40`).

### Server tarballs and CLI archives

| Asset | Builder | Contents | Compression |
|---|---|---|---|
| `studio-<v>-<hash>.tar.gz` (macOS server, 168,536,180 bytes) and `studio-<v>-linux-<arch>-<hash>.tar.gz` (168.6 MB each) | `scripts/studio-fleet/bundle.mjs`, called by `scripts/release/release.sh:860-881` | `cpSync` of all of `apps/server/dist` including maps (`bundle.mjs:99`), then whole pnpm store volumes for each runtime package (`:191-251`); "every native dependency ships its builds for all supported targets" (`:49-50`, `release.sh:855`) | `/usr/bin/tar -czf` (`bundle.mjs:318`) |
| `studio-<v>-win32-<arch>.zip` (107-118 MB) | `scripts/build-cli-archive.ts` | Node SEA `specweave-studio.exe`, client without maps, hoisted runtime externals with foreign prebuilds removed (`:226-249`) | zip; `tar.gz` on other platforms because GNU tar lacks built-in xz (`:105-107`) |

`scripts/install.sh:239-245` picks the platform-free tarball on macOS and the `linux-<arch>` one on Linux, so the macOS tarball only ever runs on darwin-arm64.

## 2. What the installed app holds (measured)

`du -sk /Applications/Persi.app`: 541,288 KB.

```chart
stack | Persi.app 1.3.49 on disk | MB
Electron Framework | 249.2
app.asar | 202.3
Jarvis voice helpers | 75.3
app.asar.unpacked | 11.2
Cursor platform package | 10.4
Other resources and helpers | 5.9
```

| Part | Bytes | Notes |
|---|---|---|
| `Electron Framework.framework` | 249,209,666 (zip listing) | binary 202,490,080; `libvk_swiftshader.dylib` 16,528,976; `libffmpeg.dylib` 2,322,768; `icudtl.dat` 10,824,576; `resources.pak` 12,398,089. Identical bytes on December 9: Electron did not change. |
| `Resources/app.asar` | 202,282,867 | 4,497 packed files |
| `Resources/voice/persi-live-control` | 39,211,312 | arm64, unstripped, 128,685 symbols, links sherpa-onnx + ONNX Runtime statically |
| `Resources/voice/persi-jarvis2-control` | 35,841,584 | arm64, unstripped, 112,201 symbols, also links sherpa-onnx + ONNX Runtime |
| `Resources/voice/studio-voice` | 225,840 | |
| `Resources/app.asar.unpacked` | 11,056,294 | fff `libfff_c.dylib` 5,817,152; xa11y 1,406,688; passkeys `.node` twice (738,640 each); keyring `.node` twice (491,232 each); ffi-rs 705,384; node-pty 0.6 MB |
| `Resources/node_modules/@cursor/sdk-darwin-arm64` | 10,368,487 | `rg` and `cursorsandbox` for the Cursor provider |
| `Assets.car`, `icon.icns` | 2,481,784 + 68 KB | |
| `resource-monitor`, `screen-control`, `studio-updater`, `cli` | 596,384 / 365,552 / 339,344 / 8 KB | |
| `*.lproj` | `Resources/en.lproj` only; Electron Framework `en.lproj` 572 KB total | `electronLanguages` already trims locales |

### Inside app.asar (measured with `asar_report.py`)

| Area | Bytes |
|---|---|
| `apps/server/dist/client` (web app) | 88,328,391 |
| `apps/server/dist` JS (server bundle and chunks) | 34,486,175 |
| `node_modules` | 59,385,180 |
| `apps/desktop/dist-electron` | 14,627,941 |
| `apps/desktop/prod-resources` | 3,665,912 |
| `patches/*` + `pnpm-workspace.yaml` | 574,142 |

Top packages: `typescript-legacy` 19,968,758; `@cursor/sdk` 17,307,977 (plus a nested `zod` 3,026,680); `playwright-core` 10,641,038; `zod` 5,405,191 top level; `@bufbuild/protobuf` 888,662; `@statsig/js-client` 789,180; `@connectrpc/connect` 620,692; `node-addon-api` 372,406. Only 13 packages are in app.asar `node_modules` because everything else is inlined into the bundles.

Duplicates: `zod` twice (`node_modules/zod` 4.x, `@cursor/sdk/node_modules/zod` 3.25.76). `@cursor/sdk` ships three full copies of itself: `dist/cjs` 5,835,747, `dist/esm` 5,842,399, `dist/bundled` 5,626,336. The server loads it with `createRequire` (`apps/server/src/provider/cursorSdk.ts:73-85`), which resolves the `require` condition (`dist/cjs`). `dist/bundled` is the `bun` condition. So `dist/esm` and `dist/bundled` (11,468,735 bytes) are never loaded (package `exports` read from the main checkout's `@cursor/sdk@1.0.35/package.json`).

`typescript-legacy` is loaded with `createRequire("typescript-legacy")` for design-system theme scans (`apps/server/src/design/systems/extractTsTheme.ts:44-49`), which needs only `lib/typescript.js` (9,144,216). `_tsc.js` (6,239,091, the compiler CLI) and 13 diagnostic-message locale folders (4,971,470) plus `_tsserver.js`, `_typingsInstaller.js`, `watchGuard.js` are never loaded: 10,753,853 bytes.

File types in app.asar: JS 153,763,022; fonts 14,606,808 (14,365,788 woff2 in the client, of which 12,667,492 are 209 Excalidraw `Xiaolai` CJK font slices; 1,177,576 Nerd Font symbols); `.glb` device models 12,077,064 (5 files, `apps/web/src/components/device/deviceModels.ts`); JSON 7,547,829 (`client/third-party-licenses.json` 1,573,177 and `client/.vite/manifest.json` 1,366,868); images 4,020,146; wasm 631,048.

In `node_modules`: TypeScript sources, C headers and test/doc folders 5,140,751 (`zod/src` 3,087,749; `node-addon-api/napi*.h` 0.33 MB). `*.d.ts` are already absent. Source maps: 0.

Unminified JS (average bytes per line in the largest files): `binCli-*.mjs` 29,072,350 at 43 bytes/line; `main.cjs` 9,711,288 at 39; `snapShot-*.cjs` 36; `teamRules-*.mjs` 40; `claudeHistoryWorker-*.mjs` 31. Web client chunks are minified (thousands of bytes per line). Test minification with esbuild 0.28.2 (`--minify --keep-names`) of all 38 server and desktop bundles copied out of app.asar: 49,114,116 to 27,094,976 bytes (−22,019,140 raw); gzip −9 of the set 11,890,550 to 7,603,312 (−4.29 MB compressed).

Other-platform files in the arm64 mac app: `dist-electron/screenShareWindowsProgram.cjs` 2,358,333 (Linux-only, `apps/desktop/src/boot.ts:5-12` loads it only when `process.platform === "linux"`); node-pty `linux-x64` and `linux-arm64` prebuilds 145,088 (unpacked); Linux packaging templates under `prod-resources/linux` and `windows/installer.nsh` (about 30 KB). `prod-resources/dmg` backgrounds (1,271,605) and a second copy of `studio-resource-monitor` (580,592; the app runs the one in `Resources/resource-monitor`, `apps/desktop/src/backend/DesktopBackendConfiguration.ts:214`) also sit inside app.asar.

### Bundled tools: needed at install time?

| Tool | Bytes | Needed at install? |
|---|---|---|
| Electron + helpers | 250 MB | yes |
| server + web client in app.asar | 123 MB | yes |
| `persi-jarvis2-control` | 35.8 MB | only for Persi Jarvis (default Jarvis on macOS since `8f10b2a23f`) |
| `persi-live-control` | 39.2 MB | only for the legacy Jarvis; Jarvis 2 is now the default |
| sherpa-onnx + ONNX Runtime inside both helpers | hypothesis: about 15-20 MB of `__text` each | only for local speech; Linux already downloads its models after consent (`scripts/build-desktop-artifact.ts:1334-1341`) |
| `@cursor/sdk-darwin-arm64` (`rg`, `cursorsandbox`) | 10.4 MB | only for the Cursor provider |
| fff `libfff_c.dylib` | 5.8 MB | file search, used on start |
| `libvk_swiftshader.dylib` | 16.5 MB | only when the GPU is unavailable (VMs, remote sessions) |
| Excalidraw CJK fonts | 12.7 MB | only for CJK text on a whiteboard; the app promises offline drawing (`apps/web/src/components/office/whiteboard/frame/assetPath.ts:2`) |
| device `.glb` models | 12.1 MB | only for device frames |

No ffmpeg (other than Electron's), codex, node, ripgrep (other than Cursor's), vskill or specweave binaries ship in the app.

## 3. What grew since December 9

Release sizes, measured from the GitHub API (`release-sizes-dec.tsv`):

| Asset | v1.1.66 (December 9) | v1.3.49 (December 28) | Change |
|---|---|---|---|
| mac arm64 DMG | 186,013,988 | 215,128,465 | +29,114,477 |
| mac arm64 zip (update) | 179,556,582 | 207,801,482 | +28,244,900 |
| Windows x64 exe | 173,519,112 | 178,677,520 | +5,158,408 |
| Linux amd64 deb | 162,506,296 | 172,770,748 | +10,264,452 |
| Linux x86_64 AppImage | 190,272,201 | 199,318,122 | +9,045,921 |
| macOS server tarball | 152,445,928 | 168,536,180 | +16,090,252 |
| Windows x64 CLI zip | 113,040,787 | 118,172,969 | +5,132,182 |

DMG steps over 0.5 MB between consecutive releases:

| Release | Date | DMG change | Commit in range |
|---|---|---|---|
| v1.2.5 | December 17 | +1,845,376 | `ab1fa3bb9c` Add Persi Jarvis for macOS (#1732) |
| v1.3.32 | December 25 | +10,157,027 | `2c5a70657f` Offer Parakeet local speech for Persi Jarvis on Mac (#2024): links sherpa-onnx into `persi-live-control` |
| v1.3.36 | December 26 | +651,233 | |
| v1.3.47 | December 28 | +10,463,231 | `8f10b2a23f` Persi Jarvis 2 as the default (#2168): adds `persi-jarvis2-control` with its own sherpa-onnx copy |

Those four steps sum to 23,116,867; the other 5,997,610 accrued below 0.5 MB per release.

Per-file comparison of the two mac update zips (central directories read with ranged requests, `winzip/v1.1.66.files.tsv` and `winzip/v1.3.49.files.tsv`), compressed bytes:

```chart
bars | Mac zip growth December 9 to 28 by part | MB compressed
persi-live-control (new) | 11.224
persi-jarvis2-control (new) | 10.001
app.asar | 5.646
Assets.car | 0.900
app.asar.unpacked | 0.406
```

Raw: app.asar 187,477,161 to 202,282,867 (+14.8 MB); voice folder 225,840 to 75,278,736 (+75.1 MB). Electron Framework unchanged. Dependency changes since December 9 are small (`apps/server/package.json`: fff 0.9.4 to 0.11.1-nightly, chokidar, remark/unified; desktop unchanged). Source grew by 677,274 inserted and 148,414 deleted lines across `apps/*/src` and `packages`, and `hands-shortcut.webp` (769,392) was added. Hypothesis: the app.asar growth is mostly that code; there is no December 9 asar listing to prove it.

## 4. Ranked cuts

Raw bytes are measured on the 1.3.49 mac app unless marked. "Compressed" is gzip or zlib on the same bytes, close to what UDZO and the update zip pay. "Applies" lists W (Windows), L (Linux), C (CLI/server archives).

### Safe now

| # | Cut | Raw saved (mac) | Compressed saved | Applies | How | Risk and test |
|---|---|---|---|---|---|---|
| 1 | Drop source maps from server tarballs | 212,743,026 per tarball | 50,905,066 (gzip −6) | C (mac + 2 Linux) | `scripts/studio-fleet/bundle.mjs:99`: filter `*.map` in `cpSync`, as `build-cli-archive.ts:272-281` does for the client | Low: no runtime enables maps. Test: `verify-bundle.mjs` in `release.sh:870`, `install.sh` on a scratch home |
| 2 | Keep only the target's natives in server tarballs | 103,604,224 (18 foreign pnpm volumes) + 26,419,200 (node-pty win prebuilds, conpty, pdb) | 40,615,267 + 6,938,242 | C | `bundle.mjs:191-251`: skip volumes and prebuild folders not matching `--platform/--arch`; the target check at `:255-271` stays | Low-medium: the macOS tarball only runs on darwin-arm64 (`install.sh:239-245`). Test: `verify-bundle.mjs` and the Linux worker legs |
| 3 | Strip the Jarvis helpers (`strip -x` before signing) | 24,763,488 (39.2 to 26.3 MB, 35.8 to 24.0 MB) | 2,602,864 | mac | after `swiftc` in `stageMacVoiceHelper`, `scripts/build-desktop-artifact.ts:2766-2783`; add `-Xlinker -dead_strip` too (unmeasured) | Low: crash logs lose local symbol names; keep a dSYM. Test: `bash native/live-control/tests/check.sh all`, `native/jarvis2-control/check.sh`, `scripts/release/verify-built-app.mjs` |
| 4 | Minify server and desktop bundles (`minify: true`, keep names) | 22,019,140 | 4,287,238 | W, L, C (and the SEA exe) | `apps/server/vite.config.ts:86-91` and each entry in `apps/desktop/vite.config.ts:74-195` | Medium: stack traces get shorter names, `--keep-names` keeps Effect span names. Test: the self-containment load (`build-desktop-artifact.ts:4973`), `apps/desktop/scripts/smoke-test.mjs`, `scripts/smoke-cli-archive.ts`, `verify-built-app.mjs` |
| 5 | Drop unused `@cursor/sdk` builds (`dist/esm`, `dist/bundled`) | 11,468,735 | hypothesis: about 2.7 MB | W, L, C | add `!**/node_modules/@cursor/sdk/dist/{esm,bundled}/**` to `DESKTOP_FILE_EXCLUSIONS` (`:1145`), `WINDOWS_SERVER_ASAR_IGNORE_GLOBS` (`:1228`), `bundle.mjs`, `build-cli-archive.ts` | Low-medium: breaks if code ever `import`s the SDK. Test: `vp test run CursorAdapterV2.test`, a packaged Cursor turn |
| 6 | Drop unused TypeScript compiler files (`_tsc.js`, `_tsserver.js`, `_typingsInstaller.js`, `watchGuard.js`, `lib/<locale>/`) | 10,753,853 | hypothesis: about 2.5 MB | W, L, C (CLI ships 24.3 MB of it, including `lib*.d.ts`) | same exclusion lists | Low: `require("typescript-legacy")` loads `lib/typescript.js`. Test: design-system scan tests in `apps/server/src/design/systems` |
| 7 | Drop TS sources, C headers and test folders from `node_modules` | 5,140,751 | about 1 MB | W, L, C | exclusion globs `**/node_modules/**/*.{ts,mts,cts,h}` (keep `.d.ts` rules as is), `**/node_modules/zod/src/**` | Low. Test: self-containment load |
| 8 | Ship the Linux-only `screenShareWindowsProgram.cjs` only on Linux | 2,358,333 (overlaps #4 by about 1 MB) | about 0.5 MB | W | exclude `apps/desktop/dist-electron/screenShareWindowsProgram.cjs` on mac and win, like `screen-host.cjs` at `:4597-4599` | Low: `boot.ts:5-12` requires it only on Linux |
| 9 | Remove staging leftovers from app.asar: `prod-resources/dmg`, the duplicate resource monitor, `patches/`, `pnpm-workspace.yaml`, Linux and Windows templates on mac | 2,456,339 | about 1.4 MB (PNGs do not compress) | W, L | add to `DESKTOP_FILE_EXCLUSIONS` | Low. Test: `build-desktop-artifact.test.ts:864-866` asserts the lists; smoke test |
| 10 | Remove duplicate unpacked natives (passkeys, keyring) | 1,229,872 | about 0.5 MB | mac | `stageClerkPasskeyNativeBinaries` / `stageKeyringNativeBinaries` (`:4852-4853`) copy the `.node` while the platform package stays | Medium: check which path each loader uses first |
| 11 | Drop Playwright's trace viewer, recorder, dashboard and HTML report UIs | 3,648,674 | about 1 MB | W, L, C | exclude `**/playwright-core/lib/vite/**` | Medium: confirm nothing calls `showTraceViewer` or the recorder (none found in `apps/server/src`, `apps/desktop/src`) |
| 12 | DMG format `ULFO` (lzfse) | DMG 215.33 MB to 212.40 MB (−2.93 MB, −1.4%) | same | mac | `dmg.format: "ULFO"` at `:3600` | Low; macOS 10.11+. Copy-out time measured faster: 0.73-0.98 s vs 1.14-1.26 s for UDZO level 9 |

Safe now on the mac app (rows 3-12): about 84 MB raw and 15-17 MB compressed. On the server tarballs (rows 1, 2, 4-7): from 168.5 MB to roughly 60-70 MB per tarball (hypothesis for the combined figure: the parts were measured one at a time).

### Needs a decision

| # | Cut | Raw saved | Compressed saved | Applies | Trade-off |
|---|---|---|---|---|---|
| D1 | Stop shipping the legacy `persi-live-control` now that Jarvis 2 is default | 39,211,312 | 11,224,032 | mac | removes the old Jarvis path and its fallback |
| D2 | One shared sherpa-onnx/ONNX Runtime dylib for both helpers, or download the local-speech engine on first use like Linux | hypothesis: 15-40 MB | hypothesis: 5-10 MB | mac (Windows already ships DLLs) | first-use download, consent and offline behavior; signing a separate dylib |
| D3 | DMG format `ULMO` (lzma) | 215.33 MB to 167.12 MB (−48.2 MB, −22%) | same | mac | copy-out 6.5-6.8 s vs about 1.2 s; image creation 105 s vs 11 s; macOS 10.15+. Faster download, slower install |
| D4 | Fetch Excalidraw CJK fonts on first use | 12,667,492 | about 12 MB (woff2 does not compress) | W, L, C | breaks the offline whiteboard promise for CJK text |
| D5 | Fetch device `.glb` models on first use | 12,077,064 | about 11 MB | W, L, C | device frames need network once |
| D6 | Fetch Cursor's `rg` and `cursorsandbox` on first use | 10,368,487 | 3,389,877 | W, L, C | Cursor provider needs a download before its first turn |
| D7 | Drop `libvk_swiftshader.dylib` | 16,528,976 | hypothesis: about 6 MB | W, L similar | software WebGL fallback gone for VMs and GPU-less sessions |
| D8 | Mac update zip at `compression: maximum` (zip level 9 instead of 7, `app-builder-lib/out/targets/archive.js:95-96`) | 0 | hypothesis: about 1% | mac zip, also flips DMG to UDBZ unless `dmg.format` is set | slower builds, no install change |
| D9 | `.deb` with zstd instead of xz (`deb.compression`) | 0 | hypothesis: slightly larger download | L | much faster unpack on install; needs dpkg with zstd (Debian 12, Ubuntu 21.10+) |
| D10 | AppImage xz instead of gzip squashfs | 0 | hypothesis: 10-15% smaller | L | slower start on every launch (squashfs decompresses at runtime); zstd is not exposed by electron-builder 26 (`AppImageTarget.js:84-92`) |
| D11 | Server tarball `tar.xz` or zstd instead of gzip | 0 | xz −6 on the server JS set: 8,447,232 vs gzip 11,890,550 | C | installers already on machines expect `.tar.gz` (`build-cli-archive.ts:105-107`) |

### Compression formats today

| Artifact | Today | Evidence |
|---|---|---|
| DMG | UDZO (zlib); 512 zlib chunks holding 187,825,291 bytes and 26 raw chunks holding 27,262,976 bytes that zlib could not shrink | measured from the release DMG's `koly` trailer and `blkx` table (`dmgfmt.py`); default at `dmg-builder/out/dmg.js:130` |
| mac zip (updates, blockmap) | deflate level 7 | `archive.js:95-96` |
| NSIS | 7z app package, `differentialPackage: true` (blockmap updates) | `build-desktop-artifact.ts:3740` |
| deb | xz, multithreaded | `FpmTarget.js:276`, `build-desktop-artifact.ts:4906` |
| AppImage | squashfs gzip | `AppImageTarget.js:84-92` |
| Server tarballs | gzip | `bundle.mjs:318` |
| Windows CLI | zip (deflate) | `build-cli-archive.ts:107` |

Test DMGs built with `hdiutil create -srcfolder /Applications/Persi.app -fs HFS+`, measured: UDZO default level 235,860,130; UDZO level 9 215,330,887 (matches the release within 0.1%); ULFO 212,397,294; ULMO 167,119,145. Copy-out (`ditto` from the mounted image), two to three runs each in mixed order: UDZO level 9 1.14-1.26 s, ULFO 0.73-0.98 s, ULMO 6.49-6.82 s.

## 5. Guardrails

No artifact size budget exists. Searched `.github/workflows/*`, `scripts/release/*` and `scripts/*.ts` for size budgets, byte limits and bundle-size checks: none. Related checks that do exist:

- Windows payload file count, at most 80 files (`scripts/build-desktop-artifact.ts:1252`, error at `:885`).
- Exact `files` exclusion lists and `electronLanguages` in unit tests (`scripts/build-desktop-artifact.test.ts:864-874`).
- Packaged bundle self-containment (`build-desktop-artifact.ts:4973`), `scripts/studio-fleet/verify-bundle.mjs`, `scripts/smoke-cli-archive.ts`, `apps/desktop/scripts/smoke-test.mjs`, `scripts/release/verify-built-app.mjs`. These catch breakage from a cut, not growth.

Where a budget fits:

1. In `scripts/build-desktop-artifact.ts` after the artifact copy loop (`:4999-5030`): compare each artifact and the unpacked `app.asar`, `app.asar.unpacked`, `Resources/voice` against a checked-in baseline JSON, failing on growth above a set margin. `scripts/prompt-size.ts` with `scripts/prompt-size.baseline.json` is an existing pattern for this. One place covers the macOS build in `scripts/release/release.sh:897` and the Windows and Linux legs in `.github/workflows/release-windows-linux.yml:490` and `:797`.
2. In `scripts/studio-fleet/bundle.mjs` before `tar` (`:318`) for the server tarballs, plus a "no `.map`, no foreign platform" assertion in `verify-bundle.mjs`.
3. In `scripts/build-cli-archive.ts` for the Windows CLI zip (`release-windows-linux.yml:596`).
4. A trend check against published sizes (GitHub release API, as `release-sizes-dec.tsv` here) in `.github/workflows/download-stats.yml` or `release-daily.yml`, so a +10 MB step like v1.3.32 or v1.3.47 is reported the day it ships.

## What this could not determine

- December 9 app.asar contents per file (only its total, 187,477,161 bytes). The +14.8 MB asar growth is attributed to source growth as a hypothesis.
- How much of each Jarvis helper is ONNX Runtime versus Persi code (only the `__text` sizes and `strings` hits); D2's saving is a range.
- Compressed savings for rows 5-7 and 9-11 beyond the gzip estimates given; final DMG savings need a real build.
- Contents of the Linux server tarballs and Windows installers (same builders; not downloaded).
- Whether any user flow loads Playwright's UI bundles or the duplicate passkey and keyring `.node` paths; both need a check before cutting.
