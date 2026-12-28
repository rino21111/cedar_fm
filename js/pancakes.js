/* The kitchen griddle. Portions set the thickness, and the heat stored
   in the iron is independent of the knob. Times are in stove seconds. */
window.Pancakes=(()=>{
 'use strict'
 const {sin,cos,abs,atan2,hypot,max,min,round,floor,sqrt,PI,exp}=Math,T=PI*2
 const clamp=(x,a=0,b=1)=>max(a,min(x,b)),mix=(a,b,t)=>a+(b-a)*t
 const panX=232,panY=192,panR=147
 // Fit the whole side plate alongside the hob. Keep stored batter
 // positions, touch targets and keyboard pours in skillet coordinates.
 const panLeft=59,panScale=.9,plateX=28,plateY=355,dishX=-22,dishY=59
 const fresh=()=>({phase:'mix',flour:0,milk:0,egg:false,whisk:0,
  heat:5,temp:25,fat:0,burn:0,left:3.15,pan:[],stack:[],toppings:[]})
 const consistency=q=>clamp((q.milk+42)/(q.flour+1)*91/152,.45,1.6)
 const smoothness=q=>clamp(q.whisk/4.5)
 const ready=q=>q.flour>=35&&q.egg&&q.milk>=40&&q.whisk>=1.2
 const batterVolume=q=>3.15*(q.flour+q.milk+50)/250
 const portion=q=>q.pan.length+q.stack.length
 // A little dish beside the stove, something different each morning.
 const fruits={blueberry:'Blueberries',banana:'Banana slices',raspberry:'Raspberries'}
 const fruitOn=day=>Object.keys(fruits)[((day||1)-1)%3]
 const batch=s=>({...fresh(),fruit:fruitOn(s.day)})
 const canPour=q=>q.left>=.29&&portion(q)<3
 const thickness=(q,dose)=>clamp(dose**.32/consistency(q)**.65,.62,1.6)
 const radius=(q,dose)=>clamp(57*sqrt(dose/thickness(q,dose)),29,82)
 function place(q,x,y,r){
  // Pull the stream onto the flat part of the griddle, away from an
  // earlier pool. Leave the last few pixels of spread to the batter.
  for(let i=0;i<8;i++){
   for(const c of q.pan){
    const d=hypot(x-c.x,y-c.y),reach=c.r+r+3
    if(d<reach){
     const a=atan2(y-c.y,x-c.x)
     x=c.x+reach*cos(a);y=c.y+reach*sin(a)
    }
   }
   const dist=max(1,hypot(x-panX,y-panY)),shrink=min(1,(panR-r)/dist)
   x=panX+(x-panX)*shrink;y=panY+(y-panY)*shrink
  }
  if(q.pan.some(c=>hypot(c.x-x,c.y-y)<c.r+r-3))return null
  return {x,y}
 }
 // Thin batter laid down first. It browns on its own until a ladleful
 // covers it, so the lines come out darker than the pancake around them.
 const reserve=.45
 function draw(q,line,x,y){
  const d=hypot(x-panX,y-panY),k=min(1,(panR-7)/max(1,d))
  x=round(panX+(x-panX)*k);y=round(panY+(y-panY)*k)
  if(q.left<reserve||line.p.length>=320||q.pan.some(c=>hypot(c.x-x,c.y-y)<c.r+7))return false
  const n=line.p.length,run=n?hypot(x-line.p[n-2],y-line.p[n-1]):12
  if(n&&run<4)return true
  q.left-=run*.0006
  line.p.push(x,y)
  return true
 }
 function begin(q){
  const line={p:[],crust:0};(q.marks??=[]).push(line)
  return line
 }
 // Batter reaching a little past the pool stays on as an ear or a whisker.
 function absorb(q,c){
  const loose=[],kept=[]
  for(const m of q.marks||[]){
   const near=[]
   for(let i=0;i<m.p.length;i+=2)near.push(hypot(m.p[i]-c.x,m.p[i+1]-c.y)/c.r)
   if(!near.some(d=>d<1.04)){loose.push(m);continue}
   let run
   near.forEach((d,i)=>{
    const joins=d<1.42
    if(!run||run.joins!==joins){run={p:[],crust:m.crust,joins};(joins?kept:loose).push(run)}
    const x=m.p[i*2],y=m.p[i*2+1]
    if(joins)run.p.push(round((x-c.x)/c.r*65),round((y-c.y)/c.r*65))
    else run.p.push(x,y)
   })
  }
  const plain=({p,crust})=>({p,crust})
  q.marks=loose.map(plain)
  if(kept.length)c.marks=kept.map(plain)
 }
 // Early fruit sinks through to the iron and shows on the good side.
 function drop(c,x,y){
  if(c.turned||c.heat>.72||c.fruit?.length>=9)return false
  let u=(x-c.x)/c.r*65,v=(y-c.y)/c.r*65
  const k=min(1,54/max(1,hypot(u,v)))
  ;(c.fruit??=[]).push([round(u*k),round(v*k),round(100*clamp(1.15-c.heat*1.7))/100])
  return true
 }
 const pictured=c=>!!c.marks?.some(m=>m.p.length>6&&m.crust-c.crust[0]>.22)
 function pour(q,x,y,size){
  if(!canPour(q))return
  const dose=min(q.left,clamp(size,.29,2.6)),r=radius(q,dose)
  const spot=place(q,x,y,r)
  if(!spot)return
  q.left-=dose
  q.temp=max(22,q.temp-7*dose)
  q.pan.push({...spot,dose,r,slot:portion(q)+1,seed:portion(q)*83+round(x+y),heat:0,crust:[0,0],
    butter:q.fat,scorch:clamp(q.burn),turned:false})
  absorb(q,q.pan.at(-1))
  q.fat*=.86
  return true
 }
 function step(q,dt){
  // Large batches cool the pan. A warm centre sets the crumb before it
  // browns, whereas excessive direct heat colours the outside first.
  const watts=q.heat?73+22*q.heat:22
  q.temp+=(watts-q.temp)*(1-exp(-dt/(q.heat?4.6:10)))
  q.fat*=exp(-dt*.013)
  q.burn+=q.fat*dt*clamp((q.temp-190)/47)*.18
  const brown=(heat,depth)=>max(0,(heat-92)/83)**1.72*dt*.073/sqrt(depth)
  for(const m of q.marks||[])if(m.p.length){
   const edge=hypot(m.p[0]-panX,m.p[1]-panY)/panR
   m.crust=min(3,m.crust+brown(q.temp*(1-.11*edge**2),.62))
  }
  for(const c of q.pan){
   const edge=hypot(c.x-panX,c.y-panY)/panR
   const heat=q.temp*(1-.11*edge**2)
   const depth=thickness(q,c.dose)
   const side=+c.turned
   c.heat=min(4,c.heat+max(0,heat-54)*dt/(2120*depth))
   c.crust[side]=min(3,c.crust[side]+max(0,(heat-92)/83)**1.72*dt*(.073+side*.032)/sqrt(depth))
   if(!side)for(const m of c.marks||[])m.crust=min(3,m.crust+brown(heat,depth))
  }
 }
 function turn(c,stroke){
  c.turned=true
  c.set=c.heat
  c.fold=clamp((.55-c.heat)*2.25)+clamp((.66-stroke)*1.3)
 }
 function quality(q){
  const batch=q.stack
  const avg=fn=>batch.reduce((v,c)=>v+fn(c),0)/batch.length
  const ratio=consistency(q)
  const batter=clamp(1-abs(ratio-1)*1.82-max(0,4.1-q.whisk)*.17-max(0,q.whisk-6)*.094)
  const color=avg(c=>clamp(1-abs(c.crust[0]-1)*.81-abs(c.crust[1]-.82)*.56-c.scorch*.27))
  const crumb=avg(c=>clamp(1-max(0,1-c.heat)*1.7-max(0,c.heat-1.22)*.82-.42*c.fold))
  const finish=avg(c=>clamp(1-c.fold*.8-max(0,.35-c.butter)*.59-max(1-c.dose,(c.dose-1)/2)*.36))
  // A raw centre or burnt crust cannot be rescued by good measuring.
  const cooked=avg(c=>clamp(c.heat/.87)*clamp((2.32-max(...c.crust))/.78))
  const score=round(100*(batter*.28+color*.32+crumb*.25+finish*.15)*(.42+.58*cooked))/10
  const worst=min(color,batter,crumb,finish)
  // Blame whatever cost the most, not the first thing that was off.
  const measured=abs(ratio-1)*1.82,beaten=(q.whisk-6)*.094
  const mixed=measured>=max((4.1-q.whisk)*.17,beaten)
  const shade=sign=>avg(c=>max(0,(c.crust[0]-1)*sign)*.81+max(0,(c.crust[1]-.82)*sign)*.56)
  const dark=shade(1),pale=shade(-1),burnt=avg(c=>c.scorch)*.27
  const folded=avg(c=>c.fold)*.8,torn=avg(c=>clamp((.55-c.set)*2.25))*.8
  const dry=avg(c=>max(0,.35-c.butter))*.59,uneven=avg(c=>max(1-c.dose,(c.dose-1)/2))*.36
  const note=avg(c=>max(...c.crust))>1.82?'Scorched crust. Lower the flame and check underneath sooner.':
   avg(c=>c.heat)<.78?'Wet in the centre. Let more bubbles open and cook both sides.':
   score>=9?'Golden edges, soft centres and a fine, airy crumb.':
   worst===batter?(mixed&&ratio<1?'A dense crumb. Thin the batter with a splash of milk.':
    mixed?'The batter ran thin. Try a little less milk.':
    beaten>0?'A little chewy. Stop whisking when just combined.':'Flour pockets in the middle. Whisk in wider circles.'):
   worst===finish||folded>.256?(folded>=max(dry,uneven)?(torn>folded/2?'The first side tore. Let the bubbles open before flipping.':
     'A folded edge. Slide under the centre and flick all the way through.'):
    dry>uneven?'Dry edges. A little butter helps the cakes lift.':'Uneven thickness. Try a medium ladleful.'):
   worst===crumb?(avg(c=>c.heat)<1?'Still wet inside. Give the second side longer over a lower flame.':'A little dry inside. Plate the second side sooner.'):
   burnt>max(dark,pale)?'Burnt butter speckled the crust. Lower the flame before adding more.':
   dark>pale?'Toasted a shade too far. The iron stays hot between pours.':'Pale in patches. Give the iron time to warm between pours.'
  return {score,note,grades:[batter,color,crumb,finish].map(n=>round(n*100)/10),count:batch.length}
 }
 // Whoever is at the table takes the top one.
 const top=q=>q?.phase==='served'?q.stack[q.stack.length-1-(q.eaten||0)]:null
 function bite(s,guest){
  const q=s.pancakes
  if(q?.phase!=='served')return null
  if(guest)q.shared=(q.shared||0)+1
  if(++q.eaten<q.stack.length)return null
  q.phase='result'
  const result=q.result={...quality(q),day:s.day}
  if(q.shared)result.shared=q.shared
  s.discover.lastPancakes=result
  if(!(s.discover.bestPancakes?.score>=result.score))s.discover.bestPancakes=result
  return result
 }
 // Objects share the brewer's close-up resolution and light direction.
 const ink='#391a20',cream='#fff0bd',white='#fffad8',wood='#713218',blue='#28514f'
 const glaze=['#40262a','#477f71','#92baa0','#508579','#37605e','#153538','#18242b','#3d6763','#211721']
 const steel=['#321b27','#937472','#ffedb2','#fff7da','#c98b60','#684539','#3b2a33','#d99862','#391b21']
 const enamel=['#8f4939','#f8dc9d','#fff7d4','#edca86','#b96d41','#9b4931','#673536','#ae6a4b','#552c2c']
 const cache=new Map()
 function drawing(g){
  let seed=70
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  function paint(c,w){
   if(w){g.lineWidth=w;g.strokeStyle=c;g.stroke()}
   else{g.fillStyle=c;g.fill()}
  }
  function stops(grad,cs){cs.forEach((c,i)=>grad.addColorStop(i/(cs.length-1),c));return grad}
  const grad=(x,y,X,Y,...cs)=>stops(g.createLinearGradient(x,y,X,Y),cs)
  const light=(x,y,r,...cs)=>stops(g.createRadialGradient(x,y,0,x,y,r),cs)
  function oval(x,y,w,h,c,b=0,a=0){
   g.beginPath();g.ellipse(x,y,w,h,a,0,T);paint(c,b)
  }
  function arc(x,y,w,h,s,e,c,b=1){
   g.beginPath();g.ellipse(x,y,w,h,0,s,e);paint(c,b)
  }
  function path(c,p,b=0){
   g.beginPath();g.moveTo(p[0],p[1])
   for(let i=2;i<p.length;){
    if(p[i]==='q'){g.quadraticCurveTo(...p.slice(i+1,i+5));i+=5}
    else if(p[i]==='b'){g.bezierCurveTo(...p.slice(i+1,i+7));i+=7}
    else{g.lineTo(p[i],p[i+1]);i+=2}
   }
   paint(c,b)
  }
  function edge(c,p,w=2,l=ink){path(c,p);path(l,p,w)}
  function dot(x,y,w,h,c){g.fillStyle=c;g.fillRect(round(x),round(y),w,h)}
  function position(x,y,a=0,w=1,h=w){g.save();g.translate(x,y);g.rotate(a);g.scale(w,h)}
  function shadow(x,y,r,h,a=1){
   position(x,y,0,r,h);g.globalAlpha*=a
   oval(0,0,1,1,light(0,0,1,'#210c1ce3','#240b18ad','#260d1988','#180e1400'))
   g.restore()
  }
  // Cache static metal, glaze and each shade of the crust. Freed on exit.
  function tile(key,w,h,fn,texture=6){
   if(!cache.has(key)){
    const el=document.createElement('canvas');el.width=w;el.height=h
    const scene=g
    g=el.getContext('2d')
    position(w/2,h/2)
    seed=997;fn()
    g.restore()
    const data=g.getImageData(0,0,w,h),d=data.data
    for(let i=0;i<d.length;i+=4)if(d[i+3]){
     const l=(rand()-.5)*texture
     d[i]+=l;d[i+1]+=l;d[i+2]+=l
    }
    g.putImageData(data,0,0);g=scene
    cache.set(key,el)
   }
   g.drawImage(cache.get(key),-w/2,-h/2)
  }
  function willow(w,h){
   shadow(10,12,w*1.12,h*1.24)
   oval(0,6,w,h,ink)
   oval(0,4,w-1,h-1,grad(-w,0,w,0,...enamel))
   oval(0,0,w,h,ink)
   oval(0,0,w-1.6,h-1.6,grad(0,-h,0,h,'#fffed8','#ead399','#f4ddbc','#c68557'))
   oval(0,0,w-4,h-4,blue,2.5)
   oval(0,0,w-7,h-7,blue,1)
   oval(0,0,w*.77,h*.77,grad(0,-h*.77,0,h*.77,'#ad774b','#e9cc96','#ffeabe','#ffefc6','#fcdea0'))
   oval(0,0,w*.72,h*.72,'#39777b9c',1)
   if(w>80)for(let i=0;i<48;i++){
    const a=T*i/48
    position(w*.86*cos(a),h*.86*sin(a),a+PI/2)
    oval(0,0,1.7,1.4,blue)
    for(const d of [-1,1])oval(5*d,0,3.4,1.4,'#37605a',0,-d*.66)
    g.restore()
   }
   arc(0,0,w-2,h-2,-3,-1.42,'#fffbe4',2)
  }
  function basin(){
   shadow(12,62,162,115)
   const body=[-146,-6,'q',-135,138,0,138,'q',135,138,146,-6,-146,-6]
   edge(grad(-146,0,146,0,...glaze),body,3)
   g.save();g.clip()
   for(const i of [5,10,15,29,32]){
    arc(0,i,145-i*.19,110,0,PI,'#2013188a',2)
    arc(0,i-2,145-i*.19,110,0,PI,i>20?'#94c9aa66':'#cbd5a299',2)
   }
   for(let i=0;i<530;i++)dot(rand()*290-145,rand()*110+41,1,1,'#24151a55')
   g.restore()
   oval(0,0,148,114,ink)
   oval(0,0,146,112,grad(-68,-88,56,107,'#fff8c4','#f4dfaa','#fae3ba','#e4b57b','#b4723b'))
   oval(0,0,139,106,'#366052',3)
   oval(0,0,135,103,light(33,44,172,'#ffeec2','#f1d7a1','#e5b681','#b16943','#874135','#653435'))
   arc(-2,-1,141,109,PI+.17,1.49*PI,white,3)
   arc(0,0,142,109,.68,1.82,'#ffdfa5',2)
   for(let i=0;i<72;i++){
    const a=rand()*T,u=rand()*.12+.86
    dot(cos(a)*130*u,sin(a)*100*u,1,2,'#76392b44')
   }
  }
  function bag(){
   shadow(6,48,66,70)
   edge(grad(-50,0,47,0,'#9b4622','#e8a052','#ffdc91','#fabf6b','#b05b2b','#6d3124'),
    [-43,-29,43,-29,50,58,42,83,-42,82,-51,56,-43,-29])
   edge('#d47e38',[-36,-13,-22,11,-27,73,-42,82,-48,49,-36,-13],1,'#9c5127')
   path('#8b401b',[-45,69,-33,55,-43,45],1)
   for(const p of [24,27,66,69])dot(-28,p,70,2,'#9e3623')
   oval(7,47,29,16,'#a73721')
   oval(7,47,26,13,'#ffe4a1',1)
   for(let i=0;i<3;i++){
    position(5,56,(i-1)*.5)
    dot(0,-18,1,17,cream)
    for(let j=0;j<3;j++)for(const k of [-1,1])oval(1.7*k,-8-j*3,2.7,1.1,cream,0,-k*.88)
    g.restore()
   }
   edge(grad(0,-31,0,18,'#884526','#b06d36','#f0b455'),[-43,-29,-17,-39,31,-34,45,-18,38,11,-39,12,-43,-29],1.6)
   path(light(-12,-22,52,white,'#ffeabb','#d9a66c'),[-41,-8,-29,-19,-18,-17,-1,-28,11,-22,20,-24,31,-14,40,-7,36,7,-34,11])
   for(let i=0;i<130;i++)dot(rand()*69-34,-14+rand()*18,rand()*2,1,i%3?white:'#c7824c')
   edge('#edac5b',[-43,-6,-21,4,23,6,44,-4,48,4,24,14,-24,12,-46,5,-43,-6],1.3,'#9e5225')
   path('#ffdd94',[-42,-5,-23,5,24,7,43,-3],2)
  }
  function jug(){
   shadow(10,46,63,48)
   oval(46,12,23,31,'#32202b',11)
   oval(46,12,23,31,'#ceaa85',8)
   oval(46,12,23,31,'#ffface',2)
   const p=[-45,2,-41,44,'q',-34,78,11,75,'q',43,70,44,45,46,-3,-45,2]
   edge(grad(-46,0,49,0,'#a5765d','#fff4cc','#ffe0a1','#b07855','#5b3732'),p,2)
   g.save();g.clip()
   dot(-45,26,91,55,grad(-47,0,46,0,'#e6bd82','#fffaec','#fff2bc','#efd3a0','#bc7d53'))
   for(const side of [-1,1])dot(side*35,16,3,49,'#ffebbd96')
   for(let i=0;i<6;i++)dot(3,33+i*6,i%2?7:15,2,'#a61f16')
   g.restore()
   oval(0,1,47,34,'#5c3126')
   oval(0,0,47,33,'#ffe6b7')
   oval(0,0,44,30,grad(0,-32,0,30,'#714038','#af8069','#e1a875'))
   edge('#cd9c74',[-32,-22,-59,-20,-43,4],2,cream)
   oval(1,5,41,24,grad(0,-14,0,28,'#f7dfb2','#fffbe6'))
   arc(0,0,46,32,-2.13,-.4,white,2)
   dot(-31,34,4,14,'#fffde6')
  }
  function egg(cracked){
   shadow(5,6,42,26)
   function shell(x,y,a){
    position(x,y,a)
    const p=[-30,3,'b',-30,-27,41,-26,31,4,'b',26,31,-30,26,-30,3]
    edge(light(-10,-10,38,'#ffefaf','#edaa5c','#bd6536','#612831'),p,1.7)
    for(let i=0;i<32;i++)dot(rand()*40-20,rand()*20-10,1,1,'#90422777')
    if(cracked){
     edge('#ffdfa6',[0,-15,4,-18,10,-15,25,-9,30,2,28,10,18,16,8,19,4,17,-3,18,-7,14,-1,8,-6,2,1,-3,-8,-8,0,-15],1,'#98442c')
     oval(9,1,15,14,light(13,9,23,'#fee4b1','#dda16c','#994929'))
    }
    g.restore()
   }
   if(cracked){shell(-9,10,-.7);shell(10,-6,2.45)}
   else shell(0,0,-.6)
  }
  function whisk(x,y,a){
   position(x,y,a)
   shadow(1,4,16,30,.5)
   for(const w of [17,11,4]){
    const p=[0,-52,'b',-1.7*w,-3,-w,25,0,25,'b',w,25,1.6*w,-10,0,-52]
    path('#35152294',p,3);path(grad(-w,0,w,0,...steel),p,1.7)
   }
   edge(grad(-8,0,8,0,...steel),[-6,-45,-8,-64,8,-64,6,-45,-6,-45],1)
   edge(grad(-10,0,10,0,'#4d1921','#b53118','#ff6823','#c53d17','#882419','#431320'),[-9,-61,-10,-153,'q',0,-165,10,-153,9,-61,-9,-61],2)
   for(const e of [0,1])for(let i=0;i<2;i++)dot(-9,-69-e*76+i*4,18,2,'#ffd685')
   dot(-4,-139,1,58,'#ffaf54')
   g.restore()
  }
  function mixView(q,t,act){
   const wet=q.milk||q.egg,amount=clamp((q.milk+q.flour+Number(q.egg)*48)/266)
   position(221,197)
   tile('basin',370,370,basin,9)
   seed=60
   const u=smoothness(q)
   if(amount){
    const w=72+amount*46
    position(0,18-(amount*9),0,w/120,w/120)
    oval(0,2,121,88,'#804123')
    oval(0,0,120,88,light(-25,-45,142,wet&&u>.34?'#ffe49b':white,u>.45?'#efd085':'#ffebb8','#c88349'))
    const rev=q.whisk*T
    for(let i=0;i<29;i++){
     const r=rand()*103+6,a=rand()*T+rev*(.39-.2*r/109)
     arc(0,0,r,r*.73,a,a+.66,wet&&u>.09?(i%3?'#fff4c454':'#a154242a'):'#cc9a633d',rand()*3+1)
    }
    if(q.flour)for(let i=0;i<110;i++){
     const r=rand()*92,a=rand()*T+rev*(.7-.35*r/92)
     const x=cos(a)*r,y=.72*sin(a)*r
     const z=(.86+rand()**4*12)*(1-.93*u)
     oval(x,y+z*.3,z,z*.7,'#87431e42')
     oval(x,y,z,z*.7,'#fff5cf')
    }
    if(q.egg&&u<1){
     position(0,0,0,1,.71);g.rotate(rev*.28)
     g.globalAlpha=1-u
     oval(-6,2,76,45,'#f6c85252',0,-.3)
     arc(-10,-1,68,45,-2.4,-1.17,'#fff9c9b8',2)
     oval(7,0,36+u*23,35*(1-u),light(2,-12,47,'#fff260','#ffb610','#ed5c07','#b9540b'),0,1.1)
     oval(0,-13,9,5,'#fff8b5',0,-.75)
     g.restore()
    }
    g.restore()
   }
   g.restore()
   const pouring=act?.id
   const lift=pouring==='milk'?-28:0
   position(390+lift*.5,88+lift,pouring==='milk'?-1:.14)
   tile('milk',150,180,jug);g.restore()
   position(72,83,pouring==='flour'?.72:-.17)
   tile('flour',146,220,bag);g.restore()
   position(83,308)
   tile('egg'+q.egg,136,116,()=>{willow(56,46);egg(q.egg)})
   g.restore()
   if(pouring==='flour'||pouring==='milk'){
    const flour=pouring==='flour'
    for(let i=0;i<75;i++){
     const a=(rand()+t*1.9)%1
     dot(mix(flour?111:328,flour?196:258,a)+(rand()-.5)*(flour?14:5),mix(flour?111:97,186,a),flour?2:5,5,rand()>.32?white:'#fff1c8ca')
    }
   }
   const tip=act?.id==='whisk'?act:{x:278,y:212}
   whisk(tip.x,tip.y,-3.87+clamp((tip.x-226)*.003,-.23,.27))
   if(q.egg&&u>.28&&u<1&&pouring==='whisk'){
    oval(tip.x,tip.y+6,20,14,'#efd18aa2')
    arc(tip.x,tip.y+6,20,14,0,2.67,cream,2)
   }
  }
  function hob(){
   shadow(-3,14,222,199)
   function frame(x,y,w,h,r,c){
    g.beginPath();g.roundRect(x,y,w,h,r);paint(c)
   }
   frame(-213,-180,426,374,21,'#301826')
   frame(-211,-178,422,370,19,grad(-212,0,212,0,...enamel))
   frame(-211,-178,422,359,19,'#ffefbb')
   frame(-207,-175,414,352,17,grad(-144,-143,122,156,'#fff2c9','#e8c98d','#d29258','#edcd94'))
   frame(-203,-171,406,344,15,'#b67c4a')
   frame(-202,-170,404,342,15,'#ffe6b1')
   frame(-201,-169,402,340,15,grad(-152,-162,147,171,'#deaa73','#fff6cd','#dbb273','#bf7545'))
   for(const x of [-190,190])for(const y of [-158,159])if(x<0||y>0){
    oval(x,y+1,5,5,'#7d4423')
    oval(x,y,4,4,grad(x-4,y-4,x+4,y+4,...steel))
    path('#311522',[x-2,y+2,x+2,y-2],1)
   }
   oval(0,3,165,164,ink)
   oval(0,0,163,163,grad(-90,-125,127,148,...steel))
   oval(0,0,158,158,'#341c1e')
   for(let i=0;i<6;i++){
    position(0,0,(.25+i)*T/6)
    edge('#382934',[-8,104,-7,181,'q',0,187,7,181,8,104],2,'#201120')
    dot(-6,105,3,76,'#7f5a47')
    g.restore()
   }
  }
  function iron(){
   const cast=grad(-150,-128,145,125,'#b17552','#684b48','#322932','#342a32','#1b1220')
   oval(3,6,161,161,'#251322')
   edge(cast,[-138,22,-178,22,'q',-201,0,-178,-22,-138,-22],2.5,'#271420')
   oval(-170,0,9,14,'#24111a')
   oval(-170,0,7,12,'#c58c58')
   oval(0,0,162,162,ink)
   oval(0,0,160,160,cast)
   oval(0,0,157,157,'#24141e')
   oval(0,0,155,155,grad(-97,-106,113,117,'#221421','#4e3c3d','#a1725b'))
   oval(0,0,149,149,'#211521')
   oval(0,0,148,148,light(-57,-94,243,'#584344','#463333','#372833','#241824'))
   arc(0,0,160,160,-2.67,-1.18,'#f4af6b',1.8)
   arc(0,0,148,148,0,1.68,'#855848',1.8)
   for(let i=0;i<11500;i++){
    const r=sqrt(rand())*148,a=rand()*T
    dot(cos(a)*r,sin(a)*r,1,1,i%3?'#e3996620':'#2914207d')
   }
   for(let i=0;i<50;i++){
    const r=rand()*134,a=rand()*T
    arc(4,-3,r,r,a,a+rand()*.73,'#dda3671e')
   }
   position(0,0,.78)
   shadow(208,8,65,20)
   edge(grad(0,-17,0,17,'#aa7e61','#382532','#261826'),[156,-21,240,-15,240,15,156,21,156,-21],2)
   edge(grad(0,-16,0,16,...steel),[174,-15,189,-17,189,18,174,15,174,-15],1)
   edge(grad(0,-16,0,16,'#601d1a','#fc8b3d','#b6401b','#8a2518','#681d1b','#391927'),
    [187,-18,272,-14,'q',301,0,272,14,187,18,187,-18],2)
   for(let i=0;i<11;i++){
    const y=-13+rand()*26
    path('#50171b70',[190,y,218,y+1,244,y-1])
   }
   oval(261,0,7,6,'#2e1522')
   oval(261,0,5,4,grad(259,-4,263,3,...steel))
   g.restore()
  }
  function dial(q){
   position(398,61)
   shadow(6,9,37,35)
   oval(0,0,33,33,'#8c5a36')
   oval(0,0,32,32,'#ffdf99')
   for(let i=0;i<=9;i++){
    position(0,0,(i-4.5)*.56)
    dot(-1,-31,2,i%3?4:6,ink);g.restore()
   }
   position(0,0,(q.heat-4.5)*.56)
   oval(0,0,24,24,ink)
   oval(0,0,22,22,light(-9,-15,32,'#967565','#44333b','#181422','#332332'))
   edge(grad(-7,0,7,0,'#241522','#9a6c59','#4f3941','#22121d'),[-7,-19,-4,-22,4,-22,7,-19,7,17,3,21,-3,21,-7,17,-7,-19],1.4)
   dot(-1,-21,3,12,cream)
   g.restore();g.restore()
  }
  function spatula(x,y,scale=1){
   position(x,y,-.71,scale)
   const p=[-24,-29,24,-29,22,4,7,25,5,86,-5,86,-7,25,-22,4,-24,-29]
   edge(grad(-25,-19,22,17,...steel),p,1.5)
   for(let i=-2;i<=2;i++)dot(-2+i*8,-20,4,23,'#382127c9')
   dot(-22,-28,44,2,white)
   edge(grad(-9,0,9,0,'#522124','#e39646','#ae5528','#673220','#3b1b22'),
    [-8,76,8,76,11,160,'q',0,174,-11,160,-8,76],1.7)
   for(const y of [87,151])oval(0,y,3,3,grad(-2,y-3,2,y+3,...steel))
   g.restore()
  }
  function rim(seed,size){
   g.beginPath()
   for(let i=0;i<=88;i++){
    const a=i/88*T
    const r=size*(1+.018*cos(a*5+seed)+.013*sin(a*8+seed)+.009*sin(a*14)+.024*cos(a*2+seed))
    g.lineTo(r*cos(a),r*sin(a))
   }
   g.closePath()
  }
  const crusts=[
   ['#e5b55d','#fbdb87','#fff4bf'],['#d99843','#f7cb70','#ffe8a1'],
   ['#bd6529','#eca142','#ffda71'],['#8d411c','#d8792f','#ffb844'],
   ['#6d2a1b','#bf5420','#f69e32'],['#481c1b','#913119','#e37722'],
   ['#37151a','#652217','#a03c1a'],['#21131a','#431921','#822d1b'],
   ['#180e19','#2f1820','#672b21'],['#120d14','#21131f','#4a2020']
  ]
  const shade=n=>crusts[min(crusts.length-1,floor(n*3.5))]
  function trail(p,w,c,dy=0){
   g.beginPath();g.moveTo(p[0],p[1]+dy)
   if(p.length<4)g.lineTo(p[0]+.1,p[1]+dy)
   for(let i=2;i<p.length;i+=2){
    const last=i+2>=p.length
    g.quadraticCurveTo(p[i-2],p[i-1]+dy,last?p[i]:(p[i-2]+p[i])/2,(last?p[i+1]:(p[i-1]+p[i+1])/2)+dy)
   }
   g.lineCap=g.lineJoin='round';paint(c,p.length<4?w*1.45:w)
   g.lineCap='butt';g.lineJoin='miter'
  }
  // The edge of a thin line browns before the wet batter on top.
  function wetLine(m,w=10){
   const edge=shade(m.crust)[0],set=clamp((m.crust-.9)/.8)
   trail(m.p,w+4,'#2c161c',1.5)
   trail(m.p,w+1.5,m.crust<.3?'#e0a558':edge)
   trail(m.p,w-1.5,'#fbe0a0')
   if(set){g.save();g.globalAlpha=set;trail(m.p,w-1,shade(m.crust*.8)[1]);g.restore()}
   trail(m.p,w*.34,set>.6?'#ffd98a88':'#fff8d6',-1.5)
  }
  function toastLine(m,w=11){
   const [dark,mid]=shade(m.crust)
   trail(m.p,w,dark);trail(m.p,w-3.5,mid);trail(m.p,w-5.5,dark+'b0')
   seed=m.p.length*31+7
   for(let i=0;i<m.p.length;i+=2)for(let j=0;j<2;j++){
    const x=m.p[i]+(rand()-.5)*w*.8,y=m.p[i+1]+(rand()-.5)*w*.8
    oval(x,y,rand()+.5,rand()+.4,j?mid:dark)
   }
  }
  function piece(kind,x,y,k=1){
   position(x,y,0,k)
   if(kind==='banana'){
    oval(0,1.8,8.6,7.6,'#8f5520');oval(0,0,8.4,7.3,'#f7d67d');oval(0,0,7,6,'#fff3c4')
    for(let i=0;i<3;i++)oval(2.2*cos(i*T/3+.4),2*sin(i*T/3+.4),1.2,.8,'#a8793c',0,i*T/3)
    arc(0,0,7.6,6.6,3.4,4.8,'#fffbe2',1)
   }else if(kind==='raspberry'){
    oval(0,1.6,6.9,6.6,'#4a0f1d')
    for(const [u,v] of [[-4,-2],[0,-4],[4,-2],[-4,2],[4,2],[0,4],[0,0]]){
     oval(u,v,2.7,2.5,'#a8182f');oval(u-.4,v-.5,1.9,1.7,'#e2404c');dot(u-1,v-1.5,1,1,'#ffc0ae')
    }
   }else{
    oval(0,1.4,6.5,6.1,'#1b1233')
    oval(0,0,6.3,5.7,light(-2,-3,9,'#a9bdea','#5065a2','#27295c'))
    oval(-.5,-1.2,2,1.3,'#2b2752');dot(-3,-3,2,1,'#d2e2f7')
   }
   g.restore()
  }
  // Where one sank to the iron, it burst and caramelised into the crust.
  function burst(kind,x,y,sink){
   if(sink<.3)return
   const w=5+4*sink
   if(kind==='banana'){
    oval(x,y,w+1.5,w+.8,'#6d2a1b');oval(x,y,w+.3,w-.4,'#d98a2e');oval(x,y,w-2,w-2.6,'#ffd37c')
    for(let i=0;i<3;i++)oval(x+2.2*cos(i*T/3),y+2*sin(i*T/3),1.1,.8,'#7a421c')
    return
   }
   const red=kind==='raspberry'
   g.save();g.globalAlpha=.55
   oval(x+1,y+1,w+4,w+3,red?'#a52a30':'#5c2a63')
   g.restore()
   oval(x,y,w,w-.8,red?'#6d1020':'#241238')
   oval(x-.6,y-.8,w-2,w-3,red?'#c22a3b':'#4b3a86')
   dot(x-w*.45,y-w*.45,2,1,red?'#ffb09c':'#b9c4ee')
  }
  function dish(kind){
   shadow(4,6,42,34);willow(38,32)
   seed=12
   for(let i=0;i<13;i++){
    const a=i*2.4,d=i<9?17:8
    piece(kind,d*cos(a)*(i%3?1:.6),d*.72*sin(a)-(i<9?0:3),kind==='banana'?.95:1.05)
   }
  }
  function cake(c,raw,depth,fruit){
   const grain=c.seed%4
   const toast=min(crusts.length-1,floor(c.crust[0]*3.5))
   const colors=crusts[toast]
   if(c.marks){
    g.save();if(!raw)g.scale(-1,1)
    for(const m of c.marks)trail(m.p,14,ink,depth*.3)
    for(const m of c.marks)if(raw)wetLine(m)
     else{trail(m.p,12,shade(m.crust)[0],2);toastLine(m)}
    g.restore()
   }
   position(0,depth*.48)
   rim(grain,65);paint(ink,2.3)
   rim(grain,65);paint(grad(-64,0,64,0,'#cd7e31','#fbbe50','#df7e26','#9b461d','#6c2918'))
   if(depth>20){
    g.clip();seed=101+grain
    for(let i=0;i<95;i++){
     const x=rand()*124-62,y=sqrt(65*65-x*x)-rand()*depth*.44
     oval(x,y,rand()**3*1.8+.4,rand()*2+.6,i%3?'#7136193e':'#ffe8974f')
    }
   }
   g.restore()
   if(raw){
    const set=clamp(c.heat*1.34)
    rim(grain,66)
    paint(light(-21,-21,98,'#fff6c9','#fce1a0',set>.74?'#e5a74a':'#f6cb83'))
    g.save();g.clip()
    seed=grain+12
    if(c.crust[0]>.48){
     g.globalAlpha*=clamp((c.crust[0]-.48)*1.18)
     rim(grain,65);paint(colors[0],7)
     g.restore();g.save()
    }
    for(let i=0;i<82;i++){
     const r=rand()**.44*58,a=rand()*T
     const x=r*cos(a),y=r*sin(a),z=rand()*1.92+.62
     const age=(c.heat-.14-(1-r/150)*rand()*.84)*5
     if(age<=0)continue
     oval(x,y+1,z,z,'#fffee0')
     oval(x,y,z,z,age>.92?'#9b572b':'#f1b467')
     if(age<.92)oval(x-.36,y-.5,z*.81,z*.72,white)
    }
    // The top shows a faint ridge where the drawing is.
    if(c.marks){
     g.save();g.globalAlpha=.5
     for(const m of c.marks){trail(m.p,10,'#e9b768',1);trail(m.p,8,'#ffeeb9')}
     g.restore()
    }
    for(const [x,y,sink] of c.fruit||[]){
     oval(x,y+1,10,9,'#d9a45e99');piece(fruit,x,y+sink,1-sink*.12)
     g.save();g.globalAlpha=.45*sink;oval(x+1,y+3,8,5,'#fbe3ab');g.restore()
    }
    arc(-2,-1,48,48,3.48,4.55,'#fffdefa8',3)
    g.restore()
   }else{
    tile('cake'+grain+'-'+toast,140,140,()=>{
     rim(grain,65);paint(colors[2]);g.save();g.clip()
     rim(grain,62);paint(light(-15,-17,78,colors[2],colors[1],colors[0]))
     seed=grain+712
     for(let i=0;i<1740;i++){
      const r=sqrt(rand())*64,a=rand()*T
      const x=r*cos(a),y=r*sin(a),z=rand()**8*4+.92
      g.globalAlpha=.14+rand()*.54
      oval(x,y,z,z*.96,(i%3?colors[0]:colors[2]))
     }
     g.globalAlpha=1
     rim(grain,62);paint(colors[2]+'ad',2)
     rim(grain,65);paint(colors[0],2)
     arc(-1,1,65,65,3.1,4.5,'#fff9b877',2)
     g.restore()
    },23)
    if(c.marks||c.fruit){
     g.save();rim(grain,64);g.clip();g.scale(-1,1)
     for(const m of c.marks||[])toastLine(m)
     g.scale(-1,1)
     for(const [x,y,sink] of c.fruit||[])burst(fruit,-x,y,sink)
     g.restore()
    }
   }
   if(c.fold>.12){
    const f=clamp(c.fold)
    position(0,0,c.seed)
    path('#62241980',[63,-18,'q',44+f*12,5,42,40,'q',40,45,68,26])
    edge(grad(34,0,64,0,colors[0],colors[2],colors[1]),[61,-21,'q',42-f*26,9,42,45,'q',64,26,61,-21],1,colors[0])
    g.restore()
   }
  }
  function knob(x,y,k=1){
   position(x,y,.31,k)
   shadow(3,9,24,11)
   edge('#d68b32',[-19,-7,18,-7,19,8,-1,17,-18,12,-19,-7],1,'#b7742c')
   path('#ffae33',[-19,-7,2,-3,-1,17,-18,12])
   edge(light(-11,-9,30,'#fff7ab','#ffe86b','#ffb136'),[-19,-7,2,-15,19,-8,0,3,-19,-7],1,'#fff3ad')
   g.restore()
  }
  function fruit(x,y,kind){
   position(x,y)
   seed=103
   if(kind&&kind!=='blueberry'){
    for(let i=0;i<8;i++){
     const a=i*1.52,r=i*2.4
     shadow(r*cos(a)+1,r*sin(a)*.78+5,11,6)
     piece(kind,r*cos(a),r*sin(a)*.78,1.15)
    }
   }else for(let i=0;i<9;i++){
    const a=i*1.52,r=i*2.14
    const u=r*cos(a),v=r*sin(a)*.78
    shadow(u+1,v+5,11,6)
    oval(u,v,8,7,light(u-3,v-4,11,'#bcceed','#5065a2','#21254c','#2d152e'))
    oval(u-1,v-2,2.2,1.4,'#2b2752')
    dot(u-4,v-3,2,1,'#b1d0eb')
   }
   g.restore()
  }
  function spread(q,full){
   const items=q.toppings
   const count=q.stack.length-(full?0:q.eaten||0)
   const honey=items.includes('honey')
   const syrup=honey||items.includes('maple')
   for(let i=0;i<count;i++){
    const c=q.stack[i],u=clamp(c.r/58,.7,1.11)
    const h=11+6*clamp(c.heat*.9)-4*clamp(c.fold)
    const shift=cos(c.seed)*4
    shadow(shift+5,6,78*u,53*u)
    position(shift,0,0,u,.61*u)
    cake(c,false,h*3.3,q.fruit)
    const syrupColor=honey?'#e5900acf':'#943306cb'
    if(syrup&&full){
     // Pool over the lip and drip onto the layers below.
     seed=i*475+62
     for(let n=0;n<3;n++){
      const x=rand()*23-49+n*32,y=sqrt(65**2-x*x)-3,len=rand()*15+7
      path(syrupColor,[x-8,y-1,'q',x-3,y,x-3,y+len,'q',x,y+len+6,x+3,y+len,'q',x+3,y+1,x+7,y-2,x-8,y-1])
      dot(x-2,y+2,1,len*.66,'#fff3a68b')
     }
    }
    if(i===count-1&&(full||!q.eaten)){
     if(syrup){
      g.save()
      rim(c.seed%4,65);g.clip()
      path(syrupColor,[-54,-4,'q',-38,-17,-46,-27,'q',-46,-44,-18,-37,
       'q',-6,-34,5,-45,'q',33,-63,37,-28,'q',38,-14,55,-4,
       'q',65,8,46,17,'q',31,30,53,56,-48,70,'q',-27,39,-49,34,
       'q',-66,26,-54,-4])
      path(honey?'#ffdd5b99':'#f48a1c9f',[-41,-16,'q',-20,-52,8,-34,'q',34,-24,46,24,
       'q',17,47,-23,28,'q',-45,21,-41,-16])
      arc(-5,-4,53,44,2.48,3.04,'#fff5be',1.8)
      arc(-5,0,46,38,.81,1.47,'#ffd078',2)
      oval(23,-37,6,2,'#fff0ab',0,.31)
      oval(31,-33,2,1.5,'#fff8c1')
      g.restore()
     }
     if(items.includes('butter'))knob(-11,-8,1.05)
     if(items.includes('berries'))fruit(22,8,q.fruit)
    }
    g.restore()
    g.translate(0,-h)
   }
  }
  function stack(q,full=false){
   position(0,0)
   tile('plate',238,166,()=>willow(102,62),7)
   g.translate(0,-12)
   spread(q,full)
   g.restore()
  }
  function finished(q){
   position(209,230,0,1.68)
   stack(q,true)
   g.restore()
   // A small fork and knife, resting on the checked tea towel.
   position(431,197,.09)
   tile('linen',126,302,()=>{
    shadow(1,2,65,146)
    edge('#fedf9e',[-30,-137,35,-137,33,138,-32,136,-30,-137],2,'#803b21')
    for(let i=-30;i<32;i+=12)dot(i,-136,6,272,'#bc3f2580')
    for(let i=-134;i<135;i+=12)dot(-29,i,62,6,'#bc3f2580')
    for(const x of [-12,12]){
     shadow(x+4,2,13,124)
     const metal=grad(x-8,0,x+8,0,...steel)
     edge(metal,[x-5,-64,x+4,-64,x+6,103,'q',x,116,x-6,103,x-5,-64],1.5)
     if(x>0)edge(metal,[x-5,-20,x-4,-113,'q',x+9,-128,x+10,-75,x+10,-20,x-5,-20],1)
     else{
      for(let i=-2;i<=2;i++)dot(x+i*4-1,-114,2,50,metal)
      edge(metal,[x-9,-71,x+9,-71,x+8,-61,x,-51,x-8,-61,x-9,-71],1)
     }
    }
   })
   g.restore()
  }
  // The plate sits beside the skillet. Ladle size, edge and crust are
  // the very same ones that leave the pan and arrive at the table.
  function plating(q,t,moving){
   position(plateX,plateY,0,.79,1.09)
   tile('plate',238,166,()=>willow(102,62),7)
   g.restore()
   for(const [i,c] of q.stack.entries()){
    const at=moving.get(c)
    const progress=at==null?1:clamp((t-at)/.52)
    const u=progress*progress*(3-2*progress),lift=sin(PI*progress)
    const x=mix(c.x,plateX+4*cos(c.seed),u),y=mix(c.y,plateY-6-i*11,u)
    const k=mix(c.r,min(c.r,70),u)/65
    shadow(x+3,y+5,c.r+15,c.r+13,1-.52*lift)
    const top=y-lift*53
    if(progress<1)spatula(x+13+max(0,u-.84)*180,top+12,k*.93)
    position(x,top,0,k*(1+.08*lift),k*(1-.13*u-.22*lift))
    cake(c,false,9+6*clamp(c.heat)+6*lift,q.fruit)
    g.restore()
   }
  }
  function ladle(x,y,d,k=1){
   position(x,y,0,d*k,k)
   path('#ffdc86',[0,0,'q',6,-27,39,-47],9)
   path(cream,[-3,0,'q',2,-26,36,-49],3)
   position(58,-57,1.08)
   edge(grad(-5,0,6,0,...steel),[-4,0,-7,-121,7,-122,4,0],1.7)
   oval(0,0,34,27,ink);oval(0,-2,33,26,grad(-31,-23,31,14,...steel))
   oval(0,1,29,20,'#ffdb89')
   arc(0,1,28,20,-2.5,-1.15,white,1.8)
   g.restore();g.restore()
  }
  function panView(q,t,act,flip,keyboard,moving){
   position(panLeft,0,0,panScale)
   position(panX,panY)
   tile('hob',450,410,hob,9)
   if(q.heat){
    for(let i=0;i<54;i++){
     const a=i*T/54
     const x=cos(a)*161,y=sin(a)*161
     const reach=4+q.heat*.72+sin(t*22+i*12)*1.3
     oval(x,y,reach,6,'#538bdb9f',0,a)
     oval(x,y,reach*.7,3.2,'#54dde6cf',0,a)
    }
   }
   g.restore()
   dial(q)
   position(panX,panY)
   tile('iron',486,400,iron,9)
   if(q.fat){
    seed=821
    const hot=clamp((q.temp-42)/74)
    g.save();g.globalAlpha=clamp(q.fat)
    oval(0,0,146,146,light(-55,-79,220,'#f1a84833','#d3692430','#fcbe6336'))
    for(let i=0;i<175;i++){
     const r=sqrt(rand())*143,a=rand()*T
     const x=r*cos(a),y=r*sin(a)
     const h=(1+sin(t*7+i))*.3*hot
     const k=rand()**6*2.8+.54+h
     oval(x,y,k,k,q.burn>.61?'#271315bf':'#fec67261')
     dot(x-1,y-1,1,1,'#fffac496')
    }
    if(hot<.92)knob(-69,20,1-hot)
    g.restore()
   }
   g.restore()
   for(const m of q.marks||[])if(m.p.length)wetLine(m,9)
   const raised=act?.cake||flip?.cake
   const cakes=raised?q.pan.filter(c=>c!==raised).concat(raised):q.pan
   for(const c of cakes){
    const air=flip?.cake===c?clamp((t-flip.start)/.39):1
    const lift=act?.cake===c?clamp((t-act.start)*3):0
    const amount=sin(PI*air)
    const k=c.r/65
    shadow(c.x+5,c.y+5,c.r+17,c.r+17,1-.6*amount)
    if(lift||air<1)spatula(c.x+14,c.y+9+amount*29,k*.9)
    // A drawing rolls over sideways, so it lands the right way up.
    const swing=max(.08,abs(cos(PI*air))),side=!!c.marks
    position(c.x,c.y-43*amount-10*lift,0,k*(1+.17*amount)*(side?swing:1),k*(side?1+.1*amount:swing)*(1-.19*lift))
    const face=c.turned&&lift?{...c,crust:[c.crust[1]],marks:null,fruit:null}:c
    cake(face,(!c.turned||air<.5)&&!lift,9+6*clamp(c.heat),q.fruit)
    if(c.turned&&!lift&&air>=1&&c.crust[1]>.48){
     arc(0,3,65,67,.34,2.79,crusts[min(9,floor(c.crust[1]*4))][0],3)
    }
    g.restore()
    if(c.crust[+c.turned]>1.34){
     // It is catching. This is smoke, and a good deal darker than steam.
     SceneRaster.vapor(g,c.x,c.y-6,t+c.x,2,1,{foot:c.r*.6,color:'#c9aba0'})
    }
   }
   if(act?.id==='line'&&act.line.p.length>1){
    const [x,y]=act.line.p.slice(-2),d=x>258?-1:1
    ladle(x,y,d,.72)
   }
   if(act?.id==='pour'){
    const r=radius(q,act.size),spot=place(q,act.x,act.y,r)
    if(spot){
     const {x,y}=spot
     position(x,y)
     oval(2,3,r,r,'#5d2d1e')
     oval(0,0,r,r,light(-r*.42,-r*.3,r*1.3,'#fff4be','#f9d68d','#eaa45a'))
     for(let i=0;i<3;i++)arc(0,0,r*(.3+i*.25),r*(.3+i*.25),t*7+i,t*7+i+2,'#ffedb7',2)
     ladle(0,0,x>258?-1:1)
     g.restore()
    }
   }
   plating(q,t,moving)
   position(dishX,dishY)
   tile('dish-'+q.fruit,112,104,()=>dish(q.fruit),7)
   g.restore()
   if(act?.id==='berry'){
    shadow(act.x+3,act.y+9,15,9,.7);piece(q.fruit,act.x,act.y-4,1.2)
   }
   if(keyboard){
    g.save()
    g.font='bold 16px Cedar,monospace';g.textAlign='center'
    q.pan.forEach(c=>{
     const y=c.y+c.r-4
     oval(c.x,y,11,11,'#341b17c9')
     g.fillStyle=cream;g.fillText(String(c.slot),c.x,y+5)
    })
    g.restore()
   }
   g.restore()
  }
  return {mixView,panView,finished,stack,single(c,kind){cake(c,false,14,kind)}}
 }
 // Choose an open part of the iron for keyboard users. Mouse and touch
 // pour directly where the ladle lands.
 function nextSpot(q){
  const options=[[166,143],[299,143],[232,262],[232,97],[139,205],[327,205],[232,192]]
  return options.reduce((best,[x,y])=>{
   const spot=place(q,x,y,57)
   if(!spot||best)return best
   return [spot.x,spot.y]
  },null)||[panX,panY]
 }
 let roomPlate
 function plate(g,s,x,y,width){
  const q=s.pancakes
  if(q?.phase!=='served')return
  const eaten=(q.eaten||0)+(window.Breakfast?.lifted()?1:0)
  if(roomPlate?.batch!==q||roomPlate.eaten!==eaten){
   const el=document.createElement('canvas')
   el.width=240;el.height=210
   const ctx=el.getContext('2d')
   ctx.translate(120,123)
   drawing(ctx).stack({...q,eaten})
   roomPlate={el,batch:q,eaten}
  }
  const u=width/206
  g.drawImage(roomPlate.el,x-120*u,y-123*u,240*u,210*u)
 }
 // One pancake on its own, small enough to throw across the table.
 let loose
 function single(g,c,kind,x,y,width,angle=0,tilt=1){
  if(loose?.c!==c){
   const el=document.createElement('canvas');el.width=el.height=190
   const ctx=el.getContext('2d');ctx.translate(95,92)
   drawing(ctx).single(c,kind)
   loose={el,c}
  }
  const u=width/132
  g.save();g.translate(x,y);g.rotate(angle);g.scale(u,u*tilt)
  g.drawImage(loose.el,-95,-92);g.restore()
 }
 function open(host,s,api){
  let q=s.pancakes??=batch(s)
  // A clean bowl left from another morning gets today's dish.
  if(q.phase==='mix'||!q.fruit)q.fruit=fruitOn(s.day)
  const root=document.createElement('section')
  root.className='v60 pancakes'
  root.style.setProperty('--bench','url("'+asset('worktop.png')+'")')
  root.innerHTML='<div class="v60-set"><div class="v60-board" tabindex="0" role="application">'+
   '<canvas width="480" height="400"></canvas></div>'+
   '<aside class="v60-card"><div class="v60-title"><small></small><b></b></div>'+
   '<div class="v60-content"></div><div class="v60-tip" role="status"></div><nav></nav></aside></div>'
  host.appendChild(root)
  const find=k=>root.querySelector(k),board=find('.v60-board')
  const canvas=find('canvas'),g=canvas.getContext('2d'),art=drawing(g)
  const title=find('.v60-title b'),overline=find('.v60-title small'),main=find('.v60-content')
  const nav=find('nav'),tip=find('.v60-tip')
  const fx=(name,n=.5)=>api.fx(name,n)
  const focus=()=>board.focus({preventScroll:true})
  let hand,flip,frame,t=0,last=0,sizzled=0,saved=0,confirm=false
  const moving=new Map()
  let keys=!!handWords.keys,msg='',until=0
  const explain=(text,delay=2.4)=>{msg=text;until=t+delay}
  function button(id,text,label=text){
   return '<button data-batch="'+id+'" aria-label="'+label+'">'+text+'</button>'
  }
  const honey=Pantry.has(s,'honey')
  function help(){
   if(confirm)return 'Start over with a clean bowl?'
   if(t<until)return msg
   if(q.phase==='mix'){
    if(q.egg&&q.milk&&q.flour)return (keys?'Hold Space to whisk.':'Whisk in circles in the bowl.')+' Leave a few small lumps.'
    return keys?'Hold F for flour or M for milk. E cracks the egg.':
     handWords('Hold the bag or jug to measure. Tap the egg and whisk in circles.')
   }
   if(q.phase==='pan'){
    if(hand?.cake)return hand.cake.turned?handWords('Underside. Release, then tap to plate.'):'Underside. Swipe up to flip or let go to keep cooking.'
    if(keys)return '± heat · B butter · Hold Space to pour. F adds fruit. 1–3 to flip or plate. Hold to peek.'
    if(hand?.id==='line')return 'Draw with the batter. It comes out mirrored.'
    if(!q.pan.length&&q.marks?.length&&canPour(q))return 'The lines brown first. Hold to pour over them.'
    if(!q.pan.length)return canPour(q)?(q.stack.length?'Hold an open spot to pour the next one.':'Hold an open spot to pour. Or drag to draw something first.'):'Choose Finish stack to add toppings.'
    return q.pan.every(c=>c.turned)?handWords('Hold to peek underneath. Tap a flipped pancake to plate.'):
     q.pan.some(c=>!c.turned&&c.heat<.45&&!c.fruit)?handWords('Tap the wet top to drop fruit in. Swipe up to flip once the bubbles open.'):
     handWords('Hold to peek. Swipe up to flip, then tap to plate. Watch for open bubbles.')
   }
   if(q.phase==='dress')return keys?'Use 1–'+(honey?4:3)+' for toppings. Enter takes your stack to the table.':'Add any finishing touches, then take the plate to the breakfast nook.'
   if(q.phase==='served')return 'Your stack is waiting at the breakfast nook.'
   return q.result.note
  }
  function refresh(){
   if(q.phase==='mix'){
    find('[data-portion]').textContent=round(q.flour)+' g   /   '+round(q.milk)+' ml   /   '+Number(q.egg)+' egg'
    find('[data-batch="next"]').disabled=!ready(q)
    // An empty bowl has nothing to clear.
    find('[data-batch="reset"]').disabled=!confirm&&!q.flour&&!q.milk&&!q.egg
   }else if(q.phase==='pan'){
    find('[data-plated]').textContent=q.stack.length+' plated  ·  '+(canPour(q)?round(100*q.left/batterVolume(q))+'% batter':q.pan.length+' in pan')
    find('[data-heat]').textContent=q.heat||'Off'
    find('[data-batch="next"]').disabled=!q.stack.length||q.pan.length>0
    find('[data-batch="butter"]').textContent=q.fat>.5?'Butter ✓':'Butter'
   }
   const hint=help()
   if(tip.textContent!==hint)tip.textContent=hint
   if(confirm)find('[data-batch="next"]').disabled=false
  }
  let repaint=true
  function card(){
   repaint=true
   const phase=root.dataset.phase=q.phase
   let body='',next,reset=true
   if(phase==='mix'){
    overline.textContent='Breakfast  ·  1 / 3'
    title.textContent='Pancakes'
    body='<div class="flap-recipe"><span>Self-raising flour</span><b>90 g</b><span>Milk</span><b>110 ml</b><span>Egg</span><b>1</b></div>'+
     '<div class="v60-scale" data-portion></div>'
    next='To skillet'
   }else if(phase==='pan'){
    overline.textContent='Breakfast  ·  2 / 3'
    title.textContent='Cast iron'
    body='<div class="v60-stepper"><span>Flame</span>'+button('down','−','Lower flame')+'<b data-heat></b>'+button('up','+','Raise flame')+'</div>'+
     '<div class="flap-ready">'+button('butter','Butter','Butter the skillet')+'<b data-plated></b></div>'
    next='Finish stack'
   }else if(phase==='dress'){
    overline.textContent='Breakfast  ·  3 / 3'
    title.textContent='The good plate'
    body='<div class="flap-options">'+button('pat','Butter')+button('berries',fruits[q.fruit])+
     button('maple','Maple syrup')+(honey?button('honey','Meadow honey'):'')+'</div>'
    next='To table'
   }else if(phase==='served'){
    overline.textContent='Breakfast'
    title.textContent='Served'
    next='To table';reset=false
   }else{
    overline.textContent='Tasting notes'
    title.textContent='Pancakes'
    const r=q.result
    body='<div class="v60-review"><strong>'+r.score.toFixed(1)+' <small>/ 10</small></strong><span>Day '+r.day+
     ' · '+r.count+' high<br>Best '+s.discover.bestPancakes.score.toFixed(1)+'</span></div>'+
     '<div class="flap-grades">'+['Batter','Colour','Crumb','Flip'].map((name,i)=>'<span>'+name+'<b>'+r.grades[i].toFixed(1)+'</b></span>').join('')+'</div>'
    next='New batch';reset=false
   }
   main.innerHTML=body
   if(phase==='dress')for(const b of main.querySelectorAll('button')){
    const id=b.dataset.batch
    b.setAttribute('aria-pressed',q.toppings.includes(id==='pat'?'butter':id))
   }
   nav.innerHTML=(reset?button('reset',confirm?'Keep cooking':'Restart'):button('close','Close'))+
    button('next',confirm?'Start over':next)
   refresh()
   board.setAttribute('aria-label','Pancakes. '+help()+' F flour, M milk, E egg, Space whisk or pour. B butter, arrows heat, F fruit on the wet pancake. 1 to 3 flip or plate. Enter continues.')
  }
  function proceed(){
   if(confirm||q.phase==='result'){q=s.pancakes=batch(s);confirm=false}
   else if(q.phase==='mix'){
    if(!ready(q)){explain('Mix the flour, milk and egg together first.');return}
    q.phase='pan';q.left=batterVolume(q)
   }else if(q.phase==='pan'){
    if(q.pan.length||!q.stack.length)return
    q.phase='dress';q.marks=[]
   }else{
    if(q.phase==='dress'){q.phase='served';q.eaten=0}
    api.save();fx('mug')
    if(api.toTable)api.toTable();else api.close()
    return
   }
   until=0;hand=flip=null;moving.clear()
   fx('cloth');card();api.save();focus()
  }
  function action(id){
   if(hand)return
   if(id==='close'){api.close();return}
   if(id==='next'){proceed();return}
   if(id==='reset'){
    confirm=!confirm;card()
   }else if(q.phase==='pan'){
    if(id==='butter'){
     q.fat=1;q.burn*=.41
     // Burnt scraps come away with the cloth.
     q.marks=q.marks?.filter(m=>m.crust<2)
     fx(q.temp>96?'sizzle':'drop',.71)
    }else{
     q.heat=clamp(q.heat+(id==='up'?1:-1),0,9)
     fx('click')
    }
   }else if(q.phase==='dress'){
    const kind=id==='pat'?'butter':id
    if(q.toppings.includes(kind))q.toppings=q.toppings.filter(k=>k!==kind)
    else{
     if(kind==='maple'||kind==='honey')q.toppings=q.toppings.filter(k=>k!=='maple'&&k!=='honey')
     q.toppings.push(kind)
    }
    fx(id==='berries'?'sprinkle':id==='pat'?'drop':'sauce')
    card()
   }
   refresh();api.save();focus()
  }
  function crack(){
   if(q.egg)return
   q.egg=true;q.whisk=0;fx('slice',.7);fx('sauce',.8)
   refresh();api.save()
  }
  function start(id,x,y){
   if(hand||confirm)return
   until=0
   if(id==='egg'){crack();return}
   if(id==='whisk'&&(!q.milk||!q.egg||!q.flour)){
    explain(keys?'Flour, milk and an egg first. Hold F, hold M, then E.':'Flour, milk and an egg go in the bowl.');refresh();return
   }
   if(id==='pour'){
    if(!canPour(q)){
     explain(q.pan.length?'Finish the cakes on the heat first.':'The stack is ready for toppings.');refresh();return
    }
    fx('sauce',.4)
   }
   hand={id,start:t,x,y,size:.29,a:atan2((y-195)*1.25,x-221)}
   if(id==='flour'||id==='milk')fx(id==='flour'?'sprinkle':'water',.42)
  }
  function whiskBy(turns){
   const n=floor(q.whisk*2)
   q.whisk+=turns
   if(floor(q.whisk*2)>n)fx('sauce',.39)
  }
  function addFruit(c,x,y){
   if(drop(c,x,y)){fx('drop',.55);until=0}
   else explain(c.turned||c.heat>.72?'The top has set. Try the next one while it’s wet.':'That’s plenty for one pancake.')
  }
  function handleCake(c,stroke){
   if(flip?.cake===c&&t-flip.start<.39)return
   if(c.turned){
    q.pan.splice(q.pan.indexOf(c),1)
    q.stack.push(c)
    if(api.reduced)fx('mug')
    else{moving.set(c,t);fx('turn',.38)}
   }else{
    turn(c,stroke)
    flip={cake:c,start:t};fx('turn');fx('sizzle',.49)
   }
   until=0;refresh();api.save()
  }
  function point(e){
   const b=canvas.getBoundingClientRect()
   const x=(e.clientX-b.x)/b.width*480,y=(e.clientY-b.y)/b.height*400
   return q.phase==='pan'?[(x-panLeft)/panScale,y/panScale]:[x,y]
  }
  function down(e){
   if(e.button!==0||hand||!['mix','pan'].includes(q.phase))return
   // Going back to the bowl answers the question.
   if(confirm){confirm=false;card()}
   e.preventDefault();keys=false;focus();refresh()
   const [x,y]=point(e)
   if(q.phase==='mix'){
    const id=x<140&&y<172?'flour':x>317&&y<158?'milk':
     x<151&&y>249?'egg':'whisk'
    start(id,x,y)
   }else{
    const c=q.pan.find(c=>hypot(c.x-x,c.y-y)<=c.r+9)
    if(hypot(x-dishX,y-dishY)<43)hand={id:'berry',start:t,x,y}
    else if(c){
     if(flip?.cake===c&&t-flip.start<.39)return
     hand={id:'lift',cake:c,start:t,x,y,px:e.clientX,py:e.clientY};until=0;refresh()
    }else if(hypot(x-398,y-61)<40){
     start('dial',x,y);setDial(x,y)
    }else if(hypot(x-panX,y-panY)<panR+8)start('pour',x,y)
   }
   if(hand){hand.pointer=e.pointerId;board.setPointerCapture(e.pointerId)}
  }
  function setDial(x,y){
   if(hypot(x-398,y-61)<9)return
   const heat=round(clamp(atan2(x-398,61-y)/.56+4.5,0,9))
   if(heat!==q.heat){q.heat=heat;fx('click');refresh()}
  }
  function move(e){
   if(!hand||e.pointerId!==hand.pointer)return
   const [x,y]=point(e)
   if(hand.id==='whisk'){
    const d=hypot((y-195)*1.25,x-221)
    const a=atan2((y-195)*1.25,x-221)
    const diff=a-hand.a
    whiskBy(abs(atan2(sin(diff),cos(diff)))/T*clamp(d/49))
    hand.a=a
    hand.x=221+(x-221)*min(1,98/max(.1,d))
    hand.y=195+(y-195)*min(1,98/max(.1,d))
    refresh()
   }else if(hand.id==='dial')setDial(x,y)
   else if(hand.id==='berry'){hand.x=x;hand.y=y}
   else if(hand.id==='line'){
    // Fill in fast strokes so a flick across the pan stays unbroken.
    const [u,v]=hand.last,n=max(1,floor(hypot(x-u,y-v)/5))
    if(hypot(x-u,y-v)<4)return
    for(let i=1;i<=n;i++){
     const ok=draw(q,hand.line,mix(u,x,i/n),mix(v,y,i/n))
     if(!ok&&hand.line.p.length)hand.line=begin(q)
    }
    hand.last=[x,y]
    if(q.left<reserve)explain('Keep the rest to pour over it.')
    refresh()
   }else if(hand.id==='pour'&&t-hand.start<.45&&hypot(x-hand.x,y-hand.y)>11&&q.left>reserve){
    // A hand on the move draws. One that settles first pours a pool.
    const line=begin(q)
    draw(q,line,hand.x,hand.y);draw(q,line,x,y)
    Object.assign(hand,{id:'line',line,last:[x,y]})
    refresh()
   }
   else if(hand.id==='lift'&&hypot(e.clientX-hand.px,e.clientY-hand.py)>=12)hand.moved=true
  }
  function release(e){
   if(!hand||hand.pointer!==e.pointerId)return
   const {id,x,y,size,start,cake,px,py,moved}=hand
   hand=null
   if(e.type==='pointerup'||e.type==='keyup'){
    const age=t-start
    if(id==='pour'){
     if(e.type==='pointerup'&&age<.21&&q.left>reserve){
      draw(q,begin(q),x,y);tidy()
      explain('A drop of batter. Hold to pour a pancake.')
     }else if(!pour(q,x,y,age<.21?.72:size))explain('No space for that ladleful. Try a smaller pool.')
     else if(q.temp>110)fx('sizzle',.8)
    }else if(id==='lift'){
     if(e.type==='keyup'){
      if(age<.36)handleCake(cake,1)
     }else if(cake.turned){
      if(age<.36&&!moved&&hypot(e.clientX-px,e.clientY-py)<12)handleCake(cake,1)
      else explain(handWords('Tap briefly to plate this one.'))
     }else{
      const rise=y-point(e)[1]
      if(rise>14)handleCake(cake,rise/(cake.r*.85))
      else if(age<.36&&!moved)addFruit(cake,x,y)
      else explain('Swipe up to flip it over.')
     }
    }else if(id==='berry'){
     const c=q.pan.find(c=>hypot(c.x-x,c.y-y)<c.r)
     if(c)addFruit(c,x,y)
     else explain(q.pan.length?handWords('Tap a wet pancake to drop one in.'):'These go in once there’s a pancake on the heat.')
    }
   }
   if(id==='line')tidy()
   refresh();api.save()
  }
  function tidy(){if(q.marks)q.marks=q.marks.filter(m=>m.p.length)}
  function key(e){
   const k=e.key.toLowerCase()
   if(k==='escape'||k==='tab')return false
   if(e.target instanceof HTMLButtonElement&&e.target.matches(':focus-visible')&&(k==='enter'||k===' '))return false
   if(hand||e.repeat)return true
   if(confirm){if(k==='enter')proceed();else if(k==='r')action('reset');return true}
   keys=true;refresh()
   if(k==='enter')proceed()
   else if(k==='r'&&['mix','pan','dress'].includes(q.phase))action('reset')
   else if(q.phase==='mix'){
    const id={f:'flour',m:'milk',e:'egg',' ':'whisk'}[k]
    if(id){start(id,278,214);if(hand)hand.key=k}
   }else if(q.phase==='pan'){
    if(k==='b')action('butter')
    if(k==='f'){
     // Work out from the middle of the newest pancake.
     const c=q.pan.findLast(c=>!c.turned),n=c?.fruit?.length||0
     if(c)addFruit(c,c.x+c.r*.27*sqrt(n)*cos(n*2.4),c.y+c.r*.27*sqrt(n)*sin(n*2.4))
     refresh();api.save()
    }
    if(['-','arrowdown','arrowleft'].includes(k))action('down')
    if(['+','=','arrowup','arrowright'].includes(k))action('up')
    if(k===' '){start('pour',...nextSpot(q));if(hand)hand.key=k}
    // Keep each number attached to its pancake when a neighbour
    // comes off the heat. A long press only lifts the edge.
    const c=q.pan.find(c=>c.slot===+k)
    if(c)hand={id:'lift',cake:c,start:t,key:k}
   }else if(q.phase==='dress'){
    const id=['pat','berries','maple',honey?'honey':null][+k-1]
    if(id)action(id)
   }
   return true
  }
  function up(e){if(hand?.key===e.key.toLowerCase())release(e)}
  function cancel(){hand=null;last=0;tidy()}
  function tick(dt){
   t+=dt
   if(hand){
    const age=t-hand.start,id=hand.id
    if(id==='flour'||id==='milk'){
     const limit=id==='flour'?145:185
     const diff=dt*(id==='flour'?36:46)
     const v=min(limit,q[id]+diff)
     if(q.whisk>0)q.whisk*=exp(-(v-q[id])*.035)
     q[id]=v
    }else if(id==='whisk'&&hand.key){
     whiskBy(dt*1.31)
     hand.x=221+58*cos(T*q.whisk);hand.y=195+49*sin(T*q.whisk)
    }else if(id==='pour')hand.size=min(q.left,.29+age*.73,1.46)
   }
   if(!confirm&&q.phase==='pan'){
    step(q,dt)
    if(q.temp>120&&(q.pan.length||q.fat>.88)&&t>sizzled){
     fx('sizzle',clamp((q.temp-110)/125,.1,.78));sizzled=t+1.37
    }
   }
   if(flip&&t-flip.start>=.39)flip=null
   for(const [cake,start] of moving)if(t-start>=.52){
    moving.delete(cake);fx('mug',.42)
   }
   if((hand||q.phase==='pan')&&t-saved>2.4){saved=t;api.save()}
   if((hand&&q.phase==='mix')||msg&&t>=until){if(t>=until)msg='';refresh()}
  }
  function loop(now){
   const dt=last?clamp((now-last)/1000,0,.12):0;last=now
   if(!document.hidden)tick(dt)
   if(repaint||q.phase==='pan'||q.phase==='mix'){
    g.clearRect(0,0,480,400)
    if(q.phase==='mix')art.mixView(q,t,hand)
    else if(q.phase==='pan')art.panView(q,t,hand,flip,keys,moving)
    else art.finished(q)
    repaint=false
   }
   frame=requestAnimationFrame(loop)
  }
  board.onpointerdown=down;board.onpointermove=move
  board.onpointerup=board.onpointercancel=board.onlostpointercapture=release
  root.addEventListener('click',e=>{
   const b=e.target.closest('button[data-batch]')
   if(b){keys=e.detail===0;action(b.dataset.batch)}
  })
  window.addEventListener('keyup',up)
  window.addEventListener('blur',cancel)
  document.addEventListener('visibilitychange',cancel)
  card();focus();frame=requestAnimationFrame(loop)
  return {key,destroy(){
   cancelAnimationFrame(frame)
   window.removeEventListener('keyup',up)
   window.removeEventListener('blur',cancel)
   document.removeEventListener('visibilitychange',cancel)
   cache.clear();api.save()
  }}
 }
 return {open,plate,single,bite,top,pictured,recipe:{fresh,ready,step,pour,turn,quality,nextSpot,begin,draw,drop,fruitOn}}
})()
