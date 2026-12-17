"""术语词典与对读资料的来源元数据（P1-10）。

`data/legacy/terms14.json`、`site/terms.json` 使用 why1980-terms-v2，
`work/companion.json` 使用 why1980-companion-v2。来源类型：
- wikipedia：节选自中文维基百科 2023-11 快照，按 CC BY-SA 4.0 提供；
- editorial：旧版 V9 编辑整理释义（data/concepts.txt），项目自有内容，按 MIT 提供，不适用 CC BY-SA；
- occurrence：原文术语，仅标注出现位置，不另写释义。
"""

TERMS_SCHEMA = 'why1980-terms-v2'
COMPANION_SCHEMA = 'why1980-companion-v2'

SNAPSHOT = {
    'dataset': '中文维基百科 2023-11 快照（20231101.zh）',
    'dataset_url': 'https://huggingface.co/datasets/wikimedia/wikipedia',
    'snapshot': '2023-11',
    'retrieved_basis': 'datasets/wikimedia/wikipedia 20231101.zh',
}

WIKIPEDIA_SOURCE = {
    'label': '中文维基百科',
    'entry_url_template': 'https://zh.wikipedia.org/?curid={page}',
    'history_url_template': 'https://zh.wikipedia.org/w/index.php?curid={page}&action=history',
    'license': 'CC BY-SA 4.0',
    'license_url': 'https://creativecommons.org/licenses/by-sa/4.0/',
    'modifications': '节选、简化与繁体转简体',
    'attribution': '中文维基百科条目贡献者（贡献历史见贡献历史链接）',
}

EDITORIAL_SOURCE = {
    'label': '本书编辑释义（项目整理）',
    'license': 'MIT',
    'license_url': 'https://opensource.org/license/mit',
    'license_file': 'LICENSE',
    'applicability': '项目自有编辑内容，不适用 CC BY-SA 4.0',
    'basis': '旧版 V9 整理资料 data/concepts.txt（无维基条目 ID）；经项目所有者确认（2026-12-17）按项目自有编辑释义以 MIT 提供。',
}

OCCURRENCE_SOURCE = {
    'label': '原文术语',
    'license': 'none',
    'applicability': '仅标注出现位置，不另写释义；不涉及维基百科释义许可',
}

TERMS_SOURCE_TYPES = {
    'wikipedia': WIKIPEDIA_SOURCE,
    'editorial': EDITORIAL_SOURCE,
    'occurrence': OCCURRENCE_SOURCE,
}

COMPANION_SOURCE_TYPES = {'wikipedia': WIKIPEDIA_SOURCE}
COMPANION_MODIFICATIONS = '节选、繁体转简体与标点清理（去除（）/()，牠→它）'

# 旧版 data/concepts.txt 共 63 行；当前进入术语库的 61 条为 editorial，其余 2 条未进入术语库。
EDITORIAL_UNUSED = ('电磁感应', '生物多样性')

EXPECTED = {
    'legacy': {'total': 2887, 'wikipedia': 2826, 'editorial': 61, 'occurrence': 0},
    'site': {'total': 6322, 'wikipedia': 2826, 'editorial': 61, 'occurrence': 3435},
    'companion': {'articles': 1226, 'items': 1694},
    'compare': {'articles': 983, 'items': 1303},
}


def wiki_entry_url(page):
    return WIKIPEDIA_SOURCE['entry_url_template'].replace('{page}', str(page))


def wiki_history_url(page):
    return WIKIPEDIA_SOURCE['history_url_template'].replace('{page}', str(page))


def terms_document(entries):
    return {
        'schema': TERMS_SCHEMA,
        'snapshot': SNAPSHOT,
        'source_types': TERMS_SOURCE_TYPES,
        'entries': entries,
    }


def companion_document(entries):
    return {
        'schema': COMPANION_SCHEMA,
        'snapshot': SNAPSHOT,
        'source_types': COMPANION_SOURCE_TYPES,
        'modifications': COMPANION_MODIFICATIONS,
        'entries': entries,
    }


def source_of(definition, page):
    """按旧版数据形态推断来源类型（仅用于迁移旧 4 项条目）。"""
    if not definition:
        return 'occurrence'
    return 'wikipedia' if str(page).isdigit() else 'editorial'
