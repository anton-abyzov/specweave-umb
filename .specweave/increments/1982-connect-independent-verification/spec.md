# Enforce independent verification across Persi Connect machines

## Problem

An account sign-in, a proof-bound key, a device approval and a renewable worker grant answer different questions. None records an independent human verification covering the intended device and destination. A working route alone cannot establish that the owner supplied that factor.

## Scope

Protect the owner's opt-in Connect account and destinations. Keep existing device, principal and scope checks. Include enrollment, relay issuance, open sessions, screen, terminal, files, worker grants, renewal and recovery. Exclude other accounts, paid products, email resets, live attack simulations and unattended changes to deployed authentication.

## Acceptance Criteria

- [ ] AC-01: The operator can distinguish reachable, unavailable, enrolled and independently enforced states without exposing credential material.
- [ ] AC-02: An account sign-in or approved device alone cannot authorize a protected machine. Independent approval is bound to the account, destination, exact proof key, purpose and validity period. Incorrect, missing and expired evidence is refused.
- [ ] AC-03: The protected relay refuses unverified linking, registration, recovery, token exchanges and connections, including earlier tokens. Other accounts retain their behavior.
- [ ] AC-04: A protected destination enforces the same condition for sessions, including prior credentials, websocket tickets, screen, terminal, file and agent access, approval and renewal. A local owner and recovery path remain available.
- [ ] AC-05: Enrollment requires a native independent check and tested recovery. A user with only email or Google cannot replace the factor. No machine is reported enforced until observed with a trusted route and evidence of enforcement.

## Approach

Record supported status observations first. Use the existing signed Connect identity, device approvals and DPoP proof. Add a separate, bounded authorization of keys using an OS-protected signing key and an independent recovery key. Pin the verifiers outside the account. Verify using standard platform libraries at the relay and destination. Keep deployment separate from opt-in. Check positive and negative paths using private fixtures, then run the required independent review and CI. Do not enable a live gate before verifying the owner and recovery paths.

## Decisions

### Asked

- D-01 The owner requested independent verification for every Connect machine, no paid usage, no email-only recovery and no change for other customers.

### Defaulted

- D-02 Use the native macOS Secure Enclave prompt for the owner's independent approval. A separate enrolled signer supports recovery. Destination verification also runs on Windows and Linux.
- D-03 Keep per-machine approvals. Do not automatically trust any current credential. An unavailable machine stays unverified.

### Open

- none

## Review

- Reviewer: google (gemini-4-neon)
- Depth: deep
- Required: yes

## Tasks

### T-01 Check effective state and scope
- AC: AC-01 | Files: .specweave/increments/1982-connect-independent-verification/reports/verification.md | Test: /Applications/Persi.app/Contents/Resources/cli/persi fleet list

### T-02 Enforce scoped independent verification
- AC: AC-02, AC-03, AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/packages/shared/package.json, repositories/anton-abyzov/specwithcode/packages/shared/src/connectVerification.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/connectVerification.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/ConnectVerification.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/ConnectVerification.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/EnvironmentAuth.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/SessionStore.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/workerGrantRenewal.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/ConnectDeviceTrust.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cloud/CloudLink.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/Config.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/worker.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/http/Api.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/http/Api.test.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/admin/ConnectAdmin.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/environments/EnvironmentLinker.ts, repositories/anton-abyzov/specwithcode/.github/workflows/deploy-relay.yml, repositories/anton-abyzov/specwithcode/scripts/connect/verify-owner.swift, repositories/anton-abyzov/specwithcode/docs/operations/connect-verification.md | Test: node node_modules/vite-plus/bin/vp test run packages/shared/src/connectVerification.test.ts apps/server/src/auth/ConnectVerification.test.ts apps/server/src/auth/workerGrantRenewal.test.ts infra/relay/src/http/Api.test.ts

### T-03 Verify activation per destination
- AC: AC-01, AC-05 | Files: .specweave/increments/1982-connect-independent-verification/reports/rollout.md | Test: /Applications/Persi.app/Contents/Resources/cli/persi fleet list

### T-04 Report the destination gate and verify tunnel recovery
- AC: AC-01, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/cli/connect.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cli/connect.test.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/environments/EnvironmentTunnelRecovery.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/environments/EnvironmentLinker.test.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/admin/ConnectAdmin.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/ConnectDeviceTrust.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/cli/connect.test.ts infra/relay/src/environments/EnvironmentLinker.test.ts infra/relay/src/admin/ConnectAdmin.test.ts apps/server/src/fleet/ConnectDeviceTrust.test.ts

### T-05 Surface current verification state through supported fleet tools
- AC: AC-01, AC-05 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/orchestratorMcp.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/machineProbeFacts.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/RemoteWorkers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/RemoteWorkers.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/orchestrator/handlers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/machines/handlers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cloud/environmentKeys.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/fleet/RemoteWorkers.test.ts apps/server/src/cloud/environmentKeys.test.ts

### T-06 Cover the HTTP boundary and earlier file credentials
- AC: AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/infra/relay/src/http/PhoneRemovalApi.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/deviceBoundTransfers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/ConnectVerification.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/ConnectDeviceTrust.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cloud/environmentKeys.test.ts | Test: node node_modules/vite-plus/bin/vp test run infra/relay/src/http/PhoneRemovalApi.test.ts apps/server/src/auth/ConnectVerification.test.ts apps/server/src/auth/deviceApproval.test.ts apps/server/src/assets/AssetAccess.test.ts apps/server/src/assets/AttachmentUpload.test.ts apps/server/src/fleet/MachineHandoffFolderCopy.test.ts apps/server/src/cloud/environmentKeys.test.ts

### T-07 Distinguish an independent verification challenge and expose the relay state
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/infra/relay/src/Config.test.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/http/Api.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/http/PhoneRemovalApi.test.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/relay.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/relay/managedRelay.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/relay/managedRelay.test.ts | Test: node node_modules/vite-plus/bin/vp test run infra/relay/src/Config.test.ts infra/relay/src/http/Api.test.ts infra/relay/src/http/PhoneRemovalApi.test.ts packages/client-runtime/src/relay/managedRelay.test.ts

### T-08 Keep fresh fleet probes within the machine tool prompt budget
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/orchestratorMcp.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/machines/tools.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/mcp/promptSize.test.ts apps/server/src/mcp/toolkits/machines/handlers.test.ts

### T-09 Bind verified worker and owner file transfers to current authority
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/auth/SessionStore.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/ConnectVerification.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/RpcAuthorization.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/ConnectVerification.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/ConnectDeviceTrust.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/deviceBoundTransfers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/MachineHandoff.ts, repositories/anton-abyzov/specwithcode/apps/server/src/ws.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/auth/ConnectVerification.test.ts apps/server/src/auth/RpcAuthorization.test.ts apps/server/src/fleet/MachineHandoffFolderCopy.test.ts apps/server/src/assets/AssetAccess.test.ts apps/server/src/assets/AttachmentUpload.test.ts

### T-10 Recheck signed bundle and snapshot views on every access
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/shareBundles/BundleViewHttp.ts, repositories/anton-abyzov/specwithcode/apps/server/src/shareBundles/BundleViewHttp.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/shareBundles/BundleRpc.ts, repositories/anton-abyzov/specwithcode/apps/server/src/artifactSnapshots/SnapshotViewHttp.ts, repositories/anton-abyzov/specwithcode/apps/server/src/artifactSnapshots/SnapshotViewHttp.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/artifactSnapshots/SnapshotRpc.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/deviceBoundTransfers.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/shareBundles/BundleViewHttp.test.ts apps/server/src/artifactSnapshots/SnapshotViewHttp.test.ts apps/server/src/shareBundles/BundleRpc.test.ts apps/server/src/artifactSnapshots/SnapshotRpc.test.ts

### T-11 Check the selected environment on relay connect and status and report unlink restrictions
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/infra/relay/src/http/Api.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/http/PhoneRemovalApi.test.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/relay/managedRelay.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/relay/managedRelay.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cli/connect.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cli/connect.test.ts, repositories/anton-abyzov/specwithcode/docs/operations/connect-verification.md, repositories/anton-abyzov/specwithcode/apps/server/src/cloud/relayResponse.ts | Test: node node_modules/vite-plus/bin/vp test run infra/relay/src/http/Api.test.ts infra/relay/src/http/PhoneRemovalApi.test.ts packages/client-runtime/src/relay/managedRelay.test.ts apps/server/src/cli/connect.test.ts

### T-12 Keep invalid opt-in blocked and preflight credential issuance before redemption
- AC: AC-02, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/auth/ConnectVerification.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/ConnectVerification.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/EnvironmentAuth.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/SessionStore.ts, repositories/anton-abyzov/specwithcode/apps/server/src/studioFleetHttp.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/PairingGrantStore.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/http.ts, repositories/anton-abyzov/specwithcode/apps/server/src/studioFleetRedeem.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/McpOAuth.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/auth/ConnectVerification.test.ts apps/server/src/auth/EnvironmentAuth.test.ts apps/server/src/auth/http.test.ts apps/server/src/studioFleetRedeem.test.ts apps/server/src/auth/PairingGrantStore.test.ts apps/server/src/auth/McpOAuth.test.ts
