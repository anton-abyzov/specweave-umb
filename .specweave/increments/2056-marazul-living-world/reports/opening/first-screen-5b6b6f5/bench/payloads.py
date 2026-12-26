"""Count no-store local response bodies through the browser's menu timestamp."""
from pathlib import Path
import json,re
from collections import defaultdict,Counter
def bodies(rows,last):
 # The old loopback probe logged stat(file).size even for HEAD. Reconcile
 # only the two known callers with bodyless responses in Resource Timing.
 if all('method' in row for row in rows):
  for row in rows:
   assert row['method'] in ('GET','HEAD')
   if row['method']=='HEAD': assert row['n']==0
  return rows
 heads=Counter(u for u,_,_,transfer,body in last['resources']
               if u.startswith('/') and transfer==300 and body==0)
 sizes={e['u']:e['n'] for e in rows}
 for u,n in heads.items():
  assert re.fullmatch('/models/props/(rock_[abc]|rock_small|bollard_ship)\.glb|/fx/(puff_[abc]\.webp|sheet\.png|shards(_mask)?\.png)',u),u
  assert n+1==sum(e['u']==u for e in rows),u
  assert any(k==u and body==sizes[u] for k,_,_,_,body in last['resources']),u
 # These requests all complete before the relevant cutoff. Which duplicate
 # GET or HEAD finished first makes no difference to the grouped byte count.
 result=[]
 for row in rows:
  u=row['u']
  if heads[u]>0:
   result.append(dict(row,n=0))
   heads[u]-=1
  else:result.append(row)
 assert sum(heads.values())==0
 return result
def ledger(root,name):
 folder=root/'bench'/name
 rows=lambda file:[json.loads(s) for s in (folder/file).read_text().splitlines()]
 start=rows('source.jsonl')[0]['at']
 last,=(e for e in rows('marks.jsonl') if e['type']=='done')
 end=start+(last['menu'] or last['ms'])
 keys=defaultdict(Counter)
 for e in bodies(rows('served.jsonl'),last):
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
