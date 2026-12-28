"""Match the measured server responses to the official manifest and opening camera samples."""
from pathlib import Path
import json,collections,re,sys
p=Path(__file__).resolve().parent
def read(name):return list(map(json.loads,(p/'timing'/name).read_text().splitlines()))
manifest=json.loads((Path(sys.argv[1])/'models/vehicles/manifest.json').read_text())
models={}
for name,m in manifest.items():
 for f in [m,*m.get('lods',[])]:
  u=f['url']
  group=(m['kind'],'near' if u==m['url'] else 'other')
  if u in models:assert models[u]==group
  models[u]=group
start=read('source.jsonl')[0]['at']
end,=(r for r in read('marks.jsonl') if r['type']=='done')
body=collections.Counter()
for r in read('served.jsonl'):
 if r['at']<=start+end['menu'] and r['u']!='/' and r['n']>0:body[r['u']]+=r['n']
costs=collections.Counter()
for u,n in body.items():
 if u in models:costs[' '.join(models[u])]+=n
 elif u.startswith('/textures/'):costs['textures']+=n
 else:costs['rest']+=n
print('Measured bytes by category',dict(costs))
print('Nearest vehicle files plus world textures',sum(costs[k] for k in ('car near','boat near','textures')))
print('Remaining if every other vehicle level could wait',sum(body.values())-costs['car other']-costs['boat other'])
print('Remaining even if all vehicle geometry could wait',costs['textures']+costs['rest'])
data=json.loads((p/'visibility.json').read_text())
assert data['errors']==0 and len(data['models']) and len(data['budget'])==9
print('Simulation entities',dict(collections.Counter(m['fleet'] for m in data['models'])),'without manifest',len(data['missing']))
lines=['Pose group\tType\tLevel files\tGET bytes\tModel URLs']
for n,tag in ((1,'Leaf'),(3,'Title'),(9,'All nine')):
 for kind in ('car','boat'):
  needed={u for frame in data['budget'][:n] for e in frame['candidates'] for u in e['options'] if models[u][0]==kind}
  lines.append('\t'.join([tag,kind,str(len(needed)),str(sum(body[u] for u in needed)),', '.join(sorted(needed))]))
  print(tag,kind,len(needed),'possible level files',sum(body[u] for u in needed),'bytes')
(p.parent/'visibility.tsv').write_text('\n'.join(lines)+'\n')
