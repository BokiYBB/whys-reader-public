"""生成站点资源清单 assets.json / checks.json / sizes.json（基础版 / AI 完整版），并同步入口页面副本与图标。

- --edition base：基础版清单，不含 ai 组，页面与启动器都不暴露 AI 入口/文件。
- --edition ai：AI 完整版清单，要求 site/ai/ 下必需文件齐全（含 reader.gguf），包含 ai 组。
- --edition auto（默认）：site/ai/reader.gguf 存在则生成 AI 完整版，否则基础版。
"""
from pathlib import Path as P
import argparse, hashlib, json, fitz

AI_REQUIRED = (
    'ai/answer.js',
    'ai/LICENSE.txt',
    'ai/QWEN-LICENSE.txt',
    'ai/integrity.js',
    'ai/reader.gguf',
    'ai/runtime.js',
    'ai/wllama.wasm',
)


def sha256_file(path):
    h = hashlib.sha256()
    with open(path, 'rb') as fh:
        for chunk in iter(lambda: fh.read(1024 * 1024), b''):
            h.update(chunk)
    return h.hexdigest()


def main():
    parser = argparse.ArgumentParser(description='生成站点资源清单（基础版 / AI 完整版）')
    parser.add_argument('--edition', choices=('auto', 'base', 'ai'), default='auto',
                        help='auto：site/ai/reader.gguf 存在则 AI 完整版，否则基础版')
    args = parser.parse_args()

    root = P('site')
    books = json.loads((root / 'books.json').read_text(encoding='utf-8'))
    book = json.loads((root / 'book.json').read_text(encoding='utf-8'))
    for name in ['reader-9.html', 'reader-7.html', 'reader-8.html']:
        (root / name).write_bytes((root / 'index.html').read_bytes())
    for n in (192, 512):
        g = fitz.open(str(root / 'icon.svg'))[0]
        g.get_pixmap(matrix=fitz.Matrix(n / g.rect.width, n / g.rect.height), alpha=True).save(str(root / f'icon{n}.png'))

    model = root / 'ai' / 'reader.gguf'
    edition = ('ai' if model.is_file() else 'base') if args.edition == 'auto' else args.edition
    if edition == 'ai':
        missing = [f for f in AI_REQUIRED if not (root / f).is_file()]
        if missing:
            raise SystemExit('assets.py 错误：AI 版清单需要以下文件，但缺失：' + '、'.join(missing) +
                             '。请下载模型到 site/ai/reader.gguf 后重试，或运行 python src/assets.py --edition base 生成基础版清单。')

    files = {'core': ['assets.json'], 'semantic': []}
    if edition == 'ai':
        ai_files = sorted(('ai/' + p.name for p in (root / 'ai').iterdir() if p.is_file()), key=str.lower)
        if set(AI_REQUIRED) - set(ai_files):
            raise SystemExit('assets.py 错误：site/ai 目录缺少 AI 版必需文件：' + '、'.join(sorted(set(AI_REQUIRED) - set(ai_files))))
        files['ai'] = ai_files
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
        if parts[0] == 'clips': continue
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
            digest = sha256_file(path)
            checks[f] = [size, digest]
    (root / 'checks.json').write_text(json.dumps(checks, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    # sizes.json 自身也在 core 内，写成后长度可能变化；迭代到内容与磁盘一致
    for _ in range(4):
        sizes = {k: sum((root / f).stat().st_size for f in v) for k, v in files.items()}
        text = json.dumps(sizes)
        if (root / 'sizes.json').exists() and (root / 'sizes.json').read_text(encoding='utf-8') == text:
            break
        (root / 'sizes.json').write_text(text, encoding='utf-8')
    print(edition, 'edition:', len(files), 'groups,', sum(len(v) for v in files.values()), 'files, total', sum(sizes.values()))
    if edition == 'ai':
        print('AI 完整版清单已生成（含 ai/reader.gguf）：请重启启动器以刷新允许列表，并运行 python src/manifest.py generate 更新总清单。')
    else:
        print('基础版清单已生成（不含 ai 组，页面不显示 AI 入口）。放入 site/ai/reader.gguf 后运行 python src/assets.py --edition ai 可切换 AI 版。')


if __name__ == '__main__':
    main()
