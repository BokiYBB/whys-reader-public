import { Wllama } from './runtime.js'
import { hasTrustedDigest, verifyResponseBody } from './integrity.js'
let model, loading
export function openModel(spec, options = {}) {
  if (model) return Promise.resolve(model)
  if (loading) return loading
  if (!hasTrustedDigest(spec))
    return Promise.reject(
      Error('模型校验清单缺少可信的 SHA-256 摘要，无法确认完整性。请重新运行 python src/assets.py --edition ai 刷新清单并刷新页面。'),
    )
  loading = (async () => {
    const res = await fetch(new URL('./reader.gguf', import.meta.url), { signal: options.signal })
    const type = res.headers.get('content-type') || ''
    if (res.status === 404)
      throw Error('模型文件缺失（site/ai/reader.gguf）：完整版需要该文件。请下载模型后重新运行 python src/assets.py --edition ai 刷新清单。')
    if (!res.ok || res.redirected || type.includes('html'))
      throw Error('模型请求失败（HTTP ' + res.status + '）：请检查网络、登录状态，或运行 python src/assets.py --edition ai 刷新清单。')
    let blob
    try {
      blob = await verifyResponseBody(res, { size: spec.size, sha256: spec.sha256 }, {
        collect: true,
        type: 'application/octet-stream',
        signal: options.signal,
        onProgress: options.onProgress,
      })
    } catch (e) {
      if (e && e.name === 'AbortError') throw e
      throw Error('模型文件完整性校验失败：' + (e && e.message ? e.message : e) + ' 请重新下载完整模型后重试。')
    }
    const head = new Uint8Array(await blob.slice(0, 4).arrayBuffer())
    if (head.length < 4 || String.fromCharCode(...head) !== 'GGUF')
      throw Error('模型文件格式异常（不是有效的 GGUF 文件）。请重新下载完整模型。')
    const m = new Wllama({ 'single-thread/wllama.wasm': new URL('./wllama.wasm', import.meta.url).href })
    await m.loadModel([blob], { n_threads: 1, n_ctx: 1536, n_batch: 128 })
    model = m
    return m
  })().catch((e) => {
    model = null
    loading = null
    throw e
  })
  return loading
}
export async function explain(q, evidence, signal, render) {
  if (!model) throw Error('模型尚未通过完整性校验并加载，已拒绝推理。')
  const prompt =
    '<|im_start|>system\n你是中文科普阅读助手。只根据下列资料回答问题，用简短中文解释原因。只说有依据的内容，限两句，不给出操作或医疗建议。<|im_end|>\n<|im_start|>user\n资料：' +
    evidence.slice(0, 210) +
    '\n问题：' +
    q.slice(0, 160) +
    '/no_think<|im_end|>\n<|im_start|>assistant\n thinking\n\n</think>\n\n'
  return model.createCompletion(prompt, {
    nPredict: 90,
    abortSignal: signal,
    sampling: { temp: 0.1, top_k: 6 },
    onNewToken: (_a, _b, s) => render(s),
  })
}
