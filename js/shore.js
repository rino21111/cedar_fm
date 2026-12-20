/* Fetch on the foreshortened lake, from windup to wet pawprints. */
window.Shore=(()=>{
 'use strict'
 const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v))
 const mix=(x,y,t)=>x+(y-x)*t
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
 function setup(s,v,api){
  const shoreHeight=x=>s.beachArt==='refined'?BeachShore.shoreHeight(x,s,v.t):
   (x>692?379-(x-692)*.092:379+4*Math.sin(x/44))-(window.LowWater?.recede(x,s)||0)
  const {sound,toast,save,holdAction,interrupt,returnDog}=api
  const d=s.dog,p=s.p
  const tracks=[]
  let trot,grounded
  const refinedSand=()=>s.room==='island'?s.islandArt==='refined':s.beachArt==='refined'
  let pawSide=1,footSide=1
  let item='',phase='',age=0,clock=0,aimAt,queued,launch,goal,body,grasp,dx=0,dy=-1,
      splashT=0,wet=0,flight,pet,drips=[],marks=[],aimVisible=false,foot=0,shorePath=[]
  const aiming=()=>phase==='aim'
  const dogBusy=()=>item==='ball'&&!!phase
  const active=()=>!!phase&&s.room==='lake'
  const label=()=>'Throw the ball'
  const step=k=>{phase=k;age=0}
  function end(){
   const ball=dogBusy()
   item=phase='';pet=null;flight=null;queued=null;aimVisible=false
   trot?.reset()
   if(ball){
    Object.assign(d,House.nearest('lake',d.x,d.y))
    d.dir=d.x>p.x?'left':'right'
    returnDog()
   }
  }
  function leave(){
   if(phase)end()
   wet=0;marks=[];drips=[]
   tracks.length=0
  }
  function pick(direct){
   if(phase)end()
   interrupt();item='ball';queued=direct;step('pick')
   aimAt={x:p.x-35,y:214}
   aimVisible=false;holdAction('pet',.4);sound('cloth',.6)
   foot=0
   sound('tag',.45)
   shorePath=House.route('lake',d,{x:468,y:414})
  }
  function aim(pt){
   // Keep enough clearance for the swimmer to turn at the boathouse.
   aimAt={x:clamp(pt.x,365,838),y:clamp(pt.y,142,343)}
   aimVisible=true
  }
  function cast(pt,from){
   if(!aiming())return
   const length=from?dist(pt,from):0
   const flick=length>29
   if(flick&&pt.y>341)pt={x:p.x+pt.x-from.x,y:354-length*.55}
   aim(pt)
   const dir=aimAt.x<p.x?-1:1
   p.dir=dir<0?'left':'right'
   goal={...aimAt}
   launch={x:p.x+dir*31,y:p.y-81}
   const range=Math.hypot(goal.x-p.x,(p.y-goal.y)*1.6)
   flight={...launch,ground:p.y,span:.48+range/901}
   step('throw');holdAction('throw',.58);sound('toss',.85)
  }
  function key(k,e){
   if(!active())return false
   if(k==='escape'){
    if(aiming()||phase==='pick')end()
    else if(phase==='play')finish()
    else return false
    return true
   }
   if(k===' '||k==='enter'||k===s.keys.use){
    if(e?.repeat)return true
    if(aiming())cast(aimAt,{x:p.x,y:p.y})
    else if(phase==='play')finish()
    return true
   }
   if(k.startsWith('arrow')&&aiming()){
    const step=e?.shiftKey?4:17
    aim({x:aimAt.x+(k==='arrowleft'?-step:k==='arrowright'?step:0),y:aimAt.y+(k==='arrowup'?-step:k==='arrowdown'?step:0)})
    return true
   }
   if(['a','d','w','s',s.keys.up,s.keys.down,s.keys.left,s.keys.right].includes(k)||k.startsWith('arrow')){
    if(aiming()||phase==='pick')end()
    else return true
   }
   return false
  }
  function splash(x,y,scale){
   drips.push({x,y,age:0,scale})
   sound('splash',scale*.79,(x-500)*.0011)
  }
  function tickThrow(){
   const f=flight,q=clamp((age-.12)/f.span)
   f.x=mix(launch.x,goal.x,q)
   f.ground=mix(p.y,goal.y,q)
   f.y=mix(launch.y,goal.y,q)-Math.sin(Math.PI*q)*89
   if(q===1){
    splash(goal.x,goal.y,1);f.x=goal.x;f.y=goal.y
    p.dir='up';step('chase')
    shorePath=House.route('lake',d,{x:clamp(goal.x*.35+461*.65,411,630),y:396})
   }
  }
  function move(target,speed,dt,swim=false){
   const l=dist(target,d)
   if(l<.1)return true
   dx=(target.x-d.x)/l;dy=(target.y-d.y)/l
   const stride=Math.min(l,speed*dt)
   d.x+=stride*dx;d.y+=stride*dy
   d.dir=dx<0?'left':'right'
   if(swim){
    if(clock>splashT){sound('swim',.48,(d.x-500)/890);splashT=clock+.51}
   }else if(s.gait>1&&stride>0){
    const dir=Math.abs(dx)>Math.abs(dy)*.73?d.dir:dy<0?'up':'down'
    trot??=Footwork.tracker(true)
    grounded=trot.advance({x:d.x,y:d.y,dir},stride*dx,stride*dy)
    if(grounded.landing)sound('paw',.34)
   }else if(clock>foot){
    sound('paw',.34);foot=clock+.166
   }
   return l<=stride
  }
  function along(dt,speed){
   if(shorePath.length&&move(shorePath[0],speed,dt))shorePath.shift()
   return !shorePath.length
  }
  function finish(){
   step('shake');sound('shake',.73)
  }
  function paw(){
   if(!wet||clock<wet.next)return
   if(dist(d,wet)<11)return
   const a=Math.atan2(d.y-wet.y,d.x-wet.x)
   wet.flip*=-1;wet.next=clock+.09
   wet.x=d.x;wet.y=d.y
   marks.push({x:d.x-Math.sin(a)*wet.flip*5,y:d.y+Math.cos(a)*wet.flip*3,a,t:clock})
  }
  // Each landing already has a sound cue. Use that contact to dent
  // the sand, leaving the wet paw trail from fetch to its own timer.
  function print(actor,vx,vy,landing){
   if(!refinedSand()||actor.y<400||actor.seat||Math.hypot(vx,vy)>32)return
   const dog=actor===d
   if(dog&&(wet||dogBusy()))return
   const a=Math.atan2(vy/.58,vx)
   // On the beach trial the landing carries the actual side and
   // direction. Imprint the same lanes used for the contact shadows.
   const face=landing?.facing
   if(face&&s.room==='lake'&&!(dog?s.duck?.room==='dog':s.recordHand||s.cup==='hand'||s.duck?.room==='hand')){
    const grid=SceneRaster.scale
    function mark(lane,sole=0){
     const x=landing.x+(lane.x+face.x*sole)/grid,y=landing.y+lane.y/grid
     if(y>=400)tracks.push({x,y,a,dog,boots:s.boots,t:clock,room:s.room})
    }
    const i=landing.side
    if(dog){
     mark(BeachTrot.lane(face,false,!!i,{},s.beachGait===5))
     mark(BeachTrot.lane(face,true,!i,{},s.beachGait===5))
    }else mark(BeachWalk.lane(face,i,{},s.beachGait===5),face.y?4:6)
    return
   }
   const offset=dog?4*(pawSide*=-1):6*(footSide*=-1)
   const x=(landing?.x??actor.x)-Math.sin(a)*offset,y=(landing?.y??actor.y)+Math.cos(a)*offset*.58
   // On One Pine the canoe lip and two wedges of ferns overhang the sand.
   if(s.room==='island'&&(x>121&&x<386&&y<416||y>458+Math.min(x,960-x)*.4))return
   tracks.push({x,y,a,dog,boots:s.boots,t:clock,room:s.room})
  }
  function tick(dt){
   clock+=dt;age+=dt
   while(tracks.length&&clock-tracks[0].t>2.8)tracks.shift()
   for(const q of drips)q.age+=dt
   while(drips[0]?.age>1.3)drips.shift()
   while(marks.length&&clock-marks[0].t>11)marks.shift()
   if(wet&&clock>wet.end)wet=0
   if(wet)paw()
   if(!phase)return
   if(phase==='pick'&&age>.37){
    step('aim')
    if(queued){
     const {pt,from}=queued;queued=null;cast(pt,from)
    }else if(!s.throws)toast('Swipe or tap the water to throw',1650)
   }
   if(phase==='throw')tickThrow()
   grounded=null
   let pose='ready',carrying=false,anim=age
   if(['pick','aim','throw'].includes(phase)){
    if(!along(dt,234))pose='run'
    else dx=d.x<p.x?1:-1
   }else if(phase==='chase'){
    pose='run'
    if(along(dt,288)){
     body={x:d.x,y:d.y}
     step('leap')
    }
   }else if(phase==='leap'){
    pose='leap';anim=age
    dx=(goal.x-body.x)*.135/48;dy=-1
    const f=clamp(age/.38)
    d.x=mix(body.x,body.x+(goal.x-body.x)*.135,f)
    d.y=mix(body.y,shoreHeight(d.x)-30,f)
    if(f===1){
     const side=Math.abs(goal.x-d.x)>.73*Math.abs(goal.y-d.y)
     grasp={x:goal.x-(side?Math.sign(goal.x-d.x)*Math.min(18,Math.abs(goal.x-d.x)*.8):0),y:goal.y+8}
     step('out');wet=0;splashT=clock+.42;splash(d.x,d.y,.88)
    }
   }else if(phase==='out'||phase==='back'){
    pose='swim';anim=age
    if(phase==='out'){
     if(move(grasp,117,dt,true)){
      phase='back';flight=null;sound('bounce',.25)
     }
    }else{
     carrying=true
     if(move({x:p.x-57,y:shoreHeight(p.x-57)+1},134,dt,true)){
      p.dir='left';step('beach')
      wet={x:d.x,y:d.y,flip:-1,next:0,end:clock+23}
     }
    }
   }else if(phase==='beach'){
    pose='carry';carrying=true
    if(move({x:p.x-52,y:p.y+1},155,dt)){
     s.throws++;save()
     if(s.throws%3===2)step('play')
     else finish()
    }
   }else if(phase==='play'){
    pose='ready';carrying=true;dx=1
    if(age>1.42)finish()
   }else if(phase==='shake'){
    pose='shake';dx=1
    if(age>1.21){end();return}
   }
   if(!grounded)trot?.reset()
   pet={phase:pose,x:d.x,y:d.y,dx,dy,age:anim,t:clock,ball:carrying,calm:s.calm,grounded,gait:s.gait}
  }
  function focus(anchor){
   if(!phase)return anchor
   if(phase==='aim'&&aimVisible)return mix(anchor,aimAt.x,.45)
   if(phase==='throw')return mix(anchor,flight.x,.8)
   if(phase==='out'||phase==='back'||phase==='leap')return d.x
   return anchor
  }
  function call(){if(phase==='play')finish();else sound('whistle',.35)}
  function ground(g,night){
   const oval=(x,y,w,h,col,fill=true)=>{
    g.beginPath();g.ellipse(x,y,w,h,0,0,6.29)
    if(fill){g.fillStyle=col;g.fill()}else{g.strokeStyle=col;g.stroke()}
   }
   g.save()
   const island=s.room==='island'
   if(!island)CedarFish.surface(g,s,night)
   if(refinedSand())for(const m of tracks){
    if(m.room!==s.room)continue
    g.save();g.translate(m.x,m.y);g.scale(1,.58);g.rotate(m.a)
    g.globalAlpha=.30*clamp((2.8-clock+m.t)/1.7)
    const sand=night?'#110e24':'#562534'
    if(m.dog){
     oval(-1,0,2.7,2.8,sand)
     for(const y of [-2.6,0,2.6])oval(y?2:3,y,1.2,1.3,sand)
    }else{
     oval(-5,0,3,3.4,sand)
     oval(3,0,m.boots?6:4,4.4,sand)
     if(!m.boots)for(const y of [-3,0,3])oval(y?8:9,y,1.3,1.2,sand)
     g.fillStyle=night?'#69749d':'#ffde90'
     g.fillRect(-7,3,4,1);g.fillRect(0,4,6,1)
    }
    g.restore()
   }
   if(island){g.restore();return}
   for(const m of marks){
    g.save();g.translate(m.x,m.y);g.scale(1,.58);g.rotate(m.a)
    g.fillStyle=night?'#130f25':'#481f19';g.globalAlpha=clamp((11-(clock-m.t))*.07,0,.43)
    for(const [x,y,r] of [[-1,0,2.6],[1,-3,1.1],[3,-1,1.2],[3,1.6,1.15],[1,3.6,1]])oval(x,y,r,r,g.fillStyle)
    g.restore()
   }
   for(const q of drips){
    const {x,y,scale:r,age:t}=q,h=clamp(t/1.3),col=night?'#95e4ff':'#ebffff'
    g.globalAlpha=(1-h)*.94;g.lineWidth=1.2
    for(const w of [6+56*h,4+35*h])oval(x,y,w*r,w*.26*r,col,false)
    for(let i=0;i<15&&t<.47;i++){
     const f=t/.47,dy=(i*13%19+13)*f*(1-f)*4
     g.fillStyle=i%3?col:'#73d7fc'
     g.fillRect(Math.round(x+Math.cos(i*2.38)*f*r*(18+i*1.9)),Math.round(y+(Math.sin(i*2.38)*6-dy)*r),1.2+r,2+r)
    }
   }
   g.globalAlpha=1
   if(!dogBusy()||phase==='pick'||phase==='shake'){
    oval(500,424,9,3,'#4621248a');Swimmer.ball(g,500,418,7.6,night)
   }
   if(aimVisible&&aiming()){
    oval(aimAt.x,aimAt.y,10,4,'#fff6c8',false);oval(aimAt.x,aimAt.y,3,1.3,'#fff6c8')
   }
   if(flight){
    let {x,y}=flight
    if(phase==='throw')oval(x,flight.ground,6,2,'#16203277')
    else {
     y+=Math.sin(clock*5)*1.2
     oval(x,y+1,11+Math.sin(clock*5)*2,3,'#dfffffad',false)
    }
    Swimmer.ball(g,x,y-3,5.5,night)
   }
   g.restore()
  }
  function dog(g,night){
   if(!dogBusy()||!pet)return false
   Swimmer.draw(g,{...pet,night,minute:s.minute,rain:s.rain});return true
  }
  function hand(g,night){
   if(phase!=='aim')return
   Swimmer.ball(g,p.x-8,p.y-56,6.5,night)
  }
  const events={active,dogBusy,aiming,picking:()=>phase==='pick',get item(){return item},label,pick,aim,cast,key,leave,call,focus,tick,cancel:end,ground,dog,hand,print}
  v.shore=events
  return events
 }
 return {setup}
})()
