import { randomBytes } from 'node:crypto'
const testKey = ['sk', 'or', 'v1', randomBytes(32).toString('hex')].join('-')
import test from 'node:test'
import assert from 'node:assert/strict'
import {
  check,
  sameTrial,
  estimate,
  validRecord,
  shufflePair,
  brief,
  models,
  taskFor,
  rulesFor,
  verdict,
  isSensitive,
} from '../src/core.mjs'
import { requestModel } from '../client/hosted.mjs'

const response = (model) => ({ model, text: 'Answer', ms: null, tokens: null, cost: null })
const trial = {
  version: 1,
  source: 'paste',
  created: new Date().toISOString(),
  prompt: 'Write a weekly update',
  rule: { kind: 'none', term: '', limit: 8 },
  responses: [response('North'), response('South')],
  choice: 'b',
  note: 'More precise',
}
test('blind selection maps the choice to displayed positions, including ties and a double failure', () => {
  assert.deepEqual(shufflePair([1, 2], 0), [1, 2])
  assert.deepEqual(shufflePair([1, 2], 1), [2, 1])
  assert.equal(verdict(trial), 'South')
  assert.equal(verdict({ ...trial, choice: 'tie' }), 'Tie')
  assert.equal(verdict({ ...trial, choice: 'neither' }), 'Neither')
  const output = brief(trial)
  assert.ok(output.includes(trial.prompt) && output.includes('South') && output.includes('More precise'))
  assert.ok(!output.includes('Answer'))
})
test('checks are deterministic and never execute supplied code', () => {
  const r = { kind: 'json', term: 'blue', limit: 3 }
  assert.deepEqual(
    check('{"blue": true}', r).map((x) => x.pass),
    [true, true, true],
  )
  assert.deepEqual(
    check('blue field does not parse', r).map((x) => x.pass),
    [false, true, false],
  )
  assert.equal(check('null', r)[0].pass, false)
  assert.equal(check('[]', r)[0].pass, false)
  const prompt = taskFor('extract-json').prompt
  const built = rulesFor(prompt)
  assert.ok(check('{"owner":"Mira","tickets":3}', built).every((x) => x.pass))
  assert.ok(check('{"owner":"Mira","tickets":"3"}', built).some((x) => !x.pass))
  assert.equal(rulesFor(prompt + ' extra').kind, 'none')
  assert.equal(taskFor('constructor'), undefined)
  assert.ok(check('alert(1)', { kind: 'trace', term: '', limit: 0 }).some((x) => !x.pass))
})
test('cost includes repeated context and applies success rate once', () => {
  const price = estimate(
    { input: 1000, output: 500, runs: 100, steps: 3, success: 75 },
    { input: 1, output: 3 },
  )
  assert.equal(price.promptTokens, 450000)
  assert.equal(price.completionTokens, 150000)
  assert.equal(price.total, 0.9)
  assert.equal(price.perSuccess, 0.012)
  for (const bad of [NaN, -1, 0, 101, Infinity]) {
    assert.throws(() =>
      estimate({ input: 10, output: 10, runs: 1, steps: 1, success: bad }, { input: 0, output: 1 }),
    )
  }
})
test('only bounded, correctly typed and complete records can be stored', () => {
  assert.ok(validRecord(trial))
  for (const field of [
    { apiKey: 'x' },
    { choice: 'c' },
    { source: 'test' },
    { note: 42 },
    { created: 'tomorrow' },
    { prompt: ' ' },
    { rule: { ...trial.rule, kind: 'trace' } },
    { rule: { ...trial.rule, limit: 1.1 } },
    { rule: { ...trial.rule, custom: true } },
    { responses: [response('One')] },
    { responses: [response('A'), response('A')] },
    { responses: [response('A'), { ...response('B'), text: ' '.repeat(20) }] },
    { responses: [response('A'), { ...response('B'), extra: 'bad' }] },
    { responses: [response('A'), { ...response('B'), cost: 10 }] },
    { note: 'x'.repeat(800) },
    { source: 'local' },
    { prompt: 'sk-or-' + 'v1-' + 'x'.repeat(40) },
  ])
    assert.equal(validRecord({ ...trial, ...field }), false, JSON.stringify(field).slice(0, 80))
  for (const v of [undefined, null, [], true, 'A', {}]) assert.equal(validRecord(v), false)
  assert.ok(isSensitive('Authorization: Bearer ' + 'aaa'.repeat(23)))
})
test('external calls are direct, bounded and free of cookies and identifying metadata', async () => {
  let calls = 0
  const info = models.hosted[0]
  const request = async (url, init) => {
    calls++
    assert.equal(url, 'https://openrouter.ai/api/v1/chat/completions')
    assert.equal(init.credentials, 'omit')
    assert.equal(init.redirect, 'error')
    assert.ok(init.headers.Authorization === 'Bearer ' + testKey)
    assert.ok(!init.body.includes(testKey))
    const body = JSON.parse(init.body)
    assert.equal(body.model, info.id)
    assert.equal(body.max_tokens, 512)
    assert.equal(body.messages[0].content, 'Hello')
    assert.equal(body.provider.max_price.prompt, info.input)
    return Response.json({
      model: info.id,
      choices: [{ finish_reason: 'stop', message: { content: 'Hi' } }],
      usage: { completion_tokens: 2, cost: 0.003 },
    })
  }
  const row = await requestModel(info.id, 'Hello', testKey, new AbortController().signal, request)
  assert.equal(row.cost, 0.003)
  assert.equal(row.text, 'Hi')
  assert.equal(row.tokens, 2)
  await assert.rejects(() => requestModel('nope', 'Hello', testKey, null, request))
  for (const key of ['foreign-key', testKey + 'x', testKey.slice(0, -1)]) {
    await assert.rejects(() => requestModel(info.id, 'Hello', key, null, request))
  }
  assert.equal(calls, 1)
})
test('external failure messages do not echo keys or response bodies and never auto-retry', async () => {
  const id = models.hosted[0].id
  for (const status of [400, 401, 402, 403, 404, 408, 429, 500, 502, 503, 200]) {
    let calls = 0
    await assert.rejects(
      () =>
        requestModel(id, 'Hello', testKey, new AbortController().signal, async () => {
          calls++
          return Response.json({ error: { message: 'not-for-output' } }, { status })
        }),
      (err) => !err.message.includes('not-for-output'),
    )
    assert.equal(calls, 1)
  }
})

test('a provider may report the official dated slug, never an unrelated or incomplete result', async () => {
  const m = models.hosted.find((x) => x.canonical)
  const send = (model, finish_reason) =>
    requestModel(m.id, 'A public question', testKey, new AbortController().signal, async () =>
      Response.json({ model, choices: [{ finish_reason, message: { content: 'A public reply' } }] }),
    )
  assert.equal((await send(m.canonical, 'stop')).model, m.id)
  const cut = await send(m.id, 'length')
  assert.equal(cut.text, 'A public reply')
  assert.equal(cut.truncated, true)
  for (const [id, reason] of [
    ['elsewhere/example', 'stop'],
    [undefined, 'stop'],
    ['elsewhere/example', 'length'],
    [m.id, 'error'],
    [m.id, 'content_filter'],
  ]) {
    await assert.rejects(() => send(id, reason), /Check/)
  }
})

test('a previous pick appears only for the same task, rule set and pair after both votes', () => {
  assert.ok(sameTrial(trial, { ...trial, responses: [...trial.responses].reverse() }))
  for (const change of [
    { prompt: 'other' },
    { rule: { ...trial.rule, limit: 1 } },
    { source: 'hosted' },
    { choice: null },
    { responses: [response('Other'), response('West')] },
  ])
    assert.ok(!sameTrial(trial, { ...trial, ...change }))
  assert.ok(!sameTrial(null, trial))
})
