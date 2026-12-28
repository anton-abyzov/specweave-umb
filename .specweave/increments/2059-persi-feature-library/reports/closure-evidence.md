# 2059 · Candidate, merge, deploy and AC-07

December 28, 2026. This follows [the reconciliation](reconciliation.md), which recorded a failed verify at an older revision.

## Candidate

| Part | Revision | Proof |
| --- | --- | --- |
| App docs source | `96341de146c5300d2c8adebfe111ddac6dd3e4a8` | [Checks run 52398682790](https://github.com/anton-abyzov/persi/actions/runs/52398682790), 46 passing checks |
| Site PR #89 head | `853d4508e64371b9abd7d35af46cf10034f87892` | [CI run 52398733594](https://github.com/anton-abyzov/persi-site/actions/runs/52398733594) |
| Site `main` after merge | `b4826650cdac5371ea497a1c0872925f93f672ca` | [CI run 52404416438](https://github.com/anton-abyzov/persi-site/actions/runs/52404416438); same tree as the PR head |

The site's `src/content/docs/docs.json` records `sourceCommit` `96341de146c5300d2c8adebfe111ddac6dd3e4a8`. Eleven guides and the feature catalogue differ from the earlier live import of `7afa1796cf`: add-a-machine, command-line, computer-use, install, outside-agents, phone, provision-a-machine, remote-access, shared-desktop, sharing and welcome-wizard.

`specweave verify 2059` passed all nine commands on the candidate at 22:46 UTC, with CI proof for the site, SpecWeave and the app.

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

- Alt text: the page has 12 images. The 8 guide pictures each have alt text. The other 4 are the header and footer wordmarks, decorative, with an empty `alt`.
- Links: every internal link on the page answered 200. Site CI also ran `check-links.mjs` on the built site.
- "Not public until Anton accepts it": the library went public on December 26 with site #78. That part of the criterion describes the earlier private preview in site #77 and is history, not something the live page can show.

## Limits

The original inventory, capture rig, film drafts and review files of AC-01 to AC-06 and AC-08 were never committed and are not on linux-mini. Their state is the ledger's record from December 26. Nothing here re-runs them.
