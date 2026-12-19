/* Cedar FM • the lodge tenor. Brass is drawn by sweeping lit cross sections
   around the bore. The two positions of the keys share one set of artwork. */
;window.CedarSax=(()=>{
 'use strict'
 const {sin,cos,abs,sqrt,PI,round,min,max,exp}=Math
 const W=720,H=330
 const axis=x=>202+(x-170)/12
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
   // The ebonite mouthpiece, two-screw ligature and curved octave vent
   const a=.42,nx=cos(a),ny=sin(a)
   const p=(u,v=0)=>[12+nx*u-ny*v,55+ny*u+nx*v]
   sweep(390,t=>{
    const j=[99,145]
    const path=t<.5?bend(p(89),[126,106],[115,122],j,t*2):
     bend(j,[75,179],[87,195],[136,199],t*2-1)
    return [...path,10+5*t,-1.6*sin(12*t)]
   },lacquer)
   sweep(225,t=>[...p(t*92),PI/2+a,t<.29?5+34*t:15-.85*sin(7*t)],(u,x,y,l,t,r)=>{
    if((1-abs(u))*r<1.15)return gold[0]
    if(t>.8)return brass(5.4+grain()*2-u*3-sin(x*3)*.8)
    if(t<.65&&u>.76)return brass(8+grain()-u)
    return at(black,1.35+grain()*.65+4*bell(u+.48,.22)+3*bell(u+.53,.06)+2*bell(u-.58,.12))
   })
   collar(...p(71),a,14.7,6)
   collar(...p(33),a,15.4,7);collar(...p(53),a,15.4,7)
   for(const n of [33,53]){
    rod([...p(n,13),...p(n,21)],5)
    rod([...p(n-5,21),...p(n+4,21)],6)
   }
   rod([...p(33,7),...p(53,7)],4)
   rod([...p(33,-9),...p(53,-9)],4)
   rivet(...p(33,-1),3);rivet(...p(53,-1),3)
   collar(...p(92),a+.1,12.8,7)
   rod([106,138,120,139,118,150,111,168,117,173,147,176,156,186],5)
   rod([102,156,117,166,131,165],6)
   rod([123,127,125,133,122,138],7)
   rivet(123,127,6,true);rivet(118,142,4);rivet(113,167,5,true)
   rivet(129,165,4);rod([135,164,135,174],5)
   collar(93,170,1.75,14.5,6)
  }
  function body(){
   const a=Math.atan(1/12)
   // The lower bow doubles back toward the upper stack of the horn
   sweep(875,t=>{
    const x=130+456*t
    return [x,axis(x),PI/2+a,16+19*t,.55*sin(t*29)-1.2*bell(x-581,9)]
   },lacquer)
   const cx=586+65*sin(a),cy=axis(586)-65*cos(a)
   sweep(680,t=>{
    const b=PI/2+a-t*PI
    return [cx+65*cos(b),cy+65*sin(b),b,35+5*t,1.4*sin(21*t)-1.9*bell(t-.35,.11)+1.6*bell(t-.84,.09)]
   },(u,x,y,l,t,r)=>{
    if((1-abs(u))*r<1.6)return gold[0]
    const v=round(u*200+240),f=clamp((t-.19)*1.65)
    const a=mix(sheen[v],sheen[480-v],f)
    const k=grain()+l+2.2*bell(x-678,.9)-2.8*bell(x-670,6)+2.9*bell(x-682,4)
    return brass(a+k)
   })
   const ex=cx+65*sin(a),ey=cy-65*cos(a)
   sweep(265,t=>{
    const x=477+(ex-477)*t
    return [x,ey+(x-ex)/12,PI/2+a,42-2*t,-.9*bell(x-530,22)]
   },lacquer)
   collar(138,axis(138),a,18,16);collar(149,axis(149),a,17,6)
   collar(579,axis(579),a,36,13);collar(596,ey,a,42,13)
   collar(590,axis(590),a,36,6)
  }
  function flare(){
   // Cross section of the expanding throat, including grazing window light
   sweep(578,t=>{
    const x=354+124*t
    return [x,76+20.9*t+82*t*(1-t)**3,PI/2+.083+.615*(1-t)**3,42+42*(1-t)**3,1.4*sin(7*t)]
   },(u,x,y,l,t,r)=>{
    const v=u+.036*sin(t*4-u*2)*(1-t)*(1-u*u)
    const k=l+3.6*bell(x-419+u*16,9)-1.4*bell(x-426+u*16,2)+1.9*bell(x-463-u*6,6)
    return lacquer(v,x,y,k,t,r)
   })
   // Rolled rim with a warmer reflected floor inside the bell
   const cx=354,cy=76,a=.698
   disc(cx+1,cy+1,49,88,gold[0],a)
   disc(cx,cy,48.4,87,(u,v,d)=>{
    const k=sin(Math.atan2(v,u)*4-1)*2
    return brass(7.2-u*1.7-v*.85+k+4*bell(d-.966,.018)+grain())
   },a)
   disc(cx,cy,43.5,81.5,gold[1],a)
   disc(cx,cy,42,80,(u,v,d)=>{
    const X=u-.37,Y=v-.055
    const f=sqrt(X*X+Y*Y),b=Math.atan2(Y,X)
    const ring=1.3+4.6*bell(f-1.18,.29)+1.27*f-1.8*bell(f,.62)
    return brass(ring+2*bell(d-.96,.032)+.9*bell(b-2.2,.35)-1.8*bell(b+2.5,.6)
     +(1.8*bell(b-2.58,.16)+.4*sin(b*8)+2*bell(b-2.44,.039))*d+grain()*.9)
   },a)
  }
  function engraving(){
   // Chased fir boughs and a north star between single-line scrolls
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
   mark(437,86,11);mark(416,90,3);mark(456,85,3)
   for(const s of [-1,1]){
    const twig=p=>{
     const q=[]
     for(let j=0;j<p.length;j+=2)q.push(437+p[j]*s*.74,86+p[j+1]+s*p[j]*.12)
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
   mark(435,113,3)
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
  function spatula(x,y,w,h,a,ivory=false){
   disc(x+1,y+2,w+1,h+1,gold[0],a)
   disc(x,y,w,h,(u,v,d)=>{
    if(d>.88)return brass(4-v*5)
    if(ivory&&d<.68)return at(shell,6-u*3-v*3+2*bell(v+.4,.12)+grain())
    return brass(8-u*3-v*2+4*bell(v+.5,.15)-3*bell(v-.46,.3))
   },a)
  }
  function frame(){
   // Bow skid and bell-to-body brace
   rod([609,270,624,267,645,258,664,244,680,224,691,201,695,181,694,160,688,142,676,123],7,2)
   for(const [x,y] of [[614,263],[675,223],[689,166]])rivet(x,y,4,true)
   rod([454,133,459,157,467,172,466,196],12)
   rod([442,134,452,138,463,139,476,136],6)
   rod([455,139,448,153,448,163,455,175,466,179,480,177,487,167,488,154,479,141],6)
   rivet(469,181,7,true)
   rod([475,119,470,130,481,156,503,182,529,198,548,207,558,217],6)
   rod([560,124,550,143,530,157,506,162,469,164,355,161,340,172,339,188],5,1)
   rod([352,182,363,168,472,171,517,173,540,168,565,143],4)
   for(const x of [357,403,505,529])rivet(x,162+(x-357)*.013,3,true)
   // Bell cups, low B/B-flat guard and felt stops
   const low=[[500,97,24],[562,103,25],[630,128,19]]
   for(const [x,y,r] of low){
    cup(x,y,r)
    rod([x-10,y+33,x,y+22,x,y+3],8,1)
    rivet(x,y+19,3)
   }
   rod([481,124,522,128,539,132,574,136,613,139,629,151],9)
   rod([482,129,545,138,578,141],4,1)
   for(const [x,y] of [[483,124],[527,129],[540,132],[583,136],[611,139],[632,151]])rivet(x,y,5,true)
   for(const [x,y,r] of low){
    rod([x-r-3,y+11,x-r-2,y-13,x-18,y-r,x-8,y-r-4,x+12,y-r-3,x+r-1,y-15,x+r+2,y-4,x+r+1,y+15],6,2)
    rod([x-r-3,y+4,x-11,y+3,x-6,y+5,x+9,y+6,x+14,y+3,x+r,y+4],6,1)
    rod([x-12,y-r-3,x-11,y-15,x,y-4,x+10,y-15,x+12,y-r-3],5)
    rod([x,y-r-3,x,y-r+9],4)
    rivet(x-r-3,y+9,4,true)
    rivet(x+r+1,y+12,4,true)
    disc(x+1,y+1,9,9,gold[0])
    disc(x,y,8,8,(u,v,d)=>brass(d<.7?2:9-v*5))
    disc(x,y,4.5,4.5,0x842a24)
    rivet(x-1,y-1,2.7,true)
   }
   cup(558,225,16)
   rod([544,191,557,202,558,220],7)
   rod([541,235,547,223,555,219,566,221,574,234],5)
   rivet(558,221,5,true)
   // Palm levers fan out toward the crook
   for(const [x,y] of [[180,149],[219,152],[257,156]]){
    rod([x+15,186,x+14,y+17,x-2,y+6,x,y],7)
    rod([x+25,193,x+24,y+17,x+13,y+12,x-2,y],4,1)
    rivet(x+16,y+16,4,true)
    spatula(x,y,15,8.8,.37,true)
   }
   rod([164,181,164,168,194,170,243,172,270,173,280,184],4,1)
   rivet(164,168,4,true)
   rod([210,185,214,166,221,164],6)
   // Left-hand low-key table, roller and thumb hook
   rod([327,194,321,173,310,167,295,164],6)
   rod([346,190,342,173,329,166],6)
   spatula(292,164,13,8,-.2)
   spatula(318,168,11,7,.27)
   rod([292,174,316,178],4,2)
   rod([341,217,339,233,342,243,354,247,365,243,370,237],9,1)
   spatula(361,241,16,8,-.34)
   // Right-hand auxiliary axle, cups and side pearls
   rod([167,214,275,228,307,231,323,224],6,1)
   rod([346,232,385,248,487,259,540,266,559,259,566,249],7)
   rod([407,244,511,255,553,259,566,253],4,1)
   for(const x of [194,241,289,351,401,449,498,542]){
    const y=axis(x)+8+(x-190)*.03
    cup(x,y,9+(x-190)*.006)
    rod([x-1,y-8,x+1,y+6,x+5,y+12],4)
    rivet(x+4,y+11,3.2,true)
   }
   for(const x of [207,246,284]){
    const y=226+(x-200)/8
    rod([x-8,y-15,x-10,y-6,x-6,y+2],4,1)
    spatula(x,y+4,12,6,-.14,true)
   }
   for(const x of [387,450,510,542])rivet(x,248+(x-387)*.116,4,true)
  }
  function stack(){
   // Main steel axles and their bearing posts
   const rail=x=>axis(x)-22-.041*(x-170)
   for(const x of [157,194,242,290,338,353,400,448,496,543]){
    rod([x,rail(x)-4,x+1,rail(x)+11],8)
   }
   for(const [l,r] of [[157,338],[353,542]]){
    rod([l,rail(l)+6,r,rail(r)+6],5,2)
    rod([l,rail(l),r,rail(r)],7)
   }
   for(const x of [157,194,242,290,338,353,400,448,496,543])rivet(x,rail(x),4,true)
   for(const {x,y} of keys){
    disc(x+3,y+5,21,20,-.62)
    rod([x-8,rail(x),x-6,y-13,x,y],7)
    disc(x+1,y+3,20,19,gold[0])
    disc(x,y,19.7,18.5,(u,v,d)=>brass(d>.95?1:5-3.8*v+2*sin(Math.atan2(v,u)*3.5)+3*bell(d-.87,.04)))
    disc(x,y,16.8,15.9,gold[1])
   }
  }
  function pearl({x,y},held){
   const X=x+(held?1:0),Y=y+(held?2:-1),r=held?14.5:15.5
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
     dot(x+18.5*cos(a),y+17*sin(a),brass(10+3*sin(j*.125)))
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
 return {draw,keys}
})()
