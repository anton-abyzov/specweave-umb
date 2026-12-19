# Remote unlock verification

SpecWeave passed the [engineering checks](./verify.md) on December 19, 2026. [Paired acceptance](./release-proof-m1.md) remains open. Neither endpoint in the reported session ran the version containing remote unlock.

## What changed in verification

The [first run](./verify-original.json) recorded five successful commands, 34 completed tasks and 31 criteria met through the ledger. The overall result was false. SpecWeave 3.2.8 presents the following message as a warning but enforces the count during verification and closure.

> 31 acceptance criteria exceed the recommended cap of 8 verifiable product outcomes; trim or split the increment

The [specification](../spec.md) now groups those checks under eight product outcomes, AC-84 through AC-91. Each original check in AC-55 through AC-83, including AC-62a and AC-71a, retains its wording, number and task list. All the checks assigned to an outcome are required.

The [coverage check](./check-acceptance.py) compares the specification with commit `1628ee458228ef890355ab07732264733b121dfb`. It verifies the 94 original task assignments, the exact union of outcomes on each task, the 34 exit records, the earlier ledger entries, and unchanged scope, review policy, decisions, task files and test commands. Five negative checks rejected an altered subpoint ID, a missing assignment, changed wording, a reassigned outcome and a replaced test command.

The [second run](./verify.json) includes all five original commands plus the coverage check. Both application checks used the same [22 passing checks](https://github.com/anton-abyzov/persi/actions/runs/50455493587/job/155686697015) on the clean reviewed application commit `e84437224143679506dffbef6f48d2d7acb29ea8`. No check was skipped or waived.

## Release comparison

I compared all 69 application paths SpecWeave assigns to the closing review with the [final merge](https://github.com/anton-abyzov/persi/commit/6efd33b851a785b804b25a457e757309d5d7f967) and [version 1.3.11](https://github.com/anton-abyzov/persi/releases/tag/v1.3.11). In both comparisons, only `apps/desktop/src/preload.ts` differed. Its change handles notes for the live agent notice channel. The screen sharing bridge is unchanged.

The closing review must identify the application revision it read and follow this verification. The PR reviews establish the pre-merge verdicts. They do not demonstrate the owner's sign-in.
