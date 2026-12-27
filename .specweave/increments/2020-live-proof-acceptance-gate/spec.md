# Live-proof acceptance criteria cannot close unproven

## Problem

Increment 1958 (remote unlock of a locked Mac) completed on December 19, 2026. Its paired proof never happened: no one unlocked m1 from M5. When the owner first needed the feature, on December 22, it did not work: "It's a problem in SpecWeave, and it's a problem in the Persi application" (Anton, December 24, 2026).

1958's acceptance criteria passed for three reasons:

- `AC-83` was written so that it passes with a recorded "proof limit". Its T-13 test greps the report for that phrase.
- `deriveAcStatus` marks an AC met when its checkbox is ticked or its tasks are done (`repositories/anton-abyzov/specweave/src/core/tasks/verify-runner.ts:121-135`, `:127`).
- `specweave complete` has no status between "active" and "completed" for work that has shipped but still waits on a person to prove it on real devices.

The skills say that owner sign-off belongs in the closure gate (`skills/sw-done/SKILL.md:26-27`), but the gate has no such check.

Research: `.specweave/increments/2019-locked-mac-ready-while-away/reports/research-design.md` §3 and `research-critique.md` (a)5.

## Scope

**In:**

- A `[live]` tag on an AC.
- A `live-proof` ledger event and the `specweave ac prove` command.
- A non-closing AC status, `awaiting-proof`, checked before the checkbox shortcut.
- An increment status, `shipped_awaiting_proof`, with a generated proof task.
- A lint rule for deferred-proof wording.
- Status and doctor listings.
- Skill and documentation updates.

**Out:**

- Signed proof artifacts from devices.
- Reminders sent outside SpecWeave.

## Acceptance Criteria

- [ ] AC-01: `- [ ] AC-NN [live]: ...` parses, and the flag survives AC regrouping and renumbering.
- [ ] AC-02: `specweave verify` reports an AC that is `[live]` and has no `live-proof` event as `awaiting-proof`, never `met`. This holds even when its checkbox is ticked and all its tasks are done.
- [ ] AC-03: `specweave ac prove <increment> AC-NN` writes a `live-proof` ledger event. The event requires `--observed-by`, `--observed-at`, `--devices`, `--evidence` (an existing file in the increment) and `--words` (the person's own words). It refuses a missing field and an evidence path outside the increment.
- [ ] AC-04: `specweave complete` on an increment with any AC in `awaiting-proof` does not set `completed`.
  - With `--ship-pending-proof`, it sets `shipped_awaiting_proof`, appends a `T-PROOF-AC-NN` task that lists the steps, and prints them.
  - Without the flag, it exits non-zero and names the ACs.
  - A later `live-proof` event followed by `complete` finishes the increment.
- [ ] AC-05: `specweave status` and `specweave doctor` list increments in `shipped_awaiting_proof` with their age and their open proof ACs. The status counts as active, so `task next` and `pickup` still find the T-PROOF tasks.
- [ ] AC-06: An AC matching any of the five deferred-proof phrases below without a `[live]` tag is a lint error (`deferred-proof-ac`). verify reports it.
  The phrases are "proof limit", "until then", "remains open", "not demonstrated" and "unverified".
- [ ] AC-07: The sw-increment and sw-done skills, and their copies in `plugins/specweave/skills/`, say two things. An outcome that only a person on real devices can observe is an AC tagged `[live]`. At least one AC restates the owner's goal in their own words. The docs no longer say that the closure gate checks owner sign-off.

## Approach

All paths are in `repositories/anton-abyzov/specweave`:

- **Parsing:** `src/generators/spec/task-parser.ts`, plus the AC parser in `src/core/tasks/verify-runner.ts` (`AcEntry.proof`).
- **Ledger event:** `src/core/tasks/ledger.ts`, with `AcEventType` and required fields modelled on `ACCEPT_SKIP_FIELDS`.
- **Status:**
  - `src/core/tasks/accepted-skip.ts`: the `awaiting-proof` acceptance value, which `acCloses` treats as not closing.
  - `deriveAcStatus`: the live check comes before the checkbox shortcut at `:127`.
- **Gate:**
  - `src/core/tasks/closure-gate.ts`.
  - `src/core/types/increment-metadata.ts`: the enum, the transitions and `pendingProof`.
  - `src/core/increment/status-commands.ts`: `completeIncrement`.
  - `src/core/tasks/resolve-increment.ts`: adds `shipped_awaiting_proof` to `ACTIVE_STATUSES`.
- **CLI:** `src/cli/commands/ac.ts` (`prove`), `src/cli/commands/status.ts`, `src/cli/commands/doctor.ts`.
- **Lint:** `src/core/tasks/spec-ac-lint.ts`.

The change is additive: an increment without `[live]` ACs behaves exactly as before.

## Decisions

### Asked

- D-01: SpecWeave must not report work as done while its owner-observed outcome is unproven (Anton, December 24, 2026).

### Defaulted (change any before sw-do)

- D-02: `--ship-pending-proof` is opt-in. Without it, `complete` refuses.
- D-03: Proof words are typed by the person or quoted from their message. An agent can still type them, so the evidence file must be a device receipt, such as an audit entry or a screenshot, not prose.

### Open

- none

## Tasks

### T-01 Parse the [live] tag and keep it through regrouping
- AC: AC-01 | Files: repositories/anton-abyzov/specweave/src/generators/spec/task-parser.ts, repositories/anton-abyzov/specweave/src/core/tasks/verify-runner.ts, repositories/anton-abyzov/specweave/tests/unit/core/tasks/live-proof-parse.test.ts | Test: npm --prefix repositories/anton-abyzov/specweave run test:unit:fast -- live-proof-parse

### T-02 awaiting-proof status ahead of the checkbox shortcut
- AC: AC-02 | Files: repositories/anton-abyzov/specweave/src/core/tasks/verify-runner.ts, repositories/anton-abyzov/specweave/src/core/tasks/accepted-skip.ts, repositories/anton-abyzov/specweave/tests/unit/core/tasks/live-proof-status.test.ts | Test: npm --prefix repositories/anton-abyzov/specweave run test:unit:fast -- live-proof-status

### T-03 live-proof ledger event and specweave ac prove
- AC: AC-03 | Files: repositories/anton-abyzov/specweave/src/core/session/handoff-report.ts, repositories/anton-abyzov/specweave/src/core/tasks/ledger.ts, repositories/anton-abyzov/specweave/src/cli/commands/ac.ts, repositories/anton-abyzov/specweave/tests/unit/cli/ac-prove.test.ts, repositories/anton-abyzov/specweave/bin/specweave.js, repositories/anton-abyzov/specweave/scripts/completions/specweave.bash, repositories/anton-abyzov/specweave/scripts/completions/specweave.fish, repositories/anton-abyzov/specweave/scripts/completions/specweave.zsh | Test: npm --prefix repositories/anton-abyzov/specweave run test:unit:fast -- ac-prove

### T-04 complete gate and shipped_awaiting_proof
- AC: AC-04, AC-05 | Files: repositories/anton-abyzov/specweave/tests/unit/increment/planning-status.test.ts, repositories/anton-abyzov/specweave/src/core/increment/completion-validator.ts, repositories/anton-abyzov/specweave/src/core/session/pickup.ts, repositories/anton-abyzov/specweave/src/cli/commands/task.ts, repositories/anton-abyzov/specweave/src/core/tasks/closure-gate.ts, repositories/anton-abyzov/specweave/src/core/types/increment-metadata.ts, repositories/anton-abyzov/specweave/src/core/increment/status-commands.ts, repositories/anton-abyzov/specweave/src/core/tasks/resolve-increment.ts, repositories/anton-abyzov/specweave/src/cli/commands/status.ts, repositories/anton-abyzov/specweave/src/cli/commands/doctor.ts, repositories/anton-abyzov/specweave/tests/unit/core/increment/ship-pending-proof.test.ts, repositories/anton-abyzov/specweave/src/cli/commands/complete.ts, repositories/anton-abyzov/specweave/src/core/tasks/task-id.ts, repositories/anton-abyzov/specweave/src/core/tasks/live-proof.ts, repositories/anton-abyzov/specweave/src/core/increment/metadata-manager.ts | Test: npm --prefix repositories/anton-abyzov/specweave run test:unit:fast -- ship-pending-proof

### T-05 deferred-proof lint
- AC: AC-06 | Files: repositories/anton-abyzov/specweave/src/core/tasks/spec-ac-lint.ts, repositories/anton-abyzov/specweave/tests/unit/core/tasks/deferred-proof-lint.test.ts, repositories/anton-abyzov/specweave/src/core/tasks/verify-runner.ts, repositories/anton-abyzov/specweave/src/cli/commands/verify.ts | Test: npm --prefix repositories/anton-abyzov/specweave run test:unit:fast -- deferred-proof-lint

### T-06 Skills and docs
- AC: AC-07 | Files: repositories/anton-abyzov/specweave/README.md, repositories/anton-abyzov/specweave/skills/sw-increment/SKILL.md, repositories/anton-abyzov/specweave/skills/sw-done/SKILL.md, repositories/anton-abyzov/specweave/plugins/specweave/skills/increment/SKILL.md, repositories/anton-abyzov/specweave/plugins/specweave/skills/done/SKILL.md | Test: npm --prefix repositories/anton-abyzov/specweave run lint:skills
