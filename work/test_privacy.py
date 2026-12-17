"""P1-07 本地书房数据与隐私验收：明文说明、单独清理、导出、多标签页防回写、清缓存边界与重开浏览器。

用法：python work/test_privacy.py http://127.0.0.1:18859/
"""
import asyncio
import copy
import json
import os
import shutil
import sys
import tempfile
import time
from pathlib import Path

from playwright.async_api import async_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:18890/why1980/'
if not URL.endswith('/'):
    URL += '/'
KEY = 'why1980.v3.我的书房'
SNAP = 'why1980.v3.snapshot.我的书房'
GUARD = 'why1980.guard'
NOTE = '虚构笔记-隐私验收：只在本机'
DRAFT = '虚构草稿-隐私验收'
CONFLICT = '虚构冲突副本-隐私验收'
SNAP_NOTE = '虚构快照-隐私验收：旧内容'
LEGACY_NOTE = '旧版令牌迁移笔记-隐私验收'
LEGACY_SNAP = '旧版令牌迁移快照-隐私验收'
results = []


def ok(name, cond, detail=''):
    results.append((name, bool(cond), detail))
    print(('PASS ' if cond else 'FAIL ') + name + (' :: ' + str(detail) if detail else ''), flush=True)


def watch(pg, errs):
    pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)))
    pg.on('console', lambda m: errs.append('console.error: ' + m.text) if m.type == 'error' else None)


async def accept_next_dialog(pg):
    messages = []

    async def handler(d):
        messages.append(d.message)
        await d.accept()

    pg.once('dialog', handler)
    return messages


def base_state(token, guard=''):
    now = 1790000000000
    return {
        'settings': {},
        'favs': {'23/113': now},
        'words': {},
        'memos': {'23/113/article': {'text': NOTE, 'quote': '虚构摘录'}},
        'drafts': {'23/113/2/0': {'text': DRAFT, 'quote': '虚构草稿摘录'}},
        'errata': {},
        'concepts': {},
        'learned': {},
        'history': {'23/113': now},
        'progress': {'23/113': 0},
        'anchors': {},
        'versions': {
            '["memos","23/113/article",1,{"text":"x"}]': {
                'field': 'memos',
                'key': '23/113/article',
                'value': {'text': CONFLICT, 'quote': '虚构冲突摘录'},
                'time': 1,
            }
        },
        'clocks': {'memos': {'23/113/article': now}},
        'time': now,
        'lastTime': now,
        'last': '23/113',
        'resetToken': token,
    }


async def main():
    async with async_playwright() as p:
        profile = tempfile.mkdtemp(prefix='why_privacy_')
        errs = []
        try:
            ctx = await p.chromium.launch_persistent_context(
                profile, headless=True, viewport={'width': 1280, 'height': 900}
            )
            pg = ctx.pages[0] if ctx.pages else await ctx.new_page()
            watch(pg, errs)
            await pg.goto(URL, wait_until='networkidle')
            await pg.wait_for_timeout(800)
            guard0 = await pg.evaluate("() => localStorage.getItem('why1980.guard')")
            ok('首次打开建立清除令牌', bool(guard0), guard0)

            # ---- 写入虚构笔记、草稿、冲突副本、快照，以及无关应用数据 ----
            seeded = base_state(guard0)
            snap_state = copy.deepcopy(seeded)
            snap_state['memos'] = {'23/113/article': {'text': SNAP_NOTE, 'quote': '虚构快照摘录'}}
            snap_state['versions'] = {}
            await pg.evaluate(
                """([state, snap]) => {
                  localStorage.setItem('why1980.v3.我的书房', JSON.stringify(state));
                  localStorage.setItem('why1980.v3.snapshot.我的书房', JSON.stringify(snap));
                  localStorage.setItem('other.app', 'keep-me');
                  localStorage.setItem('why1980.offline-v1', 'offline-marker');
                  return caches.open('other-app-cache').then(c => c.put(new Request(location.origin + '/other-app/asset'), new Response('keep')));
                }""",
                [seeded, snap_state],
            )
            await pg.reload(wait_until='networkidle')
            await pg.wait_for_timeout(700)

            # ---- 数据与隐私说明面板 ----
            await pg.locator('button[data-act="shelf"]').first.click()
            await pg.wait_for_timeout(400)
            shelf_txt = await pg.locator('#content').inner_text()
            ok('书房有「数据与隐私」入口', '数据与隐私' in shelf_txt, shelf_txt[:120].replace('\n', ' '))
            await pg.locator('#content button[data-act="privacy"]').first.click()
            await pg.wait_for_timeout(400)
            ptxt = await pg.locator('#content').inner_text()
            ok(
                '隐私面板说明明文、同源与共享设备风险且退出登录不清除',
                '明文 JSON' in ptxt and '共享设备' in ptxt and '同一网站源' in ptxt and '退出登录不会清除' in ptxt,
                ptxt[:180].replace('\n', ' '),
            )
            ok(
                '隐私面板列出虚构数据数量与快照',
                '笔记 1 条' in ptxt and '草稿 1 条' in ptxt and '冲突副本 1 份' in ptxt and '恢复前快照 1 份' in ptxt,
                ptxt[:200].replace('\n', ' '),
            )
            ok(
                '隐私面板说明离线资源与书房清理边界',
                '不会清除这里的书房数据' in ptxt and '清除书房也不会删除离线资源' in ptxt,
                '',
            )

            # ---- 清除前导出：完整 JSON 与笔记 Markdown ----
            async with pg.expect_download() as dl:
                await pg.locator('#content button[data-act="exportAll"]').first.click()
            d = await dl.value
            data = json.loads(Path(await d.path()).read_text(encoding='utf-8'))
            exp_state = data.get('state') or {}
            exp_snap = data.get('snapshot') or {}
            ok(
                '清除前导出全部个人数据 JSON 含笔记/草稿/冲突副本/快照',
                data.get('format') == 'why1980-personal-export-v1'
                and exp_state.get('memos', {}).get('23/113/article', {}).get('text') == NOTE
                and exp_state.get('drafts', {}).get('23/113/2/0', {}).get('text') == DRAFT
                and any(v.get('value', {}).get('text') == CONFLICT for v in exp_state.get('versions', {}).values())
                and exp_snap.get('memos', {}).get('23/113/article', {}).get('text') == SNAP_NOTE
                and 'resetToken' not in exp_state
                and 'resetToken' not in exp_snap,
                (data.get('format'), list(exp_state.get('memos', {})), list(exp_snap.get('memos', {}))),
            )
            async with pg.expect_download() as dl2:
                await pg.locator('#content button[data-act="exportNotes"]').first.click()
            d2 = await dl2.value
            md = Path(await d2.path()).read_text(encoding='utf-8')
            ok('清除前可导出笔记 Markdown', NOTE in md, md[:80].replace('\n', ' '))
            await pg.locator('#popup button[aria-label="关闭"]').first.click()
            await pg.wait_for_timeout(300)

            # ---- 清离线资源：只删缓存与离线标记，书房记录/快照保留 ----
            await pg.evaluate(
                """async () => {
                  const a = await caches.open('why1980-reader-test-privacy');
                  await a.put(new Request(location.origin + '/why1980/test-offline'), new Response('x'));
                }"""
            )
            await pg.locator('button[data-act="shelf"]').first.click()
            await pg.wait_for_timeout(300)
            await pg.locator('#content button[data-act="offline"]').first.click()
            await pg.wait_for_timeout(1300)
            msgs = await accept_next_dialog(pg)
            await pg.locator('#erase').click()
            await pg.wait_for_function(
                "() => document.getElementById('storage').textContent.includes('已清除离线资源')", timeout=15000
            )
            await pg.wait_for_timeout(300)
            offline_msg = msgs[0] if msgs else ''
            stage = await pg.locator('#storage').inner_text()
            ok(
                '清离线弹窗说明只删缓存且保留书房/快照并指向单独清除入口',
                '离线缓存' in offline_msg and '笔记、草稿、冲突副本和恢复前快照会保留' in offline_msg and '数据与隐私' in offline_msg,
                offline_msg.replace('\n', ' | ')[:160],
            )
            ok('清离线后提示与范围一致', '已清除离线资源' in stage and '书房记录与快照仍保留' in stage, stage)
            after_offline = await pg.evaluate(
                """async () => ({
                  state: JSON.parse(localStorage.getItem('why1980.v3.我的书房')),
                  snapshot: JSON.parse(localStorage.getItem('why1980.v3.snapshot.我的书房')),
                  guard: localStorage.getItem('why1980.guard'),
                  other: localStorage.getItem('other.app'),
                  offlineKey: localStorage.getItem('why1980.offline-v1'),
                  caches: await caches.keys()
                })"""
            )
            ok(
                '清离线后笔记/草稿/冲突副本/快照仍在',
                after_offline['state']['memos']['23/113/article']['text'] == NOTE
                and after_offline['state']['drafts']['23/113/2/0']['text'] == DRAFT
                and CONFLICT in json.dumps(after_offline['state']['versions'], ensure_ascii=False)
                and after_offline['snapshot']['memos']['23/113/article']['text'] == SNAP_NOTE,
                '',
            )
            ok(
                '清离线删除离线缓存与离线标记、保留其他应用数据',
                'why1980-reader-test-privacy' not in after_offline['caches']
                and 'other-app-cache' in after_offline['caches']
                and after_offline['offlineKey'] is None
                and after_offline['other'] == 'keep-me',
                after_offline['caches'],
            )
            await pg.locator('#popup button[aria-label="关闭"]').first.click()
            await pg.wait_for_timeout(300)

            # 重新放入离线标记与缓存，验证清书房不会误删离线资源
            await pg.evaluate(
                """async () => {
                  localStorage.setItem('why1980.offline-v1', 'offline-marker-2');
                  const c = await caches.open('why1980-reader-test-keep');
                  await c.put(new Request(location.origin + '/why1980/keep'), new Response('k'));
                }"""
            )

            # ---- 多标签页：A 清除时 B 持有旧状态，阻止写回 ----
            pgB = await ctx.new_page()
            watch(pgB, errs)
            await pgB.goto(URL, wait_until='networkidle')
            await pgB.wait_for_timeout(700)
            b_before = await pgB.evaluate("() => localStorage.getItem('why1980.v3.我的书房') || ''")
            ok('第二标签页打开时持有旧书房', NOTE in b_before, b_before[:60])

            await pg.locator('button[data-act="shelf"]').first.click()
            await pg.wait_for_timeout(300)
            await pg.locator('#content button[data-act="privacy"]').first.click()
            await pg.wait_for_timeout(300)
            msgs = await accept_next_dialog(pg)
            try:
                await pg.locator('#content button[data-act="clearStudy"]').first.click(timeout=5000)
            except Exception:
                pass
            await pg.wait_for_timeout(1200)
            await pg.wait_for_load_state('networkidle')
            await pg.wait_for_timeout(700)
            clear_msg = msgs[0] if msgs else ''
            ok(
                '清除书房确认弹窗列出范围、快照数量与不可恢复/导出提醒',
                '清除本机全部书房数据' in clear_msg
                and '恢复前快照（1 份）' in clear_msg
                and '不会删除：离线下载的书籍与模型' in clear_msg
                and '此操作不可恢复' in clear_msg,
                clear_msg.replace('\n', ' | ')[:180],
            )
            # B 标签页：触发滚动/离开保存路径，旧状态不得写回
            try:
                await pgB.evaluate(
                    "() => { window.dispatchEvent(new Event('scroll')); window.dispatchEvent(new Event('pagehide')); }"
                )
            except Exception:
                pass
            await pgB.wait_for_timeout(1200)
            a_after = await pg.evaluate(
                """async () => ({
                  personal: Object.keys(localStorage).filter(k => k === 'why1980.v3' || k.startsWith('why1980.v3.')),
                  all: Object.fromEntries(Object.entries(localStorage)),
                  guard: localStorage.getItem('why1980.guard'),
                  caches: await caches.keys()
                })"""
            )
            try:
                await pgB.wait_for_load_state('networkidle', timeout=5000)
            except Exception:
                pass
            await pgB.wait_for_timeout(500)
            b_after = await pgB.evaluate(
                """() => ({
                  state: localStorage.getItem('why1980.v3.我的书房'),
                  snapshot: localStorage.getItem('why1980.v3.snapshot.我的书房'),
                  guard: localStorage.getItem('why1980.guard'),
                  all: JSON.stringify(localStorage)
                })"""
            )
            a_all_text = json.dumps(a_after['all'], ensure_ascii=False)
            a_state = json.loads(a_after['all'].get('why1980.v3.我的书房') or 'null')
            ok(
                '清除后本机个人键与快照被删除且令牌换新',
                a_after['guard'] != guard0
                and 'why1980.v3.snapshot.我的书房' not in a_after['all']
                and (
                    a_state is None
                    or (
                        a_state.get('resetToken') == a_after['guard']
                        and not a_state.get('memos')
                        and not a_state.get('drafts')
                        and not a_state.get('versions')
                    )
                )
                and NOTE not in a_all_text
                and DRAFT not in a_all_text
                and CONFLICT not in a_all_text
                and SNAP_NOTE not in a_all_text,
                (a_after['guard'], a_after['personal'], list((a_state or {}).get('memos', {}))),
            )
            ok(
                '第二标签页无法把旧状态/旧快照写回',
                b_after['guard'] == a_after['guard']
                and SNAP_NOTE not in (b_after['state'] or '')
                and b_after['snapshot'] is None
                and NOTE not in json.dumps(b_after['all'], ensure_ascii=False)
                and 'why1980.v3.snapshot.我的书房' not in b_after['all'],
                (b_after['guard'], (b_after['state'] or '')[:80]),
            )
            ok(
                '清书房不删除离线资源与其他应用数据',
                a_after['all'].get('why1980.offline-v1') == 'offline-marker-2'
                and a_after['all'].get('other.app') == 'keep-me'
                and 'why1980-reader-test-keep' in a_after['caches']
                and 'other-app-cache' in a_after['caches'],
                a_after['caches'],
            )

            # 清书房后无法从本地快照恢复，面板计数归零
            await pg.locator('button[data-act="shelf"]').first.click()
            await pg.wait_for_timeout(300)
            await pg.locator('#content button[data-act="sync"]').first.click()
            await pg.wait_for_timeout(300)
            undo_disabled = await pg.locator('#undoRestore').is_disabled()
            ok('清书房后「撤销上次恢复」不可用', undo_disabled, undo_disabled)
            await pg.locator('#popup button[aria-label="关闭"]').first.click()
            await pg.wait_for_timeout(300)
            await pg.locator('button[data-act="shelf"]').first.click()
            await pg.wait_for_timeout(300)
            shelf_after = await pg.locator('#content').inner_text()
            ok('清书房后书房不显示旧笔记/草稿', '虚构' not in shelf_after, shelf_after[:120].replace('\n', ' '))
            await pg.locator('#content button[data-act="privacy"]').first.click()
            await pg.wait_for_timeout(300)
            ptxt2 = await pg.locator('#content').inner_text()
            ok(
                '清书房后隐私面板计数归零且无快照',
                '笔记 0 条' in ptxt2 and '草稿 0 条' in ptxt2 and '冲突副本 0 份' in ptxt2 and '恢复前快照 0 份' in ptxt2,
                ptxt2[:160].replace('\n', ' '),
            )

            # ---- 关闭并重开浏览器（同一持久化配置） ----
            guard_new = a_after['guard']
            await ctx.close()
            ctx2 = await p.chromium.launch_persistent_context(
                profile, headless=True, viewport={'width': 1280, 'height': 900}
            )
            errs2 = []
            pg2 = ctx2.pages[0] if ctx2.pages else await ctx2.new_page()
            watch(pg2, errs2)
            await pg2.goto(URL, wait_until='networkidle')
            await pg2.wait_for_timeout(800)
            reopened = await pg2.evaluate(
                """async () => ({
                  all: JSON.stringify(localStorage),
                  guard: localStorage.getItem('why1980.guard'),
                  state: localStorage.getItem('why1980.v3.我的书房'),
                  snapshot: localStorage.getItem('why1980.v3.snapshot.我的书房'),
                  other: localStorage.getItem('other.app'),
                  offlineKey: localStorage.getItem('why1980.offline-v1'),
                  caches: await caches.keys()
                })"""
            )
            ok(
                '重开浏览器后书房仍为空且旧笔记/草稿/冲突/快照不可恢复',
                reopened['guard'] == guard_new
                and NOTE not in reopened['all']
                and DRAFT not in reopened['all']
                and CONFLICT not in reopened['all']
                and SNAP_NOTE not in reopened['all']
                and reopened['snapshot'] is None,
                (reopened['guard'], (reopened['state'] or '')[:80]),
            )
            ok(
                '重开浏览器后离线资源与其他应用数据保留',
                reopened['other'] == 'keep-me'
                and reopened['offlineKey'] == 'offline-marker-2'
                and 'why1980-reader-test-keep' in reopened['caches']
                and 'other-app-cache' in reopened['caches'],
                (reopened['offlineKey'], reopened['caches']),
            )
            await ctx2.close()

            # ---- 旧版无令牌书房与快照自动迁移 ----
            ctx3 = await p.chromium.launch_persistent_context(
                tempfile.mkdtemp(prefix='why_privacy_legacy_'), headless=True, viewport={'width': 1280, 'height': 900}
            )
            try:
                errs3 = []
                pg3 = ctx3.pages[0] if ctx3.pages else await ctx3.new_page()
                watch(pg3, errs3)
                old_state = base_state('')
                del old_state['resetToken']
                old_state['memos'] = {'23/113/article': {'text': LEGACY_NOTE, 'quote': '旧摘录'}}
                old_snap = copy.deepcopy(old_state)
                old_snap['memos'] = {'23/113/article': {'text': LEGACY_SNAP, 'quote': '旧快照摘录'}}
                js = (
                    "if(!sessionStorage.getItem('seeded')){"
                    "localStorage.setItem('why1980.v3.我的书房',"
                    + json.dumps(json.dumps(old_state, ensure_ascii=False), ensure_ascii=False)
                    + ");localStorage.setItem('why1980.v3.snapshot.我的书房',"
                    + json.dumps(json.dumps(old_snap, ensure_ascii=False), ensure_ascii=False)
                    + ");sessionStorage.setItem('seeded','1')}"
                )
                await ctx3.add_init_script(js)
                await pg3.goto(URL, wait_until='networkidle')
                await pg3.wait_for_timeout(800)
                mig = await pg3.evaluate(
                    """() => ({
                      guard: localStorage.getItem('why1980.guard'),
                      state: JSON.parse(localStorage.getItem('why1980.v3.我的书房')),
                      snapshot: JSON.parse(localStorage.getItem('why1980.v3.snapshot.我的书房'))
                    })"""
                )
                ok(
                    '旧版无令牌书房与快照迁移到当前令牌并保留内容',
                    bool(mig['guard'])
                    and mig['state'].get('resetToken') == mig['guard']
                    and mig['snapshot'].get('resetToken') == mig['guard']
                    and mig['state']['memos']['23/113/article']['text'] == LEGACY_NOTE,
                    (mig['guard'], mig['state'].get('resetToken')),
                )
                await pg3.locator('button[data-act="shelf"]').first.click()
                await pg3.wait_for_timeout(300)
                await pg3.locator('#content button[data-act="sync"]').first.click()
                await pg3.wait_for_timeout(300)
                ok('迁移后的旧快照仍可撤销恢复', not await pg3.locator('#undoRestore').is_disabled(), '')
            finally:
                await ctx3.close()

            # ---- 旧令牌状态/快照在加载时被丢弃（防旧标签页回写） ----
            ctx4 = await p.chromium.launch_persistent_context(
                tempfile.mkdtemp(prefix='why_privacy_stale_'), headless=True, viewport={'width': 1280, 'height': 900}
            )
            try:
                pg4 = ctx4.pages[0] if ctx4.pages else await ctx4.new_page()
                stale = base_state('old-token-guard')
                stale['resetToken'] = 'old-token-guard'
                stale_js = (
                    "if(!sessionStorage.getItem('stale')){"
                    "localStorage.setItem('why1980.guard','current-guard');"
                    "localStorage.setItem('why1980.v3.我的书房',"
                    + json.dumps(json.dumps(stale, ensure_ascii=False), ensure_ascii=False)
                    + ");localStorage.setItem('why1980.v3.snapshot.我的书房',"
                    + json.dumps(json.dumps(stale, ensure_ascii=False), ensure_ascii=False)
                    + ");sessionStorage.setItem('stale','1')}"
                )
                await ctx4.add_init_script(stale_js)
                await pg4.goto(URL, wait_until='networkidle')
                await pg4.wait_for_timeout(800)
                stale_after = await pg4.evaluate(
                    """() => ({
                      guard: localStorage.getItem('why1980.guard'),
                      state: localStorage.getItem('why1980.v3.我的书房'),
                      snapshot: localStorage.getItem('why1980.v3.snapshot.我的书房'),
                      all: JSON.stringify(localStorage)
                    })"""
                )
                stale_state = json.loads(stale_after['state']) if stale_after['state'] else None
                ok(
                    '旧令牌书房/快照加载时被丢弃且不能恢复',
                    stale_after['guard'] == 'current-guard'
                    and stale_after['snapshot'] is None
                    and (
                        stale_state is None
                        or (
                            stale_state.get('resetToken') == 'current-guard'
                            and not stale_state.get('memos')
                            and not stale_state.get('versions')
                        )
                    )
                    and NOTE not in stale_after['all']
                    and SNAP_NOTE not in stale_after['all'],
                    (stale_after['guard'], stale_after['snapshot'], list((stale_state or {}).get('memos', {}))),
                )
                await pg4.locator('button[data-act="shelf"]').first.click()
                await pg4.wait_for_timeout(300)
                await pg4.locator('#content button[data-act="sync"]').first.click()
                await pg4.wait_for_timeout(300)
                ok('旧令牌快照不能触发撤销恢复', await pg4.locator('#undoRestore').is_disabled(), '')
            finally:
                await ctx4.close()

            ok('全流程无页面脚本错误', not errs and not errs2 and not errs3, (errs + errs2 + errs3)[:4])
        finally:
            for _ in range(10):
                try:
                    shutil.rmtree(profile)
                    break
                except OSError:
                    time.sleep(0.3)
            for name in os.listdir(tempfile.gettempdir()):
                if name.startswith('why_privacy_legacy_') or name.startswith('why_privacy_stale_'):
                    shutil.rmtree(os.path.join(tempfile.gettempdir(), name), ignore_errors=True)
        bad = [r for r in results if not r[1]]
        print(f'SUMMARY {len(results) - len(bad)}/{len(results)} passed', flush=True)
        return 1 if bad else 0


sys.exit(asyncio.run(main()))
