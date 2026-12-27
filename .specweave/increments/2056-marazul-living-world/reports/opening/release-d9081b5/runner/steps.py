# The two folders of the switch. A: the live homepage and files, with the new files beside them. B: the new package, old scripts kept for open tabs.
import hashlib,os,shutil,subprocess
from pathlib import Path
S,E,Y,YE=(Path(os.environ[k]) for k in ('S','E','Y','YE'))
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest(); inv=lambda d:{str(p.relative_to(d)):sha(p) for p in d.rglob('*') if p.is_file()}
rd=lambda p:{k:v for v,k in (l.split('  ',1) for l in p.read_text().splitlines())}
old,new=rd(YE/'hosted.sha256'),rd(E/'hosted.sha256'); d=S/'site/dist'; assert inv(d)==new,'package differs from its list'
for t in 'ab': assert not (S/f'site/dist-{t}').exists()
a,b=S/'site/dist-a',S/'site/dist-b'
subprocess.run(['cp','-cR',str(Y/'site/dist'),str(a)],check=True); subprocess.run(['cp','-cR',str(d),str(b)],check=True)
fresh=sorted(set(new)-set(old)); kept=sorted(set(old)-set(new)); assert all(k.startswith('assets/') for k in kept),kept
for k in fresh: (a/k).parent.mkdir(parents=True,exist_ok=True); shutil.copyfile(d/k,a/k)
for k in kept: (b/k).parent.mkdir(parents=True,exist_ok=True); shutil.copyfile(Y/'site/dist'/k,b/k)
A,B=inv(a),inv(b); assert set(A)==set(B)==set(old)|set(new)
assert all(A[k]==old[k] for k in old) and all(B[k]==new[k] for k in new); differ=[k for k in B if A[k]!=B[k]]
for t,x in (('a',A),('b',B)): (E/f'hosted-{t}.sha256').write_text(''.join(f'{x[k]}  {k}\n' for k in sorted(x)))
base=(S/'site/site.toml').read_text(); assert 'directory = "./dist"' in base
for t in 'ab': (S/f'site/site-{t}.toml').write_text(base.replace('directory = "./dist"',f'directory = "./dist-{t}"'))
print(len(B),'files;',len(fresh),'new;',len(kept),'old scripts kept;','step B changes',differ); print('PASS')
