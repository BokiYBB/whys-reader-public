export const labs=['月亮的圆缺','四季与日照','彩虹的光路','浮力与下沉','杠杆平衡','日食与月食','叶片的光合作用','声音与振动','自由落体','折射与全反射','勾股拼图','二进制开关','概率与频率','波的传播','逼近圆周率','同步自转']
const cfg=[
 ['月亮始终有一半被照亮，为什么亮面有时是弯的？',[['月龄','天',0,29.5,7.4,.1]],'灯光来自右侧。左图从轨道上方看，右图从地球观察。忽略月食，使用平均朔望月。'],
 ['同一天，南北半球的白昼一样长吗？',[['公转位置','°',0,360,90,1],['地轴倾角','°',0,45,23.4,.1],['观察纬度','°',-85,85,31,1]],'从北半球春分开始。纬度北正南负。球形地球、圆轨道，忽略大气折射和太阳视直径。试试把倾角调为零。'],
 ['同一束白光经过水滴，为什么红光和紫光会分开？',[['入射角','°',5,86,59,1],['色差放大','倍',1,6,2,1]],'主虹光路，按折射定律计算，两次折射与一次内部反射。水对红、紫光的折射率近似取 1.331、1.343，读数始终按真实色差计算。'],
 ['同一个物体放进不同液体会怎样？',[['物体质量','克',50,1800,500,10],['物体体积','毫升',200,1600,800,10],['液体密度','克/毫升',.6,1.5,1,.01]],'物体不吸水，容器足够宽。完全浸没时排开液体的体积等于物体体积。重力加速度取 9.8 m/s²。'],
 ['用更小的力能平衡更重的物体吗？',[['左边质量','克',50,600,200,10],['右边质量','克',50,600,300,10],['支点位置','厘米',10,90,60,1]],'轻杆长 100 厘米，忽略自重和摩擦。比较水平位置时两侧力矩，倾斜角为方向示意。'],
 ['为什么每个月都有新月和满月，日食和月食却少得多？',[['月球位置','°',0,360,180,1],['交点方向','°',0,180,0,1],['轨道倾角','°',0,10,5.1,.1]],'示意图放大天体和轨道高度，角度接近阈值只提示几何机会，不能预报真实天象。切勿直接观察太阳。'],
 ['当光照已经很强，再增加光照一定有用吗？',[['光照强度','%',0,100,55,1],['二氧化碳','ppm',100,1200,420,10],['叶片温度','℃',0,50,25,1]],'教学假设模型。两种资源各有饱和值，温度响应在 25 ℃ 附近最高。数值不代表特定作物，未考虑水分、呼吸和光抑制。'],
 ['频率和振幅分别改变声音的什么特征？',[['频率','Hz',100,1000,440,5],['振幅','%',0,100,35,1]],'横轴为 10 毫秒。频率决定一秒内振动的次数，振幅影响响度。点试听会播放一秒低音量的正弦波。'],
 ['同样高度，从月球上落下会怎样？',[['高度','米',1,100,20,1],['重力加速度','m/s²',1,25,9.8,.1],['时间进度','%',0,100,50,1]],'从静止释放，忽略空气阻力，重力加速度恒定。'],
 ['光线为什么会拐弯？',[['入射角','°',0,89,42,1],['入射介质折射率','',1,2,1,.01],['透射介质折射率','',1,2,1.33,.01]],'平面界面，单色光。线条只表示方向，不代表光强。'],
 ['两个小正方形的面积之和是多少？',[['直角边 a','',2,10,3,1],['直角边 b','',2,10,4,1]],'左右图使用同样的长度比例。'],
 ['八盏灯可以表示多少个数？',[['十进制','',0,255,13,1]],'使用无符号八位二进制。最右一位的权重为一。'],
 ['次数增加时，频率怎样变化？',[['命中概率','%',0,100,50,1],['次数','',10,3000,200,10],['随机种子','',1,1000,18,1]],'使用可重复的伪随机数。次数增加不保证每一步都更接近理论概率。'],
 ['波速和频率怎样决定波长？',[['频率','Hz',100,1000,440,5],['波速','米/秒',300,1600,343,1],['时间','厘秒',0,1,0,.01]],'正弦行波示意，不计衰减。'],
 ['用直线怎样量圆？',[['多边形边数','',3,200,6,1]],'比较正多边形周长与圆直径之比，图上绘制内接多边形。'],
 ['为什么总能看到月球的同一面？',[['公转位置','°',0,360,45,1],['转速比','',0,3,1,.25]],'俯视圆轨道，忽略天平动。天体尺寸与距离不按比例。']
]
const rad=a=>a*Math.PI/180,deg=a=>a*180/Math.PI,clip=x=>Math.max(-1,Math.min(1,x))
export function experiment(el,id){
 const [q,rows,desc]=cfg[id]
 el.innerHTML='<p>'+q+'</p><canvas class="lab" width="1280" height="640" role="img" aria-label="'+labs[id]+'示意图"></canvas><div class="panel labval" aria-live="polite"></div><div class="sliders">'+rows.map(([l,u,min,max,v,step],i)=>'<label><span>'+l+'</span><input aria-label="'+l+'" type="range" min="'+min+'" max="'+max+'" value="'+v+'" step="'+step+'"><output></output></label>').join('')+'</div><div class="flex"><button id="compareLab" class="main">记下这组数</button><button id="resetLab">恢复初始条件</button>'+(id===7?'<button id="tone">试听一秒</button>':'')+'</div><p class="hint">'+desc+'</p>'
 const records=document.createElement('div')
 records.className='readings'
 el.append(records)
 const challenges=['找到亮面相近、朝向相反的两个月相。','保持日期不变，把纬度从北纬 30° 改到南纬 30°。','保持色差倍数不变，找找红光的角度在什么地方转向。','只改变质量，试着让物体刚好悬浮。','改变一边的质量，再移动支点恢复平衡。','把轨道倾角调到零，比较新月和满月附近的结果。','先增加光照，再增加二氧化碳，观察哪一步变化大。','保持频率不变，只改变振幅，看看波峰的间距。']
 const tip=document.createElement('p');tip.className='warm';tip.textContent=id<8?challenges[id]:'记下一组读数，只改变一个条件，然后与原来的读数比较。';el.insertBefore(tip,records)
 const c=el.querySelector('canvas').getContext('2d'),inputs=[...el.querySelectorAll('input')]
 const gold='#ffce74',light='#e5f2dc',aqua='#6dd0bb',brown='#f1936d',bg='#122e35'
 const line=(x,y,z,w,color=light,l=2)=>{c.strokeStyle=color;c.lineWidth=l;c.beginPath();c.moveTo(x,y);c.lineTo(z,w);c.stroke()}
 const circle=(x,y,r,color,outline=false)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);if(outline){c.strokeStyle=color;c.lineWidth=2;c.stroke()}else{c.fillStyle=color;c.fill()}}
 const text=(x,y,s,color=light)=>{c.fillStyle=color;c.font='19px sans-serif';c.textAlign='center';c.fillText(s,x,y)}
 c.scale(2,2)
 function redraw(){
 const v=inputs.map((e,i)=>{e.nextElementSibling.value=e.value+' '+rows[i][1];return +e.value})
 const [a,b,d]=v;c.fillStyle=bg;c.fillRect(0,0,640,320);let answer
 if(id===0){
  const t=2*Math.PI*a/29.53,x=170+111*Math.cos(t),y=155-111*Math.sin(t)
  circle(170,155,111,'#568081',true);circle(170,155,21,'#5899d1');text(170,199,'地球')
  circle(x,y,15,'#435454');c.beginPath();c.arc(x,y,15,-Math.PI/2,Math.PI/2);c.fillStyle=gold;c.fill()
  for(let i=75;i<260;i+=40){line(387,i,314,i,gold);line(314,i,324,i-6,gold);line(314,i,324,i+6,gold)}
  text(350,55,'阳光',gold);circle(510,151,86,'#374a4d')
  for(let dy=-85;dy<=85;dy++){const w=Math.sqrt(86**2-dy**2),dir=t<=Math.PI?1:-1;line(510+dir*w*Math.cos(t),151+dy,510+dir*w,151+dy,light,1.5)}
  text(510,277,'从地球看');text(170,302,'从轨道上方看')
  const names=['新月','蛾眉月','上弦月','盈凸月','满月','亏凸月','下弦月','残月']
  answer=names[Math.round(a/29.53*8)%8]+'附近，月面照亮比例约 '+((1-Math.cos(t))*50).toFixed(1)+'%。'
 }else if(id===1){
  const decl=Math.asin(Math.sin(rad(b))*Math.sin(rad(a))),t=rad(d),h=24/Math.PI*Math.acos(clip(-Math.tan(t)*Math.tan(decl)))
  circle(83,137,46,gold);text(83,210,'太阳',gold)
  for(let k=75;k<=230;k+=26)line(145,k,330,k,gold)
  circle(423,149,100,'#264d6b');c.beginPath();c.arc(423,149,100,Math.PI/2,Math.PI*1.5);c.fillStyle=aqua;c.fill()
  c.save();c.translate(423,149);c.rotate(-decl);line(0,-125,0,125);text(0,-131,'北');line(-100,0,100,0,'#f1d5b3')
  line(-100*Math.cos(t),-100*Math.sin(t),100*Math.cos(t),-100*Math.sin(t),brown,5);c.restore()
  c.fillStyle='#466473';c.fillRect(60,279,520,12);c.fillStyle=gold;c.fillRect(60,279,520*h/24,12);text(320,310,'白昼　/　黑夜')
  answer='太阳直射纬度 '+deg(decl).toFixed(1)+'°，这里的白昼约 '+h.toFixed(1)+' 小时。'
 }else if(id===2){
  const x=330,y=153,R=119,I=rad(a),colors=['#ff7e68','#ffac57','#ffdf76','#94e884','#73d2ef','#8aafff','#ca94ff']
  circle(x,y,R,'#234959');circle(x,y,R,'#aad7df',true)
  const pt=t=>[x+R*Math.cos(t),y+R*Math.sin(t)]
  const begin=Math.PI+I,P=pt(begin)
  line(10,P[1],...P,light,4)
  colors.forEach((color,i)=>{
    const r=Math.asin(Math.sin(I)/(1.331+.002*i*b)),Q=pt(begin+Math.PI-2*r),S=pt(begin+2*(Math.PI-2*r)),ang=Math.PI+2*I-4*r
    line(...P,...Q,color);line(...Q,...S,color);line(...S,S[0]+340*Math.cos(ang),S[1]+340*Math.sin(ang),color)
  })
  text(535,40,'水滴');const theta=n=>deg(4*Math.asin(Math.sin(I)/n)-2*I)
  answer='与反向入射光的夹角，红光 '+theta(1.331).toFixed(1)+'°，紫光 '+theta(1.343).toFixed(1)+'°。'
 }else if(id===3){
  c.fillStyle='#17577c';c.fillRect(65,105,510,186);line(65,105,575,105,aqua)
  const rho=a/b,f=Math.min(1,rho/d),size=104*Math.cbrt(b/800),y=rho>d?290-size:rho===d?140:105-size*(1-f)
  c.fillStyle=gold;c.fillRect(320-size/2,y,size,size);text(320,y+size/2+6,a+' g',bg)
  for(let i=0;i<4;i++)circle(135+i*13,255-i*32,6,aqua,true)
  text(491,88,'液面');text(148,41,'物体密度 '+rho.toFixed(2))
  answer=(rho>d?'下沉到底':rho===d?'可在液体中悬浮':'漂浮')+'，浸没约 '+(f*100).toFixed(0)+'%，浮力约 '+(f*b*d*.0098).toFixed(2)+' N。'
 }else if(id===4){
  const x=65+5.1*d,diff=a*d-b*(100-d),t=-clip(diff/18000)*.22
  c.fillStyle=aqua;c.beginPath();c.moveTo(x,145);c.lineTo(x-33,259);c.lineTo(x+33,259);c.fill()
  c.save();c.translate(x,145);c.rotate(t);line(-5.1*d,0,5.1*(100-d),0,light,8)
  for(let i=0;i<=10;i++)line(51*i-5.1*d,0,51*i-5.1*d,-10,light)
  for(const [x,m] of [[-5.1*d,a],[5.1*(100-d),b]]){line(x,0,x,34,gold);circle(x,47,8+Math.sqrt(m)*.65,gold);text(x,-22,m+' g')}
  c.restore();text(x,291,'支点');answer='左 '+a+' × '+d+'　'+(diff>0?'＞':diff<0?'＜':'＝')+'　右 '+b+' × '+(100-d)+'，'+(diff>0?'左低':diff<0?'右低':'恰好平衡')+'。'
 }else if(id===5){
  const x=365+175*Math.cos(rad(a)),y=151-80*Math.sin(rad(a-b))*d/10
  circle(64,151,48,gold);line(118,151,612,151,'#638685')
  c.fillStyle='#061b23';c.fillRect(365,129,212,44);circle(365,151,28,'#4793bf')
  circle(x,y,12,light);text(64,229,'太阳');text(365,229,'地球');text(x,y-25,'月球');text(320,288,'侧向投影示意 · 尺度不按比例')
  answer=Math.abs(Math.sin(rad(a)))<.09&&Math.abs(y-151)<13?(x<365?'新月附近，可能出现日食。':'满月附近，可能出现月食。'):'尚未对齐。先试试 0° 和 180°，再改变交点方向。'
 }else if(id===6){
  const factors=[a/(a+24),b/(b+290),Math.exp(-((d-25)**2)/250)],rate=factors.reduce((x,y)=>x*y,1)*100
  factors.forEach((f,i)=>{c.fillStyle='#284c50';c.fillRect(150,52+i*58,420,22);c.fillStyle=[gold,aqua,brown][i];c.fillRect(150,52+i*58,420*f,22);text(74,70+i*58,rows[i][0])})
  line(40,228,600,228,light);text(309,275,'模拟相对速率　'+rate.toFixed(1),aqua)
  answer='模型中当前系数最小的是'+rows[factors.indexOf(Math.min(...factors))][0]+'。把它调高或调低，看速率如何变化。'
 }else if(id===7){
  for(let k=0;k<=10;k++){line(43+k*55,42,43+k*55,270,'#284d51');text(43+k*55,293,String(k))}
  line(43,155,593,155,light)
  for(let x=0;x<550;x++){const f=x=>155-b*Math.sin(x/550*.01*Math.PI*2*a);line(43+x,f(x),44+x,f(x+1),gold,3)}
  text(320,28,'时间（毫秒）');answer='10 毫秒内振动 '+(a/100).toFixed(2)+' 次。常温空气中，波长约 '+(343/a).toFixed(2)+' 米。'
 }else if(id===8){
  const t=Math.sqrt(2*a/b),dt=t*d/100
  line(220,32,220,277,gold);line(72,277,580,277,aqua,4)
  for(let k=0;k<=10;k++){const y=32+245*(k/10)**2;circle(260,y,4,'#82b6a5')}
  circle(260,32+245*(d/100)**2,11,gold)
  text(122,150,a+' m');text(449,106,'经过 '+dt.toFixed(2)+' 秒');text(449,166,'速度 '+(b*dt).toFixed(2)+' m/s',aqua)
  answer='落地需要 '+t.toFixed(2)+' 秒，已经下降 '+(a*(d/100)**2).toFixed(2)+' 米。小点表示相等时间间隔的位置。'
 }else if(id===9){
  const sinOut=b*Math.sin(rad(a))/d
  c.fillStyle='#214954';c.fillRect(0,160,640,160)
  line(0,160,640,160,aqua);line(320,16,320,304,'#90a39f')
  const ray=(i,k,color)=>line(320,160,320+135*Math.sin(i),160+k*135*Math.cos(i),color,4)
  ray(-rad(a),-1,gold);ray(rad(a),-1,'#9b9386')
  if(sinOut<=1)ray(Math.asin(sinOut),1,aqua)
  text(84,50,'入射 n₁ = '+b,gold);text(100,270,'透射 n₂ = '+d,aqua)
  answer=sinOut>1?'发生全反射。光从高折射率介质射向低折射率介质，且入射角超过临界角。':'折射角 '+deg(Math.asin(sinOut)).toFixed(2)+'°。角度以竖直法线为基准，n₁ sin θ₁ = n₂ sin θ₂。'
 }else if(id===10){
  const size=260/(a+b),x=48,y=30,z=Math.hypot(a,b)
  const draw=(pts,color)=>{c.beginPath();for(const [u,v] of pts)c.lineTo(x+u*size,y+v*size);c.closePath();c.fillStyle=color;c.fill();c.strokeStyle=bg;c.stroke()}
  draw([[0,0],[a,0],[a,a+b],[0,a+b]],'#36695e')
  draw([[a,0],[a+b,0],[a+b,a+b],[a,a+b]],'#36695e')
  draw([[a,0],[a+b,a],[b,a+b],[0,b]],gold)
  text(x+130,160,'c²','#1a3935')
  const x2=350
  c.fillStyle=aqua;c.fillRect(x2,y,a*size,a*size)
  c.fillStyle=brown;c.fillRect(x2+a*size,y+a*size,b*size,b*size)
  text(x2+a*size/2,y+a*size/2+5,'a²',bg);text(x2+(a+b/2)*size,y+(a+b/2)*size+5,'b²',bg)
  answer=a+'² + '+b+'² = '+(a*a+b*b)+'，斜边 c ≈ '+z.toFixed(3)+'。从边长 a+b 的正方形扣除四个相同的直角三角形，剩余面积为 c²。'
 }else if(id===11){
  const binary=a.toString(2).padStart(8,'0')
  for(let i=0;i<8;i++){
   const x=61+i*74,on=binary[i]==='1'
   text(x,77,String(2**(7-i)));circle(x,149,26,on?gold:'#345359');text(x,156,binary[i],on?bg:light)
  }
  text(320,249,'二进制  '+binary+'    =    十进制  '+a)
  answer='亮起的位置分别贡献 '+([...binary].flatMap((v,i)=>v==='1'?[2**(7-i)]:[]).join(' + ')||'0')+'。点击圆点也可以切换该位。'
 }else if(id===12){
  let seed=d,count=0
  line(42,24,42,278);line(42,278,613,278)
  line(42,278-245*a/100,613,278-245*a/100,gold)
  c.beginPath()
  for(let i=1;i<=b;i++){
   seed=(1664525*seed+1013904223)>>>0
   if(seed/4294967296<a/100)count++
   c.lineTo(42+i/b*570,278-245*count/i)
  }
  c.strokeStyle=aqua;c.lineWidth=2;c.stroke()
  text(320,305,'试验次数 →');text(179,23,'黄线为设定概率',gold)
  answer='模拟 '+b+' 次，命中 '+count+' 次，相对频率 '+(100*count/b).toFixed(2)+'%。改变随机种子可重复另一组试验。'
 }else if(id===13){
  const speed=b,w=speed/a
  line(35,166,605,166,'#547286')
  c.beginPath()
  for(let i=0;i<=560;i++)c.lineTo(40+i,166-76*Math.sin((i*6/560-d/100)*Math.PI*2/w))
  c.strokeStyle=aqua;c.lineWidth=3;c.stroke();text(320,49,'六米中的波形 · 固定时刻')
  for(let i=0;i<7;i++)text(40+i*560/6,285,i+' m')
  answer='波长 = 波速 ÷ 频率 ≈ '+w.toFixed(3)+' 米。图中横轴为空间距离，时间滑块单位为百分之一秒。'
 }else if(id===14){
  circle(186,160,124,'#638b8a',true)
  c.beginPath()
  for(let i=0;i<=a;i++)c.lineTo(186+124*Math.cos(2*i*Math.PI/a),160+124*Math.sin(2*i*Math.PI/a))
  c.strokeStyle=gold;c.lineWidth=3;c.stroke()
  const lo=a*Math.sin(Math.PI/a),hi=a*Math.tan(Math.PI/a)
  text(474,111,'内接  '+lo.toFixed(6),gold);text(474,161,'π  '+Math.PI.toFixed(6));text(474,211,'外切  '+hi.toFixed(6),aqua)
  answer='边数 '+a+'，内接正多边形和外切正多边形给出的上下界相差 '+(hi-lo).toFixed(6)+'。'
 }else if(id===15){
  const phase=rad(a),radius=110,x=174+radius*Math.cos(phase),y=155-radius*Math.sin(phase)
  circle(174,155,radius,'#567d83',true);circle(174,155,27,'#4799cc');circle(x,y,16,light)
  const point=phase*b+Math.PI
  circle(x+13*Math.cos(point),y-13*Math.sin(point),5,brown)
  line(174,155,x,y,'#74aba2');text(454,105,'红点代表月面地标',brown);text(454,153,'自转 / 公转 = '+b)
  const angle=deg(Math.acos(clip(Math.cos(point-phase-Math.PI))))
  text(454,210,'偏离正对方向 '+angle.toFixed(0)+'°')
  answer=b===1?'同步自转。绕地球一周也自转一周，所以标记始终面向地球。':'调整公转位置，看标记能否一直朝向地球。'
 }
 el.querySelector('.labval').textContent=answer
 }
 el.querySelector('#compareLab').onclick=()=>{
  const values=inputs.map(i=>i.value),card=document.createElement('section')
  card.className='panel'
  const text=document.createElement('p');text.textContent=rows.map(([n,u],i)=>n+' '+values[i]+u).join(' · ')
  const val=document.createElement('p');val.textContent=el.querySelector('.labval').textContent
  const recall=document.createElement('button');recall.textContent='还原这一组'
  recall.onclick=()=>{inputs.forEach((input,i)=>input.value=values[i]);redraw();el.querySelector('canvas').scrollIntoView({block:'center'})}
  const remove=document.createElement('button');remove.textContent='移除';remove.onclick=()=>card.remove()
  card.append(text,val,recall,remove);records.prepend(card);card.scrollIntoView({block:'nearest'})
 }
 inputs.forEach(i=>i.oninput=redraw);el.querySelector('#resetLab').onclick=()=>{inputs.forEach((inp,i)=>inp.value=rows[i][4]);redraw()}
 if(id===7)el.querySelector('#tone').onclick=async()=>{
  const ac=new AudioContext(),o=ac.createOscillator(),g=ac.createGain();o.frequency.value=+inputs[0].value
  g.gain.setValueAtTime(0,ac.currentTime);g.gain.linearRampToValueAtTime(+inputs[1].value*.0006,ac.currentTime+.04);g.gain.linearRampToValueAtTime(0,ac.currentTime+1)
  o.connect(g).connect(ac.destination);o.onended=()=>ac.close();o.start();o.stop(ac.currentTime+1)
 }
 if(id===11)c.canvas.onclick=e=>{
  const x=e.offsetX*640/c.canvas.clientWidth,y=e.offsetY*320/c.canvas.clientHeight,i=Math.round((x-61)/74)
  if(i>=0&&i<8&&Math.hypot(x-61-i*74,y-149)<30){inputs[0].value=Number(inputs[0].value)^(1<<(7-i));redraw()}
 }
 if([0,1,5,8,13,15].includes(id)){
  const play=document.createElement('button');play.textContent='播放变化';el.querySelector('#resetLab').after(play)
  let active=false,start
  const field=inputs[[8,13].includes(id)?2:0]
  function frame(t){
   if(!active||!el.isConnected)return
   field.value=+field.min+((t-start)%9000)/9000*(field.max-field.min)
   redraw();requestAnimationFrame(frame)
  }
  play.onclick=()=>{active=!active;play.textContent=active?'暂停':'播放变化';if(active){start=performance.now()-9000*(field.value-field.min)/(field.max-field.min);requestAnimationFrame(frame)}}
  el.oninput=()=>{if(active)play.click()}
  el.querySelector('#resetLab').addEventListener('click',()=>{if(active)play.click()})
 }
 redraw()
}
