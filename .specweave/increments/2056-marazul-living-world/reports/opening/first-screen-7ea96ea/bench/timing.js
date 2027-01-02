;(()=>{
const now=()=>Math.round(performance.now()*10)/10,log=(type,fields={})=>fetch('/bench-log',{method:'POST',body:JSON.stringify({type,ms:now(),...fields})}).catch(()=>{})
performance.setResourceTimingBufferSize(4000)
let tasks=[],frames=[],ready=0,menu=0,action=0,controlled=0,phase='',last=0,ended=false,startPos,lastTime=0,seen=false
const res=()=>performance.getEntriesByType('resource').filter(r=>!r.name.endsWith('/bench-log')&&!r.name.includes('/frame/')).map(r=>[new URL(r.name).pathname,Math.round(r.startTime),Math.round(r.responseEnd),r.transferSize,r.encodedBodySize])
const marks=()=>performance.getEntriesByType('mark').filter(i=>i.name.startsWith('tb:')).map(i=>[i.name,Math.round(i.startTime)])
const state=()=>({visibility:document.visibilityState,screen:[innerWidth,innerHeight,devicePixelRatio],heap:performance.memory?.usedJSHeapSize,game:window.tb&&{backend:tb.ctx.renderer.backend.isWebGLBackend?'webgl':'webgpu',tier:tb.ctx.render.tier,adapter:tb.ctx.renderer.backend.device?.adapterInfo?.architecture,film:tb.ctx.story.film?.t,phase:tb.ctx.mission.phase,errors:tb.errors.size,clock:tb.ctx.clock.now,stats:tb.stats()}})
log('nav',{...state(),agent:navigator.userAgent})
const canvasContext=HTMLCanvasElement.prototype.getContext
HTMLCanvasElement.prototype.getContext=function(kind,...args) {
 const c=canvasContext.call(this,kind,...args)
 if(c&&this.id==='view'&&(kind==='webgl2'||kind==='webgpu')){
   const info=c.getExtension?.('WEBGL_debug_renderer_info')
   log('renderer',{kind,device:info?c.getParameter(info.UNMASKED_RENDERER_WEBGL):null})
   HTMLCanvasElement.prototype.getContext=canvasContext
 }
 return c
}
if(PerformanceObserver.supportedEntryTypes.includes('longtask'))new PerformanceObserver(list=>{for(const e of list.getEntries())tasks.push([Math.round(e.startTime),Math.round(e.duration)])}).observe({type:'longtask',buffered:true})
addEventListener('error',e=>log('error',{message:e.message,line:e.lineno}));addEventListener('unhandledrejection',e=>log('rejection',{message:String(e.reason)}))
const poses=[]
let cacheAtStart=null,vehicles=[]
function traceFrames(){
 const {ctx:c,game:{loop}}=tb
 const cache=c.renderer._pipelines?.caches
 const original=loop.tick, fern=c.scene.getObjectByName('near fern'), pot=c.scene.getObjectByName('café fern pot')
 cacheAtStart=cache?.size??null
 vehicles=['cars','boats'].flatMap(fleet=>Array.from(c[fleet]?.all?.values()??[],e=>({fleet,id:e.id,model:e.model,pos:e.pos.toArray()})))
 let additions=0
 const keep=cache?.set,own=cache&&Object.hasOwn(cache,'set')
 if(cache)cache.set=function(...args){additions++;return keep.apply(this,args)}
 loop.tick=function(dt,...args){
   const start=now(),value=original.call(this,dt,...args),end=now()
   const changed=additions;additions=0
   poses.push({start,end,dt:Math.round(dt*10000)/10,newCacheEntries:cache?changed:null,cached:cache?.size,programs:c.renderer.info?.memory?.programs,
    eye:c.camera.position.toArray(),q:c.camera.quaternion.toArray(),fov:c.camera.fov,focus:c.render.lens?.focus,fern:!!fern?.visible,pot:!!pot?.visible,
    menu:!!menu,action:!!action,controlled:!!controlled,pace:c.render.pace()})
   if(ended){loop.tick=original;if(cache){if(own)cache.set=keep;else delete cache.set}}
   return value
 }
}

const shot=async name=>{
 const {ctx:c}=tb,cam=c.camera, view=document.getElementById('view')
 const info={name,...state(),eye:cam.position.toArray(),q:cam.quaternion.toArray(),fov:cam.fov,hour:c.clock.hour,shared:c.clock.shared,screenBuffer:[view.width,view.height],pace:c.render.pace(),lens:c.render.lens,foot:c.scene.getObjectByName('café fern pot')?.position.toArray(),pot:c.scene.getObjectByName('café fern pot')?.visible,fern:c.scene.getObjectByName('near fern')?.visible}
 const blob=await new Promise(resolve=>view.toBlob(resolve,'image/png'))
 if(!blob)throw Error('Canvas was not readable')
 const response=await fetch('/frame/'+name,{method:'POST',body:blob})
 await log('capture',{...info,size:blob.size,saved:response.ok})
}
const portraits=async()=>{
 const {ctx:c}=tb
 await c.renderer.setAnimationLoop(null)
 const picture=async(name,hour,eye,look,fov)=>{
  tb.hour(hour);tb.cam(eye,look,fov);c.render.cut()
  for(let i=0;i<3;i++){tb.draw();await new Promise(r=>setTimeout(r,30))}
  tb.draw();await shot(name)
 }
 await picture('street',18.6,[567.6,2.75,-64],[561,4.2,-118],34)
 await picture('water',18.6,[668,.75,1171],[616,13,1128],40)
 const id=tb.car('muscle',[557.2,2.2,-95],Math.PI)
 const vehicle=c.entities.get(id)
 for(let i=0;i<60;i++)tb.game.loop.step()
 const p=vehicle.pos.toArray()
 await log('car',{id,p})
 for(const [name,h] of [['day',13],['dusk',18.6]])await picture(name,h,[p[0]+3.4,p[1]+.55,p[2]-3.6],[p[0]-.4,p[1]+.85,p[2]+.4],42)
 tb.cam(null);c.story.title(true)
 for (const [name,hour] of [['fern',18.6],['sun',13]]) {
   tb.hour(hour);c.render.cut()
   for(let k=0;k<3;k++){tb.draw(name==='fern'&&k===1?2/60:1/60); await new Promise(r=>setTimeout(r,20))}
   tb.draw(1/60);await shot(name)
 }
}

const finish=async reason=>{if(ended)return;ended=true;clearInterval(timer);await new Promise(f=>setTimeout(f));await log('done',{reason,...state(),poses,cacheAtStart,vehicles,cameraPasses:performance.getEntriesByName('tb:warm:cameras')[0]?.detail,ready,menu,action,controlled,tasks,frames,marks:marks(),resources:res()});try{if(controlled)await portraits()}catch(e){await log('captureError',{message:String(e),stack:e.stack})}location.replace('/complete')}
const timer=setInterval(()=>{if(now()>600000)return finish('deadline');log('sample',{...state(),n:res().length,step:document.getElementById('boot')?.dataset.step,marks:marks().slice(-4)})},3500)
const key=(type)=>dispatchEvent(new KeyboardEvent(type,{key:'w',code:'KeyW',bubbles:true,cancelable:true}))
addEventListener('DOMContentLoaded',()=>{
 const el=document.getElementById('boot'),check=()=>{
  const s=el.dataset.step
  if(s!==phase){phase=s;log('step',{step:s})}
  if(document.documentElement.dataset.ready==='error')return finish('error '+el.dataset.error)
  if(!ready&&document.documentElement.dataset.ready==='1'){ready=now();log('ready',state());traceFrames()}
 }
 const obs=new MutationObserver(check);obs.observe(el,{attributes:true});obs.observe(document.documentElement,{attributes:true,attributeFilter:['data-ready']});check()
})
const tick=()=>{
 if(ended)return
 const t=now();if(last)frames.push([last,+(t-last).toFixed(1)]);last=t
 const b=document.querySelector('.tb-menu[data-front]:not([hidden])')
 if(!menu&&b&&ready){menu=t;log('menu',{...state(),pace:tb.ctx.render.pace(),buttons:Array.from(b.querySelectorAll('button')).slice(0,7).map(x=>x.textContent),n:res().length})}
 if(menu&&!action&&t-menu>=33000){
   if(TEST==='story'){
     const play=document.querySelector('.tb-menu:not([hidden])')
     const btn=s=>[...play.querySelectorAll('button')].find(e=>e.textContent.includes(s))
     const mara=btn('Play as Mara')
     if(mara){action=now();mara.click();log('start',state())}
     else if(!seen)btn('Play the story')?.click()
   }
   else if(TEST!=='title'&&b){const free=[...b.querySelectorAll('button')].find(e=>e.textContent.includes('Free roam'));if(free){startPos=tb.ctx.me.pos.clone();action=now();free.click();key('keydown');log('action',{...state(),menuClosed:!document.querySelector('.tb-menu:not([hidden])'),position:startPos.toArray()})}}
 }
 if(action&&!controlled&&TEST!=='story'&&Math.hypot(tb.ctx.me.pos.x-startPos.x,tb.ctx.me.pos.z-startPos.z)>.06){controlled=t;key('keyup');log('control',{...state(),position:tb.ctx.me.pos.toArray()})}
 if(action&&TEST==='story'){if(tb.ctx.story.film)seen=true;if(seen&&!tb.ctx.story.film&&!tb.ctx.story.run.hold)return finish('handover')}
 if(controlled&&t-controlled>=60000||!controlled&&menu&&t-menu>=(TEST==='title'?34000:TEST==='story'?146000:145000))return finish('time')
 requestAnimationFrame(tick)
}
requestAnimationFrame(tick)
})()
