"""Check the archived physical integration receipts. This never launches a game or changes a gate."""
import sys, hashlib, json, collections, re
from pathlib import Path
root=Path(__file__).resolve().parent
def txt(name):
    return (root/name).read_text()
def digest(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()
def expect(path,needle):
    assert needle in txt(path), (path,needle)
def exact(path,val):
    assert txt(path).strip()==val,(path,txt(path)[:100])
def seats(folder,actors):
    path=folder+'seat.log'
    expect(path,'seats ok: 13 inertias, 9 cabins, 120 bodies, '+str(30*len(actors))+' ways in and out')
    rows={}
    for v in re.finditer(r'^(\w+) seat (\d) (\w+): (\d+) steps, peak wrist/ankle step (\d+)/(\d+) mm, after release (\d+) mm, crown clearance in/seated/out (-?\d+)/(-?\d+)/(-?\d+) mm$',txt(path),re.M):
        model,pos,actor=v.groups()[:3]
        assert (model,pos,actor) not in rows
        steps,hand,foot,release,*crown=map(int,v.groups()[3:])
        assert steps>0 and hand>0 and foot>0 and 0<=release<50 and min(crown)>0,v.group(0)
        rows[model,pos,actor]=(steps,hand,foot,release,*crown)
    marks={(k,i) for k,i,a in rows}
    assert len(marks)==30 and len({k for k,_ in marks})==9
    assert set(rows)=={(k,i,a) for k,i in marks for a in actors}
    print(path, len(rows),'entry/exit cycles, peak wrist displacement after release',max(r[3] for r in rows.values()),'mm, min clearance',*[min(r[j] for r in rows.values()) for j in (4,5,6)],'mm')
    return rows
def check():
    assert __debug__
    rev=txt('checks/revision').strip()
    assert re.fullmatch('[a-f0-9]{40}',rev)
    if len(sys.argv)>1: assert sys.argv[1]==rev
    for line in txt('receipts.sha256').splitlines():
        h,f=line.split('  ',1)
        assert digest(root/f)==h,f
    print('Local checks only.',rev)
    exact('checks/exit',rev+' exit 0')
    exact('checks/after.txt','')
    summary=txt('checks/summary.txt').splitlines()
    expected=set(txt('checks/available').split())-{'ui','units','contact'}|{'repeat'}
    assert sorted(summary)==sorted(x+' exit 0' for x in expected)
    assert len(expected)==27
    expect('checks/not-run','ui (headless browser)')
    expect('checks/not-run','units (headless browser)')
    print('27 of 29 named checks including nested contact. Extra stress replay. UI and WebGL units excluded.')
    for f in ('players','packed','side','east','west'):
        exact('checks/'+f+'/revision',rev)
        exact('checks/'+f+'/summary.txt',('seat' if f in ['players','packed'] else 'net/journey')+' exit 0')
    for f,s in [('people','people ok, 19 parts'),('people','contact: all parts ok'),('people','lying copy reached from 8 of 8 directions'),('people','PASS 92 kinds, 3724 ways'),('people','PASS 93 kinds, 3884 ways'),('people','all 30 measured by shape'),('repeat','Confirmed dock barrier at 22 m/s'),('rivals','rivals: 60 scenes ok'),('story','story: all parts ok'),('leads','leads: all parts ok'),('story','start,saved ok'),('story','end ok'),('net','net ok'),('private','private check passed'),('push','push: all parts ok')]:
        expect('checks/'+f+'.log',s)
    for s in ['launch.under','launch.tail','foot.lamp','foot.edge','orders.off','police.both']:
        expect('checks/rivals.log','ok '+s+':')
    for branch in ['side','east','west']:
        r=txt('checks/'+branch+'/net-journey.log')
        assert 'journey ok' in r and 'both aboard' in r and 'driver, passenger and bag' in r
        m=re.search(r'([\d.]+) won '+branch+r' (\d+) CR per player',r)
        assert m and float(m.group(1))<600 and int(m.group(2))>0
        print(branch, m.group(1),'simulated seconds,',m.group(2),'CR per player')
    allseats=seats('checks/',['mara','rio','officer_a','ped_dock_m2'])
    leads=seats('checks/players/',['mara','rio'])
    assert set(leads)<=set(allseats)
    assert leads==seats('checks/packed/',['mara','rio'])
    for k,i,a,b in [('muscle','0','rio',403),('pickup','1','mara',263),('pickup','0','rio',268)]:
        assert re.search('jump '+k+' '+i+' '+a+' out ground ground '+r'\d+ [01] '+str(b)+r'\b',txt('before/seat.log'))
        print(k,i,a,b,'mm on original step,',leads[k,i,a][3],'mm peak over two steps now')
    q=txt('checks/push.log')
    assert q.count('By their own steps: 0 (none)')==4 and q.count('Land hazards at 20 s: 0 (none)')==4
    assert q.count('hazard steps 0, observed 720 steps')==4 and q.count('AI intervals 6,12,24, pose levels 0,1,2')==4
    wet=[row for row in q.splitlines() if 'recovery edges' in row]
    assert wet and all('stable true' in r for r in wet)
    print(len(wet),'entries followed to stable dry ground')
    cars=sum([json.loads(txt('checks/cars%d.json'%i)) for i in [1,2]],[])
    batches=[json.loads(txt('checks/cars%d.json'%i)) for i in (1,2)]
    assert len(cars)==len({(i,r['id'],r['speed']) for i,batch in enumerate(batches) for r in batch})==495
    assert {r['id'] for r in batches[0]} & {r['id'] for r in batches[1]} == {'flood_mast'}
    cells=collections.defaultdict(dict)
    for i,batch in enumerate(batches,1):
        for r in batch:
            key=r['id']+(f' (group {i})' if r['id']=='flood_mast' else '')
            cells[key][r['speed']]=r['status']
    assert len(cells)==165
    assert txt('impacts.tsv').splitlines()[1:]==['\t'.join([k]+[v[j] for j in (5,15,30)]) for k,v in sorted(cells.items())]
    assert all(row['status'] for row in cars)
    assert {r['speed'] for r in cars}=={5,15,30} and len({r['id'] for r in cars})==164
    assert all((row['status']=='hit')==bool(row.get('struck')) for row in cars)
    for k in ['banyan_0','net_heap','fish_boxes']:
        hit=next(r for r in cars if r['id']==k and r['speed']==30)
        assert hit['status']=='hit' and hit['climb']<=1.25 and hit['on']<=.8
    counts=collections.Counter(r['status'] for r in cars)
    assert (counts['hit'],counts['unconfirmed'],counts['no free approach in the route sample'])==(402,40,23)
    print('Physical approaches',dict(collections.Counter(r['status'] for r in cars)))
    exact('rooms/revision',rev)
    for name in ('paired-http','paired-room','local-heist','local-story','stored-room','wallet-restart'):
        assert 'PASS' in txt('rooms/'+name+'.log').splitlines()
    exact('clients/revision',rev)
    def snapshots(log):
        rows=txt('clients/'+log+'.log').splitlines()
        assert rows[-1].startswith('Joined and retained guest body')
        return [json.loads(r[r.index('{'):]) for r in rows if r.startswith(('after ','host transfer'))]
    for host in ('old','new'):
        heist,hand=snapshots('heist-'+host)
        assert all(c['mission']=='heist' for c in heist['clients'])
        assert hand['clients'][0]['host']
    old,hand=snapshots('story-old')
    assert old['mode']=='roam' and all(c['chapter']==None for c in old['clients'])
    new,hand=snapshots('story-new')
    assert new['clients'][0]['chapter']=='false_light'
    for c in (new['clients'][1],hand['clients'][0]):
        assert c['mission']=='story' and c['story']=='unavailable' and c['chapter']==None
    control,hand=snapshots('control')
    expect('clients/control.log','Opening observed on 2 clients')
    assert all(c['chapter']=='false_light' for c in control['clients']+hand['clients'])
    print('Local Worker fixtures passed. Mixed Story failed in both host orders. Two current clients saw the opening.')
    inventory=json.loads(txt('package/inventory.json'))
    assert inventory['candidate']==rev
    exact('package/checked-package',rev)
    exact('package/revision',rev)
    assert txt('package/HOLD').strip()
    for f,meta in inventory['receipts'].items():
        assert meta['sha256']==digest(root/'package'/f)
        assert len(txt('package/'+f).splitlines())==meta['files']
    expect('checks/private.log','release-'+rev[:10]+'/site/dist-b')
    if len(sys.argv)>2:
        assert sys.argv[2]=='--package' and len(sys.argv)==3
        base=Path(inventory['package'])
        assert (base/'REV').read_text().strip()==rev and (base/'HOLD').is_file()
        for name,folder in [('hosted',base/'site/dist'),('hosted-a',base/'site/dist-a'),('hosted-b',base/'site/dist-b'),('workers',base),('media',base/'site/dist-b'),('bundle',Path(inventory['evidence']))]:
            want={n:h for h,n in (v.split('  ',1) for v in txt('package/'+name+'.sha256').splitlines())}
            assert all(digest(folder/k)==v for k,v in want.items()),name
            if name.startswith('hosted'):
                assert set(want)=={f.relative_to(folder).as_posix() for f in folder.rglob('*') if f.is_file()}
            print(name,len(want),'local files verified')
        outputs=Path(txt('package/CERT_OUT').strip())
        for stage,entries in json.loads(txt('package/bundle-raw.json')).items():
            folder=outputs/('out-'+stage)
            assert {f.relative_to(folder).as_posix():digest(f) for f in folder.rglob('*') if f.is_file()}==entries
            print(stage,len(entries),'dry-run files verified')
    print('Release held. No browser, rights, performance, service migration or deployment certification.')
if __name__=='__main__':check()
