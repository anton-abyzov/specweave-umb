# Results

**90% is far out of reach with checks of this kind. The nine frozen checks would have stopped none of the 284 newest bugs, kept blind, and 2 of 646 (0.3%) among all bugs whose fixes were hidden.** On the bugs they were written from they would have stopped 20 of 773, 2.6%. The lint that pull requests required before stopped none of those 773.

```chart
bars | Past bugs stopped before merge | %
Target | 90
Required lint before, train | 0
After, train | 2.6
After, validation | 0.6
After, blind | 0
```

| Split | Bugs stopped | Bugs | Share | 95% interval |
| --- | --- | --- | --- | --- |
| Train (checks were written from these) | 20 | 773 | 2.6% | 1.7 to 4.0% |
| Validation (hidden, scored once) | 2 | 362 | 0.6% | 0.2 to 2.0% |
| Blind, December 15 to 25 (hidden, scored once) | 0 | 284 | 0% | 0 to 1.3% |
| Both hidden splits | 2 | 646 | 0.3% | 0.1 to 1.1% |
| All listed bugs in the scored window | 22 | 1,419 | 1.6% | 1.0 to 2.3% |

The hidden numbers are the ones to believe, the blind one most. The gap to train is what a score without hidden bugs would miss: a check fits the bugs it was drawn from and rarely meets the same mistake again.

The two hidden bugs: a named pipe that could block a read forever (`5fd289f7c8e1#3`) and Windows tools started by bare name (`fd688333a234#1`). Neither is a clean surprise. The two changes that brought them in were also read on the train side, and train judges had already called those very findings real before the freeze. The bugs were hidden by the change that fixed them, not by the change that caused them. Astra found no such overlap in the blind split, and there the score is 0 of 284.

## What limits it

These are the readers' estimates, made before any check existed.

```chart
stack | Hidden bugs by what a simple check could see | bugs
Stopped | 2
Perhaps visible, not stopped | 182
Not visible without running the app | 462
```

- **Most bugs are not a pattern in the code.** Readers judged 462 of 646, 72%, invisible to a type, a lint rule or a source check: a wrong condition, two pieces of state that disagree, a late answer that arrives after a switch. Even a check for every bug they called "yes" or "maybe" would reach 28%.
- **Bugs rarely repeat.** 24 drafts and 84 other ideas gave nine checks with two or three train bugs each.
- **Strict counting.** A check must have gone red in the change that brought the bug in, not merely see it later. That alone removed several claimed catches.
- **The list is short.** It holds about two thirds of the bugs an audit found ([census](census.md)), so these are shares of listed bugs.

The post's "like 30-40%" gives no scoring method, so the two numbers cannot be compared.

## False alarms

| Set | Changes read | With a false alarm | Share | One-sided 95% bound |
| --- | --- | --- | --- | --- |
| Train | 741 | 6 | 0.8% | |
| Hidden, first judge | 510 | 18 | 3.5% | 5.2% |
| Hidden, after a second judge | 510 | 17 | 3.3% | 4.96% |

The set stays under its 5% budget. The bound (exact binomial) is over it with the first judge's count and just under it with the second's. Three checks went over 1% each on the hidden changes: masked emails (6 of 352), opened files (6 of 374, or 5 after the second judge) and `/` paths (6 of 505).

Two judges read all hidden findings separately. They agreed on every one of the 19 possible catches. They disagreed on 11 of 54 raised findings, and a third reader settled those.

## What ships

Five checks turn the pull request gate red. Four only warn: the three above, and the one about half-loaded machine lists, because one of its two bugs does not hold up ([rounds](rounds.md)). This was decided after the hidden score, and Astra's reviews from round 3 on led to a stricter comparison. So these numbers look back on known bugs. They are not a new hidden test and do not replace the ones above.

| Five blocking checks | Result |
| --- | --- |
| Train bugs stopped | 11 of 773, 1.4% |
| Hidden bugs stopped | 1 of 646, 0.2% |
| Train changes with a false alarm | 2 of 740, 0.3% |
| Hidden changes with a false alarm | 2 of 509, 0.4% |
| Time added to a pull request | 1 second in one CI run |

They also found defects that are not in the score, among them an Android list without the `permission` request kind and a new provider process missing from the classified list.

## Assumptions and gaps

- **GitHub does not enforce the gate today.** `main` has no required status checks. A new finding turns `PR Gate` red, but GitHub still allows the merge. Every "stopped before merge" number here assumes that nobody merges on red. Making `PR Gate` a required check is a repository setting for the owner.
- Early code reached the public repository as release snapshots of a private branch. The score assumes the gate would have run on the private change. Counting only bugs that came in with a pull request gives 13 of 773 on train.
- The checks were judged as one batch, so the planned stop after four dropped rounds was not applied. [Rounds](rounds.md) lists every one.
- Recurrence, the secondary number (put an old bug back, does today's CI go red), was not measured.
- The hidden bugs are now used up. A further climb needs bugs fixed after December 25, 2026.
- Draft pull requests and branches named `release/...` skip the whole gate, so they skip these checks too. That rule was there before.

## Astra's reviews

Six rounds: plan, scorer, final result, and three rechecks of the fixes. Rounds 1 to 5 said "fix first", round 6 said **ship**. The scores of record have not changed since the freeze, which came after round 2. The replays after rounds 3, 4 and 5 gave the same totals for the five blocking checks.

Still open, all small or older than this work:

- The Windows check misses a tool started through a home-made helper when its arguments are an array marked `satisfies string[]`.
- Pull requests from `release/...` branches skip the gate.
- GitHub does not require the gate on `main`.
- A check for stale lock-file records named five past bugs, but needs a change to the release audit first ([rounds](rounds.md), round 23).
