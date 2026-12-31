# Baseline: download and installed size of Persi v1.3.49

Measured on December 28, 2026 on an Apple Silicon Mac, from the GitHub release `v1.3.49` of `anton-abyzov/persi` (published December 28, 2026, source commit `72ed53b9958e`). Nothing was installed or run from the downloads. Every number below is a measurement unless it says otherwise. MB = bytes / 1e6, MiB = bytes / 2^20.

Downloads kept for later tasks in `~/.specwithcode/m4/scratch/2026-12-28-install-footprint-baseline/artifacts/` (`v1.3.49/`, plus the blockmaps of `v1.3.48/` and `v1.3.44/`). All 14 downloaded binaries matched the release's `SHA256SUMS` and `SHA256SUMS-windows-linux`. Scripts in `~/.specwithcode/m4/scratch/2026-12-28-install-footprint-baseline/scripts/`. Extracted trees were deleted afterwards.

## Summary

```chart
bars | Installed bytes per format, v1.3.49 | MB
macOS arm64 app | 553.9
Linux x64 deb | 556.9
Linux x64 AppImage | 551.8
Windows x64 NSIS | 606.2
CLI macOS/Linux | 561.0
CLI win32-x64 | 342.1
```

| OS / arch | Download (format) | Download MB | Installed MB | Ratio |
|---|---|---|---|---|
| macOS arm64 | DMG 215.1 / ZIP 207.8 | 207.8 to 215.1 | 553.9 apparent (`du` 554.3) | 0.38 |
| Windows x64 | NSIS exe | 178.7 | 606.2 | 0.29 |
| Windows arm64 | NSIS exe | 168.5 | 586.9 | 0.29 |
| Linux x64 | deb / AppImage | 172.8 / 199.3 | 556.9 / 551.8 | 0.31 / 0.36 |
| Linux arm64 | deb / AppImage | 164.2 / 195.3 | 548.2 / 543.5 | 0.30 / 0.36 |
| CLI macOS, Linux x64, Linux arm64 | tar.gz | 168.5 to 168.6 | 561.0 to 561.2 | 0.30 |
| CLI win32-x64 / arm64 | zip | 118.2 / 107.4 | 342.1 / 311.7 | 0.35 / 0.34 |

The biggest single finding: the macOS and Linux CLI tarballs carry 212.7 MB of source maps and about 115 to 128 MB of native modules for other platforms, which is why they are 50 MB larger than the Windows zip even though the Windows zip bundles a 137 MB Node executable.

## 1. Download size per OS, arch and format

| OS | Format | File | Bytes | MB | MiB |
|---|---|---|---|---|---|
| macOS arm64 | DMG (first install) | `Persi-1.3.49-arm64.dmg` | 215128465 | 215.1 | 205.2 |
| macOS arm64 | ZIP (updater) | `Persi-1.3.49-arm64.zip` | 207801482 | 207.8 | 198.2 |
| Windows x64 | NSIS exe | `Persi-1.3.49-x64.exe` | 178677520 | 178.7 | 170.4 |
| Windows arm64 | NSIS exe | `Persi-1.3.49-arm64.exe` | 168452168 | 168.5 | 160.6 |
| Linux x64 | AppImage | `Persi-1.3.49-x86_64.AppImage` | 199318122 | 199.3 | 190.1 |
| Linux arm64 | AppImage | `Persi-1.3.49-arm64.AppImage` | 195276452 | 195.3 | 186.2 |
| Linux x64 | deb | `Persi-1.3.49-amd64.deb` | 172770748 | 172.8 | 164.8 |
| Linux arm64 | deb | `Persi-1.3.49-arm64.deb` | 164206268 | 164.2 | 156.6 |
| macOS arm64 | CLI/server tar.gz | `studio-1.3.49-72ed53b9958e.tar.gz` | 168536180 | 168.5 | 160.7 |
| Linux x64 | CLI/server tar.gz | `studio-1.3.49-linux-x64-72ed53b9958e.tar.gz` | 168649650 | 168.6 | 160.8 |
| Linux arm64 | CLI/server tar.gz | `studio-1.3.49-linux-arm64-72ed53b9958e.tar.gz` | 168632698 | 168.6 | 160.8 |
| Windows x64 | CLI/server zip | `studio-1.3.49-win32-x64.zip` | 118172969 | 118.2 | 112.7 |
| Windows arm64 | CLI/server zip | `studio-1.3.49-win32-arm64.zip` | 107354283 | 107.4 | 102.4 |

Commands:

```
gh release view v1.3.49 -R anton-abyzov/persi --json publishedAt,assets
gh release download v1.3.49 -R anton-abyzov/persi -p 'Persi-1.3.49-*' -D artifacts/v1.3.49
gh release download v1.3.49 -R anton-abyzov/persi -p 'studio-1.3.49-*' -D artifacts/v1.3.49
gh release download v1.3.49 -R anton-abyzov/persi -p 'latest*.yml' -D artifacts/v1.3.49
gh release download v1.3.49 -R anton-abyzov/persi -p 'SHA256SUMS*' -D artifacts/v1.3.49
shasum -a 256 Persi-1.3.49-* studio-1.3.49-*   # compared against SHA256SUMS + SHA256SUMS-windows-linux: all OK
```

## 2. Installed (unpacked) size per OS

| Format | Download MB | Unpacked bytes | MB | MiB | Files | How measured |
|---|---|---|---|---|---|---|
| macOS `Persi.app` from the ZIP | 207.8 | 553945051 | 553.9 | 528.3 | 131 files, 14 symlinks | `ditto -x -k`, `du -sk` = 541288 KiB, apparent sum of `stat -f %z` |
| macOS `Persi.app` in the mounted DMG | 215.1 | 553945051 | 553.9 | 528.3 | 131 | `hdiutil attach -nobrowse -readonly`, `du -sk` = 541344 KiB; identical apparent bytes |
| Linux x64 deb `data.tar.xz` payload | 172.8 | 556855723 | 556.9 | 531.1 | 112 | `bsdtar -tvf data.tar.xz`, sum of sizes; control `Installed-Size: 543804` (KiB) |
| Linux arm64 deb payload | 164.2 | 548198587 | 548.2 | 522.8 | 110 | same; `Installed-Size: 535350` |
| Linux x64 AppImage (squashfs contents) | 199.3 | 551752942 | 551.8 | 526.2 | 101 | own squashfs inode-table walker, see below |
| Linux arm64 AppImage (squashfs contents) | 195.3 | 543465174 | 543.5 | 518.3 | 99 | same |
| Windows x64 NSIS payload | 178.7 | 606212525 | 606.2 | 578.1 | 60 | `bsdtar -tvf Persi-1.3.49-x64.exe` (libarchive reads the embedded 7z directly) |
| Windows arm64 NSIS payload | 168.5 | 586923900 | 586.9 | 559.7 | 47 | same |

Commands:

```
ditto -x -k artifacts/v1.3.49/Persi-1.3.49-arm64.zip extract/mac-zip
du -sk extract/mac-zip/Persi.app
find extract/mac-zip/Persi.app -type f -print0 | xargs -0 stat -f %z | awk '{s+=$1}END{print s}'
hdiutil attach -nobrowse -readonly -noautoopen -mountpoint extract/dmg-mnt artifacts/v1.3.49/Persi-1.3.49-arm64.dmg
du -sk extract/dmg-mnt/Persi.app ; hdiutil detach extract/dmg-mnt
bsdtar -xf artifacts/v1.3.49/Persi-1.3.49-amd64.deb        # macOS ar(1) refuses GNU "name/" members; libarchive reads them
bsdtar -xf control.tar.xz -C control ; bsdtar -tvf data.tar.xz | awk '$1 ~ /^-/ {s+=$5} END{print s}'
/opt/homebrew/bin/python3.15 -I scripts/squashfs-sizes.py artifacts/v1.3.49/Persi-1.3.49-x86_64.AppImage
bsdtar -tvf artifacts/v1.3.49/Persi-1.3.49-x64.exe | awk '$1 ~ /^-/ {s+=$5} END{print s}'
```

The DMG volume is HFS+, 559.1 MB total, and also holds `.background.tiff` (835474 bytes), `.VolumeIcon.icns` and `.DS_Store`.

The AppImage walker (`scripts/squashfs-sizes.py`) decompresses the squashfs inode table with Python 3.15's `compression.zstd` and sums the `file_size` of every regular-file inode. It parsed all 179 (x64) and 176 (arm64) declared inodes with no unknown types. The x64 result (551.8 MB) is within 0.2 % of the deb's `/opt/SpecWithCode` tree (556.9 MB payload minus 5.8 MB under `/usr` and `/etc`), as expected because the deb is built from the same unpacked app. An AppImage runs mounted, so its disk footprint is the file itself (199.3 MB); the 551.8 MB is what it expands to in memory-mapped reads.

### deb maintainer scripts (what the post-install step does)

`control.tar.xz` holds `control`, `md5sums`, `postinst` (87 lines), `prerm` (28 lines) and `postrm` (51 lines). Package name `studio`, `Depends` on 12 runtime libraries plus `gpgv`, `Recommends` 5 more.

`postinst` runs, in order: `update-alternatives --install /usr/bin/specweave-studio-desktop` (or `ln -sf`); a user-namespace probe (`unshare --user true`) that sets `chrome-sandbox` to mode 4755 or 0755; `update-mime-database /usr/share/mime`; `update-desktop-database /usr/share/applications`; if AppArmor is enabled, `apparmor_parser --skip-kernel-load --debug` as a dry run, then `cp` of the profile and `apparmor_parser --replace --write-cache --skip-read-cache`; then Persi's own steps: `systemd-sysusers /usr/lib/sysusers.d/persi-screen.conf`, `udevadm control --reload`, `systemctl daemon-reload`, and a `systemctl restart persi-screen-host.service` only when the owner had enabled Shared Desktop hosting.

`prerm` stops `persi-screen-host.service` on remove and upgrade and relocks a machine that a session left unlocked. `postrm` removes the alternative and AppArmor profile and, on remove or purge only, the screen-host state.

How long it could take: not measured on Linux. The heaviest steps by nature are dpkg's xz decompression of 172.8 MB into 556.9 MB, `update-mime-database` (rebuilds the whole MIME cache) and the AppArmor compile. For scale only, single-threaded `xz -T1 -dc data.tar.xz > /dev/null` of the amd64 payload took 5.49 s real on this Mac (`/usr/bin/time -p`); that is a Mac number, not a Linux install time.

## 3. Top-level composition and compression

### macOS arm64 `Persi.app` (553.9 MB apparent)

```chart
stack | macOS Persi.app, apparent bytes | MB
Electron Framework.framework | 249.2
Resources/app.asar | 202.3
Resources/voice | 75.3
Resources/app.asar.unpacked | 11.1
Resources/node_modules (@cursor/sdk-darwin-arm64) | 10.4
Other | 5.6
```

| Entry | Bytes | MB |
|---|---|---|
| `Frameworks/Electron Framework.framework` | 249209554 | 249.2 |
| of which the `Electron Framework` binary | 202490080 | 202.5 |
| of which `libvk_swiftshader.dylib` | 16528976 | 16.5 |
| of which `Resources/` (`resources.pak` 12.4, `icudtl.dat` 10.8, `chrome_*_percent.pak` 2.0, `en.lproj/locale.pak` 0.58) | 26552232 | 26.6 |
| of which `libffmpeg.dylib` | 2322768 | 2.3 |
| Other frameworks and 4 helper apps (Squirrel, ReactiveObjC, Mantle) | 1801371 | 1.8 |
| `Resources/app.asar` | 202282867 | 202.3 |
| `Resources/voice` (`persi-live-control` 39211312, `persi-jarvis2-control` 35841584, `studio-voice` 225840) | 75278736 | 75.3 |
| `Resources/app.asar.unpacked` (largest: `@ff-labs/fff-bin-darwin-arm64/libfff_c.dylib` 5817248) | 11056294 | 11.1 |
| `Resources/node_modules/@cursor/sdk-darwin-arm64` (`rg` 4.58, `cursorsandbox` 3.53, tree-sitter bindings) | 10368487 | 10.4 |
| `Resources/Assets.car` | 2481784 | 2.5 |
| `Resources/resource-monitor`, `screen-control`, `studio-updater`, `cli`, `icon.icns` | under 1 MB each | |

Locales: Electron ships only `en.lproj` (`electronLanguages: ["en-US"]` in `scripts/build-desktop-artifact.ts`), so locale trimming is already done on the app side. All Mach-O files checked with `lipo -info` are arm64 only (no universal binaries).

The two voice helpers are not stripped: `nm` lists 128685 and 112201 symbols, and `__LINKEDIT` of `persi-live-control` is 13582336 bytes. Running `strip -x` on copies in scratch gave 39211312 to 26269376 and 35841584 to 24020032 bytes: 24763488 bytes (24.8 MB) less. That copy is unsigned; the size after re-signing was not measured.

Small cross-platform leftovers in the mac app: node-pty `prebuilds/linux-x64` and `linux-arm64` (145088 bytes), `screenShareWindowsProgram.cjs` (2358333 bytes), and duplicated native addons (`@clerk/electron-passkeys` and `@napi-rs/keyring` each present as package and as platform package: 752640 and 506656 bytes twice).

Compression: DMG `Format: UDZO` (`UDIF read-only compressed (zlib)`), 559161344 bytes raw, compressed ratio 0.386. ZIP: 126 entries `defN` (deflate), 106 `stor`. Commands: `hdiutil imageinfo Persi-1.3.49-arm64.dmg`, `zipinfo Persi-1.3.49-arm64.zip`.

### Linux x64 deb payload (556.9 MB)

| Entry | Bytes | MB |
|---|---|---|
| `/opt/SpecWithCode/specweave-studio-desktop` (Electron binary, ELF x86-64, already stripped per `file`) | 228924744 | 228.9 |
| `/opt/SpecWithCode/resources/app.asar` | 204106654 | 204.1 |
| `/opt/SpecWithCode/resources/app.asar.unpacked` | 35161374 | 35.2 |
| of which `@ff-labs/fff-bin-linux-x64-musl` and `-gnu` `libfff_c.so` (both shipped) | 23049128 | 23.0 |
| of which `@napi-rs/keyring` twice (3054016 each) and `xa11y` (4160104) | 10268136 | 10.3 |
| `/opt/SpecWithCode/LICENSES.chromium.html` | 20115518 | 20.1 |
| `/opt/SpecWithCode/resources/node_modules/@cursor/sdk-linux-x64` | 14971362 | 15.0 |
| `resources.pak` | 12634707 | 12.6 |
| `icudtl.dat` | 10824576 | 10.8 |
| `/usr/lib/specwithcode` (screen broker 2.77, `screen-host.cjs` 2.70, update helper) | 5474069 | 5.5 |
| `resources/voice/whisper-cli` | 4761376 | 4.8 |
| `libvk_swiftshader.so` | 4657576 | 4.7 |
| `libffmpeg.so` / `libvulkan.so.1` | 2801800 / 2483288 | 2.8 / 2.5 |
| `resources/kde-capture` / `hyprland-capture` | 2523928 / 1178454 | 2.5 / 1.2 |
| `chrome_crashpad_handler` | 1918544 | 1.9 |
| `locales/en-US.pak` (only locale) | 106969 | 0.1 |

The Linux `app.asar` (204.1 MB) differs from the mac one only in the indexed unpacked natives (the linux musl and gnu builds of fff, xa11y, keyring, KDE and Hyprland capture helpers).

Compression: `data.tar.xz` is xz, CRC64, 45 blocks (multi-threaded `XZ_DEFAULTS=-T0` in the build script), ratio 0.310 (`xz -lv data.tar.xz`). `control.tar.xz` is 7284 bytes.

AppImage: squashfs v4 at offset 944632 (x64) / 936456 (arm64) after the static runtime, compressor **zstd**, block size 131072, flags `0x2d0` (`scripts/probe-binaries.py` reads the superblock). The squashfs occupies 198163783 of the 199318122 bytes.

### Windows NSIS payload

| Entry | x64 bytes | arm64 bytes |
|---|---|---|
| `SpecWithCode.exe` (Electron) | 245862696 | 226979624 |
| `resources/server.asar` | 205274361 | 204804962 |
| `dxcompiler.dll` | 25744384 | 24254464 |
| `resources/app.asar` | 25726066 | 25725276 |
| `LICENSES.chromium.html` | 20477229 | 20477229 |
| `resources/server.asar.unpacked` | 19774312 | 14163680 |
| `resources.pak` | 12436164 | 12436164 |
| `resources/node_modules` (`@cursor/sdk-win32-*`) | 10844876 | not present above 1 MB |
| `icudtl.dat` | 10824576 | 10824576 |
| `resources/app.asar.unpacked` | 9171040 | 7551568 |
| `vk_swiftshader.dll` | 5520384 | 20433408 |
| `d3dcompiler_47.dll` | 4741488 | 8140672 |
| `ffmpeg.dll` | 3113472 | 2604544 |

Windows splits the server into `resources/server.asar` (227.5 MB indexed: `apps/server` 122.8 MB, `@cursor/sdk` 26.4, `typescript-legacy` 24.3, `node-pty` 15.1, `playwright-core` 12.5, `fff-bin-win32-x64` 12.3) and a 34.8 MB `app.asar` (desktop 15.8 MB, a second `playwright-core` 10.6 MB). Duplicates in the x64 payload: `OpenConsole.exe` three times (1067824 each), `conpty.dll` three times, `studio-resource-monitor.exe` three times (439088 each), keyring `.node` three times (1865216 each), passkeys twice, and `ffi-rs-win32-ia32-msvc` (an x86-32 addon) in both asars.

Compression: the payload is one 7z archive at offset 232369 (x64) / 231938 (arm64), ending at 178204639 / 167979496. `scripts/build-desktop-artifact.ts` (read from `origin/main`) sets `nsis: { differentialPackage: true, include: ... }` and no `compression` key, so electron-builder's default level applies; the payload ratio is 0.29. The 7z coder was not identified locally.

## 4. `app.asar` breakdown, macOS arm64

`node scripts/asar-breakdown.js .../Persi.app/Contents/Resources/app.asar` and `node scripts/asar-list.js ...` (own read-only pickle-header parsers). Total 202282867 bytes; header 1213140 bytes; 4542 files; 201069727 bytes packed, 10899758 bytes indexed as unpacked (45 files); 22 packages.

Depth 1 to 3 (packed bytes):

| Path | Bytes | MB |
|---|---|---|
| `apps/server/dist` | 122814566 | 122.8 |
| `apps/server/dist/client/assets` | 67692145 | 67.7 |
| `apps/server/dist` (top-level `.mjs`, largest `binCli-*.mjs` 29072350) | 34486175 | 34.5 |
| `apps/server/dist/client/excalidraw-assets` | 13107068 | 13.1 |
| `apps/server/dist/client/artifact-libs` (`mermaid.min.js` 3572661) | 4492516 | 4.5 |
| `apps/server/dist/client/.vite` | 1366868 | 1.4 |
| `apps/desktop/dist-electron` (`main.cjs` 9711288) | 14627941 | 14.6 |
| `apps/desktop/prod-resources` (`dmg` 1271605, `icon.icns` 1565514, resource-monitor 580592) | 3665912 | 3.7 |
| `node_modules/@cursor/sdk` | 20334657 | 20.3 |
| of which `dist/esm` / `dist/cjs` / `dist/bundled` (same SDK three times) | 5842399 / 5835747 / 5626336 | 17.3 |
| of which nested `node_modules/zod` | 3026680 | 3.0 |
| `node_modules/typescript-legacy` (of which `lib/<locale>` message folders 4474195) | 19968758 | 20.0 |
| `node_modules/playwright-core` (`lib/vite` 3648674) | 10641038 | 10.6 |
| `node_modules/zod` (`src` 3087749, `v4/locales` 764395) | 5405191 | 5.4 |
| `node_modules/@bufbuild/protobuf` (cjs + esm) | 888662 | 0.9 |
| `node_modules/@statsig/js-client` | 789180 | 0.8 |
| `node_modules/@connectrpc/connect` | 620692 | 0.6 |
| `patches` | 571180 | 0.6 |
| `node_modules/node-addon-api` | 372406 | 0.4 |

By kind (packed): `*.map` 0 bytes; `*.d.ts` 0; `*.md` 69100; license/changelog files 26054; `test|docs|example|bench` folders inside node_modules 2582550; `*.ts` sources 4796155 (zod `src` 3087749 and the nested zod 1708406); fonts 14606808 (of which the Excalidraw `Xiaolai` CJK font, 209 `woff2` files, 12667492); images 4020146; `*.glb` device models 12077064 (5 files: `iphone-duo` 3097724, `iphone-18-pro` 2422548, `iphone-18-pro-max` 2399028, `ipad-pro-13-m5-magic-keyboard` 2341888, `ipad-pro-13-m5` 1815876); wasm 631048; native `.node`/`.dylib`/`.so` 10712888 (unpacked). JavaScript total 153763613 (`js` 102602808, `mjs` 34487238, `cjs` 16673567).

Duplicate package versions: only `zod`, at `node_modules/zod` (5405191) and `node_modules/@cursor/sdk/node_modules/zod` (3026680).

Largest 30 files:

| File | Bytes |
|---|---|
| `apps/server/dist/binCli-BNFv0_me.mjs` | 29072350 |
| `apps/desktop/dist-electron/main.cjs` | 9711288 |
| `node_modules/typescript-legacy/lib/typescript.js` | 9144216 |
| `node_modules/typescript-legacy/lib/_tsc.js` | 6239091 |
| `node_modules/@ff-labs/fff-bin-darwin-arm64/libfff_c.dylib` (unpacked) | 5817152 |
| `node_modules/@cursor/sdk/dist/bundled/index.js` | 5146986 |
| `apps/server/dist/client/artifact-libs/mermaid.min.js` | 3572661 |
| `node_modules/playwright-core/lib/coreBundle.js` | 3206963 |
| `apps/server/dist/client/assets/iphone-duo-Cu4Xx1NH.glb` | 3097724 |
| `node_modules/playwright-core/lib/utilsBundle.js` | 3093405 |
| `apps/server/dist/client/assets/heic-to-DeD09f__.js` | 2995227 |
| `apps/server/dist/client/assets/iphone-18-pro-Crheuaz9.glb` | 2422548 |
| `apps/server/dist/client/assets/iphone-18-pro-max-B3H2Zbeg.glb` | 2399028 |
| `apps/desktop/dist-electron/screenShareWindowsProgram.cjs` | 2358333 |
| `apps/server/dist/client/assets/ipad-pro-13-m5-magic-keyboard-l8da3bBi.glb` | 2341888 |
| `apps/desktop/dist-electron/snapShot-BWDUaM4-.cjs` | 2321647 |
| `apps/server/dist/teamRules-Bex_c106.mjs` | 2311837 |
| `node_modules/@cursor/sdk/dist/esm/index.js` | 2182969 |
| `node_modules/@cursor/sdk/dist/cjs/index.js` | 2177285 |
| `apps/server/dist/client/assets/chunk-Z5NKEFVG-BfR4y4FJ.js` | 1821056 |
| `apps/server/dist/client/assets/ipad-pro-13-m5-DCWznkpd.glb` | 1815876 |
| `apps/server/dist/client/assets/ChatView-KOrYLtSv.js` | 1673212 |
| `node_modules/@cursor/sdk/dist/cjs/458.js` | 1617780 |
| `node_modules/@cursor/sdk/dist/esm/458.js` | 1615813 |
| `apps/server/dist/client/third-party-licenses.json` | 1573177 |
| `apps/desktop/prod-resources/icon.icns` | 1565514 |
| `apps/server/dist/client/assets/WhiteboardCanvas-Df5Atfz_.js` | 1545304 |
| `apps/server/dist/client/assets/ElectronManagedAuthShell-BMT-jx20.js` | 1534221 |
| `apps/server/dist/claudeHistoryWorker-4e-C9tMV.mjs` | 1423150 |
| `apps/server/dist/client/assets/main-tPu1gv9p.js` | 1407490 |

Full per-file lists: `~/.specwithcode/m4/scratch/2026-12-28-install-footprint-baseline/asar-mac-arm64.tsv`, `asar-linux-x64.tsv`, `asar-win-x64-server.tsv`, `asar-win-x64-app.tsv`; summary JSON `asar-mac-arm64.json`.

## 5. CLI/server archives (`studio-1.3.49-*`)

Measured from listings (`bsdtar -tvf <archive>`), so nothing was executed. Per-file lists in `~/.specwithcode/m4/scratch/2026-12-28-install-footprint-baseline/cli-lists/`.

| Archive | Download MB | Unpacked bytes | MB | Files |
|---|---|---|---|---|
| macOS (`studio-1.3.49-72ed53b9958e.tar.gz`) | 168.5 | 560998543 | 561.0 | 8290 + 40 symlinks |
| linux-x64 | 168.6 | 561242534 | 561.2 | 8290 + 40 symlinks |
| linux-arm64 | 168.6 | 561145444 | 561.1 | 8290 |
| win32-x64 | 118.2 | 342122179 | 342.1 | 5649 |
| win32-arm64 | 107.4 | 311715985 | 311.7 | 5635 |

Does it bundle Node? The Windows zips do: `specweave-studio.exe` (137056368 bytes x64, 123635824 arm64) is a Node single-executable application (`NODE_SEA_FUSE_...` and `NODE_SEA_BLOB` markers, release URL `nodejs.org/download/release/v26.8.2` inside). The macOS and Linux tarballs ship no `node` binary; they are JavaScript plus a pnpm `node_modules/.pnpm` tree and run on a separately provided Node.

The three POSIX tarballs are the same 8290 files except one: `resource-monitor/darwin-arm64` versus `resource-monitor/linux-x64` (and arm64). Their composition (macOS):

| Part | Bytes | MB |
|---|---|---|
| `node_modules/.pnpm` | 221678622 | 221.7 |
| `client/assets` | 206451302 | 206.5 |
| root files (`binCli-*.mjs` 29072350 and its map 62502785, other chunks) | 111160927 | 111.2 |
| `client/excalidraw-assets` | 13107068 | 13.1 |
| `client/artifact-libs` | 4492516 | 4.5 |
| `client/` files and `.vite` | 3025093 | 3.0 |
| `resource-monitor`, `studio-updater` | 1083015 | 1.1 |

By kind (macOS tarball): source maps 212743026 bytes (2493 maps under `client/assets` = 138759157, 18 maps at the root = 73420722); `js` 102737553; extension-less binaries 39783319; `.so` 36412656; `.node` 30071920; Windows `.pdb` debug files 20783104; `.ts` 18148122 (of which `node_modules` `.d.ts` 14001096); `.dylib` 15892128; `woff2` 14365788.

Top 25 `node_modules` packages (macOS tarball; Linux identical):

| Package | Bytes |
|---|---|
| `node-pty` (all-platform prebuilds, Windows PDBs) | 26877871 |
| `typescript` 6.0.3 | 24346827 |
| `@cursor/sdk` | 23082712 |
| `@cursor/sdk-linux-x64` | 14969900 |
| `@cursor/sdk-linux-arm64` | 14898782 |
| `playwright-core` | 12469960 |
| `@ff-labs/fff-bin-linux-x64-musl` | 11534013 |
| `@ff-labs/fff-bin-linux-x64-gnu` | 11516133 |
| `@cursor/sdk-darwin-x64` | 11138881 |
| `@cursor/sdk-darwin-arm64` | 10364907 |
| `@ff-labs/fff-bin-darwin-x64` | 10075457 |
| `zod` | 9743140 |
| `@ff-labs/fff-bin-linux-arm64-musl` | 6688541 |
| `@ff-labs/fff-bin-linux-arm64-gnu` | 6676021 |
| `@ff-labs/fff-bin-darwin-arm64` | 5817649 |
| `@napi-rs/keyring-linux-x64-gnu` | 3054789 |
| `@napi-rs/keyring-linux-x64-musl` | 3053849 |
| `@napi-rs/keyring-linux-arm64-musl` | 2776636 |
| `@napi-rs/keyring-linux-arm64-gnu` | 2743232 |
| `@bufbuild/protobuf` | 1448735 |
| `@connectrpc/connect` | 884437 |
| `@statsig/js-client` | 814762 |
| `@yuuang/ffi-rs-linux-x64-musl` | 790160 |
| `@yuuang/ffi-rs-linux-x64-gnu` | 786133 |
| `@yuuang/ffi-rs-linux-arm64-gnu` | 732869 |

Native files for other platforms, matched by path (`-linux-`, `-win32-`, `-darwin-x64-` packages and prebuild folders, plus `.pdb`): 127604651 bytes in the macOS tarball and 114742143 bytes in the linux-x64 tarball (counting everything except `linux-x64-gnu`).

Why win32 is 50 MB smaller: the Windows zip contains 563147 bytes of maps instead of 212743026, and only win32 natives for its own arch (`fff-bin-win32-x64` 12.3 MB, `@cursor/sdk-win32-x64` 10.8 MB) instead of all POSIX platforms. Those two savings (about 213 MB plus about 115 to 128 MB unpacked) outweigh the 137 MB Node executable it adds. Its `client/assets` is 67692145 bytes, the same as the asar's, against 206451302 in the POSIX tarballs.

The server code is shipped twice to a Mac that runs both: `apps/server/dist` (122.8 MB) inside `app.asar`, and again in the CLI tarball that the service updater installs (`studio-update.json` names `studio-1.3.49-72ed53b9958e.tar.gz` as the `darwin-arm64` service runtime).

## 6. Update download cost

`python3 -I scripts/blockmap-diff.py <old.blockmap> <new.blockmap> <newFileSize>`: decodes the gzip JSON, takes the set of all old chunk checksums, and sums the sizes of new chunks whose checksum is absent. Blockmaps are format version 2 and cover every byte of each file.

```chart
bars | Differential bytes to update 1.3.48 to 1.3.49 | MB
mac ZIP (updater) | 67.5
Windows x64 exe | 59.7
Windows arm64 exe | 57.3
mac DMG (not used by updater) | 187.4
```

| File | Full MB | 1.3.48 to 1.3.49 bytes | MB | % | 1.3.44 to 1.3.49 bytes | MB | % |
|---|---|---|---|---|---|---|---|
| `Persi-1.3.49-arm64.zip` | 207.8 | 67455724 | 67.5 | 32.5 | 87438499 | 87.4 | 42.1 |
| `Persi-1.3.49-x64.exe` | 178.7 | 59737814 | 59.7 | 33.4 | 58453392 | 58.5 | 32.7 |
| `Persi-1.3.49-arm64.exe` | 168.5 | 57284517 | 57.3 | 34.0 | 56499445 | 56.5 | 33.5 |
| `Persi-1.3.49-arm64.dmg` | 215.1 | 187402053 | 187.4 | 87.1 | 189550830 | 189.6 | 88.1 |

These are lower bounds on the bytes fetched: electron-updater also downloads the blockmaps (about 0.2 MB each) and requests ranges, and it falls back to the full file when the previous installer or zip is not cached locally. Whether installed copies keep that cache was not checked here.

Which file each updater downloads (from the release's yml files):

- macOS: `latest-mac.yml` `path: Persi-1.3.49-arm64.zip`; the DMG is listed but the updater uses the zip. The DMG's UDZO compression makes 87 % of its chunks change per release, which does not matter for updates.
- Windows: `latest.yml` lists `Persi-1.3.49-x64.exe` and `Persi-1.3.49-arm64.exe`; electron-updater picks the one for the running arch.
- Linux x64: `latest-linux.yml` lists `Persi-1.3.49-x86_64.AppImage` (with `blockMapSize: 209006`) and `Persi-1.3.49-amd64.deb` (with a `debSignature`). Linux arm64: `latest-linux-arm64.yml`, `Persi-1.3.49-arm64.AppImage` (`blockMapSize: 205976`) and `Persi-1.3.49-arm64.deb`. Per the build script, the deb writes `resources/package-type` so each install updates in its own format.
- The AppImage carries its blockmap embedded (hence `blockMapSize`), so AppImage updates can be differential; no separate `.blockmap` asset exists, and the 1.3.48 AppImage was not downloaded, so its differential cost was not measured. The deb has no blockmap at all: every deb update downloads the full 164.2 to 172.8 MB.

## 7. Growth

`gh release view <tag> -R anton-abyzov/persi --json publishedAt,assets`. v1.1.66 (December 9, 2026, 12:04 UTC) is the release the December 9 notes match; v1.1.71 is December 10. MB with MiB in brackets.

| Asset | v1.1.66 (Dec 9) | v1.1.71 (Dec 10) | v1.3.0 (Dec 17) | v1.3.49 (Dec 28) | Change since Dec 9 |
|---|---|---|---|---|---|
| DMG | 186.0 (177.4) | 188.6 (179.9) | 191.8 (182.9) | 215.1 (205.2) | +29.1 MB (+15.7 %) |
| mac zip | 179.6 (171.2) | 182.1 (173.7) | 185.2 (176.6) | 207.8 (198.2) | +28.2 MB (+15.7 %) |
| Windows x64 exe | 173.5 (165.5) | 173.9 (165.8) | 176.7 (168.5) | 178.7 (170.4) | +5.2 MB (+3.0 %) |
| Windows arm64 exe | 164.3 (156.7) | 164.6 (157.0) | 166.5 (158.8) | 168.5 (160.6) | +4.2 MB (+2.5 %) |
| x86_64 AppImage | 190.3 (181.5) | 191.5 (182.6) | 196.9 (187.8) | 199.3 (190.1) | +9.0 MB (+4.8 %) |
| amd64 deb | 162.5 (155.0) | 163.9 (156.3) | 168.8 (161.0) | 172.8 (164.8) | +10.3 MB (+6.3 %) |
| arm64 deb | 156.0 (148.7) | 157.2 (149.9) | 159.9 (152.5) | 164.2 (156.6) | +8.3 MB (+5.3 %) |
| Linux x64 CLI | 152.4 (145.4) | 152.5 (145.4) | 163.6 (156.0) | 168.6 (160.8) | +16.2 MB (+10.6 %) |
| win32-x64 CLI | 113.0 (107.8) | 113.1 (107.9) | 116.7 (111.3) | 118.2 (112.7) | +5.1 MB (+4.5 %) |

The December 9 notes' figures are MiB of v1.1.66 assets (DMG 177, zip 171, Windows exe 165, AppImage 181, Linux CLI 145 all match). Their "deb 126 MB" matches no v1.1.66 deb (amd64 155.0 MiB, arm64 148.7 MiB) and could not be reproduced. The mac artifacts grew most (+23.3 MB between v1.3.0 and v1.3.49), which fits the 75.3 MB of unstripped arm64 voice helpers now in `Resources/voice`; that cause was not bisected.

## Cut candidates seen (measured bytes, savings not yet proven by a build)

| Candidate | Where | Bytes |
|---|---|---|
| Source maps | POSIX CLI tarballs (unpacked) | 212743026 |
| Other-platform natives and Windows PDBs | macOS CLI tarball / linux-x64 tarball (unpacked) | 127604651 / 114742143 |
| Server code shipped twice on Mac (asar and CLI tarball) | `app.asar` `apps/server/dist` | 122814566 |
| Unstripped voice helpers (`strip -x` measured on copies) | mac `Resources/voice` | 24763488 saved |
| TypeScript compiler | `app.asar` `typescript-legacy` / CLI `typescript` | 19968758 / 24346827 |
| `@cursor/sdk` shipped as esm, cjs and bundled, plus nested zod | `app.asar` | 17304482 + 3026680 |
| `LICENSES.chromium.html` | Linux and Windows installs | 20115518 / 20477229 |
| Excalidraw Xiaolai CJK font | `app.asar` and CLI | 12667492 |
| Device `.glb` models | `app.asar` and CLI | 12077064 |
| musl and gnu builds both shipped | Linux deb, fff alone | 11533504 |
| Windows duplicates (OpenConsole x3, resource-monitor x3, keyring x3, ia32 ffi-rs x2) | NSIS payload | 8957256 (extra copies plus both ia32 addons) |

## Not measured, and why

- Linux install and post-install time: needs a Linux machine; only the Mac xz decompression time is given, labelled as such.
- Windows install time and the NSIS 7z coder: no 7z tool on this Mac; libarchive lists sizes but does not report the coder.
- AppImage differential update cost: the 1.3.48 AppImage (with its embedded blockmap) was not downloaded.
- Signed size of stripped voice helpers: stripping invalidates the signature; re-signing was not done.
