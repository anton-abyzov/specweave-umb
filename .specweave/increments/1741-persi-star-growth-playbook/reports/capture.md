# T-14: README hero capture, phone to Mac

Recorded December 10, 2026 on m4 for the hook "Your coding agents, on all your machines, from your phone."

## Files

| File | Size | Format |
|---|---|---|
| `repositories/anton-abyzov/specwithcode/assets/readme/hero-phone.webp` | 590,532 bytes | animated WebP, 880 x 550, 105 frames, loops |
| `repositories/anton-abyzov/specwithcode/assets/readme/hero-phone.mp4` | 687,436 bytes | H.264, `yuv420p`, 1760 x 1100, 24 fps, 16.25 s |

Branch `1741-hero-phone` of `anton-abyzov/specwithcode`, commit `05ee24d96`, cut from origin/main `6b19511c8`. No pull request is open. The existing `hero.webp` and `hero.mp4` are untouched.

Still frame: `.specweave/increments/1741-persi-star-growth-playbook/reports/capture-still.png` (frame 52 of the WebP).

## Caption for the README

> Real run on the Persi 1.1.70 server, time-compressed, demonstration project. A message typed in the iPhone app (iOS Simulator) starts a thread on a Mac; "Studio Mac" and "Mac mini" are two Persi servers on one Mac, each paired with the phone.

## What was recorded

One real run, take 3, 72 seconds of wall-clock time, shown in 16.25 seconds.

1. The phone's drawer lists the project `shop-web` on Studio Mac and two machines, Studio Mac and Mac mini, both Online.
2. The project's coordinator chat opens. The message "Start a thread to add a SAVE10 promo code (10% off) with a test. No review needed." is typed and sent.
3. The coordinator on Studio Mac answers "I started SAVE10 promo code" and the thread runs. The Mac pane shows that thread under Working, then Idle, in the server's own web client, with the chip "On Studio Mac".
4. The coordinator starts a second thread on its own, "Verify SAVE10 delivery". Nobody asked for it; it is in the clip because it happened.
5. The phone's Threads screen lists both threads, then the drawer shows the two machines again.

The run changed the demonstration repository for real: the worker added `SAVE10` to `src/promo.js` with a test and committed it as `c9ded47` ("Add SAVE10 promo code (10% off)"). `node --test` there passes 3 of 3 afterwards.

## Builds

| Part | Build |
|---|---|
| iPhone app | `apps/ios` at origin/main `6b19511c8`, Debug configuration for the simulator, built with Xcode 27.2. Version 0.1.9 (build 53), bundle `com.specwithcode.ios.dev`. The home-screen name of a Debug build is "Persi Dev"; the home screen is never in frame. |
| Simulator | iPhone 17 Pro, iOS 27.2, created for this capture and booted with `simctl` (no Simulator window). Deleted afterwards. |
| Servers | Release v1.1.70 (`studio-1.1.70-001792edbba8.tar.gz`, checksum verified against `SHA256SUMS`), unpacked into scratch and run as `persi serve --base-dir <dir> --host 127.0.0.1 --port <port>`. Source commit `001792edbba8`. |
| Agents | Claude Code, Claude Opus 5.5, on this Mac's existing sign-in. |

## Method

- Two private servers, each with its own data folder under `/Users/Shared/persi-demo/` (ports 8451 and 8452). The live app, its data and its database were never touched.
- Demonstration repository `shop-web` (a storefront with a promo-code module, two tests), added as a project on the first server only.
- Machine names: both servers reported this Mac's computer name. Each was renamed in the app's own dialog (Settings > Machines > Rename) to "Studio Mac" and "Mac mini". The phone shows those names because the servers send them.
- Second machine: the two servers are not linked to each other. Fleet linking was not attempted: the code accepts only a Tailscale `ts.net` address or a Persi Connect address (`apps/server/src/studioFleet.ts:138-143`), and trying it could have changed this Mac's real Tailscale setup. The phone is paired with each one directly, through its own "Pair a machine" screen and a pairing link from `persi auth pairing create`. That is why the caption says two servers on one Mac.
- Phone: launched with `-SWCAppearance light -SWCDirectOnly` (no Connect account), no fixture data. Taps and typing came from a temporary XCUITest, never committed. The video is `xcrun simctl io recordVideo`.
- Mac pane: the first server's web client in headless Chromium (Playwright, 780 x 694 at 2x), a screenshot about every 350 ms named by wall-clock time. The only clicks in that page were the "Updates Available" notice's dismiss button, the project row and the app's sidebar toggle. Nothing was typed into it and no DOM was edited.
- Edit: both panes follow one wall-clock timeline with the same speed changes: 3x for the drawer and opening the chat, 1.6x for typing and Send, 10x for the run, 2.5x to 4x for the Threads screen and the closing drawer. The Mac pane is cropped to the top 62% of its window (the rest was empty). The frame around each pane and the two labels under them ("iPhone", "The Mac it runs on") were added in the edit; no pixel inside a pane was changed. The status bar time 9:41 and full battery are the simulator's `status_bar` override.

Before the kept part: pairing the phone with both servers, the two renames, and one warm-up thread ("reply ready") on the first server that was archived. It shows as "Resolved 1" in the Mac pane.

Takes: take 1 was dropped because the coordinator started a check on another provider that failed on a usage limit. Take 2 was dropped because the Mac pane showed an empty first-run layout. After each, the repository was reset and the project recreated.

## Frames checked

- All 390 frames of the MP4 were read with OCR (`tesseract`) and searched for the owner's name, the real computer name, `/Users`, IP addresses, the Tailscale host, email signs, domains and other provider names. No match beyond icon noise.
- The 65 distinct frames of the MP4 were read by eye: the phone pane of each on five contact sheets, and the 6 distinct states of the Mac pane on one sheet. Before the final crop and labels, 15 full frames were read as a sheet of the whole clip.
- All 105 frames of the WebP decode at 880 x 550.
- `webpmux -info` and `ffprobe` confirm the formats in the table above.

## What the clip does not show

- A physical iPhone. It is the iOS Simulator on the same Mac.
- Two physical machines. Both servers run on one Mac, and the second one, Mac mini, runs no thread in the clip. It is only listed as Online.
- Persi Connect or any route over the internet. The phone reaches both servers over loopback.
- The desktop app window. The Mac pane is the server's web client, which is the same client the desktop app shows.
- The worker's transcript or the diff. Only the coordinator chat and the thread lists are in frame.
- Real time. 72 seconds are compressed to 16.

## For the parent thread to decide

- The labels "iPhone" and "The Mac it runs on" are text added in the edit, and the phone pane is a Simulator. The caption says so; the labels can be dropped by rerunning `rig/compose.py`.
- "1.1.70" in the caption is the server. The phone app is 0.1.9 from main at `6b19511c8`.

## Rig

Scratch, not committed: `~/.specwithcode/m4/scratch/2026-12-10-hero-phone/` (`rig/serve.sh`, `rig/web-record.mjs`, `rig/HeroCaptureTests.swift`, `rig/take.sh`, `rig/compose.py`, `takes/3/`). The demo folders are left at `/Users/Shared/persi-demo/`; both servers are stopped.
