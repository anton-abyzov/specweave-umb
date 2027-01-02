# Cap failed span cause and status text in the local trace file

## Problem

On December 15, 2026 the installed 1.1.88 on m4 wrote 6.9 MB of trace a minute in a busy half hour, against the 2 MB target from 1305 AC-04. Nearly all of it came from 23 failed `relay.connection.attempt` spans of about 456 KB each, almost entirely one exception message from a remote environment that was unavailable (1470 `reports/measurements.md`).

The local trace sink always keeps failed spans (1305 AC-04), and it caps attribute strings at 500 characters. It does not cap a failed span's text: `formatTraceExit` writes `Cause.pretty(exit.cause)` in full for server spans, and `decodeStatus` copies an OTLP `status.message` in full for renderer spans. `relay.connection.attempt` runs in the window (`packages/client-runtime/src/connection/supervisor.ts:743`; `apps/server` does not import it), so those records reached `server.trace.ndjson` through the OTLP path.

Owner check, January 2, 2027: no open PR, spec or ledger covers this text. 1478 follow-up E-6 covers what the relay exporter (`relayTracing.ts`) sends off the machine, a privacy question. It is not the local file size, and it stays with its owner. The idle renderer from 1470 belongs to 1608, 2030 and 2035 (all completed) and is not in scope.

## Scope

In: a cap on failed and interrupted span text in the local trace file, for both record types, with tests and the operations doc. Out: relay export redaction (1478 E-6 and E-15), the idle renderer, and sampling rates.

## Acceptance Criteria

- [ ] AC-01: A synthetic failed span with a 456 KB message writes an `effect-span` record under 16 KB, whose `exit.cause` keeps the first 8,000 characters and ends in `…[truncated N chars]`. The record is still written.
- [ ] AC-02: A synthetic failed renderer span with a 456 KB `status.message` decodes to a message of at most 8,000 characters plus the marker, and is still always kept by sampling. A short message is unchanged.
- [ ] AC-03: `docs/operations/observability.md` states the cap. The observability test file passes, lint and the shared typecheck pass, and the new tests fail before the fix.

## Approach

`packages/shared/src/observability.ts`: add `TRACE_FAILURE_TEXT_MAX_LENGTH` (8,000) and `truncateTraceFailureText`, and apply it in `formatTraceExit` (Failure and Interrupted) and `decodeStatus`. The head is kept because the error name, message and top frames come first in `Cause.pretty`. Rejected: dropping oversized failed spans, which would break 1305 AC-04. Rejected: reusing the 500-character attribute cap, which cuts most stacks below their first frame.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 cap → 8,000 characters, head kept, marker names the dropped count (reversible constant).
- D-02 separate ownership → relay export redaction stays with 1478 E-6; idle renderer stays with 2030/2035.
### Open
- none

## Tasks

### T-01 Cap failed span text and test it
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/observability.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/observability.test.ts, repositories/anton-abyzov/specwithcode/docs/operations/observability.md | Test: bash /Users/antonabyzov/.specwithcode/m4/scratch/2027-01-02-2152-trace-cap/red-green.sh

### T-02 PR and exact-head review
- AC: AC-01, AC-02, AC-03 | Files: .specweave/increments/2152-trace-error-text-cap/reports/red-green.md | Test: test -s .specweave/increments/2152-trace-error-text-cap/reports/red-green.md
