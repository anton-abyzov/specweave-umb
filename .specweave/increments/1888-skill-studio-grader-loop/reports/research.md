# When a higher score means a better skill

## Source coverage

[Claude’s December 15, 2026 video](https://www.youtube.com/watch?v=rjI-Xieb9v8) supplies the nine chapter boundaries below. YouTube required sign-in for both media and captions, including a retry with Node. No local media reached Video Understanding. This covers the published chapters and [Anthropic’s companion article](https://claude.dev/blog/automating-eval-design-and-hillclimbing/). The examples and recommendations below are my interpretation. I could not verify spoken wording, on-screen examples or transitions.

| Chapter | What to take from it | Product application |
|---|---|---|
| [0:00](https://youtu.be/rjI-Xieb9v8?t=0) Misleading scores | A higher average can hide lost behavior. | Show case losses alongside gains. |
| [0:46](https://youtu.be/rjI-Xieb9v8?t=46) Evaluations | Separate the input, behavior under test and verdict. | Freeze an independently checked answer before editing. |
| [1:17](https://youtu.be/rjI-Xieb9v8?t=77) Hill climbing | Change one controllable input, measure again and retain a better version. | Change instructions alone. Keep model and trials comparable. |
| [2:02](https://youtu.be/rjI-Xieb9v8?t=122) Vague checks | Two reviewers should agree what success requires. | For a label-only task reject an answer that lists every label. |
| [2:32](https://youtu.be/rjI-Xieb9v8?t=152) Real inputs | Sample actual use and hard boundaries. | Redact reported misses and near misses. Treat generated rows as drafts. |
| [3:10](https://youtu.be/rjI-Xieb9v8?t=190) Noise | Repeat the unchanged system first. Separate broken runs from wrong answers. | Reject unstable gains. Trials alone do not establish significance. |
| [3:42](https://youtu.be/rjI-Xieb9v8?t=222) Overfitting | Examples can leak through feedback or workspace access. | Split by incident family before generating variants. No tools, test traces or second proposal after validation. |
| [4:34](https://youtu.be/rjI-Xieb9v8?t=274) Trade-offs | Constrain what must stay good. | For skill routing track false activations as well as missed triggers. Cap work per run. |
| [5:23](https://youtu.be/rjI-Xieb9v8?t=323) Recap | A useful measure has to survive changes to the system. | Recheck new examples in shadow mode before broad use. |

Anthropic also recommends checking that stronger models or higher effort can improve the score. Investigate impossible cases, saturated baselines and leftover state before tuning. Sampling only today's failures can encode one model's weaknesses. In [Anthropic’s deployment workflow](https://claude.com/resources/articles/how-anthropics-engineers-turn-ideas-into-ai-agents), workers group trace failures by cause and compare against actual work in shadow mode. A blind production sample should stay separate even after an experiment succeeds.

## What transfers from Karpathy

[Karpathy’s autoresearch repository](https://github.com/karpathy/autoresearch) and [experiment instructions](https://github.com/karpathy/autoresearch/blob/master/program.md) separate the editable training program from fixed preparation and measurement. Five minutes of training buys a comparable trial. Lower validation bits per byte wins, with memory and complexity considered. Log failures and revert losses. That is an optimization protocol. Repeated selection against one validation metric can still overfit it. Studio should stop after a small number of attempts, reserve an unseen final check and keep edits outside the working skill. Never let a model change the grader, its budget or the approval step.

## Which grader

| Contract | Best evidence | How it can go wrong |
|---|---|---|
| Single canonical answer | Whole response equality after outer trim | Rejects valid paraphrases. Restrict to narrow outputs. |
| Structured artifact | Parse, validate fields and compare against independently computed facts | Schema alone accepts wrong values. Reject unknown keys where they matter. |
| Tool action | Inspect final state in an isolated fixture | A transcript may claim success without changing anything. |
| Editorial quality | Blind pairwise rubric with swapped order and expert disagreement checks | Verbosity bias and self-preference. Use as advice until calibrated. |
| Safety or meaningful side effects | Human review plus independent invariants | A weighted average can hide one unacceptable failure. Use vetoes. |

Studio already generates unit and integration examples, judges prose assertions with a model, compares A/B outputs and proposes rewrites. The generator can also be the judge. Regeneration replaces cases of the same type. A separate frozen experiment avoids overwriting that suite and keeps generated expectations open to correction. Substring checks reward keyword stuffing. Arbitrary generated scripts introduce side effects. Neither is needed for canonical outputs.

## Beyond Studio

For a project picker, replay sanitized project states and compare exact visible IDs, vetoing archived projects even when more active projects appear. For speech editing, replay consented clips grouped by speaker and measure correction accuracy while protecting names, figures and latency. For agent tool selection, replay read-only traces against fixture state, check the chosen action and arguments, and fail on any unexpected write. Keep one incident family per split. Rotate a holdout after disclosure or reuse. These are proposed follow-ups, not measured product improvements.
