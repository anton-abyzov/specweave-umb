# Verification of the December 27, 2026 recovery change

**The baseline and integrated server builds passed on the same budget. Keep the merge on hold.** The base changed just after verification. Both the pull request and its reviewed patch are unchanged. The latest combination still needs verification.

## Isolated comparison

```chart
bars | SQLite text returned to JavaScript across four reads | MB
Persi 1.3.44 | 16.997
First patch | 8.603
Revised patch | 1.549
```

The original patch prevented most historical handoff bodies from crossing into JavaScript. It still loaded the full transcript twice. Revising the failure scan and projecting tool receipts cut the four-read total by 90.9% relative to the released code and 82.0% relative to the first patch.

| Synthetic store operation | `v1.3.44` bytes | `247c6eb76f` bytes | `dfc937c476` bytes |
| --- | ---: | ---: | ---: |
| Initial handoff read including headers | 4,324,066 | 254,916 | 254,916 |
| Native failure check | 4,174,216 | 4,174,216 | 442 |
| Handoff history | 4,174,216 | 4,174,216 | 1,294,088 |
| Control recheck | 4,324,685 | 0 | 0 |
| Total | 16,997,183 | 8,603,348 | 1,549,446 |

The fixture used the real in-memory SQLite store and synthetic data. It inserted 17 historical handoffs, one matching the native session, with 1,024 omitted identifiers per handoff. It added a current receipt before the recheck. There were 16 large tools, 17 commands and one assistant reply. One tool and the reply belonged to a failed run.

A temporary counter on `StatementSync.all` summed UTF-8 bytes from string columns in handoff and turn-item results. Each probe called the store methods in startup order with that revision's failure-scan and recheck options. The same condition required less than 2,000,000 bytes across those reads, only the failed reply for preflight, and no handoff read during the control recheck. The condition was false on the release and first patch and true on the revision. Both PR revisions produced identical results when applied to the checked `main` tree. The probes preserved replay equivalence, all 16 full tool outputs and the command output. Separate canonical reads returned 4,324,685 handoff bytes and 4,174,216 turn-item bytes on all five trees.

The test measures materialization at the SQLite boundary. It does not model the entire application, establish the dying statement, measure total heap usage or reproduce a fatal abort. The regression condition was evaluated safely with expected baseline outcomes. There was no replay of live rows.

## The 6:46 PM retry mix

```chart
bars | SQLite text returned for startup in the scaled retry fixture | MB
Persi 1.3.44 | 46.667
PR on the earlier base | 2.095
```

The additional gated comparison used a synthetic SQLite history with 989 previous handoffs. Of these, 520 belonged to retired sessions, 447 lacked a native session, two matched the previous native session and 20 represented eligible retries on five failed and fifteen interrupted runs. This is a model of the [surviving data](recurrence.md), with reduced body sizes, invented identifiers and synthetic item contents. The model treats the 20 later-modified rows as retries. There is no reconstruction of overwritten data.

The released store and the integrated PR tree `508b84a5d81a3f746c536555d5b5b765cedc3a62` ran the same probe, with the call options used by each revision. The one-worker probe used 768 MiB of Node old space and the actual SQLite store in a scratch process. The guard required startup below 3,500,000 bytes, handoffs for one window below 1,000,000 bytes, no recheck bodies and one relevant failure-scan result. It was false on the release and true on the fix. Both runs exited 0 because the harness asserts each expected outcome. The first row below is separate from the startup total.

| SQLite boundary | Released bytes | Integrated bytes |
| --- | ---: | ---: |
| Window handoffs | 19,150,476 | 385,614 |
| Initial handoffs and index | 19,150,476 | 800,671 |
| Failed-run scan | 4,174,216 | 442 |
| Fallback history | 4,174,216 | 1,294,088 |
| Startup recheck | 19,168,252 | 0 |
| Startup total | 46,667,160 | 2,095,201 |

Startup returned 95.5% less text. The integrated store scanned 989 headers and materialized 22 bodies, preserving the 20 retry histories and two matching receipts. The recheck returned no handoffs after adding the current record, versus 990 on the release. The window kept all 989 records and projected the same empty body fields for transport, with 98.0% less handoff text crossing from SQLite.

This test addresses the extra retry mix observed after the fourth failure. No new production change was indicated. The test measures the volume of materialized strings, not the cost of parsing rows in SQLite, decoding objects in JavaScript, other concurrent allocations or application survival under a 4 GB load. It supplements the committed tests without changing the reviewed PR head.

## Additional service checks

A scratch test used the service harness with a previous failed run and asserted the precise filter for its ID, errors and assistant messages. A native-history failure and a legacy refusal each selected a fresh session and read fallback history once. An ordinary API error resumed the existing session. All three passed on the integrated tree. The service harness uses a simulated store, complemented by the real SQLite comparison above. These were temporary tests to check the review finding. They do not add permanent coverage to the reviewed revision.

## Local checks

The machine-wide checks gate ran the isolated copies under Node 22.20.0 with a private scratch home, a 768 MiB Node old-space limit and one test worker. Each command checked the existing dependency fingerprint and exact checkout. All five inputs used the same lockfile. No software was installed.

- Exact PR head `dfc937c476` passed 106 tests in three files.
- The integrated tree `508b84a5d8` passed 254 tests in 12 files in 109.60 seconds. These include the 106 tests above. They cover provider switching, full-session recovery, projections, long turns, windows, startup memory retention, refusal handling and handoff budgets.
- The five SQLite probes and three additional service cases ran separately on scratch fixtures. Their changes were not included in the production or integrated checkouts.
- The server typecheck baseline gate passed with 78 existing diagnostics, zero new diagnostics and no entries in the five changed files. The underlying compiler returned 1, which the repository gate accepts when all diagnostics are covered by its baseline.
- The server build then exited 134 at 6:40:28 PM EST while running `tsdown`. The isolated test environment's 768 MiB Node old-space cap also applied to the build. Its exact error was `FATAL ERROR: Reached heap limit Allocation failed - JavaScript heap out of memory`. This is a build-process failure. It did not run the backend against user data. The cause of the builder's memory demand has not been isolated.

The runner stopped at the failure. A separately scheduled comparison used the same managed copy, Node version and dependency checks. The scratch test wrapper supplied the earlier 768 MiB limit. Neither the gate nor the repository CLI sets it. The build command overrode that test setting with `env NODE_OPTIONS=--max-old-space-size=3072 node apps/server/scripts/cli.ts build`. This sets old space per Node process. It changes nothing in the installed app.

| December 27, 2026, EST | Verified tree | Gate duration | Exit |
| --- | --- | ---: | ---: |
| 6:54:22 PM | Unchanged main at `0b61d92beb` | 7.980 s | 0 |
| 6:54:31 PM | Reviewed integration at tree `508b84a5d8` | 8.266 s | 0 |

The gate was free at 6:54:39 PM. Remote references matched before both builds and afterward. The earlier failure is consistent with the low test cap. Passing at the same higher limit does not establish equal peak memory. The [CI workflow](https://github.com/anton-abyzov/persi/blob/dfc937c476bfe9a3845339556be620fa1eaefd35/.github/workflows/checks.yml) ran server tests and typechecking, but the two jobs with explicit server build steps were skipped. The local builds supply separate evidence.

## Change to the base after the builds

At 6:54:53 PM EST [PR #2131](https://github.com/anton-abyzov/persi/commit/1c170c410d9fd509bbaa92e3cdd0ada2d65999f1) moved main to `1c170c410d9fd509bbaa92e3cdd0ada2d65999f1`. Its 35 paths include server and WebSocket startup. None overlap the five PR paths. The lockfile is unchanged. A local merge calculation of this base and `dfc937c476bfe9a3845339556be620fa1eaefd35` produced tree `05c1852177a79989bd4fdd903efa3b46a9fd5134` without conflicts. The full binary diff against that base exactly matches the reviewed patch.

At 6:56 PM the GitHub merge ref still pointed to `d88e13902b99c066022fc03864622aedac0fe5f4`. Its green checks are evidence for the earlier integration only. The pull request was open without auto-merge or a GitHub review. The independent reviews below cover the unchanged patch.

The server startup change provides the project-mods service. The WebSocket change connects it to the project list and follows project events using a service-scoped subscription. The new filtering is for project events. It does not change the thread snapshot, provider startup, handoff or history calls. The new references to `getThreadRecords` in the mods diff are test doubles. Based on this boundary and the byte-identical patch, the original independent reviews still apply. There is no new interaction requiring another review of #2134.

## Release control

Keep [PR #2134](https://github.com/anton-abyzov/persi/pull/2134) open. Before any merge, recheck the live base and PR head, reproduce the clean merge, match its tree and diff, and repeat the 12 focused files, server typecheck gate and 3,072 MiB server build on that exact integration. Confirm required PR checks still pass and identify which tree CI actually tested. A new head or substantive conflict resolution requires renewed verification and review. Stop on drift or failures. The owner retains the merge and release decision.

The fourth backend failure makes an [urgent request](https://github.com/anton-abyzov/persi/blob/0b61d92beb8aaaa7b43bfc1fca7a82284c6e2137/docs/studio/release-train.md#L217-L222) worth considering once authorized, verified and coordinated with active sessions. The safer operational window is after the affected machine's live sessions have quiesced and its coordinator confirms the slot. An urgent release also selects other changes then on main. No release request, deployment, promotion, restart or updater change was made.

The next [automatic window](https://github.com/anton-abyzov/persi/blob/0b61d92beb8aaaa7b43bfc1fca7a82284c6e2137/.github/workflows/release-daily.yml#L20-L23) is December 28, 2026 at 12:07 AM EST. Only changes on `main` at source selection are eligible. Staying open excludes this PR. macOS publication can trigger promotion while other platforms are pending.

Before merge no rollback is necessary. If a regression appears after a later merge, use a reviewed revert of the squash or a correction with green required checks. If already selected, a revert cannot change the build. For an unpromoted prerelease the release owner can hold the affected build and verify its status because promotion can race the hold. After promotion, ship a correction in a higher release. Preserve the database and histories. [Release hold and recall limits](https://github.com/anton-abyzov/persi/blob/0b61d92beb8aaaa7b43bfc1fca7a82284c6e2137/docs/studio/release-train.md#L231-L250).

## Independent review

The [second independent review](reviews/review-gemini-4-neon-2.md) covered the four files changed between `247c6eb76fa39210a00a7edcd548c7b2f2e2609a` and `dfc937c476bfe9a3845339556be620fa1eaefd35`. The [first review](reviews/review-gemini-4-neon-1.md) covered the earlier handoff selection change. The second reviewer recommended shipping, with one low-priority test gap. This was a static review, separate from GitHub approval and CI.

I compared the second review against the diff, the failed-run and legacy refusal predicates, the SQLite and memory filters, the three history call sites and the regression tests. The SQLite filter does fetch one thread record first. It avoids reading unrelated item bodies. The new service test covers full-session fallback with no previous failed runs. The nonempty failed-run case still lacks a committed service-level test. Retry and compact targeting now have direct assertions. Changed-session and fresh-branch behavior still have limited direct service coverage.

## GitHub checks and integration identity

At 6:30 PM EST on December 27, 2026, [PR #2134](https://github.com/anton-abyzov/persi/pull/2134) was open, mergeable and marked clean with auto-merge disabled. There were no GitHub reviews or comments. The [required gate](https://github.com/anton-abyzov/persi/actions/runs/52187407216/job/161381351865) passed at 6:28:27 PM EST. The rollup had 23 successful checks and 14 skipped, with zero failed or pending. The 23 include 12 server shards and the typecheck.

| Reference | Commit or file tree |
| --- | --- |
| PR head | `dfc937c476bfe9a3845339556be620fa1eaefd35` |
| Reported PR base and branch fork point | `936311364cc1e07bea01fcf7e1d6570048d5d519` |
| Live `main` at verification | `0b61d92beb8aaaa7b43bfc1fca7a82284c6e2137` |
| GitHub test merge | `d88e13902b99c066022fc03864622aedac0fe5f4` |
| Test merge tree and staged integration tree | `508b84a5d81a3f746c536555d5b5b765cedc3a62` |

The PR metadata and workflow event list the older base. The test merge's actual parents are the then-current `main` and the PR head above, in that order. The checked-out SHA in [changed paths](https://github.com/anton-abyzov/persi/actions/runs/52187407216/job/161378906087), [server shard 1](https://github.com/anton-abyzov/persi/actions/runs/52187407216/job/161379010889) and [typecheck](https://github.com/anton-abyzov/persi/actions/runs/52187407216/job/161379010669) was the test merge. These checkout receipts establish what those jobs ran. The staged integration has the same tree. The earlier green run for `247c6eb76f` is not used to certify this revision.

## Evening source selection

The December 27, 2026 6:07 PM EST [scheduled workflow](https://github.com/anton-abyzov/persi/actions/runs/52186238025) led to the [macOS workflow](https://github.com/anton-abyzov/persi/actions/runs/52186258937) at 6:11:34 PM EST. Its [release commit](https://github.com/anton-abyzov/persi/commit/f77cb2bebc0639c68ee2ee3ad1c5278b24065b39) was created at 6:12:10 PM EST with parent `0b61d92beb8aaaa7b43bfc1fca7a82284c6e2137`. That source cut for `1.3.45` excludes both revisions of #2134. It happened after the 6:09:39 PM EST crash in `1.3.44`.
