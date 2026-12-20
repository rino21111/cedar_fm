/* Soft-tip darts in the game room. Board coordinates are relative to
   the bull, in millimetres. Paint and score from the same wire layout. */
window.CedarDarts=(()=>{
 'use strict'
 const {PI,sin,cos,hypot,floor,max,min}=Math
 const order=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5]
 const wedge=PI/10, bull=6.35, outer=15.9, triple=107, rim=170, wire=8
 const polar=(a,r)=>({x:sin(a)*r,y:-cos(a)*r})
 const colors=['#71e7d3','#ffbc5c']
 function score({x,y}){
  const r=hypot(x,y)
  if(r>rim)return {points:0,label:'Miss'}
  if(r<=bull)return {points:50,label:'Bullseye'}
  if(r<=outer)return {points:25,label:'Outer bull'}
  const n=order[(floor(Math.atan2(x,-y)/wedge+.5)+20)%20]
  if(r>=rim-wire)return {points:n*2,label:'Double '+n}
  if(r>=triple-wire&&r<=triple)return {points:n*3,label:'Triple '+n}
  return {points:n,label:'Single '+n}
 }
 function fresh(){
  return {round:1,scores:[0,0],darts:[[],[]],winner:null}
 }
 const count=m=>m.round<=3?3:1
 const side=m=>m.darts[0].length<count(m)?0:1
 function land(m,p){
  if(m.winner!==null)return
  const i=side(m)
  m.darts[i].push(p)
  m.scores[i]+=score(p).points
  if(m.darts[1].length<count(m))return
  const [you,dog]=m.scores
  if(m.round>=3&&you!==dog)m.winner=Number(dog>you)
  else {m.round++;m.darts=[[],[]]}
 }
 // Take the wide single 20 or the outer bull if it can win the match.
 // Otherwise favour high trebles, with a tighter group on the last dart.
 function dogAim(m,random=Math.random){
  const finalDart=m.darts[1].length===count(m)-1
  const gap=m.scores[0]-m.scores[1]
  const finish=finalDart&&m.round>=3&&gap>=0
  let aim
  if(finish&&gap<20)aim=polar(0,134)
  else if(finish&&gap<25)aim=polar(0,0)
  else {
   const sector=finish?0:[0,0,0,11,4][floor(random()*5)]
   aim=polar(sector*wedge,!finish&&random()<.18?0:triple-wire/2)
  }
  const spread=finalDart?4:7
  const miss=polar(random()*PI*2,Math.sqrt(-2*Math.log(1-random()))*spread)
  return {x:aim.x+miss.x,y:aim.y+miss.y}
 }
 // Pick the arc once per throw. The dot passes through the cross and
 // continues out the other side. Its displayed position is the impact.
 function sweep(calm,random=Math.random){
  return {angle:random()*2*PI,pace:(calm?2.35:3.1)+random()*1.6,
   phase:.15-random()*.9,turn:calm?0:random()<.5?-2.4:2.4}
 }
 function sight(aim,age,arc){
  const drift=polar(arc.angle+age*arc.turn,42*cos(arc.phase+age*arc.pace))
  return {x:aim.x+drift.x,y:aim.y+drift.y}
 }
 function disk(g,x,y,r,c){
  g.beginPath();g.arc(x,y,r,0,PI*2);g.fillStyle=c;g.fill()
 }
 function line(g,x,y,X,Y,c,w=1){
  g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.lineWidth=w;g.strokeStyle=c;g.stroke()
 }
 function tile(size){
  const c=document.createElement('canvas')
  c.width=c.height=size
  return c
 }
 function face(small,refined){
  const c=tile(448),g=c.getContext('2d')
  g.translate(224,224)
  for(const [r,col] of [[220,'#24121a'],[217,'#a65d31'],[214,'#f4bc69'],[212,'#6e331d'],[207,'#291421'],[204,'#151924'],[173,'#ceb98c']])disk(g,0,0,r,col)
  g.textAlign='center';g.textBaseline='middle'
  g.font='bold 24px Cedar,monospace'
  for(let i=0;i<20;i++){
   const a=i*wedge,start=a-PI/2-wedge/2
   for(const [r,ink] of [[rim,1],[rim-wire,0],[triple,1],[triple-wire,0]]){
    g.beginPath();g.moveTo(0,0);g.arc(0,0,r,start,start+wedge);g.closePath()
    g.fillStyle=ink?(i%2?'#168a74':'#db4532'):(i%2?'#ffe0aa':'#24202a')
    g.fill()
   }
   const p=polar(a,189)
   g.fillStyle='#ffefc9';g.fillText(order[i],p.x,p.y+1)
   const pin=polar(a+wedge/2,205)
   disk(g,pin.x,pin.y,2.2,'#eeb978')
  }
  for(const r of [rim-wire,triple,triple-wire]){
   g.beginPath();g.arc(0,0,r,0,PI*2)
   g.lineWidth=1.2;g.strokeStyle='#e9c394';g.stroke()
  }
  for(let i=0;i<20;i++){
   const p=polar((i+.5)*wedge,rim)
   line(g,0,0,p.x,p.y,'#e5c197',1.2)
  }
  for(const [r,col] of [[outer+1.5,'#f6d19d'],[outer,'#087760'],[bull+1,'#ffe4ac'],[bull,'#ed4025']])disk(g,0,0,r,col)
  if(refined&&!small){
   // Short radial fibres and old pinholes stay fixed between throws.
   let seed=39
   const rand=()=>((seed=seed*16807%2147483647)/2147483647)
   for(let i=0;i<12500;i++){
    const a=rand()*2*PI,r=170*Math.sqrt(rand()),p=polar(a,r)
    line(g,p.x,p.y,p.x+sin(a)*3,p.y-cos(a)*3,rand()<.5?'#ffe79426':'#200d222d')
   }
   for(let i=0;i<250;i++){
    const p=polar(rand()*2*PI,rand()*163)
    disk(g,p.x,p.y,1,'#330f1c6e')
   }
   const light=g.createLinearGradient(0,-215,0,215)
   light.addColorStop(0,'#ffb25b24');light.addColorStop(.52,'#ffbe7700');light.addColorStop(1,'#3a0f2340')
   disk(g,0,0,218,light)
  }
  return c
 }
 function dart(g,p,i,scale=1,tilt=0){
  g.save();g.translate(p.x,p.y);g.rotate((i?-.76:.76)+tilt);g.scale(scale,scale)
  disk(g,0,1,3,'#1b0d17')
  line(g,0,0,0,47,'#1b101e',5)
  line(g,0,0,0,47,'#d0d5cf',2)
  line(g,0,9,0,28,'#713329',7)
  line(g,-1,9,-1,27,'#fabb5d',4)
  for(let j=11;j<28;j+=4)line(g,-3,j,2,j,'#743225',2)
  g.beginPath();g.moveTo(0,35);g.lineTo(9,43);g.lineTo(8,56);g.lineTo(0,53);g.lineTo(-8,56);g.lineTo(-9,43);g.closePath()
  g.fillStyle=colors[i];g.fill();g.lineWidth=2;g.strokeStyle='#23131f';g.stroke()
  line(g,0,37,0,54,i?'#aa4524':'#107376',3)
  line(g,-6,44,-2,40,'#fff6c8',2)
  g.restore()
 }
 // A freestanding oak frame with splayed feet, a bristle backstop
 // and a shallow lip for spare darts. Cache it on the room's pixel grid.
 function cabinet(night){
  const c=tile(208),g=c.getContext('2d')
  const ink='#301525',shade='#51211b',oak='#a64e24',gold='#ed9947',light='#ffd577'
  const box=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)}
  g.translate(104,0)
  g.save();g.translate(0,185);g.scale(1,.2)
  disk(g,-4,0,95,'#230e193d')
  disk(g,3,4,74,'#230e1947')
  g.restore()
  box(-45,154,90,12,ink);box(-45,155,90,7,oak);box(-45,155,90,2,gold)
  for(const sign of [-1,1]){
   g.save();g.scale(sign,1)
   line(g,44,109,66,173,ink,15)
   line(g,44,109,66,173,shade,10)
   line(g,47,109,69,173,oak,3)
   box(57,172,19,5,ink)
   box(32,108,18,82,ink);box(34,119,14,67,shade)
   box(34,135,10,52,oak);box(34,143,2,42,gold)
   box(30,185,22,7,ink);box(31,185,20,2,gold)
   box(38,159,4,4,ink);box(38,159,3,2,light)
   g.restore()
  }
  box(-64,10,128,117,ink);box(-61,11,122,114,oak)
  for(let x=-56;x<56;x+=16){
   box(x,13,15,108,x%3?'#663027':'#713320')
   box(x,15,1,105,'#9f4923')
  }
  for(const x of [-62,56]){
   box(x,11,6,114,oak);box(x,13,2,105,gold)
   for(const y of [23,111]){
    disk(g,x+3,y,2,ink);box(x+2,y-1,2,2,light)
   }
  }
  box(-68,5,136,12,ink);box(-66,7,132,6,oak)
  box(-66,7,132,2,light);box(-62,13,124,2,gold)
  disk(g,1,74,52,'#301021b0')
  g.drawImage(face(true,false),-52,16,104,104)
  dart(g,{x:4,y:43},0,.4);dart(g,{x:16,y:74},1,.38)
  box(-68,119,136,16,ink);box(-66,121,132,7,oak)
  box(-66,121,132,3,light);box(-64,129,128,3,shade)
  for(const x of [-43,43])box(x-5,124,10,5,'#d9873e')
  if(night){
   g.globalCompositeOperation='source-atop'
   const wash=g.createLinearGradient(0,0,0,193)
   wash.addColorStop(0,'#ff86211c');wash.addColorStop(1,'#1a113795')
   box(-104,0,208,208,wash)
  }
  return c
 }
 const stands=[]
 function stand(g,night){
  const i=Number(night)
  g.drawImage(stands[i]??=cabinet(night),792,360,156,156)
 }
 function play(host,s,api){
  const record=s.discover.darts??={wins:[0,0],best:0}
  let m=record.match??=fresh()
  const root=document.createElement('div')
  root.className='cedar-darts'
  root.innerHTML=`
   <canvas class="dt-board" width="448" height="448" tabindex="0"></canvas>
   <section class="dt-side">
    <canvas class="dt-pup" width="164" height="94" aria-hidden="true"></canvas>
    <div class="dt-slate">
     <div class="dt-round"></div>
     <div class="dt-scores">${['You','Pup'].map(label=>`<div><span>${label}</span><b>0</b><div class="dt-hits"></div></div>`).join('')}</div>
     <div class="dt-status" role="status"></div>
     <div class="dt-help"></div>
     <button class="dt-again" hidden>Rematch</button>
     <button class="dt-rules">How to play</button>
    </div>
   </section>
   <div class="dt-guide" hidden>
    <h2>Basement darts</h2>
    <p>Three darts each for three rounds. Highest total wins. Tied? One dart each until someone leads.</p>
    <p>Hold on the board and drag to aim. The dot changes pace each throw. Release when it passes over your target. On a keyboard, aim with the arrows. Hold Space and release to throw. Hold Shift for finer steps.</p>
    <p>Outer stripe doubles, inner stripe triples. The green bull scores 25 and the red centre scores 50.</p>
    <div></div>
    <button>Back to game</button>
   </div>`
  host.append(root)
  const find=q=>root.querySelector(q)
  const board=find('.dt-board'),g=board.getContext('2d'),pup=find('.dt-pup').getContext('2d')
  const slate=find('.dt-slate'),rows=root.querySelectorAll('.dt-scores>div')
  const guide=find('.dt-guide'),again=find('.dt-again'),rules=find('.dt-rules')
  const plate=face(false,s.gameroomArt==='refined')
  const aim={x:0,y:-66}
  let hold=null,flight=m.pending||null,showing=null,feedback='',elapsed=0,wait=0,frame,last=0
  const over=()=>m.winner!==null
  const ready=()=>!over()&&!side(m)&&!flight&&!showing&&guide.hidden
  function update(){
   const turn=side(m),done=over(),view=showing||m
   find('.dt-round').textContent=view.round>3?'Tie-break '+(view.round-3):'Round '+view.round+' / 3'
   rows.forEach((row,i)=>{
    row.classList.toggle('active',!done&&!showing&&turn===i)
    row.querySelector('b').textContent=m.scores[i]
    const hits=view.darts[i].map(p=>score(p).points)
    while(hits.length<count(view))hits.push('·')
    row.querySelector('.dt-hits').textContent=hits.join('  ')
   })
   const message=done?(m.winner?'Pup wins!':'You win!'):showing?'':turn?'Pup’s turn':'Your throw'
   find('.dt-status').textContent=message||feedback
   find('.dt-help').textContent=done?'Wins   You '+record.wins[0]+'  ·  Pup '+record.wins[1]:
    showing?(turn?'Pup’s turn next':m.round>3?'All square!':'Next round'):
    hold?'Release the dot over your target':
    feedback||(turn?'Taking aim…':'Hold to aim · Release to throw')
   again.hidden=!done
   board.style.cursor=ready()?'none':'default'
   board.setAttribute('aria-label','Dartboard. '+(message||feedback)+'. '+m.scores.join(' to ')+'. Arrow keys to aim. Hold and release Space to throw.')
  }
  function toggleGuide(open){
   hold=null;guide.hidden=!open
   board.inert=slate.inert=open
   find('.dt-guide div').textContent='Best nine darts  ·  '+record.best
   ;(open?guide.querySelector('button'):over()?again:board).focus({preventScroll:true})
   update()
  }
  rules.onclick=()=>toggleGuide(true)
  guide.querySelector('button').onclick=()=>toggleGuide(false)
  again.onclick=()=>{
   m=record.match=fresh();feedback='';wait=0
   board.focus({preventScroll:true});api.fx('click');update();api.save()
  }
  function launch(p){
   hold=null
   flight=m.pending={p,i:side(m),age:0}
   api.save()
   api.fx('slide',.56)
   update()
  }
  function impact(){
   const {p,i}=flight,hit=score(p)
   flight=null;delete m.pending
   const view={darts:m.darts,round:m.round}
   land(m,p)
   if(i&&view.round===3&&view.darts[1].length===3)record.best=max(record.best,m.scores[0])
   if(over()){
    record.wins[m.winner]++
    if(record.wins[0]+record.wins[1]===1)
     Journal.remember(s,'firstDarts','Our first game of darts. I scored '+m.scores[0]+' and he scored '+m.scores[1]+'.')
    again.focus({preventScroll:true})
   }else if(i!==side(m))showing=view
   feedback=hit.label+(hit.points?'  ·  +'+hit.points:'')
   api.fx('disc',.85,p.x/260)
   if(over()||i&&hit.points>=40)api.fx('yip',.72)
   else if(hit.points>=40)api.fx('peg',.65)
   wait=0;update();api.save()
  }
  function start(id,touch=false){
   if(!ready()||hold)return
   hold={id,touch,at:elapsed,arc:sweep(s.calm)}
   update()
  }
  const target=()=>sight(aim,elapsed-hold.at,hold.arc)
  function point(e){
   const r=board.getBoundingClientRect()
   aim.x=(e.clientX-r.left)*448/r.width-224
   aim.y=(e.clientY-r.top)*448/r.height-224
  }
  board.onpointerdown=e=>{
   if(e.button!==0||!ready()||hold)return
   e.preventDefault();board.focus({preventScroll:true})
   board.setPointerCapture(e.pointerId);point(e);start(e.pointerId,e.pointerType!=='mouse')
  }
  board.onpointermove=e=>{
   if(ready()&&(hold?hold.id===e.pointerId:e.pointerType==='mouse'))point(e)
  }
  board.onpointerup=e=>{
   if(hold?.id!==e.pointerId)return
   point(e)
   if(hypot(aim.x,aim.y)>235)cancel()
   else launch(target())
  }
  function cancel(){hold=null;last=0;update()}
  board.onpointercancel=board.onlostpointercapture=e=>{if(hold?.id===e.pointerId)cancel()}
  board.onblur=()=>{if(hold)cancel()}
  board.oncontextmenu=e=>e.preventDefault()
  function key(e){
   const k=e.key.toLowerCase()
   if(!guide.hidden){
    if(k!=='escape'&&k!=='h')return false
    toggleGuide(false);return true
   }
   if(k==='h'){if(!e.repeat)toggleGuide(true);return true}
   if(k==='escape'&&hold){cancel();return true}
   if(k===' '||k==='enter'){
    if(e.target.tagName==='BUTTON')return false
    if(over()&&!e.repeat)again.click()
    else if(!e.repeat){board.focus({preventScroll:true});start(k)}
    return true
   }
   const dir={arrowup:[0,-1],arrowdown:[0,1],arrowleft:[-1,0],arrowright:[1,0]}[k]
   if(!dir)return false
   if(ready()){
    board.focus({preventScroll:true})
    const step=e.shiftKey?1:6
    aim.x=max(-188,min(188,aim.x+dir[0]*step))
    aim.y=max(-188,min(188,aim.y+dir[1]*step))
   }
   return true
  }
  function release(e){
   if(hold?.id===e.key.toLowerCase()&&ready())launch(target())
  }
  function drawPup(){
   const t=s.calm?0:elapsed
   pup.clearRect(0,0,164,94)
   const firing=flight?.i===1
   const plan=!over()&&!showing&&side(m)?{x:-30,y:-133,angle:0}:null
   const phase=over()||feedback.startsWith('Bull')?'happy':feedback==='Miss'?'tilt':'watch'
   // Paws rest on the lip of a little wooden scoring box.
   const box=(x,y,w,h,c)=>{pup.fillStyle=c;pup.fillRect(x,y,w,h)}
   box(12,61,140,33,'#351623')
   box(14,62,136,28,'#8f4424')
   box(14,63,136,2,'#ffbf69')
   box(15,66,134,17,'#b76131')
   box(15,85,134,2,'#e9934d')
   for(const x of [18,142]){
    box(x,69,4,4,'#57211b');box(x,69,3,2,'#ffe7a1')
   }
   const y=firing?82:76
   box(34,82,36,6,'#2a1420')
   box(37,y,30,85-y,'#8e231e')
   box(38,y,28,3,'#fb5931')
   box(40,y,23,1,'#ffe591')
   pup.save();pup.translate(82,225)
   TablePup.draw(pup,{light:'lamplight',phase,t,plan,age:wait*1000,after:firing?flight.age*1000:null,
    tracking:aim.x/180,motion:!s.calm,treat:null})
   pup.restore()
  }
  function draw(){
   g.clearRect(0,0,448,448);g.drawImage(plate,0,0)
   g.save();g.translate(224,224)
   const i=showing?1-side(m):side(m)
   const thrown=(showing||m).darts[i]
   const angles=[0,-.4,.4]
   thrown.forEach((p,j)=>dart(g,p,i,1,angles[j]))
   if(flight&&!s.calm){
    const u=flight.age/.25,v=1-u,p=flight.p
    dart(g,{x:p.x+v*(i?265:-125),y:p.y+v*(255-p.y)-300*u*v},i,1+v*2,v*.3+angles[thrown.length])
   }else if(ready()){
    const {x,y}=aim
    for(const [ink,w] of [['#1e1220',5],['#fff6c9',2]]){
     line(g,x-10,y,x+10,y,ink,w);line(g,x,y-10,x,y+10,ink,w)
    }
    if(hold){
     const p=target()
     disk(g,p.x,p.y,6,'#161324')
     disk(g,p.x,p.y,4,hypot(p.x-x,p.y-y)<5?'#ffcf50':colors[0])
    }
   }
   // A second sight above or below the finger makes timing visible on touch.
   if(hold?.touch){
    const x=max(-151,min(151,aim.x)),y=aim.y< -20?aim.y+133:aim.y-133
    g.save();g.translate(x,y)
    disk(g,0,0,66,'#281821');disk(g,0,0,63,'#f4c06b')
    g.beginPath();g.arc(0,0,60,0,PI*2);g.clip()
    g.fillStyle='#211521';g.fillRect(-61,-61,122,122)
    g.drawImage(board,224+aim.x-48,224+aim.y-48,96,96,-61,-61,122,122)
    g.restore()
   }
   g.restore();drawPup()
  }
  function loop(now){
   frame=requestAnimationFrame(loop)
   const dt=last?min(.08,(now-last)/1000):0
   last=now
   if(document.hidden||!root.isConnected||!guide.hidden)return
   elapsed+=dt
   if(flight){
    flight.age+=dt
    if(flight.age>=.25)impact()
   }else if(!over()){
    wait+=dt
    if(showing&&wait>1.15){
     showing=null;wait=0;feedback='';update()
    }else if(!showing&&side(m)&&wait>.95)launch(dogAim(m))
    else if(!side(m)&&!showing&&feedback&&wait>1.6){feedback='';update()}
   }
   draw()
  }
  window.addEventListener('keyup',release)
  window.addEventListener('blur',cancel)
  document.addEventListener('visibilitychange',cancel)
  update();board.focus({preventScroll:true});frame=requestAnimationFrame(loop)
  return {key,destroy(){
   cancelAnimationFrame(frame)
   window.removeEventListener('keyup',release)
   window.removeEventListener('blur',cancel)
   document.removeEventListener('visibilitychange',cancel)
   api.save()
  }}
 }
 return {stand,play,score,fresh,land,side,dogAim,sweep,sight}
})()
