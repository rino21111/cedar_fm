/* One sheet from the writing desk. A crease is the perpendicular
   bisector of the corner and its landing point. Clip the layers at
   that line and turn them over in reverse order, print and all. */
window.PaperFold=(()=>{
 'use strict'
 const {min,max,round,hypot,sin,cos,abs,PI}=Math
 const clamp=(x,a=0,b=1)=>max(a,min(b,x))
 const tau=2*PI,half=110,end=310,cx=224,cy=37
 const stocks={
  letter:{name:'Letter paper',note:'Medium weight',weight:1,color:'#ffedc2',shade:'#e5b37d'},
  graph:{name:'Graph paper',note:'Heavier stock',weight:1.16,color:'#d4e2c7',shade:'#96ab92'},
  news:{name:'Newsprint',note:'Featherweight',weight:.78,color:'#d5bd96',shade:'#ae864c'}
 }
 // Distances in millimetres, sweep from zero to a second full tuck.
 const plans={
  dart:{name:'Dart',note:'A long point for a brisk, level throw.',nose:0,sweep:1,keel:22,fins:0},
  glider:{name:'Glider',note:'A broad wing for a slow, gentle glide.',nose:95,sweep:0,keel:22,fins:0},
  jet:{name:'Jet',note:'Deep grip, swept wings. Give it some speed.',nose:42,sweep:1,keel:39,fins:0},
  float:{name:'Floater',note:'A short nose and plenty of wing for still air.',nose:130,sweep:0,keel:11,fins:0},
  stunt:{name:'Tumbler',note:'Light wings and folded tips for quick rolls.',nose:53,sweep:.6,keel:24,fins:20},
  custom:{name:'Custom',note:'Set your own creases before you fold.',nose:66,sweep:.6,keel:22,fins:12},
  // Each bevel sets inward and forward reach in mm. A rolled edge
  // goes underneath the corner folds.
  wren:{name:'Wren',note:'A square brow and two clipped corners.',nose:0,sweep:0,keel:18,fins:0,brow:32,bevel:[38,38]},
  loon:{name:'Loon',note:'A rolled edge puts weight up front.',nose:62,sweep:0,keel:24,fins:0,roll:62},
  spruce:{name:'Spruce',note:'A high taper and a narrow tail for speed.',nose:0,sweep:.69,keel:29,fins:0,bevel:[48,60]},
  comet:{name:'Comet',note:'Three tucks make a long, fine point.',nose:0,sweep:.8,keel:35,fins:0,needle:true},
  heron:{name:'Heron',note:'A double nose fold for a long glide.',nose:124,sweep:0,keel:13,fins:0,pinch:62,bevel:[33,54]},
  skiff:{name:'Skiff',note:'A broad, flat bow with raised sides.',nose:84,sweep:0,keel:17,fins:18,roll:84,brow:68,taper:16},
  kestrel:{name:'Kestrel',note:'Swept shoulders and canted tips for rolls.',nose:46,sweep:.91,keel:30,fins:20,taper:-14,bevel:[29,24]},
  manta:{name:'Manta',note:'Broad shoulders and a diamond tail.',nose:88,sweep:0,keel:12,fins:0,roll:46,brow:29,bevel:[66,77]},
  osprey:{name:'Osprey',note:'Fast, with a heavy nose and pinched tail.',nose:37,sweep:.78,keel:34,fins:14,roll:37,taper:12,bevel:[34,45]},
  aurora:{name:'Aurora',note:'A short, lively wing with a double tuck.',nose:117,sweep:.48,keel:14,fins:19,pinch:59,taper:-13,bevel:[42,30]},
  swift:{name:'Swift',note:'A rolled nose and narrow wings for fast rolls.',nose:26,sweep:.99,keel:32,fins:20,roll:26,taper:-15},
  lark:{name:'Lark',note:'A shallow grip and clipped tail for catching updrafts.',nose:65,sweep:.62,keel:11,fins:20,pinch:32,bevel:[29,28]}
 }
 const ids=Object.keys(plans)
 const capacity=ids.length
 const pattern=d=>plans[typeof d==='string'?d:d.design]||plans.dart
 function shape(d){
  const id=typeof d==='string'?d:d.design
  const spec=id==='custom'&&d.shape
  const p=plans[id]||plans.dart
  const pick=(key,lo,hi)=>Number.isFinite(spec?.[key])?clamp(spec[key],lo,hi):p[key]
  return {nose:pick('nose',0,130),sweep:pick('sweep',0,1),keel:pick('keel',11,39),fins:pick('fins',0,20)}
 }
 function order(d){
  const {nose,sweep,fins}=shape(d)
  const {roll=0,brow,pinch,bevel,taper,needle}=pattern(d)
  const steps=[]
  if(roll)steps.push('roll')
  steps.push(...(brow?['browL','browR']:['cornerL','cornerR']))
  if(sweep)steps.push('edgeL','edgeR')
  if(needle)steps.push('needleL','needleR')
  if(pinch)steps.push('pinch')
  if(nose>roll)steps.push('nose')
  if(fins)steps.push(...(taper?['finAngleL','finAngleR']:['finL','finR']))
  if(bevel)steps.push('bevelL','bevelR')
  return [...steps,'spine','wingR','wingL']
 }
 function fresh(design='dart',stock='letter',spec){
  const d={design,stock,folds:[]}
  if(design==='custom')d.shape=shape({design,shape:spec})
  return d
 }
 const dist=([x,y],[u,v])=>hypot(u-x,v-y)
 const mix=(a,b,t)=>a+(b-a)*t
 const lerp=([x,y],[u,v],t)=>[mix(x,u,t),mix(y,v,t)]
 const identity=[1,0,0,1,0,0],mirror=[-1,0,0,1,0,0]
 const project=([a,b,c,d,e,f],[x,y])=>[x*a+y*c+e,x*b+y*d+f]
 const product=([a,b,c,d,e,f],[u,v,w,x,y,z])=>[
  a*u+c*v,b*u+d*v,a*w+c*x,b*w+d*x,a*y+c*z+e,b*y+d*z+f
 ]
 const signed=({a,b,c},[x,y])=>a*x+b*y-c
 function normal(x,y,[u,v]){
  const r=hypot(x,y)||1
  return {a:x/r,b:y/r,c:(u*x+v*y)/r}
 }
 function crease([x,y],[u,v]){
  return normal(x-u,y-v,[(x+u)/2,(y+v)/2])
 }
 function through(p,q){
  return normal(q[1]-p[1],p[0]-q[0],p)
 }
 function reflect({a,b,c},amount=2){
  return [1-amount*a*a,-amount*a*b,-amount*a*b,1-amount*b*b,amount*a*c,amount*b*c]
 }
 function clip(poly,line,side){
  const out=[]
  let u=poly.at(-1),x=side*signed(line,u)
  for(const v of poly){
   const y=side*signed(line,v)
   if((x<0)!==(y<0)&&x&&y)out.push(lerp(u,v,x/(x-y)))
   if(y>=0)out.push(v)
   x=y;u=v
  }
  return out
 }
 function wound(p){
  let sum=0,u=p.at(-1)
  for(const v of p){sum+=u[0]*v[1]-u[1]*v[0];u=v}
  return sum/2
 }
 const area=p=>abs(wound(p))
 const sheet=()=>[{poly:[[-half,0],[half,0],[half,end],[-half,end]],m:identity,back:false}]
 function map(f,m,turn=true){
  return {poly:f.poly.map(p=>project(m,p)),m:product(m,f.m),back:f.back!==turn}
 }
 function fold(faces,line,close=1){
  const stay=[],lift=[]
  const m=reflect(line,1-cos(close*PI))
  for(const f of faces){
   const a=clip(f.poly,line,-1),b=clip(f.poly,line,1)
   if(area(a)>.002)stay.push({...f,poly:a})
   if(area(b)>.002)lift.push(map({...f,poly:b},m,close>.5))
  }
  if(close>.5)lift.reverse()
  return {stay,lift,all:[...stay,...lift]}
 }
 // Locate the real shoulder, including a skew left by the previous fold.
 function near(faces,q){
  let d=38,p=q
  for(const f of faces)for(const v of f.poly)if(dist(v,q)<d){p=v;d=dist(v,q)}
  return p
 }
 const nose=d=>shape(d).nose
 function build(d){
  let faces=sheet(),under=null,verso=null
  for(const f of d.folds){
   const part=fold(faces,f.line)
   if(f.id==='spine'){
    under=part.stay
    faces=part.lift
   }else if(f.id==='wingR'){
    // Keep both sides for the half-turn after folding the first wing.
    verso={faces:part.all,under}
    faces=under.map(v=>map(v,mirror)).reverse()
    under=part.all.map(v=>map(v,mirror)).reverse()
   }else faces=part.all
  }
  return {under,faces,verso}
 }
 function guide(d,state=build(d)){
  const id=order(d)[d.folds.length]
  if(!id)return null
  const {nose:y,sweep,keel,fins}=shape(d),r=id.endsWith('R')?1:-1
  if(id==='spine')return {id,from:[0,y],to:[0,end],line:through([0,y],[0,end])}
  const {roll=0,brow=0,pinch=0,bevel,taper=0,needle}=pattern(d)
  const shoulder=half*Math.tan(PI/4-sweep*PI/8)
  const dartSlope=.293
  let from,to
  if(id==='roll'){
   from=[0,0];to=[0,roll*2]
  }else if(id==='pinch'||id==='nose'){
   const z=id==='pinch'?roll:pinch||roll
   from=near(state.faces,[0,z])
   // A skewed point can already reach the next crease. Leave enough
   // paper to grip and tuck forward even when the two folds run together.
   to=[from[0],max(from[1]+24,2*(id==='pinch'?pinch:y)-from[1])]
  }else if(id.startsWith('corner')||id.startsWith('brow')){
   from=near(state.faces,[half*r,roll])
   to=[r*brow,roll+half-brow]
  }else if(id.startsWith('edge')||id.startsWith('needle')){
   const third=id.startsWith('needle')
   from=near(state.faces,[r*half,roll+(third?half*half/shoulder:half)])
   const ideal=through([0,roll],[r*(third?dartSlope*half:shoulder),roll+half])
   to=project(reflect(ideal),from)
  }else if(id.startsWith('fin')){
   from=near(state.faces,[r*half,end])
   const line=through([from[0]-r*fins,end],[from[0]-r*(fins-taper),end-120])
   to=project(reflect(line),from)
  }else if(id.startsWith('bevel')){
   from=near(state.faces,[r*(half-fins),end])
   to=[from[0]-r*bevel[0],from[1]-bevel[1]]
  }else{
   // The diagonal bevel meets the trailing edge on its bisector.
   const cut=bevel?(bevel[0]**2+bevel[1]**2)/(2*bevel[0]):0
   const width=needle?dartSlope*end:half-fins-cut
   const root=through([0,y],[-keel*r,end])
   const grip=[-r*width,end]
   from=near(state.faces,grip)
   if(bevel){
    // A crooked bevel can eat into the grip. In that case lift from
    // the outer corner farther up the wing, never the centre crease.
    let nearest=Infinity
    for(const {poly} of state.faces)for(const v of poly){
     if(-r*signed(root,v)<22)continue
     const delta=dist(v,grip)
     if(delta<nearest){from=v;nearest=delta}
    }
   }
   to=project(reflect(root),from)
  }
  return {id,from,to,line:crease(from,to)}
 }
 function settle(g,p,rough=0){
  const dx=p[0]-g.to[0],dy=p[1]-g.to[1],deviation=hypot(dx,dy)
  if(g.id==='spine'){
   if(dy < -18||abs(dx)>20)return null
   return {id:g.id,dx,dy:0,rough,line:through(g.from,[dx*.6,end])}
  }
  const short=g.id.startsWith('fin')
  const reach=dist(g.from,g.to)
  if(deviation>min(short?10:g.id==='nose'?36:30,.62*reach)||dist(g.from,p)<.4*reach)return null
  return {id:g.id,dx,dy,line:crease(g.from,p)}
 }
 function ideal(d){
  if(typeof d==='string')d={design:d}
  const copy=fresh(d.design,d.stock,d.shape)
  let g
  while((g=guide(copy)))copy.folds.push(settle(g,g.to))
  return copy
 }
 // Unfold the two wings for flight. Split every layer on the actual
 // spine and wing creases. Shearing to put the roots at x = 0 keeps
 // the area of each layer and its fore-aft mass distribution intact.
 function panels(d){
  if(!d.folds||d.folds.length!==order(d).length)d=ideal(d)
  const i=d.folds.length-3,spine=d.folds[i].line
  const {faces}=build({...d,folds:d.folds.slice(0,i)})
  const out={body:[],left:[],right:[]}
  for(const sign of [-1,1]){
   const right=sign>0,m=right?reflect(spine):mirror
   const {a,b,c}=d.folds[i+(right?1:2)].line
   const line={a:a*m[0]+b*m[1],b:a*m[2]+b*m[3],c:c-a*m[4]-b*m[5]}
   for(const {poly} of faces){
    const side=clip(poly,spine,sign)
    if(!side.length)continue
    const wing=clip(side,line,1),body=clip(side,line,-1)
    if(area(body)>.002)out.body.push(body)
    if(area(wing)>.002)out[right?'right':'left'].push(
     wing.map(p=>[sign*signed(line,p)/max(.01,abs(line.a)),p[1]]))
   }
  }
  return out
 }
 // Evaluate in sheet units. A pair of matching but shallow folds may
 // affect lift without producing a persistent roll to one side.
 function performanceOf(d){
  const parts=Object.fromEntries(d.folds.map(f=>[f.id,f]))
  const tip=parts.nose||parts.roll||{dx:0,dy:0}
  const fl=parts.finL||parts.finAngleL,fr=parts.finR||parts.finAngleR
  const cl=parts.cornerL||parts.browL,cr=parts.cornerR||parts.browR
  const l=parts.needleL||parts.edgeL||cl,r=parts.needleR||parts.edgeR||cr
  const bl=parts.bevelL,br=parts.bevelR
  const a=parts.wingR,b=parts.wingL,sp=parts.spine
  const error=d.folds.reduce((sum,f)=>sum+hypot(f.dx,f.dy)**2+(f.rough||0)**2,0)
  const rms=Math.sqrt(error/d.folds.length)
  const accuracy=clamp(1-rms/36)
  const alignment=clamp((sp.dx*.82+(fl&&fr?(fl.dx+fr.dx)*.4+(fr.dy-fl.dy)*.5:0)+(a.dx+b.dx)*.48+(a.dy-b.dy)*.32+
   (l.dx+r.dx+tip.dx)*.32+(r.dy-l.dy)*.23+(cl.dx+cr.dx)*.16+(bl&&br?(bl.dx+br.dx)*.32+(br.dy-bl.dy)*.26:0))/22,-1,1)
  const lift=clamp(((a.dy+b.dy)*.5+(a.dx-b.dx)*.18-(l.dy+r.dy)*.14-tip.dy*.32)/22,-1,1)
  return {accuracy,alignment,lift}
 }
 function makePlane(d,id){
  const {weight,color}=stocks[d.stock]
  return {design:d.design,stock:d.stock,...(d.design==='custom'?{shape:shape(d)}:{}),folds:d.folds,id,color,weight,...performanceOf(d),trim:0,flap:0,best:0,landings:0,flights:0}
 }
 function latest(s){
  const book=s.discover?.paperPlanes
  return book?.planes?.find(p=>p.id===book.select)||book?.planes?.at(-1)||null
 }
 function keep(book,slot){
  if(!book.draft||guide(book.draft)||book.planes.length>=capacity&&!book.planes[slot])return null
  const plane=makePlane(book.draft,book.next++)
  if(book.planes.length<capacity)book.planes.push(plane)
  else book.planes[slot]=plane
  book.select=plane.id
  delete book.draft
  return plane
 }
 // Front and back share the same fibres. Flashing the blank verso as
 // a corner turns makes it possible to read a fold from the print.
 function art(g){
  const textures=new Map()
  let seed=9
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
  function fill(c,w){
   if(w){g.lineWidth=w;g.strokeStyle=c;g.stroke()}
   else{g.fillStyle=c;g.fill()}
  }
  function path(p,c,w){
   g.beginPath()
   for(const [x,y] of p)g.lineTo(x,y)
   if(!w)g.closePath()
   fill(c,w)
  }
  function roundel(x,y,r,c,w=0,h=r){
   g.beginPath();g.ellipse(x,y,r,h,0,0,tau);fill(c,w)
  }
  function band(x,y,u,v,...colors){
   const k=g.createLinearGradient(x,y,u,v)
   colors.forEach((c,i)=>k.addColorStop(i/(colors.length-1),c))
   return k
  }
  function pose(x,y,a=0){
   g.save();g.translate(x,y);g.rotate(a)
  }
  function label(text,x,y,font,c,align='left'){
   g.fillStyle=c;g.font=font;g.textAlign=align;g.fillText(text,x,y)
  }
  function evergreen(x,y,w,h,c){
   box(x-.5,y-h*.67,1,h*.67,c)
   for(let j=1;j<5;j++){
    const b=y-h+j*h*.22,a=w*(j*.19+.2)
    path([[x,b-h*.27],[x-a,b],[x,b-h*.045],[x+a,b]],c)
   }
  }
  function sheetTexture(stock,back){
   const key=stock+back
   if(textures.has(key))return textures.get(key)
   const t=document.createElement('canvas')
   t.width=half*2;t.height=end
   const save=g
   g=t.getContext('2d')
   const {color,shade}=stocks[stock]
   box(0,0,t.width,end,band(20,13,180,end,'#fff8d3',color,color,shade))
   box(0,0,t.width,end,color+'ad')
   seed=512
   for(let i=0;i<3100;i++){
    box(round(rand()*t.width),round(rand()*end),1+round(rand()**5*3),1,i%2?'#62391413':'#fffbcd5e')
   }
   const copper='#a74a2d',forest='#28584e'
   if(stock==='letter'){
    if(back)g.globalAlpha=.21
    // Silk-screened two-colour stationery.
    for(const y of [6,300]){
     for(let j=8;j<212;j+=12){
      path([[j+5,y],[j+11,y],[j+8,y+4],[j+2,y+4]],j%24===8?copper:forest)
     }
    }
    g.globalAlpha=back?.34:.92
    roundel(110,40,17,copper,1)
    roundel(116,35,6,'#c76636')
    path([[91,46],[101,36],[110,44],[120,39],[129,46],[110,52]],forest)
    for(const [x,y,w,h] of [[103,53,6,21],[111,52,4,14],[121,51,5,19]])evergreen(x,y,w,h,forest)
    label('CEDAR',82,44,'bold 12px Georgia',forest,'right')
    label('FM',137,44,'bold 12px Georgia',copper)
    for(let y=75;y<288;y+=15)box(20,y,180,1,'#47635527')
    for(const x of [10,206])box(x,280,4,1,forest)
   }else if(stock==='graph'){
    g.globalAlpha=back?.52:.85
    for(let x=10;x<220;x+=10)box(x,0,1,end,x%50?'#47726644':'#47726680')
    for(let y=10;y<end;y+=10)box(0,y,220,1,y%50?'#47726644':'#47726680')
    box(25,0,1,end,'#b94134a0')
    for(const y of [23,155,287]){roundel(11,y,4,'#a9927588');roundel(11,y+1,3,'#fff8d3a6')}
   }else{
    const ink='#45383a'
    box(0,0,t.width,end,'#9d6e3347')
    g.globalAlpha=back?.72:.92
    box(9,9,202,1,ink)
    label(back?'Along the Shore':'The Cedar Dispatch',110,30,'bold 19px Georgia',ink,'center')
    box(9,36,202,2,ink);box(9,39,202,1,ink)
    const left=back?79:10
    box(left,48,131,68,ink)
    box(left+1,49,129,65,shade)
    roundel(left+72,67,14,'#e7d09e')
    for(let i=1;i<130;i++){
     const x=left+i
     const y=round(80-13*sin(i*.055)-6*cos(i*.087)-3*rand())
     box(x,y,1,114-y,'#45383a98')
     const h=round(92-7*cos(i*.1)-3*rand())
     box(x,h,1,114-h,'#45383ac7')
     if(i%4===0)evergreen(x,112,2,5+24*abs(.5-i/132)*rand(),ink)
     if(i%2)box(x,50,1,60,'#ddb77938')
    }
    box(74,119,1,182,ink+'8a');box(145,119,1,182,ink+'8a')
    for(let i=0;i<3;i++){
     const x=10+i*69
     for(let y=i===(back?0:2)?48:121;y<300;y+=4){
      if(rand()<.04){box(x,y,round(32+rand()*30),3,ink+'bd');y+=2;continue}
      for(let j=0;j<60;){
       const w=min(60-j,2+round(rand()*16))
       box(x+j,y,w,1,ink+'ce');box(x+j,y+1,w,1,ink+'8a')
       for(let k=0;k<w;k+=3)box(x+j+k,y,1,2,shade+'5a')
       j+=w+2
      }
     }
    }
    box(9,303,202,1,ink)
   }
   g=save
   textures.set(key,t)
   return t
  }
  function tools(){
   const key='tools'
   if(!textures.has(key)){
    const tile=document.createElement('canvas')
    tile.width=448;tile.height=400
    const save=g;g=tile.getContext('2d')
    const black='#2b1720',metal='#603932'
    // The boxwood rule sits left of the sweep of the paper.
    pose(37,28,.087)
    box(-6,6,32,303,'#1807196b');box(-5,5,30,304,'#22081975')
    box(-3,-1,30,303,black);box(-2,0,28,301,'#8f512c')
    box(-2,0,28,299,band(-2,0,26,0,'#bc6f35','#f5c070','#e19a47','#bd692c'))
    box(-2,0,1,298,'#ffdb98');box(-1,0,27,1,'#ffde98')
    box(24,0,1,299,'#8a421b')
    box(10,0,3,298,'#a24a1821')
    for(let i=0;i<64;i++){
     const x=round(rand()*26),y=round(rand()*256)
     box(x,y,1,round(rand()*40),i%2?'#ffda9228':'#3a193121')
    }
    for(let i=0;i<=90;i++){
     const y=15+i*3
     box(16+(i%5?5:i%10?3:0),y,i%5?5:i%10?7:10,1,black)
     if(i%10===0&&i)label(String(i/10),6,y+4,'bold 9px Georgia',metal)
    }
    box(0,15,2,270,metal);box(1,15,1,270,'#eeae58')
    roundel(11,8,4,'#ffeaaa');roundel(11,7,4,metal);roundel(11,8,2,black)
    g.restore()
    // A worn hex pencil, ferrule, wood at the point and lead.
    pose(420,82,.123)
    for(const [offset,c] of [[6,'#1a071624'],[3,'#17091d69']]){
     box(-10,offset+3,20,201,c)
     path([[-10,201+offset],[10,201+offset],[0,235+offset]],c)
    }
    path([[-8,2],[-6,-2],[5,-2],[8,2],[8,200],[0,233],[-8,200]],black)
    box(-7,0,14,15,band(-7,0,7,0,'#b04c34','#f2ab74','#d76d50','#9c3226'))
    for(const y of [11,13,19,22]){
     box(-9,y,18,4,black);box(-8,y,16,3,band(-8,0,8,0,'#954d32','#f8d4a3','#f7a752','#874320','#cf8139'))
    }
    box(-7,26,14,172,'#b84c20');box(-7,26,3,172,'#f0922d')
    box(-5,26,1,172,'#ffd65e');box(-3,26,7,172,'#e77723')
    box(4,26,3,172,'#8f3720')
    for(let j=0;j<40;j++){
     box(round(rand()*12)-6,round(rand()*161)+28,1,1+round(rand()**2*8),j%3?'#54162536':'#fed99366')
    }
    path([[-7,198],[-5,193],[0,197],[3,194],[7,198],[0,228]],'#f3c181')
    path([[3,194],[7,198],[0,227]],'#b16c38')
    path([[-7,198],[-5,193],[-1,225]],'#ffdfa0')
    path([[-2,221],[2,221],[0,233]],'#27232d')
    pose(-3,68,PI/2);label('No. 2',0,0,'bold 9px Georgia',metal);g.restore()
    g.restore()
    g=save;textures.set(key,tile)
   }
   g.drawImage(textures.get(key),0,0)
  }
  function render(stock,faces,up=0,base=false){
   const room=base?1:0
   for(const f of faces){
    g.save();g.translate(-2-up*3,room*4+2+up*9)
    path(f.poly,base?'#1b091b61':'#3e1c1170')
    if(base){g.translate(-3,3);path(f.poly,'#19061238')}
    g.restore()
   }
   for(const f of faces){
    const {poly,m,back}=f
    g.save();g.translate(-.7,1.5);path(poly,base?'#66311c':'#9a5e34')
    g.restore()
    g.save()
    path(poly,'#dca365')
    g.clip()
    if(abs(m[0]*m[3]-m[1]*m[2])>.001){
     g.save();g.transform(...m)
     g.drawImage(sheetTexture(stock,back),-half,0)
     g.restore()
    }
    path(poly,band(-half,80,half,195,'#73512b1b','#fffecc0b','#fffdce42'))
    if(up)path(poly,'rgba(126,65,23,'+(.21*up)+')')
    g.restore()
    path([...poly,poly[0]],base?'#502219b8':'#673516a6',1.16)
    g.save()
    g.translate(0,-.55)
    path([...poly,poly[0]],'#fff5c7eb',.75)
    g.restore()
   }
  }
  function turn(d,state,step,cursor,rise){
   if(state.under)render(d.stock,state.under,0,true)
   // A spine press runs along the crease. Crossing its centre should
   // never flip the paper back open halfway through the stroke.
   const spine=step.id==='spine'
   if(!cursor||dist(step.from,cursor)<3||(!spine&&signed(step.line,cursor)>=signed(step.line,step.from))){
    render(d.stock,state.faces,0,!state.under)
    return
   }
   const k=spine?clamp((cursor[1]-step.from[1])/(end-step.from[1])):1
   const line=spine?through(step.from,[cursor[0]*.6,end]):crease(step.from,cursor)
   const part=fold(state.faces,line,k)
   render(d.stock,part.stay,0,!state.under)
   if(!spine){
    // A narrow strip of reflected light follows the moving crease.
    const {a,b,c}=line
    const x=a*c,y=b*c
    g.save()
    for(const f of part.lift){
     g.save();path(f.poly,'#170b191c');g.clip()
     box(-300,-100,620,630,band(x,y,x-a*25,y-b*25,'#46221591','#472b1c00'))
     g.restore()
    }
    g.restore()
   }
   render(d.stock,part.lift,spine?sin(PI*k):rise)
  }
  function flightShape(d,angle){
   const i=d.folds.findIndex(f=>f.id==='spine')
   const first=d.folds[i]
   const top=nose(d),h=end-top
   const faces=build({...d,folds:d.folds.slice(0,i)}).faces
   // Swing the wings out along their actual creases. The folded spine
   // and grip sit below both wings. Look a little over the left wing
   // so the keel is visible at the tail.
   pose(0,155,angle)
   g.translate(0,-155-top*.46)
   if(top){g.translate(0,top);g.scale(1.13,1.13);g.translate(0,-top)}
   const grip=first.dx*.46
   const heel=[grip-4,end+shape(d).keel*.8-6]
   const tip=[0,top],join=[grip,end-9]
   const tabs=[[-12+grip,end-4],[10+grip,end-10]]
   path([tip,...tabs,heel],'#3814295c')
   path([tip,tabs[1],heel,tabs[0]],'#704224')
   path([tip,tabs[1],heel],band(...tip,...heel,'#492d28','#884c32','#d9954d'))
   path([tip,tabs[0],heel],'#b77e4a')
   path([tabs[0],heel,tabs[1]],'#4d2d26',1.2)
   for(const sign of [-1,1]){
    const wing=d.folds[i+(sign>0?1:2)]
    const folded=sign>0?reflect(first.line):mirror
    const boundary=wing.line,wingShape=[]
    // signed distance from the wing root in the flattened pattern
    const {a,b,c}=boundary
    const u=a*folded[0]+b*folded[1],v=a*folded[2]+b*folded[3]
    const k=a*folded[4]+b*folded[5]-c
    const breadth=sign*(sign<0?1.02:1.07)
    const rise=-.12-sign*.105-wing.dy*.003-((d.flap||0)+sign*(d.trim||0))*.038
    const slope=(grip+sign*3.5)/h
    const mat=[u*breadth,u*rise,v*breadth+slope,v*rise+1-9/h,
     k*breadth-slope*top,k*rise+9/h*top]
    for(const f of faces){
     const poly=clip(f.poly,{a:u,b:v,c:-k},1)
     if(area(poly)<.03)continue
     wingShape.push(map({...f,poly},mat,false))
    }
    render(d.stock,wingShape,0,true)
    // Shade the stack once even where several layers overlap.
    const tint=sign>0?['#69381e32','#ffeaca18','#fff1cd48']:['#4f2a218b','#732e2038','#71332524']
    g.beginPath()
    for(const f of wingShape){
     const flat=wound(f.poly)<0?f.poly.slice().reverse():f.poly
     g.moveTo(...flat[0])
     for(const p of flat)g.lineTo(...p)
     g.closePath()
    }
    fill(band(0,100,sign*82,100,...tint))
    const corner=[grip+sign*3.5,end-9]
    path([tip,corner,join],sign>0?'#74472f':'#dbac75')
    path([tip,corner],sign>0?'#ffefd5':'#ffdeb5',1.3)
   }
   path([tip,join,heel],'#4b291a',1.4)
   g.restore()
  }
  function mark(p,r,c){
   const [x,y]=p
   roundel(x,y,r+2,'#fff6d9c9',3)
   roundel(x,y,r,c,2)
  }
  function lesson(guide,cursor,time){
   const {from,to,id,line}=guide
   const spin=id==='spine',pulse=sin(time*3)*1.2,short=dist(from,to)<43
   const [x,y]=from,[u,v]=to
   const graphite='#5b3222ad',green='#1e574f',rust='#a33719'
   if(!cursor){
    g.save()
    g.setLineDash([5,5])
    if(spin)path([from,to],green,2)
    else{
     const {a,b,c}=line
     const p=a*c,q=b*c
     g.beginPath();g.rect(-half,0,half*2,end);g.clip()
     path([[p+430*b,q-430*a],[p-430*b,q+430*a]],graphite,1.2)
    }
    g.restore()
   }
   if(!short&&(!cursor||dist(cursor,to)>25)){
    const origin=cursor||from
    const target=lerp(origin,to,.7)
    g.save();g.translate(...target);g.rotate(Math.atan2(v-origin[1],u-origin[0]))
    const p=[[-7,-5],[0,0],[-7,5]]
    path(p,'#fff7c7e8',4);path(p,green,2)
    g.restore()
   }
   if(!cursor){
    const radius=(short?8:10)+pulse
    roundel(x,y,radius+2,'#142f26b3')
    roundel(x,y,radius,green)
    roundel(x,y,radius-3,'#fdf4c5',1.5)
    roundel(x,y,2.5,'#fdf4c5')
   }else mark(cursor,8,green)
   mark(to,short?9:11,rust)
   for(const k of [-1,1]){
    if(!short||k*(x-u)<0)box(u+5*k,v-1.5,12*k,3,'#fff6d9b3')
    box(u-1.5,v+5*k,3,12*k,'#fff6d9b3')
    if(!short||k*(x-u)<0)box(u+6*k,v-.5,10*k,1,rust)
    box(u-.5,v+6*k,1,10*k,rust)
   }
   roundel(u,v,2,rust)
   if(cursor){
    const [a,b]=cursor
    if(!spin&&dist(cursor,to)<25){
     // Extend guide ticks beyond the fingertip.
     for(const k of [-1,1]){
      box(a+18*k,b-.75,11*k,1.5,green)
      box(a-.75,b+18*k,1.5,11*k,green)
     }
    }
    roundel(a,b,1.6,green)
   }
  }
  // Lift the final alignment clear of a fingertip. Anchor the loupe
  // to the target so its ticks do not drift as the paper moves.
  function detail(cursor,to){
   const [x,y]=to
   if(y<121)pose(x+(x>0?-108:108),max(16,y-32))
   else pose(x,y-109)
   roundel(-2,4,49,'#1b0b1888')
   roundel(0,0,48,'#301c1e')
   roundel(0,0,46,band(0,-45,0,45,'#fbd382','#905038','#d2883b'))
   roundel(0,0,43,'#361e20')
   roundel(0,0,41,'#d8bb8b')
   g.clip()
   g.drawImage(g.canvas,x+cx-17,y+cy-17,34,34,-41,-41,82,82)
   roundel(0,0,16,'#ffeacb',4)
   roundel(0,0,16,'#a33719',2)
   const scale=min(82/34,31/max(1,dist(cursor,to)))
   const a=(cursor[0]-x)*scale,b=(cursor[1]-y)*scale
   roundel(a,b,9,'#20584c')
   roundel(a,b,7,'#fff4b7',2)
   roundel(a,b,2,'#fff4b7')
   g.restore()
  }
  function specimen(d){
   // A layered sample on a worn sheet of plotting paper. Hold the
   // drawing scale fixed so shorter planes really do get shorter.
   for(let i=3;i>=0;i--){
    pose(i*3,150+i*4,i*-.017)
    box(-146,-165,292,345,'#250e17a8')
    box(-145,-166,290,341,i?'#cc9663':'#f3d29c')
    box(-145,-167,290,340,i?'#ecc28a':band(-145,-167,145,173,'#f6d8a2','#fff0be','#edc792'))
    box(-145,-167,290,1,'#fff3cd')
    g.restore()
   }
   for(let i=-9;i<=9;i++)box(15*i,-8,1,225,'#4880782b')
   for(let i=0;i<=15;i++)box(-135,-8+i*15,270,1,'#4880782b')
   box(-135,104,270,1,'#b750344f')
   box(-135,222,270,1,'#8a452177')
   for(let i=0;i<40;i++){
    const x=(i*97)%273-137,y=(i*73)%326-11
    box(x,y,i%4+1,1,'#61372019')
   }
   if(!d){
    label('???',0,151,'bold italic 44px Georgia','#784326','center')
    return
   }
   pose(0,104,PI/2+.13)
   const k=.765/(nose(d)?1.13:1)
   g.scale(k,k)
   g.translate(0,-155)
   flightShape(ideal(d),0)
   g.restore()
  }
  return (d,state,step,cursor,time,menu,spin,touch)=>{
   g.clearRect(0,0,448,400)
   g.imageSmoothingEnabled=false
   tools()
   pose(cx,cy)
   if(menu){
    specimen(d)
   }else if(!step){
    flightShape(d,-.33)
   }else{
    if(spin)g.scale(max(.02,abs(cos(PI*spin))),1)
    turn(d,spin>.5?state.verso:state,step,cursor,1)
    if(cursor&&(step.id.startsWith('fin')||touch&&dist(cursor,step.to)<54))detail(cursor,step.to)
    if(!spin)lesson(step,cursor,time)
   }
   g.restore()
  }
 }
 const notes={
  roll:['Roll the edge','Fold the whole top edge down to add weight.'],
  browL:['Left brow','Keep the middle of the top edge flat.'],
  browR:['Right brow','Leave the same space on the other side.'],
  pinch:['First tuck','Bring the point down for the first layer.'],
  needleL:['Third tuck','Fold the long left edge in once more.'],
  needleR:['Fine point','Match the third tuck on the right.'],
  bevelL:['Left tail','Turn the lower corner diagonally inward.'],
  bevelR:['Right tail','Match the angle on the other side.'],
  finAngleL:['Left tip','Turn the left edge in along the slanted line.'],
  finAngleR:['Right tip','Match the slant of the folded tip.'],
  cornerL:['Left corner','Bring the top left corner in to the centre.'],
  cornerR:['Right corner','Bring the right corner down to meet the first.'],
  edgeL:['Left shoulder','Bring the sloping edge in to narrow the wing.'],
  edgeR:['Right shoulder','Match the taper on the other side.'],
  nose:['Blunt nose','Bring the point straight down to weight the nose.'],
  finL:['Left wingtip','Turn in a narrow strip at the left edge.'],
  finR:['Right wingtip','Match the width of the first strip.'],
  spine:['Centre crease','Press down the spine, from the nose to the tail.'],
  wingR:['First wing','Swing the outer edge across to form the grip.'],
  wingL:['Second wing','Flip side up. Match the first wing across the tail.']
 }
 function verdict(d){
  const {alignment,accuracy,lift}=performanceOf(d)
  if(abs(alignment)>.15)return 'A slight twist to the '+(alignment>0?'right':'left')+'. See how it banks in flight.'
  if(abs(lift)>.23)return lift>0?'Both wing tips kick up. The nose may climb.':'Both wings dip a little at the tail.'
  if(accuracy<.8)return 'The corners are a little ragged, but the wings balance.'
  if(repairFrom(d)<d.folds.length-1)return 'It still balances. Refold from there or try a test flight.'
  return 'Even wings and a straight spine. Ready for a test flight.'
 }
 // The guide uses the same leading edge and tail as the airborne
 // plane. Keep a single scale so the stubby wings are visible.
 const pages=[ids.slice(0,6),ids.slice(6,11),ids.slice(11,16),ids.slice(16)]
 const pageOf=id=>pages.findIndex(page=>page.includes(id))
 const drawings={}
 function sketch(id){
  if(id==='custom')return 'M7 22L9 16L27 2L32 7L14 21ZM9 16L14 21M24 5L29 9M18 23H37'
  if(!drawings[id]){
   const p=window.Airframe?.profile({design:id,stock:'letter'})
   if(!p?.outline)return 'M2 16L39 3L15 23L13 16L39 3L11 19L10 16Z'
   const point=([x,y])=>(21+(p.length/2-y)*1.20).toFixed(1)+' '+(13.5+x*1.08).toFixed(1)
   drawings[id]='M'+[...p.outline.left,...p.outline.right.slice().reverse()].map(point).join('L')+
    'ZM'+point([0,0])+'L'+point([0,p.length])
  }
  return drawings[id]
 }
 function status(book,id){
  return window.PlaneAwards?.status(book,id)||{unlocked:true}
 }
 const rulers={
  nose:['Nose tuck',[0,42,53,66,95,116,130],'A deeper tuck shortens the plane and blunts its point.'],
  sweep:['Sweep',[0,.35,.6,.8,1],'Tuck the shoulders inward for a faster, narrower wing.'],
  keel:['Grip',[11,16,22,24,30,39],'A deeper grip leaves less paper for lift.'],
  fins:['Wing tips',[0,12,16,20],'Fold the edges in for tighter rolls.']
 }
 const rulerKeys=Object.keys(rulers)
 const display=(k,n)=>!n?'None':k==='sweep'?round(n*100)+'%':n+' mm'
 // Preserve the contact point as a fold starts, then taper the offset
 // toward the target. Starting a thumb over the ring must not make
 // a one-pixel wobble count as a full wingtip fold.
 function dragPoint(step,grab,p){
  const reach=dist(step.from,step.to)
  const span=min(62,reach*.8,max(reach*.4,dist(grab,step.to)))
  const t=clamp(1-dist(p,grab)/max(1,span))
  return p.map((v,i)=>v+(step.from[i]-grab[i])*t)
 }
 // A full refold should only cost the work after the suspect crease.
 function repairFrom(d){
  let index=d.folds.length-1,largest=7
  d.folds.forEach((f,i)=>{
   const miss=hypot(f.dx,f.dy,f.rough||0)
   if(miss>largest){index=i;largest=miss}
  })
  return index
 }
 function open(host,s,api,spot){
  const book=s.discover.paperPlanes??={planes:[],next:1}
  // Keep proof from an older log before a new throw or a drawer swap can erase it.
  window.PlaneAwards?.restore?.(book)
  const root=document.createElement('section')
  root.className='v60 pf-desk'
  root.style.setProperty('--bench','url("'+asset('worktop.png')+'")')
  root.innerHTML='<div class="v60-set"><div class="v60-board" tabindex="0" role="application">'+
   '<canvas width="448" height="400"></canvas><div class="pf-ratings"></div></div><aside class="v60-card">'+
   '<div class="v60-title"><small></small><b></b></div><div class="v60-content"></div>'+
   '<div class="v60-tip" role="status"></div><nav></nav></aside></div>'
  const find=sel=>root.querySelector(sel)
  const pad=find('.v60-board'),main=find('.v60-content'),nav=find('nav'),tip=find('.v60-tip')
  const draw=art(find('canvas').getContext('2d'))
  const focus=()=>pad.focus({preventScroll:true})
  let d,mode,step,model,animation=0,over=false,time=0,last=0,flip=0,pulse=0
  let pointer=null,keyboard=false,hand=null,air=null,dirty=true,saving=false,selection=0
  let measure='nose',spec=shape({design:'custom',shape:book.custom})
  const held=new Map()
  const fx=(name,n=.43)=>api.fx(name,n)
  const button=(id,text,on,cls='',label='')=>'<button type="button" class="'+cls+'" data-pf="'+id+'"'+
   (label?' aria-label="'+label+'"':'')+(on==null?'':' aria-pressed="'+on+'"')+'>'+text+'</button>'
  const names={letter:'Letter',graph:'Graph',news:'News'}
  const description=p=>plans[p.design].name+' · '+names[p.stock]
  const turn=(id,label,dir)=>'<button type="button" class="pf-turn" data-pf="'+id+'" aria-label="'+label+'">'+
   '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" d="'+
   (dir<0?'M10 3L5 8L10 13':'M6 3L11 8L6 13')+'"/></svg></button>'
  function hint(){
   if(mode!=='fold')return
   const spine=step.id==='spine'
   tip.textContent=keyboard?(spine?'Hold ↓ and steer with ← →. Enter to press.':
    'Arrows move the corner. Shift for fine steps. Enter folds, Z undoes.'):
    (spine?'Slide one finger down the crease to the red ring.':
     'Drag the green dot to the red ring. Release to crease.')
  }
  // The plotting sheet and its ratings must reveal the same information.
  const preview=()=>mode==='choose'&&!status(book,d.design).unlocked?null:d
  function ratings(){
   const panel=find('.pf-ratings')
   const sheet=(mode==='choose'||mode==='design')&&preview()
   const p=sheet&&window.Airframe?.profile(sheet)
   if(!p){panel.replaceChildren();return ''}
   const scales={speed:'Speed',glide:'Glide',accuracy:'Aim',stunt:'Stunt'}
   const values=Object.entries(scales)
   panel.innerHTML='<div><span>'+order(d).length+' folds</span><span>'+p.span.toFixed(1)+' cm span</span></div>'+
    values.map(([k,title])=>'<div><span>'+title+'</span><i style="--score:'+p[k]+'"></i><b>'+p[k]+'</b></div>').join('')
   return values.map(([k,title])=>title+' '+p[k]+' out of 10').join('. ')
  }
  function prompt(){
   const n=d.folds.length
   root.dataset.phase=mode
   const plan=plans[d.design]
   let header='',title='',body='',advice='',actions=''
   if(mode==='choose'){
    const page=pageOf(d.design),keys=pages[page]
    const selected=status(book,d.design)
    header='Guide '+(page+1)+' / '+pages.length
    title=['Starter plans','Field plans','Expert plans','Valley plans'][page]
    const open=keys.filter(id=>status(book,id).unlocked).length
    const stamp=page?'<div class="pf-stamp">'+open+' / '+keys.length+'<small>earned</small></div>':''
    body='<div class="pf-plan">'+keys.map((id,i)=>{
     if(!status(book,id).unlocked)return button('locked-'+ids.indexOf(id),'???',d.design===id,'pf-lock','Locked plan '+(i+1))
     const icon='<svg viewBox="0 0 42 27" aria-hidden="true"><path d="'+sketch(id)+'" stroke="currentColor" fill="none" stroke-width="1.5" stroke-linejoin="round"/></svg>'
     return button(id,icon+plans[id].name,d.design===id)
    }).join('')+stamp+'</div><div class="pf-stock">'+Object.keys(stocks).map(id=>button(id,'<i></i>'+names[id],d.stock===id)).join('')+'</div>'
    advice=!selected.unlocked?selected.goal:keyboard?'← → design · ↑ ↓ paper · Enter to begin':stocks[d.stock].note+'. '+plan.note
    actions=(book.planes.length?button('drawer','Drawer'):'<span></span>')+
     (selected.unlocked?button('start',d.design==='custom'?'Design':'Start folding'):'<strong class="pf-progress"></strong>')
   }else if(mode==='design'){
    header='Custom';title='Set the folds'
    body=rulerKeys.map(k=>{
     const [label,steps]=rulers[k],value=d.shape[k]
     const nudge=(dir,glyph,limit)=>'<button type="button" aria-label="'+dir+' '+label.toLowerCase()+
      '" data-pf="'+dir+'-'+k+'"'+(limit?' disabled':'')+'>'+glyph+'</button>'
     return '<div class="v60-stepper pf-ruler'+(measure===k?' pf-on':'')+'"><span>'+label+'</span>'+
      nudge('Decrease','−',value<=steps[0])+'<b>'+display(k,value)+'</b>'+nudge('Increase','+',value>=steps.at(-1))+'</div>'
    }).join('')
    advice=keyboard?'↑ ↓ pick a fold · ← → adjust · Enter to start':rulers[measure][2]
    actions=button('plans','Plans')+button('start','Start folding')
   }else if(mode==='fold'){
    header=plan.name+'  ·  '+(n+1)+' / '+order(d).length
    title=notes[step.id][0]
    body='<div class="pf-fray">'+order(d).map((_,i)=>'<i class="'+(i<=n?'filled':'')+'"></i>').join('')+
     '</div><div class="pf-cue">'+notes[step.id][1]+'</div>'
    actions=button('undo',n?'Undo':'Paper')+(n?button('reset','Recycle'):'')+
     (book.planes.length?button('drawer','Drawer'):'')
   }else if(mode==='reset'){
    header='Writing desk';title='Recycle this sheet?'
    advice='The planes in the drawer will stay there.'
    actions=button('cancel','Keep folding')+button('recycle','New sheet')
   }else if(mode==='ready'){
    header='Test flight';title=description(d)
    const fix=repairFrom(d)
    body='<div class="pf-cue">'+(fix<n-1?'The '+notes[d.folds[fix].id][0].toLowerCase()+' is a little off.':'Keep it in the drawer or take it for a flight.')+'</div>'
    advice=verdict(d)
    actions=(fix<n-1?button('repair','Fix fold'):button('undo','Undo'))+button('keep','Put away')+button('take','Fly')
   }else if(mode==='drawer'||mode==='swap'){
    const swap=mode==='swap'
    header=swap?'Drawer full':'Writing desk'
    title=swap?'Which to replace?':'The drawer'
    const start=selection-selection%4
    body=book.planes.slice(start,start+4).map((p,i)=>button('slot'+(start+i),'<span>'+description(p)+'</span><b>'+
     (p.valleyBest?'Valley '+p.valleyBest.toFixed(1)+' m':p.best?'Deck '+p.best.toFixed(1)+' m':p.flights?'Flown':'Unflown')+'</b>',i+start===selection,'pf-slot')).join('')
    if(book.planes.length>4){
     const count=Math.ceil(book.planes.length/4),page=start/4
     body+='<div class="pf-page">'+turn('slot'+(page+count-1)%count*4,'Previous drawer',-1)+
      '<span>Drawer '+(page+1)+' / '+count+'</span>'+turn('slot'+(page+1)%count*4,'Next drawer',1)+'</div>'
    }
    const p=book.planes[selection]
    advice=swap?'Only the selected plane will be replaced.':
     p.design==='custom'?(p.shape.nose?p.shape.nose+' mm tuck':'Pointed')+' · '+round(100*p.shape.sweep)+'% sweep · '+p.shape.keel+' mm grip · '+(p.shape.fins?p.shape.fins+' mm tips':'Flat tips'):
     (p.flights?p.flights+(p.flights===1?' flight':' flights')+' · '+(p.landings||0)+(p.landings===1?' basket':' baskets')+'.':verdict(p))
    actions=swap?button('cancel','Cancel')+button('replace','Replace'):
     button('new',book.draft?'Resume':'New sheet')+(book.draft?'':button('refold','Refold'))+button('fly','Fly')
   }
   const titlebar=find('.v60-title')
   titlebar.innerHTML='<small></small><b></b>'
   if(mode==='choose'){
    titlebar.insertAdjacentHTML('afterbegin',turn('prev','Previous plans',-1))
    titlebar.insertAdjacentHTML('beforeend',turn('next','Next plans',1))
   }
   find('.v60-title small').textContent=header
   find('.v60-title b').textContent=title
   main.innerHTML=body;nav.innerHTML=actions;tip.textContent=advice
   const progress=nav.querySelector('.pf-progress')
   if(progress)progress.textContent=status(book,d.design).progress||'Locked'
   for(const b of root.querySelectorAll('[data-pf]'))api.bindTap(b,()=>{
    keyboard=!!b.matches(':focus-visible')
    act(b.dataset.pf)
   })
   hint()
   const stats=ratings()
   pad.setAttribute('aria-label',title+'. '+(mode==='fold'?notes[step.id][1]+' Use the arrow keys to move, Enter to fold and Z to undo.':advice+' '+stats))
   dirty=true
  }
  function reset(){
   hand=null;pointer=null;flip=0;held.clear()
  }
  function load(sheet,next){
   reset()
   mode=next
   d=sheet
   model=build(d)
   step=guide(d,model)
   if(mode==='fold'&&!step)mode='ready'
   prompt();focus()
  }
  function desk(){
   if(book.draft)load(book.draft,'fold')
   else if(book.planes.length)drawer()
   else load(fresh(),'choose')
  }
  function drawer(){
   selection=book.planes.indexOf(latest(s))
   load(book.planes[selection],'drawer')
  }
  function leaveFlight(){
   air?.destroy();air=null
   host.replaceChildren(root)
   drawer()
   last=0;animation=requestAnimationFrame(frame)
  }
  function fly(plane){
   if(!window.Glide?.open){tip.textContent='The deck is still loading.';return}
   reset();cancelAnimationFrame(animation)
   root.remove()
   book.select=plane.id;api.save()
   air=window.Glide.open(host,s,api,plane,leaveFlight)
  }
  function file(index){
   const first=!book.planes.length
   const plane=keep(book,index)
   if(first)window.Journal?.remember(s,'first-plane','I folded a '+(plane.design==='custom'?'custom plane':plans[plane.design].name.toLowerCase())+' from a sheet of '+stocks[plane.stock].name.toLowerCase()+'.')
   api.save()
   if(saving)fly(plane)
   else drawer()
  }
  function act(id){
   if(over||air)return
   fx('page',.28)
   if(id==='drawer'){drawer();return}
   if(mode==='choose'){
    if(id.startsWith('locked-'))id=ids[Number(id.slice(7))]
    if(id==='start'){
     if(!status(book,d.design).unlocked)return
     if(d.design==='custom'){load(d,'design');return}
     book.draft=d;load(d,'fold');api.save();return
    }
    if(id==='next'||id==='prev'){
     const nextPage=(pageOf(d.design)+pages.length+(id==='next'?1:-1))%pages.length
     id=pages[nextPage][0]
    }
    if(d.shape)spec=d.shape
    load(fresh(Object.hasOwn(plans,id)?id:d.design,Object.hasOwn(stocks,id)?id:d.stock,spec),'choose')
   }else if(mode==='design'){
    if(id==='plans'){load(d,'choose');return}
    if(id==='start'){book.draft=d;load(d,'fold');api.save();return}
    const [dir,k]=id.split('-')
    const values=rulers[k][1]
    const i=clamp(values.indexOf(d.shape[k])+(dir==='Increase'?1:-1),0,values.length-1)
    spec={...d.shape,[k]:values[i]};measure=k
    book.custom=spec
    load(fresh(d.design,d.stock,spec),'design')
   }else if(id==='undo'||id==='repair'){
    if(!d.folds.length){delete book.draft;load(d,d.shape?'design':'choose')}
    else{d.folds.length=id==='repair'?repairFrom(d):d.folds.length-1;load(d,'fold')}
   }else if(id==='reset')load(d,'reset')
   else if(id==='recycle'){
    delete book.draft;load(fresh(d.design,d.stock,d.shape),'choose')
   }else if(id==='cancel')load(book.draft,'fold')
   else if(id==='keep'||id==='take'){
    saving=id==='take'
    if(book.planes.length>=capacity){
     selection=max(0,book.planes.findIndex(p=>p.id===d.source));load(book.planes[selection],'swap')
    }else{file();return}
   }else if(id==='replace'){file(selection);return}
   else if(id.startsWith('slot')){
    selection=+id.slice(4)
    const p=book.planes[selection]
    if(mode==='drawer')book.select=p.id
    load(p,mode)
   }else if(id==='refold'){
    book.draft={...fresh(d.design,d.stock,d.shape),source:d.id,folds:d.folds.slice(0,repairFrom(d))}
    desk()
   }else if(id==='new'){
    if(book.draft)desk()
    else load(fresh(d.design,d.stock,book.custom||d.shape),'choose')
   }else if(id==='fly'){fly(d);return}
   api.save()
  }
  function drag(pt){
   if(step.id==='spine'){
    const [x,y]=pt
    const prior=hand.at[1]
    const advance=clamp(y,prior,end)
    hand.rough+=min(50,abs(x))*(advance-prior)/(end-step.from[1])
    hand.at=[clamp(x,-35,35),advance]
   }else{
    const [x,y]=pt
    hand.at=[clamp(x,-165,165),clamp(y,-19,345)]
   }
   dirty=true
  }
  function commit(){
   if(!hand)return
   const {at,rough}=hand
   hand=null;pointer=null;held.clear()
   const next=settle(step,at,rough)
   if(!next){
    fx('page',.21)
    tip.textContent=step.id==='spine'?'Press down the entire crease, from green to red.':'Bring the corner closer to the red ring.'
    dirty=true;return
   }
   d.folds.push(next)
   fx('page',.52)
   load(d,'fold')
   if(next.id==='wingR'&&!s.calm)flip=.31
   api.save()
  }
  function point(e){
   const b=pad.getBoundingClientRect()
   return [(e.clientX-b.left)*448/b.width-cx,(e.clientY-b.top)*400/b.height-cy]
  }
  function start(){
   flip=0;hand={at:step.from.slice(),rough:0}
   hint();fx('cloth',.36)
  }
  pad.onpointerdown=e=>{
   if(e.button!==0||mode!=='fold'||pointer!=null)return
   e.preventDefault();focus();keyboard=false;held.clear()
   const p=point(e)
   if(dist(p,step.from)>max(39,10500/pad.clientWidth)){
    tip.textContent='Start at the green dot and drag it to the red ring.'
    return
   }
   start();hand.grab=p;hand.touch=e.pointerType!=='mouse'
   pointer=e.pointerId;pad.setPointerCapture(pointer)
  }
  function pull(e){
   drag(dragPoint(step,hand.grab,point(e)))
  }
  pad.onpointermove=e=>{
   if(!hand||e.pointerId!==pointer)return
   // Preserve the actual path of the press even at low frame rates.
   if(step.id==='spine')for(const pt of e.getCoalescedEvents?.()||[])pull(pt)
   pull(e)
  }
  pad.onpointerup=e=>{
   if(e.pointerId!==pointer||!hand)return
   pull(e);commit()
  }
  pad.onlostpointercapture=pad.onpointercancel=e=>{
   if(e.pointerId===pointer){reset();dirty=true}
  }
  const deltas={arrowleft:[-1,0],arrowright:[1,0],arrowup:[0,-1],arrowdown:[0,1]}
  function key(e){
   if(air)return air.key?.(e)
   const k=e.key.toLowerCase()
   if(k==='escape'){
    if(hand){reset();hint();dirty=true;return true}
    if(mode==='design'){act('plans');return true}
    if(mode==='swap'||mode==='reset'){act('cancel');return true}
    return false
   }
   if(k==='tab'||e.altKey||e.ctrlKey||e.metaKey)return false
   const enter=k==='enter'||k===' '
   if(enter&&e.target instanceof HTMLButtonElement)return false
   if(pointer!=null||e.repeat)return true
   keyboard=true
   const dir=deltas[k]
   if(mode==='reset'){
    if(enter)act('cancel')
    else if(k==='n')act('recycle')
   }else if(mode==='fold'){
    if(dir){
     if(!hand)start()
     const speed=e.shiftKey?1:3
     held.set(k,{dir,speed:e.shiftKey?30:108,at:time})
     drag(hand.at.map((v,i)=>v+speed*dir[i]))
    }else if(enter){
     if(hand)commit()
     else{hint();tip.textContent='Use the arrows to move the green dot first.'}
    }else if(k==='z'||k==='backspace')act('undo')
    else if(k==='n')act('reset')
    else if(k==='d'&&book.planes.length)act('drawer')
   }else if(mode==='choose'){
    if(enter)act('start')
    else if(k==='pageup'||k==='pagedown')act(k==='pageup'?'prev':'next')
    else if(dir?.[0])act(ids[(ids.indexOf(d.design)+dir[0]+ids.length)%ids.length])
    else if(dir?.[1]){
     const papers=Object.keys(stocks)
     act(papers[(papers.indexOf(d.stock)+3+dir[1])%3])
    }else if(k==='d'&&book.planes.length)act('drawer')
   }else if(mode==='design'){
    if(enter)act('start')
    else if(dir?.[0])act((dir[0]>0?'Increase-':'Decrease-')+measure)
    else if(dir?.[1]){
     measure=rulerKeys[(rulerKeys.indexOf(measure)+4+dir[1])%4]
     prompt()
    }
   }else if(mode==='ready'){
    if(enter)act('take')
    else if(k==='z'||k==='backspace')act('undo')
    else if(k==='s')act('keep')
   }else if(mode==='drawer'||mode==='swap'){
    if(k==='pageup'||k==='pagedown'){
     const pages=Math.ceil(book.planes.length/4)
     const page=(Math.floor(selection/4)+(k==='pageup'?-1:1)+pages)%pages
     act('slot'+min(page*4+selection%4,book.planes.length-1))
    }else if(dir)act('slot'+((selection+dir[0]+dir[1]+book.planes.length)%book.planes.length))
    else if(enter)act(mode==='drawer'?'fly':'replace')
    else if(k==='n'&&mode==='drawer')act('new')
    else if(k==='r'&&mode==='drawer'&&!book.draft)act('refold')
   }
   return true
  }
  function up(e){held.delete(e.key.toLowerCase())}
  function blur(){if(!air){reset();dirty=true;last=0}}
  function frame(now){
   if(over||air)return
   const dt=last?clamp((now-last)/1000,0,.068):0
   time+=dt;last=now
   if(hand)for(const {dir,speed,at} of held.values()){
    if(time-at>.16)drag(hand.at.map((v,i)=>v+dt*speed*dir[i]))
   }
   if(flip>0){dirty=true;flip=max(0,flip-dt)}
   if(dirty||(mode==='fold'&&!s.calm&&!hand&&time>=pulse)){
    pulse=time+.05
    draw(preview(),model,step,hand?.at,s.calm?0:time,mode==='choose'||mode==='design',flip/.31,hand?.touch)
    dirty=false
   }
   animation=requestAnimationFrame(frame)
  }
  host.appendChild(root)
  window.addEventListener('keyup',up)
  window.addEventListener('blur',blur)
  document.addEventListener('visibilitychange',blur)
  if(spot==='fly'&&latest(s))fly(latest(s))
  else{desk();animation=requestAnimationFrame(frame)}
  return {key,destroy(){
   over=true;air?.destroy()
   cancelAnimationFrame(animation)
   window.removeEventListener('keyup',up)
   window.removeEventListener('blur',blur)
   document.removeEventListener('visibilitychange',blur)
   root.remove();api.save()
  }}
 }
 return {open,latest,model:{plans,pages,status,dragPoint,shape,ideal,panels,fresh,build,guide,settle,performanceOf,makePlane,keep,area,order}}
})()
