/* The brass sight on Bellweather Peak. All distances below are in pixels
   on the same 2172 × 724 panorama, including the tiny marks that move.
   Looking back at the print needs only the light and time of the visit. */
window.PeakView=(()=>{
 'use strict'
 const {floor,round,min,max,abs,PI,sin,cos,atan2,hypot}=Math
 const tau=PI*2,W=2172,H=724
 const clamp=(x,l=0,h=1)=>min(h,max(l,x))
 const smooth=x=>(x=clamp(x),x*x*(3-2*x))
 const seed=i=>abs(sin(i*11.421+95.131)*74172.32)%1
 const make=(w,h)=>{
  const c=document.createElement('canvas')
  c.width=round(w);c.height=round(h)
  const g=c.getContext('2d')
  g.imageSmoothingEnabled=false
  return g
 }
 const fill=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 const disc=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,tau);g.fill()}
 function glow(g,x,y,r,ink){
  const a=g.createRadialGradient(x,y,0,x,y,r)
  a.addColorStop(0,ink);a.addColorStop(1,ink.slice(0,7)+'00')
  fill(g,x-r,y-r,2*r,2*r,a)
 }
 function line(g,color,w,...p){
  g.beginPath();g.moveTo(p[0],p[1])
  for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1])
  g.lineWidth=w;g.strokeStyle=color;g.stroke()
 }
 function text(g,str,x,y,h,c,face='Cedar,monospace',align='center'){
  g.font=h+'px '+face;g.textAlign=align;g.textBaseline='middle';g.fillStyle=c;g.fillText(str,x,y)
 }
 const home={x:1556,y:493,f:.94,r:200,h:106,label:'Home'}
 const marks=[
  {x:336,y:294,f:.37,r:144,h:82,label:'The railway bridge'},
  {x:672,y:552,f:.78,r:162,h:116,label:'The switchbacks'},
  {x:1145,y:320,f:.52,r:104,h:76,label:'The little island'},
  {x:1436,y:321,f:.64,r:65,h:63,label:'A single sail'},
  {x:1646,y:130,f:.2,r:90,h:104,label:'The relay'},
  {x:1289,y:57,f:.01,r:133,h:80,label:'The far ridge'},
  home
 ]
 function landmark(x,y,reach=1){
  let near=null,best=reach
  for(const m of marks){
   const d=hypot((m.x-x)/m.r,(m.y-y)/m.h)
   if(d<best){near=m;best=d}
  }
  return near
 }
 const sunset=m=>max(smooth((m-936)/158),smooth((539-m)/194))
 const night=m=>max(smooth((m-1058)/113),smooth((401-m)/104))
 function take(s,t){
  return {day:s.day,minute:floor(s.minute),air:ValleyDay.at(s).kind,fog:round(ValleyDay.at(s).fog*20)/20,rain:round(s.rain*10)/10,
    light:s.lamps?.bed!==false,at:round(t*10)/10,calm:!!s.calm}
 }
 // The cool, deep blues of the deck after dusk. Preserve the light on
 // the panes and snow caps. The small reflection on the water cools last.
 function landscape(img,card,detail=false){
  const [ox,oy,width,height]=detail?[1150,300,800,424]:[0,0,W,H]
  const g=make(width,height),n=night(card.minute),a=sunset(card.minute)*(1-n)
  g.drawImage(img,-ox,-oy,W,H)
  let pixels
  if(detail||a+n>.008)try{pixels=g.getImageData(0,0,width,height)}catch{
   fill(g,0,0,W,H,'rgba(12,23,77,'+(.76*n)+')')
  }
  if(pixels){
   const p=pixels.data
   for(let j=oy,k=0;j<oy+height;j++){
    const sky=clamp((260-j)/149),horizon=clamp(1-abs(j-103)/146)
    for(let x=ox;x<ox+width;x++,k+=4){
     const r=p[k],v=p[k+1],b=p[k+2],l=(r*.25+v*.53+b*.22)/255
     let lit=0
     if(j>427&&j<569&&x>1346&&x<1789){
      // The mullions slope into the head of the doorway. Preserve the
      // clerestory above, then let lamplight spill across the table,
      // plank edges and bent backs of the two deck chairs.
      const top=469+(x-1444)*.046
      const floor=520+(x-1444)*.077
      const window=x>1440&&x<1628&&j>top&&j<floor
      const transom=x>1500&&x<1600&&j>488-(x-1440)*.195&&j<top-2
      const bedroom=x>1662&&x<1713&&j>483&&j<517
      const spill=clamp(1-((x-1517)/167)**2-((j-495)/73)**2)
      const pool=clamp(1-((x-1688)/70)**2-((j-497)/44)**2)
      let light=spill*.37+pool*(card.light?.41:.07)
      if(j>floor-3&&j<floor+23&&x<1614)light=max(light,spill*.66)
      if(window)light=x<1467?.48:1
      if(transom)light=.75
      if(bedroom)light=card.light?1:.16
      if(detail&&x<1628&&card.lamps[x<1539?'music':'kitchen']===false)light*=.1
      lit=clamp((r-61)/135)*clamp((r-b+7)/67)*light
     }
     if(detail){
      // From the observatory the house is in the shade of the ridge.
      // Match the cool pines while keeping cedar and warm panes distinct.
      const timber=clamp((r-v+4)/58)*clamp((r-b+3)/65)
      if(n){
       const warm=max(lit,timber*.24)
       p[k]=r*warm+(1-warm)*(2+23*l*l)
       p[k+1]=v*warm+(1-warm)*(11+47*l*l+v*.07)
       p[k+2]=b*warm+(1-warm)*(25+54*l*l+b*.14)
      }else{
       p[k]=r*(.53+.44*timber)+6
       p[k+1]=v*(.68+.25*timber)+12
       p[k+2]=b*.6+19
      }
      continue
     }
     const cn=n*(1-lit),ca=a*(1-lit),c=1-cn-ca
     const blue=l*(.54+.29*sky)+l*l*.28
     p[k]  =r*c+cn*(7+blue*51+r*.035)+ca*(r*.84+63*l+73*horizon)
     p[k+1]=v*c+cn*(10+blue*87+v*.025)+ca*(v*.72+20*l+15*horizon)
     p[k+2]=b*c+cn*(35+blue*147+sky*11)+ca*(b*.72+18+13*horizon)
    }
   }
   g.putImageData(pixels,0,0)
  }
  if(detail)return g.canvas
  if(card.rain)fill(g,0,0,W,H,'rgba(26,39,74,'+(.18*card.rain)+')')
  if(n>.3)for(let i=0;i<89;i++){
   g.globalAlpha=n*seed(i+391)*.88
   fill(g,round(seed(i)*W),floor(seed(i+38)*59),1+(i%7===0),1,'#fff3cc')
  }
  g.globalAlpha=1
  return g.canvas
 }
 // The same cedar house from the brass sight, seen over the lake.
 // Keep the sky, water and bridge from this side of the ridge. The
 // contour follows the trees above the roof and the granite below it.
 const slope=[123,230,181,154,241,140,279,148,333,114,372,98,451,66,
  511,48,588,45,627,81,698,135,695,194,660,227,631,270,562,301,
  517,324,457,341,402,379,287,380,199,356,134,299]
 function homestead(img,lamps,dark){
  const card={minute:dark?1280:735,light:lamps.bed!==false,lamps}
  const tile=landscape(img,card,true)
  const g=tile.getContext('2d')
  // Upsample a small coverage mask for a soft tree line, including
  // browsers without support for filters on an offscreen canvas.
  const mask=make(28,15)
  mask.scale(mask.canvas.width/tile.width,mask.canvas.height/tile.height)
  mask.beginPath()
  for(let i=0;i<slope.length;i+=2)mask.lineTo(slope[i],slope[i+1])
  mask.closePath()
  mask.fill()
  g.globalCompositeOperation='destination-in'
  g.imageSmoothingEnabled=true
  g.drawImage(mask.canvas,0,0,tile.width,tile.height)
  return tile
 }
 let serviceClock=0
 function train(g,t,dark,gold){
  // The local pauses on every third crossing. Same train and service
  // clock as the deck, seen from the opposite side of the bridge.
  const elapsed=t%82,local=floor(t/82)%3===1
  const ease=u=>u<0?u-1:u<2?-1+u-u*u/4:0
  const phase=local?(elapsed<10?ease(elapsed-5):-ease(18-elapsed)):elapsed-6
  if(abs(phase)>5.5)return
  const car=ValleyRail.consist(dark?'night':gold?'gold':'day')
  const pos=round(303-phase*38)
  const path=[[105,334],[200,317],[261,305],[312,300],[366,296],[416,291]]
  function point(x){
   for(let j=1;j<path.length;j++)if(x<path[j][0]){
    const [a,b]=path[j-1],[c,d]=path[j]
    return round(b+(x-a)*(d-b)/(c-a))
   }
  }
  g.save()
  for(let x=max(pos-48,105);x<min(416,pos+48);x++){
   const y=point(x)
   g.globalAlpha=.95*smooth((x-105)/13)*smooth((416-x)/13)
   const u=round((pos+47-x)*205/95)
   g.drawImage(car,u,0,3,23,x,y-10,1,10)
   if((dark||gold)&&x===pos-47)glow(g,x-2,y-3,8,'#fff0a8ef')
  }
  g.restore()
 }
 function breathing(g,card,t,part=0,print=false){
  const n=night(card.minute),dusk=sunset(card.minute),dark=n>.5
  const sky=dark?'violet':dusk>.5?'morning':'blue'
  if(card.calm)t=2
  if(!card.calm&&!print)train(g,serviceClock,dark,dusk>.36)
  if(sin(t*1.89)>.05||card.calm){
   glow(g,1646,97,14,'#ff3b14d9')
   fill(g,1645,95,3,3,'#ffceb3')
  }
  for(const [x,y] of [[1507,482],[1583,488],[1698,499]]){
   if(x>1650&&!card.light)continue
   g.globalAlpha=.62*n+part*.35
   glow(g,x,y,52,'#ffa72bc8')
   glow(g,x,y,16,'#ffeb90c5')
  }
  g.globalAlpha=1
  // Small reflected flecks move across the sail's wake and the sun path.
  if(!card.calm)for(let i=0;i<101;i++){
   const y=round(276+(i*71)%151),sun=i%3
   const x=sun?1035+round(sin(i*27.316)*(8+(y-263)*1.36)):1431+round(sin(i*9.82)*66)
   if(y<282||x>935&&x<1286&&y>270&&y<365||x>1310&&y>375)continue
   const f=sin(i*7+t*1.92)
   if(f<.42)continue
   g.globalAlpha=(f-.42)*(card.air==='still'?.4:1.25)
   const len=2+floor(seed(i)*7)
   fill(g,x,y,len,1,dark?'#92cbff':'#ffffe3')
  }
  g.globalAlpha=1
  if(card.air==='cold'||n>.3)for(let i=0;i<11;i++){
   const p=(t*.055+i/11)%1
   g.globalAlpha=sin(p*PI)*.21
   glow(g,1674+14*p+43*p*p+5*sin(p*8+t*.82),389-89*p,9+p*31,dark?'#b2d4fe':'#f6f5e2')
  }
  g.globalAlpha=1
  // A high ribbon below the radio mast, a veil at lake level, and
  // ragged edges of cloud passing the cliff below the eyepiece.
  const mist=.32+card.fog*.54+card.rain*.27
  // Integer multiples of the scene's 0.75 px paint grid. This keeps
  // consecutive cloud tiles joined when the telescope pans or zooms.
  WeatherArt.bank(g,sky,0,W,127,90,67+t*1.86,.58*mist,867)
  WeatherArt.bank(g,sky,0,W,201,94,351+t*2.49,.51*mist,963)
  WeatherArt.bank(g,sky,0,W,343,202,214+t*6.1,(.17+.38*mist)*(1-part*.96),1230)
  WeatherArt.bank(g,sky,0,W,533,219,358+t*10.2,.57-part*.29,1023)
  WeatherArt.bank(g,sky,0,W,588,244,207+t*13,.85,834)
 }
 // Rings are cut into one brass casting. Sample them once when fitting
 // the aperture. Only the engraved diopter and its handle move in use.
 function brass(w,h,R,dim){
  const g=make(w,h),texture=g.createImageData(w,h),p=texture.data
  const brass=[185,125,62],gold=[242,198,121],dark=[37,28,27]
  const stops=[
   [1.000,[10,13,23]],[1.008,[19,23,31]],[1.012,[81,78,64]],[1.016,[17,15,21]],
   [1.019,[38,32,35]],[1.027,[9,10,13]],[1.031,[90,56,37]],[1.035,gold],
   [1.041,[133,84,42]],[1.044,dark],[1.046,[239,183,96]],[1.054,[120,74,35]],
   [1.058,[64,33,29]],[1.061,[204,154,79]],[1.068,[44,31,25]],[1.071,[13,11,18]],
   [1.079,[42,27,25]],[1.084,brass],[1.091,[247,193,108]],[1.095,[151,92,44]],
   [1.1,[194,141,71]],[1.158,[176,122,61]],[1.163,[241,187,96]],[1.168,[132,77,40]],
   [1.173,[212,156,76]],[1.18,[58,34,26]],[1.183,[23,19,19]],[1.19,[54,44,32]],
   [1.192,[105,87,56]],[1.21,[55,43,37]],[1.225,[17,16,20]],[1.23,[72,46,28]],
   [1.235,[150,97,50]],[1.24,[194,135,70]],[1.251,[100,61,37]],[1.254,[20,20,20]],
   [1.268,[14,13,17]],[1.27,[61,51,42]],[1.284,[22,21,25]],[1.34,[13,12,18]],
   [1.53,[35,29,28]],[2,[21,18,20]],[3,[22,20,22]]]
  const band=round(3*R)+2,table=new Uint8Array(band*3)
  let j=1
  for(let a=0;a<band;a++){
   const d=a/R
   while(j<stops.length-1&&stops[j][0]<d)j++
   const [a0,color0]=stops[j-1],[a1,color1]=stops[j]
   for(let n=0;n<3;n++)table[a*3+n]=color0[n]+clamp((d-a0)/(a1-a0))*(color1[n]-color0[n])
  }
  for(let y=0,k=0;y<h;y++)for(let x=0;x<w;x++,k+=4){
   const u=(x-w/2)/R,v=(y-h/2)/R,r=Math.sqrt(u*u+v*v)
   if(r<1)continue
   const a=atan2(v,u),ix=min(round(r*R),band-1)*3
   const tooth=r>1.19&&r<1.225?1+cos(a*376)*.38:1
   const face=r<1.26,grain=seed(k)*2-1
   const spec=.13*cos(a*5+1.3)+.16*cos(a*3+2)+.34*max(0,cos(a*8+3))**7
   const shine=face?.93-v*.18-u*.068+spec:.92-v*.065-u*.045
   const scratch=face?sin(1274*r+cos(14*a)*.08)*4+grain*10:grain*5
   for(let c=0;c<3;c++)p[k+c]=(table[ix+c]*shine*tooth+scratch)*(1-dim*(c===0?.38:c===1?.28:.06))
   p[k+3]=255
  }
  g.putImageData(texture,0,0)
  g.save()
  g.translate(w/2,h/2);g.scale(R/360,R/360)
  // Fine arcing scratches trail off just before the inner glass.
  for(let i=0;i<130;i++){
   const a=seed(i+92)*tau,r=391+seed(i+181)*30
   g.strokeStyle=i%3?'#4c26151f':'#fddc801f'
   g.lineWidth=.6+seed(i)*.9
   g.beginPath();g.arc(0,0,r,a,a+.014+.15*seed(i+32));g.stroke()
  }
  // Buffed screw heads with screwdriver scars on both halves of the tube.
  for(const a of [.47,-.47,PI+.47,PI-.47,1.32,-1.32,1.82,-1.82]){
   g.save();g.rotate(a);g.translate(470,0);g.rotate(.3+a*4)
   disc(g,0,1,14,'#090911')
   disc(g,0,0,13,'#66452d')
   disc(g,0,0,11,'#2a1d19')
   const grad=g.createLinearGradient(2,-10,0,10)
   grad.addColorStop(0,'#e3ad5b');grad.addColorStop(.4,'#815229')
   grad.addColorStop(.77,'#5c4027');grad.addColorStop(1,'#ad7130')
   disc(g,0,0,10,grad)
   fill(g,-9,-1,18,4,'#d4aa6872')
   fill(g,-9,-2,18,3,'#231318');g.restore()
  }
  for(let i=-50;i<=50;i++){
   g.save();g.rotate(i*.013)
   fill(g,-385,-.5,i%5===0?8:4,1,i%5===0?'#efd49d':'#a2794e')
   g.restore()
  }
  function curved(str,a,size,step){
   for(let i=0;i<str.length;i++){
    const theta=a+(i-(str.length-1)/2)*step
    g.save();g.rotate(theta);g.translate(-406,0);g.rotate(-PI/2)
    text(g,str[i],0,1.2,size,'#ffdf95a0','bold Georgia,serif')
    text(g,str[i],0,0,size,'#381c15','bold Georgia,serif');g.restore()
   }
  }
  curved('BELLWEATHER',.279,16,.043)
  curved('2846 M',-.209,16,.05)
  line(g,'#ffe09f94',2,-411,1,-401,-8,-407,-6,-397,1,-405,9,-411,1)
  line(g,'#2e1812',2,-412,0,-402,-9,-408,-7,-398,0,-406,8,-412,0)
  for(const a of [-.445,.56]){
   g.save();g.rotate(a);disc(g,-406,1,4,'#ffdd9b');disc(g,-406,0,4,'#492716');g.restore()
  }
  const fall=g.createRadialGradient(0,0,83,0,0,361)
  fall.addColorStop(0,'#0a131d00');fall.addColorStop(.55,'#0c101500')
  fall.addColorStop(.85,'#12152919');fall.addColorStop(.97,'#09081869')
  fall.addColorStop(1,'#130d12c8')
  disc(g,0,0,361,fall)
  g.restore()
  return g.canvas
 }
 function ring(g,f,portrait){
  g.save()
  // Engraved distance scale rotates past an ivory fiducial.
  g.beginPath();g.moveTo(0,0);g.arc(0,0,465,-.84,.84);g.closePath();g.clip()
  for(let i=0;i<=50;i++){
   g.save();g.rotate((f-i/50)*1.14)
   const l=i%10===0?11:i%5===0?8:5
   fill(g,393,.45,l,1.5,'#fff1ad87');fill(g,393,-.6,l,1.25,'#3d1f16')
   if(i%10===0){
    const number=['∞','8','5','3','2','1'][i/10]
    const h=i===0?18:14
    g.translate(411,0)
    if(portrait)g.rotate(-PI/2)
    text(g,number,0,1,h,'#ffe7a0a6','bold Georgia,serif')
    text(g,number,0,0,h,'#321d17','bold Georgia,serif')
   }
   g.restore()
  }
  g.restore()
  g.beginPath();g.moveTo(389,0);g.lineTo(375,-8);g.lineTo(375,8);g.closePath()
  g.strokeStyle='#301617';g.lineWidth=3;g.stroke();g.fillStyle='#ffedbf';g.fill()
  // A knurled brass finger rest just outside the collar.
  g.save();g.rotate((f-.5)*.93)
  fill(g,423,-36,19,72,'#120c12aa')
  fill(g,423,-34,16,68,'#382319')
  for(let j=-32;j<32;j+=4){
   fill(g,423,j,14,2,'#bc8c50')
   fill(g,424,j,7,1,'#ffdda1')
   fill(g,431,j+1,6,2,'#755029')
  }
  fill(g,425,-25,13,50,'#261916')
  fill(g,425,-25,12,49,'#a47d47')
  fill(g,426,-24,11,47,'#382921')
  g.translate(431.5,0);g.rotate(portrait?-PI/2:PI/2)
  text(g,'FOCUS',0,0,11.5,'#f4d995')
  g.restore()
 }
 function hair(g,f){
  g.save()
  const opacity=g.globalAlpha
  g.globalAlpha=.4*opacity
  for(let i=0;i<4;i++){
   g.rotate(PI/2)
   fill(g,21,0,19,1.7,'#14111d')
   fill(g,21,-1,19,1.1,'#fff3c7')
   fill(g,44,0,3,1,'#fff3c7')
  }
  g.globalAlpha=opacity*(.35+(1-f)*.35)
  g.strokeStyle='#fffcda';g.lineWidth=1.25
  for(let i=0;i<2;i++){
   g.beginPath();g.arc(0,0,16,i*PI+.35,i*PI+PI-.35);g.stroke()
  }
  g.restore()
 }
 function scope(host,s,api){
  const base=document.createElement('div')
  base.className='pv-scope'
  base.innerHTML='<canvas tabindex="0" role="application" aria-label="Bellweather Peak viewfinder. Drag the view or use the arrows to pan. Turn the brass ring, scroll, or press minus and plus to focus. Tap a landmark or press Space to look closer."></canvas><output class="pv-readout" aria-live="polite"></output>'
  host.append(base)
  const canvas=base.querySelector('canvas'),g=canvas.getContext('2d')
  const live=base.querySelector('output')
  let visit=take(s,0),dim=night(s.minute),source
  const keyset=new Set()
  let w,h,R,bezel,plate,raf,closed=false,drag,portrait
  let last=0,t=0,cue='',cueTime=0
  let x=908,y=288,tx=x,ty=y,f=.43,tf=f,half=340,target=null
  let old=null,steady=0,approach=0,found=false,post=false,detent=round(f*10)
  const resize=()=>{
   const b=base.getBoundingClientRect()
   if(!b.width||!b.height)return
   const scale=min(b.width,b.height)/628
   w=canvas.width=round(min(2100,b.width/scale))
   h=canvas.height=round(min(2100,b.height/scale))
   // Stand the casting upright on a tall phone so the view still fills
   // the screen. The scenery stays level and the collar turns sideways.
   portrait=h>w
   R=round(min(max(w,h)*.39,min(w,h)*.69))
   bezel=portrait?brass(h,w,R,dim):brass(w,h,R,dim)
   g.imageSmoothingEnabled=false
  }
  const resizeObserver=new ResizeObserver(resize)
  resizeObserver.observe(base)
  canvas.focus({preventScroll:true})
  function cueFor(str,seconds=3){
   live.textContent=cue=str
   cueTime=seconds
  }
  function focus(mark){
   if(!mark)return
   target=mark
   tx=mark.x;ty=mark.y;tf=mark.f
   api.fx('peg',.37)
  }
  function free(){
   target=null;tx=x;ty=y
   cueTime=0
  }
  function setFocus(z){
   tf=clamp(z);target=null
   const tick=round(tf*10)
   if(detent!==tick){
    detent=tick
    api.fx('click',.22)
   }
  }
  function click(a,b){
   const u=x+a*half/R,v=y+b*half/R,m=landmark(u,v,1.27)
   if(m)focus(m)
   else{
    free()
    tx=u;ty=v;tf=clamp((v-49)/479)
   }
  }
  function coord(e){
   const b=canvas.getBoundingClientRect()
   return [(e.clientX-b.left)*w/b.width-w/2,(e.clientY-b.top)*h/b.height-h/2]
  }
  canvas.onpointerdown=e=>{
   if(e.button!==0||drag)return
   canvas.focus({preventScroll:true})
   const [a,b]=coord(e)
   const dial=hypot(a,b)>.95*R
   canvas.setPointerCapture(e.pointerId)
   drag={id:e.pointerId,a,b,dial,x,y,f,side:(portrait?b:a)<0?-1:1,moved:false}
   canvas.style.cursor=dial?(portrait?'ew-resize':'ns-resize'):'grabbing'
  }
  canvas.onpointermove=e=>{
   const [a,b]=coord(e)
   if(!drag){
    canvas.style.cursor=hypot(a,b)>.95*R?(portrait?'ew-resize':'ns-resize'):landmark(x+a*half/R,y+b*half/R)?'zoom-in':'grab'
    return
   }
   if(drag.id!==e.pointerId)return
   const dx=a-drag.a,dy=b-drag.b
   if(hypot(dx,dy)<5&&!drag.moved)return
   if(!drag.moved){drag.moved=true;free()}
   if(drag.dial)setFocus(drag.f+(portrait?-dx:dy)*drag.side/R)
   else{
    tx=drag.x-dx*half/R
    ty=drag.y-dy*half/R
   }
  }
  canvas.onpointerup=e=>{
   if(!drag||e.pointerId!==drag.id)return
   const {a,b,dial,side,moved}=drag
   drag=null;canvas.style.cursor='grab'
   if(moved)return
   if(dial)setFocus(f-(portrait?atan2(-a,abs(b)):atan2(b,abs(a)))*side/1.14)
   else click(a,b)
  }
  canvas.onlostpointercapture=canvas.onpointercancel=()=>{drag=null;canvas.style.cursor='grab'}
  canvas.onwheel=e=>{
   e.preventDefault()
   setFocus(tf-clamp(e.deltaY*(e.deltaMode===1?.025:.00135),-.13,.13))
  }
  function bounds(){
   const a=min(half,w*half/(2*R)),b=min(half,h*half/(2*R))
   tx=clamp(tx,a+1,W-1-a);ty=clamp(ty,b+1,H-1-b)
   x=clamp(x,a+1,W-a-1);y=clamp(y,b+1,H-1-b)
  }
  function center(){
   if(target)return target
   const b=min(half,h*half/(2*R))
   let best=1.08,m=null
   for(const mark of marks){
    const height=clamp(mark.y,b,H-b)
    const d=hypot((x-mark.x)/mark.r,(y-height)/mark.h)
    if(d<best){m=mark;best=d}
   }
   return m
  }
  function inspect(dt){
   const k=keyset
   if(k.size){
    const dx=+k.has('arrowright')-k.has('arrowleft'),dy=+k.has('arrowdown')-k.has('arrowup')
    if(dx||dy){tx+=dx*dt*336;ty+=dy*dt*231}
    const df=+k.has('in')-k.has('out')
    if(df)setFocus(tf+df*dt*.57)
   }
   if(target){
    tx=target.x;ty=target.y;tf=target.f
   }
   half=min(438-112*f-62*approach,357*max(1,2*R/h))
   bounds()
   const ease=s.calm?1:1-Math.exp(-dt*(drag?34:target?5.4:12))
   x+=(tx-x)*ease;y+=(ty-y)*ease;f+=(tf-f)*ease
   const m=center(),defocus=abs(f-(m?.f??clamp((y-70)/475)))
   const settling=hypot(tx-x,ty-y)<8&&defocus<.109&&!drag&&!k.size
   if(m!==old||!settling)steady=0
   const before=steady
   if(m&&settling)steady+=dt
   old=m
   const appear=m&&(target||m===home)&&steady>.24
   const amount=appear?(m===home?1:.56):0
   approach+=(amount-approach)*(s.calm?1:1-Math.exp(-dt*2.05))
   if(before<.48&&steady>=.48){
    cueFor(m===marks[2]&&s.discover.visits?.includes('island')?'One Pine Island':m.label,2.8)
    if(m===home&&!found){
     found=true
     if(!s.discover.peakCard){
      post=true
      const card=s.discover.peakCard=take(s,t)
      Journal.remember(s,'peakCard',message(card))
      api.save()
      api.fx('page',.48)
     }
     api.note(62,.26,'bell')
    }
   }
   if(post&&m===home&&before<1.82&&steady>=1.82){
    cueFor('I tucked a postcard into my journal.',4.2);post=false
   }
   return {m,defocus}
  }
  function scene(defocus){
   const ratio=R/half,px=w/2-x*ratio,py=h/2-y*ratio
   g.save()
   g.translate(round(px),round(py));g.scale(ratio,ratio)
   g.drawImage(plate,0,0)
   breathing(g,visit,t,approach)
   g.restore()
   // The split prism in the middle of the glass doubles the image
   // above the centerline. Turning the ring brings the two halves home.
   if(defocus>.095){
    const diff=smooth((defocus-.095)*2.7)
    const off=round((f-(old?.f??.5))*R*.046)
    g.save()
    g.globalAlpha=diff*.18
    g.drawImage(canvas,round(off*.29),0)
    g.globalAlpha=diff*.83
    g.beginPath();g.arc(w/2,h/2,.146*R,PI,2*PI);g.clip()
    g.drawImage(canvas,off,0)
    g.restore()
   }
   g.save();g.translate(w/2,h/2)
   if(portrait)g.rotate(PI/2)
   g.drawImage(bezel,-bezel.width/2,-bezel.height/2)
   g.scale(R/360,R/360)
   ring(g,f,portrait)
   g.restore()
   g.save();g.translate(w/2,h/2);g.scale(R/360,R/360)
   g.save();g.globalAlpha=1-approach
   hair(g,1-defocus);g.restore()
   if(cueTime>0){
    const yy=min(278,180*h/R-38)
    const size=17
    g.globalAlpha=clamp(cueTime*1.9)
    g.shadowColor='#100913';g.shadowBlur=4
    text(g,cue,0,yy+2,size,'#181018')
    text(g,cue,0,yy,size,'#fff5cf')
   }
   g.restore()
  }
  function draw(now){
   if(closed)return
   raf=requestAnimationFrame(draw)
   if(!plate||!R||now-last<26||!base.isConnected)return
   const dt=min(.066,max(.001,(now-last)/1000))
   last=now;t+=dt;cueTime-=dt
   if(abs(s.minute-visit.minute)>=6){
    visit=take(s,t)
    plate=landscape(source,visit)
    const light=night(visit.minute)
    if(abs(light-dim)>.19){dim=light;resize()}
   }
   const {defocus}=inspect(dt)
   scene(defocus)
  }
  function reply(e){
   const key=e.key.toLowerCase()
   if(['-','_','s'].includes(key))return 'out'
   if(['=','+','w'].includes(key))return 'in'
   return ({a:'arrowleft',d:'arrowright'})[key]||key
  }
  function release(e){keyset.delete(reply(e))}
  function stop(){keyset.clear();drag=null}
  window.addEventListener('keyup',release)
  window.addEventListener('blur',stop)
  function load(img){
   if(closed)return
   if(!img){api.close();api.toast('The view is hidden by cloud.');return}
   source=img;plate=landscape(img,visit)
   raf=requestAnimationFrame(draw)
  }
  const img=Scene.art('valley')
  if(img)load(img)
  else Scene.load('valley').then(load)
  return {key(e){
   if(e.target instanceof HTMLButtonElement&&[' ','Enter'].includes(e.key))return false
   const k=reply(e)
   if(k==='j'){if(!e.repeat){stop();api.journal('finds',s.discover.peakCard?'peakCard':undefined)}return true}
   if(k===' '||k==='enter'){
    if(!e.repeat){
     const m=center()||landmark(x,y,2.3)
     if(m)focus(m)
     else setFocus((y-57)/472)
    }
    return true
   }
   if(k==='home'||k==='end'){
    free();tx=k==='home'?0:W;return true
   }
   if(/^arrow/.test(k)||k==='in'||k==='out'){
    if(!keyset.has(k)){
     free();keyset.add(k)
     if(k==='in'||k==='out')setFocus(tf+(k==='in'?.044:-.044))
     else{
      tx+=({arrowleft:-19,arrowright:19})[k]||0
      ty+=({arrowup:-16,arrowdown:16})[k]||0
     }
    }
    return true
   }
   return false
  },destroy(){
   closed=true;cancelAnimationFrame(raf);resizeObserver.disconnect()
   window.removeEventListener('keyup',release);window.removeEventListener('blur',stop)
  }}
 }
 // Postcards are reconstructed on demand. Keep the first viewing's
 // weather, windows and cloud positions even when the house changes.
 function message(card){
  const m=card.minute
  if(night(m)>.43)return 'The whole shore was dark. Then I saw the light over our deck.'
  if(card.fog>.4)return 'The clouds opened for a moment. There was our little deck.'
  if(card.rain>.36)return 'I could see the rain down by the lake. I hope I shut the windows.'
  if(m<535)return 'Morning on the roof. I could almost smell the coffee.'
  if(m>993)return 'Just before the sun went down, our windows turned to gold.'
  return 'All that climbing. And the first thing I looked for was home.'
 }
 function picture(img,card){
  const c=make(644,400)
  fill(c,0,0,644,400,'#e3c998')
  fill(c,1,1,641,395,'#f7e9c8')
  c.save()
  c.beginPath();c.rect(15,15,614,335);c.clip()
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
  c.scale(.66,.66);c.translate(-933,-56)
  c.drawImage(landscape(img,card),0,0)
  breathing(c,card,card.at,1,true)
  c.restore()
  fill(c,16,357,612,1,'#b17848')
  text(c,'B E L L W E A T H E R    P E A K',23,376,17,'#613923','bold Georgia,serif','left')
  text(c,'2,846 m',619,376,17,'#824330','bold Georgia,serif','right')
  for(let i=0;i<2654;i++)fill(c,round(seed(i)*644),round(seed(i+1721)*400),1,1,i%3===0?'#faf0eb44':'#5c270c0d')
  return c.canvas
 }
 function write(card){
  const g=make(644,400),ink='#664833',pencil='#3a4650'
  const a=g.createLinearGradient(24,0,455,562)
  a.addColorStop(0,'#f4dfae');a.addColorStop(.38,'#f6e7c7');a.addColorStop(1,'#e5c596')
  fill(g,0,0,644,400,a)
  for(let i=0;i<4283;i++)fill(g,round(seed(i)*644),round(seed(i+1721)*400),1+i%2,1,'#825f381c')
  fill(g,348,105,1,243,'#ba875e')
  for(let y=184;y<350;y+=50)fill(g,381,y,231,1,'#a8805c')
  text(g,'P O S T    C A R D',30,44,22,ink,'bold Georgia,serif','left')
  text(g,'BELLWEATHER  /  DAY '+card.day+'  /  '+UI.clock(card.minute),30,82,16,'#955936','Cedar,monospace','left')
  // A perforated stamp cut from a two-color impression of the ridge.
  fill(g,526,20,92,104,'#fff2d2')
  for(let i=0;i<14;i++){
   for(const y of [19,125])disc(g,527+i*7,y,2.25,'#ecd4a7')
   for(const x of [525,619])disc(g,x,20+i*8,2.25,'#e4c696')
  }
  fill(g,533,27,78,90,'#266373')
  disc(g,588,52,13,'#eda457')
  for(let x=0;x<78;x++){
   const y=round(min(39+abs(x-27)*1.25,60+abs(x-62)*.76,57+abs(x-9)*1.34)+sin(x*2))
   fill(g,533+x,y,1,98-y,'#f6e2ad')
   const z=round(y+clamp(2+sin(x*.7)*5+abs(x-28)*.25,1,14))
   fill(g,533+x,z,1,max(0,98-z),x>26?'#467f80':'#e18d55')
  }
  text(g,'2 8 4 6',572,107,12,'#ffe8ae')
  g.save();g.translate(471,72);g.rotate(-.24)
  g.strokeStyle='#7447289c';g.lineWidth=2
  for(const r of [44,38]){
   g.beginPath();g.arc(0,0,r,0,tau);g.stroke()
  }
  for(let i=-1;i<=1;i++){
   g.beginPath();g.moveTo(48,i*9)
   for(let x=48;x<123;x+=2)g.lineTo(x,i*9+sin((x-48)*.105)*4)
   g.stroke()
  }
  text(g,'SUMMIT',0,-11,14,'#744728b3')
  text(g,'DAY '+card.day,0,12,13,'#744728b3')
  g.restore()
  const cursive='italic 22px Georgia,serif'
  g.font=cursive
  const lines=[]
  let row=''
  for(const word of message(card).split(' ')){
   const next=row?row+' '+word:word
   if(g.measureText(next).width>283){lines.push(row);row=word}
   else row=next
  }
  lines.push(row)
  g.save();g.translate(34,153);g.rotate(-.032)
  for(const [i,s] of lines.entries()){
   g.fillStyle=pencil;g.textAlign='left';g.fillText(s,0,i*35)
  }
  g.translate(143,lines.length*35+31)
  g.rotate(.21)
  // A tiny muddy paw in lieu of a signature.
  for(const [x,y,r] of [[-17,-8,5],[-6,-15,5],[5,-15,5],[16,-9,5],[-6,4,8],[6,4,8],[0,0,9]])
   disc(g,x,y,r,'#874825a2')
  g.restore()
  text(g,'Home',393,169,23,pencil,'italic Georgia,serif','left')
  text(g,'The cedar house',393,218,22,pencil,'italic Georgia,serif','left')
  text(g,'above the lake',393,268,22,pencil,'italic Georgia,serif','left')
  text(g,'Cedar Lake  ·  From the summit',28,371,14,'#997153','Georgia,serif','left')
  return g.canvas
 }
 const prints=new WeakMap()
 function print(card,cb){
  if(prints.has(card)){cb(prints.get(card));return}
  function finish(img){
   if(!img)return
   if(!prints.has(card))prints.set(card,picture(img,card))
   cb(prints.get(card))
  }
  const img=Scene.art('valley')
  if(img)finish(img)
  else Scene.load('valley').then(finish)
 }
 function read(s,api){
  const card=s.discover.peakCard
  api.fx('page',.6)
  api.page('Bellweather postcard',host=>{
   const root=document.createElement('section')
   root.className='pv-card'+(s.calm?' calm':'')
   const b=document.createElement('button')
   b.type='button';b.setAttribute('aria-pressed','false')
   b.setAttribute('aria-label','Home from Bellweather Peak. Turn postcard over.')
   b.title='Turn postcard over'
   const front=make(644,400),back=write(card)
   fill(front,0,0,644,400,'#f7e9c8')
   print(card,img=>front.drawImage(img,0,0))
   b.append(front.canvas,back)
   root.append(b);host.append(root)
   function turn(){
    const next=b.getAttribute('aria-pressed')==='false'
    b.setAttribute('aria-pressed',String(next))
    b.setAttribute('aria-label',next?message(card)+' Turn postcard over.':'Home from Bellweather Peak. Turn postcard over.')
    api.fx('page',.58)
   }
   b.onclick=turn
   return {key(e){
    if(e.target instanceof HTMLButtonElement&&[' ','Enter'].includes(e.key))return false
    if([' ','Enter','ArrowRight','ArrowLeft'].includes(e.key)){if(!e.repeat)turn();return true}
    return false
   }}
  },'discover')
  return true
 }
 function keepsakes(s){
  const p=s.discover.peakCard
  if(!p)return []
  return [{id:'peakCard',kind:'Postcard',title:'Home from Bellweather',room:'crest',day:p.day,minute:p.minute,note:message(p),
   controls:[{label:'Read postcard',run:read},{label:p.pin?'Take off fridge':'Pin to fridge',run(s,api){
    p.pin=!p.pin;api.fx('click',.41)
   }}],
   paint(g){
    print(p,img=>{
     g.save()
     g.translate(56,44);g.rotate(-.082)
     fill(g,-48,-26,98,61,'#64402133')
     g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high'
     g.drawImage(img,-49,-31,98,61);g.restore()
    })
   }
  }]
 }
 let tinyCard,cardKey
 function pin(g,s,v,t,night){
  const p=s.discover.peakCard
  if(s.room!=='kitchen'||!p?.pin)return
  if(cardKey!==p){
   cardKey=p;tinyCard=null
   print(p,img=>{
    if(cardKey!==p)return
    const c=make(58,36)
    c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(img,0,0,58,36)
    fill(c,0,0,58,36,'#b26c2e33')
    tinyCard=c.canvas
   })
  }
  if(!tinyCard)return
  g.save();g.translate(262.5,201);g.rotate(.068)
  fill(g,-21,-11.25,45,28.5,'#4b1c1296')
  fill(g,-21.75,-12.75,44.25,27.75,'#845430')
  g.imageSmoothingEnabled=false
  g.drawImage(tinyCard,-21.75,-13.5,43.5,27)
  if(night)fill(g,-21.75,-13.5,43.5,27,s.lamps.kitchen===false?'#17103c86':'#9039183d')
  disc(g,.75,-10.5,4.5,'#3d2216')
  disc(g,0,-12,4.5,'#194141')
  disc(g,0,-12.75,3.75,night?'#25605a':'#2f8d83')
  fill(g,-2.25,-15,2.25,1.5,night?'#b1a068':'#e0fbc3')
  g.restore()
 }
 Discover.add({keepsakes,under:pin,
  tick(s,v){if(s.room==='crest')serviceClock=v.t},
  items(s,A){
   if(s.room==='kitchen'&&s.discover.peakCard?.pin)A('peakPost','Read postcard',235,181,54,40,283,314,'up')
  },
  use(id,s,api){if(id==='peakPost'&&s.discover.peakCard)return read(s,api)}
 })
 function open(s,api){
  api.fx('plug',.43)
  api.show('Bellweather Peak',host=>scope(host,s,api))
 }
 return {open,homestead}
})()
