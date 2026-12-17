# 邦邦阅读器 v2（一九八〇阅读室 · 24 册 PDF 校订版）

静态站点位于 `site/`，入口 `site/index.html`（`reader-7.html`、`reader-8.html`、`reader-9.html` 同内容）。
阅读、检索、书房与离线缓存都在浏览器处理。

## 底本来源与校验

- 本书（PDF 重排底本）来自：**[woodywang/whybook-pdf](https://github.com/woodywang/whybook-pdf)**。
  本地 PDF 实际取自其 fork **[BokiYBB/whybook-pdf](https://github.com/BokiYBB/whybook-pdf)** 的提交
  `b3f138955e6be3f5e39ddcd47abbcd039bb02b0f`（`main`，2026-10-29；校验时 fork 与上游 `main` 一致）。
- `data/` 中 24 册 PDF 与该提交的 24 个 PDF **逐字节一致（24/24，Git blob SHA-1 与字节数全匹配）**；
  逐册校验表与权利说明见 [`PROVENANCE.md`](PROVENANCE.md)。
- 原书《十万个为什么》（1980 正编 14 册 + 1992 续编 10 册）文字与插图版权归原权利人，重排仓库未声明开放许可。
  项目所有者已决定在**无书面授权**的情况下公开全量 24 册并自担风险，详见 [`PUBLIC_SCOPE.md`](PUBLIC_SCOPE.md)；
  该决定不构成授权，也不改变原权利人权利。

## 许可与权利边界

- 本项目自行编写的代码与文档（`src/`、`Launcher/start.go`、构建与验收脚本、本文档等）采用 **MIT License**，见 [`LICENSE`](LICENSE)。
- 原书文字/插图/书页图/PDF/EPUB、附加编者资料及第三方组件**不纳入 MIT**；权利归属、公开决策与第三方许可见 [`NOTICE.md`](NOTICE.md)、[`PROVENANCE.md`](PROVENANCE.md)、[`PUBLIC_SCOPE.md`](PUBLIC_SCOPE.md)。第三方组件、模型与打包资源的逐文件许可物料表见 [`THIRD_PARTY_MANIFEST.md`](THIRD_PARTY_MANIFEST.md) 与 [`THIRD_PARTY_MANIFEST.json`](THIRD_PARTY_MANIFEST.json)（随包许可文本在 `site/licenses/` 等）。
- 使用或再分发前请按各类资源的实际许可与权利状态确认；MIT 不表示已取得原书或第三方内容的授权。

## 内容来源与范围

- **正文唯一来源**：`data/` 中 24 册 PDF（来自 `woodywang/whybook-pdf`，经 `BokiYBB/whybook-pdf` 提交 `b3f1389` 取得并逐字节校验）：
  1980 年本正编 14 册 + 1992 年续编 10 册，共 **3007 篇、6830 页、约 235.2 万字**。
- 每篇正文、插图、书页均直接由 PDF 抽取/渲染，**保留全文**：不再设置原文节选、受限目录或人工改写；
  `site/books/{册名}.pdf` 与 `data/` 底本逐字节一致，`site/books/{v}.epub` 仅由 PDF 抽取的正文与插图生成。
- 公式、分式、表格等 PDF 文本层无法完整还原处，程序不猜补正文，而是把相关页标记到 `proof`（书页对照），
  页面可展开「核对第 N 页的原排版」或切换到「原页」核对。
- 由 PDF 原文计算的派生内容：语义向量、检索索引、原句摘录、自动术语标签与相关推荐。

## GitHub 仓库与下载

- 本仓库为**公开仓库** `BokiYBB/whys-reader-public`，包含可运行的 24 册站点、底本 PDF、源码与验收脚本。
- 仓库按“允许清单”从开发快照重新初始化后首次提交，**不包含**开发过程中的内部归档、网页快照、部署/实验脚本与历史提交；
  原开发库 `BokiYBB/bangbang-reader-v2` 保持私有。
- `site/ai/reader.gguf`（约 1.06GB）超过 GitHub 单文件 100MB 限制，**不入库**，作为 Release `v2.0.1` 的附件提供。
  克隆后若要用「本机 AI 讲解」，下载并放回 `site/ai/reader.gguf` 即可：
  - `gh release download v2.0.1 -R BokiYBB/whys-reader-public -p reader.gguf -O site/ai/reader.gguf`
  - 或浏览器下载：<https://github.com/BokiYBB/whys-reader-public/releases/download/v2.0.1/reader.gguf>
  附件 SHA-256 为 `b139949c5bd74937ad8ed8c8cf3d9ffb1e99c866c823204dc42c0d91fa181897`；`src/assets.py` 生成 AI 清单时会把实际摘要写入 `checks.json`（1,107,409,472 字节、该 SHA-256），离线下载与直接加载共用它校验。
- 不纳入版本控制的本地/开发文件：`node_modules/`、`work/` 中的大缓存（`qwen.gguf`、`wiki*.parquet`、`rank/`、`nli/` 等）、
  `_archive_gpt/`、`_archive_pdf_only/`、`_backup_before_pdf_fix/`、`output/`、`*.log`。站点资源、24 册底本 PDF、源码与验收脚本均已入库。

## 基础版与 AI 完整版

- **基础版（默认）**：`site/assets.json`、`checks.json`、`sizes.json` 为不含 `ai` 组的清单。没有模型时基础阅读、检索、验收与离线管理都正常，追问弹窗与离线管理不显示「本机 AI 讲解」，Go 启动器也不开放 `ai/*`。
- **AI 完整版**：将 `site/ai/reader.gguf` 放入站点（获取方式见上节 Release 附件），然后执行：

```bash
python src/assets.py --edition ai
python src/manifest.py generate
```

  重启 Go 启动器以重新读取 `site/assets.json` 允许列表，并刷新浏览器；追问弹窗与离线管理出现「本机 AI 讲解」。`src/assets.py` 默认 `auto`（有模型生成 AI 版清单，无模型生成基础版），`--edition base` 可强制基础版。
- **模型完整性（P1-05）**：`checks.json` 中的模型条目为 `[1107409472, "b139949c…"]`，离线缓存与直接加载共用 `site/ai/integrity.js` 的摘要校验；大文件按 4MB 切片增量计算 SHA-256，不复制整个模型。长度正确但内容不同的副本会被拒绝，不会写入离线缓存或交给推理引擎；离线缓存只在通过校验后写入，打开离线管理会核验已有模型，摘要不符的缓存会被移除并可重新下载，正确缓存再次校验不会重复下载。
- **完整版缺模型或模型损坏**：登记 AI 版清单后，`python work/check5.py` 会立即失败并说明缺失、大小不符或 SHA-256 摘要不符；追问与离线管理也会提示模型缺失、不完整、已损坏或非 GGUF，不会显示为齐全。
- 曾下载离线资源的旧浏览器可能仍读取旧缓存清单，请清除本站离线缓存或重新安装离线资源后刷新（离线缓存版本更新见后续项）。

## 恢复的旧版功能资料

旧版 V9 的界面与附加资料功能均保留/恢复，与 PDF 正文分开展示（页面明确标为现代资料/附加资料）：

- **现代解读**：资料卡（`data/legacy/cards.json`，171 张：原文对照、安全提醒、观点修正、数据更新、认识深化、研究进展）、
  §「对读原句」、§「词条与原文对读」（`work/companion.json`，产生 983 篇对照）、§「延伸阅读」与「本册前沿」。
- **概念**：`site/terms.json` 共 6,322 个术语：2,826 条释义来自中文维基百科 2023-11 快照（CC BY-SA 4.0），61 条为旧版编辑释义（项目整理，MIT，不适用 CC BY-SA），其余 3,435 个只列出现位置（不编造释义）；数据文件自带来源类型、条目 ID、贡献历史链接规则、快照、修改说明与许可。
- **公式展示**：`src/app.js` 中的 KaTeX 公式表已恢复；`src/math-proof.json` 仅作旧稿留存，不参与正文生成。
- **旧版元数据**：`data/legacy/book14.json`（原 14 册 1919 篇的标签、卡片、关联、主题、核查状态）、
  `data/legacy/terms14.json`、`data/legacy/cards.json`；`data/editions.txt`、`updates.txt`、`science.txt`、
  `evidence.txt`、`concepts.txt`、`book.txt`、`refs.json`、`evidence.json`、`science.json`、`sources.json` 已恢复。
- 新增 10 册（续编）没有逐篇旧版卡片与对读，使用同科「本册前沿」研究进展卡；术语只标出现位置；
  其余标签、推荐、原句摘录、书页对照由 24 册 PDF 机械计算。不伪造逐篇资料。
- 旧版 GPT 抽取/改写稿（`selection.py`、`math-proof` 应用于正文、节选 PDF 等）不再进入正文构建；
  旧脚本仍保存在 `_archive_gpt/`，不参与构建。

## 目录

| 路径 | 说明 |
| --- | --- |
| `data/` | 24 册原始 PDF、`meta.json`（24 册分篇书签：篇名、起始 PDF 页、标题 y 坐标）、恢复的编者资料文件、`legacy/` 旧版功能元数据 |
| `src/` | `extract.py` → `vectors.py` → `catalog.py`（合并旧版功能资料）→ `assemble.py` → `passages.py` → `pages.py` → `export.py` → esbuild 打包 `app.js` → `assets.py`；`app.js`、`offline.js` 等前端模块；`privacy.js` 定义本机个人数据范围、清除令牌与旧标签页回写保护；`backup.js` 为备份读取校验；`source_meta.py` 定义术语与对读来源元数据；`manifest.py` 为总清单生成/校验工具（仅标准库）；`site/ai/integrity.js` 为离线与直接加载共用的模型摘要校验模块；`serve.py` 为公开库本地只读演示服务（固定 127.0.0.1、仅 GET/HEAD、不写文件） |
| `site/` | 站点产物：`vol/*.json`、`book.json`、`books.json`、`terms.json`、`cards.json`、`coverage.json`、`body-index.json`、`{0..23}/` 书页图、`plates/` 插图、`s/` 语义资源、`ai/` 可选 AI 运行时与模型（基础版清单不收录 `ai` 组）、`books/` 下载版 |
| `work/` | 构建输入与验收工具（模型、分词器、对读数据、段落基准与验收脚本，详见 `BUILD_INPUTS.md`）；生成的中间缓存已忽略、不入库 |
| `_archive_gpt/` | 旧 GPT 生成资料与旧脚本归档（不参与构建，也不进入站点） |
| `_archive_pdf_only/` | 上一轮“纯 PDF 无附加资料”版本的前端/脚本备份（仅供对照） |
| `Launcher/` | Go 启动器源码 `start.go`、可复现构建/校验/冒烟脚本 `build.py`、构建记录 `launcher-build.json` 与实测记录 `BUILD_RECORD.md`、打包清单（启动器仅本机提供 `site/assets.json` 所列文件与 `sw.js`） |

`data/meta.json` 的 24 册顺序：0–13 为原 V9 的 14 册（保持旧 ID 与旧链接不变），14–23 为续编：
数学2、物理3、化学3、天文2、气象2、地学2、动物3、植物3、医学3、医学4。

## 构建

### Python 环境与浏览器准备（P2-05）

- **解释器**：固定 **Python 3.13.14**（`python -V` 核对）。完整依赖锁定在 `Launcher/build-deps.txt`（31 个包：直接依赖 `jieba 0.42.1`、`numpy 2.5.5`、`onnxruntime 1.32.0`、`playwright 1.66.0`、`pymupdf 2.2`、`pypinyin 0.55.0`、`tokenizers 0.23.3` 及 pip 解析的传递依赖；旧冻结清单中未使用的实验/测试包已移出）。
- **新环境安装**（不需要任何全局 Python 包）：
```bash
python -m venv .venv
# Windows 激活脚本：.venv\Scripts\Activate.ps1 或 .venv\Scripts\activate.bat；Linux/macOS: source .venv/bin/activate
python -m pip install -r Launcher/build-deps.txt
python -m playwright install chromium      # 与 playwright==1.66.0 匹配：Chromium 1259 / Chrome for Testing 160.0.8195.19 + headless shell；Linux 无桌面依赖可加 --with-deps
```
- **浏览器验收**：`work/test24.py` 等通过 Playwright 默认 Chromium（`chromium.launch(headless=True)`，不设置自定义 executable_path，不借用系统 Chrome/Chromium）。若提示缺少对应 `chromium-1259` / `chromium_headless_shell-1259`，重新执行 `python -m playwright install chromium`；升级 `playwright` 时必须重新安装匹配浏览器并同步更新 `Launcher/build-deps.txt`。
- **Node/esbuild**：仅用于打包 `site/app.js`；在仓库根执行 `npm ci --no-audit --no-fund`（仅安装 `esbuild 0.28.2`，详见「Node 依赖精简…」小节），或使用 `work/esbuild-win/`。
- **完整顺序**：Python 虚拟环境准备 → `python -m pip install -r Launcher/build-deps.txt` → `python -m playwright install chromium` → `npm ci --no-audit --no-fund` → `bash src/build.sh`（约 8–12 分钟）→ 另开终端 `python src/serve.py --port 18890` → `bash src/verify.sh http://127.0.0.1:18890/`（含 `work/test24.py` 等浏览器验收）。

### 构建输入与流程

运行时依赖 Python 3.13.14（见上，锁定在 `Launcher/build-deps.txt`）与 Node（根 `npm ci` 仅安装 `esbuild` 用于打包 `site/app.js`；静态资源上游包在独立工具包 `work/vendor/`，旧实验的 `node-llama-cpp` 在独立 `work/lab/`，均不参与根安装与构建）。
构建输入（模型、分词器、对读数据、段落基准、验收脚本）见 [`BUILD_INPUTS.md`](BUILD_INPUTS.md)；`work/articles.json`、`work/full.json`、`work/vec.npy`、`work/title.npy` 等由脚本生成，已在 `.gitignore` 中忽略，不入库。
段落向量以 `work/passage-lock.json` 校验同输入一致性。

```bash
bash src/build.sh
```

`build.sh` 依次运行 `extract.py`、`vectors.py`、`catalog.py`、`assemble.py`、`passages.py`、`pages.py`、
`export.py pdf epub`、esbuild、`assets.py`、`check5.py`、`check_text.py`。首次或全量重建约 8–12 分钟，
书页图 9813 张。只更新界面时可跳过数据步骤：重新打包 `src/app.js` 后运行 `python src/assets.py` 即可（按有无 `site/ai/reader.gguf` 生成基础版 / AI 版清单，也可用 `--edition base|ai` 指定；`assets.py` 会按块计算包括 `ai/reader.gguf` 在内全部文件的 SHA-256 并写入 `checks.json`）。
`site/sw.js` 缓存名与 `src/app.js`、`src/offline.js` 一致（当前 `why1980-reader-20261215-r8`），资源版本参数 `?rev=9`。

## 完整性与校验

`Launcher/project.sha256` 是仓库与发行包的总 SHA-256 清单：每行 `<sha256>  <相对路径>`，UTF-8、LF、按路径排序，不包含清单自身。清单按实际交付字节生成；二进制与第三方原件按字节保留，自有文本统一 LF。

```bash
python src/manifest.py            # 校验当前目录：缺项、摘要不符、未登记的多余文件都会失败
python src/manifest.py generate   # 按当前实际字节重新生成 Launcher/project.sha256（打包/发版时）
```

在 Git 检出中按 `git ls-files` 的跟踪文件集合校验（忽略本地未入库缓存）；在解压后的发行包（无 `.git/`）中按目录全部文件校验，未登记的多余文件即失败。

### Go 启动器复现构建（P1-06）

`Launcher/` 下六个 `Start-*` 由 `Launcher/start.go` 用固定 **Go 1.24.4**、`CGO_ENABLED=0`、`-trimpath`、`-ldflags="-s -w"` 交叉编译；逐目标参数、字节数与 SHA-256 见 `Launcher/launcher-build.json`，来源与实测记录见 [`Launcher/BUILD_RECORD.md`](Launcher/BUILD_RECORD.md)。

```bash
python Launcher/build.py check                                   # 校验仓库内六个启动器与构建记录一致（无需 Go）
python Launcher/build.py build --out <目录> --go <go1.24.4路径>   # 重建全部六个目标（可加 --target linux/amd64）
python Launcher/build.py smoke --exe <可执行文件>                 # 临时目录启动、HTTP 访问、未登记路径 404、退出
```

修改 `Launcher/start.go` 或升级工具链后：先在 `build.py` 与 `launcher-build.json` 固定新版本，再运行 `python Launcher/build.py generate --go <go>` 重建六个目标并重写构建记录，随后 `python src/manifest.py generate` 更新总清单。六个启动器均为**未签名、未公证**，按分发目标另行处理。公开库的 `.github/workflows/launcher-build.yml` 在六个原生 GitHub 托管 runner 上从触发提交稀疏检出 `Launcher/`，用 Go 1.24.4 重建对应目标、比对记录并真实启动/访问/退出，日志与产物作为构建记录保留。

## 数据保存与隐私（P1-07）

书房个人数据保存在 `localStorage` 的 `why1980.v3.*` 键中（明文 JSON）：

- `why1980.v3.<书房名>`：设置、笔记/划线、草稿、勘误、收藏、概念与生字、阅读足迹、进度、续读位置；`versions` 字段保存恢复冲突副本。
- `why1980.v3.snapshot.<书房名>`：导入备份/撤销恢复前的本机快照。
- `why1980.guard`：清除令牌，用于识别清除前打开的旧标签页与旧数据。

这些数据不会自动上传；只有「数据备份」导出的文件按口令加密，本机书房记录本身未加密。共享设备上，或同一网站源（同一协议、域名与端口）下的其他页面均可读取/修改这些键；退出登录不会清除。**本机 Go 启动器（`http://127.0.0.1:18890`）是独立源；线上发布请使用独立域名/子域，不要与其他应用共用同一源**，否则同源页面可读风险无法由本应用消除。

清理边界彼此独立：

- 「我的书房 → 离线管理 → 清除全部离线资源」只删除 Cache Storage 中 `why1980-reader-*` 缓存与 `why1980.offline-v*` 键；**不会删除**笔记、草稿、冲突副本和快照。
- 「我的书房 → 数据与隐私 → 清除我的书房…」先写入新清除令牌，再删除全部 `why1980.v3.*` 键（状态、冲突副本、草稿与全部恢复前快照等），不删除离线资源，其他网站/应用数据不受影响。清除前可导出笔记 Markdown，或导出含当前记录、冲突副本与恢复前快照的完整 JSON（明文，请妥善保管），也可打开加密备份。清除后旧标签页/旧状态/旧快照因令牌不符无法写回或恢复；当前页面与已打开的本页标签会重置。
- 验收脚本：`python work/test_privacy.py <站点地址>`（已接入 `src/verify.sh`），覆盖数据说明、清除前导出、清离线/清书房边界、多标签页防回写、重开浏览器及旧版数据迁移。

## 备份读取校验（P1-08）

- 加密备份仍使用 AES-GCM（PBKDF2-SHA256 600,000 次）与 `why1980-v1` 信封；新导出的加密内容带 `version: 2`、`kind: "why1980-backup"` 与导出时间，并在导出时剥离本机清除令牌 `resetToken`。旧版无版本标记的 `{user, state}` 备份继续兼容：缺少后来新增的集合会按默认补齐，旧令牌会被剥离。
- 读取前限制文件大小 16 MB（本地文件、WebDAV 响应均限）；解密后按版本校验字段类型、取值与业务引用（如续读位置必须为空或存在于当前内容包的篇目；笔记/草稿/勘误记录的 `text`/`quote`/`range`；冲突副本与修改时间；阅读设置只接受已知键与合法数值/枚举）。任何校验失败、口令错误、密文篡改、信封格式错误或超限都会明确提示并拒绝，**不会改动当前书房与恢复前快照**。
- 恢复采用事务顺序：先写候选状态，再写恢复前快照；任一步失败（包括 `localStorage` 配额不足）会回滚并提示。撤销恢复前同样校验快照。
- 验收脚本：`python work/test_backup.py <站点地址>`（已接入 `src/verify.sh`），覆盖正常往返/合并/撤销、旧版 v1 兼容、多种错误类型与缺失引用、错误口令与密文篡改、信封错误、文件/WebDAV 超限、配额不足与快照写入失败回滚。

## 术语与对读资料来源（P1-10）

- 数据文件自带来源元数据：`data/legacy/terms14.json` 与 `site/terms.json`（`why1980-terms-v2`，每条 `[释义, 条目ID, 出现篇目, 相关表述, 来源类型]`）；`work/companion.json`（`why1980-companion-v2`，每条 `[段落, 词, 节选, 条目ID]`，1,226 篇 1,694 条）；`site/vol/*.json` 的 `compare` 对读（1,303 条）同步带条目 ID。
- **中文维基百科派生内容**（`wikipedia`）：2,826 条术语释义与 1,303 条站点对读节选，来自中文维基百科 2023-11 快照（`datasets/wikimedia/wikipedia` 的 `20231101.zh`），按 CC BY-SA 4.0 提供；链接规则为 `https://zh.wikipedia.org/?curid=<条目ID>`（源条目）与 `https://zh.wikipedia.org/w/index.php?curid=<条目ID>&action=history`（贡献历史）。修改说明：释义经节选、简化与繁体转简体；对读节选经节选、繁体转简体与标点清理。再分发需保留署名、修改说明与相同方式共享许可。
- **编辑释义**（`editorial`）：61 条，逐字来自旧版 `data/concepts.txt`（63 行中另 2 条 `电磁感应`、`生物多样性` 未进入术语库）；旧记录仅说明“部分释义节选自维基”，且无生成记录。2026-12-17 与中文维基百科现行引言比对（39 个有同名条目、24 个无直接同名条目、无整句照搬）并经项目所有者确认，按项目自有编辑内容以 MIT 提供，**不适用 CC BY-SA 4.0**；核查依据见 `PROVENANCE.md`。
- **原文术语**（`occurrence`）：其余 3,435 个仅标注出现位置，不另写释义。
- 网页（概念弹窗、识字卡、知识地图、问答/段落概念、概念列表、对读块）与离线页面均显示来源类型与许可；关于页与 `site/credits.txt` 同步区分维基 CC BY-SA 与编辑释义 MIT。
- 验收脚本：`python work/check_sources.py`（全量核对字段、数量、链接规则与 `concepts.txt` 对应；独立包用 `--root <目录>`），`python work/test_sources.py <站点地址>`（网页、core 离线包断网重载、独立数据文件与负例）；均已接入 `src/verify.sh`。

## 本地演示与发布边界（P1-11）

- 公开仓库不包含部署/实验脚本（如 `work/deploy*.py`、`work/old-session.py`、`work/offqa.py`、`work/model.py`、旧 `.run` 脚本；公开历史也从未包含，旧脚本只在私有开发库本地忽略目录归档保留）。正式发布入口只保留在私有仓库，不在本仓库提供，也不随站点公开。
- 本地演示统一用 `python src/serve.py`（默认 `http://127.0.0.1:18859/`，可用 `--port 18890` 换端口）：只读提供 `site/`，固定绑定回环地址 `127.0.0.1`、无对外监听参数，仅允许 GET/HEAD（其余请求 405），禁止目录列表，不写任何文件。
- 验收脚本只使用本机回环地址与 Playwright 默认 Chromium（不禁用沙箱、不固定 Chrome 通道、不使用内部服务地址）。
- 验收脚本：`python work/test_serve.py`（仅标准库，不需要已启动站点）：启动 `src/serve.py` 实测首页/资源清单 200、不存在路径 404、目录不列目录、POST/DELETE 405、路径遍历拒绝、访问前后 `site/` 无写入；并核对跟踪集合不含部署/旧实验脚本、脚本与文档不含禁用沙箱参数、内部地址与旧部署命令。已接入 `src/verify.sh`。

## Node 依赖精简、静态资源再生成、包元数据与默认源（P2-01 / P2-02 / P2-03 / P2-04）

- 根 `package.json` / `package-lock.json` 仅保留 `esbuild` 0.28.2 一个直接依赖（锁文件 27 个包：esbuild + 26 个 `@esbuild/*` 平台可选包，异平台包不安装）。根 `npm ci` 实际只安装 `esbuild` 与当前平台 `@esbuild/<platform>-<arch>` 2 个包；唯一安装脚本为 esbuild 自身的 postinstall。
- 已移除的依赖：`@node-llama-cpp/linux-x64` 与 `node-llama-cpp` 移入独立实验工具包 `work/lab/`（见下）；`fflate`、`lunr`、`qrcode` 当前源码/构建/验收均无引用（仅旧版归档实验使用），已从根依赖移除。
- 静态资源上游包移入独立工具包 `work/vendor/`（`package.json` 使用精确版本：`katex` 0.19.1、`pinyin-pro` 3.29.5、`@wllama/wllama` 2.3.7、`onnxruntime-web` 1.31.1；锁文件 22 个包），根 `npm ci` 不安装它们。需要重新生成或核对站点预打包的样式、运行时、字体与 WASM 时：先 `cd work/vendor && npm ci --ignore-scripts --no-audit --no-fund`，再在仓库根运行 `node work/vendor/sync.mjs --check`（只读核对全部 29 个已跟踪文件）或 `node work/vendor/sync.mjs`（重新写入 `site/`）；`--out <空目录>` 可生成到空目录验证清空后重新产出。
  - 29 个文件对应：KaTeX `katex.min.js`/`katex.min.css` 与 20 个 `fonts/KaTeX_*.woff2`；`pinyin-pro` → `pinyin.js`；Wllama → `ai/runtime.js`、`ai/wllama.wasm`（单线程）；ONNX Runtime Web → `s/ort-wasm-simd-threaded.mjs`、`s/ort-wasm-simd-threaded.js`（同字节改名副本）、`s/ort-wasm-simd-threaded.wasm`、`s/ort.wasm.min.js`（仅把加载的 WASM 胶水文件名 `.mjs` 改为 `.js` 1 处，其余逐字节一致）。映射与脚本说明见 `work/vendor/README.md`。
  - `site/book.woff2`、`data/font.woff2` 为 LXGW WenKai 1.530 的 Python/fontTools 子集（外部字体源 `work/wen.ttf` 不随仓库分发），不由该 npm 工具包生成；来源与许可见 `NOTICE.md`、`PROVENANCE.md`。
- 旧实验用的 `node-llama-cpp` 3.22.3 留在独立工具包 `work/lab/`（只声明 `node-llama-cpp`，不直接声明 `@node-llama-cpp/*`；平台原生包由上游 `optionalDependencies` 按当前系统与架构选择），仅在需要旧实验时 `cd work/lab && npm ci`；不参与构建、打包与验收。
- 干净环境安装与打包核对：`npm ci --no-audit --no-fund && node work/check_npm.mjs`（13 项）。脚本检查根 `package.json` 直接依赖仅 esbuild、根锁文件不含实验/资源上游/未用依赖、根锁文件 `resolved` 仅默认源 `https://registry.npmjs.org/` 且均带 `sha512-` integrity、`package.json` 与锁文件顶层及根包记录名称/版本一致、当前 npm 主版本为 10、`node_modules` 顶层只有 `esbuild`/`@esbuild`（未装 `node-llama-cpp`、资源上游与未用包）、仅安装当前平台/架构的 `@esbuild` 包、`esbuild` 版本与锁文件一致，并用 esbuild API 按 `src/build.sh` 相同参数重新打包 `src/app.js` 与仓库 `site/app.js` 逐字节比对。
- 公开库 `.github/workflows/frontend-npm.yml`：四个 GitHub 托管 runner（`ubuntu-latest` linux-x64、`ubuntu-24.04-arm` linux-arm64、`windows-latest` windows-x64、`macos-latest` macOS）分别先安装 `npm@10` 再执行根 `npm ci --no-audit --no-fund` 与 `node work/check_npm.mjs`；另有 `vendor-assets` job（ubuntu）同样固定 `npm@10` 并执行 `work/vendor` 的 `npm ci --ignore-scripts --no-audit --no-fund`、`sync.mjs --check` 以及向空临时目录生成后再次 `--check`。
- **包元数据与 npm 主版本（P2-03）**：`package.json` 与 `package-lock.json`（含 `packages[""]` 根包记录）的名称统一为 `bangbang-reader-v2`、版本均为 `2.0.1`，`lockfileVersion` 为 3；锁文件相对 P2-02 仅同步名称元数据（顶层 `name` 与根包记录 `name`，以及 npm 10 规范化的键顺序），27 个包条目的版本、`resolved`、`integrity`、`optional` 等零变化。仅修正在 npm **10.x** 下进行并固定主版本 10（本地 npm 10.9.9；公开库 `.github/workflows/frontend-npm.yml` 两个 job 在安装前执行 `npm install -g npm@10 --no-audit --no-fund`）。干净环境下 `npm ci` 与 `npm install --package-lock-only --ignore-scripts` 均不改写锁文件；`node work/check_npm.mjs` 同步核对 `package.json`、锁文件顶层与根包记录的名称/版本一致，并校验当前 npm 主版本为 10。
- **依赖下载源与可选镜像（P2-04）**：根 `package-lock.json`（27 条）、`work/vendor/package-lock.json`（22 条）、`work/lab/package-lock.json`（139 条）、`work/esbuild-win/package-lock.json`（27 条）共 215 个包条目的 `resolved` 均使用默认源 `https://registry.npmjs.org/`，全部保留 `sha512-` `integrity`（未删除、未改写）。切换前在空缓存/元数据层面逐条核对默认源与 `https://registry.npmmirror.com/` 的版本与 `integrity`：430 次查询 0 不符，两源 tarball 路径与将写回的默认源地址一致（仅替换 `resolved` 主机名，188 处；其余字段零变化，无版本/来源变化）。
- 默认安装直接访问 `registry.npmjs.org`；国内镜像保留为可选配置，不写入仓库 `.npmrc`，安装时显式指定：`npm ci --no-audit --no-fund --registry=https://registry.npmmirror.com`（工具包同理：`cd work/vendor && npm ci --ignore-scripts --no-audit --no-fund --registry=https://registry.npmmirror.com`；`cd work/lab && npm ci --no-audit --no-fund --registry=https://registry.npmmirror.com`）。npm 10 会把锁文件中的 `registry.npmjs.org` 下载地址替换为所配镜像的实际下载域名（实测为 `cdn.npmmirror.com`），版本与 `integrity` 不变。`work/check_npm.mjs` 与 `work/check_licenses.py`（四份锁文件）静态校验 `resolved` 仅默认源且带 `sha512-` integrity。
- `Launcher/symlinks.json` 同步为新锁文件唯一 `.bin` 记录（`esbuild`）；`THIRD_PARTY_MANIFEST` 的 `build_tools.npm` 仅 `esbuild`、`lab_npm` 为 `node-llama-cpp`，静态资源上游包登记在各组件 `source_packages` 并由 `check_licenses.py` 对照 `work/vendor` 锁定版本校验；`test_licenses` 增负例后 15/15（含锁文件镜像 resolved 与缺 integrity 负例）。

## 验收

```bash
python work/check5.py        # 结构、旧版功能数据、资源清单、PDF/EPUB
python work/check_text.py    # 逐页核对 PDF 文本层正文行是否全部收录
python src/serve.py                              # 本地只读演示服务（127.0.0.1:18859，仅 GET/HEAD，不写文件）
python work/test24.py http://127.0.0.1:18859/   # Chromium 端到端：24 册、检索、现代解读、概念、地图、实验、书房、离线、笔记
python work/test_scope.py http://127.0.0.1:18859/  # 内容包启动验收：空库、单篇、无附加资料、旧续读失效、去掉 0-21 回归
python work/test_ai.py http://127.0.0.1:18859/     # 基础版 / AI 完整版能力、入口与模型提示回归
python work/test_model_integrity.py                # 仅本地有模型时：同长损坏、离线安装/重启、失败清理与修复重试实测（自起本地服务）
python work/test_privacy.py http://127.0.0.1:18859/  # 书房数据与隐私：说明面板、清除前导出、清离线/清书房边界、多标签页防回写、重开浏览器
python work/test_backup.py http://127.0.0.1:18859/    # 备份读取校验：往返/合并/撤销、旧版兼容、错误样本拒绝、超限、配额不足回滚
python work/check_licenses.py                         # 第三方组件与打包资源反向核对：逐文件摘要、通知文本、credits 引用与依赖归类
python work/test_licenses.py                          # 许可物料反向核对负例：缺通知、篡改、未登记 WASM/JS、credits/依赖漏项
python work/check_sources.py                          # 术语/对读来源元数据、数量、链接规则与 concepts 对应核对
python work/test_sources.py http://127.0.0.1:18859/     # 来源署名实测：网页三类术语与对读、core 离线断网、独立数据文件
python work/test_serve.py                              # 本地只读演示服务与公开脚本卫生（自起服务，不需要已启动站点）
# 或一并执行：bash src/verify.sh http://127.0.0.1:18859/
```

## 已知边界

- PDF 文本层对数学分式、根号、矩阵等特殊字形存在缺字或线性乱序；正文不做猜测性补写，以 `proof` 书页图为准。
- 现代资料卡、术语释义、主题延伸与对读资料是旧版附加内容，来源与年份见页面卡片；未逐篇专业审校，不能替代现行专业指引。
- 中医/医学等历史表述保留原貌，页面会给出阅读提醒；不能作为诊疗依据。
