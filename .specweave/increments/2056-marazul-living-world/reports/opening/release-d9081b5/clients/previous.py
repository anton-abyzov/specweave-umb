import subprocess,hashlib,sys
from pathlib import Path
home=Path.home()/'.specwithcode/m4'
old=(home/'evidence/tidebreak-yard-release-dec25/revision').read_text().strip()
d=home/'scratch/2026-12-25-tidebreak-yard/game'
def run(*cmd):return subprocess.check_output(['git',*cmd],text=True).strip()
paths=['server','src','tests/helpers.ts','package-lock.json','package.json']
files=[]
for line in run('ls-tree','-r',old,*paths).splitlines():
 meta,k=line.split('\t',1)
 b=(d/k).read_bytes()
 assert hashlib.sha1(b'blob %d\0'%len(b)+b).hexdigest()==meta.split()[-1],k
 files.append(k)
out=[str(d),old,str(len(files))+' source files compared']
for f in ('server/room.ts','server/rules.ts','server/worker.mjs','src/net/wire.ts'):
 assert run('rev-parse',old+':'+f)==run('rev-parse','d306b24:'+f)
 out.append(f+' identical to '+run('rev-parse','d306b24'))
print('\n'.join(out))
