from pathlib import Path
import sys,json,gzip,shutil
e=Path(__file__).resolve().parent
q=Path(sys.argv[1])
revision=(q/'revision').read_text().strip()
def cp(p,out):shutil.copyfile(p,out)
for f in ('coat-bf1956e.ts','gather.py','pack.py','seal.py'):
 cp(e/f,q/'methods'/f)
cp(e/(revision+'-gl')/'sampler-probe.js',q/'checks/gl/sampler-probe.js')
cp(e/(revision+'-gl')/'units.mjs',q/'checks/gl/units.mjs')
cp(e/(revision+'-gl2')/'sampler-probe.js',q/'checks/gl2/sampler-probe.js')
assert (q/'checks/gl/sampler-probe.js').read_bytes()==(q/'checks/gl2/sampler-probe.js').read_bytes()
for f in ('cars1.json' ,'cars2.json'):
 p=e/(revision+'-integration')/'passengers'/f
 if p.is_file():(q/'checks/integration/passengers'/f).write_text(json.dumps(json.loads(p.read_text()),separators=(',',':'))+'\n')
for p in (q/'checks').rglob('cpu.jsonl'):
 if len(p.read_text().splitlines())>=1500:
  compressed=p.with_suffix('.jsonl.gz')
  compressed.write_bytes(gzip.compress(p.read_bytes(),mtime=0))
  assert gzip.decompress(compressed.read_bytes())==p.read_bytes()
  p.unlink()

# Keep the unmodified terminal output beside the whitespace-clean text copy.
f=q/'checks/first/build.log'
raw=f.read_bytes()
f.with_suffix('.log.gz').write_bytes(gzip.compress(raw,mtime=0))
f.write_bytes(b'\n'.join(line.rstrip(b' \t') for line in raw.split(b'\n')))
