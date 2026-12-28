import assert from 'node:assert/strict'
import {readFileSync, writeFileSync} from 'node:fs'
import {join,dirname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
const root=process.cwd(), dir=dirname(fileURLToPath(import.meta.url)), out=process.env.RESULT_DIR
const path=join(root,'src/people/cloth')
const old=readFileSync(join(dir,'coat-bf1956e.ts'),'utf8')
console.log('old solver sha256',createHash('sha256').update(old).digest('hex'))
const here=join(out,'old-solver.mts')
writeFileSync(here,old.replaceAll("from './","from '"+path+'/'),{flag:'wx'})
const {Cloth:Old}=await import(here)
const {Cloth}=await import(join(path,'solver.ts'))
const {Runner,motion}=await import(join(root,'tests/cloth.run.ts'))
const {PLAIN}=await import(join(root,'src/people/skeleton.ts'))
const {sampleCoat}=await import(join(path,'sample.ts'))
const mesh=sampleCoat(PLAIN), M=await motion()

// As in tests/cloth.check.ts, time only the solver step. Feed the same motion
// and alternate which implementation goes first in every block.
const source=M.get('loop_sprint_top_0')
const pair=[Old,Cloth].map(Solver=>({c:new Solver(mesh),r:new Runner(M.get('stand_m_rest'),430,-310),times:[]}))
for(const {c,r} of pair){c.mode='full';r.play(source,.1);for(let i=0;i<500;i++)c.step(r.step())}
for(let block=0;block<60;block++){
 for(const {c,r,times} of block%2?[pair[1],pair[0]]:pair){
  let elapsed=0
  for(let j=0;j<40;j++){
   const frame=r.step()
   const start=process.cpuUsage();c.step(frame);const diff=process.cpuUsage(start)
   elapsed+=diff.user+diff.system
  }
  times.push(elapsed/40000)
 }
 assert(Buffer.from(pair[0].c.x.buffer).equals(Buffer.from(pair[1].c.x.buffer)))
}
const profile=({times})=>{
 const sorted=[...times].sort((a,b)=>a-b)
 return {best:sorted[0],median:sorted[30],p95:sorted[56],blocks:times}
}
const wins=pair[1].times.filter((v,i)=>v<pair[0].times[i]).length
console.log(JSON.stringify({method:'60 successive paired blocks of 40 full sprint steps, alternating order, process CPU ms per step',baseline:profile(pair[0]),candidate:profile(pair[1]),wins}))
