---
title: Native scrolling and gestures for screen control
increment: 1519
date: November 28, 2026
---

# Native scrolling and gestures for screen control

## What the helper did before

`native/screen-control/main.swift` `postScroll` made one `CGEventCreateScrollWheelEvent` in pixel units per viewer wheel event. The viewer rounded every delta to a whole pixel (`wheelPixels`). A readback on M5 shows a pixel-unit event made this way already has `scrollWheelEventIsContinuous = 1`. What it lacked:

- a scroll phase, so AppKit and WebKit saw a stream of phaseless continuous events, never a gesture;
- no rubber-band at the edges and no two-finger swipe between pages (browsers build both from phased scroll events);
- fractions of a pixel were rounded away in the viewer, so slow trackpad scrolls stuttered or did not move;
- a trackpad pinch reaches the page as a wheel event with `ctrlKey`. It was forwarded as a plain scroll, so pinching on the viewer scrolled the Mac.

## What other tools do

| Tool | How scroll reaches the host |
|---|---|
| Chrome Remote Desktop (`remoting/host/input_injector_mac.cc`) | Integer pixel deltas, `CGEventCreateScrollWheelEvent` in pixel units, no phase fields. Same limits as ours before. |
| Screen Sharing.app, Jump Desktop (Fluid), Parsec native clients | Native clients read `NSEvent.phase` and `momentumPhase` at the source and replay them. A browser page cannot, because Chromium does not expose phases to JavaScript. |
| Open-source injectors (phone-harness PR #52, OpenLogi PR #1157, Flutter and Chromium test utilities) | Set `scrollWheelEventScrollPhase` began, changed, ended with the continuous flag. A began event with zero delta makes the gesture a no-op, so it must carry the first movement. Momentum phase is not required. Phases on mouse-wheel-style smooth scrolling caused rubber-band side effects, so a notched wheel stays phaseless. |
| Pinch (AirCursor PR #8, sill PR #261, OpenLogi PR #2076) | No public API. They post CG event type 29 (gesture) with field 110 = 8 (zoom subtype), field 113 = magnification and field 132 = phase. Some apps (DaVinci Resolve) ignore it. |

## What was chosen

- **Phases inferred in the viewer.** The first trackpad wheel event after 120 ms of quiet begins a gesture; later ones change it; 120 ms with no wheel event ends it. The momentum the viewer's own macOS adds after the fingers lift arrives as more wheel events, so it stays inside the gesture. The Mac adds no second inertia, because inertia is the system's job and is only produced from real momentum-phase events.
- **Trackpad versus wheel.** On a Mac, Chromium's legacy `wheelDeltaY` is exactly `-3 × deltaY` for a trackpad and a whole multiple of 120 for a notched wheel. `deltaMode` 1 (lines) is also a wheel. Anything else counts as a trackpad.
- **Notched wheels.** These are posted as line steps (`units: .line`, not continuous, no phase), as a real wheel sends them.
- **Fractions.**
  - The viewer keeps deltas to 0.01 px and adds up the deltas between two 33 ms sends.
  - The helper posts whole pixels and carries the remainder to the next event of the same gesture.
- **Pinch.**
  - A `ctrlKey` wheel event with no Control key held on the viewer is a pinch. The scale change is `exp(-deltaY / 100) - 1`, Chromium's own mapping.
  - It is posted as the magnify gesture above.
  - Readback check on M5, without posting: `NSEvent(cgEvent:)` reports type 30 (`.magnify`), phase began, changed, ended and the magnification set.
  - Real apps still need the owner's check.
- **Direction.** Deltas are in content terms, after the viewer's own natural-scrolling setting, and posted as `wheel = -delta`, as before. The Mac's posted events are not flipped again.
- **Safety.**
  - A gesture end is never dropped: it always runs, like a key let go, and it has the let-go queue room.
  - The helper ends a gesture after 0.5 s with no word from the viewer.
  - Every let-go ends any open gesture.
  - A system prompt or the locked screen ends it too.
  - D-04 is unchanged: zoom and scroll are not typing.
- **Compatibility.**
  - Phases, steps and zoom go only to a Mac that announces `gestures`.
  - A Mac older than this gets pixels as before, and no pinch.

## Readback on M5 (no events posted)

```text
scroll type=22 phase=1 momentum=0 precise=true dy=-7.0     (CG phase 1 -> NSEvent began)
scroll type=22 phase=4 momentum=0 precise=true dy=-12.0    (CG phase 2 -> NSEvent changed)
scroll type=22 phase=8 momentum=0 precise=true dy=0.0      (CG phase 4 -> NSEvent ended)
line precise=false dy=-2.0 phase=0
zoom type=30 (magnify=30) phase=1 mag=0.05
zoom type=30 (magnify=30) phase=4 mag=0.05
zoom type=30 (magnify=30) phase=8 mag=0.05
```

## Sources

- [Chromium `remoting/host/input_injector_mac.cc`](https://sources.debian.org/src/chromium/139.0.7258.127-2/remoting/host/input_injector_mac.cc)
- [phone-harness PR #52](https://github.com/ShawnPana/phone-harness/pull/52)
- [OpenLogi PR #1157](https://github.com/AprilNEA/OpenLogi/pull/1157)
- [Flutter macOS embedder test](https://api.flutter.dev/macos-embedder/_flutter_view_controller_test_8mm_source.html)
- [Chromium `cocoa_test_event_utils.mm`](https://chromium.googlesource.com/chromium/src.git/+/62.0.3178.1/ui/events/test/cocoa_test_event_utils.mm)
- [AirCursor PR #8](https://github.com/m-afham/AirCursor/pull/8)
- [sill PR #261](https://github.com/Saffsanity/sill/pull/261)
- [OpenLogi PR #2076](https://github.com/AprilNEA/OpenLogi/pull/2076)
- [ResolveZoom](https://github.com/marcin-nb/ResolveZoom)
