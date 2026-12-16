# Go 启动器可复现构建与实测记录（P1-06）

记录时间：2026-12-17（北京时间）

## 对应源码与工具链

- 源码：`Launcher/start.go`，SHA-256 `4f770b1b9b67b50255b46ad8f8bab16d6b980770d869a948eb83bb4d7cd89ff0`。
- 构建记录：`Launcher/launcher-build.json`（SHA-256 `d20f973bff8827aac773dd0a8890a5ebdcaa859f5f249bd730d8e2a5ae3f8b44`）；逐目标字节数与摘要以其为准。
- 工具链：固定 **Go 1.24.4**。本机生成本记录时使用官方归档 `go1.24.4.windows-amd64.zip`（87,239,990 字节，SHA-256 `b751a1136cb9d8a2e7ebb22c538c4f02c09b98138c7c8bfb78a54a4566c013b1`，`https://go.dev/dl/go1.24.4.windows-amd64.zip`），下载后核对摘要一致。Go 工具链不随仓库分发；`python Launcher/build.py check` 不需要 Go。
- 固定参数：`CGO_ENABLED=0`、`GOTOOLCHAIN=local`、`GOENV=off`、`GOWORK=off`、`GOFLAGS` 清空，`GOOS`/`GOARCH` 逐目标指定，amd64 固定 `GOAMD64=v1`，arm64 固定 `GOARM64=v8.0`；命令为 `go build -trimpath -ldflags="-s -w" -o <output> Launcher/start.go`。
- 签名状态：六个启动器均**未签名、未公证**。Windows Authenticode 与 Apple Developer ID/公证需要各自的证书与账号，按分发目标另行处理；本记录只证明源码与重建产物的字节对应关系。

## 六个目标摘要

| 目标 | 文件 | 字节数 | SHA-256 |
| --- | --- | ---: | --- |
| darwin/amd64 | `Start-darwin-amd64` | 6,130,816 | `183e6041681581f922703202e6b9f626a41c47ef878554dcaccb437013dc472f` |
| darwin/arm64 | `Start-darwin-arm64` | 5,745,154 | `78bb885eada4189452803250bb24f65cffb452177e08216b3d6e14d34300c874` |
| linux/amd64 | `Start-linux-amd64` | 6,004,920 | `76555b26f4cc1ca551f2ec2e9e4772b943ea75c8919fd5043dddecb77720ba23` |
| linux/arm64 | `Start-linux-arm64` | 5,636,280 | `db353ba8e2cc4c8c2e34184d84e64a1d3282c852e96b79a901e4119ff3c874fc` |
| windows/amd64 | `Start-windows-amd64.exe` | 6,185,984 | `60f6cb7256114a342563235d8049cd3d9b18d0759d33b6f78a7aa3f8057ce2e0` |
| windows/arm64 | `Start-windows-arm64.exe` | 5,672,960 | `e0c93b3e4fac0e8868a10f6b48f3765fdfc13b279818581dbfceaddee43173b5` |

用上述工具链与参数重建的六个产物与仓库内现有六个 `Start-*` **逐字节相同**，因此本项未替换任何启动器文件，原摘要与发行包内容保持不变。

## 本地两套干净环境复核

- 从提交 `da012dd1efd9bbd872483a440f92cd4bc213b1c6` 用 `git archive HEAD Launcher` 分别导出两个互不相干的目录 A/B（只含 `Launcher/`），各自使用独立的 `GOCACHE`、`GOPATH`、`TMP/TEMP/TMPDIR`。
- 两目录分别执行 `python Launcher/build.py build --out out --go <Go 1.24.4>`，重建全部六个目标，再执行 `check --dir out`：两套环境均为 **6/6 与构建记录一致**，两套产物 `diff` 为 **0 差异**。
- 目录内 `Launcher/start.go` SHA-256 `4f770b1b…`、`Launcher/build.py` SHA-256 `437b813a6a760ffb47d98843c33031ee47788e1093be7ee0094e50fbfd2e1fc9`，与仓库跟踪文件一致。

## 本机 Windows amd64 启动与退出实测

`python Launcher/build.py smoke --exe out\Start-windows-amd64.exe`（临时目录只放 `site/assets.json` 与 `index.html`，退出码 0）：

- `GET http://127.0.0.1:18890/why1980/` → **200**，响应含预期页面标记；
- `GET /why1980/secret.txt`（文件存在于 `site/` 但未列入 `assets.json`）→ **404**；
- `GET /why1980/assets.json` → **404**；
- 启动日志输出三行：`十万个为什么 1980 · V9`、`Open in your browser: http://127.0.0.1:18890/why1980/`、`Keep this window open while reading. Press Ctrl+C to stop.`；
- 发送终止信号后进程退出（Windows `returncode=1`），临时目录已清理。

## 六平台 GitHub Actions 实测记录

公开库 workflow：`.github/workflows/launcher-build.yml`。每次运行在六个原生 GitHub 托管 runner 上稀疏检出触发提交的 `Launcher/`，用 `actions/setup-go@v5` 安装 Go 1.24.4，只重建本平台目标、与 `launcher-build.json` 比对，再真实启动、请求 `/why1980/` 与未登记路径、终止进程；日志与产物随运行保存（artifact 90 天）。

| 目标 | 运行 | Runner | 重建摘要比对 | 启动/访问/退出 |
| --- | --- | --- | --- | --- |
| linux/amd64 | [49860505581](https://github.com/BokiYBB/whys-reader-public/actions/runs/49860505581) | ubuntu-latest | 一致 | 通过 |
| linux/arm64 | [49860505581](https://github.com/BokiYBB/whys-reader-public/actions/runs/49860505581) | ubuntu-24.04-arm | 一致 | 通过 |
| windows/amd64 | [49860505581](https://github.com/BokiYBB/whys-reader-public/actions/runs/49860505581) | windows-latest | 一致 | 通过 |
| windows/arm64 | [49860505581](https://github.com/BokiYBB/whys-reader-public/actions/runs/49860505581) | windows-11-arm | 一致 | 通过 |
| darwin/amd64 | [49860505581](https://github.com/BokiYBB/whys-reader-public/actions/runs/49860505581) | macos-15-intel | 一致 | 通过 |
| darwin/arm64 | [49851147478](https://github.com/BokiYBB/whys-reader-public/actions/runs/49851147478) | macos-latest（Apple Silicon） | 一致（`78bb885e…`） | 通过 |

说明与过程记录：

- 提交 `9f2907ed93f8f087b5a33b51640526d7c7a38c8f`（公开库，run `49860505581`）上 linux/amd64、linux/arm64、windows/amd64、windows/arm64、darwin/amd64 五个目标全部成功；`darwin/arm64` 在该次运行的 `macos-26` 队列等待 15 分钟仍未获调度，于 17:48:05 UTC 被 GitHub 取消（未运行任何步骤）。
- `darwin/arm64` 的启动记录取自 run `49851147478` 的 job `153610461540`（提交 `39d7ab7`，runner `macos-latest`）：`BUILD Start-darwin-arm64 … sha256=78bb885e…`、`check: 1/1 与构建记录一致`、`SMOKE OK Start-darwin-arm64：启动、HTTP 200、未登记路径 404、终止退出均通过`（`returncode=-15`）。提交 `39d7ab7` 与当前最终提交的 `Launcher/start.go`、`Launcher/launcher-build.json` 及六个启动器字节完全相同；`39d7ab7` 之后对 `Launcher/build.py` 的唯一改动是 Windows 中文输出改为 UTF-8（不影响编译参数与产物），对 workflow 的改动仅是 macOS arm64 runner 标签。
- 期间 macOS arm64 队列多次等待：`49851819015` 重跑在 `macos-latest` 等待 15 分钟未获调度被取消（17:09→17:24 UTC）；`macos-15`（run `49858924000`）排队约 2 分钟未调度后取消；`macos-26`（run `49860505581` 的 arm64 job）排队 15 分钟于 17:48 UTC 被取消。最终 workflow 保留 `macos-26` 标签；`darwin/arm64` 后续可用 `workflow_dispatch` 重跑以取得该提交自身的原生启动日志。
- 首次 CI（run `49851147478`，提交 `39d7ab7`）暴露出 Windows 上 Python 默认 cp1252 输出中文抛 `UnicodeEncodeError`，已由 `b46d120` 修复并在后续所有目标重跑通过。

## 重新验证方法

```bash
python Launcher/build.py check                 # 校验仓库内六个启动器与构建记录（无需 Go）
python Launcher/build.py build --out <目录> --go <Go 1.24.4>   # 重建六个目标
python Launcher/build.py check --dir <目录>     # 与构建记录比对（可加 --target linux/amd64）
python Launcher/build.py smoke --exe <目录>/Start-windows-amd64.exe
```

修改 `Launcher/start.go` 或升级 Go 版本时：更新 `Launcher/build.py` 的 `GO_VERSION`/归档信息，运行 `python Launcher/build.py generate --go <go>` 重建并重写 `launcher-build.json`，再运行 `python src/manifest.py generate` 更新总清单；随后推送公开库由 workflow 重跑六平台。
