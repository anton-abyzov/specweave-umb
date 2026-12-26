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
for (const mode of ['full','cheap','still']) {
 const a=new Old(mesh), b=new Cloth(mesh), r=new Runner(M.get('stand_m_rest'),430,-310)
 a.mode=b.mode=mode
 let hits=0
 for (let i=0;i<600;i++){
  if (i===60) r.play(M.get('loop_sprint_top_0'),.1)
  if (i===450) r.play(M.get('stand_m_rest'),.14)
  const o=r.step()
  a.step(o); b.step(o)
  for (const key of ['x','before','normal','load','open']) {
   const u=Buffer.from(a[key].buffer),v=Buffer.from(b[key].buffer)
   assert(u.equals(v),mode+' '+key+' diverged at '+i)
  }
  assert.equal(a.touching,b.touching);assert.equal(a.rips,b.rips)
  hits+=b.touching
 }
 console.log('IDENTICAL', mode, '600 steps', b.x.length, 'position components per step plus previous, normals, tears, loads and contacts. Contact count',hits)
}
