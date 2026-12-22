/* The view over the junction from the lever frame. Scenery is painted once
   for the light, then the blades, signals and trains move over it. */
window.JunctionView=(()=>{
 'use strict'
 const {min,max,abs,floor,round,sin,cos,PI}=Math
 const W=558,H=198,{EAST,WEST,rows,legs}=Junction
 const ink='#241625'
 function make(kit,leverInk){
  const {rect,box,line,poly,oval,ring,glow,grad,text,rivet,canvas,pr}=kit
  const snap=x=>SceneRaster.snap(x)
  const scaled=(w,h,paint)=>{
   const c=canvas(round(w*4/3),round(h*4/3)),g=c.getContext('2d')
   g.scale(4/3,4/3);g.imageSmoothingEnabled=false;paint(g);return c
  }
  const plate=(name,crop,w,h,clear)=>{
   const art=Discover.art(name)
   return art&&SceneRaster.prepare(art,round(w*4/3),round(h*4/3),crop,clear)
  }
  // Sleepers lie flat to the eye, so the two rails sit close together.
  function trace(g,road,a,b,dy,w,col){
   g.beginPath()
   const n=max(1,Math.ceil(abs(b-a)/3))
   for(let i=0;i<=n;i++){const x=a+(b-a)*i/n;g.lineTo(x,Junction.height(road,x)+dy)}
   g.lineWidth=w;g.strokeStyle=col;g.stroke()
  }
  const spans=[['mill',232,W+4],['platform',176,W+4],['west',-4,W+4],['east',-4,W+4],['quay',382,-4],['mill',112,170],['quay',446,390]]
  function permanentWay(g){
   for(const [road,a,b] of spans){
    trace(g,road,a,b,1,14,'#3b273466')
    trace(g,road,a,b,1,10,'#6d565d')
    for(let x=min(a,b);x<max(a,b);x+=2)for(let j=0;j<2;j++){
     const n=x*7+j*31+rows[road],y=Junction.height(road,x)+pr(n)*11-4.5
     rect(g,snap(x+pr(n+5)*2),snap(y),1.5,.75,j?'#a78f88':'#382a36')
    }
   }
   for(const [road,a,b] of spans)for(let x=floor(min(a,b)/8)*8;x<max(a,b);x+=8){
    const y=snap(Junction.height(road,x))
    rect(g,x,y-3,3.75,9,'#2a1a20');rect(g,x,y-3,3,8.25,'#84502d');rect(g,x,y-3,3,.75,'#cf8b4c')
   }
   for(const [road,a,b] of spans)for(const dy of [-1.5,3.75]){
    trace(g,road,a,b,dy+.75,1.5,'#2c1c23');trace(g,road,a,b,dy,1.5,'#a97c5c')
   }
  }
  function sawmill(g){
   // Open front, corrugated roof and a saw bench in the shade.
   const x=334,y=22
   rect(g,x-2,63,112,5,'#20131a77')
   rect(g,x,y+10,106,33,ink)
   for(let i=0;i<13;i++){
    rect(g,x+1.5+i*8,y+12,7.25,30,['#a45c2c','#93502a','#b46a33'][i%3])
    rect(g,x+1.5+i*8,y+12,.75,30,'#d58a49')
   }
   rect(g,x+24,y+17,58,26,ink);rect(g,x+25.5,y+18.5,55,24.5,'#33212a')
   rect(g,x+25.5,y+18.5,55,5,'#1d131d')
   poly(g,'#221620',x-7,y+13,x+4,y-9,x+102,y-9,x+113,y+13)
   poly(g,'#a83f2b',x-5,y+11.5,x+5,y-7.5,x+101,y-7.5,x+111,y+11.5)
   for(let i=0;i<20;i++){
    const u=x+5+i*4.9,v=x-5+i*5.9
    line(g,u,y-7,v,y+11,.75,i%3?'#6d2730':'#e07b4b')
    if(i%4===1)poly(g,'#7c2f2f88',u,y-7,u+4.9,y-7,v+5.9,y+11,v,y+11)
   }
   rect(g,x-5,y+10.5,116,1.5,'#e59359');rect(g,x+5,y-8,96,.75,'#f0a366')
   rect(g,x+88,y-20,7,13,ink);rect(g,x+89,y-19,5,12,'#8b8078');rect(g,x+89,y-19,1.5,12,'#d8c5a4');rect(g,x+87,y-21,9,2.25,'#4b3b41')
   rect(g,x+27,y+36,40,3,'#c9853f');rect(g,x+27,y+36,40,.75,'#ffd087');rect(g,x+31,y+39,3,4,'#6b3d28');rect(g,x+61,y+39,3,4,'#6b3d28')
  }
  function platformEdge(g){
   rect(g,296,85,W-296,10,'#2b1a22');rect(g,297,80,W-297,10,'#a9663b')
   for(let i=0;i<9;i++)rect(g,297,81+i*1.05,W-297,.5,i%2?'#c98450':'#8b4d2f')
   rect(g,297,88,W-297,2,'#ffe3a4');rect(g,297,90,W-297,4.5,'#6d3f30')
   for(let x=300;x<W;x+=13)rect(g,x,91,3,5,'#3e2529')
  }
  function quayside(g){
   // The inlet comes up to the piles below the front siding.
   const water=plate('roadlake',[640,480,900,210],252,18)
   g.save();g.beginPath();g.moveTo(0,190);g.lineTo(236,190);g.lineTo(252,198);g.lineTo(0,198);g.clip()
   if(water)g.drawImage(water,0,186,252,18);else rect(g,0,186,252,18,'#2b74b8')
   rect(g,0,190,252,1.5,'#173a5dc0');g.restore()
   rect(g,54,185,150,6,ink);rect(g,55,185,148,4.5,'#a5673b');rect(g,55,185,148,.75,'#ecb070')
   for(let x=62;x<200;x+=22){rect(g,x,185,4.5,13,ink);rect(g,x+.75,185,2.25,13,'#7d4a30')}
  }
  let base
  function backdrop(){
   const sky=plate('roadlake',[380,250,1240,232],W,66)
   const trees=plate('roadgrove',[0,130,1672,767],210,84,true)
   const soil=plate('shed',[250,706,1050,226],W,H-56)
   const halt=plate('roadstops',[1664,140,484,456],62,58,true)
   return scaled(W,H,g=>{
    rect(g,0,0,W,H,'#6b9ac4')
    if(sky)g.drawImage(sky,0,-4,W,66)
    if(trees){
     g.drawImage(trees,-34,-20,210,84);g.drawImage(trees,128,2,160,64)
     g.save();g.translate(W+42,0);g.scale(-1,1);g.drawImage(trees,0,-12,190,76);g.restore()
    }
    if(soil)g.drawImage(soil,0,58,W,H-58);else rect(g,0,58,W,H-58,'#b27a4d')
    // Settle the painted gravel so the rails and trains stand forward.
    rect(g,0,58,W,H-58,'#8d684c8c')
    // Grass along the cess and between the roads, clear of the ballast.
    rect(g,0,57,W,3,'#4d5a2b')
    for(let i=0;i<560;i++){
     const x=pr(i*3)*W,band=[62,87,113,139,165,191][i%6],y=band+pr(i+77)*4-1
     if(i%6===5&&x<262)continue
     const h=1.5+pr(i+9)*4
     rect(g,snap(x),snap(y-h),.75,h,i%4?'#62712d':'#b5b145');if(i%3===0)rect(g,snap(x)+.75,snap(y-h*.6),.75,h*.6,'#3e4d29')
    }
    quayside(g);permanentWay(g)
    sawmill(g)
    platformEdge(g)
    if(halt)g.drawImage(halt,490,32,62,58)
   })
  }
  // Locomotives and wagons are drawn once, facing east.
  const stock=new Map()
  function vehicle(name){
   if(!stock.has(name))stock.set(name,scaled(42.75,35.625,g=>{g.scale(1.1875,1.1875);g.translate(18,26);paints[name](g)}))
   return stock.get(name)
  }
  function bogies(g,xs,col='#805439'){
   rect(g,-14.5,-5,29,2.25,ink)
   for(const x of xs){oval(g,x,-2,3,3,ink);oval(g,x,-2,2.1,2.1,col);rect(g,x-.75,-2.75,1.5,1.5,'#241822')}
   rect(g,-17.5,-5.25,4,1.5,ink);rect(g,14,-5.25,4,1.5,ink)
  }
  function engine(body,shade,shine,stripe){return g=>{
   bogies(g,[-10,-3.5,3,10],stripe)
   box(g,-15,-22,12,18,1.5,ink);rect(g,-14,-19,10,13.5,shade);rect(g,-14,-19,10,8,body)
   rect(g,-12.5,-17,6.5,6,ink);rect(g,-11.75,-16.25,5,4.5,'#ffc765')
   rect(g,-17,-22.5,16,3,ink);rect(g,-16,-22,14,1.2,shine)
   box(g,-4,-17,19,13,2,ink)
   rect(g,-3.5,-16,17.5,10.5,grad(g,-16,10.5,shine,body,body,shade))
   for(const x of [1,7,12])rect(g,x,-16,1.2,10.5,stripe)
   box(g,8,-23,6,8,1,ink);rect(g,9,-22,3.75,6.5,'#4b4149');rect(g,7.5,-24,7,2.25,ink);rect(g,8.25,-23.6,5.25,.75,'#d7a566')
   box(g,1,-20,4.5,5,1.5,ink);rect(g,1.75,-19.25,3,3.5,'#e6ab55')
   oval(g,15,-12,2.3,2.8,ink);oval(g,15.3,-12,1.6,2,'#ffefb0')
   poly(g,ink,12,-5,17.5,0,12,0);line(g,-10,-2,3,-2,1.2,'#e0b273')
  }}
  function coach(body,shade,line1,curtains){return g=>{
   bogies(g,[-11.5,-6.5,6.5,11.5])
   box(g,-16,-20,32,15.5,1.5,ink);rect(g,-15,-18,30,12.5,shade);rect(g,-15,-18,30,9.5,body)
   rect(g,-15.5,-21,31,3,ink);rect(g,-15,-20.6,30,1.2,'#b3a693')
   for(let i=0;i<5;i++){
    const x=-13.5+i*5.7
    rect(g,x,-16.5,4.5,6,ink);rect(g,x+.75,-15.75,3,4.5,i===curtains?'#8f3424':'#ffc765');if(i!==curtains)rect(g,x+.75,-15.75,3,1.2,'#fff0b6')
   }
   rect(g,-15,-9,30,1.2,line1)
  }}
  const paints={
   expressEngine:engine('#2f7255','#174534','#83bd86','#e3ad56'),
   expressCar:coach('#2b5f4b','#163d30','#e2b364',3),
   localEngine:engine('#b73a29','#6d1d23','#f58a59','#f0c67a'),
   localCar:coach('#c3452c','#efd29a','#8a2523',-1),
   timberEngine:engine('#4a4b57','#24232f','#9b9aa0','#c08a4d'),
   timberCar(g){
    bogies(g,[-11,-6,6,11]);rect(g,-15.5,-6.5,31,2,'#7b4a30');rect(g,-15.5,-6.5,31,.6,'#cc8c55')
    for(const [x,y] of [[0,-9],[0,-13],[0,-17]]){
     const w=y===-17?22:29
     box(g,-w/2,y-1.8,w,4.5,2,ink);rect(g,-w/2+1,y-1.1,w-3,3,'#8f5530');rect(g,-w/2+1,y-1.1,w-3,.8,'#c98a4e')
     oval(g,w/2-1,y+.4,1.8,1.9,'#f3c987');oval(g,w/2-1,y+.4,.8,.9,'#a9683a')
    }
    for(const x of [-11,10])rect(g,x,-18,1.5,12.5,'#3b3340')
   },
   timberCarEmpty(g){bogies(g,[-11,-6,6,11]);rect(g,-15.5,-6.5,31,2,'#7b4a30');rect(g,-15.5,-6.5,31,.6,'#cc8c55');for(const x of [-11,10])rect(g,x,-16,1.5,10.5,'#3b3340')},
   boatEngine:engine('#2b6c98','#17395f','#84c4dd','#f0dcae'),
   boatCar(g){paints.boatCarEmpty(g);g.save();g.translate(0,-7);boat(g);g.restore()},
   boatCarEmpty(g){bogies(g,[-11,-6,6,11]);rect(g,-15.5,-6.5,31,2,'#4b5866');rect(g,-15.5,-6.5,31,.6,'#a5bac0');for(const x of [-9,8])poly(g,'#83502f',x-2,-6,x,-9,x+2,-6)}
  }
  function boat(g){
   poly(g,ink,-14,-9,15,-9,11,0,-10,0)
   poly(g,'#f0dfba',-12.5,-8,13.5,-8,10.5,-3,-10.6,-3);poly(g,'#ca4a2f',-10.7,-3.2,10.6,-3.2,9.5,-.8,-9.5,-.8)
   rect(g,-13,-9.4,27,1.5,'#925832');rect(g,-13,-9.4,27,.6,'#e9ae6b')
  }
  function traveller(g,x,y,i,t,calm){
   const coat=['#355e86','#a43b38','#d5953c','#4b7146'][i%4],bob=calm?0:sin(t*1.7+i*2.1)>.9?.75:0
   oval(g,x,y,3.4,1,'#28182077')
   rect(g,x-1.9,y-4,1.5,4,'#2b2433');rect(g,x+.4,y-4,1.5,4,'#2b2433')
   box(g,x-3,y-10.5-bob,6,7.3,1.2,ink);rect(g,x-2.2,y-9.8-bob,4.4,6,coat)
   box(g,x-2.4,y-15.3-bob,4.8,5.3,1.5,ink);rect(g,x-1.6,y-13.8-bob,3.2,3.2,'#e5a878');rect(g,x-2.2,y-15-bob,4.4,1.8,i%2?'#6b3b28':'#33242d')
   if(i%3===0){rect(g,x+3.4,y-3.6,4,3.6,ink);rect(g,x+4,y-3,2.8,2.4,'#b06f38')}
  }
  // Semaphore. The arm hangs level at danger and lifts to clear.
  function signal(g,dir,lift,flash,dark){
   const x=Junction.signalX[dir]-dir*2,y=dir===EAST?168:140,top=y-54
   oval(g,x,y,5,1.6,'#22151e88')
   rect(g,x-2,top,4,54,ink);rect(g,x-1.2,top+1,1.6,52,'#efe1c2');rect(g,x+.4,top+1,.9,52,'#96897f')
   rect(g,x-3,y-12,6,12,ink);rect(g,x-2.2,y-11,4,11,'#4b4149');poly(g,ink,x-3,top+1,x,top-5,x+3,top+1)
   const col=lift>.5?'#53ff93':'#ff4626'
   g.save();g.translate(x,top+7);g.scale(-dir,1);g.rotate(-lift*.82)
   if(flash)box(g,-3,-5.5,30,11,3,'#fff0a4c0')
   box(g,-1,-4,26,8,1,ink);rect(g,0,-3,24,6,'#d7321f');rect(g,0,-3,24,1.2,'#ff8355');rect(g,16,-3,3.5,6,'#fff0cf')
   g.restore()
   oval(g,x+dir*4.5,top+8,3.4,3.4,ink);oval(g,x+dir*4.5,top+8,2.3,2.3,col)
   return [x+dir*4.5,top+8,col]
  }
  // A disc by each set of blades has the enamel of the lever that works it.
  const targets=[[Junction.CROSS,109,143],[Junction.MILL,228,90.5],[Junction.QUAY,449,117]]
  function disc(g,i,x,y,on,flash){
   const [shade,fill,shine]=leverInk[i]
   rect(g,x-.75,y-2,1.5,9,ink)
   if(flash)oval(g,x,y-5,8,8,'#fff0a4c8')
   oval(g,x,y-5,5.2,5.2,ink);oval(g,x,y-5,4.2,4.2,shade);oval(g,x,y-5,3.6,3.6,fill)
   g.save();g.translate(x,y-5);g.rotate(on?-.75:0);rect(g,-3,-.8,6,1.6,shine);g.restore()
  }
  // The road that would be taken now. The blades give the shape, and a
  // cleared signal polishes the whole length.
  function openRoad(g,q,dir,clear){
   const road=Junction.roadFor(q,dir),a=Junction.signalX[dir],b=clear?dir===EAST?W+4:-4:dir===EAST?road==='east'?170:300:road==='quay'?320:390
   for(const dy of [-1.5,3.75])trace(g,road,a,b,dy,clear?2.25:1.5,clear?'#fff6b4':'#e8bd85')
   if(clear)trace(g,road,a,b,1,3,'#9dff8a4d')
  }
  const puffs=[]
  let last=0
  function smoke(g,q,t,calm,dark){
   const dt=min(.1,max(0,t-last));last=t
   if(calm){puffs.length=0;return}
   for(const train of q.trains){
    const [x,y]=place(train,0)
    if(x<-20||x>W+20)continue
    const rate=train.v>4?7:train.road?1.5:3
    if(pr(floor(t*60)+train.id*17)<dt*rate&&puffs.length<90)puffs.push({x:x+train.dir*13,y:y-29,age:0,drift:-train.dir*(2+train.v*.08),big:train.v<3&&!train.road?1.5:1})
   }
   for(let i=puffs.length-1;i>=0;i--){
    const p=puffs[i];p.age+=dt;p.x+=p.drift*dt*2;p.y-=dt*(13-p.age*4)
    if(p.age>1.7){puffs.splice(i,1);continue}
    const r=(2+p.age*4.4)*p.big
    g.globalAlpha=.62*(1-p.age/1.7)
    for(const [dx,dy,k,col] of [[0,1,1,dark?'#4c587c':'#a79fa8'],[-.5,-.3,.8,dark?'#7b86a8':'#f2e6da']])oval(g,snap(p.x+dx),snap(p.y+dy),r*k,r*k*.8,col)
   }
   g.globalAlpha=1
  }
  function place(train,i){
   const road=train.road||(train.dir===EAST?'east':'west')
   const x=Junction.xAt(train.dir,train.at-(i+.5)*Junction.pitch)
   const slope=(Junction.height(road,x+8)-Junction.height(road,x-8))/16
   return [x,Junction.height(road,x)+3,slope]
  }
  function drawTrain(g,train,t,calm){
   const n=Junction.kinds[train.kind].cars
   for(let i=n;i>=0;i--){
    const [x,y,slope]=place(train,i)
    if(x<-28||x>W+28)continue
    const gone=train.served&&(train.wait!==undefined&&train.wait<2.2)
    const art=vehicle(train.kind+(i?'Car'+(gone&&(train.kind==='timber'||train.kind==='boat')?'Empty':''):'Engine'))
    const jog=!calm&&train.v>8&&pr(floor(train.at/9)+i*7)>.8?.75:0
    g.save();g.translate(snap(x),snap(y-jog))
    oval(g,0,1,20,2.4,'#1c121b80')
    g.transform(1,slope*.72,0,1,0,0);if(train.dir===WEST)g.scale(-1,1)
    g.drawImage(art,-21.375,-30.875,42.75,35.625);g.restore()
   }
  }
  const badge={
   express(g){box(g,-9,-9,18,18,9,ink);oval(g,0,0,8,8,'#2f7255');text(g,'8',0,5.5,16,'#ffe9ad')},
   local(g){traveller(g,-3.4,8,0,0,true);traveller(g,4.4,8,1,0,true)},
   timber(g){for(const [x,y] of [[-4.6,4],[4.6,4],[0,-4]]){oval(g,x,y,5,5,ink);oval(g,x,y,4,4,'#a9683a');oval(g,x,y,2.8,2.8,'#f3c987');oval(g,x,y,1.1,1.1,'#a9683a')}},
   boat(g){g.save();g.translate(0,6);g.scale(.72,.95);boat(g);g.restore()}
  }
  // Small enamel cards show who has rung in, in the order they'll arrive.
  function cards(g,q,t,calm){
   for(const dir of [EAST,WEST]){
    const line=q.trains.filter(a=>a.dir===dir&&!a.road).sort((a,b)=>b.at-a.at).slice(0,3)
    line.forEach((train,i)=>{
     const drop=calm?0:max(0,1-train.at/20),x=dir===EAST?21+i*34:W-21-i*34,y=17-drop*36
     box(g,x-15.5,y-13,31,29,3,ink);box(g,x-14.5,y-13,29,27,2,'#ae7440');box(g,x-13,y-11.5,26,24,2,'#f4dca5')
     g.save();g.translate(x,y+.5);badge[train.kind](g);g.restore()
    })
   }
  }
  function draw(g,s,q,look){
   const {t,dark,gold,arms,flash,dog}=look,calm=s.calm
   base??=backdrop()
   g.save();g.beginPath();g.rect(0,0,W,H);g.clip();g.imageSmoothingEnabled=false
   g.drawImage(base,0,0,W,H)
   const trains=row=>q.trains.filter(train=>depth(train)===row).forEach(train=>drawTrain(g,train,t,calm))
   const at=name=>q.trains.find(train=>train.road===name&&train.wait>0)
   for(const dir of [EAST,WEST])openRoad(g,q,dir,q.levers[Junction.signalOf(dir)])
   // The blade spins while there is a trainload to cut.
   const sawing=at('mill'),spin=sawing&&!calm?t*21:0
   oval(g,381,57,7.5,7.5,ink);oval(g,381,57,6.4,6.4,'#aeb5b5')
   for(let i=0;i<8;i++){const a=spin+i*PI/4;rect(g,381+cos(a)*6-.75,57+sin(a)*6-.75,1.5,1.5,'#f8efd3')}
   oval(g,381,57,1.8,1.8,'#6b4a3f');rect(g,361,58,40,7,'#33212a');rect(g,361,58,40,2,'#c9853f')
   if(sawing&&!calm)for(let i=0;i<9;i++){const a=(t*2.3+i/9)%1;rect(g,snap(381-a*22),snap(56-sin(a*PI)*10+a*6),.75,.75,'#ffe19c')}
   // Everything delivered on this turn stays in the yard.
   const loads=q.loads||{}
   const logs=min(12,(loads.timber||0)*3)
   for(let i=0;i<logs;i++){
    const row=i<5?0:i<9?1:2,n=i-[0,5,9][row],x=296+row*3.4+n*7,y=64-row*5.6
    oval(g,x,y,3.9,3.6,ink);oval(g,x,y,3,2.8,'#e6b36c');oval(g,x,y,1.3,1.2,'#9c6036')
   }
   trains(0)
   const waiting=q.trains.some(train=>train.kind==='local'&&train.served&&!(train.wait>2.4))
   if(!waiting&&!q.done)for(let i=0;i<4;i++)traveller(g,398+i*19+pr(q.turn*4+i)*8,86,i,t,calm)
   trains(1);trains(2)
   for(const [i,x,y] of targets)if(i!==Junction.CROSS)disc(g,i,x,y,q.levers[i],flash===i)
   const lamps=[signal(g,WEST,arms[1],flash===1,dark)]
   trains(3)
   disc(g,Junction.CROSS,targets[0][1],targets[0][2]-2,q.levers[Junction.CROSS],flash===Junction.CROSS)
   trains(4)
   lamps.push(signal(g,EAST,arms[0],flash===0,dark))
   for(let i=0;i<min(5,loads.boat||0);i++){
    const x=26+i*44,y=195.5+(calm?0:sin(t*1.3+i)*.8)
    g.save();g.translate(x,y);g.scale(i%2?-1.05:1.05,1.05);boat(g);g.restore()
   }
   if(dog)Sprites.dog(g,dog.x,dog.y,{pose:'sit',dir:dog.dir,t:calm?0:t})
   smoke(g,q,t,calm,dark)
   if(dark){
    g.save();g.globalCompositeOperation='multiply';rect(g,0,0,W,H,'#7189b8');g.restore();rect(g,0,0,W,H,'#101c4926')
    glow(g,519,58,42,'#ffae348c');glow(g,381,52,40,'#ff9d3366')
    for(const train of q.trains)for(let i=0;i<=Junction.kinds[train.kind].cars;i++){
     const [x,y]=place(train,i)
     if(x<-20||x>W+20)continue
     if(!i){glow(g,x+train.dir*18,y-14,30,'#ffdf8b9c');oval(g,x+train.dir*18,y-14,2.2,2.2,'#fffbdc');rect(g,x-train.dir*10.5-2.6,y-19,5.25,5.25,'#ffc765')}
     else if(train.kind==='express'||train.kind==='local')for(let j=0;j<5;j++)if(train.kind==='local'||j!==3)rect(g,x+train.dir*(-13.3+j*6.77)-1.75,y-18.7,3.5,5.25,'#ffcb6e')
    }
   }else if(gold)rect(g,0,0,W,H,'#ff882521')
   for(const [x,y,col] of lamps){glow(g,x,y,dark?26:13,col+'96');oval(g,x,y,1.5,1.5,dark?'#ffffea':col)}
   if(s.rain>.05){
    g.globalAlpha=s.rain;rect(g,0,0,W,H,'#26336344')
    if(!calm)for(let i=0;i<70;i++){const y=(pr(i+8)*220+t*260)%220-10,x=(pr(i)*(W+40)-y*.15);line(g,x,y,x-1.5,y+9,.75,'#c4e6ff80')}
    g.globalAlpha=1
   }
   cards(g,q,t,calm)
   g.restore()
  }
  // Painter's order follows the rails under the engine.
  function depth(train){
   const y=place(train,0)[1]-3
   return y<87?0:y<113?1:y<139?2:y<165?3:4
  }
  // What was touched in the view, as the number of its lever.
  function hit(x,y){
   if(abs(x-102)<24&&y>104&&y<172&&!(abs(x-109)<11&&y>126&&y<150))return 0
   if(abs(x-456)<24&&y>76&&y<142&&!(abs(x-449)<9&&y>104&&y<124))return 1
   for(const [i,u,v] of targets)if(Math.hypot(x-u,y-v+5)<19)return i
   return -1
  }
  return {draw,hit}
 }
 return {W,H,make}
})()
