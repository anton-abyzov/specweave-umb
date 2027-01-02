# 2154 Live Verification Evidence

Date: January 2, 2027
Release: Persi `v1.3.62` (urgent release workflow run `53292320222`, https://github.com/anton-abyzov/persi/actions/runs/53292320222)

## Merged PRs and Commits

- Primary PR: `anton-abyzov/persi#2302` (https://github.com/anton-abyzov/persi/pull/2302), squash-merged to `main` as `9b9d85d2563b3ef5c8877e79f6c7d200a4328553`. PR CI: 39/39 checks passed.
- Follow-up PR (macOS sandbox missing-command mapping): `anton-abyzov/persi#2305` (https://github.com/anton-abyzov/persi/pull/2305), squash-merged to `main` as `2641240642`. PR CI: 38/38 checks passed.
- Release confirmation:
  - `bash scripts/release/request-release.sh --released 9b9d85d256` -> `9b9d85d256 is released in v1.3.62`
  - `bash scripts/release/request-release.sh --released 2641240642` -> `2641240642 is released in v1.3.62`

## Independent Security Reviews

- Gemini 4 Neon: 4 rounds (`reports/reviews/review-gemini-4-neon-1.md` through `review-gemini-4-neon-4.md`).
- Claude Opus 5.5 (independent cross-family): 2 rounds (`reports/reviews/review-claude-opus-5-5-2.md`, `review-claude-opus-5-5-3.md`), final verdict `ship` at `eb0fb62286e4` (0 critical, 0 high, 1 medium non-blocking follow-up, 2 low non-blocking follow-ups), recorded in `ledger.jsonl`.

## Local Gate Summary

- `vp fmt` clean, `vp lint` 0 warnings / 0 errors.
- `bash scripts/studio-verify/typecheck-gate.sh --package apps/server` passed.
- `node scripts/studio-guardrails/check.mjs` passed.
- Targeted security and provider test suites passed across `T-01` through `T-06` and `#2305` (including `AgentSandbox.test.ts`, `AntigravityDriver.test.ts`, `AcpRegistryAdapterV2.test.ts`, `GrokAdapterV2.test.ts`, and `apps/server/src/provider/acp/` 46/46 files, 778/778 tests).

## Live Verification on M5 (Published Notarized `v1.3.62` Artifact)

Verified against the published GitHub Release `v1.3.62` artifacts (`Persi-1.3.62-arm64.zip`, `studio-1.3.62-8b886c204de1.tar.gz`, `SHA256SUMS`) in an isolated scratch `--base-dir` (`~/.specwithcode/m4/scratch/2027-01-02-verify-2154`, cleaned up after verification) without disrupting the active M5 Persi desktop app (`1.3.59`):

- Artifact integrity: `SHA256SUMS` verified OK; `CFBundleShortVersionString = 1.3.62`; `codesign --verify --deep --strict` passed; `spctl -a -t exec -vv` accepted (`source=Notarized Developer ID`, `Developer ID Application: EasyChamp, Inc. (NMCB2JZ7QG)`).
- Health check: `{"ok":true}` on ephemeral loopback port.
- AC-01: `persi auth mcp-token create` from a Persi thread shell refused (exit 1, owner-terminal-only error).
- Benign MCP token call: minted inert `scoped-auto` (`--access auto --project proj-allow-1`, `allowFleet: false`) and `unbound-full` (`--access full-access`); `studio_environment_read` returned HTTP 200 with `serverVersion: "1.3.62"`.
- AC-03: `studio_machine_list` with `scoped-auto` refused (`capability_denied`, fleet access disabled by default); `studio_project_read` for `proj-other-2` refused (`capability_denied`, outside allowed projects).
- AC-02 and AC-04: `schedule_task` with `check: { command: "echo inert" }` on manual and webhook schedules refused (`capability_denied`, outside MCP clients cannot configure a routine shell check).
- AC-05 audit log: `<baseDir>/userdata/mcp-audit.jsonl` created with mode `600`, structured JSONL entries (`ts, tool, callerKind, sessionId, label, threadId, projectId, access, outcome, code, durationMs`), zero raw tokens leaked.
- AC-05 macOS sandbox: `/usr/bin/sandbox-exec` kernel-denied reading an inert canary file in `<baseDir>/userdata/secrets/inert-canary.txt` (exit 1, `Operation not permitted`).

## Live Verification on Second Linked Machine (`minisforum`, Linux x64)

Updated idle `minisforum` (`linux-mini`, `dd2fc230-5af3-44e7-9599-b4b8471cf23c`, `activeRuns: 0`) via `persi fleet update minisforum --version 1.3.62 --no-hold --json` -> confirmed live `serverVersion: "1.3.62"`, `installedVersion: "1.3.62"`, `installFinalized: true`, `transport: "connect"`.

Executed a benign remote thread launch over Connect via `studio_thread_launch` (`threadId: mcp:4624b695-e7c1-4b21-8c57-59a5974ca534`, `runtimeMode: "auto"`, `increment: "none"`, `reportBack: true`):

- `studio_environment_read`: `serverVersion: "1.3.62"`, `environmentId: "dd2fc230-5af3-44e7-9599-b4b8471cf23c"`.
- Audit log: `/home/anton/.specwithcode/minisforum/userdata/mcp-audit.jsonl` present with mode `600`, 9 JSONL lines including `studio_thread_wait` (`ok`) and `studio_environment_read` (`ok`).
- Linux `bwrap` sandbox: `SPECWEAVE_AGENT_SANDBOX_ACTIVE=1`; active `userdata/secrets` directory masked/empty inside the thread shell.
- Thread-shell token mint: `persi auth mcp-token create` blocked inside the thread shell (exit 1, `LiveServiceCredentialError` with masked `userdata/secrets/local-cli-credential.bin`).

## Remaining Machine Rollout Status

- M5 desktop app is still running `1.3.59` because this thread runs inside it; restart Persi on M5 to finish switching the local desktop app to `1.3.62`.
- `anton-s-macbook-pro` (`m3`) has `1.3.62` downloaded and queued via `--no-hold` (`waiting-for-quiet`).
