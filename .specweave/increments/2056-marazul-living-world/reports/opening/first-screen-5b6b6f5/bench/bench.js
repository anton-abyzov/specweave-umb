;(()=>{
const now=()=>Math.round(performance.now()*10)/10,log=(type,fields={})=>fetch('/bench-log',{method:'POST',body:JSON.stringify({type,ms:now(),...fields})}).catch(()=>{})
performance.setResourceTimingBufferSize(4000)
let tasks=[],frames=[],ready=0,menu=0,action=0,controlled=0,phase='',last=0,ended=false,startPos,lastTime=0,seen=false
const res=()=>performance.getEntriesByType('resource').filter(r=>!r.name.endsWith('/bench-log')).map(r=>[new URL(r.name).pathname,Math.round(r.startTime),Math.round(r.responseEnd),r.transferSize,r.encodedBodySize])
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
const finish=async reason=>{if(ended)return;ended=true;clearInterval(timer);await new Promise(f=>setTimeout(f));await log('done',{reason,...state(),ready,menu,action,controlled,tasks,frames,marks:marks(),resources:res()});location.replace('/complete')}
const timer=setInterval(()=>{if(now()>600000)return finish('deadline');log('sample',{...state(),n:res().length,step:document.getElementById('boot')?.dataset.step,marks:marks().slice(-4)})},3500)
const key=(type)=>dispatchEvent(new KeyboardEvent(type,{key:'w',code:'KeyW',bubbles:true,cancelable:true}))
addEventListener('DOMContentLoaded',()=>{
 const el=document.getElementById('boot'),check=()=>{
  const s=el.dataset.step
  if(s!==phase){phase=s;log('step',{step:s})}
  if(document.documentElement.dataset.ready==='error')return finish('error '+el.dataset.error)
  if(!ready&&document.documentElement.dataset.ready==='1'){ready=now();log('ready',state())}
 }
 const obs=new MutationObserver(check);obs.observe(el,{attributes:true});obs.observe(document.documentElement,{attributes:true,attributeFilter:['data-ready']});check()
})
const tick=()=>{
 if(ended)return
 const t=now();if(last)frames.push([last,+(t-last).toFixed(1)]);last=t
 const b=document.querySelector('.tb-menu[data-front]:not([hidden])')
 if(!menu&&b&&ready){menu=t;log('menu',{...state(),buttons:Array.from(b.querySelectorAll('button')).slice(0,7).map(x=>x.textContent),n:res().length})}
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
