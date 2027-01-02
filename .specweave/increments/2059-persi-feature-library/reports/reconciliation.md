# 2059 · Shared Desktop and the feature library

December 28, 2026. Umbrella `750069b97b8c2309d7020b8117f90c5fc27f26a6`. The last committed 2059 update was `01102a3f3f0e5b3eef63e00b5fb570292a8ae2fc`. The original owner is archived per the coordinator. No open closing PR or matching live branch surfaced. Remote ownership relies on the coordinator's audit. Unpublished m1 work cannot be excluded. No board changes.

## What changed

The ledger records six review notes, ending in ship at `625c350656ed58bf46b26b30a6bbe47e83f71750`. Its entire `docs` tree matches [Persi #2093](https://github.com/anton-abyzov/persi/pull/2093) at `5e951ac55d8b31478a24988e718c0c9b5ed5942d`. The first change came **before** the rollout. #2094 qualified remote approval as unsupported and added guide links. Only four later commits touched the sample text or its images.

| App commit | Effect on Shared Desktop |
| --- | --- |
| `cb96da5ce` #2094 | First approval wording and formatting |
| `e0ca82512` #2103 | Linux unlock and login-screen permissions, viewer and keyboard controls, privacy limits |
| `0fc75f4f2` #2146 | Setup reminders |
| `a0a5af81a` #2155 | Disabled button explanations and reminder location |

The eight referenced images did not change. #2115 and site #86 synchronized thread-move guidance. Site main `063436a1925b3c0ab85b6d8d4870095fff9d24be` still imports `7afa1796cf2a56f71e02f1cce4372fb9344a4f15`. The sync check passed against that revision and flagged only `src/content/docs/docs.json` against app `e3e0301ebc9a6592f0eee111976e1c7c2d13c217`. [Site #89](https://github.com/anton-abyzov/persi-site/pull/89) at `f6e02f12e4a0238a59371220cd6f181f42de2056` regenerates 11 changed guides and 10 changed feature rows. No image changes. Repeat sync check passed there and against app `96693581b4a7444ef4c05e64fe2c0ac08bb17307`. Used preinstalled Sharp for dimensions. No publish or deployment.

## Evidence by criterion

The original inventory, rig, films, recommendation and review reports are ignored on main. The ledger records historical results. They are not fresh executions.

| Criterion and task | Evidence and limits |
| --- | --- |
| AC-01 / T-01 | Ledger reports 521 inventory rows, 457 shipped and 72 skips. The public library is a different dataset. It has 511 entries both at review and now. Cannot recheck original coverage without the inventory. |
| AC-02 / T-02 | Ledger reports 206 pages (170 + 14 + 22). Per-claim audit and duplicate check unavailable. |
| AC-03 / T-03 | Ledger reports 595 corrections and 13 exceptions. Reasons unavailable here. All 74 current user guides appear in the README. Public guide links increased from 297 at review to 304 in #2094 and 415 now. The app link checker passed and all 3 checker tests passed. |
| AC-04 / T-04 | Ledger records a nonempty recommendation. Site #78 opened the accepted home at persi.dev/docs. The original channel analysis cannot be rechecked. |
| AC-05 / T-05, T-06 | Eight illustrated steps or examples with alt text. Local administrator password and lack of remote first approval explicit. Login after restart remains qualified as untested, consistent with open 2018. Rig privacy checks are ledger-only. |
| AC-06 / T-07 | Both draft probes recorded. Scripts, captions, frames and media unavailable for fresh inspection. |
| AC-07 / T-06 | Historical 483 site tests and private preview in #77, then publication in #78. No fresh light/dark viewport proof. |
| AC-08 / T-08 | Earlier ship applies to #2093. It does not cover the later edits. No new review after failed verify. |

## Verification

SpecWeave 3.2.14 counted 8/8 criteria and 8/8 tasks. All three umbrella commands passed. SpecWeave accepted CI for SpecWeave develop `b02b47c838893e7671f1d6ab59d4fa6a9938ab09` and Persi `377464c15cdd897068a0b975e0db917a8a79701b`. The latter has the same docs as the fetched tips. Newer tips skipped required app suites. The shared app check copy refused to move with untracked files. It was preserved.

**FAIL**. No site CI proof mapping exists in the umbrella configuration. The three site commands exited 127. No installs or command substitutions. A green site workflow alone cannot satisfy this verify. Recheck in an equipped slot, then review. See [the command record](verify.json).

```
sh: 1: vitest: not found
sh: 1: eslint: not found
sh: 1: next: not found
```

## Merges after the sample

App first-parent commits affecting docs after #2093, oldest first.

- `cb96da5ce` Name the supported way to approve a first device and link more guides (#2094)
- `cf1244fb6` 2063: Keep iPhone chats readable and preserve search and reading position across folds (#2092)
- `c14bbed90` 2066: Make Jarvis see the screen on every look, finish everyday tasks and need fewer settings (#2096)
- `c72ad953c` Add ten feature guides and put docs pages where readers look (#2102)
- `ffcf84cfa` Merge pull request #2100 from anton-abyzov/specweave-studio/analyze-article-hill-climb
- `e0ca82512` Fifteen new guides and a check that keeps the library true (#2103)
- `10fd608d5` Show the main features in the guides (#2107)
- `b9becb3be` Show the last four main features in the guides (#2109)
- `12c74b5be` Move threads between Chats and a project, both ways (#2108)
- `f573005bc` Say exactly when a thread can move (#2113)
- `7afa1796c` Say that a helper's routine also stops a move, fix archived benchmark paths (#2115)
- `493efd6e5` Screen viewer: a designed stage, header and ended, waiting and error states (#2116)
- `5a3b96d50` 1626: ask an agent for a mod, approve it on a card, it runs and hot-reloads (#2121)
- `936311364` 2075: Explain Persi release changes and link public increments
- `aaaa67dab` Persi Jarvis opens any installed app by name (#2130)
- `b6623e132` 1688: edit and draft the project's AGENTS.md in project settings (#2128)
- `1c170c410` 1626: mods shared through a project's .specweave/mods (#2131)
- `75abf7f8e` 2080: Share files channels open with their fix (#2144)
- `0fc75f4f2` 2081: screen sharing asks are answered, with a reminder in the app (#2146)
- `d3747c610` 2084: iPhone video attachments and 10 media per message (#2148)
- `d2b0e3132` 2087: Let another machine message this machine's threads, by the owner's choice (#2152)
- `4edcd7e33` 2087: iPhone and Watch bundles and processes are named Persi (#2154)
- `a0a5af81a` 2081: a simpler machine card in Settings (#2155)
- `70f34f600` Let agents fall back to a saved Tailscale address (#2147)
- `a4516d9e5` Print the command name the person ran in CLI text (#2153)
- `dfd53676c` 2086: guided iPhone connection, one-press QR code and clear names (#2151)
- `ea7379dcc` 2081: toasts keep clear of an open Settings sheet (#2160)
- `dd1136c29` fix(server): keep retrying when a fresh thread folder can't be made (#2139)
- `8f10b2a23` Persi Jarvis 2 as the default Persi Jarvis on macOS (#2168)
- `377464c15` 1626: sandbox probes for proposals, project mods and the network (#2158)

Site first-parent commits after #77, oldest first.

- `1d8922e` Open the documentation library at /docs (#78)
- `aa1150b` Rewrite docs links that wrap over two lines (#79)
- `f62c99c` Ten new guides and redirects for merged ones (#80)
- `ce6f538` Fifteen new guides and pairing warnings (#81)
- `47a1be9` Show the main features in the guides (#82)
- `5a4856b` Show the last four main features in the guides (#83)
- `d9097ca` Describe moving threads between Chats and projects (#84)
- `35a960c` Say exactly when a thread can move (#85)
- `36dc5c9` Say that a helper's routine also stops a move (#86)
- `1bf7465` 2085: link the status page from the footer and /status (#87)
- `063436a` Sync the December 28 changelog entries (#88)
