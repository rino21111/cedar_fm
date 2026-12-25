/* How it feels. One button, the same one that jumps on the climb. Press and he
   jumps, that instant. Keep holding and he turns over. Land it and the skis run
   faster for a while. Nothing on the hill can stop him. */
window.SkiRide=(()=>{
 'use strict'
 const {abs,min,max,sin,cos,atan,atan2,hypot,exp,floor,round,PI}=Math
 const H=window.SkiHill,{clamp,mix}=H,TAU=PI*2
 // The hill is measured for an easy pace. PACE is how fast the clock on it runs.
 const PACE=1.42,FALL=640,SLOW=430,FAST=690,JUMP=345,EARLY=.36,LATE=.2,FLIP=.84,REST=2.6,MOST=10,BOUNCE=430
 const POINTS={flip:100,glide:60,smooth:30,bell:10,ring:100,rope:150,ice:80,high:200,pup:50,
  slide:300,loop:250,spiral:300,skip:20,cabin:60,shower:40,icicles:40,fish:300,tunnel:80,deer:60,hart:500,lake:500}
 function make(){
  const a={},events=[]
  let snow,bells,press=0
  const tell=(type,more)=>events.push({type,x:a.x,y:a.y,...more})
  function place(x,day){
   snow=H.snow(day);bells=H.hang(day).map(b=>({...b,got:0,list:b.list.map(q=>({...q,rung:null}))}))
   Object.assign(a,{x,y:H.ground(x),v:SLOW,vx:SLOW,vy:0,on:null,air:false,held:false,sink:0,float:1,boost:0,jumped:false,ready:-9,angle:atan(H.slope(x)),flip:0,turn:0,spun:0,flown:0,landed:9,force:0,
    rope:null,roped:0,gust:0,clock:0,done:false,broken:{},hit:{},track:null,s:0,hop:0,hv:0,roll:0,face:1,front:true,ex:x,evx:SLOW,slide:null,leap:0,photo:null,still:false,skips:0,beast:null,slow:1,
    snow,bells,seen:{},rough:0,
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
    const n=c.points*clamp(c.links,1,MOST),p=H.place(why==='place'?a.x-90:a.x)
    a.score+=n;a.places[p.id]=(a.places[p.id]||0)+n;tell('bank',{total:n,links:c.links,why})
   }
   a.chain={points:0,links:0,left:0,names:[]}
  }
  function hold(){
   if(a.held||a.done||a.leap===2)return
   a.held=true;press=a.clock
   if(a.rope)return off(false)
   if(a.track)return hopping()
   // Just off a lip still counts as on it.
   if(!a.air||!a.jumped&&a.flown<LATE)return jump()
   // Too close to the snow to turn over: he is asking for the next jump.
   if(!a.flip&&fly(a.float).t<FLIP*.8)a.ready=a.clock
   else if(!a.flip)flip()
  }
  function release(){a.held=false}
  // On the ramp round the pillar he hops from the ramp. In a loop he can only wait.
  const hopLeft=()=>(a.hv+Math.sqrt(a.hv*a.hv+2*FALL*max(0,a.hop)))/FALL
  function hopping(){
   if(a.track.kind==='loop'){a.ready=a.clock;return}
   if(a.hop<=0){a.hv=JUMP;a.hop=.01;a.spun=0;a.ready=-9;tell('leave',{pop:-JUMP})}
   else if(!a.flip&&hopLeft()>FLIP*.8)flip()
   else if(!a.flip)a.ready=a.clock
  }
  const water=x=>H.lakes.find(l=>x>l.l&&x<l.r)
  function skim(){
   // A jump taken straight off a landing skips like a stone.
   a.skips=a.landed<.3?a.skips+1:0
   if(a.skips>0){link('Skip '+a.skips,POINTS.skip*min(10,a.skips));tell('skip',{n:a.skips})}
  }
  function jump(){a.ready=-9;if(!a.air&&!a.on&&water(a.x))skim();if(!a.air)leave(-JUMP);else{a.vy=min(a.vy,a.vx*H.slope(a.x))-JUMP;aim();tell('leave',{pop:-JUMP})}a.jumped=true}
  function flip(){a.flip=.0001;tell('flip')}
  function leave(pop=0){
   const s=H.steep(a.on,a.x),d=hypot(1,s);a.vx=a.v/d;a.vy=a.v*s/d+pop
   a.air=true;a.on=null;a.flown=0;a.spun=0;a.flip=0;a.turn=0;a.jumped=pop<-200;aim();tell('leave',{pop})
  }
  /* A jump should come down with the hill, not into it. When he leaves the snow
     he looks for the fall his jump could meet most softly, and floats or sinks a
     little to reach it. */
  function aim(){
   let best=1e9;a.float=1
   for(let i=0;i<=26;i++){
    const f=.55*2.4**(i/26),p=fly(f),miss=p.m<.16?3+(.16-p.m)*5:0
    const cost=miss+Math.max(0,p.into-60)/260+abs(Math.log(f))*.45-p.t*.42-(p.shelf?.9:0)+(p.t<.32?3:0)
    if(cost<best){best=cost;a.float=f}
   }
  }
  function fly(f){
   let x=a.x,y=a.y,vy=a.vy,t=0;const h=1/40
   while(t<5){
    const g=gusty(x,y);vy+=pulled(vy,!!g,f)*h;x+=a.vx*h;y+=vy*h;t+=h
    if(t>.08&&y>=H.ground(x))break
    for(const l of H.tracks)if(l.kind==='loop'&&x>=l.l&&x-a.vx*h<l.l&&H.ground(x)-y<l.R)return {m:.2,into:100,t:max(t,.4),shelf:true}
    if(vy>-240&&a.jumped)for(const r of H.ropes)if(!a.seen['r'+r.id]&&x>r.x0&&x<r.x1-220&&abs(y-66-onRope(r,x))<42)return {m:.2,into:120,t,shelf:true}
    if(vy>0)for(const q of H.pads)if(abs(x-q.x)<q.w-14&&y>=q.y&&y-vy*h<=q.y)return {m:.2,into:120,t,shelf:true}
    if(vy>0)for(const s of H.shelves)if(x>s.l&&x<s.r-200&&y>=H.shelf(s,x)&&y-vy*h<=H.shelf(s,x)+10){const m=H.steep(s,x);return {m:.2,into:(vy-a.vx*m)/hypot(1,m),t,shelf:true}}
   }
   const m=H.slope(x);return {m,into:(vy-a.vx*m)/hypot(1,m),t}
  }
  const gusty=(x,y)=>H.gusts.find(g=>x>g.l&&x<g.r&&y<H.ground(x)-24)
  const pulled=(vy,g,f)=>g?vy>70?-140*snow.lift:FALL*mix(1,.34,min(1,snow.lift)):FALL*f
  // The steeper it is, the faster he may go, so the hill never seems to brake him.
  const steepen=m=>1+.5*clamp((m-.4)/1.1)
  function land(on,y,m){
   const d=hypot(1,m),along=(a.vx+a.vy*m)/d,into=(a.vy-a.vx*m)/d
   // A flip that is nearly round is let off. One that isn't costs the chain.
   if(a.flip>.7)done()
   const rough=a.flip>0,tricks=a.spun
   a.air=false;a.on=on;a.y=y;a.landed=0;a.force=clamp(into/560);a.flip=0;a.turn=0
   // The snow never grabs. He keeps nearly all of what he came in with.
   a.v=clamp(max(along,a.vx*.97)*(rough?.86:1),SLOW,(FAST+a.boost)*steepen(m))
   if(tricks&&!rough){a.boost=min(170,a.boost+60+40*tricks);a.v+=70;tell('boost')}
   if(a.flown>1.7)link('Glide',round(POINTS.glide*(a.flown-1)))
   if(on&&!a.seen['s'+on.id]){a.seen['s'+on.id]=1;link('High line',POINTS.high)}
   if(rough){a.rough++;bank('rough')}
   else if(into<230&&a.flown>1.1)link('Smooth',POINTS.smooth)
   else if(a.chain.points)a.chain.left=REST
   tell('land',{rough,into,time:a.flown,force:a.force})
   if(a.leap===1){a.leap=2;link('Over the lake',POINTS.lake);return}
   // A press just before the snow is the next jump, and so is one still held.
   if(!rough&&a.clock-a.ready<(a.held?1:EARLY))jump()
  }
  function spin(dt){a.flip+=dt/FLIP;const u=clamp(a.flip);a.turn=-TAU*(a.held&&a.spun?u:u*u*(3-2*u)*.5+u*.5);if(a.flip>=1)done()}
  function done(){a.spun++;a.flip=0;a.turn=0;link(a.spun>1?a.spun+' flips':'Flip',POINTS.flip*a.spun)}
  function hook(r){
   a.rope=r;a.air=false;a.roped=0;a.v=max(480,a.vx);a.flip=0;a.turn=0;a.seen['r'+r.id]=1
   if(a.flown>1)link('Glide',round(POINTS.glide*(a.flown-.5)))
   tell('hook')
  }
  function off(end){
   const r=a.rope,q=atan2(r.y1-r.y0,r.x1-r.x0);a.rope=null;a.air=true;a.flown=0;a.spun=0
   a.vx=a.v*cos(q);a.vy=a.v*sin(q)-(end?250:300);a.jumped=true;aim()
   link('Rope',round(POINTS.rope*clamp(a.roped/1.1,.2)));tell('off')
  }
  // ---- the big toys
  function take(t){
   if(t.kind==='loop'&&H.ground(a.x)-a.y>t.R*1.5)return
   if(a.flip>.7)done()
   a.hop=max(0,t.y-a.y);a.hv=a.hop&&a.air?-a.vy:0
   if(t.kind==='loop'){a.flip=0;a.turn=0}
   if(!a.hop){a.flip=0;a.turn=0}
   a.hit['t'+t.id]=1;a.track=t;a.s=0;a.air=false;a.on=null;a.v=clamp(a.v,640,820);tell('track',{kind:t.kind})
  }
  function along(dt){
   const t=a.track,from=H.spot(t,a.s),lift=t.kind==='loop'?1-.2*(1-cos(from.roll))/2:1
   a.v+=((t.kind==='loop'?720:790)-a.v)*(1-exp(-dt*1.5));a.s+=a.v*lift*dt
   if(a.hop>0){
    a.hop+=a.hv*dt;a.hv-=FALL*dt
    if(a.held&&!a.flip&&t.kind!=='loop'&&a.clock-press>.2&&a.clock-a.ready>1&&hopLeft()>FLIP*.8)flip()
    if(a.flip){spin(dt)}
    if(a.hop<=0){
     a.hop=0;if(a.flip>.7)done();const tricks=a.spun,rough=a.flip>0;a.flip=0;a.turn=0;a.landed=0;a.force=.4
     if(tricks&&!rough){a.boost=min(170,a.boost+60);tell('boost')}
     if(rough)bank('rough');a.spun=0;tell('land',{rough,into:200,time:1,force:.4})
     if(!rough&&a.clock-a.ready<(a.held?1:EARLY))hopping()
    }
   }
   const p=H.spot(t,a.s),u=a.s/t.length;a.x=p.x-sin(-p.roll)*a.hop;a.y=p.y-cos(p.roll)*a.hop;a.roll=p.roll;a.angle=p.angle;a.face=p.face;a.front=p.front;a.vx=a.v;a.vy=0
   // The eye stands still for a pillar and walks past a loop.
   a.ex=t.kind==='loop'?mix(t.l,t.r,u):t.cx;a.evx=t.kind==='loop'?(t.r-t.l)/t.length*a.v:0
   if(a.s<t.length)return
   a.track=null;a.roll=0;a.face=1;a.front=true;a.x=t.r+.5
   link(t.kind==='loop'?'Loop':'Round the pillar',POINTS[t.kind])
   if(a.hop>0){a.air=true;a.jumped=true;a.flown=.3;a.vy=-a.hv;a.y=H.ground(a.x)-a.hop;a.hop=0;aim()}
   else{a.y=H.ground(a.x);a.landed=9;if(a.clock-a.ready<(a.held?1:EARLY))jump()}
  }
  // A gondola roof gives, and throws him at the next one.
  function bounce(q){
   if(a.flip>.7)done()
   const rough=a.flip>0;a.flip=0;a.turn=0;a.flown=0;a.spun=0;a.landed=0;a.jumped=true;a.y=q.y;a.vy=-BOUNCE;a.float=1;a.hit['c'+q.id]=a.clock
   if(rough)bank('rough');link(q.last?'Last roof':'Gondola roof',POINTS.cabin*(q.n+1))
   tell('land',{rough,into:300,time:1,force:.6});tell('bounce',{n:q.n})
   const next=q.last?null:H.pads[q.id+1]
   if(next)a.vx=clamp((next.x-a.x)/((BOUNCE+Math.sqrt(BOUNCE*BOUNCE+2*FALL*(next.y-a.y)))/FALL),480,860);else aim()
  }
  function leap(){
   // The last jump. Always long enough, and he has all the time in the world.
   const L=H.LEAP;if(a.flip>.7)done()
   a.air=true;a.on=null;a.jumped=true;a.flown=0;a.spun=0;a.flip=0;a.turn=0;a.leap=1;a.float=.62
   a.vx=(L.to-a.x)/L.time;a.vy=(L.y+L.down-a.y-.5*FALL*a.float*L.time**2)/L.time
   tell('leave',{pop:-JUMP});tell('leap')
  }
  const onRope=(r,x)=>{const u=clamp((x-r.x0)/(r.x1-r.x0));return mix(r.y0,r.y1,u)+26*sin(u*PI)}
  function advance(dt){
   // Even slices, however long the frame was, so he never jerks forward.
   const far=a.leap===1&&a.air?1:0;a.slow+=((far?.7:1)-a.slow)*(1-exp(-dt*4));dt*=a.slow
   const n=Math.max(1,Math.ceil(dt*PACE*120-1e-6));for(let i=0;i<n;i++)step(dt*PACE/n)
   const out=events.slice();events.length=0;return out
  }
  function step(dt){
   a.clock+=dt;a.landed+=dt
   const x0=a.x,y0=a.y
   // He gets low as it gets fast. Nothing to press for that.
   a.boost*=exp(-dt*.42);const low=a.air?0:clamp((a.v-520)/230)*.75
   a.sink+=(low-a.sink)*(1-exp(-dt*5))
   a.gust=0;a.ex=null
   if(a.track)along(dt)
   else if(a.rope){
    const r=a.rope,q=atan2(r.y1-r.y0,r.x1-r.x0);a.roped+=dt
    a.v=min(760,a.v+(FALL*.55*sin(q)+40)*dt);a.x+=a.v*cos(q)*dt;a.y=onRope(r,a.x)+66
    a.angle+=(q*.5-a.angle)*(1-exp(-dt*9));a.vx=a.v*cos(q);a.vy=a.v*sin(q)
    if(a.x>=r.x1)off(true)
   }else if(a.air){
    a.flown+=dt
    const g=gusty(a.x,a.y);if(g)a.gust=1
    a.vy+=pulled(a.vy,!!g,a.float)*dt;a.vx=max(SLOW,a.vx)
    a.x+=a.vx*dt;a.y+=a.vy*dt
    // Holding on after a jump turns him over, once there is room to come round.
    if(a.held&&!a.flip&&a.clock-press>.2&&a.flown>.2&&a.clock-a.ready>1&&fly(a.float).t>FLIP*.8)flip()
    if(a.flip)spin(dt)
    const want=atan2(a.vy,a.vx)*.7;a.angle+=(want-a.angle)*(1-exp(-dt*5))
    if(a.vy>0)for(const q of H.pads)if(abs(a.x-q.x)<q.w&&a.y>=q.y&&y0<=q.y+12){bounce(q);break}
    for(const r of H.ropes)if(!a.seen['r'+r.id]&&a.x>r.x0-10&&a.x<r.x1-160&&!a.flip){const y=onRope(r,a.x);if(a.y-66<y+58&&a.y-66>y-56&&a.vy>-260){hook(r);break}}
    if(a.air){
     for(const s of H.shelves)if(a.x>=s.l&&a.x<=s.r&&a.vy>0){const y=H.shelf(s,a.x);if(a.y>=y&&y0<=y+16){land(s,y,H.steep(s,a.x));break}}
     const y=H.ground(a.x)
     // Still rising away from the snow is not a landing.
     if(a.air&&a.y>=y){const m=H.slope(a.x);if(a.vy<a.vx*m)a.y=y;else land(null,y,m)}
    }
   }else{
    const m=H.steep(a.on,a.x),d=hypot(1,m)
    a.slope=m
    // Falls pull and rises hardly push back, so the pace swells and never stalls.
    const flat=water(a.x)?.22:1,top=(FAST+a.boost)*steepen(m)
    a.v+=(FALL*(m>0?.62:.3)*m/d-(a.v-SLOW)*.32*snow.drag*flat)*dt
    if(a.v<SLOW&&a.leap!==2)a.v+=(SLOW-a.v)*(1-exp(-dt*3));else if(a.v>top)a.v+=(top-a.v)*(1-exp(-dt*2))
    a.vx=a.v/d;a.vy=a.v*m/d;a.x+=a.vx*dt
    if(a.on&&a.x>a.on.r){a.x=a.on.r;leave(-120)}
    else{
     const y=H.height(a.on,a.x),free=a.y+a.vy*dt,g=FALL*1.25
     // He is off the snow when it drops away faster than he can fall, and far
     // enough to be worth it. Otherwise he chatters over every crest.
     const next=H.steep(a.on,a.x),turn=(next-m)/dt*a.vx/(d*d)*1
     if(turn>g&&next>m&&y>free-.5&&(a.on||y+a.vy*.2+FALL*.02<H.ground(a.x+a.vx*.2)-6)){a.y=y;leave(0)}
     else{a.y=y;a.angle+=(atan(next)-a.angle)*(1-exp(-dt*16))}
    }
   }
   // A bridge starts where the snow stops.
   if(!a.air&&!a.on&&!a.track&&!a.rope)for(const s of H.shelves)if(s.kind==='bridge'&&x0<s.l&&a.x>=s.l){a.on=s;a.y=H.shelf(s,a.x)}
   if(!a.track)for(const t of H.tracks)if(!a.hit['t'+t.id]&&x0<t.l&&a.x>=t.l&&!a.rope){take(t);break}
   if(!a.leap&&x0<H.LEAP.x&&a.x>=H.LEAP.x){a.rope=null;leap()}
   if(a.leap===1&&!a.photo&&a.vy>=0){a.photo={turn:round(a.turn*100)/100,spun:a.spun};tell('photo')}
   // The run out: he lets the skis slide round and stops by the tram.
   if(a.leap&&!a.air){
    const u=clamp((a.x-H.LEAP.to-300)/(H.FINISH-H.LEAP.to-300));a.v=min(a.v,mix(690,170,u))
    // Onto the boards, and to a stand beside the car
    if(a.done){const k=clamp((H.STOP-a.x)/(H.STOP-H.FINISH));a.v=170*Math.sqrt(k);if(k<.004&&!a.still){a.still=true;a.v=0;a.x=H.STOP;tell('still')}if(a.still){a.v=a.vx=0;a.x=H.STOP}}
   }
   if(a.ex==null){a.ex=a.x;a.evx=a.vx}
   passing(x0,dt)
  }
  // ---- what he passes
  function passing(x0,dt){
   for(const b of bells)for(const q of b.list)if(q.rung==null&&(q.track==null||a.track?.id===q.track&&a.front&&a.hop>0)&&abs(q.x-a.x)<34&&abs(q.y-(a.y-34))<52)ring(b,q,false)
   for(const i of H.ices)if(x0<i.r&&a.x>=i.r&&a.broken[i.id]){link('Thin ice',POINTS.ice);a.broken[i.id]=2}
   for(const i of H.ices)if(!a.air&&!a.rope&&!a.on&&!a.track&&a.x>i.l&&a.x<i.r){if(!a.broken[i.id]){a.broken[i.id]=1}if(floor(x0/26)!==floor(a.x/26))tell('crack')}
   for(const p of H.PLACES)if(p.x&&x0<p.x&&a.x>=p.x){bank('place');tell('place',{place:p})}
   if(!a.done&&a.x>=H.FINISH){bank('place');a.done=true;a.held=false;tell('done')}
   things(x0,dt)
   const c=a.chain
   if(c.points&&!a.air&&!a.rope&&!a.track&&(c.left-=dt)<=0)bank('rest')
   dog(dt)
  }
  function things(x0,dt){
   for(const c of H.curtains)if(a.hit['i'+c.id]==null&&abs(a.x-c.x-(c.n-1)*13)<c.n*13+22&&a.y-66<c.y+44){a.hit['i'+c.id]=a.clock;link('Icicles',POINTS.icicles);tell('shatter',{x:c.x+(c.n-1)*13,y:c.y})}
   for(const b of H.boughs)if(a.hit['b'+b.id]==null&&abs(a.x-b.x)<72&&abs(a.y-34-b.y)<62){a.hit['b'+b.id]=a.clock;link('Snow shower',POINTS.shower);tell('dump',{x:b.x,y:b.y})}
   for(const q of H.slides){
    if(x0<q.l&&a.x>=q.l){a.slide={x:a.x-760,at:a.clock,r:q.r};tell('slide')}
    if(a.slide){
     // It only ever chases. It can't catch him.
     const f=a.slide,gone=a.x>=q.r;if(gone&&!f.out){f.out=a.clock;link('Avalanche',POINTS.slide);tell('slideOut')}
     f.x+=dt*(gone?max(0,520-(a.clock-f.out)*300):(a.vx+(a.x-150-f.x)*1.1))
     if(!gone){a.boost=max(a.boost,120);if(!a.air&&a.v<800)a.v+=260*dt}
     if(f.out&&a.clock-f.out>4)a.slide=null
    }
   }
   for(const q of H.sights){
    const k=q.kind+q.x
    if(q.kind==='fish'&&a.hit[k]==null&&a.x>=q.x){
     a.hit[k]=a.clock;tell('breach',{x:q.x,y:q.y})
     if(H.ground(a.x)-a.y<190){if(a.flip>.7)done();a.air=true;a.on=null;a.jumped=true;a.flown=0;a.spun=0;a.flip=0;a.turn=0;a.vy=-590;a.float=1;aim();link('Big fish',POINTS.fish)}
    }
    if(q.kind==='tunnel'&&x0<q.x&&a.x>=q.x&&H.ground(a.x)-a.y<150)link('Through the tree',POINTS.tunnel)
    if(q.kind==='hart'){
     // He only shows himself to someone who has kept a chain going.
     if(x0<q.l&&a.x>=q.l){const hart=a.chain.links>=5;a.beast={hart,x:a.x-420,y:0,vx:a.vx+240,up:0,vy:0,r:q.r};tell(hart?'hart':'deer')}
     const b=a.beast
     if(b){
      const lead=a.x+(b.gone?1200:150+60*sin(a.clock*.7));b.vx+=(a.vx+(lead-b.x)*1.1-b.vx)*(1-exp(-dt*2));b.x+=max(200,b.vx)*dt
      b.vy-=FALL*dt;b.up+=b.vy*dt;if(b.up<=0){b.up=0;b.vy=210+70*H.rand(floor(b.x));tell('paws',{x:b.x,y:H.ground(b.x)})}
      if(!b.gone&&a.x>=q.r){b.gone=a.clock;link(b.hart?'The White Hart':'Deer',b.hart?POINTS.hart:POINTS.deer)}
      if(b.gone&&a.clock-b.gone>3)a.beast=null
     }
    }
   }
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
    if(q&&!a.air&&!a.rope&&!a.track&&!a.seen['p'+q.l]){a.seen['p'+q.l]=1;Object.assign(p,{out:true,x:a.x-14,y:a.y-44,vx:a.vx+110,vy:-190,air:true,back:0,since:0});tell('pupOut')}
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
 return {make,POINTS,PACE,REST,MOST}
})()
