/**
 * Host half of "DSH Screenshot".
 *
 * A narrow, owner-authenticated HTTP carrier under /api/dsh-screenshot starts
 * the bundled Windows capture helper, returns the captured PNG to the Client
 * editor, saves edited PNGs into a configurable directory, and reveals saved
 * files in Explorer. Capture, annotation, clipboard and draft attachments stay
 * on this machine; nothing here uploads to a remote service.
 */
import { spawn } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import fs from 'node:fs'
import fsp from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export const inject = ['connection']

const PLUGIN_DIR = path.dirname(fileURLToPath(import.meta.url))
const HELPER_PATH = typeof process.env.DSH_SCREENSHOT_HELPER_PATH === 'string'
  && path.isAbsolute(process.env.DSH_SCREENSHOT_HELPER_PATH)
  ? path.resolve(process.env.DSH_SCREENSHOT_HELPER_PATH)
  : path.join(PLUGIN_DIR, 'bin', 'screenshot-helper.exe')
const ROUTE_BASE = '/api/dsh-screenshot'
const MAX_PNG_BYTES = 64 * 1024 * 1024
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
const DEFAULT_SAVE_DIR = 'E:\\dsh\\screenshots'
const DEFAULT_TEMP_DIR = 'E:\\dsh\\.dsh-screenshot-tmp'
const DEFAULT_HOTKEY = 'Alt+Shift+A'
const HOTKEY_MODIFIER_ORDER = ['Ctrl', 'Alt', 'Shift', 'Win']
const CAPTURE_TIMEOUT_MS = 610_000
const ORPHAN_TEMP_AGE_MS = 30 * 60 * 1000
const RECORD_PAUSE_LIMIT_MS = 30_000

class RequestFailure extends Error {
  constructor(status, code, message) {
    super(message)
    this.name = 'RequestFailure'
    this.status = status
    this.code = code
  }
}

function jsonResponse(status, payload) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
    },
  })
}

function okResponse(value) {
  return jsonResponse(200, { ok: true, value })
}

function failResponse(status, code, message) {
  return jsonResponse(status, { ok: false, error: { code, message } })
}

function requireString(value, field, maxLength = 1024) {
  if (typeof value !== 'string' || value.trim() === '' || value.length > maxLength) {
    throw new RequestFailure(400, 'invalid-request', `Invalid ${field}.`)
  }
  return value.trim()
}

async function readJsonObject(request) {
  let text
  try {
    text = await request.text()
  } catch {
    throw new RequestFailure(400, 'invalid-request', 'The request body could not be read.')
  }
  if (text.length > 32 * 1024) {
    throw new RequestFailure(413, 'invalid-request', 'The request body is too large.')
  }
  let parsed
  try {
    parsed = text === '' ? {} : JSON.parse(text)
  } catch {
    throw new RequestFailure(400, 'invalid-request', 'The request body must be JSON.')
  }
  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new RequestFailure(400, 'invalid-request', 'The request body must be a JSON object.')
  }
  return parsed
}

function normalizeDirectory(value, fallback) {
  if (typeof value !== 'string' || value.trim() === '') return fallback
  const trimmed = value.trim().replace(/^"(.*)"$/, '$1')
  if (trimmed.includes('\0') || !path.isAbsolute(trimmed)) return fallback
  return path.resolve(trimmed)
}

function timestampName(date = new Date()) {
  const pad = (value, width = 2) => String(value).padStart(width, '0')
  return `Screenshot_${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}_${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`
}

function isPng(buffer) {
  return buffer.length >= PNG_SIGNATURE.length && buffer.subarray(0, PNG_SIGNATURE.length).equals(PNG_SIGNATURE)
}

function isInside(parent, candidate) {
  const relative = path.relative(parent, candidate)
  return relative !== '' && !relative.startsWith('..') && !path.isAbsolute(relative)
}

function parseHotkeyValue(value) {
  if (typeof value !== 'string') return { valid: false, hotkey: '', enabled: false }
  const trimmed = value.trim()
  if (trimmed === '') return { valid: true, hotkey: '', enabled: false }
  const parts = trimmed.split('+').map((part) => part.trim())
  if (parts.length < 2 || parts.some((part) => part === '')) {
    return { valid: false, hotkey: '', enabled: false }
  }
  const modifiers = new Set()
  let key = ''
  for (let index = 0; index < parts.length; index += 1) {
    const part = parts[index]
    const lower = part.toLowerCase()
    let modifier = ''
    if (lower === 'ctrl' || lower === 'control') modifier = 'Ctrl'
    else if (lower === 'alt') modifier = 'Alt'
    else if (lower === 'shift') modifier = 'Shift'
    else if (lower === 'win' || lower === 'windows') modifier = 'Win'
    if (modifier !== '') {
      modifiers.add(modifier)
      continue
    }
    if (index !== parts.length - 1 || key !== '') {
      return { valid: false, hotkey: '', enabled: false }
    }
    if (/^[a-z0-9]$/i.test(part)) key = part.toUpperCase()
    else if (/^f([1-9]|1\d|2[0-4])$/i.test(part)) key = part.toUpperCase()
    else if (lower === 'space') key = 'Space'
    else return { valid: false, hotkey: '', enabled: false }
  }
  if (modifiers.size === 0 || key === '') {
    return { valid: false, hotkey: '', enabled: false }
  }
  const canonical = HOTKEY_MODIFIER_ORDER.filter((modifier) => modifiers.has(modifier)).concat(key).join('+')
  return { valid: true, hotkey: canonical, enabled: true }
}

async function cleanupOldFiles(directory, maxAgeMs) {
  try {
    const entries = await fsp.readdir(directory, { withFileTypes: true })
    const cutoff = Date.now() - maxAgeMs
    for (const entry of entries) {
      if (!entry.isFile() || !/^(capture|hotkey)-[A-Za-z0-9_-]+\.(png|json|cancel)$/.test(entry.name)) continue
      const target = path.join(directory, entry.name)
      try {
        const stat = await fsp.stat(target)
        if (stat.mtimeMs < cutoff) await fsp.unlink(target)
      } catch { /* another cleanup or the active capture owns it */ }
    }
  } catch { /* an absent cache directory is fine */ }
}

function startHelper(options, helperArgs) {
  let child
  try {
    child = spawn(options.helperPath, helperArgs, {
      cwd: options.helperDir,
      windowsHide: true,
      stdio: 'ignore',
    })
  } catch (error) {
    return { child: null, done: Promise.reject(error) }
  }
  const done = new Promise((resolve, reject) => {
    let settled = false
    const timer = setTimeout(() => {
      try { child.kill() } catch { /* ignore */ }
    }, CAPTURE_TIMEOUT_MS)
    if (typeof timer.unref === 'function') timer.unref()
    const finish = (value, error) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      if (error) reject(error)
      else resolve(value)
    }
    child.once('error', (error) => finish(null, error))
    child.once('exit', (code, signal) => finish({ child, code, signal }))
  })
  return { child, done }
}

export function apply(ctx, config) {
  const instanceStartedAt = Date.now()
  const raw = config !== null && typeof config === 'object' ? config : {}
  const saveDir = normalizeDirectory(raw.saveDir, DEFAULT_SAVE_DIR)
  const tempDir = normalizeDirectory(raw.tempDir, DEFAULT_TEMP_DIR)
  const helperDir = path.dirname(HELPER_PATH)
  const helperPath = HELPER_PATH
  let active = null
  let disposed = false
  const rawHotkey = typeof raw.hotkey === 'string' ? raw.hotkey : DEFAULT_HOTKEY
  const parsedHotkey = parseHotkeyValue(rawHotkey)
  const hotkey = parsedHotkey.hotkey
  const hotkeyDir = path.join(tempDir, 'hotkey-outbox')
  const hotkeyFiles = {
    lang: path.join(tempDir, 'hotkey-lang.txt'),
    stop: path.join(tempDir, 'hotkey.stop'),
    heartbeat: path.join(tempDir, 'hotkey.heartbeat'),
    status: path.join(tempDir, 'hotkey.status'),
  }
  let hotkeyChild = null
  let heartbeatTimer = null
  let lastHotkeyStart = 0
  let hotkeyPaused = false
  let recordPauseTimer = null

  const tempFiles = (id) => ({
    image: path.join(tempDir, `capture-${id}.png`),
    result: path.join(tempDir, `capture-${id}.json`),
    cancel: path.join(tempDir, `capture-${id}.cancel`),
  })

  const removeQuietly = async (file) => {
    try { await fsp.unlink(file) } catch { /* already gone */ }
  }

  async function startHotkeyDaemon() {
    if (disposed || hotkeyPaused || hotkey === '' || process.platform !== 'win32' || !fs.existsSync(helperPath)) return
    lastHotkeyStart = Date.now()
    try {
      await fsp.mkdir(tempDir, { recursive: true })
      await fsp.mkdir(hotkeyDir, { recursive: true })
      await removeQuietly(hotkeyFiles.stop)
      await removeQuietly(hotkeyFiles.status)
      await fsp.writeFile(hotkeyFiles.lang, 'zh')
      await fsp.writeFile(hotkeyFiles.heartbeat, String(Date.now()))
      void cleanupOldFiles(hotkeyDir, ORPHAN_TEMP_AGE_MS)
      if (disposed || hotkeyPaused || hotkeyChild !== null) return
      const child = spawn(helperPath, [
        '--hotkey', hotkey,
        '--hotkey-dir', hotkeyDir,
        '--lang-file', hotkeyFiles.lang,
        '--stop-file', hotkeyFiles.stop,
        '--heartbeat-file', hotkeyFiles.heartbeat,
        '--hotkey-status-file', hotkeyFiles.status,
        '--parent-pid', String(process.pid),
      ], {
        cwd: helperDir,
        windowsHide: true,
        stdio: 'ignore',
      })
      hotkeyChild = child
      child.once('error', () => { if (hotkeyChild === child) hotkeyChild = null })
      child.once('exit', () => { if (hotkeyChild === child) hotkeyChild = null })
    } catch (error) {
      ctx.logger?.warn?.('dsh-screenshot: hotkey helper start failed: %s', error?.message ?? String(error))
    }
    if (heartbeatTimer === null && !disposed) {
      const beat = () => {
        if (disposed) return
        try { fs.writeFileSync(hotkeyFiles.heartbeat, String(Date.now())) } catch { /* best effort */ }
      }
      beat()
      heartbeatTimer = setInterval(beat, 3000)
      if (typeof heartbeatTimer.unref === 'function') heartbeatTimer.unref()
    }
  }

  async function stopHotkeyDaemon() {
    const daemon = hotkeyChild
    if (daemon === null) return
    try { await fsp.writeFile(hotkeyFiles.stop, 'stop') } catch { /* the daemon may already be gone */ }
    await new Promise((resolve) => {
      let settled = false
      const finish = () => {
        if (settled) return
        settled = true
        resolve()
      }
      daemon.once('exit', finish)
      const timer = setTimeout(finish, 4500)
      if (typeof timer.unref === 'function') timer.unref()
    })
    if (hotkeyChild === daemon) {
      try { daemon.kill() } catch { /* already gone */ }
    }
    hotkeyChild = null
  }

  async function setRecordingPause(paused) {
    if (recordPauseTimer !== null) {
      clearTimeout(recordPauseTimer)
      recordPauseTimer = null
    }
    if (paused) {
      hotkeyPaused = true
      recordPauseTimer = setTimeout(() => {
        recordPauseTimer = null
        if (!hotkeyPaused) return
        hotkeyPaused = false
        if (!disposed && hotkey !== '') void startHotkeyDaemon()
      }, RECORD_PAUSE_LIMIT_MS)
      if (typeof recordPauseTimer.unref === 'function') recordPauseTimer.unref()
      await stopHotkeyDaemon()
      return { paused: true }
    }
    hotkeyPaused = false
    if (!disposed && hotkey !== '') await startHotkeyDaemon()
    return { paused: false }
  }

  async function pollHotkey(lang) {
    const normalizedLang = lang === 'en' ? 'en' : 'zh'
    let hotkeyError = ''
    if (hotkey !== '') {
      try {
        await fsp.mkdir(tempDir, { recursive: true })
        await fsp.writeFile(hotkeyFiles.lang, normalizedLang)
      } catch { /* the daemon falls back to its previous language */ }
      if (hotkeyChild === null && !hotkeyPaused && Date.now() - lastHotkeyStart > 3000) void startHotkeyDaemon()
      if (hotkeyChild === null && !hotkeyPaused) {
        if (Date.now() - lastHotkeyStart > 4000) hotkeyError = 'error stopped'
      } else {
        try {
          const state = (await fsp.readFile(hotkeyFiles.status, 'utf8')).trim()
          if (state.startsWith('error')) hotkeyError = state
        } catch { /* registration has not been reported yet */ }
      }
    }
    let names = []
    try {
      const entries = await fsp.readdir(hotkeyDir, { withFileTypes: true })
      names = entries
        .filter((entry) => entry.isFile() && /^hotkey-[A-Za-z0-9_-]+\.json$/.test(entry.name))
        .map((entry) => entry.name)
        .sort()
    } catch { /* no captures yet */ }
    for (const name of names) {
      const jsonPath = path.join(hotkeyDir, name)
      const pngPath = jsonPath.replace(/\.json$/, '.png')
      const cancelPath = jsonPath.replace(/\.json$/, '.cancel')
      let result
      try {
        result = JSON.parse(await fsp.readFile(jsonPath, 'utf8'))
      } catch {
        continue
      }
      let event = null
      if (result.ok === true) {
        try {
          const png = await fsp.readFile(pngPath)
          if (isPng(png)) {
            event = {
              cancelled: false,
              mode: typeof result.mode === 'string' ? result.mode : 'region',
              width: Number.isInteger(result.width) ? result.width : 0,
              height: Number.isInteger(result.height) ? result.height : 0,
              windowTitle: typeof result.windowTitle === 'string' ? result.windowTitle : '',
              imageBase64: png.toString('base64'),
            }
          } else {
            event = { error: 'The hotkey screenshot returned an invalid image.' }
          }
        } catch {
          event = { error: 'The hotkey screenshot image was not written.' }
        }
      } else if (result.cancelled !== true) {
        event = { error: typeof result.error === 'string' && result.error !== '' ? result.error : 'Screenshot capture failed.' }
      }
      await removeQuietly(jsonPath)
      await removeQuietly(pngPath)
      await removeQuietly(cancelPath)
      if (event !== null) return { event, hotkeyError, hotkey }
    }
    return { event: null, hotkeyError, hotkey }
  }

  async function hotkeyRegistrationState() {
    if (hotkey === '') return 'off'
    if (process.platform !== 'win32' || !fs.existsSync(helperPath)) return 'unavailable'
    try {
      const stat = await fsp.stat(hotkeyFiles.status)
      if (stat.mtimeMs < instanceStartedAt - 50) return 'pending'
      const value = (await fsp.readFile(hotkeyFiles.status, 'utf8')).trim()
      if (value === 'ok ' + hotkey) return 'ok'
      if (value.startsWith('error')) return 'error'
    } catch { /* registration has not reported yet */ }
    if (hotkeyChild === null && Date.now() - instanceStartedAt > 4000) return 'unavailable'
    return 'pending'
  }

  async function settingsSnapshot() {
    const editor = typeof ctx.get === 'function' ? ctx.get('configEditor') : undefined
    const entry = ctx.fiber && ctx.fiber.entry ? ctx.fiber.entry : undefined
    const configurable = Boolean(entry && editor && typeof editor.edit === 'function')
    return {
      hotkey: parsedHotkey.hotkey,
      enabled: parsedHotkey.enabled,
      valid: parsedHotkey.valid,
      defaultHotkey: DEFAULT_HOTKEY,
      configurable,
      status: await hotkeyRegistrationState(),
    }
  }

  async function saveHotkey(value) {
    const parsed = parseHotkeyValue(value)
    if (!parsed.valid) {
      throw new RequestFailure(422, 'invalid-hotkey', 'Enter a shortcut with Ctrl, Alt, Shift, or Win plus a supported key.')
    }
    const editor = typeof ctx.get === 'function' ? ctx.get('configEditor') : undefined
    const entry = ctx.fiber && ctx.fiber.entry ? ctx.fiber.entry : undefined
    if (!entry || !editor || typeof editor.edit !== 'function') {
      throw new RequestFailure(503, 'settings-unavailable', 'Shortcut settings cannot be saved in this profile.')
    }
    if (parsedHotkey.valid && parsed.hotkey === parsedHotkey.hotkey) {
      return { saved: false, hotkey: parsed.hotkey }
    }
    try {
      await editor.edit(entry, (current) => ({ ...current, hotkey: parsed.hotkey }))
    } catch (error) {
      throw new RequestFailure(500, 'write-failed', error?.message ? String(error.message) : 'Could not save the shortcut.')
    }
    return { saved: true, hotkey: parsed.hotkey }
  }

  async function capture(lang) {
    if (process.platform !== 'win32') {
      throw new RequestFailure(501, 'unsupported-platform', 'Screenshot capture requires Windows.')
    }
    if (!fs.existsSync(helperPath)) {
      throw new RequestFailure(503, 'helper-missing', 'The bundled screenshot helper is missing. Reinstall the plugin.')
    }
    if (active !== null) {
      throw new RequestFailure(409, 'capture-busy', 'Another screenshot is already in progress.')
    }
    const id = randomBytes(12).toString('hex')
    const files = tempFiles(id)
    await fsp.mkdir(tempDir, { recursive: true })
    void cleanupOldFiles(tempDir, ORPHAN_TEMP_AGE_MS)

    const record = { id, files, child: null, done: null }
    active = record
    const helperArgs = [
      '--out', files.image,
      '--result', files.result,
      '--cancel-file', files.cancel,
      '--parent-pid', String(process.pid),
      '--timeout', '600',
      '--lang', lang === 'en' ? 'en' : 'zh',
    ]
    let output
    try {
      const started = startHelper({ helperPath, helperDir }, helperArgs)
      record.child = started.child
      record.done = started.done.then(() => undefined, () => undefined)
      const outcome = await started.done
      let result = null
      try {
        result = JSON.parse(await fsp.readFile(files.result, 'utf8'))
      } catch {
        result = null
      }
      if (result === null) {
        throw new RequestFailure(500, 'capture-failed', `The screenshot helper exited without a result (code ${outcome.code}).`)
      }
      if (result.cancelled === true) {
        return { cancelled: true }
      }
      if (result.ok !== true) {
        throw new RequestFailure(422, 'capture-failed', typeof result.error === 'string' && result.error !== '' ? result.error : 'Screenshot capture failed.')
      }
      let png
      try {
        png = await fsp.readFile(files.image)
      } catch {
        throw new RequestFailure(500, 'capture-failed', 'The screenshot image was not written.')
      }
      if (!isPng(png)) {
        throw new RequestFailure(500, 'capture-failed', 'The screenshot helper returned an invalid image.')
      }
      output = {
        cancelled: false,
        mode: typeof result.mode === 'string' ? result.mode : 'region',
        width: Number.isInteger(result.width) ? result.width : 0,
        height: Number.isInteger(result.height) ? result.height : 0,
        windowTitle: typeof result.windowTitle === 'string' ? result.windowTitle : '',
        imageBase64: png.toString('base64'),
      }
    } catch (error) {
      if (error instanceof RequestFailure) throw error
      throw new RequestFailure(500, 'helper-failed', `The screenshot helper could not be started: ${error?.message ?? String(error)}`)
    } finally {
      if (active === record) active = null
      await removeQuietly(files.image)
      await removeQuietly(files.result)
      await removeQuietly(files.cancel)
    }
    return output
  }

  async function saveImage(request) {
    const type = (request.headers.get('content-type') ?? '').toLowerCase()
    if (!type.startsWith('image/png')) {
      throw new RequestFailure(415, 'unsupported-image', 'Only PNG images can be saved.')
    }
    const declaredLength = Number(request.headers.get('content-length') ?? '0')
    if (Number.isFinite(declaredLength) && declaredLength > MAX_PNG_BYTES) {
      throw new RequestFailure(413, 'too-large', 'The image is larger than the 64 MB save limit.')
    }
    let buffer
    try {
      buffer = Buffer.from(await request.arrayBuffer())
    } catch {
      throw new RequestFailure(400, 'invalid-image', 'The image body could not be read.')
    }
    if (buffer.length === 0 || buffer.length > MAX_PNG_BYTES) {
      throw new RequestFailure(413, 'too-large', 'The image is empty or larger than the 64 MB save limit.')
    }
    if (!isPng(buffer)) {
      throw new RequestFailure(415, 'unsupported-image', 'The image is not a valid PNG.')
    }
    try {
      await fsp.mkdir(saveDir, { recursive: true })
    } catch (error) {
      throw new RequestFailure(500, 'write-failed', `Could not create the screenshot directory: ${error?.message ?? String(error)}`)
    }
    const stem = timestampName()
    for (let suffix = 1; suffix <= 999; suffix += 1) {
      const name = suffix === 1 ? `${stem}.png` : `${stem}_${suffix}.png`
      const target = path.join(saveDir, name)
      try {
        await fsp.writeFile(target, buffer, { flag: 'wx' })
        return { path: target, name, bytes: buffer.length }
      } catch (error) {
        if (error?.code === 'EEXIST') continue
        throw new RequestFailure(500, 'write-failed', `Could not save the screenshot: ${error?.message ?? String(error)}`)
      }
    }
    throw new RequestFailure(500, 'write-failed', 'Could not find an unused screenshot filename.')
  }

  async function reveal(request) {
    const body = await readJsonObject(request)
    const target = path.resolve(requireString(body.path, 'path', 4096))
    if (!isInside(saveDir, target)) {
      throw new RequestFailure(400, 'not-allowed', 'Only images inside the configured screenshot directory can be revealed.')
    }
    try {
      const stat = await fsp.stat(target)
      if (!stat.isFile()) throw new Error('not a file')
    } catch {
      throw new RequestFailure(404, 'not-found', 'The saved screenshot no longer exists.')
    }
    if (process.platform !== 'win32') {
      throw new RequestFailure(501, 'unsupported-platform', 'Revealing files in Explorer requires Windows.')
    }
    await new Promise((resolve, reject) => {
      let child
      try {
        child = spawn('explorer.exe', ['/select,', target], { detached: true, stdio: 'ignore', windowsHide: false })
      } catch (error) {
        reject(error)
        return
      }
      let settled = false
      const finish = (error) => {
        if (settled) return
        settled = true
        if (error) reject(error)
        else resolve()
      }
      child.once('error', (error) => finish(error))
      child.once('spawn', () => {
        try { child.unref() } catch { /* ignore */ }
        finish()
      })
    }).catch((error) => {
      throw new RequestFailure(500, 'open-failed', `Could not open Explorer: ${error?.message ?? String(error)}`)
    })
    return { path: target }
  }

  function status() {
    return {
      platform: process.platform,
      helperReady: process.platform === 'win32' && fs.existsSync(helperPath),
      saveDir,
      version: '0.3.1',
      active: active !== null,
      hotkey: hotkey,
      hotkeyActive: hotkeyChild !== null,
    }
  }

  async function route(name, request, handler) {
    try {
      const value = await handler()
      return okResponse(value)
    } catch (error) {
      if (error instanceof RequestFailure) {
        return failResponse(error.status, error.code, error.message)
      }
      ctx.logger?.warn?.('dsh-screenshot: %s route failed: %s', name, error?.stack ?? String(error))
      return failResponse(500, 'internal-error', 'The screenshot plugin hit an unexpected error.')
    }
  }

  ctx.effect(() => ctx.connection.fetch.register({
    path: `${ROUTE_BASE}/capture`,
    methods: ['POST'],
    requestBody: 'buffered',
    fetch: (request) => route('capture', request, async () => {
      const body = await readJsonObject(request)
      return capture(body.lang === 'en' ? 'en' : 'zh')
    }),
  }), 'dsh-screenshot: capture route')

  ctx.effect(() => ctx.connection.fetch.register({
    path: `${ROUTE_BASE}/save`,
    methods: ['POST'],
    requestBody: 'buffered',
    fetch: (request) => route('save', request, () => saveImage(request)),
  }), 'dsh-screenshot: save route')

  ctx.effect(() => ctx.connection.fetch.register({
    path: `${ROUTE_BASE}/reveal`,
    methods: ['POST'],
    requestBody: 'buffered',
    fetch: (request) => route('reveal', request, () => reveal(request)),
  }), 'dsh-screenshot: reveal route')

  ctx.effect(() => ctx.connection.fetch.register({
    path: `${ROUTE_BASE}/status`,
    methods: ['POST'],
    requestBody: 'buffered',
    fetch: (request) => route('status', request, async () => {
      await readJsonObject(request)
      return status()
    }),
  }), 'dsh-screenshot: status route')

  ctx.effect(() => ctx.connection.fetch.register({
    path: `${ROUTE_BASE}/poll`,
    methods: ['POST'],
    requestBody: 'buffered',
    fetch: (request) => route('poll', request, async () => {
      const body = await readJsonObject(request)
      return pollHotkey(body.lang === 'en' ? 'en' : 'zh')
    }),
  }), 'dsh-screenshot: hotkey poll route')

  ctx.effect(() => ctx.connection.fetch.register({
    path: `${ROUTE_BASE}/settings`,
    methods: ['POST'],
    requestBody: 'buffered',
    fetch: (request) => route('settings', request, async () => {
      const body = await readJsonObject(request)
      if (body.action === 'write') return saveHotkey(body.hotkey)
      if (body.action === 'record-start') return setRecordingPause(true)
      if (body.action === 'record-stop') return setRecordingPause(false)
      return settingsSnapshot()
    }),
  }), 'dsh-screenshot: shortcut settings route')

  ctx.effect(() => async () => {
    disposed = true
    if (recordPauseTimer !== null) {
      clearTimeout(recordPauseTimer)
      recordPauseTimer = null
    }
    hotkeyPaused = false
    if (heartbeatTimer !== null) {
      clearInterval(heartbeatTimer)
      heartbeatTimer = null
    }
    await stopHotkeyDaemon()
    const record = active
    if (record === null) return
    try { await fsp.writeFile(record.files.cancel, 'cancel', { flag: 'wx' }) } catch { /* helper may already be leaving */ }
    await Promise.race([record.done ?? Promise.resolve(), new Promise((resolve) => setTimeout(resolve, 5000))])
    if (active === record && record.child !== null) {
      try { record.child.kill() } catch { /* already gone */ }
    }
  }, 'dsh-screenshot: stop helper on unload')

  // Remove temp screenshots left behind by an earlier crash. The 30 minute
  // floor is longer than any live capture (helper timeout is 10 minutes), so
  // an in-flight capture in another DSH process is never disturbed.
  void cleanupOldFiles(tempDir, ORPHAN_TEMP_AGE_MS)
  if (hotkey !== '') void startHotkeyDaemon()
}
