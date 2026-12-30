import { captured, tasks, models, modelFor, nameFor, rulesFor, check, persiLink } from '../src/core.mjs'
import { esc, icon, layout } from './ui.mjs'
const hub = 'https://huggingface.co/'
const open = 'https://openrouter.ai/'
const url = (path) => esc(persiLink(path))
const tableLinks = tasks
  .map(
    (task) =>
      `<a class="bench-link" href="/benchmarks/${task.slug}/">${icon(task.icon, 22)}<span>${esc(task.question)}</span>${icon('next')}</a>`,
  )
  .join('')
const pageIntro = (title, description) =>
  `<div class="intro"><div><h1>${esc(title)}</h1><p>${esc(description)}</p></div></div>`
const sources = `<p class="fine">OpenRouter text rates in US dollars per million tokens, checked ${captured}. <a href="${open}api/v1/models">Source catalog</a>. Rates can change. Check the provider before spending.</p>`
const details = (slug, title, desc, body) =>
  layout({
    path: '/' + slug + '/',
    title,
    description: desc,
    body: `<article class="article">${pageIntro(title, desc)}${body}</article>`,
  })

export function calculator() {
  const field = (id, name, value, min, max) =>
    `<label>${name}<input id="${id}" type="number" min="${min}" max="${max}" step="1" value="${value}" required></label>`
  const rates = (
    slot,
    choice,
  ) => `<fieldset><legend>Model ${slot.toUpperCase()}</legend><label class="sr-only" for="rate-${slot}">Select model ${slot}</label>
  <select id="rate-${slot}">${models.hosted.map(({ id, label }, i) => `<option value="${id}" ${i === choice ? 'selected' : ''}>${label}</option>`).join('')}<option value="custom">Custom rates</option></select>
  <div class="rate-fields">${['input', 'output'].map((k) => `<label>${k === 'input' ? 'Input' : 'Output'} $ / 1M<input id="${k}-${slot}" type="number" min="0" max="10000" step="any" value="${models.hosted[choice][k]}" required></label>`).join('')}</div>
  <label>Success rate (%)<input type="number" id="${slot === 'a' ? 'success' : 'success-b'}" min="1" max="100" value="100" required></label>
  </fieldset>`
  const title = 'AI model cost calculator'
  const description =
    'Compare the cost per successful task, including the cost of sending earlier replies again. Try your own rates or use a published price.'
  return layout({
    path: '/calculator/',
    title,
    description,
    page: 'calculator',
    body: `${pageIntro(title, description)}
    <section class="paper calc" aria-label="Cost comparison"><h2>Workload</h2>
    <div class="inputs">${field('input', 'Input tokens', 1000, 0, 10000000)}${field('output', 'Output per step', 500, 0, 1000000)}${field('steps', 'Steps per task', 3, 1, 100)}${field('runs', 'Tasks attempted', 100, 1, 10000000)}</div>
    <div class="two">${rates('a', 0)}${rates('b', 1)}</div>
    <div id="estimates" aria-live="polite"></div>${sources}</section>
    <section class="article article-tight"><h2>How the estimate works</h2>
    <p>Each step sends the original input and all earlier replies. At 1,000 input tokens and 500 output tokens per step, three steps send 1,000 + 1,500 + 2,000 input tokens. Over 100 tasks that is 450,000 input and 150,000 output tokens per model.</p>
    <p>Multiply each token total by its rate per million, then divide by one million. Divide that cost by the expected number of successful tasks to compare useful results. Use your own pass rate, measured over comparable tasks.</p>
    <p>This estimate assumes one completion per step. Extra tool calls, hidden reasoning, new user messages, context limits, caching, taxes, discounts and credit purchase fees can change the bill. A subscription to a chat app does not pay for API requests.</p>
    <a href="/" class="outline">Compare two answers ${icon('next')}</a></section>`,
  })
}
function summary(t, a) {
  const checks = check(a.text, rulesFor(t.prompt))
  return { checks, passed: checks.filter((c) => c.pass).length, all: checks.every((c) => c.pass) }
}
// Editorial observations refer only to the dated public runs. Refresh them
// with the raw dataset, especially if a model or prompt changes.
const observations = {
  'extract-json':
    'Two models repeated part of the instructions. The third declined. None returned an object a parser could use. Try a concrete example of the required output before you increase the model size.',
  'trace-code':
    'SmolLM2 360M found the number but added two words. A person could use that answer. A program expecting a single digit would reject it. The longer Qwen reply stops before its breakdown.',
  'rewrite-note':
    'The five-word SmolLM2 360M answer keeps both words and passes. It also changes a deadline into an instruction to keep the report. A keyword test alone would miss that change.',
  'route-ticket':
    'Qwen returned the one usable label. SmolLM2 360M chose access despite the duplicate charge. Test more ticket types and more phrasings before choosing a production router.',
}
const citation = () => `<aside class="citation"><div><strong>Cite this benchmark</strong>
  <p class="fine">Copy the title, measurement date and public link.</p></div>
  <button id="cite" class="outline">${icon('copy')}Copy citation</button>
  <textarea id="citation-text" aria-label="Citation to copy" hidden rows="4" readonly></textarea></aside>`
const methods = (report) => `<h2>How we ran the test</h2>
  <p>We ran each prompt once per model in headless Chromium ${esc(report.browser)}, on the same Mac. Each model saw only the task as a user message, with its own chat template. The runtime used Transformers.js 4.4.0, CPU WebAssembly, one thread, 8-bit weights, greedy decoding and at most 128 new tokens.</p>
  <p>We timed generation after loading each model. These single measurements include prompt processing. They exclude downloading and initializing the weights. Speed varies with device, browser and warm-up. This sample measures these prompts only.</p>
  <ul>${report.revisions.map(({ id, revision }) => `<li><a href="${hub}${id}/tree/${revision}">${nameFor(id)} weights</a> at <code>${revision.slice(0, 10)}</code></li>`).join('')}</ul>
  <p>Measured ${captured}. <a href="/trials.json" download>Download all prompts and raw results (JSON)</a>.</p>`
export function library(report) {
  const title = 'Small-model benchmarks you can rerun'
  const description =
    'Four short tasks, three local models and the exact replies. See which outputs meet each requirement, then try the same test in your browser.'
  const scores = models.local.map(({ id, label, icon: logo }) => {
    const passed = tasks.filter(
      (t) =>
        summary(
          t,
          report.cases.find((c) => c.slug === t.slug).results.find((a) => a.model === id),
        ).all,
    ).length
    return `<li><img height="28" width="28" src="/logos/${logo}.svg" alt=""><span>${label}</span>
    <div class="dots" aria-hidden="true">${tasks.map((_, i) => `<i class="${i < passed ? 'filled' : ''}"></i>`).join('')}</div><strong>${passed} / ${tasks.length}</strong></li>`
  })
  return layout({
    title,
    description,
    path: '/benchmarks/',
    kind: 'CollectionPage',
    body: `${pageIntro(title, description)}
    <div class="benchmark-grid"><div class="paper"><h2>Tasks passed</h2>
      <ol class="scores">${scores.join('')}</ol>
      <small>Each task counts once. The reply must pass every check.</small></div>
    <div class="paper"><h2>Read the replies</h2>${tableLinks}</div></div>
    <article class="article article-tight">${methods(report)}${citation()}<h2>What makes a useful comparison?</h2>
    <p>Start with a real failure in your project. Keep the input fixed, define what passes, and grade the outputs before you see model names. A response can pass a formatting check and still be wrong. Review borderline cases yourself.</p>
    <p>Compare <a href="/calculator/">cost per successful task</a> after you have a pass rate. To test a choice against a repository, <a href="${url('/docs/open-models/')}">use your own model in Persi</a>.</p></article>`,
  })
}
export function caseStudy(report, t) {
  const item = report.cases.find((c) => c.slug === t.slug)
  const results = item.results
    .map((a) => {
      const { checks, all } = summary(t, a)
      return `<section class="answer public-answer"><div class="line"><h2>${nameFor(a.model)}</h2><span class="badge ${all ? 'good' : ''}">${all ? 'Passed' : 'Missed a check'}</span></div>
    <pre>${esc(a.text)}</pre><div class="checks">${checks.map((c) => `<span class="${c.pass ? 'good' : 'miss'}">${icon(c.pass ? 'ok' : 'close', 15)}<span class="sr-only">${c.pass ? 'Passed' : 'Failed'}</span>${esc(c.label)}</span>`).join('')}</div>
    <small>${(a.ms / 1000).toFixed(2)} s generation time on this machine</small></section>`
    })
    .join('')
  const count = item.results.filter((a) => summary(t, a).all).length
  return layout({
    path: '/benchmarks/' + t.slug + '/',
    title: t.question,
    description: t.method,
    kind: 'Article',
    body: `<article class="article case">
    <a href="/benchmarks/" class="back">All benchmarks</a>
    ${pageIntro(t.question, `${count} of ${item.results.length} replies passed every check in this run on ${captured}.`)}
    <div class="paper"><h2>The prompt</h2><pre>${esc(t.prompt)}</pre><p>${esc(t.method)}</p>
    <div class="cta"><a href="/?task=${t.slug}" class="primary">Run this test ${icon('next')}</a>
    <a href="/?replay=${t.slug}" class="outline">Compare these answers</a></div></div>
    ${results}<h2>What the check misses</h2><p>${esc(observations[t.slug])}</p>${methods(report)}${citation()}
    <h2>Take this into your project</h2><p>Repeat the test with your own acceptance criteria. You can <a href="${url('/docs/open-models/')}">set up open models in Persi</a> with a local server or your own API key.</p>
    <h2>Other tasks</h2>${tableLinks}</article>`,
  })
}
export const information = () => [
  details(
    'about',
    'How AnyModel.dev works',
    'AnyModel.dev is a free model comparison tool from EasyChamp Inc., the company behind Persi.',
    `
    <h2>Choose where the answers come from</h2>
    <p><strong>On device.</strong> Your browser downloads two sets of model weights from Hugging Face and runs them one at a time to limit memory use. A first run needs hundreds of megabytes and a recent browser with WebAssembly. The browser may need to download the files again. Local generation stops at 128 new tokens. On a phone, start with a recorded comparison.</p>
    <p><strong>OpenRouter.</strong> The browser sends two independent requests directly to OpenRouter with your own API key. Choose a limited key. You pay OpenRouter at the rates your account and providers allow. An app subscription is separate. Cancellation may not stop charges after a provider accepts a request.</p>
    <p><strong>Paste answers.</strong> Bring two replies you have permission to use. Model names stay hidden while you choose, although you may recognize an answer you pasted.</p>
    <h2>Judge without the labels</h2>
    <p>We randomize the order before displaying answers. Choose a favorite, a tie or neither. You can see the checks while voting. We reveal both names and available timing or usage after you choose. A recorded comparison uses two previously measured answers from our <a href="/benchmarks/">benchmark library</a>. It makes no inference request.</p>
    <h2>Use the result</h2><p>Export JSON or copy a brief with your prompt, checks and preference. Paste the brief into your project in <a href="${url('/')}">Persi</a>. The link sends no comparison contents. Persi has its own provider setup and does not sell model access.</p>
    <p>EasyChamp Inc. runs this tool independently of similarly named services. Their accounts and balances do not carry over. We do not sell API keys or credits. The old hosted endpoint remains retired.</p>
    <a class="primary" href="/">Start comparing ${icon('next')}</a>`,
  ),
  details(
    'privacy',
    'Privacy',
    'EasyChamp Inc. operates AnyModel.dev. You choose when a comparison leaves your browser.',
    `
    <h2>Local work</h2><p>On-device prompts and pasted replies stay in this tab unless you save to your account or share an export. Saved device comparisons use this browser’s local storage, accessible to anyone using this profile. Delete them under Saved. Clearing site data removes local history and cached weights.</p>
    <p>Loading the site shares network details such as your IP address with our host, Cloudflare. Short-lived request limits use an IP address to slow abuse. We do not store that address with your comparisons. Downloading local models shares network details and model file requests with <a href="https://huggingface.co/privacy">Hugging Face</a> and its file hosts. No prompt is needed for these downloads.</p>
    <h2 id="providers">Hosted processing</h2><p>If you choose OpenRouter, your browser sends your key, prompt and selected models directly to <a href="https://openrouter.ai/privacy">OpenRouter</a>. Its upstream providers process your prompt under their own policies. We cannot promise zero retention. We never ask for subscription credentials. The key field is cleared on use and we do not save it. Avoid secrets in all prompts and replies.</p>
    <h2>Sign-in and account data</h2><p>Optional Google sign-in requests your account identifier and verified email address. We use a derived identifier to find your account and hold the email for the session. We do not keep Google access tokens. A necessary sign-in cookie lasts ten minutes. The session cookie lasts up to seven days. Sign out to revoke it. Expired session rows are cleared on subsequent sign-ins.</p>
    <p>When you confirm a private save, your prompt, replies, model names, checks, timing, usage, choice and notes are stored in our Cloudflare D1 database until you delete them. These records are private to your account. We do not use them for advertising or training. Data may be processed outside your country.</p>
    <h2>Control and deletion</h2><p>Export a saved comparison as JSON. Delete one under Saved or use Account to delete all your cloud records and revoke all sessions. Local history, external providers and your Google account remain separate. Database recovery copies can remain for up to <a href="https://developers.cloudflare.com/d1/reference/time-travel/">30 days</a>.</p>
    <p>Persi links carry a fixed campaign tag. There are no advertising trackers or session recordings here. You control any clipboard copy or download. For access, correction, export or deletion requests, contact <a href="mailto:admin@easychamp.com">admin@easychamp.com</a>.</p>`,
  ),
  details(
    'terms',
    'Terms of use',
    'EasyChamp Inc. provides AnyModel.dev as a comparison tool. You decide whether an answer is suitable for your work.',
    `
    <h2>Your inputs and accounts</h2><p>Use only content and accounts you are authorized to use. Follow applicable laws, model licenses and provider terms. Do not share credentials, circumvent provider limits or submit private third-party data without permission.</p>
    <h2>What you pay</h2><p>There is no AnyModel.dev subscription, platform fee or credit balance. Your network or device costs are yours. To use hosted inference, you must be at least 18 and eligible under <a href="https://openrouter.ai/terms">OpenRouter’s terms</a>. Its own billing applies. The <a href="/calculator/">calculator</a> is an estimate, not a quote or spending cap.</p>
    <h2>Reliability</h2><p>Model replies may be wrong or unsafe. Check results before acting on them. Never run untrusted code without reviewing it. Timings and published trials describe a particular run. Features and model availability may change. Export important work.</p>
    <h2>Ownership</h2><p>Providers own their marks. This service is independent of them. See the <a href="/notices.txt">software and model notices</a>, our <a href="/privacy/">privacy terms</a>, or contact <a href="mailto:admin@easychamp.com">admin@easychamp.com</a>.</p>`,
  ),
]
