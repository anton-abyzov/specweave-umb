from pathlib import Path
import json,sys,shutil,subprocess,hashlib
from load import analyze,stats,read
e=Path(__file__).resolve().parent
base=Path('/Users/anton/Projects/github/specweave-umb/.specweave/increments/2056-marazul-living-world/reports/opening')
rev=subprocess.check_output(['git','rev-parse','HEAD'],text=True).strip()
q=base/('first-light-'+rev[:7])
assert (e/'integration.log').read_text().splitlines()[0]=='candidate '+rev
save=lambda name,data:(q/name).write_text(json.dumps(data,indent=2)+'\n')
def cp(f,p):
 p.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(f,p)
q.mkdir(exist_ok=True)
(q/'revision').write_text(rev+'\n')
for f in ['verify.py','integration.log','trace.md']:cp(e/f,q/f)
for f in ['run.sh','suite.sh','check.sh','build.sh','parity.mjs','cpu.mjs','units.mjs','integration.sh','capture.sh','bench.mjs','bench.js','load.py']:cp(e/f,q/'methods'/f)
copy={'revision','after.txt','exit','windows.txt','lockfile','summary.txt','cpu.jsonl'}
for key in sys.argv[1:]:
 d=e/(rev+'-'+key)
 assert (d/'revision').read_text().strip()==rev
 if (d/'dist.sha256').is_file(): cp(d/'dist.sha256',q/'candidate.sha256')
 for dd in [d]+[f for f in d.iterdir() if f.is_dir() and (f/'revision').exists()]:
  for f in dd.iterdir():
   if f.name in copy or f.suffix=='.log':
    cp(f,q/'checks'/key/f.relative_to(d))
save('checks.json',analyze(q/'checks'))
pictures=e/(rev+'-pictures')
if pictures.exists():
 for f in pictures.iterdir():
  if f.suffix in ('.png','.jsonl'):cp(f,q/'pictures'/f.name)
 save('capture-cpu.json',stats(read(pictures/'system.jsonl')))
for prev in ['after-title','timing-day','timing-water','timing-fern']:
 cp(base/'first-screen-7ea96ea/photos'/(prev+'.jpg'),q/'previous'/(prev+'.jpg'))
for file in (e.parent.parent/'release').glob('all-bf1956*/shared/cloth.txt'):
 cp(file,q/'previous/cloth-bf1956e.txt')
print(q)
