from pathlib import Path as P
import json,numpy as np,re,onnxruntime as ort
from tokenizers import Tokenizer
def embed(texts,limit=128):
    tok=Tokenizer.from_file('work/tokenizer.json')
    tok.enable_truncation(max_length=limit)
    tok.enable_padding()
    opt=ort.SessionOptions();opt.intra_op_num_threads=6;opt.use_deterministic_compute=True
    model=ort.InferenceSession('work/model_quantized.onnx',sess_options=opt,providers=['CPUExecutionProvider'])
    rows=[];indices=sorted(range(len(texts)),key=lambda i:len(texts[i]))
    for k in range(0,len(indices),48):
        t=tok.encode_batch([texts[i] for i in indices[k:k+48]])
        x=np.array([v.ids for v in t]);mask=np.array([v.attention_mask for v in t])
        out=model.run(None,{'input_ids':x,'attention_mask':mask,'token_type_ids':np.zeros_like(x)})[0][:,0]
        rows.append(out/np.linalg.norm(out,axis=1,keepdims=True))
    return np.concatenate(rows)[np.argsort(indices)]
if __name__=='__main__':
    a=json.load(open('work/articles.json'))
    sentences=[];groups=[]
    for row in a:
        start=len(sentences)
        for k,p,s in row['blocks']:
            if k!='p':continue
            for v in re.split(r'(?<=[。！？；])',s):
                if 12<=len(v)<190:sentences.append(v)
        if len(sentences)==start:sentences.extend(s[:100] for k,p,s in row['blocks'] if k=='p')
        groups.append((start,len(sentences)))
    ts=embed([r['title'] for r in a],64)
    np.save('work/title.npy',ts)
    vs=embed(sentences,80); summaries=[];features=[]
    for z,(start,end) in enumerate(groups):
        v=vs[start:end];avg=v.mean(0);avg/=np.linalg.norm(avg)
        vec=ts[z]*.65+avg*.35;features.append(vec/np.linalg.norm(vec))
        sim=v@ts[z]+.55*(v@avg)
        for w in range(len(v)):
            s=sentences[start+w]
            sim[w]+=0.06*bool(re.search('因此|由于|原因|这是|所以|原来|从而|使得|因为',s))-.19*bool(re.search('？|大家知道|小朋友|你知道|这是什么|如图',s))-.08*(len(s)>90)
        best=[]
        for _ in range(min(4,len(v))):
            w=int(sim.argmax());best.append(w);sim-=.23*(v@v[w]);sim[w]=-10
        summaries.append([sentences[start+w] for w in best])
    np.save('work/vec.npy',np.array(features));P('work/summary.json').write_text(json.dumps(summaries,ensure_ascii=False))
