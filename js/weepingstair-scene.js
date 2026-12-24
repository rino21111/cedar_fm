// A continuous granite face between Cedar Falls and Blue Tarn. Work in the
// same coordinates as the collision lines, including the moving water.
window.WeepingstairScene=(()=>{
 'use strict'
 const {sin,cos,PI,max,min,abs}=Math
 const {clamp,mix,at}=Climb
 const {seed,shine}=ClimbPaint
 const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c}
 const files=['face','pool','billows']
 let art={},loading,interest,fishAge,swiftAge,bits=[],wakes=[],butterflies=[]
 function prepare(){
  if(loading)return loading
  const visit=art
  loading=Promise.all(files.map(n=>SceneRaster.loadImage(new Image(),(n==='billows'?'windward-':'granite-')+n+'.webp'))).then(images=>{
   if(visit!==art)return false
   files.forEach((n,i)=>art[n]=images[i])
   return true
  }).catch(()=>{if(visit===art)drop();return false})
  return loading
 }
 function drop(){art={};loading=null;bits=[];wakes=[];interest=null;butterflies=[]}
 function begin(){
  prepare()
  bits=[];wakes=[];interest=null;fishAge=swiftAge=null
  butterflies=[[444,541],[494,539],[758,740],[706,407],[554,139]].map(([x,y],i)=>({
   x,y:y+Weepingstair.FACE+(i<2?1500:0),age:-1,i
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
  const pool=Weepingstair.POOL
  interest=null
  for(const b of bits){b.age+=dt;b.dy+=460*dt;b.x+=b.dx*dt;b.y+=b.dy*dt}
  bits=bits.filter(b=>b.age<b.life)
  for(const w of wakes)w.age+=dt
  wakes=wakes.filter(w=>w.age<.8)
  // Startle one trout at the first crossing, not at every jump.
  if(fishAge==null&&a.mode!=='tug'&&a.y>pool+1000&&a.x>180&&a.x<590){
   fishAge=0;Climb.encounter(s,461);ripple(459,pool+1344)
  }
  if(fishAge!=null&&fishAge<.87){
   fishAge+=dt
   const u=fishAge/.87
   if(u<1)interest={x:459-177*u,y:pool+1344-4*u*(1-u)*56,angle:Math.atan2(224*(1-2*u),177)}
   else ripple(282,pool+1344)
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
   if(e.type==='grab'||e.type==='kick'||e.type==='wall')chips(e.x,e.y,6,a.wet)
   if(e.type==='land'||e.type==='jump')chips(e.x,e.y,5,e.y>pool+1190||a.wet)
  }
  WindwardClimber.advance(dt,s,a)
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
 // Each flake is a piece of warm granite with a triangular shadow
 // underneath, tapering to a hairline fracture at each end.
 function seam(p,i){
  const c=canvas(p.r-p.l+10,56),g=c.getContext('2d')
  g.translate(5-p.l,22-p.path[0][1])
  const s=p.l,r=p.r,j=i*257
  const line=x=>Math.round(at(p,x))
  g.save()
  g.beginPath()
  for(let x=s;x<=r;x+=2)g.lineTo(x,line(x)-seed(x+j)*2)
  for(let x=r,k=0;x>s;k++){
   const v=j+k,n=max(s,x-12-Math.round(seed(v)*24)),h=7+seed(v+14)*7
   g.lineTo(x,line(x)+(k?h*.48:0))
   g.lineTo(mix(x,n,.28),line(x)+h*.8)
   g.lineTo(mix(x,n,.78),line(n)+h)
   g.lineTo(n,line(n)+(n===s?1:h*.54))
   x=n
  }
  g.closePath()
  g.save();g.translate(1,2)
  g.strokeStyle='#151c368f';g.lineWidth=4;g.stroke()
  g.restore()
  g.clip()
  for(let x=s;x<r;x+=2){
   const k=x+j,y=line(x)
   const t=389+(j%42)+x-s
   g.drawImage(art.face,t,1446-(x-s)*.06,2,20,x,y-1,2,20)
   g.fillStyle='#2b223e92';g.fillRect(x,y+4,2,13)
   const n=seed(k+54)
   g.fillStyle=n<.1?'#d9a971':n>.71?'#fed787':'#fff1c3'
   g.fillRect(x,y-2,2.1,n>.8?6:4)
   if(n<.08){g.fillStyle='#393246';g.fillRect(x,y+2,2,3)}
  }
  g.restore()
  return c
 }
 function lamp(g,c,lit,t){
  const x=c.x-36*c.face,y=Weepingstair.surface(x,c.y-34,c.y+34)??c.y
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
  g.drawImage(LakeFerns.render(f,s,t,false),0,Weepingstair.H-90,165,90)
 }
 // A small chip on the worn corners catches the light. Leave the
 // middle of each shelf quiet enough to read a planted boot.
 function footing(g,p,i){
  if(i<4)return
  const snap=SceneRaster.snap
  for(const side of [-1,1]){
   const end=side===1?p.l:p.r
   const start=end+side*(7+21*seed(i+side*43))
   for(let k=0;k<3;k++){
    const v=91*i+5*k+side,x=snap(start+side*(k*4+6*seed(v)))
    const y=snap(at(p,x)+seed(v+1)*2),w=(3+Math.round(5*seed(v+5)))*.75
    g.fillStyle='#57364085';g.fillRect(x,y+.75,w,1.5)
    g.fillStyle='#e2b178';g.fillRect(x+.75,y,w,.75)
    g.fillStyle='#fff0c3';g.fillRect(x-.75,y-.75,w*.75,1.5)
   }
  }
 }
 // A handful of lupines among the flowers behind the trail. Each spike
 // has its own profile. The wind reaches the top, leaving the roots still.
 const clumps=[[26,2991,41],[882,2885,32],[745,2657,28],
  [522,2326,32],[505,2006,28],[827,1696,29],[845,1013,39],[598,427,31]]
 function lupines(g,cam,t,still){
  const F=SceneRaster.scale,round=Math.round
  g.save();g.resetTransform()
  for(const [x,y,h] of clumps){
   if(y<cam||y>cam+600)continue
   const X=round(x*F),Y=round((y-cam)*F)
   for(let i=0;i<3;i++){
    const id=3*x+i,height=round(h*F*(i===1?1:.42+seed(id)*.5))
    const sway=still?0:sin(t*2+x+i*.7)+.5*sin(t*3.7+y)
    const lean=i*3-5+sway*2
    const base=X+i*10-10,j=Y-round(5*seed(id+71))
    for(let d=0;d<height;d+=2){
     const u=d/height,a=base+round(lean*u*u),b=j-d
     g.fillStyle='#516137';g.fillRect(a,b,2,2)
     if(u<.28){
      g.fillStyle=d%4?'#97ac31':'#5b812a';g.fillRect(a-(d%4?4:0),b,4,2)
     }else{
      const r=u<.71?3:u<.84?2:1,bud=a+(d%4?-r:0)
      g.fillStyle='#56477d';g.fillRect(a-r,b,r*2+1,3)
      g.fillStyle=i%2?'#9673c4':'#ac78bb';g.fillRect(bud,b,r+1,2)
      if(seed(id+d)>.4){g.fillStyle=u<.72?'#dfa6df':'#ffe3e9';g.fillRect(bud-1,b,2,2)}
     }
    }
   }
  }
  g.restore()
 }
 function landscape(g,s,v,a,cam){
  const {FACE,POOL,seams,lamps,camps}=Weepingstair
  const t=s.calm?0:a.clock
  const refined=RoomArt.refined(s)
  g.save();g.translate(0,-cam)
  g.imageSmoothingEnabled=false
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
  if(refined){
   bank(g,s,t,cam)
   lupines(g,cam,t,s.calm)
   for(const [i,p] of Weepingstair.paths.entries()){
    const y=p.path[0][1]
    if(y>cam-35&&y<cam+580)footing(g,p,i)
   }
  }
  art.flakes??=[]
  for(const [i,p] of seams.entries()){
   const y=p.path[0][1]
   if(y>cam-35&&y<cam+570)g.drawImage(art.flakes[i]??=seam(p,i),p.l-5,y-22)
  }
  for(const c of lamps)if(c.y>cam-10&&c.y<cam+610)lamp(g,c,camps.indexOf(c)<=a.rest,t)
  g.restore()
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
   const x=260-339*u+86*sin(u*5),y=876-283*u-36*i+51*sin(u*6)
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
  g.save()
  for(const b of bits){
   g.globalAlpha=clamp((b.life-b.age)*6)
   g.fillStyle=b.c;g.fillRect(b.x,b.y,b.w,b.w*.85)
  }
  g.restore()
  if(!s.calm)for(const b of butterflies)if(b.y>cam-12&&b.y<cam+720)butterfly(g,b,t)
 }
 return {begin,advance,landscape,actors,prepare,get interest(){return interest},drop,ready:()=>files.every(f=>art[f])}
})()
