#!/usr/bin/env node
// P2-01/P2-02/P2-03/P2-04 根 Node 依赖安装与打包核对：在仓库根目录 npm ci 之后运行（四平台通用，仅用 Node 标准库与已安装 esbuild）。
import { execSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import esbuild from 'esbuild';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const nm = path.join(root, 'node_modules');
const pkg = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'));
const lock = JSON.parse(readFileSync(path.join(root, 'package-lock.json'), 'utf8'));
const results = [];
function ok(name, cond, detail = '') {
  results.push([name, Boolean(cond)]);
  console.log((cond ? 'PASS ' : 'FAIL ') + name + (detail ? ' :: ' + detail : ''));
}
function sha256(buf) {
  return createHash('sha256').update(buf).digest('hex');
}

const deps = Object.keys(pkg.dependencies || {});
ok('根 package.json 直接依赖仅 esbuild（主构建打包器）', deps.length === 1 && deps[0] === 'esbuild', deps.join(', '));
const rootLockDeps = Object.keys(lock.packages?.['']?.dependencies || {});
ok(
  '根 package-lock.json 根依赖与 package.json 一致',
  rootLockDeps.length === deps.length && deps.every((n) => rootLockDeps.includes(n)),
  `package.json ${deps.length} / lock ${rootLockDeps.length}`
);
const rootRecord = lock.packages?.[''] || {};
ok(
  'package.json 与 package-lock.json 名称/版本一致',
  Boolean(pkg.name) && pkg.name === lock.name && pkg.version === lock.version,
  `package.json ${pkg.name}@${pkg.version} / lock ${lock.name}@${lock.version}`
);
ok(
  '锁文件根包记录（packages[""]）名称/版本与 package.json 一致',
  rootRecord.name === pkg.name && rootRecord.version === pkg.version,
  `root record ${rootRecord.name}@${rootRecord.version}`
);
let npmVersion = '(missing)';
try {
  npmVersion = execSync('npm --version', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 30000 }).trim();
} catch (err) {
  npmVersion = '(error: ' + (err && err.message ? err.message : String(err)) + ')';
}
const npmMajor = npmVersion.split('.')[0];
ok('npm 主版本固定为 10（锁文件格式稳定，CI 安装 npm@10）', npmMajor === '10', `npm ${npmVersion}`);

const forbidden = ['node-llama-cpp', '@node-llama-cpp', 'protobufjs', 'onnxruntime-web', 'onnxruntime-common', '@wllama/wllama', 'katex', 'pinyin-pro', 'fflate', 'lunr', 'qrcode'];
const lockNames = Object.keys(lock.packages || {}).filter((k) => k).map((k) => k.replace(/^node_modules\//, ''));
const lockBad = lockNames.filter((n) => forbidden.some((f) => n === f || n.startsWith(f + '/')));
ok('根锁文件不含实验/资源上游/未用依赖', lockBad.length === 0, lockBad.slice(0, 8).join(', ') || 'none');
const lockResolvedBad = Object.entries(lock.packages || {}).filter(([k, v]) => k && (!String(v.resolved || '').startsWith('https://registry.npmjs.org/') || !String(v.integrity || '').startsWith('sha512-')));
ok(
  '根锁文件 resolved 仅默认源 registry.npmjs.org 且均带 sha512 integrity（镜像用 --registry 可选配置）',
  lockResolvedBad.length === 0,
  lockResolvedBad.slice(0, 5).map(([k]) => k).join(', ') || 'none'
);
ok(
  'node_modules 未安装 node-llama-cpp / @node-llama-cpp',
  !existsSync(path.join(nm, 'node-llama-cpp')) && !existsSync(path.join(nm, '@node-llama-cpp'))
);
const top = existsSync(nm) ? readdirSync(nm).filter((n) => !n.startsWith('.')).sort() : [];
const badTop = top.filter((n) => n !== 'esbuild' && n !== '@esbuild');
ok(
  'node_modules 顶层仅 esbuild 与 @esbuild（不含资源上游/未用依赖）',
  top.includes('esbuild') && badTop.length === 0,
  top.join(', ') || '(missing)'
);

const platform = `${process.platform}-${process.arch}`;
const native = Object.entries(lock.packages || {}).filter(([k, v]) => k && (v.os || v.cpu));
const otherNative = native.filter(([k]) => !k.startsWith('node_modules/@esbuild/'));
ok('锁文件平台原生包仅 @esbuild 可选子包', otherNative.length === 0, otherNative.map(([k]) => k).join(', ') || 'none');
const installedEsbuild = existsSync(path.join(nm, '@esbuild')) ? readdirSync(path.join(nm, '@esbuild')).sort() : [];
ok(
  '仅安装当前平台/架构的 @esbuild 原生包',
  installedEsbuild.length === 1 && installedEsbuild[0] === platform,
  `platform=${platform} installed=${installedEsbuild.join(',') || '(none)'}`
);
const esbMeta = path.join(nm, 'esbuild', 'package.json');
const esbVersion = existsSync(esbMeta) ? JSON.parse(readFileSync(esbMeta, 'utf8')).version : '(missing)';
const lockEsb = lock.packages?.['node_modules/esbuild']?.version;
ok('esbuild 已安装且版本与锁文件一致', esbVersion === lockEsb, `${esbVersion} / lock ${lockEsb}`);

const outDir = mkdtempSync(path.join(tmpdir(), 'why1980-npm-'));
try {
  const outfile = path.join(outDir, 'app.js');
  await esbuild.build({
    entryPoints: [path.join(root, 'src', 'app.js')],
    bundle: true,
    target: 'es2020',
    external: ['./ai/answer.js'],
    format: 'esm',
    outfile,
    logLevel: 'silent',
  });
  const built = readFileSync(outfile);
  const shipped = readFileSync(path.join(root, 'site', 'app.js'));
  const same = built.length === shipped.length && Buffer.compare(built, shipped) === 0;
  ok(
    'esbuild 重新打包 src/app.js 与 site/app.js 逐字节一致',
    same,
    same ? `${built.length} bytes sha256=${sha256(built)}` : `built ${built.length} bytes sha256=${sha256(built)} vs site ${shipped.length} bytes sha256=${sha256(shipped)}`
  );
} catch (err) {
  ok('esbuild 重新打包 src/app.js 与 site/app.js 逐字节一致', false, err && err.message ? err.message : String(err));
} finally {
  rmSync(outDir, { recursive: true, force: true });
}

const passed = results.filter((r) => r[1]).length;
console.log(`SUMMARY ${passed}/${results.length} platform=${platform} node=${process.version}`);
process.exit(passed === results.length ? 0 : 1);
