/* At the end of the line, gravity still feeds an old nursery.
   The pressure test and the propagation bench run independently of the clock. */
(()=>{
 'use strict'
 const {PI,cos,sin,min,max,round,floor}=Math,TAU=2*PI
 const clamp=(a,l=0,h=1)=>min(h,max(l,a))
 const mix=(a,b,t)=>a+(b-a)*t
 const field=[
  {name:'Ember bells',visitor:'Amber tip',tone:69,goal:[1,3],colour:['#682450','#de4141','#ff9738','#ffda68','#fff7b3']},
  {name:'Starfall iris',visitor:'Blue crescent',tone:74,goal:[4,1],colour:['#412167','#6351c8','#ac8aff','#f0b5fc','#fff6cd']},
  {name:'Mirror lotus',visitor:'Moon kite',tone:76,goal:[5,4],colour:['#1d4263','#298cba','#58eccc','#d6ffdc','#fffed7']}
 ]
 const Nursery=window.Nursery
 const cuts=d=>field.map((_,i)=>i).filter(i=>d.blooms&(1<<i))
 const has=(d,i)=>Number.isInteger(i)&&!!(d.blooms&(1<<i))
 const rooms={glasshouse:{title:'The Glasshouse',art:'glasshouse',needs:['cloche','seedlings','fishwater'],arrival:[74,404,'right'],bounds:[29,384,929,510,[0,460,71,540],[878,472,960,540]]}}
 let now=0,mist=-20,watch=0,arrive=-20,water=-20,drip=0,looked=false
 function item(s,A){
  const d=s.discover
  if(s.room==='kitchen'){
   const count=Nursery.shelf(d).length
   if(count)A('glassPot',count>1?'Change the flower':'Look at the flower',825,99,67,100,858,278,'up')
   return
  }
  if(s.room!=='glasshouse')return
  A('glassReturn','Return to the train',0,163,124,208,59,392,'up')
  A('glassWorks',d.glassFlow?'Mist the beds':'Inspect the pipes',151,198,139,176,230,392,'up')
  A('glassRest','Sit by the pool',388,276,185,103,477,405,'up')
  A('glassGrow','Potting bench',658,211,202,160,753,397,'up')
  A('glassPool',d.pondKoi?'Feed the koi':'Touch the water',294,254,91,110,319,391,'up')
  A('glassFalls','Listen to the glass chimes',574,240,83,128,612,391,'up')
 }
 function signal(notes,level=.07,bus=Sound.musicBus){
  const c=Sound.ctx
  if(!c||!bus||document.hidden)return
  notes.forEach((n,i)=>{
   for(const [h,k,time] of [[1,1,1.95],[2.01,.29,1.18],[4.19,.13,.54]]){
    const o=c.createOscillator(),g=c.createGain(),a=c.currentTime+.18*i
    o.frequency.value=440*2**((n-69)/12)*h
    g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(level*k,a+.008)
    g.gain.exponentialRampToValueAtTime(.0001,a+time)
    o.connect(g);g.connect(bus);o.start(a);o.stop(a+time+.02)
   }
  })
 }
 function spray(d,api,first=!d.glassFlow){
  d.glassFlow=true;mist=now
  api.hold('reach',.7);api.fx('water',.92);signal([52,59,64,66,71])
  api.dog(328,408)
  if(first)api.toast('Mist rolls over the beds. Three little pots on the workbench begin to drip.',4100)
 }
 function use(id,s,api){
  const d=s.discover
  switch(id){
   case 'glassReturn':api.fx('door');api.go('carriage',877,352,'left');break
   case 'glassWorks':
    if(d.glassFlow)spray(d,api)
    else {api.fx('door',.8);pump(s,api)}
    break
   case 'glassRest':
    api.sit(462,367,'right');api.dog(526,396);watch=0
    if(!cuts(d).length)api.toast('A sketch on the armrest. A butterfly sleeping in the folds of a flower.',3700)
    break
   case 'glassGrow':api.fx('page',.74);nursery(s,api);break
   case 'glassFalls':api.fx('water',.42);chimes(s,api);break
   case 'glassPool':{
    water=now;api.hold('reach',.68);api.fx('water',.65)
    const list=cuts(d)
    if(d.pondKoi){
     api.dog(405,410)
     if(list.length===3&&!d.glassRoost)api.toast('The butterflies come closer when I sit very still.',3900)
     break
    }
    if(!d.glassFlow)api.toast('The stream still runs. The copper pipes above it are bone dry.',3800)
    else if(!list.length)api.toast('Three beds of seedlings. The gardener left a journal on the bench.',3900)
    else if(list.length===3&&!d.glassRoost)api.toast('The butterflies come closer when I sit very still.',3900)
    else {
     const i=list[list.length-1];signal([field[i].tone,field[i].tone+7])
     api.toast('Even a little ripple rings the glass by the waterfall.')
    }
    break
   }
   case 'glassPot':{
    const list=Nursery.shelf(d)
    if(!list.length)return false
    d.glassPot=((d.glassPot||0)+1)%list.length
    const {i}=list[d.glassPot]
    api.hold('reach',.45);api.fx('mug',.5)
    signal([field[i].tone],.04);arrive=now
    api.toast(field[i].name+'  ·  A flower from the Glasshouse.');break
   }
   default:return false
  }
  api.save();return true
 }
 function edge(s,api,dx,dy){
  if(s.room==='glasshouse'&&s.p.x<106&&(dx<-.6&&s.p.x<41||dy<-.6&&s.p.y<391)){
   api.act('glassReturn');return true
  }
 }
 function tick(s,v,api,dt){
  now=v.t
  if(s.room!=='glasshouse')return
  if(UI.modal.open)return
  const d=s.discover
  if(!looked&&v.t>drip-1.5){
   looked=true
   if(Nursery.stirring(d,s.day))api.toast('Something has grown under the glass.',3400)
  }
  if(now>drip){
   drip=now+3.5+sin(now)*1.8
   if(d.glassFlow)Sound.fx?.('water',.15)
  }
  if(!s.p.seat||!cuts(d).length){watch=0;return}
  watch+=dt
  if(watch>=5.2&&cuts(d).length===3&&!d.glassRoost){
   d.glassRoost=true;api.save();signal([69,74,76,81])
   api.toast('A moon kite rests between his ears. He’s holding his breath.',3700)
  }
 }
 // Small drawings are registered on the same grid as the room.
 function rect(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h))}
 function ring(g,x,y,r,c,w=0,ry=r){
  g.beginPath();g.ellipse(x,y,r,ry,0,0,TAU)
  if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}else{g.fillStyle=c;g.fill()}
 }
 function line(g,x,y,X,Y,c,w=1){
  g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()
 }
 function shape(g,p,c){
  g.fillStyle=c;g.beginPath()
  for(let j=0;j<p.length;j+=2)g.lineTo(p[j],p[j+1])
  g.closePath();g.fill()
 }
 function halo(g,x,y,r,c,alpha=.52){
  const fill=g.createRadialGradient(x,y,0,x,y,r)
  fill.addColorStop(0,c);fill.addColorStop(.43,c+'78');fill.addColorStop(1,c+'00')
  g.save();g.globalAlpha*=alpha;rect(g,x-r,y-r,2*r,2*r,fill);g.restore()
 }
 function label(g,text,x,y,size,col,weight=500){
  g.fillStyle=col;g.font=weight+' '+size+'px Cedar, monospace';g.textAlign='center';g.textBaseline='middle';PanelType.legend(g,text,x,y,size)
 }
 function grad(g,x,y,X,Y,stops){
  const s=g.createLinearGradient(x,y,X,Y)
  stops.forEach((col,i)=>s.addColorStop(i/(stops.length-1),col));return s
 }
 const stems=['#0e2734','#224744','#278265','#8ea958','#d1dd7b']
 function leaf(g,x,y,a,k,p=stems){
  g.save();g.translate(x,y);g.rotate(a);g.scale(k,k)
  shape(g,[0,0,-7,-7,-7,-16,-4,-22,0,-27,6,-20,8,-10,6,-5],p[0])
  shape(g,[0,-1,-5,-7,-6,-16,0,-25,5,-18,6,-9,4,-5],p[1])
  shape(g,[0,-1,-4,-9,-5,-16,0,-25,1,-14],p[2])
  shape(g,[-4,-8,-5,-15,0,-25,-3,-14],p[3])
  line(g,0,0,0,-22,p[3],.87)
  for(let i=0;i<3;i++)line(g,0,-5-4*i,5-i,-10-4*i,p[2],.9)
  rect(g,-3,-18,1,4,p[4]);g.restore()
 }
 function blossom(g,i,x,y,k){
  const p=field[i].colour
  g.save();g.translate(x,y);g.scale(k,k)
  if(i===0){
   shape(g,[-1,-7,-6,-4,-10,10,-3,9,0,12,5,9,9,10,7,-2],p[0])
   shape(g,[-1,-6,-5,-3,-8,8,-3,7,0,10,5,7,8,9,6,-2],p[1])
   shape(g,[-2,-5,-6,7,-1,6,0,9,2,-4],p[2])
   shape(g,[0,-5,5,-2,7,7,3,6],p[3])
   rect(g,-3,9,1,6,p[3]);rect(g,2,10,1,5,p[3])
   rect(g,1,14,3,2,p[4]);rect(g,-4,14,3,2,p[4])
   shape(g,[-6,-4,0,-9,6,-5,2,-4,0,-1,-2,-5],stems[3])
  }else{
   const n=i===1?5:9
   for(let j=0;j<n;j++){
    const a=i===1?j*TAU/n:(j%2?PI*.47:-PI*.47)*(j+1)/n
    leaf(g,0,3,a,i===1?(j%2?.84:.61):.82-.029*j,p)
   }
   for(let j=-1;j<=1;j++)leaf(g,0,5,j*.83,.42,p)
   ring(g,0,1,4,'#ed943b');ring(g,-1,0,2.7,'#fff48d')
  }
  g.restore()
 }
 const nurseryCels=new Map()
 function sproutShadow(g,x,y,w){
  ring(g,x,y,w,'#05152497',0,w*.16)
  ring(g,x,y,w*.62,'#02081abb',0,w*.14)
 }
 // A cutting in a bed is smaller than a tuft in the nearby painting.
 // Register its roots to the room grid and keep a one-pixel shadow
 // directly underneath the petals rather than a halo around the sprite.
 function cutting(g,i,x,y,h,indoors=false){
  const atlas=Discover.art('seedlings')
  if(!atlas?.ok)return
  const key='bed'+i+'_'+h,s=SceneRaster.scale
  if(!nurseryCels.has(key)){
   const tile=SceneRaster.prepare(atlas,round(510*h*s/496),round(h*s),[512*i,2,510,502],true)
   const c=tile.getContext('2d'),w=tile.width,H=tile.height
   c.save();c.globalCompositeOperation='source-atop'
   rect(c,0,0,w,H,grad(c,0,0,w*.22,H,indoors?
    ['#eafcff08','#ffbd4b0c','#230e2019','#26071b8a']:
    ['#93ceff00','#3e457409','#081b4a17','#001432a8']))
   c.restore()
   const shade=document.createElement('canvas')
   shade.width=w;shade.height=H
   const a=shade.getContext('2d')
   a.drawImage(tile,0,0);a.globalCompositeOperation='source-in'
   rect(a,0,0,w,H,indoors?'#21091f8b':'#040c24aa')
   c.globalCompositeOperation='destination-over'
   c.drawImage(shade,1,1);c.drawImage(shade,0,1)
   c.globalCompositeOperation='source-over'
   nurseryCels.set(key,tile)
  }
  const pic=nurseryCels.get(key),cx=[246,230,263][i]*h/496
  g.save();g.imageSmoothingEnabled=false
  g.drawImage(pic,SceneRaster.snap(x-cx),SceneRaster.snap(y)-pic.height/s,pic.width/s,pic.height/s)
  g.restore()
 }
 function pot(g,x,y,k){
  // Warm slip on the pot's lip faces the hanging lamp on the right.
  g.save();g.translate(x,y);g.scale(k,k)
  ring(g,-5,1,21,'#35102066',0,4)
  ring(g,0,1,15,'#1b0918b0',0,3)
  shape(g,[-17,-21,17,-21,13,0,6,2,-6,2,-13,0],'#311421')
  shape(g,[-15,-20,15,-20,11,-1,7,0,-8,0,-12,-1],
   grad(g,-15,0,15,0,['#60302c','#8e3821','#af4621','#e17c38','#fcac64','#b54925']))
  shape(g,[-15,-18,15,-18,14,-15,4,-13,-14,-14],'#350f1b72')
  for(let j=0;j<21;j++){
   const u=j*17%21-10,v=j*9%11-12
   rect(g,u,v,1+j%3,1,j%3?'#671e192e':'#ffe6a834')
  }
  line(g,10,-12,8,-5,'#fccc863f',1)
  line(g,-12,-3,8,-2,'#742318b8')
  rect(g,3,-3,7,1,'#ffc97385')
  shape(g,[-19,-24,19,-24,18,-17,10,-15,-9,-15,-18,-17],'#3e1317')
  shape(g,[-18,-24,18,-24,17,-18,9,-16,-9,-16,-17,-18],
   grad(g,-18,0,18,0,['#6c301f','#be5224','#964529','#f48332','#ffb45d','#a84820']))
  ring(g,0,-24,19,'#391722',0,4.6)
  ring(g,0,-24,18,'#e99345',0,3.9);ring(g,0,-24,16,'#54201c',0,3.1)
  ring(g,0,-23,15,'#270f17',0,2.2)
  rect(g,4,-20,9,1,'#ffe394');rect(g,12,-21,3,1,'#fff6bf')
  rect(g,-11,-21,8,1,'#f0984d')
  for(const u of [-11,-8,8,10])rect(g,u,-23+(u%2),2,1,'#ab583196')
  g.restore()
 }
 const wings=[
  ['         2','       221','     23521','   1233211','  1232311 ',' 1233211  ',' 112211   ',' 123211   ',' 1253211  ','  11221   ','    11    '],
  ['          1','       1221','    1224211','  12233321 ',' 12333211  ',' 1232211   ',' 112221    ',' 1235321   ','  123211   ','   121     ','    1      ','    1      '],
  ['       11 ','     1241 ','  1223441 ',' 12345331 ',' 1344331  ',' 123321   ',' 123211   ',' 133421   ','  12321   ','   1321   ','    121   ','     21   ','     1    ','      1   ']
 ]
 function butterfly(g,i,x,y,k,t,rest=false){
  const p=field[i].colour
  halo(g,x,y,k*15,p[2],.22)
  g.save();g.translate(round(x),round(y));g.scale(k,k)
  g.rotate(rest?0:sin(t*2.4)*.22)
  for(const f of [-1,1]){
   g.save();g.scale(f*(.32+.68*Math.abs(sin(t*(rest?1.5:8.2)))),1)
   wings[i].forEach((row,y)=>{for(let x=0;x<row.length;x++)if(+row[x])rect(g,x,y-6,1.12,1.08,p[row[x]-1])})
   g.restore()
  }
  rect(g,-1,-4,2,8,'#161731');rect(g,-1,-4,1,6,'#dbb377')
  g.restore()
 }
 // Reflected lamps, water moving across the edge of the stone and
 // condensation from the irrigation line share the colours of the room.
 function dew(g,s,t,u){
  const rain=clamp(s.rain||0),misted=s.discover.glassFlow&&u>=0?clamp((21-u)*.095)*clamp(u*.47):0
  if(rain>.04||misted){
   const panes=[[161,234,119],[267,348,152],[357,456,180],[483,541,178],[561,722,184],[753,858,151]]
   for(let j=0;j<119;j++){
    const [a,b,end]=panes[j%panes.length],f=(j*.0744+t*(.12+(j%5)*.026))%1
    const x=a+((j*3.94)%(b-a)),y=44+(end-44)*f*f
    if(y>102&&y<116||y<74&&j%4)continue
    const lit=clamp(rain*.72+misted*.62)
    g.globalAlpha=sin(f*PI)*lit
    rect(g,x,y-(3+j%4),1,3+j%4,'#86bcee55')
    rect(g,x,y,1.3,2,'#cce9ffce');rect(g,x+1,y,1,2,'#1d3452a4')
   }
   g.globalAlpha=1
  }
  for(const x of [362,594]){
   const a=t*.92+x
   for(let i=0;i<10;i++){
    const y=371+i*2
    g.globalAlpha=clamp((sin(i*2.1+a)+cos(i*.37-a))*.33)*(10-i)*.07
    rect(g,x+sin(i*.36+a)*11-i*.85,y,i*1.7+3,1.3,'#96fff5')
   }
  }
  g.globalAlpha=1
 }
 // The small bells are reductions of the same glass and brass keys as
 // the close view. The pads flatten on the water while the chimes do not.
 const floatCels=[]
 function floatKey(g,i,x,y,phase,lit){
  const s=SceneRaster.scale,c=glasses[i].colour
  if(!floatCels[i]){
   const tile=document.createElement('canvas')
   tile.width=108;tile.height=90
   const a=tile.getContext('2d')
   a.translate(54,39);a.scale(3,3)
   a.save();a.translate(0,4.5);a.scale(1,.42);pad(a,0,0,12,[1.9,-.4,2.9][i]);a.restore()
   ring(a,0,4.2,7,'#061126ad',0,1.9)
   glass(a,i,0,0,.3)
   floatCels[i]=SceneRaster.prepare(tile,round(36*s),round(30*s),[0,0,tile.width,tile.height],true)
  }
  const X=SceneRaster.snap(x),Y=SceneRaster.snap(y),pic=floatCels[i]
  g.save()
  for(let j=0;j<4;j++){
   const u=sin(phase+j*2+i)*2
   g.globalAlpha=(lit?.66:.41)*(1-j*.18)
   rect(g,x-4+j+u,y+9+j*2,8-j,1,j===2?'#bafafa':c)
   if(j===1)rect(g,x+6-u,y+10,4,1,'#aff4eb')
  }
  g.globalAlpha=1;g.imageSmoothingEnabled=false
  g.drawImage(pic,X-18,Y-13,pic.width/s,pic.height/s)
  if(lit){
   halo(g,X,Y,12,c,.24)
   rect(g,X-2,Y-3,2,1,'#fffbe7')
  }
  g.restore()
 }
 // The player's own plant, one source pixel to each pixel of the room.
 function potted(g,plant,x,y,cell){
  const pic=Nursery.portrait(plant,cell),k=SceneRaster.scale
  if(!pic)return
  g.save();g.imageSmoothingEnabled=false
  g.drawImage(pic,SceneRaster.snap(x)-round(pic.width/2)/k,SceneRaster.snap(y)-(pic.height-4)/k,pic.width/k,pic.height/k)
  g.restore()
 }
 // The cloche stands at the near end of the bench with the last pot tended.
 // Count in room pixels from its foot so every edge lands on the grid.
 function cloche(g,s,t){
  const d=s.discover,i=clamp(d.glassSeed??0,0,2),p=Nursery.book(d,s.day).pots[i],k=SceneRaster.scale
  const x=SceneRaster.snap(690),y=SceneRaster.snap(286)
  const px=(a,b,w,h,c)=>{g.fillStyle=c;g.fillRect(x+a/k,y+b/k,w/k,h/k)}
  const row=(dy,w,c)=>px(-w,-dy,w*2,1,c)
  px(-27,1,54,2,'#0a0f1eb0');px(-22,3,44,1,'#0a0f1e70')
  for(let j=4;j<66;j++){
   const u=clamp((j-36)/32),w=round(24*Math.sqrt(1-u*u))
   row(j,w,'#0d2833');px(-w,-j,1,1,'#86c5cc');px(w-1,-j,1,1,'#5d9aa8')
   if(j>12&&j<56&&j%9)px(-w+4,-j,1,1,'#d9fbff80')
  }
  halo(g,x+clamp(p.lamp[0]/8,-13,13),y-31,17,'#ffb354',.6)
  for(let j=0;j<9;j++)row(11-j,8-floor(j/3),j%2?'#af4621':'#9c3d20')
  row(13,10,'#f0984d');row(12,10,'#be5224')
  potted(g,{...p,i},x,y-9.75,4.2)
  const cap=[[0,27,'#402127'],[1,27,'#9d5333'],[2,26,'#ffd98d'],[3,25,'#ce7744'],[60,18,'#402127'],[61,17,'#9d5333'],[62,16,'#ce7744'],[63,13,'#ffd98d'],[64,9,'#ce7744'],[65,6,'#402127'],[66,3,'#ce7744'],[67,4,'#4f8d7d'],[68,5,'#77b49a'],[69,5,'#4f8d7d'],[70,4,'#77b49a'],[71,2,'#ce7744']]
  for(const [dy,w,c] of cap)row(dy,w,c)
  if(Nursery.stirring(d,s.day))for(let j=0;j<5;j++){
   const u=s.calm?.5:(t*.35+j*.2)%1
   g.globalAlpha=sin(u*PI);px(round(sin(j*2.4+t)*18),-round(18+u*42),2,2,'#ffe9a0');g.globalAlpha=1
  }
 }
 function world(g,s,v,t,night){
  const d=s.discover
  if(s.room==='kitchen'){
   const list=Nursery.shelf(d),home=list[d.glassPot]||list[list.length-1]
   if(!home)return
   const i=Nursery.colour(home,home.i)
   ring(g,849,168,23,'#56201862',0,4)
   if(night)halo(g,859,105,39,field[i].colour[2],.42)
   pot(g,859,168,.91)
   potted(g,home,859,147,2)
   if(night)halo(g,859,98,24,field[i].colour[2],.13)
   if((d.glassRoost&&night)||now-arrive<4)butterfly(g,i,880+sin(t)*5,107+cos(t*2.4)*5,.82,t)
   return
  }
  if(s.room!=='glasshouse')return
  const u=now-mist
  if(s.glasshouseArt==='refined'&&window.RailGlass){
   g.save();g.resetTransform();RailGlass.pressure(g,d.glassFlow,u,s.calm);g.restore()
  }
  dew(g,s,t,u)
  cloche(g,s,t)
  feeding(g,d,t,s.calm)
  for(let j=0;j<64;j++){
   const x=j%2?334+sin(7*j+2)*49:620+sin(7*j)*45,y=311+(j*17)%54
   g.globalAlpha=max(0,sin(j*4.3+t*2.1))*.63
   rect(g,x+3*sin(t*1.8+j),y,2+j%9,1,'#9bf3fc')
  }
  g.globalAlpha=1
  for(let j=0;j<16;j++){
   const x=535+((j*41)%42),y=276+((j*3+t*47)%19)
   rect(g,x,y,1,5,'#b3eaff9d')
  }
  for(let j=0;j<36;j++){
   const x=262+(j*93)%421+9*sin(t+j),y=136+(j*37+t*6)%190
   g.globalAlpha=clamp(cos(j+t*.91)*.75)
   rect(g,x,y,1.42,1.4,'#f9f4d0')
  }
  g.globalAlpha=1
  if(now-water<1.3&&!s.calm){
   ring(g,357,351,4+20*(now-water),'#bcf7ff92',1,2+6*(now-water))
  }
  // The three glass floats are in the right-hand bay, just in front of
  // the pale water lilies. Their tiny reflections move with the spillway.
  for(let i=0;i<3;i++){
   const x=590+20*i,y=342+sin(i*2)*6+(s.calm?0:.9*sin(i+t*2))
   floatKey(g,i,x,y,s.calm?0:2.5*t,d.blooms)
  }
  if(!d.glassFlow)return
  if(s.glasshouseArt!=='refined'||!window.RailGlass){
   rect(g,194,286,6,23,grad(g,194,286,200,286,['#14475b','#32bcca','#98fff2','#1892a1','#103543']))
   ring(g,197,286,3,'#affefa',0,1)
   rect(g,196,288,1,11,'#ffffffc3')
   rect(g,198,305,1,2,'#f2ffffb0')
  }
  for(let j=0;j<3;j++)halo(g,356+j*128,325,83,'#27eced',.21)
  if(u<9&&!s.calm){
   g.save();g.globalAlpha=clamp(u*1.5)*clamp((9-u)/3)
   for(let j=0;j<118;j++){
    const a=(t*1.1+j*.239)%1
    const x=[324,548,617][j%3]+(j%9-4)*a*11
    const y=[302,266,311][j%3]-sin(a*PI)*76+23*a
    rect(g,x,y,1,2,'#7afbebcc')
   }
   for(let j=0;j<7;j++)halo(g,302+j*56+sin(t+j)*14,278,88,'#d1ffff',.29)
   g.restore()
  }

  for(const i of cuts(d)){
   const [x,y]=[[322,310],[620,306],[516,271]][i]
   const c=field[i].colour[2]
   halo(g,x,y-40,29,c,.16)
   sproutShadow(g,x,y,18);cutting(g,i,x,y,i===2?54:68)
   halo(g,x-2,y-43,11,c,.08)
  }
 }
 // A moon kite eventually ventures close enough to touch the dog's
 // curls. Draw the insect in front, even after he lies down for a nap.
 function visitors(g,s,v,t){
  if(s.room!=='glasshouse'||!s.discover.blooms)return
  const list=cuts(s.discover),roost=clamp((watch-2.7)/2.25)
  for(const i of list){
   const [x,y]=[[322,310],[620,306],[516,271]][i]
   const a=t+i*7
   let X=x+sin(a*1.09)*49,Y=y-71+sin(2*a)*18
   if(i===2&&list.length===3&&s.dog.room===s.room){
    const sleeping=v.pet?.pose==='sleep',sign=s.dog.dir==='left'?-1:1
    X=mix(X,(v.pet?.x??s.dog.x)+(sleeping?sign*13:2),roost)
    Y=mix(Y,(v.pet?.y??s.dog.y)-(sleeping?20:39),roost)
   }else{
    X=mix(X,390+165*i+sin(a*.88)*25,roost)
    Y=mix(Y,216+19*i+cos(a)*9,roost)
   }
   butterfly(g,i,X,Y,1.28,a,i===2&&roost>.9)
  }
 }
 // The pressed-tin case and the propagation journal share a single,
 // device-pixel-independent stage. Portrait rearranges the actual controls.
 function bench(s,api,title,create){
  api.show(title,host=>{
   const root=document.createElement('section'),panel=document.createElement('canvas'),live=document.createElement('span')
   root.className='glass-bench';root.style.setProperty('--glass-garden','url("'+asset('glasshouse.png')+'")')
   panel.setAttribute('role','application');panel.setAttribute('aria-label',title+'. Use arrow keys and Enter to operate.');panel.tabIndex=0
   live.className='gh-live';live.setAttribute('aria-live','polite')
   root.append(panel,live);host.append(root)
   const g=panel.getContext('2d'),back=document.createElement('canvas'),b=back.getContext('2d')
   let raf=0,active=true,last=0,W,H,vertical,built=false
   const screen=create((txt)=>{live.textContent=txt})
   function size(){
    const w=root.clientWidth||innerWidth,h=root.clientHeight||innerHeight
    vertical=w/h<1.06
    W=vertical?576:816;H=vertical?720:504
    const k=min(w*.94/W,h*.94/H)
    panel.style.width=round(W*k)+'px';panel.style.height=round(H*k)+'px'
    panel.width=back.width=W*1.5;panel.height=back.height=H*1.5
    PanelType.fit(panel,round(W*k))
    b.setTransform(1.5,0,0,1.5,0,0);g.setTransform(1.5,0,0,1.5,0,0)
    screen.layout(b,W,H,vertical);built=true
    paint(performance.now())
   }
   function paint(ms){
    if(!built||!active)return
    g.drawImage(back,0,0,W,H)
    screen.draw(g,ms*.001)
   }
   function frame(ms){
    if(!active)return
    if(ms-last>1000/32&&!document.hidden){paint(ms);last=ms}
    if(active)raf=requestAnimationFrame(frame)
   }
   function touch(e){
    const r=panel.getBoundingClientRect()
    return [(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]
   }
   panel.oncontextmenu=e=>e.preventDefault()
   panel.onpointerdown=e=>{
    if(!e.isPrimary&&e.isPrimary!==undefined)return
    e.preventDefault();panel.focus({preventScroll:true})
    // Capture keeps a drag or a held valve when a finger slides off the glass.
    if(screen.release)try{panel.setPointerCapture(e.pointerId)}catch{}
    screen.tap(...touch(e),e.button===2||e.shiftKey)
    paint(performance.now())
   }
   const letGo=()=>{if(active&&screen.release)screen.release()}
   panel.onpointerup=panel.onpointercancel=letGo
   root.onkeyup=letGo;panel.onblur=letGo
   panel.onpointermove=e=>{
    if(e.buttons&&screen.drag){screen.drag(...touch(e));return}
    panel.style.cursor=screen.hover(...touch(e))?'pointer':'default'
   }
   panel.onpointerleave=()=>screen.hover(-1000,-1000)
   const ro=new ResizeObserver(size)
   size();panel.focus({preventScroll:true});ro.observe(root);raf=requestAnimationFrame(frame)
   return {
    key(e){
     if((e.key==='Enter'||e.key===' ')&&e.target instanceof HTMLButtonElement)return false
     const result=screen.key(e.key.toLowerCase(),e.shiftKey,e.repeat)
     if(result)paint(performance.now())
     return result
    },
    destroy(){active=false;cancelAnimationFrame(raf);ro.disconnect();screen.end?.()}
   }
  })
 }
 const brass=['#402127','#843f25','#ce7744','#ffd98d','#9d5333','#481f2a']
 const steel=['#091222','#375065','#759297','#cef7e5','#739197','#364557']
 function bezel(g,x,y,w,h,metal=brass,bg='#142734',edge=5){
  rect(g,x,y+3,w,h,'#0a1220')
  rect(g,x,y,w,h,grad(g,x,y,x+w,y+h,metal))
  rect(g,x+1,y+1,w-2,1,metal[3]);rect(g,x+1,y+1,1,h-2,metal[2])
  rect(g,x+edge-2,y+edge-2,w-2*edge+4,h-2*edge+4,'#2c2027')
  rect(g,x+edge,y+edge,w-2*edge,h-2*edge,bg)
  rect(g,x+edge,y+edge,w-2*edge,2,'#06132585')
 }
 function bolt(g,x,y,r=5){
  ring(g,x,y+1,r+1,'#081323')
  ring(g,x,y,r,grad(g,x,y-r,x,y+r,brass.slice(1)))
  ring(g,x,y,r*.74,'#ffc273',1)
  line(g,x-r*.53,y-r*.4,x+r*.53,y+r*.4,'#472331',1.8)
 }
 function grain(g,w,h){
  let seed=359
  const f=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
  for(let j=0;j<4300;j++)rect(g,w*f(),h*f(),1+f()*4,1,j%3?'#08182418':'#ffe4aa19')
 }
 function gauge(g,x,y,r,pct){
  ring(g,x,y+3,r+1,'#0b1121');ring(g,x,y,r,grad(g,x,y-r,x,y+r,brass))
  ring(g,x,y,r-5,'#2a2432');ring(g,x,y,r-8,'#f3e5c4')
  ring(g,x,y,r-11,'#ab8d62',1)
  label(g,'PSI',x,y+26,15,'#573c2b',700)
  label(g,'50',x,y-23,16,'#453126',700)
  label(g,'0',x-24,y+9,16,'#503428',700)
  label(g,'100',x+21,y+9,14,'#15483d',700)
  for(let i=0;i<=18;i++){
   const a=PI*(.78+1.44*i/18),u=cos(a),v=sin(a)
   line(g,x+u*(r-13),y+v*(r-13),x+u*(r-(i%3?17:21)),y+v*(r-(i%3?17:21)),i>14?'#267065':'#50404a',i%3?1:2.5)
  }
  const a=PI*(.78+1.44*pct)
  g.save();g.translate(x,y);g.rotate(a)
  shape(g,[-9,-2,r-13,0,-9,3],'#b73329');g.restore();bolt(g,x,y,4)
 }
 function wheel(g,x,y,r,a,ready){
  g.save();g.translate(x,y);g.rotate(a)
  ring(g,0,5,r+4,'#071620')
  ring(g,0,0,r+2,'#5a342b',3)
  if(ready)halo(g,0,0,r*1.22,'#fc9549',.37)
  ring(g,0,0,r*.71,'#111a29');ring(g,0,0,r*.7,'#9d5841',2)
  for(let i=0;i<8;i++){
   const a=i*PI*.25,X=r*cos(a)*.9,Y=r*sin(a)*.9
   line(g,0,3,X,Y+3,'#361127',10)
   line(g,0,0,X,Y,'#b52025',8);line(g,0,-1,X,Y-1,'#ff7740',2.2)
  }
  ring(g,0,4,r-6,'#391229',15)
  ring(g,0,0,r-6,grad(g,-r,-r,r,r,['#8c1d2b','#ff5325','#911328','#e63825','#82102b']),12)
  ring(g,0,0,r-9,'#5c1728',2);ring(g,0,-1,r-3,'#ff994a',1.8)
  ring(g,0,0,17,'#401427');ring(g,0,-1,15,'#ec431d');bolt(g,0,-1,10)
  for(let j=0;j<8;j++){
   g.save();g.rotate(j*PI*.25)
   g.beginPath();g.arc(0,0,r-4,-PI*.49,-PI*.42);g.lineWidth=2
   g.strokeStyle=j<3?'#ffad77':'#ef4d2f';g.stroke()
   ring(g,0,-r+6,1.8,'#7b1727')
   g.restore()
  }
  ring(g,0,-r+5,4,'#ffe2a1')
  rect(g,-4,-r+2,5,2,'#fff7be')
  g.restore()
 }
 // N E S W are bits 1, 2, 4, 8. Open ends on the case only seal at
 // a matching portal. A dry closed loop cannot satisfy the pressure test.
 const startJoints=[6,5,7,11,5, 11,10,11,14,9, 12,7,11,6,14, 9,9,12,5,10]
 const br=[0,1,0,-1],bc=[-1,0,1,0],rise=[-5,1,5,-1]
 const exits=[4,14,19]
 function pressure(joints){
  const wet=Array(20).fill(-1),leaks=[],full=[false,false,false],queue=[]
  if(joints[5]&8){wet[5]=0;queue.push(5)}
  for(let j=0;j<queue.length;j++){
   const i=queue[j],x=i%5,y=floor(i/5)
   for(let d=0;d<4;d++){
    if(!(joints[i]&(1<<d)))continue
    const a=x+br[d],b=y+bc[d],n=i+rise[d]
    if(a>=0&&a<5&&b>=0&&b<4&&(joints[n]&(1<<((d+2)%4)))){
     if(wet[n]===-1){wet[n]=wet[i]+1;queue.push(n)}
    }else if(a===5&&exits.includes(i))full[exits.indexOf(i)]=true
    else if(i!==5||d!==3)leaks.push([i,d])
   }
  }
  const count=queue.length
  return {wet,full,count,leaks,ready:count===20&&full.every(Boolean)&&leaks.length===0}
 }
 function paintPipe(g,x,y,mask,length,lit){
  const dims=[29,26,21,19,14,10]
  const shades=['#110f20','#713329','#b6673d','#ecad72','#56302f',lit?'#1ba0b3':'#1e2932']
  for(let j=0;j<dims.length;j++){
   const c=shades[j],w=dims[j]
   ring(g,x,y,w/2,c)
   for(let d=0;d<4;d++)if(mask&(1<<d))line(g,x,y,x+br[d]*length,y+bc[d]*length,c,w)
  }
  for(let d=0;d<4;d++)if(mask&(1<<d)){
   g.save();g.translate(x,y);g.rotate(d*PI*.5)
   const k=-length+4
   rect(g,-11,k,2,length-8,'#eea766')
   rect(g,-10,k+5,2,length-19,'#ffda91')
   rect(g,8,k,2,length-10,'#83472c')
   rect(g,-4,k,6,length-4,lit?'#52e9f4':'#201e23')
   rect(g,3,k+4,1,length-9,lit?'#c1ffff':'#2e3749')
   rect(g,-16,k-2,32,9,'#42212b')
   rect(g,-15,k-1,30,6,grad(g,-15,0,15,0,brass))
   rect(g,-14,k,28,1,'#ffd692a1')
   rect(g,-12,k+3,4,1,'#efb15b')
   rect(g,-5,k-1,10,6,lit?'#3fa2b8':'#1f212d')
   g.restore()
  }
  ring(g,x,y,11.5,'#42212b',4)
  ring(g,x,y,11,grad(g,x-9,y-10,x+9,y+10,brass),3)
  ring(g,x,y,8,lit?'#157496':'#20222a')
  ring(g,x-1,y-1,6,lit?'#69fff7':'#343845')
  rect(g,x-4,y-4,5,2,lit?'#e7fffc':'#9b9384')
 }
 const pipeCels=new Map()
 function pipe(g,mask,r,lit,t){
  // Connections use a fixed sprite alphabet. Cache the metal and glass,
  // then animate the water passing through the open sections.
  const key=mask+16*Number(lit)+r*32
  if(!pipeCels.has(key)){
   const tile=document.createElement('canvas')
   tile.width=tile.height=r*3
   const b=tile.getContext('2d')
   b.scale(1.5,1.5);b.translate(r,r)
   paintPipe(b,0,0,mask,r,lit)
   pipeCels.set(key,tile)
  }
  g.drawImage(pipeCels.get(key),-r,-r,r*2,r*2)
  if(!lit)return
  for(let d=0;d<4;d++)if(mask&(1<<d)){
   const q=r-(t*22+7*d)%(r-15)
   rect(g,br[d]*q-1,bc[d]*q-1.5,2,3,'#e0ffff')
   rect(g,br[d]*(q-3)-2,bc[d]*(q-3)-2,1,2,'#ccffff')
  }
 }
 function pump(s,api){
  const d=s.discover,joints=d.glassJoints??=startJoints.slice()
  bench(s,api,'Glasshouse irrigation',say=>{
   let tall,W,H,bx,by,cell,wx,wy,wr,gx,gy,gr,focus=-1,aim=0,at=0,reverse=false,last=-1,pointer=-1
   let flow=pressure(joints),done=false,since=-10,report='',changed=-10
   const clock=()=>performance.now()*.001
   const pos=i=>[bx+(i%5+.5)*cell,by+(floor(i/5)+.5)*cell]
   function announce(){
    const ports=['north','east','south','west'].filter((_,i)=>joints[focus]&(1<<i))
    const current=focus===20?'Wheel. ':focus>=0?'Joint '+(floor(focus/5)+1)+', '+(focus%5+1)+'. '+ports.join(', ')+'. '+(flow.wet[focus]===-1?'Dry. ':'Filled. '):''
    say(current+'Pressure reaches '+flow.count+' of 20 pipes. '+flow.full.filter(Boolean).length+' of 3 beds.'+(flow.ready?' Press W to start the mist.':' Turn joints until no pipes leak.'))
   }
   function event(i,back){
    if(done||i<0)return
    if(i===20){
     since=clock()
     api.fx('plug',.76)
     if(flow.ready){
      done=true
      // Commit before the reveal so closing mid-turn still restores the beds.
      d.glassFlow=true;api.save()
      signal([52,59,64]);report='The lines hold.'
     }else {
      api.fx('water',.7)
      report=flow.count===0?'The inlet is blocked.':flow.leaks.length?'A loose end is spraying.':'Pressure must reach every pipe.'
      changed=since;say(report)
     }
     return
    }
    const m=joints[i]
    joints[i]=back?(m>>1)|((m&1)<<3):((m<<1)&15)|(m>>3)
    reverse=back;last=i;at=clock();changed=-10
    const prev=flow;flow=pressure(joints)
    api.fx('peg',.88)
    if(flow.ready){api.fx('plug',.7);signal([64,69,71]);since=-10}
    else if(flow.count>prev.count)signal([52+min(19,flow.count)],.025)
    else if(flow.count<prev.count)api.fx('water',.34)
    aim=flow.count/20;announce();api.save()
   }
   function locate(x,y){
    if(Math.hypot(x-wx,y-wy)<wr+12||
      (Math.abs(x-(tall?W/2:wx))<79&&Math.abs(y-(tall?wy:wy+99))<27))return 20
    const ix=floor((x-bx)/cell),iy=floor((y-by)/cell)
    return ix>=0&&ix<5&&iy>=0&&iy<4?iy*5+ix:-1
   }
   function layout(g,w,h,v){
    W=w;H=h;tall=v;cell=v?84:88;bx=v?73:217;by=v?128:70
    wx=v?118:103;wy=v?568:291;wr=v?55:60
    gx=v?424:103;gy=v?568:137;gr=v?63:58
    aim=flow.count/20
    bezel(g,0,0,W,H,brass,grad(g,0,0,W,H,['#188281','#2c585b','#163840','#15303c','#315354']),12)
    bezel(g,18,18,W-36,H-36,steel,grad(g,0,0,W*.4,H,['#32635f','#173740','#244452']),5)
    grain(g,W,H)
    for(const x of [31,W-31])for(const y of [31,H-31])bolt(g,x,y,6)
    for(const X of [40,W-40]){
     for(let j=1;j<75;j++){
      const Y=(j*41)%(H-46)+23
      rect(g,X-7,Y,3+floor(4*cos(j)),1,j%3?'#12343a65':'#d69e5269')
     }
    }
    const titleY=v?58:37
    label(g,'Nº 03   /   NIGHT BEDS',W/2,titleY,22,'#f3d79f',700)
    if(v)label(g,'IRRIGATION  ·  NIGHT NURSERY',W/2,91,17,'#9dd0ba')
    const yy=by+1.5*cell
    function connect(x,y,X,Y){
     for(const [k,c] of [[25,'#101521'],[21,'#aa512f'],[16,'#f0ad67'],[12,'#49303c'],[8,'#44cada']])line(g,x,y,X,Y,c,k)
    }
    if(v){
     connect(wx,wy,45,wy);connect(45,wy+10,45,yy-10);connect(45,yy,bx+5,yy)
     connect(gx,gy,gx+74,gy);connect(gx+74,gy+12,gx+74,by+cell*4+18)
     const tip=by+cell*4+18
     connect(gx+62,tip,gx+84,tip)
     for(const [x,y] of [[45,wy],[45,yy],[gx+74,gy],[gx+74,tip]]){
      ring(g,x,y,16,'#281a27')
      ring(g,x,y,14,grad(g,x-9,y-11,x+9,y+11,brass))
      bolt(g,x,y,7)
     }
    }else{
     connect(wx,wy,wx,gy);connect(wx-9,yy,bx+7,yy)
     label(g,'PRESSURE',gx,gy-74,18,'#f4d2a0')
    }
    bezel(g,bx-7,by-7,cell*5+14,cell*4+14,brass,'#0c1826',5)
    for(let i=0;i<20;i++){
     const [x,y]=pos(i),r=cell/2
     rect(g,x-r+1,y-r+1,cell-2,cell-2,'#264650')
     ring(g,x,y,r-3,'#061725')
     ring(g,x,y,r-5,grad(g,x-24,y-19,x+25,y+22,['#0c202a','#163442','#153542']))
     for(let n=0;n<16;n++){
      const u=cos(n*PI/8),v=sin(n*PI/8)
      line(g,x+u*(r-8),y+v*(r-8),x+u*(r-12),y+v*(r-12),'#376061',1)
     }
     ring(g,x,y,r-7,'#3f6564',1)
     for(let a=0;a<8;a++){
      const angle=PI*.25*a
      if(a%2)bolt(g,x+cos(angle)*r,y+sin(angle)*r,2.7)
     }
    }
    if(v)label(g,'PRESSURE',gx,gy+80,18,'#f4d2a0')
    else label(g,'OUT',W-95,37,16,'#f4d2a0')
    announce()
   }
   function draw(g,t){
    const age=t-since,dt=t-at,ready=flow.ready
    let f=clamp(age/.57)
    const blink=s.calm?1:.61+.39*sin(t*4)
    gauge(g,gx,gy,gr,clamp(ready?1:.06+.69*aim+(age<1?.13*sin(age*6):0)))
    for(let i=0;i<20;i++){
     const [x,y]=pos(i),r=cell/2
     g.save();g.translate(x,y)
     if(!s.calm&&i===last&&dt<.14){
      g.beginPath();g.rect(-r,-r,cell,cell);g.clip()
      g.rotate((reverse?1:-1)*PI*.5*(1-dt/.14)**2)
     }
     pipe(g,joints[i],r,flow.wet[i]>=0,s.calm?0:t)
     if(pointer===i)ring(g,0,0,r-4,'#f3bc73ad',2)
     if(focus===i)ring(g,0,0,r-3,'#fff2ad',3)
     g.restore()
    }
    for(const [i,k] of exits.entries()){
     const [x,y]=pos(k),on=flow.full[i],X=x+cell/2+(tall?34:64)
     const r=tall?18:26
     line(g,x+cell/2,y,X,y,'#bb7041',18)
     line(g,x+cell/2,y,X,y,on?'#42e7ec':'#172c39',9)
     if(on)halo(g,X,y,r*1.8,field[i].colour[2],.69)
     ring(g,X,y,r+1,'#0d1626');ring(g,X,y,r-1,'#bb7147');ring(g,X,y,r-3,on?'#285153':'#111e2d')
     g.save();g.globalAlpha=on?1:.36
     blossom(g,i,X,y+(i===2?5:0),tall?.61:.91);g.restore()
     if(on)ring(g,X,y,r-3,'#7bfff9',2)
    }
    for(const [i,k] of flow.leaks){
     const [x,y]=pos(i)
     for(let j=0;j<4;j++){
      const u=s.calm?.42:(t*1.4+j*.25)%1,r=cell/2+(age<2?26:14)*u
      const offset=7*sin(j*3.4+.7)
      const xx=x+br[k]*r+bc[k]*offset,yy=y+bc[k]*r+br[k]*offset
      rect(g,xx-1,yy-1,4,4,'#0f7183')
      rect(g,xx,yy,2,2,'#97ffff')
     }
    }
    if(!flow.count)rect(g,bx,by+cell*1.5-2,7,4,'#73fff4')
    wheel(g,wx,wy,wr,s.calm?0:PI*(done?1.8*f:.27*sin(f*PI)),ready)
    if(focus===20||pointer===20)ring(g,wx,wy,wr+4,'#fff2b9',3)
    const cx=tall?W/2:wx
    const cy=tall?wy:wy+99
    bezel(g,cx-73,cy-21,146,42,brass,ready?'#663824':'#192533',4)
    label(g,done?'FLOW':ready?'OPEN':'TEST',cx,cy+1,21,ready?'#fff5be':'#f7d3a9',700)
    if(ready){
     halo(g,cx-55,cy,15,'#99ffaf',blink)
     ring(g,cx-55,cy,4,'#cbffbf')
    }
    const text=done?'The lines hold.':t-changed<3.1?report:ready?'Turn the red wheel to fill the beds.':'Turn the joints. Fill every pipe. No leaks.'
    label(g,text,W/2,H-(tall?45:43),tall?20:22,ready?'#b1ffdf':'#fbe6bd')
    if(done&&(s.calm||age>.77))api.close()
   }
   return {layout,draw,hover(x,y){pointer=locate(x,y);return pointer!==-1},
    tap(x,y,back){
     focus=-1
     event(locate(x,y),back)
    },
    key(k,shift,repeat){
     if(k==='w'||k==='t'){if(!repeat)event(20);return true}
     if(!['arrowup','arrowdown','arrowleft','arrowright',' ','enter','z','x'].includes(k))return false
     if(focus<0){focus=flow.ready?20:5;announce();return true}
     if(k.startsWith('arrow')){
      if(focus===20)focus=5
      else if(k==='arrowleft')focus=focus%5?focus-1:20
      else if(k==='arrowright')focus=focus%5<4?focus+1:20
      else if(k==='arrowup')focus=focus>=5?focus-5:20
      else focus=focus<15?focus+5:20
      announce()
     }else if(!repeat)event(focus,k==='z'||shift)
     return true
    },
    end(){
     if(done){spray(d,api,true);api.save()}
    }}
  })
 }
 // One lamp to move and one valve to hold. The leaves answer both at once,
 // and the night does the rest. Growth since the last visit plays back first.
 const kindred=['bells','iris','lotus']
 const night={
  scorch:['The lamp sat too close.','It singed the new leaves.'],
  stretch:['The lamp was far off.','It grew thin, reaching.'],
  soaked:['Too wet for this one.','Its leaves are yellowing.'],
  thirsty:['It wanted more water.','A shorter night’s growth.']
 }
 function nursery(s,api){
  const d=s.discover,N=Nursery,n=N.book(d,s.day)
  N.settle(d,s.day);api.save()
  bench(s,api,'Night nursery',say=>{
   let page=clamp(d.glassSeed??0,0,2),focus=-1,pointer=-1,slots=[],cx,R,k,soil,tall,W,H
   let misting=false,mistAt=-9,last=0,held=null,shown=0,begun=0,lean=0,wilt=0,gone=-9,bloomAt=-9,tended=false
   const clock=()=>performance.now()*.001
   // The plant has its own grid of whole pixels, two to a pixel of the panel.
   const small=document.createElement('canvas'),q=small.getContext('2d'),cell=4/3,Z=1.22,unit=cell/Z
   small.width=300;small.height=212
   const pot=()=>n.pots[page],view=()=>({...pot(),i:page})
   const playing=()=>shown<pot().stems.length
   const ripe=()=>N.flowering(pot())&&!playing()
   function note(){
    const p=pot(),f=p.stems[p.stems.length-1],t=clock()
    if(!d.glassFlow)return ['The copper pipe is dry.','It runs to the red wheel','by the door.']
    if(t-gone<9&&!p.stems.length)return ['It’s on the kitchen','counter now. One seed','stayed in the pot.']
    if(playing())return ['While I was away…']
    if(ripe()){
     const j=N.suitor(d,page)
     return j<0?['In flower. It will keep','until I take it home.']:['Pollen from the '+kindred[j]+'.','Its seed may take after','that colour.']
    }
    if(p.wet<.12)return p.fed?['Dry, so it waited for me.','Hold Mist for a drink.']:['Drag the lamp. Hold Mist.','Then give it a night.']
    if(tended)return p.wet>N.kinds[page].wet[1]?['Plenty of water.','The rest happens','overnight.']:['The rest happens','overnight.']
    if(!p.stems.length)return ['A fresh seed.','Set the lamp and','give it a night.']
    if(night[f.f])return night[f.f]
    const before=p.stems.length>1?p.stems[p.stems.length-2].a:0
    if(Math.abs(f.a-before)>.14)return page===2?['It turned its back','on the lamp.']:['It grew toward','the lamp.']
    return ['A good, sturdy night.']
   }
   function announce(){
    const p=pot(),x=p.lamp[0]
    say(field[page].name+', '+p.stems.length+' of '+N.NIGHTS+' nights grown. '+note().join(' ')+
     ' The lamp is '+(Math.abs(x)<18?'overhead':x<0?'to the left':'to the right')+'. Soil '+(p.wet<.12?'dry':p.wet>.75?'soaked':'damp')+
     '. Arrows move the lamp. Hold Space for mist. 1 to 3 change pots.'+(ripe()?' Enter takes the flower home.':''))
   }
   function open(i){
    page=d.glassSeed=i;shown=min(pot().seen,pot().stems.length);begun=clock()+.55;lean=0
    if(s.calm)shown=pot().stems.length
    wilt=pot().wet<.12&&!N.flowering(pot())?1:0;misting=false;held=null;bloomAt=-9;tended=false
    if(!playing())pot().seen=shown
    announce()
   }
   function turnTo(i){if(i===page)return;stop();api.fx('page',.6);open(i);api.save()}
   function mistOn(){
    if(misting)return
    if(!d.glassFlow){api.fx('peg',.72);return}
    if(ripe())return
    misting=true;tended=true;mistAt=clock();pot().fed=true;api.fx('water',.7)
   }
   function stop(){
    if(misting){misting=false;announce();api.save()}
    if(held){held=null;announce();api.save()}
   }
   function home(){
    if(!ripe())return
    const flower=N.takeHome(d,page,s.day)
    if(!flower)return
    gone=clock();api.fx('mug',.7);signal([field[page].tone,field[page].tone+7],.05)
    window.Journal?.remember(s,'bloom-'+s.day+'-'+page,field[page].name+' from the night nursery.')
    open(page);api.save()
   }
   function aim(x,y){
    const p=pot()
    p.lamp=[round(clamp(x,-112,112)),round(clamp(y,-172+max(0,Math.abs(x)-40)*.5,-30))]
    tended=true
   }
   function layout(g,w,h,v){
    tall=v;W=w;H=h
    const img=api.art('cloche')
    R=v?480:504;cx=v?W*.5:R*.5;k=R/504*Z;soil=.652*R
    rect(g,0,0,W,H,grad(g,0,0,W,0,['#401f27','#8d442b','#582327','#713322','#341729']))
    for(let j=0;j<96;j++)rect(g,(j*273.53)%W,0,1,80+(j*27.73)%H,j%3?'#3b1e3042':'#e2904542')
    if(v)bezel(g,cx-R*.5-10,0,R+20,R+7,brass)
    if(img)g.drawImage(img,cx-R*.5,0,R,R)
    // The seed notebook is laid below the cloche on a narrow screen.
    const X=v?14:R+12,Y=v?R+14:20,pw=v?W-28:W-X-18,ph=H-Y-(v?14:24)
    bezel(g,X-6,Y-6,pw+12,ph+12,brass,'#543225',4)
    for(let i=0;i<3;i++)rect(g,X+3-i*2,Y+5-i*3,pw,ph,['#a16c39','#c39152','#edd195'][i])
    rect(g,X,Y,pw-4,ph-6,grad(g,X,Y,X+pw,Y,['#d3a964','#f5dfa2','#f9e7b4','#ecc87f']))
    for(let j=0;j<ph/17-2;j++)rect(g,X+14,Y+17+j*17,pw-27,1,'#7349231e')
    for(let j=0;j<ph/30;j++){
     const y=Y+11+round(j*30)
     ring(g,X+9,y,4.5,'#854f2d');rect(g,X-8,y-1,18,2,'#ffd489')
    }
    if(v)rect(g,284,Y+20,2,ph-40,'#9d552f78')
    else{rect(g,553,215,210,2,'#9d552f78');rect(g,553,221,210,1,'#9d552f78')}
    grain(g,W,H)
    const tx=v?155:W-156
    label(g,'NIGHT NURSERY',tx,v?Y+26:Y+34,v?19:23,'#764132',700)
    slots=[0,1,2].map(i=>[tx+(i-1)*(v?79:80),v?Y+90:Y+98])
    announce()
   }
   function lampAt(){const [x,y]=pot().lamp;return [cx+x*k,soil+y*k]}
   function lantern(g,t,on){
    const [x,y]=lampAt(),c=cell,X=round(x/c)*c,Y=round(y/c)*c,top=.2*R+Math.abs(x-cx)**2*.00125
    // Alternate links hang from the brass cap to the hook.
    for(let j=0,v=top;v<Y-15;j++,v+=c*3){
     rect(g,X-c,v,c*2,c*3,'#160f1c');rect(g,X-(j%2?c:0),v,c,c*2,'#b9733d')
    }
    const row=(dy,w,col)=>rect(g,X-w*c,Y+dy*c,w*2*c,c,col)
    const rows=[[2,'#160f1c'],[3,'#ce7744'],[5,'#160f1c'],[6,'#843f25'],[8,'#ce7744'],[11,'#ffd98d'],[12,'#9d5333'],[12,'#402127']]
    rows.forEach(([w,col],j)=>row(j-11,w,col))
    const glow=['#ffd36a','#fff3b4','#fffbe0','#fff3b4','#ffc95c','#ef9a3a']
    glow.forEach((col,j)=>row(j-3,[7,7,7,6,5,3][j],col))
    row(3,2,'#843f25')
    for(const f of [-8,7])rect(g,X+f*c,Y-3*c,c,4*c,'#9d5333')
    if(on)ring(g,X,Y-3*c,24,'#fff2b9b8',1.5)
   }
   function sketch(g,p,x,y){
    // One ink drawing for each night on the page.
    for(let j=1;j<=N.NIGHTS;j++){
     const X=x+(j-2.5)*(tall?60:57),done=j<=min(shown,p.stems.length)
     rect(g,X-22,y+2,44,1,'#6b45327a')
     label(g,String(j),X,y+15,15,done?'#764132':'#a98253')
     if(!done)continue
     let a=X,b=y
     p.stems.slice(0,j).forEach((v,m)=>{
      const A=a+sin(v.a)*v.l*.5,B=b-cos(v.a)*v.l*.5
      const col=v.f==='good'?'#235342':v.f==='scorch'?'#97452a':'#7d7a35'
      line(g,a,b,A,B,col,2)
      const f=m%2?-1:1;line(g,A,B,A+f*7*v.v,B-2,col,2)
      a=A;b=B
     })
     if(j===N.NIGHTS)ring(g,a,b-2,4.5,field[N.colour(p,page)].colour[2])
    }
   }
   function journal(g,t){
    for(const [i,[x,y]] of slots.entries()){
     const w=tall?70:72
     rect(g,x-w/2,y-38,w,76,i===page?'#87422d':'#bd8949')
     rect(g,x-w/2+2,y-36,w-4,72,'#122f38')
     g.save();g.beginPath();g.rect(x-w/2+3,y-35,w-6,70);g.clip()
     if(n.pots[i].seen>=N.NIGHTS)halo(g,x,y-8,36,field[N.colour(n.pots[i],i)].colour[2],.4)
     const pic=N.portrait({...n.pots[i],i},3.7)
     g.imageSmoothingEnabled=false
     if(pic)g.drawImage(pic,round(x-pic.width*c1/2),round(y+27-pic.height*c1+4),pic.width*c1,pic.height*c1)
     shape(g,[x-14,y+24,x+14,y+24,x+11,y+36,x-11,y+36],'#af4621');rect(g,x-16,y+22,32,4,'#e17c38')
     g.restore()
     if(focus===i||pointer===i)rect(g,x-w/2,y+41,w,4,'#315b41')
    }
    const p=pot(),tx=tall?155:W-156
    label(g,field[page].name,tx,tall?slots[0][1]+63:180,tall?22:24,'#522f2a',700)
    const x=tall?422:tx
    sketch(g,p,x,tall?R+98:312)
    note().forEach((v,i)=>label(g,v,x,(tall?R+148:366)+i*25,19,i===0?'#235342':'#594235',i===0?700:500))
   }
   const c1=4/3
   function draw(g,t){
    const p=pot(),dt=clamp(t-last,0,.1);last=t
    // Each missed night takes a little over a second.
    if(playing()&&t>begun){
     const was=floor(shown);shown=min(p.stems.length,shown+dt*.8)
     if(floor(shown)>was)signal([field[page].tone-12+floor(shown)*3],.03)
     if(!playing()){
      p.seen=p.stems.length
      if(N.flowering(p)){bloomAt=t;const a=field[page].tone;signal([a-12,a-5,a,a+4,a+7])}
      announce();api.save()
     }
    }
    if(misting){
     p.wet=min(1,p.wet+dt*.42)
     if(t-mistAt>.8){mistAt=t;api.fx('water',.4)}
    }
    const flower=N.flowering(p),aimed=N.tonight({...p,wet:max(p.wet,.2)},page)
    const bend=flower||playing()?0:clamp(aimed.a-N.tip(p.stems)[2],-.6,.6)
    const dry=p.wet<.12&&!flower&&!playing()?1:0,ease=s.calm?1:1-Math.exp(-dt*1.7)
    lean+=(bend-lean)*ease;wilt+=(dry-wilt)*ease
    const [lx,ly]=lampAt(),live=playing()&&t>begun
    g.save();g.beginPath();g.ellipse(cx,.52*R,.352*R,.335*R,0,PI,TAU);g.lineTo(cx+.352*R,.83*R);g.lineTo(cx-.352*R,.83*R);g.clip()
    if(live){
     // The moon crosses once for each night being remembered.
     const u=shown%1,mx=cx-150+300*u,my=.31*R-34*sin(u*PI)
     halo(g,mx,my,46,'#a9c8ff',.6*sin(u*PI));g.globalAlpha=sin(u*PI)
     ring(g,mx,my,9,'#e9f1ff');ring(g,mx-3,my-2,2,'#b9c8e6');g.globalAlpha=1
    }
    g.globalCompositeOperation='lighter';halo(g,lx,ly+6,150,'#8a4212',.8);halo(g,lx,ly+3,58,'#c97a2c',.62);g.globalCompositeOperation='source-over'
    if(p.wet>.72)rect(g,cx-R*.36,soil-70,R*.72,150,grad(g,0,soil-70,0,soil+80,['#9fd8e800','#9fd8e826','#9fd8e812']))
    g.restore()
    // Soil goes pale as it dries.
    g.save();g.beginPath();g.ellipse(cx,.652*R,.136*R,.0205*R,0,0,TAU);g.clip()
    if(p.wet<.4)for(let j=0;j<90;j++){
     const u=j*.6180339%1,v=j*.7548776%1
     g.globalAlpha=clamp((.4-p.wet)*2.4)
     rect(g,round((cx-.136*R+u*.272*R)/cell)*cell,round((.632*R+v*.041*R)/cell)*cell,cell*(2+j%4),cell,j%3?'#8d6040':'#b98a5a')
    }else if(p.wet>.7)for(let j=0;j<22;j++)rect(g,cx-.12*R+j*.6180339%1*.24*R,.637*R+j*.7548%1*.03*R,cell*3,cell,'#7fb4c0b0')
    g.restore()
    sproutShadow(g,cx,soil+2,20)
    lantern(g,t,held||pointer===9)
    q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,300,212);q.globalCompositeOperation='source-over';q.translate(150,202)
    const sway=s.calm?0:.014*sin(t*1.1)+(misting?.02*sin(t*7):0)
    N.draw(q,view(),{cell:unit,grow:shown,lean,sway,wilt,lamp:p.lamp,open:s.calm||bloomAt<0?1:clamp((t-bloomAt)/1.1)})
    // Light falls off from the lamp over leaves and petals alike.
    q.globalCompositeOperation='source-atop'
    const lit=q.createRadialGradient(p.lamp[0]/unit,p.lamp[1]/unit,4,p.lamp[0]/unit,p.lamp[1]/unit,190)
    lit.addColorStop(0,'#ffd27a6b');lit.addColorStop(.35,'#ffb85318');lit.addColorStop(.62,'#07183326');lit.addColorStop(1,'#07183378')
    q.fillStyle=lit;q.fillRect(-150,-202,300,212)
    g.imageSmoothingEnabled=false
    const left=round((cx-150*cell*k/Z)*1.5)/1.5,over=round((soil-202*cell*k/Z)*1.5)/1.5
    g.drawImage(small,left,over,300*cell*k/Z,212*cell*k/Z)
    // Beads gather on the glass and run when there is plenty of water.
    for(let j=0;j<floor(p.wet*64);j++){
     const f=j%2?-1:1,u=j*.6180339%1,edge=.342*R*Math.sqrt(1-max(0,.5-u*.62)**2*2.6)-6-j*.7548%1*26
     const slide=!s.calm&&p.wet>.45&&j%7===0?(t*9+j*13)%34:0
     const x=round((cx+f*edge)/cell)*cell,y=round((.27*R+u*.5*R+slide)/cell)*cell
     rect(g,x,y,cell,cell*2,'#a8dcf2b8');rect(g,x,y,cell,cell,'#f1fdffd8')
    }
    if(misting&&!s.calm)for(let j=0;j<44;j++){
     const u=(Math.abs(sin(j*91.7)*437.5)+t*1.35)%1,x=cx+(Math.abs(sin(j*37.3)*911.3)%1-.5)*R*.52*(.45+.55*u)
     rect(g,x,R*.22+u*R*.42,2,6,'#abf8ffb8');rect(g,x,R*.22+u*R*.42,2,2,'#fff8ee')
    }
    if(ripe()&&t-bloomAt>.8){
     const j=N.suitor(d,page),a=s.calm?.72:t,all=[N.colour(p,page)]
     if(j>=0)all.push(N.colour(n.pots[j],j))
     const [x,y]=N.tip(p.stems)
     for(const [m,i] of all.entries())butterfly(g,i,cx+(x+70*cos(a*.8+m*2.6))*k,soil+max(-186,y-22+34*sin(a*1.15+m*2))*k,1.7,a+m)
    }
    // A single wide key sits in the plinth.
    const ready=ripe(),by=R-35,on=d.glassFlow&&!playing(),down=misting?4:0,hot=pointer===3||focus===3
    rect(g,cx-104,by-28,208,59,'#21131c');rect(g,cx-100,by-19,200,47,'#714335')
    rect(g,cx-100,by+down-24,200,47,grad(g,0,by-24,0,by+23,['#f0cd90','#946842','#6c3e34']))
    rect(g,cx-98,by+down-21,196,41,grad(g,0,by-18,0,by+20,misting?['#1b5a66','#2f8290']:ready?['#6b3c25','#3f2220']:['#385a5d','#162738']))
    if(hot)rect(g,cx-94,by+down-24,188,3,'#ffeea5')
    label(g,ready?'Take home':misting?'Misting…':'Hold for mist',cx,by+down,21,ready?'#ffe2a0':on?'#8df3ff':'#a29e92',700)
    journal(g,t)
   }
   function locate(x,y){
    const tab=slots.findIndex(([a,b])=>Math.abs(x-a)<38&&Math.abs(y-b)<42)
    if(tab>=0)return tab
    if(Math.abs(x-cx)<108&&Math.abs(y-R+35)<34)return 3
    const [a,b]=lampAt()
    if(Math.hypot(x-a,y-b)<42)return 9
    // Tapping open glass brings the lamp along, so a thumb need not cover it.
    return Math.abs(x-cx)<.33*R&&y>.23*R&&y<.62*R?8:-1
   }
   open(page)
   return {layout,draw,
    hover(x,y){pointer=locate(x,y);return pointer>=0},
    tap(x,y){
     focus=-1
     const i=locate(x,y)
     if(i>=0&&i<3)turnTo(i)
     else if(i===3)ripe()?home():mistOn()
     else if(i>=8){
      const [a,b]=lampAt()
      held=i===9?[a-x,b-y]:[0,0]
      api.fx('peg',.4)
      if(i===8)aim((x-cx)/k,(y-soil)/k)
     }
    },
    drag(x,y){if(held)aim((x+held[0]-cx)/k,(y+held[1]-soil)/k)},
    release(){stop();pointer=-1},
    key(key,shift,repeat){
     if(['1','2','3'].includes(key)){if(!repeat)turnTo(+key-1);return true}
     if(key===' '||key==='m'){if(!repeat){focus=3;mistOn()}return true}
     if(key==='enter'||key==='h'){if(!repeat&&ripe())home();return true}
     if(!key.startsWith('arrow'))return false
     const [x,y]=pot().lamp,step=shift?3:9;held=[0,0]
     aim(x+(key==='arrowright')*step-(key==='arrowleft')*step,y+(key==='arrowdown')*step-(key==='arrowup')*step)
     return true
    },
    end(){stop();api.save()}}
  })
 }
 // The three fish move on a flexible spine. Paint their cels just once
 // for the pool close-up and the much smaller view beside the bench.
 const koiColours=[
  ['#233348','#91352e','#d44120','#ff7b2c','#ffbe66','#fff2c8'],
  ['#142849','#20436a','#4887ab','#81bfd4','#ace3e2','#e4faf4'],
  ['#46283a','#9c472d','#ec802c','#ffc545','#ffed82','#fffbd0']
 ]
 const koiName=['copper','silver','gold']
 const school=d=>[0,1,2].filter(i=>d.pondKoi&(1<<i))
 const fishCels=[]
 function swimming(g,i,x,y,a,t,k){
  const n=floor((t*1.17+i*.27)*16)%16,key=i*16+n
  if(!fishCels[key]){
   const c=fishCels[key]=document.createElement('canvas')
   c.width=132;c.height=84
   const q=c.getContext('2d'),p=koiColours[i],phase=n*TAU/16
   q.translate(71,42)
   const bend=x=>round(sin(phase+x*.049)*(1.2+14*((34-x)/100)**2))
   q.save();q.translate(-34,bend(-34));q.rotate(.42*sin(phase-2.25))
   for(const s of [-1,1]){
    q.save();q.scale(1,s)
    // Both lobes share a moving hinge and trail the body.
    shape(q,[3,0,-6,6,-17,11,-29,12,-20,1,-10,-1,2,-2],p[1])
    shape(q,[1,0,-14,9,-27,11,-19,2,-10,0],p[3])
    for(let j=0;j<4;j++)line(q,-2,1+j*.45,-26+2*j,10-j*2,j%2?p[4]:p[5],1.4)
    q.restore()
   }
   q.restore()
   for(const s of [-1,1])for(const [x,k] of [[18,1],[-10,.66]]){
    q.save();q.translate(x,bend(x)+5*s);q.scale(k,s*k)
    q.rotate(.19*sin(phase-1+x*.075))
    shape(q,[1,0,-3,14,-8,19,-17,21,-21,20,-19,12,-7,-1],p[1])
    shape(q,[0,1,-4,13,-9,18,-19,20,-16,11,-6,4],p[3])
    for(let j=0;j<4;j++)line(q,-3-j,4,-5-j*4,j===0?12:18,j%2?p[4]:p[2],1.5)
    line(q,-18,19,-10,18,p[5],1.4)
    q.restore()
   }
   for(let x=-37;x<=39;x++){
    const u=(x+37)/77,h=round(2+Math.sqrt(1-(u*2-1)**2)*(5+9*u)),b=bend(x)
    for(let j=1-h;j<h;j++){
     const v=j/h
     // Irregular colour fields follow the backbone as it bends.
     const spot=(a,y,r)=>(x-a+sin(j*.64))**2+(j-y+cos(x*.81))**2<r*r
     const red=spot(26,-1,8)||spot(5,6,11)||spot(-6,-6,7)||spot(-23,2,6)
     const mark=i===0?!red:i===1?!(spot(11,5,6)||spot(-8,-4,8)||spot(26,-3,4)||spot(-19,4,5)):spot(29,-4,3)
     const scale=x<16&&(x+round(j/3)%2*2)%5===0&&j%3===0
     let idx=(mark?5:3)-(v>.38||v<-.81?1:0)-(scale||v>.74?1:0)
     if(h-Math.abs(j)===1)idx=0
     let c=p[max(idx,0)]
     if(i===0&&mark&&idx)c=['','#98655d','#ba8772','#d5ac91','#e8d8ba','#fff6da'][idx]
     if(i===0&&(spot(-13,4,2)||spot(15,-5,3)||spot(10,-5,1.7)))c='#343646'
     rect(q,x,b+j,1,1,c)
    }
   }
   for(const s of [-1,1]){
    const ey=bend(29)+s*8
    rect(q,27,ey-2,5,4,p[1]);rect(q,28,ey-2,4,4,'#12192a');rect(q,30,ey-1,1,1,'#fff6c8')
    line(q,36,bend(36)+s*3,42,bend(36)+s*7,p[4])
    line(q,20,bend(20)+s*5,18,bend(18)+s*9,p[2])
    line(q,18,bend(18)+s*9,21,bend(21)+s*11,p[2])
   }
   for(let x=-19;x<12;x++){
    const y=bend(x),h=round(2.5*sin(PI*(x+19)/31))
    rect(q,x,y-h,1,h*2,p[x%3?3:2]);rect(q,x,y-h,1,1,p[5])
   }
  }
  g.save();g.translate(round(x),round(y));g.rotate(a);g.scale(k,k)
  g.imageSmoothingEnabled=k<.6
  g.drawImage(fishCels[key],-71,-42)
  g.restore()
 }
 // There is just one stream, behind the bench. A pinch of food draws
 // the fish along its front edge to the player, then they disperse.
 function feeding(g,d,t,calm){
  const age=now-water
  if(!d.pondKoi)return
  g.save()
  g.beginPath();g.rect(340,343,51,21);g.rect(413,352,141,12);g.rect(570,321,87,44);g.clip()
  for(const i of school(d)){
   const a=t*.55+i*TAU/3,X=611+30*sin(a),Y=342+10*sin(a*2+i)
   const wait=age-i*.4,join=calm?(age<7?1:0):clamp(wait/2.1)*clamp((9-wait)/3)
   const x=mix(X,365+12*sin(a),join)
   const y=mix(Y,350+4*cos(3*a)+i*4,join)*(1-join*.015)+8*sin(join*PI)
   const face=join>0&&join<1?(wait<3?PI:0):Math.atan2(8*cos(2*a+i),22*cos(a))
   g.globalAlpha=.89
   swimming(g,i,x,y,face,t,.23+join*.05)
   if(join>.85&&!calm){
    const f=(wait*1.2)%1
    ring(g,x+cos(face)*8,y+sin(face)*3,f*8+1,'#c9fff2a2',.74,f*3+.5)
   }
  }
  g.globalAlpha=1
  if(age<6)for(let i=0;i<8;i++){
   const u=age-i*.063
   if(u>=0&&u<1.5+i*.6)rect(g,353+27*sin(i*92)*.5,351+i%4*3,2.2,1.25,'#ffcd7a')
  }
  g.restore()
 }
 const glasses=[
  {name:'star',pitch:76,edge:'#8e4e1e',colour:'#ffa824'},
  {name:'moon',pitch:71,edge:'#392f82',colour:'#ab85ff'},
  {name:'drop',pitch:69,edge:'#03566c',colour:'#2fdfec'},
  {name:'heart',pitch:66,edge:'#992a3a',colour:'#fe6673'},
  {name:'leaf',pitch:74,edge:'#136459',colour:'#7aec72'}
 ]
 const icons=[
  ['    #    ','   ###   ','#########',' ####### ','  #####  ','  #####  ',' ##   ## '],
  ['   #### ',' #####  ','#####   ','####    ','####    ','#####   ',' #######','  ##### '],
  ['   #   ','  ###  ',' ##### ',' ##### ','#######','#######',' ##### ','  ###  '],
  [' ### ### ','#########','#########',' ####### ','  #####  ','   ###   ','    #    '],
  ['     ###','  ######',' ##### #',' #### ##',' ### ###',' ## ### ',' # ###  ','#       ']
 ]
 function glass(g,i,x,y,k,hit=false){
  const {edge,colour}=glasses[i],shape=icons[i]
  g.save();g.translate(round(x),round(y));g.scale(k,k)
  if(hit)halo(g,0,0,48,colour,.85)
  ring(g,0,3,21,'#061025')
  ring(g,0,1,20,grad(g,0,-20,0,20,['#ffffbb','#b15f31','#563126','#c89b52','#744634']))
  ring(g,0,0,18,'#f9cc7b')
  ring(g,0,0,18,'#381f2b')
  ring(g,0,0,16,grad(g,-3,-16,3,16,[colour,edge,'#18243b',edge,colour]))
  ring(g,0,0,15,colour,1.35)
  g.beginPath();g.arc(0,0,12,PI*.23,PI*.77);g.strokeStyle=colour;g.lineWidth=1.3;g.stroke()
  g.beginPath();g.arc(0,0,13,PI*1.31,PI*1.65);g.strokeStyle='#fffabdbc';g.stroke()
  rect(g,10,7,2,2,'#fff4be88')
  rect(g,-10,-11,5,2,'#ffffffb4');rect(g,-12,-9,3,2,'#ffffffcf')
  for(const [j,row] of shape.entries())for(let n=0;n<row.length;n++)if(row[n]==='#'){
   rect(g,n*2-row.length,j*2-shape.length,2.1,2.1,hit?'#fffee0':colour)
  }
  g.restore()
 }
 function pad(g,x,y,r,a){
  g.save();g.translate(round(x),round(y));g.scale(r/28,r/28)
  ring(g,1,6,29,'#031c37a2',0,24);g.rotate(a)
  const p=[0,0,24,8,21,15,9,22,-7,23,-19,18,-27,7,-28,-6,-23,-15,-12,-21,7,-23,18,-18,26,-10,28,0]
  shape(g,p,'#102635');g.translate(0,-2)
  shape(g,p,grad(g,-9,-24,8,24,['#7eb865','#367960','#113848','#185253']))
  for(let j=0;j<12;j++){
   const t=-.23-j*.46
   line(g,-1,1,cos(t)*25,sin(t)*20,'#a2d36579',.88)
  }
  for(let j=0;j<10;j++){
   const t=3.42+j*.236
   rect(g,26*cos(t),21*sin(t),j%2?2:4,1.6,'#d7eb938d')
  }
  rect(g,-11,-9,4,2,'#c6fafa');rect(g,-9,-11,2,2,'#a7f2ee')
  g.restore()
 }
 // The keys are points on a glasshouse chart. A *single* ripple must
 // hit them in the engraved order. Each phrase has a generous solution
 // region on the water, including when the pond is turned for a phone.
 const reeds=[
  [[114,260],[268,74],[477,235]],
  [[126,108],[228,302],[421,76],[487,246]],
  [[89,193],[222,71],[266,305],[443,247],[506,78]]
 ]
 const phrases=[
  ['120','201','102','210','021','012'],
  ['3120','2301','1320','2013','0213','1032'],
  ['14320','23104','41320','12034','23014','20314']
 ]
 function chimes(s,api){
  const d=s.discover,owned=cuts(d),day=max(1,s.day||1)
  d.pondDays??=[0,0,0]
  bench(s,api,'Glass chimes',say=>{
   const clock=()=>performance.now()*.001
   let page=owned.find(i=>d.pondDays[i]!==day)??owned[0]??0
   let W,H,tall,top,bottom,scale,cx,cy,slots,drop,focus=-1,hint='',cursor=null
   const fish=[]
   const arranged=()=>d.pondDays[page]===day
   const tune=()=>Array.from(arranged()&&d.pondScores?.[page]||phrases[page][(day-1)%6],Number)
   const ready=()=>has(d,page)
   const toChart=(x,y)=>tall?[300+(y-cy)/scale,190-(x-cx)/scale]:[300+(x-cx)/scale,190+(y-cy)/scale]
   const toPanel=([x,y])=>tall?[cx-(y-190)*scale,cy+(x-300)*scale]:[cx+(x-300)*scale,cy+(y-190)*scale]
   const order=ids=>ids.map(i=>glasses[i].name).join(', ')
   function explain(){
    if(!d.glassFlow)return 'Follow the dry copper feed to the red wheel.'
    if(!ready())return 'Grow '+field[page].name.toLowerCase()+' at the potting bench.'
    if(arranged())return 'One ripple writes a tune for the train radio.'
    return handWords('Tap the pond. One ripple must play this tune.')
   }
   function announce(){
    const where=reeds[page].map((p,i)=>{
     const [x,y]=toPanel(p)
     return glasses[i].name+' at '+round(x/W*100)+'%, '+round(y/H*100)+'%'
    })
    say('Glass chimes. Keys 1 to 3 select a flower. '+field[page].name+'. '+explain()+
      (ready()?' Order: '+order(tune())+'. '+where.join('. ')+'. Arrow keys move the drop. Shift for fine steps. Space releases it.':''))
   }
   function layout(g,w,h,v){
    W=w;H=h;tall=v;top=v?86:69;bottom=H-(v?82:56)
    cx=w*.5;cy=(top+bottom)/2;scale=min((w-30)/(v?380:600),(bottom-top)/(v?600:380))
    slots=[0,1,2].map(i=>[49+64*i,top*.5])
    // A low underwater glaze, reflected strips of iron and moonlit stones.
    const img=api.art('fishwater')
    g.drawImage(img,0,486,v?891:1640,455,0,top,W,bottom-top)
    g.globalCompositeOperation='multiply'
    rect(g,0,top,W,bottom-top,grad(g,0,top,0,bottom,['#405692','#38629b','#39547f','#152652']))
    g.globalCompositeOperation='source-over'
    rect(g,0,top,W,bottom-top,grad(g,0,top,0,bottom,['#04192855','#0a485b31','#09274059']))
    const light=g.createRadialGradient(cx,cy,0,cx,cy,W*.65)
    light.addColorStop(0,'#5af1ff0f');light.addColorStop(.66,'#03173228');light.addColorStop(1,'#030e22b0')
    rect(g,0,top,W,bottom-top,light)
    for(let x=0;x<W;x+=146)for(let j=0;j<94;j++){
     rect(g,x+j*.32+3*cos(j*1.4),top+j*2,7,2,'#04122729')
    }
    for(const [x,y,a] of [[0,bottom,.5],[W,top,3.7],[0,top,2]]){
     for(let j=0;j<9;j++)pad(g,x+96*cos(j*.73)*sin(j*8),y+64*sin(j*.74),15+12*cos(j*.91),a+j*.36)
    }
    for(const [y,h] of [[0,top],[bottom,H-bottom]]){
     bezel(g,0,y,W,h,brass,grad(g,0,y,0,y+h,['#23444a','#0e242d','#0d1926']),5)
     for(const x of [13,W-14])for(const k of [y+13,y+h-14])bolt(g,x,k,4)
    }
    rect(g,213,10,1,top-20,'#bf8b50');rect(g,217,10,1,top-20,'#8a653d')
    if(!v)label(g,'CHIMES',290,top*.5,20,'#ffdd99',700)
    grain(g,W,H);fish.length=0;cursor=null;focus=-1;announce()
   }
   function choose(i){
    page=i;drop=null;hint='';cursor=null
    api.fx('mug',.37);announce()
    if(ready())signal(tune().map(j=>glasses[j].pitch),.038)
   }
   function cast(x,y){
    const [a,b]=toChart(x,y)
    const hits=reeds[page].map(([u,v],i)=>({i,r:Math.hypot(u-a,v-b)})).sort((p,q)=>p.r-q.r)
    drop={a,b,start:clock(),hits,next:0,done:false,playing:arranged()}
    api.fx('water',.58);hint=''
   }
   function resolve(){
    drop.done=true
    if(!ready())return
    const notes=drop.hits.map(n=>n.i),target=tune(),miss=target.findIndex((i,j)=>i!==notes[j])
    if(drop.playing||miss<0){
     const first=!(d.pondKoi&(1<<page))
     d.pondKoi=(d.pondKoi||0)|(1<<page)
     d.pondAir=notes.map(i=>glasses[i].pitch)
     // Preserve the spacing as well as the pitch of a drop. Reserve one
     // eighth-note per chime, then spread the rest over the radial gaps.
     const firstRadius=drop.hits[0].r
     const span=max(1,drop.hits[notes.length-1].r-firstRadius)
     d.pondPulse=drop.hits.map(({r},i)=>i+round((r-firstRadius)*(10-notes.length)/span))
     d.pondDays[page]=day
     d.pondScores??=[]
     d.pondScores[page]=notes.join('')
     api.save()
     hint=first?'A '+koiName[page]+' koi! Feed it left of the bench.':drop.playing?'Listen for your tune on the carriage radio.':'A new pattern at dawn. For now, play freely.'
     if(!drop.playing)signal([50,57,62,69,76],.041)
    }else{
     const a=glasses[target[miss]].name,b=glasses[notes[miss]].name
     hint='Try closer to the '+a+' than the '+b+'.'
    }
    say(order(notes)+'. '+hint)
   }
   function animateFish(g,t,pos){
    for(const i of school(d)){
     const m=fish[i]??={x:s.calm?W*(.24+.24*i):i===2?W+42:-28,y:cy+(i-1)*97,a:i===2?PI:0,last:t}
     if(!s.calm){
      const dt=clamp(t-m.last,0,.08),age=drop?t-drop.start:99
      const u=t*.39+i*TAU/3
      const approach=pos?clamp((age-.6)*1.2)*clamp((5.6-age)*.66):0
      const x=mix(cx+cos(u)*W*.32,(pos?.[0]??cx)+cos(u*2)*38,approach)
      const y=mix(cy+sin(2*u+i*.22)*(bottom-top)*.34,(pos?.[1]??cy)+sin(u*2)*38,approach)
      const a=Math.atan2(y-m.y,x-m.x)-m.a
      const speed=min(86+approach*41,22+Math.hypot(y-m.y,x-m.x)*.54)
      m.a+=clamp(Math.atan2(sin(a),cos(a)),-2.25*dt,2.25*dt)
      m.x+=speed*dt*cos(m.a);m.y+=speed*dt*sin(m.a);m.last=t
     }
     g.globalAlpha=.24
     g.save();g.translate(m.x+5,m.y+11);g.rotate(m.a)
     ring(g,0,0,38,'#010e21',0,12);g.restore()
     g.globalAlpha=.81+.078*cos(t*.87+i)
     swimming(g,i,m.x,m.y,m.a,t,.88+i*.07)
     g.globalAlpha=1
    }
   }
   function draw(g,ms){
    const t=s.calm?1:ms,age=drop?ms-drop.start:99
    const radius=drop?age*(s.calm?385:216):0
    const pos=drop?toPanel([drop.a,drop.b]):null
    if(drop&&!drop.done){
     while(drop.next<drop.hits.length&&radius>=drop.hits[drop.next].r){
      const hit=drop.hits[drop.next++]
      hit.time=ms;signal([glasses[hit.i].pitch],ready()?.069:.032,Sound.effectsBus)
     }
     if(drop.next===drop.hits.length)resolve()
    }
    g.save();g.beginPath();g.rect(0,top,W,bottom-top);g.clip()
    animateFish(g,t,pos)
    for(let i=0;i<85;i++){
     const x=(i*154.4)%W+cos(.68*t+i)*8,y=top+12+(i*538.2)%(bottom-top)
     g.globalAlpha=.56*clamp(sin(i*1.27+t*1.55))
     rect(g,x,y,3+i%8,1.3,i%3?'#83dae8':'#f3f8dd')
    }
    g.globalAlpha=1
    if(pos){
     const [x,y]=pos
     if(!s.calm){
      const reach=radius*scale
      for(let j=0;j<3;j++)if(reach>j*10)ring(g,x,y,reach-j*10,['#b0fffce8','#6cdddab4','#80dff45b'][j],j?1.3:2.3)
     }
     g.globalAlpha=clamp(6-age)
     ring(g,x,y,5,'#ccfff4',2)
     ring(g,x,y,2,'#f3fff0')
     g.globalAlpha=1
    }
    for(const [i,p] of reeds[page].entries()){
     const [x,y]=toPanel(p),index=drop?.hits.findIndex(h=>h.i===i)
     const hit=drop?.hits[index],when=hit?.time===undefined?9:ms-hit.time
     const r=40+sin(i)*3,bob=s.calm?0:sin(t*1.3+i)*1.35-4*clamp((.38-when)*3)
     const u=y+bob
     const c=glasses[i].colour
     pad(g,x-22,u+16,20,-1+i)
     pad(g,x+29,u-9,18,1+i)
     pad(g,x,u,r,i*.75+1.2)
     ring(g,x,u+5,25,'#051b31cf',0,21)
     halo(g,x,u,41,c,.33)
     glass(g,i,x,u-5,1.14,when<.48)
     for(let j=0;j<4;j++){
      const a=t*1.7+i+j*.47
      g.globalAlpha=.35+.14*sin(a)
      rect(g,x-10+sin(a)*5,u+36+j*3,18-3*j,1,c)
     }
     g.globalAlpha=1
     if(drop&&ready()&&index<drop.next&&age<9){
      ring(g,x+21,u+15,13,'#0a2232');ring(g,x+21,u+15,12,'#ffda8a',1)
      label(g,index+1,x+21,u+15,18,'#fff7cc',700)
     }
    }
    if(cursor){
     const [x,y]=cursor
     ring(g,x,y,9,'#081c34',3.5)
     ring(g,x,y,9,'#ffffc1',1.5)
     ring(g,x,y,2,'#ffffdf')
    }
    g.restore()
    for(const [i,[x,y]] of slots.entries()){
     const lit=has(d,i),selected=i===page
     if(selected)halo(g,x,y,35,field[i].colour[2],.5)
     ring(g,x,y,25,selected?'#ffee9e':focus===i?'#add8a0':'#9d7247',selected?3:1)
     if(!lit)g.globalAlpha=.43
     blossom(g,i,x,y+(i===2?9:0),i===0?1.42:1.04)
     g.globalAlpha=1
     if(d.pondKoi&(1<<i)){
      ring(g,x+18,y-15,9,'#132535');ring(g,x+18,y-15,8,d.pondDays[i]===day?'#b7ffcb':'#f4c477',1.5)
      line(g,x+14,y-15,x+17,y-12,'#dcffd7',2)
      line(g,x+17,y-12,x+22,y-18,'#dcffd7',2)
     }
    }
    if(ready()){
     const target=tune(),k=tall?62:83
     for(const [j,i] of target.entries()){
      const x=(tall?390:573)+k*(j-(target.length-1)*.5),y=top*.5
      const h=drop?.hits[j],reached=h?.time!==undefined
      if(j){
       const m=x-k*.5
       shape(g,[m-4,y-5,m+3,y,m-4,y+5],'#f7be70')
      }
      if(drop?.playing&&!reached){
       ring(g,x,y,19,'#081a27')
       ring(g,x,y,19,'#786541',1.5)
      }else glass(g,drop?.playing?h.i:i,x,y,1.01,reached&&ms-h.time<.64)
      if(reached){
       const ok=drop.playing||h.i===i
       ring(g,x,y,24,ok?'#96ffa9':'#ff8662',2.5)
       if(!ok){
        ring(g,x+18,y+15,8,'#792d29')
        for(const s of [-1,1])line(g,x+14,y+s*4+15,x+22,y-s*4+15,'#ffc2a7',2)
       }
      }
     }
    }else label(g,field[page].name,tall?389:570,top*.5,23,'#efe1af',700)
    const message=hint&&!(arranged()&&age>6)?hint:explain()
    const size=tall?22:21
    g.font='600 '+size+'px Cedar, monospace'
    const fit=min(size,size*(W-56)/max(1,g.measureText(message).width))
    label(g,message,cx,(bottom+H)*.5,fit,'#f8e6bd',600)
   }
   function tab(x,y){
    return y>=0&&y<=top?slots.findIndex(([a])=>Math.abs(a-x)<32):-1
   }
   return {layout,draw,
    hover(x,y){
     focus=tab(x,y)
     if(focus>=0)cursor=null
     return focus>=0||y>top&&y<bottom
    },
    tap(x,y){
     cursor=null
     const i=tab(x,y)
     if(i>=0)choose(i)
     else if(y>top&&y<bottom)cast(x,y)
    },
    key(k,shift,repeat){
     if(['1','2','3'].includes(k)){if(!repeat)choose(+k-1);return true}
     if(!['arrowleft','arrowright','arrowup','arrowdown',' ','enter'].includes(k))return false
     cursor??=[cx,cy]
     if(k===' '||k==='enter'){
      if(!repeat)cast(...cursor)
     }else{
      const step=shift?4:16
      cursor[0]=clamp(cursor[0]+(k==='arrowleft'?-step:k==='arrowright'?step:0),12,W-12)
      cursor[1]=clamp(cursor[1]+(k==='arrowup'?-step:k==='arrowdown'?step:0),top+12,bottom-12)
      say('Drop at '+round(cursor[0]/W*100)+'%, '+round(cursor[1]/H*100)+'%')
     }
     return true
    }}
  })
 }
 Discover.add({rooms,items:item,use,edge,tick,
  enter(s){
   watch=0;water=-20;drip=now+2.8;looked=false
   if(s.room==='kitchen'&&Nursery.shelf(s.discover).length)Scene.load('seedlings')
  },
  under:world,over:visitors
 })
})()
