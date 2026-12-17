# 底本来源与校验记录（PROVENANCE）

记录时间：2026-12-15

## PDF 底本

- 书本 / 重排底本仓库（原出处）：[woodywang/whybook-pdf](https://github.com/woodywang/whybook-pdf)
- 本地 PDF 实际取得仓库：[BokiYBB/whybook-pdf](https://github.com/BokiYBB/whybook-pdf)（上述仓库的 fork）
- 校验提交：`main` @ `b3f138955e6be3f5e39ddcd47abbcd039bb02b0f`（2026-10-29，"植物3 重发：018 标题更正（无「呢」）"）
- 仓库关系：`BokiYBB/whybook-pdf` 是 `woodywang/whybook-pdf` 的 fork；校验时 fork 与上游 `main` 完全一致（ahead 0 / behind 0）。
- 校验方法：读取上述提交的 Git tree，对 `data/` 中 24 册 PDF 逐个计算 Git blob SHA-1 并比对文件字节数。
- 结果：**24 / 24 一致**（文件名、字节数、Git blob SHA-1 全部相同）。本地 PDF 未被重新保存或改写。

| 册 | 本地文件 | 仓库内路径 | 字节数 | Git blob SHA-1 | 结果 |
| --- | --- | --- | ---: | --- | --- |
| 动物1 | `data/动物1.pdf` | `动物1/十万个为什么-动物1.pdf` | 42,829,734 | `265b835796d4ecd1111ce867dc70b1a5e18a7172` | 一致 |
| 动物2 | `data/动物2.pdf` | `动物2/十万个为什么-动物2.pdf` | 27,448,412 | `4a02ef6819d2533fe05aeb2d43de1ffb3be34b34` | 一致 |
| 植物1 | `data/植物1.pdf` | `植物1/十万个为什么-植物1.pdf` | 26,889,635 | `4be825fb99f73b7648ccd9ecf9baaa7cc3ece86a` | 一致 |
| 植物2 | `data/植物2.pdf` | `植物2/十万个为什么-植物2.pdf` | 23,048,692 | `849d57a1f5f955edf7b11fa10b2bed294884feb3` | 一致 |
| 物理1 | `data/物理1.pdf` | `物理1/十万个为什么-物理1.pdf` | 20,017,430 | `016a87cb4f9ecd2f9f802f9a0286b73c3253aa21` | 一致 |
| 物理2 | `data/物理2.pdf` | `物理2/十万个为什么-物理2.pdf` | 15,303,816 | `4c2b3ad43380bbf64f7576981bf9881e94b5bb25` | 一致 |
| 化学1 | `data/化学1.pdf` | `化学1/十万个为什么-化学1.pdf` | 14,032,682 | `068ec405453583361f7bf6101ec62bf400749414` | 一致 |
| 化学2 | `data/化学2.pdf` | `化学2/十万个为什么-化学2.pdf` | 13,469,932 | `bf13e9d8199b56b1482c16a07ceed536432a9acb` | 一致 |
| 医学1 | `data/医学1.pdf` | `医学1/十万个为什么-医学1.pdf` | 13,018,740 | `cd7afe176195168e89f4d8b740c09f963f60d5c9` | 一致 |
| 医学2 | `data/医学2.pdf` | `医学2/十万个为什么-医学2.pdf` | 14,611,599 | `650b71f8440824a630548c51ac46e5c1baa6a2f3` | 一致 |
| 数学1 | `data/数学1.pdf` | `数学1/十万个为什么-数学1.pdf` | 11,943,946 | `2e449e34cda136a99bff7de55d71879068b1a050` | 一致 |
| 天文1 | `data/天文1.pdf` | `天文1/十万个为什么-天文1.pdf` | 36,328,940 | `79fbe2188fdbfc6064742c6f54f9818812894648` | 一致 |
| 气象1 | `data/气象1.pdf` | `气象1/十万个为什么-气象1.pdf` | 22,469,191 | `46950b82146fe731d72dc5b80d4c11c77302abd7` | 一致 |
| 地学1 | `data/地学1.pdf` | `地学1/十万个为什么-地学1.pdf` | 43,678,661 | `e8a2280bcda5b6a671dbc0e6a19156a7fb03d189` | 一致 |
| 数学2 | `data/数学2.pdf` | `数学2/十万个为什么-数学2.pdf` | 20,448,659 | `980a733b4b92cda51c02e8a5c0280ed46b811170` | 一致 |
| 物理3 | `data/物理3.pdf` | `物理3/十万个为什么-物理3.pdf` | 10,949,775 | `9cdfcef1cb92d00eed9b165eebdd8645432adfa8` | 一致 |
| 化学3 | `data/化学3.pdf` | `化学3/十万个为什么-化学3.pdf` | 17,487,576 | `63a853eec17b397e9e476f68c1ba44cd7dc9610d` | 一致 |
| 天文2 | `data/天文2.pdf` | `天文2/十万个为什么-天文2.pdf` | 34,679,188 | `6f20dd7ddf7e1e2d07862c1d7208cb4f433f6e11` | 一致 |
| 气象2 | `data/气象2.pdf` | `气象2/十万个为什么-气象2.pdf` | 9,388,222 | `d879c596894e50b393d6c8d513185726a2ce92eb` | 一致 |
| 地学2 | `data/地学2.pdf` | `地学2/十万个为什么-地学2.pdf` | 24,124,501 | `e45aeec6dad214b49c3d0f99526d869635c6be02` | 一致 |
| 动物3 | `data/动物3.pdf` | `动物3/十万个为什么-动物3.pdf` | 18,625,416 | `f7f0b08f2e0271bbad2ac7bdea19a98337b1747f` | 一致 |
| 植物3 | `data/植物3.pdf` | `植物3/十万个为什么-植物3.pdf` | 18,392,688 | `700f650a7c12edb6d01c10b6367ccc96276df3fd` | 一致 |
| 医学3 | `data/医学3.pdf` | `医学3/十万个为什么-医学3.pdf` | 10,067,371 | `b2f19830bf5fba279e02001bdaf978244d68833a` | 一致 |
| 医学4 | `data/医学4.pdf` | `医学4/十万个为什么-医学4.pdf` | 13,062,448 | `698eb0b50e9ce4eedf59a39d4c9e1c725dc89353` | 一致 |

## 权利与公开前注意事项

- `BokiYBB/whybook-pdf` 目前**没有声明开源/自由再分发许可证**；该仓库是 `woodywang/whybook-pdf` 的分支。
- 重排本来自少年儿童出版社《十万个为什么》1980 年正编 14 册与 1992 年续编 10 册扫描本，原书文字与插图版权归原权利人所有。公开仓库/站点（含全文、插图、书页图、可下载 PDF/EPUB）不等于已获得版权授权；公开由项目所有者决定并自担风险（见下）。
- 本项目新增的界面代码、构建脚本与整理工作不改变原书与重排本的权利归属；未对原书内容授予任何再分发许可。自有代码与文档按根目录 [`LICENSE`](LICENSE)（MIT）授权，不涵盖原书内容、附加资料或第三方资源，详见 [`NOTICE.md`](NOTICE.md)。
- 公开决策（2026-12-15）：项目所有者确认**无书面授权但仍坚持公开全量 24 册**，公开仓库名为 `whys-reader-public`，风险自担；本记录如实说明“未见授权文件”，不表示已获授权。详见 `PUBLIC_SCOPE.md`。

## 附加资料（非 PDF 正文）与维基派生内容许可（P1-10）

- 旧版 V9 的现代资料卡、主题延伸、对读资料、术语释义属于附加资料，不属于 1980/1992 原书正文。
- 术语词典与对读资料的主数据文件自带来源元数据：`data/legacy/terms14.json`、`site/terms.json`（`why1980-terms-v2`，每条 `[释义, 条目ID, 出现篇目, 相关表述, 来源类型]`）与 `work/companion.json`（`why1980-companion-v2`，每条 `[段落, 词, 节选, 条目ID]`）；`site/vol/*.json` 的 `compare` 对读条目同步带条目 ID。全量字段、数量、链接生成规则与 `data/concepts.txt` 对应关系由 `python work/check_sources.py` 核对（独立包用 `--root`）。
- **中文维基百科派生内容（`wikipedia`）**：2,826 条术语释义与 1,226 篇 1,694 条对读节选（发布到站点为 983 篇 1,303 条），节选自中文维基百科 2023-11 快照（`datasets/wikimedia/wikipedia` 的 `20231101.zh`，https://huggingface.co/datasets/wikimedia/wikipedia ）。来源条目链接生成规则为 `https://zh.wikipedia.org/?curid=<条目ID>`，贡献历史链接为 `https://zh.wikipedia.org/w/index.php?curid=<条目ID>&action=history`。修改说明：释义经节选、简化与繁体转简体；对读节选经节选、繁体转简体与标点清理（去除 `（）`/`()`，`牠`→`它`）。许可：CC BY-SA 4.0（https://creativecommons.org/licenses/by-sa/4.0/），署名中文维基百科条目贡献者；公开再分发需保留该署名、版本/修改说明与许可链接。
- **编辑释义（`editorial`）与来源核查**：61 条无维基条目 ID 的释义逐字来自旧版 V9 整理资料 `data/concepts.txt`（该文件 63 行，另 2 条 `电磁感应`、`生物多样性` 未进入当前术语库，仅保留在源数据与构建输入中）。旧版记录只说明“部分释义节选自维基”，没有这 61 条的生成记录；不能仅凭缺条目 ID 判为原创。2026-12-17 另行与中文维基百科现行引言核对：61 个词中 39 个有同名条目、24 个没有直接同名条目，未发现整句照搬（最长公共子串不超过 7 字）。经项目所有者确认（2026-12-17），按项目自有编辑释义处理，以 MIT 提供，不适用 CC BY-SA 4.0。该核对只说明现有证据，不等同于法律定性。
- **原文术语（`occurrence`）**：其余 3,435 个术语仅标注出现位置，不另写释义，不涉及维基释义许可。
- 界面署名：概念弹窗、识字卡、知识地图、问答/段落概念、概念列表与对读块均标注来源类型；维基条目附源条目与贡献历史链接、2023-11 快照、修改说明与 CC BY-SA 4.0；编辑释义标注“本书编辑释义（项目整理）· MIT · 不适用 CC BY-SA 4.0”。关于页与 `site/credits.txt` 同步区分两类范围。离线数据与独立包数据文件保留同一元数据（`work/test_sources.py`）。
- 其余资料卡与延伸阅读链接到相应机构网站，权利归各机构/原作者；引用与链接不构成对其内容的再授权。

## 第三方资源来源与修改记录（P1-09）

逐文件物料表见根目录 `THIRD_PARTY_MANIFEST.json` / `THIRD_PARTY_MANIFEST.md`，核对脚本 `work/check_licenses.py`；随包许可文本见 `site/licenses/`、`site/ai/LICENSE.txt`、`site/ai/QWEN-LICENSE.txt`、`site/OFL.txt`、`site/pinyin-license.txt`、`Launcher/Go-LICENSE.txt`。

- **字体（LXGW WenKai 1.530）**：`site/book.woff2` 与 `data/font.woff2` 的内部 name 表显示 LXGW WenKai Version 1.530（2026-10-18）及 SIL OFL 1.1 声明；分别子集化为 4,522 / 859 字形并转为 WOFF2，仅作网页字体分发（`@font-face`），未提供可安装桌面字体；按上游保留字体名与附加许可分发，许可文本 `site/OFL.txt`、`data/OFL.txt` 与上游一致。
- **BGE-small-zh-v1.5**：上游模型卡声明 `license: mit` 并注明 FlagEmbedding is licensed under the MIT License；`Xenova/bge-small-zh-v1.5` 为其 ONNX 权重转换（base_model: BAAI/bge-small-zh-v1.5）。`work/model_quantized.onnx` 与 `site/s/encoder.onnx` 逐字节一致（SHA-256 `15b717c3…`）；`site/s/tokens.json` 为分词映射派生，`site/s/passages.i8`、`site/s/doc.i8` 为使用该模型/分词器生成的向量索引派生数据；许可文本 `site/licenses/bge-small-zh-v1.5-LICENSE.txt`。
- **Qwen3-1.7B GGUF**：`site/ai/reader.gguf` 的 GGUF 元数据为 `general.name=Qwen3-1.7B`、`general.quantized_by=Unsloth`、`general.repo_url=https://huggingface.co/unsloth`、`general.file_type=15`（Q4_K_M）、`general.quantization_version=2`；属 Unsloth 量化转换版本（非原始 BF16 权重）。许可 Apache-2.0（`site/ai/QWEN-LICENSE.txt` 与 Qwen/Qwen3-1.7B 上游 LICENSE 逐字节一致）；来源与修改声明见 `site/licenses/qwen3-1.7b-NOTICE.txt`。该文件不入库，仅作为 Release `v2.0.1` 附件或在本地 AI 完整版放置。
- **ONNX Runtime Web 1.31.1**：`site/s/ort-wasm-simd-threaded.wasm` 与 npm 包一致；`site/s/ort-wasm-simd-threaded.mjs` 与 npm `.mjs` 一致，`.js` 为同内容扩展名副本；`site/s/ort.wasm.min.js` 仅在 npm `dist/ort.wasm.min.js` 上把 WASM 文件名 `.mjs` 改为 `.js`（其余字节一致）。npm 包未附 LICENSE，已从官方 v1.31.1 标签补充 `site/licenses/onnxruntime-LICENSE.txt`、`site/licenses/onnxruntime-ThirdPartyNotices.txt`。
- **Wllama 2.3.7 / llama.cpp**：`site/ai/runtime.js` 与 npm `esm/index.js` 一致，`site/ai/wllama.wasm` 与 npm `esm/single-thread/wllama.wasm` 一致；Wllama 以上游 llama.cpp 子模块编译 WASM（MIT，ggml authors），许可文本 `site/licenses/llama.cpp-LICENSE.txt` 取自 ggml-org/llama.cpp 提交 `26c4f74c721af944961d61e71f27a9ad41021027`（2026-12-17）。
- **KaTeX 0.19.1 / pinyin-pro 3.29.5**：`site/katex.min.js`、`site/katex.min.css`、`site/fonts/KaTeX_*.woff2` 与 npm katex@0.19.1 一致；`site/pinyin.js` 与 npm pinyin-pro@3.29.5 的 `dist/index.js` 一致。
- **Go 1.24.4 启动器**：`Launcher/start.go` 由 Go 1.24.4 固定参数可复现构建（见 `Launcher/BUILD_RECORD.md`）；二进制内嵌 Go 标准库及随 Go 1.24.4 的 `golang.org/x/{crypto,net,sys,text}` vendored 包；`Launcher/Go-LICENSE.txt` 与 Go 官方 LICENSE 一致，另有副本 `site/licenses/go-LICENSE.txt`。
