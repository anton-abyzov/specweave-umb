# 0752: the real preview and the Skills list

December 29, 2026, about 14:06 UTC, live version `c58880cd-4ac4-4206-9458-d0d1ecf10f56`. Read only, in the paired M5 Chrome, signed in as `anton-abyzov` by the owner. Block and Undo were not pressed, and the reason and confirm fields stayed empty. The skill is unchanged.

![Real preview of hello-skill](pr266/6-live-preview.png)

## Preview against the expected effects

| Expected | Real preview |
|---|---|
| Delisted | Shown |
| Trust T0 | Shown. Now: listed, `CERTIFIED`, T4 |
| Version 1.0.1 yanked | Shown, "the newest one". 1.0.0 is not named as yanked |
| Linked submissions to `BLOCKED` | Shown: 1, `sub_8f8f75d7-67b6-4357-9dd1-1d46d87bacf0`, now `PUBLISHED` |
| Removed from the search shards | Shown: name shards a, g, t, h, s and author shard a |
| One public blocklist entry | Shown |
| Email to the admins | Shown |
| No other skill of the author marked | Shown |
| Nothing deleted | Shown. The repository has no other listed skill |

It also says that an undo scans the same submission and that the skill returns when the scan passes. No line differs. The Block button is disabled while the confirm field is empty.

## Skills list

One reading each, measured by the browser:

| Request | Result | Time |
|---|---|---|
| Open the list | 200, 50 rows, all certified December 29, 2026 | 2.3 s |
| Search `hello-skill` | 503 with a visible message: "The skill list took too long to load. Open one skill by its full owner/repo/skill name instead." | 5.4 s |
| Search the full name | 200, the one skill | 1.5 s |

- The list sorts by creation date, which it does not show. The dates on the page fit "newest first" but do not prove the order.
- The total count is left out, because counting takes longer than its 2 s limit.
- Searching by a short name does not work on the live table. A fix needs a database index, which is a migration.

Pictures: `pr266/7-live-skills-list.png`, `pr266/8-live-search-short-name.png`, `pr266/9-live-search-full-name.png`.

## Still open in 0752

| Criterion | What is missing |
|---|---|
| AC-US8-04 | A fresh test skill submitted, and found by `vskill find` within 2 minutes of its certification |
| AC-US8-05 | The real block, and the skill gone from `vskill find` within 2 minutes. The criterion names the repository-wide route; the prepared block uses the one-skill page |
| AC-US8-06 | The timestamps of both live checks |
| AC-US8-02 | `tsc` with zero errors. It reports 347 |
| AC-US3-05 | Tests for 2 of the 6 blocked paths |
| AC-US1-04 | A debug log when setting the flag fails |
| AC-US7-01, AC-US7-02 | The coverage test is looser than the criteria |

Tasks T-010 (live check) and T-012 (closing) stay blocked. The preview is evidence for the block decision; it meets none of these criteria by itself.
