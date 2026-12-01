# 1573 No lock-in: an open-format explainer and a video series on what stays portable with Claude Code, SpecWeave and SpecWithCode

## Problem

On November 29, 2026 Mark Kashef published "Claude Apps Lock You In. Here's the Way Out" (YouTube `ekzc-mCrtdQ`, 11 minutes). It argues that an artifact installed as a Claude app is rented, not owned. The owner asked on November 30 what lock-in we have with Claude Code and SpecWithCode, wants a simple shareable answer in an open format, and wants videos on the topic for every social channel, with Blender 3D where it helps and a clear statement of which pieces need his face.

We have no written answer today. The portability story (an increment is `spec.md` plus `ledger.jsonl` in git; SpecWithCode runs threads on several providers and machines) lives in READMEs and memory, was never checked as one claim set, and nobody has listed what is still tied to a vendor. SpecWithCode also has its own "Install as app" for pages, which is the like-for-like feature to the one the video criticises, so a careless "no lock-in" post would be easy to disprove.

## Scope

In:
- a transcript summary with the video's lock-in claims, each checked against Anthropic's own pages;
- a one-page explainer in Markdown and as one standalone HTML file;
- a series plan of at least five videos plus a carousel and an X thread, each with hook, script and visual plan, and which pieces need the owner's face or voice;
- drafts that need no owner: new Blender scenes, timed animatics, carousel slides, one small demo page;
- a gallery page on M5 that lists every file.

Out: recording, narration, music, final mixes, posting or scheduling, any Higgsfield spend, changes to the app or the CLI, real-app captures (they are listed as owed per video).

## Acceptance Criteria

- [ ] AC-01: `reports/transcript-summary.md` names the video, its length and date, lists every lock-in claim it makes with a timestamp, and marks each as confirmed, partly confirmed or not found against a quoted Anthropic page.
- [ ] AC-02: `reports/no-lock-in.md` and `reports/no-lock-in.html` carry the same three sections (locked in with Claude Code alone, kept portable by SpecWeave and SpecWithCode, still tied to a vendor); every product claim cites a repository file or an Anthropic page; the HTML file has no external request and opens from disk in a plain browser.
- [ ] AC-03: `reports/series-plan.md` plans at least five videos covering YouTube long, Shorts, Reels, TikTok, LinkedIn and X; each item has a hook, a timed script, a visual plan, and a line saying whether it needs the owner's face, his voice only, or neither.
- [ ] AC-04: at least three new Blender scenes exist as a script, a `.blend` and a rendered clip, and every scripted video has a timed animatic MP4; no official provider mark sits on a cage, chain or trap prop.
- [ ] AC-05: `reports/gallery/index.html` opens from disk on M5, plays every clip, and prints the absolute path of every deliverable; every listed path exists.
- [ ] AC-06: no draft text claims savings, free or unlimited use, resale, a price rise, "fork", or names the reference video's author, app or prompts inside a script; `reports/credits.md` states the Higgsfield credits spent.

## Approach

Everything is written under `.specweave/increments/1573-no-lock-in-video-series/reports/`. Third-party material (captions, video metadata) stays in `~/.specwithcode/m4/scratch/2026-11-30-lock-in-video/` and is not committed.

1. Facts first. Captions through yt-dlp, the Anthropic pages through a fetch, the SpecWeave and SpecWithCode claims through a read of both repositories on their main branches (`git show origin/main:<path>`; the shared app checkout sits on another branch and is not switched).
2. The explainer leads with the like-for-like table: a Claude app against a SpecWithCode installed page on the five rows the video uses (usage draw, tie to a hosted artifact, offline, file size, provider switch). The `spec.md` plus `ledger.jsonl` record is the second half. "Still tied" is a full section, not a footnote.
3. Framing: keep Claude Code, keep the work portable. Value-first opening (plans you already pay for, one coordinator, Claude Code). No loser, no escape story, no price or savings line.
4. Blender: one script, `reports/blender/no_lock_in_scenes.py`, built on the 1562 insert's helpers and the official SVG marks, rendered locally on M5: Cycles on Metal for `record`, EEVEE for `owned` and `shelf`, because M5 was under load. Drafts cost 0 Higgsfield credits; a quote for finals goes in `credits.md`.
5. Animatics: `reports/production/animatic.py`, adapted from 1561, reads the storyboard tables in `series-plan.md` and uses the new scene frames as stand-ins.
6. `reports/check.py` is the test for every task: it checks files, required sections, banned wording, external requests in the HTML and the gallery's path list.

Rejected: spending the remaining ~356 Higgsfield credits on drafts (the owner has not seen the scripts yet); reusing the reference video's app idea, prompts or hooded-mascot look (rights); new mascot animation (the cast still waits for brand approval, so the new scenes use props and marks).

Risks: a claim about offline pages or provider switching that the code does not support. Each such claim is opened at its cited line before it is written.

## Decisions

### Asked
- none

### Defaulted (change any before recording)
- D-01 Series framing → "Keep Claude Code. Keep the work portable." The reference video's "trap" and "rug pull" framing is not used (positioning and no-loser rules).
- D-02 New 3D footage uses props wearing official marks, not the Clawd, Jolly and Gigi cast → the cast still needs brand approval (1554), props do not add to that risk.
- D-03 Drafts render locally on M5 → 0 Higgsfield credits now; finals on Higgsfield need the owner's go-ahead with the quote.
- D-04 Wording is "open source (MIT)" → brand rules of November 6, 2026; the playbook's "source available" line is older.
- D-05 The reference video is cited by title and author in the summary and the explainer's sources, never named in a script or on screen.

### Open
- Which items the owner records first, and whether finals render on Higgsfield.

## Tasks

### T-01 Transcript summary
- AC: AC-01 | Files: .specweave/increments/1573-no-lock-in-video-series/reports/transcript-summary.md, .specweave/increments/1573-no-lock-in-video-series/reports/check.py | Test: python3 -I .specweave/increments/1573-no-lock-in-video-series/reports/check.py summary

### T-02 One-page explainer, Markdown and HTML
- AC: AC-02 | Files: .specweave/increments/1573-no-lock-in-video-series/reports/no-lock-in.md, .specweave/increments/1573-no-lock-in-video-series/reports/no-lock-in.html, .specweave/increments/1573-no-lock-in-video-series/reports/evidence.md | Test: python3 -I .specweave/increments/1573-no-lock-in-video-series/reports/check.py explainer

### T-03 Series plan with scripts
- AC: AC-03, AC-06 | Files: .specweave/increments/1573-no-lock-in-video-series/reports/series-plan.md | Test: python3 -I .specweave/increments/1573-no-lock-in-video-series/reports/check.py plan

### T-04 Blender scenes, animatics, carousel and demo page
- AC: AC-04 | Files: .specweave/increments/1573-no-lock-in-video-series/reports/blender/, .specweave/increments/1573-no-lock-in-video-series/reports/production/, .specweave/increments/1573-no-lock-in-video-series/reports/renders/, .specweave/increments/1573-no-lock-in-video-series/reports/demo/ | Test: python3 -I .specweave/increments/1573-no-lock-in-video-series/reports/check.py drafts

### T-05 Gallery and credits
- AC: AC-05, AC-06 | Files: .specweave/increments/1573-no-lock-in-video-series/reports/gallery/, .specweave/increments/1573-no-lock-in-video-series/reports/credits.md | Test: python3 -I .specweave/increments/1573-no-lock-in-video-series/reports/check.py gallery
