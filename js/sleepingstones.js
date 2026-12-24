/* The Sleeping Stones. A field of boulders above the clouds, and every one
   of them is somebody. The little radio in his pocket keeps time, and in
   their sleep they keep it too: hands lift, arms swing, chests fill.
   One button again: hold it in the air near a lit rune to hang on to
   whoever it belongs to, and let go while they are moving to be thrown.
   SleepingstonesScene draws all of it and never changes anything here. */
window.Sleepingstones=(()=>{
 'use strict'
 const {abs,min,max,sin,cos,hypot,floor,sign,exp,PI}=Math
 const {walk,chime,clamp,mix,ease,HAND,RUN}=Climb
 const W=1920,H=7100,BEAT=.86,MOVE=.46,CATCH=78
 const wavy=(l,r,y,dip=5)=>[[l,y+5],[mix(l,r,.2),y-1],[mix(l,r,.45),y+dip*.4],[mix(l,r,.72),y-2],[r,y+5]]
 // Shoulders, knees and brows. They do not move, or have not yet.
 const ledges=[[-60,620,6850],[960,1230,6630],[1660,1990,6530],[1060,1330,6190],[180,450,5920],[870,1085,5915],[1450,1720,5900],[1150,1370,3750],[120,320,3240],[1480,1760,2790],[1330,1990,800],
  [1150,1370,5450],[240,1000,5400],
  // A broken drum. Jump the gap on the upbeat or duck down into the hollow.
  [850,1250,4330],[1370,1674,4330],[1234,1386,4405]]
  .map(([l,r,y],i)=>walk(wavy(l,r,y),{ledge:i,y,ground:i===0}))
 const walls=[{l:-60,r:40,t:-400,b:H},{l:1880,r:1990,t:-400,b:H}]
 // Palms he can stand on. Middle x and height at each place they stop,
 // how many beats they wait, and the shoulder the arm comes from.
 const palms=[
  {w:190,at:[[754,6840],[866,6650]],every:2,root:[640,7060]},
  {w:170,at:[[1360,6600],[1530,6560]],every:2,root:[1450,6860]},
  // The last three hands fold inward, then part. Judge the gap while
  // riding one up and the next one swings into reach below the rune.
  {w:150,at:[[1050,3700],[985,3580]],every:2,root:[1100,3860]},
  {w:150,at:[[732,3460],[790,3570]],every:1,root:[700,3780]},
  {w:150,at:[[520,3430],[566,3320]],every:1,root:[700,3780]},
  // Three of them playing catch, and one more on its own. On its beat the hand goes up.
  {w:150,at:[[130,5350]],toss:1190,on:0,root:[-10,5590]},
  {w:150,at:[[370,4990]],toss:1190,on:2,root:[296,5262]},
  {w:150,at:[[610,4630]],toss:1190,on:0,root:[935,4425]},
  {w:150,at:[[1760,4240]],toss:1240,on:0,root:[1900,4500]},
  // Take off while the first hand lifts to reach the palm above the brow.
  // Late jumps land on the brow itself and can take the lower ferry.
  {w:176,at:[[1260,6480],[1100,6514]],every:2,root:[1010,6655]}
 ].map((p,i)=>({...p,i,off:0,x:p.at[0][0],y:p.at[0][1],vx:0,vy:0,surface:null}))
 // Runes. A fist that goes up and down, or an arm that swings from `hub`.
 const runes=[
  {at:[[1490,6420],[1490,6200]],every:2,root:[1750,6680]},
  {hub:[790,5835],arm:250,swing:1,every:2,root:[790,5835],till:3},
  {at:[[470,3080],[470,2850]],every:2,root:[250,3380]},
  {hub:[850,2560],arm:260,swing:1,every:2,off:1.25,root:[850,2560]},
  {at:[[1290,2850],[1290,2620]],every:1,root:[1120,3100],till:8},
  {hub:[1560,3600],arm:240,swing:1,every:2,root:[1560,3600],till:7}
 ].map((p,i)=>({off:0,...p,i,x:0,y:0,vx:0,vy:0}))
 // Breath. Out for two beats, then in, or straight up out of a wide open mouth.
 const breaths=[
  {l:430,r:960,t:5680,b:6030,way:1,from:[330,5890]},
  {l:1090,r:1500,t:5650,b:6000,way:-1,from:[1590,5820]},
  {l:1480,r:1700,t:5340,b:5915,way:0,from:[1590,5900]}
 ].map((p,i)=>({...p,i,out:0}))
 // Fists that drum on a stone in their sleep: where, the beat they come down on,
 // and how many beats until the next time. The first three go by like a wave.
 const fists=[[820,5400,0,4],[640,5400,1,4],[460,5400,2,4],[1020,4330,0,2],[1170,4330,1,2],[1440,4330,0,2],[1552,4330,1,2]]
  .map(([x,to,on,every],i)=>({i,x,to,on,every,y:to-150,down:0,root:[i<3?[820,640,460][i]:x,to-140]}))
 const FIST=48
 const camps=[[170,6850,1],[1760,6530,-1],[1200,6190,-1],[300,5920,1],[1270,5450,-1],[300,5400,-1],[905,4330,1],[1270,3750,-1],[1620,2790,-1],[1640,800,1]]
 const SUMMIT=9,LAST=8
 const paths=[...ledges]
 // The old one. Its shoulder is asleep under the last lantern but one.
 const old={l:890,r:1290,from:2830,to:880,y:2830,v:0,awake:0,done:0,surface:null,hands:[]}
 // Downbeat over the middle of the shoulder, direction, high or low.
 // Both palms meet on a zero. The last two come as a pair.
 const SWEEPS=[[5,1],[8,-1],[11,1,true],[13,0],[15,-1],[18,-1,true],[20,1],[22,0],[24,0]]
 const NOTES=[146.83,196,220,246.94,293.66,329.63,392,440,493.88,587.33,659.25]
 const note=(i,power,long,late)=>chime(NOTES[clamp(floor(i),0,NOTES.length-1)],power,long,late)
 let rune=null,held=0,last=-1,ox=null,stood=null
 for(const p of palms)p.surface=walk(wavy(p.x-p.w/2,p.x+p.w/2,p.y,3),{palm:p})
 old.surface=walk(wavy(old.l,old.r,old.y,3),{old:true})
 const lay=(s,l,r,y)=>{const c=wavy(l,r,y,3);s.path.forEach((p,i)=>{p[0]=c[i][0];p[1]=c[i][1]});s.l=l;s.r=r}
 const place=Climb.place({id:'sleepingstones',title:'The Sleeping Stones',W,H,paths,walls,camps,lamps:[6,8],deep:430,button:'Jump, or hold in the air to hang on to a rune',
  memory:'The radio was only on low. The biggest of them stood up with us on its shoulder, looked at the dog for a while, and put us down on the ridge.',
  on:{scene:()=>window.SleepingstonesScene,look,reset,tick,air,lift,modes:{drift:cling},after,fall:()=>{rune=null},
   // Keep the shoulder's upward momentum on takeoff, like the rising palms.
   takeoff:()=>a.on===old.surface?Climb.JUMP+clamp(-old.v,0,190):Climb.JUMP,
   walks:()=>[...palms.map(p=>p.surface),old.surface],
   eye:()=>old.awake&&!a.arrived?360:325,haste:()=>old.awake&&!a.arrived?8:5,
   describe:()=>a.home===SUMMIT?'It has sat down again.':old.awake?'Hold on.':'Up, quietly, in time.'}})
 const {a,surface,emit}=place
 Object.assign(a,{rim:'#ffcf9c',wind:1})
 const beat=(t=a.clock)=>t/BEAT
 // Where something that keeps time is at time t
 function spot(m,t){
  // Once he is past, that arm is let down and sleeps on.
  if(m.till<=a.home)return m.hub?[m.hub[0],m.hub[1]+m.arm]:m.at[0]
  if(m.toss){
   // It sinks for a beat, goes up all at once, and comes back down in its own time.
   const q=((beat(t)-m.on)%4+4)%4,[x,y]=m.at[0]
   return [x,y+(q>3?38*ease((q-3)/.8):q<.2?mix(38,-60,q/.2):q<1.4?-60*(1-ease((q-.2)/1.2)):0)]
  }
  const q=beat(t)/m.every+m.off,k=floor(q),u=ease((q-k)*m.every*BEAT/MOVE)
  if(m.hub){
   const v=ease((q-k)/.62),s=m.swing*(k%2?mix(1,-1,v):mix(-1,1,v))
   return [m.hub[0]+sin(s)*m.arm,m.hub[1]+cos(s)*m.arm]
  }
  const n=m.at.length,p=m.at[((k%n)+n)%n],o=m.at[(((k+1)%n)+n)%n]
  return [mix(p[0],o[0],u),mix(p[1],o[1],u)]
 }
 function reset(fresh){
  rune=ox=stood=null;held=a.hurt=0;last=floor(beat())
  Object.assign(old,{y:old.from,v:0,awake:0,done:0,hands:[]});lay(old.surface,old.l,old.r,old.y)
  if(a.home===SUMMIT)Object.assign(old,{y:old.to,awake:99,done:9}),lay(old.surface,old.l,old.r,old.y)
  for(const m of [...palms,...runes])[m.x,m.y]=spot(m,a.clock)
 }
 function target(){
  if(a.mode!=='air'&&a.mode!=='wall')return null
  let pick=null,near=CATCH
  for(const q of runes){
   if(q===ox&&a.air<.3||q.till<=a.home)continue
   const d=hypot(q.x-a.x,(q.y-(a.y-HAND))*.85);if(d<near){near=d;pick=q}
  }
  return pick
 }
 function tick(dt){
  const n=floor(beat())
  if(n!==last){
   last=n
   // The radio, and whatever is humming along with it
   note([0,2,1,2][n&3],.42,.7);if(!(n&1))note(4+(n>>1)%3,.16,1.2,.02)
   emit('beat',a.x,a.y,{n})
  }
  for(const m of [...palms,...runes]){
   const [x,y]=spot(m,a.clock),dx=x-m.x,dy=y-m.y
   m.vx=dx/dt;m.vy=dy/dt;m.x=x;m.y=y
   if(m.surface){
    if(m.toss)throws(m)
    // A hand that comes up past him in the air picks him up.
    if(a.mode==='air'&&dy<0&&abs(a.x-x)<m.w/2&&a.y<=y-dy+2&&a.y>y&&a.vy>-400){a.y=y-.5;a.vy=max(a.vy,30)}
    lay(m.surface,x-m.w/2,x+m.w/2,y);m.surface.rise=abs(dy)+1
    if(a.on===m.surface&&a.mode==='ground')a.x+=dx
   }
  }
  // Off a hand that is going up, he goes up with it.
  if(a.mode==='ground')stood=a.on?.palm??null
  else{if(stood&&a.mode==='air'&&a.air<.02&&a.vy<-400){a.vy+=clamp(stood.vy*.55,-330,0);a.vx+=clamp(stood.vx*.7,-260,260)}stood=null}
  a.hurt=max(0,(a.hurt||0)-dt)
  for(const f of fists)drum(f)
  for(const b of breaths){
   const q=beat()%4;b.out=b.way?q<2?sin(q/2*PI):-.55*sin((q-2)/2*PI):q%2<1.25?sin(q%2/1.25*PI):0
  }
  // A swat can send him all the way back to the launch ledge. Don't
  // leave him stranded there while the shoulder goes on without him.
  if(old.awake&&a.on===ledges[9]&&a.mode==='ground')place.fall()
  if(!old.done&&(a.mode==='ground'&&a.on===old.surface||old.awake)&&a.mode!=='tug')rise(dt)
 }
 // Up he goes, whether he stood there or jumped just as it moved.
 function throws(m){
  const q=((beat()-m.on)%4+4)%4
  if(q>.24)return
  if(!(a.mode==='ground'&&a.on===m.surface&&q>.1||stood===m&&a.mode==='air'&&a.air<.06&&a.vy<-400))return
  stood=null;Object.assign(a,{mode:'air',on:null,vy:-m.toss,air:.2,coyote:9,pressed:9,cut:true,spin:.0001,landed:9})
  emit('toss',a.x,a.y,{i:m.i});place.fx('cloth',.6);note(5+m.i%3*2,.8)
 }
 function drum(f){
  const q=(((beat()-f.on)%f.every)+f.every)%f.every,left=f.every-q,was=f.y,near=abs(f.x-a.x)<560&&abs(f.to-a.y)<420
  // Up, a little higher to warn him, and down
  f.warn=left<.6?1-left/.6:0
  f.y=f.to-(q<.4?0:q<.9?150*ease((q-.4)/.5):left<.12?172*left/.12:150+22*ease(f.warn*1.4))
  if(q<.4&&!f.down&&near){emit('drum',f.x,f.to,{i:f.i});place.fx('step',.7);note(0,.5,.5);a.shake=max(a.shake,.14)}
  f.down=q<.4?1:0
  const dx=a.x-f.x
  if(a.mode==='tug'||a.mode==='mantle'||abs(dx)>FIST+11||a.y-54>f.y||a.y<f.y-70||a.y>f.to+20)return
  if(f.y>was&&!(a.hurt>0)||f.down&&abs(dx)<FIST*.6&&!(a.hurt>0)){
   // Back the way he came
   const back=f.i<3?1:-1
   a.hurt=.6;Object.assign(a,{mode:'air',on:null,vx:back*430,vy:-300,cut:true,air:.2,lock:.4});a.shake=.5;emit('swat',a.x,a.y-26,{side:back});place.fx('step',.8)
  }else if(f.down)a.x=f.x+(dx<0?-1:1)*(FIST+11)
 }
 function rise(dt){
  if(!old.awake){
   emit('wake',(old.l+old.r)/2,old.y);place.fx('step',1);a.shake=.7;note(0,.9,3)
   // Pick up the radio's beat during the pause before it stands.
   old.awake=(a.clock-dt)%BEAT
  }
  old.awake+=dt
  const b=old.awake/BEAT,u=clamp((b-2)/24)
  // Up a little on every beat, the way anyone gets up
  const step=floor(max(0,b-2))+ease((b-floor(b))/.7),goal=mix(old.from,old.to,clamp((b<2?0:step)/24)),dy=goal-old.y
  old.v=dy/dt;old.y=goal;lay(old.surface,old.l,old.r,old.y);old.surface.rise=abs(dy)+1
  old.hands=[]
  for(const [at,dir,high] of SWEEPS){
   const q=b-at,mid=(old.l+old.r)/2
   if(q<-1.6||q>(dir?1.25:.55))continue
   if(dir)sweep(mid,q,dir,high,false)
   else{
    sweep(mid,q,1,false,true);sweep(mid,q,-1,false,true)
    if(q>=0&&q<dt/BEAT){emit('clap',mid,old.y-26);a.shake=max(a.shake,.21);place.fx('step',.8)}
   }
  }
  if(u>=1&&b>27){old.done=.001;emit('stood',(old.l+old.r)/2,old.y);note(6,.7,2);note(8,.6,2.4,.12);note(10,.5,3,.24)}
 }
 function sweep(mid,q,side,high,clap){
  // Draw back, sweep, then sink under the shoulder. A clap stops at
  // fingertip contact. The retreating palms can't swat him on landing.
  const wind=ease((q+1.6)/.56),back=clap?ease(q/.48):ease((q-.66)/.56)
  const reach=clap?65+min(.88,max(0,-q))*342+back*264:clamp(-q,-1,.88)*420
  const x=mid-side*(reach+100*(1-wind)),y=old.y-(high?110:26)+380*(1-wind+back)
  const live=q>=-.88&&q<=(clap?0:.66)
  old.hands.push({x,y,side,high,q,clap,live,wind})
  if(!live||a.hurt>0||abs(a.x-x)>72||a.y<y-28||a.y-54>y+28)return
  a.hurt=1;Object.assign(a,{mode:'air',on:null,vx:side*720,vy:-330,cut:true,air:.2,lock:.45});a.shake=.5;emit('swat',a.x,a.y-26,{side});place.fx('step',.8)
 }
 function lift(dt){
  const near=(b)=>a.x>b.l&&a.x<b.r&&a.y-27>b.t&&a.y-27<b.b
  for(const b of breaths)if(near(b)&&b.out){
   if(b.way){const v=b.way*b.out;a.vx=clamp(a.vx+v*1900*dt,-660,660)}
   else if(b.out>.1){a.vy+=(-690*b.out-a.vy)*(1-exp(-dt*7));a.cut=true;return true}
  }
  return false
 }
 function air(){
  if(!(a.holding&&a.air>.08))return false
  const q=target();if(!q)return false
  rune=q;held=0;Object.assign(a,{mode:'drift',spin:0,pressed:9,rx:a.x-q.x,ry:a.y-HAND-q.y})
  emit('catch',q.x,q.y,{i:q.i});place.fx('step',.4);note(5+q.i%3,.7)
  return true
 }
 function cling(dt,dir){
  const q=rune;held+=dt
  const k=exp(-dt*18);a.rx*=k;a.ry*=k
  const x=q.x+a.rx,y=q.y+HAND+a.ry
  a.vx=q.vx;a.vy=q.vy;a.x=clamp(x,54,W-54);a.y=y
  if(dir)a.face=dir
  if(a.holding)return
  ox=q;rune=null
  const throwUp=clamp(-q.vy,-120,760),far=abs(q.vx)
  Object.assign(a,{mode:'air',air:0,cut:true,pressed:9,vx:clamp(q.vx*1.05+dir*170,-720,720),vy:-440-max(0,throwUp)*(q.hub?1.15:.78)})
  a.spin=throwUp>240||far>330?.0001:0;emit('fling',a.x,a.y-30,{power:max(throwUp,far)});place.fx('cloth',.5)
  if(throwUp>240)note(7,.5)
 }
 function after(b){
  const {hint}=place
  if(a.home===0&&a.clock>1)hint('beat','The radio is on, down low. Something is keeping time with it.',6500)
  if(a.home===1)hint('rune',`Hold ${b} in the air near a rune to hang on.`,6000)
  if(a.mode==='drift'&&held>1)hint('fling','Let go while it is moving, and it throws you.',5200)
  if(a.home===3)hint('breath','They breathe out, and then in. Go with it.',5600)
  if(a.home===4)hint('drum','Some of them drum in their sleep. Go when the fist goes up.',6000)
  if(a.home===5)hint('toss','They are playing catch. Stand in a hand, and wait for the beat.',6000)
  if(a.home===LAST&&!old.awake)hint('old','There is somewhere to stand, down to the left. It is very large.',6000)
  if(old.awake>.3&&!old.done)hint('up','It is getting up!',2600)
  if(a.arrived>5)hint('on','There is a crack in the ridge, and the dark in it has stars.',6000)
  if(a.arrived>3&&a.mode==='ground'&&a.x>=1862){place.onward();return true}
 }
 function look(){return Object.assign(a,{rune,held,aim:target(),beat:beat(),old})}
 return {W,H,BEAT,ledges,walls,palms,runes,breaths,fists,old,camps:place.camps,lamps:place.lamps,paths,surface,look,spot,press:place.press,release:place.release,target,enter:place.enter}
})()
