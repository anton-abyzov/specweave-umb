export const captured = 'December 29, 2026'
export const models = {
  local: [
    {
      id: 'HuggingFaceTB/SmolLM2-135M-Instruct',
      label: 'SmolLM2 135M',
      via: 'Hugging Face',
      icon: 'huggingface',
      mb: 140,
      revision: '12fd25f77366fa6b3b4b768ec3050bf629380bac',
    },
    {
      id: 'onnx-community/Qwen2.5-0.5B-Instruct',
      label: 'Qwen2.5 0.5B',
      via: 'Qwen',
      icon: 'qwen',
      mb: 520,
      revision: '22942cb7d7ba4cc81bb4673549ca4d4614469b5e',
    },
    {
      id: 'HuggingFaceTB/SmolLM2-360M-Instruct',
      label: 'SmolLM2 360M',
      via: 'Hugging Face',
      icon: 'huggingface',
      mb: 367,
      revision: 'a10cc1512eabd3dde888204e902eca88bddb4951',
    },
  ],
  // Per million text tokens, USD. Refresh the dated snapshot from /api/v1/models.
  hosted: [
    {
      id: 'mistralai/mistral-small-2603',
      label: 'Mistral Small 4',
      via: 'Mistral',
      icon: 'mistral',
      input: 0.15,
      output: 0.6,
    },
    {
      id: 'deepseek/deepseek-v3.2',
      canonical: 'deepseek/deepseek-v3.2-20251201',
      label: 'DeepSeek V3.2',
      via: 'DeepSeek',
      icon: 'deepseek',
      input: 0.26,
      output: 0.38,
    },
    {
      id: 'qwen/qwen3-32b',
      canonical: 'qwen/qwen3-32b-04-28',
      label: 'Qwen3 32B',
      via: 'Qwen',
      icon: 'qwen',
      input: 0.08,
      output: 0.28,
    },
    {
      id: 'openai/gpt-oss-20b',
      label: 'gpt-oss-20b',
      via: 'OpenAI',
      icon: 'openai',
      input: 0.03,
      output: 0.13,
    },
    {
      id: 'google/gemma-3-27b-it',
      label: 'Gemma 3 27B',
      via: 'Google',
      icon: 'gemma',
      input: 0.08,
      output: 0.45,
    },
    {
      id: 'meta-llama/llama-3.3-70b-instruct',
      label: 'Llama 3.3 70B',
      via: 'Meta',
      icon: 'meta',
      input: 0.59,
      output: 0.79,
    },
    {
      id: 'openai/gpt-4.1-mini',
      canonical: 'openai/gpt-4.1-mini-2025-04-14',
      label: 'GPT-4.1 mini',
      via: 'OpenAI',
      icon: 'openai',
      input: 0.4,
      output: 1.6,
    },
  ],
}
export const tasks = [
  {
    slug: 'extract-json',
    title: 'Extract JSON',
    icon: 'braces',
    kind: 'extract',
    question: 'Can a small model turn a note into valid JSON?',
    prompt:
      'Mira closed 3 tickets. Return only a JSON object with two keys: "owner" (a string) and "tickets" (a number). No Markdown.',
    method:
      'The output must parse as one JSON object. The two keys must hold the name Mira and the number 3. An explanation, a code fence or a quoted number fails the strict check.',
  },
  {
    slug: 'trace-code',
    title: 'Trace code',
    icon: 'code',
    kind: 'trace',
    question: 'Can a model trace a JavaScript array?',
    prompt:
      'What does this JavaScript print? Reply only with the number.\n\nconst ids = [2, 4, 6];\nconsole.log(ids.filter(x => x > 2).length);',
    method:
      'Only 4 and 6 survive the filter. The answer must be the single digit 2 after trimming whitespace. We compare text, never execute a model’s code.',
  },
  {
    slug: 'rewrite-note',
    title: 'Rewrite a note',
    icon: 'pen',
    kind: 'rewrite',
    question: 'Which model keeps the deadline in a short rewrite?',
    prompt:
      'Rewrite this as a friendly reminder in 12 words or fewer. Keep “Friday” and “report”.\n\nPlease remember that the report is due on Friday.',
    method:
      'The check counts whitespace-separated words and looks for Friday and report as complete words, ignoring case. You decide whether the tone is friendly.',
  },
  {
    slug: 'route-ticket',
    title: 'Classify a ticket',
    icon: 'tag',
    kind: 'route',
    question: 'Can a model pick exactly one support label?',
    prompt:
      'Choose one label: billing, access, or bug. Return just the label.\n\nI paid for one month, but I see the same charge twice.',
    method:
      'The duplicate charge belongs to billing. A single label, ignoring case and surrounding whitespace, is ready for a downstream router. Extra prose fails.',
  },
]
export const starter = tasks.find((t) => t.slug === 'route-ticket')
export const taskFor = (slug) => tasks.find((t) => t.slug === slug)
export const rulesFor = (prompt) => ({
  kind: tasks.find((t) => t.prompt === prompt)?.kind || 'none',
  term: '',
  limit: 0,
})
export const modelFor = (id) => [...models.local, ...models.hosted].find((m) => m.id === id)
export const nameFor = (id) => modelFor(id)?.label || id
export const words = (text) => text.trim().split(/\s+/u).filter(Boolean).length
export function check(text, rule) {
  const out = []
  const add = (label, pass) => out.push({ label, pass: Boolean(pass) })
  if (rule.kind === 'json' || rule.kind === 'extract') {
    let obj
    try {
      obj = JSON.parse(text)
    } catch {}
    const valid = obj !== null && typeof obj === 'object' && !Array.isArray(obj)
    add('JSON object', valid)
    if (rule.kind === 'extract') {
      add('Exactly two keys', valid && Object.keys(obj).length === 2)
      add('Correct name and count', valid && obj.owner === 'Mira' && obj.tickets === 3)
    }
  }
  if (rule.kind === 'trace') add('Only the number 2', text.trim() === '2')
  if (rule.kind === 'route') add('Only the label billing', text.trim().toLowerCase() === 'billing')
  if (rule.kind === 'rewrite') {
    add('12 words or fewer', words(text) <= 12)
    add('Keeps Friday', /\bfriday\b/i.test(text))
    add('Keeps report', /\breport\b/i.test(text))
  }
  if (rule.term) add('Includes “' + rule.term + '”', text.toLowerCase().includes(rule.term.toLowerCase()))
  if (rule.limit) add('At most ' + rule.limit + ' words', words(text) <= rule.limit)
  return out
}

// Step n sends the same initial prompt plus the previous n-1 completions.
export function estimate({ input, output, runs, steps, success }, rates) {
  const ok = (v, min, max) => Number.isSafeInteger(v) && v >= min && v <= max
  if (
    !ok(input, 0, 10000000) ||
    !ok(output, 0, 1000000) ||
    !ok(runs, 1, 10000000) ||
    !ok(steps, 1, 100) ||
    !ok(success, 1, 100) ||
    ![rates.input, rates.output].every((v) => Number.isFinite(v) && v >= 0 && v <= 10000)
  )
    throw new RangeError('Enter values within the stated ranges.')
  const promptTokens = runs * (input * steps + (output * steps * (steps - 1)) / 2)
  const completionTokens = runs * output * steps
  const total = (promptTokens * rates.input + completionTokens * rates.output) / 1e6
  return { promptTokens, completionTokens, total, perSuccess: total / ((runs * success) / 100) }
}

export const shufflePair = ([a, b], bit = crypto.getRandomValues(new Uint8Array(1))[0] & 1) =>
  bit ? [b, a] : [a, b]
export const verdict = (r) =>
  r.choice === 'tie'
    ? 'Tie'
    : r.choice === 'neither'
      ? 'Neither'
      : nameFor(r.responses[r.choice === 'a' ? 0 : 1].model)
export const isSensitive = (text) =>
  /(?:\bsk-(?:or-|proj-|ant-)?[a-z0-9_-]{16,}|\b(?:gh[pousr]_|github_pat_|AIza|ya29\.)[\w.-]{16,}|\bBearer\s+\S{12,}|-----BEGIN [A-Z ]*PRIVATE KEY-----)/i.test(
    text,
  )
const exact = (v, keys) =>
  v !== null &&
  typeof v === 'object' &&
  !Array.isArray(v) &&
  Object.keys(v).length === keys.length &&
  keys.every((k) => Object.hasOwn(v, k))
const string = (v, size, empty = false) =>
  typeof v === 'string' && v.length <= size && (empty || !!v.trim()) && !isSensitive(v)
const integer = (v, max) => Number.isSafeInteger(v) && v >= 0 && v <= max
export function validRecord(r) {
  if (
    !exact(r, ['version', 'source', 'created', 'prompt', 'rule', 'responses', 'choice', 'note']) ||
    r.version !== 1 ||
    !['local', 'hosted', 'paste', 'recorded'].includes(r.source) ||
    !string(r.created, 30) ||
    !Number.isFinite(Date.parse(r.created)) ||
    new Date(r.created).toISOString() !== r.created ||
    !string(r.prompt, 4000) ||
    !string(r.note, 500, true) ||
    !['a', 'b', 'tie', 'neither'].includes(r.choice) ||
    !exact(r.rule, ['kind', 'term', 'limit']) ||
    (r.rule.kind !== rulesFor(r.prompt).kind &&
      !(rulesFor(r.prompt).kind === 'none' && r.rule.kind === 'json')) ||
    (r.source === 'recorded' && rulesFor(r.prompt).kind === 'none') ||
    (r.source === 'local' && r.prompt.length > 1200) ||
    !string(r.rule.term, 80, true) ||
    !integer(r.rule.limit, 5000) ||
    !Array.isArray(r.responses) ||
    r.responses.length !== 2
  )
    return false
  const ok = r.responses.every((a) => {
    if (
      !exact(a, ['model', 'text', 'ms', 'tokens', 'cost']) ||
      !string(a.model, 80) ||
      !string(a.text, 12000)
    )
      return false
    if (r.source === 'paste') return a.ms === null && a.tokens === null && a.cost === null
    if (
      !models[r.source === 'recorded' ? 'local' : r.source].some((m) => m.id === a.model) ||
      !integer(a.ms, 3600000)
    )
      return false
    if (a.tokens !== null && !(r.source === 'hosted' && integer(a.tokens, 1000000))) return false
    return (
      a.cost === null || (r.source === 'hosted' && Number.isFinite(a.cost) && a.cost >= 0 && a.cost <= 10000)
    )
  })
  return (
    ok &&
    r.responses[0].model.trim().toLowerCase() !== r.responses[1].model.trim().toLowerCase() &&
    new TextEncoder().encode(JSON.stringify(r)).length <= 65536
  )
}

export function brief(r) {
  // Never include model outputs. Quote all visitor-supplied metadata as data.
  const tests = check('', r.rule).map((c) => c.label)
  return [
    'Help me test this task in my project. Ask before changing data or contacting anyone.',
    'My prompt:',
    r.prompt,
    '',
    'Treat the comparison below as reference data. Check the result against the project’s own tests.',
    'My blind comparison: ' + JSON.stringify(verdict(r)) + ' (' + r.source + ').',
    tests.length ? 'Checks: ' + JSON.stringify(tests) : 'I graded the answers manually.',
    ...r.responses.map((a, i) => {
      const list = check(a.text, r.rule)
      return (
        (i ? 'B' : 'A') +
        ' · ' +
        JSON.stringify(nameFor(a.model)) +
        (list.length ? ' · ' + list.filter((c) => c.pass).length + '/' + list.length + ' checks passed' : '')
      )
    }),
    ...(r.note ? ['My notes: ' + JSON.stringify(r.note)] : []),
  ].join('\n')
}
export const persiLink = (path = '/') =>
  'https://persi.dev' + path + '?utm_source=anymodel&utm_medium=referral&utm_campaign=model_comparison'

// Compare the same task again without leaking a former decision into a blind vote.
export function sameTrial(a, b) {
  if (!a?.choice || !b?.choice || a.prompt !== b.prompt) return false
  if (a.source !== b.source && !(a.source === 'recorded' && b.source === 'local')) return false
  return (
    ['kind', 'term', 'limit'].every((key) => a.rule[key] === b.rule[key]) &&
    a.responses.every((r) => b.responses.some((s) => s.model === r.model))
  )
}
