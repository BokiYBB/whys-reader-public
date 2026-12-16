// 模型与大文件完整性校验（P1-05）：离线下载与直接加载共用同一可信摘要。
// 大文件按块读取 Blob 切片并增量计算 SHA-256，避免 ArrayBuffer/Response.clone 复制整个模型。

const CHUNK_BYTES = 4 * 1024 * 1024
const NATIVE_LIMIT = 8 * 1024 * 1024
const HEX64 = /^[0-9a-f]{64}$/
const K = new Int32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
])

export function createSha256() {
  const H = new Int32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ])
  const w = new Int32Array(64)
  const buffer = new Uint8Array(64)
  let buffered = 0
  let total = 0

  function block(bytes, offset) {
    for (let i = 0; i < 16; i++, offset += 4)
      w[i] = (bytes[offset] << 24) | (bytes[offset + 1] << 16) | (bytes[offset + 2] << 8) | bytes[offset + 3]
    for (let i = 16; i < 64; i++) {
      const x = w[i - 15],
        y = w[i - 2]
      const s0 = ((x >>> 7) | (x << 25)) ^ ((x >>> 18) | (x << 14)) ^ (x >>> 3)
      const s1 = ((y >>> 17) | (y << 15)) ^ ((y >>> 19) | (y << 13)) ^ (y >>> 10)
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0
    }
    let a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7]
    for (let i = 0; i < 64; i++) {
      const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7))
      const ch = (e & f) ^ (~e & g)
      const t1 = (h + S1 + ch + K[i] + w[i]) | 0
      const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10))
      const maj = (a & b) ^ (a & c) ^ (b & c)
      const t2 = (S0 + maj) | 0
      h = g; g = f; f = e; e = (d + t1) | 0
      d = c; c = b; b = a; a = (t1 + t2) | 0
    }
    H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0
    H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0
  }

  return {
    update(chunk) {
      let pos = 0
      const len = chunk.length
      total += len
      if (buffered) {
        const take = Math.min(64 - buffered, len)
        buffer.set(chunk.subarray(0, take), buffered)
        buffered += take
        pos += take
        if (buffered === 64) {
          block(buffer, 0)
          buffered = 0
        }
      }
      while (pos + 64 <= len) {
        block(chunk, pos)
        pos += 64
      }
      if (pos < len) {
        buffer.set(chunk.subarray(pos), 0)
        buffered = len - pos
      }
    },
    hex() {
      const hi = Math.floor(total / 536870912)
      const lo = ((total % 536870912) * 8) >>> 0
      const tail = new Uint8Array(buffered < 56 ? 64 : 128)
      tail.set(buffer.subarray(0, buffered))
      tail[buffered] = 0x80
      const view = new DataView(tail.buffer)
      view.setUint32(tail.length - 8, hi >>> 0, false)
      view.setUint32(tail.length - 4, lo, false)
      block(tail, 0)
      if (tail.length === 128) block(tail, 64)
      let out = ''
      for (let i = 0; i < 8; i++) out += (H[i] >>> 0).toString(16).padStart(8, '0')
      return out
    },
  }
}

export function hasTrustedDigest(spec) {
  return !!spec && Number.isSafeInteger(spec.size) && spec.size >= 0 && typeof spec.sha256 === 'string' && HEX64.test(spec.sha256)
}

function abortError() {
  const e = new Error('已取消')
  e.name = 'AbortError'
  return e
}

const nextTick = () => new Promise((resolve) => setTimeout(resolve, 0))

export async function sha256Blob(blob, options = {}) {
  const { signal, onProgress, chunkSize = CHUNK_BYTES } = options
  if (!blob || typeof blob.size !== 'number') throw new TypeError('缺少可校验的文件数据')
  if (signal?.aborted) throw abortError()
  if (blob.size <= NATIVE_LIMIT && globalThis.crypto?.subtle) {
    const digest = await crypto.subtle.digest('SHA-256', await blob.arrayBuffer())
    if (signal?.aborted) throw abortError()
    onProgress?.(blob.size, blob.size)
    return Array.from(new Uint8Array(digest), (x) => x.toString(16).padStart(2, '0')).join('')
  }
  const hash = createSha256()
  for (let offset = 0; offset < blob.size; offset += chunkSize) {
    if (signal?.aborted) throw abortError()
    const end = Math.min(blob.size, offset + chunkSize)
    const bytes = new Uint8Array(await blob.slice(offset, end).arrayBuffer())
    if (signal?.aborted) throw abortError()
    hash.update(bytes)
    onProgress?.(end, blob.size)
    if (end < blob.size) await nextTick()
  }
  if (signal?.aborted) throw abortError()
  return hash.hex()
}

export async function verifyBlob(blob, spec, options = {}) {
  if (!hasTrustedDigest(spec))
    throw Object.assign(
      new Error(options.missingMessage || '校验清单缺少可信的 SHA-256 摘要，无法确认文件完整性。请重新运行 python src/assets.py 刷新资源清单。'),
      { code: 'SPEC' },
    )
  if (blob.size !== spec.size)
    throw Object.assign(new Error('文件大小不符：应为 ' + spec.size + ' 字节，实际为 ' + blob.size + ' 字节。'), { code: 'SIZE' })
  const digest = await sha256Blob(blob, options)
  if (digest !== spec.sha256)
    throw Object.assign(
      new Error(
        'SHA-256 摘要不符（文件长度正确但内容已损坏或被替换）：应为 ' +
          spec.sha256.slice(0, 16) +
          '…，实际为 ' +
          digest.slice(0, 16) +
          '…。',
      ),
      { code: 'DIGEST', actual: digest },
    )
  return digest
}


// 直接校验响应体流：按到达顺序增量计算 SHA-256，校验通过后才构造 Blob（collect=true）或返回 true。
// 损坏/超长/取消时立即丢弃已收分块并取消读取，不生成完整 Blob，便于失败后同页重试。
export async function verifyResponseBody(response, spec, options = {}) {
  const { signal, collect = false, type = response.headers?.get('content-type') || '', missingMessage } = options
  if (!hasTrustedDigest(spec))
    throw Object.assign(
      new Error(missingMessage || '校验清单缺少可信的 SHA-256 摘要，无法确认文件完整性。请重新运行 python src/assets.py 刷新资源清单。'),
      { code: 'SPEC' },
    )
  if (!response.body) {
    const blob = await response.blob()
    await verifyBlob(blob, spec, options)
    return collect ? new Blob([blob], { type }) : true
  }
  if (signal?.aborted) throw abortError()
  const reader = response.body.getReader()
  const parts = []
  const hash = createSha256()
  let total = 0,
    reported = 0,
    cancelled = false
  try {
    for (;;) {
      if (signal?.aborted) {
        cancelled = true
        await reader.cancel().catch(() => {})
        throw abortError()
      }
      const { done, value } = await reader.read()
      if (done) break
      if (!value || !value.byteLength) continue
      total += value.byteLength
      if (total > spec.size) {
        cancelled = true
        await reader.cancel().catch(() => {})
        parts.length = 0
        throw Object.assign(new Error('文件大小不符：应为 ' + spec.size + ' 字节，实际已超过 ' + spec.size + ' 字节。'), { code: 'SIZE' })
      }
      hash.update(value)
      if (collect) parts.push(value)
      if (total - reported >= CHUNK_BYTES) {
        reported = total
        options.onProgress?.(total, Math.max(total, spec.size))
        await nextTick()
      }
    }
  } catch (e) {
    parts.length = 0
    if (!cancelled) await reader.cancel().catch(() => {})
    throw e
  } finally {
    try {
      reader.releaseLock()
    } catch {}
  }
  if (signal?.aborted) throw abortError()
  if (total !== spec.size) {
    parts.length = 0
    throw Object.assign(new Error('文件大小不符：应为 ' + spec.size + ' 字节，实际为 ' + total + ' 字节。'), { code: 'SIZE' })
  }
  const digest = hash.hex()
  if (digest !== spec.sha256) {
    parts.length = 0
    throw Object.assign(
      new Error(
        'SHA-256 摘要不符（文件长度正确但内容已损坏或被替换）：应为 ' +
          spec.sha256.slice(0, 16) +
          '…，实际为 ' +
          digest.slice(0, 16) +
          '…。',
      ),
      { code: 'DIGEST', actual: digest },
    )
  }
  options.onProgress?.(total, total)
  return collect ? new Blob(parts, { type }) : true
}
