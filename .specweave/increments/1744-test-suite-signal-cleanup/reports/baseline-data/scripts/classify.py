import json,glob,re,os,sys,subprocess,collections
d='.'
runs={r['databaseId']:r for r in json.load(open('runs1000.json'))}
fails=json.load(open('failures.json'))
A=re.compile(r'\x1b\[[0-9;]*m')
# enrich package/fleet failures from artifacts
def art_tests(run,kind):
    out=[]
    base=f'art/{run}-pr-gate-logs' if kind=='pkg' else f'art/{run}-pr-gate-fleet-logs'
    for e in glob.glob(base+'/*.exit'):
        if open(e).read().strip()=='0': continue
        t=A.sub('',open(e[:-5]+'.log',errors='replace').read()); nm=os.path.basename(e)[:-5]
        if kind=='pkg':
            m=re.findall(r'^\s*(?:FAIL\s+(?:\S+\s+)?\S+ > |not ok \d+ - )(.+)$',t,re.M)
            m=[x for x in m if not x.endswith('fresh mode')] or m
            err=re.findall(r'^\s*(Error:|AssertionError|error: ).{0,140}',t,re.M)
            em=re.search(r'^\s*((?:Error:|AssertionError|error: ).{0,140})',t,re.M)
            out.append((nm.replace('pkg-','').replace('__','/'),(m[0] if m else '(name not in log)'),em.group(1).strip() if em else ''))
        else:
            em=re.search(r'^((?:\w*Error|AssertionError|FAIL)[^\n]{0,140})',t,re.M)
            out.append((nm,'',em.group(1) if em else ''))
    return out
rec=collections.defaultdict(list) # (run,attempt)-> [(job,test,err)]
for x in fails:
    if x['name']=='PR Gate': continue
    key=(x['run'],x['attempt'])
    got=False
    for k,f,t,e in [(f[0],f[1],f[2],f[3]) for f in x['found']]:
        if k=='vitest': rec[key].append((x['name'],f+' > '+t,e)); got=True
    if not got:
        if any(f[0]=='package' for f in x['found']):
            for p,t,e in art_tests(x['run'],'pkg'): rec[key].append((x['name'],f'{p}: {t}',e)); got=True
        elif any(f[0]=='fleet' for f in x['found']):
            for f in x['found']:
                if f[0]=='fleet': rec[key].append((x['name'],f[1],'')); got=True
    if not got: rec[key].append((x['name'],'(non-test step failed: '+x['name']+')',(x['tail'] or [''])[0][:120]))
json.dump({f'{k[0]}-{k[1]}':v for k,v in rec.items()},open('rec.json','w'))
print(len(rec))
