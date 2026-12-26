import {cpus,loadavg} from 'node:os'
import {appendFileSync} from 'node:fs'
const f=process.argv[2]
let prev
const save=()=>{
 const [total,idle]=cpus().reduce(([a,b],c)=>[a+Object.values(c.times).reduce((n,z)=>n+z,0),b+c.times.idle],[0,0])
 const busy=prev&&total>prev.total?1-(idle-prev.idle)/(total-prev.total):null
 appendFileSync(f,JSON.stringify({at:Date.now(),load:loadavg(),busy})+'\n');prev={total,idle}
}
save();setInterval(save,250);process.on('SIGTERM',()=>{save();process.exit(0)})
