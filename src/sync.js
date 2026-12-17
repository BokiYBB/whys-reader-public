import { prepare, combine } from './records.js'
const $ = (id) => document.getElementById(id)
const en = new TextEncoder(),
  de = new TextDecoder()
const b64 = (a) => {
  let s = ''
  for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode(...a.slice(i, i + 8192))
  return btoa(s)
}
const decode = (s) => Uint8Array.from(atob(s), (x) => x.charCodeAt(0))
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
export async function vault(payload, pass, read = false) {
  if (read) {
    const box = JSON.parse(payload)
    if (box.format !== 'why1980-v1') throw Error('文件格式不匹配')
    const json = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: decode(box.iv) },
      await key(pass, decode(box.salt)),
      decode(box.cipher),
    )
    const obj = JSON.parse(de.decode(json))
    if (
      !obj.state ||
      !obj.state.settings ||
      !obj.state.history ||
      !obj.state.memos ||
      !obj.state.favs ||
      !obj.state.words ||
      !Number.isFinite(obj.state.time)
    )
      throw Error('备份内容不完整')
    return obj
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
export function settingsSync({ modal, state, user, toast, esc, restore, save, readSnapshot, saveSnapshot }) {
  modal(
    '同步与备份',
    '<h3>个人阅读记录</h3><p>使用相同的备份口令，在另一台设备上恢复收藏、笔记和阅读记录。书的正文不进入备份。</p><p class="hint">加密只用于导出的备份文件；本机书房记录与恢复前快照仍是明文，清除个人数据请用「我的书房 → 数据与隐私 → 清除我的书房」。</p><label>读取方式<select id="restoreMode"><option value="merge">合并记录，逐项取较新版本</option><option value="replace">完整恢复，替换当前书房</option></select></label><p class="hint">读取前自动保留一份本机快照。合并保留删除记录，旧版备份没有逐条时间，冲突的文字可在下方查看。</p><label>口令<input class="grow" type="password" autocomplete="off" id="secret" placeholder="至少 10 个字符，请妥善保管"></label><div class="flex"><button id="backup" class="main">保存加密文件</button><label class="btn">读取备份<input type="file" id="restore" accept=".json" hidden></label></div><button id="undoRestore">撤销上次恢复</button><details id="copies"><summary>查看冲突副本</summary></details><h3>自有 WebDAV 同步</h3><p class="hint">可选。填写允许本网站跨域 GET / PUT 的 HTTPS 文件地址。仅在点击时传输加密数据，密钥和登录信息不会保存。</p><label>文件<input class="grow" id="cloud" type="url" placeholder="https://…/reading.json"></label><label>用户<input class="grow" id="login" autocomplete="off"></label><label>应用密码<input class="grow" id="pass" type="password" autocomplete="off"></label><div class="flex"><button id="pull">读取远端</button><button id="push">上传当前记录</button></div><div id="syncstatus" class="note"></div>',
  )
  const pass = () => $('secret').value
  const undo = $('undoRestore')
  undo.disabled = !readSnapshot()
  undo.onclick = async () => {
    const snap = readSnapshot()
    if (snap && confirm('恢复到上次导入前的本机快照？当前记录将保存为新的快照。')) await restore(snap)
    else undo.disabled = !snap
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
    return vault({ user, state: structuredClone(state) }, pass())
  }
  const merge = async (file) => {
    const selector = $('restoreMode'),
      replace = selector.value === 'replace'
    const src = await vault(file, pass(), true)
    if (selector !== $('restoreMode')) return
    save()
    const source = prepare(src.state)
    const { result, summary } = replace
      ? { result: source, summary: '完整替换当前书房，包括设置、笔记与续读位置' }
      : combine(state, source)
    if (!confirm('读取「' + src.user + '」的备份？\n' + summary + '。\n已自动预留撤销选项。')) return
    await restore(result)
    toast(replace ? '已完整恢复书房' : summary)
  }
  $('backup').onclick = async () => {
    const s = await exportJSON(),
      url = URL.createObjectURL(new Blob([s], { type: 'application/json' }))
    const a = document.createElement('a')
    a.href = url
    a.download = '阅读备份-' + user + '.json'
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 2500)
  }
  $('restore').onchange = async (ev) => {
    const f = ev.target.files[0]
    ev.target.value = ''
    if (f) await merge(await f.text())
  }
  for (const name of ['push', 'pull'])
    $(name).onclick = async () => {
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
      if (name === 'pull') await merge(await resp.text())
      else $('syncstatus').textContent = '上传完成　' + new Date().toLocaleString()
    }
}
