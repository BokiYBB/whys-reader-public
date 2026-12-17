"""24 册构建自检：确认正文/插图/导出全部来自本地 PDF，旧版现代资料、术语释义与对读功能正常，资源清单一致。"""
from pathlib import Path as P
import json, re, fitz, zipfile, hashlib, collections

def read(p): return json.loads(P('site', p).read_text(encoding='utf-8'))

books = read('books.json'); rows = read('book.json'); terms_doc = read('terms.json'); cards = read('cards.json')
assert terms_doc.get('schema') == 'why1980-terms-v2' and isinstance(terms_doc.get('entries'), dict), 'terms.json 需要 why1980-terms-v2 来源元数据'
assert {'wikipedia', 'editorial', 'occurrence'} <= set(terms_doc.get('source_types') or {}), 'terms.json 缺少来源类型说明'
terms = terms_doc['entries']
assets = read('assets.json'); checks = read('checks.json'); sizes = read('sizes.json'); coverage = read('coverage.json')
meta = json.loads(P('data/meta.json').read_text(encoding='utf-8'))

AI_REQUIRED = {
    'ai/answer.js', 'ai/LICENSE.txt', 'ai/QWEN-LICENSE.txt',
    'ai/integrity.js', 'ai/reader.gguf', 'ai/runtime.js', 'ai/wllama.wasm',
}


def file_sha256(path):
    h = hashlib.sha256()
    with open(path, 'rb') as fh:
        for chunk in iter(lambda: fh.read(1024 * 1024), b''):
            h.update(chunk)
    return h.hexdigest()


def fail(message):
    print('check5 失败：' + message)
    raise SystemExit(1)


ai_edition = 'ai' in assets
if ai_edition:
    ai_paths = assets.get('ai')
    if not isinstance(ai_paths, list) or AI_REQUIRED - set(ai_paths):
        fail('assets.json 声明为 AI 完整版（含 ai 组），但 ai 组缺少必需文件：' +
             '、'.join(sorted(AI_REQUIRED - set(ai_paths or []))))
    missing_disk = [f for f in sorted(AI_REQUIRED) if not P('site', f).is_file()]
    if missing_disk:
        fail('AI 完整版清单要求以下文件存在，但缺失：' + '、'.join(missing_disk) +
             '。请下载模型到 site/ai/reader.gguf 并运行 python src/assets.py --edition ai 刷新清单，或改用基础版清单（--edition base）。')
    for f in sorted(AI_REQUIRED):
        if f not in checks:
            fail('checks.json 缺少 AI 完整版条目：' + f)
        size, digest = checks[f]
        actual = P('site', f).stat().st_size
        if actual != size:
            fail('AI 完整版文件大小不符：%s 清单为 %d 字节，实际为 %d 字节（模型可能未下载完整或已损坏）。请重新下载并运行 python src/assets.py --edition ai 刷新清单。' % (f, size, actual))
        if f == 'ai/reader.gguf':
            if not isinstance(digest, str) or not re.fullmatch(r'[0-9a-f]{64}', digest):
                fail('checks.json 中 ai/reader.gguf 缺少可信的 SHA-256 摘要。请运行 python src/assets.py --edition ai 重新生成资源清单。')
            actual_digest = file_sha256(P('site', f))
            if actual_digest != digest:
                fail('AI 完整版模型 SHA-256 摘要不符：清单为 %s，实际为 %s（文件长度正确但内容已损坏或被替换）。请重新下载完整模型并运行 python src/assets.py --edition ai 刷新清单。' % (digest, actual_digest))
else:
    leftover = []
    if 'ai' in assets:
        leftover.append('assets.json 含 ai 组')
    leftover += ['checks.json:' + k for k in checks if k == 'ai' or k.startswith('ai/')][:3]
    leftover += ['sizes.json:' + k for k in sizes if k == 'ai'][:3]
    if leftover:
        fail('基础版清单不应包含 AI 资源（' + '、'.join(leftover) + '）。请运行 python src/assets.py --edition base 重建基础版清单。')

# 1) 24 册 / 3007 篇 / 全部全文，无节选、无受限目录
assert len(books) == 24 and len(rows) == 3007 and len(meta) == 24
assert [b[0] for b in books] == [m[0] for m in meta]
assert sum(b[3] for b in books) == 3007 and sum(b[1] for b in books) == 6830
assert all(not r['limited'] and not r['excerpt'] for r in rows)
assert len(cards) >= 171 and all(r['progress'] in cards and r['topic'] for r in rows)
assert all(c in cards for r in rows for c in r['cards'])

# 2) 每册 PDF 与 data/ 底本逐字节一致，EPUB 完整可读
for v, (name, N, off, cnt) in enumerate(books):
    a = P('data', name + '.pdf').read_bytes(); b = P('site/books', name + '.pdf').read_bytes()
    assert a == b and hashlib.sha256(a).hexdigest() == hashlib.sha256(b).hexdigest(), name
    src = fitz.open('data/' + name + '.pdf'); dst = fitz.open('site/books/' + name + '.pdf')
    assert len(src) == len(dst) == N and src.get_toc() == dst.get_toc(), name
    assert len(src.get_toc()) == cnt
    with zipfile.ZipFile(f'site/books/{v}.epub') as z:
        assert z.testzip() is None
        names = set(z.namelist())
        for k in range(cnt): assert f'OPS/a{k}.xhtml' in names, (v, k)
        assert 'OPS/nav.xhtml' in names and 'OPS/book.opf' in names
        for f in ('OPS/nav.xhtml', 'OPS/book.opf', 'OPS/read.css'):
            t = z.read(f).decode('utf-8')
            assert '维基' not in t and ' Britannica' not in t

# 3) 文章结构：篇序、页码、原文块、摘录句、关联
idxs = collections.defaultdict(list)
for i, r in enumerate(rows):
    idxs[r['v']].append(i)
vols = {}
for v, (name, N, off, cnt) in enumerate(books):
    vol = read(f'vol/{v}.json'); vols[v] = vol
    assert len(vol) == cnt == books[v][3]
    listed = idxs[v]
    assert [rows[i]['k'] for i in listed] == list(range(cnt))
    for k, (i, d) in enumerate(zip(listed, vol)):
        r = rows[i]; m = meta[v][2][k]
        assert r['title'] == m[0] and r['start'] == m[1], (v, k)
        assert r['printPage'] == r['start'] - off == r['start'] - meta[v][2][0][1] + 1
        assert r['end'] >= r['start'] and r['end'] <= N
        assert d['blocks'], r['id']
        paras = [b[2] for b in d['blocks'] if b[0] == 'p']
        assert paras and all(p and not re.search('[\x00-\x08\ufffd\ue000-\uf8ff]', p) for p in paras), r['id']
        assert not any(re.fullmatch(r'\s*\d{1,4}\s*', p) for p in paras), r['id']
        assert isinstance(d['compare'], list) and r['tags'] and terms
        for t in r['tags']:
            assert t in terms and i in terms[t][2]
        for it in d['compare']:
            assert len(it) == 4 and it[1] in terms and terms[it[1]][4] == 'wikipedia' and it[3] == terms[it[1]][1], it
        for t in terms:
            pass
        assert d['anchors'] and max(d['anchors']) < len(paras)
        assert isinstance(d['dated'], list) and isinstance(d['markers'], list)
        text = ''.join(paras)
        assert d['evidence'] and all(s in text for s in d['evidence']), r['id']
        for j, why in r['related']:
            assert 0 <= j < len(rows) and j != i and rows[j]['id'] != r['id']
        for kind, page, content in d['blocks']:
            assert r['start'] <= page <= r['end']
            if kind == 'f': assert f'plates/{content}' in assets[str(v)], content
        # 该篇每一页的书页图都必须登记在资源清单
        for p in range(r['start'], r['end'] + 1):
            assert f'{v}/{k}-{p}.jpg' in assets[str(v)], (v, k, p)
        for rel in r['related']:
            assert rows[rel[0]]['v'] >= 0

# 4) 资源清单：所有文件真实存在、校验值一致、分组符合离线管理器约定
assert set(files for files in assets) >= ({'core', 'semantic'} | ({'ai'} if ai_edition else set()))
if ai_edition:
    assert AI_REQUIRED <= set(assets['ai'])
allfiles = set()
for k, paths in assets.items():
    assert isinstance(paths, list) and (k == 'core' or paths), k
    assert sizes[k] == sum(P('site', f).stat().st_size for f in paths), k
    for f in paths:
        assert f not in allfiles or k.startswith('pdf') or k.startswith('epub'), f
        allfiles.add(f)
        p = P('site', f); assert p.is_file(), f
        if f in ('checks.json', 'sizes.json'): continue
        size, digest = checks[f]
        assert size == p.stat().st_size
        if digest is not None:
            assert hashlib.sha256(p.read_bytes()).hexdigest() == digest, f
for v, (name, N, off, cnt) in enumerate(books):
    for k in (str(v), 'pdf' + str(v), 'epub' + str(v)):
        assert k in assets and assets[k]
    assert assets['pdf' + str(v)] == [f'books/{name}.pdf']
    assert assets['epub' + str(v)] == [f'books/{v}.epub']
assert 'assets.json' in assets['core'] and 'sw.js' not in allfiles
for f in ('index.html', 'app.js', 'style.css', 'katex.min.css', 'katex.min.js', 'pinyin.js', 'book.json',
          'books.json', 'terms.json', 'cards.json', 'coverage.json', 'clips.json', 'body-index.json',
          'assets.json', 'sizes.json', 'checks.json'):
    assert f in allfiles, f
for f in ('s/worker.js', 's/encoder.onnx', 's/doc.i8', 's/passages.i8', 's/refs.json', 's/tokens.json'):
    assert f in assets['semantic'], f

# 5) 正文索引：所有汉字均建立索引，抽检标签均出现在原文
idx = read('body-index.json')
for key in ('动', '物', '地', '球'):
    assert key in idx and len(idx[key]) > 0
for v in range(24):
    for i in idxs[v][:15]:
        r = rows[i]
        txt = ''.join(b[2] for b in vols[r['v']][r['k']]['blocks'] if b[0] == 'p')
        cs = [c for c in txt if '\u3400' <= c <= '\u9fff'][:3]
        assert cs and all(i in idx[c] for c in cs), r['id']

# 6) 旧版功能数据：资料卡、术语释义、主题延伸、对读对照、研究进展
assert len(cards) >= 171 and any(v[0].startswith('研究进展') for v in cards.values())
defs = sum(1 for v in terms.values() if v[0])
assert defs >= 2887, defs
assert all(len(v) == 5 for v in terms.values()), '术语条目应为 [释义, 条目ID, 出现篇目, 相关表述, 来源类型]'
assert all(v[4] in ('wikipedia', 'editorial', 'occurrence') for v in terms.values())
assert sum(v[4] == 'wikipedia' for v in terms.values()) == 2826
assert sum(v[4] == 'editorial' for v in terms.values()) == 61
assert sum(v[4] == 'occurrence' for v in terms.values()) == 3435
assert all((v[0] != '') == (v[4] != 'occurrence') for v in terms.values())
assert all((v[1].isdigit() if v[4] == 'wikipedia' else v[1] == '') for v in terms.values())
assert any(d['compare'] for v in vols.values() for d in v), '对读对照缺失'
assert all(0 <= i < len(rows) for v in terms.values() for i in v[2]), '术语索引越界'
assert coverage['articles'] == 3007 and coverage['volumes'] == 24
assert coverage['authors'] == sum(bool(x['author']) for x in rows)
assert coverage['plates'] == sum(1 for r in rows for d in [vols[r['v']][r['k']]] for b in d['blocks'] if b[0] == 'f')
assert coverage['links'] == sum(len(x['related']) for x in rows)
assert coverage['terms'] == len(terms) and coverage['terms'] > 0
assert coverage['compare'] == sum(bool(x['cards']) for x in rows) and coverage['compare'] > 0
assert coverage['progress'] == sum(x['topic'].startswith('延伸') for x in rows) and coverage['progress'] > 0
assert coverage['annotations']['compare'] == sum(bool(d['compare']) for v in vols.values() for d in v)
assert coverage['annotations']['cards'] == len(cards)
# 正文、导出的 EPUB 不含附加资料；附加资料只在卡片与术语弹窗中
for v in range(24):
    with zipfile.ZipFile(f'site/books/{v}.epub') as z:
        for name in z.namelist():
            if name.endswith('.xhtml'):
                t = z.read(name).decode('utf-8')
                assert 'wikipedia' not in t and '维基百科' not in t, (v, name)

print('check5 通过（%s）：24 册、3007 篇、正文与导出全部来自本地 PDF；现代资料/术语释义/主题延伸/对读/研究进展功能数据完整。' % ('AI 完整版' if ai_edition else '基础版'))
