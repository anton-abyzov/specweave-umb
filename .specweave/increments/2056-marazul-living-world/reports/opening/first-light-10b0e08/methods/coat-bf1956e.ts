/**
 * The moving cloth of one garment. Position-based dynamics in small steps (Macklin 2019): every fixed step of the game is
 * cut into a few short ones, and each of those walks once through all threads. Runs in Node, draws nothing, creates
 * nothing per step, and gives the same result for the same input.
 *
 * One step: skin the T-pose coat to the bones, let the coat ride along with the person, then per short step
 *   move      gravity, wind, own speed
 *   threads   keep their length, soft ones across a fold. From the shoulders down, so weight reaches the top in one pass
 *   ropes     nobody hangs lower than the cloth above allows
 *   seams     two vertices held together. What it takes to hold them is the load. Above the strength they part
 *   pins      not further from the skin's place than _PIN says
 *   capsules  out of the body, with friction. Last, so nothing is left inside
 *
 * Numbers are doubles in world metres: a street is 600 m from the origin and a thread moves by a hundredth of a millimetre.
 */
import { build, sideOf, type Built } from './build.ts'
import { RAINCOAT, type ClothInput, type ClothMesh, type ClothStuff, type Mode } from './types.ts'

const DT = 1 / 60, G = 9.81
/** Short steps per fixed step. */
const PARTS = { full: 4, cheap: 2, still: 1 } as const
/** Capsules one cluster can touch at once, and vertices that can be held from outside at once. */
const NEAR = 12, HELD = 64
/** A pair away from the tip of a rip has whole cloth on both sides and holds a little more. */
const WHOLE = 1.1
/** Seconds until an opened edge has frayed. */
const FRAY = .35
/** Metres in one step that are not a movement but a new place. */
const JUMP = 1.5
/** Share of the wind that reaches cloth on the far side of the body. */
const LEE = .4
/** A coat with less play than this moves with the body, metres. */
const CLOSE = .06
/** Cloth in a gale turns edge-on and flutters instead of taking the whole wind: most push it ever gets, m/s2. */
const GALE = 100
/** A vertex further from the middle of its neighbours than this many threads is on the wrong side of something. */
const SPIKE = 1.25
/** Nothing in the coat ever moves faster than this against its person, m/s. */
const FASTEST = 14

/** Threads with their answer worked out for one length of a short step: how much of an error each end takes. */
interface Weave { n: number; ends: Int32Array; long: Float32Array; ka: Float32Array; kb: Float32Array }
function weave(b: Built, s: ClothStuff, h: number, folds: boolean): Weave {
  const pick: number[] = []; for (let i = 0; i < b.threads; i++) if (folds || !b.kind[i]) pick.push(i)
  const w = 1 / b.mass, n = pick.length, r: Weave = { n, ends: new Int32Array(n * 2), long: new Float32Array(n), ka: new Float32Array(n), kb: new Float32Array(n) }
  pick.forEach((t, i) => {
    const a = b.ends[t * 2]!, c = b.ends[t * 2 + 1]!, wa = a / 3 < b.free ? w : 0, wc = c / 3 < b.free ? w : 0, k = 1 / (wa + wc + (b.kind[t] ? s.bend : s.stretch) / (h * h))
    r.ends[i * 2] = a; r.ends[i * 2 + 1] = c; r.long[i] = b.long[t]!; r.ka[i] = wa * k; r.kb[i] = wc * k
  })
  return r
}

export class Cloth {
  readonly built: Built
  readonly stuff: ClothStuff
  /** Places after the last step and the one before, world metres, in the solver's order (built.own turns a file number into it). */
  readonly x: Float64Array
  readonly before: Float64Array
  /** Outward normals, not unit length, after the last step and the one before. */
  normal: Float64Array
  normalBefore: Float64Array
  /** Per pair: seconds since it ripped, 0 while whole. And the newtons it carries now, smoothed over a few steps. */
  readonly open: Float32Array
  readonly load: Float64Array
  /** Grows with every rip, so that somebody drawing the coat knows when to look. */
  rips = 0
  /** Vertices that touched a capsule in the last short step. */
  touching = 0
  /** Spikes taken back so far. */
  rescued = 0
  mode: Mode = 'full'

  readonly #p: Float64Array
  #t0: Float64Array; #t1: Float64Array
  readonly #push: Float64Array
  readonly #out: Float64Array; readonly #room: Float64Array
  readonly #m: Float64Array
  readonly #weaves: Record<'full' | 'plain' | 'cheap', Weave>
  readonly #crossK: Float64Array
  readonly #weak: Float64Array
  readonly #pull: Float64Array
  // Capsules: joint, side mask, T-pose ends and radii, then this step's and the last step's ends in the world, 8 numbers each.
  readonly #caps: number
  readonly #capBone: Uint16Array; readonly #capSide: Uint8Array; readonly #capRest: Float64Array
  #c0: Float64Array; #c1: Float64Array
  readonly #near: Uint8Array; readonly #nearN: Uint8Array; readonly #low: Uint8Array
  readonly #heldV = new Int32Array(HELD).fill(-1); readonly #heldBy = new Int32Array(HELD); readonly #heldAt = new Float64Array(HELD * 3); readonly #heldForce = new Float64Array(HELD)
  #holds = 0
  #rootX = 0; #rootY = 0; #rootZ = 0; #carryX = 0; #carryY = 0; #carryZ = 0
  #fresh = true
  #parts = 0
  #time = 0

  constructor(readonly mesh: ClothMesh, stuff: Partial<ClothStuff> = {}) {
    const s = this.stuff = { ...RAINCOAT, ...stuff }, b = this.built = build(mesh, s), n = b.n
    this.x = Float64Array.from(b.rest); this.before = Float64Array.from(b.rest); this.#p = Float64Array.from(b.rest); this.#t0 = Float64Array.from(b.rest); this.#t1 = Float64Array.from(b.rest)
    this.normal = new Float64Array(n * 3); this.normalBefore = new Float64Array(n * 3); this.#push = new Float64Array(b.free * 3); this.#out = new Float64Array(b.free * 3); this.#room = new Float64Array(b.free); this.#m = new Float64Array(mesh.bones.length * 12)
    this.#weaves = { full: weave(b, s, DT / PARTS.full, true), plain: weave(b, s, DT / PARTS.full, false), cheap: weave(b, s, DT / PARTS.cheap, false) }
    const h = DT / PARTS.full, w = 1 / b.mass; this.#crossK = new Float64Array(b.cross * 2)
    for (let i = 0; i < b.cross; i++) for (let e = 0; e < 2; e++) this.#crossK[i * 2 + e] = b.crossEnds[i * 2 + e]! / 3 < b.free ? w / (2 * w + s.bend / (h * h)) : 0
    this.open = new Float32Array(b.pairs); this.load = new Float64Array(b.pairs); this.#weak = new Float64Array(b.pairs).fill(1); this.#pull = new Float64Array(b.pairs * 3)
    const caps = mesh.capsules.map(c => ({ c, j: mesh.bones.indexOf(c.bone) })).filter(c => c.j >= 0)
    this.#caps = caps.length; this.#capBone = Uint16Array.from(caps, c => c.j); this.#capSide = Uint8Array.from(caps, c => sideOf(c.c.bone)); this.#capRest = Float64Array.from(caps.flatMap(({ c }) => [...c.a, c.ra, ...c.b, c.rb]))
    this.#c0 = new Float64Array(caps.length * 8); this.#c1 = new Float64Array(caps.length * 8); this.#near = new Uint8Array(b.clusters * NEAR); this.#nearN = new Uint8Array(b.clusters); this.#low = new Uint8Array(b.clusters)
  }

  /** Lays the coat on the skin again at the next step. Rips stay. */
  reset(): void { this.#fresh = true }
  /** Sews every seam. */
  mend(): void { this.open.fill(0); this.load.fill(0); this.#weak.fill(1); this.rips++; this.#fresh = true }

  // ---------------------------------------------------------------- damage
  /** Opens the first `count` pairs of a line, from its free edge. Returns how many are open now. */
  rip(line: string, count = Infinity): number {
    const b = this.built, l = b.lineNames.indexOf(line); if (l < 0) return 0
    let n = 0; for (let p = b.lineFrom[l]!; p < b.lineFrom[l + 1]!; p++, n++) { if (n < count) this.#part(p); if (!this.open[p]) break }
    return n
  }
  /** Damaged cloth: pairs within `radius` of a place hold only `share` of what they did. */
  weaken(x: number, y: number, z: number, radius: number, share: number): void {
    const { pairEnds, pairs } = this.built, X = this.x
    for (let p = 0; p < pairs; p++) { const a = pairEnds[p * 2]!; if (Math.hypot(X[a]! - x, X[a + 1]! - y, X[a + 2]! - z) < radius) this.#weak[p]! *= share }
  }
  /** A blow or a gust from something close: gives vertices within `radius` a speed, m/s, fading outwards. */
  shove(x: number, y: number, z: number, radius: number, vx: number, vy: number, vz: number): void {
    const X = this.x, P = this.#p, h = DT / Math.max(1, this.#parts)
    for (let i = 0, e = this.built.free * 3; i < e; i += 3) { const d = Math.hypot(X[i]! - x, X[i + 1]! - y, X[i + 2]! - z) / radius; if (d < 1) { const k = (1 - d * d) * h; P[i]! -= vx * k; P[i + 1]! -= vy * k; P[i + 2]! -= vz * k } }
  }
  /**
   * Something takes hold of the cloth: a door, a hook, a hand. `vertices` are numbers of the file. They want to keep their
   * present place in the world, or follow `move`, with at most `force` newtons together. Returns a handle, or 0 when full.
   */
  hold(vertices: ArrayLike<number>, force: number): number {
    const id = ++this.#holds, V = this.#heldV, X = this.x; let done = 0
    for (let s = 0, k = 0; s < HELD && k < vertices.length; s++) if (V[s]! < 0) { const i = this.built.own[vertices[k++]!]!; if (i >= this.built.free) { s--; continue } V[s] = i * 3; this.#heldBy[s] = id; this.#heldForce[s] = force / vertices.length; for (let c = 0; c < 3; c++) this.#heldAt[s * 3 + c] = X[i * 3 + c]!; done++ }
    return done ? id : 0
  }
  move(hold: number, dx: number, dy: number, dz: number): void { for (let s = 0; s < HELD; s++) if (this.#heldV[s]! >= 0 && this.#heldBy[s] === hold) { this.#heldAt[s * 3]! += dx; this.#heldAt[s * 3 + 1]! += dy; this.#heldAt[s * 3 + 2]! += dz } }
  release(hold: number): void { for (let s = 0; s < HELD; s++) if (this.#heldBy[s] === hold) this.#heldV[s] = -1 }
  /** Vertices of the file within `radius` of a place in the world, for `hold`. */
  around(x: number, y: number, z: number, radius: number): number[] { const r: number[] = [], X = this.x; for (let i = 0; i < this.built.free; i++) if (Math.hypot(X[i * 3]! - x, X[i * 3 + 1]! - y, X[i * 3 + 2]! - z) < radius) r.push(this.built.file[i]!); return r }

  #part(p: number): void {
    if (this.open[p]) return
    this.open[p] = 1e-4; this.load[p] = 0; this.rips++
  }

  // ---------------------------------------------------------------- one fixed step of the game, 1/60 s
  step(o: ClothInput): void {
    const b = this.built, X = this.x, P = this.#p, still = this.mode === 'still'
    this.#skin(o)
    let mx = o.x - this.#rootX, my = o.y - this.#rootY, mz = o.z - this.#rootZ
    const cx = o.carryX * DT, cy = o.carryY * DT, cz = o.carryZ * DT, jx = mx - cx, jy = my - cy, jz = mz - cz
    this.#rootX = o.x; this.#rootY = o.y; this.#rootZ = o.z
    this.before.set(X); const nb = this.normalBefore; this.normalBefore = this.normal; this.normal = nb
    if (this.#fresh) {
      X.set(this.#t1); P.set(X); this.before.set(X); this.#t0.set(this.#t1); this.#c0.set(this.#c1); mx = my = mz = 0; this.#carryX = o.carryX; this.#carryY = o.carryY; this.#carryZ = o.carryZ; this.#fresh = false; this.load.fill(0)
      this.#normals(); this.normalBefore.set(this.normal)
    } else {
      // A jump takes the coat along as it hangs. Otherwise it rides on the vehicle and lags behind the person.
      const jump = jx * jx + jy * jy + jz * jz > JUMP * JUMP, k = jump ? 1 : this.stuff.follow
      if (!jump) { mx = cx + jx * k; my = cy + jy * k; mz = cz + jz * k }
      this.#shift(mx, my, mz)
      if (jump) { P.set(X); this.before.set(X); mx = cx; my = cy; mz = cz }
    }
    const parts = PARTS[this.mode], h = DT / parts
    if (parts !== this.#parts) { if (this.#parts) { const k = this.#parts / parts; for (let i = 0, e = b.free * 3; i < e; i++) P[i] = X[i]! - (X[i]! - P[i]!) * k } this.#parts = parts }
    if (still) { this.#follow(); this.#normals(); return }
    this.#forces(o, mx / DT, my / DT, mz / DT); this.#search(o.ground)
    this.#rescue()
    const w = this.#weaves, full = this.mode === 'full'
    for (let s = 1; s <= parts; s++) {
      this.#move(h, s / parts)
      // Folding is slow and soft: every other short step is enough for it. Ropes and pins take the ones between, the last included.
      const odd = (s & 1) === 1, fold = full && odd
      threads(X, full ? fold ? w.full : w.plain : w.cheap)
      if (fold && b.cross) this.#crossing()
      if (!full || !odd) this.#ropes()
      if (b.pairs) this.#seams()
      if (this.#holds) this.#holding(h)
      if (!full || !odd) this.#pins(s / parts, 1 / parts, 0, b.body)
      this.#pins(s / parts, 1 / parts, b.body, b.free); this.#sleeves(s / parts)
      this.#collide(s / parts, 1 / parts, o.ground + this.stuff.gap)
    }
    this.#tear(h, parts)
    this.#normals()
    // A number that is not one spreads to the whole coat within a step. Starting again looks better than a hole in the world.
    if (!(X[0]! + X[(b.free >> 1) * 3]! + X[b.free * 3 - 1]! < 1e9)) this.#fresh = true
    this.#time += DT
  }

  /** Places of the T-pose coat and of the capsules on this step's bones. */
  #skin(o: ClothInput): void {
    const b = this.built, M = this.#m, B = o.bones, from = o.at, R = b.rest, J = b.joints, W = b.weights, t = this.#t0; this.#t0 = this.#t1; this.#t1 = t
    for (let i = 0; i < M.length; i++) M[i] = B[from + i]!
    for (let i = 0, k = 0, r = 0; i < b.n; i++, k += 4, r += 3) {
      const x = R[r]!, y = R[r + 1]!, z = R[r + 2]!; let X = 0, Y = 0, Z = 0
      for (let q = k; q < k + 4; q++) { const w = W[q]!; if (w === 0) break; const m = J[q]! * 12; X += w * (M[m]! * x + M[m + 1]! * y + M[m + 2]! * z + M[m + 3]!); Y += w * (M[m + 4]! * x + M[m + 5]! * y + M[m + 6]! * z + M[m + 7]!); Z += w * (M[m + 8]! * x + M[m + 9]! * y + M[m + 10]! * z + M[m + 11]!) }
      t[r] = X; t[r + 1] = Y; t[r + 2] = Z
    }
    const c = this.#c0; this.#c0 = this.#c1; this.#c1 = c
    const C = this.#capRest
    for (let i = 0; i < this.#caps; i++) {
      const m = this.#capBone[i]! * 12, size = Math.sqrt(M[m]! * M[m]! + M[m + 4]! * M[m + 4]! + M[m + 8]! * M[m + 8]!)
      for (let e = i * 8; e < i * 8 + 8; e += 4) { const x = C[e]!, y = C[e + 1]!, z = C[e + 2]!; for (let a = 0; a < 3; a++) c[e + a] = M[m + a * 4]! * x + M[m + a * 4 + 1]! * y + M[m + a * 4 + 2]! * z + M[m + a * 4 + 3]!; c[e + 3] = C[e + 3]! * size + this.stuff.gap }
    }
    // Blended matrices pinch a bent elbow, and a sleeve pinned to places inside the arm would crumple. So those come out first.
    // On the way: which way is out for each vertex of a sleeve, and how much air it has under it.
    const O = this.#out
    for (let q = 0; q < b.clusters; q++) if (b.side[q] !== 1) for (let i = b.from[q]! * 3, to = b.from[q + 1]! * 3; i < to; i += 3) {
      let room = 1e9
      for (let k = 0; k < this.#caps; k++) {
        if (!(this.#capSide[k]! & b.side[q]!)) continue
        const e = k * 8, ax = c[e]!, ay = c[e + 1]!, az = c[e + 2]!, ux = c[e + 4]! - ax, uy = c[e + 5]! - ay, uz = c[e + 6]! - az, px = t[i]! - ax, py = t[i + 1]! - ay, pz = t[i + 2]! - az
        let u = (px * ux + py * uy + pz * uz) / (ux * ux + uy * uy + uz * uz + 1e-12); u = u < 0 ? 0 : u > 1 ? 1 : u
        const x = px - ux * u, y = py - uy * u, z = pz - uz * u, d = Math.sqrt(x * x + y * y + z * z) + 1e-9, air = d - c[e + 3]! - (c[e + 7]! - c[e + 3]!) * u
        if (air < 0) { t[i]! -= x / d * air; t[i + 1]! -= y / d * air; t[i + 2]! -= z / d * air }
        if (air < room) { room = Math.max(0, air); O[i] = x / d; O[i + 1] = y / d; O[i + 2] = z / d }
      }
      this.#room[i / 3] = room
    }
  }
  #shift(x: number, y: number, z: number): void {
    const X = this.x, P = this.#p, T = this.#t0, C = this.#c0
    for (let i = 0; i < X.length; i += 3) { X[i]! += x; X[i + 1]! += y; X[i + 2]! += z; P[i]! += x; P[i + 1]! += y; P[i + 2]! += z; T[i]! += x; T[i + 1]! += y; T[i + 2]! += z }
    for (let i = 0; i < C.length; i += 4) { C[i]! += x; C[i + 1]! += y; C[i + 2]! += z }
  }
  /** Nothing simulated: the coat keeps its hang and slowly goes back to the skinned shape. */
  #follow(): void { const X = this.x, P = this.#p, a = this.#t0, b = this.#t1; for (let i = 0; i < X.length; i++) X[i] = P[i] = b[i]! + (X[i]! - a[i]!) * .97 }

  /** What pushes each vertex during this step, m/s2. `s`: speed at which the coat is already being carried. */
  #forces(o: ClothInput, sx: number, sy: number, sz: number): void {
    const b = this.built, X = this.x, P = this.#p, N = this.normalBefore, F = this.#push, h = DT / this.#parts, heavy = 1 + .6 * o.wet
    // A jolt of the car or boat throws the coat the other way.
    const jolt = (now: number, was: number) => Math.max(-15, Math.min(15, (was - now) / DT)) * .7
    const gx = jolt(o.carryX, this.#carryX), gy = jolt(o.carryY, this.#carryY) - G, gz = jolt(o.carryZ, this.#carryZ), open = 1 - o.shelter
    this.#carryX = o.carryX; this.#carryY = o.carryY; this.#carryZ = o.carryZ
    const gust = Math.sqrt(o.windX * o.windX + o.windZ * o.windZ), ax = (o.windX - sx) * open, ay = (o.windY - sy) * open, az = (o.windZ - sz) * open
    // Pressure of moving air: half its density times speed squared, on the area of one vertex, per kilogram.
    const press = .6 * this.stuff.air / (this.stuff.density * heavy), t = this.#time
    for (let c = 0; c < b.clusters; c++) {
      // Wind is never even: swells of a few seconds wander over the coat.
      const g = 1 + .7 * (noise(t * .9 + c * .13) - .5), f = gust * .35 * open, wx = ax * g + f * (noise(t * 2.1 + c * .31 + 57) - .5), wy = ay + f * (noise(t * 1.7 + c * .23 + 91) - .5), wz = az * g + f * (noise(t * 1.9 + c * .27 + 23) - .5)
      for (let i = b.from[c]! * 3, e = b.from[c + 1]! * 3; i < e; i += 3) {
        const nx = N[i]!, ny = N[i + 1]!, nz = N[i + 2]!, l = nx * nx + ny * ny + nz * nz + 1e-18
        const vx = wx - (X[i]! - P[i]!) / h, vy = wy - (X[i + 1]! - P[i + 1]!) / h, vz = wz - (X[i + 2]! - P[i + 2]!) / h
        const d = vx * nx + vy * ny + vz * nz, v = Math.sqrt(vx * vx + vy * vy + vz * vz)
        // Never more than takes away half of the difference in one step, or light cloth in a storm would ring.
        // The side that faces away hangs in the calm behind the body.
        const k = Math.min(press * v * (d > 0 ? LEE : 1), .5 / DT, GALE * Math.sqrt(l) / (Math.abs(d) + 1e-12)) * d / l
        F[i] = gx + nx * k; F[i + 1] = gy + ny * k; F[i + 2] = gz + nz * k
      }
    }
  }
  /** Which capsules each cluster may meet during this step. */
  #search(floor: number): void {
    const b = this.built, X = this.x, near = this.#near, count = this.#nearN, caps = this.#caps, C = this.#c0, D = this.#c1
    for (let c = 0; c < b.clusters; c++) {
      let x0 = 1e30, y0 = 1e30, z0 = 1e30, x1 = -1e30, y1 = -1e30, z1 = -1e30
      const from = b.from[c]! * 3, to = b.from[c + 1]! * 3
      for (let i = from; i < to; i += 3) { const x = X[i]!, y = X[i + 1]!, z = X[i + 2]!; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z }
      const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, mz = (z0 + z1) / 2; let far = 0, n = 0
      for (let i = from; i < to; i += 3) { const x = X[i]! - mx, y = X[i + 1]! - my, z = X[i + 2]! - mz, d = x * x + y * y + z * z; if (d > far) far = d }
      const r = Math.sqrt(far) + .05; this.#low[c] = y0 < floor + .25 ? 1 : 0
      for (let k = 0; k < caps && n < NEAR; k++) {
        if (!(this.#capSide[k]! & b.side[c]!)) continue
        const e = k * 8, reach = r + Math.max(D[e + 3]!, D[e + 7]!)
        if (apart(D, e, mx, my, mz) < reach * reach || apart(C, e, mx, my, mz) < reach * reach) near[c * NEAR + n++] = k
      }
      count[c] = n
    }
  }
  #move(h: number, t: number): void {
    const X = this.x, P = this.#p, F = this.#push, keep = 1 / (1 + this.stuff.damping * h), hh = h * h, most = (FASTEST * h) ** 2
    for (let i = 0, e = this.built.free * 3; i < e; i += 3) {
      const x = X[i]!, y = X[i + 1]!, z = X[i + 2]!; let dx = (x - P[i]!) * keep + F[i]! * hh, dy = (y - P[i + 1]!) * keep + F[i + 1]! * hh, dz = (z - P[i + 2]!) * keep + F[i + 2]! * hh
      const l = dx * dx + dy * dy + dz * dz; if (l > most) { const k = Math.sqrt(most / l); dx *= k; dy *= k; dz *= k }
      P[i] = x; P[i + 1] = y; P[i + 2] = z; X[i] = x + dx; X[i + 1] = y + dy; X[i + 2] = z + dz
    }
    // The fixed ones first of all: the rest hangs from where the body is now.
    const A = this.#t0, B = this.#t1; for (let k = this.built.free * 3; k < X.length; k++) X[k] = P[k] = A[k]! + (B[k]! - A[k]!) * t
  }
  #crossing(): void {
    const { cross, crossEnds: E, crossLong: L, crossPair } = this.built, X = this.x, K = this.#crossK, open = this.open
    for (let t = 0; t < cross; t++) {
      if (open[crossPair[t]!]! > 0) continue
      const a = E[t * 2]!, b = E[t * 2 + 1]!, x = X[b]! - X[a]!, y = X[b + 1]! - X[a + 1]!, z = X[b + 2]! - X[a + 2]!, g = 1 - L[t]! / Math.sqrt(x * x + y * y + z * z + 1e-18), ka = K[t * 2]! * g, kb = K[t * 2 + 1]! * g
      X[a]! += x * ka; X[a + 1]! += y * ka; X[a + 2]! += z * ka; X[b]! -= x * kb; X[b + 1]! -= y * kb; X[b + 2]! -= z * kb
    }
  }
  #ropes(): void {
    const { free, hook, rope } = this.built, X = this.x
    for (let i = 0, k = 0; i < free; i++, k += 3) {
      const a = hook[i]! * 3, l = rope[i]!, x = X[k]! - X[a]!, y = X[k + 1]! - X[a + 1]!, z = X[k + 2]! - X[a + 2]!, d = x * x + y * y + z * z
      if (d > l * l) { const g = l / Math.sqrt(d); X[k] = X[a]! + x * g; X[k + 1] = X[a + 1]! + y * g; X[k + 2] = X[a + 2]! + z * g }
    }
  }
  #seams(): void {
    const { pairs, pairEnds: E, free } = this.built, X = this.x, open = this.open, L = this.#pull
    for (let p = 0; p < pairs; p++) {
      if (open[p]! > 0) continue
      const a = E[p * 2]!, b = E[p * 2 + 1]!; if (a / 3 >= free || b / 3 >= free) continue
      for (let c = 0; c < 3; c++) { const d = X[b + c]! - X[a + c]!; L[p * 3 + c]! += d; X[a + c] = X[b + c] = X[a + c]! + d * .5 }
    }
  }
  #holding(h: number): void {
    const X = this.x, V = this.#heldV, A = this.#heldAt, w = h * h / this.built.mass
    for (let s = 0; s < HELD; s++) {
      const i = V[s]!; if (i < 0) continue
      const x = A[s * 3]! - X[i]!, y = A[s * 3 + 1]! - X[i + 1]!, z = A[s * 3 + 2]! - X[i + 2]!, d = Math.sqrt(x * x + y * y + z * z), k = Math.min(1, this.#heldForce[s]! * w / (d + 1e-9))
      X[i]! += x * k; X[i + 1]! += y * k; X[i + 2]! += z * k
    }
  }
  #pins(t: number, part: number, from: number, to: number): void {
    const { pin } = this.built, X = this.x, P = this.#p, A = this.#t0, B = this.#t1
    for (let i = from, k = from * 3; i < to; i++, k += 3) {
      const l = pin[i]!, tx = A[k]! + (B[k]! - A[k]!) * t, ty = A[k + 1]! + (B[k + 1]! - A[k + 1]!) * t, tz = A[k + 2]! + (B[k + 2]! - A[k + 2]!) * t, x = X[k]! - tx, y = X[k + 1]! - ty, z = X[k + 2]! - tz, d = x * x + y * y + z * z
      if (d > l * l) { const g = l / Math.sqrt(d); X[k] = tx + x * g; X[k + 1] = ty + y * g; X[k + 2] = tz + z * g }
      // Where the coat lies close to the body it moves with it. Left to itself, a vertex caught between its pin, a capsule and its
      // neighbours would tremble for ever.
      if (l < CLOSE) { const c = .85 * (1 - l / CLOSE); P[k]! += (X[k]! - P[k]! - (B[k]! - A[k]!) * part) * c; P[k + 1]! += (X[k + 1]! - P[k + 1]! - (B[k + 1]! - A[k + 1]!) * part) * c; P[k + 2]! += (X[k + 2]! - P[k + 2]! - (B[k + 2]! - A[k + 2]!) * part) * c }
    }
  }
  /** An arm swings by half its width in one short step. This keeps every side of the sleeve on its own side of it. */
  #sleeves(t: number): void {
    const { body, free } = this.built, X = this.x, A = this.#t0, B = this.#t1, O = this.#out, room = this.#room
    for (let i = body, k = body * 3; i < free; i++, k += 3) {
      const x = O[k]!, y = O[k + 1]!, z = O[k + 2]!, d = (X[k]! - A[k]! - (B[k]! - A[k]!) * t) * x + (X[k + 1]! - A[k + 1]! - (B[k + 1]! - A[k + 1]!) * t) * y + (X[k + 2]! - A[k + 2]! - (B[k + 2]! - A[k + 2]!) * t) * z + room[i]!
      if (d < 0) { X[k]! -= x * d; X[k + 1]! -= y * d; X[k + 2]! -= z * d }
    }
  }
  #collide(t: number, part: number, floor: number): void {
    const b = this.built, X = this.x, P = this.#p, C = this.#c0, D = this.#c1, near = this.#near, count = this.#nearN, mu = this.stuff.friction; let hits = 0
    for (let c = 0; c < b.clusters; c++) {
      const from = b.from[c]! * 3, to = b.from[c + 1]! * 3
      // Two capsules that overlap push a vertex into each other. In the last short step they go on until it is out of both.
      for (let round = 0, moved = 1; moved && round < (t === 1 ? 6 : 1); round++) { moved = 0; for (let q = c * NEAR, last = q + count[c]!, slack = round ? 5e-4 : 0; q < last; q++) {
        const e = near[q]! * 8, vax = D[e]! - C[e]!, vay = D[e + 1]! - C[e + 1]!, vaz = D[e + 2]! - C[e + 2]!, vbx = D[e + 4]! - C[e + 4]!, vby = D[e + 5]! - C[e + 5]!, vbz = D[e + 6]! - C[e + 6]!
        const ax = C[e]! + vax * t, ay = C[e + 1]! + vay * t, az = C[e + 2]! + vaz * t, ux = C[e + 4]! + vbx * t - ax, uy = C[e + 5]! + vby * t - ay, uz = C[e + 6]! + vbz * t - az
        const ra = D[e + 3]!, dr = D[e + 7]! - ra, inv = 1 / (ux * ux + uy * uy + uz * uz + 1e-12)
        for (let i = from; i < to; i += 3) {
          const px = X[i]! - ax, py = X[i + 1]! - ay, pz = X[i + 2]! - az; let u = (px * ux + py * uy + pz * uz) * inv; u = u < 0 ? 0 : u > 1 ? 1 : u
          const x = px - ux * u, y = py - uy * u, z = pz - uz * u, d2 = x * x + y * y + z * z, r = ra + dr * u
          if (d2 >= (r - slack) * (r - slack)) continue
          hits++; moved = 1
          const d = Math.sqrt(d2) + 1e-9, nx = x / d, ny = y / d, nz = z / d, deep = r - d, X0 = X[i]! + nx * deep, Y0 = X[i + 1]! + ny * deep, Z0 = X[i + 2]! + nz * deep
          X[i] = X0; X[i + 1] = Y0; X[i + 2] = Z0
          // Speed against the skin there: none away from it, or cloth would pop off a knee, and friction along it.
          const mx = X0 - P[i]! - (vax + (vbx - vax) * u) * part, my = Y0 - P[i + 1]! - (vay + (vby - vay) * u) * part, mz = Z0 - P[i + 2]! - (vaz + (vbz - vaz) * u) * part, vn = mx * nx + my * ny + mz * nz
          const sx = mx - nx * vn, sy = my - ny * vn, sz = mz - nz * vn, slide = Math.sqrt(sx * sx + sy * sy + sz * sz) + 1e-12, f = Math.min(1, mu * deep / slide), out = vn > 0 ? vn : 0
          P[i]! += sx * f + nx * out; P[i + 1]! += sy * f + ny * out; P[i + 2]! += sz * f + nz * out
        }
      } }
      if (this.#low[c]) for (let i = from; i < to; i += 3) if (X[i + 1]! < floor) { X[i + 1] = floor; P[i + 1] = floor; P[i]! += (X[i]! - P[i]!) * .5; P[i + 2]! += (X[i + 2]! - P[i + 2]!) * .5 }
    }
    this.touching = hits
  }
  /**
   * A vertex that slipped through an arm or a leg hangs there on stretched threads for good: the capsule keeps pushing it to the
   * wrong side. It shows as a spike far from the middle of its neighbours and goes back to them. A quarter of the coat per step.
   */
  #rescue(): void {
    const { clusters, from, nextFrom, next, nextLong } = this.built, X = this.x, P = this.#p
    for (let c = this.#turn = (this.#turn + 1) & 3; c < clusters; c += 4) for (let v = from[c]!, e = from[c + 1]!; v < e; v++) {
      const a = nextFrom[v]!, b = nextFrom[v + 1]!, i = v * 3, k = 1 / (b - a); let x = 0, y = 0, z = 0
      for (let q = a; q < b; q++) { const n = next[q]!; x += X[n]!; y += X[n + 1]!; z += X[n + 2]! }
      x *= k; y *= k; z *= k; const dx = x - X[i]!, dy = y - X[i + 1]!, dz = z - X[i + 2]!, l = nextLong[v]! * SPIKE
      if (dx * dx + dy * dy + dz * dz < l * l) continue
      X[i] = x; X[i + 1] = y; X[i + 2] = z; P[i]! += dx; P[i + 1]! += dy; P[i + 2]! += dz; this.rescued++
    }
  }
  #turn = 0
  /** Which seams had to hold more than they can. A rip runs from its tip, one pair a step at most: about 1.5 m/s. */
  #tear(h: number, parts: number): void {
    const { pairs, pairLine, strength } = this.built, L = this.#pull, load = this.load, open = this.open, k = this.built.mass / (2 * h * h * parts); let last = -2
    for (let p = 0; p < pairs; p++) {
      if (open[p]! > 0) { open[p]! += DT; continue }
      const x = L[p * 3]!, y = L[p * 3 + 1]!, z = L[p * 3 + 2]!, now = Math.sqrt(x * x + y * y + z * z) * k; L[p * 3] = L[p * 3 + 1] = L[p * 3 + 2] = 0
      load[p]! += (now - load[p]!) * .35
      const line = pairLine[p]!, start = p === 0 || pairLine[p - 1] !== line, up = !start && open[p - 1]! > 0, down = p + 1 < pairs && pairLine[p + 1] === line && open[p + 1]! > 0
      if (last === p - 1) continue
      // A single stitch between two rips hardly holds at all.
      if (load[p]! > strength[p]! * this.#weak[p]! * (up && down ? .3 : start || up || down ? 1 : WHOLE)) { this.#part(p); last = p }
    }
  }
  /** How far the edge at a pair has frayed, 0..1. */
  frayed(p: number): number { return Math.min(1, this.open[p]! / FRAY) }

  #normals(): void {
    const { index: I, pairs, pairEnds: E } = this.built, X = this.x, N = this.normal, open = this.open; N.fill(0)
    for (let i = 0, e = I.length; i < e; i += 3) {
      const a = I[i]! * 3, b = I[i + 1]! * 3, c = I[i + 2]! * 3, ax = X[a]!, ay = X[a + 1]!, az = X[a + 2]!, x1 = X[b]! - ax, y1 = X[b + 1]! - ay, z1 = X[b + 2]! - az, x2 = X[c]! - ax, y2 = X[c + 1]! - ay, z2 = X[c + 2]! - az
      const x = y1 * z2 - z1 * y2, y = z1 * x2 - x1 * z2, z = x1 * y2 - y1 * x2
      N[a]! += x; N[a + 1]! += y; N[a + 2]! += z; N[b]! += x; N[b + 1]! += y; N[b + 2]! += z; N[c]! += x; N[c + 1]! += y; N[c + 2]! += z
    }
    // Light must not show a seam that still holds.
    for (let p = 0; p < pairs; p++) if (!(open[p]! > 0)) { const a = E[p * 2]!, b = E[p * 2 + 1]!; for (let c = 0; c < 3; c++) N[a + c] = N[b + c] = N[a + c]! + N[b + c]! }
  }

  // ---------------------------------------------------------------- for tests and tuning
  /** Deepest a vertex sits inside a capsule it may touch, metres, counted from the skin and not from the gap. */
  readonly deepest = { vertex: 0, capsule: 0 }
  depth(): number {
    const b = this.built, X = this.x, D = this.#c1; let worst = 0
    for (let c = 0; c < b.clusters; c++) for (let k = 0; k < this.#caps; k++) if (this.#capSide[k]! & b.side[c]!) for (let i = b.from[c]! * 3; i < b.from[c + 1]! * 3; i += 3) {
      const e = k * 8, ux = D[e + 4]! - D[e]!, uy = D[e + 5]! - D[e + 1]!, uz = D[e + 6]! - D[e + 2]!, x = X[i]! - D[e]!, y = X[i + 1]! - D[e + 1]!, z = X[i + 2]! - D[e + 2]!, u = Math.max(0, Math.min(1, (x * ux + y * uy + z * uz) / (ux * ux + uy * uy + uz * uz + 1e-12)))
      const deep = D[e + 3]! + (D[e + 7]! - D[e + 3]!) * u - this.stuff.gap - Math.hypot(x - ux * u, y - uy * u, z - uz * u); if (deep > worst) { worst = deep; this.deepest.vertex = b.file[i / 3]!; this.deepest.capsule = k }
    }
    return worst
  }
  /** Longest thread against its length in the file, 1 is unstretched. `share`: leave out this part of the longest. */
  strain(share = 0): number { const b = this.built, X = this.x, l: number[] = []; for (let t = 0; t < b.threads; t++) if (!b.kind[t]) { const p = b.ends[t * 2]!, q = b.ends[t * 2 + 1]!; l.push(Math.hypot(X[p]! - X[q]!, X[p + 1]! - X[q + 1]!, X[p + 2]! - X[q + 2]!) / b.long[t]!) } l.sort((a, b) => a - b); return l[Math.max(0, Math.ceil(l.length * (1 - share)) - 1)]! }
  /** Mean speed of the moving cloth against the world, m/s. */
  speed(): number { const X = this.x, B = this.before; let s = 0; for (let i = 0; i < this.built.free * 3; i += 3) s += Math.hypot(X[i]! - B[i]!, X[i + 1]! - B[i + 1]!, X[i + 2]! - B[i + 2]!); return s / this.built.free / DT }
}

/** All threads once, in order. On its own and not a method, so that the engine compiles one tight loop. */
function threads(X: Float64Array, w: Weave): void {
  const { n, ends: E, long: L, ka: A, kb: B } = w
  for (let t = 0; t < n; t++) {
    const a = E[t * 2]!, b = E[t * 2 + 1]!, ax = X[a]!, ay = X[a + 1]!, az = X[a + 2]!, bx = X[b]!, by = X[b + 1]!, bz = X[b + 2]!, x = bx - ax, y = by - ay, z = bz - az
    const g = 1 - L[t]! / Math.sqrt(x * x + y * y + z * z + 1e-18), ka = A[t]! * g, kb = B[t]! * g
    X[a] = ax + x * ka; X[a + 1] = ay + y * ka; X[a + 2] = az + z * ka; X[b] = bx - x * kb; X[b + 1] = by - y * kb; X[b + 2] = bz - z * kb
  }
}
/** Squared distance from a point to the line in the middle of a capsule. */
function apart(C: Float64Array, e: number, px: number, py: number, pz: number): number {
  const ux = C[e + 4]! - C[e]!, uy = C[e + 5]! - C[e + 1]!, uz = C[e + 6]! - C[e + 2]!, x = px - C[e]!, y = py - C[e + 1]!, z = pz - C[e + 2]!; let u = (x * ux + y * uy + z * uz) / (ux * ux + uy * uy + uz * uz + 1e-12); u = u < 0 ? 0 : u > 1 ? 1 : u
  const dx = x - ux * u, dy = y - uy * u, dz = z - uz * u; return dx * dx + dy * dy + dz * dz
}
/** Smooth noise over one number, 0..1. No sines, so every engine gives the same. */
function noise(t: number): number { const i = Math.floor(t), f = t - i, a = hash(i), b = hash(i + 1); return a + (b - a) * f * f * (3 - 2 * f) }
function hash(i: number): number { let h = Math.imul(i ^ 0x5bd1e995, 0x27d4eb2d); h = Math.imul(h ^ (h >>> 15), 0x85ebca6b); return ((h ^ (h >>> 13)) >>> 0) / 4294967296 }
