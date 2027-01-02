"""Recompute the first-screen evidence, including known limits. Makes no browser or network requests."""
from pathlib import Path
from collections import Counter
import json,hashlib,sys,statistics,runpy
root=Path(__file__).resolve().parent
txt=lambda f:(root/f).read_text()
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
assert __debug__
revision=txt('checks/revision').strip()
assert len(revision)==40 and revision==sys.argv[1]
assert txt('changes.txt').split()[0]==revision
assert txt('checks/exit').strip()==revision+' exit 0'
assert not txt('checks/after.txt').strip()
for test in ['startup','typecheck','render','core','story','scenes','cars','seat','city']:
 assert test+' exit 0' in txt('checks/summary.txt').splitlines()
assert 'story: all parts ok' in txt('checks/story.log')
assert 'scenes ok' in txt('checks/scenes.log')
assert 'Shared 47 vehicle textures across 205 references' in txt('bench/'+revision[:7]+'.build')
print('Nine selected checks passed on',revision)
files={name:h for h,name in (l.split('  ',1) for l in txt('candidate.sha256').splitlines())}
assert len(files)==len(txt('candidate.sha256').splitlines())
stats=json.loads(txt('inventory.json'))
if len(sys.argv)>2 and sys.argv[2]!='--simulation':
 dist=Path(sys.argv[2])
 assert files=={str(p.relative_to(dist)):sha(p) for p in dist.rglob('*') if p.is_file()}
 nonFilm=[dist/p for p in files if not p.endswith('.mp4')]
 assert len(nonFilm)==stats['codeCandidate']['nonFilmFiles']
 assert sum(f.stat().st_size for f in nonFilm)==stats['codeCandidate']['nonFilmBytes']
 print('Local build matches all',len(files),'digests.')
print('Disk excluding films',stats['codeCandidate']['nonFilmBytes'],'bytes, exceeds 220 MB')
rows=[s.split() for s in txt('physical/pairs.log').splitlines() if s.startswith('SAMPLE')]
assert len(rows)==30
print('Replayed d9081b5. Peak step and four consecutive steps, metres',*[max(float(s[i]) for s in rows) for i in [-2,-1]])
p=txt('physical/pressure.log').splitlines()
counts={s.split()[1]:int(s.split()[2]) for s in p if s.startswith('IMPACT')}
assert len(counts)==4 and set(counts.values())=={2}
schedules={}
for line in p:
 if line.startswith('UPDATES'):
  _,place,actor,data=line.split(' ',3)
  ticks=json.loads(data)
  assert actor in counts and all((t+int(actor))%period==0 for t,period in ticks)
  schedules[place]=dict(Counter(period for t,period in ticks))
assert set(schedules)=={'bed','quay','beach','planter'} and all(set(s)=={6,12,24} for s in schedules.values())
print('AI updates at each schedule',schedules)
pairs=list(map(json.loads,txt('simulation/tick-pairs.jsonl').splitlines()))
assert len(pairs)==6 and {r['rev'] for r in pairs}=={revision,txt('ancestors.txt').splitlines()[1].split()[0]}
for k in ['coords','geometry','count','trees','walk','errors']: assert len({r[k] for r in pairs})==1
assert (pairs[0]['trees'],pairs[0]['count'],pairs[0]['errors'])==(186,29944,0)
for rev in dict.fromkeys(r['rev'] for r in pairs):
 sample=[r for r in pairs if r['rev']==rev]
 assert len(sample)==3
 print(rev[:7],{k:round(statistics.median(r[k] for r in sample),2) for k in ['first','world','p95']})
print('Tree transforms and collider signatures match.')
if '--simulation' in sys.argv:sys.exit(0)
results=runpy.run_path(str(root/'bench/results.py'))['summarize'](root)
assert results==json.loads(txt('results.json'))
base=results['d9081b5-high'];current=results[revision[:7]+'-high']
assert current['source']==files['index.html']
def images(key):
 entries=map(json.loads,txt('bench/'+key+'/served.jsonl').splitlines())
 return {(e["u"],e["n"]) for e in entries if e["u"].startswith('/assets/') and e['u'].endswith('.webp')}
pics=images(revision[:7]+'-high')
assert pics==images('d9081b5-high') and len(pics)==45
assert all(files[path[1:]]==Path(path).stem for path,_ in pics)
assert not current['errors'] and current['loopErrors']==0
for name in ['tb:init:ready','tb:warm:begin','tb:warm:city','tb:warm:views','tb:warm:complete']:
 assert current['marks'][name]<=current['ready']+1
assert current['screen']==base['screen']==[2560,1440,2]
assert 'SwiftShader' in current['device'] and current['tier']=='high'
assert current['sharedRequests']==current['unique']==base['unique']==45
assert txt('payloads.tsv')==runpy.run_path(str(root/'bench/payloads.py'))['output'](root)
assert [int(x) for x in txt('payloads.tsv').splitlines()[-1].split('\t')[1:3]]==[227061970,225782611]
assert current['serverAssetBytes']==225866651
print('Candidate response bodies through menu 225782611 bytes, through end 225866651 bytes')
assert current['durationAfterControl']>=60000 and current['controlDelay']>1000
assert current['menu']>10000 and current['transferToMenuOrTimeout']>80000000
assert 'All 536 file hashes reproduced' in txt('bench/rebuilt.txt')
print('Shared vehicle response bytes',base['sharedBytes'],current['sharedBytes'])
print('Menu ms',current['menu'],'delay to movement ms',current['controlDelay'],'post-control frames',current['play'])
print('Reported transfer through menu or timeout',current['transferToMenuOrTimeout'],'bytes')
print('Hold. Diagnostic results only. No M5 GPU or release certification.')
