// P1-08 备份读取校验（纯 JS，无 DOM）。
// 保留现有 AES-GCM / PBKDF2 信封格式 why1980-v1；加密 payload 增加版本标记。
// 读取时限制大小、校验结构/类型/范围与业务引用，返回规范化后的候选状态；
// 任何校验失败都抛错，调用方不得修改当前书房与恢复前快照。
import { prepare } from './records.js'

export const MAX_BACKUP_BYTES = 16 * 1024 * 1024
export const MAX_BACKUP_MB = 16
export const ENVELOPE_FORMAT = 'why1980-v1'
export const PAYLOAD_VERSION = 2
export const PAYLOAD_KIND = 'why1980-backup'
const TOKEN_FIELD = 'resetToken'

const MAX_TEXT = 2000000
const MAX_KEY = 300
const MAX_ENTRIES = 200000

const encoder = new TextEncoder()
const isPlain = (v) => v !== null && typeof v === 'object' && !Array.isArray(v)
const own = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key)
const fail = (message) => {
  throw Error(message)
}

export const textBytes = (text) => encoder.encode(text).byteLength

const BOOL_SETTINGS = ['guide', 'terms', 'correction', 'science', 'history', 'related', 'night', 'classic', 'printNotes']
const NUM_SETTINGS = { size: [12, 60, true], line: [1, 4, false], zoom: [60, 215, true], pinyin: [0, 3, true], notes: [0, 2, true] }
const LAYOUTS = ['flow', 'page', 'compare']
const COLLECTIONS = ['settings', 'memos', 'drafts', 'errata', 'favs', 'concepts', 'words', 'learned', 'history', 'progress', 'anchors']
const WRITING = ['memos', 'drafts', 'errata']

function fromB64(text, what) {
  if (typeof text !== 'string' || !text || text.length % 4 !== 0 || text.length > MAX_BACKUP_BYTES * 2)
    fail('备份文件格式无效（' + what + '编码）')
  const pad = text.endsWith('==') ? 2 : text.endsWith('=') ? 1 : 0
  const bodyLen = text.length - pad
  for (let i = 0; i < bodyLen; i++) {
    const c = text.charCodeAt(i)
    const ok =
      (c >= 65 && c <= 90) || (c >= 97 && c <= 122) || (c >= 48 && c <= 57) || c === 43 || c === 47
    if (!ok) fail('备份文件格式无效（' + what + '编码）')
  }
  try {
    const bin = atob(text)
    const out = new Uint8Array(bin.length)
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
    return out
  } catch {
    fail('备份文件格式无效（' + what + '编码）')
  }
}

// 校验加密信封本身：JSON、format、base64、iv/salt/cipher 长度与总大小。
export function parseEnvelope(text) {
  if (typeof text !== 'string' || !text) fail('备份文件内容为空')
  if (textBytes(text) > MAX_BACKUP_BYTES) fail('备份文件超过 ' + MAX_BACKUP_MB + ' MB 上限')
  let box
  try {
    box = JSON.parse(text)
  } catch {
    fail('备份文件不是有效的 JSON')
  }
  if (!isPlain(box)) fail('备份文件格式无效')
  for (const key of Object.keys(box))
    if (!['format', 'iv', 'salt', 'cipher'].includes(key)) fail('备份文件包含未知字段：' + key.slice(0, 30))
  if (box.format !== ENVELOPE_FORMAT) fail('文件格式不匹配')
  const iv = fromB64(box.iv, 'iv')
  const salt = fromB64(box.salt, 'salt')
  const cipher = fromB64(box.cipher, '密文')
  if (iv.length !== 12) fail('备份文件格式无效（iv 长度）')
  if (salt.length !== 16) fail('备份文件格式无效（salt 长度）')
  if (cipher.length < 17) fail('备份文件格式无效（密文长度）')
  return { iv, salt, cipher }
}

function makeBudget() {
  let total = 0
  return (count) => {
    total += count
    if (total > MAX_ENTRIES) fail('备份条目数量超出上限')
  }
}

function validKey(key, where) {
  if (typeof key !== 'string' || !key || key.length > MAX_KEY || /[\u0000-\u001f]/.test(key))
    fail('备份中的' + where + '键名无效')
  return key
}

function validateSettings(value) {
  if (!isPlain(value)) fail('备份中的阅读设置格式无效')
  const out = {}
  for (const key of Object.keys(value)) {
    const v = value[key]
    if (BOOL_SETTINGS.includes(key)) {
      if (typeof v !== 'boolean') fail('备份中的阅读设置 "' + key + '" 应为布尔值')
      out[key] = v
    } else if (key === 'layout') {
      if (typeof v !== 'string' || !LAYOUTS.includes(v)) fail('备份中的版式设置无效')
      out[key] = v
    } else if (own(NUM_SETTINGS, key)) {
      const [min, max, int] = NUM_SETTINGS[key]
      if (typeof v !== 'number' || !Number.isFinite(v) || (int && !Number.isInteger(v)) || v < min || v > max)
        fail('备份中的阅读设置 "' + key + '" 数值无效或超出范围')
      out[key] = v
    } else fail('备份包含未知的阅读设置项：' + String(key).slice(0, 30))
  }
  return out
}

function validRange(value, where) {
  if (value === undefined || value === null) return null
  if (!isPlain(value)) fail('备份中的' + where + '范围格式无效')
  for (const key of Object.keys(value))
    if (!['start', 'end'].includes(key)) fail('备份中的' + where + '范围包含未知字段')
  const { start, end } = value
  if (!Number.isInteger(start) || !Number.isInteger(end) || start < 0 || end < start || end > MAX_TEXT)
    fail('备份中的' + where + '范围无效')
  return { start, end }
}

function validateRecord(value, where) {
  if (!isPlain(value)) fail('备份中的' + where + '格式无效')
  for (const key of Object.keys(value))
    if (!['text', 'quote', 'range'].includes(key)) fail('备份中的' + where + '包含未知字段')
  if (typeof value.text !== 'string' || value.text.length > MAX_TEXT) fail('备份中的' + where + '文字内容无效或过长')
  if (typeof value.quote !== 'string' || value.quote.length > MAX_TEXT) fail('备份中的' + where + '引文内容无效或过长')
  const out = { text: value.text, quote: value.quote }
  const range = validRange(value.range, where)
  if (range) out.range = range
  else if (own(value, 'range')) out.range = null
  return out
}

function mapTimestamps(value, where, budget) {
  if (!isPlain(value)) fail('备份中的' + where + '格式无效')
  const entries = Object.entries(value)
  budget(entries.length)
  const out = {}
  for (const [key, v] of entries) {
    validKey(key, where)
    if (typeof v !== 'number' || !Number.isFinite(v) || v < 0 || v > Number.MAX_SAFE_INTEGER)
      fail('备份中的' + where + '记录值无效')
    out[key] = v
  }
  return out
}

function mapText(value, where, budget) {
  if (!isPlain(value)) fail('备份中的' + where + '格式无效')
  const entries = Object.entries(value)
  budget(entries.length)
  const out = {}
  for (const [key, v] of entries) {
    validKey(key, where)
    if (typeof v !== 'string' || v.length > 1000) fail('备份中的' + where + '记录值无效')
    out[key] = v
  }
  return out
}

function mapRecords(value, where, budget) {
  if (!isPlain(value)) fail('备份中的' + where + '格式无效')
  const entries = Object.entries(value)
  budget(entries.length)
  const out = {}
  for (const [key, v] of entries) {
    validKey(key, where)
    if (!key.includes('/')) fail('备份中的' + where + '键名无效')
    out[key] = validateRecord(v, where)
  }
  return out
}

function mapAnchors(value, budget) {
  if (!isPlain(value)) fail('备份中的阅读位置格式无效')
  const entries = Object.entries(value)
  budget(entries.length)
  const out = {}
  for (const [key, v] of entries) {
    validKey(key, '阅读位置')
    if (!isPlain(v)) fail('备份中的阅读位置格式无效')
    for (const field of Object.keys(v))
      if (!['y', 'layout', 'node', 'offset'].includes(field)) fail('备份中的阅读位置包含未知字段')
    const { y, layout, node, offset } = v
    if (typeof y !== 'number' || !Number.isFinite(y) || y < 0) fail('备份中的阅读位置数值无效')
    if (layout !== undefined && (typeof layout !== 'string' || !LAYOUTS.includes(layout)))
      fail('备份中的阅读位置版式无效')
    if (node !== undefined && node !== null && (typeof node !== 'string' || node.length > 2000))
      fail('备份中的阅读位置节点无效')
    if (offset !== undefined && (typeof offset !== 'number' || !Number.isFinite(offset)))
      fail('备份中的阅读位置偏移无效')
    const item = { y }
    if (layout !== undefined) item.layout = layout
    if (node !== undefined) item.node = node
    if (offset !== undefined) item.offset = offset
    out[key] = item
  }
  return out
}

function mapVersions(value, budget) {
  if (!isPlain(value)) fail('备份中的冲突副本格式无效')
  const entries = Object.entries(value)
  budget(entries.length)
  const out = {}
  for (const [id, v] of entries) {
    if (typeof id !== 'string' || !id || id.length > MAX_TEXT + 1000) fail('备份中的冲突副本键名无效')
    if (!isPlain(v)) fail('备份中的冲突副本格式无效')
    for (const field of Object.keys(v))
      if (!['field', 'key', 'value', 'time'].includes(field)) fail('备份中的冲突副本包含未知字段')
    if (!WRITING.includes(v.field)) fail('备份中的冲突副本类型无效')
    validKey(v.key, '冲突副本')
    if (!v.key.includes('/')) fail('备份中的冲突副本键名无效')
    if (typeof v.time !== 'number' || !Number.isFinite(v.time) || v.time < 0)
      fail('备份中的冲突副本时间无效')
    out[id] = { field: v.field, key: v.key, value: validateRecord(v.value, '冲突副本'), time: v.time }
  }
  return out
}

function mapClocks(value, budget) {
  if (!isPlain(value)) fail('备份中的修改时间格式无效')
  const out = {}
  for (const field of Object.keys(value)) {
    if (!COLLECTIONS.includes(field)) fail('备份中的修改时间包含未知集合')
    out[field] = mapTimestamps(value[field], '修改时间', budget)
  }
  return out
}

// 校验并规范化单个书房状态；ids 为当前内容包的篇目 id 集合。
export function validateState(input, { ids, checkLast = true, allowToken = false, strict = false } = {}) {
  if (!isPlain(input)) fail('备份中的书房状态格式无效')
  const allowed = [
    'settings',
    'favs',
    'words',
    'memos',
    'drafts',
    'errata',
    'concepts',
    'learned',
    'history',
    'progress',
    'anchors',
    'versions',
    'clocks',
    'last',
    'time',
    'lastTime',
  ]
  for (const key of Object.keys(input)) {
    if (key === TOKEN_FIELD && allowToken) {
      if (typeof input[key] !== 'string') fail('备份中的清除令牌格式无效')
      continue
    }
    if (!allowed.includes(key)) fail('备份中的书房状态包含未知字段：' + String(key).slice(0, 30))
  }
  const required = ['settings', 'favs', 'words', 'memos', 'history', 'last', 'time']
  if (strict) required.push('drafts', 'errata', 'concepts', 'learned', 'progress', 'anchors', 'versions', 'clocks', 'lastTime')
  for (const key of required) if (!own(input, key)) fail('备份内容不完整：缺少 ' + key)
  if (typeof input.time !== 'number' || !Number.isFinite(input.time) || input.time < 0 || input.time > Number.MAX_SAFE_INTEGER)
    fail('备份中的记录时间无效')
  const lastTime = input.lastTime === undefined ? input.time : input.lastTime
  if (typeof lastTime !== 'number' || !Number.isFinite(lastTime) || lastTime < 0 || lastTime > Number.MAX_SAFE_INTEGER)
    fail('备份中的记录时间无效')
  if (typeof input.last !== 'string' || input.last.length > MAX_KEY) fail('备份中的续读位置格式无效')
  if (checkLast && input.last && ids && !ids.has(input.last)) fail('备份中的续读位置指向不存在的篇目')

  const budget = makeBudget()
  const state = {
    settings: validateSettings(input.settings),
    favs: mapTimestamps(input.favs, '收藏', budget),
    words: mapText(input.words, '生字本', budget),
    memos: mapRecords(input.memos, '笔记', budget),
    drafts: input.drafts === undefined ? {} : mapRecords(input.drafts, '草稿', budget),
    errata: input.errata === undefined ? {} : mapRecords(input.errata, '勘误', budget),
    concepts: input.concepts === undefined ? {} : mapTimestamps(input.concepts, '收藏概念', budget),
    learned: input.learned === undefined ? {} : mapText(input.learned, '识字记录', budget),
    history: mapTimestamps(input.history, '阅读足迹', budget),
    progress: input.progress === undefined ? {} : mapTimestamps(input.progress, '阅读进度', budget),
    anchors: input.anchors === undefined ? {} : mapAnchors(input.anchors, budget),
    versions: input.versions === undefined ? {} : mapVersions(input.versions, budget),
    clocks: input.clocks === undefined ? {} : mapClocks(input.clocks, budget),
    last: input.last,
    time: input.time,
    lastTime,
  }
  return prepare(state)
}

// 校验解密后的 payload：兼容无 version 的旧版 {user,state}，新版本为 {version:2,kind,exportedAt,user,state}。
export function validatePayload(obj, { ids } = {}) {
  if (!isPlain(obj)) fail('备份内容结构无效')
  let version = 1
  if (own(obj, 'version')) {
    if (obj.version !== PAYLOAD_VERSION) fail('备份版本不受支持')
    version = PAYLOAD_VERSION
  }
  const allowed = version === 2 ? ['version', 'kind', 'exportedAt', 'user', 'state'] : ['user', 'state']
  for (const key of Object.keys(obj))
    if (!allowed.includes(key)) fail('备份内容包含未知字段：' + String(key).slice(0, 30))
  if (version === 2) {
    if (obj.kind !== PAYLOAD_KIND) fail('备份内容格式无效')
    if (typeof obj.exportedAt !== 'string' || obj.exportedAt.length > 40) fail('备份导出时间无效')
  }
  if (typeof obj.user !== 'string' || !obj.user.trim() || obj.user.length > 80) fail('备份中的书房名称无效')
  if (!isPlain(obj.state)) fail('备份中的书房状态格式无效')
  if (version === 2 && own(obj.state, TOKEN_FIELD)) fail('备份内容包含本机清除令牌')
  const state = validateState(obj.state, {
    ids,
    allowToken: version === 1,
    strict: version === 2,
    checkLast: true,
  })
  return { version, user: obj.user, state }
}

// 生成新版本备份 payload：剥离本机清除令牌并加版本标记。
export function buildPayload(user, state) {
  if (typeof user !== 'string' || !user.trim() || user.length > 80) fail('书房名称无效')
  if (!isPlain(state)) fail('书房状态无效')
  const clean = structuredClone(state)
  delete clean[TOKEN_FIELD]
  return {
    version: PAYLOAD_VERSION,
    kind: PAYLOAD_KIND,
    exportedAt: new Date().toISOString(),
    user,
    state: clean,
  }
}
