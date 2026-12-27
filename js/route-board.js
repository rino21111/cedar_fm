/* The route board for line 04. An enamel picture of the mountain with a brass
   lamp for every stop and a lantern for every climb. The same board opens from
   the car, from any stop and from the middle of a climb. Tap somewhere he has
   been and the little car sets off for it. */
window.RouteBoard=(()=>{
 'use strict'
 const {min,max,round,floor,abs,sin,cos,PI}=Math
 const {crisp,noise,tile,halo}=CedarLift.kit,{onGrid,rect,oval,line,label,grad,box,brass,screw}=crisp
 const clamp=(x,a=0,b=1)=>min(b,max(a,x)),mix=(a,b,u)=>a+(b-a)*u,ease=u=>{u=clamp(u);return u*u*(3-2*u)}
 // Where everything stands on the plate, upright for a phone and long for a
 // desk. A name sits to the left of its lamp unless it says otherwise.
 const tall={W:400,H:660,pic:[14,50,372,596],
  stops:{station:[62,580,'right'],ravine:[134,496],summit:[178,402],timberline:[214,310],saddle:[240,216],crest:[268,122]},
  climbs:{lanternwood:[206,548],weepingstair:[262,428],sleepingstones:[276,332],starhollow:[286,280],windward:[284,212],crown:[288,162]},
  trail:[[70,606],[130,612],[186,592],[206,548],[186,518],[134,502],[176,480],[246,470],[262,428],[250,376],[218,316],[240,346],[276,332],[304,306],[286,280],[262,250],[242,222],[262,206],[284,212],[302,186],[288,162],[270,132]],
  ridge:[[0,512],[40,488],[78,436],[112,396],[140,330],[168,292],[186,226],[206,186],[218,122],[236,82],[252,38],[262,30],[272,40],[284,34],[302,74],[328,96],[348,146],[372,170]],sun:[70,196,40],
  piste:[[284,124],[326,168],[318,226],[338,290],[312,372],[330,440],[292,506],[232,566],[150,604],[84,604]]}
 const wide={W:760,H:420,pic:[14,50,732,356],
  stops:{station:[74,342,'right'],ravine:[206,306],summit:[312,254],timberline:[414,214],saddle:[514,162],crest:[604,96,'left']},
  climbs:{lanternwood:[218,372],weepingstair:[340,328],sleepingstones:[462,280],starhollow:[528,248],windward:[584,208],crown:[634,152]},
  trail:[[84,374],[140,382],[218,372],[242,346],[212,316],[262,316],[310,340],[340,328],[380,286],[410,226],[436,262],[462,280],[500,274],[528,248],[510,212],[518,174],[548,200],[584,208],[618,190],[634,152],[610,110]],
  ridge:[[0,330],[60,316],[110,282],[170,262],[214,226],[262,214],[312,170],[360,166],[404,128],[446,118],[488,76],[528,58],[566,30],[586,14],[604,26],[622,22],[650,66],[690,92],[732,140]],sun:[150,84,44],
  piste:[[622,100],[676,136],[668,196],[690,244],[640,296],[570,318],[490,350],[420,336],[340,362],[260,340],[170,352],[96,362]]}
 const LINE=['station','ravine','summit','timberline','saddle','crest']
 const CLIMBS=['lanternwood','weepingstair','sleepingstones','starhollow','windward','crown']
 const along=(pts,x)=>{
  if(x<=pts[0][0])return pts[0][1]
  for(let i=1;i<pts.length;i++)if(x<=pts[i][0])return mix(pts[i-1][1],pts[i][1],(x-pts[i-1][0])/(pts[i][0]-pts[i-1][0]))
  return pts[pts.length-1][1]
 }
 // ---- the picture, laid down once in square cells of enamel
 // Thousands of neighbouring cells share each corner of the noise. Work it
 // out once. No corner lies further than 256 from the origin on either side.
 const corners=new Float64Array(512*512).fill(-1)
 function hash(x,y){
  const k=(x&511)*512+(y&511)
  if(corners[k]<0){const n=sin(x*127.1+y*311.7)*43758.5453;corners[k]=n-floor(n)}
  return corners[k]
 }
 function soft(x,y){
  const i=floor(x),j=floor(y),u=ease(x-i),v=ease(y-j)
  return mix(mix(hash(i,j),hash(i+1,j),u),mix(hash(i,j+1),hash(i+1,j+1),u),v)
 }
 const rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16))
 const SKY=['#234f5c','#33696f','#4f8882','#7dab95','#b4c8a2','#ecd9a1','#f8dc9c'].map(rgb)
 const SNOW=['#fff6de','#f1ead6','#b9d0cd','#7ba5b0','#53808f'].map(rgb)
 const ROCK=['#cf9562','#a87050','#7c5147','#573d44','#3c3040'].map(rgb)
 const GRASS=['#b7b25c','#8c9f50','#64834a','#466845','#33523f'].map(rgb)
 const WOOD=['#4b7c58','#386651','#295048','#1d3d3c','#142d30'].map(rgb)
 const FAR=['#8fb29a','#6a9890','#4f8083'].map(rgb),SUN=rgb('#fff0bd')
 function picture(p,cell){
  const [,,w,h]=p.pic,W=round(w*cell),H=round(h*cell),c=tile(W,H),g=c.getContext('2d'),img=g.createImageData(W,H),d=img.data
  const top=min(...p.ridge.map(q=>q[1])),foot=h,upright=h>w
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){
   const x=i/cell,y=j/cell,grain=((i+j)&1)*.5+((i>>1)+(j>>1)&1)*.25
   const crest=along(p.ridge,x)+7*(soft(x*.09,3)-.5)+4*(soft(x*.31,9)-.5)
   let col
   if(y<crest){
    const horizon=upright?.62:.78,k=clamp(y/(h*horizon))*(SKY.length-1)
    col=SKY[min(SKY.length-1,floor(k+(grain-.375)*.9))|0]||SKY[0]
    const away=Math.hypot(x-p.sun[0],y-p.sun[1])
    if(away<p.sun[2])col=SUN
    else if(away<p.sun[2]+9&&grain>.4)col=SUN
    for(let r=0;r<3;r++){
     const at=h*(upright?.60+r*.075:.60+r*.09)-h*.10*soft(x*(.018+r*.006)+r*7,r)-h*.03*soft(x*.09+r*3,r+4)
     if(y>at)col=FAR[r]
    }
   }else{
    // Spurs run down off the ridge and away from the peak, lit from the left.
    const u=x*.030+y*.017,v=y*.013-x*.006
    const f=(a,b)=>abs(soft(a*1.5,b*1.6)-.5)*2+.5*abs(soft(a*3.3+5,b*3)-.5)*2+.24*soft(a*7.7,b*6)
    const lit=clamp((f(u+.055,v)-f(u,v))*3.4+.5+(grain-.375)*.13+(y-crest<5?.16:0))
    const tone=4-min(4,floor(lit*5))
    const up=1-(y-top)/(foot-top),edge=up+.10*(soft(x*.055,y*.055)-.5)+.05*(soft(x*.2,y*.2)-.5)-(tone-2)*.018
    col=(edge>.70?SNOW:edge>.50?ROCK:edge>.36?GRASS:WOOD)[tone]
    // Old snow lies on in the gullies.
    if(edge>.55&&edge<=.70&&soft(x*.10+4,y*.045)>.60)col=SNOW[min(4,tone+1)]
   }
   const n=(j*W+i)*4;d[n]=col[0];d[n+1]=col[1];d[n+2]=col[2];d[n+3]=255
  }
  g.putImageData(img,0,0);g.scale(cell,cell)
  const [px,py]=p.pic,at=id=>{const q=p.stops[id]||p.climbs[id];return [q[0]-px,q[1]-py]}
  // Firs in rows, the nearest last.
  const wood=y=>1-(y-top)/(foot-top)
  for(let row=0;row<26;row++){
   const y=mix(h*(upright?.60:.62),h+8,row/25),size=mix(6,upright?19:17,row/25)
   for(let k=-1;k<w/(size*.62)+1;k++){
    const x=k*size*.62+noise(row*31+k)*size*.6,foot=y+4*noise(k+row*7)
    if(foot-size<along(p.ridge,clamp(x,0,w))+6||wood(foot)>.40-.05*noise(k*5+row)||hash(k,row)<.24)continue
    fir(g,x,foot,size*(.8+.45*noise(k+row)),row/25)
   }
  }
  // Cedar Falls, Blue Tarn and what stands at either end.
  const [fx,fy]=at('ravine')
  for(let i=0;i<3;i++){rect(g,fx+25+i*3,fy-30+i*4,2.5,30-i*2,i%2?'#bfe3dc':'#f3faec')}
  oval(g,fx+30,fy+2,11,3,'#dff3ea')
  const [tx,ty]=at('timberline')
  oval(g,tx+29,ty+9,21,6.5,'#24474e');oval(g,tx+29,ty+8,19,5,'#3f97a3');oval(g,tx+25,ty+7,11,2,'#a5dcd3')
  const [ox,oy]=at('summit')
  rect(g,ox+13,oy-9,18,12,'#2a1b20');rect(g,ox+14,oy-8,16,10,'#8b4a30');oval(g,ox+22,oy-9,8,8,'#2a1b20');oval(g,ox+22,oy-9,7,7,'#e9dcb0');rect(g,ox+14,oy-7,16,2.5,'#c9763f');rect(g,ox+21,oy-15,3,6,'#2a1b20');rect(g,ox+18,oy-3,4,3,'#ffd36b')
  const [cx,cy]=at('crest')
  rect(g,cx+13,cy-6,17,11,'#2a1b20');rect(g,cx+14,cy-5,15,9,'#9a5632');rect(g,cx+11,cy-10,21,5,'#2a1b20');rect(g,cx+12,cy-10,19,3.5,'#fff6de');rect(g,cx+18,cy-3,4,3,'#ffd36b')
  const [sx,sy]=at('station')
  rect(g,sx-31,sy-18,22,20,'#24161c');rect(g,sx-30,sy-13,20,14,'#8a4a2e');rect(g,sx-33,sy-19,26,6,'#24161c');rect(g,sx-32,sy-18,24,4,'#6f9a83');rect(g,sx-25,sy-9,5,5,'#ffd36b')
  return c
 }
 function fir(g,x,y,size,near){
  const c=near<.35?['#335f50','#4d7f5c']:near<.7?['#214841','#3b6b50']:['#142f31','#2b5745']
  for(let i=0;i<5;i++){const w=size*(.09+.075*i),t=y-size+i*size*.19;rect(g,x-w,t,w*2,size*.2,c[0]);rect(g,x-w,t,w*.8,size*.09,c[1])}
  rect(g,x-size*.04,y-size*.1,size*.08,size*.12,'#2a1b20')
 }
 // ---- the frame around it
 function frame(p,k){
  const {W,H,pic:[x,y,w,h]}=p,c=tile(round(W*k),round(H*k)),g=c.getContext('2d');g.scale(k,k)
  box(g,1,5,W-2,H-6,16,'#180c16a1');box(g,0,0,W,H-6,15,'#1d131b')
  box(g,3,2,W-6,H-11,12,grad(g,0,H,'#efc490','#7d6a52','#4d413b'))
  box(g,6,5,W-12,H-17,10,grad(g,0,H,'#537b72','#32504c','#1b3337'))
  for(let i=0;i<1500;i++)rect(g,8+floor((W-16)*noise(i*27)),7+floor((H-22)*noise(i+673)),1+floor(2*noise(i+2)),1,i%3?'#dceab21a':'#20141b38')
  for(let i=0;i<100;i++)rect(g,8+(W-18)*noise(3*i),i<60?7+34*noise(41+i):H-24+10*noise(41+i),i%3?1:2,1,i%3?'#ffe0874c':'#1e0c1c62')
  // The close button has the fourth corner.
  for(const [u,v] of [[17,16],[17,H-22],[W-17,H-22]])screw(g,u,v,u*v)
  box(g,x-3,y-3,w+6,h-12,6,'#1a1118');box(g,x-1.5,y-1.5,w+3,h-15,5,'#d9ab6c')
  box(g,30,11,W-(p===tall?84:60),28,5,'#17282b')
  return c
 }
 function open(host,s,api,{from,at,open:can,why,choose}){
  const root=document.createElement('div');root.className='route-board'
  const cv=document.createElement('canvas');cv.setAttribute('aria-hidden','true');root.append(cv);host.append(root)
  const g=cv.getContext('2d'),places=[...LINE,...CLIMBS],buttons={}
  const climb=CLIMBS.includes(at)?at:null
  let p,a,x,y,back,front,pic,raf,closed=false,hover=null,picked=null,since=0,shake={},note='',noteAt=0,last=0
  for(const id of places){
   const b=document.createElement('button'),there=id===at,ok=can(id)&&!there
   b.type='button';b.dataset.id=id;b.setAttribute('aria-disabled',String(!ok))
   b.setAttribute('aria-label',names(id)+(there?', you are here':ok?'':', '+why(id)))
   b.onpointerenter=e=>{if(e.pointerType==='mouse')hover=id};b.onpointerleave=()=>{if(hover===id)hover=null}
   b.onfocus=()=>{if(b.matches(':focus-visible'))hover=id};b.onblur=()=>{if(hover===id)hover=null}
   b.onclick=()=>pick(id);buttons[id]=b;root.append(b)
  }
  const live=document.createElement('p');live.className='route-note';live.setAttribute('role','status');root.append(live)
  function names(id){return Discover.rooms[id]?NAMES[id]:id}
  const spot=id=>p.stops[id]||p.climbs[id]
  // The car waits at the stop he is at, or the last one below him.
  const rest=LINE.includes(from)?from:'station'
  function pick(id){
   if(picked||closed)return
   if(id===at||!can(id)){
    shake[id]=performance.now();note=id===at?'You are here.':why(id);noteAt=performance.now();live.textContent=note
    api.fx('offMark',.4);return
   }
   picked=id;since=performance.now();live.textContent='To '+names(id);api.fx('plug',.7)
   if(s.calm)go()
  }
  function go(){if(closed)return;closed=true;choose(picked)}
  function resize(){
   const r=root.getBoundingClientRect(),aspect=clamp(r.width/max(1,r.height),.32,3.5),was=p
   p=aspect<1?tall:wide
   const need=max((p.W+4)/aspect,p.H+4)
   a=PanelType.snap(need*aspect,r.width,1.2)
   const w=cv.width=round(a*need*aspect),h=cv.height=round(a*need)
   PanelType.fit(cv,r.width)
   x=round((w-p.W*a)/2);y=round((h-p.H*a)/2)
   // Paint the board and its picture on the same grid as everything on them.
   // A phone's dots are half the size, so there the picture takes two to a side.
   if(p!==was||p.grid!==a){p.grid=a;p.front=frame(p,a);p.plate=picture(p,a>1.5?a/2:a)}
   front=p.front;pic=p.plate
   back=tile(w,h);const b=back.getContext('2d'),art=api.art('station'),sw=clamp(314*aspect,96,561)
   if(art)CedarLift.wall(b,art,692,485,sw,w,h)
   WeatherArt.wall(b,w,h,s,'#281722b0','#0b1421d4')
   b.drawImage(front,x,y);b.translate(x,y);b.scale(a,a)
   const [u,v,pw,ph]=p.pic
   const cut=tile(w,h),q=cut.getContext('2d')
   q.setTransform(b.getTransform());box(q,u,v,pw,ph-18,4,'#000');q.globalCompositeOperation='source-in'
   q.imageSmoothingEnabled=false
   onGrid(q,(X,Y)=>q.drawImage(pic,X(u),Y(v),X(u+pw)-X(u),Y(v+ph)-Y(v)))
   onGrid(b,()=>b.drawImage(cut,0,0))
   ways(b)
   // Set the close button into the corner plate, beside the title strip.
   const shut=document.getElementById('back')?.offsetHeight||38,k=r.width/w
   const inset=max(18*a*k,8*a*k+shut/2)
   root.closest?.('#modal')?.style.setProperty('--shut-x',round(r.width-(x+p.W*a)*k+inset-shut/2)+'px')
   root.closest?.('#modal')?.style.setProperty('--shut-y',round(max(4,(y+25*a)*k-shut/2))+'px')
   // Glass over the enamel
   b.save();b.beginPath();b.rect(u,v,pw,ph-18);b.clip();b.globalAlpha=.07;b.fillStyle='#fff';b.beginPath();b.moveTo(u+pw*.42,v);b.lineTo(u+pw*.62,v);b.lineTo(u+pw*.18,v+ph);b.lineTo(u-pw*.02,v+ph);b.fill();b.restore()
   for(const id of places){
    const t=tag(id),q=buttons[id],lamp=spot(id),l=min(t.x,lamp[0]-13)-3,e=max(t.x+t.w,lamp[0]+13)+3,m=t.y+t.h/2,half=max(t.h/2+3,p===tall?21:17)
    q.style.cssText=`left:${(x+l*a)/w*100}%;top:${(y+(m-half)*a)/h*100}%;width:${(e-l)*a/w*100}%;height:${half*2*a/h*100}%`
   }
  }
  function curve(b,[ax,ay],[cx,cy],[bx,by],w,c){
   let u=ax,v=ay
   for(let i=1;i<=16;i++){
    const t=i/16,x=(1-t)**2*ax+2*t*(1-t)*cx+t*t*bx,y=(1-t)**2*ay+2*t*(1-t)*cy+t*t*by
    line(b,u,v,x,y,w,c);u=x;v=y
   }
  }
  function ways(b){
   // Trail in cream dots, cable in steel.
   const pts=p.trail;let carry=0
   for(let i=1;i<pts.length;i++){
    const [ax,ay]=pts[i-1],[bx,by]=pts[i],l=Math.hypot(bx-ax,by-ay)
    for(;carry<l;carry+=6.2){const u=carry/l,q=mix(ax,bx,u),r=mix(ay,by,u);rect(b,q-2,r-2,4,4,'#2a1b20b0');rect(b,q-1.3,r-1.3,2.6,2.6,'#ffe9ae')}
    carry-=l
   }
   // The way down, once he has skied it.
   if(s.discover.ski?.runs)for(const [w,c] of [[4.4,'#24161c'],[2.4,'#ff8a4a']]){
    const q=p.piste;let from=q[0]
    for(let i=1;i<q.length-1;i++){const to=[(q[i][0]+q[i+1][0])/2,(q[i][1]+q[i+1][1])/2];curve(b,from,q[i],to,w,c);from=to}
    line(b,...from,...q.at(-1),w,c)
   }
   for(const [w,c,dy] of [[3.6,'#1a1118',0],[1.5,'#d8c49a',-.5]]){
    for(let i=1;i<LINE.length;i++){
     const [u,v]=p.stops[LINE[i]],[pu,pv]=p.stops[LINE[i-1]]
     curve(b,[pu,pv+dy],[(u+pu)/2+2,(v+pv)/2+7+dy],[u,v+dy],w,c)
    }
   }
  }
  const text=names
  function tag(id){
   const [u,v,side]=spot(id),stop=LINE.includes(id),size=stop?14:11.5,w=round(width(text(id),size))+(stop?16:8),h=stop?23:17
   const right=side==='right'||!stop
   return {x:right?u+(stop?15:10):u-15-w,y:v-h/2,w,h,size,stop}
  }
  function width(str,size){
   g.font='bold '+size+'px Cedar, monospace'
   return PanelType.measure?.(str,size)??g.measureText(str).width
  }
  // Along the cable, sagging between the lamps as it is drawn.
  function cablePoint(n){
   const i=clamp(floor(n),0,LINE.length-2),u=clamp(n-i),[ax,ay]=p.stops[LINE[i]],[bx,by]=p.stops[LINE[i+1]],cx=(ax+bx)/2+2,cy=(ay+by)/2+7
   return [(1-u)**2*ax+2*u*(1-u)*cx+u*u*bx,(1-u)**2*ay+2*u*(1-u)*cy+u*u*by]
  }
  // A climb hangs off the stop you would walk to it from.
  const stopFor=id=>LINE.includes(id)?id:{lanternwood:'station',weepingstair:'ravine',sleepingstones:'timberline',starhollow:'timberline',windward:'saddle',crown:'saddle'}[id]
  function lamp(id,now){
   const [u,v]=spot(id),stop=LINE.includes(id),on=can(id),here=id===at,hot=hover===id||picked===id
   const r=stop?8.5:5.2,beat=s.calm?1:.75+.25*sin(now/330)
   if(on||here)halo(g,u,v,(stop?21:14)*(hot?1.5:1),here?'#ffdf6b'+hex(beat*.8):'#ff9d2f'+hex(hot?.85:.5))
   oval(g,u,v+.8,r+1.8,r+1.8,'#170e16')
   if(stop)brass(g,u,v,r+.9)
   else oval(g,u,v,r,r,'#b87433')
   oval(g,u,v,r*.66,r*.66,'#24161c')
   oval(g,u,v,r*.55,r*.55,here?'#fff3b0':on?'#ffab36':'#54464a')
   if(on||here)oval(g,u-r*.16,v-r*.2,r*.2,r*.16,'#fffbe0')
  }
  const hex=u=>round(clamp(u)*255).toString(16).padStart(2,'0')
  function plate(id,now){
   const t=tag(id),on=can(id),here=id===at,hot=(hover===id||picked===id)&&on&&!here,age=(now-(shake[id]??-1e9))/1000
   const dx=age<.4&&!s.calm?3*sin(age*48)*(1-age/.4):0
   g.save();g.translate(dx,hot?-1:0)
   if(t.stop){
    box(g,t.x-1.5,t.y-1,t.w+3,t.h+4,5,'#170e16')
    box(g,t.x,t.y,t.w,t.h,4,grad(g,t.y,t.h,...(hot?['#ffd879','#f59a30','#cf651f']:here?['#3d2a28','#2a1c1f','#1f1519']:on?['#fdf0c9','#ecd6a6','#c49c66']:['#5d6a63','#48564f','#35433f'])))
    rect(g,t.x+3,t.y+1.5,t.w-6,1,here?'#c98a4a':on?'#fffbe6':'#8a968a80')
    const col=here?'#ffcf66':on?'#331a1a':'#a9b3a4'
    label(g,text(id),t.x+t.w/2,t.y+t.h/2+t.size*.36,t.size,col)
   }else{
    const col=here?'#ffcf66':on?(hot?'#ffd05c':'#ffeec2'):'#c9c5b0'
    box(g,t.x,t.y,t.w,t.h,4,hot?'#5a2a1ff0':on||here?'#24161ce0':'#24161cb0')
    label(g,text(id),t.x+t.w/2,t.y+t.h/2+t.size*.36,t.size,col)
   }
   g.restore()
  }
  // The car, small enough to hang from the wire.
  function token(n,now){
   const [u,v]=cablePoint(n),k=.082,sw=s.calm?0:sin(now/520)*.03
   const c=GondolaStops.sprite();if(!c)return
   g.save();g.translate(u,v);g.rotate(sw);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high'
   g.drawImage(c,-150*k*2,-46*k*2,300*k*2,320*k*2);g.restore()
  }
  // Him, on the trail, when he has stopped halfway up something.
  function him(now){
   const [u,v]=p.climbs[climb]
   g.save();g.translate(u,v-6);g.scale(.42,.42);oval(g,0,0,15,4,'#170e1680')
   Sprites.person(g,0,0,{pose:'stand',dir:'down',jacket:s.jacket||['windward','crown','starhollow'].includes(climb),t:now/1000});g.restore()
  }
  function draw(now){
   if(closed&&!picked)return
   const dt=min(.05,(now-last)/1000);last=now
   g.setTransform(1,0,0,1,0,0);g.drawImage(back,0,0);g.save();g.translate(x,y);g.scale(a,a)
   const home=LINE.indexOf(climb?stopFor(climb):rest),dest=picked?LINE.indexOf(stopFor(picked)):home
   const span=.5+.13*abs(dest-home),age=picked?(now-since)/1000:0,n=mix(home,dest,ease((age-.08)/span))
   for(const id of CLIMBS){lamp(id,now);plate(id,now)}
   for(const id of LINE)lamp(id,now)
   for(const id of LINE)plate(id,now)
   if(!climb||picked)token(n,now)
   if(climb)him(now)
   if(note&&now-noteAt>2600)note=''
   const head=note||(picked?'To '+names(picked):hover?names(hover)+high(hover):'Where to?')
   label(g,'04',50,31,16,'#ffab36');rect(g,66,17,1.5,16,'#6b5a45')
   g.textAlign='center';label(g,head,p.W/2+(p===tall?2:12),30.5,p===tall?14:15,note?'#ff9972':'#ffe9bb')
   g.restore()
   if(picked){
    const end=span+.22,u=clamp((age-end)/.2)
    if(u>0)rect(g,0,0,cv.width,cv.height,'rgba(25,21,37,'+u+')')
    if(u>=1){go();return}
   }
   if(!closed)raf=requestAnimationFrame(draw)
  }
  const high=id=>{const m=MountainArrival.places[id]?.[1];return m?'  ·  '+m.toLocaleString('en-US')+' m':''}
  const observer=new ResizeObserver(resize);observer.observe(root);resize()
  const order=[];for(const [i,id] of LINE.entries()){order.push(id);order.push(...CLIMBS.filter(c=>stopFor(c)===id))}
  const first=order.find(id=>id!==at&&can(id)&&id==='crest')||order.findLast(id=>id!==at&&can(id))
  buttons[first||at]?.focus({preventScroll:true})
  raf=requestAnimationFrame(draw)
  // Whichever way he goes, the view should be in before the car leaves.
  CedarLift.views([0,1,2]).catch(()=>{})
  return {key(e){
   if(e.key==='Tab'||e.key==='Escape')return false
   const step={ArrowUp:1,ArrowRight:1,ArrowDown:-1,ArrowLeft:-1}[e.key]
   if(step){
    const ok=order.filter(id=>can(id)&&id!==at),i=ok.indexOf(document.activeElement?.dataset?.id)
    const id=ok[clamp(i<0?(step>0?0:ok.length-1):i+step,0,ok.length-1)]
    if(id){buttons[id].focus({preventScroll:true});hover=id}
    return true
   }
   if((e.key===' '||e.key==='Enter')&&!e.repeat){const id=document.activeElement?.dataset?.id||hover;if(id)pick(id);return true}
   return true
  },destroy(){closed=true;picked=null;observer.disconnect();cancelAnimationFrame(raf)}}
 }
 const NAMES={station:'Tram station',ravine:'Cedar Falls',summit:'Observatory',timberline:'Blue Tarn',saddle:'High Saddle',crest:'Bellweather Peak',
  lanternwood:'Cedar Run',weepingstair:'Granite Wall',sleepingstones:'Tarn Boulders',starhollow:'The Chimney',windward:'Windward Ice',crown:'Summit Ridge'}
 return {open,LINE,CLIMBS,NAMES,layouts:{tall,wide}}
})()
