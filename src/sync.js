import { combine } from './records.js'
import {
  MAX_BACKUP_BYTES,
  MAX_BACKUP_MB,
  buildPayload,
  parseEnvelope,
  textBytes,
  validatePayload,
} from './backup.js'
const $ = (id) => document.getElementById(id)
const en = new TextEncoder(),
  de = new TextDecoder()
const b64 = (a) => {
  let s = ''
  for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode(...a.slice(i, i + 8192))
  return btoa(s)
}
async function key(pass, salt) {
  if (pass.length < 10) throw Error('请设置至少 10 个字符的备份口令')
  const raw = await crypto.subtle.importKey('raw', en.encode(pass), 'PBKDF2', false, ['deriveKey'])
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', iterations: 600000, salt },
    raw,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  )
}
export async function vault(payload, pass, read = false, options = {}) {
  if (read) {
    const box = parseEnvelope(payload)
    if (pass.length < 10) throw Error('请设置至少 10 个字符的备份口令')
    let buf
    try {
      buf = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: box.iv },
        await key(pass, box.salt),
        box.cipher,
      )
    } catch {
      throw Error('口令错误，或备份文件已损坏')
    }
    if (buf.byteLength > MAX_BACKUP_BYTES) throw Error('备份内容超过 ' + MAX_BACKUP_MB + ' MB 上限')
    let text
    try {
      text = new TextDecoder('utf-8', { fatal: true }).decode(buf)
    } catch {
      throw Error('备份内容编码无效')
    }
    let obj
    try {
      obj = JSON.parse(text)
    } catch {
      throw Error('备份内容不是有效的 JSON')
    }
    return validatePayload(obj, options)
  }
  const iv = crypto.getRandomValues(new Uint8Array(12)),
    salt = crypto.getRandomValues(new Uint8Array(16))
  const cipher = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    await key(pass, salt),
    en.encode(JSON.stringify(payload)),
  )
  return JSON.stringify({
    format: 'why1980-v1',
    iv: b64(iv),
    salt: b64(salt),
    cipher: b64(new Uint8Array(cipher)),
  })
}

async function readLimitedText(resp) {
  const len = resp.headers.get('content-length')
  if (len && Number(len) > MAX_BACKUP_BYTES) {
    try {
      await resp.body?.cancel()
    } catch {}
    throw Error('备份文件超过 ' + MAX_BACKUP_MB + ' MB 上限')
  }
  if (!resp.body) {
    const text = await resp.text()
    if (textBytes(text) > MAX_BACKUP_BYTES) throw Error('备份文件超过 ' + MAX_BACKUP_MB + ' MB 上限')
    return text
  }
  const reader = resp.body.getReader()
  const chunks = []
  let total = 0
  try {
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      total += value.byteLength
      if (total > MAX_BACKUP_BYTES) {
        try {
          await reader.cancel()
        } catch {}
        throw Error('备份文件超过 ' + MAX_BACKUP_MB + ' MB 上限')
      }
      chunks.push(value)
    }
  } finally {
    try {
      reader.releaseLock()
    } catch {}
  }
  const merged = new Uint8Array(total)
  let at = 0
  for (const chunk of chunks) {
    merged.set(chunk, at)
    at += chunk.byteLength
  }
  const text = de.decode(merged)
  if (textBytes(text) > MAX_BACKUP_BYTES) throw Error('备份文件超过 ' + MAX_BACKUP_MB + ' MB 上限')
  return text
}

export function settingsSync({ modal, state, user, toast, esc, restore, save, readSnapshot, ids }) {
  modal(
    '同步与备份',
    '<h3>个人阅读记录</h3><p>使用相同的备份口令，在另一台设备上恢复收藏、笔记和阅读记录。书的正文不进入备份。</p><p class="hint">加密只用于导出的备份文件；本机书房记录与恢复前快照仍是明文，清除个人数据请用「我的书房 → 数据与隐私 → 清除我的书房」。</p><label>读取方式<select id="restoreMode"><option value="merge">合并记录，逐项取较新版本</option><option value="replace">完整恢复，替换当前书房</option></select></label><p class="hint">读取前自动保留一份本机快照。合并保留删除记录，旧版备份没有逐条时间，冲突的文字可在下方查看。</p><label>口令<input class="grow" type="password" autocomplete="off" id="secret" placeholder="至少 10 个字符，请妥善保管"></label><div class="flex"><button id="backup" class="main">保存加密文件</button><label class="btn">读取备份<input type="file" id="restore" accept=".json" hidden></label></div><p class="hint">备份文件使用口令加密，大小上限 ' +
      MAX_BACKUP_MB +
      ' MB。读取时会校验格式、字段类型与续读位置；口令错误、校验失败或写入失败都不会改动当前书房与恢复前快照。</p><button id="undoRestore">撤销上次恢复</button><details id="copies"><summary>查看冲突副本</summary></details><h3>自有 WebDAV 同步</h3><p class="hint">可选。填写允许本网站跨域 GET / PUT 的 HTTPS 文件地址。仅在点击时传输加密数据，密钥和登录信息不会保存。</p><label>文件<input class="grow" id="cloud" type="url" placeholder="https://…/reading.json"></label><label>用户<input class="grow" id="login" autocomplete="off"></label><label>应用密码<input class="grow" id="pass" type="password" autocomplete="off"></label><div class="flex"><button id="pull">读取远端</button><button id="push">上传当前记录</button></div><div id="syncstatus" class="note"></div>',
  )
  const fail = (err) => {
    const msg = err && err.message ? err.message : String(err)
    if ($('syncstatus')) $('syncstatus').textContent = '读取失败：' + msg
    return msg
  }
  const pass = () => $('secret').value
  const undo = $('undoRestore')
  undo.disabled = !readSnapshot()
  undo.onclick = async () => {
    try {
      const snap = readSnapshot()
      if (snap && confirm('恢复到上次导入前的本机快照？当前记录将保存为新的快照。')) {
        await restore(snap)
        if ($('syncstatus')) $('syncstatus').textContent = '已恢复到上次导入前的快照'
      } else undo.disabled = !snap
    } catch (err) {
      fail(err)
    }
  }
  const copies = $('copies')
  const entries = Object.values(state.versions)
  copies.hidden = !entries.length
  for (const { field, key, value, time } of entries) {
    const block = document.createElement('section')
    block.className = 'panel'
    block.innerHTML =
      '<small>' +
      { drafts: '草稿', memos: '笔记', errata: '勘误' }[field] +
      ' · ' +
      esc(key.split('/')[0]) +
      ' · ' +
      new Date(time).toLocaleString() +
      '</small><p>' +
      esc(value.quote) +
      '</p><textarea readonly aria-label="可复制的文字">' +
      esc(value.text) +
      '</textarea>'
    copies.append(block)
  }
  const exportJSON = () => {
    save()
    return vault(buildPayload(user, state), pass())
  }
  const merge = async (file) => {
    const selector = $('restoreMode'),
      replace = selector.value === 'replace'
    if ($('syncstatus')) $('syncstatus').textContent = '正在校验备份…'
    const src = await vault(file, pass(), true, { ids })
    if (selector !== $('restoreMode')) {
      if ($('syncstatus')) $('syncstatus').textContent = ''
      return
    }
    save()
    const source = src.state
    const combined = replace ? null : combine(state, source)
    if (combined && combined.result.last && ids && !ids.has(combined.result.last))
      throw Error('备份中的续读位置指向不存在的篇目')
    const result = replace ? source : combined.result
    const summary = replace ? '完整替换当前书房，包括设置、笔记与续读位置' : combined.summary
    if (!confirm('读取「' + src.user + '」的备份？\n' + summary + '。\n已自动预留撤销选项。')) {
      if ($('syncstatus')) $('syncstatus').textContent = ''
      return
    }
    await restore(result)
    toast(replace ? '已完整恢复书房' : summary)
    if ($('syncstatus')) $('syncstatus').textContent = replace ? '已完整恢复书房' : '已合并恢复：' + summary
  }
  $('backup').onclick = async () => {
    try {
      const s = await exportJSON(),
        url = URL.createObjectURL(new Blob([s], { type: 'application/json' }))
      const a = document.createElement('a')
      a.href = url
      a.download = '阅读备份-' + user + '.json'
      a.click()
      setTimeout(() => URL.revokeObjectURL(url), 2500)
      if ($('syncstatus')) $('syncstatus').textContent = '已生成加密备份（' + user + '）'
    } catch (err) {
      fail(err)
    }
  }
  $('restore').onchange = async (ev) => {
    const f = ev.target.files[0]
    ev.target.value = ''
    if (!f) return
    if (f.size > MAX_BACKUP_BYTES) {
      fail(Error('备份文件超过 ' + MAX_BACKUP_MB + ' MB 上限'))
      return
    }
    try {
      const text = await f.text()
      if (textBytes(text) > MAX_BACKUP_BYTES) throw Error('备份文件超过 ' + MAX_BACKUP_MB + ' MB 上限')
      await merge(text)
    } catch (err) {
      fail(err)
    }
  }
  for (const name of ['push', 'pull'])
    $(name).onclick = async () => {
      try {
        const u = new URL($('cloud').value)
        if (u.protocol !== 'https:' || u.username || u.password)
          throw Error('请使用不含登录凭据的 HTTPS 文件地址')
        const headers = {}
        if ($('login').value)
          headers.Authorization = 'Basic ' + b64(en.encode($('login').value + ':' + $('pass').value))
        const req = {
          method: 'GET',
          headers,
          credentials: 'omit',
          referrerPolicy: 'no-referrer',
          redirect: 'error',
          cache: 'no-store',
        }
        if (name === 'push') {
          if (!confirm('将当前记录加密写入 ' + u.host + '？已有备份将被本次上传替换。')) return
          req.method = 'PUT'
          req.body = await exportJSON()
        }
        const resp = await fetch(u, req)
        if (!resp.ok) throw Error('同步失败，HTTP ' + resp.status)
        if (name === 'pull') await merge(await readLimitedText(resp))
        else $('syncstatus').textContent = '上传完成　' + new Date().toLocaleString()
      } catch (err) {
        fail(err)
      }
    }
}
