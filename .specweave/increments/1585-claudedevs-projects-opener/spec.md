# 1585 No lock-in series opens on the @ClaudeDevs Projects announcement in 3D, then shows what SpecWithCode adds

## Problem

On November 30, 2026 the owner asked that the no lock-in videos (1573) open on two @ClaudeDevs posts of September 17, 2026 announcing Projects in Claude Code (2.9 million views on the first), shown in 3D, and then explain what SpecWithCode adds: several models and providers, not one project, out of the box, open-format artifacts, installable apps on Mac, Windows and Linux. The announcement brings an audience we can't reach on our own. The risk is the same as in 1573: a claim the current app cannot back, or a tone that reads as attacking Anthropic.

Anthropic's own docs (code.claude.com/docs/en/claude-projects) already show that Projects span several repositories and can run threads locally through Remote Control, so "not tied to one project" is not a fair contrast and must not be used as one.

## Scope

In: the posts quoted and credited; Anthropic's Projects docs summarised; every SpecWithCode claim checked on `origin/main`; a new opener for each 1573 item in English and Russian; three Blender scenes; an opener animatic per video; an adversarial review by another model family; a gallery with media inlined; coordination with the 1581 video factory and the viral MCP reels thread.

Out: recording, narration, posting or scheduling, Higgsfield spend, app changes, reproducing the X interface or the posts' video.

## Acceptance Criteria

- [ ] AC-01: `reports/sources.md` quotes both posts word for word with URL, date and @ClaudeDevs credit, and lists each Anthropic Projects fact the scripts use with its quoted sentence and URL.
- [ ] AC-02: `reports/claims.md` lists every SpecWithCode claim the scripts make, each with a path:line on `origin/main` of the app repository; claims that could not be proven are listed as dropped with the reason, and no script uses them.
- [ ] AC-03: `reports/openers.md` gives a timed opener (about 0 to 10 seconds) for L1, S1 to S5, C1 slide 1 and X1 post 1, each in English and Russian, quoting the posts exactly, crediting @ClaudeDevs on screen, saying what needs the owner's face or voice, and pivoting to verified SpecWithCode claims without a loser framing of Anthropic.
- [ ] AC-04: three Blender scenes (`announce`, `pivot`, `formats`) exist as a script, a `.blend` and a rendered clip; every opener has a timed animatic MP4; the post cards copy no X interface.
- [ ] AC-05: a reviewer from a model family other than Claude reviews the hooks and claims; findings and what changed are in `reports/review-<reviewer>.md`, ending with a verdict line.
- [ ] AC-06: `reports/gallery/publish.html` shows every clip and slide with media inlined and opens in SpecWithCode's html_render; `reports/credits.md` states 0 Higgsfield credits spent.

## Approach

1. Sources: the posts read through the signed-in Chrome extension; the two linked pages through a fetch (claude.com/form/projects, code.claude.com/docs/en/claude-projects).
2. Claims: one read-only pass over the app's `origin/main`; anything without a file or doc line is dropped.
3. Framing: "Anthropic just made the coordinator pattern official. Here is the same pattern on your own machines, with the plans you already have, in files you keep." No "they lock you in", no first-to-market claim.
4. 3D: `reports/blender/opener_scenes.py` reuses the 1573 desk world and official marks (Claude, OpenAI, OpenCode, Grok from `ProviderLogoMarks.tsx`; Cursor left out, it has no recorded live run). OS names are text, no OS logos. Local EEVEE at 720x1280, 0 credits.
5. Animatics: `reports/production/build_openers.py`, the same card style as 1573, with the new scene clips in the panel.
6. Russian versions and the render pipeline are shared with the 1581 video factory; 1585 hands it scripts and scenes, not a second pipeline.

## Decisions

### Asked
- none

### Defaulted (change any before recording)
- D-01 "Not tied to one project" is dropped as a contrast, because Anthropic's docs show Projects span repositories → the honest contrasts are providers, machines, git hosts and file formats.
- D-02 The post appears as a plain 3D card with the exact words, the handle and the date, not a screenshot of X → no X interface, no other users' replies or counts.
- D-03 The reviewer is GPT-6.2 Sol through Codex, the project's second-choice adversarial reviewer, unless Gemini 4 Neon is available.

### Open
- Which opener the owner records first; where the 1573 explainer is published (carried over from 1573).

## Tasks

### T-01 Sources and claims
- AC: AC-01, AC-02 | Files: .specweave/increments/1585-claudedevs-projects-opener/reports/sources.md, .specweave/increments/1585-claudedevs-projects-opener/reports/claims.md, .specweave/increments/1585-claudedevs-projects-opener/reports/check.py | Test: python3 -I .specweave/increments/1585-claudedevs-projects-opener/reports/check.py claims

### T-02 Openers in English and Russian
- AC: AC-03 | Files: .specweave/increments/1585-claudedevs-projects-opener/reports/openers.md | Test: python3 -I .specweave/increments/1585-claudedevs-projects-opener/reports/check.py openers

### T-03 Blender scenes and opener animatics
- AC: AC-04 | Files: .specweave/increments/1585-claudedevs-projects-opener/reports/blender/, .specweave/increments/1585-claudedevs-projects-opener/reports/production/, .specweave/increments/1585-claudedevs-projects-opener/reports/renders/ | Test: python3 -I .specweave/increments/1585-claudedevs-projects-opener/reports/check.py drafts

### T-04 Adversarial review by another model family
- AC: AC-05 | Files: .specweave/increments/1585-claudedevs-projects-opener/reports/review-gpt.md | Test: python3 -I .specweave/increments/1585-claudedevs-projects-opener/reports/check.py review

### T-05 Gallery and credits
- AC: AC-06 | Files: .specweave/increments/1585-claudedevs-projects-opener/reports/gallery/, .specweave/increments/1585-claudedevs-projects-opener/reports/credits.md | Test: python3 -I .specweave/increments/1585-claudedevs-projects-opener/reports/check.py gallery
