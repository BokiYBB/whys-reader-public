"""把每册 PDF 的书页渲染为站点使用的 jpg（书页与卷首），全部直接来自 data/ 中的 PDF。"""
from pathlib import Path as P
import json, fitz, concurrent.futures, shutil

def read(f): return json.loads(P(f).read_text(encoding='utf-8'))

def render_volume(v):
    meta = read('data/meta.json')
    books = read('site/books.json')
    name, N, off, cnt = books[v]
    d = fitz.open('data/' + name + '.pdf')
    out = P('site', str(v)); out.mkdir(parents=True, exist_ok=True)
    M = fitz.Matrix(2.2, 2.2)
    n = 0
    for p in range(1, off + 1):
        d[p - 1].get_pixmap(matrix=M, alpha=False).save(str(out / f'-1-{p}.jpg'), jpg_quality=82)
        n += 1
    toc = meta[v][2]
    for k, (title, start, y) in enumerate(toc):
        end = toc[k + 1][1] if k + 1 < len(toc) else N
        for p in range(start, end + 1):
            if p == end and (out / f'{k}-{p}.jpg').exists() is False and k + 1 < len(toc) and toc[k + 1][1] == end:
                pass
            d[p - 1].get_pixmap(matrix=M, alpha=False).save(str(out / f'{k}-{p}.jpg'), jpg_quality=82)
            n += 1
    print(v, name, n, flush=True)
    return n

if __name__ == '__main__':
    books = read('site/books.json')
    with concurrent.futures.ProcessPoolExecutor(6) as ex:
        print('total', sum(ex.map(render_volume, range(len(books)))))
