// Regenerate the original public measurements through the same worker a visitor runs.
// Write to an evidence file. Publishing to the site requires checking the result into source.
import { chromium } from 'playwright'
import { createServer } from 'node:http'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { resolve, join } from 'node:path'
import assert from 'node:assert/strict'
import { models, tasks, check, rulesFor } from '../src/core.mjs'

const out = resolve(process.env.EVIDENCE_DIR || 'test-results')
await mkdir(out, { recursive: true })
const server = createServer(async (req, res) => {
  if (req.url === '/')
    return res
      .writeHead(200, { 'Content-Type': 'text/html' })
      .end('<!doctype html><title>Model verification</title>')
  if (!/^\/engine\/[a-z.-]+\.(js|wasm|mjs)$/.test(req.url)) return res.writeHead(404).end()
  try {
    const body = await readFile('dist' + req.url)
    res.writeHead(200, {
      'Content-Type': req.url.endsWith('.wasm') ? 'application/wasm' : 'text/javascript',
      'Content-Security-Policy':
        "default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; connect-src 'self' https://huggingface.co https://*.hf.co https://*.huggingface.co",
    })
    res.end(body)
  } catch {
    res.writeHead(404).end()
  }
})
await new Promise((r) => server.listen(0, '127.0.0.1', r))
let browser
try {
  browser = await chromium.launch({ headless: true })
  const page = await browser.newPage()
  page.on('requestfailed', (r) => console.warn(r.method(), new URL(r.url()).hostname, r.failure()?.errorText))
  page.on('response', (r) => {
    if (r.status() >= 400) console.warn(r.status(), new URL(r.url()).pathname.slice(0, 115))
  })
  page.on('console', (msg) => console.log(msg.type(), msg.text().split('?')[0].slice(0, 260)))
  page.on('pageerror', (e) => console.warn(e.message.slice(0, 180)))
  await page.goto('http://127.0.0.1:' + server.address().port)
  const runs = []
  for (const model of models.local) {
    console.log('Evaluating', model.id)
    const rows = await page.evaluate(
      ({ id, prompts }) =>
        new Promise((accept, reject) => {
          const worker = new Worker('/engine/inference.js', { type: 'module' })
          const timer = setTimeout(
            () => {
              worker.terminate()
              reject(Error('Model timeout'))
            },
            18 * 60 * 1000,
          )
          worker.onerror = (err) => reject(Error(err.message || 'Worker could not start'))
          worker.onmessage = ({ data }) => {
            if (data.stage === 'complete') {
              clearTimeout(timer)
              worker.terminate()
              accept(data.rows)
            }
            if (data.stage === 'failed') reject(Error(data.reason))
            if (data.stage === 'generate' || data.mb % 50 === 0) console.log(JSON.stringify(data))
          }
          worker.postMessage({ id, prompts })
        }),
      { id: model.id, prompts: tasks.map((t) => t.prompt) },
    )
    assert.equal(rows.length, tasks.length)
    assert.ok(rows.every((row) => row.model === model.id && row.text.trim() && row.ms > 0))
    runs.push(rows)
    await writeFile(join(out, model.icon + '-' + model.mb + '.json'), JSON.stringify(rows, null, 2) + '\n')
    console.log(
      rows.map((a, i) => [
        a.ms,
        check(a.text, rulesFor(tasks[i].prompt)).every((c) => c.pass),
        a.text.slice(0, 85),
      ]),
    )
  }
  const report = {
    date: new Date().toISOString(),
    browser: browser.version(),
    runtime: 'Transformers.js 4.4.0 · CPU WASM · q8 · greedy · 128 new tokens',
    revisions: models.local.map(({ id, revision }) => ({ id, revision })),
    cases: tasks.map((t, i) => ({ slug: t.slug, prompt: t.prompt, results: runs.map((rows) => rows[i]) })),
  }
  await writeFile(join(out, 'trials.json'), JSON.stringify(report, null, 2) + '\n')
} finally {
  await browser?.close()
  server.close()
}
