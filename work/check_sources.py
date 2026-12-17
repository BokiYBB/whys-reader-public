#!/usr/bin/env python3
"""P1-10 术语词典与对读资料来源核对（仅标准库）。

全量检查：
- data/legacy/terms14.json、site/terms.json（why1980-terms-v2）与 work/companion.json（why1980-companion-v2）的来源元数据；
- 每条术语的来源类型（wikipedia / editorial / occurrence）、条目 ID 与链接生成规则；
- 来源数量（维基 2,826、编辑 61、仅出现位置 3,435）；
- editorial 条目与 data/concepts.txt 的对应关系；
- work/companion.json 1,226 篇 1,694 条与 site/vol/*.json 1,303 条对读的条目 ID；
- site/credits.txt、PROVENANCE.md、NOTICE.md 中的署名与许可说明标记。

用法：
  python work/check_sources.py
  python work/check_sources.py --root <解压后的独立包目录>
"""
import argparse
import importlib.util
import json
import re
import sys
from pathlib import Path

DIGITS = re.compile(r'^[1-9]\d*$')
VISIBLE_COUNTS = ('total', 'wikipedia', 'editorial', 'occurrence')


def load_meta(root):
    path = root / 'src' / 'source_meta.py'
    if not path.is_file():
        return None
    spec = importlib.util.spec_from_file_location('why1980_source_meta', path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def read_json(path, errors, label):
    if not path.is_file():
        errors.append('缺少文件：%s' % label)
        return None
    try:
        return json.loads(path.read_text(encoding='utf-8'))
    except Exception as exc:
        errors.append('%s 不是有效 JSON：%s' % (label, exc))
        return None


def check_doc_meta(doc, meta, errors, label, schema, snapshot, source_types, modifications=None):
    if not isinstance(doc, dict):
        errors.append('%s 顶层必须是对象' % label)
        return
    if doc.get('schema') != schema:
        errors.append('%s schema 应为 %s，实际为 %r' % (label, schema, doc.get('schema')))
    if doc.get('snapshot') != snapshot:
        errors.append('%s snapshot 元数据不完整或与要求不一致' % label)
    if doc.get('source_types') != source_types:
        errors.append('%s source_types 元数据不完整或与要求不一致' % label)
    if modifications is not None and doc.get('modifications') != modifications:
        errors.append('%s modifications 修改说明缺失或不一致' % label)


def check_link_rules(meta, errors):
    page = '75804'
    if meta.wiki_entry_url(page) != 'https://zh.wikipedia.org/?curid=' + page:
        errors.append('维基条目链接规则错误')
    if meta.wiki_history_url(page) != 'https://zh.wikipedia.org/w/index.php?curid=' + page + '&action=history':
        errors.append('维基贡献历史链接规则错误')
    if meta.WIKIPEDIA_SOURCE.get('license') != 'CC BY-SA 4.0':
        errors.append('维基来源许可应为 CC BY-SA 4.0')
    if meta.EDITORIAL_SOURCE.get('license') != 'MIT':
        errors.append('编辑释义许可应为 MIT')
    if 'CC BY-SA' not in meta.EDITORIAL_SOURCE.get('applicability', ''):
        errors.append('编辑释义未明确排除 CC BY-SA 适用')
    if '节选' not in meta.WIKIPEDIA_SOURCE.get('modifications', ''):
        errors.append('维基来源缺少修改说明')


def check_terms_file(path, meta, errors, label, expected, require_book):
    doc = read_json(path, errors, label)
    if doc is None:
        return {}, None
    check_doc_meta(doc, meta, errors, label, meta.TERMS_SCHEMA, meta.SNAPSHOT, meta.TERMS_SOURCE_TYPES)
    entries = doc.get('entries')
    if not isinstance(entries, dict):
        errors.append('%s entries 必须是对象' % label)
        return {}, doc
    counts = {k: 0 for k in VISIBLE_COUNTS}
    for word, entry in entries.items():
        if not isinstance(word, str) or not word.strip():
            errors.append('%s 存在无效术语名' % label)
            continue
        if not isinstance(entry, list) or len(entry) != 5:
            errors.append('%s「%s」条目应为 5 项 [释义, 条目ID, 出现篇目, 相关表述, 来源类型]' % (label, word))
            continue
        definition, page, refs, syn, source = entry
        if not isinstance(definition, str) or not isinstance(page, str) or not isinstance(syn, list):
            errors.append('%s「%s」字段类型错误' % (label, word))
            continue
        if not isinstance(refs, list) or not all(isinstance(i, int) and i >= 0 for i in refs):
            errors.append('%s「%s」出现篇目索引类型错误' % (label, word))
            continue
        if not all(isinstance(x, str) for x in syn):
            errors.append('%s「%s」相关表述类型错误' % (label, word))
            continue
        if source not in ('wikipedia', 'editorial', 'occurrence'):
            errors.append('%s「%s」来源类型无效：%r' % (label, word, source))
            continue
        counts['total'] += 1
        counts[source] += 1
        if source == 'occurrence':
            if definition != '' or page != '':
                errors.append('%s「%s」仅出现位置的术语不应有释义或条目 ID' % (label, word))
            if syn:
                errors.append('%s「%s」仅出现位置的术语不应有相关表述' % (label, word))
            if not refs:
                errors.append('%s「%s」仅出现位置的术语缺少出现篇目' % (label, word))
        elif source == 'wikipedia':
            if not definition.strip():
                errors.append('%s「%s」维基条目缺少释义' % (label, word))
            if not DIGITS.fullmatch(page):
                errors.append('%s「%s」维基条目 ID 无效：%r' % (label, word, page))
            elif (
                meta.wiki_entry_url(page) != 'https://zh.wikipedia.org/?curid=' + page
                or meta.wiki_history_url(page) != 'https://zh.wikipedia.org/w/index.php?curid=' + page + '&action=history'
            ):
                errors.append('%s「%s」链接生成规则不匹配' % (label, word))
        else:  # editorial
            if not definition.strip():
                errors.append('%s「%s」编辑释义为空白' % (label, word))
            if page != '':
                errors.append('%s「%s」编辑释义不应带维基条目 ID' % (label, word))
        if not refs:
            errors.append('%s「%s」缺少出现篇目' % (label, word))

    expected_label = 'site' if label == 'site/terms.json' else 'legacy'
    exp = expected[expected_label]
    for key in VISIBLE_COUNTS:
        if counts[key] != exp[key]:
            errors.append('%s %s 数量应为 %d，实际为 %d' % (label, key, exp[key], counts[key]))

    book_rows = None
    if require_book:
        book_path = path.parent / 'book.json'
        book = read_json(book_path, errors, 'site/book.json')
        if isinstance(book, list):
            book_rows = len(book)
            if book_rows != 3007:
                errors.append('site/book.json 篇目数应为 3007，实际为 %d' % book_rows)
    if book_rows is not None:
        for word, entry in entries.items():
            if isinstance(entry, list) and len(entry) == 5 and isinstance(entry[2], list):
                for idx in entry[2]:
                    if not isinstance(idx, int) or not (0 <= idx < book_rows):
                        errors.append('%s「%s」出现篇目索引越界：%r' % (label, word, idx))
    return entries, doc


def check_concepts(root, site_entries, legacy_entries, meta, errors):
    path = root / 'data' / 'concepts.txt'
    if not path.is_file():
        errors.append('缺少文件：data/concepts.txt')
        return
    concepts = {}
    for lineno, line in enumerate(path.read_text(encoding='utf-8').splitlines(), 1):
        if not line.strip():
            continue
        parts = line.split('|')
        if len(parts) != 3 or not parts[0].strip() or not parts[1].strip():
            errors.append('data/concepts.txt 第 %d 行格式错误' % lineno)
            continue
        if parts[0] in concepts:
            errors.append('data/concepts.txt 术语重复：%s' % parts[0])
        concepts[parts[0]] = (parts[1], parts[2].split())
    if len(concepts) != 63:
        errors.append('data/concepts.txt 行数应为 63，实际为 %d' % len(concepts))
    for label, entries in (('site/terms.json', site_entries), ('data/legacy/terms14.json', legacy_entries)):
        editorial = {w: e for w, e in entries.items() if isinstance(e, list) and len(e) == 5 and e[4] == 'editorial'}
        expected_words = set(concepts) - set(meta.EDITORIAL_UNUSED)
        if set(editorial) != expected_words:
            missing = sorted(expected_words - set(editorial))
            extra = sorted(set(editorial) - expected_words)
            errors.append('%s 编辑释义与 data/concepts.txt 不一致（缺少 %s；多余 %s）' % (label, missing[:5], extra[:5]))
        for w, e in editorial.items():
            if w in concepts and e[0] != concepts[w][0]:
                errors.append('%s「%s」编辑释义与 data/concepts.txt 不一致' % (label, w))
            if e[1] != '':
                errors.append('%s「%s」编辑释义不应有维基条目 ID' % (label, w))
        for w in meta.EDITORIAL_UNUSED:
            if w in entries:
                errors.append('%s「%s」应记录为未进入术语库的旧版编辑候选' % (label, w))


def check_companion(root, meta, site_entries, errors):
    label = 'work/companion.json'
    doc = read_json(root / 'work' / 'companion.json', errors, label)
    if doc is None:
        return None
    check_doc_meta(
        doc,
        meta,
        errors,
        label,
        meta.COMPANION_SCHEMA,
        meta.SNAPSHOT,
        meta.COMPANION_SOURCE_TYPES,
        meta.COMPANION_MODIFICATIONS,
    )
    entries = doc.get('entries')
    if not isinstance(entries, dict):
        errors.append('%s entries 必须是对象' % label)
        return None
    items = 0
    for aid, rows in entries.items():
        if not isinstance(aid, str) or not aid or not isinstance(rows, list):
            errors.append('%s 篇目 %r 条目格式错误' % (label, aid))
            continue
        for row in rows:
            if not isinstance(row, list) or len(row) != 4:
                errors.append('%s 篇目 %s 对读条目应为 4 项 [段落, 词, 节选, 条目ID]' % (label, aid))
                continue
            n, term, excerpt, page = row
            if not isinstance(n, int) or n < 0 or not isinstance(term, str) or not isinstance(excerpt, str) or not excerpt.strip():
                errors.append('%s 篇目 %s 对读条目字段无效' % (label, aid))
                continue
            if not isinstance(page, str) or not DIGITS.fullmatch(page):
                errors.append('%s 篇目 %s 对读条目 ID 无效：%r' % (label, aid, page))
                continue
            t = site_entries.get(term)
            if not (isinstance(t, list) and len(t) == 5 and t[4] == 'wikipedia' and t[1] == page):
                errors.append('%s 篇目 %s 对读词条「%s」与术语来源不一致' % (label, aid, term))
            items += 1
    exp = meta.EXPECTED['companion']
    if len(entries) != exp['articles'] or items != exp['items']:
        errors.append('%s 应为 %d 篇 %d 条，实际为 %d 篇 %d 条' % (label, exp['articles'], exp['items'], len(entries), items))
    return entries


def check_compare(root, meta, site_entries, errors):
    vol_dir = root / 'site' / 'vol'
    if not vol_dir.is_dir():
        errors.append('缺少目录：site/vol')
        return
    files = sorted(vol_dir.glob('*.json'), key=lambda p: (not p.stem.isdigit(), int(p.stem) if p.stem.isdigit() else 0, p.name))
    stems = {p.stem for p in files if p.stem.isdigit()}
    if stems != {str(i) for i in range(24)}:
        errors.append('site/vol 应包含 0–23 共 24 个分册文件')
    articles = 0
    items = 0
    for p in files:
        if not p.stem.isdigit():
            continue
        doc = read_json(p, errors, 'site/vol/%s.json' % p.stem)
        if not isinstance(doc, list):
            errors.append('site/vol/%s.json 顶层应为数组' % p.stem)
            continue
        for idx, entry in enumerate(doc):
            if not isinstance(entry, dict):
                errors.append('site/vol/%s.json 第 %d 篇格式错误' % (p.stem, idx))
                continue
            cmp = entry.get('compare')
            if not isinstance(cmp, list):
                errors.append('site/vol/%s.json 第 %d 篇 compare 应为数组' % (p.stem, idx))
                continue
            if cmp:
                articles += 1
            for it in cmp:
                if not isinstance(it, list) or len(it) != 4:
                    errors.append('site/vol/%s.json 第 %d 篇对读条目应为 4 项' % (p.stem, idx))
                    continue
                n, term, excerpt, page = it
                if not isinstance(term, str) or not isinstance(excerpt, str) or not excerpt.strip() or not isinstance(n, int):
                    errors.append('site/vol/%s.json 第 %d 篇对读条目字段无效' % (p.stem, idx))
                    continue
                if not isinstance(page, str) or not DIGITS.fullmatch(page):
                    errors.append('site/vol/%s.json 第 %d 篇对读条目 ID 无效：%r' % (p.stem, idx, page))
                    continue
                t = site_entries.get(term)
                if not (isinstance(t, list) and len(t) == 5 and t[4] == 'wikipedia' and t[1] == page):
                    errors.append('site/vol/%s.json 第 %d 篇对读「%s」条目 ID 与术语来源不一致' % (p.stem, idx, term))
                items += 1
    exp = meta.EXPECTED['compare']
    if articles != exp['articles'] or items != exp['items']:
        errors.append('站点对读应为 %d 篇 %d 条，实际为 %d 篇 %d 条' % (exp['articles'], exp['items'], articles, items))


def check_docs(root, errors):
    checks = [
        (
            'site/credits.txt',
            ['why1980-terms-v2', '2023-11', 'CC BY-SA 4.0', '本书编辑释义', 'MIT', '不适用 CC BY-SA',
             'data/concepts.txt', '2,826', '3,435', '贡献历史'],
        ),
        (
            'PROVENANCE.md',
            ['why1980-terms-v2', 'why1980-companion-v2', '本书编辑释义', '不适用 CC BY-SA', '贡献历史',
             'data/concepts.txt', '2026-12-17', 'CC BY-SA 4.0'],
        ),
        (
            'NOTICE.md',
            ['CC BY-SA 4.0', '本书编辑释义', '不适用 CC BY-SA', 'MIT', 'data/concepts.txt'],
        ),
    ]
    for rel, tokens in checks:
        path = root / rel
        if not path.is_file():
            errors.append('缺少文件：%s' % rel)
            continue
        text = path.read_text(encoding='utf-8', errors='replace')
        missing = [t for t in tokens if t not in text]
        if missing:
            errors.append('%s 缺少说明标记：%s' % (rel, '、'.join(missing)))


def run(root):
    errors = []
    meta = load_meta(root)
    if meta is None:
        return ['缺少 src/source_meta.py（来源元数据定义）'], {}
    check_link_rules(meta, errors)
    site_entries, _ = check_terms_file(root / 'site' / 'terms.json', meta, errors, 'site/terms.json', meta.EXPECTED, True)
    legacy_entries, _ = check_terms_file(
        root / 'data' / 'legacy' / 'terms14.json', meta, errors, 'data/legacy/terms14.json', meta.EXPECTED, False
    )
    # legacy 与 site 中同名词条的释义、条目 ID、相关表述与来源类型必须一致
    for word, entry in legacy_entries.items():
        site = site_entries.get(word)
        if not isinstance(entry, list) or len(entry) != 5:
            continue
        if not (isinstance(site, list) and len(site) == 5 and (entry[0], entry[1], entry[3], entry[4]) == (site[0], site[1], site[3], site[4])):
            errors.append('data/legacy/terms14.json「%s」与 site/terms.json 内容不一致' % word)
    check_concepts(root, site_entries, legacy_entries, meta, errors)
    check_companion(root, meta, site_entries, errors)
    check_compare(root, meta, site_entries, errors)
    check_docs(root, errors)
    stats = {
        'site_total': len(site_entries),
        'wiki': sum(1 for e in site_entries.values() if isinstance(e, list) and len(e) == 5 and e[4] == 'wikipedia'),
        'editorial': sum(1 for e in site_entries.values() if isinstance(e, list) and len(e) == 5 and e[4] == 'editorial'),
        'occurrence': sum(1 for e in site_entries.values() if isinstance(e, list) and len(e) == 5 and e[4] == 'occurrence'),
    }
    return errors, stats


def main(argv=None):
    ap = argparse.ArgumentParser(description='术语词典与对读资料来源核对（P1-10）')
    ap.add_argument('--root', default='', help='独立包/解压目录；默认使用脚本所在仓库根目录')
    args = ap.parse_args(argv)
    root = Path(args.root).resolve() if args.root else Path(__file__).resolve().parent.parent
    errors, stats = run(root)
    if errors:
        print('check_sources 失败（%d 项）：' % len(errors))
        for err in errors[:60]:
            print('  - ' + err)
        if len(errors) > 60:
            print('  ... 另有 %d 项' % (len(errors) - 60))
        return 1
    print(
        'check_sources 通过：术语 %d（维基 %d + 编辑 %d + 仅位置 %d）；数据文件自带快照、修改说明、许可与条目链接规则。'
        % (stats['site_total'], stats['wiki'], stats['editorial'], stats['occurrence'])
    )
    return 0


if __name__ == '__main__':
    sys.exit(main())
