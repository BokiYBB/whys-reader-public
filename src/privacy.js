// 书房个人数据的本机存储边界与清除令牌（P1-07，仅标准库/浏览器 API）。
// 个人数据键：why1980.v3 与其下的 why1980.v3.*（含状态、快照、用户名）；
// 令牌键 why1980.guard 独立于该前缀，清除时换新令牌，用来阻止旧标签页和旧快照回写。
export const APP_KEY = 'why1980.v3'
export const GUARD_KEY = 'why1980.guard'
export const TOKEN_FIELD = 'resetToken'
export const SNAPSHOT_PREFIX = APP_KEY + '.snapshot.'

export const newToken = () =>
  Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 6)

export const isPersonalKey = (key) => key === APP_KEY || key.startsWith(APP_KEY + '.')

export function personalKeys(storage = localStorage) {
  return Object.keys(storage).filter(isPersonalKey)
}

const parseObject = (raw) => {
  try {
    const obj = JSON.parse(raw)
    return obj && typeof obj === 'object' && !Array.isArray(obj) ? obj : null
  } catch {
    return null
  }
}

const isDataKey = (key) => key.startsWith(APP_KEY + '.') && key !== APP_KEY + '.user'

// 启动时读取或建立清除令牌；丢弃令牌不符的过期状态/快照；把旧版没有令牌的数据迁移到当前令牌。
// 迁移时先写回带令牌的数据再写 GUARD_KEY：若中途中断，下次启动可从数据里的令牌恢复。
export function initGuard(storage = localStorage) {
  const existing = storage.getItem(GUARD_KEY)
  const keys = Object.keys(storage).filter(isDataKey)
  const dropped = []
  if (existing) {
    for (const key of keys) {
      const obj = parseObject(storage.getItem(key))
      if (!obj) continue
      if (obj[TOKEN_FIELD] !== existing) {
        storage.removeItem(key)
        dropped.push(key)
      }
    }
    return { token: existing, dropped, migrated: [] }
  }
  let token = ''
  const objects = []
  for (const key of keys) {
    const obj = parseObject(storage.getItem(key))
    if (!obj) continue
    objects.push([key, obj])
    if (!token && typeof obj[TOKEN_FIELD] === 'string' && obj[TOKEN_FIELD]) token = obj[TOKEN_FIELD]
  }
  token = token || newToken()
  const migrated = []
  for (const [key, obj] of objects) {
    obj[TOKEN_FIELD] = token
    storage.setItem(key, JSON.stringify(obj))
    migrated.push(key)
  }
  storage.setItem(GUARD_KEY, token)
  return { token, dropped, migrated }
}

export function stripToken(value) {
  if (!value || typeof value !== 'object') return value
  const copy = structuredClone(value)
  delete copy[TOKEN_FIELD]
  return copy
}

// 清除全部个人数据：先换令牌（旧标签页之后的写入会被拒绝），再删除 why1980.v3* 键。
// 不删除 why1980.guard、why1980.offline-v*，也不触碰其他网站/应用的数据。
export function clearPersonal(storage = localStorage) {
  const token = newToken()
  storage.setItem(GUARD_KEY, token)
  for (const key of personalKeys(storage)) storage.removeItem(key)
  return token
}
