# 第三方组件与打包资源物料表（THIRD_PARTY_MANIFEST）

核对日期：2026-12-17

本表按最终分发包反向枚举生成：覆盖随包分发的第三方代码、字体、WASM、模型权重、原生组件与通知文件，并单列仅构建期工具、自有代码与内容分类。原书内容与附加编者资料的权利边界见 NOTICE.md、PROVENANCE.md、PUBLIC_SCOPE.md，不属于第三方开源软件许可范围。

本文件与同目录 `THIRD_PARTY_MANIFEST.json` 由 `work/check_licenses.py --write` 生成或刷新；逐文件摘要以 JSON 为准。

## 分发组件总表

| 组件 | 版本 | 许可 | 版权/归属 | 修改说明 | 通知文件 |
| --- | --- | --- | --- | --- | --- |
| KaTeX (`katex`) | 0.19.1 | MIT | Copyright (c) 2013-2020 Khan Academy and other contributors | 无；site/katex.min.js、site/katex.min.css 与 npm dist 文件一致；20 个 KaTeX_*.woff2 字体随包分发。 | `site/licenses/katex-LICENSE.txt` |
| pinyin-pro (`pinyin-pro`) | 3.29.5 | MIT | Copyright (c) 2022-present zh-lx | 无；site/pinyin.js 与 npm pinyin-pro@3.29.5 的 dist/index.js 逐字节一致。 | `site/pinyin-license.txt` |
| Wllama (`wllama`) | 2.3.7 | MIT | Copyright (c) 2024 Xuan Son NGUYEN | 无；runtime.js 与 npm esm/index.js 一致，wllama.wasm 与 npm esm/single-thread/wllama.wasm 一致；WASM 内含 llama.cpp/ggml 代码（见 llama.cpp 组件）。 | `site/ai/LICENSE.txt` |
| llama.cpp / ggml (`llama.cpp`) | bundled in Wllama 2.3.7 | MIT | Copyright (c) 2023-2026 The ggml authors | 随 Wllama 2.3.7 编译进 site/ai/wllama.wasm，无独立分发文件。 | `site/licenses/llama.cpp-LICENSE.txt` |
| ONNX Runtime Web (`onnxruntime-web`) | 1.31.1 | MIT | Copyright (c) Microsoft Corporation | site/s/ort.wasm.min.js 基于 npm dist/ort.wasm.min.js，仅把加载的 WASM 文件名 ort-wasm-simd-threaded.mjs 改为 ort-wasm-simd-threaded.js（其余字节一致）；site/s/ort-wasm-simd-threaded.js 是 npm 同名 .mjs 文件的 .js 扩展名副本；.mjs 与 .wasm 与 npm 文件一致。 | `site/licenses/onnxruntime-LICENSE.txt`<br>`site/licenses/onnxruntime-ThirdPartyNotices.txt` |
| BGE-small-zh-v1.5 (`bge-small-zh-v1.5`) | BAAI bge-small-zh-v1.5 / Xenova ONNX 量化权重 | MIT | BAAI / FlagEmbedding（MIT License，Copyright (c) 2022 staoxiao；上游模型卡声明 license: mit） | work/model_quantized.onnx 为 BGE-small-zh-v1.5 的 ONNX 量化权重（与 site/s/encoder.onnx 逐字节一致）；site/s/tokens.json 为分词器派生的字符映射；site/s/passages.i8、site/s/doc.i8 为使用该模型/分词器生成的向量索引派生数据。 | `site/licenses/bge-small-zh-v1.5-LICENSE.txt` |
| Qwen3-1.7B (`qwen3-1.7b`) | Qwen3-1.7B GGUF Q4_K_M（Unsloth 量化） | Apache-2.0 | Copyright 2024 Alibaba Cloud | site/ai/reader.gguf 为 Qwen3-1.7B 的 GGUF 量化转换版本（非原始 BF16 权重），由 Unsloth 量化；来源与修改声明见 site/licenses/qwen3-1.7b-NOTICE.txt。该文件仅随 AI 完整版（私有 Release v2.0.1 附件或本地放置）分发。 | `site/ai/QWEN-LICENSE.txt`<br>`site/licenses/qwen3-1.7b-NOTICE.txt` |
| LXGW WenKai（霞鹜文楷） (`lxgw-wenkai`) | 1.530（2026-10-18） | OFL-1.1 | Copyright 2021-2026 LXGW（保留名称 霞鹜/霞鶩/落霞孤鹜/落霞孤鶩/LXGW）；Copyright 2020 The Klee Project Authors | 子集化并转换为 WOFF2 仅作网页字体分发：site/book.woff2 含 4,522 字形供 @font-face 使用，data/font.woff2 含 859 字形（构建输入）。未提供可安装桌面字体；按上游 OFL 附加许可保留名称。 | `site/OFL.txt`<br>`data/OFL.txt` |
| Go 1.24.4 运行时 (`go`) | go1.24.4 | BSD-3-Clause | Copyright 2009 The Go Authors | 无源码修改；按 GOOS/GOARCH 交叉编译为六个独立启动器二进制；内嵌 Go 标准库及随 Go 1.24.4 分发的 golang.org/x/{crypto,net,sys,text} vendored 包。 | `Launcher/Go-LICENSE.txt`<br>`site/licenses/go-LICENSE.txt` |

## 逐文件清单

### KaTeX（katex）

- 上游：https://github.com/KaTeX/KaTeX
- 许可依据：npm katex@0.19.1（node_modules/katex/LICENSE；package-lock.json 锁定版本），dist 文件与本仓库逐字节一致。
- 修改说明：无；site/katex.min.js、site/katex.min.css 与 npm dist 文件一致；20 个 KaTeX_*.woff2 字体随包分发。

| 文件 | 字节数 | SHA-256 | 角色/说明 | 分发要求 |
| --- | ---: | --- | --- | --- |
| `site/katex.min.js` | 273081 | `fa140498b8cfc8302cbe5e7cb1bdbc1f952bc38b3fa258ede09e73edbf9a74bc` | runtime JS（与 npm katex@0.19.1 一致） | 必须 |
| `site/katex.min.css` | 24793 | `00e0b094171b07f58422075f469b4feac2b2f7bce1aeec943c08da4d697f4dcf` | 样式（与 npm katex@0.19.1 一致） | 必须 |
| `site/fonts/KaTeX_AMS-Regular.woff2` | 28076 | `0cdd387c9590a1a9f9794560022dbb59654a7d86f187aa0c81495ad42d3a7308` | KaTeX 数学字体（与 npm katex@0.19.1 一致） | 必须 |
| `site/fonts/KaTeX_Caligraphic-Bold.woff2` | 6912 | `de7701e42cf1f4cf0b766c03fb27977207eee2f4fd5d76fa82188406da43ea4c` | KaTeX 数学字体（与 npm katex@0.19.1 一致） | 必须 |
| `site/fonts/KaTeX_Caligraphic-Regular.woff2` | 6908 | `5d53e70ad607c2352162dec9e0923fb54ecdafaccbf604cd8dcf7d00facb989b` | KaTeX 数学字体（与 npm katex@0.19.1 一致） | 必须 |
| `site/fonts/KaTeX_Fraktur-Bold.woff2` | 11348 | `74444efd593c005e3f4573b44524704c0af0a937fe911cca9e94068d0d140d3f` | KaTeX 数学字体（与 npm katex@0.19.1 一致） | 必须 |
| `site/fonts/KaTeX_Fraktur-Regular.woff2` | 11316 | `51814d270d06ff0255dba0799994fa4d8c84d11f09951d47595f4abb1f3602dc` | KaTeX 数学字体（与 npm katex@0.19.1 一致） | 必须 |
| `site/fonts/KaTeX_Main-Bold.woff2` | 25324 | `0f60d1b897938ec918c8ce073092411baf9438f6739465693ff18b0f9d20b021` | KaTeX 数学字体（与 npm katex@0.19.1 一致） | 必须 |
| `site/fonts/KaTeX_Main-BoldItalic.woff2` | 16780 | `99cd42a3c072d918f2f44984a807cf7aa16e13545fd0875fc07c6c65f99e715b` | KaTeX 数学字体（与 npm katex@0.19.1 一致） | 必须 |
| `site/fonts/KaTeX_Main-Italic.woff2` | 16988 | `97479ca6cce906abc961ecac96faa5f9ca2e61b8e7670d475826bcdee9a7c267` | KaTeX 数学字体（与 npm katex@0.19.1 一致） | 必须 |
| `site/fonts/KaTeX_Main-Regular.woff2` | 26272 | `c2342cd8b869e01752a9321dc17213fc40d4d04c79688c1d43f2cf316abd7866` | KaTeX 数学字体（与 npm katex@0.19.1 一致） | 必须 |
| `site/fonts/KaTeX_Math-BoldItalic.woff2` | 16400 | `dc47344dbb6cb5b655c8460d561f4df5f501b90c804ad3c6cec65fe322351ab1` | KaTeX 数学字体（与 npm katex@0.19.1 一致） | 必须 |
| `site/fonts/KaTeX_Math-Italic.woff2` | 16440 | `7af58c5ec8f132a2ddde9027c6d7814decce4d3b822a11192a42a20e2e973264` | KaTeX 数学字体（与 npm katex@0.19.1 一致） | 必须 |
| `site/fonts/KaTeX_SansSerif-Bold.woff2` | 12216 | `e99ae51144bf1232efcc1bfe5add36262c6866b0faab24fa75740e1b98577a62` | KaTeX 数学字体（与 npm katex@0.19.1 一致） | 必须 |
| `site/fonts/KaTeX_SansSerif-Italic.woff2` | 12028 | `00b26ac825e2095056396e0553b8ac26d3f8ad158c3826e28b4c45b385c4714a` | KaTeX 数学字体（与 npm katex@0.19.1 一致） | 必须 |
| `site/fonts/KaTeX_SansSerif-Regular.woff2` | 10344 | `68e8c73ef42afd3ccec58bf0fba302cce448938e7fc020a5e31f8a952eee1342` | KaTeX 数学字体（与 npm katex@0.19.1 一致） | 必须 |
| `site/fonts/KaTeX_Script-Regular.woff2` | 9644 | `036d4e95149b69ff9bcc0cd55771efeb25ffa3947293e69acd78d5ac328c684b` | KaTeX 数学字体（与 npm katex@0.19.1 一致） | 必须 |
| `site/fonts/KaTeX_Size1-Regular.woff2` | 5468 | `6b47c40166b6dbe21a5dfca7718413f2147fd2399be1ba605d8ad39cedf25dfe` | KaTeX 数学字体（与 npm katex@0.19.1 一致） | 必须 |
| `site/fonts/KaTeX_Size2-Regular.woff2` | 5208 | `d04c54219f9eaec6d4d4fd42dfb28785975a4794d6b2fc71e566b9cd6db842dd` | KaTeX 数学字体（与 npm katex@0.19.1 一致） | 必须 |
| `site/fonts/KaTeX_Size3-Regular.woff2` | 3624 | `73d591271b1604960cb10bb90fee021670af7297017e0e98480b332d11f51995` | KaTeX 数学字体（与 npm katex@0.19.1 一致） | 必须 |
| `site/fonts/KaTeX_Size4-Regular.woff2` | 4928 | `a4af7d414440a1c1790825cfb700cf9cf43b0f2c4b04f0ebc523011ad9853ec0` | KaTeX 数学字体（与 npm katex@0.19.1 一致） | 必须 |
| `site/fonts/KaTeX_Typewriter-Regular.woff2` | 13568 | `71d517d67827787cfabdf186914cc3358eda539e37931941f2b2fd4a21f68c0b` | KaTeX 数学字体（与 npm katex@0.19.1 一致） | 必须 |

通知文件：
- `site/licenses/katex-LICENSE.txt`（1107 字节，SHA-256 `766ccc1f306c885aa45542a9846bbd0a505b27a0374f146778171c2254ce18e3`，标记：Permission is hereby granted）

### pinyin-pro（pinyin-pro）

- 上游：https://github.com/zh-lx/pinyin-pro
- 许可依据：npm pinyin-pro@3.29.5（node_modules/pinyin-pro/LICENSE；package-lock.json 锁定版本），dist/index.js 与本仓库逐字节一致。
- 修改说明：无；site/pinyin.js 与 npm pinyin-pro@3.29.5 的 dist/index.js 逐字节一致。

| 文件 | 字节数 | SHA-256 | 角色/说明 | 分发要求 |
| --- | ---: | --- | --- | --- |
| `site/pinyin.js` | 325698 | `a488173470768ace074c3c4fffbb880e83523b3aa9598a8147c930e7f2d5c7dc` | runtime JS（与 npm pinyin-pro@3.29.5 一致） | 必须 |

通知文件：
- `site/pinyin-license.txt`（1070 字节，SHA-256 `824f6069c5a59b0c1650d0fb9f8d091866c6019eb761c8e658dfc03f001eabd2`，标记：Copyright (c) 2022-present zh-lx）

### Wllama（wllama）

- 上游：https://github.com/ngxson/wllama
- 许可依据：npm @wllama/wllama@2.3.7（node_modules/@wllama/wllama/LICENCE；package-lock.json 锁定版本），esm/index.js 与 esm/single-thread/wllama.wasm 与本仓库逐字节一致。
- 修改说明：无；runtime.js 与 npm esm/index.js 一致，wllama.wasm 与 npm esm/single-thread/wllama.wasm 一致；WASM 内含 llama.cpp/ggml 代码（见 llama.cpp 组件）。

| 文件 | 字节数 | SHA-256 | 角色/说明 | 分发要求 |
| --- | ---: | --- | --- | --- |
| `site/ai/runtime.js` | 273525 | `1a4c0b01578eeaf6b10ab290037d34fa727b362bb27bd6a60bfa5786c8d160fc` | Wllama 运行时（与 npm esm/index.js 一致） | 必须 |
| `site/ai/wllama.wasm` | 2158740 | `529c780d43cb57cb9ac7ef4c42e16463afb0b2dec4ecaae9a6df8179c435fd71` | Wllama 单线程 WASM（内含 llama.cpp/ggml） | 必须 |

通知文件：
- `site/ai/LICENSE.txt`（1071 字节，SHA-256 `5866e3bd7e3cbd3f7c8bea6efd8a1e7fa7cc8de68c30f428aff7c6584a0fb720`，标记：Copyright (c) 2024 Xuan Son NGUYEN）

### llama.cpp / ggml（llama.cpp）

- 上游：https://github.com/ggml-org/llama.cpp
- 许可依据：Wllama 2.3.7 以上游 llama.cpp 子模块编译 WASM；许可文本取自 ggml-org/llama.cpp 提交 26c4f74c721af944961d61e71f27a9ad41021027（2026-12-17 获取）。
- 修改说明：随 Wllama 2.3.7 编译进 site/ai/wllama.wasm，无独立分发文件。

- 文件：无独立分发文件（无独立文件，代码内嵌于 site/ai/wllama.wasm（由 Wllama 2.3.7 编译））

通知文件：
- `site/licenses/llama.cpp-LICENSE.txt`（1078 字节，SHA-256 `94f29bbed6a22c35b992c5c6ebf0e7c92f13b836b90f36f461c9cf2f0f1d010d`，标记：Copyright (c) 2023-2026 The ggml authors）

### ONNX Runtime Web（onnxruntime-web）

- 上游：https://github.com/microsoft/onnxruntime
- 许可依据：npm onnxruntime-web@1.31.1（package-lock.json 锁定版本）；许可与第三方通知取自 microsoft/onnxruntime v1.31.1 标签的 LICENSE 与 ThirdPartyNotices.txt（2026-12-17 获取）。npm 包未随附 LICENSE，已补入 site/licenses。
- 修改说明：site/s/ort.wasm.min.js 基于 npm dist/ort.wasm.min.js，仅把加载的 WASM 文件名 ort-wasm-simd-threaded.mjs 改为 ort-wasm-simd-threaded.js（其余字节一致）；site/s/ort-wasm-simd-threaded.js 是 npm 同名 .mjs 文件的 .js 扩展名副本；.mjs 与 .wasm 与 npm 文件一致。

| 文件 | 字节数 | SHA-256 | 角色/说明 | 分发要求 |
| --- | ---: | --- | --- | --- |
| `site/s/ort.wasm.min.js` | 53795 | `e5310832b48a72d6b82dadb26f659cfcdbe0e42fb4446f7299adc2044467e7b5` | ONNX Runtime Web 运行时（加载路径修改一处） | 必须 |
| `site/s/ort-wasm-simd-threaded.js` | 24738 | `30ed0b5cd1182ede931fea448afb567d4dc705ec957af09f108a2be5f770dac3` | WASM 加载胶水（npm .mjs 的 .js 副本） | 必须 |
| `site/s/ort-wasm-simd-threaded.mjs` | 24738 | `30ed0b5cd1182ede931fea448afb567d4dc705ec957af09f108a2be5f770dac3` | WASM 加载胶水（与 npm 一致） | 必须 |
| `site/s/ort-wasm-simd-threaded.wasm` | 14848852 | `4b884c203b0fa48d057be3332c65513ff85aa3c5bddd6946acc0fab7ecda001d` | ONNX Runtime SIMD WASM（与 npm 一致） | 必须 |

通知文件：
- `site/licenses/onnxruntime-LICENSE.txt`（1073 字节，SHA-256 `2f07c72751aed99790b8a4869cf2311df85a860b22ded05fa22803587a48922c`，标记：Copyright (c) Microsoft Corporation）
- `site/licenses/onnxruntime-ThirdPartyNotices.txt`（338088 字节，SHA-256 `143764b952fdb1a7c69ce653bfba74a7744d6a8a573bfb73e235fba356c83de3`，标记：THIRD PARTY SOFTWARE NOTICES AND INFORMATION）

### BGE-small-zh-v1.5（bge-small-zh-v1.5）

- 上游：https://huggingface.co/BAAI/bge-small-zh-v1.5；https://huggingface.co/Xenova/bge-small-zh-v1.5
- 许可依据：BAAI/bge-small-zh-v1.5 模型卡声明 license: mit 并注明 FlagEmbedding is licensed under the MIT License；Xenova/bge-small-zh-v1.5 为 BAAI 模型的 ONNX 权重转换（base_model: BAAI/bge-small-zh-v1.5）。2026-12-17 核对。
- 修改说明：work/model_quantized.onnx 为 BGE-small-zh-v1.5 的 ONNX 量化权重（与 site/s/encoder.onnx 逐字节一致）；site/s/tokens.json 为分词器派生的字符映射；site/s/passages.i8、site/s/doc.i8 为使用该模型/分词器生成的向量索引派生数据。

| 文件 | 字节数 | SHA-256 | 角色/说明 | 分发要求 |
| --- | ---: | --- | --- | --- |
| `work/model_quantized.onnx` | 24010842 | `15b717c382bcb518ba457b93ea6850ede7f4f1cd8937454aa06972366cd19bcc` | BGE-small-zh-v1.5 ONNX 量化权重（构建输入） | 必须 |
| `work/tokenizer.json` | 439125 | `48cea5d44424912a6fd1ea647bf4fe50b55ab8b1e5879c3275f80e339e8fae26` | 配套分词器（构建输入） | 必须 |
| `site/s/encoder.onnx` | 24010842 | `15b717c382bcb518ba457b93ea6850ede7f4f1cd8937454aa06972366cd19bcc` | 站点推理权重（与 work/model_quantized.onnx 一致） | 必须 |
| `site/s/tokens.json` | 267459 | `80cc75a8d002cf1e11a363376f5e3b5445d0f749ccd83f36ac3e7c9a64679646` | 分词映射派生数据 | 必须 |
| `site/s/passages.i8` | 12436480 | `8b9e607dfd29a3a44e71e3240046a214e5b327d5921ca2dca65580d944c69211` | 段落向量索引派生数据 | 必须 |
| `site/s/doc.i8` | 1539584 | `0de775a10cabf7b56f46a7e73f4111c49a53d3a0185ec44629ba10fc41ee2cd0` | 文档向量索引派生数据 | 必须 |

通知文件：
- `site/licenses/bge-small-zh-v1.5-LICENSE.txt`（1655 字节，SHA-256 `93982d861ebce9dc58501089ca5e1519fa5be9e5bcee62143c53a57983e8c10e`，标记：Copyright (c) 2022 staoxiao）

### Qwen3-1.7B（qwen3-1.7b）

- 上游：https://huggingface.co/Qwen/Qwen3-1.7B；https://huggingface.co/unsloth/Qwen3-1.7B-GGUF
- 许可依据：Qwen/Qwen3-1.7B 模型卡声明 license: apache-2.0，LICENSE 与 site/ai/QWEN-LICENSE.txt 逐字节一致；unsloth/Qwen3-1.7B-GGUF 声明 base_model: Qwen/Qwen3-1.7B、license: apache-2.0。GGUF 元数据 general.quantized_by=Unsloth、general.file_type=15（Q4_K_M）、general.quantization_version=2。
- 修改说明：site/ai/reader.gguf 为 Qwen3-1.7B 的 GGUF 量化转换版本（非原始 BF16 权重），由 Unsloth 量化；来源与修改声明见 site/licenses/qwen3-1.7b-NOTICE.txt。该文件仅随 AI 完整版（私有 Release v2.0.1 附件或本地放置）分发。

| 文件 | 字节数 | SHA-256 | 角色/说明 | 分发要求 |
| --- | ---: | --- | --- | --- |
| `site/ai/reader.gguf` | 1107409472 | `b139949c5bd74937ad8ed8c8cf3d9ffb1e99c866c823204dc42c0d91fa181897` | Qwen3-1.7B GGUF 模型（AI 完整版可选；Release v2.0.1 附件） | 可选（ai） |

通知文件：
- `site/ai/QWEN-LICENSE.txt`（11343 字节，SHA-256 `832dd9e00a68dd83b3c3fb9f5588dad7dcf337a0db50f7d9483f310cd292e92e`，标记：Copyright 2024 Alibaba Cloud）
- `site/licenses/qwen3-1.7b-NOTICE.txt`（820 字节，SHA-256 `4daf5250a79b9c375b94e7d3c07171c264a896f66dec7316d1e67165472113bd`，标记：general.quantized_by=Unsloth）

### LXGW WenKai（霞鹜文楷）（lxgw-wenkai）

- 上游：https://github.com/lxgw/LxgwWenKai
- 许可依据：上游 OFL 1.1 文本随包分发（site/OFL.txt 与 data/OFL.txt 一致，含 LXGW 2018-2026 版权、保留字体名与附加许可）；字体内部 name 表显示 LXGW WenKai Version 1.530（2026-10-18）及 OFL 声明。
- 修改说明：子集化并转换为 WOFF2 仅作网页字体分发：site/book.woff2 含 4,522 字形供 @font-face 使用，data/font.woff2 含 859 字形（构建输入）。未提供可安装桌面字体；按上游 OFL 附加许可保留名称。

| 文件 | 字节数 | SHA-256 | 角色/说明 | 分发要求 |
| --- | ---: | --- | --- | --- |
| `site/book.woff2` | 1013452 | `db19cec7092b9738be081c94ad80fe8b22b331b2cbd1dce66c338dd200002610` | 站点网页字体（LXGW WenKai 1.530 子集，4,522 字形） | 必须 |
| `data/font.woff2` | 192288 | `f79d84824fb6a1bcf6037293be1eaf656f1920368d753ba3c1d0115f3a9c25ab` | 字体构建输入子集（859 字形） | 必须 |

通知文件：
- `site/OFL.txt`（5171 字节，SHA-256 `1a25e35da1031c6c3436fde545bb9cb5aca954e9873afe510c834b8b79bd21a0`，标记：SIL OPEN FONT LICENSE Version 1.1）
- `data/OFL.txt`（5171 字节，SHA-256 `1a25e35da1031c6c3436fde545bb9cb5aca954e9873afe510c834b8b79bd21a0`，标记：SIL OPEN FONT LICENSE Version 1.1）

### Go 1.24.4 运行时（go）

- 上游：https://go.dev/dl/go1.24.4/；https://github.com/golang/go
- 许可依据：Go 1.24.4 官方 LICENSE 与 Launcher/Go-LICENSE.txt、site/licenses/go-LICENSE.txt 逐字节一致（2026-12-17 核对）；由 Launcher/start.go 使用固定参数可复现构建，见 Launcher/launcher-build.json 与 BUILD_RECORD.md。
- 内嵌/ vendored 包：golang.org/x/crypto/chacha20、golang.org/x/crypto/chacha20poly1305、golang.org/x/crypto/cryptobyte、golang.org/x/crypto/internal/alias、golang.org/x/crypto/internal/poly1305、golang.org/x/net/dns/dnsmessage、golang.org/x/net/http/httpguts、golang.org/x/net/http/httpproxy、golang.org/x/net/http2/hpack、golang.org/x/net/idna、golang.org/x/sys/cpu、golang.org/x/text/secure/bidirule、golang.org/x/text/unicode/bidi、golang.org/x/text/unicode/norm
- 修改说明：无源码修改；按 GOOS/GOARCH 交叉编译为六个独立启动器二进制；内嵌 Go 标准库及随 Go 1.24.4 分发的 golang.org/x/{crypto,net,sys,text} vendored 包。

| 文件 | 字节数 | SHA-256 | 角色/说明 | 分发要求 |
| --- | ---: | --- | --- | --- |
| `Start-windows-amd64.exe` | 6185984 | `60f6cb7256114a342563235d8049cd3d9b18d0759d33b6f78a7aa3f8057ce2e0` | Windows amd64 启动器（Go 1.24.4） | 必须 |
| `Start-windows-arm64.exe` | 5672960 | `e0c93b3e4fac0e8868a10f6b48f3765fdfc13b279818581dbfceaddee43173b5` | Windows arm64 启动器（Go 1.24.4） | 必须 |
| `Start-linux-amd64` | 6004920 | `76555b26f4cc1ca551f2ec2e9e4772b943ea75c8919fd5043dddecb77720ba23` | Linux amd64 启动器（Go 1.24.4） | 必须 |
| `Start-linux-arm64` | 5636280 | `db353ba8e2cc4c8c2e34184d84e64a1d3282c852e96b79a901e4119ff3c874fc` | Linux arm64 启动器（Go 1.24.4） | 必须 |
| `Start-darwin-amd64` | 6130816 | `183e6041681581f922703202e6b9f626a41c47ef878554dcaccb437013dc472f` | macOS amd64 启动器（Go 1.24.4） | 必须 |
| `Start-darwin-arm64` | 5745154 | `78bb885eada4189452803250bb24f65cffb452177e08216b3d6e14d34300c874` | macOS arm64 启动器（Go 1.24.4） | 必须 |

通知文件：
- `Launcher/Go-LICENSE.txt`（1453 字节，SHA-256 `911f8f5782931320f5b8d1160a76365b83aea6447ee6c04fa6d5591467db9dad`，标记：Copyright 2009 The Go Authors）
- `site/licenses/go-LICENSE.txt`（1453 字节，SHA-256 `911f8f5782931320f5b8d1160a76365b83aea6447ee6c04fa6d5591467db9dad`，标记：Copyright 2009 The Go Authors）

## 构建期工具（不随最终分发包分发代码/二进制）

| npm 包 | 版本 | 许可 | 说明 |
| --- | --- | --- | --- |
| `esbuild` | 0.28.2 | MIT | 仅构建期：打包 site/app.js（src/build.sh） |
| `fflate` | 0.8.4 | MIT | package.json 声明；最终分发文件中不含其代码/产物 |
| `lunr` | 2.3.9 | MIT | package.json 声明；最终分发文件中不含其代码/产物 |
| `qrcode` | 1.5.4 | MIT | package.json 声明；最终分发文件中不含其代码/产物 |

独立实验工具包 `work/lab/`（不参与主构建与验收，主 `package.json` 不安装；平台专用原生包由上游按平台选择）：

| npm 包 | 版本 | 许可 | 说明 |
| --- | --- | --- | --- |
| `node-llama-cpp` | 3.22.3 | MIT | 仅 work/lab 独立实验工具包声明，主包不安装；平台原生包由上游按平台选择 |

Python 构建/验收依赖（名称==版本，详见 `Launcher/build-deps.txt`）：

`anyio==4.16.0`、`beautifulsoup4==4.15.0`、`brotli==1.2.1`、`certifi==2026.11.20`、`charset-normalizer==3.5.3`、`click==8.5.1`、`cloudpickle==3.1.3`、`coloredlogs==15.0.1`、`duckdb==2.0.1`、`filelock==4.5.3`、`flatbuffers==26.12.11`、`fonttools==4.69.1`、`fsspec==2026.9.0`、`greenlet==3.5.6`、`h11==0.16.0`、`hf-xet==1.8.2`、`httpcore==1.0.9`、`httpcore2==2.18.1`、`httpx==0.29.0`、`httpx2==2.18.1`、`huggingface-hub==2.7.0`、`humanfriendly==10.1`、`idna==3.22`、`jieba==0.42.1`、`joblib==1.6.0`、`lxml==6.2.1`、`mpmath==1.3.0`、`narwhals==2.31.0`、`numpy==2.2.6`、`onnxruntime==1.22.1`、`opencc==1.4.2`、`opencc-python-reimplemented==0.1.7`、`packaging==26.4`、`pillow==13.0.0`、`playwright==1.51.0`、`protobuf==7.37.0`、`pyahocorasick==2.3.1`、`pyarrow==26.0.1`、`pyee==12.1.1`、`pymupdf==1.25.5`、`pypinyin==0.55.0`、`pyyaml==6.0.4`、`qrcode==8.2`、`rapidfuzz==3.14.7`、`requests==2.34.2`、`scikit-learn==1.10.0`、`scipy==1.18.1`、`soupsieve==4.1.5`、`sympy==1.14.0`、`threadpoolctl==3.8.0`、`tokenizers==0.23.3`、`tqdm==4.70.1`、`truststore==0.10.5`、`typing-extensions==4.16.0`、`urllib3==2.8.0`

## 自有内容与权利边界分类

- 自有代码与文档：本项目自有代码与文档（MIT，见 `LICENSE`；匹配规则见 JSON `own.patterns`）
- 原书内容、衍生页面与附加编者资料（book_content）：原书文字/插图/书页/PDF/EPUB 版权归原权利人（P0-01）；旧版编者资料与维基节选（CC BY-SA 4.0）等见 NOTICE.md/PROVENANCE.md（P1-10）。（匹配规则见 JSON `content.buckets`）
