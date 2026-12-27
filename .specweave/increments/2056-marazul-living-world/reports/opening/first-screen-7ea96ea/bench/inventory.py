"""Run with the old and new dist directories, optionally also with the independent rebuild."""
import sys,hashlib,json
from pathlib import Path
q=Path(__file__).resolve().parents[1]
def digest(p):
 return hashlib.sha256(p.read_bytes()).hexdigest()
def files(d):return {str(p.relative_to(d)):digest(p) for p in sorted(d.rglob('*')) if p.is_file()}
def hashes(s):return {n:h for h,n in (line.split('  ',1) for line in s.splitlines())}
base,now,*rebuild=map(Path,sys.argv[1:])
old=files(base); new=files(now)
assert old==hashes((q.parent/'first-screen-5b6b6f5/candidate.sha256').read_text())
assert not rebuild or new==files(rebuild[0]),'different build'
def assets(d):return {p:h for p,h in d.items() if p!='index.html' and not p.endswith('.js')}
assert assets(old)==assets(new)
s=''.join(h+'  '+p+'\n' for p,h in new.items())
receipt=q/'candidate.sha256'
if receipt.exists(): assert receipt.read_text()==s
else: receipt.write_text(s)
print(len(new),'files. Same content for all',len(assets(new)),'non-JavaScript assets besides index.html.')
print(sum((now/p).stat().st_size for p in new if not p.endswith('.mp4')),'bytes excluding films.')
print('Independent build verified:',bool(rebuild))
