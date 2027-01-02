// Optional public-GET smoke test. Preserve the real Persi client and intercept
// every measurement and download before it leaves this headless session.
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { resolve, join } from 'node:path'
import { persiLink } from '../src/core.mjs'
const dir = resolve(process.env.EVIDENCE_DIR || 'test-results')
const origin = 'http://127.0.0.1:8791'
await mkdir(dir, { recursive: true })
const browser = await chromium.launch({ headless: true })
const proof = []
try {
  for (const path of ['/', '/docs/open-models/', '/download/']) {
    const page = await browser.newPage({
      viewport: { width: 1360, height: 840 },
      serviceWorkers: 'block',
      acceptDownloads: false,
    })
    const events = []
    await page.route('**/*', async (route) => {
      const r = route.request()
      const u = new URL(r.url())
      if (u.origin === origin && r.method() === 'GET') return route.continue()
      if (u.origin !== 'https://persi.dev') return route.abort()
      if (u.pathname.replace(/\/$/, '') === '/measure') {
        const event = r.postData()
        assert.match(event, /^[a-z0-9_-]+\|[a-z0-9_-]+\|[a-z0-9_-]+\|[a-z]{2}$/)
        events.push(event)
        return route.fulfill({ status: 204 })
      }
      if (
        r.method() !== 'GET' ||
        !/^(document|stylesheet|script|image|font)$/.test(r.resourceType()) ||
        /\.(?:dmg|exe|deb|appimage|zip|mp4)$/i.test(u.pathname)
      )
        return route.abort()
      return route.continue()
    })
    await page.goto(origin)
    if (path === '/download/') {
      await page.locator('#example').click()
      await page.locator('[data-pick=tie]').click()
    }
    const target = page.locator('a[href="' + persiLink(path) + '"]').first()
    await target.click()
    await page.waitForURL(persiLink(path), { timeout: 15000 })
    await page.waitForLoadState('domcontentloaded')
    await page
      .waitForResponse((r) => r.url().startsWith('https://persi.dev/measure/'), { timeout: 4000 })
      .catch(() => {})
    if (path === '/download/') {
      const mac = page.locator('a[href$=".dmg"]:visible').first()
      await mac.waitFor({ timeout: 8000 })
      await mac.evaluate((link) =>
        link.addEventListener('click', (ev) => ev.preventDefault(), { once: true }),
      )
      const event = page.waitForRequest((r) => r.url().startsWith('https://persi.dev/measure/'), {
        timeout: 4000,
      })
      await mac.click()
      await event
    }
    const result = { path, status: 'loaded', events: [...events] }
    proof.push(result)
    console.log(JSON.stringify(result))
    await page.close()
  }
  assert.ok(proof[0].events.includes('view|home|anymodel|en'))
  assert.ok(proof[2].events.includes('view|download|anymodel|en'))
  assert.ok(proof[2].events.includes('mac|download|anymodel|en'))
} finally {
  await writeFile(
    join(dir, 'referral-proof.json'),
    JSON.stringify(
      {
        note: 'Client events intercepted. No analytics or installers requested from the server.',
        captured: new Date().toISOString(),
        proof,
      },
      null,
      2,
    ) + '\n',
  )
  await browser.close()
}
