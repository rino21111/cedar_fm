/* The Weeping Stair. A gorge above Lantern Wood where the water has never
   made up its mind which way is down. One button again: hold it in the air
   inside a fall to be carried by it. Wells and hanging moons turn the tide,
   and the last well turns all of it at once.
   WeepingstairScene draws all of it and never changes anything here. */
window.Weepingstair=(()=>{
 'use strict'
 const {abs,min,max,hypot,floor,exp}=Math
 const {at,walk,chime,rush,clamp,mix,ease,RUN}=Climb
 const W=1920,H=6500,CARRY=350,SPOUT=570,PERIOD=2.2,CURRENT=380,HOP=540
 const wavy=(l,r,y,dip=6)=>[[l,y+5],[mix(l,r,.2),y-1],[mix(l,r,.45),y+dip*.4],[mix(l,r,.72),y-2],[r,y+6]]
 // Ground, islands and the rim. An island is only its upper edge.
 const floorway=walk([[-60,6250],[120,6260],[330,6264],[470,6272],[560,6302],[900,6312],[1340,6308],[1440,6276],[1600,6258],[1990,6240]],{ground:true})
 const islands=[
  [830,1250,5870],[1560,1790,5360],[690,990,4850],
  [510,900,4080],[1580,1790,3990],[470,800,3640],[520,760,2640],[1260,1500,2560],
  [510,900,1480],[1200,1480,1170],[890,1190,610],[1320,1990,330]
 ].map(([l,r,y],i)=>walk(wavy(l,r,y),{island:i,y}))
 const paths=[floorway,...islands]
 const walls=[{l:-60,r:150,t:-400,b:H},{l:1770,r:1990,t:350,b:H}]
 // Which way each fall runs: always up, with the tide, against it, or on
 // its own time, one after the other. The last ones wait for the great well.
 const falls=[
  [600,730,5810,6306,'up'],[1360,1490,5310,6306,'tide'],[1080,1210,4810,5450,'ebb'],[480,590,4420,4930,'odd'],[320,430,4030,4770,'even'],
  [1400,1500,3700,3890,'tide'],[180,440,2600,3600,'up'],
  // A short hop, a deep catch and a longer ride before the final turn.
  [1060,1160,2200,2440,'tide'],[819,929,2050,2390,'ebb'],[520,632,1675,2230,'tide'],[286,400,1430,1840,'ebb'],
  [1010,1120,1130,1570,'great'],[1330,1440,560,860,'great'],[960,1120,190,430,'great'],
  // The small spring feeds the first jump. The high one lets you peel off
  // the broad fall and try a rising stone before the flood comes.
  [364,468,6080,6270,'up'],[546,646,3010,3370,'up']
 ].map(([l,r,t,b,kind],i)=>({l,r,t,b,kind,i,x:(l+r)/2,flow:1,want:1,left:9,turned:9}))
 const BROAD=falls[6],CREST=falls[13],SPRING=falls[14]
 // Water that never fell at all. It lies on its side in the air and runs to
 // the right, or whichever way the tide says, or changes its mind.
 const rivers=[[970,1480,3975,'east'],[850,1390,3640,'tide'],[830,1190,2570,'odd']].map(([l,r,y,kind],i)=>({l,r,y,t:y-50,b:y+50,kind,i,x:(l+r)/2,flow:1,want:1,left:9,turned:9}))
 const waters=[...falls,...rivers]
 // What is in the way: stones the rivers run round, and the ones that
 // come down the broad fall while everything else in it is going up
 const rocks=[[1235,3985,24],[1015,2580,24]].map(([x,y,r],i)=>({x,y,r,i,power:1}))
 const LANES=[[-78,28],[42,25],[92,24],[-20,30],[-96,23],[62,28]]
 const boulders=LANES.map(([o,r],i)=>({x:BROAD.x+o,o,y:BROAD.t,r,i,power:0}))
 const wells=[[1140,0],[1690,4],[830,8]].map(([x,n],i)=>({x,y:at(islands[n],x),i,on:islands[n],hit:9,near:false,great:n===8}))
 const moons=[[1262,5290],[1050,3662],[993,2118],[723,1972],[465,1595]].map(([x,y],i)=>({x,y,i,hit:9}))
 // Stones that let go of the ground once somebody trusts them
 const stones=[[1570,1690,1190,790],[715,835,640,370],[761,881,3035,2715]].map(([l,r,from,to],i)=>{
  const s={l,r,from,to,y:from,i,held:0,v:0};s.surface=walk(wavy(l,r,from,3),{stone:s});return s
 })
 const camps=[[170,6260,1],[920,5870,1],[1680,5360,-1],[780,4850,-1],[590,4080,1],[640,3640,-1],[590,2640,1],[1420,2560,-1],[590,1480,1],[1560,330,1]]
 // The tide each lantern expects to find
 const TIDES=[1,1,-1,1,1,-1,-1,-1,1,1]
 const SUMMIT=9,LAST=8,LAKE=425
 const NOTES=[220,277.18,329.63,369.99,440,554.37,659.25,739.99,880,1108.73,1318.5]
 const note=(i,power,long,late)=>chime(NOTES[clamp(floor(i),0,NOTES.length-1)],power,long,late)
 let tide=1,cool=0,fall=null,river=null,stun=0,ride=0,flood=null,since=0,surge=0
 // Leave sky above the rim for the last jet to throw him into.
 const place=Climb.place({id:'weepingstair',title:'The Weeping Stair',W,H,sky:128,paths,walls,camps,lamps:[4,8],button:'Jump, or hold in the air inside a fall to ride it',
  memory:'The last well turned the whole gorge over. We went up with the river, and at the top there was a lake with the moon in it.',
  on:{scene:()=>window.WeepingstairScene,look,reset,tick,air,lift,modes:{ride:carry,drift},after,fall:()=>{fall=river=null},
   walks:()=>stones.map(s=>s.surface),
   eye:()=>flood!=null&&!a.arrived?300:325,haste:()=>a.mode==='ride'||a.mode==='drift'?6.5:5,
   describe:()=>a.home===SUMMIT?'The lake is level with the rim.':flood!=null?'Up. The water is coming too.':'Up, by whichever fall is going there.'}})
 const {a,surface,emit}=place
 Object.assign(a,{rim:'#c4e6ff',wind:.6})
 const inside=(f,m=5)=>a.x>f.l-m&&a.x<f.r+m&&a.y-30>f.t&&a.y-30<f.b+20
 const afloat=(f,m=6)=>a.x>f.l-m&&a.x<f.r+m&&abs(a.y-30-f.y)<56
 function wish(f){
  if(f.kind==='up')return -1
  if(f.kind==='east')return 1
  if(f.kind==='great')return flood!=null?-1:1
  if(flood!=null)return -1
  if(f.kind==='tide')return tide
  if(f.kind==='ebb')return -tide
  return (floor(a.clock/PERIOD)%2===0)===(f.kind==='odd')?-1:1
 }
 function reset(fresh){
  fall=river=null;flood=null;since=surge=cool=stun=0
  tide=TIDES[a.home]
  if(a.home===SUMMIT){flood=LAKE;since=60}
  for(const w of wells){w.near=true;if(fresh)w.hit=9}
  for(const s of stones){s.y=s.from;s.held=s.v=0;lay(s)}
  for(const f of waters){f.want=wish(f);if(fresh)f.flow=f.want}
  roll()
 }
 // The stones in the broad fall are only ever a matter of what time it is
 function roll(){
  const tall=BROAD.b-BROAD.t
  for(const b of boulders){
   const u=(a.clock*.115+b.i*(1/LANES.length))%1
   b.y=BROAD.t+u*tall;b.x=BROAD.x+b.o+Math.sin(a.clock*.9+b.i*2)*10
   b.power=clamp(u*14)*clamp((1-u)*6)
  }
 }
 function lay(s){const c=wavy(s.l,s.r,s.y,3);s.surface.path.forEach((p,i)=>{p[1]=c[i][1]})}
 function turn(x,y,great){
  tide=-tide;cool=.7
  emit('tide',x,y,{great,up:tide<0})
  for(const [i,n] of (tide<0?[2,4,6,8]:[8,6,4,3]).entries())note(n,.7,1.5,i*.085)
  place.fx('cloth',.4)
 }
 function tick(dt){
  cool=max(0,cool-dt);stun=max(0,stun-dt);roll()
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
  for(const f of waters){
   const w=wish(f);f.turned+=dt
   if(w!==f.want){f.want=w;f.turned=0;if(f.y==null)emit('turn',f.x,w<0?f.b:f.t,{f})}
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
  if(stun||!(a.holding&&a.air>.1&&a.vy>-430))return false
  const f=falls.find(f=>f.flow<-.1&&inside(f))
  if(!f){
   const r=rivers.find(r=>abs(r.flow)>.1&&afloat(r));if(!r)return false
   river=r;ride=0;Object.assign(a,{mode:'drift',spin:0,pressed:9})
   emit('catch',a.x,a.y-30,{f:r});place.fx('cloth',.45);note(4+r.i,.8)
   return true
  }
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
  if(knock(f===BROAD?boulders:rocks))return
  if(a.x<f.l-9||a.x>f.r+9){a.vx=clamp(a.vx*1.2,-RUN,RUN);out(up?430:200,up);return}
  if(a.y-30<f.t){a.vx=clamp(a.vx*1.2,-RUN,RUN);note(f.i+3,.7);out(f===CREST?760:SPOUT,true);return}
  if(a.y-30>f.b){fall=null;Object.assign(a,{mode:'air',air:0,cut:true,coyote:9});return}
  if(!up){const g=place.below(a.x,a.y-a.vy*dt,a.x,a.y);if(g){fall=null;place.land(g)}}
 }
 // Carried along instead of up. He lets go to hop, and holds on to drop back in.
 function drift(dt,dir){
  const r=river
  ride+=dt
  a.vx+=(r.flow*CURRENT+dir*60-a.vx)*(1-exp(-dt*7));a.vy+=((r.y+30-a.y)*7+Math.sin(a.clock*5)*16-a.vy)*(1-exp(-dt*9))
  if(!a.holding){river=null;skip(HOP);return}
  a.x+=a.vx*dt;a.y+=a.vy*dt
  if(place.side()){river=null;skip(200);return}
  if(knock(rocks))return
  if(a.x<r.l-8||a.x>r.r+8){a.vx=(a.x<r.x?-1:1)*400;note(7+r.i,.7);river=null;skip(480)}
 }
 function skip(power){
  emit('burst',a.x,a.y-24,{f:null,power:power*.8})
  Object.assign(a,{mode:'air',air:power===HOP?0:-.12,cut:true,kicked:true,pressed:9,vy:-power,coyote:9,spin:power===HOP?.0001:0})
  place.fx('cloth',.4)
 }
 // A stone does not mind who he is. It has him out of the water.
 function knock(list){
  const b=list.find(b=>b.power>.5&&hypot(a.x-b.x,a.y-30-b.y)<b.r+15);if(!b)return false
  emit('knock',(a.x+b.x)/2,(a.y-30+b.y)/2,{b})
  fall=river=null;stun=.42;a.shake=.5
  Object.assign(a,{mode:'air',air:0,cut:true,pressed:9,coyote:9,spin:0,vx:(a.x<b.x?-1:1)*150,vy:-90})
  place.fx('step',.8);note(0,.8,.7)
  return true
 }
 function after(b,dir){
  const {hint}=place
  // Closest water, and the note it makes: brighter going up than coming down
  let near=0,high=0
  for(const f of waters){
   const d=hypot(max(0,abs(a.x-f.x)-(f.r-f.l)/2),max(0,f.t-a.y,a.y-30-f.b)*.8),n=clamp(1-d/520)**2*abs(f.flow)
   if(n>near){near=n;high=f.y==null&&f.flow<0?1:.4}
  }
  if(flood!=null)near=max(near,a.arrived?.12:clamp(1.1-(flood-a.y)/700))
  rush(near*(fall||river?.5:.34),(fall||river?700:1100)+high*1300)
  if(a.home===0&&a.x>SPRING.l-136)hint('ride',`Jump into the water, and keep holding ${b}.`,6000)
  if(a.mode==='ride'&&ride>.5&&a.home===0)hint('leap','Lean out of it, or let go, to leap.')
  if(a.home===1&&a.clock>1)hint('well','The well has the moon in it. Step in.',6000)
  if(a.home===2)hint('moon','Through the hanging moon. It turns the tide.',6000)
  if(a.home===3)hint('turns','These two take turns.',5000)
  if(a.home===4&&a.clock>1)hint('river',`Some rivers up here lie on their sides. Hold ${b} inside one.`,6000)
  if(a.mode==='drift'&&a.home===4)hint('hop',`Let go to hop the stone, then hold ${b} again.`,5000)
  if(a.home===4&&tide<0)hint('over','That moon would turn the river round. Hop over it.',5200)
  if(a.home===5)hint('broad','Stones come down this one. Lean round them.',6000)
  if(a.home===6)hint('mind','This river keeps changing its mind. Wait for it.',5200)
  if(a.home===7)hint('peal','Four falls and three moons, one after another. Ring them all.',6500)
  if(a.home===LAST&&flood==null)hint('great','The oldest well. Everything above it is waiting.',6000)
  if(flood!=null&&since<2&&!a.arrived)hint('flood','The river is coming up. Go!',2600)
  if(a.arrived>5)hint('on','Past the rim there is a field of boulders, and somebody snoring.',6000)
  if(a.arrived>3&&a.mode==='ground'&&dir>0&&a.x>=1812){place.go('sleepingstones',170,6850,'right');return true}
 }
 function look(){return Object.assign(a,{fall,river,stun,ride,tide,flood,since,surge})}
 return {W,H,floorway,islands,walls,falls,rivers,rocks,boulders,wells,moons,stones,camps:place.camps,lamps:place.lamps,paths,LAKE,PERIOD,surface,look,press:place.press,release:place.release,enter:place.enter}
})()
