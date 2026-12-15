import re,json,fitz,concurrent.futures
from pathlib import Path as P
from collections import Counter
B=json.loads(P('data/meta.json').read_text())
root=P('site/plates')
root.mkdir(parents=True,exist_ok=True)
def figures(page):
    stream=re.sub(rb'BT.*?ET',b'',page.read_contents(),flags=re.S)
    boxes={name:fitz.Rect(box) for _,name,parent,box in page.get_xobjects() if not parent}
    mat=fitz.Matrix(1,1);stack=[]
    for m in re.finditer(rb'(?<!\S)([qQ])(?=\s)|((?:[-+.0-9]+\s+){6})cm|/(\w+)\s+Do',stream):
        cmd,affine,name=m.groups()
        if cmd==b'q':stack.append(mat)
        elif cmd==b'Q':mat=stack.pop()
        elif affine:mat=fitz.Matrix(*map(float,affine.split()))*mat
        else:
            key=name.decode()
            rect=(boxes[key] if key in boxes else fitz.Rect(0,0,1,1))*mat*page.transformation_matrix
            if rect.width>18 and rect.height>16:yield rect & page.rect
def extract(i):
    n,N,a=B[i];d=fitz.open('data/'+n+'.pdf');res=[]
    for j,(title,start,y) in enumerate(a):
        nxt=a[j+1] if j+1<len(a) else None
        end=nxt[1] if nxt else N if d[-1].get_text().strip() else N-1
        extra=nxt is None and end==N
        if nxt and nxt[2]<140:
            extra=any(60<z[1]<nxt[2]-9 and z[4].strip() for z in d[end-1].get_text('blocks'))
            if not extra:end-=1
        key=f'{i}-{j}';seq=[];author='';s='';partpage=start;images=0;needProof=[]
        for p in range(start,end+1):
            page=d[p-1]
            top=y-1 if p==start else 60
            bottom=nxt[2]-4 if nxt and p==nxt[1] else page.rect.height-39
            if extra and p==end:
                page.get_pixmap(matrix=fitz.Matrix(3.5,3.5),clip=fitz.Rect(35,top,page.rect.width-35,bottom)).save(str(root/f'{key}-tail.jpg'),jpg_quality=90)
            figs=[r for r in figures(page) if r.y0>=top-5 and r.y0<bottom and r.width>15]
            items=[(r.y0,'fig',r) for r in figs]
            for block in page.get_text('dict',flags=0)['blocks']:
                for l in block['lines']:
                    x,t,r,z=l['bbox']
                    if t<top or t>=bottom:continue
                    if any(box.contains(fitz.Point((x+r)/2,(t+z)/2)) for box in figs) and max(sp['size'] for sp in l['spans'])<10:continue
                    spans=l['spans'];value=''.join(sp['text'] for sp in spans).strip()
                    if not value:continue
                    if re.search('[\ufffd\ue000-\uf8ff]',value):needProof.append(p);value=re.sub('[\ufffd\ue000-\uf8ff]+','',value)
                    if not value:continue
                    if any('Kai' in sp['font'] and sp['size']>=12 for sp in spans):continue
                    if p==start and t<y+26:continue
                    items.append((t,'text',(x,r,value,spans)))
            for pos,kind,item in sorted(items,key=lambda v:v[0]):
                if kind=='fig':
                    if s and s[-1] in '。！？：”）':seq.append(['p',partpage,s]);s=''
                    f=f'{key}-{images}.jpg';images+=1
                    page.get_pixmap(matrix=fitz.Matrix(4,4),clip=item).save(str(root/f),jpg_quality=91)
                    seq.append(['f',p,f]);continue
                x,r,v,spans=item
                if x>=105 and re.fullmatch(r'[（(][\u4e00-\u9fff\s、·]{2,22}[）)]',v) and max(sp['size'] for sp in spans)<11:
                    author=v[1:-1].strip();continue
                if any(('Math' in sp['font'] or 'Symbol' in sp['font'] or sp['size']<8) for sp in spans) or '�' in v:needProof.append(p)
                if s and (71<=x<=81 or x>86 and s[-1] in '。！？：”）') and len(s)>4 and (s[-1] in '。！？：”）…；' or x<=81 and pos<90 and s[-1]=='。'):
                    seq.append(['p',partpage,s]);s=''
                if not s:partpage=p
                s+=v
        match=re.search(r'（([一-龥、·　 ]{2,14})）$',s)
        if match and not author and len(s)-len(match[0])>20:author=match[1];s=s[:match.start()]
        if s:seq.append(['p',partpage,s])
        body=[v for kind,p,v in seq if kind=='p']
        res.append(dict(id=key,v=i,k=j,title=title,volume=n,start=start,end=end,author=author,blocks=seq,proof=sorted(set(needProof)),tail=extra,chars=sum(map(len,body))))
    print(n,len(res),sum(x['chars'] for x in res),sum(bool(x['author']) for x in res),flush=True)
    return res
if __name__=='__main__':
    with concurrent.futures.ProcessPoolExecutor(7) as ex:result=sum(ex.map(extract,range(len(B))),[])
    P('work/articles.json').write_text(json.dumps(result,ensure_ascii=False))
