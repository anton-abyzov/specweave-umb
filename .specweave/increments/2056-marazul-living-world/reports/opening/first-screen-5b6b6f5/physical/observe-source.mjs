import {readFile} from 'node:fs/promises'
export async function load(url,ctx,next){
 const name=url.split('?')[0]
 const edit=(from,to)=>{if(!code.includes(from))throw Error('Missing observation point '+from);code=code.replace(from,to)}
 if(!/\/(src\/ai\/crowd|tests\/contact\/cars|tests\/push.check)\.ts$/.test(name))return next(url,ctx)
 let code=await readFile(new URL(name),'utf8')
 if(name.endsWith('cars.ts'))edit('out.push(r); cars.remove(a.id)',"console.log('SAMPLE', r.what, v, Math.max(...contacts), r.solid);out.push(r); cars.remove(a.id)")
 if(name.endsWith('crowd.ts'))edit('this.#live(c, m, h, near)',"this.#live(c, m, h, near); (globalThis as any).track?.(id, tick, every)")
 if(name.endsWith('push.check.ts')){
   edit("  const bumped = new Set<number>()", `  const reads = new Map<number, number[][]>()
  ;(globalThis as any).track=(id:number,tick:number,n:number)=>{if(!reads.has(id))reads.set(id,[]);reads.get(id)!.push([tick,n])}
  ctx.events.on('pushed', e=>{ if (e.by!==me.id)return; const p=ctx.people.all.get(e.target)!; console.log('IMPACT',p.id,[...ctx.people.all.values()].filter(o=>o!==p&&!o.removed&&o.role==='ped'&&flat(o.pos,p.pos)<3).length) })
  const bumped = new Set<number>()`)
   edit("    let near = 0, steps = 0", "    reads.set(p.id, []); let near = 0, steps = 0")
   edit('    say(`\${q.sort} person'.replace('\\',''), '    console.log("UPDATES", q.sort, p.id, JSON.stringify(reads.get(p.id)));say(`\${q.sort} person'.replace('\\',''))
 }
 return {shortCircuit:true,format:'module',source:code}
}
