#!/usr/bin/env python3
"""本地只读静态演示服务（公开仓库唯一的站点演示入口）。

只读提供 site/，固定绑定回环地址 127.0.0.1：
- 仅允许 GET/HEAD，其余请求返回 405；
- 禁止目录列表（没有 index.html 的目录返回 404）；
- 不写任何文件，仅用于本机阅读与验收演示。

公开库不包含部署/发布脚本；正式发布入口只保留在私有仓库。

用法：
  python src/serve.py                # http://127.0.0.1:18859/
  python src/serve.py --port 18890   # 指定端口（0 表示自动选择空闲端口）
"""
import argparse
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "site"
HOST = "127.0.0.1"
DEFAULT_PORT = 18859


class DemoHandler(SimpleHTTPRequestHandler):
    server_version = "why1980-local-demo"

    def list_directory(self, path):
        self.send_error(404, "Not Found")
        return None

    def _method_not_allowed(self):
        self.send_response(405)
        self.send_header("Allow", "GET, HEAD")
        self.send_header("Content-Length", "0")
        self.end_headers()

    do_POST = do_PUT = do_DELETE = do_PATCH = do_OPTIONS = _method_not_allowed

    def log_message(self, fmt, *args):
        if not getattr(self.server, "quiet", False):
            sys.stderr.write("[serve] %s - %s\n" % (self.address_string(), fmt % args))


class LocalServer(ThreadingHTTPServer):
    daemon_threads = True
    allow_reuse_address = True


def main(argv=None):
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(errors="replace")
        except (AttributeError, ValueError, OSError):
            pass
    ap = argparse.ArgumentParser(
        description="本地只读静态演示服务（公开仓库；正式发布入口在私有仓库）"
    )
    ap.add_argument(
        "--port",
        type=int,
        default=DEFAULT_PORT,
        help="监听端口 0-65535（默认 %d；0 表示自动选择空闲端口）" % DEFAULT_PORT,
    )
    ap.add_argument("--quiet", action="store_true", help="不打印请求日志")
    args = ap.parse_args(argv)
    if not (0 <= args.port <= 65535):
        ap.error("--port 必须为 0-65535")
    site = SITE.resolve()
    if not (site / "index.html").is_file():
        sys.stderr.write("未找到 site/index.html：请在完整仓库或发行包根目录运行\n")
        return 2
    try:
        handler = partial(DemoHandler, directory=str(site))
        httpd = LocalServer((HOST, args.port), handler)
    except OSError as exc:
        sys.stderr.write("无法监听 %s:%s：%s\n" % (HOST, args.port, exc))
        return 2
    httpd.quiet = bool(args.quiet)
    port = httpd.server_address[1]
    print(
        "本地演示：http://%s:%d/  （只读提供 site/，仅本机可访问；Ctrl+C 退出）"
        % (HOST, port),
        flush=True,
    )
    try:
        httpd.serve_forever(poll_interval=0.2)
    except KeyboardInterrupt:
        pass
    finally:
        httpd.server_close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
