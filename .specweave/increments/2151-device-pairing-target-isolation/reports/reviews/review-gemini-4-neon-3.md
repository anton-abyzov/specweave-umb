<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=unknown depth=deep repo=repositories/anton-abyzov/specwithcode base=949feffa9afceb0dcc127c2a2a8d146030ad915d head=4b51d649e1b05fd2cd5157804ee81d7763d36914 at=2027-01-02T07:45:41.335Z -->
# Review: 2151 device approval isolation after rebase

Verdict: ship · risk: low · 10 files · 0 findings (0 critical, 0 high)

Reviewer context: new session. Gemini 4 Neon on Antigravity. This is the redacted record of the independent read-only review of [PR #2294](https://github.com/anton-abyzov/persi/pull/2294). The reviewer inspected source and test evidence without running tests.

- Reviewed commit `4b51d649e1b05fd2cd5157804ee81d7763d36914`
- Base commit `949feffa9afceb0dcc127c2a2a8d146030ad915d`
- Previous reviewed commit `444dc80b60e4bd426e9f6c44bcba3827f206cab2`

## Review findings

None. The reviewer verified that all nine files outside `CHANGELOG.md` match the prior reviewed patch byte for byte and that the changelog retains both upstream entries and the approval entry exactly once.

The reviewer confirmed the following against the rebased source. Web paths start at `apps/web/src`.

- In `components/devices/approvalPresentation.ts:9-30` and `components/devices/ConnectDeviceHosts.tsx:317-335`, the helper takes the primary facts type. It checks target kind, ID, loopback, desktop-managed source and exact endpoint. Disconnected, unsupported and self-waiting primaries cannot open a prompt.
- **Completed notices remain available on browser primaries.** In `components/devices/ConnectDeviceHosts.tsx:101-129,331-334,535-546,576-592`, a remote primary has a dedicated notice reader. The remote iteration excludes it. The reader announces new completions without storing a prompt list or registering a mutation refresh. `components/devices/ConnectDeviceHosts.test.tsx:650-656` observes the notice with no prompt.
- In `components/devices/ConnectDeviceViews.tsx:114-156`, loss of focus or unmount before an inline error appears triggers a persistent failure notification without the input. Another attempt clears the notification. In `components/devices/ConnectDeviceHosts.tsx:131-139,256-265`, losing a write response and the follow-up read clears the stale list and reports uncertainty on both hosts without resubmission.
- In `components/devices/ConnectDeviceHosts.tsx:193-213`, losing desktop notification ownership clears the prompt. Acquiring ownership triggers a fresh read. Cleanup removes the listener.
- In `components/devices/ConnectDeviceViews.tsx:139-156,220,238-252,311-344`, the action key serializes submissions and dismissals across mounted forms for that host in the renderer. `components/devices/ConnectDeviceHosts.tsx:96,144-189,379-401` refreshes those views after writes and scopes Later to the displayed requests.
- The reviewer checked per-machine trust and retry against `apps/server/src/fleet/ConnectDeviceTrust.test.ts:46,79-116` and `apps/android/transport/src/test/kotlin/com/specwithcode/transport/ConnectDevicesTest.kt:188-205`. Server authorization and account display remain intact. Evidence for both revisions used synthetic inputs and masked fields.

## Non-blocking observations

The optional desktop notification listener at `components/devices/ConnectDeviceHosts.tsx:196` does not catch an exception thrown during registration. The message `Could not confirm the answer from {machine}.` falls back to English in other locales. The reviewer classified both as nits, with no requested changes.

## Author verification

I confirmed both observations in source, checked the bridge implementation, compared the recorded base and head with Git, reran the blob comparison, and checked all seven focused regression results. The review covers the rebased product commit. The previous full-suite run and the old CI proofs cover only their original commit.
