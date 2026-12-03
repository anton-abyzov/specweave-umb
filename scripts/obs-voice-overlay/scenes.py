# /// script
# dependencies=["websockets"]
# ///
"""Add the voice overlay to the webcam scenes of a running, idle OBS.
uv run scenes.py           add or update    --remove  take them out    --check  verify
Stores no screenshots. Rectangles are the visible camera frames on the 4096x2304 canvas."""
import sys
from obsws import O
PIP=(3320,1326,651,801,48); BASE='http://127.0.0.1:47811/overlay?'
# scene: (glow x,y,w,h,radius or None for full frame), (caption x,y,w,h,align)
S={n:(PIP,(1640,1927,1600,200,'right')) for n in('M4 + iPhone16','M1 + iPhone16','Minisforum + iPhone16','M5 + iPhone16','M4 Built-in + iPhone16','StudioDisplay')}
S.update({'StudioDisplay ScreenSharing':((3394,1166,702,852,0),(1714,1818,1600,200,'right')),
 'Studio_Face':((3388,940,620,880,0),(1248,2064,1600,200,'center')),
 'Scene':((3361,1560,333,593,28),(1681,1953,1600,200,'right')),
 'PS5 Remote Window':((3147,1749,901,507,0),(1467,2056,1600,200,'right')),
 'All 4 Screens':((2150,1152,1843,1152,0),(2271,2084,1600,200,'center')),
 # 'Vertical Screen Share' nests this scene, so it inherits both.
 'iPhone16':(None,(1248,2064,1600,200,'center'))})
def plan():
    for sc,(g,c) in S.items():
        if g:
            x,y,w,h,r=g; yield sc,f'Voice Glow {w}x{h}',f'part=glow&r={r}',w+80,h+80,x-40,y-40
        else: yield sc,'Voice Glow Full','part=glow&full=1',4096,2304,0,0
        x,y,w,h,a=c; yield sc,f'Voice Caption {a}',f'part=caption&align={a}',w,h,x,y
def main():
    o=O(); arg=(sys.argv[1:] or [''])[0]
    if o('GetStreamStatus')['outputActive'] or o('GetRecordStatus')['outputActive']: sys.exit('OBS is streaming or recording; nothing changed')
    inputs={i['inputName'] for i in o('GetInputList',inputKind='browser_source')['inputs']}
    if arg=='--remove':
        for n in inputs:
            if n.startswith('Voice '): o('RemoveInput',inputName=n)
        return print('removed')
    bad=0
    for sc,n,u,w,h,x,y in plan():
        items={i['sourceName']:i for i in o('GetSceneItemList',sceneName=sc)['sceneItems']}
        if arg=='--check':
            t=items.get(n,{}).get('sceneItemTransform',{}); ok=n in items and items[n]['sceneItemEnabled'] and (t['positionX'],t['positionY'])==(x,y)
            bad+=not ok; print('ok  ' if ok else 'FAIL',sc,'|',n); continue
        # Closed when hidden, so only the scene on screen holds connections.
        st=dict(url=BASE+u,width=w,height=h,fps_custom=True,fps=30,shutdown=True,restart_when_active=False,css='',reroute_audio=False)
        if n in items: i=items[n]['sceneItemId']; o('SetInputSettings',inputName=n,inputSettings=st)
        elif n in inputs: i=o('CreateSceneItem',sceneName=sc,sourceName=n)['sceneItemId']
        else: i=o('CreateInput',sceneName=sc,inputName=n,inputKind='browser_source',inputSettings=st)['sceneItemId']; inputs.add(n)
        o('SetSceneItemTransform',sceneName=sc,sceneItemId=i,sceneItemTransform=dict(positionX=x,positionY=y))
    if bad: sys.exit(f'{bad} wrong')
    print('checked' if arg else 'applied')
main()
