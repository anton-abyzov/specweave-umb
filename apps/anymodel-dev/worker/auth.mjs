import * as oauth from 'oauth4webapi'

const google = {
  issuer: 'https://accounts.google.com',
  authorization_endpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
  token_endpoint: 'https://oauth2.googleapis.com/token',
  jwks_uri: 'https://www.googleapis.com/oauth2/v3/certs',
  id_token_signing_alg_values_supported: ['RS256'],
}
const lifetime = 604800
const now = () => Math.floor(Date.now() / 1000)
const hash = async (s) => oauth.calculatePKCECodeChallenge(s)
export const configured = (env) =>
  Boolean(env.DB && env.GOOGLE_CLIENT_ID?.endsWith('.apps.googleusercontent.com') && env.GOOGLE_CLIENT_SECRET)
const callback = (env) => env.APP_ORIGIN + '/auth/google/callback'
const local = (env) => /^http:\/\/(127\.0\.0\.1|localhost):[0-9]+$/.test(env.APP_ORIGIN)
const name = (env, key) => (local(env) ? '' : '__Host-') + 'am-' + key
export const cookie = (env, key, value = '', seconds = 0) =>
  name(env, key) +
  '=' +
  value +
  '; HttpOnly; Path=/; SameSite=Lax; Max-Age=' +
  seconds +
  (local(env) ? '' : '; Secure')
const readCookie = (req, env, key) => {
  const prefix = name(env, key) + '='
  const all = (req.headers.get('Cookie') || '')
    .split(';')
    .map((x) => x.trim())
    .filter((s) => s.startsWith(prefix))
  if (all.length !== 1) return null
  const val = all[0].slice(prefix.length)
  return /^[A-Za-z0-9_-]{43}$/.test(val) ? val : null
}
function redirect(path, cookies) {
  const headers = new Headers({ Location: path })
  for (const value of cookies) headers.append('Set-Cookie', value)
  return new Response(null, { status: 303, headers })
}

export async function start(env) {
  const verifier = oauth.generateRandomCodeVerifier()
  const [state, nonce, challenge, digest] = await Promise.all(
    ['state:', 'nonce:', '', 'login:'].map((prefix) => hash(prefix + verifier)),
  )
  const authorize = new URL(google.authorization_endpoint)
  authorize.search = new URLSearchParams({
    client_id: env.GOOGLE_CLIENT_ID,
    redirect_uri: callback(env),
    response_type: 'code',
    scope: 'openid email',
    code_challenge: challenge,
    code_challenge_method: 'S256',
    state,
    nonce,
    prompt: 'select_account',
  }).toString()
  const stamp = now()
  await env.DB.batch([
    env.DB.prepare('DELETE FROM logins WHERE expires <= ?').bind(stamp),
    env.DB.prepare('DELETE FROM sessions WHERE expires <= ?').bind(stamp),
    env.DB.prepare('INSERT INTO logins(digest,expires) VALUES(?,?)').bind(digest, stamp + 600),
  ])
  // A top-level navigation can follow an organization's federated sign-in.
  // Only the fixed Google destination is returned, never the PKCE verifier.
  return Response.json(
    { url: authorize.href },
    {
      headers: { 'Set-Cookie': cookie(env, 'login', verifier, 600) },
    },
  )
}
export async function finish(req, env) {
  const clear = cookie(env, 'login')
  const failed = () => redirect('/?login=failed', [clear])
  const verifier = readCookie(req, env, 'login')
  if (!verifier) return failed()
  try {
    const client = {
      client_id: env.GOOGLE_CLIENT_ID,
      id_token_signed_response_alg: 'RS256',
      [oauth.clockTolerance]: 10,
    }
    const params = oauth.validateAuthResponse(
      google,
      client,
      new URL(req.url),
      await hash('state:' + verifier),
    )
    const used = await env.DB.prepare('DELETE FROM logins WHERE digest=? AND expires>? RETURNING digest')
      .bind(await hash('login:' + verifier), now())
      .first()
    if (!used) return failed()
    const response = await oauth.authorizationCodeGrantRequest(
      google,
      client,
      oauth.ClientSecretPost(env.GOOGLE_CLIENT_SECRET),
      params,
      callback(env),
      verifier,
      { signal: AbortSignal.timeout(12000) },
    )
    const result = await oauth.processAuthorizationCodeResponse(google, client, response, {
      expectedNonce: await hash('nonce:' + verifier),
      requireIdToken: true,
    })
    await oauth.validateApplicationLevelSignature(google, response, { signal: AbortSignal.timeout(10000) })
    const user = oauth.getValidatedIdTokenClaims(result)
    if (
      !user?.sub ||
      typeof user.sub !== 'string' ||
      user.sub.length > 255 ||
      !Number.isFinite(user.iat) ||
      user.iat > now() + 30 ||
      user.iat < now() - 660 ||
      user.exp <= now() ||
      user.email_verified !== true ||
      typeof user.email !== 'string' ||
      !user.email.includes('@') ||
      user.email.length > 320 ||
      (user.azp !== undefined && user.azp !== client.client_id)
    )
      return failed()
    const raw = oauth.generateRandomCodeVerifier()
    const id = await hash('session:' + raw)
    const owner = await hash(google.issuer + '\0' + user.sub)
    const prior = readCookie(req, env, 'session')
    await env.DB.batch([
      env.DB.prepare('DELETE FROM sessions WHERE digest=?').bind(prior ? await hash('session:' + prior) : ''),
      env.DB.prepare('INSERT INTO sessions(digest,owner,email,expires) VALUES(?,?,?,?)').bind(
        id,
        owner,
        user.email,
        now() + lifetime,
      ),
    ])
    return redirect('/', [clear, cookie(env, 'session', raw, lifetime)])
  } catch {
    // No upstream body, OAuth code, token or email in errors or redirects.
    return failed()
  }
}

export async function session(req, env) {
  const raw = readCookie(req, env, 'session')
  if (!raw || !configured(env)) return null
  const digest = await hash('session:' + raw)
  const row = await env.DB.prepare('SELECT owner,email FROM sessions WHERE digest=? AND expires>?')
    .bind(digest, now())
    .first()
  return row ? { ...row, digest, csrf: await hash('csrf:' + raw) } : null
}

export async function revoke(req, env, s, all) {
  const ops = []
  const bound = readCookie(req, env, 'login')
  if (bound) ops.push(env.DB.prepare('DELETE FROM logins WHERE digest=?').bind(await hash('login:' + bound)))
  if (all) {
    ops.push(env.DB.prepare('DELETE FROM comparisons WHERE owner=?').bind(s.owner))
    ops.push(env.DB.prepare('DELETE FROM sessions WHERE owner=?').bind(s.owner))
  } else ops.push(env.DB.prepare('DELETE FROM sessions WHERE digest=?').bind(s.digest))
  await env.DB.batch(ops)
  const headers = new Headers()
  for (const key of ['login', 'session']) headers.append('Set-Cookie', cookie(env, key))
  return new Response(null, { status: 204, headers })
}
