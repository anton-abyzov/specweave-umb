// A voluntary, large-download smoke test against the bundled app, production worker and CSP.
// Only model weights use the network. Use a fresh, isolated Chromium profile and public test text.
import { chromium } from 'playwright'
import { harness } from './harness.mjs'
import { resolve, join } from 'node:path'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { createServer } from 'node:net'
import assert from 'node:assert/strict'
import { models, validRecord } from '../src/core.mjs'

const out = resolve(process.env.EVIDENCE_DIR || 'test-results')
await mkdir(out, { recursive: true })
const listener = createServer()
await new Promise((r) => listener.listen(0, '127.0.0.1', r))
const port = listener.address().port
await new Promise((r) => listener.close(r))
const h = await harness({ serve: true, configured: false, port })
let browser
try {
  browser = await chromium.launch({ headless: true })
  const p = await browser.newPage({ viewport: { width: 1440, height: 980 } })
  const requests = new Map(),
    errors = [],
    blocks = []
  const prompt = 'Give just the name of the capital of France, with no explanation.'
  p.on('pageerror', (e) => errors.push(e.name))
  p.on('request', (r) => {
    const url = new URL(r.url())
    const host = url.hostname
    const key = r.method() + ' ' + host
    requests.set(key, (requests.get(key) || 0) + 1)
    if (
      (url.origin !== h.origin &&
        !(url.protocol === 'https:' && /(^|\.)(huggingface\.co|hf\.co)$/.test(host))) ||
      !['GET', 'HEAD'].includes(r.method()) ||
      decodeURIComponent(url.href).includes('capital of France') ||
      r.postData() ||
      r.headers().authorization
    )
      blocks.push(key)
  })
  await p.goto(h.origin)
  await p.locator('#run:enabled').waitFor()
  await p.locator('#prompt').fill(prompt)
  await p.locator('#run').click()
  await p.locator('#accept').waitFor()
  assert.deepEqual([...requests.keys()], ['GET 127.0.0.1'])
  await p.screenshot({ path: join(out, 'device-consent.png') })
  await p.locator('#accept').click()
  await p.locator('#progress').waitFor()
  const tick = setInterval(async () => {
    const state = await p
      .locator('#progress')
      .textContent({ timeout: 1000 })
      .catch(() => null)
    if (state) console.log(state)
  }, 15000)
  try {
    await p
      .locator('#choice, #result [role=alert]')
      .first()
      .waitFor({ timeout: 38 * 60000 })
  } finally {
    clearInterval(tick)
  }
  await p.screenshot({ path: join(out, 'device-blind.png'), fullPage: true })
  assert.equal(await p.locator('#result [role=alert]').count(), 0, await p.locator('#result').innerText())
  assert.equal(await p.locator('.answer').count(), 2)
  const answers = await p.locator('.answer pre').allTextContents()
  const matches = answers.map((a) => /^paris\.?$/i.test(a.trim()))
  const pick = matches.every(Boolean) ? 'tie' : matches[0] ? 'a' : matches[1] ? 'b' : 'neither'
  await p.locator('[data-pick="' + pick + '"]').click()
  await p.locator('#brief').waitFor()
  await p.screenshot({ path: join(out, 'device-reveal.png'), fullPage: true })
  const pending = p.waitForEvent('download')
  await p.locator('#export').click()
  const file = await pending
  const record = JSON.parse(await readFile(await file.path(), 'utf8'))
  assert.ok(validRecord(record))
  assert.equal(record.prompt, prompt)
  assert.equal(record.source, 'local')
  assert.deepEqual(
    record.responses.map((r) => r.model).sort(),
    models.local
      .slice(0, 2)
      .map((m) => m.id)
      .sort(),
  )
  assert.deepEqual(blocks, [])
  assert.deepEqual(errors, [])
  const report = {
    browser: browser.version(),
    captured: new Date().toISOString(),
    requests: Object.fromEntries(requests),
    errors,
    blocks,
    record,
  }
  await writeFile(join(out, 'device-proof.json'), JSON.stringify(report, null, 2) + '\n')
  console.log(JSON.stringify(report))
} finally {
  await browser?.close()
  await h.mf.dispose()
}
