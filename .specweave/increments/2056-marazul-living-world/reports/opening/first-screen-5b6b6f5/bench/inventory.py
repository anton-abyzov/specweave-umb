from pathlib import Path
import os,hashlib,json
out=Path(os.environ['out'])
v=Path(os.environ['V']); root=v.parents[1]/'release-d9081b5696'
old=root/'game/dist'; staged=root/'site/dist'; new=v/'5b6b6f5/dist'
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def inv(r):return {x.relative_to(r):x for x in sorted(r.rglob('*')) if x.is_file()}
a,b=inv(old),inv(new)
def count(map):
 paths=[p for p in map if p.suffix!='.mp4']
 return {'nonFilmFiles':len(paths),'nonFilmBytes':sum(map[p].stat().st_size for p in paths),'totalBytes':sum(x.stat().st_size for x in map.values())}
table={'base':count(a),'baseHosted':count({p:staged/p for p in a}),'codeCandidate':count(b)}
files=[p for p in a if p.suffix not in {'.js','.html'}]
assert all(p in b and sha(a[p])==sha(b[p]) for p in files)
table['identicalNonJSNonHTML']=len(files)
(out/'inventory.json').write_text(json.dumps(table,indent=2)+'\n')
(out/'candidate.sha256').write_text(''.join(f'{sha(f)}  {p}\n' for p,f in b.items()))
print(table)
