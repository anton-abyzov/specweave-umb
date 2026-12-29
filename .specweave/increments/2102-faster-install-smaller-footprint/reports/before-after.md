# Before and after: install size, download size and update time per OS

Before is release `v1.3.49` (December 28, 2026, baseline reports in this folder). After is release `v1.3.51` (December 29, 2026, source commit `756e00137c83`), the first regular release that contains all three pull requests of this increment: #2200, #2202 and #2201 of `anton-abyzov/persi`.

Measured on December 29, 2026 on an Apple Silicon Mac from the published release files. Nothing was installed or run from the downloads. Every binary matched the release's checksum files. MB = bytes / 1e6. Installed size is the sum of file sizes in the unpacked package, the same method as the baseline.

## Summary

```chart
bars | Installed size after, v1.3.51 | MB
macOS arm64 app | 476.4
Windows x64 | 537.5
Linux x64 deb | 488.2
Server, macOS | 305.6
Server, Linux x64 | 215.1
```

- Desktop downloads are 6 to 8 % smaller and installed apps 11 to 14 % smaller on every OS.
- The server tarball for Linux is 58 % smaller to download and 62 % smaller unpacked. The macOS one is 37 % and 46 % smaller.
- The macOS build with stripped helpers and the new DMG format is signed and notarized: `codesign --verify --deep --strict` passes, Gatekeeper reports "Notarized Developer ID", and the staple validates.
- Update time did not change in any measurement taken so far. The parts that should shorten it (differential download on macOS, a faster stop of running work) have no real-device measurement yet. See "Not measured".
- No disk space has been reclaimed on any machine yet. The cleanup rules shipped in 1.3.51 and this Mac still runs 1.3.49.

The goal "half the folder size" is not met and these rules will not meet it. The data folder is 1,700 GiB by `du`. The automatic rules reach about 105 GiB of that by `du`, and the one controlled measurement showed that real freed space is about 8 % of the `du` figure, because installs share blocks with the package store.

## Download size

| OS | File | Before MB | After MB | Change |
|---|---|---|---|---|
| macOS arm64 | DMG (first install) | 215.1 | 198.0 | -8.0 % |
| macOS arm64 | zip (updates) | 207.8 | 194.3 | -6.5 % |
| Windows x64 | installer | 178.7 | 166.9 | -6.6 % |
| Windows arm64 | installer | 168.5 | 157.5 | -6.5 % |
| Linux x64 | deb | 172.8 | 159.8 | -7.5 % |
| Linux arm64 | deb | 164.2 | 151.9 | -7.5 % |
| Linux x64 | AppImage | 199.3 | 184.3 | -7.5 % |
| Linux arm64 | AppImage | 195.3 | 182.2 | -6.7 % |
| macOS | server tarball | 168.5 | 107.0 | -36.5 % |
| Linux x64 | server tarball | 168.6 | 71.6 | -57.5 % |
| Linux arm64 | server tarball | 168.6 | 69.4 | -58.8 % |
| Windows x64 | server zip | 118.2 | 115.8 | -2.0 % |
| Windows arm64 | server zip | 107.4 | 105.0 | -2.2 % |

After, in bytes: DMG 198025738, zip 194308985, x64 exe 166938888, arm64 exe 157517464, amd64 deb 159760316, arm64 deb 151856304, x86_64 AppImage 184281741, arm64 AppImage 182176637, tarballs 106989375 / 71621151 / 69431441, Windows zips 115827020 / 105006178.

## Installed size

| OS | Package | Before MB | After MB | Change |
|---|---|---|---|---|
| macOS arm64 | app | 553.9 | 476.4 | -14.0 % |
| Windows x64 | installer payload | 606.2 | 537.5 | -11.3 % |
| Windows arm64 | installer payload | 586.9 | 520.2 | -11.4 % |
| Linux x64 | deb payload | 556.9 | 488.2 | -12.3 % |
| Linux arm64 | deb payload | 548.2 | 485.5 | -11.4 % |
| Linux x64 | AppImage contents | 551.8 | 484.8 | -12.1 % |
| Linux arm64 | AppImage contents | 543.5 | 482.5 | -11.2 % |
| macOS | server tarball | 561.0 | 305.6 | -45.5 % |
| Linux x64 | server tarball | 561.0 | 215.1 | -61.7 % |
| Linux arm64 | server tarball | 561.2 | 209.7 | -62.6 % |
| Windows x64 | server zip | 342.1 | 328.6 | -3.9 % |
| Windows arm64 | server zip | 311.7 | 298.2 | -4.3 % |

After, in bytes: macOS app 476386994, Windows 537484210 / 520226785, deb 488211627 / 485544671, AppImage 484769351 / 482471763, tarballs 305611431 / 215079961 / 209700071, Windows zips 328578714 / 298172520. The server tarballs hold no `.map` file.

Against the targets in the spec:

| Target | Result |
|---|---|
| macOS DMG at most 200 MB | 198.0 MB, met |
| macOS installed app at most 475 MB | 476.4 MB, missed by 1.4 MB |
| Windows x64 installer and Linux amd64 deb each at least 8 MB smaller | 11.8 MB and 13.0 MB smaller, met |
| Linux server tarballs at most 90 MB and 260 MB unpacked | 71.6 / 69.4 MB and 215.1 / 209.7 MB, met |
| macOS server tarball at most 90 MB and 260 MB unpacked | 107.0 MB and 305.6 MB, missed (decision D-09) |

## Update bytes

| OS | Before | After |
|---|---|---|
| macOS | the full zip every time, 207.8 MB | differential download is on from 1.3.51. The first update to 1.3.51 is still the full 194.3 MB zip. Between 1.3.50 and 1.3.51 the blockmaps differ in 69.5 MB (35.8 % of the zip), which is what a differential update of that pair would fetch. Not yet seen in a real update |
| Windows x64 | differential already on; 1.3.48 to 1.3.49 changed 32.5 % | 1.3.50 to 1.3.51 changed 49.8 MB (29.9 % of the installer) |
| Linux deb | the full file | the full file, now 159.8 MB instead of 172.8 MB |
| Linux AppImage | not measured | differential: 38.7 of 184.3 MB fetched (21 %) for 1.3.50 to 1.3.51, in CI |

The 1.3.50 to 1.3.51 pair crosses the packaging change itself, so it overstates what a normal pair of releases differs by. The pair before it (1.3.49 to 1.3.50) differs in 30.8 %.

## Update time

| OS | What | Before | After |
|---|---|---|---|
| Linux x64 deb, CI | download finished to new app up | 12.8 to 23.4 s, median 19.8 s (n=6) | 22.3 s on Ubuntu 22.04, 15.2 s on 24.04 (n=2) |
| Linux arm64 deb, CI | download finished to new app up | not measured | 18.7 s (n=1), first measurement |
| Windows x64, CI | silent install | 17 to 21 s (n=3) | 18.1 s (n=1) |
| Windows x64, CI | download finished to new version in place | not measured | 19.8 s (n=1), first measurement |
| Linux x64 AppImage, CI | download finished to new app up | not measured | 5.5 s (n=1), first measurement. The first run hung in the timing script, not in the updater; the number is from the fixed script in pull request #2225 |
| Windows x64, CI, second run | download finished to new app up | not measured | 17.3 s (n=1) |
| Linux arm64 deb, CI, second run | download finished to new app up | not measured | 20.8 s (n=1) |
| macOS, on a real Mac | download | 28 to 69 s, median 56.4 s (n=5) | not measured |
| macOS, on a real Mac | Restart to window | 47 to 57 s, median 55.5 s (n=3), of which 28 to 31 s stopping running work | not measured |
| macOS, test clock | stopping 5 running turns and 3 terminals | 21.2 s | 8.0 s |

The CI numbers before and after are within each other's spread. Nothing in this increment changes how a deb or a Windows installer is applied, so no change was expected there.

Deb compression, measured for decision D-08 by the new workflow on Ubuntu 22.04 (two runs each):

| Compression | Size MB | `dpkg -i` s | Decompress s |
|---|---|---|---|
| xz (shipped) | 159.8 | 13.19 | 7.81 |
| zstd as the packager writes it | 255.1 | 5.49 | 0.65 |
| zstd level 19, repacked | 153.6 | 5.78 | 0.88 |

A deb repacked with zstd level 19 would be 6.2 MB smaller and install 7.4 s faster. It needs a repack step after the build that also rewrites the feed's checksum. That is a follow-up, not part of this increment.

## Data folder on this Mac

Nothing was removed. The numbers are dry runs of the shipped rules against the live folder.

```chart
bars | Idle rule dry run, apparent size | GiB
Worktrees no chat records (14) | 88.7
Build output in chat worktrees (36) | 10.6
Scratch worktrees (2) | 6.1
```

- Total 105.3 GiB by `du`, plus 0.30 GiB of old tool versions and 0.34 GiB of update downloads.
- Real freed space, measured once on one worktree: 6.71 GiB by `du` gave back 564 MiB of free space, about 8 %.
- Machine scratch folders: 0 removed, 19 folders (1.52 GiB) offered in Reclaim.
- Main scratch folder: 69 old folders (2.48 GiB) all hold files of their own. With pull request #2210 (merged December 29, 2026, after 1.3.51) they are offered, not removed. Releases up to 1.3.51 can still delete such a folder after 14 days; the fix ships in the next release.
- Unreal caches (85.6 GiB by the baseline) are offered only, by decision D-03.

## Not measured

- A real macOS update on a Mac: download bytes, download time, stop of running work and Restart to window. The Mac used here runs 1.3.49 and nothing was installed for this work. The per-update timing record first exists in 1.3.51, so its first entry appears when a Mac on 1.3.51 updates to the next release. That update is also the first differential one. The file is `runtime/update-timings.json` in the app's data folder.
- A real Squirrel.Mac differential download. A test drives the real updater against a local server (27.8 % of the zip fetched); no shipped pair of releases has gone through it yet.
- Whether the release starts the timing workflow by itself. Pull request #2225 adds the dispatch; its first real run is the release after it merges.
- Real Windows and Linux updates on a person's machine, and any network effect. Every CI feed is local.
- Disk space actually reclaimed on any machine, and the 30-day total in Settings. Both need 1.3.51 or later to run for some days.
- Install time of the DMG and of `install.sh`.

## Commands

```
gh release download v1.3.51 -R anton-abyzov/persi -p 'Persi-1.3.51-*' -p 'studio-1.3.51-*' -p 'latest*.yml' -p 'SHA256SUMS*'
shasum -a 256 -c    # against SHA256SUMS and SHA256SUMS-windows-linux
ditto -x -k Persi-1.3.51-arm64.zip <dir>; codesign --verify --deep --strict Persi.app; spctl -a -t exec -vv Persi.app; xcrun stapler validate Persi.app
hdiutil imageinfo Persi-1.3.51-arm64.dmg    # Format: ULFO
bsdtar -tvf Persi-1.3.51-x64.exe | awk '$1 ~ /^-/ {s+=$5} END{print s}'
bsdtar -xf Persi-1.3.51-amd64.deb; bsdtar -tvf data.tar.xz | awk '$1 ~ /^-/ {s+=$5} END{print s}'
python3.15 -I scripts/squashfs-sizes.py Persi-1.3.51-x86_64.AppImage
python3 -I scripts/blockmap-diff.py <old.blockmap> <new.blockmap> <new size>
```

CI runs: "Release Windows and Linux 1.3.51" `52463541559` (deb x64 update proof) and "Update timing" `52470522160` (Windows, deb arm64, deb compression; AppImage cancelled at its limit) and `52476522500` (the fixed script from pull request #2225: AppImage, Windows, deb arm64). The update timing workflow did not start by itself after the release run and was started by hand.
