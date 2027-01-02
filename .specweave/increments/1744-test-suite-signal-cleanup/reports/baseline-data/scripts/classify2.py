import json,subprocess,os,re,collections
runs=json.load(open('runs1000.json')); R={r['databaseId']:r for r in runs}
rec=json.load(open('rec.json'))
byb=collections.defaultdict(list)
for r in runs:
    if r['event']=='pull_request': byb[r['headBranch']].append(r)
for b in byb: byb[b].sort(key=lambda r:r['createdAt'])
cache=json.load(open('compare.json')) if os.path.exists('compare.json') else {}
def files(a,b):
    k=a+'..'+b
    if k not in cache:
        p=subprocess.run(['gh','api',f'repos/anton-abyzov/specwithcode/compare/{a}...{b}','--jq','[.files[].filename]'],capture_output=True,text=True)
        try: cache[k]=json.loads(p.stdout)
        except Exception: cache[k]=None
    return cache[k]
def stem(t):
    m=re.search(r'(\S+?\.(?:test|spec)\.\w+)',t)
    return m.group(1) if m else None
def classify(att,r,job,test):
    final=r['attempt']
    if att<final: return ('rerun-passed (same SHA)' if r['conclusion']=='success' else 'rerun-failed-again'),''
    if r['event']!='pull_request': return 'non-PR run',''
    later=[x for x in byb[r['headBranch']] if x['createdAt']>r['createdAt'] and x['headSha']!=r['headSha'] and x['status']=='completed' and x['conclusion']=='success']
    if not later: return 'no passing later run on branch (abandoned or still open)',''
    n=later[0]; fs=files(r['headSha'],n['headSha']); nxt=str(n['databaseId'])
    if fs is None: return 'next-run-passed (diff unavailable)',nxt
    if test.startswith('(non-test'): return 'non-test job; next commit passed',nxt
    if '.guard.' in test: return 'guard test tripped by PR content; next commit passed',nxt
    st=stem(test)
    if 'fleet' in job: scope=['scripts/studio-fleet/']
    elif 'server' in job: scope=['apps/server/'+(os.path.dirname(st) if st else 'src')]
    elif 'web' in job: scope=['apps/web/'+(os.path.dirname(st) if st else 'src')]
    else:
        m=re.match(r'([\w./-]+?): ',test); scope=[m.group(1)+'/'] if m else ['']
        if scope[0]=='contrast/': scope=['apps/web/']
    touched=[f for f in fs if any(f.startswith(sc) for sc in scope)]
    return ('next-commit-passed, test/source untouched' if not touched else 'next-commit-passed, test or same-folder source changed: '+touched[0]),nxt
rows=[]
for key,tests in rec.items():
    rid,att=map(int,key.split('-')); r=R[rid]
    for job,test,err in tests:
        res,nxt=classify(att,r,job,test)
        rows.append((rid,att,r['headBranch'],r['createdAt'][:10],job,test,err,res,nxt))
json.dump(cache,open('compare.json','w'))
with open('flake-failures.tsv','w') as f:
    f.write('run\tattempt\tbranch\tdate\tjob\ttest\terror\toutcome\tnext_run\n')
    for x in rows: f.write('\t'.join(str(c).replace('\t',' ').replace('\n',' ') for c in x)+'\n')
print(len(rows)); print(collections.Counter(x[7].split(':')[0] for x in rows))
