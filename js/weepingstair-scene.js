// A continuous granite face between Cedar Falls and Blue Tarn. Work in the
// same coordinates as the collision lines, including the moving water.
window.WeepingstairScene=(()=>{
 'use strict'
 const {sin,cos,PI,max,min,abs}=Math
 const {clamp,mix,at}=Climb
 const {seed,shine}=ClimbPaint
 const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c}
 const files=['face','pool','billows']
 let moving=null,art={},loading,work=null,job=null,interest,fishAge,swiftAge,bits=[],wakes=[],butterflies=[],burst=null
 function prepare(s){
  if(s&&RoomArt.refined(s,'weepingstair')){
   gorge();return true
  }
  if(loading)return loading
  const visit=art
  loading=Promise.all(files.map(n=>SceneRaster.loadImage(new Image(),(n==='billows'?'windward-':'granite-')+n+'.webp'))).then(images=>{
   if(visit!==art)return false
   files.forEach((n,i)=>art[n]=images[i])
   return true
  }).catch(()=>{if(visit===art&&!art.gorge)drop();return false})
  return loading
 }
 // The same paintings, a layer at a time, while he is still in the ravine.
 function warm(s){
  if(art.gorge||!RoomArt.refined(s,'weepingstair'))return true
  if(!work){
   job??=window.ClimbPainter?.ask('Weepingstair')
   if(job?.layers){gorge();return true}
   if(job&&!job.failed)return false
  }
  work??=GraniteArt.build()
  const step=work.next()
  if(step.done){art.gorge=step.value;work=null}
  return step.done
 }
 function forget(){window.ClimbPainter?.cancel(job);job=null}
 function gorge(){
  if(job?.layers){art.gorge=GraniteArt.hang(job.layers);job=null}
  forget()
  art.gorge??=GraniteArt.make(work||undefined);work=null;return art.gorge
 }
 function drop(){forget();work=null;moving?.drop();moving=null;art.gorge?.drop();art={};loading=null;bits=[];wakes=[];interest=burst=null;butterflies=[]}
 function begin(){
  if(!art.gorge)prepare()
  bits=[];wakes=[];interest=burst=null;fishAge=swiftAge=null
  butterflies=[[444,541],[494,539],[758,740],[706,407],[554,139]].map(([x,y],i)=>({
   x:x+Weepingstair.WEST,y:y+(i<2?Weepingstair.POOL:Weepingstair.FACE),age:-1,i
  }))
  WindwardClimber.begin()
 }
 function chips(x,y,count,water=false){
  for(let i=0;i<count&&bits.length<92;i++){
   bits.push({x:x+Math.random()*14-7,y,dx:Math.random()*116-58,
    dy:-Math.random()*(water?155:80),age:0,life:.25+.34*Math.random(),
    w:1+Math.random()*1.8,c:water?'#daffff':['#d4a771','#6c4b40','#f6dda7'][i%3]})
  }
 }
 function ripple(x,y){
  wakes.push({x,y,age:0})
  chips(x,y,13,true)
 }
 function advance(dt,s,a,events){
  const pool=Weepingstair.POOL,west=Weepingstair.WEST||0
  interest=null
  for(const b of bits){b.age+=dt;b.dy+=460*dt;b.x+=b.dx*dt;b.y+=b.dy*dt}
  bits=bits.filter(b=>b.age<b.life)
  for(const w of wakes)w.age+=dt
  wakes=wakes.filter(w=>w.age<.8)
  if(burst&&((burst.age+=dt)>.48||s.calm||a.mode==='tug'))burst=null
  // Startle one trout at the first crossing, not at every jump.
  if(fishAge==null&&a.mode!=='tug'&&a.y>pool+1000&&a.x>west+180&&a.x<west+590){
   fishAge=0;Climb.encounter(s,west+461);ripple(west+459,pool+1344)
  }
  if(fishAge!=null&&fishAge<.87){
   fishAge+=dt
   const u=fishAge/.87
   if(u<1)interest={x:west+459-177*u,y:pool+1344-4*u*(1-u)*56,angle:Math.atan2(224*(1-2*u),177)}
   else ripple(west+282,pool+1344)
  }
  if(swiftAge==null&&a.on?.name==='spruce')swiftAge=0
  if(swiftAge!=null)swiftAge+=dt
  for(const b of butterflies){
   if(b.age<0&&abs(a.x-b.x)<96&&abs(a.y-b.y)<52&&a.mode!=='tug')b.age=0
   if(b.age>=0)b.age+=dt*(s.calm?.6:1)
  }
  for(const e of events){
   if(e.type==='fall'&&e.y>pool+1260)ripple(e.x,pool+1286)
   if(s.calm)continue
   if(e.type==='spray')chips(e.x,e.y,18,true)
   if(e.type==='burst')burst={x:e.x,y:e.y,power:clamp(e.power??0),age:0}
   if(e.type==='hit')chips(e.x,e.y,16,true)
   if(e.type==='grab'||e.type==='kick'||e.type==='wall')chips(e.x,e.y,6,a.wet)
   if(e.type==='land'||e.type==='jump')chips(e.x,e.y,5,e.y>pool+1190||a.wet)
  }
  // Leave the physics airborne while the climber spreads his arms for balance.
  WindwardClimber.advance(dt,s,a.rising?{...a,mode:'ride'}:a)
 }
 // Paint one blue-backed fish on the scene grid. The flank stays silver
 // while the dark caudal fin folds in and out of the light.
 let trout
 function scales(){
  if(trout)return trout
  const rows=[
   '.................00',
   '................0130',
   '00.............01230',
   '01300.........01223400000000',
   '012310.....0001223444555654300',
   '.0123300001345345656655666644300',
   '..0123344445123454342455676566530',
   '..0134454345456454454356789006650',
   '..01233455566576567667656890665530',
   '.012330001456777887888756988777660',
   '013310...012233556677887998776510',
   '01300.......01230122334aa431100',
   '00...........010...0133a100',
   '...................00']
  const colors=['#0e1c48','#143769','#1d5a8e','#208cc4','#36b7d7','#71e5f0','#bef8ff','#fff4c1','#ffe297','#e59063','#cf6552']
  const c=canvas(35,14),g=c.getContext('2d')
  rows.forEach((row,y)=>{for(let x=0;x<row.length;x++)if(row[x]!=='.'){g.fillStyle=colors[parseInt(row[x],16)];g.fillRect(x,y,1,1)}})
  return trout=c
 }
 function troutLeap(g,t){
  if(!interest)return
  const {x,y,angle}=interest,img=scales()
  g.save();g.translate(x,y);g.scale(-1,1);g.rotate(-angle)
  g.imageSmoothingEnabled=false
  g.drawImage(img,14,0,21,14,-4,-8,21,14)
  for(let i=0;i<14;i+=2)g.drawImage(img,i,0,2,14,i-18,Math.round((1-i/14)**2*4.5*sin(t*27+i*.13))-8,2,14)
  g.restore()
 }
 // The far bank is the panorama from the actual tarn on the next screen.
 // The lake narrows into a chute between two granite shoulders. Mist
 // below the rim hides the deep valley while looking back down the wall.
 function rim(tarn){
  const c=canvas(960,332),g=c.getContext('2d')
  g.imageSmoothingEnabled=false
  g.drawImage(tarn,-303,0,1296,432)
  // The footpath turns away behind a grassy prow. Its skyline
  // follows the heather on the slope above the broad granite shelf.
  g.save()
  g.beginPath();g.moveTo(411,349)
  for(const [x,y] of [[425,307],[479,297],[507,300],[556,291],[584,280],
    [630,287],[705,273],[753,263],[789,265],[828,251],[868,260],[904,261],[915,252],[960,259]]){
   g.lineTo(x,y)
  }
  g.lineTo(960,341);g.clip()
  g.drawImage(art.face,362,1384,514,81,415,251,545,85)
  g.restore()
  // Trace the outlet between the boulders and carry foam back over
  // its lip. Keep the same current moving on both sides of the joint.
  g.save()
  g.beginPath()
  for(const [x,y] of [[260,251],[363,251],[354,263],[361,267],[357,275],
   [362,278],[365,294],[355,320],[277,320],[286,296],[279,287],[283,281],[276,271],[279,266]])g.lineTo(x,y)
  g.clip()
  const stream=g.createLinearGradient(0,251,0,290)
  stream.addColorStop(0,'#1575a600');stream.addColorStop(.48,'#37b0cb')
  stream.addColorStop(.8,'#87d9e8');stream.addColorStop(1,'#e0fcff')
  g.fillStyle=stream;g.fillRect(248,250,130,80)
  for(let x=269;x<365;x+=2){
   const f=282+3*sin(x*.21)+seed(x)*6
   g.drawImage(art.face,x,49,2,40,x,f,2,40)
  }
  g.restore()
  // Feather the approach to the break in the rock.
  for(let k=0;k<42;k++){
   const x=278+seed(433+k)*76,y=286+sin(k)*4
   shine(g,x,y,5+seed(k)*8,'221,252,255',.8,14)
  }
  g.globalAlpha=1
  return c
 }
 function fogbank(){
  const c=canvas(244,540),g=c.getContext('2d')
  g.imageSmoothingEnabled=false
  const b=art.billows,w=b.width/500,h=b.height/206
  // Paint the bank in two layers. Feather the edges where it runs up
  // against the headwall, and where the lower peaks poke through.
  g.drawImage(b,6*w,90*h,161*w,74*h,0,0,697,352)
  for(let x=0;x<244;x++){
   const n=254+sin(x/22)*14+8*cos(x/8)+2*sin(x/2)
   const blend=g.createLinearGradient(0,n-32,0,n+32)
   blend.addColorStop(0,'transparent');blend.addColorStop(1,'black')
   g.globalCompositeOperation='destination-out'
   g.fillStyle=blend;g.fillRect(x,176,1,186)
  }
  g.globalCompositeOperation='destination-over'
  g.drawImage(b,182*w,90*h,184*w,74*h,0,170,878,371)
  g.globalCompositeOperation='source-atop'
  g.fillStyle='#aed6ff61';g.fillRect(0,0,244,540)
  g.globalCompositeOperation='destination-out'
  for(let x=0;x<244;x++){
   const n=52+sin(x*.03)*11+sin(x*.081)*6+2*sin(x*2)
   const f=g.createLinearGradient(0,n-42,0,n+36)
   f.addColorStop(0,'black');f.addColorStop(1,'transparent')
   g.fillStyle=f;g.fillRect(x,0,1,127)
  }
  const fog=g.createLinearGradient(0,287,0,531)
  fog.addColorStop(0,'transparent');fog.addColorStop(.65,'#0006');fog.addColorStop(1,'black')
  g.fillStyle=fog;g.fillRect(0,286,244,254)
  for(let y=0;y<540;y++){
   const x=224-clamp((y-84)*.23,0,14)+clamp((y-216)*.67,0,11)
   const span=clamp(87-y,6,60)+clamp((y-196)*.58,0,84)
   const veil=g.createLinearGradient(x-span,y,x+1,y)
   veil.addColorStop(0,'transparent');veil.addColorStop(1,'black')
   g.fillStyle=veil;g.fillRect(0,y,244,1)
  }
  return c
 }
 function crown(g,t){
  const tarn=Discover.art('timberline')
  if(!tarn)return
  g.drawImage(art.rim??=rim(tarn),0,0)
  for(let i=0;i<136;i++){
   const f=(seed(i)+t*.8)%1,x=285+seed(i+54)*62
   g.globalAlpha=.71*sin(PI*f)
   g.fillStyle=i%5?'#edffff':'#80d4f6'
   g.fillRect(Math.round(x+(1-f)*5),Math.round(251+f*f*67),Math.ceil(7*(1-f)),1+Math.round(5*f*f*f))
   if(i<48){
    const u=(seed(i+40)+t*1.7)%1
    g.globalAlpha=sin(PI*u)*.87
    g.fillStyle='#ffffff'
    g.fillRect(Math.round(x+(x-316)*.35*u),Math.round(289-u*(1-u)*seed(i)*63),1+2*seed(i),1.5)
   }
  }
  g.globalAlpha=1
 }
 // A narrow, broken transition along the granite bedding plane. Broader
 // over the water, where the stream disappears into its own spray.
 function edge(img,h,offset){
  const c=canvas(960,h),g=c.getContext('2d')
  g.drawImage(img,0,0);g.globalCompositeOperation='destination-out'
  for(let x=0;x<960;x+=2){
   const wide=offset?x<305:x<207
   const mid=wide?h*.5:offset?15+6*sin(x*.07)+4*sin(x*.021):9+5*sin(x*.052)
   const span=wide?h*.49:offset?6:4
   const y=mid+(seed(x)-.5)*6,f=g.createLinearGradient(0,y-span,0,y+span)
   f.addColorStop(0,'black');f.addColorStop(1,'transparent')
   g.fillStyle=f;g.fillRect(x,0,2,h)
  }
  return c
 }
 function panel(g,key,y,cam,h){
  const img=art[key],joint=key+'Joint'
  if(cam<y+h)g.drawImage(art[joint]??=edge(img,h,key==='pool'),0,y)
  g.drawImage(img,0,h,960,1536-h,0,y+h,960,1536-h)
 }
 // Hanging slings. Only the knotted, bright end takes a hand.
 function lines(g,t,cam,a,W=Weepingstair){
  for(const r of W.ropes){
   if(r.y>cam+552||r.y+r.len+37<cam)continue
   const held=a.line?.a===r
   const end=held?WindwardClimber.hand(a):{x:r.x+sin(r.angle)*r.len,y:r.y+cos(r.angle)*r.len}
   const grip=held?Math.hypot(end.y-r.y,end.x-r.x):r.len,len=max(r.len,grip),ang=Math.atan2(r.x-end.x,end.y-r.y)
   g.save();g.translate(r.x,r.y)
   const pen=SceneRaster.shape(g),p=pen(0,0)
   p('#0c243c',-42,-17,-27,-34,15,-37,40,-28,27,-9,9,0,-13,4,-34,-3)
   p('#40637a',-41,-18,-28,-35,14,-37,36,-29,15,-9,-15,-3,-26,-8)
   p('#748d9a',-38,-20,-28,-35,11,-37,22,-34,-20,-24,-24,-14)
   p('#17394f',-20,-9,-2,-22,17,-26,3,-11,-3,-4)
   for(const [c,w] of [['#20212c',8],['#c47738',4],['#ffe484',2]]){
    g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.ellipse(0,-5,5,9,.21,0,2*PI);g.stroke()
   }
   g.rotate(ang)
   const bar=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
   // The knots stay at fixed distances from the ring, even when he
   // grabs the top one. The tail trails a little behind the swing.
   function strand(start,stop){
    const h=stop-start
    bar('#1b1e2d',-3,0,6,h+1)
    bar('#ad4d23',-2,0,4,h)
    bar('#ffc468',-2,0,2,h)
    for(let y=6+8*Math.ceil((start-6)/8);y<stop;y+=8)bar('#ffdf91',-1,y-start,2,3)
    for(let y=len-53;y<len+1;y+=18){
     if(y<start||y>=stop)continue
     bar('#3d2324',-4,y-start-4,9,8);bar('#df5425',-3,y-start-3,7,5);bar('#fff4aa',-3,y-start-3,6,2)
    }
    g.translate(0,h)
   }
   strand(0,grip)
   if(len>grip){
    g.rotate(clamp(-.26*ang+.09*r.speed,-.42,.42)*clamp(a.line.age*10))
    strand(grip,len)
   }
   g.rotate(.12*sin(4*t+r.len)-ang*.25)
   p('#74202c',-4,1,6,0,8,19,2,16,-5,22)
   p('#ff5028',-3,1,4,1,5,16,0,13,-4,17)
   p('#ffba58',-3,0,2,2,-2,12)
   g.restore()
  }
 }
 // Flat and edge-on by turns. The gold of the underside reads against
 // the dark rock, the rust rim against the white of the falling water.
 function leaf(){
  const c=canvas(15,19),p=SceneRaster.shape(c.getContext('2d'))(7,9)
  p('#723520',0,9,-1,5,-5,1,-6,-4,-3,-4,-2,-7,3,-7,6,-9,6,-2,5,2,1,5,2,9)
  p('#f78c1c',-1,4,-4,0,-5,-3,-2,-2,0,-6,5,-7,4,-2,2,2)
  p('#ffdc39',-1,4,1,-3,5,-7,4,-1,2,2)
  p('#fff5a3',-1,3,-1,-2,3,-6,2,-3)
  return c
 }
 // An impulse rolls the spray back on itself. Narrow at the heel,
 // fanning out into separate droplets as the climber clears the lip.
 function release(g,{x,y,power,age}){
  const {box}=SceneRaster.pens(g),q=age/.48,k=.56+.44*power
  shine(g,x,y-95*age,68*k,'184,255,247',.74*(1-q)**3,32)
  // The two sides of the wake break at slightly different heights.
  for(let i=0;i<4;i++){
   const side=i%2?1:-1,dx=side*k*(153-22*i),dy=k*(123+31*i)
   const start=max(0,q-(.27+.13*seed(i))*(1-q))
   for(let rim=1;rim>=0;rim--)for(let s=start;s<q;s+=.01){
    const px=x+side*9+dx*s,py=y+6-dy*s*(1-s*.68)
    const w=clamp((s-start)*10)*clamp((q-s)*24)
    g.globalAlpha=clamp((1-q)*1.6)*clamp(s*15)*(.27+.68*w)
    box(px-rim,py,2+rim,1+3*w+rim*2,rim?'#54c2c5':'#efffff')
   }
  }
  for(let i=0;i<16+14*power;i++){
   const side=i%2?1:-1,u=seed(i+94),v=seed(i+29)
   const dx=side*(52+276*u)*k,dy=-(170+290*v)*k
   const px=x+side*9+dx*age,py=y+5+age*(dy+414*age)
   g.globalAlpha=clamp((1-q)*2.2-u*.62)
   const len=i%3?1:Math.ceil(8*(1-q)**2)
   for(let j=0;j<len;j++){
    box(px-j*dx*.007,py-j*(dy+828*age)*.007,j?1:2+v,2,j?'#78e3df':'#f4ffff')
   }
  }
 }
 // The spray turns upward in small gusts. Leaves ride the core while
 // lighter wisps peel away. All of it stays behind the rope and rider.
 function air(g,t,cam,a,W=Weepingstair,wake=burst){
  g.save()
  for(const j of W.spray){
   const {base,top,r}=j
   if(base<cam-20||top>cam+590)continue
   // One that comes and goes shows a wisp or two before it blows.
   const b=j.beat&&MountainGround.beat(j,a.clock)
   const strength=!b?1:b.on?clamp(b.u*5+.35)*clamp(b.left*4):.34*clamp(1-b.left*2.2)
   if(!strength)continue
   const [deep,bright,core]=j.dry?['88,74,96','255,226,190','#ffe9cf']:['4,115,131','97,252,232','#a2fff2']
   const rising=a.rising&&a.y>=top-12&&a.y<base+32
   const power=rising?clamp(a.charge??0):0,h=base-top
   const center=y=>W.current(j,y)
   // The orange leaves and the wisps describe the same moving air
   // that carries the player. Keep the bend visible from below.
   const pools=j.bend?4:1
   for(let i=0;i<pools;i++){
    const y=base-h*(i+.5)/pools
    shine(g,center(y),y,r*1.2,deep,.47*strength,h*.68/pools)
   }
   for(let i=0;i<7;i++){
    const q=(t*.87+i*.143+seed(i)*.046)%1,side=i%2?1:-1
    const f=sin(q*PI)*strength,y=base-h*q,phase=q*7+i*1.8
    const u=center(y)+side*r*(.51+.24*sin(phase))*(1-.39*power)
    const bend=side*(18+9*cos(phase)),len=(37+39*f)*(.75+.52*seed(i+18))
    shine(g,u,y,r*.52,bright,f*(.23+.17*power),len)
    g.save()
    g.translate(u,y)
    g.rotate(Math.atan2(center(y-24)-center(y+24),48))
    g.translate(-u,-y)
    g.beginPath();g.moveTo(u,y+len*.58)
    g.bezierCurveTo(u+bend,y+len*.29,u+bend*.67,y-len*.24,u-bend*.42,y-len*.42)
    g.bezierCurveTo(u+bend*.48,y-len*.28,u+bend*.64,y+len*.25,u,y+len*.58)
    g.globalAlpha=f*(.72+.25*power)
    g.fillStyle=i%3?core:'#f5ffff';g.fill()
    g.fillStyle='#fffdf6'
    g.fillRect(Math.round(u-bend*.64),Math.round(y-len*.46),2,3)
    g.restore()
   }
   const img=art.leaf??=leaf()
   for(let i=0;i<8;i++){
    const q=(i*.125+t*.55+seed(i+13)*.06)%1
    const phase=i*8.1+q*9,turn=phase+i*4+t*.58
    const u=center(base-q*h)+r*(.17+.28*seed(i+6))*(1-.48*power)*sin(phase)
    g.save();g.translate(Math.round(u),Math.round(base-q*h))
    g.rotate(.91*cos(phase)+sin(turn*.63))
    g.globalAlpha=clamp(sin(PI*q)*2.34)*strength
    const w=5+Math.round(10*abs(cos(turn))),height=i%3?17:14
    g.drawImage(img,-Math.round(w*.5),-8,w,height)
    g.restore()
   }
   if(rising)shine(g,a.x,a.y+6,35+29*power,'212,255,245',.35+.49*power,60)
  }
  if(wake)release(g,wake)
  g.restore()
 }
 function lamp(g,c,lit,t,W=Weepingstair){
  let x=c.x-36*c.face,y=W.surface(x,c.y-34,c.y+34)
  if(y==null){x=c.x;y=c.y}
  g.save();g.translate(x,y)
  g.fillStyle='#1e172666';g.beginPath();g.ellipse(6,1,10,2,0,0,PI*2);g.fill()
  g.scale(c.face,1)
  g.fillStyle='#342530';g.fillRect(-3,-38,6,40);g.fillRect(-5,-39,20,5)
  g.fillStyle='#a36033';g.fillRect(-2,-37,3,37);g.fillRect(-4,-38,18,2)
  g.fillStyle='#ffd386';g.fillRect(-3,-39,17,1.5)
  g.translate(10,-35);g.rotate(sin(t*1.5+x)*.044)
  g.fillStyle='#282134';g.fillRect(-1,0,2,6);g.fillRect(-5,5,10,14);g.fillRect(-6,7,12,2)
  g.fillStyle=lit?'#ffa52c':'#87a2ab';g.fillRect(-3,9,6,8)
  g.fillStyle=lit?'#fffac8':'#c6def1';g.fillRect(-2,10,lit?4:1,6)
  if(lit){
   g.globalCompositeOperation='lighter'
   shine(g,0,12,44,'255,139,48',.77+sin(t*6)*.06)
   shine(g,0,12,12,'255,201,90',.91)
  }
  g.restore()
 }
 // The foot of the wall shares the lake's fronds. Each stand is rooted
 // in the painted bank and turns in the draft coming off the cascade.
 const bankLeaves=[
  [12,20,51,62,22,11,13,0],[32,30,38,109,43,11,15,1],
  [20,30,40,7,31,8,17,3],[48,86,27,166,51,12,14,2],
  [70,82,65,126,92,7,12,0],[15,31,67,72,75,8,16,3],
  [27,7,87,-22,62,8,14,1],[44,62,87,105,110,7,12,0]
 ]
 function bank(g,s,t,cam){
  if(cam<Weepingstair.H-665)return
  const f=art.fronds??=LakeFerns.stand(bankLeaves)
  g.drawImage(LakeFerns.render(f,s,t,false),Weepingstair.WEST,Weepingstair.H-90,165,90)
 }
 function landscape(g,s,v,a,cam){
  const {lamps,camps}=Weepingstair
  const t=s.calm?0:a.clock
  const refined=RoomArt.refined(s)
  g.save();g.translate(0,-cam)
  g.imageSmoothingEnabled=false
  if(!refined&&!art.face)prepare()
  gorge()
  art.gorge.draw(g,t,cam,refined||!art.face?null:(c,time,y)=>original(c,time,y,s))
  bank(g,s,t,cam)
  // The pulses belong to the climb, whichever painting is behind them.
  if(Weepingstair.ground)(moving??=MountainMoving.make(Weepingstair,GraniteArt.stone)).behind(g,t,cam,a,!refined&&!!art.face)
  air(g,t,cam,a)
  lines(g,t,cam,a)
  for(const c of lamps)if(c.y>cam-10&&c.y<cam+610)lamp(g,c,camps.indexOf(c)<=a.rest,t)
  g.restore()
 }
 function original(g,t,cam,s){
  const FACE=300,POOL=1800
  if(cam<FACE+30)crown(g,t)
  if(art.face&&cam<POOL+36)panel(g,'face',FACE,cam,30)
  if(art.billows&&cam<FACE+467)g.drawImage(art.clouds??=fogbank(),0,FACE-85)
  if(cam<FACE+147){
   g.save()
   shine(g,173,FACE-8,104,'219,237,255',.79,54)
   shine(g,315,FACE-12,65,'210,249,255',.27,43)
   g.restore()
  }
  if(art.pool&&cam+540>=POOL)panel(g,'pool',POOL,cam,36)
  g.save();g.translate(0,FACE)
  GraniteWater.paint(g,cam-FACE,t,s.calm)
  g.restore()
  if(abs(cam+270-POOL)<380){
   g.save()
   shine(g,162,POOL+18,112,'211,239,255',.91,95)
   shine(g,174+sin(t*2)*12,POOL+21,97,'241,250,255',.6,46)
   g.restore()
  }
 }
 function butterfly(g,b,t){
  if(b.age>3)return
  const u=max(0,b.age),dir=b.i%2?1:-1
  const x=b.x+dir*(u*71+11*sin(u*6)),y=b.y-12-49*u+sin(9*u)*6
  const flap=2+2*sin(t*22+b.i*7)
  g.save();g.translate(x,y);g.globalAlpha=clamp(3-u)
  g.fillStyle='#441e26';g.fillRect(-flap-1,-3,2*flap+2,4)
  g.fillStyle=b.i%2?'#ffd750':'#ff8032';g.fillRect(-flap,-3,flap*2,3);g.fillRect(-2,0,4,2)
  g.fillStyle='#210f20';g.fillRect(-.75,-2.5,1.5,5)
  g.restore()
 }
 // A pair of white-throated swifts leaves the crag as the pack clears
 // the spruce. A few strokes, then long, banking glides into the valley.
 function swifts(g,t){
  if(t==null||t>3.7)return
  for(let i=0;i<2;i++){
   const u=(t-i*.36)/3.3
   if(u<0||u>1)continue
   const x=Weepingstair.WEST+260-339*u+86*sin(u*5),y=876-283*u-36*i+51*sin(u*6)
   const beat=u<.27||u>.7?sin(u*111+i):.26
   const reach=13+5*beat
   g.save();g.translate(x,y);g.rotate(.4+.44*cos(6*u));g.scale(1-u*.65,1-u*.65)
   g.globalAlpha=clamp(u*15)*clamp(7*(1-u))
   g.fillStyle='#1c243c'
   g.beginPath()
   for(const [a,b] of [[-9,0],[-4,-2],[1,-5],[reach,-5-beat*10],[5,-1],[8,1],[11,0],[8,4],[4,2],[reach,10+beat*7],[0,6],[-4,2]])g.lineTo(a,b)
   g.fill();g.fillStyle='#f8ebd0';g.fillRect(-6,0,5,1.5);g.restore()
  }
 }
 function actors(g,s,v,a,cam){
  const t=a.clock
  const ground=Weepingstair.surface(a.x,a.y-3,a.y+132)
  if(ground!=null){
   const height=max(0,ground-a.y)
   g.save();g.globalAlpha=.54*clamp(1-height/130)
   g.fillStyle='#241a2e';g.beginPath();g.ellipse(a.x+4,ground-1,16,3.3,0,0,2*PI);g.fill();g.restore()
  }
  for(const w of wakes){
   g.save();g.globalAlpha=(.8-w.age)
   g.strokeStyle='#dfffff';g.lineWidth=1.5
   g.beginPath();g.ellipse(w.x,w.y,56*w.age,9*w.age,0,0,PI*2);g.stroke();g.restore()
  }
  troutLeap(g,t)
  if(!s.calm)swifts(g,swiftAge)
  if(a.mode==='hang'||a.mode==='pull'||a.mode==='wall'){
   g.save()
   shine(g,a.x+7,a.y-14,25,'16,15,32',.65,26)
   g.restore()
  }
  GraniteClimber.draw(g,a,a.pose)
  if(a.wet&&RoomArt.refined(s))GraniteArt.spray(g,s.calm?0:t,cam,a)
  g.save()
  for(const b of bits){
   g.globalAlpha=clamp((b.life-b.age)*6)
   g.fillStyle=b.c;g.fillRect(b.x,b.y,b.w,b.w*.85)
  }
  g.restore()
  if(!s.calm)for(const b of butterflies)if(b.y>cam-12&&b.y<cam+720)butterfly(g,b,t)
 }
 return {lines,air,lamp,begin,advance,landscape,actors,prepare,warm,get interest(){return interest},drop,ready:()=>!!art.gorge||files.every(f=>art[f])}
})()
