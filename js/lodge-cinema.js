/* Sundown's rec hall. Keep the screen aperture, room lamps and
   the hanging photographs on their original registration marks. */
window.LodgeCinema=(()=>{
 'use strict'
 const {min,max,round,floor,sin,cos,PI,abs}=Math
 const {pens,shape}=SceneRaster
 const ink='#21131b',brass='#d88b45',gold='#ffdb8b',tint='#7f432c'
 // A shutter projects two long, broken fans over the oak. The sun and
 // the reflected screen can dim independently of the veneer.
 let sunlight
 function boards(g){
  const {box,dot,line,noise,oval}=pens(g)
  const c=document.createElement('canvas');c.width=1280;c.height=254
  sunlight=c
  const b=pens(c.getContext('2d'))
  // The feet of the piano and its bench, kept from the painting before the
  // new boards go down over them.
  const feet=[[965,476,19],[1035,482,11],[1160,482,11],[1219,476,18]].map(([x,end,w])=>{
   const cel=document.createElement('canvas');cel.width=w;cel.height=end-466
   cel.getContext('2d').drawImage(g.canvas,x,466,w,end-466,0,0,w,end-466)
   return [cel,x,end,w]
  })
  const planks=['#914324','#a14c28','#974b2b','#a55127','#894025','#9f4d29']
  for(let j=0,y=466;y<720;j++){
   const h=round(10+j*.79)
   let x=-round(192*noise(j))
   while(x<1280){
    const w=round((244+noise(x+j)*238)*(h/17))
    const k=round(noise(x-y)*5)
    box(x,y,w,h,planks[k])
    const dx=round((x-640)*h/970)
    for(let i=0;i<w/12;i++){
     const u=x+round(noise(i+x)*w),v=y+round(noise(y+i)*(h-2))
     dot(u,v,i%3?'#5322294d':'#f8a05754',8+noise(x+y+i)*41)
     if(!(i%6))dot(u+12,v+1,'#f8ad7042',noise(x+i)*14)
    }
    line(x,y,x+dx,y+h,'#5e2622');line(x+1,y,x+dx+1,y+h,'#d47e45')
    dot(x+dx+5,y+h-4,ink,2);dot(x+dx+5,y+h-5,'#db8f53',2)
    x+=w
   }
   dot(0,y,'#552126',1280);dot(0,y+1,'#ef8f5273',1280)
   y+=h
  }
  // Break the reflection at every seam and keep the brightest portion
  // under the two lamps. A strip of cool silver below the blind.
  const shade=g.createLinearGradient(0,466,0,720)
  shade.addColorStop(0,'#2d121fc9');shade.addColorStop(.22,'#e6550b0e')
  shade.addColorStop(.65,'#61244b14');shade.addColorStop(1,'#3b1b2b8c')
  box(0,466,1280,254,shade)
  for(let i=0;i<256;i++){
   const y=466+i
   for(const [cx,c,w] of [[170,'#ffd875',66],[1097,'#ffd875',58],[1236,'#ffae3e',37],[648,'#bdd7ee',304]]){
    const v=noise(i+cx),u=cx+(v-.56)*24
    const ww=(.4+v*.8)*w*(1-.0011*i)
    dot(u-ww,y,c+'15',ww*2);dot(u-ww*.5,y,c+'12',ww)
    if(i%6&&cx!==648)dot(u-ww*.22,y,c+'40',ww*.41)
   }
   for(const [start,end,depth,d] of [[226,247,99,2.81],[261,285,105,2.74],[292,328,117,2.71],[373,382,71,2.61],[823,850,107,1.36],[863,874,89,1.43],[906,955,86,1.47]]){
    if(i>depth)continue
    const w=end-start,t=start-i*d,h=noise(start+i)
    b.dot(t,i,'#ff8a2775',w)
    b.dot(t+h*3,i,i%5?'#ffdf7176':'#ffdf714b',w-h*4)
    if(h>.5)b.dot(t+4,i,'#ffffc06d',w/3)
    if(i%3)b.dot(t-11,i,'#ffaf2f4d',w+26)
   }
  }
  // The take-up reel crosses the rightmost strip of sun. Punch its
  // silhouette out of this floor-only layer before the projection.
  const sunlightInk=c.getContext('2d')
  sunlightInk.globalCompositeOperation='destination-out'
  for(const [x,y,r] of spindles)b.oval(x,y-466,r+1,r+1,ink)
  for(const [cel,x,end,w] of feet){
   oval(x+(w>>1),end,17,4,'#2e122294')
   g.drawImage(cel,x,466);dot(x,end,ink,w)
  }
 }
 function paddles(g){
  const {box,dot,line,oval}=pens(g)
  box(302,197,78,10,ink);box(304,198,74,7,'#72351f');dot(304,198,'#df8339',74)
  for(const x of [307,375]){dot(x,202,ink,3);dot(x,201,'#ffd075',3)}
  for(const [x,base,stripe] of [[321,'#ad431e','#fdba31'],[362,'#e7631b','#184453']]){
   const p=shape(g)(x,189)
   box(x-5,194,10,125,ink);box(x-3,199,6,117,'#a9522a');box(x-1,201,3,111,'#ffa546')
   box(x+1,199,1,119,'#ffcd64')
   oval(x,196,12,7,ink);oval(x,196,10,5,'#db7d33');dot(x-6,192,gold,14)
   box(x-5,195,10,4,'#512722');dot(x-5,199,gold,9)
   box(x-3,201,4,95,'#d38036');box(x-1,201,2,94,'#ffb747')
   dot(x-3,209,'#61301e',6);dot(x-3,211,'#ffda78',6)
   dot(x-3,285,'#c87d3a',6);dot(x-3,289,'#ba6b33',6)
   for(const a of [-9,6]){
    box(x+a,199,4,9,ink);box(x+a+1,199,2,7,'#bc833c');dot(x+a+1,199,gold,2)
   }
   p(ink,-4,94,4,94,17,136,18,160,18,208,14,224,7,228,-8,228,-15,222,-18,214,-18,143)
   p('#d47634',-3,98,3,98,15,136,16,161,16,208,11,222,6,226,-7,226,-14,219,-16,209,-16,144)
   p('#f79b41',-3,100,3,100,13,140,13,202,-11,205,-12,139)
   p(base,-16,163,16,149,16,210,12,222,6,226,-7,226,-14,219,-16,209)
   p(stripe,-16,176,16,162,16,176,-16,190)
   p('#59211654',-14,153,-3,99,0,225,-8,225,-15,214)
   p('#ffe18a',2,105,15,140,15,211,13,216,13,142)
   for(const a of [-7,-2,6,10]){
    line(x+a,319+abs(a),x+a,388,'#67231b55')
    line(x+a+1,333,x+a+1,388,'#ffca6b56')
    box(x+a,399+abs(a),2,5,'#eda153')
   }
   for(let j=0;j<8;j++){
    const w=2+j%3,a=x+(j*7)%21-10,b=393+j*2
    dot(a,b,j%3?'#71351f':'#ffca7e',w);dot(a,b+1,'#e78742',w)
   }
   dot(x-4,411,'#ffc475',7)
  }
 }
 function keyboard(g){
  const {box,dot}=pens(g)
  // Fifty-two naturals. The ebony keys stop short of the lip.
  box(982,356,245,23,ink);box(989,357,230,2,'#be3820')
  const key=i=>round(990+4.36*i)
  for(let i=0;i<52;i++){
   const x=key(i),w=key(i+1)-x-1
   box(x,360,w,14,'#c48950')
   box(x,361,w,9,i%4?'#ffe9b6':'#ffdb9f');dot(x,369,'#fffad5',w)
  }
  for(let i=0;i<51;i++)if([0,2,3,5,6].includes(i%7)){
   const x=key(i+1)-2
   box(x,359,3,8,'#22121a');dot(x,364,'#785343',2)
  }
  box(980,375,248,3,'#83391b');dot(981,375,'#d57935',246)
  for(const x of [981,1219]){
   box(x,358,8,15,'#663021');box(x,358,6,6,'#ac521f');dot(x,358,brass,8)
  }
 }
 function screen(g){
  const {box,dot,oval,noise}=pens(g)
  box(413,112,473,283,ink)
  const tone=g.createLinearGradient(419,115,880,392)
  for(const [k,c] of [[0,'#b58a71'],[.12,'#e2b591'],[.35,'#f0cfa7'],[.66,'#f7d8b1'],[.87,'#eac19e'],[1,'#bb9074']])tone.addColorStop(k,c)
  box(418,114,463,277,tone)
  // The weave of the cloth, in short level threads.
  for(let y=120;y<390;y++)for(let x=418+floor(noise(y)*13),i=0;x<881;i++){
   const n=noise(x*3+y*17),w=min(3+floor(noise(i+y*5)*12),881-x)
   if(n<.3)dot(x,y,'#b9805f24',w);else if(n>.72)dot(x,y,'#fff6dc30',w)
   x+=w+floor(n*9)
  }
  box(418,114,463,6,'#57272e36');dot(418,390,'#fff0ca',463)
  for(const y of [97,394]){
   const h=y===97?17:10
   box(404,y,489,h,'#211519');box(404,y+1,489,h-4,'#453236');dot(404,y+3,'#9c6a40',489)
   dot(435,y+2,'#e0af67',157);dot(623,y+2,'#e0af67',222)
   for(const x of [404,887]){
    box(x,y-2,7,h+4,ink);box(x+1,y-1,4,h+1,'#80452c');dot(x+1,y+2,gold,4)
   }
  }
  box(642,401,14,14,ink);box(644,401,10,12,'#8b3824')
  oval(649,416,6,6,ink);oval(649,416,5,5,brass);oval(649,416,3,3,'#532522');dot(647,419,gold,4)
 }
 function knob(g,x,y,r){
  const {oval,dot}=pens(g)
  oval(x,y+1,r+2,r+2,ink);oval(x,y,r,r,tint);oval(x,y,r-1,r-1,brass)
  oval(x-1,y-1,r-2,r-2,'#edb868');dot(x-r+2,y-3,gold,r+1)
  dot(x-1,y,'#774024',4)
 }
 // The two spindle centres are also used by the walk-behind mask.
 const spindles=[[559,548,61,1.54],[680,560,39,2.39]]
 function machine(g){
  const {box,dot,line,oval,noise}=pens(g),p=shape(g)(0,0)
  p(ink,461,720,461,708,477,678,754,678,772,707,772,720)
  p('#96502b',465,706,479,680,753,680,768,706)
  box(462,708,309,12,'#72351e');dot(464,708,brass,305)
  for(let j=0;j<30;j++){
   const x=480+noise(j)*215,y=681+noise(j+72)*23
   dot(x,y,j%3?'#e9893c':'#5f2623',8+noise(j*5)*46)
  }
  dot(468,696,ink,292);dot(468,697,'#ed8a41',292)
  dot(465,705,gold,301)
  oval(620,694,109,11,'#3210159c')
  // Feed arm, take-up arm and the film passing down behind the gate.
  for(const [x,y,r] of spindles){
   line(x-5,y,x===559?554:669,610,ink,12)
   line(x-1,y,x===559?558:673,610,'#1d4641',6)
   line(x+3,y,x===559?562:677,610,'#759275')
   oval(x,y,r+1,r+1,ink);oval(x,y,r,r,'#865334');oval(x,y,r-1,r-1,'#52312b')
   for(let i=r-7;i>8;i-=3){
    oval(x,y,i,i,'#241522');oval(x,y,i-1,i-1,i%2?'#4b2c23':'#603828')
   }
  }
  line(619,548,622,609,ink,3);line(641,560,630,607,ink,3)
  line(619,548,622,609,'#c19263');line(641,560,630,607,'#c19263')
  // A knurled focusing ring, spring-loaded gate, four feet and two
  // cables disappearing over the table lip.
  for(const x of [545,679]){
   box(x,692,15,11,ink);dot(x+2,700,'#8a5a3d',11)
  }
  box(526,625,21,30,ink);box(529,627,5,25,'#69503c');box(529,629,5,5,brass)
  box(674,617,64,36,ink);box(676,620,59,29,'#734335')
  for(const [x,w] of [[690,10],[701,6],[710,3],[714,3],[718,3],[722,9],[732,4]]){
   box(x,615,w,41,ink);box(x+1,617,w-1,34,'#80513a')
   box(x+1,620,w-1,15,'#c48859');box(x+1,623,w-1,4,gold);dot(x+1,642,'#bc7b40',w-1)
  }
  box(597,583,59,23,ink);box(602,585,49,19,'#446259');dot(602,585,brass,49)
  box(608,590,37,15,ink);box(612,593,28,9,'#9c502c')
  box(609,595,36,9,ink)
  p(ink,535,686,535,610,545,599,680,599,690,608,694,686)
  p('#254841',538,683,538,611,548,602,678,602,688,610,689,683)
  p('#37665c',541,674,541,613,549,605,660,605,669,611,669,674)
  p('#42786a',542,663,542,614,551,607,603,607,573,661)
  line(540,614,549,604,brass,2);dot(549,604,gold,108);dot(549,605,brass,120)
  box(673,610,2,67,ink);box(675,612,1,61,'#86a57b')
  for(let i=0;i<10;i++)dot(642+i*2,651+cos(i*.63)*4,'#e8b776')
  box(530,679,171,17,ink);box(533,681,165,10,'#31514b');dot(533,681,brass,165);dot(546,681,gold,92)
  const finish=g.createLinearGradient(0,605,0,679)
  finish.addColorStop(0,'#f9da8253');finish.addColorStop(.36,'#2977651a');finish.addColorStop(1,'#09263290')
  box(543,609,141,69,finish)
  box(681,611,5,61,'#153439');dot(680,610,'#d8b76e',5)
  box(551,617,69,49,'#16323b');dot(551,666,'#94a978',69)
  for(let i=0;i<6;i++){
   const y=620+i*7
   box(554,y,62,4,ink);dot(554,y+4,'#658471',62);dot(554,y+5,'#b5ae7b',37)
  }
  for(const [y,r] of [[618,6],[638,5],[661,9]])knob(g,651,y,r)
  for(const [x,y] of [[541,674],[667,675],[551,610],[667,611],[548,686],[685,686]]){
   oval(x,y,2,2,ink);dot(x-1,y-1,'#d4b574',3)
  }
  for(let i=0;i<23;i++){
   const x=543+round(noise(i)*121)
   box(x,i%3?677:606,1+4*noise(i+3),1+noise(i)*2,i%3?'#9d5a35':'#d49a57')
  }
  for(const [x,s] of [[535,-1],[693,1]]){
   for(const [d,c] of [[0,ink],[2,'#644133'],[4,ink]]){
    line(x+d,666,x+11*s+d,676,c,3)
    line(x+11*s+d,676,x+19*s+d,708,c,3)
    line(x+19*s+d,708,x+19*s+d,720,c,3)
   }
  }
 }
 // Keep each axle fixed. Only the six spokes turn. The reel catches
 // the same pair of light patches at the top and the right each turn.
 function wheels(g,time){
  const {oval,dot}=pens(g)
  for(const [x,y,r,speed] of spindles){
   const rim=g.createLinearGradient(x-r,y-r,x+r,y+r)
   for(const [z,k] of [[0,'#995430'],[.22,'#ffe8b7'],[.39,'#b77c52'],[.58,'#c99c6b'],[.74,'#ebc48e'],[1,'#965630']])rim.addColorStop(z,k)
   const spoke=shape(g)(x,y)
   for(let i=0;i<6;i++){
    const a=time*speed+PI*i/3
    for(const [pad,k] of [[1,ink],[0,rim]]){
     const vertices=[]
     for(const [u,v] of [[.14,-.21],[.53,-.10],[.72,-.095],[.87,-.18],[.92,.18],[.71,.095],[.5,.10],[.14,.21]]){
      const h=r*v+Math.sign(v)*pad
      vertices.push(r*u*cos(a)-h*sin(a),r*u*sin(a)+h*cos(a))
     }
     spoke(k,...vertices)
    }
   }
   for(let j=-r;j<=r;j++){
    const half=round(Math.sqrt(r*r-j*j))
    const w=half-round(Math.sqrt(max(0,(r-6)**2-j*j)))
    if(!w)continue
    dot(x-half,y+j,rim,w);dot(x+half-w,y+j,rim,w)
    dot(x-half+w,y+j,ink);dot(x+half-w-1,y+j,ink)
   }
   oval(x,y,round(r*.25),round(r*.25),ink)
   oval(x,y,round(r*.25)-1,round(r*.25)-1,rim)
   knob(g,x,y,r===61?6:4)
   for(let i=0;i<3;i++){
    const a=i*PI*2/3+time*speed
    const u=round(x+r*.19*cos(a)),v=round(y+r*.19*sin(a))
    oval(u,v,1,1,ink);dot(u,v-1,gold)
   }
  }
 }
 // The painting has bars of sun on the wall round the door. For rain and
 // evening, lay the shaded grain of the same planks over them. The grooves
 // are darker than the bars and stay as they are.
 let wall
 const bars=[[4,106,136,72,[4,76,136,28]],[158,187,46,86,[160,290,22,140]],[220,392,86,61,[160,290,22,140]],
  [60,178,52,14,[112,178,40,14]],[222,453,92,13,[330,453,92,13]]]
 function unlit(g){
  const read=(x,y,w,h)=>g.getImageData(x,y,w,h)
  const bright=(d,i)=>d[i]*.5+d[i+1]*.4+d[i+2]*.1
  const level=({data:d},k)=>{
   const all=[]
   for(let i=0;i<d.length;i+=4)all.push(bright(d,i))
   return all.sort((a,b)=>a-b)[floor(all.length*k)]
  }
  const c=document.createElement('canvas');c.width=320;c.height=470
  const to=c.getContext('2d')
  try{
   for(const [x,y,w,h,[u,v,rw,rh]] of bars){
    const at=read(x,y,w,h),from=read(u,v,rw,rh),d=at.data,r=from.data
    const base=level(at,.36),typical=level(from,.5)
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
     const p=(j*w+i)*4
     if(bright(d,p)<base*1.13){d[p+3]=0;continue}
     // Fold the short sample back on itself so its ends never show.
     const row=j%(2*rh),q=((row<rh?row:2*rh-1-row)*rw+i%rw)*4,b=bright(r,q)
     const plain=b>typical*.85&&b<typical*1.15,scale=base/(plain?typical:b)
     for(let n=0;n<3;n++)d[p+n]=r[q+n]*scale
    }
    to.putImageData(at,x,y)
   }
  }catch(e){
   if(e.name!=='SecurityError')throw e
  }
  return c
 }
 let still
 function paint(g){
  wall=unlit(g)
  boards(g);paddles(g);screen(g);keyboard(g);machine(g)
  if(!still){
   still=document.createElement('canvas')
   still.width=226;still.height=128
   const wheel=still.getContext('2d')
   wheel.translate(-496,-484);wheels(wheel,0)
  }
 }
 // The piano travels with the projection soundtrack. Catch the
 // released key on a centisecond score, never on wall-clock time.
 const pressed=new Map()
 function strike(note,len,at){
  pressed.set(note,at+min(.41,len*.01))
 }
 function run(g,s,on,age,darkness){
  g.save();g.resetTransform()
  g.imageSmoothingEnabled=false
  const day=on?0:(1-darkness)*(1-.92*s.rain)
  if(day){g.globalAlpha=day;g.drawImage(sunlight,0,466)}
  if(wall&&day<1){g.globalAlpha=1-day;g.drawImage(wall,0,0)}
  g.globalAlpha=1
  if(on&&!s.calm)wheels(g,age)
  else g.drawImage(still,496,484)
  if(on){
   const {box,dot}=pens(g)
   for(const [n,until] of pressed){
    if(age>=until){pressed.delete(n);continue}
    if(s.calm)continue
    // Count naturals from A0. Keep a thin reflected amber edge on
    // the depressed ivory, below the stationary row of ebony keys.
    const octave=Math.floor(n/12)
    const white=[0,null,1,null,2,3,null,4,null,5,null,6][n%12]
    const ix=(octave-2)*7+2+white
    if(white==null||ix<0||ix>=52)continue
    const x=round(990+ix*4.36)
    box(x,366,4,6,'#c37636');dot(x,372,'#ffe984',4)
   }
   box(737,620,3,31,'#ffe4a8')
   box(730,622,5,28,'#f5ab53')
   dot(612,592,'#ffd355',28)
   box(631,614,4,5,'#ff770a');dot(631,614,'#fff08e',4)
  }else pressed.clear()
  g.restore()
 }
 RoomArt.add('lodge',{paint})
 return {run,strike}
})()
