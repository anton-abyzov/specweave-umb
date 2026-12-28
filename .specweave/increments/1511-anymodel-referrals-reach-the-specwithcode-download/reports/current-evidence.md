# 1511 · AnyModel referral evidence

December 28, 2026. Original M5 owner settled per coordinator. The two umbrella branches end at merged #535 and #384. App and SpecWeave branches end at merged #1001 and #2329. No active closing PR found. The shared checkout has an old collector pause note. It was preserved. No m1 contact or visibility into unpublished work.

Last 1511 change `93badaa2d09c938696ee1b562c31ef9b472c2517`. Umbrella base `750069b97b8c2309d7020b8117f90c5fc27f26a6` and refreshed main `2dda6e66028fafe089fe8af06323ab1810922fcc` agree on the increment, config, scripts and tests. No original reports tracked at base. Initial verification targeted Persi `377464c15cdd897068a0b975e0db917a8a79701b` and SpecWeave develop `b02b47c838893e7671f1d6ab59d4fa6a9938ab09`. All T-01 paths match app main `5e6fb66bfee7d128b47a2f43e51f64692165f928`. The latter did not yet have qualifying CI at inspection.

| Criterion and task | Checked evidence |
| --- | --- |
| AC-01 / T-01 | [Persi #1001](https://github.com/anton-abyzov/persi/pull/1001), `53d30883e52e15f03cc85a721fe45e828de0e563`. Shared crashReport.ts at 739–797 recognizes referral_landing, lowercases valid 1–32 character tokens and omits invalid ones. Parser tests at 347–374. |
| AC-02 / T-01 | Relay Reports.ts at 236–260 conditionally logs source. Reports.test.ts at 334–361 covers it. The observability guide at 84–86 lists the event and field. |
| AC-03 / T-02 | [SpecWeave #2329](https://github.com/anton-abyzov/specweave/pull/2329), `8a6c149fc4c475e14c13827fbe0825f22e60a43a`. SiteEvents logic at 53–62 and 141–184 and tests at 119–167 cover the old session, untagged visits and Do Not Track. **The live route no longer serves this code.** See below. |
| AC-04 / T-02 | Docs-site privacy page line 90 describes the campaign tag, in-memory lifetime, lack of storage and Do Not Track. Line 82 distinguishes the new site. |
| AC-05 / T-03 | Historical only. The ledger records a live tagged visit, relay acceptance and daily collector totals for December 5–12, 2026. One tagged landing and zero tagged downloads. The last 35 hours lost attribution despite collector activity. Original M5 tail and collector files were not available here. No new tracking events sent. |

## Retirement and the live gap

The owner accepted retirement despite incomplete attribution. Increment 1512 records the change. The AnyModel repository is archived at `366f194da6635999ecfa6d2926e98203b92851c2`. Read-only HTTP HEAD responses on December 28, 2026 were:

| Request | Response and Location |
| --- | --- |
| `https://anymodel.dev/?utm_source=anymodel` | 302 `https://persi.dev/` |
| `https://spec-weave.com/code/?utm_source=anymodel` | 301 `https://persi.dev/?utm_source=anymodel` |
| `https://spec-weave.com/code/download/` | 301 `https://persi.dev/download/` |

The first redirect drops the tag. The other two bypass the old listener. Persi-site `063436a1925b3c0ab85b6d8d4870095fff9d24be` recognizes anymodel in its own measurement vocabulary, with view, download_page and platform actions. It does not reproduce the old event pair. Treat AC-03 as superseded for live use pending explicit disposition. Retain the historical measurement limitation. The collector, redirects and board status remain unchanged.

## Post-verify review and correction

Gemini 4 Neon on Antigravity returned **fix first** at umbrella `ca679daac5a5c1f73ceabb2a1c30614f5baa6135` and app `377464c15cdd897068a0b975e0db917a8a79701b`. The initial [passing receipt](https://github.com/anton-abyzov/specweave-umb/commit/630519d66e2425b093c69d9d280e5cf62fbc564b) counted an obsolete checkbox. AC-03 now records the historical result separately from the unmet live requirement. No waiver or replacement behavior is inferred.

The accepted SpecWeave unit job includes only `tests/unit/**/*.test.ts`. It does not execute the separate docs-site T-02 suite. Its test file matches #2329 and only comments changed in the implementation. The 14 passes in the ledger are historical. AC-05 remains qualified by the attribution gap and unavailable raw evidence.

Recheck target Persi `0c5a32ebda3d04b2fcea78a1a32ba00fabc28b43`, SpecWeave unchanged. All T-01 files match app main `ace1810cb4cda3f7ed52afe5b3dbdb3ef79cd05d`. Umbrella main `99b8abc6c77dc4806d7e81d2e9d7aac42d7d23ae` has no upstream changes to 1511, verification config, scripts or tests since the original base.

The [recheck receipt](verify.json) at `f3b5d1d96` passed 5/5 and 3/3. It still counts unchecked AC-03 as met via the ledger because T-02 was completed historically. There are no waivers. Gemini 4 Neon reviewed the correction at `a43fb9cecc24f5ea12b02d8836f557e7e7aaddbe` and the receipt. Verdict **ship the evidence, fix first for live closure**. The owner still needs to determine whether historical delivery suffices for the retired route.

## Owner disposition, December 28, 2026

The owner settled the open question above as "measured, requirement retired". The statements above that AC-03 is unchecked or pending disposition are superseded: AC-03 is checked in `spec.md` as delivered on November 28, 2026, with nothing claimed about the live route today. Measured for December 5 to 12, 2026: 1 `referral_landing` and 0 `download_click` with source `anymodel`, plus one `chrome_extension_click` with that source on December 10, which is not a download click under D-02. Gemini 4 Neon reviewed this record at `0561fab181d7b74f4aebd770ef4e9bf2f62073e1`: ship, 1 medium and 2 low findings, all three fixed in the next commit.
