// The parts of the mountain that move, in the same paint as the parts that
// don't. Each piece is painted once, where it rests. After that its columns
// slide up and down on the pixel grid, so a tilted slab keeps its grain.
window.MountainMoving=(()=>{
 'use strict'
 const {sin,cos,min,max,round,ceil,abs,floor,PI}=Math
 const {at,clamp}=Climb
 const colors=s=>s.split(' ').map(c=>'#'+c)
 const bark=colors('17161f 2a1d25 472a2a 65382d 874a30 a8623a c9804a e6a75f ffd48c')
 const old=colors('1a2028 2c2b30 47403f 655649 806c55 a18a68 c2a982 dfcb9f f7ecc4')
 const snowy=colors('1d4a86 3f7fb8 74b3da a9d9ee d5f3fb f4ffff')
 const still=p=>({...p,path:(p.rest||p.path).map(q=>[...q]),l:(p.rest||p.path)[0][0],r:(p.rest||p.path).at(-1)[0]})
 function tile(w,h,draw){
  const c=document.createElement('canvas');c.width=max(1,round(w));c.height=max(1,round(h))
  const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false
  draw(g);return c
 }
 // ---- what he stands on
 function timber(g,l){
  // A trunk that came down in the spring. Most of it rides under water.
  const {box,noise}=SceneRaster.pens(g),pen=SceneRaster.shape(g),w=l.r-l.l
  for(let x=l.l-9;x<l.r+9;x+=1){
   const u=(x-l.l+9)/(w+18),end=clamp(min(u,1-u)*(w+18)/9),y=round(at(l,x)+1.5*sin(x*.07)),h=round(29*(.62+.38*end))
   for(let j=0;j<h;j++){
    const v=j/h,k=6.6-6.4*v+1.1*sin(x*.05+j*.9)+.9*(noise(floor(x/7)*3+j*13)-.5)-(j>3&&noise(floor(x/11)+j*7)>.86?2:0)
    box(x,y+j,1,1,bark[round(clamp(k,0,8))])
   }
   if(x>l.l-4&&x<l.r+4){box(x,y-2,1,3,'#ffe2a0');box(x,y+1,1,2,noise(floor(x/4))>.5?bark[8]:bark[7])}
  }
  // Sawn by nothing but the rocks. The pale rings show at one end.
  const ring=pen(l.r+3,at(l,l.r)+13,.8,1)
  ring(bark[0],-7,-14,3,-13,8,-4,8,6,2,14,-6,13,-10,2);ring(old[5],-5,-11,2,-11,6,-3,6,5,1,11,-5,10,-8,2)
  ring(old[3],-3,-7,1,-7,3,-2,3,3,0,7,-3,6,-5,1);ring(old[7],-2,-3,1,-3,1,2,-2,2)
  const p=SceneRaster.shape(g)(0,0),x=l.l+w*.3,y=at(l,x)
  p(bark[1],x-4,y+3,x-9,y-13,x-15,y-20,x-9,y-19,x-3,y-11,x+3,y-15,x+1,y-8,x+5,y+3)
  p(bark[5],x-2,y+2,x-7,y-13,x-4,y-9,x+1,y+2)
  for(const u of [.06,.62,.8])FernGrove.moss(g,l.l+w*u,at(l,l.l+w*u)-3,24,11)
 }
 function branch(g,l){
  // Springs from its trunk at one side and thins to a fan of new growth.
  const {box,noise}=SceneRaster.pens(g),pen=SceneRaster.shape(g),w=l.r-l.l,{tassel,spray,cedar,shade,sun}=FernGrove
  const root=l.root<0?l.l:l.r,dir=l.root<0?1:-1,x=u=>root+dir*w*u,top=u=>at(l,x(u))
  for(let j=0;j<8;j++){
   const u=.16+j*.115,s=.62+.2*sin(j*3.1)
   tassel(pen,x(u)-dir*8,top(u)+6+3*sin(j*2),dir*44*s,46*s,j%3?shade:cedar,3)
  }
  for(let i=-22;i<w+7;i++){
   const u=i/w,y=round(at(l,x(u))+.8*sin(i*.12)),h=round(u<0?25*(1-(i/22)**2)**.5:20*(1-u)**.8+5)
   if(h<2)continue
   for(let j=0;j<h;j++){
    const v=j/h,k=6.7-6.2*v+.9*sin(i*.09+j*1.3)+.8*(noise(floor(i/6)*5+j*11)-.5)
    box(x(u)+(dir<0?-1:0),y+j,1,1,bark[round(clamp(k,0,8))])
   }
   // Worn pale along the top, end to end. That is the part that holds.
   if(i>=0){box(x(u)+(dir<0?-1:0),y-2,1,3,'#ffe2a0');box(x(u)+(dir<0?-1:0),y+1,1,2,noise(floor(i/4))>.5?bark[8]:bark[7])}
  }
  for(let j=0;j<7;j++){
   const u=.24+j*.125,s=.52+.17*cos(j*2.3)
   tassel(pen,x(u)-dir*4,top(u)+9+4*cos(j*1.7),dir*44*s,40*s,cedar,4)
  }
  // Lit tips turn up past the end. Nothing stands on those.
  for(const [u,dy,s] of [[.97,1,.62],[1.04,-3,.7],[.92,5,.6],[1.1,2,.5]])spray(pen(x(u),at(l,x(min(1,u)))+dy,dir*s,s),s>.6?sun:cedar,4,false)
  for(const [u,s] of [[.34,.36],[.74,.4]])spray(pen(x(u),top(u)+5,dir*s,s*.72),sun,4,false)
 }
 function slab(g,l,palette){
  const field=SceneRaster.dapple(SceneRaster.pens(g).noise),pen=SceneRaster.shape(g),w=l.r-l.l
  GraniteArt.slab(g,{...l,green:false},field,{palette,depth:l.kind==='rock'?31:l.r-l.l>90?47:42,sand:false,shallow:false})
  if(l.kind!=='loose')return
  const x0=round(l.l)
  // Split most of the way through already.
  const m=l.l+w*.42,k=w/70,q=pen(m,at(l,m),x0%2?-1:1,1)
  q('#0b1328',-3*k,-2,3*k,-2,1*k,7,9*k,15,5*k,24,15*k,34,9*k,48,8*k,35,-3*k,25,2*k,16,-4*k,8)
  q('#0b1328',5*k,16,19*k,13,28*k,19,19*k,17,8*k,21)
  q(palette[7],4*k,1,3*k,7,12*k,15,8*k,23,17*k,33,12*k,24,16*k,15,7*k,8)
 }
 // Slide each column to where the ground is now. Runs with the same offset
 // go down in one stroke.
 function lay(g,s,p,dy=0){
  const {l,c,x0,y0}=s,dx=round(p.l-l.l),w=c.width
  if(p.kind!=='bough'&&p.kind!=='rock'){g.drawImage(c,x0+dx,round(y0+p.path[0][1]-l.path[0][1]+dy));return}
  const off=x=>round(at(p,clamp(x0+x,l.l,l.r)+dx)-at(l,clamp(x0+x,l.l,l.r))+dy)
  const slope=x=>p.kind==='rock'?round((x0+x<l.l?x0+x-l.l:x0+x>l.r?x0+x-l.r:0)*p.tilt):0
  let a=0,o=off(0)+slope(0)
  for(let x=2;x<=w;x+=2){
   const n=x<w?off(x)+slope(x):null
   if(n===o)continue
   g.drawImage(c,a,0,min(x,w)-a,c.height,x0+a,y0+o,min(x,w)-a,c.height)
   a=x;o=n
  }
 }
 // ---- what comes down
 function chunk(r,turn,palette){
  const d=round(r)*2+8
  return tile(d,d,g=>{
   const p=SceneRaster.shape(g)(d/2,d/2),ring=(k,n)=>{
    const a=[];for(let i=0;i<9;i++){const t=turn+i*2*PI/9,q=k*(r+(i*37%5-2)*r*.09);a.push(cos(t)*q,sin(t)*q)}return a
   }
   const c=palette,at=(x,y,k)=>ring(k).map((v,i)=>v+(i%2?y:x))
   p('#0d1428',...at(0,0,1.12));p(c[2],...at(0,0,.94));p(c[4],...at(-r*.14,-r*.16,.72));p(c[6],...at(-r*.24,-r*.3,.42));p(c[8],...at(-r*.3,-r*.44,.17))
   const s=SceneRaster.shape(g)(d/2,d/2,cos(turn),1)
   s('#0d1428',-r*.2,-r*.5,r*.1,-r*.1,-r*.05,r*.4,r*.16,r*.1,r*.2,-r*.2)
  })
 }
 // Powder coming off the face is one torn cloud, not a heap of lumps. The
 // noise under it closes on itself, so it can fall for as long as it likes.
 const seed=(x,y,n)=>{const v=sin(x*127.1+y*311.7+n*74.7)*43758.5453;return v-floor(v)}
 function cloud(u,v,rows,n){
  let sum=0
  for(let o=0,k=.53,f=1;o<4;o++,k/=2,f*=2){
   const x=u*f,y=v*f,i=floor(x),j=floor(y),a=(x-i)**2*(3-2*(x-i)),b=(y-j)**2*(3-2*(y-j)),m=rows*f
   const q=(p,l)=>seed(p,(l%m+m)%m,n+o),top=q(i,j)*(1-a)+q(i+1,j)*a
   sum+=k*(top+(q(i,j+1)*(1-a)+q(i+1,j+1)*a-top)*b)
  }
  return sum
 }
 // Lit from the upper left, like everything else up there.
 function powder(w,h,n,tone,edge){
  return tile(w,h,g=>{
   const {box}=SceneRaster.pens(g),rows=max(1,round(h/44)),at=(x,y)=>cloud(x/25+n*9,y/h*rows,rows,n)
   for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2){
    const v=at(x,y),body=v-edge((x+1)/w*2-1,(y+1)/h*2-1)
    if(body<0)continue
    box(x,y,2,2,snowy[round(clamp(tone+(v-at(x-6,y-9))*7+min(1.1,body*3.4),1,5))])
   }
  })
 }
 // Ice that has grown a drip at a time. One long tooth and the two it left behind.
 function spike(len){
  const w=round(6+len*.11),mid=w+9
  return tile(mid*2,len+8,g=>{
   const {box}=SceneRaster.pens(g)
   for(const [dx,k,wide] of [[-w*.86,.42,.5],[w*.92,.31,.44],[0,1,1]]){
    const n=(len+4)*k
    for(let y=0;y<n;y++){
     const u=y/n,h=max(.5,w*wide*(1-u)**1.15*(1+.07*sin(y*.27+dx))+.4),c=mid+dx+sin(y*.06+dx)*1.1*u
     for(let x=round(c-h);x<max(round(c-h)+1,round(c+h));x++){
      const v=(x+.5-c)/h
      box(x,y,1,1,v<-.7?'#3487b5':v<-.28?'#d6f8ff':v<.12?'#9fe2f3':v<.58?'#5cb7da':'#2873a8')
     }
     if(h>3&&y%17>4)box(c-h*.5,y,1,1,'#ffffff')
     // The faint rings of a thaw, a few to the length of it.
     if(h>2&&y%23===11)box(c-h*.4,y,h,1,'#c4f1fb')
    }
   }
  })
 }
 function make(W,palette,flags=[]){
  const G=W.ground,sprites=new Map(),falls=new Map(),rocks=new Map(),spikes=new Map()
  let puffs=null,ready=false,streaks=[]
  function prepare(){
   if(ready)return;ready=true
   for(const p of G.live){
    const l=still(p),y=min(...l.path.map(q=>q[1])),m=p.kind==='bough'?46:p.kind==='rock'||p.kind==='loose'?14:22
    const x0=round(l.l-m),y0=round(y-(p.kind==='bough'?26:30)),h=p.kind==='bough'?104:96
    const c=tile(l.r-l.l+2*m,h,g=>{
     g.translate(-x0,-y0)
     if(p.kind==='drift')timber(g,l);else if(p.kind==='bough')branch(g,l);else slab(g,l,palette)
    })
    sprites.set(p,{l,c,x0,y0})
   }
   for(const z of G.slides)if(z.kind==='melt'){
    const x0=round(z.x-z.w/2-60),c=[z.x-z.w/2,z.t,z.w,z.b,0,z.w*.2,floor(z.x)%3]
    falls.set(z,{x0,c,rock:mouth(z),art:tile(z.w+120,z.b-z.t+60,g=>{g.translate(-x0,20-z.t);GraniteStream.chute(g,...c)})})
   }
   if(G.slides.some(z=>z.kind==='snow')){
    const side=x=>.24+.62*abs(x)**2.6,round=(x,y)=>.2+.5*(x*x+y*y)**1.5
    puffs={back:powder(116,264,3,1.4,side),front:powder(92,264,7,3.1,side),head:[11,12,13].map(n=>powder(142,96,n,3,round)),tail:tile(208,TAIL,()=>{}),shreds:[0,1,2,3,4,5].map(shred)}
   }
  }
  function drop(){
   for(const s of sprites.values())s.c.width=0
   for(const f of falls.values())f.art.width=f.rock.width=0
   if(puffs)for(const c of [puffs.back,puffs.front,puffs.tail,...puffs.head,...puffs.shreds])c.width=0
   sprites.clear();falls.clear();rocks.clear();spikes.clear();puffs=null;ready=false;streaks=[]
  }
  const near=(t,b,cam)=>b>cam-90&&t<cam+630
  // Where a spring breaks out of the rock. Dark throat, wet sill, moss.
  function mouth(z){
   const w=z.w+44,x0=z.x-w/2,y0=z.t-34
   return tile(w,60,g=>{
    const pen=SceneRaster.shape(g),p=pen(w/2,34),h=z.w/2,c=GraniteArt.stone
    p(c[0],-h-19,-9,-h-8,-26,-6,-33,h+5,-27,h+19,-10,h+13,9,h+2,16,h-3,2,-h+4,3,-h-3,18,-h-15,8)
    p(c[3],-h-16,-10,-h-6,-24,-5,-31,h+3,-25,h+9,-19,-3,-24,-h-4,-16,-h-9,-2)
    p(c[2],h+16,-9,h+7,-21,h+4,-9,h+7,9,h+12,7)
    p('#07162e',-h-3,3,-h-1,-12,-h*.4,-21,h*.5,-19,h+2,-9,h+2,3)
    p('#1a6f93',-h,3,-h+3,-5,h-4,-6,h,3);p('#9be7f2',-h+2,0,-h+7,-3,h-9,-4,h-3,0)
    FernGrove.shrub(pen,0,27,25,17,4,FernGrove.cedar);FernGrove.shrub(pen,w-26,25,25,14,4,FernGrove.cedar)
    FernGrove.shrub(pen,9,11,30,9,3,FernGrove.shade)
   })
  }
  function melt(g,z,t,cam,clock,painted){
   const {art,x0,c,rock}=falls.get(z),f=MountainGround.pour(z,clock),{noise,box}=SceneRaster.pens(g)
   if(!z.open||painted)g.drawImage(rock,round(z.x-rock.width/2),z.t-34)
   // What is left when it runs dry is a thread, and it thickens first.
   // Loose strings of water, each breaking into runs that fall with it.
   const soon=f.on?0:clamp(1-f.left/.6),strings=1+round(soon*5),deep=z.b-z.t
   g.save();g.globalAlpha=.55+.35*soon
   for(let k=0;k<strings;k++){
    const side=(k%2?1:-1)*ceil(k/2)*2.1,fall=t*(430+70*(k%3))
    for(let y=0;y<deep;y+=6){
     const run=floor((y-fall)/24),n=noise(run*7+k*31+z.x)
     if(n>.9-.16*(y/deep))continue
     const x=z.x+side*(1+.35*(y/deep))+1.7*sin(y*.021+k*1.9+z.x)
     box(x,z.t+y,k<2?2.25:1.5,min(6,deep-y),n<.2?'#eefdff':n<.5?'#a5e2f3':'#5fb2d4')
    }
   }
   for(let i=0;i<5;i++){const u=(t*.9+i*.2+noise(i))%1;box(z.x+noise(i*3)*4-2,z.t+u*u*(z.b-z.t),2,6+9*u,'#dff9ff')}
   g.restore()
   if(soon){
    // The lip spits before it goes.
    for(let i=0;i<9*soon;i++){
     const u=(t*2.6+noise(i*7))%1,y=z.t-3+u*u*90-u*16
     box(z.x+(noise(i+3)-.5)*(z.w*soon+14*u),y,2,3,i%2?'#e9ffff':'#8fd9f0')
    }
   }
   if(f.front<=f.top)return
   g.save();g.beginPath()
   // Neither end is cut straight. Tongues of it run ahead and hang back.
   for(let x=0;x<z.w+120;x+=6){
    const n=noise(floor(x/6)*7+floor(t*10)),y=f.top>z.t?f.top-8+n*62:f.top
    g.rect(x0+x,y,6,max(0,(f.front<z.b?f.front-noise(x)*44:z.b+46)-y))
   }
   g.clip()
   g.drawImage(art,x0,z.t-20)
   GraniteStream.motion(g,t,cam,[f.front>=z.b?c:[...c,true]])
   g.restore()
   // A white head at the front of it, and rags at the tail.
   for(const [y,n] of [[f.front<z.b?f.front:null,26],[f.top>z.t?f.top:null,13]])if(y!=null)for(let i=0;i<n;i++){
    const u=noise(i*3+floor(t*16)),v=noise(i*11+1)
    box(z.x+(v-.5)*(z.w+18),y+(u-.66)*34,2+5*u,2+4*v,i%3?'#f2ffff':'#9bdcf2')
   }
  }
  function stone(g,z,t,clock){
   const b=MountainGround.beat(z,clock),{box,noise}=SceneRaster.pens(g)
   // Grit runs first. It says where, and it says soon.
   if(!b.on&&b.left<.75||b.on)for(let i=0;i<8;i++){
    const u=(t*1.5+noise(i*5+z.x))%1
    box(z.x+(noise(i+z.x)-.5)*z.w*.8+3*sin(i+u*7),z.t+u*u*150,i%3?2:3,2,i%2?palette[6]:palette[4])
   }
   for(const s of MountainGround.stones(z,clock)){
    if(s.y>z.b)continue
    const frame=((round(s.turn/(PI/4))%8)+8)%8,r=round(s.r),key=r*8+frame
    let c=rocks.get(key);if(!c)rocks.set(key,c=chunk(r+1,frame*PI/4,palette))
    for(let i=1;i<4;i++){g.globalAlpha=.34-.08*i;box(s.x-r*.6+i*2,s.y-r-i*13,r*1.2-i*3,10,palette[5])}
    g.globalAlpha=1;g.drawImage(c,round(s.x-c.width/2),round(s.y-c.height/2))
   }
   // Dust where the last of them broke up.
   const since=MountainGround.landed(z,clock)
   if(since!=null)for(let i=0;i<12;i++){
    const u=since/.45,a=noise(i*13)*PI
    g.globalAlpha=(1-u)*.8;box(z.x+cos(a)*(12+u*34),z.b-3-sin(a)*u*26,3+2*u,3,i%2?palette[6]:palette[7])
   }
   g.globalAlpha=1
  }
  // Nothing below the gully catches it. Past the shelves it shreds in the
  // wind, first into clumps and then into powder.
  const TAIL=190
  function shred(n){
   return tile(208,TAIL,g=>{
    const {oval,noise}=SceneRaster.pens(g)
    // Round lumps on their way down, each one smaller the further it falls.
    for(let i=0;i<330;i++){
     const y=(noise(i*3+1)+n/6)%1,left=1-y,r=(4+13*noise(i*7+2))*left**1.7+noise(i)*1.6
     oval(104+(noise(i*5+4)-.5)*(118+34*y),y*TAIL-4,r,r*(1.05+.35*noise(i*11)),'#fff')
    }
   })
  }
  function snow(g,z,t,clock){
   const f=MountainGround.pour({...z,b:z.b+TAIL},clock),{noise,box}=SceneRaster.pens(g)
   if(!f.on&&f.left<.7||f.on)for(let i=0;i<14;i++){
    const u=(t*1.3+noise(i*5))%1
    box(z.x+(noise(i)-.5)*z.w*.9,z.t+u*u*190,2+noise(i*3)*3,2,i%2?'#eaffff':'#9fd6ee')
   }
   if(f.front<=f.top)return
   const {back,front,head,tail,shreds}=puffs,frame=floor(t*11)
   const body=(g,end)=>{
    g.save();g.beginPath()
    for(let x=-80;x<80;x+=4){const y=f.top>z.t?f.top+4+14*noise(floor(x/8)*3+floor(t*9))+abs(x)*.5:f.top-20+9*noise(floor(x/6)*5);g.rect(round(z.x+x),y,4,max(0,min(end,f.front-10)-y))}
    g.clip()
    for(const [c,speed] of [[back,560],[front,790]]){
     const h=c.height,x=round(z.x-c.width/2+3*sin(t*3+speed))
     for(let y=f.top-h+(t*speed)%h;y<min(end,f.front);y+=h)g.drawImage(c,x,round(y))
    }
    g.restore()
    // It boils at the front, and where the last of it comes away.
    const boil=(y,i,k=1)=>{const c=head[(frame+i)%3],w=round(c.width*k),h=round(c.height*k);g.drawImage(c,round(z.x-w/2),round(y-h/2),w,h)}
    if(f.top>z.t)boil(f.top+16,1,.92)
    boil(f.front-24,0)
   }
   g.save();g.beginPath();g.rect(z.x-110,z.t-90,220,z.b-z.t+90);g.clip();body(g,z.b);g.restore()
   if(f.front>z.b){
    const c=tail.getContext('2d'),x=round(z.x-104)
    c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.clearRect(0,0,208,TAIL)
    c.translate(-x,-z.b);body(c,z.b+TAIL)
    c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='destination-in';c.drawImage(shreds[frame%6],0,0)
    g.drawImage(tail,x,z.b)
   }
   for(let i=0;i<22;i++){
    const u=(t*1.7+noise(i*7))%1,d=noise(i*3)-.5
    box(z.x+d*(90+u*70),f.front-20-u*60,2+2*noise(i),2,i%3?'#f4ffff':'#a9d9ee')
   }
  }
  // Everything with a place in the rock. He is drawn over this.
  function behind(g,t,cam,a,painted=false){
   prepare()
   const clock=a.clock
   for(const p of G.live){
    const s=sprites.get(p);if(!near(s.y0,s.y0+s.c.height+60,cam))continue
    if(p.kind==='loose'){
     if(p.age<0){
      // On its way down, or the next one on its way in.
      const y=p.fall;if(p.age<-.42&&y>620)continue
      g.globalAlpha=p.age>-.42?clamp(1+p.age/.42*.2):clamp((620-y)/160)
      lay(g,s,{...p,path:s.l.path,l:s.l.l},y);g.globalAlpha=1;continue
     }
     lay(g,s,p,p.age?round(1.3*sin(clock*71)):0)
     // A pinch of grit falls out from under it now and then.
     const u=((t+s.x0*.013)%1.9)/1.1
     if(u<1||p.age)for(let i=0;i<(p.age?7:2);i++){
      const v=p.age?(t*2.3+i*.17)%1:u,x=s.l.l+(s.l.r-s.l.l)*(.2+.6*abs(sin(i*2.7+s.x0)))
      g.fillStyle=i%2?palette[6]:palette[4];g.fillRect(round(x),round(s.l.path[0][1]+38+v*v*74),2,2)
     }
     continue
    }
    lay(g,s,p)
    if(p.kind==='drift')wash(g,p,t)
   }
   for(const z of G.slides)if(near(z.t-20,z.b+30,cam)){
    if(z.kind==='melt')melt(g,z,t,cam,clock,painted);else if(z.kind==='stone')stone(g,z,t,clock);else snow(g,z,t,clock)
   }
   for(const i of G.ice)if(near(i.y,i.y+i.drop+i.len,cam)){
    let c=spikes.get(i.len);if(!c)spikes.set(i.len,c=spike(i.len))
    const grow=i.mode===3?clamp((i.time-2.2)/.9):1
    if(!grow)continue
    const x=round(i.x-c.width/2+(i.mode===1?1.6*sin(clock*83):0)),y=i.mode===3?i.y:i.y+i.drop
    g.drawImage(c,0,0,c.width,round(c.height*grow),x,round(y),c.width,round(c.height*grow))
    if(i.mode===1){g.fillStyle='#ffffff';for(let k=0;k<3;k++)g.fillRect(round(i.x-9+k*8),round(i.y+4+(t*160+k*31)%50),2,2)}
   }
   for(const [x,y] of flags)if(near(y-90,y,cam))flag(g,x,y,t,clock)
  }
  // The creek closes over the lower half of a floating log.
  function wash(g,p,t){
   const y=round(p.path[0][1]+15),l=round(p.l-9),r=round(p.r+9)
   g.fillStyle='#17798fc4';g.fillRect(l,y,r-l+6,18)
   for(let i=0;i<9;i++){
    const w=9+13*abs(sin(i*2.1+t)),x=l-8+(i*31+t*(p.vx>0?-19:19)*1.5)%(r-l+16)
    g.fillStyle=i%3?'#a9ecec':'#e9fffb';g.fillRect(round(x),y-1+round(2*sin(i*1.9+t*2))+(i%2?0:9),round(w),i%3?1:2)
   }
  }
  function flag(g,x,y,t,clock){
   let v=0,d=1;for(const z of G.winds)if(x>z.l-60&&x<z.r+60&&y>z.t-60&&y<z.b+60){v=MountainGround.gust(z,clock);d=(v||z.v)<0?-1:1}
   const f=clamp(abs(v)/150)
   g.fillStyle='#3a2c46';g.fillRect(x,y-66,5,66);g.fillStyle='#ffc07e';g.fillRect(x,y-65,2,65)
   if(f<.09){
    // Slack, the free end drops and the cloth gathers in folds by the pole.
    const kick=f*46,sway=.9*sin(t*1.3+x)
    for(let k=0;k<38;k++){
     const u=k/38,w=round(2+7*min(1,k/17)**.8+.7*sin(k*.3)*u),from=k<21?0:round((k-21)*.36),off=round((sway+kick)*u*u)
     for(let i=from;i<w;i++){
      const fold=3+floor(k*.06),low=k>35||i===from&&k>21
      g.fillStyle=low?'#8c2c43':i===w-1?'#ffca69':i===fold?'#a93238':i>fold?'#ff6f33':'#e9472b'
      g.fillRect(d>0?x+5+off+i:x-1-off-i,y-64+k,1,1)
     }
    }
    return
   }
   // A gust lifts it out straight.
   let px=x+(d>0?5:-1),py=y-64
   for(let j=0;j<34;j++){
    const lift=clamp(f*1.25-(j/34)*.18),wave=sin(j*.3-t*(5+9*f))*(1+2.6*f)*j/34
    px+=d*(.34+.66*lift);py+=(1-lift)*.95
    const h=round(17-j*.26),yy=round(py+wave)
    g.fillStyle='#8c2c43';g.fillRect(round(px),yy,1,h+2);g.fillStyle=sin(j*.3-t*(5+9*f)+.8)>0?'#ff6f33':'#e9472b';g.fillRect(round(px),yy,1,h)
    g.fillStyle='#ffca69';g.fillRect(round(px),yy,1,2)
   }
  }
  // Air has no edges to stand on. It goes over him.
  function front(g,t,cam,a,calm){
   if(!G.winds.length)return
   for(const z of G.winds){
    if(!near(z.t,z.b,cam))continue
    const v=MountainGround.gust(z,a.clock),f=abs(v)/abs(z.v),b=MountainGround.beat(z,a.clock)
    const wait=!b.on&&b.left<.5?1-b.left/.5:0
    if(f<.03&&!wait)continue
    const w=z.r-z.l,top=max(z.t,cam-20),h=min(z.b,cam+560)-top,d=v<0||!v&&z.v<0?-1:1
    if(h<30)continue
    for(let i=0;i<34;i++){
     const s=abs(sin(i*41.7)),u=((i*.173+(calm?.3:a.clock*(.62+s*.4)))%1),x=d>0?z.l+u*w:z.r-u*w
     const y=top+((i*97.3+13*sin(u*5+i))%h+h)%h,len=(34+88*s)*(f||.25*wait),edge=clamp(min(u,1-u)*7)
     g.globalAlpha=(.16+.5*s)*edge*(f||.4*wait);g.fillStyle=i%4?'#fff4e2':'#ffffff'
     const k=round(len/3),slope=5*cos(u*5+i)/k
     for(let j=0;j<3;j++)g.fillRect(round(x-(d>0?len:0)+j*k),round(y+(d>0?j:3-j)*slope),k,i%5?1:2)
    }
   }
   g.globalAlpha=1
  }
  return {prepare,behind,front,drop}
 }
 // A tree with no soil under it holds on by the cracks.
 function roots(g,l){
  const d=l.root<0?-1:1,x=l.root<0?l.l:l.r,y=at(l,x),{box}=SceneRaster.pens(g),pen=SceneRaster.shape(g)
  pen(x,y,d,1)('#0b1328',4,-20,12,-44,19,-25,25,-3,33,25,24,58,18,34,2,26)
  // Each root feels its way along the face, thinner as it goes.
  for(const [dx,dy,w,up] of [[34,-47,9,-.4],[63,-9,8,.2],[56,49,11,.5],[14,83,8,.8],[-10,57,6,.9]])for(let i=0;i<=120;i++){
   const u=i/120,a=x+d*(3+dx*u+5*sin(u*7+dy)),b=y+8+dy*u**(1+up*.6)+4*sin(u*5+dx),h=max(1,round(w*(1-u)**.8)),steep=abs(dy)>abs(dx)
   for(let j=0;j<h;j++){
    const c=bark[round(clamp(6.2-5*j/h-u*1.6,1,7))]
    if(steep)box(a+j-h/2,b,1,2,c);else box(a,b+j-h/2,2,1,c)
   }
  }
  FernGrove.shrub(pen,x+(d<0?-39:-5),y+55,44,19,4,FernGrove.cedar)
  FernGrove.shrub(pen,x+(d<0?-44:4),y-17,38,16,3,FernGrove.shade)
 }
 // A tooth of ice needs something to have dripped from. A split brow in the
 // face, peaked so nobody takes it for a step, with a fringe along the break.
 function rime(g,x,y,c){
  const {box,noise}=SceneRaster.pens(g),d=noise(x+y)>.5?1:-1,p=SceneRaster.shape(g)(x,y,d,1),lip=i=>round(y+2-abs(i-4)*.16+2.4*sin(i*.19+x))
  // Drawn on the rock that is there. On its own it would be a hat.
  g.save();g.globalCompositeOperation='source-atop'
  p(c[0],-37,5,-34,-5,-19,-12,-6,-21,11,-15,27,-9,38,1,33,6,8,9,-20,8)
  p(c[2],-31,2,-28,-5,-15,-11,-6,-18,-1,-8,-8,4);p(c[1],-1,-8,9,-13,24,-7,32,1,14,4,-8,4)
  p(c[3],-26,-4,-15,-10,-7,-15,-9,-8,-20,-3);p(c[2],10,-10,23,-6,28,-1,17,-3)
  g.restore()
  for(let i=-32;i<34;i++){
   const n=noise(floor(i/3)*7+x),e=1-abs(i)/36,h=round(3+3*e+(n>.45?19*(n-.4)*(.4+e):0)-(i%3?1.5:0)),v=lip(i*d)
   box(x+i,v-3,1,h+4,'#22679b');box(x+i,v-3,1,h+2,i%3===1?'#a9e8f6':'#5fb8d8');box(x+i,v-4,1,2,'#8ed8ea')
  }
 }
 // ---- and what holds them up, painted once with the rest of the face
 function trunk(g,x,top,foot,w,young){
  const {box,noise}=SceneRaster.pens(g),pen=SceneRaster.shape(g)
  for(let y=round(top);y<foot;y++){
   const u=(y-top)/(foot-top),flare=max(0,(y-foot+90)/90)**2,half=w/2*(young?.12+.88*u**.6:.62+.38*u)+flare*w*.42,c=x+5*sin(y*.006+x)
   const l=round(c-half),r=round(c+half)
   for(let i=l;i<r;i+=2){
    const v=(i-l)/(r-l),grain=sin(v*31+y*.021+x)+.7*sin(v*17-y*.043)+.5*(noise(floor(i/3)*7+floor(y/19))-.5)
    const k=round(clamp(2.7+3.1*sin(v*2.5+.35)+1.35*grain-(v>.8?2.2:0)-(v<.06?2:0),0,8))
    box(i,y,2,1,bark[k])
   }
  }
  FernGrove.shrub(pen,x-w,foot+5,w*1.7,26,4,FernGrove.cedar)
  if(young){
   // Still a slip of a thing, all needles from the waist up.
   FernGrove.pine(pen,x,top-62,(foot-top)*.27,(foot-top)*.62,FernGrove.cedar,true,2)
   for(const [i,dx,dy] of [[1,-3,-1],[-1,3,7],[1,1,17],[-1,-2,25]])FernGrove.tassel(pen,x+dx,top+110+dy,i*31,34,dy>9?FernGrove.shade:FernGrove.cedar,4)
   return
  }
  for(let y=top+30,j=0;y<foot-130;y+=96+31*sin(y),j++){
   const d=j%2?1:-1,s=.9+.3*sin(y)
   for(let i=0;i<3;i++)FernGrove.tassel(pen,x+d*(w*.3+i*17),y+i*5,d*52*s,46*s,i?FernGrove.cedar:FernGrove.shade,3+i%2)
  }
 }
 // The mountain sticks out a knuckle, a round stone sits on that, and the
 // slab rocks on the stone. The foot goes back into the face it grew from.
 function pivot(g,m,y,k,c,face,water){
  const pen=SceneRaster.shape(g),p=pen(m,y,k,1),{box,noise}=SceneRaster.pens(g)
  // In the tarn it stands on something out of sight. The surface gives back
  // a dark, broken copy of it, as it does under the boulders.
  if(water)for(let j=0;j<54;j++){
   const u=j/54,w=(62+9*sin(j*.35))*k*(1-.45*u*u),dx=sin(j*2.48)*(3+4*u)+noise(j)*5
   box(m-w/2+dx,water+j,w,1,j%4?'#092c4d'+(u<.6?'5a':'38'):'#1a506959')
   if(j%5===0)box(m-w*.3+cos(j)*9,water+j,w*.55,1,'#347584a8')
  }
  g.save();if(water){g.beginPath();g.rect(m-60*k,y-20,120*k,water-y+20);g.clip()}
  g.beginPath()
  const pts=[-23,49,-12,42,14,43,26,50,31,81,45,117,38,158,10,181,-20,173,-44,141,-36,94,-29,70]
  for(let i=0;i<pts.length;i+=2)g.lineTo(round(m+pts[i]*k),round(y+pts[i+1]))
  g.closePath();g.fillStyle=c[0];g.fill();g.clip()
  GraniteArt.joint(pen,m-3*k,y+37,60*k,178,-1,c);GraniteArt.joint(pen,m-46*k,y+35,62*k,166,0,c)
  const f=g.createLinearGradient(0,y+70,0,y+178)
  f.addColorStop(0,face[1]+'00');f.addColorStop(.85,face[1]+'e8');f.addColorStop(1,face[1])
  g.fillStyle=f;g.fillRect(m-50*k,y+40,100*k,150)
  g.restore()
  // Wet stone at the line, and the light that catches there.
  if(water)for(let i=0;i<9;i++){
   const w=(9+15*noise(i*3+m))*k
   box(m+(noise(i*7+m)-.5)*78*k-w/2,water-2+floor(noise(i*5)*4),w,1,i%3?'#8fe3df':'#e2fff6')
  }
  for(let i=-22;i<25;i++)box(m+i*k,y+43+(i<-12?(-12-i)*.6:i>14?(i-14)*.6:0),k+1,noise(i+m)>.4?2:1,c[6])
  p(c[0],-16,34,-12,25,-3,21,9,22,16,29,17,38,9,45,-7,45,-14,41)
  p(c[2],-13,34,-10,27,-3,23,8,24,13,30,14,37,8,42,-6,42)
  p(c[4],-12,33,-9,27,-2,24,6,25,3,32,-4,37,-10,37)
  p(c[6],-10,32,-8,28,-2,26,1,28,-5,32)
 }
 function supports(g,W,c,visible,trunks=[],{face=c,water,horns=[]}={}){
  // Same stone as the ledges, so a slab and what it tips on read as a pair.
  const pen=SceneRaster.shape(g),p=pen(0,0)
  for(const z of trunks)if(visible(z[1]-70,z[2]+10))trunk(g,...z)
  for(const i of W.ground?.ice||[])if(visible(i.y-20,i.y+30))rime(g,i.x,i.y,face)
  for(const z of W.ground?.slides||[])if(z.kind==='stone'&&visible(z.b-30,z.b+20)){
   // What came down before lies where it broke.
   for(let i=0;i<9;i++){const r=5+4*abs(sin(i*5));FernGrove.boulder(pen,z.x-46+i*10+3*sin(i*7),z.b+3,r*2.3,r*1.5,i%3===0,c)}
  }
  // A spur of rock for a rope to hang from, where nothing else holds still.
  for(const [x,y,foot] of horns)if(visible(y,foot)){
   p(face[0],x-7,y+3,x-1,y-4,x+8,y+1,x+13,y+27,x+29,y+61,x+34,foot,x-13,foot,x-6,y+49)
   p(face[2],x-5,y+4,x,y-2,x+6,y+3,x+9,y+30,x+19,y+63,x+13,foot-6,x-8,foot-9,x-3,y+48)
   p(face[4],x-4,y+5,x+1,y,x+2,y+31,x+4,y+60,x-4,foot-19,x-1,y+44)
  }
  for(const z of W.ground?.slides||[])if(z.kind==='snow'&&visible(z.t-60,z.t+40)){
   // More than the lip can hold. It curls over before it lets go.
   const {box,noise}=SceneRaster.pens(g)
   for(let i=-59;i<63;i++){
    const e=max(0,1-((i-2)/61)**2)**.55,n=noise(floor(i/6)+z.t),top=round(z.t-31-19*e-3*sin(i*.09)-2*n-i*.1),foot=round(z.t-27+31*e*(i<34?1:.4)+7*sin(i*.21)*e+4*n)
    for(let v=top;v<foot;v++){const k=(v-top)/(foot-top)+.12*(noise(floor(i/3)*5+floor(v/3))-.5);box(z.x+i,v,1,1,snowy[k<.2?5:k<.48?4:k<.7?3:k<.88?2:1])}
   }
  }
  for(const q of W.paths){
   const l=still(q),y=at(l,(l.l+l.r)/2),m=(l.l+l.r)/2,w=l.r-l.l
   if(!visible(y-90,y+190))continue
   if(q.kind==='bough'&&!trunks.some(z=>abs(z[0]-(q.root<0?l.l:l.r))<70))roots(g,l)
   if(q.kind==='rock'){
    pivot(g,m,y,q.long?1.3:1,c,face,water&&y+180>water?water:0)
   }else if(q.kind==='loose'){
    // The socket it sits in stays behind when it goes. Two chips of the
    // same rock are all that wedge it there.
    const {box,noise}=SceneRaster.pens(g)
    g.save();g.beginPath()
    for(const [a,b] of [[l.l-6,y+9],[l.l-1,y+4],[l.l+14,y+5],[m-6,y+1],[l.r-20,y+4],[l.r+2,y+4],[l.r+7,y+10],[l.r+1,y+33],[m+18,y+50],[m+3,y+59],[m-21,y+47],[l.l+2,y+36]])g.lineTo(round(a),round(b))
    g.closePath();g.fillStyle=face[0];g.fill();g.clip()
    // Fresh rock at the back of it, in the shade of its own rim.
    GraniteArt.joint(pen,l.l-8,y-34,w*.62,128,0,face);GraniteArt.joint(pen,m-4,y-26,w*.62,124,-1,face)
    const f=g.createLinearGradient(0,y,0,y+52);f.addColorStop(0,'#070c1cc4');f.addColorStop(.5,'#070c1c5c');f.addColorStop(1,'#070c1c10')
    g.fillStyle=f;g.fillRect(l.l-9,y-1,w+18,64)
    for(let i=0;i<w;i++)if(noise(i+y)>.45)box(l.l+i,y+39+12*sin(i/w*PI)-3*noise(floor(i/5)),1,1,c[3])
    g.restore()
    p(c[1],l.l-13,y+16,l.l-3,y+21,l.l+9,y+38,m-20,y+51,m-26,y+62,l.l-5,y+49)
    p(c[1],l.r+14,y+13,l.r+3,y+20,l.r-9,y+37,m+17,y+53,m+25,y+65,l.r+4,y+46)
    p(c[4],l.l-13,y+16,l.l-3,y+21,l.l+5,y+33,l.l-7,y+27);p(c[4],l.r+14,y+13,l.r+3,y+20,l.r-3,y+31,l.r+8,y+25)
   }
  }
 }
 // Blue ice with the snow blown off. Wet light along the top, no white cap.
 function glaze(g,l){
  const {box,noise}=SceneRaster.pens(g)
  for(let x=l.l;x<l.r;x++){
   const y=round(at(l,x))-6,e=clamp(min(x-l.l,l.r-x)/10),h=round((20+5*sin(x*.05)+3*noise(floor(x/5)))*(.4+.6*e))
   for(let j=0;j<h;j++)box(x,y+j,1,1,j<1?'#f6ffff':j<3?'#aef1fa':j<h*.45?'#62cfe4':j<h*.8?'#2f9dc4':'#1d6ea2')
   if((x+floor(y/3))%23<4)for(let j=2;j<h-3;j++)if((j+x)%23<5)box(x,y+j,1,1,'#d9fdff')
   if(noise(x)<.09*e)for(let i=0,n=8+20*noise(x+5);i<n;i++)box(x+(i<n*.5?-1:0),y+h+i,i<n*.5?3:1,1,i%3?'#6fcbe4':'#c9f8ff')
  }
 }
 return {make,supports,glaze}
})()
