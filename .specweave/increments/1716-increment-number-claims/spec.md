# 1716 Increment numbers never collide across machines

## Problem

Every machine picks `max+1` from its own disk. `existingNumbers` in `src/core/increment/number-reservation.ts:48-70` reads only working-tree folders across linked worktrees and the local `wx` tickets. It never reads HEAD, `refs/remotes/*` or the remote, and its header says this independence is intentional.

The time between allocating a number and pushing it has a median of 62 minutes and a 90th percentile of about 7 days, so machines keep picking the same numbers. On December 8, 2026, m4 held 1558 and 1691 as uncommitted folders while origin got different 1558 and 1691 folders. The umbrella pre-commit hook scans the whole working tree, so one stray folder blocked every commit. About 30 increments have been renumbered by hand since November 10, and two of those renumbers collided again because their targets were picked the same stale way.

The full design is in `reports/design.md`: root cause with file:line, three designs, two judges and the synthesis.

## Scope

In:

- Phase 1, offline: allocation also reads the folders in HEAD and in `refs/remotes/*`.
- Phase 1: a staged-only duplicate hook.
- Phase 1: `specweave renumber` and `fix-duplicates`, with `previousIds` alias lookup and a post-merge self-heal hook.
- Phase 2, opt-in: atomic remote claim refs (`refs/specweave/ids/<rootKey>/NNNN`) with a pending offline mode and a pre-push gate.
- Umbrella side: hook delegate, `umb-sync-main.sh` heal step and agent rules.

Out:

- The Board keying on uuid (follow-up).
- Changing the `NNNN-slug` id format.

## Acceptance Criteria

- [ ] AC-01: A commit that stages only unrelated files succeeds while an untracked `.specweave/increments/1558-x` duplicates a tracked `1558-y`. The hook warns and exits 0.
- [ ] AC-02: A commit that stages a new increment folder whose number already exists in HEAD or in the last-fetched `refs/remotes/origin/*` exits 1 and names both folders.
- [ ] AC-03: After clone B fetches a commit from clone A that adds 1716, `create-increment` in B returns 1717 with no network call.
- [ ] AC-04: With `increment.numbering.remoteClaim` on, two clones sharing a `file://` bare remote run `create-increment` concurrently 20 times each. They get 40 distinct numbers, each with exactly one claim ref whose uuid matches its metadata.
- [ ] AC-05: With the remote unreachable, `create-increment` returns within `timeoutMs + 1 s` with the claim `pending`. `specweave ids sync` later promotes it, or renumbers it if the number was taken, and pre-push rejects the increment until then. An auth or protected-ref rejection stays `pending` and never bumps the number.
- [ ] AC-06: Replaying the December 8 case (local untracked 1558-a and 1691-c, then a sync brings in upstream 1558-b and 1691-d) leaves no duplicate after `umb-sync-main.sh`. The local folders get new numbers, recorded in `previousIds`, and the old id still resolves in `specweave task` and `verify`.
- [ ] AC-07: `specweave renumber` picks the winner deterministically, renumbers only folders that are local to this machine, picks its target through the same allocator and defers (exit 2) while a work session or a fresh ledger claim holds the loser.
- [ ] AC-08: The umbrella's own hook delegates to `specweave duplicates --staged`. The agent rules say to create increments only with `create-increment`, push a new increment in the same turn and renumber only with `specweave renumber`.

## Approach

The winner is the remote-atomic claim design, with grafts from the other two. The full change list is in `reports/design.md` section 3. In order:

1. Add `collisionKey` and `findCollisions` to `duplicate-detector.ts`. The key is suffix-aware, so `0657` and `0657E` are not duplicates, and the scan covers `_backlog`.
2. Add a `duplicates --staged` command.
3. Make `existingNumbers` take the union with `ls-tree` of HEAD and `refs/remotes/*`.
4. Add `renumber.ts`, the `renumber` and `fix-duplicates` commands, `previousIds` fallback in the id resolvers, and post-merge and post-rewrite hook templates.
5. Phase 2: add `remote-claim.ts` (list, build a parentless claim commit with pinned dates, atomic push with an empty lease, classify errors), a claim and retry loop in `reserveIncrement`, ticket v2, `ids sync` and `ids migrate`, and a pre-push gate. Every git call has a timeout, `GIT_TERMINAL_PROMPT=0` and BatchMode ssh.
6. Umbrella: hook delegate, a `renumber --fix-duplicates --local-losers` step after the reset in `umb-sync-main.sh`, and agent rules.

Rejected: claim commits on main (noise, conflicts with branch protection), heal-only (no arbiter; 1558 was private for 7 days), per-machine strides, ULID folder names, and a CI bot that assigns numbers.

## Decisions

### Asked
- D-01 Fix the collisions and improve the algorithm → yes, with the recommended design (user, December 8, 2026)
### Defaulted (change any before sw-do)
- D-02 Remote claims ship opt-in (`remoteClaim: "off"` by default; the umbrella sets `"auto"`) → reversible
- D-03 The committed folder keeps the number and the local or uncommitted one moves, as in the December 1 rule → reversible
- D-04 The pre-push gate refuses a pending or lost increment, and claims one an older CLI made (no local ticket) at push time, so the rollout never blocks a push of legacy work → reversible
- D-05 The umbrella hook runs the malware scan when present; it fails closed only where `git config umb.requireMalwareScan true` is set (m4), so machines without the scanner can still commit → reversible
- D-06 The behind-origin guard keeps refusing a stale `main` (design 5 suggested a warning); its self-test covers it → reversible
### Open
- none

## Tasks

### T-01 Staged-only duplicate check and collision key
- AC: AC-01, AC-02 | Files: src/core/increment/duplicate-detector.ts, src/cli/commands/duplicates.ts, src/templates/git-hooks/pre-commit.template, tests/unit/increment-identity/ | Test: npx vitest run tests/unit/increment-identity

### T-02 Allocation reads HEAD and remote-tracking trees
- AC: AC-03 | Files: src/core/increment/number-reservation.ts, tests/unit/increment-identity/reservation.test.ts | Test: npx vitest run tests/unit/increment-identity/reservation.test.ts

### T-03 Renumber, fix-duplicates, aliases and self-heal hooks
- AC: AC-06, AC-07 | Files: src/core/increment/renumber.ts, src/cli/commands/renumber.ts, src/utils/resolve-increment-id.ts, src/utils/increment-id-validator.ts, src/templates/git-hooks/, src/cli/helpers/init/git-hooks-installer.ts | Test: npx vitest run tests/unit/increment-identity

### T-04 Remote claim refs with pending mode and pre-push gate
- AC: AC-04, AC-05 | Files: src/core/increment/remote-claim.ts, src/core/increment/number-reservation.ts, src/cli/commands/ids.ts, src/templates/git-hooks/pre-push.template | Test: npx vitest run tests/unit/increment-identity

### T-05 Umbrella hook, sync heal step and agent rules
- AC: AC-06, AC-08 | Files: scripts/umb-sync-main.sh, scripts/hooks/umb-pre-commit, CLAUDE.md, AGENTS.md, .specweave/config.json | Test: bash scripts/umb-sync-main.sh --self-test

### T-06 CLI registration and shell completions
- AC: AC-01, AC-06, AC-08 | Files: bin/specweave.js, scripts/completions/ | Test: npm run build && node bin/specweave.js duplicates --probe && node bin/specweave.js renumber --probe

### T-07 Startup duplicate warning stays off stdout
- AC: AC-01, AC-06 | Files: bin/startup-check.js, tests/unit/increment-identity/ | Test: npx vitest run tests/unit/increment-identity

### T-08 Register ids, install the pre-push gate
- AC: AC-04, AC-05 | Files: bin/specweave.js, bin/startup-check.js, scripts/completions/, src/cli/helpers/init/git-hooks-installer.ts, tests/unit/increment-identity/ | Test: npm run build && node bin/specweave.js ids --probe && npx vitest run tests/unit/increment-identity

### T-09 Umbrella turns remote claims on
- AC: AC-05, AC-08 | Files: .specweave/config.json, scripts/hooks/umb-pre-commit, scripts/umb-sync-main.sh | Test: bash scripts/umb-sync-main.sh --self-test
