/* Two throws, both seen from the side. Deck flies down the porch past the
   laundry basket. Valley leaves from the open end and goes as far as the
   air allows. Coordinates are metres from the fingertips, height above the
   boards, and drift towards the house.
   Only the rendering maps these axes to the room's native pixels. */
window.Glide=(()=>{
 'use strict'
 const {sin,cos,exp,abs,atan2,hypot,min,max,round,PI}=Math
 const clamp=(x,a=0,b=1)=>min(b,max(a,x))
 const mix=(a,b,t)=>a+(b-a)*t
 const rad=PI/180,frame=1/120
 const origin=201,base=395,scale=80,lane=39
 const basket={rim:.47,reach:.55,mouth:.43}
 const {rim,reach,mouth}=basket
 const end=(1894-origin)/scale
 // Start on the valley overlook. Returning pilots keep their last lane.
 const startsInValley=book=>book.valley??!book.basket
 const left=-1.37,right=1.82
 const meters=d=>d.toFixed(2)+' m'
 const nearest=n=>round(n*10)/10
 const snap=x=>round(x*4/3)*.75
 // A soft cross-draught comes through the rail. Use a single air sample
 // for the pennant and the launch, then carry that gust down the porch.
 function air(t,day,strength){
  const a=t*.72+day*3.22
  return {
   along:(sin(a)+sin(.53*a+1)*.47)*strength*1.18,
   across:(.31+.27*cos(a*.67))*strength
  }
 }
 // The section of the paper that meets the air sets lift and drag.
 // Moving the grip, folding a fin or missing a corner changes this same
 // calculation on a named pattern and a sheet of your own design.
 function launch(p,power,degrees,wind={along:0,across:0},bucket=0,release={}){
  const m=window.Airframe.profile(p)
  const {weight,broad,fin,balance}=m,keel=(m.keel-2.2)/1.7
  const area=clamp(m.area/322,.52,1.62)/weight
  const spread=max(0,broad-.93)
  const tips=p.dihedral||0,rough=1-(p.accuracy??1)
  const hook=release.hook||0,shake=1-(release.quality??1)
  const elev=(p.lift||0)*.68+(p.flap||0)*.67
  const attack=(5+broad*2.2+(.12-balance)*12)*rad+elev*.052
  const bank=clamp((p.alignment||0)*.69+m.asymmetry*.62+(p.trim||0)*.62,-1,1)
  const fast=12.3-broad*1.1+keel-fin*.4
  const speed=mix(2.75,fast,clamp(power))*(1-rough*.1)*(1-.18*shake)/weight**.14
  const angle=degrees*rad
  // A short span rolls more easily. Canted-up wings resist the initial
  // wrist impulse and level the plane again after a disturbance.
  const spin=hook*(3.2+fin*26)*(.33+.67*power)*(1-.44*tips)*18/m.span
  return {wing:m,t:0,x:0,y:1.32,z:0,u:speed*cos(angle),v:speed*sin(angle),w:0,
   theta:angle+attack,omega:shake*1.7,roll:0,attack,bank,wind,bucket,rough,
   release,power,tips,angle:degrees,speed0:speed,shake,spin,rolls:0,bounces:0,
   level:clamp(1+.6*tips+.19*keel,.25,2),
   damping:clamp(6.8+tips*2+keel-3.85*fin,1.4,11),
   stiffness:clamp(1+2*(balance-.12),.62,1.5),
   lift:.156*area*(1+.12*broad+.31*spread)*(1-.06*tips*tips),
   drag:.043*area*(1+.075*broad-.22*spread+.13*fin+.08*tips*tips),
   top:1.32,hit:null,stall:false}
 }
 // The end of the stroke sets the angle in both places. A deliberate curl
 // on the porch takes precedence over trim.
 function throwPlane(p,power,wind,goal,valley,release={}){
  const f=launch(p,power,release.angle||0,wind,valley?0:goal,valley?{angle:release.angle}:release)
  if(valley)return Object.assign(window.ValleyFlight.begin(f),{flap:p.flap||0,kick:power*clamp(2*power-1)})
  if(!release.hook&&f.wing.fin>.68&&p.dihedral<0){
   const m=f.wing
   f.twist=-p.dihedral*m.fin*power**2*(3.2+m.fin*26)*(.33+.67*power)*(1-.44*p.dihedral)*18/m.span
  }
  // A light touch keeps the same fine control at basket distances.
  // A firm flick carries through in the direction of the throw.
  f.kick=power*clamp(2*power-1)
  if(f.kick){
   const gain=.80*f.kick
   f.drive={x:f.u*gain,y:f.v*gain,load:0}
  }
  return f
 }
 // Peak eight physics steps after release. Ease the surplus away
 // over the next 34 steps as the creases spring open for the glide.
 function impulse(t){
  if(t>=.35)return 0
  return .5-.5*cos(PI*min(t*15,(.35-t)*60/17))
 }
 // A fast, flat belly can skim the boards. A nose or wingtip strike
 // absorbs the impact. Only the first touch counts for distance or time.
 function touch(f,x0,y0,z0,dt){
  const frac=clamp((y0-.04)/(y0-f.y))
  f.x=mix(x0,f.x,frac);f.z=mix(z0,f.z,frac);f.y=.04
  f.t-=dt*(1-frac)
  if(!f.landing&&f.x>=end){f.x=end;f.hit='end';return}
  const flat=clamp(cos(f.roll)*(1-abs(f.theta)*2.3))
  const rebound=min(2.25,(-f.v*.39+f.u*.175)*flat)*(1-f.rough*.47)
  if(f.bounces===2||rebound<1.14||f.u<5.2||f.x>end-.9||f.z<left+.18||f.z>right-.18){
   f.hit='floor';return
  }
  f.landing??={x:f.x,y:f.y,z:f.z,t:f.t}
  f.bounces++
  f.v=rebound;f.u*=.69;f.w*=.52;f.spin*=.32
  f.theta=atan2(f.v,f.u)*.84;f.omega=0
 }
 function advance(f,dt){
  f.t+=dt;f.x+=f.u*dt;f.y+=f.v*dt;f.z+=f.w*dt
  f.top=max(f.top,f.y)
 }
 function step(f,dt=frame){
  if(f.hit)return
  if(f.valley){window.ValleyFlight.step(f,dt);return}
  // Relative wind, angle of attack and restoring pitching moment. A hard
  // throw can balloon, lose speed, drop the nose and recover on the way down.
  const x0=f.x,y0=f.y,z0=f.z
  const flow=f.wind
  // Only part of the extra speed loads the wings while they flex.
  // Keep the full velocity for travel, steering, contact and the log.
  const d=f.drive,flex=d?d.load*.76:0
  const u=f.u-flow.along-(d?d.x*flex:0),v=f.v-(d?d.y*flex:0)
  const speed=max(.1,hypot(u,v))
  const path=atan2(v,max(.01,u)),aoa=clamp(f.theta-path,-.62,.92)
  const target=f.attack-.062*clamp((4.3-speed)/2)
  f.omega+=((target-aoa)*112*f.stiffness-16*f.omega)*dt
  f.theta=clamp(f.theta+f.omega*dt,-1.37,1.4)
  const stall=clamp((abs(aoa)-.32)/.36)
  const lift=f.lift*speed**2*clamp(.34+aoa*6.4,-.46,1.68)*(1-.9*stall)
  const drag=f.drag*speed**2*(1+f.rough*1.8+aoa**2*7+3*stall)
  // Restore to the nearest upright attitude, including after a full roll.
  const wobble=f.rough*.03*sin(13*f.t)+f.shake*.65*cos(16*f.t)*exp(-2*f.t)
  const level=f.bank*.35/f.level+wobble
  if(f.twist&&f.t<.1){
   const turn=t=>.5-.5*cos(PI*clamp(t/.1))
   f.spin+=f.twist*(turn(f.t+dt)-turn(f.t))
  }
  f.spin+=(33*f.level*sin(level-f.roll)-f.damping*f.spin)*dt
  f.roll+=f.spin*dt
  if(abs(f.roll)>2*PI*(f.rolls+1)-.05)f.rolls++
  const normal=lift*cos(f.roll)
  f.u+=(-normal*v-drag*u)/speed*dt
  f.v+=((normal*u-drag*v)/speed-9.81)*dt
  // Crossflow bleeds off more slowly away from the house.
  f.w+=(sin(f.roll)*lift+(flow.across-f.w)*.86)*dt
  if(d){
   const load=impulse(f.t+dt)
   f.u+=d.x*(load-d.load);f.v+=d.y*(load-d.load)
   f.peak=max(f.peak||f.speed0,hypot(f.u,f.v))
   d.load=load
   if(!load)f.drive=null
  }
  advance(f,dt)
  if(f.top>1.75&&speed<4.8&&f.v<0)f.stall=true
  // The back rail and the furniture behind the flight lane stop a low
  // plane. At the front edge, the house wall continues along the porch.
  if(f.bucket){
   const d=f.x-f.bucket
   if(!f.landing&&y0>=rim&&f.y<=rim){
    const a=(y0-rim)/(y0-f.y)
    const off=mix(x0,f.x,a)-f.bucket,side=mix(z0,f.z,a)
    f.crossing={off,side}
    const radius=hypot(off/reach,side/mouth)
    if(radius<1){
     f.hit='basket';f.center=radius<.38;f.x=off+f.bucket;f.y=rim;f.z=side
    }else if(radius<1.19)f.hit='lip'
   }
   if(!f.hit&&f.y<rim&&hypot(d/reach,f.z/mouth)<1.08)f.hit='lip'
  }
  if(!f.hit){
   if(f.y<=.04)touch(f,x0,y0,z0,dt)
   else if(f.landing&&(f.x>=end||f.z<left||f.z>right))f.hit='floor'
   else if(f.x>=end){f.x=end;f.hit='end'}
   else if(f.y>4.31+.4*f.z)f.hit='beam'
   else if(f.z<left||f.z>right)f.hit='edge'
   else if(f.u<.15||f.t>7)f.hit='stall'
  }
  // The first impact ends the release impulse, including on a skip.
  if(f.hit||f.landing)f.drive=null
 }
 const paper=(...args)=>window.PlaneArt.paper(...args)
 // Split the wicker rim at its widest point. During a good catch the
 // nose really slips behind the front half, down among the linen.
 function hamper(night){
  const layers=[]
  for(const face of [false,true]){
   const c=document.createElement('canvas')
   c.width=160;c.height=116
   const g=c.getContext('2d')
   const {box:r,line:l,oval:o,dot:d}=SceneRaster.pens(g)
   const ink='#291320',shade='#53251c',mid=night?'#9a4b25':'#b45b2e'
   const gold=night?'#d07735':'#e09a4e',light=night?'#ffb763':'#ffe299'
   if(!face){
    o(81,88,69,19,'#250f2066');o(80,85,59,17,'#260d1fa8')
    o(80,34,64,22,ink);o(80,34,62,20,gold);o(80,34,58,18,ink)
    o(80,36,56,18,shade)
    for(let i=-54;i<55;i+=5){
     const yy=36-round(17*Math.sqrt(1-(i/56)**2))
     l(80+i,yy,80+.9*i,44,mid,2)
     d(80+i,yy+1,gold,2)
    }
    // A folded blue towel peeks over the darker lining.
    o(77,39,50,12,ink);o(77,39,48,11,'#334459')
    o(55,34,17,7,'#5c7779');o(50,33,10,5,'#8caa98')
    for(let i=0;i<27;i++)d(37+i*3,32+round(5*sin(i*.63)),i%4?'#7e8e82':'#e6c589',3)
    for(const x of [12,137]){
     o(x+5,34,10,6,ink);o(x+5,34,9,5,gold);o(x+5,34,6,3,shade)
    }
   }else{
    for(let i=-63;i<=63;i++){
     const y=33+round(21*Math.sqrt(1-(i/63)**2))
     const h=round(49-8*(1-abs(i)/63))
     for(let j=0;j<h;j++){
      const x=80+round(i*(1-j*.004))
      const cross=(round((i+60)/8)+Math.floor(j/5))%2
      const reed=(i+67)%8===0
      const k=abs(i)>53||j>h-7
      d(x,y+j,j>=h-2||abs(i)===63?ink:j===0?light:j<4?gold:j%5===0?shade:
       reed&&cross?shade:reed?mid:k?mid:cross?gold:j%5===1?light:mid,2)
     }
     d(80+i,y-1,ink);d(80+i,y,i%6?gold:shade)
     if(abs(i)<53)d(80+i,y+1,i%6?light:mid)
     d(80+i,y+4,shade)
    }
    const poly=SceneRaster.shape(g)(0,0)
    poly(ink,29,41,38,39,52,45,62,51,65,78,37,73)
    poly('#436278',30,40,39,40,51,45,60,51,63,76,38,72)
    poly('#90a39a',31,42,39,40,53,47,58,53,52,71,39,68)
    l(37,63,62,69,'#1e364a',2);l(38,66,62,72,'#f8d38d')
    l(41,46,45,61,'#cfdfc4',2);l(47,47,49,61,'#779293',2)
   }
   layers.push(c)
  }
  return layers
 }
 function streamer(g,t,wind,night){
  const {line,dot}=SceneRaster.pens(g),sense=wind.along
  g.save();g.translate(302,194);g.scale(.75,.75)
  line(0,-49,0,2,'#281725',4)
  line(1,-49,1,1,night?'#be713b':'#efbc72')
  for(const y of [-6,-3,0])line(-2,y,4,y,'#e7c37d')
  for(let j=0;j<3;j++){
   const a=j*2.1
   for(let i=47;i>=0;i--){
    const x=round(i*sense*.85+.0014*i*i*sin(i*.2+a+t*5))
    const y=-47+j*3+round(i*(.89-min(.86,abs(sense)*.96))+i*.088*sin(t*8-i*.19+a))
    dot(x-1,y+1,'#512225',5)
    dot(x,y,[night?'#d74f25':'#ff6537','#ffe5a2','#df591d'][j],4)
   }
  }
  dot(-1,-49,'#74351e',5);dot(0,-50,'#fedb84',2)
  g.restore()
 }
 function distanceFor(day,count){
  // Leave the basket where it is after misses. A clean catch is a cue
  // to set it one bay farther down the boards or try a short toss again.
  const bay=[4.6,6.5,5.2,7.4,6,8.6][count%6]
  return nearest(bay+.37*sin(day*13.15+count*5))
 }
 // Did this throw have the basket in mind?
 const tried=f=>!!f.bucket&&(f.hit==='basket'||f.hit==='lip'||abs((f.landing||f).x-f.bucket)<1.7)
 function bookFlight(book,p,f){
  window.FlightNotes.record(p,f)
  p.flights=(p.flights||0)+1
  book.count=(book.count||0)+1
  if(f.valley){
   book.outings=(book.outings||0)+1
   if(f.hit==='stall'||f.hit==='porch')return
   const d=round(f.x*100)/100
   f.personal=d>(p.valleyBest||0);f.record=d>(book.valleyBest||0)
   p.valleyBest=max(d,p.valleyBest||0)
   p.valleyTime=max(p.valleyTime||0,round(f.t*100)/100)
   book.valleyTime=max(p.valleyTime,book.valleyTime||0)
   book.valleyBest=max(d,book.valleyBest||0)
   if(f.cores)book.updrafts=max(book.updrafts||0,f.cores)
   if(f.rollSides===3)book.bothWays=true
   if(f.rolls)book.valleyRolls=max(f.rolls,book.valleyRolls||0)
   if(f.loops)book.valleyLoops=max(f.loops,book.valleyLoops||0)
   const spots=book.spots??=[]
   if(!spots.includes(f.hit)&&window.ValleyFlight.places[f.hit]){spots.push(f.hit);f.found=true}
   book.rolls=max(f.rolls,book.rolls||0)
   if(p.design==='custom')book.customBest=max(d,book.customBest||0)
   return
  }
  if(f.hit==='end')book.farPost=true
  // A completed roll still counts if the plane goes on to clip the rail.
  book.rolls=max(f.rolls,book.rolls||0)
  const win=f.hit==='basket'
  if(f.bucket){
   // A long throw that sails over the basket was never aimed at it, so it
   // leaves the run alone. A near miss ends it.
   if(!win&&tried(f))book.run=0
   if(win){
    book.run=(book.run||0)+1
    p.landings=(p.landings||0)+1
    book.landings=(book.landings||0)+1
    book.streak=max(book.run,book.streak||0)
   }
  }
  if(f.hit==='floor'||f.hit==='end'){
   const landing=f.landing||f
   const d=round(landing.x*100)/100
   p.time=max(p.time||0,round(landing.t*100)/100)
   book.time=max(p.time,book.time||0)
   if(d>(p.best||0)){
    f.personal=true
    p.best=d
    if(d>(book.best||0)){book.best=d;f.record=true}
   }
  }
 }
 function feedback(f){
  if(f.valley){
   const {places}=window.ValleyFlight,place=places[f.hit]
   if(f.hit==='porch')return 'Came back to the boards. Give it a firmer flick.'
   if(f.hit==='stall')return 'Lost lift. Try a faster flick.'
   if(f.found&&f.hit!=='trees'&&f.hit!=='water'&&f.hit!=='meadow')return {
    nest:'Landed in the osprey nest!',pier:'Down on the pier!',boat:'Landed on the sailboat!',rock:'Set down on Seal Rock!',
    island:'Made it to the island!',train:'Caught the train!',farshore:'All the way across the lake!'}[f.hit]
   const best=f.record?place+' · Valley record!':''
   if(f.pilot?.snap?.full)return place+' · Start the roll higher.'
   if(best)return best
   if(f.hit==='trees')return f.x>150?'Caught in the island cedars. Arrive a little higher.':'Caught in the cedars. Raise the nose a touch sooner.'
   if(f.v< -5.5)return place+' · Pull out of the dive sooner.'
   if(f.buffet>1.1)return 'Stalled. Ease off the nose sooner.'
   if(f.loops)return place+' · '+(f.loops>1?f.loops+' loops on the way.':'One clean loop.')
   if(f.cores)return place+' · '+f.cores+(f.cores===1?' updraft':' updrafts')+', '+round(f.lifted)+' m of lift.'
   return place+' · '+(f.personal?'Best for this plane.':'A gentle landing.')
  }
  if(f.rolls)return f.rolls>1?f.rolls+' rolls before landing.':'One full roll before landing.'
  if(f.hit==='lip'&&f.landing)return 'Skipped into the basket wall. Aim higher.'
  if(f.hit==='lip'&&Math.abs(f.z)*reach>abs(f.x-f.bucket)*mouth)
   return f.z>0?'Clipped the right rim. Trim left.':'Clipped the left rim. Trim right.'
  if(f.hit==='beam')return 'Clipped the rafters. Try a flatter throw.'
  if(f.twist||f.wing?.fin>.68&&abs(f.release?.hook)>.25){
   if(f.power<.82)return 'Try a faster flick to finish the roll.'
   if(f.twist&&f.tips>-.8)return 'Bend the tips farther down in Trim.'
   return 'Aim slightly higher to give the roll more room.'
  }
  if(f.hit==='end')return 'All the way to the far post.'
  if(f.hit==='basket')return f.center?'Right in the middle.':'Over the rim and in.'
  if(f.hit==='stall'||f.stall&&f.top>2.85&&f.x<9)return 'Lost speed at the top. Lower the nose in Trim.'
  if(f.hit==='edge'||tried(f)&&f.crossing&&abs(f.crossing.side)>.37&&abs(f.crossing.off)<reach){
   return f.z>0?'Banked right. Try a little left trim.':'Banked left. Try a little right trim.'
  }
  if(f.hit==='lip')return f.x<f.bucket?'Hit the near rim. Give it a little more reach.':'Caught the far rim. Try a lighter throw.'
  if(tried(f)&&!f.bounces&&!f.record){
   const dy=f.crossing?.off??f.x-f.bucket
   const miss=Math.max(1,round(abs(dy)*100))
   const away=miss<100?miss+' cm':nearest(miss/100)+' m'
   if(dy<0)return away+' short. Give it more reach.'
   return away+' long. Ease up a little.'
  }
  if(f.bounces)return f.bounces>1?'Skipped twice across the boards.':'One skip. Measured at first touch.'
  if(abs(f.z)>.9)return f.z>0?'Drifted right. Try a touch of left trim.':'Drifted left. Try a touch of right trim.'
  if(f.rough>.28)return 'Air caught in the folds. Try a sharper crease.'
  if(f.x<5)return 'An early dip. Raise the nose in Trim or throw a little harder.'
  return f.record?'Longest flight on the deck.':f.personal?'Best flight for this plane.':'A clean landing on the boards.'
 }
 const button=(id,text,label=text)=>'<button type="button" data-plane="'+id+'" aria-label="'+label+'">'+text+'</button>'
 function open(host,s,api,p,onReturn){
  const book=s.discover.paperPlanes.flight??={}
  const root=document.createElement('div')
  root.className='paper-flight'
  root.innerHTML='<canvas class="gl-field" tabindex="0" role="application" aria-label="Flick right to throw and angle the stroke up or down to aim. Left and right set strength, up and down set angle, Q and E curl your wrist on the deck. Space throws. T adjusts trim, L opens your log and V switches between the deck and the valley. In Valley flight, hold up to climb and down to dive. Dive for speed, then hold up for a loop. Double-tap either side or press the same left or right arrow twice to roll. Raise the nose in the rising leaves for lift."></canvas>'+
   '<nav>'+button('desk','‹ Desk','Back to folding desk')+button('distance','Deck','Fly along the deck')+button('valley','Valley','Fly off the deck over the valley')+button('trim','Trim','Adjust wing tabs')+button('log','Log','Compare flights')+'</nav>'+
   '<div class="gl-status" aria-live="polite"><div><strong></strong><span></span><small></small></div>'+button('fast','2×','Toggle fast flight')+button('again','Again')+'</div>'+
   '<div class="gl-tune" hidden>'+
    '<b>Wing trim</b><small>Adjust the bank to straighten a turn. Raise the tips for stability.</small>'+
    '<canvas width="252" height="92" aria-hidden="true"></canvas>'+
    '<div>'+button('left','←','Trim left')+'<span></span>'+button('right','→','Trim right')+'</div>'+
    '<div>'+button('lower','↓','Lower nose')+'<span></span>'+button('raise','↑','Lift nose')+'</div>'+
    '<div>'+button('down','−','Bend tips down')+'<span></span>'+button('up','+','Bend tips up')+'</div>'+
    '<div>'+button('level','Flatten')+button('done','Done')+'</div></div>'
  host.appendChild(root)
  const find=q=>root.querySelector(q),bt=k=>find('[data-plane="'+k+'"]')
  const canvas=find('canvas')
  let g=canvas.getContext('2d',{alpha:false})
  const tune=find('.gl-tune'),status=find('.gl-status'),title=find('strong'),note=find('.gl-status span')
  // The plane normally waiting by the chimes is now in your hand.
  const room={...s,room:'deck',discover:{...s.discover,paperPlanes:null}}
  const v={viewCenter:480,fade:0,fx:{}}
  const trays=[],loaded=[],pending=[]
  let destroyed=false,raf=0,prev=0,t=0,drag=null,phase='ready',flight=null,age=0
  let angle,power,hook=0,wind=air(0,0,0),rest=0,goal=0
  let dog=82,camera=0,back=0,lastX=0,w=960,H=540,tip=false
  let log=null,valley=startsInValley(book),fast=false
  // A hard valley release shouldn't carry over to a short shot at the basket.
  // Use the older shared aim only for the lane the player returns to.
  const initial=valley?'valley':'distance'
  function aim(mode){
   const last=p.aim?.[mode]??(mode==='distance'?p.aim?.basket:null)??(!p.aim&&mode===initial?p:null)
   angle=clamp(last?.angle??8,-26,40)
   power=clamp(last?.power??.48)
  }
  aim(initial)
  let stick=null
  let hand=window.PaperThrow.grip(p)
  const stunt=Airframe.profile(p).fin>.68
  const held=new Map(),taps=PaperThrow.rollTaps()
  const coarse=window.matchMedia('(pointer: coarse)').matches
  const flying=()=>valley&&(phase==='fly'||phase==='toss')
  // Steering that runs on past the landing leaves the result on show.
  const landed=()=>valley&&phase==='result'&&age<1.3
  function centreStick(){
   held.clear();taps.reset();stick=null
  }
  function keyUp(e){
   const k=e.key.toLowerCase()
   if((k==='arrowleft'||k==='arrowright')&&held.has(k)&&!PaperThrow.isTap(e.timeStamp-held.get(k),0))taps.reset()
   held.delete(k)
  }
  function pilot(){
   window.ValleyFlight.steer(flight,stick?stick.nose:+held.has('arrowup')-held.has('arrowdown'))
  }
  function tryRoll(side,time,source){
   const strength=taps.tap(side,time,source)
   if(!strength)return
   if(phase!=='fly'||!window.ValleyFlight.flick(flight,strength))return
   const turn=flight.pilot.snap
   if(turn.full)api.fx('paperSweep',.49,turn.side*.52)
  }
  function cue(){
   const pilot=flight.pilot
   if(pilot.rolled&&flight.t-pilot.rolled<1.05){
    if(flight.rollSides===3&&flight.rolls===2)return 'Rolled both ways'
    return flight.rolls===1?(flight.rollSides===1?'Left roll':'Right roll'):flight.rolls+' rolls'
   }
   if(pilot.bankOnly&&flight.t-pilot.bankOnly<1.4)return 'Too slow to roll · Dive for speed'
   if(flight.looped&&flight.t-flight.looped<1.2)return flight.loops>1?flight.loops+' loops':'Loop!'
   if(flight.lastCore&&flight.t-flight.lastCore<1.1)
    return flight.cores===1?'Caught an updraft':flight.cores+' updrafts'
   if(flight.stalling)return 'Stall · Ease the nose down'
   if(flight.rising>1.2)return pilot.trim>.25?'Riding the rising air':'Nose up to ride the rising air'
   if(pilot.trim<-.35&&flight.speed>pilot.cruise*1.45&&!book.valleyLoops)return 'Now pull up hard to loop'
   if(!flight.piloted&&flight.t<4.2)return coarse?'Drag up to climb · Down to dive':'↑ Climb · ↓ Dive'
   if((book.outings||0)<4&&!book.valleyLoops&&flight.t>4.2&&flight.t<7)return 'Dive for speed, then pull up to loop'
   if((book.outings||0)<6&&!book.valleyRolls&&flight.t>8&&flight.t<11)
    return coarse?'Double-tap either side to roll':'Roll · Double-click either side or tap ← / → twice'
   return ''
  }
  const award=find('.gl-status small')
  const hasLog=()=>!!(valley?p.valleyLog:p.log)?.length
  let visible=false,failed=false,unavailable=false,retryAt=0
  const sound=(name,value=.45)=>api.fx(name,value)
  const focus=()=>canvas.focus({preventScroll:true})
  const active=()=>phase==='toss'||phase==='fly'||phase==='land'||phase==='return'
  function fit(){
   const r=root.getBoundingClientRect()
   const inset=clamp(r.width/r.height,.53,2.92)
   const height=min(r.height,r.width/.53)
   // An upright phone shows more of the drop as well as more of the way
   // ahead. The porch keeps its own height, with the boards near the thumb.
   H=valley&&inset<.86?round(min(870,456/inset)/3)*3:540
   w=round(H*4/3*inset)*.75
   canvas.width=round(w*4/3);canvas.height=H*4/3
   canvas.style.width=w/H*height+'px'
   canvas.style.height=height+'px'
   // A tall phone leaves a margin. Most of it goes below, so three lines of
   // results stay off the edge of the picture.
   canvas.style.top=round(height/2+(r.height-height)*.36)+'px'
   g??=canvas.getContext('2d',{alpha:false})
   if(!g)return
   g.imageSmoothingEnabled=false
   g.scale(4/3,4/3)
   if(flight&&!valley)camera=clamp(origin+flight.x*scale-w*.45,0,1920-w)
  }
  const watch=new ResizeObserver(fit)
  watch.observe(root);fit()
  function load(n){
   const k=+n
   if(loaded[k]||pending[k])return
   pending[k]=true
   api.loadDeck().catch(()=>null).then(img=>{
    if(destroyed)return
    pending[k]=false
    if(img){loaded[k]=img;failed=false}
    else if(!loaded[1-k])failed=true
    refresh()
   })
  }
  const setting=r=>round(r.power*100)+'% · '+round(r.angle)+'°'
  function prompt(){
   if(unavailable)return ['The view is unavailable.','']
   if(failed)return ['The deck couldn’t load.','']
   if(!visible)return [valley?'Opening the valley…':'Opening the deck…','']
   if(phase==='result'){
    const first=flight.landing||flight
    let result=meters(first.x)+' · '+first.t.toFixed(2)+' s'
    if(valley&&flight.loops)result+=' · '+flight.loops+(flight.loops===1?' loop':' loops')
    if(valley&&flight.rolls)result+=' · '+flight.rolls+(flight.rolls===1?' roll':' rolls')
    if(flight.hit==='basket')result=goal+' m · '+(book.run>1?book.run+' in a row':'Caught')
    else if(tried(flight))result=goal+' m basket · '+setting(flight)
    return [result,feedback(flight)]
   }
   if(phase==='toss'||phase==='fly'||phase==='land')return [meters((flight.landing||flight).x),valley?'':setting(flight)]
   if(drag)return ['Flick right','']
   if(tip){
    const wrist=hook?(hook<0?' · Wrist left':' · Wrist right'):''
    return [round(power*100)+'% · '+round(angle)+'°'+wrist,'Space to throw']
   }
   if(valley){
    const seen=book.spots?.length||0,all=Object.keys(window.ValleyFlight.places).length
    return [book.valleyBest?'Best · '+meters(book.valleyBest):'Valley',
     seen>1?'Landed in '+seen+' of '+all+' places. '+handWords('Flick right to launch.','Space to throw.'):handWords('Flick right to launch off the deck. Angle up or down to aim.','↑ ↓ aim off the deck. ← → set strength. Space to throw.')]
   }
   const target=p.best?'Best · '+meters(p.best):window.PaperFold.model.plans[p.design].name
   if(phase==='look')return ['Basket · '+goal+' m','Land inside it, or fly right over.']
   return [target,stunt?handWords('Flick right fast. Curl up at the end to roll.','Set full strength. Q or E curls the wrist to roll.'):'Basket at '+goal+' m. '+handWords('Flick right, up or down to aim.','↑ ↓ aim. ← → set strength. Space to throw.')]
  }
  function refresh(){
   const done=phase==='result'
   root.classList.toggle('gl-wait',!visible)
   status.setAttribute('aria-live',active()||drag?'off':'polite')
   root.classList.toggle('gl-air',active())
   root.classList.toggle('gl-pilot',flying())
   root.classList.toggle('gl-drag',!!drag)
   status.hidden=!tune.hidden
   bt('again').hidden=!(done||failed||unavailable)
   bt('again').textContent=failed||unavailable?'Retry':flight?.hit==='basket'?'Next basket':'Again'
   bt('log').hidden=!hasLog()
   bt('fast').hidden=!valley||phase!=='fly'
   bt('fast').setAttribute('aria-pressed',String(fast))
   bt('fast').textContent=fast?'1×':'2×'
   const earned=done&&flight.earned
   award.textContent=earned?.length?(earned.length>1?'New plans · ':'New plan · ')+earned.join(', '):''
   for(const id of ['trim','distance','valley','log'])bt(id).disabled=active()||!visible
   if(unavailable)bt(valley?'distance':'valley').disabled=false
   bt('trim').setAttribute('aria-pressed',String(!tune.hidden))
   bt('valley').setAttribute('aria-pressed',String(valley))
   bt('distance').setAttribute('aria-pressed',String(!valley))
   const [a,b]=prompt()
   title.textContent=a;note.textContent=b
  }
  function trim(){
   const text=tune.querySelectorAll('span')
   tune.querySelector('small').textContent=valley?
    'Even out the bank for a longer glide. Raise the tips to settle, lower them for quicker rolls.':stunt?
    'For a roll, set Tips down to 8 or 10 and throw fast.':
    'Adjust the bank to straighten a turn. Raise the tips for stability.'
   text[0].textContent=p.trim?(p.trim<0?'Left ':'Right ')+round(abs(p.trim)*10):'Bank even'
   text[1].textContent=p.flap?(p.flap<0?'Nose down ':'Nose up ')+round(abs(p.flap)*10):'Nose level'
   const tips=p.dihedral||0
   text[2].textContent=tips?(tips<0?'Tips down ':'Tips up ')+round(abs(tips)*10):'Tips at rest'
   for(const [a,b,n] of [['left','right',p.trim],['lower','raise',p.flap],['down','up',tips]]){
    bt(a).disabled=n<=-1;bt(b).disabled=n>=1
   }
   bt('level').disabled=!(p.trim||p.flap||tips)
   window.PlaneArt.plan(tune.querySelector('canvas').getContext('2d'),p)
  }
  function closeLog(){
   if(!log)return
   log.destroy();log=null;sound('page');focus();refresh()
  }
  const basketOffscreen=()=>origin+goal*scale+66>start()+w
  // The basket lives on the deck. It only moves along after a catch.
  function setGoal(){goal=valley?0:distanceFor(s.day,book.landings||0)}
  // A quick second throw can begin before the camera gets home.
  function finishPan(){
   if(phase!=='look'&&phase!=='return')return
   phase='ready';camera=start();age=0;refresh()
  }
  function reset(preview=false){
   centreStick();hook=0;hand=window.PaperThrow.grip(p)
   age=0;back=camera;tip=false;dog=82;rest=0;fast=false
   setGoal();ValleySide.rewind()
   const showBasket=goal&&(preview||flight?.hit==='basket')&&basketOffscreen()
   phase=showBasket?'look':!valley&&camera>start()+2&&!s.calm?'return':'ready'
   flight=null
   refresh();focus()
  }
  function act(id){
   if(log)return
   if(id==='desk'){onReturn();return}
   if(id==='fast'&&valley&&phase==='fly'){fast=!fast;refresh();focus();return}
   if(drag||active())return
   if(id==='log'){
    if(hasLog()){
     sound('page');log=window.FlightNotes.open(root,p,api,closeLog,valley)
    }
    return
   }
   if(id==='again'){
    if(unavailable||failed){
     unavailable=failed=false;fit();retryAt=0;refresh();return
    }
    sound('page');reset();return
   }
   if(id==='distance'||id==='valley'){
    if(unavailable)unavailable=false
    const next=id==='valley'
    if(valley!==next){
     if(valley)window.ValleySide.clear()
     valley=next;aim(id);camera=0
     if(!loaded[0]&&!loaded[1])visible=false
     fit()
    }
    // Older saves remember the basket as a mode of its own.
    delete book.basket
    book.valley=valley
    tune.hidden=true
    reset(true);api.save();sound('click');return
   }
   if(id==='trim'||id==='done'){
    tune.hidden=!tune.hidden
    if(!tune.hidden)trim()
    else if(phase==='result')reset()
    sound('page');refresh();focus();return
   }
   if(tune.hidden)return
   if(id==='level')p.dihedral=p.flap=p.trim=0
   else if(id==='up'||id==='down')p.dihedral=nearest(clamp((p.dihedral||0)+(id==='down'?-.2:.2),-1,1))
   else if(id==='left'||id==='right')p.trim=nearest(clamp((p.trim||0)+(id==='left'?-.1:.1),-1,1))
   else p.flap=nearest(clamp((p.flap||0)+(id==='lower'?-.1:.1),-1,1))
   sound('cloth',.32);trim();api.save();focus()
  }
  for(const b of root.querySelectorAll('[data-plane]'))
   api.bindTap(b,()=>{if(!b.disabled)act(b.dataset.plane)})
  function throwSound(name,strength){
   api.fx(name,.35+.65*strength,-.35)
  }
  function toss(release){
   if(!visible||phase!=='ready')return
   centreStick()
   if(release)power=release.power
   phase='toss';age=0;tip=false
   angle=release?.angle??angle
   p.aim??={}
   p.aim[valley?'valley':'distance']={power,angle}
   flight=throwPlane(p,power,wind,goal,valley,release||{angle,hook})
   flight.stroke=PaperThrow.stroke(hand,power,!release,s.calm)
   flight.cant=hand.roll+(release?0:.23*hook)
   const exit=hold(poseAt(1,0),flight.theta,0)
   flight.hand={x:exit.x-origin-shift(),y:exit.y-base+flight.y*scale}
   hook=0
   if(!flight.stroke.wind){
    throwSound('paperSweep',power)
    flight.stroke.swept=true
   }else throwSound('paperGrip',power)
   window.FlightNotes.sample(flight)
   refresh()
  }
  function down(e){
   if(log||!tune.hidden||e.button!==0||drag||!visible)return
   if(flying()){
    if(stick)return
    focus();e.preventDefault();canvas.setPointerCapture(e.pointerId)
    const rect=canvas.getBoundingClientRect()
    stick={id:e.pointerId,x:e.clientX,y:e.clientY,nose:0,center:e.clientY,
     startY:(e.clientY-rect.y)*H/rect.height,press:e.timeStamp,travel:0,
     side:e.clientX<rect.x+rect.width/2?-1:1,
     cx:(e.clientX-rect.x)*w/rect.width,
     span:clamp(min(rect.width,rect.height)*.18,44,92),scale:H/rect.height}
    move(e);return
   }
   // A throw started on the landing view is still a throw. A tap
   // without a stroke simply brings the plane back to the hand.
   if(landed())return
   if(phase==='result')reset()
   finishPan()
   if(phase!=='ready')return
   focus();e.preventDefault();canvas.setPointerCapture(e.pointerId)
   const span=min(352,canvas.clientWidth*.53,canvas.clientHeight*.58)
   drag={id:e.pointerId,samples:[],span,start:e.clientX,travel:0,top:e.clientY,angle,unit:H/canvas.getBoundingClientRect().height}
   tip=false;refresh();move(e)
  }
  function steerPointer(pt){
   PaperThrow.steer(stick,pt.clientX,pt.clientY)
   stick.cy=stick.startY+(stick.center-stick.y)*stick.scale
  }
  function move(e){
   if(stick?.id===e.pointerId){
    for(const pt of e.getCoalescedEvents?.()||[])steerPointer(pt)
    steerPointer(e)
    return
   }
   if(drag?.id!==e.pointerId)return
   drag.travel=clamp((e.clientX-drag.start)/drag.span,-1,1)
   if(!drag.braced&&drag.travel<-.09){
    drag.braced=true
    throwSound('paperGrip',.72)
   }
   const sample=pt=>drag.samples.push({x:pt.clientX,y:pt.clientY,t:pt.timeStamp})
   for(const pt of e.getCoalescedEvents?.()||[])sample(pt)
   sample(e)
   if(drag.samples.length>256)drag.samples.splice(0,64)
   const r=drag.release=PaperThrow.deck(drag.samples,drag.span,stunt&&!valley)
   angle=r.valid?r.angle:drag.angle
   const aimed=r.valid?setting(r):'Flick right'
   if(title.textContent!==aimed)title.textContent=aimed
   drag.y=clamp((e.clientY-drag.top)*drag.unit,-93,75)
   drag.roll=(r.hook||0)*.22+clamp(-drag.y*.002,-.18,.18)
  }
  function up(e){
   if(stick&&(!e||stick.id===e.pointerId)){
    if(e?.type==='pointerup'&&phase==='fly'){
     move(e)
     if(PaperThrow.isTap(e.timeStamp-stick.press,stick.travel))
      tryRoll(stick.side,stick.press,e.pointerType)
     else taps.reset()
    }else taps.reset()
    stick=null;return
   }
   if(!drag||e&&e.pointerId!==drag.id)return
   if(e?.type==='pointerup')move(e)
   const release=drag.release
   const throwing=e?.type==='pointerup'&&release?.valid
   if(!throwing)angle=drag.angle
   drag=null
   if(throwing)toss(release)
   else refresh()
  }
  canvas.onpointerdown=down;canvas.onpointermove=move
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=up
  function key(e){
   if(e.altKey||e.metaKey||e.ctrlKey)return false
   const k=e.key.toLowerCase()
   if((k===' '||k==='enter')&&e.target instanceof HTMLButtonElement)return false
   if(log){
    if(k==='tab')return false
    if(!e.repeat&&['l','escape','enter',' '].includes(k))closeLog()
    return true
   }
   if(k==='escape'&&tune.hidden)return false
   if(valley&&(k==='q'||k==='e'))return true
   if(!['q','e','escape','arrowleft','arrowright','arrowup','arrowdown',' ','enter','t','r','d','l','v','+','-','='].includes(k))return false
   if(!visible&&!e.repeat){
    if(k==='d')act('desk')
    if((failed||unavailable)&&(k===' '||k==='enter'))act('again')
    return true
   }
   if(flying()&&k.startsWith('arrow')){
    if(e.repeat||held.has(k))return true
    if(phase==='fly'&&(k==='arrowleft'||k==='arrowright'))tryRoll(k==='arrowleft'?-1:1,e.timeStamp,'key')
    else taps.reset()
    held.set(k,e.timeStamp);return true
   }
   if(!e.repeat&&phase==='fly'&&valley&&k===' '){act('fast');return true}
   if(!e.repeat&&phase==='return')finishPan()
   if(drag||active()||!visible)return true
   if(e.repeat&&!k.startsWith('arrow'))return true
   if(k==='d')act('desk')
   else if(k==='l')act('log')
   else if(k==='v')act(valley?'distance':'valley')
   else if(k==='t'||!tune.hidden&&['escape','enter',' '].includes(k))act('trim')
   else if(!tune.hidden){
    const action={arrowdown:'lower',arrowup:'raise',arrowleft:'left',arrowright:'right',r:'level','+':'up','=':'up','-':'down'}[k]
    if(action)act(action)
   }else{
    if(phase==='result'){
     if(e.repeat||k.startsWith('arrow')&&landed())return true
     reset()
     if(k==='enter'||k===' ')return true
    }
    finishPan()
    if(k==='enter'||k===' ')toss()
    else if(k.startsWith('arrow')||k==='q'||k==='e'){
     if(k==='q'||k==='e'){
      const side=k==='q'?-1:1
      hook=hook===side?0:side
     }else if(k==='arrowup'||k==='arrowdown'){
      angle=clamp(round(angle)+(k==='arrowup'?1:-1),-26,40)
     }else power=clamp(power+(k==='arrowleft'?-.02:.02))
     tip=true;refresh()
    }
   }
   return true
  }
  const start=()=>clamp(154-w*.24,0,56)
  const night=()=>s.minute>=1110||s.minute<325
  function settle(){
   centreStick()
   const plans=window.PlaneAwards.list({flight:book})
   bookFlight(book,p,flight)
   flight.earned=window.PlaneAwards.list({flight:book}).filter(id=>!plans.includes(id))
    .map(id=>window.PaperFold.model.plans[id].name)
   const caught=flight.hit==='basket'
   phase='land';age=0
   sound(caught||flight.hit==='trees'?'cloth':flight.hit==='water'?'splash':['floor','meadow','nest','porch'].includes(flight.hit)?'page':'peg',.46)
   if(caught||flight.record||flight.found||flight.earned.length)sound('chime',.45)
   api.save()
  }
  function tick(dt){
   t+=dt;age+=dt
   if(phase==='ready')PaperThrow.carry(hand,dt,drag?.travel,drag?.y,drag?.roll)
   const strength=ValleyDay.at(s).wind
   wind=valley?window.ValleyFlight.breeze(s):air(s.elapsed,s.day,strength)
   if(phase==='look'){
    const dest=origin+goal*scale-w*.52
    // Continue from the last catch when moving to an offscreen basket.
    const u=clamp(age/1.85)
    const from=mix(back,start(),clamp(u*2))
    camera=mix(from,clamp(dest,start(),1920-w),s.calm?1:sin(PI*u)**2)
    if(dest<=start()+4||age>1.85){camera=start();phase='ready';age=0;refresh()}
   }
   if(phase==='return'){
    const u=clamp(age/.52)
    camera=mix(back,start(),u*u*(3-2*u))
    if(u===1){phase='ready';refresh()}
   }
   if(phase==='ready'){
    camera=start();return
   }
   if(phase==='toss'){
    const stroke=flight.stroke
    if(!stroke.swept&&age>=stroke.wind){
     throwSound('paperSweep',power);stroke.swept=true
    }
    if(age<stroke.duration)return
    dt=age-stroke.duration
    throwSound('paperRelease',power)
    phase='fly';age=0;refresh()
   }
   if(phase==='fly'){
    // Ease the camera through a fast roll so the underside is readable.
    // The stopwatch and trace still use the same 120 Hz simulation.
    if(valley)pilot()
    const cores=flight.cores,loops=flight.loops
    const rate=valley?(fast?2:1):.86+.14*flight.kick*clamp((.39-flight.t)/.18)
    rest+=dt*(rate-(valley?0:.37*clamp((abs(flight.spin)-4)/10)))
    const hops=flight.bounces
    while(rest>=frame&&!flight.hit){
     step(flight);rest-=frame
     window.FlightNotes.sample(flight)
    }
    if(valley){
     if(flight.cores>cores)sound('chime',.27)
     if(flight.loops>loops)api.fx('paperSweep',.6)
     thread()
     const brief=cue()
     if(note.textContent!==brief)note.textContent=brief
    }
    if(flight.bounces!==hops)sound('page',.29)
    if(flight.hit)settle()
    const m=meters((flight.landing||flight).x)+(valley?' · '+flight.t.toFixed(1)+' s':'')
    if(title.textContent!==m)title.textContent=m
   }
   if(valley)ValleySide.follow(flight,dt,w,H,s.calm)
   if(phase==='land'&&age>.52){phase='result';refresh()}
   if(flight&&!valley&&phase!=='toss'){
    const x=origin+flight.x*scale
    // Let the hand clear the frame naturally, then lead by half a bay.
    const caught=flight.hit==='basket'
    const focus=caught?origin+flight.bucket*scale:x
    const delta=focus-camera-w*(caught&&w<380?.55:.41)
    if(delta>0||caught)camera+=delta*(1-exp(-dt*(caught?7:18)))
    camera=clamp(camera,start(),1920-w)
    const stop=focus-(caught?92:75)
    if(flight.t>.24&&dog<stop)dog+=min(stop-dog,dt*345)
   }
  }
  // Keep a short pale thread behind a fast dive or a loop.
  function thread(){
   const f=flight,strong=clamp((f.speed/f.pilot.cruise-1.2)/.5)
   const trail=f.trail??=[],prior=trail[trail.length-1]
   if(prior&&hypot(f.x-prior[0],f.y-prior[1])<.12)return
   trail.push([f.x,f.y,max(strong,clamp(f.turned-.8))])
   if(trail.length>46)trail.shift()
  }
  // The view past the railing has the hour and the weather it has when he
  // is only standing there.
  function rain(){
   if(!night()){
    const sky=WeatherArt.hour(room)
    WeatherArt.lowSun(g,0,0,1920,279,sky.low,sky.dawn)
    WeatherArt.moonlight(g,0,0,1920,279,sky.night*.7)
    WeatherArt.overcast(g,0,0,1920,279,room.rain)
   }
   if(room.rain<.03)return
   g.fillStyle=night()?'#779ad17d':'#c0e0f876'
   for(let i=0;i<480*room.rain;i++){
    const y=(i*977+(s.calm?0:t*360))%263,x=(i*73.15+y*.08)%1920
    if(x>camera&&x<camera+w)g.fillRect(snap(x),snap(y),.75,5)
   }
  }
  function chalk(){
   g.save();g.scale(.75,.75)
   const {line,dot}=SceneRaster.pens(g)
   const pale='#ffe7abbe',shade='#341720ad'
   const y=round((base+42)*4/3)
   for(let m=0;m<=21;m++){
    const x=round((origin+m*scale)*4/3)
    if(x+30<camera/.75||x-30>(camera+w)/.75)continue
    line(x-2,y+2,x+1,y-(m%5?5:12),shade)
    line(x-3,y+1,x,y-(m%5?6:13),pale)
    if(m%5===0){
     g.font='bold 13px Cedar,monospace';g.textAlign='center'
     g.fillStyle=shade;g.fillText(m+'m',x-1,y+17)
     g.fillStyle=pale;g.fillText(m+'m',x-2,y+16)
    }
   }
   if(p.best){
    const x=round((origin+p.best*scale)*4/3)
    for(let i=0;i<9;i++)dot(x-i,y-3-i,'#ffcf6d',1+2*i)
    dot(x-8,y-12,'#fff2b6',18)
   }
   g.restore()
  }
  // The crease unloads as air gets under the wings. Damping is
  // measured from the actual release, independent of display rate.
  function flex(){
   if(s.calm||flight?.hit)return 0
   if(!flight||phase==='toss')return -3*abs(extension())
   return 4*(flight.drive?.load||0)*flight.kick+(8*flight.power*sin(29*flight.t)-3*cos(29*flight.t))*exp(-7*flight.t)
  }
  function extension(){
   if(!flight)return hand.x
   return phase==='toss'?flight.stroke.at(age):1
  }
  // In Valley he stands at the open end of the same porch.
  const shift=()=>valley?ValleySide.model.hand-origin:0
  function poseAt(reach,after){
   const back=max(0,-reach)
   const stroke={x:-122*back,y:clamp(hand.y-27*back,-93,75)}
   return SkimThrow.paperPose(stroke,after??(max(0,reach)-1),angle*rad,t,s.calm,s.boots)
  }
  function hold(pose,a,roll){
   const edge=PlaneArt.pinch(p,a,roll)
   return {x:snap(154+shift())+pose.grip[0]*.75-edge.x,y:snap(base)+pose.grip[1]*.75-edge.y}
  }
  function gripOffset(){
   // The camera picks up the measured flight at the fingertip.
   const k=exp(-21*flight.t*flight.t)*(flight.hit?1-clamp(age/.25):1)
   return {x:flight.hand.x*k,y:flight.hand.y*k}
  }
  function guide(x,y){
   if(!tip||phase!=='ready'||!tune.hidden)return
   const a=angle*rad
   g.save()
   const n=3+round(12*power),gap=clamp((w+(valley?ValleySide.view(w,H).x:camera)-x-40)/14,2,9)
   for(let i=0;i<n;i++){
    const u=snap(x+(33+gap*i)*cos(a)),v=snap(y-(33+gap*i)*sin(a))
    g.fillStyle='#260f1da8';g.fillRect(u-1.5,v-1.5,5.25,5.25)
    g.fillStyle=i===n-1?'#ffad49':'#fff2c9'
    g.fillRect(u-.75,v-.75,3,3)
   }
   g.restore()
  }
  // The far end of the porch, and whoever is standing on it.
  function drawValley(img,now,dark,dusk){
   const f=phase==='toss'?null:flight,at=154+shift()
   ValleySide.draw(g,room,p,{flight:f,w,H,t:now,age:phase==='result'?9:age,dark,dusk,stick,flex:flex(),
    grip:f?gripOffset():null,time:f?(f.wind.clock||0)+f.t+(f.hit?t-(f.stopped??=t):0):s.elapsed,
    scene:{
     floor(c){if(room.deckArt==='refined')DeckBoards.draw(c,Terrace.floor(img),room,now,img.key==='deck-night');else Terrace.front(c,img,room,v,now,dark)},
     front(c){
      v.viewCenter=1500;Terrace.front(c,img,room,v,now,dark)
      Discover.paint('furnishings',c,room,v,now,dark,dusk);GardenArt.room(c,room,v,now,dark,dusk)
     },
     people(c){
      const stance=poseAt(extension(),!f?null:clamp(f.t/.61))
      c.save();c.translate(1560,0);streamer(c,now,wind,dark);c.restore()
      Daylight.actor(c,room,at,base,{paperPose:stance,dir:'right',t:now,calm:s.calm},false,null,v)
      Daylight.actor(c,room,at-86,base+25,{pose:!f?'sit':phase==='result'&&(f.found||f.record)?'happy':'tilt',dir:'right',t:now},true,null,v)
      if(f)return
      const reach=extension(),advance=max(0,reach)
      const a=angle*rad+advance*(flight?.attack||0),roll=flight?flight.cant*(1-advance):hand.roll
      const {x,y}=hold(stance,a,roll)
      paper(c,p,x,y,a,roll,dark,1,0,flex(),null)
      guide(x,y)
     }
    }})
  }
  function draw(){
   const dark=night(),idx=+dark
   // If the light changes mid-flight, keep the old plate while loading
   // the new one. Avoid repeatedly requesting missing art every frame.
   if(!loaded[idx]&&!pending[idx]&&!failed&&(t>=retryAt||!loaded[1-idx])){
    retryAt=t+30
    load(dark)
   }
   const img=loaded[idx]||loaded[1-idx]
   if(!img){
    g.fillStyle='#211820';g.fillRect(0,0,w,H)
    paper(g,p,w*.5,232,.18,.05,false,2)
    return
   }
   if(!visible)tick(0)
   // Same carpentry, drips, pots, shadows and parallax as the walkable deck.
   Object.assign(room,{elapsed:s.elapsed,rain:s.rain,minute:s.minute,day:s.day,weather:s.weather})
   const dusk=room.minute<510,now=s.calm?1:t
   v.viewCenter=camera+w/2;v.t=t;v.air=ValleyDay.at(room)
   if(valley){
    drawValley(img,now,dark,dusk)
    if(!visible){visible=true;refresh()}
    return
   }
   g.save();g.translate(-snap(camera),0)
   Terrace.paint(g,img,s.cup==='deck'&&!s.discover?.pottery?.cups?.length,room,v,now,dark,dusk,true,null,rain)
   Discover.paint('furnishings',g,room,v,now,dark,dusk)
   GardenArt.room(g,room,v,now,dark,dusk)
   if(!dark){
    if(dusk||s.minute>=1020){g.fillStyle='#ee702020';g.fillRect(camera,0,w,540)}
    if(s.rain){g.fillStyle='rgba(31,47,84,'+s.rain*.23+')';g.fillRect(camera,0,w,540)}
    const late=WeatherArt.hour(room).night
    if(late){g.fillStyle='rgba(26,20,56,'+late*.34+')';g.fillRect(camera,0,w,540)}
   }
   streamer(g,now,wind,dark);chalk()
   const flying=phase==='fly',moving=phase==='toss'||flying&&flight.t<.17
   const ready=!flight||phase==='toss',reach=extension()
   const stance=camera<259?poseAt(reach,ready?null:clamp(flight.t/.61)):null
   if(stance)Daylight.actor(g,room,154,base,{paperPose:stance,dir:'right',t,calm:s.calm},false,null,v)
   if(phase==='return'||phase==='look'||phase==='ready'||moving||!flight)lastX=dog
   const chase=dog-lastX>.5
   if(dog>camera-60&&dog<camera+w+60)Daylight.actor(g,room,dog,base+25,
    {pose:chase?'walk':phase==='result'?flight.hit==='basket'?'happy':'sniff':flight?'tilt':'sit',
     dir:'right',t:now,stride:dog/64%1},true,null,v)
   lastX=dog
   const basket=origin+goal*scale
   const layer=n=>{
    if(goal)g.drawImage((trays[idx]??=hamper(dark))[n],snap(basket-60),snap(base-63),120,87)
   }
   const f=flight
   let x=origin,y=base,a=0,roll=0,h=1.32,z=0
   if(ready){
    if(!stance){layer(0);layer(1);g.restore();return}
    const advance=max(0,reach)
    a=angle*rad+advance*(f?.attack||0)
    roll=f?f.cant*(1-advance):hand.roll+(drag?0:.23*hook)
    const held=hold(stance,a,roll)
    x=held.x;y=held.y
   }else{
    const grip=gripOffset()
    const land=f.hit?clamp(age/.41):0
    const rimHit=f.hit==='lip',caught=f.hit==='basket'
    let wobble=0
    h=f.y;z=f.z;x+=scale*f.x
    if(f.hit){
     const bounce=sin(land*PI)
     if(f.hit==='floor'){x+=land*5;h=mix(h,.04,land)}
     else if(caught){
      // The folded towel cushions the plane in the mouth of the basket.
      h=rim-.11*land-.045*bounce
      x=mix(x,basket,.62*land);z*=1-land
     }
     else{
      h=max(.04,h*(1-land*land)+.11*bounce)
      x+=land*(rimHit&&x>basket?1:-1)*16
      wobble=.33*sin(land*PI*2)
     }
    }
    a=mix(f.theta,-.08,land)+wobble;roll=atan2(sin(f.roll),cos(f.roll))*(1-land)
    y=base+z*lane-h*scale
    if(!caught){
     g.fillStyle='rgba(25,12,24,'+(.46/(1+h))+')'
     g.beginPath();g.ellipse(x+grip.x-8*h,base+z*lane,17+4*h,4+1.5*h,0,0,PI*2);g.fill()
    }
    x+=grip.x;y+=grip.y
   }
   if(ready){
    g.fillStyle='#2e121937'
    g.beginPath();g.ellipse(x-9,base,18,4,0,0,PI*2);g.fill()
   }
   // Positive drift is toward the camera. The front rim masks a
   // catch, but never a sheet that passed in front of the basket.
   const behind=goal&&z< -mouth&&h<rim+.17
   const inFront=goal&&z>mouth&&h<rim+.17
   if(!behind)layer(0)
   if(inFront)layer(1)
   paper(g,p,x,y,a,roll,dark,1,ready?0:atan2(f.w,max(.8,f.u)),flex(),ready||s.calm?null:f)
   if(behind)layer(0)
   if(!inFront)layer(1)
   guide(x,y)
   g.restore()
   if(!visible){visible=true;refresh()}
  }
  // A lost display or missing drawing module must never leave live
  // controls over a black frame. Pause here until retry or a mode change.
  function suspend(){
   if(destroyed)return
   window.ValleySide?.clear()
   drag=flight=null;phase='ready';visible=false;unavailable=true
   tune.hidden=true;centreStick();hand=window.PaperThrow.grip(p)
   refresh()
  }
  canvas.addEventListener('contextlost',suspend)
  canvas.addEventListener('contextrestored',()=>{
   if(!destroyed&&unavailable){unavailable=false;fit();refresh()}
  })
  function loop(stamp){
   if(destroyed)return
   raf=requestAnimationFrame(loop)
   const dt=prev?clamp((stamp-prev)/1000,0,.095):0;prev=stamp
   if(unavailable||log||document.hidden||!root.isConnected)return
   try{
    if(!g||g.isContextLost?.()){suspend();return}
    if(visible&&tune.hidden)tick(dt)
    draw()
   }catch(error){
    console.error('Could not draw paper flight',error)
    suspend()
   }
  }
  function blur(){prev=0;centreStick();up()}
  window.addEventListener('keyup',keyUp)
  window.addEventListener('blur',blur)
  document.addEventListener('visibilitychange',blur)
  setGoal()
  if(goal&&basketOffscreen())phase='look'
  load(night())
  refresh();focus()
  raf=requestAnimationFrame(loop)
  return {key,destroy(){
   window.ValleySide?.clear()
   destroyed=true;log?.destroy();cancelAnimationFrame(raf);watch.disconnect()
   SceneRaster.release(canvas,...trays.filter(Boolean).flat())
   window.removeEventListener('keyup',keyUp)
   window.removeEventListener('blur',blur)
   document.removeEventListener('visibilitychange',blur)
   root.remove()
  }}
 }
 return {open,model:{basket,startsInValley,air,launch,throwPlane,step,frame,distanceFor,bookFlight,feedback,tried},hamper}
})()
