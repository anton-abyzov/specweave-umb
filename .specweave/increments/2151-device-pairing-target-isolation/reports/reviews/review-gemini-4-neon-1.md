<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=unknown depth=deep repo=repositories/anton-abyzov/specwithcode base=02e6cbebe9b47d42d3bd998b0fdddef5dfb3278c head=7c809d2dbe92ce51bb221f9dc538f3a15cbc1bf3 at=2027-01-02T06:44:41.328Z -->
# Review: 2151 device approval isolation, Copilot round 1

Verdict: fix first · risk: high · 10 files · 5 findings (0 critical, 4 high)

Gemini 4 Neon High via Copilot reviewed `02e6cbebe9b47d42d3bd998b0fdddef5dfb3278c...7c809d2dbe92ce51bb221f9dc538f3a15cbc1bf3` in a separate read-only session. This is a redacted account of the returned findings. Paths below start at the web source directory. The responses describe author verification. They do not confer an independent ship verdict on a later commit.

## Findings and responses

1. **High.** In `components/devices/ConnectDeviceHosts.tsx:125-126,182-192,344-345` and `components/devices/ConnectDeviceViews.tsx:109-117`, submit an incorrect answer and switch focus before it resolves. The original form unmounts. A new form loses the refusal. Reproduced for Allow. Deny already reports an error outside the form. The fix retains an undelivered refusal in a machine-labelled notice without retaining the entered value or reopening a hidden dialog.
2. **High.** In `components/devices/ConnectDeviceHosts.tsx:131-139,232-255,540-544`, fail the write reply and the follow-up read together. Both the prompt and the explicit remote list could disappear before showing the error. Reproduced independently for each. The fix tells the owner to check the machine before retrying. It makes no claim about the lost reply.
3. **High.** In `components/devices/approvalPresentation.ts:3,9` and `components/devices/ConnectDeviceHosts.tsx:308,311`, the primary hook returns provider-free facts. The helper required presentation data. Checked against `state/environments.ts:228-233`. Commit `7f67641257599874014a37bf3a73378c1db06bb3` uses the actual facts type.
4. **High.** In `components/devices/ConnectDeviceHosts.tsx:311,519`, open a remote primary in an authenticated browser. Removing its prompt poller removed its completed notices. The same follow-up commit restores a notice-only reader and tests that it delivers the notice without a dialog.
5. **Low.** In `components/devices/ConnectDeviceHosts.tsx:182-196` and `threadNotifications.ts:32-47`, change shell ownership after focus. The old prompt could survive until the next poll. Reproduced and fixed by subscribing to ownership changes, clearing on loss and reading again on acquisition.

Four new tests failed before the feedback and ownership fixes. After `444dc80b60e4bd426e9f6c44bcba3827f206cab2`, all 47 host and view tests passed. The [focused run](evidence/focused.txt) also covers the notice fix. A lost reply must never trigger another automatic submission.
