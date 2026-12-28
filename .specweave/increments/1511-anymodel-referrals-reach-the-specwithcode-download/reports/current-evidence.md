# 1511 · AnyModel referral evidence

December 28, 2026. Original M5 owner settled per coordinator. The two umbrella branches end at merged #535 and #384. App and SpecWeave branches end at merged #1001 and #2329. No active closing PR found. The shared checkout has an old collector pause note. It was preserved. No m1 contact or visibility into unpublished work.

Last 1511 change `93badaa2d09c938696ee1b562c31ef9b472c2517`. Umbrella base `750069b97b8c2309d7020b8117f90c5fc27f26a6` and refreshed main `2dda6e66028fafe089fe8af06323ab1810922fcc` agree on the increment, config, scripts and tests. No original reports tracked at base. Verification targets Persi `377464c15cdd897068a0b975e0db917a8a79701b` and SpecWeave develop `b02b47c838893e7671f1d6ab59d4fa6a9938ab09`. All T-01 paths match app main `5e6fb66bfee7d128b47a2f43e51f64692165f928`. The latter did not yet have qualifying CI at inspection.

| Criterion and task | Checked evidence |
| --- | --- |
| AC-01 / T-01 | [Persi #1001](https://github.com/anton-abyzov/persi/pull/1001), `53d30883e52e15f03cc85a721fe45e828de0e563`. Shared crashReport.ts at 746–795 recognizes referral_landing, lowercases valid 1–32 character tokens and omits invalid ones. Parser tests at 351. |
| AC-02 / T-01 | Relay Reports.ts at 236–260 conditionally logs source. Reports.test.ts at 341 covers it. The observability guide at 84–86 lists the event and field. |
| AC-03 / T-02 | [SpecWeave #2329](https://github.com/anton-abyzov/specweave/pull/2329), `8a6c149fc4c475e14c13827fbe0825f22e60a43a`. SiteEvents logic at 141–175 and tests at 119–162 cover the old session, untagged visits and Do Not Track. **The live route no longer serves this code.** See below. |
| AC-04 / T-02 | Docs-site privacy page line 90 describes the campaign tag, in-memory lifetime, lack of storage and Do Not Track. Line 82 distinguishes the new site. |
| AC-05 / T-03 | Historical only. The ledger records a live tagged visit, relay acceptance and daily collector totals for December 5–12, 2026. One tagged landing and zero tagged downloads. The last 35 hours lost attribution despite collector activity. Original M5 tail and collector files were not available here. No new tracking events sent. |

## Retirement and the live gap

The owner accepted retirement despite incomplete attribution. Increment 1512 records the change. The AnyModel repository is archived at `366f194da6635999ecfa6d2926e98203b92851c2`. Read-only HTTP HEAD responses on December 28, 2026 were:

| Request | Response and Location |
| --- | --- |
| `https://anymodel.dev/?utm_source=anymodel` | 302 `https://persi.dev/` |
| `https://spec-weave.com/code/?utm_source=anymodel` | 301 `https://persi.dev/?utm_source=anymodel` |
| `https://spec-weave.com/code/download/` | 301 `https://persi.dev/download/` |

The first redirect drops the tag. The other two bypass the old listener. Persi-site `063436a1925b3c0ab85b6d8d4870095fff9d24be` recognizes anymodel in its own measurement vocabulary, with view, download_page and platform actions. It does not reproduce the old event pair. Treat AC-03 as superseded for live use pending explicit disposition. Retain the historical measurement limitation. No change to criteria, collector, redirects or board.
