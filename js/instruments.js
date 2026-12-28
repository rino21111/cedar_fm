/* Cedar FM · the same Eurorack case appears in the room and at the desk.
   The wooden rails, window, keyboard and lamplight are the original artwork. */
;(()=>{
 'use strict'
 const {fraction,value,display,label,rect}=RackArt
 const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n))
 const keys='awsedftgyhujkolp;'
 const pitch=n=>['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'][n%12]+(Math.floor(n/12)-1)
 function make(tall,addons=[],refined=false){
  const D=RackArt.layout(tall,addons)
  D.refined=refined
  D.w=tall?911:1672;D.h=(tall?1932:941)+D.extra
  D.image=deskImages[+tall]
  D.front=tall?[39,84,128,171,212,252,293,331,370,409,448,484,522,559,597,636,673,709,744,780,815,849,875]:
   [376,421,469,516,562,607,651,696,740,783,826,870,914,958,1001,1044,1087,1130,1173,1216,1258,1297,1332]
  const blacks=tall?[93,138,217,260,300,372,413,482,522,562,628,667,735,771,807]:
   [435,485,569,613,658,738,785,865,908,952,1030,1075,1161,1207,1249]
  D.piano=[]
  D.whiteMask=new Path2D()
  D.whiteMask.rect(0,0,D.w,D.h)
  let j=0
  const top=(tall?1577:710)+D.extra,base=(tall?1675:785)+D.extra,end=(tall?1726:847)+D.extra
  for(let i=0;i<22;i++){
   const midi=48+[0,2,4,5,7,9,11][i%7]+12*Math.floor(i/7)
   const a=D.front[i],b=D.front[i+1],dx=(D.w/2-a)*(tall?.087:.094)
   function add(note,x,y,l,r,offset,bottom,black){
    const path=new Path2D()
    path.moveTo(l+offset,top);path.lineTo(r+offset,top);path.lineTo(r,bottom);path.lineTo(l,bottom);path.closePath()
    const key={id:'key'+note,kind:'key',x,y,midi:note,w:r-l,h:black?base-top:end-base,black,path,name:pitch(note)}
    D.piano.push(key)
   }
   add(midi,(a+b)/2,(base+end)/2,a,b,dx,end,false)
   if(i<21&&[0,2,5,7,9].includes(midi%12)){
    const x=blacks[j++]
    add(midi+1,x,(base+top)/2,x-13,x+13,(D.w/2-x)*.044,base,true)
    D.whiteMask.addPath(D.piano.at(-1).path)
   }
  }
  D.piano.sort((a,b)=>Number(a.black)-Number(b.black))
  const buttons=tall?
   [['book','Patch book',748,1850,276,152],['push','Start or stop the sequence',270,1841,161,154],['cup','Sip coffee',108,1840,145,143]]:
   [['book','Patch book',1510,796,249,155],['push','Start or stop the sequence',266,790,126,147],['cup','Sip coffee',110,779,184,184]]
  D.hits.push(...buttons.map(([id,name,x,y,w,h])=>({id,name,x,y:y+D.extra,w,h,kind:'button'})),...D.piano)
  D.byId=Object.fromEntries(D.hits.map(o=>[o.id,o]))
  return D
 }
 const deskImages=[new Image(),new Image()]
 // Two large paintings. They wait until the first room is up.
 let asked=false
 function fetchDesk(now){
  if(asked){if(now===true)deskImages.forEach(SceneRaster.hurry);return}
  asked=true
  Promise.all(['desk.png','desk-tall.png'].map((name,i)=>SceneRaster.loadImage(deskImages[i],name,now!==true))).catch(()=>{asked=false})
 }
 let wide=make(false),tall=make(true)
 const pianoTest=document.createElement('canvas').getContext('2d')
 function locate(D,x,y,wire=false){
  let best,dist=Infinity
  for(const o of D.hits){
   if(wire&&o.kind!=='jack')continue
   if(o.kind==='key'){
    if(pianoTest.isPointInPath(o.path,x,y))best=o
    continue
   }
   const dx=Math.abs(o.x-x),dy=Math.abs(o.y-y),d=Math.hypot(dx,dy)
   const pad=o.kind==='jack'?(wire?17:6):3
   if(dx>o.w/2+pad||dy>o.h/2+pad)continue
   if(d<dist){dist=d;best=o}
  }
  return best
 }
 function bookCover(g,D){
  const button=D.byId.book
  g.save();g.translate(button.x,button.y);g.rotate(-.041);g.transform(1,0,.18,1,0,0)
  if(D.tall)g.scale(1.12,1.09)
  rect(g,-121,-68,243,143,'#301b18')
  rect(g,-115,-61,234,131,'#d99758')
  rect(g,-117,-62,236,130,'#f6d392')
  rect(g,-121,-74,241,136,'#3a2521')
  rect(g,-117,-70,233,128,'#f7d496')
  rect(g,-115,-70,24,128,'#8f3221')
  rect(g,-108,-70,3,128,'#d36035')
  for(let i=0;i<6;i++){
   rect(g,-121,-61+20*i,19,5,'#4c2821');rect(g,-122,-62+20*i,17,3,'#ffc676')
  }
  const ink='#422a25'
  label(g,'PATCH',12,-44,30,ink)
  label(g,'BOOK',12,-14,30,ink)
  rect(g,-69,6,161,2,'#985031')
  for(let i=0;i<80;i++){
   const a=6+Math.floor(26*(1-Math.abs(i-27)/20)),h=Math.max(5,a,30-Math.abs(i-54))
   rect(g,-69+i*2,47-h,2,h,'#35504a')
  }
  rect(g,-13,35,3,12,'#f7d496')
  if(D.refined){
   // Bind the old two-color mountain cover with a cloth hinge.
   const {box,oval,dot}=SceneRaster.pens(g)
   const p=SceneRaster.shape(g)(0,0)
   box(-90,-67,3,121,'#c07a42')
   for(let i=0;i<6;i++){
    const y=-61+i*20
    oval(-102,y,5,5,'#521e1b');dot(-105,y+4,'#d68844',6)
    box(-119,y-2,19,4,'#804825')
    box(-117,y-2,15,2,'#ffdb74')
   }
   box(-112,65,208,2,'#db9150')
   p('#d5924c',90,57,116,34,116,57)
   p('#fff5bb',88,56,114,33,91,34)
  }
  g.restore()
 }
 function base(D){
  if(D.plate)return D.plate
  const pic=document.createElement('canvas')
  pic.width=D.w*2;pic.height=D.h*2
  const c=pic.getContext('2d')
  c.scale(2,2);c.imageSmoothingEnabled=false
  if(D.tall){
   const img=D.image
   c.drawImage(img,0,267,911,95,0,0,911,95)
   c.drawImage(img,0,560,911,36,0,54,911,37)
   for(const y of new Set([90,D.extra>369?459:90,...D.strips.slice(0,4).map(row=>row[1])])){
    c.drawImage(img,0,605,34,223,0,y,34,341);c.drawImage(img,877,605,34,223,878,y,33,341)
    c.drawImage(img,0,833,911,29,0,y+341,911,29)
   }
   c.drawImage(img,0,1204,911,219,0,1541+D.extra,911,207)
   c.drawImage(img,0,1447,911,218,0,1748+D.extra,911,184)
  }else if(D.extra){
   const img=D.image
   // Insert a rail behind the original case. The lamp, the keyboard and
   // the headphones stay on the desk, clear of the new controls.
   c.drawImage(img,0,D.extra)
   for(let x=0;x<330;x+=82)c.drawImage(img,246,1,82,87,x,0,82,D.extra)
   c.drawImage(img,1436,0,236,91,1436,0,236,91)
   c.drawImage(img,1436,143,236,41,1436,91,236,D.extra+54)
   c.drawImage(img,328,0,1108,407,328,0,1108,403)
   // The upper cheek borrows the unlit timber opposite the brass lamp.
   // Leave the actual lamp and its light pool on the original lower rail.
   c.save();c.translate(1760,0);c.scale(-1,1)
   c.drawImage(img,1408,129,24,258,1408,128,24,255);c.restore()
   c.drawImage(img,1435,90,237,48,1435,90,237,48)
  }else c.drawImage(D.image,0,0)
  // Keep the desk, piano and timber on the same grid as the room. The
  // lettering and controls are a separate pass so the rack stays readable.
  const w=D.tall?SceneRaster.height:SceneRaster.width
  const wood=SceneRaster.prepare(pic,w,Math.round(w*D.h/D.w))
  c.drawImage(wood,0,0,D.w,D.h)
  RackArt.plateArt(c,D)
  bookCover(c,D)
  return D.plate=pic
 }
 // Boards take on the light of the column they meet, row by row.
 function match(D,raw,edge){
  const g=raw.getContext('2d'),wide=raw.width,seam=651+(D.extra||0),near=document.createElement('canvas')
  near.width=6;near.height=D.h
  const n=near.getContext('2d',{willReadFrequently:true})
  n.drawImage(base(D),edge*2,0,12,D.h*2,0,0,6,D.h)
  let to,pix
  try{to=n.getImageData(0,0,6,D.h).data;pix=g.getImageData(0,0,wide,D.h)}
  catch(e){
   // Opened straight from a folder, the boards keep their own light.
   if(e.name==='SecurityError')return
   throw e
  }
  const from=pix.data
  const mean=(data,w,y,k,n=w)=>{let v=0;for(let x=0;x<n;x++)v+=data[(y*w+x)*4+k];return v/n}
  const reach=Math.min(24,wide)
  const rows=[0,1,2].map(k=>Array.from({length:D.h},(_,y)=>[mean(to,6,y,k),mean(from,wide,y,k,reach)]))
  for(let y=0;y<D.h;y++){
   const wall=y<seam,low=wall?150+(D.extra||0):seam,high=wall?seam-8:D.h
   const at=Math.max(low+14,Math.min(high-15,y))
   const gain=rows.map(row=>{
    let a=1,b=1
    for(let i=at-14;i<=at+14;i++){a+=row[i][0];b+=row[i][1]}
    return Math.max(.5,Math.min(2,a/b))
   })
   for(let x=0;x<wide;x++)for(let k=0;k<3;k++)from[(y*wide+x)*4+k]*=gain[k]
  }
  g.putImageData(pix,0,0)
 }
 // A very wide window sees past the painting. Carry its own boards and desk
 // on, using the clear timber under the headphones and beside the paper.
 // `edge` is the column it meets.
 function timber(D,wide,edge){
  const lift=D.extra||0,seam=651,board=117,run=140
  const raw=document.createElement('canvas')
  raw.width=wide;raw.height=D.h
  const g=raw.getContext('2d');g.imageSmoothingEnabled=false
  const take=(x,y,w,h,to,at,flip)=>{
   g.save();g.translate(to,flip?at+h:at);if(flip)g.scale(1,-1)
   g.drawImage(D.image,x,y,w,h,0,0,w,h);g.restore()
  }
  for(let x=0;x<wide;x+=board){
   for(let y=seam+lift-90,i=0;y>-84;y-=84,i++)take(1533,561,board,84,x,y,i%2)
   take(1533,seam-6,board,6,x,seam+lift-6)
  }
  // The grain runs along the desk, so every other length is turned over
  // to meet the last one.
  for(let x=0,i=0;x<wide;x+=run,i++){
   g.save();g.translate(i%2?x:x+run,0);if(i%2===0)g.scale(-1,1)
   take(1532,seam,run,82,0,seam+lift)
   take(1532,seam+12,run,70,0,seam+lift+82,true)
   take(1532,seam+221,run,69,0,seam+lift+152,true)
   take(1532,seam+221,run,69,0,seam+lift+221)
   g.restore()
  }
  match(D,raw,edge)
  const c=document.createElement('canvas');c.width=wide*2;c.height=D.h*2
  const pen=c.getContext('2d');pen.imageSmoothingEnabled=false
  const w=Math.max(1,Math.round(SceneRaster.width*wide/D.w))
  pen.drawImage(SceneRaster.prepare(raw,w,Math.round(SceneRaster.width*D.h/D.w)),0,0,c.width,c.height)
  return c
 }
function viewOutside(c,D,sky,t){
 const day=sky.minute>=325&&sky.minute<1110
 if(!day&&!sky.rain)return
 c.save()
 const tall=D.tall
 c.beginPath()
 if(tall)c.rect(236,0,621,54)
 else {c.rect(427,0,965,88);c.rect(1442,0,230,88)}
 c.clip()
 const valley=Scene.art('deck')
 if(day&&valley){
  c.imageSmoothingEnabled=false
  if(!D.sky){
   const strip=document.createElement('canvas')
   strip.width=tall?450:1046;strip.height=tall?38:75
   strip.getContext('2d').drawImage(valley,tall?-655:-425,tall?-72:-95)
   const ratio=(tall?SceneRaster.height:SceneRaster.width)/D.w
   D.sky=SceneRaster.prepare(strip,Math.round((tall?640:1248)*ratio),Math.round((tall?54:90)*ratio))
  }
  if(tall)c.drawImage(D.sky,221,0,640,54)
  else c.drawImage(D.sky,426,0,1248,90)
  if(sky.minute<510||sky.minute>1020){c.fillStyle='#ff80232b';c.fillRect(0,0,D.w,380)}
  c.fillStyle='#0c1a3832';c.fillRect(0,0,D.w,380)
 }
 if(sky.rain>.01){
  c.fillStyle='rgba(21,42,68,'+sky.rain*.36+')';c.fillRect(0,0,D.w,380)
  c.fillStyle='#bce2ff9a'
  for(let i=1;i<sky.rain*153;i++){
   const y=(i*23+t*(300+(i%7)*27))%380
   c.fillRect(Math.round((i*317)%D.w-y*.04),Math.round(y),2,5+i%8)
  }
 }
 c.restore()
}
 document.fonts.ready.then(()=>{wide.plate=tall.plate=null})
 function monitor(){
  return {data:new Float32Array(256),sounding:new Set(),steps:[],step:-1,bar:0,edited:0,edit:false,selected:-1,hover:'',start:'',readout:'',note:'',muted:false,peak:-50}
 }
 function sample(u,s,run){
  const rack=Sound.rack
  const playhead=run&&rack?rack.position():0
  u.step=run?Math.floor(playhead)%16:-1
  if(!u.edit&&run)u.bar=Math.floor(playhead/16)%s.bars
  u.sounding.clear()
  u.steps.fill(null)
  for(const [k,m,d] of s.notes){
   if(run&&k<=playhead&&k+d>playhead)u.sounding.add(m)
   const i=Math.floor(k+.18)-u.bar*16
   if(i>=0&&i<16)u.steps[i]=pitch(m)
  }
  rack?.wave(u.data)
  u.peak=rack?.peak()??-100
 }
 function lightKeys(g,D,state,u){
  g.save()
  g.clip(D.whiteMask,'evenodd')
  let whites=true
  for(const k of D.piano){
   if(k.black&&whites){g.restore();whites=false}
   const midi=k.midi+12*state.octave
   const manual=u.down?.has(midi)
   // Brass dots pick out the five notes of the tenor's home scale.
   if([2,4,6,9,11].includes(midi%12)){
    const y=k.y+k.h/2-18
    rect(g,k.x-3,y,7,7,k.black?'#ffe5a3':'#99542a')
    rect(g,k.x-2,y,5,2,'#ffd687')
   }
   if(!manual&&!u.sounding.has(midi))continue
   g.fillStyle=manual?'#23ad94aa':'#ef772997'
   g.fill(k.path)
   const y=k.y+k.h/2
   if(D.refined){
    // A lowered front lip and the thin groove exposed on its left
    // belong to the same key as the hit path, including portrait.
    g.save();g.clip(k.path)
    rect(g,k.x-k.w/2,y-8,k.w,8,manual?'#126352':'#a35124')
    rect(g,k.x-k.w/2,y-10,k.w,3,manual?'#b5ffd7':'#fff4ac')
    rect(g,k.x-k.w/2,y-36,4,34,'#20111c62')
    g.restore()
   }
   rect(g,k.x-9,y-14,17,6,manual?'#6fffdd':'#fff1a2')
  }
  if(whites)g.restore()
 }
 // Work in the painting's native coordinates. The two rows sit inside
 // its existing walnut rails, above the original cable loops and keys.
 // The lower case projects a little further forward on the desk.
 window.paintMusicDesk=(img,links,modules)=>{
  const paper=document.createElement('canvas')
  paper.width=img.width;paper.height=img.height
  const g=paper.getContext('2d'),night=img.key==='music'
  g.drawImage(img,0,0)
  g.save();g.scale(img.width/1672,img.height/941)
  const ink='#210f16',steel='#494051',sage='#415958',ivory='#dbbc92'
  const disk=(x,y,r,color)=>{
   g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=color;g.fill()
  }
  // The rack is only 158 pixels across in the room. Use the printed
  // registration marks and screw heads for the panel rhythm at this size.
  const grain=i=>Math.abs(Math.sin(i*83.37+13.11)*6391)%1
  function metal(x,y,w,h){
   for(let i=0;i<w*1.15;i++){
    const u=x+2+Math.floor((w-6)*grain(i+x)),v=y+2+Math.floor((h-4)*grain(i+y+8))
    rect(g,u,v,i%5?1:3,1,i%3?'#1a0f242e':'#fff4ae4a')
   }
  }
  function bank(xs,colors,y,h){
   for(let j=0;j<colors.length;j++){
    const x=xs[j],w=xs[j+1]-x
    rect(g,x,y,w,h,ink)
    rect(g,x+1,y+1,w-2,h-2,colors[j])
    rect(g,x+2,y+2,w-4,1,'#fff8caac')
    rect(g,x+2,y+3,1,h-5,'#ffce8545')
    rect(g,x+3,y+6,w-6,1,'#3416247a')
    rect(g,x+w-3,y+1,2,h-2,'#36193253')
    const tone=g.createLinearGradient(x,y,x+5,y+h)
    tone.addColorStop(0,'#ffe2ae30');tone.addColorStop(.36,'#ffebc000')
    tone.addColorStop(.9,'#33173156');tone.addColorStop(1,'#190a1aae')
    rect(g,x,y,w,h,tone)
    metal(x,y,w,h)
    const print=[steel,sage,'#94442f','#984632'].includes(colors[j])?'#f1cb8dba':'#461921c9'
    for(const a of [x+3,x+w-5]){
     rect(g,a,y+3,2,2,ink);rect(g,a,y+3,1,1,'#ffeba7')
    }
    for(let i=0;i<4;i++){
     const u=Math.floor(x+w*.5)-5+i*3
     rect(g,u,y+4,i===1?1:2,2,print)
    }
    rect(g,x+2,y+8,w-5,1,'#f6b6666a')
    rect(g,x+2,y+h-3,w-5,1,'#ffa85a40')
   }
  }
  bank([284,315,352,383,415,443,486],[ivory,'#cba676',steel,sage,ivory,'#984632'],248,48)
  bank([280,301,358,383,425,451,487],[steel,sage,'#cfa978',ivory,sage,steel],300,50)
  function dial(x,y,r=5){
   disk(x+1.6,y+3.2,r+.75,'#1b081d92')
   disk(x,y,r+.75,'#f6c58373')
   disk(x,y,r,'#130d17')
   disk(x-.7,y-.7,r-1.3,'#423539')
   disk(x-.2,y-.2,r-2.1,'#291e27')
   const a=grain(x+y)*3.16-1.58
   g.save();g.translate(x,y);g.rotate(a)
   rect(g,-.8,-r+1,1.6,r*.67,'#fff1c4')
   g.restore()
   rect(g,x-r*.61,y-r*.58,1.25,1.2,'#ffdd988c')
   rect(g,x-.6,y-r-2,1.2,1.4,'#f1c193bc')
  }
  for(const x of [292,306,322,333,344,360,374,391,406,451,464,477]){
   dial(x,267)
   const color=x<350?'#5d241fba':'#fad88a9a'
   rect(g,x-3,276,5,1,color);rect(g,x+3,276,1,1,color)
  }
  for(const x of [392,405,417,433,444,471])dial(x,331,4.4)
  dial(290,321,6)
  rect(g,420,261,19,11,ink);rect(g,422,263,15,6,'#226454')
  for(let i=0;i<4;i++)rect(g,423+3*i,264,2,4,'#163c34')
  rect(g,420,275,7,4,'#602422');rect(g,431,275,6,4,ink)
  rect(g,421,275,5,2,'#ef8856');rect(g,432,275,4,1,'#eda84a')
  rect(g,285,335,11,7,'#ce5634')
  rect(g,306,307,47,12,ink);rect(g,308,309,43,8,'#213331')
  for(let i=0;i<8;i++){
   const x=307+i%4*11,y=323+(i>>2)*10
   rect(g,x,y,9,8,ink)
   rect(g,x+.5,y+.5,7,5.5,i%3?'#e5b78c':'#a43e2e')
   rect(g,x+1,y+1,5,1.3,i%3?'#fffad0':'#f88839')
   rect(g,x+2,y+4,3,1,'#632d256f')
  }
  rect(g,362,326,16,12,ink);rect(g,367,326,5,9,'#e1b475')
  rect(g,455,319,28,24,'#211423');rect(g,457,321,24,17,'#0e2628')
  for(const x of [462,469,476])rect(g,x,322,1,14,'#497c6569')
  for(const y of [326,332])rect(g,458,y,22,1,'#497c6569')
  // Loose leads hang down over the lip of the lower rack. Their tails
  // disappear behind the keys or curve back onto the desktop.
  for(const x of [295,314,331,357,377,401,428,448,478]){
   disk(x,345,4,ink);disk(x,345,2,'#ad7139')
  }
  const socket={pitchA:290,fmA:300,a:309,pitchB:322,fmB:333,b:345,one:358,two:367,mix:377,
   filter:390,mod:399,filtered:409,amp:421,gain:429,amplified:437,echo:450,delay:478,
   pitch:365,gate:377,trigger:390,env:418,lfo:437,out:458}
  const boxes=window.Expansion?.installed({modules})||[]
  if(boxes.length){
   // Keep the narrow cabinet to the right of the cuckoo clock weights.
   const edge=315,scale=.835
   g.save();g.translate(edge,0);g.scale(scale,1);g.translate(-281,0)
   // The added row shares the lamp pool, contact shadow and wood grain.
   rect(g,285,196,201,52,'#1f122053')
   rect(g,281,194,207,54,'#32191a');rect(g,283,195,203,52,'#77402c')
   rect(g,285,195,199,2,'#eaa065');rect(g,284,243,201,4,'#4d281e')
   rect(g,285,199,199,43,'#26212a')
   for(let j=0;j<8;j++)rect(g,289,203+5*j,191,2,'#150f19')
   const faces={radio:steel,divider:'#94442f',field:sage,spring:'#d4a672'}
   boxes.forEach((id,i)=>{
    const x=285+i*50
    bank([x,x+50],[faces[id]],199,44)
    for(let j=0;j<3;j++)dial(x+9+j*16,216,4.5)
    if(id==='field'){
     rect(g,x+3,208,19,16,ink);rect(g,x+5,210,15,6,'#407660')
     rect(g,x+7,212,10,1,'#96ddb1');rect(g,x+5,218,14,3,'#dfb57c')
    }
    if(id==='radio'){rect(g,x+17,226,16,7,ink);rect(g,x+18,227,14,3,'#ffd17b')}
    const ids={field:['sampleGate','samplePitch','sample'],spring:['springIn','tank'],divider:['divideIn','sub','clockIn','pulse'],radio:['radioCv','radio']}[id]
    ids.forEach((k,j)=>socket[k]=edge+scale*(x+8+34*j/(ids.length-1)-281))
   })
   g.restore()
  }
  const row=k=>['pitch','gate','trigger','env','lfo','out'].includes(k)?308:['pitchA','fmA','a','pitchB','fmB','b','one','two','mix','filter','mod','filtered','amp','gain','amplified','echo','delay'].includes(k)?288:234
  for(const [name,x] of Object.entries(socket)){
   const y=row(name)
   disk(x+.8,y+1.4,4,'#35172bba')
   disk(x,y,3.6,'#dea457');disk(x,y,2.5,ink);rect(g,x-2,y-3,2,1,'#fff2bb')
  }
  g.lineCap='round'
  for(const [input,source] of Object.entries(links)){
   const a=socket[input],b=socket[source],y=row(input),v=row(source)
   if(a==null||b==null)continue
   // Bring the pitch leads in from above. Long cables spanning both
   // oscillators should clear the display instead of passing behind LEDs.
   const nearSteps=Math.min(a,b)<354
   const drop=input==='trigger'?-15:15+Math.min(nearSteps?3:15,Math.abs(a-b)*.18)
   const bend=h=>h+(nearSteps&&h===308?-10:drop)
   const color={audio:'#f6ad48',gate:'#ef5935',cv:'#46baa4'}[RackPatches.type(input)]
   for(const [dy,w,c] of [[2.5,4.2,'#17061b8e'],[.6,4,'#361a1e'],[0,2.75,color],[-.7,.85,'#fff2ac9c']]){
    g.beginPath();g.moveTo(a,y+dy)
    g.bezierCurveTo(a,bend(y)+dy,b,bend(v)+dy,b,v+dy)
    g.lineWidth=w;g.strokeStyle=c;g.stroke()
   }
   for(const [x,u] of [[a,y],[b,v]]){
    rect(g,x-2.2,u-2,4.4,4.5,ink)
    rect(g,x-1.4,u-1.5,2.8,3.5,color)
    rect(g,x-1.4,u-1.5,1.4,1.4,'#fff4cd')
   }
  }
  // Window spill across the bevels and the short, warm pool of light
  // from the brass lamp. Let the left and right cheeks keep their paint.
  g.save()
  g.beginPath();if(boxes.length)g.rect(315,194,173,54);g.rect(284,248,202,48);g.rect(280,300,207,50);g.clip()
  const wash=g.createLinearGradient(300,250,340,343)
  wash.addColorStop(0,night?'#19163366':'#ffe69a2e')
  wash.addColorStop(.55,night?'#17143168':'#32183233')
  wash.addColorStop(1,night?'#140f2c85':'#23122b46')
  rect(g,280,194,207,156,wash)
  const lamp=g.createRadialGradient(276,273,0,276,273,148)
  lamp.addColorStop(0,night?'#ff841592':'#ff93276b')
  lamp.addColorStop(.44,night?'#fc76273a':'#e37b2e25')
  lamp.addColorStop(1,'#d1461100')
  rect(g,280,194,207,156,lamp)
  g.restore()
  // The same cloth spine and mountains as the close-up, foreshortened
  // onto the notebook that's already lying on the desk.
  g.save();g.transform(1,0,-.43,1,505,366)
  rect(g,0,0,39,20,night?'#cc8e59':'#e8bb7f')
  rect(g,1,0,37,18,night?'#e9b374':'#ffe0a0')
  metal(0,0,39,20)
  rect(g,1,0,5,20,'#973b23')
  g.beginPath();g.moveTo(9,17);g.lineTo(17,9);g.lineTo(22,12)
  g.lineTo(29,7);g.lineTo(36,17);g.fillStyle='#374645';g.fill()
  disk(21,6,3,'#db6937')
  rect(g,28,3,7,1,'#783a36');rect(g,28,5,5,1,'#783a36')
  rect(g,0,18,39,1,'#b57944');rect(g,2,19,34,1,'#ffdf8d')
  rect(g,27,19,4,3,'#b43522')
  g.restore();g.restore()
  return paper
 }
 // Share the rack's clock, VCA meter and output scope with the close-up.
 // One pixel here is one pixel on the 1280 × 720 room canvas.
 const deskMeter=monitor()
 window.paintDesk=(ctx,s)=>{
  if(s.source!=='desk'||!s.patch)return
  const u=deskMeter,run=!s.calm&&s.patch.step&&!!Sound.rack
  if(!run)u.bar=0
  sample(u,s.patch,run)
  ctx.save()
  ctx.scale(.75,.75)
  for(let i=0;i<16;i++){
   const x=236+2*i
   if(i===u.step)rect(ctx,x,237,2,3,'#ffcc52')
   else rect(ctx,x,238,1,2,u.steps[i]?'#89c899':'#497263')
  }
  if(s.patch.step)rect(ctx,220,258,5,2,'#ffad64')
  if(!s.calm){
   for(let j=0;j<4;j++)if(u.peak>[-48,-24,-12,-3][j])
    rect(ctx,324+2*j,202,1,3,j===3?'#f2aa61':'#98e4a7')
   // Trigger the miniature trace on a rising zero crossing so steady
   // notes hold still. A silent patch leaves a dim horizontal trace.
   let start=1,y=252
   while(start<112&&!(u.data[start-1]<0&&u.data[start]>=0))start++
   for(let j=0;j<17;j++){
    const next=252-Math.round(clamp(u.data[start+j*8]*14,-4,4))
    rect(ctx,351+j,Math.min(y,next),1,1+Math.abs(next-y),y===252&&next===252?'#458f79':'#6eddb3')
    y=next
   }
  }
  ctx.restore()
 }
 // The two switch positions share the same knurled retaining collar.
 // Lowering the red cap reveals a warm pilot light around the rim.
 const caps=[]
 function transport(g,push,on){
  const index=on?1:0
  if(!caps[index]){
   const tile=caps[index]=document.createElement('canvas')
   tile.width=82;tile.height=78
   const {oval,box,dot}=SceneRaster.pens(tile.getContext('2d'))
   // Keep the lowered cap over the original switch cutout. Otherwise
   // the old red top peeks out behind it when the sequence starts.
   const top=16+index*8
   oval(42,58,34,17,'#24101bcc')
   oval(41,53,33,17,'#22111a');oval(41,49,32,16,'#774529')
   for(let x=11;x<=71;x+=3)box(x,49+12*(1-((x-41)/30)**2),2,5,x<34?'#ed962e':'#35212a')
   oval(41,47,31,14,'#ffc96b');oval(41,47,29,13,'#512320')
   oval(41,47,27,12,on?'#ff9f29':'#20111b')
   if(on)oval(41,49,24,9,'#ffe17b')
   oval(41,44,23,11,'#631a1b')
   for(let i=0;i<45;i++){
    const d=i/22-1,lip=44+Math.round(Math.sqrt(1-d*d)*10)
    const c=i<3?'#540f19':i<8?'#cb2f18':i<14?'#ff7730':i<34?'#b52612':'#801419'
    box(19+i,top,1,lip-top,c)
   }
   oval(41,top,24,13,'#461222')
   oval(41,top,21,10,'#ff9e46')
   oval(41,top-2,20,9,on?'#ff6629':'#dc2911')
   oval(34,top-6,11,3,on?'#ffb548':'#ff662b')
   dot(29,top-8,'#fff6b4',10);dot(25,top-7,'#fff4bf',7)
  }
  g.drawImage(caps[index],push.x-41,push.y-57)
 }
 window.openSynth=function(host,state,api){
  fetchDesk(true)
  const addons=window.Expansion?.installed(api.state?.discover)||[]
  const refined=api.state?.musicArt==='refined'
  if(wide.addons.join()!==addons.join()||refined!==wide.refined){
   wide=make(false,addons,refined);tall=make(true,addons,refined)
  }
  const box=document.createElement('div')
  box.className='synth-desk'
  box.innerHTML='<div class="synth-frame" role="group" aria-label="Two rack synthesizer" tabindex="-1"><canvas aria-hidden="true"></canvas><span class="rack-status" role="status"></span></div>'
  host.append(box)
  const jam=api.state?.room==='music'&&!Spools.recording
  const loops=jam?CedarLoops.mount(host,'keys',api.state,api,{arm(){
   ui.edit=false;ui.selected=-1;releaseAll();refresh()
   CedarLoops.arm('keys')
  }}):null
  if(loops)box.style.bottom='calc(48px + env(safe-area-inset-bottom))'
  const detach=loops&&CedarLoops.onFinish('keys',releaseAll)
  const frame=box.firstElementChild,canvas=frame.firstElementChild,status=frame.lastElementChild
  const lens=document.createElement('button')
  lens.className='rack-lens'
  lens.innerHTML='<svg width="19" height="19" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><circle cx="8" cy="8" r="6"/><path d="M13 13l5 5M5 8h6"/><path d="M8 5v6"/></svg>'
  box.append(lens)
  if(jam&&api.playHere){
   const room=document.createElement('button')
   room.className='rack-room';room.type='button';room.textContent='Room'
   room.title='Play in the room'
   api.bindTap(room,()=>api.playHere('keys'))
   box.append(room)
  }
  const g=canvas.getContext('2d',{alpha:false})
  const ui=monitor(),history=[],held=new Map(),touch=new Map()
  let D,book,raf,stamp=0,expires=0,lastTurn=null,near=false,backdrop
  let dismissSounds,preview,selection=0,pendingClip
  function panTo(x,y){
   const w=box.clientWidth-frame.offsetWidth,h=box.clientHeight-frame.offsetHeight
   frame.style.left=Math.round(w>0?w/2:clamp(x,w,0))+'px'
   frame.style.top=Math.round(h>0?h/2:clamp(y,h,0))+'px'
  }
  lens.onclick=()=>{
   releaseAll();cancelWire();near=!near;resize()
   frame.focus({preventScroll:true})
  }
  const get=k=>k==='tempo'?state.tempo:state.params[k]
  const active=()=>document.activeElement?.dataset?.id
  const notify=(msg,ms=1300)=>{
   ui.readout=msg;expires=performance.now()+ms;status.textContent=msg
  }
  function sync(){Sound.rack?.sync(state,true)}
  function snapshot(){
   const {slots,chord,...data}=state
   return {...data,params:{...data.params},links:{...data.links}}
  }
  function remember(prev=snapshot()){
   history.push(prev)
   if(history.length>40)history.shift()
  }
  function finish(){
   sync();api.save();refresh()
  }
  function resetUI(){
   ui.edit=false;ui.selected=-1;ui.bar=0;cancelWire()
  }
  function replace(next,play=false){
   cancelSample();releaseAll();resetUI()
   Object.assign(state,next,{revision:state.revision+1,step:play})
   finish();closeBook()
  }
  function load(index,play=false){
   remember()
   replace(RackPatches.factory(index),play)
  }
  function insert(id,play=false){
   const data=window.Expansion?.patch(id,api.state)
   if(!data)return
   remember();replace(data,play)
  }
  function blank(){
   remember()
   replace({...RackPatches.factory(),notes:[],bars:1,title:'My sequence',song:-1,tempo:state.tempo})
   ui.edit=true;ui.selected=0
  }
  function undo(){
   cancelSample()
   const prev=history.pop()
   if(!prev){notify('No changes');return}
   const run=state.step
   if(prev.revision!==state.revision||prev.song!==state.song){
    replace(prev,prev.step)
   }else{
    Object.assign(state,prev,{step:run})
    finish()
   }
   api.fx('click',.34);notify('Undone',800)
  }
  function closeBook(){
   if(!book)return
   box.inert=false
   if(loops)loops.root.hidden=false
   book.destroy();book=null
   frame.focus({preventScroll:true});ui.hover=''
  }
  function openBook(){
   releaseAll();cancelWire()
   box.inert=true
   if(loops){CedarLoops.cancel('keys');loops.root.hidden=true}
   api.fx('page',.72)
   book=openPatchBook(host,state,{
    inserts:window.Expansion?.sheets(api.state)||[],insert,
    close:closeBook,play:i=>load(i,true),load:i=>load(i,false),fx:api.fx,
    saveSlot(i){state.slots[i]=snapshot();api.save();api.fx('click',.35)},
    recall(i){
     if(!state.slots[i])return
     remember();const patch=RackPatches.restore(state.slots[i])
     replace(patch,patch.step)
    },
    blank,reset:()=>state.insert?insert(state.insert):load(state.song>=0?state.song:0)
   })
  }
  function silenceTest(){
   if(!preview)return
   clearTimeout(preview);preview=null
   Sound.rack?.off('sample-test')
  }
  function cancelSample(){
   selection++;pendingClip=null;lastTurn=null;silenceTest()
  }
  function chooseSample(id){
   cancelSample()
   const sound=CedarSounds.find(id)
   if(!sound)return
   if(id!==state.params.clip){
    remember()
    // Each new sound starts with the whole cut. The direction switch,
    // pitch and any hand-wired modulation stay where the player left them.
    Object.assign(state.params,{clip:id,start:0,length:1})
    finish()
   }
   notify(sound.name,2200)
  }
  async function nextSample(step){
   const list=CedarSounds.list()
   if(!list.length)return
   const n=list.findIndex(c=>c.id===(pendingClip||state.params.clip))
   const next=list[n<0?0:(n+step+list.length)%list.length].id
   cancelSample()
   if(next===state.params.clip){
    if(list.length===1)notify('Try recording a sound',2200)
    return
   }
   // Keep the current sequence sounding while the case fetches a cut.
   // Rapid arrow taps can pass several older transfers on the way.
   const request=selection
   pendingClip=next
   const ready=await CedarSounds.warm(next)
   if(selection!==request)return
   pendingClip=null
   if(ready)chooseSample(next)
   else notify('Sound unavailable')
  }
  function openSounds(){
   cancelSample();releaseAll();dismissSounds?.()
   dismissSounds=CedarSounds.pick(host,{title:'Modular desk',selected:state.params.clip,onpick:chooseSample})
  }
  function sampleKeys(){
   cancelSample()
   if(!ui.shape){openSounds();return}
   const wire=!RackPatches.playsSample(state)
   if(wire){
    // A shortcut to the three actual patch leads. The rest of the rack,
    // score and slots stay intact. One undo restores all three sockets.
    remember()
    Object.assign(state.links,{sampleGate:'gate',samplePitch:'pitch',out:'sample'})
    finish()
    notify('Keys patched · Z undo',2300)
   }
   Sound.rack?.on('sample-test',60,.84)
   preview=setTimeout(silenceTest,1100)
  }
  function refresh(){
   if(addons.includes('field')){
    ui.waiting=!CedarSounds.initialized
    ui.clip=CedarSounds.find(state.params.clip)
    if(ui.clip?.missing)ui.clip=null
    ui.shape=ui.clip?Sound.rack?.sampleShape?.(ui.clip.id):null
    ui.patched=RackPatches.playsSample(state)
   }
   frame.querySelectorAll('button').forEach(b=>{
    const id=b.dataset.id,o=D.byId[id]
    if(o.kind==='dial'){
     const v=get(id)
     b.setAttribute('aria-valuetext',display(id,v))
     b.setAttribute('aria-valuenow',Math.round(fraction(id,v)*100))
    }else if(o.kind==='jack'){
     const other=o.output?Object.keys(state.links).filter(k=>state.links[k]===id):[state.links[id]].filter(Boolean)
     if(!o.output)b.setAttribute('aria-keyshortcuts','Delete Backspace')
     b.setAttribute('aria-label',o.name+(other.length?', connected to '+other.map(k=>D.byId[k]?.name||k).join(', '):', free'))
    }else if(o.kind==='key')b.setAttribute('aria-label','Play '+pitch(o.midi+12*state.octave))
    else if(id==='play'||id==='push')b.setAttribute('aria-pressed',String(!!state.step))
    else if(id==='reverse')b.setAttribute('aria-pressed',String(state.params.reverse==='Reverse'))
    else if(id==='clipKeys'){
     b.title=!ui.shape?'Choose a sound':ui.patched?'Test the sample on middle C':'Patch Gate, Pitch and Output to the sampler. Z to undo.'
     b.setAttribute('aria-label',b.title)
    }else if(id==='clipPick'||id==='clipPrev'||id==='clipNext'){
     b.title=o.name+' · '+(ui.clip?.name||'No sound')
     b.setAttribute('aria-label',b.title)
     if(id==='clipPick')b.setAttribute('aria-haspopup','dialog')
    }
    else if(id==='edit')b.setAttribute('aria-pressed',String(ui.edit))
   })
  }
  // The case and its hit paths live on one rigid grid. Extend the
  // timber around the case, never the circular controls. This backing
  // also fills the edges on a wide phone with the keyboard in view.
  const wall=document.createElement('canvas')
  wall.setAttribute('aria-hidden','true')
  wall.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:-1;image-rendering:pixelated'
  box.append(wall)
  function surround(w,h){
   const left=frame.offsetLeft,top=frame.offsetTop
   const fw=frame.offsetWidth,fh=frame.offsetHeight
   wall.hidden=fw>=w&&fh>=h
   if(wall.hidden)return
   if(!D.image.naturalWidth)D.image.addEventListener('load',resize,{once:true})
   if(!D.tall&&fh>=h-1&&D.image.naturalWidth){
    const k=fh/D.h,gap=Math.ceil(Math.max(left,w-left-fw)/k)+2,dp=devicePixelRatio
    wall.width=Math.round(w*dp);wall.height=Math.round(h*dp)
    const g=wall.getContext('2d');g.setTransform(k*dp,0,0,k*dp,left*dp,top*dp)
    g.imageSmoothingQuality='high'
    g.save();g.scale(-1,1);g.drawImage(timber(D,gap,0),0,0,gap,D.h);g.restore()
    g.drawImage(timber(D,gap,D.w-6),D.w,0,gap,D.h)
    // The window ends in the same post it has beside the rack.
    const plate=base(D)
    g.drawImage(plate,3200,176,120,100,D.w,88,44,50)
    g.drawImage(plate,2802,0,72,216,D.w,0,36,108)
    for(const [from,to] of [[0,-gap],[D.w,D.w+gap]]){
     const dim=g.createLinearGradient(from,0,to,0)
     dim.addColorStop(0,'#1c0d1400');dim.addColorStop(1,'#1c0d14a8')
     rect(g,Math.min(from,to),0,gap,D.h,dim)
    }
    return
   }
   const ratio=Math.min(1,1360/w,1136/h)
   wall.width=Math.ceil(w*ratio);wall.height=Math.ceil(h*ratio)
   const wood=wall.getContext('2d')
   wood.scale(ratio,ratio)
   const seam=Math.round(top+fh*(D.extra+(D.tall?1588:647))/D.h)
   const unit=Math.max(25,Math.min(65,Math.round(fw*.078)))
   let seed=233
   const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
   for(let x=0;x<w;x+=unit){
    const tint=wood.createLinearGradient(x,0,x+unit,0)
    tint.addColorStop(0,'#36191c');tint.addColorStop(.06,'#77351f')
    tint.addColorStop(.58,'#52211a');tint.addColorStop(1,'#37161b')
    rect(wood,x,0,unit,seam,tint)
    for(let i=0;i<140;i++)rect(wood,x+Math.floor(rand()*unit),Math.round(rand()*seam),1,24+rand()*148,i%3?'#26131a28':'#fabb7221')
    rect(wood,x,0,2,seam,'#1f1114');rect(wood,x+3,0,1,seam,'#f68b3840')
   }
   rect(wood,0,seam,w,h-seam,'#6a2d19')
   for(let i=0;i<w*1.4;i++)rect(wood,Math.floor(rand()*w)-50,seam+Math.floor(rand()*(h-seam)),24+rand()*162,1,i%2?'#13070c27':'#ffc57119')
   rect(wood,0,seam-3,w,3,'#170e16');rect(wood,0,seam,w,1,'#b66536')
   const fall=wood.createLinearGradient(0,0,0,h)
   fall.addColorStop(0,'#0d0d20a3');fall.addColorStop(.62,'#1c11206e')
   fall.addColorStop(.92,'#360f1252');fall.addColorStop(1,'#180d1b9c')
   rect(wood,0,0,w,h,fall)
   wood.shadowColor='#0d0715ed';wood.shadowBlur=28;wood.shadowOffsetY=7
   rect(wood,left-3,top-3,fw+6,fh+6,'#21131a')
   wood.shadowBlur=wood.shadowOffsetY=0
   for(const x of [left-5,left+fw+2]){
    rect(wood,x,top-3,3,fh+6,'#632d1e')
    rect(wood,x+1,top-3,1,fh+6,'#945128')
   }
  }
  function resize(){
   const w=box.clientWidth,h=box.clientHeight
   if(!w||!h)return
   const next=w/h<.92?tall:wide
   if(D!==next){
    releaseAll();cancelWire();D=next
    for(const b of frame.querySelectorAll('button'))b.remove()
    D.hits.forEach(o=>{
     const b=document.createElement('button')
     b.type='button';b.dataset.id=o.id;b.dataset.kind=o.kind
     b.setAttribute('aria-label',o.name)
     if(o.kind==='dial'){b.setAttribute('role','slider');b.setAttribute('aria-valuemin','0');b.setAttribute('aria-valuemax','100')}
     b.style.cssText='left:'+o.x/D.w*100+'%;top:'+o.y/D.h*100+'%;width:'+o.w/D.w*100+'%;height:'+o.h/D.h*100+'%'
     b.onclick=e=>{if(!e.detail)activate(o)}
     frame.append(b)
    })
    refresh()
   }
   let scale=D.tall?Math.min(w/D.w,h/D.h):Math.min(w/1464,h/(854+D.extra),Math.max(w/D.w,h/D.h))
   lens.hidden=scale*(D.tall?1.42:1)>.8
   if(lens.hidden)near=false
   lens.setAttribute('aria-label',near?'Show whole instrument':'Magnify instrument')
   lens.setAttribute('aria-pressed',String(near))
   // Leave the top strip clear of the Room button on a portrait phone.
   // Count the existing wooden lip as part of the clearance.
   let headroom=0
   if(D.tall&&D.extra&&!near){
    const top=box.getBoundingClientRect().top
    const controls=box.querySelector('.rack-room')||lens
    headroom=clamp(controls.getBoundingClientRect().bottom-top+4-90*scale,0,h*.15)
    scale=Math.min(scale,(h-headroom)/D.h)
   }
   if(near)scale*=clamp((D.tall?.78:1.12)/scale,1.55,2.4)
   frame.style.width=D.w*scale+'px';frame.style.height=D.h*scale+'px'
   // Trim the lamp first, keeping the book and keys within reach.
   const dx=(w-D.w*scale)/2
   const x=D.tall||near?dx:Math.max(w-1645*scale,dx-84*scale)
   panTo(near?w/2-(D.tall?455:888)*scale:x,near?h/2-(D.tall?813+D.extra*.46:435+D.extra*.47)*scale:(h-D.h*scale)/2)
   if(headroom)frame.style.top=Math.round((h+headroom-D.h*scale)/2)+'px'
   surround(w,h)
   const dp=Math.min(devicePixelRatio,2/scale)
   canvas.width=Math.round(D.w*scale*dp);canvas.height=Math.round(D.h*scale*dp)
   g.setTransform(canvas.width/D.w,0,0,canvas.height/D.h,0,0)
   backdrop=null;stamp=0
  }
  function change(k,v){
   if(k==='tempo')state.tempo=v
   else state.params[k]=v
   sync()
   notify(D.byId[k].name+'   '+display(k,v),900)
  }
  function turn(k,amount){
   const q=fraction(k,get(k))
   const values=RackPatches.limits[k]
   const step=k==='tempo'?1/118:k==='ratio'?1/6:k==='tuneFM'?.01:typeof values?.[0]==='string'?1/3:k.startsWith('tune')?1/48:k==='fine'?1/50:.025
   remember()
   change(k,value(k,q+amount*step));finish()
  }
  function stepNote(midi){
   if(!ui.edit||ui.selected<0)return
   const j=ui.bar*16+ui.selected
   remember()
   const remaining=state.notes.filter(n=>Math.floor(n[0]+.18)!==j)
   if(midi!=null)remaining.push([j,midi,1.33,.64])
   state.notes=remaining.sort((a,b)=>a[0]-b[0])
   ui.selected=(ui.selected+1)%16
   sync();api.save()
  }
  function velocity(o,y){
   const depth=clamp((y-o.y)/o.h+.5,0,1)
   return .35+.63*depth
  }
  function down(id,midi,velocity=.78){
   if(held.has(id))return
   stepNote(midi)
   held.set(id,midi);Sound.rack?.on(id,midi,velocity)
   if(loops&&!ui.edit)CedarLoops.input('keys',[midi,velocity,id])
   if(midi===62||midi===50)api.react('note')
  }
  function up(id){
   if(loops&&held.has(id))CedarLoops.input('keys',[held.get(id),0,id])
   if(!held.delete(id))return
   Sound.rack?.off(id)
  }
  function releaseAll(){
   silenceTest()
   for(const id of held.keys())up(id)
   if([...touch.values()].some(v=>v.kind==='dial'))finish()
   touch.clear();ui.drag=null
  }
  function cancelWire(){ui.start='';ui.drag=null;ui.cord='';ui.readout=''}
  function unplug(input){
   if(!state.links[input])return
   cancelWire();lastTurn=null
   remember();delete state.links[input]
   api.fx('plug',.7);notify('Unplugged');finish()
  }
  function patch(id,touchTap=false){
   const {source,allowed}=RackPatches
   const start=ui.start
   if(!start){
    ui.start=id;ui.cord=''
    notify(D.byId[id].name,4000);return
   }
   cancelWire()
   if(start===id){
    if(touchTap)unplug(id)
    return
   }
   const [input,out]=source(start)?[id,start]:[start,id]
   if(!allowed(state.links,input,out)){
    notify(input==='divideIn'?'Use A or B Out':'Incompatible jacks');return
   }
   if(state.links[input]===out)return
   lastTurn=null;remember();state.links[input]=out;api.fx('plug',.72);finish()
   notify(D.byId[out].m.title+'  >  '+D.byId[input].m.title)
  }
  function activate(o){
   if(!o||book)return
   const id=o.id
   if(o.kind==='jack'){patch(id);return}
   cancelWire()
   if(o.kind==='dial'){
    const q=fraction(id,get(id))
    remember();change(id,value(id,q>.99?0:q+(typeof get(id)==='string'?1/3:id==='ratio'?1/6:id==='tuneFM'?.01:.08)));finish()
    return
   }
   if(o.kind==='key'){
    down(id,o.midi+state.octave*12);setTimeout(()=>up(id),220);return
   }
   if(o.kind==='pad'){
    ui.edit=true;ui.selected=o.index;refresh();return
   }
   switch(id){
    case 'clipPick':openSounds();return
    case 'clipPrev':case 'clipNext':nextSample(id==='clipNext'?1:-1);return
    case 'clipKeys':sampleKeys();return
    case 'reverse':
     remember();state.params.reverse=state.params.reverse==='Forward'?'Reverse':'Forward'
     notify(state.params.reverse);break
    case 'book':openBook();return
    case 'cup':api.fx('sip');return
    case 'push':case 'play':
     state.step=!state.step
     if(state.step){ui.edit=false;ui.selected=-1;ui.bar=0}
     sync();break
    case 'lower':case 'raise':
     releaseAll()
     state.octave=clamp(state.octave+(id==='lower'?-1:1),-2,2);break
    case 'edit':ui.edit=!ui.edit;ui.selected=ui.edit?0:-1;break
    case 'rest':if(!ui.edit){ui.edit=true;ui.selected=Math.max(0,ui.step)}stepNote(null);break
    case 'next':case 'prev':
     ui.edit=true;ui.selected=0;ui.bar=(ui.bar+(id==='prev'?-1:1)+state.bars)%state.bars;break
    case 'undo':undo();return
   }
   api.fx('click',.38);finish()
  }
  function point(e){
   const b=frame.getBoundingClientRect()
   return {x:(e.clientX-b.x)*D.w/b.width,y:(e.clientY-b.y)*D.h/b.height,pad:3*D.w/b.width}
  }
  const wireAt=p=>RackArt.cableAt(D,state.links,p.x,p.y,p.pad)
  frame.oncontextmenu=e=>{
   e.preventDefault()
   if(book||touch.size||e.pointerType==='touch'||e.button!==2)return
   const wire=wireAt(point(e))
   if(wire)unplug(wire.id)
  }
  frame.onpointerdown=e=>{
   if(book||e.button!==0)return
   e.preventDefault()
   const p=point(e)
   let o=locate(D,p.x,p.y)
   // Grabbing a lead between jacks fans out its source. Clicking the
   // plug itself still starts at that jack, in either direction.
   if(e.pointerType==='mouse'&&!ui.start){
    const wire=wireAt(p)
    if(wire&&(!o||o.kind==='jack'&&Math.hypot(p.x-o.x,p.y-o.y)>(D.tall?23:17)))o=wire.q
   }
   if(!o){
    if(near){
     frame.setPointerCapture(e.pointerId)
     touch.set(e.pointerId,{kind:'pan',sx:e.clientX,sy:e.clientY,left:frame.offsetLeft,top:frame.offsetTop})
    }else cancelWire()
    return
   }
   if(!['key','jack'].includes(o.kind))cancelWire()
   const id=e.pointerId
   frame.setPointerCapture(id)
   const grab={...o,p,sy:e.clientY,sx:e.clientX}
   touch.set(id,grab)
   if(o.kind==='key'){
    cancelWire();down(id,o.midi+state.octave*12,velocity(o,p.y))
   }else if(o.kind==='jack'){
    grab.first=!ui.start
    if(grab.first){
     patch(o.id)
     if(e.pointerType==='mouse')ui.drag=p
    }
   }else if(o.kind==='dial'){
    grab.q=fraction(o.id,get(o.id))
    grab.prev=snapshot()
   }
  }
  frame.onpointermove=e=>{
   if(book)return
   const p=point(e),grab=touch.get(e.pointerId)
   if(!grab){
    ui.hover=locate(D,p.x,p.y)?.id
    ui.cord=''
    if(e.pointerType==='mouse'){
     if(ui.start)ui.drag=p
     else ui.cord=wireAt(p)?.id
    }
    return
   }
   const x=e.clientX-grab.sx,y=grab.sy-e.clientY
   if(grab.kind==='pan'){panTo(grab.left+x,grab.top-y);return}
   if(Math.hypot(x,y)>4)grab.moved=true
   if(grab.kind==='key'){
    const k=locate(D,p.x,p.y)
    if(k?.id!==grab.id){
     up(e.pointerId);grab.id=k?.id
     if(k?.kind==='key')down(e.pointerId,k.midi+state.octave*12,velocity(k,p.y))
    }
   }
   if(!grab.moved)return
   if(grab.kind==='dial')change(grab.id,value(grab.id,grab.q+(y+.46*x)/(e.shiftKey?560:140)))
   if(grab.kind==='jack'){ui.drag=p;ui.hover=locate(D,p.x,p.y,true)?.id}
  }
  frame.onpointerleave=()=>{ui.hover=ui.cord='';if(!touch.size)ui.drag=null}
  function end(e){
   const grab=touch.get(e.pointerId)
   if(!grab)return
   touch.delete(e.pointerId)
   if(grab.kind==='pan')return
   const p=point(e),o=locate(D,p.x,p.y,grab.kind==='jack')
   const id=grab.id
   if(grab.kind==='key'){up(e.pointerId);return}
   if(e.type!=='pointerup'){
    if(grab.kind==='dial')finish()
    cancelWire();return
   }
   if(grab.kind==='jack'){
    if(grab.moved){
     if(o&&o.id!==ui.start)patch(o.id)
     else cancelWire()
    }else if(!grab.first)patch(id,e.pointerType==='touch')
    ui.drag=ui.start&&e.pointerType==='mouse'?p:null
   }else if(grab.kind==='dial'){
    if(grab.moved){remember(grab.prev);finish();lastTurn=null}
    else if(lastTurn?.id===id&&performance.now()-lastTurn.time<320){
     const def=RackPatches.factory(Math.max(0,state.song))
     history.pop();remember(lastTurn.prev)
     change(id,id==='tempo'?def.tempo:def.params[id]);finish();lastTurn=null
    }else{
     lastTurn={id,time:performance.now(),prev:grab.prev};activate(grab)
    }
   }else if(o?.id===id)activate(grab)
   if(e.pointerType==='touch')ui.hover=''
  }
  frame.onpointercancel=frame.onpointerup=frame.onlostpointercapture=end
  frame.onwheel=e=>{
   if(book)return
   const p=point(e),o=locate(D,p.x,p.y)
   if(o?.kind!=='dial')return
   e.preventDefault();turn(o.id,-Math.sign(e.deltaY))
  }
  const keyup=e=>up('kbd'+e.code)
  function key(e){
   if(book)return book.key(e)
   if(loops?.key(e))return true
   const k=e.key.toLowerCase()
   if(k==='escape'){
    if(ui.start){cancelWire();return true}
    if(ui.edit){ui.edit=false;ui.selected=-1;refresh();return true}
    if(near){lens.click();return true}
    return false
   }
   if(e.repeat&&!k.startsWith('arrow'))return k!=='tab'
   const o=D.byId[active()]
   if(k.startsWith('arrow')&&o?.kind==='dial'){
    turn(o.id,k==='arrowup'||k==='arrowright'?1:-1);return true
   }
   if(k==='enter'&&o){activate(o);return true}
   if(k===' '){activate(D.byId.play);return true}
   if(k==='b'){openBook();return true}
   if(k==='z'){undo();return true}
   if(k==='escape'||k==='tab')return false
   if(k==='-'||k==='='){activate(D.byId[k==='-'?'lower':'raise']);return true}
   if(k==='delete'||k==='backspace'){
    if(o?.kind==='jack')unplug(o.id)
    else if(ui.start)unplug(ui.start)
    else if(ui.edit)stepNote(null)
    return true
   }
   if(k.length===1&&keys.includes(k)){down('kbd'+e.code,60+state.octave*12+keys.indexOf(k),e.shiftKey?.96:.78);return true}
   return false
  }
  function draw(ms){
   raf=requestAnimationFrame(draw)
   if((book&&stamp)||ms-stamp<21||!D?.image.naturalWidth)return
   stamp=ms
   const sky=api.sky()
   // Downsample the printed case just once per display size. Only the
   // live meters, cables, dials and keys need repainting each frame.
   if(!backdrop||backdrop.source!==D.plate){
    CedarBeat.buffer()
    backdrop=document.createElement('canvas')
    backdrop.width=canvas.width;backdrop.height=canvas.height
    const pen=backdrop.getContext('2d',{alpha:false})
    pen.imageSmoothingQuality='high'
    backdrop.source=base(D)
    pen.drawImage(backdrop.source,0,0,canvas.width,canvas.height)
   }
   g.drawImage(backdrop,0,0,D.w,D.h)
   viewOutside(g,D,sky,api.reduced?0:ms/1000)
   ui.down=new Set(held.values())
   sample(ui,state,state.step)
   if(loops)for(const note of CedarLoops.notes("keys"))ui.sounding.add(note)
   ui.triggers=api.reduced?0:Sound.rack?.indicators?.()||0
   if(ms>expires)ui.readout=''
   ui.muted=sky.muted
   ui.note=held.size?[...ui.down].map(pitch).join(' '):state.step?'BAR '+String(ui.bar+1).padStart(2,'0'):''
   RackArt.paint(g,D,state,ui)
   lightKeys(g,D,state,ui)
   const push=D.byId.push
   if(refined)transport(g,push,state.step)
   rect(g,push.x-45,push.y+41,90,31,'#21161b')
   label(g,state.step?'STOP':'PLAY',push.x,push.y+56,24,state.step?'#ff9362':'#ffe0a0')
   if(state.step&&!refined)rect(g,push.x-33,push.y-69,66,5,'#ffa046')
  }
  // Both saved labels and audio can arrive after the desk opens.
  const forget=addons.includes('field')?CedarSounds.listen(refresh):null
  const observer=new ResizeObserver(resize)
  window.addEventListener('keyup',keyup)
  window.addEventListener('blur',releaseAll)
  document.addEventListener('visibilitychange',releaseAll)
  resize();observer.observe(box);frame.focus({preventScroll:true})
  raf=requestAnimationFrame(draw)
  return {key,openBook,destroy(){
   forget?.();cancelSample();dismissSounds?.()
   closeBook();releaseAll();Sound.rack?.releaseKeys()
   detach?.();loops?.destroy()
   cancelAnimationFrame(raf);observer.disconnect()
   window.removeEventListener('keyup',keyup);window.removeEventListener('blur',releaseAll)
   document.removeEventListener('visibilitychange',releaseAll)
   box.remove()
  }}
 }
 window.openSynth.warm=fetchDesk
})()
