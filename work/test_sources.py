"""P1-10 术语与对读资料来源署名验收（网页、离线、独立数据文件）。

用法：python work/test_sources.py http://127.0.0.1:18859/
"""
import asyncio
import json
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path

from playwright.async_api import async_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:18890/why1980/'
if not URL.endswith('/'):
    URL += '/'
ROOT = Path(__file__).resolve().parent.parent
results = []


def ok(name, cond, detail=''):
    results.append((name, bool(cond), detail))
    print(('PASS ' if cond else 'FAIL ') + name + (' :: ' + str(detail) if detail else ''), flush=True)


def read_json(rel):
    return json.loads((ROOT / rel).read_text(encoding='utf-8'))


terms_doc = read_json('site/terms.json')
terms = terms_doc['entries']
book = read_json('site/book.json')
vols = {v: read_json(f'site/vol/{v}.json') for v in range(24)}


def row_with_tag(word):
    for r in book:
        if word in r.get('tags', []):
            return r
    raise SystemExit('找不到包含标签的词条：' + word)


def row_with_compare():
    for r in book:
        if vols[r['v']][r['k']].get('compare'):
            return r
    raise SystemExit('找不到带对读的篇目')


async def close_popup(pg):
    if await pg.locator('#popup[open]').count():
        btn = pg.locator('#popup button[data-act="close"]').first
        if await btn.count():
            await btn.click(force=True)
        else:
            await pg.evaluate("document.getElementById('popup').close()")
        await pg.wait_for_timeout(300)


async def open_term(pg, row, word, offline=False):
    await pg.goto(URL + f"#{row['v']}/{row['k']}", wait_until='domcontentloaded')
    await pg.wait_for_timeout(900 if offline else 500)
    btn = pg.locator(f'#page button[data-act="term"][data-val="{word}"]').first
    await btn.wait_for(timeout=15000)
    await btn.click()
    await pg.wait_for_selector('#popup[open]')
    await pg.wait_for_timeout(300)
    return await pg.locator('#popup').inner_text()


async def check_term_modal(pg, row, word, expected, prefix, offline=False):
    txt = await open_term(pg, row, word, offline=offline)
    missing = [x for x in expected if x not in txt]
    ok(prefix + '：弹窗署名文本', not missing, (missing, txt[:200].replace('\n', ' ')))
    return txt


def standalone_checks():
    # 1) 数据文件自描述字段
    ok(
        '独立数据文件 terms.json 带来源元数据',
        terms_doc.get('schema') == 'why1980-terms-v2'
        and terms_doc.get('snapshot', {}).get('snapshot') == '2023-11'
        and 'datasets/wikimedia/wikipedia' in terms_doc.get('snapshot', {}).get('dataset_url', '')
        and terms_doc.get('source_types', {}).get('wikipedia', {}).get('license') == 'CC BY-SA 4.0'
        and terms_doc.get('source_types', {}).get('editorial', {}).get('license') == 'MIT'
        and '不适用 CC BY-SA' in terms_doc.get('source_types', {}).get('editorial', {}).get('applicability', ''),
        terms_doc.get('schema'),
    )
    legacy_doc = read_json('data/legacy/terms14.json')
    ok(
        '独立数据文件 terms14.json 带来源元数据',
        legacy_doc.get('schema') == 'why1980-terms-v2'
        and legacy_doc.get('source_types') == terms_doc.get('source_types')
        and len(legacy_doc.get('entries', {})) == 2887,
        len(legacy_doc.get('entries', {})),
    )
    comp_doc = read_json('work/companion.json')
    ok(
        '独立数据文件 companion.json 带来源元数据与条目 ID',
        comp_doc.get('schema') == 'why1980-companion-v2'
        and comp_doc.get('source_types', {}).get('wikipedia', {}).get('license') == 'CC BY-SA 4.0'
        and comp_doc.get('snapshot', {}).get('snapshot') == '2023-11'
        and comp_doc.get('modifications')
        and all(len(it) == 4 and str(it[3]).isdigit() for arr in comp_doc.get('entries', {}).values() for it in arr),
        (comp_doc.get('schema'), sum(len(v) for v in comp_doc.get('entries', {}).values())),
    )
    ok(
        '独立数据文件条目来源类型数量与链接字段',
        terms['细胞'][4] == 'editorial'
        and terms['细胞'][1] == ''
        and terms['原生动物'][4] == 'wikipedia'
        and terms['原生动物'][1] == '75804'
        and terms['名称'][4] == 'occurrence'
        and terms['名称'][0] == ''
        and sum(e[4] == 'wikipedia' for e in terms.values()) == 2826
        and sum(e[4] == 'editorial' for e in terms.values()) == 61
        and sum(e[4] == 'occurrence' for e in terms.values()) == 3435,
        (terms['细胞'], terms['原生动物'], terms['名称']),
    )
    ok(
        '站点对读条目带第 4 项条目 ID',
        all(len(it) == 4 and str(it[3]).isdigit() for v in vols.values() for d in v for it in d.get('compare', [])),
        sum(1 for v in vols.values() for d in v for it in d.get('compare', []) if len(it) == 4),
    )

    # 2) 独立包目录模式：正例 + 负例
    tmp = Path(tempfile.mkdtemp(prefix='why_sources_root_'))
    try:
        def copy(rel):
            src = ROOT / rel
            dst = tmp / rel
            dst.parent.mkdir(parents=True, exist_ok=True)
            if src.is_dir():
                shutil.copytree(src, dst)
            else:
                shutil.copy2(src, dst)

        for rel in (
            'src/source_meta.py',
            'data/concepts.txt',
            'data/legacy/terms14.json',
            'work/companion.json',
            'site/terms.json',
            'site/book.json',
            'site/vol',
            'site/credits.txt',
            'PROVENANCE.md',
            'NOTICE.md',
        ):
            copy(rel)
        script = str(ROOT / 'work' / 'check_sources.py')
        r = subprocess.run([sys.executable, script, '--root', str(tmp)], capture_output=True, text=True, encoding='utf-8')
        ok('独立包目录 check_sources 正例通过', r.returncode == 0 and 'check_sources 通过' in r.stdout, (r.returncode, r.stdout[:160], r.stderr[:120]))

        # 负例 1：把一条编辑释义改为维基来源并补条目 ID
        pth = tmp / 'site' / 'terms.json'
        doc = json.loads(pth.read_text(encoding='utf-8'))
        doc['entries']['细胞'][4] = 'wikipedia'
        doc['entries']['细胞'][1] = '123456'
        pth.write_text(json.dumps(doc, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
        r1 = subprocess.run([sys.executable, script, '--root', str(tmp)], capture_output=True, text=True, encoding='utf-8')
        ok('负例：编辑释义被误标为维基来源时失败', r1.returncode != 0 and '编辑释义' in r1.stdout, (r1.returncode, r1.stdout[:200]))

        # 负例 2：删除来源元数据 snapshot
        doc = json.loads((ROOT / 'site' / 'terms.json').read_text(encoding='utf-8'))
        doc.pop('snapshot', None)
        pth.write_text(json.dumps(doc, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
        r2 = subprocess.run([sys.executable, script, '--root', str(tmp)], capture_output=True, text=True, encoding='utf-8')
        ok('负例：缺少快照元数据时失败', r2.returncode != 0 and 'snapshot' in r2.stdout, (r2.returncode, r2.stdout[:200]))
    finally:
        for _ in range(10):
            try:
                shutil.rmtree(tmp)
                break
            except OSError:
                time.sleep(0.3)


async def main():
    editor_word, wiki_word, occ_word = '细胞', '原生动物', '名称'
    assert terms[editor_word][4] == 'editorial' and terms[wiki_word][4] == 'wikipedia' and terms[occ_word][4] == 'occurrence'
    editor_row, wiki_row, occ_row = row_with_tag(editor_word), row_with_tag(wiki_word), row_with_tag(occ_word)
    cmp_row = row_with_compare()
    cmp_item = vols[cmp_row['v']][cmp_row['k']]['compare'][0]
    cmp_page = cmp_item[3]

    standalone_checks()

    async with async_playwright() as p:
        b = await p.chromium.launch(headless=True)
        ctx = await b.new_context(viewport={'width': 1280, 'height': 900})
        pg = await ctx.new_page()
        errs = []
        pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)))
        pg.on('console', lambda m: errs.append('console.error: ' + m.text) if m.type == 'error' else None)
        await pg.goto(URL, wait_until='networkidle')
        await pg.wait_for_timeout(900)
        ok('站点首屏无脚本错误', not errs, errs[:3])

        # 1) 网页：三类术语弹窗
        await check_term_modal(
            pg,
            editor_row,
            editor_word,
            ['科学词典', '本书编辑释义（项目整理）', 'MIT', '不适用 CC BY-SA 4.0'],
            '网页（编辑释义）',
        )
        ok(
            '网页（编辑释义）不带维基源条目/贡献历史链接',
            await pg.locator('#popup a[href*="zh.wikipedia.org"]').count() == 0
            and '中文维基百科 · 源条目' not in await pg.locator('#popup').inner_text(),
            await pg.locator('#popup a[href*="zh.wikipedia.org"]').count(),
        )
        await close_popup(pg)

        await check_term_modal(
            pg,
            wiki_row,
            wiki_word,
            ['科学词典', '中文维基百科 · 源条目', '贡献历史', '2023-11 快照', '节选、简化与繁体转简体', 'CC BY-SA 4.0'],
            '网页（维基释义）',
        )
        ok(
            '网页（维基释义）源条目与贡献历史链接正确',
            await pg.locator('#popup a[href="https://zh.wikipedia.org/?curid=75804"]').count() >= 1
            and await pg.locator('#popup a[href*="curid=75804"][href*="action=history"]').count() >= 1
            and await pg.locator('#popup a[href="https://creativecommons.org/licenses/by-sa/4.0/"]').count() >= 1
            and '本书编辑释义' not in await pg.locator('#popup').inner_text(),
            '',
        )
        await close_popup(pg)

        await check_term_modal(pg, occ_row, occ_word, ['科学词典', '原文术语：仅标注'], '网页（仅出现位置）')
        occ_txt = await pg.locator('#popup').inner_text()
        ok(
            '网页（仅出现位置）不标许可或维基链接',
            'CC BY-SA' not in occ_txt
            and 'MIT' not in occ_txt
            and await pg.locator('#popup a[href*="zh.wikipedia.org"]').count() == 0,
            occ_txt[:120].replace('\n', ' '),
        )
        await close_popup(pg)

        # 2) 网页：对读资料
        await pg.goto(URL + f"#{cmp_row['v']}/{cmp_row['k']}", wait_until='networkidle')
        await pg.wait_for_timeout(600)
        await pg.locator('details#modern > summary').click()
        await pg.wait_for_timeout(350)
        cmp_details = pg.locator('#modern details', has_text='词条与原文对读').first
        await cmp_details.locator('summary').first.click()
        await pg.wait_for_timeout(350)
        panel_txt = await cmp_details.locator('.panel').first.inner_text()
        ok(
            '网页对读署名含源条目、贡献历史、快照、修改说明与许可',
            all(s in panel_txt for s in ('来源条目', '贡献历史', '中文维基百科 2023-11 快照', '节选与繁简转换', 'CC BY-SA 4.0')),
            panel_txt[:180].replace('\n', ' '),
        )
        ok(
            '网页对读使用数据内条目 ID 生成链接',
            await cmp_details.locator(f'a[href="https://zh.wikipedia.org/?curid={cmp_page}"]').count() >= 1
            and await cmp_details.locator(f'a[href*="curid={cmp_page}"][href*="action=history"]').count() >= 1
            and await cmp_details.locator('a[href="https://creativecommons.org/licenses/by-sa/4.0/"]').count() >= 1,
            cmp_page,
        )

        # 3) 关于页区分适用许可
        await pg.locator('button[data-act="about"]').first.click()
        await pg.wait_for_selector('#popup[open]')
        await pg.wait_for_timeout(300)
        about_txt = await pg.locator('#popup').inner_text()
        ok(
            '关于页区分维基 CC BY-SA 与编辑释义 MIT',
            all(s in about_txt for s in ('2,826', '61', '3,435', '本书编辑释义', '不适用 CC BY-SA 4.0', 'CC BY-SA 4.0')),
            about_txt[:220].replace('\n', ' '),
        )
        await close_popup(pg)

        # 4) 离线：下载 core 离线资源后断网重载，署名仍在
        await pg.locator('button[data-act="shelf"]').first.click()
        await pg.wait_for_timeout(300)
        await pg.locator('#content button[data-act="offline"]').first.click()
        await pg.wait_for_timeout(1200)
        await pg.select_option('#pack', 'core')
        await pg.wait_for_timeout(300)
        await pg.locator('#install').click()
        offline_ready = False
        for _ in range(120):
            stage = await pg.locator('#storage').inner_text()
            if '下载完成' in stage:
                offline_ready = True
                break
            await pg.wait_for_timeout(500)
        ok('离线资源（core）下载完成', offline_ready, stage[:120])
        if not offline_ready:
            await ctx.close()
            return
        await close_popup(pg)
        await pg.evaluate("() => navigator.serviceWorker.ready")
        if not await pg.evaluate("() => !!navigator.serviceWorker.controller"):
            await pg.reload(wait_until='networkidle')
            await pg.wait_for_timeout(600)
        ok('页面已由 Service Worker 控制', await pg.evaluate("() => !!navigator.serviceWorker.controller"), '')

        await ctx.set_offline(True)
        await pg.goto(URL, wait_until='domcontentloaded')
        await pg.wait_for_selector('#page h1', timeout=15000)
        await pg.wait_for_timeout(1000)
        ok('断网重载后正文仍可打开', await pg.locator('#page h1').count() > 0, '')

        await check_term_modal(
            pg,
            editor_row,
            editor_word,
            ['本书编辑释义（项目整理）', 'MIT', '不适用 CC BY-SA 4.0'],
            '离线（编辑释义）',
            offline=True,
        )
        ok(
            '离线（编辑释义）不带维基条目链接',
            await pg.locator('#popup a[href*="zh.wikipedia.org"]').count() == 0,
            '',
        )
        await close_popup(pg)

        await check_term_modal(
            pg,
            wiki_row,
            wiki_word,
            ['中文维基百科 · 源条目', '贡献历史', '2023-11 快照', '节选、简化与繁体转简体', 'CC BY-SA 4.0'],
            '离线（维基释义）',
            offline=True,
        )
        ok(
            '离线（维基释义）源条目与贡献历史链接正确',
            await pg.locator('#popup a[href="https://zh.wikipedia.org/?curid=75804"]').count() >= 1
            and await pg.locator('#popup a[href*="curid=75804"][href*="action=history"]').count() >= 1,
            '',
        )
        await close_popup(pg)

        await pg.goto(URL + f"#{cmp_row['v']}/{cmp_row['k']}", wait_until='domcontentloaded')
        await pg.wait_for_timeout(800)
        await pg.locator('details#modern > summary').click()
        await pg.wait_for_timeout(350)
        cmp_details = pg.locator('#modern details', has_text='词条与原文对读').first
        await cmp_details.locator('summary').first.click()
        await pg.wait_for_timeout(350)
        panel_txt = await cmp_details.locator('.panel').first.inner_text()
        ok(
            '离线对读署名与维基链接仍完整',
            all(s in panel_txt for s in ('来源条目', '贡献历史', '中文维基百科 2023-11 快照', '节选与繁简转换', 'CC BY-SA 4.0'))
            and await cmp_details.locator(f'a[href="https://zh.wikipedia.org/?curid={cmp_page}"]').count() >= 1
            and await cmp_details.locator(f'a[href*="curid={cmp_page}"][href*="action=history"]').count() >= 1,
            panel_txt[:160].replace('\n', ' '),
        )
        await ctx.set_offline(False)

        ok('全流程无页面脚本错误', not errs, errs[:5])
        await ctx.close()
        await b.close()

    bad = [r for r in results if not r[1]]
    print(f'SUMMARY {len(results) - len(bad)}/{len(results)} passed', flush=True)
    return 1 if bad else 0


if __name__ == '__main__':
    if len(sys.argv) > 1 and sys.argv[1] == '--standalone':
        standalone_checks()
        bad = [r for r in results if not r[1]]
        print(f'SUMMARY {len(results) - len(bad)}/{len(results)} passed', flush=True)
        sys.exit(1 if bad else 0)
    sys.exit(asyncio.run(main()))
