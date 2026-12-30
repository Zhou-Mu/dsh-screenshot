import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = path.resolve('E:/dsh/.screenshot-settings-test')
fs.rmSync(root, { recursive: true, force: true })
fs.mkdirSync(root, { recursive: true })
const helperPath = path.join(root, 'dummy-helper.exe')
fs.writeFileSync(helperPath, '')
process.env.DSH_SCREENSHOT_HELPER_PATH = helperPath

const mod = await import(pathToFileURL(fileURLToPath(new URL('../index.js', import.meta.url))).href)
const headers = { 'content-type': 'application/json' }
const disposers = []
let passed = 0

async function wait(ms) {
  await new Promise((resolve) => setTimeout(resolve, ms))
}

function mount(config, options = {}) {
  const routes = new Map()
  const writes = []
  const entry = options.entry === undefined ? { options: { id: 'dsh-screenshot' } } : options.entry
  const editor = options.editor === undefined
    ? {
        async edit(target, change) {
          const next = change({ saveDir: 'E:/dsh/screenshots', tempDir: 'E:/dsh/tmp', hotkey: 'Alt+Shift+A' })
          writes.push({ target, next })
          if (options.failEdit) throw new Error('simulated editor failure')
        },
      }
    : options.editor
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
    fiber: entry === null ? undefined : { entry },
    get(name) {
      return name === 'configEditor' ? editor : undefined
    },
    logger: { warn() {} },
  }
  const dir = path.join(root, 'run-' + String(++passed))
  mod.apply(ctx, {
    saveDir: path.join(dir, 'saved'),
    tempDir: path.join(dir, 'temp'),
    hotkey: '',
    ...config,
  })
  return {
    writes,
    tempDir: path.join(dir, 'temp'),
    async call(action, hotkey) {
      const route = routes.get('/api/dsh-screenshot/settings')
      const body = action === 'write' ? { action, hotkey } : { action: 'read' }
      const response = await route.fetch(new Request('http://local/api/dsh-screenshot/settings', {
        method: 'POST', headers, body: JSON.stringify(body),
      }))
      return { status: response.status, body: await response.json() }
    },
  }
}

function check(name, condition) {
  assert.ok(condition, name)
  passed += 1
  console.log('PASS ' + name)
}

const base = mount({})
const initial = await base.call('read')
check('read returns the disabled shortcut state', initial.status === 200 && initial.body.value.hotkey === ''
  && initial.body.value.enabled === false && initial.body.value.valid === true
  && initial.body.value.defaultHotkey === 'Alt+Shift+A'
  && initial.body.value.configurable === true && initial.body.value.status === 'off')

for (const invalid of ['Alt', 'Alt+Shift', 'Ctrl+A+B', 'Ctrl+Tab', 'Ctrl+', 'Space', 'Ctrl+F25', 'Alt++A']) {
  const result = await base.call('write', invalid)
  check('reject invalid shortcut ' + JSON.stringify(invalid), result.status === 422 && result.body.error.code === 'invalid-hotkey')
}
check('invalid shortcuts never reach the config editor', base.writes.length === 0)

const lower = await base.call('write', ' alt+shift+b ')
check('save normalizes a valid shortcut', lower.status === 200 && lower.body.value.saved === true && lower.body.value.hotkey === 'Alt+Shift+B')
check('save keeps the other fields of the row config', base.writes.length === 1
  && base.writes[0].next.saveDir === 'E:/dsh/screenshots' && base.writes[0].next.tempDir === 'E:/dsh/tmp'
  && base.writes[0].next.hotkey === 'Alt+Shift+B')

const aliases = await base.call('write', 'control+windows+f12')
check('save maps legacy modifier aliases and function keys', aliases.status === 200 && aliases.body.value.hotkey === 'Ctrl+Win+F12')
const space = await base.call('write', 'Shift+Space')
check('save accepts Space as the key', space.status === 200 && space.body.value.hotkey === 'Shift+Space')
const disabling = mount({ hotkey: 'Alt+Shift+A' })
const disabled = await disabling.call('write', '')
check('empty value disables the shortcut', disabled.status === 200 && disabled.body.value.hotkey === '')
check('disabling writes an empty hotkey to the config editor', disabling.writes.length === 1
  && disabling.writes[0].next.hotkey === '')

const same = mount({ hotkey: '' })
const unchanged = await same.call('write', '')
check('saving the same value does not rewrite the profile', unchanged.status === 200 && unchanged.body.value.saved === false && same.writes.length === 0)

const invalidCurrent = mount({ hotkey: 'Alt+Tab' })
const invalidRead = await invalidCurrent.call('read')
check('read reports an invalid stored shortcut', invalidRead.status === 200 && invalidRead.body.value.valid === false && invalidRead.body.value.enabled === false)
const repaired = await invalidCurrent.call('write', 'Alt+Shift+C')
check('a valid shortcut can replace an invalid stored value', repaired.status === 200 && invalidCurrent.writes.length === 1
  && invalidCurrent.writes[0].next.hotkey === 'Alt+Shift+C')

const noEditor = mount({}, { editor: null })
const readOnly = await noEditor.call('read')
check('read reports a profile without the config editor as read-only', readOnly.body.value.configurable === false)
const refused = await noEditor.call('write', 'Alt+Shift+D')
check('write refuses a profile without the config editor', refused.status === 503 && refused.body.error.code === 'settings-unavailable')

const noEntry = mount({}, { entry: null })
const noEntryRead = await noEntry.call('read')
const noEntryWrite = await noEntryWriteCheck()
async function noEntryWriteCheck() {
  return noEntry.call('write', 'Alt+Shift+D')
}
check('missing entry is read-only and refuses writes', noEntryRead.body.value.configurable === false
  && noEntryWrite.status === 503 && noEntryWrite.body.error.code === 'settings-unavailable')

const failing = mount({}, { failEdit: true })
const failure = await failing.call('write', 'Alt+Shift+E')
check('config editor failures become a clear write-failed error', failure.status === 500 && failure.body.error.code === 'write-failed')

const withDaemon = mount({ hotkey: 'Alt+Shift+B' })
check('a nonempty configured shortcut has no status before the daemon reports', (await withDaemon.call('read')).body.value.status === 'pending')
fs.mkdirSync(withDaemon.tempDir, { recursive: true })
fs.writeFileSync(path.join(withDaemon.tempDir, 'hotkey.status'), 'ok Alt+Shift+B', 'utf8')
const okRead = await withDaemon.call('read')
check('read reports a registered shortcut as ok', okRead.body.value.status === 'ok' && okRead.body.value.hotkey === 'Alt+Shift+B')
await wait(15)
fs.writeFileSync(path.join(withDaemon.tempDir, 'hotkey.status'), 'error 1409', 'utf8')
const errorRead = await withDaemon.call('read')
check('read reports a rejected registration as error', errorRead.body.value.status === 'error')
fs.unlinkSync(helperPath)
const unavailableRead = await withDaemon.call('read')
check('read reports a missing helper as unavailable', unavailableRead.body.value.status === 'unavailable')

for (const dispose of disposers.reverse()) {
  try { await dispose() } catch {}
}
await wait(100)
fs.rmSync(root, { recursive: true, force: true })
console.log(`\n${passed} checks passed`)
