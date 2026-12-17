#!/usr/bin/env node
// P2-02 预打包第三方静态资源再生成 / 只读核对（仅 Node 标准库）。
// 需先在本目录安装上游包：cd work/vendor && npm ci --ignore-scripts --no-audit --no-fund
//
// 用法：
//   node work/vendor/sync.mjs                         # 重新生成并写入 site/（29 个文件）
//   node work/vendor/sync.mjs --out DIR               # 生成到指定目录（如空目录验证重新产出）
//   node work/vendor/sync.mjs --check                 # 只读核对：重新计算字节并与 site/ 已跟踪文件比对
//   node work/vendor/sync.mjs --check --out DIR       # 只读核对指定目录
//   --modules DIR                                      # 指定 node_modules（默认 work/vendor/node_modules）
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, '..', '..');

function argValue(name) {
  const i = process.argv.indexOf(name);
  if (i < 0) return null;
  const v = process.argv[i + 1];
  if (!v || v.startsWith('--')) throw new Error('缺少参数值：' + name);
  return v;
}
function hasFlag(name) { return process.argv.includes(name); }
function sha256(buf) { return createHash('sha256').update(buf).digest('hex'); }

const check = hasFlag('--check');
const outArg = argValue('--out');
const modules = path.resolve(process.cwd(), argValue('--modules') || path.join(here, 'node_modules'));
const targetRoot = outArg ? path.resolve(process.cwd(), outArg) : path.join(repoRoot, 'site');

const lockPath = path.join(here, 'package-lock.json');
if (!existsSync(lockPath)) throw new Error('缺少 work/vendor/package-lock.json');
const lock = JSON.parse(readFileSync(lockPath, 'utf8'));
for (const name of ['@wllama/wllama', 'katex', 'onnxruntime-web', 'pinyin-pro']) {
  const pkgFile = path.join(modules, ...name.split('/'), 'package.json');
  if (!existsSync(pkgFile)) {
    throw new Error('缺少上游包 ' + name + '：请先执行 cd work/vendor && npm ci --ignore-scripts --no-audit --no-fund（当前 node_modules：' + modules + '）');
  }
  const installed = JSON.parse(readFileSync(pkgFile, 'utf8')).version;
  const expected = lock.packages?.['node_modules/' + name]?.version;
  if (installed !== expected) throw new Error('上游包版本与 work/vendor/package-lock.json 不一致：' + name + ' 已安装 ' + installed + '，锁定 ' + expected);
}

const katexDist = path.join(modules, 'katex', 'dist');
const pinyinDist = path.join(modules, 'pinyin-pro', 'dist');
const wllamaEsm = path.join(modules, '@wllama', 'wllama', 'esm');
const ortDist = path.join(modules, 'onnxruntime-web', 'dist');
const outputs = [];

function add(rel, file, transform = null) {
  if (!existsSync(file)) throw new Error('缺少上游文件：' + path.relative(modules, file) + '（对应 ' + rel + '）');
  let data = readFileSync(file);
  if (transform) data = transform(data, rel);
  outputs.push({ rel, data, source: path.relative(modules, file).split(path.sep).join('/') });
}

add('katex.min.js', path.join(katexDist, 'katex.min.js'));
add('katex.min.css', path.join(katexDist, 'katex.min.css'));
const fontDir = path.join(katexDist, 'fonts');
const fontFiles = readdirSync(fontDir).filter((n) => n.endsWith('.woff2')).sort();
if (fontFiles.length !== 20) throw new Error('KaTeX woff2 字体数量异常：' + fontFiles.length + '（预期 20）');
for (const name of fontFiles) add('fonts/' + name, path.join(fontDir, name));
add('pinyin.js', path.join(pinyinDist, 'index.js'));
add('ai/runtime.js', path.join(wllamaEsm, 'index.js'));
add('ai/wllama.wasm', path.join(wllamaEsm, 'single-thread', 'wllama.wasm'));
add('s/ort-wasm-simd-threaded.mjs', path.join(ortDist, 'ort-wasm-simd-threaded.mjs'));
add('s/ort-wasm-simd-threaded.js', path.join(ortDist, 'ort-wasm-simd-threaded.mjs'));
add('s/ort-wasm-simd-threaded.wasm', path.join(ortDist, 'ort-wasm-simd-threaded.wasm'));
add('s/ort.wasm.min.js', path.join(ortDist, 'ort.wasm.min.js'), (buf, rel) => {
  const oldName = 'ort-wasm-simd-threaded' + '.mjs';
  const newName = 'ort-wasm-simd-threaded' + '.js';
  const text = buf.toString('utf8');
  const parts = text.split(oldName);
  if (parts.length !== 2) {
    throw new Error('ORT 运行时中 ' + oldName + ' 出现 ' + (parts.length - 1) + ' 次（预期 1 次），上游版本或产物可能变化：' + rel);
  }
  return Buffer.from(parts[0] + newName + parts[1], 'utf8');
});

if (check) {
  let passed = 0;
  const failed = [];
  for (const item of outputs) {
    const dest = path.join(targetRoot, ...item.rel.split('/'));
    if (!existsSync(dest)) {
      failed.push(item.rel);
      console.log('FAIL ' + item.rel + ' :: 目标文件缺失（' + dest + '）');
      continue;
    }
    const cur = readFileSync(dest);
    if (cur.length === item.data.length && Buffer.compare(cur, item.data) === 0) {
      passed += 1;
      console.log('PASS ' + item.rel + ' :: ' + item.data.length + ' bytes sha256=' + sha256(item.data) + ' source=' + item.source);
    } else {
      failed.push(item.rel);
      console.log('FAIL ' + item.rel + ' :: 与重新计算不符（现有 ' + cur.length + ' bytes sha256=' + sha256(cur) + '，上游生成 ' + item.data.length + ' bytes sha256=' + sha256(item.data) + '）');
    }
  }
  console.log('SUMMARY ' + passed + '/' + outputs.length + (failed.length ? '；失败：' + failed.join(', ') : '') + ' target=' + targetRoot);
  process.exit(failed.length ? 1 : 0);
} else {
  let total = 0;
  for (const item of outputs) {
    const dest = path.join(targetRoot, ...item.rel.split('/'));
    mkdirSync(path.dirname(dest), { recursive: true });
    writeFileSync(dest, item.data);
    total += item.data.length;
  }
  console.log('已生成 ' + outputs.length + ' 个静态资源（' + total + ' bytes）到 ' + targetRoot);
}
