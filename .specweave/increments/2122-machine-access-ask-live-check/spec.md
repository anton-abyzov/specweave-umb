# Try the machine access ask between two real machines

## Problem

Increment 2121 (numbered 2089 until December 29, 2026) shipped the machine access ask in Persi 1.3.48 (PR #2171, merge `de6d7de8ed`, published December 28, 2026). It was proved by unit and integration tests, a headless fixture and four independent reviews. Nobody has tried it between two real machines. On December 28, 2026, linux-mini last ran 1.3.36 and m4 last ran 1.3.46, so neither could take part. The live check from 2121 was not run and is not verified.

## Scope

In: one real try of Ask, the ask notice, Not now and Allow… between two of Anton's machines that both run 1.3.48 or later, and a record of what happened. Out: changing who is trusted, renewal of access approved on the machine itself (2121 D-04 keeps the 30-day end), and any code change unless the try finds a defect (that gets its own increment).

## Acceptance Criteria

- [ ] AC-01: With both machines on 1.3.48 or later through their normal update, and the waiting machine's access ended, the waiting machine shows "Ask <machine>". After Ask, the other machine shows the ask within about 2 minutes with Allow… and Not now. Pressing Ask grants nothing by itself.
- [ ] AC-02: Not now hides that machine's ask for an hour. Allow… runs the existing Allow with its confirmation, and afterwards the waiting machine can start work there and the ask is gone on both machines.

## Approach

Wait for both machines to update by themselves. A person at each machine does the steps: this grants real access, so an agent does not run it. Record the versions, times, screenshots and the outcome in this increment's reports folder.

Risk: the try needs one machine's access to have ended. Do not end access on purpose without Anton's approval; use a pair whose access has run out by itself, or ask him first.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 The pair is linux-mini (waiting) and m4 (asked), the pair from 2121's report (reversible).
### Open
- D-02 (Anton) Which pair to use, and whether access may be ended on purpose for the try.

## Tasks

### T-01 Try Ask and Not now
- AC: AC-01, AC-02 | Files: [.specweave/increments/2122-machine-access-ask-live-check/reports] | Test: a person on each machine follows AC-01 and the Not now part of AC-02, with screenshots

### T-02 Try Allow…
- AC: AC-02 | Files: [.specweave/increments/2122-machine-access-ask-live-check/reports] | Test: a person on the asked machine presses Allow… and confirms; the waiting machine then starts one work item there
