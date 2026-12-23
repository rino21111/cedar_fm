/* What the player's body does on the way into something, and on the way out.
   Each entry says where to stand, which way to face and what the hands
   reach for. A clip runs for about half a second before its close-up opens
   and finishes in the room after it closes. Nothing here changes a save:
   the game asks for a pose and draws it. */
window.Acting=(()=>{
 'use strict'
 const {sin,cos,PI,round,floor,max,min,abs}=Math
 const grid=SceneRaster.scale,tau=2*PI
 const clamp=(v,a=0,b=1)=>max(a,min(b,v))
 const ease=t=>(t=clamp(t),t*t*(3-2*t))
 const go=(t,a,b)=>ease((t-a)/(b-a))
 const mix=(a,b,k)=>a+(b-a)*k
 const arc=(from,to,k,lift=6)=>({x:mix(from[0],to[0],k),y:mix(from[1],to[1],k)-sin(PI*clamp(k))*lift})
 const pulse=(t,at,w)=>sin(PI*clamp((t-at)/w))
 // Where the hands hang. Side: forward is +x. Back and front: +x is the
 // right of the picture.
 const hang={side:{near:[1,-57],far:[4,-57]},back:{near:[22,-60],far:[-20,-60]},front:{near:[-21,-60],far:[22,-60]}}
 const to=(view,which,x,y,k,grip='fist',lift=6)=>k<=0?undefined:{...arc(hang[view][which],[x,y],k,lift),grip:k>.55?grip:'fist'}

 // ------------------------------------------------------------------ props
 const P={
  bowl(s,x,y){
   s.limb([[x-15,y-7,3],[x-9,y+3,4.6],[x+9,y+3,4.6],[x+15,y-7,3]],'cream',{edge:1.4})
   s.box(x-13,y-8,27,4,'#e2a24d');s.box(x-15,y-10,31,2,'#2a1a16');s.box(x-13,y-9,27,1,'#fff6dc')
   s.box(x-12,y,25,1,'#3b7a6f')
  },
  whisk(s,x,y,u,v){
   s.line(x,y,u,v,'#a63b20',3);s.line(x+(u-x)*.5,y+(v-y)*.5,u,v,'#d3d6d2',3);s.line(x+(u-x)*.6,y+(v-y)*.6,u,v,'#6c6f7a')
  },
  cake(s,x,y,turn,done){
   // Seen edge-on, a turning pancake is a line and then an oval.
   const h=max(1.7,abs(cos(turn))*7),c=done?['#4b2712','#a45225','#cf742c','#eea04f']:['#6b3a18','#d59a4e','#efbe6f','#ffe3a5']
   s.oval(x,y,13,h+1,c)
  },
  rod(s,x,y,a,bend=0,len=88){
   // Cork, reel and a tip that lags behind the wrist.
   let u=x-cos(a)*15,v=y-sin(a)*15
   s.line(u,v,x+cos(a)*8,y+sin(a)*8,'#2a1510',4)
   s.line(u,v,x+cos(a)*8,y+sin(a)*8,'#c98d53',2)
   s.oval(x-cos(a)*3+sin(a)*5,y-sin(a)*3+cos(a)*6,4.4,4.4,'steel')
   u=x+cos(a)*8;v=y+sin(a)*8
   for(let i=1;i<=8;i++){
    const f=i/8,b=a+bend*f*f,m=x+cos(b)*len*f,n=y+sin(b)*len*f
    s.line(u,v,m,n,'#20130f',i<5?3:2);s.line(u,v,m,n,i%3?'#a3622c':'#e8b25e')
    u=m;v=n
   }
   return [u,v]
  },
  thread(s,x,y,u,v,sag=0){
   let a=x,b=y
   for(let i=1;i<=18;i++){
    const f=i/18,m=mix(x,u,f),n=mix(y,v,f)+sin(PI*f)*sag
    s.line(a,b,m,n,'#f3f6eacc');a=m;b=n
   }
  },
  float(s,x,y){s.box(x-2,y-3,4,3,'#d5381f');s.box(x-2,y,4,3,'#fff4dc');s.box(x-2,y+3,4,1,'#2a1a16')},
  tongs(s,x,y,u,v,open=3){
   for(const k of [-1,1]){s.line(x,y,u,v+k*open,'#15131a',4);s.line(x,y,u,v+k*open,'#c3c6cb',2)}
  },
  stone(s,x,y){s.oval(x,y,6,4,['#1d1a22','#5a5d6b','#8b909c','#ccd0d2'])},
  pencil(s,x,y,u,v){s.line(x,y,u,v,'#2a1510',3);s.line(x,y,u,v,'#eab13e');s.dot(u,v,'#1c1418')},
  peel(s,x,y,a,len=74){
   const u=x+cos(a)*len,v=y+sin(a)*len
   s.line(x-cos(a)*34,y-sin(a)*34,u,v,'#22110d',4);s.line(x-cos(a)*34,y-sin(a)*34,u,v,'#c98647',2)
   s.limb([[u-cos(a)*4,v-sin(a)*4,3.5],[u+cos(a)*22,v+sin(a)*22,4.6]],'wood')
  },
  lens(s,x,y){
   // Side view of the pocket binoculars, held against the brow.
   s.limb([[x-8,y,4.4],[x+2,y,5]],'black');s.limb([[x+2,y,5.6],[x+11,y,6.2]],'black',{cut:true})
   s.box(x+9,y-5,2,10,'#8a8c98');s.box(x-5,y-4,7,1,'#6a6672')
  },
  finder(s,x,y){
   // The same camera from the front, with the lens in the middle.
   s.shape([x-11,y-8,x+11,y-8,x+11,y+7,x-11,y+7],'#3a3a45','#100e14','#22212b')
   s.box(x-10,y-7,21,3,'#b9bcc0');s.box(x-3,y-11,7,3,'#22212b')
   s.oval(x,y+1,6,6,'black');s.oval(x,y+1,3.4,3.4,['#1b2c3c','#35607c','#5d94b4','#cbe9f2'])
  },
  camera(s,x,y){
   s.shape([x-9,y-8,x+9,y-8,x+9,y+7,x-9,y+7],'#3a3a45','#100e14','#22212b')
   s.box(x-8,y-7,17,3,'#b9bcc0');s.box(x-3,y-11,7,3,'#22212b')
   s.limb([[x+9,y,5.2],[x+15,y,5.2]],'black',{cut:true});s.box(x+14,y-3,1,6,'#86b7d2')
  },
  mallet(s,x,y,u,v){s.line(x,y,u,v,'#22110d',3);s.line(x,y,u,v,'#c98647');s.oval(u,v,5,5,'red')},
  clay(s,x,y,k){
   const h=round(5+12*k),w=round(15-5*k)
   s.limb([[x,y-h,w*.62],[x,y,w*.8]],['#2b1713','#8b5744','#b87a5e','#dba585'])
  },
  seeds(s,x,y,t,dir=1){
   for(let i=0;i<13;i++){
    const u=(t-i*.012)*2.1
    if(u<0||u>1)continue
    s.box(x+dir*(12+i*3.1)*u*2.1,y-26*u*(1.1+i%4*.2)+(48+i%5*4)*u*u,2,2,i%3?'#e9bf68':'#8f5a26')
   }
  },
  paper(s,x,y,k){
   s.shape([x-12,y-9,x+2,y-7+k,x+2,y+9+k,x-12,y+7],'#f3e2b8','#2a1a16','#d9c08d')
   s.shape([x+2,y-7+k,x+15,y-10,x+15,y+6,x+2,y+9+k],'#fff1cf','#2a1a16','#e6cf9d')
   for(let i=0;i<4;i++){s.line(x-9,y-4+i*3,x-2,y-3+i*3,'#8c6b4b');s.line(x+5,y-4+i*3,x+12,y-6+i*3,'#8c6b4b')}
  }
 }

 // ------------------------------------------------------------- the gestures
 // c holds the aim point in stage pixels from the soles. In profile a
 // positive x is always in front of the player.
 const G={
  // One hand out to a switch, a dial or a handle, with a small press on contact.
  touch:{contact:.42,pose(c,t){
   const k=go(t,0,.28),press=pulse(t,.28,.2)*3
   if(c.view==='side')return {view:'side',far:to('side','far',c.x+press,c.y,k,'point'),lean:4*k,head:[k>.6?1:0,0]}
   const right=c.x>=0
   return {view:c.view,[c.view==='back'?(right?'near':'far'):(right?'far':'near')]:to(c.view,c.view==='back'?(right?'near':'far'):(right?'far':'near'),c.x,c.y-press,k,'point'),
    lean:c.x*.05*k,head:[round(clamp(c.x/22,-2,2)*k),0]}
  }},
  // Both hands settle on the work.
  settle:{contact:.42,pose(c,t){
   const k=go(t,0,.32),n=go(t,.06,.38),y=c.y??-100,w=c.w??34
   if(c.view==='side')return {view:'side',far:to('side','far',c.x,c.y,k,'open'),near:to('side','near',c.x-7,c.y+9,n,'open'),lean:6*k,head:[round(2*k),round(k)]}
   return {view:c.view,near:to(c.view,'near',(c.view==='back'?w:-w)+c.x*.2,y,k,'open'),far:to(c.view,'far',(c.view==='back'?-w:w)+c.x*.2,y,n,'open'),drop:2*k,head:[0,round(2*k)]}
  }},
  grip:{contact:.46,pose(c,t){
   const k=go(t,0,.3),pull=go(t,.3,.46)*5
   return {view:'side',far:to('side','far',c.x-pull,c.y,k),near:to('side','near',c.x-9-pull,c.y+8,go(t,.05,.34)),lean:7*k-pull}
  }},
  turn:{contact:.7,pose(c,t){
   const k=go(t,0,.24),a=-.6+go(t,.24,.72)*3.4,r=(c.r??8)*k
   return {view:'side',far:to('side','far',c.x+cos(a)*r,c.y+sin(a)*r,k),near:to('side','near',c.x-cos(a)*r,c.y-sin(a)*r+4,go(t,.04,.28)),lean:6*k+sin(a)*2,drop:(c.low||0)*k}
  }},
  lever:{contact:.62,pose(c,t){
   const k=go(t,0,.24),d=go(t,.26,.54)
   return {view:'side',far:to('side','far',c.x-d*4,c.y+(c.throw??26)*d,k),near:c.two?to('side','near',c.x-8-d*4,c.y+6+(c.throw??26)*d,k):undefined,
    lean:5*k-3*d,drop:5*d}
  }},
  rope:{contact:.4,pose(c,t){
   const k=go(t,0,.2),d=pulse(t,.22,.4)
   return {view:'side',far:to('side','far',c.x-2*d,c.y+20*d,k),near:to('side','near',c.x-3-2*d,c.y+11+20*d,k),lean:3*k-4*d,drop:4*d,head:[0,round(-2*k)]}
  }},
  write:{contact:.62,pose(c,t){
   const k=go(t,0,.26),s=t>.26?round(sin(t*34)*2):0,x=c.x+s+(t>.26?(t-.26)*12:0)
   const act={view:'side',far:to('side','far',x-3,c.y-5,k),near:to('side','near',c.x-10,c.y+7,k,'flat'),lean:8*k,head:[round(2*k),round(2*k)]}
   if(k>.5)act.under=(s,p)=>P.pencil(s,p.far.x-1,p.far.y-7,p.far.x+6,p.far.y+6)
   return act
  }},
  low:{contact:.46,pose(c,t){
   const k=go(t,0,.34),d=c.low??24
   return {view:'side',far:to('side','far',c.x,c.y,k,'open',0),near:to('side','near',12,-34,k,'fist',0),lean:20*k,drop:d*k,knees:true,head:[round(2*k),round(2*k)]}
  }},
  // Something waist-high between the player and the camera.
  below:{contact:.44,pose(c,t){
   const k=go(t,0,.32)
   return {view:'front',near:to('front','near',c.x-8,c.y,k,'open',0),far:to('front','far',c.x+9,c.y,go(t,.05,.36),'open',0),drop:9*k,head:[round(clamp(c.x/14,-2,2)*k),round(4*k)]}
  }},
  eye:{contact:.55,pose(c,t){
   const k=go(t,0,.34)
   return {view:'back',near:to('back','near',27,c.y??-142,k,'fist'),far:to('back','far',-24,(c.y??-142)-3,go(t,.05,.38)),drop:3*k,head:[0,round((c.up?-3:3)*k)]}
  }},
  climb:{contact:.62,pose(c,t){
   const k=go(t,0,.2),q=t*9,a=sin(q)*13*k
   return {view:'back',near:to('back','near',24,-134-a,k),far:to('back','far',-22,-134+a,k),rise:round(24*go(t,.16,.62)),lean:round(sin(q)*2),
    step:[max(0,sin(q))*13*k,max(0,-sin(q))*13*k]}
  }},
  // --- work with its own motion, so a desk full of things isn't one reach
  // Along a row of spines, tipping each one forward.
  riffle:{contact:.74,pose(c,t){
   const k=go(t,0,.24),run=go(t,.24,.72),tip=abs(sin(run*PI*3))*5*k
   if(c.view==='side')return {view:'side',far:to('side','far',c.x-8+18*run,c.y-tip,k,'open'),near:to('side','near',c.x-20,c.y+16,go(t,.05,.3),'flat'),lean:5*k,head:[round(k+run),round(k)]}
   const right=c.x>=0,x=(right?28:-28)+(right?16:-16)*run
   return {view:c.view,[right?'near':'far']:to(c.view,right?'near':'far',x,c.y-tip,k,'open'),lean:(right?3:-3)*run,head:[round((right?3:-3)*run),round(k)]}
  }},
  // Turn a page: across the book in an arc, and flat again.
  page:{contact:.72,pose(c,t){
   const k=go(t,0,.26),turn=go(t,.32,.66),up=sin(PI*turn)*13
   if(c.view==='side'){
    const act={view:'side',near:to('side','near',c.x-13,c.y+7,k,'flat'),far:to('side','far',c.x+8-15*turn,c.y-3-up,k,'open'),lean:7*k,head:[round(2*k),round(2*k)]}
    if(turn>0&&turn<1)act.under=(s,p)=>s.shape([c.x,c.y+4,p.far.x+4,p.far.y+2,p.far.x+2,p.far.y+9,c.x,c.y+9],'#fff1cf','#2a1a16','#e6cf9d')
    return act
   }
   const right=c.x>=0,d=right?1:-1
   return {view:c.view,[right?'near':'far']:to(c.view,right?'near':'far',c.x+d*(12-14*turn),c.y-up,k,'open'),lean:d*3*k,head:[round(d*(3-2*turn)*k),round(3*k)]}
  }},
  // One hand on the dial, the other cupped behind an ear.
  listen:{contact:.74,pose(c,t){
   const k=go(t,0,.26),e=go(t,.14,.42),a=sin(max(0,t-.26)*13)*3
   return {view:'side',far:to('side','far',c.x+a,c.y-abs(a)*.6,k),near:e>0?{...to('side','near',-9,-137,e,'open',-4),bend:-1}:undefined,lean:5*k,head:[1,round(2*e)]}
  }},
  dial:{contact:.62,pose(c,t){
   const k=go(t,0,.26),a=max(0,t-.26)*15
   return {view:'side',far:to('side','far',c.x+cos(a)*3-3,c.y+sin(a)*3,k),near:to('side','near',-8,-70,k),lean:6*k,head:[round(2*k),round(2*k)]}
  }},
  // A stick and a button.
  stick:{contact:.66,pose(c,t){
   const k=go(t,0,.24),q=max(0,t-.24)*17
   return {view:'side',far:to('side','far',c.x+sin(q)*4,c.y,k),near:to('side','near',c.x-9,c.y+17+pulse(t,.4,.12)*4+pulse(t,.54,.1)*4,go(t,.04,.28),'point'),lean:7*k+sin(q),head:[1,round(k)]}
  }},
  // Two clean taps on a key.
  tap:{contact:.58,pose(c,t){
   const k=go(t,0,.24),n=pulse(t,.24,.14)+pulse(t,.42,.14)
   if(c.view==='side')return {view:'side',far:to('side','far',c.x-2+4*n,c.y-6+7*n,k,'point'),lean:4*k+n,head:[1,round(n)]}
   const right=c.x>=0,d=right?1:-1
   return {view:c.view,[right?'near':'far']:to(c.view,right?'near':'far',c.x,c.y-7+8*n,k,'open'),lean:d*2*k,head:[round(d*2*k),round(k+n)]}
  }},
  // Touch one chime, then the next.
  chime:{contact:.76,pose(c,t){
   const right=c.x>=0,d=right?1:-1,k=go(t,0,.26),over=go(t,.4,.62),n=pulse(t,.26,.14)+pulse(t,.62,.14)
   return {view:'back',[right?'near':'far']:to('back',right?'near':'far',d*(30+14*over),c.y+10-16*over+3*n,k,'point'),lean:d*(2*k+3*over),head:[round(d*(1+2*over)*k),round(-over)]}
  }},
  // Latch, swing, and a forearm up against the heat.
  kiln:{contact:.82,pose(c,t){
   const k=go(t,0,.22),open=go(t,.28,.52),heat=go(t,.42,.66)
   return {view:'side',far:to('side','far',c.x-13*open,c.y,k),near:to('side','near',mix(8,17,heat),mix(-72,-139,heat),k,heat>.4?'open':'fist'),lean:5*k-13*heat,head:[round(-2*heat),0]}
  }},
  // Load a brush, then lay down one careful stroke.
  paint:{contact:.8,pose(c,t){
   const k=go(t,0,.3),dip=pulse(t,.28,.2)*7,run=go(t,.48,.78),d=c.x>=0?1:-1,which=d>0?'near':'far'
   const act={view:'back',[which]:to('back',which,c.x-d*(6-12*run),c.y-4+dip+2*run,k),lean:d*(3*k+2*run),head:[round(d*(2+run)*k),round(3*k)]}
   if(k>.5)act.over=(s,p)=>{const {x,y}=p[which];s.line(x-d*2,y+3,x+d*3,y-9,'#2a1510',3);s.line(x-d*2,y+3,x+d*3,y-9,'#d98c4a');s.box(x+d*3-1,y-12,3,3,'#c23b29')}
   return act
  }},
  // Thread the tape round one reel by hand.
  reel:{contact:.78,pose(c,t){
   const k=go(t,0,.24),a=max(0,t-.22)*12
   return {view:'front',near:to('front','near',-17+cos(a)*6*k,c.y-3+sin(a)*4*k,k,'point',0),far:to('front','far',17,c.y,k,'flat',0),drop:12*k,head:[round(-2*k),round(5*k)]}
  }},
  // Lower a cutting head onto the lacquer, slowly.
  cutter:{contact:.8,pose(c,t){
   const k=go(t,0,.26),lift=go(t,.26,.42),down=go(t,.46,.78)
   return {view:'front',far:to('front','far',15-5*lift,c.y-13*lift+15*down,k,'point',0),near:to('front','near',-18,c.y+2,k,'flat',0),drop:10*k+4*down,head:[round(k),round(3*k+3*down)]}
  }},
  // Corner to corner, then a thumb along the crease.
  fold:{contact:.84,pose(c,t){
   const k=go(t,0,.22),shut=go(t,.24,.46),press=go(t,.5,.8)
   return {view:'front',near:to('front','near',mix(-20,-5,shut),c.y-sin(PI*shut)*9,k,'flat',0),far:to('front','far',mix(20,2,shut)+20*press,c.y-sin(PI*shut)*9,k,press>0?'point':'open',0),drop:9*k,head:[round(2*press),round(4*k)]}
  }},
  // Open the cover of something on the table in front.
  album:{contact:.7,pose(c,t){
   const k=go(t,0,.26),open=go(t,.3,.64)
   return {view:'front',near:to('front','near',-18,c.y+2,k,'flat',0),far:to('front','far',mix(20,-4,open),c.y-sin(PI*open)*15,k,'open',0),drop:11*k,head:[round(k-2*open),round(4*k)]}
  }},
  // Ease a throttle along and follow the train with his head.
  throttle:{contact:.74,pose(c,t){
   const k=go(t,0,.24),run=go(t,.28,.72)
   return {view:'back',near:to('back','near',29+13*run,-97,k),far:to('back','far',-31,-93,k,'flat',2),lean:2*k+3*run,drop:2*k,head:[round((4*run-2)*k),round(k)]}
  }},
  // Hand over hand round a valve wheel.
  wheel:{contact:.86,pose(c,t){
   const k=go(t,0,.24),a=max(0,t-.2)*7
   return {view:'back',near:to('back','near',30+cos(a)*3*k,-134+sin(a)*13*k,k),far:to('back','far',-29-cos(a)*3*k,-134-sin(a)*13*k,k),lean:round(sin(a)*5*k),drop:4*k,head:[round(sin(a)*k),round(k)]}
  }},
  carry:{contact:.4,pose(c,t){
   const k=go(t,0,.3)
   return {view:'side',far:to('side','far',c.x,c.y,k,'open'),near:to('side','near',c.x-5,c.y+10,k,'open'),lean:5*k}
  }},

  // --- cooking
  whisk:{contact:.95,pose(c,t){
   const k=go(t,0,.22),q=t*19,x=32+cos(q)*5*k,y=-94+sin(q)*2*k
   const act={view:'side',near:to('side','near',20,-78,k,'open'),far:to('side','far',x-2,y-10,k),lean:4*k,head:[1,round(2*k)]}
   if(k>.45){
    act.under=s=>P.whisk(s,x-2,y-9,x+2,-82)
    act.between=s=>P.bowl(s,33,-76)
   }
   return act
  },out:.42},
  flip:{contact:1.02,pose(c,t){
   // Dip, snap the wrist, then watch it over.
   const k=go(t,0,.2),dip=pulse(t,.2,.2)*5,snap=pulse(t,.36,.18)*12,air=clamp((t-.42)/.5)
   const act={view:'side',far:to('side','far',c.x-2,c.y+dip-snap*.45,k),near:to('side','near',-12,-72,k),lean:5*k-snap*.35,drop:dip*.5,
    head:[round(k),air>0&&air<1?-3:round(k)]}
   if(t>.38&&air<1)act.under=s=>P.cake(s,c.x+38+sin(air*PI)*2,c.y-4-sin(air*PI)*62,air*PI*3,air>.4)
   return act
  }},
  pour:{contact:.6,pose(c,t){
   const k=go(t,0,.26),lift=go(t,.26,.56)*4
   return {view:'side',far:to('side','far',c.x,c.y-lift,k),near:to('side','near',6,-80,k,'fist'),lean:5*k,head:[round(k),round(2*k)]}
  }},
  peel:{contact:.78,pose(c,t){
   const k=go(t,0,.24),d=go(t,.26,.6),x=12+16*d
   const act={view:'side',near:to('side','near',x-14,-84,k),far:to('side','far',x+18,-92-6*d,k),lean:8*d,foot:undefined}
   if(k>.4)act.under=s=>P.peel(s,x+2,-88-4*d,-.24-.1*d)
   return act
  }},
  tongs:{contact:.72,pose(c,t){
   const k=go(t,0,.24),d=go(t,.24,.44),pinch=t>.44?1.5:4,lift=pulse(t,.46,.34)*10
   const act={view:'side',far:to('side','far',24+4*d,-100+5*d-lift*.6,k),near:to('side','near',-10,-74,k),lean:6*k,head:[1,round(2*k)]}
   if(k>.4)act.under=(s,p)=>P.tongs(s,p.far.x,p.far.y,p.far.x+25,p.far.y+3-lift*.2,pinch)
   return act
  }},
  clay:{contact:.85,pose(c,t){
   const k=go(t,0,.26),w=sin(t*17)*1.6,g=go(t,.3,.85)
   const act={view:'side',far:to('side','far',c.x+7-2*g+w,c.y-7-9*g,k,'open'),near:to('side','near',c.x-9+2*g+w,c.y-4-7*g,k,'open'),lean:11*k,head:[round(2*k),round(2*k)]}
   act.under=s=>P.clay(s,c.x-1,c.y-1,g)
   return act
  }},
  strike:{contact:.55,pose(c,t){
   const k=go(t,0,.2),back=pulse(t,.12,.3)*13,hit=go(t,.36,.46)
   const x=mix(c.x-14,c.x-8,hit)-back,y=mix(c.y-16,c.y-9,hit)-back*.6
   const act={view:'side',far:to('side','far',x,y,k),lean:3*k+3*hit}
   if(k>.4)act.under=(s,p)=>P.mallet(s,p.far.x,p.far.y,p.far.x+15,p.far.y+mix(-9,5,hit))
   return act
  }},

  // --- music
  needle:{contact:.72,pose(c,t){
   const k=go(t,0,.28),lift=go(t,.3,.44)*7,over=go(t,.42,.72)*8
   return {view:'side',far:to('side','far',c.x+over,c.y-lift,k,'point'),near:to('side','near',10,-70,k),lean:6*k,head:[round(2*k),round(k)]}
  },out:.78,after(c,t){
   // The arm comes down with the hand. He nods at the first bar.
   const d=go(t,0,.32),k=1-go(t,.34,.6)
   return {view:'side',far:to('side','far',c.x+8,c.y-7+7*d,k,'point'),near:to('side','near',10,-70,k),lean:6*k,head:[1,round(pulse(t,.5,.26)*3)]}
  }},
  keys:{contact:.34,pose(c,t){
   const k=go(t,0,.24),n=go(t,.07,.32)
   return {view:'back',near:to('back','near',34,c.y??-97,k,'open',2),far:to('back','far',-33,c.y??-97,n,'open',2),drop:round(pulse(t,0,.32)*2),head:[0,round(2*k)]}
  }},
  guitar:{contact:.98,pose(c,t){
   const d=go(t,0,.26),u=go(t,.3,.86),k=go(t,0,.24)
   const act={view:'front',drop:24*d*(1-go(t,.32,.66)),head:[0,round(4*d*(1-u))]}
   // Neck first, then the other hand catches the body on the way up. It
   // finishes on the exact spot where the playing cel holds it.
   const a=mix(-PI/2,-.31,u),x=mix(-1,-4,u),y=mix(58,-73,u)
   const nx=x+cos(a)*mix(80,47,u),ny=y+sin(a)*mix(80,47,u)
   act.far={...arc(hang.front.far,[nx,ny+6*u],k,0),grip:k>.6?'fist':'open',cap:12}
   const b=go(t,.4,.86);act.near=b>0?{...arc(hang.front.near,[-13,-69],b,4),grip:'fist',cap:16}:undefined
   if(t>.28){act.art=g=>PlayerMusic.turning(g,x,y,a);act.holding='guitar'}
   return act
  },back:true},
  sax:{contact:.5,pose(c,t){
   const k=go(t,0,.3)
   return {view:'front',near:to('front','near',c.x-7,-34,k,'open',0),far:to('front','far',c.x+9,-30,k,'open',0),drop:14*k*(1-go(t,.36,.5)*.4),head:[0,round(4*k)]}
  }},

  // --- outdoors
  cast:{contact:1.06,pose(c,t){
   const k=go(t,0,.2),back=go(t,.22,.5),fwd=go(t,.52,.66),rest=go(t,.72,1)
   const a=mix(mix(-1.05,-2.45,back),mix(-.35,-.72,rest),fwd)
   const hx=mix(mix(20,-4,back),34,fwd),hy=mix(mix(-86,-124,back),-104,fwd)
   const act={view:'side',far:{...arc(hang.side.far,[hx+8*fwd,hy-2],k)},near:{...arc(hang.side.near,[hx-5,hy+7],k)},
    lean:mix(-7*back,10-6*rest,fwd),head:[round(fwd),fwd>.5?0:round(-back)]}
   if(k>.5)act.under=(s)=>{
    const [u,v]=P.rod(s,hx+2,hy+2,a,mix(-.35*back,.5*pulse(t,.52,.3),fwd))
    if(fwd<.4)P.thread(s,u,v,u+4,v+16,0)
    else{
     const f=clamp((t-.6)/.4),x=mix(u+10,146,f),y=mix(v-22,-6,f*f)
     P.thread(s,u,v,x,y,-22*(1-f)+10*f);P.float(s,x,y)
    }
   }
   return act
  },out:.55,after(c,t){
   const k=1-go(t,.25,.55),a=mix(-.72,-1.2,go(t,0,.4))
   const act={view:'side',far:to('side','far',34,-102,k),near:to('side','near',26,-92,k),lean:3*k}
   if(k>.25)act.under=(s,p)=>P.rod(s,p.far.x-4,p.far.y+3,a,.1)
   return act
  }},
  skip:{contact:.98,pose(c,t){
   const d=go(t,0,.26),up=go(t,.34,.62),k=go(t,0,.24)
   const x=mix(30,26,up),y=mix(-12,-112,up)
   const act={view:'side',far:to('side','far',x,y,k,t<.3?'open':'fist',0),near:to('side','near',mix(12,6,up),mix(-34,-66,up),k,'fist',0),
    drop:26*d*(1-up),lean:22*d*(1-up)+2*k,knees:true,head:[round(2*d*(1-up)),round(2*d-up)]}
   if(t>.3)act.over=(s,p)=>P.stone(s,p.far.x+4,p.far.y-7-round(pulse(t,.66,.3)*9))
   return act
  },out:.42,after(c,t){
   // Nothing left to pick up. The hand just comes down.
   const k=1-go(t,0,.42)
   return {view:'side',far:to('side','far',26,-112,k),near:to('side','near',6,-66,k),lean:2*k}
  }},
  seed:{contact:.3,hold:.95,pose(c,t){
   const k=go(t,0,.16)*(1-go(t,.62,.9)),sweep=go(t,.18,.4)
   const act={view:'side',far:to('side','far',mix(18,44,sweep),mix(-84,-116,sweep),k,'open'),near:to('side','near',16,-74,k,'open'),lean:mix(-3,6,sweep)*k}
   if(t>.24)act.over=s=>P.seeds(s,46,-118,t-.26)
   return act
  }},
  binoculars:{contact:.5,pose(c,t){
   const k=go(t,0,.36)
   if(c.view!=='side')return {view:c.view,near:to(c.view,'near',c.view==='back'?25:-15,-140,k),far:to(c.view,'far',c.view==='back'?-23:15,-140,k),head:[0,round(-k)]}
   const act={view:'side',far:to('side','far',31,-138,k),near:to('side','near',26,-134,k),lean:-2*k,head:[0,0]}
   if(k>.2)act.between=(s,p)=>P.lens(s,p.far.x-2,p.far.y-3)
   return act
  }},
  camera:{contact:.5,pose(c,t){
   const k=go(t,0,.36)
   if(c.view!=='side')return {view:c.view,near:to(c.view,'near',c.view==='back'?25:-14,-138,k),far:to(c.view,'far',c.view==='back'?-23:14,-138,k),
    over:c.view==='front'&&k>.6?s=>P.finder(s,0,-140):undefined}
   const act={view:'side',far:to('side','far',33,-134,k),near:to('side','near',26,-129,k),lean:-2*k}
   if(k>.2)act.between=(s,p)=>P.camera(s,p.far.x-3,p.far.y-5)
   return act
  }},
  crank:{contact:.92,pose(c,t){
   const k=go(t,0,.32),a=t*9.5,r=c.r??9
   return {view:'side',far:to('side','far',c.x+cos(a)*r*k,c.y+sin(a)*r*k,k,'fist',0),near:to('side','near',22,-46,k,'fist',0),lean:15*k,drop:20*k,knees:true,head:[1,round(2*k)]}
  }},
  mount:{contact:.62,pose(c,t){
   const k=go(t,0,.24),h=pulse(t,.34,.3)
   return {view:'side',far:to('side','far',c.x,c.y,k),near:to('side','near',c.x-7,c.y+7,k),lean:9*k,rise:round(h*7),
    feet:h>.05?[[round(-10*h),round(-20*h)],[4,0]]:undefined,knees:h>.05}
  }},

  // --- games
  flick:{contact:.6,pose(c,t){
   const k=go(t,0,.28),pull=go(t,.28,.44)*7,shot=go(t,.46,.52)*13
   return {view:'side',far:to('side','far',c.x-pull+shot,c.y,k,t>.46?'point':'fist'),near:to('side','near',c.x-16,c.y+9,k,'flat'),lean:13*k,head:[round(2*k),round(2*k)]}
  }},
  pinball:{contact:.62,pose(c,t){
   const k=go(t,0,.26),n=round(pulse(t,.34,.16)*3-pulse(t,.48,.14)*2)
   return {view:'back',near:to('back','near',36+n,-88,k),far:to('back','far',-33+n,-88,k),lean:n*2,drop:3*k,head:[n,round(2*k)]}
  }},
  read:{contact:.5,pose(c,t){
   const k=go(t,0,.32)
   const act={view:'side',far:to('side','far',30,-92,k),near:to('side','near',18,-86,k),lean:3*k,head:[1,round(3*k)]}
   if(k>.45)act.between=(s,p)=>P.paper(s,p.far.x-3,p.far.y-4,round(sin(t*8)))
   return act
  }},
  sip:{contact:.5,pose(c,t){
   const k=go(t,0,.3)
   const act={view:'side',far:to('side','far',c.x,c.y,k),lean:4*k,head:[1,round(k)]}
   return act
  }}
 }

 // ------------------------------------------------------------ where and how
 // at: where to stand, in room units. aim: the spot a hand should meet.
 // Entries without either use the object's own rectangle.
 const S=(gesture,aim,at,dir,extra)=>({gesture,aim,at,dir,...extra})
 const cast={
  // kitchen
  pancakes:S('whisk',[724,158],[690,266],'right',{dog:'beg'}),
  brew:S('pour',[317,154],[352,267],'left',{dog:'tilt'}),
  board:S('flick',[660,372],null,null,{dog:null}),
  dispatch:S('low',[232,430],null,null,{low:7,dog:'tilt'}),
  // music room
  turntable:S('needle',[758,160],[793,281],'left',{dog:'tilt',after:'happy'}),
  stereo:S('dial',[737,233],[703,288],'right',{dog:'tilt'}),
  shelf:S('riffle',[840,180],null,null,{}),
  patch:S('keys',null,null,'up',{y:-101,dog:'tilt'}),
  guitar:S('guitar',null,[278,393],'down',{dog:'come',after:'happy'}),
  'found-sax':S('sax',null,null,'down',{dog:'tilt'}),
  master:S('reel',null,null,'down',{y:-34}),
  lathe:S('cutter',null,null,'down',{y:-34}),
  patchbook:S('page',[290,214],null,null,{}),
  // deck and bedroom
  pizza:S('peel',[822,214],[782,341],'right',{dog:'beg'}),
  look:S('binoculars'),
  clock:S('tap'),paperfold:S('fold',null,null,'down',{y:-36}),
  // driveway
  bikestand:S('crank',[282,268],[251,312],'right',{dog:'sniff'}),
  rideBike:S('mount',[262,216],[297,325],'left',{dog:'happy'}),
  // lake
  fishing:S('cast',null,null,null,{dog:'watch'}),
  grill:S('tongs',null,null,null,{dog:'beg'}),
  stone:S('skip',null,null,'right',{dog:'tilt'}),
  birding:S('binoculars'),
  // tea house and pool
  teaWheel:S('clay',[266,281],[302,359],'left',{dog:'tilt'}),
  teaKettle:S('pour',[1244,244],[1210,356],'right',{dog:'tilt'}),
  teaBowls:S('strike',[1130,264],[1093,356],'right',{dog:'tilt'}),
  teaKiln:S('kiln',[151,266],[184,358],'left',{}),
  ropeSwing:S('rope',null,null,'right',{y:-134,x:34,dog:'happy'}),
  // basement and game room
  modelRail:S('throttle',null,null,'up',{dog:'tilt'}),
  meteorLake:S('pinball',null,null,'up',{dog:'tilt'}),
  cabinetTV:S('stick',[857,211],[825,306],'right',{dog:'tilt'}),
  souvenirs:S('album',null,null,'down',{y:-40}),
  gameShelf:S('riffle',[130,214]),bannerDesk:S('paint',[805,196],[771,311],'up',{}),
  // camp hall
  film:S('below',null,null,'down',{x:-12,y:-44,dog:'tilt'}),
  upright:S('keys',null,null,'up',{y:-104,dog:'tilt'}),
  // tram and observatory
  tramRelay:S('lever',[302,290],[269,400],'right',{throw:15,dog:'tilt'}),
  lineBell:S('tap',[409,291],[375,401],'right',{dog:'tilt'}),
  summitRadio:S('listen',[201,201],[235,313],'left',{dog:'tilt'}),
  summitLens:S('eye',null,null,'up',{y:-150,up:true,dog:'watch'}),
  summitView:S('eye',null,null,'up',{dog:'watch'}),
  summitLog:S('page',[139,221]),survey:S('page'),summitLoft:S('climb',null,[811,316],'up'),summitLadder:S('climb',null,[811,316],'up'),
  // railway
  worksPanel:S('lever',[266,290],[301,402],'left',{dog:'tilt'}),
  worksDoors:S('grip',[470,300],[436,401],'right',{}),
  worksLedger:S('page'),pumpCar:S('lever',[885,292],[852,416],'right',{two:true,dog:'happy'}),
  lineBells:S('tap',[383,276],[350,391],'right',{dog:'tilt'}),
  gazette:S('read'),
  // glasshouse and intake
  glassWorks:S('turn',[230,298],[195,392],'right',{dog:'tilt'}),
  glassGrow:S('settle',[690,308],[725,397],'left',{dog:'sniff'}),
  glassFalls:S('chime'),
  waterDial:S('dial',[453,331],[486,390],'left',{}),
  flowWheel:S('keys',null,null,'up',{y:-86,dog:'tilt'}),
  // mountain hut
  refugeCocoa:S('sip',[455,263],[421,358],'right',{dog:'beg'}),
  refugeRegister:S('write',[524,263],[490,358],'right',{}),
  peakView:S('eye',null,null,'up',{dog:'watch'}),
  sportkite:S('low',null,null,'right',{x:36,y:-26,dog:'happy'}),
  posy:S('low',null,null,'right',{x:36,y:-24,dog:'sniff'}),
  pondYacht:S('low',null,null,'right',{x:38,y:-30,dog:'watch'}),
  pilotChart:S('below',null,null,'down',{y:-36}),
  boatpath:null
 }
 // Gestures for things that react in the room without opening anything.
 const inRoom={
  messBell:S('rope',[371,300]),oakBell:S('rope',[341,303]),peakBell:S('rope'),
  feeder:S('seed'),
  worksCrossing:S('touch'),
  refugeStove:S('low',null,null,null,{x:42,y:-52,low:18})
 }
 const find=(o,s)=>o&&Object.hasOwn(cast,o.id)&&cast[o.id]||null

 // Stand beside the part that matters, so the hands can be seen.
 function place(o,s,point){
  const q=find(o,s)
  if(!q||s.calm||busyHands(s))return point
  return q.at?{x:q.at[0],y:q.at[1]}:point
 }
 const busyHands=s=>s.cup==='hand'||s.duck.room==='hand'||!!s.recordHand
 const views={up:'back',down:'front',left:'side',right:'side'}
 function context(q,o,p){
  const view=G[q.gesture].fixed||views[p.dir]||'side'
  const wide=o?.w>170||o?.h>190
  let x,y
  if(q.aim){x=(q.aim[0]-p.x)*grid;y=(q.aim[1]-p.y)*grid}
  else if(o?.l!=null&&!wide){x=(o.l+o.w/2-p.x)*grid;y=(o.t+o.h*.45-p.y)*grid}
  else{x=view==='side'?46:28;y=view==='back'?-126:-104}
  if(view==='side'){
   if(p.dir==='left'&&(q.aim||o?.l!=null&&!wide))x=-x
   x=clamp(x,26,60)
  }else if(view==='back')x=clamp(abs(x),30,62)*(x<0?-1:1)
  if(q.x!=null)x=q.x
  if(q.y!=null)y=q.y
  y=clamp(y,-158,view==='side'?-6:-26)
  return {...q,view,x,y}
 }
 // An activity about to open. The game runs `contact` seconds of it first.
 // Something he has only just put down goes quicker the second time.
 function lead(o,s,p,again=false){
  const q=find(o,s)
  if(!q||s.calm||p.seat||busyHands(s))return null
  let g=G[q.gesture]
  // A pan already on the heat asks for a different hand.
  let gesture=q.gesture
  if(o.id==='pancakes'){
   const phase=s.pancakes?.phase
   if(phase==='served')return null
   if(phase==='pan'&&s.pancakes.pan?.[0]){gesture='flip';g=G.flip}
   else if(phase&&phase!=='mix'&&phase!=='result'){gesture='touch';g=G.touch}
  }
  // The pipes have to be balanced before there is anything to play.
  if(o.id==='flowWheel'&&!s.discover?.sluiceOpen){gesture='wheel';g=G.wheel}
  if(q.dir)p.dir=q.dir
  const rate=again?min(1.8,max(1,g.contact/.42)):1
  return {id:o.id,g,c:context({...q,gesture},o,p),rate,contact:g.contact/rate,dog:q.dog,after:q.after}
 }
 function named(name,s,p){
  if(s.calm||p.seat||busyHands(s))return null
  const g=G[name]
  return {id:name,g,c:context(S(name),null,p),contact:g.contact}
 }
 // Leaving: finish the movement the close-up interrupted.
 function tail(clip){
  const {g}=clip
  return {...clip,tail:true,rate:1,span:g.out||(g.back?g.contact*.86:.46)}
 }
 function pose(clip,t){
  const {g,c}=clip
  if(!clip.tail)return g.pose(c,min(t*(clip.rate||1),g.hold||g.contact))
  if(g.after)return g.after(c,t)
  // Travel back the way the hands came, a little quicker.
  return g.pose(c,g.contact*(1-ease(t/clip.span)))
 }
 // Every switch, lamp and tap in the valley uses the same quick reach.
 function reach(o,s,p,age,span){
  if(!o||busyHands(s))return null
  const q=inRoom[o.id]||S('touch')
  const c=context(q,o,p),g=G[q.gesture]
  if(g.hold)return g.pose(c,age*g.hold/span)
  const t=q.gesture==='rope'?min(age,.62):min(age*1.5,g.contact),k=clamp((span-age)/.2)
  return g.pose(c,k<1?min(t,g.contact*ease(k)):t)
 }

 // ---------------------------------------------------------- sitting down
 // The game has already moved the player to the seat. Walk the drawing over,
 // turn, and lower it onto the cushion. `front` is how far the floor is in
 // front of the seat, so nobody stands on the upholstery.
 const front={music:24,kitchen:-14,lake:9,pier:0,trail:26,gameroom:15,island:0,basement:0}
 function seat(from,at,down,room){
  const dx=from.x-at.x,dy=from.y-at.y,d=Math.hypot(dx,dy)
  const key=down?at.seat:from.seat,below=down?dy:-dy
  const floor=front[key]??front[room]??(below>0&&below<44?below:18)
  // The conversation pit is reached over the back of its sofa.
  const vault=room==='basement'
  if(key==='bed'&&!down)return {dx,dy,d,down,floor:0,edge:true,walk:0}
  return {dx,dy,d,down,floor,vault,walk:vault?.36:clamp(d/330,.1,.66)}
 }
 // Off the edge of the bed, and a stretch if nothing is pressing.
 const rising=.44
 const sitSpan=q=>q.edge?rising+habits[0].span/1.3:q.walk+(q.vault?.12:q.down?.4:.3)
 const seated=u=>{
  // Hands go back for the seat first. Weight drops last.
  const lean=14*sin(PI*u)
  return {view:'side',drop:28*ease(u),foot:[round(24*u),0],lean,
   near:{x:mix(1,-14,u)+lean*.4,y:mix(-57,-36,u),grip:'fist'},far:{x:mix(4,20,u)+lean*.6,y:mix(-57,-46,u),grip:'fist'},head:[0,round(sin(PI*u)*2)]}
 }
 function seating(q,t){
  if(q.edge){
   const k=1-ease(t/rising)
   if(t<rising)return {x:q.dx*k,y:q.dy*k,act:seated(k)}
   return {x:0,y:0,dir:'down',act:{view:'front',...habits[0].pose((t-rising)*1.3).front}}
  }
  if(q.vault){
   const raw=q.down?t/q.walk:(t-.12)/q.walk,w=clamp(raw),k=1-ease(w),u=q.down?w:1-w
   const act=seated(mix(.35,1,u))
   return {x:q.dx*k,y:q.dy*k,act:{...act,rise:round(sin(PI*w)*34),lean:9*sin(PI*w)+act.lean*.4,
    far:{x:30,y:-86-14*sin(PI*w),grip:'open'}}}
  }
  const w=q.down?clamp(t/q.walk):clamp((t-.3)/q.walk),k=1-ease(w)
  if(q.down?t<q.walk:t>.3&&q.d>12){
   const side=abs(q.dx)>abs(q.dy)*.8
   return {x:q.dx*k,y:q.down?mix(q.floor,q.dy,k):(q.dy+q.floor)*k,
    walk:side?(q.dx>0?'left':'right'):q.dy>0?'up':'down',stride:(q.d*w/112+.06)%1}
  }
  const u=q.down?go(t,q.walk,q.walk+.4):1-go(t,0,.3)
  return {x:q.down?0:q.dx,y:(q.down?0:q.dy)+q.floor*(1-u),act:seated(u)}
 }

 // ------------------------------------------------------- when nobody asks
 // Small habits for a long pause. None of them moves his feet.
 const habits=[
  {span:2.3,pose(t){
   // Arms up, back arched, and down again.
   const k=go(t,0,.7)*(1-go(t,1.5,2.2)),r=sin(clamp((t-.7)/.8)*PI)*3
   return {side:{near:to('side','near',-25,-150-r,k,'fist',-10),far:to('side','far',14,-160-r,k,'fist',10),lean:-8*k,head:[round(-2*k),round(-k)]},
    back:{near:to('back','near',30,-160-r,k),far:to('back','far',-28,-160-r,k),head:[0,round(-2*k)]},
    front:{near:to('front','near',-29,-160-r,k),far:to('front','far',30,-160-r,k),head:[0,round(-2*k)]}}
  }},
  {span:1.9,pose(t){
   // A scratch behind the ear.
   const k=go(t,0,.35)*(1-go(t,1.45,1.85)),w=k>.9?round(sin(t*26)*2):0
   return {side:{near:to('side','near',-13+w,-139-w,k,'open',-4),head:[round(k),round(k)]},
    back:{near:to('back','near',21+w,-141,k,'open'),head:[round(-k),round(k)]},
    front:{near:to('front','near',-22+w,-141,k,'open'),head:[round(k),round(k)]}}
  }},
  {span:3.4,pose(t){
   // Hands on hips, a look about.
   const k=go(t,0,.4)*(1-go(t,2.9,3.35)),h=round(sin(clamp((t-.5)/2.3)*tau)*2*k)
   return {side:{near:to('side','near',5,-70,k,'fist',2),lean:-2*k,head:[h,0]},
    back:{near:{...arc(hang.back.near,[19,-72],k,0),cap:15},far:{...arc(hang.back.far,[-17,-72],k,0),cap:15},head:[h,0]},
    front:{near:{...arc(hang.front.near,[-18,-72],k,0),cap:15},far:{...arc(hang.front.far,[19,-72],k,0),cap:15},head:[h,0]}}
  }}
 ]
 function habit(idle,dir){
  // The first after ten quiet seconds, then well spaced.
  const q=idle-11,every=19,n=floor(q/every),h=habits[(n*2+1)%habits.length]
  const t=q-n*every
  if(q<0||t>h.span)return null
  const view=views[dir]
  return {view,...h.pose(t)[view]}
 }
 return {held:null,lead,named,tail,pose,reach,place,seat,seating,sitSpan,habit,cast,gestures:G}
})()
