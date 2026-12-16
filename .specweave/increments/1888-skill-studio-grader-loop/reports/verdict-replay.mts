import {localExperiment} from '/Users/anton/.specwithcode/worktrees/specweave-umb/specweave-studio-ceb3fad5/repositories/anton-abyzov/vskill/src/eval/experiment.ts'
import {computeVerdict} from '/Users/anton/.specwithcode/worktrees/specweave-umb/specweave-studio-ceb3fad5/repositories/anton-abyzov/vskill/src/eval/verdict.ts'
const transport = globalThis.fetch;
globalThis.fetch = async (url, init) => {
  const response = await transport(url, init);
  const body = JSON.parse(String(init?.body));
  if (body.messages?.[0]?.content.startsWith("Propose")) {
    console.log(JSON.stringify({proposal: (await response.clone().json()).message.content}));
  }
  return response;
};
const skill = `---
name: verdict
description: Classify a Skill Studio benchmark. Reply with one uppercase label only. No explanation.
---
Input is pass rate, skill rubric score, baseline rubric score, baseline pass rate (default 0).
If rate >= 0.8 return EFFECTIVE if rate improves by more than 0.15 and rubric improves by more than 1, otherwise MARGINAL.
For 0.5 <= rate < 0.8 return MARGINAL on rate improvement, otherwise INEFFECTIVE.
Below 0.5 return EMERGING on rubric improvement, otherwise DEGRADING.`
const cases=(rows:number[][])=>rows.map(([a,b,c,d])=>({prompt:[a,b,c,d??0].join(', '),expected:computeVerdict(a,b,c,d)}))
const opts={skill,model:"qwen3:1.7b",reviewed:true,development:cases([[0.85,4.5,3],[0.70,3.5,3],[0.5,2.5,3,0.6]]),holdout:cases([[0.33,5,0,0.6],[0.30,2,3,0.1],[1,5,1]])}
console.log(JSON.stringify(opts))
for(const action of ['draft','run'] as const) try {console.log(JSON.stringify(await localExperiment({...opts,action},new AbortController().signal)))} catch(e){console.error(e)}
