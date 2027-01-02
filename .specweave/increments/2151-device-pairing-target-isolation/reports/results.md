# Pairing on the requested desktop

[Persi PR #2294](https://github.com/anton-abyzov/persi/pull/2294) · [Source trace](trace.md) · [Interactive before and after](index.html)

## What changed

The request reached the correct server. The desktop elected to show general alerts also polled eligible remote hosts and presented their waiting lists as pop-ups. Choosing Later wrote a deferral to that remote host. Later or Escape could hide an in-flight refusal. The dialog and Settings polled separately and could briefly offer the same request twice. A device still had to wait for a valid answer and its next authenticated connection.

[Current product commit](https://github.com/anton-abyzov/persi/commit/4b51d649e1b05fd2cd5157804ee81d7763d36914) limits pop-ups to a focused managed desktop for its local primary. Completed notices remain available on remote primaries, including browsers. Each host still checks identity and consent. Settings exposes deliberate remote review to permitted clients. An answer blocks competing actions until the list refreshes. When a form vanishes before its reply, a notice names the machine and preserves the error without the entered value.

**The requester asked for final action review before merge or deployment.** [Product #2294](https://github.com/anton-abyzov/persi/pull/2294) and [evidence #614](https://github.com/anton-abyzov/specweave-umb/pull/614) remain open with auto-merge off. The pause applies to both. The coordinator-facing handoff carries the instruction because Persi declined direct forwarding.

## Release-note conflict

The new head `4b51d649e1b05fd2cd5157804ee81d7763d36914` includes the upstream video and keyboard entries from [PR #2289](https://github.com/anton-abyzov/persi/pull/2289). The approval note follows them. The [Git object comparison](evidence/rebase.json) verifies all nine other files and modes are identical to the previous reviewed patch. The only difference in the changelog against current main is the same original approval note, once.

## Independent review

**Rebased head.** [Gemini 4 Neon on Antigravity](reviews/review-gemini-4-neon-3.md) returned **ship** on `4b51d649e1b05fd2cd5157804ee81d7763d36914` with zero findings. It checked the full diff against `949feffa9afceb0dcc127c2a2a8d146030ad915d`, including completed notices on remote browser primaries and the five previous fixes. Two minor observations remain. A desktop listener registration exception would propagate, and one new failure sentence uses English fallback in other locales. The reviewer inspected source and existing test evidence.

**Earlier head.** Gemini 4 Neon High on Copilot reviewed product head `444dc80b60e4bd426e9f6c44bcba3827f206cab2` against `02e6cbebe9b47d42d3bd998b0fdddef5dfb3278c`. Its [second verdict](reviews/review-gemini-4-neon-2.md) was **ship, zero findings**. The reviewer confirmed all [four high and one low findings](review-response.md) from the first pass were resolved. I checked the implementation and reran [seven related cases](evidence/review-tests.txt).

| Concern | Verified resolution |
|---|---|
| Completed security notices disappeared on a remote browser primary | The primary now mounts a reader for notices only. The test observes the completed notice with no prompt. |
| Host identification used a type requiring presentation data | The predicate accepts the facts returned by the primary hook. |
| Focus loss could swallow an in-flight rejection | The original window shows a persistent, machine-labelled error if the form disappeared. |
| Losing both the write reply and list refresh hid the result | The user is told to check the result before retrying. No automatic resubmission occurs. |
| A change of window owner took a poll to take effect | The previous window clears immediately. The new owner reads a fresh list. |

Persi declined a duplicate review on the earlier commit before the rebase. The explanation for that `invalid_request` follows with the local prefix redacted.

> Another model family already approved the current commits. Use the recorded review at [worktree]/.specweave/increments/2151-device-pairing-target-isolation/reports/reviews/review-gemini-4-neon-2.md and verify the remaining checks before closing.

**Evidence privacy.** I pushed an automated review record containing a reviewer account label to the public evidence repository. I removed the label, corrected the quoted test names and line references, and replaced that commit on the evidence branch using a guarded force-push. The published branch now carries redacted records. The superseded revision remains addressable by hash. No real pairing code, credential or device identifier was present in that published report.

## Check results

**Rebased head.** 239 focused tests, seven named regression checks drawn from those tests and eight headless scenarios passed on `4b51d649e1b05fd2cd5157804ee81d7763d36914`. The [hosted checks](evidence/hosted.json) on that commit finished with 34 passes, 15 skips and zero failures. I checked the aggregate gate, typecheck, all three package groups, eight web jobs and twelve server jobs by name. [SpecWeave verification](verify.md) met all five acceptance criteria without waivers. The [verification record](verify.json) uses hosted proof on that exact commit for the two product commands. The three umbrella commands passed 76 tests.

The [original Antigravity verdict](reviews/review-gemini-4-neon-3.md) arrived before CI finished. I checked the source, exact commit and verification evidence, then [recorded that same verdict after verification](reviews/review-gemini-4-neon-4.md) as required by SpecWeave. These are two records of one review.

The strict closure gate passed. I closed increment 2151 locally with `specweave complete 2151 --yes --skip-sync` and left external issue trackers alone. The CLI reported `Coverage validation skipped: Coverage data not found. Run tests with --coverage flag.` No coverage percentage is claimed.

**Previous head.** [Hosted CI](evidence/prior-hosted.json) reported 34 passes, 15 skips and zero failures at `444dc80b60e4bd426e9f6c44bcba3827f206cab2`. The aggregate gate, typecheck, all 3 package jobs, 8 web jobs, 12 server jobs and 2 emulator smoke tests passed. [SpecWeave verification](evidence/prior-verify.md) accepted all five criteria from the task ledger with zero waivers. Its [machine-readable record](evidence/prior-verify.json) includes three local umbrella commands, covering 76 tests, and two product commands satisfied by CI on that exact commit.

## Final action review

The [previous local run](local-checks.md) finished with exit 1 on `444dc80b6`. The web and server builds passed. The executable-mode control and all 32 browser tests passed separately. The remaining fleet test requires the real OS home, so the run kept isolation and left the failure visible. The local result applies only to that prior commit. The product commit was reverified through its own CI and synthetic tests.

**For the coordinator.** The requester put a pause on both PRs. Leave them unmerged with auto-merge disabled until the requester releases the pause. There has been no deployment. Once released, recheck the exact product and evidence heads, mergeability and required checks. Any changed product head needs fresh verification. After merge, the regular release process handles distribution. An installed build and physical-device behavior remain unverified.

## Reproduction

The real desktop host, form, dialog, action lock and CSS run with synthetic transport and a test shell. The left panel is a test observer. It counts writes and displays the simulated client's last retry. The test fixture supplies the empty background. A separate Android JVM test drives a real client state machine against a mock HTTP and WebSocket server. No live codes, device records, stored sessions or account details enter the fixture. Inputs are masked at capture. Browser networking is intercepted and restricted to test assets.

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
bash .specweave/increments/2151-device-pairing-target-isolation/reports/fixture/review-tests.sh
python3 .specweave/increments/2151-device-pairing-target-isolation/reports/fixture/compare.py
```

[Commands](fixture/check.sh) · [Focused output](evidence/focused.txt) · [Runner](fixture/verify.mjs) · [Inputs](fixture/services.ts) · [Scene](fixture/scene.tsx) · [Test frame](fixture/index.html) · [Before observations](evidence/before.json) · [After observations](evidence/after.json)

The runner loads the three production presentation modules with `git show` from baseline `949feffa9afceb0dcc127c2a2a8d146030ad915d` and the clean app head. It uses the same fixture, styling and simulated replies for both. No checkout changes are needed. All eight scenario runs assert machine, prompt visibility and decision effects where applicable. The baseline intentionally asserts the old failure.

[Seven review cases](evidence/review-tests.txt) are a named subset of the 159 web tests, rerun with this [filter](fixture/review-tests.sh). The other 20 tests in that file are excluded only from the filtered run. The browser-primary case asserts delivery of a completed approval notification while the automatic prompt stays closed. The separate remote-host case checks that repeated reads announce the completion once.

## Full verification

The full script deliberately retains the original commit `444dc80b60e4bd426e9f6c44bcba3827f206cab2`. From the umbrella worktree use a new private output directory. The script queues the shared verification copy with the installed Persi CLI. Then it enters the copy and runs the builds and suites together under `persi checks run --expect-ref`. If the checkout changes while waiting, the command refuses to test a different head. The [full script](fixture/full.sh) includes the web and server builds, workspace gate and six server shards. Raw runner logs stay out of the report.

```sh
out=$(mktemp -d)
report=.specweave/increments/2151-device-pairing-target-isolation/reports
bash "$report/fixture/full.sh" "$out" "$PWD/repositories/anton-abyzov/specwithcode"
python3 scripts/fleet-project-sync.py --self-test
python3 -m unittest discover -s tests -p test_handoff_evidence.py
python3 scripts/release/timing.py --self-test
```

The following commands reproduce the hosted check lookup and the SpecWeave record. Run verification after the required checks on the product commit are green and its worktree is clean. Both owner commands should use `ci-proof` in the resulting JSON.

```sh
gh api 'repos/anton-abyzov/persi/commits/4b51d649e1b05fd2cd5157804ee81d7763d36914/check-runs?per_page=100' --jq '.check_runs | map({name,conclusion,html_url})'
specweave verify 2151 --json
```

## Limits and optional QA

Synthetic evidence proves these failure modes. It cannot identify which gestures or network events occurred during the reported incident. A previously deferred request remains deferred. The owner can find it under Settings > Machines on the requested desktop. Nothing needs to be cleared to run the synthetic tests. The phone QA owner can check a future authorized session for a single dialog on the intended desktop, a quiet second desktop, and a connection only after that host accepts. Keep account and device details out of any evidence. No real approval or access change is part of this work.

## Design decision log

| Decision | Other options considered | Why |
|---|---|---|
| Limit automatic prompts to the managed local desktop | Include local-looking browser sessions | A tunnel can expose another host on loopback. Trusted browsers retain explicit review. |
| Keep the form open while an answer is pending | Accept a competing Later click | A rejected answer needs to stay visible for correction. |
| Keep a persistent machine-labelled error if the form disappears before the reply | Keep a hidden form mounted | The user can check the outcome without retaining input or a stale dialog. |
