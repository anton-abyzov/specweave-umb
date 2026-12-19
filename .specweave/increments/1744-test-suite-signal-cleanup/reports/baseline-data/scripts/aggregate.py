import csv,collections,re,json,shutil
U='/Users/anton/Projects/github/specweave-umb/.specweave/increments/1744-test-suite-signal-cleanup/reports/baseline-data/'
runs=json.load(open('runs1000.json'));R={r['databaseId']:r for r in runs}
rows=list(csv.DictReader(open('flake-failures.tsv'),delimiter='\t'))
O='next-commit-passed, test/source untouched'
def short(o): return o.split(':')[0]
def fid(r):
    t=r['test']
    if t.startswith('(non-test'): return 'non-test: '+r['job']
    m=re.search(r'(\S+\.(?:test|spec)\.\w+)',t)
    if m: return m.group(1)
    if t.startswith('test-'): return 'fleet/'+t
    return t.split(':')[0]+' (package): '+t.split(': ',1)[-1][:70]
# per-test ledger (distinct runs)
def agg(keyf,fn):
    g=collections.OrderedDict()
    for r in rows:
        k=keyf(r);a=g.setdefault(k,dict(runs=set(),o=set(),e=collections.Counter(),tests=set(),jobs=set()))
        a['runs'].add(r['run']);a['o'].add((r['run'],r['attempt'],short(r['outcome'])));a['tests'].add(r['test']);a['jobs'].add(r['job'])
        if r['error']: a['e'][r['error'][:150]]+=1
    out=sorted(g.items(),key=lambda x:-len(x[1]['runs']))
    with open(fn,'w') as f:
        f.write('test_or_file\truns_failed\trerun_passed_same_sha\tnext_commit_passed_untouched\tnext_commit_passed_touched\tguard_tripped_by_pr\trerun_failed_again\tnon_test_or_no_later_pass\tdistinct_tests\tjobs\ttop_error\n')
        for k,a in out:
            c=collections.Counter(o for (_,_,o) in a['o'])
            tt=lambda s:c[s]
            f.write('\t'.join(map(str,[k if isinstance(k,str) else k,len(a['runs']),tt('rerun-passed (same SHA)'),tt(short(O)) if False else sum(1 for x in a['o'] if x[2]=='next-commit-passed, test/source untouched'),tt('next-commit-passed, test or same-folder source changed'),tt('guard test tripped by PR content; next commit passed'),tt('rerun-failed-again'),tt('non-test job; next commit passed')+tt('no passing later run on branch (abandoned or still open)'),len(a['tests']),';'.join(sorted(a['jobs'])),(a['e'].most_common(1)[0][0] if a['e'] else '').replace('\t',' ')]))+'\n')
    return out
agg(lambda r:r['test'],U+'flake-ledger.tsv'); out=agg(fid,U+'flake-by-file.tsv')
shutil.copy('flake-failures.tsv',U+'flake-failures.tsv')
# run level
byrun=collections.defaultdict(list)
for r in rows: byrun[int(r['run'])].append(r)
cls={}
for rid,rs in byrun.items():
    r=R[rid]; fin=[x for x in rs if int(x['attempt'])==r['attempt']]
    if r['event']!='pull_request': cls[rid]='N non-PR'; continue
    if r['conclusion']=='success' and r['attempt']>1: cls[rid]='A failed, passed on rerun (same SHA)'; continue
    outs=set(short(x['outcome']) for x in fin)
    if r['conclusion']=='failure' and r['attempt']>1 and outs<={'rerun-failed-again'}: cls[rid]='D failed on every attempt, no later pass'; continue
    if outs<={'next-commit-passed, test/source untouched'}: cls[rid]='B failed, next commit passed, test folder untouched (inferred flake)'
    elif outs<={'non-test job; next commit passed'}: cls[rid]='E non-test job failed (typecheck, Google, attribution), next commit passed'
    elif 'no passing later run on branch (abandoned or still open)' in outs and len(outs)==1: cls[rid]='F failed, no passing later run (abandoned or open)'
    elif outs & {'next-commit-passed, test or same-folder source changed','guard test tripped by PR content; next commit passed'}: cls[rid]='C failed, next commit changed that area or a guard caught the PR (real break)'
    else: cls[rid]='G mixed: '+'|'.join(sorted(outs))
json.dump({str(k):v for k,v in cls.items()},open(U+'flake-run-classes.json','w'),indent=0)
print(collections.Counter(cls.values()))
pr=[r for r in runs if r['event']=='pull_request' and r['status']=='completed' and r['conclusion'] in('success','failure')]
print(len(pr),sum(1 for r in pr if r['conclusion']=='failure'),sum(1 for r in pr if r['attempt']>1))
for k,a in out[:14]:
    c=collections.Counter(o for (_,_,o) in a['o']); print(len(a['runs']),k[:80],dict(c))
