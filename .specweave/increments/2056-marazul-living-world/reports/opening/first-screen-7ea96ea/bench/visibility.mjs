// Conservative first-view planning. No rendering and no asset changes.
// Run from the game directory at the recorded revision with node --import tsx.
import { readFileSync } from 'node:fs'
const local=path=>import(process.cwd()+'/'+path)
const { createGame }=await local('src/core/game.ts')
const { titleViews, handoverView }=await local('src/story/scene/preflight.ts')
const { PerspectiveCamera,Vector3,Frustum,Matrix4,Sphere }=await local('node_modules/three/build/three.webgpu.js')
const { ctx,loop }=await createGame()
const population=[]
const count=t=>population.push({t,cars:ctx.cars.all.size,boats:ctx.boats.all.size,people:ctx.people.all.size})
count(0)
loop.step()
count(1)
const shots=[...titleViews(),{eye:[668,.75,1171],look:[616,13,1128],fov:40},{eye:[572,3.5,-118],look:[560,3,-92],fov:32},{eye:[699,5,-79],look:[702,4,-75],fov:34},{eye:[27,3.8,263],look:[29,3.8,262],fov:34},{eye:[-118,3.75,-30],look:[-124,3.3,-42],fov:27},handoverView(ctx.water.level)]
const manifest=JSON.parse(readFileSync('public/models/vehicles/manifest.json','utf8'))
const captured=process.argv[2]&&readFileSync(process.argv[2],'utf8').trim().split('\n').map(JSON.parse).find(e=>e.type==='done')?.vehicles
if(process.argv[2]&&!captured?.some(e=>e.fleet==='boats'))throw Error('No browser boat positions')
const simulated=['cars','boats'].flatMap(fleet=>[...ctx[fleet].all.values()].map(e=>({fleet,id:e.id,model:e.model,pos:e.pos.toArray()})))
const models=captured?[...captured.map(e=>({...e,source:'browser-ready'})),...simulated.filter(e=>e.fleet==='cars').map(e=>({...e,source:'simulation-first-step'}))]:simulated
if(captured?.some(e=>e.fleet==='cars'))throw Error('First-step car population would be counted twice')
for(let k=2;k<=6;k++){loop.step();count(k)}
const budget=shots.map(({eye,look,fov},i)=>{
  const cam=new PerspectiveCamera(fov,16/9,.1,6000)
  cam.position.fromArray(eye);cam.lookAt(...look);cam.updateMatrixWorld(true)
  const frustum=new Frustum().setFromProjectionMatrix(new Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
  const candidates=[]
  for(const {id,model,pos,fleet} of models){
    const m=manifest[model];if(!m)continue
    const p=new Vector3(...pos)
    const radius=Math.hypot(...m.size)
    if(!Number.isFinite(radius))throw Error(model)
    // One full diagonal deliberately overestimates the silhouette.
    if(!frustum.intersectsSphere(new Sphere(p,radius)))continue
    const distance=cam.position.distanceTo(p)
    const d=fleet==='cars'?distance*Math.tan(fov*Math.PI/360)/.466:distance
    const options=new Set()
    for (const factor of fleet==='cars'?[.92,1]:[1,1.1]){
      let url=m.url
      for(const lod of m.lods)if(lod.url!==m.url&&d>lod.distance*factor)url=lod.url
      options.add(url)
    }
    candidates.push({id,model,distance:+distance.toFixed(2),options:[...options]})
  }
  return {i,eye,look,fov,candidates}
})
console.log(JSON.stringify({population,models,missing:models.filter(e=>!manifest[e.model]),budget,errors:loop.errors.size}))
process.exit(loop.errors.size?1:0)
