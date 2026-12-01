# V2 "One coordinator, all your plans": Blender switchyard reel with the owner's avatar

## Problem

The Relay (1580) is live; the owner wants the next mascot reel. V2's draft (`reports/draft-script.md`) failed its independent check (`reports/draft-checks.md`): lines run over their slots, "all four from one request" has no evidence, and Gemini can't honestly sit under "the plans you already pay for". Its 3D footage, a switchyard where Claude routes task cards to four provider stations, doesn't exist yet.

## Scope

In: a fixed script; a new Blender switchyard scene in the 1554 desk world with the official cast; a real coordinator capture with three worker threads (Muse cut, D-06); the final render on a rented Higgsfield GPU; ten voice lines in the owner's clone and one HeyGen avatar render; overlays, memes, sound and the 1080x1920 reel; posts on the six SpecWithCode channels.

Out: YouTube Shorts (AI label), Russian, new character designs (Codex stays a sign with the OpenAI mark), any claim about provider quality.

## Acceptance Criteria

- [ ] AC-01: `reports/script.md` fixes every finding in `reports/draft-checks.md`: each line fits its slot at 2.6 words per second, the hook question ends by 2.0 s, "plans you already pay for" covers only Claude and ChatGPT, the disclaimers are the exact strings, and an X caption of 280 characters or less exists.
- [ ] AC-02: `reports/blender/switchyard.py` builds the scene from the 1554 desk and `official_chars.py`: rails, wagons with task cards, a switch tower with Claude at the lever, three lit station signs (Claude Code, Codex with the OpenAI mark, Gemini with Gigi) and a dark Muse station with the Meta mark and an idle Musey (D-06), and the five shots in the script. An EEVEE draft renders on M5.
- [ ] AC-03: a real screen recording (at least 6 s) shows one coordinator request starting Claude Code, Codex and Gemini threads (no Muse, D-06), with staged names; Gemini through the owner's GitHub Copilot Enterprise plan (D-07). If they ran in turn or needed more than one message, the script's wording follows what the recording shows.
- [ ] AC-04: the Cycles frames render on Higgsfield within 250 credits, logged in `reports/credits.md`, keeping the 1554 mascot budget under 1,000.
- [ ] AC-05: `reports/out/v2-switchyard.mp4` is 1080x1920, under 40 s, AAC, -14 LUFS ±1, the voice at least 12 dB above music and effects on every line, the avatar in sync, no "Clawd", "Jolly" or "built all of this".
- [ ] AC-06: posted on Instagram, Threads, Facebook and the LinkedIn page (Postiz) and on X and TikTok with the AI label (Blotato), each read back with its live link in `reports/publish.md`.

## Approach

Reuse the 1580 pipeline: `build_v2.py`'s cut, overlay (`overlay.mjs`) and mix, with a new cut list and spec. Model the switchyard in Blender 5.3 on M5 with the 1554 helpers, preview in EEVEE, then render Cycles at 1080p on the RTX PRO 6000 box (0.33 credits per 4K frame; 1080p 64 samples was 4.75 s per frame for the Relay). Voice through ElevenLabs, avatar through the HeyGen web route.

## Decisions

### Asked
- D-07 Gemini route → Gemini 4 Neon through the owner's GitHub Copilot Enterprise plan (owner, December 1, 2026), replacing D-05: the vault API key was Google's free tier and the Gemini CLI hit its per-minute limit. L7 says "Your Claude, ChatGPT and Copilot plans"; the disclaimer adds GitHub.
- D-06 Muse → cut from V2 (owner, December 1, 2026): Meta refuses Muse threads on M5 with "402 Billing verification failed" (usage: no_allowance). Three working threads; the Muse station stays dark with Musey idle; no line or caption says Muse works.
- D-05 (superseded by D-07) Gemini route → the Gemini CLI on the owner's Gemini API key (Google startup credits), approved by the owner for this capture on December 1, 2026; replaces the GitHub Copilot route picked earlier that day. One short staged task only; never a fallback.
- D-01 Footage → a new Blender switchyard scene on a rented Higgsfield GPU, not a cut of old footage (owner, December 1, 2026).
- D-02 Narration → the HeyGen avatar "Anton Abyzov Winston500 - 1" and the ElevenLabs clone; AI label on, no Shorts (owner, November 30, 2026).
### Defaulted (change any before sw-do)
- D-03 (superseded by D-07) The Gemini thread runs the Gemini CLI on an API key (D-05), not a Google subscription sign-in (Google treats delegated threads there as a breach, 1450 research). The reel says "your Gemini key", never that Gemini runs on a plan the viewer already pays for.
- D-04 Muse's chips and station sign use the Meta mark (brand rule); Musey keeps the Muse "m" on its body.
### Open
- none

## Tasks

### T-01 Script fixes
- AC: AC-01 | Files: [.specweave/increments/1588-v2-switchyard-reel/reports/script.md] | Test: python3 -I .specweave/increments/1588-v2-switchyard-reel/reports/build.py --check-script

### T-02 Blender switchyard scene and EEVEE draft
- AC: AC-02 | Files: [.specweave/increments/1588-v2-switchyard-reel/reports/blender/switchyard.py] | Test: python3 -I .specweave/increments/1588-v2-switchyard-reel/reports/build.py --check-scene

### T-03 Three-thread coordinator capture
- AC: AC-03 | Files: [.specweave/increments/1588-v2-switchyard-reel/reports/capture.md] | Test: python3 -I .specweave/increments/1588-v2-switchyard-reel/reports/build.py --check-capture

### T-04 Cycles render on Higgsfield
- AC: AC-04 | Files: [.specweave/increments/1588-v2-switchyard-reel/reports/credits.md] | Test: python3 -I .specweave/increments/1588-v2-switchyard-reel/reports/build.py --check-render

### T-05 Voice, avatar, overlays, mix
- AC: AC-05 | Files: [.specweave/increments/1588-v2-switchyard-reel/reports/build.py, .specweave/increments/1588-v2-switchyard-reel/reports/overlay.mjs] | Test: python3 -I .specweave/increments/1588-v2-switchyard-reel/reports/build.py --check-final

### T-06 Publish
- AC: AC-06 | Files: [.specweave/increments/1588-v2-switchyard-reel/reports/publish.md] | Test: python3 -I .specweave/increments/1588-v2-switchyard-reel/reports/build.py --check-publish
