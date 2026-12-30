import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const source = fs.readFileSync(path.join(root, 'client.js'), 'utf8')

let entry = null
const React = {
  createElement() { return null },
  useState() { return [null, function () {}] },
  useRef() { return { current: null } },
  useEffect() {},
  useLayoutEffect() {},
  useSyncExternalStore() { return null },
  useId() { return ':test:' },
}
const ReactDOM = { createPortal() { return null } }
const requests = []
const sandbox = {
  console,
  URL,
  Blob,
  atob,
  setTimeout,
  clearTimeout,
  document: { baseURI: 'http://127.0.0.1/' },
  window: {
    __ModuleLoader__: {
      load(value) { entry = value },
    },
    focus() {},
  },
  fetch: async function (url, init) {
    const pathname = new URL(url).pathname
    requests.push({ pathname, body: init?.body ? JSON.parse(init.body) : null })
    if (pathname.endsWith('/poll')) {
      return { ok: true, status: 200, json: async () => ({ ok: true, value: { event: null, hotkeyError: '', hotkey: 'Alt+Shift+A' } }) }
    }
    if (pathname.endsWith('/capture')) {
      return {
        ok: false,
        status: 422,
        json: async () => ({
          ok: false,
          error: { code: 'capture-failed', message: '系统拒绝读取这个窗口的内容，请改用拖拽区域截图。' },
        }),
      }
    }
    throw new Error('unexpected request: ' + pathname)
  },
}
sandbox.globalThis = sandbox
vm.runInNewContext(source, sandbox, { filename: 'client.js' })
assert.ok(entry, 'client module registers with the DSH module loader')
assert.equal(entry.id, '@local/dsh-screenshot')

const plugin = entry.factory(function (id) {
  if (id === 'react') return React
  if (id === 'react-dom') return ReactDOM
  throw new Error('unexpected module: ' + id)
})
assert.equal(typeof plugin.apply, 'function')

const slots = new Map()
const disposers = []
const locale = {
  zh: {
    'error.captureFailed': '截图失败',
    'button.tooltip': '截图',
    'toast.dismiss': '关闭提示',
  },
  bind() {
    return function (key, params) {
      const value = this.zh[key] ?? key
      return params ? value.replace(/\{(\w+)\}/g, function (_, name) { return params[name] }) : value
    }.bind(this)
  },
  register() { return function () {} },
  getLocale() { return { active: 'zh' } },
}
const ctx = {
  locale,
  slots: {
    inject(_name, callback) { return callback() },
    register(options, component) {
      slots.set(options.name, { options, component })
      return function () {}
    },
  },
  effect(factory) {
    const dispose = factory()
    if (typeof dispose === 'function') disposers.push(dispose)
  },
  get() { return undefined },
}
plugin.apply(ctx)
const captureSlot = slots.get('conversation.input.left')
const layerSlot = slots.get('shell.overlay')
const settingsSlot = slots.get('plugins.bundle.config')
assert.ok(captureSlot && layerSlot && settingsSlot, 'capture button, overlay, and plugin settings slots are registered')
assert.equal(settingsSlot.options.key, '@local/dsh-screenshot')
assert.equal(typeof settingsSlot.component, 'function')
const store = layerSlot.options.inject().store
assert.equal(store.getSnapshot().toast, null)
assert.equal(typeof store.dismissToast, 'function', 'NoticeToast can call store.dismissToast')

store.setTarget({
  sessionId: 'session-1',
  inputActions: { addAttachments() { return true } },
  uploadAllowed: true,
  promptAllowed: true,
  removed: false,
  uploadImages: true,
  phase: 'idle',
  draftImageCount: 0,
  draftImageBytes: 0,
})

await store.capture()
const failed = store.getSnapshot()
assert.equal(failed.phase, 'idle')
assert.equal(failed.toast?.kind, 'error')
assert.match(failed.toast.text, /^截图失败/)
const firstToastId = failed.toast.id

store.dismissToast(-1)
assert.equal(store.getSnapshot().toast?.id, firstToastId, 'dismissing an old toast id leaves the current toast intact')
store.dismissToast(firstToastId)
assert.equal(store.getSnapshot().toast, null, 'dismissToast removes the failed-capture toast')

await store.capture()
const secondToastId = store.getSnapshot().toast?.id
assert.ok(secondToastId > firstToastId)
store.dismissToast(firstToastId)
assert.equal(store.getSnapshot().toast?.id, secondToastId, 'a stale toast timer cannot dismiss a newer notice')
store.dismissToast(secondToastId)
assert.equal(store.getSnapshot().toast, null)

const noticeToastSource = source.slice(source.indexOf('    function NoticeToast(props)'))
const noticeToastBody = noticeToastSource.slice(0, noticeToastSource.indexOf('\n    }\n') + 6)
assert.match(noticeToastBody, /store\.dismissToast\(toast\.id\)/, 'toast timer and close button use dismissToast')
assert.match(noticeToastBody, /onClick: function \(\) \{ store\.dismissToast\(toast\.id\) \}/, 'close button is wired to dismissToast')
assert.ok(requests.some((request) => request.pathname === '/api/dsh-screenshot/capture'))

for (const dispose of disposers.reverse()) {
  try { await dispose() } catch {}
}
console.log('client regression checks passed')
