/* Paint for the high places. Rock cut to any shape from one painted tile,
   light, loose bits in the air, lanterns, and him in the middle of it.
   Each scene asks for a kit, says what hour it is, and draws its own wonders
   with it. Nothing here knows the rules of any place. */
window.ClimbPaint=(()=>{
 'use strict'
 const {abs,min,max,sin,cos,PI,hypot,floor,ceil,exp,sign,atan2}=Math
 const clamp=(x,a=0,b=1)=>min(b,max(a,x)),mix=(a,b,u)=>a+(b-a)*u,TAU=PI*2,F=4/3
 const ease=u=>{u=clamp(u);return u*u*(3-2*u)}
 const seed=i=>abs(sin(i*531.7+77.1)*9713.3)%1,rnd=(a,b)=>a+Math.random()*(b-a)
 const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=max(1,ceil(w));c.height=max(1,ceil(h));return c}
 const discs={},open=new Set()
 function disc(rgb){
  if(discs[rgb])return discs[rgb]
  const c=canvas(128,128),g=c.getContext('2d'),q=g.createRadialGradient(64,64,0,64,64,64)
  for(let i=0;i<=8;i++)q.addColorStop(i/8,`rgba(${rgb},${(1-i/8)**2.2})`)
  g.fillStyle=q;g.fillRect(0,0,128,128);return discs[rgb]=c
 }
 const shine=(g,x,y,r,rgb,a,ry=r)=>{if(a<=.004||r<=0)return;g.globalAlpha=min(1,a);g.drawImage(disc(rgb),x-r,y-ry,r*2,ry*2)}
 // Light that wakes the paint under it
 const glow=(g,x,y,r,rgb,power,ry=r)=>{g.save();g.globalCompositeOperation='color-dodge';shine(g,x,y,r,rgb,power,ry);g.restore()}
 const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16))
 // files: name to asset. ramp: the rock from its cracks to its lit edges.
 function kit({files={},ramp,ink='#080a1a',moss=null,spark='255,214,150',dust=['190,190,220','150,150,190']}){
  const art={},names={...files,rock:'climb-rock.webp'}
  let ready=false,bits=[],rings=[],trail=[],made={},stone=null
  const K={art,left:0,wide:960,flash:0,ink}
  function load(){
   if(ready)return
   const visit=ready={}
   for(const o of open)if(o!==K)o.drop()
   open.add(K);window.LanternwoodScene?.drop();window.WeepingstairScene?.drop()
   for(const n in names){
    const i=new Image()
    i.onload=()=>{
     if(ready!==visit)return
     const c=canvas(i.width,i.height)
     c.getContext('2d').drawImage(i,0,0)
     art[n]=n==='rock'?tint(c):c
     if(n==='rock')made={}
    }
    i.src=window.asset?.(names[n])??'assets/'+names[n]
   }
  }
  function tint(c){
   const g=c.getContext('2d'),d=g.getImageData(0,0,c.width,c.height),p=d.data,s=ramp.map(([u,h])=>[u*255,...hex(h)]),lut=[]
   for(let v=0;v<256;v++){let i=1;while(i<s.length-1&&v>s[i][0])i++;const a=s[i-1],b=s[i],u=clamp((v-a[0])/(b[0]-a[0]));lut.push([1,2,3].map(k=>mix(a[k],b[k],u)))}
   for(let i=0;i<p.length;i+=4){const q=lut[p[i]];p[i]=q[0];p[i+1]=q[1];p[i+2]=q[2]}
   g.putImageData(d,0,0);return c
  }
  // Rock as a fill, one painted pixel to one on the grid
  function fill(g,scale=1){
   if(!art.rock)return ink
   const q=g.createPattern(art.rock,'repeat');q.setTransform?.(new DOMMatrix([scale/F,0,0,scale/F,0,0]));return q
  }
  const ragged=(n,k,a)=>(seed(n*7.3+k*131)-.5)*a
  // A stone cut to size and kept. Its walk is the top edge, y 0, from 0 to w.
  // round: how much of a boulder it is. taper: how far it narrows below.
  function cut(id,w,h,{round=.35,taper=.16,k=1,top=1,rim=ramp.at(-1)[1],deep=.7,grass=moss,wavy=0}={}){
   if(made[id])return made[id]
   if(!art.rock)return null
   const M=26,c=canvas((w+M*2)*F,(h+M*2)*F),g=c.getContext('2d'),pts=[]
   g.scale(F,F);g.translate(M,M)
   const n=max(4,floor(w/26)),m=max(3,floor(h/24)),r=min(w,h)*round
   for(let i=0;i<=n;i++){const u=i/n,x=u*w,e=min(x,w-x);pts.push([x,(e<r&&!top?r*(1-(1-(1-e/r)**2)**.5):0)+wavy*sin(u*7+k)+(i&&i<n?ragged(i,k,2.2):2)])}
   // Down one side, round the bottom, and up the other
   const from=top?0:r,side=u=>{const y=from+(h*.94-from)*u,s=1-(1-min(1,(h-y)/max(r,1)))**2;return [min(w*.36,taper*w*.5*u**1.6+r*(1-max(0,s)**.5)*.8),y]}
   for(let i=1;i<=m;i++){const [d,y]=side(i/m);pts.push([w-d+ragged(i,k+5,i<m?9:3),y+ragged(i,k+6,6)])}
   const hi=side(1)[0],lo=w-hi
   for(let i=1;i<n;i++){const u=i/n;pts.push([mix(lo,hi,u)+ragged(i,k+8,6),h*(.95+.05*sin(u*PI))+ragged(i,k+7,13)*(h>50?1:.4)])}
   for(let i=m;i>=1;i--){const [d,y]=side(i/m);pts.push([d+ragged(i,k+9,i<m?9:3),y+ragged(i,k+4,6)])}
   const path=()=>{g.beginPath();const a=pts.length;for(let i=0;i<=a;i++){const p=pts[i%a],q=pts[(i+1)%a];if(!i)g.moveTo((p[0]+q[0])/2,(p[1]+q[1])/2);else g.quadraticCurveTo(p[0],p[1],(p[0]+q[0])/2,(p[1]+q[1])/2)}g.closePath()}
   path();g.lineJoin='round';g.lineWidth=3.6;g.strokeStyle=ink;g.stroke()
   g.save();path();g.clip();g.save();g.translate(-seed(k)*380,-seed(k+3)*380);g.fillStyle=fill(g);g.fillRect(-10,-10,w+800,h+800);g.restore()
   // Round it: light from above and to the left, night underneath
   let q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,ink+'00');q.addColorStop(.35,ink+'22');q.addColorStop(1,ink+floor(deep*255).toString(16).padStart(2,'0'));g.fillStyle=q;g.fillRect(-M,-M,w+M*2,h+M*2)
   q=g.createLinearGradient(0,0,w,0);q.addColorStop(0,ink+'44');q.addColorStop(.18,ink+'00');q.addColorStop(.72,ink+'00');q.addColorStop(1,ink+'99');g.fillStyle=q;g.fillRect(-M,-M,w+M*2,h+M*2)
   // The light catches the top and the near shoulder, and nothing below that
   q=g.createLinearGradient(w*.1,0,w*.34,h*.8);q.addColorStop(0,rim);q.addColorStop(.45,rim+'66');q.addColorStop(1,rim+'00')
   path();g.lineWidth=7;g.strokeStyle=q;g.globalAlpha=.24;g.stroke();g.lineWidth=2.6;g.globalAlpha=.55;g.stroke();g.globalAlpha=1
   q=g.createLinearGradient(0,-6,0,h);q.addColorStop(0,ink+'00');q.addColorStop(.3,ink+'aa');q.addColorStop(1,ink+'ff')
   g.restore()
   if(grass)lip(g,x=>top?0:max(0,r*(1-(1-(1-min(1,min(x,w-x)/max(r,1)))**2)**.5)),top?0:r*.3,w-(top?0:r*.3),k,grass,top)
   c.M=M;return made[id]=c
  }
  // What grows on an edge, one painted pixel at a time: a bright top, a dark
  // underside that hangs down here and there, and blades standing up out of it.
  function lip(g,edge,l,r,k,tones,blades=true){
   const Z=.75,hang=x=>2.4+6.4*max(0,sin(x*.043+k*3)*.6+sin(x*.117+k)*.4+.25)+2.2*seed(floor(x/3)+k*17),[dark,mid,lit,tip]=[tones[0],tones[1],tones[2],tones.at(-1)]
   for(let x=l;x<r;x+=Z){
    const y=floor(edge(x)/Z)*Z-Z*2,n=floor(hang(x)*clamp(min(x-l,r-x)/14+.15)/Z)
    for(let i=0;i<=n;i++){const u=i/(n+1),z=seed(floor(x/Z)*3+i*37+k);g.fillStyle=i===0?lit:u<.45?(z>.7?lit:mid):u<.8?(z>.6?dark:mid):dark;g.fillRect(x,y+i*Z,Z,Z)}
    if(blades&&seed(floor(x/Z)*7+k*5)>.72){const b=1+floor(6*seed(floor(x/Z)*11+k)**2);for(let i=1;i<=b;i++){g.fillStyle=i===b?tip:i>b*.5?lit:mid;g.fillRect(x+(i>b*.6&&b>3?(seed(x)>.5?Z:-Z):0),y-i*Z,Z,Z)}}
   }
  }
  // Lay a cut stone so that its walk starts at x, y
  function lay(g,c,x,y){if(!c)return;g.imageSmoothingEnabled=false;g.drawImage(c,SceneRaster.snap(x-c.M),SceneRaster.snap(y-c.M),c.width/F,c.height/F);g.imageSmoothingEnabled=true}
  // The side of the mountain, between two heights
  function cliff(g,x,dir,cam,k=0,out=60){
   if(x+dir*out<K.left-40&&dir<0||x+dir*out>K.left+K.wide+40&&dir>0)return
   const y0=floor(cam/28)*28-56,edge=y=>x-dir*(4+7*seed(floor(y/28)*3+k)+5*sin(y*.011+k))
   const path=()=>{g.beginPath();g.moveTo(x+dir*400,y0);for(let y=y0;y<cam+620;y+=28)g.lineTo(edge(y),y);g.lineTo(x+dir*400,cam+640);g.closePath()}
   g.save();path();g.lineJoin='round';g.lineWidth=5;g.strokeStyle=ink;g.stroke();g.fillStyle=fill(g);g.fill();g.clip()
   const q=g.createLinearGradient(x,0,x+dir*130,0);q.addColorStop(0,ink+'22');q.addColorStop(.16,ink+'44');q.addColorStop(1,ink+'dd');g.fillStyle=q;g.fillRect(min(x-dir*20,x+dir*400),cam-20,420,600)
   path();g.lineWidth=5;g.strokeStyle=ramp.at(-1)[1];g.globalAlpha=.34;g.stroke();g.restore()
  }
  // An arm of the same rock, two long stones and the one they turn on. The
  // stones are cut once and carried about, so the grain goes with the arm.
  function limb(g,x0,y0,x1,y1,wide,bend=1,elbow=null){
   const d=hypot(x1-x0,y1-y0),L=max(d*.56,150),h=Math.sqrt(max(0,L*L-d*d/4)),ex=elbow?elbow[0]:(x0+x1)/2-(y1-y0)/(d||1)*h*bend,ey=elbow?elbow[1]:(y0+y1)/2+(x1-x0)/(d||1)*h*bend
   const long=(ax,ay,bx,by,w,k)=>{
    const l=hypot(bx-ax,by-ay)+w*.7,n=max(2,Math.round(l/46)),c=cut('bone'+k+n+'-'+w,w,n*46,{round:.5,taper:.2,k:k*3+n,top:0,deep:.5,grass:null})
    if(!c)return
    // Lit from the same side whichever way it points
    const q=atan2(by-ay,bx-ax)-PI/2,flip=cos(q)<0?-1:1
    g.save();g.translate((ax+bx)/2,(ay+by)/2);g.rotate(q);g.scale(flip,l/(n*46));g.imageSmoothingEnabled=true;g.drawImage(c,-w/2-c.M,-n*23-c.M,c.width/F,c.height/F);g.restore()
   }
   long(x0,y0,ex,ey,wide*1.12,21);long(ex,ey,x1,y1,wide,22)
   const z=wide*1.24,c=cut('joint'+wide,z,z*.94,{round:.5,taper:.12,k:23,top:0,deep:.45,grass:null});lay(g,c,ex-z/2,ey-z*.47)
  }
  function plate(g,i,x,y,z=1){
   if(!i)return
   x=SceneRaster.snap(x);y=SceneRaster.snap(y)
   const k=F/z,l=max(0,K.left-14-x),t=max(0,-y),w=min(i.width/k-l,K.wide+30),h=min(i.height/k-t,540)
   if(w<=0||h<=0)return
   g.imageSmoothingEnabled=z!==1;g.drawImage(i,floor(l*k),floor(t*k),floor(w*k),floor(h*k),x+l,y+t,w,h);g.imageSmoothingEnabled=true
  }
  function mist(g,x,w,y,h,rgb,alpha,t,k){
   for(let i=0;i<6;i++){
    const px=x+((seed(i+k*9)*1500+t*(5+i*1.6)-x*(.2+k*.2))%1500+1500)%1500-270,py=y+(seed(i+k*5+40)-.5)*h
    g.globalAlpha=alpha*(.5+.5*seed(i+k));g.drawImage(disc(rgb),px-290,py-74,580,148)
   }
   g.globalAlpha=1
  }
  function stars(g,x,w,n,h,t,al=1){
   for(let i=0;i<n;i++){const b=seed(i+900),z=b>.94?2.25:b>.66?1.5:.75,y=seed(i+300)**1.2*h
    g.globalAlpha=al*(.25+.75*b)*(.65+.35*sin(t*(1+b*2)+i))*clamp(1.15-y/h);g.fillStyle=i%5?'#e2ecff':'#ffe9c8';g.fillRect(x+(seed(i)*1100+1100-K.left*.03)%w,y,z,z)}
   g.globalAlpha=1
  }
  const add=(x,y,vx,vy,life,size,color=spark,kind='mote',fall=-14)=>{if(bits.length<560)bits.push({x,y,vx,vy,life,q:0,size,color,kind,fall})}
  const puff=(x,y,n,p=1,cols=dust)=>{for(let i=0;i<n;i++)add(x+rnd(-12,12),y-1,rnd(-90,90)*p,-rnd(10,90)*p,rnd(.4,1),rnd(1.3,3),cols[i%cols.length],'mote',60)}
  const burst=(x,y,n,p,color=spark)=>{for(let i=0;i<n;i++){const q=rnd(0,TAU),v=rnd(20,150)*p;add(x,y,cos(q)*v,sin(q)*v,rnd(.5,1.3),rnd(1.4,3.4),color)}}
  const ring=(x,y,r,color='#fff0cc',time=.6,wide=4)=>rings.push({x,y,r,color,time,wide,q:0})
  // What happens the same everywhere
  function common(e,a){
   if(e.type==='land')puff(e.x,e.y,5+e.force*16,.5+e.force)
   if(e.type==='step'&&Math.random()<.5)puff(e.x,e.y,1,.5)
   if(e.type==='jump')puff(e.x,e.y,6,.6)
   if(e.type==='kick'||e.type==='wall'||e.type==='grab')for(let i=0;i<(e.type==='kick'?12:5);i++)add(e.x,e.y+rnd(-8,8),-e.side*rnd(20,130),rnd(-90,60),rnd(.4,.8),rnd(1.2,3),dust[i%dust.length],'mote',160)
   if(e.type==='camp')ring(e.x,e.y-26,130,'#ffd27a',.9,4);if(e.type==='camp')for(let i=0;i<48;i++)add(e.x+rnd(-5,5),e.y-26,rnd(-40,40),-rnd(20,120),rnd(.5,1.2),rnd(1.2,2.6),'255,210,122')
   if(e.type==='fall')burst(e.x,e.y-26,30,.9)
  }
  function advance(dt,s,a){
   load();WindwardClimber.advance(dt,s,a);K.flash=max(0,K.flash-dt*1.1)
   if(a.mode==='tug'&&Math.random()<dt*60)add(a.x+rnd(-14,14),a.y-rnd(0,54),rnd(-20,20),rnd(-10,30),rnd(.5,1.1),rnd(1.4,3))
   for(const p of bits){p.q+=dt;p.vx*=1-dt*1.5;p.vy=p.vy*(1-dt*1.1)+p.fall*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}
   bits=bits.filter(p=>p.q<p.life)
   for(const r of rings)r.q+=dt/r.time
   rings=rings.filter(r=>r.q<1)
  }
  function camp(g,c,here,t,ground,metal='#9a90a8'){
   const x=c.x-c.face*36,y=ground(x,c.y-40,c.y+40)??c.y
   g.save();g.translate(x,y);g.strokeStyle=ink;g.lineWidth=3.4;g.beginPath();g.moveTo(0,3);g.lineTo(0,-34);g.quadraticCurveTo(0,-40,c.face*8,-38);g.stroke()
   g.strokeStyle=metal;g.lineWidth=1.5;g.stroke();g.translate(c.face*8,-37);g.rotate(sin(t*1.3+x)*.08)
   g.fillStyle=ink;g.beginPath();g.roundRect(-4.6,1,9.2,12.5,2);g.fill();g.fillStyle=here?'#ffcf6b':'#4a5078';g.beginPath();g.roundRect(-3.2,3.6,6.4,7.4,1.5);g.fill()
   if(here){g.fillStyle='#fff6d2';g.fillRect(-1.2,5,2.4,4.6)}
   g.fillStyle='#7b5836';g.fillRect(-4.2,1.2,8.4,1.7);g.fillRect(-4.2,11.4,8.4,1.7);g.restore()
   if(!here)return
   const f=.85+.1*sin(t*9)+.05*sin(t*23);glow(g,x+c.face*8,y-26,150,'190,115,50',.62*f)
   g.save();g.globalCompositeOperation='lighter';shine(g,x+c.face*8,y-26,46,'255,170,70',.6*f);g.restore()
  }
  // Him, his shadow, and the air he has just come through
  function climber(g,s,a,ground,{night=0,streak='#ffd9a8',light='96,90,84'}={}){
   const t=a.clock,speed=hypot(a.vx,a.vy)
   if(a.mode==='drift'||a.mode==='air'&&speed>470)trail.push({x:a.x,y:a.y-32,q:t})
   while(trail.length&&(t-trail[0].q>.32||t<trail[0].q))trail.shift()
   if(trail.length>2&&!s.calm){
    g.save();g.globalCompositeOperation='lighter';g.strokeStyle=streak
    for(let i=1;i<trail.length;i++){const u=i/trail.length;if(hypot(trail[i].x-trail[i-1].x,trail[i].y-trail[i-1].y)>70)continue;g.globalAlpha=u*u*.2;g.lineWidth=2+u*8;g.beginPath();g.moveTo(trail[i-1].x,trail[i-1].y);g.lineTo(trail[i].x,trail[i].y);g.stroke()}
    g.restore()
   }
   const under=a.mode==='ground'?null:ground(a.x,a.y-2,a.y+170)
   if(under!=null){const k=1-(under-a.y)/170;g.globalAlpha=.45*k;g.fillStyle='#030616';g.beginPath();g.ellipse(a.x,under+1,14*(.5+.5*k),2.7,0,0,TAU);g.fill();g.globalAlpha=1}
   glow(g,a.x,a.y-32,130,light,.6)
   if(a.mode==='tug'){g.save();g.globalCompositeOperation='lighter';shine(g,a.x,a.y-30,70,spark,.6);g.restore()}
   WindwardClimber.paint(g,s,a,night)
  }
  function loose(g){
   g.save();g.globalCompositeOperation='lighter'
   for(const p of bits){
    const u=1-p.q/p.life
    if(p.kind==='streak'){g.globalAlpha=.5*clamp(u*3)*clamp(p.q*6);g.strokeStyle=`rgb(${p.color})`;g.lineWidth=p.size*.6;g.beginPath();g.moveTo(p.x,p.y);g.lineTo(p.x-p.vx*.09,p.y-p.vy*.09);g.stroke();continue}
    shine(g,p.x,p.y,p.size*3.2,p.color,.58*clamp(u*1.8));g.globalAlpha=clamp(u*2);g.fillStyle='#fffaf0';const z=p.size*.52;g.fillRect(p.x-z/2,p.y-z/2,z,z)
   }
   for(const r of rings){const k=1-(1-r.q)**3;g.globalAlpha=(1-r.q)**1.5*.8;g.strokeStyle=r.color;g.lineWidth=1+r.wide*(1-r.q);g.beginPath();g.arc(r.x,r.y,r.r*k,0,TAU);g.stroke()}
   g.restore();g.globalAlpha=1
  }
  // The glass: a flash, and the dark that keeps his eye in the middle
  function glass(g,x,w,tone='4,5,20',power=.5,white='#fff2d8'){
   if(K.flash){g.save();g.globalCompositeOperation='lighter';g.globalAlpha=K.flash*.3;g.fillStyle=white;g.fillRect(x,0,w,540);g.restore()}
   g.globalAlpha=1
   const q=g.createLinearGradient(0,0,0,540);q.addColorStop(0,`rgba(${tone},${power*.7})`);q.addColorStop(.22,`rgba(${tone},0)`);q.addColorStop(.76,`rgba(${tone},0)`);q.addColorStop(1,`rgba(${tone},${power})`)
   g.fillStyle=q;g.fillRect(x,0,w,540)
   const e=g.createLinearGradient(x,0,x+w,0);e.addColorStop(0,`rgba(${tone},${power})`);e.addColorStop(.17,`rgba(${tone},0)`);e.addColorStop(.83,`rgba(${tone},0)`);e.addColorStop(1,`rgba(${tone},${power})`)
   g.fillStyle=e;g.fillRect(x,0,w,540)
  }
  function view(v){K.left=v.viewLeft||0;K.wide=v.viewCenter?(v.viewCenter-K.left)*2:960;return [K.left-12,K.wide+24]}
  function begin(){load();bits=[];rings=[];trail=[];K.flash=0;WindwardClimber.begin()}
  function drop(){ready=false;open.delete(K);made={};for(const n in art)delete art[n]}
  return Object.assign(K,{load,drop,begin,advance,common,view,cut,lay,cliff,limb,fill,plate,mist,stars,add,puff,burst,ring,camp,climber,loose,glass,ready:()=>Object.keys(names).every(n=>art[n])})
 }
 // ---- crystal and starlight, for whoever needs them
 function facet(g,pts,c,a=1){g.globalAlpha=a;g.fillStyle=c;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();g.globalAlpha=1}
 // One six-sided needle from x, y, pointing along `r`
 function needle(g,x,y,r,l,w,[lo,mid,hi,top],on){
  g.save();g.translate(x,y);g.rotate(r)
  const tip=min(w*1.1,l*.3),body=[[-w/2,0],[-w/2,l-tip],[0,l],[w/2,l-tip],[w/2,0]]
  g.lineJoin='round';g.lineWidth=2.4;g.strokeStyle='#060818';g.beginPath();body.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.closePath();g.stroke()
  facet(g,body,on?mid:lo);facet(g,[[-w/2,0],[-w/2,l-tip],[0,l],[-w*.12,l-tip*1.2],[-w*.12,0]],on?hi:mid,on?.85:.3)
  facet(g,[[w*.22,0],[w*.22,l-tip],[w/2,l-tip],[w/2,0]],on?lo:'#060818',.45)
  if(on)facet(g,[[-w*.36,2],[-w*.36,l-tip*1.3],[-w*.24,l-tip*1.3],[-w*.24,2]],top,.9)
  g.restore()
 }
 function star(g,x,y,r,t,al=1,rgb='255,236,170'){
  g.save();g.translate(x,y);g.globalCompositeOperation='lighter';shine(g,0,0,r*4.4,rgb,.5*al);g.globalAlpha=al;g.fillStyle='#fffbe6';g.rotate(sin(t*.8+x)*.16)
  for(const [k,z] of [[0,1],[PI/4,.45]]){g.rotate(k);g.beginPath();for(let i=0;i<8;i++){const q=i*PI/4,l=i%2?r*.2:r*z*1.35;g.lineTo(cos(q)*l,sin(q)*l)}g.closePath();g.fill()}
  g.restore();g.globalAlpha=1
 }
 /* The same three signs in every place. White: he can stand on it. Gold: he can
   take hold of it. Red: it will cost him. A broken line is for something that
   is not there yet, or will not be for long. */
const SIGN={stand:'#f4f8ff',hold:'#ffc94f',harm:'#ff4a3c',ink:'#05071a',hot:'255,66,48'}
// Everything he is close to is a little brighter
const close=(him,x,y,l=x,r=x)=>clamp(1.35-hypot(max(l-him.x,0,him.x-r),him.y-30-y)/400)
/* A lit rim, painted once for each shape in the same pixels as the ground: two
   rows of light with the night behind them, and a little of it running down the
   stone. It rounds over and stops exactly where the ground does. */
const rims=new Map()
function rim(c,loose,tone=SIGN.stand){
 const [x0,y0]=c[0],id=tone+(loose?'~':'')+c.map(([x,y])=>`${Math.round((x-x0)*4)},${Math.round((y-y0)*4)}`).join(' ')
 let r=rims.get(id);if(r)return r
 if(rims.size>240)rims.clear()
 const w=Math.round((c[c.length-1][0]-x0)*F),lo=min(...c.map(p=>p[1]))-y0,hi=max(...c.map(p=>p[1]))-y0,path={path:c}
 r=canvas(w,(hi-lo)*F+20);r.top=lo-3;const g=r.getContext('2d'),dab=(x,y,n,c,a)=>{g.globalAlpha=a;g.fillStyle=c;g.fillRect(x,y,1,n)}
 for(let i=0;i<w;i++){
  if(loose&&i%20>12)continue
  // Bends are eased, so it reads as ground and not as a ruled line
  const x=x0+i/F,soft=[-15,-7,0,7,15].reduce((s,d)=>s+Climb.at(path,x+d),0)/5,end=min(i,w-1-i),y=floor((soft-y0-lo)*F+4)+max(0,3-end)
  dab(i,y-1,1,SIGN.ink,.6);dab(i,y,2,tone,1);dab(i,y+2,1,tone,.62)
  if(loose)continue
  const n=end<2?7:2+floor(5*seed(floor(i/3)*7+w)*(.5+.5*seed(i+w)))
  for(let k=0;k<n;k++)dab(i,y+3+k,1,tone,(end<2?.5:.36)*(1-k/(n+1)))
 }
 rims.set(id,r);return r
}
function edge(g,q,him,{al=1,loose=false,tone}={}){
 if(al<=.02)return
 const c=q.path,e=c.length-1,k=(.7+.3*close(him,c[0][0],c[e>>1][1],c[0][0],c[e][0]))*al;if(c[e][0]-c[0][0]<6)return
 g.save()
 if(e<12){const r=rim(c,loose,tone);g.imageSmoothingEnabled=false;g.globalAlpha=k;g.drawImage(r,SceneRaster.snap(c[0][0]),SceneRaster.snap(c[0][1]+r.top),r.width/F,r.height/F)}
 else{
  // This one is never the same shape twice
  g.lineJoin=g.lineCap='round';for(const [w,tone,a,o] of [[5,SIGN.ink,.5,1],[2.5,SIGN.stand,1,0]]){if(loose&&!o)g.setLineDash([9,7]);g.globalAlpha=k*a;g.strokeStyle=tone;g.lineWidth=w;g.beginPath();c.forEach(([x,y],i)=>i?g.lineTo(x,y+o):g.moveTo(x,y+o));g.stroke()}
 }
 g.restore()
}
// A ring round what he can hold. It swells and fills when pressing now would take it.
function grip(g,x,y,r,him,{aim=false,held=false,back=null,loose=false,al=1}={}){
 const t=him.clock,arc=(R,w,c,a,to=TAU)=>{g.globalAlpha=a*al;g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(x,y,R,-PI/2,-PI/2+to);g.stroke()}
 g.save()
 if(back!=null){arc(r*.6,1.5,SIGN.hold,.3);arc(r*.6,2.25,SIGN.hold,.7,TAU*clamp(back));g.restore();return}
 if(held){arc(r,1.5,SIGN.hold,.45);g.restore();return}
 const R=r+(aim?3+2*sin(t*9):sin(t*2.4+x)*1.2),k=.62+.38*close(him,x,y)
 if(aim){g.globalAlpha=.16*al;g.fillStyle=SIGN.hold;g.beginPath();g.arc(x,y,R,0,TAU);g.fill()}
 arc(R,aim?6:4.5,SIGN.ink,.5);if(loose)g.setLineDash([R*.32,R*.2]);arc(R,aim?3.4:2.25,aim?'#ffe7a0':SIGN.hold,aim?1:k);g.setLineDash([])
 // Four short marks point in at it
 if(aim){g.fillStyle='#ffe7a0';for(let i=0;i<4;i++){g.save();g.translate(x,y);g.rotate(i*PI/2+PI/4);g.beginPath();g.moveTo(R+4,0);g.lineTo(R+12,-5);g.lineTo(R+12,5);g.fill();g.restore()}}
 g.restore()
}
// Something that will carry him: gold marks going the way it goes
function lane(g,x0,y0,x1,y1,him,{speed=120,al=1,gap=92,wide=15}={}){
 if(al<=.03)return
 const L=hypot(x1-x0,y1-y0),dx=(x1-x0)/L,dy=(y1-y0)/L,o=(him.clock*speed)%gap
 g.save();g.lineCap='round';g.lineJoin='round'
 for(let d=o;d<L;d+=gap){
  const x=x0+dx*d,y=y0+dy*d,k=al*clamp(d/60)*clamp((L-d)/60)*(.55+.45*close(him,x,y));if(k<.03)continue
  g.beginPath();g.moveTo(x-dy*wide-dx*wide*.7,y+dx*wide-dy*wide*.7);g.lineTo(x,y);g.lineTo(x+dy*wide-dx*wide*.7,y-dx*wide-dy*wide*.7)
  g.globalAlpha=k*.6;g.strokeStyle=SIGN.ink;g.lineWidth=7.5;g.stroke();g.globalAlpha=k;g.strokeStyle=SIGN.hold;g.lineWidth=3.6;g.stroke()
 }
 g.restore()
}
return {SIGN,edge,grip,lane,kit,shine,glow,disc,canvas,seed,rnd,clamp,mix,ease,TAU,F,facet,needle,star}
})()
