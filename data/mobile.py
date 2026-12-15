import fitz,json,concurrent.futures,pathlib,re
P=pathlib.Path
root=P('mobile')
root.mkdir(exist_ok=True)
B=json.load(open('idx'))
def vol(i):
 n,N,a=B[i]
 d=fitz.open(n+'.pdf')
 out=root/str(i)
 out.mkdir(exist_ok=True)
 for j in [-1,*range(len(a))]:
  title,start,y,rels=a[j] if j>=0 else ['封面',1,0,[]]
  nxt=a[j+1] if j+1<len(a) else None
  end=nxt[1]-(nxt[2]<140) if nxt else N-1
  paragraphs=[];part=''
  for p in range(start,end+1):
   page=d[p-1];W,H=page.rect.width,page.rect.height
   top=0 if j<0 else y-2 if p==start else 61
   bottom=H if j<0 else nxt[2]-5 if nxt and p==nxt[1] else H-41
   margin=0 if j<0 else 35
   page.get_pixmap(matrix=fitz.Matrix(3.5,3.5),clip=fitz.Rect(margin,top,W-margin,bottom)).save(str(out/f'{j}-{p}.jpg'),jpg_quality=87)
   if j<0:continue
   for x0,y0,x1,y1,t,*rest in page.get_text('blocks'):
    if y0<top-1 or y0>=bottom or (p==start and y0<y+23):continue
    if x0>68 and part and part[-1] in '。！？：”）':paragraphs.append(part);part=''
    part+=t.strip().replace('\n','')
  if part:paragraphs.append(part)
  if j>=0:(out/f'{j}.json').write_text(json.dumps(paragraphs,ensure_ascii=False))
 print(n,'done',flush=True)
with concurrent.futures.ProcessPoolExecutor(9) as ex:list(ex.map(vol,range(14)))
