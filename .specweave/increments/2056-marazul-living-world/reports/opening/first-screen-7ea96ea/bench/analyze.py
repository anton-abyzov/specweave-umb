"""Compute like-for-like durations and payloads independently of the order of later photographs."""
import json,sys,re,runpy,math,statistics,collections
from pathlib import Path
folder=Path(__file__).resolve().parent
def records(p):
 return [json.loads(x) for x in p.read_text().splitlines()]
def one(es,k):
 item,=(e for e in es if e['type']==k)
 return item
def cut(es):return one(es,'done')
def result(d):
 events=records(d/'marks.jsonl')
 end=cut(events)
 menu,action,control=[end[k] for k in ('menu','action','controlled')]
 assert end['reason']=='time' and 0<end['ready']<=menu<action<control<=end['ms']-60000
 assert one(events,'action')['menuClosed']
 assert end['game']['tier']=='high' and end['game']['backend']=='webgl'
 assert end['screen']==[2560,1440,2] and end['game']['errors']==0
 assert all(e['type'] not in ('error','rejection','captureError','observerError') for e in events)
 device=one(events,'renderer')['device']
 assert 'SwiftShader' in device
 xyz=lambda k: one(events,k)['position']
 distance=math.hypot(*(xyz('action')[i]-xyz('control')[i] for i in (0,2)))
 assert distance>.06
 def phase(a,b):
  frames=sorted(delta for t,delta in end['frames'] if a<=t<b)
  tasks=[x for t,x in end['tasks'] if a<=t<b]
  pct=lambda p:frames[math.ceil(p*len(frames))-1] if frames else None
  return dict(samples=len(frames),p95=pct(.95),p99=pct(.99),maxFrame=pct(1),tasks50=len(tasks),maxTask=max(tasks,default=None))
 source,=records(d/'source.jsonl')
 start=source['at']
 rows=[r for r in records(d/'served.jsonl') if r['u']!='/' and r['at']<=start+menu]
 if not any('method' in r for r in rows):
  patched=runpy.run_path(str(folder.parents[1]/'first-screen-5b6b6f5/bench/payloads.py'))['bodies'](rows,end)
  rows=[dict(r,method='GET' if r['n']>0 else 'HEAD') for r in patched]
 assert all(r['method']=='GET'  or r['method']=='HEAD' and r['n']==0 for r in rows)
 shared=[r for r in rows if re.fullmatch('/assets/[a-f0-9]{64}.webp',r['u'])]
 assert len(shared)==len(set(r['u'] for r in shared))
 body=collections.Counter()
 for r in rows:
  u=r['u']
  k='/'.join(u.split('/')[:3]) if u.startswith('/models/') else 'js' if u.endswith('.js') else u.split('/')[1]
  body[k]+=r['n']
 busy=[r['busy'] for r in records(d/'system.jsonl') if start<=r['at']<=start+end['ms'] and r['busy'] is not None]
 marks=dict(end['marks']);warm=[marks['tb:warm:'+n] for n in ['begin','city','views','complete']]
 detail=end.get('cameraPasses')
 if detail:
  passes=detail['passes']
  assert detail['views']==9 and detail['rounds']>=12
  assert [p['view'] for p in passes if p['stage']=='camera']==list(range(detail['rounds']))
  assert len([p for p in passes if p['stage']=='replay'])==detail['repeats']
  for i,p in enumerate(passes):
   if p['stage']=='replay': assert i>0 and p['view']==passes[i-1]['view']
  detail={k:v for k,v in detail.items() if k!='passes'}
  for s in ['city','camera','replay']:
   same=[p for p in passes if p['stage']==s]
   detail[s]=dict(count=len(same),forced=sum(p['cut'] for p in same),mapsMs=round(sum(p['mapsMs'] for p in same),2),cpuMs=round(sum(p['cpuMs'] for p in same),2))
 return dict(html=source['hash'],renderer=device,ready=end['ready'],menu=menu,delay=round(control-action,1),travelM=round(distance,5),
   first=phase(0,menu),title=phase(menu,action),movement=phase(action,control),play=phase(control,control+60000),elapsedAfterMovement=round(end['ms']-control,1),
   warmup=dict(begin=warm[0],city=warm[1]-warm[0],views=warm[2]-warm[1],full=warm[3]-warm[2],toMenu=round(menu-warm[3],1)),programs=detail,
   cpuMedian=round(statistics.median(busy)*100,2),cpuPeak=round(max(busy)*100,2),heads=sum(r['method']=='HEAD' for r in rows),
   sharedGets=len(shared),sharedBytes=sum(r['n'] for r in shared),throughMenu=sum(body.values()),groups=dict(sorted(body.items())))
def run():
 return dict(before=result(folder.parents[1]/'first-screen-5b6b6f5/bench/5b6b6f5-high'),after=result(folder/'timing'))
if __name__=='__main__':
 print(json.dumps({k:result(Path(k)) for k in sys.argv[1:]} if len(sys.argv)>1 else run(),indent=2))
