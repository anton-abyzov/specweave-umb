import { writeFile, copyFile, mkdir, readFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import { build } from 'esbuild'
import assert from 'node:assert/strict'
import { layout, logo } from '../site/ui.mjs'
import { workspace } from '../site/workspace.mjs'
import { library, caseStudy, calculator, information } from '../site/documents.mjs'
import { models, tasks, captured } from '../src/core.mjs'
import './engine.mjs'

const report = JSON.parse(await readFile('site/trials.json', 'utf8'))
assert.deepEqual(
  report.revisions,
  models.local.map(({ id, revision }) => ({ id, revision })),
)
assert.equal(
  new Date(report.date).toLocaleDateString('en-US', {
    timeZone: 'UTC',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }),
  captured,
)
for (const t of tasks) {
  const item = report.cases.find((c) => c.slug === t.slug)
  assert.equal(item.prompt, t.prompt, 'Re-run the changed task before publishing')
  assert.deepEqual(
    item.results.map((a) => a.model),
    models.local.map((m) => m.id),
  )
  assert.ok(item.results.every((a) => a.text.trim() && Number.isSafeInteger(a.ms) && a.ms > 0))
}

await mkdir('dist/logos', { recursive: true })
const logos = new Set([...models.local, ...models.hosted].map((m) => m.icon).concat('google'))
for (const name of logos) {
  const from =
    'node_modules/@lobehub/icons-static-svg/icons/' + name + (name === 'openai' ? '' : '-color') + '.svg'
  const svg = await readFile(from, 'utf8')
  assert.ok(!/<script|<foreignObject|\bonload=|href="https?:/i.test(svg))
  await writeFile('dist/logos/' + name + '.svg', svg)
}
await copyFile(
  'node_modules/@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2',
  'dist/figtree.woff2',
)
const credits = [
  ['Figtree variable font, Latin', 'node_modules/@fontsource-variable/figtree/LICENSE'],
  ['Provider marks from Lobe Icons. Trademarks belong to their respective owners.', 'site/lobe-license.txt'],
  ['ONNX Runtime Web', 'site/ort-license.txt'],
  ['Hugging Face Jinja', 'node_modules/@huggingface/jinja/LICENSE'],
  [
    'Transformers.js and Hugging Face Tokenizers. Model files downloaded separately. SmolLM2 and Qwen2.5 0.5B are Apache-2.0 models.',
    'node_modules/@huggingface/transformers/LICENSE',
  ],
]
let notices =
  models.local.map((m) => m.label + ' • https://huggingface.co/' + m.id + '/tree/' + m.revision).join('\n') +
  '\n'
for (const [item, file] of credits) notices += '\n' + item + '\n\n' + (await readFile(file, 'utf8')) + '\n'
await writeFile('dist/notices.txt', notices)
await copyFile('site/trials.json', 'dist/trials.json')
await writeFile('dist/mark.svg', logo)
await build({
  entryPoints: ['client/main.mjs'],
  bundle: true,
  platform: 'browser',
  format: 'esm',
  target: 'es2022',
  outfile: 'dist/app.js',
  minify: true,
})
await build({
  entryPoints: ['site/app.css'],
  bundle: true,
  external: ['/figtree.woff2'],
  outfile: 'dist/app.css',
  minify: true,
})
const pages = [
  workspace(),
  library(report),
  ...tasks.map((t) => caseStudy(report, t)),
  calculator(),
  ...information(),
]
const links = []
for (const html of pages) {
  const link = html.match(/<link rel="canonical" href="([^"]+)"/)[1]
  assert.ok(!links.includes(link))
  links.push(link)
  const file = 'dist' + new URL(link).pathname + 'index.html'
  await mkdir(dirname(file), { recursive: true })
  await writeFile(file, html)
}
await writeFile(
  'dist/sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${links.map((link) => '<url><loc>' + link + '</loc></url>').join('\n')}
</urlset>\n`,
)
await writeFile(
  'dist/robots.txt',
  'User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /auth/\nSitemap: https://anymodel.dev/sitemap.xml\n',
)
await writeFile(
  'dist/404.html',
  layout({
    path: '/404/',
    title: 'Page not found',
    description: 'The requested page does not exist.',
    body: `<div class="article"><h1>Page not found</h1><p>That page is no longer available.</p><a class="primary" href="/">Start a comparison</a></div>`,
  }),
)
console.log('Built ' + links.length + ' public pages and ' + report.cases.length + ' recorded tasks.')
