/* What the Crown looks like. The end of the night over a sea of cloud, the
   aurora coming down to the ridge in ribbons, and the sun, once. Everything
   here is read from crown.js and nothing is written back. */
window.CrownScene=(()=>{
 'use strict'
 const {abs,min,max,sin,cos,PI,floor,exp,hypot,atan2}=Math
 const {shine,glow,seed,rnd,clamp,mix,ease,TAU,canvas,star,facet,needle,SIGN,edge,grip,lane}=ClimbPaint
 const P=ClimbPaint.kit({files:{peaks:'windward-peaks.webp',dawn:'windward-peaks-dawn.webp',billows:'windward-billows.webp'},ink:'#141031',spark:'255,226,190',
  ramp:[[0,'#1a1638'],[.25,'#3b3563'],[.46,'#6a6590'],[.62,'#a39ab8'],[.8,'#e6cfce'],[1,'#fff7ec']],moss:['#cfd9f4','#e6edff','#b9c6ea','#ffffff'],dust:['236,240,255','255,222,206']})
 // Night, first light, morning
 const SKY=[['#0a0d31','#33225e','#f2a47a'],['#1b2059','#5c3f84','#ffc38c'],['#3d3b7e','#b36d92','#ffe0a4'],['#7c5e92','#f0a48c','#fff0c4']]
 const AUR=['120,255,206','120,226,255','214,150,255','255,150,206']
 const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),blend=(p,q,u)=>{const a=hex(p),b=hex(q);return `rgb(${a.map((v,i)=>Math.round(mix(v,b[i],u)))})`}
 const tone=(i,d)=>d<.5?blend(SKY[i][0],SKY[i][1],d*2):blend(SKY[i][1],SKY[i][2],d*2-1)
 let dawn=0,heap=null,veil=null,strips={}
 // The ones far overhead have no edge to them at all, or they pass for ribbons he could stand on
 function haze(rgb){
  const id='~'+rgb;if(strips[id])return strips[id]
  const c=canvas(1,96),g=c.getContext('2d'),q=g.createLinearGradient(0,0,0,96);[[0,0],[.1,.12],[.24,.5],[.36,.6],[.55,.3],[.8,.08],[1,0]].forEach(([u,a])=>q.addColorStop(u,`rgba(${rgb},${a})`));g.fillStyle=q;g.fillRect(0,0,1,96);return strips[id]=c
 }
 function strip(rgb){
  if(strips[rgb])return strips[rgb]
  const c=canvas(1,96),g=c.getContext('2d'),q=g.createLinearGradient(0,0,0,96);q.addColorStop(0,`rgba(${rgb},0)`);q.addColorStop(.05,`rgba(${rgb},.95)`);q.addColorStop(.15,`rgba(${rgb},.6)`);q.addColorStop(.45,`rgba(${rgb},.2)`);q.addColorStop(1,`rgba(${rgb},0)`);g.fillStyle=q;g.fillRect(0,0,1,96);return strips[rgb]=c
 }
 function advance(dt,s,a,events){
  P.advance(dt,s,a)
  breach(a,s.calm)
  const goal=a.sun?mix(.42,1,a.sun):.4*clamp((6650-a.y)/5600);dawn+=(goal-dawn)*(1-exp(-dt*(a.sun?1.6:.8)))
  for(const e of events){
   P.common(e,a)
   if(e.type==='catch'){const c={seed:'255,206,120',rune:'255,180,100',star:'255,240,190',ice:'150,226,255',curtain:'150,255,220'}[e.kind];P.burst(e.x,e.y,20,1,c);P.ring(e.x,e.y,54,`rgb(${c})`)}
   if(e.type==='pop'){P.burst(e.x,e.y,40,1.5,'255,206,120');P.ring(e.x,e.y,150,'#ffe0a0',.7,4)}
   if(e.type==='fling'){P.burst(e.x,e.y,30,1.2);P.ring(e.x,e.y,110)}
   if(e.type==='leap'){P.burst(e.x,e.y,30,1.3,'255,240,190');P.ring(e.x,e.y,96,'#fff2c0',.5)}
   if(e.type==='spray'&&!s.calm)for(let k=0;k<20*e.force;k++)P.add(e.x+rnd(-18,18),e.y,-e.side*rnd(5,96),-rnd(26,212),rnd(.35,.72),rnd(1,2.4),'255,212,100','streak',0)
   if(e.type==='burst')P.burst(e.x,e.y,26,1.2,'150,255,220')
   if(e.type==='sun'){P.flash=.5;P.ring(e.x,e.y-30,700,'#ffe6b0',1.6,5)}
   if(e.type==='camp'&&e.top){P.flash=1;for(let i=0;i<4;i++)P.ring(e.x,e.y-30,260+i*220,'#fff0c8',1.2+i*.5,6)}
  }
  const C=Crown
  for(const c of C.curtains)if(abs(c.t-a.y)<900)for(let i=0;i<4;i++)if(Math.random()<dt*34)P.add(rnd(c.l+6,c.r-6),rnd(c.t+60,c.b),rnd(-10,10),-rnd(180,420),rnd(.5,1.1),rnd(1.2,2.6),AUR[i%3],'streak',0)
  if(a.on?.ribbon!=null&&a.mode==='ground'&&Math.random()<dt*26)P.add(a.x+rnd(-26,26),a.y+rnd(0,8),rnd(-20,20),-rnd(6,50),rnd(.5,1.1),rnd(1.2,2.6),AUR[a.on.ribbon%4])
  // Where the sun has got to, the last of it burns off
  if(a.going&&!a.arrived)for(const q of C.ribbons)if(q.last&&a.edge>q.l&&a.edge<q.r+30)for(let i=0;i<4;i++)if(Math.random()<dt*50)P.add(a.edge+rnd(-8,8),q.y+rnd(-6,40),rnd(-60,30),-rnd(20,120),rnd(.5,1.2),rnd(1.4,3.4),i%2?'255,226,150':AUR[q.i%4])
  if(!s.calm&&Math.random()<dt*16)P.add(a.x+rnd(-540,540),a.y+rnd(-330,120),-rnd(20,80),rnd(6,40),rnd(1.5,3),rnd(.8,1.8),dawn>.6?'255,236,206':'214,226,255','mote',10)
 }
 // The first foot on the ridge wakes something in the cloud sea. It
 // swims with the current, then returns when the last sweep reverses.
 // It lives in the same deep layer as the skyline, well behind the path.
 let voyage=null,interest=null
 const marble=[]
 function skin(sun){
  const slot=+sun
  if(marble[slot])return marble[slot]
  const c=canvas(168,56),b=c.getContext('2d')
  // Broad broken bands of reflected light, each with a few harder
  // flecks on top. Cache both palettes so the markings never swim.
  const shades=sun?['#442456','#984f79','#ef865d','#ffc179','#fff0bf']:['#1a174d','#345aa3','#3489bc','#75e9f8','#ddfff0']
  for(let i=0;i<480;i++){
   const x=floor(seed(i)*168),u=(x-95)/80
   const y=floor(4+14*u*u+13*seed(i+42)**2+1.7*sin(x*.17)+sin(x*.3)*.7)
   const k=floor(4.97*seed(i+628)),w=floor(1+seed(i+812)*6)
   b.fillStyle=shades[k];b.globalAlpha=.15+seed(i+30)*.22
   b.fillRect(x,y,w,1);b.fillRect(x+2,y+1,w*.8,1)
   if(k>2)b.fillRect(x-1,y-1,2,1)
  }
  for(let x=0;x<166;x++){
   const u=(x-95)/80
   const y=floor(4+14*u*u+sin(x*.14))
   b.fillStyle=shades[x%11<8?3:4];b.globalAlpha=.6
   b.fillRect(x,y,1,1)
   if(seed(x+200)>.45)b.fillRect(x+2,y+3,2,1)
  }
  return marble[slot]=c
 }
 function breach(a,calm){
  // A failed sunrise run resets the sun at the lantern. Its companion
  // should make the crossing on the next run too.
  if(voyage?.dir===-1&&!a.going&&!a.arrived)voyage=null
  const dir=a.going?-1:a.home===0&&a.x>=207?1:0
  if(dir&&a.mode!=='tug'&&(!voyage||dir<0&&voyage.dir>0)){
   voyage={dir,last:a.clock,u:0,beat:0,quiet:calm?1:0}
  }
  if(!voyage||voyage.u>=1)return
  // Accumulate distance and strokes. Changing motion settings halfway
  // through a breach must never rewind the whale or skip its landing.
  const dt=max(0,a.clock-voyage.last)
  voyage.last=a.clock
  voyage.u+=dt/(calm?6.3:voyage.dir<0?5.3:4.45)
  voyage.beat+=dt*(calm?2:3.45)
  voyage.quiet+=((calm?1:0)-voyage.quiet)*(1-exp(-dt*8))
 }
 function skywhale(g,a,cam,calm){
  interest=null
  if(!voyage||voyage.u>=1)return
  const {dir,u,beat,quiet}=voyage,returning=dir<0
  const x=returning?1680-1560*u:237+1660*u
  if(x<P.left-224||x>P.left+P.wide+224)return
  const y=returning?163+153*ease((u-.55)/.45)-66*sin(u*PI):316-235*sin(u*PI)**.76
  const alpha=ease(u/.18)*ease((1-u)/.2)*mix(.95,.67,quiet)*(returning?1-ease(a.tug?.q||0):1)
  const scale=(returning?.85:1)*mix(.96+.14*sin(u*PI),.65,quiet)*(1-.39*ease((u-.76)/.24))
  if(alpha>.34)interest={x:x+dir*46*scale,y:y+cam}
  const pitch=-(returning?.47:.42)*cos(PI*u)
  g.save();g.translate(x,y);g.scale(dir*scale,scale);g.rotate(pitch)
  g.globalCompositeOperation='lighter'
  shine(g,-12,0,166,returning?'255,143,106':'66,216,242',alpha*.28,75)
  g.globalCompositeOperation='source-over'
  // The fluke pushes down just before the body rises. The two pectoral
  // fins turn through the water at different points in the stroke.
  const tail=17*sin(beat+.48)-6,fin=sin(beat-.9)
  const deep=returning?'#49295a':'#142458',sea=returning?'#ad577b':'#3567a4'
  const rim=returning?'#ffcf92':'#75ffe4',pearl=returning?'#fff3ca':'#ddfcf8'
  function path(x,y,...curves){
   g.beginPath();g.moveTo(x,y)
   for(const c of curves)g.bezierCurveTo(...c)
  }
  function line(c,k=1,o=1){
   g.globalAlpha=alpha*o;g.strokeStyle=c;g.lineWidth=k;g.stroke()
  }
  function fill(c,o=1){g.globalAlpha=alpha*o;g.fillStyle=c;g.fill()}
  function shade(colors,top,bottom){
   const q=g.createLinearGradient(0,top,0,bottom)
   for(const [k,c] of colors)q.addColorStop(k,c)
   return q
  }
  g.lineCap=g.lineJoin='round'
  // Two strands of curtain follow the forks of the tail. Let the
  // motion of the leading edge reach the trailing end a little later.
  const flex=-.36*cos(beat+.2)
  if(!calm){
   g.globalCompositeOperation='lighter'
   for(let k=-1;k<=1;k+=2){
    const tip=k===1?17:-31
    const wave=tail-34*sin(flex)+tip*cos(flex)
    path(-82-34*cos(flex)-tip*sin(flex),wave,[-142,wave+9,-160,31*cos(beat)+k*19,-199,k*15+14*cos(beat-1)])
    const q=g.createLinearGradient(-199,0,-107,0)
    q.addColorStop(0,rim+'00');q.addColorStop(1,rim)
    line(q,8,.06);line(q,1.5,.39)
   }
   g.globalCompositeOperation='source-over'
  }
  g.save();g.translate(-82,tail);g.rotate(flex)
  path(6,1,[-3,-24,-18,-19,-34,-31],[-30,-12,-23,-8,-15,-2],[-22,3,-27,14,-34,17],[-15,17,-3,15,6,1])
  fill(shade([[0,rim],[.34,sea],[.64,deep],[1,sea]],-29,17));line(rim,1.25)
  path(-29,-25,[-25,-18,-17,-18,-6,-8]);line(pearl,1,.7)
  path(-26,14,[-16,8,-9,12,-2,4]);line(rim,1,.74)
  g.restore()
  path(24,13,[14,32,4,37+fin*6,-18,42+fin*7],[-5,32,1,16,2,12])
  fill(deep);line(sea,1.5)
  // One continuous arched silhouette, from the base of the fluke over
  // the dorsal fin and blunt rostrum to the underslung jaw.
  path(-83,tail-4,[-68,tail+2,-57,-3,-51,-14],[-51,-17,-51,-18,-50,-19],
   [-45,-20,-42,-14,-32,-15],[-4,-25,29,-29,67,-16],
   [87,-10,89,-5,79,6],[61,25,10,28,-21,17],[-55,5,-65,tail+8,-83,tail+4])
  fill(shade([[0,rim],[.13,sea],[.39,deep],[.69,sea],[1,rim]],-25,22))
  line(deep,2.8);line(rim,1.25)
  g.save();g.clip()
  // Water marks catch the sky in irregular flecks, fixed to the skin.
  g.imageSmoothingEnabled=false;g.globalAlpha=alpha;g.drawImage(skin(returning),-84,-28)
  for(let k=0;k<104;k++){
   const xx=-63+seed(k*17)*141,yy=-21+seed(211+k)*14+xx*xx*.0027
   g.globalAlpha=alpha*(.22+.56*seed(k+2));g.fillStyle=k%5?rim:pearl
   g.fillRect(floor(xx),floor(yy),k%4?1:2,k%3?1:1.6)
  }
  const marks=[[-35,-6],[-22,-12],[-6,-8],[11,-16],[25,-14],[43,-7]]
  g.beginPath()
  for(const [x,y] of marks)g.lineTo(x,y)
  line(rim,.7,.57)
  for(const [x,y] of marks){
   g.globalAlpha=alpha;g.fillStyle=pearl
   g.fillRect(x-1,y-1,2,2);g.fillRect(x-.5,y-2.4,1,4.8)
  }
  // The pleats run the full length of the throat.
  path(-46,14,[-21,9,28,19,86,-5],[99,11,40,46,-46,17])
  fill(shade([[0,pearl],[.5,rim],[1,sea]],-1,27))
  for(let k=0;k<7;k++){
   path(78-5*k,2+2.6*k,[62-6*k,12+k*2,27-8*k,17+k*1.7,5-8*k,15+k])
   line(deep,.9,.5)
  }
  g.restore()
  path(-35,-14,[-1,-26,30,-28,67,-16]);line(pearl,1.1,.87)
  path(34,9,[52,7,65,5,82,-3]);line(deep,1.65)
  g.fillStyle=deep;g.beginPath();g.arc(35,5,3.2,0,TAU);fill(deep);line(rim,.9)
  g.fillStyle=pearl;g.fillRect(35,3,1.6,1.6)
  // Long leading flipper flexes behind the shoulder.
  const tip=39+fin*10
  path(22,10,[6,16,-5,tip-6,-44,tip],[-31,tip-9,-7,5,9,6])
  fill(shade([[0,deep],[.58,sea],[1,rim]],6,tip));line(rim,1.25)
  path(9,12,[-8,20,-16,tip-7,-37,tip-3]);line(pearl,1,.72)
  for(let i=0;i<21;i++){
   const p=seed(i+10),j=-(p*41),k=12+(tip-12)*p+3*seed(i*3)
   g.fillStyle=i%3?pearl:rim;g.globalAlpha=alpha*(.32+seed(i)*.26)
   g.fillRect(floor(7+j),floor(k),i%2?2:1,1)
  }
  g.restore()
 }
 function sky(g,x,w,cam,a,t,calm){
  const q=g.createLinearGradient(0,0,0,540);[0,.36,.66,1].forEach((k,i)=>q.addColorStop(k,tone(i,dawn)));g.fillStyle=q;g.fillRect(x,0,w,540)
  P.stars(g,x,w,190,430,t,clamp(1-dawn*1.15))
  // The big slow aurora overhead, going out as the light comes
  const al=clamp(.95-dawn*1.05);if(al>0){
   // Two colours to a curtain, and one runs into the other.
   const N=245,Y=1.5;veil??=canvas(N,76*Y);const b=veil.getContext('2d');b.globalCompositeOperation='source-over';b.globalAlpha=1;b.clearRect(0,0,N,76*Y);b.globalCompositeOperation='lighter'
   for(let k=0;k<2;k++)for(let i=0;i<N;i++){
    const u=i/(N-1),y=(34+k*14+9*sin(u*5+t*.16+k*2)+4*sin(u*13-t*.3+k))*Y,h=(30+13*sin(u*9+t*.4+k*3))*Y,p=.5+.28*sin(u*21+t*.9+k*5)+.14*sin(u*67-t*1.6),m=ease((u-.32)/.46)
    for(const [c,al] of [[k,1-m],[k+1,m]])if(al>.01){const q=haze(AUR[c%4]);b.globalAlpha=p*al;b.drawImage(q,i,y+h*.55,1,h*-1.6)}
   }
   g.save();g.globalCompositeOperation='lighter';g.globalAlpha=al*.62;g.drawImage(veil,x-10,-20,w+20,330);g.restore()
  }
  // The sun. Behind the far range until the last stretch.
  const up=ease((dawn-.44)/.56),sx=x+w*.34,sy=mix(430,214,up)
  g.save();g.globalCompositeOperation='lighter';shine(g,sx,sy+20,mix(300,560,up),'255,150,90',mix(.24,.62,up),mix(150,440,up));if(up>.02){shine(g,sx,sy,210,'255,226,160',.9*up);g.globalAlpha=min(1,up*2);g.fillStyle='#fffbe8';g.beginPath();g.arc(sx,sy,36,0,TAU);g.fill()
   for(let i=0;i<14;i++){const k=i/14*TAU+t*.03,l=520+160*sin(i*3+t*.4);g.globalAlpha=.07*up;g.fillStyle='#ffe2a4';g.beginPath();g.moveTo(sx,sy);g.lineTo(sx+cos(k-.05)*l,sy+sin(k-.05)*l);g.lineTo(sx+cos(k+.05)*l,sy+sin(k+.05)*l);g.fill()}}
  g.restore();g.globalAlpha=1
  skywhale(g,a,cam,calm)
  const py=mix(70,190,clamp(1-cam/6360)),px=P.left-60-P.left*.12
  P.plate(g,P.art.peaks,px,py);const k=ease((dawn-.12)/.7);if(k>0){g.globalAlpha=k;P.plate(g,P.art.dawn,px,py);g.globalAlpha=1}
 }
 // What runs off the right-hand end fades in over the left, so the row has no seam.
 const ROW=1140
 let over
 function lap(i){
  if(over)return over
  over=canvas(160,265);const o=over.getContext('2d'),f=o.createLinearGradient(0,0,160,0);f.addColorStop(0,'#000');f.addColorStop(1,'#0000')
  o.drawImage(i,ROW,305,160,265,0,0,160,265);o.globalCompositeOperation='destination-in';o.fillStyle=f;o.fillRect(0,0,160,265)
  return over
 }
 function bank(){
  const i=P.art.billows;if(!i)return heap=null
  if(heap&&abs(heap.d-dawn)<.06)return heap
  const c=heap??canvas(ROW,265),g=c.getContext('2d');g.globalCompositeOperation='copy';g.drawImage(i,0,305,ROW,265,0,0,ROW,265);g.globalCompositeOperation='source-over';g.drawImage(lap(i),0,0)
  g.globalCompositeOperation='source-atop';g.globalAlpha=.2+.36*dawn;let q=g.createLinearGradient(0,0,0,265);q.addColorStop(0,blend('#7d78c8','#ffcf9e',dawn));q.addColorStop(1,blend('#2f2a68','#c2708f',dawn));g.fillStyle=q;g.fillRect(0,0,ROW,265);g.globalAlpha=1
  g.globalCompositeOperation='destination-out';for(let x=0;x<=ROW;x+=30){const y=8+15*sin(x/ROW*TAU*3)+16*seed(x%ROW+3);q=g.createRadialGradient(x,-24,10,x,-24,54+y);q.addColorStop(0,'#000');q.addColorStop(.7,'#000');q.addColorStop(1,'#0000');g.fillStyle=q;g.fillRect(x-100,0,200,90)}
  c.d=dawn;return heap=c
 }
 function cloud(g,y,k,al,t){const i=bank();if(!i)return;const w=ROW*.75,off=((t*(6+k*10)+P.left*(k-1))%w+w)%w;g.save();g.globalAlpha=al;for(let n=-1;n<3;n++)g.drawImage(i,0,0,ROW,265,SceneRaster.snap(P.left-12-off+n*w),y,w+1,199);g.restore()}
 // ---- what the night has left behind
 const COL=3.75
 // A few threads peel up off the end of a fast ribbon. The bright
 // stretch follows the same bounds as the takeoff, even during sunrise.
 function curl(g,q,al,t,calm){
  const d=Math.sign(q.run),tip=d>0?q.r:q.l,p=q.surface
  const len=min(q.curl,p.r-p.l)
  if(len<6)return
  g.save();g.lineCap='round';g.lineJoin='round'
  for(let i=0;i<12;i++){
   const u=i/12,x=tip-d*len*(1-u),end=x+d*len/12
   const y=Climb.at(p,x),v=Climb.at(p,end)
   g.globalAlpha=al*ease(u*2)
   g.strokeStyle='#ffaf55';g.lineWidth=3.5
   g.beginPath();g.moveTo(x,y+2);g.lineTo(end,v+2);g.stroke()
   g.globalCompositeOperation='lighter'
   shine(g,x,y-1,19,'255,160,45',al*u*.23)
   g.globalCompositeOperation='source-over'
  }
  for(let i=0;i<17;i++){
   const u=(i*.618+(calm?0:t*(.8+(i%3)*.11)))%1
   const x0=tip-d*(i*17%(len*.7)),x=x0+d*u*(19+i%4*8),y=Climb.at(p,x0)-u*(24+(i%5)*11)
   const a=al*sin(u*PI)
   g.globalAlpha=a
   if(i%6===0)star(g,x,y,4.4,t,a,'255,226,147')
   else{g.fillStyle=i%2?'#ffbd5d':'#fffebe';g.fillRect(x,y,2,2.8)}
  }
  g.restore()
 }
 function ribbon(g,q,a,t,calm){
  const c=q.surface.path,l=q.surface.l,r=q.surface.r;if(r-l<8||q.live<.02&&!q.on)return
  const rgb=AUR[q.i%4],two=AUR[(q.i+1)%4],low=q.on&&q.live<1&&q.live>.25?.55+.45*sin(t*26):1,al=max(q.live,.07)*low,X=SceneRaster.snap(l)
  // Everything hangs from the line itself, so nothing shows above it
  g.save();g.lineCap='round';g.lineJoin='round';g.save();g.beginPath();c.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.lineTo(r,q.surface.path.reduce((m,p)=>max(m,p[1]),-1e9)+190);g.lineTo(l,c[c.length-1][1]+190);g.closePath();g.clip()
  for(let x=X;x<r;x+=COL){
   const u=clamp((x+COL/2-l)/(r-l)),y=min(Climb.at(q.surface,x),Climb.at(q.surface,x+COL))-4,h=56+26*sin(u*8+t*1.1+q.i)+14*sin(u*19-t*1.7),end=ease(min(u,1-u)*5+.12)
   // Night kept behind it, so it reads against cloud and snow
   g.globalCompositeOperation='source-over';g.globalAlpha=al*end*.62;g.drawImage(strip('16,10,46'),x,y,COL,h*1.15)
   g.globalCompositeOperation='lighter';g.globalAlpha=al*end*(.6+.22*sin(u*15+t*2.2));g.drawImage(strip(rgb),x,y,COL,h);g.globalAlpha=al*end*.4;g.drawImage(strip(two),x,y+3,COL,h*1.7)
  }
  g.restore();g.globalCompositeOperation='lighter'
  g.lineCap='round';for(const [w,s,k] of [[9,`rgb(${rgb})`,.24],]){g.globalAlpha=al*k;g.strokeStyle=s;g.lineWidth=w;g.beginPath();c.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()}
  // Which way it runs, if it runs
  if(q.run){g.strokeStyle='#fff';g.lineWidth=2;for(let k=0;k<3;k++){const u=((k/3+t*q.run/(r-l))%1+1)%1,x=mix(l+14,r-14,u),y=Climb.at(q.surface,x)+10,d=q.run>0?1:-1;g.globalAlpha=al*.6*sin(u*PI);g.beginPath();g.moveTo(x-d*5,y-4);g.lineTo(x,y);g.lineTo(x-d*5,y+4);g.stroke()}}
  g.restore();g.globalAlpha=1
  edge(g,q.surface,a,{al,loose:!!q.on})
  if(q.curl)curl(g,q,al,t,calm)
  if(q.amp>50){
   // Catch the tops of the two long waves in sunlight. Sample the real
   // surface, including the dip beneath the climber, even in calm mode.
   g.save();g.globalCompositeOperation='lighter'
   for(const [x,y] of c){
    const power=ease(((q.y-y)/q.amp-.4)/.55)
    if(power)shine(g,x,y,32,'255,196,85',al*power*.38,10)
   }
   g.restore()
  }
  if(q.i===9&&a.returning){
   // The light runs ahead to the landing. It drains underfoot as the
   // second takeoff window closes, leaving the normal step visible.
   const touch=a.on===q.surface?clamp(a.landed/.195):0
   const strength=ease((1110-a.x)/130)*(1-touch*touch)
   g.save();g.globalCompositeOperation='lighter'
   for(let j=0;j<18;j++){
    const x=mix(l+5,r-5,j/17),y=Climb.at(q.surface,x)
    shine(g,x,y,24,'255,133,27',al*strength*.55,12)
    const f=calm?.42:(t*1.4+j*.618)%1
    g.globalAlpha=al*strength*sin(PI*f);g.fillStyle='#ffca61'
    g.fillRect(x-8*f,y-(14+j%4*5)*f,2,3)
   }
   g.restore()
  }
 }
 function curtain(g,c,t){
  const w=c.r-c.l,h=c.b-c.t
  // Folds of light that hang from nothing. They go out toward both sides.
  g.save();const X=SceneRaster.snap(c.l-10)
  for(let x=X;x<c.r+10;x+=COL){
   const u=clamp((x+COL/2-c.l+10)/(w+20)),side=sin(u*PI)**.8,fold=.5+.5*sin(u*17+t*1.3+sin(t*.7+u*5)*2),foot=c.b+7*sin(u*9+t*2.1),tall=h*(.92+.1*sin(u*13-t))
   const put=(rgb,al)=>{g.globalAlpha=al*side;g.drawImage(strip(rgb),0,0,COL,tall)}
   g.save();g.translate(x,foot);g.scale(1,-1);g.globalCompositeOperation='source-over';put('16,10,46',.6);g.globalCompositeOperation='lighter'
   const m=ease((u-.2)/.6);put(AUR[0],(.3+.55*fold)*(1-m));put(AUR[2],(.3+.55*fold)*m);put(AUR[1],.24+.3*(1-fold));g.restore()
  }
  g.globalCompositeOperation='lighter'
  shine(g,c.x,c.b-10,w,'170,255,226',.5,46);shine(g,c.x,(c.t+c.b)/2,w*.8,'120,236,220',.16,h*.6);g.restore();g.globalAlpha=1
 }
 function rock(g,q,i){
  const c=P.cut('ledge'+i,q.r-q.l,[250,82,150,140,140,180,250,330,220,240][i],{round:.36,taper:i===0||i>4?.04:.32,k:60+i,deep:.6});P.lay(g,c,q.l,q.y+1)
 }
 const near=(g,q,a,r)=>grip(g,q.x,q.y,r,a,{aim:a.aim===q,held:a.hold===q||a.line?.a===q,back:q.gone?1-q.gone/2.2:null})
 const DRAW={
  seed(g,q,a,t){
   if(q.gone)return near(g,q,a,36)
   const b=.85+.15*sin(t*3+q.i);g.save();g.translate(q.x,q.y);g.globalCompositeOperation='lighter';shine(g,0,0,74,'255,190,90',.7*b);g.globalCompositeOperation='source-over'
   g.strokeStyle='#fff2d0';g.lineWidth=1.1;for(let i=0;i<9;i++){const k=-PI/2+(i-4)*.26+sin(t*1.7+i)*.04;g.globalAlpha=.85;g.beginPath();g.moveTo(0,-9);g.quadraticCurveTo(cos(k)*14,-9+sin(k)*18,cos(k)*30,-9+sin(k)*31);g.stroke();g.fillStyle='#fffbe8';g.fillRect(cos(k)*30-1.2,-9+sin(k)*31-1.2,2.4,2.4)}
   g.globalAlpha=1;g.fillStyle='#141031';g.beginPath();g.ellipse(0,1,10,13,0,0,TAU);g.fill();g.fillStyle='#ffb648';g.beginPath();g.ellipse(0,1,8,11,0,0,TAU);g.fill();g.fillStyle='#fff3c4';g.beginPath();g.ellipse(-1,0,4.4,7,0,0,TAU);g.fill();g.restore();near(g,q,a,36)
  },
  rune(g,q,a,t){
   const b=a.clock/Crown.BEAT,on=.6+.4*max(0,1-(b%1)*2.4);P.limb(g,q.root[0],q.root[1]+(q.hub?0:20),q.x,q.y+(q.hub?0:16),q.hub?42:52,q.hub?0:-1)
   if(q.hub){const s=P.cut('hub',92,92,{round:.5,taper:0,k:12,top:0,grass:null});if(s)P.lay(g,s,q.hub[0]-46,q.hub[1]-46)}
   const f=P.cut('fist',84,80,{round:.46,taper:.1,k:5,top:0,grass:null});if(f)P.lay(g,f,q.x-42,q.y-40)
   g.save();g.translate(q.x,q.y);g.lineCap=g.lineJoin='round'
   for(const [w,c,al] of [[8,'#141031',.8],[4,'#ffb65c',on],[1.6,'#fff3d0',on]]){g.globalAlpha=al;g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(-15,8);g.quadraticCurveTo(-7,-3,0,7);g.quadraticCurveTo(7,17,15,5);g.moveTo(5,-7);g.arc(0,-7,5,0,TAU);g.stroke()}
   g.globalCompositeOperation='lighter';shine(g,0,2,62,'255,170,80',.6*on);g.restore();near(g,q,a,52)
  },
  star(g,q,a,t){if(q.gone)return near(g,q,a,30);star(g,q.x,q.y+(a.hold===q?0:sin(t*2+q.i)*2),14+(a.aim===q?4:0)+sin(t*5+q.i)*1.4,t);near(g,q,a,30)},
  ice(g,q,a,t){
   const h=['#164a78','#3aa0d8','#a6ecff','#f4ffff'],on=a.line?.a===q||a.aim===q;g.save();g.globalCompositeOperation='lighter';shine(g,q.x,q.y,on?96:66,'120,210,255',on?.8:.45);g.restore()
   for(let i=0;i<6;i++)needle(g,q.x,q.y-2,i/6*TAU+.3,15+10*seed(i+q.i),11,h,1);facet(g,[[q.x-9,q.y-6],[q.x+2,q.y-11],[q.x+10,q.y],[q.x+1,q.y+9],[q.x-9,q.y+5]],h[3],.9);near(g,q,a,34)
  }
 }
 function landscape(g,s,v,a,cam){
  P.load()
  const [x,w]=P.view(v),t=a.clock,C=Crown,deep=clamp(cam/6360)
  g.save();g.beginPath();g.rect(x,0,w,540);g.clip();g.imageSmoothingEnabled=true
  sky(g,x,w,cam,a,t,s.calm);cloud(g,mix(500,340,deep),.12,.8,t);P.mist(g,x,w,mix(520,410,deep),140,dawn>.5?'255,200,170':'170,150,226',.2,t,0)
  cloud(g,mix(590,400,deep),.4,.85,t*1.4)
  g.save();g.translate(0,-cam);P.cliff(g,40,-1,cam,1);P.cliff(g,1880,1,cam,2)
  const on=(y,h=300)=>y>cam-h&&y<cam+640
  for(const c of C.curtains)if(c.b>cam-60&&c.t<cam+600){curtain(g,c,t);lane(g,c.x,c.b-20,c.x,mix(c.t,c.b,.24),a)}
  C.ledges.forEach((q,i)=>{if(on(q.y,340)){rock(g,q,i);edge(g,q,a)}})
  for(const q of C.things)if(q.kind==='rune'&&on(q.y,460))DRAW.rune(g,q,a,t)
  for(const q of C.ribbons)if(on(q.y,160))ribbon(g,q,a,t,s.calm)
  for(const q of C.things)if(q.kind!=='rune'&&on(q.y,80))DRAW[q.kind](g,q,a,t)
  // As far as the sun has got. Nothing holds behind this.
  if(a.going>1&&!a.arrived){g.save();g.globalCompositeOperation='lighter';shine(g,a.edge,cam+270,210,'255,150,70',.5,420);shine(g,a.edge,cam+270,60,SIGN.hot,.8,380);g.globalAlpha=.8;g.fillStyle=SIGN.harm;for(let y=0;y<540;y+=9)g.fillRect(a.edge+sin(y*.05+t*7)*4+sin(y*.017-t*4)*5,cam+y,2.4,9);g.restore()}
  for(const c of C.lamps)if(on(c.y,60))P.camp(g,c,C.camps.indexOf(c)<=a.rest,t,C.surface,'#d8c6d0')
  if(on(610)){const x=60,y=C.surface(120,560,660);g.save();g.translate(124,y??610);g.strokeStyle='#141031';g.lineWidth=5;g.beginPath();g.moveTo(0,4);g.lineTo(0,-86);g.stroke();g.strokeStyle='#e8d6c8';g.lineWidth=2.4;g.stroke();const f=k=>sin(t*3.2-k*3)*4*k;g.fillStyle='#ff7a5c';g.strokeStyle='#141031';g.lineWidth=2;g.beginPath();g.moveTo(0,-85);for(let i=0;i<=8;i++)g.lineTo(i*5.4,-85+f(i/8));for(let i=8;i>=0;i--)g.lineTo(i*5.4,-60+f(i/8)-i*.6);g.closePath();g.fill();g.stroke();g.restore()}
  g.restore();g.restore();g.globalAlpha=1
 }
 function actors(g,s,v,a,cam){
  const C=Crown,t=a.clock
  if(a.line){const h=WindwardClimber.hand(a),p=a.line.a;g.save();for(const [w,c] of [[3.6,'#141031'],[1.6,'#ffe2b0']]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(p.x,p.y);g.lineTo(h.x,h.y);g.stroke()}g.restore()}
  if(a.beam){g.save();g.globalCompositeOperation='lighter';g.lineCap='round';const [p,q]=a.beam.path;for(const [w,c,al] of [[30,'#ffd98a',.14],[9,'#fff0b8',.36],[2.4,'#ffffff',.9]]){g.globalAlpha=al;g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(...p);g.lineTo(...q);g.stroke()}g.globalAlpha=.9;g.lineWidth=2;g.beginPath();g.arc(q[0],q[1],(a.beam.aim?16:10)+2*sin(t*9),0,TAU);g.stroke();g.restore()}
  P.climber(g,s,a,C.surface,{streak:'#ffe0c0',light:dawn>.6?'120,96,70':'96,92,112'});P.loose(g)
  g.save();g.translate(0,cam);const [x,w]=P.view(v),low=clamp((cam-5800)/560);if(low)cloud(g,mix(560,430,low),1.2,.92,t*2)
  // Light all over everything, once
  if(dawn>.45){const u=ease((dawn-.45)/.55);g.globalCompositeOperation='soft-light';g.globalAlpha=.42*u;const q=g.createRadialGradient(x+w*.34,220,20,x+w*.34,220,w*.8);q.addColorStop(0,'#fff0b0');q.addColorStop(1,'#ff9a70');g.fillStyle=q;g.fillRect(x,0,w,540);g.globalCompositeOperation='source-over';g.globalAlpha=1}
  P.glass(g,x,w,'18,10,40',.46*(1-.7*clamp((dawn-.5)*2)),'#fff0d0');g.restore()
 }
 return {get interest(){return interest},begin(){P.begin();dawn=0;voyage=interest=null},advance,landscape,actors,drop(){heap=null;P.drop()},ready:P.ready}
})()
