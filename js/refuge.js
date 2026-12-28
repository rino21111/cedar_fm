/* Bellweather Peak. Everything except the impression in the pocket book
   stays at the hut, including the mug and the last visitor's handwriting. */
(()=>{
 'use strict'
 const {sin,cos,PI,floor,round,hypot,max,min,abs,atan2}=Math,T=2*PI
 const clamp=(x,a=0,b=1)=>min(b,max(a,x))
 const rand=n=>abs(sin(n*24.193+39.851)*59436.27)%1
 const clock=s=>UI.clock(s.minute)
 const minutes=s=>s.day*1440+s.minute
 const cabin=s=>(s.discover.refuge??={})
 const lit=s=>(s.discover?.refuge?.until||0)>minutes(s)
 const hot=s=>lit(s)&&s.elapsed>=(cabin(s).boil||0)
 const flavors=['Dark chocolate','Cinnamon','Orange peel']
 const notes=[
  'Dark and thick. A little salt brings out the chocolate.',
  'The cinnamon catches in the steam before I taste it.',
  'A thread of orange. I can smell the peel on my hands.'
 ]
 const sky=s=>s.minute<325||s.minute>=1110?'Night':s.minute<460?'First light':s.minute>1030?'Last light':'Daylight'
 const weather=s=>s.rain>.34?'Snowfall':ValleyDay.at(s).fog>.35?'Low cloud':sky(s)
 const node=(p,tag,css,text)=>{
  const el=document.createElement(tag)
  el.className=css
  if(text!=null)el.textContent=text
  p.append(el)
  return el
 }
 function button(p,css,text,action){
  const el=node(p,'button',css,text)
  el.type='button'
  if(action)el.onclick=action
  return el
 }
 function canvas(parent,w,h,css){
  const c=parent?node(parent,'canvas',css):document.createElement('canvas')
  c.width=w;c.height=h
  const g=c.getContext('2d')
  g.imageSmoothingEnabled=false
  g.lineCap=g.lineJoin='round'
  return g
 }
 const box=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 function paint(g,c,w){
  if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}
  else {g.fillStyle=c;g.fill()}
 }
 function oval(g,x,y,w,h,c,b=0,a=0){
  g.beginPath();g.ellipse(x,y,w,h,a,0,T);paint(g,c,b)
 }
 function path(g,d,c,w){const p=new Path2D(d)
  if(w){g.lineWidth=w;g.strokeStyle=c;g.stroke(p)}else{g.fillStyle=c;g.fill(p)}
 }
 const stops=(a,colors)=>{colors.forEach((c,i)=>a.addColorStop(i/(colors.length-1),c));return a}
 const grad=(g,x,x2,...c)=>stops(g.createLinearGradient(x,0,x2,0),c)
 const down=(g,y,y2,...c)=>stops(g.createLinearGradient(0,y,0,y2),c)
 const glow=(g,x,y,r,c)=>box(g,x-r,y-r,r*2,r*2,stops(g.createRadialGradient(x,y,0,x,y,r),[c,c.slice(0,7)+'00']))
 function steam(g,x,y,k,t){
  g.save();g.translate(x,y);g.scale(k,k)
  for(let j=0;j<5;j++){
   const v=(t*.33+j*.217)%1
   const dx=cos(t*1.5+j)*5+sin(t*.94+v*4)*v*9
   g.globalAlpha=.28*sin(PI*v)
   g.beginPath();g.moveTo(dx,-v*36)
   g.bezierCurveTo(dx+5,-v*36-6,dx-9,-v*36-8,dx-4,-v*36-14)
   paint(g,'#fff8e4',1.48+v*2.5)
  }
  g.restore()
 }

 // The upper ridgeline is still. Condensation, spindrift and stars
 // move independently, confined to the glazing behind the table.
 const panes=new Path2D('M258 98 H729 V252 H417 V248 Q402 241 390 247 V252 H258 Z')
 for(let i=0;i<3;i++)for(let j=0;j<2;j++)panes.rect(57.5+i*19.1,138+j*22.4,16.3,19.25)
 // Everything but the view, which has its own light.
 const indoors=new Path2D(panes);indoors.rect(0,0,960,540)
 const fireglass=new Path2D('M187 271 V254 Q187 248 194 244 V271 Z M196 271 V243 Q201 241 206 243 V271 Z M208 271 V244 Q216 247 216 254 V271 Z')
 // Stars and flakes stay fine at the glass, and drift by their own width.
 function air(g,s,t,grain=1){
  const a=ValleyDay.at(s),night=1-a.daylight
  const snap=v=>round(v/grain)*grain
  const twilight=sin(PI*night),mist=clamp(a.fog*.72+s.rain*.5)
  g.save();g.clip(panes)
  // The same low sun as on the crest, outside the door.
  const gold=clamp(1-abs((s.minute<720?365:1084)-s.minute)/126)*(1-s.rain)
  WeatherArt.lowSun(g,56,98,680,155,gold,s.minute<720)
  if(twilight>.005){
   g.globalAlpha=twilight
   // Low sun warms the snow. It leaves the rock its own dark blue.
   g.globalCompositeOperation='multiply'
   box(g,56,98,680,155,down(g,95,250,'#c08fc4','#ff9f78','#ffc9a2'))
   g.globalCompositeOperation='source-over'
  }
  if(night>.01){
   // Moonlight cools the snow and keeps its shadows. The same grade is
   // laid over the stops of the climb. See light() in alpine.js.
   g.globalAlpha=night*.56
   g.globalCompositeOperation='color'
   box(g,56,98,680,155,'#4f69a3')
   g.globalAlpha=night
   g.globalCompositeOperation='multiply'
   box(g,56,98,680,155,down(g,94,254,'#1f2d60','#4c619a','#53689c'))
   g.globalCompositeOperation='source-over'
   for(let i=0;i<63;i++){
    const x=258+floor(472*rand(5+i)),y=99+floor(45*rand(i*2+23))
    // Keep them behind the summit and the tall cloud at the left.
    if(y>(x>519&&x<605?113:x>279&&x<329?116:135))continue
    g.globalAlpha=night*(.63+.31*sin(t*.95+i))*(1-mist)
    box(g,x,y,(i%5?1:1.5)*grain,grain,'#f9f6ff')
   }
  }
  g.globalAlpha=1
  WeatherArt.overcast(g,53,95,682,160,s.rain*.6*(1-night))
  if(mist>.01){
   // Cloud is pale only while there is light on it.
   const late=WeatherArt.hour(s).night
   g.globalAlpha=mist*(1-late)
   box(g,53,95,682,160,down(g,95,249,'#72809c86','#bacacfdd','#809db695'))
   g.globalAlpha=mist*late
   box(g,53,95,682,160,down(g,95,249,'#1b275186','#35477edd','#26366a95'))
  }
  // A fine, wind-carried veil of ice just above the lower cloud bank.
  for(let i=0;i<18;i++){
   const m=(rand(i+32)+t*(.002+a.wind*.006)*(1+i%3*.55))%1
   g.globalAlpha=(.16+mist*.26)*sin(PI*m)
   g.save();g.translate(202+m*602,191+floor(rand(i+103)*63));g.scale(1,.17)
   glow(g,0,0,58+rand(i)*81,WeatherArt.hour(s).night>.5?'#637bba':'#fffef2')
   g.restore()
  }
  for(let i=0;i<100*s.rain;i++){
   g.globalAlpha=.27+.52*rand(i)
   const f=rand(i+47)
   box(g,snap(54+(rand(i*61)*681+t*(14+f*21)*a.wind)%681),
    snap(97+(rand(i*25+23)*158+t*(12+f*25))%158),(1+f*.8)*grain,(1+f*.8)*grain,'#effaff')
  }
  g.restore()
 }
 // Carry the same light across the window and the close view.
 const warmth=s=>lit(s)?clamp((s.elapsed-cabin(s).kindled)/3):0
 function shade(s,heat=warmth(s)){
  return clamp(.04+.09*(1-heat)+.64*(1-ValleyDay.at(s).daylight)+.11*s.rain)
 }
 function sunless(g,s){
  // The sun is off the boards before the first stars are out.
  const dim=clamp(max(1-ValleyDay.at(s).daylight,2*WeatherArt.hour(s).night)+s.rain),boards=dim&&Discover.art('refuge-shade.webp')
  if(!boards)return
  g.save();g.globalAlpha*=dim
  g.drawImage(boards,0,0,960,540)
  g.restore()
 }
 function under(g,s,v,t){
  if(s.room!=='refuge')return
  const q=cabin(s)
  t=s.calm?0:t
  const active=lit(s)
  const heat=warmth(s)
  const flicker=.93+.04*sin(t*7.5)+.03*sin(t*11.1+2)
  g.save()
  // Morning sun is painted on the boards. Shade them as it goes.
  sunless(g,s)
  // Cool the wood away from the fire, retaining the original grain.
  // Multiplied, so the iron stove stays black.
  g.save();g.globalCompositeOperation='multiply'
  g.globalAlpha=shade(s,heat)
  g.fillStyle='#294076'
  if(heat){
   // The fire keeps the night off the paint around it, so the stove and the
   // boards near it show their own colors instead of a colored haze.
   const night=g.createRadialGradient(203,290,12,203,300,215)
   for(const [at,keep] of [[0,.86],[.3,.68],[.62,.3],[1,0]])night.addColorStop(at,'rgba(41,64,118,'+(1-keep*heat*flicker)+')')
   g.fillStyle=night
  }
  g.fill(indoors,'evenodd')
  g.restore()
  air(g,s,t)
  g.save();g.clip(fireglass)
  if(!active){
   box(g,186,240,31,35,down(g,243,270,'#1c1318','#34232a','#1b171b'))
   for(let i=0;i<29;i++)box(g,187+floor(rand(i)*29),267+floor(rand(i+44)*6),3,1,'#7651457a')
  }else{
   const source=Discover.art('refuge')
   if(source)g.drawImage(source,322,416,59,67,185,239,34,38.45)
   g.globalAlpha=.24-.17*sin(5*t)
   box(g,185,242,34,32,down(g,249,272,'#b22403','#ffee96'))
  }
  g.restore()
  box(g,187,256,29,1.6,'#281b19b9')
  if(active){
   // Dodging lights the wood and copper but leaves black iron black, where
   // adding the light would lay a pale haze over the stove.
   g.save();g.globalCompositeOperation='color-dodge'
   g.globalAlpha=(.34+heat*.65)*flicker*(.3+.3*clamp(1-ValleyDay.at(s).daylight))
   glow(g,201,262,54,'#ff701173')
   glow(g,203,293,184,'#ff691d50')
   if(s.refugeArt==='refined'){
    // Each short reflection belongs to a particular varnished seam.
    // The stone beneath the two iron feet interrupts the nearest one.
    g.save();g.resetTransform();g.globalCompositeOperation='screen'
    g.globalAlpha=(.34+heat*.65)*flicker
    const {box}=SceneRaster.pens(g)
    for(const [x,y,w] of [[248,431,29],[212,431,8],[287,431,12],
     [237,451,51],[264,451,26],[226,463,36],[273,463,23],[264,476,42],
     [231,489,58],[270,505,51],[250,522,30],[275,538,26]]){
     box(x,y,w,2,y>500?'#ff8f273d':'#ff963575')
     box(x+5,y+2,w*.58,1,'#e84e164e')
    }
    g.restore()
   }
   g.translate(212,371);g.scale(1,.49)
   glow(g,0,0,156,'#fb7a315d')
   g.restore()
   if(hot(s))steam(g,227,192,.79,t)
  }
  if(q.cup?.step==='sip'&&q.cup.sips<3&&minutes(s)-q.cup.made<34)steam(g,451,251,.65,t)
  if(q.pages?.length){
   g.save();g.translate(542,266);g.scale(1,.49)
   oval(g,0,0,5.4,5.4,'#8e3225ab',1)
   path(g,'M-4 2 L-1 -2 L1 0 L2 -1 L4 2Z','#933121b3')
   g.restore()
  }
  g.restore()
 }
 function stoke(s,api){
  const q=cabin(s),was=lit(s)
  if(!was){q.kindled=s.elapsed;q.boil=s.elapsed+5.5;q.whistle=true}
  q.until=minutes(s)+240
  api.hold('reach',.72)
  api.fx('oven',.82)
  api.toast(was?'One more split of cedar.':'The kindling catches.',1850)
  api.save()
 }
 function tick(s,v,api){
  if(s.room!=='refuge')return
  const q=cabin(s)
  if(q.whistle&&hot(s)){
   q.whistle=false
   api.fx('kettle',.27)
  }
 }

 // The open register holds one page per visit day. The brass die inside
 // the cover leaves the same impression on a scrap tucked in the journal.
 function mark(g,x,y,k,ink,night){
  g.save();g.translate(x,y);g.scale(k,k)
  oval(g,0,0,35,35,ink,2)
  oval(g,0,0,31.5,31.5,ink,.9)
  path(g,'M-27 8L-13 -9L-8 -5L3 -21L11 -9L15 -12L27 8H20L15 -4L14 1L9 -1L3 -17L0 -4L3 -7L8 8H-3L-6 5L-2 1L-6 -2L-10 8H-17L-13 -5L-23 8Z',ink)
  path(g,'M-23 11H23M-15 23H15',ink,1)
  if(night)path(g,'M-14 -21Q-19 -13 -9 -14Q-14 -10 -18 -15Q-19 -19 -14 -21Z',ink)
  else oval(g,-13,-16,3.6,3.6,ink)
  path(g,'M17 -19L18 -16L21 -15L18 -14L17 -11L16 -14L13 -15L16 -16Z',ink)
  g.fillStyle=ink;g.font='bold 10px Cedar,monospace';g.textAlign='center';g.textBaseline='middle'
  PanelType.draw(g,'2846 M',0,17,10,38)
  g.restore()
 }
 function imprint(g,p){
  g.save();g.translate(56,44);g.rotate(-.09)
  const border='M-47 -36L-39 -35L-36 -37L0 -36L43 -38L48 -36L47 35L29 35L22 34L-20 36L-47 34Z'
  g.translate(1,2);path(g,border,'#48230f81');g.translate(-1,-2)
  path(g,border,grad(g,-46,47,'#dbbb84','#fff2cf','#f5daa6'))
  g.rotate(.18);mark(g,0,-1,.9,'#9a321f',p.night)
  for(let i=0;i<248;i++)box(g,floor(rand(i)*90)-45,floor(rand(i+91)*67)-34,1,1,'#f0d5a155')
  g.restore()
 }
 function keepsakes(s){
  const entries=cabin(s).pages
  if(!entries?.length)return []
  const p=entries[0]
  return [{id:'summitSeal',kind:'Summit stamp',title:'Bellweather Peak',room:'refuge',day:p.day,minute:p.minute,
   note:'2,846 m. I signed the register as “'+p.name+'” and stamped a scrap of paper for the trip home.'+
    (p.note?' “'+p.note+'”':''),
   fine:3,paint(g){imprint(g,p)}
  }]
 }
 function register(host,s,api){
  const q=cabin(s),pages=q.pages??=[]
  const wood=node(host,'div','bh-bench bh-desk')
  const book=node(wood,'section','bh-book')
  const left=node(book,'div','bh-left')
  const right=node(book,'div','bh-right')
  node(left,'span','bh-meta','Mountain refuge')
  node(left,'h2','','Bellweather Peak')
  const photo=node(left,'figure','bh-photo')
  const g=canvas(photo,464,213,'')
  const art=api.art('refuge')
  // Stop above the sill, or the tin standing on it shows along the edge.
  g.drawImage(art,604,172,546,251,0,0,464,213)
  node(photo,'figcaption','','2,846 metres')
  node(left,'p','bh-margin','Please leave dry wood by the stove for the next walker.')
  const fresh=pages.at(-1)?.day!==s.day
  const last=pages.length-1+Number(fresh)
  let index=last
  // An unstamped line is still on the page after a walk around the room.
  const draft=q.draft||{name:q.name||'',note:''}
  const jot=(key,text)=>{draft[key]=text;q.draft=draft}
  function turn(j){
   if(j<0||j>last)return
   index=j;api.fx('page',.64);draw()
  }
  function draw(newly=false){
   const p=pages[index]
   right.replaceChildren()
   node(right,'span','bh-meta','Bellweather   /   2,846 m')
   const top=node(right,'div','bh-title')
   node(top,'h2','','Summit register')
   const date=node(right,'div','bh-date')
   node(date,'b','','Day '+(p?.day??s.day)+'  ·  '+(p?UI.clock(p.minute):clock(s)))
   node(date,'span','',p?.weather||weather(s))
   const form=node(right,'form','bh-form')
   const name=node(form,'input','bh-name')
   name.required=true;name.placeholder='Your name';name.maxLength=28
   name.setAttribute('aria-label','Sign your name')
   name.autocomplete='off';name.value=p?p.name:draft.name
   const note=node(form,'textarea','bh-note')
   note.maxLength=124;note.rows=3;note.placeholder='A line from the summit…'
   note.setAttribute('aria-label','Leave a note in the register')
   note.value=p?p.note:draft.note
   note.oninput=()=>jot('note',note.value)
   UI.grow(note,right.closest('.bh-bench'))
   const foot=node(form,'div','bh-foot')
   const nav=node(foot,'div','bh-nav')
   const prev=button(nav,'','‹',()=>turn(index-1))
   prev.disabled=index===0;prev.setAttribute('aria-label','Previous page')
   node(nav,'span','',''+(index+1)+' / '+(last+1))
   const next=button(nav,'','›',()=>turn(index+1))
   next.disabled=index===last;next.setAttribute('aria-label','Next page')
   if(p){
    name.readOnly=note.readOnly=true;note.placeholder=''
    const stamp=canvas(foot,150,150,'bh-seal'+(newly?' bh-press':''))
    mark(stamp,75,75,2,'#9e311c',p.night)
    stamp.canvas.setAttribute('aria-label','Stamped in red ink, 2,846 metres')
    if(newly)stamp.canvas.setAttribute('role','status')
   }else{
    const press=button(foot,'bh-impress','Stamp page')
    press.type='submit';press.disabled=!name.value.trim()
    name.oninput=()=>{jot('name',name.value);press.disabled=!draft.name.trim()}
    form.onsubmit=e=>{
     e.preventDefault()
     if(!name.value.trim()||pages[index])return
     q.name=name.value.trim()
     const row={name:q.name,note:note.value.trim(),day:s.day,minute:floor(s.minute),night:sky(s)==='Night',weather:weather(s)}
     pages.push(row);delete q.draft
     if(pages.length===1)Journal.remember(s,'summitSeal','I pressed the summit stamp into my journal.')
     api.save();api.fx('peg',.89);draw(true)
    }
   }
  }
  draw()
  return {key(e){
   if(e.target.tagName==='TEXTAREA'||e.target.tagName==='INPUT'){
    if(e.key==='Escape'){e.target.blur();return true}
    return false
   }
   if(['ArrowLeft','ArrowRight'].includes(e.key)){turn(index+(e.key==='ArrowRight'?1:-1));return true}
   return false
  }}
 }
 function vista(host,s,api,rest){
  const root=node(host,'div','bh-vista'+(rest?' bh-rest':''))
  const g=canvas(root,828,426,'bh-scenery'),c=g.canvas
  c.tabIndex=0;c.setAttribute('aria-label','The view from the shelter. Drag or use the arrow keys to look along the ridge.')
  let x=551,drag,raf,last=0,t=0,asleep=0
  // The close view has its own painting. Two of its pixels cover one of
  // the room's, over exactly the same ridge, so stepping up to the glass
  // brings the peak nearer without enlarging the picture on the wall.
  const near=s.refugeArt==='original'?null:api.art('refugeview')
  const pic=near||api.art('refuge')
  const unit=960/1672/2
  const pane=near?{x:451*2*unit,y:173*2*unit,w:near.width*unit,h:near.height*unit}:{x:260,y:98,w:467,h:148}
  function wait(target){
   if(asleep)return
   if(target>=1440){ValleyDay.nextDay(s);target-=1440}
   s.minute=target;s.rain=ValleyDay.at(s).rain
   if(!lit(s))cabin(s).whistle=false
   api.fx('cloth',.66);api.save()
   asleep=performance.now()
   node(root,'div','bh-shut')
  }
  if(rest){
   const nav=node(root,'div','bh-rests')
   node(nav,'span','','Day '+s.day+'  ·  '+clock(s))
   button(nav,'','Rest an hour',()=>wait(s.minute+60))
   const dawn=369,dusk=s.minute>=dawn&&s.minute<1095
   button(nav,'',dusk?'Stay until dusk':'Sleep until dawn',()=>wait(dusk?1118:s.minute<dawn?dawn:1440+dawn))
  }
  function resize(){
   const r=c.getBoundingClientRect(),a=r.width/max(1,r.height)
   if(near){
    // One canvas pixel for each painted one, except on a very wide window.
    c.height=min(near.height,round(near.width/a));c.width=round(c.height*a)
   }else{c.width=round(clamp(a*272,384,845));c.height=round(c.width/a)}
   PanelType.fit(c,r.width)
  }
  function frame(now){
   if(asleep&&now-asleep>(s.calm?0:1100)){api.close();return}
   raf=requestAnimationFrame(frame)
   if(now-last<34||document.hidden)return
   t+=min(.09,(now-last)/1000);last=now
   const scale=near?1/unit:max(c.width/466,c.height/148)
   const w=c.width/scale
   x=clamp(x,pane.x+w/2,pane.x+pane.w-w/2)
   const y=pane.y+(pane.h-c.height/scale)/2
   g.setTransform(scale,0,0,scale,round((w/2-x)*scale),round(-y*scale))
   if(near)g.drawImage(near,pane.x,pane.y,pane.w,pane.h)
   else g.drawImage(pic,0,0,960,540)
   air(g,s,s.calm?0:t,near?unit:1)
  }
  c.onpointerdown=e=>{if(!asleep&&e.button===0){drag={x,start:e.clientX};c.setPointerCapture(e.pointerId)}}
  c.onpointermove=e=>{if(drag)x=drag.x+(drag.start-e.clientX)*148/c.clientHeight}
  c.onpointerup=c.onpointercancel=()=>{drag=null}
  const observer=new ResizeObserver(resize)
  observer.observe(c);resize()
  raf=requestAnimationFrame(frame)
  return {key(e){
   if(e.key==='ArrowRight'||e.key==='ArrowLeft'){x+=e.key==='ArrowRight'?30:-30;return true}
   return false
  },destroy(){observer.disconnect();cancelAnimationFrame(raf)}}
 }

 // The kitchen has its own cup. The blue enamel one is kept here.
 // Bake the etched metal, spatter and wood shadows once per close-up.
 const brass=['#351e23','#a64e1e','#ffc36b','#fff7d0','#ed812f','#80351c','#df792f','#ffe09b','#682c1e']
 const silver=['#342536','#a58368','#f7ce95','#f9e8ca','#9e7660','#674542','#403241','#d29662','#463239']
 function flecks(g,x,y,rx,ry,n,colors,scale=1){
  for(let i=1;i<=n;i++){
   const r=Math.sqrt(rand(i*8)),a=rand(i*11)*T
   box(g,round(x+cos(a)*rx*r),round(y+sin(a)*ry*r),scale*(1+floor(rand(i)*1.7)),scale,colors[i%colors.length])
  }
 }
 function tin(g){
  g.save();g.translate(105,126)
  const plate=grad(g,-65,66,...silver)
  for(let i=0;i<13;i++)oval(g,20+i,127,80-i,48-i,'#220f1e18')
  oval(g,0,119,69,34,'#281320')
  const tube='M-66 0V116C-66 161 66 161 66 116V0Z'
  path(g,tube,plate);path(g,tube,'#251522',2)
  for(let i=0;i<125;i++){
   const x=round(rand(i*7)*130)-65
   const y=30*Math.sqrt(1-x*x/4356)
   box(g,x,y,1,118,i%2?'#fff4b215':'#42162019')
  }
  for(const y of [4,12,109,115]){
   const ring='M-66 '+y+'c0 43 132 43 132 0'
   path(g,ring,'#311925ba',4);path(g,ring,'#ffe992b0',1.2)
  }
  oval(g,0,0,68,33,'#23101a')
  oval(g,0,-1,67,31,plate)
  oval(g,0,-1,63,28,down(g,-29,26,'#26151b','#75432d','#b88650'))
  oval(g,0,4,60,22,'#572316')
  flecks(g,0,4,59,21,1100,['#a14c28','#bc6434','#6e2818','#350f0e','#5e2416','#34171b'])
  oval(g,-15,-3,33,12,'#ffd67a26')
  oval(g,0,-1,65,30,'#ffeab4',1.2)
  g.save();g.translate(2,85)
  const tag='M-46 -28Q-8 -21 45 -28V23Q0 32 -46 23Z'
  path(g,tag,'#59211f');path(g,tag,'#311416',2)
  path(g,'M-42 -24Q-8 -17 41 -24V20Q0 27 -42 20Z','#eaac63',1.3)
  path(g,'M-21 -4L-11 -13L-7 -9L-1 -15L6 -7L11 -12L20 -4Z','#ffc664')
  g.fillStyle='#ffdfa0';g.textAlign='center';g.textBaseline='middle'
  PanelType.draw(g,'COCOA',0,9,16,67)
  g.restore()
  g.restore()
  // Cinnamon quills and a curl of candied peel on the worktop.
  for(let j=0;j<2;j++){
   g.save();g.translate(113+j*13,308+j*13);g.rotate(.24-j*.49)
   oval(g,6,4,50,8,'#290e19ac')
   box(g,-41,-6,83,12,down(g,-7,6,'#622213','#f1a756','#b24f1c','#421815'))
   for(let k=0;k<16;k++)box(g,-40+rand(k)*24,round(rand(k+63)*10-6),rand(k+15)*56,1,k%2?'#ffba6255':'#55111866')
   oval(g,-41,0,3,6,'#421513');oval(g,-41,0,3,6,'#fba456',1.2)
   oval(g,-41,0,1,3,'#aa441a',1.4)
   g.restore()
  }
  g.save();g.translate(206,292);g.rotate(-.36)
  const rind='M-13 14C-38 13 -24 -13 -6 -13C17 -13 27 13 9 15C-7 17 -9 3 0 1'
  path(g,rind,'#39161590',14)
  g.translate(-1,-4);path(g,rind,'#b4480a',11)
  g.translate(-1,-3);path(g,rind,'#ff9312',9)
  g.translate(0,-3);path(g,rind,'#ffda70',2.4);g.restore()
 }
 function enamel(g){
  g.save();g.translate(333,167)
  const blue=grad(g,-103,107,'#131934','#184276','#2c65a4','#2a5795','#1a4373','#132842','#19253f','#2e4e73','#11172f')
  const handle='M98 31C171 -7 176 109 98 103'
  path(g,handle,'#1a1324',24)
  path(g,handle,'#17346a',19)
  g.translate(-2,-3);path(g,handle,'#2a5595',10)
  g.translate(-1,-3);path(g,handle,'#adc8eb',2.2)
  g.translate(3,6)
  for(let i=0;i<39;i++){
   const a=(i/39-.5)*PI
   box(g,100+50*cos(a)+rand(i)*8,64+sin(a)*39,1+rand(i+4),1,'#eaf5ee')
  }
  const hull='M-104 0L-100 119C-99 186 98 186 100 119L104 0Z'
  path(g,hull,blue);path(g,hull,'#171126',2.5)
  g.save();g.clip(new Path2D(hull))
  for(let i=0;i<1000;i++){
   const x=round(103*sin(i*56.77)),y=round(rand(i+44)*135)+30
   const z=1+floor(rand(i*15)*1.27)
   box(g,x,y,z,z,x>12?'#b6d2dba1':'#f6f5debd')
   if(i%13===0)box(g,x-1,y+1,z+1,1,'#ecfaffd9')
  }
  box(g,-110,82,220,97,down(g,87,179,'#0b103200','#161223c9'))
  path(g,'M-101 113C-99 180 97 180 101 113','#699bc34d',2)
  path(g,'M-95 9L-92 113Q-91 124 -86 128','#ffe399a3',2)
  path(g,'M-60 54L-59 142','#faf1cd3a',4)
  g.restore()
  oval(g,0,0,107,60,'#150d1b')
  oval(g,0,-1,105.4,58.5,grad(g,-102,102,'#c1dfec','#3e658d','#11223c','#4f7b9b','#142131'))
  oval(g,0,-2,101,54,'#fce4af')
  oval(g,0,-1,98,52,down(g,-52,54,'#542c2c','#a66845','#e8b880','#ffdfa9'))
  g.save()
  g.beginPath();g.ellipse(0,-1,98,52,0,0,T);g.clip()
  oval(g,0,39,76,35,'#8f572f35')
  oval(g,0,41,75,34,'#ffdfa75c',2)
  path(g,'M-81 -17 Q-72 -26 -57 -30','#ffdc918c',2)
  path(g,'M78 -36 Q93 -15 88 9','#ffe79975',5)
  flecks(g,0,0,99,54,1150,['#fff9c516','#4710140d','#efaf7c16','#a64e1a1d'])
  g.restore()
  oval(g,0,-3,103,58,'#ffefad',1.4)
  g.restore()
 }
 function spoon(g,x,y,a,dry){
  g.save();g.translate(x,y);g.rotate(a)
  const d='M-4 6L-6 -105Q-6 -124 1 -124Q9 -124 7 -105L4 6Z'
  path(g,d,grad(g,-6,7,...silver));path(g,d,'#371c20',1)
  path(g,'M-2 -105V-8','#fff7c1df',1)
  if(dry){
   oval(g,0,1,24,14,'#3f2022');oval(g,0,-1,24,14,grad(g,-23,23,...silver))
   oval(g,0,-4,21,11,'#582316')
   flecks(g,0,-4,20,10,140,['#c36429','#9a3517','#7c2c18','#30101a'])
  }
  g.restore()
 }
 function spout(g,amount){
  g.save()
  const off=18*(1-amount)
  g.translate(382+off,69-off*.57)
  const neck='M0 0C64 -3 45 65 148 58'
  path(g,neck,'#2c111b',25)
  path(g,neck,'#8b380f',21)
  g.translate(0,-3);path(g,neck,'#e77921',13)
  g.translate(0,-3);path(g,neck,'#ffd672',4.8)
  g.translate(0,-1);path(g,neck,'#fff5bb',1.8)
  g.translate(0,7)
  g.save();g.rotate(-amount*.26)
  const bail='M110 -8C79 -163 259 -159 230 -16'
  path(g,bail,'#29141a',14);path(g,bail,'#a75720',10);path(g,bail,'#ffbc5a',5);path(g,bail,'#fffed0',1)
  const grip='M132 -98Q168 -120 207 -98'
  path(g,grip,'#281521',19);path(g,grip,'#69341b',16);path(g,grip,'#964824',9)
  path(g,'M127 -102Q166 -124 203 -105','#f2ae59',2)
  const pot='M120 -38C117 -16 80 -11 85 49Q88 94 106 101C134 119 228 116 246 95C261 78 263 46 258 21C252 -10 229 -16 225 -38Z'
  path(g,pot,grad(g,82,259,...brass));path(g,pot,'#411821',2.5)
  g.save();g.clip(new Path2D(pot))
  box(g,80,-39,192,159,down(g,-39,114,'#42122096','#ff930e44','#ffe58b0c','#4b132048','#22111dbc'))
  flecks(g,176,31,117,116,2300,['#46162519','#ffd17e3d','#7d251321','#ffdfa526'])
  path(g,'M86 62 Q163 80 259 61','#fdbc7052',2)
  path(g,'M89 1Q96 16 168 14T262 -4','#7c32137f',3)
  path(g,'M110 11Q91 33 104 67','#fffdb8ab',4.5)
  path(g,'M119 19Q109 34 113 48','#ffefa4dc',9)
  path(g,'M89 75 Q177 109 256 73','#461619',4)
  path(g,'M89 73 Q177 107 256 71','#ffb443',2.6)
  g.restore()
  for(const [y,w] of [[-32,57],[-37,54],[-42,49]]){
   oval(g,172,y,w,14,'#542116');oval(g,172,y-2,w,14,grad(g,172-w,172+w,...brass))
  }
  oval(g,172,-47,42,10,'#d97522');oval(g,172,-49,38,7,'#ffbe5f')
  oval(g,172,-52,14,8,'#3a1515')
  oval(g,172,-58,15,8,grad(g,157,187,...brass))
  oval(g,172,-61,12,5,'#fff6bb')
  g.restore()
  oval(g,0,0,9,12,'#42171b',0,.26);oval(g,0,0,9,12,'#ffcb62',2.1,.26)
  oval(g,2,0,5,8,'#1a1119',0,.24)
  g.restore()
 }
 function contents(g,q,t,stir,flow,dose){
  g.save();g.translate(333,167)
  g.beginPath();g.ellipse(0,-1,98,52,0,0,T);g.clip()
  const u=q.fill,v=clamp(q.spin/(T*3.5)),w=q.step==='sip'?q.sips/3:0
  const y=32-27*u+91*w
  if(q.sips===3){
   oval(g,0,45,69,34,'#a451246b',4)
   flecks(g,2,43,72,35,60,['#873c2295','#744332bf','#7e31228f'])
   g.restore();return
  }
  if(dose>0&&u<.55){
   oval(g,0,40,60*dose,33*dose,'#692213')
   flecks(g,0,37,57*dose,27*dose,760,['#381218','#6b230f','#88321c','#a1481c'])
   if(q.flavor>0)flecks(g,-6,31,47*dose,21*dose,91,q.flavor===1?['#ef9654','#c56939']:['#ffe48d','#ee7113'],1.6)
  }
  if(u>0){
   const r=44+56*clamp(u*2.6)
   const m=sin(t*3)*flow*2
   const top=y+m
   oval(g,0,top,r,52,'#351718')
   oval(g,0,top+1,r-1,50,down(g,y-52,y+46,'#512116','#713723','#864528','#341513'))
   const spin=q.step==='stir'?stir*.4:0
   for(let j=0;j<16;j++){
    const a=j*2.33+spin,deep=20+j*4.4
    g.beginPath();g.ellipse(0,top,deep,deep*.48,0,a,a+.3+rand(j)*1.55)
    paint(g,j%3?'#fbb2674f':'#33141953',.8+(1.5+2*flow)*rand(j))
   }
   if(v<1){
    for(let i=0;i<280*(1-v);i++){
     const a=spin+rand(i*5.26)*T,R=rand(i+402)*82
     oval(g,cos(a)*R,y+sin(a)*R*.45,1+rand(i+6)*4,1.6,i%2?'#3f170ffa':'#9d4624')
    }
   }
   // Foam accumulates against the lip as the lumps break up.
   for(let i=0;i<192;i++){
    const a=rand(i+83)*T+spin*.31,R=(i%5?.92:.6)+rand(i+21)*.074
    const z=.5+rand(i+55)**3*2.3+v
    const x=cos(a)*R*r,b=y+sin(a)*R*50
    oval(g,x,b,z,z*.65,'#e4aa71')
    if(z>1.2){oval(g,x,b,z*.69,z*.43,'#833b1f');box(g,x-1,b-1,1,1,'#ffedbd')}
   }
   if(flow){
    for(let i=0;i<19;i++)oval(g,2+sin(t*14+i)*21,y+cos(t*15-i)*9,1+rand(i)*4,1.6,'#ffce8b87')
   }
   if(q.flavor===2)path(g,'M-63 10Q-55 17 -44 14Q-44 10 -48 10','#ed912b',2)
   if(q.flavor===1)flecks(g,-44,10,18,8,46,['#c47737','#421617'])
  }
  g.restore()
 }

 function cocoa(host,s,api){
  const r=cabin(s)
  if(r.cup?.sips===3)delete r.cup
  const q=r.cup??={step:'choose',flavor:0,fill:0,spin:0,sips:0}
  const bench=node(host,'div','bh-bench bh-mixer')
  const wrap=node(bench,'div','bh-setup')
  // Keep the source frame large enough for the raised kettle and spoon.
  // Hit positions stay registered to the mug on the 540 × 368 table.
  const c=node(wrap,'div','bh-cocoa'),g=canvas(c,755,500,'bh-overhang')
  g.translate(0,132)
  c.tabIndex=0;c.setAttribute('role','application')
  const note=node(wrap,'p','bh-aroma')
  note.setAttribute('role','status')
  const deck=node(wrap,'div','bh-actions')
  const can=canvas(null,540,368),cup=canvas(null,540,368)
  tin(can);enamel(cup)
  const unwatch=PanelType.watch(g.canvas)
  let raf,last=0,t=0,pointer,flow=0,hold='',spin=-.6,tip='',scoop=1,raised=0,clang=0
  const target=T*3.5
  const stage=()=>q.step==='sip'||q.step==='stir'?q.step:
     !lit(s)?'cold':!hot(s)?'warming':q.step
  const release=()=>{pointer=null;hold=''}
  function panel(){
   release()
   tip=stage()
   deck.replaceChildren()
   const desc={
    cold:'The copper kettle is cold.',warming:'The kettle is warming on the stove.',
    choose:'Mountain cocoa',pour:flavors[q.flavor],stir:flavors[q.flavor],
    sip:q.sips?notes[q.flavor]:flavors[q.flavor]
   }
   note.textContent=desc[tip]
   if(!wrap.contains(document.activeElement))c.focus({preventScroll:true})
   const labels={
    choose:'Choose dark, cinnamon or orange with 1, 2 or 3. Or drag the spoon from the tin into the mug.',
    cold:'Light the stove at the left of the room.',warming:'Waiting for hot water.',
    pour:'Hold Space or press the mug to pour.',stir:'Circle the spoon in the mug. Hold Space to stir.',
    sip:handWords('Tap the mug or press Enter for a sip.')
   }
   c.setAttribute('aria-label',labels[tip])
   if(tip==='choose')flavors.forEach((text,i)=>button(deck,'',text,()=>blend(i)))
   if(tip==='cold')button(deck,'','Light the stove',()=>{api.close();api.act('refugeStove')})
   if(tip==='pour'||tip==='stir'){
    const b=button(deck,'',tip==='pour'?'Hold to pour':'Hold to stir')
    let pressed=0
    b.onpointerdown=e=>{
     if(e.button!==0||hold||pointer)return
     e.preventDefault()
     pressed=t;b.setPointerCapture(e.pointerId);start('button')
    }
    b.onpointerup=()=>{
     if(hold==='button'&&t-pressed<.12)assist()
     release()
    }
    b.onpointercancel=b.onlostpointercapture=release
    b.onclick=e=>{if(!e.detail)assist()}
   }
   if(tip==='sip'&&q.sips<3)button(deck,'','Sip',drink)
   if(tip==='sip'&&q.sips===3)button(deck,'','Set down',finish)
   api.save()
  }
  function blend(i){
   if(stage()!=='choose')return
   q.flavor=i;q.step='pour';scoop=pointer?.type==='spoon'?.66:0
   api.fx('sprinkle',.6)
   panel()
  }
  function start(id){
   if(hold)return
   hold=id
   if(q.step==='pour')api.fx('water',.42)
  }
  function assist(){
   // A single switch can also operate the kettle and turn the spoon.
   if(q.step==='pour'&&scoop===1)pour(.31)
   else if(q.step==='stir')rotate(1.1)
  }
  function pour(dt){
   q.fill=min(1,q.fill+dt/2.6)
   if(q.fill===1){
    q.step='stir';api.fx('mug',.4);panel()
   }
  }
  function rotate(step){
   spin+=step;q.spin+=abs(step)
   if(q.spin>=target){
    q.step='sip';q.made=minutes(s)
    api.fx('mug',.72)
    panel()
   }else if(abs(q.spin%T)<.92&&t-clang>.38){api.fx('mug',.25);clang=t}
  }
  function drink(){
   if(raised||q.step!=='sip'||q.sips===3)return
   raised=.001;api.fx('sip',.77)
  }
  function finish(){
   if(raised)return
   delete r.cup;api.fx('mug',.8);api.close();api.save()
  }
  function sip(){
   q.sips++;raised=0;panel()
   if(q.sips===3){
    r.lastFlavor=q.flavor;r.cocoaDay=s.day
    Journal.remember(s,'bell-cocoa-'+q.flavor,'I had '+flavors[q.flavor].toLowerCase()+' cocoa at the mountain refuge. '+notes[q.flavor])
    api.save()
   }
  }
  function point(e){
   const r=c.getBoundingClientRect()
   const x=(e.clientX-r.x)*540/r.width,y=(e.clientY-r.y)*368/r.height
   const dx=x-333,dy=(y-167)*1.65
   return {x,y,a:atan2(dy,dx),rad:hypot(dx,dy)}
  }
  c.onpointerdown=e=>{
   if(e.button!==0||hold||pointer)return
   const p=point(e)
   c.focus({preventScroll:true})
   if(tip==='sip'){
    if(p.x>214&&p.y>102&&p.y<342){if(q.sips===3)finish();else drink()}
    return
   }
   if(tip==='choose'){
    if(p.y>275&&p.x<245){blend(p.x<174?1:2);return}
    if(p.x>198||p.y>275)return
    pointer={...p,type:'spoon',id:e.pointerId}
   }else if(tip==='stir'){
    spin=p.a;pointer={...p,type:'stir',id:e.pointerId}
   }else if(tip==='pour'){
    pointer={...p,type:'stream',id:e.pointerId};start('cup')
   }
   if(pointer)c.setPointerCapture(e.pointerId)
  }
  c.onpointermove=e=>{
   if(pointer?.id!==e.pointerId)return
   const p=point(e)
   if(pointer.type==='stir'&&p.rad>13){
    const angle=p.a-pointer.a
    const delta=atan2(sin(angle),cos(angle))
    if(abs(delta)<1.9)rotate(delta)
   }
   if(pointer)Object.assign(pointer,p)
  }
  c.onpointerup=e=>{
   if(pointer?.id!==e.pointerId)return
   if(pointer.type==='spoon'){
    const p=point(e)
    if(p.x>214&&p.x<451&&p.y<268)blend(0)
    else if(p.x<198)blend(0)
   }
   release()
  }
  c.onpointercancel=c.onlostpointercapture=release
  function key(e){
   if(e.key==='Tab'||e.key==='Escape')return false
   if(tip==='choose'&&/^[123]$/.test(e.key)){if(!e.repeat)blend(+e.key-1);return true}
   if(e.key!=='Enter'&&e.key!==' ')return false
   if(e.target instanceof HTMLButtonElement&&e.target.matches(':focus-visible')&&tip!=='pour'&&tip!=='stir')return false
   if(!e.repeat){
    if(tip==='cold'){api.close();api.act('refugeStove')}
    else if(tip==='choose')blend(0)
    else if(tip==='sip'){if(q.sips===3)finish();else drink()}
    else if(tip==='pour'||tip==='stir')start('key')
   }
   return true
  }
  function keyup(e){if(hold==='key'&&(e.key===' '||e.key==='Enter'))release()}
  function frame(now){
   raf=requestAnimationFrame(frame)
   if(document.hidden){last=0;return}
   if(now-last<26)return
   const dt=last?min((now-last)/1000,.22):0
   last=now;t+=dt
   if(tip!==stage())panel()
   scoop=min(1,scoop+dt*1.35)
   if(tip==='pour'&&hold&&scoop===1)pour(dt)
   if(tip==='stir'&&hold)rotate(dt*6.2)
   if(raised){
    raised+=dt*1.38
    if(raised>=1)sip()
   }
   const move=raised?sin(PI*raised):0
   flow+=((tip==='pour'&&hold&&scoop===1?1:0)-flow)*min(1,dt*10)
   g.clearRect(0,-132,755,500)
   for(let i=0;i<12;i++)oval(g,352+i*2,280,131-2*i,64-i,'#22101b16')
   g.drawImage(can.canvas,0,0)
   g.save()
   if(move&&!s.calm){g.translate(333,169-36*move);g.rotate(-.09*move);g.scale(1+move*.11,1+move*.11);g.translate(-333,-169)}
   g.drawImage(cup.canvas,0,0)
   if(tip==='pour'||tip==='stir'||tip==='sip')contents(g,q,t,spin,flow,clamp((scoop-.62)*3))
   if(q.fill>0&&q.sips<3&&(!q.made||minutes(s)-q.made<34))SceneRaster.vapor(g,331,157,s.calm?1:t,1.6,1.35,{foot:32,color:'#fff8e4'})
   if(tip==='stir'){
    const x=333+cos(spin)*61,y=162+sin(spin)*30
    spoon(g,x,y,.42+.22*cos(spin),false)
    oval(g,x,y,7,2,'#411914')
   }
   g.restore()
   if(pointer?.type==='spoon')spoon(g,pointer.x,pointer.y,.35,true)
   else if(tip==='pour'&&scoop<1){
    const a=clamp(scoop/.67)
    spoon(g,103+228*a,131-38*a-43*sin(PI*a),.18+.71*a,a<.98)
    if(a>.85){
     for(let i=0;i<70;i++){
      const y=(scoop*4+rand(i))%1
      box(g,round(306+rand(i*3)*41),round(109+y*79),2,2,i%2?'#43191b':'#7e391f')
     }
    }
   }else if(tip!=='stir')spoon(g,105,128,.23,true)
   if(tip==='pour'&&scoop>.72||flow>.01){
    const k=tip==='pour'?clamp((scoop-.72)/.28):flow
    g.save();g.globalAlpha=k;g.translate(15*(1-k),-18*(1-k))
    spout(g,flow);g.restore()
    if(flow>.02){
     const x=382+18*(1-flow)
     const y=199-27*q.fill
     const stream='M'+x+' 69Q332 66 333 '+y
     path(g,stream,'#38141876',11*flow)
     path(g,stream,'#ffc36cbd',8*flow)
     path(g,stream,'#fffce5e3',3*flow)
    }
   }
  }
  window.addEventListener('blur',release)
  document.addEventListener('keyup',keyup)
  panel();raf=requestAnimationFrame(frame)
  return {key,destroy(){
   window.removeEventListener('blur',release);document.removeEventListener('keyup',keyup)
   unwatch();cancelAnimationFrame(raf);api.save()
  }}
 }
 // Lower the bottom mattress to a sitting height, keeping the uprights,
 // ladder and floor fixed. Done once, in source pixels, before scene lighting.
 function lowerBunk(img){
  const g=canvas(null,img.width,img.height)
  g.drawImage(img,0,0)
  g.imageSmoothingEnabled=true
  g.imageSmoothingQuality='high'
  const band=(x,w,start,h,y,height=h,source=x)=>g.drawImage(img,source,start,w,h,x,y,w,height)
  // Fill the extra wall boards, tuck the blanket over a shallower mattress
  // and move the rail. Behind the ladder, sample an unstriped fold of wool.
  for(const [x,w,wall,cloth] of [[1449,195,1449,1449],[1387,49,1456,1514],[1367,7,1450,1512]]){
   band(x,w,366,59,366,92,wall)
   band(x,w,396,29,458,34,wall)
   band(x,w,425,31,492,31,wall)
   band(x,w,456,24,523,24,cloth)
   band(x,w,480,37,547,18,cloth)
   band(x,w,517,27,565,17,wall)
  }
  // The ladder throws a narrow shadow over the foot of the bed.
  box(g,1387,366,49,216,'#230c1138')
  for(const y of [389,431,474,517,559])band(1386,52,y,11,y)
  // End boards in perspective and the matching lower post bolts.
  band(1310,33,374,75,374,141)
  band(1310,33,449,95,515,64)
  band(1298,11,493,15,507)
  band(1298,11,507,15,553)
  band(1343,7,443,15,458)
  band(1343,7,458,15,518)
  for(const x of [1350,1653]){
   band(x,13,506,18,520)
   band(x,13,520,18,564)
  }
  return g.canvas
 }
 function items(s,A){
  if(s.room!=='refuge')return
  A('refugeDoor','Back to the ridge',26,100,117,238,85,354,'up')
  A('refugeStove',lit(s)?'Add a log':'Light the stove',149,156,102,181,254,357,'left')
  A('refugeView','Look out over the peaks',255,95,478,147,339,348,'up')
  A('refugeCocoa','Mountain cocoa',339,242,135,48,435,358,'up')
  A('refugeRegister','Summit register',475,246,98,44,541,358,'up')
  A('refugeBunk','Rest on the bunk',743,140,216,201,890,359,'up')
 }
 function use(id,s,api){
  if(s.room!=='refuge')return false
  switch(id){
   case 'refugeDoor':window.Alpine.leaveHut(api);break
   case 'refugeStove':stoke(s,api);break
   case 'refugeRegister':
    api.hold();api.fx('page')
    api.show('Summit register',host=>register(host,s,api))
    break
   case 'refugeCocoa':
    api.hold();api.fx('mug',.45)
    api.show('Mountain cocoa',host=>cocoa(host,s,api))
    break
   case 'refugeView':
   case 'refugeBunk':{
    const rest=id==='refugeBunk'
    if(rest)window.AlpineSeat.rest(s,api)
    else {api.dog(292,357);api.hold('stand',1)}
    api.show('Bellweather Peak',host=>vista(host,s,api,rest))
    break
   }
   default:return false
  }
  return true
 }
 window.Refuge={lit}
 Discover.add({rooms:{refuge:{title:'Mountain refuge',art:'refuge',needs:['refugeview','refuge-shade.webp'],furnish:lowerBunk,bounds:[37,338,930,510,[145,305,261,344],[742,301,961,349]],arrival:[86,368,'right']}},
  items,use,under,tick,keepsakes,
  edge(s,api,dx,dy){
   if(s.room==='refuge'&&dy<-.65&&s.p.y<344&&s.p.x>36&&s.p.x<137){api.act('refugeDoor');return true}
  }
 })
})()
