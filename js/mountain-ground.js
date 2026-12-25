// What the mountain does while he climbs it. Logs drift, boughs give,
// balanced slabs tip, chockstones slip, water and rock come down in their own
// time and the wind on the ridge blows and drops. He never learns a new button
// for any of it. Every place states what it has in its level data.
window.MountainGround=(()=>{
 'use strict'
 const {sin,min,max,abs,sign,PI,tan}=Math
 const clamp=(x,a=0,b=1)=>min(b,max(a,x))
 const LIVE=['drift','bough','rock','loose']
 // Quiet first, then the blow. `left` counts down to the next change, so a
 // painter can warn of it and a player can learn it.
 function beat(z,clock){
  const [on,off]=z.beat,span=on+off,u=(((clock+(z.at??0))%span)+span)%span
  return u<off?{on:false,u,left:off-u}:{on:true,u:u-off,left:span-u}
 }
 // Something let go at a lip gathers speed all the way down.
 const drop=(u,v,g)=>v*u+g*u*u/2
 const REST=9.7
 const POUR={melt:[260,1500],snow:[330,900],stone:[90,1150]}
 // The stretch of a slide that is moving now, from its tail to its front.
 function pour(z,clock){
  const b=beat(z,clock),[v,g]=POUR[z.kind]
  const front=min(z.b,z.t+drop(b.on?b.u:0,v,g))
  // The tail of the last one is still on its way down when the lip runs dry.
  const tail=b.on?z.t:min(z.b,z.t+drop(b.u,v,g))
  if(b.on)return {...b,top:z.t,front}
  return {...b,top:tail,front:tail<z.b&&b.u<z.beat[1]?z.b:tail}
 }
 // A handful of rocks, each with its own line and its own bounce.
 function stones(z,clock){
  const list=[],[on,off]=z.beat,[v,g]=POUR.stone,n=z.count??3
  const period=on+off,time=clock+(z.at??0)
  for(let k=0;k<2;k++){
   const start=Math.floor(time/period)*period+off-k*period
   for(let i=0;i<n;i++){
    const u=time-start-i*on/n
    if(u<0)continue
    const y=z.t+drop(u,v,g)
    if(y>z.b)continue
    const seed=abs(sin((Math.floor(time/period)-k)*3.7+i*2.31))
    const r=(z.size??13)*(.78+.44*seed),room=max(0,z.w/2-r)
    list.push({x:z.x+room*.92*sin(i*2.4+seed*5+u*1.7),y,r,turn:u*(5+seed*3)*(i%2?1:-1),i})
   }
  }
  return list
 }
 // How long ago the last of them broke on the ledge below, if just now.
 function landed(z,clock){
  const [on,off]=z.beat,[v,g]=POUR.stone,n=z.count??3,period=on+off,time=clock+(z.at??0)
  const fall=(Math.sqrt(v*v+2*g*(z.b-z.t))-v)/g
  for(let k=0;k<3;k++)for(let i=n-1;i>=0;i--){
   const u=time-(Math.floor(time/period)*period+off-k*period)-i*on/n-fall
   if(u>=0)return u<.45?u:null
  }
  return null
 }
 // Strength of the wind, with a breath to lean into it at either end.
 function gust(z,clock){
  const b=beat(z,clock)
  return z.v*(b.on?clamp(b.u/.4)*clamp(b.left/.35):0)
 }
 function make({def,paths,a,held,lose,carry,emit,fx}){
  const live=paths.filter(p=>LIVE.includes(p.kind))
  const slides=(def.slides||[]).map(z=>({...z})),winds=def.winds||[]
  const ice=(def.icicles||[]).map(([x,y,len=46])=>({x,y,len,mode:0,time:0,drop:0,v:0}))
  const run=def.run?{...def.run,list:def.run.names.map(n=>paths.find(p=>p.name===n)),time:-1}:null
  for(const p of live){
   p.rest=p.path.map(([x,y])=>[x,y])
   p.mid=(p.l+p.r)/2;p.half=(p.r-p.l)/2
   if(p.kind==='loose')p.fall=0
  }
  for(const p of paths)if(p.kind==='ice')p.grip=.19
  function shape(p,dx,dy){
   for(let i=0;i<p.path.length;i++){
    p.path[i][0]=p.rest[i][0]+dx;p.path[i][1]=p.rest[i][1]+dy(p.rest[i][0])
   }
   p.l=p.path[0][0];p.r=p.path.at(-1)[0]
  }
  function reset(){
   for(const p of live){
    Object.assign(p,{give:0,rate:0,tilt:0,spin:0,sink:0,age:0,fall:0,vx:0,rise:0,armed:false})
    shape(p,p.kind==='drift'?drift(p):0,()=>0)
    p.grip=1
   }
   for(const i of ice)Object.assign(i,{mode:0,time:0,drop:0,v:0})
   if(run)run.time=-1
   a.knock=0;a.gust=0
  }
  const drift=p=>p.sway*sin(2*PI*(a.clock/p.every+(p.at??0)))
  function strike(x,y,dir,force=1){
   if(a.knock>0||a.mode==='tug'||a.mode==='mantle'||a.arrived)return false
   // Off his feet but not through the ledge. A blow in the air, on a wall or
   // on a crack takes the hold away and sends him down.
   const stood=a.mode==='ground'
   lose()
   if(stood){a.y-=2;a.vx=dir*245*force;a.vy=-140}
   else{a.vx=dir*170*force;a.vy=max(a.vy,190)}
   a.lock=.32;a.knock=.62;a.cut=true
   emit('hit',x,y,{side:dir});fx('drop',.55)
   return true
  }
  // Boots or hands. He weighs the same on either.
  const on=p=>a.on===p&&a.mode==='ground'||held()===p
  function tickLive(dt){
   for(const p of live){
    const x0=p.l,old=p.kind==='bough'||p.kind==='rock'?p.path.map(q=>q[1]):null
    if(p.kind==='drift'){
     // A log rides low under him and comes back up once he has gone.
     p.sink=clamp(p.sink+(on(p)?dt*15:-dt*26),0,24)
     shape(p,drift(p),x=>p.sink+1.6*sin(a.clock*1.9+x*.01))
     p.vx=(p.l-x0)/dt
     if(on(p))carry(p,p.l-x0)
    }else if(p.kind==='bough'){
     p.rate+=dt*((on(p)?REST*152:0)-152*p.give-2.6*p.rate);p.give+=dt*p.rate
     // Hinged at the trunk. The tip moves the most.
     const tip=p.root<0?p.rest.at(-1)[0]:p.rest[0][0],span=p.r-p.l
     shape(p,0,x=>p.give*(1-.72*abs(x-tip)/span))
     // A press that comes while it is still going down waits for it.
     if(a.on===p&&a.mode==='ground'){
      // It is fastest on the way up as it passes the level it would rest at.
      if(a.pressed<.16&&(p.rate>18||p.give>REST+3))p.armed=true
      if(p.armed){a.pressed=9;if(p.rate<0&&p.give<=REST+1){p.armed=false;a.pressed=0}}
     }else p.armed=false
    }else if(p.kind==='rock'){
     const u=on(p)?clamp((a.x-p.mid)/p.half,-1,1):0
     // A long one is slow to follow him, so its raised end is there to use.
     const [load,back,damp]=p.long?[2.1,6.6,2]:[5.2,13.5,3.3]
     p.spin+=dt*(load*u-back*p.tilt-damp*p.spin)
     p.tilt=clamp(p.tilt+p.spin*dt,-.42,.42)
     shape(p,0,x=>tan(p.tilt)*(x-p.mid))
     // Past a point the boots go.
     p.grip=abs(p.tilt)>(p.long?.36:.25)?.16:1
     if(a.on===p&&a.mode==='ground'&&p.grip<1)a.vx+=1650*sin(p.tilt)*.62*dt
    }else if(p.kind==='loose'){
     if(p.age<0){
      p.age=min(0,p.age+dt)
      // The next one down wedges in the same place.
      p.fall=p.age>-.42?-190*(p.age/-.42)**2:p.fall+dt*(p.v+=1500*dt)
      if(!p.age){p.fall=0;emit('wedge',p.mid,p.rest[0][1],{p})}
     }else if(p.age||on(p)){
      if(!p.age){emit('slip',p.mid,p.rest[0][1],{p});fx('disc',.5)}
      p.age+=dt
      if(p.age>=(p.wait??.62)){
       p.age=-(p.back??3.1);p.fall=0;p.v=40
       emit('break',p.mid,p.rest[0][1],{p});fx('drop',.4)
       if(on(p))lose(p)
      }
     }
     shape(p,0,()=>p.age>0?1.6+5*p.age:0)
    }
    if(old)p.rise=max(0,...p.path.map((q,i)=>old[i]-q[1]))+.6
   }
  }
  function tick(dt){
   a.knock=max(0,(a.knock||0)-dt)
   tickLive(dt)
   // A cornice goes one bridge after another, whether he is on it or not.
   if(run){
    if(run.time<0&&run.list[0]===a.on&&a.mode==='ground'){run.time=0;emit('crack',a.x,a.y);fx('thunder',.24)}
    if(run.time>=0){
     run.time+=dt
     for(const [i,p] of run.list.entries()){
      const due=run.first+(i-1)*run.pace
      if(i&&!p.age&&run.time>=due&&run.time-dt<due)p.age=.001
     }
     if(run.time>run.first+run.list.length*run.pace+3)run.time=-1
    }
   }
   const body={l:a.x-10,r:a.x+10,t:a.y-46,b:a.y-3}
   for(const z of slides){
    if(a.y<z.t-40||a.y-50>z.b)continue
    if(z.kind==='stone'){
     for(const s of stones(z,a.clock))
      if(s.x+s.r>body.l&&s.x-s.r<body.r&&s.y+s.r>body.t&&s.y-s.r<body.b)strike(s.x,s.y,sign(a.x-s.x)||1)
     continue
    }
    const f=pour(z,a.clock),half=z.w/2
    if(f.front<=f.top||body.b<f.top||body.t>f.front)continue
    if(body.r<z.x-half+7||body.l>z.x+half-7)continue
    strike(a.x,max(f.top,a.y-40),z.lean||sign(a.x-z.x)||1,.8)
   }
   for(const i of ice){
    if(i.mode===0){
     if(abs(a.x+a.vx*.16-i.x)<30&&a.y>i.y+40&&a.y<i.y+430&&a.mode!=='tug'){i.mode=1;i.time=0;emit('creak',i.x,i.y);fx('peg',.6)}
    }else if(i.mode===1){
     if((i.time+=dt)>=.42){i.mode=2;i.v=30}
    }else if(i.mode===2){
     i.v+=1500*dt;i.drop+=i.v*dt
     const y=i.y+i.drop,tip=y+i.len
     if(abs(a.x-i.x)<17&&tip>body.t&&y<body.b)strike(i.x,a.y-34,sign(a.x-i.x)||1,.7)
     if(tip>=(i.floor??=floor(i))){i.mode=3;i.time=0;emit('shatter',i.x,min(i.floor,tip));fx('snap',.3)}
    }else if((i.time+=dt)>3.1){i.mode=0;i.time=i.drop=i.v=0}
   }
   a.gust=0
   for(const z of winds)if(a.x>z.l&&a.x<z.r&&a.y>z.t&&a.y<z.b){
    const v=gust(z,a.clock);a.gust=v
    if(a.mode==='air')a.x+=v*dt
    else if(a.mode==='ground'&&a.vx)a.x+=v*.22*dt
    else if(a.mode==='swing')a.line.a.speed+=v*2.5/a.line.len*dt
   }
  }
  function floor(i){
   let y=i.y+900
   for(const p of paths)if(!LIVE.includes(p.kind)&&i.x>p.l&&i.x<p.r){
    const v=Climb.at(p,i.x);if(v>i.y+20&&v<y)y=v
   }
   return y
  }
  // How hard this ground sends him off, and how it takes his weight.
  function takeoff(p,power){
   if(p?.kind==='drift'){a.vx+=p.vx;return power-p.sink*.6}
   if(p?.kind==='bough'){
    const extra=clamp(-p.rate*1.12,0,315)
    p.armed=false;p.rate=max(p.rate,130)
    a.sprung=extra>110
    return power+extra
   }
   if(p?.kind==='rock')p.spin-=clamp((a.x-p.mid)/p.half,-1,1)*.5
   return power
  }
  function land(p){
   if(!p)return
   const v=120+620*a.impact
   // Come down with the button held and it throws him back.
   if(p.kind==='bough'){p.rate+=v*.58;p.armed=a.holding&&a.impact>.08}
   if(p.kind==='rock')p.spin+=clamp((a.x-p.mid)/p.half,-1,1)*v*.0013
   if(p.kind==='drift')p.sink=min(24,p.sink+v*.012)
  }
  return {live,slides,ice,winds,run,reset,tick,takeoff,land,strike}
 }
 return {make,beat,pour,stones,landed,gust}
})()
