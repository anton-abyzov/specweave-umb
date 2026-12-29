# Owner secrets refused to someone else's machine (persi PR 2222)

December 29, 2026. Merged as `566ef1afd9` (https://github.com/anton-abyzov/persi/pull/2222). First slice of AC-11 in increment 1296, plus the whose-machine choice.

## What changed

- A machine marked **Someone else's machine** is refused every route found that directly hands out an owner secret. The mark is read on each call. If it cannot be read, the answer is no.
- Refused: live voice key, GitHub sign-in copy, secret files in a folder copy, Google Drive picker, Chrome (pairing, allowing and reading), settings changes, ACP provider addresses, provider sign-in start and reconnect profile, routine webhook addresses, codes for the owner's other machines, cloud and SSH enrolment, device approval on a headless machine.
- **Who is it for** shows on every row in Settings. No stored mark was changed.
- Marking a machine turns off sign-ins, routines and all projects, unless chosen in the same edit.

## Evidence

- Each refusal has a test that fails with its guard off.
- A started server with a private home and synthetic sessions answered the own machine 200 and the marked machine 403, over HTTP and `/ws`: `guest-secrets-real-server-check.txt`. This ran before the Chrome, provider and cloud refusals were added; those have tests only.
- Screens: `whose-machine-every-row-before.png`, `whose-machine-every-row-after.png` (headless).
- Review by Gemini 4 Neon on Antigravity: round 1 at `89640f7009` fix first (4 findings, all confirmed), round 2 at `baf8d895bc` ship, round 3 at `efc74c7340` ship. Round 3 covered the merge with PR 2218, which changed the same access code. `efc74c7340` is the merged head, with 44 checks green.

## Findings from the PR 2216 review

- Fixed: the saved-limits note is retried, and a missing limits file no longer reads as "no mark".
- Left: there is no repair screen for a missing `work-grants.json`.
- Left, older than PR 2216: rejoining clears an end time and revives an expired session, and an Away request ignores an ended grant.

## Still open in AC-11

- A joined machine keeps terminal, file reading and agent launch, so it can still read secrets through those.
- Its key can last up to a year, not 30 days.
- It can still use, though not read, some of the owner's accounts, end sessions, and add itself to this machine's list.
- Tokens or addresses it received before it was marked stay valid.

## Not verified

- Nothing was tried on real machines.
