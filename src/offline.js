import { verifyBlob, hasTrustedDigest, verifyResponseBody } from '../site/ai/integrity.js'
const $ = (id) => document.getElementById(id)
const cacheName = 'why1980-reader-20261215-r8'
const space = (n) => (n / 1048576).toFixed(1) + ' MB'
const url = (path) => new URL(path, location.href).href
let active = null
let skipModelVerify = false

const modelPath = 'ai/reader.gguf'

function usableResponse(response, path) {
  return !!(
    response?.ok &&
    !response.redirected &&
    !(response.headers.get('content-type')?.includes('text/html') && !path.endsWith('.html'))
  )
}

// 模型与普通文件共用同一可信摘要；模型条目必须有 64 位 SHA-256，失败时抛出可显示的原因。
async function verifyBlobFor(path, blob, checks, onProgress) {
  if (!checks[path]) {
    if (path === modelPath) throw Error('校验清单缺少 ai/reader.gguf 条目，无法确认模型完整性。请重新运行 python src/assets.py --edition ai 刷新清单。')
    return true
  }
  const [size, sha256] = checks[path]
  if (!hasTrustedDigest({ size, sha256 })) {
    if (path === modelPath)
      throw Error('校验清单缺少模型的可信 SHA-256 摘要，无法确认完整性。请重新运行 python src/assets.py --edition ai 刷新清单。')
    return blob.size === size
  }
  try {
    await verifyBlob(blob, { size, sha256 }, { onProgress })
    return true
  } catch (e) {
    if (path !== modelPath) return false
    if (e.code === 'SIZE') throw Error('模型文件不完整或已损坏：' + e.message + ' 请重新下载完整模型。')
    if (e.code === 'DIGEST') throw Error('模型文件已损坏或被替换：' + e.message + ' 请重新下载完整模型。')
    throw e
  }
}

function modelIntegrityError(e) {
  if (e && e.code === 'SIZE') return Error('模型文件不完整或已损坏：' + e.message + ' 请重新下载完整模型。')
  if (e && e.code === 'DIGEST') return Error('模型文件已损坏或被替换：' + e.message + ' 请重新下载完整模型。')
  return e
}

function modelSpec(checks) {
  const entry = checks[modelPath]
  const size = entry?.[0],
    sha256 = entry?.[1]
  if (!hasTrustedDigest({ size, sha256 }))
    throw Error('校验清单缺少模型的可信 SHA-256 摘要，无法确认完整性。请重新运行 python src/assets.py --edition ai 刷新清单。')
  return { size, sha256 }
}

// 流式校验响应体：失败不生成 Blob；collect=true 仅在校验通过后构造 Blob 供缓存写入。
async function verifyModelResponse(response, checks, { collect = false, onProgress } = {}) {
  const spec = modelSpec(checks)
  try {
    return await verifyResponseBody(response, spec, { collect, type: 'application/octet-stream', onProgress })
  } catch (e) {
    throw modelIntegrityError(e)
  }
}

async function verifiedResponseBlob(response, path, checks, onProgress) {
  if (!usableResponse(response, path)) return null
  const blob = await response.blob()
  return (await verifyBlobFor(path, blob, checks, onProgress)) ? blob : null
}

function cachedResponse(blob, response) {
  return new Response(blob, {
    status: 200,
    statusText: 'OK',
    headers: { 'content-type': response?.headers.get('content-type') || blob.type || 'application/octet-stream' },
  })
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
    <p class="hint">校验会逐项核对文件并重新下载损坏项。本机 AI 模型会按 SHA-256 摘要核对，长度相同但内容不同的副本不会被使用。</p>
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
  const hasAI = Array.isArray(files.ai) && files.ai.includes(modelPath)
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
    let modelRejected = false
    if (hasAI && present.has(url(modelPath)) && !skipModelVerify) {
      stage.textContent = '正在校验本机模型摘要…'
      let savedOk = false,
        reason = ''
      try {
        const saved = await cache.match(url(modelPath))
        await verifyModelResponse(saved, checks, {
          onProgress: (n, total) => {
            stage.textContent = '正在校验本机模型摘要… ' + Math.floor((n * 100) / total) + '%'
          },
        })
        savedOk = true
      } catch (e) {
        reason = (e && e.message) || '本机模型校验失败'
      }
      if (!savedOk) {
        await cache.delete(url(modelPath))
        present.delete(url(modelPath))
        modelRejected = true
        stage.textContent = (reason || '本机模型校验失败') + '，已从离线缓存移除，请重新下载。'
      }
    }
    skipModelVerify = false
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
    return modelRejected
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
  const rejectedOnOpen = await scan()
  if (!active)
    stage.textContent = rejectedOnOpen
      ? '本机模型摘要不符或已损坏，已从离线缓存移除，请重新下载。'
      : '已按本机缓存核对文件数量'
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
    if (
      active ||
      !confirm(
        '清除全部离线资源？\n只删除离线缓存（书籍、书页、模型等）与离线标记；笔记、草稿、冲突副本和恢复前快照会保留。\n书房个人数据请在「我的书房 → 数据与隐私」中单独导出或清除。',
      )
    )
      return
    lock(true)
    pause.disabled = true
    for (const name of await caches.keys()) if (name.startsWith('why1980-reader-')) await caches.delete(name)
    for (const k of Object.keys(localStorage))
      if (k.startsWith('why1980.offline-v')) localStorage.removeItem(k)
    await scan()
    stage.textContent = '已清除离线资源（书房记录与快照仍保留，可在「数据与隐私」中清除）'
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
      finished = false,
      failed = false
    try {
      await navigator.serviceWorker.ready
      const cache = await caches.open(cacheName)
      present = new Set((await cache.keys()).map((r) => r.url))
      async function runner() {
        while (index < paths.length && !job.stop) {
          const path = paths[index++],
            u = url(path)
          try {
            let needFetch = true
            if (present.has(u) && !verify) needFetch = false
            else if (present.has(u) && verify) {
              const saved = await cache.match(u)
              let savedOk = false
              try {
                if (path === modelPath) {
                  await verifyModelResponse(saved, checks, {
                    onProgress: (n, total) => {
                      stage.textContent = '正在校验已缓存模型… ' + Math.floor((n * 100) / total) + '%'
                    },
                  })
                  savedOk = true
                } else {
                  savedOk = !!(await verifiedResponseBlob(saved, path, checks))
                }
              } catch (e) {
                savedOk = false
              }
              if (savedOk) needFetch = false
              else {
                await cache.delete(u)
                present.delete(u)
              }
            }
            if (needFetch) {
              if (path === modelPath) stage.textContent = '正在下载模型…'
              const r = await fetch(u + '?pack=9', { cache: 'no-store', redirect: 'error' })
              if (path === modelPath && r.status === 404)
                throw Error('模型文件缺失（ai/reader.gguf）：完整版需要该文件。请下载模型到 site/ai/reader.gguf，并重新运行 python src/assets.py --edition ai 刷新清单。')
              if (!usableResponse(r, path)) {
                await cache.delete(u)
                present.delete(u)
                if (path === modelPath)
                  throw Error('模型文件不可用（ai/reader.gguf）：请求返回 HTTP ' + r.status + ' 或非模型内容。请检查网络/登录并重新运行 python src/assets.py --edition ai 刷新清单。')
                throw Error('文件校验失败，请联网重试。' + path)
              }
              let fresh = null
              try {
                if (path === modelPath) {
                  fresh = await verifyModelResponse(r, checks, {
                    collect: true,
                    onProgress: (n, total) => {
                      stage.textContent = '正在校验模型完整性… ' + Math.floor((n * 100) / total) + '%'
                    },
                  })
                } else {
                  const blob = await r.blob()
                  fresh = (await verifyBlobFor(path, blob, checks)) ? blob : null
                }
              } catch (e) {
                fresh = null
                await cache.delete(u)
                present.delete(u)
                throw e
              }
              if (!fresh) {
                await cache.delete(u)
                present.delete(u)
                throw Error('文件校验失败，请联网重试。' + path)
              }
              await cache.put(u, cachedResponse(fresh, r))
              present.add(u)
              downloaded++
            }
            job.done++
            job.message = (verify ? '校验' : '下载') + '中 ' + job.done + ' / ' + paths.length
            job.view.update(job)
          } catch (e) {
            await cache.delete(u)
            present.delete(u)
            throw e
          }
        }
      }
      const settled = await Promise.allSettled(Array.from({ length: 4 }, runner))
      const bad = settled.find((r) => r.status === 'rejected')
      if (bad) {
        failed = true
        job.message = (bad.reason && bad.reason.message) || '下载失败，请重试。'
        toast(job.message)
        return
      }
      job.message = job.stop
        ? '已暂停，重新选择相同资源可继续'
        : (verify ? '校验完成' : '下载完成') + '，新写入 ' + downloaded + ' 项'
      finished = true
      if (hasAI && present.has(url(modelPath))) skipModelVerify = true
      if (!$('pack')) toast(job.message)
    } finally {
      active = null
      if (!finished && !failed) job.message = '下载中断，请检查网络和剩余空间后继续'
      await job.view.scan()
      job.view.update(job)
    }
  }
  buttons[0].onclick = () => install(false)
  buttons[1].onclick = () => install(true)
}
