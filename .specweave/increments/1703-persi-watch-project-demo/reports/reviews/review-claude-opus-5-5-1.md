<!-- specweave review: reviewer=claude-opus-5-5 model=claude-opus-5-5 family=claude author=openai depth=standard repo=. base=2b93c0cb3ebb52a855900596b701f8235f34d1d0 head=410cc2e5eb at=2026-12-07T19:11:43.417Z -->
# Review: 1703 Persi Apple Watch project demo
Verdict: ship · risk: low · 5 files · 1 finding (1 low)
Reviewer context: new session, Claude Opus 5.5 (claude-opus-5-5) reviewing GPT-6.2-Astra work at umbrella commit `410cc2e5eb`

## Checks run

- `reports/verify.md`: PASS, ACs 5/5, tasks 3/3.
- AC-01: every timed beat in `research.md` matches the de-duplicated captions in `reference.en-orig.vtt` (cellular at 0:59 to 1:04, Notion at 1:09 to 1:34, the Claude Code question at 1:35, 30-minute timer at 3:14, read-only reminders at 3:30, Apple Health at 3:41). `reference.info.json` confirms title, December 2, 2026 upload, 295 s duration, 40,226 views and 241 likes. The reports copy of the VTT is byte-identical to the scratch source. Unshown results (the Notion page, the calendar write) are marked as not observed.
- AC-02: `script.md` has a 55 s timed table with one wrist request, two named model contributions (Opus reads, Gemini checks against open tasks) and a visible result, with fallbacks when the models do not find the conflict.
- AC-03: `obs.md` maps four scenes to real sources (wrist camera, Persi window capture, lav, watch-speaker mic) and tracks 1 to 3 to the script's cuts.
- AC-04: headless Chromium run of `voice.html` (`~/.specwithcode/m4/scratch/2026-12-07-persi-watch-review/check.mjs`): silent preview animates (4 distinct path states in 0.5 s); after loading `test.wav` the control point stays near 104.2 during silence and rises to 146.8 on the tone; Graphic only hides the chrome; no console or page errors.
- AC-05: the Anthropic claims match the saved help article (Allow once / Always allow / Decline cards, only Allow once and Decline for location, calendar and reminders, Terminate for a lost watch, no calendar or reminder writes from the watch). The three cited Persi files exist at specwithcode `8b894105a`; `routeGuards.ts:82-96` implements the earlier_message, not_typed, not_named, note and read_content card reasons the table describes. Remaining hardware checks are listed as unverified.

## [low] .specweave/increments/1703-persi-watch-project-demo/reports/research.md:28 reading location, calendar and reminders can also be Always
The sentence says Anthropic offers "single-use decisions for location, calendar and reminders". The same help page also has a Settings > Connectors choice of Always, Ask or Never, where Always lets Claude read them without asking. A viewer told reads are always single-use would overstate the watch's guard. Fix: add "or a standing Always/Ask/Never read setting on the iPhone".

Nits: `voice.html` hides "Pause preview" for good once audio is loaded, so the silent loop cannot return without a reload.
