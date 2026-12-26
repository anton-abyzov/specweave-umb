# Rounds

**24 candidate checks were judged on train bugs. Nine are kept and 15 were dropped.** The kept nine would have stopped 20 of 773 train bugs, 2.6%. Before them, the required lint would have stopped none.

```chart
bars | Train bugs prevented, running total by kept check | bugs
Always list provider processes | 3
Redaction that leaves a login | 5
Paths that work on `/` systems only | 8
Lists the phone apps repeat | 10
Opening files someone else controls | 12
Checks that pass on unknown input | 14
Acting on half-loaded machine lists | 16
Windows tools by bare name | 18
Masked account emails | 20
```

## How a round worked

Nine authors each took one family of train bugs, tried ideas against the replay and handed over what looked best. They tried 84 other ideas that never became a draft. Judges who had not written the checks then read both trees of every claimed bug and the changes a check would have blocked. The authors claimed 69 bugs. The judges accepted 45, spread over all drafts.

A check is kept only when it stops at least two different train bugs that came in with different changes, and at most 1% of the changes it reads are false alarms.

## Where this departs from the plan

- **It was one batch, not a sequence.** All drafts were judged together and ordered afterwards. The order below proves nothing, and the planned stop after four dropped rounds in a row was not applied. What each check adds is still clear: no two kept checks stop the same bug.
- **No validation number per round.** Validation and blind are scored once, after the freeze, as Astra asked in its first review.
- **The numbers were redone once.** Astra's second review found that the replay and the gate did not count the same thing. Both now run the same code. Kept checks have the new numbers. Dropped checks keep the old ones, which are close: rebuilding moved a kept check by one bug at most.
- **Two decisions changed.** Rounds 8 and 9 went from "advice" and "drop" to "keep" when the second look at repeated bugs split their cases. The reader was told to look closely at both pairs, because Astra had named them, but not which answer to give or that a check depended on it.
- **Three checks were tightened** after Astra showed how a harmless edit could silence them: rounds 4, 5 and 7.

## Every round

| Round | Check | Train bugs stopped | Changes blocked | False alarms | Changes it reads | Decision | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Always list provider processes (`provider-spawn-sites-listed`) | 3 | 3 | 0 | 225 | Keep | An existing test checked the same list, but the PR gate did not select it when only the spawning file changed. |
| 2 | Redaction that leaves a login (`redact-url-login`) | 2 | 1 | 0 | 730 | Keep | A third bug came with the first import, so it does not count. |
| 3 | Paths that work on `/` systems only (`no-posix-only-path-test`) | 3 | 4 | 2 | 730 | Keep |  |
| 4 | Lists the phone apps repeat (`native-wire-parity`) | 2 | 1 | 0 | 253 | Keep | Both began in release snapshots. One gained more missing names in two later ones. |
| 5 | Opening files someone else controls (`open-untrusted-file-safely`) | 2 | 5 | 0 | 563 | Keep |  |
| 6 | Checks that pass on unknown input (`guard-refuses-unknown`) | 2 | 3 | 1 | 730 | Keep |  |
| 7 | Acting on half-loaded machine lists (`require-settled-machine-lists`) | 2 | 1 | 1 | 500 | Keep | Closely shaped by its two bugs. Its one blocked change holds a real finding and a false one. |
| 8 | Windows tools by bare name (`no-bare-windows-system-tool`) | 2 | 7 | 1 | 563 | Keep | First advice only, because two fixes looked like one failure. The second look at repeats split them. |
| 9 | Masked account emails (`mask-account-in-ui`) | 2 | 4 | 1 | 500 | Keep | First dropped, for the same reason as round 8. |
| 10 | Provider inputs that are ignored | 1 | 1 | 0 | not measured alone | Drop | Two fixes of one failure, one introducing change. |
| 11 | Git flags for background work | 2 | 3 | 2 | 463 | Drop | Both bugs came from one change. |
| 12 | Lasting error listeners (two drafts) | 1 | 4 | 1 | 563 | Drop |  |
| 13 | Whole snapshot read for one value | 1 | 2 | 0 | 462 | Drop |  |
| 14 | Turn items read without an index | 1 | 1 | 0 | 462 | Drop |  |
| 15 | Errors used as answers | 1 | 1 | 1 | 730 | Drop |  |
| 16 | Dropped outcomes | 1 | 2 | 1 | 510 | Drop |  |
| 17 | Too many processes at once | 1 | 1 | 1 | 592 | Drop | The second claimed bug was already there in another form. |
| 18 | Missing translations | 1 | 132 | at least 112 | 510 | Drop | 46 of the 132 were judged and 26 were false. The 86 without a verdict count as false. |
| 19 | Settings paths in text | 1 | 17 | 7 | 786 | Drop | A newer test already covers it. |
| 20 | Slow regular expressions | 0 | 5 | 3 | 730 | Drop | Named three real bugs, all from the first import. |
| 21 | Window sizes in nested content | 0 | 2 | 2 | 471 | Drop |  |
| 22 | Shell and workflow traps | 5 | 5 | 0 | 56 | Drop | Five separate patterns with one bug each, so no pattern reaches two. |
| 23 | Lock file record | 0 | 4 | 0 | 14 | Drop | Names five bugs, but a record written in a PR is refused after a squash merge. Needs a change to the release audit first. |
| 24 | Other list pairs (tool labels, Android backup, reuse key, iPhone fixture) | 0 | 7 | 1 | 507 | Drop | The finding sits outside the files the fix changed, and each pair has one or two bugs. |

A change counts as a false alarm when any one of its findings is false or has no verdict. For the kept nine together that is 6 of 741 train changes, 0.8%, against a budget of 5%. They block 27 of the 741.

## The bugs behind the score

| Check | Stopped, by fix | Came in with |
| --- | --- | --- |
| Always list provider processes | `4b0fd131e9e4#1`, `475d99bef049#1`, `2022b5dd26f3#1` | `30f6cd480772`, `412de8b125a2`, `75862ccef651` |
| Redaction that leaves a login | `aa240abafe68#1`, `0f2c7b40f9a2#2` | `9a42336ad2ae`, `f4e105f79300` (snapshot) |
| Paths that work on `/` systems only | `25934879cc46#1`, `e91dcf341f71#2`, `1c4619cd0773#3` | `76b630d6edd9`, `f4e105f79300` (snapshot), `cb8ffd985997` (snapshot) |
| Lists the phone apps repeat | `082651db2418#2`, `43938c2ac33c#1` | `95992b0dd5c0` (snapshot), and for the second also `1589d8ece2f3` and `dd818ba33da6` (snapshots) |
| Opening files someone else controls | `27216e4db009#1`, `fbd360fc8dfb#2` | `a214dcc887b5`, `f151e67c843a` |
| Checks that pass on unknown input | `866d6388665d#2`, `7f5b827bbb27#1` | `bf8bfb74b549`, `fbd360fc8dfb` |
| Acting on half-loaded machine lists | `66d8241e5d87#1`, `3307d899794a#2` | `4bc67676311f`, `1903b1db9878` (snapshot) |
| Windows tools by bare name | `9e7d8841004a#1`, `3f7d917bc384#1` | `d6e95aa510ae`, `7d328b389bc2` |
| Masked account emails | `97782bed1912#1`, `76b309982d71#1` | `cfdfc07eb141` (snapshot), `774d5966526e` |

**Doubtful credits.** Astra's third review questioned three. The score of record stays 20, as judged before the freeze; without the first two it would be 18 of 773, 2.3%.

- `66d8241e5d87#1`: the fix silences the check, but a later change had to repair the same failure properly. So that check has only one sure bug, and it now warns only.
- `76b309982d71#1`: the flagged line shows a login that is often a plain handle. The judges of train and of validation disagree on whether an email could reach it.
- `3f7d917bc384#1`: the hardware probe finds its tool through PATH first, so it was not the dangerous call. The same fix also repairs two PowerShell calls from `edefa447a408` that were. The bug still counts, with that change as its origin.

**Phone lists.** Both bugs of `native-wire-parity` began in the same snapshot, `95992b0dd5c0`. It passes the rule of two different changes only because the second bug grew: `1589d8ece2f3` and `dd818ba33da6` each added names the phone left out, and each would have failed on its own. Read more strictly, this check has one origin.

**Snapshots.** In the first weeks, code reached the public repository as release snapshots of a private branch. The score assumes that code would have passed the same gate in the private change it came from. Counting only bugs that came in with a pull request leaves 13 of 773, 1.7%, and only four checks (processes, opened files, unknown input, Windows tools) would then have two bugs each.

## The baseline

Today's required lint is five rules about test quality. In the replay it lost a finding in six bug fixes. None of the six findings names the bug that was fixed, so the baseline is 0 of 773 for the required lint. Types and tests were not measured: where they ran, they let the bugs through, and some early snapshots came before the pull request checks existed.
