# 1682: checks run before closing, December 28, 2026

App commit `4d1c746ea0441c6e4a26de96eacb5d24b2bd02b1` (on `main`, contains PR 1354 as `6e85486fee`). The Agenda files are identical to the reviewed head `e041dba836529690aa7276b26c97433b3a0baabb`.

| Check | Result |
|---|---|
| The six test files named by T-01 to T-03 | 88 of 88 passed |
| `routines-check.mjs`, unmodified `main` | Failed: the page stayed empty, `mocks.tsx` does not export `waitForProject` |
| `routines-check.mjs`, with a temporary one-line stub for that export | Passed: Agenda tab, "This week" then "Later and repeats", 1440 px and 390 px with no sideways scroll, no page errors |
| `routines-layout-check.mjs`, with the same stub | Failed: `1440: "Watch the mobile club release" is 139px tall` |

The stub was `export const waitForProject = async (ref) => useProject(ref);`, added to the test mock only and removed after the run. No product code was changed.

The layout failure is on a code project's Routines pane, where the "Project default" label (PR 1787) pushes "Last ran" to a second line. The check stopped there, so its Agenda layout assertions did not run. AC-08 does not ask for this check. Both repairs are in increment `2103-project-page-fixture-checks`.
