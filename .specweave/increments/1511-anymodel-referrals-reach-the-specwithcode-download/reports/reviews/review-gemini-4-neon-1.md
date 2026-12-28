<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=. base=c10b83a736f289644da5a1d214b99d12507f291e head=0561fab181d7b74f4aebd770ef4e9bf2f62073e1 at=2026-12-28T23:56:07.089Z -->
# Review: 1511 AnyModel referrals closure disposition
Verdict: ship · risk: low · 3 files · 3 findings (0 critical, 0 high, 1 medium, 2 low)
Reviewer context: new session (Gemini 4 Neon on Antigravity)
Reviewed repository: `anton-abyzov/specweave-umb` (branch `specweave-studio/independent-review-four-increments`, PR #584)
Reviewed commit: `0561fab181d7b74f4aebd770ef4e9bf2f62073e1`

Copied from the reviewer's result in its Persi thread by the verifying thread on linux-mini, because the reviewer could not record it there (SpecWeave 3.1.22 has no `--record`).

Increment 1511 may be closed on this record. All factual claims in `0561fab181d7b74f4aebd770ef4e9bf2f62073e1` check out against `gh`, `git`, and the increment files, with no critical or high findings.

## Claim verification

1. **Persi #1001 merged November 28, 2026 as `53d30883e52e15f03cc85a721fe45e828de0e563`:** Confirmed via `gh pr view 1001 --repo anton-abyzov/persi` (`state: MERGED`, `mergedAt: 2026-11-28T07:11:26Z`, `mergeCommit.oid: 53d30883e52e15f03cc85a721fe45e828de0e563`).
2. **SpecWeave #2329 merged November 28, 2026 as `8a6c149fc4c475e14c13827fbe0825f22e60a43a`:** Confirmed via `gh pr view 2329 --repo anton-abyzov/specweave` (`state: MERGED`, `mergedAt: 2026-11-28T07:26:27Z`, `mergeCommit.oid: 8a6c149fc4c475e14c13827fbe0825f22e60a43a`).
3. **December 5 to 12, 2026 funnel counts (`ledger.jsonl:9`):** Confirmed by counting all 29 rows (58 total events; daily totals 1, 2, 18, 10, 9, 15, 2, 1 match). Rows with source `anymodel`:
   - `2026-12-10  referral_landing        anymodel  1` (1 landing)
   - `2026-12-10  chrome_extension_click  anymodel  1` (1 extension click)
   - `download_click` with source `anymodel`: 0 rows.
   - `spec.md:85` treats `chrome_extension_click` honestly: it names the December 10 row right below the fact table and notes it is not a `download_click` under `D-02` (`spec.md:96`).
4. **Requirement retired by increment 1512:** Confirmed in `0561fab181d7b74f4aebd770ef4e9bf2f62073e1` at `.specweave/increments/1512-anymodel-dev-becomes-the-agent-bench/metadata.json` (`status: "completed"`, `approvedAt: "2026-12-19T20:11:47.030Z"`) and `.specweave/increments/1512-anymodel-dev-becomes-the-agent-bench/spec.md` (`Problem`, `D-01`, `AC-06`).
5. **Honesty of `[x]` on AC-03 and raw-file limits:**
   - Checking AC-03 with the inline qualifier on `spec.md:33` and the disposition on `spec.md:73-75` ("it held when delivered, and nothing is claimed about the live route today") is an honest historical closure record and does not overstate live behavior. The 35-hour attribution gap remains documented at `spec.md:89`.
   - The un-reread M5 raw collector files limit is stated clearly enough at `spec.md:85` ("The raw collector files stay on M5 and were not re-read; the counts above are the ledger's copy of `count.sh`.") and `reports/current-evidence.md:13`.
   - Independent verification from `git`, `gh`, and ordinary project files alone: **unknown** for the raw M5 collector files (not present on `linux-mini`) and **unknown** for the December 28, 2026 owner chat exchange itself (recorded by attestation in `spec.md:75` and `ledger.jsonl:11`; session transcripts were not read).

## Findings

### [medium] `.specweave/increments/1511-anymodel-referrals-reach-the-specwithcode-download/reports/current-evidence.md:25` and `:35` stale pending-disposition statements contradict `spec.md:33,75`
`spec.md:73` links to `reports/current-evidence.md` as the increment's post-verify evidence, but `0561fab181d7b74f4aebd770ef4e9bf2f62073e1` did not update it. Line 25 still reads "Treat AC-03 as superseded for live use pending explicit disposition" and line 35 still reads "It still counts unchecked AC-03 as met via the ledger... The owner still needs to determine whether historical delivery suffices for the retired route." A future reader following the link from `spec.md:73` hits conflicting closure states.
How to settle: append a short closing note in `reports/current-evidence.md` recording that the owner settled this on December 28, 2026 as "measured, requirement retired" (matching `spec.md:75` and `ledger.jsonl:11`).

Status: fixed in `b9ad142c8`.

### [low] `.specweave/increments/1511-anymodel-referrals-reach-the-specwithcode-download/spec.md:33` parenthetical before colon misses strict AC parser
Line 33 writes `- [x] AC-03 (measured, live requirement retired on December 28, 2026; see Current disposition): ...`. `verify-runner.ts:140` still parses `AC-03` as done because its colon is optional, so this does not block `specweave complete`. However, `repositories/anton-abyzov/specweave/src/core/sync/ac-gate.ts:155` requires `:` immediately after `AC-03`, so `ACGate.parseSpecCheckedACs` drops `AC-03`.
How to settle: place the colon immediately after `AC-03`.

Status: fixed in `b9ad142c8`.

### [low] `.specweave/increments/1511-anymodel-referrals-reach-the-specwithcode-download/spec.md:33` date conflates retirement date with disposition date
Line 33 says `live requirement retired on December 28, 2026`, whereas increment 1512 retired AnyModel on December 19, 2026. December 28, 2026 is the date the owner settled 1511's closure disposition.
How to settle: distinguish both dates in the same edit as the line 33 colon fix above.

Status: fixed in `b9ad142c8`.

Nits: `reports/current-evidence.md:13` and `ledger.jsonl:11` omit the December 10 `chrome_extension_click` row that `spec.md:85` and `ledger.jsonl:9` include.
