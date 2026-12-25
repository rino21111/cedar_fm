/* Off the end of the porch, seen from the side. Metres out from the
   fingertips (x) and above the boards (y). The hill, the trees and every
   place a plane can come down are measured here and painted elsewhere. */
window.ValleyFlight=(()=>{
 'use strict'
 const {sin,cos,exp,abs,min,max,hypot,atan2,sqrt,PI}=Math
 const clamp=(n,a=0,b=1)=>min(b,max(a,n)),mix=(a,b,t)=>a+(b-a)*t
 const ease=t=>{t=clamp(t);return t*t*(3-2*t)}
 const G=9.81,shore=93,water=-24,end=342
 // The boards run out just past the hand. Beyond them the hill drops
 // through the cedars to a meadow, and the meadow to the beach.
 const porch=2.6
 const mound=(x,l,r,h)=>x<=l||x>=r?0:h*min(1,1.7*sin(PI*(x-l)/(r-l))**.8)
 function land(x){
  if(x<shore)return max(water,-9.2-.2*x,-17.2-.1285*(x-40))-.35*sin(x*.31)*clamp(x/9)*clamp((shore-x)/14)
  if(x<140)return water+mound(x,126,138,1.7)*(.85+.3*sin(x*1.3)+.12*sin(x*3.1))
  if(x<206)return water+mound(x,168,200,8.6)+.25*sin(x*.9)*clamp((x-169)/4)*clamp((198-x)/4)
  if(x<316)return water
  return water+min(13,(x-316)*.3+6*ease((x-330)/9))
 }
 const ground=x=>max(water,land(x))
 const wet=x=>x>=shore&&land(x)<=water+.001
 // Close stands on the hill thin out over the clearing at the bend in the
 // path, then again above the meadow. The islands carry a few of their own.
 let seed=93
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const trees=[]
 function plant(x,h){
  trees.push({x,h,r:h*.22,base:ground(x)-.25,top:ground(x)-.25+h,i:Math.floor(rand()*7),front:rand()<.4})
 }
 for(let x=4.6;x<23;x+=1.45)plant(x+rand()*.8,4.6+rand()*1.6)
 for(let x=32;x<42;x+=1.6)plant(x+rand()*.8,4.5+rand()*1.7)
 for(const [x,h] of [[52,5.6],[53.7,4.4],[69.5,4.2],[71,5.4],[82,4.1],
  [172,3.6],[174.5,4.7],[177,5.6],[179,5],[181.5,6],[186,5.4],[188.5,4.4],[194.5,3.9],
  [322,4],[325,4.8],[328,5.6],[331,5.2]])plant(x,h)
 // Sunlit ground kicks off plumes of warm air: the bend in the path, the
 // meadow, the fire on the beach, bare rock and the open end of the island.
 const columns=[
  {x:27,length:7.4},{x:61,length:8.2},{x:89,length:7},{x:132,length:8.2},{x:193,length:8.6}
 ]
 // ---- places to come down, apart from the hill and the lake
 const track={l:197.4,r:334,y:water+5.4,roof:water+8.1,gap:41,speed:9.5,cars:4,car:6.4}
 track.long=track.cars*track.car
 // Nose of the train as it crosses, or null while it is in a tunnel
 function train(clock){
  const x=track.l+(((clock%track.gap)+track.gap)%track.gap)*track.speed
  return x>track.r+track.long?null:x
 }
 const boat=clock=>113+6.5*sin(clock*.11)
 const spots=[
  {id:'nest',l:46.6,r:49,top:()=>-9.4},
  {id:'pier',l:94,r:104,top:()=>water+1.3},
  {id:'boat',l:-2.7,r:2.5,top:()=>water+.9,at:boat},
  {id:'train',l:-track.long,r:0,top:()=>track.roof,at:train}
 ]
 // What each landing is called in the result line and the journal
 const places={trees:'Cedars',nest:'Osprey nest',meadow:'Meadow',pier:'Pier',boat:'Sailboat',water:'Lake',
  rock:'Seal rock',island:'Island',train:'Train',farshore:'Far shore'}
 function breeze(s){
  const t=s.elapsed||0,weather=window.ValleyDay.at(s)
  const phase=t*.47+s.day*2.2
  const gust=.22+1.8*weather.wind
  const sun=clamp(weather.daylight*(1-weather.rain*.86)*(1-.7*weather.fog))
  return {along:gust*(.27+1.14*sin(phase)+.42*sin(phase*.63))*.8,
   across:gust*(.83*cos(.61*phase)+.23*sin(phase*1.4)),
   sun,phase,strength:weather.wind,clock:t}
 }
 // Folds set the cruising speed, how far a metre of height goes, how
 // tightly the plane loops and how hard it is to roll.
 function begin(f){
  const m=f.wing,crooked=abs(f.bank)
  f.valley=true;f.drive=null;f.w=0;f.z=0
  f.flow={...f.wind,up:0}
  f.pilot={nose:0,trim:0,visited:0,
   cruise:4.15+.26*m.speed,
   reach:(1.78+.155*m.glide)*(1-.3*crooked)*(1-.42*f.rough),
   pull:clamp(.72+.045*m.stunt-.1*m.broad,.6,1.2),
   steady:.55*f.level}
  f.speed=hypot(f.u,f.v);f.path=atan2(f.v,f.u);f.turned=0
  f.loops=f.rolls=f.rollSides=f.lifted=f.cores=f.turnTime=f.buffet=f.geese=f.skim=0
  f.rising=0;f.piloted=false;f.stalling=false
  return f
 }
 // Up is up. The finger, the arrow and the nose all move the same way.
 function steer(f,nose){f.pilot.nose=clamp(nose,-1,1)}
 // A double tap loads the winglets. Wide, heavy wings have more inertia,
 // and raising the tips favours levelling out over a roll.
 function flick(f,side){
  const p=f.pilot
  if(!side||!p||p.snap||f.hit)return false
  side=Math.sign(side)
  const m=f.wing
  const agility=(.87+.067*(m.stunt-4)+.014*(18-m.span)-.08*m.broad)*
   (1-.22*f.tips)*(1-.35*f.rough)/m.weight**.35
  const flow=f.stalling?0:clamp((f.speed/p.cruise-.34)*1.78,0,1.32)
  const drive=agility*flow,full=drive>=.69
  p.bankOnly=full?0:f.t
  p.snap={start:f.t,side,full,arc:full?2*PI:min(2.2,2.6*drive),duration:full?.62-.2*clamp((drive-.69)/.87):.55}
  f.piloted=true
  return true
 }
 function thermal(f,dt){
  let sum=0
  columns.forEach((c,i)=>{
   const dx=(f.x-c.x)/c.length
   if(abs(dx)>2.6)return
   const k=exp(-dx*dx*1.6)*clamp((5-f.y)/7)
   sum+=k
   // Passing through is not catching it. Gain some height in the warm air.
   if(k<.5||f.pilot.visited&(1<<i))return
   if(f.pilot.core!==i){f.pilot.core=i;f.pilot.floor=f.y}
   f.pilot.floor=min(f.pilot.floor,f.y)
   if(f.y-f.pilot.floor>1.4){f.pilot.visited|=1<<i;f.cores++;f.lastCore=f.t}
  })
  return sum
 }
 /* Geese come up from behind over the meadow and hold a steady line across
    the lake. The air behind each wing goes up, as it does for each other.
    Only a quick plane can stay there. */
 const pace=6.1
 function flock(f,dt){
  if(f.wind.geese===false)return 0
  let q=f.flock
  if(!q){
   if(f.x<56||f.x>70)return 0
   q=f.flock={x:f.x-15,y:max(ground(f.x)+7,f.y+1.6),t:0,near:0}
  }
  q.t+=dt
  const lead=q.x-f.x
  q.vx??=9.5
  q.vx+=((lead<5&&!q.led?9.5:pace)-q.vx)*min(1,dt*1.8)
  if(lead>=5)q.led=true
  q.x+=q.vx*dt
  const line=q.x>292?water+14+(q.x-292)*.5:water+13+2.2*sin(q.t*.42)
  q.y+=clamp((line-q.y)*.5,-1.5,2.2)*dt
  const back=q.x-f.x,up=f.y-q.y
  q.near=q.led?exp(-(((back-4.2)/3.1)**4)-((up+.1)/1.7)**4):0
  if(q.near>.5)f.geese+=dt
  return q.near
 }
 function current(f,dt){
  const {along,phase=0,sun=0,strength=.36}=f.wind
  const p=f.pilot,flow=f.flow,q=f.t*.79+phase+f.x*.028
  p.trim+=(p.nose-p.trim)*min(1,dt*9)
  if(abs(p.nose)>.05||p.snap){f.turnTime+=dt;f.piloted=true}
  flow.along=(along||0)+strength*.37*sin(q)
  // A raised nose lingers in the warm air. Passing through it gains little.
  f.rising=thermal(f,dt)*(1.5+.85*sun)*(1+1.1*max(0,p.trim))
  flow.up=f.rising+strength*.29*sin(q*1.42)*clamp(f.x/9)+2.3*flock(f,dt)
  return flow
 }
 function step(f,dt){
  if(f.hit)return
  const p=f.pilot,flow=current(f,dt),x0=f.x,y0=f.y
  const u=f.u-flow.along*clamp(f.x/6),v=f.v-flow.up,speed=max(.2,hypot(u,v)),path=atan2(v,u)
  f.speed=speed
  const q=speed/p.cruise,pressure=min(6,q*q)
  // Below about half its cruising speed the wing lets go. It bites again
  // once the nose drops, sooner if the pilot stops pulling.
  if(q<.5+.26*max(0,p.trim)**2)f.stalling=true
  else if(q>(p.trim>.2?.92:.7))f.stalling=false
  const hold=(1-abs(p.trim))*p.steady
  let pull=1+(p.trim>0?p.pull:1.2)*p.trim+hold*sin(-1/p.reach-path)+.09*((f.flap??0))
  if(f.stalling){pull=min(pull,.45);if(p.trim>.3)f.buffet+=dt}
  const height=f.y-ground(f.x),cushion=f.x>porch?1+.95*exp(-height/1.1):1
  if(height<1.6&&wet(f.x))f.skim+=dt
  // A roll spills the lift for as long as the wings are off level.
  const lift=G*pressure*pull*mix(1,cos(f.roll),.75)
  // Once the nose is well up, momentum carries it on around a loop.
  const carry=1-.72*ease(f.turned/1.1)
  const drag=G/(p.reach*cushion)*pressure**.8*(.46+.54*pull*pull*carry+(f.stalling?.9:0))*mix(1,carry,.5)
  f.u+=(-lift*v-drag*u)/speed*dt
  f.v+=((lift*u-drag*v)/speed-G)*dt
  f.t+=dt;f.x+=f.u*dt;f.y+=f.v*dt
  f.lifted+=f.rising*dt;f.top=max(f.top,f.y);f.peak=max(f.peak||0,hypot(f.u,f.v))
  // Follow the heading through a whole circle to count a loop.
  const turn=atan2(sin(path-f.path),cos(path-f.path))
  f.path=path;f.turned=max(0,f.turned+turn)
  if(f.turned>2*PI-.25){f.loops++;f.looped=f.t;f.turned-=2*PI}
  else if(f.turned<1.2&&cos(path)>.4)f.turned*=1-min(1,dt*2)
  const attitude=path+.05+.07*pull*min(1,q)-(f.stalling?.25:0)
  f.theta+=atan2(sin(attitude-f.theta),cos(attitude-f.theta))*min(1,dt*15)
  const r=p.snap
  if(r){
   const k=clamp((f.t-r.start)/r.duration)
   f.roll=r.side*(r.full?r.arc*ease(k):r.arc*sin(PI*k))
   if(k===1){f.roll=0;p.snap=null}
  }else f.roll+=(-.12*f.bank-f.roll)*min(1,dt*5)
  contact(f,x0,y0)
  // Contact on the final step still ends the attempt short of level.
  if(!f.hit&&r&&!p.snap&&r.full){
   f.rolls++;p.rolled=f.t;f.rollSides|=r.side<0?1:2
  }
 }
 function contact(f,x0=f.x,y0=f.y){
  if(f.x<porch){
   if(f.y<.04&&y0>=.04||f.x<-3||f.y>9&&f.x<-.5){f.hit='porch';f.y=max(.04,f.y);return}
  }
  const clock=(f.wind.clock||0)+f.t
  for(const s of spots){
   const at=s.at?s.at(clock):0
   if(at===null)continue
   const top=s.top()
   if(y0>=top&&f.y<=top&&f.x>at+s.l&&f.x<at+s.r){
    f.hit=s.id;f.y=top;f.seat=f.x-at;return
   }
  }
  for(const t of trees)if(abs(t.x-f.x)<t.r&&f.y<t.top){
   if(abs(t.x-f.x)<.12+t.r*clamp((t.top-f.y)/t.h*1.35)){f.hit=t.x>315?'farshore':'trees';return}
  }
  const y=ground(f.x)
  if(f.y<=y){
   f.hit=wet(f.x)?'water':f.x<shore?'meadow':f.x<150?'rock':f.x<250?'island':'farshore';f.y=y
  }else if(f.x>end){f.hit='farshore'}
  else if(f.t>120||!Number.isFinite(f.x+f.y))f.hit='stall'
 }
 return {begin,steer,flick,step,contact,breeze,ground,wet,trees,columns,spots,places,track,train,boat,water,shore,porch,end}
})()
