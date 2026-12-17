"""P1-08 备份恢复校验验收：正常往返、旧版兼容、错误样本拒绝且不改动原书房/快照、超限、配额不足、撤销。

用法：python work/test_backup.py http://127.0.0.1:18859/
"""
import asyncio
import base64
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
PASS = 'backup-pass-123456'
MAX_BACKUP_BYTES = 16 * 1024 * 1024
NOTE_A = '备份往返笔记-A：正常数据'
DRAFT_A = '备份草稿-A'
CONFLICT_A = '备份冲突副本-A'
DRAFT_B = '备份草稿-B'
NOTE_B = '备份往返笔记-B：替换前原书房'
SNAP_NOTE = '恢复前快照标记'
LEGACY_NOTE = '旧版 v1 兼容笔记'
NOTE_C = '合并保留的原书房笔记-C'
BIG_NOTE_LEN = 1200000
results = []


def ok(name, cond, detail=''):
    results.append((name, bool(cond), detail))
    print(('PASS ' if cond else 'FAIL ') + name + (' :: ' + str(detail) if detail else ''), flush=True)


def watch(pg, errs):
    pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)))
    pg.on('console', lambda m: errs.append('console.error: ' + m.text) if m.type == 'error' else None)


DECRYPT_JS = """async ({text, pass}) => {
  const box = JSON.parse(text)
  const b = (s) => Uint8Array.from(atob(s), c => c.charCodeAt(0))
  const raw = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey'])
  const k = await crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',iterations:600000,salt:b(box.salt)}, raw, {name:'AES-GCM',length:256}, false, ['decrypt'])
  const buf = await crypto.subtle.decrypt({name:'AES-GCM', iv:b(box.iv)}, k, b(box.cipher))
  return JSON.parse(new TextDecoder().decode(buf))
}"""

ENCRYPT_JS = """async ({payload, pass}) => {
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const raw = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey'])
  const k = await crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',iterations:600000,salt}, raw, {name:'AES-GCM',length:256}, false, ['encrypt'])
  const text = typeof payload === 'string' ? payload : JSON.stringify(payload)
  const buf = await crypto.subtle.encrypt({name:'AES-GCM', iv}, k, new TextEncoder().encode(text))
  const b64 = (a) => { let s=''; for(let i=0;i<a.length;i++) s+=String.fromCharCode(a[i]); return btoa(s) }
  return JSON.stringify({format:'why1980-v1', iv:b64(iv), salt:b64(salt), cipher:b64(new Uint8Array(buf))})
}"""


def make_state(note=NOTE_A, draft=DRAFT_A, conflict=CONFLICT_A, settings=None, last='0-0', extra_memos=None):
    now = 1790000000000
    memos = {'0-0/2/0/1-2-3-4': {'text': note, 'quote': '虚构摘录', 'range': {'start': 0, 'end': 4}}}
    if extra_memos:
        memos.update(extra_memos)
    return {
        'settings': copy.deepcopy(settings) if settings is not None else {
            'size': 24,
            'line': 1.8,
            'layout': 'flow',
            'pinyin': 0,
            'notes': 1,
            'night': False,
        },
        'favs': {'0-0': now},
        'words': {'氵': 'shui'},
        'memos': memos,
        'drafts': {'0-0/2/1/range-0-4': {'text': draft, 'quote': '虚构草稿摘录'}},
        'errata': {'0-0/errata/article/1-2-3-4': {'text': '虚构勘误', 'quote': '勘误引文'}},
        'concepts': {'虚构概念': now},
        'learned': {'学': 'xue'},
        'history': {'0-0': now},
        'progress': {'0-0': 120},
        'anchors': {'0-0': {'y': 120, 'layout': 'flow'}},
        'versions': {
            '["memos","0-0/2/0/1-2-3-4",1,{"text":"x"}]': {
                'field': 'memos',
                'key': '0-0/2/0/1-2-3-4',
                'value': {'text': conflict, 'quote': '冲突引文'},
                'time': 1,
            }
        },
        'clocks': {},
        'time': now,
        'lastTime': now,
        'last': last,
    }


def payload_v2(state, user='我的书房'):
    return {
        'version': 2,
        'kind': 'why1980-backup',
        'exportedAt': '2026-12-17T02:00:00.000Z',
        'user': user,
        'state': state,
    }


async def seed(pg, state, snapshot=None):
    """先打开同源静态文件（不加载应用脚本），写入书房后再进入应用，避免旧页面写回。"""
    await pg.goto(URL + 'assets.json', wait_until='load')
    await pg.wait_for_timeout(200)
    await pg.evaluate(
        """([state, snap]) => {
          const token = localStorage.getItem('why1980.guard')
          const put = (obj) => Object.assign(structuredClone(obj), {resetToken: token})
          localStorage.setItem('why1980.v3.我的书房', JSON.stringify(put(state)))
          if (snap) localStorage.setItem('why1980.v3.snapshot.我的书房', JSON.stringify(put(snap)))
          else localStorage.removeItem('why1980.v3.snapshot.我的书房')
        }""",
        [state, snapshot],
    )
    await pg.goto(URL + '#home', wait_until='networkidle')
    await pg.wait_for_timeout(700)


async def open_sync(pg):
    await pg.locator('button[data-act="shelf"]').first.click()
    await pg.wait_for_timeout(350)
    await pg.locator('#content button[data-act="sync"]').first.click()
    await pg.wait_for_timeout(450)


async def save_file(tmpdir, name, text):
    path = os.path.join(tmpdir, name)
    with open(path, 'w', encoding='utf-8', newline='\n') as f:
        f.write(text)
    return path


async def close_modal(pg):
    try:
        if await pg.locator('#popup').get_attribute('open') is not None:
            await pg.locator('#popup button[aria-label="关闭"]').first.click()
            await pg.wait_for_timeout(400)
    except Exception:
        pass


async def state_and_snap(pg):
    return await pg.evaluate(
        """() => ({
          state: localStorage.getItem('why1980.v3.我的书房'),
          snap: localStorage.getItem('why1980.v3.snapshot.我的书房'),
          guard: localStorage.getItem('why1980.guard')
        })"""
    )


async def main():
    async with async_playwright() as p:
        profile = tempfile.mkdtemp(prefix='why_backup_')
        tmpdir = tempfile.mkdtemp(prefix='why_backup_files_')
        errs = []
        ctx = None
        try:
            ctx = await p.chromium.launch_persistent_context(
                profile, headless=True, viewport={'width': 1280, 'height': 900}
            )
            pg = ctx.pages[0] if ctx.pages else await ctx.new_page()
            watch(pg, errs)
            await pg.goto(URL + '#home', wait_until='networkidle')
            await pg.wait_for_timeout(700)

            # ---------- 1. 正常导出：v2 payload 且不含清除令牌 ----------
            await seed(pg, make_state())
            await open_sync(pg)
            await pg.fill('#secret', PASS)
            async with pg.expect_download() as dl:
                await pg.locator('#backup').click()
            d = await dl.value
            raw_backup_a = Path(await d.path()).read_text(encoding='utf-8')
            env = json.loads(raw_backup_a)
            ok('导出信封保持 why1980-v1 且含 iv/salt/cipher', env.get('format') == 'why1980-v1' and len(base64.b64decode(env['iv'])) == 12 and len(base64.b64decode(env['salt'])) == 16, list(env))
            dec = await pg.evaluate(DECRYPT_JS, {'text': raw_backup_a, 'pass': PASS})
            ok(
                '新备份 payload 带 version 2 与 kind 且不含 resetToken',
                dec.get('version') == 2
                and dec.get('kind') == 'why1980-backup'
                and dec.get('user') == '我的书房'
                and isinstance(dec.get('state'), dict)
                and 'resetToken' not in dec['state']
                and dec['state']['memos']['0-0/2/0/1-2-3-4']['text'] == NOTE_A,
                (dec.get('version'), list(dec.get('state', {}).keys())[:6]),
            )
            ok(
                '新备份含完整集合与设置',
                all(k in dec['state'] for k in ['settings', 'favs', 'words', 'memos', 'drafts', 'errata', 'concepts', 'learned', 'history', 'progress', 'anchors', 'versions', 'clocks', 'last', 'time', 'lastTime'])
                and dec['state']['settings']['size'] == 24
                and dec['state']['drafts']['0-0/2/1/range-0-4']['text'] == DRAFT_A,
                '',
            )
            backup_a_path = await save_file(tmpdir, 'backupA.json', raw_backup_a)
            await close_modal(pg)

            # ---------- 2. 完整恢复（replace）与撤销恢复 ----------
            state_b = make_state(note=NOTE_B, draft=DRAFT_B, conflict='冲突B', settings={'size': 27, 'line': 2.1, 'layout': 'flow'})
            await seed(pg, state_b)
            before_b = await state_and_snap(pg)
            await open_sync(pg)
            await pg.select_option('#restoreMode', 'replace')
            await pg.fill('#secret', PASS)
            msgs = []

            async def accept_dialog(dialog):
                msgs.append(dialog.message)
                await dialog.accept()

            pg.on('dialog', accept_dialog)
            await pg.set_input_files('#restore', backup_a_path)
            await pg.wait_for_function(
                """(note) => {
                  try {
                    const s = JSON.parse(localStorage.getItem('why1980.v3.我的书房'))
                    return s.memos['0-0/2/0/1-2-3-4'].text === note
                  } catch { return false }
                }""",
                arg=NOTE_A,
                timeout=20000,
            )
            pg.remove_listener('dialog', accept_dialog)
            await pg.wait_for_timeout(500)
            after_restore = await pg.evaluate(
                """() => ({
                  state: JSON.parse(localStorage.getItem('why1980.v3.我的书房')),
                  snap: JSON.parse(localStorage.getItem('why1980.v3.snapshot.我的书房'))
                })"""
            )
            ok('完整恢复后笔记/草稿/冲突副本/设置来自备份', after_restore['state']['memos']['0-0/2/0/1-2-3-4']['text'] == NOTE_A and after_restore['state']['drafts']['0-0/2/1/range-0-4']['text'] == DRAFT_A and any(v['value']['text'] == CONFLICT_A for v in after_restore['state']['versions'].values()) and after_restore['state']['settings'].get('size') == 24, after_restore['state'].get('settings'))
            ok('恢复前快照保存的是原书房 B', after_restore['snap']['memos']['0-0/2/0/1-2-3-4']['text'] == NOTE_B and after_restore['snap']['settings'].get('size') == 27, '')
            ok('确认框提示读取「我的书房」的备份', msgs and '我的书房' in msgs[0] and '完整替换当前书房' in msgs[0], msgs[0][:80] if msgs else '')

            # 撤销恢复
            await open_sync(pg)
            undo_disabled = await pg.locator('#undoRestore').is_disabled()
            ok('恢复后可撤销（撤销按钮可用）', not undo_disabled, undo_disabled)
            pg.on('dialog', accept_dialog)
            await pg.locator('#undoRestore').click()
            await pg.wait_for_function(
                """(note) => {
                  try {
                    const s = JSON.parse(localStorage.getItem('why1980.v3.我的书房'))
                    return s.memos['0-0/2/0/1-2-3-4'].text === note
                  } catch { return false }
                }""",
                arg=NOTE_B,
                timeout=20000,
            )
            pg.remove_listener('dialog', accept_dialog)
            await pg.wait_for_timeout(500)
            after_undo = await pg.evaluate(
                """() => ({
                  state: JSON.parse(localStorage.getItem('why1980.v3.我的书房')),
                  snap: JSON.parse(localStorage.getItem('why1980.v3.snapshot.我的书房'))
                })"""
            )
            ok('撤销恢复回到读取前书房 B，快照改为恢复前状态 A', after_undo['state']['memos']['0-0/2/0/1-2-3-4']['text'] == NOTE_B and after_undo['state']['settings'].get('size') == 27 and after_undo['snap']['memos']['0-0/2/0/1-2-3-4']['text'] == NOTE_A, '')
            await close_modal(pg)

            # ---------- 3. 合并恢复 ----------
            state_c = make_state(note='原书房另一条', extra_memos={'0-1/article': {'text': NOTE_C, 'quote': '原书房引文'}})
            state_c['memos'] = {
                '0-2/article': {'text': '原书房未备份笔记', 'quote': '原书房引文'},
                '0-1/article': {'text': NOTE_C, 'quote': '原书房引文'},
            }
            state_c['versions'] = {}
            state_c['clocks'] = {}
            await seed(pg, state_c)
            await open_sync(pg)
            await pg.select_option('#restoreMode', 'merge')
            await pg.fill('#secret', PASS)
            pg.on('dialog', accept_dialog)
            await pg.set_input_files('#restore', backup_a_path)
            await pg.wait_for_function(
                """(pair) => {
                  try {
                    const s = JSON.parse(localStorage.getItem('why1980.v3.我的书房'))
                    return s.memos['0-1/article'] && s.memos['0-1/article'].text === pair[0]
                      && s.memos['0-0/2/0/1-2-3-4'] && s.memos['0-0/2/0/1-2-3-4'].text === pair[1]
                  } catch { return false }
                }""",
                arg=[NOTE_C, NOTE_A],
                timeout=20000,
            )
            pg.remove_listener('dialog', accept_dialog)
            await pg.wait_for_timeout(400)
            merged = await pg.evaluate("() => JSON.parse(localStorage.getItem('why1980.v3.我的书房'))")
            ok('合并恢复保留原书房笔记并合入备份笔记', merged['memos'].get('0-1/article', {}).get('text') == NOTE_C and merged['memos'].get('0-0/2/0/1-2-3-4', {}).get('text') == NOTE_A, list(merged['memos']))
            await close_modal(pg)

            # ---------- 4. 旧版 v1 兼容（无 version、缺新集合、含 resetToken） ----------
            legacy_state = {
                'settings': {'size': 22},
                'favs': {'0-0': 1790000000000},
                'words': {},
                'memos': {'0-0/article': {'text': LEGACY_NOTE, 'quote': '旧备份引文'}},
                'history': {'0-0': 1790000000000},
                'time': 1790000000000,
                'last': '0-0',
                'resetToken': 'legacy-token-old',
            }
            legacy_envelope = await pg.evaluate(ENCRYPT_JS, {'payload': {'user': '旧书房', 'state': legacy_state}, 'pass': PASS})
            legacy_path = await save_file(tmpdir, 'legacy.json', legacy_envelope)
            await seed(pg, make_state())
            await open_sync(pg)
            await pg.select_option('#restoreMode', 'replace')
            await pg.fill('#secret', PASS)
            pg.on('dialog', accept_dialog)
            await pg.set_input_files('#restore', legacy_path)
            await pg.wait_for_function(
                """(note) => {
                  try { return JSON.parse(localStorage.getItem('why1980.v3.我的书房')).memos['0-0/article'].text === note } catch { return false }
                }""",
                arg=LEGACY_NOTE,
                timeout=20000,
            )
            pg.remove_listener('dialog', accept_dialog)
            await pg.wait_for_timeout(500)
            legacy_now = await pg.evaluate(
                """() => ({
                  state: JSON.parse(localStorage.getItem('why1980.v3.我的书房')),
                  guard: localStorage.getItem('why1980.guard')
                })"""
            )
            ok(
                '旧版 v1 备份可恢复并补齐新集合、剥离旧令牌',
                legacy_now['state']['memos']['0-0/article']['text'] == LEGACY_NOTE
                and all(k in legacy_now['state'] for k in ['drafts', 'errata', 'concepts', 'learned', 'progress', 'anchors', 'versions', 'clocks', 'lastTime'])
                and legacy_now['state'].get('resetToken') == legacy_now['guard']
                and legacy_now['state'].get('resetToken') != 'legacy-token-old',
                legacy_now['state'].get('resetToken'),
            )
            await close_modal(pg)

            # ---------- 5. 错误样本：明确拒绝且原记录/快照逐字节不变 ----------
            snap_sentinel = make_state(note=SNAP_NOTE)
            await seed(pg, make_state(), snapshot=snap_sentinel)
            await open_sync(pg)
            await pg.select_option('#restoreMode', 'replace')
            await pg.fill('#secret', PASS)
            baseline = await state_and_snap(pg)

            def v2_mut(mutator):
                st = make_state()
                mutator(st)
                return json.dumps(payload_v2(st), ensure_ascii=False)

            samples = [
                ('非数值字号', '阅读设置 "size"', v2_mut(lambda s: s['settings'].__setitem__('size', '20px'))),
                ('字符串行距', '阅读设置 "line"', v2_mut(lambda s: s['settings'].__setitem__('line', '1.8'))),
                ('数组型笔记', '笔记格式无效', v2_mut(lambda s: s.__setitem__('memos', []))),
                ('字符串型历史', '阅读足迹格式无效', v2_mut(lambda s: s.__setitem__('history', 'not-a-map'))),
                ('笔记条目缺文字', '笔记文字内容无效', v2_mut(lambda s: s['memos'].__setitem__('0-0/article', {'quote': 'q'}))),
                ('笔记范围倒置', '笔记范围无效', v2_mut(lambda s: s['memos'].__setitem__('0-0/article', {'text': 't', 'quote': 'q', 'range': {'start': 5, 'end': 2}}))),
                ('冲突副本非法类型', '冲突副本类型无效', v2_mut(lambda s: s['versions'][next(iter(s['versions']))].__setitem__('field', 'favs'))),
                ('修改时间非数字', '修改时间记录值无效', v2_mut(lambda s: s.__setitem__('clocks', {'memos': {'0-0/article': 'x'}}))),
                ('续读位置缺失引用', '续读位置指向不存在的篇目', v2_mut(lambda s: s.__setitem__('last', '999-999'))),
                ('未知设置项', '未知的阅读设置项', v2_mut(lambda s: s['settings'].__setitem__('evil', 'x'))),
                ('缺顶层字段', '备份内容不完整：缺少 memos', v2_mut(lambda s: s.pop('memos'))),
                ('v2 含清除令牌', '包含本机清除令牌', v2_mut(lambda s: s.__setitem__('resetToken', 'x'))),
                ('非对象状态', '书房状态格式无效', json.dumps(payload_v2([]), ensure_ascii=False)),
                ('未知版本', '备份版本不受支持', json.dumps({'version': 3, 'kind': 'why1980-backup', 'exportedAt': '2026-12-17T00:00:00Z', 'user': 'x', 'state': make_state()}, ensure_ascii=False)),
                ('旧版类型错误也拒绝', '阅读设置 "size"', json.dumps({'user': '旧书房', 'state': {**legacy_state, 'settings': {'size': '20px'}}}, ensure_ascii=False)),
                ('v1 含未知字段拒绝', '书房状态包含未知字段', json.dumps({'user': '旧书房', 'state': {**legacy_state, 'settings': {}, 'evil': 1}}, ensure_ascii=False)),
                ('payload 非 JSON 文本', '备份内容不是有效的 JSON', 'not a json object'),
            ]
            for idx, (name, expected, payload_text) in enumerate(samples):
                envelope_text = await pg.evaluate(ENCRYPT_JS, {'payload': payload_text, 'pass': PASS})
                path = await save_file(tmpdir, 'err_%02d.json' % idx, envelope_text)
                await pg.evaluate("() => { const e=document.getElementById('syncstatus'); if(e) e.textContent='' }")
                await pg.set_input_files('#restore', path)
                try:
                    await pg.wait_for_function(
                        "(exp) => { const e=document.getElementById('syncstatus'); return !!e && e.textContent.includes(exp) }",
                        arg=expected,
                        timeout=15000,
                    )
                    shown = await pg.locator('#syncstatus').inner_text()
                    got = '读取失败：' in shown
                except Exception:
                    got = False
                    shown = await pg.locator('#syncstatus').inner_text()
                cur = await state_and_snap(pg)
                ok(
                    '拒绝错误样本（%s）且原记录/快照未变' % name,
                    got and cur['state'] == baseline['state'] and cur['snap'] == baseline['snap'],
                    shown[:100],
                )

            # 口令错误与密文篡改（复用有效备份 A）
            await pg.evaluate("() => { const e=document.getElementById('syncstatus'); if(e) e.textContent='' }")
            await pg.fill('#secret', 'wrong-password-123')
            await pg.set_input_files('#restore', backup_a_path)
            await pg.wait_for_function(
                "() => document.getElementById('syncstatus').textContent.includes('口令错误，或备份文件已损坏')",
                timeout=15000,
            )
            cur = await state_and_snap(pg)
            ok('错误口令明确拒绝且原记录/快照未变', cur['state'] == baseline['state'] and cur['snap'] == baseline['snap'], await pg.locator('#syncstatus').inner_text())

            await pg.fill('#secret', PASS)
            bad_env = json.loads(raw_backup_a)
            raw_cipher = bytearray(base64.b64decode(bad_env['cipher']))
            raw_cipher[10] ^= 0x01
            bad_env['cipher'] = base64.b64encode(bytes(raw_cipher)).decode()
            tampered_path = await save_file(tmpdir, 'tampered.json', json.dumps(bad_env))
            await pg.evaluate("() => { const e=document.getElementById('syncstatus'); if(e) e.textContent='' }")
            await pg.set_input_files('#restore', tampered_path)
            await pg.wait_for_function(
                "() => document.getElementById('syncstatus').textContent.includes('口令错误，或备份文件已损坏')",
                timeout=15000,
            )
            cur = await state_and_snap(pg)
            ok('密文篡改被 AES-GCM 拒绝且原记录/快照未变', cur['state'] == baseline['state'] and cur['snap'] == baseline['snap'], await pg.locator('#syncstatus').inner_text())

            # 信封错误
            env_cases = []
            e1 = json.loads(raw_backup_a)
            e1['format'] = 'other'
            env_cases.append(('信封格式不匹配', '文件格式不匹配', json.dumps(e1)))
            e2 = json.loads(raw_backup_a)
            e2['iv'] = base64.b64encode(b'abc').decode()
            env_cases.append(('iv 长度错误', 'iv 长度', json.dumps(e2)))
            e3 = json.loads(raw_backup_a)
            e3['salt'] = base64.b64encode(b'123').decode()
            env_cases.append(('salt 长度错误', 'salt 长度', json.dumps(e3)))
            e4 = json.loads(raw_backup_a)
            e4['cipher'] = '@@@@'
            env_cases.append(('密文 base64 无效', '密文编码', json.dumps(e4)))
            e5 = json.loads(raw_backup_a)
            e5['extra'] = 1
            env_cases.append(('信封未知字段', '未知字段', json.dumps(e5)))
            for idx, (name, expected, text) in enumerate(env_cases):
                path = await save_file(tmpdir, 'env_%02d.json' % idx, text)
                await pg.evaluate("() => { const e=document.getElementById('syncstatus'); if(e) e.textContent='' }")
                await pg.set_input_files('#restore', path)
                try:
                    await pg.wait_for_function(
                        "(exp) => { const e=document.getElementById('syncstatus'); return !!e && e.textContent.includes(exp) }",
                        arg=expected,
                        timeout=15000,
                    )
                    got = True
                except Exception:
                    got = False
                cur = await state_and_snap(pg)
                ok('拒绝错误信封（%s）且原记录/快照未变' % name, got and cur['state'] == baseline['state'] and cur['snap'] == baseline['snap'], '')

            # 非 JSON 文件与超过 16 MB 文件
            bad_json_path = await save_file(tmpdir, 'bad.json', 'not json at all')
            await pg.evaluate("() => { const e=document.getElementById('syncstatus'); if(e) e.textContent='' }")
            await pg.set_input_files('#restore', bad_json_path)
            await pg.wait_for_function("() => document.getElementById('syncstatus').textContent.includes('不是有效的 JSON')", timeout=15000)
            ok('非 JSON 备份文件明确拒绝', True, '')

            big_path = os.path.join(tmpdir, 'big.json')
            with open(big_path, 'wb') as f:
                f.truncate(MAX_BACKUP_BYTES + 1)
            await pg.evaluate("() => { const e=document.getElementById('syncstatus'); if(e) e.textContent='' }")
            await pg.set_input_files('#restore', big_path)
            await pg.wait_for_function("() => document.getElementById('syncstatus').textContent.includes('备份文件超过 16 MB 上限')", timeout=15000)
            cur = await state_and_snap(pg)
            ok('超过 16 MB 的备份文件在读取前被拒绝且原记录/快照未变', cur['state'] == baseline['state'] and cur['snap'] == baseline['snap'], await pg.locator('#syncstatus').inner_text())

            # WebDAV 拉取：有效备份成功、超限响应被拒绝
            routed = {'mode': 'ok'}
            dav_state = make_state(note='WebDAV 拉取笔记-D', draft='WebDAV 草稿-D')
            dav_env = await pg.evaluate(ENCRYPT_JS, {'payload': payload_v2(dav_state), 'pass': PASS})

            async def route_handler(route):
                if routed['mode'] == 'big':
                    body = (b'a' * (MAX_BACKUP_BYTES + 100)).decode()
                else:
                    body = dav_env
                await route.fulfill(
                    status=200,
                    headers={'content-type': 'application/json', 'access-control-allow-origin': '*'},
                    body=body,
                )

            await ctx.route('https://dav.example.test/**', route_handler)
            await pg.fill('#cloud', 'https://dav.example.test/reading.json')
            await pg.fill('#pass', '')
            await pg.select_option('#restoreMode', 'replace')
            pg.on('dialog', accept_dialog)
            await pg.locator('#pull').click()
            await pg.wait_for_function(
                """(note) => {
                  try { return JSON.parse(localStorage.getItem('why1980.v3.我的书房')).memos['0-0/2/0/1-2-3-4'].text === note } catch { return false }
                }""",
                arg='WebDAV 拉取笔记-D',
                timeout=25000,
            )
            pg.remove_listener('dialog', accept_dialog)
            ok('WebDAV 拉取有效加密备份可恢复', True, '')
            await pg.wait_for_timeout(500)
            await open_sync(pg)
            await pg.select_option('#restoreMode', 'replace')
            await pg.fill('#secret', PASS)
            await pg.fill('#cloud', 'https://dav.example.test/big.json')
            routed['mode'] = 'big'
            baseline2 = await state_and_snap(pg)
            await pg.evaluate("() => { const e=document.getElementById('syncstatus'); if(e) e.textContent='' }")
            await pg.locator('#pull').click()
            await pg.wait_for_function("() => document.getElementById('syncstatus').textContent.includes('备份文件超过 16 MB 上限')", timeout=30000)
            cur = await state_and_snap(pg)
            ok('WebDAV 超限响应被拒绝且原记录/快照未变', cur['state'] == baseline2['state'] and cur['snap'] == baseline2['snap'], await pg.locator('#syncstatus').inner_text())
            await ctx.unroute('https://dav.example.test/**')
            await close_modal(pg)

            # ---------- 6. 配额不足：恢复失败且不改变原书房/快照 ----------
            big_state = make_state(note='大笔记' + ('字' * BIG_NOTE_LEN))
            await seed(pg, big_state)
            await open_sync(pg)
            await pg.fill('#secret', PASS)
            async with pg.expect_download() as dl_big:
                await pg.locator('#backup').click()
            big_backup_path = await (await dl_big.value).path()
            await close_modal(pg)

            await seed(pg, make_state(), snapshot=snap_sentinel)
            pre_quota = await state_and_snap(pg)
            await open_sync(pg)
            await pg.select_option('#restoreMode', 'replace')
            await pg.fill('#secret', PASS)
            filled = await pg.evaluate(
                """() => {
                  let keys = 0
                  for (const step of [262144, 65536, 8192, 1024]) {
                    const chunk = 'f'.repeat(step)
                    try {
                      for (let i = 0; ; i++) {
                        localStorage.setItem('filler.' + step + '.' + i, chunk)
                        keys++
                      }
                    } catch {}
                  }
                  return keys
                }"""
            )
            pg.on('dialog', accept_dialog)
            await pg.set_input_files('#restore', big_backup_path)
            try:
                await pg.wait_for_function(
                    "() => { const e=document.getElementById('syncstatus'); return !!e && e.textContent.includes('存储空间不足') }",
                    timeout=30000,
                )
                quota_shown = await pg.locator('#syncstatus').inner_text()
                quota_ok = True
            except Exception:
                quota_ok = False
                quota_shown = await pg.locator('#syncstatus').inner_text() if await pg.locator('#syncstatus').count() else ''
            pg.remove_listener('dialog', accept_dialog)
            post_quota = await state_and_snap(pg)
            post_state = json.loads(post_quota['state'])
            ok(
                '配额不足时明确提示且原记录/快照未变',
                quota_ok
                and '存储空间不足' in quota_shown
                and post_state['memos']['0-0/2/0/1-2-3-4']['text'] == NOTE_A
                and len(post_state['memos']['0-0/2/0/1-2-3-4']['text']) < 1000
                and post_quota['snap'] == pre_quota['snap'],
                (quota_shown[:90], filled),
            )
            await pg.evaluate(
                """() => {
                  for (const k of Object.keys(localStorage)) if (k.startsWith('filler.')) localStorage.removeItem(k)
                }"""
            )
            await pg.wait_for_timeout(300)

            # 快照写入失败时回滚已写入的新状态
            await seed(pg, make_state(), snapshot=snap_sentinel)
            pre_snapfail = await state_and_snap(pg)
            await open_sync(pg)
            await pg.select_option('#restoreMode', 'replace')
            await pg.fill('#secret', PASS)
            await pg.evaluate(
                """() => {
                  window.__failSnap = true
                  if (!Storage.prototype.__origSetItem) {
                    Storage.prototype.__origSetItem = Storage.prototype.setItem
                    const orig = Storage.prototype.__origSetItem
                    Storage.prototype.setItem = function (k, v) {
                      if (this === localStorage && window.__failSnap && String(k).startsWith('why1980.v3.snapshot.')) {
                        window.__failSnap = false
                        throw new DOMException('quota test', 'QuotaExceededError')
                      }
                      return orig.call(this, k, v)
                    }
                  }
                }"""
            )
            b_state = make_state(note='快照失败测试-B', draft=DRAFT_B)
            b_env = await pg.evaluate(ENCRYPT_JS, {'payload': payload_v2(b_state), 'pass': PASS})
            b_path = await save_file(tmpdir, 'backupB.json', b_env)
            pg.on('dialog', accept_dialog)
            await pg.set_input_files('#restore', b_path)
            try:
                await pg.wait_for_function(
                    "() => document.getElementById('syncstatus').textContent.includes('未能保存恢复前快照')",
                    timeout=25000,
                )
                snapfail_ok = True
                snapfail_msg = await pg.locator('#syncstatus').inner_text()
            except Exception:
                snapfail_ok = False
                snapfail_msg = await pg.locator('#syncstatus').inner_text()
            pg.remove_listener('dialog', accept_dialog)
            post_snapfail = await state_and_snap(pg)
            ps = json.loads(post_snapfail['state'])
            ok(
                '快照写入失败时回滚新状态并保留原快照',
                snapfail_ok
                and '未能保存恢复前快照' in snapfail_msg
                and ps['memos']['0-0/2/0/1-2-3-4']['text'] == NOTE_A
                and all(v['value']['text'] != '快照失败测试-B' for v in ps['versions'].values())
                and post_snapfail['snap'] == pre_snapfail['snap'],
                snapfail_msg[:100],
            )

            ok('全程无页面脚本错误', not errs, errs[:3])
        finally:
            if ctx:
                try:
                    await ctx.close()
                except Exception:
                    pass
            for _ in range(3):
                shutil.rmtree(profile, ignore_errors=True)
                shutil.rmtree(tmpdir, ignore_errors=True)
                if not os.path.exists(profile) and not os.path.exists(tmpdir):
                    break
                time.sleep(0.5)

    passed = sum(1 for _, c, _ in results if c)
    print('SUMMARY %d/%d' % (passed, len(results)), flush=True)
    if passed != len(results):
        sys.exit(1)


if __name__ == '__main__':
    asyncio.run(main())
