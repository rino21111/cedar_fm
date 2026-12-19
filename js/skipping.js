/* Three stones from the shingle. The throw and the whitecaps use the
   same lake coordinates, in metres from the water's edge. */
window.Skipping=(()=>{
 'use strict'
 const {abs,cos,sin,hypot,max,min,round,PI}=Math
 const clamp=(n,a=0,b=1)=>max(a,min(b,n))
 const stones=[
  {name:'Quartz',kind:0,seed:1,w:74,h:37,speed:19.8,carry:.881,lift:.029},
  {name:'Shale',kind:2,seed:9,w:98,h:36,speed:18.5,carry:.908,lift:.012},
  {name:'Sandstone',kind:1,seed:6,w:91,h:45,speed:17.4,carry:.931,lift:-.011}
 ]
 // The leading face is rising, the trailing face falls away. Each short
 // train crosses just part of the lake, leaving lanes of unbroken water.
 function waves(seed,wind){
  const trains=[0,1].map(i=>({
   speed:1.08+.56*wind+i*.3,period:i?11.3:8.7,phase:seed*(i?17:11),
   drift:i?-.31:.33,sign:i?-1:1
  }))
  function packet(p,n,t){
   const angle=n*7.3+p.phase
   const z=n*p.period+p.phase-p.speed*t
   return {z,x:(.9+z*.24)*sin(angle)+sin(p.drift*t+angle*.6),
    width:2.45+.85*cos(angle*1.3)+max(0,z)*.085,
    h:wind*(.102+.033*sin(angle*2.3)),slope:p.sign*(.12+.07*sin(angle))}
  }
  function fronts(t){
   const list=[]
   for(const p of trains){
    const n=Math.floor((p.speed*t-p.phase)/p.period)
    for(let i=n;i<n+8;i++){
     const w=packet(p,i,t)
     if(w.z>-3&&w.z<48)list.push(w)
    }
   }
   return list
  }
  function sample(x,z,t){
   let h=0
   for(const p of trains){
    const n=round((z+p.speed*t-p.phase)/p.period)
    const w=packet(p,n,t),u=(x-w.x)/w.width
    if(abs(u)>=1)continue
    const d=z-spine(w,x)
    if(abs(d)<1.12)h+=w.h*(1-u*u)**2*(1+cos(PI*d/1.12))*.5
   }
   return h
  }
  return {fronts,sample}
 }
 function spine(w,x){return w.z+(x-w.x)*w.slope+.07*(x-w.x)**2}
 const rate=180
 // Pitch is the exposed face, from edge-on (0) to broadside (1).
 // Low releases spin fastest. A heavy stone carries well but needs more
 // speed to plane. Integrate before drawing so frame drops can't add skips.
 function cast(type,water,t,aim,power,pitch){
  const stone=stones[type],steps=[],impacts=[]
  let speed=stone.speed*(.46+.54*power),spin=(.38+.62*power)*(1-.83*pitch)
  let h=.47+.29*pitch,vy=-.58-3.45*pitch,z=0,x=0,d=0,count=0,reason=''
  const dx=sin(aim*.57),dz=cos(aim*.57)
  steps.push({x,z,h})
  for(let i=1;i<=rate*8;i++){
   const now=t+i/rate
   x+=speed*dx/rate;z+=speed*dz/rate;d+=speed/rate
   vy-=9.81/rate;h+=vy/rate
   const level=water.sample(x,z,now)
   if(h<=level){
    const rise=rate*(level-water.sample(x-speed*dx/rate,z-speed*dz/rate,now-1/rate))
    const incidence=(rise-vy)/speed
    h=level
    if(impacts.length&&i-impacts.at(-1).step<rate*.066)reason="Caught a wave"
    else if(speed<4.4-stone.lift*22||spin<.13)reason=count?'Lost spin':'A little more speed'
    else if(incidence>.245+.108*spin+stone.lift){
     reason=rise/speed>.04?'Caught a wave':count?'Ran out of lift':power<.56?'A little more speed':'Too steep'
    }
    if(!reason)count++
    impacts.push({x,z,h,d,step:i,count,reason})
    if(reason){steps.push({x,z,h});break}
    // A head-on crest kicks the stone higher, costing forward speed.
    const cost=max(0,incidence-.14)
    vy=clamp(.46+.3*spin-.23*vy+.56*rise,.52,2.33)
    vy=max(vy,rise*.82+.62)
    speed=speed*(stone.carry-.24*cost-.057*(1-spin)-.078*pitch-.67*abs(rise)/speed)-.19
    spin*=.899-.35*cost-.65*abs(rise)/speed-.112*pitch
   }
   steps.push({x,z,h})
  }
  return {steps,impacts,count,d,reason}
 }
 const tilt=age=>abs(sin((age-.58)*PI/1.38))
 return {cast,waves,stones,tilt,rate,spine}
})()

window.openSkipping=function(host,s,api,direct){
 'use strict'
 const {abs,cos,sin,sqrt,round,floor,hypot,max,min,PI}=Math
 const {stones,waves,cast,tilt,rate,spine}=Skipping
 const clamp=(n,a=0,b=1)=>max(a,min(b,n))
 const stage=document.createElement('div')
 stage.className='skim'
 stage.innerHTML='<canvas tabindex="-1" aria-label="Skipping stones. Drag up from a stone and release when it turns edge-on. Keys 1 to 3 choose a stone. Left and right aim. Hold and release Space to throw."></canvas><p class="skim-sum"></p><p class="skim-note" role="status"></p><button hidden>Three more</button>'
 host.append(stage)
 const [view,sum,note,again]=stage.children,g=view.getContext('2d',{alpha:false})
 const lake=CedarFish.lakeView(view,api),slow=api.reduced
 let W,H,S,span,base,sand,sandKey,last,raf,time=0,light,water
 let roundNo=0,record=0,selected=1,used=[],results=[],marks=[],grip,flight,hover=-1,heading=0
 let hintEnd=0,summary='',keys=false
 const title=n=>n+(n===1?' skip':' skips')
 const total=()=>results.reduce((v,q)=>v+q.count,0)
 const pad=i=>({x:round(W/2+(i-1)*span),y:round(base+[6,-5,4][i]*S)})
 const project=(x,z,h=0)=>{
  const f=8/(8+z)
  return {x:round(W*(.5+x*f*.069)),y:round(H*(.31+f*(.508-h*.168))),f}
 }
 function point(e){
  const r=view.getBoundingClientRect()
  return {x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H}
 }
 function which(p){
  if(p.y<.792*H)return -1
  const i=round((p.x-W/2)/span)+1
  return i>=0&&i<3&&!used[i]&&abs(p.x-pad(i).x)<span*.5?i:-1
 }
 function hint(text,duration=3.2){
  note.textContent=text
  hintEnd=time+duration
 }
 function advice(){
  hint(keys?'Aim with ← →   ·   Hold Space and release edge-on':'Drag a stone up the lake. Release when it’s edge-on.',5.5)
 }
 function fill(){
  roundNo++;again.hidden=true;selected=1;used=[];results=[];heading=0;summary='';record=s.skipSet||0
  sum.textContent='';hover=-1;marks=[]
  if(roundNo===1)advice()
  else hint(s.skipSet?'Best three  ·  '+title(s.skipSet):'',2)
  view.focus({preventScroll:true})
 }
 function start(p,id){
  if(flight||grip||results.length===3)return
  if(p){
   const pick=which(p)
   if(pick>=0)selected=pick
   else if(p.y>.79*H)return
  }
  grip={start:time,id,pt:p,power:0,aim:p?0:heading}
  note.textContent=sum.textContent=''
  api.fx('disc',.58)
 }
 function drag(p){
  const x=p.x-grip.pt.x,y=grip.pt.y-p.y
  grip.power=clamp(y/(H*.33))
  grip.aim=clamp(x/max(H*.095,y*.73),-1,1)
 }
 function cancel(){
  if(!grip)return
  grip=null
  if(!results.length)advice()
 }
 function release(){
  const {aim,power,start}=grip
  grip=null
  if(power<.11){hint(stones[selected].name+'   ·   '+(keys?'Hold Space longer':'Drag up to throw'),2.1);return}
  launch(aim,power,tilt(time-start))
 }
 function launch(aim,power,pitch,delay=0){
  const start=time+delay
  flight={...cast(selected,water,start,aim,power,pitch),next:0,start,power}
  used[selected]=true;hover=-1;note.textContent=sum.textContent=''
 }
 view.onpointerdown=e=>{
  if(e.button||grip||flight||results.length===3)return
  view.focus({preventScroll:true})
  keys=false;start(point(e),e.pointerId)
  if(grip)view.setPointerCapture(e.pointerId)
 }
 view.onpointermove=e=>{
  const p=point(e)
  if(grip?.id===e.pointerId)drag(p)
  else if(!flight&&!grip&&e.pointerType==='mouse'){hover=which(p);keys=false}
 }
 view.onpointerleave=()=>{hover=-1}
 view.onpointerup=e=>{
  if(grip?.id===e.pointerId){drag(point(e));release()}
 }
 view.onlostpointercapture=view.onpointercancel=e=>{if(grip?.id===e.pointerId)cancel()}
 again.onclick=()=>{api.fx('disc',.56);fill()}
 function key(e){
  if(e.key==='Escape'){if(grip){cancel();return true}return false}
  if(e.target.id==='back'&&e.target.matches(':focus-visible')&&(e.key===' '||e.key==='Enter'))return false
  const k=e.key
  if(!['1','2','3','ArrowLeft','ArrowRight',' ','Enter'].includes(k))return false
  if(flight||grip?.pt)return true
  keys=true;hover=-1
  if(results.length===3){
   if(!e.repeat&&(k===' '||k==='Enter'))again.click()
  }else if(k.startsWith('Arrow')){
   heading=clamp(heading+(k==='ArrowLeft'?-.115:.115),-1,1)
   if(grip)grip.aim=heading
   else advice()
  }else if(k===' '||k==='Enter'){
   if(!e.repeat)start(null,k)
  }else if(!grip&&!used[k-1]){selected=k-1;advice()}
  return true
 }
 function up(e){if(grip?.id===e.key)release()}
 function finish(){
  const {count,reason,d}=flight,best=count>s.skipBest
  s.skipBest=max(count,s.skipBest)
  results.push({i:selected,count});flight=null
  if(results.length===3){
   s.skipSet=max(record,total())
   summary=title(total())+' in three'+(total()>record&&record?'  ·  New best':'')
   again.hidden=false
  }else selected=stones.findIndex((_,i)=>!used[i])
  api.save()
  const why=reason==='Caught a wave'||!count?'  ·  '+reason:best&&count>1?'  ·  New best':''
  hint(title(count)+'  ·  '+d.toFixed(1)+' m'+why,2.35)
  sum.textContent=summary
 }
 function advance(){
  if(grip&&!grip.pt)grip.power=clamp((time-grip.start)/.52)
  if(hintEnd<time&&note.textContent){
   note.textContent=''
   if(results.length===3)note.textContent='Best three  ·  '+title(s.skipSet)
   hintEnd=Infinity
  }
  if(!flight||time<flight.start)return
  const f=flight,step=floor((time-f.start)*rate)
  if(!f.thrown){api.fx('toss',.65+f.power*.3);f.thrown=true}
  while(f.next<f.impacts.length&&f.impacts[f.next].step<=step){
   const q=f.impacts[f.next++],p=project(q.x,q.z,q.h)
   marks.push({...q,t:f.start+q.step/rate})
   api.fx(q.reason?'splash':'skim',q.reason?.47:.84-q.count*.042,p.x/W-.5)
   if(!q.reason)sum.textContent=title(q.count)
  }
  if(step>f.steps.length+rate*.45)finish()
 }
 // Bring the actual beach up close, feathering in only the translucent
 // shallows. The three stones use the same quartz, shale and sand palettes
 // and contact shadows as their tiny counterparts beside the tennis ball.
 function shore(){
  const sky=api.sky(),rain=round(sky.rain*4)
  const key=light+rain
  if(key!==sandKey){
   const a=Scene.art('lake')
   if(!a)return
   sandKey=key
   const cropWidth=clamp((W/H)*.35,.205,.62),waterline=.702
   const scale=a.width*cropWidth/W,level=round((waterline*a.height)/scale)
   const y=round(H*.666),h=H-y
   const sw=W*scale,sh=h*scale,sy=(level+y-round(.813*H))*scale
   sand=SceneRaster.prepare(a,W,h,[a.width*.68-sw/2,sy,sw,sh])
   const c=sand.getContext('2d')
   if(light!=='Day'){
    c.globalCompositeOperation='multiply'
    c.fillStyle=light==='Night'?'#263964':light==='Dawn'?'#ffddb8':'#fbb6b1'
    c.fillRect(0,0,W,h)
   }
   c.globalCompositeOperation='source-over'
   if(light==='Night'){c.fillStyle='#0b214864';c.fillRect(0,0,W,h)}
   if(rain){c.globalAlpha=rain*.11;c.fillStyle='#243851';c.fillRect(0,0,W,h);c.globalAlpha=1}
   c.globalCompositeOperation='destination-in'
   const wash=c.createLinearGradient(0,0,0,h*.41)
   wash.addColorStop(0,'#0000');wash.addColorStop(1,'#000')
   c.fillStyle=wash;c.fillRect(0,0,W,h)
  }
  g.drawImage(sand,0,H-sand.height)
 }
 function dot(x,y,w,h,c){
  g.fillStyle=c;g.fillRect(round(x),round(y),max(1,round(w)),max(1,round(h)))
 }
 function oval(x,y,w,h,c){
  g.fillStyle=c;g.beginPath();g.ellipse(round(x),round(y),w,h,0,0,PI*2);g.fill()
 }
 function crest(w){
  const dark=light==='Night'
  const size=S*8/(8+w.z)
  for(let i=-48;i<=48;i++){
   const u=i/48,a=(1-u*u)**2
   const x=w.x+u*w.width,z=spine(w,x)
   if(z<.15)continue
   const p=project(x,z,w.h*a),v=project(x+w.width/48,z,w.h*a)
   if(v.x===p.x)continue
   const width=v.x-p.x,k=.62+.24*sin(i*.45+w.x*2)+.14*cos(i*3.3)
   const lip=round(p.y-size*(k-.45)*3)
   g.globalAlpha=clamp(w.h*8*a*min(1,z)*min(1,(45-z)*.1))
   dot(p.x,lip,width,20*size,'#04335b50')
   dot(p.x,lip+2*size,width,7*size,'#08385072')
   dot(p.x,lip-size,width,4*size,dark?'#6795b4':'#66dce2')
   if(k>.53)dot(p.x,lip-size,width,size*3,dark?'#bfe1ff':'#fffbd8')
   if(k>.69)dot(p.x-3,p.y+size*(10+k*4),width,size*2,'#bafaff92')
  }
  g.globalAlpha=1
 }
 function piece(i,x,y,w,h,lifted=false){
  const r=stones[i]
  const tile=Mementos.stone(r.w,r.h,r.kind,r.seed,light==='Night',lifted)
  const dw=round(w*tile.width/r.w),dh=round(h*tile.height/r.h)
  g.drawImage(tile,round(x-dw/2),round(y-h/2),dw,dh)
 }
 function tally(x,y,n){
  const dark=light==='Night',sep=7*S
  const width=sep*(n-floor(n/5)+.45*floor((n-1)/5)-1)
  g.save();g.lineCap='round'
  for(const lower of [1,0]){
   g.strokeStyle=lower?(dark?'#6381a4a6':'#ffe7ada6'):(dark?'#060c21db':'#702b1abe')
   g.lineWidth=2.9*S
   g.beginPath()
   const top=y-10*S+lower*S*2
   if(!n)g.ellipse(x,top+10*S,6*S,9*S,.23,0,PI*2)
   for(let i=0;i<n;i++){
    const u=x-width/2+sep*(i-.55*floor(i/5))
    if(i%5===4){
     g.moveTo(u-4.65*sep,top+18*S);g.lineTo(u-.3*sep,top+1*S)
    }else{
     g.moveTo(u+2*S,top+cos(i*3)*S);g.lineTo(u-2*S,top+(19+sin(i*7))*S)
    }
   }
   g.stroke()
  }
  g.restore()
 }
 function hand(){
  for(const [i,r] of stones.entries()){
   const {x,y}=pad(i)
   if(used[i]){
    // Scratch a tally into the wet sand where each stone was lying.
    const n=results.find(result=>result.i===i)?.count
    if(n!=null)tally(x,y,n)
    continue
   }
   if(i===selected&&grip)continue
   const chosen=keys&&selected===i||hover===i
   if(chosen)oval(x,y+9*S,r.w*.52*S,14*S,'#29162369')
   piece(i,x,y-(chosen?10*S:0),r.w*S,r.h*S,chosen)
  }
  if((!grip&&!keys)||flight||results.length===3)return
  const age=grip?time-grip.start:0
  const pitch=tilt(age),power=grip?.power||0,aim=grip?.aim??heading
  if(grip){
   // A thin, wet glint along the lower edge at the instant the face
   // disappears. The actual stone doubles as the release cue.
   const w=stones[selected].w*S*(1.48-.35*power),h=w*(.123+.32*pitch)
   const x=W*(.5+aim*.066),y=H*(.788-power*.055-pitch*.023)
   oval(x,y+h*.59,w*.42,h*.27,'#13223966')
   piece(selected,x,y,w,h,true)
   if(pitch<.24){
    g.globalAlpha=1-pitch/.24
    dot(x-w*.29,y-h*.4,w*.58,2*S,'#fff6b7')
    dot(x-w*.22,y-h*.43,5*S,3*S,'#fff')
    g.globalAlpha=1
   }
  }
  // A few glints give the direction and strength of the stroke. No
  // predicted landing or path is shown over the moving water.
  for(let i=0;i<4;i++){
   const z=(2.4+.73*i)*(1+power*.4)
   const p=project(z*sin(aim*.57),z*cos(aim*.57))
   if(p.y>H*.677)continue
   const w=(4-i*.45)*S
   g.globalAlpha=.92-i*.14
   dot(p.x-w,p.y+2*S,w*2,3*S,'#08224d')
   dot(p.x-w,p.y,w*2,3*S,'#fff8d1')
  }
  g.globalAlpha=1
 }
 function trail(){
  for(const m of marks){
   const age=time-m.t
   if(age>=1.45)continue
   const p=project(m.x,m.z,m.h),size=(.42+.82*p.f)*S*(m.reason?1.2:1)
   const w=(6+sqrt(age)*58)*size
   const glint=light==='Night'?'#b2dafa':'#fffdea'
   g.save()
   for(let i=0;i<2;i++){
    const r=w*(1-i*.44)
    g.globalAlpha=clamp((1.45-age)*.8)*(1-i*.3)
    for(const j of [1,0]){
     g.strokeStyle=j?'#00375c':glint
     g.lineWidth=max(1,size*(j?2.7:2.2))
     g.beginPath();g.ellipse(p.x,p.y+j*size*2,r,max(1,r*.22),0,0,PI*2);g.stroke()
    }
   }
   for(let i=0;i<(slow?4:14);i++){
    const t=age/(.19+(i*13%8)*.029)
    if(t>=1)continue
    const x=p.x+cos(i*3.7)*size*(11+2*i)*t
    const y=p.y-size*(t*(1-t)*(56+(i*33%70))+sin(i*2)*4*t)
    dot(x,y,3*size,(5-3*t)*size,i%3?glint:'#9cf4fb')
   }
   g.restore()
  }
  if(!flight)return
  const f=flight.steps[floor((time-flight.start)*rate)]
  if(!f)return
  const p=project(f.x,f.z,f.h),ground=project(f.x,f.z)
  const w=(5+p.f*10+36*max(0,1-f.z*.48)**2)*S
  oval(p.x,ground.y,w*.9,w*.22,'#07152783')
  oval(p.x,p.y,w,max(2,w*.22),'#21162a')
  oval(p.x,p.y-1,w*.84,max(1,w*.14),['#e8b997','#9da1aa','#be7958'][selected])
  dot(p.x-w*.66,p.y-w*.22,w,2*S,'#fff5c4')
 }
 function draw(){
  light=lake.draw(time)
  for(const w of water.fronts(time))crest(w)
  shore()
  hand()
  trail()
 }
 function frame(ms){
  raf=requestAnimationFrame(frame)
  if(document.hidden||!stage.isConnected){last=0;return}
  if(ms-last<15)return
  if(last)time+=min(.085,(ms-last)/1000)*(slow?.72:1)
  last=ms;advance();draw()
 }
 function resize(){
  const rect=stage.getBoundingClientRect(),aspect=clamp(rect.width/max(1,rect.height),.415,2.46)
  W=view.width=aspect<1?640:round(720*aspect)
  H=view.height=aspect<1?round(640/aspect):720
  S=min(W/510,H/720);span=min(W*.291,H*.247);base=H*.898
  g.imageSmoothingEnabled=false;sandKey=''
 }
 const weather=ValleyDay.at(s)
 water=waves(Math.random()*15,weather.still?.32:.83+.26*s.rain+.21*weather.storm)
 const observer=new ResizeObserver(resize)
 observer.observe(stage);resize();fill()
 // A direct flick from the room is the opening throw. Its gesture length
 // and pace stand in for the close-up's extension and wrist timing.
 if(direct&&direct.from.y-direct.pt.y>23){
  const y=direct.from.y-direct.pt.y
  const aim=clamp((direct.pt.x-direct.from.x)/max(1,y*.73),-1,1)
  launch(aim,clamp(y/185),clamp(abs(direct.ms/1000-.24)*2.1,.1,.95),slow?0:.4)
 }
 window.addEventListener('keyup',up)
 window.addEventListener('blur',cancel)
 document.addEventListener('visibilitychange',cancel)
 draw();raf=requestAnimationFrame(frame)
 return {key,destroy(){
  cancelAnimationFrame(raf);observer.disconnect()
  window.removeEventListener('keyup',up)
  window.removeEventListener('blur',cancel)
  document.removeEventListener('visibilitychange',cancel)
 }}
}
