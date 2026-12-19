/* In-world throws. Coordinates on the water are foreshortened, while
   flight and bounces are integrated above the plane of the surface. */
window.Shore=(()=>{
 'use strict'
 const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v))
 const mix=(x,y,t)=>x+(y-x)*t
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
 function setup(s,v,api){
  const shoreHeight=x=>(x>692?379-(x-692)*.092:379+4*Math.sin(x/44))-(window.LowWater?.recede(x,s)||0)
  const {sound,toast,save,holdAction,interrupt,returnDog}=api
  const d=s.dog,p=s.p
  let item='',phase='',age=0,clock=0,aimAt,queued,launch,goal,body,grasp,dx=0,dy=-1,
      splashT=0,wet=0,flight,pet,drips=[],marks=[],aimVisible=false,foot=0,shorePath=[]
  const aiming=()=>phase==='aim'
  const dogBusy=()=>item==='ball'&&!!phase
  const active=()=>!!phase&&s.room==='lake'
  const label=()=>item==='ball'?'Throw the ball':'Skim a stone'
  const step=k=>{phase=k;age=0}
  function end(){
   const ball=dogBusy()
   item=phase='';pet=null;flight=null;queued=null;aimVisible=false
   if(ball){
    Object.assign(d,House.nearest('lake',d.x,d.y))
    d.dir=d.x>p.x?'left':'right'
    returnDog()
   }
  }
  function leave(){
   if(phase)end()
   wet=0;marks=[];drips=[]
  }
  function pick(kind,direct){
   if(phase)end()
   interrupt();item=kind;queued=direct;step('pick')
   aimAt={x:p.x-35,y:214}
   aimVisible=false;holdAction('pet',.4);sound('cloth',.6)
   foot=0
   if(kind==='ball'){
    sound('tag',.45)
    shorePath=House.route('lake',d,{x:468,y:414})
   }
  }
  function aim(pt){
   // Keep enough clearance for the swimmer to turn at the boathouse.
   aimAt={x:clamp(pt.x,365,838),y:clamp(pt.y,142,343)}
   aimVisible=true
  }
  function cast(pt,from,ms=400){
   if(!aiming())return
   const length=from?dist(pt,from):0
   const flick=length>29
   if(flick&&pt.y>341)pt={x:p.x+pt.x-from.x,y:354-length*.55}
   aim(pt)
   const dir=aimAt.x<p.x?-1:1
   p.dir=dir<0?'left':'right'
   goal={...aimAt}
   launch={x:p.x+dir*31,y:p.y-81}
   // A long, brisk stroke imparts spin. A flatter approach to the
   // water preserves more speed at impact. Taps make a casual throw.
   const speed=clamp(length/Math.max(100,ms)*.73)
   const flat=clamp(1-Math.abs(aimAt.y-264)/232)
   const spin=flick?.48+.52*speed:.55
   const range=Math.hypot(goal.x-p.x,(p.y-goal.y)*1.6)
   flight={...launch,z:0,ground:p.y,span:.48+range/901,skips:0,speed:147+spin*225,
    spin,flat,vx:clamp((goal.x-p.x)/Math.max(115,p.y-goal.y),-1.4,1.4)}
   if(item==='stone'){
    goal.y=clamp(315+(goal.y-264)*.32,248,337)
    goal.x=p.x+(goal.x-p.x)*.35
    flight.span*=.72
   }
   step('throw');holdAction('throw',.58);sound('toss',.85)
  }
  function key(k,e){
   if(!active())return false
   if(k==='escape'){
    if(aiming()||phase==='pick')end()
    else if(phase==='play')finish()
    else if(phase==='done')end()
    else return false
    return true
   }
   if(k===' '||k==='enter'||k===s.keys.use){
    if(e?.repeat)return true
    if(aiming())cast(aimAt,{x:p.x,y:p.y},e?.shiftKey?150:340)
    else if(phase==='play')finish()
    else if(phase==='done')pick('stone')
    return true
   }
   if(k.startsWith('arrow')&&aiming()){
    const step=e?.shiftKey?4:17
    aim({x:aimAt.x+(k==='arrowleft'?-step:k==='arrowright'?step:0),y:aimAt.y+(k==='arrowup'?-step:k==='arrowdown'?step:0)})
    return true
   }
   if(['a','d','w','s',s.keys.up,s.keys.down,s.keys.left,s.keys.right].includes(k)||k.startsWith('arrow')){
    if(aiming()||phase==='pick'||phase==='done')end()
    else return true
   }
   return false
  }
  function splash(x,y,scale){
   drips.push({x,y,age:0,scale})
   sound('splash',scale*.79,(x-500)*.0011)
  }
  function impact(){
   const f=flight
   if(f.skips>0&&(f.speed<98||f.spin<.11||f.shallows)){
    step('done');splash(f.x,f.y,.18)
    const best=f.skips>s.skipBest
    s.skipBest=Math.max(f.skips,s.skipBest)
    toast(f.skips+' skips  ·  '+(best?'New best':'Best '+s.skipBest),1900)
    save();return
   }
   splash(f.x,f.y,.23+f.speed*.00065)
   f.skips++;f.speed*=.705+.105*f.flat+.06*f.spin;f.spin*=.84
   f.jump=.225+f.speed/2000
   // Compute the next contact on the lake plane first. Stop in
   // the shallows if the hop would otherwise cross a piling or bank.
   const stride=f.jump*f.speed/Math.hypot(f.vx,1)
   const dx=f.vx*stride,dy=stride*.385
   const gap=dx<0?(361-f.x)/dx:dx>0?(850-f.x)/dx:Infinity
   const q=clamp(Math.min(gap,(f.ground-144)/dy))
   f.leg={x:f.x,y:f.ground,dx:dx*q,dy:dy*q}
   f.shallows=q<1
   f.span=Math.max(.05,f.jump*q);step('skip')
  }
  function tickThrow(dt){
   const f=flight
   if(phase==='throw'){
    const q=clamp((age-.12)/f.span)
    f.x=mix(launch.x,goal.x,q)
    f.ground=mix(p.y,goal.y,q)
    f.y=mix(launch.y,goal.y,q)-Math.sin(Math.PI*q)*(item==='ball'?89:26)
    if(q===1){
     if(item==='stone'){impact();return}
     splash(goal.x,goal.y,1);f.x=goal.x;f.y=goal.y
     p.dir='up';step('chase')
     shorePath=House.route('lake',d,{x:clamp(goal.x*.35+461*.65,411,630),y:396})
    }
   }else if(phase==='skip'){
    const u=clamp(age/f.span)
    f.x=f.leg.x+u*f.leg.dx
    f.ground=f.leg.y-u*f.leg.dy
    f.y=f.ground-4*u*(1-u)*(4+f.speed*.029)
    if(u===1){f.y=f.ground;impact()}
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
  function tick(dt){
   clock+=dt;age+=dt
   for(const q of drips)q.age+=dt
   while(drips[0]?.age>1.3)drips.shift()
   while(marks.length&&clock-marks[0].t>11)marks.shift()
   if(wet&&clock>wet.end)wet=0
   if(wet)paw()
   if(!phase)return
   if(phase==='pick'&&age>.37){
    step('aim')
    if(queued){
     const {pt,from,ms}=queued;queued=null;cast(pt,from,ms)
    }else if(item==='ball'?!s.throws:!s.skipBest){
     toast(item==='ball'?'Swipe or tap the water to throw':'Flick a stone across the water',1650)
    }
   }
   if(phase==='throw'||phase==='skip')tickThrow(dt)
   if(item==='stone'){
    if(phase==='done'&&age>2.05)end()
    return
   }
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
   pet={phase:pose,x:d.x,y:d.y,dx,dy,age:anim,t:clock,ball:carrying,calm:s.calm}
  }
  function focus(anchor){
   if(!phase)return anchor
   if(phase==='aim'&&aimVisible)return mix(anchor,aimAt.x,.45)
   if(phase==='throw'||phase==='skip')return mix(anchor,flight.x,.8)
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
   if(flight&&phase!=='done'){
    let {x,y}=flight
    if(phase==='throw'||phase==='skip')oval(x,flight.ground,6,2,'#16203277')
    else {
     y+=Math.sin(clock*5)*1.2
     oval(x,y+1,11+Math.sin(clock*5)*2,3,'#dfffffad',false)
    }
    if(item==='ball')Swimmer.ball(g,x,y-3,5.5,night)
    else oval(x,y-1.5,5,2,'#49323a')
   }
   g.restore()
  }
  function dog(g,night){
   if(!dogBusy()||!pet)return false
   Swimmer.draw(g,{...pet,night,minute:s.minute,rain:s.rain});return true
  }
  function hand(g,night){
   if(phase!=='aim')return
   if(item==='ball')Swimmer.ball(g,p.x-8,p.y-56,6.5,night)
   else {g.fillStyle='#66504a';g.fillRect(p.x-14,p.y-57,9,4)}
  }
  const events={active,dogBusy,aiming,picking:()=>phase==='pick',get item(){return item},label,pick,aim,cast,key,leave,call,focus,tick,cancel:end,ground,dog,hand}
  v.shore=events
  return events
 }
 return {setup}
})()
