/* Air, glass and water share the valley forecast. The moving sheets of
   cloud are drawn BETWEEN the ridge, the line and the near spruce, never
   across the wood frame. Close-up photographs retain their own weather. */
window.WeatherArt=(()=>{
 'use strict'
 const {abs,round,floor,sin,cos,PI,min,max,sqrt}=Math
 const clamp=u=>min(1,max(0,u)),smooth=u=>(u=clamp(u),u*u*(3-2*u))
 const random=n=>abs(sin(n*22.29+325.07)*99137.8)%1
 const snap=SceneRaster.snap
 const air=s=>s?.discover&&window.ValleyDay?.at(s)
 const colors={
  morning:[[255,234,203],[226,198,188],[163,156,180],[97,116,155]],
  blue:[[245,252,255],[205,229,248],[146,190,221],[73,124,166]],
  violet:[[152,182,218],[96,132,177],[55,93,145],[15,45,88]],
  cloud:[[164,182,205],[110,136,168],[59,80,119],[23,34,75]],
  thunder:[[93,112,163],[72,87,139],[36,50,105],[8,14,53]]
 }
 function sheet(w,h){
  const canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h
  const c=canvas.getContext('2d')
  c.imageSmoothingEnabled=false
  return c
 }
 function wash(g,x,y,w,h,start,end){
  const fill=g.createLinearGradient(x,y,x,y+h)
  fill.addColorStop(0,start);fill.addColorStop(1,end)
  g.fillStyle=fill;g.fillRect(x,y,w,h)
 }
 function radial(g,x,y,w,h,ink){
  g.save();g.translate(x,y);g.scale(w,h)
  const fill=g.createRadialGradient(0,0,0,0,0,1)
  fill.addColorStop(0,ink);fill.addColorStop(1,ink.slice(0,7)+'00')
  g.fillStyle=fill;g.fillRect(-1,-1,2,2);g.restore()
 }
 // A periodic noise field in several scales. Keep the light aligned to
 // the top of each bank, and quantize its ramp to the landscape palette.
 const noise=Float32Array.from({length:65536},(_,i)=>random(i)-.5)
 function sample(x,y,n){
  const j=floor(x),k=floor(y),u=smooth(x-j),v=smooth(y-k)
  const a=(k&255)*256,b=(k+1&255)*256,i=j&n,l=j+1&n
  return (noise[a+i]*(1-u)+noise[a+l]*u)*(1-v)+(noise[b+i]*(1-u)+noise[b+l]*u)*v
 }
 const banks={}
 function mist(ink){
  if(banks[ink])return banks[ink]
  const w=768,h=141,c=sheet(w,h),im=c.createImageData(w,h),p=im.data
  const palette=colors[ink]
  for(let i=0;i<w;i++){
   const a=i/w,top=.28+sample(8*a,15,7)*.22+sample(32*a,132,31)*.115
   for(let j=0;j<h;j++){
    const q=j/h,y=q-top
    if(y<-.22||q>.98)continue
    const n=sample(a*8,q*6+12,7)*.45+sample(a*32,q*13,31)*.20+
      sample(a*64,q*23,63)*.09+sample(a*128,q*56,127)*.035
    const level=y+n*.47
    const density=smooth((level+.19)*3.98)*smooth((1-q+n*.56)*2.85)
    if(density<=0)continue
    const shade=round(clamp(.31+level*.43+n*.87-.137*cos(21*level)+y*.09+sample(a*128,j,127)*.041)*24)/8
    const m=min(2,floor(shade)),t=shade-m,k=(i+j*w)*4
    for(let z=0;z<3;z++)p[k+z]=palette[m][z]*(1-t)+palette[m+1][z]*t
    p[k+3]=round(255*density)
   }
  }
  c.putImageData(im,0,0)
  return banks[ink]=c.canvas
 }
 // Each tile begins exactly where the last one ends on the final grid.
 function bank(g,ink,x,w,y,h,offset,alpha,period=576){
  if(alpha<.012)return
  const img=mist(ink)
  const left=x+((offset%period+period)%period)-period
  g.save();g.globalAlpha*=clamp(alpha);g.imageSmoothingEnabled=false
  g.beginPath();g.rect(x,min(y,y+h),w,abs(h));g.clip()
  for(let i=left;i<x+w;i+=period)g.drawImage(img,snap(i),snap(y),period,h)
  g.restore()
 }
 function cloudInk(night,gold){return night?'violet':gold?'morning':'blue'}
 function prismatic(g,cx,y,r){
  const ring=g.createRadialGradient(cx,y,r*.865,cx,y,r)
  for(const [p,c] of [[0,'#e4cfff00'],[.39,'#ccbbff10'],[.52,'#afddff36'],[.60,'#b7ffd935'],[.71,'#ffeea83e'],[.81,'#ff997e40'],[1,'#ff927100']])ring.addColorStop(p,c)
  g.fillStyle=ring;g.fillRect(cx-r,y-r,r*2,r)
 }
 function forks(g,x,y,h){
  g.save();g.translate(x,y)
  radial(g,0,0,h*1.14,h*.52,'#ced5ffcd')
  radial(g,6,h*.6,h*.27,h*.45,'#b7c3f36b')
  const step=h/80
  for(const [start,end,d,seed] of [[0,74,0,971],[23,58,-1,157],[43,68,1,118],[13,29,1,313]]){
   let x=0
   for(let i=0;i<end;i++){
    if(i<start){x+=sin(971+i*3.6)+cos(i*.41)*.94;continue}
    const next=x+sin(seed+i*3.6)+cos(i*.41)*.94+d*.83
    g.fillStyle=d?'#e3f4ff8d':'#fffaff'
    g.fillRect(snap(step*min(x,next)),snap(i*step),max(.75,snap((abs(x-next)+(d?.42:.99))*step)),max(.75,snap(step)))
    x=next
   }
  }
  g.restore()
 }
 // Steady rain falls from a cloud too, only a thinner one than a storm's.
 const cover=w=>max(w.storm||0,clamp(((w.rain||0)-.35)*1.15))
 // True sky between the mountain and the relay. All proportions are
 // relative to the horizon, never to the position of the player.
 function high(g,w,t,night,gold,left,width,center,horizon,high){
  if(!w)return
  g.save()
  const cloud=cover(w)
  if(cloud>.01){
   const a=night?.75:.98
   g.globalAlpha=cloud*a
   wash(g,left,high,width,horizon-high,night?'#070928':'#152148',night?'#13184800':'#4c659800')
   g.save();g.translate(0,high+horizon);g.scale(1,-1)
   bank(g,night?'thunder':'cloud',left,width,high-(horizon-high)*.025,(horizon-high)*1.56,center+t*(8+11*w.wind),1)
   g.restore()
   if(w.flash){
    g.globalAlpha=w.flash
    forks(g,center-41,high+(horizon-high)*.29,(horizon-high)*.7)
    radial(g,center-47,high+(horizon-high)*.52,width*.25,horizon-high,'#9caaff55')
   }
  }
  if(!night&&w.heat>.01){
   g.globalAlpha=w.heat
   wash(g,left,high,width,horizon-high,'#ff9c2808','#ffe28c6b')
   wash(g,left,horizon,width,(horizon-high)*.71,'#ffe28c6b','#ffe28c00')
   radial(g,center+95,high+(horizon-high)*.42,165,90,'#ffd96875')
  }
  // A rainbow has to wait for the sun.
  const bow=night?0:w.dew*clamp(((w.daylight??1)-.45)*2)
  if(bow>.01){
   g.globalAlpha=bow
   prismatic(g,center+48,horizon+26,(horizon-high)*.99)
  }
  g.restore()
 }
 // Mist below the relay and above the crests of the nearest trees.
 function low(g,w,t,night,gold,left,width,cx,h,stretch){
  if(!w)return
  const density=max(w.fog,w.dew*.19,w.cold*.24,w.storm*.36)
  if(density<.01)return
  const ink=cloudInk(night,gold&&!w.cold&&!w.storm)
  const y=h-stretch*(.24+.35*w.fog)
  bank(g,ink,left,width,y,stretch*1.13,cx-113+t*1.77,density)
  bank(g,ink,left,width,y+stretch*.19,stretch*.74,cx+51+t*3.2,density*.79,426)
 }
 function middle(g,w,t,night,gold,left,width,cx,h,stretch){
  if(!w||w.fog<.02)return
  bank(g,cloudInk(night,gold),left,width,h-stretch*.21,stretch*.69,cx+t*3.7,w.fog*.62)
 }
 // Looking down from the house, most of the fog sits in the hollow.
 // Keep the bridge visible above it, including through the binoculars.
 const hillside=w=>w?.fog?{...w,fog:w.fog*.56}:w
 function inside(g,s,t,night,layer){
  const w=hillside(air(s))
  if(!w)return
  const gold=!night&&(s.minute<510||s.minute>1020)
  const [x,y,z,l]=s.room==='music'?[515,103,24,81]:s.room==='kitchen'?[490,100,46,68]:[510,106,23,110]
  if(layer===0)high(g,w,t,night,gold,100,760,x,y,z)
  else if(layer===1)low(g,w,t,night,gold,100,760,x,y,l)
  else if(layer===2)middle(g,w,t,night,gold,100,760,x,y+18,l)
 }
 // A second wisp crosses the road and disappears behind the tree line.
 function inlet(g,s,t,night,layer,offset){
  const w=s.air||air(s)
  if(!w)return
  const gold=!night&&(s.minute<510||s.minute>1020),x=719+offset
  if(layer==='sky')high(g,w,t,night,gold,-210,1880,x,144,0)
  if(layer==='coast')low(g,w,t,night,gold,-210,1880,x,164,196)
  if(layer==='back')middle(g,w,t,night,gold,-210,1880,x,210,130)
 }
 function deck(g,s,t,night,peak,layer,weather=air(s)){
  const w=hillside(weather)
  if(!w)return
  const gold=!night&&(s.minute<510||s.minute>1020),x=peak+530
  if(layer===0)high(g,w,t,night,gold,0,1920,x,145,30)
  if(layer===1)low(g,w,t,night,gold,0,1920,x,147,164)
  if(layer===2)middle(g,w,t,night,gold,0,1920,x,203,190)
 }
 // Condensation is on the glass itself. An opening or a sliding panel
 // removes its droplets with it. The long traces catch the room lamps.
 const panes={
  gameroom:[[261,24,80,220],[351,24,113,220],[474,24,132,220],[617,24,95,220]],
  bed:[[290,25,51,137],[353,25,251,197],[614,25,81,199]],
  kitchen:[[310,47,100,67],[420,47,144,67],[572,47,98,67]],
  music:[[213,25,124,110],[351,25,112,196],[474,25,129,196],[617,25,136,120]]
 }
 function beads(g,w,t,night,panes,slide){
  const cold=w.cold,dew=max(w.dew,cold*.74,w.storm*.73)
  if(dew<.02)return
  let n=0
  for(const [u,y,b,h] of panes){
   const x=snap(u-(u===474?slide:0)),end=y+h
   // Frost halos near the sliding edge must stop at the glass even
   // when the pane has moved left and part of the doorway is open.
   g.save();g.beginPath();g.rect(x,y,b,h);g.clip()
   if(cold>.08){
    g.globalAlpha=cold*.75
    wash(g,x,end-h*.31,b,h*.31,'#80d6ef00',night?'#92bfddb0':'#c9f7ffb7')
    for(const k of [x,x+b]){
     radial(g,k,end,61,82,night?'#85afd6b4':'#c5eaffda')
     radial(g,k,y+6,25,h*.9,'#b8ebf472')
    }
    // Slight variation at the drying edge and between individual beads.
    for(let i=0;i<b;i++){
     const f=random(n+i*3),a=x+i
     const d=(f*5+sin(i*.27)*1.9+cos(i*.088)*2.2+4)*(h/210)
     g.fillStyle=i%3?'#cef7ff3a':'#fff7db47'
     g.fillRect(snap(a),snap(end-d),1.5,snap(d))
    }
   }
   const m=round(b*h/367)
   for(let j=0;j<m;j++,n++){
    const fx=random(n+331),fy=random(n*7),f=random(n-43)
    const p=(t/(6+random(n)*6)+fy)%1,moving=n%9===4
    const a=snap(x+2+fx*(b-5))
    const d=fy*(h-8)+3
    const r=snap(y+(moving?d*.61+smooth((p-.36)/.37)*min(59,h*.34):d))
    const damp=clamp(.24+cold*.22+abs(fx-.5)*.96)
    g.globalAlpha=dew*damp*(moving?min(1,(1-p)*7,p*6):1)
    const large=(f>.76||moving)
    if(moving&&p>.38){
     const len=min(30,r-y-d*.61)
     if(len>0)wash(g,a,r-len,1.5,len,'#f2fbff00','#e9fbff73')
    }
    // By day a drop holds the sky. A dark body reads as a speck of dirt.
    g.fillStyle=night?'#071e38ac':'#2c6fa87a';g.fillRect(a-.75,r-.75,large?3:1.5,large?3.75:2.25)
    if(large){
     g.fillStyle='#86cee4bf';g.fillRect(a,r,1.5,2.25)
     g.fillStyle='#e2fcffcf';g.fillRect(a,r+2.25,1.5,.75)
    }
    g.fillStyle=night?'#b4e2ff':'#ffffff';g.fillRect(a-.75,r-.75,large?1.5:.75,.75)
   }
   g.restore()
  }
 }
 function glass(g,s,t,night,slide){
  const w=air(s)
  if(!w)return
  beads(g,w,t,night,panes[s.room],s.room==='music'?118*slide*slide*(3-2*slide):0)
 }
 // This bank of weather is just outside the porch. Hang drops from
 // the eave, keeping their arc behind the foreground beams and railing.
 function eaves(g,s,t,night){
  const w=air(s)
  if(!w)return
  const drops=max(w.dew,w.storm*.48)
  if(drops<.02)return
  g.save()
  for(let i=0;i<32;i++){
   const x=snap(80+random(i*11)*1760),p=(t/(1.98+random(i)*3.6)+random(i*13))%1
   const f=clamp((p-.69)/.31)
   const y=snap(35+227*f*f),h=snap(5*p+5*f)
   g.globalAlpha=drops*(night?.37:.69)
   g.fillStyle='#2348647c';g.fillRect(x-.75,y,2.25,h+2.25)
   g.fillStyle=night?'#a2cbe6':'#f6feff';g.fillRect(x,y+1.5,1.5,h+.75)
   g.fillRect(x-.75,y+h,2.25,1.5)
  }
  g.restore()
 }
 function rings(g,x,y,r,a,night){
  g.save();g.globalAlpha=a
  for(const [u,v] of [[0,0],[.24,.48],[.43,.92],[.71,1.59]]){
   const l=r*(1-u)
   g.fillStyle=night?'#b2daffb8':'#fffae4d6'
   g.fillRect(snap(x-l),snap(y-v*r*.107),snap((1-u)*r*.26),.75)
   g.fillRect(snap(x+l-r*.23),snap(y-v*r*.107),snap((1-u)*r*.26),.75)
   g.fillStyle='#14375389'
   g.fillRect(snap(x-l),snap(y+v*r*.107),snap((1-u)*r*.3),.75)
   g.fillRect(snap(x+l-r*.22),snap(y+v*r*.107),snap((1-u)*r*.3),.75)
  }
  g.restore()
 }
 // Reuse the painted bank, with foreground posts and the rod left dry.
 // Each scanline picks up a small ripple, shortest towards the horizon.
 function mirrorLake(g,base,w,t){
  g.save()
  g.beginPath();g.rect(0,122,960,58);g.rect(0,179,231,22);g.rect(319,179,559,56);g.clip()
  for(let j=0;j<119;j++){
   const y=122+j*.75
   const k=j/119
   const d=sin(t*.98+j*.45)*k*3+sin(t*1.16+j*8.37)*.89
   const x=round(15+max(0,y-156)*2.97),end=round(min(943,939-(y-121)*1.45))
   const u=round(122*4/3-1-j*1.09)
   g.globalAlpha=w.still*(.77+.07*cos(j*38))*(1-smooth(k*.98))
   g.drawImage(base,round(x*4/3),u,round((end-x)*4/3),1,x+snap(d),snap(y),end-x,.75)
  }
  g.restore()
 }
 // The lake painting is a single plate. Build a native-grid matte from
 // the actual tree silhouettes, keeping both shores and their reflections
 // in front of haze. The plate never changes as the clouds drift past.
 let bankMask,weatherLayer
 function shore(){
  if(bankMask)return bankMask
  const c=sheet(1280,196)
  // Tops of the two near stands of spruce on either side of the cove,
  // in plate pixels. Keep the dense core solid, feather the outer spray.
  const stand=[[0,-40],[34,-2],[84,-1],[128,49],[157,22],[183,70],[201,55],
    [221,86],[241,83],[274,121],[995,111],[1024,83],[1049,90],[1086,71],
    [1123,84],[1155,34],[1181,40],[1221,-5],[1266,2],[1280,-28]]
  const im=c.createImageData(1280,196),p=im.data
  for(let i=0;i<1280;i++){
   const edge=min(i,1280-i)
   const base=stand.reduce((m,[x,y])=>min(m,y+abs(i-x)*2.32),220)
   for(let j=0;j<196;j++){
    const k=(i+j*1280)*4
    const canopy=base-j+sin(i*.48)*2.17+cos(j*.74)*5.48+noise[(i*193+j)&65535]*7
    const mask=max(smooth((canopy+16)/33),smooth((edge-250)/84))
    const alpha=smooth((191-j)/39)*smooth((edge-54)/106)
    p[k+3]=round(255*mask*alpha)
   }
  }
  c.putImageData(im,0,0)
  weatherLayer=sheet(1280,196)
  return bankMask=c.canvas
 }
 function lake(g,base,s,v,t,night){
  const w=air(s)
  if(!w)return
  const gold=!night&&(s.minute<510||s.minute>1020)
  g.save()
  if(w.still)mirrorLake(g,base,w,t)
  if(w.fog||w.cold||w.dew||cover(w)||w.heat){
   const matte=shore(),a=weatherLayer
   a.clearRect(0,0,1280,196)
   a.save();a.scale(4/3,4/3)
   high(a,w,t,night,gold,0,960,538,115,-11)
   a.globalAlpha=.78
   low(a,w,t,night,gold,0,960,459,98,116)
   a.restore()
   a.globalCompositeOperation='destination-in'
   a.drawImage(matte,0,0)
   a.globalCompositeOperation='source-over'
   g.drawImage(a.canvas,0,0,960,147)
   bank(g,cloudInk(night,gold&&!w.cold),0,960,101,57,38+t*2.7,w.fog*.48,503)
   bank(g,cloudInk(night,gold&&!w.cold),0,960,106,80,317+t*2.3,w.fog*.38,621)
  }
  if(w.cold){
   const ink=night?'violet':'blue'
   for(let i=0;i<24;i++){
    const x=round((i*237+t*3.5)%1150)-90,y=119+(i*43)%63
    const a=.75+.25*sin(t*.39+i*3.4)
    g.globalAlpha=a*w.cold
    radial(g,x,y,103,11,night?'#97d4ff55':'#e9fbff96')
    for(let j=0;j<7;j++){
     const p=(t*.145+i*.37+j*.63)%1
     const u=sin(.22*t+i*5+j)*10+j*7+26*p
     g.globalAlpha=w.cold*a*sin(PI*p)*.42
     radial(g,snap(x+u),snap(y-34*p),19+17*p,6+9*p,night?'#8dcaf484':'#dbf1fff2')
    }
   }
   g.globalAlpha=1
   bank(g,ink,0,960,119,30,t*4,.34*w.cold,414)
  }
  g.restore()
 }
 // The outlying stops use continuous paintings. Only replace the
 // cool, distant colors in each opening. Warm cedar, needles, cables
 // and foreground props keep their original silhouette at native size.
 const openings={
  meadow:[604,168,193,263],halt:[715,184,215,293],shed:[893,186,218,318],
  station:[688,161,205,259],camp:[258,125,165,242],island:[277,119,148,216],
  spring:[497,61,98,112]
 }
 // Ironwork and trees added in front of a view are not in its source
 // painting. Keep their outline, which is slow to draw. Woods gets it
 // ready with the rest of the scenery.
 const outlines=new Map()
 const standing=s=>s.room==='spring'?s.springArt==='refined'&&FernGrove.standing:window.RoomArt?.get(s)?.standing
 function*outline(s){
  const paint=standing(s)
  if(!paint||outlines.has(s.room))return
  const front=sheet(1280,424),work=paint(front)
  if(work)yield*work
  outlines.set(s.room,front.canvas)
 }
 let lastVista,vistaAt,depth,skylight
 function matte(img,s){
  const room=s.room
  // The falls and the camp are repainted through the binoculars too. The
  // others still have the source's own trees and ironwork in front.
  const key=s.lens&&room!=='spring'&&room!=='camp'?room+' lens':room
  if(lastVista===key)return
  const plate=sheet(1280,424)
  plate.drawImage(img,0,0,1280,720)
  let pixels
  try{pixels=plate.getImageData(0,0,1280,424)}
  catch(err){
   if(err.name!=='SecurityError')throw err
   lastVista=key;depth=null;return
  }
  const p=pixels.data
  const [,horizon,,end]=openings[room]
  if(key===room)for(const _ of outline(s));
  const front=key===room&&outlines.get(room)
  // Ridges painted over the old ones don't share their outline either.
  const hills=window.RoomArt?.get(s)?.hills
  let ridge
  if(hills){
   const g=sheet(1280,424)
   hills(g);ridge=g.getImageData(0,0,1280,424).data
  }
  for(let j=0;j<424;j++){
   const y=j*.75,vertical=smooth((end-y)/49),sky=smooth((horizon+19-y)/65)
   for(let i=0;i<1280;i++){
    const x=.75*i,k=(j*1280+i)*4
    const r=p[k],g=p[k+1],b=p[k+2]
    const blue=smooth((b-r-6)/51)*smooth((b-g+13)/28)
    const cloud=sky*smooth((min(r,g,b)-151)/49)
    let gate=vertical
    if(room==='station'){
     const edge=max(abs(x-717)-119,207-y)
     gate*=smooth((edge+2)/28)
    }
    if(room==='shed')gate*=smooth((x-649)/85)
    if(room==='camp')gate*=smooth((552-x+.25*(158-y))/170)
    if(room==='halt')gate*=smooth((x-351)/92)

    // A panning strip of mountains replaces the little island in the
    // center. Do not leave its silhouette punched through those clouds.
    // The hills behind the camp and the falls are new, and what stands
    // in front of them is cut out below.
    const gap=room==='island'?smooth((x-105)/48)*smooth((372-x)/34):(room==='camp'||room==='spring')&&front?1:ridge?ridge[k+3]/255:0
    // The strip of sky over the lodge roof is only known by its color.
    const over=room==='camp'?max(blue*smooth((b-142)/38),cloud)*smooth((78-y)/14):0
    p[k+3]=round(255*max(max(gap,blue,cloud)*gate,over))
   }
  }
  plate.putImageData(pixels,0,0)
  if(front){
   plate.globalCompositeOperation='destination-out'
   plate.drawImage(front,0,0)
  }
  lastVista=key;depth=plate.canvas
  skylight??=sheet(1280,424)
 }
 function vista(img,s,w,t,night){
  const r=s.room
  if(!openings[r]||!(w.fog||w.heat||cover(w)||w.cold||w.dew))return
  if(r==='halt'&&s.discover?.nightLine)return
  matte(img,s)
  if(!depth)return
  // Cloud and mist creep a few pixels a second. Ten looks a second are
  // enough, and leave a phone more of every frame for the rest of the view.
  const now=[lastVista,Math.floor(t*10),night,Math.floor(s.minute),w.flash,...[s.rain||0,w.storm,w.rain,w.fog,w.heat,w.cold,w.dew].map(v=>round(v*100))].join()
  if(vistaAt===now)return skylight.canvas
  vistaAt=now
  const [cx,h,span]=openings[r],a=skylight
  const gold=!night&&(s.minute<510||s.minute>1020)
  a.clearRect(0,0,1280,424)
  a.save();a.scale(4/3,4/3)
  if(!night)pall(a,w,h,.85*(1-hour(s).night))
  high(a,w,t,night,gold,0,960,cx,h,-15)
  a.globalAlpha=r==='spring'?.43:.68
  low(a,w,t,night,gold,0,960,cx,h,span)
  a.restore()
  a.globalCompositeOperation='destination-in'
  a.drawImage(depth,0,0)
  a.globalCompositeOperation='source-over'
  return a.canvas
 }
 function overlook(g,img,s,t,night){
  const w=air(s),view=w&&vista(img,s,w,t,night)
  if(view)g.drawImage(view,0,0,960,318)
 }
 // Places with a view of their own: the halt with its train in, the yard
 // over the eaves and the mouth of the boathouse. Storm cloud goes behind
 // whatever is painted against their sky, on the same 1280-wide grid.
 // `at` is [middle of the storm, horizon, lowest it reaches, depth of any
 // valley fog], in stage units.
 const fronts=new Map()
 // Fair-weather heaps would shine through under the dark deck.
 function pall(a,w,horizon,amount,night){
  const cloud=cover(w)
  if(cloud<.01)return
  a.globalAlpha=cloud*amount
  // Let it go gently below the horizon. Cut off square, it ruled a line
  // across the hills.
  const low=night?'#1d2c63':'#7d8fa8'
  wash(a,0,-15,960,horizon+15,night?'#0d1436':'#33425f',low)
  wash(a,0,horizon,960,58,low,low+'00')
  a.globalAlpha=1
 }
 // One sky for the day and one for the night, as dusk shows both. Like
 // the views above, ten looks a second are enough.
 const squalls=[]
 function front(g,plate,key,s,t,night,at,fade=1,x=0,y=0,k=.75){
  const w=air(s),[cx,horizon,end,span]=at
  if(!w||max(cover(w),span?w.fog:0)*fade<.02)return
  const E=round(end*4/3)
  let cut=fronts.get(key)
  if(cut?.plate!==plate){
   const c=sheet(1280,E)
   c.drawImage(plate,0,0)
   try{
    const pixels=c.getImageData(0,0,1280,E),p=pixels.data
    for(let j=0;j<E;j++){
     const v=j*.75,vertical=smooth((end-v)/49),sky=smooth((horizon+19-v)/65)
     for(let i=0;i<1280;i++){
      const o=(j*1280+i)*4,r=p[o],a=p[o+1],b=p[o+2]
      // Shaded needles are blue too, but never as bright as the sky.
      const blue=smooth((b-r-6)/51)*smooth((b-a+13)/28)*smooth((b-142)/38),cloud=sky*smooth((min(r,a,b)-151)/49)
      p[o+3]=round(p[o+3]*max(blue,cloud)*vertical)
     }
    }
    c.putImageData(pixels,0,0)
    cut={plate,matte:c.canvas}
   }catch(err){
    if(err.name!=='SecurityError')throw err
    cut={plate}
   }
   fronts.set(key,cut)
  }
  if(!cut.matte)return
  const sky=squalls[+!!night]??={a:sheet(1280,424)},a=sky.a
  const now=[key,at,Math.floor(t*10),Math.floor(s.minute),w.flash,...[s.rain||0,w.storm,w.rain,w.fog,w.heat,w.cold,w.dew].map(v=>round(v*100))].join()
  if(sky.cut!==cut||sky.now!==now){
   sky.cut=cut;sky.now=now
   a.clearRect(0,0,1280,424)
   a.save();a.scale(4/3,4/3)
   pall(a,w,horizon,.85,night)
   const gold=!night&&(s.minute<510||s.minute>1020)
   high(a,w,t,night,gold,0,960,cx,horizon,-15)
   if(span&&w.fog)low(a,w,t,night,gold,0,960,cx,horizon,span)
   a.restore()
   a.globalCompositeOperation='destination-in';a.drawImage(cut.matte,0,0)
   // drawImage leaves the rows below a short matte alone.
   a.clearRect(0,E,1280,424);a.globalCompositeOperation='source-over'
  }
  g.save();g.globalAlpha*=fade;g.imageSmoothingEnabled=false
  g.drawImage(a.canvas,0,0,1280,E,x,y,1280*k,E*k);g.restore()
 }
 // The same weather through the binoculars, on the grid of the painting.
 // The shutter's own weather and minute decide it, not today's.
 function sight(g,room,img,sky,t){
  if(!sky.air)return
  const view=vista(img,{room,lens:true,minute:sky.minute,rain:sky.rain,[room+'Art']:(room==='spring'?sky.refinedFalls:sky.refined)?'refined':''},sky.air,t,false)
  if(view)g.drawImage(view,0,0,1672,318*941/540)
 }
 // Shallow pools in low spots of the path. Mirror actual pixels from
 // the scene before character shadows, so moving light and the lodge
 // windows are reflected in their proper places.
 const puddles={
  yard:[[170,399,82,12,308],[303,448,37,6,310],[645,423,126,19,312],[474,483,52,7,315],[820,383,30,4,310]],
  trail:[[139,405,65,11,339],[645,392,138,16,327],[883,447,48,9,329],[1252,414,68,7,321]],
  meadow:[[335,435,71,11,362],[618,427,45,7,369]],
  halt:[[409,428,98,4,354],[434,436,71,2,352],[373,441,39,2,352]],
  camp:[[424,454,98,17,362],[790,430,45,8,355]],
  shed:[[263,468,108,14,364],[414,439,33,6,363]],
  station:[[275,445,101,3,359],[249,451,48,2,359],[602,418,43,2,341]]
 }
 const poolMask=new Map(),depthOf=h=>Math.ceil(h*1.6*8/3)*.75
 let mirror,mirrored,mirrorAt=0
 function pool(g,s,x,y,w,h,mirror,row,wet,t,night){
  const key=s.room+x
  let shore=poolMask.get(key)
  if(!shore){
   const outline=new Path2D()
   for(let i=-w;i<=w;i+=.75){
    const edge=sin(i*.048+x)*.21+sin(i*.157+x)*.14+sin(i*.39+x)*.07
    const m=sin(i*.084+x)*.12+sin(i*.18+x)*.06
    const u=1-abs(i/w),dist=sqrt(u)
    const high=dist*h*(.86+edge+random(i+2)*.12)
    const low=dist*h*(.8-edge*.54+m*1.3+random(i)*.16)
    const pos=snap(y+m*h-high)
    outline.rect(snap(x+i),pos,1,snap(high+low))
   }
   // Small disconnected pockets around the lip.
   for(let i=0;i<(h<5?3:21);i++){
    const u=random(i*7+x)*1.82-.91
    const d=(1-abs(u))**.42
    outline.rect(snap(x+w*u),snap(y+d*h*(i%2?-1:1)*(1+random(i)*1.2)),snap(2+random(i*6)*9),snap(.75+random(i*4)*1.4))
   }
   shore=outline;poolMask.set(key,shore)
  }
  g.save();g.clip(shore);g.globalAlpha=.48*wet
  g.fillStyle=night?'#151c45':'#35435c';g.fill(shore)
  // The sky and tree canopy are the peaks of the reflection. Leave
  // gravel showing through the reflected color, especially at the rim.
  const y1=snap(y-h*1.6),rows=depthOf(h)
  g.globalAlpha=.47*wet
  g.imageSmoothingEnabled=false
  g.save();g.translate(0,y1+rows);g.scale(1,-1)
  g.drawImage(mirror,0,row,round(w*8/3),round(rows*4/3),snap(x-w),0,2*w,rows)
  g.restore()
  g.globalAlpha=(night?.41:.54)*wet
  wash(g,x-w,y1,w*2,rows,'#749db855',night?'#3569bc':'#bcdeff')
  g.globalAlpha=wet
  for(let i=0;i<49;i++){
   const u=sin(i*71)*w,b=sin(i*7.32+t*.45)*h
   g.fillStyle=i%3===1?'#c0efff78':'#2a516b40'
   g.fillRect(snap(x+u),snap(y+b),snap(2+9*random(x+i)),.75)
  }
  for(let i=0;i<4;i++){
   const a=(t*.34+i*3.73)%1
   if(a>.37)continue
   rings(g,x+w*sin(i*1.77)*.56,y+h*.18*sin(i*12),3+51*a,wet*(1-a/.37),night)
  }
  g.restore()
 }
 function wetGround(g,s,t,night){
  const w=air(s)
  if(!w)return
  const wet=max(w.dew,s.rain*.88)
  if(wet>.05){
   const list=(puddles[s.room]||[]).slice()
   // Shallow depressions left by the wagon fill along the tire tracks.
   if(s.room==='yard'&&s.yardArt==='refined')list.push([572,327,59,6,302],[686,345,45,5,308])
   if(!list.length)return
   // Painting a canvas onto itself copies all of it, every time. Take the
   // few rows each pool mirrors in one go, before the first is painted.
   // Reading the view back is slow, and trees and cloud hardly stir, so
   // ten looks a second are enough. The ripples still move every frame.
   mirror??=sheet(368,320)
   const now=performance.now(),place=[s.room,night,g.canvas.width].join()
   const look=place!==mirrored||now-mirrorAt>95||now<mirrorAt
   if(look){
    mirrored=place;mirrorAt=now
    mirror.setTransform(1,0,0,1,0,0);mirror.clearRect(0,0,368,320)
   }
   let row=0
   const at=list.map(([x,y,w,h,anchor])=>{
    const rows=depthOf(h),sy=max(1,snap(2*anchor-y-rows/2)),from=row
    const wide=round(w*8/3),tall=round(rows*4/3)
    if(look)mirror.drawImage(g.canvas,round((x-w)*4/3),round(sy*4/3),wide,tall,0,from,wide,tall)
    row+=tall+1
    return from
   })
   list.forEach(([x,y,w,h],i)=>pool(g,s,x,y,w,h,mirror.canvas,at[i],wet,t,night))
  }
 }
 // These shafts end in the filtered canopy. Warm seeds float on the
 // air between the trees. Moving the camera never moves their anchors.
 function sun(g,s,t,w,x,y,h){
  const a=w.heat*w.daylight*(1-hour(s).night)
  if(a<.03||s.rain>.18)return
  g.save();g.globalAlpha=a
  radial(g,x,y,191,159,'#ffcf6069')
  g.transform(1,0,-.68,1,x,y)
  for(const [l,size,opacity] of [[-66,62,.19],[4,21,.14],[50,97,.12],[153,22,.17]]){
   g.globalAlpha=opacity*a
   const beam=g.createLinearGradient(l,0,l,h)
   beam.addColorStop(0,'#ffdc7d00')
   beam.addColorStop(.21,'#ffdc7d')
   beam.addColorStop(1,'#ffecaf00')
   g.fillStyle=beam
   for(let j=0;j<5;j++){
    const inset=(4-j)*size*.043
    g.globalAlpha=opacity*a*(j?.19:.29)
    g.fillRect(l+inset,0,size-inset*2,h)
   }
  }
  for(let i=0;i<26;i++){
   const k=(t*3.4+i*77)%h
   const brightness=.54+.38*sin(i+t*1.78)
   g.globalAlpha=a*sin(k/h*PI)*brightness
   g.fillStyle='#fff7ae'
   g.fillRect(snap(cos(t*.44+i*11)*67+i*67%256-84),snap(k),2.25,1.5)
  }
  g.restore()
 }
 // The paintings are all of fine days. Under rain, take the blue out of
 // the sky, hold back the sunlit clouds and the patches of sun on the
 // ground, then let the whole view down to one soft, even light.
 function overcast(g,x,y,w,h,amount){
  if(amount<=.01)return
  g.save()
  // The sky has the furthest to go. Leave the ground some of its green.
  const slate=g.createLinearGradient(x,y,x,y+h)
  slate.addColorStop(0,'#7a90a3e6');slate.addColorStop(.3,'#7a90a3d2');slate.addColorStop(.62,'#7a90a399')
  // Clouds may stay pale. Lower down, anything this bright was sunlight.
  const cap=g.createLinearGradient(x,y,x,y+h)
  cap.addColorStop(0,'#93a4b19e');cap.addColorStop(.22,'#93a4b19e');cap.addColorStop(.56,'#7b8a92d8')
  for(const [mode,ink,a] of [['color',slate,1],['darken',cap,1],['multiply','#a3b4c4',.6]]){
   g.globalCompositeOperation=mode
   g.globalAlpha=min(1,amount)*a
   g.fillStyle=ink;g.fillRect(x,y,w,h)
  }
  g.restore()
 }
 // Close-ups and rides are painted at noon too. These are the same two
 // passes the rooms and trails use, for any view that has its own canvas.
 function moonlight(g,x,y,w,h,amount=1){
  if(amount<=.01)return
  const moon=g.createLinearGradient(x,y,x,y+h)
  moon.addColorStop(0,'#26356c');moon.addColorStop(.32,'#4a5f97')
  moon.addColorStop(.65,'#5a72a8');moon.addColorStop(1,'#4a5f93')
  g.save()
  g.globalCompositeOperation='color';g.globalAlpha=.6*min(1,amount)
  g.fillStyle='#4f69a3';g.fillRect(x,y,w,h)
  g.globalCompositeOperation='multiply';g.globalAlpha=min(1,amount)
  g.fillStyle=moon;g.fillRect(x,y,w,h)
  g.restore()
 }
 // Rose over the ridges, amber on the ground. Multiplied, so the shade
 // stays cool and sand doesn't turn orange.
 function lowSun(g,x,y,w,h,amount=1,dawn=false){
  if(amount<=.01)return
  const glow=g.createLinearGradient(x,y,x,y+h)
  glow.addColorStop(0,dawn?'#d9bfd6':'#c79fc4');glow.addColorStop(.3,dawn?'#ffd2b4':'#ffb79c')
  glow.addColorStop(.62,dawn?'#f3d6c2':'#e2b2a4');glow.addColorStop(1,dawn?'#d9c6c8':'#b99aa6')
  // Multiplying can't warm a blue sky. Turn its colour first, most of all
  // just over the ridges, and let a little of it fall on the water.
  const sky=g.createLinearGradient(x,y,x,y+h)
  sky.addColorStop(0,dawn?'#9a8fd05c':'#8a62c67a');sky.addColorStop(.25,dawn?'#ffa98a66':'#ff8f7c70')
  sky.addColorStop(.42,dawn?'#f0a08024':'#e8887826');sky.addColorStop(1,'#e090701c')
  g.save()
  g.globalAlpha=min(1,amount)
  g.globalCompositeOperation='color';g.fillStyle=sky;g.fillRect(x,y,w,h)
  g.globalCompositeOperation='multiply';g.fillStyle=glow;g.fillRect(x,y,w,h)
  g.restore()
 }
 // How far the evening has gone, on the clock every place shares.
 // How much of the moon gets through. Rain cloud shuts it out well before
 // the rain is at its heaviest.
 const moonshine=s=>clamp(1.15-2.3*(s.rain||0))
 function hour(s){
  const m=s.minute,wet=s.rain||0
  const night=clamp(max((m-1064)/46,(373-m)/48))
  return {night,low:clamp(max((520-m)/130,(m-985)/85))*(1-.7*night)*(1-wet),dawn:m<720,rain:wet*(1-night)}
 }
 // For views that keep a finished picture: how many of six steps the
 // evening has taken from sunset to dark. By night they repaint anyway.
 const late=s=>s.minute>=1110||s.minute<325?0:Math.round(6*hour(s).night)
 // How dim the lamplit rec hall and the other late rooms are, in sixths,
 // for the papers and boxes left lying about in them.
 const gloom=s=>s.minute>=1110||s.minute<325?1:s.room!=='lodge'?late(s)/6:
  Math.round(6*clamp(max((s.minute-1010)/100,(455-s.minute)/130,(s.rain||0)*.48)))/6
 // The outdoor wall behind a box or a board, with its shade for the day
 // and for the night laid over it. One gives way to the other at dusk.
 function wall(g,w,h,s,day,dark){
  const u=hour(s)
  lowSun(g,0,0,w,h,u.low,u.dawn)
  overcast(g,0,0,w,h,u.rain)
  g.save()
  for(const [ink,a] of [[day,1-u.night],[dark,u.night]]){
   g.globalAlpha=a;g.fillStyle=ink;g.fillRect(0,0,w,h)
  }
  g.restore()
 }
 function grade(g,x,y,w,h,s){
  const u=hour(s)
  lowSun(g,x,y,w,h,u.low,u.dawn)
  overcast(g,x,y,w,h,u.rain)
  moonlight(g,x,y,w,h,u.night)
 }
 // Boats, signs and other things in a place are painted by day or by
 // night, with nothing between. Give them the scene's own rain and
 // nightfall, so they don't shine against a dimmed view. The tint stays
 // on the paint itself, never on the ground around it.
 // A box, in the scene's own units, keeps the work to a corner of it.
 // Something settled may settle a part of itself, so each level down has
 // sheets of its own: a small one, and one for most of a room.
 const sheets={}
 let level=0
 // The night's own version of something, coming up over the day's one while
 // the light goes. `late` is how far along it is.
 let duskSheet
 function rise(g,late,draw){
  if(late<.02)return
  const {width,height}=g.canvas,to=duskSheet??=document.createElement('canvas').getContext('2d'),c=to.canvas
  if(c.width!==width||c.height!==height){c.width=width;c.height=height}
  to.setTransform(1,0,0,1,0,0);to.clearRect(0,0,width,height)
  to.save();to.setTransform(g.getTransform());to.imageSmoothingEnabled=g.imageSmoothingEnabled
  draw(to);to.restore()
  g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha*=min(1,late);g.drawImage(c,0,0);g.restore()
 }
 function settle(g,s,night,draw,box){
  const u=hour(s)
  if(night||u.night<.02&&u.rain<.02){draw(g);return}
  const {width,height}=g.canvas,m=g.getTransform()
  let x=0,y=0,w=width,h=height
  if(box){
   x=max(0,Math.floor(box[0]*m.a+m.e));y=max(0,Math.floor(box[1]*m.d+m.f))
   w=min(width,Math.ceil((box[0]+box[2])*m.a+m.e))-x;h=min(height,Math.ceil((box[1]+box[3])*m.d+m.f))-y
   if(w<=0||h<=0)return
  }
  // The corner gets a sheet of its own size, not one as wide as the room.
  const name=level+(w*h>width*height/3?'room':'corner')
  const to=sheets[name]??=document.createElement('canvas').getContext('2d'),c=to.canvas
  if(c.width<w||c.height<h){c.width=max(c.width,w);c.height=max(c.height,h)}
  to.setTransform(1,0,0,1,0,0)
  to.save()
  to.beginPath();to.rect(0,0,w,h);to.clip()
  to.clearRect(0,0,w,h)
  to.save()
  to.setTransform(m.a,m.b,m.c,m.d,m.e-x,m.f-y);to.imageSmoothingEnabled=g.imageSmoothingEnabled
  level++
  try{draw(to)}finally{level--}
  to.restore()
  to.globalCompositeOperation='source-atop'
  // Rain takes the color out of the view, so mute these by as much. A wet
  // evening stays grey until dark, so most of this outlasts the daylight.
  for(const [ink,a] of [['#294559',(s.rain||0)*(1-.2*u.night)*.55],['#0c1433',u.night*.58]]){
   if(a<.01)continue
   to.globalAlpha=a;to.fillStyle=ink;to.fillRect(0,0,w,h)
  }
  to.restore()
  g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(c,0,0,w,h,x,y,w,h);g.restore()
 }
 function airlight(g,s,t,night){
  const w=air(s)
  if(!w||!w.heat||night)return
  if(s.room==='bed')sun(g,s,t,{...w,heat:w.heat*(1-(window.Linen?.shade()||0))},595,55,501)
  if(s.room==='music')sun(g,s,t,w,464,49,448)
  if(s.room==='deck')for(const x of [342,899,1584])sun(g,s,t,w,x,60,396)
  if(s.room==='trail')for(const x of [327,863,1350])sun(g,s,t,w,x,8,470)
  if(s.room==='lake')sun(g,s,t,w,846,3,356)
  if(s.room==='meadow')sun(g,s,t,w,694,12,428)
 }
 function breath(g,s,o,x,y,t,dog=false){
  if(s.calm||o.dir==='up'||o.pose==='sleep'||!['walk','stand','sit','sniff'].includes(o.pose))return
  const w=air(s)
  if(!w||w.cold<.45)return
  const f=(t*(dog?.54:.32)+(dog?.65:0))%1
  if(f>.49)return
  const u=f/.49,dir=o.dir==='left'?-1:o.dir==='right'?1:0
  x+=dir*(dog?13:18);y-=dog?25:o.pose==='sit'?81:103
  g.save()
  for(let j=0;j<5;j++){
   const p=clamp(u-j*.063),a=sin(p*PI*1.1)
   if(a<.01)continue
   const size=(dog?5:9)*(.27+p*1.62)
   const tx=x+dir*p*(dog?16:23)+sin(p*2+j)*size*.58
   const ty=y-14*p*p+cos(p*3+j)*size*.4
   g.globalAlpha=w.cold*a*.48
   radial(g,snap(tx),snap(ty),size*1.31,size,'#e7f8ffcc')
  }
  g.restore()
 }
 function flash(g,s,v,night){
  const w=air(s)
  if(s.calm||!w?.flash)return
  const r=s.room
  if(r==='basement'||r==='gameroom'||r==='passage'||r==='carriage'||r==='lodge')return
  const external=House.outdoors(r)||r==='deck'
  g.save()
  const width=House.width(r),x=external?width*.52:r==='kitchen'?411:476
  g.globalAlpha=w.flash*(external?.27:.36)*(r==='bed'?1-.8*(window.Linen?.shade()||0):1)
  radial(g,x,103,width*.96,578,night?'#cfe9ff':'#e1edff')
  g.restore()
 }
 return {bank,high,low,inside,deck,inlet,glass,eaves,lake,overlook,front,sight,outline,wetGround,overcast,moonlight,lowSun,hour,moonshine,pall,late,gloom,grade,wall,settle,rise,airlight,breath,flash}
})()
