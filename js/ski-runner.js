/* The same man, from behind, with old wooden skis strapped to his boots and
   the pup in the pack looking back up the mountain. Boots, knees, hips and
   hands are points in the world, so the skis lie on whatever slope they are
   on. The head, the jacket and the pup come from the game's paintings. */
window.SkiRunner=(()=>{
 'use strict'
 const {abs,min,max,sin,cos,PI,hypot,atan2,exp,floor,round}=Math
 const M=window.SkiMountain,{clamp,mix,ease}=M
 const INK='#160d10'
 const s={lean:0,crouch:0,twist:0,arms:0,flap:0,ears:0,head:0,bob:0,brace:0,plant:0,side:1,face:0,blink:2}
 let puffs=[],flakes=[],cuts=null
 function begin(){Object.assign(s,{lean:0,crouch:0,twist:0,arms:0,flap:0,ears:0,head:0,bob:0,brace:0,plant:0,face:0});puffs=[];cuts=null}
 function piece(name,x,y,w,h,poly){
  const im=Discover.art(name);if(!im)return null
  const c=document.createElement('canvas');c.width=w;c.height=h
  const g=c.getContext('2d')
  if(poly){g.beginPath();for(let i=0;i<poly.length;i+=2)g.lineTo(poly[i]-x,poly[i+1]-y);g.clip()}
  g.drawImage(im,x,y,w,h,0,0,w,h);return c
 }
 function load(){
  if(cuts)return true
  const j=(x,y)=>[x*.75,y*.75+360],q=(...p)=>{const o=[];for(let i=0;i<p.length;i+=2)o.push(...j(p[i],p[i+1]));return o}
  const box=(x,y,w,h)=>[...j(x,y).map(round),round(w*.75),round(h*.75)]
  const back=piece('jacket',...box(120,516,150,134),q(126,526,190,518,262,530,264,600,252,640,222,650,168,650,140,636,128,600))
  if(!back)return false
  const face=piece('jacket',...box(120,28,150,150),q(122,60,150,36,240,34,266,60,262,130,240,160,214,176,176,176,150,160,126,130))
  const coat=piece('jacket',...box(144,636,102,140),q(152,650,170,640,222,640,238,652,238,700,240,770,150,770,150,700))
  const front=piece('jacket',...box(142,158,104,140),q(150,176,180,160,206,160,238,176,236,290,150,290))
  const pup=(x,y,w,h,p)=>piece('pup-fetch',x+80,y+590,w,h,p.map((v,i)=>i%2?v+590:v+80))
  const look=[]
  for(const [x,y] of [[8,50],[298,50],[600,50],[898,50]])look.push(pup(x,y,196,136,[x+4,y+60,x+30,y+10,x+90,y+2,x+160,y+10,x+194,y+70,x+190,y+112,x+150,y+130,x+118,y+126,x+70,y+124,x+46,y+130,x+8,y+116]))
  cuts={back,face,coat,front,look};return true
 }
 const spring=(k,to,rate,dt)=>{s[k]+=(to-s[k])*(1-exp(-dt*rate))}
 function advance(dt,a,events,calm){
  const down=a.mode==='tumble',v=a.speed
  spring('lean',down?0:a.air?a.edge*.12:a.edge*clamp(v/9)*(.3+.28*clamp(v/22)),9,dt)
  spring('crouch',down?.7:a.air?a.held?.75:.38:max(a.tuck*.95,abs(a.edge)*.3*clamp(v/9),clamp(1-a.land/.42)*(.45+a.impact)),a.land<.1?26:11,dt)
  spring('twist',down?0:a.yaw,16,dt)
  spring('arms',a.air?1:0,a.air?7:12,dt)
  spring('brace',clamp(a.slip*1.5),10,dt)
  spring('head',clamp(a.edge*.8,-1,1),6,dt)
  const fast=clamp(v/24)
  s.flap+=dt*(5+v*.9);s.ears+=((a.air?clamp(-a.vy/9,-.6,1):fast*.75+.12*sin(s.flap))-s.ears)*(1-exp(-dt*9))
  s.plant=max(0,s.plant-dt*2.6)
  s.blink-=dt;if(s.blink<-.14)s.blink=1.6+2.7*(sin(s.flap*13.1)*.5+.5)
  if(s.joy>0)s.joy-=dt
  for(const e of events){
   if(e.type==='pole-plant'){s.plant=1;s.side*=-1}
   if(e.type==='land'&&e.time>.55)s.joy=1.6
   if(e.type==='up')s.joy=1.2
   if(calm)continue
   if(e.type==='land')puff(a,16+26*e.force,2+4*e.force,1)
   if(e.type==='tumble')puff(a,46,6,1.5)
   if(e.type==='splash')puff(a,30,4.5,1,'#c9efff')
   if(e.type==='pop')puff(a,8,1.6,.5)
  }
  // An edge throws snow to the outside of the turn, and only while it bites.
  if(!calm&&!a.air&&!down&&v>4&&a.kind!==4){
   const bite=clamp(a.slip*2.3+abs(a.edge)*.32)*clamp(v/12)
   s.owed=(s.owed||0)+dt*95*bite*(a.kind===1||a.kind===3?.6:1)
   while(s.owed>1){
    s.owed--
    const q=Math.random(),out=-(a.edge||1),cy=cos(a.yaw),sy=sin(a.yaw)
    const side=out>0?1:-1,back=Math.random()*1.7-.9
    drop(a.x+cy*side*.35-sy*back,a.y+.05,a.z-sy*side*.35-cy*back,
     a.vx*.35+cy*side*(1.2+3.2*q)*bite,1.2+2.8*Math.random()*bite,a.vz*.45-sy*side*2*q,.35+.4*Math.random(),a.kind===1?'#c4ecff':null)
   }
  }
  for(const p of puffs){p.t+=dt;p.vy-=9*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vx*=1-dt*1.7;p.vz*=1-dt*1.1}
  puffs=puffs.filter(p=>p.t<p.life)
 }
 function drop(x,y,z,vx,vy,vz,life,c){if(puffs.length<260)puffs.push({x,y,z,vx,vy,vz,life,t:0,c,r:.035+Math.random()*.075})}
 function puff(a,n,force,life,c){
  for(let i=0;i<n;i++){const q=Math.random()*PI*2,f=force*(.3+.7*Math.random());drop(a.x+cos(q)*.3,a.y+.08,a.z+sin(q)*.3,a.vx*.55+cos(q)*f,Math.random()*force*.95,a.vz*.55+sin(q)*f*.7,life*(.45+.5*Math.random()),c)}
 }
 // Spray behind him first, then him, then whatever has come round in front.
 function cloud(g,front,z){
  for(const p of puffs){
   if((p.z<z)!==front)continue
   const [x,y,d]=SkiView.project(p.x,p.y,p.z);if(d<1)continue
   const u=p.t/p.life,r=max(1.5,p.r*(1+u*1.6)*SkiView.cam.f/d)
   g.globalAlpha=(1-u*u)*.95;g.fillStyle=p.c||(p.r>.07?'#dbe5fd':'#fbfaff')
   const q=round(r);g.fillRect(round(x-q/2),round(y-q/2),q,q)
   if(q>3){g.fillStyle='#ffffff';g.fillRect(round(x-q/2),round(y-q/2),q-2,max(1,q>>1))}
  }
  g.globalAlpha=1
 }
 function path(g,w,c,pts){g.lineCap=g.lineJoin='round';g.strokeStyle=c;g.lineWidth=w;g.beginPath();pts.forEach(p=>g.lineTo(p[0],p[1]));g.stroke()}
 function draw(g,a,night){
  if(!load())return
  const P=SkiView.project,down=a.mode==='tumble',c=s.crouch
  const yaw=s.twist,cy=cos(yaw),sy=sin(yaw),air=a.air?1:0
  // His own frame: r to his right along the hill, f the way the skis point.
  // Low skis follow the snow, and lifted ones only follow his feet.
  const at=(r,h,f)=>{
   const x=a.x+cy*r+sy*f,z=a.z-sy*r+cy*f
   return P(x,(air||down?a.y+(air?-a.vy*0:0)+a.pitch*f:M.height(x,z))+h,z)
  }
  const [,,D]=P(a.x,a.y,a.z),k=SkiView.cam.f/D
  // Sideways lean is taken by the hips, and the boots stay where they are.
  const lean=s.lean,inside=lean*1.02
  g.save()
  if(!down){
   const [gx,gy]=P(a.x,M.height(a.x,a.z),a.z),h=a.y-M.height(a.x,a.z)
   g.globalAlpha=.34*clamp(1-h/9);g.fillStyle='#22357c'
   g.beginPath();g.ellipse(gx+h*k*.35,gy+2,k*(.62+abs(sy)*.3),k*.13,0,0,PI*2);g.fill();g.globalAlpha=1
  }
  cloud(g,false,a.z)
  if(down){tumble(g,a,k);cloud(g,true,a.z);g.restore();return}
  const wide=.17+.06*air+.05*c,apart=clamp(abs(sy)*.18)
  const legs=[-1,1].map(q=>{
   const lift=air?.05+.13*c*(q<0?1:.8):0,ahead=q*sy*.12
   const foot=at(q*wide,lift+.05,ahead)
   return {q,lift,ahead,foot}
  })
  // Skis
  for(const l of legs){
   const e=lean*.55,W2=.052
   const spot=(f,r,h)=>at(l.q*wide+r,l.lift+h+(-r)*e,l.ahead+f)
   const L=[],R=[]
   for(const [f,h] of [[-.72,.02],[-.3,.015],[.3,.015],[.78,.02],[.93,.07],[1.03,.17]]){const w=f>.9?.7:1;L.push(spot(f,-W2*w,h));R.push(spot(f,W2*w,h))}
   const poly=(c,grow=0)=>{g.fillStyle=c;g.strokeStyle=c;g.lineWidth=grow;g.beginPath();for(const p of L)g.lineTo(p[0],p[1]);for(const p of [...R].reverse())g.lineTo(p[0],p[1]);g.closePath();if(grow)g.stroke();g.fill()}
   poly(INK,3.4);poly('#c87a35')
   path(g,1.6,'#ffcb78',L);const mid=[-.6,.25,.85].map(f=>spot(f,0,.03));path(g,1.8,'#a5371f',mid)
  }
  const height=mix(.86,.5,c)+s.bob,hipX=-inside*mix(.62,.35,c)
  const hip=q=>{const p=P(a.x-(lean?0:0),a.y,a.z);return [p[0]+(q*.115-(-lean)*.0)*k+lean*height*k*.92,p[1]-(height-.02)*k*cos(lean)-legs[0].lift*k*.6]}
  const order=lean>0?[0,1]:[1,0]
  for(const i of order){
   const l=legs[i],f=l.foot,h=hip(l.q)
   const bend=c*.17+.03
   const knee=[mix(h[0],f[0],.52)+l.q*bend*k*.55+lean*k*.05,mix(h[1],f[1],.5)+bend*k*.02]
   const ankle=[f[0],f[1]-.12*k]
   path(g,.185*k,INK,[knee,ankle]);path(g,.135*k,'#e89e69',[knee,ankle]);path(g,.05*k,'#ffc48f',[[knee[0]-.03*k,knee[1]],[ankle[0]-.03*k,ankle[1]]])
   const hem=[mix(h[0],knee[0],.72),mix(h[1],knee[1],.72)]
   path(g,.185*k,INK,[hem,knee]);path(g,.135*k,'#e89e69',[hem,knee])
   path(g,.27*k,INK,[h,hem]);path(g,.22*k,'#6b5730',[h,hem]);path(g,.07*k,'#97803f',[[h[0]-.05*k,h[1]],[hem[0]-.05*k,hem[1]]])
   // Boot and a grey wool sock turned down over it
   path(g,.22*k,INK,[[f[0],f[1]-.13*k],[f[0],f[1]-.045*k]]);path(g,.17*k,'#8d4827',[[f[0],f[1]-.12*k],[f[0],f[1]-.05*k]])
   path(g,.05*k,'#d18248',[[f[0]-.05*k,f[1]-.12*k],[f[0]-.05*k,f[1]-.06*k]]);path(g,.06*k,'#d8d2c6',[[f[0]-.06*k,f[1]-.185*k],[f[0]+.06*k,f[1]-.185*k]])
  }
  const m=[(hip(-1)[0]+hip(1)[0])/2,hip(1)[1]]
  // Everything above the belt turns as one, and folds forward in a crouch.
  const roll=lean*.5+s.head*.03,fold=mix(1,.74,c),facing=abs(M_turn(yaw))>2.05
  g.save();g.translate(m[0],m[1]);g.rotate(roll)
  const T=.6*k*fold,W=.56*k,sh=-T*.84
  arms(g,a,k,sh,W,c,facing)
  const coat=facing?cuts.front:cuts.coat
  g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high'
  g.drawImage(coat,-W*.5,-T-.02*k,W,T+.12*k)
  const H=.6*k,hx=s.head*.035*k,hy=-T-.2*k*mix(1,.8,c)
  const head=()=>{g.save();g.translate(hx,hy+.08*k);g.rotate(s.head*.1-roll*.55);g.drawImage(facing?cuts.face:cuts.back,-H*.5,-H*.5,H,H*(facing?1:.9));g.restore()}
  if(facing){head()}
  else{head();pack(g,a,k,T)}
  if(night>.35&&!facing){path(g,3,INK,[[hx-H*.36,hy],[hx+H*.36,hy]]);path(g,1.5,'#d6493a',[[hx-H*.36,hy],[hx+H*.36,hy]])}
  g.restore()
  cloud(g,true,a.z)
  g.restore()
 }
 const M_turn=y=>{y%=PI*2;if(y>PI)y-=PI*2;if(y<-PI)y+=PI*2;return y}
 function arms(g,a,k,sh,W,c,facing){
  // Hands forward and low, wide when he is in the air. On the flat they pull.
  const pull=ease(s.plant),out=s.arms
  for(const q of [-1,1]){
   const x0=q*W*.4,y0=sh+.02*k,tuck=c*(1-out)
   const up=out*(.16+.1*sin(s.flap*.8+q))+(q===-Math.sign(a.edge||1)?abs(a.edge)*.12:0)
   const elbow=[x0+q*k*mix(.17,.1,tuck)+q*out*.1*k,y0+k*(.17-up*.8)]
   const hand=[x0+q*k*(mix(.24,.05,tuck)+out*.3),y0+k*(mix(.26,.2,tuck)-up*1.9+pull*.12)]
   // The pole runs back past him in a tuck and hangs from the hand otherwise.
   const tip=tuck>.55?[hand[0]+q*.2*k,hand[1]+.24*k+.03*k*sin(s.flap*.4)]:[hand[0]+q*(.1+.24*out+.12*a.edge*q)*k,hand[1]+(.62-.22*out-.1*pull)*k]
   path(g,4,INK,[hand,tip]);path(g,2,'#c9d3e6',[hand,tip])
   const b=[mix(hand[0],tip[0],.88),mix(hand[1],tip[1],.88)];g.strokeStyle='#2c2030';g.lineWidth=1.6;g.beginPath();g.ellipse(b[0],b[1],.055*k,.025*k,0,0,PI*2);g.stroke()
   path(g,.19*k,INK,[[x0,y0],elbow]);path(g,.145*k,INK,[elbow,hand])
   path(g,.145*k,'#36492f',[[x0,y0],elbow]);path(g,.05*k,'#546b45',[[x0-.03*k,y0],[elbow[0]-.03*k,elbow[1]]])
   path(g,.1*k,'#e89e69',[elbow,hand]);path(g,.15*k,'#465c3b',[elbow,[mix(elbow[0],hand[0],.22),mix(elbow[1],hand[1],.22)]])
   g.fillStyle=INK;g.beginPath();g.arc(hand[0],hand[1],.075*k,0,7);g.fill();g.fillStyle='#a5371f';g.beginPath();g.arc(hand[0],hand[1],.056*k,0,7);g.fill();g.fillStyle='#e4603a';g.fillRect(hand[0]-.035*k,hand[1]-.045*k,.04*k,.03*k)
  }
 }
 // A canvas pack with the lid undone and a passenger facing backwards
 function pack(g,a,k,T){
  const w=.4*k,top=-T*.56,h=T*.58,bounce=a.air?-.03*k*clamp(a.vy/5,-1,1):sin(s.flap*1.1)*.006*k*clamp(a.speed/9)
  const i=s.joy>0?2:s.blink<0?3:abs(a.edge)>.6?1:0,p=cuts.look[i]
  const pw=.47*k,ph=pw*.694,px=-s.head*.03*k,py=top-ph*.80+bounce
  const ears=s.ears
  // Wind from behind his head lifts both ears toward us.
  g.save();g.translate(px,py+ph*.45);g.rotate(-s.lean*.35+(i===1?0:s.head*.06))
  const flip=i===1&&a.edge<0
  if(flip)g.scale(-1,1)
  const n=p.width,m=p.height,side=round(n*.27)
  for(const q of [0,1]){
   g.save();const x=q?pw*.5-pw*.27:-pw*.5+pw*.27
   g.translate(q?x:x,-ph*.2);g.rotate((q?-1:1)*clamp(ears,-.4,1)*(.62+.1*sin(s.flap*1.7+q)))
   g.drawImage(p,q?n-side:0,0,side,m,q?0:-pw*.27,-ph*.25,pw*.27,ph);g.restore()
  }
  g.drawImage(p,side-3,0,n-side*2+6,m,-pw*.5+pw*.27-1.5,-ph*.45,pw*.46+3,ph)
  g.restore()
  const r=(x,y,w,h,q,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,q);g.fill()}
  r(-w/2-2,top-2,w+4,h+4,k*.075,INK);r(-w/2,top,w,h,k*.065,'#a14a25')
  r(-w/2,top,w*.4,h,k*.065,'#c4622e');r(-w/2+w*.12,top+h*.42,w*.76,h*.46,k*.04,INK);r(-w/2+w*.14,top+h*.44,w*.72,h*.42,k*.035,'#8a3c22')
  r(-w/2+w*.14,top+h*.44,w*.72,h*.1,k*.02,'#d6783a')
  r(-w/2-2,top-3,w+4,h*.16,k*.05,INK);r(-w/2,top-1.5,w,h*.13,k*.04,'#dc8a42');r(-w/2,top-1.5,w,2,1,'#ffc879')
  for(const x of [-.26,.26])r(x*w-2,top+h*.08,4.5,h*.5,1,'#54301f'),r(x*w-3,top+h*.42,6.5,4,1,'#ffd27a')
  // His paws are over the edge.
  for(const x of [-.17,.17]){r(x*w-k*.045,top-k*.03+bounce*.5,k*.09,k*.075,k*.03,INK);r(x*w-k*.036,top-k*.024+bounce*.5,k*.072,k*.06,k*.026,'#d5743c');r(x*w-k*.03,top-k*.022+bounce*.5,k*.05,k*.022,k*.01,'#f29a59')}
 }
 // Over he goes. Then he sits up in it, and the pup shakes himself off.
 function tumble(g,a,k){
  const t=a.down,[x,y]=SkiView.project(a.x,a.y,a.z)
  const over=ease(t/.8),up=ease((t-1.35)/.4)
  g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high'
  const ski=(dx,dy,r)=>{g.save();g.translate(x+dx*k,y+dy*k);g.rotate(r);for(const [w,c] of [[.13,INK],[.09,'#c87a35'],[.03,'#a5371f']]){path(g,w*k,c,[[-.72*k,0],[.62*k,0],[.78*k,-.1*k]])}g.restore()}
  const f=1-over
  ski(-.75-.3*f*a.side,-.02-f*.5,-.16+f*4*a.side);ski(.8,.06-f*.7,.32-f*5*a.side)
  g.save();g.translate(x,y-(.42+.35*sin(over*PI))*k+up*-.12*k);g.rotate(a.side*over*PI*2+(t>.8&&t<1.4?sin(t*34)*.035:0))
  const T=.55*k,W=.54*k
  for(const q of [-1,1]){path(g,.24*k,INK,[[q*.1*k,.08*k],[q*.3*k,.3*k]]);path(g,.19*k,'#6b5730',[[q*.1*k,.08*k],[q*.26*k,.27*k]]);path(g,.2*k,INK,[[q*.3*k,.3*k],[q*.42*k,.34*k]]);path(g,.15*k,'#8d4827',[[q*.3*k,.3*k],[q*.42*k,.34*k]])
   path(g,.18*k,INK,[[q*.2*k,-.3*k],[q*.44*k,-.05*k]]);path(g,.13*k,'#36492f',[[q*.2*k,-.3*k],[q*.4*k,-.1*k]]);g.fillStyle='#a5371f';g.beginPath();g.arc(q*.45*k,-.04*k,.06*k,0,7);g.fill()}
  g.drawImage(cuts.coat,-W/2,-T*.75,W,T)
  const H=.46*k;g.drawImage(cuts.back,-H/2,-T*.75-H*.62,H,H*.9)
  // Snow in his hair
  if(t>.4){g.fillStyle='#f4f6ff';for(let i=0;i<9;i++)g.fillRect(-H*.34+i*H*.08,-T*.75-H*.5-(i%3)*H*.06+(t>1.2?(t-1.2)*k*(i%4)*.3:0),4+i%3*2,4)}
  g.translate(0,-.02*k);s.lean=0;pack(g,{...a,edge:0,air:false,vy:0,speed:0},k,T*.92)
  g.restore()
 }
 return {begin,advance,draw,puff,get puffs(){return puffs}}
})()
