import {Wllama} from './runtime.js'
let model,loading
export function openModel(spec){
 if(!loading)loading=(async()=>{
  const res=await fetch(new URL('./reader.gguf',import.meta.url))
  const type=res.headers.get('content-type')||''
  if(res.status===404)throw Error('模型文件缺失（site/ai/reader.gguf）：完整版需要该文件。请下载模型后重新运行 python src/assets.py --edition ai 刷新清单。')
  if(!res.ok||res.redirected||type.includes('html'))throw Error('模型请求失败（HTTP '+res.status+'）：请检查网络、登录状态，或运行 python src/assets.py --edition ai 刷新清单。')
  const blob=await res.blob()
  if(spec&&spec.size&&blob.size!==spec.size)throw Error('模型文件不完整或已损坏：应为 '+spec.size+' 字节，实际 '+blob.size+' 字节。请重新下载并刷新清单。')
  const head=new Uint8Array(await blob.slice(0,4).arrayBuffer())
  if(head.length<4||String.fromCharCode(...head)!=='GGUF')throw Error('模型文件格式异常（不是有效的 GGUF 文件）。请重新下载完整模型。')
  const m=new Wllama({'single-thread/wllama.wasm':new URL('./wllama.wasm',import.meta.url).href})
  await m.loadModel([blob],{n_threads:1,n_ctx:1536,n_batch:128})
  model=m
 })().catch(e=>{loading=null;throw e})
 return loading
}
export async function explain(q,evidence,signal,render){
 await openModel()
 const prompt='<|im_start|>system\n你是中文科普阅读助手。只根据下列资料回答问题，用简短中文解释原因。只说有依据的内容，限两句，不给出操作或医疗建议。<|im_end|>\n<|im_start|>user\n资料：'+evidence.slice(0,210)+'\n问题：'+q.slice(0,160)+'/no_think<|im_end|>\n<|im_start|>assistant\n thinking\n\n</think>\n\n'
 return model.createCompletion(prompt,{nPredict:90,abortSignal:signal,sampling:{temp:0.1,top_k:6},onNewToken:(_a,_b,s)=>render(s)})
}
