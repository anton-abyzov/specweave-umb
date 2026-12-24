# Usage shows one card per account with its email, and distinct quota rings

## Problem

Settings > Models > Usage shows Antigravity as `5 accounts pooled · 5 machines`: one card per machine (`m1`, `m4`, `M5`, `m3`, `linux-mini`), each with the pill `Google account` and no email. The owner says all five use one Google account. `studio_machine_list` reports `accountFingerprint: null` for Antigravity, Copilot, Muse and others on every machine, while Codex, Claude and Grok report one.

The rings repeat their labels (`Claude and GPT models` twice, `Gemini Models` twice) and the machines disagree: `m1`, `m4`, `m3` show 4 rings, `M5` and `linux-mini` show 3; `m1` reads 100% where `m4` and `m3` read 99%.

Evidence: `/Users/antonabyzov/.specwithcode/m4/userdata/attachments/project-coordinator-1332065e-795b-4f98-91c4-f114917e53f6-7f7494c0-1c51-4b57-a6ed-6aa1375f7287.png`. Root cause is filled in under Approach once the investigation ends.

## Scope

In: [what this increment ships]. Out: [what it does not include].

## Acceptance Criteria

- [ ] AC-01: [Specific, testable criterion]
- [ ] AC-02: [Specific, testable criterion]

## Approach

[Files that change, in order; key decisions; rejected alternatives; risks.]

## Decisions

### Asked
- [D-01 question → answer (user), or "none"]
### Defaulted (change any before sw-do)
- [D-02 decision → default (reversible), or "none"]
### Open
- none

## Tasks

### T-01 [First task]
- AC: AC-01 | Files: [src/file.ts, tests/e2e/file.test.ts] | Test: [command that checks AC-01 as a user would]

### T-02 [Second task]
- AC: AC-02 | Files: [src/other.ts] | Test: [command]
