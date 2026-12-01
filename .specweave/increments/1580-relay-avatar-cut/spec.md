# The Relay 60 s reel with the owner's HeyGen avatar, cloned voice, sound, music and character labels

## Problem

On November 30, 2026 the owner reviewed the 3D work and found nothing finished to post: the Relay film from 1554 (52 s, Blender) has no sound, the 1561 V1 reel is a silent animatic waiting for his own recording, and viewers can't tell which character is which provider. He asked for the full reel now with his HeyGen avatar (the new look "Anton Abyzov Winston500 - 1"), sound, music, character labels and more interaction, and for an answer on whether he still needs to re-record it in his natural voice.

## Scope

In: the 60 s vertical V1 "The Relay" in English: a tightened, more interactive script; per-line narration in the owner's cloned voice; one HeyGen avatar render of the new look; music and sound effects; character name chips with official marks; a guess prompt and a closing question; the assembled MP4 and a gallery entry.

Out: Russian, the 3.5-minute YouTube segment (its M5 number and captures don't exist yet), new Blender renders, posting or scheduling, brand approval for the mascots.

## Acceptance Criteria

- [ ] AC-01: `reports/script.md` holds the final English lines with start and end times, each line measured against its slot, and no claim beyond 1554's claim check.
- [ ] AC-02: `reports/out/relay-avatar-en.mp4` is 1080x1920, 60 s, 30 fps, with an AAC audio track: voice, music ducked under the voice, and sound effects on the film's beats.
- [ ] AC-03: the avatar is the HeyGen look "Anton Abyzov Winston500 - 1", lip-synced to the uploaded voice stem, checked at the start, middle and end.
- [ ] AC-04: each character gets a name chip with its provider's official mark when it enters; a guess prompt runs before the first handoff and a question closes the reel; "demo: limit simulated", the not-affiliated disclaimer and an AI-avatar disclosure are on screen.
- [ ] AC-06: v2 after the owner's review: no "Clawd" or "Jolly" in any line or label; under 45 s; new sounds at the limit and handoff moments; animated captions and meme beats; the avatar re-rendered on the new voice stem.
- [ ] AC-05: `reports/credits.md` lists every HeyGen and ElevenLabs credit spent and the licence of the music and sound effects.

## Approach

Line-by-line TTS with the owner's ElevenLabs clone "Anton Abyzov best voice", laid on a 60 s voice stem. The stem is uploaded to HeyGen (`POST /v3/assets`, free) and rendered in the web app on plan credits (the API wallet is $0). Music and sound effects come from the ElevenLabs music and sound-generation APIs. The edit extends the 1561 V1 layout: film on top, avatar below, word captions on the seam, end card. Build script: `reports/build.py`.

## Decisions

### Asked
- D-01 Avatar or the owner's own recording → HeyGen avatar plus cloned voice for now (owner, November 30, 2026).
### Defaulted (change any before sw-do)
- D-02 Character names → Claude (not "Clawd"), Musey (not "Jolly") and Gigi, each with its provider's mark (owner, November 30, 2026).
- D-03 Language → English first; Russian reuses the same build once English is approved.
### Open
- none

## Tasks

### T-01 Script, voice and stem
- AC: AC-01 | Files: [.specweave/increments/1580-relay-avatar-cut/reports/script.md, .specweave/increments/1580-relay-avatar-cut/reports/build.py] | Test: python3 -I .specweave/increments/1580-relay-avatar-cut/reports/build.py --check-script

### T-02 HeyGen avatar render
- AC: AC-03 | Files: [.specweave/increments/1580-relay-avatar-cut/reports/credits.md] | Test: python3 -I .specweave/increments/1580-relay-avatar-cut/reports/build.py --check-avatar

### T-03 Music, sound, labels and assembly
- AC: AC-02, AC-04, AC-05 | Files: [.specweave/increments/1580-relay-avatar-cut/reports/build.py, .specweave/increments/1580-relay-avatar-cut/reports/credits.md] | Test: python3 -I .specweave/increments/1580-relay-avatar-cut/reports/build.py --check-final

### T-04 v2: rename, shorter cut, new sounds, animated text and memes
- AC: AC-06 | Files: [.specweave/increments/1580-relay-avatar-cut/reports/build.py, .specweave/increments/1580-relay-avatar-cut/reports/build_v2.py, .specweave/increments/1580-relay-avatar-cut/reports/overlay.mjs, .specweave/increments/1580-relay-avatar-cut/reports/script.md] | Test: python3 -I .specweave/increments/1580-relay-avatar-cut/reports/build.py --check-v2
