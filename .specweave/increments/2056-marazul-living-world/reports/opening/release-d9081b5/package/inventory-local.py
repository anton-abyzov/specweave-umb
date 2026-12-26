import os, json, hashlib, sys, re
from pathlib import Path
if not __debug__: raise RuntimeError('assertions required')
S,E,YE=[Path(os.environ[k]).resolve(strict=True) for k in ('S','E','YE')]
rev=os.environ['REV']
assert set(rev)!={'0'} or os.environ.get('KIT_FIXTURE')=='dress','the null revision is for the kit rehearsal only'
assert re.fullmatch('[0-9a-f]{40}',rev) and not rev.startswith('bf1956e')
assert (S/'REV').read_text().strip()==(E/'revision').read_text().strip()==rev
def sha(p):
    assert p.is_file() and not p.is_symlink(),p
    h=hashlib.sha256()
    with p.open('rb') as f:
        for b in iter(lambda:f.read(262144),b''): h.update(b)
    return h.hexdigest()
def tree(root):
    assert root.is_dir() and not root.is_symlink()
    full={}
    for p in sorted(root.rglob('*')):
        assert not p.is_symlink(),p
        if not p.is_dir(): full[p.relative_to(root).as_posix()]=sha(p)
    assert full
    return full
def manifest(p):
    out={}
    for line in p.read_text().splitlines():
        h,k=line.split('  ',1)
        assert re.fullmatch('[a-f0-9]{64}',h) and k not in out and k==Path(k).as_posix() and not Path(k).is_absolute() and '..' not in Path(k).parts
        out[k]=h
    assert 'index.html' in out
    return out
def same(x,y):
    diff=[k for k in sorted(set(x)|set(y)) if x.get(k)!=y.get(k)]
    if diff: raise ValueError(diff)
def marked(path,sources):
    """Wrangler's bundler names each module in a comment, relative to the folder of the config. Name it by its full path instead."""
    lines=path.read_text().split('\n')
    implied=[];seen=set()
    for i,line in enumerate(lines):
        m=re.fullmatch(r'(\s*)// ((?:\.\./)*)(\S+)',line)
        if not m: continue
        tail=m.group(3)
        hits=[x for x in sources if x.endswith('/'+tail)]
        if not hits: continue
        assert len(hits)==1,(line,hits)
        implied.append((Path(hits[0][:-len(tail)-1] or '/').parts,m.group(2).count('../')))
        lines[i]=m.group(1)+'// '+hits[0]
        seen.add(hits[0])
    assert implied,path
    deepest=max(implied,key=lambda x:len(x[0]))[0]
    depth={len(parts)+ups for parts,ups in implied}
    assert len(depth)==1 and all(deepest[:len(parts)]==parts for parts,_ in implied),('markers need one config folder',path)
    return hashlib.sha256('\n'.join(lines).encode()).hexdigest(),sorted(set(sources)-seen)
W=S/'site'
old=manifest(YE/'hosted.sha256')
new=manifest(E/'hosted.sha256')
assert all(k.startswith('assets/') for k in old.keys()-new.keys())
out={'rev':rev,'inputs':{},'outputs':{},'assets':{},'maps':{}}
for suffix,want in [('',new),('-a',{**new,**old}),('-b',{**old,**new})]:
    actual=tree(W/('dist'+suffix))
    same(actual,want);same(actual,manifest(E/('hosted'+suffix+'.sha256')))
    out['assets']['dist'+suffix]=actual
for p in ['site.toml','site-a.toml','site-b.toml','rooms.toml','previous.toml']:
    out['inputs'][str(W/p)]=sha(W/p)
raw={}
for stage in ['rooms','site-a','site-b']:
    root=Path(sys.argv[1]).resolve(strict=True)/('out-'+stage)
    files=tree(root)
    raw[stage]=files
    entry='worker.js' if stage=='rooms' else 'site.js'
    assert entry in files and entry+'.map' in files
    out['outputs'][stage]=dict(files)
    assert all(k+'.map' in files for k in files if k.endswith(('.js','.mjs'))),files
    if 'README.md' in files:
        name='tidebreak-run-rooms' if stage=='rooms' else 'tidebreak-run'
        note=(root/'README.md').read_text()
        pattern='This folder contains the built output assets for the worker "'+name+'" generated at '
        assert re.fullmatch(re.escape(pattern)+r'\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z\.\n?',note),note
        out['outputs'][stage]['README.md']=hashlib.sha256(pattern.encode()).hexdigest()

    for name in files:
        if not name.endswith('.map'): continue
        path=root/name
        m=json.loads(path.read_text())
        # Wrangler 4.171.0 writes its exact output folder as sourceRoot.
        # Reject other bases. Normalize only that path in the comparison record.
        assert m.get('sourceRoot') == str(path.parent), (path, m.get('sourceRoot'))
        m['sourceRoot'] = 'out-' + stage
        assert len(m['sources'])==len(m['sourcesContent'])>0
        sources=[]
        for k,body in zip(m['sources'],m['sourcesContent']):
            p=(path.parent/k).resolve(strict=True)
            h=sha(p)
            assert hashlib.sha256(body.encode()).hexdigest()==h,p
            assert out['inputs'].setdefault(str(p),h)==h
            sources.append(str(p))
        out['maps'][stage+'/'+name]=sources
        m['sources']=sources
        out['outputs'][stage][name]=hashlib.sha256(json.dumps(m,sort_keys=True).encode()).hexdigest()
        code=name[:-4]
        assert code in files,code
        out['outputs'][stage][code],bare=marked(root/code,sources)
        out['maps'][stage+'/'+code+' without marker']=bare
assert out['outputs']['site-a']['site.js']==out['outputs']['site-b']['site.js']
assert str(S/'game/server/worker.mjs') in out['maps']['rooms/worker.js.map']
assert all(str(W/'site.mjs') in out['maps'][k+'/site.js.map'] for k in ['site-a','site-b'])
with open(sys.argv[2],'x') as receipt:
    json.dump(raw,receipt,sort_keys=True,indent=2)
print(json.dumps(out,sort_keys=True,indent=2))
