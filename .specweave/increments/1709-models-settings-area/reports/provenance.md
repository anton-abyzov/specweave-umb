# 1709 review evidence: do not use the copied review

Written December 28, 2026. No criterion, task or status changes with this note, and AC-11 stays unmet.

**Flag:** `reports/reviews/review-gemini-4-neon-1.md` was copied from a folder that the closing session was not allowed to read. The session had also read the report there. Do not use the file as evidence. It stays in place for history, and this note was written without opening it.

These entries in `ledger.jsonl` from December 28, 2026 rest on it and are not evidence either:

- the note that records the review and its verdict
- the T-02 block note, including its medium follow-up about "Use this on all machines"

**What this leaves:** 1709 has no usable independent review. The fresh review of December 28 covers 1558 only. The follow-up is untriaged: it needs a fresh review of 1709 to raise it independently.

1709 stays open for two reasons that do not depend on the copied file: full web lint fails (AC-11, cleanup in 2094), and T-02 needs a review.

## Update for closing, December 29, 2026

T-02 now rests on a fresh review of the whole increment. The reviewer was told not to open the copied file. "Use this on all machines" was raised again there from the code, so it no longer depends on the copy.

| File in `reports/reviews/` | App commit read | Verdict |
|---|---|---|
| `review-gemini-4-neon-2.md` | `e624fe20a` | fix first: 2 high, 3 medium, 2 low |
| `review-gemini-4-neon-3.md` | `8ec7d3347` | ship |

`repo` and `base` in their first lines name the umbrella, not the app repository. The app base is `717ad0468`. The first text was shortened by the closing session from the reviewer's final message.

- **Fixed in PR #2204** (merge `e11015a8f`, identical to the reviewed change): both high findings and the medium one about "Use this on all machines".
- **Follow-ups:** the other two medium and two low findings are increment 2104.
- **AC-11 lint:** the web files 1709's pull requests changed lint with 0 errors and 7 warnings. Lint of the whole web app does **not** pass. Anton moved it to 2094 AC-04 on December 28, 2026.
- **No direct tests:** the sidebar and tab row at 768 px, drag, the row menu, Undo, the two redirects, the offline text and "This machine only". The review read these in the code.
- **Not verified:** these pages in a running app.
- **Not compared:** an uncommitted copy of 1709's `metadata.json` on M5.
- **Test proof:** `verify` passed at `8ec7d3347`, the reviewed commit, with the [full GitHub run](https://github.com/anton-abyzov/persi/actions/runs/52458608194) started by hand for it. Its web code is what #2204 merged. The same full run passed on the merge commit [`e11015a8f`](https://github.com/anton-abyzov/persi/actions/runs/52454683617).
