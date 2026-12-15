from concurrent.futures import ThreadPoolExecutor
import json,urllib.parse,subprocess,pathlib
tree=json.load(open('tree'))
names='动物1 动物2 植物1 植物2 物理1 物理2 化学1 化学2 医学1 医学2 数学1 天文1 气象1 地学1'.split()
def run(n):
 t=next(t for t in tree['tree'] if t['path']==f'{n}/十万个为什么-{n}.pdf')
 f=pathlib.Path(n+'.pdf')
 for rev in [tree['sha'],'main','HEAD']:
  if f.exists() and f.stat().st_size==t['size']:break
  url='https://raw.githubusercontent.com/woodywang/whybook-pdf/'+rev+'/'+urllib.parse.quote(t['path'])
  subprocess.run(['curl','--max-time','70','-LsS',url,'-o',str(f)],check=True)
 print(n,f.stat().st_size,t['size'],flush=True)
if __name__=='__main__':list(ThreadPoolExecutor(5).map(run,names))
