import { tasks, starter, models, persiLink } from '../src/core.mjs'
import { esc, icon, ribbon, layout } from './ui.mjs'
function selector(slot) {
  const a = slot === 'a'
  const obj = models.local[a ? 0 : 1]
  return `<label class="model" for="model-${slot}">
    <img id="mark-${slot}" width="39" height="39" src="/logos/${obj.icon}.svg" alt="">
    <span><span class="subtle" id="via-${slot}">${obj.via}</span>
    <strong id="label-${slot}">${obj.label}</strong></span>${icon('down', 20)}
    <select id="model-${slot}" aria-label="${a ? 'First' : 'Second'} model"></select></label>`
}
const pasted = (slot) => `<div><label for="name-${slot}">Model name ${slot.toUpperCase()}</label>
  <input id="name-${slot}" maxlength="80" value="Model ${slot === 'a' ? 1 : 2}" autocomplete="off">
  <label for="paste-${slot}">Answer ${slot.toUpperCase()}</label>
  <textarea id="paste-${slot}" rows="5" maxlength="12000" placeholder="Paste the reply here" autocomplete="off"></textarea></div>`

export function workspace() {
  return layout({
    path: '/',
    page: 'compare',
    title: 'Compare AI models side by side with a blind test',
    kind: 'WebApplication',
    description:
      'Try a private blind comparison with your own prompt. Run local models in the browser, use your own OpenRouter key or paste two answers. No signup required.',
    body: `<div id="compose">
    <section class="intro"><div><h1>Which model wins?</h1>
    <p>Give two AI models the same prompt. Pick the better answer before you see the names.</p></div>${ribbon()}</section>
    <section class="workbench" aria-label="Compare two models">
    <div class="mode-row">
    <div class="switch" role="group" aria-label="Where to get answers">
    ${[
      ['local', 'computer', 'On device'],
      ['hosted', 'cloud', 'OpenRouter'],
      ['paste', 'paste', 'Paste answers'],
    ]
      .map(
        ([id, i, label]) =>
          `<button data-mode="${id}" aria-pressed="${id === 'local'}">${icon(i, 17)}${label}</button>`,
      )
      .join('')}
    </div><span class="status" id="privacy-note">${icon('shield', 17)}Prompt stays on this device</span></div>
    <div id="pair" class="pair">${selector('a')}<span class="versus" aria-hidden="true">vs</span>${selector('b')}</div>
    <div id="access" class="access" hidden>
    <label for="key">Your OpenRouter key</label>
    <input type="password" id="key" placeholder="Use a spending-limited API key" maxlength="240" autocomplete="off" spellcheck="false">
    <p>Sent straight to OpenRouter for this run. API charges apply to your account. A chat subscription does not cover them. <a href="/privacy/#providers">Provider privacy</a></p>
    <div id="rates"></div></div>
    <div class="prompt-row"><label for="prompt">Your prompt</label><button class="quiet action" id="toggle" aria-expanded="false" aria-controls="checks">${icon('list', 18)}<span>Add checks</span></button></div>
    <div class="editor"><textarea id="prompt" rows="3" maxlength="1200" spellcheck="false" autocomplete="off" placeholder="Type the task you want both models to try…" aria-describedby="counter">${esc(starter.prompt)}</textarea><div id="counter"></div></div>
    <div class="choices" role="group" aria-label="Example prompts">
      ${[starter, ...tasks.filter((t) => t !== starter)].map((t) => `<button data-task="${t.slug}" aria-pressed="${t === starter}">${icon(t.icon, 15)}${t.title}</button>`).join('')}
    </div>
    <div id="checks" hidden><p class="fine" id="automatic" hidden></p><label><input id="json" type="checkbox"> Require a JSON object</label>
    <label>Must include<input id="term" autocomplete="off" maxlength="80" placeholder="Word or phrase"></label><label>Word limit<input id="limit" autocomplete="off" type="number" min="1" max="5000" placeholder="Optional"></label></div>
    <div id="paste" class="paste" hidden>${pasted('a')}${pasted('b')}</div>
    <div id="invalid" role="alert" hidden></div>
    <div class="run-row"><button id="example" class="quiet action" aria-labelledby="try-label" aria-describedby="try-info">${icon('play', 17)}<span><span id="try-label">Try recorded answers</span><small id="try-info">No model download</small></span></button>
    <div class="run-controls"><span id="size"></span><button class="primary" id="run" disabled>Compare models ${icon('next', 19)}</button></div></div>
    </section>
    <aside class="persi-line"><span class="mini">${icon('code', 21)}</span><div><strong>Working on a codebase?</strong> Bring your comparison into <a href="${esc(persiLink('/docs/open-models/'))}">Persi ${icon('up', 14)}</a> and test the result in your project.</div></aside>
    </div>
    <section id="result" aria-label="Your comparison" hidden></section>
    <section class="more" id="more"><div class="line"><h2>Benchmarks you can rerun</h2><a href="/benchmarks/">All results ${icon('next', 16)}</a></div>
    <div class="examples">${tasks
      .slice(0, 3)
      .map(
        (t) =>
          `<a href="/benchmarks/${t.slug}/">${icon(t.icon, 23)}<span>${esc(t.question)}</span>${icon('next')}</a>`,
      )
      .join('')}</div></section>`,
  })
}
