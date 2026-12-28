/* The valley from the side, starting at the far end of the porch. World
   coordinates continue the deck's own: x along the boards, y down the
   page. The hill is painted once in strips, each at its own distance. */
window.ValleySide=(()=>{
 'use strict'
 const {round,floor,ceil,min,max,sin,cos,PI,abs,exp,atan2}=Math
 const clamp=(n,a=0,b=1)=>min(b,max(a,n)),mix=(a,b,t)=>a+(b-a)*t
 const ease=t=>{t=clamp(t);return t*t*(3-2*t)}
 const snap=n=>round(n*4/3)*.75
 const F=window.ValleyFlight,{ground,trees,columns,shore,water,track}=F
 // The porch is drawn at eighty pixels to the metre. Past the last board
 // that eases down to thirty-two, so the valley fits and nothing zooms.
 const scale4=4/3
 const near=80,far=32,settle=14,hand=1795,boards=395
 const slack=(()=>{const n=140,a=[0];for(let i=1;i<=n;i++)a.push(a[i-1]+(1-ease((i-.5)/n))*settle/n);return a})()
 const X=x=>{
  if(x<=0)return hand+near*x
  const u=min(x,settle)/settle*140,i=min(139,floor(u))
  return hand+far*x+(near-far)*(slack[i]+(slack[i+1]-slack[i])*(u-i))
 }
 const scaleAt=x=>mix(near,far,ease(x/settle))
 const Y=(x,y)=>{
  const k=1-ease(x/settle)
  return boards-far*y-(near-far)*k*(y>=0?y:-1.2*(1-exp(y/1.2)))
 }
 const level=Y(99,water),last=X(372)
 // Work out metres from pixels when painting the hill.
 const back=(()=>{const list=[];for(let x=-14;x<=settle+1;x+=.1)list.push([X(x),x]);return px=>{
  if(px>=X(settle))return settle+(px-X(settle))/far
  if(px<=X(-14))return -14
  let i=floor((px-X(-14))/36);while(i<list.length-2&&list[i+1][0]<px)i++
  return mix(list[i][1],list[i+1][1],clamp((px-list[i][0])/(list[i+1][0]-list[i][0])))
 }})()
 const hillY=px=>{const x=back(px);return Y(max(0,x),ground(x))}

 const layers=[]
 const own=c=>{layers.push(c);return c}
 let art,plain=false
 function clear(){
  art=null;plain=false
  SceneRaster.release(...layers)
  layers.length=0
 }
 function surface(w,h){
  const c=own(document.createElement('canvas'))
  c.width=max(1,ceil(w));c.height=max(1,ceil(h))
  const g=c.getContext('2d')
  g.imageSmoothingEnabled=false
  return g
 }
 const noise=(i,k=0)=>abs(sin(i*127.1+k*311.7+13.7)*43758.5453)%1

 // ---- painting, once for each light
 function build(night){
  const tint=(a,b)=>night?b:a
  const {ground:meadow,plants}=Glade.paint(night,own)
  const crowns=Array.from({length:7},(_,i)=>own(DeckTrees.crown(night,i)))
  const sky=GlideSky.build(night,own),lake=FlightLake.build(night,crowns,plants,own)
  const haze=tint('#5fa3c4','#1c3f70')
  // Trees at each distance, averaged once on the way down and cooled by
  // the air in between.
  function stand(size,fog){
   return crowns.map(tile=>{
    const g=surface(tile.width*size,tile.height*size)
    g.imageSmoothingEnabled=size<.98;g.imageSmoothingQuality='high'
    g.drawImage(tile,0,0,g.canvas.width,g.canvas.height)
    if(fog){
     g.globalCompositeOperation='source-atop';g.globalAlpha=fog;g.fillStyle=haze
     g.fillRect(0,0,g.canvas.width,g.canvas.height)
    }
    return g.canvas
   })
  }
  // Lay the meadow in overlapping widths, each cut from a different height, and
  // fade one into the next. Turning it back on itself drew faces in the grass.
  // In the open they come from either side of the footpath in turn, so the
  // sunny ends meet and so do the shady ones.
  function turf(g,x,y,end,top,froms,wide,lap,alpha){
   const n=floor(x/wide),u=round(x-n*wide)
   const cut=(n,u,a)=>{
    const from=froms[((n%froms.length)+froms.length)%froms.length]
    const v=380+round(clamp(200+300*(noise(n,wide)-.5)+y-top(n*wide),0,400)),h=min(end,meadow.height-v)
    g.globalAlpha=a;g.drawImage(meadow,from+u,v,1,h,x,y,1,h)
   }
   if(u<lap){cut(n-1,u+wide,alpha);cut(n,u,alpha*ease((u+.5)/lap))}
   else cut(n,u,alpha)
   g.globalAlpha=1
  }
  // One stretch of ground: a lit lip of grass over a face that falls into
  // shade, cut from the same meadow that lies below the porch.
  function earth(g,x0,x1,top,look,deep,floorAt=()=>1e9,isle=false,open=()=>0){
   const stone=tint(['#eee0aa','#c5bb91','#9c9d81','#576961','#33474f'],['#a7c8dd','#6f93b4','#43658c','#1f416c','#0d2446'])
   for(let x=x0;x<x1;x++){
    const y=round(top(x)),end=min(deep,floorAt(x)-y)
    if(end<=0)continue
    const kind=look(x)
    if(kind==='sand'||kind==='rock'){
     const c=kind==='sand'?tint(['#ffefb3','#ffda8d','#f4b776','#dc9251','#ad714e'],['#85b4cf','#517e97','#2b5372','#19395b','#142640']):stone
     for(let j=0;j<end;){
      const d=j/110+.22*sin(x*.05+j*.04)+.35*(noise(floor(x/(kind==='rock'?11:4)),floor(j/7))-.5)
      const h=min(end-j,2+floor(noise(x>>2,j)*4))
      g.fillStyle=c[j<2?0:clamp(1+floor(d*3.4),1,4)];g.fillRect(x,y+j,1,h);j+=h
     }
     continue
    }
    // The shade of the trees thins out over a few steps into the open.
    const dim=kind==='bluff'?0:kind
    if(dim<1)turf(g,x,y,end,top,[748,1140],108,44,1)
    if(dim>0)turf(g,x,y,end,top,[60],320,100,dim)
    if(kind==='bluff'){
     // Turf over broken rock, hanging down a little further in places.
     const cap=round(16+9*sin(x*.031)+6*sin(x*.11)+7*noise(x>>2,41))
     for(let j=cap;j<end;){
      const h=min(end-j,3+floor(noise(x>>3,j>>3)*9)),n=noise(floor((x+9*sin(j*.05))/13),floor((j+5*sin(x*.07))/19))
      const face=sin(x*.043+1.3*sin(x*.011)+j*.012)
      g.fillStyle=stone[j-cap<4?4:clamp(floor(2.1-face*1.3+n*1.6-.7),0,4)];g.fillRect(x,y+j,1,h);j+=h
     }
    }
    g.fillStyle=dim>.5?tint('#21623b','#113f50'):tint('#d5cb50','#4a7d8a')
    g.fillRect(x,y,1,2)
    g.fillStyle=dim>.5?tint('#588830','#23656c'):tint('#fff0a0','#8fb9cc')
    if(noise(x>>1,3)>.35)g.fillRect(x,y-1-floor(noise(x,5)*3),1,2)
   }
   g.save();g.globalCompositeOperation='source-atop'
   for(let x=x0;x<x1;x+=6){
    g.globalAlpha=1-open(x)
    const y=top(x),q=g.createLinearGradient(0,y,0,y+min(deep,420)),k=look(x)
    // Under the trees the grass is dark already. Ease from one to the other.
    const thin=k>=0?1-clamp(k):0,part=(a,b)=>round(mix(a,b,thin)).toString(16).padStart(2,'0')
    q.addColorStop(0,tint('#0b303700','#04112f00'));q.addColorStop(.3,tint('#0b3037'+part(136,38),'#04112f'+part(136,64)))
    q.addColorStop(1,isle?tint('#0a263388','#040f2999'):tint('#0a2633f2','#040f29f2'))
    g.fillStyle=q;g.fillRect(x,y-4,6,deep+4)
   }
   g.restore()
  }
  const strips=[]
  /* The same hill again and again toward the lake, smaller each time. Strips
     are cut every 900 pixels so a phone only ever uploads small tiles. */
  function rank(r,fog,gap,deep){
   const pine=r===1?null:stand(r,fog),k=r*4/3
   const from=X(-14)*k,to=X(90)*k
   const top=x=>hillY(x/k)*k
   const list=[]
   if(r<1)for(let x=from-60,i=0;x<to;x+=gap*(.55+noise(i,r)*.9),i++){
    const m=back(x/k),open=(m>24&&m<30)||m>43&&noise(i,r+2)<.62||m>76&&noise(i,r+4)<.8
    if(!open&&m<83)list.push({x,i:floor(noise(i,r+7)*7),d:round(noise(i,r+9)*26*r)})
   }
   for(let x0=floor(from);x0<to;x0+=900){
    const x1=min(to,x0+900)
    let hi=1e9,lo=0
    for(let x=x0-90;x<=x1+90;x+=6){const y=top(clamp(x,from,to));hi=min(hi,y);lo=max(lo,y)}
    const up=250*max(.5,r),g=surface(x1-x0,min(2100,lo-hi+up+deep)),y0=floor(hi-up)
    g.translate(-x0,-y0)
    const look=x=>{const m=back(x/k);return m<34?1-ease((m-21)/4)+ease((m-29)/4):1-ease((m-41)/6)}
    // The foot of the hill comes down to the flat by the water.
    earth(g,x0,ceil(x1),top,look,deep,x=>level*k+3+max(0,62-back(x/k))*40,false,x=>ease((back(x/k)-44)/12))
    // The slope runs out into level grass, thinning tuft by tuft.
    g.save();g.globalCompositeOperation='destination-out'
    for(let x=max(x0,floor(X(52)*k));x<x1;x++){
     const m=back(x/k),y=level*k+3+max(0,62-m)*40,y1=top(x),part=ease((m-52)/12),tall=min(150*r,(y-y1)*.9)*part*(.75+.25*noise(x>>1,51))
     for(let j=0;j<8;j++){g.globalAlpha=(j+1)/8*part;g.fillRect(x,round(y-tall+tall*j/8),1,ceil(tall/8)+(j===7?9:0))}
     if(m>82){g.globalAlpha=ease((m-82)/8);g.fillRect(x,y0,1,g.canvas.height)}
    }
    g.restore()
    if(fog){
     g.save();g.globalCompositeOperation='source-atop';g.globalAlpha=fog;g.fillStyle=haze
     g.fillRect(x0,y0,x1-x0,g.canvas.height);g.restore()
    }
    for(const t of list){
     const tile=pine[t.i]
     if(t.x+tile.width<x0||t.x-tile.width>x1)continue
     g.drawImage(tile,round(t.x-tile.width/2),round(top(clamp(t.x,from,to))+t.d+4*r-tile.height+4))
    }
    if(r===1)dress(g,x0,x1,top)
    strips.push({r,c:g.canvas,x:x0/k*r,y:y0/k*r})
   }
  }
  const scale=4/3
  const grove=(g,x0,x1,front,top)=>{
   for(const t of trees){
    if(t.front!==front)continue
    const x=X(t.x)*scale,h=t.h*far*scale*1.04
    if(x<x0-160||x>x1+160)continue
    const tile=crowns[t.i],w=h*tile.width/tile.height
    g.imageSmoothingEnabled=h<tile.height*.96;g.imageSmoothingQuality='high'
    g.drawImage(tile,round(x-w/2),round(Y(t.x,t.base)*scale-h+5),round(w),round(h))
    g.imageSmoothingEnabled=false
   }
  }
  function dress(g,x0,x1,top,island=false){
   grove(g,x0,x1,false)
   for(let i=floor(x0/11)-6;i<x1/11+6;i++){
    const x=i*11+noise(i,20)*9,m=back(x*.75),f=noise(i,21)
    if(m>=F.end+30||m<-13)continue
    const wood=!island&&(m<24||m>31&&m<43),sand=!island&&m>86
    if(f<(sand?.72:wood?.25:.12))continue
    const j=sand||noise(i,22)<.09?11+floor(noise(i,23)*3):wood?floor(noise(i,24)*7):noise(i,25)<.42?7+floor(noise(i,26)*4):floor(noise(i,27)*4)
    const p=plants[j],z=(j>10?.5:.62)+noise(i,28)*.5
    const y=top(x)
    if(island&&y>level*scale-40)continue
    g.imageSmoothingEnabled=z<.95
    g.drawImage(p,round(x-p.width*z/2),round(y-p.height*z+4+noise(i,29)*9),round(p.width*z),round(p.height*z))
    g.imageSmoothingEnabled=false
   }
   grove(g,x0,x1,true)
  }
  rank(.3,.3,17,190);rank(.42,.21,22,220);rank(.57,.13,27,260);rank(.76,.06,35,330);rank(1,0,0,760)

  // Land with water all round is its own picture, resting on the water.
  const isles=[]
  function isle(l,r,look,more){
   const x0=floor(X(l)*scale)-8,x1=ceil(X(r)*scale)+8,base=round(level*scale)
   const top=x=>{const m=clamp(back(x*.75),l+.01,r-.01);return min(base-1,Y(m,ground(m))*scale+(noise(x>>2,8)*3|0))}
   let hi=1e9;for(let x=x0;x<x1;x+=4)hi=min(hi,top(x))
   const y0=floor(hi-300),g=surface(x1-x0,base+4-y0)
   g.translate(-x0,-y0)
   earth(g,x0+8,x1-8,top,look,900,()=>base+2,true)
   if(more)more(g,x0+8,x1-8,top)
   // A dark wet line where the rock meets the lake.
   g.globalCompositeOperation='source-atop'
   g.fillStyle=tint('#08334ad0','#030f2bd0');g.fillRect(x0,base-3,x1-x0,6)
   g.globalCompositeOperation='source-over'
   isles.push({c:g.canvas,x:x0*.75,y:y0*.75,line:base-y0,w:(x1-x0)*.75,h:g.canvas.height*.75})
  }
  isle(126,138,()=>'rock')
  isle(168,200.4,()=>'bluff',(g,a,b,top)=>dress(g,a+60,b-90,top,true))
  isle(316,374,x=>{const m=back(x*.75);return m<318?'sand':'bluff'},(g,a,b,top)=>{
   dress(g,a+150,b,top,true)
   for(let i=0;i<20;i++){
    const m=337+i*2.1,tile=crowns[i%7]
    g.drawImage(tile,round(X(m)*scale-tile.width/2),round(top(X(m)*scale)-tile.height+16))
   }
  })
  // A patch of the open meadow for the flat ground by the lake.
  const field=surface(512,512)
  for(const side of [0,1]){field.save();if(side){field.translate(512,0);field.scale(-1,1)};field.drawImage(meadow,632,700,256,512,0,0,256,512);field.restore()}
  const out={night,field:field.canvas,sky,lake,strips,isles,props:props(night,surface,plants),back:surface(1,1)}
  // The meadow is all in the strips now.
  SceneRaster.release(meadow)
  return out
 }

 // ---- things people have left about, each on its own small tile
 function props(night,surface,plants){
  const tint=(a,b)=>night?b:a,out={}
  const ink=tint('#241826','#0a0f22'),wood=tint(['#4b2527','#7c3f2c','#a85c36','#d88a4c','#ffc27a'],['#141428','#262440','#3a3a5c','#56638c','#8fb0cf'])
  function tile(id,w,h,ax,ay,paint){
   const g=surface(w,h);paint(g,SceneRaster.pens(g),SceneRaster.shape(g)(0,0));out[id]={c:g.canvas,ax,ay}
  }
  // An osprey's sticks on a cedar that lost its top to lightning.
  tile('nest',190,620,92,66,(g,{box:b,line:l,oval:o,noise:n},poly)=>{
   poly(ink,78,60,108,58,122,620,62,620);poly(tint('#6d5a58','#222b48'),81,60,105,60,117,620,67,620)
   poly(tint('#a5908a','#3b4b70'),81,60,89,60,87,620,69,620);poly(tint('#40343f','#121a36'),99,60,106,60,118,620,104,620)
   for(let i=0;i<70;i++)b(72+n(i)*42,70+n(i+80)*540,1,8+n(i+160)*26,i%3?tint('#33293a','#0f1732'):tint('#cdb6a6','#5b72a0'))
   for(const [y,x,s] of [[150,34,-1],[215,162,1],[300,20,-1],[372,170,1],[455,40,-1]]){
    const from=s<0?78:112
    l(from,y,x,y-22,ink,6);l(from,y-1,x,y-22,tint('#7f6b68','#2c3a60'),3);l(x,y-22,x+s*9,y-36,ink,3)
   }
   o(92,62,62,17,ink)
   for(let i=0;i<190;i++){
    const a=n(i)*PI*2,r=.3+.7*n(i+200),x=92+cos(a)*58*r,y=60+sin(a)*13*r,d=(n(i+400)-.5)*46
    l(x-d,y-n(i+600)*7+3,x+d,y+n(i+700)*7-3,[wood[0],wood[1],tint('#8d6a50','#34395a'),wood[2],tint('#d9b083','#6f86ac')][i%5],i%4?2:3)
   }
   o(92,53,40,7,tint('#3a2230','#0d1128'))
   for(let i=0;i<34;i++){const x=56+n(i+31)*72;l(x,55,x+(n(i)-.5)*22,50-n(i+60)*4,wood[i%2+3],1)}
  })
  tile('pier',500,110,8,14,(g,{box:b,line:l,noise:n})=>{
   for(let i=0;i<7;i++){const x=20+i*74;b(x,20,12,90,ink);b(x+2,20,8,90,wood[1]);b(x+2,20,3,90,wood[2]);b(x+2,72,8,38,tint('#23405080','#07123080'))}
   for(let i=0;i<6;i++){l(32+i*74,86,92+i*74,34,ink,4);l(32+i*74,85,92+i*74,33,wood[1],2)}
   b(4,12,490,15,ink);b(4,13,490,4,wood[4]);b(4,17,490,7,wood[2])
   for(let i=0;i<49;i++){b(4+i*10,13,1,11,wood[0]);if(n(i)>.4)b(6+i*10,14,3+n(i+9)*5,1,tint('#ffe6ad','#c5e2f2'))}
   for(const x of [60,330,470]){b(x,0,9,14,ink);b(x+2,1,5,12,wood[2]);b(x+2,1,5,2,wood[4])}
  })
  tile('rowboat',150,46,75,36,(g,{box:b,line:l},poly)=>{
   poly(ink,4,14,146,10,128,38,24,40);poly(tint('#2f7f86','#1b3b66'),8,17,141,13,126,36,26,38)
   poly(tint('#5cc0b2','#3d6c98'),8,17,141,13,138,18,10,22);b(24,32,104,3,tint('#1c5563','#0f264c'))
   l(6,13,145,9,wood[4],2);b(52,12,30,5,wood[1]);l(38,2,96,20,wood[4],2)
  })
  // A small sloop. The foredeck is clear, the jib is stowed.
  tile('boat',230,330,104,276,(g,{box:b,line:l,oval:o,noise:n},poly)=>{
   b(120,10,6,270,ink);b(121,10,3,270,wood[3])
   const sail=(c,...a)=>poly(c,...a)
   sail(ink,116,18,116,250,8,250,40,170,84,80);sail(tint('#f6dfb6','#6d86ae'),113,30,113,247,14,247,45,170,86,86)
   sail(tint('#fff7dc','#a3c0dc'),113,30,113,247,72,247,88,150)
   sail(tint('#e2673a','#7a4560'),113,92,113,124,64,124,76,104)
   for(const y of [66,140,178,214])l(113-(y-20)*.38,y+4,112,y,tint('#cfa877','#4a6390'))
   l(12,254,122,254,ink,5);l(12,254,122,253,wood[3],2)
   poly(ink,2,274,224,270,206,312,24,314)
   poly(tint('#b43a2a','#54304c'),6,278,219,274,204,309,27,311)
   poly(tint('#ef6a3c','#8a4a62'),6,278,219,274,217,282,8,286);b(22,300,184,4,tint('#fff0cb','#8fa9c9'))
   b(4,271,220,5,wood[3]);b(4,271,220,2,wood[4])
   b(52,252,56,20,ink);b(54,254,52,17,tint('#fff0cb','#8398b8'));for(const x of [62,80])b(x,258,12,8,tint('#28566b','#ffcf73'))
   l(124,14,222,270,tint('#5a4a55','#6d83a8'));l(121,14,6,272,tint('#5a4a55','#6d83a8'))
   poly(tint('#f2a93b','#8a6a70'),126,10,152,16,126,23)
  })
  tile('camp',360,130,60,120,(g,{box:b,line:l,oval:o,noise:n},poly)=>{
   poly(ink,150,122,214,34,300,122);poly(tint('#e98a35','#54476e'),156,120,214,40,232,120);poly(tint('#c25a2a','#362f58'),214,40,232,120,294,120)
   poly(tint('#33202a','#ffb85c'),196,120,214,66,224,120);l(214,34,214,28,ink,3);l(214,38,330,122,tint('#ffe8b8','#7d95bb'))
   for(const [x,w] of [[88,46],[8,34]]){b(x,104,w,14,ink);b(x+2,106,w-4,9,wood[2]);b(x+2,106,w-4,3,wood[4]);o(x+2,111,4,6,wood[3])}
   for(let i=0;i<9;i++)o(44+i*5,118+((i*7)%4),4,3,i%2?tint('#6f7780','#33476c'):tint('#a5a59b','#5a76a0'))
   l(50,114,78,104,ink,5);l(78,114,50,104,wood[1],5)
  })
  // One bent of the trestle. It repeats all the way across.
  tile('bent',144,300,0,20,(g,{box:b,line:l,noise:n})=>{
   for(const x of [16,88]){
    b(x,30,14,270,ink);b(x+2,30,10,270,wood[1]);b(x+2,30,4,270,wood[2]);b(x+3,30,1,270,wood[3])
    for(let i=0;i<9;i++)b(x+4+n(i+x)*6,40+n(i+x+20)*220,1,14,ink)
   }
   for(const [a,c] of [[ink,7],[wood[1],3]]){l(24,60,94,150,a,c);l(94,60,24,150,a,c);l(24,160,94,250,a,c);l(94,160,24,250,a,c);l(100,48,144,96,a,c);l(18,48,0,70,a,c)}
   for(const y of [150,250]){b(10,y,98,10,ink);b(10,y+2,98,5,wood[2])}
   b(0,24,144,16,ink);b(0,26,144,10,wood[2]);b(0,26,144,3,wood[4])
   for(let x=2;x<144;x+=18){b(x,17,12,9,ink);b(x+1,18,10,6,wood[1]);b(x+1,18,10,1,wood[3])}
   b(0,13,144,5,ink);b(0,13,144,2,tint('#cfc2b4','#7f9cc4'))
  })
  const carW=round(track.car*far*scale4),roof=round((track.roof-track.y)*far*scale4)
  tile('car',carW,roof+20,0,0,(g,{box:b,oval:o,dot:d})=>{
   const w=carW,h=roof
   b(0,3,w-4,h-8,ink);b(2,5,w-8,h-13,tint('#c2402c','#5e3350'))
   b(2,5,w-8,8,tint('#8d8e93','#3b4a70'));b(6,3,w-16,4,tint('#d8d4c8','#7e97be'))
   b(2,18,w-8,46,tint('#ffe7b4','#8d94ae'));b(2,18,w-8,3,tint('#fff8db','#b9cde0'))
   for(let x=16;x<w-36;x+=37){b(x,25,28,30,ink);b(x+2,27,24,26,tint('#2f5a72','#ffcf73'));if(!night){g.fillStyle='#9fd4e2';g.fillRect(x+4,29,6,20);g.fillRect(x+12,29,3,12)}}
   b(2,72,w-8,3,tint('#ffb65a','#c98d6a'));b(2,h-16,w-8,6,tint('#7e2524','#2e2140'))
   for(const x of [46,w-56]){b(x-34,h-6,68,8,ink);for(const q of [-20,20]){o(x+q,h+3,11,11,ink);o(x+q,h+3,8,8,tint('#5b5a66','#38486c'));o(x+q,h+3,3,3,tint('#c9beb0','#8fa9cc'))}}
  })
  tile('portal',116,250,58,122,(g,{box:b,noise:n},poly)=>{
   const c=tint(['#2a333d','#56605f','#7d8576','#b1ad8b','#e7d9a5'],['#0a1734','#1d335c','#345079','#587aa3','#9cbcd8'])
   b(0,0,116,250,c[0])
   for(let y=0,j=0;y<232;y+=20,j++)for(let x=-(j%2)*17;x<116;x+=34){const k=n(x+y*3+90);b(x+1,y+1,32,18,c[k<.3?1:k<.8?2:3]);b(x+1,y+1,32,2,c[k<.5?3:4]);b(x+1,y+16,32,3,c[1])}
   b(0,0,116,5,c[4]);b(0,5,116,4,c[1])
  })
  return out
 }


 // ---- the view
 let cam=null
 function start(w,H){return {x:hand-47-max(92,w*.21),y:boards-H*(H>600?.66:395/540)}}
 function view(w,H){return cam&&cam.w===w&&cam.H===H?cam:cam={...start(w,H),w,H}}
 function rewind(){cam=null}
 /* The camera leads the plane and keeps it a little above the middle. Loops
    and gusts move the paper in the picture before they move the picture. */
 function follow(f,dt,w,H,calm){
  const c=view(w,H),home=start(w,H)
  if(!f)return c
  const px=X(f.x),py=Y(f.x,f.y),open=ease(f.x/9)
  const lead=w*mix(.55,w<600?.27:.36,ease(f.x/16)),rate=calm?30:6
  const ahead=clamp(f.u,0,12)*scaleAt(f.x)/rate
  const tx=clamp(px-lead+ahead,home.x,last-w)
  const ty=clamp(py-H*.35-clamp(f.v,-7,4)*far*.12,home.y-600*open,level-H*.86)
  c.x+=(tx-c.x)*(1-exp(-dt*rate))
  c.y+=(mix(home.y,ty,open)-c.y)*(1-exp(-dt*(calm?30:4.5)))
  return c
 }
 const place=f=>({x:X(f.x),y:Y(f.x,f.y)})

 function blit(g,p,x,y){g.drawImage(p.c,snap(x)-p.ax*.75,snap(y)-p.ay*.75,p.c.width*.75,p.c.height*.75)}
 // Turning leaves climb each plume of warm air. Over the fire they are
 // sparks and smoke, over open water a haze of seed.
 function plumes(g,v,f){
  const {x:cx,y:cy,w,H,clock,night}=v
  columns.forEach((c,i)=>{
   const mid=X(c.x)-cx,half=c.length*far
   if(mid<-half*2||mid>w+half*2)return
   const foot=Y(c.x,ground(c.x))-cy,rise=min(1250,foot+cy-Y(c.x,4.5)),caught=f&&f.pilot?.visited&(1<<i)
   for(let j=0;j<64;j++){
    const p=(clock*.105*(caught?1.5:1)+j*.618)%1,a=j*3.21+clock*1.4+7*p
    const spread=.3+.62*sin(j*72)**2
    const x=mid+half*.82*spread*sin(a)*(.45+.55*p)+18*sin(p*5+clock*.4),y=foot-p*rise
    if(x<-12||x>w+12||y<-12||y>H+12)continue
    const depth=cos(a),s=(depth>0?7:4.8)*(.8+j%4*.16)
    g.globalAlpha=clamp(min(p*9,(1-p)*5))*(depth>0?.95:.6)
    g.save();g.translate(snap(x),snap(y));g.rotate(sin(a+j)+.5*depth);g.scale(s*.1,s*.1*(.35+.65*abs(cos(a*2))))
    g.fillStyle=night?'#0a5995':'#8e4418';g.fillRect(-7,0,5,1);g.fillRect(-5,-1,10,4)
    g.fillStyle=night?'#429cee':j%4?'#ec9223':'#eb4a13';g.fillRect(-5,-2,9,3);g.fillRect(-3,1,6,2)
    g.fillStyle=night?'#cff8ff':'#fff08c';g.fillRect(-3,-3,6,2)
    g.restore()
   }
   g.globalAlpha=1
  })
 }
 function fire(g,v){
  const x=X(88)-v.x,y=Y(88,ground(88))-v.y
  if(x<-90||x>v.w+260)return
  blit(g,art.props.camp,x,y+4)
  const t=v.clock
  for(let i=0;i<7;i++){
   const k=(t*1.7+i*.31)%1,h=(1-k)*(9+3*sin(i*3+t*6))
   g.fillStyle=['#fff0a6','#ffc04a','#f0702a','#c93a22'][min(3,floor(k*4))]
   g.fillRect(snap(x+sin(i*2.4+t*3)*(5-k*3)-h*.3),snap(y-5-k*26),snap(max(1.5,h*.6)),snap(max(1.5,h*.7)))
  }
  if(v.night){
   const q=g.createRadialGradient(x,y-10,3,x,y-10,120);q.addColorStop(0,'#ff9b3d66');q.addColorStop(1,'#ff7a2000')
   g.fillStyle=q;g.fillRect(x-120,y-130,240,240)
  }
  for(let i=0;i<15;i++){
   const k=(t*.13+i/15)%1,s=4+k*17
   g.globalAlpha=.32*(1-k)*min(1,k*8);g.fillStyle=v.night?'#8fa8cf':'#f1eee4'
   g.fillRect(snap(x+sin(k*7+i)*8*k+k*k*46-s/2),snap(y-28-k*300),snap(s),snap(s*.7))
  }
  g.globalAlpha=1
 }
 function trestle(g,v,time){
  const {props}=art,l=X(track.l),r=X(track.r),y=Y(200,track.y)-v.y
  if(r<v.x-80||l>v.x+v.w+80)return
  const bents=144*.75
  const sea=level-v.y
  g.save();g.beginPath();g.rect(0,0,v.w,sea+1.5);g.clip()
  for(let x=l+floor(max(0,v.x-l)/bents)*bents;x<min(r,v.x+v.w+bents);x+=bents)blit(g,props.bent,x-v.x,y+3)
  g.restore()
  for(let x=l+floor(max(0,v.x-l)/bents)*bents;x<min(r,v.x+v.w+bents);x+=bents)
   FlightLake.reflect(g,props.bent.c,x-v.x,sea+1,108,225,250,v.clock,.42,80)
  const nose=F.train(time)
  g.save();g.beginPath();g.rect(l-v.x-2,0,r-l,v.H);g.clip()
  if(nose!=null)for(let i=0;i<track.cars;i++){
   const x=X(nose-(i+1)*track.car)-v.x
   if(x<v.w&&x>-track.car*far)g.drawImage(props.car.c,snap(x),snap(y-props.car.c.height*.75-1),props.car.c.width*.75,props.car.c.height*.75)
  }
  g.restore()
  if(nose!=null&&v.night){
   const x=X(nose)-v.x,q=g.createLinearGradient(x,0,x+230,0);q.addColorStop(0,'#ffe9a088');q.addColorStop(1,'#ffe9a000')
   g.fillStyle=q;g.beginPath();g.moveTo(x,y-34);g.lineTo(x+230,y-66);g.lineTo(x+230,y+8);g.lineTo(x,y-26);g.fill()
  }
 }
 function portals(g,v){
  const y=Y(200,track.y)-v.y
  for(const [x,d] of [[track.l,-30],[track.r,34]]){const u=X(x)-v.x+d;if(u>-90&&u<v.w+90)blit(g,art.props.portal,u,y-8)}
 }
 // ---- the end of the porch
 // The boards run on past the painted room to an open landing. The posts
 // that carry it stand on the hill, behind the nearest trees.
 const edge=y=>1899+max(0,y-287)*.93
 function posts(g,v){
  const {x:cx,y:cy,w,night}=v
  if(cx>2320)return
  const tint=(a,b)=>night?b:a
  g.save();g.translate(-snap(cx),-snap(cy))
  const bottom=562
  for(const x of [1500,1790,2085]){
   const top=bottom
   g.fillStyle=tint('#20111e','#080d1c');g.fillRect(x,top,27,900)
   g.fillStyle=tint('#54252a','#1c1a2b');g.fillRect(x+2,top,22.5,900)
   g.fillStyle=tint('#924424','#352c3a');g.fillRect(x+2,top,7.5,900)
   const shade=g.createLinearGradient(0,bottom,0,bottom+190);shade.addColorStop(0,'#140a18dd');shade.addColorStop(1,'#140a1800')
   g.fillStyle=shade;g.fillRect(x,top,27,900)
  }
  g.restore()
 }
 function deck(g,v,scene,late){
  const {x:cx,y:cy,w,night}=v
  if(cx>2320)return
  const tint=(a,b)=>night?b:a
  g.save();g.translate(-snap(cx),-snap(cy))
  g.save();g.beginPath()
  g.moveTo(-9,-40);g.lineTo(1899,-40);g.lineTo(1899,287);g.lineTo(edge(540),540);g.lineTo(-9,540);g.closePath();g.clip()
  // Continue the boards by turning the last stretch around. The seam runs
  // under the final post.
  g.save();g.translate(3838,0);g.scale(-1,1);g.beginPath();g.rect(1500,284,419.25,256);g.clip()
  scene.floor(g);g.restore()
  g.save();g.beginPath();g.rect(-9,-9,1928.25,560);g.clip();scene.front(g);g.restore()
  if(late[0]){g.fillStyle='#ee702020';g.fillRect(-9,-40,2329,600)}
  if(late[1]){g.fillStyle='rgba(26,20,56,'+late[1]*.34+')';g.fillRect(-9,-40,2329,600)}
  g.restore()
  // Fascia along the cut ends and across the front.
  const poly=(c,...a)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);g.closePath();g.fill()}
  const ink=tint('#20111e','#080d1c'),e=edge(540)
  poly(ink,1899,286,1906,286,e+8,541,e+8,563,e-2,563,e-2,540)
  poly(tint('#72352a','#282336'),1901,288,1904,287,e+5,541,e+5,560,e+1,560)
  poly(tint('#ffad46','#6e85b8'),1899,286,1901.5,286,e+2.5,541,e,541)
  if(late[1])poly('rgba(26,20,56,'+late[1]*.5+')',1899,286,1906,286,e+8,541,e+8,563,e,563,e,541)
  g.fillStyle=ink;g.fillRect(cx-9,540,e-cx+15,24)
  g.fillStyle=tint('#72352a','#282336');g.fillRect(cx-9,543,e-cx+12,18)
  g.fillStyle=tint('#d77b36','#55618a');g.fillRect(cx-9,543,e-cx+12,2.25)
  g.fillStyle=tint('#54252a','#1c1a2b');for(let x=floor(cx/96)*96;x<e-20;x+=96){g.fillRect(x,546,1.5,15);g.fillRect(x+20,552,44,.75)}
  // The gable end of the roof, and the shingles above it on a tall screen.
  if(cy<0){
   g.fillStyle=tint('#2b1822','#0b1024');g.fillRect(cx-9,cy-9,1911-cx+9,-cy+9)
   for(let y=-9,j=0;y>cy-12;y-=12,j++)for(let x=floor(cx/27)*27-(j%2)*13.5;x<1909;x+=27){
    const n=noise(floor(x/13.5),j),ww=min(25.5,1909-x)
    g.fillStyle=n<.3?tint('#4a2a2e','#161c38'):n<.75?tint('#5d3533','#1d2544'):tint('#74443a','#293358')
    g.fillRect(x,y,ww,10.5);g.fillStyle=tint('#9b6248','#43547e');g.fillRect(x,y,ww,.75)
   }
  }
  g.fillStyle=ink;g.fillRect(1896,min(cy,-9),16.5,55-min(cy,-9))
  g.fillStyle=tint('#924424','#352c3a');g.fillRect(1898,min(cy,-9),12,52-min(cy,-9))
  g.fillStyle=tint('#ffad46','#6e85b8');g.fillRect(1898,min(cy,-9),2.25,52-min(cy,-9))
  g.restore()
 }

 function landscape(g,v,s,q){
  const {x:cx,y:cy,w,H,night,clock,horizon}=v,sea=level-cy
  const base=snap(horizon+(sea-horizon)*.06)
  const tall=max(0,round((H-540)*.33))
  if(!art){simple(g,v,base,sea);return}
  const progress=clamp((cx-hand+500)/(last-hand)),room=max(0,(2460-w*4/3)/2-4)
  const drift=mix(-1,1,progress)*min(330,room)/.88
  const b=art.back
  if(b.canvas.width!==round(w*4/3)||b.canvas.height!==ceil(base*4/3)+2){
   b.canvas.width=round(w*4/3);b.canvas.height=ceil(base*4/3)+2
   b.scale(4/3,4/3);b.imageSmoothingEnabled=false
  }
  GlideSky.draw(b,art.sky,{w,base:base-tall,top:tall,drift,t:clock,night,rain:s.rain,dusk:q.dusk,calm:s.calm})
  const air=ValleyDay.at(s),gold=!night&&(s.minute<510||s.minute>1020)
  skies(b,air,s,{w,base,clock,night,gold})
  g.drawImage(b.canvas,0,0,w,b.canvas.height*.75)
  FlightLake.draw(g,art.lake,{w,H,left:cx,mid:w*.4,night,base,horizon,level:sea,clock,sky:b.canvas})
  const mid=w*.4
  flat(g,v,base,sea)
  // Mist lies on the water and drifts in over the shore.
  if(air.fog>.02)WeatherArt.low(g,{fog:air.fog*.62},clock,night,gold,0,w,w/2-cx*.2,base+24,96)
  for(const p of art.strips){
   const x=p.x-cx*p.r+mid*(1-p.r),y=horizon*(1-p.r)+p.y-cy*p.r
   const ww=p.c.width*.75,hh=p.c.height*.75
   if(x>w||x+ww<0||y>H||y+hh<0||p.r===1)continue
   g.drawImage(p.c,snap(x),snap(y),ww,hh)
  }
 }
 // The porch looks out on the same sky. Storm cloud and valley fog go in
 // before the lake is drawn, so the water holds them too.
 function skies(b,air,s,{w,base,clock,night,gold}){
  // This is a much taller sky than a window's. Grow the cloud both ways, or
  // it hangs in long curtains.
  const u=max(1,base/150)
  b.save();b.scale(u,u)
  WeatherArt.high(b,air,clock,night,gold,0,w/u,w/u/2,base/u,0)
  b.restore()
  if(air.fog>.02){
   const pale=b.createLinearGradient(0,0,0,base),ink=night?'#6683b4':gold?'#efdccf':'#e6edf2'
   pale.addColorStop(0,ink+'55');pale.addColorStop(1,ink)
   b.save();b.globalAlpha*=air.fog*(night?.16:.42)
   b.fillStyle=pale;b.fillRect(0,0,w,base+2);b.restore()
  }
  WeatherArt.low(b,air,clock,night,gold,0,w,w/2,base,150)
 }
 // Level ground at the edge of the lake, row by row from the far shore to
 // the glass. It meets the water in one long curve of sand.
 function flat(g,v,base,sea){
  const {x:cx,w,H,night,clock,horizon}=v,mid=w*.4
  const sand=night?['#85b4cf','#517e97','#2b5372']:['#fff2c4','#ffda8d','#e9ad69']
  for(let row=snap(base+9);row<H;row+=1.5){
   const r=(row-horizon)/(sea-horizon),bend=(9*sin(1.7/r)+5*sin(5/r+1))*r
   const at=mid+(X(shore)-cx-mid)*r+bend
   if(at<=0)continue
   const beach=(118+22*sin(3.1/r))*r+7*r*noise(round(170/r),6),grass=min(w,at-beach)
   if(grass>0){
    const k=max(.5,r),u=floor((cx*r)/k)&511,vv=floor(170/r)&511
    for(let x=0,a=u;x<grass;){
     const n=min(512-a,(grass-x)/k);g.drawImage(art.field,a,vv,max(1,n),1,x,row,n*k,1.5);x+=max(1,n*k);a=0
    }
    g.fillStyle=night?'#0e354c55':'#2d6a3d38';g.fillRect(0,row,grass,1.5)
   }
   const lap=(night||v.calm?1:1)*(2+2*sin(clock*1.1+3/r))*r
   for(const [a,b,c] of [[0,.55,0],[.55,.86,1],[.86,1,2]]){
    const l=max(0,grass<0?at-beach+beach*a:grass+beach*a),e=min(w,at-beach+beach*b)
    if(e>l){g.fillStyle=sand[c];g.fillRect(snap(l),row,snap(e-l)+.75,1.5)}
   }
   g.fillStyle=night?'#a9d2f4':'#fffdf0';g.globalAlpha=.8;g.fillRect(snap(at+lap),row,snap(3*r+1.5),1.5);g.globalAlpha=1
  }
 }
 function nearby(g,v,time,q){
  const {x:cx,y:cy,w,H,night,clock}=v,sea=level-cy,{props}=art
  blit(g,props.nest,X(47.8)-cx,Y(47.8,-9.4)-cy)
  for(const p of art.strips){
   if(p.r!==1)continue
   const x=p.x-cx,y=p.y-cy
   if(x<w&&x+p.c.width*.75>0&&y<H)g.drawImage(p.c,snap(x),snap(y),p.c.width*.75,p.c.height*.75)
  }
  fire(g,v)
  const pier=X(94)-cx
  if(pier<w&&pier>-420){
   g.save();g.beginPath();g.rect(0,0,w,sea+3);g.clip();blit(g,props.pier,pier,Y(94,water+1.3)-cy);g.restore()
   FlightLake.reflect(g,props.pier.c,pier-6,sea+3,375,82,82,clock,.4,48)
   blit(g,props.rowboat,X(105.9)-cx,sea+3+(v.calm?0:sin(clock*1.3)*1.4))}
  trestle(g,v,time)
  for(const i of art.isles){
   const x=i.x-cx,y=i.y-cy
   if(x>w||x+i.w<0)continue
   FlightLake.reflect(g,i.c,snap(x),snap(sea),i.w,i.h,i.line,clock,.55,90)
   g.drawImage(i.c,snap(x),snap(y),i.w,i.h)
   foam(g,x+5,x+i.w-5,sea,clock,night)
  }
  portals(g,v)
  const bx=X(F.boat(time))-cx
  if(bx>-150&&bx<w+150){
   const bob=v.calm?0:sin(clock*1.1)*1.6
   FlightLake.reflect(g,props.boat.c,bx-78,sea+1,172,248,310,clock,.5,110)
   blit(g,props.boat,bx,Y(113,water+.9)-cy+bob);foam(g,bx-60,bx+76,sea+1,clock,night)
  }
 }
 function foam(g,a,b,y,t,night){
  g.fillStyle=night?'#9cc8f0':'#fffbe2'
  for(let i=0,x=a;x<b;i++,x+=9){
   const k=sin(i*2.7+t*1.7)
   if(k<-.25)continue
   g.globalAlpha=.35+.4*k;g.fillRect(snap(x),snap(y+sin(i*5)*1.2),snap(4+5*abs(k)),1.5)
  }
  g.globalAlpha=1
 }
 // When a phone has no room for the painted strips, the same hill in flat
 // colour is still a place to fly.
 function simple(g,v,base,sea){
  const {w,H,x:cx,y:cy,night}=v
  const wash=(y,b,...c)=>{const q=g.createLinearGradient(0,y,0,b);c.forEach((k,i)=>q.addColorStop(i/(c.length-1),k));return q}
  g.fillStyle=wash(0,base,...(night?['#030c2b','#345490','#886d88']:['#196ad0','#9edbff','#ffedd2']));g.fillRect(0,0,w,base)
  for(let i=0;i<3;i++){
   g.fillStyle=(night?['#324d81','#192f5e','#0b213e']:['#629eda','#327bb1','#144e69'])[i]
   for(let x=0;x<w;x+=3){const p=x+cx*(.02+.02*i)+i*137,h=70-20*i+20*cos(.018*p)+9*sin(p*.05)+3*sin(p*.4);g.fillRect(x,base-h,3,h)}
  }
  g.fillStyle=wash(base,H,...(night?['#123368','#08264a']:['#369fdf','#097c9b']));g.fillRect(0,base,w,H-base)
 }
 function plainLand(g,v,time){
  const {w,H,x:cx,y:cy,night}=v,sea=level-cy,{train,boat}=F
  const box=(x,y,ww,h,c)=>{g.fillStyle=c;g.fillRect(snap(x),snap(y),snap(ww),snap(h))}
  for(let x=0;x<w;x+=3){
   const m=back(x+cx),y=hillY(x+cx)-cy
   if(m>=shore&&F.wet(m))continue
   box(x,y,3,m<shore?H-y+2:sea-y,m>86&&m<shore?(night?'#517e97':'#f4b776'):night?'#0e354c':'#397635')
   box(x,y,3,2.25,night?'#4a7d8a':'#d5cb50')
  }
  for(const t of trees){
   const x=X(t.x)-cx,y=Y(t.x,t.base)-cy,h=t.h*far
   if(x<-60||x>w+60)continue
   for(let i=0;i<8;i++){const r=(i+1)/8*h*.24;box(x-r,y-h+i*h/8,r*2,h/8+1,night?'#0a304a':i%2?'#145740':'#0f423e')}
  }
  const wood=night?'#3a3a5c':'#a85c36'
  box(X(46.6)-cx,Y(47,-9.4)-cy,86,9,wood);box(X(47.6)-cx,Y(47,-9.4)-cy,12,400,wood)
  box(X(94)-cx,Y(94,water+1.3)-cy,360,7,wood)
  box(X(track.l)-cx,Y(200,track.y)-cy,(track.r-track.l)*far,8,wood)
  const b=X(boat(time))-cx;box(b-95,Y(113,water+.9)-cy,180,30,'#b43a2a');box(b+8,Y(113,water+.9)-cy-200,4,200,wood)
  const n=train(time);if(n!=null)box(X(n-track.long)-cx,Y(200,track.roof)-cy,track.long*far,92,'#c2402c')
 }

 /* q carries the flight, the clock and three painters from the porch: the
    room in front of the view, its bare boards, and whoever is standing on it. */
 function draw(g,s,p,q){
  if(!art&&!plain||art&&art.night!==q.dark){
   clear()
   try{art=build(q.dark)}
   catch(error){clear();plain=true;console.warn('Using lightweight valley scenery',error)}
  }
  const {w,H,flight:f,dark,t}=q,c=view(w,H),clock=s.calm?0:t
  const v={x:c.x,y:c.y,w,H,night:dark,clock,calm:s.calm,horizon:H*.33}
  // The train and the boat keep the time the flight model uses.
  const time=q.time
  landscape(g,v,s,q)
  posts(g,v)
  if(art)nearby(g,v,time,q);else plainLand(g,v,time)
  // The painted valley is a clear noon or a clear night. Give it the hour
  // and the weather. The porch is under a roof, so its boards keep their
  // colour in the rain, and the plane stays bright enough to follow.
  const u=WeatherArt.hour(s)
  if(!dark)WeatherArt.overcast(g,0,0,w,H,u.rain)
  if(s.rain>.03){
   g.fillStyle=dark?'#779ad17d':'#c0e0f876'
   for(let i=0;i<w*s.rain*.42;i++){
    const y=(i*227+clock*383)%(H+10)
    g.fillRect(snap((i*73.6-c.x*.4%w+w+y*.079)%w),snap(y),.75,6)
   }
  }
  if(!dark){WeatherArt.lowSun(g,0,0,w,H,u.low,u.dawn);WeatherArt.moonlight(g,0,0,w,H,u.night)}
  // The porch warms and dims at dusk just as the room does. With the
  // valley's nightfall on it, whoever stood there seemed to glow.
  deck(g,v,q.scene,!dark&&[q.dusk||s.minute>=1020,u.night])
  if(s.rain){g.fillStyle='rgba(31,47,84,'+s.rain*.23+')';g.fillRect(0,0,w,H)}
  // Whoever is on the porch already stands in the room's own light.
  if(c.x<=2320){g.save();g.translate(-snap(c.x),-snap(c.y));q.scene.people(g);g.restore()}
  plumes(g,v,f)
  if(f)paper(g,p,f,v,q,time)
  if(q.stick)stick(g,q.stick)
 }
 // The sheet, its shadow and what becomes of it where it lands.
 function paper(g,p,f,v,q,time){
  const {x:cx,y:cy,night,clock}=v,calm=v.calm
  let x=X(f.x)-cx,y=Y(f.x,f.y)-cy
  const land=f.hit?clamp(q.age/.45):0,spot=f.hit&&F.spots.find(s=>s.id===f.hit)
  // A plane on a boat or a train goes where they go.
  if(spot?.at){const at=spot.at(time);if(at==null)return;x=X(at+f.seat)-cx;if(f.hit==='train'&&at+f.seat>track.r)return}
  x+=q.grip.x;y+=q.grip.y
  let a=f.theta,roll=atan2(sin(f.roll),cos(f.roll))
  const under=ground(f.x),clear=f.y-under,wet=F.wet(f.x)
  if(f.hit){
   const hop=sin(land*PI)*(1-land*.5)*(calm?0:7),tilt=f.hit==='trees'?-.5:f.hit==='nest'?.12:f.hit==='meadow'?-.12:-.03
   a=mix(atan2(sin(a),cos(a)),tilt,land);roll=mix(roll,f.hit==='trees'?.5:0,land)
   y-=hop+(f.hit==='trees'?0:7*land)
   if(f.hit==='water'||f.hit==='boat')y+=calm?0:sin(clock*(f.hit==='boat'?1.1:2.2))*1.6*land
   if(f.hit==='trees')y+=land*10
   if(f.hit==='water'&&!calm)x+=clamp(f.u*7,0,30)*land*(2-land)
  }
  if(f.x>F.porch){
   const sy=(wet?level:Y(f.x,under))-cy,fade=clamp(1-clear/9)
   if(fade>.02&&f.hit!=='trees'&&!spot){
    g.fillStyle=wet?(night?'#020a22':'#06364e'):(night?'#020819':'#17271c');g.globalAlpha=.45*fade
    g.beginPath();g.ellipse(x,sy+(wet?4:2),15+10*(1-fade),wet?2.6:3.4,0,0,2*PI);g.fill();g.globalAlpha=1
    if(wet&&!f.hit&&clear<1.5){
     // The wing pushes a crease along the water when it is this low.
     g.fillStyle=night?'#a9d2f4':'#f2fdff'
     for(let i=0;i<7;i++){g.globalAlpha=.6*(1-clear/1.5)*(1-i/8);g.fillRect(snap(x-14-i*13-(clock*60+i*5)%9),snap(sy+3+(i%3)*1.5),snap(9-i),.75)}
     g.globalAlpha=1
    }
   }
  }
  if(f.hit==='water'){
   g.strokeStyle=night?'#82c5de':'#ecfffe';g.lineWidth=1.5
   for(let i=0;i<3;i++){
    const k=calm?.4+i*.2:(clock*.5+i/3)%1
    g.globalAlpha=.75*(1-k)*land;g.beginPath();g.ellipse(x,level-cy+5,18+k*46,3+k*7,0,0,2*PI);g.stroke()
   }
   g.globalAlpha=1
   if(!calm&&land<1){g.fillStyle=night?'#98c7ee':'#e2fbff';for(let i=0;i<14;i++)g.fillRect(snap(x+(i-7)*5*(.4+land)),snap(level-cy-sin(land*PI)*(8+i%5*6)),1.5,2.25)}
  }
  // A loop or a fast dive leaves a pale thread of air behind it.
  if(!f.hit&&f.trail&&!calm){
   g.fillStyle=night?'#cfe6ff':'#fffbe6'
   for(let i=1;i<f.trail.length;i++){
    const [ax,ay,k]=f.trail[i-1],[bx,by]=f.trail[i],n=max(1,ceil(Math.hypot(X(bx)-X(ax),Y(bx,by)-Y(ax,ay))/2.2))
    g.globalAlpha=.75*k*i/f.trail.length
    if(g.globalAlpha>.02&&k>.05)for(let j=0;j<n;j++)g.fillRect(snap(mix(X(ax),X(bx),j/n)-cx),snap(mix(Y(ax,ay),Y(bx,by),j/n)-cy),1.5,.75)
   }
   g.globalAlpha=1
  }
  PlaneArt.paper(g,p,x,y,a,roll,night,1,0,q.flex,null)
 }
 function stick(g,s){
  if(s.travel<=5)return
  const r=s.span*s.scale,dy=-s.nose*r
  g.strokeStyle='#ffedc897';g.fillStyle='#30232c6b';g.lineWidth=1.5
  g.beginPath();g.roundRect?.(s.cx-13,s.cy-r-13,26,2*r+26,13);g.fill();g.stroke()
  g.fillStyle='#ffedc8cc';g.beginPath();g.arc(s.cx,s.cy+dy,10,0,PI*2);g.fill()
 }
 return {draw,clear,follow,rewind,place,start,view,model:{X,Y,edge,level,hand,boards,last}}
})()
