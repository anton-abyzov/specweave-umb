import { check, sameTrial, nameFor, validRecord, verdict, brief, persiLink, captured } from '../src/core.mjs'
import { esc, icon } from '../site/ui.mjs'
import { by, saveLabel, saveRecord, notify } from './account.mjs'

const sourceNames = {
  paste: 'Pasted answers',
  recorded: 'Recorded answers · ' + captured,
  hosted: 'OpenRouter',
  local: 'On this device',
}

export function showResult(html) {
  by('compose').hidden = by('more').hidden = true
  const result = by('result')
  result.hidden = false
  result.innerHTML = html
  const h = result.querySelector('h1')
  h.tabIndex = -1
  h.focus({ preventScroll: true })
  window.scrollTo({ top: 0, behavior: 'instant' })
}
function answers(r) {
  return r.responses
    .map((a, i) => {
      const picked = r.choice === (i ? 'b' : 'a')
      const tests = check(a.text, r.rule)
      const usage = [
        a.ms === null ? '' : (a.ms / 1000).toFixed(2) + ' s',
        a.tokens === null ? '' : a.tokens + ' output tokens',
        a.cost === null ? '' : '$' + String(a.cost) + ' reported',
      ]
        .filter(Boolean)
        .join(' · ')
      return `<article class="answer ${picked ? 'picked' : ''}">
      <div class="answer-head"><span class="letter">${i ? 'B' : 'A'}</span>
      <h2>${r.choice ? esc(nameFor(a.model)) : 'Answer ' + (i ? 'B' : 'A')}</h2>
      ${picked ? `<span class="badge good">${icon('ok', 14)} Your pick</span>` : ''}</div>
      <pre tabindex="0">${esc(a.text)}</pre>
      ${
        tests.length
          ? `<div class="checks">${tests
              .map(
                (c) => `<span data-pass="${c.pass}" class="${c.pass ? 'good' : 'miss'}">
        ${icon(c.pass ? 'ok' : 'close', 16)}<span class="sr-only">${c.pass ? 'Passed' : 'Failed'}</span>${esc(c.label)}</span>`,
              )
              .join('')}</div>`
          : ''
      }
      ${r.choice && usage ? `<small>${esc(usage)}</small>` : ''}
    </article>`
    })
    .join('')
}
function exportJSON(record) {
  if (!validRecord(record)) {
    notify('Check the size and remove any credentials before exporting.')
    return
  }
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(record, null, 2) + '\n'], { type: 'application/json' }),
  )
  const a = document.createElement('a')
  a.href = url
  a.download = 'anymodel-' + record.created.slice(0, 10) + '.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}
export function display(r, edit, stored = false, previous = null) {
  const reveal = Boolean(r.choice)
  const title = !reveal
    ? 'Which answer would you use?'
    : r.choice === 'tie'
      ? 'You called it a tie.'
      : r.choice === 'neither'
        ? 'Neither answer worked.'
        : 'You chose ' + esc(verdict(r))
  const hint =
    r.source === 'paste'
      ? 'Names are hidden, but you may recognize what you pasted.'
      : 'The order is random. Your choice reveals both model names.'
  const decision = `<div class="vote" id="choice" role="group" aria-label="Pick an answer">
      <button class="primary" data-pick="a">Choose A</button>
      <button class="primary" data-pick="b">Choose B</button>
      <button class="outline" data-pick="tie">Tie</button>
      <button class="outline" data-pick="neither">Neither</button></div>`
  const baseline = sameTrial(previous, r)
    ? `<p class="previous"><strong>Previous pick</strong> · ${esc(verdict(previous))} · ${esc(sourceNames[previous.source])}. Same prompt, models and checks.</p>`
    : ''
  const summary =
    baseline +
    `<div class="outcome">
    <div class="note"><label for="note">What mattered?</label><input id="note" type="text" maxlength="500" autocomplete="off" placeholder="Optional note for your decision" value="${esc(r.note)}"></div>
    <div class="cta"><button class="outline" id="save" ${stored ? 'disabled' : ''}>${icon('book')}${stored ? 'Saved' : saveLabel()}</button>
    <button class="outline" id="export">${icon('download')}Export JSON</button></div></div>
    <aside class="handoff">
    <div><h2>Try it in your project</h2>
    <p>Copy the prompt, checks and your decision into a Persi thread. Review the brief before sending it. Model replies stay out of the brief.</p>
    <div class="cta"><a href="${esc(persiLink('/docs/open-models/'))}">Connect a model ${icon('up', 15)}</a>
    <a href="${esc(persiLink('/download/'))}">Download Persi ${icon('up', 15)}</a></div></div>
    <button class="primary" id="brief">${icon('copy')}Copy Persi brief</button>
    </aside><textarea id="manual-copy" aria-label="Persi brief for manual copying" hidden readonly rows="8"></textarea>`
  showResult(`<div class="line result-nav"><span class="source">${sourceNames[r.source]}</span>
      <button class="quiet action" id="edit">${icon(reveal ? 'repeat' : 'pen')}${reveal ? 'Run again' : 'Edit prompt'}</button></div>
    <h1>${title}</h1><p class="sub">${reveal ? (r.source === 'recorded' ? 'Timings come from the recorded run on our test machine.' : r.source === 'local' ? 'Generation time excludes the model download and setup.' : r.source === 'hosted' ? 'Times include network latency. Check OpenRouter for final charges.' : 'These replies were supplied manually.') : hint}</p>
    <details class="question"><summary>Your prompt</summary><pre>${esc(r.prompt)}</pre></details>
    <div class="answers">${answers(r)}</div>${reveal ? summary : decision}`)
  by('edit').onclick = () => edit(r)
  if (!reveal) {
    document
      .querySelectorAll('[data-pick]')
      .forEach(
        (btn) => (btn.onclick = () => display({ ...r, choice: btn.dataset.pick }, edit, false, previous)),
      )
    return
  }
  by('note').oninput = () => {
    r.note = by('note').value
    by('save').disabled = false
    by('save').innerHTML = icon('book') + saveLabel()
  }
  const save = by('save')
  save.onclick = () => {
    const submitted = { ...r }
    saveRecord(submitted, () => {
      // A save can finish after Escape, a note edit or another comparison.
      if (!save.isConnected || submitted.note !== r.note) return
      save.textContent = 'Saved'
      save.disabled = true
    })
  }
  by('export').onclick = () => exportJSON(r)
  by('brief').onclick = async () => {
    if (!validRecord(r)) {
      notify('Check the size and remove any credentials first.')
      return
    }
    const text = brief(r)
    try {
      await navigator.clipboard.writeText(text)
      notify('Brief copied. Paste it into a Persi thread.')
    } catch {
      by('manual-copy').hidden = false
      by('manual-copy').value = text
      by('manual-copy').select()
      notify('Select and copy the brief below.')
    }
  }
}
