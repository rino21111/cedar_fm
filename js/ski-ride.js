/* Two skis, a slope and a passenger. Steering turns the skis, and the edges
   bring the rest of him round after them. A clean arc keeps its speed, a
   skid spends it, and skis held square to the hill stop. Holding the button
   crouches him out of the wind. Letting go stands him up in one push, which
   on the edge of anything is a jump. No picture or sound in here. */
window.SkiRide=(()=>{
 'use strict'
 const {abs,min,max,sin,cos,PI,hypot,atan2,exp,sqrt,sign,floor,round}=Math
 const M=window.SkiMountain,{clamp,mix}=M,TAU=PI*2
 const G=11.2,STEP=1/120
 const turnTo=(a,b)=>{let d=(b-a)%TAU;if(d>PI)d-=TAU;if(d<-PI)d+=TAU;return d}
 // How each kind of ground holds an edge, and how much it drags
 const GRIP=[8.5,3.1,3.5,2.3,5,8,6],RUB=[.034,.014,.4,.011,.27,.03,.2]
 function make(){
  const a={x:0,y:0,z:4,vx:0,vy:0,vz:0,yaw:0,edge:0,tuck:0,held:false,air:false,airTime:0,gap:0,spin:0,turned:0,charge:0,since:9,
   mode:'ride',clock:0,kind:0,slip:0,speed:0,land:9,impact:0,wobble:0,down:0,push:0,far:0,falls:0,lost:0,fall:0,side:0,stopped:0,pole:0,rung:[],slope:0}
  let events=[]
  const emit=(type,more)=>events.push({type,x:a.x,y:a.y,z:a.z,...more})
  function place(z,x){
   Object.assign(a,{z,x:x??M.centre(z)+(z<1180||z>1500?M.lane(z)*(z>200&&z<2700?1:0):20),vx:0,vy:0,vz:0,yaw:0,edge:0,tuck:0,held:false,air:false,spin:0,turned:0,mode:'ride',wobble:0,down:0,stopped:0,far:z,land:9,impact:0,since:9,slip:0,speed:0,rung:[],rise:null})
   a.y=M.height(a.x,a.z);events=[]
  }
  function press(){a.held=true;a.charge=0}
  function release(){
   if(!a.held)return
   a.held=false
   if(a.mode==='ride'&&(!a.air||a.airTime<.13&&!a.popped))pop()
   else if(a.air)a.want=0
  }
  function pop(){
   const power=clamp(a.charge/.35)
   const lift=mix(2.3,4.5,power)
   // Standing still he only bobs.
   a.vy=(a.air?a.vy:a.rise||0)+lift*clamp(a.speed/5,.35,1)
   a.air=true;a.airTime=max(a.airTime,0);a.popped=true;a.turned=0;a.y+=.02
   emit('pop',{power})
  }
  function tumble(why){
   if(a.mode==='tumble')return
   a.mode='tumble';a.down=0;a.falls++;a.why=why;a.lost=a.speed;a.held=false;a.tuck=0;a.side=sign(a.edge)||1
   a.air=false;a.spin=0
   emit('tumble',{why,force:clamp(a.speed/18,.3,1)})
  }
  // A clear bit of snow to stand up on
  function clear(x,z){
   for(let i=0;i<24;i++){
    const u=x+(i%2?1:-1)*ceilHalf(i)*1.4
    if(!M.chasm(u-M.centre(z),z)&&!blocked(u,z,1.6)&&steep(u,z)<1.1)return u
   }
   return M.centre(z)
  }
  const ceilHalf=i=>Math.ceil(i/2)
  const steep=(x,z)=>hypot(...M.normal(x,z))
  function blocked(x,z,room){
   const i=floor(z/M.CELL)
   for(let k=i-1;k<=i+1;k++)for(const o of M.things(k))if(o.r&&hypot(o.x-x,o.z-z)<o.r+room)return o
   return null
  }
  function meet(){
   const i=floor(a.z/M.CELL)
   for(let k=i-1;k<=i+1;k++)for(const o of M.things(k)){
    const dx=a.x-o.x,dz=a.z-o.z,d=hypot(dx,dz)
    if(o.kind==='bell'&&d<4.6&&!a.rung.includes(o.n)){a.rung.push(o.n);emit('bell',{n:o.n,at:o})}
    if(o.kind==='pole'&&d<.7&&!(o.hit>a.clock-1)){o.hit=a.clock;emit('pole',{at:o})}
    if(!o.r||d>o.r+.32||a.y>M.height(o.x,o.z)+(o.kind==='rock'?o.tall*.8:o.tall))continue
    const nx=dx/(d||1),nz=dz/(d||1),into=-(a.vx*nx+a.vz*nz)
    a.x=o.x+nx*(o.r+.34);a.z=o.z+nz*(o.r+.34)
    if(into>5.2){a.vx+=nx*into*1.25;a.vz+=nz*into*1.25;emit('hit',{at:o});tumble(o.kind);return}
    if(into>0){a.vx+=nx*into;a.vz+=nz*into;if(into>1.6){a.wobble=max(a.wobble,.5);emit('brush',{at:o})}}
   }
  }
  function step(dt,dir,brake){
   a.clock+=dt;a.land+=dt;a.since+=dt;a.wobble=max(0,a.wobble-dt*1.3);a.pole=max(0,a.pole-dt)
   if(a.mode==='tumble'){
    a.down+=dt
    const k=exp(-dt*2.6)
    a.vx*=k;a.vz*=k
    let x=a.x+a.vx*dt,z=a.z+a.vz*dt
    if(M.height(x,z)-M.height(a.x,a.z)<.12){a.x=x;a.z=z}
    // Slide out of whatever he went into, on the downhill side.
    const c=M.chasm(a.x-M.centre(a.z),a.z)
    if(c||M.chasm(a.x-M.centre(a.z),a.z-1.6))a.z+=dt*7
    const h=M.height(a.x,a.z);a.y+=(h-a.y)*(1-exp(-dt*14))
    if(a.down>1.45&&!c){
     const u=clear(a.x,a.z)
     a.x+=clamp(u-a.x,-dt*5,dt*5)
     if(abs(u-a.x)<.06&&a.down>1.75){Object.assign(a,{mode:'ride',vx:0,vz:0,vy:0,yaw:0,edge:0,wobble:0,air:false});a.y=M.height(a.x,a.z);emit('up')}
    }
    a.speed=hypot(a.vx,a.vz);return
   }
   const p=M.row(a.z),u=a.x-p.cx
   if(a.held)a.charge+=dt
   a.tuck+=((a.held?1:0)-a.tuck)*(1-exp(-dt*9))
   a.edge+=(dir-a.edge)*(1-exp(-dt*(dir?6.5:8)))
   const v=hypot(a.vx,a.vz)
   if(a.air){fly(dt,dir);meet();return}
   const [gx,gz]=M.normal(a.x,a.z),g2=1/(1+gx*gx+gz*gz),s=hypot(gx,gz)
   a.slope=s;a.kind=M.ground(a.x,a.z,s,p)
   const k=a.kind
   if(k===5&&M.chasm(u,a.z,.55)){tumble('gap');return}
   if(k===6&&!a.wet){a.wet=true;emit('splash');a.wobble=1;a.vx*=.72;a.vz*=.72}
   if(k!==6)a.wet=false
   // Gravity finds the way down.
   a.vx-=G*gx*g2*dt;a.vz-=G*gz*g2*dt
   // The way down the hill, as his own feet feel it
   const line=clamp(atan2(-gx,max(.05,-gz)),-1,1)*clamp(s*4)
   const rate=(1.05+9/(4.4+v))*mix(1,.58,a.tuck)*(k===1||k===3?.86:1)
   a.yaw+=a.edge*rate*dt
   if(!dir)a.yaw+=turnTo(a.yaw,mix(line,atan2(a.vx,max(.01,a.vz)),v>4?.45:0))*(1-exp(-dt*(v<2?2.2:1.15)))
   a.yaw=clamp(a.yaw,-1.5,1.5)
   const sx=sin(a.yaw),sz=cos(a.yaw)
   let along=a.vx*sx+a.vz*sz,over=a.vx*sz-a.vz*sx
   const slip=atan2(abs(over),abs(along)+.4)
   a.slip+=((v>2?slip:0)-a.slip)*(1-exp(-dt*14))
   const kept=over*exp(-GRIP[k]*dt*(brake?.7:1)),paid=over*over-kept*kept
   // An edge that follows its own line hands the speed on.
   const keep=clamp(1.02-slip*1.15)
   along=(sign(along)||1)*sqrt(along*along+paid*keep);over=kept
   // Skis across the hill grind to a stop and hold there.
   const across=clamp((abs(turnTo(line,a.yaw))-.8)/.55)
   let rub=G*RUB[k]+(k===0?.35*slip*G*.6:0)+across*3.4*clamp(v/3+.35)+(brake?5.4:0)
   const drag=mix(.0108,.0053,a.tuck)+(p.snow<.99?.002:0)
   const next=max(0,abs(along)-(rub+drag*along*along)*dt)
   along=sign(along)*next
   if(v<1.4&&across>.6){along*=exp(-dt*9);over*=exp(-dt*9)}
   a.vx=along*sx+over*sz;a.vz=along*sz-over*sx
   // Too flat to run. Lean on the poles.
   if(v<4.2&&!brake&&across<.6&&a.z>1&&a.z<M.LENGTH-26&&a.go){
    a.vx+=sx*dt*2.9;a.vz+=sz*dt*2.9
    if(!a.pole){a.pole=.85;emit('pole-plant')}
   }
   // The sides of the run lean in on him.
   const out=abs(u)-p.w-15
   if(out>0){a.vx-=sign(u)*out*3.2*dt;if(out>9)a.x-=sign(u)*(out-9)}
   // The platform. Turn them side-on and stop.
   const end=a.z-(M.LENGTH-34)
   if(end>0){const k=exp(-dt*(.5+end*.085));a.vx*=k;a.vz*=k;a.yaw+=turnTo(a.yaw,1.2)*(1-exp(-dt*clamp(end/9)*5));if(end>24||hypot(a.vx,a.vz)<.7){a.vx=a.vz=0;if(!a.done){a.done=true;emit('done')}}}
   const ox=a.x,oz=a.z,oy=a.y
   let x=a.x+a.vx*dt,z=max(1,a.z+a.vz*dt),h=M.height(x,z)
   const run=hypot(x-ox,z-oz)
   // Steeper than a ski can climb is a wall.
   if(run>1e-4&&(h-oy)/run>1.35){
    const n=hypot(gx,gz)||1,wx=gx/n,wz=gz/n,into=a.vx*wx+a.vz*wz
    if(into>8.5){a.vx-=wx*into*1.2;a.vz-=wz*into*1.2;tumble('wall');return}
    if(into>0){a.vx-=wx*into*1.1;a.vz-=wz*into*1.1}
    x=ox+a.vx*dt;z=max(1,oz+a.vz*dt);h=M.height(x,z)
    if(h-oy>run*1.6+.02){x=ox-wx*.02;z=oz-wz*.02;h=M.height(x,z)}
    if(v>3){a.wobble=max(a.wobble,.4)}
   }
   // Would he leave the ground if his knees did nothing about it?
   const rise=(h-oy)/dt,was=a.rise??rise
   a.rise=mix(was,rise,1-exp(-dt*22))
   if(v>1.5){
    const t=.34,far=M.height(x+a.vx*t,z+a.vz*t),free=h+min(a.rise,was)*t-G*t*t/2
    if(was-rise>2.1||v>5&&free-far>.5&&a.rise-rise>-.4&&M.height(x+a.vx*.1,z+a.vz*.1)<h+a.rise*.1-G*.005-.07){
     a.air=true;a.airTime=0;a.popped=false;a.turned=0;a.vy=was;a.rise=was;a.x=x;a.z=z;a.y=max(h,oy+a.vy*dt)
     emit('leave');return
    }
   }
   a.x=x;a.z=z;a.y=h;a.speed=hypot(a.vx,a.vz)
   meet()
  }
  function fly(dt,dir){
   a.airTime+=dt
   a.vy-=G*dt
   // Turn from the shoulders. Letting go squares him up to the landing.
   const free=clamp((a.airTime-.1)/.2)
   a.spin+=(dir*5.6*free-a.spin)*(1-exp(-dt*(dir?6:9)))
   a.yaw+=a.spin*dt;a.turned+=a.spin*dt
   a.edge=mix(a.edge,dir*.4,1-exp(-dt*6))
   if(!dir){
    const face=atan2(a.vx,max(.01,a.vz)),d=turnTo(a.yaw,face)
    if(abs(d)<1.25)a.yaw+=d*(1-exp(-dt*4.5))
   }
   a.vx+=dir*1.6*dt
   a.x+=a.vx*dt;a.z=max(1,a.z+a.vz*dt);a.y+=a.vy*dt
   const h=M.height(a.x,a.z)
   a.gap=a.y-h
   if(a.y>h)return
   // Still going over the edge. The tails have not left it yet.
   if(a.airTime<.09&&!a.popped){a.y=h;return}
   const f=.02,ground=(M.height(a.x+a.vx*f,a.z+a.vz*f)-h)/f,hit=min(ground,1)-a.vy
   const off=abs(turnTo(atan2(a.vx,max(.01,a.vz)),a.yaw)),turns=round(abs(a.turned)/TAU)
   a.air=false;a.y=h;a.gap=0;a.spin=0;a.rise=max(ground,a.vy-1);a.vy=0;a.land=0;a.impact=clamp(hit/11);a.speed=hypot(a.vx,a.vz)
   a.yaw=turnTo(0,a.yaw)
   const c=M.chasm(a.x-M.centre(a.z),a.z)
   if(c&&c.k==='gap'){tumble('gap');return}
   if(a.speed>4&&(off>1.05||hit>14)){tumble(hit>14?'height':'twist');return}
   if(off>.5||hit>10.5){a.wobble=1;a.vx*=.8;a.vz*=.8}
   a.yaw=clamp(a.yaw,-1.5,1.5)
   emit('land',{force:a.impact,time:a.airTime,turns:off<1.05?turns:0,clean:off<.5&&hit<10.5})
   if(a.held)a.charge=0
  }
  let carry=0
  function advance(dt,dir,brake){
   if(dir||a.held)a.go=true
   carry=min(carry+dt,.1)
   while(carry>=STEP){carry-=STEP;step(STEP,dir,brake)}
   a.far=max(a.far,a.z)
   const out=events;events=[];return out
  }
  return {a,place,press,release,advance}
 }
 return {make,turnTo,G}
})()
