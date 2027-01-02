# Remote unlock in Persi 1.3.11

**Engineering completed on December 19, 2026. Paired use remains unverified.** The [signed arm64 release](https://github.com/anton-abyzov/persi/releases/tag/v1.3.11) contains the final merge. The [M1 helper check](./release-proof-m1.md) demonstrated that a permitted key reached the locked field. It submitted no password.

The reported session used an older viewer and host. Neither could offer remote unlock. Only the owner can confirm sign-in and the return of desktop control after both apps run a compatible build and the host authorizes the device. The permission, installed app capture, banner and automatic re-lock also require live confirmation. Formal closure under AC-83 leaves these observations open.

## Code and review

| Pull request | Reviewed application commit | Merge on main | Final review |
|---|---|---|---|
| [1873](https://github.com/anton-abyzov/persi/pull/1873) | `3b6daa5abbf59dd9146370bfc4f101940029e951` | `845c4317c5b4e9a05003562f9efdc77540cb18e4` | Ship |
| [1874](https://github.com/anton-abyzov/persi/pull/1874) | `7389dfbf4a46440d356e4728271386c2d76e465d` | `7cbfd58e79102f9215db7e1433434fefa6489145` | Ship |
| [1875](https://github.com/anton-abyzov/persi/pull/1875) | `4a1e67bfa050549bb448bd0ce2144bd4804476b1` | `c4e29f07ee372a7946c3f27222eb5994773516a9` | Ship |
| [1876](https://github.com/anton-abyzov/persi/pull/1876) | `e84437224143679506dffbef6f48d2d7acb29ea8` | `6efd33b851a785b804b25a457e757309d5d7f967` | Ship |

The [review history](./review.md) records the earlier findings, corrections and passing checks. The [Tier 1 full spike](./lock-spike-m1.md) and the [headless viewer fixture](./desktop-viewer-locked.png) provide separate evidence. Neither demonstrates the paired outcome.

[SpecWeave verification](./verify.md) passed six commands. The [coverage check](./acceptance-coverage.md) retained all 31 original requirements and 94 assignments across 34 tasks. The [closing Gemini 4 Neon review](./reviews/review-gemini-4-neon-1.md) followed verification and returned **ship**. The strict closure gate reported no errors or notices. The review and tests used the same application commit as the last pull request.

## Completion diagnostics

`specweave complete 1958` exited 0 and recorded `completed`. Separate coverage data was unavailable. The optional external tracker hooks found zero user stories and closed zero items. No external item is linked in the metadata. The following messages are preserved for the record.

```text
Coverage validation skipped: Coverage data not found. Run tests with --coverage flag.
config.json: ignoring unknown key(s): increment — see `specweave doctor`
JIRA issue closure error: Jira credentials not found. Please set JIRA_API_TOKEN and JIRA_EMAIL in .env file.
For domain, use .specweave/config.json (issueTracker.domain).
ADO work item closure error: Azure DevOps PAT not found. Set one of AZURE_DEVOPS_PAT, AZURE_DEVOPS_TOKEN, ADO_PAT in .env or AZURE_DEVOPS_PAT_EASYCHAMP for an organization-specific PAT.
```
