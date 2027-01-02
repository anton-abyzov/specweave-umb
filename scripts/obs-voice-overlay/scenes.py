# /// script
# dependencies=["websockets","pillow"]
# ///
"""Place the glow and captions from each scene's own camera settings (OBS open and idle).
uv run scenes.py  rebuild    --plan  show    --check  verify    --remove  take out
Reads position, scale, bounds, crop and enabled Crop and Mask filters. Saves no screenshots."""
import sys
from urllib.parse import urlencode
from PIL import Image
from obsws import O
CW,CH=4096,2304; PAD=70; BASE='http://127.0.0.1:47811/overlay?'
CAMERA=(1920,1080) # a closed camera reports 0x0; every camera used here is 1080p
SCENES={n:'Video Capture Device' for n in('M4 + iPhone16','M1 + iPhone16','Minisforum + iPhone16','M5 + iPhone16','M4 Built-in + iPhone16')}
SCENES.update({'StudioDisplay':'Video Capture StudioDisplay','StudioDisplay ScreenSharing':'Studio Display','Studio_Face':'Studio Display',
 'Scene':'Macbook Capture Device','PS5 Remote Window':'Camera Quadrant','All 4 Screens':'Camera Quadrant',
 'iPhone16':'Video Capture Device Full','Vertical Screen Share':'iPhone16'})
def mask(path):
    """Visible rectangle and corner radius of a mask image."""
    m=Image.open(path).convert('L').point(lambda v:255*(v>127)); x0,y0,x1,y1=m.getbbox()
    k=next(k for k in range(400) if m.getpixel((x0+k,y0+k)))
    return (x0,y0,x1,y1),round(k/0.2929),m.size
def frame(o,scene,src):
    item=[i for i in o('GetSceneItemList',sceneName=scene)['sceneItems'] if i['sourceName']==src and i['sceneItemEnabled']][-1]
    t=item['sceneItemTransform']; assert t['rotation']==0 and t['alignment']==5,(scene,'unsupported rotation or alignment')
    sw,sh=(CW,CH) if src in SCENES else CAMERA
    vis,r,off=(0,0,sw,sh),0,(0,0)
    for f in o('GetSourceFilterList',sourceName=src)['filters']:
        s=f['filterSettings']
        if not f['filterEnabled']: continue
        if f['filterKind'].startswith('crop_filter'):
            assert not any(s.get(k) for k in('left','top','right','bottom','cx','cy')),(src,'crop filter needs support')
        if f['filterKind'].startswith('mask_filter') and s.get('image_path'):
            vis,r,size=mask(s['image_path']); assert size==(sw,sh),(src,'mask size differs from camera')
    # Crop to what the scene item shows; corners stay round only where the crop leaves the mask edge.
    c=(t['cropLeft'],t['cropTop'],sw-t['cropRight'],sh-t['cropBottom'])
    v=(max(vis[0],c[0]),max(vis[1],c[1]),min(vis[2],c[2]),min(vis[3],c[3]))
    if any(abs(a-b)>2 for a,b in zip(v,vis)): r=0
    w,h=c[2]-c[0],c[3]-c[1]; x,y,sx,sy=t['positionX'],t['positionY'],t['scaleX'],t['scaleY']
    if t['boundsType']=='OBS_BOUNDS_SCALE_INNER':
        assert t['boundsAlignment']==0,(scene,'only centered bounds alignment is supported')
        sx=sy=min(t['boundsWidth']/w,t['boundsHeight']/h); x+=(t['boundsWidth']-w*sx)/2; y+=(t['boundsHeight']-h*sy)/2
    else: assert t['boundsType']=='OBS_BOUNDS_NONE',(scene,t['boundsType'])
    q=[x+(v[0]-c[0])*sx,y+(v[1]-c[1])*sy,x+(v[2]-c[0])*sx,y+(v[3]-c[1])*sy]
    q=[round(a) for a in(max(q[0],0),max(q[1],0),min(q[2],CW),min(q[3],CH))]
    return q[0],q[1],q[2]-q[0],q[3]-q[1],round(r*sx)
def plan(o):
    for sc,src in SCENES.items():
        x,y,w,h,r=frame(o,sc,src); only={'only':sc} if sc in('iPhone16','Vertical Screen Share') else {}
        l,t,rr,bb=max(x-PAD,0),max(y-PAD,0),min(x+w+PAD,CW),min(y+h+PAD,CH)
        g=dict(part='glow',x=x-l,y=y-t,w=w,h=h,r=r,**only)
        yield sc,f'Voice Glow {w}x{h} r{r}'+(' '+sc if only else ''),g,rr-l,bb-t,l,t,(x,y,w,h,r)
        W,H=1700,200
        if w>1800: cx,cy,a=x+(w-W)//2,y+h-H-40,'center'      # large frame: inside, low
        elif sc=='Studio_Face': cx,cy,a=(CW-W)//2-400,CH-H-40,'center'
        elif sc=='Vertical Screen Share': cx,cy,a=x+(w-W)//2,y+h+30,'center'
        else: cx,cy,a=x-W-40,y+h-H+20,'right'                # small frame: beside it, bottoms level
        yield sc,f'Voice Words {a}'+(' '+sc if only else ''),dict(part='caption',align=a,**only),W,H,cx,cy,None
def main():
    arg=(sys.argv[1:] or [''])[0]
    if arg not in('','--idle','--plan','--check','--remove'): sys.exit(f'unknown option {arg}; use --plan, --check or --remove')
    o=O()
    if o('GetStreamStatus')['outputActive'] or o('GetRecordStatus')['outputActive']: sys.exit('OBS is streaming or recording; nothing changed')
    if arg=='--idle': return
    if arg=='--plan':
        for p in plan(o):
            if p[-1]: print(p[0],p[-1])
        return
    P=list(plan(o)); seen={}
    for p in P:  # one OBS input per name, so a shared name must mean identical settings
        assert seen.setdefault(p[1],(p[2],p[3],p[4]))==(p[2],p[3],p[4]),(p[1],'name shared by different geometry')
    inputs={i['inputName'] for i in o('GetInputList',inputKind='browser_source')['inputs']}
    names={(p[0],p[1]) for p in P}; keep={n for _,n in names}
    if arg!='--check':
        # RemoveInput clears only the scene on screen, so take items out scene by scene.
        for sc in [x['sceneName'] for x in o('GetSceneList')['scenes']]:
            for i in o('GetSceneItemList',sceneName=sc)['sceneItems']:
                if i['sourceName'].startswith('Voice ') and (arg=='--remove' or (sc,i['sourceName']) not in names): o('RemoveSceneItem',sceneName=sc,sceneItemId=i['sceneItemId'])
        if arg=='--remove': return print('removed')
        inputs={i['inputName'] for i in o('GetInputList',inputKind='browser_source')['inputs']}
        inputs&=keep
    bad=0
    for sc,n,u,w,h,x,y,_ in P:
        url=BASE+urlencode(u)
        if arg=='--check':
            its=[i for i in o('GetSceneItemList',sceneName=sc)['sceneItems'] if i['sourceName']==n]
            ok=len(its)==1 and its[0]['sceneItemEnabled'] and (its[0]['sceneItemTransform']['positionX'],its[0]['sceneItemTransform']['positionY'])==(x,y) and all(o('GetInputSettings',inputName=n)['inputSettings'].get(k)==v for k,v in dict(url=url,width=w,height=h,webpage_control_level=2).items())
            bad+=not ok; print('ok  ' if ok else 'FAIL',sc,'|',n); continue
        st=dict(url=url,width=w,height=h,fps_custom=True,fps=30,shutdown=True,restart_when_active=False,css='',reroute_audio=False,
                webpage_control_level=2)  # read user info: lets nested overlays see which scene is live
        its=[i for i in o('GetSceneItemList',sceneName=sc)['sceneItems'] if i['sourceName']==n]
        if n in inputs: o('SetInputSettings',inputName=n,inputSettings=st)
        if its: i=its[0]['sceneItemId']
        elif n in inputs: i=o('CreateSceneItem',sceneName=sc,sourceName=n)['sceneItemId']
        else: i=o('CreateInput',sceneName=sc,inputName=n,inputKind='browser_source',inputSettings=st)['sceneItemId']; inputs.add(n)
        o('SetSceneItemTransform',sceneName=sc,sceneItemId=i,sceneItemTransform=dict(positionX=x,positionY=y))
    if arg=='--check':
        for sc in [x['sceneName'] for x in o('GetSceneList')['scenes']]:
            for i in o('GetSceneItemList',sceneName=sc)['sceneItems']:
                if i['sourceName'].startswith('Voice ') and (sc,i['sourceName']) not in names: bad+=1; print('LEFTOVER',sc,i['sourceName'])
    if bad: sys.exit(f'{bad} wrong')
    print('checked' if arg else 'applied')
if __name__=='__main__': main()
