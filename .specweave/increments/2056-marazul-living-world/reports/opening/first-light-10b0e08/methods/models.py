"""Sum unique files by the title loader's two resident levels. Match the observed requests."""
import sys,json,hashlib
from pathlib import Path
p=Path(sys.argv[1])
dist=Path(sys.argv[2])
manifest=json.loads((dist/'models/vehicles/manifest.json').read_text())
bins=[set(),set()]
entries=0
for name,v in manifest.items():
 if v['kind']!='car' or len(v.get('wheels',[None]*4))!=4:continue
 entries+=1
 urls=[v['url']]+[l['url'] for l in v['lods'] if l['url']!=v['url']]
 bins[0].update(urls[:2])
 bins[1].update(urls[2:])
assert entries==14
assert not bins[0]&bins[1]
assert [len(x) for x in bins]==[26,26]
def disk(f):return (dist/f.removeprefix('/')).stat().st_size
def fetches(name):
 requests=[json.loads(line) for line in (p/name/'served.jsonl').read_text().splitlines()]
 return {x['u']:x['n'] for x in requests if x['u'] in bins[0]|bins[1] and x['method']=='GET'}
allcars=fetches('pictures')
sets=[]
for files in bins:
 rows={k:disk(k) for k in sorted(files)}
 assert all(allcars[k]==rows[k] for k in files)
 sets.append({'bytes':sum(rows.values()),'files':rows})
print('Car GLB files',[(len(s['files']),s['bytes']) for s in sets])
(p/'models.json').write_text(json.dumps(dict(entries=entries,initial=sets[0],deferred=sets[1]),indent=2)+'\n')
