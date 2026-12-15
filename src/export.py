"""导出下载版：PDF 直接复制 data/ 中的原始文件（不做任何删改），EPUB 仅由抽取到的原文与书页图生成。"""
from pathlib import Path as P
from xml.etree import ElementTree as XML
from zipfile import ZipFile, ZIP_DEFLATED, ZIP_STORED
from html import escape
import json, sys, re, shutil

def read(path): return json.loads(P(path).read_text(encoding='utf-8'))
def h(text): return escape(re.sub(r'[\x00-\x08\x0b-\x0c\x0e-\x1f]', '', str(text)))
books = read('site/books.json'); rows = read('site/book.json')

def doc(title, html):
    return f'<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="zh-CN"><head><title>{h(title)}</title><link rel="stylesheet" type="text/css" href="read.css"/></head><body>{html}</body></html>'

def epub(v, name, rows):
    data = read(f'site/vol/{v}.json')
    with ZipFile(f'site/books/{v}.epub', 'w', compression=ZIP_DEFLATED) as z:
        z.writestr('mimetype', 'application/epub+zip', compress_type=ZIP_STORED)
        z.writestr('META-INF/container.xml', '<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OPS/book.opf" media-type="application/oebps-package+xml"/></rootfiles></container>')
        items = []; spine = []; nav = []
        def add(file, content, mime='application/xhtml+xml', index=False):
            ident = 'i' + str(len(items))
            prop = ' properties="nav"' if index else ''
            items.append(f'<item id="{ident}" href="{file}" media-type="{mime}"{prop}/>')
            if mime.endswith('+xml'):
                XML.fromstring(content)
                spine.append(f'<itemref idref="{ident}"/>')
            z.writestr('OPS/' + file, content)
        add('read.css', 'body{line-height:1.85;margin:5%} h1,h2{line-height:1.45;color:#246456} h1{font-size:1.55em} h2{font-size:1.14em} img{max-width:100%;height:auto} figure{text-align:center;margin:1em 0} small{color:#886c4e}', 'text/css')
        title = '十万个为什么 · ' + name
        intro = f'<h1>{title}</h1><p>一九八〇阅读室　·　原文电子版</p><p>底本为 <a href="https://github.com/BokiYBB/whybook-pdf">BokiYBB/whybook-pdf 重排本</a>（woodywang 重排本分支）。本电子书由重排本 PDF 自动抽取正文与插图；图表、分式和特殊符号请以配套 PDF 书页为准。原书文字与插图版权归原权利人，本电子书不授予再分发许可。历史读物中的旧说不能替代现行专业指引。</p>'
        for r in rows: nav.append(f'<li><a href="a{r["k"]}.xhtml">{h(r["title"])}</a></li>')
        add('nav.xhtml', doc(title, intro + '<nav epub:type="toc"><h2>目录</h2><ol>' + ''.join(nav) + '</ol></nav>'), index=True)
        for r, d in zip(rows, data, strict=True):
            k = r['k']
            body = f'<small>{name}　·　第 {r["printPage"]} 页　{h(r["author"])}</small><h1>{h(r["title"])}</h1>'
            for kind, page, t in d['blocks']:
                if kind == 'p':
                    body += f'<p>{h(t)}</p>'
                else:
                    add(t, P('site/plates', t).read_bytes(), 'image/jpeg')
                    body += f'<figure><img alt="原书插图" src="{t}"/><figcaption>第 {page - books[v][2]} 页</figcaption></figure>'
            if d['proof']:
                body += '<h2>公式与表格书页对照</h2>'
                for page in d['proof']:
                    pic = P('site/plates', r['id'] + '-tail.jpg') if r['tail'] and page == r['end'] else P(f'site/{v}/{k}-{page}.jpg')
                    if not pic.exists(): continue
                    fn = f'p{k}-{page}.jpg'; add(fn, pic.read_bytes(), 'image/jpeg'); body += f'<img src="{fn}" alt="书页 {page - books[v][2]}"/>'
            add(f'a{k}.xhtml', doc(r['title'], body))
        opf = f'<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="uid" xml:lang="zh-CN"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="uid">urn:why1980:reader:{v}:20261215</dc:identifier><dc:title>{title}</dc:title><dc:language>zh-CN</dc:language><meta property="dcterms:modified">2026-12-15T10:00:00Z</meta></metadata><manifest>{"".join(items)}</manifest><spine>{"".join(spine)}</spine></package>'
        XML.fromstring(opf); z.writestr('OPS/book.opf', opf)
    with ZipFile(f'site/books/{v}.epub') as z:
        assert z.testzip() is None
        for f in z.namelist():
            if f.endswith(('.xhtml', '.opf')):
                for node in XML.fromstring(z.read(f)).iter():
                    path = node.get('href') or node.get('src')
                    if path and not path.startswith('https:'): assert 'OPS/' + path in z.namelist(), (v, path)

P('site/books').mkdir(parents=True, exist_ok=True)
for v, (name, *_) in enumerate(books):
    group = [r for r in rows if r['v'] == v]
    if 'pdf' in sys.argv:
        # 下载版 PDF 与 data/ 中底本逐字节一致
        shutil.copyfile(f'data/{name}.pdf', f'site/books/{name}.pdf')
    if 'epub' in sys.argv:
        epub(v, name, group)
    print(name, flush=True)
