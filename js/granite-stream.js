// Three drops of the Granite Wall. Shapes are in climbing coordinates.
// Follow the same family of trajectories in the still painting, the
// travelling whitewater and the threads between the player and the camera.
window.GraniteStream=(()=>{
 'use strict'
 const {min,max,sin,cos,round,floor,ceil,sqrt,abs,PI}=Math
 const sat=x=>min(1,max(0,x))
 // Left edge at the brink, lip height, width, plunge height, horizontal
 // throw, extra width in the plunge, and the exposed side of the rock.
 // Optional final flag means a side channel merges into another fall.
 const curtains=[
  // The final gap above the handholds carries a narrow outflow from the tarn.
  [632,429,46,707,24,29,3],
  [300,429,21,726,8,17,3],[306,732,23,1059,-47,20,1],
  [171,430,22,615,-49,26,1],[137,619,24,860,8,21,1,true],[197,426,94,1071,-59,85,0],
  [83,1118,43,1425,-17,25,2],[132,1118,80,1803,87,61,1],[175,1119,99,1803,102,68,1],
  [343,1854,31,2039,29,27,3],[127,1853,26,2163,-31,26,0],[113,2168,18,2408,65,21,1,true],
  [172,1852,154,2490,-36,43,2],
  [107,2529,39,2742,4,16,0],[174,2522,128,2918,-4,91,3],
  [316,2523,28,2719,27,17,1],[339,2721,16,2914,-31,17,2],[154,2748,10,2894,-21,7,0,true]
 ]
 // Horizontal speed dies away as the fall opens up in the wind. The
 // first yards are smooth, then the edges feather out into mist.
 function channel(c,v){
  const [x,,w,,dx=0,dw=0,i=0]=c,t=(sqrt(v+.0025)-.05)/.95124922
  const arch=min(52,w*.35)*(i%2?1:-1)
  const centre=x+w*.5+dx*t*(1.78-.78*t)+arch*t*(1-t)*2.05
  const span=w*(1-.095*sin(PI*t))+dw*v*v
  return [centre-.5*span,span]
 }
 // A repeatable field in water coordinates. Use broad lights running
 // down each fold, with much smaller broken runs on their sunny edges.
 const lut=Float32Array.from({length:8192},(_,i)=>abs(sin(i*121.723+68.11)*25712.597)%1)
 function noise(x,y){
  const i=floor(x),j=floor(y),u=x-i,v=y-j,k=i+j*127
  return (lut[k&8191]*(1-u)+lut[(k+1)&8191]*u)*(1-v)+
   (lut[(k+127)&8191]*(1-u)+lut[(k+128)&8191]*u)*v
 }
 const tones=['0e4a70','126287','1d809c','379fbd','56b8d4','80cfe6','abe2f2','cef2ff','e2faff','f2ffff','ffffff'].map(s=>parseInt(s,16))
 function tile(w,h){
  const b=document.createElement('canvas')
  b.width=w;b.height=h
  return b.getContext('2d')
 }
 function texel(data,k,c,a){
  data[k]=c>>16;data[k+1]=(c>>8)&255;data[k+2]=c&255;data[k+3]=255*sat(a)
 }
 // Build a single bent sheet at its final pixel size. Interior wells of
 // blue show through where the overlapping folds part. A few thinner
 // curtains tear away entirely and leave the cliff visible in the gaps.
 function sheet(g,c){
  const [x,y,w,end,dx,dw,i=0]=c
  const h=end-y,salt=13*i+x*.24,margin=round(.56*dw+min(58,w*.36)+15)
  const left=floor(min(x,x+dx)-margin),width=ceil(w+abs(dx)+2*margin)
  const a=tile(width,h),img=a.createImageData(width,h),data=img.data
  const broad=w>52,grain=broad?1:2.1
  for(let j=0;j<h;j++){
   const v=j/h,[edge,span]=channel(c,v),f=sqrt(v),upper=sat(1-f*4),low=sat((v-.66)*3.1)
   const knot=sin(10*f+salt)*.018+cos(18*f-salt)*.015
   const ly=j*.015,turbulence=sat(v*3)
   for(let p=floor(edge-7);p<edge+span+8;p++){
    const u=(p-edge)/span
    const swell=noise(u*9+salt,ly*.49)*.11+noise(u*23,ly*1.7)*.041-.075
    const z=u+knot+swell*turbulence+.018*(noise(p*.59,j*.34)-.5)
    const shore=min(u,1-u)
    const air=noise(z*17+salt*2,ly*.32)*.17+noise(p*.28+j*.21,j*.11)*.04
    const exterior=sat((shore+air*(.12+v)-.057)*19)
    if(!exterior)continue
    const far=noise(z*7/grain+salt,f*2.3+salt)
    const band=noise(z*16/grain+salt,ly*.24+salt)
    const ribs=noise(z*35/grain-salt,ly*.97)
    const dust=noise(p*.54,j*.13+salt)
    const cut=2*far+1.5*band+ribs*.88+dust*.68
    const lit=.54-.27*u+upper*.9+low*.52
    const edgeLight=sat(1-shore*6)
    const k=round((cut-2.52)*3.4+lit*4.2+3.06-edgeLight*1.95)
    const shade=tones[min(10,max(0,k))]
    const strength=sat(.52+cut*.18-v*.2-edgeLight*.39+upper)
    const tear=broad?1:sat(2.6*band+far-.42)
    texel(data,4*(j*width+p-left),shade,exterior*strength*tear)
   }
  }
  a.putImageData(img,0,0)
  g.drawImage(a.canvas,left,y)
  a.canvas.width=0
 }
 // A travelling layer of turbulent foam. It wraps along its length,
 // with extra rows for strokes that reach past the join. Each bright
 // crest has a weaker blue trough directly under it.
 let foam
 function current(){
  if(foam)return foam
  const w=144,h=256,a=tile(w,h+22),img=a.createImageData(w,h+22)
  for(let j=0;j<h+22;j++)for(let p=0;p<w;p++){
   const u=p/w,q=(j%h)/h
   const wave=(x,r)=>{
    const b=q*r,t=floor(b),v=b-t
    return noise(x,t)*(1-v)+noise(x,(t+1)%r)*v
   }
   const bank=sat(min(u,1-u)*14)
   const z=15*u+.6*wave(6*u,7)
   const wake=wave(z,9)*.46+wave(z*2.5,21)*.34+wave(p*.3,59)*.2
   const k=wake-.5
   const opacity=bank*sat((abs(k)-.022)*2.53)
   texel(img.data,4*(j*w+p),k<0?0x196ba8:0xf4ffff,opacity)
  }
  a.putImageData(img,0,0)
  return foam=a.canvas
 }
 function flight(g,t,cam,c,front=0){
  const [x,y,w,end,,,i=0]=c
  const h=end-y,travel=sqrt(2*h/1000),pic=current()
  // Equal time bands grow taller as they fall, so the light accelerates
  // with the water. Project both edges into the same column of foam.
  // Keep the player legible behind the spray. Only white threads and
  // a faint mist pass in front of the climber.
  const rows=front?0:ceil(sqrt(h)*(w<48?3.2:4.5))
  const phase=(x*23+183*i-t*244)%256
  let top=y
  if(!front)g.globalAlpha=.69
  for(let n=0;n<rows;n++){
   const frac=(n+.5)/rows,v=frac*frac
   const bottom=y+round(h*((n+1)/rows)**2)
   if(top>cam+540)break
   if(top<bottom&&bottom>cam){
    const [l,span]=channel(c,v),sy=(256+((travel*frac*244+phase)%256))%256
    g.drawImage(pic,0,floor(sy),144,max(1,round(travel*244/rows)),round(l),top,round(span),bottom-top)
   }
   top=bottom
  }
  // Coherent tongues peel off the curtain and stretch under gravity.
  const {box}=SceneRaster.pens(g)
  for(let j=0;j<round(w*(front ? .87 : 1.2));j++){
   const key=(j*93+x*2)&4095
   const u=lut[key]*1.11-.05,p=(t*(.87+.26*lut[key+1])/travel+lut[key+2])%1
   const v=p*p,start=y+h*v
   if(start+45<cam||start>cam+542)continue
   const [edge,span]=channel(c,v)
   const len=min(ceil(end-start),2+round((7+32*lut[key+5])*p))
   const [e2,w2]=channel(c,min(1,v+len/h))
   const at=edge+span*u,slope=(e2+w2*u-at)/len
   const k=lut[key+6],alpha=(front ? .66*front : .81)*min(1,p*16,(1-p)*11)
   const col=front?'#ecffff':k<.19?'#368dbd':k<.39?'#bceaff':'#fbffff'
   g.globalAlpha=alpha*(.44+.56*lut[key+3])
   const r=1+floor(lut[key+7]*4)
   const step=max(1,min(13,round(1/(abs(slope)+.012))))
   for(let m=0;m<len;m+=step){
    const rw=m<len*.58?r:max(1,r-1)
    box(at+slope*m,start+m,rw,min(step,len-m),col)
   }
  }
  g.globalAlpha=1
 }
 function mist(g,x,y,w,h,alpha){
  g.save()
  g.translate(x,y);g.scale(w,h)
  const fog=g.createRadialGradient(0,0,0,0,0,1)
  fog.addColorStop(0,'#defdff');fog.addColorStop(.37,'#bceeffa8');fog.addColorStop(1,'#82d6ff00')
  g.globalAlpha=alpha;g.fillStyle=fog;g.fillRect(-1,-1,2,2)
  g.restore()
 }
 // Rolling brink. Slender white crests turn away from the pool,
 // catching on teeth in the stone at different heights.
 function lip(g,c){
  const [x,y,w]=c,{dot,box}=SceneRaster.pens(g)
  for(let j=0;j<w;j++){
   const u=j/w,s=sin(PI*u),q=noise((x+j)*.23,2),r=noise(j*.07,x)
   const a=round(y-2+3*sin(13*u)+4*q-7*r),h=round((3+14*r*r)*s)
   box(x+j,a-3,1,7,'#51b9d6cd')
   box(x+j,a-1,1,6+h,'#c0eeffda')
   box(x+j,a,1,3+h*q,'#fcffff')
   if(r>.6)box(x+j,a+5,1,3+h*s,'#e6ffff9e')
   if(j%5===1)dot(x+j,a-2-q*5,'#dafaffbf',r*5)
  }
 }
 function plunge(g,c){
  const [l,s]=channel(c,1),x=l+s*.5,y=c[3]
  const {dot,noise}=SceneRaster.pens(g),pen=SceneRaster.shape(g)
  const w=s*.67,h=min(65,s*.25)
  mist(g,x-6,y-h*.85,w*1.31,h*2.85,.53)
  // Broken bursts of foam at the foot, each with a little dark water
  // beneath it. Stagger them in depth across the otherwise flat pool.
  for(let j=0;j<w*.55;j++){
   const k=noise(j+25),u=2*noise(j+x)-1,b=1-u*u
   const px=x+w*u,py=y-h*b*k*k*.68
   const r=min(w*.12,3+12*noise(j*3))
   const a=pen(px,py,r*.13,r*.09)
   a('#b8edffad',-10,1,-4,-2,-7,-6,-4,-5,-2,-8,2,-6,1,-10,7,-6,9,-1,12,1,0,2)
   a('#f1ffffaf',-7,0,-4,-3,0,-2,0,-7,2,-6,3,-4,6,-5,7,-2,10,1)
   if(j%2)dot(px-r,py-r*.79,'#ffffffca',r*.48)
  }
  for(let j=0;j<w*1.1;j++){
   const k=noise(j+55),u=noise(j+7)*2-1,px=x+w*u*1.09,py=y+noise(j*7)*10-4
   dot(px,py,j%4?'#addef4cc':'#fdffff',3+13*k)
   if(j%4===1)dot(px+8,py+2,'#43accf9e',7*k)
  }
 }
 function impact(g,t,c){
  const [l,s]=channel(c,1),x=l+s*.5,y=c[3],w=s*.6,h=min(85,s*.38)
  const {box,noise,dot}=SceneRaster.pens(g)
  for(let i=0;i<s*.69;i++){
   const p=(t*(1+noise(i+41)*1.9)+noise(i+x))%1
   const u=noise(i+12)*2-1,v=noise(i+853)
   const px=x+u*w*(.53+p),py=y-4*p*(1-p)*h*v
   g.globalAlpha=(1-p)*.94
   box(px,py,1+2*v,1+3*v,i%5?'#feffff':'#c4faff')
   if(i%4===1)dot(px-7,py+3,'#ddffff',3+p*9)
  }
  g.globalAlpha=1
 }
 function chute(g,x,y,w,end,dx=0,dw=0,i=0,joins=false){
  const c=[x,y,w,end,dx,dw,i]
  sheet(g,c);lip(g,c)
  if(!joins)plunge(g,c)
 }
 function motion(g,t,cam,list=curtains){
  g.save();g.imageSmoothingEnabled=false
  for(const c of list){
   if(cam>c[3]+10||cam+540<c[1]-20)continue
   flight(g,t,cam,c,false)
   if(!c[7]&&cam+650>c[3])impact(g,t,c)
  }
  g.restore()
 }
 function veil(g,t,cam,x,y,list=curtains){
  const inMist=list===curtains?sat(max(min(y-860,1270-y),min(y-2005,2590-y))/54):1
  if(!inMist)return
  g.save();g.imageSmoothingEnabled=false
  for(const c of list){
   if(x<c[0]-200||x>c[0]+c[2]+200||y<c[1]-20||y>c[3]+90)continue
   const [l,w]=channel(c,sat((y-c[1])/(c[3]-c[1])))
   const amount=inMist*sat(min(x-l+45,l+w+45-x)/49)*sat(min(y-c[1]+20,c[3]+90-y)/47)
   if(amount){
    mist(g,l+w*.52,y-18,w*.84,104,amount*.2)
    flight(g,t+.46,cam,c,amount)
   }
  }
  g.restore()
 }
 function beds(g){
  const pen=SceneRaster.shape(g),p=pen(0,0)
  const {dot,noise}=SceneRaster.pens(g)
  const {boulder,shrub,moss}=FernGrove
  // The summit pond spills over one low, irregular sill.
  const lake=g.createLinearGradient(0,357,0,433)
  lake.addColorStop(0,'#75bce1');lake.addColorStop(.6,'#469aca');lake.addColorStop(1,'#52ced6')
  p(lake,115,371,759,348,680,430,389,442,171,435,138,455,121,427)
  for(let i=0;i<190;i++){
   const x=144+noise(i+195)*564,y=373+noise(i)*50
   dot(x,y,i%3?'#a2e5f9aa':'#e5f6ffaa',4+noise(i+7)*26)
  }
  // The two headlands enclose the pool. The near left ledge turns
  // downward into a wet face along the outside of the first chute.
  p('#0f334d',-1,366,83,391,127,419,163,417,198,434,176,519,118,641,29,716,-1,653)
  p('#285271',31,419,122,402,167,424,157,470,129,531,105,550,86,596,45,620)
  p('#497993',87,438,144,424,163,440,127,448,108,496,93,507,101,479,76,495)
  p('#132d47',122,432,137,433,104,533,122,503,119,546,100,584,59,604)
  p('#295575',318,425,401,417,482,423,526,415,547,409,559,411,605,399,675,406,762,431,580,458,299,446)
  // Cut a second outlet between the summit shelves. Ripples converge
  // into the lip, with two small teeth on either side of the whitewater.
  p(lake,598,394,693,394,685,411,682,429,626,430,617,410)
  p('#4fadd1',599,405,627,409,649,420,627,418)
  p('#b5f5ef',636,422,659,425,670,422,683,424,681,431,628,429)
  for(let i=0;i<42;i++){
   const f=noise(70,i),x=617+noise(i,36)*58+10*f
   dot(x,401+25*f,i%3?'#6ed8df':'#c4f8ee',3+noise(60,i)*9)
  }
  p('#29658a',285,428,322,421,364,427,332,442,290,444)
  for(const [x,y,h] of [[63,423,140],[123,422,73],[6,457,193],[41,457,158],[18,652,225],[69,725,151]]){
   FernGrove.pine(pen,x,y-h,h*.46,h,y<425?FernGrove.valley:FernGrove.cedar,y>430,5)
  }
  shrub(pen,-8,479,125,87,4)
  shrub(pen,88,432,59,42,4)
  shrub(pen,1,668,96,66,4)
  shrub(pen,62,633,58,52)
  for(const [x,y,w] of [[316,417,121],[542,371,100],[145,420,59],[463,419,100]]){
   for(let i=0;i<22;i++){
    dot(x+w*noise(x+i),y+noise(i+24)*12,i%2?'#327c98aa':'#73bfcef0',3+18*noise(i))
   }
  }
  for(const [x,y,w,h] of [[89,441,48,41],[118,431,60,32],[157,440,34,23],[331,431,78,29],[387,428,60,34],[430,426,38,15],[515,418,97,32],[567,438,58,36],[612,434,28,19],[675,430,22,13],[684,434,76,67],[716,376,63,42],[731,443,69,55]]){
   boulder(pen,x,y,w,h,y%2)
   if(h>35)shrub(pen,x+3,y-h*.63,w,h*.45,4)
  }
  // The two forest edges turn out over the stream. Break up the
  // underside of each clump with a few trailing branches.
  for(const [x,y,w] of [[56,470,62],[24,480,51],[102,433,60],[63,658,40],[0,665,79],[65,627,46],[710,366,60]]){
   const a=pen(x,y,w/66,.84)
   a('#0b2c41',-9,-15,32,-19,63,-13,51,3,49,18,35,11,28,17,20,10,3,21,1,4)
   FernGrove.spray(pen(x,y-4,w/50,.65),FernGrove.cedar,3,true)
   FernGrove.spray(pen(x+w*.29,y-8,w/51,.78),FernGrove.shade,3,false)
  }
  // Pools in the rock. A shoal upstream of each sill divides the run,
  // so the smaller streams follow the fault while the main river clears it.
  function shelf(x,y,w,h){
   const q=pen(x,y,w/180,h/85)
   q('#0b273e',-12,10,22,-4,145,-5,188,4,176,49,158,76,156,61,149,62,146,79,122,116,110,96,67,88,37,118,-3,87)
   q('#285471',-7,12,19,-1,69,7,44,56,23,68,19,98,6,103,-1,95)
   q('#446f85',-7,17,34,11,17,28,4,30,3,45)
   q('#183e59',82,8,147,1,185,13,166,44,155,61,161,32,137,59,145,23,120,59,104,79,97,51,78,45,55,72,34,74)
   q('#37607d',93,10,142,10,125,18,103,47,105,36,86,53,92,28,61,58,67,34)
   q('#527c91',102,12,127,14,121,19,111,20,98,30)
   q('#0b2e49',51,21,70,18,38,74,33,74,50,41,49,30,28,53)
   q('#146180',2,7,23,-6,91,-12,174,-9,188,2,174,14,105,17,88,11,43,17,23,13,1,14)
   q('#248fa3',1,9,18,3,50,2,89,4,140,0,167,1,178,9,153,11,110,14,84,10,28,11,53,14,3,13)
   q('#7fd5d9',7,11,29,7,69,10,32,10,28,13,14,12)
   q('#4ebad2',47,8,73,3,124,5,108,8,129,11,172,5,159,10,137,11,101,13,77,8)
   for(let j=0;j<w*.52;j++){
    const a=x+w*noise(j*y),b=y+noise(j)*h*.153
    dot(a,b,j%3?'#9df4ffc0':'#4ecfd7',2+noise(y+j)*min(28,w*.17))
    if(j%4)dot(a-2,b+1,'#cdf8ff94',4)
   }
  }
  // A long spur splits the water falling from the tarn.
  shelf(608,707,127,64)
  shelf(92,615,79,44)
  shelf(294,725,90,63)
  shelf(40,1064,288,298)
  shelf(16,1425,85,71)
  shelf(90,1799,297,341)
  shelf(338,2036,108,110)
  shelf(75,2164,68,55)
  shelf(73,2479,299,237)
  shelf(67,2740,124,129)
  shelf(325,2716,81,53)
  // Overhangs and dark slots in the face behind the falls.
  for(const [x,y,w,h] of [
   [227,426,125,291],[285,706,91,139],[271,1043,121,136],
   [56,1112,170,329],[56,1401,118,201],[20,1616,147,188],
   [305,1832,108,242],[62,1834,136,349],[70,2141,114,216],
   [253,2508,134,267],[69,2512,151,241],[81,2738,112,117]
  ]){
   const a=pen(x,y,w/110,h/198)
   a('#102c42',9,23,31,4,70,1,112,16,101,69,71,151,57,128,47,168,10,191,32,135,0,147,7,107)
   a('#204669',9,25,34,9,56,8,49,25,76,16,56,57,51,89,30,107,36,86,0,132,7,90)
   a('#305876',13,29,36,10,69,12,48,22,32,59,26,53,2,111)
   a('#163853',24,43,33,33,22,62,30,58,8,109)
   a('#406d80',10,32,34,11,43,10,33,25,31,18,28,31,18,33,4,74)
   a('#183c59',72,29,94,12,88,82,77,99,66,130,71,83,56,121)
   a('#2b5370',83,28,97,14,81,70,78,58,63,88)
   a('#112d48',47,190,55,161,74,137,81,97,96,91,97,134,75,171)
   a('#274967',61,150,80,108,91,104,77,127,74,147,47,179)
   if(h>163){
    const b=pen(x+w*.23,y+.61*h,w/117,h/346)
    b('#0b2c42',0,2,9,-10,26,-11,35,-19,59,-18,82,-1,60,12,25,27,28,11)
    b('#305977',0,2,9,-10,26,-11,35,-19,51,-16,36,-9,23,1)
    b('#5d8793',3,1,9,-9,29,-10,25,-7,10,-7)
    shrub(pen,x+w*.3,y+.598*h,w*.43,27,3,FernGrove.shade)
   }
  }
  // Taper the slabs at their toes into the shadow of the face.
  p('#142e4c',254,590,288,599,319,614,311,655,274,713,283,666,268,683,269,635)
  p('#24506b',267,622,290,618,294,638,274,658,285,628)
  p('#3d6986',281,633,264,645,269,625,287,624)
  p('#0c2c46',222,439,243,428,300,433,295,457,276,484,279,462,246,493)
  p('#365770',230,447,283,444,257,467,261,455,246,469)
  // Lobes of stone dividing the current. Keep these hard silhouettes
  // visible above the foam wherever an individual strand starts.
  for(const [x,y,w,h] of [
   [184,429,31,16],[277,428,33,23],[323,435,36,31],
   [70,620,53,29],[231,450,82,28],[264,441,34,19],[263,628,56,32],[152,630,29,23],[340,736,67,39],
   [44,1122,50,41],[103,1124,43,53],[123,1127,21,26],[152,1120,31,17],[238,1126,84,63],[257,1125,47,37],[301,1073,59,64],[63,1100,32,26],
   [26,1435,25,17],[68,1439,52,44],
   [72,1858,78,47],[151,1868,33,44],[89,1816,62,32],[189,1847,42,14],[227,1847,24,9],[314,1857,50,43],[364,1852,71,98],
   [382,2052,51,45],[400,2048,31,22],[98,2172,39,22],[84,2524,33,52],
   [127,2544,54,31],[151,2538,45,66],[280,2537,61,33],[308,2531,27,18],
   [323,2532,98,84],[58,2756,60,57],[110,2754,59,37],
   [349,2729,46,21],[372,2723,63,47]
  ]){
   boulder(pen,x,y,w,h,x%6===0)
   if(h>29){
    moss(g,x+2,y-h*.69,w*.77,min(18,h*.32))
    if(h>42)shrub(pen,x,y-h*.6,w*.73,h*.47,4,FernGrove.shade)
   }
  }
 }
 function water(g){
  beds(g)
  for(const c of curtains)chute(g,...c)
 }
 // The first landing is far enough from the waterfall for the pool to
 // settle. The shade below the headland turns jade towards the near bank.
 const level=2918
 function pool(g){
  const {box,noise,dot,oval}=SceneRaster.pens(g)
  const wash=g.createLinearGradient(0,level,0,3250)
  for(const [p,c] of [[0,'#103a63'],[.18,'#095378'],[.39,'#077581'],[.67,'#069f92'],[.91,'#4bc4a4'],[1,'#77c3a2']])wash.addColorStop(p,c)
  box(0,level,960,332,wash)
  // Reflections come from the cliff we just laid in. Shorter runs
  // break away as the water moves out of the gorge.
  const mirror=document.createElement('canvas')
  mirror.width=960;mirror.height=126
  mirror.getContext('2d').drawImage(g.canvas,0,level-126,960,126,0,0,960,126)
  for(let x=0;x<960;){
   const w=14+round(noise(x+42)*28)
   for(let j=1;j<124;){
    const h=1+round(noise(x+j)*1.7),sway=round((sin(3.4*j)+cos(.08*x+j))*(2+j*.13))
    g.globalAlpha=(1-j/124)*(.22+.32*noise(j+8))
    g.drawImage(mirror,x,124-j,w,2,x+sway,level+j,w+2,h)
    j+=h+round(noise(j+x*4)*(1+j/20))
   }
   x+=w
  }
  g.globalAlpha=1
  for(let i=0;i<1550;i++){
   const x=noise(i)*960,y=level+noise(i+18)*332
   const h=y<2990?1:2,w=3+noise(i+132)*(i%5?23:59)
   const c=i%3===0?'#05284b31':y<3070?'#74d7fc45':'#a8fac043'
   box(x,y,w,h,c)
   if(w>16){dot(x-w*.35,y+h,c,w*.4);dot(x+w*.87,y-1,c,w*.42)}
  }
  for(let i=0;i<230;i++){
   const v=noise(143+i)**1.7,x=240+(noise(i+541)-.5)*(301-190*v)
   const y=level+v*119,w=4+noise(i+24)*27
   g.globalAlpha=(1-v)*(.15+noise(i)*.62)
   box(x-w*.5,y,w,1+v,i%5?'#b9efff':'#ffffff')
   if(i%3)dot(x-w/3,y+2,'#94ecff',w*.66)
  }
  g.globalAlpha=1
  for(let i=0;i<62;i++){
   const x=117+noise(i+43)*670,y=3168+noise(i)*82,w=1+noise(i+6)*6
   oval(x,y+2,w+1,2,'#07646555');oval(x,y,w,1+w*.24,'#22716b88')
   dot(x-w+1,y-1,'#f9efae8a',w)
  }
 }
 function animate(g,t,cam){
  motion(g,t,cam)
  const {box,dot,noise}=SceneRaster.pens(g)
  if(cam<435){
   for(let i=0;i<32;i++){
    const u=(noise(i+33)+t*(.24+noise(i)*.33))%1
    g.globalAlpha=sin(u*3.14159)*.68
    dot(153+u*17+noise(i+41)*357,368+noise(i)*49,'#e5fbff',3+noise(i+48)*17)
   }
  }
  if(cam>level-540){
   for(let i=0;i<145;i++){
    const k=(noise(i+12)+t*(.32+noise(i)*.58))%1,y=level+noise(i+442)*327
    const x=noise(122+i)*960+7*k
    g.globalAlpha=sin(3.14159*k)*.6
    dot(x,y,'#c8ffff',1+noise(i*7)*14)
    if(i%12===0&&k>.34&&k<.66)box(x+1,y-2,1,5,'#fbffff')
   }
  }
  g.globalAlpha=1
 }
 return {water,pool,animate,chute,motion,veil}
})()
