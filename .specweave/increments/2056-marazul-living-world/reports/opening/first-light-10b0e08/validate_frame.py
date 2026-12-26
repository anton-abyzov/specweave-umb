"""Validate the game observations without measuring time from any screenshot visit."""
from pathlib import Path
import json
p=Path(__file__).resolve().parent
def rows(path):return [json.loads(x) for x in (p/path).read_text().splitlines() if x]
data=rows('pictures/marks.jsonl')
def one(what):
 hits=[r for r in data if r['type']==what]
 assert len(hits)==1,(what,len(hits))
 return hits[0]
wire=one('wiring')
marks=wire['marks']
assert wire['menu'] and 'Free roam' in wire['buttons']
assert marks.index('tb:title:drawn')<marks.index('tb:menu:interactive')
if 'tb:distant:begin' in marks:assert marks.index('tb:menu:interactive')<marks.index('tb:distant:begin')
else:assert any(r.get('key')=='tb:distant:begin' for r in data)
assert wire['views']==9 and wire['rounds']>=wire['views']
q=wire['selected']
assert q['tier']=='high' and q['desktop'] and not q['explicit']
assert all(q[k] for k in ['motion','haze','ao','smoke','heat','shadow','relief'])
print('Auto',q)
summary=one('summary')
assert summary['decode'] and summary['round'] and summary['compiled']
assert set(summary['mapGroups'])=={'sky','open sky map','water'}
print('Shader probes',summary)
pictures={r['name']:r for r in data if r['type']=='capture'}
for name,r in pictures.items():
 assert not r['errors'],(name,r['errors'])
 assert r['tier']=='high',name
 png=(p/'pictures'/(name+'.png')).read_bytes()
 assert len(png)==r['size']
 assert [int.from_bytes(png[k:k+4],'big') for k in (16,20)]==r['buffer']
assert pictures['title']['fern'] and pictures['title']['pot']
assert any(k.startswith('cafe_table ') and count for k,count in pictures['title']['props'])
assert pictures['opening']['film']=='opening' and pictures['opening']['eye'][2]>1050
assert pictures['boat']['vehicle'] is not None and pictures['boat']['live'] and not pictures['boat'].get('hold')
assert one('moving')['metres']>0.1
assert {'title','opening','boat','wake','skyline','day','water'}<=set(pictures)
print('Title, opening, skip, movement, remote car diagnostic, water and waterfront recorded')
checks=one('checks')
print('Other messages',[(r['type'],r.get('message','')) for r in data if r['type'] in ['error','warn']])
print('Pipeline or decode failures reported',checks['failures'])
print('Unconfirmed GL draws after rehearsal',summary.get('outstanding'))
