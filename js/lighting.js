/* Light on the figure and floor is calculated in the same room coordinates.
   In particular, a window bar has a position on the floor and a different
   projected position at head height. All distances are in stage units. */
(()=>{
'use strict'
const clamp=(n,l=0,h=1)=>Math.min(h,Math.max(l,n))
const glass={
 fork:[174,.4,.00007,[[0,1650]]],highwire:[182,.39,.00007,[[0,1650]]],icefall:[117,.3,.00006,[[0,1620]]],crag:[105,.39,.00008,[[0,960]]],
 ravine:[185,.38,.00007,[[24,286],[320,563],[608,997],[1097,1289],[1377,1620]]],
 timberline:[224,.41,.00007,[[0,1650]]],
 saddle:[152,.39,.00006,[[0,1650]]],
 crest:[300,.38,.00008,[[0,129],[530,1660]]],
 refuge:[321,-.44,.0001,[[260,719]]],
 passage:[366,.41,.00014,[[49,128],[216,370]]],
 carriage:[343,-.14,.00011,[[150,785]]],
 glasshouse:[375,.23,.00008,[[36,916]]],
 halt:[327,.32,.00014,[[32,162],[288,421],[560,680],[783,914]]],
 shed:[346,-.42,.00019,[[149,329],[491,628],[744,884]]],
 meadow:[350,.38,.00017,[[0,303],[376,428],[633,930]]],
 lodge:[374,-.5,.0001,[[42,196],[301,565]]],
 island:[337,.44,.00008,[[0,415],[455,600],[732,822]]],
 camp:[352,-.48,.00012,[[0,260],[310,421],[513,631],[740,884]]],
 spring:[356,.32,.00017,[[153,225],[251,423],[455,632],[712,786]]],
 station:[342,-.46,.00018,[[56,181],[247,293],[451,709],[824,935]]],
 sauna:[341,-.43,.000075,[[45,191],[223,397],[538,732],[741,952],[959,1176],[1350,1544]]],
 boathouse:[350,.32,.00015,[[175,352],[403,741],[753,827]]],
 gameroom:[256,-1.08,.00108,[[264,340],[353,461],[475,606],[617,710]]],
 basement:[287,-.4,.00034,[[302,552],[564,786]]],
 summit:[261,-.54,.00035,[[337,605]]],
 yard:[280,-.53,.00005,[[0,199],[235,257],[303,452],[513,618],[694,768],[828,862],[900,960]]],
 trail:[300,.49,.00005,[[36,180],[234,361],[424,497],[550,593],[666,807],[889,1015],[1116,1174],[1255,1390]]],
 lake:[168,.43,.00004,[[25,78],[110,146],[170,192],[214,726],[745,815],[874,904]]],
 // Opening, floor horizon, slope, horizontal spread, clear panes.
 bed:[234,-1.03,.00142,[[348,370],[379,451],[474,502],[512,549],[567,600],[611,646],[654,686],[703,719]]],
 kitchen:[249,.48,.00076,[[324,398],[412,483],[499,574],[590,662]]],
 music:[230,-.65,.00106,[[348,457],[473,604]]],
 deck:[280,-.72,.00016,[[58,180],[226,309],...Array.from({length:14},(_,i)=>[350+i*105,414+i*105])]]
}
const bulbs={
 fork:[],highwire:[],icefall:[[394,231,218]],crag:[],ravine:[],timberline:[],saddle:[],crest:[[287,300,186],[443,314,109]],
 refuge:[[213,252,256,'refugeFire'],[411,94,315],[771,131,179]],
 passage:[[489,110,202]],
 carriage:[[122,178,227],[275,178,246],[417,178,249],[557,178,245],[696,178,241],[843,178,211]],
 glasshouse:[[55,166,181],[229,108,257],[473,108,244],[790,108,278]],
 halt:[[671,300,150,'nightLine'],[868,143,215]],shed:[[356,214,170],[801,97,96]],meadow:[],
 lodge:[[127,100,257],[815,220,216],[913,111,217],[437,445,186]],
 island:[],camp:[[750,214,129]],spring:[[842,312,131]],
 station:[[412,218,148],[324,282,77],[705,350,119]],
 sauna:[[110,260,189,'pottery'],[219,116,228,'fern'],[1239,146,224,'fernBar'],[1431,150,248,'fernBar'],[1246,269,134,'coals']],
 boathouse:[[195,147,239],[897,114,215]],
 gameroom:[[55,73,178],[830,125,207,'paint'],[905,75,170]],
 basement:[[93,119,232],[203,86,177],[217,170,158],[632,115,194],[908,157,224],[855,407,173,'album']],
 summit:[[47,127,105],[277,209,123],[472,71,225],[917,108,174]],
 yard:[[68,146,224]],trail:[],lake:[],
 bed:[[114,133,225,'bed'],[52,86,154],[901,83,210],[300,181,80]],
 kitchen:[[157,326,219,'kitchen'],[65,125,140],[899,110,177],[399,162,150]],
 music:[[831,295,224,'music'],[134,160,209],[731,208,173]],
 deck:[[40,125,293],[831,235,144,'oven'],[1277,232,232,'porch'],[1880,125,296]]
}
const scaleAt=(u,y,[base,slope,spread])=>u+(slope+(u-350)*spread)*(y-base)
const unproject=(x,y,[base,slope,spread])=>(x-(slope-350*spread)*(y-base))/(1+spread*(y-base))
function sunlightAt(panes,u){
 let edge=1e4
 for(const [a,b] of panes)edge=Math.min(edge,Math.max(a-u,u-b))
 return smooth(.5-edge/23)
}
function surface(w,h){
 const c=document.createElement('canvas')
 c.width=w;c.height=h
 return c.getContext('2d')
}
// Work in unscaled actor coordinates. In particular, the two walkers
// can occupy different depths of the same switchback in one frame.
const W=144,H=165,X=72,Y=150
const body=surface(W,H),mask=surface(W,H),gel=surface(W,H),tone=surface(960,540)
const grid=SceneRaster.scale
for(const layer of [body,mask,gel]){
 layer.canvas.width=W*grid
 layer.canvas.height=H*grid
 layer.scale(grid,grid)
}
let toneKey=''
function falloff(ctx,x,y,w,h,col,alpha){
 ctx.save()
 ctx.translate(x,y);ctx.scale(w,h)
 const g=ctx.createRadialGradient(0,0,0,0,0,1)
 g.addColorStop(0,col);g.addColorStop(.53,col+'8d');g.addColorStop(1,col+'00')
 ctx.globalAlpha*=alpha;ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2)
 ctx.restore()
}
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)}
function lampOn(s,x,name){
 const r=s.room
 if(r==='basement'&&(x===217&&s.discover.dial||x===908&&s.discover.floorDark))return false
 if(name==='refugeFire')return !!window.Refuge?.lit(s)
 // The oven gives light only while its fire is burning.
 if(name==='oven')return s.pizza?.fire?.flame>.08
 // The open carriage door lights the boards, once there is a train.
 if(name==='nightLine')return !!s.discover.nightLine
 if(name==='porch'&&s.lamps.porch==null&&s.minute>=348&&s.minute<1050)return false
 return !name||s.lamps[name]!==false
}
function lamps(s,x,y,elevation,dark){
 let power=0,dir=0
 for(const [lx,ly,range,name] of bulbs[s.room]){
  if(!lampOn(s,lx,name))continue
  const dx=x-lx,dy=y-elevation-ly
  let amount=smooth(1-Math.hypot(dx,dy*.72)/range)
  if(s.room==='refuge')amount*=name==='refugeFire'?clamp((s.elapsed-s.discover.refuge.kindled)/3):1-dark
  // Both lamps contribute in an overlap. Shadow direction moves
  // continuously through zero instead of picking a different bulb.
  power+=amount
  dir+=amount*clamp(dx/92,-1,1)
 }
 return {warm:clamp(power),dir:dir/(power+.065)}
}
const alpine=new Set(['ravine','fork','timberline','saddle','highwire','crag','crest'])
const home=new Set(['bed','kitchen','music','deck','gameroom','summit'])
// How much of the night has reached each room by the time its lamps take over.
const share={boathouse:.75,deck:.52,basement:0}
const dusk=(r,m)=>(share[r]??.45)*clamp(Math.max((m-1064)/46,(373-m)/48))
function darkness(s,v,air){
 const r=s.room,m=s.minute
 // Carry both actors through the same dissolve as the room.
 if(v.turn&&(home.has(r)||r==='boathouse'||r==='basement')){
  const night=m>=1110||m<325,level=dark=>dark?1:dusk(r,m)
  return level(night)+(level(v.turn.from===2)-level(night))*clamp(v.turn.fade)
 }
 if(r==='glasshouse'||r==='carriage')return 1
 if(r==='refuge')return 1-air.daylight
 if(alpine.has(r))return 1-clamp((m-296)/94)*clamp((1164-m)/96)
 if(r==='lodge')return v.projecting?1:Math.max(clamp((m-1010)/100),clamp((455-m)/130),s.rain*.48)
 if(home.has(r)){
  const night=m>=1110||m<325,level=dark=>dark?1:dusk(r,m)
  const prev=v.fade>0&&v.under?v.under.key===Scene.lights[r][2]:night
  return level(night)+(level(prev)-level(night))*clamp(v.fade)
 }
 // These two change with the hour, without a second painted plate.
 if(r==='boathouse'||r==='basement')return m>=1110||m<325?1:dusk(r,m)
 if(House.outdoors(r)||r==='sauna')return clamp(Math.max((m-1064)/46,(373-m)/48))
 return 1-air.daylight
}
function aperture(s){
 if(s.room==='summit'&&s.summitArt==='refined')return RoomArt.get(s).aperture
 if(s.room==='island'&&s.islandArt==='refined')return IslandSand.aperture
 if(s.room==='sauna'&&s.saunaArt==='refined')return TeaFinish.aperture
 if(s.room==='deck'&&s.deckArt==='refined')return DeckBoards.aperture
 if(InteriorArt.active(s))return InteriorFloor.aperture[s.room]
 return s.room==='bed'&&s.bedroomArt==='refined'?BedroomFloor.aperture:glass[s.room]
}
function getLight(s,x,y,elevation,v){
 const r=s.room,ap=aperture(s),air=ValleyDay.at(s)
 const dark=darkness(s,v,air),day=1-dark
 const exterior=House.outdoors(r)||r==='deck'
 const snow=r==='crest'||r==='crag'
 const rain=s.rain*(snow?.44:1)
 const gold=day*Math.max(clamp((507-s.minute)/135),clamp((s.minute-970)/122))*(1-rain)
 const {warm,dir}=lamps(s,x,y,elevation,dark)
 const u=unproject(x,y,ap),roof=clamp((y-ap[0]+48)/55)
 const shutter=r==='bed'?clamp((704-414*(window.Linen?.shade()||0)-u)/25):1
 const sky=day*roof*(1-rain*.88)*shutter*(1-.62*air.fog)
 // The floor receives the sharp image of the windows. Spread direct
 // light over the width of a shoulder to avoid flashing on every bar.
 const beam=sky*(r==='island'&&s.islandArt==='refined'?IslandSand.sunAt(x,y):
  .46*sunlightAt(ap[3],u)+.27*sunlightAt(ap[3],u-10)+.27*sunlightAt(ap[3],u+10))
 const sun=beam*(exterior?.85:r==='basement'?.24:.69)
 const direction=clamp(ap[1]+(u-350)*ap[2],-1.08,1.08)
 const lamp=warm*(.51+dark*.49)
 const strength=clamp(sun+lamp)
 const dx=(direction*sun*(.68+.44*gold)+dir*lamp*.42)/(sun+lamp+.12)
 const dy=.15+.17*sun+.2*gold+.055*lamp
 return {dark,day,exterior,snow,rain,gold,warm,dir,sky,sun,strength,dx,dy,flash:air.flash}
}
function shadows(ctx,x,y,L,o,pet,seat,z){
 const curl=o.pose==='sleep'||o.pose==='sit'&&pet,air=pet&&(o.x!=null||o.lift>1)
 const l=o.dir==='left'?-1:1
 const pigment=L.snow?'#263884':L.exterior?'#101733':'#1d0d20'
 ctx.save()
 ctx.translate(x,y);ctx.scale(z,z)
 if(seat){
  falloff(ctx,5*l,-24,26,6,pigment,.47)
  falloff(ctx,24*l,1,14,3,pigment,.38)
 }else{
  // Only a directional source casts a long shadow. The contact patch
  // stays under the soles even in deep shade or under an overcast sky.
  const height=o.lift||0
  const density=(.025+L.strength*(L.snow?.42:.386))*(height?1-.45*clamp(height/60):air?.22:1)
  ctx.save()
  ctx.transform(1,0,-L.dx,-L.dy,0,0)
  ctx.globalAlpha=density*.63
  ctx.drawImage(mask.canvas,-X,-Y,W,H)
  ctx.globalAlpha=density*.21
  for(const dx of [-1.35,1.35])ctx.drawImage(mask.canvas,-X+dx,-Y+1,W,H)
  ctx.restore()
  const contact=height?(.49-.07*L.dark)/(1+height*.11):air?.12:.49-.07*L.dark
  falloff(ctx,0,.55,curl?28:pet?22:24,curl?6.8:5.5,pigment,contact)
  if(!air){
   ctx.globalAlpha=.54
   ctx.drawImage(mask.canvas,0,(Y-8)*grid,mask.canvas.width,10*grid,-X,-2,W,4.5)
  }
 }
 ctx.restore()
}
function shade(L,s,height){
 const {warm,dir,sky,sun,exterior,snow,rain,gold,dark,day}=L
 const r=s.room,c=body,top=Y-height
 const nightShade=r==='glasshouse'?.34:r==='carriage'||r==='basement'||r==='gameroom'?.38:r==='refuge'?.64:r==='sauna'?.72:r==='boathouse'?.66:exterior?.59:.49
 const dayShade=(snow?.045:exterior?.098:.127)+rain*.104-.06*sun
 c.save()
 // Rain mutes the whole view outdoors. Mute him and the pup a little too.
 // They are still the first thing you see.
 if(exterior&&rain*day>.02){
  c.globalCompositeOperation='color';c.globalAlpha=.16*rain*day
  c.fillStyle='#7a90a3';c.fillRect(0,0,W,H)
  c.globalCompositeOperation='destination-in';c.globalAlpha=1
  c.drawImage(mask.canvas,0,0,W,H)
 }
 c.globalCompositeOperation='source-atop'
 function wash(paint,amount){
  if(amount<.002)return
  c.globalAlpha=clamp(amount)
  c.fillStyle=paint
  c.fillRect(0,0,W,H)
 }
 // Direct light colors the cloth and skin but leaves the ink dark. A flat
 // wash alone would lift the outline and make him look faded by a lamp.
 function glow(paint,amount){
  if(amount<.002)return
  wash(paint,amount*.3)
  blend('overlay',paint,amount*1.15)
 }
 // Blending would also paint the empty pixels around him. Cut the light
 // to his outline first.
 function blend(mode,paint,amount){
  if(amount<.002)return
  gel.globalCompositeOperation='copy'
  gel.drawImage(mask.canvas,0,0,W,H)
  gel.globalCompositeOperation='source-in'
  gel.fillStyle=paint;gel.fillRect(0,0,W,H)
  c.globalCompositeOperation=mode
  c.globalAlpha=clamp(amount)
  c.drawImage(gel.canvas,0,0,W,H)
  c.globalCompositeOperation='source-atop'
 }
 // Unlit surfaces pick up skylight. Keep the base pigments of the
 // clothing and fur, then add the local key light on the lit side.
 // Night and the indoors are multiplied, so his outline stays dark. By
 // day outdoors a little of the open sky does fall on the shaded side.
 const shaded=1-.69*warm
 if(exterior){
  wash('#07183d',dayShade*day*shaded)
  blend('multiply','#263e7a',nightShade*dark*shaded)
 }else blend('multiply',r==='refuge'?'#2a4a88':'#4b4378',(dayShade*day+nightShade*dark)*shaded)
 if(dark>.01&&(exterior||r==='refuge')){
  const moon=c.createLinearGradient(0,top,0,Y)
  moon.addColorStop(0,'#9fbfff')
  moon.addColorStop(.69,'#7caeff00')
  wash(moon,dark*(1-warm)*.05)
 }
 if(warm>.005){
  const lamp=c.createLinearGradient(X-dir*28,top+height*.3,X+dir*25,Y)
  lamp.addColorStop(0,'#ffb35e')
  lamp.addColorStop(1,'#d54e0c00')
  glow(lamp,warm*(.19+.08*dark))
 }
 if(sun+sky+gold+L.flash>.002){
  const beam=c.createLinearGradient(X-L.dx*32,top,X+L.dx*26,Y)
  beam.addColorStop(0,snow?'#ecf9ff':'#ffe6a8')
  beam.addColorStop(.64,snow?'#baddff4d':'#ffbc4e37')
  beam.addColorStop(1,'#ffe39200')
  glow(beam,.026*sky+.122*sun+.2*L.flash)
  glow('#ec7633',.092*gold)
 }
 const bounce=c.createLinearGradient(0,Y-height*.44,0,Y)
 const ground=snow?'#bddeff':exterior?'#8bace3':'#dd7337'
 bounce.addColorStop(0,ground+'00');bounce.addColorStop(1,ground)
 wash(bounce,snow?.15*day+.05:exterior?.045:.05*day+.056*warm)
 c.restore()
 // Feather a narrow highlight *within* the lit shoulder. Both colour
 // and direction are blended, including under a warm bulb after dark.
 const edge=.014+.119*sun+.096*warm+.045*dark
 mask.save()
 mask.globalCompositeOperation='destination-out'
 mask.drawImage(c.canvas,L.dx*1.7,.97,W,H)
 mask.globalCompositeOperation='source-in'
 const cool=clamp(dark*(1-warm)+(snow?.38*day:0))
 mask.fillStyle='rgb('+Math.round(255-140*cool)+','+Math.round(221-42*cool)+','+Math.round(146+108*cool)+')'
 mask.fillRect(0,0,W,H)
 mask.restore()
 c.globalAlpha=edge
 c.drawImage(mask.canvas,0,0,W,H)
 c.globalAlpha=1
}
function actor(ctx,s,x,y,o,pet=false,seat=null,v={}){
 const z=Discover.rooms[s.room]?.scale?.(x,y)??o.distanceScale??1
 body.clearRect(0,0,W,H)
 if(o.pose==='walk')o={...o,gait:s.gait}
 if(o.duck&&window.Mementos?.toy(s))o={...o,mallard:true}
 if(!pet&&!o.cupState&&(o.mug||o.pose==='drink')&&s.discover?.pottery?.cups?.length){
  const cupState=o.carryingTea?{discover:s.discover,cup:'hand',cupSlot:s.discover.pottery.pick,empty:true}:s
  o={...o,cupState}
 }
 const feetY=pet?Y-(o.lift||0):Y
 const styled=!o.playing&&!o.paperPose&&BedroomStyle.hybrid(s)&&BedroomActors.draw(body,X,feetY,o,pet)
 if(!styled){
  if(pet)Sprites.dog(body,X,feetY,o)
  else if(o.paperPose)SkimThrow.paper(body,s,X,Y,o.paperPose,o.t)
  else if(o.dance)CedarDance.person(body,X,Y,o)
  else if(o.pose!=='reach'||!Discover.rooms[s.room]?.reach?.(body,s,X,Y,o))Sprites.person(body,X,Y,o)
 }
 if(o.arm)Sprites.farArm(body,X,Y,{...o.arm,left:o.dir==='left',jacket:o.jacket})
 const height=pet?(o.pose==='sleep'?28:46)+(o.lift||0):seat?94:Sprites.height
 const L=getLight(s,x,y,height*.74*z,v)
 mask.clearRect(0,0,W,H)
 mask.drawImage(body.canvas,0,0,W,H)
 mask.globalCompositeOperation='source-in'
 mask.fillStyle=L.snow?'#243578':L.exterior?'#111734':'#210f24'
 mask.fillRect(0,0,W,H)
 mask.globalCompositeOperation='source-over'
 // Stamp both layers around the very same foot pixel. Render the full
 // cel first so a change in trail depth cannot rebuild each limb, boot
 // and mask at a slightly different rounded size on successive frames.
 const m=ctx.getTransform(),px=Math.round(m.a*x+m.e),py=Math.round(m.d*y+m.f)
 ctx.save()
 ctx.setTransform(grid,0,0,grid,px,py)
 shadows(ctx,0,0,L,o,pet,seat,z)
 shade(L,s,height)
 ctx.setTransform(z,0,0,z,px,py)
 ctx.imageSmoothingEnabled=z!==1
 ctx.drawImage(body.canvas,-X*grid,-Y*grid)
 ctx.restore()
}
// A cool cel shadow on the floor is interrupted by sloping sunlight.
// Bake the stationary matte once for each room and lighting condition.
function floor(ctx,s,night,dawn){
 const r=s.room,ap=aperture(s),h=ap[0],low=dawn||s.minute>=1020
 const lit=bulbs[r].filter(([x,,,name])=>lampOn(s,x,name))
 const paintedBeams=InteriorArt.active(s)||r==='summit'&&s.summitArt==='refined'||r==='gameroom'&&s.gameroomArt==='refined'||r==='sauna'&&s.saunaArt==='refined'||r==='deck'&&s.deckArt==='refined'||r==='bed'&&(s.bedroomArt==='clean'||s.bedroomArt==='refined')
 const key=[r,night,low,paintedBeams,...lit.map(lamp=>lamp[0])].join(':')
 if(toneKey!==key){
  toneKey=key
  const c=tone
  const width=House.width(r)
  if(c.canvas.width!==width)c.canvas.width=width
  c.clearRect(0,0,width,540)
  const g=c.createLinearGradient(0,0,0,540)
  g.addColorStop(0,'#11122f1c')
  g.addColorStop(.4,'#15123505')
  g.addColorStop(.55,night?'#10184630':low?'#2712533b':'#19214c28')
  g.addColorStop(1,night?'#09072055':low?'#190c374d':'#1819393b')
  c.fillStyle=g;c.fillRect(0,0,width,540)
  if(!night&&!paintedBeams){
   for(const [a,b] of ap[3]){
    c.beginPath()
    c.moveTo(a,h);c.lineTo(b,h);c.lineTo(scaleAt(b,550,ap),550);c.lineTo(scaleAt(a,550,ap),550);c.closePath()
    c.globalCompositeOperation='destination-out';c.fillStyle='#000d';c.fill()
    c.globalCompositeOperation='source-over';c.fillStyle=low?'#ffad371c':'#fff2b80c';c.fill()
   }
  }
  c.globalCompositeOperation='destination-out'
  for(const [x,y,w] of lit)falloff(c,x,y+63,w*.78,w,'#000000',.8)
  c.globalCompositeOperation='source-over'
 }
 ctx.save()
 ctx.globalAlpha=night?.81:(r==='bed'?.60*(1-(window.Linen?.shade()||0)):.74)*(1-.74*s.rain)*(1-.62*ValleyDay.at(s).fog)
 ctx.drawImage(tone.canvas,0,0)
 // A single distant flash. Reuse the shafts that fall between mullions
 // so even at night the light lands in the right places on the floor.
 const flash=ValleyDay.at(s).flash
 if(flash>.006&&!s.calm&&(r==='bed'||r==='kitchen'||r==='music'||r==='gameroom'||r==='deck')){
  ctx.globalAlpha=flash*(night?.44:.28)*(r==='bed'?1-(window.Linen?.shade()||0):1)
  const strip=ctx.createLinearGradient(0,h,0,514)
  strip.addColorStop(0,'#e8f8ff')
  strip.addColorStop(.6,'#d1d6ff64')
  strip.addColorStop(1,'#a5c8ff00')
  ctx.fillStyle=strip
  for(const [a,b] of ap[3]){
   ctx.beginPath()
   ctx.moveTo(a,h);ctx.lineTo(b,h)
   ctx.lineTo(scaleAt(b,520,ap),520);ctx.lineTo(scaleAt(a,520,ap),520)
   ctx.closePath();ctx.fill()
  }
 }
 ctx.restore()
}
window.Daylight={actor,floor}
})()
