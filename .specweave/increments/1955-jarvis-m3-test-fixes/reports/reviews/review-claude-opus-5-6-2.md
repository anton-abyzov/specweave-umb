<!-- specweave review: reviewer=claude-opus-5-6 model=claude-opus-5-6 family=claude author=antigravity depth=standard repo=repositories/anton-abyzov/specwithcode base=df26ffe5ad6fbcaa57cd86e86e94df4f319e3a3d head=4db7e4291c5d320bc585efc02d71eb5331d00b63 at=2026-12-30T02:39:09.729Z -->
# Review: 1955 settings consent, model recommendations and click-only approval (round 6)
Verdict: ship · risk: medium · 12 files · 7 findings (0 critical, 0 high, 4 medium, 3 low)
Reviewer context: new session, `claude-opus-5-6`, plus three independent read-only lenses. I re-checked their findings against the code.

- **Diff reviewed:** SHA-256 `5db5da0aed554a07baab068ceaabb14033ee6777c71d90deaff331216fb920f8`. It matched before and after the review, and covers exactly the 12 listed files.
- **Commit:** the patch is uncommitted on `8756ff7135e5181dc59a4d777ab15342e7fb8238`.
- **Not recorded:** your message asks for `specweave review --record` and later forbids it. I followed the ban.

## Findings

**[medium, new] `apps/web/src/components/settings/HandsWelcome.tsx:2181`: the tip and the badge name different models.**
- With "Your ChatGPT plan" selected but not ready, "About Recommended for planning" names GPT-6.2 Sol. The only card with that badge is GPT-6.1 Terra (`:2258`).
- Terra's reason is not in the tip until an API card is picked, which falls short of AC-04's "one click away".
- The new test counts one badged card but never checks which model it is.
- Fix: explain both routes in the tip, or limit the badge to the API key route.

![Plan selected, badge on GPT-6.1 Terra](/Users/anton/.specwithcode/review-1955-r6/30-plan-signed_out-light-960.png)

**[medium, older] `apps/desktop/src/liveAgent/liveAgentLoop.ts:7136`, `:7265`, `:7290`: a raw approval question can still be spoken.**
- Separate `say` lines are joined with a space before the check, which only matches at the start or after `.`, `!` or `?`.
- After an unverified step, I reproduced: "I stopped before finishing: The draft is ready Should I send it to Anna?"
- The "On screen I see" ending and the dry run leak the same way. The base loop gives identical output, and nothing gets approved.
- Fix: test each held line before joining.

**[medium, older] `apps/desktop/src/liveAgent/liveAgentLoop.ts:8334`: the filter replaces the whole line, not just the question.**
- From the code, `say "Anna wrote: Thanks for the draft. Can we share the deck?"` becomes only the click-only rule, so the message is lost.
- The new comment says quoted read-back text is never filtered. That is wrong for this input, and the new test covers only a one-sentence quote.

**[medium, mostly older] `apps/web/src/components/settings/HandsWelcome.tsx:2176`: the Model step overflows further at 960×700.**
- The new line adds 16 px. For example, `05-model-no-key` goes from 30 to 46 px, and `06-model-key-missing` from 58 to 74 px.
- The base already fails this fixture. `30-plan-limit_reached` is newly failing, at 15 px.

**[low, new] `apps/desktop/src/liveAgent/liveAgentLoop.ts:8335`:** `explainedApproval` lasts for the whole Guide task. A second lesson step containing an approval question is dropped silently, where the base repeated the rule.

**[low, new] `apps/web/src/components/settings/AskPersiPlan.tsx:283`:** "Each option shows its recorded screen test note below" is false for plan models marked "Not tested with Persi Jarvis yet."

**[low, older] `apps/desktop/src/liveAgent/liveAgentLoop.ts:8334`:** "Should I send it to Anna Lee or Anna Smith?" is a real choice, but it becomes the click-only rule with no card open.

## Round 5 findings

| # | Status |
|---|---|
| 1. Lost unverified-step warning | Closed for the reported cases; the joined-line leak above remains |
| 2. Sol given another model's step time | Closed |
| 3. Setup tip ignored the plan | Closed as reported; it now conflicts with the Terra badge |
| 4. Guide "repeat" leak | Closed |
| 5. Dry run and `task.said` | `task.said` closed; dry run still leaks on joined lines |
| 6. "Did best on test screens" | Closed; the new wording has the low finding above |
| 7. Handoff test | Closed; it fails on the base loop |

- **AC-07:** no defects found in the version 6 consent or the listening disclosure, including the Windows copy.
- **AC-12:** a spoken "yes" still cannot approve.
- **Leaks:** I found no secrets, personal paths or brand leaks in the added lines.

## Checks
- **Tests:** 2,898 desktop and shared, 2,436 settings and 15 server config tests pass. Web and desktop typechecks show 0 errors.
- **Regression value:** six of the new approval tests fail on the base loop and pass with the patch.
- **False alarm:** my first run showed 96 failures. The ones I saw came from the untracked `repositories/` copy, and excluding it cleared them all.
- **Proof limits:** the layout walk timed out on both builds after the same 142 screenshots, so later pages are unmeasured. The `jarvis-settings` layout fixture and real microphone behaviour were not checked.

Nit: "I could not confirm that it worked… Only a click on Approve can confirm that step" uses "confirm" in two senses, with no Approve card open.

Layout logs and probe output are in `/Users/anton/.specwithcode/review-1955-r6/`.

## Publication & Merge Provenance
- Pull request: https://github.com/anton-abyzov/persi/pull/2263 (merged to `main` on December 29, 2026)
- Branch commit (`1955-settings-consent-disclosure`): `ef598fb5f66c19b70f87b3f14691e52653408bed`
- Squash-merge commit (`main`): `4db7e4291c5d320bc585efc02d71eb5331d00b63`
- Verified identical unified diff SHA-256 (reviewed worktree = branch commit = squash-merge commit on `main`): `5db5da0aed554a07baab068ceaabb14033ee6777c71d90deaff331216fb920f8`
- GitHub PR #2263 CI: 40/40 checks passed (12 skipped)
- Owner decision (December 29, 2026): ship the reviewed 12-file diff unchanged and track the 4 medium and 3 low follow-up findings for a later change.
- Review thread: `thread:delegated-task:command%3Amcp%3Af7eb0fb1-2e8e-4596-b9a0-e2559049fdec%3Adelegate-task%3A1955-final-cross-family-review-20261229-r6`
