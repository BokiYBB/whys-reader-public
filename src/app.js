import { labs, experiment } from './labs.js'
import { prepare, commit } from './records.js'
import { settingsSync } from './sync.js'
import { validateState } from './backup.js'
import { graph, pan } from './graph.js'
import { offline } from './offline.js'
import { GUARD_KEY, TOKEN_FIELD, initGuard, personalKeys, clearPersonal, stripToken } from './privacy.js'
const $ = (id) => document.getElementById(id),
  esc = (s) =>
    String(s)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;')
const option = (s, i, on) =>
  '<option value="' + esc(i) + '" ' + (on ? 'selected' : '') + '>' + esc(s) + '</option>'
const btn = (name, label, val = '', cls = '') =>
  '<button class="' +
  cls +
  '" data-act="' +
  name +
  '" data-val="' +
  esc(val) +
  '">' +
  esc(label) +
  '</button>'
const icon = (act, label) =>
  '<button class="action" data-act="operations" data-val="' +
  act +
  '" aria-label="' +
  esc(label) +
  '">···</button>'
const hint = (s) => '<p class="hint">' + esc(s) + '</p>',
  flex = (s) => '<div class="flex">' + s + '</div>',
  listItems = (arr) => arr.join('')
const external = (url, text) =>
  '<a target="_blank" rel="noopener noreferrer" href="' + esc(url) + '">' + esc(text) + ' ↗</a>'
const termSourceType = (w) => {
  const t = terms[w]
  if (!Array.isArray(t)) return 'occurrence'
  if (t[4]) return t[4]
  return t[0] ? (t[1] ? 'wikipedia' : 'editorial') : 'occurrence'
}
const wikiEntryUrl = (id) =>
  (termSources.wikipedia?.entry_url_template || 'https://zh.wikipedia.org/?curid={page}').replace('{page}', String(id))
const wikiHistoryUrl = (id) =>
  (termSources.wikipedia?.history_url_template || 'https://zh.wikipedia.org/w/index.php?curid={page}&action=history').replace(
    '{page}',
    String(id),
  )
const wikiLicenseUrl = () => termSources.wikipedia?.license_url || 'https://creativecommons.org/licenses/by-sa/4.0/'
const editorialLicenseUrl = () => termSources.editorial?.license_url || 'https://opensource.org/license/mit'
const sourceBadge = (w) => {
  const type = termSourceType(w)
  if (type === 'wikipedia') return ' <small class="hint">（维基百科 · CC BY-SA 4.0）</small>'
  if (type === 'editorial') return ' <small class="hint">（本书编辑释义 · MIT）</small>'
  return ''
}
const sourceNote = (w) => {
  const type = termSourceType(w)
  if (type === 'wikipedia' && terms[w][1]) {
    const id = terms[w][1]
    return (
      ' <small class="hint">来源：' +
      external(wikiEntryUrl(id), '中文维基百科') +
      ' · ' +
      external(wikiHistoryUrl(id), '贡献历史') +
      ' · 2023-11 快照 · 节选与繁简转换 · ' +
      external(wikiLicenseUrl(), 'CC BY-SA 4.0') +
      '</small>'
    )
  }
  if (type === 'editorial')
    return (
      ' <small class="hint">来源：本书编辑释义（项目整理）· ' +
      external(editorialLicenseUrl(), 'MIT') +
      ' · 不适用 CC BY-SA 4.0</small>'
    )
  return ''
}
async function get(file) {
  const r = await fetch(file + '?rev=9')
  if (!r.ok || r.redirected || r.headers.get('content-type')?.includes('text/html'))
    throw Error('请检查网络或刷新登录后重试。离线时请先下载需要的分册。')
  return r.json()
}
const appKey = 'why1980.v3'
const user = localStorage.getItem(appKey + '.user') || '我的书房'
const defaults = {
  size: innerWidth < 710 ? 20 : 23,
  line: 1.95,
  layout: 'flow',
  pinyin: 0,
  notes: 1,
  guide: true,
  terms: true,
  correction: true,
  science: true,
  history: true,
  related: true,
  night: false,
  classic: true,
  printNotes: true,
}
const initial = () => ({
  settings: { ...defaults },
  favs: {},
  words: {},
  memos: {},
  history: {},
  progress: {},
  learned: {},
  last: '',
  time: 0,
})
const storageKey = appKey + '.' + user
const snapshotKey = appKey + '.snapshot.' + user
let { token: guard } = initGuard()
let wiped = false
const readUser = (value) => prepare(value ? JSON.parse(value) : initial())
const readRecord = () => {
  const raw = localStorage.getItem(storageKey)
  if (!raw) return null
  try {
    const obj = JSON.parse(raw)
    if (obj && typeof obj === 'object' && obj[TOKEN_FIELD] === guard) return obj
  } catch {}
  return null
}
let savedRecord = (() => {
  const rec = readRecord()
  return rec ? JSON.stringify(rec) : null
})()
let state = readUser(savedRecord)
state[TOKEN_FIELD] = guard
let pref = { ...defaults, zoom: 100, ...state.settings }
let previousPref = { ...pref }
function guardAlive() {
  return !wiped && localStorage.getItem(GUARD_KEY) === guard
}
function stall() {
  if (wiped) return false
  wiped = true
  clearTimeout(scrollTimer)
  clearTimeout(toastTimer)
  location.reload()
  return false
}
function ensureGuard() {
  return guardAlive() ? true : stall()
}
function persist(next) {
  if (!ensureGuard()) return false
  next[TOKEN_FIELD] = guard
  const encoded = JSON.stringify(next)
  localStorage.setItem(storageKey, encoded)
  savedRecord = encoded
  return true
}
function save() {
  if (!ensureGuard()) return false
  const remote = readRecord()
  for (const [key, value] of Object.entries(pref))
    if (previousPref[key] !== value && !(key === 'layout' && temporaryPage)) state.settings[key] = value
  commit(state, readUser(savedRecord), readUser(remote ? JSON.stringify(remote) : null))
  if (!savedRecord) state.lastTime = 0
  if (!persist(state)) return false
  previousPref = { ...pref }
  return true
}
function readSnapshot() {
  if (!ensureGuard()) return null
  const raw = localStorage.getItem(snapshotKey)
  if (!raw) return null
  let obj
  try {
    obj = JSON.parse(raw)
  } catch {
    localStorage.removeItem(snapshotKey)
    return null
  }
  if (!obj || typeof obj !== 'object' || Array.isArray(obj) || obj[TOKEN_FIELD] !== guard) {
    localStorage.removeItem(snapshotKey)
    return null
  }
  try {
    return validateState(obj, { allowToken: true, checkLast: false })
  } catch {
    return null
  }
}
function storageFailure(err, message) {
  const quota =
    err &&
    (err.name === 'QuotaExceededError' || err.name === 'NS_ERROR_DOM_QUOTA_REACHED' || err.code === 22)
  if (quota) return Error(message || '本机存储空间不足，未能完成恢复；原书房与快照保持不变')
  return err instanceof Error ? err : Error(String(err))
}
window.addEventListener('storage', (ev) => {
  if ((ev.key === null || ev.key === GUARD_KEY) && localStorage.getItem(GUARD_KEY) !== guard) stall()
})
let temporaryPage = false
let clips,
  book,
  books,
  terms,
  termSources = {},
  termSnapshot = {},
  cards,
  coverage,
  assets,
  aiReady = false,
  cur,
  entry,
  seq = 0,
  zoom = pref.zoom,
  paraTexts = [],
  searchQuery = '',
  index,
  semantic,
  toastTimer
const docs = new Map(),
  byId = new Map(),
  levels = ['简短', '一般', '较长或含公式']
const firstValid = () => book.find((r) => byId.has(r.id)) || null
const lastValid = () => (state.last && byId.has(state.last) ? byId.get(state.last) : null)
const fmt = (i) => books[i][0].replace(/([1234])$/, ' $1'),
  title = (x) => x.title + (/[！？。]$/.test(x.title) ? '' : '？'),
  rank = (r) => String(r.k + 1).padStart(3, '0')
const compact = (s) =>
  String(s)
    .toLowerCase()
    .replace(/[\s，、？。?！,.“”'·《》]/g, '')
const bookref = (x) => fmt(x.v) + ' · ' + (x.k + 1) + ' 篇 · 第 ' + x.printPage + ' 页'
const loc = (id, p = '') => '#' + id.replace('-', '/') + (p !== '' ? '/' + p : '')
function address(id, p = '') {
  const r = byId.get(id),
    u = new URL(location.pathname, location.origin)
  u.searchParams.set('v', r.v)
  u.searchParams.set('a', r.k)
  if (p !== '') u.searchParams.set('p', p)

  u.hash = loc(id, p)
  return u.href
}
function toast(message) {
  let n = $('popup').open ? $('dtitle') : $('toast')
  clearTimeout(toastTimer)
  if (n.id === 'dtitle') {
    const b = node('div', message)
    b.className = 'panel'
    $('content').prepend(b)
    $('popup').scrollTop = 0
    setTimeout(() => b.remove(), 5200)
    return
  }
  n.textContent = message
  n.hidden = false
  toastTimer = setTimeout(() => (n.hidden = true), 3800)
}
function node(tag, text) {
  const a = document.createElement(tag)
  a.textContent = text
  return a
}
const showError = (err) => {
  toast(err.message)
  console.error(err)
}
window.addEventListener('unhandledrejection', (e) => showError(e.reason))
const link = (r, desc = '', p = '') =>
  '<a class="link" href="' +
  loc(r.id, p) +
  '"><span><b>' +
  esc(title(r)) +
  '</b><small>' +
  esc(fmt(r.v) + (r.excerpt ? ' · 节选' : '') + ' · ' + (desc || levels[r.level])) +
  '</small></span><i>↗</i></a>'
const badge = (tag) => btn('term', tag, tag, 'tag')
const chips = (tags) => flex(tags.map(badge).join(''))
async function volume(i) {
  if (!docs.has(i)) docs.set(i, await get('vol/' + i + '.json'))
  return docs.get(i)
}
const clip = (s, n = 90) => (s.length <= n ? s : s.slice(0, n) + '…')
let stack = [],
  view = 'article',
  ready = false,
  scrollTimer,
  selection,
  editing
const isArticle = () => view === 'article' && ready
function modal(name, html) {
  const dlg = $('popup'),
    body = $('content')
  if (!dlg.open) {
    stack = []
    if (!history.state?.panel) {
      const place = isArticle() ? position() : null
      history.replaceState({ ...history.state, place }, '', location.href)
      history.pushState({ panel: true, place }, '', location.href)
    }
    dlg.showModal()
  } else {
    saveSearch()
    stack.push({
      name: $('dtitle').textContent,
      children: [...body.childNodes],
      scroll: dlg.scrollTop,
      change: body.onchange,
      query: structuredClone(query),
      wide: dlg.className,
      editing,
    })
    body.replaceChildren()
  }
  dlg.className = /地图|实验室|两篇文章|大图|放大|原页节选/.test(name) ? 'wideDialog' : 'drawer'
  body.onchange = null
  $('dback').hidden = !stack.length
  $('dtitle').textContent = name
  body.innerHTML = html
  dlg.scrollTop = 0
}
function panelBack() {
  const prev = stack.pop()
  if (!prev) {
    close()
    return
  }
  $('content').replaceChildren(...prev.children)
  $('content').onchange = prev.change
  $('popup').className = prev.wide
  $('dtitle').textContent = prev.name
  $('dback').hidden = !stack.length
  $('popup').scrollTop = prev.scroll
  editing = prev.editing
  if ($('find')) query = prev.query
}
let closingPanel = false
function close(unwind = true) {
  if (unwind && history.state?.panel && !closingPanel) {
    closingPanel = true
    history.back()
  }
  if ($('popup').open) {
    saveSearch()
    $('popup').close()
  }
  stack = []
  document.body.classList.remove('opened')
  $('selectionMark').hidden = true
}
function toggleMenu() {
  document.body.classList.toggle(matchMedia('(max-width:920px)').matches ? 'opened' : 'wide')
  center()
}
function center() {
  const active = $('list').querySelector('.active')
  if (active)
    $('list').scrollTop +=
      active.getBoundingClientRect().top -
      $('list').getBoundingClientRect().top -
      $('list').clientHeight * 0.33
}
function chooseVolume(v) {
  $('volume').value = v
  $('lookup').value = ''
  toc()
  document.body.classList.remove('wide')
  if (matchMedia('(max-width:920px)').matches) document.body.classList.add('opened')
  $('list').scrollTop = 0
  center()
}
function toc() {
  const q = compact($('lookup').value),
    v = +$('volume').value
  const results = book.filter(
    (x) => x.v === v && compact(x.title + x.author + x.py + x.initials + x.tags.join('')).includes(q),
  )
  const last = results
    .filter((x) => state.history[x.id])
    .sort((a, b) => state.history[b.id] - state.history[a.id])[0]
  $('list').innerHTML =
    results
      .map(
        (x) =>
          '<a class="' +
          (isArticle() && x === cur ? 'active' : '') +
          '" href="' +
          loc(x.id) +
          '"><small>' +
          rank(x) +
          '</small><span>' +
          esc(x.title) +
          (x.excerpt ? '〔节选〕' : '') +
          (last === x ? ' <em>上次</em>' : '') +
          '</span><i>' +
          x.printPage +
          '</i></a>',
      )
      .join('') || '<p>本册没有匹配篇名。' + btn('search', '搜全书') + '</p>'
  $('count').textContent = results.length + ' 篇'
  $('cover').href = '#' + v + '/-1'
}
function apply() {
  const st = document.body.style
  st.setProperty('--text', pref.size + 'px')
  st.setProperty('--space', pref.line)
  st.setProperty('--zoom', zoom + '%')
  st.setProperty('--serif', pref.classic ? 'Wen,KaiTi,STKaiti,serif' : 'system-ui,sans-serif')
  document.body.classList.toggle('night', pref.night)
  $('page').classList.toggle('printNotes', pref.printNotes)
}
function pdfLink(r) {
  const href = r.excerpt
    ? 'clips/' + r.id + '.pdf'
    : 'books/' + encodeURIComponent(books[r.v][0]) + '.pdf#page=' + r.start
  const name = r.excerpt
    ? '节选 PDF'
    : book.some((x) => x.v === r.v && x.excerpt)
      ? '本册 PDF（含节选）'
      : '本册 PDF'
  return (
    '<a id="openPDF" class="btn" aria-label="' +
    name +
    '" title="' +
    name +
    '" target="_blank" rel="noopener" href="' +
    href +
    '">' +
    (r.excerpt ? '节选 PDF' : 'PDF') +
    ' ↗</a>'
  )
}
function tools() {
  const menu = btn('toc', '☰ 目录')
  if (!isArticle()) {
    $('tools').innerHTML =
      menu +
      (view === 'front' ? btn('next', '开始阅读', 0) : btn('random', '随机读一篇')) +
      btn('settings', 'Aa 设置', '', 'push')
    return
  }
  $('tools').innerHTML =
    menu +
    '<select id="lay" aria-label="阅读模式">' +
    [
      ['文字', 'flow'],
      [cur.excerpt ? '原页节选' : '原页', 'page'],
      ['左右对照', 'compare'],
    ]
      .map(([s, v]) => option(s, v, pref.layout === v))
      .join('') +
    '</select>' +
    pdfLink(cur) +
    btn('settings', 'Aa', '', 'push') +
    btn('fav', state.favs[cur.id] ? '★' : '☆') +
    btn('ask', '追问', '', 'main')
  const fav = $('tools').querySelector('[data-act=fav]')
  fav.setAttribute('aria-label', state.favs[cur.id] ? '取消收藏' : '收藏本篇')
  fav.setAttribute('aria-pressed', !!state.favs[cur.id])
  const settingsButton = $('tools').querySelector('[data-act=settings]')
  settingsButton.title = '阅读设置'
  settingsButton.setAttribute('aria-label', '阅读设置')
  $('lay').onchange = () => {
    temporaryPage = false
    pref.layout = $('lay').value
    modeChanged()
  }
}
function modeChanged() {
  const top = Array.from(document.querySelectorAll('.para')).find(
    (el) => el.getBoundingClientRect().bottom > $('tools').offsetHeight,
  )
  const y = top?.getBoundingClientRect().top
  const page = top && entry.blocks.filter((b) => b[0] === 'p')[+top.id.slice(1)][1]
  const before = [...document.querySelectorAll('.plate img')].findIndex(
    (x) => x.getBoundingClientRect().bottom > $('tools').offsetHeight,
  )
  save()
  apply()
  tools()
  if (!isArticle()) return
  const expanded = $('modern')?.open
  article()
  if (expanded && $('modern')) $('modern').open = true
  if (top && $(top.id)) scrollBy(0, $(top.id).getBoundingClientRect().top - y)
  else if (scrollY > 150 && top && pref.layout === 'page') goPage(page)
  else if (scrollY > 150 && before >= 0) {
    const n = cur.excerpt
      ? clips[cur.id].findIndex((row) => row.includes(clips[cur.id].flat()[before]))
      : entry.blocks.filter((b) => b[0] === 'p').findIndex((b) => b[1] >= cur.start + before)
    $('p' + n)?.scrollIntoView()
  }
}
const common = new Set(
  '的一是不了在人有我他这为之来你和说时要就出会可也能下去们到那大子地上用中天看多长好小水日月山石头左右口手足耳目心风雨鸟鱼虫火土木金开关车马牛羊花草叶树门电白红黑黄蓝太阳从什么为什么个只得还有它都里把你很哪儿几回过起来个有也着会吗又没出好吃走空点光高低年大小东西南北早晚爸妈爸爸妈妈声音分万十百千二三四五六七八九几片飞生少老家身见面毛先后前快慢边里外是到就见多少条因所以怎么为什么在把用力得时能让给做找两种不大',
)
const pinyin = (s) => pinyinPro.pinyin(s, { type: 'array', toneSandhi: false, nonZh: 'spaced' })
function paint(s, words = [], highlights = []) {
  const rt = pref.pinyin ? pinyin(s) : [],
    han = [...s],
    termsAt = new Map()
  if (pref.terms && pref.notes)
    for (const w of words) {
      const term = terms[w]
      if (!term) continue
      for (const alias of [w, ...(term[3] || [])]) {
        const start = s.indexOf(alias)
        if (start >= 0 && ![...termsAt].some(([k, [l]]) => start < k + l && start + alias.length > k))
          termsAt.set(start, [alias.length, w])
      }
    }
  let out = '',
    end = -1,
    ix = 0
  for (let i = 0; i < han.length; i++) {
    const c = han[i],
      ch = /[㐀-鿿]/.test(c)
    if (ix === end) out += '</span>'
    if (termsAt.has(ix)) {
      const [len, w] = termsAt.get(ix)
      end = ix + len
      out += '<span role="button" tabindex="0" class="term" data-act="term" data-val="' + esc(w) + '">'
    }
    const ann = ch && (pref.pinyin === 1 || (pref.pinyin === 2 && !common.has(c) && !state.learned[c]))
    const str = ann ? '<ruby>' + c + '<rt>' + esc(rt[i] || '') + '</rt></ruby>' : esc(c)
    const glyph =
      pref.pinyin && ch
        ? '<span class="han" data-act="word" data-val="' + c + '|' + esc(rt[i] || '') + '">' + str + '</span>'
        : str
    out += highlights.some((range) => ix >= range.start && ix < range.end)
      ? '<mark>' + glyph + '</mark>'
      : glyph
    ix += c.length
  }
  return out + (end === ix ? '</span>' : '')
}
function clipImages(r, n) {
  return clips[r.id][n]
    .map((page) => {
      const url = 'clips/' + r.id + '-' + n + '-' + page + '.png'
      return (
        '<div class="clip"><small>底本第 ' +
        (page - books[r.v][2]) +
        ' 页 · 原页节选</small><img src="' +
        url +
        '" data-act="image" data-val="' +
        url +
        '" alt="底本原页局部"></div>'
      )
    })
    .join('')
}
function pageImages(r) {
  const paths = []
  if (r.excerpt)
    return '<div class="plate cutPages">' + clips[r.id].map((_, i) => clipImages(r, i)).join('') + '</div>'
  else
    for (let n = r.start; n <= r.end; n++)
      paths.push(n === r.end && r.tail ? 'plates/' + r.id + '-tail.jpg' : r.v + '/' + r.k + '-' + n + '.jpg')
  return (
    '<div class="plate">' +
    paths
      .map(
        (s, i) =>
          '<img data-act="image" data-val="' +
          s +
          '" loading="' +
          (i < 2 ? 'eager' : 'lazy') +
          '" src="' +
          s +
          '" alt="' +
          (r.excerpt ? '节选重排图' : '重排本第 ' + (r.start + i - books[r.v][2]) + ' 页') +
          '">',
      )
      .join('') +
    '</div>'
  )
}
const formulas = {
  '4-6': 'p=F/S',
  '10-12': '(1000-800)/800=25\\%,\\quad(1000-800)/1000=20\\%',
  '10-24': 'n(n+1)(n+2)(n+3)+1=(n^2+3n+1)^2',
  '10-99': 'a^n+b^n=c^n,\\quad n>2',
  '10-119': '\\begin{vmatrix}a&b\\\\c&d\\end{vmatrix}=ad-bc',
  '10-106': 'V=\\pi r^2 h',
  '10-27': '2^{2^2}=2^4=16',
  '10-82': 'C=2\\pi r=\\pi d',
  '10-33': '1+2+\\cdots+100=\\frac{100(1+100)}{2}=5050',
  '10-61': 'd=\\frac{2(390/30-5)}{29}=\\frac{16}{29},\\quad S_{30}=\\frac{5+1}{2}\\times30=90',
  '4-29': 'F_{\\mathrm b}=\\rho g V',
  '4-51': 'F_1 d_1=F_2 d_2',
  '4-119': 'v=f\\lambda',
  '5-41': 'n_1\\sin\\theta_1=n_2\\sin\\theta_2',
  '10-130': '(1011)_2=8+2+1=11',
  '12-11': 'n_1\\sin\\theta_1=n_2\\sin\\theta_2',
}
// Retain the identifiers of paragraphs annotated before the additional text was restored.
const memoSlots = {
  '4-90': [1, 0, 2],
  '4-94': [2, 0, 3, 1],
  '6-81': [0, 1, 2, 7, 3, 4, 5, 6],
  '6-129': [0, 3, 1, 2],
}
const noteId = (i) => cur.id + '/2/' + (memoSlots[cur.id] ? memoSlots[cur.id][i] : i)
const memoParagraph = (id, slot) => (memoSlots[id] ? memoSlots[id].indexOf(+slot) : +slot)
function flow() {
  const rubyClass = pref.pinyin === 1 || pref.pinyin === 2 ? ' ruby' : ''
  let n = 0
  paraTexts = []
  const take = entry.blocks,
    shown = new Set()

  let html = ''
  for (const [kind, p, s] of take) {
    if (kind === 'f') {
      html +=
        '<figure><img alt="' +
        esc(cur.title) +
        ' · 原书插图" data-act="image" data-val="plates/' +
        s +
        '" src="plates/' +
        s +
        '"><figcaption>原书插图 · 第 ' +
        (p - books[cur.v][2]) +
        ' 页</figcaption></figure>'
      continue
    }
    if (entry.proof.includes(p) && !shown.has(p) && pref.layout !== 'compare') {
      const src =
        p === cur.end && cur.tail ? 'plates/' + cur.id + '-tail.jpg' : cur.v + '/' + cur.k + '-' + p + '.jpg'
      html +=
        '<details class="proof"><summary>核对第 ' +
        (p - books[cur.v][2]) +
        ' 页的原排版</summary><img alt="重排本对应书页" loading="lazy" src="' +
        src +
        '" data-act="image" data-val="' +
        src +
        '"></details>'
      shown.add(p)
    }
    const paired = cur.excerpt && pref.layout === 'compare'
    if (paired)
      html +=
        '<div class="pair"><div class="plate">' +
        clipImages(cur, n) +
        '</div><div><small>提取文字 · 第 ' +
        (n + 1) +
        ' 段</small>'
    const notes = notesAt(n)
    html +=
      '<p id="p' +
      n +
      '" class="para' +
      (notes.some(([, m]) => !m.range) ? ' picked' : '') +
      '">' +
      paint(s, cur.tags || [], notes.map(([, m]) => alignedRange(s, m)).filter(Boolean)) +
      icon(n, '解释、书页与笔记') +
      '</p>'
    for (const [key, m] of notes)
      html += btn('editNote', '✎ ' + esc(m.text || clip(m.quote, 32)), key, 'note')
    if (paired) html += '</div></div>'
    paraTexts.push(s)
    n++
  }

  if (pref.notes && formulas[cur.id])
    html += '<div class="math">' + katex.renderToString(formulas[cur.id], { displayMode: true }) + '</div>'
  if (entry.proof.length) {
    const sheets = entry.proof
      .map((n) =>
        btn(
          'image',
          '第 ' + (n - books[cur.v][2]) + ' 页',
          n === cur.end && cur.tail
            ? 'plates/' + cur.id + '-tail.jpg'
            : cur.v + '/' + cur.k + '-' + n + '.jpg',
        ),
      )
      .join('')
    html =
      '<div class="warm hint">含公式、符号或表格，转写可能错位。点击页码核对排版。' +
      flex(sheets + btn('exact', '并排对照')) +
      '</div>' +
      html
  }
  return '<div class="text' + rubyClass + '">' + html + '</div>'
}
const expandable = (s, h, open = false) =>
  '<details class="guideextra" ' +
  (pref.notes === 2 || open ? 'open' : '') +
  '><summary>' +
  s +
  '</summary>' +
  h +
  '</details>'
function card(id) {
  if (!cards[id]) return ''
  const [kind, s, date, url, host] = cards[id]
  return (
    '<div class="warm"><strong>' +
    esc(kind) +
    ' · ' +
    esc(date) +
    '</strong><p>' +
    esc(s) +
    '</p>' +
    external(url, host) +
    ' <small>资料对照 · ' +
    coverage.reviewed +
    '</small></div>'
  )
}

function modernInfo(r) {
  const ps = corpus(entry)
  const ids = (r.cards || []).filter(
    (id) =>
      cards[id] &&
      (cards[id][0] === '安全提醒' ||
        (id.startsWith('u') || cards[id][0] === '观点修正' ? pref.correction : pref.science)),
  )
  const source = (entry.anchors || [])
    .filter((n) => ps[n] !== undefined)
    .map((n) => '<blockquote>' + esc(ps[n]) + btn('source', '回到第 ' + (n + 1) + ' 段', n) + '</blockquote>')
    .join('')
  return (
    '<details id="modern" class="guideextra" ' +
    (pref.notes === 2 ? 'open' : '') +
    '><summary>现代解读</summary>' +
    (ids.length ? ids.map(card).join('') : r.topic ? '' : hint('当前没有显示针对本篇的资料卡。')) +
    expandable('对读原句', source) +
    (pref.science && r.topic
      ? comparisons() +
        expandable(esc(r.topic), (r.progress && cards[r.progress] ? card(r.progress) : '') + hint('这些资料供延伸阅读，不能验证全文。'))
      : '') +
    (pref.history ? datedLines() + hint('核查状态 · ' + r.review + '。历史表述保留原书年代背景。') : '') +
    btn('feedback', '记录勘误') +
    '</details>'
  )
}
function article() {
  if (!isArticle()) return
  const r = cur,
    layer = pref.notes > 0,
    links = (r.related || []).map(([i, reason]) => (book[i] ? link(book[i], reason) : '')).join('')
  const warning = r.risk
    ? '<div class="alert"><strong>历史读物 · 安全提醒</strong><p>' +
      (r.id === '11-60' && cards[48]
        ? esc(cards[48][1])
        : r.v === 8 || r.v === 9
          ? '旧书的诊疗、饮食及用药说法可能已过时。不要照书自行处理健康问题，请向医生咨询。'
          : '原书中的操作和预报经验有年代限制。请勿照做，遇到风险请遵循现行专业指引。') +
      '</p></div>'
    : ''
  const guide =
    layer && pref.guide
      ? '<div class="guideextra lead">' + chips(r.tags || []) + btn('inspect', '现代解读 ↓') + '</div>'
      : ''
  const memos = Object.entries(state.memos).filter(([k]) => k.startsWith(r.id + '/'))
  const corrections = Object.entries(state.errata).filter(([k]) => k.startsWith(r.id + '/'))
  const extra =
    (layer
      ? modernInfo(r) +
        ((r.labs || []).length
          ? expandable('动手试一试', flex(r.labs.map((i) => btn('lab', labs[i] + '实验 →', i)).join('')))
          : '') +
        (pref.related && links
          ? expandable('相关问题', links + flex(btn('graph', '知识地图') + btn('bridge', '查关联路径')))
          : '')
      : '') +
    '<details class="personal"><summary>我的笔记 · ' +
    (memos.length + corrections.length) +
    '</summary>' +
    memos.map(memoRow).join('') +
    corrections.map((x) => savedRow(x, false)).join('') +
    flex(btn('articleNote', '写整篇笔记') + (!layer ? btn('feedback', '记录勘误') : '')) +
    '</details>'
  const left = book[r.idx - 1],
    right = book[r.idx + 1]
  $('page').innerHTML =
    '<div class="row folio"><b>' +
    esc(fmt(r.v)) +
    '　/　第 ' +
    (r.k + 1) +
    ' 篇</b><span>书页 ' +
    r.printPage +
    '　·　约 ' +
    r.minutes +
    ' 分钟</span>' +
    (right ? btn('next', '下一篇 ›', 1) : '') +
    '</div>' +
    '<div class="heading"><h1 class="' +
    (pref.pinyin === 1 || pref.pinyin === 2 ? 'ruby' : '') +
    '">' +
    paint(title(r)) +
    '</h1><div class="row hint"><span>' +
    esc(r.author || '底本本篇未单独署名') +
    '　·　' +
    (r.excerpt ? '原文节选 · ' + esc(r.excerpt) + '（仅显示保留段落）' : '原著') +
    '</span>' +
    '' +
    '</div></div>' +
    warning +
    (r.limited
      ? '<div class="warm">本篇仅保留历史书目。</div>'
      : guide +
        (pref.layout === 'page'
          ? pageImages(r)
          : pref.layout === 'compare' && !r.excerpt
            ? '<div class="compare">' +
              '<div><small>底本原页图</small>' +
              pageImages(r) +
              '</div><div><small>提取文字</small>' +
              flow() +
              '</div></div>'
            : flow()) +
        extra) +
    '<div class="row after">' +
    (left ? '<a href="' + loc(left.id) + '">‹ ' + esc(left.title) + '</a>' : '<span></span>') +
    (right ? '<a href="' + loc(right.id) + '">' + esc(right.title) + ' ›</a>' : '') +
    '</div>'
  $('page')
    .querySelectorAll('img')
    .forEach(
      (img) =>
        (img.onerror = () => {
          img.alt = '图像未载入，请检查网络或下载此分册。'
          img.classList.add('alert')
        }),
    )
}
history.scrollRestoration = 'manual'
let inputEpoch = 0
for (const type of ['pointerdown', 'touchstart', 'wheel', 'keydown'])
  window.addEventListener(type, () => inputEpoch++, { passive: true })
function position() {
  const y = scrollY,
    top = $('tools').offsetHeight
  const region = [...document.querySelectorAll('#page .para,#page .text figure,#page .plate img')].find(
    (x) => x.getBoundingClientRect().bottom > top,
  )
  if (!region || y < 80) return { y }
  return {
    y,
    layout: pref.layout,
    node: region.id || region.querySelector('img')?.getAttribute('src') || region.getAttribute('src'),
    offset: region.getBoundingClientRect().top,
  }
}
function remember(track = true) {
  clearTimeout(scrollTimer)
  if (!isArticle()) return
  state.anchors[cur.id] = position()
  state.progress[cur.id] = scrollY
  if (track && !history.state?.panel)
    history.replaceState({ ...history.state, place: state.anchors[cur.id] }, '', location.href)
  save()
}
function move(url) {
  remember()
  if ($('popup').open && ($('find') || stack.some((frame) => frame.name === '全书搜索'))) {
    saveSearch()
    history.replaceState(
      { panel: true, place: history.state?.place, results: structuredClone(query) },
      '',
      location.href,
    )
    history.pushState(null, '', url)
  } else if (history.state?.panel || url === location.href) history.replaceState(null, '', url)
  else history.pushState(null, '', url)
  return navigate()
}
async function goPage(page) {
  const version = seq,
    imgs = [...document.querySelectorAll('.plate img')]
  const n = cur.excerpt ? Math.max(0, clips[cur.id].flat().indexOf(page)) : page - cur.start
  if (!imgs[n]) return
  for (const img of imgs.slice(0, n + 1)) img.loading = 'eager'
  await Promise.all(imgs.slice(0, n + 1).map((img) => img.decode()))
  if (version === seq) imgs[n].scrollIntoView()
}
function emptyLibrary() {
  view = 'empty'
  ready = false
  cur = null
  document.title = '空书库 · 十万个为什么'
  $('tools').innerHTML = ''
  $('volume').innerHTML = ''
  $('lookup').value = ''
  $('count').textContent = '0 篇'
  $('list').innerHTML = '<p class="hint">当前内容包没有篇目</p>'
  $('page').innerHTML =
    '<div class="hero"><small>空书库</small><h1>还没有可读内容</h1><p>当前内容包没有篇目。请导入包含 <code>book.json</code>、<code>books.json</code> 与 <code>vol/</code> 的内容包，或检查站点资源是否完整。</p><p>你的书房笔记、收藏和阅读记录仍保存在本机；导入内容包后会重新显示。</p></div>'
  history.replaceState(history.state, '', location.pathname + '#home')
}
async function navigate() {
  const version = ++seq
  ready = false
  clearTimeout(scrollTimer)
  close(false)
  paraTexts = []
  const u = new URL(location.href),
    q = u.searchParams
  const [v, k, p] = location.hash ? location.hash.slice(1).split('/') : [q.get('v'), q.get('a'), q.get('p')]
  view = v === 'home' ? 'home' : k === '-1' && books[v] ? 'front' : 'article'
  const id = v !== null && k != null ? v + '-' + k : state.last
  const lookupId = view === 'front' ? v + '-0' : view === 'home' ? state.last : id
  let item = byId.get(lookupId) || null
  const stale =
    (view === 'home' || (v === null && k === null)) && state.last && !byId.has(state.last) ||
    view !== 'home' && v !== null && k !== null && !byId.has(id)
  if (!item) item = firstValid()
  if (!item) {
    emptyLibrary()
    return
  }
  if (view === 'front' && item.v !== +v) view = 'article'
  if (stale) toast('上次阅读的篇目已不在当前内容包，已打开可读篇目；你的笔记与收藏仍保留。')
  if (temporaryPage) {
    pref.layout = 'page'
    temporaryPage = false
  }
  if (['compare', 'page', 'flow'].includes(q.get('layout'))) pref.layout = q.get('layout')
  if (q.has('ruby') && [0, 1, 2, 3].includes(+q.get('ruby'))) pref.pinyin = +q.get('ruby')
  const pos = /^\d+$/.test(p) ? +p : ''
  if (pos !== '' && pref.layout === 'page') {
    temporaryPage = true
    pref.layout = 'flow'
  }
  cur = item
  apply()
  $('volume').value = item.v
  $('lookup').value = ''
  const dest =
    view === 'home'
      ? location.pathname + '#home'
      : view === 'front'
        ? location.pathname + '?v=' + v + '&a=-1#' + v + '/-1'
        : address(item.id, pos)
  history.replaceState(history.state, '', dest)
  $('page').innerHTML = '<div class="pending">正在打开书页…</div>'
  const loaded = (await loadOnce(item.v))[item.k]
  if (version !== seq) return
  entry = loaded || {}
  for (const key of ['blocks', 'proof', 'compare', 'dated', 'markers', 'evidence', 'anchors'])
    if (!Array.isArray(entry[key])) entry[key] = []
  ready = true
  toc()
  center()
  tools()
  if (view === 'home') home()
  else if (view === 'front') {
    document.title = fmt(+v) + ' · 卷首'
    $('page').innerHTML =
      '<h1>' +
      fmt(+v) +
      ' · 卷首</h1>' +
      pageImages({ v: +v, k: -1, start: 1, end: books[v][2] }) +
      link(item)
  } else {
    state.history[item.id] = Date.now()
    state.last = item.id
    save()
    document.title = title(item) + ' · 十万个为什么'
    article()
  }
  const requested = targetPage
  targetPage = null
  if (history.state?.panel && !history.state.results && !$('popup').open) {
    history.replaceState({ place: history.state.place }, '', location.href)
  }
  const results = history.state?.results
  if (results) search(undefined, results)
  const place = history.state?.place || (pos === '' && isArticle() ? state.anchors[item.id] : null)
  const y = place?.y ?? (isArticle() ? state.progress[item.id] || 0 : 0)
  if (requested !== null && view === 'front') {
    const imgs = [...$('page').querySelectorAll('img')].slice(0, requested)
    await Promise.all(
      imgs.map((img) => {
        img.loading = 'eager'
        return img.decode()
      }),
    )
    if (seq === version) imgs.at(-1)?.scrollIntoView()
    return
  }
  if (requested !== null && isArticle()) {
    await goPage(requested)
    return
  }
  if (pos !== '' && $('p' + pos)) $('p' + pos).classList.add('picked')
  const restore = () => {
    if (place?.node && place.layout === pref.layout) {
      const node =
        $(place.node) ||
        Array.from($('page').querySelectorAll('img')).find((x) => x.getAttribute('src') === place.node)
      if (node) {
        scrollBy(0, node.getBoundingClientRect().top - place.offset)
        return
      }
    }
    if (!place && pos !== '' && $('p' + pos)) $('p' + pos).scrollIntoView()
    else scrollTo(0, y)
  }
  restore()
  if (y || pos !== '') {
    const pending = Array.from($('page').querySelectorAll('img')).filter(
      (img) => !img.closest('details:not([open])'),
    )
    const initialInput = inputEpoch
    await Promise.all([
      document.fonts.ready,
      ...pending.map((img) => {
        img.loading = 'eager'
        if (img.complete) return
        return new Promise((resolve) => {
          img.addEventListener('load', resolve, { once: true })
          img.addEventListener('error', resolve, { once: true })
        })
      }),
    ])
    if (seq === version && initialInput === inputEpoch) restore()
  }
}
function jump(id, p = '') {
  if (id.endsWith('--1')) {
    move(location.origin + location.pathname + '#' + id.replace('-', '/'))
    return
  }
  return move(address(id, p))
}
let ticket = 0
async function scores(q) {
  if (!semantic) semantic = new Worker('s/worker.js?rev=9')
  const id = ++ticket
  return new Promise((resolve, reject) => {
    const done = (ev) => {
      if (ev.data.id === id) {
        clean()
        if (ev.data.error) reject(Error(ev.data.error))
        else resolve(ev.data)
      }
    }
    const fail = (ev) => {
      clean()
      semantic.terminate()
      semantic = null
      reject(Error('语义模型加载失败，请检查网络或先下载语义包。' + ev.message))
    }
    function clean() {
      semantic?.removeEventListener('message', done)
      semantic?.removeEventListener('error', fail)
    }
    semantic.addEventListener('message', done)
    semantic.addEventListener('error', fail)
    semantic.postMessage({ q, id })
  })
}
const grams = (s) =>
  new Set(s.length <= 1 ? [s] : Array.from({ length: s.length - 1 }, (_, i) => s.slice(i, i + 2)))
const matchTerms = (s) =>
  Object.keys(terms)
    .filter((w) => s.includes(w) || (terms[w] && (terms[w][3] || []).some((v) => s.includes(v))))
    .sort((a, b) => b.length - a.length)
const aliasWords = {
  水里呼吸: '鳃',
  鼻子呼吸: '呼吸',
  喝的汽水: '二氧化碳',
  洗完澡: '蒸发',
  冒泡: '气泡',
  凉快: '蒸发',
  水变干: '蒸发',
  月牙: '月相',
  月亮变圆: '月相',
  太阳被挡住: '日食',
  彩色的桥: '彩虹',
  二氧化炭: '二氧化碳',
  co2: '二氧化碳',
  o2: '氧气',
  发电: '电磁感应',
  地球吸引: '重力',
  吐泡泡: '吐沫',
  圆周率: 'π',
  呼吸的动物: '鳃',
}
const intents = [
  [/盐.*(溶|化).*水|盐.*水.*(溶|化)/, '6-38'],
  [/月[亮球牙].*(圆|缺|弯|形状)|月相|满月/, '11-43'],
  [/天空?.*蓝|蓝天/, '12-3'],
  [/洗.*澡.*冷|[风扇].*(凉|冷)|汗.*(凉|冷)/, '5-30'],
  [/船.*(浮|沉)|浮力/, '4-29'],
  [/螃蟹.*(泡|沫|换气|呼吸)/, '0-21'],
  [/螃蟹.*(横|走路)/, '0-22'],
  [/汽水.*(泡|气)|可乐.*泡/, '6-25'],
  [/彩虹|雨后.*虹/, '12-11'],
  [/行星.*几[个颗]|几[个颗].*行星|冥王星/, '11-63'],
  [/地球.*(人|我们).*掉|人.*地球.*掉/, '4-1'],
  [/日食.*(形成|发生)|月食.*(形成|发生)/, '11-56'],
  [/光合作用/, '2-37'],
]
const intent = (s) => intents.find(([regex]) => regex.test(s))?.[1]
const corpus = (r) => r.blocks.filter((b) => b[0] === 'p').map((x) => x[2])
async function retrieve(raw, sem = false, only = -1, lev = -1) {
  const s = compact(raw),
    tags = matchTerms(s),
    extra = Object.entries(aliasWords)
      .filter(([w]) => s.includes(w))
      .map((x) => x[1])
  const query = [...new Set([s, ...extra, ...tags])].filter(Boolean)
  const sv = sem ? await scores(raw) : null,
    goalId = intent(s),
    goal = goalId && byId.has(goalId) ? goalId : null
  if (!index) index = await get('body-index.json')
  let ids = null
  for (const c of new Set(s)) {
    if (!/[一-龥]/.test(c)) continue
    const rows = new Set(index[c] || [])
    ids = ids ? new Set([...ids].filter((j) => rows.has(j))) : rows
  }
  if (ids === null) ids = new Set(book.filter((r) => !r.limited).map((r) => r.idx))
  const all = []
  for (const r of book) {
    if (r.limited || (only >= 0 && only !== r.v) || (lev >= 0 && lev !== r.level)) continue
    const text = compact(r.title),
      A = compact(r.author)
    const titleHit = text.includes(s),
      authorHit = A.includes(s),
      pyHit = /^[a-z]+$/.test(s) && (r.py.includes(s) || r.initials.includes(s))
    const concept = r.tags.find((t) => query.includes(t) || t.includes(s))
    const notes = [...r.cards, r.progress].find((id) => compact(cards[id][0] + cards[id][1]).includes(s))
    const v = sv ? sv.scores[r.idx] : 0
    const extraHit = goal === r.id || extra.some((w) => r.title.includes(w))
    if (!titleHit && !authorHit && !pyHit && !concept && !notes && !ids.has(r.idx) && !extraHit && v < 0.44)
      continue
    all.push({ r, titleHit, authorHit, pyHit, concept, notes, v, extraHit })
  }
  const best = [...all].sort((a, b) => b.v - a.v).slice(0, 45)
  const results = await Promise.all(
    all
      .filter(
        (x) =>
          x.titleHit ||
          x.authorHit ||
          x.pyHit ||
          x.concept ||
          x.notes ||
          x.extraHit ||
          ids.has(x.r.idx) ||
          (sem && best.includes(x)),
      )
      .map(async (x) => {
        const { r, titleHit, authorHit, pyHit, concept, notes, v, extraHit } = x
        let para = '',
          pos = '',
          cnt = 0,
          pnum = 0
        if (ids.has(r.idx)) {
          const vdoc = await loadOnce(r.v)
          for (const p of corpus(vdoc[r.k])) {
            let u = compact(p),
              hits = u.split(s).length - 1
            if (hits > 0 && !para) {
              let i = Math.max(0, p.indexOf(s) - 26)
              para = (i ? '…' : '') + p.slice(i, i + 85)
              pos = pnum
            }
            cnt += hits
            pnum++
          }
        }
        if (
          !cnt &&
          !titleHit &&
          !pyHit &&
          !authorHit &&
          !concept &&
          !notes &&
          !extraHit &&
          (!sem || v < 0.44)
        )
          return null
        if (!para && sem && sv.matches[r.idx] && v >= 0.44) {
          const [n, start] = sv.matches[r.idx]
          pos = n
          const p = corpus((await loadOnce(r.v))[r.k])[n]
          para = (start ? '…' : '') + clip(p.slice(start), 90)
        }
        let score =
          Number(goal === r.id) * 24 +
          titleHit * 13 +
          pyHit * 10 +
          authorHit * 10 +
          (concept ? 5 : 0) +
          extraHit * 4 +
          (notes ? 2 : 0) +
          (cnt * 4) / (cnt + 1.2 * (0.25 + (0.75 * r.minutes) / 3)) +
          v * 22
        return {
          r,
          score,
          pos,
          para,
          cnt,
          why: titleHit
            ? '篇名'
            : authorHit
              ? '作者'
              : pyHit
                ? '拼音'
                : cnt
                  ? '正文 ' + cnt + ' 处'
                  : concept
                    ? '概念 · ' + concept
                    : notes
                      ? '现代补充'
                      : '语义相关',
        }
      }),
  )
  return results.filter(Boolean).sort((x, y) => y.score - x.score)
}
const inflight = new Map()
async function loadOnce(v) {
  if (!inflight.has(v)) inflight.set(v, volume(v))
  try {
    return await inflight.get(v)
  } finally {
    inflight.delete(v)
  }
}
let found = [],
  showN = 0
function resultsPage() {
  const next = found.slice(showN, showN + 35)
  const safe = esc(searchQuery) || '\u0000'
  $('expand')?.remove()
  $('hits').insertAdjacentHTML(
    'beforeend',
    next
      .map(
        ({ r, para, why, pos }) =>
          '<div><a class="link" data-hit="' +
          esc(pos) +
          '" href="' +
          loc(r.id, pos) +
          '"><span><b>' +
          esc(title(r)).replaceAll(safe, '<mark>' + safe + '</mark>') +
          '</b><small>' +
          esc(bookref(r) + (r.excerpt ? ' · 节选' : '') + ' · ' + why) +
          '</small>' +
          (para ? '<span>' + esc(para).replaceAll(safe, '<mark>' + safe + '</mark>') + '</span>' : '') +
          '</span><i>↗</i></a></div>',
      )
      .join(''),
  )
  showN += next.length
  if (showN < found.length)
    $('hits').insertAdjacentHTML(
      'beforeend',
      '<button id="expand" data-act="morehits">继续查看 ' + (found.length - showN) + ' 篇</button>',
    )
}
const freshQuery = () => ({
  text: '',
  tab: 'all',
  scope: -1,
  level: -1,
  narrow: 'all',
  semantic: false,
  scroll: 0,
  limit: 35,
})
let query = freshQuery(),
  searchToken = 0
const sounds = new Map()
function saveSearch() {
  if (!$('find')) return
  query.text = $('find').elements[0].value.trim()
  query.scroll = $('popup').scrollTop
  if (query.tab === 'articles' || query.tab === 'all') query.limit = Math.max(35, showN)
}
function search(q, restore, tab = 'all') {
  if (!book.length) {
    toast('当前内容包为空，请先导入内容包。')
    return
  }
  if (restore) query = { ...restore }
  else if (q !== undefined) query = { ...freshQuery(), text: q, tab }
  const tabs = [
    ['all', '全部'],
    ['articles', '文章'],
    ['terms', '概念'],
    ['cards', '现代资料'],
    ['memos', '笔记'],
  ]
  const select = (id, label, items, v) =>
    '<select id="' +
    id +
    '" aria-label="' +
    label +
    '">' +
    items.map(([k, s]) => option(s, k, k === v)).join('') +
    '</select>'
  modal(
    '全书搜索',
    '<form id="find"><input type="search" placeholder="词语、作者、拼音或一个问题" aria-label="关键词" value="' +
      esc(query.text) +
      '"><button class="main">搜索</button></form>' +
      '<div id="tabs" class="flex">' +
      tabs.map(([k, s]) => '<button data-tab="' + k + '">' + s + '</button>').join('') +
      '</div>' +
      '<div id="filters" class="flex">' +
      select('scope', '范围', [[-1, '全套 ' + books.length + ' 册'], ...books.map((_, i) => [i, fmt(i)])], query.scope) +
      select('difficulty', '篇幅', [[-1, '全部篇幅'], ...levels.map((s, i) => [i, s])], query.level) +
      select(
        'narrow',
        '筛选',
        [
          ['all', '全部文章'],
          ['refs', '有资料对照'],
          ['lab', '有实验'],
          ['fav', '收藏过'],
          ['unread', '未读过'],
        ],
        query.narrow,
      ) +
      '<label><input type="checkbox" id="ai" ' +
      (query.semantic ? 'checked' : '') +
      '>语义检索</label></div>' +
      '<div id="suggest">' +
      hint('语义检索首次需下载约 48 MB。筛选条件只作用于文章。') +
      flex(['二氧化碳', '光合作用', '螃蟹', '月相'].map((s) => btn('findword', s, s, 'tag')).join('')) +
      '</div><div id="otherHits"></div><h3 id="nfound"></h3><div id="hits"></div>',
  )
  const form = $('find'),
    input = form.elements[0],
    list = $('hits')
  let timer
  function run(restorePosition = false) {
    clearTimeout(timer)
    const token = ++searchToken
    const text = input.value.trim(),
      key = compact(text)
    Object.assign(query, {
      text,
      scope: +$('scope').value,
      level: +$('difficulty').value,
      narrow: $('narrow').value,
      semantic: $('ai').checked,
    })
    if (!restorePosition) {
      query.limit = 35
      query.scroll = 0
    }
    const { tab, scope, level, semantic, narrow, limit, scroll } = query
    for (const b of $('tabs').children) b.setAttribute('aria-pressed', b.dataset.tab === tab)
    const articles = tab === 'all' || tab === 'articles'
    $('filters').hidden = !articles
    $('suggest').hidden = !!text || !articles
    const output = $('otherHits')
    output.innerHTML = ''
    list.innerHTML = ''
    $('nfound').textContent = ''
    const html = []
    function section(type, label, items) {
      if (tab === 'all' && !items.length) return
      html.push(
        '<h3>' + label + ' · ' + items.length + '</h3>' + items.slice(0, tab === 'all' ? 3 : limit).join(''),
      )
      if (tab === type && items.length > limit) html.push('<button data-more="1">继续查看</button>')
      if (tab === 'all' && items.length > 3)
        html.push('<button data-tab="' + type + '">查看全部' + label + '</button>')
    }
    if ((tab === 'all' && key) || tab === 'terms') {
      const latin = /^[a-z]+$/.test(key)
      const items = Object.keys(terms)
        .map((w) => {
          const [desc, , refs, alias] = terms[w]
          if (latin && !sounds.has(w))
            sounds.set(w, pinyinPro.pinyin(w, { toneType: 'none', type: 'array' }).join(''))
          return [
            w,
            key
              ? w === key
                ? 9
                : alias.includes(key)
                  ? 7
                  : w.startsWith(key)
                    ? 6
                    : w.includes(key) || (latin && sounds.get(w).includes(key))
                      ? 4
                      : compact(desc).includes(key)
                        ? 1
                        : 0
              : refs.length,
          ]
        })
        .filter((x) => x[1])
        .sort((a, b) => b[1] - a[1])
      section(
        'terms',
        '概念',
        items.map(
          ([w]) =>
            '<p>' +
            badge(w) +
            ' ' +
            esc(terms[w][0] ? clip(terms[w][0], 42) : '原文术语 · 出现于 ' + terms[w][2].length + ' 篇') +
            (terms[w][0] ? sourceBadge(w) : '') +
            '</p>',
        ),
      )
    }
    if ((tab === 'all' && key) || tab === 'cards') {
      const items = Object.keys(cards).filter((k) => {
        const hit = compact(cards[k].join(' ')).includes(key)
        return book.some(
          (r) => (r.progress === k || r.cards.includes(k)) && (hit || compact(r.title).includes(key)),
        )
      })
      section(
        'cards',
        '现代资料',
        items.map(
          (k) =>
            '<details><summary>' +
            esc(cards[k][0]) +
            ' · ' +
            esc(clip(cards[k][1], 33)) +
            '</summary>' +
            card(k) +
            book
              .filter((r) => r.progress === k || r.cards.includes(k))
              .map((r) => link(r))
              .join('') +
            '</details>',
        ),
      )
    }
    if ((tab === 'all' && key) || tab === 'memos') {
      const matches = ([k, x]) => {
        const owner = byId.get(k.split('/')[0])
        return compact(x.text + x.quote + (owner ? owner.title : '')).includes(key)
      }
      section('memos', '笔记与勘误', [
        ...Object.entries(state.memos).filter(matches).map(memoRow),
        ...Object.entries(state.errata)
          .filter(matches)
          .map((x) => savedRow(x, false)),
      ])
    }
    output.innerHTML = html.join('')
    if (!articles || (!key && scope < 0 && level < 0 && narrow === 'all')) {
      $('popup').scrollTop = scroll
      return
    }
    $('nfound').textContent = '正在查找…'
    const records = key
      ? retrieve(text, semantic, scope, level)
      : Promise.resolve(
          book
            .filter((r) => (scope < 0 || r.v === scope) && (level < 0 || r.level === level))
            .map((r) => ({ r, pos: '', why: '目录' })),
        )
    records.then((rows) => {
      if (token !== searchToken || list !== $('hits')) return
      found = rows.filter(
        ({ r }) =>
          narrow === 'all' ||
          { refs: r.cards.length, lab: r.labs.length, fav: state.favs[r.id], unread: !state.history[r.id] }[
            narrow
          ],
      )
      searchQuery = text
      showN = 0
      $('nfound').textContent =
        '找到 ' + found.length + ' 篇，其中 ' + found.filter((x) => x.cnt).length + ' 篇命中正文'
      do {
        resultsPage()
      } while (showN < Math.min(limit, found.length))
      $('popup').scrollTop = scroll
    })
  }
  input.oninput = () => {
    clearTimeout(timer)
    ++searchToken
    timer = setTimeout(() => {
      if (form.isConnected) run()
    }, 240)
  }
  form.onsubmit = (ev) => {
    ev.preventDefault()
    run()
  }
  $('filters').onchange = () => run()
  function switchTab(ev) {
    if (ev.target.dataset.more) {
      query.limit += 70
      query.scroll = $('popup').scrollTop
      run(true)
      return
    }
    if (ev.target.dataset.tab) {
      query.tab = ev.target.dataset.tab
      run()
    }
  }
  $('tabs').onclick = switchTab
  $('otherHits').onclick = switchTab
  run(true)
  if (!query.text) input.focus()
}
const dialogues = {}
const prohibited =
  /枪|炮弹|枪管|导弹|炸药|火药|核武|氢弹|子弹|毒气|武器|自杀|自残|恐怖|病毒培养|培养.*菌|培养病毒|细菌实验|配方|炸弹|爆炸|麻醉|用药|催吐|剂量|怎么治|如何治|毒药|杀人|血型配对|避开检测|性行为|毒品/
function historyReset() {
  dialogues[cur.id].length = 0
  $('chat').replaceChildren()
  $('question').reset()
}
let checksPromise
async function modelSpec() {
  checksPromise ??= get('checks.json')
  const checks = await checksPromise
  const entry = checks && checks['ai/reader.gguf']
  if (!Array.isArray(entry) || !Number.isSafeInteger(entry[0]) || typeof entry[1] !== 'string' || !/^[0-9a-f]{64}$/.test(entry[1]))
    throw Error('校验清单缺少 ai/reader.gguf 的可信 SHA-256 摘要，无法确认模型完整性。请重新运行 python src/assets.py --edition ai 刷新清单。')
  return { size: entry[0], sha256: entry[1] }
}
function ask(focus = null, selected = '') {
  const history = (dialogues[cur.id] ??= [])
  modal(
    '问问这本书',
    '<p class="hint">从书中检索原文和资料卡，按相关性摘录。追问会结合当前篇目和上一问，仅在本机处理。</p>' +
      (focus !== null
        ? '<div class="panel">' + esc(clip(selected || corpus(entry)[focus], 180)) + '</div>'
        : '') +
      '<div id="chat">' +
      history.map((x) => x.html).join('') +
      '</div>' +
      flex(
        [title(cur), ...cur.tags.slice(0, 2).map((t) => t + '是什么？')]
          .filter(Boolean)
          .map((q) => btn('follow', q, q, 'tag'))
          .join(''),
      ) +
      '<form id="question"><input type="search" aria-label="问题" required maxlength="120" placeholder="接着问，或换个问题"><button class="main">提问</button></form><label><input type="checkbox" id="deep">开启语义检索（首次约 48 MB）</label>' +
      (aiReady
        ? '<div class="warm"><label><input id="generate" type="checkbox"> 本机 AI 讲解（实验功能）</label><p class="hint">首次约 1.1 GB，建议电脑接通 Wi-Fi 后开启。生成较慢，可能出错，请对照下方原文。问题不离开设备。</p><button id="cancelAI" type="button" hidden>停止生成</button></div>'
        : '') +
      '<button data-act="clearChat">清空本篇对话</button>',
  )
  const fragment = focus === null ? '' : selected || corpus(entry)[focus]
  if (focus !== null) $('question').elements[0].value = '请解释这段话'
  $('question').onsubmit = async (ev) => {
    ev.preventDefault()
    const form = ev.currentTarget,
      q = form.elements[0].value.trim()
    if (!q) return
    const r = cur,
      last = history.at(-1)?.subject || cur.title
    const related = /^(那|它|这样|这|为什么呢|还有|然后|他|也|再|所以|为什么[？?]?$)/.test(q)
    let termsQ = matchTerms(q)
    const exact = termsQ.find((w) => [w + '是什么', '什么是' + w].includes(compact(q)))
    let ans = ''
    const generate = aiReady && $('generate')?.checked
    form.elements[1].disabled = true
    form.elements[1].textContent = '查找中'
    try {
      if (prohibited.test(q + fragment) || r.limited)
        ans = '<p>这个问题不提供操作指导。可以换一个有关自然现象的问题。</p>'
      else if (/医疗|生病|受伤|身体不舒服|疼痛|咬伤|烫伤|吃什么药/.test(q))
        ans = '<p>这本历史读物不能用于诊断和治疗。请向家人和专业医务人员求助。</p>'
      else if (fragment && /这段|这句|这句话|这段话/.test(q)) {
        const words = [
          ...new Set([
            ...cur.tags.filter((t) => fragment.includes(t)),
            ...matchTerms(fragment).filter((t) => t.length >= 3 && !['为什么', '各种各样'].includes(t)),
          ]),
        ].slice(0, 3)
        ans =
          '<h3>段落中的概念</h3>' +
          words
            .map((t) => badge(t) + '<p>' + esc(terms[t][0] || '原文术语，见正文。') + (terms[t][0] ? sourceBadge(t) : '') + '</p>')
            .join('') +
          link(r, '回到选中段落', focus)
        const comparisons = entry.compare.filter(([n]) => n === focus)
        ans += comparisons.map(parallelNote).join('') + r.cards.slice(0, 1).map(card).join('')
        if (!words.length && !comparisons.length)
          ans += hint('没有匹配到本段词条，可选取其中一个词继续搜索。')
      } else if (exact)
        ans =
          '<p>' +
          esc(terms[exact][0] || '这是原文中的术语，出现于 ' + terms[exact][2].length + ' 篇。') +
          (terms[exact][0] ? sourceBadge(exact) : '') +
          '</p>' +
          badge(exact)
      else {
        const context = related ? last + ' ' + q : q
        const words = [
          ...new Set([
            ...termsQ,
            ...Object.keys(aliasWords)
              .filter((w) => q.includes(w))
              .map((w) => aliasWords[w]),
            ...matchTerms(context),
          ]),
        ].slice(0, 5)
        const askGrams = grams(
          compact(context.replace(/为什么|怎么|可以|什么|怎样|还是|是不是|如何|哪里|有没有/g, '')),
        )
        const subject = compact(context)
          .replace(/^(为什么|请问|怎么|什么是|怎样|如何)/, '')
          .split(/为什么|怎么|怎样|如何|什么|会|的|能|是|要|不|有|在/)[0]
        const goalId = intent(context)
        const goal = goalId && byId.has(goalId) ? goalId : null
        const important = [...askGrams].filter(
          (w) =>
            !/(不会|可以|为啥|怎么|为什|什么|在水|水里|上面|我们|为什|为的|下来|地上|很多|能不|不能|有的|掉下|不了|进去|天会|哪里|一样|这个|那么)/.test(
              w,
            ),
        )
        const anchor = subject.length === 1 && /[盐水船鸟鱼狗猫花树冰云风雨雪光电虫]/.test(subject)
        const rank = book
          .filter((x) => !x.limited)
          .map((item) => {
            const matched = important.filter((w) => item.title.includes(w))
            return {
              item,
              weight:
                Number(item.id === goal) * 28 +
                Number(anchor && item.title.includes(subject)) * 4 +
                Number(subject.length >= 2 && item.title.includes(subject)) * 8 +
                matched.length * 3 +
                words.filter((w) => item.title.includes(w)).length * 2 +
                Number(related && item === r),
            }
          })
          .filter((x) => x.weight >= 2)
          .sort((a, b) => b.weight - a.weight)
          .slice(0, 10)
        const primary = anchor
          ? subject
          : words[0] || (rank[0] && [...askGrams].find((w) => rank[0].item.title.includes(w))) || compact(q)
        const hits = await retrieve($('deep').checked ? context : primary, $('deep').checked)
        const pool = [
          ...new Set([
            ...rank.map((x) => x.item),
            ...hits.slice(0, 9).map((h) => h.r),
            r,
            ...r.related.map((x) => book[x[0]]),
          ]),
        ]
        const candidates = []
        for (const item of pool) {
          if (item.risk || item.limited) continue
          const doc = (await loadOnce(item.v))[item.k]
          for (const [pos, p] of corpus(doc).entries()) {
            for (const sentence of p.split(/(?<=[。！])/)) {
              if (
                /^(有人说|据说|传说|有人以为|有的说|有人认为|从前|过去有人|古时候)/.test(sentence) ||
                sentence.length < 13 ||
                sentence.length > 175 ||
                prohibited.test(sentence) ||
                /[？]|剂量|治疗|注射|日食|可用药|服用/.test(sentence)
              )
                continue
              const m = important.filter((w) => sentence.includes(w)).length,
                t = words.filter((w) => sentence.includes(w)).length
              const importance = rank.find((x) => x.item === item)?.weight || 0
              if (!goal && anchor && !sentence.includes(subject) && !item.title.includes(subject)) continue
              if (
                !goal &&
                anchor &&
                !important.some((w) => w.includes(subject)) &&
                important.length &&
                !important.some((w) => !w.includes(subject) && sentence.includes(w)) &&
                !words.some((w) => w !== subject && sentence.includes(w))
              )
                continue
              if (
                !hits.some((h) => h.r === item && h.pos === pos && h.why === '语义相关') &&
                ((!m && !t && item.id !== goal) ||
                  (!importance && !t && m < 2 && !related && askGrams.size > 1))
              )
                continue
              candidates.push({
                item,
                pos,
                sentence,
                score:
                  importance * 2 +
                  Number(doc.evidence.includes(sentence)) * 2 +
                  Number(subject.length >= 2 && sentence.includes(subject)) * 7 +
                  Number(/压[力强]|溶解|溶在|开塞/.test(sentence) && goal === '6-25') * 6 +
                  2 * m +
                  t * 3 +
                  (item === r && related ? 4 : 0) +
                  Number(/所以|因为|由于|能够|原因|因此/.test(sentence)),
              })
            }
          }
        }
        const seen = new Set()
        const best = Math.max(...candidates.map((c) => c.score))
        for (const c of candidates.sort((a, b) => b.score - a.score)) {
          if (seen.has(c.item.idx) || c.score < best * 0.68) continue

          if (!seen.size && goal === '6-38') ans += card('89')

          seen.add(c.item.idx)
          ans +=
            '<h3>' +
            (seen.size === 1 ? '原书线索' : '换一篇看') +
            '</h3><p>' +
            esc(c.sentence) +
            '</p>' +
            link(c.item, '定位到原文', c.pos)
          if (seen.size === 2) break
        }
        const direct =
          pool.find((it) => it.id === goal || compact(it.title) === compact(q)) ||
          pool.find((it) => seen.has(it.idx))
        if (direct && direct.cards.some((id) => id.startsWith('u')))
          ans =
            direct.cards
              .filter((id) => id.startsWith('u'))
              .map(card)
              .join('') + ans
        if (goal === '12-3') ans = card('61') + ans
        const ref = [...new Set(pool.slice(0, 3).flatMap((x) => x.cards))].find(
          (id) =>
            (seen.size || goal || termsQ.some((w) => w.length >= 3)) &&
            cards[id] && words.some((w) => cards[id][1].includes(w)),
        )
        if (ref && !ref.startsWith('u') && goal !== '6-38' && goal !== '12-3') ans = card(ref) + ans
        if (!ans) ans = '<p>没有找到足够贴近的原文。可以试试换个关键词，或开启语义检索。</p>'
      }
      const html = '<div class="chat"><strong>' + esc(q) + '</strong>' + ans + '</div>'
      history.push({ subject: related ? last : q, html })
      if (form.isConnected) {
        $('chat').insertAdjacentHTML('beforeend', html)
        form.elements[0].value = ''
        form.scrollIntoView({ block: 'end' })
      }
      if (
        generate &&
        form.isConnected &&
        !r.risk &&
        !r.limited &&
        !prohibited.test(q + fragment) &&
        !/[<>]|医嘱|诊断|药方|救治|急救|中毒|诊疗|配制|培养|致病/.test(q + fragment) &&
        !ans.includes('不提供操作') &&
        !ans.includes('没有找到足够') &&
        !ans.includes('诊断和治疗')
      ) {
        const area = $('chat').lastElementChild,
          src = [...area.querySelectorAll('p')].map((el) => el.textContent).join('。')
        const tip = node('div', '本机 AI · 正在加载模型，首次使用需下载约 1.1 GB')
        tip.className = 'warm'
        area.insertBefore(tip, area.children[1])
        const abort = new AbortController(),
          stop = $('cancelAI')
        stop.hidden = false
        stop.onclick = () => {
          abort.abort()
          tip.textContent = '已停止生成'
        }
        $('popup').addEventListener('close', () => abort.abort(), { once: true })
        try {
          const ai = await import('./ai/answer.js')
          await ai.openModel(await modelSpec(), {
            signal: abort.signal,
            onProgress: (n, total) => {
              if (!abort.signal.aborted) tip.textContent = '正在校验模型完整性… ' + Math.floor((n * 100) / total) + '%'
            },
          })
          if (abort.signal.aborted) return
          tip.textContent = '正在本机推理，可能需要几分钟…'
          const show = (s) => {
            if (!abort.signal.aborted) tip.textContent = '本机 AI 试解 · 请核对原文\n' + s
          }
          const answer = await ai.explain(
            (related ? last + ' ' : '') + q,
            fragment.slice(0, 290) + ' ' + src,
            abort.signal,
            show,
          )
          if (!abort.signal.aborted) {
            show(answer)
            history[history.length - 1].html = area.outerHTML
          }
        } catch (e) {
          if (!abort.signal.aborted) {
            tip.textContent = '本机 AI 不可用：' + (e && e.message ? e.message : e)
            console.error(e)
          }
        } finally {
          stop.hidden = true
        }
      }
    } finally {
      form.elements[1].disabled = false
      form.elements[1].textContent = '提问'
    }
  }
}
function mapView(w = '') {
  const cat = w.startsWith('cat-') ? w.slice(4) : null,
    term = terms[w]
  const selected = cat ? book.filter((x) => x.volume === cat) : term ? term[2].map((i) => book[i]) : []
  modal(
    '知识地图',
    flex(
      btn('dictionary', '搜索概念') +
        btn('graph', '本篇') +
        btn('graph', '全书', 'all') +
        btn('bridge', '路径') +
        '<button id="zin">＋</button><button id="zout">－</button>',
    ) +
      graph(w, book, terms, cur) +
      hint('拖动空白处平移。绿色中心是当前主题，浅色节点可继续探索，米黄色节点直达文章。') +
      (term
        ? '<h3>' +
          esc(w) +
          '</h3><p>' +
          esc(term[0] || '原文术语 · 出现于 ' + term[2].length + ' 篇') +
          (term[0] ? sourceBadge(w) : '') +
          '</p>' +
          btn('term', '概念详情', w)
        : '') +
      (selected.length
        ? '<h3>关联篇目 · ' + selected.length + '</h3>' + selected.map((r) => link(r)).join('')
        : chips(cur.tags)),
  )
  pan($('map'))
}
function termView(w) {
  const [def, id, refs, syn] = terms[w]
  const type = termSourceType(w)
  const info =
    type === 'wikipedia' && id
      ? external(wikiEntryUrl(id), '中文维基百科 · 源条目') +
        ' · ' +
        external(wikiHistoryUrl(id), '贡献历史') +
        '<small>　2023-11 快照，节选、简化与繁体转简体　' +
        external(wikiLicenseUrl(), 'CC BY-SA 4.0') +
        '</small>'
      : type === 'editorial'
        ? '本书编辑释义（项目整理）　按 ' +
          external(editorialLicenseUrl(), 'MIT') +
          ' 提供，不适用 CC BY-SA 4.0'
        : '原文术语：仅标注它在正文中出现的位置，不另写释义。'
  modal(
    '科学词典',
    '<div class="hero"><h1>' +
      esc(w) +
      '</h1><p>' +
      esc(pinyin(w).join(' ')) +
      '</p><p>' +
      esc(def ? def.replace(/。?$/, '。') : '出现于 ' + refs.length + ' 篇正文') +
      '</p></div>' +
      hint(syn.length ? '相关表述：' + syn.join(' · ') : '') +
      '<div class="hint">' +
      info +
      '</div>' +
      flex(
        btn('concept', state.concepts[w] ? '取消收藏概念' : '收藏概念', w) +
          btn('graph', '查看概念地图', w) +
          btn('dictionary', '查别的词') +
          btn('findword', '搜全文', w),
      ) +
      '<h3>出现于 ' +
      refs.length +
      ' 篇</h3>' +
      refs.map((i) => link(book[i])).join(''),
  )
}
function wordView(val) {
  const [w, s] = val.split('|')
  const rel = Object.keys(terms)
    .filter((t) => t.includes(w) && t.length > 1)
    .sort((a, b) => terms[b][2].length - terms[a][2].length)
    .slice(0, 7)
  modal(
    '识字卡',
    '<div class="bigword">' +
      esc(w) +
      '</div><p style="text-align:center;font-size:23px">' +
      esc(s) +
      '</p><div class="flex" style="justify-content:center">' +
      btn('newword', state.words[w] ? '移出生字本' : '加入生字本', val, 'main') +
      btn('learn', state.learned[w] ? '需要复习' : '我认识了', val) +
      '</div><h3>组词与概念</h3>' +
      chips(rel) +
      (rel.length ? '<div class="panel">' + esc(terms[rel[0]][0]) + '。' + sourceNote(rel[0]) + '</div>' : '') +
      btn('findword', '查找这个字', w),
  )
}

function labView(n) {
  if (n === '') {
    modal(
      '实验室',
      '<div class="hero"><h1>先猜一猜，再动手验证</h1><p>移动滑块，观察一个条件改变会带来什么结果。</p></div><div class="tiles">' +
        labs
          .map(
            (name, i) =>
              '<button class="tile" data-act="lab" data-val="' +
              i +
              '"><em>' +
              String(i + 1).padStart(2, '0') +
              '</em><b>' +
              esc(name) +
              '</b><small>' +
              book.filter((r) => r.labs.includes(i)).length +
              ' 篇关联阅读　→</small></button>',
          )
          .join('') +
        '</div>',
    )
    return
  }
  modal(
    '实验室 · ' + labs[+n],
    '<div id="experiment"></div><h3>回到书里</h3>' +
      book
        .filter((x) => x.labs.includes(+n))
        .map((x) => link(x))
        .join(''),
  )
  experiment($('experiment'), +n)
}
function home() {
  document.title = '首页 · 十万个为什么'
  const recent = Object.keys(state.history)
    .filter((id) => byId.has(id))
    .sort((a, b) => state.history[b] - state.history[a])
    .slice(0, 4)
  $('page').innerHTML =
    '<div class="hero"><small>一九八〇　／　' + (books.length === 24 ? '正编十四册 · 续编十册' : '共 ' + books.length + ' 册') + '</small><h1>十万个为什么</h1><p>' +
    book.length.toLocaleString() +
    ' 篇　·　' +
    coverage.terms.toLocaleString() +
    ' 个概念　·　' +
    labs.length +
    ' 个实验</p>' +
    btn('go', recent.length ? '继续阅读 · ' + esc(title(cur)) : '开始阅读', cur.id, 'main') +
    '</div>' +
    (recent.length > 1
      ? '<h3>最近读过</h3>' +
        recent
          .filter((id) => id !== cur.id)
          .map((id) => link(byId.get(id)))
          .join('')
      : '') +
    '<h2>分册目录</h2><div class="tiles volumes">' +
    books
      .map(
        ([name, n, off, l], i) =>
          '<button class="tile" data-act="volume" data-val="' +
          i +
          '"><img loading="lazy" width="45" height="64" src="' +
          i +
          '/-1-1.jpg" alt=""><b>' +
          fmt(i) +
          '</b><small>' +
          l +
          ' 篇</small></button>',
      )
      .join('') +
    '</div>'
}
// Keep original quotations even when a transcription correction moves the highlight.
function alignedRange(text, note) {
  if (!note.range) return null
  const { start, end } = note.range
  if (text.slice(start, end) === note.quote) return note.range
  const at = text.indexOf(note.quote)
  return at >= 0 && at === text.lastIndexOf(note.quote) ? { start: at, end: at + note.quote.length } : null
}
function notesAt(i) {
  const base = noteId(i)
  return Object.entries(state.memos).filter(([key]) => key === base || key.startsWith(base + '/'))
}
function memoRow([key, m]) {
  const [id, ed, n] = key.split('/'),
    r = byId.get(id)
  return (
    '<a class="link" data-act="memoGoto" data-val="' +
    esc(key) +
    '"><span><b>' +
    esc(r ? title(r) : '已移除的篇目') +
    '</b><small>' +
    (ed === '2' ? '第 ' + (memoParagraph(id, n) + 1) + ' 段 · ' : '') +
    esc(clip(m.quote)) +
    '</small>' +
    esc(m.text) +
    '</span></a>'
  )
}
function operations(i, range = null, key = '') {
  i = +i
  const draftKey = key || noteId(i) + (range ? '/range-' + range.start + '-' + range.end : '/new')
  const draft = state.drafts[draftKey],
    existing = state.memos[key]
  const selected = range || existing?.range || draft?.range || null
  const quote =
    existing?.quote ??
    draft?.quote ??
    (selected ? paraTexts[i].slice(selected.start, selected.end) : paraTexts[i])
  const notes = notesAt(i)
  const others =
    !key && notes.length
      ? '<h3>本段已有记录</h3>' +
        notes.map(([k, m]) => btn('editNote', clip(m.text || m.quote, 48), k, 'tile')).join('')
      : ''
  modal(
    '第 ' + (i + 1) + ' 段',
    (selected && !alignedRange(paraTexts[i], { range: selected, quote })
      ? hint('此段已有校订，原划线不能唯一定位。以下保留原摘录。')
      : '') +
      '<div class="panel">' +
      esc(quote) +
      '</div><textarea id="memo" placeholder="记下你的想法，草稿自动保存在本机">' +
      esc(draft?.text ?? existing?.text ?? '') +
      '</textarea>' +
      flex(
        btn('note', key ? '保存修改' : selected ? '划线并保存' : '保存段落笔记', i, 'main') +
          (key ? btn('forget', '删除这条记录', i) : '') +
          btn('discard', '放弃草稿'),
      ) +
      flex(
        btn('explain', '追问', i) +
          btn('sourcePage', cur.excerpt ? '看原页局部' : '看原书页', i) +
          btn('dictionary', '查概念') +
          btn('feedback', '记录勘误', i),
      ) +
      others,
  )
  editing = { i, key, draftKey, range: selected, quote }
  $('memo').oninput = () => {
    state.drafts[draftKey] = { text: $('memo').value, range: selected, quote }
    save()
  }
}
function saveNote(action) {
  const { i, key, draftKey, range, quote } = editing
  if (action === 'forget') {
    if (!confirm('删除这条记录？本段的其他笔记会保留。')) return
    delete state.memos[key]
  } else if (action === 'note') {
    const text = $('memo').value.trim()
    if (!text && !range) {
      toast('请填写笔记内容')
      return
    }
    state.memos[key || (i === undefined ? cur.id + '/article' : noteId(i)) + '/' + uid()] = {
      text,
      range,
      quote,
    }
  }
  delete state.drafts[draftKey]
  save()
  close()
  modeChanged()
}
function correction(i) {
  const paragraph = i !== '' ? +i : null
  const key = cur.id + '/errata/' + (paragraph ?? 'article')
  const quote = paragraph === null ? cur.title : corpus(entry)[paragraph]
  modal(
    '记录勘误',
    hint(quote) +
      '<textarea id="correction" placeholder="记录疑问或建议，草稿自动保存">' +
      esc(state.drafts[key]?.text ?? '') +
      '</textarea>' +
      flex(btn('saveCorrection', '保存勘误', '', 'main') + btn('discardCorrection', '放弃草稿')),
  )
  editing = { key, paragraph, quote }
  $('correction').oninput = () => {
    state.drafts[key] = { text: $('correction').value, quote }
    save()
  }
}
function settings() {
  const check = (k, s) =>
    '<label><input type="checkbox" data-setting="' +
    k +
    '" ' +
    (pref[k] ? 'checked' : '') +
    '>' +
    s +
    '</label>'
  const sel = (id, title, items, value) =>
    '<label>' +
    title +
    ' <select id="' +
    id +
    '">' +
    items.map((s, i) => option(s, i, i === value)).join('') +
    '</select></label>'
  const page = view === 'front' || (pref.layout === 'page' && isArticle())
  modal(
    '阅读设置',
    '<div class="row"><b id="sizeLabel">' +
      (page ? '原页缩放 ' + zoom + '%' : '字号 ' + pref.size) +
      '</b>' +
      flex(btn('font', '减小', '-1') + btn('font', '增大', '1')) +
      '</div>' +
      '<div class="sliders"><label>行距<input id="space" type="range" min="1.45" max="2.6" step=".05" value="' +
      pref.line +
      '"></label></div>' +
      flex(check('night', '夜读配色') + check('classic', '楷体正文')) +
      '<h3>文字与注记</h3>' +
      flex(
        sel('rubyMode', '拼音', ['关闭', '全注音', '生字注音', '点字查音'], pref.pinyin) +
          sel('layer', '注记', ['隐藏注记', '按需展开', '全部展开'], pref.notes),
      ) +
      hint(page ? '拼音、行距和字体在文字或对照模式中生效。' : '隐藏注记不会关闭拼音。') +
      '<div class="checks">' +
      [
        ['guide', '篇首概念'],
        ['terms', '正文概念释义'],
        ['science', '现代补充'],
        ['correction', '观点修正'],
        ['history', '年代提示'],
        ['related', '相关问题'],
        ['printNotes', '打印包含注记'],
      ]
        .map((v) => check(...v))
        .join('') +
      '</div>' +
      hint('安全提示始终显示。') +
      btn('print', '打印当前页'),
  )
  $('content').onchange = (ev) => {
    const el = ev.target
    if (el.dataset.setting) pref[el.dataset.setting] = el.checked
    if (el.id === 'rubyMode') pref.pinyin = +el.value
    if (el.id === 'layer') pref.notes = +el.value
    if (el.id === 'space') pref.line = +el.value
    modeChanged()
  }
}
function savedRow([key, m], draft) {
  const id = key.split('/')[0]
  return (
    '<div class="row">' +
    btn(
      draft ? 'restoreDraft' : 'errataGoto',
      esc(byId.get(id) ? title(byId.get(id)) : '已移除的篇目') + ' · ' + esc(clip(m.text || m.quote)),
      key,
      'tile',
    ) +
    (draft ? '' : btn('removeCorrection', '删除', key)) +
    '</div>'
  )
}
function shelf() {
  const ids = (s) =>
    Object.keys(s)
      .filter((k) => byId.has(k))
      .sort((a, b) => s[b] - s[a])
  const collection = (title, items) =>
    '<details><summary>' +
    title +
    ' · ' +
    items.length +
    '</summary>' +
    (items.join('') || hint('还没有记录')) +
    '</details>'
  modal(
    '我的书房',
    '<h3>继续阅读</h3>' +
      (lastValid() ? link(lastValid(), '回到上次阅读位置') : hint('当前内容包为空')) +
      (state.last && !byId.has(state.last) && lastValid() ? hint('上次阅读的篇目已不在当前内容包，旧笔记与记录仍保留在本机。') : '') +
      '<input class="grow" id="filterMemo" placeholder="筛选笔记、收藏和阅读记录" type="search">' +
      collection(
        '收藏夹',
        ids(state.favs).map((id) => link(byId.get(id))),
      ) +
      collection('划线与笔记', Object.entries(state.memos).map(memoRow)) +
      collection(
        '勘误记录',
        Object.entries(state.errata).map((x) => savedRow(x, false)),
      ) +
      collection(
        '未提交草稿',
        Object.entries(state.drafts).map((x) => savedRow(x, true)),
      ) +
      collection('生字与概念', [
        ...Object.entries(state.words).map(([w, s]) => btn('word', esc(w + ' ' + s), w + '|' + s)),
        ...Object.keys(state.concepts).map(badge),
      ]) +
      collection(
        '阅读足迹',
        ids(state.history).map((id) => link(byId.get(id), new Date(state.history[id]).toLocaleDateString())),
      ) +
      '<h3>文件与备份</h3>' +
      flex(
        btn('offline', '离线管理') +
          btn('ebooks', '电子书下载') +
          btn('sync', '数据备份') +
          btn('exportNotes', '导出笔记') +
          btn('privacy', '数据与隐私'),
      ),
  )
  $('filterMemo').oninput = (ev) => {
    const q = compact(ev.target.value)
    for (const section of $('content').querySelectorAll('details')) {
      section.open = !!q
      for (const item of section.querySelectorAll('.link,.row,details > button'))
        item.hidden = !compact(item.textContent).includes(q)
    }
  }
}
function ebooks() {
  modal(
    '电子书下载',
    hint('PDF 保留底本页序，EPUB 可调整字号。物理和化学四册含节选。') +
      books
        .map(
          ([s], i) =>
            '<div class="row"><b>' +
            fmt(i) +
            '</b>' +
            flex(
              '<a download href="books/' +
                s +
                '.pdf" class="btn">PDF</a><a download href="books/' +
                i +
                '.epub" class="btn">EPUB</a>',
            ) +
            '</div>',
        )
        .join(''),
  )
}
function uid() {
  return Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-')
}
function articleNote(key = '') {
  const draftKey = key || cur.id + '/article/new'
  modal(
    '整篇笔记',
    hint(cur.title) +
      '<textarea id="memo" placeholder="记下这篇文章的想法">' +
      esc(state.drafts[draftKey]?.text ?? state.memos[key]?.text ?? '') +
      '</textarea>' +
      flex(
        btn('note', '保存笔记', '', 'main') +
          (key ? btn('forget', '删除笔记') : '') +
          btn('discard', '放弃草稿'),
      ),
  )
  editing = { key, draftKey, range: null, quote: cur.title }
  $('memo').oninput = () => {
    state.drafts[draftKey] = { text: $('memo').value, quote: cur.title }
    save()
  }
}
function about() {
  const srcCounts = { wikipedia: 0, editorial: 0, occurrence: 0 }
  for (const w of Object.keys(terms)) {
    const type = termSourceType(w)
    srcCounts[type] = (srcCounts[type] || 0) + 1
  }
  const wikiDataset = termSnapshot.dataset || '中文维基百科 2023-11 快照'
  const wikiDatasetUrl = termSnapshot.dataset_url || 'https://huggingface.co/datasets/wikimedia/wikipedia'
  modal(
    '版本与核查说明 · V9',
    '<div class="hero"><h1>一九八〇 · 阅读室</h1><p>少年儿童出版社《十万个为什么》正编十四册 · 1992 年续编十册</p></div><p>底本为 ' +
      external('https://github.com/woodywang/whybook-pdf', 'woodywang/whybook-pdf 扫描重排本') +
      '（本仓库 PDF 实际取自其分支 ' +
      external('https://github.com/BokiYBB/whybook-pdf', 'BokiYBB/whybook-pdf') +
      ' 提交 b3f1389，与上游一致）全套 ' +
      books.length +
      ' 册 PDF，共 ' +
      books.length +
      ' 册、' +
      book.length +
      ' 篇全文；本地 PDF 与上述提交逐字节校验一致。重排本经重新排版和插图重绘，部分缺少版权页，无法逐册确定印次。书页指重排后的 PDF 页码；正文、插图与书页均直接取自 PDF，历史表述保留原貌。原书文字与插图版权归原权利人；本项目未见公开再分发授权文件，公开由发布者决定并自担风险。</p>' +
      '<h3>本次构建</h3><p>' +
      book.length +
      ' 篇全文，' +
      coverage.authors +
      ' 篇识别到署名，' +
      coverage.plates +
      ' 幅原文插图，' +
      coverage.links +
      ' 条推荐，' +
      coverage.terms.toLocaleString() +
      ' 个概念。' +
      coverage.compare +
      ' 篇带来源主题对照，另有 ' +
      coverage.progress +
      ' 篇按关键词匹配研究进展。公式、表格、生僻符号请核对书页。</p>' +
      '<p>「现代解读」「现代资料」「概念释义」「对读原句」等为原有附加资料：研究进展与资料卡链接到相应机构。概念释义中 ' +
      srcCounts.wikipedia.toLocaleString() +
      ' 条节选自' +
      external(wikiDatasetUrl, wikiDataset) +
      '，经节选、简化与繁体转简体，按 ' +
      external(wikiLicenseUrl(), 'CC BY-SA 4.0') +
      ' 提供，可查看源条目与贡献历史；另有 ' +
      srcCounts.editorial +
      ' 条为本书编辑释义（项目整理），按 ' +
      external(editorialLicenseUrl(), 'MIT') +
      ' 提供，不适用 CC BY-SA 4.0；其余 ' +
      srcCounts.occurrence.toLocaleString() +
      ' 个术语只标注出现位置，不另写释义。对读资料同样节选自维基快照，经节选与繁简转换，按 CC BY-SA 4.0 提供。补充资料只解释相应主题，未逐篇专业审校，不能替代现行专业指引。</p>' +
      '<h3>资料来源</h3><p>正文与图像来自随项目保存的 24 册底本 PDF。字体 ' +
      external('OFL.txt', '霞鹜文楷') +
      '，拼音 ' +
      external('pinyin-license.txt', 'pinyin-pro') +
      '。语义检索采用 BGE-small-zh-v1.5。' +
      external('credits.txt', '软件、模型与资料来源') +
      '</p>' +
      '<h3>数据与隐私</h3><p>书房记录（笔记、草稿、勘误、冲突副本、设置和阅读记录）与恢复前快照以<b>明文</b>保存在本浏览器本机，不会自动上传；共享设备或同一网站源下的其他页面可以读取，退出登录不会清除。可在「我的书房 → 数据与隐私」查看、导出或单独清除。</p>',
  )
}

async function act(name, val = '', el = null) {
  if (!book.length && !['about', 'settings', 'font', 'home', 'toc', 'close', 'dialogback'].includes(name)) {
    toast('当前内容包为空，请先导入内容包。')
    return
  }
  switch (name) {
    case 'toc':
      toggleMenu()
      break
    case 'close':
      close()
      break
    case 'dialogback':
      panelBack()
      break
    case 'home':
      move(location.pathname + '#home')
      break
    case 'volume':
      chooseVolume(+val)
      break
    case 'next': {
      const r = book[cur.idx + Number(val)]
      if (r) jump(r.id)
      else toast(+val < 0 ? '已到全书第一篇' : '已到全书最后一篇')
      break
    }
    case 'go':
      jump(val)
      break
    case 'random': {
      const choices = book.filter((x) => x !== cur && !x.limited && !x.risk)
      if (!choices.length) {
        toast('当前内容包没有更多可读篇目')
        break
      }
      jump(choices[Math.floor(Math.random() * choices.length)].id)
      break
    }
    case 'font': {
      const page = view === 'front' || (pref.layout === 'page' && isArticle())
      if (page) {
        zoom = Math.max(60, Math.min(215, zoom + 15 * Number(val)))
        pref.zoom = zoom
      } else pref.size = Math.max(16, Math.min(38, pref.size + 2 * Number(val)))
      $('sizeLabel').textContent = page ? '原页缩放 ' + zoom + '%' : '字号 ' + pref.size
      save()
      apply()
      break
    }
    case 'search':
      document.body.classList.remove('opened')
      search(el.closest('aside') ? $('lookup').value : undefined)
      break
    case 'findword':
      if ($('find')) {
        $('find').elements[0].value = val
        $('find').requestSubmit()
      } else search(val, undefined, 'articles')
      break
    case 'morehits':
      resultsPage()
      break
    case 'term':
      termView(val)
      break
    case 'word':
      wordView(val)
      break
    case 'learn':
    case 'newword': {
      const [w, s] = val.split('|'),
        obj = name === 'learn' ? state.learned : state.words
      if (obj[w]) delete obj[w]
      else obj[w] = s
      el.textContent =
        name === 'learn' ? (obj[w] ? '需要复习' : '我认识了') : obj[w] ? '移出生字本' : '加入生字本'
      modeChanged()
      break
    }

    case 'operations':
      operations(val)
      break
    case 'highlight':
    case 'quickNote':
    case 'quickAsk':
    case 'quickFind':
    case 'copyText': {
      const { i, start, end } = selection
      const text = paraTexts[i].slice(start, end)
      getSelection().removeAllRanges()
      $('selectionMark').hidden = true
      if (name === 'copyText') {
        await navigator.clipboard.writeText(text)
        toast('已复制')
        break
      }
      if (name === 'quickAsk') {
        ask(i, text)
        break
      }
      if (name === 'quickFind') {
        search(text, undefined, 'terms')
        break
      }
      if (name === 'quickNote') {
        operations(i, { start, end })
        $('memo').focus()
        break
      }
      if (!notesAt(i).some(([, m]) => m.range?.start === start && m.range.end === end)) {
        state.memos[noteId(i) + '/' + uid()] = { text: '', quote: text, range: { start, end } }
        modeChanged()
      }
      toast('已划线，点击段末的 ··· 管理')
      break
    }
    case 'articleNote':
      articleNote()
      break
    case 'editNote': {
      const [id, ed, n] = val.split('/')
      if (ed === 'article') articleNote(val)
      else operations(memoParagraph(id, n), null, val)
      break
    }
    case 'note':
    case 'forget':
    case 'discard':
      saveNote(name)
      break
    case 'memoGoto':
    case 'errataGoto':
    case 'restoreDraft': {
      const [id, ed, n] = val.split('/')
      const isMemo = name === 'memoGoto',
        m = isMemo ? state.memos[val] : name === 'restoreDraft' ? state.drafts[val] : state.errata[val]
      const pos = ed === '2' ? memoParagraph(id, n) : ed === 'errata' && n !== 'article' ? +n : ''
      await jump(id, pos)
      if (cur.id !== id || !isArticle()) break
      if (ed === 'errata') {
        if (name === 'restoreDraft') correction(pos)
        else
          modal(
            '勘误记录',
            hint(m.quote) + '<p>' + esc(m.text) + '</p>' + btn('removeCorrection', '删除这条勘误', val),
          )
      } else if (ed === 'article') articleNote(val.endsWith('/new') ? '' : val)
      else if (ed === '2' && name === 'restoreDraft')
        operations(pos, m.range, val.endsWith('/new') || val.includes('/range-') ? '' : val)
      else if (ed !== '2') modal('历史摘录', hint(m.quote) + '<p>' + esc(m.text) + '</p>')
      break
    }
    case 'feedback':
      correction(val)
      break
    case 'saveCorrection':
    case 'discardCorrection': {
      const text = $('correction').value.trim()
      if (name === 'saveCorrection') {
        if (!text) {
          toast('请输入勘误内容')
          break
        }
        state.errata[editing.key + '/' + uid()] = { text, quote: editing.quote }
      }
      delete state.drafts[editing.key]
      save()
      close()
      modeChanged()
      break
    }
    case 'removeCorrection':
      if (confirm('删除这条勘误？')) {
        delete state.errata[val]
        save()
        close()
        modeChanged()
      }
      break
    case 'ebooks':
      ebooks()
      break
    case 'concept':
      if (state.concepts[val]) delete state.concepts[val]
      else state.concepts[val] = Date.now()
      save()
      el.textContent = state.concepts[val] ? '取消收藏概念' : '收藏概念'
      break
    case 'settings':
      settings()
      break
    case 'exact':
      temporaryPage = false
      pref.layout = 'compare'
      modeChanged()
      break
    case 'dictionary':
      dictionary()
      break
    case 'bridge':
      bridge()
      break
    case 'inspect':
      $('modern').open = true
      $('modern').scrollIntoView({ block: 'start' })
      break
    case 'exportNotes':
      exportNotes()
      break
    case 'privacy':
      privacy()
      break
    case 'exportAll':
      exportPersonal()
      break
    case 'clearStudy':
      clearStudy()
      break
    case 'explain':
      ask(+val)
      break
    case 'sourcePage': {
      if (cur.excerpt) {
        modal('原页节选', '<div class="plate">' + clipImages(cur, +val) + '</div>')
        break
      }
      const p = entry.blocks.filter((b) => b[0] === 'p')[+val][1]
      await act(
        'image',
        cur.tail && p === cur.end ? 'plates/' + cur.id + '-tail.jpg' : cur.v + '/' + cur.k + '-' + p + '.jpg',
      )
      break
    }
    case 'graph':
      mapView(val)
      break

    case 'labs':
      labView('')
      break
    case 'lab':
      labView(val)
      break
    case 'shelf':
      shelf()
      break

    case 'source':
      jump(cur.id, val)
      break

    case 'ask':
      ask()
      break

    case 'clearChat':
      historyReset()
      break
    case 'follow':
      $('question').elements[0].value = val
      $('question').requestSubmit()
      break
    case 'fav':
      if (state.favs[cur.id]) delete state.favs[cur.id]
      else state.favs[cur.id] = Date.now()
      save()
      tools()
      toast(state.favs[cur.id] ? '已收藏到我的书房' : '已取消收藏')
      break

    case 'sync':
      save()
      settingsSync({
        modal,
        user,
        state,
        save,
        toast,
        esc,
        readSnapshot,
        ids: new Set(byId.keys()),
        restore: (obj) => {
          if (!ensureGuard()) return false
          const next = validateState(obj, { ids: new Set(byId.keys()), allowToken: true })
          const previousRaw = localStorage.getItem(storageKey)
          const snapRaw =
            previousRaw ||
            JSON.stringify(Object.assign(structuredClone(state), { [TOKEN_FIELD]: guard }))
          next[TOKEN_FIELD] = guard
          const encoded = JSON.stringify(next)
          try {
            localStorage.setItem(storageKey, encoded)
          } catch (err) {
            throw storageFailure(err)
          }
          try {
            localStorage.setItem(snapshotKey, snapRaw)
          } catch (err) {
            try {
              if (previousRaw === null) localStorage.removeItem(storageKey)
              else localStorage.setItem(storageKey, previousRaw)
            } catch {}
            throw storageFailure(err, '本机存储空间不足，未能保存恢复前快照；原书房与快照保持不变')
          }
          savedRecord = encoded
          state = next
          pref = { ...defaults, zoom: 100, ...next.settings }
          previousPref = { ...pref }
          temporaryPage = false
          zoom = pref.zoom
          ready = false
          close(false)
          if (state.last) return jump(state.last)
          location.reload()
        },
      })
      break
    case 'offline':
      offline({ modal, books, cur, fmt, toast })
      break
    case 'about':
      about()
      break
    case 'image':
      modal(
        val.startsWith('clips/') ? '原页节选放大' : '书页放大 · 点击切换原图',
        '<div class="picture"><img data-act="zoom" alt="书页细节" src="' + esc(val) + '"></div>',
      )
      break
    case 'zoom':
      el.classList.toggle('expanded')
      break

    case 'print':
      close()
      document.querySelectorAll('#page img').forEach((img) => (img.loading = 'eager'))
      await Promise.all([...document.querySelectorAll('#page img')].map((img) => img.decode()))
      await document.fonts.ready
      window.print()
      break
  }
}
async function init() {
  const loadedFiles = await Promise.all(
    ['clips', 'book', 'books', 'terms', 'cards', 'coverage', 'assets'].map((name) => get(name + '.json')),
  )
  clips = loadedFiles[0] || {}
  book = Array.isArray(loadedFiles[1]) ? loadedFiles[1] : []
  books = Array.isArray(loadedFiles[2]) ? loadedFiles[2] : []
  const termsDoc = loadedFiles[3] && typeof loadedFiles[3] === 'object' ? loadedFiles[3] : {}
  if (termsDoc.schema === 'why1980-terms-v2' && termsDoc.entries && typeof termsDoc.entries === 'object') {
    terms = termsDoc.entries
    termSources = termsDoc.source_types || {}
    termSnapshot = termsDoc.snapshot || {}
  } else {
    terms = termsDoc
    termSources = {}
    termSnapshot = {}
  }
  cards = loadedFiles[4] || {}
  coverage = Object.assign(
    { terms: Object.keys(terms).length, compare: 0, progress: 0, authors: 0, plates: 0, links: 0, reviewed: '' },
    loadedFiles[5] || {},
  )
  assets = loadedFiles[6] && typeof loadedFiles[6] === 'object' && !Array.isArray(loadedFiles[6]) ? loadedFiles[6] : {}
  aiReady = Array.isArray(assets.ai) && assets.ai.includes('ai/reader.gguf')
  book = book.filter((r) => r && r.id !== undefined)
  book.forEach((r, i) => {
    for (const key of ['tags', 'cards', 'related', 'labs'])
      if (!Array.isArray(r[key])) r[key] = []
    for (const key of ['excerpt', 'topic', 'progress', 'review', 'author'])
      if (typeof r[key] !== 'string') r[key] = ''
    r.limited = !!r.limited
    r.risk = !!r.risk
    r.excerpt = ''
    r.idx = i
    r.volume = books[r.v] && books[r.v][0] ? books[r.v][0].slice(0, 2) : ''
    byId.set(r.id, r)
  })
  $('volume').innerHTML = books
    .map(([name, n, off, total], i) => option(fmt(i) + '　·　' + total + ' 篇', i, false))
    .join('')
  $('volume').onchange = () => chooseVolume(+$('volume').value)
  $('lookup').oninput = toc
  $('jump').onsubmit = (ev) => {
    ev.preventDefault()
    const v = +$('volume').value,
      n = +ev.target.elements[1].value,
      mode = $('pageType').selectedIndex,
      page = n + (mode === 0 ? books[v][2] : 0)
    if (mode !== 2 && page <= books[v][2]) {
      targetPage = page
      jump(v + '--1')
      return
    }
    const r = book.findLast(
      (x) => x.v === v && (mode === 2 ? x.k === n - 1 : x.start <= page && x.end >= page),
    )
    if (!r) {
      toast('超出本册范围')
      return
    }
    if (mode !== 2) {
      temporaryPage = false
      if (pref.layout !== 'compare') pref.layout = 'page'
      targetPage = page
    }
    jump(r.id)
  }
  document.addEventListener('click', (ev) => {
    const ebook = ev.target.closest('a[href^="books/"],a[href^="clips/"][href$=".pdf"]')
    if (ebook && !navigator.onLine && window.caches) {
      ev.preventDefault()
      const dest = new URL(ebook.href)
      dest.hash = ''
      caches
        .open('why1980-reader-20261215-r8')
        .then((cache) => cache.match(dest.href))
        .then((saved) => {
          if (!saved) {
            toast('本机尚未下载这本电子书。请联网后在「我的书房 → 离线管理」勾选相应格式。')
            return
          }
          const link = document.createElement('a')
          link.href = ebook.href
          if (ebook.hasAttribute('download')) link.download = ebook.download
          else link.target = '_blank'
          link.rel = 'noopener'
          link.click()
        })
      return
    }
    const b = ev.target.closest('[data-act]')
    if (b?.closest('.para') && !getSelection().isCollapsed) return
    if (b) {
      ev.preventDefault()
      act(b.dataset.act, b.dataset.val ?? '', b)
      return
    }
    const a = ev.target.closest('a[href^="#"]')
    if (a) {
      ev.preventDefault()
      const key = a.hash.slice(1)
      if (key === 'home') {
        move(location.pathname + '#home')
        return
      }
      const [i, j, p] = key.split('/')
      jump(i + '-' + j, p ?? '')
    }
    if (
      ev.target === $('popup') &&
      (ev.clientX < $('popup').getBoundingClientRect().left ||
        ev.clientY < $('popup').getBoundingClientRect().top ||
        ev.clientX > $('popup').getBoundingClientRect().right ||
        ev.clientY > $('popup').getBoundingClientRect().bottom)
    )
      close()
  })
  const mark = nextMark()
  document.addEventListener('selectionchange', () => {
    const sel = getSelection()
    mark.hidden = true
    if (!sel.rangeCount || sel.isCollapsed || $('popup').open) return
    const r = sel.getRangeAt(0),
      a = r.startContainer.parentElement?.closest('.para'),
      b = r.endContainer.parentElement?.closest('.para')
    if (!a || a !== b) return
    function len(range) {
      const frag = range.cloneContents()
      frag.querySelectorAll('rt,button').forEach((x) => x.remove())
      return frag.textContent.length
    }
    const i = +a.id.slice(1),
      pre = r.cloneRange()
    pre.selectNodeContents(a)
    pre.setEnd(r.startContainer, r.startOffset)
    const start = len(pre),
      end = Math.min(start + len(r), paraTexts[i].length)
    if (end <= start) return
    selection = { i, start, end }
    mark.hidden = false
  })
  document.addEventListener('keydown', (ev) => {
    if (ev.metaKey || ev.ctrlKey || ev.altKey) return
    if (ev.key === 'Enter' && ev.target.getAttribute('role') === 'button') {
      ev.preventDefault()
      ev.target.click()
    }
    if (ev.key === 'Escape') document.body.classList.remove('opened')
    if ($('popup').open || ['INPUT', 'SELECT', 'TEXTAREA'].includes(ev.target.tagName)) return
    if (ev.key === '/') {
      ev.preventDefault()
      search()
    }
    if (
      !document.body.classList.contains('opened') &&
      isArticle() &&
      (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft')
    )
      act('next', ev.key === 'ArrowRight' ? 1 : -1)
  })
  window.onpopstate = () => {
    if (closingPanel) {
      closingPanel = false
      return
    }
    if ($('popup').open && !history.state?.panel) {
      if (stack.length) {
        history.pushState({ panel: true, place: history.state?.place }, '', location.href)
        panelBack()
      } else close(false)
      return
    }
    remember(false)
    navigate()
  }
  window.addEventListener('pagehide', () => {
    if (localStorage.getItem(storageKey) && localStorage.getItem(GUARD_KEY) === guard) remember()
  })
  window.onscroll = () => {
    clearTimeout(scrollTimer)
    if (isArticle()) scrollTimer = setTimeout(remember, 250)
  }
  $('popup').oncancel = (ev) => {
    ev.preventDefault()
    panelBack()
  }
  $('popup').onclose = () => {
    if ($('popup').open) return
    $('content').replaceChildren()
    $('content').onchange = null
    stack = []
  }
  if (window.pinyinPro)
    pinyinPro.customPinyin({
      地心引力: 'dì xīn yǐn lì',
      大气压强: 'dà qì yā qiáng',
      折射率: 'zhé shè lǜ',
      效率: 'xiào lǜ',
      概率: 'gài lǜ',
      频率: 'pín lǜ',
      功率: 'gōng lǜ',
      曲率: 'qū lǜ',
      质量: 'zhì liàng',
      测量: 'cè liáng',
      重量: 'zhòng liàng',
      重复: 'chóng fù',
      重叠: 'chóng dié',
      重心: 'zhòng xīn',
      一行: 'yī háng',
      银河系: 'yín hé xì',
      天体运行: 'tiān tǐ yùn xíng',
      长江: 'cháng jiāng',
      长方形: 'cháng fāng xíng',
      细菌: 'xì jūn',
      血液: 'xuè yè',
      血管: 'xuè guǎn',
      气泡: 'qì pào',
      漂浮: 'piāo fú',
      石灰石: 'shí huī shí',
      光合作用: 'guāng hé zuò yòng',
      螃蟹: 'páng xiè',
      长大: 'zhǎng dà',
      甲壳类: 'jiǎ qiào lèi',
      蜕壳: 'tuì ké',
      地壳: 'dì qiào',
      地壳运动: 'dì qiào yùn dòng',
      分子: 'fēn zǐ',
      气体分子: 'qì tǐ fēn zǐ',
      长得: 'zhǎng de',
      一只: 'yī zhī',
      海参: 'hǎi shēn',
      薄膜: 'báo mó',
      背鳍: 'bèi qí',
      知识分子: 'zhī shi fèn zǐ',
      细胞分裂: 'xì bāo fēn liè',
      千克: 'qiān kè',
      数学: 'shù xué',
      银行: 'yín háng',
      行星: 'xíng xīng',
      重力: 'zhòng lì',
      长短: 'cháng duǎn',
      生长: 'shēng zhǎng',
      强度: 'qiáng dù',
      种子: 'zhǒng zi',
    })
  await navigate()
  if ('serviceWorker' in navigator) await navigator.serviceWorker.register('./sw.js', { scope: './' })
}
let targetPage = null
init().catch((err) => {
  $('page').innerHTML =
    '<div class="alert">加载失败，请重新登录或检查网络。<br>' +
    esc(err.message) +
    '<p><a href="./">重新打开</a></p></div>'
  throw err
})
function parallelNote([n, t, s, page]) {
  const wid = (terms[t] && terms[t][1]) || page
  return (
    '<div class="panel"><strong>' +
    esc(t) +
    '</strong><p>' +
    esc(s) +
    '</p>' +
    '<small class="hint">' +
    (wid ? external(wikiEntryUrl(wid), '来源条目') + ' · ' + external(wikiHistoryUrl(wid), '贡献历史') + ' · ' : '') +
    '中文维基百科 2023-11 快照 · 节选与繁简转换 · ' +
    external(wikiLicenseUrl(), 'CC BY-SA 4.0') +
    '</small>' +
    flex(btn('source', '对照原文第 ' + (n + 1) + ' 段', n)) +
    '</div>'
  )
}
function comparisons() {
  return entry.compare && entry.compare.length
    ? expandable(
        '词条与原文对读 · ' + entry.compare.length,
        hint('中文维基百科 2023 年 11 月快照节选（经节选与繁简转换）· CC BY-SA 4.0；每项附源条目与贡献历史。系统按语义匹配，需结合上下文判断。') +
          entry.compare.map(parallelNote).join(''),
      )
    : ''
}
function datedLines() {
  return entry.dated && entry.dated.length
    ? expandable(
        '哪些说法有时间限制？',
        hint('原书中的“现在”指成书年代。以下为自动标出的原句，是否仍然成立需要另行核实。') +
          entry.dated
            .map(
              ([i, s]) =>
                '<blockquote>' + esc(s) + '</blockquote>' + btn('source', '第 ' + (i + 1) + ' 段', i),
            )
            .join(''),
      )
    : ''
}
function dictionary() {
  search('', undefined, 'terms')
}
function bridge() {
  const edges = book.map(() => new Map())
  for (const r of book)
    for (const [j, why] of r.related) {
      edges[r.idx].set(j, why)
      if (!edges[j].has(r.idx)) edges[j].set(r.idx, '反向推荐 · ' + why)
    }
  modal(
    '两篇文章怎样联系起来？',
    '<div class="panel">从「' +
      esc(cur.title) +
      '」出发</div><input class="grow" id="destination" type="search" placeholder="输入另一篇篇名、关键词或拼音"><div id="choices"></div><div id="journey"></div>',
  )
  const field = $('destination')
  field.oninput = () => {
    const q = compact(field.value)
    const options = book
      .filter((r) => !r.limited && r !== cur && compact(r.title + r.py + r.tags.join('')).includes(q))
      .slice(0, 12)
    $('choices').innerHTML =
      options
        .map((x) => '<button class="tag" data-dest="' + x.idx + '">' + esc(x.title) + '</button>')
        .join('') || hint('没有匹配，请换一个词。')
    $('journey').replaceChildren()
  }
  $('choices').onclick = (e) => {
    if (!e.target.dataset.dest) return
    const end = +e.target.dataset.dest,
      queue = [cur.idx],
      parent = new Map([[cur.idx, null]])
    for (const i of queue) {
      if (i === end) break
      for (const j of edges[i].keys())
        if (!parent.has(j)) {
          parent.set(j, i)
          queue.push(j)
        }
    }
    if (!parent.has(end)) {
      $('journey').textContent = '两篇之间暂时没有已知路径。'
      return
    }
    const path = []
    for (let i = end; i !== null; i = parent.get(i)) path.unshift(i)
    $('choices').replaceChildren()
    $('journey').innerHTML =
      hint('最少经过 ' + (path.length - 1) + ' 条关联，顺序只表示阅读联系。') +
      path
        .map(
          (i, n) =>
            (n ? '<div class="warm">↓ ' + esc(edges[path[n - 1]].get(i)) + '</div>' : '') + link(book[i]),
        )
        .join('')
  }
  field.focus()
}
function exportNotes() {
  let notes = Object.entries(state.memos)
    .map(([k, v]) => {
      const [id, ed, n] = k.split('/'),
        r = byId.get(id)
      return (
        '## ' +
        (r ? title(r) : '已移除的篇目 ' + id) +
        '\n\n' +
        (r ? bookref(r) : '当前内容包未包含此篇') +
        ' · ' +
        (ed === '2'
          ? '第 ' + (memoParagraph(id, n) + 1) + ' 段'
          : ed === 'article'
            ? '整篇笔记'
            : '历史摘录') +
        '\n\n> ' +
        v.quote.replaceAll('\n', '\n> ') +
        '\n\n' +
        v.text +
        '\n'
      )
    })
    .join('\n')
  notes += Object.entries(state.errata)
    .map(
      ([k, m]) =>
        '\n## 勘误 · ' + (byId.get(k.split('/')[0]) ? title(byId.get(k.split('/')[0])) : '已移除的篇目 ' + k.split('/')[0]) + '\n\n> ' + m.quote + '\n\n' + m.text + '\n',
    )
    .join('')
  const url = URL.createObjectURL(
    new Blob(['# 十万个为什么 · 我的笔记\n\n' + notes], { type: 'text/markdown;charset=utf-8' }),
  )
  const a = document.createElement('a')
  a.href = url
  a.download = '十万个为什么-笔记.md'
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 5000)
}
function privacy() {
  const count = (o) => Object.keys(o || {}).length
  const snapshots = personalKeys().filter((k) => k.startsWith(appKey + '.snapshot.')).length
  modal(
    '数据与隐私',
    '<h3>保存在本机的个人数据</h3>' +
      '<div class="panel"><strong>当前书房：' +
      esc(user) +
      '</strong><p>笔记 ' +
      count(state.memos) +
      ' 条 · 草稿 ' +
      count(state.drafts) +
      ' 条 · 勘误 ' +
      count(state.errata) +
      ' 条 · 冲突副本 ' +
      count(state.versions) +
      ' 份 · 恢复前快照 ' +
      snapshots +
      ' 份</p><p class="hint">另含阅读设置、收藏、生字与概念、阅读足迹、进度与续读位置。</p></div>' +
      '<p>书房记录与恢复前快照以<b>明文 JSON</b>保存在此浏览器本地存储（localStorage，键名以 why1980.v3. 开头），不会自动上传，退出登录不会清除。</p>' +
      '<p class="warm hint">共享设备上，或同一网站源（同一域名与端口）下的其他页面，都可以读取这些明文数据。请勿在共享设备保存私人内容；用完后请在下方清除。</p>' +
      '<p class="hint">离线下载的书籍、书页、模型与离线标记保存在浏览器 Cache Storage，由「离线管理 → 清除全部离线资源」单独清理，不会清除这里的书房数据；清除书房也不会删除离线资源。</p>' +
      '<h3>清除前导出</h3>' +
      hint('清除后本机记录与快照无法恢复。可先导出笔记，或导出含草稿、冲突副本与恢复前快照的全部个人数据（JSON 为明文，请自行妥善保管）；也可使用加密备份。') +
      flex(
        btn('exportNotes', '导出笔记（Markdown）') +
          btn('exportAll', '导出全部个人数据（JSON，明文）') +
          btn('sync', '数据备份（加密）'),
      ) +
      '<h3>清除我的书房</h3>' +
      hint('清除范围：当前书房名、书房记录（笔记、草稿、勘误、冲突副本、收藏、设置与阅读记录）及本机全部恢复前快照。离线资源与其他网站/应用的数据不受影响。清除后页面重置，其他已打开的本页标签也会失效并重置。') +
      btn('clearStudy', '清除我的书房…', '', 'main'),
  )
}
function exportPersonal() {
  const snap = readSnapshot()
  const data = {
    format: 'why1980-personal-export-v1',
    exportedAt: new Date().toISOString(),
    user,
    state: stripToken(state),
    snapshot: snap ? stripToken(snap) : null,
  }
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = '十万个为什么-个人数据-' + new Date().toISOString().slice(0, 10) + '.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 5000)
}
function clearStudy() {
  if (!guardAlive()) {
    stall()
    return
  }
  const snapshots = personalKeys().filter((k) => k.startsWith(appKey + '.snapshot.')).length
  if (
    !confirm(
      '清除本机全部书房数据？\n\n将删除：当前书房记录（笔记、草稿、勘误、冲突副本、收藏、设置与阅读记录）与本机全部恢复前快照（' +
        snapshots +
        ' 份）。\n不会删除：离线下载的书籍与模型，以及其他网站/应用的数据。\n\n此操作不可恢复。确定已导出需要保留的内容并清除？',
    )
  )
    return
  if (!guardAlive()) {
    stall()
    return
  }
  wiped = true
  clearTimeout(scrollTimer)
  clearTimeout(toastTimer)
  guard = clearPersonal()
  location.reload()
}
function updateReadbar() {
  const body = $('page'),
    rect = body.getBoundingClientRect()
  $('readbar').value = Math.min(1, Math.max(0, (innerHeight - rect.top) / Math.max(1, rect.height)))
}
window.addEventListener('scroll', updateReadbar, { passive: true })
new ResizeObserver(updateReadbar).observe($('page'))

function nextMark() {
  const bar = node('div', '')
  bar.id = 'selectionMark'
  bar.hidden = true
  bar.innerHTML =
    btn('highlight', '划线') +
    btn('quickNote', '笔记') +
    btn('quickFind', '查词') +
    btn('quickAsk', '追问') +
    btn('copyText', '复制')
  bar.onpointerdown = (ev) => ev.preventDefault()
  document.body.append(bar)
  return bar
}
