const $ = (id) => document.getElementById(id)
const cacheName = 'why1980-reader-20261215-r8'
const space = (n) => (n / 1048576).toFixed(1) + ' MB'
const url = (path) => new URL(path, location.href).href
let active = null
async function valid(response, path, checks) {
  if (
    !response?.ok ||
    response.redirected ||
    (response.headers.get('content-type')?.includes('text/html') && !path.endsWith('.html'))
  )
    return false
  if (!checks[path]) return true
  const [size, sha] = checks[path]
  if (!sha) return Number(response.headers.get('content-length')) === size
  const bytes = await response.clone().arrayBuffer()
  if (bytes.byteLength !== size) return false
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest), (x) => x.toString(16).padStart(2, '0')).join('') === sha
}
export async function offline({ modal, books, cur, fmt, toast }) {
  const options = books.map((_, i) => '<option value="' + i + '">' + fmt(i) + '</option>').join('')
  modal(
    '离线管理',
    `
    <p>各册共用正文。原书页、PDF 和 EPUB 可分别下载。请在外出前用同一浏览器检查。</p>
    <div class="warm hint">本机副本在退出登录后仍会保留。共享设备请勿下载。iPhone 可先添加到主屏幕，再在应用内下载。</div>
    <select id="pack" aria-label="选择资源">${options}<option value="all">全套 ${books.length} 册</option><option value="core">仅全书正文</option><option value="semantic">语义检索模型</option></select>
    <div id="formats" class="flex"><label><input type="checkbox" value="pages" checked>原书页和插图</label><label><input type="checkbox" value="pdf">PDF</label><label><input type="checkbox" value="epub">EPUB</label></div>
    <p id="usage" class="hint"></p>
    <div class="flex"><button class="main" id="install" disabled>下载或补齐</button><button id="verify" disabled>校验并修复</button><button id="pause" disabled>暂停</button></div>
    <progress id="pct" style="width:100%" value="0"></progress>
    <div role="status" id="storage" class="hint">正在检查本机文件…</div>
    <div id="inventory"></div>
    <p class="hint">校验会逐项核对文件并重新下载损坏项。</p>
    <div class="flex"><button id="removeOne" disabled>移除所选资源</button><button id="erase" disabled>清除全部离线资源</button></div>`,
  )
  const pack = $('pack'),
    formats = $('formats'),
    stage = $('storage'),
    progress = $('pct'),
    usage = $('usage'),
    inventory = $('inventory')
  const inputs = [...formats.querySelectorAll('input')]
  pack.value = active?.pack ?? String(cur.v)
  if (active) for (const input of inputs) input.checked = active.formats.includes(input.value)
  const buttons = ['install', 'verify', 'removeOne', 'erase'].map($)
  const pause = $('pause')
  const volume = () => !['core', 'semantic', 'ai'].includes(pack.value)
  function lock(busy) {
    for (const el of [pack, ...inputs, ...buttons]) el.disabled = busy
    pause.disabled = !busy
    buttons[2].disabled = busy || pack.value === 'core'
  }
  lock(true)
  pause.disabled = true
  pause.onclick = () => {
    if (active) {
      active.stop = true
      stage.textContent = '正在暂停…'
    }
  }
  const [files, sizes, checks] = await Promise.all(
    ['assets', 'sizes', 'checks'].map(async (name) => {
      const r = await fetch(name + '.json?rev=9')
      if (!r.ok || r.redirected) throw Error('请联网并登录后读取离线清单')
      return r.json()
    }),
  )
  const hasAI = Array.isArray(files.ai) && files.ai.includes('ai/reader.gguf')
  if (hasAI) {
    const aiOption = document.createElement('option')
    aiOption.value = 'ai'
    aiOption.textContent = '本机 AI 讲解'
    pack.appendChild(aiOption)
    if (active?.pack === 'ai') pack.value = 'ai'
  }
  const selected = () => inputs.filter((x) => x.checked).map((x) => x.value)
  function groups() {
    if (!volume()) return pack.value === 'core' ? [] : [pack.value]
    const ids = pack.value === 'all' ? books.map((_, i) => i) : [pack.value]
    return ids.flatMap((i) => selected().map((t) => (t === 'pages' ? String(i) : t + i)))
  }
  let present
  const count = (k) => files[k].filter((p) => present.has(url(p))).length
  function show() {
    formats.hidden = !volume()
    const keys = ['core', ...groups()]
    const missing = keys.reduce((n, k) => n + files[k].length - count(k), 0)
    usage.textContent =
      '所选合计 ' + space(keys.reduce((n, k) => n + sizes[k], 0)) + '，缺少 ' + missing + ' 个文件'
    lock(!!active)
    if (volume() && !selected().length) buttons[0].disabled = buttons[1].disabled = buttons[2].disabled = true
  }
  async function scan() {
    const cache = await caches.open(cacheName)
    present = new Set((await cache.keys()).map((r) => r.url))
    const label = (k) =>
      ({ core: '共用正文', semantic: '语义检索', ai: '讲解模型' })[k] ||
      fmt(Number(k.replace(/^pdf|^epub/, ''))) +
        ' ' +
        (k.startsWith('pdf') ? 'PDF' : k.startsWith('epub') ? 'EPUB' : '原书页')
    const lines = []
    let used = 0
    for (const [k, paths] of Object.entries(files)) {
      const n = count(k)
      if (!n) continue
      for (const path of paths) if (present.has(url(path))) used += checks[path]?.[0] ?? 0
      lines.push(label(k) + ' · ' + (n === paths.length ? '齐全' : '缺 ' + (paths.length - n) + ' 项'))
    }
    const estimate = await navigator.storage?.estimate()
    const free = estimate ? '，可用约 ' + space(estimate.quota - estimate.usage) : ''
    inventory.innerHTML = lines.length
      ? '<details open><summary>本机资源约 ' +
        space(used) +
        free +
        '</summary>' +
        lines.join('<br>') +
        '</details>'
      : '暂无离线资源' + free
    show()
  }
  function update(job) {
    progress.max = job.total
    progress.value = job.done
    stage.textContent = job.message
  }
  const view = { scan, update }
  if (active) {
    active.view = view
    update(active)
  }
  await scan()
  if (!active) stage.textContent = '已按本机缓存核对文件数量'
  pack.onchange = formats.onchange = show
  buttons[2].onclick = async () => {
    if (active || !confirm('移除所选资源？共用正文与阅读记录保留。')) return
    lock(true)
    pause.disabled = true
    const cache = await caches.open(cacheName)
    for (const k of groups()) for (const path of files[k]) await cache.delete(url(path))
    await scan()
    stage.textContent = '已移除所选资源'
  }
  buttons[3].onclick = async () => {
    if (active || !confirm('清除离线资源？书房记录及快照会保留。')) return
    lock(true)
    pause.disabled = true
    for (const name of await caches.keys()) if (name.startsWith('why1980-reader-')) await caches.delete(name)
    for (const k of Object.keys(localStorage))
      if (k.startsWith('why1980.offline-v')) localStorage.removeItem(k)
    await scan()
    stage.textContent = '已清除离线资源'
  }
  async function install(verify) {
    if (active) return toast('已有任务在运行')
    if (!navigator.serviceWorker) throw Error('请在 HTTPS 环境中下载')
    const paths = ['core', ...groups()].flatMap((k) => files[k])
    const job = (active = {
      view,
      pack: pack.value,
      formats: selected(),
      done: 0,
      total: paths.length,
      message: '准备下载…',
      stop: false,
    })
    lock(true)
    update(job)
    let index = 0,
      downloaded = 0,
      finished = false
    const failed = []
    try {
      await navigator.serviceWorker.ready
      const cache = await caches.open(cacheName)
      present = new Set((await cache.keys()).map((r) => r.url))
      async function runner() {
        while (index < paths.length && !job.stop) {
          const path = paths[index++],
            u = url(path)
          failed.push(path)
          if (!present.has(u) || (verify && !(await valid(await cache.match(u), path, checks)))) {
            const r = await fetch(u + '?pack=9', { cache: 'no-store', redirect: 'error' })
            if (path === 'ai/reader.gguf' && r.status === 404)
              throw Error('模型文件缺失（ai/reader.gguf）：完整版需要该文件。请下载模型到 site/ai/reader.gguf，并重新运行 python src/assets.py --edition ai 刷新清单。')
            if (!(await valid(r, path, checks))) {
              if (path === 'ai/reader.gguf') {
                const [size] = checks[path] || []
                const got = r.headers.get('content-length')
                if (r.ok && !String(r.headers.get('content-type') || '').includes('html'))
                  throw Error('模型文件不完整或已损坏：ai/reader.gguf 应为 ' + size + ' 字节，实际 ' + (got ?? '未知') + ' 字节。请重新下载。')
                throw Error('模型文件不可用（ai/reader.gguf）：请求返回 HTTP ' + r.status + ' 或非模型内容。请检查网络/登录并重新运行 python src/assets.py --edition ai 刷新清单。')
              }
              throw Error('文件校验失败，请联网重试。' + path)
            }
            await cache.put(u, r)
            downloaded++
          }
          failed.splice(failed.indexOf(path), 1)
          job.message = (verify ? '校验' : '下载') + '中 ' + ++job.done + ' / ' + paths.length
          job.view.update(job)
        }
      }
      const settled = await Promise.allSettled(Array.from({ length: 4 }, runner))
      const bad = settled.find((r) => r.status === 'rejected')
      if (bad) {
        job.message = (bad.reason && bad.reason.message) || '下载失败，请重试。'
        toast(job.message)
        return
      }
      job.message = job.stop
        ? '已暂停，重新选择相同资源可继续'
        : (verify ? '校验完成' : '下载完成') + '，新写入 ' + downloaded + ' 项'
      finished = true
      if (!$('pack')) toast(job.message)
    } finally {
      active = null
      if (!finished && !failed.length) job.message = '下载中断，请检查网络和剩余空间后继续'
      await job.view.scan()
      job.view.update(job)
    }
  }
  buttons[0].onclick = () => install(false)
  buttons[1].onclick = () => install(true)
}
