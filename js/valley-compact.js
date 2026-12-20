/* A single-surface view of the flight corridor for browsers which cannot
   keep the full panorama and terrain tiles in memory. All measurements
   still come from the flight model and the normal chase camera. */
window.ValleyCompact=(()=>{
 'use strict'
 const {abs,sin,cos,max,min,round}=Math
 const snap=n=>round(n*4/3)*.75
 function wash(g,y,end,a,b){
  const paint=g.createLinearGradient(0,y,0,end)
  paint.addColorStop(0,a);paint.addColorStop(1,b)
  return paint
 }
 function skyline(g,{w,base,cz,night,clock}){
  const center=snap(w/2)
  g.fillStyle=night?wash(g,0,base,'#030c2b','#496499'):wash(g,0,base,'#267dda','#d9f6ff')
  g.fillRect(0,0,w,base+1)
  if(night){
   g.fillStyle='#c8e3fd'
   for(let i=1;i<200;i++)g.fillRect(snap(w*(sin(73*i)+1)/2),snap((173*i)%127),i%4?.75:1.5,.75)
   for(let i=-12;i<=12;i++){
    const r=round(Math.sqrt(151-i*i))
    g.fillRect(center+24-r*.75,30+i*.75,r*1.5,.75)
   }
  }
  for(let i=-6;i<=6;i++){
   const x=center+147*i+24*sin(i*97)+13*sin(clock*.04)
   const y=snap(54+31*cos(i*17))
   for(let j=-12;j<=12;j++){
    const h=max(0,snap((21+9*sin(j*.56+i)+4*sin(j*1.21))*(1-j*j/145)))
    g.fillStyle=night?'#445883':'#fff8e7';g.fillRect(snap(x+j*4.5),snap(y)-h,4.5,h)
    g.fillStyle=night?'#334570':'#c0e1f9';g.fillRect(snap(x+j*4.5),y-snap(h*.4),4.5,snap(h*.4))
   }
  }
  // The ridge and the wooded bank shift by different amounts as we turn.
  for(let i=0;i<3;i++){
   const u=center-snap(cz*[.15,.41,.72][i])
   const tint=night?['#324d81','#192f5e','#0b213e']:['#629eda','#327bb1','#144e69']
   const paint=wash(g,base-140+i*43,base,tint[i],night?'#163554':i===2?'#24626a':'#b0dcf3')
   for(let x=-snap(u/2)*2;x<w-u;x+=1.5){
    const p=x+i*137
    const jag=sin(p*.37)*1.7+sin(p*.091)*4+sin(p*2.5)*1.5
    const h=max(0,snap(99-35*i+(24-4*i)*cos(.018*p-1.21)+11*sin(p*.033)+jag+9*sin(.009*p)))
    g.fillStyle=paint;g.fillRect(u+x,base-h,1.5,h)
    if(!i&&h>114){
     g.fillStyle=night?'#6886b2':sin(x*.23)>.2?'#fff4dd':'#cfe6f7'
     g.fillRect(u+x,base-h,1.5,snap((h-114)*(.6+.4*cos(x*.33))))
    }
    if(i===2){
     g.fillRect(u+x,base-h-3,1.5,4.5)
     if(sin(x*41)>.1)g.fillRect(u+x,base-h-6,.75,4.5)
    }
   }
  }
 }
 function inlet(g,{w,base,mid,cx,cy,cz,focal,horizon,night,clock}){
  const height=cy-ValleyFlight.water
  g.fillStyle=night?wash(g,base,540,'#0a2554','#08467d'):wash(g,base,540,'#5aa2d9','#05889d')
  g.fillRect(0,base,w,541-base)
  for(const b of ValleyFlight.banks){
   if(b.x<=cx+2)continue
   const k=focal/(b.x-cx),span=b.width*k,center=mid+(b.z-cz)*k
   const y=snap(horizon+height*k)
   if(center+span/2<0||center-span/2>w||y-span*.17>540)continue
   const start=max(0,snap(center-span/2)),end=min(w,center+span/2)
   const distant=b.x-cx>158
   const top=night?'#101f43':distant?'#255579':'#124057'
   const bottom=night?'#183661':distant?'#307389':'#226664'
   // One ridge of distant firs and two lower stands. Group by colour
   // to avoid changing paint at each column.
   for(let j=0;j<3;j++){
    g.fillStyle=j===0?top:j===1?bottom:night?'#050f2940':'#062e4a52'
    for(let x=start;x<end;x+=2.25){
     const f=2*(x-center)/span
     const wave=sin(19*f+b.z)*.12+.06*sin(f*91)+.05*sin(f*357)
     const h=max(.75,snap(span*.165*(1-f*f)*(.91+wave-j*.14+.086*sin(f*17+j*4))))
     if(j<2)g.fillRect(x,y-h,2.25,h)
     else g.fillRect(x,y,2.25,max(.75,snap(h*.87+sin(clock*2+x)*1.5)))
    }
   }
   g.fillStyle=night?'#476d94':'#c4aa83'
   for(let x=start;x<end-4.5;x+=7.5)g.fillRect(x,y-.75,4.5,.75)
  }
  for(let i=0;i<900;i++){
   const d=1+(i*29.672+17*sin(i*42)-cx+clock*.07+800)%225
   if(cx+d<ValleyFlight.shore-6)continue
   const k=focal/d,y=horizon+height*k
   if(y<base||y>540)continue
   const x=mid+((i*41.532+53*sin(3*i)+800-cz)%154-77)*k
   if(x<0||x>w)continue
   g.fillStyle=abs(x-mid-36)<50&&sin(i+clock*2)>.4?(night?'#a9deff':'#ffefc1'):
    i%2?'#ccf6ff4d':'#00164426'
   g.fillRect(snap(x),snap(y),max(1.5,min(36,snap(k*(.27+i%9*.1)))),1.5)
  }
 }
 function landscape(g,v){
  skyline(g,v)
  inlet(g,v)
  const {w,mid,cx,cy,cz,focal,horizon,night}=v
  const {shore,water,coast,ground}=ValleyFlight
  if(cx>=shore)return
  const edge=horizon+(cy-water)*focal/(shore-cx)
  if(edge>541)return
  const green=night?wash(g,edge,540,'#245068','#0c313e'):wash(g,edge,540,'#9cb450','#4c792a')
  for(let j=0;j<3;j++){
   g.fillStyle=j===0?green:j===1?(night?'#416f8b':'#e9b468'):(night?'#96caf3':'#fff6c7')
   for(let x=0;x<w;x+=2.25){
    const z=cz+(x-mid)*(shore-cx)/focal
    const land=coast(z)-cx
    if(land<=0)continue
    const k=focal/land,y=snap(horizon+(cy-water)*k)
    if(y<=540)g.fillRect(x,j===2?y-.75:y,2.25,j===0?541-y:j===1?snap(k*.89):1.5)
   }
  }
  // Invert the hill projection to put the bends in the path under
  // the same rising leaves as the detailed terrain.
  const bend=horizon+(cy-ground(68.235))*focal/(68.235-cx)
  for(let y=snap(edge);y<=540;y+=1.5){
   const slope=(y+.75-horizon)/focal
   const d=cx>=68.235||y<bend?(cy+23.6+.1*cx)/(slope-.1):(cy+12+.27*cx)/(slope-.27)
   if(d<=0||cx+d>90)continue
   const k=focal/d,x=mid+((window.Glade?.path(cx+d)??0)-cz)*k
   const r=k*(1+.12*sin(d+cx))
   g.fillStyle=night?'#294965':'#ba873f';g.fillRect(snap(x-r),y,snap(2*r),1.5)
   g.fillStyle=night?'#365978':'#e5b76a';g.fillRect(snap(x-r*.85),y,snap(r*1.64),1.5)
  }
  for(let j=0;j<3;j++){
   g.fillStyle=j===0?'#132f2838':j===1?'#fee58138':night?'#779ccc':'#fff4b9'
   for(let i=1;i<(j===2?185:640);i++){
    const m=i*237.83+j*39.12,along=(m*1.71)%89
    if(along<=cx+1)continue
    const k=focal/(along-cx),y=horizon+(cy-ground(along))*k
    if(y>545)continue
    const z=sin(m*.92)*23,x=mid+(z-cz)*k
    if(x<0||x>=w||abs(z-(window.Glade?.path(along)??0))<1)continue
    const h=max(.75,snap(k*(j===2?.095:.15)))
    g.fillRect(snap(x),snap(y),h*(j===2?1:4),h)
   }
  }
 }
 // Gaps between fans vary by tree. Store the shape as three sets of
 // horizontal runs and draw them directly at the projected height.
 const crowns=Array.from({length:7},(_,i)=>{
  const spans=[[],[],[]]
  for(let j=0;j<6;j++){
   const r=(.29+.14*j)*(.87+.12*sin(i*3+7*j))
   const x=r*sin(7*i+82*j)*.15
   for(let k=0;k<4;k++){
    const y=j*3+k,l=r*(k+1)*.25
    spans[0].push([x-l,y,l*2])
    if(k>0)spans[1].push([x-l*.31,y,l*1.24])
    if(k===1||k===2)spans[2].push([x+l*(k*.38-.36),y,l*(k===1?.55:.46)])
   }
  }
  return spans
 })
 function foliage(g,{w,mid,cx,cy,cz,focal,horizon,night},plane){
  const {trees}=ValleyFlight
  const far=night?['#0c2953','#103c66','#1c5374']:['#154258','#266462','#508664']
  const near=night?['#041631','#0a304a','#235869']:['#0b323c','#145740','#447b39']
  // The model stores the groves front to back. Draw backwards so the
  // nearest crowns overlap the distant ones without sorting every frame.
  for(let i=trees.length-1;i>=0;i--){
   const p=trees[i],d=p.x-cx
   if(d<.9)break
   const k=focal/d,x=mid+(p.z-cz)*k,y=horizon+(cy-p.base)*k
   const r=p.r*k,h=p.h*k
   if(x+r<0||x-r>w||y<0||y-h>540)continue
   if(p.x<plane.x&&abs(x-plane.px)<r*1.08&&y-h<plane.py)continue
   const col=d>56?far:near
   g.fillStyle='#03173855'
   g.fillRect(snap(x-r*1.4),snap(y-r*.18),snap(r*2.18),snap(r*.17))
   const parts=crowns[p.i]
   for(let j=0;j<3;j++){
    g.fillStyle=col[j]
    if(j===0)g.fillRect(snap(x-r*.07),snap(y-h*.23),snap(r*.14),snap(h*.23))
    for(const run of parts[j]){
     const a=snap(y-h+run[1]*h/21),b=snap(y-h+(run[1]+1)*h/21)
     if(a<540&&a<b)g.fillRect(snap(x+run[0]*r),a,snap(run[2]*r),b-a)
    }
   }
  }
 }
 return {landscape,foliage}
})()
