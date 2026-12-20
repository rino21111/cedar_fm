/* The covered deck doubles as a flight line. Coordinates are metres from
   the fingertips, height above the boards, and drift towards the house.
   Only the rendering maps these axes to the room's native pixels. */
window.Glide=(()=>{
 'use strict'
 const {sin,cos,exp,abs,atan2,hypot,min,max,round,PI}=Math
 const clamp=(x,a=0,b=1)=>min(b,max(a,x))
 const mix=(a,b,t)=>a+(b-a)*t
 const rad=PI/180,frame=1/120
 const origin=201,base=395,scale=80,lane=39
 const rim=.47,reach=.55,mouth=.43
 const end=(1894-origin)/scale
 const left=-1.37,right=1.82
 const meters=d=>d.toFixed(2)+' m'
 const nearest=n=>round(n*10)/10
 const snap=x=>round(x*4/3)*.75
 // A soft cross-draught comes through the rail. Use a single air sample
 // for the pennant and the launch, then carry that gust down the porch.
 function air(t,day,strength){
  const a=t*.72+day*3.22
  return {
   along:(sin(a)+sin(.53*a+1)*.47)*strength*1.18,
   across:(.31+.27*cos(a*.67))*strength
  }
 }
 function launch(p,power,degrees,wind={along:0,across:0},bucket=0){
  const dart=p.design==='dart',weight=p.weight||1,rough=1-p.accuracy
  const elev=(p.lift||0)*.68+(p.flap||0)*.67
  const attack=(dart?5:7.2)*rad+elev*.052
  const bank=clamp((p.alignment||0)*.79+(p.trim||0)*.62,-1,1)
  const speed=mix(2.75,dart?12.3:11.2,clamp(power))*(1-rough*.1)/weight**.14
  const angle=degrees*rad
  return {t:0,x:0,y:1.32,z:0,u:speed*cos(angle),v:speed*sin(angle),w:0,
   theta:angle+attack,omega:0,roll:0,attack,bank,wind,bucket,rough,
   lift:(dart?.156:.231)/weight,drag:(dart?.043:.061)/weight,
   top:1.32,hit:null,stall:false}
 }
 function step(f,dt=frame){
  if(f.hit)return
  // Relative wind, angle of attack and restoring pitching moment. A hard
  // throw can balloon, lose speed, drop the nose and recover on the way down.
  const x0=f.x,y0=f.y,z0=f.z
  const u=f.u-f.wind.along,v=f.v
  const speed=max(.1,hypot(u,v))
  const path=atan2(v,max(.01,u)),aoa=clamp(f.theta-path,-.62,.92)
  const target=f.attack-.062*clamp((4.3-speed)/2)
  f.omega+=((target-aoa)*112-16*f.omega)*dt
  f.theta=clamp(f.theta+f.omega*dt,-1.37,1.4)
  const stall=clamp((abs(aoa)-.32)/.36)
  const lift=f.lift*speed**2*clamp(.34+aoa*6.4,-.46,1.68)*(1-.9*stall)
  const drag=f.drag*speed**2*(1+f.rough*1.8+aoa**2*7+3*stall)
  f.roll+=(f.bank*.35+f.rough*.03*sin(13*f.t)-f.roll)*(1-exp(-6*dt))
  const normal=lift*cos(f.roll)
  f.u+=(-normal*v-drag*u)/speed*dt
  f.v+=((normal*u-drag*v)/speed-9.81)*dt
  f.w+=(sin(f.roll)*lift+(f.wind.across-f.w)*.86)*dt
  f.t+=dt;f.x+=f.u*dt;f.y+=f.v*dt;f.z+=f.w*dt
  f.top=max(f.top,f.y)
  if(f.top>1.75&&speed<4.8&&f.v<0)f.stall=true
  // The back rail and the furniture behind the flight lane stop a low
  // plane. At the front edge, the house wall continues along the porch.
  if(f.bucket){
   const d=f.x-f.bucket
   if(y0>=rim&&f.y<=rim){
    const a=(y0-rim)/(y0-f.y)
    const off=mix(x0,f.x,a)-f.bucket,side=mix(z0,f.z,a)
    f.crossing={off,side}
    const radius=hypot(off/reach,side/mouth)
    if(radius<1){
     f.hit='basket';f.center=radius<.38;f.x=off+f.bucket;f.y=rim;f.z=side
    }else if(radius<1.19)f.hit='lip'
   }
   if(!f.hit&&f.y<rim&&hypot(d/reach,f.z/mouth)<1.08)f.hit='lip'
  }
  if(!f.hit){
   if(f.y<=.04){f.y=.04;f.hit='floor'}
   else if(f.x>=end){f.x=end;f.hit='end'}
   else if(f.y>4.31+.4*f.z)f.hit='beam'
   else if(f.z<left||f.z>right)f.hit='edge'
   else if(f.u<.15||f.t>7)f.hit='stall'
  }
 }
 // Rotate the three paper panels around the folded keel. The wing
 // tips rise in opposing directions as the glider drifts across a bay.
 function paper(g,p,x,y,pitch,roll,night,zoom=1){
  const dart=p.design==='dart',l=dart?53:43,span=dart?18:26
  const {line}=SceneRaster.pens(g)
  const poly=SceneRaster.shape(g)(0,0)
  const ink=night?'#150e25':'#41252a',edge=night?'#ffe3af':'#fffbd0'
  const graph=p.stock==='graph',news=p.stock==='news'
  const far=graph?'#94b8ad':news?'#b49b78':'#dfbb86'
  const fold=graph?'#506a65':news?'#75604e':'#ad6745'
  const cream=night?(graph?'#90aba7':news?'#ae947a':'#dcc29e'):p.color
  g.save();g.translate(snap(x),snap(y));g.scale(.75,.75)
  function point(a,b,z){
   const depth=b*cos(roll)-z*sin(roll),top=z*cos(roll)+b*sin(roll)
   return [round((a*cos(pitch)-top*sin(pitch)+depth*.2)*zoom),
    round((depth*.61-a*sin(pitch)-top*cos(pitch))*zoom)]
  }
  const nose=point(.54*l,0,0),back=point(-.46*l,0,0)
  const belly=point(-.46*l+1,0,-8)
  function fill(c,...pts){
   const raw=pts.flat()
   // The rasterizer clips negative scanlines, so centre the polygon on
   // a positive local origin even when the nose is pitched up.
   const yy=100*zoom
   g.save();g.translate(0,-yy)
   poly(c,...raw.map((n,i)=>n+(i%2?yy:0)))
   g.restore()
   for(let i=0;i<pts.length;i++)line(...pts[i],...pts[(i+1)%pts.length],ink)
  }
  for(const side of [-1,1]){
   const breadth=span*(1-side*.16*p.alignment)
   const angle=(p.flap+side*p.trim)*3
   const tip=point(-.46*l,side*breadth,3+angle)
   const fore=point((dart?.35:.17)*l,side*(dart?3:span*.73),1)
   const joint=point(-.46*l,side*4,angle*.5)
   if(side===1){
    fill(fold,back,belly,nose)
    line(...point(-l*.4,0,-5),...point(l*.37,0,0),far)
   }
   fill(side===1?cream:far,nose,fore,tip,joint,back)
   line(...fore,...tip,ink)
   line(...point(-.4*l,side*3,.3),...point(.35*l,side*1,.2),fold)
   line(...point(-.4*l,side*4,.3),...point(.33*l,side*2,.2),edge)
   if(side===1){
    const tint=graph?'#32577761':news?'#563a295e':'#bd895b4f'
    for(let i=0;i<(news?8:4);i++){
     const a=(-.37+i*.075)*l
     line(...point(a,6,1),...point(a,breadth*(dart?.71-i*.041:.84),2),tint)
    }
    if(graph)for(const b of [9,12])line(...point(-l*.41,b,1),...point(-l*.16,b,1),tint)
    line(...point(-l*.4,breadth-1,3+angle),...point(l*.11,dart?6:span*.73,1),edge)
   }
  }
  line(...nose,...back,ink)
  line(...point(l*.47,0,.7),...point(-l*.41,0,.7),edge)
  g.restore()
 }
 // Split the wicker rim at its widest point. During a good catch the
 // nose really slips behind the front half, down among the linen.
 function hamper(night){
  const layers=[]
  for(const face of [false,true]){
   const c=document.createElement('canvas')
   c.width=160;c.height=116
   const g=c.getContext('2d')
   const {box:r,line:l,oval:o,dot:d}=SceneRaster.pens(g)
   const ink='#291320',shade='#53251c',mid=night?'#9a4b25':'#b45b2e'
   const gold=night?'#d07735':'#e09a4e',light=night?'#ffb763':'#ffe299'
   if(!face){
    o(81,88,69,19,'#250f2066');o(80,85,59,17,'#260d1fa8')
    o(80,34,64,22,ink);o(80,34,62,20,gold);o(80,34,58,18,ink)
    o(80,36,56,18,shade)
    for(let i=-54;i<55;i+=5){
     const yy=36-round(17*Math.sqrt(1-(i/56)**2))
     l(80+i,yy,80+.9*i,44,mid,2)
     d(80+i,yy+1,gold,2)
    }
    // A folded blue towel peeks over the darker lining.
    o(77,39,50,12,ink);o(77,39,48,11,'#334459')
    o(55,34,17,7,'#5c7779');o(50,33,10,5,'#8caa98')
    for(let i=0;i<27;i++)d(37+i*3,32+round(5*sin(i*.63)),i%4?'#7e8e82':'#e6c589',3)
    for(const x of [12,137]){
     o(x+5,34,10,6,ink);o(x+5,34,9,5,gold);o(x+5,34,6,3,shade)
    }
   }else{
    for(let i=-63;i<=63;i++){
     const y=33+round(21*Math.sqrt(1-(i/63)**2))
     const h=round(49-8*(1-abs(i)/63))
     for(let j=0;j<h;j++){
      const x=80+round(i*(1-j*.004))
      const cross=(round((i+60)/8)+Math.floor(j/5))%2
      const reed=(i+67)%8===0
      const k=abs(i)>53||j>h-7
      d(x,y+j,j>=h-2||abs(i)===63?ink:j===0?light:j<4?gold:j%5===0?shade:
       reed&&cross?shade:reed?mid:k?mid:cross?gold:j%5===1?light:mid,2)
     }
     d(80+i,y-1,ink);d(80+i,y,i%6?gold:shade)
     if(abs(i)<53)d(80+i,y+1,i%6?light:mid)
     d(80+i,y+4,shade)
    }
    const poly=SceneRaster.shape(g)(0,0)
    poly(ink,29,41,38,39,52,45,62,51,65,78,37,73)
    poly('#436278',30,40,39,40,51,45,60,51,63,76,38,72)
    poly('#90a39a',31,42,39,40,53,47,58,53,52,71,39,68)
    l(37,63,62,69,'#1e364a',2);l(38,66,62,72,'#f8d38d')
    l(41,46,45,61,'#cfdfc4',2);l(47,47,49,61,'#779293',2)
   }
   layers.push(c)
  }
  return layers
 }
 function streamer(g,t,wind,night){
  const {line,dot}=SceneRaster.pens(g),sense=wind.along
  g.save();g.translate(302,194);g.scale(.75,.75)
  line(0,-49,0,2,'#281725',4)
  line(1,-49,1,1,night?'#be713b':'#efbc72')
  for(const y of [-6,-3,0])line(-2,y,4,y,'#e7c37d')
  for(let j=0;j<3;j++){
   const a=j*2.1
   for(let i=47;i>=0;i--){
    const x=round(i*sense*.85+.0014*i*i*sin(i*.2+a+t*5))
    const y=-47+j*3+round(i*(.89-min(.86,abs(sense)*.96))+i*.088*sin(t*8-i*.19+a))
    dot(x-1,y+1,'#512225',5)
    dot(x,y,[night?'#d74f25':'#ff6537','#ffe5a2','#df591d'][j],4)
   }
  }
  dot(-1,-49,'#74351e',5);dot(0,-50,'#fedb84',2)
  g.restore()
 }
 function distanceFor(day,count){
  // Leave the basket where it is after misses. A clean catch is a cue
  // to set it one bay farther down the boards or try a short toss again.
  const bay=[4.6,6.5,5.2,7.4,6,8.6][count%6]
  return nearest(bay+.37*sin(day*13.15+count*5))
 }
 function bookFlight(book,p,f){
  const win=f.hit==='basket'
  p.flights=(p.flights||0)+1
  book.count=(book.count||0)+1
  if(f.bucket){
   book.run=win?(book.run||0)+1:0
   if(win){
    p.landings=(p.landings||0)+1
    book.landings=(book.landings||0)+1
    book.streak=max(book.run,book.streak||0)
   }
  }else if(f.hit==='floor'||f.hit==='end'){
   const d=round(f.x*100)/100
   if(d>(p.best||0)){
    f.personal=true
    p.best=d
    if(d>(book.best||0)){book.best=d;f.record=true}
   }
  }
 }
 function feedback(f){
  if(f.hit==='beam')return 'Clipped the rafters. Try a flatter throw.'
  if(f.hit==='end')return 'All the way to the far post.'
  if(f.hit==='basket')return f.center?'Right in the middle.':'Over the rim and in.'
  if(f.hit==='stall'||f.stall&&f.top>2.85&&f.x<9)return 'Lost speed at the top. Lower the nose.'
  if(f.hit==='edge'||f.crossing&&abs(f.crossing.side)>.37&&abs(f.crossing.off)<reach){
   return (f.crossing?.side??f.z)>0?'Banked right. Try a little left trim.':'Banked left. Try a little right trim.'
  }
  if(f.hit==='lip')return f.x<f.bucket?'Hit the near rim. Give it a little more reach.':'Caught the far rim. Try a lighter throw.'
  if(f.bucket){
   const dy=f.crossing?.off??f.x-f.bucket
   if(dy<0)return nearest(-dy)+' m short. Give it more reach.'
   return nearest(dy)+' m long. Ease up a little.'
  }
  if(abs(f.z)>.9)return f.z>0?'Drifted right. Try a touch of left trim.':'Drifted left. Try a touch of right trim.'
  if(f.rough>.49)return 'Air caught in the folds. Try a sharper crease.'
  if(f.x<5)return 'An early dip. Lift the wing tabs or throw a little harder.'
  return f.record?'Longest flight on the deck.':f.personal?'Best flight for this plane.':'A clean landing on the boards.'
 }
 const button=(id,text,label=text)=>'<button type="button" data-plane="'+id+'" aria-label="'+label+'">'+text+'</button>'
 function open(host,s,api,p,onReturn){
  const book=s.discover.paperPlanes.flight??={}
  const root=document.createElement('div')
  root.className='paper-flight'
  root.innerHTML='<canvas class="gl-field" tabindex="0" role="application" aria-label="Throw a paper plane. Drag right and release, or use up and down for angle, left and right for strength and Space to throw. T adjusts trim. B switches between basket and distance."></canvas>'+
   '<nav>'+button('desk','‹ Desk','Back to folding desk')+button('distance','Distance')+button('basket','Basket')+button('trim','Trim','Adjust wing tabs')+'</nav>'+
   '<div class="gl-status" aria-live="polite"><div><strong></strong><span></span></div>'+button('again','Again')+'</div>'+
   '<div class="gl-tune" hidden>'+
    '<b>Wing trim</b><small>Bend both tabs up for more lift, or bend one to correct a turn.</small>'+
    '<canvas width="252" height="92" aria-hidden="true"></canvas>'+
    '<div>'+button('left','←','Trim left')+'<span></span>'+button('right','→','Trim right')+'</div>'+
    '<div>'+button('lower','↓','Lower nose')+'<span></span>'+button('raise','↑','Lift nose')+'</div>'+
    '<div>'+button('level','Flatten')+button('done','Done')+'</div></div>'
  host.appendChild(root)
  const find=q=>root.querySelector(q),bt=k=>find('[data-plane="'+k+'"]')
  const canvas=find('canvas'),g=canvas.getContext('2d',{alpha:false})
  const tune=find('.gl-tune'),status=find('.gl-status'),title=find('strong'),note=find('.gl-status span')
  // The plane normally waiting by the chimes is now in your hand.
  const room={...s,room:'deck',discover:{...s.discover,paperPlanes:null}}
  const v={viewCenter:480,fade:0,fx:{}}
  const trays=[],loaded=[],pending=[]
  let destroyed=false,raf=0,prev=0,t=0,drag=null,phase='ready',flight=null,age=0
  let power=p.power??.48,angle=p.angle??8,wind=air(0,0,0),rest=0,goal=0
  let dog=82,camera=0,back=0,lastX=0,w=960,tip=false
  let visible=false,failed=false,retryAt=0
  const sound=(name,value=.45)=>api.fx(name,value)
  const focus=()=>canvas.focus({preventScroll:true})
  const active=()=>phase==='toss'||phase==='fly'||phase==='land'||phase==='return'
  function fit(){
   const r=root.getBoundingClientRect()
   const inset=clamp(r.width/r.height,.53,2.92)
   const height=min(r.height,r.width/.53)
   w=round(720*inset)*.75
   canvas.width=round(w*4/3);canvas.height=720
   canvas.style.width=w/540*height+'px'
   canvas.style.height=height+'px'
   g.imageSmoothingEnabled=false
   g.scale(4/3,4/3)
  }
  const watch=new ResizeObserver(fit)
  watch.observe(root);fit()
  function load(n){
   const k=+n
   if(loaded[k]||pending[k])return
   pending[k]=true
   api.loadDeck().then(img=>{
    if(destroyed)return
    pending[k]=false
    if(img){loaded[k]=img;failed=false}
    else if(!loaded[1-k])failed=true
    refresh()
   })
  }
  function prompt(){
   if(failed)return ['The deck couldn’t load.','']
   if(!visible)return ['Opening the deck…','']
   if(phase==='result'){
    let result=meters(flight.x)
    if(goal)result=flight.hit==='basket'?goal+' m · '+(book.run>1?book.run+' in a row':'Caught'):'Basket · '+goal+' m'
    return [result,feedback(flight)]
   }
   if(phase==='toss'||phase==='fly'||phase==='land')return [meters(flight.x),'']
   const target=goal?'Basket · '+goal+' m':p.best?'Best · '+meters(p.best):p.design==='dart'?'Dart':'Glider'
   if(drag||tip)return [target,Math.round(power*100)+'%  ·  '+Math.round(angle)+'°  ·  '+(drag?'Release to throw':'Space to throw')]
   if(phase==='look')return [target,'Land inside the basket.']
   return [target,goal?'Drag right and release to land in the basket.':'Drag right and release. A longer stroke goes farther.']
  }
  function refresh(){
   const done=phase==='result'
   root.classList.toggle('gl-wait',!visible)
   status.setAttribute('aria-live',active()||drag?'off':'polite')
   root.classList.toggle('gl-air',active())
   root.classList.toggle('gl-drag',!!drag)
   status.hidden=!tune.hidden
   bt('again').hidden=!(done||failed)
   bt('again').textContent=failed?'Retry':flight?.hit==='basket'?'Next basket':'Again'
   for(const id of ['trim','distance','basket'])bt(id).disabled=active()||!visible
   bt('trim').setAttribute('aria-pressed',String(!tune.hidden))
   bt('distance').setAttribute('aria-pressed',String(!goal))
   bt('basket').setAttribute('aria-pressed',String(!!goal))
   const [a,b]=prompt()
   title.textContent=a;note.textContent=b
  }
  function trim(){
   const text=tune.querySelectorAll('span')
   text[0].textContent=p.trim?(p.trim<0?'Left ':'Right ')+round(abs(p.trim)*10):'Bank even'
   text[1].textContent=p.flap?(p.flap<0?'Nose down ':'Nose up ')+round(abs(p.flap)*10):'Nose level'
   const h=tune.querySelector('canvas').getContext('2d')
   h.clearRect(0,0,252,92)
   const {line,dot}=SceneRaster.pens(h)
   const poly=SceneRaster.shape(h)(126,0),ink='#4e2e28'
   for(const d of [-1,1]){
    const w=(p.design==='dart'?93:112)*d
    const tip=round(68-16*(p.flap+p.trim*d*.78))
    const by=round(70-12*p.flap)
    const z=p.design==='dart'?3:round(w*.64)
    poly(ink,0,2,z,17,w,67,w-8*d,tip+2,7*d,by+2,0,84)
    poly(d<0?p.color:'#e0c39a',d,4,z,19,w-d*4,66,d*8,65,d*2,79)
    poly(ink,d*9,58,w*.82,56,w*.95,tip+1,d*7,by+2)
    poly(tip<67?'#fff3d2':'#b18963',d*9,59,w*.82,57,w*.92,tip,d*8,by)
    line(126+d,6,126+d*9,58,'#80553a')
    for(let i=0;i<abs(w)*.68;i+=5)dot(126+(9+i)*d,58,'#8e4d33',3)
   }
  }
  function setGoal(bucket){
   goal=bucket?distanceFor(s.day,book.landings||0):0
   book.basket=bucket;api.save()
  }
  function reset(preview=false){
   age=0;back=camera;tip=false;flight=null;dog=82;rest=0
   if(goal)setGoal(true)
   phase=preview&&goal?'look':camera>start()+2&&!s.calm?'return':'ready'
   refresh();focus()
  }
  function act(id){
   if(id==='desk'){onReturn();return}
   if(drag||active())return
   if(id==='again'){
    if(failed){failed=false;load(night());refresh();return}
    sound('page');reset();return
   }
   if(id==='distance'||id==='basket'){
    tune.hidden=true
    setGoal(id==='basket');reset(true);sound('click');return
   }
   if(id==='trim'||id==='done'){
    tune.hidden=!tune.hidden
    if(!tune.hidden)trim()
    else if(phase==='result')reset()
    sound('page');refresh();focus();return
   }
   if(tune.hidden)return
   if(id==='level')p.flap=p.trim=0
   else if(id==='left'||id==='right')p.trim=nearest(clamp(p.trim+(id==='left'?-.1:.1),-1,1))
   else p.flap=nearest(clamp(p.flap+(id==='lower'?-.1:.1),-1,1))
   sound('cloth',.32);trim();api.save();focus()
  }
  for(const b of root.querySelectorAll('[data-plane]'))
   api.bindTap(b,()=>{if(!b.disabled)act(b.dataset.plane)})
  function toss(){
   if(!visible||phase!=='ready')return
   p.power=power;p.angle=angle
   phase='toss';age=0;tip=false
   flight=launch(p,power,angle,wind,goal)
   sound('page',.57);refresh()
  }
  function down(e){
   if(!tune.hidden||e.button!==0||drag||!visible)return
   if(phase==='result'){reset();return}
   if(phase==='look'){phase='ready';camera=start()}
   if(phase!=='ready')return
   focus();e.preventDefault();canvas.setPointerCapture(e.pointerId)
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,valid:false,angle,power}
  }
  function move(e){
   if(drag?.id!==e.pointerId)return
   const dx=e.clientX-drag.x,dy=drag.y-e.clientY
   const length=min(366,canvas.clientWidth*.49,canvas.clientHeight*.71)
   drag.valid=dx>14
   if(drag.valid){
    power=clamp((hypot(dx,dy*.6)-12)/length)
    angle=clamp(atan2(dy,max(dx,25))/rad*.75,-26,40)
   }
   refresh()
  }
  function up(e){
   if(!drag||e&&e.pointerId!==drag.id)return
   if(e?.type==='pointerup')move(e)
   const throwing=e?.type==='pointerup'&&drag.valid
   if(!throwing){angle=drag.angle;power=drag.power}
   drag=null
   if(throwing)toss()
   refresh()
  }
  canvas.onpointerdown=down;canvas.onpointermove=move
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=up
  function key(e){
   if(e.altKey||e.metaKey||e.ctrlKey)return false
   const k=e.key.toLowerCase()
   if((k===' '||k==='enter')&&e.target instanceof HTMLButtonElement)return false
   if(k==='escape'&&tune.hidden)return false
   if(!['escape','arrowleft','arrowright','arrowup','arrowdown',' ','enter','b','t','r','d'].includes(k))return false
   if(!visible&&!e.repeat){
    if(k==='d')act('desk')
    if(failed&&(k===' '||k==='enter'))act('again')
    return true
   }
   if(drag||active()||!visible)return true
   if(e.repeat&&!k.startsWith('arrow'))return true
   if(k==='d')act('desk')
   else if(k==='b')act(goal?'distance':'basket')
   else if(k==='t'||!tune.hidden&&['escape','enter',' '].includes(k))act('trim')
   else if(!tune.hidden){
    const action={arrowdown:'lower',arrowup:'raise',arrowleft:'left',arrowright:'right',r:'level'}[k]
    if(action)act(action)
   }else if(phase==='result')reset()
   else{
    if(phase==='look'){phase='ready';camera=start()}
    if(k==='enter'||k===' ')toss()
    else{
     if(k==='arrowup'||k==='arrowdown')angle=clamp(round(angle)+(k==='arrowup'?1:-1),-26,40)
     if(k==='arrowright'||k==='arrowleft')power=clamp(power+(k==='arrowleft'?-.02:.02))
     tip=true;refresh()
    }
   }
   return true
  }
  const start=()=>clamp(154-w*.24,0,56)
  const night=()=>s.minute>=1110||s.minute<325
  function settle(){
   bookFlight(book,p,flight)
   const caught=flight.hit==='basket'
   phase='land';age=0
   sound(caught?'cloth':flight.hit==='floor'?'page':'peg',.46)
   if(caught||flight.record)sound('chime',.45)
   api.save()
  }
  function tick(dt){
   t+=dt;age+=dt
   const strength=ValleyDay.at(s).wind
   wind=air(s.elapsed,s.day,strength)
   if(phase==='look'){
    const dest=origin+goal*scale-w*.52
    camera=mix(start(),clamp(dest,start(),1920-w),s.calm?1:sin(PI*clamp(age/1.85))**2)
    if(dest<=start()+4||age>1.85){camera=start();phase='ready';age=0;refresh()}
   }
   if(phase==='return'){
    const u=clamp(age/.52)
    camera=mix(back,start(),u*u*(3-2*u))
    if(u===1){phase='ready';refresh()}
   }
   if(phase==='ready'){camera=start();return}
   if(phase==='toss'&&age>.105){phase='fly';age=0;refresh()}
   if(phase==='fly'){
    rest+=dt*.86
    while(rest>=frame&&!flight.hit){step(flight);rest-=frame}
    if(flight.hit)settle()
    const m=meters(flight.x)
    if(title.textContent!==m)title.textContent=m
   }
   if(phase==='land'&&age>.52){phase='result';refresh()}
   if(flight){
    const x=origin+flight.x*scale
    // Let the hand clear the frame naturally, then lead by half a bay.
    const caught=flight.hit==='basket'
    const focus=caught?origin+flight.bucket*scale:x
    const delta=focus-camera-w*(caught&&w<380?.55:.41)
    if(delta>0||caught)camera+=delta*(1-exp(-dt*(caught?7:18)))
    camera=clamp(camera,start(),1920-w)
    const stop=focus-(caught?92:75)
    if(flight.t>.24&&dog<stop)dog+=min(stop-dog,dt*345)
   }
  }
  function rain(){
   if(room.rain<.03)return
   g.fillStyle=night()?'#779ad17d':'#c0e0f876'
   for(let i=0;i<480*room.rain;i++){
    const y=(i*977+(s.calm?0:t*360))%263,x=(i*73.15+y*.08)%1920
    if(x>camera&&x<camera+w)g.fillRect(snap(x),snap(y),.75,5)
   }
  }
  function chalk(){
   g.save();g.scale(.75,.75)
   const {line,dot}=SceneRaster.pens(g)
   const pale='#ffe7abbe',shade='#341720ad'
   const y=round((base+42)*4/3)
   for(let m=0;m<=21;m++){
    const x=round((origin+m*scale)*4/3)
    if(x+30<camera/.75||x-30>(camera+w)/.75)continue
    line(x-2,y+2,x+1,y-(m%5?5:12),shade)
    line(x-3,y+1,x,y-(m%5?6:13),pale)
    if(m%5===0){
     g.font='bold 13px monospace';g.textAlign='center'
     g.fillStyle=shade;g.fillText(m+'m',x-1,y+17)
     g.fillStyle=pale;g.fillText(m+'m',x-2,y+16)
    }
   }
   if(p.best&&!goal){
    const x=round((origin+p.best*scale)*4/3)
    for(let i=0;i<9;i++)dot(x-i,y-3-i,'#ffcf6d',1+2*i)
    dot(x-8,y-12,'#fff2b6',18)
   }
   g.restore()
  }
  function guide(){
   if(!drag&&!tip||phase!=='ready'||!tune.hidden)return
   const a=angle*rad,x=origin,y=base-90
   g.save()
   const n=3+round(12*power),gap=min(9,(w+camera-origin-40)/14)
   for(let i=0;i<n;i++){
    const u=snap(x+(33+gap*i)*cos(a)),v=snap(y-(33+gap*i)*sin(a))
    g.fillStyle='#260f1da8';g.fillRect(u-1.5,v-1.5,5.25,5.25)
    g.fillStyle=i===n-1?'#ffad49':'#fff2c9'
    g.fillRect(u-.75,v-.75,3,3)
   }
   g.restore()
  }
  function draw(){
   const dark=night(),idx=+dark
   // If the light changes mid-flight, keep the old plate while loading
   // the new one. Avoid repeatedly requesting missing art every frame.
   if(!loaded[idx]&&!pending[idx]&&!failed&&t>=retryAt){
    retryAt=t+30
    load(dark)
   }
   const img=loaded[idx]||loaded[1-idx]
   if(!img){
    g.fillStyle='#211820';g.fillRect(0,0,w,540)
    paper(g,p,w*.5,232,.18,.05,false,2)
    return
   }
   if(!visible){visible=true;refresh()}
   // Same carpentry, drips, pots, shadows and parallax as the walkable deck.
   Object.assign(room,{elapsed:s.elapsed,rain:s.rain,minute:s.minute,day:s.day,weather:s.weather})
   const dusk=room.minute<510,now=s.calm?1:t
   v.viewCenter=camera+w/2;v.t=t;v.air=ValleyDay.at(room)
   g.save();g.translate(-snap(camera),0)
   Terrace.paint(g,img,s.cup==='deck'&&!s.discover?.pottery?.cups?.length,room,v,now,dark,dusk,true,null,rain)
   Discover.paint('furnishings',g,room,v,now,dark,dusk)
   GardenArt.room(g,room,v,now,dark,dusk)
   if(!dark){
    if(dusk||s.minute>=1020){g.fillStyle='#ee702020';g.fillRect(camera,0,w,540)}
    if(s.rain){g.fillStyle='rgba(31,47,84,'+s.rain*.23+')';g.fillRect(camera,0,w,540)}
   }
   streamer(g,now,wind,dark);chalk()
   const flying=phase==='fly',moving=phase==='toss'||flying&&flight.t<.17
   const arm=moving?'throw':flight?'stand':'reach'
   if(camera<259)Daylight.actor(g,room,154,base,{pose:arm,dir:'right',t,calm:s.calm,jacket:s.jacket},false,null,v)
   if(phase==='return'||phase==='look'||phase==='ready'||moving||!flight)lastX=dog
   const chase=dog-lastX>.5
   if(dog>camera-60&&dog<camera+w+60)Daylight.actor(g,room,dog,base+25,
    {pose:chase?'walk':phase==='result'?flight.hit==='basket'?'happy':'sniff':flight?'tilt':'sit',
     dir:'right',t:now,stride:dog/64%1},true,null,v)
   lastX=dog
   const basket=origin+goal*scale
   const layer=n=>{
    if(goal)g.drawImage((trays[idx]??=hamper(dark))[n],snap(basket-60),snap(base-63),120,87)
   }
   const f=flight,ready=!f||phase==='toss'
   let x=origin,y=base-87,a=angle*rad,roll=0,h=1.32,z=0
   if(phase==='toss'){x+=5;y=base-110}
   if(!ready){
    const land=f.hit?clamp(age/.41):0
    const rimHit=f.hit==='lip',caught=f.hit==='basket'
    let wobble=0
    h=f.y;z=f.z;x+=scale*f.x
    if(f.hit){
     const bounce=sin(land*PI)
     if(f.hit==='floor'){h=.04+.06*bounce;x+=land*7}
     else if(caught){
      // The folded towel cushions the plane in the mouth of the basket.
      h=rim-.11*land-.045*bounce
      x=mix(x,basket,.62*land);z*=1-land
     }
     else{
      h=max(.04,h*(1-land*land)+.11*bounce)
      x+=land*(rimHit&&x>basket?1:-1)*16
      wobble=.33*sin(land*PI*2)
     }
    }
    a=mix(f.theta,-.08,land)+wobble;roll=f.roll*(1-land)
    y=base+z*lane-h*scale
    if(!caught){
     g.fillStyle='rgba(25,12,24,'+(.46/(1+h))+')'
     g.beginPath();g.ellipse(x-8*h,base+z*lane,17+4*h,4+1.5*h,0,0,PI*2);g.fill()
    }
   }
   layer(0)
   if(goal&&z<-.49&&h<.5)layer(1)
   paper(g,p,x,y,a,roll,dark)
   if(!(goal&&z<-.49&&h<.5))layer(1)
   guide()
   g.restore()
  }
  function loop(stamp){
   if(destroyed)return
   const dt=prev?clamp((stamp-prev)/1000,0,.095):0;prev=stamp
   if(!document.hidden&&root.isConnected){
    if(visible&&tune.hidden)tick(dt)
    draw()
   }
   raf=requestAnimationFrame(loop)
  }
  function blur(){prev=0;up()}
  window.addEventListener('blur',blur)
  document.addEventListener('visibilitychange',blur)
  if(book.basket)goal=distanceFor(s.day,book.landings||0)
  load(night());refresh();focus()
  raf=requestAnimationFrame(loop)
  return {key,destroy(){
   destroyed=true;cancelAnimationFrame(raf);watch.disconnect()
   window.removeEventListener('blur',blur)
   document.removeEventListener('visibilitychange',blur)
   root.remove()
  }}
 }
 return {open,model:{air,launch,step,frame,distanceFor,bookFlight,feedback}}
})()
