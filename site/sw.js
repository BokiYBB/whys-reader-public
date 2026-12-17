// 2026-12-17（P1-10）：补充术语/对读来源署名与数据元数据后刷新离线外壳；缓存名保持不变，避免重新下载离线资源。
// 2026-12-17（P1-09）：补充第三方许可通知与物料表后刷新离线外壳；缓存名保持不变，避免重新下载离线资源。
// 2026-12-17（P1-08）：备份读取校验与事务恢复更新后刷新离线外壳；缓存名保持不变，避免重新下载离线资源。
// 2026-12-17（P1-07）：前端更新数据与隐私面板后刷新离线外壳；缓存名保持不变，避免重新下载离线资源。
const name = 'why1980-reader-20261215-r8',
  base = new URL(self.registration.scope)
// The books and models are unchanged. Update an existing offline shell atomically.
self.addEventListener('install', (event) =>
  event.waitUntil(
    (async () => {
      const disk = await caches.open(name)
      if (await disk.match(new URL('index.html', base))) {
        const files = [
          'app.js',
          'style.css',
          's/worker.js',
          'assets.json',
          'sizes.json',
          'checks.json',
          'reader-9.html',
          'body-index.json',
          'vol/10.json',
          ...((await disk.match(new URL('s/passages.i8', base))) ? ['s/passages.i8', 's/refs.json'] : []),
          'reader-7.html',
          'index.html',
          'reader-8.html',
        ]
        const requests = files.map(
          (file) => new Request(new URL(file, base), { cache: 'reload', redirect: 'error' }),
        )
        await disk.addAll(requests)
      }
      await self.skipWaiting()
    })(),
  ),
)
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()))
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url)
  if (
    u.origin !== base.origin ||
    !u.pathname.startsWith(base.pathname) ||
    e.request.method !== 'GET' ||
    u.search === '?pack=9'
  )
    return
  if (/^\?rev=[89]$/.test(u.search)) u.search = ''
  if (
    u.pathname === base.pathname ||
    ['index.html', 'reader-7.html', 'reader-8.html', 'reader-9.html'].some(
      (file) => u.pathname === base.pathname + file,
    )
  ) {
    u.search = ''
    u.pathname = base.pathname + 'index.html'
  }
  e.respondWith(
    (async () => {
      const disk = await caches.open(name)
      let saved = await disk.match(u.href)
      if (!saved && u.pathname.endsWith('.jpg') && (await caches.has('why1980-reader-20261214-r3'))) {
        const older = await caches.open('why1980-reader-20261214-r3')
        saved = await older.match(u.href)
      }
      if (saved) {
        const range = e.request.headers.get('range')
        if (range) {
          const match = /^bytes=(\d*)-(\d*)$/.exec(range)
          if (!match) return fetch(e.request)
          const data = await saved.blob()
          const start = match[1] ? Number(match[1]) : Math.max(0, data.size - Number(match[2]))
          const end = match[1] && match[2] ? Math.min(data.size - 1, Number(match[2])) : data.size - 1
          if (start > end)
            return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + data.size } })
          return new Response(data.slice(start, end + 1), {
            status: 206,
            headers: {
              'Accept-Ranges': 'bytes',
              'Content-Type': data.type,
              'Content-Length': String(end - start + 1),
              'Content-Range': 'bytes ' + start + '-' + end + '/' + data.size,
            },
          })
        }
        if (e.request.mode !== 'navigate' || u.pathname.endsWith('.pdf') || u.pathname.endsWith('.epub'))
          return saved
        try {
          return await fetch(e.request)
        } catch (error) {
          console.info('使用已下载的书页', error)
          return saved
        }
      }
      return fetch(e.request)
    })(),
  )
})
