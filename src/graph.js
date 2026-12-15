const cut=(s,l)=>s.length>l?s.slice(0,l)+'…':s
export function graph(center,book,terms,cur){
 const a=typeof center==='string'&&terms[center]?center:null
 const subjects=['动物','植物','物理','化学','医学','数学','天文','气象','地学']
 const global=center==='all',discipline=String(center).startsWith('cat-')
 const subject=discipline?center.slice(4):''
 const hub=global?'九大学科':discipline?subject:a||'本篇知识'
 let related=[],leaf=[]
 if(global)related=subjects.map(s=>[s,'graph','cat-'+s])
 else if(discipline){
  const subset=book.filter(r=>r.volume===subject)
  const count={}
  for(const r of subset)for(const w of r.tags)count[w]=(count[w]||0)+1
  related=Object.keys(count).sort((x,y)=>count[y]-count[x]).slice(0,9).map(w=>[w,'graph',w])
 }else if(a){
  const counts={}
  for(const n of terms[a][2])for(const w of book[n].tags)if(w!==a)counts[w]=(counts[w]||0)+1
  related=Object.keys(counts).sort((x,y)=>counts[y]-counts[x]).slice(0,6).map(w=>[w,'graph',w])
  leaf=terms[a][2].slice(0,3).map(n=>[book[n].volume+' '+(book[n].k+1),'go',book[n].id])
 }else{
  related=cur.tags.map(w=>[w,'graph',w])
  leaf=cur.related.slice(0,4).map(([n])=>[book[n].volume+' '+(book[n].k+1),'go',book[n].id])
 }
 const items=[...related,...leaf]
 const nodes=items.map(([w,action,value],i)=>{
   const t=Math.PI*2*i/items.length-Math.PI/2
   const x=270+193*Math.cos(t),y=205+165*Math.sin(t)
   return ['<line stroke="#98b2a4" x1="270" y1="205" x2="'+x+'" y2="'+y+'"/>','<g data-act="'+action+'" tabindex="0" role="button" data-val="'+value+'" transform="translate('+x+','+y+')"><rect x="-59" y="-19" width="118" height="38" rx="19" fill="'+(i<related.length?'var(--paper)':'var(--warm)')+'" stroke="#99b7a7"/><text text-anchor="middle" dy="5">'+cut(w,7)+'</text></g>']
 })
 return '<svg class="map" id="map" viewBox="0 0 540 410" aria-label="可平移的知识关联图">'+nodes.map(x=>x[0]).join('')+nodes.map(x=>x[1]).join('')+'<g class="core" data-act="'+(a?'term':'graph')+'" data-val="'+(a||'all')+'"><rect x="204" y="180" width="132" height="50" rx="25" fill="#165e50"/><text x="270" y="210" text-anchor="middle">'+cut(hub,8)+'</text></g></svg>'
}
export function pan(svg){
 let pos=[0,0,540,410],origin=null
 const set=()=>svg.setAttribute('viewBox',pos.join(' '))
 const zoom=f=>{if(pos[2]*f<130||pos[2]*f>1200)return;pos=[pos[0]+pos[2]*(1-f)/2,pos[1]+pos[3]*(1-f)/2,pos[2]*f,pos[3]*f];set()}
 svg.onwheel=ev=>{ev.preventDefault();zoom(ev.deltaY>0?1.12:.89)}
 svg.onpointerdown=ev=>{if(ev.target.closest('g'))return;origin=[ev.clientX,ev.clientY,...pos];svg.setPointerCapture(ev.pointerId)}
 svg.onpointermove=ev=>{if(!origin)return;pos[0]=origin[2]-(ev.clientX-origin[0])*pos[2]/svg.clientWidth;pos[1]=origin[3]-(ev.clientY-origin[1])*pos[3]/svg.clientHeight;set()}
 svg.onlostpointercapture=()=>origin=null
 document.getElementById('zin').onclick=()=>zoom(.8);document.getElementById('zout').onclick=()=>zoom(1.25)
}
