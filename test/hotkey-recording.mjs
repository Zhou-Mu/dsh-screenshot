import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const testDir = fileURLToPath(new URL('.', import.meta.url))
const root = path.resolve(testDir, '..')
const helper = path.join(root, 'bin', 'screenshot-helper.exe')
if (process.platform !== 'win32' || !fs.existsSync(helper)) {
  console.log('hotkey recording test skipped: the Windows helper is not built')
  process.exit(0)
}

const mod = await import(pathToFileURL(path.join(root, 'index.js')).href)
const tmp = path.join(root, '.tmp', 'hotkey-recording-' + String(process.pid))
fs.rmSync(tmp, { recursive: true, force: true })
const cold = 'Ctrl+Alt+Shift+F12'
const routes = new Map()
const disposers = []
const ctx = {
  connection: {
    fetch: {
      register(route) {
        routes.set(route.path, route)
        return () => { routes.delete(route.path) }
      },
    },
  },
  effect(fn) {
    const dispose = fn()
    if (typeof dispose === 'function') disposers.push(dispose)
    return dispose
  },
  get() { return undefined },
  logger: { warn() {} },
}
mod.apply(ctx, { saveDir: path.join(tmp, 'saved'), tempDir: path.join(tmp, 'temp'), hotkey: cold })

const headers = { 'content-type': 'application/json' }
async function call(name, body = {}) {
  const route = routes.get('/api/dsh-screenshot/' + name)
  const response = await route.fetch(new Request('http://local/api/dsh-screenshot/' + name, {
    method: 'POST', headers, body: JSON.stringify(body),
  }))
  return { status: response.status, body: await response.json() }
}
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
async function waitFor(fn, timeout = 5000) {
  const start = Date.now()
  while (Date.now() - start < timeout) {
    if (await fn()) return true
    await wait(80)
  }
  return false
}
function check(name, condition) {
  assert.ok(condition, name)
  console.log('PASS ' + name)
}

try {
  const started = await waitFor(async () => (await call('status')).body.value?.hotkeyActive === true)
  check('hotkey daemon starts for the configured shortcut', started)
  const paused = await call('settings', { action: 'record-start' })
  check('record-start pauses the hotkey daemon', paused.status === 200 && paused.body.value.paused === true)
  const whilePaused = await call('status')
  check('paused daemon is no longer active', whilePaused.body.value.hotkeyActive === false)

  await wait(3300)
  await call('poll', { lang: 'zh' })
  const afterPoll = await call('status')
  check('polling does not restart a paused daemon', afterPoll.body.value.hotkeyActive === false)

  const resumed = await call('settings', { action: 'record-stop' })
  check('record-stop acknowledges resuming', resumed.status === 200 && resumed.body.value.paused === false)
  const resumedActive = await waitFor(async () => {
    const status = await call('status')
    if (status.body.value?.hotkeyActive !== true) return false
    const state = (await call('settings', { action: 'read' })).body.value
    return state.status === 'ok' && state.hotkey === cold
  })
  check('hotkey daemon registers again after recording', resumedActive)

  const keepAlive = await call('settings', { action: 'record-start' })
  check('repeated record-start keeps recording paused', keepAlive.body.value?.paused === true)
  await call('settings', { action: 'record-start' })
  const stillPaused = await call('status')
  check('keep-alive does not restart the daemon', stillPaused.body.value.hotkeyActive === false)
  await call('settings', { action: 'record-stop' })
} finally {
  for (const dispose of disposers.reverse()) {
    try { await dispose() } catch {}
  }
  await wait(200)
  fs.rmSync(tmp, { recursive: true, force: true })
}

console.log('hotkey recording checks passed')
