# OBS face glow and live captions on M5

## Problem

The owner wants their webcam frame in OBS to glow orange while they dictate, with the spoken words shown beside it, in every scene that shows their face. Wispr Flow 1.6.1689 saves text only after a dictation ends, and its API is approval-only, paid and returns partial text about every 30 seconds.

## Scope

In: a local helper on M5, an overlay page, an OBS dock with an off switch, browser sources in every webcam scene, backup and restore steps. Out: Russian captions (no on-device streaming model installed), a native OBS plugin, other machines, streaming or recording.

## Acceptance Criteria

- [x] AC-01: The glow turns on while Wispr Flow has the microphone open, and off after, without any text leaving Wispr's data.
- [x] AC-02: Captions are off whenever the helper starts or OBS disconnects; when on, words appear live from the Shure mic through Apple's on-device recognition, and the mic is closed in the off and glow modes.
- [x] AC-03: Each listed webcam scene has a glow and a caption source placed against its real camera frame.
- [x] AC-04: OBS scene collection and profile are backed up and the restore step is written down.

## Approach

`scripts/obs-voice-overlay/`: `main.swift` (Wispr input flag, AVCapture, SpeechAnalyzer, HTTP and SSE on 127.0.0.1), `overlay.html`, `control.html`, `install.sh`, `scenes.py`. The server checks Host and requires a custom header to change mode, so web pages cannot read captions or switch them on. A helper outside OBS is chosen over a plugin because OBS on M5 has crashed before; if the helper stops, overlays are blank.

## Decisions

### Asked
- D-01 microphone and OBS test on M5 → allowed (user, December 3, 2026)
### Defaulted (change any before sw-do)
- D-02 caption modes → off, glow only (default), while dictating, always
- D-03 iPhoneA scenes → skipped, it is a phone screen mirror
### Open
- none

## Tasks

### T-01 Helper, overlay and dock
- AC: AC-01, AC-02 | Files: scripts/obs-voice-overlay/ | Test: bash scripts/obs-voice-overlay/install.sh --self-test

### T-02 Scenes and backup
- AC: AC-03, AC-04 | Files: scripts/obs-voice-overlay/scenes.py | Test: python3 scripts/obs-voice-overlay/scenes.py --check
