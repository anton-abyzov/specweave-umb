#!/usr/bin/env node
// Runs every test suite of the Tidebreak game in the current folder and exits 1 when one fails.
// Usage, from tidebreak-run/game: node ../../scripts/tidebreak-suites.mjs [log folder]
// `npm run check:all` runs the same checks but stops most of them after 180 s. The rival and push checks need longer.
import { spawn } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import os from 'node:os'

const LIMIT = Number(process.env.SUITE_LIMIT_MS ?? 20 * 60_000), AT_ONCE = 8
const logs = process.argv[2]
const { scripts } = JSON.parse(readFileSync('package.json', 'utf8'))
if (!scripts?.['check:all']) throw Error('Run this in tidebreak-run/game')
if (logs) mkdirSync(logs, { recursive: true })
try { os.setPriority(10) } catch {}

// Each suite leads its own process group, so that its helpers end with it.
const active = new Set()
const stop = (child, signal) => { try { process.kill(-child.pid, signal) } catch {} }
for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(signal, () => { for (const child of active) stop(child, 'SIGKILL'); process.exit(1) })

const npm = name => ({ name, cmd: 'npm', args: ['run', '-s', name] })
const node = (name, ...args) => ({ name, cmd: process.execPath, args: ['--import', 'tsx', ...args] })
const run = ({ name, cmd, args }) => new Promise(done => {
  const from = Date.now(), child = spawn(cmd, args, { detached: true })
  let out = '', late = false, ended = false
  active.add(child)
  const finish = code => {
    if (ended) return
    ended = true; clearTimeout(timer); active.delete(child)
    const state = late ? 'TIMEOUT' : code === 0 ? 'pass' : 'FAIL'
    if (logs) writeFileSync(`${logs}/${name.replace(/[:,]/g, '-')}.log`, out)
    console.log(`${state}  ${name}  exit ${code}  ${Math.round((Date.now() - from) / 1000)} s`)
    done({ name, state, out })
  }
  const timer = setTimeout(() => { late = true; stop(child, 'SIGTERM'); setTimeout(() => { if (!ended) stop(child, 'SIGKILL') }, 5000).unref() }, LIMIT)
  child.stdout.on('data', d => { out += d }); child.stderr.on('data', d => { out += d })
  child.on('error', error => { out += error.message; finish(null) })
  child.on('close', finish)
})

// The story check is split into its own parts, so that they can run side by side.
const list = /jobs = \[([^\]]+)\]/.exec(readFileSync('tests/story.check.ts', 'utf8'))
if (!list) throw Error('No list of parts in tests/story.check.ts')
const story = list[1].split(', ').map(part => part.slice(1, -1))
const alone = ['check:cars', 'check:people'] // They time real steps. Another job beside them would spoil the figures.
const slow = ['check:rivals', 'check:leads', 'check:net', 'check:push', 'check:mission'] // First, so that they do not end alone.
const covered = [...alone, ...slow, 'check:story', 'check:contact', 'check:all'] // check:people holds all of check:contact.
const steps = ['step', 'step-query', 'step-cars', 'step-contact'] // A missing file fails the run.
const others = ['typecheck', ...Object.keys(scripts).filter(name => name.startsWith('check:') && !covered.includes(name))]
const queue = [
  ...slow.map(npm),
  ...story.map(part => node(`story:${part}`, 'tests/story.check.ts', part)),
  ...steps.map(name => node(`${name}.check`, `tests/${name}.check.ts`)),
  ...others.map(npm),
]

const results = []
for (const name of alone) results.push(await run(npm(name)))
await Promise.all(Array.from({ length: AT_ONCE }, async () => { for (let job = queue.shift(); job; job = queue.shift()) results.push(await run(job)) }))
const bad = results.filter(result => result.state !== 'pass')
for (const { name, state, out } of bad) console.log(`\n--- ${name} (${state})\n${out.trim().split('\n').slice(-25).join('\n')}`)
console.log(`\n${results.length - bad.length} of ${results.length} passed`)
process.exit(bad.length ? 1 : 0)
