import { createServer } from 'node:net'
import { Miniflare, convertV4MiniflareOptions, Response as WorkerResponse } from 'miniflare'
import { build } from 'esbuild'
import { readFile } from 'node:fs/promises'
import { generateKeyPair, exportJWK, SignJWT, calculateJwkThumbprint } from 'jose'
import { randomBytes, createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import { resolve } from 'node:path'

// Only this test harness impersonates the upstream network. The deployable
// worker has no switch for a different issuer, test account or skip-login.
export async function harness({
  configured = true,
  port,
  serve = false,
  loginLimit = 12,
  publicOrigin = false,
} = {}) {
  const origin = publicOrigin
    ? 'https://anymodel.dev'
    : port
      ? 'http://127.0.0.1:' + port
      : 'https://lab.test'
  const clientId = 'test-client.apps.googleusercontent.com'
  const secret = randomBytes(32).toString('hex')
  const { privateKey, publicKey } = await generateKeyPair('RS256')
  const pub = await exportJWK(publicKey)
  const kid = await calculateJwkThumbprint(pub)
  const identities = new Map()
  let calls = 0
  const issue = (params, extra = {}) => {
    const code = randomBytes(20).toString('hex')
    identities.set(code, { challenge: params.get('code_challenge'), nonce: params.get('nonce'), extra })
    return origin + '/auth/google/callback?' + new URLSearchParams({ code, state: params.get('state') })
  }
  const outboundService = async (req) => {
    if (req.url === 'https://www.googleapis.com/oauth2/v3/certs')
      return WorkerResponse.json({ keys: [{ ...pub, kid, alg: 'RS256', use: 'sig' }] })
    assert.equal(req.url, 'https://oauth2.googleapis.com/token')
    assert.equal(req.method, 'POST')
    const body = new URLSearchParams(await req.text())
    assert.equal(body.get('client_id'), clientId)
    assert.ok(body.get('client_secret') === secret)
    assert.equal(body.get('redirect_uri'), origin + '/auth/google/callback')
    assert.equal(body.get('grant_type'), 'authorization_code')
    const pending = identities.get(body.get('code'))
    calls++
    if (!pending) return WorkerResponse.json({ error: 'invalid_grant' }, { status: 400 })
    const { challenge, nonce, extra } = pending
    assert.equal(createHash('sha256').update(body.get('code_verifier')).digest('base64url'), challenge)
    const { badSignature = false, ...fields } = extra
    const identity = {
      iss: 'https://accounts.google.com',
      aud: clientId,
      nonce,
      sub: 'test-person-1',
      email_verified: true,
      email: 'first@example.test',
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 300,
      ...fields,
    }
    const signer = badSignature ? (await generateKeyPair('RS256')).privateKey : privateKey
    const id_token = await new SignJWT(identity).setProtectedHeader({ alg: 'RS256', kid }).sign(signer)
    return WorkerResponse.json({
      access_token: randomBytes(16).toString('hex'),
      id_token,
      token_type: 'Bearer',
      expires_in: 300,
    })
  }
  const { outputFiles } = await build({
    entryPoints: ['worker/index.mjs'],
    write: false,
    bundle: true,
    platform: 'browser',
    format: 'esm',
    target: 'es2022',
  })
  const mf = new Miniflare(
    convertV4MiniflareOptions({
      modules: true,
      script: outputFiles[0].text,
      compatibilityDate: '2025-09-15',
      host: '127.0.0.1',
      port: port || 0,
      cf: false,
      verbose: false,
      d1Databases: ['DB'],
      outboundService,
      ratelimits: {
        LOGIN_LIMIT: { namespace_id: '2111001', simple: { limit: loginLimit, period: 60 } },
        DATA_LIMIT: { namespace_id: '2111002', simple: { limit: 120, period: 60 } },
      },
      bindings: {
        APP_ORIGIN: origin,
        ...(configured ? { GOOGLE_CLIENT_ID: clientId, GOOGLE_CLIENT_SECRET: secret } : {}),
      },
      ...(serve
        ? {
            assets: {
              directory: resolve('dist'),
              binding: 'ASSETS',
              routerConfig: { has_user_worker: true, invoke_user_worker_ahead_of_assets: true },
            },
          }
        : {}),
    }),
  )
  const db = await mf.getD1Database('DB')
  await db.exec(
    (await readFile('migrations/0001_private.sql', 'utf8'))
      .replace(/--.*$/gm, '')
      .split(';')
      .filter((s) => s.trim())
      .map((s) => s.replace(/\s+/g, ' ').trim() + ';')
      .join('\n'),
  )
  const send = (path, opts = {}) => mf.dispatchFetch(new URL(path, origin), { ...opts, redirect: 'manual' })
  async function start() {
    const res = await send('/auth/google', { method: 'POST', headers: { origin } })
    assert.equal(res.status, 200)
    assert.match(res.headers.get('cache-control'), /no-store/)
    assert.equal(res.headers.get('location'), null)
    const authURL = new URL((await res.json()).url)
    assert.equal(authURL.origin + authURL.pathname, 'https://accounts.google.com/o/oauth2/v2/auth')
    assert.equal(authURL.searchParams.get('scope'), 'openid email')
    assert.equal(authURL.searchParams.get('redirect_uri'), origin + '/auth/google/callback')
    assert.equal(authURL.searchParams.get('code_challenge_method'), 'S256')
    for (const p of ['nonce', 'state', 'code_challenge']) assert.ok(authURL.searchParams.get(p)?.length >= 40)
    return { params: authURL.searchParams, cookie: res.headers.get('set-cookie').split(';')[0] }
  }
  const login = async (extra = {}) => {
    const { params, cookie } = await start()
    const callback = issue(params, extra)
    const res = await send(callback, { headers: { cookie } })
    const fresh = res.headers.getSetCookie().find((c) => c.startsWith('__Host-am-session='))
    const auth = fresh?.split(';')[0]
    const session = auth ? await (await send('/api/session', { headers: { cookie: auth } })).json() : {}
    return { res, cookie: auth, token: session.csrf, user: session.user, callback, pending: cookie }
  }
  return { mf, db, send, login, start, issue, origin, calls: () => calls }
}
export const record = {
  version: 1,
  source: 'paste',
  created: new Date().toISOString(),
  prompt: 'My private draft',
  rule: { kind: 'none', limit: 0, term: '' },
  choice: 'a',
  note: 'Clearer',
  responses: ['First', 'Second'].map((model) => ({
    model,
    text: 'Test output',
    ms: null,
    tokens: null,
    cost: null,
  })),
}

export const freePort = async () => {
  const server = createServer()
  await new Promise((r) => server.listen(0, '127.0.0.1', r))
  const port = server.address().port
  await new Promise((r) => server.close(r))
  return port
}
