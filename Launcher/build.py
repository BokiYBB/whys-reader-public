#!/usr/bin/env python3
"""Go 启动器（Launcher/start.go）可复现构建、校验与启动冒烟工具（P1-06，仅标准库）。

固定工具链 Go 1.24.4 与固定参数（CGO_ENABLED=0、-trimpath、-ldflags="-s -w"），
从同一提交重建六个平台的 Start-* 可执行文件，并与 Launcher/launcher-build.json
中记录的字节数与 SHA-256 比对。

用法：
  python Launcher/build.py check                      # 校验仓库内六个启动器与构建记录一致
  python Launcher/build.py build --out <目录>         # 用本机 Go 1.24.4 重建六个目标（或 --target 指定）
  python Launcher/build.py generate                   # 重建后重新生成 Launcher/launcher-build.json
  python Launcher/build.py smoke --exe <可执行文件>    # 在临时目录启动、访问、拦截检查并退出
"""

import argparse
import hashlib
import json
import os
import platform
import re
import shutil
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
RECORD_PATH = REPO_ROOT / "Launcher" / "launcher-build.json"
SOURCE_REL = "Launcher/start.go"
GO_VERSION = "go1.24.4"

# 官方 Go 1.24.4 Windows/amd64 归档（本机实际用于生成并复核构建记录的工具链）
OFFICIAL_ARCHIVE = {
    "file": "go1.24.4.windows-amd64.zip",
    "url": "https://go.dev/dl/go1.24.4.windows-amd64.zip",
    "size": 87239990,
    "sha256": "b751a1136cb9d8a2e7ebb22c538c4f02c09b98138c7c8bfb78a54a4566c013b1",
}

TARGETS = [
    {"goos": "darwin", "goarch": "amd64", "file": "Start-darwin-amd64", "env": {"GOAMD64": "v1"}},
    {"goos": "darwin", "goarch": "arm64", "file": "Start-darwin-arm64", "env": {"GOARM64": "v8.0"}},
    {"goos": "linux", "goarch": "amd64", "file": "Start-linux-amd64", "env": {"GOAMD64": "v1"}},
    {"goos": "linux", "goarch": "arm64", "file": "Start-linux-arm64", "env": {"GOARM64": "v8.0"}},
    {"goos": "windows", "goarch": "amd64", "file": "Start-windows-amd64.exe", "env": {"GOAMD64": "v1"}},
    {"goos": "windows", "goarch": "arm64", "file": "Start-windows-arm64.exe", "env": {"GOARM64": "v8.0"}},
]

SIGNING_NOTE = (
    "六个启动器均未签名、未公证。Windows Authenticode 与 Apple Developer ID/公证需各自的证书与账号，"
    "按分销目标另行处理；本记录只证明源码与重建产物的字节对应关系，不构成签名。"
)


def sha256_file(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def select_targets(specs):
    if not specs:
        return list(TARGETS)
    by_key = {"%s/%s" % (t["goos"], t["goarch"]): t for t in TARGETS}
    out = []
    for spec in specs:
        if spec not in by_key:
            raise SystemExit("未知目标 %r，可选：%s" % (spec, ", ".join(sorted(by_key))))
        if by_key[spec] not in out:
            out.append(by_key[spec])
    return out


def find_go(arg):
    go = arg or os.environ.get("GO") or shutil.which("go")
    if not go:
        raise SystemExit("未找到 Go 工具链：请安装 %s 并用 --go 指定 go 可执行文件，或将其加入 PATH。" % GO_VERSION)
    if not Path(go).exists():
        raise SystemExit("Go 可执行文件不存在：%s" % go)
    return str(go)


def check_go_version(go):
    try:
        res = subprocess.run([go, "version"], capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=60)
    except OSError as exc:
        raise SystemExit("无法运行 Go 工具链 %s：%s" % (go, exc))
    out = (res.stdout or "") + (res.stderr or "")
    m = re.search(r"go version (go\S+)", out)
    got = m.group(1) if m else "未知"
    if res.returncode != 0 or got != GO_VERSION:
        raise SystemExit(
            "Go 工具链版本不符：需要 %s，实际为 %s（%s）。固定工具链是复现的前提，未继续构建。"
            % (GO_VERSION, got, " ".join(out.split()) or "无输出")
        )
    return got


def build_one(go, target, out_dir, src_path):
    env = os.environ.copy()
    for key in ("GOFLAGS", "GOEXPERIMENT", "GOARM64", "GOAMD64", "GOARM", "GOOS", "GOARCH", "CGO_ENABLED"):
        env.pop(key, None)
    env.update(
        {
            "CGO_ENABLED": "0",
            "GOOS": target["goos"],
            "GOARCH": target["goarch"],
            "GOTOOLCHAIN": "local",
            "GOENV": "off",
            "GOWORK": "off",
            "GOFLAGS": "",
        }
    )
    env.update(target["env"])
    out_path = out_dir / target["file"]
    cmd = [go, "build", "-trimpath", "-ldflags=-s -w", "-o", str(out_path), str(src_path)]
    res = subprocess.run(cmd, cwd=str(REPO_ROOT), env=env, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if res.returncode != 0 or not out_path.is_file():
        raise SystemExit(
            "构建 %s/%s 失败（exit %s）：\n%s\n%s"
            % (target["goos"], target["goarch"], res.returncode, res.stdout.strip(), res.stderr.strip())
        )
    info = {
        "goos": target["goos"],
        "goarch": target["goarch"],
        "file": target["file"],
        "size": out_path.stat().st_size,
        "sha256": sha256_file(out_path),
    }
    return info


def record_env():
    return {
        "CGO_ENABLED": "0",
        "GOTOOLCHAIN": "local",
        "GOENV": "off",
        "GOWORK": "off",
        "GOFLAGS": "",
        "GOAMD64": "v1（仅 amd64 目标）",
        "GOARM64": "v8.0（仅 arm64 目标）",
    }


def cmd_build(args):
    targets = select_targets(args.target)
    go = find_go(args.go)
    got = check_go_version(go)
    src_path = (REPO_ROOT / SOURCE_REL).resolve()
    if not src_path.is_file():
        raise SystemExit("缺少源码文件：%s" % src_path)
    out_dir = Path(args.out).resolve()
    out_dir.mkdir(parents=True, exist_ok=True)
    print("工具链 %s；源码 %s sha256=%s" % (got, SOURCE_REL, sha256_file(src_path)))
    infos = []
    for target in targets:
        info = build_one(go, target, out_dir, src_path)
        infos.append(info)
        print("BUILD %-26s %-6s/%-5s %9d 字节  sha256=%s" % (info["file"], info["goos"], info["goarch"], info["size"], info["sha256"]))
    host = {
        "system": platform.system(),
        "release": platform.release(),
        "machine": platform.machine(),
        "python": platform.python_version(),
    }
    build_info = {
        "go_version": got,
        "source": {"file": SOURCE_REL, "sha256": sha256_file(src_path)},
        "host": host,
        "targets": infos,
    }
    (out_dir / "build-info.json").write_text(json.dumps(build_info, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("已写入 %s（%d 个目标）" % (out_dir, len(infos)))


def load_record(path):
    try:
        data = json.loads(Path(path).read_text(encoding="utf-8"))
    except (OSError, ValueError) as exc:
        raise SystemExit("构建记录不可读：%s（%s）" % (path, exc))
    if data.get("schema") != 1 or not isinstance(data.get("targets"), list):
        raise SystemExit("构建记录格式不符：%s" % path)
    for key in ("source", "toolchain", "targets"):
        if key not in data:
            raise SystemExit("构建记录缺少字段 %s：%s" % (key, path))
    return data


def cmd_check(args):
    record = load_record(args.record)
    if record["toolchain"].get("go_version") != GO_VERSION:
        raise SystemExit("构建记录的工具链与脚本常量不一致：记录 %r，脚本 %r" % (record["toolchain"].get("go_version"), GO_VERSION))
    src_path = REPO_ROOT / SOURCE_REL
    src_sha = sha256_file(src_path)
    if record["source"].get("file") != SOURCE_REL or record["source"].get("sha256") != src_sha:
        print("FAIL 源码摘要不符：记录 %s，实际 %s（%s）" % (record["source"].get("sha256"), src_sha, SOURCE_REL))
        return 1
    specs = args.target or ["%s/%s" % (t["goos"], t["goarch"]) for t in record["targets"]]
    targets = select_targets(specs)
    recorded = {"%s/%s" % (t["goos"], t["goarch"]): t for t in record["targets"]}
    check_dir = Path(args.dir).resolve()
    bad = 0
    for target in targets:
        key = "%s/%s" % (target["goos"], target["goarch"])
        expected = recorded.get(key)
        if expected is None:
            print("FAIL %-6s/%-5s 构建记录中缺少该目标" % (target["goos"], target["goarch"]))
            bad += 1
            continue
        path = check_dir / expected["file"]
        if not path.is_file():
            print("FAIL %-26s 文件缺失（%s）" % (expected["file"], path))
            bad += 1
            continue
        size = path.stat().st_size
        digest = sha256_file(path)
        if size == expected["size"] and digest == expected["sha256"]:
            print("OK   %-26s %9d 字节  sha256=%s  与构建记录一致" % (expected["file"], size, digest))
        else:
            print(
                "FAIL %-26s 期望 %d 字节 sha256=%s；实际 %d 字节 sha256=%s"
                % (expected["file"], expected["size"], expected["sha256"], size, digest)
            )
            bad += 1
    if bad:
        print("check: %d/%d 不一致" % (bad, len(targets)))
        return 1
    print("check: %d/%d 与构建记录一致（Go %s，来源 %s sha256=%s）" % (len(targets), len(targets), GO_VERSION, SOURCE_REL, src_sha))
    return 0


def cmd_generate(args):
    go = find_go(args.go)
    got = check_go_version(go)
    src_path = (REPO_ROOT / SOURCE_REL).resolve()
    with tempfile.TemporaryDirectory(prefix="launcher-gen-") as tmp:
        out_dir = Path(tmp)
        infos = []
        print("工具链 %s；源码 %s sha256=%s" % (got, SOURCE_REL, sha256_file(src_path)))
        for target in TARGETS:
            info = build_one(go, target, out_dir, src_path)
            infos.append(info)
            print("BUILD %-26s %9d 字节  sha256=%s" % (info["file"], info["size"], info["sha256"]))
    record = {
        "schema": 1,
        "source": {"file": SOURCE_REL, "sha256": sha256_file(src_path)},
        "toolchain": {"go_version": GO_VERSION, "official_archive": OFFICIAL_ARCHIVE},
        "build": {
            "command": "go build -trimpath -ldflags=\"-s -w\" -o <output> Launcher/start.go",
            "env": record_env(),
        },
        "signing": {"status": "unsigned", "note": SIGNING_NOTE},
        "targets": infos,
    }
    Path(args.record).write_text(json.dumps(record, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")
    print("已写入 %s（%d 个目标）" % (args.record, len(infos)))


def http_get(url):
    req = urllib.request.Request(url, method="GET")
    try:
        with urllib.request.urlopen(req, timeout=2) as resp:
            return resp.status, resp.read(4096)
    except urllib.error.HTTPError as exc:
        return exc.code, exc.read(1024)


def cmd_smoke(args):
    exe = Path(args.exe).resolve()
    if not exe.is_file():
        raise SystemExit("待测可执行文件不存在：%s" % exe)
    root = Path(tempfile.mkdtemp(prefix="launcher-smoke-"))
    lines = []
    ok = False
    proc = None
    try:
        exe_copy = root / exe.name
        shutil.copy2(exe, exe_copy)
        site_dir = root / "site"
        site_dir.mkdir()
        (site_dir / "assets.json").write_text('{"smoke":["index.html"]}\n', encoding="utf-8")
        marker = "smoke-ok-whys-reader"
        (site_dir / "index.html").write_text("<!doctype html><meta charset=\"utf-8\"><title>smoke</title>%s\n" % marker, encoding="utf-8")
        (site_dir / "secret.txt").write_text("not in assets.json\n", encoding="utf-8")
        lines.append("SMOKE exe=%s host=%s/%s python=%s" % (exe.name, platform.machine(), platform.system(), platform.python_version()))
        proc = subprocess.Popen(
            [str(exe_copy)],
            cwd=str(root),
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            text=True,
            encoding="utf-8",
            errors="replace",
        )
        base = "http://127.0.0.1:18890/why1980/"
        deadline = time.time() + args.timeout
        status = None
        body = b""
        while time.time() < deadline:
            if proc.poll() is not None:
                break
            try:
                status, body = http_get(base)
                if status == 200:
                    break
            except (urllib.error.URLError, OSError):
                pass
            time.sleep(0.25)
        if status != 200:
            tail = ""
            if proc.poll() is not None:
                try:
                    tail = (proc.communicate(timeout=2)[0] or "").strip()
                except Exception:
                    pass
            lines.append("SMOKE FAIL 启动后未在 %ss 内返回 200（最后状态 %r，进程状态 %r）%s" % (args.timeout, status, proc.poll(), (" 输出：" + tail) if tail else ""))
            return finish_smoke(args, lines, False, root, proc)
        if marker.encode() not in body:
            lines.append("SMOKE FAIL /why1980/ 返回 200 但内容不含预期标记")
            return finish_smoke(args, lines, False, root, proc)
        lines.append("SMOKE ok GET /why1980/ -> 200，含预期页面内容（进程 pid=%s）" % proc.pid)
        # 未列入 assets.json 的文件即使位于 site/ 也必须被拒绝；assets.json 本身也不可访问
        for blocked in ("secret.txt", "assets.json"):
            st, _ = http_get(base + blocked)
            if st != 404:
                lines.append("SMOKE FAIL 未登记路径 /why1980/%s 期望 404，实际 %s" % (blocked, st))
                return finish_smoke(args, lines, False, root, proc)
            lines.append("SMOKE ok GET /why1980/%s -> 404（未登记路径被拒绝）" % blocked)
        proc.terminate()
        try:
            out, _ = proc.communicate(timeout=10)
        except subprocess.TimeoutExpired:
            proc.kill()
            out, _ = proc.communicate(timeout=5)
            lines.append("SMOKE FAIL 终止信号后 10 秒未退出，已强制结束")
            for line in (out or "").splitlines():
                lines.append("SMOKE log: " + line)
            return finish_smoke(args, lines, False, root, proc)
        for line in (out or "").splitlines():
            lines.append("SMOKE log: " + line)
        lines.append("SMOKE ok 进程已退出 returncode=%s" % proc.returncode)
        ok = True
        lines.append("SMOKE OK %s：启动、HTTP 200、未登记路径 404、终止退出均通过" % exe.name)
        return finish_smoke(args, lines, ok, root, proc)
    finally:
        if proc is not None and proc.poll() is None:
            proc.kill()
            try:
                proc.wait(timeout=5)
            except Exception:
                pass
        cleanup_smoke_dir(root)


def finish_smoke(args, lines, ok, root, proc):
    text = "\n".join(lines) + "\n"
    sys.stdout.write(text)
    if args.log:
        try:
            Path(args.log).parent.mkdir(parents=True, exist_ok=True)
            Path(args.log).write_text(text, encoding="utf-8", newline="\n")
        except OSError as exc:
            print("SMOKE FAIL 写日志失败：%s" % exc)
            ok = False
    return 0 if ok else 1


def cleanup_smoke_dir(root):
    for _ in range(10):
        try:
            shutil.rmtree(root)
            return
        except OSError:
            time.sleep(0.3)
    print("警告：临时目录未能删除：%s（可手动清理）" % root, file=sys.stderr)


def main(argv=None):
    # Windows 重定向输出默认 cp1252，中文提示会抛 UnicodeEncodeError；统一改为 UTF-8。
    for name in ("stdout", "stderr"):
        stream = getattr(sys, name, None)
        try:
            stream.reconfigure(encoding="utf-8", errors="replace")
        except (AttributeError, ValueError):
            pass
    ap = argparse.ArgumentParser(description="Go 启动器可复现构建、校验与启动冒烟（固定 Go %s）" % GO_VERSION)
    sub = ap.add_subparsers(dest="cmd", required=True)

    p = sub.add_parser("build", help="用本机 Go %s 重建目标可执行文件" % GO_VERSION)
    p.add_argument("--out", required=True, help="输出目录")
    p.add_argument("--go", help="go 可执行文件路径（默认取 $GO 或 PATH）")
    p.add_argument("--target", action="append", help="只构建指定目标，如 linux/amd64；可重复")
    p.set_defaults(func=cmd_build)

    p = sub.add_parser("check", help="校验可执行文件与 Launcher/launcher-build.json 一致")
    p.add_argument("--dir", default=str(REPO_ROOT), help="可执行文件所在目录（默认仓库根目录）")
    p.add_argument("--record", default=str(RECORD_PATH), help="构建记录 JSON 路径")
    p.add_argument("--target", action="append", help="只校验指定目标；默认校验记录内全部目标")
    p.set_defaults(func=cmd_check)

    p = sub.add_parser("generate", help="重建六个目标并重写构建记录（修改 start.go 或升级工具链后使用）")
    p.add_argument("--go", help="go 可执行文件路径（默认取 $GO 或 PATH）")
    p.add_argument("--record", default=str(RECORD_PATH), help="写入的构建记录 JSON 路径")
    p.set_defaults(func=cmd_generate)

    p = sub.add_parser("smoke", help="在临时目录启动可执行文件，校验 HTTP 访问、未登记路径拦截与退出")
    p.add_argument("--exe", required=True, help="待测可执行文件")
    p.add_argument("--log", help="同时把冒烟记录写入该文件")
    p.add_argument("--timeout", type=float, default=20.0, help="等待服务就绪的秒数（默认 20）")
    p.set_defaults(func=cmd_smoke)

    args = ap.parse_args(argv)
    rc = args.func(args)
    raise SystemExit(rc if isinstance(rc, int) else 0)


if __name__ == "__main__":
    main()
