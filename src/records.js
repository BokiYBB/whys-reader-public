const collections = [
  'settings',
  'memos',
  'drafts',
  'errata',
  'favs',
  'concepts',
  'words',
  'learned',
  'history',
  'progress',
  'anchors',
]
const writing = new Set(['memos', 'drafts', 'errata'])
const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b)
const keys = (a, b) => new Set([...Object.keys(a), ...Object.keys(b)])
export function prepare(s) {
  s.clocks ??= {}
  s.versions ??= {}
  s.lastTime ??= s.time
  for (const field of collections) {
    const records = (s[field] ??= {})
    const times = (s.clocks[field] ??= {})
    for (const k of Object.keys(records)) times[k] ??= s.time
  }
  return s
}
function keep(s, field, key, value, time) {
  if (!writing.has(field) || !value) return
  const id = JSON.stringify([field, key, time, value])
  s.versions[id] = { field, key, value, time }
}
function assign(s, field, k, value, time) {
  if (value === undefined) delete s[field][k]
  else s[field][k] = value
  // Keep the revision even after deletion, so an older backup cannot revive it.
  s.clocks[field][k] = time
}
export function commit(local, base, remote) {
  const now = Math.max(Date.now(), base.time + 1, remote.time + 1)
  const out = structuredClone(remote)
  for (const field of collections) {
    for (const k of keys(base[field], local[field])) {
      const value = local[field][k]
      if (equal(base[field][k], value)) continue
      if (!equal(base[field][k], remote[field][k]) && !equal(value, remote[field][k]))
        keep(out, field, k, remote[field][k], remote.clocks[field][k])
      assign(out, field, k, value, now)
    }
  }
  if (local.last !== base.last) {
    out.last = local.last
    out.lastTime = now
  }
  out.time = now
  Object.assign(local, out)
}
export function combine(local, source) {
  const result = structuredClone(local)
  Object.assign(result.versions, source.versions)
  let added = 0,
    changed = 0,
    conflicts = 0,
    removed = 0
  for (const field of collections) {
    for (const [k, t] of Object.entries(source.clocks[field])) {
      const current = local.clocks[field][k] ?? -1
      const a = local[field][k],
        b = source[field][k]
      const incoming = t > current || (t === current && b === undefined)
      if (!equal(a, b) && writing.has(field) && a && b) {
        keep(result, field, k, incoming ? a : b, incoming ? current : t)
        conflicts++
      }
      if (!incoming) continue
      if (!equal(a, b)) {
        if (b === undefined) removed++
        else if (a === undefined) added++
        else changed++
      }
      assign(result, field, k, b, t)
    }
  }
  if (source.lastTime > local.lastTime || (!source.lastTime && !local.lastTime && source.last !== '')) {
    result.last = source.last
    result.lastTime = source.lastTime
  }
  result.time = Math.max(local.time, source.time)
  return {
    result,
    summary:
      '新增 ' +
      added +
      ' 项，更新 ' +
      changed +
      ' 项，删除 ' +
      removed +
      ' 项，保留冲突副本 ' +
      conflicts +
      ' 份',
  }
}
