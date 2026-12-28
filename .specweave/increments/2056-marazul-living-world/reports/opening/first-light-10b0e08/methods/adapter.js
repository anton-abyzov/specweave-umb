;(()=>{
const add=(kind,fields={})=>fetch('/bench-log',{method:'POST',body:JSON.stringify({type:kind,...fields})}).catch(()=>{})
const reason=e=>String(e?.message??e?.error?.message??e)
addEventListener('error',e=>add('error',{message:reason(e)}))
addEventListener('unhandledrejection',e=>add('error',{message:reason(e.reason)}))
const warnings=[]
for(const k of ['warn','error']){
 const fn=console[k]
 console[k]=function(...args){
   const msg=args.map(String).join(' ')
   if(k==='error'||/cars: model|shader|pipeline|higher detail/i.test(msg)){warnings.push(msg.slice(0,1600));add('console',{message:msg.slice(0,1600)})}
   return fn.apply(this,args)
 }
}
const original=HTMLCanvasElement.prototype.getContext
HTMLCanvasElement.prototype.getContext=function(kind,...args){
 const gl=original.call(this,kind,...args)
 if(gl&&this.id==='view'&&kind==='webgl2'){
  const ext=gl.getExtension('WEBGL_debug_renderer_info')
  add('renderer',{kind,device:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):null})
 }
 return gl
}
if(navigator.gpu){
 const gpu=navigator.gpu
 const request=gpu.requestAdapter.bind(gpu)
 gpu.requestAdapter=async(...args)=>{
   const adapter=await request(...args)
   if(!adapter){add('adapter',{found:false});return adapter}
   const info=adapter.info
   add('adapter',{found:true,description:info?.description,vendor:info?.vendor,architecture:info?.architecture,fallback:info?.isFallbackAdapter})
   const device=adapter.requestDevice.bind(adapter)
   adapter.requestDevice=async(...a)=>{
    const d=await device(...a)
    d.lost.then(x=>add('lost',{reason:x.reason,message:x.message}))
    d.addEventListener('uncapturederror',x=>add('validation',{message:reason(x)}))
    return d
   }
   return adapter
 }
}
new PerformanceObserver(list=>{for(const m of list.getEntries())if(m.name.startsWith('tb:'))add('mark',{name:m.name,details:m.name==='tb:quality'?m.detail:undefined})}).observe({type:'mark',buffered:true})
const end=async()=>{
 await add('done')
 location.replace('/complete')
}
addEventListener('DOMContentLoaded',()=>{
 const w=new MutationObserver(async()=>{
  const state=document.documentElement.dataset.ready
  if(!state)return
  w.disconnect()
  try{
   if(state!=='1')throw Error(document.querySelector('#boot').dataset.error)
   const c=tb.ctx
   const view=document.querySelector('#view')
   const frame=new Promise(resolve=>view.toBlob(resolve,'image/png'))
   await c.renderer.setAnimationLoop(null)
   const data=await frame
   const response=await fetch('/frame/title',{method:'POST',body:data})
   const img={size:data.size,name:'title',buffer:[view.width,view.height],webgl:!!c.renderer.backend.isWebGLBackend,tier:c.render.tier,scale:c.render.pace().scale,menu:!!document.querySelector('.tb-menu[data-front]:not([hidden])'),errors:[...tb.errors.keys()],saved:response.ok}
   await add('capture',img)
   const counts={}
   for(const {detail:d} of performance.getEntriesByName('tb:compile')){
     const k=d.pass+(d.async?' async':' synchronous')
     counts[k]=(counts[k]||0)+1
   }
   await add('pipelines',{counts})
   const go=[...document.querySelectorAll('.tb-menu[data-front]:not([hidden]) button')].find(b=>b.textContent.includes('Free roam'))
   if(!go)throw Error('Free roam row absent')
   go.click()
   tb.cam(null);tb.rain(0);tb.hour(13)
   const step=n=>{for(let i=0;i<n;i++)tb.game.loop.step()}
   const nextFrame=()=>new Promise(resolve=>setTimeout(resolve,75))
   step(15)
   tb.go([561,2.2,-104],Math.atan2(-3.8,9))
   step(40)
   tb.draw();await nextFrame()
   const id=tb.car('muscle',[557.2,2.2,-95],Math.PI),car=c.entities.get(id)
   step(60)
   const p=car.pos.toArray()
   const runs=performance.getEntriesByName('tb:decode').map(x=>x.detail).filter(x=>x.file?.includes('/vehicles/muscle/'))
   const status=()=>{
     const children=car.object?.children.filter(x=>x.visible&&x.userData.vehicleLod!=null)??[]
     return {id,model:car.model,p,player:c.me.pos.toArray(),visible:car.object?.visible,levels:children.map(x=>x.userData.vehicleLod),meshes:children.map(x=>x.children.length),eyes:c.camera.position.toArray(),range:c.camera.position.distanceTo(car.pos),fov:c.camera.fov,phase:c.mission.phase,errors:[...tb.errors.keys()]}
   }
   const get=async(name)=>{
     const state=status(),blob=await new Promise(resolve=>view.toBlob(resolve,'image/png'))
     const response=await fetch('/frame/'+name,{method:'POST',body:blob})
     await add('capture',{name,size:blob.size,webgl:!!c.renderer.backend.isWebGLBackend,buffer:[view.width,view.height],tier:c.render.tier,...state,saved:response.ok})
   }
   tb.draw()
   const normal=status()
   await get('street')
   await add('first-player',{...normal,runs,warnings})
   tb.hour(13);tb.cam([p[0]+3.4,p[1]+.55,p[2]-3.6],[p[0]-.4,p[1]+.85,p[2]+.4],42);c.render.cut()
   tb.draw()
   await add('first-close',status())
   await nextFrame()
   tb.draw();await nextFrame()
   tb.draw()
   await get('day')
   tb.rain(0);tb.hour(16.7);tb.cam([455,31,-68],[97,84,-295],53);c.render.cut()
   for(let j=0;j<2;j++){tb.draw();await new Promise(resolve=>setTimeout(resolve,60))}
   tb.draw()
   const city=await new Promise(resolve=>view.toBlob(resolve,'image/png'))
   const citySaved=await fetch('/frame/skyline',{method:'POST',body:city})
   await add('capture',{name:'skyline',size:city.size,webgl:!!c.renderer.backend.isWebGLBackend,buffer:[view.width,view.height],tier:c.render.tier,eye:c.camera.position.toArray(),errors:[...tb.errors.keys()],saved:citySaved.ok})
  }catch(e){await add('error',{message:reason(e)})}
  await end()
 })
 w.observe(document.documentElement,{attributes:true,attributeFilter:['data-ready']})
})
})()
