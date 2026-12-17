"""P1-09 第三方组件与打包资源反向核对（仅标准库）。

从最终分发包（仓库跟踪文件集合，或 --root 指定的解压目录）反向枚举脚本、字体、
WASM、模型权重、原生组件与通知文件，对照 THIRD_PARTY_MANIFEST.json 校验：
- 每个第三方文件都登记了组件、字节数与 SHA-256，且没有未登记的脚本/字体/WASM/权重/原生组件；
- 每个第三方组件都有许可依据与非空通知文件，通知文件内容含预期标记且摘要一致；
- site/credits.txt 引用了全部组件与通知文件；
- package.json / package-lock.json 声明依赖与 Launcher/build-deps.txt 已归入分发组件或构建期工具；
- 四份 package-lock.json（根、work/vendor、work/lab、work/esbuild-win）的 resolved 均使用默认源 registry.npmjs.org 且带 sha512 integrity（国内镜像为可选 --registry 配置）；
- work/lab/package.json 独立实验工具包依赖登记在 build_tools.lab_npm，且不直接声明平台专用包；
- work/vendor/package.json 静态资源上游包登记为对应分发组件的 npm 来源，版本与组件一致。

用法：
  python work/check_licenses.py                 # 校验当前仓库（git ls-files 为最终包文件集合）
  python work/check_licenses.py --root DIR      # 校验解压后的最终包目录（遍历全部文件）
  python work/check_licenses.py --edition ai    # 强制按 AI 完整版要求校验 reader.gguf 存在
  python work/check_licenses.py --write         # 刷新清单中的大小/摘要与构建工具列表并重写清单/Markdown
"""
import argparse
import fnmatch
import hashlib
import json
import os
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MANIFEST_JSON = 'THIRD_PARTY_MANIFEST.json'
MANIFEST_MD = 'THIRD_PARTY_MANIFEST.md'
DANGEROUS_EXT = ('.js', '.mjs', '.cjs', '.css', '.wasm', '.onnx', '.gguf', '.woff', '.woff2', '.ttf', '.otf', '.exe', '.dll', '.so', '.dylib')
BINARY_MAGIC = (b'MZ', b'\x7fELF', b'\x00asm', b'GGUF')


def sha256_file(path):
    h = hashlib.sha256()
    with open(path, 'rb') as fh:
        for chunk in iter(lambda: fh.read(1024 * 1024), b''):
            h.update(chunk)
    return h.hexdigest()


def list_files(root, use_git):
    if use_git:
        out = subprocess.check_output(['git', 'ls-files', '-z'], cwd=str(root))
        return sorted(x for x in out.decode('utf-8').split('\0') if x)
    files = []
    for dirpath, dirnames, filenames in os.walk(root):
        dirnames[:] = sorted(d for d in dirnames if d not in ('.git', '__pycache__', 'node_modules'))
        for name in sorted(filenames):
            rel = Path(dirpath, name).relative_to(root).as_posix()
            files.append(rel)
    return sorted(files)


def parse_build_deps(root):
    p = root / 'Launcher' / 'build-deps.txt'
    out = []
    if not p.is_file():
        return out
    for line in p.read_text(encoding='utf-8').splitlines():
        line = line.strip()
        if not line or line.startswith('#'):
            continue
        if '==' in line:
            name, version = line.split('==', 1)
            out.append((name.strip(), version.strip()))
    return out


LOCK_FILES = ('package-lock.json', 'work/vendor/package-lock.json', 'work/lab/package-lock.json', 'work/esbuild-win/package-lock.json')
DEFAULT_REGISTRY_PREFIX = 'https://registry.npmjs.org/'


def check_lock_registry(root, errors):
    for rel in LOCK_FILES:
        p = root / rel
        if not p.is_file():
            if rel == 'package-lock.json':
                errors.append('缺少 package-lock.json')
            continue
        try:
            lock = json.loads(p.read_text(encoding='utf-8'))
        except Exception as e:
            errors.append('锁文件无法解析：%s：%s' % (rel, e))
            continue
        for k, v in (lock.get('packages') or {}).items():
            if not k:
                continue
            resolved = v.get('resolved') or ''
            if not resolved.startswith(DEFAULT_REGISTRY_PREFIX):
                errors.append('锁文件 resolved 非默认源（应为 registry.npmjs.org，镜像通过 --registry 可选配置）：%s %s %s' % (rel, k, resolved or '(missing)'))
            if not (v.get('integrity') or '').startswith('sha512-'):
                errors.append('锁文件条目缺少 sha512 integrity：%s %s' % (rel, k))
    return


def parse_package_lock(root):
    p = root / 'package-lock.json'
    if not p.is_file():
        return {}
    data = json.loads(p.read_text(encoding='utf-8'))
    return data.get('packages') or {}


def parse_package_json(root):
    p = root / 'package.json'
    if not p.is_file():
        return {}
    return json.loads(p.read_text(encoding='utf-8')).get('dependencies') or {}

def parse_lab_package(root):
    p = root / 'work' / 'lab' / 'package.json'
    lock = root / 'work' / 'lab' / 'package-lock.json'
    if not p.is_file():
        return None, {}
    deps = json.loads(p.read_text(encoding='utf-8')).get('dependencies') or {}
    lp = {}
    if lock.is_file():
        lp = (json.loads(lock.read_text(encoding='utf-8')).get('packages') or {})
    return deps, lp


def parse_vendor_package(root):
    p = root / 'work' / 'vendor' / 'package.json'
    lock = root / 'work' / 'vendor' / 'package-lock.json'
    if not p.is_file():
        return None, {}
    deps = json.loads(p.read_text(encoding='utf-8')).get('dependencies') or {}
    vp = {}
    if lock.is_file():
        vp = (json.loads(lock.read_text(encoding='utf-8')).get('packages') or {})
    return deps, vp


def render_markdown(man):
    lines = []
    lines.append('# 第三方组件与打包资源物料表（THIRD_PARTY_MANIFEST）')
    lines.append('')
    lines.append('核对日期：%s' % man.get('verified_at', ''))
    lines.append('')
    lines.append(man.get('notes', ''))
    lines.append('')
    lines.append('本文件与同目录 `THIRD_PARTY_MANIFEST.json` 由 `work/check_licenses.py --write` 生成或刷新；逐文件摘要以 JSON 为准。')
    lines.append('')
    lines.append('## 分发组件总表')
    lines.append('')
    lines.append('| 组件 | 版本 | 许可 | 版权/归属 | 修改说明 | 通知文件 |')
    lines.append('| --- | --- | --- | --- | --- | --- |')
    for c in man['components']:
        notices = '<br>'.join('`%s`' % n['path'] for n in c['notices'])
        lines.append('| %s (`%s`) | %s | %s | %s | %s | %s |' % (
            c['name'], c['id'], c['version'], c['license'], c['copyright'].replace('|', '\\|'),
            c['modifications'].replace('|', '\\|'), notices))
    lines.append('')
    lines.append('## 逐文件清单')
    lines.append('')
    for c in man['components']:
        lines.append('### %s（%s）' % (c['name'], c['id']))
        lines.append('')
        lines.append('- 上游：%s' % '；'.join(c['upstream']))
        lines.append('- 许可依据：%s' % c['license_basis'])
        if c.get('embedded_packages'):
            lines.append('- 内嵌/ vendored 包：%s' % '、'.join(c['embedded_packages']))
        lines.append('- 修改说明：%s' % c['modifications'])
        if c['files']:
            lines.append('')
            lines.append('| 文件 | 字节数 | SHA-256 | 角色/说明 | 分发要求 |')
            lines.append('| --- | ---: | --- | --- | --- |')
            for f in c['files']:
                req = '必须' if f.get('required', True) else '可选（%s）' % f.get('edition', 'AI 版')
                lines.append('| `%s` | %d | `%s` | %s | %s |' % (f['path'], f['size'], f['sha256'], f.get('role', ''), req))
        else:
            lines.append('')
            lines.append('- 文件：无独立分发文件（%s）' % c.get('files_note', '内嵌于其它组件'))
        lines.append('')
        lines.append('通知文件：')
        for n in c['notices']:
            lines.append('- `%s`（%d 字节，SHA-256 `%s`，标记：%s）' % (n['path'], n['size'], n['sha256'], n['marker']))
        lines.append('')
    lines.append('## 构建期工具（不随最终分发包分发代码/二进制）')
    lines.append('')
    bt = man.get('build_tools', {})
    if bt.get('npm'):
        lines.append('| npm 包 | 版本 | 许可 | 说明 |')
        lines.append('| --- | --- | --- | --- |')
        for t in bt['npm']:
            lines.append('| `%s` | %s | %s | %s |' % (t['name'], t['version'], t.get('license', ''), t.get('note', '')))
        lines.append('')
        lines.append('静态资源上游 npm 包见各组件 `source_packages`；声明在独立工具包 `work/vendor/`（不随根 `npm ci` 安装；再生脚本 `work/vendor/sync.mjs`）。')
        lines.append('')
    if bt.get('lab_npm'):
        lines.append('独立实验工具包 `work/lab/`（不参与主构建与验收，主 `package.json` 不安装；平台专用原生包由上游按平台选择）：')
        lines.append('')
        lines.append('| npm 包 | 版本 | 许可 | 说明 |')
        lines.append('| --- | --- | --- | --- |')
        for t in bt['lab_npm']:
            lines.append('| `%s` | %s | %s | %s |' % (t['name'], t['version'], t.get('license', ''), t.get('note', '')))
        lines.append('')
    if bt.get('python'):
        lines.append('Python 构建/验收依赖（名称==版本，详见 `Launcher/build-deps.txt`）：')
        lines.append('')
        lines.append('`' + '`、`'.join('%s==%s' % (t['name'], t['version']) for t in bt['python']) + '`')
        lines.append('')
    lines.append('## 自有内容与权利边界分类')
    lines.append('')
    lines.append('- 自有代码与文档：%s（%s，见 `%s`；匹配规则见 JSON `own.patterns`）' % (
        man['own']['name'], man['own']['license'], man['own']['license_file']))
    for c in man.get('content', {}).get('buckets', []):
        lines.append('- %s：%s（匹配规则见 JSON `content.buckets`）' % (c['name'], c['note']))
    lines.append('')
    return '\n'.join(lines).rstrip('\n') + '\n'


def refresh_manifest(root, man):
    for c in man['components']:
        for f in c['files']:
            p = root / f['path']
            if p.is_file():
                f['size'] = p.stat().st_size
                f['sha256'] = sha256_file(p)
        for n in c['notices']:
            p = root / n['path']
            if p.is_file():
                n['size'] = p.stat().st_size
                n['sha256'] = sha256_file(p)
    # 构建工具列表：从 package.json / package-lock.json 与 Launcher/build-deps.txt 刷新
    deps = parse_package_json(root)
    lock = parse_package_lock(root)
    source_pkgs = {}
    for c in man['components']:
        for sp in c.get('source_packages', []):
            if sp.get('ecosystem') == 'npm':
                source_pkgs[sp['name']] = c
    npm_tools = []
    for name in sorted(deps):
        if name in source_pkgs:
            continue
        info = lock.get('node_modules/' + name) or {}
        old = next((t for t in man.get('build_tools', {}).get('npm', []) if t['name'] == name), {})
        npm_tools.append({
            'name': name,
            'version': info.get('version', old.get('version', '')),
            'license': info.get('license', old.get('license', '')),
            'note': old.get('note', '仅构建期/未随最终分发包分发'),
        })
    man.setdefault('build_tools', {})['npm'] = npm_tools
    lab_deps, lab_lock = parse_lab_package(root)
    if lab_deps is not None:
        lab_tools = []
        for name in sorted(lab_deps):
            info = lab_lock.get('node_modules/' + name) or {}
            old = next((t for t in man.get('build_tools', {}).get('lab_npm', []) if t['name'] == name), {})
            lab_tools.append({
                'name': name,
                'version': info.get('version', old.get('version', '')),
                'license': info.get('license', old.get('license', '')),
                'note': old.get('note', '仅 work/lab 独立实验工具包声明，主包不安装；平台原生包由上游按平台选择'),
            })
        man['build_tools']['lab_npm'] = lab_tools
    man['build_tools']['python'] = [
        {'name': n, 'version': v, 'note': '构建/验收环境依赖，未随最终分发包分发'}
        for n, v in parse_build_deps(root)
    ]
    return man


def check(root, edition='auto', use_git=True):
    errors = []
    manifest_path = root / MANIFEST_JSON
    if not manifest_path.is_file():
        print('ERROR: 缺少 %s' % MANIFEST_JSON)
        return 2
    try:
        man = json.loads(manifest_path.read_text(encoding='utf-8'))
    except Exception as e:
        print('ERROR: %s 不是有效 JSON：%s' % (MANIFEST_JSON, e))
        return 2
    if man.get('schema') != 'why1980-third-party-manifest-v1':
        print('ERROR: 物料表 schema 不受支持：%r' % man.get('schema'))
        return 2
    if not (root / MANIFEST_MD).is_file():
        errors.append('缺少人读物料表 %s' % MANIFEST_MD)
    files = list_files(root, use_git)
    file_set = set(files)

    model = root / 'site' / 'ai' / 'reader.gguf'
    if edition == 'auto':
        edition = 'ai' if model.is_file() else 'base'
    if edition not in ('base', 'ai'):
        print('ERROR: --edition 只能是 auto/base/ai')
        return 2

    comp_files = {}
    notices = {}
    for c in man.get('components', []):
        cid = c.get('id', '?')
        if not c.get('name') or not c.get('version') or not c.get('license') or not c.get('copyright'):
            errors.append('组件 %s 缺少 name/version/license/copyright' % cid)
        if not c.get('notices'):
            errors.append('组件 %s 未登记通知文件' % cid)
        if not c.get('upstream'):
            errors.append('组件 %s 缺少上游来源' % cid)
        for f in c.get('files', []):
            path = f['path']
            if path in comp_files:
                errors.append('第三方文件重复登记：%s (%s / %s)' % (path, comp_files[path][0], cid))
            comp_files[path] = (cid, f)
        for n in c.get('notices', []):
            path = n['path']
            if path in notices:
                errors.append('通知文件重复登记：%s' % path)
            notices[path] = (cid, n)

    # 1) 第三方文件与通知文件校验
    seen_comp = set()
    seen_notice = set()
    for path, (cid, f) in sorted(comp_files.items()):
        p = root / path
        required = f.get('required', True)
        edition_req = f.get('edition')
        if not p.is_file():
            if required or (edition == 'ai' and edition_req == 'ai') or model.is_file():
                errors.append('缺少第三方文件：%s（组件 %s）' % (path, cid))
            continue
        if required and path not in file_set and use_git:
            errors.append('第三方文件未纳入版本控制/最终包：%s（组件 %s）' % (path, cid))
        if p.stat().st_size != f.get('size') or sha256_file(p) != f.get('sha256'):
            errors.append('第三方文件大小或 SHA-256 与物料表不符：%s（组件 %s）' % (path, cid))
        seen_comp.add(path)
    for path, (cid, n) in sorted(notices.items()):
        p = root / path
        if not p.is_file():
            errors.append('缺少通知文件：%s（组件 %s）' % (path, cid))
            continue
        if use_git and path not in file_set:
            errors.append('通知文件未纳入版本控制/最终包：%s（组件 %s）' % (path, cid))
        if p.stat().st_size != n.get('size') or sha256_file(p) != n.get('sha256'):
            errors.append('通知文件大小或 SHA-256 与物料表不符：%s' % path)
        marker = n.get('marker', '')
        if not marker:
            errors.append('通知文件未登记内容标记：%s' % path)
        else:
            try:
                txt = p.read_text(encoding='utf-8', errors='replace')
            except Exception:
                txt = ''
            if marker not in txt:
                errors.append('通知文件缺少预期许可标记 %r：%s' % (marker, path))
        seen_notice.add(path)

    # 2) 反向枚举：其它文件只能落在自有/内容分类中，不能有未登记的脚本/字体/WASM/权重/原生组件
    content_buckets = man.get('content', {}).get('buckets', [])
    counts = {'own': 0, 'content': 0, 'component': 0, 'notice': 0}
    for path in files:
        if path in comp_files:
            if path in seen_comp:
                counts['component'] += 1
            continue
        if path in notices:
            counts['notice'] += 1
            continue
        p = root / path
        if any(fnmatch.fnmatch(path, pat) for pat in man.get('own', {}).get('patterns', [])):
            counts['own'] += 1
            continue
        # 非自有文件：不得出现未登记的脚本/字体/WASM/模型/原生组件
        if p.suffix.lower() in DANGEROUS_EXT:
            errors.append('未登记的脚本/字体/WASM/模型/原生组件文件：%s' % path)
            continue
        try:
            with open(p, 'rb') as fh:
                head = fh.read(8)
        except Exception:
            head = b''
        if any(head.startswith(m) for m in BINARY_MAGIC):
            errors.append('未登记的原生/二进制或模型组件文件（文件头匹配）：%s' % path)
            continue
        matched = None
        for b in content_buckets:
            if any(fnmatch.fnmatch(path, pat) for pat in b.get('patterns', [])):
                matched = b
                break
        if matched:
            counts['content'] += 1
            continue
        errors.append('文件未分类（既不在物料表/通知文件，也不属于自有或内容分类）：%s' % path)

    # 3) site/licenses 下的文件必须全部登记为通知文件
    for path in files:
        if path.startswith('site/licenses/') and path not in notices:
            errors.append('site/licenses 下的文件未登记到物料表通知文件：%s' % path)

    # 4) credits.txt 必须引用全部组件与通知文件
    credits = root / 'site' / 'credits.txt'
    if not credits.is_file():
        errors.append('缺少 site/credits.txt')
    else:
        text = credits.read_text(encoding='utf-8', errors='replace')
        for c in man.get('components', []):
            cname = c.get('credit_name') or c.get('name')
            if cname and cname not in text:
                errors.append('site/credits.txt 未列出组件：%s' % cname)
        for c in man.get('components', []):
            for n in c.get('notices', []):
                path = n['path']
                needle = path[5:] if path.startswith('site/') else path
                if needle not in text:
                    errors.append('site/credits.txt 未引用通知文件：%s' % needle)

    # 5) 依赖声明覆盖：package.json + package-lock + build-deps 与物料表一致
    deps = parse_package_json(root)
    lock = parse_package_lock(root)
    source_pkgs = {}
    for c in man.get('components', []):
        for sp in c.get('source_packages', []):
            if sp.get('ecosystem') == 'npm':
                source_pkgs[sp['name']] = (c, sp)
    bt_npm = {t['name']: t for t in man.get('build_tools', {}).get('npm', [])}
    for name in sorted(deps):
        if name in source_pkgs:
            c, sp = source_pkgs[name]
            installed = (lock.get('node_modules/' + name) or {}).get('version')
            if installed != sp.get('version') or sp.get('version') != c.get('version'):
                errors.append('npm 依赖版本与物料表不一致：%s installed=%s manifest=%s component=%s' % (
                    name, installed, sp.get('version'), c.get('version')))
        elif name not in bt_npm:
            errors.append('package.json 依赖未归类（既非分发组件也非构建工具）：%s' % name)
        else:
            installed = (lock.get('node_modules/' + name) or {}).get('version')
            if bt_npm[name].get('version') != installed:
                errors.append('构建工具版本与 package-lock 不一致：%s lock=%s manifest=%s' % (
                    name, installed, bt_npm[name].get('version')))

    vendor_deps, vendor_lock = parse_vendor_package(root)
    for name in sorted(vendor_deps or {}):
        if name not in source_pkgs:
            errors.append('work/vendor/package.json 依赖未归类（应仅声明有分发资产的组件 npm 来源）：%s' % name)
            continue
        c, sp = source_pkgs[name]
        installed = (vendor_lock.get('node_modules/' + name) or {}).get('version')
        if installed != sp.get('version') or sp.get('version') != c.get('version'):
            errors.append('静态资源上游版本与物料表不一致：%s installed=%s manifest=%s component=%s' % (
                name, installed, sp.get('version'), c.get('version')))
    if vendor_deps is not None:
        for name in sorted(source_pkgs):
            if name in vendor_deps and name in deps:
                errors.append('静态资源上游包不应同时声明在根 package.json（应只在 work/vendor）：%s' % name)
        for name in sorted(source_pkgs):
            if name not in deps and name not in vendor_deps:
                errors.append('分发组件声明的 npm 来源不在 package.json 或 work/vendor/package.json 中：%s' % name)
    else:
        for name in sorted(source_pkgs):
            if name not in deps:
                errors.append('分发组件声明的 npm 来源不在 package.json 或 work/vendor/package.json 中：%s' % name)

    py_deps = parse_build_deps(root)
    man_py = [(t['name'], t['version']) for t in man.get('build_tools', {}).get('python', [])]
    if py_deps and py_deps != man_py:
        missing = sorted(set(py_deps) - set(man_py))
        extra = sorted(set(man_py) - set(py_deps))
        if missing:
            errors.append('Launcher/build-deps.txt 中未登记的构建工具：%s' % ', '.join('%s==%s' % x for x in missing[:5]))
        if extra:
            errors.append('物料表列出的 Python 构建工具不在 Launcher/build-deps.txt：%s' % ', '.join('%s==%s' % x for x in extra[:5]))

    lab_deps, lab_lock = parse_lab_package(root)
    bt_lab = {t['name']: t for t in man.get('build_tools', {}).get('lab_npm', [])}
    if lab_deps is not None:
        for name in sorted(lab_deps):
            if name.startswith('@node-llama-cpp/'):
                errors.append('实验工具包不应直接声明平台专用包（应只依赖 node-llama-cpp 由上游按平台选择）：%s' % name)
            if name not in bt_lab:
                errors.append('work/lab/package.json 依赖未登记在 build_tools.lab_npm：%s' % name)
            else:
                installed = (lab_lock.get('node_modules/' + name) or {}).get('version')
                if installed and bt_lab[name].get('version') != installed:
                    errors.append('实验工具包版本与物料表不一致：%s lock=%s manifest=%s' % (name, installed, bt_lab[name]['version']))
            if name in deps:
                errors.append('实验工具包依赖不应再出现在主 package.json：%s' % name)
        for name in sorted(bt_lab):
            if name not in lab_deps:
                errors.append('物料表 lab_npm 列出的包不在 work/lab/package.json：%s' % name)
    elif bt_lab:
        errors.append('物料表登记了 lab_npm 但缺少 work/lab/package.json')

    check_lock_registry(root, errors)

    if errors:
        print('FAIL 第三方许可物料核对失败（%d 项，edition=%s）：' % (len(errors), edition))
        for e in errors[:80]:
            print('  - ' + e)
        if len(errors) > 80:
            print('  ... 其余 %d 项省略' % (len(errors) - 80))
        return 1
    print('OK: 许可物料表与最终分发文件一致（edition=%s）：组件 %d 个，第三方文件 %d 个，通知文件 %d 个，自有文件 %d 个，内容分类文件 %d 个，构建工具 npm %d 个 / 静态资源上游 %d 个 / 实验工具包 %d 个 / Python %d 个。' % (
        edition, len(man.get('components', [])), counts['component'], counts['notice'], counts['own'], counts['content'],
        len(bt_npm), len(vendor_deps or {}), len(bt_lab), len(man_py)))
    return 0


def main(argv=None):
    ap = argparse.ArgumentParser(description='P1-09 第三方组件与打包资源许可物料核对')
    ap.add_argument('--root', default=str(ROOT), help='仓库根目录或解压后的最终包目录')
    ap.add_argument('--edition', choices=('auto', 'base', 'ai'), default='auto', help='auto：site/ai/reader.gguf 存在则按 AI 版')
    ap.add_argument('--write', action='store_true', help='刷新摘要与构建工具列表并重写 JSON/Markdown 物料表')
    args = ap.parse_args(argv)
    root = Path(args.root).resolve()
    if not root.is_dir():
        print('ERROR: --root 不是目录：%s' % root)
        return 2
    use_git = (root / '.git').exists()
    if args.write:
        mpath = root / MANIFEST_JSON
        if not mpath.is_file():
            print('ERROR: 缺少 %s' % MANIFEST_JSON)
            return 2
        man = json.loads(mpath.read_text(encoding='utf-8'))
        man = refresh_manifest(root, man)
        mpath.write_text(json.dumps(man, ensure_ascii=False, indent=2) + '\n', encoding='utf-8', newline='\n')
        (root / MANIFEST_MD).write_text(render_markdown(man), encoding='utf-8', newline='\n')
        print('已刷新物料表：%s / %s' % (MANIFEST_JSON, MANIFEST_MD))
    return check(root, edition=args.edition, use_git=use_git)


if __name__ == '__main__':
    sys.exit(main())
