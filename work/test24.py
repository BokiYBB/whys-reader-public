r"""Chromium 端到端验收（P2-05 浏览器验收需按 README「Python 环境与浏览器准备」准备）。

前置（独立虚拟环境，Python 3.13.14，不依赖全局包）：
    python -m venv .venv
    # Windows 激活脚本：.venv\Scripts\Activate.ps1 或 .venv\Scripts\activate.bat；Linux/macOS: source .venv/bin/activate
    python -m pip install -r Launcher/build-deps.txt
    python -m playwright install chromium    # playwright==1.66.0 -> Chromium 1259（Linux 可加 --with-deps）

用法：
    python -u work/test24.py http://127.0.0.1:18859/

说明：使用 Playwright 默认 Chromium（headless），不设置自定义 executable_path；站点需先由 src/serve.py 启动。
"""
import asyncio, json, re, sys
from playwright.async_api import async_playwright
URL = (sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:18859/')
results = []
def ok(name, cond, detail=''):
    results.append((name, bool(cond), detail)); print(('PASS ' if cond else 'FAIL ') + name + (' :: ' + str(detail) if detail else ''), flush=True)

async def close_popup(pg):
    if await pg.locator('#popup[open]').count():
        btn = pg.locator('#popup button[data-act="close"]').first
        if await btn.count(): await btn.click(force=True)
        else: await pg.evaluate("document.getElementById('popup').close()")
        await pg.wait_for_timeout(400)

async def read_vol(pg, v):
    return await pg.evaluate("(v)=>fetch('vol/'+v+'.json').then(r=>r.json())", v)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(headless=True)
        ctx = await b.new_context(viewport={'width': 1280, 'height': 900})
        pg = await ctx.new_page()
        errs = []
        pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)))
        pg.on('console', lambda m: errs.append('console.' + m.type + ': ' + m.text) if m.type == 'error' else None)
        await pg.goto(URL, wait_until='networkidle'); await pg.wait_for_timeout(1000)
        ok('首页无脚本错误', not errs, errs[:3])
        ok('书目下拉24册', await pg.locator('#volume option').count() == 24)
        opts = await pg.locator('#volume option').all_inner_texts()
        ok('下拉包含新增续编册', any('数学 2' in o for o in opts) and any('医学 4' in o for o in opts) and any('动物 3' in o for o in opts), opts[-6:])

        # 逐册抽查：每册首篇 & 抽查一篇中段文章
        vols = await pg.evaluate("fetch('vol/0.json').then(r=>r.json())")
        seq_err = []
        for v in range(24):
            await pg.goto(URL + f'#{v}/0', wait_until='networkidle'); await pg.wait_for_timeout(300)
            title = (await pg.locator('#page h1').first.inner_text()).strip()
            paras = await pg.locator('#page .para').count()
            vol = await read_vol(pg, v)
            firstp = [b[2] for b in vol[0]['blocks'] if b[0] == 'p']
            if not title or paras == 0 or not firstp:
                seq_err.append((v, title, paras))
        ok('24册首篇均可打开且正文非空', not seq_err, seq_err[:3])

        # 任意新册深处篇目：23-113（医学4最后一篇）
        await pg.goto(URL + '#23/113', wait_until='networkidle'); await pg.wait_for_timeout(600)
        t113 = await pg.locator('#page h1').first.inner_text()
        vol23 = await read_vol(pg, 23)
        ok('医学4第114篇可读', '冰箱' in t113, t113)
        # 对照渲染文本与数据源
        dom = await pg.evaluate("""() => { const ps=[...document.querySelectorAll('#page .text .para')]; return ps.map(p=>{const c=p.cloneNode(true); c.querySelectorAll('button').forEach(b=>b.remove()); return c.textContent.trim();}); }""")
        src_paras = [x[2] for x in vol23[113]['blocks'] if x[0] == 'p']
        ok('渲染正文与 vol/23.json 逐段一致', dom == src_paras, (len(dom), len(src_paras)))

        # 加入新册的索引检索
        await pg.goto(URL, wait_until='networkidle'); await pg.wait_for_timeout(500)
        await pg.locator('button[data-act="search"]').first.click(); await pg.wait_for_timeout(400)
        await pg.locator('#find input').fill('光合作用'); await pg.locator('#find').evaluate('f=>f.requestSubmit()')
        await pg.wait_for_timeout(1500)
        nfound = await pg.locator('#nfound').inner_text()
        m = re.search(r'找到\s*(\d+)\s*篇', nfound)
        ok('全库检索有结果', m and int(m.group(1)) > 50, nfound)
        hits_text = await pg.locator('#hits').inner_text()
        ok('检索结果包含续编册篇目', '植物 3' in hits_text or '动物 3' in hits_text or '医学 3' in hits_text or '化学 3' in hits_text or '数学 2' in hits_text or '物理 3' in hits_text or '天文 2' in hits_text or '气象 2' in hits_text or '地学 2' in hits_text or '医学 4' in hits_text, hits_text[:120])
        await pg.locator('#find input').fill('冰箱'); await pg.locator('#find').evaluate('f=>f.requestSubmit()'); await pg.wait_for_timeout(1200)
        hits2 = await pg.locator('#hits').inner_text()
        ok('检索可命中续编册正文', '医学 4' in hits2, hits2[:100].replace('\n',' '))
        await close_popup(pg)

        # 旧版功能恢复：现代解读/资料卡/对读/延伸阅读/术语释义/关于页
        await pg.goto(URL + '#0/0', wait_until='networkidle'); await pg.wait_for_timeout(600)
        await pg.locator('details#modern > summary').click(); await pg.wait_for_timeout(300)
        modern = await pg.locator('#modern').inner_text()
        ncards = await pg.locator('#modern .warm').count()
        ok('老册现代解读含资料卡', ncards >= 2 and '资料对照' in modern, (ncards, modern[:60].replace('\n',' ')))
        ok('恢复对读原句与词条对读', '对读原句' in modern and '词条与原文对读' in modern, modern[-120:].replace('\n',' '))
        ok('恢复主题延伸阅读', '延伸阅读 · 动物' in modern and ('研究进展' in modern or '认识深化' in modern), modern[-200:].replace('\n',' '))
        await pg.locator('#page .guideextra.lead button.tag').first.click(); await pg.wait_for_timeout(400)
        tm = await pg.locator('#popup').inner_text()
        ok('术语概念弹窗恢复释义', '科学词典' in tm and ('本书编辑释义' in tm or '中文维基百科' in tm) and '出现于' in tm, tm[:90].replace('\n',' '))
        await close_popup(pg)
        # 新册也有现代解读入口（本册前沿）且不报错
        await pg.goto(URL + '#23/113', wait_until='networkidle'); await pg.wait_for_timeout(600)
        await pg.locator('details#modern > summary').click(); await pg.wait_for_timeout(300)
        await pg.locator('#modern details summary', has_text='本册前沿').first.click(); await pg.wait_for_timeout(250)
        modern23 = await pg.locator('#modern').inner_text()
        ok('续编册现代解读可用', '现代解读' in modern23 and '这些资料供延伸阅读' in modern23 and '研究进展' in modern23, modern23[:160].replace('\n',' '))

        # 知识地图 / 实验室
        await pg.locator('button[data-act="graph"]').first.click(); await pg.wait_for_timeout(500)
        ok('知识地图可打开', await pg.locator('#map').count() > 0)
        await close_popup(pg)
        await pg.locator('button[data-act="labs"]').first.click(); await pg.wait_for_timeout(500)
        content = await pg.locator('#content').inner_text()
        ok('实验室列表可打开', '月亮的圆缺' in content, content[:60])
        await close_popup(pg)

        # 书房 / 离线管理
        await pg.locator('button[data-act="shelf"]').first.click(); await pg.wait_for_timeout(500)
        shelf_txt = await pg.locator('#content').inner_text()
        ok('书房面板可打开', len(shelf_txt) > 20, shelf_txt[:50])
        if await pg.locator('button[data-act="offline"]').count():
            await pg.locator('button[data-act="offline"]').first.click(); await pg.wait_for_timeout(1200)
            opts = await pg.locator('#pack option').all_inner_texts()
            ok('离线管理列出24册', any('全套 24 册' in o for o in opts) or len(opts) >= 25, opts[:3] + opts[-2:])
            await close_popup(pg)

        # PDF/EPUB 链接响应
        for path in ['books/医学4.pdf', 'books/23.epub', 'books/动物1.pdf', '14/-1-1.jpg', 'plates/23-113-0.jpg']:
            r = await ctx.request.get(URL + path.replace('医学4', '%E5%8C%BB%E5%AD%A64'))
            ok('资源可访问 ' + path, r.status == 200 and len(await r.body()) > 1000, r.status)

        # 原文术语弹窗 / 原页模式 / 关于页 / Service Worker
        await pg.goto(URL + '#23/113', wait_until='networkidle'); await pg.wait_for_timeout(500)
        await pg.locator('#page .guideextra.lead button.tag').first.click(); await pg.wait_for_timeout(400)
        term_txt = await pg.locator('#popup').inner_text()
        ok('续编册术语弹窗可打开', '科学词典' in term_txt and '出现于' in term_txt, term_txt[:80].replace('\n',' '))
        await close_popup(pg)
        await pg.select_option('#lay', 'page'); await pg.wait_for_timeout(800)
        nplate = await pg.locator('#page .plate img').count()
        loaded = await pg.evaluate("() => [...document.querySelectorAll('#page .plate img')].slice(0,2).every(i=>i.complete && i.naturalWidth>100)")
        ok('原页模式书页图可加载', nplate > 0 and loaded, (nplate, loaded))
        await pg.select_option('#lay', 'flow'); await pg.wait_for_timeout(400)
        await pg.locator('button[data-act="about"]').first.click(); await pg.wait_for_timeout(400)
        about_txt = await pg.locator('#content').inner_text()
        ok('关于页说明24册与资料来源', '24 册' in about_txt and '3007' in about_txt and '中文维基百科' in about_txt and '现代解读' in about_txt, about_txt[:90].replace('\n',' '))
        await close_popup(pg)
        sw = await pg.evaluate("async()=>{const r=await navigator.serviceWorker.getRegistration(); return !!r}")
        ok('Service Worker 已注册', sw)

        # 单篇笔记 localStorage
        await pg.goto(URL + '#23/113', wait_until='networkidle'); await pg.wait_for_timeout(500)
        await pg.locator('.personal summary').first.click(); await pg.wait_for_timeout(250)
        await pg.locator('button[data-act="articleNote"]').first.click(); await pg.wait_for_timeout(300)
        await pg.locator('#memo').fill('自检笔记：原文无改写')
        await pg.locator('button[data-act="note"]').first.click(); await pg.wait_for_timeout(500)
        st = await pg.evaluate("Object.entries(localStorage).map(([k,v])=>k+'='+v).join('\\n')")
        ok('笔记写入本机存储', st and '自检笔记' in st, (st or '')[:80])

        ok('全流程无脚本错误', not errs, errs[:5])
        await b.close()
    bad = [r for r in results if not r[1]]
    print(f'SUMMARY {len(results)-len(bad)}/{len(results)} passed', flush=True)
    return 1 if bad else 0

sys.exit(asyncio.run(main()))
