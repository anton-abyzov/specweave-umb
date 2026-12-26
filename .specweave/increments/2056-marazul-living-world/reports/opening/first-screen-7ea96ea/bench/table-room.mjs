const imp=(p)=>import(process.cwd()+'/'+p)
const {kitOf}=await imp('src/world/props/kit.ts')
const {cafeTable}=await imp('src/story/scene/near.ts')
const {configureNet}=await imp('src/net/config.ts')
const {Sim,GOOD}=await imp('server/sim.ts')
const {headless}=await imp('tests/helpers.ts')
const sim=new Sim(5)
sim.room('START','story')
async function join(name,line){
 const wire=sim.player(line);configureNet(wire.config)
 let g;headless({room:'START',name}).then(r=>{g=r})
 while(!g){await sim.run(20);await new Promise(r=>setImmediate(r))}
 return g
}
const a=await join('Ana',GOOD),b=await join('Ben',{ping:60,jitter:10,loss:0})
function at(i){for(const g of [a,b]){
const ctx=g.ctx,k=kitOf(ctx)
const p=k.all('cafe_table').filter(p=>Math.hypot(p.pos.x-570.55,p.pos.z+116.2)<1)
console.log(i,ctx.net.host,k.all('cafe_table').length,p.map(t=>[t.pos.toArray(),t.def.h,t.scale,t.quat.toArray()]),cafeTable(ctx,ctx.camera.position.clone().set(570.55,3.3,-116.2))?.toArray())}}
at(0)
for(let i=1;i<=150;i++){await sim.run(1000/60);for(const g of [a,b]){g.loop.step();for(let k=0;k<4;k++)await null}
 if(i===60){at(i);b.ctx.story.start('false_light')}
}
at(150)
process.exit(0)
