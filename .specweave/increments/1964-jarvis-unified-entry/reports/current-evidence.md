# 1964 · Jarvis unified entry

December 28, 2026. The m3 closer was cancelled. The M5 queue remains held per coordinator. No competing open PR or numbered closure branch surfaced. Remote ownership relies on the audit. Unpublished m1 work cannot be excluded.

Umbrella base `750069b97b8c2309d7020b8117f90c5fc27f26a6`, last 1964 update `03f250a17`. Persi verification target `377464c15cdd897068a0b975e0db917a8a79701b` includes [#1890](https://github.com/anton-abyzov/persi/pull/1890) at `c8896dd6a69386132f35de24bc8bed0746cda090`, [#1995](https://github.com/anton-abyzov/persi/pull/1995) at `a3ea09319d7234b35e5dccac9d576a6ef4a06263` and [#2004](https://github.com/anton-abyzov/persi/pull/2004) at `c259f01102ba0eeaca1306ee193d8effb575b0c5`. The ledger also records ship on `eed3fef3b5f7` for #2004, after `7a6ab2f2e5f9`. Those reviews predate the new verification. No original reports tracked at base.

App main advanced from `e3e0301ebc9a6592f0eee111976e1c7c2d13c217` to `96693581b4a7444ef4c05e64fe2c0ac08bb17307`. Relative to the verification target, nine paths changed in Android, package version manifests and server MCP. No listed task source or test changed. Main skipped required CI suites. The shared check copy had untracked data, so neither its contents nor the newer tips are claimed as verified.

| Criterion and task | Current evidence at the verification target |
| --- | --- |
| AC-01 / T-02 | Web studio ProjectAgent.tsx retains the menu listener at 133, mode checks at 222 and 583, and the typed and optional voice dialog. ProjectAgent.test.tsx covers the menu, clarification, cancellation and voice without a project model. Original headless evidence is ledger-only. |
| AC-02 / T-01, T-02, T-03 | Shared jarvisAssistant.test.ts lines 18 and 175 cover context and version. ProjectAgent.test.tsx line 637 checks actual model and no thread. Desktop context reads persisted settings in liveAgentIpc.ts at 396. |
| AC-03 / T-01, T-02, T-03 | The pure router returned font_how_to. With 17px and Mac context the formatter gave the Typography path, 12–20px, View > Zoom In and Cmd+=. Modal test at 657 and liveAgent.test.ts at 1043 cover read-only handling. |
| AC-04 / T-01 to T-04 | Direct Node 22 probe returned font_change for both bigger forms and smaller, font_set for 19, at_max at 20, at_min at 12 and reset to 16. Mixed suffixes ?! and !?, quoted and multiline commands returned null. Web writes and reads back at 363–369. Desktop IPC at 409–470 persists, reads back and broadcasts. Desktop tests at 981–1127 cover context and permission modes. A bare desktop command requires recent font context in liveAgentLoop.ts at 2907. |
| AC-05 / T-02 | The file inspection prompt returned null from the local parser. ProjectAgent.logic.ts at 69 requests approval-required and default. The web routing test at 726 checks the thread path. |
| AC-06 / T-03, T-05 | Desktop loop lines 2918, 2943 and 2998 gate speculation. Lines 3720 and 3786 use exact speech. Tests at 808 and 981 exercise local settings, identity and help. The T-05 ledger distinguishes warming on partial input from paying for a completed local request. |

Current evidence combines source inspection, direct router probes and configured verification. Historical test counts in the ledger are not fresh local suite results. PyYAML 6.0.3 imported under the linux-mini gate with the system interpreter. No installs or settings changes.
