#!/usr/bin/env python3
"""生成/校验项目总清单 Launcher/project.sha256（校验仅用 Python 标准库）。

用法:
    python src/manifest.py                 # 校验（等同 verify）
    python src/manifest.py verify          # 校验文件集合与全部 SHA-256
    python src/manifest.py generate        # 按当前实际字节重新生成清单

可选参数:
    --root DIR       指定待校验/生成清单的根目录（默认：本脚本所在项目的根目录）
    --manifest PATH  指定清单文件（默认：<root>/Launcher/project.sha256；相对路径相对 root）

清单格式: 每行 "<64位小写sha256><两个空格><相对路径>"，UTF-8 编码、LF 换行；
按路径大小写不敏感排序；不包含清单自身。

文件集合的确定方式:
- 含 .git/ 的仓库检出：使用 git ls-files 的跟踪文件集合（忽略本地未入库缓存）；
- 无 .git/ 的解压目录/发行包：遍历目录全部文件（仅忽略清单自身），多余文件即失败。
校验时缺项、摘要不符或未登记的多余文件都会导致非零退出码。
"""
import argparse
import hashlib
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
DEFAULT_ROOT = os.path.dirname(HERE)
DEFAULT_MANIFEST = "Launcher/project.sha256"
LINE_RE = re.compile(r"^([0-9a-f]{64})  (.+)$")
CHUNK = 4 * 1024 * 1024


class ManifestError(Exception):
    pass


def sha256_file(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for block in iter(lambda: f.read(CHUNK), b""):
            h.update(block)
    return h.hexdigest()


def safe_relpath(rel):
    if not rel or rel.startswith("/") or "\\" in rel or rel.startswith("~"):
        return False
    if re.match(r"^[A-Za-z]:", rel):
        return False
    parts = rel.split("/")
    if any(p in ("", ".", "..") for p in parts):
        return False
    if "\x00" in rel:
        return False
    return True


def norm_key(rel):
    return (rel.lower(), rel)


def collect_repo_files(root, manifest_rel):
    proc = subprocess.run(["git", "-C", root, "ls-files", "-z"],
                          stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    if proc.returncode != 0:
        raise ManifestError("git ls-files 失败: " + proc.stderr.decode("utf-8", "replace").strip())
    files = []
    for raw in proc.stdout.split(b"\0"):
        if not raw:
            continue
        rel = raw.decode("utf-8")
        if rel == manifest_rel:
            continue
        if not safe_relpath(rel):
            raise ManifestError("仓库跟踪路径非法: %r" % rel)
        files.append(rel)
    files.sort(key=norm_key)
    return files


def collect_dir_files(root, manifest_rel):
    files = []
    root = os.path.abspath(root)
    for dirpath, dirnames, filenames in os.walk(root):
        rel_dir = os.path.relpath(dirpath, root).replace(os.sep, "/")
        if rel_dir == ".":
            dirnames[:] = [d for d in dirnames if d != ".git"]
        dirnames.sort()
        for name in sorted(filenames):
            full = os.path.join(dirpath, name)
            rel = name if rel_dir == "." else rel_dir + "/" + name
            if rel == manifest_rel:
                continue
            if os.path.islink(full):
                raise ManifestError("拒绝符号链接: " + rel)
            if not os.path.isfile(full):
                raise ManifestError("非常规文件: " + rel)
            files.append(rel)
    files.sort(key=norm_key)
    return files


def collect_actual(root, manifest_rel):
    if os.path.isdir(os.path.join(root, ".git")):
        return collect_repo_files(root, manifest_rel), "git"
    return collect_dir_files(root, manifest_rel), "dir"


def parse_manifest(path):
    try:
        with open(path, "rb") as f:
            raw = f.read()
    except OSError as e:
        raise ManifestError("无法读取清单: %s" % e)
    try:
        text = raw.decode("utf-8")
    except UnicodeDecodeError as e:
        raise ManifestError("清单不是有效 UTF-8: %s" % e)
    if not text.endswith("\n"):
        raise ManifestError("清单末尾缺少换行符")
    entries = {}
    for lineno, line in enumerate(text.split("\n")[:-1], 1):
        if line.endswith("\r"):
            raise ManifestError("第 %d 行使用了 CRLF，清单必须为 LF" % lineno)
        m = LINE_RE.match(line)
        if not m:
            raise ManifestError("第 %d 行格式错误" % lineno)
        digest, rel = m.group(1), m.group(2)
        if not safe_relpath(rel):
            raise ManifestError("第 %d 行路径非法: %r" % (lineno, rel))
        if rel in entries:
            raise ManifestError("第 %d 行路径重复: %s" % (lineno, rel))
        entries[rel] = digest
    if not entries:
        raise ManifestError("清单为空")
    return entries


def cmd_verify(root, manifest_path, manifest_rel):
    if not os.path.isfile(manifest_path):
        raise ManifestError("找不到清单: " + manifest_path)
    entries = parse_manifest(manifest_path)
    if manifest_rel in entries:
        raise ManifestError("清单不应包含自身: " + manifest_rel)
    actual, mode = collect_actual(root, manifest_rel)
    actual_set = set(actual)
    entry_set = set(entries)
    missing = set(entry_set - actual_set)
    extra = sorted(actual_set - entry_set, key=norm_key)
    mismatched = []
    checked = 0
    for rel in sorted(entry_set & actual_set, key=norm_key):
        full = os.path.join(root, *rel.split("/"))
        if not os.path.isfile(full):
            missing.add(rel)
            continue
        if sha256_file(full) != entries[rel]:
            mismatched.append(rel)
        checked += 1
    missing = sorted(missing, key=norm_key)
    ok = not (missing or extra or mismatched)
    print("清单: %s（模式: %s）" % (manifest_path, "git 跟踪" if mode == "git" else "目录全部文件"))
    print("校验文件: %d  缺失: %d  摘要不符: %d  多余: %d" % (
        checked, len(missing), len(mismatched), len(extra)))
    for title, items in (("缺失", missing), ("摘要不符", mismatched), ("多余", extra)):
        for rel in items[:20]:
            print("  [%s] %s" % (title, rel))
        if len(items) > 20:
            print("  [%s] ... 其余 %d 项" % (title, len(items) - 20))
    if not ok:
        return 1
    print("OK: 清单与文件集合、全部摘要一致")
    return 0


def cmd_generate(root, manifest_path, manifest_rel):
    files, mode = collect_actual(root, manifest_rel)
    lines = []
    for rel in files:
        full = os.path.join(root, *rel.split("/"))
        if not os.path.isfile(full):
            raise ManifestError("待生成清单的文件不存在: " + rel)
        lines.append("%s  %s" % (sha256_file(full), rel))
    data = ("\n".join(lines) + "\n").encode("utf-8")
    tmp = manifest_path + ".tmp"
    try:
        with open(tmp, "wb") as f:
            f.write(data)
        os.replace(tmp, manifest_path)
    finally:
        if os.path.exists(tmp):
            os.remove(tmp)
    print("已生成清单: %s（%d 条，%d 字节，模式: %s）" % (
        manifest_path, len(lines), len(data), "git 跟踪" if mode == "git" else "目录全部文件"))
    return 0


def main(argv=None):
    parser = argparse.ArgumentParser(description="校验或生成 Launcher/project.sha256 总清单")
    sub = parser.add_subparsers(dest="command")
    for name, help_text in (("verify", "校验文件集合与全部 SHA-256（默认）"),
                            ("generate", "按当前实际字节重新生成清单")):
        sp = sub.add_parser(name, help=help_text)
        sp.add_argument("--root", default=None, help="根目录（默认：项目根目录）")
        sp.add_argument("--manifest", default=None, help="清单路径（默认：Launcher/project.sha256）")
    args = parser.parse_args(argv)
    command = args.command or "verify"
    root = os.path.abspath(getattr(args, "root", None) or DEFAULT_ROOT)
    mp = getattr(args, "manifest", None) or DEFAULT_MANIFEST
    if not os.path.isabs(mp):
        mp = os.path.join(root, mp)
    mp = os.path.abspath(mp)
    manifest_rel = os.path.relpath(mp, root).replace(os.sep, "/")
    if manifest_rel == ".." or manifest_rel.startswith("../"):
        raise ManifestError("清单必须位于根目录内: " + mp)
    if not os.path.isdir(root):
        raise ManifestError("根目录不存在: " + root)
    if command == "generate":
        return cmd_generate(root, mp, manifest_rel)
    return cmd_verify(root, mp, manifest_rel)


if __name__ == "__main__":
    try:
        sys.exit(main())
    except ManifestError as e:
        print("FAIL: %s" % e, file=sys.stderr)
        sys.exit(2)
