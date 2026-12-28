// Uses both complete Node games. No external room, machine or browser.
import assert from 'node:assert/strict'
const [oldGame,newGame,mode,first]=process.argv.slice(2)
const {Sim}=await import(newGame+'/server/sim.ts')
const sim=new Sim(72)
const code='PAIRX', room=sim.room(code,mode)
const clients=[],opening=new Set()
async function join(folder,name){
 const wire=sim.player({ping:30,jitter:0,loss:0})
 const {headless}=await import(folder+'/tests/helpers.ts')
 const {configureNet}=await import(folder+'/src/net/config.ts')
 let joining=true
 configureNet({...wire.config, sleep:ms=>joining?sim.run(ms):wire.config.sleep(ms)})
 const g=await headless({room:code,name})
 joining=false
 assert(g.ctx.net.online,name+' joined')
 return {g,wire,net:g.ctx.net,kind:folder===oldGame?'old':'new'}
}
const a=await join(first==='old'?oldGame:newGame,'Mara')
const b=await join(first==='new'?oldGame:newGame,'Rio')
const current=first==='new'?a:b
function snap(tag){
 console.log(tag,JSON.stringify({mode:room.mode,clients:clients.map(({g,net,kind})=>({client:kind,host:net.host,slot:net.slot,online:net.online,people:[...g.ctx.people.all.values()].filter(p=>p.role==='player').length,body:g.ctx.me.id,chapter:g.ctx.story?.run?.chapter??null,film:g.ctx.story?.run?.film?.id??null,story:g.ctx.story?.active??'unavailable',phase:g.ctx.mission.phase,mission:g.ctx.mission.mode,errors:g.loop.errors.size}))}))
}
async function tick(n){
 for(let i=0;i<n;i++){
  await sim.run(1000/60)
  for(const {g} of clients){g.loop.step();if(g.ctx.story?.run?.film?.id==="opening")opening.add(g);for(let j=0;j<4;j++)await null}
 }
}
clients.push(a,b)
await tick(90)
snap('joined')
assert(a.net.host && !b.net.host)
assert.deepEqual([a.net.slot,b.net.slot],[1,2])
for(const {g} of clients) assert.equal([...g.ctx.people.all.values()].filter(p=>p.role==='player').length,2)
const original=b.g.ctx.me.id
b.wire.drop()
await tick(210)
snap('guest reconnect')
assert(b.wire.sockets.length>=2&&b.net.online&&b.g.ctx.me.id===original)
if(mode==='story'){
 console.log('request from current client',current.g.ctx.story.start('false_light'))
 await tick(150)
 snap('after story request')
 if(first==='current'){
  console.log('Opening observed on',opening.size,'clients')
  for(const {g} of clients) assert(g.ctx.story.active && g.ctx.story.run.chapter==='false_light' && opening.has(g))
 }
} else {
 b.g.ctx.mission.start('heist')
 await tick(120)
 snap('after heist request')
 assert.equal(room.mode,'heist')
 for (const {g} of clients) assert.equal(g.ctx.mission.mode,'heist')
}
a.net.leave()
clients.shift()
await tick(210)
snap('host transfer')
assert(b.net.host&&b.net.online&&b.g.ctx.me.id===original)
assert.equal(a.g.loop.errors.size+b.g.loop.errors.size,0)
console.log('Joined and retained guest body through a reconnect and host handover. Compare chapter and film fields separately.')
process.exit(0)
