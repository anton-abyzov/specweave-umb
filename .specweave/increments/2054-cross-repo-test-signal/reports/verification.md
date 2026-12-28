# Focused verification

December 25, 2026. One Vitest worker per focused run on M5. No full suite was launched locally.

| Pull request | Commit | Passing cases | Files | Duration |
| --- | --- | ---: | ---: | ---: |
| [SpecWeave #2410](https://github.com/anton-abyzov/specweave/pull/2410) | `8915482d2` | 263 | 5 | 21.19 s |
| [vskill #294](https://github.com/anton-abyzov/vskill/pull/294) | `a5fc9150` | 159 | 2 | 85.22 s |
| [vskill-platform #261](https://github.com/anton-abyzov/vskill-platform/pull/261) | `0231c7bf` | 51 | 2 | 2.69 s |

The marketplace mutation replaced the default with `wrong-default` during Vitest transformation. Both test versions ran against that same implementation. The original passed. The revision failed at `claude-plugin-enabler > enablePlugin > should use default marketplace` with `AssertionError: expected { 'sw@wrong-default': true } to deeply equal { 'sw@specweave': true }`. Production code on disk stayed untouched.

The platform's initial run required local Prisma client generation. After `prisma generate` both suites passed. No migration ran.

Independent review passed. See the [hosted results](results.md) for each completed comparison.

## Review and platform rerun

Gemini 4 Neon on Antigravity reviewed the three commits above and returned ship with zero findings. The parent checked the commit hashes, diffs, survivor inputs and mutation outcome against the [review](review.md).

The platform [first E2E job](https://github.com/anton-abyzov/vskill-platform/actions/runs/51844796372/job/160283635572) stopped in build preparation before Playwright with `Error: [sync-agents-json] FATAL: no verified capabilities available for published vskill 1.3.1.` The unchanged release reader with an empty scratch cache resolved npm source `5c3d4d7f2aa523d6077ce8e8757fc443a59b391b` and validated 56 agent platforms, 10 plugins, 26 skills and 58 scanner patterns. The build hides the underlying exception. Only the failed job was retried at the reviewed commit.
