/* How it feels. One button. Hold it and he sinks into the skis: heavy in a
   dip, quick down a fall. Let go and he is light, and the next crest throws
   him. A tap in the air is a flip. Nothing on the hill can stop him. */
window.SkiRide=(()=>{
 'use strict'
 const {abs,min,max,sin,cos,atan,atan2,hypot,exp,floor,round,PI}=Math
 const H=window.SkiHill,{clamp,mix}=H,TAU=PI*2
 // The hill is measured for an easy pace. PACE is how fast the clock on it runs.
 const PACE=1.42,FALL=640,SLOW=320,TAP=.17*PACE,FLIP=.76,REST=2.9
 const POINTS={flip:100,glide:60,smooth:30,bell:10,ring:100,rope:150,ice:80,high:200,pup:50}
 function make(){
  const a={},events=[]
  let snow,bells,press=0
  const tell=(type,more)=>events.push({type,x:a.x,y:a.y,...more})
  function place(x,day){
   snow=H.snow(day);bells=H.hang(day).map(b=>({...b,got:0,list:b.list.map(q=>({...q,rung:null}))}))
   Object.assign(a,{x,y:H.ground(x),v:SLOW,vx:SLOW,vy:0,on:null,air:false,held:false,sink:0,charge:0,spring:null,float:1,sinks:2.7,diving:false,angle:atan(H.slope(x)),flip:0,turn:0,spun:0,flown:0,landed:9,force:0,
    rope:null,roped:0,gust:0,clock:0,done:false,broken:{},snow,bells,seen:{},rough:0,
    chain:{points:0,links:0,left:0,names:[]},score:0,places:{},pup:{out:false,x,y:0,vx:0,vy:0,air:false,back:0,turn:0,hop:0}})
   press=0;events.length=0
  }
  // ---- the score: everything he links together multiplies
  function link(name,points,joins=true){
   const c=a.chain;c.points+=points
   if(joins){c.links++;c.names.push(name);if(c.names.length>4)c.names.shift()}
   c.left=REST;tell('score',{name,points,joins})
  }
  function bank(why){
   const c=a.chain
   if(c.points){
    const n=c.points*max(1,c.links),p=H.place(why==='place'?a.x-90:a.x)
    a.score+=n;a.places[p.id]=(a.places[p.id]||0)+n;tell('bank',{total:n,links:c.links,why})
   }
   a.chain={points:0,links:0,left:0,names:[]}
  }
  function hold(){if(a.held||a.done)return;a.held=true;a.spring=null;press=a.clock;if(a.rope)off(false)}
  function release(){
   if(!a.held)return
   a.held=false
   if(a.air&&a.clock-press<TAP&&!a.flip)flip()
   else if(a.air)aim()
   else if(!a.air&&!a.rope){
    /* Standing up out of the crouch. Anywhere on the rise will do: he saves it
       for the lip, because a jump from lower down only meets the same hill. */
    if(a.charge>.15&&H.steep(a.on,a.x+90)<-.04)a.spring={k:a.charge,most:0,t:0}
    else if(a.charge>.15&&a.slope<.12)leave(-60-90*a.charge)
   }
   a.charge=0
  }
  function flip(){a.flip=.0001;tell('flip')}
  function leave(pop=0){
   const s=H.steep(a.on,a.x),d=hypot(1,s);a.vx=a.v/d;a.vy=a.v*s/d+pop
   a.air=true;a.on=null;a.flown=0;a.spun=0;a.flip=0;a.turn=0;a.spring=null;aim();tell('leave',{pop})
  }
  /* A jump should come down with the hill, not into it. When he leaves the snow
     he looks for the fall his jump could meet most softly, and floats or sinks a
     little to reach it. Diving still puts him wherever he likes. */
  function aim(){
   let best=1e9;a.float=1
   for(let i=0;i<=26;i++){
    const f=.42*3.8**(i/26),p=fly(f),miss=p.m<.16?3+(.16-p.m)*5:0
    const cost=miss+Math.max(0,p.into-60)/260+abs(Math.log(f))*.45-p.t*.42-(p.shelf?.9:0)
    if(cost<best){best=cost;a.float=f}
   }
  }
  // Holding brings him down now, unless that would be into the next rise.
  function dive(){
   let best=1e9;a.sinks=2.7
   for(const f of [2.7,3.4,2.1,4.3,1.6,5.2,1.2]){const p=fly(f,true),cost=(p.m<.1?2+(.1-p.m)*4:0)+abs(Math.log(f/2.7))*.5+p.into/900;if(cost<best){best=cost;a.sinks=f}}
   a.diving=true
  }
  function fly(f,down=false){
   let x=a.x,y=a.y,vy=a.vy,t=0;const h=1/40
   while(t<5){
    const g=!down&&gusty(x,y);vy+=pulled(vy,!!g,false,f)*h;x+=a.vx*h;y+=vy*h;t+=h
    if(t>.08&&y>=H.ground(x))break
    if(vy>0)for(const s of H.shelves)if(x>s.l&&x<s.r-200&&y>=H.shelf(s,x)&&y-vy*h<=H.shelf(s,x)+10){const m=H.steep(s,x);return {m:.2,into:(vy-a.vx*m)/hypot(1,m),t,shelf:true}}
   }
   const m=H.slope(x);return {m,into:(vy-a.vx*m)/hypot(1,m),t}
  }
  const gusty=(x,y)=>H.gusts.find(g=>x>g.l&&x<g.r&&y<H.ground(x)-24)
  const pulled=(vy,g,heavy,f)=>heavy?FALL*a.sinks:g?vy>70?-140*snow.lift:FALL*mix(1,.34,min(1,snow.lift)):FALL*f
  function land(on,y,m){
   const d=hypot(1,m),along=(a.vx+a.vy*m)/d,into=(a.vy-a.vx*m)/d,limit=520*snow.soft
   const midway=a.flip>0&&a.flip<.82,rough=midway||into>limit
   if(a.flip>=.82)done()
   a.air=false;a.on=on;a.y=y;a.landed=0;a.force=clamp(into/520);a.flip=0;a.turn=0
   a.v=clamp(along*(rough?.8:into<270?1.06:1),SLOW,740)
   if(a.flown>1)link('Glide',round(POINTS.glide*(a.flown-.5)))
   if(on&&!a.seen['s'+on.id]){a.seen['s'+on.id]=1;link('High line',POINTS.high)}
   if(rough){a.rough++;bank('rough')}
   else if(into<250&&a.flown>.5)link('Smooth',POINTS.smooth)
   else if(a.chain.points)a.chain.left=REST
   tell('land',{rough,into,time:a.flown,force:a.force})
  }
  function done(){a.spun++;a.flip=0;a.turn=0;link(a.spun>1?a.spun+' flips':'Flip',POINTS.flip*a.spun)}
  function hook(r){
   a.rope=r;a.air=false;a.roped=0;a.v=max(380,a.vx);a.flip=0;a.turn=0;a.seen['r'+r.id]=1
   if(a.flown>1)link('Glide',round(POINTS.glide*(a.flown-.5)))
   tell('hook')
  }
  function off(end){
   const r=a.rope,q=atan2(r.y1-r.y0,r.x1-r.x0);a.rope=null;a.air=true;a.flown=0;a.spun=0
   a.vx=a.v*cos(q);a.vy=a.v*sin(q)-(end?300:190);aim()
   link('Rope',round(POINTS.rope*clamp(a.roped/1.1,.2)));tell('off')
  }
  const onRope=(r,x)=>{const u=clamp((x-r.x0)/(r.x1-r.x0));return mix(r.y0,r.y1,u)+26*sin(u*PI)}
  function advance(dt){
   // Even slices, however long the frame was, so he never jerks forward.
   const n=Math.ceil(dt*PACE*120-1e-6);for(let i=0;i<n;i++)step(dt*PACE/n)
   const out=events.slice();events.length=0;return out
  }
  function step(dt){
   a.clock+=dt;a.landed+=dt
   const x0=a.x,y0=a.y,heavy=a.held&&(!a.air||a.clock-press>TAP)
   a.sink+=((heavy?1:0)-a.sink)*(1-exp(-dt*(heavy?13:16)))
   a.gust=0
   if(a.rope){
    const r=a.rope,q=atan2(r.y1-r.y0,r.x1-r.x0);a.roped+=dt
    a.v=min(760,a.v+(FALL*.55*sin(q)+40)*dt);a.x+=a.v*cos(q)*dt;a.y=onRope(r,a.x)+66
    a.angle+=(q*.5-a.angle)*(1-exp(-dt*9));a.vx=a.v*cos(q);a.vy=a.v*sin(q)
    if(a.x>=r.x1)off(true)
   }else if(a.air){
    a.flown+=dt
    if(!heavy)a.diving=false;else if(!a.diving)dive()
    const g=gusty(a.x,a.y);if(g&&!heavy)a.gust=1
    a.vy+=pulled(a.vy,!!g,heavy,a.float)*dt;a.vx=max(SLOW,a.vx)
    a.x+=a.vx*dt;a.y+=a.vy*dt
    // A flip always goes all the way round. The question is whether there is room.
    if(a.flip){a.flip+=dt/FLIP;const u=clamp(a.flip);a.turn=-TAU*(u*u*(3-2*u)*.45+u*.55);if(a.flip>=1)done()}
    const want=atan2(a.vy,a.vx)*.72;a.angle+=(want-a.angle)*(1-exp(-dt*6))
    for(const r of H.ropes)if(!a.seen['r'+r.id]&&a.x>r.x0-10&&a.x<r.x1-160&&!heavy){const y=onRope(r,a.x);if(a.y-66<y+58&&a.y-66>y-56&&a.vy>-260){hook(r);break}}
    if(a.air){
     for(const s of H.shelves)if(a.x>=s.l&&a.x<=s.r&&a.vy>0){const y=H.shelf(s,a.x);if(a.y>=y&&y0<=y+16){land(s,y,H.steep(s,a.x));break}}
     const y=H.ground(a.x);if(a.air&&a.y>=y)land(null,y,H.slope(a.x))
    }
   }else{
    const m=H.steep(a.on,a.x),d=hypot(1,m)
    a.slope=m
    a.v+=(FALL*(a.held&&m>0?1.75:1)*m/d-a.v*a.v*.00052*snow.drag-(a.held&&m<-.05&&a.v>360?90:0))*dt
    if(a.v<SLOW)a.v+=(SLOW-a.v)*(1-exp(-dt*6));a.v=min(a.v,740)
    if(a.spring){
     const q=a.spring;q.t+=dt;q.most=min(q.most,m)
     if(q.most<-.04&&m>q.most*.72||q.t>1.2){leave(-(70+150*q.k));return passing(x0,dt)}
    }
    a.charge=a.held?min(1,a.charge+dt*2.1):0
    a.vx=a.v/d;a.vy=a.v*m/d;a.x+=a.vx*dt
    if(a.on&&a.x>a.on.r){a.x=a.on.r;a.v=max(a.v,340);leave(-90)}
    else{
     const y=H.height(a.on,a.x),free=a.y+a.vy*dt,g=FALL*(a.held?3.2:1)
     // He is off the snow when it drops away faster than he can fall.
     const next=H.steep(a.on,a.x),turn=(next-m)/dt*a.vx/(d*d)*1
     if(turn>g&&next>m&&y>free-.5){a.y=y;leave(0)}
     else{a.y=y;a.angle+=(atan(next)-a.angle)*(1-exp(-dt*22))}
    }
   }
   passing(x0,dt)
  }
  // ---- what he passes
  function passing(x0,dt){
   for(const b of bells)for(const q of b.list)if(q.rung==null&&abs(q.x-a.x)<34&&abs(q.y-(a.y-34))<52)ring(b,q,false)
   for(const i of H.ices)if(x0<i.r&&a.x>=i.r&&a.broken[i.id]){link('Thin ice',POINTS.ice);a.broken[i.id]=2}
   for(const i of H.ices)if(!a.air&&!a.rope&&!a.on&&a.x>i.l&&a.x<i.r){if(!a.broken[i.id]){a.broken[i.id]=1}if(floor(x0/26)!==floor(a.x/26))tell('crack')}
   for(const p of H.PLACES)if(p.x&&x0<p.x&&a.x>=p.x){bank('place');tell('place',{place:p})}
   if(!a.done&&a.x>=H.LENGTH+420){bank('place');a.done=true;a.held=false;tell('done')}
   const c=a.chain
   if(c.points&&!a.air&&!a.rope&&(c.left-=dt)<=0)bank('rest')
   dog(dt)
  }
  function ring(b,q,pup){
   q.rung=a.clock;b.got++;link('Bell',POINTS.bell,false);tell('bell',{n:b.list.indexOf(q),pup,x:q.x,y:q.y})
   if(b.got===b.list.length)link('All the bells',POINTS.ring)
  }
  /* His turn. He bounds down the snow beside the skis, takes the crests at his
     own pace, rings whatever hangs low enough, and jumps back in. */
  function dog(dt){
   const p=a.pup,q=H.pups.find(q=>a.x>q.l&&a.x<q.r)
   if(!p.out){
    if(q&&!a.air&&!a.rope&&!a.seen['p'+q.l]){a.seen['p'+q.l]=1;Object.assign(p,{out:true,x:a.x-14,y:a.y-44,vx:a.vx+90,vy:-190,air:true,back:0,since:0});tell('pupOut')}
    return
   }
   p.since+=dt
   if(p.back){
    p.back+=dt/.5;const u=min(1,p.back);p.x=mix(p.fx,a.x-10,u);p.y=mix(p.fy,a.y-40,u)-70*sin(u*PI);p.vy=u<.5?-120:120
    if(u>=1){p.out=false;p.back=0;link('Pup',POINTS.pup);tell('pupIn')}
    return
   }
   const lead=a.x+74+38*sin(a.clock*1.3)
   p.vx+=((a.vx+(lead-p.x)*2.2)-p.vx)*(1-exp(-dt*3));p.vx=max(120,p.vx);p.x+=p.vx*dt
   const g=H.ground(p.x)
   if(p.air){p.vy+=FALL*1.15*dt;p.y+=p.vy*dt;if(p.y>=g){p.y=g;p.air=false;p.hop=0;tell('paws',{x:p.x,y:p.y})}}
   else{p.hop+=dt;p.y=g;const m=H.slope(p.x);p.vy=p.vx*m;if(p.hop>.34){p.air=true;p.vy-=130+60*H.rand(floor(p.x))}}
   for(const b of bells)for(const k of b.list)if(k.rung==null&&abs(k.x-p.x)<30&&abs(k.y-(p.y-18))<40)ring(b,k,true)
   if((!q||p.since>14)&&!a.rope){p.back=.0001;p.fx=p.x;p.fy=p.y}
  }
  return {a,place,hold,release,advance,onRope,events}
 }
 return {make,POINTS,TAP,PACE,REST}
})()
