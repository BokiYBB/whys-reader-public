"""把 work/full.json 组装为站点数据（不写入任何非 PDF 原文的编者内容）。"""
import json, collections
from pathlib import Path as P
from pypinyin import lazy_pinyin
import numpy as np

def read(f): return json.loads(P(f).read_text(encoding='utf-8'))
def write(f, obj): P(f).write_text(json.dumps(obj, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')

a = read('work/full.json')
b = read('data/meta.json')
gloss_doc = read('site/terms.json')
gloss = gloss_doc['entries'] if isinstance(gloss_doc, dict) and 'entries' in gloss_doc else gloss_doc
for d in ['vol', 's', 'documents']:
    P('site/' + d).mkdir(exist_ok=True)
book = []
for v in range(len(b)):
    vol = []
    for r in a:
        if r['v'] != v: continue
        small = {k: r[k] for k in ('id', 'v', 'k', 'title', 'author', 'printPage', 'start', 'end', 'level', 'minutes', 'tags', 'cards', 'related', 'labs', 'risk', 'limited', 'excerpt', 'review', 'tail', 'initials')}
        small['topic'] = r.get('topic', '')
        small['progress'] = r.get('progress', '')
        small['py'] = ''.join(lazy_pinyin(r['title'])).lower()
        book.append(small)
        vol.append({k: r[k] for k in ('blocks', 'proof', 'compare', 'dated', 'markers', 'evidence', 'anchors')})
    assert len(vol) == len(b[v][2]), (v, len(vol), len(b[v][2]))
    write('site/vol/' + str(v) + '.json', vol)
write('site/book.json', book)
write('site/books.json', [[n, N, t[0][1] - 1, len(t)] for n, N, t in b])
write('site/coverage.json', dict(
    compare=sum(bool(x['cards']) for x in book),
    links=sum(len(x['related']) for x in book),
    terms=len(gloss),
    authors=sum(bool(x['author']) for x in book),
    plates=sum(1 for r in a for bl in r['blocks'] if bl[0] == 'f'),
    progress=sum(x.get('topic', '').startswith('延伸') for x in book),
    annotations=dict(compare=sum(bool(x['compare']) for x in a), cards=len(read('site/cards.json'))),
    articles=len(book),
    volumes=len(b),
    reviewed='2026-12-15'))
print(read('site/coverage.json'))
x = np.load('work/vec.npy'); (x * 127).round().astype(np.int8).tofile('site/s/doc.i8')
write('site/s/tokens.json', read('work/tokenizer.json')['model']['vocab'])
print('ok', len(book))
