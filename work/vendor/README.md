# work/vendor 预打包第三方静态资源再生成工具包

站点中“预先打包、随仓库分发”的第三方运行时/样式/字体/WASM 的上游 npm 包集中声明在本目录，**根 `package.json` 不安装它们**。`work/vendor/package.json` 使用精确版本，`work/vendor/package-lock.json` 固定传递依赖（22 个包；其中仅 `protobufjs` 带安装脚本，使用 `--ignore-scripts` 安装无需执行）。仅使用 Node 标准库即可运行 `sync.mjs`。

## 依赖映射与再生成

| 上游 npm 包（精确版本） | 上游文件 | 生成文件（相对 `site/`） | 修改说明 |
| --- | --- | --- | --- |
| `katex` 0.19.1 | `dist/katex.min.js`、`dist/katex.min.css` | `katex.min.js`、`katex.min.css` | 无，逐字节一致 |
| `katex` 0.19.1 | `dist/fonts/KaTeX_*.woff2`（20 个） | `fonts/KaTeX_*.woff2`（20 个） | 无；仅分发 woff2 |
| `pinyin-pro` 3.29.5 | `dist/index.js` | `pinyin.js` | 无，逐字节一致 |
| `@wllama/wllama` 2.3.7 | `esm/index.js`、`esm/single-thread/wllama.wasm` | `ai/runtime.js`、`ai/wllama.wasm` | 无，逐字节一致（WASM 内含 llama.cpp/ggml） |
| `onnxruntime-web` 1.31.1 | `dist/ort-wasm-simd-threaded.mjs` | `s/ort-wasm-simd-threaded.mjs`、`s/ort-wasm-simd-threaded.js` | `.js` 为同字节改名副本 |
| `onnxruntime-web` 1.31.1 | `dist/ort-wasm-simd-threaded.wasm` | `s/ort-wasm-simd-threaded.wasm` | 无，逐字节一致 |
| `onnxruntime-web` 1.31.1 | `dist/ort.wasm.min.js` | `s/ort.wasm.min.js` | 仅把加载的 WASM 胶水文件名 `ort-wasm-simd-threaded.mjs` 改为 `ort-wasm-simd-threaded.js`（1 处，其余字节一致） |

共 29 个文件。

- 根 `package.json` 仅保留 `esbuild` 0.28.2（`src/build.sh` 打包 `site/app.js`）；`fflate`、`lunr`、`qrcode` 已确认当前代码无引用（仅旧实验归档使用），已从根依赖移除。
- 实验工具 `node-llama-cpp` 3.22.3 在 `work/lab/`（见其 README），同样不随根 `npm ci` 安装。
- 非 npm 静态资源：`site/book.woff2`、`data/font.woff2` 为 LXGW WenKai 1.530 的 Python/fontTools 子集（源字体 `work/wen.ttf` 是外部构建输入，不随仓库分发；来源与许可见 `NOTICE.md`、`PROVENANCE.md`、`THIRD_PARTY_MANIFEST.md`），不由本工具生成。

## 用法

```bash
cd work/vendor
npm ci --ignore-scripts --no-audit --no-fund    # 只安装本工具包的 22 个包，不影响根 node_modules（默认 registry.npmjs.org）
# 国内镜像可选配置（不改锁文件与仓库 .npmrc）：npm ci --ignore-scripts --no-audit --no-fund --registry=https://registry.npmmirror.com
cd ../..
node work/vendor/sync.mjs                       # 按上游包重新写入 site/ 的 29 个文件
node work/vendor/sync.mjs --check               # 只读核对：重新计算的字节与 site/ 已跟踪文件一致
node work/vendor/sync.mjs --out /tmp/vendor-site && node work/vendor/sync.mjs --check --out /tmp/vendor-site
```

- `--out DIR` 把资源生成到指定目录（可为空目录，用于验证“清空生成物后重新产出”）；`--check --out DIR` 只读对比该目录。
- `--modules DIR` 可指定其他 `node_modules`（测试/隔离环境）。
- 脚本启动时核对 4 个包的实际安装版本与 `work/vendor/package-lock.json` 一致，逐文件输出字节数、SHA-256 与上游来源；任一缺失/不一致即非零退出。
- 公开库 `.github/workflows/frontend-npm.yml` 的 `vendor-assets` job 在干净 ubuntu runner 上执行安装、`--check` 与空目录再生成。
