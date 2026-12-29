import {
  models,
  modelFor,
  nameFor,
  tasks,
  taskFor,
  rulesFor,
  shufflePair,
  isSensitive,
  captured,
} from '../src/core.mjs'
import { esc, icon } from '../site/ui.mjs'
import { by, confirmStep, notify, saveLabel, busy } from './account.mjs'
import { display, showResult } from './result.mjs'
import { requestModel, isOpenRouterKey } from './hosted.mjs'

function localAnswer(id, prompt, signal, onStep) {
  return new Promise((resolve, reject) => {
    const worker = new Worker('/engine/inference.js', { type: 'module' })
    const timeout = setTimeout(
      () => exit('The download timed out. Try a smaller model or use pasted answers.'),
      18 * 60 * 1000,
    )
    const abort = () => exit('Run canceled.')
    function exit(message, row) {
      worker.terminate()
      clearTimeout(timeout)
      signal.removeEventListener('abort', abort)
      if (message) reject(new Error(message))
      else resolve(row)
    }
    signal.addEventListener('abort', abort, { once: true })
    worker.onerror = () => exit('This browser could not start the model. Try a recent desktop browser.')
    worker.onmessage = ({ data }) => {
      if (data.stage === 'complete') exit(null, data.rows[0])
      else if (data.stage === 'failed')
        exit('Model unavailable. Check the network, free memory and WebAssembly support.')
      else onStep(data.stage === 'generate' ? 'Generating an answer…' : `Loading weights · ${data.mb} MB`)
    }
    worker.postMessage({ id, prompts: [prompt] })
  })
}

export function initComparison() {
  const prompt = by('prompt')
  const slots = ['a', 'b']
  let mode = 'local'
  let job, previous
  let selected = {
    local: models.local.slice(0, 2).map((m) => m.id),
    hosted: models.hosted.slice(0, 2).map((m) => m.id),
  }
  const current = () => tasks.find((t) => t.prompt === prompt.value.trim())
  function error(message = '') {
    by('invalid').hidden = !message
    by('invalid').textContent = message
    if (message) by('invalid').scrollIntoView({ block: 'nearest' })
  }
  function toggle(show) {
    by('checks').hidden = !show
    by('toggle').setAttribute('aria-expanded', String(show))
    by('toggle').querySelector('span').textContent = show
      ? 'Hide checks'
      : by('term').value || by('limit').value || by('json').checked
        ? 'Edit checks'
        : 'Add checks'
  }
  function update(onlyPrompt = false) {
    const t = current()
    prompt.maxLength = mode === 'local' ? 1200 : 4000
    by('counter').textContent = prompt.value.length + ' / ' + prompt.maxLength.toLocaleString('en-US')
    by('example').hidden = mode !== 'local' || !t
    for (const btn of document.querySelectorAll('[data-task]'))
      btn.setAttribute('aria-pressed', String(btn.dataset.task === t?.slug))
    by('automatic').hidden = !t
    by('automatic').textContent = t ? 'Built-in check. ' + t.method : ''
    by('json').disabled = Boolean(t)
    if (t) by('json').checked = t.kind === 'extract'
    toggle(!by('checks').hidden)
    if (onlyPrompt) return
    if (mode === 'paste') {
      by('size').textContent = 'No model requests'
      by('run').innerHTML = 'Compare answers ' + icon('next', 19)
    } else {
      const items = selected[mode].map(modelFor)
      by('size').textContent =
        mode === 'local' ? 'First run ≈ ' + (items[0].mb + items[1].mb + 15) + ' MB' : 'Two billed requests'
      by('run').innerHTML = 'Compare models ' + icon('next', 19)
      for (const [i, slot] of slots.entries()) {
        const m = items[i]
        by('via-' + slot).textContent = m.via
        by('label-' + slot).textContent = m.label
        by('mark-' + slot).src = '/logos/' + m.icon + '.svg'
        const control = by('model-' + slot)
        control.replaceChildren(
          ...models[mode].map(
            (x) => new Option(x.label + (mode === 'local' ? ' · ' + x.mb + ' MB' : ''), x.id, false, x === m),
          ),
        )
        control.onchange = () => {
          const other = i ? 0 : 1
          if (control.value === selected[mode][other]) selected[mode][other] = selected[mode][i]
          selected[mode][i] = control.value
          update()
        }
      }
      if (mode === 'hosted')
        by('rates').textContent =
          items.map((m) => m.label + ' $' + m.input + ' in / $' + m.output + ' out').join(' · ') +
          ' per 1M tokens. ' +
          captured +
          '.'
    }
  }
  function choose(next) {
    if (next !== mode) by('key').value = ''
    mode = next
    by('access').hidden = mode !== 'hosted'
    by('paste').hidden = mode !== 'paste'
    by('pair').hidden = mode === 'paste'
    by('privacy-note').innerHTML =
      mode === 'hosted'
        ? icon('cloud', 17) + 'Billed by OpenRouter'
        : icon('shield', 17) + 'Prompt stays on this device'
    for (const btn of document.querySelectorAll('[data-mode]'))
      btn.setAttribute('aria-pressed', String(mode === btn.dataset.mode))
    error()
    update()
  }
  function useTask(t) {
    prompt.value = t.prompt
    by('term').value = by('limit').value = ''
    by('json').checked = false
    toggle(false)
    error()
    update()
  }
  function edit(record) {
    stop()
    if (record) {
      if (record.choice) previous = record
      const next = record.source === 'recorded' ? 'local' : record.source
      if (next !== 'paste') selected[next] = record.responses.map((a) => a.model)
      else
        record.responses.forEach((a, i) => {
          by('name-' + slots[i]).value = a.model
          by('paste-' + slots[i]).value = a.text
        })
      prompt.value = record.prompt
      by('term').value = record.rule.term
      by('limit').value = record.rule.limit || ''
      by('json').checked = ['json', 'extract'].includes(record.rule.kind)
      toggle(false)
      choose(next)
    }
    by('result').hidden = true
    by('result').replaceChildren()
    by('compose').hidden = by('more').hidden = false
    window.scrollTo({ top: 0, behavior: 'instant' })
    prompt.focus({ preventScroll: true })
  }
  function stop() {
    job?.abort()
    job = null
    busy(false)
  }
  function config(source) {
    error()
    const input = prompt.value.trim()
    if (!input || input.length > prompt.maxLength) {
      error('Enter a prompt of up to ' + prompt.maxLength + ' characters.')
      return
    }
    if (isSensitive(input + ' ' + by('term').value)) {
      error('Remove credentials from your prompt and checks.')
      return
    }
    if (!by('limit').checkValidity()) {
      toggle(true)
      error('Use a whole word limit between 1 and 5,000.')
      return
    }
    const base = rulesFor(input)
    const rule = {
      kind: by('json').checked && base.kind !== 'extract' ? 'json' : base.kind,
      term: by('term').value.trim(),
      limit: Number(by('limit').value) || 0,
    }
    return {
      version: 1,
      source,
      prompt: input,
      rule,
      created: new Date().toISOString(),
      note: '',
      choice: null,
    }
  }
  function show(record, responses) {
    job = null
    display({ ...record, responses: shufflePair(responses) }, edit, false, previous)
  }
  function partial(record, settled, ids) {
    job = null
    showResult(`<div class="result-nav"><button id="edit" class="quiet action">${icon('pen')} Edit prompt</button></div>
      <h1>We need two complete replies to compare.</h1><p class="sub">${record.source === 'hosted' ? 'A provider may still charge for completed requests. Check usage before you retry.' : 'Keep a successful answer or try another model.'}</p>
      <div class="answers">${settled
        .map(
          (r, i) => `<article class="answer"><h2>${esc(nameFor(ids[i]))}</h2>
      ${r.status === 'fulfilled' ? `${r.value.truncated ? '<p class="miss">Partial reply. The model reached its token limit.</p>' : ''}<pre tabindex="0">${esc(r.value.text)}</pre><button class="outline" data-copy="${i}">Copy reply</button>` : `<p role="alert">${esc(r.reason.message)}</p>`}</article>`,
        )
        .join('')}</div>`)
    by('edit').onclick = () => edit()
    document.querySelectorAll('[data-copy]').forEach(
      (b) =>
        (b.onclick = async () => {
          try {
            await navigator.clipboard.writeText(settled[b.dataset.copy].value.text)
            notify('Reply copied.')
          } catch {
            notify('Select the reply to copy it.')
          }
        }),
    )
  }
  async function run(record, ids, key) {
    const local = record.source === 'local'
    const controller = (job = new AbortController())
    busy(true)
    const signal = controller.signal
    showResult(`<section class="waiting paper"><div class="spinner" aria-hidden="true"></div>
      <h1>Comparing two models</h1><p id="progress" aria-live="polite">${local ? 'Preparing the first model…' : 'Waiting for OpenRouter…'}</p>
      <p class="fine">${local ? 'Keep this tab open. The first download may take several minutes.' : 'Cancellation may not prevent provider charges.'}</p>
      <button class="outline" id="cancel">Cancel run</button></section>`)
    by('cancel').onclick = () => {
      edit()
      notify(local ? 'Run canceled.' : 'Stopped waiting. Check provider usage before retrying.')
    }
    let settled = []
    if (local) {
      for (const [i, id] of ids.entries()) {
        if (signal.aborted) return
        const progress = (text) => {
          if (!signal.aborted) by('progress').textContent = `Model ${i + 1} of 2 · ${text}`
        }
        progress('Loading…')
        settled.push((await Promise.allSettled([localAnswer(id, record.prompt, signal, progress)]))[0])
      }
    } else {
      const limit = AbortSignal.any([signal, AbortSignal.timeout(90000)])
      settled = await Promise.allSettled(ids.map((id) => requestModel(id, record.prompt, key, limit)))
    }
    if (signal.aborted || job !== controller) return
    busy(false)
    if (settled.every((r) => r.status === 'fulfilled' && !r.value.truncated))
      show(
        record,
        settled.map((r) => r.value),
      )
    else partial(record, settled, ids)
  }
  async function replay() {
    if (job) return
    const record = config('recorded')
    if (!record || !current()) return
    const ids = [...selected.local]
    const ctrl = (job = new AbortController())
    try {
      const response = await fetch('/trials.json', { signal: ctrl.signal })
      const data = await response.json()
      if (
        job !== ctrl ||
        record.prompt !== prompt.value.trim() ||
        mode !== 'local' ||
        ids.some((id, i) => id !== selected.local[i])
      )
        return
      const rows = data.cases.find((c) => c.prompt === record.prompt).results
      const pair = ids.map((id) => rows.find((r) => r.model === id))
      if (!pair.every(Boolean)) throw Error()
      show(record, pair)
    } catch {
      if (!ctrl.signal.aborted) error('Recorded answers are unavailable. Try reloading the page.')
    } finally {
      if (job === ctrl) job = null
    }
  }
  by('run').onclick = () => {
    if (job) return
    const record = config(mode)
    if (!record) return
    if (mode === 'paste') {
      const rows = slots.map((k) => ({
        model: by('name-' + k).value.trim(),
        text: by('paste-' + k).value.trim(),
        cost: null,
        tokens: null,
        ms: null,
      }))
      if (
        rows.some((a) => !a.model || !a.text) ||
        rows[0].model.toLowerCase() === rows[1].model.toLowerCase()
      )
        return error('Add two different model names and both answers.')
      if (rows.some((a) => isSensitive(a.text) || isSensitive(a.model)))
        return error('Remove credentials from the pasted text.')
      show(record, rows)
    } else {
      const ids = [...selected[mode]]
      if (mode === 'local') {
        confirmStep(
          'Run on this device?',
          `<p>${ids.map(nameFor).join(' and ')} will run one at a time in this browser. No API key or model fee.</p>
          <p>${by('size').textContent} from Hugging Face and this site, unless cached. Your browser may need to download the files again. A first run can take several minutes. Use Wi-Fi and keep this tab open. Each answer is limited to 128 new tokens.</p>`,
          'Run on device',
          (close) => {
            close()
            void run(record, ids)
          },
        )
      } else {
        const key = by('key').value.trim()
        if (!isOpenRouterKey(key) || record.prompt.includes(key) || record.rule.term.includes(key))
          return error(
            'Enter a valid OpenRouter API key in the key field. Never enter a subscription password.',
          )
        confirmStep(
          'Send two billed requests?',
          `<p>Send this prompt directly to OpenRouter for ${ids.map(nameFor).join(' and ')}. Each model may generate up to 512 tokens. Your key pays for both, including any billable reasoning.</p>
          <p>${esc(by('rates').textContent)} The rates cap the price per token. Your total bill can vary. Use a restricted key. OpenRouter requires users to be 18 or older.</p>`,
          'Send both requests',
          (close) => {
            close()
            by('key').value = ''
            void run(record, ids, key)
          },
        )
      }
    }
  }
  by('toggle').onclick = () => toggle(by('checks').hidden)
  by('example').onclick = replay
  for (const btn of document.querySelectorAll('[data-mode]')) btn.onclick = () => choose(btn.dataset.mode)
  for (const btn of document.querySelectorAll('[data-task]'))
    btn.onclick = () => useTask(taskFor(btn.dataset.task))
  prompt.oninput = () => {
    if (by('json').disabled) by('json').checked = false
    error()
    update(true)
  }
  window.addEventListener('pagehide', () => {
    if (job) edit()
    by('key').value = ''
    by('dialog').close()
  })
  document.addEventListener('open-record', (e) => {
    stop()
    previous = null
    display(e.detail.record, edit, e.detail.cloud || saveLabel() === 'Save on device')
  })
  const params = new URL(location.href).searchParams
  const task = taskFor(params.get('replay') || params.get('task'))
  choose('local')
  if (task) useTask(task)
  by('run').disabled = false
  if (task && params.has('replay')) void replay()
}
