# 构建输入清单（BUILD_INPUTS）

记录时间：2026-12-16

本清单列出 `src/build.sh` 与验收脚本实际读取的 `work/` 文件。除这些文件外，`work/` 下的中间结果均由脚本生成，已在 `.gitignore` 中忽略，不进入版本控制；`__pycache__/`、`*.pyc`、`*.pid`、`*.run`、`*.final`、`*.live8` 等缓存与临时产物同样不入库。

## `work/` 下的必需输入

- `work/model_quantized.onnx`（24,010,842 字节，SHA-256 `15b717c382bcb518ba457b93ea6850ede7f4f1cd8937454aa06972366cd19bcc`）
  BGE-small-zh-v1.5 的 ONNX 量化权重（BAAI / Xenova，MIT；许可依据与通知见 `site/credits.txt`、`site/licenses/bge-small-zh-v1.5-LICENSE.txt`、`THIRD_PARTY_MANIFEST.md`）。`src/vectors.py` 与 `src/passages.py` 读取；`src/passages.py` 在生成段落向量前强制比对摘要。
- `work/tokenizer.json`（439,125 字节，SHA-256 `48cea5d44424912a6fd1ea647bf4fe50b55ab8b1e5879c3275f80e339e8fae26`）
  与上述模型配套的分词器（BGE-small-zh-v1.5，MIT，通知同模型）。`src/vectors.py`、`src/assemble.py` 读取；`src/passages.py` 强制比对摘要。
- `work/companion.json`（296,238 字节，SHA-256 `eedaf06651ee2f404e34fcacee0d9eda4dc15c613e77bb4ab0af02290ea6a1ea`）
  旧版编者资料中的对读原句数据（附加资料，不改变 PDF 正文），`why1980-companion-v2` 自带维基来源/快照/修改/许可元数据与每条第 4 项条目 ID。`src/catalog.py` 读取；权利边界见 `NOTICE.md`、`PROVENANCE.md`。
- `work/passage-lock.json`（155 字节，SHA-256 `7d1c27472e88c444e6d4863c12db5fe422e731d5a4d1759a020265d1f1ecf3c3`）
  段落向量的输入/输出摘要基准，`src/passages.py` 读取并据此校验同输入产生同向量；缺失时会被重新生成，从而失去比对基准。

## 验收脚本与构建工具

- `work/check5.py`：结构、旧版功能数据、资源清单、PDF/EPUB 校验。
- `work/check_text.py`：逐页对照 PDF 文本层正文覆盖情况。
- `work/test24.py`：Chromium 端到端验收（需按 README「Python 环境与浏览器准备（P2-05）」在独立虚拟环境安装 `Launcher/build-deps.txt` 并执行 `python -m playwright install chromium`，使用 Playwright 默认 Chromium 1259）。
- `work/test_scope.py`：内容包启动验收（空库、单篇、无附加资料、旧续读失效回归）。
- `work/test_model_integrity.py`：模型完整性实测（本地可切换故障服务 + Chromium；真实 1.06GB 模型、同长损坏、离线安装/重启/修复重试；需本地有模型）。
- `work/test_privacy.py`：本机书房数据与隐私验收（持久化 Chromium 配置；虚构笔记/草稿/冲突副本/快照的说明面板、清除前导出、清离线与清书房边界、多标签页防回写、重开浏览器、旧版无令牌数据迁移与旧令牌丢弃）。
- `work/test_backup.py`：备份读取校验验收（正常往返/合并/撤销、旧版 v1 兼容、错误类型与缺失引用、错误口令/密文篡改、信封错误、文件与 WebDAV 超限、配额不足与快照写入失败回滚）。
- `work/check_licenses.py`：第三方组件与打包资源物料核对（反向枚举最终包/解压目录的脚本、字体、WASM、权重与原生组件，对照 `THIRD_PARTY_MANIFEST.json` 校验逐文件摘要、通知文本、`site/credits.txt` 引用与依赖归类；`--write` 刷新物料表；已接入 `src/verify.sh`）。
- `work/test_licenses.py`：许可物料反向核对测试（解压包目录正例、AI 版缺模型、缺通知、篡改文件、未登记 WASM/JS、credits 漏列、未归类依赖、实验/静态资源工具包版本与依赖、锁文件 resolved 指向镜像、锁条目缺 integrity 等负例，15/15；已接入 `src/verify.sh`）。
- `work/check_sources.py`：术语词典与对读资料来源核对（仅标准库，仓库或 `--root` 独立包目录模式）：全量校验 `why1980-terms-v2` / `why1980-companion-v2` 元数据、来源类型与数量、链接生成规则、`editorial` 与 `data/concepts.txt` 对应、`site/vol/*.json` 对读条目 ID 及文档标记；已接入 `src/verify.sh`。
- `work/test_sources.py`：来源署名实测（Playwright + core 离线包断网重载；网页三类术语与对读、关于页许可区分、独立数据文件与 `--root` 正负例；已接入 `src/verify.sh`）。
- `work/test_serve.py`：本地只读演示服务与公开脚本卫生检查（仅标准库；启动 `src/serve.py` 验证首页/资源清单、404/405、目录不列出、路径遍历拒绝与 `site/` 无写入；核对跟踪集合不含部署与旧实验脚本、脚本与文档不含禁用沙箱参数与内部地址；已接入 `src/verify.sh`）。
- `work/check_npm.mjs`：根 Node 依赖安装、包元数据、默认源与打包核对（`npm ci` 后在仓库根运行，仅 Node 标准库 + 已安装 esbuild，13 项：根 `package.json` 直接依赖仅 esbuild、锁文件不含实验/静态资源上游/未用依赖、根锁文件 `resolved` 仅默认源 `registry.npmjs.org` 且均带 `sha512-` integrity、`package.json` 与锁文件顶层及 `packages[""]` 根包记录的名称/版本一致、当前 npm 主版本为 10、`node_modules` 顶层只有 `esbuild` 与 `@esbuild`、仅当前平台 `@esbuild` 包、esbuild 版本与锁一致、按 `src/build.sh` 参数重新打包 `src/app.js` 与 `site/app.js` 逐字节一致；四平台 CI `.github/workflows/frontend-npm.yml` 先安装 `npm@10` 后调用）。
- `work/vendor/package.json`、`work/vendor/package-lock.json`、`work/vendor/sync.mjs`、`work/vendor/README.md`：预打包第三方静态资源再生成工具包（精确锁定 `katex` 0.19.1、`pinyin-pro` 3.29.5、`@wllama/wllama` 2.3.7、`onnxruntime-web` 1.31.1，锁文件 22 个包；根 `package.json` 不安装；`sync.mjs` 仅用 Node 标准库按映射重新生成/核对 `site/` 29 个样式/运行时/字体/WASM 文件，`--out <目录>` 可向空目录生成验证重新产出）；映射与说明见 `work/vendor/README.md`（可选国内镜像加 `--registry=https://registry.npmmirror.com`），公开库 `frontend-npm.yml` 的 `vendor-assets` job 调用。
- `work/esbuild-win/package.json`、`work/esbuild-win/package-lock.json`：锁定前端打包工具 esbuild 0.28.2。`src/build.sh` 优先使用 `work/esbuild-win/node_modules/.bin/esbuild`，否则使用根目录 `node_modules/.bin/esbuild`。
- `work/lab/package.json`、`work/lab/package-lock.json`：独立实验工具包（只声明 `node-llama-cpp` 3.22.3，平台原生包由上游按系统/架构选择；根 `package.json`/锁文件不包含、不参与构建与验收；仅在需要旧实验时 `cd work/lab && npm ci`，可选国内镜像加 `--registry=https://registry.npmmirror.com`），说明见 `work/lab/README.md`。

## 由构建生成、不入库的 `work/` 中间结果

`src/extract.py`、`src/vectors.py`、`src/catalog.py` 会依次生成 `work/articles.json`、`work/vec.npy`、`work/title.npy`、`work/summary.json`、`work/full.json`、`work/compare_count.json` 等文件（以及旧研究流程遗留的 `work/sentences.json` 等）。它们可由 `data/` 中的 24 册 PDF 与上述输入重新生成；仓库不跟踪这些文件。

站点产物（`site/` 下的 JSON、图像、PDF/EPUB 等）由构建写入并作为分发内容单独跟踪；构建输入不包含私有工作目录中的任何其它缓存。

## `work/` 之外的构建输入

- `data/`：24 册底本 PDF、`meta.json`、`legacy/` 旧版功能资料（`data/legacy/terms14.json` 为 `why1980-terms-v2`，含 2,826 条维基释义与 61 条编辑释义的来源类型与条目 ID；`data/concepts.txt` 为 63 行旧版编辑释义源，61 条进入术语库、2 条未进入）；`data/font.woff2` 与 `data/OFL.txt` 为 LXGW WenKai 1.530 的构建输入子集与 OFL 1.1 许可文本（分发说明见 `THIRD_PARTY_MANIFEST.md`）。
- `src/`：抽取、向量、编目、装配、段落检索、渲染、导出、打包与资源清单脚本，以及前端模块与 `math-proof.json`。
- `package.json`、`package-lock.json`：根 Node 依赖与包元数据（仅 `esbuild` 0.28.2 构建打包工具，锁文件 27 个包；名称 `bangbang-reader-v2`、版本 `2.0.1`，`package.json`、锁文件顶层与 `packages[""]` 根包记录三处一致，`lockfileVersion` 3，npm 主版本固定 10；四份锁文件 `resolved` 均指向默认源 `https://registry.npmjs.org/`，国内镜像为可选 `--registry=https://registry.npmmirror.com` 安装参数，不写入仓库 `.npmrc`）；静态资源上游包在 `work/vendor/`、实验工具在 `work/lab/`；哪些依赖/工具对应哪些分发文件，见 `THIRD_PARTY_MANIFEST.md` 的组件、`source_packages` 与 `build_tools`。
- `Launcher/`：Go 启动器源码 `start.go` 与可复现构建输入/记录（`build.py`、`launcher-build.json`，固定 Go 1.24.4，`CGO_ENABLED=0`、`-trimpath`、`-ldflags="-s -w"`；见 README 与 `Launcher/BUILD_RECORD.md`）。Go 工具链不随仓库分发：`python Launcher/build.py check` 无需 Go，重建启动器时需自备 Go 1.24.4。
- `Launcher/build-deps.txt`：Python 3.13.14 构建与浏览器验收的固定依赖（31 个直接+传递包；独立虚拟环境中 `python -m pip install -r Launcher/build-deps.txt` 安装，浏览器执行 `python -m playwright install chromium` 安装匹配 Chromium 1259/headless shell；完整步骤见 README「Python 环境与浏览器准备（P2-05）」）。

可选 AI 模型 `site/ai/reader.gguf` 不属于 `work/` 构建输入：不放入时 `src/assets.py` 生成基础版资源清单（不含 `ai` 组）；放入后运行 `python src/assets.py --edition ai` 生成 AI 完整版清单（必需 `site/ai/` 下的 `answer.js`、`integrity.js`、`runtime.js`、`wllama.wasm`、`reader.gguf` 与两个许可文件），并同步更新 `Launcher/project.sha256` 与重启启动器。`checks.json` 对包括模型在内的全部文件记录实际大小与 SHA-256（Release `v2.0.1` 附件模型为 1,107,409,472 字节、`b139949c5bd74937ad8ed8c8cf3d9ffb1e99c866c823204dc42c0d91fa181897`）；离线缓存与直接加载共用该摘要校验，总清单 `Launcher/project.sha256` 不收录未入库的模型文件本身。

Python 3.13.14 与 Node 运行环境固定方式见 README「Python 环境与浏览器准备（P2-05）」及 `Launcher/build-deps.txt`；模型从零准备流程另行说明；本清单只界定随仓库跟踪的文件输入。第三方组件、模型与打包资源的逐文件许可物料表见 `THIRD_PARTY_MANIFEST.json` / `THIRD_PARTY_MANIFEST.md`，可用 `python work/check_licenses.py` 核对。
