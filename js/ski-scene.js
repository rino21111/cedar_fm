/* The run, painted. The same skies and the same broken granite as the climb,
   but the mountain goes by sideways and the day goes by backwards: sunrise on
   the ridge first, then the stars that were still out over the ice. */
window.SkiScene=(()=>{
 'use strict'
 const {abs,min,max,sin,cos,PI,floor,ceil,round,hypot,atan2,exp,atan}=Math
 const H=window.SkiHill,{clamp,mix,ease,rand}=H,F=4/3,CW=480,TALL=800,BLEND=420,HEAD=60,GOLD='#ffc94f'
 const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=max(1,ceil(w));c.height=max(1,ceil(h));return c}
 const LOOK={
  crown:{lit:'#fff6df',snow:'#ffdfc7',mid:'#efb9bd',shade:'#a98bb4',deep:'#4c4168',haze:'198,132,150',near:'112,82,124',spray:['#fffaf0','#ffe0cb','#e8b8c6'],rim:'#ffdca0',streak:'#fff2d8',void:['#4a4478','#17163a'],ice:['#f6ffff','#aee4ee','#5fb2cf','#2c6c97']},
  windward:{lit:'#f6ffff',snow:'#d3f4f8',mid:'#8fd3e6',shade:'#3f83b4',deep:'#143a6b',haze:'60,104,156',near:'30,66,118',spray:['#ffffff','#d9f8ff','#9bdcf0'],rim:'#bfeaff',streak:'#dff8ff',void:['#1d6d92','#071a3e'],ice:['#f4ffff','#9fe6ea','#4fb3cb','#1f6f98']}
 }
 const look=id=>LOOK[id]||LOOK.windward
 let skies={},tiles={},strips={},chunks=new Map(),decks={},ready=false,plan=null,bits=[],rings=[],words=[],cam=null,dog=null,shown=null,tracks=[],stage=null,wake=[]
 const cols=s=>MountainStone.palette(s).face
 // ---- once, behind the curtain
 function tile(id){
  if(tiles[id])return tiles[id]
  const w=720,h=576,c=canvas(w,h),g=c.getContext('2d'),pen=SceneRaster.shape(g),q=cols(id)
  g.fillStyle=q[1];g.fillRect(0,0,w,h)
  // Joints run off one edge and come back in at the other.
  for(let r=3,k=0;r>=0;r--)for(let i=4;i>=0;i--,k++){
   const x=i*144+rand(k,31)*96,y=r*144-70+rand(k,32)*110,z=150+rand(k,33)*110,v=230+rand(k,34)*150
   for(const dx of [0,-w])for(const dy of [0,h,-h])if(x+dx>-z-60&&x+dx<w&&y+dy>-v-60&&y+dy<h)GraniteArt.joint(pen,x+dx,y+dy,z,v,round(rand(k,3)*2)-1,q)
  }
  return tiles[id]=c
 }
 // Spires on the ridge behind. The strip repeats, so its ends agree.
 function strip(id,k){
  const key=id+k
  if(strips[key])return strips[key]
  const w=1600,h=640,c=canvas(w,h),g=c.getContext('2d'),L=look(id),n=k?9:13,u=w/n
  const tall=Array.from({length:n},(_,i)=>(k?120:80)+rand(i+k*31,id.length)*(k?230:170)),lean=i=>.3+.4*rand(i+k*17,id.length+3)
  const top=x=>{
   let y=h
   for(let i=-1;i<=n;i++){const j=(i+n)%n,m=(i+lean(j))*u,d=(x-m)/(u*(.8+.6*rand(j,9))),s=d<0?-d:d*.82
    y=min(y,h*.72-tall[j]*(1-s**.86)+15*sin((x%w)*PI*10/w+i)*s+8*(rand(floor(((x+w)%w)/9),k+5)-.5))}
   return min(y,h*.74+10*sin(x*PI*6/w))
  }
  g.beginPath();g.moveTo(0,h);for(let x=0;x<=w;x+=3)g.lineTo(x,top(x));g.lineTo(w,h);g.closePath()
  g.save();g.clip();g.fillStyle=g.createPattern(tile(id),'repeat');g.fillRect(0,0,w,h);g.restore()
  for(let x=0;x<w;x+=2){
   const y=top(x),m=(top(x+5)-top(x-5))/10
   const d=(6+22*clamp(1.9-abs(m))+7*rand(floor(x/7),k)*clamp(2-abs(m)))*(k?1.6:1.2)*clamp((h*.72-y)/(k?210:150))**1.2
   if(d<2)continue
   g.fillStyle=L.shade;g.fillRect(x,y,2,d+3);g.fillStyle=m>0?L.mid:L.snow;g.fillRect(x,y,2,d);if(m<=0){g.fillStyle=L.lit;g.fillRect(x,y-1,2,3)}
  }
  g.globalCompositeOperation='source-atop'
  g.fillStyle=`rgba(${k?L.near:L.haze},${k?.34:.62})`;g.fillRect(0,0,w,h)
  const q=g.createLinearGradient(0,h*.4,0,h);q.addColorStop(0,`rgba(${L.haze},0)`);q.addColorStop(1,`rgba(${L.haze},.9)`);g.fillStyle=q;g.fillRect(0,0,w,h)
  return strips[key]=c
 }
 function sky(id){
  if(skies[id])return skies[id]
  const c=canvas(1584,960);MountainSky.paint(c.getContext('2d',{willReadFrequently:true}),id,1584,960);return skies[id]=c
 }
 function*build(){for(const p of H.PLACES){sky(p.id);yield;strip(p.id,0);yield;strip(p.id,1);yield}for(let i=-1;i<4;i++){chunk(i);yield}for(const s of H.shelves){deck(s);yield}}
 function prepare(){if(ready)return;plan??=build();while(!plan.next().done);plan=null;ready=true}
 // ---- the snow he rides
 const thick=x=>25+5*sin(x*.021)+4*sin(x*.057+1)+3*sin(x*.13)
 function crust(g,x0,x1,top,id,deep=1,bare=()=>false){
  const L=look(id)
  for(let x=x0;x<x1;x+=1.5){
   if(bare(x))continue
   const y=top(x),m=(top(x+4)-top(x-4))/8,n=rand(floor(x/3),2),d=thick(x)*deep*clamp(1.15-abs(m)*.45,.5,1),fall=clamp(m*2.2+.1)
   const box=(c,a,b)=>{g.fillStyle=c;g.fillRect(x,round((y+a)*F)/F,1.6,b)}
   box(L.deep,0,d+7+3*n);box(L.shade,0,d+3*n)
   box(L.mid,0,d*.68+3*n+3*sin(x*.044))
   box(L.snow,0,d*mix(.36,.52,fall)+2*n+2*sin(x*.075+2));box(L.lit,-1,3+3*fall)
   // Ripples the wind has left
   if(sin(x*.09+sin(x*.017)*5)>.72)box(fall>.5?L.lit:L.mid,8+4*sin(x*.05),1.5)
   if(rand(floor(x/1.5),4)<.035){const l=(6+16*rand(floor(x),5))*deep;for(let i=0;i<3;i++){g.fillStyle=i?L.shade:L.snow;g.fillRect(x+i,y+d,1,l*(1-i*.3))}}
  }
 }
 const cut=x=>H.ices.find(i=>x>i.l&&x<i.r)
 /* One stretch of hill is a few thousand strokes. Painted in one go it costs a
    frame, and at this speed that is a stumble twice a second. So each is worked
    on a little at a time, well before he gets there, on canvases that go round. */
 const spare=[],work=new Map()
 function sheet(){
  const c=spare.pop()||canvas((CW+2)*F,TALL*F),g=c.getContext('2d')
  g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,c.width,c.height);return c
 }
 function chunk(i){
  const c=chunks.get(i);if(c)return c
  const w=work.get(i)||stretch(i);work.delete(i)
  let q;do q=w.next();while(!q.done)
  return keep(i,q.value)
 }
 function keep(i,c){
  chunks.set(i,c)
  if(chunks.size>12){let far=i;for(const k of chunks.keys())if(abs(k-i)>abs(far-i))far=k;spare.push(chunks.get(far).c);chunks.delete(far)}
  return c
 }
 function ahead(from,to,ms){
  const stop=performance.now()+ms
  for(let i=from;i<=to;i++){
   if(chunks.has(i))continue
   if(!work.has(i))work.set(i,stretch(i))
   const w=work.get(i)
   while(performance.now()<stop){const q=w.next();if(q.done){work.delete(i);keep(i,q.value);break}}
   if(performance.now()>=stop)return
  }
 }
 function*stretch(i){
  const x0=i*CW,at=H.place(x0+CW/2),c=yield*slice(x0,at.id)
  // One kind of stone gives way to the next over a couple of crests.
  for(const p of H.PLACES){
   const a=p.x-BLEND,b=p.x+BLEND;if(!p.x||x0+CW+2<a||x0>b)continue
   const other=H.PLACES[H.PLACES.indexOf(p)-(at===p?1:0)],o=yield*slice(x0,other.id),g=o.c.getContext('2d'),first=at!==p
   const q=g.createLinearGradient(a,0,b,0);q.addColorStop(0,first?'#0000':'#000');q.addColorStop(1,first?'#000':'#0000')
   g.globalCompositeOperation='destination-in';g.fillStyle=q;g.fillRect(x0-9,c.y-9,CW+40,TALL+20)
   const k=c.c.getContext('2d');k.save();k.setTransform(1,0,0,1,0,0);k.drawImage(o.c,0,0);k.restore();spare.push(o.c)
  }
  return c
 }
 const shades={}
 function shade(id){
  if(shades[id])return shades[id]
  const c=canvas(1,256),g=c.getContext('2d'),q=g.createLinearGradient(0,0,0,256),L=look(id)
  q.addColorStop(0,L.deep+'00');q.addColorStop(.35,L.deep+'70');q.addColorStop(1,L.deep);g.fillStyle=q;g.fillRect(0,0,1,256);return shades[id]=c
 }
 function*slice(x0,id){
  const i=round(x0/CW),L=look(id)
  let lo=1e9;for(let x=x0;x<=x0+CW;x+=12)lo=min(lo,H.ground(x))
  const top=floor(lo)-HEAD,tall=TALL,c=sheet(),g=c.getContext('2d')
  g.scale(F,F);g.translate(-x0,-top)
  const edge=(a,b)=>{g.beginPath();g.moveTo(a,top+tall);for(let x=a;x<b;x+=6)g.lineTo(x,H.ground(x)+3);g.lineTo(b,H.ground(b)+3);g.lineTo(b,top+tall);g.closePath()}
  // Boulders standing behind his line
  for(let k=0;k<3;k++){
   const x=x0+40+rand(i*3+k,21)*(CW-90),w=26+44*rand(i*3+k,22);if(rand(i*3+k,23)<.45||cut(x)||cut(x+w))continue
   rock(g,x,max(H.ground(x),H.ground(x+w))+8,w,w*.7,id)
  }
  yield
  g.save();edge(x0,x0+CW+2);g.clip();g.fillStyle=g.createPattern(tile(id),'repeat');g.fillRect(x0,top,CW+2,tall);yield
  // Out of the light the further in it goes
  const dark=shade(id)
  for(let x=x0;x<x0+CW+2;x+=6){const y=H.ground(x);g.drawImage(dark,x,y,6,400);g.fillStyle=L.deep;g.fillRect(x,y+399,6,tall)}
  yield
  for(const q of H.ices)if(q.r>x0-60&&q.l<x0+CW+60){gorge(g,q,L,x0,top,tall);yield}
  g.restore()
  for(let x=x0;x<x0+CW+2;x+=30){crust(g,x,min(x+30,x0+CW+2),H.ground,id,1,x=>!!cut(x));yield}
  return {c,x:x0,y:top,id}
 }
 function rock(g,x,y,w,h,id){
  const q=cols(id),L=look(id),p=(c,...a)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<a.length;i+=2)g.lineTo(x+a[i]*w,y-a[i+1]*h);g.fill()}
  p(q[0],-.04,0,.08,.6,.34,1.02,.72,.94,.97,.42,1.04,0);p(q[3],.03,.02,.13,.56,.36,.95,.5,.5,.42,.04);p(q[5],.13,.56,.36,.95,.45,.62,.26,.5);p(q[2],.5,.5,.7,.86,.92,.4,.96,.03,.42,.04)
  p(L.mid,.12,.62,.35,1.06,.73,.98,.86,.7,.66,.8,.5,.72,.33,.82);p(L.lit,.18,.76,.35,1.08,.72,1,.6,.94,.36,.94)
 }
 // A crack in the mountain, with the ice standing in it
 function gorge(g,q,L,x0,top,tall){
  const {l,r}=q,a=H.ground(l),b=H.ground(r),w=r-l,foot=max(a,b)+430
  const wall=(s,k)=>s<0?l+10+14*rand(k,l)+k*4:r-10-14*rand(k,r)-k*4
  g.save();g.beginPath();for(let k=0;k<14;k++)g.lineTo(wall(-1,k),a-20+k*34);g.lineTo(wall(-1,13),top+tall);g.lineTo(wall(1,13),top+tall);for(let k=13;k>=0;k--)g.lineTo(wall(1,k),b-20+k*34);g.closePath();g.clip()
  const f=g.createLinearGradient(0,min(a,b),0,foot);f.addColorStop(0,L.void[0]);f.addColorStop(.7,L.void[1]);f.addColorStop(1,L.void[1]);g.fillStyle=f;g.fillRect(l,top,w,tall)
  for(let i=0;i<w/38;i++){
   const x=l+i*38+rand(i,l)*20,z=12+rand(i,l+1)*24,y=H.ground(x)+70+rand(i,l+2)*190,h=foot+200-y,o=.25+.5*rand(i,l+3)
   g.globalAlpha=o;for(const [d,ww,c] of [[0,z,L.ice[3]],[z*.12,z*.5,L.ice[2]],[z*.2,z*.16,L.ice[1]]]){g.fillStyle=c;g.beginPath();g.moveTo(x+d,y+z*.7);g.lineTo(x+d+ww*.45,y-z*1.3);g.lineTo(x+d+ww,y+z*.5);g.lineTo(x+d+ww,y+h);g.lineTo(x+d,y+h);g.fill()}
  }
  g.globalAlpha=1;const d=g.createLinearGradient(0,min(a,b)+90,0,foot);d.addColorStop(0,L.void[1]+'00');d.addColorStop(1,L.void[1]);g.fillStyle=d;g.fillRect(l,top,w,tall);g.restore()
  // The lit lip on both sides
  for(const [s,y] of [[-1,a],[1,b]])for(let k=0;k<10;k++){const x=wall(s,k);g.fillStyle=k<4?L.ice[1]:L.ice[2];g.globalAlpha=1-k/11;g.fillRect(s<0?x-5:x,y+k*34-20,5,34)}
  g.globalAlpha=1
 }
 function deck(s){
  if(decks[s.id])return decks[s.id]
  const id=H.place(s.l).id,w=s.r-s.l,tall=s.down+240,c=canvas((w+40)*F,tall*F),g=c.getContext('2d'),L=look(id),y0=s.y-50,x0=s.l-20
  g.scale(F,F);g.translate(-x0,-y0)
  const under=x=>{const u=(x-s.l)/w;return H.shelf(s,x)+30+(52+26*sin(x*.013+s.id)+14*rand(floor(x/22),s.id))*min(1,min(u,1-u)*7)}
  g.beginPath();for(let x=s.l;x<=s.r;x+=6)g.lineTo(x,H.shelf(s,x)+2);for(let x=s.r;x>=s.l;x-=11)g.lineTo(x,under(x));g.closePath()
  g.lineJoin='round';g.strokeStyle=L.deep;g.lineWidth=4;g.stroke();g.save();g.clip();g.fillStyle=g.createPattern(tile(id),'repeat');g.fillRect(x0,y0,w+40,tall)
  for(let x=s.l;x<s.r;x+=6){const y=H.shelf(s,x),q=g.createLinearGradient(0,y+20,0,y+100);q.addColorStop(0,L.deep+'00');q.addColorStop(1,L.deep+'d8');g.fillStyle=q;g.fillRect(x,y,6,160)}
  g.restore();crust(g,s.l,s.r,x=>H.shelf(s,clamp(x,s.l,s.r)),id,.72)
  return decks[s.id]={c,x:x0,y:y0,w:w+40,h:tall}
 }
 // ---- small things
 const add=(x,y,vx,vy,life,size,c,fall=300,kind)=>{if(bits.length<420)bits.push({x,y,vx,vy,life,q:0,size,c,fall,kind})}
 const rnd=(a,b)=>a+Math.random()*(b-a)
 function begin(a){bits=[];rings=[];words=[];tracks=[];wake=[];cam=null;shown=null;WindwardClimber.begin();dog??=SceneRaster.loadImage(new Image(),'pup-move.png').catch(()=>null);dog.then?.(i=>dog=i)}
 function drop(){for(const o of [skies,tiles,strips])for(const k in o){o[k].width=0;delete o[k]}for(const v of chunks.values())v.c.width=0;for(const c of spare)c.width=0;spare.length=0;work.clear();for(const k in shades)delete shades[k];for(const k in decks){decks[k].c.width=0;delete decks[k]}chunks=new Map();ready=false;plan=null;stage=null}
 function advance(dt,s,a,events){
  const L=look(H.place(a.x).id),calm=s.calm
  const snow=(n,x,y,p,back=1)=>{for(let i=0;i<(calm?n*.3:n);i++)add(x+rnd(-14,8),y-2,a.vx*.35*rnd(.2,1)*back-rnd(20,150)*p,-rnd(10,190)*p,rnd(.3,.85),rnd(2,6),L.spray[i%3])}
  if(!a.air&&!a.rope&&!a.done){
   if(Math.random()<dt*(18+a.v*.05+a.sink*46))snow(1,a.x-24,a.y,.45+a.sink*.5)
   const t=tracks[tracks.length-1];if(t&&t.on===a.on&&a.x-t.r<60)t.r=a.x;else tracks.push({l:a.x,r:a.x,on:a.on});if(tracks.length>30)tracks.shift()
  }
  for(const e of events){
   if(e.type==='land')snow(e.rough?46:12+e.force*30,a.x+10,a.y,e.rough?1.1:.6+e.force*.5)
   if(e.type==='leave'&&e.pop<-60)snow(14,a.x-10,a.y,.7)
   if(e.type==='crack')for(let i=0;i<3;i++)add(a.x-rnd(20,60),a.y,rnd(-40,60),-rnd(20,130),rnd(.4,.9),rnd(3,7),L.ice[i%3],520,'shard')
   if(e.type==='bell'){rings.push({x:e.x,y:e.y,r:46,q:0,c:GOLD});for(let i=0;i<7;i++)add(e.x,e.y,rnd(-90,90),rnd(-90,60),rnd(.3,.7),rnd(2,4),'#ffe7a0',60,'spark')}
   if(e.type==='hook'||e.type==='off')for(let i=0;i<12;i++)add(a.x,a.y-64,rnd(-120,40),rnd(-60,90),rnd(.3,.7),rnd(1.5,3.5),'#ffe7a0',200,'spark')
   if(e.type==='pupIn')rings.push({x:a.x,y:a.y-34,r:70,q:0,c:'#ffd9a0'})
   if(e.type==='paws')for(let i=0;i<5;i++)add(e.x,e.y,rnd(-90,30),-rnd(20,90),rnd(.25,.5),rnd(2,4),L.spray[i%3])
   if(e.type==='score'&&e.joins){for(const w of words)w.up+=1;words.push({x:a.x,y:a.y-96,text:e.name,n:e.points,q:0,up:0})}
  }
  if(a.rope&&!calm&&Math.random()<dt*40)add(a.x+2,a.y-66,-a.vx*.2,rnd(-20,60),rnd(.2,.5),rnd(1.5,3),'#ffe7a0',240,'spark')
  if(a.gust&&!calm)for(let i=0;i<2;i++)add(a.x+rnd(-160,260),a.y+rnd(-40,120),rnd(260,420),-rnd(60,150),rnd(.4,.8),rnd(1.5,3),L.streak,-40,'streak')
  for(const p of bits){p.q+=dt;p.vy+=p.fall*dt;p.vx*=1-dt*1.2;p.x+=p.vx*dt;p.y+=p.vy*dt}bits=bits.filter(p=>p.q<p.life)
  for(const r of rings)r.q+=dt/.6;rings=rings.filter(r=>r.q<1)
  for(const w of words)w.q+=dt/1.25;words=words.filter(w=>w.q<1)
  for(const i of H.ices)if(a.broken[i.id]){const k=ices(i);for(const p of k)if(p.t==null&&a.x>p.x+p.w+34)p.t=a.clock+rand(p.x,3)*.1}
  // The next stretches of hill, a couple of milliseconds at a time
  const n=floor(a.x/CW);ahead(n-1,n+5,a.clock<3?4:2.2)
 }
 let plates={}
 function ices(q){
  if(plates[q.id])return plates[q.id]
  const out=[];for(let x=q.l;x<q.r-1;){const w=min(q.r-x,20+rand(floor(x),7)*26);out.push({x,w,t:null,spin:(rand(floor(x),8)-.5)*3});x+=w}
  return plates[q.id]=out
 }
 const fresh=()=>{plates={}}
 // ---- the eye
 /* The eye rides on a soft arm. It matches his speed rather than his place, so a
    landing or a burst moves him in the picture and never jolts the picture. */
 function follow(dt,a,extent,snap){
  const base=clamp(extent/1040,.52,.86),up=H.ground(a.x)-a.y,high=clamp((up-110)/420),fast=clamp((a.vx-460)/320)
  const z=base*mix(1,.78,ease(high))*mix(1.04,.92,fast),wide=extent/z,want=mix(a.y-34,H.ground(a.x+wide*.24)-60,.42)
  if(!cam||snap)cam={x:0,z,vz:0,px:a.x,vx:a.vx*SkiRide.PACE,py:want,vy:0}
  const n=max(1,ceil(dt*120)),vx=a.vx*SkiRide.PACE
  for(let i=0;i<n;i++){
   const h=dt/n,W=6,V=4.2,Z=1.9
   cam.vx+=((a.x-(1-(i+1)/n)*vx*dt-cam.px)*W*W+(vx-cam.vx)*2*W)*h;cam.px+=cam.vx*h
   cam.vy+=((want-cam.py)*V*V-cam.vy*2*V)*h;cam.py+=cam.vy*h
   cam.vz+=((z-cam.z)*Z*Z-cam.vz*2*Z)*h;cam.z+=cam.vz*h
  }
  cam.wide=extent/cam.z;cam.tall=540/cam.z;cam.x=cam.px-cam.wide*.3
  // Never lose him off the edge, however big the jump.
  cam.y=clamp(cam.py,a.y+36-cam.tall*.62,a.y-104+cam.tall*.4)-cam.tall*.47
 }
 const trend=x=>{const p=H.place(x),a=H.ground(p.x),b=H.ground(p.end);return mix(a,b,(x-p.x)/(p.end-p.x))}
 function backdrop(g,a,w,p,al){
  const u=clamp((cam.x-p.x)/(p.end-p.x),-.1,1.1),img=skies[p.id],off=clamp((cam.y+cam.tall*.5-trend(cam.x+cam.wide*.4))/500,-1,1)
  g.globalAlpha=al;g.drawImage(img,-mix(150,1584-w-150>150?620:300,u)*(1584-w)/800,-mix(20,250,clamp(u))-off*26)
  for(const k of [0,1]){
   const s=strips[p.id+k],r=k?.34:.14,o=-(((cam.x*r)%1600)+1600)%1600,y=(k?92:4)-off*(k?110:44)
   for(let x=o;x<w;x+=1600)g.drawImage(s,x,y)
  }
  g.globalAlpha=1
 }
 function paint(g,s,a,w,t,old){
  prepare();if(!cam)follow(0,a,w,true)
  const p=H.place(a.x),L=look(p.id)
  // The hour turns as he crosses from one place into the next.
  const next=H.PLACES[H.PLACES.indexOf(p)+1],k=next?ease((a.x-next.x+1000)/1000):0
  backdrop(g,a,w,p,1);if(k>0)backdrop(g,a,w,next,k)
  g.save();g.scale(cam.z,cam.z);g.translate(-cam.x,-cam.y);g.imageSmoothingEnabled=cam.z!==1;g.imageSmoothingQuality='low'
  const l=cam.x-40,r=cam.x+cam.wide+40,on=(x0,x1)=>x1>l&&x0<r
  for(const s of H.shelves)if(on(s.l,s.r))stilts(g,s)
  for(const q of H.signs)if(on(q.x-60,q.x+60))sign(g,q,t)
  for(const q of H.ropes)if(on(q.x0-60,q.x1+60))posts(g,q)
  if(old)trail(g,a,old,t)
  for(let i=floor(l/CW);i<=floor(r/CW);i++){const c=chunk(i);g.drawImage(c.c,c.x,c.y,c.c.width/F,c.c.height/F);const y=c.y+c.c.height/F;if(y<cam.y+cam.tall){g.fillStyle=look(c.id).deep;g.fillRect(c.x,y-1,CW+1,cam.tall)}}
  for(const q of H.ices)if(on(q.l,q.r))bridge(g,q,a,L)
  for(const s of H.shelves)if(on(s.l,s.r)){const d=deck(s);g.drawImage(d.c,d.x,d.y,d.w,d.h)}
  // Where he has been
  g.strokeStyle=L.shade;g.lineWidth=2.4;g.globalAlpha=.7
  for(const q of tracks)if(on(q.l,q.r)){g.beginPath();for(let x=max(l,q.l);x<=min(r,q.r-18);x+=7)if(q.on||!cut(x))g.lineTo(x,H.height(q.on,x)+4);else{g.stroke();g.beginPath()}g.stroke()}
  g.globalAlpha=1
  for(const q of H.gusts)if(on(q.l-100,q.r+200))gust(g,q,a,t,L,s.calm)
  for(const q of H.ropes)if(on(q.x0-60,q.x1+60))rope(g,q,a,t)
  for(const b of a.bells)for(const q of b.list)if(on(q.x,q.x))bell(g,q,a,t)
 }
 function finish(g,s,a,w,t){
  const L=look(H.place(a.x).id)
  if(a.pup.out)pup(g,a,s)
  runner(g,s,a,t,L)
  for(const p of bits){
   const u=1-p.q/p.life;g.globalAlpha=clamp(u*2.2);g.fillStyle=p.c
   if(p.kind==='streak'){g.strokeStyle=p.c;g.lineWidth=p.size*.7;g.beginPath();g.moveTo(p.x,p.y);g.lineTo(p.x-p.vx*.12,p.y-p.vy*.12);g.stroke()}
   else if(p.kind==='shard'){g.save();g.translate(p.x,p.y);g.rotate(p.q*7+p.size);g.fillRect(-p.size/2,-p.size*.3,p.size,p.size*.6);g.restore()}
   else{const z=p.size*(p.kind?u:.5+.5*u);g.fillRect(p.x-z/2,p.y-z/2,z,z)}
  }
  for(const r of rings){const k=1-(1-r.q)**3;g.globalAlpha=(1-r.q)**1.4;g.strokeStyle=r.c;g.lineWidth=1+4*(1-r.q);g.beginPath();g.arc(r.x,r.y,r.r*k,0,PI*2);g.stroke()}
  g.globalAlpha=1
  // What it was worth, left in the air behind him
  g.textAlign='center';g.textBaseline='middle'
  for(const q of words){
   const y=q.y-34*ease(q.q*1.4)-q.up*24/cam.z,k=clamp(q.q*9)*clamp((1-q.q)*3),z=17/cam.z,x=max(cam.x+95/cam.z,q.x+(a.x-q.x)*.84)
   g.globalAlpha=k;for(const [d,c] of [[1.6,'#14173ae0'],[0,'#fff6dc']]){g.fillStyle=c;PanelType.draw(g,q.text+' +'+q.n,x+d,y+d,z,420)}
  }
  g.globalAlpha=1;g.restore()
  if(!s.calm)weather(g,s,a,w,t,L)
 }
 // ---- pieces
 function stilts(g,s){
  const id=H.place(s.l).id,L=look(id),w=s.r-s.l,q=g.createPattern(tile(id),'repeat')
  for(const [u,wide] of [[.3,.2],[.72,.15]]){
   const x=s.l+w*u,z=w*wide,y=H.shelf(s,x)+44,b=H.ground(x)+120
   g.beginPath();g.moveTo(x-z,y);for(let i=1;i<=6;i++){const k=i/6;g.lineTo(x-z*(1-.62*sin(k*PI*.62))+9*(rand(i,x|0)-.5),mix(y,b,k))}
   for(let i=6;i>=0;i--){const k=i/6;g.lineTo(x+z*(1-.6*sin(k*PI*.62))+9*(rand(i,(x|0)+4)-.5),mix(y,b,k))}
   g.closePath();g.fillStyle=q;g.fill();g.fillStyle=L.deep+'a8';g.fill()
  }
 }
 function bridge(g,q,a,L){
  for(const p of ices(q)){
   const y=H.ground(p.x+p.w/2),m=atan(H.slope(p.x+p.w/2)),t=p.t==null?0:max(0,a.clock-p.t)
   if(t>1.5)continue
   g.save();g.translate(p.x+p.w/2,y+310*t*t);g.rotate(m+p.spin*t);g.globalAlpha=clamp((1.5-t)*2)
   const w=p.w/cos(m)+(t?-2:.8),h=13+7*rand(floor(p.x),9),load=!a.air&&!a.on&&abs(a.x-p.x)<50?2:0;if(!t)g.translate(0,load)
   g.fillStyle=L.ice[3];g.fillRect(-w/2,0,w,h+2);g.fillStyle=L.ice[2];g.fillRect(-w/2,0,w,h);g.fillStyle=L.ice[1];g.fillRect(-w/2,0,w,h*.55);g.fillStyle=L.ice[0];g.fillRect(-w/2,-1,w,3.4)
   g.fillStyle=L.ice[0];g.globalAlpha*=.7;g.fillRect(-w*.2,h*.3,w*.12,h*.55);g.fillStyle=L.ice[3];g.fillRect(w/2-1.2,1,1.2,h);g.fillRect(w*.1,h*.35,1.2,h*.6)
   if(!t&&rand(floor(p.x),11)<.6){g.fillStyle=L.ice[1];const z=8+20*rand(floor(p.x),12);g.beginPath();g.moveTo(-w*.3,h);g.lineTo(-w*.3+6,h);g.lineTo(-w*.3+3,h+z);g.fill()}
   g.restore()
  }
  g.globalAlpha=1
 }
 function line(g,c,w,...p){g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()}
 function posts(g,r){for(const [x,y] of [[r.x0-26,r.y0-6],[r.x1+26,r.y1-6]]){const b=H.ground(x)+20;line(g,'#160d10',11,x,b,x,y);line(g,'#7c4a2c',7,x,b,x,y);line(g,'#d0874a',2,x-2,b,x-2,y+3);line(g,'#160d10',7,x-9,y+8,x+9,y+8);line(g,'#9a5c34',4,x-9,y+8,x+9,y+8)}}
 const rider=SkiRide.make()
 function rope(g,r,a,t){
  const L=r.x1-r.x0,at=x=>rider.onRope(r,x)+(a.rope===r?0:2*sin(t*2+x*.01))
  for(const [w,c] of [[5,'#160d10'],[2.6,'#ffb347'],[1,'#fff0b8']]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(r.x0-26,r.y0);for(let u=0;u<=1.001;u+=.04)g.lineTo(r.x0+u*L,at(r.x0+u*L));g.lineTo(r.x1+26,r.y1);g.stroke()}
  // The same gold marks as on the climb: this will carry him
  if(a.rope!==r&&a.x<r.x1-160){const q=atan2(r.y1-r.y0,L);for(let i=0;i<9;i++){const d=((t*170+i*92)%(9*92)),x=r.x0+d;if(x>r.x1-60)continue;g.save();g.translate(x,at(x)-15);g.rotate(q);g.globalAlpha=clamp(d/80)*clamp((9*92-d)/120);line(g,'#05071a99',7,-7,-7,2,0,-7,7);line(g,GOLD,3.4,-7,-7,2,0,-7,7);g.restore()}}
 }
 function sign(g,q,t){
  const y=H.ground(q.x)+6
  if(q.kind==='cairn'){for(const [dx,dy,w,h] of [[0,0,40,15],[2,13,31,12],[-2,24,24,11],[2,34,15,9]]){g.fillStyle='#1b1a30';g.beginPath();g.ellipse(q.x+dx,y-dy-h/2,w/2+1.6,h/2+1.6,0,0,7);g.fill();g.fillStyle='#8b7f92';g.beginPath();g.ellipse(q.x+dx,y-dy-h/2,w/2,h/2,0,0,7);g.fill();g.fillStyle='#d9c4bd';g.beginPath();g.ellipse(q.x+dx-w*.1,y-dy-h*.7,w*.32,h*.2,0,0,7);g.fill()}return}
  line(g,'#160d10',7,q.x,y,q.x,y-92);line(g,'#8e5634',4,q.x,y,q.x,y-92);line(g,'#ffc07e',1.4,q.x-1,y,q.x-1,y-91)
  for(let j=0;j<44;j++){const v=y-88+sin(j*.18-t*7)*j*.1+j*.06,h=24-j*.42;g.fillStyle='#7f2838';g.fillRect(q.x+3+j,v,1.4,h+2);g.fillStyle=sin(j*.18-t*7+.8)>0?'#ff6f33':'#e9472b';g.fillRect(q.x+3+j,v,1.4,h);g.fillStyle='#ffca69';g.fillRect(q.x+3+j,v,1.4,2)}
 }
 function bell(g,q,a,t){
  const age=q.rung==null?9:a.clock-q.rung;if(q.rung!=null&&age>1.1)return
  const k=q.rung==null?1:clamp(1.1-age),sway=q.rung==null?.12*sin(t*2.2+q.x):.8*sin(age*22)*exp(-age*3),y=q.y+(q.rung==null?2.5*sin(t*2.6+q.x*.02):-26*ease(age))
  g.save();g.translate(q.x,y);g.globalAlpha=k*.5;g.globalCompositeOperation='lighter';ClimbPaint.shine(g,0,0,30,'255,190,90',.55*k);g.globalCompositeOperation='source-over';g.globalAlpha=k
  g.rotate(sway);const p=(c,z)=>{g.fillStyle=c;g.beginPath();g.moveTo(-2*z,-11*z);g.quadraticCurveTo(-7*z,-9*z,-7*z,0);g.lineTo(-10*z,7*z);g.lineTo(10*z,7*z);g.lineTo(7*z,0);g.quadraticCurveTo(7*z,-9*z,2*z,-11*z);g.fill()}
  p('#3a1a12',1.2);g.fillStyle='#3a1a12';g.beginPath();g.arc(0,9,4,0,7);g.arc(0,-13,3.4,0,7);g.fill();p('#f0a13a',1);g.fillStyle='#ffe9a4';g.beginPath();g.moveTo(-3,-8);g.quadraticCurveTo(-5,-5,-5,1);g.lineTo(-6.5,5);g.lineTo(-2.5,5);g.lineTo(-1.5,-7);g.fill();g.fillStyle='#b8621f';g.fillRect(3.6,-3,2.6,8);g.fillStyle='#ffd672';g.beginPath();g.arc(0,8.6,2.4,0,7);g.fill()
  g.restore()
 }
 function gust(g,q,a,t,L,calm){
  g.lineCap='round'
  for(let i=0;i<11;i++){
   const w=q.r-q.l,u=((calm?.4:t*(.34+.16*rand(i,31)))+rand(i,32))%1,x=q.l+u*(w+120)-60,y=H.ground(clamp(x,q.l,q.r))-70-rand(i,33)*300-60*u,len=70+80*rand(i,34)
   g.globalAlpha=sin(u*PI)*.55;g.strokeStyle=L.streak;g.lineWidth=2.4
   g.beginPath();g.moveTo(x-len,y+22);g.quadraticCurveTo(x-len*.4,y+14,x,y);if(i%3===0)g.arc(x+2,y-11,11,PI*.5,-PI*.8,true);g.stroke()
  }
  g.globalAlpha=1
 }
 function pup(g,a,s){
  const p=a.pup;if(!dog?.naturalWidth)return
  const n=313.5,up=p.air,fr=up?(p.vy<0?2:0):floor(p.x/26)%4,z=.225
  const y=H.ground(p.x);if(up&&y-p.y<120){g.globalAlpha=.3;g.fillStyle='#1b2350';g.beginPath();g.ellipse(p.x,y+2,16,3,0,0,7);g.fill();g.globalAlpha=1}
  g.save();g.translate(p.x,p.y+2);g.rotate(up?clamp(atan2(p.vy,p.vx+60)*.8,-.7,.7):atan(H.slope(p.x)))
  g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(dog,fr*n+6,40,n-12,220,-n*z/2,-218*z,(n-12)*z,220*z);g.restore()
 }
 // ---- him
 const pose={y:0,hip:4,lean:.3,hx:0,hy:0,nod:0,ax:5,ay:0,bx:-3,by:0,cx:9,cy:-13,dx:12,dy:-15,wide:0,turn:0}
 let last=0
 function runner(g,s,a,t,L){
  const dt=clamp(t-last,0,.05);last=t
  const c=a.sink,fly=a.air?1:0,spin=a.flip?1:0,soft=a.landed<.35?clamp(1-a.landed/.35)*a.force:0,up=clamp(-a.vy/300,-1,1)*fly,bob=a.air||a.rope?0:sin(a.clock*9)*.35
  const to=a.rope?{hip:-1,lean:.12,nod:-.2,ax:6,ay:-4,bx:1,by:-2,cx:3,cy:-49,dx:-3,dy:-47,wide:0,hy:0}
   :spin?{hip:8,lean:.85,nod:.3,ax:6,ay:-7,bx:0,by:-6,cx:11,cy:-10,dx:9,dy:-12,wide:0,hy:0}
   :fly?{hip:mix(0,6,c),lean:mix(.16+.12*up,.7,c),nod:-.2,ax:6,ay:-2-3*c,bx:-3,by:-1-3*c,cx:mix(-13,4,c),cy:mix(-25-4*up,-14,c),dx:mix(18,13,c),dy:mix(-27-4*up,-15,c),wide:.8*(1-c),hy:0}
   :{hip:3.2+5.4*c+6*soft+bob,lean:.3+.42*c+.25*soft,nod:-.12-.24*c+.2*soft,ax:5.4,ay:0,bx:-3,by:0,cx:mix(9,13,c),cy:mix(-14,-12,c)-7*soft,dx:mix(12.5,15,c),dy:mix(-16,-13,c)-8*soft,wide:0,hy:bob}
  for(const k in to)pose[k]+=(to[k]-pose[k])*(1-exp(-dt*(spin?22:15)))
  const y=a.on?H.shelf(a.on,clamp(a.x,a.on.l,a.on.r)):H.ground(a.x)
  if(a.air&&y-a.y<230&&y>a.y){const k=1-(y-a.y)/230;g.globalAlpha=.42*k;g.fillStyle='#1b2350';g.save();g.translate(a.x,y+3);g.rotate(atan(H.steep(a.on,a.x)));g.beginPath();g.ellipse(0,0,26*(.5+.5*k),3.4,0,0,7);g.fill();g.restore();g.globalAlpha=1}
  // The burst he gets from landing a flip, drawn out behind him
  wake.push(a.x-12,a.y-26);if(wake.length>36)wake.splice(0,2)
  if(a.boost>25&&!s.calm){
   g.lineCap='round';g.strokeStyle=GOLD;const n=wake.length/2,k=clamp(a.boost/120)
   for(let i=1;i<n;i++){const u=i/n;g.globalAlpha=u*u*.55*k;g.lineWidth=1+7*u;g.beginPath();g.moveTo(wake[i*2-2],wake[i*2-1]);g.lineTo(wake[i*2],wake[i*2+1]);g.stroke()}
   g.globalAlpha=1
  }
  if(a.air&&a.vx>640&&!s.calm){g.strokeStyle=L.streak;for(let i=0;i<4;i++){g.globalAlpha=.2;g.lineWidth=1.6;const v=a.y-14-i*13,z=40+30*rand(i+floor(t*12),4);g.beginPath();g.moveTo(a.x-26,v-a.vy*.02);g.lineTo(a.x-26-z,v-a.vy*z/a.vx);g.stroke()}g.globalAlpha=1}
  man(g,a.x,a.y,a.angle,a.turn,pose,a,L.rim,a.rope?1:0)
 }
 const K=1.12
 function man(g,x,y,angle,turn,o,a,rim,hang){
  g.save();g.translate(x,y);if(turn){g.translate(0,-30);g.rotate(turn);g.translate(0,30)}
  const crouch=clamp((o.hip-3)/5),ski=far=>{g.save();g.translate(far?4:0,(far?-2.4:.8)+(o.ay+o.by)/2*K);g.rotate(angle+(hang?.16:0));for(const [w,c] of [[6,'#160d10'],[3.6,far?'#8d5428':'#cf8038'],[1.1,'#ffcb78']]){g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(-23,0);g.lineTo(21,0);g.quadraticCurveTo(27,0,29,-5);g.stroke()}g.restore()}
  const pole=(hx,hy)=>{if(hang)return;const u=.62+.5*crouch,l=23;line(g,'#160d10',2.6,hx,hy,hx-l*sin(u),hy+l*cos(u)*.8);line(g,'#cfd8ea',1.1,hx,hy,hx-l*sin(u),hy+l*cos(u)*.8)}
  ski(true);g.save();g.rotate(angle*(hang?.3:.72));g.translate(0,-1.5);g.scale(K,K);pole(o.dx,o.dy)
  WindwardClimber.paintPose(g,{x:0,y:0,face:1,mode:'ground',rim,pup:a.pup,clock:a.clock},o);pole(o.cx,o.cy);g.restore();ski(false);g.restore()
 }
 // His best run so far, gone pale
 function trail(g,a,old,t){
  const q=old(a.clock);if(!q||abs(q.x-a.x)>cam.wide)return
  stage??=canvas(200,200);const b=stage.getContext('2d');b.setTransform(1,0,0,1,0,0);b.clearRect(0,0,200,200);b.setTransform(F,0,0,F,100,140)
  const o=q.air?{...pose,hip:1,lean:.2,cx:-12,cy:-24,dx:17,dy:-26,ay:-1,by:-1}:{...pose,hip:5,lean:.45,cx:10,cy:-13,dx:13,dy:-15,ax:5.4,ay:0,bx:-3,by:0}
  man(b,0,0,q.angle,q.turn,o,{pup:{out:false},clock:t},'#ffffff',0)
  b.setTransform(1,0,0,1,0,0);b.globalCompositeOperation='source-atop';b.fillStyle='#cfe6ff8c';b.fillRect(0,0,200,200);b.globalCompositeOperation='source-over'
  g.globalAlpha=.62*clamp((abs(q.x-a.x)-20)/60);g.drawImage(stage,q.x-75,q.y-105,150,150);g.globalAlpha=1
 }
 function weather(g,s,a,w,t,L){
  const n=a.snow.id==='wind'?70:a.snow.id==='fresh'?58:30
  g.fillStyle=L.lit
  for(let i=0;i<n;i++){
   const d=.35+rand(i,51)*.9,x=(((rand(i,52)*1700-cam.x*cam.z*d-t*(a.snow.id==='wind'?210:40)*d)%(w+60))+w+60)%(w+60)-30,y=(((rand(i,53)*900+t*(34+40*d)-cam.y*cam.z*d*.6)%570)+570)%570-10
   g.globalAlpha=.3+.5*d*rand(i,54);const z=d>.95?3:d>.6?2.25:1.5;g.fillRect(round(x*F)/F,round(y*F)/F,z*(a.snow.id==='wind'?2.4:1),z)
  }
  g.globalAlpha=1
 }
 return {begin,prepare,drop,fresh,advance,follow,paint,finish,man,sky,get cam(){return cam},build,look,shine:()=>shown}
})()
