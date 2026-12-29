import { persiLink } from '../src/core.mjs'

export const esc = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  )
const icons = {
  book: 'M5 4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17l-7-4.5L5 21z',
  clock: 'M3 12a9 9 0 1 0 9-9 9 9 0 0 0-8.2 5.3M3 3v6h6m3-2v5l3.5 2',
  braces:
    'M9 3H7a2 2 0 0 0-2 2v4a3 3 0 0 1-3 3 3 3 0 0 1 3 3v4a2 2 0 0 0 2 2h2M15 3h2a2 2 0 0 1 2 2v4a3 3 0 0 0 3 3 3 3 0 0 0-3 3v4a2 2 0 0 1-2 2h-2',
  code: 'm7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
  pen: 'm14 5 5 5m-16 11 5-1L21 7a2 2 0 0 0 0-3l-1-1a2 2 0 0 0-3 0L4 16z',
  tag: 'M3 3h9l9 9-9 9-9-9z M8 8h.1',
  chart: 'M4 20V9m8 11V4m8 16v-7',
  lock: 'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 4v3',
  shield: 'M12 2 4 5v6c0 5 3 8 8 11 5-3 8-6 8-11V5zM8 12l3 3 5-6',
  down: 'm6 9 6 6 6-6',
  next: 'M4 12h16M13 5l7 7-7 7',
  up: 'M6 18 18 6M6 6h12v12',
  plus: 'M12 5v14M5 12h14',
  close: 'M6 6l12 12M6 18 18 6',
  ok: 'm4 12 5 5L20 6',
  copy: 'M8 8h13v13H8zM3 16V3h13',
  download: 'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
  computer: 'M3 4h18v13H3zM9 21h6M12 17v4',
  cloud: 'M7 19a5 5 0 1 1 .6-9.96 6 6 0 0 1 11.9 1.5A4.3 4.3 0 0 1 18 19z',
  paste: 'M8 5H4v16h16V5h-4m-8-2h8v5H8zm0 10h8m-8 4h6',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
  list: 'm3 6 1.5 1.5L8 4m-5 8 1.5 1.5L8 10m-5 8 1.5 1.5L8 16M12 6h9m-9 6h9m-9 6h9',
  play: 'M7 4v16l13-8z',
  bin: 'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
  repeat: 'M20 10a8 8 0 1 0-1 7M20 4v6h-6',
  user: 'M5 21a7 7 0 0 1 14 0M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9',
  info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 11v5m0-9v.5',
  compare: 'M9 4H4v16h5m6 0h5V4h-5m-3-1v18',
  shuffle: 'M3 6h3c5 0 7 12 12 12h3m-3-3 3 3-3 3M3 18h3q2 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3',
}
export const icon = (id, size = 18) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[id]}"/></svg>`
export const logo = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 42 36" fill="none" aria-hidden="true"><path d="M4 27 14.7 8.5c2.7-4.7 8.6-4.7 11.3 0L36.8 27" stroke="#304bc7" stroke-width="7.5" stroke-linecap="round"/><path d="M5 27h9.2c4.8 0 6.1-1.9 8.3-5.7L30 8" stroke="#f47552" stroke-width="7.5" stroke-linecap="round"/></svg>`
export function ribbon() {
  let paths = ''
  for (let i = 0; i < 26; i++) {
    const t = i / 25
    paths += `<path stroke="#4458dc" d="M6 ${111 - 45 * t}C 73 ${117 - 64 * t},72 ${12 + 28 * t},142 ${13 + 33 * t} S 240 ${164 - 55 * t},306 ${127 - 57 * t} Q 347 ${99 - 35 * t} 387 ${47 + 15 * t}"/>`
  }
  for (let i = 0; i < 23; i++) {
    const t = i / 22
    paths += `<path stroke="#ef704a" d="M 22 ${31 + 17 * t} C 84 ${34 + 84 * t},111 ${166 - 35 * t},175 ${133 - 57 * t} S 247 ${5 + 35 * t},294 ${12 + 47 * t} Q 335 ${14 + 55 * t} 376 ${116 - 20 * t}"/>`
  }
  return `<svg class="waves" viewBox="0 0 400 155" fill="none" aria-hidden="true" stroke-width="1.1" stroke-linecap="round">${paths}</svg>`
}
export function layout({ path, title, description, body, kind = 'WebPage', extra = '', page = '' }) {
  const canonical = 'https://anymodel.dev' + path
  const active = (href) =>
    path.startsWith(href) && (href !== '/' || path === '/') ? ' aria-current="page"' : ''
  const navigation = [
    ['/', 'Compare'],
    ['/benchmarks/', 'Benchmarks'],
    ['/calculator/', 'Cost calculator'],
  ]
  const schema = {
    '@context': 'https://schema.org',
    '@type': kind,
    name: title,
    url: canonical,
    description,
    publisher: { '@type': 'Organization', name: 'EasyChamp Inc.' },
    ...(kind === 'WebApplication'
      ? {
          applicationCategory: 'DeveloperApplication',
          operatingSystem: 'Web',
          offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' },
        }
      : {}),
  }
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} | AnyModel.dev</title>
<meta name="description" content="${esc(description)}">${path === '/404/' ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${canonical}">`}
<meta property="og:title" content="${esc(title)}"><meta property="og:type" content="website"><meta property="og:url" content="${canonical}"><meta property="og:description" content="${esc(description)}">
<meta name="theme-color" content="#f6f8fb"><link rel="icon" href="/mark.svg" type="image/svg+xml">
<link rel="preload" href="/figtree.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/app.css">
<script type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script>
<script type="module" src="/app.js"></script>${extra}</head><body data-page="${page}">
<a href="#main" class="skip">Skip to content</a>
<header class="mast"><div class="wrap bar">
<a href="/" class="wordmark" aria-label="AnyModel.dev by EasyChamp home">${logo}<span class="identity">AnyModel<span class="tld">.dev</span><small>by EasyChamp</small></span></a>
<nav aria-label="Main">${navigation.map(([href, text]) => `<a href="${href}"${active(href)}>${text}</a>`).join('')}</nav>
<div class="tools"><button class="quiet" id="saved" disabled>${icon('book')}Saved</button><button id="account" class="outline" disabled>Sign in</button></div>
</div></header>
<main id="main" class="wrap" tabindex="-1">${body}</main>
<footer class="wrap"><div>AnyModel.dev by <strong>EasyChamp Inc.</strong></div><div class="links">
<a href="/about/">How it works</a><a href="/privacy/">Privacy</a><a href="/terms/">Terms</a>
<a class="external" href="${esc(persiLink())}">Persi ${icon('up', 14)}</a></div></footer>
<dialog id="dialog" aria-labelledby="dialog-title"><div class="dialog-head"><h2 id="dialog-title"></h2><button type="button" class="icon-btn" id="close" aria-label="Close">${icon('close', 21)}</button></div><div id="dialog-body"></div></dialog>
<div role="status" aria-atomic="true" id="notice"></div><noscript>Enable JavaScript to run a comparison. You can still read the <a href="/benchmarks/">benchmarks</a>.</noscript></body></html>`
}
