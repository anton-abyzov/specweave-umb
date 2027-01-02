(()=>{
  if (window.photoSequence) return 'already queued'
  const send = window.fetch
  window.photoSequence = 'queued'
  window.fetch = async function(url,...args){
    const response = await send.call(window,url,...args)
    if(url!='/bench-log'||!args[0]?.body?.includes?.('"name":"dusk"')) return response
    window.fetch = send
    try {
      const c=tb.ctx,view=document.getElementById('view')
      tb.cam(null)
      c.story.title(true)
      for (const [name,hour] of [['fern',18.6],['sun',13]]) {
        tb.hour(hour)
        c.render.cut()
        for(let k=0;k<3;k++){tb.draw(1/60); await new Promise(r=>setTimeout(r,20))}
        tb.draw(1/60)
        const info={name,eye:c.camera.position.toArray(),q:c.camera.quaternion.toArray(),fov:c.camera.fov,hour:c.clock.hour,shared:c.clock.shared,screenBuffer:[view.width,view.height],pace:c.render.pace(),lens:c.render.lens,fern:c.scene.getObjectByName('near fern')?.visible,pot:c.scene.getObjectByName('café fern pot')?.visible,errors:tb.errors.size}
        const data=await new Promise(r=>view.toBlob(r,'image/png'))
        const saved=await send('/bench-log',{method:'POST',body:JSON.stringify({type:'capture',...info,size:data.size,ms:performance.now()})})
        const file=new FileReader()
        const b64=await new Promise(resolve=>{file.onload=()=>resolve(file.result);file.readAsDataURL(data)})
        for(let j=0;j<b64.length;j+=1000000)await send('/bench-log',{method:'POST',body:JSON.stringify({type:'part',name,index:j,data:b64.slice(j,j+1000000)})})
      }
      window.photoSequence='finished'
    } catch(e) {await send('/bench-log',{method:'POST',body:JSON.stringify({type:'captureError',message:String(e),stack:e.stack})})}
    return response
  }
  return 'queued after dusk'
})()
