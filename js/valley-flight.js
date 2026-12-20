/* Metres out from the railing (x), height above the boards (y) and
   displacement to the right (z). Rendering and collision share the
   hillside and each individual tree, including the gaps between them. */
window.ValleyFlight=(()=>{
 'use strict'
 const {sin,cos,exp,abs,min,max,hypot,round,floor,PI}=Math
 const clamp=(n,a=0,b=1)=>min(b,max(a,n))
 const shore=94,water=-33
 const coast=z=>92+.98*sin(z*.26)+.56*sin(z*.73)+.22*cos(z*1.4)
 // Over a bay the plane must reach the lake before it can land.
 const ground=(x,z)=>z!=null&&x>=coast(z)?water:max(water,-12-.27*x,-25-.1*(x-14))
 // Forested fingers reach into the inlet from alternating sides.
 // The central channel stays clear. Heights match the bank sprites.
 const banks=[
  [330,-224,332,1],[268,173,244,2],[195,-58,57,3],
  [139,-108,116,2],[111,91,118,1]
 ].map(([x,z,width,i])=>({x,z,width,i}))
 const trees=[]
 const grove=[]
 let seed=93
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 // A long clearing below the house opens into the meadow at the inlet.
 // The nearest pair frames the gap through which the paper is launched.
 for(let x=3;x<shore-1;x+=2.85){
  const row=[]
  for(let i=-21;i<=21;i++){
   const d=x+2*rand(),z=i*3.3+2.6*rand()-1.3
   const width=4+min(13,d*.16)+sin(d*.11)*2
   if(abs(z)<width||d>49&&rand()<.73||d>79&&rand()<.72)continue
   const h=5+rand()*6.5+cos(d*.15)*1.1+clamp((abs(z)-12)/13)*(3+3*sin(d*.24+z*.13))
   const tree={x:d,z,h,r:h*(.18+.085*rand()),base:ground(d),i:floor(rand()*7)}
   tree.top=tree.base+h
   row.push(tree);trees.push(tree)
  }
  grove.push(row)
 }
 // The sunlit bends of the path and the windward rock shelves kick
 // off separate plumes. Use the same centres for the airborne leaves.
 const columns=[
  {x:27,z:4,r:3.4,length:7.4},
  {x:59,z:-5,r:3.3,length:8.6},
  {x:91,z:6,r:3.1,length:8.2},
  {x:132,z:-8,r:3.5,length:8.8},
  {x:182,z:6,r:3.9,length:9.5}
 ]
 function breeze(s){
  const t=s.elapsed||0,weather=window.ValleyDay.at(s)
  const phase=t*.47+s.day*2.2
  const gust=.22+1.8*weather.wind
  const sun=clamp(weather.daylight*(1-weather.rain*.86)*(1-.7*weather.fog))
  return {along:gust*(.27+1.14*sin(phase)+.42*sin(phase*.63)),
   across:gust*(.83*cos(.61*phase)+.23*sin(phase*1.4)),
   sun,phase,strength:weather.wind}
 }
 function begin(f,bearing){
  f.valley=true;f.bearing=bearing
  const a=bearing*Math.PI/180
  f.w=f.u*sin(a);f.u*=cos(a)
  f.flow={...f.wind,up:0}
  const m=f.wing
  // Low loading buys a little more time in rising air. A clean, deep
  // keel tracks straight, while winglets give a quick roll response.
  f.pilot={bank:0,nose:0,stick:0,trim:0,visited:0,
   agility:(.87+.061*m.stunt-.12*m.broad)*(1-.21*f.rough),
   lift:clamp(.965+.095*m.load+.06*m.broad,.83,1.16),
   pitch:(.86+.024*m.speed)*(1-.16*f.rough),
   cruise:Math.sqrt(9.81/((.34+6.4*f.attack)*f.lift))}
  // A tight, clean fold can pull through at a lower airspeed. Broad
  // wings glide well but resist pitching over the top of a loop.
  f.pilot.loopSpeed=4.2+.51*f.pilot.cruise+.61*m.broad-.18*(m.stunt-5)
   +.8*(m.weight-1)+1.55*f.rough
  f.loops=f.lifted=f.cores=f.turnTime=f.buffet=0
  f.piloted=false
  return f
 }
 function steer(f,bank,nose){
  const p=f.pilot
  p.bank=clamp(bank,-1,1);p.nose=clamp(nose,-1,1)
 }
 // A double tap loads the winglets. Wide, heavy wings have
 // more inertia, and raising the tips favours levelling over a roll.
 function flick(f,strength){
  const p=f.pilot
  if(!strength||!p||p.snap||p.loop||f.hit)return false
  p.dive=null;p.pull=0
  const m=f.wing,side=Math.sign(strength)
  const agility=(.87+.067*(m.stunt-4)+.014*(18-m.span)-.08*m.broad)*
   (1-.22*f.tips)*(1-.35*f.rough)/m.weight**.35
  const airspeed=hypot(f.u-f.flow.along,f.v-f.flow.up)
  const flow=f.stalling?0:clamp((airspeed/p.cruise-.34)*1.78,0,1.32)
  const drive=clamp(abs(strength))*agility*flow
  // Without enough speed and leverage, the plane banks and recovers.
  // A faster wing snaps through sooner. Account for the existing
  // bank and angular velocity so a pair of taps can only roll once.
  const full=drive>=.69,load=clamp((drive-.69)/.87)
  p.bankOnly=!full&&abs(strength)>.72?f.t:0
  const origin=round(f.roll/(2*PI))*2*PI
  const bank=(f.roll-origin)*side
  // A raised wingtip resists the turn on the way to inverted.
  const arc=full?2*PI-bank+.48*max(0,f.tips):min(2.6*drive,max(0,2.25-bank))
  const impulse=side*arc*max(f.damping,7.2)-(full?f.spin:0)
  p.snap={start:f.t,side,full,origin,impulse,duration:full?.49-.19*load:.31}
  f.piloted=true
  return true
 }
 // A quick reversal can fall between animation frames on a phone.
 // Remember the strongest pull until the next physics step.
 function pull(f,nose){
  const p=f.pilot
  if(p.dive&&nose>.76)p.pull=max(p.pull||0,nose)
 }
 function pitchControl(f){
  const p=f.pilot
  if(p.snap||p.loop||f.drive)return
  const u=f.u-f.flow.along,v=f.v-f.flow.up,speed=hypot(u,v)
  const force=max(p.pull||0,p.nose)
  p.pull=0
  if(p.nose<-.48&&p.trim<-.35&&v<-.22*speed&&f.v<-.7){
   p.dive??={}
   p.dive.until=f.t+.42
  }
  if(!p.dive)return
  // Allow the thumb to cross centre or briefly leave the glass.
  if(f.t>p.dive.until||v>=0){p.dive=null;return}
  p.dive.speed=speed
  if(force<=.76)return
  if(cos(f.roll)<.74){p.dive=null;p.missed='Level the wings first';p.missTime=f.t;return}
  // Pull harder for a tighter turn. The dive, fold and stock determine
  // whether the wing can support the load through the inverted crest.
  const need=p.loopSpeed*(1+.42*(1-force))
  if(speed<need){
   if(force>.95){p.dive=null;p.missed='Dive for more speed';p.missTime=f.t}
   return
  }
  const radius=min(3.4,need**2/(5.45*9.81)*(speed/need)**1.48)
  const angle=Math.atan2(v,u)
  p.loop={angle,entry:angle,radius,speed,age:0,entryRate:f.omega,attack:f.theta-angle}
  p.dive=null;p.missed=null
  f.piloted=true
 }
 // The wing loads progressively at the bottom and unloads before
 // level flight. Continue the dive's turn rate through the transition.
 function loopStep(f,dt){
  const p=f.pilot,l=p.loop
  const {speed,angle,radius}=l
  const gravity=9.81
  const t=clamp((l.age+dt*.5)/.19)
  const load=t*t*(3-2*t)
  // Brake over the last part of the pullout. A square-root taper
  // reaches level in finite time and releases with zero pitch rate.
  const left=2*PI-angle
  const ease=Math.sqrt(clamp(left/.62))
  const lift=max(0,speed*speed/radius+.88*gravity*cos(angle))
  const rate=(lift-gravity*cos(angle))/speed
  const turn=((1-load)*l.entryRate+load*rate)*ease
  const drag=min(.058/radius,clamp(.42*f.drag,.012,.03)*(1+.8*f.rough))
  l.age+=dt
  l.angle=min(2*PI,angle+dt*turn)
  l.speed-=dt*(gravity*sin((angle+l.angle)/2)+drag*speed**2)
  f.u=l.speed*cos(l.angle)+f.flow.along
  f.v=l.speed*sin(l.angle)+f.flow.up
  f.w+=(f.flow.across-f.w)*dt*.74
  f.roll-=Math.atan2(sin(f.roll),cos(f.roll))*dt*7
  f.spin=0
  f.omega=turn
  f.theta=l.angle+l.attack+(f.attack-l.attack)*load
 }
 function current(f,dt){
  const {along,across,phase=0,sun=0,strength=.36}=f.wind
  const q=f.t*.79+phase+f.x*.028,p=f.pilot
  const breeze=f.flow
  p.stick+=(p.bank-p.stick)*min(1,dt*6.9*p.agility)
  p.trim+=((p.loop?0:p.nose)-p.trim)*min(1,dt*5.3*p.pitch)
  if(abs(p.bank)+abs(p.nose)>.05||p.loop||p.snap){f.turnTime+=dt;f.piloted=true}
  let thermal=0
  for(let i=0;i<columns.length;i++){
   const c=columns[i],dx=(f.x-c.x)/c.length,dz=(f.z-c.z)/c.r
   if(abs(dx)>2.8||abs(dz)>2.8)continue
   const strength=exp(-dx*dx-dz*dz)
   thermal+=strength
   if(strength>.58&&!(p.visited&(1<<i))){
    p.visited|=1<<i
    f.cores++
   }
  }
  breeze.aileron=p.stick*clamp(.69*p.agility,.52,.93)
  const r=p.snap
  breeze.torque=0
  if(r){
   const u=(f.t-r.start+dt*.5)/r.duration
   if(u<1){
    // A smooth pulse of torque. The normal roll damping and restoring
    // moment stay active, and the wing still has to support the plane.
    breeze.torque=r.impulse*(1-cos(2*PI*u))/r.duration
   }
  }
  breeze.along=along+strength*.37*sin(q)
  breeze.across=across+strength*.41*sin(.7*q)
  pitchControl(f)
  const speed=(f.u-breeze.along)/p.cruise
  // Trade speed for height. A hard pull eventually separates the air
  // from the wing. Unloading the nose lets it build speed again.
  const mush=p.loop?0:clamp((.9-speed)*3.2)*clamp((p.trim-.35)*1.8)
  breeze.elevator=p.trim*(p.trim>0?.132:.104)*p.pitch-.26*mush
  if(mush>.38)f.buffet+=dt
  f.stalling=mush>.38
  f.rising=thermal*(3.4+2.05*sun)*p.lift
  const sink=clamp((f.x-4)/14)*(1.05+.2*clamp((f.x-shore+9)/19)+1.25*clamp((f.x-188)/48))
  breeze.up=f.rising-mush*2.9+strength*.29*sin(q*1.42)-sink
  return breeze
 }
 function contact(f,dt){
  f.lifted+=f.rising*dt
  const a=max(0,floor((f.x-9)/2.85)),b=min(grove.length,a+5)
  if(f.x<shore){
   for(let i=a;i<b;i++)for(const p of grove[i]){
    if(f.y>p.top||abs(p.z-f.z)>p.r+.1)continue
    const radius=clamp((p.top-f.y)/p.h*1.45)*p.r+.1
    if(hypot(p.x-f.x,p.z-f.z)<radius){f.hit='trees';return}
   }
  }
  if(f.x>shore){
   for(const b of banks){
    if(abs(b.x-f.x)>1.25)continue
    const r=abs(f.z-b.z)*2/b.width
    if(r<1&&f.y<water+b.width*.165*(1-r*r)){f.hit='trees';return}
   }
  }
  const y=ground(f.x,f.z)
  if(f.y<=y){
   f.hit=f.x>=coast(f.z)?'water':'meadow'
   f.y=y
  }else if(f.t>92||f.x<-.2||!Number.isFinite(f.x))f.hit='stall'
  // Contact on the final step still ends the attempt short of level.
  if(f.hit)return
  // Count each return to upright separately so alternating rolls add up.
  const r=f.pilot.snap
  if(r){
   const turn=(f.roll-r.origin)*r.side
   if(r.full&&turn>=2*PI-.12){
    f.rolls++;f.pilot.rolled=f.t
    f.spin*=.42
    f.pilot.snap=null
   }else if(f.t-r.start>(r.full?1.15:.5))f.pilot.snap=null
  }
  if(f.pilot.loop?.angle>=2*PI){
   f.theta=f.attack;f.omega=0
   f.pilot.loop=null;f.pilot.trim=0;f.pilot.looped=f.t
   f.loops++
  }
 }
 return {begin,steer,flick,pull,loopStep,current,contact,breeze,ground,coast,trees,banks,columns,water,shore}
})()
