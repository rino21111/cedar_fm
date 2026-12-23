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
 const W=1920,H=5400,BEAT=.86,MOVE=.46,CATCH=78
 const wavy=(l,r,y,dip=5)=>[[l,y+5],[mix(l,r,.2),y-1],[mix(l,r,.45),y+dip*.4],[mix(l,r,.72),y-2],[r,y+5]]
 // Shoulders, knees and brows. They do not move, or have not yet.
 const ledges=[[-60,620,5150],[960,1230,4930],[1660,1990,4830],[1060,1330,4490],[180,450,4220],[870,1085,4215],[1450,1720,4200],[1150,1370,3750],[120,320,3240],[1480,1760,2790],[1330,1990,800]]
  .map(([l,r,y],i)=>walk(wavy(l,r,y),{ledge:i,y,ground:i===0}))
 const walls=[{l:-60,r:40,t:-400,b:H},{l:1880,r:1990,t:-400,b:H}]
 // Palms he can stand on. Middle x and height at each place they stop,
 // how many beats they wait, and the shoulder the arm comes from.
 const palms=[
  {w:180,at:[[800,5140],[800,4950]],every:2,root:[640,5360]},
  {w:170,at:[[1360,4900],[1530,4860]],every:2,root:[1450,5160]},
  {w:150,at:[[1010,3700],[1010,3580]],every:1,root:[1100,3860]},
  {w:150,at:[[800,3460],[800,3570]],every:1,root:[700,3780]},
  {w:150,at:[[590,3430],[590,3320]],every:1,root:[700,3780]},
  {w:150,at:[[1230,2360],[1230,2360]],every:2,root:[1700,2700]}
 ].slice(0,5).map((p,i)=>({...p,i,off:0,x:p.at[0][0],y:p.at[0][1],vx:0,vy:0,surface:null}))
 // Runes. A fist that goes up and down, or an arm that swings from `hub`.
 const runes=[
  {at:[[1490,4720],[1490,4500]],every:2,root:[1750,4980]},
  {hub:[790,4135],arm:250,swing:1,every:2,root:[790,4135],till:3},
  {at:[[470,3080],[470,2850]],every:2,root:[250,3380]},
  {hub:[850,2560],arm:260,swing:1,every:2,off:1.25,root:[850,2560]},
  {at:[[1290,2850],[1290,2620]],every:1,root:[1120,3100],till:5}
 ].map((p,i)=>({off:0,...p,i,x:0,y:0,vx:0,vy:0}))
 // Breath. Out for two beats, then in, or straight up out of a wide open mouth.
 const breaths=[
  {l:430,r:960,t:3980,b:4330,way:1,from:[330,4190]},
  {l:1090,r:1500,t:3950,b:4300,way:-1,from:[1590,4120]},
  {l:1480,r:1700,t:3640,b:4215,way:0,from:[1590,4200]}
 ].map((p,i)=>({...p,i,out:0}))
 const camps=[[170,5150,1],[1760,4830,-1],[1200,4490,-1],[300,4220,1],[1270,3750,-1],[1620,2790,-1],[1640,800,1]]
 const SUMMIT=6,LAST=5
 const paths=[...ledges]
 // The old one. Its shoulder is asleep under the last lantern but one.
 const old={l:890,r:1290,from:2830,to:880,y:2830,v:0,awake:0,done:0,surface:null,hands:[]}
 // What its other hand does on the way up: beat it starts on, side, height above the shoulder
 const SWEEPS=[[4,1,0],[7,-1,0],[10,1,1],[12,-1,0],[14,1,0],[17,-1,1],[18.5,1,0],[21,-1,0],[22.4,1,0]]
 const NOTES=[146.83,196,220,246.94,293.66,329.63,392,440,493.88,587.33,659.25]
 const note=(i,power,long,late)=>chime(NOTES[clamp(floor(i),0,NOTES.length-1)],power,long,late)
 let rune=null,held=0,last=-1,ox=null,stood=null
 for(const p of palms)p.surface=walk(wavy(p.x-p.w/2,p.x+p.w/2,p.y,3),{palm:p})
 old.surface=walk(wavy(old.l,old.r,old.y,3),{old:true})
 const lay=(s,l,r,y)=>{const c=wavy(l,r,y,3);s.path.forEach((p,i)=>{p[0]=c[i][0];p[1]=c[i][1]});s.l=l;s.r=r}
 const place=Climb.place({id:'sleepingstones',title:'The Sleeping Stones',W,H,paths,walls,camps,deep:430,button:'Jump, or hold in the air to hang on to a rune',
  memory:'The radio was only on low. The biggest of them stood up with us on its shoulder, looked at the dog for a while, and put us down on the ridge.',
  on:{scene:()=>window.SleepingstonesScene,look,reset,tick,air,lift,modes:{drift:cling},after,fall:()=>{rune=null},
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
  const q=beat(t)/m.every+m.off,k=floor(q),u=ease((q-k)*m.every*BEAT/MOVE)
  if(m.hub){
   const v=ease((q-k)/.62),s=m.swing*(k%2?mix(1,-1,v):mix(-1,1,v))
   return [m.hub[0]+sin(s)*m.arm,m.hub[1]+cos(s)*m.arm]
  }
  const n=m.at.length,p=m.at[((k%n)+n)%n],o=m.at[(((k+1)%n)+n)%n]
  return [mix(p[0],o[0],u),mix(p[1],o[1],u)]
 }
 function reset(fresh){
  rune=null;held=0;stood=null;last=floor(beat())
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
    lay(m.surface,x-m.w/2,x+m.w/2,y);m.surface.rise=abs(dy)+1
    if(a.on===m.surface&&a.mode==='ground')a.x+=dx
   }
  }
  // Off a hand that is going up, he goes up with it.
  if(a.mode==='ground')stood=a.on?.palm??null
  else{if(stood&&a.mode==='air'&&a.air<.02&&a.vy<-400){a.vy+=clamp(stood.vy*.55,-330,0);a.vx+=clamp(stood.vx*.7,-260,260)}stood=null}
  for(const b of breaths){
   const q=beat()%4;b.out=b.way?q<2?sin(q/2*PI):-.55*sin((q-2)/2*PI):q%2<1.25?sin(q%2/1.25*PI):0
  }
  if(!old.done&&(a.mode==='ground'&&a.on===old.surface||old.awake)&&a.mode!=='tug')rise(dt)
 }
 function rise(dt){
  if(!old.awake){emit('wake',(old.l+old.r)/2,old.y);place.fx('step',1);a.shake=.7;note(0,.9,3);old.t0=a.clock}
  old.awake+=dt
  const b=old.awake/BEAT,u=clamp((b-2)/24)
  // Up a little on every beat, the way anyone gets up
  const step=floor(max(0,b-2))+ease((b-floor(b))/.7),goal=mix(old.from,old.to,clamp((b<2?0:step)/24)),dy=goal-old.y
  old.v=dy/dt;old.y=goal;lay(old.surface,old.l,old.r,old.y);old.surface.rise=abs(dy)+1
  old.hands=[]
  for(const [at,side,high] of SWEEPS){
   const q=(b-at)/2.1;if(q<-.7||q>1)continue
   // It waits at the side for a moment, where he can see it, then comes across
   const go=clamp(q),x=side>0?mix(old.l-250,old.r+330,go):mix(old.r+250,old.l-330,go),y=old.y-(high?96:20)
   old.hands.push({x,y,side,high,q})
   if(q>0&&a.mode!=='tug'&&abs(a.x-x)<58&&(high?a.y-50<y+22&&a.y>y-26:a.y>y-26&&a.y-54<y+26)&&!(a.hurt>0)){
    a.hurt=.6;Object.assign(a,{mode:'air',on:null,vx:side*640,vy:-330,cut:true,air:.2,lock:.45});a.shake=.5;emit('swat',a.x,a.y-26,{side});place.fx('step',.8)
   }
  }
  a.hurt=max(0,(a.hurt||0)-dt)
  if(u>=1&&b>27){old.done=.001;emit('stood',(old.l+old.r)/2,old.y);note(6,.7,2);note(8,.6,2.4,.12);note(10,.5,3,.24)}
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
  if(a.home===LAST&&!old.awake)hint('old','There is somewhere to stand, down to the left. It is very large.',6000)
  if(old.awake>.3&&!old.done)hint('up','It is getting up!',2600)
  if(a.arrived>5)hint('on','There is a crack in the ridge, and the dark in it has stars.',6000)
  if(a.arrived>3&&a.mode==='ground'&&a.x>=1862){place.go('starhollow',170,7750,'right');return true}
 }
 function look(){return Object.assign(a,{rune,held,aim:target(),beat:beat(),old})}
 return {W,H,BEAT,ledges,walls,palms,runes,breaths,old,camps:place.camps,paths,surface,look,spot,press:place.press,release:place.release,target,enter:place.enter}
})()
