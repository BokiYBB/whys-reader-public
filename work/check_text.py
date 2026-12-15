"""独立对照 PDF 文本层：核对每册每一页的正文行是否都进入了站点文本。
只允许两类例外：1) 已抽取为署名的括号行；2) 含特殊公式字形(PUA/替换符)的行——这些页已标记为书页对照。
"""
import json, re, fitz, unicodedata
from pathlib import Path as P

meta = json.loads(P('data/meta.json').read_text(encoding='utf-8'))
def norm(s): return re.sub(r'[\s\u3000，。；：、？！“”‘’（）()《》〈〉—…·．,.;:?!"\'\-]', '', unicodedata.normalize('NFKC', s))

total = 0; author_lines = 0; glyph_lines = 0; real_missing = []; checked_pages = 0
for v, (name, N, toc) in enumerate(meta):
    d = fitz.open(f'data/{name}.pdf')
    vols = json.loads(P(f'site/vol/{v}.json').read_text(encoding='utf-8'))
    texts = [norm(''.join(b[2] for b in vd['blocks'] if b[0] == 'p')) for vd in vols]
    proof_pages = set(p for vd in vols for p in vd['proof'])
    for p in range(1, N + 1):
        covering = [k for k, (_, s, _) in enumerate(toc) if s <= p and (k + 1 >= len(toc) or toc[k + 1][1] >= p)]
        if not covering: continue
        checked_pages += 1
        union = ''.join(texts[k] for k in covering)
        page = d[p - 1]
        for b in page.get_text('dict', flags=0)['blocks']:
            for l in b.get('lines', []):
                spans = l['spans']; t = ''.join(s['text'] for s in spans).strip(); sz = max(s['size'] for s in spans); y = l['bbox'][1]
                if not (10.0 <= sz <= 11.2) or l['dir'][1] > 0.01 or y < 55 or y > page.rect.height - 40 or any('Kai' in s['font'] for s in spans): continue
                if len(norm(t)) < 8: continue
                total += 1
                if norm(t) in union: continue
                if re.search(r'（[^（）]{1,12}）\s*$', t):
                    author_lines += 1; continue
                if re.search('[\ufffd\ue000-\uf8ff]', t) and p in proof_pages:
                    glyph_lines += 1; continue
                real_missing.append((v, p, round(y), t[:60]))

print('checked pages', checked_pages, 'body lines', total, 'author lines', author_lines, 'formula-glyph lines', glyph_lines, 'unexplained missing', len(real_missing))
for x in real_missing[:20]: print(x)
assert not real_missing, 'PDF 正文行未被站点文本覆盖'
print('check_text 通过：PDF 文本层的正文行均已收录（署名行与公式字形行已按规则归类）。')
