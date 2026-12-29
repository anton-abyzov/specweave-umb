import { configured, start, finish, session, revoke } from './auth.mjs'
import { validRecord } from '../src/core.mjs'

const error = (status, message) => Response.json({ error: message }, { status })
const unavailable = () => error(503, 'Account access is unavailable. You can still compare on this device.')
const missing = () => error(404, 'Not found.')
const forbidden = () => error(403, 'Refresh the page and try again.')
const method = () => error(405, 'Method not allowed.')
const maxBytes = 65536
const maxRecords = 50
async function readRecord(req) {
  if (req.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json')
    return error(415, 'Send a JSON comparison.')
  const oversized = () => error(413, 'The comparison exceeds 64 KiB.')
  if (Number(req.headers.get('content-length')) > maxBytes) return oversized()
  if (!req.body) return error(400, 'Empty record.')
  const reader = req.body.getReader()
  const bytes = new Uint8Array(maxBytes)
  let size = 0
  try {
    while (true) {
      const { value, done } = await reader.read()
      if (done) break
      if (size + value.byteLength > maxBytes) {
        await reader.cancel()
        return oversized()
      }
      bytes.set(value, size)
      size += value.byteLength
    }
    const record = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes.subarray(0, size)))
    if (validRecord(record)) return record
  } catch {}
  return error(400, 'Check the comparison format and remove any credentials.')
}

async function records(req, env, s, path) {
  const db = env.DB
  const owner = '(SELECT owner FROM sessions WHERE digest=? AND expires>unixepoch())'
  if (path === '/api/records') {
    if (req.method === 'POST') {
      const record = await readRecord(req)
      if (record instanceof Response) return record
      const id = crypto.randomUUID()
      // Re-check the session inside the atomic write, including after a slow upload or logout.
      const saved = await db
        .prepare(
          `INSERT INTO comparisons(id,owner,saved,body)
        SELECT ?,owner,unixepoch(),? FROM sessions WHERE digest=? AND expires>unixepoch()
        AND (SELECT COUNT(*) FROM comparisons WHERE owner=?)<?`,
        )
        .bind(id, JSON.stringify(record), s.digest, s.owner, maxRecords)
        .run()
      if (!saved.meta.changes) {
        if (!(await session(req, env))) return error(401, 'Sign in again.')
        return error(409, 'Remove a saved comparison first. The limit is 50.')
      }
      return Response.json({ id }, { status: 201 })
    }
    if (req.method !== 'GET') return method()
    const rows = await db
      .prepare(
        `SELECT id,saved,substr(json_extract(body,'$.prompt'),1,96) AS prompt,
      json_extract(body,'$.source') AS source FROM comparisons WHERE owner=${owner} ORDER BY saved DESC,rowid DESC LIMIT ?`,
      )
      .bind(s.digest, maxRecords)
      .all()
    return Response.json({ records: rows.results })
  }
  const id = path.match(/^\/api\/records\/([a-f0-9-]{36})$/)?.[1]
  if (!id) return missing()
  if (req.method === 'DELETE') {
    const result = await db
      .prepare('DELETE FROM comparisons WHERE id=? AND owner=' + owner)
      .bind(id, s.digest)
      .run()
    return result.meta.changes ? new Response(null, { status: 204 }) : missing()
  }
  if (req.method !== 'GET') return method()
  const row = await db
    .prepare('SELECT body FROM comparisons WHERE id=? AND owner=' + owner)
    .bind(id, s.digest)
    .first()
  return row ? Response.json({ record: JSON.parse(row.body) }) : missing()
}

async function handle(req, env, url) {
  const p = url.pathname
  const write = req.method !== 'GET'
  if (write && req.headers.get('origin') !== env.APP_ORIGIN) return forbidden()
  // A Cloudflare-provided address is the only available dimension before
  // sign-in. Do not store it in D1. Keep sign-in and account limits separate.
  const startLogin = p === '/auth/google'
  const limiter = startLogin ? env.LOGIN_LIMIT : env.DATA_LIMIT
  const address = req.headers.get('cf-connecting-ip') || 'loopback'
  if (!limiter || !(await limiter.limit({ key: address })).success)
    return error(429, 'Too many requests. Wait one minute and try again.')
  if (startLogin || p === '/auth/google/callback') {
    if (!configured(env)) return unavailable()
    if (p === '/auth/google') return req.method === 'POST' ? start(env) : method()
    return req.method === 'GET' ? finish(req, env) : method()
  }
  const s = await session(req, env)
  if (p === '/api/session' && !write)
    return Response.json(
      s
        ? { configured: true, user: { email: s.email }, csrf: s.csrf }
        : { configured: configured(env), user: null },
    )
  if (!s) return error(401, 'Sign in again.')
  if ((write || req.headers.has('x-am-csrf')) && req.headers.get('x-am-csrf') !== s.csrf) return forbidden()
  if (p === '/api/logout') return req.method === 'POST' ? revoke(req, env, s, false) : method()
  if (p === '/api/account') return req.method === 'DELETE' ? revoke(req, env, s, true) : method()
  return records(req, env, s, p)
}

const policies = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'X-Frame-Options': 'DENY',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Resource-Policy': 'same-origin',
}
function secure(response, url, privatePage, env) {
  const r = new Response(response.body, response)
  for (const [name, value] of Object.entries(policies)) r.headers.set(name, value)
  // Same-origin writes require a non-null Origin for the CSRF check.
  // No URL is sent to external destinations or from an OAuth callback.
  if (!privatePage) r.headers.set('Referrer-Policy', 'same-origin')
  const engine = url.pathname.startsWith('/engine/')
  const script = engine ? "'self' 'wasm-unsafe-eval'" : "'self'"
  const connect = engine
    ? "'self' https://huggingface.co https://*.hf.co https://*.huggingface.co"
    : "'self' https://openrouter.ai"
  r.headers.set(
    'Content-Security-Policy',
    `default-src 'none'; script-src ${script}; worker-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data:; connect-src ${connect}; frame-ancestors 'none'; base-uri 'none'; form-action 'self'; object-src 'none'`,
  )
  if (privatePage || url.search || env.APP_ORIGIN !== 'https://anymodel.dev')
    r.headers.set('X-Robots-Tag', 'noindex, nofollow')
  if (privatePage) r.headers.set('Cache-Control', 'private, no-store')
  return r
}
export default {
  async fetch(req, env) {
    const url = new URL(req.url)
    const isApi = /^\/(api|auth)(\/|$)/.test(url.pathname)
    try {
      if (
        url.origin !== env.APP_ORIGIN ||
        (url.protocol !== 'https:' && !/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(url.origin))
      )
        return secure(forbidden(), url, true, env)
      if (isApi) return secure(await handle(req, env, url), url, true, env)
      if (!['GET', 'HEAD'].includes(req.method)) return secure(method(), url, true, env)
      // Historic links point to /bench. Only the public resource moves.
      // Keep the destination fixed and drop all incoming query parameters.
      if (url.pathname === '/bench' || url.pathname === '/bench/')
        return secure(Response.redirect(env.APP_ORIGIN + '/benchmarks/', 308), url, false, env)
      if (url.pathname === '/robots.txt' && env.APP_ORIGIN !== 'https://anymodel.dev')
        return secure(new Response('User-agent: *\nDisallow: /\n'), url, false, env)
      return secure(await env.ASSETS.fetch(req), url, false, env)
    } catch {
      return secure(error(503, 'This request could not finish. Please try again.'), url, true, env)
    }
  },
}
