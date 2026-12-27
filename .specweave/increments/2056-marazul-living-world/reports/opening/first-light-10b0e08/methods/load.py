from pathlib import Path
import json,sys,statistics
def read(p):
 import gzip
 text=p.read_text() if p.is_file() else gzip.decompress(p.with_suffix('.jsonl.gz').read_bytes()).decode()
 return [json.loads(x) for x in text.splitlines() if x]
def stats(points):
 busy=[v['busy']*100 for v in points if v.get('busy') is not None]
 return {'samples':len(busy),'median_pct':round(statistics.median(busy),1) if busy else None,'peak_pct':round(max(busy),1) if busy else None,'load1':round(statistics.median(v['load'][0] for v in points),1) if points else None}
def analyze(d):
 data=[]
 for w in sorted(d.rglob('windows.txt')):
  rows=read(w.with_name('cpu.jsonl'))
  rev=w.with_name('revision').read_text().strip()
  for rec in w.read_text().splitlines():
   k,s,t,code=rec.split()
   points=[v for v in rows if int(s)<v['at']<=int(t)]
   data.append(dict(check=k,revision=rev,exit=int(code),start=int(s),end=int(t),**stats(points),log=str((w.parent/(k.replace('/','-')+'.log')).relative_to(d))))
 return sorted(data,key=lambda v:v['start'])
if __name__=='__main__':
 print(json.dumps(analyze(Path(sys.argv[1])),indent=2))
