/* The Crown. The last ridge before the peak, at first light. What is left of
   the aurora can be stood on. Everything from the way up is here again, one
   of each, and the button does what it always did beside it: a seed carries
   him, a curtain lifts him, a hand throws him, a star lends him its light,
   and the ice takes his line. Then the sun comes up, and the floor goes out.
   CrownScene draws all of it and never changes anything here. */
window.Crown=(()=>{
 'use strict'
 const {abs,min,max,sin,cos,hypot,floor,sign,exp,atan2,PI}=Math
 const {walk,chime,clamp,mix,ease,RUN,HAND,G}=Climb
 const W=1920,H=6900,BEAT=.86,MID=27,LIFT=360,SWEEP=258
 const wavy=(l,r,y,dip=4)=>[[l,y+5],[mix(l,r,.2),y-1],[mix(l,r,.45),y+dip*.4],[mix(l,r,.72),y-2],[r,y+5]]
 const ledges=[[-60,470,6650],[1090,1330,6350],[380,640,5340],[1250,1480,4650],[430,680,3910],[-60,240,2080],[1640,1990,1020],[-60,350,610],[-60,240,3580],[1640,1990,3262]]
  .map(([l,r,y],i)=>walk(wavy(l,r,y),{ledge:i,y,ground:i===0||i===7}))
 const walls=[{l:-60,r:40,t:-400,b:H,slick:true},{l:1880,r:1990,t:-400,b:H,slick:true}]
 // Ribbons. `run` carries him along. `on` and `off` are seconds, for the ones
 // that come and go. The last five are put out by the sun, from the right.
 // Three of them are slow swells, big enough to throw him if he picks the top.
 const ribbons=[
  // The high jump clears the whole ravine. Run off the curl instead
  // and a second, lower wave folds back underneath the island.
  {l:528,r:920,y:6595,run:105,bow:35,bank:56,curl:134,launch:943},
  {l:948,r:1258,y:6584,bow:12,bank:91},{l:1360,r:1650,y:6422,run:-38,bow:18},
  {l:430,r:650,y:5850,run:-60},
  {l:1040,r:1300,y:5165,run:50},
  {l:760,r:970,y:4000,run:-40},
  // At sunrise the same curl returns in reverse. Carry the jump over
  // the short step, or take the step and make two ordinary jumps.
  {l:1350,r:1540,y:959,last:1,bow:13},{l:1080,r:1266,y:883,last:1,run:-86,bow:12,bank:44,curl:116,launch:804},
  {l:923,r:1016,y:794,last:1},{l:659,r:840,y:728,last:1,bow:14},{l:452,r:580,y:665,last:1},
  {l:320,r:870,y:3500,amp:58,from:5},{l:985,r:1510,y:3380,amp:66,from:5},{l:560,r:780,y:2225,run:-30},{l:330,r:470,y:2150,on:3.4,off:1,at:0},{l:830,r:1030,y:1445},
  // Catch a missed seed or a late transfer between curtains. They lead
  // back to the same move, below the successful line.
  {l:593,r:813,y:6140,bow:14,bank:17,from:1},
  {l:954,r:1174,y:3030,bow:20,bank:24,from:6}
 ].map((q,i)=>({amp:7,run:0,from:0,...q,i,live:1,dip:0,at0:q.y,surface:walk(Array.from({length:q.amp||q.bow?33:13},(_,k)=>[mix(q.l,q.r,k/(q.amp||q.bow?32:12)),q.y]),{ribbon:i})}))
 // Curtains of it, hanging. They go up, and so does he.
 const curtains=[{l:170,r:270,t:5365,b:5870},{l:610,r:710,t:1290,b:1860},
  // These three swing to and fro, and do not all swing together
  {l:1425,r:1535,t:2820,b:3290,sway:150,at:0},{l:1055,r:1165,t:2500,b:2990,sway:140,at:.5},{l:785,r:895,t:2230,b:2720,sway:130,at:.32}
 ].map((q,i)=>({sway:0,at:0,...q,i,x:(q.l+q.r)/2,x0:(q.l+q.r)/2,half:(q.r-q.l)/2,vx:0}))
 const SWAY=5.4
 // The rest of it: what to hold on to, in the order he meets them
 const things=[
  {kind:'seed',x:960,y:6190},{kind:'seed',x:720,y:5950},
  {kind:'rune',hub:[850,5060],arm:200,swing:1,every:2,off:0,root:[850,5060]},
  {kind:'rune',at:[[1540,5040],[1540,4700]],every:2,root:[1760,5320]},
  {kind:'star',x:1080,y:4510},{kind:'star',x:850,y:4320},{kind:'star',x:1080,y:4120},
  {kind:'ice',x:290,y:3700},{kind:'ice',x:480,y:3460},{kind:'ice',x:290,y:3330},
  {kind:'seed',x:400,y:1950},{kind:'rune',hub:[930,1150],arm:190,swing:1,every:2,off:0,root:[930,1150]},{kind:'star',x:1230,y:1135},{kind:'ice',x:1500,y:850}
 ].map((q,i)=>({off:0,...q,i,vx:0,vy:0,q:0,gone:0,home:[q.x,q.y]}))
 const camps=[[170,6650,1],[1230,6350,-1],[520,5340,1],[1370,4650,-1],[580,3910,-1],[120,3580,1],[1780,3262,-1],[120,2080,1],[1770,1020,-1],[215,610,1]]
 const SUMMIT=9,LAST=8
 const NEAR={seed:78,rune:82,star:84}
 const NOTES=[220,277.18,329.63,369.99,440,554.37,659.25,739.99,880,1108.73,1318.5]
 const note=(i,power,long,late)=>chime(NOTES[clamp(floor(i),0,NOTES.length-1)],power,long,late)
 let returning=false,lip=null,hold=null,held=0,ox=null,free=0,line=null,curtain=null,beam=null,run=null,sun=0,edge=9999,beatWas=-1
 const place=Climb.place({id:'crown',title:'The Crown',W,H,paths:ledges,walls,camps,lamps:[5,7],deep:430,button:'Jump, or hold in the air to take hold of what is near',
  memory:'The sun put the aurora out behind us one step at a time. Then there was nothing left to climb, and he barked at all of it.',
  on:{scene:()=>window.CrownScene,look,reset,tick,air,takeoff,modes:{drift:carried,ride,swing,leap},after,fall:drop,last:()=>a.going,
   walks:()=>ribbons.filter(q=>q.live>.25).map(q=>q.surface),
   eye:()=>a.arrived?350:325,haste:()=>a.mode==='ride'?6.5:5,
   describe:()=>a.home===SUMMIT?'There is no more up.':sun?'Run!':'The last of the night can still be stood on.'}})
 const {a,surface,emit}=place
 Object.assign(a,{rim:'#ffd2c4',wind:1.1})
 function drop(){returning=false;hold=line=curtain=beam=run=null}
 function reset(){
  drop();lip=null;held=0;ox=null;free=0;sun=a.home===SUMMIT?1:0;edge=9999;a.going=0
  for(const q of things){q.gone=q.q=0;if(q.kind==='rune')[q.x,q.y]=spot(q,a.clock);else[q.x,q.y]=q.home}
  for(const q of ribbons){q.live=a.home===SUMMIT&&q.last||a.home<q.from?0:1;lay(q)}
 }
 function spot(m,t){
  const q=t/BEAT/m.every+m.off,k=floor(q)
  if(m.hub){const v=ease((q-k)/.62),s=m.swing*(k%2?mix(1,-1,v):mix(-1,1,v));return [m.hub[0]+sin(s)*m.arm,m.hub[1]+cos(s)*m.arm]}
  const n=m.at.length,p=m.at[((k%n)+n)%n],o=m.at[(((k+1)%n)+n)%n],u=ease((q-k)*m.every*BEAT/.46)
  return [mix(p[0],o[0],u),mix(p[1],o[1],u)]
 }
 // A ribbon is a slow wave. It gives a little under him.
 function lay(q){
  const t=a.clock,r=min(q.r,q.last?edge:1e9),here=a.on===q.surface&&a.mode==='ground'
  for(let n=q.surface.path.length-1,k=0;k<=n;k++){
   const p=q.surface.path[k],x=mix(q.l,r,k/n)
   // Keep the crest at a fixed world position as sunlight eats the tail.
   const u=clamp((x-q.l)/(q.r-q.l)),v=q.run<0?1-u:u
   const rise=(q.bank||0)*ease((v-.36)/.64)-(q.bow||0)*sin(u*PI)
   p[0]=x;p[1]=q.y-rise+q.amp*sin(x*.017-t*1.5+q.i)+(here?q.dip*exp(-(((x-a.x)/70)**2)):0)
  }
  q.surface.l=q.l;q.surface.r=r;q.surface.rise=3
 }
 // A running jump off the bright, upturned end borrows the current.
 // The shared jump buffer still applies, including just beyond the lip.
 function takeoff(){
  const q=ribbons[a.on?.ribbon]??lip
  // A quick second jump keeps the speed of the reverse curl. Wait a
  // moment and the ordinary final stepping stone is still within reach.
  if(q===ribbons[9]&&returning&&a.landed<.195&&a.vx< -190&&a.dir<0){
   returning=false
   a.vx=-490
   emit('spray',a.x,a.y,{side:-1,force:1})
   return 978
  }
  returning=false
  if(!q?.curl)return
  const d=sign(q.run),p=d>0?q.r-a.x:a.x-q.l
  if(p>q.curl||p< -45||a.vx*d<115||q.live<=.25)return
  const power=clamp((a.vx*d-115)/150)*ease((q.curl-p)/34)
  if(!power)return
  if(q===ribbons[7])returning=power>.72
  a.vx+=q.run*power
  emit('spray',a.x,a.y,{side:d,force:power})
  return mix(Climb.JUMP,q.launch,power)
 }
 function tick(dt){
  if(a.mode==='ground'){
   lip=ribbons[a.on?.ribbon]
   if(lip!==ribbons[9]||a.landed>=.195)returning=false
  }else if(a.coyote>=Climb.motion.grace)lip=null
  for(const q of things){
   if(q.kind==='rune'){const [x,y]=spot(q,a.clock);q.vx=(x-q.x)/dt;q.vy=(y-q.y)/dt;q.x=x;q.y=y}
   if(q.gone){q.gone=max(0,q.gone-dt);if(!q.gone)[q.x,q.y]=q.home}
   else if(q.kind==='seed'&&q!==hold){q.x=q.home[0]+sin(a.clock*.7+q.i*2)*9;q.y=q.home[1]+sin(a.clock*1.1+q.i)*7}
  }
  const n=floor(a.clock/BEAT);if(n!==beatWas){beatWas=n;if(a.home===2||a.home===7)note([0,2,1,2][n&3],.22,.7)}
  for(const c of curtains)if(c.sway){const x=c.x0+c.sway*sin((a.clock/SWAY+c.at)*PI*2);c.vx=dt?(x-c.x)/dt:0;c.x=x;c.l=x-c.half;c.r=x+c.half}
  // The sun
  if(a.home===LAST&&!a.going&&a.mode!=='tug'&&(a.x<1590||a.on?.ribbon>=6&&a.on.ribbon<11)){a.going=.001;emit('sun',a.x,a.y);place.fx('peg',.3);note(4,.8,3);note(8,.5,3,.2)}
  if(a.going&&!a.arrived){a.going+=dt;sun=clamp(a.going/7)*.6;edge=1560-max(0,a.going-1)*SWEEP}
  if(a.arrived){sun+=(1-sun)*(1-exp(-dt*.7));edge-=dt*500}
  for(const q of ribbons){
   let live=1
   if(q.on){const u=((a.clock+q.at)%(q.on+q.off));live=u<q.on?min(1,(q.on-u)/.55,u/.2+.3):0}
   if(q.last&&edge<q.l+16)live=0
   // Not lit until he is there to see it
   if(q.from)live=a.home>=q.from?min(1,q.live+dt*1.2):0
   q.live=live;q.dip+=((a.on===q.surface&&a.mode==='ground'?8:0)-q.dip)*(1-exp(-dt*9));lay(q)
   if(a.mode==='ground'&&a.on===q.surface){
    if(live<=.25){place.drop();a.air=.05;continue}
    if(q.run)a.x+=q.run*dt
   }
  }
  free=max(0,free-dt)
 }
 const inside=(f,m=6)=>a.x>f.l-m&&a.x<f.r+m&&a.y-30>f.t&&a.y-30<f.b+24
 // What he would take hold of from here
 function target(){
  if(a.mode!=='air'&&a.mode!=='wall'&&a.mode!=='leap')return null
  let pick=null,best=1
  for(const q of things){
   if(q.gone||q===ox&&free)continue
   const dx=q.x-a.x,dy=a.y-HAND-q.y,d=hypot(dx,dy)
   let k
   if(q.kind==='ice'){if(d>285||dy<24||a.home!==(q.i<10?4:7))continue;k=d/285+(dx*(a.dir||a.face)>0?-.1:.35);if(k>=1.1)continue;k*=.9}
   else k=hypot(dx,dy*.85)/NEAR[q.kind]
   if(k<best){best=k;pick=q}
  }
  return pick
 }
 function air(){
  if(!(a.holding&&a.air>.08&&a.vy>-430)||a.home>=LAST)return false
  const c=curtains.find(f=>inside(f));if(c&&!(ox===c&&free)){curtain=c;held=0;Object.assign(a,{mode:'ride',spin:0,pressed:9,fall:{flow:-1}});emit('catch',a.x,a.y-30,{kind:'curtain'});place.fx('cloth',.45);note(4,.8);return true}
  const q=target();if(!q)return false
  return take(q)
 }
 function take(q){
  held=0;run=null;Object.assign(a,{spin:0,pressed:9});emit('catch',q.x,q.y,{kind:q.kind,i:q.i});note(3+q.i%6,.7)
  if(q.kind==='ice'){
   const x=a.x,y=a.y-HAND,d=hypot(x-q.x,y-q.y),tx=(y-q.y)/d,ty=-(x-q.x)/d;let along=a.vx*tx+a.vy*ty
   if(abs(along)<210)along=210*(sign(q.x-x)||a.face)
   line=a.line={a:q,length:d,goal:max(120,d*.8),q:0};Object.assign(a,{mode:'swing',vx:tx*along*1.06,vy:ty*along*1.06});place.fx('ratchet',.4);return true
  }
  hold=q;Object.assign(a,{mode:'drift',rx:a.x-q.x,ry:a.y-HAND-q.y});place.fx(q.kind==='rune'?'step':'cloth',.4)
  return true
 }
 const off=(q,more)=>{ox=q;free=.4;hold=null;beam=null;Object.assign(a,{mode:'air',air:0,cut:true,pressed:9,...more})}
 // Seed, hand or star. Whichever it is, he is holding on to it.
 function carried(dt,dir){
  const q=hold;held+=dt;if(dir)a.face=dir
  if(q.kind==='seed'){
   if(!a.holding||held>1.3){const burst=!a.holding;q.gone=2.6;emit('pop',q.x,q.y);off(q,{vy:burst?-455:-250,vx:a.vx*1.12});a.spin=burst&&abs(a.vx)>150?.0001:0;place.fx('cloth',.35);return}
   a.vx+=(dir*215-a.vx)*(1-exp(-dt*3.6));a.vy+=(-210-a.vy)*(1-exp(-dt*6.5));a.x+=a.vx*dt;a.y+=a.vy*dt;place.side()
   const k=1-exp(-dt*16);q.x+=(a.x+a.face*1.5-q.x)*k;q.y+=(a.y-HAND-7-q.y)*k;return
  }
  const k=exp(-dt*18);a.rx*=k;a.ry*=k;a.vx=q.vx;a.vy=q.vy;a.x=clamp(q.x+a.rx,54,W-54);a.y=q.y+HAND+a.ry
  if(q.kind==='rune'){
   if(a.holding)return
   const up=clamp(-q.vy,-120,760),far=abs(q.vx);emit('fling',a.x,a.y-30,{power:max(up,far)});place.fx('cloth',.5)
   off(q,{vx:clamp(q.vx*1.05+dir*170,-720,720),vy:-440-max(0,up)*(q.hub?1.15:.78)});a.spin=up>240||far>330?.0001:0;return
  }
  // A star. Its light goes where he leans, and likes to find things.
  const want=dir?dir>0?.56:PI-.56:a.face>0?1.08:PI-1.08,to=seek(want,q)
  beam??={angle:want};beam.angle+=((to?.angle??want)-beam.angle)*(1-exp(-dt*22));beam.aim=to?.o??null
  const len=to?to.d+(to.o.surface?0:24):290;beam.path=[[q.x,q.y],[q.x+cos(beam.angle)*len,q.y-sin(beam.angle)*len]]
  if(a.holding||held<.09)return
  const ang=to?.angle??want;run={x:a.x,y:a.y,c:cos(ang),s:-sin(ang),len,q:0,soft:!!to?.o.surface,from:q};q.gone=2.2;hold=null;ox=q;free=.5
  a.mode='leap';emit('leap',q.x,q.y);place.fx('cloth',.7);note(6,.6,1.6);note(8,.35,1.8,.07)
 }
 function seek(want,from){
  let pick=null,best=.8
  const x=from.x,y=from.y,look=(o,ox,oy,w)=>{const d=hypot(ox-x,oy-y);if(d>345||d<60)return;const k=abs(atan2(y-oy,ox-x)-want)*w+d/4000;if(k<best){best=k;pick={o,d,angle:atan2(y-oy,ox-x)}}}
  for(const q of things)if(q!==from&&!q.gone&&q.kind!=='ice')look(q,q.x,q.y,.8)
  for(const q of [...ledges.map(p=>({surface:p,l:p.l,r:p.r,y:p.y})),...ribbons.filter(q=>!q.last)])look(q,clamp(x,q.l+36,q.r-36),q.y-HAND-20,1.1)
  return pick
 }
 function leap(dt){
  const r=run;r.q+=1180*dt;const q=min(r.q,r.len);a.x=clamp(r.x+r.c*q,54,W-54);a.y=r.y+r.s*q;a.vx=r.c*1180;a.vy=r.s*1180;a.air+=dt;if(abs(r.c)>.1)a.face=sign(r.c)
  if(a.holding&&a.pressed<.3){const t=target();if(t&&t!==r.from&&t.kind!=='ice'){take(t);return}}
  if(r.q<r.len)return
  const k=r.soft?.1:.3;run=null;Object.assign(a,{mode:'air',vx:r.c*1180*k,vy:r.soft?-60:min(-200,r.s*1180*k),cut:true,air:.2})
 }
 function ride(dt,dir){
  const f=curtain;held+=dt
  const out=(power,spin)=>{ox=f;free=.35;curtain=null;emit('burst',a.x,a.y-24);Object.assign(a,{mode:'air',air:power>500?-.2:0,cut:true,pressed:9,vy:-power,coyote:9,vx:clamp(a.vx*1.2,-RUN,RUN)});a.spin=spin&&abs(a.vx)>130?.0001:0;place.fx('cloth',.4)}
  if(!a.holding){out(465,true);return}
  a.vx+=(dir*235-a.vx)*(1-exp(-dt*6));a.vy+=(-LIFT-a.vy)*(1-exp(-dt*7));a.x+=(a.vx+f.vx)*dt;a.y+=a.vy*dt;place.side()
  if(a.x<f.l-9||a.x>f.r+9){out(430,true);return}
  if(a.y-30<f.t){note(8,.7);out(590,true)}
 }
 function swing(dt,dir){
  const p=line.a;line.q+=dt;line.length+=(line.goal-line.length)*(1-exp(-dt*7))
  if(!a.holding||line.q>4){
   ox=p;free=.55;line=a.line=null;Object.assign(a,{mode:'air',air:.2,cut:true,pressed:9});a.vx*=1.1;a.vy=a.vy*1.08-165
   const v=hypot(a.vx,a.vy);if(v>740){a.vx*=740/v;a.vy*=740/v}
   a.spin=a.vy<-150&&abs(a.vx)>210?.0001:0;place.fx('cloth',.45);return
  }
  a.vy+=G*.86*dt
  let x=a.x-p.x,y=a.y-HAND-p.y,d=hypot(x,y),nx=x/d,ny=y/d
  const along=a.vx*ny-a.vy*nx,lean=dir?dir*620:sign(along)*60;a.vx+=ny*lean*dt;a.vy-=nx*lean*dt
  const v=hypot(a.vx,a.vy);if(v>640){a.vx*=640/v;a.vy*=640/v}
  let X=a.x+a.vx*dt,Y=a.y+a.vy*dt;x=X-p.x;y=Y-HAND-p.y;d=hypot(x,y)
  if(d>line.length){nx=x/d;ny=y/d;const o=a.vx*nx+a.vy*ny;if(o>0){a.vx-=o*nx;a.vy-=o*ny}X=p.x+nx*line.length;Y=p.y+ny*line.length+HAND}
  if(y<18)a.vy+=900*dt
  a.x=clamp(X,54,W-54);a.y=Y;if(abs(a.vx)>60)a.face=sign(a.vx)
 }
 function after(b,dir){
  const {hint}=place
  if(a.home===0&&a.clock>1)hint('ribbon','Jump from the golden curl to ride the light.',6000)
  if(a.home===1)hint('hold',`Everything that helped is up here too. Hold ${b} in the air near it.`,6500)
  if(a.home===2)hint('hand','It has come to see how you are getting on. Hold on, and let go as it swings.',6000)
  if(a.home===3)hint('star',`Hold ${b} near a star, lean where you want its light, and let go.`,6000)
  if(a.home===4)hint('ice','Blue ice. You know this one.',4600)
  if(a.home===5)hint('swell','This one rises and falls. Jump from the top of it.',6000)
  if(a.home===6)hint('sway','They swing. Go over when the next one comes to meet you.',6000)
  if(a.home===7)hint('all','Seed, curtain, hand, star, ice. One after another.',6500)
  if(a.home===LAST&&!a.going)hint('sun','The sky is very light behind you.',5000)
  if(a.going>.2&&!a.arrived)hint('run','Jump again as you land on gold!',3200)
  if(a.arrived>7)hint('on','Bellweather Peak. The hut is just along the top.',6500)
  if(a.arrived>4&&a.mode==='ground'&&a.x<=62){place.onward();return true}
 }
 function look(){return Object.assign(a,{hold,held,line,curtain,beam:hold?.kind==='star'?beam:null,sun,edge,returning,aim:target()})}
 return {W,H,BEAT,ledges,walls,ribbons,curtains,things,camps:place.camps,lamps:place.lamps,paths:ledges,surface,look,press:place.press,release:place.release,target,enter:place.enter}
})()
