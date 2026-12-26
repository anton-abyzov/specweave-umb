# What the post does, and what we copy

Read in full on December 25, 2026 through the paired Chrome: the post, its parent, the quoted post and the visible replies. The post is one paragraph. It links no article and no repository.

Source: https://x.com/bcherny/status/2136639215517786301 (Boris Cherny, Claude Code, December 25, 2026)

## The words that matter

> Look at every past bug and regression, and implement the ci checks that would have prevented them. Prefer simple checks like using types and lint rules where possible. Make sure your fixes are robust and won't quickly regress as the codebase evolves. Hill climb until you find the guardrails that would have prevented 90% of past breakages.
>
> Claude struggles to hit 90% but on the Claude Code codebase it hit like 30-40% pretty easily after working overnight.

It answers Vivian Cromwell's list of "bigger asks", as another version of "Keep every check green, and tell me only when a person is needed". Her list came from tip 12 of a thread by the same author on December 23: ask Claude for things you think are too hard.

## The method, part by part

| Part | In the post | Not in the post |
|---|---|---|
| Input | Every past bug and regression | Where the list comes from, what counts as a bug |
| Change | CI checks, types and lint rules first | Which checks worked |
| Loop | Hill climb | What is kept or dropped, and why |
| Metric | Share of past breakages the checks would have prevented | How "would have prevented" is decided |
| Baseline | None given | The number before the night of work |
| Target | 90% | |
| Result | "like 30-40%" on Claude Code | Whether it was measured by replay or judged |
| Overfitting | "robust and won't quickly regress" | No held-out bugs, no false-alarm rate |

Two replies name the gaps. One: revert the old fix and confirm the new check goes red. The other: hide the most recent month of bugs, replay it afterwards, and see how much of the 30-40% holds.

## Same and different here

Same: past bugs as input (every listed one in the window), simple checks first, hill climbing, 90% as the target.

Different, and our own choice, not the author's:

- "Would have prevented" is a replay: the check must go red in the change that brought the bug in, and quiet on the fixed code. A judge confirms that it names the bug.
- Bugs fixed from December 15 to 25, and 30% of the earlier changes, are hidden from whoever writes the checks and scored once. Left out: 73 changes seen while planning, one seen by accident, and repeats of train bugs.
- Every change a check reads, fixes included, measures false alarms, with a budget.
- The checks were drafted by family in parallel and judged as one batch, not climbed one after another.
- A test written for one bug does not count towards the 90%.
