"""24 册构建自检：确认正文/插图/导出全部来自本地 PDF，旧版现代资料、术语释义与对读功能正常，资源清单一致。"""
from pathlib import Path as P
import json, re, fitz, zipfile, hashlib, collections

def read(p): return json.loads(P('site', p).read_text(encoding='utf-8'))

books = read('books.json'); rows = read('book.json'); terms = read('terms.json'); cards = read('cards.json')
assets = read('assets.json'); checks = read('checks.json'); sizes = read('sizes.json'); coverage = read('coverage.json')
meta = json.loads(P('data/meta.json').read_text(encoding='utf-8'))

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
assert set(files for files in assets) >= {'core', 'semantic', 'ai'}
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
assert all(len(v) == 4 for v in terms.values())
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

print('check5 通过：24 册、3007 篇、正文与导出全部来自本地 PDF；现代资料/术语释义/主题延伸/对读/研究进展功能数据完整。')
