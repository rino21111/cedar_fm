/* Visitors come for familiar sounds and smells. No prompts or checklists. */
(()=>{
 'use strict'
 const {sin,cos,PI,round,min,max}=Math
 const clamp=n=>max(0,min(1,n))
 const crops=[[32,8,448,477],[554,139,454,347],[1144,94,342,392],[30,561,384,389],[494,682,541,256],[1097,516,372,487]]
 const cels={}
 function animal(c,id,x,y,h,night,flip=false){
  const art=Discover.art('wildlife')
  if(!art)return
  const [u,v,w,k]=crops[id],wide=round(w*h/k)
  const key=id+'/'+h+'/'+night
  if(!cels[key]){
   const tile=SceneRaster.prepare(art,round(wide*4/3),round(h*4/3),[u,v,w,k])
   const g=tile.getContext('2d')
   g.globalCompositeOperation='source-atop'
   g.fillStyle=night?'#0d204d86':'#241e2d1e';g.fillRect(0,0,tile.width,tile.height)
   cels[key]=tile
  }
  c.save()
  c.translate(x,y)
  if(flip)c.scale(-1,1)
  c.fillStyle='#120d1c63';c.beginPath();c.ellipse(0,0,wide*.4,3,0,0,PI*2);c.fill()
  c.imageSmoothingEnabled=false
  c.drawImage(cels[key],-wide/2,-h,wide,h)
  c.restore()
 }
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
 let leaving=null
 let start=-99,egret=-99,onBank=false,prev='',blink=-1,mote=-9
 function egretFlight(c,s,t,night){
  const age=s.elapsed-egret
  if(age>3.5||age<0||s.calm)return
  // Skim the shallows just beyond the pier. The only trace of what
  // startled the minnows is a brief wake where the wing passed.
  const q=age/3.5,x=383-323*q,y=302-278*q+120*q*q-36*sin(q*2*PI)-70*q**5
  if(q>.57){
   const f=(q-.57)/.43
   c.save()
   c.globalAlpha=(1-f)*.65
   c.strokeStyle=night?'#93adda':'#d5eff7';c.lineWidth=1
   for(const h of [0,6]){
    const r=5+22*f-h
    if(r>1){
     c.beginPath()
     c.ellipse(188,219,r,r*.22,0,.36,PI-.43)
     c.stroke()
    }
   }
   c.restore()
  }
  c.save();c.translate(x,y);c.scale(1-.72*q,1-.72*q)
  const size=sin(15*age)
  c.strokeStyle=night?'#aeccee':'#fff9d7';c.lineWidth=4
  for(let i=0;i<4;i++){
   c.beginPath();c.moveTo(-15,0);c.lineTo(-8,0);c.lineTo(0,4);c.lineTo(11,5)
   c.moveTo(1,2);c.lineTo(i-2,-10*size+1+i);c.lineTo(14-i*3,-26*size+4+i*2);c.stroke()
  }
  c.fillStyle='#fabc55';c.fillRect(-25,-1,10,2)
  c.fillStyle='#553234';c.fillRect(10,5,14,1)
  c.restore()
 }
 // The original egret fishes in the shallows. On later visits it
 // works a quieter stretch of shallow water. Read the same stride and
 // hunting phase through the glasses and in the wider room.
 function returning(s){
  const lake=s.room==='lake'
  if(!(lake&&s.discover.boatKey||s.room==='island'&&s.discover.sunKey))return null
  if(lake&&s.elapsed-egret<8)return null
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
   observing=false;tucked=-10
   start=s.elapsed;egret=-99;onBank=false;leaving=null
   if(['deck','bed','trail','lake','island','camp'].includes(s.room))Scene.load('wildlife')
  },
  items(s,A){
   if(afterRain(s))A('snail','Look under the caps',790,467,63,47,811,455,'down')
   const bird=returning(s)
   if(s.discover.binoculars&&bird&&bird.sky.night<.83){
    const {x,y}=bird.f,lake=s.room==='lake'
    A('watchWader','Watch the egret',x-29,y-60,58,65,lake?420:393,lake?401:419,'up')
   }
   if(s.room==='deck'&&warm(s))A('crumbs','Watch the visitor',658,280,99,80,655,363,'right')
   if(s.room==='lake'&&!s.discover.boatKey&&!onBank)A('whiteBird','Watch the egret',355,231,58,95,305,361,'right')
   if(s.room==='island'&&!s.discover.sunKey)A('pineBird','Watch the egret',326,294,61,94,395,429,'left')
   if(s.room==='bed'&&orchard(s)&&window.Linen?.shade()<.59)A('doe','Watch the deer',377,130,174,94,441,263,'up')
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
    api.fx('crunch',.54);s.discover.warmUntil=s.elapsed+6;api.toast('One last crumb of crust.');return true
   }
   if(id==='whiteBird'){
    egret=s.elapsed;onBank=true;api.fx('bird',.55)
    if(s.calm)api.toast('It was watching the shallows beside the pier.',2700)
    return true
   }
   if(id==='pineBird'){
    api.act('canoe');return true
   }
   if(id==='doe'){
    api.fx('shutter',.6);api.toast('A doe and her fawn. They seem to like this record.');return true
   }
   return false
  },
  tick(s,v,api){
   if(observing&&s.elapsed-tucked>3.1){
    observing=false
    if(afterRain(s)&&!UI.modal.open&&Math.abs(s.p.x-811)<46)api.toast('A little striped shell under a red cap.')
   }
   if(UI.modal.open)return
   if(s.room==='lake'&&s.discover.boatKey&&v.shore?.active()){
    const visitor=returning(s)
    if(visitor)leaving={...visitor,at:s.elapsed}
    if(s.birding)s.birding.flushUntil=s.elapsed+7
   }
   if(s.room==='lake'&&!onBank&&!s.discover.boatKey&&s.p.y<360&&s.p.x>=242){
    onBank=true;egret=s.elapsed;api.fx('bird',.33)
   }
   if(s.recordLoaded==='orchard'&&s.source==='vinyl'&&prev!=='orchard'&&!s.discover.doe){
    s.discover.doe=true;api.toast('Hooves under the bedroom window.',3200)
   }
   prev=s.source==='vinyl'?s.recordLoaded:''
   if(s.room==='deck'&&warm(s)&&s.elapsed>mote+9){
    mote=s.elapsed;api.fx('crunch',.36,-.38)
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
   if(bird)CedarHabitat.visitor(c,bird.f,bird.sky,s.calm?0:s.elapsed)
   if(leaving&&s.room==='lake'&&!s.calm){
    const u=clamp((s.elapsed-leaving.at)/2.44)
    if(u>=1)leaving=null
    else{
     const {f,sky}=leaving
     c.save();c.globalAlpha=clamp(4-4*u)
     CedarBirds.paintBird(c,7,{x:f.x-303*u,y:f.y-184*u-39*sin(PI*u),face:-1,
      air:true,size:f.size*(1-.74*u),pose:'flight',flap:Math.floor(u*32)%6},sky)
     c.restore()
    }
   }
   let age=s.elapsed-start
   if(s.room==='deck'&&warm(s)){
    const a=s.calm?1:clamp((s.discover.warmUntil-s.elapsed-3)/2)
    c.globalAlpha=a
    if(t%7<4.6)animal(c,3,708,339,46,night)
    else animal(c,4,705,339,32,night)
   }
   if(s.room==='bed'&&orchard(s)){
    c.save();Windows.clip(c,'bed',false)
    const dx=(v.eye?.offset||0)*.108
    c.globalAlpha=clamp(age*1.5)
    const eat=t%12>7
    animal(c,2,416+dx,211,47,night,true)
    animal(c,eat?1:0,505+dx,211,eat?50:68,night)
    c.restore()
   }
   if(s.room==='lake'&&!s.discover.boatKey){
    if(!onBank)animal(c,5,383,308,66,night)
    else egretFlight(c,s,t,night)
   }
   if(s.room==='island'&&!s.discover.sunKey){
    animal(c,5,352,351,61,night,true)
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
