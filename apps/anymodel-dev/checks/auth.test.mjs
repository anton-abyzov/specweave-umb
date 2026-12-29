import { test } from 'node:test'
import assert from 'node:assert/strict'
import { harness, record } from './harness.mjs'

test('missing configuration leaves the public client usable and auth closed', async (t) => {
  const h = await harness({ configured: false })
  t.after(() => h.mf.dispose())
  const data = await (await h.send('/api/session')).json()
  assert.deepEqual(data, { configured: false, user: null })
  assert.equal((await h.send('/auth/google', { method: 'POST', headers: { origin: h.origin } })).status, 503)
  assert.equal((await h.send('/api/records')).status, 401)
  assert.equal((await h.send('/auth/google/callback?code=bad')).status, 503)
})
test('only one browser can complete a fresh, signed OpenID flow', async (t) => {
  const h = await harness()
  t.after(() => h.mf.dispose())
  const { res, user, token, callback, pending } = await h.login()
  assert.equal(res.status, 303)
  assert.equal(res.headers.get('location'), '/')
  assert.match(res.headers.get('cache-control'), /no-store/)
  assert.equal(res.headers.get('referrer-policy'), 'no-referrer')
  assert.ok(token && user.email === 'first@example.test')
  const auth = res.headers.getSetCookie().find((x) => x.startsWith('__Host-am-session='))
  for (const attr of ['Secure', 'HttpOnly', 'SameSite=Lax', 'Path=/']) assert.ok(auth.includes(attr))
  assert.ok(!auth.includes(user.email))
  const replay = await h.send(callback, { headers: { cookie: pending } })
  assert.equal(replay.headers.get('location'), '/?login=failed')
  assert.ok(!replay.headers.getSetCookie().some((c) => c.startsWith('__Host-am-session=')))
  const { params, cookie } = await h.start()
  const other = await h.start()
  for (const query of [
    h.issue(params) + '&state=extra',
    h.issue(other.params),
    '/auth/google/callback?error=access_denied',
  ]) {
    const r = await h.send(query, { headers: { cookie } })
    assert.equal(r.headers.get('location'), '/?login=failed')
  }
  const calls = h.calls()
  await h.send(h.issue(params))
  assert.equal(h.calls(), calls)
  assert.equal(
    (await h.send('/auth/google', { method: 'POST', headers: { origin: 'https://other.test' } })).status,
    403,
  )
  assert.equal((await h.send('https://malicious.test/api/session')).status, 403)
})
test('signature, nonce, issuer, client, email and lifetime must all be valid', async (t) => {
  const h = await harness()
  t.after(() => h.mf.dispose())
  for (const fields of [
    { badSignature: true },
    { nonce: 'wrong' },
    { aud: 'wrong' },
    { iss: 'https://wrong.test' },
    { email_verified: false },
    { email_verified: 'true' },
    { azp: 'wrong' },
    { exp: 5 },
    { sub: '' },
    { iat: Math.floor(Date.now() / 1000) + 900 },
  ]) {
    const { res, cookie } = await h.login(fields)
    assert.equal(res.headers.get('location'), '/?login=failed', JSON.stringify(fields))
    assert.equal(cookie, undefined)
  }
})
test('account scope, retained records, deletion and logout are enforced in D1', async (t) => {
  const h = await harness()
  t.after(() => h.mf.dispose())
  const a = await h.login()
  const b = await h.login({ sub: 'another', email: 'first@example.test' })
  const api = (auth, path, method = 'GET', body, headers = {}) =>
    h.send('/api/' + path, {
      method,
      headers: {
        origin: h.origin,
        cookie: auth.cookie,
        'x-am-csrf': auth.token,
        'content-type': 'application/json',
        ...headers,
      },
      body: body && JSON.stringify(body),
    })
  const post = await api(a, 'records', 'POST', record)
  assert.equal(post.status, 201)
  const { id } = await post.json()
  assert.match(id, /^[a-f0-9-]{36}$/)
  assert.equal((await api(b, 'records/' + id)).status, 404)
  assert.equal((await api(b, 'records', 'GET', null, { 'x-am-csrf': a.token })).status, 403)
  assert.equal((await api(b, 'records/' + id, 'DELETE')).status, 404)
  assert.deepEqual((await (await api(b, 'records')).json()).records, [])
  assert.deepEqual((await (await api(a, 'records/' + id)).json()).record, record)
  assert.equal((await api(a, 'records', 'POST', { ...record, apiKey: 'unwanted' })).status, 400)
  assert.equal((await api(a, 'records', 'POST', { ...record, note: 'z'.repeat(67000) })).status, 413)
  assert.equal((await api(a, 'records', 'POST', record, { 'content-type': 'text/plain' })).status, 415)
  for (const headers of [
    { origin: 'null' },
    { origin: 'https://cross.test' },
    { 'x-am-csrf': b.token },
    { 'x-am-csrf': '' },
  ]) {
    assert.equal((await api(a, 'records', 'POST', record, headers)).status, 403)
    assert.equal((await api(a, 'account', 'DELETE', null, headers)).status, 403)
  }
  const other = await h.login({ email: 'renamed@example.test' })
  assert.equal((await (await api(other, 'records')).json()).records.length, 1)
  assert.equal((await api(a, 'logout', 'POST')).status, 204)
  assert.equal((await api(a, 'records')).status, 401)
  assert.equal((await api(other, 'records/' + id, 'DELETE')).status, 204)
  assert.equal((await api(other, 'records/' + id)).status, 404)
  assert.equal((await api(other, 'records', 'POST', record)).status, 201)
  const again = await h.login()
  assert.equal((await api(other, 'account', 'DELETE')).status, 204)
  assert.equal((await api(again, 'records')).status, 401)
  assert.equal((await api(other, 'records')).status, 401)
  assert.equal((await api(b, 'records')).status, 200)
  assert.deepEqual((await (await api(await h.login(), 'records')).json()).records, [])
})

test('expired logins, expired sessions and duplicate cookies fail closed', async (t) => {
  const h = await harness()
  t.after(() => h.mf.dispose())
  const { params, cookie } = await h.start()
  await h.db.prepare('UPDATE logins SET expires=0').run()
  const bad = await h.send(h.issue(params), { headers: { cookie } })
  assert.equal(bad.headers.get('location'), '/?login=failed')
  assert.equal(h.calls(), 0)
  const a = await h.login()
  const seen = (x) => h.send('/api/records', { headers: { cookie: x } })
  assert.equal((await seen(a.cookie + '; ' + a.cookie)).status, 401)
  await h.db.prepare('UPDATE sessions SET expires=0').run()
  assert.equal((await seen(a.cookie)).status, 401)
  await h.start()
  assert.equal((await h.db.prepare('SELECT COUNT(*) n FROM sessions').first()).n, 0)
})
test('login attempts are bounded before writing anything further to D1', async (t) => {
  const h = await harness({ loginLimit: 2 })
  t.after(() => h.mf.dispose())
  await h.start()
  await h.start()
  const denied = await h.send('/auth/google', { method: 'POST', headers: { origin: h.origin } })
  assert.equal(denied.status, 429)
  assert.equal((await h.db.prepare('SELECT COUNT(*) n FROM logins').first()).n, 2)
})
test('50 private saves per account, including concurrent attempts at the last slot', async (t) => {
  const h = await harness()
  t.after(() => h.mf.dispose())
  const a = await h.login()
  const headers = {
    cookie: a.cookie,
    'x-am-csrf': a.token,
    origin: h.origin,
    'content-type': 'application/json',
  }
  const post = () => h.send('/api/records', { method: 'POST', headers, body: JSON.stringify(record) })
  for (let i = 0; i < 49; i++) assert.equal((await post()).status, 201)
  const last = await Promise.all([post(), post()])
  assert.deepEqual(last.map((x) => x.status).sort(), [201, 409])
  const listing = await (await h.send('/api/records', { headers })).json()
  assert.equal(listing.records.length, 50)
  assert.equal(new Set(listing.records.map((x) => x.id)).size, 50)
})
