importScripts('ort.wasm.min.js')
ort.env.wasm.numThreads=1
ort.env.wasm.wasmPaths=new URL('./',self.location.href).href
let engine,dict,vec,passages,refs
async function prepare(){
 const [v,f,d,r,m]=await Promise.all([fetch('passages.i8?rev=9'),fetch('refs.json?rev=9'),fetch('tokens.json'),fetch('doc.i8'),ort.InferenceSession.create('encoder.onnx',{executionProviders:['wasm']})])
 if(!d.ok||!r.ok||d.redirected||r.redirected)throw Error('语义索引未下载')
 passages=new Int8Array(await v.arrayBuffer());refs=await f.json()
 if(passages.length!==refs.length*512)throw Error("段落索引不完整")
 dict=await d.json();vec=new Int8Array(await r.arrayBuffer());engine=m
}
const evaluate=async({data:{id,q}})=>{
 if(!engine)await prepare()
 const ids=[101,...Array.from(q.trim().toLowerCase()).filter(c=>c.trim()).slice(0,90).map(c=>dict[c]??100),102]
 const arr=x=>new ort.Tensor('int64',BigInt64Array.from(x,BigInt),[1,x.length])
 const r=await engine.run({input_ids:arr(ids),attention_mask:arr(ids.map(()=>1)),token_type_ids:arr(ids.map(()=>0))})
 const x=r.last_hidden_state.data.slice(0,512),scores=[]
 let norm=Math.hypot(...x)
 for(let k=0;k<vec.length;k+=512){
  let dot=0,n=0
  for(let j=0;j<512;j++){dot+=x[j]*vec[k+j];n+=vec[k+j]**2}
  scores.push(dot/(norm*Math.sqrt(n)))
 }
 const matches=[],top=[]
 for(let k=0;k<refs.length;k++){
  let dot=0,n=0
  for(let j=0;j<512;j++){const m=passages[k*512+j];dot+=x[j]*m;n+=m*m}
  const a=dot/(norm*Math.sqrt(n)),[i,p,start]=refs[k]
  if(top[i]===undefined||a>top[i]){top[i]=a;matches[i]=[p,start]}
 }
 scores.forEach((s,i)=>{if(matches[i])scores[i]=s*.55+top[i]*.45})
 postMessage({id,scores,matches})
}

self.onmessage=event=>evaluate(event).catch(error=>{postMessage({id:event.data.id,error:'语义模型未载入，请检查网络或下载语义包。'+error.message});throw error})
