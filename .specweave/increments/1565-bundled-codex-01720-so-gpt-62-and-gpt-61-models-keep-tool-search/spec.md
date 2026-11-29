# Bundled Codex 0.172.0 so GPT-6.2 and GPT-6.1 models keep tool search

## Problem

On M5 every managed Codex run on `gpt-6.2-astra` fails within about 2 minutes with `stream disconnected before completion: Incomplete response returned, reason: max_output_tokens`, `gpt-6.2-sol` is refused as "at capacity", and `gpt-6.1-sol` fails with the same error or a 400 after a compaction loop. The bundled Codex `0.156.1` does not know these models, so it turns off tool search and inlines every connector tool: about 450,000 input tokens per request. Codex `0.172.0` knows them and sends about 19,000. Evidence: `reports/m5-codex-astra-diagnosis.md`.

## Scope

In: pin the managed Codex install to the official `0.172.0` packages for all six targets, keep the adapter tests green, ship it in an app release. Out: changing how the app lists models, turning off ChatGPT connectors, the Codex app on the owner's own install.

## Acceptance Criteria

- [ ] AC-01: `apps/server/src/provider/CodexInstallation.ts` pins `0.172.0` for darwin, linux and win32 on arm64 and x64, with the sha256 and byte size of each official `codex-package-<target>.tar.gz`.
- [ ] AC-02: The server's Codex tests pass with the new pin, and Codex `0.172.0` app-server starts and completes a tool-using turn with the app's managed launch arguments.
- [ ] AC-03: After the release is installed on M5, a `gpt-6.2-astra` thread in the app completes a tool call without `max_output_tokens`.

## Approach

Change the `RELEASES` table in `CodexInstallation.ts` and any test or fixture that asserts the pinned version. The package layout is unchanged (`layoutVersion: 1`, `entrypoint: bin/codex`). Rejected: `features.apps=false` in the managed launch arguments, which also shrinks requests on 0.156.1 but takes away the owner's ChatGPT connectors and still leaves the 6.2 models without their metadata. Risk: 16 minor versions of app-server protocol change; the adapter tests and a live app-server turn cover it.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01: Upgrade the pin rather than disable connectors (reversible).
### Open
- none

## Tasks

### T-01 Pin Codex 0.172.0
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/provider/CodexInstallation.ts | Test: npx vitest run src/provider/CodexInstallation (from apps/server)

### T-02 Release and check on M5
- AC: AC-03 | Files: none | Test: an Astra thread on M5 completes a tool call
