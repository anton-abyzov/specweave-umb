import { randomBytes } from 'node:crypto'
import { createServer } from 'node:http'
import { chromium } from 'playwright'
import { test, before, after } from 'node:test'
import { harness, freePort } from './harness.mjs'
import { AxeBuilder } from '@axe-core/playwright'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve, join } from 'node:path'
import assert from 'node:assert/strict'
import { models, starter } from '../src/core.mjs'

const path = resolve(process.env.EVIDENCE_DIR || 'test-results')
const problems = []
let browser, h
before(async () => {
  await mkdir(path, { recursive: true })
  browser = await chromium.launch({
    headless: true,
    proxy: { server: 'http://127.0.0.1:1', bypass: '127.0.0.1' },
  })
  h = await harness({ serve: true, port: await freePort() })
})
after(async () => {
  await browser?.close()
  await h?.mf.dispose()
  assert.deepEqual(problems, [])
})
const screen = async (t, width = 1440, height = 980) => {
  const context = await browser.newContext({
    viewport: { width, height },
    permissions: ['clipboard-read', 'clipboard-write'],
    reducedMotion: 'reduce',
    isMobile: width <= 480,
    hasTouch: width <= 480,
  })
  t.after(() => context.close())
  const page = await context.newPage()
  page.setDefaultTimeout(6000)
  page.on('pageerror', (e) => problems.push(e.message))
  page.on('console', (msg) => {
    if (/Content Security Policy|Refused to (load|apply)|violates the following/i.test(msg.text()))
      problems.push(msg.text().slice(0, 150))
  })
  await page.goto(h.origin)
  await page.locator('#run:enabled').waitFor()
  return page
}
const click = (p, name) => p.getByRole('button', { name, exact: true }).click()
const shot = async (page, name) => {
  await page.evaluate(() => document.fonts.ready)
  const excess = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  assert.ok(excess <= 1, 'overflow: ' + excess + ' on ' + name)
  await page.screenshot({ path: join(path, name + '.png'), animations: 'disabled', fullPage: true })
}
const audit = async (page, name) => {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
    .analyze()
  const defects = results.violations.map((x) => [x.id, x.impact, x.nodes.map((n) => n.target)])
  await writeFile(
    join(path, name + '-accessibility.json'),
    JSON.stringify({ passes: results.passes.length, defects }, null, 2),
  )
  assert.deepEqual(defects, [])
}
for (const width of [1440, 390, 320, 768]) {
  test('blind recorded task on ' + width + 'px', async (t) => {
    const p = await screen(t, width, width <= 390 ? 844 : 980)
    const v = width === 1440 ? 'desktop' : width === 390 ? 'mobile' : 'width-' + width
    await p.evaluate(() => document.fonts.ready)
    assert.ok(
      await p.locator('#prompt').evaluate((x) => x.scrollHeight <= x.clientHeight + 1),
      'starter prompt is clipped',
    )
    if (width === 390)
      assert.ok(
        await p.locator('#example').evaluate((x) => x.getBoundingClientRect().bottom <= innerHeight),
        'instant trial is below the fold',
      )
    assert.match(await p.locator('.wordmark').innerText(), /EasyChamp/)
    assert.match(await p.locator('#example').innerText(), /No model download/)
    await shot(p, v)
    if (width === 1440 || width === 390) await audit(p, v)
    await click(p, 'Try recorded answers')
    await p.locator('#choice').waitFor()
    const blind = await p.locator('main').innerText()
    for (const m of models.local) assert.ok(!blind.includes(m.label), m.label + ' leaked before voting')
    await shot(p, v + '-blind')
    await click(p, 'Choose A')
    await p.locator('#brief').waitFor()
    assert.ok((await p.locator('#result').innerText()).includes('Qwen2.5'))
    await shot(p, v + '-reveal')
    if (width === 1440) await audit(p, v + '-reveal')
    await click(p, 'Copy Persi brief')
    const clip = await p.evaluate(() => navigator.clipboard.readText())
    assert.ok(clip.includes('billing') && clip.includes('My blind comparison'))
    const link = await p
      .locator('#result a[href^="https://persi.dev/docs/open-models/"]')
      .getAttribute('href')
    assert.equal(new URL(link).searchParams.get('utm_source'), 'anymodel')
    assert.ok(!link.includes('billing'))
    await click(p, 'Save on device')
    const downloading = p.waitForEvent('download')
    await click(p, 'Export JSON')
    const file = await downloading
    const json = JSON.parse(await readFile(await file.path(), 'utf8'))
    assert.equal(json.responses.length, 2)
    assert.equal(json.choice, 'a')
    await p.reload()
    await click(p, 'Saved')
    await p.locator('[data-open]').first().click()
    await p.locator('#brief').waitFor()
    await click(p, 'Run again')
    assert.equal(await p.locator('#prompt').inputValue(), starter.prompt)
    await click(p, 'Saved')
    await p.locator('[data-remove]').first().click()
    await click(p, 'Delete comparison')
    await p.getByText('No saved comparisons yet.').waitFor()
  })
}
test('paste, custom checks, HTML safety, preference, keyboard navigation', async (t) => {
  const p = await screen(t)
  await p.keyboard.press('Tab')
  assert.equal(await p.evaluate(() => document.activeElement.getAttribute('href')), '#main')
  await click(p, 'Paste answers')
  await p.locator('#prompt').fill('Return JSON with a color')
  await click(p, 'Add checks')
  await p.locator('#json').check()
  await p.locator('#term').fill('blue')
  await p.locator('#limit').fill('8')
  await p.locator('#paste-a').fill('{"color":"blue"}')
  await p.locator('#paste-b').fill('<img src=x onerror=alert(1)>')
  await p.locator('#run').click()
  await p.locator('#choice').waitFor()
  assert.equal(await p.locator('#result img').count(), 0)
  assert.equal(await p.locator('#result [data-pass=true]').count(), 4)
  await click(p, 'Neither')
  await p.locator('#brief').waitFor()
  await click(p, 'Run again')
  assert.equal(await p.locator('#term').inputValue(), 'blue')
  await p.locator('#run').click()
  await p.locator('#choice').waitFor()
  assert.equal(await p.locator('.previous').count(), 0)
  await click(p, 'Tie')
  assert.match(await p.locator('.previous').innerText(), /Neither/)
  await click(p, 'Run again')
  await p.locator('#prompt').fill('sk-or-v1-' + 'x'.repeat(40))
  await p.locator('#run').click()
  await p
    .getByText(/Remove credentials/i)
    .first()
    .waitFor()
})
test('hosted requests stay in the browser, require consent and leave no saved key', async (t) => {
  const p = await screen(t)
  const marker = ['sk', 'or', 'v1', randomBytes(32).toString('hex')].join('-')
  let calls = 0
  const leaked = []
  p.on('request', (r) => {
    if (
      !r.url().startsWith('https://openrouter.ai/') &&
      [r.url(), r.postData() || '', JSON.stringify(r.headers())].some((v) => v.includes(marker))
    )
      leaked.push(r.url())
  })
  await p.route('https://openrouter.ai/**', async (route) => {
    const req = route.request()
    assert.ok(req.headers().authorization === 'Bearer ' + marker)
    assert.ok(!req.postData().includes(marker))
    assert.ok(!req.headers().referer)
    assert.ok(!req.headers().cookie)
    calls++
    const payload = req.postDataJSON()
    assert.equal(payload.messages[0].content, starter.prompt)
    await route.fulfill({
      headers: { 'Access-Control-Allow-Origin': '*' },
      json: {
        model: payload.model,
        choices: [{ finish_reason: 'stop', message: { content: 'Response ' + calls } }],
        usage: { completion_tokens: 2, cost: 0.003 },
      },
    })
  })
  await click(p, 'OpenRouter')
  await p.locator('#key').fill('wrong-provider')
  await p.locator('#run').click()
  await p.locator('#invalid').waitFor()
  assert.equal(await p.locator('dialog[open]').count(), 0)
  await p.locator('#key').fill(marker)
  await p.locator('#run').click()
  await p.locator('dialog[open] #accept').waitFor()
  assert.equal(calls, 0)
  await p.keyboard.press('Escape')
  assert.equal(calls, 0)
  await p.locator('#run').click()
  await p.locator('#accept').click()
  await p.locator('#choice').waitFor()
  await click(p, 'Tie')
  assert.equal(await p.locator('#key').inputValue(), '')
  assert.equal(calls, 2)
  await click(p, 'Save on device')
  assert.ok(
    !(
      await p.evaluate(() => JSON.stringify([localStorage, sessionStorage, document.body.innerHTML]))
    ).includes(marker),
  )
  assert.deepEqual(leaked, [])
})
test('local downloads wait for a decision, cancellation and partial errors preserve the prompt', async (t) => {
  const p = await screen(t)
  let count = 0
  await p.route('**/engine/inference.js', async (route) => {
    count++
    const text =
      count === 1
        ? ''
        : count === 2
          ? '{stage:"complete",rows:[{model:data.id,text:"Saved reply",ms:5,cost:null,tokens:null}]}'
          : '{stage:"failed",reason:"load"}'
    await route.fulfill({
      contentType: 'text/javascript',
      body: text ? 'onmessage=({data})=>postMessage(' + text + ')' : 'onmessage=()=>{}',
    })
  })
  await p.locator('#run').click()
  await p.locator('#accept').waitFor()
  assert.equal(count, 0)
  await p.locator('#accept').click()
  await p.waitForResponse('**/engine/inference.js', { timeout: 1800 }).catch(() => {})
  assert.equal(await p.evaluate(() => document.activeElement?.textContent), 'Comparing two models')
  await click(p, 'Cancel run')
  await p.locator('#run').click()
  await p.locator('#accept').click()
  await p.getByText('Saved reply').waitFor()
  assert.equal(await p.locator('#choice:visible').count(), 0)
  await click(p, 'Edit prompt')
  assert.equal(await p.locator('#prompt').inputValue(), starter.prompt)
})
// Simulate a company SSO hop at a different origin. Only the identity provider
// is intercepted. The browser follows our actual sign-in and callback flow.
async function companyLogin(p, t) {
  const randomIdentity = randomBytes(16).toString('hex')
  let callback
  const company = createServer((req, res) => {
    if (req.url !== '/sign-in' || !callback) return res.writeHead(404).end()
    res.writeHead(302, { Location: callback }).end()
  })
  await new Promise((resolve) => company.listen(0, '127.0.0.1', resolve))
  t.after(() => company.close())
  const target = 'http://127.0.0.1:' + company.address().port + '/sign-in'
  await p.route(/^https:\/\/accounts\.google\.com\/o\/oauth2\/v2\/auth\?/, async (route) => {
    const auth = new URL(route.request().url())
    assert.equal(auth.searchParams.get('redirect_uri'), h.origin + '/auth/google/callback')
    assert.equal(route.request().method(), 'GET')
    assert.equal(route.request().headers().referer, undefined)
    callback = h.issue(auth.searchParams, { sub: randomIdentity })
    await route.fulfill({ status: 302, headers: { Location: target } })
  })
}

test('browser sign-in, company redirect, save, logout, return and deletion via Worker and D1', async (t) => {
  const p = await screen(t)
  await companyLogin(p, t)
  const login = async () => {
    await click(p, 'Sign in')
    await shot(p, 'test-sign-in')
    await click(p, 'Sign in with Google')
    await p.locator('#account[data-signed]').waitFor()
  }
  const guest = await p.context().newPage()
  await guest.goto(h.origin)
  await guest.locator('#account:enabled').waitFor()
  await click(guest, 'Try recorded answers')
  await click(guest, 'Tie')
  await guest.getByRole('button', { name: 'Save on device' }).waitFor()
  await login()
  await guest.evaluate(() => window.dispatchEvent(new Event('focus')))
  await guest.getByRole('button', { name: 'Save to account' }).waitFor()
  await guest.close()
  await click(p, 'Try recorded answers')
  await click(p, 'Choose B')
  await click(p, 'Save to account')
  await click(p, 'Save privately')
  await p.getByText('Saved to your account.').waitFor()
  await shot(p, 'test-account-save')
  const other = await p.context().newPage()
  await other.goto(h.origin)
  await other.locator('#account[data-signed]').waitFor()
  await click(other, 'Saved')
  await other.locator('[data-open]').first().click()
  await other.locator('#brief').waitFor()
  await p.locator('#account').click()
  await click(p, 'Sign out')
  await other.locator('#account:enabled:not([data-signed])').waitFor()
  assert.equal(await other.locator('#brief').count(), 0)
  await other.close()
  await p.getByRole('button', { name: 'Sign in', exact: true }).waitFor()
  assert.ok(!(await p.evaluate(() => JSON.stringify(localStorage))).includes('billing'))
  await login()
  await click(p, 'Saved')
  await p.locator('[data-open]').first().waitFor()
  await shot(p, 'test-account-history')
  await p.locator('[data-open]').first().click()
  await p.locator('#brief').waitFor()
  await p.locator('#account').click()
  await click(p, 'Delete account')
  await click(p, 'Delete account data')
  await p.getByRole('button', { name: 'Sign in', exact: true }).waitFor()
  await login()
  await click(p, 'Saved')
  await p.getByText('No saved comparisons yet.').waitFor()
})
test('static documents, measured replays, crawler boundaries and calculator', async (t) => {
  const p = await screen(t, 390, 844)
  const site = await h.send('/sitemap.xml')
  const links = [...(await site.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
  assert.ok(links.length >= 8)
  for (const address of links) {
    const url = new URL(address)
    assert.equal(url.origin, 'https://anymodel.dev')
    assert.ok(!url.search && !url.pathname.includes('api/'))
    const result = await p.goto(h.origin + url.pathname)
    assert.equal(result.status(), 200, address)
    assert.ok(result.headers()['x-robots-tag'].includes('noindex'))
    assert.equal(await p.locator('link[rel=canonical]').getAttribute('href'), address)
    assert.equal(await p.locator('h1').count(), 1)
    assert.ok(!/specwithcode/i.test(await p.locator('body').innerText()))
    const name = url.pathname.split('/').filter(Boolean).join('-') || 'home'
    await shot(p, 'mobile-' + name)
    await audit(p, 'mobile-' + name)
  }
  await p.goto(h.origin + '/benchmarks/extract-json/?ignored=private')
  await click(p, 'Copy citation')
  const citation = await p.evaluate(() => navigator.clipboard.readText())
  assert.ok(citation.endsWith('https://anymodel.dev/benchmarks/extract-json/'))
  assert.ok(!citation.includes('private'))
  await p.getByRole('link', { name: 'Compare these answers' }).click()
  await p.locator('#choice').waitFor()
  await p.goto(h.origin + '/calculator/')
  assert.match(await p.locator('#estimates').innerText(), /0.1575/)
  assert.match(await p.locator('#estimates').innerText(), /0.174/)
  await p.locator('#steps').fill('1')
  assert.equal((await p.locator('#estimates .two b').allTextContents()).join(' '), '$0.045 $0.045')
  await p.locator('#steps').fill('3')
  await p.locator('#runs').fill('100')
  await p.locator('#success').fill('75')
  assert.ok((await p.locator('#estimates').innerText()).includes('450,000'))
  await audit(p, 'calculator')
  const missing = await h.send('/not-here/')
  assert.equal(missing.status, 404)
  assert.doesNotMatch(await missing.text(), /rel="canonical"/)
})

test('a legacy bench URL has one destination, with no arbitrary query or external redirect', async () => {
  for (const url of ['/bench', '/bench/?next=https://example.org/']) {
    const response = await h.send(url)
    assert.equal(response.status, 308)
    assert.equal(new URL(response.headers.get('location'), h.origin).href, h.origin + '/benchmarks/')
  }
  assert.equal((await h.send('/bench', { method: 'POST' })).status, 405)
  assert.equal((await h.send('/unknown/')).status, 404)
})
test('production crawl policy is exercised entirely inside a Worker simulator', async (t) => {
  const site = await harness({ serve: true, configured: false, publicOrigin: true })
  t.after(() => site.mf.dispose())
  const home = await site.send('/')
  assert.equal(home.status, 200)
  assert.equal(home.headers.get('x-robots-tag'), null)
  assert.equal(home.headers.get('referrer-policy'), 'same-origin')
  const policy = home.headers.get('content-security-policy')
  assert.ok(policy.includes("frame-ancestors 'none'") && policy.includes('https://openrouter.ai'))
  assert.ok(!policy.includes('unsafe-eval') && !policy.includes('unsafe-inline'))
  const engine = await site.send('/engine/inference.js')
  const csp = engine.headers.get('content-security-policy')
  assert.ok(
    csp.includes('wasm-unsafe-eval') && csp.includes('https://huggingface.co') && !csp.includes('openrouter'),
  )
  assert.equal(engine.status, 200)
  for (const url of ['/api/session', '/auth/google/callback?code=unknown', '/?task=trace-code']) {
    const page = await site.send(url)
    assert.match(page.headers.get('x-robots-tag'), /noindex/)
    if (!url.startsWith('/?')) assert.match(page.headers.get('cache-control'), /no-store/)
  }
  assert.match(await (await site.send('/robots.txt')).text(), /Sitemap: https:\/\/anymodel.dev\/sitemap.xml/)
  assert.match(await (await h.send('/robots.txt')).text(), /Disallow: \/\s*$/)
})
test('keyboard-only comparison, including a long answer and no consent to a model download', async (t) => {
  const p = await screen(t, 390, 844)
  await p.goto(h.origin + '/?task=trace-code')
  await p.locator('#saved:enabled').waitFor()
  await p.locator('#example').focus()
  await p.keyboard.press('Enter')
  await p.locator('#choice').waitFor()
  await audit(p, 'keyboard-answers')
  await p.keyboard.press('Tab')
  assert.equal(await p.evaluate(() => document.activeElement.tagName), 'SUMMARY')
  await p.keyboard.press('Enter')
  assert.equal(await p.locator('details[open]').count(), 1)
  for (let i = 0; i < 10; i++) {
    if (await p.evaluate(() => document.activeElement.hasAttribute('data-pick'))) break
    await p.keyboard.press('Tab')
  }
  assert.equal(await p.evaluate(() => document.activeElement.dataset.pick), 'a')
  await p.keyboard.press('Enter')
  await p.locator('#brief').waitFor()
  await p.locator('#save').focus()
  await p.keyboard.press('Enter')
  await p.getByText('Saved in this browser profile.').waitFor()
})

test('a partial paid response does not retry, echo an upstream failure or hide the valid answer', async (t) => {
  const p = await screen(t, 390, 844)
  let calls = 0
  await p.route('https://openrouter.ai/**', async (route) => {
    calls++
    const model = route.request().postDataJSON().model
    const failed = model === models.hosted[0].id
    await route.fulfill({
      status: failed ? 402 : 200,
      headers: { 'Access-Control-Allow-Origin': '*' },
      json: failed
        ? { error: { message: 'private-outbound-error' } }
        : { model, choices: [{ finish_reason: 'stop', message: { content: 'usable answer' } }] },
    })
  })
  await click(p, 'OpenRouter')
  await p.locator('#key').fill(['sk', 'or', 'v1', randomBytes(32).toString('hex')].join('-'))
  await p.locator('#run').click()
  await click(p, 'Send both requests')
  await p.getByText('usable answer').waitFor()
  assert.match(await p.locator('#result').innerText(), /insufficient credit/)
  assert.ok(!(await p.locator('body').innerText()).includes('private-outbound-error'))
  assert.equal(await p.locator('#choice').count(), 0)
  await click(p, 'Copy reply')
  assert.equal(await p.evaluate(() => navigator.clipboard.readText()), 'usable answer')
  await click(p, 'Edit prompt')
  assert.equal(await p.locator('#key').inputValue(), '')
  assert.equal(calls, 2)
})
test('guest history survives a trip to the calculator without putting a prompt in the address', async (t) => {
  const p = await screen(t)
  await click(p, 'Try recorded answers')
  await click(p, 'Tie')
  await click(p, 'Save on device')
  await p.goto(h.origin + '/calculator/')
  await click(p, 'Saved')
  await p.locator('[data-open]').first().click()
  await p.locator('#brief').waitFor()
  assert.equal(p.url(), h.origin + '/')
  assert.equal(await p.evaluate(() => sessionStorage.getItem('am-open')), null)
  assert.equal(await p.locator('#note').inputValue(), '')
  assert.match(await p.locator('#result').textContent(), /billing/)
})
test('the public guest preview has no login bypass or provider grant', async (t) => {
  const guest = await harness({ configured: false, serve: true, port: await freePort() })
  t.after(() => guest.mf.dispose())
  const p = await screen(t, 390, 844)
  await p.goto(guest.origin)
  await click(p, 'Sign in')
  await p.getByText(/Google sign-in is not connected/).waitFor()
  assert.equal(await p.locator('form[action="/auth/google"], #google-login').count(), 0)
  await click(p, 'Continue on device')
  await click(p, 'Try recorded answers')
  await click(p, 'Neither')
  await p.locator('#brief').waitFor()
  assert.equal(guest.calls(), 0)
})

test('a billed partial reply stays copyable, with the route limit explained and no automatic retry', async (t) => {
  const p = await screen(t, 390, 844)
  let calls = 0
  await p.route('https://openrouter.ai/**', async (route) => {
    calls++
    const model = route.request().postDataJSON().model
    const cut = model === models.hosted[0].id
    await route.fulfill({
      status: cut ? 200 : 503,
      headers: { 'Access-Control-Allow-Origin': '*' },
      json: cut
        ? { model, choices: [{ finish_reason: 'length', message: { content: 'Unfinished <em>reply' } }] }
        : { error: { message: 'private-provider-diagnostics' } },
    })
  })
  await click(p, 'OpenRouter')
  await p.locator('#key').fill(['sk', 'or', 'v1', randomBytes(32).toString('hex')].join('-'))
  await p.locator('#run').click()
  await click(p, 'Send both requests')
  await p.locator('#result [role="alert"]').last().waitFor()
  const content = await p.locator('#result').innerText()
  assert.match(content, /token limit/)
  assert.match(content, /route.*price/i)
  assert.doesNotMatch(content, /private-provider-diagnostics/)
  assert.equal(await p.locator('#result em, #choice, #save').count(), 0)
  await click(p, 'Copy reply')
  assert.equal(await p.evaluate(() => navigator.clipboard.readText()), 'Unfinished <em>reply')
  assert.equal(calls, 2)
  await shot(p, 'hosted-partial')
})

test('closing a delayed cloud save never marks a different verdict saved', async (t) => {
  const p = await screen(t)
  await companyLogin(p, t)
  await click(p, 'Sign in')
  await click(p, 'Sign in with Google')
  await p.locator('#account[data-signed]').waitFor()
  let release
  const hold = new Promise((resolve) => {
    release = resolve
  })
  t.after(release)
  const arrived = p.waitForRequest((r) => r.method() === 'POST' && r.url() === h.origin + '/api/records')
  await p.route(h.origin + '/api/records', async (route) => {
    if (route.request().method() !== 'POST') return route.continue()
    const response = await route.fetch()
    assert.equal(response.status(), 201)
    await hold
    await route.fulfill({ response })
  })
  await click(p, 'Try recorded answers')
  await click(p, 'Tie')
  await click(p, 'Save to account')
  await click(p, 'Save privately')
  try {
    await arrived
    await p.keyboard.press('Escape')
    await p.locator('#edit').click()
    await click(p, 'Try recorded answers')
    await click(p, 'Neither')
  } finally {
    release()
  }
  await p.getByText('Saved to your account.').waitFor()
  assert.equal(await p.locator('#save').isEnabled(), true)
  assert.equal(await p.locator('#save').innerText(), 'Save to account')
})

test('a malformed sign-in destination is never opened', async (t) => {
  const p = await screen(t)
  await p.route(h.origin + '/auth/google', (route) =>
    route.fulfill({ json: { url: 'https://example.test/o/oauth2/v2/auth' } }),
  )
  await click(p, 'Sign in')
  await click(p, 'Sign in with Google')
  await p.locator('dialog [role=alert]').waitFor()
  assert.equal(p.url(), h.origin + '/')
  assert.equal(await p.locator('#google-login').isEnabled(), true)
})

test('returning to a cached calculator or benchmark clears the pending sign-in dialog', async (t) => {
  const p = await screen(t)
  for (const path of ['/calculator/', '/benchmarks/']) {
    await p.goto(h.origin + path)
    await click(p, 'Sign in')
    // The headless shell reloads history entries. Replay the restored DOM state
    // and event so this regression also runs without a full browser install.
    await p.evaluate(() => {
      document.querySelector('#google-login').disabled = true
      window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }))
    })
    assert.equal(await p.locator('#dialog').isVisible(), false, path)
    await click(p, 'Sign in')
    assert.equal(await p.locator('#google-login').isEnabled(), true, path)
  }
})
