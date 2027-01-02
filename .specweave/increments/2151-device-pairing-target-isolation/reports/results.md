# Pairing on the requested desktop

[Persi PR #2294](https://github.com/anton-abyzov/persi/pull/2294) · [Source trace](trace.md) · [Interactive before and after](index.html)

## Reproduction

The real desktop host, form, dialog, action lock and CSS run with synthetic transport and a test shell. The left panel is a test observer. It counts writes and displays the simulated client's last retry. The blank state is a fixture, not a product screen. A separate Android JVM test drives a real client state machine against a mock HTTP and WebSocket server. No live codes, device records, stored sessions or account details enter the fixture. Inputs are masked at capture. Browser networking is intercepted and restricted to test assets.

| Scenario | Baseline | Patched |
|---|---|---|
| The requested host chooses a different desktop for general alerts | [Wrong prompt](evidence/remote-before.png) | [Quiet desktop](evidence/remote-after.png) and [prompt on target](evidence/target-after.png) |
| While Allow is waiting, press Later and Escape. The answer is refused. | [One Later write hides the error](evidence/answer-before.png) | [No Later write, refusal stays visible](evidence/answer-after.png) |
| Submit the corrected input | The hidden form cannot be corrected there | [Connected only on the next simulated retry](evidence/connected-after.png) |
| Choose Later by itself | Still waiting | [One deferral and no grant](evidence/later-after.png) |
| Open Settings from a previously authorized client | Also interrupted | [Named host available for explicit review](evidence/settings-after.png) |

## Repeat the tests

Use the umbrella branch for 2151 and its matching nested PR checkout on Node 22.20.0 with pnpm 11.10.0, the Android JVM build cache, JDK, SDK and Chromium headless shell available. Run from the umbrella root. The script picks a cached Chromium shell unless `STUDIO_TEST_CHROMIUM` is set. It writes only test totals and synthetic observations into the report.

```sh
pnpm --dir repositories/anton-abyzov/specwithcode install --frozen-lockfile --offline
bash .specweave/increments/2151-device-pairing-target-isolation/reports/fixture/check.sh
```

[Commands](fixture/check.sh) · [Focused output](evidence/focused.txt) · [Runner](fixture/verify.mjs) · [Inputs](fixture/services.ts) · [Scene](fixture/scene.tsx) · [Test frame](fixture/index.html) · [Before observations](evidence/before.json) · [After observations](evidence/after.json)

The runner loads the three production presentation modules with `git show` from baseline `02e6cbebe9b47d42d3bd998b0fdddef5dfb3278c` and the clean app head. It uses the same fixture, styling and simulated replies for both. No checkout changes are needed. All eight scenario runs assert machine, prompt visibility and decision effects where applicable. The baseline intentionally asserts the old failure.

## Limits and optional QA

Synthetic evidence proves these failure modes. It cannot identify which gestures or network events occurred during the reported incident. A previously deferred request remains deferred. The phone QA owner can check a future authorized session for a single dialog on the intended desktop, a quiet second desktop, and a connection only after that host accepts. Keep account and device details out of any evidence. No real approval or access change is part of this work.

## Design decision log

| Decision | Other options considered | Why |
|---|---|---|
| Limit automatic prompts to the managed local desktop | Include local-looking browser sessions | A tunnel can expose another host on loopback. Trusted browsers retain explicit review. |
| Keep the form open while an answer is pending | Accept a competing Later click | A rejected answer needs to stay visible for correction. |
