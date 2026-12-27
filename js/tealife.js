/* A one-person hideaway on the edge of Fern Falls. Keep the historical
   room key so even a save made on the old bench has a way home. */
window.TeaLife=(()=>{
 'use strict'
 const {min,max,sin,cos,PI,abs,round}=Math
 const clamp=(v,a=0,b=1)=>min(b,max(a,v)),ease=k=>k*k*(3-2*k)
 const seed=n=>abs(sin(n*666.443+67.13)*14342.229)%1
 const room={title:'Fern Falls hideaway',art:'teastudio',width:1620,outside:false,
  reach,bounds:[36,350,1582,514,[0,385,314,540],[280,446,407,540],[1530,343,1620,370]],
  arrival:[419,364,'down'],needs:['fernpool','fallsview','roadcanopy','roadflora']}
 const leaves=['teawater','whitehart','wildlife',...Blends.assets]
 // A slow connection should never make the whole room wait for a
 // close-up. A closed dialog must not be brought back by a late image.
 function prepare(host,keys,build){
  if(keys.every(Discover.art))return build()
  let closed=false,view
  const label=document.createElement('p')
  label.className='clay-wait';label.textContent='One moment…';host.appendChild(label)
  Promise.all(keys.map(Scene.load)).then(images=>{
   if(closed)return
   if(images.some(v=>!v)){label.textContent='Couldn’t load the close-up. Please try again.';return}
   label.remove();view=build()
  })
  return {key(e){return view?.key?.(e)},destroy(){closed=true;view?.destroy?.()}}
 }
 const heat=s=>clamp((max(s.discover.stoveEnd||0,s.discover.fireEnd||0)-s.elapsed)/43)
 const seat=[649,337,'right']
 let visitTime=0,glass=0,still=0,visitor=0,watch='',water=-10,waterPlant=-10
 function enter(s,api,from){
  const d=s.discover
  if(s.cup&&s.cupSlot==null)s.cupSlot=d.pottery?.cups?.indexOf(Ceramics.held(s))??-1
  if(!d.fernStudio){
   if(s.dog.couch&&s.dog.room==='sauna')Object.assign(s.dog,{x:seat[0]+81,y:296})
   if(s.p.seat)Object.assign(s.p,{seat:'resting',x:seat[0],y:seat[1],dir:'right'})
   d.fernStudio=true
  }
  for(const id of leaves)if(!Discover.art(id))Scene.load(id)
  s.lamps.fern??=true;s.lamps.fernBar??=false
  glass=+!!d.fernOpen;still=visitor=0;watch='';water=waterPlant=-10
 }
 function items(s,A){
  const d=s.discover
  A('teaKiln','Fire pottery',24,110,148,231,119,358)
  A('teaShelf','Pottery shelf',170,123,171,134,198,356)
  A('teaWheel','Shape clay',173,258,182,86,275,359)
  A('saunaExit','Out to the pool',355,85,110,257,412,355)
  A('fernLantern','Oil lantern',189,60,64,63,166,357)
  A('saunaRest',s.cup==='hand'?'Sit with a drink':'Sit by the falls',492,243,458,100,649,363)
  A('teaWindow',d.fernOpen?'Close the window':'Slide the window open',542,83,635,164,861,354)
  A('teaBowls',d.railBridge?'The old photograph':'The three bowls',951,250,242,94,1067,356)
  A('teaKettle','Brew tea',1195,201,202,126,1251,356)
  A('teaJars','Choose leaves',1271,146,116,56,1341,354)
  A('teaSink','Pump spring water',1397,165,112,115,1476,350)
  A('fernLight','Kitchen lights',1203,68,136,77,1170,358)
  A('fernLightRight','Kitchen lights',1398,77,62,68,1389,355)
  A('teaClock','Clock',1464,86,83,79,1494,355)
  A('fernPlant','Water the fern',1509,173,111,176,1526,373)
  A('teaBook','Tea notebook',121,374,192,85,222,381,'down')
  A('teaCup','Pottery shelf',60,388,69,66,99,380,'down')
 }
 function use(id,s,api){
  const d=s.discover
  switch(id){
   case 'teaKiln':case 'teaWheel':case 'teaShelf':case 'teaCup':
    Ceramics.open(s,api,({teaWheel:'wheel',teaKiln:'kiln'})[id]||'shelf');return true
   case 'teaJars':case 'teaBook':Blends.book(s,api);return true
   case 'teaClock':api.skyMenu();return true
   case 'teaWindow':
    d.fernOpen=!d.fernOpen;api.fx('slider',.54)
    if(!s.p.seat)api.hold('reach',.47)
    break
   case 'saunaRest':api.sit(...seat);api.dog(seat[0]+81,361);break
   case 'fernLantern':case 'fernLight':case 'fernLightRight':{
    const k=id==='fernLantern'?'fern':'fernBar'
    s.lamps[k]=!s.lamps[k];api.fx('click',.65);api.hold();break
   }
   case 'teaSink':
    water=s.elapsed;api.hold('reach',1.6);api.fx('water',.61)
    if(d.kettleBrew?.moveAt==null){
     const k=d.kettleBrew??={clock:0,tea:-1}
     k.fillAt=k.clock;k.song=false;d.stoveEnd=s.elapsed+156
    }
    break
   case 'fernPlant':waterPlant=s.elapsed;api.hold('reach',1.55);api.fx('water',.48);break
   default:return false
  }
  api.save();return true
 }
 function canBrew(s,api){
  if(s.cup==='hand'){api.toast('I’ll finish my drink first.');return false}
  if(s.cup){
   api.toast('My cup is still in the '+House.names[s.cup].toLowerCase()+'.')
   return false
  }
  if(s.recordHand||s.duck?.room==='hand'){api.toast('I need both hands for the kettle.');return false}
  return true
 }
 function served(s,api,tea){
  const d=s.discover
  if(s.room==='sauna')s.p.dir='left'
  d.serving=tea;s.cup='hand';s.sips=0;PotteryHome.pour(s)
  d.lastBlend={...tea,until:s.elapsed+240}
  if(tea.tea===2&&tea.good)d.stagTea=s.elapsed+240
  api.hold();api.fx('mug',.73)
  if(s.room==='kitchen'){api.toast(tea.name,1700);return}
  if(tea.first)api.toast(tea.name+'  ·  Something stirred on the bank by the window.',3600)
  else if(tea.tea===2&&tea.good&&!d.whiteStag)api.toast('The blue tin reads “At dusk, sit still by the falls.”',4100)
  else if(!d.railBridge)api.toast('I saved spring water for the bowls.',2700)
 }
 function finished(s){
  const d=s.discover
  delete s.cupSlot
  // Older saves could have coffee tucked away during tea.
  if(d.savedMug){s.cup=d.savedMug.place;s.sips=d.savedMug.sips;s.cupFilled=d.savedMug.filled;delete d.savedMug}
  delete d.serving
 }
 function cup(g,s,x,y,w,h){
  if(s.empty)return Ceramics.draw(g,s,x,y,w,h,{angle:.26})
  return Ceramics.draw(g,s,x,y,w,h,{color:s.discover.serving?.color||'#602810',level:PotteryHome.drink(s)?.level??1-(s.sips||0)*.28})
 }
 function tick(s,v,api,dt){
  const d=s.discover,b=d.lastBlend
  s.lamps.pottery=d.fireEnd>s.elapsed
  s.lamps.coals=d.stoveEnd>s.elapsed
  glass=s.calm?+!!d.fernOpen:clamp(glass+dt*(d.fernOpen?1:-1)*1.46)
  const sitting=s.p.seat==='resting'&&!window.UI?.modal?.open
  still=sitting?still+dt:0
  const stag=d.stagTea>s.elapsed&&s.minute>=1010&&s.minute<1250
  const special=b?.signature&&s.elapsed<b.until?['doe','monarch','hart'][b.tea]:''
  const next=still>3.6?(special||(stag?'hart':'')):''
  if(next&&next!==watch){
   watch=next;visitor=visitTime=0
   if(special&&!(d.teaVisitors&(1<<b.tea))){d.teaVisitors=(d.teaVisitors||0)|(1<<b.tea);api.save()}
   if(watch==='hart'){
    if(!d.whiteStag){d.whiteStag=true;api.save()}
    api.fx('chime',.3)
   }else if(watch==='doe')api.fx('chickadee',.38)
  }
  if(watch)visitTime+=dt
  visitor=clamp(visitor+dt*(next?.52:-1.3))
  if(!visitor&&!next)watch=''
 }
 function rect(g,x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
 function ellipse(g,x,y,w,h,color){
  g.fillStyle=color;g.beginPath();g.ellipse(x,y,w,h,0,0,PI*2);g.fill()
 }
 function glow(g,x,y,w,h,color,a){
  if(a<=.001)return
  g.save();g.translate(x,y);g.scale(1,h/w)
  g.globalAlpha*=a
  const grad=g.createRadialGradient(0,0,0,0,0,w)
  grad.addColorStop(0,color);grad.addColorStop(.4,color+'86');grad.addColorStop(1,color+'00')
  rect(g,-w,-w,w*2,w*2,grad)
  g.restore()
 }
 function poly(g,pts){
  g.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1])
  g.closePath()
 }
 function clip(g,s,x,y,pet){
  if(s.room!=='sauna'||x>366)return
  const refined=s.saunaArt==='refined'
  if(refined){
   const gaps=new Path2D(TeaFinish.bouquet())
   gaps.rect(0,0,1620,540);g.clip(gaps,'evenodd')
  }
  g.beginPath();g.rect(0,0,1620,540)
  // The near side of the reading desk, including the vase and its daisies.
  poly(g,[57,444,82,389,125,389,...refined?[130,381,161,381]:[126,378,109,359,123,353,127,337,145,345,155,335,172,348,178,363,159,381],160,388,306,388,307,456,276,460,269,497,247,497,246,460,87,460,85,498,61,498])
  g.clip('evenodd')
 }
 const tiles=new Map()
 function tile(name,w,h,crop){
  const key=[name,w,h,crop].join('/')
  if(!tiles.has(key)){
   const raw=Discover.art(name)
   if(!raw)return
   const src=crop&&crop.map((v,i)=>round(v*(i%2?raw.height:raw.width)))
   tiles.set(key,SceneRaster.prepare(raw,round(w*4/3),round(h*4/3),src,true))
  }
  return tiles.get(key)
 }
 const snap=n=>round(n*4/3)*.75
 function piece(g,name,x,y,w,h,crop){
  const a=tile(name,w,h,crop)
  if(a)g.drawImage(a,snap(x),snap(y),w,h)
 }
 function visitors(g,t,edge,calm){
  if(!visitor)return
  g.save()
  const q=ease(visitor)
  g.globalAlpha*=q
  if(watch==='monarch'){
   for(let i=0;i<8;i++){
    const x=round(778+i*41+sin(t*.83+i*1.76)*34+edge),y=round(225-q*(65+32*sin(t*.7+i*1.37)+7*cos(i-t*2.9)))
    g.save();g.translate(x,y);g.rotate(sin(i+t)*.42)
    g.scale(.22+.78*abs(cos(t*9+i)),1)
    for(let j=0;j<2;j++){
     ellipse(g,-3,-2,3.6,4.2,'#2b1323');ellipse(g,-3,1,2.7,2.8,'#301021')
     ellipse(g,-3,-2,2.3,3,'#fa8417');ellipse(g,-2,1,1.5,2,'#ffb13e')
     rect(g,-5,-5,1,1,'#fff4c1');g.scale(-1,1)
    }
    rect(g,-.7,-3,1.4,7,'#291e24');g.restore()
   }
  }else{
   if(watch==='hart')glow(g,944+edge,193,78,79,'#defdff',.36)
   CedarDeer.garden(g,watch,visitTime,edge,calm)
  }
  g.restore()
 }
 function sash(g,x,side,rain,t,glare){
  g.save()
  g.translate(snap(x),0);g.scale(side,1)
  g.beginPath();g.rect(0,83,159,164);g.clip()
  rect(g,0,84,159,163,'#b9f7ff0f')
  g.globalAlpha=glare
  for(let [left,w] of [[128,32],[119,4]]){
   g.beginPath();poly(g,[left,83,left+w,83,left+w-98,246,left-98,246])
   g.fillStyle='#fff4e211';g.fill()
  }
  if(rain>.01){
   g.globalAlpha=rain*.7
   for(let i=0;i<34;i++){
    const f=(t*(.03+.15*seed(i))+seed(i*3+5))%1
    const u=round(7+seed(i*2+side)*145),y=round(83+f*164)
    rect(g,u,y-8,1,8,'#cdedff3c');rect(g,u,y,1.5,2,'#fdfffcaf')
   }
  }
  g.restore()
 }
 function rail(g,x,side,grip,night){
  g.save();g.translate(snap(x),0);g.scale(side,1)
  rect(g,-4,83,8,164,'#321418');rect(g,-3,84,5,162,night?'#48272a':'#66321c')
  rect(g,-2,85,1,160,night?'#b07445':'#e59a51')
  rect(g,2,84,1,162,'#190f1c')
  if(grip){
   rect(g,-5,190,11,31,'#331723');rect(g,-4,191,9,29,'#a7652c')
   rect(g,-3,193,7,25,'#542419');rect(g,0,195,3,21,'#160c12')
   rect(g,-2,192,3,25,'#cc8a34');rect(g,-2,193,1,20,'#ffe298')
  }
  g.restore()
 }
 function view(g,s,v,t,night,dawn){
  // A fixed proscenium. Only an actual camera pan moves the far bank.
  const dx=(v.viewCenter??810)-852
  const refined=s.saunaArt==='refined'
  const offset=snap(refined?64+dx*.122:clamp(dx*.45,-154,234)),near=snap(dx*(refined?.042:.097))
  const move=ease(glass),bank=near-156
  g.save();g.imageSmoothingEnabled=false
  g.beginPath();poly(g,[543.75,84,1176.75,84,1176.75,245.25,897,245.25,885,240.75,876,243,858.75,240.75,844.5,243,830,240.75,816,245.25,553,245,543.75,242]);g.clip()
  piece(g,'fallsview',298.5+offset,15,1044,294)
  const mid=862+offset
  if(refined)FernFalls.windowView(g,s,t,mid)
  else{
   for(let i=0;i<62;i++){
    const h=(seed(i*7+9)+t*(.68+.53*seed(i)))%1
    const x=round(mid+97*(seed(i+2)-.5)+sin(i+6*h)*3)
    rect(g,x,round(92+h*h*101),1+seed(i)*1.8,2+10*h,'#efffff63')
   }
   for(let i=0;i<16;i++){
    const f=(t*.49+seed(i))%1
    glow(g,mid+110*(seed(i+10)-.5)+22*f,204-16*f,24+19*f,10+13*f,'#d7fcff',.29*(1-f))
   }
   for(let i=0;i<123;i++){
    const z=seed(i+31),u=sin(3.5*t+i*3.3)
    if(u<.53)continue
    const x=round(mid+(seed(i)-.5)*(350+465*z)+5*sin(i+1.6*t)),y=round(208+36*z)
    rect(g,x,y,2+5*seed(i+16),1.1,u>.8?'#defbffbd':'#acfffd93')
    if(i%10===0)rect(g,x+1,y-1,1,3,'#f6ffffc6')
   }
  }
  // Mossy rocks just outside the house and the overhanging cedar move
  // at separate distances. Both extend past the physical window stops.
  piece(g,'roadflora',827+bank,191,198,68,[.25,0,.25,.5])
  visitors(g,t,bank,s.calm)
  piece(g,'roadflora',876+bank,212,113,53,[0,0,.25,.5])
  // Only the dark firs of this clump. Cut off by the sill, the pale seedling
  // beside them looked like a mistake.
  piece(g,'roadflora',1058+near,185,134,86,[.51,.01,.1443,.48])
  piece(g,'roadflora',403+near,177,237,95,[0,0,.25,.5])
  piece(g,'roadflora',547+near,204,169,75,[.25,.5,.25,.5])
  piece(g,'roadcanopy',353+near,26+1.5*sin(t*.95),398,128)
  piece(g,'roadcanopy',1007+near,13+1.5*sin(t*.72),416,135)
  const low=dawn||s.minute>1005
  const dusk=night?1:clamp(max((s.minute-1064)/46,(373-s.minute)/48))
  if(low&&!night){const u=WeatherArt.hour(s);WeatherArt.lowSun(g,542,81,640,167,u.low,u.dawn)}
  if(s.rain>.01){
   if(!night)WeatherArt.overcast(g,542,81,640,167,s.rain)
   g.save();g.globalAlpha=s.rain
   if(night)rect(g,542,81,640,167,'#28467868')
   for(let i=0;i<133;i++){
    const y=round((seed(i)*167+t*(148+seed(i+8)*110))%167)
    rect(g,round(544+seed(i+12)*650-y*.072),82+y,1,3+5*seed(i),'#f2faff75')
   }
   g.restore()
  }
  if(dusk){
   g.save();g.globalAlpha=dusk
   // Moonlight cools the leaves first and is then multiplied, so the
   // trunks and the undersides of the rocks stay dark in it.
   g.globalCompositeOperation='color';g.globalAlpha=.55*dusk
   rect(g,542,81,640,167,'#3a68a8')
   g.globalCompositeOperation='multiply';g.globalAlpha=dusk
   rect(g,542,81,640,167,'#41689f')
   g.globalCompositeOperation='source-over'
   glow(g,mid,198,117,110,'#72cddd',.23)
   if(watch==='hart'){
    glow(g,944+bank,191,85,74,'#afedff',.22*visitor)
   }
   g.restore()
  }
  if(low&&s.rain<.5)for(let i=0;i<12;i++){
   const a=sin(i+t*1.4)
   if(a<=.2)continue
   const x=round(593+i*46+15*sin(t*.5+i*71)+near),y=round(215+13*sin(t*.69+i*6.8))
   glow(g,x,y,5,5,'#c3ff6a',a*.6);rect(g,x,y,1.5,1.5,'#edf97f')
  }
  // Only an open sky shines back off the glass.
  const glare=(1-.85*dusk)*(1-.6*s.rain)
  const bars=[],wood=new Path2D()
  function frame(x,dir,grip){
   x=snap(x);bars.push(x)
   wood.rect(x-4,83,8,164)
   if(grip)wood.rect(dir<0?x-6:x-5,190,11,31)
   rail(g,x,dir,grip,night)
  }
  for(const dir of [-1,1]){
   const inner=860+dir*153*move
   sash(g,860+dir*158,dir,s.rain,t,glare);sash(g,inner,dir,s.rain,t,glare)
   frame(860+dir*158,dir,false)
   if(move>.02)frame(inner+dir*157,dir,false)
   frame(inner,dir,true)
  }
  rect(g,543,84,636,2,'#241120c9');rect(g,543,244,636,2,'#27140ee0')
  rect(g,543,242,636,1,night?'#66382c':'#eaa150')
  // The stiles stand inside the room, so they darken along with it.
  if(dusk||s.rain>.01){
   wood.rect(543,242,636,4)
   g.save();g.clip(wood)
   if(s.rain>.01)tint(g,'#c0c9de',s.rain)
   shadow(g,s,dusk)
   g.restore()
  }
  g.restore()
  if(refined){TeaFinish.sunlight(g,s,night,bars);if(dusk)TeaFinish.moonlight(g,s,dusk)}
 }
 let dialCel,atMinute
 function dial(g,m){
  // The painted case already carries sunlight. The warm enamel goes
  // under the same lamp shadows as the case after the hands are set.
  if(!dialCel){
   dialCel=document.createElement('canvas')
   dialCel.width=dialCel.height=59
  }
  if(atMinute!==Math.floor(m)){
   atMinute=Math.floor(m)
   const c=dialCel.getContext('2d')
   const {dot,line,oval,noise}=SceneRaster.pens(c)
   const glaze=c.createRadialGradient(34,35,3,29,29,29)
   glaze.addColorStop(0,'#ffdfa4');glaze.addColorStop(.77,'#f7cb83')
   glaze.addColorStop(.95,'#dc9b56');glaze.addColorStop(1,'#b3743b')
   oval(29,29,29,29,glaze)
   for(let j=0;j<107;j++){
    const a=noise(j)*PI*2,r=noise(j*3)*26
    dot(29+sin(a)*r,29+cos(a)*r,j%3?'#a7582713':'#ffe6c131')
   }
   const X=(a,l)=>29+sin(a)*l,Y=(a,l)=>29-cos(a)*l
   for(let i=0;i<60;i++){
    const a=PI*i/30
    if(i%5)dot(X(a,26),Y(a,26),'#9d622d78')
    else line(X(a,25),Y(a,25),X(a,i%15?24:21),Y(a,i%15?24:21),'#67311c',2)
   }
   for(const [period,len,w] of [[720,15,3],[60,21,2]]){
    const a=PI*2*atMinute/period
    line(X(a,-4)+1,Y(a,-4)+1,X(a,len)+1,Y(a,len)+1,'#83442160',w)
    line(X(a,-4),Y(a,-4),X(a,len),Y(a,len),'#381917',w)
   }
   oval(29,29,3,3,'#642e17');oval(29,29,2,2,'#bd6830');dot(28,28,'#ffe49a',2)
   for(let i=0;i<19;i++){
    const a=4.99+i*.044
    dot(X(a,27),Y(a,27),'#fff7c767',2)
   }
  }
  SceneRaster.stamp(g,dialCel,1497.4,126.8,29,29)
 }
 // Subtract real pools of light from the night shadow so wood grain, glaze
 // and the planes of the furniture retain their own color under each lamp.
 let matte,lightingKey=''
 // Multiplied, so the light changes the paint and leaves black alone.
 function tint(g,ink,a){
  g.save();g.globalCompositeOperation='multiply';g.globalAlpha=min(1,a)
  rect(g,0,0,1620,540,ink);g.restore()
 }
 function shadow(g,s,dusk){
  if(!dusk)return
  const key=[s.lamps.fern,s.lamps.fernBar,!!s.lamps.pottery,!!s.lamps.coals].join('/')
  if(!matte||lightingKey!==key){
   if(!matte)matte=document.createElement('canvas')
   matte.width=1620;matte.height=540
   const m=matte.getContext('2d')
   // Opaque where the night is full. It is multiplied over the room, so
   // black iron and the seams of the wood stay black under it.
   rect(m,0,0,1620,540,'#4f5c90')
   rect(m,0,0,1620,46,'#26304f')
   rect(m,381,118,70,127,'#1c3670')
   m.globalCompositeOperation='destination-out'
   if(s.lamps.fern){
    glow(m,219,106,219,177,'#ffffff',.96)
    glow(m,236,229,149,213,'#ffffff',.64)
    glow(m,233,373,161,64,'#ffffff',.29)
   }
   if(s.lamps.pottery){
    glow(m,120,284,246,217,'#ffffff',.99)
    glow(m,118,369,214,73,'#ffffff',.83)
   }
   if(s.lamps.fernBar)for(const x of [1235,1429]){
    glow(m,x,132,88,83,'#ffffff',.64)
    m.save();m.beginPath()
    poly(m,[x-23,133,x+23,133,x+174,366,x-172,366]);m.clip()
    glow(m,x,174,144,279,'#ffffff',.76);m.restore()
    glow(m,x,260,187,166,'#ffffff',.55)
    glow(m,x+13,379,200,102,'#ffffff',.39)
   }
   if(s.lamps.coals)glow(m,1242,249,141,138,'#ffffff',.78)
   glow(m,842,267,341,192,'#ffffff',.21)
   lightingKey=key
  }
  g.save();g.globalCompositeOperation='multiply';g.globalAlpha=dusk;g.drawImage(matte,0,0);g.restore()
 }
 // Lift the actual iron handle out of the painting. Reuse the grain
 // immediately above and below it, keeping the brass pivot stationary.
 let pumpPlate,pumpHandle
 function preparePump(){
  const art=Discover.art('teastudio')
  if(!art)return
  const crop=[1395,168,117,90].map(x=>round(x*art.width/1620))
  pumpPlate=SceneRaster.prepare(art,156,120,crop)
  pumpHandle=document.createElement('canvas')
  pumpHandle.width=156;pumpHandle.height=120
  const a=pumpHandle.getContext('2d')
  a.scale(4/3,4/3);a.translate(-1395,-168)
  a.beginPath()
  poly(a,[1455,182,1460,177,1465,183,1475,201,1482,208,1491,215,1501,220,1507,226,1509,236,1506,239,1502,238,1501,231,1496,226,1485,222,1475,215,1467,206,1456,187])
  a.clip()
  a.drawImage(pumpPlate,1395,168,117,90)
 }
 // Drive the wrist and the iron lever from the same pivot. Resolve
 // the elbow on the outside of the shoulder-to-wrist line.
 function pulse(age,start,duration){
  return sin(PI*clamp((age-start)/duration))**2
 }
 function lever(s){
  const t=s.elapsed-water
  return s.calm?0:-.32*(pulse(t,.13,.64)+pulse(t,.8,.66))
 }
 function reach(g,s,X,Y,o){
  const age=s.elapsed-water
  if(age>1.6||o.dir!=='up'||abs(s.p.x-1476)>11||abs(s.p.y-350)>11)return
  // Leave the right arm free. The cup stays in the other hand.
  const carrying=o.mug||o.duck||o.record
  g.save()
  if(carrying){g.translate(X*2,0);g.scale(-1,1)}
  Sprites.person(g,X,Y,o)
  g.restore()
  const a=lever(s),grip=s.calm?1:ease(clamp(min(age,1.6-age)/.13))
  const hx=1458.75+46*cos(a)-46*sin(a)-s.p.x
  const hy=185.25+46*sin(a)+46*cos(a)-s.p.y
  const x=snap(21+(hx-21)*grip),y=snap(-91+(hy+91)*grip)
  const dx=x-12,dy=y+83,r=Math.hypot(dx,dy)
  const bend=Math.sqrt(max(0,30*30-r*r*.25))/max(25,r)
  const ex=snap(12+dx*.5-dy*bend),ey=snap(-83+dy*.5+dx*bend)
  const coat=o.jacket
  g.save();g.translate(X,Y)
  // Remove the old bent arm from the isolated cel, keeping the
  // opposite hand braced on the cabinet. Lighting is applied after.
  g.clearRect(13.5,-92.25,18,carrying?54:27)
  const ink='#281a22',skin='#dd905e',lit='#ffc68e',shadow='#99492e'
  const fabric=coat?'#4c4b30':'#424156',fold=coat?'#373524':'#302d40'
  const seam=coat?'#736738':'#605971'
  function patch(c,...p){g.fillStyle=c;g.beginPath();poly(g,p);g.fill()}
  function stroke(c,w,...p){
   g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(p[0],p[1])
   for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1])
   g.stroke()
  }
  // Close the side seam where the old arm obscured the coat and shorts.
  if(carrying){
   if(coat){
    patch(ink,11,-79,14,-74,15,-64,17,-52,15,-50,15,-38,11,-38)
    patch(fabric,10,-79,13,-74,14,-63,15,-53,10,-52)
    patch(fold,12,-66,15,-64,15,-58,13,-62,10,-63)
    patch(seam,11,-66,14,-65,14,-63)
    patch('#765039',10,-51,13.75,-51,13.75,-38,10,-38)
   }else stroke(ink,1.4,12,-78,13,-69,12,-62,13,-55,12,-49)
  }else if(coat)stroke(ink,1.5,12,-78,13,-70,13,-65)
  // Each sleeve is painted in the arm's local coordinates. Folds
  // stay on the inside of the elbow as the hand moves up and down.
  function limb(x,y,u,v){
   g.save();g.translate(x,y);g.rotate(Math.atan2(v-y,u-x))
   g.scale(Math.hypot(u-x,v-y)/30,1)
  }
  g.lineCap=g.lineJoin='round'
  stroke(ink,10,12,-82,ex,ey,x,y)
  stroke(shadow,7.8,12,-82,ex,ey,x,y)
  stroke(skin,6.5,12,-83,ex,ey-1,x,y)
  limb(ex,ey,x,y)
  patch(skin,-2,-3,8,-4,18,-3.2,27,-2,27,2,14,3,3,3)
  patch(lit,1,-3,8,-4,15,-3,9,-2,4,-2)
  patch('#f8ae72',11,-2,17,-3,26,-2,24,-1,12,-1)
  patch(shadow,0,3,5,2,7,3.5,1,4,-1,3.5)
  if(coat){
   patch(ink,-5,-5,7,-6,10,-5,13,-6,18,-5,20,-6,24,-5,23,4,20,6,14,5,9,6,0,7,-5,4)
   patch(fabric,-4,-4,7,-5,10,-4,13,-5,20,-4,20,5,15,4,8,5,0,6,-5,3)
   patch(fold,-3,4,4,4,15,1,12,3,19,2,19,4,12,4,0,6)
   patch(fold,2,-4,8,0,4,-4,12,-3,5,-5)
   patch(seam,8,-4,14,-5,18,-4,15,-3,12,-3,15,-1)
   patch(fold,18,-4,23,-4,22,4,19,4)
   patch(seam,19,-4,22,-4,21,-2,19,1)
  }
  g.restore()
  limb(12,-82,ex,ey)
  const end=coat?30:18
  patch(ink,0,-6,4,-7,11,-6,13,-7,end,-6,end+2,5,end-2,7,13,6,7,7,3,6,-3,7)
  patch(fold,-3,-4,6,-6,11,-5,15,-6,end-1,-5,end+1,5,end-2,6,11,5,7,6,2,4,-4,4)
  patch(fabric,-5,-3,2,-6,8,-6,12,-4,14,-5,end-2,-4,end-1,4,11,3,8,4,4,3,-5,4)
  patch(seam,1,-5,7,-6,10,-5,6,-4,10,-2,5,-3)
  patch(fold,3,3,11,0,8,3,15,2,9,5)
  patch(seam,11,-4,14,-5,end-2,-4,end-5,-3,14,-3,16,-1)
  if(coat){
   patch(fold,19,4,25,1,22,-3,29,2,26,2,23,5)
   patch(fold,26,-5,30,-5,29,0)
   patch(seam,21,-4,25,-5,26,-2,23,-3)
  }else{
   stroke(ink,1.2,19,4,18,-4)
   patch(lit,19,-3,24,-3,28,-2,22,-1)
  }
  g.restore()
  // Back of the hand, knuckles around the handle and a hooked thumb.
  g.translate(x,y);g.rotate(a)
  patch(ink,-5,1,-5,-4,-2,-6,4,-5,6,-2,5,3,3,6,-3,5)
  patch(skin,-4,1,-4,-3,-1,-5,3,-4,5,-2,4,3,1,5,-3,4)
  patch(shadow,-2,4,2,3,5,0,4,4,2,5)
  stroke(ink,4.7,-3,1,-5,-2,-3,-4)
  stroke(lit,2.5,-3,1,-5,-2,-3,-4)
  for(let i=-1;i<3;i++){
   const k=i*2.25-2
   stroke('#703826',1.5,k,-4,k+.75,-2)
   stroke(lit,1.5,k+.75,-4,k+1.5,-3)
  }
  g.restore()
  return true
 }
 function pump(g,s,t){
  if(!pumpPlate)preparePump()
  if(!pumpPlate)return
  const age=s.elapsed-water
  const angle=lever(s)
  if(angle<-.001){
   g.save()
   // Keep both the hanging leaves and the bracket attached to the wall.
   g.beginPath()
   poly(g,[1461,181,1467,187,1476,202,1486,212,1500,219,1508,227,1509,239,1501,239,1499,232,1492,227,1481,221,1471,212,1464,200,1460,191])
   g.clip()
   // The narrow sliver below the grip is clear of both the lever
   // and the fern. Continue the same vertical boards behind the arc.
   for(const [x,y,w,h] of [[85,69,25,27],[110,82,16,15],[126,91,13,9],[139,98,15,4]]){
    g.drawImage(pumpPlate,x,y,w,h,1395+x*.75,178.5,w*.75,62.25)
   }
   g.restore()
   g.save()
   g.translate(1458.75,185.25);g.rotate(angle)
   g.drawImage(pumpHandle,-63.75,-17.25,117,90)
   g.restore()
  }
  // The first lift primes the pump. Each stroke releases water just
  // before the handle bottoms out, with a short tail into the sink.
  const flow=s.calm?(age<1.55?1:0):clamp(pulse(age,.36,.88)+pulse(age,1.01,1.02))
  const fall=clamp((age-.36)*6),height=33*fall
  // Match the cedar boards behind the original painted stream and
  // continue the sink rim across its old splash mark.
  const clear=s.saunaArt==='refined'?34:44
  g.drawImage(pumpPlate,34,75,10,clear,1407.75,224.25,12,clear*.75)
  if(flow>.01){
   const w=1.5+3.5*flow
   rect(g,1415-w/2,224,w,height,'#aad7dc98')
   rect(g,1415-w/2,224,.75,height,'#fff9ddaa')
   for(let i=0;i<14;i++){
    const k=(seed(i)+t*2.7)%1
    const x=snap(1415+w*(seed(i+43)-.5))
    rect(g,x,snap(224+k*max(0,height-3)),.75,2.25,'#eefaf6c0')
    if(fall===1)rect(g,snap(1415+(seed(i+110)-.5)*17*flow),snap(256-sin(PI*k)*6*flow),1.5,.75,'#c6ece8bb')
   }
  }else if(!s.calm&&t%6<.53)rect(g,1414.5,224+snap((t%6)**2*105),1.5,2.25,'#ccebf7d9')
 }
 function wetLeaves(g,s){
  const age=s.elapsed-waterPlant
  if(age>8)return
  // Drops collect along ribs, run down to the leaf tips and fall from
  // there. The wet glaze outlasts the player's short watering gesture.
  g.save();g.globalAlpha=clamp(age*3)*clamp((8-age)/5)
  ellipse(g,1535,222,13,1.5,'#1e160fc9')
  for(const [i,[x,y,u,v]] of [[1516,187,1508,194],[1524,195,1516,203],[1534,193,1537,210],[1544,184,1550,190],[1557,196,1561,205],[1531,209,1525,216]].entries()){
   const f=s.calm?.9:clamp((age-.1*i)*.78)
   const a=snap(x+(u-x)*f),b=snap(y+(v-y)*f)
   ellipse(g,a,b,1.3,1.65,'#263924b0');rect(g,a-.75,b-.75,1.5,.75,'#faffd7c9')
   const drop=age-1.28-.1*i
   if(i%2===0&&!s.calm&&drop>0&&drop<.48)rect(g,a,snap(v+(247-v)*(drop/.48)**2),.75,2.25,'#d6f0ecda')
  }
  g.restore()
 }
 function embers(g,s,t){
  ColdLamp[s.lamps.fern?'ready':'draw'](g,'fern')
  if(!s.lamps.pottery){
   // A fire doesn't keep burning unattended. Leave the brickwork in
   // place and let the embers fade after the last firing.
   g.beginPath();g.moveTo(100,285);g.lineTo(100,269);g.bezierCurveTo(100,252,140,252,140,269)
   g.lineTo(140,285);g.closePath()
   g.fillStyle='#301214e3';g.fill()
   rect(g,102,311,35,19,'#311317bc')
   for(let i=0;i<10;i++)rect(g,103+round(30*seed(i)),281-round(seed(i+2)*4),3,1.5,'#913617')
  }
  ColdLamp[s.lamps.coals?'ready':'draw'](g,'coals')
  pump(g,s,t)
  wetLeaves(g,s)
 }
 // The pull is a cast echo of the Fern Falls span. When the water
 // catches the light each little inlay matches its bowl in close-up.
 let bridgePull
 function mirrors(g,d,t){
  if(!bridgePull){
   const a=bridgePull=document.createElement('canvas')
   a.width=90;a.height=38
   const ctx=a.getContext('2d'),{box,dot,line,oval}=SceneRaster.pens(ctx)
   const shade='#32120e',wood='#552410',bronze='#8b4315',gold='#d3852e',light='#ffd37b'
   oval(45,22,37,11,'#3510185b')
   oval(45,20,28,8,shade)
   box(19,12,53,15,wood)
   for(let y=12;y<28;y++)dot(20,y,y%3===1?'#673217':'#582211',50)
   for(let i=-5;i<=5;i++){
    const x=45+i*6,y=16+round(i*i*.41)
    box(x-1,10,3,y-8,shade)
    box(x,12,1,y-11,i%2?gold:bronze)
    if(i<5)line(x,y,x+6,16+round((i+1)**2*.41),bronze)
   }
   for(let x=15;x<76;x++){
    const y=16+round(((x-45)/9.3)**2)
    box(x,y-1,1,6,shade);dot(x,y,light);dot(x,y+1,gold);dot(x,y+2,bronze)
   }
   for(const x of [15,75]){
    box(x-4,7,9,25,shade);box(x-3,7,7,22,bronze)
    box(x-2,7,2,21,gold);box(x-1,9,1,18,light)
    box(x-5,27,11,4,shade);box(x-4,27,9,2,bronze)
    dot(x-4,27,gold,8);dot(x-3,27,light,3)
   }
   box(9,9,73,6,shade);box(10,9,71,4,bronze)
   dot(10,9,light,70);dot(10,10,gold,71)
   for(let i=0;i<14;i++)dot(11+5*i,11,wood,1)
   for(const x of [15,75]){
    box(x-2,8,5,4,bronze);dot(x-2,8,gold,5);dot(x-1,9,light,2)
   }
   SceneRaster.settle(a,.31)
  }
  SceneRaster.stamp(g,bridgePull,1069.5,318.75,45,19)
  const m=d.teaMirrors
  for(const [j,x] of [1000.5,1068.75,1137.75].entries()){
   const i=m?.order[j]??[2,0,1][j],wet=d.railBridge||m?.wet[i]
   if(wet){
    ellipse(g,x,264,19,1.95,'#29605f')
    ellipse(g,x,263.6,16,1.35,'#5d9184')
    for(let n=-2;n<=2;n++){
     const q=sin(t*1.76+i+n*5)
     rect(g,x+6*n+round(q)*.75,263.25+round(q)*.75,1.5+round(1+q)*.75,.75,n%2?'#d7f0c1af':'#ffdc93af')
    }
   }
   const gold='#ffc855',hot='#ffeaa0',edge='#814011',y=267.75
   const ready=d.railBridge||m?.wet.every(Boolean)&&i===j&&!m.angles[i]
   // The three different brass marks double as feet when the
   // reflections settle in the right seats.
   for(const y0 of ready?[y,290.25]:[y]){
    for(let n=-3;n<=3;n++){
     const a=4-abs(n)
     rect(g,x-a*.75,y0+n*.75,a*1.5,.75,edge)
     if(a>1)rect(g,x-(a-1)*.75,y0+n*.75,(a-1)*1.5,.75,gold)
    }
    rect(g,x-.75,y0-1.5,1.5,1.5,hot)
    if(i===0)rect(g,x-1.5,y0+.75,3,.75,edge)
    if(i===1)rect(g,x-.75,y0-.75,1.5,1.5,edge)
    if(i===2)rect(g,x-1.5,y0,3,.75,edge)
   }
  }
 }
 function draw(g,s,v,t,night,dawn){
  const d=s.discover,f=clamp(((d.stoveEnd||0)-s.elapsed)/43),flame=.92+.04*sin(t*8)+.04*sin(t*5)
  const dusk=night?1:clamp(max((s.minute-1064)/46,(373-s.minute)/48))
  dial(g,s.minute)
  mirrors(g,d,s.calm?0:t)
  embers(g,s,t)
  // New pots stay near the wheel. Keep the unglazed stock and books
  // behind them visible instead of replacing the whole shelf.
  if(d.pottery?.cups?.length){
   for(let i=0;i<d.pottery.cups.length;i++){
    if(Ceramics.inUse(s,i)||v.player?.carryingTea&&i===d.pottery.pick)continue
    const x=178+25*i
    ellipse(g,x,258,12.5,2.5,'#2e1912b7')
    Ceramics.drawAt(g,s,i,x,258,24,21)
   }
  }
  Daylight.floor(g,s,night,dawn)
  if(dawn||s.minute>=1005&&!night)tint(g,'#ffe2cc',1)
  // Cloud takes away daylight. After dark the room has only its lamps.
  if(s.rain>.01&&dusk<1)tint(g,'#c0c9de',s.rain*(1-dusk))
  shadow(g,s,dusk)
  // The door has panes of its own, above and below its rail.
  if(!night)for(const [y,h] of [[117,51],[173,71]])WeatherArt.overcast(g,384,y,66,h,s.rain*.85)
  if(s.saunaArt==='refined')TeaFinish.moonleaf(g,dusk)
  view(g,s,v,t,night,dawn)
  g.save()
  g.globalCompositeOperation='screen'
  function lamp(x,y,a,green=false){
   const v=green?1:flame
   glow(g,x,y,19,21,'#ffe584',v*.55)
   glow(g,x,y,72,100,'#ff9227',(a+.13)*v*.19)
   if(green){
    ellipse(g,x,y,10,2.2,'#ffb540');ellipse(g,x,y,6,2,'#fff5bd')
   }
  }
  if(s.lamps.fern)lamp(219,104,.24+dusk*.61)
  if(s.lamps.fernBar){lamp(1236,135,.27+.63*dusk,true);lamp(1430,135,.25+.64*dusk,true)}
  if(s.lamps.pottery){
   glow(g,121,276,34,29,'#ff620a',.43*flame)
   glow(g,121,280,113,142,'#ff4806',(.06+.17*dusk)*flame)
  }
  if(s.lamps.coals){
   glow(g,1244,251,26,13,'#ff5b12',.47*flame)
   glow(g,1244,252,71,68,'#fc7011',(.07+dusk*.1+f*.05)*flame)
  }
  if(d.fernOpen)glow(g,855,305,260,205,'#8ee8ef',.05+.08*dusk)
  if(f>0)for(let i=0;i<14;i++){
   const a=seed(i+13),k=(t*(.33+a*.42)+seed(i))%1
   glow(g,1220+sin(i+t+k*2)*7,214-k*62,3+9*k,4+11*k,'#fbfce0',(.045+.24*f)*(1-k))
  }
  if(!s.calm)for(let i=0;i<64;i++){
   const x=round(22+seed(i+3)*1580+sin(t*.53+i)*11),y=round(85+(seed(i)*325+t*(1+seed(i+10)*2.6))%325)
   if(!(x>545&&x<1175&&y<247))
    rect(g,x,y,1.5,1.5,'rgba(255,232,150,'+(.33+.3*sin(t+i))*(1-.6*dusk)+')')
  }
  g.restore()
 }
 // The glade outside the window, as cut and scaled for view().
 function ahead(){
  for(const [name,w,h,crop] of [['fallsview',1044,294],['roadflora',198,68,[.25,0,.25,.5]],['roadflora',113,53,[0,0,.25,.5]],
   ['roadflora',134,86,[.51,.01,.1443,.48]],['roadflora',237,95,[0,0,.25,.5]],['roadflora',169,75,[.25,.5,.25,.5]],
   ['roadcanopy',398,128],['roadcanopy',416,135]])tile(name,w,h,crop)
 }
 return {ahead,heat,leaves,prepare,room,items,use,tick,clip,enter,draw,served,cup,canBrew,finished}
})()
