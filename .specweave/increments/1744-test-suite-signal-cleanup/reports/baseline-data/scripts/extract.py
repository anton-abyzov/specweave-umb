import json,glob,re,os,sys
d=sys.argv[1]
ANSI=re.compile(r'\x1b\[[0-9;]*m'); TS=re.compile(r'^\d{4}-\d\d-\d\dT[\d:.]+Z ')
jobs={}
for f in glob.glob(d+'/jobs/*.json'):
    rid,att=os.path.basename(f)[:-5].split('-')
    for j in json.loads(open(f).read().replace('][',',') or '[]'):
        if j['conclusion']=='failure': jobs[j['id']]=(int(rid),int(att),j['name'])
out=[]
for jid,(rid,att,name) in jobs.items():
    p=f'{d}/logs/{jid}.log'
    if not os.path.exists(p): continue
    L=[TS.sub('',ANSI.sub('',l)) for l in open(p,errors='replace').read().split('\n')]
    found=[]
    for k,l in enumerate(L):
        m=re.match(r'\s*FAIL\s+(?:\S+\s+)?(\S+\.(?:test|spec)\.\w+) > (.*)$',l)           # vitest verbose FAIL
        if m: found.append(('vitest',m.group(1),m.group(2).split(' > ')[-1] if False else m.group(2),'')); continue
        m=re.match(r'\s+(\S+\.(?:test|spec)\.\w+) > (.*?): ((?:\w*Error|Error)\b.*)$',l)    # summary
        if m: found.append(('vitest',m.group(1),m.group(2),m.group(3))); continue
        m=re.match(r'(test[\w.-]+\.py)\s+FAIL\s+\d+',l)
        if m: found.append(('fleet',m.group(1),'','')); continue
        m=re.match(r'(\S+)\s+FAIL\s+\d+\s*$',l)
        if m and m.group(1)!='test-': found.append(('package',m.group(1),'',''))
    out.append(dict(job=jid,run=rid,attempt=att,name=name,found=found,tail=[l for l in L if '##[error]' in l][:2]))
json.dump(out,open(d+'/failures.json','w'))
print(len(out),sum(1 for o in out if not o['found']))
