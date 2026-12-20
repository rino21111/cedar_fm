/* The drive side of the forest-road bicycle. At the stand the rear
   wheel stays still, the freewheel turns and the crank carries the
   same 76 rollers past the cloth and the oil spout. */
window.BikeStandArt=(()=>{
 'use strict'
 const {cos,sin,PI,atan2,min,max,round}=Math,turn=2*PI
 const ink='#24151f',light='#fff4c6'
 const chrome=['#482732','#e8ae68','#ffefc2','#fff9d8','#bc9480','#655265','#372635','#ab775d','#603633']
 const orange=['#621927','#d3330f','#f47918','#ffce5c','#ff9528','#e25214','#b43716','#752025','#d65219','#75201d']
 const black=['#231522','#57414b','#806368','#473338','#352934','#1d1522','#463039','#281822']
 const bronze=['#5e3024','#cc7024','#ffd67b','#fff7bf','#ee9a2f','#b95315','#602421','#ffb448','#8c471d']
 const cloth=['#ba9369','#ffe9b6','#fbdda8','#d79655','#f3c17c','#9c5a37','#633531']
 const oilTin=['#232132','#397471','#9fcba3','#f1ebad','#76b297','#378079','#1e5258','#142b3b','#22515c']
 const clamp=v=>max(0,min(1,v))
 const layers=new Map()
 let g,seed
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const fill=(c,w=0)=>{if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}else{g.fillStyle=c;g.fill()}}
 function stops(a,p){p.forEach((c,i)=>a.addColorStop(i/(p.length-1),c));return a}
 const band=(x,y,u,v,p)=>stops(g.createLinearGradient(x,y,u,v),p)
 const glow=(x,y,r,p)=>stops(g.createRadialGradient(x,y,0,x,y,r),p)
 function start(x,y,a=0,w=1,h=w){g.save();g.translate(x,y);g.rotate(a);g.scale(w,h)}
 function oval(x,y,w,h,c,n=0,a=0){
  g.beginPath();g.ellipse(x,y,w,h,a,0,turn);fill(c,n)
 }
 function arc(x,y,r,a,b,c,w=1){
  g.beginPath();g.arc(x,y,r,a,b);fill(c,w)
 }
 function line(x,y,u,v,c,w=1){
  g.beginPath();g.moveTo(x,y);g.lineTo(u,v);fill(c,w)
 }
 function box(x,y,w,h,c,r=0){
  if(r){g.beginPath();g.roundRect(x,y,w,h,r);fill(c)}
  else{g.fillStyle=c;g.fillRect(round(x),round(y),w,h)}
 }
 function edge(path,c,stroke=ink,w=1.8){
  const d=new Path2D(path)
  if(c){g.fillStyle=c;g.fill(d)}
  if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke(d)}
 }
 function polygon(x,y,r,n,a,c,w=0){
  g.beginPath()
  for(let i=0;i<n;i++){
   const b=a+i*turn/n
   g.lineTo(x+r*cos(b),y+r*sin(b))
  }
  g.closePath();fill(c,w)
 }
 function shadow(x,y,w,h,alpha=1){
  start(x,y,0,w,h)
  g.globalAlpha*=alpha
  oval(0,0,1,1,glow(0,0,1,['#150c16e6','#160b15b5','#140c185d','#150b1600']))
  g.restore()
 }
 // Cache the paint, tread and machined parts. A rotating gear is cut
 // at double resolution and sampled onto the same pixels as the links.
 function plate(tag,w,h,draw,res=1){
  if(!layers.has(tag)){
   const canvas=document.createElement('canvas')
   canvas.width=w*res;canvas.height=h*res
   const ctx=g
   g=canvas.getContext('2d')
   g.scale(res,res);g.lineCap=g.lineJoin='round'
   seed=35687;draw()
   g=ctx;layers.set(tag,canvas)
  }
  g.drawImage(layers.get(tag),0,0,w,h)
 }
 function hex(x,y,r,a=.12){
  oval(x+1,y+2,r+1,r+1,'#25121b90')
  polygon(x,y,r+1,6,a,ink)
  polygon(x,y,r,6,a,band(x-r,y-r,x+r,y+r,chrome))
  polygon(x,y,r*.73,6,a,band(x,y-r,x,y+r,['#fff9cf','#daba8c','#75514e','#b58464']))
  polygon(x,y+.2,r*.43,6,a,ink)
  line(x-r*.25,y-r*.45,x+r*.11,y-r*.41,'#644949',.8)
  line(x-r*.19,y+r*.45,x+r*.16,y+r*.42,light,.85)
 }
 function tube(x,y,u,v,r,p=orange){
  const length=Math.hypot(x-u,y-v)
  start(x,y,atan2(v-y,u-x))
  const dark=x>u?-1:1
  line(2,4,length+1,4,'#180c1852',r*2+4)
  line(0,0,length,0,ink,r*2+3)
  line(0,0,length,0,band(0,-r*dark,0,r*dark,p),r*2)
  if(r>6){
   line(2,-r*.4*dark,length-2,-r*.4*dark,'#fff5bb7f',.95)
   // Enamel catches small nicks along the exposed edge.
   for(let i=0;i<16;i++){
    const t=rand()*length,s=(.6+rand()*.25)*r*dark
    box(t,s,rand()*4+.5,1,i%4?'#2d14235a':'#ffa041ad')
   }
  }
  g.restore()
 }
 function bandClamp(x,y,a,h){
  start(x,y,a)
  box(-3,-h-1,10,2*h+2,ink,1.5)
  box(-2,-h,8,2*h,band(0,-h,0,h,chrome))
  box(-1,-h,1,h*2,'#ffdaad70')
  box(3,-h,1,h*2,'#51233271')
  g.restore()
 }
 function rim(){
  // Cool rubber, thumb-wide amber gumwall and many tiny cut chevrons.
  const w=band(-153,-201,121,198,['#211423','#917969','#3c303d','#31212a','#856357','#2e1824'])
  oval(0,0,181,181,ink,37)
  oval(0,0,181,181,w,34)
  oval(0,0,190,190,'#21131e',8)
  for(let j=0;j<144;j++){
   start(0,0,turn*j/144)
   const c=j%3?'#43343c':'#594147'
   line(191,-2,196,0,c,3.8)
   line(186,-1,191,-2,'#1a131f',2.8)
   line(190,-3,196,-1,j<72?'#a779546c':'#fce8af79',.95)
   line(186,0,189,-1,'#7a5d4e9c',1.4)
   g.restore()
  }
  oval(0,0,180,180,'#e3ae6e',9)
  oval(0,0,179,179,band(0,-182,15,182,['#ffdf91','#b87f52','#7c4834','#bd7345','#ffe198']),7)
  oval(0,0,177,177,'#692d24',1)
  oval(0,0,175,175,ink,2)
  for(let j=0;j<440;j++){
   const a=rand()*turn
   arc(0,0,178+rand()*5,a,a+rand()*.035,j%4?'#5e271c43':'#fff0b79c',.82)
  }
  arc(0,0,183,3.84,4.9,light,1.7)
  arc(0,0,181,4.91,5.44,'#fff9e3a3',.91)
  // Brushed metal rim. Spokes cross, attaching at staggered holes
  // on the two hub flanges behind the freewheel.
  oval(0,0,169,169,band(-96,-139,118,151,chrome),10.5)
  oval(0,0,166,166,'#654943',2)
  oval(0,0,171,171,'#ffe8ab8e',1)
  oval(0,0,173,173,'#29111a83',.9)
  arc(0,0,168,-1.4,-.67,light,1.5)
  for(let i=0;i<20;i++){
   const a=turn*(i+.22)/20,b=a+(i%2?1.14:-1.14)
   const x=18*cos(b),y=18*sin(b)
   const u=162*cos(a),v=162*sin(a)
   line(x,y,u,v,'#1e1320',2.5)
   line(x-.1,y-.5,u-.1,v-.5,band(x,y,u,v,i%2?['#5f4950','#ba9b81','#72616a']:['#b6885c','#fff6c0','#8a7272','#f2d5ae']),1.18)
   start(u,v,a)
   box(-6,-2.2,10,4.5,ink,1)
   box(-5,-1.5,8,3,band(-5,0,3,0,bronze))
   g.restore()
   if(i===17){
    // Reflector clipped to a spoke, clear of the rack and seat stay.
    start(x+(u-x)*.62,y+(v-y)*.62,atan2(v-y,u-x))
    box(-19,-5,40,11,ink,4)
    box(-18,-4,38,8,band(0,-4,0,5,['#ffe693','#feba39','#bd5115','#702321']),3)
    for(let j=-14;j<17;j+=3)line(j,-2,j+2,2,'#f37011',1)
    line(-14,-3,-7,-3,light,1)
    line(8,3,17,3,'#7c372b',1)
    for(const s of [-16,16])box(s,-4,2,9,'#633126',1)
    g.restore()
   }
  }
 }
 function frame(){
  // All the tubing runs to actual lugs on this side of the frame.
  start(72,200)
  oval(7,9,180,180,'#110e1b55',42)
  rim()
  g.restore()
  for(const x of [-16,171])tube(72,200,x,-36,2.6,black)
  tube(72,200,281,61,6.2)
  tube(344,200,246,-16,10.5)
  tube(344,200,543,64,11.8)
  tube(281,63,527,-2,9.6)
  tube(72,200,344,200,8.1)
  // The chainstay protector wraps beneath the return run of the chain.
  box(107,191,135,19,ink,4)
  box(108,192,133,17,band(0,192,0,209,black),3)
  for(let i=0;i<13;i++){
   line(111+i*10,193,115+i*10,207,'#1e111d',1)
   line(112+i*10,194,116+i*10,206,'#f6c38265',1)
  }
  for(const x of [112,228])bandClamp(x,200,0,9)
  start(281,61,atan2(139,63))
  bandClamp(-23,0,0,11)
  bandClamp(34,0,0,11)
  for(const x of [46,49,57])line(x,-9.5,x,9.5,x===49?'#fcaa49':'#fff1ac',2)
  g.restore()
  bandClamp(300,57,-.252,10)
  bandClamp(426,144,-.6,12)
  for(let j=0;j<2;j++){
   const x=436+j*13,y=137-j*8.6
   line(x-5,y-8,x+5,y+8,'#fff4b2',1.7+j)
  }
  edge('M253 72L266 61Q272 57 271 50L283 45Q290 56 301 53L305 65Q292 68 292 76L281 80Q277 73 262 83Z',
   band(257,54,276,80,['#421b24','#df5215','#ffce62','#cf4114','#7b2a1e']),ink,1.35)
  hex(281,62,5)
  oval(344,200,31,31,ink)
  oval(344,200,29,29,band(331,175,358,227,orange))
  oval(344,200,23,23,ink)
  oval(344,200,21,21,band(323,183,360,222,chrome))
  shadow(78,208,54,50)
  shadow(351,219,84,78,.72)
  for(const dy of [-1,1])line(72,207+32*dy,344,207+64*dy,'#100c1754',13)
 }
 // Pin centres lie at -.14 of a tooth pitch where the chain wraps the
 // drive, so place the crests between them. All teeth share that pitch.
 function ring(r,n){
  const tooth=new Path2D()
  for(let i=0;i<n;i++){
   for(const [da,dr] of [[-.5,-4],[-.31,-3.1],[-.12,1.7],[.11,1.7],[.29,-3.1]]){
    const a=(i+da+.36)*turn/n
    tooth.lineTo((r+dr)*cos(a),(r+dr)*sin(a))
   }
  }
  tooth.closePath()
  const core=r-(r===64?16:12)
  tooth.moveTo(core,0);tooth.arc(0,0,core,0,turn,true)
  g.lineWidth=2.6;g.strokeStyle=ink;g.stroke(tooth)
  g.fillStyle=band(-r,-r,r,r,chrome);g.fill(tooth)
  for(const [d,w,c] of [[r-5,1.3,'#512733'],[r-7,.9,'#fff6c79e'],[core+3,.9,'#522a38'],[core+1.5,1.2,'#fbd79d']])
   oval(0,0,d,d,c,w)
  for(let i=0;i<n;i++){
   start(0,0,(i+.36)*turn/n)
   line(r-4,-1.6,r+1,-.5,'#ffe9aab0',1.2)
   line(r-5,3,r-2,2,'#642928',1.6)
   box(r-7,-3,1,2,'#42212d77')
   g.restore()
  }
  for(let i=0;i<n*6;i++){
   const a=rand()*turn
   arc(0,0,r-4-rand()*(r-4-core),a,a+rand()*.34,i%2?'#3d1f291f':'#ffe9aa24',.75)
  }
 }
 function chainring(){
  g.translate(69,69)
  ring(64,36)
  // Forged five-arm spider. The bolt lands are wider than the arms.
  for(let i=0;i<5;i++){
   start(0,0,i*turn/5)
   edge('M52 -16 Q50 -11 45 -10 L23 -8 Q15 -8 12 -15 L6 0 L12 15 Q15 8 23 8 L45 10 Q51 11 52 16 Q57 0 52 -16Z',
    band(0,-14,0,14,chrome),ink,2)
   edge('M14 -9 Q30 -3 46 -7 L45 7 L15 6Z',band(14,-4,44,7,['#6b4f49','#e9cf98','#8a7568','#ce9f6a']),null)
   line(18,-6,40,-7,'#ffefd3',1.8)
   line(22,6,39,7,'#533538',1.1)
   oval(49,0,7.5,7.5,ink)
   oval(49,-.4,6.4,6.4,band(44,-6,53,7,bronze))
   hex(49,0,4,.22)
   oval(55*cos(.49),55*sin(.49),2.7,2.7,ink)
   arc(55*cos(.49),55*sin(.49),3.2,.06,2.7,light,1)
   g.restore()
  }
  oval(0,0,21,21,ink)
  oval(0,0,19.6,19.6,band(-14,-11,11,14,chrome))
  oval(0,0,17,17,'#28141c')
 }
 function freewheel(){
  g.translate(37,37)
  ring(32,18)
  oval(0,0,22,22,ink)
  oval(0,0,20.5,20.5,band(-12,-13,16,16,black))
  oval(0,0,19,19,band(-14,12,18,-8,bronze),2)
  for(let i=0;i<12;i++){
   start(0,0,i*turn/12)
   box(13,-1,6,3,'#1d151d')
   box(14,-1,4,1,'#b98860')
   g.restore()
  }
 }
 function sprockets(a){
  start(72,200,-2*a);g.translate(-37,-37)
  plate('rear',74,74,freewheel,2)
  g.restore()
  // Axle and locknut stay fixed under the spinning body.
  oval(72,200,15,15,ink)
  oval(72,200,13.4,13.4,band(63,191,80,209,chrome))
  hex(72,200,10)
  arc(72,200,26,3.75,5.11,'#ffe39890',1.6)
  start(344,200,-a);g.translate(-69,-69)
  plate('drive',138,138,chainring,2)
  g.restore()
  arc(344,200,54,3.53,4.4,'#ffd89c66',1.85)
  arc(344,200,56,3.86,4.12,'#ffe9c08f',1)
  arc(344,200,58,.1,1.65,'#32182562',2)
 }
 function heel(){
  box(-22,-10,44,20,ink,4)
  box(-20,-9,40,16,band(0,-8,0,10,black),3)
  for(let x=-18;x<20;x+=6){
   box(x,-11,4,4,ink,1);box(x,-10,3,2,'#c0a093')
   box(x,7,4,4,ink,1);box(x,8,3,2,'#806770')
  }
  box(-21,-7,42,13,band(0,-8,0,6,chrome),1)
  box(-16,-6,32,11,ink,1)
  box(-14,-5,28,8,band(0,-5,0,4,['#fff79c','#ffa82e','#df5e0f','#af2d08']),2)
  for(let j=0;j<8;j++){
   const x=-12+j*3
   line(x,-3,x+2,1,'#992715bb',.9)
   box(x,-2,1,1,'#fff4a6')
  }
  box(-12,-4,10,1,light)
  for(const x of [-18,18])oval(x,-.5,1.4,1.4,'#361e26')
 }
 function crank(a){
  const x=344+100*cos(a),y=200-100*sin(a)
  line(345,206,x+1,y+6,'#1c10167c',21)
  start(344,200,-a)
  // Forged crank with the flat and the two bevels catching light
  // differently as the pedal passes the lamp.
  const k=.5+.5*cos(a-.8)
  const arm='M0 -14 C30 -13 74 -6 94 -10 A12 12 0 1 1 94 10 C74 6 30 13 0 14Z'
  edge(arm,band(0,-11,0,11,chrome))
  g.save();g.globalAlpha*=1-k
  edge(arm,band(0,11,0,-11,chrome),null)
  g.restore()
  edge('M9 -8 L89 -5 L91 6 L9 8Z',band(0,-7,0,8,['#f9d99b','#e8c596','#928381','#5e4b53']),null)
  edge('M22 -4 L83 -2.5 L82 2.5 L22 4Z',band(0,-4,0,4,['#593d38','#867476','#e7c799','#fff2c8']),null)
  line(20,-7,83,-5,'#fff3c2',1.2)
  line(52,5,86,4,'#3724349b',.75)
  box(21+58*k,-6,6,1,'#fff9da')
  oval(100,0,8,8,ink)
  g.restore()
  oval(344,200,15.4,15.4,ink)
  oval(344,200,14.2,14.2,band(335,187,355,212,chrome))
  hex(344,200,9.6,.6-a)
  shadow(x+2,y+4,30,15)
  start(x-4,y,-.07*sin(a));heel();g.restore()
 }
 // Inner plates are narrower and recessed. At-speed glints pick
 // up the edges of clean metal. Only the excess oil hangs below a pin.
 function side(i,outer,d,o,master){
  const clean=clamp(1-d*2.35)
  const excess=clamp((o-.55)*2.7)
  const wet=clamp((o-.1)*3)
  const shape=outer?'M-5.6 -4.5 Q0 -2.3 5.6 -4.5 A4.5 4.5 0 1 1 5.6 4.5 Q0 2.3 -5.6 4.5 A4.5 4.5 0 1 1 -5.6 -4.5Z':
   'M-5.6 -3.9H5.6A4 4 0 1 1 5.6 3.9H-5.6A4 4 0 1 1 -5.6 -3.9Z'
  edge(shape,outer?'#6d5857':'#40373e',ink,1.9)
  const p=outer?['#ffeab7','#bdb0a4','#878795','#57566c','#363544','#ba8e69']:['#c1b7ab','#756878','#4a3d47','#261b28','#9a7f71']
  edge(shape,band(0,-4,0,4,p),'#251820',1.45)
  if(wet>0){
   start(0,0)
   g.globalAlpha=wet*(1-.6*excess)
   edge(shape,band(0,-4,0,4,outer?['#ffde85','#faf7be','#be965c','#93623c','#f39a34']:['#fcaf42','#8a521c','#573429','#9e5626']),ink,1)
   g.restore()
  }
  if(excess>0){
   start(0,0);g.globalAlpha=excess
   edge(shape,band(0,-4,0,4,['#f39911','#7f3923','#140d1b','#31131c','#7e3310']),ink,1)
   g.restore()
  }
  if(outer){
   for(const x of [-5.6,5.6]){
    oval(x,.15,2.64,2.64,'#321e24')
    oval(x,0,1.74,1.74,excess>.5?'#814522':'#d8b078')
    box(x-1,-1,2,1,light)
    box(x,0,1,1,'#433238')
   }
   line(-2,-2.6,2,-2.6,light,.75)
  }
  if(d>.02){
   start(0,0);g.globalAlpha=1-clean
   const grit=d>.72?'#78442b':'#8c5736'
   edge(shape,grit,'#34161b',1.25)
   seed=298+i*1748
   for(let k=0;k<23;k++){
    const x=rand()*17-9,y=rand()*9-4.5
    const col=['#251622','#341b1c','#542d1a','#bf7141','#e39948'][k%5]
    box(x,y,rand()*3+1,rand()*2+1,col)
   }
   if(outer)for(const x of [-5.6,5.6])oval(x,0,2,2,'#29171f')
   g.restore()
  }
  if(master){
   // Painted quick link, a physical landmark for one complete pass.
   edge(shape,band(0,-4,0,4,['#ffedac','#ff6843','#fc3720','#bb1016','#780d1d','#ff5334']),ink,1.45)
   for(const x of [-5.6,5.6]){
    line(x,0,x*.58,0,'#521422',4.4)
    oval(x,0,1.72,1.72,'#fce4af')
    box(x,0,1,1,'#81685b')
   }
   line(-3,-2.8,3,-2.8,'#ffcc9a',.95)
  }
 }
 function run(q,link){
  // Interpolate pin positions on tangents as well as around both gears.
  const pts=Array.from({length:76},(_,i)=>link(i,q.crank))
  for(const i of [0,1])for(let j=i;j<76;j+=2){
   const p=pts[j],b=pts[(j+1)%76],a=atan2(b.y-p.y,b.x-p.x)
   const d=q.dirt[j],o=q.oil[j]
   if(o>.61&&cos(j*3.7)>.26){
    const r=clamp((o-.61)*4)*(.73+.27*cos(j*4.21))
    const y=p.y+3+r*7
    line(p.x,p.y+2,p.x,y,ink,r*4.5)
    line(p.x,p.y+2,p.x,y,'#a55121',r*2.9)
    oval(p.x,y,r*2.75,r*3.45,ink)
    oval(p.x,y,r*2.05,r*2.65,'#d57117')
    oval(p.x-.55,y-.66,r*.75,r*1.28,'#ffe97b')
   }
   start((p.x+b.x)*.5,(p.y+b.y)*.5,a)
   const dirt=round(d*12),oil=dirt>5?0:round(o*11)
   const variety=dirt>0?j%6:0
   // Use the same light side on both straight spans.
   if(cos(a)<0)g.scale(1,-1)
   g.translate(-12,-6)
   plate(j===3?'master':'link/'+[i,dirt,oil,variety].join('/'),24,12,()=>{
    g.translate(12,6);side(variety,i===1,dirt/12,oil/11,j===3)
   },2)
   g.restore()
  }
 }
 function clothBack(){
  shadow(8,19,51,54)
  edge('M-26 6 L-31 -19 L-5 -27 Q5 -31 12 -23 L30 -18 L28 4Z',
   band(3,-26,8,2,['#f5d39c','#d1a66d','#905336','#452532']))
  line(-27,-15,-3,-22,'#9c3a29',2.5)
  line(-27,-11,-3,-18,'#cf622b',1)
 }
 function wipe(soiled){
  edge('M-21 1 Q-27 -10 -14 -12 L4 -10 Q20 -15 24 0 L23 13 Q17 23 10 32 L-4 55 Q-16 51 -34 53 L-41 48 Q-30 20 -21 1Z',
   band(-29,32,12,52,cloth))
  edge('M-12 -9 Q-10 9 -21 25 L-24 39 Q-19 29 -10 26 L2 -5Z','#fff3cd80',null)
  edge('M-24 50 Q-17 36 -9 33 Q1 27 0 0 L12 3 Q10 29 2 34L-5 49Z','#80412282',null)
  edge('M-16 -11 Q-26 -10 -22 5 L-29 17 Q-17 21 -10 16 Q3 11 4 -10Z',band(-17,-14,-18,17,cloth),null)
  edge('M-19 -6 Q-24 -9 -26 5 L-27 9 Q-1 28 20 18 Q15 29 31 44 L48 36 Q35 26 31 7 L26 -9 Q24 -18 11 -12 Q-5 -4 -19 -6Z',
   band(16,-9,10,27,['#fbe8b7','#fff2c9','#edc17a','#cb8451','#935239','#ffdc99']),ink,1.25)
  for(const [n,w] of [[0,2.8],[5,.92]]){
   edge('M'+(-21+n)+' -5 l-4 14 q22 14 45 5 q6 -3 6 -15',null,'#9b2920',w)
   edge('M-38 '+(43-n)+' L-29 '+(46-n)+' L-9 '+(45-n)+' L0 '+(48-n),null,'#a93524',w)
  }
  edge('M13 17 Q36 16 27 -9 Q38 21 45 33 Q33 21 30 6 Q32 21 21 20Z','#52251b80',null)
  edge('M-19 -3 Q-1 1 13 -7',null,'#fff7dc',1.6)
  edge('M-4 4 Q12 2 23 -6',null,'#87502d77',2)
  seed=118
  for(let i=0;i<54;i++){
   box(rand()*36-19,rand()*13-4,rand()*2+1,1,i%3?'#51242939':'#fffde288')
  }
  // The rag picks up streaks as grit comes away from the chain.
  g.save();g.globalAlpha*=soiled
  edge('M-19 1 Q-5 5 11 -2 Q4 2 16 1 Q3 6 -6 6 Q4 7 14 4 Q-4 13 -18 8Z','#51291f99',null)
  for(let i=0;i<36;i++)box(rand()*31-15,rand()*9-2,rand()*2+1,1,'#32171f9c')
  g.restore()
  for(let i=0;i<9;i++)line(-32+i*3,51,-34+i*3,53+rand()*3,'#f8d89c',1)
 }
 function oilBottle(){
  shadow(5,-60,31,53)
  // Brass crimp over a removable fine nozzle.
  edge('M-5 -34 L-1 0 L1 0 L5 -34Z',band(-5,0,5,0,bronze),ink,1.3)
  line(-1.4,-28,-.75,-6,light,1)
  box(-10,-43,20,17,ink,3)
  box(-9,-41,18,13,band(-9,0,9,0,black),2)
  for(let i=-7;i<8;i+=3)line(i,-40,i,-30,'#b88e5f',1)
  edge('M-8 -40 Q-12 -45 -20 -47 Q-24 -48 -24 -57 L-24 -90 Q-24 -98 -16 -99 H16 Q24 -98 24 -90 V-58 Q24 -50 20 -47 Q10 -44 8 -40Z',
   band(-24,0,24,0,oilTin))
  for(const y of [-97,-52]){
   box(-24,y,48,5,ink,2)
   box(-23,y+.6,46,3,band(-22,0,22,0,bronze),1)
  }
  box(-10,-44,20,4,band(-10,0,10,0,bronze),1)
  for(const y of [-89,-59])box(-20,y,40,1,'#1316279d')
  oval(0,-74,12,14,ink)
  oval(0,-75,11.5,13,'#ffdf95')
  oval(0,-75,10,11,'#efac4c')
  edge('M0 -84 Q7 -76 6 -72 C5 -65 -5 -65 -6 -72 Q-7 -76 0 -84Z','#52252b',null)
  line(-2,-77,-4,-74,'#fffae0',1.3)
  box(-19,-85,2,18,'#fffce56a')
  box(-16,-88,1,6,'#fffce58e')
  box(15,-61,4,1,'#eaba78a2')
 }
 function chain(ctx,q,t,link){
  g=ctx;g.save()
  g.lineCap=g.lineJoin='round'
  g.imageSmoothingEnabled=true
  plate('frame',480,400,frame)
  sprockets(q.crank)
  const moving=q.moving>0,skip=moving?sin(q.crank*36):0
  if(q.tool==='rag'){
   start(179,245,.118)
   clothBack();g.restore()
  }
  run(q,link)
  if(q.tool==='rag'){
   start(179+skip*.42,245,.118+.013*skip)
   const grit=q.dirt.reduce((sum,d)=>sum+d,0)/76
   wipe(clamp(1-grit/.68));g.restore()
  }
  if(q.tool==='oil'){
   const y=moving?230:225
   start(179,y,-.5+.011*skip)
   oilBottle();g.restore()
   const f=moving?t*7%1:0
   oval(179,y+2,1.5,2,'#f8ae33')
   if(moving){
    oval(179,y+2+f*9,2.2,3,ink)
    oval(179,y+2+f*9,1.75,2.6,'#ffb33a')
    box(178,y+1+f*9,1,2,light)
   }
  }
  crank(q.crank)
  g.restore();g=null
 }
 return {chain,clear:()=>layers.clear()}
})()
