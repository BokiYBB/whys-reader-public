# work/lab 实验工具包（不参与主构建与验收）

旧版本地生成实验曾使用 `node-llama-cpp` 与 `work/qwen.gguf` 在 CPU 上运行 GGUF（相关实验脚本仅保存在私有开发库的本地忽略归档中，不随公开库分发）。

P2-01 起，`@node-llama-cpp/linux-x64` 与 `node-llama-cpp` 从根 `package.json` / `package-lock.json` 移出：主仓库 `npm ci` 不再安装 `node-llama-cpp` 及其 Linux x64 平台原生包，也不再被强装异平台包。本目录是独立实验工具包，只声明 `node-llama-cpp`（`^3.22.3`，锁文件固定 3.22.3）；其平台专用原生包（`@node-llama-cpp/*`）由上游 `optionalDependencies` 按当前系统与架构选择，不在本文件直接声明。

仅在需要使用旧实验时安装：

```bash
cd work/lab
npm ci --no-audit --no-fund
# 国内镜像可选配置（不改锁文件与仓库 .npmrc）：
# npm ci --no-audit --no-fund --registry=https://registry.npmmirror.com
```

主仓库的构建（`src/build.sh` 的 esbuild 打包）、`work/check_npm.mjs` 与 `src/verify.sh` 均不需要本目录。
