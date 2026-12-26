# Confirm the rendering backend using the saved canvas event. The adapter log alone
# can cover more than one navigation in the same Persi tab.
from pathlib import Path
import sys,json
p=Path(__file__).resolve().parent
a=p/'adapter'
events=[json.loads(s) for s in (a/'marks.jsonl').read_text().splitlines()]
def record(what):
 z=[v for v in events if v['type']==what]
 assert len(z)==1,(what,len(z))
 return z[0]
assert not [v for v in events if v['type'] in ('error','validation','lost')]
assert not [v for v in events if v['type']=='console' and 'cars: model' in v['message']]
player=record('first-player')
staged=record('first-close')
assert any(v.get('ok') and v['file']=='/models/vehicles/muscle/lod0.glb' for v in player['runs'])
shots={v['name']:v for v in events if v['type']=='capture' and v.get('saved')}
assert {'title','day','street','skyline'}<=shots.keys()
assert shots['title']['menu']
for r in (player,staged,shots['street'],shots['day']):
 assert r['levels']==[0] and r['meshes'][0]>1 and r['visible'] and r['model']=='muscle',r
 assert r['id']==player['id'] and not r['errors'] and r['phase']=='roam'
for k,r in shots.items():
 buf=(a/(k+'.png')).read_bytes()
 assert len(buf)==r['size'] and [int.from_bytes(buf[i:i+4],'big') for i in (16,20)]==r['buffer']
 assert r['webgl']==shots['title']['webgl'] and r['tier']=='high'
 assert not r['errors']
print('High, confirmed LOD0, driver','WebGL2' if shots['title']['webgl'] else 'WebGPU', 'subjects',sorted(shots))
