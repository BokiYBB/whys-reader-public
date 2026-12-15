import {Wllama} from './runtime.js'
let model,loading
export function openModel(){
 if(!loading)loading=(async()=>{
 const m=new Wllama({'single-thread/wllama.wasm':new URL('./wllama.wasm',import.meta.url).href})
 const res=await fetch(new URL('./reader.gguf',import.meta.url))
 if(!res.ok||res.redirected||res.headers.get('content-type')?.includes('html'))throw Error('模型未下载，请检查登录状态和网络')
 await m.loadModel([await res.blob()],{n_threads:1,n_ctx:1536,n_batch:128})
 model=m
 })().catch(e=>{loading=null;throw e})
 return loading
}
export async function explain(q,evidence,signal,render){
 await openModel()
 const prompt='<|im_start|>system\n你是中文科普阅读助手。只根据下列资料回答问题，用简短中文解释原因。只说有依据的内容，限两句，不给出操作或医疗建议。<|im_end|>\n<|im_start|>user\n资料：'+evidence.slice(0,210)+'\n问题：'+q.slice(0,160)+'/no_think<|im_end|>\n<|im_start|>assistant\n<think>\n\n</think>\n\n'
 return model.createCompletion(prompt,{nPredict:90,abortSignal:signal,sampling:{temp:0.1,top_k:6},onNewToken:(_a,_b,s)=>render(s)})
}
