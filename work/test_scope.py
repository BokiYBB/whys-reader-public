"""P0-01 内容包启动验收：空库、单篇、无附加资料、旧库续读失效、去掉默认首篇 0-21 的回归。"""
import asyncio, copy, json, re, sys
from pathlib import Path
from playwright.async_api import async_playwright

URL = (sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:18890/why1980/')
if not URL.endswith('/'): URL += '/'
results = []
def ok(name, cond, detail=''):
    results.append((name, bool(cond), detail)); print(('PASS ' if cond else 'FAIL ') + name + (' :: ' + str(detail) if detail else ''), flush=True)

real_book = json.loads(Path('site/book.json').read_text(encoding='utf-8'))
real_books = json.loads(Path('site/books.json').read_text(encoding='utf-8'))
real_vol0 = json.loads(Path('site/vol/0.json').read_text(encoding='utf-8'))

def row_minimal(src, k=None):
    r = copy.deepcopy(src)
    if k is not None: r['k'] = k
    return r

def single_fixture():
    r = row_minimal(real_book[0]); r['k'] = 0; r['v'] = 0
    for key in ('cards', 'related', 'labs'):
        r[key] = []
    for key in ('topic', 'progress', 'review'):
        r[key] = ''
    r['tags'] = ['分类', '动物']
    entry = copy.deepcopy(real_vol0[0])
    books = [[real_books[0][0], real_books[0][1], real_books[0][2], 1]]
    terms = {t: ['', '', [0], []] for t in r['tags']}
    return {'book.json': [r], 'books.json': books, 'vol/0.json': [entry],
            'terms.json': terms, 'cards.json': {}, 'coverage.json': {'terms': len(terms)},
            'clips.json': {}, 'body-index.json': {}}

def no_extra_fixture():
    rows = [row_minimal(real_book[0], 0), row_minimal(real_book[1], 1)]
    for r in rows:
        r['v'] = 0
        for key in ('cards', 'related', 'labs', 'tags'):
            r[key] = []
        for key in ('topic', 'progress', 'review'):
            r[key] = ''
    entries = []
    for src in (real_vol0[0], real_vol0[1]):
        entries.append({'blocks': copy.deepcopy([b for b in src['blocks'] if b[0] == 'p'])})
    books = [[real_books[0][0], real_books[0][1], real_books[0][2], len(rows)]]
    return {'book.json': rows, 'books.json': books, 'vol/0.json': entries,
            'terms.json': {}, 'cards.json': {}, 'coverage.json': {}, 'clips.json': {}, 'body-index.json': {}}

async def open_ctx(browser, overrides, init_script=None):
    ctx = await browser.new_context(viewport={'width': 1280, 'height': 900})
    if init_script: await ctx.add_init_script(init_script)
    async def handler(route, request):
        u = request.url
        if not u.startswith(URL): return await route.continue_()
        path = u[len(URL):].split('?')[0]
        if path in overrides:
            return await route.fulfill(status=200, content_type='application/json; charset=utf-8',
                                       body=json.dumps(overrides[path], ensure_ascii=False))
        if re.match(r'^vol/\d+\.json$', path):
            return await route.fulfill(status=200, content_type='application/json; charset=utf-8', body='[]')
        return await route.continue_()
    await ctx.route('**/*', handler)
    pg = await ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)))
    pg.on('console', lambda m: errs.append('console.error: ' + m.text) if m.type == 'error' else None)
    return ctx, pg, errs

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(headless=True)

        # 1) 空库
        ctx, pg, errs = await open_ctx(b, {'book.json': [], 'books.json': [], 'terms.json': {}, 'cards.json': {},
                                           'coverage.json': {}, 'clips.json': {}, 'body-index.json': {}})
        await pg.goto(URL, wait_until='networkidle'); await pg.wait_for_timeout(700)
        txt = await pg.locator('#page').inner_text()
        ok('空库显示导入/内容包提示', '还没有可读内容' in txt and '内容包' in txt, txt[:80].replace('\n', ' '))
        await pg.locator('button[data-act="search"]').first.click(); await pg.wait_for_timeout(300)
        t = await pg.locator('#toast').inner_text()
        ok('空库点击搜索给提示且不报错', '内容包为空' in t and not errs, (t[:40], errs[:2]))
        await ctx.close()

        # 2) 单篇（内容包中不存在 0-21）
        fx = single_fixture()
        assert all(r['id'] != '0-21' for r in fx['book.json'])
        ctx, pg, errs = await open_ctx(b, fx)
        await pg.goto(URL, wait_until='networkidle'); await pg.wait_for_timeout(700)
        title = await pg.locator('#page h1').first.inner_text()
        paras = await pg.locator('#page .para').count()
        ok('单篇内容包可直接打开首篇', title and paras > 0, (title, paras))
        await pg.locator('button[data-act="graph"]').first.click(); await pg.wait_for_timeout(300)
        ok('单篇知识地图/导航不报错', not errs, errs[:2])
        await ctx.close()

        # 3) 无附加资料（无 tags/cards/terms/compare/dated/anchors/proof）
        fx = no_extra_fixture()
        ctx, pg, errs = await open_ctx(b, fx)
        await pg.goto(URL, wait_until='networkidle'); await pg.wait_for_timeout(700)
        title = await pg.locator('#page h1').first.inner_text()
        nparas = await pg.locator('#page .para').count()
        await pg.locator('details#modern > summary').click(); await pg.wait_for_timeout(250)
        modern = await pg.locator('#modern').inner_text()
        ok('无附加资料时正文与“现代解读”仍可用', title and nparas > 0 and '现代解读' in modern and not errs, (title, nparas, errs[:2]))
        await ctx.close()

        # 4) 旧库升级：续读 ID 0-21 失效，提示并保留笔记
        fx = single_fixture()
        old_state = {'settings': {}, 'favs': {'0-21': 1}, 'words': {}, 'memos': {'0-21/article': {'text': '保留的旧笔记', 'quote': '旧摘录'}},
                     'history': {'0-21': 1790000000000}, 'progress': {'0-21': 120}, 'learned': {}, 'last': '0-21',
                     'time': 1790000000000, 'lastTime': 1790000000000}
        js = "if(!sessionStorage.getItem('seeded')){localStorage.setItem('why1980.v3.我的书房'," + json.dumps(json.dumps(old_state, ensure_ascii=False)) + ");sessionStorage.setItem('seeded','1')}"
        ctx, pg, errs = await open_ctx(b, fx, js)
        await pg.goto(URL, wait_until='networkidle'); await pg.wait_for_timeout(900)
        title = await pg.locator('#page h1').first.inner_text()
        toast = await pg.locator('#toast').inner_text()
        st = json.loads(await pg.evaluate("localStorage.getItem('why1980.v3.我的书房')"))
        ok('旧续读 ID 失效时提示并回到可读篇目', '上次阅读的篇目已不在当前内容包' in toast and title and not errs, (toast[:60], title))
        ok('旧库笔记/收藏仍保留', '0-21/article' in st.get('memos', {}) and st['memos']['0-21/article']['text'] == '保留的旧笔记' and '0-21' in st.get('favs', {}), list(st.get('memos', {}))[:2])
        await pg.locator('button[data-act="shelf"]').first.click(); await pg.wait_for_timeout(400)
        await pg.locator('#popup details summary', has_text='划线与笔记').first.click(); await pg.wait_for_timeout(250)
        shelf = await pg.locator('#popup').inner_text()
        ok('书房仍显示已移除篇目的旧笔记', '保留的旧笔记' in shelf and '已移除的篇目' in shelf, shelf[:160].replace('\n', ' '))
        await ctx.close()

        # 5) 回归：仅去掉默认文章 0-21，首页不再读取 undefined.v
        ctx, pg, errs = await open_ctx(b, {'book.json': [r for r in real_book if r['id'] != '0-21']})
        await pg.goto(URL, wait_until='networkidle'); await pg.wait_for_timeout(800)
        title = await pg.locator('#page h1').first.inner_text()
        ok('去掉默认文章 0-21 后首页仍能打开', bool(title) and 'undefined' not in (await pg.locator('#page').inner_text()) and not errs, (title, errs[:2]))
        await ctx.close()

        await b.close()
    bad = [r for r in results if not r[1]]
    print(f'SUMMARY {len(results)-len(bad)}/{len(results)} passed', flush=True)
    return 1 if bad else 0

sys.exit(asyncio.run(main()))
