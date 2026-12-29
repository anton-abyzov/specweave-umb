# 2059 · Candidate, merge, deploy and AC-07

December 28, 2026. This follows [the reconciliation](reconciliation.md), which recorded a failed verify at an older revision.

## Candidate

| Part | Revision | Proof |
| --- | --- | --- |
| App docs source | `96341de146c5300d2c8adebfe111ddac6dd3e4a8` | [Checks run 52398682790](https://github.com/anton-abyzov/persi/actions/runs/52398682790), 46 passing checks |
| Site PR #89 head | `853d4508e64371b9abd7d35af46cf10034f87892` | [CI run 52398733594](https://github.com/anton-abyzov/persi-site/actions/runs/52398733594) |
| Site `main` after merge | `b4826650cdac5371ea497a1c0872925f93f672ca` | [CI run 52404416438](https://github.com/anton-abyzov/persi-site/actions/runs/52404416438); same tree as the PR head |

The site's `src/content/docs/docs.json` records `sourceCommit` `96341de146c5300d2c8adebfe111ddac6dd3e4a8`. Eleven guides and the feature catalogue differ from the earlier live import of `7afa1796cf`: add-a-machine, command-line, computer-use, install, outside-agents, phone, provision-a-machine, remote-access, shared-desktop, sharing and welcome-wizard.

`specweave verify 2059` passed all nine commands twice: at 22:46 UTC on the candidate (site `853d4508e6`), and again at 23:09 UTC after the merge on site `main` `b4826650cd`, with CI proof for the site, SpecWeave and the app. The committed [verify.json](verify.json) is the second run. Its 8/8 count comes from the checkboxes in the spec; see Limits.

## Independent review

Gemini 4 Neon on Antigravity reviewed site `853d4508e6` and the changed guides at app `96341de146`. Verdict: **ship**. Three findings, none blocking, each checked against the code and left open as documentation follow-ups in the app repository:

1. Medium. `docs/user/computer-use.md` says in line 140 that Persi Jarvis "is off until you turn it on" and in line 146 that the new Persi Jarvis "is on by default". Both are in the app at `96341de146`.
2. Low. `docs/library.json` line 3377 names the iPhone welcome screen "Control Persi from your phone". The app's `SetupGuideView.swift` shows "All your computers, on your phone".
3. Low. `docs/user/welcome-wizard.md` says "Android works the same way" without its own steps.

The review also noted that site CI has no screenshot step, so AC-07 needed captures of its own.

## Merge and deploy

- PR #89 merged by squash as `b4826650cdac5371ea497a1c0872925f93f672ca` at 23:01 UTC, matched to head `853d4508e6`. Approval: Anton, relayed by the coordinator, "I approve merging all the PRs. Go ahead and complete".
- Deployed to production from m4 with `vercel deploy --prod`: deployment `dpl_AwAwqungxQN2X5aAZMVVaUVvX2Lc`, Ready at 23:05 UTC. linux-mini and m3 have no Vercel CLI and M5 was unreachable.
- IndexNow answered 200 for 246 URLs.
- The live site does not serve `docs.json`, so `sourceCommit` cannot be read from persi.dev. Checked instead: `https://persi.dev/docs/shared-desktop/` carries three sentences that exist only in the new import (the reminder text from app #2146 and #2155), and the deployed commit's `docs.json` holds `sourceCommit` `96341de146c5300d2c8adebfe111ddac6dd3e4a8`.

## AC-07

Captured from the live page `https://persi.dev/docs/shared-desktop/` after the deploy, headless Chrome 157 on linux-mini, 2200 px tall.

| File | Size | SHA-256 |
| --- | --- | --- |
| [ac-07/shared-desktop-1440-light.png](ac-07/shared-desktop-1440-light.png) | 1440 x 2200 | `fa70801d2dce612d7aae9e77df2e53d4f6a41af8e3ef2169a840c9c6584fcf5f` |
| [ac-07/shared-desktop-1440-dark.png](ac-07/shared-desktop-1440-dark.png) | 1440 x 2200 | `dc397a63e7a61f6e81a5b1313cb6ad57b491545a6408826fde36dd40555f68f3` |
| [ac-07/shared-desktop-390-light.png](ac-07/shared-desktop-390-light.png) | 390 x 2200 | `c663128d659798efe52f6137206bf17231c48ab2f45b09388d3e456d911f9180` |
| [ac-07/shared-desktop-390-dark.png](ac-07/shared-desktop-390-dark.png) | 390 x 2200 | `9b5c8f455cbe4a00977a9db17e589274da5d2a4129e7ec05ae084876f2f83cdb` |

The four files above show the top 2200 px. Four more show the whole page down to the footer: `ac-07/shared-desktop-1440-light-full.png`, `ac-07/shared-desktop-1440-dark-full.png` (1440 x 9000), `ac-07/shared-desktop-390-light-full.png` and `ac-07/shared-desktop-390-dark-full.png` (390 x 15000).

- Alt text: the page has 12 images. The 8 guide pictures each have alt text. The other 4 are the header and footer wordmarks, decorative, with an empty `alt`.
- Links: every internal link on the page answered 200. Site CI also ran `check-links.mjs` on the built site.
- "Not public until Anton accepts it": the library went public on December 26 with site #78. That part of the criterion describes the earlier private preview in site #77 and is history, not something the live page can show.

## Limits

The December 26 inventory, capture rig, film drafts and six review files are missing from the tracked reports and the linux-mini copies checked. The ledger records the original runs. Whether the files still exist on M5 is unknown.

## Closure review, December 28

Gemini 4 Neon on Antigravity reviewed umbrella `b6144ac546b31aafa1084eb672a65517910c9368`. Verdict: **do not close**. It confirmed the merge commit, the equal trees, the three CI runs, the deployment id on the live page, the new text, the alt-text count and the links.

| Finding | State |
| --- | --- |
| High. The files behind AC-01, AC-02, AC-03 (13 exceptions), AC-04, the capture rig of AC-05, AC-06 and AC-08 were absent. The ledger checks for AC-04 (`test -s`) and AC-06 (`ffprobe`) do not prove what those criteria ask. | **Open.** Recover and inspect the original evidence before another closure review. No waiver. |
| High. The six December 26 reviews are missing. Their last verdict covered app `625c350656ed` only. | **Partly settled.** Anton accepted Gemini 4 Neon for AC-08 on December 28, as recorded in the [ledger](../ledger.jsonl). The two December 28 reports are linked below. The earlier findings and their resolution still need verification. |
| Medium. The verify time and revision in this file did not match `verify.json`. | Fixed above. |
| Medium. The captures stopped at 2200 px. | Fixed: four full-page captures added. |
| Low. Stale `metadata.json` and pull request text. | Fixed in the same commit and in #584. |

## Recovered review reports

These are verbatim copies of the independent reports saved on linux-mini. The source and copy SHA-256 values matched for each file. Their findings describe the revisions reviewed, before [#584](https://github.com/anton-abyzov/specweave-umb/pull/584) merged as `772b63e9b88766e0f21e2af2c2a8302d3e06b418`. Local links inside the reports refer to the reviewer's checkout.

- [Site and guides](reviews/2026-12-28-review-2059-persi-feature-library-a911d7-b408a1.md) **ship** on `853d4508e64371b9abd7d35af46cf10034f87892`. Source `/srv/work/github/specweave-umb/.specweave/increments/2059-persi-feature-library/reports/2026-12-28-review-2059-persi-feature-library-a911d7-b408a1.md`. SHA-256 `e44e82fb4e28522b94d30d2c0cfc0589a332dff1bad22f1a0a368dab4cc2a014`.
- [Increment closure](reviews/2026-12-28-review-2059-persi-feature-library-5726b6-1cd5c7.md) **do not close** on `b6144ac546b31aafa1084eb672a65517910c9368`. Source `/srv/work/github/specweave-umb/.specweave/increments/2059-persi-feature-library/reports/2026-12-28-review-2059-persi-feature-library-5726b6-1cd5c7.md`. SHA-256 `5af92743d1b91622e685498401bd6f4858af44b71a8410ea8afc6d3d79279cbd`.

2059 stays active. The site shipped. The closure verdict remains **do not close**.
