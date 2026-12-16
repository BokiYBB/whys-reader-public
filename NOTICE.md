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
- **附加编者资料**：旧版 V9 的现代资料卡、主题延伸、对读资料、术语释义、旧版整理数据（`data/legacy/`、`data/*.txt` 等）。
  其中术语释义部分节选自中文维基百科 2023-11 快照，按 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 提供，再分发时需保留署名与相同方式共享说明；
  其余资料归各原作者/来源机构，引用与链接不构成再授权。详见 `PROVENANCE.md`。

## 3. 第三方组件与资源

以下组件/资源保留各自许可，不纳入本项目 MIT 授权；具体条款以随附许可文本或上游发布为准：

| 组件/资源 | 许可 | 现有许可文本 / 说明 |
| --- | --- | --- |
| 霞鹜文楷等字体资源 | SIL Open Font License 1.1 | `data/OFL.txt`、`site/OFL.txt` |
| pinyin-pro | MIT | `site/pinyin-license.txt` |
| KaTeX | MIT | `site/credits.txt` |
| Wllama | MIT | `site/ai/LICENSE.txt`、`site/credits.txt` |
| Qwen3-1.7B | Apache-2.0 | `site/ai/QWEN-LICENSE.txt`、`site/credits.txt` |
| BGE-small-zh-v1.5 / ONNX weights | MIT / 上游仓库许可 | `site/credits.txt` 与对应 Hugging Face 仓库 |
| onnxruntime-web / ONNX Runtime | MIT | `site/credits.txt` 及上游发行说明 |
| Go（启动器构建工具链） | BSD-3-Clause | `Launcher/Go-LICENSE.txt` |
| 其余 npm 依赖（esbuild、fflate、lunr、qrcode、node-llama-cpp 等） | 各自包许可（以包内 LICENSE 为准） | `package-lock.json` 与各包发布物 |

> 完整第三方组件、模型与打包资源的逐文件许可审计在后续审查项进行；本 NOTICE 用于明确许可边界并指向现有许可文本，不改变第三方原有许可条件。
