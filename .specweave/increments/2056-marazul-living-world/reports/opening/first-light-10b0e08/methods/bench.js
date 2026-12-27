;(()=>{
// Functional captures only. The game stays at the chosen native viewport and Auto.
// Stop wall time at the very first ready mark. The release agent owns time trials.
const log=(type,fields={})=>fetch('/bench-log',{method:'POST',body:JSON.stringify({type,...fields})}).catch(()=>{})
const getting=HTMLCanvasElement.prototype.getContext
HTMLCanvasElement.prototype.getContext=function(kind,...args){
 const gl=getting.call(this,kind,...args)
 if(gl&&this.id==='view'&&kind==='webgl2'){
  const ext=gl.getExtension('WEBGL_debug_renderer_info')
  log('renderer',{kind,device:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):null})
 }
 return gl
}
const counted=new Set()
const observe=new PerformanceObserver(list=>{
 for(const e of list.getEntries()){
  if(!e.name.startsWith('tb:')||counted.has(e.name))continue
  counted.add(e.name)
  log('phase',{key:e.name})
 }
})
observe.observe({type:'mark',buffered:true})
const pause=()=>new Promise(resolve=>setTimeout(resolve,60))
const status=()=>{
 const c=window.tb?.ctx
 return c?{tier:c.render.tier,webgl:!!c.renderer.backend.isWebGLBackend,pace:c.render.pace(),errors:[...tb.errors.keys()],phase:c.mission.phase,hold:c.story.run.hold,live:c.story.live,film:c.story.film?.id,hero:c.me?.state,vehicle:c.me?.vehicle,seat:c.me?.seat,eye:c.camera.position.toArray(),q:c.camera.quaternion.toArray(),lens:c.render.lens,fov:c.camera.fov}: {}
}
const fail=e=>log('error',{message:String(e?.message||e),stack:String(e?.stack||'').slice(0,750)})
addEventListener('unhandledrejection',e=>fail(e.reason))
addEventListener('error',e=>fail(e.error||e.message))
for(const level of ['warn','error']){
 const original=console[level]
 console[level]=function(...args){
  const s=args.map(String).join(' ')
  if(level==='error'||/cars: model|shader|pipeline|compile|higher detail|Couldn.t load texture/i.test(s))log(level,{message:s.slice(0,4000)})
  return original.apply(this,args)
 }
}
const check=(condition,msg)=>{if(!condition)throw Error(msg)}
const shot=async(name)=>{
 const c=tb.ctx,view=document.querySelector('#view')
 const blob=await new Promise(resolve=>view.toBlob(resolve,'image/png'))
 if(!blob)throw Error('Canvas was not readable')
 const r=await fetch('/frame/'+name,{method:'POST',body:blob})
 check(r.ok,'upload failed '+name)
 const props=c.scene.getObjectByName('props')?.children.filter(m=>m.visible&&m.count>0&&/cafe_table|parasol|umbrella/.test(m.name)).map(m=>[m.name,m.count])
 await log('capture',{props,name,size:blob.size,buffer:[view.width,view.height],fern:!!c.scene.getObjectByName('near fern')?.visible,pot:!!c.scene.getObjectByName('café fern pot')?.visible,...status()})
}
const probe=async()=>{
 const {ctx:c,game:{loop}}=tb
 const menu=document.querySelector('.tb-menu[data-front]:not([hidden])')
 const first=shot('title')
 await c.renderer.setAnimationLoop(null);await first
 const all=performance.getEntriesByType('mark').filter(m=>m.name.startsWith('tb:'))
 const data=n=>all.find(m=>m.name===n)?.detail
 const order=all.map(m=>m.name)
 const trace=()=>performance.getEntriesByType('measure').filter(m=>m.name.startsWith('tb:'))
 const tally=key=>trace().filter(m=>m.name===key).length
 const list=k=>[...new Set(trace().filter(m=>m.name==='tb:compile').map(m=>m.detail[k]))]
 const rec=data('tb:warm:cameras')
 const phases=()=>{const count={};for(const e of trace())if(e.name==='tb:compile'){
   const id=e.detail.pass+(e.detail.async?' asynchronous':' synchronous');count[id]=(count[id]||0)+1
 }
 return count}
 await log('summary',{compiled:phases(),mapGroups:trace().filter(m=>m.name==='tb:maps').map(m=>m.detail.pass),round:tally('tb:round'),decode:tally('tb:decode'),outstanding:rec?.outstanding,views:rec?.views,failures:trace().filter(m=>m.detail?.ok===false).map(m=>m.detail.file)})
 await log('wiring',{screen:[innerWidth,innerHeight,devicePixelRatio],...{marks:order,selected:data('tb:quality'),views:rec?.views,rounds:rec?.rounds,repeats:rec?.repeats,outstanding:rec?.outstanding,menu:!!menu,buttons:[...menu?.querySelectorAll('button')||[]].map(o=>o.textContent),...status()}})
 check(menu,'The visible menu was not wired at ready')
 check(order.indexOf('tb:title:drawn')>=0&&order.indexOf('tb:title:drawn')<order.indexOf('tb:menu:interactive'),'Title order')
 check(!tb.errors.size,'Loop reported an error')
 check(c.render.tier==='high','Unexpected default quality')
 const press=label=>{const b=[...document.querySelectorAll('.tb-menu:not([hidden]) button')].find(el=>el.textContent.includes(label));check(!!b,label+' missing');b.click()}
 const advance=n=>{for(let i=0;i<n;i++)loop.step()}
 const frame=async(n=1)=>{advance(n);tb.draw(n/60); await pause()}
 const picture=async(name,hour,eye,look,fov)=>{
   tb.hour(hour);tb.cam(eye,look,fov);c.render.cut()
   for(let i=0;i<2;i++){tb.draw();await pause()}
   tb.draw();await shot(name)
 }
 try {
   press('Play the story');press('Play as Mara')
   await log('choice',status())
   for(let i=0;i<16;i++){
     await frame(6); await log('directed',{step:i,...status()})
     if(c.story.film?.showing&&c.camera.position.z>1050) break
   }
   tb.draw();await shot('opening')
   check(c.story.film?.id==='opening'&&c.story.film.showing&&c.camera.position.z>1050,'Opening not directed at lighthouse')
   const skip=document.querySelector('.tbf .skip')
   check(skip,'No skip control')
   skip.click()
   for(let i=0;i<25;i++){await frame(6);await log('skipping',{step:i,...status()});if(c.story.live&&!c.story.run.hold&&!c.story.film?.showing&&c.me.vehicle!=null)break}
   tb.draw();await shot('boat')
   const craft=c.boats.all.get(c.me.vehicle)
   check(craft&&c.story.live&&!c.story.run.hold,'No playable boat after skip')
   const at=craft.pos.clone()
   tb.input({throttle:1,move:{x:0,y:1}})
   for(let i=0;i<5;i++){advance(30); if(i===2||i===4){ tb.draw(1/30);await pause() }}
   tb.input(null)
   const p=craft.pos,behind=new tb.THREE.Vector3(4,3.8,-11).applyQuaternion(craft.quat).add(p)
   await log('moving',{speed:craft.speed,metres:at.distanceTo(p),...status()})
   await picture('wake',16.6,behind.toArray(),[p.x,p.y,p.z],45)
 }catch(e){await fail(e)}
 // Stage matching cameras on the same simulation. Make any remaining rain explicit.
 tb.input(null);tb.rain(0);tb.cam(null)
 await picture('water',18.6,[668,.75,1171],[616,13,1128],40)
 await picture('skyline',17.4,[588,19,-46],[556,5,-120],38)
 const id=tb.car('muscle',[557.2,2.2,-95],Math.PI)
 const vehicle=c.entities.get(id)
 advance(60)
 const p=vehicle.pos.toArray()
 await log('car',{id,p,rain:c.render.rain})
 await picture('day',13,[p[0]+3.4,p[1]+.55,p[2]-3.6],[p[0]-.4,p[1]+.85,p[2]+.4],42)
 await log('checks',{decode:tally('tb:decode'),materials:tally('tb:materials'),compile:tally('tb:compile'),maps:tally('tb:maps'),round:tally('tb:round'),passes:tally('tb:pass'),names:list('pass'),mapPrograms:list('material').filter(m=>/water|cloud|cover|sky/.test(m)),failures:trace().filter(m=>m.detail?.ok===false).map(m=>m.detail),...status()})
}
addEventListener('DOMContentLoaded',()=>{
 const boot=document.querySelector('#boot')
 let step=''
 const watch=new MutationObserver(async()=>{
   if(boot.dataset.step!==step){step=boot.dataset.step;log('init',{step})}
   if(!document.documentElement.dataset.ready)return
   watch.disconnect()
   try {
     if(boot.dataset.error)throw Error(boot.dataset.error)
     await probe()
   }catch(e){await fail(e)}
   finally {await log('done',status());location.replace('/complete')}
 })
 watch.observe(boot,{attributes:true});watch.observe(document.documentElement,{attributes:true,attributeFilter:['data-ready']})
})
})()
