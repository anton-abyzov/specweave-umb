from pathlib import Path
import json,sys,re,runpy,hashlib
q=Path(sys.argv[1])
root=Path(__file__).parent
old='06c29189dfae15471c3b5ed145c306dffe0f8c34'
prev=q/'previous'
p=prev/'06c2918'
p.mkdir(exist_ok=True,parents=True)
load=runpy.run_path(str(root/'load.py'))
for part in ('first','gl','integration'):
 d=root/(old+'-'+part)
 checks=load['analyze'](d)
 assert all(v['revision']==old for v in checks)
 for v in checks:
  v['source']=str(d/v['log'])
  v['sha256']=hashlib.sha256(Path(v['source']).read_bytes()).hexdigest()
 (p/(part+'.json')).write_text(json.dumps(checks,indent=2)+'\n')
 for filename in {'cloth.log','people-crowd.log','campaign/story.log','passengers/people.log','patrol/rivals.log','exit'}:
  src=d/filename
  if src.is_file():(p/(part+'-'+filename.replace('/','-'))).write_bytes(src.read_bytes())
source=Path('/Users/anton/Projects/github/specweave-umb/tidebreak-run/.specweave/reports/threads/2026-12-26-tidebreak-run-high-preset-startup-4467a7-37a3df.md')
text=source.read_text()
required=['7ea96ea','328.500 s (14.19%','354.355 s (14.67%','21.490 s (55.47%','7 intervals (57.15%','9098.4 / 9098.4 / 9098.4 ms','9096 ms','122.054 s (11.55%','9.69 cm']
for v in required:assert v in text,v
(prev/'release-timing.md').write_text(f'# Release timing reference for the old build\n\n[Source]({source})\n\n'+text[text.index('## Results with host load'):text.index('The [prior pair]')].rstrip()+'\n')
