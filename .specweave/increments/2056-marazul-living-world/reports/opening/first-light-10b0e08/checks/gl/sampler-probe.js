

    const rows = (window.__units = [])
    window.__count = renderer => {
      const b = renderer.backend, pipeline = b.createRenderPipeline, program = b.createProgram
      b.createProgram = function (p) {
        if (p.stage !== 'fragment') return program.call(this, p)
        const code = p.code, outs = code.match(/^\s*layout\s*\(\s*location[^;]*\bout\b[^;]*;/gm) ?? []
        p.code = `#version 300 es\nprecision highp float;\n${outs.join('\n')}\nvoid main() {}`
        try { return program.call(this, p) } finally { p.code = code }
      }
      b.createRenderPipeline = function (o, promises) {
        const code = o.pipeline.fragmentProgram.code, read = {}
        for (const g of o.getBindings()) for (const x of g.bindings) if (x.isSampledTexture) read[x.name] = x.texture
        // Declared but never read does not count: the driver leaves those out.
        const names = [...code.matchAll(/uniform\s+(?:highp |mediump |lowp )?([iu]?sampler\w+)\s+(\w+)/g)].filter(m => code.split(new RegExp(`\\b${m[2]}\\b`)).length > 2)
        // The one branch of relief starts at its smallest depth. Differences to a neighbour that skips it are worth nothing.
        const walks = code.split(/\btb_relief_steps\b|\w*tb_relief_steps\b/).length - 1 - (code.match(/^\s*(?:uniform\s+)?(?:highp\s+)?float\s+\w*tb_relief_steps\s*;/gm) ?? []).length, from = code.indexOf('0.0003')
        let inside = ''; if (walks && from > 0) { const a = code.indexOf('{', from); let b = a, open = 0; do { open += code[b] === '{' ? 1 : code[b] === '}' ? -1 : 0; b++ } while (open && b < code.length); inside = code.slice(a, b) }
        if (walks && !window.__relief) window.__relief = code
        rows.push({ walks, shade: !!o.material.contextNode?.getFlowContextData?.().reliefSun, loose: (inside.match(/\bdFd[xy]\b|\btexture\s*\(/g) ?? []).length, walk: inside.length, n: names.length, material: o.material.name || o.material.type, object: o.object.name || o.object.type, reads: names.map(([, type, name]) => `${type} ${read[name]?.name || read[name]?.constructor.name || '?'} ${read[name]?.image?.width ?? ''}`) })
        return pipeline.call(this, o, promises)
      }
    }
const results=[]
const save=async(ok,reason)=>{await fetch('/units-result',{method:'POST',body:JSON.stringify({ok,reason,results})});document.title=ok?'Passed':'Failed'}
const page={evaluate:async f=>f()}
const assert={ok(a,msg){if(!a)throw Error(msg)},deepEqual(a,b,msg){if(JSON.stringify(a)!==JSON.stringify(b))throw Error(msg+' '+JSON.stringify(a))}}
const LIMIT=16,least=Infinity
async function finish(){
const console={log:s=>results.push(s)}
// What only appears at night, in the rain, indoors and on the water.
  await page.evaluate(async () => {
    const draw = async () => { for (let i = 0; i < 3; i++) { tb.step(2); await new Promise(r => setTimeout(r)) } }
    tb.hour(21); tb.rain(0.8); await draw(); for (const p of ['bank_lobby', 'vault', 'dock_a', 'market']) { tb.go(p); await draw() }
  })
  const rows = await page.evaluate(() => window.__units), worst = new Map()
  for (const r of rows) if (!(worst.get(r.material)?.n >= r.n)) worst.set(r.material, r)
  const list = [...worst.values()].sort((a, b) => b.n - a.n), over = list.filter(r => r.n > LIMIT), show = r => `${r.n}  ${r.material} (${r.object})\n      ${r.reads.join('\n      ')}`
  for (const r of list) if (r.n >= least) console.log(show(r))
  assert.ok(rows.length > 250 && list[0].n > 10, `only ${rows.length} shaders seen, the count cannot be trusted`)
  assert.deepEqual(over.map(show), [], `more than ${LIMIT} textures in one shader`)
  const deep = rows.filter(r => r.walks); assert.ok(deep.length > 20 && deep.every(r => r.walk > 500), `only ${deep.length} shaders with relief seen, or their walk was not found`)
  assert.deepEqual([...new Set(deep.filter(r => r.walks > 1).map(r => `${r.material}: ${r.walks} walks`))], [], 'relief is walked more than once in a pixel')
  assert.deepEqual([...new Set(deep.filter(r => r.loose).map(r => `${r.material}: ${r.loose}`))], [], 'relief compares neighbouring pixels inside its branch')
  // Also those that call it themselves or copy the library: the quay, the aged pavements, the marks on the road.
  const known = new Set(deep.map(r => r.material)); for (const name of ['dock wood', 'dock paint', 'pavement aged', 'street asphalt_worn', 'street marks']) assert.ok(known.has(name), `${name} has lost its relief, only these have it: ${[...known].join(', ')}`)
  assert.deepEqual([...new Set(deep.filter(r => !r.shade).map(r => r.material))], [], 'relief without the shade of its high parts')
  const level = await page.evaluate(async () => { const { reliefNow: n } = await import('/src/render/shaders/relief.ts'), { TIERS } = await import('/src/render/tiers.ts'), t = TIERS.high.relief; return [n.on.value, n.steps.value - t.steps, n.sun.value - t.sun, n.reach.value - t.reach] })
  assert.deepEqual(level, [1, 0, 0, 0], 'the game does not set relief to its quality level')
  console.log(`ok  ${deep.length} shaders with relief, each walks once and takes its differences before it branches`)
  console.log(`ok  ${rows.length} shaders, ${list.length} materials, none reads more than ${LIMIT} textures on WebGL2 (most: ${list[0].n}, ${list.filter(r => r.n === list[0].n).map(r => r.material).join(', ')})`)
}
const timer=setInterval(async()=>{
 const state=document.documentElement.dataset.ready
 if(!state)return
 clearInterval(timer)
 try{
 if(state!=='1')throw Error(document.querySelector('#boot').dataset.error)
 await finish()
 await save(true,null)
 }catch(e){await save(false,e.stack)}
},150)
