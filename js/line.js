/* Night Line, No. 8. Two old pieces of paper, and the last passenger car.
   Re-reading either document works even after the line is running. */
(()=>{
'use strict'
const TAU=Math.PI*2,{sin,cos,floor,round,min,max}=Math
const noise=n=>(sin(n*737.18+38)*8493.57%1+1)%1
const rect=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
function stroke(g,x,y,a,b,col,w=1){
 g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke()
}
function print(g,label,x,y,col='#ffe5a1',size=10){
 g.fillStyle=col;g.font='700 '+size+'px Cedar, monospace';g.textAlign='center';PanelType.draw(g,label,x,y,size)
}
function lamp(g,x,y,r,col){
 const q=g.createRadialGradient(x,y,1,x,y,r)
 q.addColorStop(0,col);q.addColorStop(1,col.slice(0,7)+'00')
 rect(g,x-r,y-r,r*2,r*2,q)
}
function items(s,A){
 if(s.room==='lodge')A('photoPile',s.discover.railTimetable?'Read the timetable':'Mend the camp photo',756,117,81,62,791,385,'up')
 if(s.room==='summit')A('survey','Open the survey folio',892,181,56,86,916,333,'up')
 if(s.room!=='carriage')return
 A('coachBack','Hollow Halt',2,119,93,210,60,338,'up')
 A('coffeePot','Pour a cup',183,223,129,58,230,351,'up')
 A('trainRadio',s.discover.nightRadio==='fm'?'Tune the carriage waltz':s.discover.nightRadio?'Turn off the radio':'Tune the radio',246,233,44,49,270,350,'up')
 A('coachSeat','Sit together',351,230,246,91,436,347,'up')
 A('gazette','Read the newspaper',501,259,49,38,529,349,'up')
 A('coachWindow','Watch the valley',632,148,190,175,727,349,'up')
 A('coachNext','Glasshouse',864,119,96,210,905,338,'up')
}
function setDesk(host,kind){
 const root=document.createElement('div');root.className='night-paper '+kind
 root.style.setProperty('--timber','url("'+asset('worktop.png')+'")')
 host.append(root);return root
}
function ticket(root,d){
 root.innerHTML='<article class="nl-ticket"><div>CEDAR VALLEY RAILWAY</div><h2>NIGHT LINE <b>No. 8</b></h2><strong><span>20:10</span><span>20:18</span><span>20:25</span><span>20:32</span></strong><p>Call at Camp, Lake and Cedar once each. Leave eight minutes between Cedar and Camp, in that order. Save the last call for the mountain.</p><footer>Clip this timetable to the little railway at home, behind the hi-fi.</footer></article>'
 if(d.railFitted&8||d.nightLine)root.querySelector('footer').textContent='A copy hangs by the model railway at home.'
}
function photograph(s,api){
 api.show(s.discover.railTimetable?'No. 8 timetable':'A photograph in six pieces',host=>{
  const root=setDesk(host,'nl-album'),d=s.discover
  if(d.railTimetable){ticket(root,d);return}
  const order=d.campStrips??=[3,0,5,1,4,2]
  root.innerHTML='<section><div class="nl-picture" role="group" aria-label="Swap two pieces of the photograph"></div><p>Camp Sundown &nbsp; / &nbsp; last crossing<br><small>Pick two strips to trade places.</small></p></section>'
  const frame=root.querySelector('.nl-picture')
  const strips=order.map((n,i)=>{
   const b=document.createElement('button')
   b.style.backgroundImage='url("'+asset('fernbridge.png')+'")'
   b.onfocus=()=>{cursor=i};b.onclick=()=>pick(i);frame.append(b);return b
  })
  let held=-1,cursor=0,timer
  function paint(){
   strips.forEach((b,i)=>{
    b.style.backgroundPosition=order[i]*20+'% center'
    b.setAttribute('aria-pressed',String(i===held))
    b.setAttribute('aria-label','Strip '+(i+1)+' · '+['Tree trunk','Left pier','Last carriage','Engine','Right pier','Pines'][order[i]])
   })
  }
  function pick(i){
   if(d.railTimetable)return
   cursor=i;api.fx('page',.52)
   if(held<0){held=i;paint();return}
   ;[order[i],order[held]]=[order[held],order[i]]
   held=-1;paint()
   if(!order.every((n,k)=>n===k)){api.save();return}
   d.railTimetable=true;delete d.campStrips;api.save()
   frame.classList.add('whole')
   root.querySelector('p').textContent='There’s a timetable on the back.'
   api.fx('train',.93)
   timer=setTimeout(()=>{ticket(root,d);api.fx('page')},api.reduced?250:1750)
  }
  paint()
  return {key(e){
   if(d.railTimetable)return false
   if(['ArrowLeft','ArrowRight'].includes(e.key)){
    cursor=(cursor+(e.key==='ArrowRight'?1:5))%6;strips[cursor].focus()
   }else if(/^[1-6]$/.test(e.key))pick(+e.key-1)
   else if(['Enter',' ','e'].includes(e.key))pick(cursor)
   else return false
   return true
  },destroy(){clearTimeout(timer)}}
 })
}
// Bearings are true bearings, measured clockwise from the top of the sheet.
// Three independent rays must actually pass through the same survey point.
function survey(s,api){
 api.show('Station 04 · Survey table',host=>{
  const root=setDesk(host,'nl-survey'),d=s.discover
  const pins=[[1,2,'CAMP','#f6a64e'],[6,4,'PIER','#86e7da'],[4,6,'04','#f0c0ed']]
  const bearings=d.surveyPins??=(d.railBearing?[2,7,0]:[1,6,2])
  const winds=['N','NE','E','SE','S','SW','W','NW']
  root.innerHTML='<section><canvas width="392" height="392" aria-label="A seven by seven surveying grid. Camp at B3, Pier at G5, tower at E7."></canvas><aside><small>SUMMIT &nbsp; / &nbsp; SURVEY 04</small><h2>The lost platform</h2><p>One roof, three sightings. At camp the sight runs level with the lake. Look inland, halfway between west and north from the pier.</p><p>From 04, aim where the first two lines cross.</p><nav></nav><footer aria-live="polite">Turn the sights to line them up.</footer></aside></section>'
  const card=root.querySelector('aside'),status=root.querySelector('footer')
  const c=root.querySelector('canvas'),g=c.getContext('2d'),at=i=>52+48*i
  const pinButtons=pins.map(([x,y,label,ink],i)=>{
   const b=document.createElement('button')
   b.onfocus=()=>{active=i;draw()};b.style.color=ink;b.onclick=()=>turn(i,1)
   root.querySelector('nav').append(b);return b
  })
  let active=0
  function draw(){
   rect(g,0,0,392,392,'#102832')
   for(let n=0;n<5200;n++)rect(g,noise(n)*392,noise(n+400)*392,2,2,'#87adac11')
   for(let j=0;j<12;j++){
    g.beginPath()
    for(let i=0;i<400;i++)g.lineTo(i,20+j*34+sin(i*.019+j*.05)*33+sin(i*.047+j)*13+5*sin(i*.09))
    g.strokeStyle='#45665a77';g.lineWidth=1.2;g.stroke()
   }
   for(let i=0;i<7;i++){
    stroke(g,at(i),34,at(i),359,'#8fd6cd66')
    stroke(g,32,at(i),360,at(i),'#8fd6cd66')
    print(g,String.fromCharCode(65+i),at(i),383,'#c6e6da',19)
    print(g,i+1,17,at(i)+7,'#c6e6da',19)
   }
   for(let i=0;i<49;i++)rect(g,at(i%7)-1,at(floor(i/7))-1,3,3,'#c7dbcc')
   print(g,'N',196,23,'#fac57c',19)
   const counts=new Map()
   pins.forEach(([x,y,label,ink],i)=>{
    const b=bearings[i],u=round(sin(b*TAU/8)),v=-round(cos(b*TAU/8))
    let a=x,k=y
    while(a+u>=0&&a+u<7&&k+v>=0&&k+v<7){
     a+=u;k+=v;const id=a+k*7
     counts.set(id,(counts.get(id)||0)+1)
    }
    stroke(g,at(x),at(y),at(a)+u*16,at(k)+v*16,ink,2.5)
    pinButtons[i].textContent=label+' '+winds[b];pinButtons[i].setAttribute('aria-pressed',String(i===active))
   })
   let found=false
   for(const [id,count] of counts)if(count>1){
    const x=at(id%7),y=at(floor(id/7))
    lamp(g,x,y,21,'#ffd36788')
    g.strokeStyle='#ffeebe';g.beginPath();g.arc(x,y,9,0,TAU);g.stroke()
    if(count===3&&id===18)found=true
   }
   pins.forEach(([x,y,label,ink],i)=>{
    const u=at(x),v=at(y)
    g.save();g.translate(u,v)
    g.beginPath();g.arc(0,0,16,0,TAU);g.fillStyle='#3b2530';g.fill()
    g.strokeStyle=ink;g.lineWidth=2;g.stroke()
    g.rotate(bearings[i]*TAU/8);g.beginPath();g.moveTo(0,-22);g.lineTo(7,7);g.lineTo(0,3);g.lineTo(-7,7);g.closePath()
    g.fillStyle=ink;g.fill();g.restore()
    rect(g,u-26,v-44,52,20,'#0e1e29');print(g,label,u,v-28,ink,17)
   })
   if(found&&!d.railBearing){d.railBearing=true;api.fx('bell',.85)}
   if(d.railBearing){
    status.className='nl-station'
    status.textContent='HOLLOW HALT'
    root.querySelector('nav').hidden=true
    card.querySelector('h2').textContent='The north spur'
    card.querySelector('p').textContent='The sight lines meet at E3. A little platform up in the cedars, due north of the tower.'
    card.querySelectorAll('p')[1].textContent=(d.railFitted&16||d.nightLine)?'Its brass sign is on our railway at home.':'A little station sign in the fold. It fits the model at home.'
    rect(g,at(4)-55,at(2)-35,110,20,'#102832')
    print(g,'HOLLOW HALT',at(4),at(2)-20,'#f5d492',15)
    c.setAttribute('aria-label','Three survey lines meet at E3, Hollow Halt.')
   }
  }
  function turn(i,dir){
   if(d.railBearing)return
   active=i;bearings[i]=(bearings[i]+dir+8)%8
   api.fx('peg',.72);draw();api.save()
  }
  c.onpointerdown=e=>{
   const r=c.getBoundingClientRect(),x=(e.clientX-r.left)*392/r.width,y=(e.clientY-r.top)*392/r.height
   const i=pins.findIndex(([a,b])=>Math.hypot(at(a)-x,at(b)-y)<33)
   if(i>=0)turn(i,1)
  }
  draw()
  return {key(e){
   if(/^[123]$/.test(e.key))turn(+e.key-1,1)
   else if(e.key==='ArrowRight'||e.key==='ArrowLeft'){active=(active+(e.key==='ArrowRight'?1:2))%3;pinButtons[active].focus();draw()}
   else if(['Enter',' ','ArrowUp','ArrowDown'].includes(e.key))turn(active,e.key==='ArrowDown'?-1:1)
   else return false
   return true
  }}
 })
}
// Each window, including the two doors, looks out on the same stretch
// of line. All distances are measured east from Hollow Halt.
const panes=[[148,158,109,76],[292,158,107,76],[433,158,107,76],[574,158,106,76],[713,158,108,76],[42,163,31,60],[891,163,30,60]]
const run=6300,seconds=32,ramp=5,pace=run/(seconds-ramp)
const snap=x=>SceneRaster.snap(x)
const unit=x=>min(1,max(0,x))
const ridges=[],stands=[]
let postcard
let clock=0,ride=0,dir=1,bar=0,hot=0,nextNote=0
function position(t){
 // Integrate a linear acceleration away from either platform.
 const start=u=>u*u*pace/(2*ramp)
 const z=t<ramp?start(t):t>seconds-ramp?run-start(seconds-t):(t-ramp/2)*pace
 return dir===1?z:run-z
}
function daylight(s,z){
 // At 4250 every window is inside the cutting. The mountain side
 // of the tunnel is always moonlit, even on an afternoon departure.
 return z<4250&&s.minute>=325&&s.minute<1110
}
function grove(day){
 // The same stand of painted firs as the bicycle route, graded for depth.
 const tones=day?['#507ba47c','#1f535e5f','#09292d70']:['#193069da','#0e1a42e3','#050b22f0']
 return [0,1,2].map(i=>{
  const w=[244,392,556][i],h=round(w*.46)
  const c=SceneRaster.prepare(Discover.art('roadgrove'),w,h,[0,130,1672,767],true)
  const g=c.getContext('2d')
  g.globalCompositeOperation='source-atop'
  rect(g,0,0,w,h,tones[i])
  g.globalCompositeOperation='source-over'
  return c
 })
}
function trees(g,z,firs){
 // The trees recede on the approach to the viaduct. No tiling across
 // open water, and generous overlap where two slopes meet.
 for(let i=0;i<3;i++){
  const c=firs[i],w=c.width*.75,h=c.height*.75
  const speed=[.19,.38,.77][i],step=w*[.64,.82,1.08][i],dist=z*speed
  for(let j=floor((dist-w)/step);j*step<dist+960;j++){
   const mid=j*step+w*.5
   const open=unit((mid-(1090*speed+450))/(680*speed))*unit((3830*speed+450-mid)/(810*speed))
   const height=h*(.54+noise(j*83+i)*.4)
   const x=snap(j*step-dist),y=snap(247-height*(.74+sin(mid*.008)*.17)+open*height)
   if(y>=234)continue
   g.save()
   if(j%2){g.translate(x+w,0);g.scale(-1,1)}
   g.drawImage(c,j%2?0:x,y,w,snap(height));g.restore()
  }
 }
}
function post(g,x,y){
 // A weathered timber and glazed ceramic insulators, lit on the lake side.
 rect(g,x-2,y,5,93,'#101425')
 rect(g,x-2,y,1,67,'#865347')
 rect(g,x-1,y,2,67,'#472e31')
 rect(g,x-2,y,4,1,'#ba8563')
 for(const h of [6,19,44,71]){
  rect(g,x-2,y+h,4,2,'#162337')
  rect(g,x-2,y+h,2,.75,'#987868')
  rect(g,x,y+h+6,.75,9,'#311d29')
 }
 rect(g,x-10,y+14,21,3,'#111625');rect(g,x-10,y+14,20,1,'#836053')
 for(const k of [-1,1]){
  const b=x+k*8
  stroke(g,b,y+16,x,y+23,'#10182b',1.5)
  rect(g,b-2,y+10,4,5,'#0f1932');rect(g,b-2,y+10,4,1,'#85a9b4')
  rect(g,b-2,y+12,3,1,'#436577')
 }
}
function lantern(g,x,y,green=false){
 rect(g,x-2,y+6,5,68,'#080e1d');rect(g,x-1,y+6,1,68,'#32414d')
 rect(g,x-6,y-6,12,14,'#0a1227');rect(g,x-8,y-8,16,3,'#10172c')
 rect(g,x-4,y-10,8,2,'#080f22');rect(g,x-2,y-12,4,2,'#10172b')
 lamp(g,x,y,28,green?'#42ffb07b':'#ff8c25af')
 rect(g,x-4,y-5,8,10,green?'#87ffc6':'#ffb147')
 rect(g,x-3,y-4,6,8,green?'#c3fff4':'#ffffba')
 rect(g,x,y-5,1,10,'#482126b5')
}
function track(g,z){
 const x=n=>snap(n-z)
 // Lean poles, the overhead line and its insulators pass at the same speed.
 for(let i=0;i<13;i++){
  const a=85+i*591
  if(a+591<z||a>z+960||a>2200&&a<3550)continue
  post(g,x(a),151)
  const y=j=>161+21*sin(Math.PI*j/24)
  for(let j=0;j<24;j++)stroke(g,x(a+8+j*591/24),y(j),x(a+8+(j+1)*591/24),y(j+1),'#0d152cca',1.14)
 }
 // Angle iron has a narrow sunlit flange above the dark web. Keep
 // the rail, gussets and rivets on the same grid as the carriage.
 const bridge=x(2450)
 if(bridge<960&&bridge>-1208){
  rect(g,bridge,216,1178,4.5,'#11152d')
  rect(g,bridge,216,1178,.75,'#a1937e')
  rect(g,bridge,216.75,1178,1.5,'#43566a')
  rect(g,bridge,231,1178,5,'#101227')
  rect(g,bridge,231,1178,1,'#59565e')
  for(let j=0;j<31;j++){
   const a=bridge+snap(j*38)
   if(a<-40||a>960)continue
   for(const d of [0,38]){
    const b=a+snap(d)
    stroke(g,b,233,a+18.75,218,'#101a31',3.75)
    stroke(g,b,231.5,a+18.75,216.5,'#64717a',.75)
    stroke(g,b,232.25,a+18.75,217.25,'#2c425c',1.5)
   }
   rect(g,a-3,228.75,6,5.25,'#182436');rect(g,a-2.25,228.75,4.5,.75,'#586375')
   rect(g,a+15,218.25,7.5,3,'#1f3047');rect(g,a+16.5,221.25,4.5,.75,'#101729')
   for(const n of [-1.5,1.5]){
    rect(g,a+n,231,.75,.75,'#8194a1')
    rect(g,a+18+n,219,.75,.75,'#c2a57f')
   }
   if(j%4===1){
    rect(g,a-2.25,213,4.5,19.5,'#131d37')
    rect(g,a-2.25,213,1.5,18.75,'#41576d')
    rect(g,a-3,213,6,1.5,'#141c2d')
    rect(g,a-3,213,6,.75,'#b48667')
   }
  }
  for(const a of [bridge,bridge+1166]){
   rect(g,a,150,12,86,'#0c1025');rect(g,a,150,2,86,'#31425f')
   rect(g,a+3,150,6,86,'#17283f')
   for(let y=153;y<233;y+=9){
    rect(g,a+4,y,2,2,'#537083');rect(g,a+4,y,.75,.75,'#ce9d6b')
   }
   for(const y of [159,191,220]){
    rect(g,a-2,y,16,5,'#10182c');rect(g,a-2,y,16,1,'#7c7572')
    rect(g,a-2,y+1,15,1,'#394558')
   }
  }
 }
 // The train reaches the tunnel a pane at a time. The two portals
 // actually occlude the valley, with a dim row of service lamps inside.
 const a=x(3990),len=1410
 if(a<960&&a>-len){
  rect(g,a,145,len,103,'#070c1f')
  // Mortar only catches enough light to read near the lamp housings.
  for(let j=0;j<8;j++){
   const y=145+j*13
   rect(g,a,y,len,1,'#050918')
   for(let i=0;i<34;i++)rect(g,a+i*41+(j%2)*20,y,1,13,'#050918')
  }
  for(const y of [177,182,225])rect(g,a,y,len,2,'#050818')
  for(const b of [a,a+len-30]){
   rect(g,b,145,30,103,'#172037')
   for(let i=0;i<9;i++){
    rect(g,b,145+i*10,30,1,'#0a1125')
    rect(g,b+(i%2?8:20),145+i*10,1,10,'#11162a')
   }
  }
  for(let i=0;i<6;i++){
   const b=a+105+i*240
   rect(g,b-3,163,5,40,'#030619')
   rect(g,b-8,193,16,13,'#020310')
   lamp(g,b,200,36,'#ff74304d')
   rect(g,b-6,196,12,7,'#994c28');rect(g,b-5,197,10,5,'#ffc765')
   rect(g,b-4,198,8,3,'#ffe6a5')
   for(const m of [-3,2])rect(g,b+m,196,1,7,'#763b23')
  }
 }
 // Lanterns at both platforms are the only trackside lamps at rest.
 for(const k of [0,run]){
  if(Math.abs(z-k)>1000)continue
  for(const j of [183,788])lantern(g,x(k+j),184,k===run)
  rect(g,x(k+79),224,820,3,'#101631');rect(g,x(k+79),223,820,1,'#735143')
  for(let j=0;j<13;j++)rect(g,x(k+86+j*66),226,3,14,'#0c1120')
 }
}
function view(g,s){
 const t=s.calm?0:clock,z=position(s.calm?seconds:ride),p=z/run
 const day=daylight(s,z)
 const ridge=ridges[+day]??=SceneRaster.prepare(Discover.art(day?'roadlake':'midnight'),1728,468)
 const firs=stands[+day]??=grove(day)
 g.save();g.beginPath()
 for(const [x,y,w,h] of panes){
  if(g.roundRect)g.roundRect(x,y,w,h,7)
  else g.rect(x,y,w,h)
 }
 g.clip();g.imageSmoothingEnabled=false
 const x=snap(-333*p),y=snap(-5-15*sin(p*Math.PI))
 g.drawImage(ridge,x,y,1296,351)
 rect(g,0,145,960,100,day?'#15274739':'#0d193634')
 if(!day&&Aurora.active(s,true))Aurora.sky(g,0,144,960,46,t)
 // On the far bank, tiny changes in the water carry the lights from town.
 for(let j=0;j<57;j++){
  const v=x+(day?645:509)+noise(j)*138-69,h=y+229+noise(j*48)*31
  if(h>232)continue
  g.globalAlpha=.24*unit(sin(t*1.45+j))
  rect(g,snap(v),snap(h),2+j%4,.75,day?'#fff6dd':'#ffd890')
 }
 g.globalAlpha=1
 trees(g,z,firs)
 if(day){
  const amber=unit(max(500-s.minute,s.minute-970)/175)
  g.globalAlpha=.35*amber
  rect(g,0,145,960,100,'#ff982f')
  g.globalAlpha=unit(s.rain||0)*.45
  rect(g,0,145,960,100,'#435072')
  g.globalAlpha=1
 }
 track(g,z)
 for(const [x,y,width,h] of panes){
  rect(g,x,y,width,h,'#22357512')
  // In the dark cutting the amber ceiling pendants reflect faintly.
  const spot=x+width*.5,level=unit(min(spot+z-3990,5400-spot-z)/66)
  if(level>0&&width>90){
   g.save();g.globalAlpha=level
   lamp(g,spot,162,31,'#ffbc6230')
   rect(g,spot-9,159,18,2,'#d7824424')
   rect(g,spot-5,161,10,5,'#ffd49624');rect(g,spot-3,167,6,2,'#ffbb4d30')
   g.restore()
  }
  for(let i=0;i<7;i++)stroke(g,x+width*.38+i*1.25,y,x+i*1.25,y+h,'#ffce9314',.73)
  rect(g,x,y,width,4,'#110f284d')
 }
 if(s.rain>.15){
  const drift=dir*unit(min(ride,seconds-ride)/ramp)*26
  for(let i=0;i<158;i++){
   const f=(noise(i)+t*(.1+noise(21*i)*.13))%1
   const x=(noise(i*12)*960+960-drift*f)%960,y=153+88*f
   stroke(g,x,y,x+drift*.09,y-4,'#acc4fb65',1.1)
  }
 }
 if(s.carriageArt==='refined'&&window.RailGlass){
  g.save();g.resetTransform();RailGlass.glazing(g,panes,z);g.restore()
 }
 g.restore()
}
function plate(g,x,text){
 // Enamel nameplates sit on the timber above each door.
 rect(g,x-43,116.25,86,15,'#1e0f0dbc')
 rect(g,x-42,115.5,84,14.25,'#371810')
 rect(g,x-42,116.25,84,12.75,'#a65718')
 rect(g,x-41.25,116.25,82.5,.75,'#ecc06b')
 rect(g,x-40.5,117.75,81,9.75,'#24413b')
 rect(g,x-40.5,117.75,81,1.5,'#142521')
 rect(g,x-40.5,126.75,81,.75,'#385048')
 rect(g,x-41.25,127.5,82.5,.75,'#f5aa44')
 for(const k of [-1,1]){
  const a=x+k*39
  rect(g,a-1.5,120,3,6,'#623012');rect(g,a-1.5,120,3,4.5,'#ad6420')
  rect(g,a-.75,120.75,1.5,1.5,'#ffdd87')
  rect(g,a-.75,123,1.5,.75,'#663012')
 }
 print(g,text,x,126.75,'#122020',9)
 print(g,text,x,126,'#ffe6aa',9)
}
// Crop the actual camp crossing into the same six shuffled strips as
// the photograph puzzle. The clip stays on the print as it is mended.
const stripCache=new Map()
function pinnedPhoto(g,d,dark){
 const order=d.campStrips||[3,0,5,1,4,2]
 const pic=Discover.art('fernbridge')
 if(!pic)return
 const key=(dark?'d':'l')+(d.railTimetable?'fixed':order.join(''))
 let sheet=stripCache.get(key)
 if(!sheet){
  if(stripCache.size>5)stripCache.clear()
  sheet=document.createElement('canvas')
  sheet.width=102;sheet.height=72
  const b=sheet.getContext('2d'),{box,dot}=SceneRaster.pens(b)
  b.translate(9,9);b.rotate(-.074);b.imageSmoothingEnabled=false
  const cream=dark?'#b89972':'#ffe6b1',edge=dark?'#66412a':'#bd7e43'
  box(3,3,84,51,'#34152276');box(1,1,86,51,'#1b0f1a84')
  box(0,0,84,51,edge);box(0,0,83,50,cream)
  postcard??=SceneRaster.prepare(pic,78,42)
  for(let j=0;j<6;j++){
   const x=3+13*j,y=d.railTimetable?3:[4,3,6,2,5,3][j],pos=d.railTimetable?j:order[j]
   b.drawImage(postcard,13*pos,0,13,42,x,y,13,42)
   if(j&&!d.railTimetable){
    box(x-1,0,1,50,'#4d271d')
    box(x,1,1,48,'#fff0c894')
   }
  }
  box(0,0,84,50,dark?'#0d133773':'#b4521c25')
  box(32,-1,22,10,'#36182494')
  box(32,-5,19,10,'#531922')
  box(32,-5,18,8,dark?'#9b2b15':'#c94115')
  dot(32,-5,dark?'#bb6639':'#ffbc5e',18)
  dot(32,-2,'#662012',18)
  dot(34,1,dark?'#d66b3e':'#ff944b',14)
  stripCache.set(key,SceneRaster.settle(sheet,.24))
 }
 SceneRaster.stamp(g,sheet,797,146,52,32)
}
// A folded survey sheet peeks from the atlas. Its three fine inks and
// red ribbon tie the close-up back to this particular book.
const edgeMaps=[]
function foldedMap(g,dark){
 let map=edgeMaps[+dark]
 if(!map){
  map=edgeMaps[+dark]=document.createElement('canvas')
  map.width=48;map.height=22
  const b=map.getContext('2d'),{box,dot,line}=SceneRaster.pens(b)
  b.translate(2,5);b.rotate(-.07)
  box(1,1,41,15,'#190d17a9')
  box(0,0,40,13,dark?'#a86c38':'#c08843')
  box(1,1,38,12,dark?'#b98a52':'#f5cf8d')
  box(3,2,34,11,'#204046')
  for(let j=5;j<=35;j+=5)box(j,3,1,10,'#90b6af72')
  for(let j=4;j<=12;j+=4)dot(3,j,'#94a78572',34)
  for(const [x,y,u,v,c] of [[29,5,16,12,'#ffa641'],[7,8,30,10,'#94dad2'],[25,10,12,3,'#e5a4c9']]){
   line(x,y,u,v,c)
   box(x-1,y-1,3,3,c)
  }
  box(6,-2,6,9,dark?'#872a1b':'#bf3416');dot(6,-2,dark?'#ef9140':'#ffb354',6)
  box(6,1,6,2,'#772216')
  if(dark)box(1,1,38,12,'#140a1e54')
  SceneRaster.settle(map,.22)
 }
 SceneRaster.stamp(g,map,923.25,200.25,23,15)
}
function under(g,s,v,t,night){
 if(s.room==='summit'){
  // Keep the gilt surveying globe on the painted cover. The tab peeks
  // from the lower edge of the folio and bends over the shelf.
  if(!s.discover.railBearing)foldedMap(g,!!night)
  const x=915,y=246.75
  g.save()
  if(night)g.globalAlpha=.68
  rect(g,x,y,6,16.5,'#32181892')
  rect(g,x-.75,y,4.5,16.5,'#7a2018')
  rect(g,x,y,3,15,'#bd3d19')
  rect(g,x,y+3,3,.75,'#fb9451')
  rect(g,x,y+5.25,3,.75,'#80251a')
  rect(g,x,y+12.75,3,.75,'#ffbf62')
  rect(g,x-.75,y+16.5,.75,.75,'#8c2613')
  rect(g,x+3,y+16.5,.75,.75,'#8c2613')
  g.restore()
 }
 if(s.room==='lodge')pinnedPhoto(g,s.discover,!!(night||v.projecting))
 if(s.room!=='carriage')return
 view(g,s)
 plate(g,57,'HOLLOW HALT');plate(g,906,'GLASSHOUSE')
 if(ride===seconds){
  const x=dir===1?906:57
  lamp(g,x,122,34,'#ffd75e55')
  lamp(g,x,252,72,'#ffab4336')
 }
 if(s.discover.nightRadio){
  lamp(g,266,258,19,'#ff802cad')
  rect(g,263,256,6,2,s.discover.nightRadio==='fm'?'#a5ffcb':'#fff5c7')
 }
 if(hot>clock)for(let j=0;j<7;j++){
  const p=((hot-clock)*.55+j/7)%1
  rect(g,230+sin(p*9+j*.25)*2,251-20*(1-p),2,2,'#fff3c573')
 }
 // The cool glaze of the windows is interrupted by the tunnel mouth.
 const z=position(s.calm?seconds:ride)
 if(s.carriageArt==='refined'&&window.RailGlass&&!s.calm){
  g.save();g.resetTransform();RailGlass.passing(g,z);g.restore()
 }
 for(const [x,y,w] of panes){
  const X=x+w*.5,u=z+X
  const level=unit(min(u-3990,5400-u)/100)
  if(level>0){g.save();g.globalAlpha=level;lamp(g,X,351,108,'#210b2739');g.restore()}
  if(daylight(s,z)&&w>85){
   g.save();g.globalAlpha=(1-level)*(.9-.6*(s.rain||0))
   lamp(g,X,184,95,'#b7ddff1b')
   lamp(g,X,368,99,'#ffe79c12')
   g.restore()
  }
 }
}
// A low, double rail joint sound, in time with the radio's brushed waltz.
function tone(ctx,bus,key,dt,duration,gain,metal=false){
 if(!ctx||!bus||document.hidden)return
 const t=ctx.currentTime+dt
 for(let i=0;i<(metal?3:2);i++){
  const o=ctx.createOscillator(),h=ctx.createGain()
  o.frequency.value=440*2**((key-69)/12)*(metal?[1,1.54,3.72][i]:[1,2.004][i])
  h.gain.setValueAtTime(0,t)
  h.gain.linearRampToValueAtTime(gain/(1+3*i),t+(metal?.004:.022))
  h.gain.exponentialRampToValueAtTime(.00005,t+duration)
  o.connect(h);h.connect(bus);o.start(t);o.stop(t+duration+.02)
 }
}
function stationChord(s,garden){
 const custom=s.discover.calls?.halt
 const keeper=!garden&&Array.isArray(custom)&&custom.length===8
 const calls=keeper?custom.map(i=>[0,64,66,69][i]):garden?[69,71,76]:[76,71,69]
 calls.forEach((n,i)=>{
  if(n)tone(Sound.ctx,Sound.fieldBus,n,i*(keeper?.28:.205),1.35,.032,true)
 })
}
function tick(s,v,api,dt){
 clock=v.t
 if(s.room!=='carriage')return
 const d=s.discover,c=Sound.ctx,bed=Sound.fieldBus
 if(ride<seconds){
  const before=position(ride)
  ride=d.lineProgress=min(seconds,ride+dt)
  const speed=unit(min(ride,seconds-ride)/ramp)
  const z=position(ride),joint=pace*.53
  // Wheel pairs cross the same joints in both directions. The spacing
  // stretches as we slow. The cutting brings up a short second reflection.
  if(floor(before/joint)!==floor(z/joint)){
   const level=Math.sqrt(speed)
   tone(c,bed,32,0,.16,.026*level,true)
   tone(c,bed,37,.092/max(.42,speed),.13,.015*level,true)
   if(z>3620&&z<4980)tone(c,bed,32,.19,.32,.012*level,true)
  }
  if(ride===seconds)stationChord(s,dir>0)
 }
 if(!d.nightRadio||d.nightRadio==='fm'||clock<nextNote)return
 nextNote=clock+.53
 const triads=[[38,54,57,61,64],[35,54,57,62,66],[31,50,54,57,59],[33,52,55,59,61]]
 const m=bar%24,h=triads[floor(m/6)]
 const note=(k,u,x,l)=>tone(c,Sound.musicBus,k,u,x,l)
 if(!(m%3))note(h[0],0,1.3,.061)
 else h.slice(1,4).forEach((n,i)=>note(n,i*.025,.93,.021))
 // Notes from a successful ripple at the glasshouse become the call
 // in the waltz. Every second phrase is the station's answering motif.
 const melody=[69,73,76,78,0,73,74,0,73,69,66,0,66,67,71,74,0,76,73,71,69,64,0,0]
 const echo=d.pondAir
 if(echo?.length&&m%12<6){
  const pulse=d.pondPulse?.length===echo.length?d.pondPulse:echo.map((_,j)=>j*2)
  for(let i=0;i<echo.length;i++){
   const at=m<12?pulse[i]:pulse[pulse.length-1]-pulse[i]
   if(floor(at/2)===m%6)note(echo[i],.07+(at%2)*.265,1.27,.035)
  }
 }else if(melody[m])note(melody[m],.09,1.09,.032)
 bar++
}
function gazette(s,api){
 api.fx('page')
 api.show('The Valley Gazette',host=>{
  const root=setDesk(host,'nl-gazette'),d=s.discover
  const garden=['The night garden','The last car still takes the glassworkers up the mountain. Last summer they came back with moths asleep in their pockets.']
  const pond=['Glass that sings','“First I raised an iris,” the keeper told us. “Then one drop in the lily pond. I could hear those bells all the way down the hill.”']
  const radio=['A waltz on the air','The keeper sets new music out for the koi at dawn. Listen for the glass chimes on the radio in the last car.']
  const [title,copy]=d.pondKoi?radio:d.glassFlow?pond:garden
  root.innerHTML='<article><h1>The Valley Gazette</h1><div><span>HOLLOW HALT</span> <span>NIGHT EDITION</span></div>'+
   '<figure><img alt="Viaduct across the lake"></figure><h2>'+title+'</h2><p>'+copy+'</p>'+
   '<footer><b>ANGLER’S NOTES</b> &nbsp; A blue light in still water. A long, shallow cast with a spinner on a clear night.</footer></article>'
  root.querySelector('img').src=asset('midnight.png')
 })
}
function use(id,s,api){
 const d=s.discover
 switch(id){
  case 'survey':api.fx('cloth');survey(s,api);break
  case 'photoPile':api.fx('page');photograph(s,api);break
  case 'coachBack':case 'coachNext':
   // Taking the vestibule is also a shortcut through the rest of
   // the ride. Play the destination signal once on either path.
   if(ride<seconds&&(dir===1)===(id==='coachNext'))stationChord(s,dir>0)
   api.fx('door',.5);api.go(id==='coachNext'?'glasshouse':'halt');break
  case 'coachSeat':case 'coachWindow':{
   const bench=id==='coachSeat'
   api.sit(bench?426:746,bench?326:321,bench?'right':'left')
   api.dog(bench?489:667,342)
   break
  }
  case 'coffeePot':
   if(s.cup==='hand'){api.sip();break}
   if(s.recordHand||s.duck?.room==='hand'){api.toast('Your hands are full.');break}
   hot=clock+14;api.hold('drink',1.9);api.fx('sip');break
  case 'trainRadio':
   // The other preset still plays the tune entrusted to the koi.
   d.nightRadio=d.nightRadio==='fm'?true:d.nightRadio?false:d.broadcast?'fm':true
   if(d.nightRadio===true){bar=0;nextNote=0}
   if(d.nightRadio)api.toast(d.nightRadio==='fm'?'94.7 FM  ·  '+Summit.title(d.broadcast):'The carriage waltz',2100)
   api.hold('reach',.48);api.fx('click');api.save();break
  case 'gazette':gazette(s,api);break
  default:return false
 }
 return true
}
Discover.add({rooms:{carriage:{title:'The Night Line',art:'carriage',needs:['midnight','roadlake','roadgrove'],
 bounds:[33,332,927,511,[176,314,310,340],[347,312,609,340],[662,312,796,340]],arrival:[81,355,'right']}},
 items,under,use,tick,
 enter(s,api,from){
  if(s.room==='lodge'||s.room==='summit'||s.room==='carriage')Scene.load('worktop')
  if(s.room!=='carriage')return
  if(from)s.discover.returnTrain=from==='glasshouse'
  dir=s.discover.returnTrain?-1:1
  const old=s.discover.lineProgress
  ride=s.discover.lineProgress=(from||!Number.isFinite(old))?0:min(seconds,max(0,old))
  bar=0;nextNote=0;hot=0
  if(from==='glasshouse')api.fx('train',.42)
  if(from)stationChord(s,dir<0)
 },
 edge(s,api,dx,dy){
  if(s.room!=='carriage'||s.p.y>360)return
  if(dx<-.6&&s.p.x<38||dy<-.55&&s.p.y<335&&s.p.x<88){api.act('coachBack');return true}
  if(dx>.6&&s.p.x>922||dy<-.55&&s.p.y<335&&s.p.x>870){api.act('coachNext');return true}
 }
})
})()
