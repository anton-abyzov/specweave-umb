"""Check the staged package independently of the packaging script."""
from pathlib import Path
import hashlib,os,sys,subprocess,json,collections
def git(*a):
    return subprocess.check_output(['git',*a],text=True).strip()
def sha(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()
rev = git('rev-parse',sys.argv[1]+'^{commit}')
S=Path(os.environ['S']); X=Path(__file__).parent
r=S/('release-'+rev[:10]); e=Path.home()/'.specwithcode/m4/evidence'/('tidebreak-scenes-'+rev[:10])
for file in [r/'REV',e/'revision',e/'checked-package']:
    assert file.read_text().strip()==rev, file
assert (r/'HOLD').read_bytes()==(e/'HOLD').read_bytes()
out={'candidate':rev,'package':str(r),'evidence':str(e),'receipts':{},'history':{},'models':{},'status':'Local build only. Hold.'}
for ref in 'b750f7d bf1956e a39a90e 7475b39 b8a9483 286b39d c4c10af 239aec9 3005175 eaa6787 183fbec c7ce835 7cd9b14 5bf2a1a 91b7e17 11f16e3 befbbd8 f600f89 aaf13f2 122f2b6 b07f2a0 ffda709 296985b 5340e01 d97a796 1ad8e7b 0b7624e d222766 5957493'.split():
    git('merge-base','--is-ancestor',ref,rev)
    h,subject=git('log','-1','--format=%H %s',ref).split(' ',1)
    out['history'][h]=subject
for kind,ref in [('people','f600f89'),('vehicles','7cd9b14')]:
    name='public/models/'+kind
    tree=git('rev-parse',rev+':'+name)
    assert tree==git('rev-parse',ref+':'+name)
    out['models'][kind]={'commit':git('rev-parse',ref),'source git tree':tree}
for suffix in ['','-a','-b']:
    base=r/'site'/('dist'+suffix)
    file=e/('hosted'+suffix+'.sha256')
    expected={n:h for h,n in (l.split('  ',1) for l in file.read_text().splitlines())}
    actual={p.relative_to(base).as_posix():sha(p) for p in base.rglob('*') if p.is_file()}
    assert actual==expected and len(actual)==len(file.read_text().splitlines()), base
    out['receipts'][file.name]={'files':len(expected),'sha256':sha(file)}
    if not suffix: primary=actual
    if suffix=='-b':
        assert all(actual.get(k)==v for k,v in primary.items())
        out['retained scripts']=len(actual)-len(primary)
for file,base in [(e/'workers.sha256',r),(e/'media.sha256',r/'site/dist-b')]:
    for row in file.read_text().splitlines():
        h,n=row.split('  ',1)
        assert sha(base/n)==h,n
    out['receipts'][file.name]={'files':len(file.read_text().splitlines()),'sha256':sha(file)}
paths=git('ls-tree','-r',rev,'public','src','server','tests','docs/assets','art/props/sources.py','art/foliage/atlas.py','package.json','package-lock.json').splitlines()
for l in paths:
    meta,key=l.split('\t',1)
    p=r/'game'/key
    blob=p.read_bytes()
    assert hashlib.sha1(b'blob %d\0'%len(blob)+blob).hexdigest()==meta.split()[-1],key
out['checked source blobs']=len(paths)
for kind,n in [('people',114),('vehicles',88)]:
    keys=[k for k in primary if k.startswith('models/'+kind+'/') and k.endswith('.glb')]
    assert len(keys)==n
    for k in keys + ['models/'+kind+'/manifest.json']:
        if kind=='people' or k.endswith('.json'):
            assert sha(r/'game/public'/k)==primary[k],k
    out['models'][kind]['glb files']=len(keys)
assert 'Verified exact image and geometry bytes' in (e/'build.log').read_text()
out['vehicle build']=(e/'build.log').read_text().splitlines()[-1]
out['surface samples']={}
for k in ['models/props/rock_a.glb','models/foliage/leaf_color.ktx2','models/foliage/leaf_normal.ktx2','textures/asphalt_worn/color.ktx2','textures/asphalt_worn/normal.ktx2','textures/asphalt_worn/arm.ktx2']:
    h=sha(r/'game/public'/k)
    assert primary[k]==h,k
    out['surface samples'][k]=h
(e/'inventory.json').write_text(json.dumps(out,indent=2,ensure_ascii=False)+'\n')
print(rev, out['receipts'], len(out['history']),len(paths))
