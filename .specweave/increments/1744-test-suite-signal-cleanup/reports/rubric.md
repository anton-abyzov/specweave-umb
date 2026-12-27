# Audit rubric for increment 1744

One rubric for every lane. Apply it unchanged. The method follows T3 Code's December 5, 2026 purge (`pingdotgg/t3code` #49319 and #49340); the wording here is ours.

## The keep bar

A test case (or one row of a table) stays only when both are true:

1. It catches a realistic regression that TypeScript, schemas, lint and the other kept tests would miss.
2. A normal user would hit that regression and we would stop other work to fix it, or it guards a high-consequence area.

High-consequence areas: auth, permissions and secrets; privacy redaction; per-token billing and usage cost totals; data loss or corruption; persistence and migrations; orchestration and event sourcing (commands, events, projections, receipts, outbox); stuck or lost runs; provider protocol translation; git and worktree safety; handoff, fleet sync and machine grants; payments and entitlements; a documented performance or budget guard.

When unsure whether a test is the only guard of a high-consequence path, keep it and mark it `keep-unsure`.

## Verdicts

| Verdict | Meaning |
|---|---|
| `keep` | Clears the keep bar. No ledger row needed. |
| `keep-unsure` | Kept; the over-cut reviewer does not need to read it. Ledger row optional. |
| `delete` | Fails the keep bar. Ledger row required. |
| `trim` | Keep the case but drop named low-signal assertions inside it. Ledger row lists what goes. Applied by hand, not by `apply.mjs`. |
| `fold` | The case is worth one row or assertion in a named surviving test. Ledger row names the target. |
| `fix` | Worth keeping but flaky or wrong by construction (sleep, wall clock, shared temp folder, order dependence). Ledger row names the defect. |
| `quarantine` | Skipped today and worth keeping; needs `// quarantine: <issue> <why>`. |

## Delete categories

Use exactly one of these in the ledger's `category` column.

| Category | What it covers |
|---|---|
| `type-redundant` | Asserts what the type system or a schema decode already guarantees. |
| `trivial` | Getter, constant, wrapper or pass-through with no branch. |
| `mock-mirror` | Asserts a mock was called with what the test itself passed in; no real collaborator runs. |
| `copy-style` | UI label, wording, class name, spacing, order, truncation threshold, focus or scroll polish. A label that later code compares against is behaviour, not copy. |
| `duplicate` | Same branch as a surviving test at this layer or another; name the twin. |
| `each-row` | A table row that takes the same branch as a kept row. |
| `exotic-edge` | Rare Unicode or encoding, symlink swaps, many-way races with a harmless fallback. |
| `one-off-fix` | Guard for a single past typo, null check or narrow fix that would not recur. |
| `tooling` | Tests of dev, CI or release helper scripts whose failure shows up at once when the script runs. Keep release and update-safety checks. |
| `source-grep` | Reads a source file as text and asserts on its contents instead of behaviour. |
| `stale` | Skipped, todo, always passing, or asserting on removed behaviour. |
| `proof-harness` | One-off proof of a past change (headless fixture, capture script) that nothing runs. |
| `dead-export` | Tests a function nothing in production calls; delete the function too when knip agrees. |
| `wrong-title` | Title and assertion disagree and the assertion guards nothing real. |
| `heuristic` | Asserts a diagnostic or best-effort heuristic whose exact output no user relies on. |
| `flaky-no-guard` | Cannot be made deterministic and guards nothing a user would notice. |

## Always keep

- Migration tests, one per migration that changes data.
- Refusal tests on the server side of every guarded RPC and grant check.
- Replay-based adapter tests that run the real orchestrator, adapter, normalizer, sink and projector (`docs/orchestration-v2/testing-strategy.md`).
- Documented guards: theme contrast, transfer and context budgets, React Compiler coverage, bundle checks, the gate's own coverage guard, the attribution check.
- Any test a workflow, `package.json` script or `scripts/studio-verify/pr-gate.sh` names by path, until that reference is changed in the same PR.

## Data loss

"Data loss" means stored data: databases, files, settings, transfers, sync. A display parser or a computed value shown on screen is not data loss unless it is written back.

## Missing coverage

While auditing, note any high-consequence path with no test at all in `reports/missing-coverage.md` (path, what could break, the smallest test that would catch it). Add the test in the lane's PR when it is under 60 lines; otherwise leave the note for T-13.

## Ledger format

Tab-separated, one file per folder chunk, under 1,500 lines each, in `reports/ledger/<lane>/<chunk>.tsv`:

```
file	describe_path	title	occurrence	verdict	category	reason	twin_or_target
```

- `file` is relative to the app repository root.
- `describe_path` joins nested `describe` titles with ` > `; empty for a top-level test.
- `occurrence` is the 1-based index among cases with the same file, describe path and title.
- A whole-file deletion is one row with `title` set to `*`.
- An `each-row` cut names the row as `<occurrence>/row<M>` in `occurrence` (1-based row), and `twin_or_target` names the surviving row the same way.
- A `delete` or `fold` in a high-consequence area goes in a separate file, `<chunk>.over-cut-review.tsv`, and waits for the over-cut review. `apply.mjs` runs only on the other files until the review clears them.
- `reason` is one line, plain words, under 160 characters.
