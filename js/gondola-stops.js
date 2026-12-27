/* Where the gondola stops on the way up, and what it looks like standing
   there. One car, cut from the lower station's painting, hangs at every stop.
   On the walks it comes up the cable to meet him. On Bellweather Peak it has
   a gantry of its own and a winter on it until he frees the wheel. */
window.GondolaStops=(()=>{
 'use strict'
 const {sin,cos,PI,min,max,round,floor,abs,exp}=Math
 const {noise,tile,rect,halo,line,grad,livery,shell,panes,rig,cabinSprite,wheelPair}=CedarLift.kit
 const clamp=(x,a=0,b=1)=>min(b,max(a,x)),ease=u=>{u=clamp(u);return u*u*(3-2*u)}
 // `x` is the middle of the doors and `y` the top of the car's own picture,
 // which is 320 deep. `sill` is where a boot goes. `near` is drawn again over
 // the car, so it hangs beyond the bushes and comes up from behind the tree.
 const stops={
  ravine:{x:270,y:26,gap:[96,490],near:'M0 0H215V165H128L0 165ZM0 160H94L102 255L109 297L118 322L134 344L150 352V540H0ZM150 334L178 324L215 322L232 330L246 326L255 318L270 321L288 312L300 306L312 309L321 296L340 291L360 292L374 297L382 306L396 314L420 310V540H150Z',
   // The original painting has a wider gap and lupins on the right.
   first:'M0 0H200V165H128L0 165ZM0 160H128L129 262L140 300L158 317L180 344L200 353V540H0ZM336 332L345 321L349 320L353 331L357 330L360 314L363 311L367 329L371 328L375 306L378 302L382 308L386 328L400 340V360H336Z',step:62},
  timberline:{x:1368,y:21,step:18},
  saddle:{x:900,y:50,snow:4,step:8},
  crest:{x:812,y:96,snow:12,gantry:true}
 }
 const scale=.5,SLOPE=.154,DOOR={x:117,y:161,w:73,h:142},HUB=[150,46]
 function snowOn(g,x,w,y,deep,seedling=0){
  for(let i=0;i<w;i++){
   const e=min(1,min(i,w-1-i)/9)**.5,n=noise(floor(i/4)+x+seedling),h=round(e*(deep+deep*.5*sin(i*.045+x)+3*n)),v=round(y(x+i))
   if(h<1)continue
   rect(g,x+i,v-h,1,h+2,'#8fa6d8');rect(g,x+i,v-h,1,h,'#c6d5f3');rect(g,x+i,v-h,1,max(1,h*.62),'#eaf1fd');rect(g,x+i,v-h,1,min(h,2),'#ffffff')
  }
 }
 function teeth(g,x,w,y,long){
  for(let i=3;i<w-3;i+=4+round(5*noise(i+x))){
   const h=long*(.25+.75*noise(i*3+x))
   for(let j=0;j<h;j++){const u=1-j/h,q=1.6*u;rect(g,x+i-q,y(x+i)+j,max(1,q*2),1,j%7===3?'#ffffff':'#bfe0f7');rect(g,x+i+q-.5,y(x+i)+j,.7,1,'#7fb2dc')}
  }
 }
 function steel(g,beam,x,y,u,v,w){
  const h=Math.hypot(u-x,v-y)
  g.save();g.translate(x,y);g.rotate(-Math.atan2(u-x,v-y))
  rect(g,-w/2-1,0,w+2,h,'#1c1320')
  for(let q=0;q<h;q+=150)g.drawImage(beam,0,60,28,min(300,(h-q)*2),-w/2,q,w,min(150,h-q))
  rect(g,-w/2,0,w,h,'#3a233552');rect(g,-w/2,0,1,h,'#f2b57a88');g.restore()
 }
 // The castings are cut once. Only the snow and the ice change.
 let made=null
 function parts(){
  if(made)return made
  const st=Discover.art('station');if(!st)return null
  const beam=tile(28,409);beam.getContext('2d').drawImage(st,820,105,26,409,0,0,28,409)
  return made={...rig(st,false),car:cabinSprite(st,false),beam,cars:{},gantry:{}}
 }
 // Hung from the same pin as at the bottom of the hill.
 const pose=g=>{g.imageSmoothingQuality='high';g.save();g.translate(150,62);g.scale(scale,scale);g.translate(-243,129)}
 function inside(g,...c){
  rect(g,12,71,470,165,grad(g,71,165,...c))
  for(const a of [74,142,355,420]){rect(g,a,84,5,144,'#21172d');rect(g,a,84,1,144,'#b68154')}
  rect(g,12,189,470,5,'#241a26');rect(g,12,189,470,1,'#e8ad6b')
  g.save();g.transform(1,0,-.47,1,0,0)
  for(const a of [120,300,470]){rect(g,a,68,30,170,'#d9f4ff24');rect(g,a+38,68,6,170,'#d9f4ff24')}
  g.restore()
 }
 function cabin(d,stop,on=true){
  // The cable falls away to the right off the summit and climbs to the right
  // everywhere else. The wheels sit to it.
  const snow=stop.snow||0,lean=stop.gantry?-scale:scale,key=snow+(on?'':'iced')+lean
  if(d.cars[key])return d.cars[key]
  const car=tile(300,320),g=car.getContext('2d')
  pose(g);g.drawImage(d.fork,0,-188)
  g.save();g.clip(panes);inside(g,'#1b3048','#2d5673','#1c2638');g.restore()
  g.drawImage(d.car,0,0);livery(g,108,278,'04',24,false)
  if(!on){
   // Rimed over since autumn.
   g.save();g.clip(shell);rect(g,0,0,490,366,'#d6e8ff5c')
   for(let i=0;i<520;i++){const x=noise(i)*490,y=30+noise(i+600)*330,edge=min(x,490-x,y-30,360-y);if(edge<46*noise(i+77)+10)rect(g,x,y,3+7*noise(i+9),2,'#f3f9ffb0')}
   g.restore()
  }
  g.restore()
  // The lamps keep some of the orange in the paint after dark, as on the
  // ride. The roof and its snow are left to the moon.
  const paint=tile(300,320),p=paint.getContext('2d')
  p.beginPath();p.rect(0,158,300,145);p.clip();p.drawImage(car,0,0)
  p.globalCompositeOperation='destination-out'
  pose(p);p.fill(panes);p.restore()
  SceneRaster.dusk(p,'#131a40a4',.12)
  g.save();g.translate(150,46);g.scale(lean,scale);wheelPair(g,d,.4,false);g.drawImage(d.fork,219,1,49,48,-24,-24,49,48);g.restore()
  const roof=x=>143+80*max(0,abs(x-150)/118-.66)**1.6
  if(snow){snowOn(g,38,224,roof,on?snow*.5:snow,3);teeth(g,42,216,x=>roof(x)+1,on?5:12)}
  if(!on)teeth(g,46,208,()=>304,15)
  // The lamps inside, laid back over the picture once the dark is on it.
  const lit=tile(300,320),b=lit.getContext('2d')
  pose(b);b.save();b.clip(panes);inside(b,'#8a4a2a','#ffbd63','#a85a31')
  for(const a of [122,381])halo(b,a,140,96,'#ffe9a6cc')
  b.restore();b.restore()
  return d.cars[key]={car,lit,paint}
 }
 // Through the doors: the far window, a slatted bench and a boarded floor.
 // With the lamp on only the opening is drawn. The leaves stay in the dark.
 function doorway(g,car,open,lamp){
  const {x,y,w,h}=DOOR,gap=round(ease(open)*(w/2-3))
  g.save();g.beginPath();if(lamp)g.rect(x+(w>>1)-gap,y,gap*2,h);else g.rect(x,y,w,h);g.clip()
  rect(g,x,y,w,h,grad(g,y,h,'#2a1626','#4d2f2b','#241824'))
  rect(g,x+5,y+9,w-10,56,'#170f1c');rect(g,x+7,y+11,w-14,52,lamp?'#23304f':grad(g,y+11,52,'#3f86c4','#8cc3df','#4f8fae'))
  for(const u of [x+7+(w-14)/3,x+7+(w-14)*2/3])rect(g,u-1,y+11,2,52,'#2a1a22')
  rect(g,x+4,y+75,w-8,25,'#1c1119');rect(g,x+5,y+76,w-10,22,'#8f4a2c')
  for(let i=0;i<9;i++){rect(g,x+5+i*7,y+76,1,22,'#4d211c');rect(g,x+6+i*7,y+76,1,22,'#c47a4e80')}
  rect(g,x+5,y+76,w-10,1.5,'#efa35f');rect(g,x+4,y+100,w-8,5,'#160d15')
  for(let i=0;i<14;i++)rect(g,x,y+107+i*2.6,w,1.6,i%2?'#6b3d2e':'#7d4a34')
  if(lamp)rect(g,x,y,w,h,'#ff9d3c4a')
  rect(g,x,y,w,4,'#120b14')
  if(!lamp)for(const k of [-1,1]){
   const u=k<0?x:x+(w>>1)
   g.drawImage(car,u,y,(w>>1)+1,h,u+gap*k,y,(w>>1)+1,h)
   rect(g,k<0?x+(w>>1)-gap-1:x+(w>>1)+gap,y+2,1.5,h-6,'#170e1d')
  }
  g.restore()
 }
 // ---- the cable
 const COL=['#1b1a26','#5b4a48','#a98f7e']
 function rope(g,at,from,to,on){
  for(const [lift,wide] of [[17,2],[0,4]])for(let u=from;u<to;u+=6){
   const a=at(u)-lift,b=at(u+6)-lift
   line(g,u,a,u+6.5,b,wide+1.6,COL[0]);line(g,u,a-.5,u+6.5,b-.5,wide-.6,on?COL[1]:'#cfdcf4')
   if(wide>2&&on)line(g,u+(u%12?1:3),a-1.4,u+3,b-.4,.9,COL[2])
  }
 }
 const cable=stop=>u=>{const d=u-stop.x;return stop.y+HUB[1]-d*SLOPE-d*d*.00005}
 // ---- where the car is on it
 const here={room:null,away:0,open:0,wait:0,rock:0,since:9,rung:false}
 const LONG=760,GLIDE=2.5
 function enter(s,docked){
  Object.assign(here,{room:stops[s.room]?s.room:null,away:docked||stops[s.room]?.gantry?0:1,open:docked?1:0,wait:.35,rock:0,since:9,rung:false})
 }
 const docked=()=>here.room&&!here.away
 // It sets off when he is close enough to see it come.
 function tick(s,dt,api){
  const stop=stops[s.room]
  if(!stop||here.room!==s.room)return
  here.since+=dt
  if(here.away){
   if(here.away===1&&abs(s.p.x-stop.x)>560)return
   if((here.wait-=dt)>0)return
   if(here.away===1)api.fx?.('reel',.3)
   here.away=s.calm?0:max(0,here.away-dt/GLIDE)
   if(!here.away){here.since=0;api.fx?.('slider',.34);CedarLift.ring(api,'-',.42)}
   return
  }
  const near=abs(s.p.x-stop.x)<74&&(stop.gantry?window.Upperline?.running(s):true)
  const was=here.open
  here.open=clamp(here.open+(near?1:-1)*(s.calm?1:dt*2.6))
  if(!was&&here.open||was===1&&here.open<1)api.fx?.('slider',.22)
 }
 function place(stop,t,on,calm){
  const u=here.away,d=LONG*(u*u*(1.6-.6*u))
  // It leans back as it slows and rocks itself still.
  const lean=calm?0:u?-.03*(1-u)*min(1,u*5):.034*exp(-here.since*1.5)*cos(here.since*4.6)
  return {x:stop.x-d,y:u?cable(stop)(stop.x-d)-HUB[1]:stop.y,lean,bob:on&&!calm?.9*sin(t*1.1):0}
 }
 function hang(g,stop,t,on,calm,draw){
  const q=place(stop,t,on,calm)
  g.save();g.translate(round(q.x)-150+HUB[0],round(q.y+q.bob)+HUB[1]);if(q.lean)g.rotate(q.lean);g.translate(-HUB[0],-HUB[1]);draw(g);g.restore()
 }
 // ---- drawn by alpine.js. The cable goes down with the sky, the car over the
 // near ground, and the lamps once the dark is on the picture.
 function line_(g,s){
  const stop=stops[s.room]
  if(!stop||stop.gantry||!parts())return
  rope(g,cable(stop),-12,1632,true)
 }
 const masks={}
 const near=(s,stop)=>{const d=stop.first&&!window.RoomArt?.get(s)?stop.first:stop.near;return masks[d]??=new Path2D(d)}
 function car(g,s,t,{on=true,front,cloud}={}){
  const stop=stops[s.room],d=parts()
  if(!stop||!d)return
  if(stop.gantry){gantry(g,s,t,stop,d,on);return}
  const c=cabin(d,stop)
  // Between the two cedars it runs this side of the leaves.
  if(stop.gap){g.save();g.beginPath();g.rect(stop.gap[0],0,stop.gap[1]-stop.gap[0],300);g.clip();rope(g,cable(stop),stop.gap[0]-6,stop.gap[1],true);g.restore()}
  hang(g,stop,t,true,s.calm,g=>{g.drawImage(c.car,0,0);if(here.open)doorway(g,c.car,here.open,false)})
  if(front&&stop.near){
   g.save();g.clip(near(s,stop));g.drawImage(front,0,0,1620,540)
   g.scale(.75,.75);cloud?.(g,s);g.restore()
  }
  landing(g,stop,stop.landing??=boards(stop))
 }
 // A few planks from the edge of the path to the sill.
 function boards(stop){
  const h=stop.step,c=tile(150,h+30),g=c.getContext('2d'),half=u=>38+10*u
  const post=(x,y,tall)=>{
   rect(g,x-4,y-tall-1,8,tall+3,'#1f1319');rect(g,x-3,y-tall,6,tall,'#7d4529');rect(g,x-3,y-tall,2,tall,'#c97f45')
   rect(g,x-4,y-tall-2,8,3,'#1f1319');rect(g,x-3,y-tall-1,6,2,'#ffce7c')
  }
  g.translate(75,18)
  for(let y=0,i=0;y<h;i++){
   const u=y/h,deep=min(h-y,5+round(3*u)),w=half(u)+round(2*noise(i+stop.x)-1)
   rect(g,-w-1,y,w*2+2,deep+1,'#26151b');rect(g,-w,y,w*2,deep,i%2?'#8f5230':'#9c5c35');rect(g,-w,y,w*2,1,'#e3a35f')
   for(let j=0;j<9;j++)rect(g,-w+noise(j+i*9)*(w*2-12),y+1+floor(noise(j*3+i)*(deep-2)),4+8*noise(i+j*5),1,j%3?'#5e2f2280':'#ffca7c50')
   for(const k of [-1,1])rect(g,k*(w-5)-.5,y+2,1.5,1.5,'#2a171c')
   y+=deep
  }
  rect(g,-half(1)-1,h,half(1)*2+2,4,'#1f1319');rect(g,-half(1),h,half(1)*2,2.5,'#5c3026')
  if(h>40)for(const k of [-1,1]){
   line(g,k*half(0),-9,k*half(1),h-17,3,'#1f1319');line(g,k*half(0),-9.5,k*half(1),h-17.5,1.4,'#d9b07a')
   post(k*half(0),2,13);post(k*half(1),h+2,22)
  }
  return c
 }
 function landing(g,stop,c){
  const y=stop.y+303
  g.save();g.globalAlpha=.32;g.fillStyle='#1a1029';g.beginPath();g.ellipse(stop.x+5,y+stop.step+4,58,5,0,0,7);g.fill();g.restore()
  g.drawImage(c,stop.x-75,y-18)
 }
 function lamps(g,s,t,dark,{on=true,front}={}){
  const stop=stops[s.room]
  if(!stop||!on||!dark||!made)return
  const c=cabin(made,stop)
  g.save()
  // Keep it off the bushes and the tree that stand in front.
  if(stop.near){const open=new Path2D(near(s,stop));open.rect(-900,-900,3420,2340);g.clip(open,'evenodd')}
  // The two short posts at the head of the steps do too.
  if(stop.step>40){const y=stop.y+290;g.beginPath();g.rect(-900,-900,3420,2340);for(const k of [-38,38])g.rect(stop.x+k-4,y,8,17);g.clip('evenodd')}
  g.globalAlpha=dark*.9
  hang(g,stop,t,true,s.calm,g=>{
   const {x,y,w,h}=DOOR
   if(here.open){g.beginPath();g.rect(0,0,300,320);g.rect(x,y,w,h);g.clip('evenodd')}
   g.drawImage(c.paint,0,0)
  })
  g.restore()
  g.save();g.globalAlpha=min(1,dark*.95)
  hang(g,stop,t,true,s.calm,g=>{
   const {x,y,w,h}=DOOR
   g.save();if(here.open){g.beginPath();g.rect(0,0,300,320);g.rect(x,y,w,h);g.clip('evenodd')}
   g.drawImage(c.lit,0,0);g.restore()
   if(here.open)doorway(g,null,here.open,true)
   halo(g,90,206,58,'#ffb4443d');halo(g,220,206,58,'#ffb4443d');halo(g,150,300,96,'#ff9b3a24')
  })
  g.restore()
 }
 function gantry(g,s,t,stop,d,on){
  const {x,y}=stop,calm=s.calm,key=on?'on':'off'
  const f=d.gantry[key]??=(()=>{
   const c=tile(340,310),f=c.getContext('2d'),{beam}=d
   for(const a of [31,302]){
    steel(f,beam,a-3,30,a-15,300,8);steel(f,beam,a+3,30,a+15,300,8)
    for(let y=62,i=0;y<270;y+=54,i++){
     const u=(y-30)/270,q=(y+54-30)/270
     steel(f,beam,a+(i%2?-3-12*u:3+12*u),y,a+(i%2?3+12*q:-3-12*q),min(296,y+54),4)
    }
    snowOn(f,a-32,64,()=>302,11)
   }
   for(let x=20,i=0;x<306;x+=22,i++)steel(f,beam,x,i%2?34:15,x+22,i%2?15:34,4)
   steel(f,beam,14,36,322,36,7);steel(f,beam,14,13,322,13,7)
   snowOn(f,12,312,()=>10,5)
   if(!on)teeth(f,14,306,()=>39,17)
   return c
  })()
  g.save();g.fillStyle='#3d4f9a3b';g.beginPath();g.ellipse(x+6,412,124,9,0,0,7);g.fill()
  g.drawImage(f,x-172,y)
  // Two ropes run out over the lip and down the far side of the mountain.
  rope(g,u=>y+46+(u-x)*.13+max(0,u-x)**2*.00021,x-138,x+812,on)
  g.save();g.translate(x-172+32,y+41);g.rotate(on&&!calm?t*.7:.3);g.drawImage(d.wheel,-23,-23,46,46);g.restore()
  const c=cabin(d,stop,on)
  hang(g,stop,t,on,calm,g=>{g.drawImage(c.car,0,0);if(on&&here.open)doorway(g,c.car,here.open,false)})
  g.restore()
 }
 // The same car for the route board, and with snow on its roof for the ride.
 const sprite=()=>{const d=parts();return d&&cabin(d,stops.ravine).car}
 function capped(car,night){
  const layer=()=>tile(490,390),c=layer(),g=c.getContext('2d'),snow=layer(),b=snow.getContext('2d')
  // The two shoulders are the curves the cabin itself was cut along, so the
  // snow lies down over the corners instead of bridging them.
  const fall=(x,a,b,c,p,q,r)=>{const m=a-2*b+c,k=clamp((a-b+max(0,(b-a)**2-m*(a-x))**.5)/m);return p*(1-k)**2+2*q*k*(1-k)+r*k*k}
  const roof=x=>26+(x<79?fall(max(x,20),20,30,79,77,39,33):x>417?fall(min(x,470),417,458,470,32,36,77):33)
  snowOn(b,27,436,roof,15,3);teeth(b,40,412,x=>roof(x)+1,11)
  if(night){b.globalCompositeOperation='source-atop';rect(b,0,0,490,390,'#16245cb0')}
  g.drawImage(car,0,24);g.drawImage(snow,0,0)
  return c
 }
 return {stops,here,enter,tick,docked,line:line_,car,lamps,sprite,capped}
})()
