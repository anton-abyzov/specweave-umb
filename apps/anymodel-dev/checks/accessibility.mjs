import { mkdir, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright'
import { AxeBuilder } from '@axe-core/playwright'
import { harness, freePort } from './harness.mjs'
import { resolve } from 'node:path'
import assert from 'node:assert/strict'
const out = resolve(process.env.EVIDENCE_DIR || 'test-results', 'accessibility')
await mkdir(out, { recursive: true })
const browser = await chromium.launch({
  headless: true,
  proxy: { server: 'http://127.0.0.1:1', bypass: '127.0.0.1' },
})
const h = await harness({ configured: false, serve: true, port: await freePort() })
const url = h.origin
const results = []
try {
  const pages = [...(await (await fetch(url + '/sitemap.xml')).text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    (x) => new URL(x[1]).pathname,
  )
  for (const width of [320, 390, 768, 1440]) {
    const ctx = await browser.newContext({
      viewport: { width, height: width < 640 ? 844 : 980 },
      hasTouch: width < 640,
      isMobile: width < 640,
      reducedMotion: 'reduce',
      serviceWorkers: 'block',
    })
    const p = await ctx.newPage()
    const errors = []
    p.on('pageerror', (e) => errors.push(e.name))
    p.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text().split('?')[0].slice(0, 120))
    })
    const check = async (name) => {
      await p.evaluate(() => document.fonts.ready)
      const metrics = await p.evaluate(() => ({
        width: innerWidth,
        overflow: document.documentElement.scrollWidth > innerWidth + 1,
        clipped: [...document.querySelectorAll('button, h1, h2, p, textarea, label')]
          .filter(
            (x) => !x.classList.contains('sr-only') && x.clientWidth > 0 && x.scrollWidth > x.clientWidth + 2,
          )
          .map((x) => x.tagName + ':' + (x.getAttribute('id') || x.innerText.slice(0, 22))),
        links: [...document.links]
          .filter((a) => a.href.startsWith('https://persi.dev'))
          .map((a) => new URL(a.href).pathname),
        transfer: performance.getEntriesByType('resource').reduce((a, b) => a + b.transferSize, 0),
      }))
      const axe = await new AxeBuilder({ page: p })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze()
      const report = {
        name,
        ...metrics,
        errors: [...new Set(errors)],
        passes: axe.passes.length,
        issues: axe.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
      }
      errors.length = 0
      results.push(report)
      if (report.errors.length || metrics.overflow || metrics.clipped.length || report.issues.length)
        console.log(name, width, JSON.stringify(report).slice(0, 460))
      await p.screenshot({
        path: out + '/' + name + '-' + width + '.png',
        fullPage: true,
        animations: 'disabled',
      })
    }
    for (const path of pages) {
      await p.goto(url + path)
      await p.locator('#saved:enabled').waitFor()
      await check(path === '/' ? 'home' : path.slice(1, -1).replaceAll('/', '-'))
    }
    await p.goto(url)
    await p.locator('#account:enabled').click()
    await check('guest-account')
    await p.locator('#guest').click()
    await p.locator('#saved').click()
    await check('empty-history')
    await p.locator('#close').click()
    await p.locator('#toggle').click()
    await check('checks')
    await p.locator('#toggle').click()
    await p.locator('#run').click()
    await check('device-confirm')
    await p.locator('#dismiss').click()
    await p.locator('[data-mode=hosted]').click()
    await check('hosted')
    await p.locator('[data-mode=paste]').click()
    await check('paste')
    await p.locator('[data-mode=local]').click()
    await p.locator('#example').click()
    await p.locator('#choice').waitFor()
    await check('blind')
    const idx = (await p.locator('.answer pre').allTextContents()).map((x) => x.trim()).indexOf('billing')
    await p.locator('[data-pick]').nth(idx).click()
    await check('decision')
    await ctx.close()
  }
} finally {
  await writeFile(out + '/results.json', JSON.stringify(results, null, 2) + '\n')
  await browser.close()
  await h.mf.dispose()
}
console.log(results.length, 'states,', results.filter((x) => x.issues.length).length, 'with violations')

assert.equal(results.length, 72)
assert.deepEqual(
  results.filter((x) => x.issues.length || x.errors.length || x.clipped.length || x.overflow),
  [],
)
