# Guide corrections and CI proof links

The task ledger records an umbrella revision. The checks below identify the individual repository revisions that the commands and reviewers inspected.

## AC-01 · Source guides

[Persi #2215](https://github.com/anton-abyzov/persi/pull/2215) merged as `eb85eef869245cb515cd7019d61096f6e880dc70`. GitHub reported that commit as the merge base when comparing it with `main`. The reviewed head was `62069c2081fe1e2be0af9ca345c6d6ebdac5c4f2`.

The [first feature library check](https://github.com/anton-abyzov/persi/actions/runs/52456758574/job/162275975128) caught two dialog names being parsed as Settings tabs. The first independent review also found that the Android instructions sent people to the accountless pairing flow and that the catalog marked Jarvis approvals as off.

The second revision placed the sharing dialogs in a separate sentence, separated Android sign-in from QR pairing and removed the incorrect approval label. It linked directly to classic setup and the approval bar. The guide checker found 415 working links and its three tests passed. The [feature library gate](https://github.com/anton-abyzov/persi/actions/runs/52458351477/job/162282075424) and [PR gate](https://github.com/anton-abyzov/persi/actions/runs/52458351477/job/162283596309) both passed. Round 2 returned **ship**.

## AC-02 · Required check link

[SpecWeave #2415](https://github.com/anton-abyzov/specweave/pull/2415) received an independent **ship** at `6b301013b228508ecded219f5b18ec0d312564c6`. The [unit job](https://github.com/anton-abyzov/specweave/actions/runs/52456904719/job/162276232024) ran the unit tests and the strict closure exercise. Both passed. These results apply to the PR head.

The evaluator picks the first configured successful required check with a usable link, including commit statuses. If none have a link, it cites the commit checks page. The tests cover an unrelated green release job, skipped and neutral results, missing coverage, pending statuses, retries, and a required check without a URL. Proof still requires all configured names to succeed.

## AC-03 · Site import

[Site #91](https://github.com/anton-abyzov/persi-site/pull/91) merged as `5c46ad383648bd14b14e18db3d28231e1a710482`. The reviewed head `3422f4c09dcdeb21decb0bcad6e8f34c3dea6a69` and the merge both have tree `de35881c5baa46a04719b3fd54a343ed991b3e15`. The independent review returned **ship**. The [site build](https://github.com/anton-abyzov/persi-site/actions/runs/52459798903/job/162285679755) passed type checking, lint, tests, build, built-site checks and static export.

The generated data records app `eb85eef869245cb515cd7019d61096f6e880dc70`. The sync check passed at that commit. A separate comparison found identical catalog areas and feature arrays, 511 unique feature IDs, 74 guides and 33 image records. Only the generated data changed. The source range from `96341de146c5300d2c8adebfe111ddac6dd3e4a8` changed four guides, covering machine access, computer use, Shared Desktop and the welcome wizard. The site data contains those same four updates.

This evidence covers the committed site import. Production deployment requires a separate Vercel step.

## Verification on December 29, 2026

`specweave verify 2107` passed all nine commands on umbrella `4f43b8aab7192ad992b0c3a213ddfc07d52a1490`. The three umbrella checks ran 13, 46 and 17 tests. SpecWeave accepted GitHub evidence for all six repository checks. Three criteria and three tasks were met with no skips.

| Repository | Revision tested | Evidence |
| --- | --- | --- |
| Persi | `eb85eef869245cb515cd7019d61096f6e880dc70` | [Full Checks run](https://github.com/anton-abyzov/persi/actions/runs/52459632865) including [typecheck](https://github.com/anton-abyzov/persi/actions/runs/52459632865/job/162286544844), all three package jobs, eight web jobs, twelve server jobs and the [final gate](https://github.com/anton-abyzov/persi/actions/runs/52459632865/job/162300376879) |
| Persi site | `5c46ad383648bd14b14e18db3d28231e1a710482` | [Build on the merged commit](https://github.com/anton-abyzov/persi-site/actions/runs/52460284940/job/162287259953) |
| SpecWeave | `6b301013b228508ecded219f5b18ec0d312564c6` | [Unit tests on the PR head](https://github.com/anton-abyzov/specweave/actions/runs/52456904719/job/162276232024) |

The CLI that produced the report predates #2415. It links to the results job for SpecWeave and the final gate for the app. The table identifies the required jobs directly. The report is preserved as generated. GitHub still required one approval of #2415 at verification time.
