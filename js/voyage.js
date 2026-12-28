/* Across Cedar Lake. Travel and the view share one continuous shoreline.
   The hull is built in boat coordinates, so the dog, windscreen and the
   two seats stay on the same side of the gunwale as the launch turns. */
window.Voyage=(()=>{
 'use strict'
 const {PI,abs,sin,cos,sign,round,floor,min,max,sqrt,hypot,exp}=Math, TAU=PI*2
 const W=2172,H=724
 const clip=(v,a=0,b=1)=>max(a,min(b,v)),mix=(a,b,t)=>a+(b-a)*t
 const hash=n=>(sin(n*23.78+92.4)*43657.29%1+1)%1
 const areas={
  boathouse:{x:296,l:56,r:518,y:352,dir:1},
  island:{x:1053,l:768,r:1196,y:283,dir:1},
  camp:{x:1784,l:1613,r:2146,y:256,dir:-1}
 }
 const buoy={x:1376,y:578}
 function layer(w,h){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  const g=c.getContext('2d')
  g.imageSmoothingEnabled=false
  return g
 }
 function box(g,x,y,w,h,k){g.fillStyle=k;g.fillRect(round(x),round(y),round(w),round(h))}
 function oval(g,x,y,w,h,k){
  g.beginPath();g.ellipse(x,y,w,h,0,0,TAU);g.fillStyle=k;g.fill()
 }
 function shape(g,k,...ps){
  g.beginPath()
  for(const [x,y] of ps)g.lineTo(x,y)
  g.closePath();g.fillStyle=k;g.fill()
 }
 function line(g,k,w,...ps){
  g.beginPath()
  for(const [x,y] of ps)g.lineTo(x,y)
  g.lineWidth=w;g.strokeStyle=k;g.stroke()
 }
 function wash(g,x,y,x1,y1,...colors){
  const m=g.createLinearGradient(x,y,x1,y1)
  colors.forEach((k,i)=>m.addColorStop(i/(colors.length-1),k))
  return m
 }
 function glow(g,x,y,r,col){
  const m=g.createRadialGradient(x,y,0,x,y,r)
  m.addColorStop(0,col);m.addColorStop(1,col.slice(0,7)+'00')
  box(g,x-r,y-r,r*2,r*2,m)
 }
 const bow=[[-108,34,35],[-103,37,35],[-90,39,35],[-42,40,35],[4,40,36],[39,39,37],[66,36,38],[91,30,39],[112,21,40],[130,11,41],[146,0,42]]
 // Project rib positions onto each strake. The keel lifts forward and
 // the side panels converge before the stem reaches the waterline.
 function launch(yaw,t,night,s,density=1,crew=null){
  const c=abs(cos(yaw)), z=sin(yaw)
  const g=layer(Math.ceil(338*density),Math.ceil(225*density))
  g.scale(density,density)
  g.translate(169,167);g.lineJoin='round';g.lineCap='round'
  const p=(x,y,h)=>[c*x-z*y,.244*(x*z+c*y)-h]
  const edge=(side,f=0,start=0)=>bow.slice(start).map(([x,y,h])=>p(x-(x>66?(x-66)*.37:2)*f,y*side*(1-.20*f),h*(1-f)+6*f))
  const rim=(side,k,f=0,w=1.2)=>line(g,k,w,...edge(side,f))
  const shell=(side,a,b,k)=>shape(g,k,...edge(side,a),...edge(side,b).reverse())
  const strip=(a,b,h,k)=>shape(g,k,p(a,-31,h),p(b,-31,h),p(b,31,h),p(a,31,h))
  const ink='#251a24'
  function panel(side){
   const grain=wash(g,-108,-27,136,-18,'#692612','#a94813','#71260e','#542016','#bc5316','#692512','#4b2118')
   shell(side,0,1,grain)
   for(let j=1;j<19;j++)rim(side,j%4===0?'#4616129e':(j%2?'#f99a3a40':'#44202a54'),j/24,j%4===0?1.2:.72)
   for(const [xx,yy,w] of [[-59,40,1],[54,38,.74],[65,37,.53]]){
    shape(g,'#ffac3666',p(xx-14*w,side*yy*.83,12),p(xx+8*w,side*yy*.83,12),p(xx+33*w,side*yy,35),p(xx+3*w,side*yy,35))
    line(g,'#ffe497a6',1.6,p(xx-3*w,side*yy*.87,17),p(xx+13*w,side*yy*.98,35))
   }
   shell(side,.78,1,'#dfbf8e')
   shell(side,.79,.91,'#ffedc6')
   shell(side,.725,.80,'#aa1d15')
   rim(side,'#ffe287',.72,1);rim(side,ink,1)
   rim(side,'#572319',.075,2.3)
   rim(side,'#bfd7da',.036,1.6)
   rim(side,'#fff8dd',0,1.2)
   for(let j=0;j<64;j++){
    const b=1+floor(hash(j+4)*6)
    const [l,m]=bow[b],[l1,m1]=bow[b+1]
    const u=hash(j),v=min(1,u+hash(j+13)*.42),z=14+hash(j*41)*18
    line(g,j%2?'#ffd76f56':'#3d192363',.83,p(mix(l,l1,u),side*mix(m,m1,u)*.93,z),p(mix(l,l1,v),side*mix(m,m1,v)*.93,z+.6))
   }
   for(const i of [1,3,5,7,9]){
    const [x,y,h]=bow[i]
    oval(g,...p(x,side*y,h-1),1.1,1.1,ink)
   }
  }
  function motor(){
   const [x,y]=p(-124,0,0)
   g.save();g.translate(x,y)
   const k=wash(g,-17,0,16,0,'#172338','#f4ce90','#73717d','#2c333f','#161827','#667784')
   shape(g,k,[-7,-3],[-8,-19],[-13,-31],[12,-33],[6,-15],[6,-2])
   line(g,ink,5,[2,-17],[15,-24],[23,-21])
   box(g,-9,-6,19,2,'#17212c');box(g,-10,-7,18,1,'#e8dbc4')
   shape(g,ink,[-17,-32],[-16,-47],[-12,-51],[-4,-53],[10,-52],[17,-47],[17,-32],[11,-28],[-13,-28])
   shape(g,k,[-16,-33],[-15,-46],[-10,-50],[6,-52],[16,-46],[16,-33])
   box(g,-15,-44,30,4,'#1c293d');box(g,-16,-35,32,2,'#e3c98e');box(g,-16,-38,31,1,'#b23321')
   line(g,'#fff4cf',2,[-14,-46],[-9,-50],[6,-51],[13,-49])
   line(g,ink,3,[7,-25],[16,-29],[23,-26])
   g.restore()
  }
  function seat(x,span){
   const [u,v]=p(x,0,36),w=10+span*abs(z)
   strip(x,x+20,21,'#6f3f35')
   shape(g,'#9e6337',[u-w+2,v+13],[u-w-4,v-4],[u-w+1,v-11],[u+w-5,v-11],[u+w,v-8],[u+w+2,v+12])
   shape(g,wash(g,u-w,v-10,u+w,v,'#ffe0a0','#ffefbf','#b57643'),[u-w+2,v+9],[u-w-2,v-4],[u-w+2,v-10],[u+w-4,v-10],[u+w-1,v-6],[u+w+3,v+8])
   for(let i=0;i<w*2-5;i+=4){
    const X=u-w+2+i
    line(g,'#bf9254',1,[X,v-9],[X+3,v+6])
    line(g,'#ffe9b3',1,[X+1,v-9],[X+4,v+6])
   }
  }
  if(z>=0){
   motor()
   panel(-1)
  }
  shape(g,ink,...edge(1),...edge(-1).reverse())
  shape(g,'#854024',...edge(-.93),...edge(.93).reverse())
  strip(-96,47,18,'#612818')
  rim(-1,'#311518',0,3);rim(-1,'#ffe4a2',0,1.6)
  const deck=(a,b)=>shape(g,'#c66929',p(a,-30,35),p(b,-31,36),p(b,31,36),p(a,30,35))
  deck(-107,-90)
  function helm(){
   line(g,ink,4,p(48,-7,29),p(23,-7,45))
   const [x,y]=p(22,-7,42)
   g.save();g.translate(x,y);g.rotate(.46*c)
   g.beginPath();g.ellipse(0,0,4+6*abs(z),10,0,0,TAU)
   g.strokeStyle='#292431';g.lineWidth=2.7;g.stroke()
   g.strokeStyle='#d5934a';g.lineWidth=1;g.stroke()
   line(g,'#e0c7a1',1,[-4,-3],[0,0],[5,-3]);g.restore()
  }
  function rider(dog){
   if(!s)return
   const [x,y]=p(dog?-67:-3,dog?6:-6,dog?25:7)
   g.save();g.translate(x,y);g.scale(.77,.77)
   const straight=c<.53,dir=straight?(z>0?'down':'up'):'right'
   if(dog){
    // He turns to whatever is adrift and gets up as it comes near.
    const way=!straight&&crew?.look<0?'left':dir
    Sprites.dog(g,0,-4,{pose:crew?.keen&&!straight?'stand':!s.calm&&t%8>6?'tilt':'sit',dir:way,t})
    if(crew&&!straight){g.translate(0,-4);Drift.dress(g,crew,way==='left'?-1:1,crew.keen)}
   }
   else{
    g.save()
    if(straight){
     g.beginPath();g.rect(-48,-100,96,86);g.clip()
    }
    else{
     g.beginPath();g.rect(-50,-180,100,138)
     g.rect(2,-42,36,42);g.clip()
    }
    Sprites.person(g,0,straight?28:0,{pose:straight?'stand':'sit',dir,t,jacket:s.jacket,calm:s.calm})
    g.restore()
    if(!straight){
     line(g,ink,9,[-6,-45],[8,-39],[26,-45])
     line(g,s.jacket?'#6c6738':'#2e2d3a',7,[-6,-45],[8,-39])
     line(g,'#d69161',6,[7,-39],[26,-45])
     line(g,'#ffce9a',1.6,[7,-42],[25,-47])
     oval(g,26,-45,4,4,'#f6bc80')
    }
   }
   g.restore()
  }
  if(z<0){helm();rider(false);seat(-21,14);rider(true);seat(-90,23)}
  else{seat(-90,23);rider(true);seat(-21,14);rider(false);helm()}
  shape(g,wash(g,20,-40,150,-25,'#703015','#ffaf42','#b24f16','#702515'),...edge(-1,0,5),...edge(1,0,5).reverse())
  for(let i=-3;i<4;i++){
   line(g,'#ffc577ae',1,p(43,10*i,37),p(142-15*abs(i),5*i,41-abs(i)))
   line(g,'#7927119e',1,p(43,10*i,36),p(142-15*abs(i),5*i,40-abs(i)))
  }
  // At the landing we can see the grain between seams, tiny scratches
  // along the varnish and sun flashes broken by the rail. These marks
  // belong to the cached, side-on hull rather than the small moving one.
  if(!s){
   g.save();g.beginPath()
   for(const [x,y] of [...edge(-1,0,5),...edge(1,0,5).reverse()])g.lineTo(x,y)
   g.clip()
   for(let i=0;i<138;i++){
    const x=48+hash(i)*86,y=-49+hash(i+23)*20,w=1+hash(i+111)*9
    line(g,i%3?'#8130167c':'#ffe790de',.62,[x,y],[x+w,y-w*.057])
   }
   line(g,'#641d154d',1.4,[78,-34],[91,-35],[133,-40])
   g.restore()
  }
  // Raked split windscreen, sprung chrome hinges and a short handrail.
  for(const side of [-1,1]){
   const a=p(12,side*34,36),b=p(32,side*20,58),d=p(57,side*32,37)
   shape(g,'#62cfea5c',a,b,d)
   shape(g,'#9ce7fb6e',b,p(36,0,58),p(61,0,37),d)
   line(g,ink,2,a,b,p(36,0,58),p(61,0,37),d,b)
   line(g,'#d9f1fb',1,a,b,p(36,0,58),p(61,0,37),d,b)
   line(g,'#fffcdfaa',2,p(31,side*24,47),p(37,side*25,52))
  }
  if(z>.44){
   g.save();g.beginPath()
   g.rect(-169,p(52,0,30)[1],340,180);g.clip();panel(-1);g.restore()
  }
  panel(1)
  if(!s){
   const mark=(u,v,h)=>[mix(u[0],v[0],h),mix(u[1],v[1],h)]
   const top=edge(1),low=edge(1,1)
   for(let i=0;i<217;i++){
    const b=4+floor(hash(i*7)*5),u=hash(i+2),h=.1+hash(i+47)*.82
    const loc=k=>mark(mark(top[b],low[b],h),mark(top[b+1],low[b+1],h),k)
    line(g,i%3?'#4717227b':'#ffcd66a0',.62,loc(u),loc(min(1,u+.025+hash(i*3)*.22)))
   }
   line(g,'#d7faff7f',2,[18,-31],[30,-47])
   line(g,'#d7faff9f',.75,[22,-30],[33,-46])
   for(const x of [17,21,29,37,48]){
    box(g,x,-30,1,1,ink);box(g,x,-29,1,1,'#ffe7bb')
   }
  }
  if(z<0){
   shape(g,'#6f2f13',p(-108,-34,35),p(-108,34,35),p(-110,26,6),p(-110,-26,6))
   motor()
  }
  for(const side of [-1,1]){
   const a=p(80,side*31,40),b=p(84,side*31,45),e=p(128,side*11,46)
   line(g,ink,2,a,b,e,p(131,side*11,41));line(g,'#fffed6',1,a,b,e,p(131,side*11,41))
  }
  if(night){
   g.globalCompositeOperation='source-atop'
   // Under way the cabin light warms her decks. Tied up with nobody aboard
   // she takes the moonlight like the canoe and the stones beside her.
   if(s){
    SceneRaster.dusk(g,'#0b1d427b',.15)
    glow(g,...p(-13,0,53),50,'#ffa5463b')
   }else SceneRaster.dusk(g,'#0c1c49b8',.6)
   g.globalCompositeOperation='source-over'
   const [x,y]=p(138,0,43)
   glow(g,x,y,19,'#ffe390cf');box(g,x-2,y-1,5,3,'#fffadb')
   const [a,b]=p(-91,33,38)
   glow(g,a,b,10,'#fe631eb9');box(g,a-1,b-1,3,2,'#ff7446')
  }
  return g.canvas
 }
 const docked=[]
 // Rain takes the shine off the varnish, and so does the last of the
 // light. The tint stays on the boat.
 function overcast(c,night,wet,late=0){
  if(night||!wet&&!late)return c
  const g=c.getContext('2d')
  g.save();g.resetTransform();g.globalCompositeOperation='source-atop'
  g.globalAlpha=wet*.38;g.fillStyle='#22303c';g.fillRect(0,0,c.width,c.height)
  g.globalAlpha=late*.09;g.fillStyle='#0c1433';g.fillRect(0,0,c.width,c.height)
  g.restore()
  return c
 }
 function afloat(g,image,x,y,t,night,width,side,pitch=0,z=0,density=1){
  const s=width/292
  g.save();g.translate(x,y);g.scale(side*s,s)
  g.imageSmoothingEnabled=false
  const bob=t?sin(t*1.7)*1.35+sin(t*3.41)*.54:0
  const surface=8+abs(z)*23
  const k=1-abs(z)**2*.72
  const angle=clip(.24*z/max(.01,sqrt(1-z*z)),-.51,.51)*min(1,k*2.2)
  g.save();g.rotate(angle)
  oval(g,0,1,146*k,8+19*abs(z)**4,'#0a25446c')
  g.restore()
  const low=167+surface
  for(let i=0;i<60;i+=3){
   g.globalAlpha=.27*(1-i/60)*(1-.9*sin(PI*abs(z)))
   g.drawImage(image,0,(low-13-i)*density,338*density,4*density,-169+(1+i*.15)*sin(t*3+i*5),surface-4+i*.77,338,2.4)
  }
  g.globalAlpha=1
  g.translate(0,bob)
  g.rotate(pitch+(t?.005*sin(t*2.5):0))
  g.drawImage(image,0,0,338*density,225*density,-169,-167,338,225)
  g.rotate(angle)
  for(let i=0;i<28;i++){
   const u=hash(i)*2-1
   const Y=clip(sqrt(1-u*u))*(7+24*abs(z)**4)
   box(g,u*k*124,Y+hash(i*7)*3-bob,hash(i*41)*15,1+hash(i+4),night?'#b9e0ff45':'#e5fff9ac')
  }
  g.restore()
 }
 function moored(g,x,y,t,night,width=178,facing=1){
  // At both beaches the bow is near the viewer. Rasterise it at its final
  // scale so each chrome edge and plank is as fine as the adjacent stones.
  const index=night?1:0,density=width*SceneRaster.scale/292
  if(docked[index]?.density!==density)docked[index]={density,img:launch(0,0,night,null,density)}
  afloat(g,docked[index].img,x,y,t,night,width,facing,0,0,density)
  // The launch is too long to show the stern this close to shore. The
  // bow line comes off its near cleat and loops around a fixed timber.
  const u=x+width*.335,v=y-width*.116+1.4*sin(t*1.7)
  oval(g,101,364,19,5,'#17243975')
  box(g,95,327,14,36,'#361d24')
  box(g,96,328,12,35,night?wash(g,95,0,109,0,'#20233a','#424c6b','#171a2e'):wash(g,95,0,109,0,'#532928','#c37638','#351725'))
  for(let i=0;i<24;i++)box(g,96+hash(i)*11,328+hash(i+37)*30,1,2+i%5,i%3?'#33152a78':night?'#8fb0d83b':'#ffbe704b')
  box(g,96,354,12,9,night?'#0816339c':'#15394e80')
  oval(g,102,328,7,2.7,'#311d24');oval(g,102,327,6,2,night?'#5f6d8c':'#ffbc6a')
  oval(g,102,327,4,1,night?'#2b3350':'#bb6832')
  box(g,100,326,3,1,night?'#7788a6':'#ffdd80')
  for(const [color,weight] of [['#231423',3.9],[night?'#72809c':'#f5bb71',1.85]]){
   line(g,color,weight,[u-4,v-2],[u,v-3],[u+5,v+9],[98,326],[100,337],[103,338],[109,336])
   line(g,color,weight,[95,340],[101,342],[109,340])
  }
  for(let i=0;i<6;i++)box(g,91+hash(i)*9,362+i*1.6,10+hash(i)*9,1,night?'#a9c8e86b':'#ffe39e75')
  box(g,u-4,v-4,9,2,night?'#94a3bb':'#ffe1a6')
 }
 // Throttle and hull speed fall at different rates. The wash lingers
 // briefly after the outboard has gone quiet.
 function outboard(){
  const c=window.Sound?.ctx,bus=window.Sound?.fieldBus
  if(!c||!bus)return
  const master=c.createGain(),filter=c.createBiquadFilter()
  master.gain.value=0;master.connect(bus)
  filter.type='lowpass';filter.frequency.value=340;filter.Q.value=-1
  filter.connect(master)
  const parts=[[1,.16],[2,.18],[3,.085],[5,.13],[6,.09],[7,.08],[12,.04]].map(([order,amount])=>{
   const oscillator=c.createOscillator(),gain=c.createGain()
   gain.gain.value=amount;oscillator.frequency.value=34*order
   oscillator.connect(gain);gain.connect(filter);oscillator.start()
   return {oscillator,order}
  })
  const noise=c.createBuffer(1,c.sampleRate,c.sampleRate),data=noise.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=Math.random()-.5
  const foam=c.createBufferSource(),high=c.createBiquadFilter(),wash=c.createGain()
  foam.buffer=noise;foam.loop=true;high.type='bandpass';high.frequency.value=1600;high.Q.value=.6
  foam.connect(high);high.connect(wash);wash.connect(bus);wash.gain.value=0;foam.start()
  let at=0
  return {
   idle(){for(const node of [master,wash])node.gain.setTargetAtTime(0,c.currentTime,.12)},
   spin(strength,t,way){
    if(t<at)return
    at=t+.05
    const now=c.currentTime,speed=34+strength*(37+sin(t*3)*1.4)+sin(t*34)*.67
    for(const {oscillator,order} of parts)oscillator.frequency.setTargetAtTime(speed*order,now,.125)
    master.gain.setTargetAtTime(.192*strength,now,.11)
    filter.frequency.setTargetAtTime(285+strength*353,now,.26)
    wash.gain.setTargetAtTime(.116*way,now,.18)
   },
   stop(){
    const now=c.currentTime
    for(const node of [master,wash])node.gain.setTargetAtTime(0,now,.04)
    for(const {oscillator} of parts)oscillator.stop(now+.23)
    foam.stop(now+.23);foam.onended=()=>{master.disconnect();wash.disconnect()}
   }
  }
 }
 // Lay the same shore seen from the fishing grounds into the nearer
 // headland. Keep the original pines, radio mast, rocks and water. The
 // pier at (828,279) in the offshore painting is our survey point.
 function*home(base,offshore,s){
  const g=layer(W,H)
  g.drawImage(base,0,0)
  const tile=layer(490,350),sx=1.68,sy=1.8
  tile.drawImage(offshore,0,0,1671,941,round(232-828*sx),round(450-279*sy)-223,round(1671*sx),round(941*sy))
  // From this angle you can see straight past the bedroom to the
  // pines on the right. Its glass has no terrace in front of it.
  tile.save()
  tile.beginPath()
  tile.moveTo(330,94);tile.lineTo(414,80);tile.lineTo(422,166)
  tile.lineTo(381,170);tile.lineTo(370,157);tile.lineTo(329,162)
  tile.closePath();tile.clip()
  tile.drawImage(offshore,943,193,64,57,326,78,110,100)
  tile.restore()
  try{
   const data=tile.getImageData(0,0,490,350),a=data.data,raw=a.slice()
   for(let y=232;y<568;y++)for(let x=14;x<480;x++){
    const j=((y-223)*490+x)*4
    // Stay under the tree line. Leave the foreground fir across the
    // west corner and rejoin the granite on both sides of the sand.
    const start=min(263+clip((x-212)/48)*11,245+max(0,142-x,x-181)*.38)+max(0,x-365)*.97
    const end=366+clip((x-214)/26)*47
    const hill=clip((y-start)/16)*clip((end-y)/17)*clip((x-49)/20)*clip((418-x)/17)
    const beach=clip((x-135)/36)*clip((473-x)/25)*clip((y-362)/21)*clip((466-y)/11)
    const water=clip((x-31)/52)*clip((444-x)/55)*clip((y-446)/7)*clip((553-y)/50)*.56
    const alpha=max(hill,beach,water)
    a[j+3]=round(255*alpha)
    if(!alpha)continue
    // Recover the short brush marks in the nearer leaves and break
    // large clumps into sunlit needles. Leave the glass clean.
    const fir=y<278||y>358&&y<421&&raw[j+1]>raw[j]
    const fleck=fir?(hash(x+floor(y/2)*817)-.5)*26:0
    const blue=clip((y-449)/12)
    for(let i=j;i<j+3;i++){
     const edge=4*raw[i]-raw[i-8]-raw[i+8]-raw[i-3920]-raw[i+3920]
     a[i]=raw[i]+clip(edge*.22,-27,27)+fleck+(i===j+2?blue*48:0)
    }
   }
   tile.putImageData(data,0,0)
   g.drawImage(tile.canvas,16,12,460,320,16,235,460,320)
  }catch(e){
   if(e.name!=='SecurityError')throw e
   // A standalone file: preview may disallow pixel reads.
   g.save();g.beginPath()
   for(const [x,y] of [[56,269],[130,259],[182,254],[261,274],[359,280],[410,321],[405,377],[457,415],[457,456],[163,456],[172,374],[59,343]])g.lineTo(x,y)
   g.clip();g.drawImage(tile.canvas,0,223);g.restore()
  }
  yield
  cedar(g,base)
  curtain(g,s,false)
  woodland(g,base)
  landing(g)
  waterline(g,s)
  yield
  if(window.RoomArt?.refined(s))yield*LakeSports.crossing(g,s)
  return g.canvas
 }
 // The far shore is slow to paint and seldom changes. Keep the last one.
 let painting
 const level=s=>s.discover.sluiceOpen?3:ValleyDay.low(s)?s.discover.westOpen?2:1:0
 function begin(s){
  const id=[level(s),s.discover.drape||0,!!s.discover.hallOpen,!!window.RoomArt?.refined(s)].join(':')
  if(painting?.id!==id)painting={id,work:home(Scene.art('voyage'),Scene.art('offshore'),s)}
  return painting
 }
 function lake(s){
  const it=begin(s)
  while(!it.canvas)it.canvas=it.work.next().value
  return it.canvas
 }
 // Paint it a piece at a time from the landing, before he steps aboard.
 // True when there was something to paint.
 function ahead(s){
  if(window.RoomArt?.refined(s)&&LakeSports.ahead())return true
  const it=begin(s)
  if(!it.canvas){it.canvas=it.work.next().value;return true}
  return !coastlines.has(it.canvas)&&!!banks(it.canvas)
 }
 // The intake steps are barely visible from across the lake. Only
 // the top of the gauge breaks the water when the reservoir is full.
 function waterline(g,s){
  const exposed=ValleyDay.low(s)||s.discover.sluiceOpen
  const y=exposed?439:445
  const ink='#322426'
  if(exposed){
   shape(g,'#19364688',[170,448],[204,449],[194,455],[151,454],[131,451])
   for(let r=0;r<3;r++){
    const x=151+r*3,Y=447-r*3
    for(let i=0;i<6;i++){
     const X=x+7*i
     box(g,X,Y,8,4,ink)
     box(g,X+1,Y,6,3,['#966a47','#996e4c','#796649','#904b2a'][(i+r)%4])
     box(g,X,Y,7,1,(i+r)%3?'#eeaa58':'#ffd27d')
     box(g,X+2,Y+2,3,1,'#4b5234')
    }
   }
   box(g,165,y-3,23,9,ink)
   box(g,166,y-2,21,5,'#2b5b5a')
   box(g,165,y-3,23,1,'#d29d52');box(g,166,y-1,21,1,'#528978')
   for(let i=0;i<5;i++)box(g,167+i*4,y+1,1,1,'#ddbc72')
   if(s.discover.westOpen||s.discover.sluiceOpen){
    if(s.discover.sluiceOpen){
     box(g,165,y-7,23,4,'#402c2a');box(g,166,y-6,21,3,'#326265')
     for(let i=0;i<3;i++)box(g,166+i*9,y-6,1,3,'#b1754c')
     box(g,165,y-7,23,1,'#ffc168')
    }
    box(g,166,y-2,21,6,'#251c1e')
    for(let i=0;i<3;i++)box(g,168-i,y-1+i*2,16+2*i,1,['#6d3721','#b36029','#ffbd5e'][i])
   }else{
    oval(g,176,y-1,3,2,ink);oval(g,176,y-2,2,2,'#c54825')
    box(g,175,y-3,3,1,'#ffbc64')
   }
   for(let i=0;i<14;i++)box(g,148+hash(i)*41,451+hash(i+1)*3,2+i%4,1,i%4?'#263537ad':'#77bad1a6')
  }
  box(g,159,y-2,4,453-y,'#432d26')
  box(g,160,y-2,2,451-y,'#f7dda2')
  for(let i=y;i<450;i+=3)box(g,160,i,1,1,ink)
  if(exposed)box(g,160,445,2,2,'#dc4e17')
  box(g,158,451,7,1,'#192b36');box(g,160,452,4,1,'#f9d191')
 }
 const panes=[[96,19],[134,14],[153,15],[174,19],[198,19],[222,17],[256,9],[267,41],[310,9]]
 function cedar(g,base){
  // Limestone and the shallow overhang of the cedar house. The
  // bedroom is set back from the deck's two sliding glass bays.
  g.drawImage(base,143,263,34,50,124,281,24,22)
  box(g,123,280,26,2,'#fff1ce');box(g,123,282,26,1,'#854f37')
  for(let i=0;i<2;i++)box(g,129+i*10,282,5,2,'#462f2c')
  box(g,125,295,23,8,'#86391754')
  for(const [y,w,h,color] of [[302,285,2,'#ffbc58'],[304,285,2,'#a1441f'],[306,281,3,'#5e241c'],[309,267,3,'#361923']]){
   box(g,207-w*.5,y,w,h,color)
  }
  for(let i=0;i<9;i++){
   const x=86+i*30
   box(g,x,307,6,6,'#321c21');box(g,x,307,5,3,'#99562c');box(g,x+2,307,3,2,'#da9244')
  }
  box(g,251,312,77,40,'#592b1d')
  box(g,253,345,74,3,'#a6562f')
  box(g,252,350,77,3,'#341d23')
  // A shaded stone footing below the bedroom. The timber posts
  // stop on the other side of the dividing wall.
  g.drawImage(base,143,269,31,36,253,353,71,15)
  box(g,253,353,71,15,wash(g,0,353,0,368,'#0e1427de','#12233294'))
  for(let i=0;i<32;i++){
   const x=254+floor(hash(i)*68),h=round(3+hash(i+19)*7)
   box(g,x,369-h,3,h,i%2?'#173e2a':'#234f23')
   box(g,x+2,369-h,2,2,i%3?'#476d20':'#cdba2b')
  }
  // The picture window has just the two narrow side lights. Across
  // the centre pane the reflected ridge continues without a mullion.
  box(g,256,315,63,30,wash(g,0,315,0,345,'#38688d','#ffe7b2','#fffbd5','#ffa64f'))
  for(let i=0;i<63;i++){
   const x=256+i,y=334+sin(i*.145)*3+sin(i*.4)
   box(g,x,y,1,345-y,'#786a4c61')
   const h=3+round(hash(floor(x/3))*6)
   box(g,x,345-h,1,h,'#35463978')
  }
  for(let k=0;k<panes.length;k++){
   const [x,w]=panes[k]
   box(g,x-3,312,w+5,14,'#4021284f')
   box(g,x-2,314,2,33,'#4d221c')
   box(g,x-1,317,1,30,'#ce7238')
   box(g,x+w,315,2,31,'#58261d')
   box(g,x,315,w,15,wash(g,0,315,0,330,'#2028419c','#2f435e08'))
   for(let i=0;i<4;i++){
    const xx=x+1+floor((w-4)*hash(i+k*17))
    const h=3+floor(hash(18+i*15+k)*6)
    box(g,xx,344-h,3,h,k%3?'#47402e6b':'#3a483ba1')
   }
   box(g,x,344,w,3,'#533324aa');box(g,x,343,w,1,'#ffd369')
   if(k===7)line(g,'#fff9bf90',2,[297,319],[278,335])
   else if(k%3!==1)line(g,'#fff7d48a',1,[x+w-2,319],[x+3,331])
  }
  for(const x of [119,243,321]){
   for(let j=0;j<9;j++){
    box(g,x,316+j*3,x===119?11:8,1,'#451e1d91')
    box(g,x+1,317+j*3,x===119?10:7,1,'#d16c2e75')
   }
  }
  // Handrail and the little uncovered end of the deck.
  {
   const x=68,w=176
   box(g,x,347,w,5,'#3c1919')
   box(g,x,347,w,3,'#a14524');box(g,x,347,w,1,'#ffaa4c')
   box(g,x,335,w,2,'#6d311d');box(g,x,335,w,1,'#ffcb69')
   box(g,x,342,w,1,'#90451f')
   for(let i=x+3;i<x+w;i+=24){
    box(g,i,335,2,12,'#66301b');box(g,i+1,335,1,12,'#ffb94a')
   }
  }
  // Draw a few dark knots into the horizontal boards. There is no
  // long, unbroken strip of one colour in the sunlit timber.
  for(let i=0;i<115;i++){
   const y=[302,304,306,309,335,348][i%6],x=76+hash(i)*(y>310?162:267)
   box(g,x,y,1+i%7,1,i%3?'#ffc65736':'#38151d52')
  }
  // The two chairs and the round enamel oven are visible between posts.
  for(const x of [197,208]){
   box(g,x,337,8,8,'#71341d');box(g,x+1,337,6,3,'#ffa243');box(g,x+1,341,6,2,'#ffc97d')
  }
  box(g,141,341,17,2,'#63301b')
  for(const x of [143,155])box(g,x,343,2,4,'#562f20')
  oval(g,149,337,7,5,'#612220');oval(g,150,336,6,4,'#de4a18')
  box(g,148,330,3,4,'#523233');box(g,147,330,5,1,'#261d24')
  box(g,145,336,8,5,'#2c1a21');box(g,151,334,4,1,'#ffac4a')
 }

 function curtain(g,s,night){
  const width=4+round(59*clip(s?.discover?.drape||0))
  const color=night?'#86432e':'#d2a77b'
  for(let i=0;i<width;i++){
   box(g,256+i,315,1,28+i%3,i%5===0?color:night?'#bd6c39':'#ffe9ba')
  }
 }
 // The lower ends of the joists are in the shadow of the house. Restore
 // clumps of actual needles from this bank in front of the footings.
 function woodland(g,base){
  shape(g,wash(g,0,352,0,383,'#081b2abe','#0c263627'),[75,352],[243,352],[243,374],[94,381],[75,372])
  for(const x of [90,138,185,237]){
   const h=x===237?21:17
   box(g,x,352,5,h,'#251f2c')
   box(g,x+2,354,2,h-1,'#8b4529')
   box(g,x+4,354,1,h-3,'#d28a39')
   line(g,'#684227',2,[x+4,362],[x+13,352])
   line(g,'#442824',2,[x,360],[x-7,352])
  }
  const tops=[
   [112,353,[-3,1,1,1,4,5,2,8,7,9,9,14,16,16,18,21,14,21,17,25,25,26,29,29,26,34,18,35,28,40,26,46,15,47,12,53,-3,56,-17,50,-22,43,-30,44,-26,34,-17,31,-22,27,-18,25,-24,23,-21,20,-14,19,-13,16,-6,16,-5,11,-10,10,-9,8,-3,8]],
   [171,339,[-1,1,2,1,5,8,10,11,14,19,5,17,12,25,16,29,9,29,6,27,10,35,16,36,23,44,19,47,8,44,14,52,17,56,12,57,1,51,-6,58,-20,56,-25,52,-15,47,-12,39,-18,42,-23,39,-16,32,-9,27,-16,25,-8,18,-16,13,-14,10,-4,11]]
  ]
  function needles(kind,x,y,k,flip=false){
   const [u,v,points]=tops[kind]
   g.save();g.translate(x,y);g.scale(flip?-k:k,k)
   g.beginPath()
   for(let j=0;j<points.length;j+=2)g.lineTo(points[j],points[j+1])
   g.closePath();g.clip()
   g.drawImage(base,u-31,v,62,60,-31,0,62,60)
   g.restore()
  }
  needles(1,74,333,.84)
  needles(0,118,360,.65,true)
  needles(1,158,351,.92,true)
  needles(0,166,374,.81)
  needles(1,215,357,.84)
  needles(1,256,361,.93,true)
  needles(0,287,351,1.06)
  needles(1,327,344,.82,true)
  needles(0,238,378,.85,true)
  needles(1,289,385,.71)
  needles(0,374,355,.92,true)
  needles(1,403,362,.98)
  needles(0,418,392,.66)
 }
 function landing(g){
  // Facing the open bay from the water. No launch left inside it.
  for(let i=0;i<145;i++){
   const x=160+hash(i)*277,y=433+hash(i+257)*15
   if(x<312||x>374)box(g,x,y,1+i%4,1,i%2?'#fff4bf74':'#94431f58')
  }
  // A strip of sun along the path leading down to the sand.
  for(let i=0;i<9;i++){
   const x=196+sin(i*.69)*9+hash(i)*6,y=410+i*3
   box(g,x,y,9+i,2,'#d77b3374')
   box(g,x+3,y,6+i,1,'#ffdc6e91')
  }
  box(g,317,410,54,39,'#4f2323')
  for(let i=0;i<13;i++){
   box(g,319,411+i*3,50,2,i%2?'#b05421':'#97451f')
   box(g,319,411+i*3,50,1,'#e38838')
  }
  shape(g,'#70351d',[315,410],[344,392],[372,411])
  for(let j=0;j<5;j++){
   const w=7+j*5
   box(g,344-w,398+j*3,w*2,2,'#ab5426')
   box(g,344-w,398+j*3,w*2,1,'#dc833a')
  }
  for(let j=-33;j<=33;j++){
   const y=391+floor(abs(j)*.56)
   box(g,344+j,y,1,5,'#53271e')
   box(g,344+j,y,1,j<0?1:2,j<0?'#ed9c4e':'#ffe098')
  }
  box(g,340,402,8,7,'#4f261d');box(g,341,403,6,5,'#1c3444')
  box(g,342,404,4,1,'#8bc2ba');box(g,343,403,1,5,'#b56e38')
  box(g,324,416,40,33,'#58241b')
  box(g,326,418,36,30,wash(g,0,419,0,450,'#120e1d','#20213b','#345066'))
  shape(g,'#4d2624',[326,418],[335,426],[335,439],[326,444])
  shape(g,'#3b2225',[362,418],[353,426],[353,439],[362,444])
  shape(g,'#321b20',[326,418],[362,418],[353,426],[335,426])
  line(g,'#774327',1,[327,418],[335,426],[335,439],[329,442])
  line(g,'#835034',1,[361,418],[353,426],[353,439],[359,443])
  for(const x of [332,355]){
   box(g,x,424,1,16,'#865130')
   box(g,x,442,4,2,'#af7338')
  }
  box(g,327,428,2,13,'#20534c')
  oval(g,331,430,2,4,'#dd5321');oval(g,331,430,1,3,'#542020')
  box(g,330,427,2,1,'#ffd595');box(g,330,432,2,1,'#ffe7c1')
  for(let j=0;j<65;j++){
   const x=344+(hash(j)-.5)*56
   const y=398+abs(x-344)*.58+hash(j+16)*5
   box(g,x,y,1+j%4,1,j%3?'#260b164b':'#ffc96169')
  }
  box(g,326,444,36,6,'#123952')
  for(let i=0;i<26;i++)box(g,326+hash(i)*30,444+hash(i+128)*6,1+i%7,1,'#619ca898')
  for(const x of [318,323,363,368]){
   box(g,x,414,3,35,'#84361d');box(g,x+1,414,2,34,'#ec9140')
   box(g,x+2,417,1,25,'#ffd978')
  }
  box(g,319,413,51,3,'#9a441a');box(g,319,414,51,1,'#ffc865')
  for(const x of [319,367]){
   box(g,x,441,4,11,'#301d24');box(g,x+2,441,2,8,'#be6e36')
   box(g,x,441,4,1,'#ffd27e')
  }
  box(g,365,421,3,6,'#46221f');box(g,366,422,1,3,'#ffdf89')
  // Two wet walkways catch the sun coming in through the slip. The
  // diagonal braces and red life jackets sit in shadow on the far side.
  shape(g,'#8f4726',[326,442],[335,438],[353,438],[362,442],[361,445],[352,441],[336,441],[326,445])
  line(g,'#dd8b39',1,[326,442],[335,438],[353,438],[362,442])
  line(g,'#623828',1,[336,440],[336,432],[343,426],[346,426],[352,432],[352,440])
  for(const [x,y] of [[355,431],[358,429]]){
   box(g,x,y,2,7,'#963d1a');box(g,x,y+2,2,3,'#e96622');box(g,x,y+4,2,1,'#ffc366')
  }
  for(const x of [333,353]){
   box(g,x,436,2,6,'#251a25');box(g,x,436,2,1,'#ecae60')
  }
  for(let i=0;i<85;i++){
   const x=(i%2?317:363)+hash(i*17)*6,y=415+hash(i*19)*27
   box(g,x,y,1,1+i%4,i%3?'#6120197f':'#ffde8184')
  }
  for(const x of [318,363]){
   box(g,x,446,7,5,'#1a15261f')
   for(let j=0;j<16;j++){
    const y=450+j*2
    box(g,x-4+hash(x+j)*9,y,2+hash(y+x)*8,1,j%4?'#30152764':'#d99148ab')
   }
  }
  for(let i=0;i<32;i++){
   const x=312+hash(i+319)*63,y=447+hash(i*4)*6
   box(g,x,y,1+hash(11*i)*7,1,i%3?'#ffef9993':'#5495b2bd')
  }
  // Planks and wet posts of the fishing pier, below the footpath.
  shape(g,'#652a235c',[208,439],[224,439],[236,447],[190,449])
  box(g,204,441,54,10,'#542519')
  for(let i=0;i<5;i++){
   box(g,208-i,439+2*i,46+2*i,2,i%2?'#c27436':'#ae5b2b')
   box(g,208-i,439+2*i,46+2*i,1,'#efa958')
  }
  // Low cleats, ropes, seams and long-grain wear on the landing.
  for(let i=0;i<43;i++){
   box(g,209+hash(i)*40,439+hash(i+91)*9,1+i%5,1,i%2?'#32171d6e':'#ffcf764d')
  }
  for(const x of [210,247]){
   box(g,x,433,4,9,'#462126');box(g,x+3,434,1,7,'#e49540')
   box(g,x,433,4,1,'#ffc664')
  }
  box(g,235,436,4,4,'#80221d');box(g,236,436,3,1,'#ff6626')
  box(g,233,440,8,1,'#48261e75')
  for(const x of [206,252]){
   box(g,x,434,5,24,'#422221');box(g,x+1,435,3,15,'#88502d')
   box(g,x+3,434,2,14,'#dc8c39');box(g,x,434,5,2,'#ffd37f')
   for(let k=0;k<13;k++)box(g,x-2+hash(x+k)*4,457+k*2,4,1,k%3?'#271d2696':'#fab44b96')
  }
 }
 function lampTrail(g,x,y,n,width,k){
  for(let i=0;i<n;i++){
   const weight=1-i/n
   g.globalAlpha=weight*(.14+.59*hash(i+x))
   const w=2+hash(x*7+i)*width
   const dx=(hash(x+i*4)-.5)*(width+14*(1-weight))
   box(g,x+dx-w/2,y+i*1.9+hash(i+31)*2.6,w,1+i%3*.48,i%6?k:'#fff2ad')
  }
  g.globalAlpha=1
 }
 function homeLights(g,s){
  // Looking back at the glass, the music room is on our left and
  // the bedroom to our right. A dark room stays dark from the boat.
  const rooms=['music','kitchen','bed']
  for(let i=0;i<panes.length;i++){
   const [x,w]=panes[i],room=rooms[floor(i/3)]
   if(s.lamps?.[room]===false)continue
   const lit=i===0||i===4||i===8
   const center=x+w/2
   glow(g,center,328,lit?29:22,lit?'#ffac475e':'#ff772233')
   box(g,x,316,w,i<6?19:27,wash(g,x,316,center,335,'#944029bf',lit?'#ffc06b':'#f18c3c',lit?'#ffd77f':'#ffb54e'))
   for(let j=0;j<5;j++){
    const xx=x+floor(hash(i*7+j)*(w-2)),h=1+round(hash(i+j*9)*4)
    box(g,xx,(i<6?335:343)-h,2,h,'#75332bbe')
   }
   if(lit){
    box(g,center,329,1,6,'#743327')
    box(g,center-3,326,7,4,'#fff0a8')
    box(g,center-2,325,5,3,'#fffbd2')
    glow(g,center,327,13,'#ffde8f7d')
   }
   if(i<6){
    box(g,x+1,337,w-2,5,'#ff94438d')
    box(g,x+1,335,w-2,1,'#fbd37a')
   }
   box(g,x+2,316,1,19,'#9a421f88')
   box(g,x+w-2,316,1,19,'#7b351db3')
   lampTrail(g,center,472+hash(i)*12,lit?35:22,lit?13:8,'#ff933a')
  }
  if(s.lamps?.bed!==false)curtain(g,s,true)
  if(!s.discover.shedDark){
   glow(g,339,424,19,'#ffac4c60')
   box(g,326,418,36,25,wash(g,326,418,356,427,'#ffb96484','#b0460529','#d9772b26'))
   glow(g,331,426,11,'#ffd97f6d')
   box(g,328,424,2,4,'#ffdf89');box(g,359,421,2,4,'#ffc266')
   box(g,327,419,1,24,'#ffcd69');box(g,328,419,31,1,'#e88035')
   box(g,341,404,6,3,'#ffb35a')
   box(g,343,404,1,3,'#883021')
   lampTrail(g,333,451,37,12,'#ffa541')
  }
  glow(g,366,424,25,'#ff933cc0')
  box(g,365,421,3,5,'#ffc450');box(g,366,421,1,4,'#fffdac')
  lampTrail(g,366,452,41,10,'#ffb34e')
 }
 // The tops of the pines, radio mast and tower stay with the shore. The
 // mountain behind them is a separate, unbroken plate shared with the trail.
 // Key the summer art once, before the night and rain passes change its ink.
 const coastlines=new WeakMap()
 function banks(base){
  if(coastlines.has(base))return coastlines.get(base)
  const g=layer(W,456)
  g.drawImage(base,0,0)
  let f
  try{f=g.getImageData(0,0,W,456)}
  catch(err){if(err.name==='SecurityError')return null;throw err}
  const p=f.data
  for(let x=0;x<W;x++){
   const west=x<603,one=x>750&&x<1204,east=x>1546
   // Inside the silhouette, preserve blue shadows, windows and pale granite.
   const limit=west?min(454,max(250,260+(x-193)*.225,286+(x-330)*.51,401+(x-513)*.99))
    :one?min(454,x<953?389+abs(924-x)*.65:397+(x-952)*.36)
    :east?max(247,min(454,452-(x-1614)*.4,401-(x-1725)*.37)):451
   for(let y=0;y<454;y++){
    const i=(y*W+x)*4
    if(y>=limit+7)continue
    const r=p[i],v=p[i+1],b=p[i+2]
    const ink=clip(max((v-b+8)/28,(146-b)/47,(r-b+5)/35))*clip((205-b)/42)
    let cover=0
    if(west&&y>166||one&&y>288||east&&y>178)cover=ink
    if(x<396&&y<309||x>1953&&x<2051&&y<322)cover=max(cover,clip((185-b)/28))
    if(x>211&&x<347&&y>250+(x-210)*.14&&y<287)cover=max(cover,clip((219-b)/17))
    if(y<283&&x>163&&x<186)cover=max(cover,clip((r+76-v)/32)*clip((220-b)/50))
    if(x>1786&&x<1832&&y>276&&y<335)cover=max(cover,clip((192-b)/53))
    if(x>=1901&&x<2078&&y>=min(322,307+abs(x-1926)*.35))cover=1
    if(y>422)cover=max(cover,clip((y-423)/22)*clip((180-b)/43))
    if(x>=1681&&x<1726&&(x<1703||x>1706)&&y>287&&y<310)cover=0
    // Remove an isolated length of the old halyard left hanging in
    // the sky when the mountains and the shore move independently.
    if(x>=1691&&x<1697&&y>354&&y<375)cover=0
    if(x>=1703&&x<=1706&&y>291&&y<400)cover=1
    p[i+3]=round(255*max(cover,clip((y-limit+7)/14),clip((y-442)/10)))
   }
  }
  g.putImageData(f,0,0)
  coastlines.set(base,g.canvas)
  return g.canvas
 }
 function skyline(image,night,low,rain,late){
  const g=layer(W,456)
  g.drawImage(image,0,0,W,536,0,0,W,456)
  if(night){
   WeatherArt.moonlight(g,0,0,W,H)
   for(let i=0;i<195;i++){
    const X=hash(i)*W,Y=hash(i+17)*160
    box(g,X,Y,i%7?1:2,i%7?1:2,i%3?'#b1e2ff9b':'#ffefbedd')
   }
  }else if(low){
   WeatherArt.lowSun(g,0,0,W,H,1-rain/4,low===1)
  }
  if(rain&&!night)WeatherArt.overcast(g,0,0,W,H,rain/4)
  WeatherArt.moonlight(g,0,0,W,H,late*.12)
  return g.canvas
 }
 const bulbs=['#ff882b','#ffdc78','#84d1b4','#ff7162']
 function strand(g,x,x2,y,drop,count,night){
  const at=u=>y+sin(u*PI)*drop
  line(g,'#35252f',1,...Array.from({length:9},(_,i)=>[mix(x,x2,i/8),at(i/8)]))
  for(let i=1;i<=count;i++){
   const u=i/(count+1),a=round(mix(x,x2,u)),b=round(at(u))+1
   const color=bulbs[(i+count)%4]
   if(night)glow(g,a,b,6,color+'a6')
   box(g,a-1,b,2,2,color)
   if(night)box(g,a-1,b,1,1,'#fff4b7')
  }
 }
 function pennant(g,s,t,night,wind){
  if(s.discover.campLights){
   const posts=[1859,1893,1924,1965,2009]
   for(let i=1;i<posts.length;i++){
    strand(g,posts[i-1],posts[i],379,4,[0,6,5,6,6][i],night)
   }
  }
  // Two halyards on this pole. The worn gold flag stays up when
  // the striped one below it is lowered, just as on the beach.
  for(let i=0;i<21;i++){
   const h=round(10-i*.43),y=round(301+i*(.3-wind*.29)+sin(t*(1.1+wind*6)-i*.19)*wind*.21*i)
   box(g,1706+i,y-h,1,h,night?'#6c5936':'#e59729')
   box(g,1706+i,y-h,1,1,night?'#9b7850':'#ffdd73')
  }
  if(!s.discover.flag)return
  for(let i=0;i<24;i++){
   const x=1706+i,y=round(311+i*.21*(1-wind)+sin(t*(1.3+wind*3.2)-i*.3)*i*wind*.16),h=round((24-i)*.28)
   box(g,x,y-h,1,2*h+1,night?'#963e2f':'#ce4721')
   box(g,x,y-h,1,1,night?'#9b7051':'#ffcd73')
   box(g,x,y-h*.8,1,1,night?'#17223e':'#1d334b')
   box(g,x,y-h*.14,1,1+h*.27,night?'#d49143':'#ffd463')
   box(g,x,y+h*.7,1,1,night?'#17223e':'#1d334b')
  }
 }
 function lighting(base,s,night,low,rain,late){
  const g=layer(W,H)
  g.drawImage(base,0,0,W,H)
  if(night){
   WeatherArt.moonlight(g,0,0,W,H)
   if(s.discover.campFinale){
    glow(g,1811,301,18,'#ef772493')
    for(const x of [1805,1809,1813,1817])box(g,x,299,2,4,'#ffdb88')
   }else{
    glow(g,1811,301,13,'#ef77244f')
    box(g,1810,300,2,2,'#ffb56a')
   }
   for(let i=0;i<195;i++){
    const X=hash(i)*W,Y=hash(i+17)*160
    box(g,X,Y,i%7?1:2,i%7?1:2,i%3?'#b1e2ff9b':'#ffefbedd')
   }
   homeLights(g,s)
   if(s.discover.hallOpen&&window.RoomArt?.refined(s))for(const x of [1874,1939,1980,2003,2028,2056]){
    const y=x<2000?387:370
    box(g,x,y,9,11,'#e77832');box(g,x,y+3,9,5,'#ffcf73');box(g,x+4,y,1,11,'#562b2c')
    lampTrail(g,x,456,21,8,'#ffa845')
   }
  }else if(low){
   WeatherArt.lowSun(g,0,0,W,H,1-rain/4,low===1)
  }
  if(rain&&!night)WeatherArt.overcast(g,0,0,W,H,rain/4)
  WeatherArt.moonlight(g,0,0,W,H,late*.12)
  return g.canvas
 }
 function fishFloat(g,x,y,t,night,swell){
  const bob=sin(t*2.6)*2+swell*3*sin(t*5)
  g.save()
  g.translate(x,y+bob);g.rotate(.04*sin(t*2)+swell*.14*cos(t*5))
  oval(g,0,3,26,4,'#0525408b')
  for(let i=1;i<23;i++){
   g.globalAlpha=1-i/23
   box(g,(hash(i)-.54)*i-3,4+i*2,4+hash(i)*7,1,night?'#ffa6508a':'#ff864180')
  }
  g.globalAlpha=1
  const red=night?'#783848':'#dd381d',ink=night?'#0c1425':'#39212b'
  const hot=night?'#bf6e4c':'#ff9b40',cream=night?'#9eb2c4':'#ffe6aa'
  const enamel=wash(g,-18,0,18,0,'#501828',red,hot,red,'#641923')
  // Pressed-steel float with a rolled seam. Its lower edge is dark
  // where it comes out of the water, with a few broken reflections.
  oval(g,0,0,19,4,ink)
  box(g,-19,-9,38,9,ink)
  oval(g,0,-9,19,4,ink)
  oval(g,0,-1,18,3,enamel);box(g,-18,-9,36,8,enamel)
  oval(g,0,-10,18,3,night?'#944945':'#de5122')
  line(g,hot,1,[-16,-10],[-13,-12],[-6,-12])
  line(g,ink,1,[-18,-9],[-9,-7],[9,-7],[18,-9])
  line(g,cream,1,[-17,-8],[-8,-6],[-3,-6])
  for(const u of [-14,-5,4,13]){
   box(g,u,-5,2,2,ink);box(g,u,-5,1,1,hot)
  }
  for(let i=0;i<12;i++){
   box(g,hash(i)*33-19,hash(i+112)*3,1+i%6,1,i%3?'#194e787b':night?'#8ab7d493':'#ffe5b79a')
  }
  const pole=wash(g,-8,0,9,0,'#512539',red,hot,red,'#682823')
  shape(g,ink,[-13,-9],[-9,-13],[-8,-31],[8,-31],[9,-13],[13,-9])
  shape(g,pole,[-10,-10],[-8,-13],[-7,-31],[7,-31],[8,-13],[10,-10])
  box(g,-7,-20,14,5,cream)
  box(g,3,-21,5,9,'#5e1e195b');box(g,-5,-21,2,8,'#fff4c47a')
  box(g,-6,-42,12,5,ink);box(g,-5,-42,10,1,hot)
  box(g,-4,-49,8,7,ink);box(g,-3,-48,6,5,'#a44a2f')
  box(g,-5,-50,10,2,ink);box(g,-4,-50,7,1,cream)
  // Stamped enamel fish. Keep the silhouette plain enough to read from
  // both ends of the lake, right down to a small phone's viewport.
  box(g,-19,-38,38,15,ink);box(g,-18,-39,36,17,ink)
  box(g,-17,-38,34,15,night?'#965838':'#c4772f')
  box(g,-16,-38,32,1,cream)
  box(g,-16,-37,32,13,night?'#152139':'#1c4248')
  box(g,-15,-36,30,1,'#395660')
  for(const u of [-17,15]){
   box(g,u,-32,2,3,ink);box(g,u,-32,2,1,hot)
  }
  shape(g,cream,[-12,-35],[-5,-32],[-3,-33],[0,-35],[5,-34],[10,-32],[12,-30],[10,-29],[5,-27],[2,-27],[0,-25],[-3,-28],[-5,-29],[-12,-26],[-10,-31])
  box(g,7,-32,2,2,ink);box(g,-4,-29,10,1,'#da813a')
  line(g,'#82502e',1,[5,-33],[4,-31],[5,-28])
  for(const u of [-3,0,2])box(g,u,-32+u%2,1,1,'#875738')
  if(sin(t*3)>.56||!t){
   if(night)SceneRaster.spark(g,0,-46,22,'#ff8d30')
   else glow(g,0,-46,14,'#ff8d3097')
   box(g,-3,-48,6,6,'#fff6ae')
  }
  g.restore()
 }
 function rings(g,x,y,phase,dia,col){
  g.save()
  g.globalAlpha*=1-phase
  g.beginPath();g.ellipse(x,y,dia*phase,dia*.16*phase,0,0,TAU)
  g.lineWidth=1.5;g.strokeStyle=col;g.stroke();g.restore()
 }
 function sky(g,s,t,night,shift){
  if(night){
   if(window.Aurora?.active(s,night)){
    Aurora.sky(g,45,-15,W-90,220,t,1-s.rain*.5)
    Aurora.water(g,45,465,W-90,252,t,.8-s.rain*.5)
   }
   if(!s.rain){
    g.save();g.translate(shift,0)
    glow(g,1443,128,75,'#bed8ff4c')
    oval(g,1443,128,22,22,'#fff7d8')
    for(let i=0;i<7;i++)oval(g,1433+hash(i)*21,115+hash(i+17)*21,hash(i*17)*5,hash(i*14)*4,'#b8c5db53')
    g.restore()
   }
  }else{
   for(let j=0;j<6;j++){
    const x=(t*35+1308)%2550-122-j*25+shift*.68,y=152+(j%2?1:-1)*j*4+sin(t*.74+j)*11,span=sin(t*8+j*5)*5
    line(g,'#3a5a7454',1.8,[x-8,y-span],[x,y],[x+8,y-span*.82])
   }
  }
  // The same relay light seen through the bedroom window.
  if(sin(t*3)>.4){
   glow(g,175,181,night?23:12,'#ff3030b4');box(g,174,179,3,4,'#ff9275')
  }
 }
 function water(g,plate,cam,width,t,night,rain,project,wind){
  // Retain the hand-painted highlights in each wave. Mirror fragments
  // move independently, with longer ripples nearer the viewer.
  for(let i=0;i<104;i++){
   const y=456+hash(i)*258,z=(y-450)/260
   const x=round(hash(i+54)*W),w=round(15+z*31)
   const projected=round(project(x,y))
   if(projected<cam-56||projected>cam+width)continue
   const dx=round((1+4*z)*sin(t*2.2+i*7.3))
   g.drawImage(plate,x,round(y),w,2,projected+dx,round(y),w,2)
  }
  // Thin bands roughen as a gust reaches open water. Leave the
  // sheltered coves quiet. Their direction follows the camp pennant.
  for(let i=0;i<24;i++){
   const u=(t*(.24+.12*wind)+hash(i))%1
   const y=518+hash(i+21)*192
   const x=project(W*hash(6+i)+u*wind*156,y)
   if(x<cam-110||x>cam+width)continue
   g.globalAlpha=wind*wind*sin(u*PI)**2
   for(let n=0;n<11;n++){
    const v=x+hash(i*26+n)*106,w=7+hash(i*n)*22
    const h=y+hash(i*11+n)*14
    box(g,v,h,w,1,'#08285693')
    box(g,v+2,h-1,w*.53,1,night?'#86a9d3':'#dffcf9')
   }
  }
  g.globalAlpha=1
  // Catch the light on short sections of the painted ripples. Long
  // white crosses used to blink everywhere, even in the shaded coves.
  g.save()
  for(let i=0;i<298;i++){
   const wx=hash(i+66)*W,y=461+hash(i+152)*255
   const x=project(wx,y)
   if(x<cam-20||x>cam+width)continue
   const a=sin(t*(1.98+hash(i+21)*1.5)+i+y*.13)
   if(a<.35)continue
   const sun=clip(1-abs(wx-1472)/(194+(y-461)*.76))
   const w=3+hash(i)*11
   g.globalAlpha=((a-.35)/.65)**2*(.36+.64*sun)*(1-.21*rain)
   box(g,x-w*.5,y,w,1,night?'#90c9e9':'#e5fffe')
   if(a>.9)box(g,x-1,y-1,3,1,night?'#a5cde8':'#fffee5')
  }
  g.restore()
 }
 // The flag, the wake and a cast made here all feel the same air. The
 // headlands break the wind close to shore, especially in the two coves.
 function breeze(s,x=W/2,y=590){
  const air=ValleyDay.at(s)
  if(air.still)return 0
  const shelter=clip((612-y)/128)*(.24+.52*max(0,1-min(abs(x-296),abs(x-1053),abs(x-1784))/290))
  return air.wind*(1-shelter)
 }
 const reach=.44 // foreshortening of a course across the lake
 const GLIDE=1.2 // how quickly she loses way with the motor cut
 const GENTLE=.34 // the fastest she can touch a landing without a bump
 function motion(x,y,a){
  return {x,y,a,vx:0,vy:0,turn:0,throttle:0,headway:0}
 }
 // Steer the bow first. The hull follows a little later, losing more
 // speed broadside than bow-on. Letting go cuts power but keeps way on.
 function steer(m,dt,ux,uy,speed,wind,assist){
  const input=min(1,hypot(ux,uy))
  let arc=0
  if(input){
   const h=Math.atan2(uy,ux)-m.a
   arc=Math.atan2(sin(h),cos(h))
   // For a full turn choose open water rather than the nearest bank.
   if(abs(arc)>3.09)arc=(abs(m.turn)>.4?sign(m.turn):sign(cos(m.a))*(m.y>579?-1:1))*PI
  }
  const rate=clip(arc*8,-4.6,4.6)
  m.turn=mix(m.turn,rate,1-exp(-dt*(input?17:11)))
  // A held course settles as the bow reaches it. Even a tiny
  // overshoot past head-on flips the whole cockpit at each crossing.
  if(input&&m.turn*dt*sign(arc)>=abs(arc)){
   m.a+=arc
   m.turn=0
  }else m.a+=m.turn*dt
  if(abs(m.a)>TAU)m.a-=sign(m.a)*TAU
  const c=cos(m.a),z=sin(m.a)
  const drive=input*(.59+.41*cos(arc))
  const thrust=drive*speed
  const k=1-exp(-dt*(assist?7:3.8))
  if(input){
   m.vx=mix(m.vx,c*thrust,k)
   m.vy=mix(m.vy,z*thrust,k)
  }else{
   // When the angler puts the motor into reverse to stop, bleed
   // headway in the current direction without swinging the bow.
   const brake=assist?.anchoring?5.95:0
   const fore=(m.vx*c+m.vy*z)*exp(-dt*(GLIDE+brake))
   const slip=(m.vy*c-m.vx*z)*exp(-dt*(5.3+brake))
   m.vx=c*fore-z*slip
   m.vy=z*fore+c*slip
  }
  m.throttle=mix(m.throttle,drive,1-exp(-dt*(input?6:10)))
  if(!input&&m.throttle<.001)m.throttle=0
  const drift=wind*min(1,m.headway*9)*(1-input)*6
  m.x=clip(m.x+(m.vx+drift)*dt,201,W-201)
  m.y=clip(m.y+m.vy*dt*reach,489,666)
  if(m.x===201||m.x===W-201)m.vx=0
  if(m.y===489||m.y===666)m.vy=0
  m.headway=hypot(m.vx,m.vy)/speed
  if(m.headway<.003&&!input)m.vx=m.vy=m.headway=0
 }
 // The shoreline stays in view during a long crossing. Come in under
 // light power for the final approach, including when a fish is tapped.
 function aim(m,target,speed){
  if(target.anchoring)return m.headway>.06?[0,0]:null
  const dx=target.x-m.x,dy=(target.y-m.y)/reach
  const distance=hypot(dx,dy)
  if(distance<7)return null
  const power=clip(distance/(speed*.46),.1,1)
  return [dx*power/distance,dy*power/distance]
 }
 // A course to a landing or to something afloat never slows down by itself.
 // The motor drops to half close in, which can be heard. Cutting it is up
 // to whoever has the helm.
 function course(m,target){
  const dx=target.x-m.x,dy=(target.y-m.y)/reach,distance=max(1,hypot(dx,dy))
  target.near??=distance<230?.46:.72
  target.close=distance<430
  const power=target.close?target.near:1
  return [dx*power/distance,dy*power/distance]
 }
 // Keep the position and trim at the time each wave left the hull.
 // The ridges spread out and break after the boat has changed course.
 function washTrail(g,waves,t,night,project){
  if(!waves.length)return
  g.save()
  const crest=night?'#a1cfee':'#f6ffff',body=night?'#4d9acf':'#8efff3',trough=night?'#061531':'#084f85'
  for(const side of [-1,0,1]){
   let prev
   for(const f of waves){
    const age=t-f.time,u=age/2.65,r=f.seed
    const c=cos(f.angle),z=sin(f.angle)
    const outside=clip(-side*f.turn/4,-1,1)
    const spread=age*(58+18*f.way+14*outside)+(r-.5)*min(age*8,7)
    const back=side?-30:-121-age*28
    const off=side*(39+spread)
    const X=f.x+(back*c-off*z)*f.d+f.wind*age*9
    const Y=f.y+(back*z+off*c)*.244*f.d
    // When a wave meets the rocky bank its lip folds back.
    const y=458+abs(Y-458)
    const x=project(X,y)
    const wake=(1-u)**1.55*(side?f.way:f.power)
    const w=(side?3+age*4:6+age*15)*f.d
    if(prev&&prev.age-age<.1){
     g.globalAlpha=.52*wake
     line(g,trough,w+2,[prev.x,prev.y+2],[x,y+2])
     g.globalAlpha=(side?.61:.52)*wake
     line(g,body,w,[prev.x,prev.y],[x,y])
     g.globalAlpha=(side?.34+r*.6:r*.58)*wake
     line(g,crest,side?1.6:2.5,[prev.x,prev.y],[x,y])
    }
    prev={x,y,age}
    const n=side?2:7
    for(let i=0;i<n;i++){
     const k=(r*17+i*.37)%1
     g.globalAlpha=clip(wake*(1.45-k*.74))
     const dx=(k-.5)*w*4,dy=((k*6)%1-.5)*w*(side?1:1.6)
     const lift=clip(1-age/.22)*age*100*f.power*k
     box(g,x-3+dx,y+dy-lift,3+9*r,1+(i%2),i%3?crest:body)
    }
   }
  }
  g.restore()
 }
 // The bow wave rises along the cutwater and peels around each cheek.
 function bowWave(g,x,y,t,d,yaw,headway,night){
  if(headway<.06)return
  const c=cos(yaw),z=sin(yaw),col=night?'#a5d2e7':'#eefffa'
  g.save()
  for(const side of [-1,1]){
   for(let i=0;i<36;i++){
    const u=(t*(1.32+.8*headway)+hash(i+3))%1,h=hash(2*i+side)
    const fore=112-u*156,beam=side*(20+sqrt(u)*31+(h-.5)*17)
    const X=x+(fore*c-beam*z)*d
    const Y=y+.244*(fore*z+beam*c)*d
    g.globalAlpha=clip(headway*(1-u)*1.6)
    box(g,X-3,Y-13*sin(u*PI)*h*headway*d,3+h*8,1+i%2,col)
   }
  }
  g.restore()
 }
 function preload(){
  return Promise.all(['voyage','offshore','inlet-sky'].map(Scene.load))
 }
 Discover.add({enter(s){if(areas[s.room])preload()}})
 function open(s,api,origin,destination){
  const anchor=origin==='deep'&&s.discover.anchored
  delete s.discover.anchored
  const pier=areas[origin]||areas[s.room]||areas.boathouse
  api.show('Cedar Lake',host=>{
   const canvas=document.createElement('canvas'),g=canvas.getContext('2d',{alpha:false})
   canvas.setAttribute('aria-label','Steer by holding on the lake, or use the arrows. Tap a landing or something afloat to set a course, then tap again to cut the motor and glide in. Release to coast. Tap the boat, buoy or feeding rings to fish. E docks nearby. F casts offshore. Home returns to the boathouse.')
   canvas.tabIndex=0
   canvas.style.cssText='display:block;width:100%;height:100%;touch-action:none;image-rendering:pixelated;cursor:crosshair;outline:none'
   host.append(canvas);canvas.focus({preventScroll:true})
   host.classList.add('view-wait')
   const reduced=!!s.calm,keys=new Set(),engine=outboard()
   // A surfacing fish is a real opportunity. Its sound, tap area and
   // animation all follow the same feeding window as the offshore rod.
   function following(f){
    const dt=s.elapsed-f.when
    return {...f.rise,age:f.rise.age+dt,left:max(1,f.rise.left-dt)}
   }
   function shoalHere(){
    if(target?.school){
     const f=target.school
     return {...f,when:s.elapsed,rise:following(f)}
    }
    const a=CedarFish.rise(s,true)
    if(!a)return null
    // Keep rises away from the buoy. We stop short of the rings so
    // the cast is on the same side and at the same reach in close-up.
    const x=a.x<.36?665:a.x>.7?1588:1195
    return {x,y:565-36*a.r,when:s.elapsed,rise:a}
   }
   const speed=s.slow?152:245
   let width,height,cam,top,view,alive=true,frame,mood,plate,coast,mountains,ready=false
   const boat=anchor?motion(anchor.x,anchor.y,anchor.a):motion(pier.x,521,pier.dir>0?0:PI)
   let {x,y,throttle,a:yaw}=boat
   let target=null,touch=null,last=0,clock=0,waves=[],lastBubble=0
   let schoolNear=false,bellNear=false,swell=0
   let bound=null,arriving=null,lead=0,hinted=false,byKey=false
   const trip=Drift.voyage(s,!!anchor)
   // View depth increases linearly from the shore to the viewer. Chart
   // locations remain fixed while the boat and near water pass faster.
   // Limit near-water magnification on wide screens so the bow stays
   // inside the view at both ends of the lake.
   const depth=Y=>1+min(.215,174/width)*clip((Y-458)/256)
   const project=(X,Y)=>cam+width/2+(X-cam-width/2)*depth(Y)
   const unproject=(X,Y)=>cam+width/2+(X-cam-width/2)/depth(Y)
   const scale=()=>min(mix(151,248,clip((y-488)/180)),width*.59)
   function resize(){
    const rect=host.getBoundingClientRect()
    const ratio=clip(rect.width/max(rect.height,1),.33,3.45)
    if(width&&width!==min(1620,round(H*ratio)))touch=null
    width=canvas.width=min(1620,round(H*ratio))
    height=canvas.height=min(H,round(width/ratio))
    g.imageSmoothingEnabled=false
    // Keep a usable patch of water below the hull for the field glasses
    // on a short landscape phone. Frame the lake a little lower, with
    // the same painted shallows stretching to the foot of the screen.
    const sill=s.discover.binoculars?clip(round((height/max(1,rect.height)-1.2)*90),0,84):0
    top=H-height+sill
    cam=clip(round(x+lead-width/2),0,W-width)
   }
   const observer=new ResizeObserver(resize);observer.observe(host);resize()
   function stop(){
    keys.clear();touch=null;target=null;bound=null
   }
   function pause(){
    stop()
    Object.assign(boat,motion(x,y,yaw))
    throttle=swell=0;waves.length=0
    engine?.idle()
   }
   function watch(){
    if(!s.discover.binoculars||!ready||!alive||!canvas.isConnected)return
    pause()
    canvas.focus({preventScroll:true})
    api.page('Birdwatching',panel=>CedarBirds.watch(panel,s.birding,api,'offshore'),'birding')
   }
   if(s.discover.binoculars){
    const lens=document.createElement('button')
    lens.innerHTML=UI.icon('lens')
    lens.type='button';lens.className='boat-lens';lens.title='Binoculars  ·  N'
    lens.setAttribute('aria-label','Binoculars')
    lens.setAttribute('aria-keyshortcuts','N')
    lens.style.cssText='position:absolute;left:50%;bottom:max(4px,env(safe-area-inset-bottom));transform:translateX(-50%);width:44px;height:44px;display:grid;place-items:center;font-size:19px;opacity:.74;filter:drop-shadow(0 1px 2px #150e09);color:#fff3d5;background:transparent;border:0;cursor:pointer'
    api.bindTap(lens,watch);host.append(lens)
   }
   function leave(id,school){
    if(!alive)return
    stop()
    if(id==='deep'){
     const at={x,y,a:yaw}
     if(school)at.rise={...following(school),until:s.elapsed+7}
     api.close()
     s.discover.anchored=at
     api.fx('water',.26);api.device('fishing','deep')
    }else{
     api.fx('land',.6)
     if(id===s.room)api.close()
     else api.go(id)
    }
   }
   function land(id){
    const d=areas[id]
    target={x:d.x,y:489,id};bound=id;hinted=false
    keys.clear()
   }
   const alongside=school=>school&&hypot(x-school.x,y-school.y)<175
   function cast(X,Y,school){
    keys.clear();bound=null
    if(X==null){
     // F or a tap on the hull means fish right here. A manual
     // approach to a feeding fish earns the same time to cast.
     const near=shoalHere()
     target={id:'deep',anchoring:true,school:alongside(near)?near:null}
     return
    }
    if(school){
     X=school.x-(school.rise.x-.5)*264
     Y=school.y+47+76*school.rise.r
    }
    target={x:clip(X,225,W-225),y:clip(Y,548,666),id:'deep',school}
   }
   const around=()=>Object.keys(areas).find(id=>abs(x-areas[id].x)<176&&y<606)
   // The landing she set out from, until she has been well clear of it.
   const left=around()
   let strayed=!left
   const world=e=>{
    const r=canvas.getBoundingClientRect()
    const u=(e.clientX-r.left)*width/r.width+cam,v=(e.clientY-r.top)*height/r.height+top
    return {x:unproject(u,v),y:v,px:e.clientX,py:e.clientY,u,at:cam}
   }
   function hit(p,school=shoalHere()){
    // Work in the same projected coordinates as launch(). The hull
    // narrows to its beam when pointing at shore. Its near edge, the
    // passengers and the buoy can all cover an otherwise tappable dock.
    const size=scale()/292,z=sin(yaw),c=abs(cos(yaw))
    const u=(p.u-project(x,y))*(cos(yaw)<0?-1:1)/size,v=(p.y-y)/size
    const atBuoy=abs(p.x-buoy.x)<43&&abs(p.y-buoy.y+21)<54
    if(atBuoy&&y<buoy.y)return 'buoy'
    const length=clip((u*c+(v+22)*z*.244)/(c*c+z*z*.244*.244),-140,144)
    const hull=abs(u-length*c)<14+39*abs(z)&&abs(v+22-length*z*.244)<34+10*c
    const helm=abs(u)<25&&v>=-107&&v<0
    const dog=abs(u+67*c+6*z)<25&&abs(v+47+16*z)<28
    if(hull||helm||dog)return 'boat'
    if(atBuoy)return 'buoy'
    if(p.y<=467){
     return Object.keys(areas).find(id=>p.u>=areas[id].l&&p.u<=areas[id].r&&p.y>=areas[id].y-(id==='boathouse'?105:0))
    }
    const find=trip.at(p.x,p.y)
    if(find)return find
    if(trip.loonAt(p.x,p.y))return 'loon'
    if(school&&hypot(p.x-school.x,(p.y-school.y)*1.45)<78)return 'fish'
   }
   function tap(p,id,school){
    if(id?.home){target={find:id,x:id.x,y:id.y};hinted=false}
    else if(id==='loon'){
     // Stop well short and let her decide the rest.
     const l=trip.loon
     target={x:clip(l.x+(x<l.x?-300:300),201,W-201),y:clip(l.y-14,489,666)}
     if(abs(x-l.x)<300)target=null
    }
    else if(areas[id])land(id)
    else if(id==='boat')cast()
    else if(id==='buoy')cast(buoy.x-76,buoy.y+25)
    else if(id==='fish')cast(p.x,p.y,school)
    else target={x:clip(p.x,201,W-201),y:clip(p.y,489,666)}
   }
   canvas.onpointerdown=e=>{
    if(!ready||e.button!==0||touch||!alive||arriving)return
    canvas.setPointerCapture(e.pointerId)
    const p=world(e),school=shoalHere()
    const pick=hit(p,school),was=target&&(target.find||areas[target.id]&&target.id)
    // The motor stops the moment the lake is touched. A quick tap on the
    // same thing, the boat or open water leaves it off and lets her run.
    const cut=!!was&&(!pick||pick===was||pick==='boat')
    touch={id:e.pointerId,start:p,point:p,pick,cut,school,when:clock,drag:false}
    keys.clear();target=null;byKey=false
   }
   canvas.onpointermove=e=>{
    if(!ready)return
    const p=world(e)
    canvas.style.cursor=hit(p)?'pointer':'crosshair'
    if(touch?.id!==e.pointerId)return
    touch.point=p
    if(hypot(p.px-touch.start.px,p.py-touch.start.py)>9)touch.drag=true
   }
   canvas.onlostpointercapture=canvas.onpointercancel=e=>{if(touch?.id===e.pointerId)touch=null}
   canvas.onpointerup=e=>{
    if(touch?.id!==e.pointerId)return
    const {drag,start,when,pick,cut,school}=touch
    touch=null
    if(!drag&&clock-when<=.26&&!cut){bound=null;tap(start,pick,school)}
   }
   const steering={left:'a',right:'d',up:'w',down:'s'}
   for(const dir of Object.keys(steering))steering[dir]=s.keys?.[dir]||steering[dir]
   const axis=dir=>Number(keys.has('arrow'+dir)||keys.has(steering[dir]))
   function key(e){
    const k=e.key.toLowerCase()
    if(k==='tab'||k==='escape')return false
    if(!ready||!alive)return true
    if((e.target?.tagName==='BUTTON')&&(k===' '||k==='enter'))return false
    if(e.repeat||arriving)return true
    touch=null;byKey=true
    if(Object.keys(steering).some(dir=>k==='arrow'+dir||k===steering[dir])){
     target=bound=null;keys.add(k)
    }else{
     const jetty=around()
     if(k==='n')watch()
     else if(k==='home')land('boathouse')
     else if(k==='f')cast()
     else if(['e',' ','enter',s.keys?.use].includes(k)){
      // The same key that sets a course cuts the motor on the way in.
      if(target&&(target.find||areas[target.id]))target=null
      // Right after casting off, it doesn't take her straight home again.
      else if(jetty&&!strayed)api.toast('Steer with the arrows. F to fish.',2600)
      else jetty?land(jetty):cast()
     }
    }
    return true
   }
   const keyup=e=>keys.delete(e.key.toLowerCase())
   window.addEventListener('keyup',keyup)
   window.addEventListener('blur',pause)
   document.addEventListener('visibilitychange',pause)
   // The first touch at a landing decides how the arrival looks. A bump
   // throws her back off the posts.
   function touchLanding(id,way){
    const hard=clip((way-GENTLE)/.5),b=Drift.book(s)
    stop()
    arriving={id,hard,t:0}
    boat.vx*=.15;boat.vy=hard?abs(boat.vy)*(.3+.3*hard):boat.vy*.1
    // How to come in has nothing left to say once she is alongside.
    if(hinted)api.toast('')
    if(hard){
     api.fx('land',.7+.5*hard);api.fx('mug',.4+.8*hard)
     if(hard>.3){
      api.fx('yip',.6)
      if((b.bumps=(b.bumps||0)+1)<3)api.toast('That was the dock. Cut the motor sooner and let her glide.',4000)
     }
    }else{
     api.fx('water',.35);b.glides=(b.glides||0)+1
     if(!b.soft){b.soft=true;window.Journal?.remember(s,'soft-landing','I cut the motor early and she slid in without touching a post.')}
    }
   }
   function hint(){
    if(hinted||!target?.close)return
    hinted=true
    if((Drift.book(s).glides||0)<2)api.toast((byKey?'Press Space':handWords('Tap'))+' to cut the motor and glide in.',3000)
   }
   // The first time out, say how to steer if nothing has been tried yet.
   let waited=0
   function teach(dt){
    if(waited<0||!ready)return
    const b=Drift.book(s)
    if(b.sailed||b.glides||b.bumps){waited=-1;return}
    if(touch||target||keys.size){b.sailed=true;waited=-1;return}
    const due=waited<2.2
    waited+=dt
    if(due&&waited>=2.2)api.toast(matchMedia('(pointer:coarse)').matches?
     'Hold on the water to steer. Tap a landing to go there.':'Steer with the arrows, or click a landing to go there.',6000)
    // Still sitting there. Ask again in a while.
    if(waited>16)waited=0
   }
   function move(dt){
    teach(dt)
    if(arriving&&(arriving.t+=dt)>(arriving.hard?.95:.6)){
     const {id}=arriving
     leave(id);return
    }
    let ux=axis('right')-axis('left')
    let uy=axis('down')-axis('up')
    if(target?.find){
     // Follow it as it drifts. Bring the hull in just behind it.
     const f=target.find
     if(f.taken||f.lit)target=null
     else Object.assign(target,{x:clip(f.x,201,W-201),y:clip(f.y-12,489,666)})
    }
    if(target){
     const own=target.find||areas[target.id]
     const input=own?course(boat,target):aim(boat,target,speed)
     if(input){[ux,uy]=input;if(own)hint()}
     else{
      const {id,school}=target
      target=null
      if(id){leave(id,school);return}
      boat.vx=boat.vy=boat.turn=boat.headway=0
      ux=uy=0
     }
    }else{
     if(touch&&(touch.drag||clock-touch.when>.26)){
      // Reproject the held screen point as the camera travels.
      const p=touch.point
      const X=clip(unproject(p.u+cam-p.at,p.y),201,W-201)
      const Y=clip(p.y,448,703)
      ux=clip((X-x)/74,-1,1)
      uy=clip((Y-y)/54,-1,1)
      if(abs(ux)<.045)ux=0
      if(abs(uy)<.045)uy=0
     }
     // Skim along a bank instead of revving against an invisible wall.
     ux*=clip((ux>0?W-201-x:x-201)/47)
     if(uy>0||!around())uy*=clip((uy>0?666-y:y-489)/23)
    }
    if(arriving)ux=uy=0
    else if(ux||uy){if(!target)bound=null}
    const way=boat.headway,upright=uy<-.24&&abs(ux)<.33||bound&&!target
    const wind=breeze(s,x,y)
    steer(boat,dt,ux,uy,speed,wind,target)
    ;({x,y,throttle}=boat)
    yaw=boat.a
    if(!arriving){
     const pier=around()
     if(pier!==left)strayed=true
     if(pier&&y<=492&&(target?.id===pier||upright))touchLanding(pier,max(way,boat.headway))
     else if(bound&&!target&&!touch&&boat.headway<.04){
      // Nearly there. Someone can always reach the last few feet.
      const d=areas[bound]
      if(hypot(d.x-x,(489-y)/reach)<90)touchLanding(bound,0)
      else bound=null
     }
    }
    engine?.spin(throttle,clock,boat.headway)
    // A narrow screen looks ahead of the bow, so there is time to judge it.
    const ahead=cos(yaw)*min(110,width*.3)*clip((1000-width)/300)*min(1,boat.headway*1.6)
    lead=mix(lead,ahead,1-exp(-dt*1.7))
    cam=clip(round(x+lead-width*.5),0,W-width)
    if(!reduced){
     while(waves.length&&clock-waves[0].time>=2.65)waves.shift()
     if(boat.headway>.052&&clock-lastBubble>=.032){
      lastBubble=clock
      waves.push({x,y,time:clock,angle:yaw,d:scale()/292,
       power:throttle,way:boat.headway,turn:boat.turn,wind,seed:hash(clock)})
     }
    }
    const passing=hypot(x-buoy.x,(y-buoy.y)/reach)
    // The anchored bell rocks in our wash even after we pass it.
    const crossing=clip(1-passing/230)*boat.headway
    swell=mix(swell,crossing,1-exp(-dt*(crossing>swell?4:.85)))
    if(passing<184&&!bellNear){api.fx('bell',.13+.1*boat.headway);bellNear=true}
    if(passing>278)bellNear=false
    const school=shoalHere()
    const near=alongside(school)
    if(near&&!schoolNear)api.fx('splash',.17)
    schoolNear=near
    for(const e of trip.tick(dt,boat,wind)){
     Drift.tell(e,s,api,clip((e.f.x-x)/600,-.8,.8))
     if(['take','light','knock','snuff'].includes(e.type)&&target?.find===e.f)target=null
     if(['take','light'].includes(e.type)){const b=Drift.book(s);b.glides=(b.glides||0)+1}
    }
   }
   // Reflection of the actual visible coast, including the adjusted
   // mountain perspective, water gauge and lights. Glass water has small
   // capillary ripples, strongest on the near half of the image.
   let mirror,mirrorKey=''
   // The scenery scrolls while the light changes, so the old and new plates
   // dissolve in the world itself. Both sides of the ridge move as one.
   let before=null
   let mixes={}
   function mixed(name,now,k){
    const was=before[name]
    if(!now||!was)return now
    const m=(mixes[name]||=layer(now.width,now.height))
    m.globalCompositeOperation='copy';m.drawImage(now,0,0)
    // The cut around the trees is the same in either light.
    m.globalCompositeOperation='source-atop'
    m.globalAlpha=k;m.drawImage(was,0,0,now.width,now.height)
    m.globalAlpha=1;m.globalCompositeOperation='source-over'
    return m.canvas
   }
   function forget(){before?.plate.close?.();before=null}
   function stillLake(t,night){
    const y=450,h=min(y-top,H-y),id=[cam,top,width,mood,before?.until-clock].join(':')
    if(id!==mirrorKey){
     if(mirror?.width!==width||mirror?.height!==h)mirror=layer(width,h).canvas
     const m=mirror.getContext('2d')
     m.globalCompositeOperation='source-over'
     m.save();m.translate(0,h);m.scale(1,-1)
     m.drawImage(canvas,0,y-top-h,width,h,0,0,width,h)
     m.restore()
     box(m,0,0,width,h,night?'#06193d4b':'#03437457')
     m.globalCompositeOperation='destination-in'
     box(m,0,0,width,h,wash(m,0,0,0,h,'#ffffffce','#ffffffb6','#ffffff68','#ffffff00'))
     mirrorKey=id
    }
    g.drawImage(mirror,cam,y)
    if(reduced)return
    for(let i=0;i<76;i++){
     const u=floor(hash(i)*h),dx=round((1+u/h*2)*sin(1.5*t+i*17))
     if(dx)g.drawImage(mirror,0,u,width,1,cam+dx,y+u,width,1)
    }
   }
   const frames=new Map()
   function paint(){
    const night=s.minute<325||s.minute>=1110,low=s.minute<510?1:s.minute>=1000?2:0
    const rain=round(s.rain*4)
    let shown,shore,ridge
    const weather=ValleyDay.at(s)
    const late=WeatherArt.late(s)
    const id=[night,low,rain,late,level(s)].join(':')
    if(id!==mood){
     const fresh=view!==lake(s)
     view=lake(s)
     // If the light turns again partway, carry on from the blend on screen.
     const blend=before&&mixes.plate?mixes:null
     forget()
     if(plate&&!reduced&&!fresh){
      if(blend){
       plate.close?.();mixes={}
       before={plate:blend.plate.canvas,coast:blend.coast?.canvas,mountains:blend.mountains?.canvas}
      }else before={plate,coast,mountains}
      before.until=clock+.9
     }else plate?.close?.()
     plate=night||low||rain?lighting(view,s,night,low,rain,late):view
     const far=window.RoomArt?.refined(s)?LakeSports.panorama():Scene.art('inlet-sky')
     const headland=far&&banks(view)
     if(headland){
      const cut=layer(W,456)
      cut.drawImage(plate,0,0)
      cut.globalCompositeOperation='destination-in'
      cut.drawImage(headland,0,0)
      coast=cut.canvas
      mountains=skyline(far,night,low,rain,late)
     }
     mood=id
     // One snapshot for all of the little reflected strips. Keep drawing
     // from the painted canvas while the browser prepares the bitmap.
     if(window.createImageBitmap){
      const graded=plate
      createImageBitmap(graded).then(bitmap=>{
       if(alive&&plate===graded)plate=bitmap
       else bitmap.close()
      }).catch(()=>{})
     }
    }
    if(before&&clock>=before.until)forget()
    shown=plate;shore=coast;ridge=mountains
    if(before){
     const k=clip((before.until-clock)/.9)
     shown=mixed('plate',plate,k);shore=mixed('coast',coast,k);ridge=mixed('mountains',mountains,k)
    }
    const t=reduced?0:clock
    g.save();g.translate(-cam,-top)
    // Avoid repeated full-canvas copies on engines without bitmap support.
    const warp=!!before||plate===view||!plate.getContext
    const h=warp?456-top:H-top
    const shift=coast&&!reduced?round((cam+width/2-W*.5)*.54):0
    if(coast)g.drawImage(ridge,cam-shift,top,width,456-top,cam,top,width,456-top)
    else g.drawImage(shown,cam,top,width,h,cam,top,width,h)
    // Distant veils move with the ridge, behind the silhouette of the
    // island. A lower bank crosses the water in front of the treeline.
    // Scale broad cloud formations with the panoramic plate.
    g.save()
    g.scale(2,2)
    WeatherArt.high(g,weather,t,night,low,0,W/2,564+shift/2,159,0)
    g.restore()
    g.save();g.scale(1.5,1.5)
    WeatherArt.low(g,weather,t,night,low,0,W/1.5,702+shift/1.5,248,131)
    g.restore()
    if(coast){
     g.drawImage(shore,cam,top,width,456-top,cam,top,width,456-top)
     if(!warp)g.drawImage(shown,cam,456,width,H-456,cam,456,width,H-456)
    }
    // Waves nearer the launch move faster across the field of view.
    const bottom=top+height
    if(warp){
     const row=y=>y+round(max(y-600,0)*(bottom-H)/(H-600))
     for(let i=456;i<H;i+=4){
      const left=round(unproject(cam,i)),w=round(width/depth(i))
      g.drawImage(shown,left,i,w,4,cam,row(i),width,row(i+4)-row(i))
     }
    }else if(bottom>H){
     g.drawImage(shown,cam,600,width,H-600,cam,600,width,bottom-600)
    }
    sky(g,s,t,night,shift)
    pennant(g,s,t,night,weather.wind)
    if(night&&level(s)>1){
     glow(g,176,440,12,'#ff871664')
     box(g,170,441,12,1,'#ffbd72')
    }
    if(weather.still)stillLake(t,night)
    else if(warp&&!reduced)water(g,shown,cam,width,t,night,rain,project,weather.wind)
    const ink=night?'violet':low&&!weather.cold?'morning':'blue'
    WeatherArt.bank(g,ink,cam,width,366,146,t*4-cam,.48*weather.fog,731)
    WeatherArt.bank(g,ink,cam,width,391,109,t*7-cam,.46*weather.cold+.21*weather.dew,498)
    if(weather.cold)WeatherArt.bank(g,ink,cam,width,438,54,t*8.8-cam,.33*weather.cold,332)
    if(weather.fog||weather.heat||weather.storm){
     g.save()
     const col=weather.heat?'#ed9b48':weather.storm?'#18254e':night?'#7793c4':'#fff0d0'
     g.globalAlpha=max(weather.fog*.36,weather.heat*.19,weather.storm*.34)
     box(g,cam,431,width,264,wash(g,0,431,0,695,col+'00',col,col+'54',col+'00'))
     g.restore()
    }
    const school=shoalHere()
    washTrail(g,waves,t,night,project)
    if(school){
     const X=project(school.x,school.y)
     if(school.rise.blue)glow(g,X,school.y,37,'#47cdda78')
     CedarFish.puddle(g,school.rise,X,school.y,.88,night,reduced)
    }
    if(s.discover.campFinale){
     // The swimming line sits just off the rocks, west of the pier.
     // Its posts stay still while their broken reflections move.
     for(let i=0;i<3;i++){
      const x=1640+i*41
      box(g,x-1,446,3,14,night?'#221829':'#5e372f')
      box(g,x-1,446,1,12,night?'#765452':'#e99a52')
      box(g,x-2,446,4,1,night?'#d2964c':'#ffe3a4')
      oval(g,x,460,6,1.5,'#091b3877')
      box(g,x-4,459,7,1,night?'#6c86ab':'#eee4ca')
      for(let n=0;n<4;n++)box(g,x-2+sin(t+n)*1.5,462+n*2,3,1,'#2b192b7c')
      if(i===2)continue
      strand(g,x,x+41,447,3,6,night)
      if(night)for(let j=1;j<=6;j++)for(let k=0;k<6;k++){
       const y=461+k*3+hash(j+k*8+i)*3
       const u=project(x+41*j/7,y)+sin(t*1.6+k+j)*2
       g.globalAlpha=(1-k/6)*(.52+.32*sin(t*2+k*1.37+j*i+j))
       box(g,u,y,2+hash(k+2*j)*3,1,bulbs[(j+6)%4])
      }
      g.globalAlpha=1
     }
    }
    const float=g=>fishFloat(g,project(buoy.x,buoy.y),buoy.y,t,night,reduced?0:weather.wind*.39+swell)
    const marker=()=>WeatherArt.settle(g,s,night,float)
    const afloatNow=Drift.scene(g,trip,project,boat,t,night,s)
    for(const o of afloatNow)if(o.y<=y)o.draw()
    if(y>=buoy.y)marker()
    // Cache the same painted cel during a steady crossing. The profile
    // is mirrored in screen space and only the relative yaw is quantised.
    const angle=round(Math.asin(clip(sin(yaw),-1,1))*30)/30
    const {look,keen,hat,ball}=trip.crew
    const wet=round((s.rain||0)*8)/8
    const frameKey=[angle,night,wet,late,round(t*3)%69,look,keen,hat,ball].join('/')
    if(!frames.has(frameKey)){
     if(frames.size>28)frames.delete(frames.keys().next().value)
     frames.set(frameKey,overcast(launch(angle,t,night,s,1,trip.crew),night,wet,late))
    }
    const u=project(x,y),dir=cos(yaw)<0?-1:1
    const jolt=arriving?.hard&&!reduced?.09*arriving.hard*exp(-arriving.t*4)*cos(arriving.t*17):0
    const trim=reduced?0:jolt+abs(cos(yaw))*(.026*boat.headway+.058*(throttle-boat.headway))
    if(!reduced)bowWave(g,u,y,t,scale()/292,yaw,boat.headway,night)
    afloat(g,frames.get(frameKey),round(u),round(y),t,night,scale(),dir,-trim,sin(yaw))
    if(y<buoy.y)marker()
    for(const o of afloatNow)if(o.y>y)o.draw()
    Drift.aboard(g,trip,project,boat,night)
    if(!reduced&&s.rain>.04){
     for(let i=0;i<round(s.rain*129);i++){
      const X=cam+hash(i+113)*width,Y=(hash(i+54)*bottom+t*475)%bottom
      line(g,'#e3f8ff52',1,[X,Y],[X-3,Y+13])
      if(i%3===0)rings(g,X,465+hash(i+170)*(bottom-490),(t*2+hash(i))%1,19,'#cefcffad')
     }
    }
    if(weather.flash>.005){
     g.save();g.globalAlpha=weather.flash*.39
     box(g,cam,top,width,height,wash(g,0,0,0,H,'#c9e1ff','#b7d6ff','#9ebeff22'))
     g.restore()
    }
    if(clock<.42&&!reduced)box(g,cam,top,width,height,'rgba(6,18,34,'+(.65-clock*1.54)+')')
    g.restore()
   }
   function tick(ms){
    if(!alive)return
    frame=requestAnimationFrame(tick)
    const span=ms-last
    if(document.hidden||!canvas.isConnected||span<1000/48)return
    last=ms
    const dt=clip(span*.001,.001,.065)
    clock+=dt;move(dt)
    if(alive)paint()
   }
   preload().then(([bg,sea])=>{
    if(!alive)return
    if(!bg||!sea){api.close();api.toast('Couldn’t load the lake. Give it another try.');return}
    ready=true;host.classList.remove('view-wait')
    if(destination==='deep')cast(buoy.x-76,buoy.y+25)
    else if(areas[destination])land(destination)
    paint()
    frame=requestAnimationFrame(tick)
   })
   return {key,destroy(){
    alive=false;stop();host.classList.remove('view-wait')
    observer.disconnect();cancelAnimationFrame(frame)
    window.removeEventListener('keyup',keyup)
    window.removeEventListener('blur',pause)
    document.removeEventListener('visibilitychange',pause)
    engine?.stop();frames.clear();forget();plate?.close?.()
   }}
  })
 }
 // One Pine. This is a little free-sailing pond yacht, built with a
 // weighted keel and a wind vane. The rudder is the only control. A tack
 // carries momentum through the eye of the wind.
 const runs=[
  {name:'Tern',stripe:'#e95c2b',breeze:()=>.91,marks:[[355,103],[602,387],[115,412]]},
  {name:'Gull',stripe:'#16918a',breeze:t=>.09*sin(t*.58),marks:[[133,112],[594,110],[593,397],[115,412]]},
  {name:'Petrel',stripe:'#3757b2',breeze:t=>2.68+.72*sin(.29*t)+.22*sin(.79*t),
   marks:[[600,97],[130,126],[591,386],[347,245],[115,412]]}
 ]
 const times=d=>runs.map((_,i)=>Number(d.regatta?.[i])||0)
 const stamp=n=>n?(n/100).toFixed(2)+'s':'—'
 function text(g,x,y,body,size,ink,align='center'){
  g.fillStyle=ink;g.font='bold '+size+'px Cedar';g.textAlign=align
  PanelType.legend(g,body,x,y,size)
 }
 // The mast stays on the centreline. The mainsail swings independently
 // of the hull, changing sides as the stern passes through the wind.
 function yacht(g,x,y,k,a,w,t,night,index,beached=false){
  const c=cos(a),z=sin(a),p=(u,v,h)=>[c*u-z*v,.36*(z*u+c*v)-h]
  const stripe=runs[index].stripe
  const ink=night?'#090d28':'#2f1f26',ivory=night?'#c0d7ea':'#fff4cb'
  const cross=sin(w-a),running=cos(w-a)
  const spill=clip((-running-.78)*7)
  const swing=beached?.04:-(cross<0?-1:1)*(.32+.49*(1+running))+.27*spill*sin(t*26)
  const foot=p(-29*cos(swing)+3,-29*sin(swing),18)
  const head=p(3,0,56),goose=p(3,0,17),bow=p(38,0,12)
  g.save();g.translate(x,y);g.scale(k,k)
  if(!beached){
   g.translate(0,sin(t*3)*.65)
   oval(g,0,1,11+abs(c)*30,4+abs(z)*10,'#04325165')
   for(let i=0;i<10;i++){
    g.globalAlpha=(1-i/10)*.5
    box(g,-15+5*sin(t*2+i)+2*i,5+i*2,30-i*2,1.6,i<3?stripe:'#f8e3af')
   }
   g.globalAlpha=1;g.rotate(.044*cross+.019*sin(t*2)+spill*sin(19*t)*.014)
  }
  const rib=[[-34,6,10],[-23,11,9],[-10,12,9],[11,10,10],[30,4,11],[38,0,13]]
  const edge=(s,h)=>rib.map(([u,v,b])=>p(u*(1-.13*h),v*s*(1-.32*h),b*(1-.86*h)))
  const skin=(side,l,h,k)=>shape(g,k,...edge(side,l),...edge(side,h).reverse())
  const side=c>0?1:-1
  const timber=wash(g,-28,0,33,0,'#864123','#cf7633','#faad58','#a04722')
  const varnish=beached&&wash(g,-31,0,25,0,'#643024',stripe,'#f38a38',stripe)
  shape(g,ink,...edge(1,.98),...edge(-1,.98).reverse())
  for(const n of [-side,side]){
   skin(n,0,1,ink)
   skin(n,.12,.88,'#8e2c1b')
   skin(n,.22,.71,beached?varnish:stripe)
   skin(n,.17,.39,ivory)
   skin(n,.52,.81,'#71243461')
   if(beached){
    line(g,'#ffc682',.65,...edge(n,.61))
    line(g,'#2e102499',.7,...edge(n,.76))
   }
  }
  shape(g,ink,...edge(1,0),...edge(-1,0).reverse())
  shape(g,timber,...edge(.81,0),...edge(-.81,0).reverse())
  for(let i=-2;i<=1;i++)line(g,'#662626a3',.7,p(i*10,-7,10),p(i*10,7,10))
  if(beached){
   // Short ribs and caulked seams in the sunlit deck. Keep the actual
   // regatta hull shape, stripe and rigging when the toy is at rest.
   for(let j=-6;j<=6;j+=3){
    line(g,'#69211992',.55,p(-24,j,9.5),p(20,j,10))
    line(g,'#ffd48d68',.6,p(-22,j+1,9.5),p(16,j+1,10))
   }
   for(const [i,v] of [[-23,7],[-11,8],[14,6],[20,5]]){
    line(g,ink,1.4,p(i,-v,10),p(i,v,10))
    line(g,'#ef9b47',.8,p(i+.4,-v,10),p(i+.4,v,10))
   }
   shape(g,ink,p(-11,-4,10),p(-11,5,10),p(-6,5,10),p(-6,-4,10))
   line(g,ivory,.76,p(-10,-3,10),p(-7,-3,10))
  }
  line(g,ink,1.6,...edge(side,0))
  line(g,ivory,.8,...edge(side,.1))
  line(g,ink,.8,p(-32,0,10),head,bow)
  line(g,ink,2.7,p(3,0,10),p(3,0,64))
  line(g,'#f5bd65',1,p(3,0,10),p(3,0,64))
  const cut=(u,v,r)=>[u[0]+(v[0]-u[0])*r,u[1]+(v[1]-u[1])*r]
  for(const [f,e,q] of [[head,foot,goose],[p(6,0,51),p(7,0,17),p(34,0,16)]]){
   const m=cut(f,e,.53)
   const sail=wash(g,e[0],e[1],f[0]-3,f[1]-2,night?'#628297':'#aa6444',night?'#a4c1ce':'#edc080',ivory,night?'#73919e':'#e0a665')
   shape(g,sail,f,m,e,q)
   for(const n of [.3,.56,.74])line(g,'#a45b3e66',.6,cut(f,e,n),cut(f,q,n))
   const band=beached&&wash(g,e[0],0,q[0],0,'#822d23',stripe,stripe)
   shape(g,beached?band:stripe,cut(f,e,.74),cut(f,q,.74),cut(f,q,.9),cut(f,e,.9))
   if(beached){
    g.save();g.beginPath();g.moveTo(...f);g.lineTo(...e);g.lineTo(...q);g.clip()
    // Sun curls around each seam and falls away along the luff.
    for(const n of [.27,.53,.74,.89]){
     line(g,'#82352489',.7,cut(f,e,n),cut(f,q,n))
     line(g,'#fff9ccbd',.7,cut(f,e,n+.015),cut(f,q,n+.015))
    }
    for(const u of [.15,.39,.74]){
     shape(g,'#69344226',f,cut(e,q,u),cut(e,q,u-.12))
     shape(g,'#fff1a736',f,cut(e,q,u),cut(e,q,u+.04))
    }
    for(let i=0;i<89;i++){
     const x=hash(i)*64-35,y=hash(i+113)*42-56
     box(g,x,y,1+hash(i+9),.65,i%3?'#4123392f':'#ffffff84')
    }
    line(g,'#fffce7',1.1,cut(f,q,.04),cut(f,q,.74))
    line(g,'#56162577',1.25,cut(f,e,.06),e)
    g.restore()
   }
   line(g,ink,.85,f,m,e,q,f)
  }
  line(g,'#5b2d1f',1.5,goose,foot)
  if(beached){
   line(g,'#ed9d42',.75,[goose[0],goose[1]-.4],[foot[0],foot[1]-.4])
   for(let i=-2;i<3;i++){
    const h=34+i*10
    box(g,-4,h-68,2.6,1,ink);box(g,-4,h-69,1,1,ivory)
   }
   for(const x of [-19,13,23]){
    box(g,x,-6,1,1,'#8c431b')
    box(g,x+1,-7,1,1,ivory)
   }
  }
  const mast=p(3,0,63)
  const pennant=beached?0:w
  const dx=cos(pennant)*14,dy=sin(pennant)*8+sin(t*7)
  shape(g,stripe,mast,[mast[0]+dx,mast[1]+dy+2],[mast[0],mast[1]+6])
  if(beached){
   line(g,'#ffc177',.8,mast,[mast[0]+dx,mast[1]+dy+2])
   line(g,'#68201aa8',.7,[mast[0],mast[1]+6],[mast[0]+dx,mast[1]+dy+2])
   box(g,-4,-65,2,2,ink);box(g,-4,-65,1,1,ivory)
  }
  if(!beached){
   for(const u of [-1,1])line(g,'#f5ffffb7',1,p(32,2*u,1),p(14,u*10,-1),p(-20,u*14,-1))
   if(night){glow(g,...head,13,'#ffad5866');box(g,head[0]-1,head[1]-1,2,2,'#fff5bd')}
  }
  g.restore()
 }
 // The cedar cradle sits partly in the shadow of the pine. Draw it once
 // on the world grid, including the feet where they sink into the sand.
 function model(index,night,frame){
  const g=layer(160,172)
  g.translate(80,124)
  const knot='#361a24',edge='#fec679'
  const wood=(x,y,w,h)=>{
   box(g,x-1,y-1,w+2,h+2,knot)
   box(g,x,y,w,h,wash(g,x,y,x,y+h,'#da7d38','#944326','#592222'))
   box(g,x+1,y,w-2,1,edge)
   for(let j=0;j<w*h/23;j++){
    const u=x+hash(j+x)*max(w-6,1),v=y+1+hash(j+y)*(h-3)
    box(g,u,v,1+hash(j+1)*min(5,w-1),1,j%3?'#6a201d9c':'#ffbd6759')
   }
  }
  const rivet=(x,y)=>{
   box(g,x-2,y-2,5,5,'#491725');box(g,x-1,y-1,3,3,'#a55c23')
   box(g,x-1,y-1,3,1,'#ffd676');box(g,x-1,y,1,1,'#fa9e4f')
  }
  for(const x of [-32,25])wood(x,-21,8,22)
  wood(-45,-4,90,10)
  box(g,-44,0,88,1,'#500f1e91')
  for(const x of [-41,42])rivet(x,2)
  g.save();g.scale(4/3,4/3)
  yacht(g,0,-8,1.15,PI,-PI,frame*Math.PI/14,false,index,true)
  g.restore()
  // The hull presses into felt over two splayed timber supports.
  for(const x of [-25,26]){
   box(g,x-4,-18,10,20,'#36132279')
   const u=x>0?1:-1
   shape(g,knot,[x-5,-20],[x+5,-20],[x+6+u*3,7],[x-5+u*3,7])
   shape(g,'#924322',[x-4,-19],[x+4,-19],[x+5+u*3,6],[x-4+u*3,6])
   shape(g,'#d66f2c',[x,-16],[x+4,-16],[x+5+u*3,5],[x-1+u*3,5])
   line(g,'#eca557',1,[x+3,-17],[x+4+u*3,5]);line(g,'#512018',1,[x-2,-16],[x-1+u*3,6])
   box(g,x-5,-19,11,3,knot);box(g,x-4,-19,9,2,'#315151');box(g,x-3,-19,7,1,'#afbd99')
   rivet(x+u,-12);rivet(x+3*u,1)
   wood(x-6+u*3,5,14,3)
  }
  if(night){
   g.globalCompositeOperation='source-atop'
   SceneRaster.dusk(g,'#0a1b4bbe',.3)
  }
  return g.canvas
 }
 let cels
 function cradle(g,s,t,night){
  const results=times(s.discover),index=results[2]?2:results[1]?1:0
  const wave=round(sin(t*7))
  if(!cels||cels.index!==index||cels.night!==night)cels={index,night,frames:[]}
  const image=cels.frames[wave+1]??=model(index,night,wave)
  g.save();g.translate(870.75,378);g.scale(.75,.75)
  oval(g,-3,6,56,8,night?'#080d285e':'#44212b59');oval(g,0,6,47,4,'#2f14229c')
  shape(g,night?'#070c224a':'#54264047',[-43,5],[-54,16],[-22,21],[-3,28],[18,24],[12,18],[28,16],[43,4])
  for(const x of [-29,29])oval(g,x,9,13,2,'#280f1ebe')
  g.drawImage(image,-80,-124)
  for(let j=0;j<20;j++){
   const x=j%2?-29:29
   box(g,x-8+hash(j)*15,8+hash(21+j)*2,1+hash(j)*2,1,night?'#65738f':j%3?'#e79553':'#ffe894')
  }
  g.restore()
 }
 function mark(g,x,y,k,w,t,night,active,passed,finish){
  const ink=night?'#14172f':'#423135',brass=night?'#ac7742':'#ffc049'
  const main=active?'#fa521f':passed?'#1e8482':'#2b4762'
  const linen=active?'#fff4a0':passed?'#bbf3d0':'#e2eddf'
  g.save();g.translate(x,y+sin(t*2+x)*1.1);g.scale(k,k)
  rings(g,0,0,(.8*t+1)%1,active?37:15,active?'#fff8be':'#d9f4ff84')
  oval(g,0,2,18,3,'#04223b85')
  for(let i=0;i<7;i++)box(g,-8+4*sin(t*2+i),3+i*2,15-i,1,i%2?'#e1eff37d':main+'88')
  const tip=active?-39:-26
  box(g,-1,tip-1,3,-tip,ink);box(g,-1,tip,1,-tip,brass)
  const dx=cos(w)+.16*sin(5*t+x),dy=.65*sin(w)
  const len=active?31:18
  const segment=(u,v)=>[u*dx-3*v*dy,tip+u*dy+sin(t*5+u*.43)*u*.06+v*(1-u/len)*(active?16:11)]
  for(let i=0;i<len;i++){
   shape(g,main,segment(i,0),segment(i+1,0),segment(i+1,1),segment(i,1))
   if(i<len*.48||finish)shape(g,linen,segment(i,.32),segment(i+1,.32),segment(i+1,.66),segment(i,.66))
  }
  oval(g,0,-4,11,7,ink);oval(g,0,-5,10,6,main)
  box(g,-9,-6,18,3,linen);box(g,-5,-10,5,2,'#fff3d4')
  if(active){
   if(night)SceneRaster.spark(g,0,tip,17,'#ffa524')
   else glow(g,0,tip,16,'#ffbc367b')
   oval(g,0,tip,3.7,2.5,ink);oval(g,0,tip,3,2,'#ffdf6d')
  }
  g.restore()
 }
 // All three courses use the same local coordinate system and distances
 // on a phone. Only the lens changes. Unproject the finger through the
 // perspective of the water before doing any steering or wind calculations.
 function race(s,api){
  const d=s.discover
  const first=times(d).findIndex(v=>!v)
  api.show('One Pine pond yacht',host=>{
   const c=document.createElement('canvas'),g=c.getContext('2d',{alpha:false})
   c.tabIndex=0;c.style.cssText='width:100%;height:100%;display:block;outline:none;touch-action:none;image-rendering:pixelated;cursor:crosshair'
   c.className='pond-race'
   c.setAttribute('aria-label','Steer toward the red pennant with a tap or the arrows. Zigzag across a headwind. Press R to restart, 1 through 3 to pick a course.')
   host.append(c);c.focus({preventScroll:true})
   let W,H,mid,sx,sy,art,controls,k,frame,last=0,age=0,held=null,alive=true
   const calm=!!s.calm
   let night,low,rain,late,cove
   let race,boat,aim,route
   const keys=new Set(),trails=[]
   let byKey=false,taught=false
   const depth=y=>.89+clip(y/520)*.22
   const pos=(x,y)=>[W/2+(x-360)*sx*depth(y),mid+(y-260)*sy]
   const at=(x,y)=>{const v=(y-mid)/sy+260;return [360+(x-W/2)/sx/depth(v),v]}
   function clear(){keys.clear();held=null}
   function restart(index){
    route=runs[index]
    clear();aim=null;trails.length=0
    race={index,elapsed:0,next:0,luff:0,warned:-20,finished:0,best:false,started:false,markAt:-10,endedAt:-10}
    boat={x:115,y:412,a:Math.atan2(route.marks[0][1]-412,route.marks[0][0]-115),v:0}
    c.setAttribute('aria-description',route.name+' course. '+route.marks.length+' buoys.')
   }
   restart(first<0?0:first)
   function resize(){
    night=s.minute<325||s.minute>=1110
    low=s.minute<510?1:s.minute>=1000?2:0
    rain=round(s.rain*8);late=WeatherArt.late(s)
    const rect=host.getBoundingClientRect(),ratio=clip(rect.width/max(1,rect.height),.34,3.47)
    W=c.width=min(955,round(786*ratio))
    H=c.height=min(786,round(W/ratio))
    mid=min(411,round(H*.54))
    sx=W*.86/720;sy=min(251,H*.57)/520
    k=clip(min(W/564,H/398),.72,1.15)
    const bg=layer(W,H)
    const src=Scene.art('island')
    cove=window.RoomArt?.refined(s)?LakeSports.course(src):src
    const scale=cove.width/src.width
    bg.drawImage(cove,round(510-W/2)*scale,(411-mid)*scale,W*scale,H*scale,0,0,W,H)
    if(night)WeatherArt.moonlight(bg,0,0,W,H)
    else{
     if(low)WeatherArt.lowSun(bg,0,0,W,H,1-s.rain,low===1)
     WeatherArt.overcast(bg,0,0,W,H,s.rain)
     WeatherArt.moonlight(bg,0,0,W,H,late*.12)
    }
    art=bg.canvas
    const a=min(1,W/477,H/334)
    controls={x:W-167*a,y:H-61*a,a}
    g.imageSmoothingEnabled=false
   }
   const observer=new ResizeObserver(resize);observer.observe(host);resize()
   const action=e=>{
    const r=c.getBoundingClientRect()
    return [(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]
   }
   function steer(x,y){
    if(race.finished)return
    // A finger on the cloth and a finger at the waterline mean the
    // same course. The wind can still prevent a direct approach.
    const flag=route.marks[race.next],post=pos(...flag)
    const over=abs(x-post[0])<32*k&&y>post[1]-54*k&&y<post[1]+10*k
    const p=over?flag:at(x,y)
    aim={x:clip(p[0],7,713),y:clip(p[1],8,512)}
    if(hypot(aim.x-boat.x,aim.y-boat.y)>8)race.started=true
   }
   c.onpointerdown=e=>{
    if(e.button!==0||held!==null)return
    const [x,y]=action(e),{x:cx,y:cy,a}=controls
    if(y>cy-13*a&&x>cx-8*a){
     const i=clip(floor((x-cx)/(53*a)),0,2)
     api.fx('cloth',.54);restart(i);return
    }
    if(y>H-77*a&&x<167*a){api.fx('click');restart(race.index);return}
    if(race.finished){
     if(age-race.endedAt>.5)restart((race.index+1)%runs.length)
     return
    }
    byKey=false
    c.setPointerCapture(e.pointerId);held=e.pointerId;keys.clear();steer(x,y)
   }
   c.onpointermove=e=>{if(held===e.pointerId)steer(...action(e))}
   c.onpointerup=c.onpointercancel=e=>{if(held===e.pointerId)held=null}
   const directions=['left','right','up','down']
   const steerKey=k=>directions.find((name,i)=>k==='arrow'+name||k===(s.keys?.[name]||'adws'[i]))
   function key(e){
    const v=e.key.toLowerCase()
    if(v==='escape'||v==='tab')return false
    if(e.target?.tagName==='BUTTON'&&(v==='enter'||v===' '))return false
    if(e.repeat)return true
    if(v==='r'||/^[123]$/.test(v)){restart(v==='r'?race.index:Number(v)-1);api.fx('click');return true}
    if(race.finished&&(v===' '||v==='enter')){restart((race.index+1)%3);return true}
    const name=steerKey(v)
    if(name&&!race.finished){keys.add(name);byKey=true;aim=null;held=null;race.started=true}
    return true
   }
   const keyup=e=>keys.delete(steerKey(e.key.toLowerCase()))
   function pause(){clear();last=0}
   window.addEventListener('keyup',keyup)
   window.addEventListener('blur',pause)
   document.addEventListener('visibilitychange',pause)
   function advance(dt){
    const r=race,b=boat
    age+=dt
    for(const f of trails)f.age+=dt
    while(trails[0]?.age>1.3)trails.shift()
    // Nobody has raced yet and nothing has moved. Say what to do.
    if(!r.started&&!taught&&age>1.4&&!times(d).some(Boolean)){
     taught=true
     api.toast(matchMedia('(pointer:coarse)').matches?
      'Tap the water to sail for the red buoy.':'Sail for the red buoy with the arrows, or click the water.',5000)
    }
    if(!r.started||r.finished)return
    r.elapsed+=dt
    const wind=route.breeze(r.elapsed),gust=.96+.09*sin(.96*r.elapsed)+.05*sin(b.y*.027+b.x*.011)
    const ux=Number(keys.has('right'))-Number(keys.has('left'))
    const uy=Number(keys.has('down'))-Number(keys.has('up'))
    const dx=aim?aim.x-b.x:ux,dy=aim?aim.y-b.y:uy
    const length=hypot(dx,dy)
    if(aim&&length<9)aim=null
    let throttle=aim?clip(length/43):hypot(ux,uy)>0?1:0
    if(throttle){
     const arc=Math.atan2(dy,dx)-b.a
     const delta=Math.atan2(sin(arc),cos(arc))
     b.a+=clip(delta,-3.7*dt,3.7*dt)
     if(abs(delta)>1.4)throttle*=.46
    }
    const run=cos(b.a-wind)
    const fill=clip((run+.84)/.17)
    const polar=fill*(1-.27*(run-.21)**2)
    if(fill<.27&&throttle>.3&&b.v<28)r.luff+=dt
    else r.luff=0
    // Said again only to someone still stuck a good while later.
    if(r.luff>1&&age-r.warned>12){
     r.warned=age;api.fx('cloth',.61)
     api.toast('The sail’s flapping. Zigzag across the wind.',3100)
    }
    b.v=mix(b.v,throttle*polar*gust*158,1-exp(-dt*(throttle?3.1:7.7)))
    const lee=2.6*(1-fill)*throttle
    b.y=clip(b.y+dt*(b.v*sin(b.a)+lee*sin(wind)),5,515)
    // The near water is wider than the picture. Keep the whole hull in it.
    const reach=min(354,(W/2-48*k)/sx/depth(b.y))
    b.x=clip(b.x+dt*(b.v*cos(b.a)+lee*cos(wind)),360-reach,360+reach)
    if(!calm&&b.v>20&&age-(trails.at(-1)?.at||0)>.036)trails.push({x:b.x,y:b.y,a:b.a,age:0,at:age})
    const [x,y]=route.marks[r.next]
    if(hypot(x-b.x,y-b.y)<44){
     r.next++;r.markAt=age
     c.setAttribute('aria-description',route.name+'. '+r.next+' of '+route.marks.length+' buoys.')
     if(r.next===route.marks.length){
      r.finished=round(r.elapsed*100)
      r.endedAt=age
      const board=times(d)
      if(!board[r.index]||r.finished<board[r.index]){
       board[r.index]=r.finished;d.regatta=board;r.best=true;api.save()
      }
      c.setAttribute('aria-description',route.name+' in '+stamp(r.finished)+'. '+(r.best?'Personal best. ':'')+'Enter for the next course.')
      const after=runs[r.index+1]
      api.toast(route.name+' in '+stamp(r.finished)+(r.best?', my best. ':'. ')+(byKey?'Press Space':handWords('Tap'))+(after?' for the '+after.name+' course.':' to go back to the first.'),4600)
      api.fx('bell',.73);clear()
     }else api.fx('bikeBell',.33)
    }
   }
   function watch(){
    const {x,y,a}=controls
    const r=race
    // A mechanical lap watch and three brass binding clips. Each course
    // tag is sewn from the same cloth as its sail and the shed pennant.
    g.save();g.translate(round(12*a),round(y-2*a));g.scale(a,a)
    box(g,22,11,129,46,'#1a1d2e81');box(g,19,7,129,47,'#372233')
    box(g,20,8,127,45,wash(g,0,7,0,54,'#ecc781','#70432f','#d99e56'))
    box(g,22,10,123,41,'#192d38')
    text(g,94,29,r.finished?stamp(r.finished):(floor(r.elapsed*10)/10).toFixed(1)+'s',20,'#fff0bf')
    const old=d.regatta?.[r.index]
    text(g,94,44,r.finished?r.best?'BEST':'FINISH':old&&r.started?stamp(old):route.name,14,'#f4c581')
    for(const [radius,k] of [[32,'#3f2a29'],[30,'#d28739'],[28,'#ffe5a4'],[26,'#3c2825'],[24,'#f4d8a2']])oval(g,28,29,radius,radius,k)
    for(let i=0;i<24;i++)oval(g,28+20*cos(i*PI/12),29+20*sin(i*PI/12),i%2?.65:1,i%2?.65:1,'#422829')
    if(old){
     const a=old*PI/3000
     oval(g,28+21*sin(a),29-21*cos(a),2.5,2.5,'#077368')
    }
    const u=r.elapsed*PI/30
    line(g,'#a42c24',2,[28,29],[28+sin(u)*18,29-cos(u)*18])
    oval(g,28,29,2.6,2.6,'#452621')
    g.restore()
    g.save();g.translate(round(x),round(y));g.scale(a,a)
    for(let i=0;i<3;i++){
     const u=i*53
     // After the finish, the tag that a tap will start next lights up.
     if(r.finished&&i===(r.index+1)%runs.length&&(calm||(age-r.endedAt)%1.2<.8))box(g,u-3,2,51,51,'#fff0bf')
     box(g,u,9,45,43,'#4423337c')
     box(g,u,5,45,45,'#372335');box(g,u+1,6,43,42,'#dbad64')
     box(g,u+3,8,39,38,i===r.index?'#ffedb5':'#20384a')
     const h=d.regatta?.[i]
     shape(g,runs[i].stripe,[u+11,15],[u+35,21],[u+11,30])
     if(h)box(g,u+11,21,11,2,'#fff3c6')
     text(g,u+22,43,['I','II','III'][i],14,i===r.index?'#271d2d':'#f0e0b2')
    }
    g.restore()
   }
   function paint(){
    if(night!==(s.minute<325||s.minute>=1110)||low!==(s.minute<510?1:s.minute>=1000?2:0)||rain!==round(s.rain*8)||late!==WeatherArt.late(s)){UI.dissolve(c,calm);resize()}
    const t=calm?0:age,r=race,b=boat,w=route.breeze(r.elapsed)
    g.drawImage(art,0,0)
    // The island's own fog and storm cloud, over the same far shore.
    if(cove.width===1280)WeatherArt.front(g,cove,'yacht',s,t,night,[277,119,216,148],1,W/2-510,mid-411,1672/1280)
    if(!calm)for(let i=0;i<150;i++){
     const x=hash(i)*W,y=mid-144+hash(i+80)*271
     const l=sin(t*2.7+i*3.5)
     if(l<.5)continue
     box(g,x+2*l,y,hash(i+3)*10+1,1,night?'#b8deff55':'#fff9df8a')
     if(l>.978&&!night)box(g,x+3,y-2,1,5,'#fff9debc')
    }
    if(!calm)for(let i=0;i<25;i++){
     const f=(hash(i+9)+.51*t)%1,u=hash(2*i)*626+44,v=hash(3*i)*452+30
     const point=z=>pos(u+88*cos(w)*(z-.5),v+88*sin(w)*(z-.5))
     g.globalAlpha=.53*sin(PI*f)
     line(g,'#c9ffff',1.6,point(f),point(f+.2))
    }
    g.globalAlpha=1
    for(const f of trails){
     const u=f.age/1.3
     for(const sign of [1,-1]){
      const dist=sign*(17+46*u)
      const [x,y]=pos(f.x+dist*sin(f.a),f.y-dist*cos(f.a))
      g.globalAlpha=.82*(1-u);box(g,x,y,4,1.5,'#e0fff9')
     }
    }
    g.globalAlpha=1
    const objects=route.marks.map(([x,y],i)=>({y,draw(g){
     mark(g,...pos(x,y),depth(y)*k,w,t,night,i===r.next,i<r.next,i===route.marks.length-1)
     if(i===r.next-1&&age-r.markAt<.8)rings(g,...pos(x,y),(age-r.markAt)/.8,59,'#ffe7a6')
    }}))
    objects.push({y:b.y,draw(g){yacht(g,...pos(b.x,b.y),k*depth(b.y),b.a,w,t,night,r.index)}})
    objects.sort((a,b)=>a.y-b.y)
    WeatherArt.settle(g,{minute:s.minute,rain:s.rain*.6},night,to=>objects.forEach(o=>o.draw(to)))
    if(!calm&&s.rain>.08)for(let i=0;i<round(70*s.rain);i++){
     const X=hash(i)*W,Y=(hash(i+87)*H+t*520)%H
     line(g,'#ebfcff74',1,[X,Y],[X-3,Y+11])
     rings(g,X,mid-132+hash(i+123)*261,(t*2+hash(i))%1,12,'#d4f7ffba')
    }
    watch()
   }
   function tick(ms){
    if(!alive)return
    frame=requestAnimationFrame(tick)
    if(document.hidden||last&&ms-last<1000/48)return
    let dt=last?clip((ms-last)*.001,0,.25):0
    last=ms
    while(dt>0){const step=min(.017,dt);advance(step);dt-=step}
    paint()
   }
   paint();frame=requestAnimationFrame(tick)
   return {key,destroy(){
    alive=false;observer.disconnect();cancelAnimationFrame(frame)
    window.removeEventListener('keyup',keyup);window.removeEventListener('blur',pause)
    document.removeEventListener('visibilitychange',pause)
   }}
  })
 }
 return {open,moored,race,cradle,times,stamp,runs,bulbs,breeze,ahead}
})()
