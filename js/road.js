/* Cedar Pass. All scenery is projected from a single horizontal camera.
   The survey positions refer to the spot on the trail directly in front
   of an object. Only the objects on the path travel at tire speed. */
window.CedarRoad=(()=>{
'use strict'
const {abs,sin,cos,max,min,floor,round,PI}=Math, {snap}=SceneRaster
const assets=['roadlake','roadtrees','roadgrove','roadflora','roadstops','roaddirt','roadbridge','roadcanopy']
const stops={yard:0,shed:3580,meadow:9260,halt:12200}
const names={yard:'Home',shed:'Signal Works',meadow:'Bluebell Meadow',halt:'Hollow Halt'}
const bridge=[9976,11136]
const crossing=x=>x>=bridge[0]&&x<=bridge[1]
// The road climbs from the signal works to a lookout, then falls away in
// both directions. Each pair is a survey position and its height. Stops
// and the bridge are level, so parking there stays easy.
const crest=5900
const survey=[0,0, 420,0, 900,10, 1370,2, 1800,36, 2430,36, 2760,18, 3160,60, 4000,60, 4680,160,
 4900,166, 5640,300, 6110,300, 6900,190, 7150,202, 7900,80, 8150,94, 8800,0, 12200,0]
function height(x){
 for(let i=2;i<survey.length;i+=2){
  if(x>survey[i])continue
  const a=survey[i-2],u=max(0,(x-a)/(survey[i]-a))
  return survey[i-1]+(survey[i+1]-survey[i-1])*(1-cos(PI*u))*.5
 }
 return survey.at(-1)
}
const slope=x=>(height(x+2)-height(x-2))*.25
// Standing water stays put for a day, so a second run can use what the
// first one taught. Rain leaves more of it. Every patch leaves one side
// of the road dry, and none lie across a stop, the crest or the bridge.
const pools=new Map()
function puddles(s){
 const wet=s.rain>.24,key=(s.day||0)*2+Number(wet)
 if(!pools.has(key)){
  pools.clear()
  const list=[]
  for(let i=0,x=560;x<stops.halt-330;i++){
   const a=(s.day||0)*41+i*7,length=88+pr(a+2)*62
   const level=crossing(x)||crossing(x+length)||abs(x-crest)<330||Object.values(stops).some(u=>abs(x-u)<350)
   if(!level&&(wet||pr(a+5)<.86))list.push({x,length,line:pr(a+3)<.5?-.46:.46,seed:a})
   x+=(wet?300:350)+pr(a+4)*230
  }
  pools.set(key,list)
 }
 return pools.get(key)
}
const inPuddle=(s,x,line)=>puddles(s).find(p=>abs(x-p.x)<p.length*.5&&abs(line-p.line)<.54)
const clamp=n=>max(0,min(1,n)),pr=i=>{const z=sin(i*33.626+73)*87843.972;return z-floor(z)}
const rect=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
function line(g,x,y,x2,y2,r,c){
 g.strokeStyle=c;g.lineWidth=r;g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.stroke()
}
function polygon(g,c,...p){
 g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1])
 g.closePath();g.fillStyle=c;g.fill()
}
function halo(g,x,y,r,color){
 const l=g.createRadialGradient(x,y,0,x,y,r);l.addColorStop(0,color);l.addColorStop(1,color.slice(0,7)+'00')
 rect(g,x-r,y-r,r*2,r*2,l)
}
function text(g,str,x,y,size,col){
 g.font='700 '+size+'px Cedar, monospace';g.textAlign='center';g.fillStyle=col;PanelType.legend(g,str,x,y,size)
}
function sheet(w,h,paint){
 const c=document.createElement('canvas');c.width=round(w*4/3);c.height=round(h*4/3)
 const g=c.getContext('2d')
 g.scale(c.width/w,c.height/h)
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high'
 paint(g,w,h)
 return c
}
let art
function build(){
 const stamp=(id,crop,w,h,tone)=>{
  const image=Scene.art(id)
  return sheet(w,h,(g,a,b)=>{
   g.drawImage(image,...crop,0,0,a,b)
   if(tone){g.globalCompositeOperation='source-atop';rect(g,0,0,a,b,tone)}
  })
 }
 const lake=stamp('roadlake',[0,0,2172,724],1788,443)
 const mountains=[0,1,2].map((i)=>stamp('roadgrove',[0,130,1672,767],500,227,['#377aba95','#225a8060','#15335030'][i]))
 const trees=[[0,0,716,932],[716,0,532,932],[1248,0,424,932]].map(c=>stamp('roadtrees',c,c[2],932))
 const plants=Array.from({length:8},(_,i)=>{
  const a=[0,530,1070,1610,2172],j=i%4
  return stamp('roadflora',[a[j],i<4?18:360,a[j+1]-a[j],326],245,148)
 })
 const houses=[[33,281,661,311],[740,107,868,482],[1663,145,476,444]].map(c=>stamp('roadstops',c,c[2]*.78,c[3]*.78))
 const dirt=stamp('roaddirt',[0,0,1086,724],837,196)
 const shadow=sheet(404,182,(g,w,h)=>{
  // Broken canopy light fixed to the ground, with longitudinal shadows.
  const mask=g.createLinearGradient(0,0,0,h)
  mask.addColorStop(0,'#19193ac4');mask.addColorStop(1,'#19173137')
  polygon(g,mask,184,0,228,0,78,h,5,h)
  for(let i=0;i<620;i++){
   const y=pr(i)*h,x=211+(pr(i+3)-.5)*320-y*.33
   if(x<5||x>w-26)continue
   const a=pr(i+99)*4+2
   rect(g,x,y,a*3,a,'#18204149');rect(g,x-3,y+2,a*1.2,a*.63,'#0c193724')
  }
 })

 const planks=stamp('roadbridge',[25,336,2126,290],1160,242)
 const canopy=stamp('roadcanopy',[0,0,2172,600],756,214,'#071e3663')
 const banks=[
  cedarBank(1824,[[0,300,-2],[143,298,1],[285,299,-1],[441,301,-2],[589,297,2]]),
  cedarBank(5600,[[0,300,1],[139,298,-1],[301,301,2],[455,299,-2],[606,300,1]]),
  cedarBank(9378,[[0,302,1],[136,300,-2],[283,299,-1]])
 ]
 return {banks,lake,mountains,trees,plants,houses,dirt,shadow,planks,canopy}

}
const ready=()=>assets.every(name=>Scene.art(name))
function load(){
 if(art)return Promise.resolve(true)
 return Promise.all(assets.map(Scene.load)).then(images=>{
  if(!images.every(Boolean))return false
  if(!art)art=build()
  return true
 })
}
function stamp(g,img,x,y,w,h,flip=false,anchor=.5){
 const l=snap(x-w*(flip?1-anchor:anchor)),t=snap(y-h)
 if(flip){g.save();g.translate(l+w,t);g.scale(-1,1);g.drawImage(img,0,0,w,h);g.restore()}
 else g.drawImage(img,l,t,w,h)
}
function tree(g,x,j,h,y,flip,upper=0){
 const ratio=[.768,.57,.455][j],center=[.464,.422,.506][j]
 stamp(g,art.trees[j],x,y,ratio*(h+upper*.24),max(h+upper*.53,upper+y+12),flip,center)
}
function field(g,x,y,i,w,flip){
 stamp(g,art.plants[i],x,y,w,w*.604,flip)
}
// Both the density and height of each row are authored along the route.
// Avoid even spacing and the reflected silhouettes of a mirrored panorama.
const tall=[
 [-905,0,557],[-613,2,484],[-412,1,430],[-266,0,537],[411,2,417],[496,0,505],
 [813,1,447],[911,1,533],[1308,0,609],[1490,2,428],[1600,2,525],[1769,1,457],
 [2670,0,470],[2773,2,555],[2831,2,434],[3015,0,584],[3121,1,457],
 [4048,0,556],[4221,0,462],[4462,2,493],[4644,1,452],[4781,0,588],[5013,2,470],
 [5190,0,531],[5297,1,446],[5468,2,418],[6418,2,431],[6574,0,512],[6690,1,470],
 [6985,0,604],[7228,2,488],[7352,1,461],[7541,0,566],[7710,1,440],[7820,1,533],
 [7990,0,642],[8232,2,506],[8510,0,540],[8702,1,439],[8780,1,449],[9680,1,453],[9808,0,503],
 [11300,0,604],[11410,2,455],[11708,1,494],[12653,0,490],[12861,2,585],[13080,1,551]
]
function shade(x){
 let a=0
 for(const [u,j] of tall){
  if(abs(u-x)>370)continue
  a=max(a,clamp(1-abs(x-u+64)/(j===0?205:135)))
 }
 return a
}
function slopes(g,w,c,hand,drop){
 for(let row=0;row<3;row++){
  const speed=[.135,.266,.475][row],shift=snap(c*speed),step=[240,312,360][row]
  const y=[332,357,372][row],x0=w*.5-shift
  for(let j=floor((-x0-500)/step);j*step+x0<w+500;j++){
   const n=row*121+j,x=x0+j*step+pr(n+6)*45
   const valley=clamp((abs(j*step/speed-10530)-490)/970)
   const cut=clamp((abs(j*step/speed-2210)-200)/1020)
   const view=clamp((abs(j*step/speed-crest)-300)/900)
   const gap=hand?.45:max(.015,min(cut,valley,view))
   const h=(44+[115,151,194][row]*(.21+pr(n+71)*.74))*gap+6
   const b=step*1.54
   if(x+b/2<0||x-b/2>w)continue
   stamp(g,art.mountains[row],x,y+snap(drop(x)*[.3,.62,1][row])+max(0,b*.394-h),b,max(b*.394,h),pr(n)>.5)
  }
 }
}
// A low split-cedar barrier on the two exposed banks. The sheltered
// stretches by the works and the halt have no need for a guard rail.
// Each run is one cel, down to the small bank of grass around its feet.
// Draw directly on the scene's pixel grid so a plank cannot shimmer,
// change length, or part company with its post as the camera turns.
function cedarBank(origin,posts){
 const scale=SceneRaster.scale,px=x=>round(x*scale)
 const left=origin-24,top=285
 const cel=document.createElement('canvas')
 cel.width=px(posts.at(-1)[0]+48);cel.height=px(84)
 const g=cel.getContext('2d')
 let seed=origin
 const rnd=()=>{seed=seed*16807%2147483647;return seed/2147483647}
 const mark=(x,y,w,h,c)=>rect(g,round(x),round(y),w,h,c)
 const wood=['#211a1b','#351d18','#532a19','#774123','#97552c','#bd7740','#da9550','#f5ba66','#ffe097']
 const moss=['#1c3120','#2e4618','#53631c','#808b22','#b5bd35','#e1cf60']
 const pins=posts.map(([x,y,lean])=>[px(x+24),px(y-top),lean])
 for(let i=1;i<pins.length;i++){
  const [x,a]=pins[i-1],[end,b]=pins[i],span=end-x
  for(let tier=0;tier<2;tier++){
   // Long grain, a gently bowed underside and irregular adze marks.
   const bend=rnd()*4-1.2,width=tier?9:12
   const Y=u=>round(a+(b-a)*u/span+10+tier*25+sin(PI*u/span)*bend+.55*sin(u*.14+i))
   for(let u=0;u<span;u++){
    const side=min(u,span-u),y=Y(u)
    const h=width+round(.8*sin(u*.092)+.6*sin(u*.037+i))
    const dark=u<15||side<9||sin(.049*u+i*3+tier)<-.78
    mark(x+u,y-1,1,h+2,wood[0])
    mark(x+u,y,1,h-1,wood[dark?2:3])
    mark(x+u,y+1,1,round(h*.45),wood[dark?3:4])
    mark(x+u,y,1,2,wood[dark?5:7])
    if(!dark&&rnd()>.43)mark(x+u,y,1,1,wood[8])
    if(rnd()>.61)mark(x+u,y+h-2,1,1,wood[1])
   }
   for(let n=0;n<70;n++){
    const u=round(rnd()*(span-20)),z=round(2+rnd()*(width-5)),w=2+floor(rnd()*16)
    const c=rnd()<.58?wood[2]:wood[z<5?6:4]
    for(let k=0;k<w;k++)mark(x+u+k,Y(u+k)+z,1,1,c)
   }
   for(let n=0;n<2;n++){
    const u=round(span*(.19+n*.5)+rnd()*21),v=Y(u)+5
    mark(x+u-5,v,11,2,wood[2]);mark(x+u-2,v-1,5,4,wood[1])
    mark(x+u-1,v,3,2,wood[0]);mark(x+u-2,v+3,6,1,wood[5])
   }
   for(let n=0;n<(i+tier)%3;n++){
    const u=round(rnd()*(span-38))
    for(let v=0;v<25;v++){
     const y=Y(u+v)
     if(rnd()<.24)continue
     mark(x+u+v,y-2,1,3+floor(rnd()*4),moss[1])
     mark(x+u+v,y-2,1,2,moss[2+floor(rnd()*3)])
    }
   }
  }
 }
 pins.forEach(([x,y,lean],i)=>{
  const foot=px(357-top)+i%3
  const L=v=>x+round(lean*(v-y)/(foot-y))
  for(let v=y;v<=foot;v++){
   const u=L(v),shadow=v>foot-20||sin(.25*v+i)>.86
   mark(u-7,v,14,1,wood[0]);mark(u-5,v,10,1,wood[shadow?2:3])
   mark(u+2,v,4,1,wood[shadow?4:5])
   mark(u+4,v,1,1,wood[shadow?5:6])
  }
  for(let n=0;n<25;n++){
   const dx=floor(rnd()*9)-5,dy=y+5+floor(rnd()*(foot-y-16))
   const h=floor(rnd()*12),c=rnd()<.53?wood[2]:wood[4]
   for(let j=0;j<h;j++)mark(L(dy+j)+dx,dy+j,1,1,c)
  }
  // Faceted end grain, a split on the sunny edge and sunken iron pins.
  for(let j=-6;j<=6;j++){
   const v=y+round(j*.19)
   mark(x+j,v-1,1,5,wood[1]);mark(x+j,v,1,3,wood[rnd()<.6?5:6])
   mark(x+j,v,1,1,wood[7]);if(j>3)mark(x+j,v+2,1,1,wood[8])
  }
  mark(x-4,y+1,1,9,wood[1])
  for(const v of [y+15,y+39]){
   const u=L(v)-1
   mark(u-2,v-2,5,6,wood[1]);mark(u-1,v-2,4,4,'#171823')
   mark(u-1,v-2,3,2,'#7d7660');mark(u,v-2,2,1,'#dac382')
  }
  for(let j=0;j<38;j++){
   const u=x-15+rnd()*29,v=foot-4+rnd()*9
   mark(u,v,3,2,moss[floor(rnd()*3)])
   if(rnd()<.55)mark(u+1,v-1,2,1,moss[3+floor(rnd()*2)])
  }
 })
 return {cel,left,top}
}
function deck(g,x){
 // The handrail is behind the rider. The front girder covers the join
 // between the deck and foreground ground cover.
 const length=bridge[1]-bridge[0]
 g.drawImage(art.planks,x,248,length,304)
 for(let n=0;n<2;n++){
  const u=x+n*length
  rect(g,u-5,361,10,138,'#421d23');rect(g,u-4,361,7,135,'#967151')
  rect(g,u-3,362,1,135,'#efc184')
  for(let y=367;y<498;y+=27){
   rect(g,u-2,y,4,4,'#352328');rect(g,u-1,y,2,2,'#efc879')
  }
 }
}
// A blade always points at the next accessible destination. A rectangular
// station name is a place to get off. The hit boxes come from the same layout.
// Trail carpentry at road scale. The plank and its hardware are a
// single, native-grid cel, so scratches stay put as the camera tracks.
const fixtures=new Map()
function fixture(id,w,h,paint){
 if(!fixtures.has(id))fixtures.set(id,sheet(w,h,paint))
 return fixtures.get(id)
}
function pin(g,x,y){
 rect(g,x-2,y-1,5,4,'#140f19');rect(g,x-1,y-2,3,6,'#170e1b')
 rect(g,x-1.4,y-1.3,3.5,3.5,'#625346')
 rect(g,x-1.2,y-1,2.3,1.7,'#dbb272');rect(g,x-1.2,y-1.6,1.5,1.2,'#ffe8a5')
}
function timber(g,x,y,foot){
 const h=foot-y
 const cel=fixture('timber'+h,90,h+22,c=>{
  c.translate(60,14)
  rect(c,-8,-8,16,h+9,'#21161e')
  rect(c,-6.6,-8,13,h+7,'#61361f')
  rect(c,-6,-8,8,h+7,'#9a5126')
  rect(c,-6,-8,2,h+5,'#d27c37')
  for(let i=0;i<117;i++){
   const u=-6+floor(pr(i*5)*12),v=-7+floor(pr(i+5)*(h-9))
   rect(c,u,v,.8,2+17*pr(i+77),i%3?'#32161a6f':'#eda45171')
   if(i%11===0)rect(c,u-1,v-1,1,4,'#2a131c80')
  }
  for(let v=h-17;v>8;v-=56){
   const u=round(pr(v)*6)-3
   rect(c,u-1,v,2,7,'#3c1a19');rect(c,u-2,v+1,1,3,'#491d18');rect(c,u+1,v,1,4,'#d0823b')
   rect(c,u,v+5,.8,7,'#51281b')
  }
  rect(c,-9,-11,18,6,'#2d171c');rect(c,-8,-10,16,3,'#bf7035');rect(c,-8,-10,16,1,'#ffcd76')
  rect(c,-4,-11,10,1,'#e89243');rect(c,-5,-10,1,4,'#552d21')
  rect(c,-7,h-7,14,8,'#160f1f8a')
  rect(c,-17,h-1,33,4,'#100e1bb5')
  // Moss, clods and patches of fresh growth over the buried foot.
  for(let j=0;j<55;j++){
   const u=round((pr(j+22)-.5)*38),v=h+round(6*pr(j+179))-2
   rect(c,u-1,v,3+pr(j)*4,1.8,j%2?'#3a271d':'#15291a')
   if(j%3)rect(c,u,v-.8,2,1,'#87532d')
   if(j%4===0){
    const a=u+(j%8?-3:3),b=v-4-6*pr(j)
    line(c,u,v,a,b,1.9,'#324111');line(c,u,v-2,a,b,1,'#a9b029')
   }
  }
 })
 polygon(g,'#29172b51',x-7,foot+1,x+8,foot+1,x-22,foot+22,x-49,foot+22)
 g.drawImage(cel,x-60,y-14,90,h+22)
}
function finger(g,name,dir,half){
 const walnut=!dir
 const board=(pad,dy,col,clip=false)=>{
  const a=half-pad,l=dy+pad,r=dy+41-pad,m=(l+r)/2
  g.beginPath()
  for(const [u,v] of [[-a,l],[a,l],[a+(dir===1?19:0),m],[a,r],[-a,r],[-a-(dir===-1?19:0),m]])g.lineTo(u,v)
  g.closePath();g.fillStyle=col;g.fill()
  if(clip)g.clip()
 }
 g.translate(119,2)
 board(3,6,'#23131bbc')
 board(0,3,'#281722');board(0,1.6,'#552619')
 board(0,0,'#270f19');board(1,0,'#ae5728');board(2,0,'#65321d')
 board(3.3,0,walnut?'#833d24':'#20483b',true)
 rect(g,-half,-1,half*2,8,'#0e101a6b')
 rect(g,-half,27,half*2,10,'#100c202c')
 for(let i=0;i<175;i++){
  const u=round(pr(i+half)*half*2-half),v=round(pr(i+32)*38),a=1+floor(pr(i*6+2)*23)
  rect(g,u,v,a,.85,i%3?'#170d1e34':'#edd48a2e')
  if(i%6===1)rect(g,u+3,v+1,3,.9,'#190e1c3d')
 }
 for(const side of [-1,1]){
  const u=side*(half-9)
  pin(g,u,20)
  rect(g,u,23,.8,3,'#1e0a0f88')
  // Chipped cream pinstriping inset into the bevel.
  if(side!==dir)rect(g,side*(half-5),6,.9,29,'#f0c38599')
  for(let j=0;j<11;j++){
   const b=side*(half-2-pr(j+6)*10),v=3+pr(j+91)*35
   rect(g,b,v,1+pr(j)*2,.85,j%3?'#48241b77':'#be723c8c')
  }
 }
 if(dir){
  const a=dir*(half+8),b=dir*(half-3)
  line(g,b,11,a,20,2,'#ffe6a3');line(g,a,20,b,30,2,'#e4b977')
  line(g,b,12,a-3*dir,20,1,'#fffccc')
 }
 for(const v of [5,35]){
  rect(g,-half+5,v,2*half-9,1.05,v===5?'#ffe3a2b8':'#e6bc7b96')
  for(let j=0;j<16;j++)rect(g,pr(j+v)*2*(half-8)-half+8,v,1+pr(j)*4,.8,'#351b1f77')
 }
}
function post(g,q,x,rows,arrived,day,lit=false){
 const foot=361,top=arrived?204-(rows.length-1)*46:rows.length===1?207:165
 if(!lit)timber(g,x,top,foot)
 for(let j=0;j<rows.length;j++){
  const [id,dir]=rows[j],name=id==='meadow'&&dir?'Meadow':names[id],current=dir===0
  const half=current?(name.length>12?102:max(59,22+name.length*5.6)):87
  const y=top+j*46
  const cel=fixture('sign'+name+dir,240,51,c=>{
   c.save();finger(c,name,dir,half);c.restore()
   c.translate(119,2)
   rect(c,-half+1,1.1,half*2-1,1.5,'#f0a248')
   rect(c,-half+2,1.1,half*.61,1,'#ffdb82')
   for(let i=0;i<34;i++)rect(c,round((pr(i+78)-.5)*(half*2-5)),i%3?42:1,1+pr(i)*7,1,i%3?'#bc642a69':'#64341e9b')
   text(c,name,0,28,current?20:19,'#170f1c');text(c,name,0,26.5,current?20:19,'#fff1bc')
  })
  // At night the routed letters pick up the rider's light, while
  // the timber and paint stay in the same shade as nearby trees.
  if(lit){
   g.save();g.globalAlpha*=.29;g.drawImage(cel,x-119,y-2,240,51);g.restore()
   text(g,name,x,y+26.5,current?20:19,'#ffeec3')
   if(dir){
    line(g,x+dir*(half-3),y+11,x+dir*(half+8),y+20,2,'#ffe6a3')
    line(g,x+dir*(half+8),y+20,x+dir*(half-3),y+30,2,'#ffe6a3')
   }
  }else{
   g.drawImage(cel,x-119,y-2,240,51)
   q.hits.push([x-half-(dir===-1?22:10),y-2,2*half+(dir?32:20),46,id,current?'door':'arrow'])
  }
 }
 if(arrived&&!day)halo(g,x,top+23,74,'#ffc66a28')
}
function chime(g,q,x,t){
 timber(g,x,220,358)
 line(g,x,254,x+29,225,9,'#2b141e');line(g,x,254,x+29,225,6,'#79401d')
 line(g,x,252,x+29,223,1.5,'#d77d31');pin(g,x+1,252)
 rect(g,x-11,216,75,12,'#34191b');rect(g,x-10,217,72,8,'#743718')
 rect(g,x-9,218,70,4,'#b86225');rect(g,x-9,217,70,1.6,'#f8b956')
 for(let j=0;j<16;j++)rect(g,x-8+pr(j)*55,219+pr(j+1)*6,2+8*pr(j+11),.85,j%3?'#4d1e1aaf':'#e29243')
 pin(g,x,222);pin(g,x+27,222)
 rect(g,x+39,215,10,14,'#29181a');rect(g,x+40,215,6,12,'#59453f');rect(g,x+41,216,2,10,'#cc9952');pin(g,x+44,221)
 g.save();g.translate(x+44,225);g.rotate(.065*sin(t*1.25))
 const bell=fixture('bell',48,88,c=>{
  c.translate(24,0)
  rect(c,-3,0,6,11,'#21121d');rect(c,-1,2,2,7,'#a77136')
  rect(c,-3,39,6,9,'#321b1e');rect(c,-2,42,3,4,'#ad652c')
  const shade=c.createLinearGradient(-20,0,20,0)
  for(const [u,v] of [[0,'#652b1c'],[.11,'#b76023'],[.23,'#f19e33'],[.31,'#fdd067'],[.38,'#e7972d'],[.5,'#b35923'],[.71,'#71321d'],[.84,'#713b21'],[.96,'#cd822a'],[1,'#74411e']])shade.addColorStop(u,v)
  polygon(c,'#2d151c',-5,6,-11,10,-14,14,-16,29,-22,37,-21,42,21,42,22,37,16,29,14,14,11,10,5,6)
  polygon(c,shade,-4,7,-10,11,-12,14,-15,30,-20,37,-19,40,19,40,20,37,15,30,12,14,10,11,4,7)
  for(const [y,a] of [[10,10],[14,12],[30,15],[33,17],[38,21]]){
   rect(c,-a,y,a*2,1.8,'#581d17b0');rect(c,-a,y,a*2,.8,'#fcc047b5')
   rect(c,-a+3,y,7.5,.88,'#fff7a8')
  }
  rect(c,-8,16,2,10,'#ffe998');rect(c,-9,23,1.6,5,'#ffefa5')
  rect(c,-20,40,40,2,'#391920');rect(c,-15,41,27,1,'#331014')
  rect(c,-1.7,46,3.4,16,'#4d281a');rect(c,-.8,46,1.5,16,'#f2c56a')
  for(let j=0;j<7;j++)rect(c,-1,47+2*j,1.7,.8,'#8b4932')
  polygon(c,'#131b2d',-5,59,5,60,6,70,4,83,0,80,-6,84,-4,71)
  polygon(c,'#125370',-4,60,4,61,4,76,3,81,-1,78,-4,81,-3,69)
  // The same three embroidered stars are tied to the oak in the clearing.
  polygon(c,'#3696a6',-3,60,3,61,-1,77,-4,80)
  rect(c,-3,61,7,1,'#f4b944')
  for(const y of [65,70,75]){
   rect(c,-2,y,4,1.2,'#f5d68e');rect(c,-.65,y-1.4,1.3,3.7,'#ffe291')
  }
 })
 g.drawImage(bell,-24,0,48,88)
 g.restore()
 q.hits.push([x-20,193,110,139,'meadow','ring'])
}
// Marker and building positions are absolute. Tapping an arrow rides to the
// named stop. Once there, the rider has a distinct spot to park.
// Lower or raise a finished piece to the road beneath it, along with
// whatever it added to the list of touch targets.
function raised(g,q,x,paint){
 const y=q.drop?.(x)||0,from=q.hits.length
 g.save();g.translate(0,y);paint();g.restore()
 for(let i=from;i<q.hits.length;i++)q.hits[i][1]+=y
}
// The board at the top of the hill says what the hill is for.
function motto(g,x,lit){
 if(!lit)timber(g,x,232,361)
 const cel=fixture('motto',240,51,c=>{
  c.save();finger(c,'',0,84);c.restore();c.translate(119,2)
  rect(c,-82,1.1,166,1.5,'#f0a248')
  text(c,'Let it roll',0,28,20,'#170f1c');text(c,'Let it roll',0,26.5,20,'#fff1bc')
 })
 if(lit){text(g,'Let it roll',x,258.5,20,'#ffeec3');return}
 g.drawImage(cel,x-119,230,240,51)
}
// Whoever built this road raced each other down it. Their faded ribbons
// are still tied to stakes. The bright one is as far as you have rolled.
const elders={1:[[2400,'1974'],[3800,'1976'],[5450,'1981']],'-1':[[1500,'1974'],[2900,'1976'],[4700,'1981']]}
function ribbons(g,q,s,t,w,X,lit){
 const best=s.discover.coast||{}
 const stake=(p,color,edge,year,fresh)=>{
  const x=X(p)
  if(x<-50||x>w+50)return
  raised(g,q,x,()=>{
   if(!lit){
    rect(g,x-4,301,8,58,'#24161c');rect(g,x-3,302,6,56,'#7c4626')
    rect(g,x-3,302,2,56,'#c9803f');rect(g,x-4,300,8,3,'#efb765')
    rect(g,x-11,356,22,3,'#1b2a18')
    if(year){
     rect(g,x-18,325,36,15,'#24161c');rect(g,x-17,326,34,13,'#d8a95c');rect(g,x-17,326,34,1.5,'#ffe3a0')
     text(g,year,x,336.5,10,'#3a1d18')
    }
   }
   if(lit&&!fresh)return
   const gust=s.calm?0:sin(t*3.1+p),near=q.passed===p&&!s.calm?sin(t*19)*3:0
   for(const [dy,len,sway] of [[0,31,1],[5,24,1.7]]){
    for(let i=0;i<len;i+=1.5){
     const v=304+dy+i*.34+sin(i*.22-t*(s.calm?0:5)+dy)*(1+i*.07)*sway+gust*i*.05+near*i/len
     rect(g,snap(x+3+i),snap(v),1.5,4.5,edge);rect(g,snap(x+3+i),snap(v+.75),1.5,2.25,color)
    }
   }
   rect(g,x-5,303,10,6,edge);rect(g,x-4,304,8,3,color)
  })
 }
 for(const dir of [1,-1]){
  for(const [far,year] of elders[dir])stake(crest+dir*far,'#9db4b4','#4d5f68',year)
  const far=best[dir===1?'east':'west']
  if(far>120)stake(crest+dir*min(far,dir===1?stops.halt-crest-60:crest-60),'#ff5a3a','#8c1c20','',true)
 }
}
const stopForHalt=w=>stops.halt-min(316,w*.397)
function signs(g,q,s,t,w,X,lit=false){
 const day=s.minute>=325&&s.minute<1110
 const rows=[
  [min(316,w*.397),[['shed',1]]],
  [2084,[['yard',-1],['shed',1]]],
  [5034,[['shed',-1],['halt',1]]],
  [7030,[['shed',-1],['halt',1]]],
  [stopForHalt(w),[[s.discover.bellPath?'meadow':'shed',-1]]]
 ]
 if(s.discover.bellPath)rows[2][1][1][0]=rows[3][1][1][0]='meadow'
 for(const [p,order] of rows){
  const x=X(p);if(x>-128&&x<w+128)raised(g,q,x,()=>post(g,q,x,order,false,day,lit))
 }
 const top=X(crest)
 if(top>-140&&top<w+140)raised(g,q,top,()=>motto(g,top,lit))
 ribbons(g,q,s,t,w,X,lit)
 for(const [id,u] of Object.entries(stops)){
  const x=X(u)
  if(x< -455||x>w+455)continue
  if(id==='meadow'){
   if(!lit)raised(g,q,x,()=>chime(g,q,x-(s.discover.bellPath?138:77),s.calm?0:t))
   if(!s.discover.bellPath)continue
  }
  const a=id==='yard'?-min(133,w*.137):id==='halt'?(s.haltArt==='refined'?min(179,max(0,w*.315-(w>650?90:96))):min(133,w*.073)):id==='meadow'?min(186,w*.184):-min(241,w*.211)
  const directions=[[id,0]]
  if(id==='shed')directions.push(['yard',-1],[s.discover.bellPath?'meadow':'halt',1])
  if(id==='meadow')directions.push(['shed',-1],['halt',1])
  raised(g,q,x,()=>post(g,q,x+a,directions,true,day,lit))
 }
}
function wayside(g,q,w,s,t,X,hand){
 for(const [key,j,width,height,offset] of [['yard',0,367,173,-84],['shed',1,408,227,-2],['halt',2,242,226,29]]){
  if(hand)continue
  const x=X(stops[key],.84)+offset
  if(x< -width||x>w+width)continue
  const y=345+q.drop(X(stops[key])),left=x-width*.5,top=y-height
  stamp(g,art.houses[j],x,y,width,height)
  q.hits.push([left,top+34,width,height-30,key,'door'])
  if(j===2){
   if(s.haltArt==='refined'){
    // The suspended green board and working clock are visible before
    // parking. Keep both on the house plane, behind the nearer signs.
    rect(g,x-35,top+83,86,23,'#271521');rect(g,x-34,top+84,84,20,'#d59752')
    rect(g,x-32,top+86,80,16,'#214338')
    text(g,'HOLLOW HALT',x+8,top+98,10.5,'#ffebb9')
    const u=x-57,v=top+97,m=s.discover.nightLine?s.minute:608
    for(const [r,c] of [[14,'#381922'],[13,'#ac682f'],[12,'#ffe1a9']]){
     g.beginPath();g.arc(u,v,r,0,PI*2);g.fillStyle=c;g.fill()
    }
    for(let k=0;k<12;k++)rect(g,u-.5+10*sin(k*PI/6),v-.5+10*cos(k*PI/6),1.5,1.5,'#361820')
    for(const [period,r] of [[60,8],[720,6]]){
     const a=m*2*PI/period
     line(g,u,v,u+sin(a)*r,v-cos(a)*r,1.5,'#321720')
    }
   }else text(g,'HOLLOW HALT',x+8,top+99,9.5,'#4b2723')
   // A caged carriage lantern on the far upright.
   const u=left+182,b=top+133
   rect(g,u-4,b-11,9,20,'#2f1518');rect(g,u-3,b-5,7,12,'#994729')
   rect(g,u-2,b-4,5,9,'#ebaf50');rect(g,u-4,b,9,1,'#49201a')
   line(g,u-4,b-6,u+4,b-6,1.6,'#bd772e');rect(g,u-2,b-9,4,1.7,'#dd994a')
  }
  if(j===1){
   const u=x+161,b=top+57
   if(s.shedArt==='refined'){
    const a=x-67,y=top+110
    if(s.discover.railSignal){
     // The same open workshop as the stop. On a fresh trip the road
     // may load first, so keep a shaded opening under the little lamp.
     rect(g,a,y,83,106,'#311d22')
     const view=Scene.art('workshop')
     if(view)g.drawImage(view,645,322,281,300,a,y,83,106)
     halo(g,a+47,y+22,19,'#ff9b24a3')
     rect(g,a+45,y+20,4,5,'#ffe188')
    }
    rect(g,a-2,y-3,87,5,'#25141b')
    rect(g,a-2,y-2,87,1,'#ba947b')
    for(const d of [-1,1]){
     const k=a+41+d*(s.discover.railSignal?36:11)
     rect(g,k-2,y-3,5,11,'#291823')
     rect(g,k-1,y-1,2,2,'#ebbe7f')
    }
    rect(g,u-9,b-10,18,3,'#19232e')
   }
   const col=s.discover.worksOpen?'#6affb2':'#ff4834'
   halo(g,u,b,17,col+'a8');rect(g,u-2,b-2,5,5,col)
   if(s.discover.worksOpen)rect(g,u-1,b-1,3,2,'#e4ffc4')
  }
  const late=evening(s)
  if(late){
   const [dx,dy]=porches[key]
   g.save();g.globalAlpha=late
   halo(g,left+dx,top+dy,70,'#ffa32aaf');g.restore()
  }
 }
}
// Coordinates of the actual porch lanterns, local to each plate.
const porches={yard:[318,66],shed:[126,135],halt:[182,133]}
// The lanterns come up as the light goes, and are full before it is dark.
const evening=s=>clamp(WeatherArt.hour(s).night*2)
function glowNight(g,w,s,q){
 const late=evening(s),clear=max(.66*late,.45*WeatherArt.hour(s).rain)
 if(clear<.01)return
 g.save();g.globalAlpha=clear
 signs(g,q,s,0,w,(u)=>snap(w*.5+u-q.cam),true)
 g.restore()
 if(!late)return
 g.save();g.globalAlpha=late
 for(const [x,y,b,h,key,kind] of q.hits){
  // Shines only until it has been found.
  if(kind==='ring'&&!s.discover.bellPath){halo(g,x+64, y+60,50,'#ffbf4490')}
  if(kind==='door'&&h>112){
   const [dx,dy]=porches[key],u=snap(x+dx),v=snap(y-34+dy)
   halo(g,u,v+4,54,'#ff8b20af');halo(g,u,v,16,'#ffe061a9')
   rect(g,u-2.4,v-4,4.8,8,'#ffb13e')
   rect(g,u-1.8,v-3,2.7,6,'#fff1a2')
   rect(g,u-3,v+.5,6,.9,'#9a5031')
   if(key==='shed'&&s.discover.worksOpen){
    halo(g,x+365,y+23,15,'#3affba9e');rect(g,x+363,y+21,4,4,'#7affbe')
   }
  }
 }
 g.restore()
}
// Small mountain lakeside details keep the exposed portions of the ride alive.
function water(g,w,c,t,top,light){
 // Project the lake's surface through the same crop as the panorama.
 const height=y=>snap(y+top*((y+68)*1.54/443-1))
 if(light>.02){
  g.save();g.globalAlpha=light
  for(let i=0;i<70;i++){
   const x=w*.5+pr(i+44)*1820-680-c*.043
   if(x<0||x>w)continue
   const b=sin(i*51.32+t*2.1)
   if(b>.24)rect(g,snap(x),height(231+pr(143+i)*79),b*11,1.5,'#fffbcf9b')
  }
  g.restore()
 }
 const bx=snap(w*.5+.076*(6473-c)+t*2.4),by=height(253+sin(t*1.2))
 if(bx> -20&&bx<w+45){
  // The sail and its reflection split into short strips in the swell.
  for(let j=0;j<6;j++){
   const u=2*sin(j*3.3+t*2.4),y=by+5+2.25*j
   rect(g,snap(bx-9+j+u),y,10-j*1.5,1.5,'#ffedaf46')
   rect(g,snap(bx+1-u),y,6-.9*j,1.5,'#b4433c57')
  }
  for(let j=0;j<5;j++){
   const age=(t*.45+j*.2)%1
   g.save();g.globalAlpha=1-age
   rect(g,bx-11-32*age,by+2+age*4,6+age*9,1.1,'#b4dbefb0')
   g.restore()
  }
  polygon(g,'#1c3657',bx-9,by,bx+12,by,bx+6,by+3,bx-5,by+3)
  rect(g,bx,by-22,1,22,'#314365')
  polygon(g,'#d5dce4',bx-10,by-2,bx-1,by-2,bx-1,by-21)
  polygon(g,'#fff5ca',bx-9,by-4,bx-2,by-4,bx-1,by-21)
  polygon(g,'#bb4f35',bx+2,by-15,bx+2,by-2,bx+8,by-2)
  polygon(g,'#ff954d',bx+2,by-15,bx+3,by-4,bx+7,by-4)
  rect(g,bx+1,by-22,3,1.6,'#e44f25')
  rect(g,bx-8,by,17,1,'#ad693f');rect(g,bx-4,by-1.5,8,1.5,'#ffc867')
  rect(g,bx-13,by+1,5,.85,'#90d4f0');rect(g,bx+10,by+2,6,.92,'#c9f4ea')
  rect(g,bx-7,by+3,17,1,'#d7fff7');rect(g,bx-2,by+6,9,1,'#94dfee')
 }
}
// The far shore keeps the same weather as the rooms along the way. Fog lies
// over the lake and the foot of the hills, and a storm lowers the sky.
function haze(g,w,c,s,t,top){
 const air=ValleyDay.at(s)
 if(max(air.fog,air.storm,air.heat,air.cold,air.dew)<.01)return
 const night=s.minute>=1110||s.minute<325,gold=!night&&(s.minute<510||s.minute>1020)
 const shift=-c*.035
 WeatherArt.high(g,air,t,night,gold,0,w,w/2+shift,148,-68-top)
 WeatherArt.low(g,air,t,night,gold,0,w,w/2+shift,240,158)
 if(air.fog<.02)return
 const ink=night?'#7793c4':'#fff0d0',veil=g.createLinearGradient(0,196,0,262)
 veil.addColorStop(0,ink+'00');veil.addColorStop(1,ink)
 g.save();g.globalAlpha=air.fog*.34;rect(g,0,196,w,178,veil);g.restore()
 WeatherArt.bank(g,night?'violet':gold?'morning':'blue',0,w,228,118,shift*1.3+t*4,.5*air.fog,731)
}
function scenery(g,q,s,t,w,hand,extras){
 if(!art)art=build()
 const c=hand?q.pos+3580+(w/2-q.x):q.cam
 const X=(p,k=1)=>snap(w/2+(p-c)*k)
 q.hits=[]
 const top=q.upper||0,bottom=540+(q.lower||0)
 // How far the road at this point on the screen sits below the level
 // the view was painted for. Negative on the way up. Everything rooted
 // beside the road uses it, so trunks, posts and flowers stay planted.
 const eye=hand?0:q.eye||0
 const drop=q.drop=hand?()=>0:x=>snap(eye-height(c+x-w/2))
 // From higher up the far shore sinks a little, and more sky opens.
 const far=snap(min(58,eye*.19))
 g.save();g.translate(0,far)
 g.drawImage(art.lake,snap(w/2-703-c*.035),-68-top,1788,443+top*1.54)
 rect(g,0,374,w,bottom-374,'#182d28')
 water(g,w,c,s.calm?0:t,top,s.minute>=1110||s.minute<325?0:clamp(1-1.6*s.rain))
 haze(g,w,c,s,s.calm?0:t,top)
 extras.trestle?.(c)
 g.restore()
 if(!hand)hillside(g,w,c,drop,bottom)
 slopes(g,w,c,hand,drop)
 if(!hand){
  const pstep=1050
  const o=snap(c*.63-w/2)
  for(let n=floor((o-539)/pstep)-1;n<(o+w+360)/pstep;n++){
   const x=snap(539+n*pstep-o)
   extras.pole(g,x,352+drop(x),n,pstep,drop(x+pstep)-drop(x))
  }
  for(const [p,j,h] of tall){
   const x=X(p,.81)
   if(x< -300||x>w+300)continue
   tree(g,x,j,h,359+drop(x),p%3===0,q.upper)
  }
 }else{
  for(let n=-1;n<9;n++){
   const x=X(3473+n*580,.76)
   if(x> -300&&x<w+300)tree(g,x,n%2===0?0:2,406+pr(n)*197,353,n%3===0,q.upper)
  }
 }
 // Larger plants blink into view between shadowed trunks. Keep clear
 // sight lines into each real building and over the bridge parapet.
 for(let j=floor((c-(w/2+160)/.895)/90);j<(c+(w/2+160)/.895)/90;j++){
  const p=j*90+pr(j)*27,u=X(p,.895)
  if(!hand&&(crossing(p)||abs(p-2180)<330||abs(p-stops.meadow)<295))continue
  const species=[1,3,6,2,2,0,0,6,5][floor(pr(j+744)*9)]
  field(g,u,363+drop(u)+pr(j+3)*11,species,114+pr(j+19)*79,pr(j+10)<.5)
 }
 if(!s.calm&&s.rain<.24&&(s.minute>=1110||s.minute<325)){
  // Small pools of fireflies belong to the undergrowth. They pass
  // with the bank and disappear behind buildings and signboards.
  for(let j=floor((c-w*.65)/86);j*86<c+w*.65;j++){
   const p=86*j+pr(j+81)*37,a=sin(j*3+t*1.5)
   if(a<=0||crossing(p))continue
   const x=snap(X(p,.91)+11*sin(t+j)),y=snap(278+pr(j*4)*74+13*cos(t+j)+drop(x))
   g.save();g.globalAlpha=a*(1-s.rain/.24)
   SceneRaster.spark(g,x,y,10,'#e0bd45','#fff7ab',2.5)
   g.restore()
  }
 }
 wayside(g,q,w,s,t,X,hand)
 const o=snap(c-w/2)
 if(hand)for(let i=floor(o/837);i*837<o+w;i++)stamp(g,art.dirt,i*837+418.5-o,540,837,196,i%2!==0)
 else road(g,q,s,t,w,o,X,drop)
 // Anchor to the dirt tile origin, ahead of the slower woodland row.
 // Only the flowers rooted in this same verge can cover the rail feet.
 if(!hand)for(const {cel,left,top} of art.banks){
  // Portrait widths round to a whole canvas pixel. Preserve the cel's
  // native width even there: scaling a single post by a pixel reads as a jump.
  const scale=round(w*SceneRaster.scale)/w
  const x=round((left-o)*scale)/scale,width=cel.width/scale
  if(x<w&&x+width>0)g.drawImage(cel,x,top+drop(x+width/2),width,cel.height/SceneRaster.scale)
 }
 // Bluebells at the break in the rail are the cue to ring the bell.
 for(let j=floor((o-170)/79);j<(o+w+170)/79;j++){
  const p=j*79+pr(j*19)*27,blue=!hand&&abs(p-stops.meadow)<360
  if(!hand&&crossing(p))continue
  const entrance=abs(p)<90||abs(p-stops.shed)<105||abs(p-stops.meadow)<41||abs(p-stops.halt)<70
  if(entrance&&!hand)continue
  field(g,X(p),367+drop(X(p))+pr(j+8)*10,blue?4:[0,1,2,5,6,0,5][floor(pr(j+13)*7)],blue?107+pr(j)*24:58+pr(j+8)*54,j%2===0)
 }
 if(!hand){
  const x=X(bridge[0])
  if(x<=w+22&&X(bridge[1])>=-22)raised(g,q,X(bridge[0]+580),()=>deck(g,x))
  for(const edge of bridge)for(const k of [1,2])field(g,X(edge)+(edge===bridge[0]?-1:1)*43*k,371+drop(X(edge)),k===1?1:0,120,false)
  signs(g,q,s,t,w,X)
 }
}
// The wooded bank between the lake and the road. It shows where the road
// dips below the far shore.
function hillside(g,w,c,drop,bottom){
 g.fillStyle='#16302a'
 g.beginPath();g.moveTo(0,bottom)
 for(let x=0;x<=w+12;x+=12)g.lineTo(x,min(bottom,362+drop(x)*.92))
 g.lineTo(w+12,bottom);g.closePath();g.fill()
}
// Lay the dirt, shadows and water flat, then set each column down on the
// hill. A run of columns moves by whole pixels, so the painting keeps its
// grain and nothing shimmers as the grade changes.
let flat
function road(g,q,s,t,w,o,X,drop){
 const W=g.canvas.width,k=W/w,H=round(196*k)
 if(!flat)flat=document.createElement('canvas')
 if(flat.width!==W||flat.height!==H){flat.width=W;flat.height=H}
 const b=flat.getContext('2d')
 b.setTransform(1,0,0,1,0,0);b.clearRect(0,0,W,H)
 b.setTransform(k,0,0,k,0,-344*k);b.imageSmoothingEnabled=false
 for(let i=floor(o/837);i*837<o+w;i++)stamp(b,art.dirt,i*837+418.5-o,540,837,196,i%2!==0)
 const dark=s.minute>=1110||s.minute<325,soft=1-.62*ValleyDay.at(s).fog
 b.save();b.globalCompositeOperation='source-atop'
 for(const [p] of tall){
  const x=X(p)
  if(x<=-300||x>=w+300||crossing(p))continue
  // The trunk stands behind the verge. Project its shadow forward
  // to road speed, keeping the far end rooted as the camera pans.
  const root=X(p,.81)
  b.save()
  b.globalAlpha=(dark?.14:.52)*(1-.78*s.rain)*soft
  b.transform(1,0,(x-root)/182,1,root-202,353)
  b.drawImage(art.shadow,0,0,404,182)
  b.restore()
 }
 for(const p of puddles(s)){
  const x=X(p.x)
  if(x>-p.length&&x<w+p.length)puddle(b,p,x,s,t,dark)
 }
 b.restore()
 const from=X(bridge[0]),to=X(bridge[1]),span=from<w&&to>0
 if(span){
  const y=drop(X(bridge[0]+580))
  g.save();g.beginPath();g.rect(0,-1200,w,3000);g.rect(from+1,328+y,to-from-2,30)
  g.clip('evenodd')
 }
 const bottom=540+(q.lower||0)
 const at=x=>round(drop(x/k)*k)
 for(let x=0;x<W;){
  const y=at(x);let end=x+1
  while(end<W&&at(end)===y)end++
  g.drawImage(flat,x,0,end-x,H,x/k,344+y/k,(end-x)/k,H/k)
  if(540+y/k<bottom)rect(g,x/k,539+y/k,(end-x)/k,bottom-539-y/k,'#142820')
  x=end
 }
 if(span)g.restore()
}
function puddle(g,p,x,s,t,dark){
 let cel=fixture('pool'+(dark?'n':s.rain>.24?'r':'d')+p.seed%4,176,54,c=>{
  // Built a row at a time on the room's grid: wet clay around the rim, a
  // brown shallow, then the sky with a few cedar trunks standing in it.
  const step=.75,n=p.seed%4,noise=(x,y)=>pr(floor(x)*3.1+floor(y)*17+n*5)
  const sky=dark?['#5f8ad0','#93b8ee','#e6f0ff','#26365c']:s.rain>.24?['#46667c','#648799','#a9c4cc','#2c4350']:['#2260a8','#3f86cc','#d3e6ec','#1f3f5e']
  const [deep,mid,pale,trunk]=sky,shallow=dark?'#7c7c9c':'#6d5a5c',clay=dark?'#2a1a26':'#3f1d20'
  for(let y=-23;y<23;y+=step){
   const v=y/20
   for(let x=-84;x<84;x+=step){
    const a=Math.atan2(v,x/78),edge=1+.09*sin(a*3+n*2)+.06*sin(a*5+n)+.05*sin(a*9+n*3)
    const d=Math.hypot(x/78,v)/edge+(noise(x/2,y)-.5)*.05
    if(d>1.03)continue
    let color
    if(d>.93)color=(noise(x,y*2)>.45)?clay:'#5b2c25'
    else if(d>.84)color=y<0?clay:shallow
    else if(d>.76)color=noise(x/3,y)>.5?shallow:deep
    else{
     const ripple=noise(x/11+sin(y)*2,y/1.5),cloud=sin(x*.055+n*2+sin(y*.3))+sin(x*.021+n)
     color=cloud>1.05&&ripple>.3?pale:ripple>.62?mid:deep
     // Trunks upside down. Each ripple pushes its own slice aside, and they
     // thin out and break up toward the near edge.
     const row=floor(y/1.5),near=clamp((y+16)/26),sway=2.4*sin(row*1.3+n)+1.3*sin(row*2.9)
     const stem=abs((x+sway+n*23+168)%61-10)
     if(stem<4.6-2.2*near+noise(3,row*2)&&noise(9,row*5)>.12+.62*near)color=trunk
    }
    rect(c,88+x,27+y,step,step,color)
   }
  }
  for(let i=0;i<9;i++){
   const a=pr(i+n)*PI*2,x=88+cos(a)*77,y=27+sin(a)*20,w=1.5+pr(i+3)*3
   rect(c,x,y+.75,w+.75,2.25,'#2c161c');rect(c,x,y,w,1.5,dark?'#4b4a63':'#a8785a')
  }
 })
 const y=422+p.line*38
 g.drawImage(cel,snap(x-p.length*.58),snap(y-26),snap(p.length*1.16),snap(54))
 if(s.calm||s.rain<=.05)return
 for(let i=0;i<4;i++){
  const a=(t*1.3+i*.27)%1,u=x+(pr(i+p.seed+floor(t*1.3+i*.27))-.5)*p.length*.7
  g.save();g.globalAlpha=(1-a)*s.rain;g.strokeStyle='#e4f6ff';g.lineWidth=1
  g.beginPath();g.ellipse(u,y+(i%3-1)*5,2+9*a,1+3*a,0,0,PI*2);g.stroke();g.restore()
 }
}
function support(g){
 g.translate(236,0)
 for(const dir of [-1,1]){
  const x=232*dir
  line(g,0,-4,x,215,17,'#111920')
  line(g,0,-4,x,215,12,'#26413e')
  line(g,0,-5,x,214,7,'#365e52')
  line(g,0,-8,x,211,1.6,'#698368')
  line(g,0,-2,x,217,2.7,'#142929')
  for(let j=0;j<54;j++){
   const t=pr(j+.28)
   rect(g,x*t-2,215*t-6,2+pr(j+5)*4,1.6,j%3?'#19232c99':'#ae643995')
  }
 }
 rect(g,-15,0,30,225,'#122027');rect(g,-13,0,22,225,'#285044')
 rect(g,-7,0,12,225,'#173432');rect(g,-11,0,1.8,225,'#65785e')
 rect(g,5,0,2,225,'#415c4a')
 for(let j=0;j<71;j++){
  const x=round(pr(j+5)*19-12),y=round(pr(j)*215)
  rect(g,x,y,1.5,1+pr(j+1)*11,j%3?'#15302ea2':'#9951288c')
 }
 for(const y of [1,145]){
  rect(g,-18,y,36,31,'#11242b');rect(g,-16,y+2,32,27,'#32534a')
  rect(g,-16,y+2,32,2,'#78916e');rect(g,-16,y+26,32,3,'#1b382f')
  rect(g,-13,y+19,20,1.2,'#803a23a2')
  for(const x of [-11,10])for(const v of [8,21])pin(g,x,y+v)
 }
 for(let j=0;j<8;j++)pin(g,7,43+12*j)
}
function foreground(g,q,w,hand){
 const c=hand?q.pos+3580+(w/2-q.x):q.cam
 // A low fringe deliberately leaves the wheels and stops in view.
 const ratio=1.245
 for(let j=floor((c-(w/2+236)/ratio)/93);j<(c+(w/2+236)/ratio)/93;j++){
  const p=j*93+27*pr(j),x=snap(w/2+(p-c)*ratio),blue=abs(p-stops.meadow)<350&&!hand
  if(!hand&&p>bridge[0]+92&&p<bridge[1]-92)continue
  const n=blue?4:[0,2,6,0,6,5,0,1,2,3][floor(pr(j+38)*10)]
  const size=136+pr(j+8)*87
  const y=551+size*.203+q.drop(x)
  field(g,x,y,n,size,pr(j+28)<.5)
  // Where the road climbs ahead, the near bank fills the gap below it.
  for(let k=1;!hand&&y+k*62<560+size*.7&&k<5;k++)field(g,x+(k%2?37:-9),y+k*62,[0,2,6,0,5][(abs(j)+k)%5],size*1.12,(j+k)%2===0)
 }
 if(!hand){
  if(q.lower>0){
   const under=q.drop(snap(w/2+bridge[0]+580-c))
   // Portrait sees under the bridge and into the close, shaded verge.
   const x=snap(w/2+bridge[0]-c),length=bridge[1]-bridge[0]
   if(x<w&&x+length>0){
    g.save();g.translate(0,under);g.beginPath();g.rect(x,540,length,q.lower+200);g.clip()
    rect(g,x,540,length,q.lower+200,'#264962')
    g.drawImage(art.lake,round(454-(c-10556)*.063),447,1280,140,0,540,w,q.lower)
    rect(g,x,540,length,q.lower,'#142137b8')
    const pier=fixture('pier',472,225,support)
    for(let n=0;n<6;n++){
     const u=snap(x+n*232)
     if(u>=-236&&u<w+236)g.drawImage(pier,u-236,540,472,225)
    }
    for(let n=0;n<5;n++){
     const u=snap(x+n*232+116)
     rect(g,u-12,631,24,22,'#101e24');rect(g,u-10,632,20,19,'#315449')
     for(const a of [-5,5])for(const b of [636,646])pin(g,u+a,b)
    }
    rect(g,x,540,length,10,'#10151e');rect(g,x,541,length,5,'#274541')
    rect(g,x,541,length,1,'#79916f')
    g.restore()
   }
  }
 }
 // The close verge fills the bottom of a tall screen.
 if(q.lower>0){
  for(let j=floor((c-(w/2+258)/1.39)/115);j<(c+(w/2+258)/1.39)/115;j++){
   const p=j*115+23*pr(j+17),u=snap(w*.5+(p-c)*1.39)
   if(!hand&&p>bridge[0]+128&&p<bridge[1]-128)continue
   for(let n=0;n<5;n++)field(g,u+n*28,621+77*n+q.drop(u),[0,2,6,3,2,1][floor(pr(j+n+43)*6)],233+54*pr(j+n+44),j%2===0)
  }
  const haze=g.createLinearGradient(0,508,0,540+q.lower)
  haze.addColorStop(0,'#071a2600');haze.addColorStop(1,'#001226ba')
  rect(g,0,508,w,32+q.lower,haze)
 }
 if(!hand){
  for(const p of [600,1223,1694,2742,3120,4153,4702,5304,6702,7392,8048,8492,9651,11540]){
   const u=snap(w/2+(p-c)*1.26)
   if(u< -405||u>w+405)continue
   const size=575+pr(p+2)*216
   stamp(g,art.canopy,u,52+pr(p+7)*87-q.upper*.83,size,size*.278+q.upper*.17,p%2===0)
  }
 }
}
return {assets,ready,load,stops,names,scenery,foreground,glowNight,shade,crossing,crest,height,slope,puddles,inPuddle,elders}
})()
