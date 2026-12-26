"""Verify a saved build and its check receipts, using only local files."""
import sys,json,hashlib
from pathlib import Path
q=Path(__file__).resolve().parent
rev=(q/'revision').read_text().strip()
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
def hashes(p):
 return {f:h for h,f in (r.split('  ',1) for r in p.read_text().splitlines())}
assert __debug__
assert len(rev)==40
assert (q/'integration.log').read_text().splitlines()[0]=='candidate '+rev
checks=json.loads((q/'checks.json').read_text())
groups=set()
for check in checks:
 assert check['revision']==rev
 p=q/'checks'/check['log']
 assert p.is_file(),p
 folder=p.parent
 groups.add(folder)
 assert folder.joinpath('revision').read_text().strip()==rev
 assert '%s exit %d'%(check['check'],check['exit']) in folder.joinpath('summary.txt').read_text().splitlines()
print('Candidate',rev,'receipts',len(checks),'groups',len(groups))
passed={v['check'] for v in checks if v['exit']==0}
print('Passed',', '.join(sorted(passed)))
print('Historical nonzero attempts', [v['check'] for v in checks if v['exit']])
for p in (q/'checks').glob('*/exit'):
 assert p.read_text().startswith(rev+' exit ')
assert {'typecheck','parity','startup','render','cloth','people/crowd','water','build'}.issubset(passed)
parity=next(q/'checks'/v['log'] for v in checks if v['check']=='parity')
assert parity.read_text().count('IDENTICAL')==3
base=hashes(q.parent/'first-screen-7ea96ea/candidate.sha256')
after=hashes(q/'candidate.sha256')
unchanged=lambda h:{p:s for p,s in h.items() if not p.endswith('.js') and p!='index.html'}
assert unchanged(base)==unchanged(after)
print(len(unchanged(after)),'non-script files outside index.html match the old build')
if len(sys.argv)>1:
 d=Path(sys.argv[1])
 assert after=={str(f.relative_to(d)):sha(f) for f in d.rglob('*') if f.is_file()}
 print('Checked',len(after),'packaged files')
if (q/'pictures/marks.jsonl').exists():
 rows=[json.loads(x) for x in (q/'pictures/marks.jsonl').read_text().splitlines()]
 shots=[v for v in rows if v['type']=='capture']
 for v in shots:
  assert (q/'pictures'/(v['name']+'.png')).stat().st_size==v['size']
 print('Frames', [v['name'] for v in shots])
 print('Capture errors', [v.get('message') for v in rows if v['type']=='error'])
if (q/'evidence.sha256').is_file():
 data=hashes(q/'evidence.sha256')
 for f,h in data.items(): assert sha(q/f)==h,f
 print(len(data),'evidence digests verified')
import runpy
assert sha(q/'methods/coat-bf1956e.ts')==parity.read_text().splitlines()[0].split()[-1]
assert runpy.run_path(str(q/'methods/load.py'))['analyze'](q/'checks')==checks
if 'people' in passed:
 log=next(q/'checks'/v['log'] for v in checks if v['check']=='people').read_text()
 assert 'contact: all parts ok' in log
 assert 'PASS banyan_0 regression hit the intended target at 30 m/s' in log
 assert 'PASS net_heap regression hit the intended target at 30 m/s' in log
 assert 'all 30 measured by shape' in log
 print('Contact checks included inside people')
print('Host samples and old solver fingerprint verified')
if (q/'checks/runner.json').exists():
 change=json.loads((q/'checks/runner.json').read_text())
 assert change['revision']==rev and change['rerunDigest']==sha(q/'methods/run.sh')
 assert [c['check'] for c in checks if c['start']<=change['modified']<=c['end']]==['rivals']
 assert any(c['check']=='rivals' and c['exit']==0 and c['start']>change['modified'] for c in checks)
 assert (q/'checks/patrol/exit').read_text().strip()==rev+' exit 0'
 print('Runner change affects only the superseded patrol result. Separate rerun present.')
if (q/'validate_frame.py').exists():runpy.run_path(str(q/'validate_frame.py'))

latest={v['check']:v for v in sorted(checks,key=lambda r:r['start'])}
assert len(latest)==33 and not any(v['exit'] for v in latest.values())
assert [v['log'] for v in checks if v['exit']]==['gl/samplers.log']
assert latest['samplers']['log']=='gl2/samplers.log'
assert sha(q/'checks/gl/sampler-probe.js')==sha(q/'checks/gl2/sampler-probe.js')
assert json.loads((q/'checks/gl2/samplers.log').read_text().splitlines()[-1])['ok']
for group in ('integration','quiet','patrol','first','gl2'):
 assert (q/'checks'/group/'exit').read_text().strip()==rev+' exit 0'
assert (q/'checks/gl/exit').read_text().strip()==rev+' exit 1'
for k in ('cloth','people/crowd','paired'):
 assert latest[k]['log'].startswith('quiet/') and latest[k]['median_pct'] is not None
assert all(d['hash']==after['index.html'] for d in map(json.loads,(q/'pictures/source.jsonl').read_text().splitlines()))
assert not [v for v in rows if v['type']=='error']
assert not next(v for v in rows if v['type']=='checks')['failures']
print('All 33 latest check results passed. Initial sampler timeout and retry verified.')
car_index=json.loads((q/'models.json').read_text())
assert car_index['entries']==14
for key,expected in (('initial',39122316),('deferred',6379180)):
 files=car_index[key]['files']
 assert len(files)==26 and sum(files.values())==expected==car_index[key]['bytes']
 if len(sys.argv)>1:
  assert all((Path(sys.argv[1])/path.removeprefix('/')).stat().st_size==size for path,size in files.items())
rows=[json.loads(s) for s in (q/'adapter/source.jsonl').read_text().splitlines()]
assert rows and all(x['hash']==after['index.html'] for x in rows)
runpy.run_path(str(q/'check_near.py'))
