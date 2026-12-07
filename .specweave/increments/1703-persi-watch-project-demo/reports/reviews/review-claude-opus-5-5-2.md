<!-- specweave review: reviewer=claude-opus-5-5 model=claude-opus-5-5 family=claude author=openai depth=standard repo=. base=fdeb76bac88b890be14c6f1c71d5786dba70dbb5 head=fdeb76bac8 at=2026-12-07T19:13:12.211Z -->
# Review: 1703 Persi Apple Watch project demo (round 2)
Verdict: ship · risk: low · 5 files · 0 findings
Reviewer context: new session, Claude Opus 5.5 (claude-opus-5-5) reviewing GPT-6.2-Astra work, diff `410cc2e5eb..fdeb76bac8` (umbrella)

## Checks run

- `reports/verify.md`: PASS, ACs 5/5, tasks 3/3.
- Round 1 low finding (`reports/research.md:28`, location, calendar and reminders reads can be Always): fixed. The sentence now says "single-use approvals when prompted for location, calendar and reminders. For those three sources, iPhone connector settings offer Always, Ask or Never. Always permits reads without a prompt." The saved help article (`~/.specwithcode/m4/scratch/2026-12-07-persi-watch/article`) says: for location, calendar and reminders only "Allow once" and "Decline" appear on the card, and reads depend on Settings > Connectors on the iPhone, where "Always: Claude reads them without asking. Ask: Claude asks each time. Never: Claude doesn't read them." The new wording matches both statements and no longer overstates the guard.
- The rest of the diff is bookkeeping: a ledger review note, metadata timestamps, the round 1 report and `reports/review.md`. No product code changed.

Nits: the optional `voice.html` preview-reload nit from round 1 is still open (Pause preview stays hidden after audio loads); it does not affect AC-04.
