/* The morning worktop. All props, falling grains and reflections share the
   same 480 by 400 pixel surface. Glaze and hammered metal are lit from the
   upper left, in the spill of the little work lamp. */
window.CoffeeArt=(()=>{
 'use strict'
 const {PI,sin,cos,hypot,floor,round,min,max,abs,pow,sqrt}=Math,T=PI*2
 const clamp=x=>max(0,min(1,x)),mix=(a,b,t)=>a+(b-a)*t
 const ink='#291420',dark='#170f18',white='#fff8cc'
 const red=['#621926','#b72819','#ff5422','#ff7c39','#da3519','#a21d18','#5e1421','#9d2821','#47101d']
 const brass=['#42201d','#bc681d','#ffe799','#fff8cb','#e79835','#a04417','#54221b','#ffbc50','#823816']
 const coal=['#160f17','#3b2930','#775959','#957461','#433441','#271e29','#130f17','#453436','#21141d']
 const wood=['#501e1b','#c26726','#eea25c','#c77a38','#9f4320','#71301e','#a95022','#4b1d1a']
 const steel=['#422429','#ffa659','#ffe5ae','#fff9d2','#a67255','#543644','#2d212b','#ed9d5d','#61302c']
 const roasts=[['#501d10','#9f491d','#d67934','#ffbc54'],['#36121a','#6d2913','#a64e20','#e89745'],['#1f1014','#3e1b14','#6c2a19','#d66a2a']]
 let g,seed=0
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function paint(color,w){
  if(!w){g.fillStyle=color;g.fill()}
  else{g.lineWidth=w;g.strokeStyle=color;g.stroke()}
 }
 function stops(gr,c){
  for(let i=0;i<c.length;i++)gr.addColorStop(i/(c.length-1),c[i])
  return gr
 }
 const grad=(x,y,u,v,...c)=>stops(g.createLinearGradient(x,y,u,v),c)
 const horizontal=(x,r,c)=>grad(x-r,0,x+r,0,...c)
 const roundLight=(x,y,r,...c)=>stops(g.createRadialGradient(x,y,1,x,y,r),c)
 function ell(x,y,w,h,c,l,a=0){
  g.beginPath();g.ellipse(x,y,w,h,a,0,T);paint(c,l)
 }
 function arc(x,y,w,h,i,j,c,b=1){
  g.beginPath();g.ellipse(x,y,w,h,0,i,j);paint(c,b)
 }
 function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function path(c,p,l){
  g.beginPath();g.moveTo(p[0],p[1])
  for(let i=2;i<p.length;){
   if(p[i]==='q'){g.quadraticCurveTo(...p.slice(i+1,i+5));i+=5}
   else if(p[i]==='b'){g.bezierCurveTo(...p.slice(i+1,i+7));i+=7}
   else if(p[i]==='z'){g.closePath();i++}
   else{g.lineTo(p[i++],p[i++])}
  }
  paint(c,l)
 }
 function traced(p,c,w=2,e=ink){path(c,p);path(e,p,w)}
 function turn(x,y,a=0,s=1,s2=s){g.save();g.translate(x,y);g.rotate(a);g.scale(s,s2)}
 function shadow(x,y,w,h,f=1){
  turn(x,y,0,w,h);g.globalAlpha*=f
  ell(0,0,1,1,stops(g.createRadialGradient(0,0,.01,0,0,1),['#160819db','#170b1c9f','#2907157a','#25071600']))
  g.restore()
 }
 function star(x,y,r=1){
  rect(x-3*r,y,7*r,1,'#fff9bb99');rect(x,y-3*r,1,7*r,'#fff9bbe0')
  rect(x-r,y-r,2*r+1,2*r+1,'#ffffe2')
 }
 const cache=new Map()
 function canvas(w,h){
  const el=document.createElement('canvas');el.width=w;el.height=h
  return el
 }
 function texture(el,amount=8){
  const c=el.getContext('2d'),data=c.getImageData(0,0,el.width,el.height),d=data.data
  seed=120
  const p=new Float32Array(el.width+1)
  for(let n=0,j=0;n<d.length;n+=4,j++){
   if(!d[n+3])continue
   const k=j%el.width
   const v=(rand()-.5)*amount*1.65+.38*p[k]+.23*(p[k-1]||0);p[k]=v
   const x=v*(.35+d[n]*.003)
   for(let a=n;a<n+3;a++)d[a]=round((d[a]+x)/4)*4
  }
  c.putImageData(data,0,0)
 }
 function plate(key,x,y,w,h,fn,amount){
  if(!cache.has(key)){
   const old=g,s=seed,el=canvas(w,h);g=el.getContext('2d')
   g.translate(-x,-y);g.lineJoin='round';g.lineCap='round';seed=392
   fn();g.resetTransform();if(amount)texture(el,amount);cache.set(key,el);g=old;seed=s
  }
  g.drawImage(cache.get(key),x,y)
 }
 function cuff(x,y,r,h,d,c,edge=ink){
  turn(x,y)
  const p=[-r,0,'b',-r,-1.33*d,r,-1.33*d,r,0,r,h,'b',r,h+d*1.33,-r,h+d*1.33,-r,h,'z']
  traced(p,horizontal(0,r,c),1.8,edge)
  ell(0,0,r,d,grad(-r,-d,r,d,c[3],c[2],c[4],c[1]),1)
  ell(0,0,r-1,d-1,grad(-r,0,r,0,c[2],c[4],c[5]))
  arc(0,0,r-.5,d,.99,2.87,'#ffde83aa',1.3)
  arc(0,h-1,r-2,d,.49,2.78,'#210d2277',1.5)
  g.restore()
 }
 function bean(x,y,a,size,roast){
  const C=roasts[roast]
  turn(x,y,a,size)
  ell(1,1,9.5,6,'#230f13ba')
  ell(0,0,9,5.7,grad(0,-5,0,4,C[1],C[2],C[1],C[0]))
  ell(0,0,9,5.7,'#210d139a',1)
  arc(0,0,7.5,4.5,3.6,4.55,C[3],1.3)
  path(C[0],[-8,-1,'b',-2,-3,1,3,8,1],1.8)
  path(C[2],[-7,.5,'b',-3,-1,2,4,6,2],.8)
  g.restore()
 }
 function millBody(){
  shadow(29,209,121,55);shadow(8,206,85,45)
  cuff(0,146,67,61,29,coal)
  cuff(0,134,68,64,29,wood)
  for(let i=0;i<125;i++){
   const a=rand()*PI,x=sin(a)*64,y=cos(a)*29
   const k=rand()>.5?-1:1
   path(i%3?'#45101028':'#ffcb6847',[x*k,148+abs(y),'q',x*k-3,161+abs(y),x*k+1,154+abs(y)+rand()*43],rand()*1.65)
  }
  cuff(0,133,69,7,30,brass)
  cuff(0,48,72,82,32,coal)
  for(let i=0;i<86;i++){
   const a=PI*(i+1)/87,x=70*cos(a),y=32*sin(a)
   path('#0b0b147e',[x,64+y,x,127+y],1)
   path('#ffcb8c48',[x+sin(a)*.9,64+y,x+sin(a)*.9,126+y],.8)
  }
  cuff(0,47,73,15,32,coal)
  cuff(0,41,74,9,33,brass)
  cuff(0,5,73,35,33,coal)
  arc(0,8,72,33,1.85,3.11,'#ffdba6a1',1.5)
  arc(0,37,71,33,.38,2.79,'#eab06b80',1)
  for(const j of [-1,1]){
   const x=j*59
   ell(x,41,4,6,dark);ell(x,40,3,5,horizontal(x,3,brass));rect(x,38,1,5,ink)
  }
  ell(0,5,70,32,grad(-62,-12,64,35,'#4f2a20','#ffda83','#6c3326'))
  ell(0,5,65,29,grad(0,-18,0,27,dark,'#453036','#ae6442'))
  ell(0,8,55,23,'#170914')
  arc(0,4,71,33,3.4,4.74,white,1.8)
  star(-56,-16)
  // Stamped brass trademark inlaid in the catcher.
  turn(0,193,0,.71)
  ell(0,0,29,23,ink);ell(0,0,27,21,horizontal(0,27,brass))
  ell(0,0,24,18,'#322028')
  path('#f3be66',[-18,4,-6,-9,0,-3,6,-12,19,4,12,0,7,2,5,-4,0,4,-6,-5,-12,3],1.8)
  for(let i=0;i<3;i++)rect(-12+3*i,6+i*3,24-i*6,1,'#f3be66')
  g.restore()
 }
 // A folded cotton towel separates the brass and copper from the
 // honey-coloured worktop. Draw its warp, hem and exposed corner once.
 function towel(){
  const {box,dot,line,noise}=SceneRaster.pens(g)
  const p=SceneRaster.shape(g)(0,0)
  const edge=x=>round(358-.039*x+sin(x*.04)*1.2+sin(x*.084))
  p('#3114206e',41,98,386,64,450,335,442,355,64,379,52,372)
  p('#311522bc',47,75,396,58,453,340,445,349,58,373,49,368)
  p('#1b3b40',38,83,397,57,449,338,441,347,59,370,48,366)
  // The free end is doubled back beneath the top layer.
  for(let x=57;x<443;x++){
   const y=edge(x)
   box(x,y,1,9,'#274855')
   dot(x,y+7,'#10343f')
   dot(x,y+4,'#537780')
   if((x%6)<2)box(x,y+2,1,3,'#90a69a59')
  }
  for(let x=46;x<439;x++){
   const base=edge(x+5),start=round(63-x*.045+1.3*sin(x*.04))
   for(let j=0;j<7;j++){
    const y=start+round((base-start)*j/7),h=start+round((base-start)*(j+1)/7)-y
    box(x+j,y,2,h,'#2a5961')
    if(x%7===0)box(x+j,y,1,h,'#61949628')
   }
  }
  for(let x=49;x<436;x++){
   const a=x+6,base=edge(a),start=round(63-x*.045+1.3*sin(x*.04))
   dot(x,start,'#d9d3988a')
   box(a,base-4,1,5,'#123641');dot(a,base-3,'#526e69')
   for(const [v,w,c] of [[10,1,'#ffcb79'],[16,4,'#e18042'],[21,1,'#ffc578'],[24,1,'#ffc578']]){
    box(a,base-v,1,w,c)
    box(x,start+v-w,1,w,c)
   }
   if(x%6<3){dot(a,base-6,'#c3b982');dot(x,start+5,'#b8bea4')}
  }
  p('#1e4350',39,66,50,62,65,355,57,361,49,358)
  p('#447678',42,66,47,65,58,352,52,358)
  p('#112b3d',434,46,440,44,447,289,445,342,439,339)
  p('#499097',432,47,436,44,444,311,442,337)
  for(const [x,v,h] of [[46,66,287],[435,47,285]]){
   for(let j=0;j<h;j+=5){
    const a=x+round(j*.033)
    box(a,v+j,1,3,'#bbb797')
   }
  }
  const fold=grad(46,22,399,286,'#efd68830','#23756212','#050e250b','#26203838')
  p(fold,42,64,438,46,445,338,55,355)
  // The checks stop at the seam. A few darts pull at the bottom fold.
  for(let j=0;j<13;j++){
   const y=101+j*18
   dot(58,y,'#9bb79322',304+noise(j)*57)
  }
  for(const [x,y,w] of [[71,325,9],[376,309,15],[403,306,8],[163,182,11]]){
   p('#16344662',x,y,x+w,y,x+7+w,y-32,x+11,y-57)
   line(x-1,y,x+11,y-59,'#729e8748')
  }
  for(const x of [82,101,390,409]){
   for(let j=0;j<13;j++){
    const y=104+j*17
    const a=round(x+.037*(y-160)),b=y-(x>300?16:1)
    line(a,b+4,a+4,b,'#80aba599')
    line(a+4,b,a+8,b+4,'#80aba599')
    line(a+4,b+8,a+8,b+4,'#80aba599')
    line(a,b+4,a+4,b+8,'#80aba599')
    dot(a+4,b+4,'#efbf728c',2)
   }
  }
 }
 // The collar stays fixed while the setting ring passes behind it.
 // Grounds settle against the brass-framed window of the catcher.
 function burrs(s,amount){
  const {box,dot,noise}=SceneRaster.pens(g)
  for(const x of [-58,58]){
   ell(x,41,4,5,ink)
   ell(x,40,3,4,horizontal(x,3,brass))
   path(ink,[x-1,38,x+1,42],1)
  }
  path('#44202a',[-8,93,0,83,8,93,'z'])
  path('#f05221',[-6,92,0,85,6,92,'z'])
  path(white,[-2,89,0,85,1,88],1)
  // Vertical gauge follows the curvature near the edge of the barrel.
  const x=40
  box(x-1,170,15,33,'#542317')
  box(x,168,13,33,ink);box(x+1,169,11,31,horizontal(x+7,6,brass))
  box(x+2,171,9,27,'#221623')
  box(x+3,172,7,25,'#553539')
  const h=round(25*amount)
  if(h){
   box(x+3,197-h,7,h,roasts[s.roast][0])
   for(let i=0;i<h;i++){
    dot(x+3+round(noise(i)*4),197-h+i,roasts[s.roast][1],2)
    if(i%4===0)dot(x+4,197-h+i,roasts[s.roast][2])
   }
   dot(x+4,197-h,roasts[s.roast][3],5)
  }
  box(x+4,173,1,22,'#ffed9b54')
  for(let i=0;i<4;i++)dot(x+9,174+i*6,'#ffdb77',4)
 }
 // Glazed decoration across the belly of the house mug. Leave any
 // painting the player made on their own cup entirely untouched.
 function transfer(){
  const p=SceneRaster.shape(g)(0,0)
  const {oval,dot,line}=SceneRaster.pens(g)
  const sea='#205560',mist='#4a8981',red='#db5b23'
  for(const [v,c,w] of [[29,sea,3],[34,red,1],[99,sea,2],[104,red,1]])arc(0,v,79,31,.04,3.07,c,w)
  oval(0,87,20,19,'#ed8733')
  oval(0,90,10,10,'#bc4427')
  p(sea,-42,102,-20,80,0,90,16,76,44,103)
  p(mist,-20,80,-15,94,0,102,-8,104,-36,101)
  p(mist,16,77,44,103,31,103,18,92,12,97)
  p('#ffe4a4',-30,90,-20,80,-1,91,-18,86,-18,91,-21,85)
  p('#ffe4a4',1,88,16,76,33,92,20,85,18,91,14,82)
  for(const [x,y,h] of [[-41,81,22],[-34,91,13],[40,85,17],[46,76,26]]){
   line(x,y,x,y+h,sea,2)
   for(let j=4;j<h;j+=4)for(const d of [-1,1])line(x,y+j-2,x+d*round(j*.32),y+j+2,sea,2)
  }
  for(const [x,y,w] of [[-41,107,31],[-8,107,56],[-25,111,33],[16,111,21],[-13,116,27],[1,120,9]])dot(x,y,sea,w)
  p('#fffbd455',-42,48,-35,51,-35,124,-40,120)
 }
 function grinder(s,refined){
  const roast=s.roast||0,a=s.angle||0,q=clamp(s.ground||0)
  turn(240,112)
  plate('mill',-108,-36,266,308,millBody,11)
  g.save();ell(0,5,64,28,'#2410163b');g.clip()
  seed=976
  for(let i=0;i<105;i++){
   const phase=rand()*T,r=sqrt(rand())
   if(i>=104*(1-q))break
   const b=phase+q*3+(1-r)*sin(a)*.19
   bean(r*57*cos(b),7+r*22*sin(b)+q*5,b+3*rand(),.85+.57*rand(),roast)
  }
  g.restore()
  // Sleeve on the setting ring is marked in twelve burr steps.
  const clicks=s.clicks||6
  for(let i=1;i<=12;i++){
   const b=PI*.5+(clicks-i)*.18
   if(b<=.38||b>=PI-.38)continue
   const x=69*cos(b),y=33*sin(b),hi=clicks===i
   rect(round(x),round(y+31),hi?3:1,hi?8:4,hi?'#ffa640':'#efcc8c')
   // The sleeve rolls behind the two brass screws. Only the five
   // front marks have room for figures, staggered on two rows.
   if(abs(i-clicks)<=2){
    turn(x,(i%2?14:25)+y)
    g.fillStyle='#221217';g.font='bold 13px Cedar,monospace';g.textAlign='center'
    PanelType.draw(g,i,0,6,13)
    g.fillStyle=hi?'#fff6c4':'#f9ca82'
    PanelType.draw(g,i,0,5,13)
    g.restore()
   }
  }
  path('#cc3015',[-5,92,0,84,5,92]);path(white,[-2,88,0,84,2,88],1)
  if(refined)burrs(s,q)
  // Glints and ridged wood on the rotating handle.
  const x=116*cos(a),y=60*sin(a),d=hypot(x,y)
  g.save();ell(0,4,72,33,'#00000000');g.clip()
  path('#14081385',[4,13,x+5,y+16],19)
  g.restore()
  cuff(0,-5,12,12,6,brass)
  turn(0,0,Math.atan2(y,x))
  const bar=[0,-9,34,-9,49,-12,d,-8,d,9,54,14,31,10,0,10,'z']
  g.save();g.translate(0,5);traced(bar,grad(0,-5,0,15,'#98603d','#471f25'));g.restore()
  traced(bar,grad(0,-10,0,13,'#8d4a2b','#ffdb8a','#d9843d','#ae5a25','#ffde7b'))
  path('#fff3b2',[3,-8,34,-8,49,-11,d-1,-7],1.4)
  path('#79371f',[14,3,d-11,3],2.2);path('#e9a344',[17,5,d-12,5],1)
  g.restore()
  cuff(0,-4,14,4,8,brass);cuff(0,-9,8,5,5,steel)
  path(ink,[-4*cos(a),-9-2*sin(a),4*cos(a),-9+2*sin(a)],2.1)
  cuff(x,y-11,9,12,5,brass)
  turn(x,y-20)
  plate('handle',-30,-28,60,55,()=>{
   cuff(0,-8,16,16,8,wood)
   ell(1,4,22,12,ink)
   ell(1,3,21,11,horizontal(1,22,wood))
   ell(0,-6,24,17,ink)
   ell(0,-6,23,16,roundLight(-12,-13,30,'#ffcd7a','#bc6328','#86391d','#4d1c14'))
   arc(1,-6,21,13,.4,2.7,'#aa4525')
   arc(0,-6,19,13,3.5,4.4,'#ffd471',2.1)
  },12)
  g.restore()
  for(const [x,y,a,u] of [[-140,165,2,1.36],[-165,177,-.44,.97],[-147,190,.18,1.22],[124,202,-.42,1.26]]){
   shadow(x+5,y+4,19,10,.75);bean(x,y,a,u,roast)
  }
  g.restore()
 }
 // The sector has a pressed seam on the left. Its loose edge turns
 // through half a rotation, following the fingertip down to the point.
 function fan(p){
  const b=clamp(p),r=148-22*b
  return [[240-r,156+35*b],['b',181-9*b,75-4*b,299+9*b,75-4*b,240+r,156+35*b],
   ['b',299+9*b,75+241*b,181-9*b,75+241*b,240-r,156+35*b]]
 }
 function tab(y){
  const p=[219,y+2,223,y-12,'q',238,y-14,253,y-12,257,y+3]
  traced(p,'#efc582',1.3,'#8d4c28')
  path('#ffe9a7',[225,y-11,251,y-11],1.4)
  for(let i=0;i<8;i++)rect(i*3+227,y-9,1,5,'#a959284a')
 }
 function flatPaper(){
  const arc=fan(0)
  const paper=[...arc[0],...arc[1],240,304,'z']
  g.save();g.translate(6,8);path('#2709188c',paper);path('#250e1537',paper,6);g.restore()
  g.save();g.translate(0,-4);traced(paper,'#dfac5e',1.5);g.restore()
  tab(95)

  traced(paper,grad(125,122,312,246,'#ffeeb4','#f4d38d','#eebe77','#c08a50','#d99a5c'),1.7)
  path('#fffeca',[94,156,'b',181,77,299,77,386,156],2)
  path('#fff3bbd9',[96,158,239,300],1)
  path('#a8713a6a',[127,177,'q',161,208,235,291],.9)
  path('#f6d187',[168,119,'q',240,103,307,119],.8)
  path('#ffc879',[242,299,385,155],1.3)
  g.save();path('#ffffff00',paper);g.clip()
  for(let i=0;i<1170;i++){
   const x=84+rand()*307,y=94+rand()*206
   path(i%3?'#67301124':'#fff49c7d',[x,y,x+rand()*4-2,y+rand()*3],.75)
  }
  for(let i=-11;i<=11;i++){
   const a=i*.067,r=181+rand()*21
   path('#fffdd534',[240,307,240+sin(a)*r,307-cos(a)*r],4)
  }
  g.restore()
 }
 function filter(s){
  const q=s.phase==='open'?clamp(s.open||0):0
  seed=823
  if(q<=0){
   plate('fan',85,78,318,245,flatPaper,9)
   turn(92,156,PI/4)
   const progress=s.phase==='open'?1:clamp(s.fold||0)
   for(let i=0;i<=209;i+=2){
    const t=clamp(progress*1.13-i/209+.02),a=PI*clamp(t/.145)
    const side=cos(a),w=side*(16-9*i/209)
    if(abs(w)<.7)continue
    rect(i,w+2,3,3,'#391a1866')
    rect(i,0,3,w,side<0?i%6?'#bb7e46':'#d39958':i%6?'#d49552':'#ebb574')
    rect(i,w*.43,2,1,i%6?'#8a502b':'#ffe9a0')
    rect(i,w*.75,2,1,i%6?'#9d5f2b':'#f6c97f')
    rect(i,w,3,1,ink)
   }
   path('#854322',[0,0,209,0],1.2);path('#ffde94',[0,-1,209,-1],.8)
   g.restore()
   return
  }
  shadow(264,221,169,95,.71)
  const [a,b,c]=fan(q)
  const inside=[...a,...b,...c,'z']
  const body=[...a,...b,240,304,'z']
  tab(95+5.45*q)
  traced(body,grad(125,122,314,245,'#fff5ca','#eacf8f','#b67134','#c78b43'),1.5)
  g.save();g.clip()
  for(let i=-11;i<=11;i++){
   const angle=i*.067,r=181+rand()*21
   path('#fffdd528',[240,307,240+sin(angle)*r,307-cos(angle)*r],4)
  }
  g.restore()

  traced(inside,roundLight(240,135+70*q,90+46*q,'#55211c','#b57540','#fbd893','#ffeca6'),2,'#fff0b5')
  g.save();path('#42101000',inside);g.clip()
  turn(240,141+78*q,0,1,.26+.63*q)
  for(let i=0;i<33;i++){
   const a=i/33*T
   path(i%3?'#fffabb19':'#7c401717',[0,0,183*cos(a),183*sin(a)],rand()*5)
  }
  g.restore()
  const crease=135+94*q
  path('#89481a63',[...a,240,crease,a[0]+15,a[1]-14,'z'])
  path('#ffe8b791',[...a,240,crease],1.6)
  g.restore()
  g.save();path('#ffffff00',body);g.clip()
  plate('rag',81,79,318,235,()=>{
   for(let i=0;i<3900;i++){
    const x=84+rand()*307,y=94+rand()*206
    path(i%3?'#67301124':'#fff49c61',[x,y,x+rand()*4-2,y+rand()*3],.83)
   }
  },0)

  g.restore()
  path('#7e3119',inside,1)
  path('#ffeec0',[...a,...b],2)
  path('#fff9bd',[240+(148-22*q),156+35*q,...c],2.5)
 }
 // Directional ceramic glaze. The ridges twist clockwise as the cone
 // narrows. Reflected light is split by the same ribs under wet paper.
 function pigment(hex){
  const a=parseInt(hex,16)
  return [a>>16,a>>8&255,a&255]
 }
 function ramp(hex){
  const rows=hex.split(' ').map(pigment)
  const n=rows.length-1
  return Array.from({length:256},(_,i)=>{
   const j=i*n/255,k=min(n-1,floor(j))
   return rows[k].map((v,c)=>mix(v,rows[k+1][c],j-k))
  })
 }
 const translucent=ramp('713331 964c35 aa6546 be7451 d88554 e5a95f f4c984 ffd99a fde8bc')
 const ruby=ramp('2a0b1b 530d19 841017 bc1911 df2b0f fd4f1b ff9240 ffd999 fffff0')
 const biscuit=ramp('7c371b b7692e d89248 edb665 f2c783 f7d999 ffe5a5 fff6c7 fffffa')
 // Build all three materials from one set of surface normals. Calculate
 // a few scanlines during the early steps rather than blocking a gesture
 // while a cold ceramic asset is computed at first use.
 let flutes,building
 function cone(rows=260){
  if(flutes)return flutes
  if(!building){
   const ctx=Array.from({length:3},()=>canvas(260,260).getContext('2d'))
   building={ctx,planes:ctx.map(c=>c.createImageData(260,260)),row:0,grain:352}
  }
  const {ctx,planes,row}=building,old=seed
  seed=building.grain
  const end=min(260,row+rows)
  for(let i=row*260;i<end*260;i++){
   const x=(i%260-129.5)/130,y=(floor(i/260)-129.5)/130,r=sqrt(x*x+y*y)
   if(r>1)continue
   const a=Math.atan2(y,x),lit=.5+.5*sin(a+.58)
   const spiral=a*24+r*15,flute=sin(spiral),ridge=pow(clamp((flute+.3)/1.3),2.6)
   const grain=(rand()+rand()-1)*.065
   const band=clamp(1-abs(r-.94)*21)
   const soft=r*r
   let v=(.15+r*.35+lit*.28)*.73+flute*.04+grain*.46
   v+=ridge*(.08+.25*lit)*r
   v+=r*.115*sin(spiral-.92)+pow(clamp(1-abs(flute-.46)*4),3)*soft*lit*.12
   v+=pow(clamp(1-abs(cos(a+1.37)+.29)*8),3)*soft*.31
   v+=band*clamp(sin(spiral-.79)+.4)*.24
   v*=.59+.41*clamp(r*3.4)
   const base=.065+r*.49+lit*.21+grain+band*.036
   const dry=(base+(flute*.016+ridge*.046)*r)*(.62+.33*clamp(r*3.4))
   const wet=base*.87+flute*.068*r+ridge*.101+band*.05
   for(let m=0;m<3;m++){
    const d=planes[m].data,C=m===0?ruby[round(clamp(v)*255)]:m===1?biscuit[round(clamp(dry)*255)]:translucent[round(clamp(wet)*255)]
    const j=i*4
    d[j]=C[0];d[j+1]=C[1];d[j+2]=C[2];d[j+3]=255
   }
  }
  building.grain=seed;seed=old;building.row=end
  if(end===260){
   ctx.forEach((c,i)=>c.putImageData(planes[i],0,0))
   flutes=ctx.map(c=>c.canvas)
   building=null
   return flutes
  }
 }
 function handle(){
  const body=[102,-3,'b',160,-15,191,-3,191,24,'b',191,53,166,76,71,101]
  const rim=[114,-6,'b',154,-15,188,-11,188,18,'b',188,48,155,69,85,90]
  path('#2e0d17',body,23)
  path('#7a1512',body,19)
  path('#d53817',body,13)
  path('#ea4614',rim,17)
  path('#ff671f',rim,10)
  path('#ffcc61',[137,-10,'b',162,-11,180,-7,184,11],3)
  path('#fff3aa',[150,-10,'q',164,-11,169,-7],2)
  path('#ffda8d',[181,38,'q',173,50,157,59],2)
 }
 function dripper(low=false,glassOnly=false){
  const h=low?76:120,u=low?106:92
  shadow(40,113,159,68,.9);shadow(89,112,167,86,.65)
  // Glass server below the flange.
  if(low)g.translate(0,-11)
  cuff(0,76,109,31,71,['#421621','#9a4025','#ffc96f','#fff6cd','#ac4d2e','#591f1b','#321e23','#a7643e'])
  arc(0,111,105,62,.29,2.7,'#482018',7)
  arc(0,109,108,64,.29,2.67,'#fff2ae',1.2)
  arc(0,106,104,66,1.85,2.35,'#fff4b8',3)
  arc(0,98,103,63,1.49,2.54,'#fcab5e',2)
  arc(0,75,106,62,1.85,3.06,'#fff4b8',7)
  for(let i=0;i<8;i++){
   const a=i%2?1.71:1.75
   arc(0,94+i*3,108,58,1.64,a,'#fbc071c9',1)
  }
  turn(12,93,0,-.92,.88)
  const loop=[96,-24,'b',118,-21,175,-41,178,-5,'b',180,22,152,32,91,41]
  path(ink,loop,24);path('#22212b',loop,19)
  path('#573331',loop,14);path('#362328',loop,10)
  path('#8e5644',[113,-33,'q',177,-43,178,-16],3)
  path('#fed284',[146,-34,154,-34],2)
  g.restore()
  if(low)g.translate(0,11)
  if(glassOnly)return
  // The thin foot and viewing slot.
  cuff(0,u,97,7,low?48:61,red)
  ell(0,u,95,low?48:61,grad(-44,75,31,183,'#411420','#be2012','#ff6c22'))
  arc(0,u,96,low?48:61,-.14,2.77,'#ff8831',1.8)
  arc(0,u,94,low?48:61,1.66,2.17,'#ffebac',2.5)
  const base=low?48:61
  arc(0,u,81,base-10,1.11,1.66,'#ff8c3d',12)
  arc(0,u,81,base-10,1.11,1.66,'#340e17',11)
  arc(0,u,81,base-10,1.13,1.65,'#783120',5)
  arc(0,u,81,base-10,1.34,1.46,'#edbf7d',1)
  handle()
  const skirt=[-134,-1,'q',-130,30,-55,u+2,'b',-33,u+33,35,u+35,55,u+2,'q',130,29,134,-1,'z']
  traced(skirt,horizontal(0,130,red),2.5)
  g.save();g.clip()
  for(let i=0;i<16;i++){
   const k=i*PI/15,x=-cos(k)*141,y=sin(k)*h
   path('#560d1b85',[x,y,'q',x*.71,y+19,x*.36,u+28],4)
   path('#ff9c407f',[x+2,y,'q',x*.71+3,y+19,x*.36+4,u+28],3)
  }
  path('#ffd061',[-71,67,-38,114],2)
  g.restore()
  ell(0,6,136,h,grad(0,-h,0,h,'#ff9827','#741426','#871911','#c42410'));ell(0,6,136,h,ink,2.3)
  ell(0,1,137,h+1,grad(-87,-112,87,112,'#ffc34a','#f94111','#9f1613','#ff7b2c'))
  ell(0,1,137,h+1,ink,2.2)
  ell(0,0,132,h-2,grad(-113,0,108,0,'#931614','#cf3015','#7c1011'))
  g.drawImage(cone()[0],-131,-h+3,262,2*h-6)
  turn(0,low?14:0)
  ell(0,14,18,16,'#310e17');ell(0,15,15,13,'#4c221c')
  arc(0,13,19,17,.26,2.29,'#ff751f',2);arc(0,15,12,11,3.5,4.7,'#c97648',1.5)
  g.restore()
  // Broken glaze highlights.
  for(const [a,b,r] of [[-2.71,-1.36,2.8],[-1.29,-1,.9],[-.77,-.53,2],[.26,.63,1.1],[1.48,1.89,1.8],[2.58,2.84,1.3]]){
   arc(0,0,134,h-1,a,b,'#ffe78c',r)
  }
  arc(0,0,134,h-1,-2.26,-2.06,'#fffeca',4)
  star(-87,-(h-1)*.76)
 }
 function seam(w,h,wet){
  const p=[0,8,-w*.83,-h*.54,-w*.75,-h*.66,'z']
  path(wet?'#762c1673':'#7b34154a',p)
  path('#8a44267e',[0,8,-w*.83,-h*.54],1)
  path('#ffeeb6ac',[0,7,-w*.75,-h*.66],1.5)
  for(let i=5;i<w;i+=4)rect(round(-i*.78),round(5-i*h/w*.59),1.5,1,wet?'#5c301a86':'#8d572b92')
 }
 function placed(w,h,wet=false){
  ell(0,1,w+1,h+1,'#5f241a')
  g.drawImage(cone()[wet?2:1],-w,-h,w*2,h*2)
  ell(0,0,w,h,wet?'#e4ad62':'#ffe7ae',1.7)
  seam(w,h,wet)
  arc(0,0,w-.3,h-.3,3.43,4.69,'#fff4bc',2)
  // Ridge of the double-thickness folded tab.
  path(wet?'#be7e3f':'#ffeaaa',[-w*.84,-h*.54,-w*.8,-h*.64,-w*.75,-h*.66],2)
 }
 // Both angles keep the serving jug in the same place. The filter fits
 // a standard paper size. Project the player's clay around that opening,
 // foreshortening only the visible skirt when looking straight down.
 const turned=new WeakMap()
 function projection(game,low){
  const piece=game&&window.Ceramics?.fitted?.(game,'dripper')
  if(!piece)return null
  if(!turned.has(piece))turned.set(piece,{})
  const views=turned.get(piece)
  if(!views[low]){
   const tile=canvas(390,390),c=tile.getContext('2d')
   const rim=Ceramics.home(c,game,'dripper',195,389,374,388,{angle:low?.55:.63})
   const h=low?74:118,base=low?155:150
   // A narrow, thick-walled or off-centre cone can otherwise lose its
   // saucer off both sides of the frame. Fit the *whole* pot. Carry
   // the resulting paper size through to the grounds and pour target.
   const rx=max(1,rim.rx),ry=max(1,rim.ry)
   const reach=max(rim.x-rim.left,rim.right-rim.x)
   const rise=max(1,rim.y-389+rim.height)
   const scale=piece.thrown?min(1,(low?184:209)*rx/(131*reach),(low?147:172)*ry/(h*rise)):1
   const sx=scale*131/rx,sy=scale*h/ry
   const cut=min(388,round(rim.y+ry)),join=round((cut-rim.y)*sy)
   const view=canvas(432,350),v=view.getContext('2d')
   v.translate(216,182)
   v.imageSmoothingEnabled=true
   const x=-rim.x*sx,y=-rim.y*sy
   v.drawImage(tile,0,0,390,cut,x,y,390*sx,join-y)
   v.drawImage(tile,0,cut,390,390-cut,x,join,390*sx,base-join)
   views[low]={view,scale}
  }
  return views[low]
 }
 function setCone(game,low){
  const projectionView=projection(game,low)
  if(!projectionView){
   if(low)plate('emptydrip',-168,-84,378,270,()=>dripper(true),7)
   else plate('dripper',-169,-125,403,329,()=>dripper(false),7)
   return 1
  }
  plate('carafe'+low,-169,-125,403,329,()=>dripper(low,true),7)
  g.drawImage(projectionView.view,-216,-182)
  return projectionView.scale
 }
 function seat(s,game){
  turn(274,222)
  const paper=setCone(game,true)
  g.restore()
  const {x,y}=s.paper
  const focus=clamp(1-hypot(x-274,y-222)/145)
  shadow(x+8,y+62-focus*41,111+focus*23,59,.81)
  turn(x,y-8,-.13+focus*.13,mix(1,1.43*paper,focus))
  traced([-89,7,0,93-50*focus,89,7,'z'],grad(-79,9,61,62,'#ffe4a0','#ecc27b','#94501c'),1.5)
  placed(90,52)
  g.restore()
 }
 // Share the simulation's 25 by 25 wetness field. Use bilinear sampling
 // between cells, clamping the last few grains to the edge of the bed.
 function sample(a,x,y){
  if(!a)return 0
  const k=12/max(1.08,sqrt(x*x+y*y)*1.085)
  x=x*k+12;y=y*k+12
  const i=x|0,j=y|0,r=x-i,d=y-j,p=25*j+i
  return mix(mix(a[p],a[p+1],r),mix(a[p+25],a[p+26],r),d)
 }
 const stain=canvas(260,260),stainCtx=stain.getContext('2d',{willReadFrequently:true})
 let wetMask
 function wetPaper(s,wash){
  if(wash){
   if(!wetMask)wetMask=stainCtx.createImageData(260,260)
   const data=wetMask.data
   for(let i=0;i<260*260;i+=1){
    const x=(i%260-129.5)/130,y=(floor(i/260)-129.5)/130
    if(x*x+y*y>1)continue
    data[i*4+3]=round(255*sample(s.wet,x,y))
   }
   stainCtx.globalCompositeOperation='source-over'
   stainCtx.putImageData(wetMask,0,0)
   stainCtx.globalCompositeOperation='source-in'
   stainCtx.drawImage(cone()[2],0,0)
   g.drawImage(stain,-129,-114,258,228)
   seam(129,114,true)
  }else{
   g.save();g.globalAlpha=clamp(s.rinse||0)
   plate('wetliner',-133,-119,267,240,()=>placed(129,114,true),4)
   g.restore()
  }
 }
 const W=224,N=W*W,screen=canvas(W,W)
 const pixel=screen.getContext('2d'),image=pixel.createImageData(W,W)
 const point=()=>{
  const data=Float32Array.from({length:128*128},rand)
  const at=(x,y)=>data[(x&127)+((y&127)<<7)]
  return (x,y)=>{
   const i=floor(x),j=floor(y),r=x-i,d=y-j
   return mix(mix(at(i,j),at(i+1,j),r),mix(at(i,j+1),at(i+1,j+1),r),d)
  }
 }
 const brew=ramp('150a14 240d13 43160f 68220d 9b4313 c47728 dc9842 f4c272 ffea9f')
 const beans=[
  ramp('2d1012 55210d 79320f 9a4314 b35c1d c57829 e59536 fabd6b fde0a1'),
  ramp('1f0e12 330f0b 4f180a 6a260c 8d3813 b5561a d37830 e99d51 ffcc7b'),
  ramp('120d16 1d0b13 2a0d10 411210 5a1d0c 753017 8e3c15 a54c1b cf7427')
 ]
 let groundKey=-1,grain,rough,froth,depthMap,edge
 // Two scales of angular chips, broken bits of chaff and fines. The burr
 // setting changes particle size rather than only changing their color.
 function grind(clicks){
  if(groundKey===clicks)return
  groundKey=clicks;seed=2341
  const noise=point(),size=.86+clicks*.245
  grain=new Float32Array(N);rough=new Float32Array(N);froth=new Float32Array(N)
  depthMap=new Float32Array(N);edge=new Float32Array(N)
  for(let i=0;i<N;i++){
   const x=i%W-W/2,y=floor(i/W)-W/2
   const r=sqrt(x*x+y*y)/106
   depthMap[i]=r
   const chip=noise(x/size,y/size),q=noise(x*.1,y*.1),silk=rand()
   edge[i]=r+(chip-.5)*.056+(q-.5)*.053
   grain[i]=clamp(round(chip*7)/7+(.17*rand()-.07)+(silk-.5)*.46)
   rough[i]=noise(x*.37,y*.36)*.49+.21*rand()+.30*q
   froth[i]=noise((x+y)*.1,(y-x)*.05)*.42+noise(x*.031,y*.044)*.46+.12*q
  }
 }
 function bubble(x,y,r,lit){
  if(r<.9){rect(round(x),round(y),1,1,lit?'#ffdf8aaf':'#461713c8');return}
  ell(x,y,r+.6,r*.91,lit?'#f1b562ca':'#ae55257e')
  ell(x,y-.4,r,r*.86,lit?'#732613cd':'#250e16bd')
  arc(x,y,r*.76,r*.7,3.35,4.89,lit?'#fff2b9':'#f8b454',r<2.4?.9:1.25)
  if(r>3){
   arc(x,y-.4,r*.76,r*.66,.47,1.39,'#be5e31',1.35)
   rect(round(x-r*.33),round(y-r*.53),1,1,'#fffde4')
  }
 }
 let dryStamp
 function grounds(s,t,paper){
  const load=s.phase==='load',amount=load?clamp(s.load):1
  if(amount<.003)return
  const level=s.level||0,rate=clamp((s.rate||0)/8)
  const bloom=clamp(s.bloom||0),depth=clamp(s.depth||0)
  const tip=s.tip||{x:240,y:192},tx=(tip.x-240)/(105*paper),ty=(tip.y-192)/(93*paper)
  const d=1-level,r=105+depth*22,y=-depth*3
  const scale=pow(amount,.37),C=beans[s.roast||0],D=image.data
  grind(s.clicks||6)
  seed=14631
  const hot=(s.water||0)>0&&!load&&s.phase!=='level'
  const ripple=clamp(rate*1.3)
  const moist=clamp(depth*5)
  // The dry bed only changes with grinding and settling. During the
  // transfer the pile grows by scaling the same grains into view.
  const stamp=hot?null:[s.clicks,s.roast,level].join('/')
  if(hot||stamp!==dryStamp){
   dryStamp=stamp
   for(let i=0;i<N;i++){
    const j=i*4,dist=depthMap[i]
    if(dist>1.046){D[j+3]=0;continue}
    const u=(i%W-112)/106,v=(floor(i/W)-112)/106
    const falloff=d*(1-moist*.85)
    const lip=mix(1-dist,1-edge[i],1-moist)+falloff*(-.13-u*.123+v*.05)
    if(lip<0){D[j+3]=0;continue}
    const wet=hot?sample(s.wet,u,v):0
    const peak=clamp(1-(u+.30)**2*1.4-(v+.08)**2*1.55)
    const m=grain[i]-.5,f=rough[i]-.5,h=froth[i]-.5
    let light=.348+m*.63+f*.158+h*.164-(u+v)*.043
    light+=falloff*(peak*.231-(u+.12)*.22-(v+.03)*.153-.169)
    light-=.14*clamp(1-lip*9)
    const dry=C[round(255*clamp(light))]
    let rr0=dry[0],gg0=dry[1],bb0=dry[2]
    if(wet>.01||depth>.06){
     const dx=u-tx,dy=v-ty,gap=sqrt(dx*dx+dy*dy)
     const drag=clamp(1-gap*2.2)*ripple
     const jet=clamp(1-gap*8)*ripple
     const trace=drag?sin(gap*49-t*17+f*3):0
     const edgeBubbles=clamp(1-abs(dist-.964)*23)
     const fire=clamp((f*.3+h*1.3+.29)*bloom*2+h*.5+.09)*clamp(bloom*6)
     const pool=clamp(.195+m*mix(.45,.07,moist)+f*.25+h*.29+
       fire*.35+edgeBubbles*moist*.24+.31*drag+.11*drag*trace-.36*jet+depth*.07+wet*.024-(u+v)*.048)
     const fluid=brew[round(pool*255)]
     const part=clamp(wet+.07+min(1,depth*4))
     rr0=mix(rr0,fluid[0],part);gg0=mix(gg0,fluid[1],part);bb0=mix(bb0,fluid[2],part)
    }
    D[j]=rr0;D[j+1]=gg0;D[j+2]=bb0;D[j+3]=255
   }
   pixel.putImageData(image,0,0)
  }
  turn(-7*(1-scale),y,0,scale,scale*.886)
  ell(-9*d,7,r-3*d,r*(1-.074*d),roundLight(0,0,r+2,'#33151ebd','#612410f3','#5c25195d'))
  g.drawImage(screen,-r*112/106,-r*112/106,r*224/106,r*224/106)
  for(let i=0;i<114;i++){
   const a=rand()*T,q=r+(rand()**3)*14-d*16*(1+cos(a))
   rect(round(q*cos(a)),round(q*sin(a)),rand()*1.4+.55,1,i%4?'#4b150ede':'#bc5c259e')
  }
  if(hot){
   for(let i=0;i<530;i++){
    const a=rand()*T,q=i<206?.86+rand()*.117:sqrt(rand())*.97
    const x=cos(a)*q,b=sin(a)*q,j=round(112+x*106)+W*round(112+b*106)
    const r0=rand()**3,phase=rand(),age=(t*(.26+phase*.22)+phase*9)%1
    const fizz=clamp(bloom*3*sample(s.wet,x,b)*clamp((froth[j]-.2)*1.6)+depth*.37+moist*clamp(1-(1-q)*9.5))
    if(fizz<.025)continue
    const rad=(.77+3.31*r0+(phase>.96?2:0))*fizz*(age<.93?.58+.44*age:(1-age)*14)
    if(rad<.37)continue
    bubble(x*(r-.9)+age*1.3,b*r-age*1.9,rad,phase>.28)
   }
   if(moist>.04){
    g.save();g.globalAlpha=moist
    arc(0,0,r-2,r-2,.20,.62,'#f7b45289',1.3)
    arc(0,0,r-2,r-2,3.39,4.21,'#fff8c49d',1.85)
    for(let j=0;j<7;j++){
     const a=sin(j*1.6+t*.85+depth)*.08,rr=r-6-j*.9
     arc(0,0,rr,rr,1.8+a,1.85+a+.08*sin(j),j%2?'#fff299be':'#d6823daa',1.4)
    }
    g.restore()
   }
  }
  g.restore()
 }
 function jar(s,t){
  const q=s.load||0
  if(q>.998)return
  const rx=s.jar?.x??77,ry=s.jar?.y??80
  const x=mix(rx,158,clamp(q*7)),y=mix(ry,104,clamp(q*7))
  const theta=clamp(q*5),lift=theta*1.61
  shadow(x+21,y+66,72,38,.84)
  turn(x,y,lift*.44)
  cuff(0,18,56,16,26,coal)
  cuff(0,-6,56,34,35,wood)
  cuff(0,-10,56,6,34,brass)
  ell(0,-10,53,32,grad(0,-48,0,16,'#37151a','#673026','#e28946'))
  const C=roasts[s.roast||0]
  g.save();ell(0,-10,51,31,ink);g.clip()
  const pos=round(4+39*q)
  ell(0,pos-8,56,37,C[1])
  const size=.84+(s.clicks||6)*.14
  g.translate(0,pos)
  plate('dose/'+(s.roast||0)+'/'+(s.clicks||6),-56,-44,112,76,()=>{
   seed=872
   for(let i=0;i<1180;i++){
    const x=(rand()-.5)*107,y=(rand()-.5)*66-9
    rect(round(x),round(y),size*1.22,size,C[floor(rand()*2.9)])
   }
  },0)
  g.restore()
  arc(0,-10,54,33,.71,2.74,'#ffe990',2)
  g.restore()
  if(q<.12)return
  const a=clamp((q-.12)*6)
  seed=5472
  for(let i=0;i<235;i++){
   const u=(rand()+t*1.65)%1,amount=rand()
   const xx=mix(x+18,234,u)+sin(u*PI)*18,yy=mix(y+24,191,u)-sin(u*PI)*16
   if(amount>(1-q)*3||u>a)continue
   rect(round(xx+(rand()-.5)*(26+24*u*u)),round(yy+(rand()-.5)*13),size*1.5,size*1.2,C[i%3])
  }
 }
 // The spout and water are separate. Aim at the moving hollow in the
 // bloom, and follow the stream back up to the cut end of the copper.
 const copper=['#33111a','#893516','#f9782a','#fff2ad','#ffc96b','#cd5617','#6c2119','#e67023','#300d19']
 function neck(){
  const p=(x,y,w)=>({x,y,w})
  // A cubic gooseneck parameterized along its spine, tapered to the lip.
  const rail=[]
  for(let i=0;i<=93;i++){
   const t=i/93
   const x=94*t+45*t*t+334*t*t*t,y=-11-163*t-124*t*t+55*sin(t*6-PI/2)+55
   rail.push(p(x,y,9+t*15))
  }
  rail.push(p(748,-479,31))
  function side(a){
   const out=[]
   rail.forEach((q,i)=>{
    const r=rail[min(rail.length-1,i+1)],p=rail[max(0,i-1)]
    const dx=p.x-r.x,dy=p.y-r.y,k=(a*q.w)/hypot(dx,dy)
    out.push(q.x+k*dy,q.y-k*dx)
   })
   return out
  }
  function flip(arr){
   const out=[]
   for(let i=arr.length-2;i>=0;i-=2)out.push(arr[i],arr[i+1])
   return out
  }
  const edge=side(1),back=side(-1)
  path(ink,[...edge,...flip(back),'z'],4)
  path('#b35024',[...edge,...flip(back),'z'])
  const bands=['#632119','#a94117','#b54821','#f47825','#ffd170','#fff7cd','#ffbf53','#ff912d','#de6a23','#ce531e','#be3b1b','#a63b15','#662218','#421318','#6d2318','#9d351b','#642018']
  let line=side(-1)
  bands.forEach((c,i)=>{
   const next=side(2*(i+1)/bands.length-1)
   path(c,[...line,...flip(next),'z']);line=next
  })
  path('#ffe398',side(.9),1.5)
  path('#fffbd4',side(-.36),1.3)
  const tip=[-7,-15,'q',-13,-2,-7,4,'q',-1,10,9,2,13,-8]
  path(ink,tip,3);path(grad(-10,0,11,2,...copper),tip)
  ell(0,0,11,7,ink,0,.2);ell(0,0,9.7,6.2,grad(-9,-4,10,5,'#d27b2b','#fffcba','#8b3626','#ffc871'),0,.2)
  ell(0,0,8,4.7,'#3b1922',0,.2)
  arc(0,1,8,4,.3,1.55,'#ffda70',1.6)
  star(4,5,.63)
 }
 function steam(x,y,t,power=1){
  if(!t)return
  turn(x,y);g.globalAlpha*=power
  const opacity=g.globalAlpha
  for(let i=0;i<6;i++){
   const px=sin(i*1.71)*51,offset=i*4.836
   const z=(t*.41+i*.27)%1,py=-95*z
   const p=[px+sin(t*1.2+offset)*9,py]
   for(let j=1;j<24;j++){
    const k=j/24,u=py-64*k
    p.push(px+sin(t*1.2+offset-k*6)*9-k*4,u)
   }
   g.globalAlpha=opacity*sin(z*PI)*.156
   path('#ffebc0',p,1.3+i*.58)
   g.globalAlpha*=.32
   path('#ffebc0',p,9)
  }
  g.restore()
 }
 function spout(s,t){
  const rate=clamp(s.rate*.098),part=clamp(rate*3.5),px=s.tip.x,py=s.tip.y
  const height=min(py-6,78-16*part),x=px+17-6*part,y=py-height
  const rinse=s.phase==='rinse'
  const over=hypot((px-240)/129,(py-192)/114)
  if(over>1.03&&rate>0){
   ell(px+4,py+1,14,9,'#ffe293b1')
   ell(px+2,py+2,13,8,'#472521b9')
  }
  if(rate>0){
   const r=2.5+rate*7
   seed=274
   if(over<1){
    g.save()
    ell(240,192,128,113,'#00000000');g.clip()
    ell(px,py,r*2.1,r*1.7,roundLight(px,py,r*2.1,'#221017c4','#46120e89','#f7af47ae','#fdb95400'))
    if(rinse){
     const d=hypot(px-240,py-192)
     if(d>11)for(let k=0;k<4;k++){
      const dx=cos(k+6*t)*d*.05
      if(k<2)path('#ffedab54',[240,192,'q',px*.5+120+dx,py*.5+96-dx,px,py],1.1)
      const k1=(t*1.91+k*.23)%1
      const a=(1-k1)*px+240*k1,b=(1-k1)*py+192*k1
      rect(round(a+dx*.3),round(b-dx*.3),1,2,'#fff5bc91')
     }
    }
    for(let i=0;i<3;i++){
     const age=(t*2.3+i/3)%1,radius=r*(1+age*2.31)
     g.save();g.globalAlpha=.74*(1-age)*part
     arc(px,py,radius,radius*.83,.4,2.25,'#fff2ba',1.5)
     arc(px,py,radius,radius*.85,3.91,5.83,'#fffdeb',1.3)
     g.restore()
    }
    for(let i=0;i<24;i++){
     const age=(t*1.9+rand())%1,a=rand()*T,d=r*(1+.81*age)+rand()*1.8
     const x=px+d*cos(a),y=py+d*sin(a)*.87
     if(!rinse)bubble(x,y,rand()*2.5*part,true)
     else rect(round(x),round(y),1,2,'#fffce4')
    }
    g.restore()
   }
   const course=[x,y,'q',px-10,py-height*.74,px,py]
   g.save();g.translate(4,2);g.globalAlpha=part*.43;path('#602820',course,3+7*rate);g.restore()
   g.save();g.globalAlpha=part
   path('#9fbacac4',course,3+6*rate)
   path('#edfffec9',course,1+4*rate)
   for(let i=0;i<7;i++){
    const u=(t*3+i/7)%1,l=1-u
    const a=x*l*l+2*l*u*(px-10)+u*u*px,b=y*l*l+2*l*u*(py-height*.74)+u*u*py
    rect(round(a-1-rate),round(b),1+rate,2+rate,'#ffffff')
   }
   rect(px-1,py-1,3,3,'#ffffde')
   g.restore()
  }else{
   ell(px,py,5,4,'#321c1a76',2)
   arc(px,py,5,4,.38,5.67,'#fff3cb',1.1)
  }
  turn(x,y)
  plate('neck',-14,-519,815,573,neck,6)
  g.restore()
  if(rate>.01||s.water>1)steam(240,170,t,.48*clamp(s.water/62))
 }
 // A glass server with a flared pour lip, heatproof grip and bellied
 // sides. The waterline stays level as the flask is turned in the hand.
 const glass=[-75,-1,'b',-48,34,-65,62,-91,104,
  'b',-125,160,-74,191,0,191,'b',74,191,125,160,91,104,'b',65,62,48,34,75,-1,'z']
 const lip=[-104,-9,-67,-10,'b',-21,-40,77,-27,77,-2,
  'b',77,34,-43,32,-70,11,-104,-9]
 const vessel=[]
 for(let y=5;y<180;y+=6)for(let x=-98;x<98;x+=6){
  const h=55+45*clamp((y-34)/92)-62*(clamp((y-156)/36)**2)
  if(abs(x)<h)vessel.push([x,y])
 }
 function rearGlass(){
  const grip=[58,36,'b',97,24,139,24,138,66,'q',137,101,97,123]
  path(dark,grip,26)
  path('#56362d',grip,21)
  path('#30202a',grip,16)
  path('#160e17',[72,40,'b',108,32,141,33,130,80,'q',124,95,100,113],5)
  path('#835346',[75,26,'q',113,14,135,32],3.6)
  path('#ad785e',[134,30,'q',153,50,143,76],2.8)
  path('#f1b87e',[86,24,103,21],1.8)
  traced(glass,grad(-94,12,48,163,'#ffbe7852','#77331e42','#30172187','#cc572835'),3)
  arc(0,131,97,48,PI,2*PI,'#f3ad5d56',2.2)
  arc(0,142,95,43,PI,2*PI,'#48221a97',3.5)
  arc(0,145,93,42,PI,2*PI,'#ffc67361',2)
  path('#ffcd84bf',[-61,36,'b',-61,67,-82,102,-92,120],3)
  path('#3b211ca4',[47,53,'q',44,82,64,113],13)
  path('#fa8a4761',[47,53,'q',44,82,64,113],3)
 }
 function meniscus(tilt,level,t,coffee){
  g.save()
  path('#2a15111b',glass);g.clip()
  // Infer the visible fill line from a rotated section. A wide ellipse
  // follows the water surface without tilting with the vessel's marks.
  const sn=sin(tilt),cs=cos(tilt)
  let y
  if(!tilt)y=179-level*140
  else{
   let a=-195,b=206
   for(let j=0;j<9;j++){
    y=(a+b)*.5
    let n=0
    for(const p of vessel)if(p[0]*sn+p[1]*cs>y)n++
    if(n/vessel.length>level)a=y
    else b=y
   }
  }
  g.rotate(-tilt)
  let l=193,r=-193
  for(const p of vessel)if(abs(p[0]*sn+p[1]*cs-y)<5){
   const x=p[0]*cs-p[1]*sn;l=min(l,x);r=max(r,x)
  }
  const w=max(12,(r-l)*.55),x=(r+l)*.5,h=w*.237
  const liquid=coffee?grad(0,y,0,191,'#3f1114','#180d15','#281115','#4d190f'):grad(0,y,0,190,'#c08149b9','#a969368f','#59392a92','#c77c427e')
  rect(-256,y,512,260,liquid)
  ell(x,y,w,h,coffee?grad(x-w,y,x+w,y,'#743817','#30151b','#150b13','#431510'):grad(x-w,y,x+w,y,'#ffcc8db1','#9a5a306b','#b98048b2'))
  arc(x,y,w,h,.09,3.3,coffee?'#cf743d':'#ffe4a8',2)
  for(let j=0;j<5;j++){
   const p=(j*2.1+t*.3)%4
   arc(x,y,w-j,h-j*.21,p,p+.28,'#fff7c8cb',1.1)
  }
  if(!coffee){
   seed=219
   for(let j=0;j<64;j++){
    const k=rand(),px=x+(rand()-.5)*w*2,py=y+((t+rand()*4)%2)*38
    if(k<.5)rect(px,py,1,1,'#fffad5aa')
    else arc(px,py,1+k,1+k,3.5,5.4,'#ffedaf88')
   }
  }
  g.restore()
 }
 function frontGlass(refined){
  // Distorted window and lamplight on the curved front wall.
  path('#ffd17055',[-60,29,'q',-63,80,-80,98,'q',-112,144,-69,165,'q',-80,139,-57,94,'q',-46,48,-52,23])
  path('#ffdda9ab',[-38,59,'q',-34,75,-48,103,-42,103,'q',-29,72,-31,61])
  path('#fffbd8d4',[-60,57,-91,112,'q',-97,139,-84,145,-79,122,-61,83])
  path('#ffdd95aa',[-52,66,-69,115,-65,111,-46,68])
  path('#fff3c0da',[-58,69,'q',-86,116,-81,135],3)
  path('#fff2a5ae',[70,81,'q',89,114,95,130],2)
  path('#ffcf85da',[76,124,89,131,84,136,70,133])
  path('#291322',glass,2)
  arc(0,142,97,46,.25,2.76,'#78442f',3.5)
  arc(0,139,97,46,.31,2.92,'#ffc988',1.9)
  arc(0,139,95,42,.38,2.56,'#fdb6569e',1.6)
  arc(0,139,95,45,1.48,2.16,'#fff7cc',2.8)
  arc(0,137,96,42,.44,1.01,'#ffedc8',2.2)
  star(-85,114,1.3)
  const band=[-64,18,'b',-49,41,42,42,64,18,67,48,'b',45,72,-48,72,-67,48,'z']
  traced(band,horizontal(0,67,coal),2)
  arc(0,12,65,24,.55,2.91,'#aa7663',1.7)
  arc(0,42,64,23,.47,2.66,'#8c5033',1.6)
  arc(0,20,65,19,.56,2.85,'#1a0f17',2)
  for(let i=0;i<7;i++){
   const y=95+i*10,x=36+i*2
   path('#ffe8b3d4',[x+7+(i%2?0:6),y,x,y+2],1.5)
  }
  if(refined){
   for(const x of [-51,51]){
    ell(x,41,5,6,ink);ell(x,41,4,5,horizontal(x,4,steel))
    path(ink,[x-1,39,x+1,43],1.5)
   }
   arc(0,40,36,14,1.02,2.1,'#fffbc982',1)
  }
  traced([-104,-9,-62,-4,-65,22,'q',-76,21,-104,-9],'#cb9458aa',2)
  path('#ffeebbe2',[-99,-8,-80,8,-67,20],2)
  traced(lip,grad(0,-26,0,25,'#160e17d5','#48202adb','#76442ac0','#cc8554d2'),2.5)
  path('#ffdfa1',lip,1.5)
  arc(0,0,75,23,3.57,5.62,'#ffde91',2)
  arc(0,0,69,19,.84,2.65,'#eb873f',1.8)
  arc(0,0,65,20,3.65,4.7,'#ab6548',2)
  arc(0,0,76,24,.35,1.75,'#fffad8',2.2)
  path('#fffaca',[-102,-9,-68,-10],2)
  star(-50,-17,.85)
 }
 function carafe(tilt,level,t,coffee,refined){
  plate('backglass',-115,-64,279,261,rearGlass,7)
  if(level>.001)meniscus(tilt,level,t,coffee)
  plate(refined?'engraved':'frontglass',-115,-64,279,261,()=>frontGlass(refined),9)
  // Letter the glass after scaling it, or the digits lose whole strokes.
  g.save();g.font='bold 10px Cedar,monospace';g.textAlign='right'
  for(let i=0;i<4;i++){
   const x=32+i*4,y=101+i*20,value=400-100*i
   if(refined){g.fillStyle='#281123';PanelType.draw(g,value,x+1,y+1,14)}
   g.fillStyle=refined?'#fff2cf':'#ffedc9'
   PanelType.draw(g,value,x,y,refined?14:10)
  }
  g.restore()
 }
 function rinseBowl(){
  shadow(16,45,108,27)
  cuff(0,28,51,8,19,wood)
  const p=[-89,0,'b',-80,42,-46,59,0,59,'b',46,59,80,42,89,0]
  traced(p,horizontal(0,87,['#12141e','#36445a','#6f94a6','#384a61','#2d2942','#523434','#291f28']))
  for(let i=0;i<82;i++){
   const x=cos(i)*76,y=19+sqrt(1-(x*x/5780))*32
   path('#f9eba324',[x*.98,y,x,y-12],1.4)
  }
  ell(0,0,89,31,ink);ell(0,0,87,29,'#f7dfad')
  ell(0,0,83,26,grad(-58,-18,39,31,'#251721','#473033','#493443','#a78051'))
  arc(0,0,86,28,3.35,4.78,'#fffbc7',2)
  arc(0,-2,87,32,.42,1.86,'#c2885c',1.5)
  arc(0,0,76,25,1.78,2.7,'#e3ad74',1.4)
 }
 function decant(s,t,refined){
  const q=clamp(s.tilt),theta=-q*1.66
  const x=261-q*115,y=113+q*54
  const fall=clamp((s.tilt-.866)*7.4),volume=min(.67,.055+(s.water||45)/507)
  turn(121,311)
  plate('bowl',-104,-43,249,123,rinseBowl,13)
  if(fall>.02){
   ell(0,3,74,21,'#d5a26273')
   arc(0,3,74,21,.5,2.5,'#ffe0a3',1.2)
  }
  g.restore()
  shadow(x+sin(-theta)*95,303,136,45,.98-q*.68)
  turn(x,y,theta)
  carafe(theta,volume*(1-fall*.73),t,false,refined)
  g.restore()
  const spX=x-101*cos(theta)+7*sin(theta),spY=y-101*sin(theta)-7*cos(theta)
  if(fall>.02){
   const u=spX-23,v=311
   const p=[spX+6,spY-3,'q',u+1,spY+12,u,v]
   path('#743626b8',p,13*fall)
   path('#b8bdb2d9',p,9*fall)
   path('#fff7d7',p,4*fall)
   for(let j=0;j<6;j++){
    const phase=(t*1.38+j/6)%1,rx=phase*42+3
    arc(u,v,rx,rx*.32,.4,2.6,'#fcefd6a3',1)
   }
  }
  steam(x,y-12,t,.63*(1-q))
 }
 // A copy of the cream mug beside the toaster. A cup thrown at the
 // wheel is drawn directly from its saved contour and glaze instead.
 function coaster(){
  shadow(26,17,172,68,.92)
  cuff(0,0,126,13,55,wood)
  ell(0,0,126,55,grad(-66,-38,72,61,'#ffb852','#dfa066','#c86c2a','#db8530'))
  g.save();g.clip()
  seed=794
  for(let k=0;k<136;k++){
   const y=-53+rand()*109
   path(k%4?'#49141940':'#ffc67968',[-126,y,'b',-59,y+9,36,y-9,105+rand()*40,y+rand()*12],.25+rand()*1.52)
  }
  for(let k=0;k<5;k++){
   const x=rand()*212-106,y=rand()*110-55
   for(let j=0;j<7;j++)ell(x-4*j,y+j*.24,6+7*j,1.3+1.6*j,k%2?'#6f311733':'#ffbe606b',1)
  }
  g.restore()
  ell(0,0,124,54,'#fee092',1.6)
  ell(0,0,114,47,'#a04417',2.3)
  ell(0,2,115,47,'#ffc37b',1.6)
  ell(0,0,124,55,'#652415',1)
  arc(0,0,125,54,1.7,3.78,'#ffde81',2)
  arc(0,5,126,56,1.56,3.74,'#fcb759aa',1.45)
  shadow(9,11,109,48,.99)
 }
 function dinerMug(){
  const grip=[69,17,'b',102,3,139,-2,136,52,'b',130,98,108,93,64,109]
  path(ink,grip,24)
  path('#844a33',grip,20)
  path('#c08b62',grip,13)
  path('#ffeaba',[69,13,'b',112,-5,144,8,131,62,'b',129,91,91,91,64,105],11)
  path('#fff8d0',[88,5,'q',120,-6,130,16],4.5)
  path('#fff1bb',[100,97,'q',123,91,128,68],3)
  const body=[-82,-1,-79,116,'b',-77,166,80,160,80,119,82,-1,'z']
  traced(body,horizontal(0,82,['#946250','#ffd492','#fff0bc','#fad39d','#e7ad76','#ba7a52','#945740','#bb7650']),2.7)
  g.save();g.clip()
  rect(-84,44,168,106,grad(0,44,0,150,'#fff5a100','#782c1310','#5926230c','#60211673'))
  rect(-56,16,6,98,grad(0,41,0,125,'#fffce19c','#fffde864','#fffce00f'))
  path('#fff8cb9d',[-62,19,-66,13,-66,100,-61,104])
  rect(-46,25,2,49,'#fff6c785')
  rect(67,-10,3,126,'#ffc67370')
  seed=53
  for(let i=0;i<550;i++){
   const x=rand()*162-81,y=5+rand()*143
   rect(round(x),round(y),1+rand()**4,1,i%5?'#763b2041':'#fffed2ac')
  }
  arc(0,114,78,29,.18,2.88,'#6929175e',3.5)
  arc(0,108,76,31,1.75,2.53,'#ffe3a58c',2.6)
  g.restore()
  ell(0,0,83,35,grad(-70,0,70,0,'#ffe2a7','#fff5b8','#e5a76e'))
  ell(0,0,83,35,ink,2.3)
  ell(0,0,76,31,grad(-22,-31,28,21,'#965540','#d1824c','#f7c575'))
  ell(0,0,77,31,'#fee6a4',1.9)
  arc(0,0,80,33,3.5,5.45,'#fffdd8',3)
  arc(0,0,80,33,.38,2.83,'#fff9cf',2)
  star(-48,26,1.25)
 }
 function coffeeSurface(s,t){
  g.save();ell(0,0,76,30,'#00000000');g.clip()
  const b=s.result?.yieldG??round(s.brewed||210)
  const r=b/218
  const light=clamp((r-.9)*1.32+.55-.18*(s.roast||0))
  const y=8+min(37,max(0,1-r)*51)
  ell(0,y,76,29,grad(0,y-29,0,y+22,'#581d0e','#290e0f','#1b0d14','#361113'))
  ell(0,y,76,29,roundLight(0,y,70,'#4c191100','#4714140f','#6f261867'))
  ell(0,y,74,28,'#eca456',1.25)
  ell(0,y,72,27,'#e475288d',2.1)
  g.save();g.clip()
  g.globalAlpha=.54+light*.38
  path('#8f625646',[-62,y-26,-19,y-27,-29,y-2,-73,y-4])
  path('#fbe9b249',[-15,y-25,-8,y-26,-14,y-2,-23,y-3])
  path('#672d1b83',[-43,y-23,-36,y-27,-42,y+1,-48,y-2])
  path('#fff9c99d',[-59,y-16,-37,y-19,-44,y-14,-53,y-14])
  arc(0,y,71,27,3.42,4.48,'#fffbd8',2.5)
  arc(0,y,69,24,.07,.64,'#ffed95',1.5)
  arc(0,y,69,26,.92,1.41,'#a3684b',1.4)
  g.restore()
  seed=466
  for(let j=0;j<132;j++){
   const a=j===0?0:rand()*T
   const d=j<32?rand()*.27:rand()*.051
   const x=(1-d)*69*cos(a),v=(1-d)*26*sin(a)
   const h=j<32&&v<0?.5+rand()**3*1.8:rand()**2*1.35
   bubble(x,y+v,h*(.95+.14*sin(.57*t+j)),true)
  }
  g.restore()
 }
 function cup(s,t,game){
  const roast=s.roast||0
  shadow(353,208,132,59)
  turn(324,76,0,.86)
  carafe(0,.025,t,true,game?.kitchenArt==='refined')
  g.restore()
  turn(175,280)
  plate('coaster',-151,-77,349,180,coaster,14)
  g.restore()
  const made=game&&window.Ceramics?.held(game)
  let rim
  if(made){
   rim=Ceramics.place(g,Ceramics.still(made,.42),174,316,191,205,{color:'#291113',level:.92})
  }else{
   turn(175,153)
   plate('cream',-91,-39,250,201,dinerMug,7)
   if(game?.kitchenArt==='refined')plate('transfer',-83,24,166,117,transfer)
   coffeeSurface(s,t)
   g.restore()
  }
  for(const [x,y,a,u] of [[73,139,-.35,1.4],[55,117,1.71,1.15],[356,309,2,1.4],[368,322,-.31,1.2],[385,301,1.34,1.12]]){
   shadow(x+5,y+5,18,11,.75);bean(x,y,a,u,roast)
  }
  if(rim){
   turn(rim.x,rim.y,0,min(1,rim.rx/66),1)
   steam(0,0,t,1.63);g.restore()
  }else steam(179,163,t,1.63)
 }
 function station(s,t,game){
  const wash=s.phase==='rinse',shift=s.shake||0
  turn(240+shift,192)
  const paper=setCone(game,false)
  g.scale(paper,paper)
  const skew=s.skew||0
  turn(skew*3,-skew*4,0,1+skew*.021,1+skew*.027)
  plate('liner',-133,-119,267,240,()=>placed(129,114),5)
  if(!wash||s.rinse>0)wetPaper(s,wash)
  g.restore()
  if(!wash&&(s.phase!=='load'||s.load>0))grounds(s,t,paper)
  g.restore()
  if(s.phase==='load')jar(s,t)
  if(s.phase==='rinse'||s.phase==='pour')spout(s,t)
 }
 function draw(ctx,s,t,game){
  if(!flutes)cone(14)
  g=ctx;seed=281;g.save()
  g.lineCap='round';g.lineJoin='round';g.imageSmoothingEnabled=false
  const refined=game?.kitchenArt==='refined'
  if(refined){
   const narrow=['grind','result'].includes(s.phase)
   plate('cloth',26,38,433,345,towel)
   if(narrow)shadow(246,328,128,38,.44)
  }
  switch(s.phase){
   case 'grind':grinder(s,refined);break
   case 'fold':case 'open':filter(s);break
   case 'seat':seat(s,game);break
   case 'empty':decant(s,t,refined);break
   case 'result':cup(s,t,game);break
   default:station(s,t,game)
  }
  g.restore();g=null
 }
 return {draw,filterScale:game=>projection(game,false)?.scale??1}
})()
