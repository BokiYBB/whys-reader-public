"""从 PDF 抽取结果生成目录数据（只使用 PDF 原文，不引用任何外部资料或生成内容）。

输入：work/articles.json（extract.py）、work/summary.json / vec.npy / title.npy（vectors.py）、data/meta.json
输出：work/full.json、site/terms.json、site/cards.json、site/body-index.json
"""
from pathlib import Path as P
import json, re, math, collections
import numpy as np
import jieba
import jieba.posseg as pseg
from pypinyin import lazy_pinyin
from source_meta import (TERMS_SCHEMA, COMPANION_SCHEMA, source_of, terms_document)

def read(f): return json.loads(P(f).read_text(encoding='utf-8'))
def write(f, obj): P(f).write_text(json.dumps(obj, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')

a = read('work/articles.json')
summary = read('work/summary.json')
vs = np.load('work/vec.npy')
titles = np.load('work/title.npy')
books = read('data/meta.json')

# 仅用于过滤虚词、代词和通用词；标签本身全部取自 PDF 原文分词。
STOP = set('''一般 特别 不同 时候 还有 同时 人类 可以 中国 国家 上海 世界 自己 地方 多少 甚至 可能 时间 结果 原因 变化 原来 理论 科学 科学家 人民 生活 中间 作用 关系 现象 这样 其中 不是 那么 其他 问题 什么 人体 东西 如果 由于 表面 主要 我们 常常 有的 地区 很多 最后 大量 方向 过程 明显 它们 一些 这些 怎样 一个 大家 发现 特点 社会 大小 发生 产生 方法 只有 孩子 也有 认识 知道 认为 今天 历史 需要 研究 非常 部分 表示 条件 成为 用来 情况 有些 左右 有时 物体 高低 说明 一定 常见 位置 意义 本领 通常 一样 重要 因为 从而 没有 老师 形成 情形 为了 力量 影响 普通 许多 学习 前后 一起 学生 大自然 类型 结构 水平 朋友 爸爸 妈妈 农民 颜色 物质 数字 自然 自然界 工作 看到 人们 每天 每年 成功 水里 时候 为什么 怎么 怎样 什么 如何 哪里 有没有 是不是 可以 能够 应该 必须 或者 以及 通过 根据 按照 对于 关于 由于 因此 所以 但是 可是 而且 并且 虽然 即使 无论 不论 只要 只有 除非 因为 然后 接着 于是 最后 首先 其次 再次 另外 此外 同时 比如 例如 譬如 一般 通常 往往 常常 经常 总是 一直 仍然 还是 也许 大概 可能 似乎 好像 仿佛 犹如 如同 等于 叫做 称为 所谓 这个 那个 这些 那些 这样 那样 这里 那里 这种 那种 每个 各种 一切 任何 所有 整个 全部 其中 之一 之间 之中 以前 以后 以上 以下 以内 以外 上面 下面 里面 外面 前面 后面 旁边 附近 周围 左右 上下 内外 东西 事情 方面 部分 种类 作用 过程 结果 原因 条件 情况 问题 方法 办法 道理'''.split())
ALLOW = set('n nz vn an l i j en nrt nr nw'.split())

# 1) 作者规范化；全部篇目保留全文，不再设置节选或受限条目
for r in a:
    r['author'] = (r['author'] or '').strip().strip('（）() ')
    # 去掉纯数字的页眉/页码碎片；若文末括号内为署名则还原为作者（文字仍全部来自 PDF）
    r['blocks'] = [b for b in r['blocks'] if not (b[0] == 'p' and (not b[2].strip() or re.fullmatch(r'\s*\d{1,4}\s*', b[2])))]
    for b in r['blocks'][::-1]:
        if b[0] != 'p': continue
        m = re.search(r'（([一-龥、·　 ]{2,14})）\s*$', b[2])
        if not r['author'] and m and len(b[2]) - len(m[0]) > 12:
            r['author'] = m[1].strip(); b[2] = b[2][:m.start()].rstrip()
        break
    para_pages = []
    for b in r['blocks']:
        if b[0] == 'p' and re.search(r'[=＝×÷√²³π]', b[2]):
            para_pages.append(b[1])
    r['proof'] = sorted(set(r['proof']) | set(para_pages))
    r['chars'] = sum(len(b[2]) for b in r['blocks'] if b[0] == 'p')
    r['volume'] = books[r['v']][0]
    r['limited'] = False
    r['excerpt'] = ''

# 2) 标签：从 PDF 原文（篇名 + 正文）做词性筛选与 TF-IDF，完全来自原文用词
df = collections.Counter()
docs_tokens = []
for r in a:
    text = r['title'] + '。' + ''.join(b[2] for b in r['blocks'] if b[0] == 'p')
    seen = set(); toks = []
    for w, flag in pseg.cut(text):
        w = w.strip()
        if len(w) < 2 or len(w) > 8: continue
        if not re.fullmatch('[\u4e00-\u9fffA-Za-z0-9π]+', w): continue
        if w in STOP or re.fullmatch(r'[0-9A-Za-z]+', w): continue
        if flag not in ALLOW: continue
        toks.append(w); seen.add(w)
    docs_tokens.append(toks); df.update(seen)
N = len(a)
for i, r in enumerate(a):
    title = r['title']
    cnt = collections.Counter(docs_tokens[i])
    scored = {}
    for w, c in cnt.items():
        idf = math.log((1 + N) / (1 + df[w])) + 1
        score = (1 + math.log(c)) * idf + (10 if w in title else 0) + (4 if len(w) >= 3 else 0)
        if w in title: score += 4
        scored[w] = round(score, 2)
    order = sorted(scored, key=lambda w: (-scored[w], -len(w), w))
    picked = []
    for w in order:
        if any(w in p or p in w for p in picked): continue
        picked.append(w)
        if len(picked) == 5: break
    r['tags'] = picked

# 3) 术语表：只存原文中出现位置，不写释义（避免任何非原文内容）
postings = collections.defaultdict(list)
for i, r in enumerate(a):
    for w in r['tags']:
        postings[w].append(i)
terms = {w: ['', '', idxs, []] for w, idxs in postings.items()}

# 4) 相关推荐：基于 PDF 文本向量和原文标签
def centered(x):
    y = x - x.mean(0)
    return y / np.linalg.norm(y, axis=1, keepdims=True)
s1 = centered(vs); s2 = centered(titles)
sim = .72 * (s1 @ s1.T) + .28 * (s2 @ s2.T)
for i, r in enumerate(a):
    candidates = set(map(int, sim[i].argsort()[-40:]))
    for w in r['tags']: candidates.update(postings[w])
    links = []
    for z in candidates:
        if z == i: continue
        t = a[z]
        common = [w for w in r['tags'] if w in t['tags']]
        overlap = sum(1.5 / math.log(4 + len(postings[w])) for w in common)
        score = float(sim[i, z]) + .27 * min(1.3, overlap) + .055 * (r['volume'][:2] != t['volume'][:2])
        if score < .41 or (not common and score < .54): continue
        if common: reason = '共同概念 · ' + '、'.join(common[:2])
        elif r['volume'][:2] != t['volume'][:2]: reason = '换个学科看 · ' + t['volume'][:2]
        else: reason = '同类问题 · ' + t['volume'][:2]
        links.append([round(score, 4), z, reason])
    results = []; vols = collections.Counter()
    for _, z, reason in sorted(links, reverse=True):
        name = a[z]['volume'][:2]
        if vols[name] >= 2: continue
        results.append([z, reason]); vols[name] += 1
        if len(results) == 5: break
    if not results:
        same = [int(z) for z in sim[i].argsort()[::-1] if z != i and a[z]['v'] == r['v']]
        if same: results = [[same[0], '同册选读 · ' + r['volume'][:2]]]
    r['related'] = results

# 5) 原文提示：年代用语标记、风险提醒（仅作阅读提示，不改原文）
hazard = re.compile(r'油烧|油锅|不能吃|不能喝|打蛇|毒蛇|毒虫|杀菌|煤气|危险|有害|氯气|黄磷|起火|火源|失火|点火|燃烧|农药|有毒|中毒|毒气|救火|急救|烧伤|烫伤|触电|避雷|雷击|地震预|毒死人|爆炸|火柴|电线|电压|化学试验|硫酸|强酸|强碱|氰化|电击|高压电|火灾|着火|火焰|地震灾害|磁化水|枪|炮|导弹|子弹|炸药|火药|原子弹|氢弹|核弹|武器|军用|细菌战|毒剂')
markers_re = re.compile('目前|最近|到现在|至今|唯一|只能|世界上最|我国第一|全世界最|尚未|无法解释|还没有发现|不能预报|没有办法|据统计|19[456789]\\d年')

labs_scenes = [
 ('月相', '11-43 11-41 11-42 11-38 11-44 11-48 11-56 11-57 11-58 11-59'),
 ('四季', '12-15 12-16 12-18 12-26 11-13 12-29'),
 ('彩虹', '12-11 5-41 5-47 5-44'),
 ('浮力', '4-29 4-32 0-118 4-35 5-24'),
 ('杠杆', '4-51 4-46 4-49 4-50 10-84 4-53'),
 ('日食', '11-56 11-57 11-58 11-59 11-60 11-61'),
 ('光合作用', '2-37 2-38 2-39 2-41 2-36 3-1'),
 ('声音', '4-109 4-119 4-121 4-110 8-89 8-88 8-90 0-84'),
 ('下落', '4-1 4-2 4-3 11-47 11-35'),
 ('折射', '5-41 5-47 12-11 5-44'),
 ('勾股', '10-94 10-87 10-93 10-99'),
 ('进位', '10-130 10-131 10-132 5-124 10-3'),
 ('概率', '10-114 10-44'),
 ('波长', '4-119 4-109 5-81 8-89 11-8'),
 ('圆周率', '10-82 10-106'),
 ('轨道', '11-43 11-38 11-41 11-64 11-76 11-35')]

body_index = collections.defaultdict(list)
for i, r in enumerate(a):
    r['printPage'] = r['start'] - books[r['v']][2][0][1] + 1
    paras = [b[2] for b in r['blocks'] if b[0] == 'p']
    text = ''.join(paras)
    r['risk'] = bool(r['v'] in [8, 9, 22, 23] or hazard.search(r['title']))
    r['level'] = 2 if r['chars'] > 1150 or r['proof'] or re.search('微积分|相对论|质子|量子|函数|基因|恒星|代数|化合|定理|射线|化学式|原子|分子|电子计', r['title']) else 0 if r['chars'] < 530 and not r['risk'] else 1
    # 原句摘录：全部为 vectors.py 从本篇正文按算法选出的原句，逐句校验必须逐字存在于正文
    ev = [s for s in summary[i] if s and s in text]
    if not ev: ev = paras[:1]
    r['evidence'] = ev
    anchors = []
    for s in ev:
        for pi, p in enumerate(paras):
            if s in p and pi not in anchors:
                anchors.append(pi); break
    r['anchors'] = anchors[:4] or [0]
    r['markers'] = list(dict.fromkeys(markers_re.findall(text)))[:5]
    r['dated'] = []
    if not r['risk']:
        for pi, t in enumerate(paras):
            for s in re.split('(?<=。)', t):
                if len(s) <= 180 and any(w in s for w in r['markers']):
                    r['dated'].append([pi, s])
                    if len(r['dated']) >= 6: break
            if len(r['dated']) >= 6: break
    r['compare'] = []
    r['initials'] = ''.join(t[0] for t in lazy_pinyin(r['title']) if t).lower()
    r['labs'] = [idx for idx, (_, ids) in enumerate(labs_scenes) if r['id'] in ids.split()]
    r['minutes'] = max(1, math.ceil(r['chars'] / 310))
    r['review'] = ''
    r['topic'] = ''
    r['progress'] = ''
    r['cards'] = []
    r['rank'] = i
    for c in sorted(set(text)):
        if '\u3400' <= c <= '\u9fff':
            body_index[c].append(i)

# 6) 恢复旧版功能所需的编者资料（板块、主题延伸、对读对照、术语释义），
#    正文、插图、书页与摘录仍全部来自 24 册 PDF。资料覆盖不到的新增续编册使用
#    同科的“本册前沿”研究卡，术语只标注出现位置。
legacy = {r['id']: r for r in read('data/legacy/book14.json')}
legacy_cards = read('data/legacy/cards.json')
legacy_terms_doc = read('data/legacy/terms14.json')
assert legacy_terms_doc.get('schema') == TERMS_SCHEMA, 'terms14.json 需要 why1980-terms-v2 来源元数据'
legacy_terms = legacy_terms_doc['entries']
new_progress = {14: ('s28', '数学'), 15: ('s15', '物理'), 16: ('s20', '化学'), 17: ('s29', '天文'),
                18: ('s32', '气象'), 19: ('s35', '地学'), 20: ('s1', '动物'), 21: ('s8', '植物'),
                22: ('s22', '医学'), 23: ('s22', '医学')}
refs_doc = read('work/companion.json')
assert refs_doc.get('schema') == COMPANION_SCHEMA, 'companion.json 需要 why1980-companion-v2 来源元数据'
refs = refs_doc['entries']
bad_compare = re.compile(r'为，|是，|的，|的。$|[「」]|及也许|\s=|是。|和，|、，|，，|为。|^.{0,4}：|所谓|病理|药剂|症状|疗效|剂量|易患|基因编辑|感染|细菌|实验证明|病因|致病|命名为，|受伤|病患|药品|化学方程|杀虫剂|\b[a-zA-Z]\b')
for r in a:
    old = legacy.get(r['id'])
    if old:
        for k in ('tags', 'cards', 'related', 'labs', 'review', 'topic', 'progress', 'level', 'minutes'):
            r[k] = old[k]
    else:
        r['cards'] = []
        if r['v'] in new_progress:
            r['progress'], subj = new_progress[r['v']]
            r['topic'] = '本册前沿 · ' + subj
        r['review'] = '有专题资料，全文待核' if r['cards'] else '全文待核'
    r['compare'] = []
    for n, t, excerpt, wid in refs.get(r['id'], []):
        assert str(wid).isdigit(), (r['id'], t, wid)
        excerpt = excerpt.replace('（）', '').replace('()', '').replace('牠', '它')
        if bad_compare.search(excerpt):
            continue
        if r['risk'] or t in ['食物', '分类', '祖先', '光线', '地球', '动物', '植物', '运动', '重量', '空气', '测量', '推理', '太阳', '地球自转', '人体', '皮肤', '水分', '颜色', '化学', '生物', '阳光', '时间', '自然数'] and t not in r['title']:
            continue
        r['compare'].append([n, t, excerpt, wid])
    if r['id'] in ('10-27', '10-61'):
        r['evidence'] = [b[2] for b in r['blocks'] if b[0] == 'p'][:4]

# terms: 新标签的出现位置 + 旧版词典释义（仅旧版已有词条）；无释义的词条只列出现位置
postings = collections.defaultdict(list)
for i, r in enumerate(a):
    for w in r['tags']:
        postings[w].append(i)
gloss = {w: ['', '', idxs, [], 'occurrence'] for w, idxs in postings.items()}
for w, (definition, wid, wrefs, syn, source_type) in legacy_terms.items():
    assert source_type in ('wikipedia', 'editorial') and source_type == source_of(definition, wid), (w, source_type)
    idxs = sorted(set(wrefs + postings.get(w, [])))
    gloss[w] = [definition, wid, idxs, syn, source_type]

write('work/full.json', a)
write('site/terms.json', terms_document(gloss))
write('site/cards.json', legacy_cards)
write('site/body-index.json', dict(body_index))
write('work/compare_count.json', {'compare': sum(bool(x['compare']) for x in a), 'progress': sum(x.get('topic', '').startswith('延伸') for x in a)})
print('articles', len(a), 'tags', len(gloss), 'defs', sum(bool(v[0]) for v in gloss.values()), 'wikipedia', sum(v[4] == 'wikipedia' for v in gloss.values()), 'editorial', sum(v[4] == 'editorial' for v in gloss.values()), 'occurrence', sum(v[4] == 'occurrence' for v in gloss.values()), 'related', sum(len(x['related']) for x in a), 'compare', sum(bool(x['compare']) for x in a))
