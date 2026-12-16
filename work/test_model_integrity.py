"""P1-05 模型完整性验收：真实 1.06GB 模型字节 + 本地可切换故障服务 + 浏览器真实哈希。

用法：python work/test_model_integrity.py
- 本脚本自行启动 127.0.0.1 临时 HTTP 服务（读取 site/ 与 site/ai/reader.gguf），不访问外网。
- 故障模式在传输中翻转模型中间 1 字节，长度不变、GGUF 头仍有效；不额外复制 1GB 文件。
- 直接加载路径替换 Wllama.prototype.loadModel 为记录调用的假实现（真实 runtime.js 模块），验证异常副本不会传给引擎。
- 使用独立持久化 Chromium 配置目录（临时目录，结束后清理），与真实浏览器的 Cache Storage 配额一致。
"""
import asyncio, functools, hashlib, http.server, json, os, re, shutil, sys, tempfile, threading, time
from pathlib import Path
from urllib.parse import urlparse
from playwright.async_api import async_playwright

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / 'site'
MODEL = SITE / 'ai' / 'reader.gguf'
CACHE = 'why1980-reader-20261215-r8'
CHUNK = 1024 * 1024
assert MODEL.is_file(), '需要本地 site/ai/reader.gguf 才能实测'



class ModelHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def _model_headers(self):
        mode = self.server.mode
        with self.server.lock:
            self.server.counts[mode] = self.server.counts.get(mode, 0) + 1
        return mode

    def do_HEAD(self):
        if urlparse(self.path).path == '/ai/reader.gguf':
            mode = self._model_headers()
            if mode == 'missing':
                self.send_error(404)
                return
            self.send_response(200)
            self.send_header('Content-Type', 'application/octet-stream')
            self.send_header('Content-Length', str(MODEL.stat().st_size))
            self.end_headers()
            return
        return super().do_HEAD()

    def do_GET(self):
        if urlparse(self.path).path != '/ai/reader.gguf':
            return super().do_GET()
        mode = self._model_headers()
        if mode == 'missing':
            self.send_error(404)
            return
        size = MODEL.stat().st_size
        target = size // 2 if mode == 'bad' else -1
        self.send_response(200)
        self.send_header('Content-Type', 'application/octet-stream')
        self.send_header('Content-Length', str(size))
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        try:
            with open(MODEL, 'rb') as fh:
                offset = 0
                while True:
                    chunk = fh.read(CHUNK)
                    if not chunk:
                        break
                    if target >= offset and target < offset + len(chunk):
                        buf = bytearray(chunk)
                        buf[target - offset] ^= 0xFF
                        chunk = bytes(buf)
                    self.wfile.write(chunk)
                    offset += len(chunk)
        except (BrokenPipeError, ConnectionAbortedError, ConnectionResetError):
            pass


class Server(http.server.ThreadingHTTPServer):
    daemon_threads = True
    allow_reuse_address = True

    def reset_counts(self):
        with self.lock:
            self.counts = {'good': 0, 'bad': 0, 'missing': 0}

    def model_requests(self):
        with self.lock:
            return sum(self.counts.values())


results = []


def ok(name, cond, detail=''):
    results.append((name, bool(cond), detail))
    print(('PASS ' if cond else 'FAIL ') + name + (' :: ' + str(detail) if detail != '' else ''), flush=True)


def start_server():
    # 固定使用安全端口范围（避开浏览器 blocked ports 与 18890/18859 验收端口）
    last = None
    for port in range(19000, 19100):
        try:
            srv = Server(('127.0.0.1', port), functools.partial(ModelHandler, directory=str(SITE)))
            break
        except OSError as e:
            last = e
    else:
        raise last
    srv.lock = threading.Lock()
    srv.mode = 'good'
    srv.reset_counts()
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, f'http://127.0.0.1:{srv.server_address[1]}/'


async def wait_stage(pg, needle, timeout=90000):
    await pg.wait_for_function(
        "(needle) => (document.getElementById('storage')?.textContent || '').includes(needle)",
        arg=needle,
        timeout=timeout,
    )


async def close_popup(pg):
    if await pg.locator('#popup[open]').count():
        await pg.evaluate("document.getElementById('popup').close()")
        await pg.wait_for_timeout(200)


async def open_offline(pg):
    if not await pg.locator('#pack').count():
        await pg.locator('button[data-act="shelf"]').first.click()
        await pg.wait_for_timeout(250)
        await pg.locator('button[data-act="offline"]').first.click()
    await pg.wait_for_selector('#pack option[value="ai"]', state='attached', timeout=20000)
    await pg.select_option('#pack', 'ai')
    await pg.wait_for_function(
        """() => {
          const s = document.getElementById('storage')?.textContent || ''
          const b = document.getElementById('install')
          return s && !s.includes('正在检查') && !s.includes('正在校验') && b && !b.disabled
        }""",
        timeout=90000,
    )


async def read_cache_model(pg):
    return await pg.evaluate(
        """async () => {
          const c = await caches.open('why1980-reader-20261215-r8')
          const u = new URL('ai/reader.gguf', location.href).href
          const r = await c.match(u)
          return r ? (await r.blob()).size : null
        }"""
    )


async def main():
    srv, base = start_server()
    checks = json.loads((SITE / 'checks.json').read_text(encoding='utf-8'))
    size, sha256 = checks['ai/reader.gguf']
    ok('前置：AI 清单含模型可信摘要', isinstance(sha256, str) and re.fullmatch(r'[0-9a-f]{64}', sha256) is not None, sha256[:16])
    h = hashlib.sha256()
    with open(MODEL, 'rb') as fh:
        for chunk in iter(lambda: fh.read(1 << 20), b''):
            h.update(chunk)
    ok('前置：清单模型摘要与本地模型一致', sha256 == h.hexdigest(), h.hexdigest()[:16])
    async with async_playwright() as p:
        profiles = []

        async def launch_profile():
            profile = tempfile.mkdtemp(prefix='p105_profile_')
            profiles.append(profile)
            return await p.chromium.launch_persistent_context(profile, headless=True, viewport={'width': 1280, 'height': 900})

        ctx = await launch_profile()

        async def new_page():
            pg = await ctx.new_page()
            errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.goto(base + '#0/0', wait_until='networkidle')
            await pg.evaluate(
                """async () => {
                  const rt = await import('./ai/runtime.js')
                  window.__engine = { loads: 0, sizes: [] }
                  rt.Wllama.prototype.loadModel = async function (blobs) {
                    window.__engine.loads++
                    window.__engine.sizes.push(blobs[0].size)
                    this.__blob = blobs[0]
                  }
                  rt.Wllama.prototype.createCompletion = async function (prompt, opts) {
                    opts.onNewToken(0, 0, '测试')
                    return '测试'
                  }
                  window.__maxAB = 0
                  const orig = Blob.prototype.arrayBuffer
                  const wrapped = function () {
                    window.__maxAB = Math.max(window.__maxAB || 0, this.size)
                    return orig.apply(this, arguments)
                  }
                  Blob.prototype.arrayBuffer = wrapped
                }"""
            )
            await pg.wait_for_timeout(500)
            return pg, errs

        pg, errs = await new_page()
        ok('页面加载无脚本错误（初始）', not errs, errs[:2])

        # ---------- 直接加载路径 ----------
        spec = {'size': size, 'sha256': sha256}
        missing = await pg.evaluate(
            """async (spec) => {
              const ai = await import('./ai/answer.js')
              try { await ai.openModel({ size: spec.size, sha256: null }) ; return 'ACCEPTED' }
              catch (e) { return e.message }
            }""",
            spec,
        )
        ok('直接加载：缺少可信摘要时拒绝', '摘要' in missing and 'ACCEPTED' not in missing, missing[:80])
        early = await pg.evaluate(
            """async () => {
              const ai = await import('./ai/answer.js')
              try { await ai.explain('为什么虾属于甲壳动物？', '资料', undefined, () => {}) ; return 'ACCEPTED' }
              catch (e) { return e.message }
            }"""
        )
        eng = await pg.evaluate("window.__engine || {loads:0}")
        ok('直接加载：未校验的模型不会被 explain 使用', '尚未' in early and eng['loads'] == 0, (early[:50], eng))

        srv.mode = 'bad'
        srv.reset_counts()
        t0 = time.time()
        bad_msg = await pg.evaluate(
            """async (spec) => {
              const ai = await import('./ai/answer.js')
              try { await ai.openModel(spec) ; return 'ACCEPTED' }
              catch (e) { return e.message }
            }""",
            spec,
        )
        bad_secs = time.time() - t0
        eng = await pg.evaluate('window.__engine')
        maxab = await pg.evaluate('window.__maxAB')
        ok('直接加载：同长损坏副本被拒绝', ('摘要不符' in bad_msg or '完整性校验失败' in bad_msg) and 'ACCEPTED' not in bad_msg, bad_msg[:110])
        ok('直接加载：损坏副本不会传给推理引擎', eng['loads'] == 0, eng)
        ok('直接加载：单次 Blob.arrayBuffer 分配不超过分块上限', maxab <= 4 * 1024 * 1024, f'{maxab} bytes')
        ok('直接加载：损坏模型请求到达本地服务', srv.counts['bad'] == 1, srv.counts)

        srv.mode = 'good'
        srv.reset_counts()
        t0 = time.time()
        good = await pg.evaluate(
            """async (spec) => {
              const ai = await import('./ai/answer.js')
              const m = await ai.openModel(spec)
              const answer = await ai.explain('为什么虾属于甲壳动物？', '资料', undefined, () => {})
              return { has: !!m, answer }
            }""",
            spec,
        )
        good_secs = time.time() - t0
        eng = await pg.evaluate('window.__engine')
        ok('直接加载：校验正确模型后可用', good['has'] and eng['loads'] == 1 and eng['sizes'] == [size] and good['answer'] == '测试', (eng, good_secs))
        ok('直接加载：正确模型仅请求一次', srv.counts['good'] == 1, srv.counts)
        await pg.evaluate(
            """async (spec) => { const ai = await import('./ai/answer.js'); await ai.openModel(spec) }""", spec
        )
        eng2 = await pg.evaluate('window.__engine')
        ok('直接加载：同一页面重复打开不重复请求/加载', eng2['loads'] == 1 and srv.counts['good'] == 1, (eng2, srv.counts))
        maxab2 = await pg.evaluate('window.__maxAB')
        ok('直接加载：真实 1.06GB 校验未复制整个模型', maxab2 <= 4 * 1024 * 1024, f'max={maxab2} bytes, good={good_secs:.1f}s, bad={bad_secs:.1f}s')

        # 直接加载测试保留过 1GB 模型；关闭整个浏览器配置后重新启动，避免离线大文件测试受测试进程内存影响。
        await ctx.close()
        shutil.rmtree(profiles[-1], ignore_errors=True)
        ctx = await launch_profile()
        pg, errs = await new_page()

        # ---------- 离线管理：首次安装失败 -> 重试成功 ----------
        srv.mode = 'bad'
        srv.reset_counts()
        await open_offline(pg)
        await pg.locator('#install').click()
        await wait_stage(pg, '摘要不符', timeout=120000)
        ok('离线安装：同长损坏副本被拒绝并提示摘要不符', '模型文件已损坏或被替换' in await pg.locator('#storage').inner_text(), (await pg.locator('#storage').inner_text())[:120])
        ok('离线安装：失败后损坏模型未写入缓存', await read_cache_model(pg) is None)
        inv = await pg.locator('#inventory').inner_text()
        ok('离线安装：失败后清单不显示讲解模型齐全', '讲解模型 · 齐全' not in inv, inv.replace('\n', ' | ')[:140])
        ok('离线安装：失败副本未被算作新写入', '新写入' not in await pg.locator('#storage').inner_text(), (await pg.locator('#storage').inner_text())[:80])
        bad_offline = srv.counts['bad']

        srv.mode = 'good'
        srv.reset_counts()
        await pg.locator('#install').click()
        await wait_stage(pg, '下载完成', timeout=120000)
        await pg.wait_for_timeout(400)
        ok('离线安装：失败后换正确模型重试成功', await read_cache_model(pg) == size and srv.counts['good'] == 1, (await read_cache_model(pg), srv.counts))
        inv = await pg.locator('#inventory').inner_text()
        ok('离线安装：成功后清单显示讲解模型齐全', '讲解模型 · 齐全' in inv, inv.replace('\n', ' | ')[:140])

        # 已缓存正确模型再次校验：不重新下载
        srv.mode = 'missing'
        srv.reset_counts()
        await pg.locator('#verify').click()
        await wait_stage(pg, '校验完成', timeout=120000)
        await pg.wait_for_timeout(300)
        ok('离线校验：正确缓存重算摘要且不重新下载', srv.model_requests() == 0 and await read_cache_model(pg) == size, srv.counts)
        await close_popup(pg)

        # ---------- 离线重启（重开页面 + 服务端模型不可用） ----------
        srv.reset_counts()
        pg2, errs2 = await new_page()
        await open_offline(pg2)
        inv2 = await pg2.locator('#inventory').inner_text()
        ok('离线重启：重开页面后从缓存校验通过并显示齐全', '讲解模型 · 齐全' in inv2 and srv.model_requests() == 0, (inv2.replace('\n', ' | ')[:120], srv.counts))
        reboot_load = await pg2.evaluate(
            """async (spec) => {
              try {
                const ai = await import('./ai/answer.js')
                const m = await ai.openModel(spec)
                return { ok: !!m, engine: window.__engine }
              } catch (e) { return { error: e.message } }
            }""",
            spec,
        )
        ok('离线重启：直接加载走离线缓存通过校验并交给引擎', reboot_load.get('ok') is True and reboot_load.get('engine', {}).get('loads') == 1 and reboot_load.get('engine', {}).get('sizes') == [size] and srv.model_requests() == 0, (reboot_load, srv.counts))
        ok('离线重启：无脚本错误', not errs2, errs2[:2])
        await pg2.close()

        # ---------- 缓存中已有同长损坏副本：打开即移除 -> 服务器仍坏则失败清理 -> 换好重试 ----------
        await close_popup(pg)
        srv.mode = 'bad'
        seeded = await pg.evaluate(
            """async () => {
              const cache = await caches.open('why1980-reader-20261215-r8')
              const u = new URL('ai/reader.gguf', location.href).href
              const r = await fetch(u + '?pack=9', { cache: 'no-store' })
              if (!r.ok) throw Error('seed fetch ' + r.status)
              const blob = await r.blob()
              await cache.delete(u)
              await cache.put(u, new Response(blob, { status: 200, headers: { 'content-type': 'application/octet-stream' } }))
              return blob.size
            }"""
        )
        ok('损坏缓存场景：已写入同长损坏副本作为缓存', seeded == size)
        await open_offline(pg)
        inv = await pg.locator('#inventory').inner_text()
        stage = await pg.locator('#storage').inner_text()
        ok('损坏缓存场景：打开离线管理即校验摘要并移除坏项', await read_cache_model(pg) is None and '讲解模型 · 齐全' not in inv and ('移除' in stage or '摘要不符' in stage), (stage[:90], inv.replace('\n', ' | ')[:100]))

        srv.reset_counts()
        await pg.locator('#install').click()
        await wait_stage(pg, '摘要不符', timeout=120000)
        ok('损坏缓存场景：服务端仍为坏副本时重下失败且不落缓存', await read_cache_model(pg) is None and srv.counts['bad'] == 1 and '新写入' not in await pg.locator('#storage').inner_text(), (srv.counts, (await pg.locator('#storage').inner_text())[:100]))
        inv = await pg.locator('#inventory').inner_text()
        ok('损坏缓存场景：失败后不显示讲解模型齐全', '讲解模型 · 齐全' not in inv, inv.replace('\n', ' | ')[:120])

        srv.mode = 'good'
        srv.reset_counts()
        await pg.locator('#verify').click()
        await wait_stage(pg, '校验完成', timeout=120000)
        await pg.wait_for_timeout(300)
        inv = await pg.locator('#inventory').inner_text()
        ok('损坏缓存场景：换正确模型后校验并修复成功', await read_cache_model(pg) == size and srv.counts['good'] == 1 and '讲解模型 · 齐全' in inv, (srv.counts, inv.replace('\n', ' | ')[:120]))
        ok('全流程无页面脚本错误', not errs, errs[:2])
        await pg.close()
        await ctx.close()
        for profile in profiles:
            shutil.rmtree(profile, ignore_errors=True)
    srv.shutdown()
    badr = [r for r in results if not r[1]]
    print(f'SUMMARY {len(results) - len(badr)}/{len(results)} passed', flush=True)
    return 1 if badr else 0


if __name__ == '__main__':
    sys.exit(asyncio.run(main()))
