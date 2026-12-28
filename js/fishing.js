/* The stillwater off the dock. The rod, float and fish share a line.
   Cast reach is measured from the dock. Load and slack are independent. */
(()=>{
 'use strict'
 const {PI,sin,cos,abs,hypot,round,max,min,random}=Math,TAU=2*PI
 const clamp=(x,a=0,b=1)=>max(a,min(x,b)),rand=(a,b)=>a+random()*(b-a)
 const mix=(a,b,f)=>a+(b-a)*f,ease=x=>clamp(x)**2*(3-2*clamp(x))
 const hash=n=>(sin(12.38*n+127)*32752%1+1)%1
 // Pace describes the duration, power and pauses in a fish's runs.
 const fish=[
  {id:'bluegill',name:'Bluegill',cm:[11,28],k:2.05,d:0,pace:[.74,.33,2.15],note:'Drop a short cast beside the dock in daylight. Look for quick little tugs.'},
  {id:'perch',name:'Yellow perch',cm:[14,39],k:1.25,d:1,pace:[.55,.65,1.55],note:'Try either bank. Perch peck several times before they pull the float under.'},
  {id:'rainbow',name:'Rainbow trout',cm:[24,69],k:1.08,d:0,pace:[1.16,.92,1.75],note:'Look for a rise on a still morning or after a cold snap. It comes up before it leaps. Drop the rod for it.'},
  {id:'bass',name:'Smallmouth bass',cm:[23,54],k:1.55,d:1,pace:[1.14,.83,1.64],note:'Fish warm edges by day. In a heat wave, try a shaded bank. A tight line in the air throws the hook.'},
  {id:'lake',name:'Lake trout',cm:[39,98],k:1.1,d:2,pace:[2.18,.839,1.52],note:'Cast well past the dock. They feed deep in hot weather. Let it run, then reel while it’s blown.'},
  {id:'walleye',name:'Walleye',cm:[33,77],k:1.03,d:1,pace:[1.11,.84,1.53],note:'Try the fading light, fog or a passing shower. A hard pull often follows a quiet bite.'},
  {id:'catfish',name:'Channel catfish',cm:[36,90],k:1.08,d:2,pace:[1.84,.793,1.65],note:'After dark or in the rain, fish the bottom close to shore. Too heavy to turn, but it can be led.'},
  {id:'pike',name:'Northern pike',cm:[55,118],k:.69,d:0,pace:[1.32,1.09,1.37],note:'Cast tight to either bank. They strike without a nibble. When one lies still, leave it be.'},
  {id:'pumpkinseed',name:'Pumpkinseed',cm:[10,28],k:2.2,d:0,pace:[.44,.54,1.17],note:'Under the flies near the dock, listen for the double plip. A small, spirited fighter.'},
  {id:'brook',name:'Brook trout',cm:[18,51],k:1.19,d:1,pace:[.76,.84,1.22],note:'In cool weather look along the banks for a copper back rolling under the flies. Expect a short leap.'},
  {id:'kokanee',name:'Kokanee salmon',cm:[26,58],k:1.16,d:1,pace:[.92,.91,1.28],note:'Look for the red backs of a school in open water. They leap again and again, so be ready to give slack.'},
  {id:'sturgeon',protected:true,name:'White sturgeon',cm:[142,246],k:.85,d:2,pace:[2.05,.98,1.12],note:'Cast far at dusk or in rain. Swing the rod the way it runs. Catch and release.'},
  {id:'mirror',name:'Mirror carp',clue:'Gold in the silt',protected:true,cm:[54,107],k:1.75,d:2,pace:[2.46,.92,1.62],note:'By day, look down from the pier for glints of gold among the bubbles. Try a still day. Give it all the line it wants.'},
  {id:'tiger',name:'Tiger trout',clue:'Twin rises',protected:true,cm:[34,73],k:1.18,d:1,pace:[1.28,1.03,1.37],note:'At dawn or in fog, watch for two rolls in quick succession halfway out. It leaps and turns in midair.'},
  {id:'ghost',name:'Ghost muskie',clue:'A silver wake',protected:true,cm:[94,151],k:.76,d:0,pace:[1.31,1.19,1.28],note:'From the boat in rain or at dusk, look far out for a pale fin. Don’t trust its first rest, and don’t disturb the others.'},
  {id:'lantern',name:'Lantern trout',clue:'A blue glimmer',cm:[38,74],k:1.09,d:0,pace:[1.24,1.03,1.53],note:'On a clear night, cast into the glowing rings. Give it slack to leap, then watch it double back.'}
 ]
 const sizeText=n=>n.toFixed(1)+' cm'
 const massText=(n,f)=>{
  const g=n**3*f.k/100
  return g<1000?round(g)+' g':(g/1000).toFixed(2)+' kg'
 }
 function light(s){return s.minute>=1110||s.minute<325?'Night':s.minute<510?'Dawn':s.minute>=1000?'Dusk':'Day'}
 function conditions(s){
  const w=ValleyDay.at(s)
  const sky=w.storm>.45?'Storm':s.rain>.4?'Rain':w.fog>.25?'Fog':w.still?'Still':
   w.heat>.5?'Heat':w.cold>.4?'Cold':w.dew>.58?'After rain':light(s)
  return String(Math.floor(s.minute/60)%24).padStart(2,'0')+':'+String(Math.floor(s.minute%60)).padStart(2,'0')+' · '+sky
 }
 const offshoreNotes={
  lake:'Look past the feeding schools for a long, slow shadow. Watch for a second dive on the way in.',
  walleye:'Follow the wind lines at dusk. It’ll shadow the bait before it commits.',
  rainbow:'Look for a rise beyond the bow at first light. Drop the rod when it leaps.',
  sturgeon:'They pass right under the boat. Cast short and give it line when it dives. Catch and release.',
  catfish:'The biggest catfish cruise near the boat after dark.'
 }
 // The fish leaves a trail of phosphorescence. It is visible even before
 // opening the guide, and from the boat as well as the pier.
 const clearNight=s=>light(s)==='Night'&&s.rain<.125
 const near=.792,far=.394,posY=r=>mix(near,far,r**.79)
 const brassX=.285,brassReach=.31,brassY=posY(brassReach)
 const unclaimed=s=>!!s.discover&&!s.discover.boatKey&&!s.discover.boatOpen
 const fedKey=deep=>deep?'offshoreFed':'pierFed'
 const sightings=[new WeakMap(),new WeakMap()]
 function catchCounts(r){
  // Grilling changes the status of a kept fish. It isn't a third catch.
  const cooked=r.grilled||0,kept=max(cooked,r.kept||0)
  return [max(0,(r.n??1)-kept)+' released',kept>cooked&&(kept-cooked)+' kept',
   cooked&&cooked+' grilled'].filter(Boolean).join(' · ')
 }
 function bestDay(r){
  return r.when||(r.day?'Day '+r.day:'')
 }
 // The dock, the boat and each fishing view read the same lake clock.
 // A shoal surfaces briefly, once per stretch of water. Reading the
 // guide, leaving and coming back, or reloading never restocks it.
 function rise(s,deep=false){
  const approach=deep&&s.discover?.anchored?.rise
  if(approach&&approach.until>s.elapsed){
   if(s.fishing?.offshoreFed===approach.turn)return null
   const dt=max(0,7-(approach.until-s.elapsed))
   return {...approach,age:approach.age+dt,left:max(approach.left-dt,approach.until-s.elapsed)}
  }
  const period=27,clock=s.elapsed+(deep?13:0),turn=Math.floor(clock/period)
  if(s.fishing?.[fedKey(deep)]===turn)return null
  const seed=turn*31+(deep?251:8)
  const age=clock-turn*period-1-9*hash(seed),left=9.5+3*hash(seed+1)-age
  if(age<0||left<=0)return null
  // Lock a sighting on first contact. Dawn, rain or a bird passing
  // overhead can change the NEXT rise, never a fish already in view.
  const water=sightings[deep?1:0],known=water.get(s)
  if(known?.turn===turn)return {...known,age,left}
  // Visit all three depths regularly. Vary the banks independently,
  // so an edge, a deep run or a short cast never waits on a lucky roll.
  const band=turn%3,edge=turn%4
  // Keep the shallows clear of the reel and the submerged snag on the right.
  const bank=edge===2&&band===0?1:edge
  const [start,end]=bank===0?[.145,.246]:bank===2?[.771,.815]:[.348,band===1?.524:.63]
  let x=mix(start,end,hash(seed+2))
  let r=[.18,.45,.836][band]+hash(seed+3)*[.15,.26,.109][band]
  const a=s.birding
  let bird,blue=false
  // A school scatters after a photographed dive, then resurfaces in bursts.
  // Give it the first opportunity and every other turn after that.
  const hunt=a?.diveBy&&s.elapsed<a.diveUntil
  if(hunt&&(s.elapsed-age<a.diveUntil-240+period||turn%2===0)){
   bird=a.diveBy
   x=clamp(a.diveAt??.53,.13,.87)
   r=({egret:.45,kingfisher:.49,loon:.72,osprey:.64})[bird]||.56
  }else if(band===2&&clearNight(s))blue=true
  // A rise and the boathouse cork must never occupy the same cast.
  if(!deep&&unclaimed(s)&&abs(x-brassX)<.108&&abs(r-brassReach)<.22){
   if(bird)r=.555
   else x=.165
  }
  const id=blue?'lantern':bird?'perch':visitor(s,deep,turn,band)||species(habitat(s,x,r,deep),hash(seed+5)).id
  const sighting={turn,x,r,y:posY(r),bird,blue,fish:id,sign:signs[id]}
  water.set(s,sighting)
  return {...sighting,age,left}
 }
 // A rolling back breaks the surface, followed by two widening wakes.
 // Keep the light and dark lips legible against glare and through rain.
 function puddle(g,a,x,y,scale,night,still){
  const t=still?.35:a.age,high=a.blue?'#8fffff':night?'#b8e4ff':'#ffffeb'
  const k=still?1:clamp(min(a.age*4+.3,a.left*2+.2))
  g.save()
  g.translate(round(x),round(y));g.scale(scale,scale)
  const peck=a.sign==='peck',slash=a.sign==='slash',mud=a.sign==='bubbles'
  const period=peck?1.38:slash?2.08:mud?3.26:2.44
  const f=t%period,dir=a.turn%2?-1:1
  for(let i=0;i<3;i++){
   const u=(t/period+i*.38)%1
   const w=(6+65*(1-(1-u)**1.35))*(1.09-.19*a.r)*(peck&&i?.61:1),h=w*.265
   const cx=round((i-1)*(peck?22:6)),cy=round(sin(i*2.7+u*4)*(peck?7:1))
   g.globalAlpha=k*min(1,u*16,(1-u)*1.56)
   for(const [dy,color,line] of [[2,'#0c344bd6',3],[0,high,2]]){
    g.strokeStyle=color;g.lineWidth=line
    g.beginPath()
    g.ellipse(cx,cy+dy,w,h,0,.08+i*.34,PI-.21)
    g.moveTo(cx-w,cy+dy)
    g.ellipse(cx,cy+dy,w,h,0,PI,TAU-.33*(3-i))
    g.stroke()
   }
  }
  if(mud){
   if(a.fish==='mirror'){
    // Scattered gold scales catch the light as the carp tips down.
    for(let j=0;j<9;j++){
     const u=sin(4*t+j*1.8)
     g.globalAlpha=k*(.51+.46*u)
     const x=round((j-4)*6+sin(t)*16),y=round(4*sin(j*3.5+t))
     paint(g,x-2,y-1,8,5,'#925221')
     paint(g,x-2,y-1,7,3,'#ffc654')
     paint(g,x-1,y-2,4,2,'#fffbba')
    }
   }
   // Bubbles break in little clusters over a rooting bottom feeder.
   for(let j=0;j<15;j++){
    const u=(t*.74+hash(j+2))%1
    const x=round((hash(27+j)-.5)*56+sin(t+j)*3),y=round((hash(j)-.5)*18-4*u)
    const r=1+round(3.5*u)
    g.globalAlpha=k*min(1,(1-u)*6,u*6)
    oval(g,x,y,r+1,r,'#082c47bc')
    paint(g,x-r,y-r,r+1,2,high)
    paint(g,x+r-1,y,2,2,'#8cbfc8')
    if(u>.8)paint(g,x-r-3,y+3,2*r+5,1,high)
   }
  }else if(peck){
   // Insects dance just clear of the dimples between rises.
   for(let j=0;j<4;j++){
    const x=round((j-1.5)*14+sin(t*5+j)*8),y=round(-8-abs(sin(t*3+j*3.7))*14)
    g.globalAlpha=k*.88
    paint(g,x,y,4,3,'#261922')
    paint(g,x-1,y-1,3,2,high)
    paint(g,x+3,y-(cos(t*24+j)>0?2:0),3,1,high)
   }
  }else if(slash){
   // Small fish scatter ahead of a narrow V.
   g.globalAlpha=k*(1-ease((f-1.28)/.8))
   const nose=dir*round((ease(f/1.24)-.5)*70)
   if(a.fish==='ghost'){
    for(let j=0;j<12;j++){
     const dx=nose-dir*(16+j)
     paint(g,dx,-j,dir*round(18*(1-j/12)),2,'#408297')
     paint(g,dx,-j,-dir*(j<9?4:2),2,'#ddfffe')
    }
    paint(g,nose-dir*25,1,26,2,'#d8fffe')
   }
   for(let i=1;i<16;i++){
    const x=nose-dir*4*i
    for(const sign of [-1,1]){
     const y=sign*round(.95*i+sin(i+f*12)*1.3)
     paint(g,x,y,5,3,'#08273f')
     paint(g,x,y-1,5,2,high)
    }
   }
   for(let i=0;i<4;i++){
    const u=clamp((f-.16*i)/.62)
    if(u>0&&u<1)paint(g,dir*(i*4+u*40-8),-2-i-52*u*(1-u),8,3,high)
   }
  }
  if(!peck&&!mud&&!slash){
   const twin=a.fish==='tiger',red=a.fish==='kokanee'
   const color=twin?'#c68b3b':red?'#bf3834':a.fish==='brook'?'#bf6841':a.blue?'#3bcad4':'#43677d'
   const beat=twin?.76:red?1.36:period
   for(let i=0;i<(twin||red?2:1);i++){
    const u=(f+period-i*beat)%period
    const roll=clamp(u/.68),arc=4*roll*(1-roll)
    const X=round((roll-.5)*27+(twin||red?i*31-15:0)),h=round(arc*10)
    const Y=i*6
    if(!arc)continue
    g.globalAlpha=k
    for(let j=0;j<h;j++){
     const half=round(16*Math.sqrt(1-(j/h)**2))
     paint(g,X-half,Y-j,2*half,1,j>h*.72?'#103853':color)
     if(twin)for(let dx=-half;dx<half;dx++)if(cos((dx+j*.54)*.86)>.41)paint(g,X+dx,Y-j,1,1,'#44282a')
    }
    paint(g,X+3,Y+1-h,round(arc*8),2,high)
    paint(g,X-18,Y+1,36,1,high)
   }
  }
  if(!mud)for(let j=0;j<9;j++){
   const u=(f*.95+j*.107)%1
   g.globalAlpha=k*(1-u)
   const dx=(j%2?1:-1)*(6+hash(j)*19)*u
   const dy=(j%3-1)*5-(f<1?4*u*(1-u)*hash(j+1)*16:0)
   paint(g,dx,dy+3,5,2,'#154161')
   paint(g,dx,dy,4,3,high)
  }
  g.restore()
 }
 function surface(g,s,night){
  const a=rise(s)
  if(!a)return
  const x=40+880*a.x,y=149+48*(1-a.r)
  puddle(g,a,x,x>203&&x<365?min(y,166):y,.52-.13*a.r,night,s.calm)
 }
 // Signs belong to the feeding fish. Sampling them by lake turn keeps
 // watching, reading the guide and approaching by boat on the same school.
 const signs={bluegill:'peck',perch:'peck',rainbow:'roll',bass:'slash',lake:'roll',
  walleye:'slash',catfish:'bubbles',pike:'slash',sturgeon:'bubbles',lantern:'roll',
  pumpkinseed:'peck',brook:'roll',kokanee:'roll',mirror:'bubbles',tiger:'roll',ghost:'slash'}
 // A second chance comes on a predictable stretch of water. On an
 // ordinary day each visitor only passes through every other circuit.
 function visitor(s,deep,turn,band){
  const air=ValleyDay.at(s),hour=light(s)
  const lap=Math.floor(turn/3)+(s.day||1)
  if(!deep&&band===0&&hour==='Day'&&(air.still?lap%2===0:lap%3===2))return 'mirror'
  if(band===1&&(air.fog>.25||hour==='Dawn'&&lap%2))return 'tiger'
  if(deep&&band===2&&(s.rain>.4||hour==='Dusk'&&lap%2===0))return 'ghost'
 }
 function habitat(s,x,reach,deep){
  const edge=x<.27||x>.73,low=light(s)!=='Day',dark=light(s)==='Night',wet=s.rain>.4
  const far=reach>.6,near=reach<.37
  const air=ValleyDay.at(s)
  // Keep the ordinary feeding population in field-guide order. The
  // four visitors at the back of the book only come with their own sign.
  const weights={
   bluegill:deep?.02:(near?4.2:.45)*(dark?.3:1),
   perch:deep?.18:edge?1.9:1,
   rainbow:(deep?near?.85:3:(!edge?2:.7)*(low||wet?1.7:1))*
    (1+.68*air.cold+.88*air.still)*(1-.35*air.heat),
   bass:(deep?.28:(edge?2:.78)*(dark?.4:1))*(1+(edge?.71:-.22)*air.heat),
   lake:(deep?near?2.2:4.4:far?2.8:.18)*(1+.82*air.heat),
   walleye:(deep?low||wet?3:1.2:low||wet?2.7:.34)*(1+.88*air.fog+.48*air.storm),
   catfish:(deep?dark||wet?1.6:.27:(dark||wet?2.2:.2)*(near?2.7:.5))*(1+.53*air.dew),
   pike:deep?.72:edge?1.8:.035,
   pumpkinseed:!deep&&near&&!dark?2.75:.035,
   brook:(edge?1.08:.4)*(1+air.cold+air.dew)*(1-.76*air.heat),
   kokanee:(deep?2.25:far?1.26:.27)*(1+.55*air.cold),
   sturgeon:deep?near?2.9:low||wet?1.5:.75:(low||wet)&&reach>.81?.68:0
  }
  return fish.map(f=>weights[f.id]||0)
 }
 function species(weights,roll){
  let dart=roll*weights.reduce((a,b)=>a+b,0)
  return fish[weights.findIndex(w=>(dart-=w)<0)]||fish[0]
 }
 // The rings belong to one fish. That's the fish a good cast brings.
 function choose(s,a,centered,deep){
  const live=window.Forage?.carried(s),f=fish.find(f=>f.id===a.fish)
  const quality=clamp((deep?.32:0)+(deep?.68:1)*(random()*.67+random()*.33)+(centered?.14:0)+(live?.1:0)+(!deep&&window.Supper?.chummed(s)?.16:0))
  const descent=.2,delay=descent+(f.id==='pike'||f.id==='ghost'?1.12:rand(1.5,2.3))+(centered?0:.78)
  return {f,cm:round(mix(...f.cm,quality)*10)/10,quality,delay,descent,live:live?.name||''}
 }
 // Everything else in the water is out in the open. Fish cruise past, see
 // what lands near them and make up their own minds. Distances are in
 // screen pixels at 720p, so a phone and a desktop ask for the same aim.
 const schools=[new WeakMap(),new WeakMap()]
 const span=a=>a.w*mix(.62,1.04,clamp((a.y-far)/(near-far)))
 function hatch(s,deep,early,others=[]){
  const x=rand(.14,.84),reach=rand(.1,.9),chum=!deep&&window.Supper?.chummed(s)
  // A mixed view gives the angler something to choose between.
  const f=species(habitat(s,x,reach,deep).map((w,i)=>others.some(a=>a.f===fish[i])?w*.12:w),random())
  const quality=clamp((deep?.32:0)+(deep?.68:1)*(random()*.67+random()*.33)+(chum?.27:0))
  const cm=round(mix(...f.cm,quality)*10)/10,dir=random()<.5?-1:1
  return {f,cm,quality,w:86+min(124,cm*.98),x:early?x:dir>0?-.1:1.1,y:posY(reach)+.012,dir,face:dir,
   mood:'cruise',t:0,age:early?9:0,alpha:0,calm:0,life:rand(34,70),phase:random()*TAU,
   pace:rand(27,46),shy:quality>.6}
 }
 function schoolOf(s,deep){
  const store=schools[deep?1:0]
  let c=store.get(s)
  if(!c){
   store.set(s,c={fish:[],next:0})
   while(c.fish.length<4)c.fish.push(hatch(s,deep,true,c.fish))
   // Start them spread out, front to back.
   c.fish.sort((a,b)=>a.y-b.y).forEach((a,i)=>{a.y=mix(a.y,posY(.86-i*.24)+.012,.7)})
  }
  return c
 }
 const pecks={perch:[.3,.6,.9],pike:[],ghost:[],bass:[.5],catfish:[.4,.9],sturgeon:[.5,1]}
 function shoal(c,s,deep,dt,sx,sy,lure){
  let event=null
  const flee=a=>{a.mood='flee';a.t=0;if(lure)a.dir=a.x<lure.x?-1:1}
  if(lure)lure.age??=0
  let suitor=c.fish.find(a=>a.mood==='come'||a.mood==='doubt'||a.mood==='nose')
  for(const a of c.fish){
   a.age+=dt;a.t+=dt;a.calm=max(0,a.calm-dt)
   a.alpha=clamp(a.alpha+dt*(a.mood==='flee'&&a.t>.5?-1.4:1.2))
   const dx=lure?(lure.x-a.x)*sx:0,dy=lure?(lure.y-a.y)*sy:0,d=hypot(dx,dy)
   if(!lure&&a===suitor){a.mood='cruise';a.calm=2;a.t=0}
   if(a.mood==='cruise'){
    a.x+=a.dir*a.pace*(.75+.25*sin(a.age*.9+a.phase))*dt/sx
    a.y=clamp(a.y+sin(a.age*.37+a.phase)*7*dt/sy,far+.035,near-.005)
    // Pass above or below a neighbor instead of through it.
    for(const b of c.fish){
     const u=(b.x-a.x)*sx,v=(b.y-a.y)*sy
     if(b===a||abs(u)>(span(a)+span(b))*.62||abs(v)>58)continue
     a.y=clamp(a.y-((v||a.phase-b.phase)>0?1:-1)*24*dt/sy,far+.035,near-.005)
    }
    if(a.age<a.life&&a.age>4){
     if(a.x<.1)a.dir=1
     if(a.x>.87)a.dir=-1
    }
    if(!lure||a.calm)continue
    // A splash on its back is a fright. The same splash in front is supper.
    if(lure.plop&&d<52&&!lure.live){flee(a);event={type:'spook',a};continue}
    const ahead=dx*a.dir>-8
    // The splash carries. After that a plain bait is only a small thing in
    // a big lake, so it has to be in the way. Live bait never stops moving.
    const quiet=lure.live?0:clamp((lure.age-.6)/1.6)
    // A line left in peace is found in the end, so a poor cast is only slow.
    const patience=lure.live?0:clamp((lure.age-14)/14)
    const sight=110*patience+(ahead?mix(min(225,sx*.45),86,quiet):mix(70,40,quiet))*(lure.live?1.7:1)+(lure.twitch&&ahead?30:0)
    // It looks where it is going. What lands well above or below its line
    // is easy to miss.
    // An upright phone stretches the same water, so its lanes are wider.
    const view=lure.live?d:hypot(dx,dy*mix(2.4,1,patience)*min(1,(720/sy)**.5))
    if(!suitor&&view<sight&&a.x>.03&&a.x<.97){
     suitor=a;a.mood='come';a.t=0;event={type:'notice',a}
    }
   }else if(a.mood==='come'){
    if(a.t<.28)continue
    // Swim until the snout is at the hook, slowing over the last stretch.
    const side=abs(dx)>10?Math.sign(dx):a.dir,gap=span(a)*.38
    const tx=dx-side*gap,far2=hypot(tx,dy+5)
    a.dir=side
    if(a.shy&&!lure.live&&far2<88){a.mood='doubt';a.t=0;event={type:'doubt',a};continue}
    if(far2<4){a.mood='nose';a.t=0;a.pecks=[...(pecks[a.f.id]||[.4,.8])];a.take=(a.pecks.at(-1)||.15)+rand(.4,.75);continue}
    const go=min(far2,(48+far2*1.15+(lure.twitch?60:0))*dt)
    a.x+=tx/far2*go/sx;a.y+=(dy+5)/far2*go/sy
   }else if(a.mood==='doubt'){
    // The wary ones stop short. One small twitch settles it.
    if(lure.twitch){a.mood='come';a.shy=false;a.t=.28;continue}
    if(a.t>3.4){a.mood='cruise';a.calm=7;a.dir*=-1;event={type:'left',a};suitor=null}
   }else if(a.mood==='nose'){
    if(lure.twitch){flee(a);event={type:'pulled',a};suitor=null;continue}
    if(a.pecks.length&&a.t>a.pecks[0]){a.pecks.shift();event={type:'nibble',a}}
    if(a.t>a.take)event={type:'take',a}
   }else if(a.mood==='flee'){
    const go=330*Math.exp(-a.t*1.6)*dt
    a.x+=a.dir*go/sx;a.y=clamp(a.y+go*.12/sy,far,near)
   }
  }
  for(const a of c.fish)a.face+=clamp(a.dir-a.face,-dt*5,dt*5)
  c.fish=c.fish.filter(a=>!(a.mood==='flee'&&a.t>1.3)&&!(a.mood==='cruise'&&a.age>a.life&&(a.x<-.12||a.x>1.12)))
  c.next-=dt
  if(c.fish.length<4&&c.next<=0){c.fish.push(hatch(s,deep,false,c.fish));c.next=rand(2.5,5)}
  if(lure){lure.plop=lure.twitch=false;lure.age=(lure.age||0)+dt}
  return event
 }
 // A cast counts at release, even if the last ring fades in flight.
 // Reach is a timing tolerance. The lateral margin follows the drawn
 // wake, with a minimum for very wide screens.
 function present(s,deep,x,reach,aspect=16/9,a=rise(s,deep)){
  if(!a||s.fishing?.[fedKey(deep)]===a.turn)return null
  const distance=hypot((x-a.x)/max(.037,.076/max(1,aspect)),(reach-a.r)/.085)
  if(!(distance<=1))return null
  const book=s.fishing
  const pick=choose(s,a,distance<.58,deep)
  if(a.bird){pick.bird=a.bird;pick.delay=max(1.24,pick.delay*.68)}
  book[fedKey(deep)]=a.turn
  pick.rise=a
  return pick
 }
 function paint(c,x,y,w,h,color){
  c.fillStyle=color;c.fillRect(round(x),round(y),round(w),round(h))
 }
 function oval(c,x,y,w,h,color){
  c.beginPath();c.ellipse(x,y,max(0,w),max(0,h),0,0,TAU)
  c.fillStyle=color;c.fill()
 }
 function stroke(c,color,w,...pts){
  c.beginPath();c.moveTo(pts[0],pts[1])
  for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
  c.strokeStyle=color;c.lineWidth=w;c.stroke()
 }
 function gradient(c,x,y,u,v,colors){
  const g=c.createLinearGradient(x,y,u,v)
  colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s))
  return g
 }
 // The plain bait on the hook.
 function tackle(g){
  g.clearRect(0,0,72,42)
  g.save();g.lineJoin=g.lineCap='round'
  const dot=(x,y,r,k)=>oval(g,x,y,r,r,k)
  const cut=(x,y,w,h,k)=>paint(g,x,y,w,h,k)
  g.save();g.translate(2,-2)
  for(let n=0;n<2;n++){
   const path=t=>[13+t*43+5*sin(t*9),21+9*sin(t*8+1.8)+2*cos(t*17)]
   for(let j=0;j<=90;j++){
    const [x,y]=path(j/90),r=j>24&&j<38?5.1:3.9
    if(!n)dot(x,y+1,r+1.6,'#411a21')
    else{
     dot(x,y,r,j%3?'#b34737':'#8d302a')
     dot(x-1,y-1,r-.9,j%4?'#e36c4b':'#ad3836')
     if(j%5!==0)cut(x-2,y-3,1,1,'#ffbd7a')
    }
   }
  }
  g.restore()
  g.restore()
 }

 // Both the shoreline and the rod look out over the same water. Keep the
 // light, mirror image, weather and shore crop together in each view.
 function lakeView(view,api,deep=false){
  const g=view.getContext('2d'),still=api.reduced,air=()=>ValleyDay.at(api.state)
  const px=x=>round(x*W),py=y=>round(y*H)
  let W,H,S,tall,time,background,skyAt=''
  // The far shore stays still. Reflected bands wander by a pixel or two
  // under the breeze and break into smaller glints in the shallows.
  let oldLight,oldRain=0,shoreCrop,treeLine,reflected
  // Isolate the near treetops before tinting the illustration. The fog
  // behind them moves slowly against the faster veils on the water.
  function silhouette(c){
   let data
   try{data=c.getImageData(0,0,W,py(.3))}
   catch(err){if(err.name==='SecurityError')return null;throw err}
   const z=data.data
   for(let y=0;y<data.height;y++)for(let x=0;x<W;x++){
    const i=(x+W*y)*4,blue=z[i+2],green=z[i+1]
    const ink=max((green-blue+12)/24,(148-blue)/37)
    const height=y/H
    z[i+3]=round(255*max(ease(ink)*ease((height-.034)/.044),ease((height-.23)/.043)))
   }
   return data
  }
  function bank(c,mask){
   if(!mask)return null
   const tile=document.createElement('canvas')
   tile.width=W;tile.height=mask.height
   const layer=tile.getContext('2d')
   layer.putImageData(mask,0,0)
   layer.globalCompositeOperation='source-in'
   layer.drawImage(c.canvas,0,0)
   return tile
  }
  // Sample the graded bank itself, preserving the reeds, deadfall and
  // shoal in front of the reflection even when the viewport is cropped.
  function mirror(c,x0,x1){
   const y=py(deep?.297:.289),h=py(.287)
   const tile=document.createElement('canvas')
   tile.width=W;tile.height=h
   const k=tile.getContext('2d')
   k.imageSmoothingEnabled=false
   k.save();k.translate(0,h);k.scale(1,-1)
   k.drawImage(c.canvas,0,y-h,W,h,0,0,W,h);k.restore()
   k.globalCompositeOperation='source-atop'
   paint(k,0,0,W,h,oldLight==='Night'?'#07172e54':'#0c49774b')
   k.globalCompositeOperation='destination-in'
   paint(k,0,0,W,h,gradient(k,0,0,0,h,['#ffffffcf','#ffffffbc','#ffffff65','#ffffff00']))
   // The log and lily pads sit on top, in the closest corners.
   if(!deep)paint(k,0,0,W,h,gradient(k,x0,0,x1,0,['#ffffff00','#fffffffb','#ffffffff','#fffffffd','#ffffff00']))
   return {tile,y,h}
  }
  function grade(sky){
   const src=Scene.art(deep?'offshore':'fishwater')
   if(!src?.naturalWidth)return
   const mood=light(sky),rain=round(4*sky.rain)
   // Between sunset and dark, the light goes in six small steps.
   const dim=WeatherArt.late(sky)
   const kind=air().kind,id=kind+mood+rain+dim+' '+W+'x'+H
   if(id===skyAt)return
   // A new window size starts afresh. Otherwise, only the light has changed.
   if(skyAt.endsWith(' '+W+'x'+H))UI.dissolve(view,still)
   skyAt=id;oldLight=mood;oldRain=rain
   const sw=min(src.width,src.height*W/H),left=(src.width-sw)*(deep?.49:.627)
   shoreCrop=deep?-1:(.809*src.width-left)/sw
   const plate=window.RoomArt?.refined(api.state)?LakeSports.fishing(src,deep):src
   const scale=plate.width/src.width
   background=SceneRaster.prepare(plate,W,H,[left*scale,0,sw*scale,plate.height])
   const c=background.getContext('2d')
   const mask=['dew','fog','cold','heat','storm'].includes(kind)?silhouette(c):null
   if(mood==='Night'){
    WeatherArt.moonlight(c,0,0,W,H)
    if(!rain)for(let i=0;i<47;i++){
     const x=hash(i)*W,y=hash(i+113)*.125*H
     paint(c,x,y,i%7?1:2,1,i%5?'#f0f5ff82':'#f1efbaa5')
    }
    if(deep){
     // The last lights left on at home, reflected in the line of the pier.
     for(const u of [.45,.476,.482,.495,.503,.513,.519]){
      const x=(u*src.width-left)*W/sw
      const bloom=c.createRadialGradient(x,py(.228),0,x,py(.228),H*.024)
      bloom.addColorStop(0,'#ff9e3477');bloom.addColorStop(1,'#ffab4400')
      oval(c,x,py(.228),H*.024,H*.024,bloom)
      paint(c,x,py(.219),W/sw*6,py(.012),'#ffc269')
      paint(c,x,py(.223),W/sw*4,py(.006),'#fff2aa')
      for(let j=0;j<5;j++)paint(c,x+17*hash(u*430+j)-8,py(.308+.011*j+.01*hash(u*37+j)),W/sw*(4+5*hash(j)),2,'#fcba516e')
     }
    }
   }else if(mood!=='Day'){
    WeatherArt.lowSun(c,0,0,W,H,1-rain/4,mood==='Dawn')
   }
   if(rain&&mood!=='Night')WeatherArt.overcast(c,0,0,W,H,rain/4)
   if(dim)WeatherArt.moonlight(c,0,0,W,H,dim*.12)
   c.globalAlpha=1
   treeLine=bank(c,mask)
   reflected=kind==='still'?mirror(c,-left*W/sw,(src.width-left)*W/sw):null
  }
  function rings(x,y,r,f,alpha=1,mark=false){
   if(f<=0)return
   g.save()
   const w=r*S*f,h=w*.26
   g.translate(px(x),py(y));g.globalAlpha=clamp(alpha)
   g.lineWidth=S*(mark?2.8:1.55)
   for(const [dy,col] of [[2,'#12324ead'],[0,mark?'#ffe7a4':'#defaff']]){
    g.strokeStyle=col
    g.beginPath()
    for(let i=0;i<4;i++)g.ellipse(0,dy,w,h,0,i*PI/2+.07,(i+1)*PI/2-.07)
    g.stroke()
   }
   g.restore()
  }
  function lake(){
   if(!background){paint(g,0,0,W,H,'#46799b');return}
   g.drawImage(background,0,0)
   const t=still?0:time,dark=oldLight==='Night'
   const w=air(),gold=oldLight==='Dawn'||oldLight==='Dusk'
   const ink=dark?'violet':gold&&!w.cold?'morning':'blue'
   if(w.still&&reflected){
    const {tile,y,h}=reflected
    g.drawImage(tile,0,y)
    if(!still)for(let j=0;j<43;j++){
     const u=round(hash(j*17)*h),dx=round((1+u/h)*sin(1.3*t+53*j))
     if(dx)g.drawImage(tile,0,u,W,1,dx,y+u,W,1)
    }
   }
   if(!still&&!w.still)for(let i=0;i<134;i++){
    const f=hash(i+40),y=round((.309+f*.62)*H),h=round(1+hash(i)*4)
    const drift=round((sin(i+t*2)+cos(13*f+t*.9))*(1.67+f))
    const x=tall?4:round(W*(.17-f*.12)),w=W-x-(tall?4:round(.16*W))
    if(drift)g.drawImage(background,x,y,w,h,x+drift,y,w,h)
   }
   if(w.fog||w.heat||w.cold||w.storm||w.dew){
    WeatherArt.high(g,w,t,dark,gold,0,W,W*.55,H*.13,0)
    WeatherArt.low(g,w,t,dark,gold,0,W,W*.55,H*.194,H*.207)
    if(treeLine)g.drawImage(treeLine,0,0)
    WeatherArt.bank(g,ink,0,W,H*.214,H*.163,t*4,.55*w.fog,673)
    WeatherArt.bank(g,ink,0,W,H*.252,H*.091,t*6.5,.53*w.cold+.25*w.dew,431)
    if(w.cold)WeatherArt.bank(g,ink,0,W,H*.305,H*.052,t*9.5,.41*w.cold,289)
    const strength=max(w.storm*.31,w.heat*.16,w.fog*.31)
    g.save();g.globalAlpha=strength
    const tone=w.heat?'#ffaa59':w.storm?'#132358':dark?'#6f87b2':'#ffecd8'
    paint(g,0,H*.273,W,H*.36,gradient(g,0,H*.273,0,H*.63,[tone+'00',tone,tone+'57',tone+'16',tone+'00']))
    g.restore()
    if(w.flash>.005){
     g.save();g.globalAlpha=w.flash*.32
     paint(g,0,0,W,H,gradient(g,0,0,0,H,['#c5daff','#a3c9ff','#87a3fa00']));g.restore()
    }
   }
   if(shoreCrop>=0&&shoreCrop<=1){
    const x=px(shoreCrop),y=py(.03)
    const red=still?.5:ease((sin(t*2)-.52)*2)
    g.save();g.globalAlpha=.23+red*.77
    oval(g,x,y,6*S,6*S,'#ff431747');oval(g,x,y,2.25*S,2.25*S,'#ff5426')
    g.restore()
   }
   for(let i=0;i<(w.still?17:76);i++){
    const u=hash(i+70),x=hash(i*53),y=.338+u*.5
    const gleam=sin(1.74*t+i*8.2)
    if(gleam<.36)continue
    g.globalAlpha=(gleam-.36)*(dark?.75:1)
    paint(g,px(x),py(y),(3+9*u)*S,1.57*S,dark?'#7aacdc':'#fffbcd')
    if(i%5===0&&gleam>.9)paint(g,px(x)+4,py(y)-3,1.5,8,'#fff7b7')
   }
   g.globalAlpha=1
   if(oldRain)for(let i=0;i<oldRain*23;i++){
    const f=(hash(i+39)+t*1.36)%1
    const u=hash(i*42),v=.314+hash(i+23)*.652
    if(i%2)rings(u,v,16,f,.45*(1-f))
    const x=px((hash(i+10)+1-(t*.13)%1)%1),y=py((t*1.72+hash(i))%1)
    stroke(g,'#d2eef474',1,x,y,x-3,y+13)
   }
  }
  function draw(t){
   time=t;W=view.width;H=view.height;S=min(W,H)/720;tall=W<H
   grade(api.sky())
   lake()
   return oldLight
  }
  return {draw,rings}
 }
 // The spool has two ways to turn. Pressure brings the fish closer,
 // the drag pays line back out. Keep one clock for fish and tackle.
 // Beside the pier, these fish know where the cover is. The reeds are on
 // the left bank and the sunken log is on the right. Sideways pressure
 // turns a fish before it gets there. Open water has nothing to wrap.
 const cover=new Set(['bass','pike','brook','tiger','lantern'])
 const reeds=.175,log=.805
 // Four ways to fight. Panfish and walleye turn when the rod leans against
 // them. The others each want something else from the same two hands.
 const leapers={rainbow:2,brook:1,bass:2,kokanee:3,tiger:3,lantern:3}
 const ways={pike:'still',ghost:'still',lake:'heavy',catfish:'heavy',sturgeon:'heavy',mirror:'heavy'}
 const wayOf=id=>leapers[id]?'leap':ways[id]||'turn'
 function hooked(pick,x,reach,deep){
  const power=clamp(.31+pick.cm*.006+pick.quality*.23,.36,1.75)
  const length=hypot(4.7+reach*11,deep?[1,6,13][pick.f.d]:0),way=wayOf(pick.f.id)
  return {f:pick.f,deep,power,x,y:posY(reach),dir:x>.5?-1:1,face:x>.5?-1:1,vx:0,elapsed:0,
   load:.26,slack:0,fray:0,run:0,force:0,jump:0,turn:clamp(pick.f.pace[2]*.58,.68,1.2),coil:0,
   meters:length,line:length+11,stamina:1,spool:0,steer:0,sprint:false,runs:0,dive:false,
   way,note:'',leaps:leapers[pick.f.id]||0,rising:0,shake:0,slips:0,
   lying:0,rouse:0,nicks:0,easy:0,given:0,pulled:0,
   // A strong fish sees the shallows and bolts before it can be landed.
   bolts:power>1.15?2:power>.72?1:0,bolting:0,tack:0,wrap:0,refuge:!deep&&cover.has(pick.f.id)}
 }
 function fishRun(b){
  const f=b.f,[duration,pull,rest]=f.pace
  b.sprint=!b.sprint
  b.easy=0
  if(b.sprint){
   b.runs++;b.tack=b.given=b.pulled=0
   // A fish with cover in reach heads for the nearer bank. The rest
   // cross in front of the angler and turn before the edge.
   b.dir=b.refuge?(b.x<.5?-1:1):b.x>.68?-1:b.x<.32?1:-b.dir
   b.turn=b.elapsed+duration*rand(.93,1.09)*(.7+b.stamina*.39)
   b.dive=(b.deep||f.id==='mirror')&&f.d===2&&b.stamina>.16&&(b.runs%2===1||f.id==='lake'&&b.runs===2)
   b.force=pull*rand(.97,1.04)*(.48+b.stamina*.58)
   if(b.dive)b.force*=1.13
  }else{
   b.turn=b.elapsed+rest*rand(.86,1.11)
   b.force=0;b.dive=false
   if(b.way==='leap'&&b.leaps>0&&!b.bolting){
    // It stops pulling and comes up under the line. Then it leaps.
    b.leaps--;b.rising=.72;b.shake=0
    b.turn=b.elapsed+1.5+rest*rand(.86,1.11)
   }else if(b.way==='still'&&!b.bolting){
    // It lies like a sunken log. A muskie's first pause is a feint.
    b.lying=f.id==='ghost'&&b.runs===1?.95:rand(1.7,2.5);b.rouse=0
    b.turn=b.elapsed+b.lying+.05
   }else if(b.way==='heavy'&&b.given>b.pulled*2){
    // Line given freely comes back. The fish is blown for a while.
    b.easy=2.7;b.turn=b.elapsed+2.7
   }
  }
 }
 function playLine(b,dt,held,steering=0,wind=0){
  b.elapsed+=dt;b.note=''
  if(b.elapsed>=b.turn)fishRun(b)
  // Within sight of the pier it turns and goes once more, however tired.
  if(b.bolts&&b.meters<2.5&&!b.bolting&&!b.rising&&!b.jump){
   b.bolts--;b.bolting=1.9
   b.stamina=max(b.stamina,.42)
   b.sprint=false;b.lying=0;fishRun(b)
   b.force=max(b.force,.7);b.dive=false;b.turn=b.elapsed+1.9
  }
  b.bolting=max(0,b.bolting-dt);b.easy=max(0,b.easy-dt)
  if(b.lying){
   b.lying=max(0,b.lying-dt)
   // Allow a moment to notice that it has stopped. Then any pull wakes it.
   b.rouse=max(0,b.rouse+(held?dt:-2*dt))
   if(b.rouse>.85){
    b.lying=0;b.nicks++;b.note='roused'
    b.sprint=false;fishRun(b)
    b.force=max(b.force*1.2,1.05);b.stamina=min(1,b.stamina+.14)
    if(b.nicks>2)return 'bitten'
   }else if(!b.lying&&!(b.f.id==='ghost'&&b.runs===1)){
    // Left alone, it lifts its head and swims in.
    b.easy=2.9;b.turn=b.elapsed+2.9;b.stamina=max(0,b.stamina-.2);b.note='settled'
   }
  }
  b.coil=b.sprint||b.rising||b.jump||b.lying?0:ease(1-(b.turn-b.elapsed)/.46)
  if(b.rising>0){
   b.rising=max(0,b.rising-dt)
   if(!b.rising)b.jump=.78
  }else if(b.jump>0){
   const before=b.jump
   b.jump=max(0,b.jump-dt)
   // It shakes its head in the air. A tight line gives it something to
   // throw the hook against. A dropped rod gives it nothing.
   if(held)b.shake+=dt
   if(before>.39&&b.jump<=.39&&b.f.id==='tiger')b.dir*=-1
   if(!b.jump){
    if(b.shake>.36){
     b.slips++;b.note='slipped'
     // Little ones have less weight to throw it with.
     if(b.slips>(b.power>.72?1:2))return 'thrown'
    }else{
     b.stamina=max(0,b.stamina-.24);b.easy=1.6;b.note='bowed'
    }
    if(b.f.id==='bass'||b.f.id==='lantern')b.dir*=-1
   }
  }
  const leap=sin(PI*b.jump/.78),aloft=b.rising>0||b.jump>0
  b.run=mix(b.run,b.force,1-Math.exp(-dt*(b.way==='still'?13:8)))
  b.steer=mix(b.steer,steering,1-Math.exp(-dt*8))
  // Leaning away can turn a lateral run. A diving fish still needs line.
  const counter=-b.dir*b.steer*(b.dive&&b.way!=='heavy'?.25:1)
  const heavy=b.way==='heavy'&&b.sprint
  const drive=b.run*(1-(heavy?0:.33*counter))+leap*.13
  if(heavy){
   // Too much fish to turn. Pull against it and it digs in. Give it line,
   // or swing the rod the way it is going, and the run burns itself out.
   const against=max(0,counter),along=max(0,-counter)
   b.turn+=dt*.7*against
   if(!held&&against<.3)b.given+=dt*(1+along)
   else b.pulled+=dt
   if(along>.3)b.turn-=dt*.45*along
   if(held&&against>.5&&b.run>.4)b.note='dug'
  }else if(b.sprint&&!b.dive&&counter>.3){
   // Hold the rod over against a run and the head comes round.
   b.tack+=dt*counter
   if(b.tack>.62){
    b.tack=0;b.dir*=-1
    b.force*=.55;b.turn=min(b.turn,b.elapsed+.5);b.bolting=min(b.bolting,.1)
   }
  }
  const crank=held?1+wind*.26:0
  const strain=heavy?max(0,counter)*(held?.42:.12):0
  const goal=(held?.32+.056*b.power+.12*b.coil+.83*drive+.09*wind:.055+.21*drive)+strain
  b.load=mix(b.load,min(goal,1.25),1-Math.exp(-dt*(held?3.25:3.92)))
  // The line recovers when the pressure comes off, not on a
  // momentary dip through the red while the rod is still loaded.
  b.fray=clamp(b.fray+dt*(b.load>.9?1:b.load>.55?0:-1.6))
  // A fish pulling away tightens loose line, but cannot retrieve it
  // all for us. Successive stalls still cost a completely untended hook.
  // Slack given to a leap or to a fish lying still is never a mistake.
  const loose=b.load<.175&&drive<.45
  b.slack=clamp(b.slack+dt*(held?-2:aloft||b.lying?-.16:loose?1:-.16),0,3)
  const pressure=b.load>.24&&!b.lying
  // Winding alone tires a fish slowly. The right answer does most of the work.
  const side=heavy?0:max(0,counter)*(b.sprint?1:.55)
  const spent=heavy&&!held&&counter<.3?.17+.13*max(0,-counter):0
  const work=(pressure?(heavy?.02:.052)+.115*side:.012)+b.run*.036+spent*(b.power+.32)*.62
  b.stamina=clamp(b.stamina-dt*work/(b.power+.32))
  const resistance=(1+b.power*.55)*(1+drive*1.6)*(.5+b.stamina*(.55+.62*b.power))
  const gain=b.lying||b.jump?0:(crank*(2.4+max(0,counter)*.6)*(b.easy?2.1:1)+(b.easy?.3:0))/resistance
  const spill=max(0,drive-(held?.54:.12))*(1.15+b.stamina)
  b.spool=crank*(b.lying?0:7)-4*spill
  b.meters=clamp(b.meters+dt*(spill-gain),.15,b.line)
  if(b.lying)b.vx*=Math.exp(-dt*6)
  else{
   const speed=b.dive?.014:(.05+drive*.207)*(1-b.coil*.87)
   b.vx=mix(b.vx,b.dir*speed+(.49-b.x)*.32+b.steer*.058,1-Math.exp(-dt*5))
  }
  if(abs(b.vx)>.012)b.face=mix(b.face,Math.sign(b.vx),1-Math.exp(-dt*9))
  b.x=clamp(b.x+b.vx*dt,.115,.875)
  // The last run goes for the posts of the pier, or under the boat.
  // The heavy ones only want more line.
  const tucked=b.refuge&&!aloft&&!b.lying&&(b.x<reeds&&b.dir<0||b.x>log&&b.dir>0)
  const under=b.bolting>0&&b.sprint&&b.way!=='heavy'
  b.wrap=clamp(b.wrap+dt*((tucked||under)&&counter<.3?1:-1.4),0,2)
  if(!b.refuge){
   if(b.x<.15)b.dir=1
   if(b.x>.84)b.dir=-1
  }
  const y=clamp(.79-(b.deep?.017:.024)*b.meters+.012*sin(b.elapsed*3.5)*(b.lying?0:1)+(b.dive?.095:0),far,.806)
  b.y=mix(b.y,y,1-Math.exp(-dt*2.8))
  if(b.fray>.5)return 'snap'
  if(b.slack>1.64)return 'slack'
  if(b.meters>=b.line)return 'spooled'
  if(b.wrap>1.2)return under?'under':'cover'
  if(b.meters<.76&&held&&!aloft&&!b.lying&&b.run<.59)return 'land'
 }
 window.CedarFish={hooked,playLine,wayOf,catchCounts,bestDay,lakeView,fish,sizeText,massText,rise,surface,puddle,present,schoolOf,shoal,posY}
 window.openFishing=function(host,book,api,location){
  const deep=location==='deep',discover=api.state?.discover
  if(!book.best)book.best={}
  const stage=document.createElement('div')
  stage.className='fish-stage'
  stage.innerHTML=`
   <canvas class="fs-view" tabindex="-1" aria-label="Fishing. Cast ahead of a fish, or into widening rings. Tap the water to cast there. With keys, aim sideways, hold Space for distance and release. Tap the float or press Space to twitch the bait. Strike when the float goes under. Hold to reel and let go while the rod strains. Drag or use the arrows to turn a running fish the other way. G or L for the field guide and fishing log. R to retrieve."></canvas>
   <button class="fs-pill fs-log" title="Field guide and fishing log (G or L)" aria-keyshortcuts="G L"><span class="fs-bookicon"></span>Field guide</button>
   <div class="fs-pill fs-kit" hidden><canvas width="72" height="42"></canvas><span></span></div>
   <button class="fs-pill fs-retrieve" title="Retrieve (R)" hidden>Wind in</button>
   <div class="fs-tip" role="status"></div>
   <div class="fs-sheet" hidden></div>`
  host.append(stage)
  const el=s=>stage.querySelector(s),view=el('.fs-view'),g=view.getContext('2d',{alpha:false})
  const kit=el('.fs-kit'),log=el('.fs-log'),retrieve=el('.fs-retrieve'),tip=el('.fs-tip'),sheet=el('.fs-sheet')
  const still=api.reduced
  const fx=(id,k=.7,x=.5)=>api.fx(id,k,(x-.5)*1.25)
  let W,H,S,tall
  let time=0,last=0,raf,ended=false,phase='ready',since=0,panel=null,page=0,keys=false
  let reach=.072,aim=.43,spot=.43,pointer=null,pressKey='',held=false,steer=0,steering=0
  let wobble=0,selected=null,bobY=.66,submerge=0,flash='',until=0,fighting=null
  let seen=!!book.total,lastClick=0,nextTick=0,spool=0,wind=0,castFrom,releaseFrom
  const age=()=>time-since
  const ripples=[],drops=[]
  const px=x=>round(x*W),py=y=>round(y*H)
  const put=(x,y,r,sec,amount=1)=>ripples.push({x,y,r,sec,amount,at:time})
  function splash(x,y,amount){
   fx('splash',amount,x)
   for(let i=0;i<3;i++)put(x,y,(46+i*15)*Math.sqrt(amount),1.05+i*.19,1-i*.17)
   if(!still)for(let i=0;i<round(25*amount);i++){
    drops.push({x,y,at:time,vx:rand(-117,117)*amount,vy:rand(47,188)*amount})
   }
  }
  const keyInWater=()=>!deep&&unclaimed(api.state)
  // Reading a page should not spend the few seconds
  // left on a cast. Only hold a rise the player has actually seen here.
  let reading,returning
  function feeding(){
   if(reading)return reading
   if(returning){
    const {at,a}=returning,dt=time-at
    if(dt<a.left&&book[fedKey(deep)]!==a.turn)return {...a,age:a.age+dt,left:a.left-dt}
    returning=null
   }
   return rise(api.state,deep)
  }
  const school=schoolOf(api.state,deep),lureArt=document.createElement('canvas')
  lureArt.width=72;lureArt.height=42
  let lure=null,pointed=false,called='',calledAt=-9
  const suitor=()=>school.fish.find(a=>a.mood==='come'||a.mood==='doubt'||a.mood==='nose')
  let winding=0,foundAt=0,heard=-1,lastRise,retreat
  function text(msg,accent=false){
   if(tip.textContent!==msg)tip.textContent=msg
   tip.classList.toggle('fs-warn',accent)
  }
  function cue(){
   if(panel){text('');return}
   if(until>time){text(flash);return}
   if(phase==='ready'){
    // Anyone who has remembered the cork came here for it, not for a fish.
    if(keyInWater()&&discover.corkMemory)text(keys?'Aim for the red cork · hold Space for distance':handWords('Tap the red cork to cast to it'))
    else if(!seen)text(keys?'Aim ahead of a fish · hold Space for distance':handWords('Tap the water just ahead of a fish'))
    else text('')
   }else if(phase==='snag')text(held?'':keys?'Hold Space to wind in':'Hold to wind in')
   else if(phase==='key')text('Boathouse key · No. 07')
   else if(phase==='aim')text(seen?'':'Release to cast')
   else if(phase==='wait'){
    const a=suitor()
    if(a?.mood==='doubt')text((book.total||0)<4?keys?'It’s wary · Space to twitch':handWords('It’s wary · tap the float to twitch it'):'')
    else if(a||selected)text(seen?'':'Here it comes · wait for the float to sink')
    else text(seen||age()<1.6?'':keys?'Space to twitch · R to wind in':handWords('Tap the float to twitch it, or cast again'))
   }else if(phase==='bite')text(seen?'':keys?'Space to strike':handWords('Tap to strike'),true)
   else if(phase==='fight'){
    const f=fighting
    // Always name the side. The fish is quick and the reason is visible.
    // Everything else stays up long enough to read.
    const say=(msg,accent)=>{
     if(msg!==called&&called&&time-calledAt<.9)return
     if(msg!==called){called=msg;calledAt=time}
     text(msg,accent&&!!msg)
    }
    if(f.wrap>.12){called='';text((f.dir<0?'Pull right':'Pull left')+' · '+(f.bolting>0?deep?'it’s going under the boat':'it’s going under the pier':tall?'it’s in the cover':f.dir<0?'it’s in the reeds':'it’s in the log'),true)}
    else if(f.lesson&&time<f.lessonUntil)say(f.lesson,true)
    else if(still&&(f.rising||f.jump)&&held)say('It’s leaping · let go',true)
    else if(still&&f.lying&&held)say('It’s lying still · let go',true)
    else if(f.rising||f.jump||f.lying)say('')
    else if(!seen&&(held?f.load>.68:f.run>.67))say('Ease off',true)
    else if(!seen&&!held&&f.slack>.4)say('Reel in the slack',true)
    else if(!seen&&!held&&f.load<.38&&f.run<.32)say(keys?'Hold Space to reel':'Hold to reel')
    else say('')
   }else text('')
  }
  function announce(msg,sec=2){flash=msg;until=time+sec;cue()}
  function updateKit(){
   const live=window.Forage?.carried(api.state)
   kit.querySelector('span').textContent=live?'Live bait'+(live.left>1?' × '+live.left:''):''
   const picture=lureArt.getContext('2d')
   if(live)Forage.onHook(picture,live.id,72,42)
   else tackle(picture)
   const small=kit.querySelector('canvas').getContext('2d')
   small.clearRect(0,0,72,42);small.drawImage(lureArt,0,0)
   kit.classList.toggle('fs-none',!live)
  }
  function controls(){
   stage.dataset.phase=phase
   kit.hidden=log.hidden=phase!=='ready'||!!panel
   retrieve.hidden=phase!=='wait'||!!panel
   sheet.hidden=!panel
   cue()
  }
  function set(next){
   if(next==='ready')reach=.072
   phase=next;since=time;flash='';until=0;controls()
  }
  function target(e){
   const r=view.getBoundingClientRect()
   return {x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height}
  }
  function landing(){
   // A finger points at the water itself. Keys have to allow for the wind.
   if(pointed)return clamp(aim,.084,.92)
   const a=deep&&discover?.anchored
   const drift=window.Voyage?.breeze?.(api.state,a?a.x:296,a?a.y:485)||0
   return clamp(aim+.042*drift*reach**2,.084,.92)
  }
  function cast(){
   held=false;castFrom=rodPose()
   // A deliberate short cast can snag the loop, on purpose. Let the
   // player fish the surrounding shallows without snapping to the cork.
   spot=landing()
   const atKey=keyInWater()&&hypot((spot-brassX)/.034,(reach-brassReach)/.106)<1
   if(atKey){spot=brassX;reach=brassReach}
   bobY=posY(reach);submerge=0
   wobble=0;selected=atKey?{brass:true}:present(api.state,deep,spot,reach,W/H,feeding())
   if(selected?.rise)api.save()
   fx('cast',.66+reach*.28)
   set('cast')
  }
  function retrieveLine(reason=''){
   if(phase!=='wait'&&phase!=='bite')return
   if(selected)scatter(lureFish())
   fx('reel',.7);fx('splash',.22,spot);set('retrieve')
   if(reason)announce(reason)
  }
  function bite(){
   put(spot,bobY,45,.8);put(spot,bobY,76,1.21)
   fx('bite',.82,spot);set('bite')
  }
  // The float is a small animal once it moves. That is the whole trick.
  function twitch(){
   if(phase!=='wait')return
   if(selected){
    if(age()>selected.delay-.75){
     scatter(lureFish());selected=null;fx('splash',.2,spot);announce('Too soon. Let the float go under.')
     return
    }
    selected.delay=max(age()+.5,selected.delay-.3)
   }
   if(!lure||lure.rest>time)return
   lure.twitch=true;lure.rest=time+.55;wobble=.31
   put(spot,bobY,34,.7,.9);fx('nibble',.34,spot)
  }
  function company(dt){
   const a=lure&&!selected?lure:null
   const e=shoal(school,api.state,deep,dt,W/S,H/S,a)
   if(!e||phase!=='wait')return
   const q=e.a
   if(e.type==='spook'){put(q.x,q.y,52,1);announce(seen?'':'Right on its back. Land it just ahead.',2.6)}
   else if(e.type==='notice')put(q.x,q.y,26,.8,.7)
   else if(e.type==='doubt')put(q.x,q.y,22,.9,.6)
   else if(e.type==='pulled'){put(q.x,q.y,48,1);announce('Too soon. Let the float go under.')}
   else if(e.type==='nibble'){wobble=.31;put(spot,bobY,22,.7);fx('nibble',.5,spot)}
   else if(e.type==='take'){
    school.fish=school.fish.filter(a=>a!==q);school.next=6
    const live=window.Forage?.carried(api.state)
    selected={f:q.f,cm:q.cm,quality:q.quality,delay:age(),descent:0,taps:[],live:live?.name||'',size:span(q),
     from:{id:q.f.id,x:q.x,y:q.y,w:span(q),right:q.dir>0}}
    bite()
   }
  }
  function wait(dt){
   const elapsed=age(),s=selected
   if(!s){
    wobble=max(0,wobble-dt);submerge=wobble?sin(wobble*PI/.31)*.3:0
    return
   }
   if(!s.taps){
    const taps={perch:[.22,.48,.71],pike:[],walleye:[.63],catfish:[.33,.74],
     bluegill:[.35,.6],bass:[.51],sturgeon:[.37,.68],
     pumpkinseed:[.35,.47],brook:[.32,.65],kokanee:[.43],mirror:[.28,.73],tiger:[.57],ghost:[]}
    s.taps=(taps[s.f.id]||[.44,.67]).map(u=>s.descent+(s.delay-s.descent)*u)
   }
   if(elapsed>=s.delay){bite();return}
   if(elapsed>s.taps[0]){
    s.taps.shift();wobble=.31
    put(spot,bobY,22,.7);fx('nibble',.5,spot)
   }
   wobble=max(0,wobble-dt)
   submerge=wobble?sin(wobble*PI/.31)*.3:0
  }
  function hook(){
   const incoming=lureFish()
   if(selected.live){Forage.spend(api.state);updateKit()}
   fighting=hooked(selected,spot,reach,deep)
   fighting.face=fighting.dir=incoming.right?1:-1
   fighting.startWidth=incoming.w
   fighting.startDepth=(incoming.y-bobY)*H/S
   for(const a of school.fish)if(a.mood!=='flee'){a.mood='flee';a.t=0;a.dir=a.x<spot?-1:1}
   lastClick=nextTick=time
   splash(spot,bobY,.67)
   fx('hook',.87,spot);steer=wind=0;set('fight')
  }
  function lost(message){
   if(phase==='fight'){
    const b=fighting
    const p=fightPose(b,still?0:time)
    scatter({x:p.x/W,y:b.y,id:b.f.id,w:p.w/S,span:p.size/S,right:p.flip})
    splash(p.x/W,b.y,.55)
    fx(b.fray>.15?'snap':'splash',.58,b.x)
   }else scatter(lureFish())
   held=false
   set('miss');announce(message,2.28)
  }
  // Say what went wrong while there is still a fish on, and only until
  // the player has landed one of these without a slip.
  const lessons={slipped:'It nearly threw the hook. Let go when it leaps.',roused:'It felt that. Let go when it lies still.',dug:'Too heavy to turn. Let it run.'}
  function felt(b){
   if(b.note==='slipped'){splash(b.x,b.y,.5);fx('drag',.6,b.x)}
   else if(b.note==='roused'){splash(b.x,b.y,.72);fx('drag',.85,b.x)}
   if(b.note==='dug'&&b.lesson===lessons.dug)return
   if(lessons[b.note]&&!book.ways?.[b.way]){b.lesson=lessons[b.note];b.lessonUntil=time+2.4}
  }
  function fight(dt){
   const b=fighting,run=b.runs,jump=b.jump,bolting=b.bolting,rising=b.rising,lying=b.lying,easy=b.easy
   if(!held&&!pressed.size)steering*=Math.exp(-dt/1.1)
   // Avoid integrating a whole tail beat on a slow frame.
   let result
   for(let left=dt;left>0&&!result;left-=1/90){
    const step=min(left,1/90)
    result=playLine(b,step,held,steering,wind)
    spool+=step*b.spool
    if(b.note)felt(b)
   }
   // The tail tells its mood. It stops dead when a pike lies still.
   b.swim=(b.swim||0)+dt*(b.lying?.12+b.rouse*2.6:b.rising?3.4:b.easy?.9:1.75)
   steer=b.steer
   wind=max(0,wind-2.8*dt)
   if(b.runs!==run){
    put(b.x,b.y,48,.9,.65)
   }
   if(b.rising&&!rising){put(b.x,b.y,30,.7,.9);fx('nibble',.62,b.x)}
   if(b.jump&&!jump)fx('splash',.67,b.x)
   if(b.lying&&!lying)put(b.x,b.y,58,1.5,.5)
   if(b.easy&&!easy)put(b.x,b.y,40,1.1,.7)
   if(jump&&!b.jump)splash(b.x,b.y,.78)
   if(b.bolting>bolting){splash(b.x,b.y,.62);fx('drag',.8,b.x)}
   if(time>=nextTick){
    put(b.x,b.y,17+30*b.run+21*b.coil,.96,.44+b.run*.4+.32*b.coil)
    nextTick=time+(b.lying?.9:b.rising?.1:.24-.14*max(b.coil,b.run*.7))
   }
   if(b.wrap>.05&&time>=(b.rustle||0)){
    b.rustle=time+.24
    put(b.x+rand(-.02,.02),b.y+rand(-.015,.015),rand(24,46),.7,.95)
   }
   if(time>=lastClick){
    if(b.load>.68||b.run>.62&&!held){fx('drag',min(.85,.27+.61*b.load),b.x);lastClick=time+.39}
    // A fish lying still is dead weight. The handle barely moves.
    else if(held&&b.lying){fx('drag',.2,b.x);lastClick=time+.32}
    else if(held){fx('reel',.4,b.x);lastClick=time+.139/(1+wind*.3)/(b.easy?1.5:1)}
   }
   if(result==='snap')return lost(b.way==='heavy'&&b.pulled>.4?'The line snapped. It’s too heavy to stop. Let it run.':'The line snapped. Ease off as the rod bends.')
   if(result==='thrown')return lost('It threw the hook. Let go while it’s in the air.')
   if(result==='bitten')return lost('It bit through the line. Leave it be when it lies still.')
   if(result==='spooled')return lost('It took all the line. Go with a heavy fish, not against it.')
   if(result==='cover')return lost(tall?'It wrapped the line around a sunken branch.':b.x<.5?'It wrapped the line around the reeds.':'It wrapped the line around the log.')
   if(result==='under')return lost(deep?'It ran the line under the boat.':'It ran the line under the pier.')
   if(result==='slack')return lost('Too much slack. Reel sooner next time.')
   if(result==='land'){
    set('land');held=false
    fx('land',.77);splash(b.x,b.y,.93)
   }
  }
  function record(){
   const {f,cm}=selected,r=book.best[f.id],sky=api.sky()
   selected.first=!r
   selected.pb=r&&cm>r.cm
   // A new length record should leave the species' lifetime counts intact.
   if(!r||cm>r.cm)book.best[f.id]={...r,cm,when:conditions(sky)+(deep?' · Boat':''),bait:undefined,depth:undefined,n:r?.n||0}
   book.best[f.id].n++
   window.Journal?.catchFish(api.state,{id:f.id,cm,live:selected.live,deep,bird:selected.bird,pb:!!selected.pb,first:selected.first})
   if(selected.bird)api.state.birding.diveUntil=0
   if(deep)book.offshore=(book.offshore||0)+1
   if(fighting.way!=='turn'&&!fighting.lesson)book.ways={...book.ways,[fighting.way]:true}
   book.last=f.id;book.total=(book.total||0)+1;seen=true
   page=fish.indexOf(f)
   api.save()
   set('catch');openPanel('catch')
  }
  function releaseSize(){return 74+min(164,selected.cm*1.36)}
  function release(){
   // The last pull on the line shouldn't let the fish go unseen.
   if(panel!=='catch'||age()<.7)return
   const box=el('.fs-prize canvas').getBoundingClientRect(),v=view.getBoundingClientRect()
   const width=min(.875*box.width,.91*box.height/FishArt.ratio(selected.f.id))
   releaseFrom={x:(box.left-v.left+box.width*.5)/v.width,y:(box.top-v.top+box.height*.5)/v.height,w:width/v.width}
   dismiss();set('release')
  }
  function keep(){
   if(panel!=='catch'||age()<.7||book.keeper||ended||selected.f.protected)return
   const {f,cm}=selected,r=book.best[f.id]
   book.keeper={id:f.id,name:f.name,cm,...(selected.live&&{live:selected.live})}
   r.kept=(r.kept||0)+1
   fx('cloth')
   api.save()
   if(deep)api.close()
   else api.toGrill()
  }
  function advance(dt){
   if(phase!=='wait')lure=null
   if(phase!=='fight'&&phase!=='land')company(dt)
   if(phase==='ready'||phase==='aim'||(phase==='wait'&&!selected)){
    const a=feeding()
    if(a&&heard!==a.turn){
     heard=a.turn
     if(a.age<.5){
      fx('splash',a.sign==='slash'?.28:.17,a.x)
      if(a.fish==='pumpkinseed')fx('nibble',.42,a.x)
     }
    }
   }
   if(phase==='aim'){
    if(!pointed)reach=clamp(.072+age()*.635)
    if(pressed.size)aim=clamp(aim+dt*.64*(pressed.has('arrowright')-pressed.has('arrowleft')),.1,.9)
   }else if(phase==='cast'){
    spool-=dt*11
    if(age()>=.54+.35*reach){
     splash(spot,bobY,.37)
     if(selected?.rise){
      // The cast has landed. The fish either follows the lure from the
      // surface, or turns away while a different fish comes up from below.
      const a=selected.rise
      const here=surfaceFish({...a,age:a.age+age()})
      if(a.fish!==selected.f.id||a.bird)scatter(here)
      else selected.from=here
     }
     if(selected?.brass){
      winding=0;set('snag')
     }else{
      set('wait')
      lure={x:spot,y:bobY,plop:true,twitch:false,rest:time+.4,live:!!window.Forage?.carried(api.state)}
     }
    }
   }else if(phase==='snag'){
    if(held){
     const previous=winding
     winding=min(1,winding+dt*.82);spool+=dt*7
     if(previous<.64&&winding>=.64){
      splash(.408,.712,.17);fx('tag',.42,.408)
     }
     if(time>lastClick){fx('reel',.44);lastClick=time+.12}
     if(winding>=1){
      discover.boatKey=true;api.save()
      foundAt=time;held=false;fx('chime');set('key')
     }
    }
   }else if(phase==='key'){
    if(age()>4.1)set('ready')
   }else if(phase==='wait')wait(dt)
   else if(phase==='bite'){
    submerge=ease(age()/.21)
    const limit=selected.f.id==='ghost'?.94:selected.f.id==='pike'?1.06:selected.f.id==='perch'?1.32:1.53
    if(age()>limit*(seen?1:1.35))lost('Missed it. Strike as the float goes under.')
   }else if(phase==='fight')fight(dt)
   else if(phase==='land'&&age()>.49)record()
   else if(phase==='release'){
    const giant=selected.f.id==='sturgeon'
    if(!releaseFrom.wet&&age()>.56){
     releaseFrom.wet=true;splash(.47,.64,giant?1.16:.81)
     if(!giant)retreat={x:.47,y:.64,id:selected.f.id,w:releaseSize(),right:false,dir:-1,at:time}
    }
    if(giant&&age()>.85&&!releaseFrom.wake){
     releaseFrom.wake=true
     put(.55,.64,93,2.1,.79);put(.55,.64,47,1.3,.86)
    }
    if(age()>(giant&&!still?2.6:1.59))set('ready')
   }else if(phase==='retrieve'||phase==='miss'){
    spool+=dt*11
    if(age()>.59){
     const note=flash,remaining=until-time
     set('ready')
     if(note&&remaining>0)announce(note,remaining)
    }
   }
  }

  const water=lakeView(view,api,deep),rings=water.rings
  let oldLight
  function lake(){oldLight=water.draw(time)}
  function detail(){
   for(let i=ripples.length-1;i>=0;i--){
    const a=ripples[i],f=(time-a.at)/a.sec
    if(f>=1){ripples.splice(i,1);continue}
    rings(a.x,a.y,a.r,1-(1-f)**2,a.amount*(1-f*.97))
   }
   for(let i=drops.length-1;i>=0;i--){
    const q=drops[i],t=time-q.at,y=t*(t*340-q.vy)
    if(y>1){drops.splice(i,1);continue}
    const x=px(q.x)+t*q.vx*S,h=py(q.y)+y*S
    paint(g,x,h,3*S,5*S,'#b9e8f3ae');paint(g,x,h,2*S,2*S,'#ffffec')
   }
  }
  // Bench-built cork grip and anodized reel. Cache the concentric bands,
  // knurling and cork pores on one grid, and turn only the spool in play.
  function gripArt(){
   const tile=document.createElement('canvas')
   tile.width=184;tile.height=310
   const c=tile.getContext('2d')
   c.scale(.5,.5);c.translate(166,170)
   const gold=['#5d2714','#a85324','#f9b240','#ffea91','#be7128','#693323']
   const steel=['#1f1b2b','#425263','#7d8d97','#d8cfab','#807579','#322430']
   const cork=['#65331b','#af652d','#dd9746','#ffc371','#dc8140','#7d3a24']
   const ink='#211523'
   function band(y,h,r,pal){
    paint(c,-r-2,y-2,2*r+4,h+4,ink)
    paint(c,-r,y,r*2,h,gradient(c,-r,0,r,0,pal))
    paint(c,-r,y,2*r,2,'#ffde936c')
   }
   function handle(y,h,r){
    band(y,h,r,cork)
    for(let i=0;i<145;i++){
     const x=(hash(i)-.5)*r*1.76,z=y+hash(i+17)*h
     paint(c,x,z,hash(i+5)*6+1,hash(i+23)*2+1,i%3?'#7439226d':'#fff8a27d')
    }
    for(let j=14;j<h-2;j+=18){
     paint(c,-r,y+j,r*2,2,'#81392357');paint(c,-r,y+j+2,r*2,1,'#ffe39a72')
    }
   }
   handle(-109,78,21)
   handle(59,222,25)
   band(-137,10,14,steel);band(-125,5,17,gold);band(-117,8,20,steel)
   band(-29,7,24,gold);band(-20,62,20,steel);band(44,12,24,gold)
   for(let j=-15;j<38;j+=6)paint(c,-20,j,40,3,'#180d1b70')
   band(15,24,24,steel);band(25,4,24,gold)
   c.save();c.translate(-72,-5)
   const circle=(r,pal,x=0,y=0)=>oval(c,x,y,r,r,Array.isArray(pal)?gradient(c,-r*.5,r,r*.44,-r,pal):pal)
   for(const [d,r,k] of [[7,63,ink],[5,60,steel],[-3,59,ink],[-3,56,gold],[-3,53,ink],[-3,50,steel],[-3,46,ink],[-3,44,'#882f1e'],[-3,38,'#cd522b'],[-3,35,'#1a1c2c']])circle(r,k,d)
   for(let i=0;i<14;i++){
    const a=i*TAU/14,x=40*cos(a)-3,y=40*sin(a)
    circle(4,'#271624',x,y)
   }
   for(let i=35;i>18;i-=3)circle(i,i%2?'#718b78':'#cfb354',-3)
   circle(25,ink,-3);circle(22,steel,-3);circle(12,ink,-3);circle(8,gold,-3)
   c.restore()
   // The curled fingers wrap around the cork below the reel. The palm
   // and thumb share a light source, and occlude the near edge of the grip.
   c.save();c.lineWidth=3;c.lineJoin=c.lineCap='round'
   const edge='#321a22',deep='#70352a',low='#a85436',tan='#d58454',high='#ffbc78',sun='#ffe7aa'
   function cel(d,base,line,w=3){
    const p=new Path2D(d)
    if(base){c.fillStyle=base;c.fill(p)}
    if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke(p)}
   }
   const clip=new Path2D('M-27 45H27V278H-27Z')
   c.save();c.clip(clip)
   cel('M29 40L12 60L-12 72L-11 90L-35 106V238L25 272Z','#480d2382')
   c.restore()
   // Palm, outer knuckles and wrist.
   const palm=gradient(c,7,189,82,147,[deep,low,tan,high,high])
   cel('M26 86Q49 81 59 96Q76 108 75 133Q88 151 94 179L117 235L184 390H36L30 246Q22 218 18 196L25 167Z',palm,edge,4)
   cel('M31 92Q58 86 69 119L65 117L49 99L34 97Z',sun)
   cel('M28 104L49 105Q63 110 64 132Q42 111 32 143Z',low)
   // The curl of each finger narrows at the tip.
   for(const [x,y,k,a] of [[-39,194,.78,.03],[-46,165,.94,-.03],[-47,133,1.03,0],[-43,103,.96,.1]]){
    c.save();c.translate(x,y);c.rotate(a);c.scale(k,k)
    cel('M1 -3Q2 -12 14 -15L46 -17Q59 -19 65 -9Q71 8 63 13Q54 19 43 16L12 15Q2 14 1 6Z',
     gradient(c,12,-16,13,16,[low,tan,high,tan,low]),edge,3.2)
    cel('M2 4Q5 12 13 10L21 8Q41 13 64 3L60 12L50 15L13 14Q4 12 2 4',low)
    cel('M3 -3L11 -10L24 -11L17 -7L10 -2L5 3Z',sun)
    cel('M22 -8Q28 -6 24 -2M25 5L28 8',null,low,1.9)
    cel('M42 -7Q49 -11 60 -8Q64 -1 60 5Q56 7 44 6Q40 3 42 -7',
      gradient(c,42,-8,44,6,['#ffe1a6','#f9ab82','#cf704a']),low,1.8)
    cel('M58 -8L61 -6V4L59 5Z',sun)
    c.restore()
   }
   // Thumb and thenar pad.
   cel('M28 234Q8 217 9 186Q11 165 14 141Q13 129 2 116Q-10 107 -10 90L-10 71Q-10 55 -1 48Q4 44 10 48Q21 52 24 68L29 92L50 114Q70 130 78 154L92 180',palm,edge,3.5)
   cel('M10 193Q5 185 11 168L15 141L20 135Q19 161 36 182L37 194L27 181L19 171Z',low)
   cel('M18 119L25 121L37 138L54 152L45 150L28 137Z',low)
   cel('M23 71L29 93Q45 111 52 118L49 123L31 108L24 97Z',sun)
   cel('M-9 88Q-9 56 -1 50Q9 40 20 61L25 77L22 93Q9 104 -6 97Z',
    gradient(c,-9,91,18,85,[low,tan,high,high]))
   cel('M-5 60Q-1 49 8 52Q15 54 16 70L15 81Q10 86 -1 83L-5 76Z',
    gradient(c,-5,76,14,67,['#de744f','#ed9773','#ffcc99','#ffce96']),low,2)
   cel('M-4 63Q-2 51 7 53L12 59Q3 57 -4 63ZM11 62L14 63L14 75L11 74Z',sun)
   cel('M-4 100Q4 106 16 100M6 108L14 107M27 122L36 128M57 141L65 152',null,low,2)
   cel('M25 108L32 115M56 124L62 133M63 135L67 140',null,sun,2.5)
   cel('M23 204Q26 217 49 228L34 224L28 220ZM51 231L64 235L48 234Z','#78352a91')
   cel('M51 198Q74 211 76 227L101 230L83 185L76 174L80 191L73 208Z','#ffbb683d')
   c.restore()
   return tile
  }
  const handle=gripArt()
  // Keep the wrist and reel in the same cool light at night.
  const nightGrip=document.createElement('canvas')
  nightGrip.width=handle.width;nightGrip.height=handle.height
  const shade=nightGrip.getContext('2d')
  shade.drawImage(handle,0,0)
  shade.globalCompositeOperation='source-atop'
  paint(shade,0,0,handle.width,handle.height,'#16245268')
  function rodPose(){
   const clock=still?0:time
   const b=fighting
   let x=.61+.13*(aim-.46),y=.318+.006*sin(clock*1.7),bend=.015,load=0
   if(phase==='aim'){
    const t=ease(age()/.34)
    x=mix(x,.719+.065*(aim-.5),t);y=mix(y,.21,t)
    bend=-.024-.032*reach
   }else if(['cast','wait','bite','retrieve'].includes(phase)){
    const a=phase==='cast'?ease(age()/.34):1
    x=mix(castFrom.x,.56+.33*(spot-.48),a)
    y=mix(castFrom.y,.358+.16*(1-reach),a)+.007*sin(clock*2.5)
    if(phase==='cast'){
     const kick=still?0:sin(age()*24)*Math.exp(-age()*6)
     bend=mix(castFrom.bend,.015,a)-.072*sin(a*PI)+.046*kick
     y+=.065*kick
    }
    if(phase==='bite')y+=.055*submerge
    if(phase==='retrieve')y-=.09*sin(ease(age()/.52)*PI)
    bend+=submerge*.034
   }else if(phase==='fight'||phase==='land'){
    load=clamp(b.load)
    const kick=still?0:b.run*sin(clock*17)*.007+b.coil*sin(clock*28)*.009
    x=clamp(.572+(b.x-.46)*.58+steer*.145+kick,.2,tall?.776:.842)
    y=.235+.162*load+kick
    // Keep the tip out of the way of a surface leap on narrow screens.
    y=min(y,b.y-.096-(still?0:sin(PI*b.jump/.78))*94*S/H)
    if(phase==='land')y-=.108*ease(age()/.5)
    bend=.032+(tall?.132:.192)*load+kick
   }
   return {x,y,bend,load}
  }
  function silken(c,x,y,X,Y,sag,t){
   c.save()
   const k=clamp((t-.46)*2.73),red=t>.78
   c.beginPath();c.moveTo(x,y)
   c.quadraticCurveTo((x+X)/2,(y+Y)/2+sag,X,Y)
   c.lineWidth=(3.7+k)*S;c.strokeStyle='#13132291';c.stroke()
   c.lineWidth=(1.63+k*1.85)*S
   c.strokeStyle=red?'#ff6536':k>.25?'#ffc954':'#fff9d5ec';c.stroke()
   c.restore()
  }
  function rod(pose){
   const {x,y,bend,load}=pose
   const ox=px(tall?.89:.813),oy=py(tall?.834:.799)
   const tx=px(x),ty=py(y)
   const X=(ox+tx)/2+bend*H*.55,Y=(oy+ty)/2-bend*H*.84
   const a=Math.atan2(X-ox,oy-Y)
   const scale=S*(tall?.89:1)
   const path=t=>[(1-t)**2*ox+2*t*(1-t)*X+t*t*tx,(1-t)**2*oy+2*t*(1-t)*Y+t*t*ty]
   g.save();g.lineCap='round';g.lineJoin='round'
   // Build both tapered edges in one path. Short round line segments
   // would otherwise leave a dotted seam along a flexed blank.
   const strip=(u,v,color)=>{
    g.beginPath()
    for(const sign of [u,v]){
     for(let j=0;j<=26;j++){
      const t=sign===u?j/26:1-j/26
      const [x,y]=path(t),[nx,ny]=path(t-.002)
      const a=Math.atan2(y-ny,x-nx)
      const k=(10-7.15*t)*sign*scale
      g.lineTo(x+sin(a)*k,y-cos(a)*k)
     }
    }
    g.closePath();g.fillStyle=color;g.fill()
   }
   strip(-1,1,'#261822');strip(-.82,.73,'#743223')
   strip(-.73,.18,'#bb4527');strip(-.64,-.48,'#ffb549')
   const guides=[]
   for(const t of [.29,.52,.7,.837,.933,1]){
    const [x,y]=path(t),[nx,ny]=path(t-.015),r=(9-5*t)*scale
    const a=Math.atan2(y-ny,x-nx),u=sin(a),v=-cos(a)
    const lx=x+u*r*2,ly=y+v*r*2
    stroke(g,'#1e1824',2.2*r,nx,ny,x,y)
    stroke(g,'#9f5622',1.78*r,nx,ny,x,y)
    stroke(g,'#f9c14c',r*.91,nx-u*r*.32,ny-v*r*.32,x-u*r*.32,y-v*r*.32)
    stroke(g,'#241520',2.4*S,x,y,lx,ly)
    oval(g,lx,ly,r,r,'#302132');oval(g,lx,ly,r*.71,r*.69,'#d6b284')
    oval(g,lx,ly,r*.43,r*.43,'#273447')
    guides.push([lx,ly])
   }
   g.save();g.translate(ox,oy);g.rotate(a);g.scale(scale,scale)
   const late=oldLight==='Night'?1:WeatherArt.hour(api.state).night
   if(late<1)g.drawImage(handle,-166,-170,368,620)
   if(late>.01){
    const a=g.globalAlpha
    g.globalAlpha=a*late;g.drawImage(nightGrip,-166,-170,368,620);g.globalAlpha=a
   }
   g.translate(-75,-5);g.rotate(spool)
   stroke(g,'#1b1827',13,-15,0,45,0);stroke(g,'#967044',8,-13,0,44,0);stroke(g,'#f4cd76',3,-10,-2,45,-2)
   for(const [n,r,k] of [[0,11,'#211c2c'],[0,7,'#fbaf43'],[0,4,'#41252c'],[45,12,'#1c1726'],[45,8,'#743e28'],[45,4,'#d68242']])oval(g,n,0,r,r,k)
   g.restore()
   let [u,v]=[ox+(-81*cos(a)+50*sin(a))*scale,oy+(-81*sin(a)-50*cos(a))*scale]
   for(const [x,y] of guides){
    stroke(g,'#271f2a8f',2.34*S,u,v,x,y);stroke(g,'#ffefbbe3',1.22*S,u,v,x,y)
    u=x;v=y
   }
   g.restore()
   return [u,v]
  }
  function float(x,y,scale,depth,wet){
   g.save();g.translate(x,y);g.scale(scale,scale)
   if(wet){
    oval(g,0,6,24,6,'#08304060')
    g.beginPath();g.rect(-21,-80,42,90);g.clip()
    g.translate(0,61*depth)
   }
   // Vermilion quill, an ivory belly and two thin bands of brass.
   for(const [v,r,h,color] of [[-23,4,15,'#2b1b25'],[-24,2.4,13,'#f34919'],[14,3,14,'#231523'],[13,1.6,13,'#edd9a3']])paint(g,-r,v-h/2,r*2,h,color)
   oval(g,0,0,13,19,'#2f1820')
   oval(g,0,0,11,17,gradient(g,-11,0,11,0,['#bf1f17','#ff5a1d','#ffaf44','#df2f12']))
   g.save();g.beginPath();g.rect(-14,-4,28,24);g.clip()
   oval(g,0,0,11,17,gradient(g,-11,0,11,0,['#d2b691','#fff2d4','#fff5d9','#c39678']))
   g.restore()
   paint(g,-11,-5,22,2,'#543121');paint(g,-10,-3,20,1,'#fbc25b')
   oval(g,-4,-10,2.5,3,'#fff6ad');g.restore()
  }
  // The cork floats on its side. Its eye is submerged, leaving just
  // the chipped red end and one pale band visible above the waterline.
  // The same piece swings down on its split ring when tension lifts it.
  function brassKey(x,y,scale,angle,wet=0){
   g.save()
   g.translate(round(x),round(y));g.rotate(angle);g.scale(scale,scale)
   g.globalAlpha*=1-wet*(oldLight==='Night'?.44:.12)
   const ring=(x,y,r)=>{
    for(const [i,w,k] of [[1,7,'#421f1b'],[0,5,'#ae6327'],[-1,3,'#e7a737'],[-1.7,1,'#fff3be']]){
     g.beginPath();g.arc(x+i,y+i,r,0,TAU);g.strokeStyle=k;g.lineWidth=w;g.stroke()
    }
   }
   if(wet<.98)ring(0,9,9)
   g.save();g.translate(-4,16);g.rotate(.48+wet*1.77)
   for(const [x,y,w,h,k] of [[0,24,17,30,'#412128'],[0,23,15,28,'#922d1e'],[-1,22,14,26,'#dc481f'],[-2,21,11,25,'#ef6925']])oval(g,x,y,w,h,k)
   oval(g,0,3,3,3,'#48232b')
   stroke(g,'#ffba50',2,-9,7,-12,18,-12,26)
   paint(g,-13,31,26,4,'#ffde98')
   g.font='bold 9px Cedar';g.textAlign='center';g.fillStyle='#ffefc4'
   if(wet<.65)g.fillText('07',0,26)
   g.restore()
   if(wet>=.98){g.restore();return}
   g.save();g.translate(5,14);g.rotate(-.23)
   paint(g,-4,18,9,43,'#421f1b')
   paint(g,4,45,9,14,'#421f1b')
   paint(g,4,49,10,4,'#421f1b')
   paint(g,-2,18,5,41,'#d68828')
   paint(g,-2,18,2,41,'#fff1a7')
   paint(g,1,45,10,4,'#f6b946');paint(g,1,53,10,4,'#f6b946')
   paint(g,5,45,6,2,'#fff8b1');paint(g,5,53,6,2,'#fff8b1')
   paint(g,-6,23,13,4,'#7f4623');paint(g,-6,23,13,2,'#ffd568')
   ring(0,11,10)
   g.restore();g.restore()
  }
  function corkPosition(t,u=0){
   const slide=ease(u/.79),lift=ease((u-.48)/.52)
   const surface=py(mix(brassY,.712,slide))+round(sin(t*2.14)*1.7*S)
   const x=mix(px(brassX),px(.435),u)+(13+sin(t*.83)*2)*S*(1-u)
   const y=mix(surface,py(.52),lift)
   return {x,y,surface,lift}
  }
  function driftingCork(t,at,size){
   const {x,y,lift,surface}=at
   const wave=sin(t*2.14),night=oldLight==='Night'
   const k=1-lift
   if(lift<1){
    const cx=x-27*size
    g.save()
    g.globalAlpha=k
    oval(g,cx,surface+2*S,11*S,2.8*S,'#07304f72')
    paint(g,cx-6*S,surface+2*S,(7+2*wave)*S,2*S,night?'#ae5d4871':'#c4513073')
    paint(g,cx+wave*3*S,surface+4*S,5*S,S,night?'#67779d80':'#f0925582')
    g.restore()
   }
   g.save()
   if(lift<1){
    g.beginPath();g.rect(0,0,W,surface);g.clip()
   }
   const wet=1-ease((lift-.045)/.55)
   brassKey(x,y,size,still?0:.048*wave*wet+.12*sin(t*3.5)*(1-wet),wet)
   g.restore()
   if(lift>=1)return
   // A broken surface reflection follows the water rather than
   // pulsing or drawing a target over the cork.
   const cx=x-27*size
   g.save();g.globalAlpha=k
   paint(g,cx-11*S,surface,(7+wave*2)*S,S,night?'#799eceab':'#ddfbffb8')
   paint(g,cx+3*S,surface-S,(7-wave)*S,S,night?'#547cb190':'#c5ecf8b0')
   if(wave>.44)paint(g,cx+8*S,surface+2*S,6*S,S,night?'#6b84b285':'#a4e6fc87')
   g.restore()
  }
  function phosphor(x,y,w,t,right,strength){
   g.save()
   g.translate(round(x),round(y));g.scale(right?1:-1,.58)
   const R=w*.89,halo=g.createRadialGradient(0,0,0,0,0,R)
   halo.addColorStop(0,'#37fffbae');halo.addColorStop(.45,'#1d9fff57');halo.addColorStop(1,'#1177e000')
   g.globalAlpha=clamp(strength)*(.84+.16*cos(t*2.6))
   oval(g,0,0,R,R,halo)
   for(let i=0;i<18;i++){
    const a=(hash(i+22)+t*.47)%1
    const u=(.35-a*1.32)*w,v=(hash(i)*2-1)*(.1+.24*a)*w+S*sin(a*11)*3
    g.globalAlpha=clamp(strength)*(1-a)
    paint(g,u,v,(3+8*hash(i+30))*S,3*S,i%4?'#72ecff':'#e9ffff')
    if(i%4===0)paint(g,u+S,v-3*S,2*S,9*S,'#a5fcff')
   }
   g.restore()
  }
  // Keep a single fish in view from the first roll to the strike. Positions
  // are normalized so turning a phone mid-cast never strands a fish on shore.
  function surfaceFish(a){
   const t=still?.35:a.age
   const dir=a.turn%2?-1:1,slash=a.sign==='slash'
   const burst=t%2.08
   const dx=slash?dir*(ease(burst/1.24)-ease((burst-1.24)/.84)-.5)*70:sin(t)*18
   const size=a.bird?26:a.sign==='peck'?39:a.sign==='bubbles'?94:67
   return {id:a.fish,x:a.x+dx*S/W,y:a.y+(a.sign==='bubbles'?14:6)*S/H,
    w:size,right:slash?(burst<1.24?dir>0:dir<0):cos(t)>0}
  }
  const murk=document.createElement('canvas'),deepen=murk.getContext('2d')
  function underwater(p,t,alpha=1){
   const x=px(p.x),y=py(p.y),blue=p.id==='lantern'
   if(blue)phosphor(x,y,p.w*1.24*S,t,p.right,alpha*.91)
   g.save()
   g.globalAlpha=clamp(alpha)
   g.translate(x,y)
   if(p.span)g.scale(p.w/p.span,1)
   const size=(p.span||p.w)*S
   if(blue||p.id==='ghost'){
    g.fillStyle=blue?'#70efffa9':'#a8e6f5b0'
    FishArt.shadow(g,p.id,0,0,size,t,p.right)
   }else{
    // The fish itself, a little way down, over its shadow on the bed.
    const night=oldLight==='Night'
    g.fillStyle=night?'#020a2470':'#04233a5e'
    FishArt.shadow(g,p.id,S*5,S*17,size*.95,t,p.right)
    const w=Math.ceil(size*1.24),h=Math.ceil(size*FishArt.ratio(p.id)*1.5)
    if(murk.width!==w||murk.height!==h){murk.width=w;murk.height=h}
    else deepen.clearRect(0,0,w,h)
    deepen.globalCompositeOperation='source-over';deepen.imageSmoothingEnabled=false
    FishArt.draw(deepen,p.id,w/2,h/2,size,t,p.right)
    deepen.globalCompositeOperation='source-atop'
    deepen.fillStyle=night?'#4a86bd8c':'#0a5a8480';deepen.fillRect(0,0,w,h)
    g.globalAlpha=clamp(alpha)*(night?.62:.8)
    g.drawImage(murk,round(-w/2),round(-h/2))
   }
   g.restore()
  }
  function lureFish(){
   const q=selected,from=q.from
   const progress=clamp((age()-q.descent)/(q.delay-q.descent))
   const u=phase==='bite'?1:(q.f.id==='pike'||q.f.id==='ghost')?ease((progress-.5)*2):progress
   const w=q.size||64+min(95,q.cm*.71)
   const start=from||{x:spot+(spot>.5?-1:1)*w*S/W,y:bobY+12*S/H,w}
   // Give a fish directly under the splash room to wheel around, then
   // put its nose at the bait. Face in the actual direction of travel.
   const dir=spot>=start.x?1:-1,side=dir*S/W
   const turn=from&&!still?max(0,w*.69-abs(spot-start.x)*W/S):0
   const path=v=>mix(start.x,spot-side*w*.38,ease(v))-side*turn*sin(PI*v)
   const x=path(u),right=u>.94?dir>0:path(u+.01)>x
   const depth=0
   const y=mix(start.y,bobY+depth,ease(u))+sin(PI*u)*S/H*(still?0:10*sin(u*PI*2))
   return {x:x+side*submerge*6,y,
    w:mix(start.w,w,ease(u)),right,id:q.f.id,
    alpha:from?1:.88*ease((u-.28)/.6)}
  }
  function scatter(p){
   const dx=p.x-spot
   const dir=p.x<.24?1:p.x>.76?-1:abs(dx)>.008?Math.sign(dx):p.right?1:-1
   retreat={...p,at:time,dir}
   put(p.x,p.y,45,1,.74)
  }
  function dart(){
   if(!retreat)return
   const a=retreat,u=(time-a.at)/1.36
   if(u>=1){retreat=null;return}
   const path=v=>{
    const f=1-(1-clamp(v))**2
    const run=still?.32:1
    return {x:a.x+a.dir*f*run*min(.31,284*S/W),
     y:a.y+run*(sin(f*PI*1.36)*.026+.064*f*f)}
   }
   const k=1-ease((u-.43)/.57),blue=a.id==='lantern'
   // Brief tail beats, then a widening broken V and a trace of light
   // that lingers along the curve after the fish dives.
   if(!still)for(let i=1;i<=16;i++){
    const v=u-i*.016
    if(v<0)break
    const q=path(v)
    g.save();g.globalAlpha=k*(1-i/17)
    for(const side of [-1,1]){
     const x=q.x*W-a.dir*S*18,y=q.y*H+side*(3+i*.66)*S
     paint(g,x,y,6*S,S,blue?'#9bf8ff':'#aadceb')
     if(blue&&i%2)paint(g,x-5*S,y+side*3*S,2*S,2*S,'#70eafe')
    }
    g.restore()
   }
   const p=path(u)
   const span=a.span||a.w
   const facing=a.right===(a.dir>0)?1:abs(1-2*ease(u/.21))
   const w=mix(a.w,span,ease(u/.23))*(.36+.64*facing)
   underwater({...p,id:a.id,w:w*(1-.57*u),span:span*(1-.57*u),right:u<.105?a.right:a.dir>0},
    still?0:u*6,k*(a.alpha??1))
  }
  // Keep the hook at the snout. Carry the signed heading through zero
  // so a fast turn swings the tail around instead of teleporting it.
  function fightPose(b,t,land=0){
   const jump=still?0:sin(PI*b.jump/.78)
   const full=82+min(182,selected.cm*1.37)
   const span=full*(1-.53*clamp(b.meters/19))
   const size=S*mix(b.startWidth,span,ease(b.elapsed/.42))
   const tilt=b.face*(jump*clamp((.39-b.jump)*2.2,-.65,.65)+(b.lying?0:.068*sin(t*8))-.27*land)
   const w=size*(.32+.68*abs(b.face)),offset=.47*size*b.face
   // Keep a broadside fish on screen near the ends of a phone display.
   const x=clamp(px(b.x)-offset*cos(tilt),w*.5,W-w*.5)
   const X=x+offset*cos(tilt),Y=py(b.y)-S*(94*jump+land*49)
   const y=Y-offset*sin(tilt)+S*b.startDepth*(1-ease(b.elapsed/.32))
   return {x,y,X,Y,w,size,tilt,jump,flip:b.face>0}
  }
  function showFight(b,t){
   const n=b.f.id,land=phase==='land'?ease(age()/.49):0
   const {x,y,X,Y,w,size,tilt,jump,flip}=fightPose(b,t,land)
   g.save()
   g.fillStyle='rgba(1,17,37,'+(b.dive?.22:.39+.28*clamp(1-b.meters/6))+')'
   if(n==='lantern')phosphor(x,py(b.y),size*.86,t,flip,.65+.38*b.run)
   g.save();g.translate(x,py(b.y)+7*S);g.scale(w/size,1)
   const beat=still?0:b.swim||0
   FishArt.shadow(g,n,0,0,size,beat,flip)
   g.restore()
   if(!b.dive){
    g.save();g.translate(x,y);g.rotate(tilt);g.scale(w/size,1)
    const surface=max(ease((b.run-.16)/.45),ease((3.6-b.meters)/1.2))
    const shown=b.lying?.62:b.rising?.25+.75*ease(1-b.rising/.72):b.easy?.3:0
    g.globalAlpha=clamp(max(shown,surface*(.12+b.run*.32+max(0,3-b.meters)*.13))+jump*4+land)
    if(g.globalAlpha>.01)FishArt.draw(g,n,0,0,size,beat,flip)
    g.restore()
   }
   if(!still&&!b.dive&&jump<.06){
    const churn=b.run+b.coil
    for(let i=0;i<12;i++){
     const u=(t*2.6+hash(i))%1,s=i%2?-1:1
     g.globalAlpha=clamp(churn*(1-u))
     paint(g,X-b.face*u*size*.96,py(b.y)+s*(4+u*14+sin(t*14+i)*3)*S,(3+7*u)*S,2*S,oldLight==='Night'?'#97cce4':'#ecfff6')
    }
   }
   g.restore()
   return [X,Y]
  }
  function action(){
   const idle=phase==='ready'||phase==='aim',cast=phase==='cast'
   const fight=phase==='fight'||phase==='land',b=fighting
   const t=still?0:time
   const p=rodPose()
   if(keyInWater()&&phase!=='snag')driftingCork(t,corkPosition(t),.49*S)
   const hit=cast&&selected?.rise
   const a=hit?{...hit,age:hit.age+age(),left:1-ease(age()/(.54+.35*reach))}:
    idle||cast||(!selected&&phase==='wait')?feeding():null
   if(a){
    const x=px(a.x),y=py(a.y),u=still?.74:a.age
    if(a.bird){
     g.fillStyle='#07274064'
     for(let i=0;i<5;i++){
      const f=u*1.68+i*1.74
      FishArt.shadow(g,'perch',x+25*S*sin(f),y+S*(6+9*cos(f)),26*S,u,cos(f)>0)
     }
    }else underwater(surfaceFish(a),u,a.sign==='bubbles'?.56:1)
    puddle(g,a,x,y,S*(tall?1.16:1),oldLight==='Night',still)
    lastRise=hit?null:a
   }else if(lastRise){
    // A feeding window ended while watching or casting wide.
    if(!selected?.rise||lastRise.turn!==selected.rise.turn)scatter(surfaceFish(lastRise))
    lastRise=null
   }
   if(!fight&&panel!=='catch')for(const a of school.fish){
    const w=span(a),face=.34+.66*abs(a.face)
    underwater({id:a.f.id,x:a.x,y:a.y,w:w*face,span:w,right:a.face>0},t*(a.mood==='flee'?3:a.mood==='come'?1.6:.8)+a.phase,a.alpha)
   }
   dart()
   if(phase==='wait'||phase==='bite'){
    if(selected){
     const q=lureFish()
     underwater(q,t,q.alpha)
    }
    if(phase==='wait'){
     const u=ease(age()/.36),wiggle=still?0:sin(t*3)*3+wobble*26*sin(t*30)
     g.save();g.globalAlpha=.63*u
     const x=px(spot)+wiggle*S,y=py(bobY)+S*15*u
     stroke(g,'#e1f8e58f',S,px(spot),py(bobY),x,y)
     g.translate(x,y);g.rotate(-.93);g.scale(.34*S,.34*S)
     g.drawImage(lureArt,-36,-21)
     g.restore()
    }
   }
   const lineEnd=fight&&showFight(b,t)
   detail()
   if(panel==='catch'||phase==='release'){
    if(phase==='release'){
     const giant=selected.f.id==='sturgeon',u=ease(age()/.57),a=releaseFrom
     const v=ease((age()-.57)/(giant&&!still?1.84:.27))
     const glide=giant?min(W*.54,S*349):S*releaseSize()
     g.save()
     g.globalAlpha=1-v
     const run=still?.32:1,f=1-(1-clamp((age()-.57)/1.36))**2
     const dx=giant?.31*W*v:min(.31*W,284*S)*f
     const dy=giant?-.09*v:sin(f*PI*1.36)*.026+.064*f*f
     g.translate(px(mix(a.x,.47,u))-run*dx,py(mix(a.y,.64,u)+run*(dy-(giant?.028:.068)*sin(PI*u))))
     g.rotate((giant?-.09:-.47)*sin(PI*u)+(giant?.18*v:0))
     FishArt.draw(g,selected.f.id,0,0,mix(a.w*W,glide,u)*(1-(giant?.52*v:0)),time*2)
     g.restore()
    }
    return
   }
   const [x,y]=rod(p)
   const bob=sin(t*3.1)*2.1*S
   if(phase==='snag'||phase==='key'){
    const found=phase==='key'
    const u=ease(winding),k=found?ease((time-foundAt)*2.4):0
    const at=corkPosition(t,u),{x:X,y:Y}=at
    const size=S*(.49+.23*u+1.27*k)
    silken(g,x,y,X,Y,(1-u)*32*S,.14)
    if(!found||k<.9)float(mix(X,x,.53),mix(Y,y,.53)+8*(1-u)*S,.63*S*(1-k),0,false)
    if(u>0&&u<.61)rings((X-27*size)/W,at.surface/H,31,.48+u,.64-u)
    driftingCork(t,at,size)
   }else if(idle||phase==='miss'||phase==='retrieve'&&age()>.45){
    const X=x+sin(t*1.7)*14*S,Y=y+S*112+bob
    silken(g,x,y,X,Y-29*S,0,0)
    silken(g,X,Y+18*S,X-5*S,Y+71*S,1,0)
    g.save();g.translate(X-5*S,Y+82*S);g.rotate(-1.08);g.scale(S*.69,S*.69)
    g.drawImage(lureArt,-36,-21)
    g.restore()
    float(X,Y,S*1.13,0,false)
   }else if(fight){
    const [X,Y]=lineEnd
    const sag=(max(0,.38-b.load)*222+min(b.slack,1)*68)*S
    silken(g,x,y,X,Y,sag,b.load)
    // The float slides up the taut line on a jump.
    const d=clamp(56*S/max(1,hypot(x-X,y-Y)),.14,.48)
    float(mix(X,x,d),mix(Y,y,d)+2*sag*d*(1-d),.59*S,0,false)
    // Each charge leaves a tooth mark. The third goes through.
    for(let i=0;i<b.nicks;i++){
     const u=.045+i*.035,X0=mix(X,x,u),Y0=mix(Y,y,u)+2*sag*u*(1-u)
     stroke(g,'#13132291',4*S,X0-9*S,Y0-6*S,X0,Y0,X0+9*S,Y0-7*S)
     stroke(g,'#fff9d5',2*S,X0-9*S,Y0-6*S,X0,Y0,X0+9*S,Y0-7*S)
     stroke(g,'#fff9d5',2*S,X0-7*S,Y0+7*S,X0,Y0,X0+8*S,Y0+6*S)
    }
   }else{
    const u=cast?ease(age()/(.54+.35*reach)):phase==='retrieve'?1-ease(age()/.45):1
    const X=mix(x+12*S,px(spot),u),Y=mix(y+88*S,py(bobY)+bob,u)-sin(u*PI)*H*.28
    const sc=S*mix(1.23,1.11-.35*reach,u)
    silken(g,x,y,X,Y-sc*(26-25*submerge),28*S*(1-submerge),0)
    float(X,Y,sc,submerge,u>=1)
   }
   // Leave the small casting mark readable past the rod and reel.
   if(idle&&(phase==='aim'||keys)){
    const ry=posY(reach),target=landing()
    rings(target,ry,32,1,.93,true)
    oval(g,px(target),py(ry),4*S,2.6*S,'#fffacd')
   }
  }

  const closeButton='<button class="fs-done" data-action="dismiss">Done</button>'
  function openPanel(name){
   if(name==='journal')reading=feeding()
   panel=name;held=false;pointer=null;pressKey='';pressed.clear()
   sheet.className='fs-sheet fs-'+name
   if(name==='journal'){
    sheet.innerHTML=`<div class="fs-binding">
      <div class="fs-heading"><h2>Field guide</h2><button data-action="pocket" aria-keyshortcuts="J" title="Open journal (J)">Journal</button>${closeButton}</div>
      <div class="fs-catalogue">
       <div class="fs-index"></div>
       <div class="fs-entry" aria-live="polite"></div>
      </div>
     </div>`
    const index=el('.fs-index')
    fish.forEach((f,i)=>{
     const b=document.createElement('button')
     const name=commonName(f)
     b.dataset.fish=i;b.title=name
     if(f.clue)b.className='fs-afterdark'
     b.classList.toggle('fs-found',!!book.best[f.id])
     b.setAttribute('aria-label',name+(book.best[f.id]?', caught':', not caught yet'))
     b.append(specimen(f.id,136,65,.84,!book.best[f.id]))
     index.append(b)
    })
    showPage(fish.findIndex(f=>f.id===book.last))
   }else if(name==='catch'){
    const {f,cm,first,pb}=selected
    const best=book.best[f.id]
    const notice=first?'First catch':pb?'New personal best':'Best  '+sizeText(best.cm)
    sheet.innerHTML=`<div class="fs-landed" role="status">
      <p>${notice}</p>
      <h2>${f.name}</h2>
      <div class="fs-prize${f.id==='lantern'?' fs-glimmer':''}"></div>
      <strong>${sizeText(cm)} · ${massText(cm,f)}</strong>
      <div class="fs-actions">
       <button class="fs-done" data-action="release" aria-keyshortcuts="R" title="Release (R)">Release</button>
       ${f.protected||book.keeper?'':'<button class="fs-done fs-keep" data-action="keep" aria-keyshortcuts="K" title="Keep for grill (K)">Keep for grill</button>'}
      </div>
      ${f.protected?'<span>Catch and release · Saved in your journal</span>':book.keeper?'<span>A fish is already waiting at the grill.</span>':''}
     </div>`
    el('.fs-prize').append(specimen(f.id,760,330,.875))
   }
   controls()
  }
  function specimen(id,w,h,ratio,unknown=false){
   const a=document.createElement('canvas');a.width=w;a.height=h
   const c=a.getContext('2d'),wide=min(w*ratio,h*.91/FishArt.ratio(id))
   FishArt.draw(c,id,w/2,h/2,wide)
   if(unknown){
    c.globalCompositeOperation='source-in'
    paint(c,0,0,w,h,'#88654e88')
   }
   return a
  }
  function commonName(f){return f.clue&&!book.best[f.id]?f.clue:f.name}
  function showPage(n){
   page=max(n,0)
   const f=fish[page],r=book.best[f.id],entry=el('.fs-entry')
   stage.querySelectorAll('[data-fish]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===page)))
   entry.innerHTML=`
    <div class="fs-species"><h3>${commonName(f)}</h3><span>${f.cm[0]}–${f.cm[1]} cm</span></div>
    <p>${deep&&offshoreNotes[f.id]||f.note}</p>
    <div class="fs-details">${r?
     '<b>Best '+sizeText(r.cm)+' · '+massText(r.cm,f)+'</b><span>'+bestDay(r)+'</span><span>'+catchCounts(r)+'</span>':
     '<span>No catches yet</span>'}</div>`
   entry.prepend(specimen(f.id,400,140,.86,f.clue&&!r))
  }
  function dismiss(){
   if(!panel)return
   if(reading){returning={at:time,a:reading};reading=null}
   panel=null;sheet.replaceChildren();controls();api.save()
   view.focus({preventScroll:true})
  }
  sheet.onclick=e=>{
   const b=e.target.closest('button')
   if(!b){
    if(e.target===sheet&&panel!=='catch')dismiss()
    return
   }
   const d=b.dataset
   if(d.action==='dismiss')dismiss()
   else if(d.action==='release')release()
   else if(d.action==='keep')keep()
   else if(d.action==='pocket')api.journal?.('fish',fish[page]?.id)
   else if(d.fish!=null){showPage(Number(d.fish));fx('cloth',.33)}
  }
  api.bindTap(log,()=>{fx('cloth');openPanel('journal')})
  api.bindTap(retrieve,()=>retrieveLine())

  const pressed=new Set()
  function down(){
   if(phase==='ready'){
    held=true;if(!pointer)reach=.072;set('aim')
   }else if(phase==='key')set('ready')
   else if(phase==='snag')held=true
   else if(phase==='wait')twitch()
   else if(phase==='bite'){
    held=true;hook()
   }else if(phase==='fight'){
    held=true;lastClick=0
   }
  }
  function up(){
   // Giving line leaves the rod where it is for a moment. A thumb can let
   // a fish run and still hold it off the reeds.
   held=false;wind=0
   if(phase!=='fight'||pressed.size)steering=0
   if(phase==='aim')cast()
  }
  // The mark goes where the finger is. The water starts at the far bank.
  function point(q){
   pointed=true;aim=clamp(q.x,.084,.92)
   reach=clamp((near-clamp(q.y,far,near))/(near-far))**(1/.79)
  }
  view.onpointerdown=e=>{
   if(panel||pointer||pressKey||e.button!==0||!e.isPrimary)return
   keys=false;view.focus({preventScroll:true})
   const q=target(e)
   pointer={id:e.pointerId,...q,z:q.y}
   view.setPointerCapture(e.pointerId)
   if(phase==='wait'){
    // Tapping open water casts there. A fish at the hook makes any tap a tug.
    const a=suitor(),r=view.getBoundingClientRect()
    const near=hypot((q.x-spot)*r.width,(q.y-bobY)*r.height)<max(46,min(r.width,r.height)*.1)
    if(!near&&!selected&&(!a||a.mood==='come'&&hypot((a.x-spot)*W/S,(a.y-bobY)*H/S)>150)){fx('reel',.5);set('ready')}
   }
   if(phase==='ready')point(q)
   else if(phase==='fight')pointer.x-=steering/4.3
   down()
  }
  view.onpointermove=e=>{
   if(!pointer||e.pointerId!==pointer.id)return
   const q=target(e)
   if(phase==='aim')point(q)
   if(phase==='fight'){
    steering=clamp((q.x-pointer.x)*4.3,-1,1)
    wind=clamp(wind+max(0,q.y-pointer.z)*4)
    pointer.z=q.y
   }
  }
  view.onpointerup=e=>{
   if(e.pointerId!==pointer?.id)return
   // A wrist pitch directly at the floating tip works on touch screens.
   // Give a finger room on a small display, without magnetizing a broad
   // rectangle of water on larger ones. A held cast uses its actual reach.
   if(phase==='aim'&&age()<.2&&keyInWater()){
    const r=view.getBoundingClientRect(),range=max(22,min(r.width,r.height)*.034)
    const near=q=>hypot((q.x-brassX)*r.width,(q.y-brassY)*r.height)
    if(near(pointer)<range&&near(target(e))<range){aim=brassX;reach=brassReach}
   }
   pointer=null;up()
  }
  function cancel(){
   held=false;pointer=null;pressKey='';steering=wind=0;pressed.clear()
   if(phase==='aim')set('ready')
   last=0
  }
  view.onpointercancel=cancel
  view.onlostpointercapture=e=>{if(pointer?.id===e.pointerId)cancel()}
  let away=false
  function pause(){away=true;cancel()}
  function resume(){away=false;last=0}
  function key(e){
   const k=e.key.toLowerCase()
   if(k==='j'&&(panel==='journal'||(!panel&&phase==='ready'))){if(!e.repeat)api.journal?.('fish',panel?fish[page].id:book.last);return true}
   if(k==='tab')return false
   if((k==='enter'||k===' ')&&e.target?.tagName==='BUTTON'&&e.target.id!=='back')return false
   keys=true;pointed=false
   if(panel){
    if(e.repeat)return true
    if(panel==='catch'&&[' ','enter','escape','r'].includes(k))release()
    else if(panel==='catch'&&k==='k')keep()
    else if(panel==='journal'){
     if(['enter','escape','l','g',' '].includes(k))dismiss()
     else if(k.startsWith('arrow')){
      const delta={arrowup:-4,arrowdown:4,arrowleft:-1,arrowright:1}
      showPage((page+fish.length+delta[k])%fish.length)
     }
    }
    return true
   }
   if(k==='escape')return false
   if(pointer)return true
   if((k===' '||k==='enter')&&!e.repeat&&!pressKey){pressKey=k;down()}
   else if(k.startsWith('arrow')){
    pressed.add(k)
    if(phase==='fight'){
     steering=Number(pressed.has('arrowright'))-Number(pressed.has('arrowleft'))
     if(k==='arrowdown')wind=1
    }
    if(phase==='ready')aim=clamp(aim+(k==='arrowright'?.028:k==='arrowleft'?-.028:0),.1,.9)
   }else if(k==='r')retrieveLine()
   else if(phase==='ready'&&!e.repeat){
    if(k==='l'||k==='g')openPanel('journal')
   }
   return true
  }
  function keyup(e){
   const k=e.key.toLowerCase()
   if(k===pressKey){pressKey='';up()}
   pressed.delete(k)
   if(!pointer)steering=Number(pressed.has('arrowright'))-Number(pressed.has('arrowleft'))
  }
  function resize(){
   if(!stage.isConnected)return
   const r=stage.getBoundingClientRect()
   tall=r.width<r.height
   const ratio=clamp(r.width/max(r.height,1),.415,2.46)
   W=view.width=tall?640:round(720*ratio)
   H=view.height=tall?round(640/ratio):720
   S=min(W,H)/720;g.imageSmoothingEnabled=false
  }
  function frame(ms){
   if(ended)return
   raf=requestAnimationFrame(frame)
   if(away||document.hidden||!stage.isConnected){last=0;return}
   if(ms-last<1000/60-1)return
   const dt=last?min(.085,(ms-last)/1000)*(still?.78:1):0
   last=ms
   if(panel&&panel!=='catch'){lake();action();return}
   time+=dt
   if(!panel)advance(dt)
   lake();action();cue()
  }
  window.addEventListener('keyup',keyup)
  window.addEventListener('blur',pause)
  window.addEventListener('focus',resume)
  document.addEventListener('visibilitychange',cancel)
  const observer=new ResizeObserver(resize);observer.observe(stage)
  resize();updateKit();controls();lake();action()
  raf=requestAnimationFrame(frame)
  return {key,destroy(){
   ended=true;observer.disconnect();cancelAnimationFrame(raf)
   window.removeEventListener('keyup',keyup)
   window.removeEventListener('blur',pause)
   window.removeEventListener('focus',resume)
   document.removeEventListener('visibilitychange',cancel)
   api.save()
  }}
 }
})()
