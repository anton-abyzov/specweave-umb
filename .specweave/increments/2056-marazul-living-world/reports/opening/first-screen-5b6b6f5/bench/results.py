from pathlib import Path
from statistics import median
from math import ceil
from collections import Counter
import json,sys,re
root=Path(__file__).resolve().parent
if root.name=='bench':root=root.parent
def read(p):return list(map(json.loads,p.read_text().splitlines()))
def scan(d):
 events=read(d/'marks.jsonl');end,=(e for e in events if e['type']=='done')
 import runpy
 server=runpy.run_path(str(Path(__file__).with_name('payloads.py')))['bodies'](read(d/'served.jsonl'),end)
 src=read(d/'source.jsonl')[0]
 shared=[r for r in server if re.fullmatch('/assets/[0-9a-f]{64}.webp',r['u'])]
 device=next((e.get('device') for e in events if e['type']=='renderer'),None)
 inputs=end['resources']
 # Browser transferSize includes header estimates, not the local test document or data URLs.
 net=[r for r in inputs if r[0].startswith('/')]
 upper=end['menu'] or end['ms']
 controlled=end['controlled']
 start=end['action']
 clipped=[t for t in net if t[2]<=upper]
 tasks=end['tasks']; frames=end['frames']
 def timing(a,b):
  f=sorted(x[1] for x in frames if a<=x[0]<b)
  t=[x[1] for x in tasks if a<=x[0]<b]
  def pct(p):return f[max(0,ceil(len(f)*p)-1)] if f else None
  return dict(samples=len(f),p95=pct(.95),p99=pct(.99),worst=pct(1),tasks50=len(t),maxTask=max(t,default=None))
 activity=read(d/'system.jsonl')
 busy=[s['busy'] for s in activity if s['busy'] is not None and s['at']>=src['at']]
 return dict(duration=end['ms'],end=end['reason'],source=src['hash'],device=device,screen=end['screen'],tier=end.get('game',{}).get('tier'),
    ready=end['ready'] or None,menu=end['menu'] or None,action=start or None,controlled=controlled or None,
    controlDelay=round(controlled-start,1) if controlled and start else None,
    initial=timing(0,upper),title=timing(upper,start or end['ms']) if end['menu'] else None,
    play=timing(controlled,controlled+60000) if controlled else None,
    deliveredFrames=timing(upper,end['ms']) if end['menu'] else None,
    durationAfterControl=round(end['ms']-controlled,1) if controlled else None,
    transferToMenuOrTimeout=sum(r[3] for r in clipped),encodedToMenuOrTimeout=sum(r[4] for r in clipped),
    serverAssetBytes=sum(r['n'] for r in server if r['u']!='/'),unique=len(set(r['u'] for r in shared)),
    sharedRequests=len(shared),sharedBytes=sum(r['n'] for r in shared),marks=dict(end['marks']),
    cpuMedian=round(median(busy)*100,1),cpuMax=round(max(busy)*100,1),
    errors=[s for s in events if s['type'] in ['error','rejection']],loopErrors=end.get('game',{}).get('errors'))
def summarize(root):
 results={}
 for key in ('d9081b5-high','draft1-high','final-high','5b6b6f5-high'):
  if (root/'bench'/key).exists():results[key]=scan(root/'bench'/key)
 return results
if __name__=='__main__':print(json.dumps(summarize(root),indent=2))
