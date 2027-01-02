# Bug census

**Every non-release change on `main` from October 12 to December 25, 2026 was assigned to a split, except 73 seen while planning. Readers went through all of those but 86 that had no file they could read as source. The resulting list is about a third short.** Readers listed 1,474 bugs. An independent audit of 100 random changes found that the list holds 98 of the 147 bugs there.

```chart
stack | Bugs the audit found in 100 random changes | bugs
In the list | 98
Missing from the list | 49
```

## How it was made

- 2,182 changes landed on `main`; 1,597 are not releases.
- Each was assigned to a split before anyone read it, by date and then by hash: 891 train, 377 validation, 256 blind (December 15 to 25). 73 more were seen while planning and left out.
- Nine readers, separate for each split, listed every distinct bug a change fixed, with its cause and its lines.
- Validation and blind lists were sealed until the freeze. Until then the author of the guardrails had seen counts only.

## What the audit found

| Split | Changes read | Listed bugs | Real bugs found | Missing | Not a bug | Changes with a wrong yes or no |
| --- | --- | --- | --- | --- | --- | --- |
| Train | 40 | 33 | 51 | 18 | 0 | 7 |
| Validation | 30 | 37 | 45 | 8 | 0 | 3 |
| Blind | 30 | 29 | 51 | 23 | 1 | 2 |

What is listed is almost always real: 1 of 99 was not. The gap is in what was left out. The first readers saw large changes in shortened form, which is the likely reason.

The gap differs a lot between splits. The list holds 33 of 51 real train bugs, 37 of 45 validation bugs and 28 of 51 blind bugs. No single factor corrects for that, so every score here is a share of **listed** bugs. Nobody knows whether a missing bug would have been stopped. The missing ones are probably not a random sample either.

## Repeats

A bug fixed twice is one case, and a held-out bug that repeats a train bug is not held out. A first pass grouped look-alikes too loosely and dropped distinct bugs. After Astra's second review an independent reader took all 70 groups (160 bugs) again and judged each one from the code: 38 were one failure, 32 were split. The first fix stands for a repeated failure. In a group that reaches into train, the train bug stands.

| Split | Listed | Same failure | Seen in train | Quarantined | Scored |
| --- | --- | --- | --- | --- | --- |
| Train | 794 | 21 | 0 | 0 | 773 |
| Validation | 384 | 4 | 18 | 0 | 362 |
| Blind | 296 | 9 | 2 | 1 | 284 |

Some calls stay open to argument. In its third review Astra showed that one validation bug (`f5e6d51cd87c`) and one train bug (`0f2c7b40f9a2#2`) sit in the same redaction code but fail on different input, so they are two bugs, not one. The scored list was already frozen and stays as it was. With that bug counted as a miss, validation would be 2 of 363.

The quarantined bug is in a change the author saw by accident.

Of the 891 train changes, 840 are replayed. The other 51 had no file the first readers could read as source, so they are neither a case nor a control. The same holds for 23 validation changes and 12 blind ones. One more blind change is the quarantined one.

## What a check could see

Before any guardrail existed, the readers judged whether a type, a lint rule or a simple source check could see each bug without running the app.

```chart
stack | Train bugs by what a simple check could see | bugs
Yes | 105
Maybe | 229
No | 460
```

That is an estimate, not a ceiling: the readers thought about 42% could be visible to a check of this kind, before asking whether the check would be general and quiet enough to keep.
