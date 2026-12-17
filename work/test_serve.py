#!/usr/bin/env python3
"""本地只读演示服务与公开仓库卫生检查（仅标准库，不需要已启动站点）。

用法：python work/test_serve.py
"""
import json
import re
import socket
import subprocess
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

for _s in (sys.stdout, sys.stderr):
    try:
        _s.reconfigure(encoding="utf-8", errors="replace")
    except (AttributeError, ValueError, OSError):
        pass

ROOT = Path(__file__).resolve().parent.parent
SERVE = ROOT / "src" / "serve.py"
SITE = ROOT / "site"
results = []
_OPENER = urllib.request.build_opener(urllib.request.ProxyHandler({}))


def ok(name, cond, detail=""):
    results.append((name, bool(cond), detail))
    text = ("PASS " if cond else "FAIL ") + name
    if detail:
        text += " :: " + str(detail)
    print(text, flush=True)


def http_get(url, method="GET", data=None, timeout=10):
    req = urllib.request.Request(url, data=data, method=method)
    try:
        with _OPENER.open(req, timeout=timeout) as resp:
            return resp.status, {k.lower(): v for k, v in resp.headers.items()}, resp.read()
    except urllib.error.HTTPError as exc:
        try:
            body = exc.read()
        except Exception:
            body = b""
        return exc.code, {k.lower(): v for k, v in exc.headers.items()}, body


def snapshot():
    paths = [SITE, SITE / "index.html", SITE / "assets.json", SITE / "sw.js"]
    out = {}
    for p in paths:
        st = p.stat()
        out[p.relative_to(ROOT).as_posix()] = (st.st_size, st.st_mtime_ns)
    return out


def free_port():
    s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    s.bind(("127.0.0.1", 0))
    port = s.getsockname()[1]
    s.close()
    return port


def start_serve(port):
    proc = subprocess.Popen(
        [sys.executable, str(SERVE), "--port", str(port), "--quiet"],
        cwd=str(ROOT),
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
        encoding="utf-8",
        errors="replace",
    )
    base = "http://127.0.0.1:%d/" % port
    end = time.time() + 12
    while time.time() < end:
        if proc.poll() is not None:
            break
        try:
            status, _, _ = http_get(base + "assets.json", timeout=2)
            if status == 200:
                return proc, base
        except Exception:
            pass
        time.sleep(0.1)
    try:
        out, err = proc.communicate(timeout=3)
    except Exception:
        proc.kill()
        out, err = proc.communicate()
    raise RuntimeError(
        "serve.py 未能启动：rc=%r out=%r err=%r"
        % (proc.returncode, (out or "")[-300:], (err or "")[-500:])
    )


def test_server():
    ok("src/serve.py 存在", SERVE.is_file())
    if not SERVE.is_file():
        return
    src = SERVE.read_text(encoding="utf-8")
    ok(
        "serve.py 固定只绑定回环地址且无对外监听参数",
        'HOST = "127.0.0.1"' in src and "--host" not in src and "0.0.0.0" not in src,
    )
    ok(
        "serve.py 仅使用标准库",
        all(x not in src for x in ("import requests", "import flask", "playwright")),
    )
    before = snapshot()
    port = free_port()
    try:
        proc, base = start_serve(port)
    except Exception as exc:
        ok("serve.py 启动并响应", False, exc)
        return
    try:
        ok("serve.py 启动并响应", True, base)
        st, hdr, body = http_get(base)
        ok(
            "GET / 返回 200 且为站点入口",
            st == 200 and b"<html" in body.lower() and len(body) > 500,
            (st, len(body)),
        )
        ok("GET / 返回 HTML 类型", "html" in hdr.get("content-type", ""), hdr.get("content-type"))
        st, _, body = http_get(base + "assets.json")
        doc = None
        try:
            doc = json.loads(body.decode("utf-8"))
        except Exception:
            pass
        ok(
            "GET /assets.json 返回 200 且为资源清单",
            st == 200 and isinstance(doc, dict) and "core" in doc and "semantic" in doc,
            (st, type(doc).__name__),
        )
        st, _, _ = http_get(base + "sw.js")
        ok("GET /sw.js 返回 200", st == 200, st)
        st, _, _ = http_get(base + "no-such-file-why1980.txt")
        ok("不存在路径返回 404", st == 404, st)
        st, _, body = http_get(base + "books/")
        ok(
            "无 index.html 的目录不列目录（返回 404）",
            st == 404 and b"Index of" not in body,
            (st, len(body)),
        )
        st, hdr, _ = http_get(base, method="POST", data=b"x=1")
        allow = hdr.get("allow", "").lower()
        ok(
            "POST 返回 405 且 Allow 仅为 GET/HEAD",
            st == 405 and "get" in allow and "head" in allow and "post" not in allow,
            (st, hdr.get("allow")),
        )
        st, _, _ = http_get(base + "assets.json", method="DELETE")
        ok("DELETE 返回 405", st == 405, st)
        leaks = []
        for probe in ("..%2fREADME.md", "%2e%2e/README.md", "..%2f..%2fREADME.md", "books/..%2f..%2fREADME.md"):
            try:
                st, _, body = http_get(base + probe)
            except Exception as exc:
                leaks.append((probe, "error", str(exc)))
                continue
            if st == 200 or b"MIT License" in body or "邦邦阅读器".encode("utf-8") in body:
                leaks.append((probe, st))
        ok("路径遍历请求被拒绝且不泄漏仓库外文件", not leaks, leaks)
        after = snapshot()
        diff = {k: (before[k], after[k]) for k in before if before[k] != after[k]}
        ok("访问站点前后 site/ 无任何写入（大小与 mtime 不变）", not diff, diff)
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=5)
            exited = True
        except Exception:
            proc.kill()
            proc.wait(timeout=5)
            exited = False
        ok("serve.py 可正常终止", exited)


def read_texts(tracked):
    texts = []
    if tracked is not None:
        pat = re.compile(
            r"^(src/[^/]+\.(py|js|sh)|work/[^/]+\.py|Launcher/(build\.py|start\.go)|README\.md|先读我\.txt|BUILD_INPUTS\.md)$"
        )
        for p in tracked:
            if pat.match(p):
                f = ROOT / p
                if f.is_file() and f.stat().st_size <= 2_000_000:
                    texts.append((p, f.read_text(encoding="utf-8", errors="replace")))
    else:
        cands = list((ROOT / "src").glob("*")) + list((ROOT / "work").glob("*.py"))
        cands += [ROOT / "Launcher" / "build.py", ROOT / "Launcher" / "start.go", ROOT / "README.md", ROOT / "先读我.txt", ROOT / "BUILD_INPUTS.md"]
        for f in cands:
            if f.is_file() and f.suffix in (".py", ".js", ".sh", ".go", ".md", ".txt") and f.stat().st_size <= 2_000_000:
                texts.append((f.relative_to(ROOT).as_posix(), f.read_text(encoding="utf-8", errors="replace")))
    return texts


def test_hygiene():
    tracked = None
    if (ROOT / ".git").exists():
        r = subprocess.run(
            ["git", "-C", str(ROOT), "ls-files"],
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
        )
        if r.returncode == 0:
            tracked = [x.strip() for x in r.stdout.splitlines() if x.strip()]
    readme = (ROOT / "README.md").read_text(encoding="utf-8", errors="replace") if (ROOT / "README.md").is_file() else ""
    is_public = "公开仓库" in readme and "私有开发库" not in readme
    if tracked is not None:
        bad = []
        for p in tracked:
            name = p.rsplit("/", 1)[-1]
            if p.startswith("work/") and re.fullmatch(r"deploy.*\.py", name):
                bad.append(p)
            if p in ("work/old-session.py", "work/offqa.py", "work/model.py", "work/study8.run", "work/upgrade8.run"):
                bad.append(p)
            if p.endswith((".run", ".pyc")):
                bad.append(p)
            if is_public and (p.startswith("deploy/") or p == "work/test_publish.py" or re.fullmatch(r"publish.*\.py", name)):
                bad.append(p)
        ok("跟踪集合不含部署/旧实验脚本", not bad, bad[:10])
    else:
        print("SKIP 非 git 目录（发行包/解压包）跳过跟踪集合检查", flush=True)

    texts = read_texts(tracked)
    ok("可扫描的脚本与文档非空", len(texts) >= 8, len(texts))
    forbidden = [
        ("禁用浏览器沙箱", "--no-" + "sandbox"),
        ("禁用 Web 安全", "--disable-" + "web-security"),
        ("不安全源白名单", "--unsafely-" + "treat-insecure-origin-as-secure"),
        ("禁用代理", "--no-" + "proxy-server"),
        ("固定 Chrome 通道单引号", "channel=" + "'chrome'"),
        ("固定 Chrome 通道双引号", 'channel=' + '"chrome"'),
        ("旧部署命令", "rs" + "ync"),
        ("旧部署目录", "/mnt/" + "data1"),
        ("内部服务地址", "10.43." + "4.19"),
        ("旧域名", ".corgi." + "plus"),
    ]
    hits = []
    for name, text in texts:
        for label, pat in forbidden:
            if pat in text:
                hits.append("%s: %s" % (name, label))
    ok("脚本与文档不含禁用沙箱、内部地址与旧部署命令", not hits, hits[:8])

    ip_re = re.compile(
        r"\b(?:10\.\d{1,3}\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3}|172\.(?:1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3})\b"
    )
    ip_hits = []
    for name, text in texts:
        m = ip_re.search(text)
        if m:
            ip_hits.append("%s: %s" % (name, m.group(0)))
    ok("脚本与文档不含私网 IP 地址", not ip_hits, ip_hits[:8])

    tests = [t for t in texts if re.match(r"^work/test.*\.py$", t[0])]
    ok("验收测试脚本存在", len(tests) >= 5, [t[0] for t in tests])
    bad_launch = []
    for name, text in tests:
        if "chromium.launch" not in text and "launch_persistent_context" not in text and name != "work/test_serve.py":
            continue
        for label, pat in forbidden[:6]:
            if pat in text:
                bad_launch.append("%s: %s" % (name, label))
    ok("浏览器验收脚本均使用默认沙箱且不固定 Chrome 通道", not bad_launch, bad_launch[:8])


def main():
    print("== 本地演示服务 ==", flush=True)
    test_server()
    print("== 公开脚本与文档卫生 ==", flush=True)
    test_hygiene()
    passed = sum(1 for _, c, _ in results if c)
    total = len(results)
    failed = [n for n, c, _ in results if not c]
    print("SUMMARY %d/%d%s" % (passed, total, ("；失败：" + "；".join(failed)) if failed else ""), flush=True)
    return 0 if passed == total else 1


if __name__ == "__main__":
    raise SystemExit(main())
