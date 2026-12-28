/* Two gumwalls, one loop of chain and a twenty-spoke wheel. The job
   lives on the workstand until the rider signs off on the test spin. */
window.BikeStand=(()=>{
 'use strict'
 const {abs,min,max,cos,sin,acos,atan2,hypot,round,floor,ceil,sqrt,exp,PI}=Math
 const tau=PI*2,mod=(v,d)=>(v%d+d)%d,clamp=(v,l=0,h=1)=>min(h,max(l,v))
 const links=76,spokes=20,gear=36/tau
 // A closed chain around a 36:18 drive. Measure arc length from the
 // small cog's lower contact. The tool touches link zero at rest.
 const angle=acos(-32/272),tilt=angle-PI/2
 const run=272*cos(tilt),wrap=128*angle,length=2*run+wrap+64*(PI-angle)
 const pitch=length/links,anchor=(179-72-32*cos(angle))/cos(tilt)
 function link(i,crank){
  let u=mod(anchor+pitch*(i+gear*crank),length)
  if(u<run)return {x:72+32*cos(angle)+u*cos(tilt),y:200+32*sin(angle)+u*sin(tilt),a:tilt}
  u-=run
  if(u<wrap){
   const a=angle-u/64
   return {x:344+64*cos(a),y:200+64*sin(a),a:a-PI/2}
  }
  u-=wrap
  if(u<run)return {x:344+64*cos(angle)-u*cos(tilt),y:200-64*sin(angle)+u*sin(tilt),a:PI-tilt}
  const a=-angle-(u-run)/32
  return {x:72+32*cos(a),y:200+32*sin(a),a:a-PI/2}
 }
 const rides=[
  ['Forest road',41,45],
  ['Loose gravel',34,38],
  ['Timber span',44,48],
  ['Wet trail',32,36]
 ]
 const jobs=['Tyres','Chain','Wheel']
 function affect(rim,i,step){
  // Opposing spoke pairs pull in opposite directions. Each small
  // adjustment flexes several spokes' worth of rim, strongest at i.
  for(let d=-2;d<=2;d++){
   const j=mod(i+d,spokes)
   rim[j]=clamp(rim[j]+step*[.45,.25,.07][abs(d)],-2.8,2.8)
  }
 }
 function fresh(n,wet=false,prior=-1,rand=Math.random){
  const ride=!n?(wet?3:0):mod(prior+1+floor(rand()*3),4)
  const q={ride,tab:0,tyre:0,pressure:[0,0],pump:.08,drawn:.92,
   dirt:[],oil:[],tool:'rag',crank:0,rim:[],rotation:0,touched:false}
  for(let i=0;i<2;i++){
   const low=!n||rand()>.25
   q.pressure[i]=rides[ride][i+1]+(low?-8-floor(rand()*7):6+floor(rand()*4))
  }
  const patch=rand()*tau
  for(let i=0;i<links;i++){
   q.dirt.push(clamp(.63+.27*sin(patch+i*tau/links)+rand()*.22))
   q.oil.push(.05+rand()*.08)
  }
  for(let i=0;i<spokes;i++)q.rim.push((rand()-.5)*.12)
  const count=!n?2:3+floor(rand()*2)
  const root=floor(rand()*spokes)
  for(let k=0;k<count;k++){
   const i=mod(root+round(spokes/count*k)+floor(rand()*2),spokes)
   affect(q.rim,i,(k%2?-1:1)*(3+floor(rand()*2)))
  }
  return q
 }
 function service(s){
  const log=s.discover.bikeStand??={jobs:0,best:0}
  log.bench??=fresh(log.jobs,s.rain>.34,log.last?.ride)
  return log
 }
 function pump(q,h){
  // Upstroke fills the cylinder. Only compressed air above tyre
  // pressure opens the check valve, so the top of each stroke is easy.
  const p=q.pressure[q.tyre],was=q.pump
  q.pump=clamp(h)
  if(q.pump<was)q.drawn=max(q.drawn||0,1-q.pump)
  if(q.pump<=was)return 0
  const start=1-(q.drawn||0)*14.7/(p+14.7)
  const travel=max(0,q.pump-max(was,start))
  if(!travel)return 0
  const next=min(65,p+travel*11)
  q.touched=true
  q.pressure[q.tyre]=next
  q.drawn=(1-q.pump)*(next+14.7)/14.7
  return next-p
 }
 function bleed(q,dt){
  const p=q.pressure[q.tyre]
  q.pressure[q.tyre]=max(15,p-dt*(2.4+p*.115))
  q.touched=true
 }
 // Treat every passing roller once, even with very fast pointer moves
 // or slow display frames. The oil feed is continuous per second,
 // unlike wiping, which depends primarily on distance travelled.
 function pedal(q,radians,seconds){
  if(radians<=0)return
  const speed=radians/tau/max(.001,seconds)
  const start=q.crank*gear,end=start+radians*gear
  const oilRate=clamp(.30/max(.1,speed),.035,1)
  for(let i=floor(start);i<end;i++){
   const j=mod(-i,links),part=min(end,i+1)-max(i,start)
   if(q.tool==='rag'){
    q.dirt[j]*=exp(-part*3.1/(1+.51*speed))
    // A wipe removes surface oil but leaves a little in each bushing.
    const oil=q.oil[j]
    if(oil>.49)q.oil[j]=.49+(oil-.49)*exp(-part*3)
   }else if(q.tool==='oil'){
    q.oil[j]=clamp(q.oil[j]+part*oilRate*(1-q.dirt[j]*.7))
   }
  }
  if(q.tool!=='free')q.touched=true
  q.crank=mod(end,links*9)/gear
 }
 function runout(q,u=q.rotation){
  const pos=mod(u,spokes),i=floor(pos),t=pos-i
  return q.rim[i]+(q.rim[(i+1)%spokes]-q.rim[i])*t*t*(3-2*t)
 }
 function trim(q,side){
  q.rotation=mod(round(q.rotation),spokes)
  affect(q.rim,q.rotation,side)
  q.touched=true
 }
 function film(q){
  const mean=f=>q.dirt.reduce((a,d,i)=>a+f(d,q.oil[i]),0)/links
  const grit=mean(d=>d)
  const excess=mean((d,o)=>clamp((o-.57)*2.5))
  const dry=mean((d,o)=>clamp((.4-o)*2.6))
  return {grit,excess,dry,drive:clamp(1-1.15*grit-excess*.68-dry)}
 }
 function gap(q){
  const peak=max(...q.rim.map(abs))
  const rms=sqrt(q.rim.reduce((v,x)=>v+x*x,0)/spokes)
  return {peak,brake:clamp(1-max(0,peak-.13)*.42-max(0,rms-.06)*.75)}
 }
 function grade(q){
  const {grit,excess,dry,drive}=film(q)
  const {peak,brake}=gap(q)
  const delta=q.pressure.map((p,i)=>p-rides[q.ride][i+1])
  const coast=1-delta.reduce((v,x)=>v+clamp((abs(x)-.45)/9),0)*.5
  const grades=[coast,drive,brake]
  const score=round((coast+drive+brake)*100/3)/10
  const weakest=grades.indexOf(min(...grades))
  const w=abs(delta[0])>=abs(delta[1])?0:1
  const note=score>=9.6?'Quiet rollers and a straight rim. The bike holds speed beautifully.':
   weakest===0?(delta[w]>0?'The '+(w?'rear':'front')+' tyre skips over bumps. Bleed it a little.':
    'The '+(w?'rear':'front')+' tyre feels soft in turns. Give it a little air.'):
   weakest===1?(1.15*grit>=max(excess*.68,dry)?'Dirt is grinding in the rollers. Run the whole chain through the rag.':
    excess*.68>dry?'Oil is collecting on the plates. Wipe off the excess.':
    'Dry rollers still squeak. Backpedal slowly under the oiler.'):
    peak>.5?'The rim brushes a pad. Spin slowly and follow the narrow gap.':
    'A little side play in the wheel. Try smaller changes near the high spots.'
  return {ride:q.ride,grades,score,note}
 }
 function check(log,day){
  const q=log.bench
  if(!q?.touched)return
  const result=grade(q)
  log.last={...result,day}
  log.best=max(log.best,result.score)
  if(!q.checked)log.jobs++
  q.checked=true
  q.result=true
  return result
 }
 const stock={coast:0,drive:0,brake:0}
 function bonus(s){
  const grades=s.discover?.bikeStand?.last?.grades
  if(!grades)return stock
  const reward=n=>clamp((n-.26)/.74)
  return {coast:reward(grades[0]),drive:reward(grades[1]),brake:reward(grades[2])}
 }
 const model={rides,link,fresh,pump,bleed,pedal,runout,trim,film,gap,grade,check,service}
 // The tools sit on a stitched cotton mat at the same resolution as
 // the coffee station. The wheel and gauge move under stationary light.
 function workshop(g){
  const ink='#26151f',amber='#ffd17d',cream='#fff4c6',shadow='#120f1788'
  const metal=['#302130','#6a5958','#e6c89e','#fffad5','#bda085','#755a51','#392633','#987357']
  const brass=['#512929','#a25321','#f6af47','#fff299','#ffbd4a','#b56023','#60302a','#cf8133']
  const orange=['#491d23','#91311a','#ff8d26','#ffbd43','#e65110','#a43017','#651d1b','#d94c19']
  const iron=['#1c1821','#493439','#917064','#c5a688','#775648','#42323a','#201a26','#5f4742']
  let seed
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const save=(x=0,y=0,a=0)=>{g.save();g.translate(x,y);if(a)g.rotate(a)}
  const pop=()=>g.restore()
  function fill(c){g.fillStyle=c;g.fill()}
  function gradient(x,y,X,Y,cols){
   const p=g.createLinearGradient(x,y,X,Y)
   cols.forEach((c,i)=>p.addColorStop(i/(cols.length-1),c))
   return p
  }
  const chrome=(x,w,cols=metal)=>gradient(x,0,x+w,0,cols)
  const tube=(y,h,cols=metal)=>gradient(0,y,0,y+h,cols)
  function stroke(c,w=1){g.lineWidth=w;g.strokeStyle=c;g.stroke()}
  function line(x,y,X,Y,c,w=1){g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);stroke(c,w)}
  function box(x,y,w,h,c,r=0){
   if(!r){g.fillStyle=c;g.fillRect(round(x),round(y),w,h);return}
   g.beginPath();g.roundRect(x,y,w,h,r);fill(c)
  }
  function oval(x,y,w,h,c){
   g.beginPath();g.ellipse(x,y,w,h,0,0,tau);fill(c)
  }
  const dot=(x,y,r,c)=>oval(x,y,r,r,c)
  function ring(x,y,r,c,w=1,a=0,b=tau){g.beginPath();g.arc(x,y,r,a,b);stroke(c,w)}
  function path(d,c,w){
   const p=new Path2D(d)
   if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke(p)}
   else{g.fillStyle=c;g.fill(p)}
  }
  function label(str,x,y,px,c){
   g.fillStyle=c;g.font=px+'px Cedar, monospace';g.textAlign='center'
   g.fillText(str,x,y)
  }
  function bolt(x,y,r,turn=.25){
   dot(x,y+1,r+1.6,shadow);dot(x,y,r+1,ink)
   dot(x,y,r,tube(y-r,2*r))
   ring(x,y,r-.9,cream,1,-3.12,-1.8)
   const dx=cos(turn)*r*.72,dy=sin(turn)*r*.72
   line(x-dx,y-dy+1.4,x+dx,y+dy+1.4,'#ffe29e',1)
   line(x-dx,y-dy,x+dx,y+dy,ink,max(1.4,r*.31))
  }
  function mat(){
   box(11,21,460,378,shadow,15)
   box(9,12,462,380,ink,13)
   box(9,10,462,378,tube(10,378,['#77866a','#325849','#102824']),13)
   box(10,12,460,374,gradient(32,20,333,349,['#375a4b','#25483e','#163b35','#122e2b']),12)
   for(let i=0;i<14800;i++){
    const x=14+rand()*450,y=16+rand()*364
    box(x,y,2,1,i%2?'#08141b17':'#bfd58a0f')
   }
   for(let i=24;i<456;i+=6){
    box(i,16,3,1,'#e7c18280');box(i,380,3,1,'#e4bf8166')
   }
   for(let i=25;i<380;i+=6){
    box(15,i,1,3,'#e7c18280');box(464,i,1,3,'#e7c18280')
   }
  }
  // Each set of static engravings is drawn only once per visit.
  const layers=new Map()
  function layer(id,draw){
   if(!layers.has(id)){
    const tile=document.createElement('canvas')
    tile.width=480;tile.height=400
    const ctx=g;g=tile.getContext('2d');seed=128
    draw();g=ctx;layers.set(id,tile)
   }
   g.drawImage(layers.get(id),0,0)
  }
  function wheel(side){
   save(-124,205)
   for(let i=0;i<20;i++){
    const a=i*tau/20+.153,b=a+(i%2?.9:-.9)
    const x=185*cos(a),y=185*sin(a),u=17*cos(b),v=17*sin(b)
    line(x,y,u,v,ink,3)
    line(x,y-.25,u,v,i%2?'#b59279':'#ffeecc',1.4)
    line(x,y,x*.92,y*.92,ink,6)
    line(x,y,x*.92,y*.92,'#956c4a',4)
    line(x,y-1,x*.92,y*.92-1,'#ffdeb0',2)
   }
   for(const [r,w,c] of [[210,62,shadow],[213,55,ink],[218,38,'#383135'],[222,24,'#24212a'],[209,22,'#7f4a34'],[209,17,'#d59654'],[209,10,'#ac673c'],[197,10,ink],[192,13,'#76615e'],[191,8,'#b3977a'],[186,3,'#332534']])ring(0,0,r,c,w)
   for(let i=0;i<250;i++){
    const a=(rand()-.5)*2
    ring(0,0,204+rand()*12,i%3?'#5f2b2130':'#ffde9433',1+rand(),a,a+.005+rand()*.07)
   }
   for(let i=-23;i<24;i++){
    save(0,0,i*.05)
    line(220,-3,238,2,'#15151f',6)
    line(220,-5,237,0,'#574748',2)
    box(234,-1,3,4,ink)
    line(209,-3,212,-2,'#e4a063',1.6)
    pop()
   }
   ring(0,0,216,'#e4a15b',2,-1.1,.31);ring(0,0,202,'#ffdb89',2,-1,.12)
   ring(0,0,191,'#fff3c8',2,-1.15,.18);ring(0,0,188,'#f2ceb2',1,-.78,.05)
   ring(0,0,187,'#745148',1,-.3,.6)
   // A small red patch on the back tyre, amber on the front.
   save(0,0,-.57)
   box(201,-32,16,63,'#52251a',2)
   box(202,-31,14,61,side?'#a53e19':'#db7a1d',2)
   for(let i=-25;i<26;i+=6)line(205,i+4,213,i-1,amber,2)
   pop();pop()
   // The end of the orange fork just visible behind the hose.
   save(38,336,-.74)
   box(-78,-19,193,37,ink,9);box(-73,-16,182,30,tube(-16,30,orange),7)
   for(let i=0;i<3;i++)box(61+i*5,-15,2,28,'#f7cc8b')
   bolt(87,0,8,-.36)
   pop()
  }
  function gauge(){
   save(211,201)
   dot(0,9,90,shadow)
   dot(0,0,91,ink)
   dot(0,0,89,gradient(-44,-65,51,72,brass))
   dot(0,0,84,ink)
   dot(0,0,81,tube(-81,162,['#5c4133','#ad7b53','#f5c78b','#dfb575']))
   dot(0,1,77,tube(-76,154,['#ce9a65','#ffe5a8','#ffe9bc','#e8be81']))
   ring(0,1,75,'#ad643c',1)
   for(let i=0;i<820;i++){
    const a=rand()*tau,r=sqrt(rand())*75
    box(cos(a)*r,sin(a)*r,1+rand()*1.4,1,i%3?'#9a502119':'#fffbd93d')
   }
   for(let i=10;i<=70;i++){
    const a=needle(i),x=cos(a),y=sin(a),d=i%5?66:i%10?61:57
    line(x*d,y*d,x*71,y*71,i>60?'#b2461f':ink,i%10?1:2)
    if(i%10===0)label(i,x*48,y*48+5.7,14,i>60?'#922d13':ink)
   }
   ring(0,0,64,'#b43c23',2,needle(60),needle(70))
   label('PSI',0,35,14,'#7c4b30')
   for(const side of [-1,1])bolt(21*side,25,3.2,side*.6)
   ring(0,0,86,cream,2.5,-2.83,-1.23)
   ring(0,0,85,'#ffbe54',1,.1,.4)
   pop()
  }
  const needle=psi=>PI*(.75+(psi-10)/40)
  function pumpBase(side){
   wheel(side)
   g.lineJoin='round';g.lineCap='round'
   for(const [d,w] of [['M48 216 Q33 303 142 320 Q238 333 316 309 L353 301',12],
    ['M228 336 Q284 376 361 316',11]]){
    save(3,6);path(d,shadow,w+4);pop()
    path(d,ink,w+2);path(d,'#3e3333',w-3);save(0,-2);path(d,'#aa7c58',1.4);pop()
   }
   box(33,196,32,17,ink,5);box(34,198,30,13,tube(198,13,brass),4)
   box(41,197,15,38,ink,5);box(43,199,11,33,chrome(43,11),3)
   for(let j=0;j<4;j++)box(42,221+j*3,14,2,'#251a21')
   bolt(45,204,7)
   line(37,206,29,173,ink,7);line(36,204,29,173,'#cec69b',3)
   // Hinged feet and pump barrel.
   oval(357,352,96,27,shadow)
   for(let i=0;i<2;i++){
    save(365,345,i?-.07:.07)
    if(i)g.scale(-1,1)
    box(-7,-13,94,31,ink,8);box(-6,-12,92,25,tube(-12,25,iron),6)
    for(let j=0;j<9;j++){
     box(24+j*6,-9,4,18,'#211a24',2)
     box(24+j*6,-7,2,12,'#73615a',1)
    }
    bolt(18,-1,4)
    pop()
   }
   box(342,182,46,162,ink,7)
   box(345,182,40,160,chrome(345,40,orange),6)
   for(const y of [211,216,307,312]){
    box(345,y,40,2,'#57221c')
    box(346,y+1,38,2,chrome(346,38,brass))
   }
   box(339,175,52,19,ink,4);box(341,177,48,14,chrome(341,48),3)
   box(342,181,47,3,'#452b2d85')
   box(340,321,50,25,ink,4);box(342,322,46,20,chrome(342,46,iron),3)
   bolt(366,331,5)
   save(365,261)
   oval(0,0,16,32,ink);oval(0,-1,14,29,chrome(-14,28,brass));oval(0,-1,11,26,'#23514c')
   path('M0 -22L-7 -8H-3L-9 1H-4L-10 10H-2V18H2V10H10L4 1H9L3 -8H7Z',amber)
   pop()
   // Brass pressure release below the gauge.
   box(199,284,24,55,ink);box(201,287,20,48,chrome(201,20,brass))
   oval(211,340,34,17,shadow)
   box(178,321,66,29,ink,8);box(180,322,62,24,chrome(180,62,brass),5)
   oval(211,323,33,14,ink);oval(211,322,31,12,chrome(180,62,brass))
   oval(211,321,25,10,ink)
   gauge()
  }
  function tyre(q,act,t){
   layer('base'+q.tyre,()=>pumpBase(q.tyre))
   const pressure=q.pressure[q.tyre],a=needle(pressure)
   save(211,201,a)
   path('M-22 -4L58 2L-22 7Z','#61251166')
   path('M-21 -5L62 0L-21 5Z',ink)
   path('M-21 -3L56 0L-21 2Z','#bc321e')
   dot(0,0,8,ink);dot(0,0,6,tube(-6,12,brass));bolt(0,0,3)
   pop()
   ring(211,201,79,'#fff6c699',3,-2.85,-1.28)
   ring(211,201,78,'#ffedc339',7,.14,1.03)
   save(211,act?.id==='bleed'?319:308)
   box(-21,-1,42,13,chrome(-21,42,orange))
   oval(0,0,22,9,ink);oval(0,-1,20,8,tube(-9,15,['#ff9a48','#dd3013','#9d2212']))
   oval(-5,-4,9,2,'#ffdda6')
   pop()
   if(act?.id==='bleed')for(let i=0;i<6;i++){
    const f=mod(t*3+i*.163,1)
    box(180-f*27,312+sin(i*9)*8*f,2+f*3,1,'#d7e5dd88')
   }
   const y=50+q.pump*102
   box(353,y,24,176-y,ink)
   box(355,y,20,175-y,chrome(355,20))
   save(365,y)
   box(-19,-12,38,29,ink,4);box(-17,-11,34,25,chrome(-17,34,brass),3)
   box(-76,-17,152,34,ink,13)
   box(-74,-15,148,27,tube(-15,27,['#84321c','#ffc16b','#b95621','#80341d','#572222']),10)
   for(let i=0;i<6;i++){
    for(let j=-65;j<63;j+=10)line(j,-10+i*4+sin(j),j+10,-10+i*4+sin(j+10),i%2?'#3e161854':'#ffd28561',1)
   }
   box(-16,-17,32,32,ink,2);box(-14,-16,28,29,tube(-16,29),1)
   for(const side of [-1,1])box(side*59-3,-15,6,27,tube(-15,27,brass))
   bolt(0,-2,7)
   pop()
  }
  function bridge(){
   // A screw-adjusted truing stand. Leave a dark gap at each brass
   // finger so that the rim can be read without listening for rub.
   for(const side of [-1,1]){
    save(240,200);g.scale(side,1)
    box(153,-205,43,412,shadow,10)
    box(154,-211,34,420,ink)
    box(157,-211,28,420,chrome(157,28,iron))
    // The spoke counter takes the place of the top left clamp.
    for(const y of side<0?[146]:[-146,146]){
     box(141,y-22,59,44,ink,7);box(143,y-20,55,39,tube(y-20,39,metal),6)
     bolt(171,y,14,-.7)
    }
    box(80,-22,135,55,shadow,9)
    box(95,-23,133,46,ink,6)
    box(96,-21,129,42,tube(-21,42,iron),6)
    box(86,-29,12,58,ink,3);box(88,-27,8,54,tube(-27,54,brass),2)
    box(94,-31,83,62,ink,4);box(96,-29,77,57,tube(-29,57,orange),3)
    box(185,-33,27,66,ink,4);box(187,-31,23,62,tube(-31,62),3)
    for(let i=0;i<7;i++)line(189,-26+i*8,207,-16+i*8,'#4d3436',1.8)
    for(const sign of [-1,1]){
     save(148,sign*69)
     box(-11,-15,22,30,ink,4)
     box(-10,-14,20,26,tube(-14,26,brass),4)
     bolt(-1,-1,6)
     pop()
    }
    pop()
   }
  }
  function knob(dir,angle,press){
   save(240+dir*137,200+(press?3:0))
   dot(0,4,44,shadow)
   dot(0,0,44,ink);dot(0,0,42,tube(-42,84,brass))
   dot(0,0,39,ink)
   save(0,0,angle)
   for(let i=0;i<20;i++){
    g.rotate(PI/10);box(-3,-40,6,9,'#62362a',1)
    box(-3,-40,2,5,'#ffe0a3')
   }
   pop()
   dot(0,0,34,tube(-34,68,metal));dot(0,0,30,ink)
   dot(0,0,27,tube(-27,54,['#73937c','#28564e','#193e39']))
   g.scale(dir,1)
   path('M-12 -5H1V-15L16 0L1 15V5H-12Z',ink)
   path('M-12 -4H1V-12L14 0L1 12V4H-12Z',cream)
   pop()
  }
  let band
  function tread(){
   // A repeating lug pattern and continuous brake tracks. Wear marks
   // and engraved ticks stay with the wheel as it turns.
   const ctx=g
   band=document.createElement('canvas')
   band.width=108;band.height=560
   g=band.getContext('2d')
   seed=619
   box(0,0,108,560,chrome(0,108,iron))
   for(const side of [-1,1]){
    save(54,0);g.scale(side,1)
    box(18,0,36,560,ink)
    box(38,0,14,560,chrome(38,14))
    box(26,0,11,560,chrome(26,11,['#77371c','#d88b41','#ffc576','#a06132','#422634']))
    for(let j=0;j<90;j++){
     box(39+rand()*9,rand()*560,1,2+rand()*10,j%2?'#65382338':'#fff9cd4e')
     box(27+rand()*9,rand()*560,1,1+rand()*3,j%2?'#64342151':'#ffe7ac58')
    }
    for(let j=0;j<28;j++){
     save(0,20*j)
     path('M1 0L24 9L24 20L1 11Z','#211d26')
     path('M2 1L20 8L19 17L2 11Z','#564647')
     path('M2 1L21 8L18 10L2 4Z','#8f7260')
     box(22,1,3,7,'#4c3841')
     pop()
    }
    for(let i=0;i<7;i++){
     box(42,40+i*80,11,2,ink)
     box(42,42+i*80,11,1,cream)
    }
    pop()
   }
   g=ctx
  }
  const shift=d=>round(15*d/(1+1.3*max(0,abs(d)-.49)))
  function trueWheel(q,phase,press){
   if(!band)tread()
   g.imageSmoothingEnabled=false
   for(let j=10;j<390;j++){
    const u=q.rotation+(j-200)/80
    const line=mod(round(40+u*80),band.height)
    // Magnify the last half millimetre while keeping the tyre
    // between the spring-loaded feelers on a badly bent rim.
    const offset=shift(runout(q,u))
    g.drawImage(band,0,line,108,1,186+offset,j,108,1)
   }
   const seen=mod(round(q.rotation),spokes)
   // One orange reflector provides a landmark on a full spin.
   const pos=mod(q.rotation+10,20)-10
   const oy=200-pos*80
   if(oy>-24&&oy<424){
    save(240+shift(q.rim[0]),oy)
    for(const d of [-1,1]){
     box(d*31-6,-16,12,32,ink,2)
     box(d*31-5,-15,10,29,tube(-15,29,orange),1)
     for(let i=-12;i<15;i+=4)box(d*31-4,i,8,1,amber)
    }
    pop()
   }
   layer('calipers',bridge)
   for(const side of [-1,1]){
    save(240,200);g.scale(side,1)
    const d=side*runout(q)
    const finger=max(61,54+shift(d))
    box(finger,-9,109-finger,18,ink);box(finger+2,-7,107-finger,14,tube(-7,14))
    for(let i=finger+13;i<94;i+=5)line(i,-7,i-4,6,ink,2)
    box(finger,-11,11,22,ink,2);box(finger+2,-10,7,20,tube(-10,20,brass),2)
    pop()
    knob(side,phase*side,press===side)
   }
   // The pointers on the stand mark the next pair of spoke nipples.
   save(70,56)
   box(-44,-25,88,46,ink,5)
   box(-42,-23,84,40,tube(-23,40,brass),4)
   box(-38,-19,76,32,'#2c1822',4)
   label(String(seen+1).padStart(2,'0')+' / 20',0,4,15,cream)
   pop()
  }
  function draw(q,t,hand,moving,phase,press){
   g.clearRect(0,0,480,400)
   layer('mat',mat)
   save()
   g.beginPath();g.roundRect(17,18,446,361,10);g.clip()
   if(q.tab===0)tyre(q,hand,t)
   if(q.tab===1)BikeStandArt.chain(g,{...q,moving,tool:q.result?'free':q.tool},t,link)
   if(q.tab===2)trueWheel(q,phase,press)
   pop()
  }
  return {draw}
 }
 function open(host,s,api){
  const log=service(s)
  let q=log.bench
  const root=document.createElement('section')
  root.className='v60 bike-stand'
  root.style.setProperty('--bench','url("'+asset('worktop.png')+'")')
  root.innerHTML='<div class="v60-set"><div class="v60-board" tabindex="0" role="application">'+
   '<canvas width="480" height="400"></canvas></div>'+
   '<aside class="v60-card"><div class="v60-title"><small></small><b></b></div>'+
   '<div class="bs-jobs"></div><div class="bs-tools"></div><div class="bs-meter"></div>'+
   '<div class="v60-tip" role="status"></div><nav></nav></aside></div>'
  host.appendChild(root)
  const find=k=>root.querySelector(k),board=find('.v60-board')
  const paper=find('.v60-card'),menu=find('.bs-jobs'),tools=find('.bs-tools')
  const meter=find('.bs-meter'),tip=find('.v60-tip'),nav=find('nav')
  const art=workshop(find('canvas').getContext('2d'))
  let hand,frame,last=0,t=0,moving=0,velocity=0,action=0,twist=0,saveAt=0
  let msg='',until=0,keys=false,pedalled=0,rubbing=false,dirty=true
  const fx=(id,gain=.5)=>api.fx(id,gain)
  const focus=()=>board.focus({preventScroll:true})
  const set=(el,str)=>{if(el.textContent!==str)el.textContent=str}
  function note(str,delay=2.5){
   msg=str;until=t+delay
  }
  const button=(id,label,pressed)=>'<button type="button" data-job="'+id+'"'+(pressed==null?'':' aria-pressed="'+pressed+'"')+'>'+label+'</button>'
  function instructions(){
   if(q.result)return log.last.note
   if(until>t)return msg
   if(q.tab===0)return keys?'F or R selects a tyre. Pump with ↓ and ↑. Hold B to bleed.':
    'Match the marked pressures. Slide the handle up and down. Hold the red valve to bleed air.'
   if(q.tab===1&&q.touched){
    const {grit,dry,excess}=film(q)
    if(grit<=.15){
     if(dry>.18&&q.tool!=='oil')return 'The grit is off. Pick Oil and turn the pedal again.'
     if(dry<=.18&&excess>.18&&q.tool!=='rag')return 'Every roller is oiled. Pick Rag to wipe the excess.'
     if(dry<=.18&&excess<=.18)return 'The chain is ready.'
    }
   }
   if(q.tab===1)return keys?'R rag · O oil · I inspect. Hold Space to backpedal. Watch the red link come round.':
    q.tool==='oil'?'Backpedal at a steady pace. Watch for the red link to come round. Wipe off any drips.':
    q.tool==='free'?'Turn the pedal backwards to inspect. Look for golden rollers and wipe away drips.':
    'Turn the pedal backwards. Wipe the grit, oil each roller, then wipe the excess.'
   return keys?'Space spins or stops. ↑ ↓ step through spokes. ← → pull the rim toward the wider gap.':
    handWords('Drag to spin. Tap to stop at a rub. Pull the rim toward the wider gap with the brass wheels.')
  }
  function update(){
   if(q.result)return
   if(!q.tab){
    const now=q.pressure[q.tyre]
    set(meter,(q.tyre?'Rear':'Front')+'   '+now.toFixed(1)+' psi')
   }else if(q.tab===1){
    const {grit,dry,excess}=film(q)
    set(meter,grit>.15?'Grit between rollers':dry>.18?'Dry rollers':excess>.18?'Oil on the plates':'Quiet and smooth')
   }else{
    const d=runout(q)
    const state=abs(d)>.49?(d<0?'Left rub':'Right rub'):abs(d)<.1?'Centred':d<0?'Left':'Right'
    set(meter,state+'   '+abs(d).toFixed(1)+' mm')
    set(tools.querySelector('[data-job="spin"]'),abs(velocity)>.1?'Stop':'Spin')
   }
   set(tip,instructions())
   nav.lastElementChild.disabled=!q.touched
  }
  function show(){
   const result=q.result&&log.last
   const ride=rides[q.ride]
   set(find('small'),result?'Bench test  ·  Best '+log.best.toFixed(1):'Workshop  ·  '+(log.jobs+Number(!q.checked)))
   set(find('.v60-title b'),ride[0])
   menu.innerHTML=jobs.map((label,i)=>button(i,label,!result&&i===q.tab)).join('')
   root.dataset.view=result?'result':['air','drive','rim'][q.tab]
   if(result){
    // Each mark sits under its job, in the row the tools had.
    tools.innerHTML=result.grades.map((v,i)=>'<b aria-label="'+jobs[i]+' '+round(v*100)+' percent" role="img">'+round(v*100)+'%</b>').join('')
    set(meter,result.score.toFixed(1)+' / 10')
    set(tip,result.note)
    nav.innerHTML=button('edit','Adjust')+button('new','Next job')+button('ride','Ride')
   }else{
    if(q.tab===0)tools.innerHTML=button('front','Front · '+ride[1]+' psi',!q.tyre)+button('rear','Rear · '+ride[2]+' psi',!!q.tyre)
    if(q.tab===1)tools.innerHTML=button('rag','Rag',q.tool==='rag')+button('oil','Oil',q.tool==='oil')+button('free','Inspect',q.tool==='free')
    if(q.tab===2)tools.innerHTML=button('prev','Previous')+button('spin','Spin')+button('next','Next')
    nav.innerHTML=button('advance',q.tab===2?'Tyres':jobs[q.tab+1]+' ›')+button('check','Check bike')
    update()
   }
   dirty=true
   board.setAttribute('aria-label','Bicycle repair. '+instructions()+' Number keys 1 to 3 choose tyres, chain or wheel. Enter checks the bike.')
  }
  function stop(){
   hand=null;velocity=0;moving=0;dirty=true
  }
  function step(i){
   velocity=0
   q.rotation=mod(round(q.rotation)+i,spokes)
   fx('click',.36)
  }
  function spin(){
   if(abs(velocity)>.1){step(0);return}
   velocity=4.8;fx('pedal')
  }
  function wrench(side){
   velocity=0
   trim(q,side)
   action=side*(t+.25)
   twist+=side*.62
   fx('peg')
  }
  function select(id){
   if(hand)return
   until=0
   if(id==='ride'){api.ride();return}
   if(id==='check'){
    const r=check(log,s.day)
    if(!r)return
    if(q.recorded==null||r.score>q.recorded){
     q.recorded=r.score
     const id='bike-shop-'+log.jobs
     const note='I tuned the bicycle for the '+rides[q.ride][0].toLowerCase()+'. '+r.score.toFixed(1)+' / 10. '+r.note
     const entry=s.discover.journal?.days?.find(d=>d.id===id)
     if(entry)entry.note=note
     else window.Journal?.remember(s,id,note)
    }
    fx('bikeBell',.62);stop()
   }else if(id==='new'){
    q=log.bench=fresh(log.jobs,s.rain>.34,q.ride)
    fx('slide');stop()
   }else if(id==='edit'){
    q.result=false
    fx('page')
   }else if(id==='advance'||['0','1','2'].includes(id)){
    q.tab=id==='advance'?(q.tab+1)%3:+id
    q.result=false;stop();fx('slide')
   }else if(id==='front'||id==='rear'){
    q.tyre=+(id==='rear');fx('chargeIn',.45)
   }else if(['rag','oil','free'].includes(id)){
    q.tool=id;moving=0;fx(id==='rag'?'cloth':'click')
   }else if(id==='prev'||id==='next')step(id==='prev'?-1:1)
   else if(id==='spin')spin()
   show();api.save();focus()
  }
  function point(e){
   const b=board.getBoundingClientRect()
   return [(e.clientX-b.left)*480/b.width,(e.clientY-b.top)*400/b.height]
  }
  function start(id,p={}){
   hand={id,...p}
   if(id==='bleed')fx('slide',.57)
   if(id==='pump')fx('click',.4)
  }
  function down(e){
   if(e.button!==0||hand)return
   e.preventDefault()
   keys=false;focus();until=0
   const [x,y]=point(e)
   if(q.result){select('edit');return}
   if(!q.tab){
    if(hypot(x-211,y-320)<43)start('bleed')
    else if(x>275&&y<221)start('pump',{y,old:q.pump})
    else note('The wooden handle slides vertically. The red button lets air out.')
   }else if(q.tab===1){
    if(hypot(x-344,y-200)<158)start('crank',{a:atan2(y-200,x-344),when:t})
    else if(x<205)select(q.tool==='rag'?'oil':'rag')
   }else{
    if(abs(x-240)>66&&abs(y-200)<64)wrench(x<240?-1:1)
    else{
     velocity=0
     start('rim',{last:y,when:t,dy:0,speed:0})
    }
   }
   if(hand){hand.pointer=e.pointerId;hand.stamp=e.timeStamp;board.setPointerCapture(e.pointerId)}
   dirty=true;update()
  }
  function push(h){
   const old=q.pump
   pump(q,h)
   if(q.pump>=1&&old<1)fx('drop',.25)
   if(q.pump<=0&&old>0)fx('slide',.38)
   dirty=true
  }
  function crank(a,dt){
   pedal(q,a,dt)
   moving=a/tau/max(.001,dt)
   pedalled+=a
   if(pedalled>1.65){
    const {drive}=film(q)
    fx('pedal',.13+.47*(1-drive))
    pedalled=0
   }
   dirty=true
  }
  function move(e){
   if(!hand||hand.pointer!==e.pointerId)return
   const [x,y]=point(e)
   const dt=clamp((e.timeStamp-hand.stamp)/1000,.001,.24)
   hand.stamp=e.timeStamp
   if(hand.id==='pump'){
    const h=hand.old+(y-hand.y)/102
    push(h)
    if(h<0||h>1){hand.y=y;hand.old=q.pump}
   }else if(hand.id==='crank'){
    if(hypot(x-344,y-200)<16)return
    const a=atan2(y-200,x-344)
    const delta=atan2(sin(hand.a-a),cos(hand.a-a))
    if(delta>0){crank(delta,dt);until=0}
    hand.reverse=delta>=0?0:(hand.reverse||0)-delta
    if(hand.reverse>.24)note('Backpedal counterclockwise.',1.3)
    hand.a=a
    hand.when=t
   }else if(hand.id==='rim'){
    const dy=hand.last-y
    hand.dy+=abs(dy)
    q.rotation=mod(q.rotation+dy/80,spokes)
    hand.speed=clamp(.68*hand.speed+.32*dy/80/dt,-14,14)
    hand.last=y;hand.when=t
   }
   dirty=true
  }
  function end(e){
   if(!hand||hand.pointer!==e.pointerId)return
   if(hand.id==='rim'){
    velocity=(t-hand.when<.1&&abs(hand.speed)>2.8&&hand.dy>34&&e.type==='pointerup')?hand.speed:0
    if(!velocity)step(0)
   }
   hand=null;moving=0;dirty=true;api.save()
  }
  function key(e){
   if(e.altKey||e.metaKey||e.ctrlKey)return false
   const k=e.key.toLowerCase()
   if(k==='escape'||k==='tab')return false
   if(e.target instanceof HTMLButtonElement&&e.target.matches(':focus-visible')&&(k===' '||k==='enter'))return false
   if(hand||e.repeat)return true
   keys=true;until=0
   if(['1','2','3'].includes(k))select(String(+k-1))
   else if(q.result){
    if(k==='enter')select('ride')
    else if(k==='n')select('new')
    else if(k==='e')select('edit')
   }else if(k==='enter')select('check')
   else if(!q.tab){
    if(k==='f'||k==='r')select(k==='f'?'front':'rear')
    if(k==='arrowdown'||k==='arrowup')start('pump',{key:k,d:k==='arrowdown'?1:-1})
    if(k==='b')start('bleed',{key:k})
   }else if(q.tab===1){
    if(k==='r'||k==='o'||k==='i')select(k==='r'?'rag':k==='o'?'oil':'free')
    if(k===' ')start('crank',{key:k})
   }else{
    if(k===' ')select('spin')
    if(k==='arrowdown'||k==='arrowup')step(k==='arrowdown'?-1:1)
    if(k==='arrowleft'||k==='arrowright')wrench(k==='arrowleft'?-1:1)
   }
   update();dirty=true
   return true
  }
  function release(e){
   if(hand?.key===e.key.toLowerCase())end(e)
  }
  function blur(){
   stop();last=0
  }
  function frameAt(now){
   const dt=last?clamp((now-last)/1000,0,.075):0;last=now
   if(document.hidden){last=0;frame=requestAnimationFrame(frameAt);return}
   t+=dt
   if(hand?.id==='bleed'){bleed(q,dt);dirty=true}
   if(hand?.id==='pump'&&hand.key)push(q.pump+dt*hand.d*1.75)
   if(hand?.id==='crank'){
    if(hand.key)crank(dt*4,dt)
    else if(t-hand.when>.13){moving=0;dirty=true}
   }
   if(velocity){
    q.rotation=mod(q.rotation+dt*velocity,spokes)
    velocity*=exp(-dt*.155)
    if(abs(velocity)<1.25)step(0)
    dirty=true
   }
   if(!q.result&&q.tab===2){
    const rub=abs(runout(q))>.49
    if(rub&&!rubbing)fx('slide',.54)
    rubbing=rub
   }
   if(action&&abs(action)<t){action=0;dirty=true}
   if(until&&until<t){until=0;dirty=true}
   if(dirty){
    art.draw(q,t,hand,moving,twist,Math.sign(action));update()
    dirty=false
   }
   if(hand&&t>saveAt){saveAt=t+1.8;api.save()}
   frame=requestAnimationFrame(frameAt)
  }
  // A tap immediately after a circular drag can lose its browser
  // click on touchscreens. Act on release and consume that click.
  let tap,ignoreUntil=0
  paper.onpointerdown=e=>{
   if(!e.isPrimary||e.pointerType!=='touch')return
   const b=e.target.closest('button[data-job]')
   if(b&&!b.disabled)tap={b,x:e.clientX,y:e.clientY,id:e.pointerId}
  }
  paper.onpointercancel=()=>{tap=null}
  paper.onpointerup=e=>{
   if(!tap||tap.id!==e.pointerId)return
   const {x,y,b}=tap
   tap=null;ignoreUntil=performance.now()+500
   if(hypot(e.clientX-x,e.clientY-y)>15||b.disabled)return
   keys=false;select(b.dataset.job)
  }
  paper.addEventListener('touchend',e=>{
   if(e.cancelable&&performance.now()<ignoreUntil)e.preventDefault()
  },{passive:false})
  paper.onclick=e=>{
   const b=e.target.closest('button[data-job]')
   if(!b||b.disabled||(e.detail&&performance.now()<ignoreUntil))return
   keys=e.detail===0;select(b.dataset.job)
  }
  board.onpointerdown=down;board.onpointermove=move
  board.onpointerup=board.onpointercancel=board.onlostpointercapture=end
  window.addEventListener('keyup',release)
  window.addEventListener('blur',blur)
  document.addEventListener('visibilitychange',blur)
  show();focus();frame=requestAnimationFrame(frameAt)
  return {key,destroy(){
   cancelAnimationFrame(frame)
   window.removeEventListener('keyup',release)
   window.removeEventListener('blur',blur)
   document.removeEventListener('visibilitychange',blur)
   window.BikeStandArt?.clear()
   api.save()
  }}
 }
 return {open,model,bonus}
})()
