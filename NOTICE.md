# 许可与权利边界说明（NOTICE）

记录时间：2026-12-15

## 1. 本项目自有部分（MIT）

- 本项目自行编写的代码与文档——包括 `src/` 下的构建与处理脚本、前端模块（`src/app.js`、`src/offline.js`、`src/records.js`、`src/graph.js`、`src/labs.js`、`src/sync.js`）、
  `Launcher/start.go`、验收/测试脚本以及本仓库中的说明文档——按根目录 [`LICENSE`](LICENSE) 的 **MIT License** 提供，
  版权归 BokiYBB（Copyright (c) 2026 BokiYBB）。
- MIT 许可仅覆盖上述有权授权的自有部分，**不覆盖**原书内容、附加编者资料或任何第三方资源；MIT 也不表示原书或第三方内容已获得公开再分发许可。

## 2. 不纳入 MIT 的内容

- **《十万个为什么》原书内容**：`data/` 中的 24 册底本 PDF、`site/books/*.pdf`、由 PDF 抽取/渲染的正文与书页图（`site/vol/`、`site/plates/`、`site/{0..23}/`）、
  `site/books/*.epub`，以及由原书派生的插图、摘录与文本索引。原书文字与插图版权归原权利人所有。
  重排底本来自 `woodywang/whybook-pdf`，本地 PDF 实际取自其 fork `BokiYBB/whybook-pdf` 的提交 `b3f1389`（24/24 逐字节校验一致）。
  项目所有者的公开决定与依据见 [`PUBLIC_SCOPE.md`](PUBLIC_SCOPE.md)、[`PROVENANCE.md`](PROVENANCE.md)；该决定不构成授权。
- **附加编者资料**：旧版 V9 的现代资料卡、主题延伸、对读资料、术语释义、旧版整理数据（`data/legacy/`、`data/*.txt` 等）。术语与对读数据文件自带来源元数据（`why1980-terms-v2` / `why1980-companion-v2`），具体分三类：
  - **中文维基百科派生内容**：`site/terms.json` 中 2,826 条术语释义，以及 `work/companion.json` 的 1,694 条（站点 `site/vol/*.json` 发布 1,303 条）对读节选，来自中文维基百科 2023-11 快照，经节选、简化、繁简转换等修改，按 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 提供；再分发需保留条目贡献者署名、源条目与贡献历史链接、快照与修改说明及相同方式共享许可。
  - **编辑释义**（本书编辑释义，项目整理）：61 条，来源于旧版 `data/concepts.txt`，经项目所有者确认（2026-12-17）按项目自有编辑内容以 **MIT** 提供，**不适用 CC BY-SA 4.0**；核查记录见 `PROVENANCE.md`。
  - **原文术语**：其余 3,435 个仅标注出现位置，不另写释义；其余资料卡与延伸阅读链接归各原作者/来源机构，引用与链接不构成再授权。详见 `PROVENANCE.md` 与 `python work/check_sources.py`。

## 3. 第三方组件、模型与打包资源（P1-09 逐项核对）

以下组件/资源保留各自许可，不纳入本项目 MIT 授权。逐文件物料表（路径、字节数、SHA-256、版本、上游来源、修改说明与通知文件）见根目录 [`THIRD_PARTY_MANIFEST.json`](THIRD_PARTY_MANIFEST.json) 与 [`THIRD_PARTY_MANIFEST.md`](THIRD_PARTY_MANIFEST.md)；随包许可文本集中在 `site/licenses/` 及已有通知文件。

| 组件/资源 | 版本 / 来源 | 许可 | 分发文件（摘要见物料表） | 随包通知文件 |
| --- | --- | --- | --- | --- |
| KaTeX | 0.19.1 / https://github.com/KaTeX/KaTeX | MIT | `site/katex.min.js`、`site/katex.min.css`、`site/fonts/KaTeX_*.woff2`（20 个） | `site/licenses/katex-LICENSE.txt` |
| pinyin-pro | 3.29.5 / https://github.com/zh-lx/pinyin-pro | MIT | `site/pinyin.js` | `site/pinyin-license.txt` |
| Wllama | 2.3.7 / https://github.com/ngxson/wllama | MIT | `site/ai/runtime.js`、`site/ai/wllama.wasm`（单线程） | `site/ai/LICENSE.txt` |
| llama.cpp / ggml | 随 Wllama 2.3.7 编译 / https://github.com/ggml-org/llama.cpp | MIT | 内嵌于 `site/ai/wllama.wasm`，无独立文件 | `site/licenses/llama.cpp-LICENSE.txt` |
| ONNX Runtime Web | 1.31.1 / https://github.com/microsoft/onnxruntime | MIT | `site/s/ort.wasm.min.js`、`site/s/ort-wasm-simd-threaded.js`、`.mjs`、`.wasm` | `site/licenses/onnxruntime-LICENSE.txt`、`site/licenses/onnxruntime-ThirdPartyNotices.txt` |
| BGE-small-zh-v1.5（BAAI；Xenova ONNX 量化） | BAAI bge-small-zh-v1.5 / Xenova | MIT | `work/model_quantized.onnx`、`work/tokenizer.json`、`site/s/encoder.onnx`、`site/s/tokens.json`、`site/s/passages.i8`、`site/s/doc.i8` | `site/licenses/bge-small-zh-v1.5-LICENSE.txt` |
| Qwen3-1.7B（Unsloth GGUF Q4_K_M） | Qwen/Qwen3-1.7B；unsloth/Qwen3-1.7B-GGUF | Apache-2.0 | `site/ai/reader.gguf`（仅 AI 完整版；Release `v2.0.1` 附件或本地放置） | `site/ai/QWEN-LICENSE.txt`、`site/licenses/qwen3-1.7b-NOTICE.txt` |
| LXGW WenKai（霞鹜文楷） | 1.530（2026-10-18）/ https://github.com/lxgw/LxgwWenKai | OFL-1.1 | `site/book.woff2`（4,522 字形子集）、`data/font.woff2`（859 字形构建输入子集） | `site/OFL.txt`、`data/OFL.txt` |
| Go 运行时 | 1.24.4 / https://go.dev/dl/go1.24.4/ | BSD-3-Clause | 六个 `Start-*` 启动器（由 `Launcher/start.go` 可复现构建） | `Launcher/Go-LICENSE.txt`、`site/licenses/go-LICENSE.txt` |

- **仅构建期工具（未随最终分发包分发代码或二进制）**：`esbuild` 0.28.2（根 `package.json` 唯一直接依赖，仅打包 `site/app.js`）；静态资源上游包 `katex` 0.19.1、`pinyin-pro` 3.29.5、`@wllama/wllama` 2.3.7、`onnxruntime-web` 1.31.1 声明在独立工具包 `work/vendor/`（根 `npm ci` 不安装；仅用于按锁定版本重新生成现存分发文件，映射与脚本见 `work/vendor/README.md`、`work/vendor/sync.mjs`）；独立实验工具包 `work/lab/` 声明的 `node-llama-cpp` 3.22.3（根 `package.json` 不安装；平台原生包 `@node-llama-cpp/*` 由上游 `optionalDependencies` 按平台选择，不随主包安装、不参与构建与验收）；`Launcher/build-deps.txt` 所列 Python 构建与验收依赖（PyMuPDF、numpy、onnxruntime、tokenizers、fonttools、playwright 等）。完整版本与许可见物料表 `build_tools` 与各组件 `source_packages`。原根依赖中无引用的 `fflate`、`lunr`、`qrcode`（仅旧版归档实验使用）已移除。
- **核对方式**：`python work/check_licenses.py` 从仓库跟踪文件或 `--root` 解压包目录反向枚举，校验每个第三方文件的大小与 SHA-256、通知文件存在性与预期文本标记、`site/credits.txt` 对组件与通知的引用，以及 `package.json`/`package-lock.json`/`Launcher/build-deps.txt` 依赖归类；发现未登记脚本、字体、WASM、权重或原生组件即失败。该检查已接入 `src/verify.sh`。
- **未分发/已移除项**：原 `site/credits.txt` 中的 `BGE-reranker-base` 未随最终分发包分发，已移除；本次核对未发现仍需移除的权利不明分发组件。字体子集与 ORT 加载路径修改、Qwen GGUF 量化转换均已在物料表修改说明与随包通知中注明。
- 本核对仅依据上游许可文本、模型卡元数据与包内通知，不构成法律定性；原书与附加编者资料的权利边界仍见第 2 节、`PROVENANCE.md` 与 `PUBLIC_SCOPE.md`（P0-01 未闭环）。
