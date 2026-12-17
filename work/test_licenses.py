"""P1-09 许可物料反向核对测试：用最小最终包目录夹具验证正例与负例。

用法：python work/test_licenses.py
"""
import json
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CHECK = ROOT / 'work' / 'check_licenses.py'
results = []


def ok(name, cond, detail=''):
    results.append((name, bool(cond), detail))
    print(('PASS ' if cond else 'FAIL ') + name + (' :: ' + str(detail) if detail else ''), flush=True)


def link_or_copy(src, dst):
    dst.parent.mkdir(parents=True, exist_ok=True)
    try:
        os.link(src, dst)
    except OSError:
        shutil.copyfile(src, dst)


def build_fixture(man, dest):
    paths = ['site/credits.txt', 'package.json', 'package-lock.json', 'Launcher/build-deps.txt',
             'THIRD_PARTY_MANIFEST.json', 'THIRD_PARTY_MANIFEST.md',
             'work/lab/package.json', 'work/lab/package-lock.json',
             'work/vendor/package.json', 'work/vendor/package-lock.json',
             'work/esbuild-win/package.json', 'work/esbuild-win/package-lock.json']
    for c in man['components']:
        for f in c['files']:
            if f.get('required', True):
                paths.append(f['path'])
        for n in c['notices']:
            paths.append(n['path'])
    for rel in sorted(set(paths)):
        src = ROOT / rel
        assert src.is_file(), rel
        link_or_copy(src, dest / rel)


def unlink(path):
    try:
        path.unlink()
    except OSError:
        pass


def run_check(root, edition='base'):
    p = subprocess.run([sys.executable, str(CHECK), '--root', str(root), '--edition', edition],
                       capture_output=True)
    out = p.stdout.decode('utf-8', 'replace') + p.stderr.decode('utf-8', 'replace')
    return p.returncode, out


def main():
    man = json.loads((ROOT / 'THIRD_PARTY_MANIFEST.json').read_text(encoding='utf-8'))
    tmp = tempfile.mkdtemp(prefix='why_licenses_')
    try:
        # 正例：基础版最小最终包目录（无 reader.gguf）
        base = Path(tmp) / 'base'
        build_fixture(man, base)
        rc, out = run_check(base, 'base')
        ok('解压包目录（基础版）反向枚举通过', rc == 0 and 'OK:' in out, out.splitlines()[-1] if out else '')
        # AI 版要求 reader.gguf 存在
        rc, out = run_check(base, 'ai')
        ok('AI 版缺少 reader.gguf 时失败', rc != 0 and 'reader.gguf' in out, out.splitlines()[-1] if out else '')

        # 负例 1：缺少通知文件
        d = Path(tmp) / 'no_notice'
        build_fixture(man, d)
        unlink(d / 'site/licenses/katex-LICENSE.txt')
        rc, out = run_check(d, 'base')
        ok('缺少通知文件时失败', rc != 0 and '缺少通知文件' in out, out.splitlines()[0] if out else '')

        # 负例 2：第三方文件被改动 1 字节
        d = Path(tmp) / 'tamper'
        build_fixture(man, d)
        p = d / 'site/pinyin.js'
        data = bytearray(p.read_bytes())
        unlink(p)
        data[-1] ^= 0x01
        p.write_bytes(bytes(data))
        rc, out = run_check(d, 'base')
        ok('第三方文件篡改 1 字节时失败', rc != 0 and 'SHA-256 与物料表不符' in out, out.splitlines()[1] if len(out.splitlines()) > 1 else '')

        # 负例 3：加入未登记的 WASM / JS
        d = Path(tmp) / 'unknown'
        build_fixture(man, d)
        (d / 'site/unknown.wasm').write_bytes(b'\x00asm\x01\x00\x00\x00')
        rc, out = run_check(d, 'base')
        ok('未登记 WASM 文件被拒绝', rc != 0 and '未登记的脚本/字体/WASM/模型/原生组件文件' in out, '')
        (d / 'site/unknown.wasm').unlink()
        (d / 'site/unknown.js').write_text('console.log(1)', encoding='utf-8')
        rc, out = run_check(d, 'base')
        ok('未登记 JS 脚本被拒绝', rc != 0 and '未登记的脚本/字体/WASM/模型/原生组件文件' in out, '')

        # 负例 4：credits.txt 漏列组件
        d = Path(tmp) / 'credits'
        build_fixture(man, d)
        p = d / 'site/credits.txt'
        text = p.read_text(encoding='utf-8').replace('KaTeX', '数学排版')
        unlink(p)
        p.write_text(text, encoding='utf-8')
        rc, out = run_check(d, 'base')
        ok('credits.txt 漏列组件时失败', rc != 0 and '未列出组件：KaTeX' in out, '')

        # 负例 5：package.json 出现未归类依赖
        d = Path(tmp) / 'dep'
        build_fixture(man, d)
        p = d / 'package.json'
        pkg = json.loads(p.read_text(encoding='utf-8'))
        pkg['dependencies']['left-pad'] = '1.3.0'
        unlink(p)
        p.write_text(json.dumps(pkg, ensure_ascii=False, indent=2), encoding='utf-8')
        rc, out = run_check(d, 'base')
        ok('未归类 npm 依赖被拒绝', rc != 0 and '未归类' in out, '')

        # 负例 6：通知文件被替换为不含许可标记的同长度文本
        d = Path(tmp) / 'marker'
        build_fixture(man, d)
        p = d / 'site/licenses/llama.cpp-LICENSE.txt'
        unlink(p)
        p.write_text('not a license\n', encoding='utf-8')
        rc, out = run_check(d, 'base')
        ok('通知文件标记/sha 不符时失败', rc != 0 and '通知文件' in out, '')

        # 负例 7：实验工具包直接声明平台专用包
        d = Path(tmp) / 'lab_platform'
        build_fixture(man, d)
        p = d / 'work/lab/package.json'
        pkg = json.loads(p.read_text(encoding='utf-8'))
        pkg['dependencies']['@node-llama-cpp/linux-x64'] = '^3.22.3'
        unlink(p)
        p.write_text(json.dumps(pkg, ensure_ascii=False, indent=2), encoding='utf-8')
        rc, out = run_check(d, 'base')
        ok('实验工具包直接声明平台专用包被拒', rc != 0 and '实验工具包不应直接声明平台专用包' in out, '')

        # 负例 8：实验工具包依赖未登记 lab_npm
        d = Path(tmp) / 'lab_unlisted'
        build_fixture(man, d)
        mp = d / 'THIRD_PARTY_MANIFEST.json'
        m2 = json.loads(mp.read_text(encoding='utf-8'))
        m2.setdefault('build_tools', {})['lab_npm'] = []
        unlink(mp)
        mp.write_text(json.dumps(m2, ensure_ascii=False, indent=2), encoding='utf-8')
        rc, out = run_check(d, 'base')
        ok('实验工具包依赖未登记 lab_npm 时失败', rc != 0 and '未登记在 build_tools.lab_npm' in out, '')

        # 负例 9：静态资源工具包声明未归类依赖
        d = Path(tmp) / 'vendor_unclassified'
        build_fixture(man, d)
        p = d / 'work/vendor/package.json'
        pkg = json.loads(p.read_text(encoding='utf-8'))
        pkg['dependencies']['left-pad'] = '1.3.0'
        unlink(p)
        p.write_text(json.dumps(pkg, ensure_ascii=False, indent=2), encoding='utf-8')
        rc, out = run_check(d, 'base')
        ok('静态资源上游包未归类时失败', rc != 0 and 'work/vendor/package.json 依赖未归类' in out, '')

        # 负例 10：静态资源工具包锁定版本与物料表不一致
        d = Path(tmp) / 'vendor_version'
        build_fixture(man, d)
        p = d / 'work/vendor/package-lock.json'
        lk = json.loads(p.read_text(encoding='utf-8'))
        lk['packages']['node_modules/katex']['version'] = '0.18.0'
        unlink(p)
        p.write_text(json.dumps(lk, ensure_ascii=False, indent=2), encoding='utf-8')
        rc, out = run_check(d, 'base')
        ok('静态资源上游版本与物料表不一致时失败', rc != 0 and '静态资源上游版本与物料表不一致' in out, '')

        # 负例 11：锁文件 resolved 指回第三方镜像
        d = Path(tmp) / 'lock_mirror'
        build_fixture(man, d)
        p = d / 'package-lock.json'
        lk = json.loads(p.read_text(encoding='utf-8'))
        lk['packages']['node_modules/esbuild']['resolved'] = lk['packages']['node_modules/esbuild']['resolved'].replace('registry.npmjs.org', 'registry.npmmirror.com')
        unlink(p)
        p.write_text(json.dumps(lk, ensure_ascii=False, indent=2), encoding='utf-8')
        rc, out = run_check(d, 'base')
        ok('锁文件 resolved 指向镜像时失败', rc != 0 and '锁文件 resolved 非默认源' in out, '')

        # 负例 12：锁文件条目缺 integrity
        d = Path(tmp) / 'lock_no_integrity'
        build_fixture(man, d)
        p = d / 'work/lab/package-lock.json'
        lk = json.loads(p.read_text(encoding='utf-8'))
        del lk['packages']['node_modules/node-llama-cpp']['integrity']
        unlink(p)
        p.write_text(json.dumps(lk, ensure_ascii=False, indent=2), encoding='utf-8')
        rc, out = run_check(d, 'base')
        ok('锁文件条目缺 integrity 时失败', rc != 0 and '缺少 sha512 integrity' in out, '')
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    passed = sum(1 for _, c, _ in results if c)
    print('SUMMARY %d/%d' % (passed, len(results)), flush=True)
    if passed != len(results):
        sys.exit(1)


if __name__ == '__main__':
    main()
