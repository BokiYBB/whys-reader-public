"""生成站点资源清单 assets.json / checks.json / sizes.json，并同步入口页面副本与图标。"""
from pathlib import Path as P
import json, hashlib, fitz

root = P('site')
books = json.loads((root / 'books.json').read_text(encoding='utf-8'))
book = json.loads((root / 'book.json').read_text(encoding='utf-8'))
for name in ['reader-9.html', 'reader-7.html', 'reader-8.html']:
    (root / name).write_bytes((root / 'index.html').read_bytes())
for n in (192, 512):
    g = fitz.open(str(root / 'icon.svg'))[0]
    g.get_pixmap(matrix=fitz.Matrix(n / g.rect.width, n / g.rect.height), alpha=True).save(str(root / f'icon{n}.png'))

files = {'ai': [str(f.relative_to(root)).replace('\\', '/') for f in sorted((root / 'ai').glob('*'))], 'core': ['assets.json'], 'semantic': []}
for i, (title, *_) in enumerate(books):
    files[str(i)] = []
    files['pdf' + str(i)] = [f'books/{title}.pdf']
    files['epub' + str(i)] = [f'books/{i}.epub']

expected = set()
for i in range(len(books)):
    expected.add(f'books/{i}.epub')
    expected.add(f'books/{books[i][0]}.pdf')
for r in book:
    for kind, page, t in json.loads((root / f'vol/{r["v"]}.json').read_text(encoding='utf-8'))[r['k']]['blocks']:
        if kind == 'f': expected.add('plates/' + t)
# 按当前目录实际存在的文件归组；未在记录中引用的旧缓存文件不纳入清单。
for f in sorted(root.rglob('*')):
    if not f.is_file(): continue
    name = str(f.relative_to(root)).replace('\\', '/')
    parts = name.split('/')
    if name in ('assets.json', 'sw.js', 'checks.json', 'sizes.json'): continue
    if parts[0] in ('books', 'documents', 'ai'): continue
    if parts[0] in ('clips',): continue
    if parts[0] == 's' and name.endswith('.mjs'): continue
    if parts[0].isdigit():
        group = parts[0]
    elif parts[0] in ('plates', 'clips'):
        group = f.stem.split('-')[0]
        if group not in [str(i) for i in range(len(books))]: continue
    elif parts[0] == 'vol':
        group = 'core'
    elif parts[0] == 's':
        group = 'semantic'
    else:
        group = 'core'
    files.setdefault(group, []).append(name)
# 删除没有任何文件的空组（semantic 若为空也保留结构）
for i in range(len(books)):
    assert files[str(i)], i
files['core'] = sorted(set(files['core'] + ['checks.json', 'sizes.json']))
# 把 books 下载文件单独放到 pdf/epub 组，不出现在其它组
for k in list(files):
    files[k] = [x for x in files[k] if not x.startswith('books/') or k.startswith('pdf') or k.startswith('epub')]
(root / 'assets.json').write_text(json.dumps(files, ensure_ascii=False), encoding='utf-8')

checks = {}
for group in files.values():
    for f in group:
        if f in ('checks.json', 'sizes.json'): continue
        path = root / f
        assert path.is_file(), f
        size = path.stat().st_size
        digest = hashlib.sha256(path.read_bytes()).hexdigest() if size < 64000000 or f.endswith(('.epub', '.pdf')) else None
        checks[f] = [size, digest]
(root / 'checks.json').write_text(json.dumps(checks, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
# sizes.json 自身也在 core 内，写成后长度可能变化；迭代到内容与磁盘一致
for _ in range(4):
    sizes = {k: sum((root / f).stat().st_size for f in v) for k, v in files.items()}
    text = json.dumps(sizes)
    if (root / 'sizes.json').exists() and (root / 'sizes.json').read_text(encoding='utf-8') == text:
        break
    (root / 'sizes.json').write_text(text, encoding='utf-8')
print(len(files['core']), sum(len(i) for i in files.values()), 'total', sum(sizes.values()))
