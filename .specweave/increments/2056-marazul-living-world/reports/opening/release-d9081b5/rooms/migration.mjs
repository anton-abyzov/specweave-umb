import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { createRequire } from 'node:module'
const root = process.cwd()+'/game', {WebSocket}=createRequire(root+'/package.json')('ws')
const {FRAME_STATE, FULL, HEAD, PROTOCOL, Reader, Writer, readChanges, readHead, Changes, writeRecord}=await import(root+'/src/net/wire.ts')
const previous = await import(process.env.Y+'/game/src/net/wire.ts')
const current = await import(root+'/src/net/wire.ts')
assert.equal(previous.PROTOCOL,current.PROTOCOL)
const mode = process.argv[3] || 'story'
assert(['story','heist'].includes(mode))
const url=process.argv[2],sleep=ms=>new Promise(r=>setTimeout(r,ms)),key=randomUUID(),keyB=randomUUID()
console.log(new Date().toISOString(),url)
setTimeout(()=>{console.log('Release check timeout');process.exit(1)},50000).unref()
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

assert.match(await (await fetch(url + '/')).text(), /Loading Marazul/, 'Marazul starts')
let code
if (process.argv[4] === 'stored') {
  assert.equal(url,'http://127.0.0.1:18645'); assert.equal(mode,'heist')
  code=(await import('node:fs')).readFileSync(process.env.S+'/old-room.txt','utf8').trim()
  console.log('Testing heist opened by the previous local Worker before restart')
} else {
  const r=await open();assert.equal(r.status,200,'create room');code=(await r.json()).code
  console.log('Created isolated room',mode,'on protocol',PROTOCOL)
}
assert.match(code, /^\w{5}-\w{5}$/)


const a = await new Player(code, { name: 'Mara', previous: mode === 'heist', wallet: key }).join(), b = await new Player(code, { name: 'Rio',wallet:keyB }).join()
assert.equal(a.hi.mode,mode)
assert.equal(b.hi.mode,mode)
console.log(mode === 'heist' ? 'Previous host codec and new guest codec' : 'Story admission, two current codecs')
assert.deepEqual([a.hi.slot, b.hi.slot, a.hi.host], [1, 2, a.hi.me])
await Promise.all([a,b].map(async player=>{assert.equal((await player.wait('wallet',()=>player.last('wallet'))).credits,0)}))
console.log('Fresh individual wallets read on both seats')
const third = new Player(code); assert.equal(await third.wait('refusal', () => third.code), 4403, 'a heist is for two'); console.log('Two players joined, third seat refused')
const A = 1_000_001, B = 2_000_001, CAR = 1_000_002
a.say({ t: 'spawn', list: [[A, 'person', { role: 'player' }], [CAR, 'car', { model: 'sedan' }]], body: A }); a.state(A, 0, at(100), a.time); a.state(CAR, 0, at(500), a.time)
b.say({ t: 'spawn', list: [[B, 'person', { role: 'player' }]], body: B }); b.state(B, 0, at(200), b.time)
await b.wait('the car', () => b.seen.get(CAR)?.[0] === 500); await a.wait('the partner', () => a.seen.get(B)?.[0] === 200)
// Both reach for the wheel in the same moment.
a.say({ t: 'claim', q: 1, id: CAR, seat: 0, person: A }); b.say({ t: 'claim', q: 1, id: CAR, seat: 0, person: B })
const ok = [(await a.wait('answer', () => a.last('claimed'))).ok, (await b.wait('answer', () => b.last('claimed'))).ok]
assert.equal(ok.filter(Boolean).length, 1, `one driver, got ${ok}`)
// The host's line breaks. The guest becomes host, then the old host returns as a guest with the same body.
const token = a.hi.token, t0 = performance.now(); a.ws.close()
await b.wait('the host role', () => b.last('host')?.id === b.hi.me); const took = performance.now() - t0
await b.wait('the car', () => b.got.some(m => m.t === 'own' && m.list.some(x => x[0] === CAR && x[1] === b.hi.me)) || ok[1])
assert(took < 6000, `new host after ${took.toFixed(0)} ms`)
const a2 = await new Player(code, { name: 'Mara', token, wallet: key }).join()
assert.deepEqual([a2.hi.me, a2.hi.body, a2.hi.slot, a2.hi.resumed], [a.hi.me, A, 1, true]); assert.equal(a2.last('world').host, b.hi.me)
assert.deepEqual(a2.last('world').mine.find(x => x[0] === A)?.[1].slice(0, 1), [100], 'with its last position')

assert.equal(a2.hi.mode,mode);assert.equal(a2.hi.credits,0)
console.log('Vehicle replicated, one seat owner. Host transferred in',Math.round(took),'ms. Original player rejoined, body and position restored.')
for (const p of [a2,b]) p.ws.close()
const second = await (await open()).json()
const c=await new Player(second.code,{name:'Mara',wallet:key}).join()
assert.equal((await c.wait('wallet reload',()=>c.last('wallet'))).credits,0)
console.log('Fresh wallet read again in a different room. Balance remained zero, no production payout issued.')
c.ws.close()
console.log('PASS')
