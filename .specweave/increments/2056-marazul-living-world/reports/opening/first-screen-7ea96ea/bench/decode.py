from pathlib import Path
import json,base64
d=Path('before')
lines=(d/'marks.jsonl').read_text().splitlines()
events=[json.loads(s) for s in lines]
for k in ('fern','sun'):
 shot=next((e for e in events if e['type']=='capture' and e['name']==k),None)
 if not shot:continue
 parts=sorted((e for e in events if e['type']=='part' and e['name']==k),key=lambda e:e['index'])
 assert [e['index'] for e in parts]==list(range(0,1000000*len(parts),1000000))
 buf=base64.b64decode(''.join(e['data'] for e in parts).split(',')[1],validate=True)
 assert len(buf)==shot['size'] and buf[:8]==b'\x89PNG\r\n\x1a\n'
 p=d/(k+'.png')
 if p.exists():assert p.read_bytes()==buf
 else:p.write_bytes(buf)
 print(k,len(buf))
(d/'metrics.jsonl').write_text(''.join(s+'\n' for e,s in zip(events,lines) if e['type']!='part'))
