# 2059 · Candidate, merge, deploy and AC-07

December 28, 2026. This follows [the reconciliation](reconciliation.md), which recorded a failed verify at an older revision.

## Candidate

| Part | Revision | Proof |
| --- | --- | --- |
| App docs source | `96341de146c5300d2c8adebfe111ddac6dd3e4a8` | [Checks run 52398682790](https://github.com/anton-abyzov/persi/actions/runs/52398682790), 46 passing checks |
| Site PR #89 head | `853d4508e64371b9abd7d35af46cf10034f87892` | [CI run 52398733594](https://github.com/anton-abyzov/persi-site/actions/runs/52398733594) |
| Site `main` after merge | `b4826650cdac5371ea497a1c0872925f93f672ca` | [CI run 52404416438](https://github.com/anton-abyzov/persi-site/actions/runs/52404416438); same tree as the PR head |

The site's `src/content/docs/docs.json` records `sourceCommit` `96341de146c5300d2c8adebfe111ddac6dd3e4a8`. Eleven guides and the feature catalogue differ from the earlier live import of `7afa1796cf`: add-a-machine, command-line, computer-use, install, outside-agents, phone, provision-a-machine, remote-access, shared-desktop, sharing and welcome-wizard.

`specweave verify 2059` passed all nine commands at 22:46 UTC on the candidate (site `853d4508e6`) and at 23:09 UTC after the merge on site `main` `b4826650cd`. The [latest verification](verify.json) ran after evidence recovery on December 29, 2026 at 04:39 UTC against the same merged site and app source. Its 8/8 count comes from the checkboxes in the spec. See the content checks below.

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

The four files above show the top 2200 px. The [light](ac-07/shared-desktop-1440-light-full.png) and [dark](ac-07/shared-desktop-1440-dark-full.png) desktop captures (1440 × 9000) show all eight guide images and stop in the troubleshooting table. Only the [light](ac-07/shared-desktop-390-light-full.png) and [dark](ac-07/shared-desktop-390-dark-full.png) mobile captures (390 × 15000) reach the footer.

- Alt text: the page has 12 images. The 8 guide pictures each have alt text. The other 4 are the header and footer wordmarks, decorative, with an empty `alt`.
- Links: every internal link on the page answered 200. Site CI also ran `check-links.mjs` on the built site.
- "Not public until Anton accepts it": the library went public on December 26 with site #78. That part of the criterion describes the earlier private preview in site #77 and is history, not something the live page can show.

## Limits at the December 28 review

The December 26 originals were unavailable to the first closure reviewer. The ledger alone could not establish their contents. See [the subsequent recovery](#december-29-recovery) for the new checks.

## Closure review, December 28 (superseded after recovery)

Gemini 4 Neon on Antigravity reviewed umbrella `b6144ac546b31aafa1084eb672a65517910c9368`. Verdict: **do not close**. It confirmed the merge commit, the equal trees, the three CI runs, the deployment id on the live page, the new text, the alt-text count and the links.

| Finding | State |
| --- | --- |
| High. The files behind AC-01, AC-02, AC-03 (13 exceptions), AC-04, the capture rig of AC-05, AC-06 and AC-08 were absent. The ledger checks for AC-04 (`test -s`) and AC-06 (`ffprobe`) do not prove what those criteria ask. | **Open.** Recover and inspect the original evidence before another closure review. No waiver. |
| High. The six December 26 reviews are missing. Their last verdict covered app `625c350656ed` only. | **Partly settled.** Anton accepted Gemini 4 Neon for AC-08 on December 28, as recorded in the [ledger](../ledger.jsonl). The two December 28 reports are linked below. The earlier findings and their resolution still need verification. |
| Medium. The verify time and revision in this file did not match `verify.json`. | Fixed above. |
| Medium. The captures stopped at 2200 px. | Four longer captures added. The desktop captures stop before the footer. |
| Low. Stale `metadata.json` and pull request text. | Fixed in the same commit and in #584. |

## Recovered review reports

These are verbatim copies of the independent reports saved on linux-mini. The source and copy SHA-256 values matched for each file. Their findings describe the revisions reviewed, before [#584](https://github.com/anton-abyzov/specweave-umb/pull/584) merged as `772b63e9b88766e0f21e2af2c2a8302d3e06b418`. Local links inside the reports refer to the reviewer's checkout.

- [Site and guides](reviews/2026-12-28-review-2059-persi-feature-library-a911d7-b408a1.md) **ship** on `853d4508e64371b9abd7d35af46cf10034f87892`. Source `/srv/work/github/specweave-umb/.specweave/increments/2059-persi-feature-library/reports/2026-12-28-review-2059-persi-feature-library-a911d7-b408a1.md`. SHA-256 `e44e82fb4e28522b94d30d2c0cfc0589a332dff1bad22f1a0a368dab4cc2a014`.
- [Increment closure](reviews/2026-12-28-review-2059-persi-feature-library-5726b6-1cd5c7.md) **do not close** on `b6144ac546b31aafa1084eb672a65517910c9368`. Source `/srv/work/github/specweave-umb/.specweave/increments/2059-persi-feature-library/reports/2026-12-28-review-2059-persi-feature-library-5726b6-1cd5c7.md`. SHA-256 `5af92743d1b91622e685498401bd6f4858af44b71a8410ea8afc6d3d79279cbd`.

## December 29 recovery

The sender on M5 reported a verified transfer of 132 files, 49,160,530 bytes, with zero failures or skips. I counted the same files and bytes on linux-mini. The bundle includes 12 previously tracked reports, one audit and 119 December 26 files. The 12 reports match umbrella `78f491e48`, before the report updates in [#595](https://github.com/anton-abyzov/specweave-umb/pull/595).

The [119-file manifest](recovered-2059.sha256) was generated on linux-mini from the inbox, in bytewise relative-path order. Its SHA-256 is `ca522fde9b54834f97e7a2cec8d96fe0c240a46610491a08dc4fb3d61a42cf85`. All 119 files passed `sha256sum --strict -c recovered-2059.sha256` in the local reports folder. Only hashes and relative names are published. The originals, including both private drafts, remain outside Git.

The sender's source manifest digest was `96c618f0555d09d78fe84bb34b80cbb2af670254f58c7254fc9dfae6d7603d6d`. The source manifest itself was not included. The receiver's transfer-status lookup returned “The file could not be read or written on this machine.” The inbox files were readable. The sender's transfer result and the independent local comparison are distinct checks.

- All 59 individually listed, valid SHA-256 values in the M5 audit matched, including both inventories, both drafts and all six reviews.
- The audit gives only 63 hex digits for `inventory/check.py`. The received file is 4,734 bytes as listed. Its hash is `392a9c1df041fa5725a71762f50b8856341a2c2074bc36a80623a292336e2d10`. The audit omits the `5` after `71762f`. This appears to be a transcription error. I inspected the checker and ran its three checks.
- The remaining 59 intermediate JSON files were grouped under three directory digests without a serialization recipe. All 59 parsed and their combined size matched 2,625,072 bytes. Independent per-file comparison to the source for those files and the checker remains unavailable.

### Content checks

| Criterion | Evidence examined |
| --- | --- |
| AC-01 | The original feature check resolved file and line references for all 521 entries at app `9e64e7a8b8125501d710cec6905b686fe9983bf1`. It checked settings, routes, CLI and changelog coverage, with 72 exclusions. Documentation status totals were 118 correct, 265 outdated, 128 missing and 10 internal. |
| AC-02 | The original page check passed the exact 170 app, 14 public and 22 tutorial identifiers with no duplicates. All 206 had audience and verdict. |
| AC-03 | A second check rejected 48 candidate issues (`check.holds=false`). Of the other 608, 595 were applied in [app #2093](https://github.com/anton-abyzov/persi/pull/2093) and [SpecWeave #2411](https://github.com/anton-abyzov/specweave/pull/2411). The 13 exceptions match the reasons in `open-corrections.md`. Five Add a machine steps need a new recording. Join a Mac (5) and Personal and connections (2) were slated for retirement. One HTML renders picture was deferred to rollout. The original link check found pages for 400 features. Round 6 checked the index against all 57 original guides. At the deployed app source, the library checker resolved 415 guide links. |
| AC-04 | The recommendation chooses persi.dev/docs, a page-first tutorial and short clips for discovery. It compares GitHub and spec-weave.com, cites search and channel data, and retains the old search entry if the first 20 pages attract fewer than 50 clicks in 60 days. I reproduced median views of 87 for 52 readable Shorts and 5 for 13 regular uploads. The original recommendation gave a reversal condition only for the public home. This closure record adds a channel condition. Reconsider the mix if regular videos catch up or clips fail to send readers to the tutorials. The original file is unchanged. |
| AC-05 | The original rig passed its headless self-test using installed Playwright and Chrome. It captured a clean 2x image and rejected all six private-text fixtures. The sample has eight illustrated steps and limits. Lines 74–96 explain local Linux administrator approval. The capture notes identify the isolated Mac and browser, Persi 1.3.37 and a local bridge. No new device or Linux session was used. |
| AC-06 | `ffprobe` showed 1920 × 1080, 77.93 seconds, 2,338 frames and 1080 × 1920, 24.70 seconds, 741 frames. I inspected the script, capture list, frame review and contact sheet for both drafts. The tutorial has onscreen captions and the Short uses headlines. The permission sequence includes the code step, control and unlock explanation. The capture list identifies the real screens. No raw pairing-code capture was requested. Neither draft was published. |
| AC-07 | The December 26 review checked the gated build and both widths and themes. The December 28 captures above cover the accepted public page. Four image checksums and four full-page dimensions were rechecked. |
| AC-08 | All six original reports match the audit hashes and the ledger revisions. Their dispositions are below. The December 28 site and closure reports are separate reviews, recorded as ledger notes. Acceptance of Gemini changes only the reviewer choice. |

### Original review findings

The six reports are identified by ordinal and digest in the manifest. Their order follows the ledger. Round 5 has an explicit response table for the 14 app findings from round 2. Round 6 checked both repositories, including the site changes from round 4.

| Finding | Resolution in the original review evidence |
| --- | --- |
| R1 worker direction | R3 `68d529c27b1e` verified the outgoing row. |
| R1 browser import | R3 verified Agent access and the expanded profile controls. |
| R2 credential masking | R5 `42e3511a8960` checked the plain-language warning. |
| R2 worker direction | R5 checked the app instructions against the outgoing row. |
| R2 first Linux view | R5 checked the local grant and code step. |
| R2 browser renewal | R5 verified saved viewing access. |
| R2 and R5 relock guarantee | R6 `625c350656ed` checked the reconnect window, possible failure and Mac exceptions. |
| R2 Linux sign-in | R5 verified the restart qualification. |
| R2 browser unlock | R5 verified unlock-client limits. |
| R2 removal | R5 confirmed the device-wide scope. |
| R2 typing | R5 confirmed the Keys menu and Mac control requirement. |
| R2 viewer controls | R5 confirmed the three inventory additions. |
| R2 opt-in flags | R5 verified the two switch states. |
| R2 terminal commands | R5 checked executable names and tool scope. |
| R2 service cap | R5 confirmed the memory qualification. |
| R2 revision and changelog | R5 checked source coverage. The recovered checker passed again. |
| R4 and R5 route visibility | R6 checked site `655692949ab9`. I confirmed the conditional page extension and default-off setting at #77 merge `6c6bfd248a`. The later accepted public site keeps the conditional extension and enables the switch. |
| R5 Linux display claims | R6 confirmed limits on proven viewing and display behavior. |
| R5 SnapShots | R6 checked the platform restriction on shortcuts. |
| R5 provisioning | R6 checked the qualified version claims. |
| R5 cache duration | R6 verified default wording. |
| R5 tutorial consent | R6 checked the revised unlock explanation. The sheet shows the checked box and the instruction to clear it for control only. |

## Closure review after recovery

Gemini 4 Neon independently reviewed `1c0a447a9a4b277aed84a3d94069d4ae5c9d6520` against the three repository revisions in [the verification record](verify.json) and the 119 private originals. Verdict **ship**, with no critical or high findings. The review supersedes the December 28 closure verdict. No evidence was waived.

The medium finding concerned the missing channel reversal condition, now identified as a supplement under AC-04. The desktop screenshot description above addresses one low finding. The other low finding concerns the generated SpecWeave proof URL. It opens a release workflow on the right revision. The [unit job](https://github.com/anton-abyzov/specweave/actions/runs/52322497986/job/161820534282) passed on the same `b02b47c838893e7671f1d6ab59d4fa6a9938ab09` revision. The generated proof is unchanged.
