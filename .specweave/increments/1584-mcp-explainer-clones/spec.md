# Viral MCP explainer reels: clone 15 winning references in Russian and English

## Problem

On November 30, 2026 (6:40 PM EST) the owner sent 15 viral Instagram and YouTube references and asked for clones of their patterns: simple explanations with MCP as the core theme, his own voice and photo where needed, high-end generative graphics, the Claude mascot in motion, After Effects-grade polish, and only soft, indirect mentions of SpecWithCode. Russian versions come first. At 6:41 PM he named the benchmark: his Russian reel [DfXhJlPAEB4](https://www.instagram.com/p/DfXhJlPAEB4/) on @antonaipower, and asked to grow past 1,000 likes and to keep replying to its comments.

Evidence read on November 30, 2026 (owner's Chrome, Insights):
- Benchmark DfXhJlPAEB4 (posted November 5, not boosted): 52,726 views, 43,070 viewers, 982 likes, 570 comments, 2,478 saves, 590 shares, 275 follows; 99.4% of views from non-followers. Hook: «Лимит у Claude кончился посреди задачи — Codex подхватил и доделал», with a «Хочу» comment keyword.
- Already analysed in 1561 (counts from November 28): De3nTlTKnp7, DgNbnhZDXQ4, DgJpwRTqgRD, DgIKhsBiKbj, DfnY4hMvnl5, DgLjYhsnGMT, DgK9iaQCBC-, De-LrmAixqM. Planned as storyboards (1561 V3 "MCP in 50 seconds" exists only as a silent animatic); none was rendered as a clone.
- Never analysed: DfAPAQbOamS, Df2f7soAgqH, DgGt1YwpR1g, DeByX_cNa1N, Dfmwo1YKlTU, Dfb49NIyMqx and YouTube Short 58Y6bmFavuc.
- The 1581 batch (b1a, b1b, b3, b4, b6, b8) covers plan limits, the coordinator, two machines and Blender; none is an MCP explainer and none clones these references.

## Scope

In:
- breakdowns of all 15 references (7 new, 8 refreshed) plus the benchmark;
- RU and EN scripts that clone the winning patterns with MCP as the theme;
- an adversarial review by another model family;
- rendered 9:16 reels through the 1581 factory, RU first, with post drafts for six platforms plus Telegram (RU);
- a gallery page (html_render, data-URI videos, under 25 MiB per page) and local paths;
- public replies to the benchmark's comments by the owner's rules, logged;
- a growth plan past 1,000 likes.

Out: posting or scheduling anything; DMs; changes to the app; rebuilding the 1581 factory.

## Acceptance Criteria

- [ ] AC-01: `reports/references/` has a breakdown for each of the 7 new references and the benchmark (link, author, format, length, likes, views or "not readable", comments, read date, hook in the first 3 s, shot-by-shot pacing, graphics style, captions, audio, why it works), and `reports/references/index.md` lists all 15 plus the benchmark with refreshed counts, marking which were already analysed in 1561 and confirming none was cloned.
- [ ] AC-02: `reports/scripts/` holds RU and EN scripts, each naming the reference pattern it clones, explaining MCP in plain words, with SpecWithCode named at most once and only where it answers the viewer's question; every claim is checkable.
- [ ] AC-03: `reports/review/` holds a review by a non-Claude model family that scores every script, and every finding is resolved as cut, reworked or kept with a reason before any paid render.
- [ ] AC-04: at least 4 reels are rendered as 1080x1920 masters in both RU and EN, with burned captions in the reel's language, a scored music bed, the disclaimer, a contact sheet with no plain black stretch, and an "AI voice" or "AI face" label in the gallery entry wherever the owner's clone or avatar is used.
- [ ] AC-05: `reports/posts/<id>/` has drafts for Instagram, TikTok, YouTube Shorts, Telegram (RU), X and LinkedIn per reel; nothing is scheduled.
- [ ] AC-06: the gallery is published with html_render (each page under 25 MiB, videos inlined) and `reports/gallery/index.html` plays every reel from disk; `reports/credits.md` records the Higgsfield balance before and after each paid step.
- [ ] AC-07: `reports/comments/replies.md` logs every reply posted on DfXhJlPAEB4 (comment, reply, time, link) and every comment left for the owner, and `reports/growth-plan.md` covers posting cadence, the next three reels, the pinned comment and cross-posting.

## Approach

1. Research: one worker downloads and breaks down the 7 new references and the benchmark (yt-dlp, ffmpeg contact sheets at 2 fps, Whisper transcript), refreshes the 8 old counts, and reuses 1561's breakdowns.
2. Scripts: patterns ranked by the benchmark's numbers (saves and comments drive reach on @antonaipower), RU written natively, EN adapted.
3. Review on another family (Gemini 4 Neon first, then GPT-6.2 Sol), per the adversarial reviewer decision.
4. Production through the 1581 factory (`1581-video-factory/reports/factory/`): Blender mascot shots on a Higgsfield GPU, generative B-roll for mark-free scenes, real app captures for UI, HTML/GSAP overlays for motion graphics, the owner's ElevenLabs voice clone "Anton Abyzov best voice" for narration where no recording exists, labelled as AI voice.
5. Posts, gallery, report.

Rejected: a new pipeline; generated UI; generated provider marks; DMs.

Risks: Instagram sign-in walls (use the owner's Chrome, read only); credits shared with other threads (read the balance per step); the official characters lack brand approval (round-1 cast per 1581 D-01).

## Decisions

### Asked
- none (the coordinator relayed the owner's request, budget and voice and face permission)

### Defaulted (change any before posting)
- D-01 Cast → the 1581 round-1 cast named Claude, Musey and Gigi, never Clawd or Jolly.
- D-02 Narration → the owner's ElevenLabs clone, labelled "AI voice" in the gallery and disclosed per platform; his own recording replaces it if he records one.
- D-03 Comment replies → public replies only, to explicit requests and simple factual questions; criticism, disputes and technical questions are left for the owner with links; pointer wording «ссылка в шапке профиля» because no DM is sent.
- D-04 Budget → this month's Higgsfield credits as approved; spend by quality, ledger in `reports/credits.md`.

### Open
- none

## Tasks

### T-01 Reference breakdowns and benchmark
- AC: AC-01 | Files: .specweave/increments/1584-mcp-explainer-clones/reports/references/ | Test: test $(ls .specweave/increments/1584-mcp-explainer-clones/reports/references/*.md | wc -l) -ge 9

### T-02 Scripts in Russian and English
- AC: AC-02 | Files: .specweave/increments/1584-mcp-explainer-clones/reports/scripts/ | Test: test -s .specweave/increments/1584-mcp-explainer-clones/reports/scripts/index.md

### T-03 Adversarial review
- AC: AC-03 | Files: .specweave/increments/1584-mcp-explainer-clones/reports/review/ | Test: test -s .specweave/increments/1584-mcp-explainer-clones/reports/review/resolutions.md

### T-04 Render the reels
- AC: AC-04 | Files: .specweave/increments/1584-mcp-explainer-clones/reports/out/, .specweave/increments/1584-mcp-explainer-clones/reports/credits.md | Test: test $(ls .specweave/increments/1584-mcp-explainer-clones/reports/out/*/*_9x16.mp4 | wc -l) -ge 8

### T-05 Posts, gallery and report
- AC: AC-05, AC-06 | Files: .specweave/increments/1584-mcp-explainer-clones/reports/posts/, .specweave/increments/1584-mcp-explainer-clones/reports/gallery/, .specweave/increments/1584-mcp-explainer-clones/reports/report.md | Test: test -s .specweave/increments/1584-mcp-explainer-clones/reports/gallery/index.html

### T-06 Comment replies and growth plan
- AC: AC-07 | Files: .specweave/increments/1584-mcp-explainer-clones/reports/comments/, .specweave/increments/1584-mcp-explainer-clones/reports/growth-plan.md | Test: test -s .specweave/increments/1584-mcp-explainer-clones/reports/comments/replies.md -a -s .specweave/increments/1584-mcp-explainer-clones/reports/growth-plan.md
