from pathlib import Path
import sys,shutil,hashlib,subprocess,json
V,Q=map(Path,sys.argv[1:3])
def cp(a,b):
 if b.exists():
  assert a.read_bytes()==b.read_bytes(),str(a)
 else:shutil.copyfile(a,b)
for key in sys.argv[3:]:
 d=V/key; z=Q/'bench'/key;z.mkdir(exist_ok=True)
 for name in ('source.jsonl','served.jsonl','marks.jsonl','system.jsonl'):
  cp(d/('metrics.jsonl' if key=='before' and name=='marks.jsonl' else name),z/name)
 for e in map(json.loads,(z/'marks.jsonl').read_text().splitlines()):
  if e['type']!='capture':continue
  p=d/(e['name']+'.png')
  assert p.stat().st_size==e['size']
  display=Q/'photos'/(key+'-'+e['name']+'.jpg')
  if not display.exists():
   subprocess.run(['sips','-s','format','jpeg','-s','formatOptions','94',str(p),'--out',str(display)],stdout=subprocess.DEVNULL,check=True)
 (z/'originals.sha256').write_text(''.join(f'{hashlib.sha256(p.read_bytes()).hexdigest()}  {p}\n' for p in sorted(d.glob('*.png')) if not p.name.endswith('-thumb.png')))
