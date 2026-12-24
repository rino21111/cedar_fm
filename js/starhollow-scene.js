/* What the Hollow of Stars looks like. The cave is painted and then hidden,
   and his lamp is what shows it. Crystal, prisms, little stars, bats, the
   dog finding the floor, and the sky inside the mountain at the end of it.
   Everything here is read from starhollow.js and nothing is written back. */
window.StarhollowScene=(()=>{
 'use strict'
 const {abs,min,max,sin,cos,PI,floor,exp,hypot,atan2}=Math
 const {shine,glow,seed,rnd,clamp,mix,ease,TAU,canvas,F,facet,needle,star,SIGN,edge,grip}=ClimbPaint
 const P=ClimbPaint.kit({files:{grotto:'windward-grotto.webp',sky:'summit-stars.png'},ink:'#060818',spark:'190,226,255',
  ramp:[[0,'#0a0d24'],[.25,'#1c2450'],[.46,'#39467f'],[.62,'#6478ad'],[.8,'#9db8dc'],[1,'#e8f6ff']],moss:null,dust:['150,176,220','120,140,200']})
 // Three families of crystal, bottom of the mountain to the top
 const HUES=[['#0d3a5c','#1b86a8','#7fe9f2','#effffd','120,232,244'],['#2a1a66','#6246c4','#b9a4ff','#f8f3ff','178,150,255'],['#4a164f','#b0418f','#ffa6d3','#fff3fa','255,150,214']]
 const hue=y=>HUES[y>5800?0:y>2400?1:2]
 let gems={},veil=null,echoes=[],bloom=0
 // A shelf of them, flat on top. Drawn once asleep and once awake.
 function gem(c){
  const id=c.i;if(gems[id])return gems[id]
  const w=c.r-c.l,M=30,h=92,h0=hue(c.y),out=[0,1].map(on=>{
   const k=canvas((w+M*2)*F,(h+M*2)*F),g=k.getContext('2d');g.scale(F,F);g.translate(M,M)
   const n=floor(w/13);for(let row=0;row<2;row++)for(let i=0;i<=n;i++){
    const u=i/n,q=seed(i*3+id*7+row),x=mix(9,w-9,u),l=(row?24:38)+(row?26:36)*(1-abs(u-.5)*1.7)*(.5+q)
    needle(g,x,5,-(u-.5)*(row?.7:1.15)+(q-.5)*.2,max(12,l),row?11+q*7:14+q*9,h0,on)
   }
   // The tabletop
   const top=[[-2,3],[w*.12,-1],[w*.88,-1],[w+2,3],[w-5,11],[w*.5,14],[5,11]]
   g.lineJoin='round';g.lineWidth=2.6;g.strokeStyle='#060818';g.beginPath();top.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.closePath();g.stroke()
   facet(g,top,on?h0[2]:h0[0]);facet(g,[[-2,3],[w*.12,-1],[w*.88,-1],[w+2,3],[w*.8,5],[w*.2,5]],on?h0[3]:h0[1],on?1:.6)
   for(let i=0;i<5;i++){const x=w*(.14+i*.17);facet(g,[[x,5],[x+w*.1,5],[x+w*.05,13]],on?h0[3]:h0[1],.35)}
   return k
  })
  out.M=M;return gems[id]=out
 }
 const lay=(g,k,x,y)=>g.drawImage(k,x-30,y-30,k.width/F,k.height/F)
 // Glasswings hide in the dark tips of the crystal. When the headlamp
 // finds a shelf the nearest pair fly up, circle and come back to roost.
 let wings=[]
 function glasswings(g,a,t,calm){
  if(calm)return
  for(const f of wings){
   const c=f.stone,q=f.age,h=hue(c.y)
   if(abs(c.y-a.y)>500)continue
   for(let i=0;i<2;i++){
    const u=clamp((q-i*.14)/2.52),rise=sin(PI*u)**.55,side=i?-1:1
    if(rise<.01)continue
    const x=c.x+side*(32+rise*(38*sin(u*8+i)+40)),y=c.y-rise*(92+26*i+17*sin(u*13))
    g.save();g.translate(x,y);g.rotate(side*.27*cos(u*11))
    shine(g,0,0,24,h[4],.48*rise)
    g.globalAlpha=rise
    for(const d of [-1,1]){
     g.save();g.scale(d*(.64+.36*cos(t*32+i*2)),1)
     for(const [color,dx,dy,w,l] of [[h[1],.8,0,6,4],[h[2],1,1,3,3],[h[2],1,-5,7,5],[h[3],4,-7,5,4],[h[1],5,-5,2,2]]){
      g.fillStyle=color;g.fillRect(dx,dy,w,l)
     }
     g.restore()
    }
    g.fillStyle='#162238';g.fillRect(-1,-3,2,7)
    g.fillStyle=h[3];g.fillRect(-1,-4,2,2)
    g.restore()
   }
  }
 }
 // A bigger companion in the ceiling. The first bark on each landing
 // brings the stars out from the paws to the nose as the echo reaches them.
 // Repeat barks keep showing the stone without repeating the whole drawing.
 const seen=new Set()
 let guide=null,interest=null,returning=0
 const outline=[
  [-94,-32],[-79,-34],[-69,-46],[-54,-48],[-40,-40],[-34,-25],
  [-11,-14],[19,-17],[43,-14],[63,-18],[83,-39],[95,-36],[85,-14],[62,-3],
  [67,10],[88,24],[85,31],[58,20],[45,16],[31,5],[12,7],[-19,15],[-35,14],
  [-51,27],[-85,31],[-91,25],[-59,15],[-44,-4],[-62,-16],[-80,-17],[-94,-27]
 ]
 const branches=[
  [[-66,-34],[-55,-47]],       // eye
  [[-53,-30],[-35,-12],[-23,-21],[-41,-39]], // floppy ear
  [[-42,-4],[-24,-20]],       // collar
  [[-30,12],[-18,27],[-25,38],[-34,38]],
  [[31,5],[38,22],[28,32],[27,40],[44,33],[53,18]]
 ]
 function hound(g,calm){
  if(!guide)return
  const {x,y,dir,age}=guide,u=calm?0:ease(age/1.52),power=ease(age/.34)*ease((1.56-age)/.65)
  const stride=sin(u*PI)*9,tail=sin(u*TAU)*9
  if(power<.01)return
  g.save()
  g.translate(x+dir*56*(u-.5),y-stride*1.5)
  g.scale(-dir,1);g.globalCompositeOperation='lighter'
  shine(g,0,0,152,'85,147,251',.29*power,78)
  // Filaments join pinpoints, distinct from the big gold playable stars.
  function joint([x,y]){
   if(y>20)return [x+Math.sign(x)*stride,y+stride*.7]
   return [x,y+(x>60&&y<0?tail:x< -40?-stride*.6:0)]
  }
  function draw(points,closed){
   const joints=points.map(joint)
   g.beginPath()
   for(const [x,y] of joints)g.lineTo(x,y)
   if(closed){g.closePath();g.fillStyle='#729cff';g.globalAlpha=.115*power;g.fill()}
   g.lineWidth=1.1;g.strokeStyle='#a4caff';g.globalAlpha=.65*power;g.stroke()
   for(let i=0;i<points.length;i++){
    const [px,py]=points[i],[xx,yy]=joints[i]
    const hot=px===-66||px===-42||px===-94&&py===-32
    const n=power*ease((age+py*.003)/.22),r=hot?3.1:i%3?1.1:1.8
    shine(g,xx,yy,r*6,hot?'255,185,100':'141,193,255',.72*n)
    g.fillStyle=hot?'#ffe6a2':'#def4ff';g.globalAlpha=n
    g.fillRect(xx-r,yy-r,r*2,r*2)
    if(hot||!(i%3)){g.fillRect(xx-.6,yy-r*2.5,1.2,r*5);g.fillRect(xx-r*2.5,yy-.6,r*5,1.2)}
   }
  }
  draw(outline,true);for(const part of branches)draw(part,false)
  g.restore()
 }
 // The echo lights up the cave. Keep an unlit dog stone completely
 // out of it, or the ring briefly advertises a jump through the floor.
 const visible=c=>!c.dog||c.light>0
 // A little light remains on the facets the dog walked on. These go out
 // with the shelf, never promising a foothold that is no longer there.
 function tracks(g,c){
  g.save();g.translate(c.x,c.y+16);g.globalCompositeOperation='lighter'
  for(const d of [-1,1]){
   const x=d*22,y=d*3
   shine(g,x,y,22,'255,171,80',.7*c.on)
   g.globalAlpha=c.on;g.fillStyle='#fff4c5';g.beginPath()
   g.ellipse(x,y,4.4,3.6,0,0,TAU)
   for(const k of [-1,0,1]){g.moveTo(x+k*4,y-6);g.ellipse(x+k*4,y-6+abs(k)*1.5,1.55,1.95,k*.3,0,TAU)}
   g.fill()
  }
  g.restore()
 }

 // The lamp goes out a moment before he springs. Stay visibly in
 // the pack through that pause, then hop back in on the far bank.
 function rider(a){
  return a.pup.out&&(a.pup.at<0||returning>=1)?{...a,pup:null}:a
 }
 function advance(dt,s,a,events){
  const p=a.pup
  if(!p.out){returning=0;echoes.length=0}
  else if(returning||a.arrived&&p.at===Starhollow.stones.length-1&&!p.from&&a.mode==='ground'&&a.x>=p.x-106){
   returning=min(1,returning+dt/.45)
  }
  if(guide){
   guide.age+=dt
   if(!a.pup.out||guide.age>=1.56)guide=null
  }
  interest=null
  for(const f of wings){
   f.age+=dt
   if(!s.calm&&f.age<1.8)interest={x:f.stone.x,y:f.stone.y-90}
  }
  wings=wings.filter(f=>f.age<2.7)
  P.advance(dt,s,rider(a));bloom=a.arrived?min(1,bloom+dt/3.4):0
  for(const e of events){
   P.common(e,a)
   const c=e.i!=null&&(e.type==='lit'||e.type==='out')?Starhollow.crystals[e.i]:null
   if(e.type==='lit'&&!s.calm&&!c.dog&&!(c.i%3)&&!wings.some(f=>f.stone===c))wings.push({stone:c,age:0})
   if(e.type==='lit'){const rgb=hue(c.y)[4];for(let i=0;i<12;i++)P.add(rnd(c.l,c.r),c.y-2,rnd(-14,14),-rnd(10,70),rnd(.5,1.2),rnd(1.2,2.8),rgb)}
   if(e.type==='out')for(let i=0;i<10;i++)P.add(rnd(c.l,c.r),c.y+rnd(0,50),rnd(-16,16),rnd(10,60),rnd(.4,.9),rnd(1,2.2),hue(c.y)[4],'mote',60)
   if(e.type==='hush'||e.type==='back'){const c=Starhollow.shades[e.i];for(let i=0;i<8;i++)P.add(rnd(c.l,c.r),c.y+rnd(0,30),rnd(-24,24),rnd(-30,24),rnd(.4,.9),rnd(1.2,2.6),'170,156,255','mote',20)}
   if(e.type==='raise')P.ring(a.x,a.y-30,40,'#dff4ff',.4,2)
   if(e.type==='leap'){P.burst(e.x,e.y,26,1.2);P.ring(e.x,e.y,86,'#dff4ff',.5)}
   if(e.type==='bend'){P.flash=max(P.flash,.25);P.ring(e.x,e.y,130,'#fff4ff',.6,5);for(const c of ['255,140,160','255,220,140','150,255,190','140,190,255','210,150,255'])P.burst(e.x,e.y,7,1.5,c)}
   if(e.type==='mote'){P.burst(e.x,e.y,34,1.3,'255,240,180');P.ring(e.x,e.y,96,'#fff2c0',.55)}
   if(e.type==='bats')for(let i=0;i<14;i++)P.add(e.x,e.y,rnd(-120,120),rnd(-80,80),rnd(.3,.8),rnd(1,2),'170,130,200')
   if(e.type==='swat')P.burst(e.x,e.y,24,1.3,'200,150,230')
   if(e.type==='dark'){P.burst(e.x-8,e.y-40,16,.8,'255,190,110')}
   if(e.type==='bark'){
    echoes.push({x:e.x,y:e.y,q:0})
    const i=a.pup.at
    if(!seen.has(i)&&[0,3,6].includes(i)){
     seen.add(i)
     const dir=i===0?-1:1
     guide={age:0,dir,x:e.x-dir*102,y:e.y-129}
    }
   }
   if(e.type==='dark')seen.clear()
  }
  for(const e of echoes)e.q+=dt/1.5
  echoes=echoes.filter(e=>e.q<1)
  if(a.mode==='leap')for(let i=0;i<3;i++)P.add(a.x+rnd(-8,8),a.y-27+rnd(-12,12),rnd(-30,30),rnd(-30,30),rnd(.3,.8),rnd(1.4,3.2),i?'190,226,255':'255,240,190')
  if(!s.calm&&Math.random()<dt*7)P.add(a.x+rnd(-420,420),a.y+rnd(-260,200),rnd(-6,6),-rnd(3,14),rnd(1.5,3),rnd(.8,1.7),'150,190,255')
 }
 // ---- pieces of the cave
 // A shaft of ice with no floor in it, made of the walls of the painted
 // grotto. Four stretches of it, two of them turned round, each fading in over
 // the one above, and the last runs into the first.
 let deepIce=null
 function shaft(){
  if(deepIce||!P.art.grotto)return deepIce
  const W=1530,TALL=440,FADE=130,NET=TALL-FADE,at=[[560,176],[1330,196],[560,176],[1330,196]],one=canvas(W,TALL),o=one.getContext('2d'),c=canvas(W,NET*4),g=c.getContext('2d')
  for(let n=-1;n<4;n++){
   const k=(n+4)%4,[x,y]=at[k];o.globalCompositeOperation='copy';o.save();if(k>1){o.translate(W,0);o.scale(-1,1)}o.drawImage(P.art.grotto,x,y,W,TALL,0,0,W,TALL);o.restore()
   if(n>=0){o.globalCompositeOperation='destination-out';const m=o.createLinearGradient(0,0,0,FADE);m.addColorStop(0,'#000');m.addColorStop(1,'#0000');o.fillStyle=m;o.fillRect(0,0,W,FADE)}
   g.drawImage(one,0,n*NET)
  }
  return deepIce=c
 }
 function behind(g,x,w,cam,t){
  const u=clamp(cam/7460),q=g.createLinearGradient(0,0,0,540),lo=u>.5
  q.addColorStop(0,lo?'#0a1840':'#1a0f3c');q.addColorStop(1,lo?'#0f3358':'#3a1c5c');g.fillStyle=q;g.fillRect(x,0,w,540)
  const i=shaft()
  if(i){
   const h=i.height*.75,off=((cam*.32)%h+h)%h
   for(const n of [0,1])P.plate(g,i,P.left-14-P.left*.16,h*n-off)
   g.save();g.globalCompositeOperation='soft-light';g.globalAlpha=.8;g.fillStyle=u>.75?'#1b7ea0':u>.36?'#6a3fd0':'#b03c96';g.fillRect(x,0,w,540);g.restore()
   g.globalAlpha=.36;g.fillStyle='#070a24';g.fillRect(x,0,w,540);g.globalAlpha=1
  }
 }
 // Threads with a light on the end. More and more of them, higher up.
 function threads(g,x,w,cam,t,k,al){
  for(let i=0;i<26;i++){
   const px=seed(i+k*31)*2000+P.left*(1-k),l=60+190*seed(i+k*7),top=((seed(i+k*13)*900-cam*k)%900+900)%900-260
   if(px<x-10||px>x+w+10)continue
   const sway=sin(t*.6+i)*5
   g.globalAlpha=al*.35;g.strokeStyle='#8fb4ff';g.lineWidth=.8;g.beginPath();g.moveTo(px,top);g.quadraticCurveTo(px+sway*.3,top+l*.5,px+sway,top+l);g.stroke()
   for(let n=1;n<5;n++)shine(g,px+sway*(n/4)**2,top+l*n/4,3+5*(n===4),'170,220,255',al*(.35+.3*sin(t*1.7+i*3+n)))
  }
  g.globalAlpha=1
 }
 const DEEP=[240,170,170,150,190,110,190,150,130,160,240,100,190,200,170]
 function ledge(g,q,i){
  const c=P.cut('ledge'+i,q.r-q.l,DEEP[i],{round:.34,taper:i===0||i===2||i===4||i===6||i===10||i>11?.03:.3,k:50+i,deep:.75});P.lay(g,c,q.l,q.y+1)
  // A few little ones that never went to sleep
  const h=hue(q.y);for(let k=0;k<(q.r-q.l)/90;k++){const x=mix(q.l+24,q.r-24,seed(k*5+i*11)),y=q.y+3;for(let n=0;n<3;n++)needle(g,x+n*6-6,y,PI+(n-1)*.42,9+12*seed(k+n+i),5,h,1)}
 }
 // The other kind. Black all through, with one eye along the front that shuts.
 const slabs={}
 function slab(c){
  if(slabs[c.i])return slabs[c.i]
  // The same stone as everything else in here, with the dark got into it
  const w=c.r-c.l,s=P.cut('shade'+c.i,w,56,{round:.4,taper:.5,k:130+c.i,deep:.35,grass:null});if(!s)return null
  const k=canvas((w+20)*F,80*F),g=k.getContext('2d');g.scale(F,F);g.translate(10,6);g.drawImage(s,-s.M,-s.M,s.width/F,s.height/F)
  g.globalCompositeOperation='source-atop';const q=g.createLinearGradient(0,0,0,56);q.addColorStop(0,'#4436a080');q.addColorStop(.3,'#231a6699');q.addColorStop(1,'#0b0626d0');g.fillStyle=q;g.fillRect(-10,-6,w+20,80)
  g.fillStyle='#8c7df0';g.fillRect(2,0,w-4,1.5);g.fillStyle='#5a4cb0';g.fillRect(2,1.5,w-4,2.2);g.globalCompositeOperation='source-over'
  return slabs[c.i]=k
 }
 function shade(g,c,t){
  const w=c.r-c.l,u=c.on
  const k=u>.02&&slab(c);if(k){g.globalAlpha=u;g.drawImage(k,c.l-10,c.y-6+(1-u)*7,k.width/F,k.height/F)}
  g.save();g.globalAlpha=1
  // Where it was, while it is not
  if(u<.98){g.globalAlpha=(1-u)*.6;g.strokeStyle='#a99cff';g.lineWidth=1.3;g.setLineDash([3,7]);g.lineDashOffset=-t*14;g.strokeRect(c.l+3,c.y+2,w-6,20);g.setLineDash([])}
  g.globalAlpha=u;g.fillStyle='#d9d0ff';g.fillRect(c.l+3,c.y-.6,w-6,1.6)
  // The eye: open in the dark, a line in the light
  const x=c.x,y=c.y+17,h=6.4*u*(sin(t*.9+c.i*2)>.985?.15:1);g.globalAlpha=.4+.6*u;g.fillStyle='#e6deff';g.strokeStyle='#c3b6ff';g.lineWidth=1.4
  g.beginPath();g.moveTo(x-13,y);g.quadraticCurveTo(x,y-h*2,x+13,y);g.quadraticCurveTo(x,y+h*2,x-13,y);g.fill();g.stroke()
  if(u>.4){g.fillStyle='#0b0820';g.beginPath();g.arc(x+3*sin(t*.5+c.i),y,min(3.6,h*.62),0,TAU);g.fill()}
  g.restore();g.globalAlpha=1
 }
 function prism(g,p,a,t){
  const path=a.lamp.path,i=path.findIndex(([x,y])=>x===p.x&&y===p.y)
  const on=a.lamp.aim===p||i>=0
  // Both corners catch the same warm glint. It can be seen from the
  // lower shelf, even before he has raised the lamp. While in flight,
  // the bent line stays where it was when he jumped.
  const linked=i>0?path.length>3:p.next||Starhollow.prisms.some(q=>q.next===p)
  const end=path[i+1],angle=i>0&&end?atan2(p.y-end[1],end[0]-p.x):p.next?atan2(p.y-p.next.y,p.next.x-p.x):p.out
  const c=cos(angle),s=-sin(angle)
  // Where it would send him, faintly, all the time
  g.save();g.globalCompositeOperation='lighter';const q=g.createLinearGradient(p.x,p.y,p.x+c*p.len,p.y+s*p.len);q.addColorStop(0,`rgba(200,225,255,${on?.3:.42})`);q.addColorStop(1,'rgba(200,225,255,0)');g.strokeStyle=q;g.lineWidth=2;g.setLineDash([3,9]);g.lineDashOffset=-t*26;g.beginPath();g.moveTo(p.x+c*30,p.y+s*30);g.lineTo(p.x+c*p.len,p.y+s*p.len);g.stroke();g.setLineDash([]);shine(g,p.x,p.y,on?120:74,'200,220,255',on?.7:.36);g.restore()
  if(linked){
   g.save();g.globalCompositeOperation='lighter';shine(g,p.x,p.y,86,'255,184,75',.76);g.restore()
  }
  g.save();g.translate(p.x,p.y);g.rotate(-p.out+PI/2)
  const tri=[[0,-30],[25,17],[-25,17]];g.lineJoin='round';g.lineWidth=5;g.strokeStyle='#060818';g.beginPath();tri.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.stroke()
  facet(g,tri,'#5a79c8');facet(g,[[0,-30],[25,17],[0,4]],linked?'#ffc475':'#a8c8ff');facet(g,[[0,-30],[-25,17],[0,4]],linked?'#fff8cb':'#e9f4ff',.9);facet(g,[[25,17],[-25,17],[0,4]],'#8a7be0')
  g.strokeStyle='#fff';g.globalAlpha=.8;g.lineWidth=1.3;g.beginPath();g.moveTo(-23,16);g.lineTo(0,-28);g.stroke()
  ;['#ff8fa8','#ffd98f','#9affc4','#8fc0ff','#d6a0ff'].forEach((h,i)=>{g.globalAlpha=.75;g.strokeStyle=h;g.lineWidth=2;g.beginPath();g.moveTo(-8+i*4,12);g.lineTo(-3+i*1.5,-12);g.stroke()})
  g.restore();g.globalAlpha=1
  grip(g,p.x,p.y,44,a,{aim:a.lamp.aim===p})
 }
 // The little stars leave a trail in the dark when touched. Follow it
 // to the next one, even as the two wander around their different orbits.
 function starDust(g,from,to,t){
  const wake=clamp(from.gone*.5)
  if(!wake)return
  g.save();g.globalCompositeOperation='lighter';g.fillStyle='#ffe1a2'
  for(let i=1;i<22;i++){
   const u=i/22,x=mix(from.x,to.x,u),y=mix(from.y,to.y,u)-sin(PI*u)*16
   const drift=seed(i*3+from.i)*TAU,r=1+seed(i+20)*2
   g.globalAlpha=wake*(.36+.25*sin(drift+t*3))
   g.fillRect(x+cos(drift)*6,y+sin(drift+t)*6,r,r)
  }
  g.restore()
 }
 function mote(g,m,a,t){
  if(m.orbit){g.save();g.globalAlpha=.16;g.strokeStyle='#ffeeb8';g.lineWidth=1;g.setLineDash([2,8]);g.beginPath();g.arc(m.hx,m.hy,m.orbit,0,TAU);g.stroke();g.restore()}
  grip(g,m.x,m.y,26,a,{aim:a.lamp.aim===m,back:m.gone?1-m.gone/3:null});if(m.gone)return
  star(g,m.x,m.y+sin(t*2+m.i)*2,11+(a.lamp.aim===m?4:0)+sin(t*5+m.i)*1.2,t)
 }
 function bat(g,x,y,z,flap,face){
  g.save();g.translate(x,y);g.scale(face*z,z);g.fillStyle='#2a0a18';g.strokeStyle=SIGN.harm;g.lineWidth=1.3
  g.beginPath();g.moveTo(0,-3);g.quadraticCurveTo(8,-12*flap,17,-7*flap);g.quadraticCurveTo(12,-1,10,4*flap);g.quadraticCurveTo(5,1,0,5);g.quadraticCurveTo(-5,1,-10,4*flap);g.quadraticCurveTo(-12,-1,-17,-7*flap);g.quadraticCurveTo(-8,-12*flap,0,-3);g.fill();g.stroke()
  g.beginPath();g.arc(0,-1,4,0,TAU);g.fill();g.fillStyle='#ffd0c0';g.fillRect(-2.4,-2.4,1.6,1.6);g.fillRect(.9,-2.4,1.6,1.6);g.restore()
 }
 function swarm(g,b,t){
  for(let i=0;i<9;i++){
   if(b.fly){const r=9+22*seed(i),q=t*(5+3*seed(i+4))+i*2.4;bat(g,b.x+cos(q)*r,b.y+sin(q*1.3)*r*.8,.75+.4*seed(i+9),sin(t*32+i*2),cos(q)>0?1:-1);continue}
   // Hanging head down, and shifting about when the light finds them
   const x=b.x+(i%5-2)*11+(i>4?5:0),y=b.y+(i>4?14:-3)+seed(i)*7,j=b.stir*sin(t*60+i*9)*2.4
   g.save();g.translate(x+j,y);g.fillStyle='#1d0716';g.strokeStyle='#c23a3c';g.lineWidth=1.1;g.beginPath();g.moveTo(0,-15);g.quadraticCurveTo(7,-8,5,3);g.quadraticCurveTo(0,10,-5,3);g.quadraticCurveTo(-7,-8,0,-15);g.fill();g.stroke();if(b.stir>.1||sin(t*.7+i*2)>-.8){g.fillStyle='#ff8a70';g.fillRect(-2.6,3,2,2);g.fillRect(.8,3,2,2)}g.restore()
  }
  g.save();g.globalCompositeOperation='lighter';shine(g,b.x,b.y,70,SIGN.hot,.4+.4*b.stir);g.restore()
  if(b.stir>.05&&!b.fly){g.strokeStyle=SIGN.harm;g.globalAlpha=.8;g.lineWidth=2;g.beginPath();g.arc(b.x,b.y,38,-PI/2,-PI/2+TAU*b.stir);g.stroke();g.globalAlpha=1}
 }
 // ---- the dark, with holes in it
 function dark(g,x,w,cam,a,t){
  const Z=5,W=Math.ceil(w/Z),H=108;if(!veil||veil.width!==W)veil=canvas(W,H)
  const v=veil.getContext('2d'),L=a.lamp,off=a.pup.out&&!a.arrived,deep=off?clamp(a.pup.out*2.2):0
  v.setTransform(1,0,0,1,0,0);v.globalCompositeOperation='copy';v.globalAlpha=1;v.fillStyle=`rgba(3,4,16,${mix(mix(.6,.97,deep),.1,ease(bloom))})`;v.fillRect(0,0,W,H)
  v.globalCompositeOperation='destination-out';v.setTransform(1/Z,0,0,1/Z,-x/Z,-cam/Z)
  const hole=(px,py,r,al)=>shine(v,px,py,r,'0,0,0',al)
  hole(a.x,a.y-30,mix(170,74,deep),mix(.85,.5,deep))
  if(L.power>.02){
   const l=L.path
   if(l.length)for(let i=1;i<l.length;i++){v.globalAlpha=.8*L.power;v.strokeStyle='#000';v.lineCap='round';for(const [k,al] of [[120,.25],[74,.4],[34,.6]]){v.globalAlpha=al*L.power;v.lineWidth=k;v.beginPath();v.moveTo(...l[i-1]);v.lineTo(...l[i]);v.stroke()}hole(l[i][0],l[i][1],100,.6*L.power)}
   else for(const [k,al] of [[.34,.35],[.24,.5],[.14,.6]]){const r=430,q=v.createRadialGradient(L.x,L.y,10,L.x,L.y,r);q.addColorStop(0,'#000');q.addColorStop(.5,'rgba(0,0,0,.6)');q.addColorStop(1,'rgba(0,0,0,0)');v.fillStyle=q;v.globalAlpha=al*L.power;v.beginPath();v.moveTo(L.x,L.y);v.arc(L.x,L.y,r,-L.angle-k,-L.angle+k);v.closePath();v.fill()}
  }
  const S=Starhollow,on=y=>y>cam-160&&y<cam+700
  for(const c of S.crystals)if(c.on>.02&&on(c.y)&&visible(c))hole(c.x,c.y+14,150,.62*c.on)
  for(const c of S.shades)if(c.on>.02&&on(c.y))hole(c.x,c.y+16,96,.42*c.on)
  for(const m of S.motes)if(!m.gone&&on(m.y))hole(m.x,m.y,90,.4)
  for(const p of S.prisms)if(on(p.y))hole(p.x,p.y,100,.4)
  for(const c of S.lamps)if(on(c.y))hole(c.x-c.face*28,c.y-26,c===a.camp&&!off?150:50,off?.2:.7)
  if(off)hole(a.pup.x,a.pup.y-16,70,.6)
  for(const e of echoes){const r=40+520*(1-(1-e.q)**2);v.globalAlpha=(1-e.q)**1.6*.75;v.strokeStyle='#000';v.lineWidth=60;v.beginPath();v.arc(e.x,e.y,r,0,TAU);v.stroke()}
  g.save();g.imageSmoothingEnabled=true;g.globalAlpha=1;g.drawImage(veil,x,cam,W*Z,H*Z);g.restore()
 }
 function beam(g,a,t){
  const L=a.lamp;if(L.power<.03)return
  const from=WindwardClimber.lamp(a)
  g.save();g.globalCompositeOperation='lighter'
  if(L.path.length){
   const l=L.path.map((p,i)=>i?p:[mix(p[0],from.x,a.mode==='aim'?1:0),mix(p[1],from.y,a.mode==='aim'?1:0)])
   g.lineCap=g.lineJoin='round'
   const go=()=>{g.beginPath();l.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()}
   for(const [w,c,al] of [[46,'#5f8fe0',.12],[22,'#8fc0ff',.18],[8,'#cfe8ff',.4],[2.4,'#ffffff',.9]]){g.globalAlpha=al*L.power;g.strokeStyle=c;g.lineWidth=w;go()}
   if(a.mode==='aim'){
    g.globalAlpha=.9;g.strokeStyle='#fff';g.lineWidth=3;g.setLineDash([2,20]);g.lineDashOffset=-t*180;go();g.setLineDash([])
    const [x,y]=l[l.length-1];g.globalAlpha=.9;g.lineWidth=2;g.strokeStyle=L.aim?'#fff2c0':'#cfe8ff';g.beginPath();g.arc(x,y,(L.aim?17:11)+2*sin(t*9),0,TAU);g.stroke();shine(g,x,y,54,'210,232,255',.6)
    g.globalAlpha=.5;g.strokeStyle='#fff2c0';g.lineWidth=2.4;g.beginPath();g.arc(a.x,a.y-27,36,-PI/2,-PI/2+TAU*clamp(1-a.held/1.5));g.stroke()
   }
  }else{
   for(const [k,al] of [[.25,.13],[.15,.16],[.06,.16]]){const r=380,q=g.createRadialGradient(from.x,from.y,4,from.x,from.y,r);q.addColorStop(0,'rgba(255,246,214,1)');q.addColorStop(.35,'rgba(200,226,255,.45)');q.addColorStop(1,'rgba(150,190,255,0)');g.fillStyle=q;g.globalAlpha=al*L.power*(.96+.04*sin(t*31));g.beginPath();g.moveTo(from.x,from.y);g.arc(from.x,from.y,r,-L.angle-k,-L.angle+k);g.closePath();g.fill()}
  }
  shine(g,from.x,from.y,30,'255,246,214',.8*L.power);g.restore();g.globalAlpha=1
 }
 function landscape(g,s,v,a,cam){
  P.load()
  const [x,w]=P.view(v),t=a.clock,S=Starhollow
  g.save();g.beginPath();g.rect(x,0,w,540);g.clip();g.imageSmoothingEnabled=true
  behind(g,x,w,cam,t);if(bloom)sky(g,x,w,a,t)
  P.mist(g,x,w,mix(360,440,.5+.5*sin(t*.1)),200,'70,90,190',.16,t,1)
  g.save();g.translate(0,-cam)
  P.cliff(g,40,-1,cam,1);P.cliff(g,1880,1,cam,2)
  const on=(y,h=260)=>y>cam-h&&y<cam+640
  S.ledges.forEach((q,i)=>{if(on(q.y))ledge(g,q,i)})
  g.imageSmoothingEnabled=true
  for(const c of S.crystals)if(on(c.y,120)&&visible(c)){const [d,l]=gem(c),low=c.light>0&&c.light<.75?.35+.65*abs(sin(t*18)):1;lay(g,d,c.l,c.y);if(c.on>.02){g.globalAlpha=c.on*low;lay(g,l,c.l,c.y);g.globalAlpha=1}}
  for(const c of S.lamps)if(on(c.y,60))P.camp(g,c,S.camps.indexOf(c)<=a.rest&&!(a.pup.out&&!a.arrived),t,S.surface,'#8fa4d8')
  g.restore();g.restore();g.globalAlpha=1
 }
 // Somebody turned the stars on.
 let milky=null
 function sky(g,x,w,a,t){
  const u=ease(bloom);if(!P.art.sky)return
  if(!milky){milky=canvas(1672,480);const q=milky.getContext('2d');q.drawImage(P.art.sky,0,0,1672,380,0,0,1672,480);const e=q.createLinearGradient(0,330,0,480);e.addColorStop(0,'#0000');e.addColorStop(1,'#000');q.globalCompositeOperation='destination-out';q.fillStyle=e;q.fillRect(0,320,1672,160)}
  g.save();g.beginPath();g.arc(a.x,420,30+1500*u*u,0,TAU);g.clip();g.globalCompositeOperation='lighter';g.globalAlpha=.95*u;g.drawImage(milky,x-20,-10,w+40,(w+40)*.36)
  P.stars(g,x,w,260,520,t*1.6,u);for(let i=0;i<16;i++)star(g,x+seed(i+60)*w,seed(i+80)**1.3*360,3+4*seed(i),t,u*(.5+.5*sin(t*1.4+i*2)),i%3?'190,220,255':'255,226,170')
  threads(g,x,w,0,t,.4,u);g.restore()
 }
 function actors(g,s,v,a,cam){
  const S=Starhollow,t=a.clock,[x,w]=P.view(v),on=(y,h=160)=>y>cam-h&&y<cam+660,p=a.pup
  P.climber(g,s,rider(a),S.surface,{night:a.lamp.power>.3?1:0,streak:'#cfe6ff',light:'84,96,120'})
  if(p.out&&p.at>=0&&returning<1)dog(g,a,p,t)
  dark(g,x,w,cam,a,t)
  hound(g,s.calm)
  glasswings(g,a,t,s.calm)
  // What makes its own light
  g.save();g.globalCompositeOperation='lighter'
  for(const c of S.crystals)if(on(c.y)&&visible(c)){
   const rgb=hue(c.y)[4],low=c.light>0&&c.light<.75?.35+.65*abs(sin(t*18)):1
   if(c.on>.02){shine(g,c.x,c.y+12,130,rgb,.42*c.on*low,80);g.globalAlpha=.85*c.on*low;g.strokeStyle='#fff';g.lineWidth=1.8;g.beginPath();g.moveTo(c.l+4,c.y);g.lineTo(c.r-4,c.y);g.stroke()}
   if(c.dog&&c.on>.4)tracks(g,c)
   // Asleep, there is only a glint along the edge of it
   if(!c.dog){g.globalAlpha=(.5+.16*sin(t*1.3+c.i))*(1-c.on);g.strokeStyle=hue(c.y)[2];g.lineWidth=1.6;g.beginPath();g.moveTo(c.l,c.y+1);g.lineTo(c.r,c.y+1);g.stroke()}
   for(const e of echoes){const r=40+520*(1-(1-e.q)**2),d=hypot(c.x-e.x,c.y-e.y);const k=clamp(1-abs(d-r)/70)*(1-e.q);if(k>0){g.globalAlpha=k;g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.moveTo(c.l,c.y);g.lineTo(c.r,c.y);g.stroke();shine(g,c.x,c.y,90,rgb,k*.5,50)}}
  }
  for(const e of echoes){const r=40+520*(1-(1-e.q)**2);g.globalAlpha=(1-e.q)**2*.55;g.strokeStyle='#bfe2ff';g.lineWidth=2.4;g.beginPath();g.arc(e.x,e.y,r,0,TAU);g.stroke()}
  g.restore();g.globalAlpha=1
  for(const q of S.ledges)if(on(q.y))edge(g,q,a,{al:p.out&&!a.arrived?.3:1})
  for(const c of S.crystals)if(on(c.y)&&visible(c))edge(g,c.surface,a,{al:c.dog||c.on>.4?1:.55,loose:!c.dog&&c.on<=.4||c.light<.75})
  for(const c of S.shades)if(on(c.y))edge(g,c.surface,a,{al:c.shut?.45:1,loose:c.on<.5})
  if(!p.out||a.arrived)for(const q of S.prisms)if(on(q.y))prism(g,q,a,t)
  for(const c of S.shades)if(on(c.y))shade(g,c,t)
  for(const [first,last] of [[0,2],[3,4],[5,8],[9,11]])for(let i=first;i<last;i++){
   const m=S.motes[i],next=S.motes[i+1]
   if(m.gone&&(on(m.y)||on(next.y)))starDust(g,m,next,s.calm?0:t)
  }
  for(const m of S.motes)if(on(m.y))mote(g,m,a,t)
  for(const b of S.bats)if(on(b.y))swarm(g,b,t)
  beam(g,a,t);if(p.out&&p.at>=0&&!returning){g.save();g.globalCompositeOperation='lighter';shine(g,p.x,p.y-16,60+60*(p.bark/.32),'255,214,150',.34+.4*(p.bark/.32));g.restore()}
  P.loose(g)
  g.save();g.translate(0,cam);P.glass(g,x,w,'2,3,14',.42,'#e8f4ff');g.restore()
 }
 function dog(g,a,p,t){
  if(!window.paintPoodle)return
  const u=returning,up=!!(u||p.from),z=.72-.17*ease((u-.8)/.2)
  const x=mix(p.x,a.x-12*a.face,u),y=mix(p.y,a.y-19,u)-51*sin(u*PI)
  g.save();g.translate(x,y)
  if(!up){
   g.fillStyle='#29133199';g.beginPath();g.ellipse(0,0,13,1.8,0,0,TAU);g.fill()
  }
  g.scale(z,z)
  paintPoodle(g,0,0,{pose:up?'walk':p.bark>0?'happy':'stand',dir:p.face<0?'left':'right',t,poised:true,gait:2})
  g.restore()
 }
 return {get interest(){return interest},begin(){P.begin();echoes=[];bloom=returning=0;guide=interest=null;wings=[];seen.clear()},advance,landscape,actors,drop(){gems={};milky=deepIce=null;P.drop()},ready:P.ready}
})()
