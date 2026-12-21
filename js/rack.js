/* The printed faces and all control hit regions share millimetre-like local
   coordinates. Two 552-unit strips sit next to one another in each row. */
window.RackArt=(()=>{
 'use strict'
 const {sin,cos,PI,round}=Math
 const {source,type,limits}=RackPatches
 const clamp=(n,l=0,h=1)=>Math.max(l,Math.min(h,n))
 const ink='#241e24',paper='#ffebbe',mint='#82e3bd',coral='#ff8152',gold='#ffc065'
 const cables={audio:['#68331d','#e38436','#ffd17b'],cv:['#153f40','#209d8c','#85ebcb'],gate:['#6d251d','#d54a28','#ff9663']}
 const colors={
  sand:['#dfbe89',ink,'#83331c','#f8dda9','#b88c5a'],
  ivory:['#efd6a7',ink,'#8c3421','#fff0bf','#bca278'],
  dark:['#343039',paper,'#ffac65','#65504b','#1b1822'],
  green:['#294548',paper,'#8ae7c3','#54716a','#182a31'],
  red:['#873c2d','#fff1c9','#ffd088','#af5942','#5a2e27']
 }
 const labels={start:'Start',length:'Length',dwell:'Dwell',damp:'Damp',springWet:'Mix',ratio:'Divide',subBlend:'Blend',subWave:'Wave',tuneFM:'MHz',radioTone:'Tone',radioLevel:'Level',waveA:'Wave',waveB:'Wave',tuneA:'Tune',tuneB:'Tune',fine:'Fine',mixA:'Gain 1',mixB:'Gain 2',cutoff:'Cutoff',resonance:'Res',attack:'Atk',decay:'Dec',sustain:'Sus',release:'Rel',rate:'Rate',depth:'Depth',delayTime:'Time',feedback:'Fbk',wet:'Mix',level:'Level',tempo:'BPM'}
 const full={start:'Slice start',length:'Slice length',springWet:'Wet mix',ratio:'Divide by',subBlend:'Subharmonic blend',subWave:'Subharmonic wave',tuneFM:'Frequency in MHz',fine:'Fine tuning in cents',mixA:'Input 1 level',mixB:'Input 2 level',resonance:'Resonance',attack:'Attack',decay:'Decay',sustain:'Sustain',release:'Release',rate:'LFO rate',depth:'Modulation depth',delayTime:'Delay time',feedback:'Feedback',wet:'Wet mix',level:'Master level',tempo:'Tempo in beats per minute'}
 const pad=n=>String(n).padStart(2,'0')
 const waves=['Sine','Tri','Saw','Pulse']
 const fraction=(k,v)=>{
  const [l,h]=k==='tempo'?[42,160]:limits[k]
  if(typeof v==='string')return limits[k].indexOf(v)/3
  return ['attack','decay','release','rate','cutoff'].includes(k)?Math.log(v/l)/Math.log(h/l):(v-l)/(h-l)
 }
 const value=(k,q)=>{
  const [l,h]=k==='tempo'?[42,160]:limits[k]
  if(typeof l==='string')return limits[k][round(3*clamp(q))]
  const v=['attack','decay','release','rate','cutoff'].includes(k)?l*(h/l)**clamp(q):l+(h-l)*clamp(q)
  if(k==='tuneFM')return round(v*10)/10
  return ['tempo','tuneA','tuneB','fine','cutoff','ratio'].includes(k)?round(v):Number(v.toFixed(3))
 }
 const display=(k,v)=>{
  if(typeof v==='string')return waves[limits.waveA.indexOf(v)]||v
  if(k==='ratio')return '÷'+v
  if(k==='tuneFM')return v.toFixed(1)
  if(k==='tempo')return String(v)
  if(k==='cutoff')return v>=1000?(v/1000).toFixed(v>9999?1:2)+'k':round(v)+'Hz'
  if(k==='rate')return v.toFixed(2)+'Hz'
  if(k==='resonance')return v.toFixed(1)
  if(k==='fine'||k.startsWith('tune'))return (v>0?'+':'')+v+(k==='fine'?'¢':'')
  if(['attack','decay','release','delayTime'].includes(k))return v<1?round(v*1000)+'ms':v.toFixed(2)+'s'
  return round(v*100)+'%'
 }
 function rect(g,x,y,w,h,col){
  g.fillStyle=col;g.fillRect(round(x),round(y),round(w),round(h))
 }
 function line(g,x,y,u,v,col,w=2){
  g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
 }
 function label(g,str,x,y,size,col,max=500,font='Cedar'){
  g.font='700 '+size+'px '+font+', monospace';g.textAlign='center';g.textBaseline='middle';g.fillStyle=col
  PanelType.draw(g,str,x,y+1,size,max)
 }
 function print(g,str,x,y,h,col,max){
  label(g,str,x,y-1,h/.72,col,max)
 }
 // Circular cuts and knurled knobs are drawn on the faceplate pixel grid.
 function disk(g,x,y,r,col){
  g.fillStyle=col
  for(let i=-r;i<r;i+=2){
   const a=round(Math.sqrt(Math.max(0,r*r-(i+1)*(i+1)))/2)*2
   g.fillRect(x-a,y+i,a*2,2)
  }
 }
 function bolt(g,x,y,flip){
  rect(g,x-4,y-4,8,8,'#302426')
  rect(g,x-3,y-3,6,6,'#b5936c')
  rect(g,x-3,y-3,5,2,'#efd396')
  line(g,x-2,y+2*flip,x+2,y-2*flip,ink,1.5)
 }
 const modules=[],controls=[],jacks={}
 function plate(strip,x,w,title,color,tag){
  const m={strip,x,w,title,color:colors[color],tag}
  modules.push(m)
  return m
 }
 function register(m,id,name,kind,x,y,w,h,extra){
  const control={id,name,kind,m,strip:m.strip,x:x+m.x,y,w,h,...extra}
  controls.push(control)
  return control
 }
 function dial(m,id,x,y=93,r=24){
  register(m,id,m.title+' '+(full[id]||labels[id]),'dial',x,y,Math.min(r*2+22,m.w-5),r*2+54,{r})
 }
 function jack(m,id,label,x,name=label){
  const output=source(id)
  const j=register(m,id,m.title+' '+name+(output?' output':' input'),'jack',x,m.strip<2||m.strip>=4?211:32,49,56,{label,output})
  jacks[id]=j
 }
 function key(m,id,label,x,y,w,h,name=label){
  register(m,id,name,'button',x,y,w,h,{label})
 }
 let m=plate(0,0,172,'VCO A','ivory','01')
 dial(m,'waveA',45);dial(m,'tuneA',127)
 jack(m,'pitchA','V/OCT',32,'Pitch');jack(m,'fmA','FM',88,'Frequency modulation');jack(m,'a','OUT',142,'Audio')
 m=plate(0,172,208,'VCO B','sand','02')
 dial(m,'waveB',37,93,21);dial(m,'tuneB',105,93,21);dial(m,'fine',172,93,21)
 jack(m,'pitchB','V/OCT',37,'Pitch');jack(m,'fmB','FM',105,'Frequency modulation');jack(m,'b','OUT',173,'Audio')
 m=plate(0,380,172,'MIXER','dark','03')
 dial(m,'mixA',45);dial(m,'mixB',126)
 jack(m,'one','IN 1',31,'1');jack(m,'two','IN 2',86,'2');jack(m,'mix','SUM',142,'Sum')
 m=plate(1,0,181,'VCF • LP','green','04')
 dial(m,'cutoff',48);dial(m,'resonance',134)
 jack(m,'filter','IN',31,'Audio');jack(m,'mod','CV',91,'Cutoff CV');jack(m,'filtered','OUT',151,'Filtered audio')
 m=plate(1,181,157,'VCA','ivory','05')
 jack(m,'amp','IN',28,'Audio');jack(m,'gain','CV',79,'Gain CV');jack(m,'amplified','OUT',130,'Amplified audio')
 m=plate(1,338,214,'ECHO','red','06')
 dial(m,'delayTime',39,93,21);dial(m,'feedback',108,93,21);dial(m,'wet',176,93,21)
 jack(m,'echo','IN',39,'Audio');jack(m,'delay','OUT',176,'Audio')
 m=plate(2,0,114,'CLOCK','dark','07')
 dial(m,'tempo',57,107,26);key(m,'play','PLAY',57,195,86,44,'Play or pause sequence')
 m=plate(2,114,308,'SEQUENCER','green','08')
 for(let i=0;i<16;i++)register(m,'pad'+i,'Step '+(i+1),'pad',28+(i%8)*36,103+Math.floor(i/8)*40,35,39,{index:i})
 key(m,'prev','‹',26,195,34,43,'Previous bar');key(m,'next','›',131,195,34,43,'Next bar')
 key(m,'edit','EDIT',190,195,68,43,'Edit sequence');key(m,'rest','REST',262,195,65,43,'Clear step')
 m=plate(2,422,130,'KEYS','sand','09')
 jack(m,'pitch','PITCH',33,'Pitch');jack(m,'gate','GATE',97,'Gate')
 key(m,'lower','−',36,153,48,42,'Octave down');key(m,'raise','+',94,153,48,42,'Octave up')
 key(m,'undo','UNDO',65,200,101,39,'Undo change')
 m=plate(3,0,227,'ENVELOPE','ivory','10')
 jack(m,'trigger','GATE',40,'Gate');jack(m,'env','ENV',186,'Envelope CV')
 for(const [i,id] of ['attack','decay','sustain','release'].entries())dial(m,id,33+i*54,165,19)
 m=plate(3,227,135,'LFO','green','11')
 jack(m,'lfo','OUT',68,'Modulation CV')
 dial(m,'rate',36,165,20);dial(m,'depth',100,165,20)
 m=plate(3,362,190,'OUTPUT','dark','12')
 jack(m,'out','IN',36,'Audio');dial(m,'level',98,49,19)
 // A wider top rail is added only when a box comes home. Each panel
 // takes half a strip, in the same order the player installed them.
 const rails=['field','spring','divider','radio']
 m=plate(4,0,276,'FIELD SAMPLER','green','13')
 register(m,'clipPick','Choose a sound','display',71,77,119,64)
 key(m,'clipPrev','‹',29,134,37,40,'Previous sound')
 key(m,'clipNext','›',113,134,37,40,'Next sound')
 key(m,'reverse','FWD',71,134,47,40,'Reverse the sample')
 dial(m,'start',173,82,17);dial(m,'length',238,82,17)
 key(m,'clipKeys','TO KEYS',205,141,122,31,'Connect sampler to keys')
 jack(m,'sampleGate','GATE',50,'Sample gate');jack(m,'samplePitch','V/OCT',133,'Sample pitch');jack(m,'sample','OUT',226,'Sample audio')
 m=plate(5,0,276,'SPRING REVERB','sand','14')
 dial(m,'dwell',51);dial(m,'damp',138);dial(m,'springWet',225)
 jack(m,'springIn','IN',51,'Audio');jack(m,'tank','OUT',225,'Reverb')
 m=plate(6,0,276,'FREQ DIVIDER','red','15')
 dial(m,'ratio',51);dial(m,'subWave',138);dial(m,'subBlend',225)
 jack(m,'divideIn','VCO',43,'Oscillator');jack(m,'sub','SUB',107,'Subharmonic')
 jack(m,'clockIn','CLOCK',172,'Gate');jack(m,'pulse','PULSE',234,'Divided gate')
 m=plate(7,0,276,'FM RECEIVER','dark','16')
 dial(m,'tuneFM',54);dial(m,'radioTone',143);dial(m,'radioLevel',227)
 jack(m,'radioCv','CV',54,'Tone CV');jack(m,'radio','OUT',227,'Radio')
 function panel(g,m){
  const [base,text,accent,hi,lo]=m.color,w=m.w
  rect(g,0,0,w,244,'#1b151a')
  rect(g,2,2,w-4,240,base)
  rect(g,2,2,w-4,2,hi)
  rect(g,2,4,2,232,hi)
  rect(g,w-4,4,2,238,lo)
  rect(g,2,239,w-4,2,lo)
  // Lamplight and flecks of ink are shared across the whole sheet.
  for(let i=1;i<w;i++){
   const x=5+(i*197%(w-15)),y=5+i*823%230
   rect(g,x,y,1+i%7,1,i%3?'#0f090b10':'#ffeab616')
  }
  const inverted=m.strip>1&&m.x>=422||m.strip===3
  const ty=inverted?92:23
  for(const x of [12,w-12])for(const y of [12,231])bolt(g,x,y,(x===12?1:-1))
  if(inverted){
   rect(g,10,ty-13,w-20,27,text)
   print(g,m.title,w/2,ty,14,base,w-34)
  }else{
   print(g,m.title,w/2,ty,15,text,w-41)
   rect(g,11,38,w-22,3,accent)
  }
  if(m.strip===4){
   rect(g,11,45,120,65,ink)
   rect(g,14,48,114,59,'#102524')
   rect(g,14,106,114,2,'#4b7164')
   rect(g,17,74,108,1,'#25483f')
  }
  if(m.strip===5){
   for(let i=0;i<19;i++){
    const x=94+5*i
    line(g,x,211,x+3,195,ink,2);line(g,x+3,195,x+5,211,accent,2)
   }
   rect(g,87,202,8,3,ink);rect(g,189,202,8,3,ink)
  }
  if(m.strip===7){
   rect(g,84,163,113,58,ink)
   rect(g,87,165,107,27,'#e6b374')
   for(let j=0;j<=20;j++)rect(g,91+5*j,166,2,j%2?5:11,ink)
   rect(g,87,194,107,24,'#183231')
  }
  if(m.title==='VCA'){
   print(g,'SIGNAL',w/2,58,11,text,w-40)
   rect(g,19,73,119,36,ink)
   label(g,'−36',33,122,14,text)
   label(g,'−12',85,122,14,text)
   label(g,'0',130,122,14,text)
   rect(g,14,145,w-28,2,lo)
  }
  if(m.title==='ENVELOPE'){
   const pts=[[74,50],[84,13],[105,34],[137,34],[154,50]]
   for(let i=1;i<pts.length;i++)line(g,...pts[i-1],...pts[i],accent,3)
   line(g,74,52,155,52,text,1)
  }
  if(m.title==='LFO'){
   for(let i=0;i<28;i++){
    const v=round(32+10*sin(i*.24))
    rect(g,12+i,v,3,3,accent);rect(g,95+i,v,3,3,accent)
   }
  }
  if(m.title==='OUTPUT'){
   rect(g,12,112,166,105,'#19151c')
   rect(g,16,116,158,97,'#102726')
   for(let i=0;i<9;i++)rect(g,18+i*19,119,1,55,'#214641')
   for(let i=0;i<4;i++)rect(g,18,120+i*17,154,1,'#214641')
   rect(g,16,176,158,2,'#406250')
  }
  if(m.title==='ECHO'){
   for(let i=0;i<5;i++)rect(g,84+i*11,211-10+i*2,6,23-i*4,text)
  }
  if(m.title==='CLOCK')print(g,'BPM',w/2,57,11,text,w-27)
  if(m.title==='SEQUENCER'){
   rect(g,12,49,284,27,'#17262b')
   rect(g,40,176,78,39,'#112327')
  }
 }
 function dialPrint(g,o,refined){
  const [base,col,accent]=o.m.color,{x,y,r,id}=o
  if(id!=='tempo')print(g,labels[id].toUpperCase(),x,y-r-15,11,col,o.m.strip===4?58:r*2+14)
  for(let i=0;i<11;i++){
   const a=PI*(.75+1.5*i/10)
   rect(g,x+cos(a)*(r+5)-1,y+sin(a)*(r+5)-1,3,i%5?3:4,i===5?accent:col)
  }
  if(refined){
   // Screen-printed ticks stay above the short shadow of the skirt.
   disk(g,x+3,y+5,r,'#160e1c53')
   disk(g,x,y+2,r,'#171219')
   disk(g,x,y-1,r-1,'#493b39')
   for(let j=0;j<20;j++){
    const a=j*PI/10
    const u=round(x+cos(a)*(r-2)),v=round(y+sin(a)*(r-2))
    rect(g,u-1,v-1,3,4,'#1a141b')
    rect(g,u-1,v-2,2,2,sin(a)+cos(a)<0?'#c18d56':'#715650')
   }
   disk(g,x,y-2,r-4,'#a77a50')
   disk(g,x,y-1,r-5,'#2a222c')
   disk(g,x-2,y-4,r-9,'#453438')
   rect(g,x-r*.48,y-r+4,r*.66,2,'#ffcf80')
   rect(g,x-r*.55,y-r+6,r*.31,2,'#da8a4d')
   return
  }
  disk(g,x,y,r,ink)
  disk(g,x,y,r-3,'#48414a')
  disk(g,x+1,y+1,r-5,'#292631')
  rect(g,x-r*.5,y-r+4,r*.7,2,'#928477')
 }
 function dialPaint(g,o,state,hover){
  const {id,x,y,r}=o,v=id==='tempo'?state.tempo:state.params[id]
  const f=fraction(id,v),a=PI*(.75+1.5*f)
  const col=hover?coral:o.m.color[1]
  line(g,x+cos(a)*4,y+sin(a)*4,x+cos(a)*(r-3),y+sin(a)*(r-3),hover?gold:paper,4)
  if(hover){g.strokeStyle=o.m.color[2];g.lineWidth=2;g.beginPath();g.arc(x,y,r+2,0,2*PI);g.stroke()}
  const max=id==='tempo'?65:r*2+12
  const str=display(id,v)
  if(id==='level')return label(g,str,x+54,y,19,mint,48)
  label(g,str,x,y+r+(id==='tempo'?18:16),id==='tempo'?22:17,o.m.color[1],max)
 }
 function socket(g,o,hot,refined){
  const {x,y,output,id}=o
  const title=y>100?y-42:y+35
  const [base,col]=o.m.color
  const w=o.label.length>=5?57:44
  if(output)rect(g,x-w/2,title-11,w,22,col)
  print(g,o.label,x,title,11,output?base:col,w-6)
  disk(g,x,y,17,hot?'#fff1ac':'#211821')
  disk(g,x,y,14,hot?coral:'#c19565')
  disk(g,x,y,12,'#fae0ab')
  disk(g,x,y,10,'#31252c')
  disk(g,x,y,7,'#17111b')
  if(refined){
   // Six-sided brass nut, with one dark facet opposite the lamp.
   const p=SceneRaster.shape(g)(x,y)
   p('#ffda84',-15,-1,-8,-14,8,-14,15,-1,10,-8,-7,-10,-12,0)
   p('#74442a',-14,1,-6,10,6,10,12,3,14,2,8,14,-8,14)
   rect(g,x-6,y-13,11,2,'#fff0c7')
   rect(g,x-3,y+6,7,2,'#67463a')
  }
 }
 function button(g,x,y,w,h,str,lit=false,raised=false){
  rect(g,x-w/2,y-h/2,w,h,ink)
  rect(g,x-w/2+3,y-h/2+3,w-6,h-6,lit?coral:raised?'#fad394':'#4a4343')
  label(g,str,x,y,/^[+−‹›]$/.test(str)?29:19,lit||raised?ink:paper,w-10)
 }
 function layout(tall=false,addons=[]){
  const strips=tall?
   [[34,90,844,341],[34,458,844,341],[34,828,844,341],[34,1195,844,341]]:
   [[352,135,527,255],[879,135,527,255],[325,418,548,234],[873,418,548,234]]
  const extra=tall?Math.ceil(addons.length/2)*369:addons.length?268:0
  for(const row of strips)row[1]+=extra
  addons.forEach((id,i)=>{
   const row=rails.indexOf(id)+4
   strips[row]=tall?[34+(i%2)*422,90+Math.floor(i/2)*369,844,341]:[352+i*263.5,135,527,243]
  })
  const loc=o=>{
   const [x,y,w,h]=strips[o.strip]
   return {...o,x:x+o.x*w/552,y:y+o.y*h/244,w:o.w*w/552,h:o.h*h/244}
  }
  const hits=controls.filter(o=>strips[o.strip]).map(loc)
  const ports=Object.fromEntries(hits.filter(o=>o.kind==='jack').map(o=>[o.id,o]))
  return {tall,strips,hits,ports,extra,addons}
 }
 function local(g,D,i){
  const [x,y,w,h]=D.strips[i]
  g.translate(x,y);g.scale(w/552,h/244)
 }
 function plateArt(g,D){
  if(D.extra){
   // Close unused rail space with one continuous slotted vent, not
   // silhouettes of pieces the player hasn't discovered.
   const n=D.addons.length,i=D.tall?n%2:n
   if(i&&i<(D.tall?2:4)){
    const x=D.tall?456:352+i*263.5,y=D.tall?(n>2?459:90):135
    const w=D.tall?422:1406-x,h=D.tall?341:243
    rect(g,x,y,w,h,ink);rect(g,x+3,y+3,w-6,h-6,'#303035')
    rect(g,x+4,y+4,w-8,2,'#6e5951')
    const cols=Math.max(1,Math.floor(w/182)),rows=Math.floor((h-82)/12)
    for(let j=0;j<rows;j++){
     const v=y+29+j*12
     for(let col=0;col<cols;col++){
      const cell=(w-50)/cols,l=x+31+col*cell
      rect(g,l,v,cell-14,7,'#17151a')
      rect(g,l,v+7,cell-14,1,'#745646')
     }
    }
    rect(g,x+w-152,y+h-46,118,29,ink)
    rect(g,x+w-151,y+h-45,116,26,'#a07350')
    rect(g,x+w-150,y+h-44,114,2,'#f3c282')
    print(g,'CEDAR FM',x+w-93,y+h-31,11,ink,95)
    for(const dx of [14,w-14])for(const dy of [14,h-14])bolt(g,x+dx,y+dy,1)
   }
  }
  for(const m of modules){
   if(!D.strips[m.strip])continue
   g.save();local(g,D,m.strip);g.translate(m.x,0);panel(g,m);g.restore()
  }
  for(const o of controls){
   if(!D.strips[o.strip]||o.kind!=='dial'&&o.kind!=='jack')continue
   g.save();local(g,D,o.strip)
   if(o.kind==='dial')dialPrint(g,o,D.refined)
   else socket(g,o,false,D.refined)
   g.restore()
  }
 }
 function led(g,x,y,a,col){
  rect(g,x,y,7,22,a?col:'#4b403a')
  if(a)rect(g,x,y,7,3,'#fff2ba')
 }
 function trace(g,data){
  const n=data.length,level=data.reduce((h,v)=>Math.max(h,Math.abs(v)),0)
  const scale=level<.0001?0:Math.min(22/level,600)
  let past=0
  for(let i=0;i<152;i++){
   const y=round(scale*data[Math.floor(n*i/152)])
   rect(g,380+i,146-Math.max(y,past),2,Math.abs(y-past)+2,mint)
   past=y
  }
 }
 // Use the same Path2D in both passes. On a tall desk the longer
 // leads run round the case and have four bends before the far jack.
 function wirePath(D,p,q,index){
  const path=new Path2D()
  const a=Math.min(p.x,q.x),b=Math.max(p.x,q.x)
  const dist=Math.abs(p.y-q.y)
  const same=dist<(D.tall?160:50)
  const dir=(p.strip<2||p.strip>=4?1:-1)
  const right=(a+b)>(D.tall?907:1665)
  const edge=(D.tall?13:268)+index%4*(D.tall?4:9)
  const xSide=right?D.w-edge+(D.tall?0:59):edge
  const s1=dir,s2=q.strip<2||q.strip>=4?1:-1
  const f=D.tall?1.34:1
  path.moveTo(p.x,p.y)
  if(!D.tall&&!(p.strip>=4||q.strip>=4)||same||q.strip==null){
   const sag=clamp((b-a)*.16+43,47,D.tall?61:86)*f
   if(same)path.bezierCurveTo(p.x,p.y+dir*sag,q.x,q.y+dir*sag,p.x===q.x?p.x+.01:q.x,q.y)
   else{
    const y=(q.y+p.y)*.5+(index%4-2)*9
    path.bezierCurveTo(p.x,y+24*s1,q.x,y+24*s2,q.x,q.y)
   }
  }else if((p.strip===2&&q.strip===1)||(p.strip===1&&q.strip===2)){
   path.bezierCurveTo(p.x,p.y+87*s1,q.x,q.y+87*s2,q.x,q.y)
  }else{
   const distance=(D.tall?54:39)+index%3*7
   const h1=p.y+s1*distance,h2=q.y+s2*distance
   const n=right?-1:1,turn=18
   path.quadraticCurveTo(p.x,h1,p.x-n*27,h1)
   path.lineTo(xSide+n*turn,h1);path.quadraticCurveTo(xSide,h1,xSide,h1+turn*Math.sign(h2-h1))
   path.lineTo(xSide,h2-turn*Math.sign(h2-h1));path.quadraticCurveTo(xSide,h2,xSide+n*turn,h2)
   path.lineTo(q.x-n*27,h2);path.quadraticCurveTo(q.x,h2,q.x,q.y)
  }
  return path
 }
 function leads(D,links){
  const list=D.leads??=[]
  let n=0
  for(const [id,out] of Object.entries(links)){
   const p=D.ports[id],q=D.ports[out]
   if(!p||!q)continue
   if(list[n]?.p!==p||list[n].q!==q)list[n]={id,out,p,q,path:wirePath(D,p,q,n)}
   n++
  }
  list.length=n
  return list
 }
 // The probe never inherits the device scale or the cable layer's
 // downsampling. Coordinates here already refer to the faceplate.
 const probe=document.createElement('canvas').getContext('2d')
 probe.lineCap='round';probe.lineJoin='round'
 function cableAt(D,links,x,y,pad=0){
  const list=leads(D,links),f=D.tall?1.34:1
  // Test the painted line before allowing a little extra reach. At a
  // crossing or a shared output, take just the topmost branch.
  for(const extra of [0,pad]){
   probe.lineWidth=10*f+extra*2
   for(let i=list.length-1;i>=0;i--){
    const wire=list[i]
    for(const end of [wire.p,wire.q])if(Math.hypot(x-end.x,y-end.y)<=12*f+extra)return wire
    if(probe.isPointInStroke(wire.path,x,y))return wire
   }
  }
 }
 function cable(g,D,p,q,id,path,hot){
  const col=cables[type(id)],f=D.tall?1.34:1
  g.save()
  g.lineCap='round';g.lineJoin='round'
  const stroke=(w,c)=>{g.lineWidth=w*f;g.strokeStyle=c;g.stroke(path)}
  if(D.refined){
   g.save();g.translate(3*f,6*f)
   stroke(11,'#1a101c68')
   g.restore()
  }
  stroke(hot?13:10,'#1c1419');stroke(hot?10:7,col[1]);stroke(2,col[2])
  for(const o of [p,q]){
   disk(g,round(o.x),round(o.y),round(f*12),col[0]);disk(g,round(o.x),round(o.y),round(f*9),col[1]);disk(g,round(o.x),round(o.y),round(f*5),col[2])
   if(D.refined){
    rect(g,o.x-6*f,o.y-7*f,8*f,2*f,'#ffffd8')
    rect(g,o.x-7*f,o.y-5*f,3*f,3*f,col[2])
    rect(g,o.x-4*f,o.y+6*f,9*f,2*f,col[0])
   }
  }
  g.restore()
 }
 function paint(g,D,state,ui){
  const {data,step,bar,selected,edit,drag,hover,start,readout}=ui
  for(let i=0;i<D.strips.length;i++){
   if(!D.strips[i])continue
   g.save();local(g,D,i)
   for(const o of controls)if(o.strip===i){
    const {x,y,w,h,id,kind}=o
    if(kind==='dial')dialPaint(g,o,state,hover===id)
    if(kind==='jack'&&(hover===id||id===start))socket(g,o,true,D.refined)
    if(kind==='button'){
     const lit=id==='edit'&&edit||id==='play'&&state.step||id==='reverse'&&state.params.reverse==='Reverse'
     const text=id==='play'&&state.step?'STOP':id==='reverse'?(lit?'REV':'FWD'):id==='clipKeys'&&!ui.shape?'CHOOSE':id==='clipKeys'&&ui.patched?'TEST':o.label
     button(g,x,y,w-3,h-2,text,lit||hover===id,id==='play'||id==='clipKeys'&&!ui.patched)
    }
    if(kind==='pad'){
     const j=o.index,active=step===j&&state.step,chosen=edit&&selected===j
     const note=ui.steps[j]
     const c=active?coral:chosen?gold:note!=null?paper:'#304042'
     rect(g,x-17,y-17,34,34,'#20191d');rect(g,x-15,y-15,30,30,c)
     label(g,note==null?pad(j+1):note,x,y,16,note==null&&!active&&!chosen?'#90a79b':ink,28)
     if(hover===id||chosen)rect(g,x-15,y+12,30,3,coral)
    }
   }
   if(i===4){
    const name=ui.clip?.short||(ui.waiting?'...':'Missing')
    const tint=hover==='clipPick'?gold:mint
    label(g,name,64,60,18,tint,96)
    // The little menu arrow is inked into the same display as the name.
    for(let r=0;r<3;r++)rect(g,111+r*2,58+r*3,12-4*r,3,tint)
    const first=state.params.start,until=first+(1-first)*state.params.length
    for(let j=0;j<48;j++){
     const index=state.params.reverse==='Reverse'?47-j:j
     const h=round(1+12*(ui.shape?.[index]||0))
     const active=(index+1)>first*48&&index<until*48
     rect(g,23+j*2,90-h,2,h*2,active?(ui.triggers&2?gold:tint):'#456456')
    }
   }
   if(i===6){
    // One pulse at the new rate, even when several keys form a chord.
    disk(g,204,180,6,ink)
    disk(g,204,180,4,ui.triggers&1?gold:'#7a4335')
   }
   if(i===7){
    const f=state.params.tuneFM,station=Math.abs(f-94.7)<.36?'94.7 FM':Math.abs(f-91.7)<.36?'RAIN':Math.abs(f-98.3)<.36?'RELAY':'• • •'
    rect(g,90+10*(f-90),164,3,28,'#b33117')
    label(g,station,140,206,16,mint,102)
   }
   if(i===1){
    for(let j=0;j<11;j++)led(g,205+j*10,80,ui.peak>-38+j*3.6,j>=9?coral:j>6?gold:mint)
   }
   if(i===2){
    label(g,'OCT  '+(state.octave>0?'+':'')+state.octave,487,119,17,ink)
    label(g,pad(bar+1)+'/'+pad(state.bars),193,195,18,paper,64)
    label(g,readout||state.title,268,62,18,mint,270)
   }
   if(i===3){
    trace(g,data)
    label(g,ui.muted?'MUTED':ui.note||'CEDAR • 02',457,193,18,ui.muted?coral:mint,148)
   }
   g.restore()
  }
  // Pixel edges on the patch cords should match the piano and case even
  // when the faceplate lettering is drawn at the device's full density.
  if(!D.wires){
   const sheet=document.createElement('canvas')
   sheet.width=D.tall?SceneRaster.height:SceneRaster.width
   sheet.height=round(sheet.width*D.h/D.w)
   D.wires=sheet.getContext('2d')
   D.wires.scale(sheet.width/D.w,sheet.height/D.h)
  }
  const wires=D.wires
  wires.clearRect(0,0,D.w,D.h)
  for(const {id,out,p,q,path} of leads(D,state.links)){
   const active=start===id||start===out||(ui.cord?ui.cord===id:hover===id||hover===out)
   wires.globalAlpha=start&&!active?.35:1
   cable(wires,D,p,q,id,path,active)
  }
  wires.globalAlpha=1
  if(start&&drag){
   const p=D.ports[start]
   if(Math.hypot(p.x-drag.x,p.y-drag.y)>12)cable(wires,D,p,drag,start,wirePath(D,p,drag,0),true)
  }
  g.save();g.imageSmoothingEnabled=false
  g.drawImage(wires.canvas,0,0,D.w,D.h)
  g.restore()
  if(start){
   for(const [id,j] of Object.entries(D.ports)){
    const ok=source(start)?RackPatches.allowed(state.links,id,start):RackPatches.allowed(state.links,start,id)
    if(id!==start&&!ok)continue
    g.beginPath();g.arc(j.x,j.y,D.tall?28:19,0,PI*2);g.lineWidth=4;g.strokeStyle=paper;g.stroke()
   }
  }
 }
 return {layout,plateArt,paint,cableAt,display,fraction,value,rect,label}
})()
