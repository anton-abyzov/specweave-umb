"""Count no-store local response bodies through the browser's menu timestamp."""
from pathlib import Path
import json,re
from collections import defaultdict,Counter
def ledger(root,name):
 folder=root/'bench'/name
 rows=lambda file:[json.loads(s) for s in (folder/file).read_text().splitlines()]
 start=rows('source.jsonl')[0]['at']
 last=rows('marks.jsonl')[-1]
 assert last['type']=='done'
 end=start+(last['menu'] or last['ms'])
 keys=defaultdict(Counter)
 for e in rows('served.jsonl'):
  u=e['u']
  if e['at']>end or u=='/':continue
  if u.startswith('/models/'):k='/'.join(u.split('/')[:3])
  elif re.fullmatch('/assets/[0-9a-f]{64}.webp',u):k='shared WebP'
  elif u.endswith('.js'):k='JavaScript'
  else:k=u.split('/')[1]
  keys[k][u]+=e['n']
 return keys
def output(root):
 old,new=[ledger(root,k) for k in ['d9081b5-high','5b6b6f5-high']]
 lines=['Group\tBaseline bytes to timeout\tCandidate bytes to menu\tCandidate unique URLs']
 for k in sorted(set(old)|set(new),key=lambda k:-sum(new[k].values())):
  lines.append(f'{k}\t{sum(old[k].values())}\t{sum(new[k].values())}\t{len(new[k])}')
 totals=[sum(sum(a.values()) for a in q.values()) for q in [old,new]]
 lines.append(f'Total\t{totals[0]}\t{totals[1]}\t{sum(map(len,new.values()))}')
 return '\n'.join(lines)+'\n'
if __name__=='__main__':print(output(Path(__file__).resolve().parents[1]),end='')
