/* The Weeping Stair. A gorge above Lantern Wood where the water has never
   made up its mind which way is down. One button again: hold it in the air
   inside a fall to be carried by it. Wells and hanging moons turn the tide,
   and the last well turns all of it at once.
   WeepingstairScene draws all of it and never changes anything here. */
window.Weepingstair=(()=>{
 'use strict'
 const {abs,min,max,hypot,floor,exp}=Math
 const {at,walk,chime,rush,clamp,mix,ease,RUN}=Climb
 const W=1920,H=3900,CARRY=350,SPOUT=570,PERIOD=2.2
 const wavy=(l,r,y,dip=6)=>[[l,y+5],[mix(l,r,.2),y-1],[mix(l,r,.45),y+dip*.4],[mix(l,r,.72),y-2],[r,y+6]]
 // Ground, islands and the rim. An island is only its upper edge.
 const floorway=walk([[-60,3650],[120,3660],[330,3664],[470,3672],[560,3702],[900,3712],[1340,3708],[1440,3676],[1600,3658],[1990,3640]],{ground:true})
 const islands=[[830,1250,3270],[1560,1790,2760],[690,990,2250],[510,900,1480],[1200,1480,1170],[890,1190,610],[1320,1990,330]].map(([l,r,y],i)=>walk(wavy(l,r,y),{island:i,y}))
 const paths=[floorway,...islands]
 const walls=[{l:-60,r:150,t:-400,b:3900},{l:1770,r:1990,t:350,b:3900}]
 // Which way each fall runs: always up, with the tide, against it, or on
 // its own time, one after the other. The last ones wait for the great well.
 const falls=[
  [600,730,3210,3706,'up'],[1360,1490,2710,3706,'tide'],[1080,1210,2210,2850,'ebb'],[480,590,1820,2330,'odd'],[320,430,1430,2170,'even'],
  [1010,1120,1130,1570,'great'],[1330,1440,560,860,'great'],[960,1120,190,430,'great']
 ].map(([l,r,t,b,kind],i)=>({l,r,t,b,kind,i,x:(l+r)/2,flow:1,want:1,left:9,turned:9}))
 const wells=[[1140,1],[830,4]].map(([x,n],i)=>({x,y:at(islands[n-1],x),i,on:islands[n-1],hit:9,near:false,great:i===1}))
 const moons=[[1262,2690]].map(([x,y],i)=>({x,y,i,hit:9}))
 // Stones that let go of the ground once somebody trusts them
 const stones=[[1570,1690,1190,790],[715,835,640,370]].map(([l,r,from,to],i)=>{
  const s={l,r,from,to,y:from,i,held:0,v:0};s.surface=walk(wavy(l,r,from,3),{stone:s});return s
 })
 const camps=[[170,3660,1],[920,3270,1],[1680,2760,-1],[780,2250,-1],[590,1480,1],[1560,330,1]]
 const SUMMIT=5,LAST=4,LAKE=425
 const NOTES=[220,277.18,329.63,369.99,440,554.37,659.25,739.99,880,1108.73,1318.5]
 const note=(i,power,long,late)=>chime(NOTES[clamp(floor(i),0,NOTES.length-1)],power,long,late)
 let tide=1,cool=0,fall=null,ride=0,flood=null,since=0,surge=0
 const place=Climb.place({id:'weepingstair',title:'The Weeping Stair',W,H,paths,walls,camps,button:'Jump, or hold in the air inside a fall to ride it',
  memory:'The last well turned the whole gorge over. We went up with the river, and at the top there was a lake with the moon in it.',
  on:{scene:()=>window.WeepingstairScene,look,reset,tick,air,lift,modes:{ride:carry},after,fall:()=>{fall=null},
   walks:()=>stones.map(s=>s.surface),
   eye:()=>flood!=null&&!a.arrived?300:325,haste:()=>a.mode==='ride'?6.5:5,
   describe:()=>a.home===SUMMIT?'The lake is level with the rim.':flood!=null?'Up. The water is coming too.':'Up, by whichever fall is going there.'}})
 const {a,surface,emit}=place
 Object.assign(a,{rim:'#c4e6ff',wind:.6})
 const inside=(f,m=5)=>a.x>f.l-m&&a.x<f.r+m&&a.y-30>f.t&&a.y-30<f.b+20
 function wish(f){
  if(f.kind==='up')return -1
  if(f.kind==='great')return flood!=null?-1:1
  if(flood!=null)return -1
  if(f.kind==='tide')return tide
  if(f.kind==='ebb')return -tide
  return (floor(a.clock/PERIOD)%2===0)===(f.kind==='odd')?-1:1
 }
 function reset(fresh){
  fall=null;flood=null;since=surge=cool=0
  tide=[1,1,-1,1,1,1][a.home]
  if(a.home===SUMMIT){flood=LAKE;since=60}
  for(const w of wells){w.near=true;if(fresh)w.hit=9}
  for(const s of stones){s.y=s.from;s.held=s.v=0;lay(s)}
  for(const f of falls){f.want=wish(f);if(fresh)f.flow=f.want}
 }
 function lay(s){const c=wavy(s.l,s.r,s.y,3);s.surface.path.forEach((p,i)=>{p[1]=c[i][1]})}
 function turn(x,y,great){
  tide=-tide;cool=.7
  emit('tide',x,y,{great,up:tide<0})
  for(const [i,n] of (tide<0?[2,4,6,8]:[8,6,4,3]).entries())note(n,.7,1.5,i*.085)
  place.fx('cloth',.4)
 }
 function tick(dt){
  cool=max(0,cool-dt)
  for(const w of wells){
   w.hit+=dt
   const here=a.mode==='ground'&&a.on===w.on&&abs(a.x-w.x)<30
   if(here&&!w.near&&!cool){
    if(!w.great){w.hit=0;turn(w.x,w.y)}
    else if(flood==null){w.hit=0;tide=1;turn(w.x,w.y,true);flood=2230;since=0}
   }
   w.near=here
  }
  for(const m of moons){
   m.hit+=dt
   if(!cool&&m.hit>1&&a.mode!=='ground'&&a.mode!=='tug'&&hypot(a.x-m.x,a.y-30-m.y)<68){m.hit=0;turn(m.x,m.y)}
  }
  for(const f of falls){
   const w=wish(f);f.turned+=dt
   if(w!==f.want){f.want=w;f.turned=0;emit('turn',f.x,w<0?f.b:f.t,{f})}
   f.flow+=clamp(w-f.flow,-dt*6,dt*6)
   f.left=f.kind==='odd'||f.kind==='even'?PERIOD-a.clock%PERIOD:9
  }
  for(const s of stones){
   if(a.on===s.surface&&!s.held){s.held=.001;emit('lift',(s.l+s.r)/2,s.y,{s});note(3+s.i*2,.7)}
   if(!s.held)continue
   s.held+=dt;const go=clamp((s.held-.12)*3)*clamp((s.y-s.to)/40,.08,1)
   s.v=s.y>s.to?205*go:0;s.y=max(s.to,s.y-s.v*dt);lay(s)
  }
  if(flood!=null){
   since+=dt
   const gap=flood-a.y,pace=since<.9?0:a.arrived?210:gap<150?88:gap>520?240:134
   surge+=(pace-surge)*(1-exp(-dt*2.5));flood=max(LAKE,flood-surge*dt)
   if(!a.arrived&&a.mode!=='tug'&&a.y-26>flood){emit('swept',a.x,flood);place.fall()}
  }
 }
 // Falling water leans on him. He need not hold on to feel it.
 function lift(dt){
  const f=falls.find(f=>f.flow>.2&&inside(f,-4))
  if(f&&a.vy<430)a.vy+=760*f.flow*dt
  return false
 }
 function air(){
  if(!(a.holding&&a.air>.1&&a.vy>-430))return false
  const f=falls.find(f=>f.flow<-.1&&inside(f))
  if(!f)return false
  fall=f;ride=0;Object.assign(a,{mode:'ride',spin:0,pressed:9})
  emit('catch',a.x,a.y-30,{f});place.fx('cloth',.45);note(f.i,.8)
  return true
 }
 function out(power,spin){
  emit('burst',a.x,a.y-24,{f:fall,power})
  Object.assign(a,{mode:'air',air:power>500?-.2:0,cut:true,pressed:9,vy:-power,coyote:9})
  a.spin=spin&&abs(a.vx)>130?.0001:0;fall=null
  place.fx('cloth',.4)
 }
 function carry(dt,dir){
  const f=fall,up=f.flow<0
  ride+=dt
  if(!a.holding){a.vx=clamp(a.vx*1.15,-RUN,RUN);out(up?465:350,up);return}
  a.vx+=(dir*235-a.vx)*(1-exp(-dt*6));a.vy+=(f.flow*(up?CARRY:290)-a.vy)*(1-exp(-dt*7))
  a.x+=a.vx*dt;a.y+=a.vy*dt
  place.side()
  if(a.x<f.l-9||a.x>f.r+9){a.vx=clamp(a.vx*1.2,-RUN,RUN);out(up?430:200,up);return}
  if(a.y-30<f.t){a.vx=clamp(a.vx*1.2,-RUN,RUN);note(f.i+3,.7);out(f.i===7?760:SPOUT,true);return}
  if(a.y-30>f.b){fall=null;Object.assign(a,{mode:'air',air:0,cut:true,coyote:9});return}
  if(!up){const g=place.below(a.x,a.y-a.vy*dt,a.x,a.y);if(g){fall=null;place.land(g)}}
 }
 function after(b,dir){
  const {hint}=place
  // Closest water, and the note it makes: brighter going up than coming down
  let near=0,high=0
  for(const f of falls){
   const d=hypot(max(0,abs(a.x-f.x)-50),max(0,f.t-a.y,a.y-30-f.b)*.8),n=clamp(1-d/520)**2*abs(f.flow)
   if(n>near){near=n;high=f.flow<0?1:0}
  }
  if(flood!=null)near=max(near,a.arrived?.12:clamp(1.1-(flood-a.y)/700))
  rush(near*(fall?.5:.34),(fall?700:1100)+high*1300)
  if(a.home===0&&a.x>380)hint('ride',`Jump into the water, and keep holding ${b}.`,6000)
  if(a.mode==='ride'&&ride>.5&&a.home===0)hint('leap','Lean out of it, or let go, to leap.')
  if(a.home===1&&a.clock>1)hint('well','The well has the moon in it. Step in.',6000)
  if(a.home===2)hint('moon','Through the hanging moon. It turns the tide.',6000)
  if(a.home===3)hint('turns','These two take turns.',5000)
  if(a.home===LAST&&flood==null)hint('great','The oldest well. Everything above it is waiting.',6000)
  if(flood!=null&&since<2&&!a.arrived)hint('flood','The river is coming up. Go!',2600)
  if(a.arrived>5)hint('on','Past the rim there is a field of boulders, and somebody snoring.',6000)
  if(a.arrived>3&&a.mode==='ground'&&dir>0&&a.x>=1812){place.go('sleepingstones',170,5150,'right');return true}
 }
 function look(){return Object.assign(a,{fall,ride,tide,flood,since,surge})}
 return {W,H,floorway,islands,walls,falls,wells,moons,stones,camps:place.camps,paths,LAKE,PERIOD,surface,look,press:place.press,release:place.release,enter:place.enter}
})()
