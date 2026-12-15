from vectors import embed, np, json, P
import hashlib, onnxruntime, tokenizers
# 记录运行环境；模型与分词器仍以 SHA-256 校验为准。
if (onnxruntime.__version__, tokenizers.__version__, np.__version__) != ('1.22.1', '0.23.3', '2.2.6'):
    print('注意：当前依赖版本', onnxruntime.__version__, tokenizers.__version__, np.__version__, flush=True)
for name, digest in [('model_quantized.onnx', '15b717c382bcb518ba457b93ea6850ede7f4f1cd8937454aa06972366cd19bcc'), ('tokenizer.json', '48cea5d44424912a6fd1ea647bf4fe50b55ab8b1e5879c3275f80e339e8fae26')]:
    assert hashlib.sha256(P('work', name).read_bytes()).hexdigest() == digest, name
docs = json.load(open('site/book.json', encoding='utf-8'))
parts = []; refs = []
for v in range(len(json.load(open('site/books.json')))):
    vol = json.load(open(f'site/vol/{v}.json', encoding='utf-8'))
    for i, d in enumerate(docs):
        if d['v'] != v: continue
        for n, p in enumerate(t for k, _, t in vol[d['k']]['blocks'] if k == 'p'):
            if len(p) < 10: continue
            for start in range(0, len(p), 158):
                if start and start + 22 >= len(p): break
                parts.append(p[start:start + 180]); refs.append((i, n, start))
print(len(parts), flush=True)
signature = hashlib.sha256(json.dumps([parts, refs], ensure_ascii=False).encode() + P('src/vectors.py').read_bytes() + P(__file__).read_bytes()).hexdigest()
baseline = P('work/passage-lock.json')
x = embed(parts, 182)
digest = hashlib.sha256((x * 127).round().astype(np.int8).tobytes()).hexdigest()
if baseline.exists():
    previous = json.loads(baseline.read_text())
    if signature == previous['input']:
        assert previous['output'] == digest, 'Identical passage inputs produced different vectors'
baseline.write_text(json.dumps({'input': signature, 'output': digest}))
(x * 127).round().astype(np.int8).tofile('site/s/passages.i8')
P('site/s/refs.json').write_text(json.dumps(refs, separators=(',', ':')))
print('passages done', len(parts), flush=True)
