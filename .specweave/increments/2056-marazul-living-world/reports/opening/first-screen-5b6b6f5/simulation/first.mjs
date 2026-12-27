import {createHash} from 'node:crypto'
import {loadavg} from 'node:os'
import {execFileSync} from 'node:child_process'
const {createGame}=await import(process.cwd()+'/src/core/game.ts')
const {kitOf}=await import(process.cwd()+'/src/world/props/kit.ts')
const time=()=>performance.now()
const start=time()
const {ctx,loop,systems}=await createGame()
const kit=kitOf(ctx)
const trees=kit.fillers.filter(p=>/^airy_/.test(p.def.id))
const ready=time(),w=ctx.world,orig=w.fixed
let world=0
w.fixed=function(...v){const t=time();orig.apply(w,v);world+=time()-t}
loop.step()
const after=time(),sha=createHash('sha256')
for(const p of trees)sha.update(JSON.stringify([p.def.id,p.pos.toArray(),p.quat.toArray(),p.scale,p.colliders]))
const coords=sha.digest('hex'), coll=createHash('sha256')
let count=0
ctx.physics.forEachCollider(c=>{count++;coll.update(JSON.stringify([c.handle,c.shapeType(),c.translation(),c.rotation(),c.collisionGroups()]));if(c.shapeType()===ctx.R.ShapeType.TriMesh){coll.update(c.vertices());coll.update(c.indices())}})
const t0=time(),times=[]
for(let i=0;i<180;i++){const t=time();loop.step();times.push(time()-t)}
const end=time()
console.log(JSON.stringify({rev:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),trees:trees.length,walk:w.walk.length,count,coords,geometry:coll.digest('hex'),init:ready-start,first:after-ready,world,next:(end-t0)/180,peak:Math.max(...times),p95:times.sort((a,b)=>a-b)[170],load:loadavg(),errors:loop.errors.size}))
process.exit(loop.errors.size?1:0)
