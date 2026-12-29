import { esc, icon } from '../site/ui.mjs'
import { validRecord } from '../src/core.mjs'
export const by = (id) => document.getElementById(id)
const dialog = by('dialog')
const body = by('dialog-body')
const account = by('account')
const store = 'anymodel.dev.saved.v1'
let auth = { user: null, configured: false }
let noticeTimer
let ready = false,
  running = false
export function busy(active) {
  running = active
  account.disabled = by('saved').disabled = !ready || running
}
export function notify(text) {
  clearTimeout(noticeTimer)
  by('notice').textContent = text
  noticeTimer = setTimeout(() => {
    by('notice').textContent = ''
  }, 5000)
}
function modal(title, html) {
  by('dialog-title').textContent = title
  body.innerHTML = html
  if (!dialog.open) dialog.showModal()
  else by('close').focus()
}
by('close').onclick = () => dialog.close()
dialog.addEventListener('close', () => {
  if (!dialog.open) body.replaceChildren()
})
function errorMessage(message) {
  let alert = body.querySelector('[role="alert"]')
  if (!alert) {
    alert = document.createElement('p')
    alert.setAttribute('role', 'alert')
    body.append(alert)
  }
  alert.textContent = message
}
export function confirmStep(title, html, label, fn, danger = false) {
  modal(
    title,
    html +
      `<div class="cta"><button id="dismiss" class="outline">Cancel</button>
    <button id="accept" class="${danger ? 'danger' : 'primary'}">${esc(label)}</button></div>`,
  )
  by('dismiss').onclick = () => dialog.close()
  by('accept').onclick = async (e) => {
    const btn = e.currentTarget
    btn.disabled = true
    // Close before moving focus outside a modal. A delayed response must
    // never dismiss a newer dialog that replaced this confirmation.
    const close = () => {
      if (btn.isConnected && dialog.open) dialog.close()
    }
    try {
      await fn(close)
      close()
    } catch (err) {
      if (btn.isConnected && dialog.open) {
        errorMessage(err.message)
        btn.disabled = false
      } else notify(err.message)
    }
  }
}

async function api(path, method = 'GET', payload) {
  const opts = {
    method,
    credentials: 'same-origin',
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(15000),
    headers: { 'Content-Type': 'application/json' },
  }
  if (auth.csrf) opts.headers['X-AM-CSRF'] = auth.csrf
  if (payload) opts.body = JSON.stringify(payload)
  const res = await fetch('/api/' + path, opts)
  if (res.status === 204) return
  const data = await res.json()
  if (!res.ok) {
    if (res.status === 401 || res.status === 403) changedAccount()
    throw new Error(data.error || 'Could not finish. Try again.')
  }
  return data
}
const channel = 'BroadcastChannel' in window ? new BroadcastChannel('anymodel-auth-v1') : null
function changedAccount() {
  if (auth.user) location.replace(location.pathname)
}
function renderAccount() {
  if (auth.user) {
    account.innerHTML = icon('user', 17) + 'Account'
    account.dataset.signed = 'true'
  } else {
    account.textContent = 'Sign in'
    delete account.dataset.signed
  }
}
async function refresh() {
  try {
    const data = await api('session')
    if (auth.csrf && auth.csrf !== data.csrf) {
      changedAccount()
      return
    }
    const signedIn = !auth.user && data.user
    auth = data
    renderAccount()
    if (signedIn) {
      if (by('google-login') && dialog.open) dialog.close()
      const save = by('save')
      if (save && !save.disabled) save.innerHTML = icon('book') + saveLabel()
    }
  } catch {
    // An intermittent failure is not proof of logout. Writes still require
    // the original session's CSRF value, and the server checks it on reads.
    if (!auth.user) auth = { user: null, unavailable: true }
  }
}
function localRows() {
  const rows = JSON.parse(localStorage.getItem(store) || '[]')
  if (!Array.isArray(rows) || !rows.every((x) => x && typeof x.id === 'string' && validRecord(x.record)))
    throw new Error('This browser’s saved data could not be read. Existing data was left alone.')
  return rows
}
function persist(rows) {
  try {
    localStorage.setItem(store, JSON.stringify(rows))
  } catch {
    throw new Error('This browser could not save the comparison. Export a JSON copy instead.')
  }
}
export const saveLabel = () => (auth.user ? 'Save to account' : 'Save on device')
export function saveRecord(record, done) {
  if (!validRecord(record)) {
    notify('Check the size and remove any credentials before saving.')
    return
  }
  if (auth.user) {
    confirmStep(
      'Save to your account?',
      `<p>Send the prompt, both replies, checks, verdict, timing, usage and notes to your private account as <strong>${esc(auth.user.email)}</strong>. Never include secrets.</p>`,
      'Save privately',
      async () => {
        await api('records', 'POST', record)
        done()
        notify('Saved to your account.')
      },
    )
    return
  }
  try {
    const rows = localRows()
    if (rows.length >= 30) throw new Error('This browser has 30 saves. Remove one or export a JSON copy.')
    rows.unshift({ id: crypto.randomUUID(), record, saved: Math.floor(Date.now() / 1000) })
    persist(rows)
    done()
    notify('Saved in this browser profile.')
  } catch (e) {
    notify(e.message)
  }
}
const authNotice = () =>
  auth.user
    ? 'Only comparisons you explicitly saved to this account are shown.'
    : 'Anyone using this browser profile can open these saves.'
async function savedList(cloud = Boolean(auth.user)) {
  modal('Saved comparisons', '<p id="loading">Loading…</p>')
  const loading = by('loading')
  try {
    const rows = cloud
      ? (await api('records')).records
      : localRows().map(({ id, saved, record }) => ({
          id,
          saved,
          prompt: record.prompt.slice(0, 96),
          source: record.source,
        }))
    if (!loading.isConnected || !dialog.open) return
    modal(
      'Saved comparisons',
      `${
        auth.user
          ? `<div class="switch"><button id="cloud-tab" aria-pressed="${cloud}">Account</button>
      <button id="device-tab" aria-pressed="${!cloud}">On device</button></div>`
          : ''
      }
      <p class="fine">${cloud ? authNotice() : 'Anyone using this browser profile can open these saves.'}</p>
      ${
        rows.length
          ? '<ol class="saved-list">' +
            rows
              .map(
                (item, i) => `<li>
       <button class="saved-item" data-open="${i}"><strong>${esc(item.prompt)}</strong>
       <span>${new Date(item.saved * 1000).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })} · ${esc(item.source)}</span></button>
       <button class="icon-btn" aria-label="Delete comparison ${i + 1}" data-remove="${i}">${icon('bin')}</button></li>`,
              )
              .join('') +
            '</ol>'
          : '<p>No saved comparisons yet.</p>'
      }`,
    )
    if (auth.user) {
      by('cloud-tab').onclick = () => savedList(true)
      by('device-tab').onclick = () => savedList(false)
    }
    body.querySelectorAll('[data-open]').forEach(
      (btn) =>
        (btn.onclick = async () => {
          const { id } = rows[Number(btn.dataset.open)]
          try {
            const row = cloud ? await api('records/' + id) : localRows().find((row) => row.id === id)
            if (!btn.isConnected || !dialog.open) return
            if (!row || !validRecord(row.record)) throw new Error('That comparison is unavailable.')
            if (!by('result')) {
              // Pass only an opaque id between same-origin pages. Never put the prompt in a URL.
              sessionStorage.setItem('am-open', JSON.stringify({ cloud, id }))
              location.assign('/')
            } else {
              dialog.close()
              document.dispatchEvent(
                new CustomEvent('open-record', { detail: { record: row.record, cloud } }),
              )
            }
          } catch (e) {
            errorMessage(e.message)
          }
        }),
    )
    body.querySelectorAll('[data-remove]').forEach(
      (btn) =>
        (btn.onclick = () => {
          const { id, prompt } = rows[Number(btn.dataset.remove)]
          confirmStep(
            'Delete this comparison?',
            `<p>Remove “${esc(prompt)}” from ${cloud ? 'your account' : 'this browser'}?</p>`,
            'Delete comparison',
            async () => {
              if (cloud) await api('records/' + id, 'DELETE')
              else persist(localRows().filter((row) => row.id !== id))
              await savedList(cloud)
            },
            true,
          )
        }),
    )
  } catch (e) {
    if (loading.isConnected) loading.textContent = e.message
  }
}
async function startGoogle(event) {
  const button = event.currentTarget
  button.disabled = true
  try {
    const response = await fetch('/auth/google', {
      method: 'POST',
      credentials: 'same-origin',
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(15000),
    })
    if (!button.isConnected || !dialog.open) return
    if (!response.ok) {
      if (response.status === 429) {
        errorMessage('Too many attempts. Wait a minute before signing in again.')
        button.disabled = false
        return
      }
      throw new Error()
    }
    const { url } = await response.json()
    const target = new URL(url)
    if (
      target.origin !== 'https://accounts.google.com' ||
      target.pathname !== '/o/oauth2/v2/auth' ||
      target.username ||
      target.password ||
      target.hash ||
      target.searchParams.get('redirect_uri') !== location.origin + '/auth/google/callback'
    )
      throw new Error()
    if (button.isConnected && dialog.open) location.assign(target.href)
  } catch {
    if (button.isConnected && dialog.open) {
      errorMessage('Google sign-in could not start. Try again or continue on this device.')
      button.disabled = false
    }
  }
}

function accountDialog() {
  if (!auth.user) {
    modal(
      'Save across devices',
      auth.configured
        ? `<p>Sign in to save selected comparisons privately. Google shares your account ID and verified email address. Your remaining work stays in this browser.</p>
      <p class="fine">Signing in reloads this page. Save any finished comparison on this device first. You can open it under Saved after signing in.</p>
      <button id="google-login" class="google" type="button"><img alt="" src="/logos/google.svg" height="20" width="20">Sign in with Google</button>
      <p class="fine"><a href="/privacy/">Privacy</a> · <a href="/terms/">Terms</a></p>`
        : `<p>${auth.unavailable ? 'Account services are unavailable. Try again later.' : 'Google sign-in is not connected in this preview.'} You can still run comparisons, save them on this device and export JSON.</p><button class="outline" id="guest">Continue on device</button>`,
    )
    if (by('guest')) by('guest').onclick = () => dialog.close()
    else by('google-login').onclick = startGoogle
    return
  }
  modal(
    'Your account',
    `<p>Signed in as <strong>${esc(auth.user.email)}</strong></p>
    <p>Only comparisons you save to your account sync across devices. Signing out closes this session.</p>
    <div class="cta"><button id="signout" class="outline">Sign out</button>
    <button id="remove-account" class="quiet red">Delete account</button></div>`,
  )
  const leave = async (all) => {
    await api(all ? 'account' : 'logout', all ? 'DELETE' : 'POST')
    channel?.postMessage('changed')
    location.replace(location.pathname)
  }
  by('signout').onclick = () => leave(false).catch((e) => errorMessage(e.message))
  by('remove-account').onclick = () =>
    confirmStep(
      'Delete your account data?',
      `<p>This permanently removes all cloud comparisons for ${esc(auth.user.email)} and signs you out everywhere. Local saves and your Google account are unaffected.</p>`,
      'Delete account data',
      () => leave(true),
      true,
    )
}
export async function initAccount() {
  await refresh()
  if (channel)
    channel.onmessage = () => {
      if (auth.user) changedAccount()
      else void refresh()
    }
  window.addEventListener('pageshow', (e) => {
    if (!e.persisted) return
    // Back can restore a disabled Google button or an old account confirmation.
    dialog.close()
    void refresh()
  })
  window.addEventListener('focus', () => {
    if (auth.user || auth.configured || auth.unavailable) void refresh()
  })
  account.onclick = accountDialog
  by('saved').onclick = () => savedList()
  ready = true
  busy(running)
  const link = new URL(location.href)
  if (link.searchParams.has('login')) {
    history.replaceState(null, '', location.pathname)
    notify('Sign-in did not finish. Your device saves are still here.')
  }
  if (!by('result')) return
  try {
    const open = sessionStorage.getItem('am-open')
    if (!open) return
    sessionStorage.removeItem('am-open')
    const { cloud, id } = JSON.parse(open)
    if (!/^[a-f0-9-]{36}$/.test(id)) return
    const row = cloud ? await api('records/' + id) : localRows().find((x) => x.id === id)
    if (row && validRecord(row.record))
      document.dispatchEvent(new CustomEvent('open-record', { detail: { record: row.record, cloud } }))
  } catch {
    notify('Open Saved to try loading that comparison again.')
  }
}
