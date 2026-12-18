import json,subprocess,sys,os,concurrent.futures as cf
repo='anton-abyzov/specwithcode'
d=sys.argv[1]; runs=json.load(open(d+'/runs1000.json'))
os.makedirs(d+'/jobs',exist_ok=True); os.makedirs(d+'/logs',exist_ok=True)
def gh(*a):
    return subprocess.run(['gh','api','--paginate',*a],capture_output=True,text=True)
targets=[(r['databaseId'],a) for r in runs if r['status']=='completed' and (r['conclusion']=='failure' or r['attempt']>1) for a in range(1,r['attempt']+1)]
def jobs(t):
    rid,a=t; f=f'{d}/jobs/{rid}-{a}.json'
    if not os.path.exists(f):
        p=gh(f'repos/{repo}/actions/runs/{rid}/attempts/{a}/jobs?per_page=100','--jq','[.jobs[]|{id,name,conclusion,started_at,completed_at}]')
        open(f,'w').write(p.stdout if p.returncode==0 else '[]')
    return t
with cf.ThreadPoolExecutor(6) as ex: list(ex.map(jobs,targets))
fl=[]
for rid,a in targets:
    txt=open(f'{d}/jobs/{rid}-{a}.json').read().replace('][',',')
    for j in json.loads(txt or '[]'):
        if j['conclusion']=='failure': fl.append((rid,a,j))
def log(x):
    rid,a,j=x; f=f'{d}/logs/{j["id"]}.log'
    if not os.path.exists(f):
        p=subprocess.run(['gh','api','--allow-escape-sequences',f'repos/{repo}/actions/jobs/{j["id"]}/logs'],capture_output=True,text=True)
        open(f,'w').write(p.stdout)
with cf.ThreadPoolExecutor(6) as ex: list(ex.map(log,fl))
print(len(targets),len(fl))
