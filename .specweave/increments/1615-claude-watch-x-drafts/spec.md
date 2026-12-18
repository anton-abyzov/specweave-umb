# Claude on Apple Watch: media analysis and X publication drafts for @aabyzov

## Problem

On December 3, 2026 Claude shipped an Apple Watch app (`https://x.com/claudeai/status/2128507514912407674`), and the owner pointed at a quote of it by @edwinarbus (`https://x.com/edwinarbus/status/2128557115824542162`). The owner wants @aabyzov on X to grow by commenting on Claude and AI coding news quickly and smartly, with graphics, and wants our own Watch app announced when it exists. Today there is no analysis of the launch media, no drafts, no style reference for our videos and no repeatable way to catch such news. The owner's own X posts get 3 to 89 views.

## Scope

In: a media analysis report (reusable by the "SpecWithCode Apple Watch app" worker on m1), a style breakdown of Claude's launch video, a first set of X drafts for @aabyzov with our own graphics, short reply drafts on current popular Claude and AI coding posts, a Watch announcement draft and storyboard, one short motion sample made with free tools, a proposed news-watch process, one review page and one decision card.

Out: posting, replying, reposting, liking or following anything; creating a routine; paid spend (Higgsfield, ElevenLabs, After Effects); real Watch screens (owned by the m1 worker); commits and branches.

## Acceptance Criteria

- [ ] AC-01: A report in `reports/` describes the @edwinarbus post (author, text, numbers), its image and whole video, and the quoted @claudeai post and video, with source links and saved frames.
- [ ] AC-02: The report breaks Claude's launch video down as a style reference: pacing, transitions, type, camera, device shots, light and sound.
- [ ] AC-03: A draft set for @aabyzov exists with exact text for each post, each under X's 280-character limit, most without SpecWithCode, each graphic our own work with credit where a screenshot is used.
- [ ] AC-04: Short reply drafts name the post they answer, with its link and numbers read on December 3, 2026.
- [ ] AC-05: A Watch announcement draft and storyboard exist, state nowhere that the app is available, and mark every stand-in screen as a placeholder that cannot be published.
- [ ] AC-06: One short motion sample is encoded with free tools and its frames are checked (no plain black stretch, no Claude footage, logo animation or music).
- [ ] AC-07: A proposed repeatable process for catching Claude news early is written; no routine is created.
- [ ] AC-08: One review page shows every draft with its image and exact text, and one decision card lets the owner approve posts one by one and names the time-sensitive ones. Nothing is posted.

## Approach

Read the two posts through X's public embed endpoints (`cdn.syndication.twimg.com`, `publish.twitter.com/oembed`), not the signed-in Chrome, because X asked for a human check earlier on December 3. Download the media to `~/.specwithcode/m5/scratch/2026-12-03-claude-watch-x/media/` for analysis only; it is never re-uploaded. Graphics are our own HTML cards rendered headless; quote posts carry the original so its author keeps credit. The motion sample is built with the installed motion skill that fits best (motion-graphics-promo with HyperFrames and GSAP). Risks: X numbers move fast; public search of X is thin, so the viral-post list may be short.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Media reuse → quote the original post; no re-upload or edit of someone else's image or video (reversible).
- D-02 Teasing our Watch app now → not decided here; the announcement is a draft held for the owner.
### Open
- none

## Tasks

### T-01 Analyse the post media and Claude's launch video
- AC: AC-01, AC-02 | Files: .specweave/increments/1615-claude-watch-x-drafts/reports/claude-watch-media-analysis.md | Test: test -s .specweave/increments/1615-claude-watch-x-drafts/reports/claude-watch-media-analysis.md

### T-02 Draft posts, replies and graphics
- AC: AC-03, AC-04 | Files: .specweave/increments/1615-claude-watch-x-drafts/reports/x-drafts.md | Test: python3 -I ~/.specwithcode/m5/scratch/2026-12-03-claude-watch-x/work/check_lengths.py

### T-03 Watch announcement draft, storyboard and motion sample
- AC: AC-05, AC-06 | Files: .specweave/increments/1615-claude-watch-x-drafts/reports/watch-announcement-storyboard.md | Test: ffprobe -v error -show_entries format=duration ~/.specwithcode/m5/scratch/2026-12-03-claude-watch-x/work/sample/out/sample.mp4

### T-04 News-watch process, review page and decision card
- AC: AC-07, AC-08 | Files: .specweave/increments/1615-claude-watch-x-drafts/reports/claude-news-watch-process.md, .specweave/increments/1615-claude-watch-x-drafts/reports/review.html | Test: test -s .specweave/increments/1615-claude-watch-x-drafts/reports/review.html
