import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { createRequire } from 'node:module'
const root = process.cwd()+'/game', {WebSocket}=createRequire(root+'/package.json')('ws')
const {FRAME_STATE, FULL, HEAD, PROTOCOL, Reader, Writer, readChanges, readHead, Changes, writeRecord}=await import(root+'/src/net/wire.ts')
const previous = await import(process.env.Y+'/game/src/net/wire.ts')
const current = await import(root+'/src/net/wire.ts')
assert.equal(previous.PROTOCOL,current.PROTOCOL)
const phase = process.argv[2], mode = phase === 'before' ? 'coop_roam' : 'story'
assert(['before','after','confirm'].includes(phase))
const url = 'http://127.0.0.1:18652', sleep = ms => new Promise(r => setTimeout(r,ms)), key = process.env.SAMPLE_A, keyB = process.env.SAMPLE_B
console.log(new Date().toISOString(),url)
setTimeout(()=>{console.log('Release check timeout');process.exit(1)},98000).unref()
class Player {
  got = []; code = null; seen = new Map()
  constructor(room, o = {}) {
    this.wire = o.previous ? previous : current
    this.ws = new WebSocket(`${url.replace('http', 'ws')}/ws?room=${room}`, { origin: o.origin ?? url })
    this.ws.binaryType = 'nodebuffer'
    this.ws.on('open', () => this.say({ t: 'hello', v: this.wire.PROTOCOL, name: o.name ?? 'P', wallet: o.wallet, token: o.token }))
    this.ws.on('message', (d, binary) => {
      if (!binary) return void this.got.push(JSON.parse(String(d)))
      const {Reader,Changes,readHead,readChanges,FULL} = this.wire
      const r = new Reader(new Uint8Array(d)), h = { id: 0, flags: 0, epoch: 0, age: 0 }, c = new Changes()
      r.u8(); r.uint(); let id = 0
      while (r.more) { id = readHead(r, id, h).id; readChanges(r, c); const v = h.flags & FULL ? new Array(c.n).fill(0) : this.seen.get(id) ?? new Array(c.n).fill(0); c.at.forEach((k, i) => { v[k] += c.by[i] }); this.seen.set(id, v) }
    })
    this.ws.on('close', c => { this.code ??= c }); this.ws.on('unexpected-response', (_q, r) => { this.code = r.statusCode; this.ws.terminate() }); this.ws.on('error', () => {})
  }
  say(m) { this.ws.send(JSON.stringify(m)) }
  last(t) { return this.got.filter(m => m.t === t).at(-1) }
  async wait(what, f) { for (let i = 0; i < 400; i++) { const x = f(); if (x) return x; await sleep(20) } throw Error(`waited for ${what}, status ${this.code}`) }
  state(id, epoch, v, time) { const {Writer,FRAME_STATE,FULL,writeRecord} = this.wire;const w = new Writer(); w.u8(FRAME_STATE); w.uint(time); writeRecord(w, 0, { id, flags: FULL, epoch, age: 0 }, [], v); this.ws.send(w.done()) }
  async join() { this.hi = await this.wait('welcome', () => this.last('welcome')); this.t0 = performance.now(); this.say({ t: 'ready' }); await this.wait('world', () => this.last('world')); return this }
  get time() { return Math.round(this.hi.time + performance.now() - this.t0) }
}
const at = (x, vehicle = -1, seat = -1) => { const v = new Array(HEAD).fill(0); v[0] = x; v[13] = -1; v[14] = vehicle; v[15] = seat; return v }
const open = async (origin = url) => fetch(url + '/api/rooms', { method: 'POST', headers: { origin }, body: JSON.stringify({mode}) })
assert.ok(key && keyB && key !== keyB)
const response = await open()
assert.equal(response.status, 200)
const {code} = await response.json()
const a = await new Player(code,{name:'Mara',wallet:key,previous:phase==='before'}).join()
const b = await new Player(code,{name:'Rio',wallet:keyB,previous:phase==='before'}).join()
for (const p of [a,b]) assert.equal(p.hi.mode,mode)
assert.equal(a.hi.host,a.hi.me)
const balances = () => [a,b].map(p=>p.last('wallet')?.credits)
await Promise.all([a,b].map(p=>p.wait('wallet loaded',()=>p.last('wallet'))))
const expected = {before:[0,0],after:[150,275],confirm:[1650,1775]}[phase]
assert.deepEqual(balances(),expected)
console.log(phase,mode,'restored separate wallets',...expected)
if (phase !== 'confirm') {
  const ping = setInterval(()=>{for(const p of [a,b])p.say({t:'ping',c:p.time})},800)
  a.say({t:'run'})
  const run = (await a.wait('run',()=>a.last('run'))).id
  await b.wait('guest sees run',()=>b.last('run')?.id === run)
  const amounts = phase === 'before' ? [150,275] : [1500,1500]
  await sleep(phase==='before' ? 21500 : 61500)
  const receipt = {t:'pay',run,each:{[a.hi.me]:amounts[0],[b.hi.me]:amounts[1]}}
  a.say(receipt)
  await Promise.all([a,b].map((p,i)=>p.wait('payment',()=>p.last('wallet')?.paid === amounts[i])))
  a.say(receipt)
  await sleep(1200)
  clearInterval(ping)
  assert.deepEqual(balances(),expected.map((v,i)=>v+amounts[i]))
  for(const p of [a,b]) assert.equal(p.got.filter(m=>m.t==='wallet' && m.paid>0).length,1)
  console.log('Award once per peer, duplicate ignored',...balances())
}
a.ws.close();b.ws.close()
