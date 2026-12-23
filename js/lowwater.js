/* Intake No. 4. The old capped staircase is on the west side of the pier.
   Draw its wet masonry into the lake plate so that the very same water,
   moonlight, clouds and sunrise pass over it as over the rest of the bank. */
window.LowWater=(()=>{
 'use strict'
 const {abs,sin,cos,PI,atan2,floor,round,max,min,hypot}=Math,tau=2*PI
 const low=s=>!!window.ValleyDay?.low(s)
 const dry=s=>low(s)||!!s.discover.sluiceOpen
 const variant=s=>[+low(s),+!!s.discover.sluiceOpen,+!!s.discover.westOpen].join('')
 const clamp=(n,a=0,b=1)=>min(b,max(a,n))
 const smooth=n=>{n=clamp(n);return n*n*(3-2*n)}
 const noise=n=>abs(7518.21*sin(n*3.7947+.047))%1
 const tile=(w,h)=>{let c=document.createElement('canvas');c.width=w;c.height=h;return c}
 const R=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 function box(g,x,y,w,h,r,c){g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
 function shape(g,a,c,w=0){
  g.beginPath();g.moveTo(a[0],a[1])
  for(let i=2;i<a.length;i+=2)g.lineTo(a[i],a[i+1])
  if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}
  else{g.closePath();g.fillStyle=c;g.fill()}
 }
 function oval(g,x,y,a,b,c,w=0){
  g.beginPath();g.ellipse(x,y,a,b,0,0,tau)
  if(!w){g.fillStyle=c;g.fill()}
  else{g.lineWidth=w;g.strokeStyle=c;g.stroke()}
 }
 function fade(g,x,y,w,h,...colors){
  let grad=g.createLinearGradient(x,y,x+w,y+h)
  colors.forEach((c,i)=>grad.addColorStop(i/(colors.length-1),c))
  return grad
 }
 function glow(g,x,y,r,c){
  const f=g.createRadialGradient(x,y,0,x,y,r)
  f.addColorStop(0,c);f.addColorStop(1,c.slice(0,7)+'00')
  R(g,x-r,y-r,r*2,r*2,f)
 }
 // This beach banks more steeply on the boathouse side. Move the foam
 // and caustics with the contour. Keep the footings of the pier fixed.
 function recede(x,s){
  if(!low(s))return 0
  return x<240?(42+3*sin(x*.034))*smooth((240-x)/8):
   (10.5+1.8*sin(x*.046))*smooth((x-346)/63)
 }
 function sand(g,s){
  const start=328,end=612
  const frame=g.getImageData(0,start,1280,end-start),a=frame.data,raw=a.slice()
  for(let i=0;i<1280;i++){
   const x=i*.75,d=recede(x,s)*4/3
   if(!d)continue
   const lip=(x>692?379-(x-692)*.092:379+4*sin(x/44))*4/3
   for(let j=0;j<end-start;j++){
    let v=j+start
    if(v>=lip+30)break
    const y=v*.75,edge=239.3-(y-275)*.099
    if(x>216&&x<240&&(x>=edge||y>=348&&x>=218))continue
    // Blend the exposed beach into the dry bank instead of vertically
    // stretching its shallow, almost horizontal seams. Reflect a few
    // pixels of water under the boardwalk to preserve the post.
    const western=x<240
    const source=round(v+d*smooth(j/91)*(western?1:clamp((lip+28-v)/(d+28))))
    const sx=western&&x>214?round((214-(x-214)*.82)*4/3):i
    const k=4*(j*1280+i),p=4*((source-start)*1280+sx)
    const wet=smooth((v-lip+d+1)/9)*smooth((lip+14-v)/18)*smooth(d/9)
    const a1=western?smooth((v-lip-3)/24):0
    const shade=western?.48*smooth((x-edge+10)/8)*smooth(j/64):0
    // The reflected sky makes the wet strip at the crest of the wave darker and cooler.
    a[k]=raw[p]*(1-.19*wet)*(1-shade)*(1-a1)+raw[k]*a1
    a[k+1]=raw[p+1]*(1-.095*wet)*(1-.8*shade)*(1-a1)+raw[k+1]*a1
    a[k+2]=(raw[p+2]+9*wet)*(1-.4*shade)*(1-a1)+raw[k+2]*a1
   }
  }
  g.putImageData(frame,0,start)
 }
 // Chips, gravel, lichen and seams. Seeded in local coordinates, not time.
 function fleck(g,x,y,w,h,n,colors,k=0,scale=1){
  for(let i=k;i<k+n;i++){
   const v=noise(i+3841)
   R(g,x+w*noise(i+25),y+h*noise(i+910),scale*(.7+v*v*2),scale*(.55+noise(i+452)),colors[i%colors.length])
  }
 }
 const mineral=['#2b1a3063','#ffd98c66','#fdf8b88b','#3e253862','#321c2843','#52281549']
 function footing(g,x,y,w,h,i){
  const z=2+noise(i)*4
  const top=['#bea576','#a99077','#beb197','#cfaa7a','#887d67'][i%5],ink='#402e32'
  shape(g,[x,y+1,x+w,y+1,x+w,y+h+z-1,x+2,y+h+z,x,y+h+z-2],fade(g,x,y+h-1,0,z+1,'#866244','#583d35','#3e2e2d'))
  shape(g,[x,y+1,x+1,y,x+w-1,y,x+w,y+2,x+w-1,y+h-1,x+1,y+h],top)
  shape(g,[x,y+2,x+2,y,x+w-1,y,x+w,y+1],'#ffeab1',1.1)
  fleck(g,x+1,y+1,w-3,h-1,floor(.48*w*h),mineral,115*i)
  shape(g,[x,y+1,x,y+h+z-1,x+1,y+h+z,x+w,y+h+z-1],ink,.83)
  if(i%3===1)shape(g,[x+4,y,x+7,y+2,x+6,y+3,x+9,y+h+1],'#513c3ba6',.85)
 }
 function remains(g){
  // Only two courses of the old flood wall remain above the mud.
  shape(g,[-5,343,42,331,88,336,133,328,221,358,205,389,115,392,85,363,21,365,-5,353],'#44253947')
  for(const [i,[x,y,w,h]] of [[-5,334,22,9],[15,336,14,8],[42,339,13,6],[60,334,18,9],[78,334,25,9],[102,334,25,9],[65,328,18,7],[84,328,15,8],[123,332,19,8]].entries()){
   footing(g,x,y,w,h,i)
   fleck(g,x,y+h+1,w-2,4,w,['#5c600f85','#b4b739ad','#384d1fda'],w*i)
  }
  fleck(g,3,350,109,23,158,mineral,145)
  for(let i=0;i<121;i++){
   const x=floor(2+111*noise(i+300)),y=floor(342+noise(i+409)**1.93*29),r=.48+noise(i+86)**3*3.6
   if(y<349&&x>65)continue
   oval(g,x-1.5,y+.8,r*1.4,r*.55,'#311c3cb6')
   oval(g,x,y,r,r*.62,['#837263','#9c7353','#856459','#b7a483','#69675c'][i%5])
   R(g,x,y-r*.57,r,.76,'#ffe895da')
  }
 }
 function iron(g,s){
  const open=s.discover.sluiceOpen
  // This is a lifting gate. The new boundary of the water is the outer
  // edge of the same three panels that were flush with the step at low pool.
  const top=open?298:319
  shape(g,[122,top,216,top,220,370,117,370],'#281e2b')
  R(g,124,top,91,31,fade(g,0,top,0,31,'#b38348','#507473','#457175','#1f404a','#1c1f2b'))
  if(open){
   for(let i=0;i<14;i++){
    const x=125+i*6.4
    R(g,x,top+3,2,24,'#142c37ad')
    R(g,x+2,top+3,1,24,'#9ec5ae95')
    R(g,x+1,top+6,1.5,noise(i)*15,'#86352498')
   }
   fleck(g,125,top+6,85,19,200,['#54684c73','#1e3e3965','#e5cc9370','#90452980'])
  }
  for(let i=0;i<4;i++){
   const x=121+i*30.9
   R(g,x,top-1,5,31,'#382c32');R(g,x+1,top,2.4,28,'#9d734d')
  }
  box(g,120,top-2,99,5,1,'#32232a')
  R(g,122,top-1,95,2.6,'#a96438')
  R(g,122,top-1,94,1.1,'#ffdc84')
  for(let i=0;i<12;i++)R(g,125+i*8,top+1,2,.82,'#694134')
 }
 function terrace(g,s){
  const open=s.discover.sluiceOpen
  shape(g,[126,325,215,325,223,376,205,385,128,387,101,373,111,343],'#26203066')
  shape(g,[115,372,218,372,216,383,199,384,193,388,133,389,113,383],'#311e2d8f')
  shape(g,[119,321,219,321,223,374,115,374],'#271e27')
  iron(g,s)
  for(let i=0;i<5;i++)footing(g,119+i*20,323,20,9,i+2)
  for(let i=0;i<4;i++){
   footing(g,119-i,332+10*i,22,10,i+1)
   footing(g,198+i,332+10*i,21,10,i+2)
  }
  for(let i=0;i<5;i++)footing(g,115+i*21,369,21,8,i+5)
  if(open){
   for(const x of [120,214]){
    const k=x<165?-1:1
    shape(g,[x-4,299,x+1,301,x+5*k+2,368,x+6*k-5,370],'#271e27')
    shape(g,[x-4,300,x,301,x+5*k+1,368,x+6*k-3,369],'#814229')
    shape(g,[x-1,299,x+5*k+1,368],'#d89c52',1.4)
    for(let j=0;j<4;j++)R(g,x-4+j*k,303+j*19,6,2,'#463039')
   }
  }
  for(let j=0;j<4;j++)fleck(g,120+j*26,366,15,8,30,['#636c20a5','#484f13a8','#acbd4499','#2d392993'],j*50)
  // Iron coaming and brass gasket about the horizontal lid.
  box(g,134,329,71,42,3,'#37252a')
  box(g,135,329,69,40,3,'#926345')
  box(g,137,331,65,39,2,'#38212a')
  if(s.discover.westOpen||open){
   // Descending stairs darken into the cut. Reflected amber sits on
   // the front edge of each wet tread instead of lighting the whole box.
   box(g,138,332,63,35,2,'#24161d')
   for(let i=0;i<6;i++){
    const x=140-i*.44,y=342+4.3*i
    R(g,x,y,59+i,.65+i*.34,fade(g,x,y,53,0,'#513326','#eba55c','#77513a'))
    R(g,x+3,y,55,.7,'#fcc071')
    R(g,x,y+2,58,.85,'#120f18')
    R(g,x,y,57,4.5,'#180f1c'+['c8','ab','91','68','46','20'][i])
   }
   fleck(g,145,342,51,21,81,['#fead6929','#170e1d85','#190e2390'],5)
   shape(g,[139,332,146,336,146,348,142,357,139,360],'#69422e')
   shape(g,[201,332,194,336,194,348,198,357,201,360],'#493033')
   for(let i=0;i<4;i++){
    R(g,139,334+i*5,5,.8,'#251317')
    R(g,195,334+i*5,5,.8,'#251317')
   }
   for(const x of [144,196]){
    shape(g,[x,358,x,334,x+(x>165?3:-3),353,x+(x>165?3:-3),375],'#27181e',2.7)
    shape(g,[x,354,x,334,x+(x>165?3:-3),353,x+(x>165?3:-3),373],'#cf8237',1.4)
   }
   glow(g,174,346,19,'#ff8c253b')
   for(let i=0;i<6;i++){
    const y=342+4.3*i
    fleck(g,147,y,46,1.8,14,['#77401a99','#61341ad0','#fbe29785','#21152299'],i*801,.7)
   }
  }else{
   box(g,138,331,63,36,2,fade(g,142,331,51,35,'#8cb6a2','#3e7873','#275057','#639085','#326462'))
   for(let j=0;j<12;j++)R(g,141+5*j,332,2,33,'#09253242')
   fleck(g,139,332,59,32,431,['#0e2e3764','#5e403477','#e8deae6e','#49806660'])
   oval(g,170,353,21,11,'#14203291')
   oval(g,170,349,20,11,'#29212a')
   oval(g,170,348,19,10,'#b58654')
   oval(g,170,348,17.6,9.4,'#355453')
   R(g,169,341,3,10,'#121c27')
   for(let i=0;i<6;i++){
    const a=i*PI/3
    shape(g,[170,344,170+13*cos(a),344+7*sin(a)],'#642626',2.6)
    shape(g,[170,343,170+13*cos(a),343+7*sin(a)],'#e35823',1.3)
   }
   oval(g,170,344,13,7,'#351924',4.4)
   oval(g,170,343,13,7,'#bb3321',2.9)
   oval(g,170,342.4,13,7,'#ff8950',1)
   oval(g,170,344,3.6,2.6,'#372028')
   oval(g,170,343,2.35,1.65,'#ffce67')
   for(let i=0;i<15;i++){
    const a=PI*i*.461
    R(g,170+13*cos(a),343+7*sin(a),1,1,i%2?'#81271acd':'#ffd58da6')
   }
   oval(g,192,342,2.7,2.2,'#ffbf63',1.3)
   R(g,191,344,2,6,'#be752d')
   R(g,151,359,37,4,'#49302f');R(g,152,359,35,3,'#dda968')
   for(let i=0;i<10;i++)R(g,157+i*2.48,360,1+noise(i),1,'#502e23')
  }
  for(const x of [135,202]){
   for(let j=0;j<5;j++){
    R(g,x,332+j*8,1.6,1.6,'#3c2827');R(g,x+.7,332+j*8,1,.75,'#fff2aa')
   }
  }
  for(let i=0;i<4;i++)footing(g,135+i*17,377,17,6,i+9)
  fleck(g,120,379,91,8,95,['#85512a80','#fac27180','#e6a75878'])
 }
 function gauge(g,above){
  // Red band marks the sill level. The lower half is hidden by refraction.
  g.save()
  if(above){g.beginPath();g.rect(99,255,30,47);g.clip()}
  const x=110,y=276
  if(!above)shape(g,[x-33,341,x+2,327,x+8,331,x-17,344],'#1d202b66')
  box(g,x-1,y-1,13,60,1,'#3e302c')
  R(g,x,y,11,58,'#75523b')
  R(g,x+1,y+1,7,55,'#fff4c5')
  R(g,x+9,y+1,1.7,54,'#e09640')
  R(g,x+1,315,7,9,'#ae2d1c')
  for(let i=0;i<12;i++){
   R(g,x+1,y+3+i*4,i%2?3:5.6,i%2?1:1.6,i===10?'#ffdc8f':'#243240')
  }
  R(g,x+1,y+1,7,54,fade(g,x,0,9,0,'#4e301553','#cd963517','#88542352'))
  R(g,x+9,y+2,.8,52,'#ffe999a6')
  R(g,x+10,y+25,.88,26,'#472723bf')
  fleck(g,x+1,y+1,7,49,47,['#5d382a62','#af78454d','#fffbdf4e'],299,.8)
  if(!above){
   R(g,x,y+27,11,8,'#40291e39')
   fleck(g,x+1,302,9,11,22,['#5c600f85','#b1b54aa8','#50451ede'],49)
   box(g,106,330,18,5,1,'#352327')
   box(g,107,330,16,3,1,'#8c593a')
   R(g,109,330,12,.8,'#f8ca85')
  }
  box(g,x-2,y-2,15,4,1,'#4b2829');R(g,x-1,y-1,13,1,'#ffd077')
  g.restore()
 }
 function landing(g,s){
  if(!s)return
  g.save()
  const lowNow=low(s)
  if(lowNow)sand(g,s)
  // One local strip in native pixels lets us keep the underlying
  // bands of rippled light, so the masonry really sits below the water.
  const frame=g.getImageData(0,376,308,143)
  remains(g);terrace(g,s);gauge(g,false)
  if(!lowNow){
   const layer=g.getImageData(0,376,308,143)
   const data=layer.data,water=frame.data
   for(let row=0;row<143;row++){
    const y=(row+376)*.75
    const shift=y<=301?0:round(sin(row*.66)+1.7*sin(row*2.1))
    for(let i=0;i<308;i++){
     const x=i*.75
     if(s.discover.sluiceOpen&&x>116-(y-300)*.075&&x<219+(y-300)*.073)continue
     let f=y<=301?1:clamp(.27+.1*sin(row*.38)+.058*sin(i*.62+row*1.3)+.11*sin(i*.121),.11,.49)
     // Silt and weed have crept over the old wall beyond the post. Lose its
     // ruled top and side in stepped patches, so it reads as stonework.
     if(i>166){
      const a=floor(i/4),b=floor(row/2)
      const drift=sin(a*.41+b*.23)+.8*sin(a*.17-b*.47+2)+.55*sin(a*1.13+b*.71)
      f*=clamp(.62+.42*drift,.08,1)*clamp((row-47+9*drift)/20)*clamp((294-i+16*drift)/42)
     }
     const k=(row*308+i)*4,p=(row*308+clamp(i+shift,0,307))*4
     const diff=abs(data[p]-water[p])+abs(data[p+1]-water[p+1])+abs(data[p+2]-water[p+2])
     if(diff<4)continue
     for(let j=0;j<3;j++)water[k+j]=water[k+j]*(1-f)+data[p+j]*f
    }
   }
   g.putImageData(frame,0,376)
   if(dry(s)){
    g.save();g.beginPath();g.moveTo(115,287);g.lineTo(218,287);g.lineTo(225,385);g.lineTo(110,385);g.clip()
    terrace(g,s);g.restore()
   }
   gauge(g,true)
  }
  g.restore()
 }
 function under(g,s,v,t,night){
  if(s.room!=='lake'||window.LakeWinter?.active(s))return
  const light=night?'#afd7fcaa':'#ffffd8cd',a=t*2.77
  if(!low(s)){
   const y=301+.7*sin(a)
   oval(g,115,y,12+sin(a*2)*1.5,1.6,'#11223b66')
   R(g,104+sin(a)*2,y,21,.9,light)
   R(g,109,y+2,7,.8,light)
   if(!dry(s)){
    for(let i=0;i<32;i++){
     const x=noise(i+72)*175+24,b=noise(i+28)*55+311
     g.globalAlpha=.53*max(0,sin(i*9+a))**3
     R(g,x+2*sin(a),b,1.3+noise(i+95)*7,.75,light)
    }
    g.globalAlpha=1
   }
  }
  if(dry(s)&&(s.discover.westOpen||s.discover.sluiceOpen)&&night){
   glow(g,170,349,33,'#ff761330')
   glow(g,170,347,20,'#ff871632')
   for(let i=0;i<5;i++)R(g,148,346+i*4.24,43,1,fade(g,148,0,43,0,'#bf612228','#ffbf65c5','#c75f2224'))
  }
 }
 // The same coaming at arm's length. Each component is painted once in
 // device-independent pixels and only the moving pieces get recomposited.
 const brass=['#693622','#db8939','#fff0a3','#bd712e','#8a461f','#532f23']
 const green=['#243e40','#72a38d','#356560','#284b4d','#102834']
 const ink='#291c21',ivory='#f7e3ac'
 const wheelX=-42, pinX=151, radius=118,stroke=PI*1.5
 function disc(g,x,y,r,c,w=0){oval(g,x,y,r,r,c,w)}
 function label(g,t,x,y,size,color=ivory){
  g.save();g.font='bold '+size+'px monospace';g.textAlign='center';g.textBaseline='middle'
  g.fillStyle='#16141dde';PanelType.draw(g,t,x,y+1.5,size)
  g.fillStyle=color;PanelType.draw(g,t,x,y,size)
  g.restore()
 }
 function hex(g,x,y,r,c){let q=[];for(let j=0;j<6;j++)q.push(x+r*cos(j*tau/6),y+r*sin(j*tau/6));shape(g,q,c)}
 function bolt(g,x,y,r,slot=false){
  disc(g,x-1,y+2,r*1.24,'#18151da9')
  disc(g,x,y,r*1.15,'#292322')
  disc(g,x,y,r,fade(g,x-r,y-r,r,r*2,...brass))
  if(slot){
   shape(g,[x-r*.68,y+r*.44,x+r*.68,y-r*.44],'#291920',r*.31)
   return
  }
  hex(g,x,y+1,r*.93,ink)
  hex(g,x,y-r*.22,r*.8,fade(g,x-r,y-r,1.7*r,r*.8,'#804128','#ffc56b','#ad6129'))
  disc(g,x,y-r*.2,r*.45,ink);disc(g,x,y-r*.27,r*.39,'#87562e')
  R(g,x-r*.29,y-r*.53,.42*r,1,'#fff09a')
 }
 function wear(g,x,y,w,h,n,k){
  g.save();g.globalCompositeOperation='source-atop'
  fleck(g,x,y,w,h,n,['#080e1849','#e3dbad42','#2b0e142a','#b561272d','#b7d3bb23','#33301d25'],k)
  for(let i=k;i<k+n*.025;i++){
   const X=floor(x+noise(i+11)*w),Y=floor(y+noise(i)*h),r=noise(i+620)*3
   for(let j=0;j<r*4;j++){
    const a=round(X+7*noise(i+j*3)-3),b=round(Y+5*noise(9*i+j))
    R(g,a,b+1,2,1,'#f6d48663')
    R(g,a,b,1.8,1,j%2?'#422127ae':'#a04324b4')
   }
  }
  g.restore()
 }
 function rim(g,x,y,w,h,r,cols){
  box(g,x-3,y,w+6,h+6,r+1,'#101c24ac')
  box(g,x-1,y-2,w+2,h+2,r,ink)
  box(g,x,y,w,h,r,fade(g,x,y,.32*w,h,...cols))
  box(g,x+2,y+1,w-4,h-4,r,'#ffffce5a')
  box(g,x+2,y+3,w-4,h-7,r,fade(g,x+w,y,-w,h,...cols))
 }
 function plate(g){
  // A gasket, then the cast ridges, each with its own shadow at the root.
  rim(g,-351,-249,702,501,16,['#482f20','#c27e46','#805537','#431d22'])
  box(g,-340,-241,680,483,10,'#311d20')
  box(g,-337,-237,674,472,9,fade(g,-312,-230,320,490,'#386769','#548b76','#276466','#194349','#102733'))
  box(g,-331,-231,662,459,8,fade(g,-325,88,660,0,'#0e242a','#386b697e','#44797800','#274a4544','#0b2632c8'))
  for(let j=0;j<12;j++){
   const x=j*54-304
   box(g,x-6,-206,22,414,10,'#0d1b2281')
   box(g,x-2,-209,18,410,8,fade(g,x,-140,18,67,...green))
   box(g,x-1,-209,16,408,7,fade(g,x-1,0,17,0,'#1b4346','#497f73','#427369','#4d8c77','#8baf8e','#346762'))
   box(g,x+1,-207,12,402,7,fade(g,0,-208,0,404,'#c3db9892','#153b3c04','#10283805','#13242dcb'))
  }
  wear(g,-334,-232,670,461,13600,277)
  for(let j=0;j<26;j++){
   const X=j<20?-308+(j%10)*68:(j<23?-323:323),Y=j<20?(j<10?-220:216):(j%3-1)*147
   bolt(g,X,Y,7.5)
   shape(g,[X-1,Y+6,X-3,Y+16+noise(j)*25,X+2,Y+6],'#89392163')
  }
  // Gear case. The dogs withdraw sideways as the handwheel turns.
  for(let k of [-1,1]){
   const x=k<0?-330:61
   box(g,x,3,272,86,6,'#0d1f27a0')
   box(g,x,-23,270,96,5,'#1d333a')
   box(g,x+2,-20,266,88,5,fade(g,0,-14,0,87,...green))
   R(g,x,-10,270,68,'#18222a')
   R(g,x,-8,270,63,fade(g,0,-6,0,65,'#151923','#362427','#634033'))
  }
  disc(g,wheelX-4,13,168,'#120f1ed4')
  disc(g,wheelX,4,166,'#2a1b24')
  disc(g,wheelX,1,163,fade(g,-126,-153,139,298,...brass))
  disc(g,wheelX,1,158,ink)
  disc(g,wheelX,0,155,fade(g,76,-118,-181,236,'#5d9682','#38756f','#19474b','#1c313b'))
  disc(g,wheelX,1,148,'#18262b',3)
  disc(g,wheelX,0,147,'#97a977',1.8)
  disc(g,wheelX,0,132,'#162832')
  disc(g,wheelX,0,130,fade(g,-114,-111,160,211,'#171e22','#2a3e42','#325451','#407267'))
  for(let k=0;k<32;k++){
   const a=tau*k/32,u=cos(a),v=sin(a)
   if(k%4===0)bolt(g,wheelX+139*u,139*v,5.8)
   else shape(g,[wheelX+134*u,134*v,wheelX+142*u,142*v],'#bcbc829f',1.6)
  }
  wear(g,wheelX-113,-124,202,217,1600,451)
  rim(g,-165,179,241,40,6,brass)
  box(g,-159,184,229,28,3,'#322e2c')
  label(g,'INTAKE  No. 4',-45,199,21,'#ffce7d')
  for(const dx of [-147,58])bolt(g,dx,198,4.6,true)
  // Printed on the iron, so there is no control panel or tutorial.
  rim(g,-112,-213,141,38,5,green)
  label(g,'OPEN',-55,-194,19)
  shape(g,[-82,-195,-94,-195,-87,-202,-87,-198,-94,-195,-87,-191,-87,-188,-94,-195],ivory,2)
  for(let i=0;i<3;i++)shape(g,[-16+i*11,-201,-22+i*11,-194,-16+i*11,-187],ivory,2.4)
  // Badges and an access plate are part of the casting in wide view.
  rim(g,234,-168,72,78,7,green)
  for(let i=0;i<5;i++)box(g,245,-158+i*11,50,6,2,'#122b30')
  rim(g,-312,86,91,61,4,brass)
  box(g,-305,92,76,48,2,'#423630')
  label(g,'CEDAR',-267,105,14,'#e5ae66')
  label(g,'HYDRO',-267,121,14,'#e5ae66')
  R(g,-292,132,51,1,'#ae9153')
  for(let k of [-1,1])for(let j of [-1,1]){
   const x=k*330,y=j*160
   box(g,x-21,y-28,46,59,5,'#171524bf')
   for(let n=0;n<4;n++)box(g,x-19,y-25+n*13,42,12,2,fade(g,x-16,0,37,0,...brass))
  }
 }
 function frame(g){
  // Water-stained concrete curb, slab joints and freshwater moss.
  R(g,-640,-470,1280,940,fade(g,0,-330,-200,790,'#634639','#846448','#5a4238','#2c2129'))
  for(const y of [-416,-272,-128,16,160,304]){
   for(let i=0;i<7;i++){
    const x=-734+i*203+abs(y/144%2)*72
    box(g,x,y,201,141,5,'#39232b')
    box(g,x,y-3,202,139,6,'#e4bc80')
    box(g,x,y,200,136,6,fade(g,x,y,192,140,'#907863','#b8a185','#977a64','#6a5346'))
    fleck(g,x,y,198,134,1680,mineral,abs(x*y),1.65)
    if(i%2)shape(g,[x+66,y,x+69,y+11,x+62,y+14,x+68,y+22,x+67,y+44],'#31172180',2)
    fleck(g,x+25,y-3,92,12,140,['#49613583','#a5ae4294','#333b289f'],floor(x*y*3.4),2.4)
   }
  }
  box(g,-388,-291,776,584,39,'#342229ab')
  rim(g,-382,-282,764,563,26,['#372320','#b9733d','#854022','#612e21','#321c1e'])
  box(g,-359,-256,718,515,24,'#211822')
  for(let i=0;i<14;i++)bolt(g,-364+i*56,264,8)
  for(let j=-1;j<=1;j++)for(const k of [-1,1])bolt(g,k*368,j*168,8)
  wear(g,-382,-281,759,554,7000,541)
 }
 function casting(g,t){
  // Most of the gloss is stationary with respect to the sun. A few
  // nicks and the knob move with the rim so a held turn reads clearly.
  const reds=['#431825','#8d2018','#d6401e','#f97c37','#ffac5c','#b02a14','#56171a']
  const arm=(x,y,a,b,w,c)=>{g.lineCap='round';shape(g,[x,y,a,b],c,w);g.lineCap='butt'}
  g.save();g.translate(wheelX,0)
  const angle=-t*stroke
  const ring=(x,y,n,w,c)=>disc(g,x,y,n,c,w)
  ring(-9,25,radius,23,'#0f101c9b')
  for(let j=0;j<6;j++){
   const a=j*tau/6+angle,x=radius*cos(a),y=radius*sin(a)
   arm(-7,25,x-9,y+25,18,'#10121c94')
  }
  disc(g,-4,11,47,'#081c25b9')
  disc(g,0,0,44,ink)
  disc(g,0,0,41,fade(g,-35,0,70,0,...brass))
  disc(g,0,0,34,'#1a2127')
  for(let j=0;j<6;j++){
   const a=j*tau/6+angle,x=radius*cos(a),y=radius*sin(a)
   arm(0,4,x,y+4,16,'#250f18')
   arm(0,3,x,y+3,13,'#741b1d')
   arm(0,0,x,y,12,fade(g,-7*sin(a),7*cos(a),14*sin(a),-14*cos(a),...reds))
   arm(0,-2,x,y-2,1.3,'#ffce7699')
  }
  ring(0,5,radius,21,'#2c131e')
  ring(0,4,radius,18,'#6e1b19')
  ring(0,0,radius,19,'#3e111a')
  ring(0,0,radius,16,fade(g,79,-80,-119,202,'#e9642c','#b33216','#a52714','#7a1719'))
  ring(0,-2,radius,10,fade(g,-96,-96,137,220,'#f58b49','#eb5724','#922616','#d5481a'))
  ring(0,-4,radius,3.7,fade(g,96,-55,-177,111,'#ffbc6e','#fc9847','#fc6721','#cc3d1b'))
  ring(0,-5,radius,1,'#ffeaa494')
  for(let j=0;j<215;j++){
   const a=angle+tau*noise(j),r=radius+(noise(j+300)-.5)*13
   R(g,round(r*cos(a)),round(r*sin(a)),1+noise(j-52)*2,1.1,j%2?'#47181b9e':'#fce5b18c')
  }
  disc(g,0,3,32,'#24131c')
  disc(g,0,0,30,fade(g,-28,0,60,0,...reds));disc(g,0,-1,25,'#892521')
  g.save();g.rotate(angle)
  hex(g,0,0,21,ink);hex(g,0,-1,19,fade(g,-18,-14,32,26,...brass))
  R(g,-1,-24,2,6,'#ffdf87')
  disc(g,0,0,9,ink);disc(g,0,-1,7,'#a4895a');R(g,-6,-2,12,2.5,ink)
  g.restore()
  const x=radius*cos(angle-.72),y=radius*sin(angle-.72)
  disc(g,x-2,y+3,13,ink);disc(g,x,y,12,fade(g,x-12,y,23,5,...brass))
  disc(g,x,y,9,ink);disc(g,x,y,7.5,'#b95b27')
  disc(g,x,y-1,5.4,'#ffd372')
  g.restore()
 }
 function catches(g,p){
  for(const z of [-1,1]){
   const x=z<0?-359:102,width=257
   g.save();g.translate(-z*68*p,0)
   box(g,x,0,width,50,3,ink)
   box(g,x,2,width,46,2,fade(g,x,0,3,49,'#533928','#ffe097','#c79455','#9f6130','#55332a'))
   R(g,x+5,6,width-8,2,'#ffeba5')
   R(g,x+4,41,width-9,2,'#633328')
   for(let i=0;i<23;i++)R(g,x+noise(i)*173,11+32*noise(i+173),26*noise(i-11),1.2,'#51262566')
   if(z>0){
    box(g,pinX-14,7,28,39,4,'#38222a')
    box(g,pinX-11,9,23,38,4,'#120f16')
   }
   g.restore()
   for(const x of z>0?[209,299]:[-298,-231]){
    rim(g,x-21,-22,42,94,6,green)
    bolt(g,x,-10,6);bolt(g,x,60,6)
   }
  }
 }
 function keeper(g,p,lift,t,glitch){
  const x=pinX,y=-45-72*lift
  rim(g,x-22,-19,44,26,5,brass)
  rim(g,x-22,43,44,25,5,brass)
  // Space the same links by distance along the chain, even in its bend.
  const p1=a=>[x+26+83*a,y+6-(y+118)*a+(122+2*lift)*sin(a*PI)]
  let prev=p1(0)
  const arc=[0],pieces=30
  for(let i=1;i<=72;i++){
   const curr=p1(i/72)
   arc.push(arc[i-1]+hypot(curr[0]-prev[0],curr[1]-prev[1]))
   prev=curr
  }
  let [b,c]=p1(0),i=1
  for(let j=1;j<=pieces;j++){
   const t=arc[72]*j/pieces
   while(i<72&&arc[i]<t)i++
   const [d,e]=p1((i-1+(t-arc[i-1])/(arc[i]-arc[i-1]))/72)
   g.save();g.translate(b,c);g.rotate(atan2(e-c,d-b))
   const h=j%2?2:4
   oval(g,3,1,6.2,h,'#21151a',3.8)
   oval(g,4,0,6,h,'#a67145',2.2);R(g,2,-h-1,5,1.6,'#ffe8a2')
   g.restore()
   b=d;c=e
  }
  bolt(g,260,-112,9)
  // A cream arrow disappears behind the raised head of the pin.
  if(lift<.22){
   label(g,'LIFT',x,-140,17)
   shape(g,[x,-94,x,-120,x-10,-109,x,-120,x+10,-109],ivory,3)
  }
  g.save();g.translate(x+glitch*1.9*sin(t*44),y)
  box(g,-11,24,21,80,3,'#25161c')
  box(g,-9,25,18,76,3,fade(g,-9,0,18,0,...brass))
  R(g,-8,62,16,2,'#713524')
  R(g,-8,57,16,2,'#713524')
  if(lift<.96){
   g.save();g.translate(0,-y)
   rim(g,-19,-16,38,19,3,brass)
   rim(g,-18,44,36,18,3,brass)
   g.restore()
  }
  oval(g,-2,4,23,23,'#271522',11)
  oval(g,0,1,23,23,'#3b2220',10)
  oval(g,0,0,23,23,fade(g,-19,-16,38,32,'#d1843e','#ffe08c','#a5632a','#dd8a31','#854027'),7.5)
  oval(g,0,-1,23,23,'#ffdf8b',1.5)
  box(g,-13,18,26,10,2,fade(g,-13,0,24,1,...brass))
  g.restore()
 }
 function entrance(s,api){
  api.show('Intake No. 4',host=>{
   const c=tile(432,520)
   c.className='west-hatch';c.tabIndex=0
   c.style.cssText='width:100%;height:100%;display:block;image-rendering:pixelated;cursor:grab;touch-action:none;outline:none'
   c.setAttribute('role','application')
   host.append(c);c.focus({preventScroll:true})
   const g=c.getContext('2d',{alpha:false}),d=s.discover
   let pin=+!!d.westPin,targetPin=pin,angle=0,to=0,wobble=0,unlocked=0,grip=null
   let raf,then=0,lastTick=0,dirty=true
   function describe(){
    c.setAttribute('aria-label',d.westPin?'Turn the wheel counterclockwise. Hold left arrow or tap the wheel.':'Pull up the safety pin. Drag, tap or press up arrow.')
   }
   describe()
   function size(){
    const k=min(c.clientWidth/438,c.clientHeight/530)
    if(k<=0)return
    c.width=min(2304,2*round(c.clientWidth/k*.5))
    c.height=min(2304,2*round(c.clientHeight/k*.5))
    g.translate(c.width/2,c.height/2);dirty=true
   }
   const observer=new ResizeObserver(size);observer.observe(c);size()
   const outer=tile(1280,1080),lid=tile(768,550)
   const outerCtx=outer.getContext('2d'),lidCtx=lid.getContext('2d')
   outerCtx.translate(640,540);frame(outerCtx)
   for(let j of [-1,1]){
    for(const y of [-150,156]){
     const x=j*302
     box(outerCtx,x-39,y-45,81,97,11,'#171522')
     bolt(outerCtx,x,y,21)
    }
   }
   box(outerCtx,-284,-218,568,437,24,'#0e0b16')
   for(let i=0;i<11;i++){
    const w=146+i*9,y=-88+13*i+i*i*1.38
    box(outerCtx,-w,y,2*w,19,2,fade(outerCtx,-w,y,w*2,21,'#381b19','#cf6d2e','#f89e43','#83351a','#31141c'))
    R(outerCtx,-w,y+2,w*2,3,'#ffca6d')
    fleck(outerCtx,-w,y,w*2-2,16,380,['#512425a8','#ffb1617a'],i*488)
   }
   R(outerCtx,-283,-221,566,442,fade(outerCtx,0,-200,0,410,'#090919df','#180d1592','#100f1a2f'))
   glow(outerCtx,20,7,212,'#ff912635')
   lidCtx.translate(384,275);plate(lidCtx)
   const sunlight=tile(1280,1080),light=sunlight.getContext('2d')
   light.translate(640,540)
   for(let i=0;i<360;i++){
    const x=(i%2?-1:1)*(170+noise(i)*460),y=round(noise(i+538)*1000-500)
    oval(light,x,y,34*noise(i+241),12*noise(i+114),'#1d202e28')
   }
   for(let i=0;i<6;i++){
    const x=i*260-1100
    shape(light,[x,-530,x+482,520,x+576,520,x+15,-530],'#150e220e')
   }
   const shade=light.createRadialGradient(30,-60,40,0,0,541)
   shade.addColorStop(0,'#e68d2406');shade.addColorStop(.4,'#e68d2412')
   shade.addColorStop(.82,'#17102493');shade.addColorStop(1,'#100c1cea')
   R(light,-640,-540,1280,1080,shade)
   function paint(now){
    const age=unlocked?(now-unlocked)/1000:0,shift=s.calm?0:smooth((age-.16)/.81)
    if(c.width>1280||c.height>1080)R(g,-c.width/2,-c.height/2,c.width,c.height,'#100c1c')
    g.drawImage(outer,-640,-540)
    g.save()
    if(shift){
     g.translate(0,-239);g.scale(1,max(.01,cos(1.57*shift)));g.translate(0,239)
    }
    g.drawImage(lid,-384,-275)
    g.save()
    g.beginPath();g.rect(-381,-105,762,222);g.arc(wheelX,0,155,0,tau)
    g.clip('evenodd')
    catches(g,angle)
    g.restore()
    casting(g,angle+.006*wobble*sin(now*.05))
    keeper(g,angle,pin,now*.001,wobble)
    g.restore()
    g.drawImage(sunlight,-640,-540)
    const dark=s.minute<325||s.minute>=1110
    if(dark||s.rain>.4)R(g,-640,-540,1280,1080,dark?'#181c505d':'#0e215333')
    if(dark&&!shift)glow(g,-95,-140,315,'#ffac3424')
   }
   function frameStep(now){
    const dt=clamp((now-then)/1000,0,.05);then=now
    if(grip?.kind==='rim'&&d.westPin&&!grip.moved&&now-grip.begin>270&&!unlocked){
     to=clamp(to+dt*.75);grip.held=true
    }
    if(wobble>0||to!==angle||targetPin!==pin||unlocked||dirty){
     wobble=max(0,wobble-dt*2)
     pin+=clamp(targetPin-pin,-dt*4,dt*5)
     if(pin===1)angle+=clamp(to-angle,-dt*1.4,dt*1.65)
     const tick=floor(angle*14)
     if(tick!==lastTick){lastTick=tick;api.fx('click',.58)}
     if(angle>=1&&!unlocked){
      d.westOpen=true;api.save();unlocked=now;api.fx('door',.87)
     }
     if(unlocked&&now-unlocked>(s.calm?260:1040)){
      api.go('passage')
      return
     }
     dirty=false;paint(now)
    }
    raf=requestAnimationFrame(frameStep)
   }
   function release(){
    if(unlocked||d.westPin)return
    targetPin=1;d.westPin=true
    api.fx('leash',.78);api.save();describe()
   }
   function turn(increment){
    if(unlocked)return
    if(!d.westPin){
     if(!wobble)api.fx('peg',.66)
     wobble=s.calm?0:1
    }else to=clamp(to+increment)
   }
   const point=e=>{
    const r=c.getBoundingClientRect(),x=(e.clientX-r.left)*c.width/r.width-c.width/2,y=(e.clientY-r.top)*c.height/r.height-c.height/2
    return {x,y,a:atan2(y,x-wheelX)}
   }
   c.onpointerdown=e=>{
    if(e.button!==0||grip||unlocked)return
    const {x,y,a}=point(e)
    const kind=!d.westPin&&abs(x-pinX)<53&&y>=-166&&y<75?'pin':hypot(x-wheelX,y)<161||abs(x-wheelX)<85&&y<0&&y>-222?'rim':''
    if(!kind)return
    c.setPointerCapture(e.pointerId);c.style.cursor='grabbing'
    grip={kind,id:e.pointerId,x,y,a,begin:performance.now()}
    if(kind==='rim'&&!d.westPin)turn(0)
   }
   c.onpointermove=e=>{
    if(e.pointerId!==grip?.id||unlocked)return
    const {x,y,a}=point(e)
    if(hypot(x-grip.x,y-grip.y)>6)grip.moved=true
    if(grip.kind==='pin'){
     if(!d.westPin){
      targetPin=clamp((grip.y-y)/72)
      if(targetPin>.62)release()
     }
    }else if(d.westPin&&hypot(x-wheelX,y)>24){
     const da=atan2(sin(grip.a-a),cos(grip.a-a))
     turn(da/stroke)
     grip.a=a
    }
   }
   function end(e){
    if(grip?.id!==e.pointerId)return
    if(!grip.moved&&!grip.held&&e.type==='pointerup'){
     if(grip.kind==='pin')release()
     else if(d.westPin)turn(.25)
    }
    grip=null;c.style.cursor='grab';targetPin=+!!d.westPin
   }
   c.onpointerup=c.onpointercancel=c.onlostpointercapture=end
   function key(e){
    const k=e.key.toLowerCase()
    if(k==='arrowup'||k==='w')release()
    else if(k==='arrowleft'||k==='a')turn(e.repeat?.047:.25)
    else if(k==='arrowright'||k==='d')turn(e.repeat?-.047:-.25)
    else if([' ','enter','e'].includes(k)){if(d.westPin)turn(e.repeat?.047:.25);else release()}
    else return false
    return true
   }
   raf=requestAnimationFrame(frameStep)
   return {key,destroy(){observer.disconnect();cancelAnimationFrame(raf)}}
  })
 }
 function leave(s,api){
  api.fx('step',.65)
  api.go('lake',186,405,'down')
 }
 function items(s,A){
  if(s.room!=='lake')return
  const read=!dry(s),open=s.discover.westOpen||s.discover.sluiceOpen
  A('westSteps',read?'Read the waterline':open?'Descend the west steps':'Examine the hatch',102,271,119,116,185,401,'up')
 }
 function use(id,s,api){
  if(id!=='westSteps'||s.room!=='lake')return false
  if(!dry(s)){
   api.hold('reach',.42);api.fx('water',.28)
   api.toast(s.discover.westOpen?'Water all the way up the steps.':'A handwheel, under the water. The red mark is still submerged.',3400)
  }else if(s.discover.westOpen||s.discover.sluiceOpen){
   api.fx('step',.76);api.go('passage')
  }else entrance(s,api)
  return true
 }
 Discover.add({items,use,under})
 return {variant,recede,landing,dry,leave}
})()
