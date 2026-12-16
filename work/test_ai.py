"""P1-04 版本能力与 AI 模型回归测试。

自动读取站点 assets.json 判断版本：
- 基础版（无 ai 组）：追问弹窗与离线管理不出现 AI 入口，页面不请求 ai/*。
- AI 完整版（含 ai/reader.gguf）：AI 入口与离线选项出现，模型 HEAD 长度与 checks.json 一致。
可选参数（用于缺失/损坏模型的精确提示验证）：
  --expect-prompt 文本        在追问中触发本机 AI，等待提示区出现指定文本
  --expect-offline-fail 文本  在离线管理选择“本机 AI 讲解”下载，等待状态区出现指定文本
"""
import asyncio, json, sys
from playwright.async_api import async_playwright

args = sys.argv[1:]
URL = 'http://127.0.0.1:18890/'
if args and not args[0].startswith('--'):
    URL = args.pop(0)
if not URL.endswith('/'):
    URL += '/'
def opt(name):
    if name in args:
        i = args.index(name)
        return args[i + 1] if i + 1 < len(args) else ''
    return None
EXPECT_PROMPT = opt('--expect-prompt')
EXPECT_OFFLINE_FAIL = opt('--expect-offline-fail')
FAULT = EXPECT_PROMPT is not None or EXPECT_OFFLINE_FAIL is not None
results = []
def ok(name, cond, detail=''):
    results.append((name, bool(cond), detail))
    print(('PASS ' if cond else 'FAIL ') + name + (' :: ' + str(detail) if detail else ''), flush=True)

async def close_popup(pg):
    if await pg.locator('#popup[open]').count():
        btn = pg.locator('#popup button[data-act="close"]').first
        if await btn.count():
            await btn.click(force=True)
        else:
            await pg.evaluate("document.getElementById('popup').close()")
        await pg.wait_for_timeout(300)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(headless=True)
        ctx = await b.new_context(viewport={'width': 1280, 'height': 900})
        pg = await ctx.new_page()
        errs, bad, ai_reqs = [], [], []
        pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)))
        pg.on('console', lambda m: errs.append('console.error: ' + m.text) if m.type == 'error' else None)
        pg.on('request', lambda r: ai_reqs.append(r.url) if '/ai/' in r.url else None)
        pg.on('response', lambda r: bad.append((r.status, r.url)) if r.status >= 400 and '/ai/' in r.url else None)

        assets_resp = await ctx.request.get(URL + 'assets.json?rev=9')
        checks_resp = await ctx.request.get(URL + 'checks.json?rev=9')
        assets = await assets_resp.json()
        checks = await checks_resp.json()
        ai_expected = isinstance(assets.get('ai'), list) and 'ai/reader.gguf' in assets['ai']
        ok('版本判定：assets.json 为' + ('AI 完整版' if ai_expected else '基础版'), assets_resp.ok, ('ai' in assets, len(assets)))
        if not ai_expected:
            ok('基础版清单不含 ai 组及 ai/* 条目', 'ai' not in assets and not any(k.startswith('ai/') for k in checks),
               [k for k in checks if k.startswith('ai/')][:3])

        await pg.goto(URL + '#0/0', wait_until='networkidle')
        await pg.wait_for_timeout(600)
        ok('页面加载无脚本错误', not errs, errs[:2])
        await pg.locator('button[data-act="ask"]').first.click()
        await pg.wait_for_timeout(500)
        n_generate = await pg.locator('#generate').count()
        popup_txt = await pg.locator('#popup').inner_text()
        ok('追问弹窗 AI 开关与版本一致', (n_generate == 1) == ai_expected, (n_generate, popup_txt[:60].replace('\n', ' ')))
        ok('追问弹窗 AI 文案与版本一致', ('本机 AI 讲解' in popup_txt) == ai_expected, popup_txt[:80].replace('\n', ' '))

        if EXPECT_PROMPT is not None:
            await pg.locator('#generate').check()
            await pg.locator('#question input').fill('为什么虾属于甲壳动物？')
            await pg.locator('#question').evaluate('f=>f.requestSubmit()')
            tip = ''
            for _ in range(60):
                tip = '\n'.join(await pg.locator('#chat .warm').all_inner_texts())
                if EXPECT_PROMPT in tip:
                    break
                await pg.wait_for_timeout(250)
            ok('AI 失败提示准确：' + EXPECT_PROMPT, EXPECT_PROMPT in tip, tip[:180].replace('\n', ' '))
        await close_popup(pg)

        await pg.locator('button[data-act="shelf"]').first.click()
        await pg.wait_for_timeout(500)
        has_offline = await pg.locator('button[data-act="offline"]').count()
        ok('书房有离线管理入口', has_offline > 0)
        if has_offline:
            await pg.locator('button[data-act="offline"]').first.click()
            await pg.wait_for_timeout(1100)
            opts = await pg.locator('#pack option').all_inner_texts()
            ai_opt = any('本机 AI 讲解' in o for o in opts)
            ok('离线管理 AI 选项与版本一致', ai_opt == ai_expected, opts[-4:])
            if ai_expected and not FAULT:
                head = await pg.evaluate(
                    "async()=>{const r=await fetch('ai/reader.gguf',{method:'HEAD'});return [r.status, r.headers.get('content-length'), r.headers.get('content-type')]}")
                expected = checks.get('ai/reader.gguf', [None])[0]
                ok('AI 模型可访问且长度与清单一致',
                   head[0] == 200 and expected is not None and int(head[1] or -1) == expected, (head, expected))
            if ai_expected and EXPECT_OFFLINE_FAIL is not None:
                await pg.select_option('#pack', 'ai')
                await pg.wait_for_timeout(300)
                await pg.locator('#install').click()
                stage = ''
                for _ in range(80):
                    stage = await pg.locator('#storage').inner_text()
                    if EXPECT_OFFLINE_FAIL in stage:
                        break
                    await pg.wait_for_timeout(250)
                ok('离线管理失败提示准确：' + EXPECT_OFFLINE_FAIL, EXPECT_OFFLINE_FAIL in stage, stage[:180].replace('\n', ' '))
            if not ai_expected:
                ok('基础版不请求任何 ai/* 文件', not ai_reqs, ai_reqs[:3])
            await close_popup(pg)

        if not FAULT:
            ok('无 ai/* 失败响应', not bad, bad[:3])
        if not FAULT:
            ok('全程无脚本错误', not errs, errs[:2])
        await b.close()
    badr = [r for r in results if not r[1]]
    print(f"SUMMARY {len(results)-len(badr)}/{len(results)} passed", flush=True)
    return 1 if badr else 0

sys.exit(asyncio.run(main()))
