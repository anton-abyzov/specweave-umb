# Twitch VOD archive, privacy review, and personal brand video strategy

## Problem

Anton's Twitch channel (`aabyzov`, `https://dashboard.twitch.tv/u/aabyzov/content/video-producer`) has 18 videos: 15 Grand Theft Auto VI Past Broadcasts (Nov 28 – Dec 3, 2026; ~47h total) that will permanently expire in 3–7 days (7-day retention for standard non-Affiliate accounts) and 3 eFootball PES 2021 Highlights from Aug 21, 2021 (2h 38m / 100h Highlight/Upload storage). Starting Nov 30, Twitch automatically toggled off `Always Publish VODs` under `Copyrighted Audio Warnings` after repeated copyrighted music detections, leaving the 11 newest VODs `Unpublished` (and 9 of the 15 GTA VI VODs flagged with muted audio). None of the 18 videos are backed up locally on M5, reviewed for private/copyright risks, transcribed, or turned into a coherent personal-brand video strategy and script series aligned with existing marketing rules and increment 1592.

## Scope

In:
- Complete inventory of all 18 Twitch videos (`aabyzov`) plus verified Twitch VOD retention, Unpublished/Muted, Highlights/Uploads storage, and external-backup rules from current Twitch Help and live dashboard settings (read-only).
- Full best-quality local download of all 18 videos on M5 (`/Users/anton/Movies/Twitch/aabyzov/`) soonest-to-expire first, with verified file sizes, durations, and video/audio integrity.
- Local speech-to-text transcription (`mlx_whisper` on M5) and automated privacy + copyright/muting inspection across all 18 videos, keeping raw footage, transcripts, and private findings strictly on M5.
- One concise `ask_user` decision card (only after privacy/copyright checks) for Twitch channel actions (which VODs to publish, auto-publish toggle, Highlights/YouTube export). No Twitch settings changed before approval.
- Cross-stream moment analysis + paired editorial review and script co-writing with Claude Opus 5.5 (`claudeAgent` / `claude-opus-5-5`).
- Complete deliverable report (`.specweave/increments/1612-twitch-vods-brand-strategy/reports/`) covering Twitch rules & recommendations, archive inventory, privacy/copyright audit, personal-brand strategy, named video series, non-conflicting content calendar (post-Wave 3 & aligned with increment 1592), and full production-ready scripts with exact source timestamps.

Out:
- Changing any Twitch channel setting, publishing/unpublishing/highlighting/deleting any VOD before explicit user approval.
- Publishing any social post, spending ad/generation credits, contacting brands, or creating voice clones/AI avatars.
- Sending raw footage, full transcripts, private findings, or Twitch session cookies/tokens to external services or logs.

## Acceptance Criteria

- [x] AC-01: Full metadata inventory of all 18 Twitch videos on `aabyzov` (IDs, titles, dates, durations, expiry, publish/mute status) and verified explanation of Twitch Unpublished/Muted/7-day expiry/100h Highlight rules + Copyright Claims status are documented in the increment report.
- [x] AC-02: All 18 Twitch videos are downloaded in best available quality soonest-to-expire first to `/Users/anton/Movies/Twitch/aabyzov/` with verified file sizes, durations, and valid media streams recorded in `manifest.json` and the report.
- [x] AC-03: All 18 videos are locally transcribed on M5 (`mlx_whisper`) and scanned for privacy risks (credentials, messages, emails, addresses, third parties) and copyright/muted segments without printing or persisting Twitch tokens/cookies; raw videos and transcripts remain local on M5.
- [x] AC-04: Exactly one `ask_user` card is presented after privacy and copyright findings are ready, covering publish selection, auto-publish setting, and Highlight/backup choice with storage/rights tradeoffs and a recommendation; zero Twitch mutations occur before approval.
- [x] AC-05: Claude Opus 5.5 (`claudeAgent` / `claude-opus-5-5`) reviews the curated stream moments and co-develops the personal-brand strategy, named series, non-colliding content calendar (respecting Wave 3 Nov 30–Dec 13 and increment 1592), and full viral scripts with exact source timestamps and all brand/marketing rules enforced; merged output is saved as a SpecWithCode report.

## Approach

1. Keep raw video archive and local transcripts strictly on M5 at `/Users/anton/Movies/Twitch/aabyzov/` (`videos/`, `transcripts/`, `analysis/`, `manifest.json`) using M5's 1.4 TiB free internal SSD (and document `/Volumes/KINGSTON/MediaLibrary` as an optional long-term external mirror matching `VIDEO-INDEX.md`).
2. Extract full metadata and muted-segment ranges from Twitch Creator Dashboard (read-only) in the already-signed-in Chrome profile (`tabId: 1786637900`), never printing or storing auth tokens/cookies.
3. Download all 18 videos soonest-to-expire first (3-day expiring VODs first, then 4d, 5d, 6d, 7d, then 2021 Highlights) via authenticated stream/download URLs + `yt-dlp` / `ffmpeg-static`, verifying every file's duration and stream health.
4. Transcribe locally on M5 Apple Silicon GPU using cached `mlx-community/whisper-large-v3-turbo` (`mlx_whisper`), extract frame samples at key/screen-switch moments for visual privacy checks (desktop/browser/chat/phone leaks), and run keyword/regex privacy scans across all transcripts.
5. Present one consolidated `ask_user` card with concrete privacy/copyright findings and recommendations before touching any Twitch setting.
6. Mine all 18 transcripts for high-retention moments, then delegate via `delegate_task` to Claude Opus 5.5 (`claudeAgent`, `claude-opus-5-5`) with sanitized moment excerpts (no raw private details) to challenge picks and co-write viral brand-marketing scripts promoting Anton's personal brand. Merge both perspectives into `.specweave/increments/1612-twitch-vods-brand-strategy/reports/twitch-vods-personal-brand-strategy.md` and register via `studio_report_save`.

## Decisions

### Asked
- D-03 (approved & executed Dec 3, 2026):
  - Published the 7 safe unpublished Twitch VODs (`2945731124`, `2945967124`, `2946279052`, `2946280022`, `2946310861`, `2946856119`, `2947772764`); held the 4 risky VODs (`2945920834`, `2947162632`, `2947342480`, `2948088183`) and the new Dec 3 unaudited VOD (`2948097825`) as `Unpublished`.
  - Re-enabled `Always Publish VODs` on Twitch Stream Settings (`checked: true`, verified persisted across reload).
  - Rendered vertical 9:16 review drafts of Clips **S1** (`S1_gta6-deleted-my-night_review-v1.mp4`) and **S5** (`S5_belarus-0-5-to-gta6_review-v1.mp4`) locally on M5, plus built the **Option B ("I Already Live Here")** Sunny Isles ↔ Vice Beach 119 BPM match-cut production kit (`vice-beach-base-119bpm-16.13s.mp4`, storyboard, shoot card, and one-command local assembler).
### Defaulted (change any before sw-do)
- D-01: Local archive path → `/Users/anton/Movies/Twitch/aabyzov/` on M5 internal SSD (1.4 TiB free, local-only, fast NVMe for Whisper; KINGSTON `MediaLibrary` noted as optional cold mirror).
- D-02: Local STT model → cached `mlx-community/whisper-large-v3-turbo` via `/Users/anton/.local/bin/mlx_whisper` (supports English + Russian, runs locally on M5 GPU).
### Open
- none

## Tasks

### T-01 Inventory all 18 Twitch VODs, verify Twitch retention/copyright rules, and inspect Copyright Claims
- AC: AC-01 | Files: [.specweave/increments/1612-twitch-vods-brand-strategy/spec.md] | Test: `python3 -c "import json; d=json.load(open('/Users/anton/Movies/Twitch/aabyzov/inventory.json')); assert len(d['videos'])==18"`

### T-02 Download all 18 Twitch videos soonest-to-expire first on M5 and verify sizes and durations
- AC: AC-02 | Files: [.specweave/increments/1612-twitch-vods-brand-strategy/spec.md] | Test: `python3 -c "import json,os; d=json.load(open('/Users/anton/Movies/Twitch/aabyzov/manifest.json')); assert len(d['videos'])==18 and all(v['verified'] and os.path.getsize(v['path'])>0 for v in d['videos'])"`

### T-03 Transcribe all 18 videos locally on M5 and run privacy and copyright/muting audit
- AC: AC-03 | Files: [.specweave/increments/1612-twitch-vods-brand-strategy/spec.md] | Test: `python3 -c "import json; d=json.load(open('/Users/anton/Movies/Twitch/aabyzov/analysis/privacy-copyright-audit.json')); assert len(d['videos'])==18"`

### T-04 Present single ask_user decision card for Twitch publishing, auto-publish, and Highlights/backup
- AC: AC-04 | Files: [.specweave/increments/1612-twitch-vods-brand-strategy/spec.md] | Test: `grep -q "D-03" .specweave/increments/1612-twitch-vods-brand-strategy/spec.md`

### T-05 Pair with Claude Opus 5.5 to build personal brand strategy, named series, calendar, and viral scripts report
- AC: AC-05 | Files: [.specweave/increments/1612-twitch-vods-brand-strategy/reports/2026-12-03-twitch-vod-audit-brand-strategy-1fd1b9-b83764.md] | Test: `test -s .specweave/increments/1612-twitch-vods-brand-strategy/reports/2026-12-03-twitch-vod-audit-brand-strategy-1fd1b9-b83764.md`

