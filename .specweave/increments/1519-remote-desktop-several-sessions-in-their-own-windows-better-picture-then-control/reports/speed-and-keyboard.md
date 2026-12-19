# Remote control speed and keyboard (1519 PR 4)

November 29, 2026, on M5. The owner viewed and controlled another Mac from M5 at 1:33 PM EST ("really slow", "the keyboard is not working").

## Why the picture is slow

The picture is JPEG stills, one in flight at a time (`apps/desktop/src/screenShare/screenShareSession.logic.ts`, `tick`). Each frame is serial:

| Step | What it costs | Source |
|---|---|---|
| Wait for the next look | 0 to 100 ms while changing, up to 330 ms once still | `nextLookDelay` |
| Capture | `desktopCapturer.getSources` grabs every display at full size each time (M5: 3024 x 1986 and 5120 x 2880) | `ScreenCapture.ts` |
| Prepare | resize, `toBitmap()` and SHA-1 of the bitmap; counted nowhere before this PR | `toStill` |
| Encode | JPEG at quality 55 to 60, up to 2,880 px | `encodeWithinBudget` |
| Travel | through the hosted Connect tunnel, not the LAN | see below |
| Confirm | the next look waits for the viewer's "received" | `unconfirmed` |

Route: M5 reaches the other Macs over `prod-*.spec-weave.com` tunnels (server trace, November 29). Measured from M5 the same day:

- Request through a tunnel: 35 to 96 ms TTFB, one at 276 ms (15 requests to 5 tunnels).
- Upload to Cloudflare: 4.5, 5.5 and 8.9 MB/s for 2 MB; download 13.9 and 18.5 MB/s.

So each frame crosses the internet uplink and back. A 300 KB to 1 MB frame needs 35 to 220 ms of upload alone. With capture, prepare, encode and the confirm trip that gives an estimated 350 to 1,000 ms per frame: 1 to 3 frames a second. Every key and click also goes through the tunnel.

Input gate cost on M5 (`CGWindowListCopyWindowInfo`, secure input and front app, 50 runs): p50 0.63 ms, p95 5.7 ms, max 93 ms. Not the bottleneck.

## What PR 4 changes

- The next look comes as soon as a changing picture was received, and 16 ms after input; quick looks every 50 ms while controlled (AC-26).
- Frames carry prepare time and the last input record read; the viewer times input to picture on its own clock (AC-27, AC-28).
- Each view writes a numbers-only receipt on the viewing machine: `logs/screen-share-sessions.ndjson` (AC-29). This is how before and after are measured.

The big step, a video stream on a direct LAN path (WebRTC, hardware H.264), is its own increment (D-15).

## Keyboard

Three places can drop a key; the code alone does not say which one the owner hit:

1. The machine's helper drops every key while a browser is in front (D-04, the owner's decision of November 25), while macOS secure input is on, or while a system prompt is up. Clicks still pass, which matches "only clicks work". macOS keeps secure input on for every app while any one app has it, and the old note always said "a password field has focus".
2. Viewer focus. The headless fixture with the real input hook proves keys go to the machine as soon as control starts, keep going through seconds of re-rendering, stop after a click outside the picture (the note says "Click the screen"), and come back after one click on the picture: `reports/control-keys-fixture/receipt.json`.
3. The app's own shortcuts: the viewer window uses a bare layout with none of the app's key handlers.

The controlled machine keeps no record of why it blocked typing, and the owner's answer named only the viewing machine (M5). PR 4 makes the cause visible and recorded: the viewer names the app holding secure input (helper checked on M5: `{"blocked":"secure_input","holder":"SpecWithCode"}` while a test process held it), and the receipt counts keys pressed while typing was off, by reason.

## Proof limits

- Agents have no path to screen sharing, so no session was run here. Before and after numbers on two machines need the owner to run one view on each build; the receipts on the viewing machine hold them.
- The 350 to 1,000 ms per frame is an estimate from the parts above, not a measured session.
