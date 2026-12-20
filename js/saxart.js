/* Cedar FM • the lodge tenor. Brass is drawn by sweeping lit cross sections
   around the bore. The two positions of the keys share one set of artwork. */
;window.CedarSax=(()=>{
 'use strict'
 const {sin,cos,abs,sqrt,PI,round,min,max,exp}=Math
 const W=720,H=330,pearlRadius=12
 // Lay the tenor diagonally so the crook can reach behind the body.
 const slope=.215,tilt=Math.atan(slope),bowRadius=47.5
 const axis=x=>147+(x-170)*slope
 const throat=x=>axis(x)-2*bowRadius/cos(tilt)
 const keys=[170,218,266,314,376,424,472,520].map(x=>({x,y:round(axis(x))}))
 const palette=s=>s.split(' ').map(k=>parseInt(k,16))
 const gold=palette('190e19 31141c 4c221d 692e1c 884018 a7541a c07020 d88b26 e9a136 f4b84c fccf63 ffdd7f ffeba2 fff4b9 fffbd7 fffff4')
 const black=palette('110e17 1c1722 28202b 322b33 433643 534453 675a5b 8f7562 b1937d e4b885')
 const shell=palette('564044 755556 926969 b4806e c5957d dcb391 eec99e fad8ae ffe6bc ffedcf fff5db fff9ea fffffa')
 const clamp=n=>max(0,min(1,n))
 const mix=(a,b,t)=>a+(b-a)*t
 const falloff=Float32Array.from({length:256},(_,i)=>exp(-i*i/4096))
 const bell=(x,w)=>falloff[min(255,round(abs(x)*64/w))]
 const at=(p,i)=>p[min(p.length-1,max(0,round(i)))]
 const brass=i=>at(gold,i)
 function canvas(w,h){
  const el=document.createElement('canvas')
  el.width=w;el.height=h
  return el
 }
 let horn,down
 function build(){
  horn=canvas(W,H)
  const ctx=horn.getContext('2d')
  const img=ctx.createImageData(W,H),data=img.data
  let seed=511
  function grain(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296-.5}
  function dot(x,y,c){
   const i=(round(x)+W*round(y))*4
   data[i]=c>>16;data[i+1]=c>>8&255;data[i+2]=c&255;data[i+3]=255
  }
  function shade(x,y,t){
   const i=(round(x)+W*round(y))*4
   data[i]*=1-t;data[i+1]*=1-1.1*t;data[i+2]=mix(data[i+2],20,t)
  }
  function disc(x,y,w,h,c,a=0){
   const cs=cos(a),sn=sin(a),r=max(w,h)
   for(let j=round(y-r);j<=y+r;j++)for(let i=round(x-r);i<=x+r;i++){
    const u=((i-x)*cs+(j-y)*sn)/w,v=((j-y)*cs-(i-x)*sn)/h,d=u*u+v*v
    if(d<=1){
     if(c<0)shade(i,j,-c)
     else dot(i,j,typeof c==='function'?c(u,v,sqrt(d),i,j):c)
    }
   }
  }
  function stroke(x,y,X,Y,width,c){
   const dx=X-x,dy=Y-y,d=dx*dx+dy*dy
   if(width<=1){
    const n=max(1,Math.ceil(sqrt(d)*1.5))
    for(let j=0;j<=n;j++)dot(x+dx*j/n,y+dy*j/n,c)
    return
   }
   const r=width*.5,endX=max(x,X)+r,endY=max(y,Y)+r
   for(let j=round(min(y,Y)-r);j<=endY;j++){
    for(let i=round(min(x,X)-r);i<=endX;i++){
     const k=d?clamp(((i-x)*dx+(j-y)*dy)/d):0
     const u=i-x-k*dx,v=j-y-k*dy
     if(u*u+v*v<=r*r)dot(i,j,c)
    }
   }
  }
  function line(p,c,width=1){
   for(let i=2;i<p.length;i+=2)stroke(p[i-2],p[i-1],p[i],p[i+1],width,c)
  }
  function rod(p,w=6,dim=0){
   const pass=(x,y,b,c)=>line(p.map((v,i)=>v+((i&1)?y:x)),brass(c),b)
   pass(.8,1.4,w+1,1);pass(0,0,w+1,1)
   pass(0,0,w-1,4-dim);pass(-.25,-.45,max(1,w-3),8-dim)
   pass(-.6,-w*.22,w>8?2:1,11.4-dim)
  }
  function rivet(x,y,r=4,slot=false){
   disc(x+.7,y+1,r+1,r+1,gold[0])
   disc(x,y,r,r,(u,v,d)=>brass(d>.9?2:7-u*2-v*4+6*bell(u+.3,.35)*bell(v+.4,.26)-4*bell(v-.35,.2)))
   if(slot)stroke(x-r*.53,y+r*.33,x+r*.53,y-r*.33,1.4,gold[1])
  }
  // Each section gives the centre, angle of its normal, radius and light.
  function sweep(n,section,material){
   for(let j=0;j<=n;j++){
    const [x,y,a,r,level=0]=section(j/n),nx=cos(a),ny=sin(a)
    for(let i=-r;i<=r;i+=.71){
     const X=x+i*nx,Y=y+i*ny
     dot(X,Y,material(i/r,X,Y,level,j/n,r))
    }
   }
  }
  // Brass reflects the window and table as long, broken ribbons of light.
  const sheen=Float32Array.from({length:481},(_,i)=>{
   const v=i/200-1.2
   return 5.8+3.2*bell(v+.44,.32)+4.5*bell(v+.59,.092)+2*bell(v+.59,.026)
    -4.6*bell(v+.835,.091)+4.2*bell(v+.915,.04)+2.2*bell(v+.18,.12)
    -3.6*bell(v-.33,.25)-2*bell(v-.22,.039)+2.65*bell(v-.66,.14)
    -3.4*bell(v-.82,.073)+3.9*bell(v-.913,.044)-1.9*bell(v+.988,.025)
  })
  const ripple=Float32Array.from({length:W},(_,x)=>.012*sin(.033*x)+.009*sin(.08*x))
  const grainLine=Float32Array.from({length:W},(_,x)=>.5*sin(x*.09)+.44*sin(x*.146))
  function lacquer(u,x,y,l,t,r){
   if((1-abs(u))*r<1.4)return gold[0]
   const v=u+ripple[round(x)],key=l+grain()*1.12+grainLine[round(x+y*.08)]
   return brass(sheen[round(v*200+240)]+key)
  }
  function bend(p,q,r,s,t){
   const a=1-t
   const calc=i=>p[i]*a*a*a+3*q[i]*t*a*a+3*r[i]*t*t*a+s[i]*t*t*t
   const slope=i=>(q[i]-p[i])*a*a+2*(r[i]-q[i])*t*a+(s[i]-r[i])*t*t
   return [calc(0),calc(1),Math.atan2(slope(1),slope(0))+PI/2]
  }
  function collar(x,y,a,r,w=10){
   const nx=cos(a),ny=sin(a)
   sweep(w*4,t=>{
    const d=w*(t-.5)
    return [x+d*nx,y+d*ny,a+PI/2,r+1.4*sin(t*PI),1.3]
   },(u,X,Y,l,t,R)=>{
    const d=min(t,1-t)*w
    if(d<1)return gold[0]
    return lacquer(u,X,Y,d<2.6?2.9:d<4?-.9:1,t,R)
   })
  }
  function neck(){
   // From the reed tip along the mouthpiece, with the table on the +v side.
   const a=tilt-PI/2+.045,nx=cos(a),ny=sin(a)
   const p=(u,v=0)=>[37+nx*u-ny*v,276+ny*u+nx*v]
   // The shallow dip after the cork rises into a single rounded arch.
   // Match the tangents at the join, the cork and the receiver.
   const join=[48,137]
   sweep(320,t=>{
    const path=t<.6?bend(p(75),p(108),[36,157],join,t/.6):
     bend(join,[60,117],[80,axis(80)],[98,axis(98)],(t-.6)/.4)
    return [...path,6.8+5.2*t,.9*sin(11*t)+.55]
   },lacquer)
   // Cork, ebonite shank and sloping beak with a flat cane reed.
   sweep(55,t=>[...p(63+14*t),a+PI/2,8],(u,x,y)=>
    abs(u)>.86?gold[1]:at(shell,3.6-2*u+grain()*2-.8*sin(y*3)))
   collar(...p(77),a,7.2,4)
   const table=u=>5.5+.17*u
   sweep(220,t=>{
    const u=t*65,r=u<43?2+9.5*clamp(u/23):9+2.5*bell(u-43,4)
    return [...p(u,u<43?table(u)-r:0),a+PI/2,r]
   },(u,x,y,l,t,r)=>{
    if((1-abs(u))*r<1.05||t>.98)return black[0]
    return at(black,1.55+grain()*.6+3.1*bell(u+.44,.28)+3.5*bell(u+.57,.075)+
     2.3*bell(u-.66,.1)+1.5*bell(t-.68,.027)+bell(t-.92,.028))
   })
   const reed=[...p(0,table(0)),...p(43,table(43))]
   line(reed,gold[0],3);line(reed,shell[6],1.6)
   for(const n of [24,37]){
    const v=table(n)
    collar(...p(n,v-11.5),a,12,5)
    rod([...p(n,v),...p(n,v+6)],3)
    rod([...p(n-3,v+6),...p(n+3,v+6)],4)
   }
   rod([...p(24,-7),...p(37,-7)],3)
   rod([...p(24,8),...p(37,8)],3)
   // The octave lever rides above the tube and forks around the tenon.
   rod([43,178,37,167,32,154,31,143,34,131,43,121,53,114,65,110,80,110,95,116],4)
   rod([44,121,54,121,67,126,78,133,88,145,91,149,99,146],4)
   rod([36,164,45,161],4)
   rod([43,174,46,181],6,1)
   rivet(45,121,5,true);rivet(36,164,3)
  }
  function body(){
   // The conical bore continues through the bow into the bell branch.
   const a=tilt,end=602
   sweep(1000,t=>{
    const x=94+(end-94)*t
    return [x,axis(x),PI/2+a,12+15*t,.55*sin(t*29)-1.2*bell(x-end,9)]
   },lacquer)
   const cx=end+bowRadius*sin(a),cy=axis(end)-bowRadius*cos(a)
   sweep(680,t=>{
    const b=PI/2+a-t*PI
    return [cx+bowRadius*cos(b),cy+bowRadius*sin(b),b,27+5*t,1.4*sin(21*t)-1.9*bell(t-.35,.11)+1.6*bell(t-.84,.09)]
   },(u,x,y,l,t,r)=>{
    if((1-abs(u))*r<1.6)return gold[0]
    const v=round(u*200+240),f=clamp((t-.19)*1.65)
    const a=mix(sheen[v],sheen[480-v],f)
    const k=grain()+l+2.2*bell(x-678,.9)-2.8*bell(x-670,6)+2.9*bell(x-682,4)
    return brass(a+k)
   })
   const ex=cx+bowRadius*sin(a)
   sweep(265,t=>{
    const x=509+(ex-509)*t
    return [x,throat(x),PI/2+a,35-3*t,-.9*bell(x-530,22)]
   },lacquer)
   collar(98,axis(98),a,13,9);collar(111,axis(111),a,13,16)
   rod([100,125,103,113,110,114],5)
   rivet(105,113,4,true)
   collar(601,axis(601),a,28,14);collar(620,throat(620),a,33,14)
  }
  function flare(){
   // Cross section of the expanding throat, including grazing window light
   const cx=396,cy=throat(cx)-20,a=Math.atan(slope+60/116)
   sweep(578,t=>{
    const x=cx+116*t
    return [x,throat(x)-20*(1-t)**3,PI/2+Math.atan(slope+60/116*(1-t)**2),35+34*(1-t)**3,1.4*sin(7*t)]
   },(u,x,y,l,t,r)=>{
    const v=u+.036*sin(t*4-u*2)*(1-t)*(1-u*u)
    const k=l+3.6*bell(x-454+u*16,9)-1.4*bell(x-461+u*16,2)+1.9*bell(x-496-u*6,6)
    return lacquer(v,x,y,k,t,r)
   })
   // Rolled rim with a warmer reflected floor inside the bell
   disc(cx+1,cy+1,39,72,gold[0],a)
   disc(cx,cy,38.4,71,(u,v,d)=>{
    const k=sin(Math.atan2(v,u)*4-1)*2
    return brass(7.2-u*1.7-v*.85+k+4*bell(d-.966,.018)+grain())
   },a)
   disc(cx,cy,33,65,gold[1],a)
   disc(cx,cy,31.5,63.5,(u,v,d)=>{
    const X=u-.37,Y=v-.055
    const f=sqrt(X*X+Y*Y),b=Math.atan2(Y,X)
    const ring=1.3+4.6*bell(f-1.18,.29)+1.27*f-1.8*bell(f,.62)
    return brass(ring+2*bell(d-.96,.032)+.9*bell(b-2.2,.35)-1.8*bell(b+2.5,.6)
     +(1.8*bell(b-2.58,.16)+.4*sin(b*8)+2*bell(b-2.44,.039))*d+grain()*.9)
   },a)
  }
  function engraving(){
   // Chased fir boughs and a north star between single-line scrolls
   const cx=470,cy=throat(cx)-3
   function chase(p,l=3,w=1.25){
    line(p.map((v,i)=>i&1?v+1:v),gold[l+7],w)
    line(p,gold[l],w)
   }
   const mark=(x,y,r)=>{
    for(let i=0;i<4;i++){
     const a=i*PI/2+.12,b=a+PI/4,c=a-PI/4
     const point=(t,d)=>[x+cos(t)*d,y+sin(t)*d]
     chase([...point(b,r*.29),...point(a,r),...point(c,r*.29)])
    }
   }
   mark(cx,cy,11);mark(cx-21,cy,3);mark(cx+20,cy+2,3)
   for(const s of [-1,1]){
    const twig=p=>{
     const q=[]
     for(let j=0;j<p.length;j+=2)q.push(cx+p[j]*s*.74,cy+p[j+1]+s*p[j]*.16)
     chase(q,3)
    }
    twig([0,25,8,23,24,12,30,10,34,11,35,15,33,17,31,16])
    for(let j=0;j<4;j++){
     const x=7+j*5,y=24-j*3.5
     twig([x+1,y,x+5,y-10,x,y-3,x,y])
     twig([x+1,y,x+7,y+1,x+12,y-2,x+4,y-3])
    }
    twig([0,-21,8,-20,18,-12,25,-10,27,-12,27,-15,24,-16])
    twig([2,-17,10,-14,14,-8,19,-6])
    twig([3,3,8,7,12,7,14,3,14,-2])
   }
   mark(cx-2,cy+27,3)
  }
  function cup(x,y,r){
   disc(x+4,y+6,r+2,r+1,-.71)
   disc(x+1,y+3,r+1,r+.5,gold[0])
   disc(x,y,r,r*.98,(u,v,d)=>{
    const k=sin(Math.atan2(v,u)*3+1)
    if(d>.9)return brass(3+4*k)
    if(d>.77)return brass(7-v*4+k*3+3.4*bell(d-.83,.032))
    if(d>.64)return brass(3.6+2*k)
    return brass(6-u*3+v*5+grain()*.7-2*bell(v-.24,.22))
   })
   rivet(x,y,r*.39)
  }
  function spatula(x,y,w,h,a){
   disc(x+1,y+2,w+1,h+1,gold[0],a)
   disc(x,y,w,h,(u,v,d)=>{
    if(d>.88)return brass(4-v*5)
    return brass(8-u*3-v*2+4*bell(v+.5,.15)-3*bell(v-.46,.3))
   },a)
  }
  function frame(){
   // Bow skid and bell-to-body brace
   rod([609,266,630,265,650,257,666,245,679,227,686,208,687,190,683,170,675,153],6,2)
   for(const [x,y] of [[626,262],[675,227],[680,170]])rivet(x,y,3.6,true)
   rod([461,147,490,153],7)
   rod([478,150,466,152,457,163,457,174,466,184,478,185,488,178,490,166,486,157,478,150],6)
   rod([473,180,469,195],9)
   rivet(471,185,5,true)
   // Low B and B-flat share a hinge and a scalloped guard.
   rod([327,173,337,143,351,139,515,174,548,177,575,170,586,151],5,1)
   rod([345,172,351,147,510,181,552,184,610,163],4)
   for(const x of [353,404,496,519])rivet(x,axis(x)-47,3,true)
   for(const [x,y,r] of [[534,129,21],[589,141,22],[640,170,16]]){
    cup(x,y,r)
    rod([x-9,y+r+6,x-4,y+17,x,y],7,1)
    rod([x-r-3,y-5,x-12,y-6,x-5,y-1,x+6,y+2,x+14,y,x+r+3,y+4],6)
    rod([x-r+4,y-16,x-8,y-8,x,y,x+11,y-5,x+r,y-9],4)
    disc(x+1,y+1,8,8,gold[0])
    disc(x,y,7,7,(u,v,d)=>brass(d<.67?2:9-v*5))
    disc(x,y,4,4,0x942f25)
    rivet(x-1,y-1,2.6,true)
   }
   rod([508,140,510,122,518,110,531,104,548,107,558,116,568,120,586,116,602,119,612,130,615,146,609,159],6)
   rod([558,116,563,106,569,104,575,117],5)
   rod([504,149,546,158,586,167,623,183,631,193,641,194,654,187,659,171,653,156,640,150,627,155,620,166,618,180],6)
   for(const [x,y] of [[508,140],[569,104],[609,159],[505,149],[547,158],[587,167],[622,183],[657,173]])rivet(x,y,4,true)
   cup(564,231,17)
   rod([546,200,558,211,564,231],6)
   rod([545,238,552,226,565,226,576,231,581,244],5)
   rivet(565,226,5,true)
   // Palm levers fan out toward the crook
   for(const [x,y] of [[164,97],[199,100],[234,109]]){
    rod([x+12,axis(x),x+12,y+23,x-2,y+10,x,y],6)
    rod([x+24,axis(x),x+23,y+26,x+12,y+21,x-2,y],4,1)
    rivet(x+12,y+22,4,true)
    spatula(x,y,14,7,.47)
   }
   rod([137,132,142,112,242,133,260,151],4,1)
   rivet(142,112,4,true)
   cup(132,139,10)
   rod([130,141,125,153,143,159,149,148],4)
   // Left-hand low-key table, roller and thumb hook
   rod([312,167,308,149,297,141,284,135],6)
   rod([326,165,324,152,313,144],6)
   spatula(283,135,14,8,-.06)
   spatula(311,141,12,7,.38)
   rod([282,145,309,151],4,2)
   rod([341,194,339,204,342,211,351,215,363,213,369,207],8,1)
   spatula(362,211,15,7,-.22)
   // Right-hand auxiliary axle, cups and side levers
   rod([144,156,160,164,306,198,326,190],5,1)
   rod([359,208,383,221,540,258,562,256,574,245],6)
   rod([391,215,549,253,562,249],4,1)
   for(const x of [194,241,289,351,401,449,498,542]){
    const y=axis(x)+6+(x-190)*.025
    cup(x,y,9+(x-190)*.012)
    rod([x-1,y-8,x+1,y+6,x+5,y+12],4)
    rivet(x+4,y+11,3.2,true)
   }
   for(const x of [207,246,284]){
    const y=axis(x)+22
    rod([x-8,y-15,x-10,y-6,x-6,y+2],4,1)
    spatula(x,y+4,12,6,.04)
   }
   for(const x of [387,450,510,542])rivet(x,222+(x-387)*.235,4,true)
  }
  function stack(){
   // Main steel axles and their bearing posts
   const rail=x=>axis(x)-21-.026*(x-170)
   for(const x of [157,194,242,290,338,353,400,448,496,543]){
    rod([x,rail(x)-4,x-2,rail(x)+11],7)
   }
   for(const [l,r] of [[157,338],[353,542]]){
    rod([l,rail(l)+6,r,rail(r)+6],5,2)
    rod([l,rail(l),r,rail(r)],7)
   }
   for(const x of [157,194,242,290,338,353,400,448,496,543])rivet(x,rail(x),4,true)
   for(const {x,y} of keys){
    rod([x-8,rail(x),x-6,y-13,x,y],7)
    cup(x,y,16.5+(x-170)/100)
    disc(x,y,pearlRadius+1.4,pearlRadius+1,gold[1])
   }
  }
  function pearl({x,y},held){
   const X=x+(held?1:0),Y=y+(held?2:-1),r=pearlRadius+(held?-.5:.5)
   disc(X,Y+1,r+.5,r,gold[1])
   disc(X,Y,r,r*.95,(u,v,d)=>{
    const q=sin(u*2.6+v*2.2)+.55*sin(v*7-u*2)
    const v0=held?-v:v
    const c=at(shell,8.7-1.6*v0-.9*u-2*d*d-3.4*bell(d-.985,.08)+q*.75+grain()*.9+
     3*bell(u+.42,.27)*bell(v+.48,.2)+(held?-1.4:0))
    return c+min(255-(c&255),round(14*bell(v+u*.3-.07,.26)))
   })
   if(!held){
    disc(X-6,Y-7,3,1.6,shell[12],-.46)
    dot(X-3,Y-9,shell[12]);dot(X-8,Y-4,shell[12])
   }else{
    disc(X+4,Y+7,4,1.8,shell[12],-.46)
    for(let j=0;j<=38;j++){
     const a=3.4+j*.044
     dot(x+14*cos(a),y+13*sin(a),brass(10+3*sin(j*.125)))
    }
    disc(X-5,Y-5,2,1,shell[10],-.46)
    dot(X+9,Y+5,shell[12])
   }
  }
  function finish(){
   // Scratches, tarnish in the recesses and low, blue window reflections
   const bands=Float32Array.from({length:W},(_,x)=>sin(x*.082)*.2+.33*sin(x*.167)+.12*sin(x*1.6))
   const silver=Float32Array.from({length:W},(_,x)=>bell(x-488,22)+bell(x-106,17)+bell(x-666,14)+bell(x-327,10))
   for(let y=2;y<280;y++)for(let x=1;x<W;x++){
    const i=(x+y*W)*4
    if(!data[i+3])continue
    const n=grain(),s=grain(),a=clamp(data[i]/195)
    const v=round(x-y*.038)
    const cool=silver[v]+max(0,-bands[v])
    const light=grain()*9+3*bands[v]+(n>.465?s*48:0)
    const k=light*a-14*cool
    const hot=data[i]>250?1:0
    data[i]+=k+hot*12
    data[i+1]+=light*a+a*a*bands[v]*16-hot*3
    data[i+2]+=light*a+14*cool*a+hot*5
   }
  }
  neck();body();flare();engraving();frame();stack();finish()
  const rest=data.slice()
  for(const k of keys)pearl(k,false)
  ctx.putImageData(img,0,0)
  down=canvas(42,42*keys.length)
  data.set(rest)
  for(const k of keys)pearl(k,true)
  const held=down.getContext('2d')
  keys.forEach(({x,y},i)=>held.putImageData(img,21-x,21+i*42-y,x-21,y-21,42,42))
 }
 function draw(g,active=-1,breath=0){
  if(!horn)build()
  g.drawImage(horn,0,0)
  if(keys[active]){
   const {x,y}=keys[active]
   g.drawImage(down,0,42*active,42,42,x-21,y-21,42,42)
   if(breath>0){
    g.save()
    g.globalAlpha*=clamp(breath)
    g.fillStyle='#ffffdb'
    const u=x+4+round(clamp(breath)*3),v=y+9-round(clamp(breath)*2)
    g.fillRect(u-3,v,7,1);g.fillRect(u,v-2,1,5)
    g.fillRect(x-11,y-14,4,1)
    g.restore()
   }
  }
 }
 return {draw,keys,pearlRadius}
})()
