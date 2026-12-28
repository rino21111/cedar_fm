/* A split cabinet. Both halves share a bedplate and can be racked
   vertically without rotating the controls on a narrow phone. */
window.OpenReel=(()=>{
 'use strict'
 const {min,max,round,floor,sin,cos,PI}=Math
 const W=388,H=350,rail=45
 const clamp=(x,l=0,h=1)=>max(l,min(h,x)),tau=2*PI
 const paper='#ffeecc',ink='#211822',copper='#ee9062',dark='#1d0f19'
 const colors=['#ff9264','#fbc76d','#97d2ae','#8ebcd1']
 const trackX=i=>58+90*i
 function canvas(w,h){
  const c=document.createElement('canvas');c.width=w;c.height=h;return c
 }
 function rect(g,x,y,w,h,color){
  g.fillStyle=color;g.fillRect(round(x),round(y),round(w),round(h))
 }
 function tone(g,x,y,X,Y,...cs){
  const f=g.createLinearGradient(x,y,X,Y)
  cs.forEach((v,i)=>f.addColorStop(i/(cs.length-1),v))
  return f
 }
 function bevel(g,x,y,w,h,...cs){
  rect(g,x,y,w,h,tone(g,x,y,x,y+h,...cs))
 }
 function line(g,x,y,u,v,c,w=1){
  g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.lineWidth=w;g.strokeStyle=c;g.stroke()
 }
 function circle(g,x,y,r,color){
  g.beginPath();g.arc(x,y,r,0,tau);g.fillStyle=color;g.fill()
 }
 function ring(g,x,y,r,color,w=1,a=0,b=tau){
  g.beginPath();g.arc(x,y,r,a,b);g.lineWidth=w;g.strokeStyle=color;g.stroke()
 }
 function glow(g,x,y,r,c){
  const f=g.createRadialGradient(x,y,0,x,y,r)
  f.addColorStop(0,c);f.addColorStop(1,c.slice(0,7)+'00');circle(g,x,y,r,f)
 }
 function label(g,str,x,y,size,color=paper,width=320,align='center'){
  g.textAlign=align;g.textBaseline='middle';g.fillStyle=color
  g.font='bold '+round(size/.72)+'px Cedar, monospace'
  PanelType.draw(g,str,x,y,size/.72,width)
 }
 function screw(g,x,y,slope){
  circle(g,x,y+1,4,'#e3ad72');circle(g,x,y,4,'#200f18')
  circle(g,x,y,3,'#76503a');circle(g,x-1,y-1,2.2,'#d79f58')
  line(g,x-2,y+2*slope,x+2,y-2*slope,'#351621',1.7)
 }
 function texture(g,x,y,w,h,seed,refined){
  const n=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)
  for(let i=0;i<720;i++){
   const a=n()*w
   rect(g,x+a,y+n()*(h-1),min(w-a,n()*47+1),1,n()<.5?'#ffe1a00a':'#26101b10')
  }
  if(refined){
   for(let j=1;j<h;j+=3)rect(g,x,y+j,w-1,1,'#fff0be06')
  }else for(let i=0;i<5800;i++)rect(g,x+n()*(w-1),y+n()*(h-1),1,1,n()<.5?'#fffad116':'#17091b24')
 }
 function walnut(g,x,y,w,h){
  rect(g,x,y,w,h,tone(g,x,0,x+w,0,'#612618','#d68740','#984426','#7c301d','#40141a'))
  for(let i=0;i<38;i++){
   const p=i*139%18,t=3+i*61%(h-37)
   for(let j=0;j<104&&j+t<h;j++)rect(g,x+clamp(p+sin(j/15+i),1,w-2),y+j+t,1,1,i%3?'#47171c39':'#ffcf7e37')
  }
  rect(g,x+1,y,w-3,2,'#f2bb72');rect(g,x+1,y+h-4,w-2,4,'#4a141c')
  rect(g,x+1,y+2,1,h-8,'#ffcf82a0')
  screw(g,x+w/2,y+16,1);screw(g,x+w/2,y+h-19,-1)
 }
 function knob(g,x,y,r,v){
  const a=v*2.32
  circle(g,x+1,y+3,r+2,'#170c17a0')
  circle(g,x,y,r+2,'#24111a')
  circle(g,x,y,r+1,tone(g,x-r,y-r,x+r,y+r,'#fff9c3','#ac6844','#66332a','#f9b472'))
  circle(g,x,y,r,'#1e1620')
  for(let k=0;k<25;k++)rect(g,x-1+(r-2)*sin(tau*k/25),y-1+(r-2)*cos(tau*k/25),2,2,'#66514a')
  circle(g,x,y-2,r-3,'#957460')
  circle(g,x,y-1,r-3,tone(g,x,y-r,x,y+r,'#645347','#392e33','#291e28'))
  for(let i=4;i<=r;i++)rect(g,x-1+i*sin(a),y-2-i*cos(a),3,2,i>r-4?'#ff9d48':paper)
 }
 function tick(g,x,y,r,ink){
  for(let i=-6;i<=6;i++){
   const a=i*2.35/6
   line(g,x+r*sin(a),y-r*cos(a),x+(r+(i%3===0?5:3))*sin(a),y-(r+(i%3===0?5:3))*cos(a),ink,i%3===0?1.9:1)
  }
 }
 function lamp(g,x,y,lit,c='#98efac',r=3){
  circle(g,x,y+.8,r+1,'#d09357')
  circle(g,x,y,r+1,'#20111c')
  circle(g,x,y,r,lit?c:'#633630')
  if(lit){glow(g,x,y,r*4,c+'63');rect(g,x-1,y-2,2,2,'#fff7bb')}
 }
 // Cutouts in the flanges show the actual wound tape beneath them.
 // The metal changes angle under an overhead light that stays still.
 function flange(refined){
  const c=canvas(172,172),g=c.getContext('2d')
  g.translate(86,86)
  circle(g,0,0,83,'#33171d')
  circle(g,0,0,82,'#e79d52')
  circle(g,0,0,79,'#76371f')
  circle(g,0,0,78,'#efa253')
  for(let i=0;i<37;i++)ring(g,0,0,31+i*1.25,i%2?'#5420182a':'#fff5cd3e')
  for(let i=0;i<4;i++){
   function windowCut(dx,mode,col){
    g.save();g.translate(dx,0);g.globalCompositeOperation=mode
    g.beginPath();g.moveTo(32,-9)
    g.quadraticCurveTo(33,-14,60,-22);g.quadraticCurveTo(69,-23,70,-13)
    g.quadraticCurveTo(73,0,70,13);g.quadraticCurveTo(69,23,60,22)
    g.quadraticCurveTo(33,14,32,9);g.closePath()
    g.fillStyle=col;g.fill();g.restore()
   }
   windowCut(2,'source-over','#ffdc99')
   windowCut(-2,'source-over','#974122')
   windowCut(0,'destination-out','#000')
   circle(g,39,-39,4.3,'#ffdf9e')
   circle(g,39,-40,4,'#732d19');circle(g,39,-40,2.7,'#291118')
   if(i===0)for(let j=-5;j<=5;j++){
    const a=j*.064
    line(g,73*cos(a),73*sin(a),77*cos(a),77*sin(a),'#834423')
   }
   g.rotate(PI/2)
  }
  if(refined){
   // Graduations read against the tape exposed in one window.
   for(let i=0;i<=10;i++){
    const r=Math.sqrt(1000+460*i),a=.339
    line(g,r*cos(a),r*sin(a),r*cos(a+.1),r*sin(a+.1),'#772b16',i%5?1:2)
   }
   g.rotate(-PI/4)
   rect(g,-11,-74,22,11,'#834326');rect(g,-11,-75,22,11,'#ffebb8')
   rect(g,-11,-75,6,11,'#a12b1d');rect(g,-11,-75,2,11,'#e8431a')
   for(const x of [-3,-1,2,4,7])rect(g,x,-73,1,6,'#3d2524')
   // A single painted index keeps four identical spokes from looking
   // stationary at high speeds.
   rect(g,-3,-81,6,5,'#f05520')
  }
  return c
 }
 const wheel=canvas(172,172),plates={}
 function tapeSpan(g,x,y,u,v){
  line(g,x+1,y+3,u+1,v+3,'#090b1977',4)
  line(g,x,y,u,v,'#130e1b',4)
  line(g,x,y,u,v,'#ab5b33',1.5)
 }
 function reel(g,x,y,side,progress,angle,calm,refined){
  const amount=side<0?1-progress:progress
  const radius=Math.sqrt(1000+4600*amount)
  const pivot=x+side*43
  if(refined){
   // Common outer tangent of the tape pack and guide roller. As the
   // reel empties, the departure point slides around the spool.
   const d=Math.hypot(43,100),a=(radius-12)/d,b=Math.sqrt(1-a*a)
   const nx=side*(43*a+100*b)/d,ny=(100*a-43*b)/d
   tapeSpan(g,x+radius*nx,y+radius*ny,pivot+12*nx,190+12*ny)
  }else{
   line(g,x+side*radius,y,pivot+side*9,188,'#1d0b17',4)
   line(g,x+side*radius,y,pivot+side*9,188,'#9a4c32',1.3)
  }
  circle(g,x,y,76,refined?'#19202a':'#372029');circle(g,x,y,radius,'#1b111c')
  for(let i=32;i<=radius;i+=2)ring(g,x,y,i,i%6?'#452524':'#5b2f21')
  const c=wheel.getContext('2d')
  const plate=plates[refined]??=flange(refined)
  c.clearRect(0,0,172,172)
  c.save();c.translate(86,86);c.rotate((side<0?.17:.87)+(calm?0:angle))
  c.drawImage(plate,-86,-86);c.restore()
  c.globalCompositeOperation='source-atop'
  rect(c,0,0,172,172,tone(c,-4,3,168,174,'#fff1d0ad','#ffdb8682','#812e1f4b','#ffd39269','#75372470'))
  if(c.createConicGradient){
   const shine=c.createConicGradient(-.45,86,86)
   ;['#93401f26','#fff5b673','#6e301c5e','#ffe9b86a','#7a331e6d','#f7bf713a','#fff4cd81','#89321a67','#93401f26'].forEach((col,i)=>shine.addColorStop(i/8,col))
   rect(c,0,0,172,172,shine)
  }
  c.globalCompositeOperation='source-over'
  g.drawImage(wheel,x-86,y-86)
  circle(g,x,y,28,tone(g,x-15,y-29,x+12,y+28,'#fff6cb','#cc7e3c','#643225','#f2bc77'))
  circle(g,x,y,25,'#2b141e')
  ring(g,x,y,21,'#a95c31',2)
  circle(g,x,y,18,tone(g,x-10,y-15,x+7,y+13,'#b07746','#512924','#1a111c','#422225'))
  for(let i=0;i<3;i++){
   const a=(calm?.42:angle)+tau*i/3
   circle(g,x+12*cos(a),y+12*sin(a),3,'#170e18')
  }
  circle(g,x,y,7,'#160d17')
  circle(g,x,y,5,tone(g,x,y-6,x,y+5,'#fff4cc','#a26640','#cd8d4a'))
  rect(g,x-3,y-3,4,2,'#fff8d4')
 }
 function meter(g,x,letter){
  rect(g,x-54,224,108,64,'#f5d6a4')
  rect(g,x-54,222,108,64,'#401922')
  rect(g,x-52,224,104,60,'#28141b')
  bevel(g,x-49,226,98,55,'#8f391b','#ff9b22','#ffdd7c','#ffd250','#c47227')
  for(let i=-9;i<=9;i++){
   const a=i*.089,r=i%3?48:43
   line(g,x+sin(a)*r,282-cos(a)*r,x+sin(a)*52,282-cos(a)*52,i<5?'#653022':'#cc3720',i%3?1:2)
  }
  ring(g,x,282,46,'#70301e',1,-PI/2-.8,-PI/2+.45)
  ring(g,x,282,46,'#db381c',2,-PI/2+.45,-PI/2+.8)
  label(g,'VU',x,255,10,'#653022')
  label(g,letter,x+35,267,9,'#723720')
  rect(g,x-44,275,88,2,'#70221c3b')
 }
 function needle(g,x,v){
  const a=v*1.62-.81,X=x+sin(a)*50,Y=277-cos(a)*50
  line(g,x+2,277,X+2,Y+3,'#64262257',2)
  line(g,x,277,X,Y,'#3c1821',2)
  circle(g,x,277,4,'#652417')
  rect(g,x-46,228,92,2,'#ffe59659')
  rect(g,x-49,226,98,15,'#ffd79433')
 }
 function brand(g){
  for(let i=0;i<4;i++){
   const w=[7,11,13,14][i]
   rect(g,37-w,15+4*i,w*2,3,['#ffd998','#edb361','#f48b4b','#f4653f'][i])
  }
  for(let j=-13;j<14;j++){
   const h=max(1,11-Math.abs(j+5),9-Math.abs(j-7))
   rect(g,37+j,32-h,1,h,'#403436')
  }
  label(g,'CEDAR',96,24,15,paper,76)
  label(g,'FOUR TRACK',198,24,11,copper,96)
  rect(g,142,16,1,17,'#9b754d')
 }
 function deckPlate(refined){
  const c=canvas(W,H),g=c.getContext('2d')
  bevel(g,0,2,W,H-2,'#98572f','#412123','#1a0d17')
  walnut(g,2,2,16,H-5)
  rect(g,20,5,W-24,H-8,tone(g,20,0,W,0,'#7c5343','#e2ba8a','#ab7d67','#d8af86','#85543b'))
  bevel(g,20,5,W-24,208,'#361b21df','#3f251fbe','#5b322cca','#38182383')
  if(refined){
   bevel(g,20,5,W-24,208,'#354650','#202b39','#13202c','#363440')
   bevel(g,20,216,W-24,126,'#ffe1a8','#ecc7a0','#b08773')
   rect(g,22,8,1,201,'#899296')
   rect(g,381,8,1,201,'#161824')
   for(const x of [30,363])for(let j=0;j<4;j++)rect(g,x,183+j*5,11,2,'#0d111e')
   for(const x of [51,261]){
    rect(g,x,184,76,21,'#131621')
    rect(g,x,184,76,1,'#988373')
    rect(g,x,205,76,1,'#665354')
   }
  }
  texture(g,20,5,W-25,H-9,8701,refined)
  rect(g,20,5,W-24,2,'#ffe8ae')
  rect(g,20,211,W-24,5,'#42181c');rect(g,20,216,W-24,2,'#ffe5b5')
  for(const x of [105,283]){
   circle(g,x+2,95,86,'#200c179e')
   circle(g,x,90,84,'#240e1a')
  }
  meter(g,138,'L');meter(g,250,'R')
  label(g,'SPEED',53,278,9,'#391d20')
  label(g,'SAT',344,278,9,'#391d20')
  tick(g,344,248,19,'#562727')
  rect(g,26,292,W-58,49,'#733728');rect(g,26,292,W-58,2,'#3c171e')
  for(const [x,y] of [[32,227],[372,227],[372,333]])screw(g,x,y,-1)
  return c
 }
 function mixerPlate(refined){
  const c=canvas(W,H),g=c.getContext('2d')
  bevel(g,0,2,W,H-2,'#98572f','#412123','#1a0d17')
  walnut(g,W-18,2,16,H-5)
  bevel(g,4,5,W-24,H-8,'#504442','#3d3437','#302830','#241d27')
  if(refined){
   bevel(g,4,5,W-24,H-8,'#36414b','#22313f','#202734','#161a28')
   bevel(g,4,6,W-24,33,'#535763','#29323e')
   rect(g,4,43,W-24,61,'#111321')
   rect(g,4,299,W-24,43,'#0d1320')
  }
  texture(g,4,5,W-24,H-8,3571,refined)
  rect(g,4,5,W-24,2,'#bb946c')
  brand(g)
  rect(g,5,39,W-25,2,'#190f17')
  rect(g,5,41,W-25,1,'#bb89636c')
  for(let i=0;i<4;i++){
   const x=trackX(i)
   if(i){rect(g,x-45,44,1,H-49,'#140e18');rect(g,x-44,44,1,H-49,'#b5896559')}
   if(refined){
    rect(g,x-38,103,76,1,'#788585')
    rect(g,x-38,171,76,1,'#131824')
    rect(g,x-38,172,76,1,'#384451')
    rect(g,x-38,296,76,2,colors[i])
    rect(g,x-37,108,11,2,colors[i]);rect(g,x+26,108,11,2,colors[i])
    rect(g,x-8,176,15,111,'#45515b')
    rect(g,x+21,175,16,112,'#495158')
    rect(g,x+5,201,8,2,'#ffeecc')
    rect(g,x+5,204,6,1,'#ffeecc')
   }
   tick(g,x,132,21,'#d1ad85')
   label(g,'L',x-27,146,8);label(g,'R',x+27,146,8)
   label(g,'PAN',x,161,8,'#dfba91')
   rect(g,x-6,176,11,110,'#795549');rect(g,x-6,175,10,110,'#110d18')
   rect(g,x-3,179,4,102,'#261924')
   for(let j=0;j<=10;j++){
    const y=182+10*j
    rect(g,x-19,y,j%2?6:10,1,j%2?'#9b806a':'#edcf95')
    if(j%2===0)label(g,10-j,x-24,y,7,'#d6b68a',13,'right')
   }
   rect(g,x+23,177,13,108,'#986448');rect(g,x+22,176,13,108,'#17111d')
  }
  return c
 }

 function head(g,t,run,roller,refined){
  for(const side of [-1,1]){
   const x=194+132*side
   if(refined){
    ring(g,x,190,12,'#130e1b',4)
    tapeSpan(g,x-side*3,202,x-side*31,195)
    tapeSpan(g,x-side*30,195,x-side*53,192)
    tapeSpan(g,x-side*53,192,194+49*side,192)
   }else{
    line(g,x+8*side,185,x,201,'#28111e',3)
    line(g,x,201,194+49*side,185,'#26111a',4)
    line(g,x,200,194+49*side,184,'#bc6a42')
   }
   for(const [u,y,r] of [[x,190,12],[x-29*side,187,8],[x-54*side,198,6]]){
    circle(g,u+1,y+1,r+1,'#271523')
    circle(g,u,y,r,tone(g,u-r,y-r,u+r,y+r,'#fff2c1','#c48148','#522419','#e29b53'))
    circle(g,u,y,r*.67,'#372026')
    circle(g,u,y,r*.43,'#f3b969')
    const a=side*.4+roller*12/r
    if(refined){
     const dir=r===6?-1:1
     if(r===12){
      ring(g,u,y,10,'#1b1a21',3)
      circle(g,u+6*cos(a),y+6*sin(a),1.5,'#fff1ae')
     }
     line(g,u+3*cos(a),y+dir*3*sin(a),u-3*cos(a),y-dir*3*sin(a),'#52241d',2)
    }else line(g,u+3*sin(a),y+3*cos(a),u-3*sin(a),y-3*cos(a),'#52241d',2)
   }
  }
  rect(g,133,165,122,46,'#361622')
  bevel(g,135,166,118,44,'#b66b3d','#62312b','#422026')
  rect(g,135,166,118,2,'#fff3c8')
  rect(g,140,171,108,33,'#261520')
  bevel(g,143,173,102,29,'#0c1017','#381d21','#16111a')
  const clock=floor(t/60)+':'+String(floor(t)%60).padStart(2,'0')+'.'+floor(t*10)%10
  label(g,clock,194,188,15,'#ffb24d',91)
  rect(g,144,174,100,10,'#ffe3910f');rect(g,184,205,20,2,run?'#96eca2':'#280f1a')
  if(refined){
   for(const x of [143,226]){
    rect(g,x,206,19,2,'#1d1822');rect(g,x,205,19,1,'#d5a169')
   }
   if(run)glow(g,194,205,12,'#9cfe854c')
  }
 }
 const faces=[
  ['#fff6d4','#edcca0','#b98966','#673c34','#281a21'],
  ['#ffd27d','#ff9e51','#ec662c','#78251d','#38171a'],
  ['#ffaf82','#f85c3d','#c2382a','#781d22','#fff3cb'],
  ['#a58f7d','#5c514e','#3c353b','#281923','#ffedc2']
 ]
 function keycap(g,x,y,w,h,kind,down){
  const [a,b,c,d,text]=faces[kind]
  x-=w/2;y-=h/2
  rect(g,x-2,y-1,w+4,h+5,'#c8916755')
  rect(g,x-2,y-2,w+4,h+5,'#150d19')
  rect(g,x-3,y-1,w+6,h+3,'#150d19')
  y+=down?3:0
  rect(g,x+1,y,w-2,h-(down?3:0),d)
  rect(g,x,y+1,w,h-(down?5:2),d)
  rect(g,x+1,y,w-2,h-5,a);rect(g,x,y+1,w,h-7,a)
  bevel(g,x+1,y+2,w-2,h-8,b,c)
  rect(g,x+1,y+h-6,w-2,2,'#300e1847')
  return [y+h/2-2,text]
 }
 const buttons=[
  [63,62,'REW',0],[137,66,'PLAY',1],[218,76,'RECORD',2],[308,84,'SAVE MIX',0]
 ]
 function transport(g,q,state,pressed){
  const slow=state.speed<1
  const [h,c]=keycap(g,53,249,44,31,3,pressed==='speed')
  label(g,slow?'1/2':'1x',53,h,11,c,36)
  knob(g,344,248,15,state.saturation*2-1)
  for(const [i,[x,w,str,color]] of buttons.entries()){
   const play=i===1&&q.playing
   const [y,col]=keycap(g,x,316,w,35,color,pressed===str||play)
   label(g,play?'PAUSE':str,x,y,11,col,w-9)
  }
 }
 function splitName(str){
  if(str.length<=10)return [str]
  const words=str.split(/[- .·/]/)
  let pair=[str.slice(0,10),str.slice(10)]
  for(let i=1;i<words.length;i++){
   const a=words.slice(0,i).join(' '),b=words.slice(i).join(' ')
   if(max(a.length,b.length)<=max(pair[0].length,pair[1].length))pair=[a,b]
  }
  return pair.map(s=>s.length>11?s.slice(0,10)+'…':s)
 }
 function strip(g,i,t,level,active,refined){
  const x=trackX(i),color=colors[i],blank=!t.source
  // The source switch carries a replaceable paper label and stamped track number.
  rect(g,x-41,48,82,52,'#201520')
  rect(g,x-40,50,80,48,active?'#fffccc':'#110f1a')
  rect(g,x-39,50,78,47,'#784332')
  bevel(g,x-39,50,78,45,color,'#f7ddb3')
  rect(g,x-39,50,78,1,'#fff0bb')
  rect(g,x-38,51,76,12,'#35232a')
  label(g,'0'+(i+1),x,57,8,color)
  for(let j=0;j<4;j++)rect(g,x+23+j,55,j===3?1:8-2*j,1+j,color)
  const lines=splitName(t.loading?'Loading…':blank?'+ Track':t.name)
  lines.forEach((s,j)=>label(g,s,x,78+(j-(lines.length-1)/2)*13,lines.length===2?10:11,ink,72))
  if(active){rect(g,x-38,94,76,2,'#fff1b7');rect(g,x-38,50,76,1,'#fff1b7')}
  knob(g,x,132,17,t.pan)
  const v=clamp(level||0)
  for(let j=0;j<15;j++){
   const color=j>12?'#ff5634':j>9?'#ffc550':'#a8ee9c'
   const y=276-7*j
   rect(g,x+24,y,9,5,j<v*15?color:j>12?'#492321':'#32382e')
   if(j<v*15){rect(g,x+23,y-1,11,7,color+'35');rect(g,x+25,y,7,1,'#fffcd5b4')}
  }
  const y=round(282-t.volume*100)
  rect(g,x-17,y-9,36,31,'#0c0916a0')
  rect(g,x-18,y-14,36,31,'#130d19')
  rect(g,x-17,y-13,34,29,'#392027')
  bevel(g,x-16,y-13,32,26,'#fff9d0','#d5ab84','#aa7a5c','#eac091','#ffdaa1','#895849')
  rect(g,x-15,y-13,30,1,'#ffefc8')
  rect(g,x-16,y-2,32,4,refined?'#252334':'#3f2427')
  rect(g,x-14,y-1,28,2,color)
  if(refined){
   for(const dy of [-10,-7,-4,4,7,10]){
    rect(g,x-14,y+dy,28,1,'#814f3f85')
    rect(g,x-14,y+dy+1,28,1,'#fff3c396')
   }
  }
  const [u,col]=keycap(g,x,321,68,27,t.mute?2:3,t.mute)
  lamp(g,x-23,u,t.mute,'#fff0b2')
  label(g,'MUTE',x+6,u,10,col,42)
 }
 function display(g,width,message,isError){
  const y=g.canvas.height-rail
  const col=isError?'#ff997b':'#ffc67b'
  bevel(g,0,y,width,rail,'#241620','#423235','#261e24','#160f19')
  rect(g,0,y,width,1,'#855546')
  for(const x of [16,width-16])screw(g,x,y+20,1)
  bevel(g,29,y+4,width-58,34,'#38262a','#120e17','#110f17','#4c3532')
  if(width===W&&message.length>40){
   const pair=message.indexOf(' ',floor(message.length/2)-4)
   const split=pair<0?floor(message.length/2):pair
   label(g,message.slice(0,split),width/2,y+13,9,col,width-72)
   label(g,message.slice(split).trim(),width/2,y+29,9,col,width-72)
  }else label(g,message,width/2,y+21,11,col,width-73)
 }
 // The library is a folded cue sheet. Spread it across the machine on
 // broad screens and slide it into the upper bay on a narrow cabinet.
 function el(to,tag,cls,str){
  const e=document.createElement(tag)
  if(cls)e.className='or-'+cls
  if(str!=null)e.textContent=str
  to.append(e);return e
 }
 function open(host,s,api,deck){
  const root=el(host,'div','room')
  const wood=el(root,'canvas','wood')
  wood.width=960;wood.height=540
  function paintWood(img){
   if(!img||!root.isConnected)return
   wood.getContext('2d').drawImage(img,img.width*.145,img.height*.135,img.width*.725,img.height*.745,0,0,960,540)
  }
  if(Scene.art('worktop'))paintWood(Scene.art('worktop'))
  else Scene.load('worktop').then(paintWood)
  const box=el(root,'div','cabinet')
  box.setAttribute('role','group')
  const surface=el(box,'canvas','panel'),g=surface.getContext('2d')
  surface.setAttribute('aria-hidden','true')
  const refined=s.musicArt==='refined'
  const left=deckPlate(refined),right=mixerPlate(refined)
  const controls=el(box,'div','controls')
  const sheet=el(box,'div','index')
  sheet.hidden=true;sheet.setAttribute('role','group')
  const state=()=>deck.state
  const parts=[],drags=new Map(),meters=[0,0,0,0],angles=[0,0],vu=[0,0]
  let current=-1,shown=-1,drawer=null,hover=null,tall=false,notice='',noticeUntil=0
  let raf,previous=0,closed=false,pressed='',lift=0,progress=0,wind=0,roller=0
  let still=''
  const feedback=(msg,delay=1800)=>{notice=msg;noticeUntil=performance.now()+delay}
  function run(fn){
   try{
    Promise.resolve(fn()).catch(e=>{if(!closed)feedback(e.message||'Could not load tape.',3800)})
   }catch(e){feedback(e.message||'Could not load tape.',3800)}
  }
  function keyButton(to,id,str,title,fn){
   const b=el(to,'button',null,str)
   b.type='button';b.dataset.action=id;b.setAttribute('aria-label',title)
   b.onclick=()=>{if(b.matches(':focus:not(:focus-visible)'))b.blur();fn()}
   return b
  }
  function closeSheet(){
   if(shown<0)return
   const n=shown
   deck.stopPreview()
   drawer=null
   shown=-1;sheet.hidden=true;controls.inert=false
   parts.find(p=>p.id==='source'+n).b.focus({preventScroll:true})
  }
  function chooseTrack(index){
   if(deck.status().busy)return
   current=index
   const sources=deck.sources()
   const chosen=state().tracks[index]
   // An empty studio can start a performance directly. A full field
   // tape, cut or bird call is already in the shared sampler catalog.
   if(!sources.length&&!chosen.source){run(()=>deck.record(index));return}
   shown=index
   const groups=['My loops','My takes','Tapes','Samples','Birds','Patterns'].filter(name=>sources.some(a=>a.group===name))
   const item=sources.find(a=>a.id===chosen.source)
   let group=max(0,groups.indexOf(item?.group))
   let page=item?floor(sources.filter(a=>a.group===item.group).indexOf(item)/4):0
   sheet.hidden=false;controls.inert=true
   sheet.style.setProperty('--channel',colors[shown])
   sheet.setAttribute('aria-label','Choose a source for track '+(shown+1))
   sheet.replaceChildren()
   const cap=el(sheet,'div','header')
   el(cap,'b',null,'TRACK 0'+(shown+1))
   const heading=el(cap,'span',null,chosen.source?'Replace track':groups.length===1?groups[0]:'Add a part')
   const title=heading.textContent
   heading.setAttribute('role','status')
   const back=keyButton(cap,'back','×','Close source case',closeSheet)
   const indexBox=el(sheet,'div','choices')
   const tabs=el(indexBox,'div','tabs')
   if(groups.length<2){
    indexBox.classList.add('or-single')
    tabs.hidden=true
   }
   sheet.classList.toggle('or-compact',groups.length<2&&sources.length<4)
   sheet.style.setProperty('--rows',max(1,sources.length))
   const list=el(indexBox,'div','tapes')
   const foot=el(sheet,'div','bottom')
   function load(id){closeSheet();notice='';run(()=>deck.load(index,id))}
   if(deck.record)keyButton(foot,'live','● Record live','Record while playing an instrument',()=>{
    closeSheet();run(()=>deck.record(index))
   })
   if(chosen.source)keyButton(foot,'clear','Clear','Remove the source from this track',()=>load(''))
   const prev=keyButton(foot,'prev','‹','Previous page',()=>{page--;refresh()})
   const pages=el(foot,'span')
   const next=keyButton(foot,'next','›','Next page',()=>{page++;refresh()})
   const tabList=groups.map((name,j)=>keyButton(tabs,'tab'+j,name,name,()=>{
    group=j;page=0;refresh()
   }))
   let listening
   function preview(src,b){
    if(b===listening)return deck.stopPreview()
    const end=()=>{
     listening=null
     b.setAttribute('aria-pressed','false')
     b.setAttribute('aria-label','Listen to '+src.name)
     heading.textContent=title
    }
    deck.preview(index,src.id,end).catch(()=>{
     if(!sheet.hidden&&!listening)heading.textContent='Couldn’t play this part.'
    })
    listening=b
    heading.textContent='Listening · '+src.name
    b.setAttribute('aria-pressed','true')
    b.setAttribute('aria-label','Stop preview of '+src.name)
   }
   function refresh(){
    deck.stopPreview()
    heading.textContent=title
    const available=sources.filter(a=>a.group===groups[group])
    const n=max(1,Math.ceil(available.length/4))
    page=clamp(page,0,n-1)
    pages.textContent=(page+1)+'/'+n
    prev.disabled=page===0;next.disabled=page===n-1
    prev.hidden=pages.hidden=next.hidden=n<=1
    tabList.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===group)))
    list.replaceChildren()
    for(const src of available.slice(page*4,(page+1)*4)){
     const row=el(list,'div','row')
     const listen=keyButton(row,'listen',null,'Listen to '+src.name,()=>preview(src,listen))
     listen.setAttribute('aria-pressed','false')
     const b=keyButton(row,'load',null,src.name,()=>load(src.id))
     b.dataset.source=src.id
     b.setAttribute('aria-pressed',String(src.id===chosen.source))
     el(b,'strong',null,src.name)
     let desc=src.detail||''
     if(!desc)desc=[src.seconds?round(src.seconds)+' s':'',src.bpm?src.bpm+' bpm':''].filter(Boolean).join('  ·  ')
     if(desc){
      el(b,'small',null,desc);b.title=src.name+' · '+desc;b.setAttribute('aria-label',b.title)
     }
    }
    if(!available.length)el(list,'div','note',chosen.name)
   }
   refresh()
   back.focus({preventScroll:true})
   drawer={step(n){if(groups.length<2)return;group=(group+groups.length+n)%groups.length;page=0;refresh()}}
  }

  function action(id){
   const q=deck.status()
   if(q.busy||q.recording)return
   api.fx('click',.3)
   pressed=id;lift=performance.now()+135;notice=''
   if(id==='REW'){
    wind=-min(2,q.time*state().speed)
    deck.rewind()
   }
   else if(id==='PLAY')run(()=>deck.play())
   else if(id==='speed'){
    const speed=state().speed===1?.5:1
    deck.set(-1,'speed',speed)
    feedback((speed===1?'Full speed':'Half speed')+'  ·  '+round(state().bpm*speed)+' BPM')
   }
   else if(id==='SAVE MIX'){
    if(!state().tracks.some(t=>t.source&&!t.mute&&t.volume>0)){
     feedback('Add a track and turn it up before saving.',3000);return
    }
    run(()=>deck.print())
   }else if(id==='RECORD'){
    const tracks=state().tracks
    const index=current>=0&&!tracks[current].source?current:tracks.findIndex(t=>!t.source)
    if(index===-1)return feedback(handWords('All four tracks are full. Tap a track name to replace it.'),4200)
    run(()=>deck.record(index))
   }
  }
  function channel(i,field,v){
   if(deck.status().busy)return
   const pan=field==='pan'
   v=clamp(round(v*100)/100,pan?-1:0)
   if(pan&&Math.abs(v)<.045)v=0
   deck.set(i,field,v)
   const label=field==='saturation'?'Tape saturation':('Track 0'+(i+1)+'  ·  '+(pan?'Pan':'Level'))
   feedback(label+'   '+(pan?(v===0?'Center':round(Math.abs(v)*100)+'% '+(v>0?'right':'left')):round(v*100)+'%'),1100)
  }
  function target(id,pane,x,y,w,h,name,fn,field='',i=-1){
   const b=keyButton(controls,id,null,name,()=>{if(!field)fn()})
   const part={id,b,pane,x,y,w,h,name,field,i}
   parts.push(part)
   if(field){
    b.setAttribute('role','slider')
    b.setAttribute('aria-orientation',field==='seek'?'horizontal':'vertical')
    b.setAttribute('aria-valuemin',field==='pan'?'-100':'0')
    b.setAttribute('aria-valuemax',field==='seek'?'32':'100')
    b.style.cursor=field==='seek'?'ew-resize':'ns-resize'
   }
   b.onfocus=()=>{if(i>=0)current=i}
   b.onpointerenter=e=>{if(e.pointerType==='mouse')hover=part}
   b.onpointerleave=()=>{if(hover===part)hover=null}
   if(!field)return
   const value=()=>field==='seek'?deck.status().time:(i>=0?state().tracks[i]:state())[field]
   function change(v){
    if(field==='seek'){
     const q=deck.status()
     if(q.busy||!q.duration)return
     const t=clamp(v,0,q.duration)
     wind=clamp(wind+(t-q.time)*state().speed,-2,2)
     deck.seek(t)
    }
    else channel(i,field,v)
   }
   const dragPos=e=>{
    const r=b.getBoundingClientRect()
    return [(e.clientX-r.left)*w/r.width,(e.clientY-r.top)*h/r.height]
   }
   b.onpointerdown=e=>{
    if(e.button!==0||deck.status().busy)return
    e.preventDefault();b.setPointerCapture(e.pointerId)
    b.focus({preventScroll:true})
    const [x,y]=dragPos(e)
    const v=value(),grab=field==='volume'&&Math.abs(y-(282-part.y+part.h/2-100*v))<17
    drags.set(e.pointerId,{x,y,v,grab,moved:false})
   }
   function drag(e,last=false){
    const d=drags.get(e.pointerId)
    if(!d)return
    const [x,y]=dragPos(e),dx=x-d.x,dy=d.y-y
    if(Math.hypot(dx,dy)>3)d.moved=true
    if(!last&&!d.moved)return
    if(field==='volume')change(d.grab?d.v+dy/100:(282-part.y+h/2-y)/100)
    else if(field==='seek'){
     if(!d.moved)action('PLAY')
     else{
      // Lift the playback head while winding, so a long scrub only
      // starts the monitor graph again once, as the hand lets go.
      if(d.resume===undefined){
       d.resume=deck.status().playing
       if(d.resume)deck.play()
      }
      change(d.v+dx*(deck.status().duration||32)/240)
     }
    }else if(d.moved)change(d.v+(dx+dy)*(field==='pan'?.018:.009))
    else{
     const a=Math.atan2(x-w/2,h/2-y)
     const v=Math.hypot(x-w/2,y-h/2)<7?0:clamp(a/2.32,-1,1)
     change(field==='pan'?v:(v+1)/2)
    }
   }
   function release(e){
    const d=drags.get(e.pointerId)
    drags.delete(e.pointerId)
    if(d?.resume&&!closed&&!document.hidden&&!deck.status().playing)deck.play()
   }
   b.onpointermove=e=>drag(e)
   b.onpointerup=e=>{drag(e,true);release(e)}
   b.onpointercancel=b.onlostpointercapture=release
   b.onwheel=e=>{e.preventDefault();part.nudge(-Math.sign(e.deltaY))}
   part.nudge=n=>change(value()+n*(field==='seek'?4:field==='pan'?.1:.05))
   part.bound=end=>change(end?(field==='seek'?deck.status().duration:1):field==='pan'?-1:0)
  }
  for(const [i,[x,w,id]] of buttons.entries()){
   target(id,0,x,316,w+6,48,['Rewind tape','Play tape','Record live on an empty track','Save mix at the lathe'][i],()=>action(id))
  }
  target('speed',0,53,253,54,64,'Tape speed',()=>action('speed'))
  target('saturation',0,344,253,64,68,'Tape saturation',null,'saturation')
  target('reels',0,194,109,338,192,'Reel position',null,'seek')
  for(let i=0;i<4;i++){
   const x=trackX(i),name='Track '+(i+1)+' · '
   target('source'+i,1,x,73,86,56,name+'choose a source',()=>chooseTrack(i),'',i)
   target('pan'+i,1,x,134,76,64,name+'pan',null,'pan',i)
   target('volume'+i,1,x,233,76,130,name+'level',null,'volume',i)
   target('mute'+i,1,x,321,78,42,name+'mute',()=>{
    if(deck.status().busy)return
    const t=state().tracks[i],mute=!t.mute
    api.fx('click',.42);deck.set(i,'mute',mute)
    feedback((t.name||'Track 0'+(i+1))+'  ·  '+(mute?'Muted':'On'),1250)
   },'',i)
  }
  function resize(){
   const w=host.clientWidth,h=host.clientHeight
   if(!w||!h)return
   still=''
   tall=w<h*.99
   box.classList.toggle('or-stacked',tall)
   const width=tall?W:W*2,height=(tall?H*2:H)+rail
   if(surface.width!==width||surface.height!==height){
    surface.width=width;surface.height=height;previous=0
   }
   const marginX=tall?8:min(w*.07,58),marginY=tall?32:max(7,min(24,h*.029))
   const scale=min((w-marginX*2)/width,(h-marginY*2)/height,2.5)
   box.style.width=width*scale+'px'
   box.style.height=height*scale+'px'
   box.style.top=tall?max(0,55-(h-height*scale)/2)+'px':''
   box.style.setProperty('--unit',scale+'px')
   surface.style.imageRendering=scale*devicePixelRatio<1.05?'auto':'pixelated'
   for(const part of parts){
    const {b,pane,x,y,w,h}=part
    b.style.left=100*(x-w/2+(!tall&&pane?W:0))/width+'%'
    b.style.top=100*(y-h/2+(tall&&pane?H:0))/height+'%'
    b.style.width=100*w/width+'%'
    b.style.height=100*h/height+'%'
   }
  }
  function key(e){
   const k=e.key.toLowerCase()
   if(shown>=0){
    if(k==='escape'){closeSheet();return true}
    if(k==='arrowleft'||k==='arrowright'){drawer.step(k==='arrowleft'?-1:1);return true}
    if(/^[1-4]$/.test(k)){
     const b=sheet.querySelectorAll('[data-action="load"]')[Number(k)-1];b?.click();return true
    }
    return false
   }
   const focus=parts.find(p=>p.b===document.activeElement)
   if(focus?.field){
    if(k.startsWith('arrow')){focus.nudge(k==='arrowleft'||k==='arrowdown'?-1:1);return true}
    if(k==='home'||k==='end'){focus.bound(k==='end');return true}
   }
   if(k==='enter'&&e.target?.tagName==='BUTTON')return false
   if(/^[1-4]$/.test(k)){if(!e.repeat)chooseTrack(Number(k)-1);return true}
   const op={' ':'PLAY',home:'REW',enter:'PLAY',s:'speed',m:'SAVE MIX',r:'RECORD'}[k]
   if(op){if(!e.repeat)action(op);return true}
   if(k==='arrowleft'||k==='arrowright'){
    if(!deck.status().busy)parts.find(p=>p.id==='reels').nudge(k==='arrowleft'?-1:1)
    return true
   }
   if((k==='arrowup'||k==='arrowdown')&&current>=0){
    parts.find(p=>p.id==='volume'+current).nudge(k==='arrowup'?1:-1);return true
   }
   return false
  }
  function legend(q,t){
   if(q.busy||q.recording)return q.message||'Threading the tape…'
   if(shown>=0)return sheet.querySelector('[data-action=listen]')?handWords('Listen on the left. Tap a name to load it.'):'Record a new part or clear this track.'
   if(notice&&t<noticeUntil)return notice
   if(q.error)return typeof q.error==='string'?q.error:q.message||'Check the tape.'
   if(q.message)return q.message
   if(q.master&&!q.dirty)return 'Saved mix is ready at the lathe.'
   if(!state().tracks.some(t=>t.source))return handWords('Press Record to play live or tap + Track to add music.')
   if(hover?.field==='seek')return 'Drag the reels to wind the tape.'
   if(hover?.field==='saturation')return 'Tape saturation  ·  '+round(state().saturation*100)+'%'
   if(hover?.id.startsWith('source')){
    const channel=state().tracks[hover.i]
    return 'Track 0'+(hover.i+1)+'  ·  '+(channel.name||'Choose a tape or record live.')
   }
   return q.playing?'This mix is ready to cut on the lathe beside the reels.':'Press Play to listen. Save Mix keeps a copy at the lathe.'
  }
  function aria(b,name,value){
   if(b.getAttribute(name)!==String(value))b.setAttribute(name,String(value))
  }
  function draw(time){
   raf=requestAnimationFrame(draw)
   if(previous&&time-previous<30||document.hidden)return
   const dt=min(.09,(time-previous)/1000);previous=time
   const q=deck.status(),st=state()
   if(time>=lift)pressed=''
   const message=legend(q,time)
   const fraction=q.duration?clamp(q.time/q.duration):0
   // Stop rasterizing metal and lettering after the transport settles.
   if(!q.playing&&!q.busy&&Math.abs(progress-fraction)<.0001&&Math.abs(wind)<.0001&&
      max(...meters,...vu)<.0001){
    const frame=[message,q.error,q.time,q.duration,pressed,shown,hover?.id,st.bpm,st.speed,st.saturation,
     ...st.tracks.flatMap(t=>[t.name,t.source,t.mute,t.pan,t.volume])].join('|')
    if(still===frame)return
    still=frame
   }else still=''
   g.drawImage(left,0,0)
   // The reel pack follows the counter with a little inertia. A scrub
   // winds both hubs, even with the transport stopped.
   progress+=(fraction-progress)*(1-Math.exp(-dt*12))
   const scrub=wind*(1-Math.exp(-dt*10))
   wind-=scrub
   const travel=(q.playing?dt*st.speed:0)+scrub
   if(refined&&!s.calm)roller-=travel*198/12
   for(const i of [0,1]){
    if(!s.calm)angles[i]-=travel*198/Math.sqrt(1000+4600*(i?progress:1-progress))
    reel(g,i?283:105,90,i?1:-1,progress,angles[i],s.calm,refined)
    const target=clamp(q.levels[i]||0)
    vu[i]+=(target-vu[i])*(1-Math.exp(-dt*(target>vu[i]?21:6)))
    needle(g,i?250:138,vu[i])
   }
   head(g,q.time||0,q.playing,s.calm?0:refined?roller:angles[0]+angles[1],refined)
   transport(g,q,st,pressed)
   g.save();g.translate(tall?0:W,tall?H:0);g.drawImage(right,0,0)
   label(g,round(st.bpm*st.speed)+' BPM',305,24,11,paper,90)
   lamp(g,350,24,q.playing)
   for(let i=0;i<4;i++){
    meters[i]=max(q.meters[i]||0,meters[i]-dt*1.75)
    strip(g,i,st.tracks[i],meters[i],shown===i||hover?.id==='source'+i,refined)
   }
   g.restore()
   display(g,surface.width,message,!!q.error)
   if(!q.busy)aria(box,'aria-label',message)
   for(const {id,b,i,field,name} of parts){
    if(field){
     const value=field==='seek'?q.time:(i<0?st:st.tracks[i])[field]
     if(field==='seek')aria(b,'aria-valuemax',Math.ceil(q.duration))
     aria(b,'aria-valuenow',round(value*(field==='seek'?1:100)))
    }else if(id.startsWith('mute'))aria(b,'aria-pressed',st.tracks[i].mute)
    else if(id==='PLAY')aria(b,'aria-pressed',q.playing)
   const title=id==='PLAY'?q.playing?'Pause tape':'Play tape':id==='speed'?'Tape speed · '+(st.speed===1?'Full':'Half'):
     id.startsWith('source')?name+(st.tracks[i].source?' · '+st.tracks[i].name:''):name
    aria(b,'aria-label',title)
   }
  }
  const watch=new ResizeObserver(resize)
  const inputs=new MutationObserver(()=>{root.inert=!!host.querySelector('.reel-input')})
  inputs.observe(host,{childList:true})
  watch.observe(host);resize();draw(performance.now())
  return {key,destroy(){
   closed=true;cancelAnimationFrame(raf);watch.disconnect();inputs.disconnect();root.remove()
  }}
 }
 return {open}
})()
