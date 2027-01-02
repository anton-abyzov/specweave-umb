"""Recheck candidate, timing ledger, images and selected checks. No rendering or network access."""
from pathlib import Path
import hashlib,json,runpy,math,sys,struct,statistics
assert __debug__
q=Path(__file__).resolve().parent
b=q/'bench'
v=runpy.run_path(str(b/'analyze.py'))
events=lambda name:v['records'](b/name/'marks.jsonl')
text=lambda f:(q/f).read_text()
rev='7ea96ea35e7478ffd3c2102b3327613bab155140'
def digest(path):return hashlib.sha256(path.read_bytes()).hexdigest()
def hashes(path):return {n:h for h,n in (line.split('  ',1) for line in path.read_text().splitlines())}
assert text('changes.txt').split()[0]==rev
for name in ['initial','rejoin','repeat']:
 prefix='checks/'+name+'/'
 assert text(prefix+'revision').strip()==rev and not text(prefix+'after.txt').strip()
 assert text(prefix+'exit').startswith(rev+' exit ')
assert 'story: FAILED in gone' in text('checks/initial/story.log')
assert 'Rio is aboard with the log within 90 s' in text('checks/initial/story.log')
assert text('checks/initial/exit').strip()==rev+' exit 1'
for k in ['typecheck','render','scenes','core']:
 assert k+' exit 0' in text('checks/initial/summary.txt').splitlines()
assert text('checks/repeat/exit').strip()==rev+' exit 0'
assert 'story: all parts ok' in text('checks/repeat/story.log')
assert 'gone ok' in text('checks/repeat/story.log')
for key in ['typecheck','render','story','scenes','core']:
 assert key+' exit 0' in text('checks/repeat/summary.txt').splitlines()
assert text('checks/rejoin/exit').strip()==rev+' exit 0'
for i in range(1,4):
 assert 'gone ok' in text(f'checks/rejoin/gone-{i}.log')
assert 'the fern pot stands on the tabletop' in text('checks/a6834e1-story.log')
assert 'start,saved ok' in text('checks/7ea96ea-story-start-saved.log')
print('Initial five checks: Story failed in gone. Three isolated replays passed. Repeat on',rev)
print(text('checks/repeat/summary.txt').strip())
print('Release remains held regardless of rerun.')
assert 'Independent build verified: True' in text('inventory.txt')
print('Saved independent build inventory:',text('inventory.txt').splitlines()[0])
assert (b/'after.js').read_text().count("shot('title')")==1
base=hashes(q.parent/'first-screen-5b6b6f5/candidate.sha256')
new=hashes(q/'candidate.sha256')
assert len(base)==len(new)==536
immutable=lambda f:{p:h for p,h in f.items() if p!='index.html' and not p.endswith('.js')}
assert immutable(base)==immutable(new)
print(len(immutable(new)),'unchanged non-script assets excluding index.html')
if len(sys.argv)>1:
 d=Path(sys.argv[1])
 assert new=={str(p.relative_to(d)):digest(p) for p in d.rglob('*') if p.is_file()}
 print('All',len(new),'local build digests match')
data=v['run']()
assert data==json.loads(text('results.json'))
assert data['before']['html']==base['index.html'] and data['after']['html']==new['index.html']
assert data['before']['renderer']==data['after']['renderer']
baseEvents=v['records'](q.parent/'first-screen-5b6b6f5/bench/5b6b6f5-high/marks.jsonl')
now=events('timing')
sources=[q.parent/'first-screen-5b6b6f5/bench/5b6b6f5-high',b/'timing']
for src,es,(name,r) in zip(sources,[baseEvents,now],data.items()):
 end=v['cut'](es)
 assert all(e['type']!='capture' for e in es[:es.index(end)])
 assert r['heads']==13 and r['sharedGets']==45 and r['sharedBytes']==2611288
 source,=v['records'](src/'source.jsonl')
 samples=[(s['at']-source['at'],s['busy']) for s in v['records'](src/'system.jsonl') if s['busy'] is not None]
 def load(a,b):
  busy=[x for t,x in samples if a<=t<b]
  return f'{statistics.median(busy)*100:.2f}% / {max(busy)*100:.2f}%'
 for label,metric,a,z in [
    ('menu',str(r['menu'])+' ms',0,end['menu']),
    ('Free roam to movement',str(r['delay'])+' ms',end['action'],end['controlled']),
    ('first minute p95',str(r['play']['p95'])+' ms from '+str(r['play']['samples'])+' intervals',end['controlled'],end['controlled']+60000)]:
  cpu=load(a,z)
  assert cpu in text('report.md') and cpu in text('comparison.html')
  print(name,label,metric,'host CPU median / peak',cpu)
 print(name,'bytes through menu',r['throughMenu'])
 assert r['play']['samples']==7 and round(r['travelM']*100,1)==9.7
assert data['before']['throughMenu']==225782611 and data['after']['throughMenu']==225801689
assert data['after']['first']['maxTask']==120289
assert data['after']['groups']['js']-data['before']['groups']['js']==4010
assert data['after']['groups']['/models/people']-data['before']['groups']['/models/people']==15068
assert data['after']['programs']['rounds']==12
viz=json.loads(text('bench/visibility.json'))
assert viz['population'][0]['cars']==0 and viz['population'][1]['cars']==9
assert viz['population'][0]['people']==1 and viz['population'][1]['people']==23
assert len(viz['models'])==24 and sum(e['fleet']=='boats' for e in viz['models'])==15
assert viz['errors']==0 and not viz['missing']
assert len(viz['budget'])==9
assert len([e for e in now if e['type']=='capture'])==6
end=v['cut'](now)
assert end['cacheAtStart']>0
poses=end['poses']
directed=[(i,p) for i,p in enumerate(poses) if p.get('focus') is not None and not p['action']]
i,first=directed[0]
assert i==1 and poses[0]['cached']==452 and first['cached']==461
assert first['newCacheEntries']==9 and sum(p['newCacheEntries'] for p in poses)==9
assert first['fern'] and first['pot'] and first['fov']==28
assert math.dist(first['eye'],[572.4,3.5,-118.9])<.02
print('First directed camera',first['eye'],'interval before',first['dt'],'ms, to following tick',poses[i+1]['dt'],'ms. Cache insertions between tick completions 1 and 2',first['newCacheEntries'])
print('All recorded live pipeline insertions',sum(p['newCacheEntries'] for p in poses))
assert "Uncaught TypeError: Cannot read properties of null (reading 'width')" in [e['message'] for e in events('after') if e['type']=='error']
shots={'before':{},'after':{}}
for name,count in [('before',7),('after',1),('timing',6)]:
 es=events(name)
 dest='before' if name=='before' else 'after'
 src=base if dest=='before' else new
 assert v['records'](b/name/'source.jsonl')[0]['hash']==src['index.html']
 captures=[e for e in es if e['type']=='capture']
 assert len(captures)==count
 shots[dest].update({e['name']:e for e in captures})
 originals=hashes(b/name/'originals.sha256')
 assert len(originals)==count
 for path,h in originals.items():
  p=Path(path); e=shots[dest][p.stem]
  assert e['pace']['scale']==.75 and e['pace']['lean']==0
  assert e['screenBuffer']==[2981,1677] and e.get('saved',True)
  assert (q/'photos'/(name+'-'+p.stem+'.jpg')).read_bytes()[:2]==b'\xff\xd8'
  if '--originals' in sys.argv:
   assert p.stat().st_size==e['size'] and digest(p)==h
   with p.open('rb') as f: header=f.read(24)
   assert list(struct.unpack('>II',header[16:24]))==e['screenBuffer']
assert not shots['before']['title']['fern'] and shots['after']['title']['fern'] and shots['after']['title']['pot']
assert math.dist(shots['after']['title']['eye'],first['eye'])<.02
for k in ['street','water','day','dusk','fern','sun']:
 a,c=[shots[n][k] for n in ['before','after']]
 shift=math.dist(a['eye'],c['eye'])
 turn=2*math.acos(min(1,abs(sum(x*y for x,y in zip(a['q'],c['q'])))))*180/math.pi
 assert shift<.01 and turn<.1 and abs(a['hour']-c['hour'])<.001 and a['fov']==c['fov']
 if k in ('fern','sun'):assert a['fern'] and c['fern'] and c['pot']
 print(k,'shift m',round(shift,6),'rotation degrees',round(turn,6),'clock delta s',round(c['shared']-a['shared'],4))
print('Tracked warm-up work',data['after']['programs'])
print('Diagnostics only. No hardware, full route, film timing or release certification.')
