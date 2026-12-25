# Hosted comparison for increment 2054

## SpecWeave

[PR #2410](https://github.com/anton-abyzov/specweave/pull/2410) merged into develop as `9890cff982776e21d621c93fbc61ba91022026ad` after independent review and eight green checks. The repository's documented admin squash procedure handled GitHub's review requirement.

[Base](https://github.com/anton-abyzov/specweave/actions/runs/51831735508) and [PR](https://github.com/anton-abyzov/specweave/actions/runs/51844794744) ran the same unit suite. Passed cases fell from 10,442 to 10,434. Skips stayed at 98. Twelve other placeholders belonged to integration files outside this suite. The singleton passed twice. The E2E suite held at 80 passed and 73 skipped. Unit duration rose from 97.89 s to 124.45 s, singleton from 2.05 s to 2.87 s and E2E from 14.03 s to 18.12 s. Both runs passed on attempt one. No speedup or flake trend is established.

## vskill

[PR #294](https://github.com/anton-abyzov/vskill/pull/294) merged into main as `9959489adda40a0af88d991fdfd3f807ddd299d8` after independent review and 15 successful checks.

[Base](https://github.com/anton-abyzov/vskill/actions/runs/51831663729) recorded 9,696 passes, one scanner timing failure and 13 skips. [PR](https://github.com/anton-abyzov/vskill/actions/runs/51844795116) recorded 9,696 passes, zero failures and 11 skips. The total fell from 9,710 to 9,707. The scanner guard remained unchanged. Both were first attempts on different commits, so the disappearance of the scanner failure does not prove a flake fix. The longest shard fell from 95.15 s to 87.51 s, while the sum of shard durations rose from 217.44 s to 225.91 s. A single pair does not establish a speedup.
