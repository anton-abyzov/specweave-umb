---
title: "SpecWithCode on Apple Watch: design review"
thread: "mcp:c8ad77ff-0799-49f4-a1ac-0ffeba0ef8d4"
threadTitle: "SpecWithCode Apple Watch app"
increment: "1990-apple-watch-app"
savedAt: "2026-12-03T22:01:50.192Z"
---

# SpecWithCode on Apple Watch: design review

Draft pull request [1224](https://github.com/anton-abyzov/specwithcode/pull/1224), not merged. Screens were captured headless from paired simulators on sample data. No real watch has run it yet.

## What it is

Tap the wide button or the complication, speak, read what was heard, tap Send, and the words go to Percy through your iPhone. The reply is read aloud and shown. A thread that needs a yes shows a card.

The watch holds no sign-in. It can reach only what the iPhone app already lists, and cards that need you in person stay on the iPhone.

Recording (24 seconds, simulator, silent): [watch-demo.mp4](watch-demo.mp4)

## Beside Claude for Apple Watch

Top row: Anthropic's published screenshots (App Store through 9to5Mac, and the Claude changelog), for analysis only. Bottom row: ours. Same idea and layout pattern, our own brand, text and code.

![Claude's home, Talking and Thinking screens above the SpecWithCode ones](side-by-side.png)

## Every screen

"Studio" and "Laptop" in the samples are the sample computers' names from the iPhone app's existing sample data.

| Home | Ready | Heard | Thinking |
|---|---|---|---|
| ![Home](shots/home.png) | ![Ready](shots/ready.png) | ![Heard](shots/heard.png) | ![Thinking](shots/thinking.png) |

| Talking | Reply | Approval card | Details |
|---|---|---|---|
| ![Talking](shots/talking.png) | ![Reply](shots/reply.png) | ![Approval](shots/approval.png) | ![Details](shots/details.png) |

| Answer on iPhone | Settings | Looking for iPhone | Nothing waiting |
|---|---|---|---|
| ![Answer on iPhone](shots/phone-only.png) | ![Settings](shots/settings.png) | ![Looking](shots/looking.png) | ![Empty](shots/empty.png) |

## Checks

| Check | Result |
|---|---|
| Swift tests | 1,075 pass, 38 new for the watch |
| Watch to iPhone round trip, paired simulators, sample data | Pass |
| Default iPhone build untouched | 0 watch references without `WATCH=1` |
| Speech measured on m1, synthetic English and Russian | Done, see [voice-options.md](voice-options.md) |
| Cross-family review (GPT-6.2 Sol) | Running |
| Tests by Gemini 4 Neon | Tester running on M5 |
| Watch to Percy on a scratch server with test data | Running |
| Real watch: dictation, spoken reply, haptics, complication on a face, locked watch, iPhone in background | Not verified |

## What the speech measurement changed

On clean synthetic speech Apple's dictation engine got 4 of 12 English and 3 of 12 Russian commands word-perfect, and noise made Russian much worse. So a heard phrase now waits for a tap on Send; sending by itself after 3 seconds is a setting, off by default.

## Decisions that are yours

1. Heard words: wait for a tap on Send (now the default), or send after 3 seconds.
2. "Lovable 5.2": it was read as Claude Fable 5.2, which designed this. Say if you meant the Lovable product.
3. Voice next step: record on the watch and recognize on the iPhone with product-word hints (free, on your devices), a hosted speech service (paid, audio leaves your devices), or stay with system dictation.
4. Installing on your own Watch (asked separately by the coordinator).

More: [research and sources](claude-for-apple-watch-research.md), [voice options and measurement](voice-options.md).
