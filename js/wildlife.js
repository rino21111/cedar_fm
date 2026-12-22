/* Visitors come for familiar sounds and smells. No prompts or checklists. */
(()=>{
 'use strict'
 const {sin,cos,PI,round,min,max}=Math
 const clamp=n=>max(0,min(1,n))
 const orchard=s=>s.source==='vinyl'&&s.recordLoaded==='orchard'
 const warm=s=>s.discover.warmUntil>s.elapsed
 // A snail in the shelter of the largest flush of fly agarics.
 const afterRain=s=>s.room==='trail'&&ValleyDay.at(s).kind==='dew'
 let tucked=-10,observing=false
 function snail(c,s,night){
  const age=s.elapsed-tucked
  const shy=s.calm?0:clamp(age*7)*clamp((3.3-age)*.78)
  const walk=s.calm?0:sin((s.elapsed-start)*.34)
  const shade=max(clamp((s.minute-1064)/46),clamp((373-s.minute)/48))
  c.save()
  c.translate(825+round(3*walk),500)
  const paint=(x,y,w,h,a,b)=>{
   c.fillStyle=a;c.fillRect(x,y,w,h)
   if(shade){c.globalAlpha=shade*.78;c.fillStyle=b||'#191c3a';c.fillRect(x,y,w,h);c.globalAlpha=1}
  }
  paint(-9,0,20,3,'#34201a94')
  paint(-8,-2,15,4,'#332020');paint(-8,-1,14,2,'#c69757')
  const x=7-round(5*shy),y=-4+round(3*shy)
  paint(x-3,y,5,-y+1,'#372024')
  paint(x-2,y,3,-y,'#d2ab68')
  if(shy<.7){
   paint(x,y-2,1,3,'#bda769')
   paint(x+1,y-3,1,2,'#fae89a')
   paint(x+1,y-4,2,2,'#241820')
  }
  paint(-6,-8,8,8,'#472123')
  paint(-5,-9,6,9,'#7a3325')
  paint(-4,-10,4,1,'#53211e')
  paint(-4,-8,5,6,'#d78237')
  paint(-3,-7,4,4,'#853521')
  paint(-3,-8,3,1,'#ffe68a')
  paint(-2,-6,2,2,'#f5bc61')
  paint(-5,-7,1,3,'#ffcb67')
  paint(-4,0,1,2,'#967534')
  c.restore()
 }
 // Cut the two raccoon cels into articulated pieces once, on the room's
 // pixel grid. Each joint sits inside fur shared by the adjacent pieces.
 let critter,arrived,crumbEnd
 function raccoonArt(art){
  const tile=SceneRaster.prepare(art,256,171,null,true)
  const frame=document.createElement('canvas')
  frame.width=132;frame.height=92
  const g=frame.getContext('2d')
  g.imageSmoothingEnabled=false
  function piece(x,y,...points){
   const shape=new Path2D()
   shape.moveTo(round(points[0]/6),round(points[1]/6))
   for(let i=2;i<points.length;i+=2)shape.lineTo(round(points[i]/6),round(points[i+1]/6))
   shape.closePath()
   return (a=0,dx=0,dy=0)=>{
    g.save()
    g.translate(round(x/6+dx),round(y/6+dy));g.rotate(a)
    g.translate(-round(x/6),-round(y/6));g.clip(shape)
    g.drawImage(tile,0,0)
    g.restore()
   }
  }
  return {frame,g,
   tail:piece(650,795,490,780,630,763,675,784,655,830,600,881,562,933,489,937),
   body:piece(772,811,600,669,890,661,889,745,909,786,847,850,784,839,749,855,678,878,635,863,630,808,613,782),
   head:piece(887,775,854,752,894,668,1046,664,1040,823,890,817,864,789),
   seatedTail:piece(186,883,27,821,197,824,196,918,165,945,23,944),
   chest:piece(248,888,151,693,328,680,356,696,340,745,380,804,389,953,166,955,166,843,147,830),
   face:piece(269,685,203,552,423,551,421,677,350,700,265,722,211,699),
   paws:piece(271,760,234,747,330,704,395,724,395,774,268,811,240,788)}
 }
 function tracks(s){
  if(s.room!=='deck'||!warm(s)){arrived=null;return null}
  const left=s.discover.warmUntil-s.elapsed
  if(arrived==null||s.discover.warmUntil>crumbEnd){
   if(UI.modal.open||left<4)return null
   arrived=s.elapsed;crumbEnd=s.discover.warmUntil
  }
  const age=s.calm?5:s.elapsed-arrived
  const walkIn=smooth(age/2.32),walkOut=s.calm?0:smooth((2.4-left)/2.4)
  const path=walkIn-walkOut
  const x=818-110*path,y=294+45*smooth((path-.62)/.38)
  const turn=s.calm?0:smooth((3.12-left)/.72)
  const cycle=age%10.5
  const last=smooth((6.1-left)/.83)
  const sit=s.calm?1:min(smooth((age-3.1)/.86),smooth((left-3.14)/.79),
   max(last,smooth((cycle-2.31)/1.03)*smooth((9.18-cycle)/.88)))
  return {x,y,age,left,turn,cycle,last,sit,path,face:turn>.5?1:-1}
 }
 // The stride depends on ground covered. During the stance half of a
 // stride, the foot moves back by exactly the body's forward travel.
 function prowl(g,t,p){
  const {path,turn,face,sit,age}=p
  const pivot=sin(PI*turn),stride=32
  const phase=(10-path*110*scale*face/stride)%1
  const moving=clamp((1-path)*21),rise=min(1,sit*2)
  const sniff=(1-moving)*(1-turn)*(1-pivot)*smooth((1-rise)*1.4)*(.81+.16*sin(age*10))
  const bob=round(sin(phase*4*PI)*moving)
  const leg=(x,y,d,rear,far)=>{
   const u=(phase+d)%1
   const foot=x+round((u<.5?.25-u:u-.75)*stride*moving)
   const lift=round(max(0,-sin(2*PI*u))*moving*5)+(rear?0:round(rise*7))
   const z=(far?153:155)-lift
   const knee=round((x+foot)*.5)+(rear?4:-2),h=round((z+y)*.5)
   g.lineCap='round';g.lineJoin='round'
   for(const [w,ink] of [[7,'#251a22'],[5,far?'#483239':'#6f5145'],[2,far?'#513d3f':'#916c53']]){
    g.strokeStyle=ink;g.lineWidth=w;g.beginPath()
    g.moveTo(x,y);g.lineTo(knee,h);g.lineTo(foot,z-3);g.stroke()
   }
   g.fillStyle='#261a22';g.fillRect(foot-3,z-3,9,4)
   g.fillStyle='#785248';g.fillRect(foot+1,z-2,4,1)
  }
  g.save();g.translate(-127,-155)
  leg(122,138,.5,true,true);leg(142,135,.19,false,true)
  t.tail(.14+.09*sin(age*5)+.075*sin(phase*2*PI)*moving+pivot*.87,pivot*15,bob)
  leg(111,139,0,true,false);leg(137,135,.69,false,false)
  const head=()=>t.head(.8*sniff-.32*rise+.04*sin(age*7),-3*sniff-15*pivot,10*sniff-9*rise+bob)
  if(pivot>.61)head()
  t.body(.14*sniff-.26*rise,0,3*sniff-3*rise+bob)
  if(pivot<=.61)head()
  g.restore()
 }
 function nibble(g,t,p){
  const {age,cycle,sit,last}=p
  const up=2*sit-1
  const bite=max(last,smooth((cycle-3.6)/.45)*smooth((7.65-cycle)/.46))
  const chew=bite*(.83+.17*sin(age*17))
  const sniff=.035*sin(age*5.1)
  g.save();g.translate(-43,-157)
  t.seatedTail(.066+.07*sin(age*2.94)+.18*max(0,sin(4.92*age))**6)
  t.chest(.17*(1-up))
  t.face(.4*chew+.24*(1-up)+sniff,10*(1-up),3*chew+4*(1-up))
  t.paws(-.38*chew,5*(1-up),-2*chew)
  if(bite>.19){
   const x=round(62+(1-up)*5),y=round(123-6*chew)
   g.fillStyle='#572314';g.fillRect(x-1,y-2,6,4)
   g.fillStyle='#fcc267';g.fillRect(x,y-2,4,2)
  }
  g.restore()
 }
 function raccoon(c,s,night){
  const p=tracks(s),art=Discover.art('wildlife')
  if(!p||!art)return
  if(!critter)critter=raccoonArt(art)
  const {g,frame}=critter
  g.clearRect(0,0,132,92)
  g.save();g.translate(66,80);g.scale(p.face,1)
  if(p.sit<.5)prowl(g,critter,p)
  else nibble(g,critter,p)
  g.restore()
  g.save();g.globalCompositeOperation='source-atop'
  g.fillStyle=night?'#091b4b8c':'#71342321';g.fillRect(0,0,132,92)
  g.restore()
  // Follow the rear boards out of the narrow space behind the oven,
  // then round its left post. Keep the post and its shelf in front.
  c.save()
  c.beginPath();c.moveTo(619,218);c.lineTo(772,218);c.lineTo(772,310)
  c.lineTo(817,310);c.lineTo(817,359);c.lineTo(619,359);c.closePath();c.clip()
  const {x,y}=p
  const shadow=night?'#0b071a89':'#280e2461'
  c.fillStyle=shadow
  c.beginPath();c.ellipse(x-4,y+1,26-8*p.sit,4.2,0,0,2*PI);c.fill()
  for(const [i,dx] of [681,686,679,690].entries()){
   if(p.left<3.7||p.last>.75&&i>1)break
   const y=337+i*2
   c.fillStyle='#692317';c.fillRect(dx-1,y,4,2)
   c.fillStyle=night?'#c68446':'#ffce72';c.fillRect(dx,y-1,2,2)
  }
  c.imageSmoothingEnabled=false
  c.drawImage(frame,(round(x*scale)-66)/scale,(round(y*scale)-80)/scale,132/scale,92/scale)
  c.restore()
 }
 let leaving=null
 let start=-99,egret=-99,onBank=false,prev='',blink=-1,mote=-9
 const smooth=n=>clamp(n)**2*(3-2*clamp(n))
 let onHull=false
 // Both the field guide and the shore use the wader's own plumage
 // and hunting poses. Only its feet, wake and reflection are local.
 const scale=SceneRaster.scale
 let birdTile
 function waderFrame(s){
  const canoe=s.room==='island',t=s.calm?0:s.elapsed
  const a=t%13.23
  const pose=canoe?(a>4.6&&a<6.4?'dip':a>9.9&&a<10.5?'song':'rest'):
   a>=7.2&&a<8.05?'strike':a>=8.05&&a<10.7?'catch':a>5.6&&a<7.2?'dip':'rest'
  const stride=(come,go)=>smooth((a-come)/.59)-smooth((a-go)/.49)
  const steps=canoe?[0,0]:[stride(.94,11.56),stride(1.85,10.83)]
  const x=canoe?346:393+5*(1-steps[0]-steps[1])
  return {i:7,face:canoe?1:-1,water:!canoe,x,y:canoe?332:305,steps,
   size:canoe?.61:.66,pose,blink:t%4.32<.12&&t>0}
 }
 function wake(c,x,y,u,r,night){
  if(u<=0||u>=1)return
  c.save()
  const wide=3+r*(1-(1-u)**1.7)
  c.globalAlpha=clamp(8*u)*(1-u)*.83
  c.lineWidth=.85
  for(const j of [1,0]){
   c.strokeStyle=j?'#173246':night?'#8cbdde':'#d9fcff'
   c.beginPath()
   c.ellipse(x,y+j,wide,wide*.22,0,.15,PI-.28)
   c.moveTo(x-wide,y+j)
   c.ellipse(x,y+j,wide,wide*.22,0,PI,PI*1.83)
   c.stroke()
  }
  c.restore()
 }
 function wader(c,s,f,sky){
  const t=s.calm?0:s.elapsed,night=sky.night>.55
  if(!birdTile){
   const tile=document.createElement('canvas')
   tile.width=160;tile.height=128
   birdTile=tile.getContext('2d');birdTile.imageSmoothingEnabled=false
  }
  const g=birdTile,r=f.size*1.31*scale,x=round(f.x*scale),y=round(f.y*scale)
  g.clearRect(0,0,160,128)
  CedarBirds.paintBird(g,7,{...f,x:80,y:117,water:true,size:f.size*scale},sky)
  // Bend each knee separately. One foot stays planted while the other
  // clears the surface. Never drag the whole standing sprite sideways.
  g.clearRect(80-round(12*r),117-round(14*r),round(24*r),round(17*r))
  for(let j=0;j<2;j++){
   const knee=f.face*(j?0:-10)*r
   const phase=f.steps?.[j]||0
   const dx=f.steps&&!s.calm?5*(f.steps[0]+f.steps[1]-2*phase):0
   const toe=f.face*(j?5:-5)*r+dx*scale
   const lift=round(5*sin(PI*phase))
   for(let k=0;k<=round(15*r);k++){
    const h=k/round(15*r)
    const u=round(80+knee*(1-h)+toe*h+sin(h*PI)*f.face)
    const v=round(117-(1-h)*15*r-lift*h)
    g.fillStyle='#221f31';g.fillRect(u-1,v,3,1)
    g.fillStyle=night?'#394762':'#596476';g.fillRect(u,v,1,1)
   }
   if(!f.water){
    g.fillStyle='#211727';g.fillRect(round(80+toe)-2,117,8,2)
   }
  }
  if(night){
   // White feathers sit in the same moonlight as the player and the pier.
   g.save();g.globalCompositeOperation='source-atop'
   g.globalAlpha=.44*sky.night;g.fillStyle='#17295c';g.fillRect(0,0,160,128)
   g.restore()
  }
  c.save();c.imageSmoothingEnabled=false
  if(f.water){
   // A broken, foreshortened reflection begins exactly at the ankles.
   c.save();c.translate(x/scale,y/scale);c.scale(1/scale,-1/scale)
   for(let row=0;row<99;row+=3){
    const dx=round((1+.064*row)*sin(t*2.7+row*.42))
    c.globalAlpha=(night?.16:.34)*(1-row/99)*(.84+.16*cos(row*1.37+t))
    c.drawImage(g.canvas,0,115-row,160,3,dx-80,-2-round(row*.59),160,row%4?2:1)
   }
   c.restore()
  }else{
   c.fillStyle=night?'#090f29ac':'#3e17206e'
   c.beginPath();c.ellipse(f.x-4,f.y+1,16,2.8,.01,0,2*PI);c.fill()
  }
  c.drawImage(g.canvas,(x-80)/scale,(y-117)/scale,160/scale,128/scale)
  if(f.water){
   const a=t%13.23
   for(const d of [-4,4]){
    const u=s.calm?.28:((t+d*.21+3)%2.74)/2.74
    wake(c,f.x+d,f.y,u,13,night)
   }
   if(!s.calm){
    // The tip of the bill pierces the surface well ahead of the legs.
    const tip=f.x+f.face*46*r/scale
    for(const d of [0,.24])wake(c,tip,f.y+2,(a-7.21-d)/1.65,23,night)
    if(f.steps)for(const [j,k] of [1.53,2.44,12.05,11.32].entries())
     wake(c,f.x+(j%2?-5:5),f.y,(a-k)/1.26,19,night)
   }
  }
  c.restore()
 }
 function takeOff(s,frame,clue=false){
  egret=s.elapsed
  leaving={f:frame,sky:CedarBirds.skyAt(s.minute,s.rain),at:s.elapsed,clue}
 }
 function egretFlight(c,s,night){
  if(!leaving)return
  const {f,sky,at,clue}=leaving,age=s.elapsed-at
  const q=clamp(age/(clue?3.55:2.92))
  if(q>=1||s.calm){leaving=null;return}
  const island=s.room==='island'
  // Pass above the pier before dipping one wing at the cork. The
  // island visitor starts on the overturned hull, so it has no wake.
  const x=clue?f.x+(174-f.x)*q/.6:f.x+(island?397:-383)*q
  const y=clue?f.y-8-230*q+120*q*q-87*sin(2*PI*q)*(1-.45*q)-145*q**5-15*smooth(q/.45):
   f.y-8-218*q-82*sin(q*PI)
  if(f.water)for(const k of [0,.12])wake(c,f.x,f.y,(age-k)/1.18,26,night)
  if(clue){
   for(const k of [0,.23])wake(c,188,219,(age-2.11-k)/1.35,28,night)
   const splash=clamp((age-2.11)/.4)
   if(splash&&splash<1){
    c.fillStyle=night?'#a3c5f995':'#e0f9ffe9'
    for(let i=0;i<7;i++){
     const x=188+sin(i*8)*splash*(11+i)
     const y=219-4*splash*(1-splash)*(i+2)
     c.fillRect(round(x),round(y),1.5,1.5)
    }
   }
  }
  c.save();c.imageSmoothingEnabled=false
  c.globalAlpha=clamp((1-q)*5.5)
  CedarBirds.paintBird(c,7,{x,y,face:island?1:-1,air:true,
   size:f.size*(1-.74*q),pose:'flight',flap:Math.floor(age*13)%6},sky)
  c.restore()
 }
 // The original egret fishes in the shallows. On later visits it
 // works a quieter stretch of shallow water. Read the same stride and
 // hunting phase through the glasses and in the wider room.
 function returning(s){
  const lake=s.room==='lake'
  if(!(lake&&s.discover.boatKey||s.room==='island'&&s.discover.sunKey))return null
  if(s.elapsed-egret<8)return null
  const sky=CedarBirds.skyAt(s.minute,s.rain)
  if(sky.night>=.92)return null
  const f=CedarHabitat.frames(s.room,s,sky,s.calm).find(f=>f.i===7)
  if(!f)return null
  const x=lake?465+(f.x-471)*.26:328+(f.x-432)*.28
  const y=lake?302+(f.y-673)*.36:274+(f.y-526)*.36
  return {sky,f:{...f,x:round(x),y:round(y),size:lake?.58:.51}}
 }
 // Meteor paths are drawn on the distant sky before the upper canopy.
 function shower(c,s,t,x,night){
  if(!night||s.rain>.65||s.calm)return
  const phase=(s.elapsed-start+1)%39
  if(phase>10)return
  c.save()
  for(let j=0;j<8;j++){
   const u=(phase-j*1.1)*1.3
   if(u<0||u>1.25)continue
   const head=x+127+(j*139)%641-320
   for(let i=0;i<31;i++){
    const q=u-i*.009
    if(q<0||q>1)continue
    c.globalAlpha=(1-i/31)*sin(q*PI)*(1-s.rain)
    c.fillStyle=i<4?'#fffbd6':'#96ffed'
    c.fillRect(round(head-q*137),round(4+q*55+j%3*11),3,i<5?2:1)
   }
  }
  c.restore()
 }
 window.ValleyMeteors=shower
 Discover.add({
  enter(s,api){
   observing=false;tucked=-10;onHull=s.room==='island'&&!s.discover.sunKey
   arrived=null;mote=-9
   start=s.elapsed;egret=-99;onBank=false;leaving=null
   CedarDeer.enter(s,orchard(s))
   if(['deck','trail','lake','island','camp'].includes(s.room))Scene.load('wildlife')
  },
  items(s,A){
   if(afterRain(s))A('snail','Look under the caps',790,467,63,47,811,455,'down')
   const bird=returning(s)
   if(s.discover.binoculars&&bird&&bird.sky.night<.83){
    const {x,y}=bird.f,lake=s.room==='lake'
    A('watchWader','Watch the egret',x-29,y-60,58,65,lake?420:393,lake?401:419,'up')
   }
   const p=tracks(s)
   if(p&&p.left>3.24&&p.x<731)A('crumbs','Watch the visitor',p.x-43,p.y-55,83,65,655,363,'right')
   if(s.room==='lake'&&!s.discover.boatKey&&!onBank)A('whiteBird','Watch the egret',352,231,77,95,305,361,'right')
   if(s.room==='island'&&!s.discover.sunKey)A('pineBird','Watch the egret',319,269,67,88,395,429,'left')
   if(s.room==='trail')CedarDeer.items(s,A)
  },
  use(id,s,api){
   if(id==='snail'){
    if(afterRain(s)){
     tucked=s.elapsed
     api.hold('reach',.6)
     observing=true
     Journal.remember(s,'rain-snail','After the rain, I found a striped snail taking shelter under a fly agaric.')
     api.save()
    }
    return true
   }
   if(id==='watchWader'){
    if(returning(s))api.device('birding','egret')
    else api.toast('It slipped away into the dusk.')
    return true
   }
   if(id==='crumbs'){
    if(warm(s)){
     api.fx('crunch',.54);mote=s.elapsed
     crumbEnd=s.discover.warmUntil=s.elapsed+6
     api.toast('One last crumb of crust.')
    }
    return true
   }
   if(id==='whiteBird'){
    takeOff(s,waderFrame(s),true);onBank=true;api.fx('egret',.41)
    if(s.calm)api.toast('It was watching the shallows beside the pier.',2700)
    return true
   }
   if(id==='pineBird'){
    api.act('canoe');return true
   }
   if(id==='doe'){
    api.toast('A doe and her fawn. They seem to like this record.');return true
   }
   return false
  },
  tick(s,v,api,dt){
   if(observing&&s.elapsed-tucked>3.1){
    observing=false
    if(afterRain(s)&&!UI.modal.open&&Math.abs(s.p.x-811)<46)api.toast('A little striped shell under a red cap.')
   }
   if(UI.modal.open)return
   CedarDeer.update(s,dt)
   if(s.room==='lake'&&s.discover.boatKey&&v.shore?.active()){
    const visitor=returning(s)
    if(visitor)takeOff(s,visitor.f)
    if(s.birding)s.birding.flushUntil=s.elapsed+7
   }
   if(s.room==='lake'&&!onBank&&!s.discover.boatKey&&s.p.y<360&&s.p.x>=242){
    onBank=true;takeOff(s,waderFrame(s),true);api.fx('egret',.32)
   }
   if(orchard(s)&&prev!=='orchard'&&!s.discover.doe){
    s.discover.doe=true;api.toast('Hooves on the trail, just past the bench.',3200)
   }
   prev=s.source==='vinyl'?s.recordLoaded:''
   const visit=tracks(s)
   if(visit&&visit.sit>.95&&visit.cycle>4&&visit.cycle<7&&s.elapsed>mote+9){
    mote=s.elapsed;api.fx('crunch',.31,-.38)
   }
   if(s.room==='island'&&onHull&&s.discover.sunKey){
    onHull=false;takeOff(s,waderFrame(s));api.fx('egret',.29)
   }
   if(s.room==='island'&&!s.discover.sunKey&&s.dog.room==='island'&&s.elapsed>start+1&&s.elapsed<start+6){
    if(Math.abs(s.dog.x-383)<35){
     v.pet.pose='sniff'
     blink=s.elapsed
    }
   }
  },
  under(c,s,v,t,night){
   const bird=returning(s)
   if(afterRain(s))snail(c,s,night)
   if(bird)wader(c,s,bird.f,bird.sky)
   if(s.room==='lake'||s.room==='island')egretFlight(c,s,night)
   if(s.room==='deck')raccoon(c,s,night)
   CedarDeer.trail(c,s,night)
   if((s.room==='lake'&&!s.discover.boatKey&&!onBank)||(s.room==='island'&&!s.discover.sunKey))
    wader(c,s,waderFrame(s),CedarBirds.skyAt(s.minute,s.rain))
   if(s.room==='island'&&!s.discover.sunKey){
    if(s.elapsed-blink<.04&&!s.calm){
     c.fillStyle='#c17a39'
     for(let i=0;i<8;i++){
      const a=(t*2.2+i/8)%1
      c.fillRect(s.dog.x+24+a*26,s.dog.y-22*sin(PI*a),3,3)
     }
    }
   }
  }
 })
})()
