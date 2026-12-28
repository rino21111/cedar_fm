/* Cedar Valley Works / No. 8
   A local engine on the completed loop, and a broken branch to restore.
   The timetable is the same ticket found in the photographs at camp. */
window.ModelRail=(()=>{
 'use strict'
 const {PI,cos,sin,max,min,round,floor,hypot,atan2,abs}=Math
 const cap=(a,l=0,h=1)=>max(l,min(a,h))
 const make=(type,cls)=>{const a=document.createElement(type);a.className=cls;return a}
 const canvas=(w,h)=>{const c=make('canvas','');c.width=w;c.height=h;return c}
 const px=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(round(x),round(y),w,h)}
 function dot(g,x,y,r,h,c){
  g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,h,0,0,PI*2);g.fill()
 }
 function glow(g,x,y,r,col='#ff9c37aa'){
  const f=g.createRadialGradient(x,y,0,x,y,r)
  f.addColorStop(0,col);f.addColorStop(1,col.slice(0,7)+'00');px(g,x-r,y-r,r*2,r*2,f)
 }
 function grad(g,x,y,X,Y,...colors){
  const f=g.createLinearGradient(x,y,X,Y)
  colors.forEach((c,i)=>f.addColorStop(i/(colors.length-1),c))
  return f
 }
 function label(g,m,x,y,size,color='#ffdeb2',width=300){
  g.fillStyle=color;g.font='bold '+size+'px Cedar, monospace';g.textAlign='center';PanelType.draw(g,m,x,y,size,width)
 }
 function line(g,x,y,X,Y,c,w=1){
  g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=c;g.lineWidth=w;g.stroke()
 }
 // Sample cubic rails at unit running length, so the coach spacing stays
 // constant on curves. The preceding 96 units are straight lead-in.
 function curve(...args){
  let [x,y]=args.shift(),d=0
  const a=[[x,y]]
  for(let pts of args){
   if(pts.length===2)pts=[x,y,...pts,...pts]
   const [u,v,U,V,X,Y]=pts,n=Math.ceil((hypot(u-x,v-y)+hypot(U-u,V-v)+hypot(X-U,Y-V))*2)
   const f=(p,q,r,s,t)=>p*(1-t)**3+3*q*t*(1-t)**2+3*r*t*t*(1-t)+s*t*t*t
   const x0=x,y0=y
   for(let i=1;i<=n;i++){
    const xx=f(x0,u,U,X,i/n),yy=f(y0,v,V,Y,i/n)
    d+=hypot(xx-x,yy-y)
    if(d>=1){a.push([xx,yy]);d--}
    x=xx;y=yy
   }
  }
  return a
 }
 const A=[844,193],B=[803,114],C=[652,272],J=[117,203],S=[490,369]
 const out=curve(S,[825,369],[937,369,942,193,...A])
 const upper=curve(A,[829,193,846,114,...B])
 const lower=curve(A,[825,193,858,272,747,272],C)
 const north=curve(B,[779,114,791,78,731,78],[567,78],[538,78,490,78,490,41],[490,-102])
 const yStop=[308,208,114]
 const zStop=yStop.map(y=>[219,y])
 const upLines=[
  curve(C,[586,272,583,308,495,308],zStop[0]),
  curve(C,[577,272,575,208,480,208],zStop[1]),
  curve(B,zStop[2]),north
 ]
 const west=zStop.map(([x,y])=>curve([x,y],[171,y,177,203,...J]))
 const home=curve(J,[16,203,9,369,142,369],S)
 const lines=upLines.map((spur,i)=>{
  const branch=i>=2?upper:lower
  const route=out.concat(branch,spur)
  return {stop:route.length,path:i===3?route:route.concat(west[i],home)}
 })
 const names=['Cedar','Lake','Camp','Hollow Halt']
 const ink=['#87331b','#104973','#285039','#202639'],color=['#eb7438','#46bcda','#8fb940']
 const times=['20:10','20:18','20:25','20:32']
 const route=n=>n&1?n&2?3:2:n&4?1:0
 // 20:10 to 20:18 is the only eight-minute interval. The two
 // interlocked points must differ to release the signal.
 const calls=[0,2,1,3]
 const parts=[
  ['railTrack','TRACK','Track','shed',627,78],
  ['railBridge','BRIDGE','Bridge','fernpool',735,77],
  ['railSignal','SIGNAL','Signal','shed',832,321],
  ['railTimetable','TICKET','Timetable','lodge',220,271],
  ['railBearing','SIGN','Station sign','summit',399,30]
 ]
 const all=(1<<parts.length)-1
 const fitted=(d,i)=>!!(d.railFitted&1<<i)
 // A completed old save or one part-way through dispatch already had
 // the entire spur assembled. Keep any previously earned paintwork.
 function express(d){
  if(d.nightLine)return true
  if(!d.railBests)return false
  for(let i=0;i<8;i++)if(!d.railBests[i])return false
  return true
 }

 const dots=[[811,157],[813,79],[658,307]]
 function rails(g,path){
  // Cast shadows, granite shoulder and staggered sleepers.
  function trace(dy,width,c){
   g.beginPath()
   path.forEach(([x,y],i)=>{if(!(i%3))g.lineTo(x,y+dy)})
   g.lineWidth=width;g.strokeStyle=c;g.stroke()
  }
  trace(4,21,'#25121d60');trace(0,19,'#745241');trace(-1,17,'#bb9570')
  let seed=421
  function jitter(){seed=seed*48271%2147483647;return seed/2147483647}
  for(let i=0;i<path.length;i++){
   const [x,y]=path[i],t=jitter()*2*PI
   px(g,x+9*cos(t),y+9*sin(t),2,1,jitter()>.5?'#fcd08da1':'#46281bbd')
  }
  for(let i=0;i<path.length;i+=6){
   const [x,y]=path[i],[X,Y]=path[min(path.length-1,i+2)],t=atan2(Y-y,X-x)
   const dx=sin(t)*7,dy=-cos(t)*7
   line(g,x-dx,y-dy+1,x+dx,y+dy+1,'#371e20',3.5)
   line(g,x-dx,y-dy,x+dx,y+dy,'#743f27',2.6)
   line(g,x-dx,y-dy-1,x+dx,y+dy-1,'#bd7a44',1)
  }
  for(const k of [-1,1]){
   const r=[]
   for(let i=0;i<path.length-3;i+=2){
    const [x,y]=path[i],[X,Y]=path[i+3],t=atan2(Y-y,X-x)
    r.push([x+4.1*k*sin(t),y-4.1*k*cos(t)])
   }
   for(const [w,dy,col] of [[3.2,1,'#291b22'],[2.3,0,'#797171'],[1,-.5,'#ffdfae']]){
    g.beginPath();for(const [x,y] of r)g.lineTo(x,y+dy)
    g.lineWidth=w;g.strokeStyle=col;g.stroke()
   }
  }
 }
 function arch(g,brass){
  // A little brass girder bridge over the falls. The secondary line below
  // uses dark timber trestles and stays open when the spur is unfinished.
  const x=686,y=114
  px(g,x,y-9,87,25,'#381e22')
  for(let i=x+4;i<x+87;i+=9){
   px(g,i,y-10,6,29,'#603120');px(g,i,y-11,4,27,'#8c4d29')
  }
  // Mounting stones stay in view even before the span comes home.
  for(const left of [691,752]){
   const top=left===691?78:83
   px(g,left-1,top-9,19,30,'#352624')
   for(let j=0;j<5;j++){
    const u=left+(j%2)*2,v=top-8+5*j
    px(g,u,v,16,4,j%2?'#845844':'#74523b')
    px(g,u,v,16,1,'#d5ac77')
    px(g,u+5+j%3,v,1,4,'#432c28')
   }
   px(g,left,top-11,17,4,'#f1c07a')
  }
  if(!brass)return
  px(g,699,76,60,16,'#522b1a')
  for(let j=0;j<62;j++){
   const l=round(14*(1-((j-30)/30)**2))
   if(j%7===0)px(g,698+j,68-l,2,l+3,'#ffba48')
   px(g,698+j,68-l,1,4,'#612d18');px(g,698+j,68-l,1,2,'#dc7f27');px(g,698+j,68-l,1,1,'#ffe79a')
   px(g,698+j,90,1,15-l,'#75391e')
   px(g,698+j,90,1,13-l,'#ca6722')
  }
  for(const i of [698,756]){
   px(g,i,63,5,32,'#5f2c1c');px(g,i,63,3,30,'#fca945');px(g,i,63,4,2,'#fff6a8')
  }
 }

 function beam(g,x,y,w){
  px(g,x,y,w,6,'#46201c')
  px(g,x,y,w,4,'#bd6122');px(g,x,y,w,1,'#ffda6c')
  for(let i=2;i<w;i+=6)px(g,x+i,y+2,2,1,'#682b19')
 }
 function signal(g,x,y,on){
  px(g,x-4,y+4,10,4,'#39212a');px(g,x-1,y-11,4,17,'#502522')
  px(g,x,y-11,1,16,'#e3d5aa')
  px(g,x-5,y-18,12,14,'#231822');px(g,x-4,y-20,10,3,'#332627')
  dot(g,x+1,y-13,3.8,4,on?'#6bff80':'#ff422a')
  px(g,x-1,y-15,3,2,'#fffdb1')
  glow(g,x+1,y-13,15,on?'#5aff77a1':'#ff4828bd')
 }
 function tree(g,x,y,p=1){
  g.save();g.translate(x,y);g.scale(p,p)
  dot(g,-4,0,14,4,'#2c1b214a')

  let seed=23*x+79*y
  const rand=()=>((seed=seed*48271%2147483647)/2147483647)
  px(g,-2,-18,4,18,'#492419');px(g,-1,-25,1,24,'#cf7e33')
  for(let r=0;r<8;r++){
   const spread=13-r*1.4,y=-16-4*r
   for(const k of [-1,1])for(let j=0;j<spread;j++){
    const h=y+j*.6+rand()*2,depth=1+round(rand()*4)
    px(g,k*j,h,2,depth,'#21301f')
    px(g,k*j-1,h-3,2,depth,k<0?'#597525':'#325021')
    px(g,k*j-1,h-3,2,1,k<0?'#95ab30':'#526825')
    if(rand()>.64)px(g,k*j-1,h-4,1+round(rand()),2,k<0?'#d4ca4b':'#939f32')
   }
  }
  g.restore()
 }
 function house(g,x,y,k){
  // Painted timber depot, lit sash windows and enamel siding name.
  g.save();g.translate(x,y)
  dot(g,5,-1,42,7,'#331b2195')
  if(k===2){
   // The camp post office carries a tiny pennant over its green roof.
   px(g,29,-57,2,50,'#51371e')
   px(g,29,-57,1,50,'#fff7a9')
   for(let i=0;i<15;i++)px(g,31+i,-56+i*.31,1,10-floor(i*.61),'#d12d14')
   px(g,31,-55,3,8,'#ffb933')
  }
  if(k===1){
   // Lake's old signal tower has a glass lantern and white clapboard.
   px(g,-35,-43,18,44,'#652817')
   px(g,-33,-39,14,36,'#ffd191')
   for(let j=-35;j<-7;j+=5)px(g,-33,j,14,1,'#c97843')
   px(g,-35,-52,18,13,'#5f231f')
   px(g,-34,-51,16,10,'#fff1aa')
   for(let i=-33;i<-19;i+=5)px(g,i,-51,2,10,'#5c311c')
   for(let i=0;i<9;i++)px(g,-27-i,-61+i,2+2*i,1,i<6?'#228199':'#134055')
   px(g,-37,-53,22,2,'#392128')
  }
  px(g,-27,-37,56,37,'#3b2021')
  for(let j=0;j<8;j++){
   px(g,-25,-33+j*4,52,3,['#ae4f21','#e4ae61','#a76531'][k])
   px(g,-23,-30+j*4,51,1,'#723727')
  }
  for(const u of [-18,0,18]){
   px(g,u-6,-23,12,u?15:23,'#4e2518')
   px(g,u-4,-21,8,10,'#ffe992');px(g,u-4,-16,8,1,'#cf6626');px(g,u,-21,1,11,'#ab4124')
   px(g,u-4,-20,2,7,'#fff9cc')
  }
  px(g,-25,-46,6,11,'#412324');px(g,-25,-47,7,1,'#ffca8f')
  px(g,-33,-27,66,2,'#3e1b22')
  for(let j=0;j<=15;j++){
   const w=(k===1?26:21)+round(j*(k===1?.36:.8))
   px(g,-w,-42+j,w*2,1,'#49242a')
   px(g,-w+2,-42+j,w*2-4,1,j%3===2?ink[k]:j%3===0?color[k]:['#bc4820','#21839c','#5c932f'][k])
   if(j%5===0)px(g,-w+2,-42+j,w*1.4,1,'#fff0aa5f')
  }
  px(g,-21,-43,43,1,'#ffe6ad')
  if(k===0){
   // Timber yard, with a steep gable over the loading door.
   for(let j=0;j<16;j++){
    px(g,-j,-50+j,1+j*2,1,j%3?'#ce6934':'#732c18')
    px(g,-j,-51+j,3,2,'#ffd394')
    px(g,j-1,-51+j,3,2,'#502024')
   }
   dot(g,0,-40,4,4,'#532120')
   dot(g,0,-40,2,2,'#f6c774')
   for(let i=0;i<2;i++)for(let j=0;j<2;j++){
    const a=24+j*6-i*3
    px(g,a,-5-i*6,17,6,'#75341b')
    px(g,a,-6-i*6,17,2,'#dc792f')
    dot(g,a,-2-i*6,3,3,'#ffdb8a')
   }
  }
  for(const u of [-27,25]){px(g,u,-23,3,23,'#45201b');px(g,u,-22,1,22,'#eb9854')}
  px(g,-30,-26,61,3,'#5f2c1a');px(g,-30,-26,61,1,'#fcc16a')
  px(g,-9,-3,18,3,'#e6a252');px(g,-11,-1,22,2,'#562820')
  for(let j=0;j<4;j++)px(g,10+j*3,-40+j*3,2,1,'#ffdaa573')
  g.restore()
 }
 // On a phone the layout is roughly half the width of the controls.
 // Leave the signals and tracks in place and fit larger enamel signs.
 function sign(g,x,y,k,small,blank=false){
  const text=names[k].toUpperCase()
  const w=k===3?(small?176:138):small?(k===0?92:80):(k===0?68:58)
  const h=small?30:22
  for(const u of [-1,1])px(g,x+u*round(w*.29),y,3,19,'#492715')
  px(g,x-w/2-2,y-h/2-1,w+4,h+4,'#2d1920')
  px(g,x-w/2,y-h/2,w,h,blank?'#d49c57':'#ffe2ab')
  px(g,x-w/2+1,y-h/2+1,w-2,h-2,blank?'#4e3123':ink[k])
  if(blank){
   for(const u of [-1,1]){
    px(g,x+u*round(w*.43)-1,y-2,5,5,'#25161b')
    px(g,x+u*round(w*.43)-1,y+3,5,1,'#c7804a')
   }
   for(let i=-1;i<=1;i++)px(g,x+i*12-2,y-2,5,5,'#c48f57')
  }else label(g,text,x,y+(small?10:7),small?28:19,'#fff1c6',w-8)
 }
 // The service tunnel through the ridge opens on the approach to
 // the western bend. Its return track joins the existing tangent.
 const returnRail=curve([136,99],[136,159],[136,194,129,203,...J])
 const exitRail=returnRail.concat(home)
 function westArch(g){
  // Hand-cut boulders and moss carry the portal back into the hill.
  function faceted(tint,...verts){
   g.beginPath();for(const [x,y] of verts)g.lineTo(x,y)
   g.closePath();g.fillStyle=tint;g.fill()
  }
  function rock(x,y,r){
   g.save();g.translate(x,y);g.scale(r,r)
   dot(g,2,-2,15,4,'#341d187e')
   faceted('#504138',[-13,-2],[-11,-8],[-5,-15],[5,-15],[10,-10],[14,-1],[4,1])
   faceted('#8c643f',[-13,-2],[-11,-8],[-5,-15],[3,-12],[0,-6],[-5,-1])
   faceted('#b37c4c',[-11,-8],[-5,-15],[5,-15],[2,-11],[-7,-7])
   faceted('#756052',[2,-11],[4,-15],[7,-11],[7,-7],[1,-2])
   faceted('#c5a274',[-13,-2],[-11,-8],[-4,-10],[-8,-6])
   px(g,-6,-14,8,1,'#ffe5a4')
   for(let i=1;i<10;i++)px(g,-12+i*2,-1-i%3,3,1+(i%2),i%2?'#848526':'#5c5f27')
   g.restore()
  }
  for(const [x,y] of [[100,151],[114,138],[127,131],[146,129],[165,136],[173,145]])rock(x,y,1.72)
  for(const [x,y,k] of [[100,131,.97],[112,127,1.3],[125,119,.76],[151,123,.97],[163,121,1.07],[170,125,.76]])tree(g,x,y,k)
  for(const [x,y] of [[101,149],[118,128],[146,121],[170,145]])rock(x,y,1)
  px(g,113,130,46,35,'#3e2923')
  dot(g,136,131,23,18,'#37221d')
  for(let j=0;j<9;j++){
   const a=PI+j*PI/8
   const x=136+19*cos(a),y=132+15*sin(a)
   dot(g,x,y,4,4,'#755640')
   line(g,x-4,y-2,x+1,y-3,'#e8b878',1.6)
  }
  for(let i=0;i<5;i++)for(const k of [-1,1]){
   const x=131+k*19,y=134+i*6
   px(g,x,y,9,5,'#83624e')
   px(g,x,y,8,1,'#ab8365')
  }
  dot(g,136,132,15,12,'#160f17')
  px(g,121,132,30,33,grad(g,0,132,0,165,'#160f17','#37211e'))
  for(const [x,y] of [[95,152],[108,153],[163,164],[173,154],[109,162],[114,166],[155,167]])rock(x,y,.79)
  tree(g,90,165,.77);tree(g,94,166,.61);tree(g,166,155,.67)
  for(const x of [115,153]){
   px(g,x,151,5,7,'#4b2922')
   px(g,x+1,152,3,4,'#ffb452')
  }
 }
 // Pin the found timetable to the noticeboard. This remains a second
 // way to pick up the schedule after the parts tray has been put away.
 function schedule(g,here){
  dot(g,224,292,31,4,'#43251e80')
  for(const x of [202,239]){
   px(g,x,266,5,27,'#582819')
   px(g,x,266,2,26,'#ba692d')
  }
  px(g,192,245,62,39,'#331c1b')
  px(g,194,246,58,36,'#b98143')
  px(g,196,248,54,32,'#603929')
  for(let y=249;y<=279;y+=5){
   px(g,196,y,54,1,'#472726')
   px(g,196,y+1,54,1,'#774229')
  }
  for(let j=0;j<4;j++){
   px(g,192-j,236+j*3,62+2*j,4,'#522627')
   px(g,192-j,236+j*3,62+2*j,2,'#bf5a25')
   px(g,192-j,236+j*3,62+2*j,1,'#de8840')
  }
  if(here){
   px(g,199,250,48,28,'#ffe1a0')
   for(let j=0;j<4;j++){
    px(g,202,253+j*6,9,3,'#b44e2c')
    px(g,214,253+j*6,29-(j%3)*4,3,'#87532f')
   }
  }
  for(const x of [202,239])px(g,x,248,4,6,'#d6a849')
 }

 // The blue resin is below a low stone curb. Leave the pier on top of
 // the water, with its bearings visible below the deck and a short run
 // of sun reflected behind it. All of this stays on the cached layout.
 function millPond(g){
  const {box,dot:mark,line:edge,noise}=SceneRaster.pens(g)
  const p=SceneRaster.shape(g)(0,0)
  g.save()
  g.clip(new Path2D('M547 161L581 141L604 138L622 134L657 136L689 142L706 154L739 144L752 149L747 158L722 166L706 170L710 189L728 195L707 209L663 223L654 234L613 237L560 216L559 196L566 191Z'))
  box(543,128,220,120,grad(g,0,135,0,239,'#152d4dd4','#106087bf','#128786a2','#2f98867e','#edb46397'))
  for(let i=0;i<157;i++){
   const x=552+round(noise(47*i)*190),y=137+round(noise(i+74)*106)
   const col=i%3?'#13304b46':'#5dd0bb80'
   mark(x,y,col,round(noise(17+i)*14)+2);mark(x+9,y+1,col,6)
  }
  for(let j=0;j<17;j++){
   const x=round(632+cos(j*19)*18),y=154+j*3
   mark(x,y,'#fbd88aa6',3+j%8)
   if(j%3)mark(x-3,y+1,'#9be4c3b0',5)
  }
  g.restore()
  for(const [x,y] of [[605,137],[677,141],[703,153],[693,216],[657,227],[676,219],[716,164]]){
   p('#2a4147',x-7,y,x-5,y-5,x+1,y-8,x+9,y-5,x+10,y+2,x-4,y+3)
   p('#896652',x-6,y-1,x-3,y-6,x+1,y-8,x+8,y-5,x+4,y,x,y-2)
   p('#edac61',x-5,y-2,x-1,y-7,x+3,y-7,x+6,y-5,x,y-5)
   mark(x-8,y+3,'#91cda0',9);mark(x+1,y+4,'#45c6ba',3)
  }
  // Rubbed cedar planks and a ladder down the short side.
  p('#1027349f',540,171,602,184,598,204,544,191)
  for(const [x,y] of [[550,182],[575,189],[593,185]]){
   box(x,y-12,5,21,'#2e1b25');box(x+1,y-11,2,14,'#9d582e')
   mark(x-4,y+10,'#5cc2ab',13)
  }
  p('#492422',535,169,548,165,598,174,598,182,576,189,535,176)
  for(let j=0;j<10;j++){
   const x=535+j*5,y=168+round(j*1.15)
   p(j%3?'#ad6d3b':'#c17d3e',x,y,x+14,y-5,x+18,y-4,x+4,y+1)
   mark(x,y,'#f6c26d',4)
  }
  for(const x of [576,593]){
   box(x,173,4,11,'#412025');box(x,173,2,9,'#a25833');mark(x,173,'#ffe193',4)
  }
  for(const x of [560,569]){
   box(x,182,2,13,'#442721');edge(x,181,x,191,'#eeb16a')
  }
  for(let y=184;y<194;y+=4)mark(562,y,'#b8874f',7)
 }
 function platforms(g){
  const {box,dot:mark,noise}=SceneRaster.pens(g)
  for(const [k,y] of yStop.entries()){
   glow(g,350,y-37,65,'#ffad3438')
   for(const x of [307,398]){
    box(x,y-39,3,21,'#341a21');box(x+1,y-36,1,17,'#c0703b')
    box(x-2,y-42,7,9,'#251624')
    box(x-1,y-41,5,6,'#fbab3f');box(x,y-41,2,5,'#ffface')
    box(x-3,y-43,9,2,'#4a2124');mark(x,y-44,'#ffdf7c',3)
    glow(g,x+1,y-38,14,'#ff993b49')
   }
   // Terracotta at Cedar, blue enamel at the signal tower and a green
   // painted valance over the post office.
   box(317,y-47,65,3,'#472628')
   box(319,y-47,61,2,color[k]);mark(320,y-47,'#ffdfa1',57)
   for(const x of [314,382]){
    box(x,y-25,14,6,'#392227');box(x+1,y-25,12,5,ink[k])
    mark(x+2,y-25,'#ffcd79',10)
    for(let i=0;i<6;i++)box(x+2+i*2,y-28+round(noise(i+x)*3),2,2,i%2?'#e45a29':'#ffce50')
   }
   for(let x=302;x<=406;x+=6)mark(x,y-13,'#b7622e',3)
   mark(300,y-19,'#ffdd89',109)
  }
  box(0,394,960,6,'#401b23')
  box(0,395,960,3,grad(g,0,395,0,398,'#f2bc74','#a85a30','#7f3e29'))
  for(let x=16;x<=959;x+=92){
   box(x-1,395,4,4,'#481e1e');box(x,395,2,2,'#ffd685')
  }
 }
 function scenery(bg,d,refined){
  const c=canvas(960,400),g=c.getContext('2d')
  g.save();g.translate(960,0);g.scale(-1,1);g.drawImage(bg,0,0,960,400);g.restore()
  if(refined)millPond(g)
  for(const [x,y,n,r] of [[170,77,3,1.1],[51,184,5,1.4],[134,155,2,.86],[131,333,3,1.17],[791,332,4,.99],[432,192,2,.96],[538,336,4,.8],[366,66,3,1.04],[675,59,3,.75],[547,160,1,1]]){
   for(let i=0;i<n;i++)tree(g,x+16*i,y+(i%2)*7,r*(.86+sin(i)*.3))
  }
  // Narrow footpaths lead from the platforms to the cabins, board
  // and pier. Paint stones and flowers in the model's own palette.
  let seed=937
  const rand=()=>((seed=seed*48271%2147483647)/2147483647)
  for(const path of [
   curve([330,92],[265,48,210,83,149,62]),
   curve([380,183],[445,169,494,156,544,185]),
   curve([342,283],[310,284,279,307,218,288])
  ]){
   for(const [x,y] of path){
    const r=rand()*7+6
    px(g,x,y-r/2,2,round(r),'#86522d55')
    for(let i=0;i<4;i++){
     px(g,x+rand()*4,y+(rand()-.5)*r,round(1+rand()*3),1,rand()>.5?'#e8b465':'#a57342')
    }
   }
  }
  for(const [x,y] of [[214,81],[287,168],[251,260],[471,167],[380,236],[498,174],[280,278],[238,82]]){
   dot(g,x,y,14,4,'#55432d63')
   for(let j=-12;j<13;j++){
    const h=round(rand()*6+4),v=round(y+sin(j*5)*3-h*.7)
    px(g,x+j,v,2,h,'#34421d')
    px(g,x+j,v-2,2,4,rand()>.5?'#a09322':'#708320')
    if(rand()>.42)px(g,x+j,v-3,2,2,rand()>.4?'#ffe992':'#d85a29')
   }
  }
  for(let i=0;i<3;i++){
   const y=yStop[i]
   house(g,349,y-20,i)
   px(g,300,y-19,110,10,'#553024')
   px(g,300,y-19,110,6,'#dfa25f')
   for(let x=301;x<410;x+=5)px(g,x,y-19,1,6,'#a36537')
   px(g,300,y-14,95,1,'#ffecb0')
   for(let j=0;j<3;j++){
    const x=288-9*j
    px(g,x-4,y-24,9,8,'#593929')
    px(g,x-3,y-24,6,7,j===1?'#814828':'#b9743e')
    px(g,x-3,y-24,6,1,'#f7bc6d')
    px(g,x-2,y-26,4,2,'#6b4126')
   }
  }
  // The incomplete section has recesses for the sleepers and ferrules
  // for both rails. The ends meet the stonework on either bank.
  arch(g,fitted(d,1))
  westArch(g)
  rails(g,returnRail.slice(53))
  for(const p of [out,home,...west,lower,upper,...upLines.slice(0,3)])rails(g,p)
  rails(g,north.slice(0,61))
  rails(g,north.slice(114,143))
  rails(g,north.slice(245,344))
  if(fitted(d,0))rails(g,north.slice(139,249))
  else{
   px(g,568,70,108,16,'#805f33')
   px(g,568,71,108,14,'#a5834c')
   for(let x=570;x<676;x+=8){
    px(g,x,71,4,14,'#694321');px(g,x,84,4,1,'#ecbe6f')
   }
   for(const x of [563,672])for(const y of [73,81]){
    px(g,x,y,9,4,'#431f14');px(g,x,y,8,2,'#ffda75')
   }
  }
  if(fitted(d,1)){
   rails(g,north.slice(56,118))
   beam(g,697,88,65)
  }
  px(g,686,123,86,4,'#4a2420');px(g,686,123,86,1,'#d6924d')
  if(!fitted(d,0)||!fitted(d,1)){
   px(g,775,82,5,16,'#481a1a')
   for(let j=0;j<4;j++)px(g,775,82+j*4,5,2,'#fddb8a')
  }
  schedule(g,fitted(d,3))
  // Cast-iron shoe for the crossing controller.
  px(g,816,322,35,12,'#41241d');px(g,816,320,35,10,'#cc9356')
  px(g,819,322,29,6,'#331b1b')
  for(const x of [821,842])px(g,x,322,4,5,'#ecb050')

  // Grade crossing, apron stripes and front edge of the timber plinth.
  for(const x of [574,601])px(g,x,327,2,71,'#efd19e')
  for(let x=576;x<601;x+=5){
   px(g,x,327,5,68,'#986241')
   px(g,x,331,4,54,'#c68b5d')
  }
  for(const y of [364,373]){
   px(g,572,y,33,3,'#261922');px(g,572,y,33,1,'#ffdeb2')
  }
  px(g,0,394,960,6,'#512125');px(g,0,394,960,2,'#e6904a')
  px(g,0,0,960,394,grad(g,0,0,0,394,'#35143436','#ff9c1119','#7a202135'))
  if(refined)platforms(g)
  return c
 }
 const switchLegs=[[upper,lower],[north,upLines[2]],[upLines[1],upLines[0]]]
 // A physical blade sweeps across each fork. The enamel letter and
 // lantern stay visible while a car is directly over the switch.
 function points(g,n,throwing,clear,small){
  const active=n&1?1:2
  for(let i=0;i<3;i++){
   const [x,y]=dots[i],live=!i||active===i
   const [up,down]=switchLegs[i],q=throwing[i]
   const col=live?(clear?'#ffc95a':'#f4783c'):'#bc8d5c'
   g.beginPath()
   for(let j=0;j<38;j++){
    const [a,b]=up[j],[c,d]=down[j]
    g.lineTo(c+q*(a-c),d+q*(b-d))
   }
   g.strokeStyle='#301315';g.lineWidth=6;g.stroke()
   g.strokeStyle=col;g.lineWidth=3;g.stroke()
   if(live){g.strokeStyle='#fff0ae';g.lineWidth=1;g.stroke()}
   const fill='#35475a'
   if(small){g.save();g.translate(x,y);g.scale(1.4,1.4);g.translate(-x,-y)}
   px(g,x-14,y-10,31,27,'#35151a')
   px(g,x-13,y-11,29,24,live?'#ffd786':'#ac8662')
   px(g,x-12,y-10,27,22,fill)
   label(g,'ABC'[i],x+1,y+8,19,live?'#fffac6':'#ddbd90')
   dot(g,x+1,y-14,6,6,'#331916')
   dot(g,x+1,y-15,4,4,live?col:'#65533d')
   if(live){glow(g,x+1,y-15,13,'#f69a407d');px(g,x,y-17,2,2,'#fff8c4')}
   if(small)g.restore()
  }
 }
 function destinationLamp(g,y,on,small){
  // Matching platform lanterns help trace the selected route at a glance.
  const x=y===79?459:small?481:460
  px(g,x-2,y-40,4,23,'#3d2520');px(g,x-6,y-30,12,2,'#382927')
  px(g,x-7,y-48,14,17,'#34201b');px(g,x-6,y-47,12,13,'#d4a156')
  px(g,x-5,y-46,10,12,'#261822')
  px(g,x-3,y-44,6,8,on?'#ffe390':'#70413a')
  if(on){glow(g,x,y-40,19,'#ffb6598f');px(g,x-1,y-43,3,4,'#fff2be')}
 }
 function lights(g,t,night){
  for(let k=0;k<3;k++){
   for(let x=331;x<=367;x+=18){
    const y=yStop[k]-36
    px(g,x-4,y-5,8,10,'#ffdc76');px(g,x-4,y,8,1,'#bc5b31');px(g,x,y-5,1,10,'#bc5b31')
    glow(g,x,y,night?20:11,night?'#ff92268a':'#ff932852')
   }
  }
  if(night)for(const [x,y] of [[66,61],[95,60],[135,54]]){
   px(g,x-1,y-1,3,4,'#e7af67');px(g,x,y,1,2,'#fff5ab')
   glow(g,x,y,14,'#ff8d2ca0')
  }
  // Reflect the last sliver of sunlight in the miniature lake.
  for(let i=0;i<22;i++){
   const k=.5+.5*sin(i*6.9+t*3.4)
   if(k>.54)px(g,632+32*cos(i*7.51),148+71*(i/22),round(k*8),1,night?'#b5eaffab':'#fff7b4c8')
  }
  const phase=t*.084,progress=.5-.47*cos(phase)
  const x=897-progress*291,y=25-progress*15+8*sin(progress*PI)
  for(let i=0;i<291;i+=3)line(g,897-i,25-i*15/291+8*sin(i*PI/291),894-i,25-(i+3)*15/291+8*sin((i+3)*PI/291),'#32151f',1.6)
  for(const [cx,cy] of [[606,10],[897,25]]){
   line(g,cx-6,cy+60,cx,cy-3,'#522322',3);line(g,cx+6,cy+60,cx,cy-3,'#522322',3)
   for(let i=0;i<5;i++){line(g,cx-i,cy+11*i,cx+i,cy+10+11*i,'#482022',1);line(g,cx+i,cy+11*i,cx-i,cy+10+11*i,'#482022',1)}
   line(g,cx-6,cy+60,cx,cy-3,'#efac68')
   px(g,cx-4,cy-2,9,3,'#271921')
   px(g,cx-1,cy-4,3,2,'#ff5430')
  }
  line(g,x,y,x,y+9,'#301520',2);px(g,x-3,y,6,4,'#411923')
  px(g,x-10,y+9,20,14,'#441521')
  px(g,x-9,y+9,18,12,'#e95024');px(g,x-10,y+8,20,2,'#ffdc83')
  for(const a of [-7,-1,5]){px(g,x+a,y+10,4,7,'#431d28');px(g,x+a+1,y+11,2,5,'#ffe094')}
  px(g,x-9,y+18,18,1,'#ff9b47')
  if(night)glow(g,x,y+13,21,'#ff8c366c')
 }
 function crossing(g,approach,t){
  const a=-1.14*cap(1-approach),x=568,y=350
  signal(g,x,y,!approach)
  for(let i=0;i<7;i++){
   const v=6*cos(a),u=6*sin(a)
   line(g,x+i*v,y+i*u,x+(i+1)*v,y+(i+1)*u,i%2?'#e34b24':'#ffe5a0',4)
  }
  if(approach&&sin(t*12)>.2)glow(g,x,y-12,17,'#ff5016b6')
 }
 function delivery(g,y){
  // The service lane ends at the timber depot. A little mail
  // van waits for the barrier and disappears into its open bay.
  px(g,569,313,36,16,'#482221')
  px(g,572,315,29,14,'#1c1720')
  px(g,567,302,40,13,'#55211e')
  for(let i=0;i<6;i++)px(g,567,302+i*2,40,1,i?'#b64b22':'#ffb35a')
  px(g,568,313,38,2,'#eb9f53')
  px(g,568,317,3,9,'#da8536');px(g,602,317,3,9,'#da8536')
  g.save();g.beginPath();g.rect(574,315,28,79);g.clip()
  px(g,579,y,17,22,'#251b20')
  px(g,580,y-3,14,21,'#eec480')
  px(g,581,y-2,12,6,'#a82c24')
  px(g,582,y,10,3,'#24343e')
  px(g,581,y+5,12,11,'#ffd796')
  px(g,583,y+7,8,6,'#c74d21')
  px(g,585,y+9,4,2,'#ffdf8f')
  px(g,581,y+17,3,2,'#ff4526');px(g,590,y+17,3,2,'#ff4526')
  g.restore()
 }
 function pup(g,x,y,t){
  const r=round(sin(t*4))
  x=round(x);y=round(y)
  dot(g,x,y,11,3,'#25121c5f')
  for(const i of [-5,3])px(g,x+i,y-4,3,5,'#722a18')
  px(g,x-6,y-9,12,7,'#722a18')
  px(g,x-5,y-9,9,5,'#ce581d')
  px(g,x-7,y-11,5,6,'#ac4215')
  px(g,x-10,y-11+r,5,4,'#e4782e')
  px(g,x+2,y-11,7,4,'#0a6b53')
  px(g,x,y-17,10,9,'#782815')
  px(g,x+1,y-18,8,6,'#d86623')
  px(g,x,y-16,11,6,'#ed8b3a')
  px(g,x-1,y-15,4,7,'#8d3217')
  px(g,x+7,y-12,6,3,'#ffa84a')
  px(g,x+11,y-12,2,2,'#321524')
  px(g,x+6,y-15,2,2,'#341626')
 }
 // Cars turn in the plane of the tracks. Project each face separately
 // so that the roof stays above the body even on the return curves.
 // Cache the tiny painted cels. The workroom has a lower eye level
 // than the overhead view at the controls.
 const stock=new Map()
 function stockCel(kind,bearing,model){
  const key=8*((model?128:0)+bearing)+kind+2
  if(stock.has(key))return stock.get(key)
  const tile=canvas(46,58),g=tile.getContext('2d')
  g.translate(23,38)
  const a=bearing*PI/64,F=cos(a),R=sin(a),pitch=model?.43:.73
  const side=F<0?-1:1,end=R<0?-1:1
  const engine=kind<0,night=kind===4,express=kind===5||kind===-2
  const w=engine?15:14
  // The full layout uses fixed screen-space couplings. Only the
  // wheelbase follows that scale. Wheel diameters, paintwork and cab
  // lettering stay on the same grid even on the steepest bends.
  const length=model?1:1/hypot(F,R*pitch)
  const point=(u,v,h)=>[F*u*length-R*v,pitch*(R*u*length+F*v)-h]
  function face(col,...verts){
   g.beginPath()
   for(const v of verts)g.lineTo(...point(...v))
   g.closePath();g.fillStyle=col;g.fill()
  }
  function roof(x0,x1,v0,v1,h,c){
   face(c,[x0,v0,h],[x1,v0,h],[x1,v1,h],[x0,v1,h])
  }
  function sidewall(x0,x1,r,lo,hi,c){
   const v=side*r
   face(c,[x0,v,lo],[x0,v,hi],[x1,v,hi],[x1,v,lo])
  }
  function endwall(u,r,lo,hi,c){
   face(c,[u,-r,lo],[u,-r,hi],[u,r,hi],[u,r,lo])
  }
  function casing(x0,x1,r,lo,hi,c,shade,top){
   sidewall(x0,x1,r,lo,hi,c)
   endwall(end<0?x0:x1,r,lo,hi,shade)
   roof(x0,x1,-r,r,hi,top)
  }
  const brass='#e5af57',rim='#fff2ab',edge='#271626'
  roof(-w-1,w+1,-9,10,0,'#280f16ac')
  casing(-w-1,w+1,5,2,4,'#281820','#361923','#382631')
  for(const u of engine?[-10,0,10]:[-9,9]){
   const [x,y]=point(u,6*side,2.8)
   g.save();g.translate(x,y);g.transform(F,pitch*R,0,1,0,0)
   dot(g,0,0,3.6,3.6,'#24141b')
   dot(g,0,.3,2.75,2.75,'#c78d53')
   dot(g,0,.6,2.15,2.15,'#39202a')
   dot(g,.2,.6,1,1,'#f3c57c')
   g.restore()
  }
  casing(-w,w,7,4,6,express?'#142947':engine?'#b5361c':'#502021','#631f16',brass)
  sidewall(-w,w,7,5,6,'#f9bb58')
  if(engine){
   // Round the boiler in strips. The two brass bands wrap right
   // over the top and the smokestack sits between them and the lamp.
   function boiler(){
    casing(-3,14,5,6,12,'#0a2426','#301f20','#25504c')
    const colours=express?['#0d1c3a','#1c3651','#39597d','#aecdda','#557393','#163151','#0f2543']:['#183733','#28554b','#548071','#a1ac72','#558171','#2d5744','#18382f']
    for(let j=0;j<7;j++){
     const v=-5+j*10/7,V=v+10/7,h=11+Math.sqrt(max(0,25-v*v)),H=11+Math.sqrt(max(0,25-V*V))
     for(const [l,r,col] of [[-3,14,colours[j]],[1,2.5,j===3?rim:brass],[11,12,j===3?rim:brass]]){
      face(col,[l,v,h],[r,v,h],[r,V,H],[l,V,H])
     }
     if(end>0)face('#2c2524',[14,v,11],[14,V,11],[14,V,H],[14,v,h])
    }
    casing(5,9,2,15,19,'#392733','#241721','#514444')
    casing(4,10,3,18,20,'#38222c','#241419','#a16a40')
    roof(5,9,-2,2,20,'#191422')
    if(end>0){
     endwall(14,3,4,6,'#e45b2e')
     endwall(14,2,8,12,'#fbd666')
    }
    if(R>-.24)dot(g,...point(14,0,11),2,2,'#fff6b4')
   }
   function cab(){
    casing(-15,-3,7,6,17,express?'#17264a':'#9e291c',express?'#0e1a31':'#60191b',express?'#b68e4b':'#c45225')
    sidewall(-14,-4,7,9,16,edge)
    sidewall(-13,-5,7,10,15,'#ffca61')
    sidewall(-13,-7,7,11,14,rim)
    sidewall(-9.5,-8.4,7,10,15,'#ac5526')
    sidewall(-13,-5,7,7,8,brass)
    if(end<0){
     endwall(-15,5,10,15,'#ffb64b')
     endwall(-15,1,10,15,'#54201b')
    }
    casing(-16,-2,8,17,19,express?'#302334':'#381a1c','#30161c',express?'#be8425':'#af3918')
    roof(-15,-3,-7,-5,19,express?'#ffec97':'#ff9f43')
    roof(-15,-3,-3,3,19,express?'#ffd262':'#df5626')
    sidewall(-16,-2,8,18,19,express?'#ffe483':'#ff9e4b')
   }
   if(end<0){boiler();cab()}else{cab();boiler()}
  }else{
   const paint=express?'#19294c':night?'#19413f':'#9b2414'
   casing(-13,13,7,6,14,paint,express?'#221c35':night?'#12212b':'#521919',edge)
   sidewall(-12,12,7,7,8,brass)
   sidewall(-13,13,7,12,14,edge)
   for(let u=-11;u<=9;u+=5){
    sidewall(u,u+3.4,7,9,13,'#ffc45f')
    sidewall(u,u+2.6,7,10,12.5,'#fff6b0')
   }
   endwall(end*13,3,6,14,edge)
   endwall(end*13,1.7,10,13,'#ffbb5c')
   casing(-14,14,8,14,15.5,edge,edge,night?'#275249':express?'#a85d23':'#ad6439')
   roof(-13,13,-6,5,15.5,night?'#47816c':express?'#efac41':'#e4a966')
   roof(-13,13,-6,-4.5,15.5,night?'#88af7a':'#ffe998')
   roof(-13,13,3,5,15.5,night?'#2c6c60':'#c88547')
   for(const u of [-8,7]){
    roof(u-1,u+2,-1.5,2,15.5,'#512d28')
    roof(u-1,u+1,-1.5,.2,16,night?'#9caa71':'#eda550')
   }
  }
  stock.set(key,tile)
  return tile
 }
 function vehicle(g,path,idx,kind,model=false){
  const i=round(idx)
  if(i>=path.length||i<0&&path===exitRail)return
  let x,y,dx,dy,k=1
  if(i<0){x=S[0]+i;y=S[1];dx=1;dy=0}
  else{
   ;[x,y,k=1]=path[i]
   const back=path[max(0,i-10)],front=path[min(path.length-1,i+10)]
   dx=front[0]-back[0];dy=front[1]-back[1]
  }
  const pitch=model?.43:.73
  const a=atan2(dy/pitch,dx),bearing=(128+round(a*64/PI))%128
  const art=stockCel(kind,bearing,model)
  g.save()
  g.translate(round(x),round(y));g.scale(k,k)
  g.drawImage(art,-23,-38)
  if(kind<0&&sin(a)>-.24){
   const lamp=model?16:16/hypot(cos(a),sin(a)*pitch)
   glow(g,lamp*cos(a),pitch*lamp*sin(a)-11,13,'#ffb543b5')
  }
  g.restore()
 }
 function train(g,path,distance,gold,night){
  const load=gold?[-2,5,5,5]:night?[-1,4,4,4]:[-1,3,3]
  const indices=load.map((v,i)=>[i,distance-i*32,v])
  const y=q=>path[cap(round(q[1]),0,path.length-1)][1]
  indices.sort((a,b)=>y(a)-y(b))
  for(const [,d,k] of indices)vehicle(g,path,d,k)
 }
 // Trace the *painted* rails, down to the trestle behind the fir.
 // Convert the projected curve to running length. Each unit travels
 // less distance on screen in the far valley and on a vertical bend.
 const small=(()=>{
  const rail=curve([645,356],[617,361,577,369,577,386],
   [577,400,605,405,644,405],[984,405],
   [1042,405,1064,397,1064,377],[1064,349,1032,354,1013,334],
   [1008,327,955,325,940,324],[922,323,910,333,884,334])
  const out=[]
  let d=0
  for(let i=1;i<rail.length;i++){
   const [x,y]=rail[i-1],[X,Y]=rail[i]
   const k=x<800||y>389?1:1-.43*cap((389-y)/59)
   const span=hypot(X-x,(Y-y)/.43)/k
   for(;d<span;d++)out.push([x+(X-x)*d/span,y+(Y-y)*d/span,k])
   d-=span
  }
  return out
 })()
 let valleyTime=0
 // The lamp runs along the actual outgoing rail, even at a thrown
 // point. Its warm reflection is shorter on the far viaduct.
 function runningLight(g,path,at,mini){
  if(at<0||at>=path.length)return
  for(const d of [32,23,16]){
   const point=path[round(at)+d]
   if(!point)continue
   const [x,y,k=1]=point
   glow(g,round(x),round(y-2*k),round((mini?13:19)*k),d>30?'#ffba4828':'#ffbe4842')
   px(g,x-3*k,y-3*k,round(6*k),1,'#ffe18b86')
  }
 }
 function mini(g,s,t){
  valleyTime=t
  const paused=s.calm,night=s.discover.nightLine
  g.save()
  const d=paused?306:floor((t*55)%(small.length+155))
  const gold=express(s.discover)
  const coaches=[0,1,2,3].map(j=>[d-33*j,j?(gold?5:night?4:3):gold?-2:-1])
   .filter(([i])=>i>=0&&i<small.length).sort(([a],[b])=>small[a][1]-small[b][1])
  for(const [i,k] of coaches){
   const [x,y]=small[i]
   g.save()
   if(x<653&&y<383){
    // The opening in the masonry hides the consist until it emerges.
    g.beginPath();g.moveTo(548,405);g.lineTo(548,321)
    g.lineTo(616,321);g.lineTo(616,332)
    g.quadraticCurveTo(628,333,628,346)
    g.lineTo(628,361);g.lineTo(638,365);g.lineTo(638,405);g.clip()
   }
   if(x>855&&y<370){
    // Occlusion by the pine ahead of the bridge and its far abutment.
    g.beginPath();g.moveTo(909,291);g.lineTo(1096,291);g.lineTo(1096,390)
    g.lineTo(1033,390);g.lineTo(1030,360);g.lineTo(1026,357);g.lineTo(1029,357)
    g.lineTo(1023,351);g.lineTo(1025,352);g.lineTo(1021,346);g.lineTo(1022,347)
    g.lineTo(1020,341);g.lineTo(1017,348);g.lineTo(1018,348);g.lineTo(1013,354)
    g.lineTo(1016,353);g.lineTo(1011,361);g.lineTo(1007,376);g.lineTo(907,376)
    g.lineTo(913,344);g.lineTo(910,340);g.lineTo(912,340);g.lineTo(908,335)
    g.lineTo(911,336);g.lineTo(907,330);g.lineTo(909,330);g.lineTo(905,319);g.clip()
   }
   if(k<0&&s.basementArt==='refined')runningLight(g,small,i,true)
   vehicle(g,small,i,k,true)
   g.restore()
  }
  if(!paused){
   for(let i=0;i<9;i++){
    if(cos(i*13+t*4)>.12)px(g,918+sin(i*32+t*.3)*7,371+i*2,4,1,'#fff2b69f')
   }
  }
  if(night){glow(g,612,346,27,'#52fdbd88');px(g,614,339,3,4,'#c3ffd3')}
  g.restore()
 }
 const h=192
 function cabinet(){
  const c=canvas(480,h),g=c.getContext('2d')
  const brass=grad(g,0,0,0,h,'#593124','#ffeaa0','#be6126','#4b2019')
  px(g,0,0,480,h,grad(g,0,0,0,h,'#9c5429','#6f3220','#38191d'))
  for(let j=1;j<h-1;j+=3)px(g,(j*141)%240,j,240,1,j%5?'#41161925':'#ed9a453d')
  px(g,8,5,464,h-11,brass)
  px(g,9,6,462,h-14,grad(g,0,5,0,h-8,'#796450','#4a4740','#3a3430','#292328','#191821'))
  for(let j=0;j<500;j++)px(g,11+(j*139)%400,9+(j*143)%(h-21),(j*57)%55,1,j%3?'#1811190d':'#f9e1b309')
  for(const x of [17,463])for(const y of [14,h-17]){
   dot(g,x,y,4.6,4.6,'#21121d')
   dot(g,x-.3,y-.6,3.5,3.5,'#a58760')
   px(g,x-1,y-2,2,1,'#eec980')
   line(g,x-2,y+2,x+2,y-2,'#493032',1.4)
  }
  return c
 }
 // The boards of the trestle it stands on, out to the edges of the
 // screen and in pixels the size of the railway's own.
 function trestle(c,w,h){
  c.width=w;c.height=h
  const g=c.getContext('2d'),deep=66
  const pr=i=>{const v=sin(i*91.7+4.2)*24634.63;return v-floor(v)}
  // Count from the middle, so that a resize never reshuffles the grain.
  const X=round(w/2),Y=round(h/2),rows=Math.ceil(Y/deep)
  for(let k=-rows;k<rows;k++){
   const y=Y+k*deep,long=430,shift=round(pr(k+50)*long)
   for(let n=-Math.ceil(X/long)-1;n<=Math.ceil(X/long);n++){
    const x=X+n*long+shift,id=k*37+n*11+400
    px(g,x,y,long,deep,['#5d2c1c','#6a3420','#532619','#64301e'][floor(pr(id)*4)])
    // Long streaks, bowed a little around a knot in some of the boards.
    const knot=pr(id+7)>.62?x+60+pr(id+8)*300:null,eye=y+20+pr(id+9)*28
    for(let j=0;j<46;j++){
     const v=y+4+pr(id*3+j)*(deep-9),a=x+pr(id*5+j)*long*.8,span=30+pr(id*7+j)*130
     const ink=['#7d412766','#3d1a1666','#8d4b2a4d','#33151480'][j%4]
     for(let u=0;u<span&&a+u<x+long-3;u+=6){
      const near=knot==null?0:max(0,1-abs(a+u-knot)/44)
      px(g,a+u,v+near*near*(v<eye?-7:7),6,j%5?1:2,ink)
     }
    }
    if(knot!=null)for(const [rx,ry,ink] of [[13,6,'#7b3e26'],[11,5,'#381716'],[8,3,'#5c2a1c'],[4,2,'#241012']])dot(g,round(knot),round(eye),rx,ry,ink)
    px(g,x,y,long,1,'#8f4e2e');px(g,x,y+deep-3,long,3,'#241014')
    px(g,x+long-2,y,2,deep,'#241014');px(g,x,y,1,deep-3,'#7f432a')
    for(const u of [9,long-13])for(const v of [12,deep-17]){
     px(g,x+u,y+v,3,3,'#1e0e13');px(g,x+u,y+v,2,1,'#a8673f')
    }
   }
  }
  const lamp=g.createRadialGradient(X,Y,0,X,Y,hypot(X,Y))
  lamp.addColorStop(.35,'#12081300');lamp.addColorStop(1,'#12081390')
  px(g,0,0,w,h,lamp)
 }
 function keycap(g,x,y,w,h,text,k=0){
  const down=k===1
  const colors=[['#fff2c6','#e6c28b','#ac6c43','#4d2618'],['#ffc776','#f98630','#9b431c','#371621'],['#fbdb93','#bb4e23','#8a291e','#ffefbc']][k]
  px(g,x,y,w,h,'#160f19')
  px(g,x+2,y+2,w-4,h-5,colors[2])
  y+=down?3:0
  px(g,x+2,y+1,w-4,h-8,grad(g,x,y,x,y+h,colors[1],colors[1],colors[2]))
  px(g,x+2,y+1,w-4,2,colors[0]);px(g,x+2,y+1,1,h-8,colors[0])
  label(g,text,x+w/2,y+h/2+4,20,colors[3],w-12)
 }
 const arms=[67,161,255]
 function transformer(g,bg,n,blades,speed,run,blow){
  g.drawImage(bg,0,0)
  const Y=blades.map(p=>round(117-p*53))
  for(const [i,x] of arms.entries()){
   label(g,'ABC'[i],x,36,24)
   px(g,x-9,46,18,91,'#8d7352');px(g,x-8,47,16,89,'#160e16')
   px(g,x-2,57,4,69,'#392628')
   if(i===2)continue
   // The arrows are punched into the caps of the two ratchet rods.
   const X=arms[i+1],y=Y[i],v=Y[i+1]
   line(g,x,y+3,X,v+3,'#1e131a',10)
   line(g,x,y,X,v,'#754630',9)
   line(g,x,y-1,X,v-1,'#d49749',6)
   line(g,x,y-3,X,v-3,'#ffe496',1.5)
   const m=x+47,b=round((y+v)/2)
   dot(g,m,b,10,10,'#341d19');dot(g,m,b,8,8,'#b47737')
   px(g,m-5,b-1,7,3,'#ffdf93')
   for(let j=0;j<=4;j++)px(g,m+1+j,b-4+j,1,9-j*2,'#ffedac')
   px(g,x+23,26,43,3,'#f2b95c')
   for(let j=0;j<7;j++)px(g,x+66+j,21+j,1,13-j*2,'#ffd882')
  }
  for(const [i,x] of arms.entries()){
   const on=n&(1<<i),y=Y[i]
   px(g,x-25,y-12,50,32,'#1a111a')
   px(g,x-24,y-13,48,29,grad(g,x,y-13,x,y+16,'#ffce74','#e96524','#a0351e','#632218'))
   px(g,x-22,y-10,44,2,'#ffd583')
   for(let j=-2;j<3;j++)px(g,x-22,y+1+j*2,44,1,'#59212054')
   for(let j=0;j<9;j++){
    const dy=(on?1:-1)*(j-4)
    px(g,x-j,y+dy,1+j*2,1,'#fff3ba')
   }
   const live=i===0||!!(n&1)===(i===1)
   px(g,x-39,145,78,27,'#28191d')
   px(g,x-39,172,78,1,'#835331')
   label(g,on?['B','NORTH','LAKE'][i]:['C','CAMP','CEDAR'][i],x,166,20,live?'#ffda87':'#c39b7d',69)
  }
  line(g,307,15,307,175,'#1c1521',2);line(g,308,16,308,175,'#8b7457')
  const x=385,y=79
  for(let j=0;j<=20;j++){
   const a=PI*(.82+1.36*j/20)
   const r=j%5?44:40
   line(g,x+cos(a)*r,y+sin(a)*r,x+cos(a)*49,y+sin(a)*49,j%5?'#c7ab87':'#ffdda1',j%5?1.5:3)
   if(!(j%5))label(g,String(j/5),x+60*cos(a),y+60*sin(a)+7,20,j===round(speed)*5?'#ffc34b':'#ffe5b5')
  }
  dot(g,x,y+5,40,41,'#160f17')
  dot(g,x,y,40,40,grad(g,x-26,y-32,x+33,y+33,'#ffe5a1','#703620','#feba68','#6a3c30'))
  dot(g,x,y,37,37,'#201922')
  for(let i=0;i<42;i++){
   const a=PI*i/21
   line(g,x+32*cos(a),y+32*sin(a),x+36*cos(a),y+36*sin(a),i>21?'#856752':'#473339',1.2)
  }
  dot(g,x,y,31,31,grad(g,x-19,y-30,x+19,y+30,'#786354','#493b34','#1e1720','#3a302a'))
  const a=PI*(.82+1.36*speed/4)
  line(g,x+9*cos(a),y+9*sin(a),x+34*cos(a),y+34*sin(a),'#ffe8a8',4)
  dot(g,x,y,4.6,4.6,run?'#ff9c43':'#3a2b25')
  if(run)glow(g,x,y,12)
  label(g,'SPEED',385,136,17,'#f5d19d')
  keycap(g,322,142,128,38,'WHISTLE',blow?1:0)
 }
 // Paint the bevels and the wear on the five parts in the velvet tray.
 // A missing part is just the cutout. Found pieces still have to be fitted.
 function token(g,i,x,y,solid){
  g.save();g.translate(x,y)
  const p=(x,y,w,h,c)=>px(g,x,y,w,h,solid?c:'#76544b')
  const edge='#4c2a24',glint='#fff1a6',brass='#edb449'
  if(i===0){
   for(let j=-2;j<=2;j++){
    p(j*9-3,-15,7,31,edge);p(j*9-3,-15,6,29,'#a85933');p(j*9-3,-15,2,29,'#e99849')
   }
   for(const y of [-10,6]){
    p(-26,y,52,6,'#563836');p(-26,y,52,4,'#98abb6');p(-26,y,52,1,'#fff1cc')
    for(let j=-2;j<=2;j++)p(j*9-1,y+1,2,2,'#4c4557')
   }
  }else if(i===1){
   for(const k of [-1,1])p(k*21-3,-5,6,20,edge)
   for(let j=-23;j<=23;j++){
    const h=round(22*(1-(j/23)**2))
    if(j%6===0)p(j-1,6-h,3,h+3,'#cf7126')
    p(j,4-h,1,7,'#9b4d20');p(j,3-h,1,5,brass);p(j,3-h,1,2,glint)
   }
   p(-26,8,52,7,'#ad5d20');p(-26,8,52,4,brass);p(-26,8,52,1,glint)
   for(let j=-23;j<=23;j+=7)p(j,10,2,2,edge)
  }else if(i===2){
   p(-10,-11,6,23,edge);p(-10,-11,3,23,glint)
   p(-17,-19,20,25,'#16131c');p(-20,12,26,7,'#b05d25');p(-20,12,26,2,glint)
   for(let j=0;j<3;j++){
    p(-12,-17+j*8,10,6,['#dd3517','#fabc3d','#378862'][j])
    p(-10,-16+j*8,4,2,['#ffdb91','#fff2b6','#86ee95'][j])
   }
   for(let j=0;j<6;j++)p(-5+5*j,5-2*j,5,5,j%2?'#fff4d1':'#d34520')
  }else if(i===3){
   p(-22,-15,44,31,'#bd864e');p(-22,-15,43,28,'#ffeab4')
   p(-19,-12,37,6,'#b33b1f')
   for(let j=-1;j<=1;j++){
    p(-18,2+5*j,9,2,'#964737');p(-7,2+5*j,24,2,edge)
   }
  }else{
   for(const k of [-16,12])p(k,-4,4,20,brass)
   p(-25,-15,50,24,edge);p(-24,-14,48,21,'#eebb60');p(-22,-12,44,17,'#24364b')
   if(solid)label(g,'HALT',0,1,14,'#ffefa7',38)
  }
  g.restore()
 }
 function cards(g){
  g.save();g.translate(62,118)
  for(const a of [-.11,.14,0]){
   g.save();g.rotate(a)
   px(g,-31,-23,65,51,'#2b1c20');px(g,-31,-26,64,49,'#a86d40')
   px(g,-30,-26,62,47,'#ffe7b6')
   g.restore()
  }
  px(g,-27,-23,56,37,grad(g,0,-23,0,14,'#358cc0','#8fd5e8','#f5c466'))
  for(let x=-27;x<29;x++){
   const y=round(-12+6*sin(x*.22))
   px(g,x,y,1,14-y,'#3d7781')
   px(g,x,y,1,2,'#f5d298')
   const b=round(1.7*sin(x*.23)+4*cos(x*.12))
   px(g,x,b,1,14-b,'#285654')
   px(g,x,8,1,6,'#42879f')
  }
  for(const x of [-15,18]){
   for(let j=0;j<11;j++)px(g,x-floor(j*.54),-12+j,1+j,2,'#183c32')
   px(g,x,-2,2,8,'#522625')
  }
  px(g,-4,-26,5,48,'#891d15');px(g,-3,-26,2,48,'#ef4820')
  px(g,-32,-4,64,4,'#9d1817');px(g,-32,-3,64,1,'#ef4820')
  for(const k of [-1,1]){
   for(const [w,c] of [[4,'#931719'],[2,'#ff5430']]){
    line(g,0,-3,k*11,-11,c,w);line(g,k*11,-11,k*17,-6,c,w);line(g,k*17,-6,0,-2,c,w)
    line(g,0,-2,k*10,9,c,w)
   }
  }
  label(g,'PHOTOS',0,50,17,'#ffe9bb',77)
  g.restore()
 }
 const socket=i=>146+69*i
 function tray(g,d,pending){
  for(const [i,part] of parts.entries()){
   const x=socket(i),done=fitted(d,i),held=d[part[0]]&&!done
   px(g,x-33,85,66,62,held?'#ffe29a':'#ad8458')
   px(g,x-33,84,66,62,'#150e19')
   px(g,x-31,86,62,57,grad(g,0,86,0,143,...(held?['#74422c','#a56f3e']:['#372223','#4a3028'])))
   px(g,x-28,90,56,50,held?'#532220':'#1c131a')
   if(done){
    const r=18
    dot(g,x,115,r,r,'#805132');dot(g,x,113,r-1,r-1,'#d7984b')
    line(g,x-9,113,x-3,120,'#3f2c26',4);line(g,x-4,120,x+9,106,'#3f2c26',4)
   }else{
    token(g,i,x,115,held&&pending!==i)
    if(!held){
     px(g,x-28,90,56,2,'#120c15')
     px(g,x-27,140,55,1,'#84594a')
    }
   }
   if(i)px(g,x-35,151,1,18,'#664633')
   label(g,held?'FIT':part[1],x,168,held?19:17,held?'#ffcb6c':done?'#c7ad87':'#ffdfab',59)
  }
 }
 function ticket(g,step){
  px(g,111,85,351,87,'#160f19')
  px(g,112,85,349,83,grad(g,112,85,461,165,'#deb278','#ffeabb','#efcd8d'))
  px(g,114,87,345,3,'#ab4026')
  for(let i=0;i<4;i++){
   const x=156+i*87
   if(i)for(let j=0;j<11;j++)px(g,x-44,90+j*7,1,4,'#a05e36')
   const live=step===i,done=i<step
   if(live)px(g,x-39,91,79,69,'#ffca70')
   label(g,times[i],x,113,20,live?'#972514':'#602e1e',77)
   if(done){
    dot(g,x,136,11,11,'#996832')
    dot(g,x,137,10,10,'#25161b')
    px(g,x-4,145,8,2,'#fff6c5')
   }else if(live){
    for(let j=0;j<=10;j++)px(g,x-j,127+j,2*j+1,1,'#a7331b')
    px(g,x-3,137,7,8,'#a7331b')
   }else dot(g,x,134,4,4,'#b07b42')
  }
  for(const x of [113,459])dot(g,x,125,6,6,'#20131b')
  line(g,114,156,458,156,'#b07e42',1.5)
  px(g,117,157,339,8,'#d6995a')
  for(let j=0;j<14;j++)px(g,123+j*25,161,12,2,'#774021')
 }
 function readout(g,bg,d,title,msg,key,green,pending){
  g.drawImage(bg,0,0)
  px(g,24,15,314,62,'#906447');px(g,24,14,314,61,'#130e16')
  px(g,26,17,310,55,grad(g,0,16,0,72,'#241819','#332317','#201617'))
  dot(g,42,32,6,6,green?'#9be979':'#ef5726')
  glow(g,42,32,16,green?'#86f54b74':'#ff66377c')
  label(g,title,189,41,22,'#ffb658',270)
  label(g,msg,181,64,18,'#ffe5ae',296)
  keycap(g,346,15,109,62,key,key==='SEND'?2:key==='HOLD'?1:0)
  cards(g)
  if(d.railFitted===all)ticket(g,d.railCall||0)
  else tray(g,d,pending)
 }

 // In the finished valley the real passing train is visible on a
 // smaller viaduct in the distance. Use the window's clock, including
 // its local with a short stop every third journey.
 let viaduct,banks
 function local(g,s,t,night){
  if(!viaduct){
   viaduct=canvas(192,31)
   const c=viaduct.getContext('2d')
   for(let j=0;j<8;j++){
    const x=j*24
    px(c,x,3,5,26,'#432f24');px(c,x+1,3,2,26,'#8f6547')
    line(c,x+2,4,x+24,26,'#44342c',2);line(c,x+24,4,x+2,26,'#41352c',2)
    line(c,x+2,3,x+24,25,'#c89666');line(c,x+24,3,x+2,25,'#c89666')
   }
   px(c,0,0,192,4,'#34201c');px(c,0,0,192,1,'#e9ad74')
   banks=canvas(201,55)
   const b=banks.getContext('2d')
   for(const x of [21,159]){
    dot(b,x+10,45,17,3,'#48281c58')
    for(let j=0;j<5;j++)for(let i=0;i<3;i++){
     const k=x+i*6-(j%2)*2,y=23+j*4
     px(b,k,y,6,4,'#342620');px(b,k,y,5,3,'#725848');px(b,k,y,4,1,'#bd8f5b')
    }
   }
   tree(b,22,44,.86);tree(b,33,48,.68)
   tree(b,160,46,.64);tree(b,171,45,.74)
  }
  g.drawImage(viaduct,166,23,146,24)
  const elapsed=t%82,slow=floor(t/82)%3===1
  const ease=u=>u<0?u-1:u<2?-1+u-u*u/4:0
  const phase=slow?(elapsed<10?ease(elapsed-5):-ease(18-elapsed)):elapsed-6
  if(!s.calm&&abs(phase)<5.5){
   const car=window.ValleyRail?.consist?.(night?'night':'day')
   if(car){
    g.save();g.beginPath();g.rect(166,9,146,14);g.clip()
    g.drawImage(car,round(210+phase*22),16,58,7)
    g.restore()
   }
  }
  g.drawImage(banks,145,0)
 }
 function open(s,api){
  api.show('Valley railway',host=>layout(host,s,api))
 }
 function layout(host,s,api){
  const d=s.discover
  if(d.nightLine||d.railCall>0){
   d.railFitted=all
   for(const [key] of parts)d[key]=true
  }
  d.railFitted=(d.railFitted||0)&all
  d.railCall=d.nightLine?4:cap(d.railCall||0,0,3)
  const restored=()=>d.railFitted===all
  const dispatch=()=>restored()&&!d.nightLine
  const root=make('div','model-bench'),casework=make('section','model-cabinet')
  const glass=canvas(960,400),left=canvas(480,h),right=canvas(480,h)
  const game=glass.getContext('2d'),toggles=left.getContext('2d'),meter=right.getContext('2d')
  const paper=make('div','model-paper'),tokenView=canvas(62,50)
  tokenView.className='model-fitting'
  tokenView.hidden=paper.hidden=true
  const background=cabinet()
  const unwatch=PanelType.watch(glass,left,right)
  const narrow=matchMedia('(max-width: 690px), (max-height: 410px)')
  const boards=canvas(1,1);boards.className='model-boards'
  root.append(boards,casework,paper,tokenView);casework.append(glass,left,right);host.append(root)
  const bench=new ResizeObserver(()=>{
   const unit=960/casework.clientWidth
   if(root.clientHeight&&isFinite(unit))trestle(boards,Math.ceil(root.clientWidth*unit),Math.ceil(root.clientHeight*unit))
  })
  bench.observe(root)
  for(const [el,label] of [
   [glass,'Cedar Valley railway. H shows the timetable or the photographs. W sounds the whistle.'],
   [left,'A moves A and B, B moves B and C, C moves alone. Up and down change speed.'],
   [right,'Space or Enter to send or pause. P opens the photos. Keys 1 to 5 inspect or fit the track, bridge, signal, timetable and station sign.']
  ]){
   el.setAttribute('aria-label',label);el.tabIndex=0
  }
  const view=make('span','model-live');view.setAttribute('role','status');root.append(view)
  let frame,last=performance.now(),t=0,dead=false,drag,pending,post
  let speed=dispatch()?3:2,cruising=speed,moved=false,dial=speed,n=d.railPoints??(dispatch()?4:2)
  let painting,notice='',until=0,active=!dispatch()&&!s.calm,dist=0,dest=route(n),rolling=0
  let coast=false,returning=false,completeAt=-1,blown=0,crossed=false,knock=0,platform=false
  let dwell=0,van=385,deliveryAt=0,meterKey='',controlKey='',blue=dispatch()?1:0
  const switches=[0,0,0]
  function setBlades(dt){
   for(let i=0;i<3;i++){
    const goal=(n>>i)&1
    switches[i]+=cap(goal-switches[i],-dt*6.4,dt*6.4)
   }
  }
  setBlades(1)
  const artwork=new Image()
  const refined=s.basementArt==='refined'
  artwork.onload=()=>{if(!dead){painting=scenery(artwork,d,refined);draw()}}
  artwork.onerror=()=>{if(!dead)notify('Please reopen the model',5)}
  const save=()=>api.save()

  function tone(hz,len=.3,gain=.03,delay=0,end=hz){
   const c=window.Sound?.ctx
   if(!c||!Sound.effectsBus||!s.fx||s.muted)return
   const o=c.createOscillator(),a=c.createGain(),at=c.currentTime+delay
   o.frequency.value=hz;o.type='triangle'
   o.frequency.setValueAtTime(hz,at)
   o.frequency.linearRampToValueAtTime(end,at+len)
   a.gain.setValueAtTime(.0001,at);a.gain.linearRampToValueAtTime(gain,at+min(.045,len*.08))
   a.gain.exponentialRampToValueAtTime(.0001,at+len)
   o.connect(a);a.connect(Sound.effectsBus);o.start(at);o.stop(at+len+.03)
   o.onended=()=>{o.disconnect();a.disconnect()}
  }
  function whistle(long=false){
   const root=long?329.6:440
   for(const f of [1,1.198,1.497]){
    tone(root*f,long?2.8:1.4,.045,0,root*f*.954)
    tone(root*f,long?1.9:.8,.021,long?.95:.34,root*f*.964)
   }
   blown=t+1
  }
  function chime(){
   for(let i=0;i<4;i++)tone([392,493.88,587.33,783.99][i],.8,.049,i*.135)
  }
  function notify(msg,duration=2.7){
   notice=msg;until=t+duration
  }
  const target=()=>route(n)
  const opposite=()=>Boolean(n&2)!==Boolean(n&4)
  const clear=()=>dispatch()?opposite()&&(target()!==3||d.railCall===3):target()!==3||d.nightLine
  const waiting=()=>parts.findIndex(([k],i)=>d[k]&&!fitted(d,i))
  const missing=()=>parts.findIndex((_,i)=>!fitted(d,i))
  function closePaper(){
   if(paper.hidden)return
   api.fx('page',.55);post?.destroy();post=null
   paper.hidden=true;paper.replaceChildren()
   casework.inert=false;glass.focus({preventScroll:true})
  }
  function paperBase(){
   if(pending||dead)return false
   if(!paper.hidden)closePaper()
   api.fx('page',.7);paper.hidden=false;casework.inert=true
   return true
  }
  function photos(start){
   if(!paperBase())return
   const id=start||(d.nightLine?'halt':parts[missing()]?.[3]||'shed')
   post=RailPostcards.open(paper,s,api,{start:id,close:closePaper})
   paper.querySelector('.bas-turn')?.focus({preventScroll:true})
  }
  function timetable(){
   if(!paperBase())return
   const punched=times.map((time,i)=>'<li'+(i===d.railCall?' aria-current="step"':'')+'><strong>'+time+'</strong><span>'+(i<d.railCall?names[calls[i]]:'—')+'</span></li>').join('')
   paper.innerHTML='<article class="model-slip"><div>No. 8 &nbsp; / &nbsp; CEDAR VALLEY RAILWAY</div>'+
    '<h2>The Night Line</h2><ol>'+punched+'</ol>'+
    '<p>Call at Camp, Lake and Cedar once each. Leave <b>eight minutes</b> between Cedar and Camp, in that order. Save the last call for '+(fitted(d,4)?'<b>Hollow Halt</b>.':'the mountain.')+'</p>'+
    (d.nightLine?'<p>There’s a whistle outside. The train is waiting at Hollow Halt, past Signal Works on the old forest road.</p>':
    !restored()?'<p>The first call can wait until the whole railway is back together. The red string holds four photographs.</p>':
    '<h3>Dispatch notes</h3><p>A moves B with it. B moves C with it. C moves alone. Keep <b>B and C opposite</b> to clear the signal.</p><p>The lit platform is your destination. Press <b>Send</b> for one trip. The clock waits for you between calls.</p>')+
    '<footer><button type="button">Return to railway</button></footer></article>'
   const button=paper.querySelector('button')
   button.onclick=closePaper
   button.focus({preventScroll:true})
   paper.scrollTop=0
  }
  function inspect(i){
   if(pending?.i===i)return
   if(pending)finishFit()
   if(fitted(d,i)){
    if(i===3||restored())timetable()
    else photos(parts[i][3])
    return
   }
   if(!d[parts[i][0]]){photos(parts[i][3]);return}
   if(!painting)return
   api.fx('cloth',.65)
   const g=tokenView.getContext('2d')
   g.clearRect(0,0,62,50);token(g,i,31,25,true)
   const r=right.getBoundingClientRect(),v=glass.getBoundingClientRect(),b=root.getBoundingClientRect()
   pending={i,at:t,x:r.left+socket(i)*r.width/480-b.left,y:r.top+115*r.height/h-b.top,
    X:v.left+parts[i][4]*v.width/960-b.left,Y:v.top+parts[i][5]*v.height/400-b.top,scale:r.width/480}
   tokenView.hidden=!!s.calm
   fitMotion()
  }
  function finishFit(){
   const i=pending.i
   d.railFitted|=1<<i
   tokenView.hidden=true;pending=null
   if(!dead){
    painting=scenery(artwork,d,refined)
    api.fx('plug',.68);tone(415,.26,.029,.06);tone(622,.36,.027,.17)
    if(restored()){
     // One last trip to the apron. The first call waits until every
     // axle has cleared the points, regardless of the chosen speed.
     if(!active||dist<16||dest===3){dist=0;active=false}
     speed=cruising=3;d.railPoints=n=4
     if(!active)dest=target();else coast=true
     notify(handWords('Tap the ticket below','H to read the ticket'),3.6);chime()
    }else notify(['Fresh rail on the spur','The span seats in stone','The crossing bell rings','On the station board','Hollow Halt · due north'][i])
   }
   save()
  }
  function fitMotion(){
   if(!pending)return
   const {at,x,y,X,Y,scale}=pending,u=s.calm?1:cap((t-at)/.49)
   if(u>=1){finishFit();return}
   const v=u*u*(3-2*u)
   const l=round(x+(X-x)*v-31),top=round(y+(Y-y)*v-25-40*sin(PI*v))
   tokenView.style.transform='translate('+l+'px,'+top+'px) scale('+scale*(1+.45*sin(PI*v))+')'
  }
  function setSpeed(a){
   const next=round(cap(a,0,4))
   if(next!==speed){speed=next;api.fx('click',.5)}
   if(!speed)rolling=0
   else cruising=speed
  }
  function flip(i){
   if(pending)return
   // Keep wheels from changing branches once the lead truck has
   // passed a blade. Freely set the following circuit further round.
   if((dispatch()&&active)||(!returning&&dist>out.length-25&&dist<out.length+390)){
    notify(dispatch()&&!speed?'Resume to clear points':'Train on the line',1.35);return
   }
   api.fx('click',.84)
   n^=[3,6,4][i]
   moved=true
   until=0
   if(i<2)tone(146+38*i,.115,.04,.08)
   if(!returning&&dist<out.length)dest=target()
   d.railPoints=n;save()
  }
  function send(){
   if(pending)return
   if(active&&speed){setSpeed(0);return}
   if(active){setSpeed(cruising);return}
   if(!clear()){
    const blocked=dispatch()?target()===3&&d.railCall<3?'Keep north for last':'B and C must be opposite':'North spur unfinished'
    tone(123,.33,.045);notify(blocked);return
   }
   active=true;crossed=false;platform=false;until=0
   api.fx('click');tone(522,.43,.06)
   if(!speed)speed=cruising
   dest=target()
  }
  function accept(){
   const step=d.railCall
   if(dest!==calls[step]){
    notify(names[dest]+' missed '+times[step],4)
    tone(220,.45,.046);tone(146,.6,.041,.14);return
   }
   d.railCall=step+1
   tone(490+90*step,.55,.06);api.fx('click')
   if(d.railCall===4){
    d.nightLine=true;completeAt=t
    whistle(true)
    // A deeper answering call, then the sound of real wheels on the
    // other side of the trees. The sleeper is ready at Hollow Halt.
    for(const f of [196,246.94,293.66]){
     tone(f,2.9,.031,2.37,f*.987)
     tone(f,1.6,.018,3.42,f*.979)
    }
    api.fx('train',.76)
    Journal.remember(s,'nightLine','A real whistle answered the model train. We can ride to Hollow Halt past Signal Works.')
   }else notify(names[dest]+' ticket punched',2.4)
   save()
  }
  function nextLap(){
   rolling=0;active=!dispatch();coast=false
   dist=0;knock=0;crossed=false;platform=false;dest=target();returning=false
  }
  function run(dt){
   fitMotion()
   dial+=(speed-dial)*min(1,dt*12)
   setBlades(s.calm?1:dt)
   const evening=dispatch()||completeAt>=0||s.minute>=1110||s.minute<325
   blue+=((evening?1:0)-blue)*(s.calm?1:min(1,dt*2.1))
   if(!s.calm&&t>=deliveryAt){
    if(van<381||returning||dist>320||(!active&&dist===0)){
     van-=dt*94
     if(van<288){van=403;deliveryAt=t+5.6}
    }
   }
   if(!active||!speed||!painting||dwell>t)return
   const L=lines[dest]
   const passenger=dispatch()&&!coast&&dest<3&&!platform&&!returning
   const blocked=!returning&&dest===3&&!d.nightLine&&!dispatch()
   const stop=returning?exitRail.length:blocked?out.length-30:passenger?L.stop:L.path.length
   const goal=[0,98,174,315,474][speed]
   const brake=blocked||passenger||dispatch()
   const limit=brake?min(goal,Math.sqrt(max(1,stop-dist)*1700)):goal
   rolling+=cap(limit-rolling,-dt*1350,dt*850)
   if(brake)rolling=min(rolling,limit)
   dist+=dt*rolling
   if(!s.calm&&dist>knock&&rolling>0){
    knock=dist+51
    tone(119,.054,.03);tone(84,.04,.022,.041)
   }
   if(!returning&&dist>=63&&!crossed&&dist<180){
    crossed=true
    if(fitted(d,2)){tone(993,.45,.027);tone(777,.3,.028,.22)}
   }
   if(dist<stop)return
   dist=stop;knock=0
   if(blocked){
    rolling=0;active=false;notify('North spur unfinished',2);return
   }
   if(passenger){
    rolling=0;dwell=t+.83;platform=true
    accept();return
   }
   if(dest===3&&!returning){
    if(dispatch())accept()
    returning=true;dist=0;rolling=0;dwell=t+(completeAt===t?4.7:1.15)
    return
   }
   nextLap()
  }

  function draw(){
   if(!painting){
    px(game,0,0,960,400,'#231524')
    label(game,'Cedar Valley Railway Co.',480,190,28)
    label(game,t<until?notice:'Warming the transformer…',480,235,20)
    return
   }
   const pulse=s.calm?0:t,night=blue>.51,small=narrow.matches
   const clearLine=clear(),step=d.railCall
   game.drawImage(painting,0,0)
   const boom=returning||(!active&&dist===0)?0:cap(min((dist+66)/68,(288-dist)/80))
   delivery(game,van)
   if(d.nightLine)local(game,s,valleyTime,night)
   if(blue>.01){
    game.globalAlpha=blue
    px(game,0,0,960,394,grad(game,0,0,0,395,'#081335a8','#120f438a','#0d144598'))
    for(const [i,y] of yStop.entries()){
     glow(game,350,y-23,57,'#ff9e3d31')
     if(calls.indexOf(i)<step)glow(game,330,y-19,37,'#ffc15b48')
    }
    game.globalAlpha=1
   }
   lights(game,pulse,night)
   if(refined){
    if(night)for(const y of yStop){
     glow(game,308,y-38,16,'#ff943472')
     px(game,307,y-41,3,5,'#ffe48a')
    }
    for(const [x,y] of [[550,192],[575,199],[593,195]]){
     for(let i=0;i<4;i++)px(game,x+sin(pulse*2+i*3)*2-1,y+i*2,4,1,i%2?'#a66e4549':'#1c324c85')
    }
   }
   for(const [i,y] of yStop.entries()){
    sign(game,415,y-36,i,small)
    destinationLamp(game,y,target()===i&&clearLine,small)
    if(fitted(d,2)&&(calls.indexOf(i)<step||target()===i&&clearLine)){
     const color=calls.indexOf(i)<step?'#abdd8b':'#ffd459'
     px(game,302,y-19,105,2,color)
     for(const x of [302,403]){
      dot(game,x,y-20,3,3,'#572b18')
      px(game,x-1,y-22,3,4,color);glow(game,x,y-20,9,color+'aa')
     }
    }
   }
   sign(game,small?342:375,22,3,small,!fitted(d,4))
   if(fitted(d,4))destinationLamp(game,79,target()===3&&clearLine,small)
   points(game,n,switches,clearLine,small)
   if(fitted(d,2)){
    crossing(game,boom,pulse)
    circuit(game,clearLine,step>=3)
   }
   pup(game,440+13*sin(pulse*.56),349+2*cos(pulse),pulse)
   const path=returning?exitRail:lines[dest].path
   const gold=express(d)
   game.save()
   if(returning||dest===3){
    // Two portals in the mountains hide the ends of the connected
    // line. Hide the smoke under the stonework with the carriage.
    game.beginPath();game.rect(0,0,960,400)
    if(returning)game.rect(101,0,59,143)
    else game.rect(456,0,60,34)
    game.clip('evenodd')
   }
   if(refined)runningLight(game,path,dist,false)
   train(game,path,dist,gold,night)
   const pos=path[floor(dist)]
   if(pos&&!s.calm&&((active&&speed)||t<blown)){
    const stack=refined?path[min(path.length-1,floor(dist)+7)]:pos
    for(let i=0;i<5;i++){
     const a=(t*1.4+i/5)%1
     game.globalAlpha=.48*(1-a)
     dot(game,stack[0]+a*10*cos(i*7.3),stack[1]-23-a*(t<blown?41:24),2+4*a,2+3*a,'#fff1c0')
    }
   }
   game.restore()
   if(fitted(d,1))beam(game,697,88,65)
   if(d.nightLine){
    const elapsed=completeAt<0?99:t-completeAt
    glow(game,489,38,elapsed<5?37+12*cos(pulse*3):15,elapsed<5?'#57ffe1b0':'#ffc9769a')
    stationClock(game,s,pulse)
   }else if(fitted(d,0)&&fitted(d,1)&&!restored()){
    // A handcar can cross the new brass span even while the rest
    // of the line is still being repaired.
    const [x,y]=north[round(149+91*cos(pulse*1.15))]
    for(const a of [-7,7])dot(game,x+a,y-1,3,3,'#251323')
    px(game,x-10,y-6,20,5,'#683120');px(game,x-10,y-7,20,3,'#ffc22d')
    px(game,x-1,y-15,3,8,'#5a3119')
    const dy=round(4*sin(pulse*5))
    line(game,x-9,y-15+dy,x+10,y-15-dy,'#311c16',3)
    line(game,x-9,y-16+dy,x+10,y-16-dy,'#ffbd4e',1)
   }
   const place=target()===3?'NORTH':names[target()].toUpperCase()
   let title='LOCAL  /  '+place,msg='Select an empty slot',key=active?(speed?'HOLD':'RUN'):'RUN'
   if(dispatch()){
    title=times[step]+'  /  '+place
    msg=!clearLine?target()===3&&step<3?'Last call goes north':'B and C must be opposite':
     !active?(step||moved?'Set points, then Send':handWords('Tap the ticket below','H to read the ticket')):platform||coast?'Returning to the yard':'No. 8 on the line'
    if(!active)key='SEND'
   }else if(d.nightLine){
    title='HOLLOW HALT  /  OPEN'
    msg='Cycle past Signal Works'
    if(completeAt>=0&&t-completeAt<7){
     msg=t-completeAt<2.4?'The clock is ticking':'A whistle in the woods'
    }else if(d.lineProgress!=null||t>=14||moved){
     title='No. 8  /  '+place;msg=d.lineProgress!=null?'Hollow Halt is open':'Cycle past Signal Works'
    }
   }else if(!clearLine)msg='The spur needs repairs'
   else if(waiting()>=0)msg='Fit the '+parts[waiting()][2].toLowerCase()
   else msg='Missing parts · see photos'
   if(t<until)msg=notice
   else if(!speed&&active)msg=handWords('Stopped · tap Run','Stopped · Space to run')
   const live=title+' · '+msg
   const busy=String(!!pending||dispatch()&&active)
   if(casework.getAttribute('aria-busy')!==busy)casework.setAttribute('aria-busy',busy)
   if(view.textContent!==live)view.textContent=live
   const control=[n,switches.map(q=>round(q*52)).join('/'),round(dial*100),active,speed,t<blown].join('/')
   const status=[live,key,step,clearLine,d.railFitted,pending?.i].join('/')
   if(control!==controlKey){
    controlKey=control;transformer(toggles,background,n,switches,dial,active&&speed,t<blown)
   }
   if(status!==meterKey){
    meterKey=status;readout(meter,background,d,title,msg,key,clearLine,pending?.i)
   }
  }
  function circuit(g,green,northOpen){
   const x=832
   px(g,x-2,297,5,29,'#462825')
   px(g,x-1,297,2,29,'#efb756')
   px(g,x-7,277,16,28,'#16151c')
   px(g,x-8,276,18,2,'#df9848')
   const live=green?2:target()===3?0:1
   for(let i=0;i<3;i++){
    const y=282+i*9,c=['#ff4626','#ffb539','#5dfa91'][i]
    dot(g,x+1,y,3.5,3.5,i===live?c:'#613631')
    if(i===live){glow(g,x+1,y,19,c+'a2');px(g,x,y-2,2,2,'#fffdbe')}
   }
   for(let j=0;j<6;j++){
    const k=green?3:0
    line(g,x+j*4,310-j*k,x+j*4+4,310-(j+1)*k,j%2?'#e54d24':'#ffe3ab',4)
   }
   signal(g,514,43,northOpen)
  }
  function stationClock(g,s,pulse){
   const x=542,y=39
   px(g,x-2,y,5,27,'#553425')
   dot(g,x,y,18,18,'#2c1e24');dot(g,x,y,16,16,'#db9441')
   dot(g,x,y,14,14,'#ffe3a1')
   for(let i=0;i<12;i++){
    const a=PI*i/6
    px(g,x+12*sin(a)-1,y-12*cos(a)-1,2,2,'#5a3526')
   }
   const clock=s.minute/60*PI*2
   for(const [a,r,c] of [[clock/12,7,'#392027'],[clock,11,'#392027'],[floor(pulse)*PI/30,11,'#cc371a']]){
    line(g,x,y,x+r*sin(a),y-r*cos(a),c,c==='#cc371a'?1:2)
   }
  }
  function runFrame(now){
   const dt=cap((now-last)/1000,0,.065)
   last=now
   if(!document.hidden&&paper.hidden){t+=dt;run(dt);draw()}
   frame=requestAnimationFrame(runFrame)
  }

  function key(e){
   const k=e.key.toLowerCase()
   if(!paper.hidden){
    if(k==='escape'||k==='h'||k==='p'){
     if(!e.repeat)closePaper()
     return true
    }
    return post?.key?.(e)||false
   }
   if(e.repeat&&!['arrowup','arrowdown'].includes(k))return true
   if(['a','b','c'].includes(k))flip('abc'.indexOf(k))
   else if(k==='h'||k==='?')fitted(d,3)?timetable():photos()
   else if(k==='p')photos()
   else if(/^[1-5]$/.test(k))inspect(Number(k)-1)
   else if(k==='arrowup')setSpeed(speed+1)
   else if(k==='arrowdown')setSpeed(speed-1)
   else if(k==='enter'||k===' ')send()
   else if(k==='w')whistle()
   else return false
   return true
  }
  function aim(el,e){
   const r=el.getBoundingClientRect()
   return [(e.clientX-r.left)*el.width/r.width,(e.clientY-r.top)*el.height/r.height]
  }
  function turn(x,y){
   let a=atan2(y-79,x-385)/PI
   if(a<.5)a+=2
   setSpeed((a-.82)*4/1.36)
  }
  left.onpointerdown=e=>{
   if(e.button!==0)return
   const [x,y]=aim(left,e)
   if(x<307)flip(cap(round((x-arms[0])/94),0,2))
   else if(y>=137)whistle()
   else{
    drag={id:e.pointerId,x,y,speed}
    left.setPointerCapture?.(e.pointerId)
    if(hypot(x-385,y-79)>=28)turn(x,y)
   }
  }
  left.onpointermove=e=>{
   if(drag?.id!==e.pointerId)return
   const [x,y]=aim(left,e)
   if(hypot(x-385,y-79)<38)setSpeed(drag.speed+(x-drag.x+drag.y-y)/23)
   else turn(x,y)
  }
  left.onlostpointercapture=left.onpointerup=left.onpointercancel=()=>{drag=null}
  // Paper can cover the spot that opened it. Wait for the click so
  // touch browsers won't forward that same tap to a newly placed button.
  right.onclick=e=>{
   if(e.button!==0)return
   const [x,y]=aim(right,e)
   if(y<80){
    if(x>339)send()
    else if(restored())timetable()
    else if(waiting()>=0)inspect(waiting())
    else photos()
   }else if(x<110)photos()
   else if(restored())timetable()
   else inspect(cap(round((x-146)/69),0,4))
  }
  glass.onclick=e=>{
   if(e.button!==0)return
   const [x,y]=aim(glass,e)
   if(x>397&&x<476&&y>318){api.fx('yip',.6);return}
   if(y<98&&x>548&&x<769){inspect(x<684?0:1);return}
   if(y<47&&x>223&&x<484){inspect(4);return}
   if(y>=230&&y<292&&x>168&&x<265){inspect(3);return}
   if((x>790&&x<877&&y>263&&y<345)||(x>536&&x<619&&y>303&&y<363)){
    inspect(2);return
   }
   for(let i=0;i<3;i++){
    const [u,v]=dots[i],[X,Y]=[A,B,C][i]
    if(min(hypot(u-x,v-y),hypot(X-x,Y-y))<37)return flip(i)
   }
   if(x>290&&x<475&&y>47&&y<330){
    const station=y>230?0:y>142?1:2
    notify(names[station]+' · '+['lower, then lower','lower, then upper','upper, then lower'][station])
   }else if((x>414&&x<562&&y<92)||(returning&&x<175&&y<151)){
    if(restored())timetable()
    else photos()
   }else whistle()
  }
  artwork.src=asset('model.png')
  draw()
  frame=requestAnimationFrame(runFrame)
  return {key,destroy(){
   dead=true;cancelAnimationFrame(frame)
   if(pending)finishFit()
   post?.destroy();unwatch();bench.disconnect()
   artwork.onload=artwork.onerror=null
   root.remove()
  }}
 }
 Discover.add({tick(s,v){if(s.room==='basement')valleyTime=v.t}})
 return {open,mini}
})()
