/* The inlet from above. One water plane, with the actual sky, train
   and headlands reflected at the depth of their own shorelines. */
window.FlightLake=(()=>{
 'use strict'
 const {round,floor,sin,cos,min,max,abs,PI}=Math
 const snap=n=>round(n*4/3)*.75
 const clamp=(n,a=0,b=1)=>min(b,max(a,n))
 function build(night,sprigs,plants,own=()=>{}){
  function ctx(w,h){
   const c=document.createElement('canvas')
   own(c)
   c.width=w;c.height=h
   const g=c.getContext('2d');g.imageSmoothingEnabled=false
   return g
  }
  let seed=653
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const pick=(set)=>set[floor(rand()*set.length)]
  const water=ctx(1024,512)
  // Swell, small cross ripples and broken silver facets. Lay the
  // ripple field in lake coordinates, never in display coordinates.
  const tones=(night?'031536 06234a 092a53 0d3665 11427d 1e5e8f 4888af 8db5ca':
   '10466d 085784 12689b 1c7eb6 288fc6 51b3d7 94e0ec ffeebe').split(' ').map(x=>'#'+x)
  water.fillStyle=tones[3];water.fillRect(0,0,1024,512)
  for(let i=0;i<18200;i++){
   const x=floor(rand()*1024),y=floor(rand()*512)
   const wave=sin(.012*x+.067*y+1.6*sin(y*.18))+.68*sin(.033*x-.09*y)
   const v=clamp(round(2.9+wave+(rand()-.5)*2.4),0,6)
   const w=floor(2+rand()**2*35)
   water.fillStyle=tones[v]
   water.fillRect(x,y,w,i<4200?3:1)
   if(w>11){
    water.fillRect(x-6,y+1,w>>1,1)
    water.fillStyle=tones[v<3?v+2:v-2];water.fillRect(x+3,y-2,w>>2,1)
   }
  }
  function rocks(w,h,index){
   const c=ctx(w,h)
   const back=index===0,base=h-6
   const colour=night?['#051532','#0d2a50','#174779','#406498','#96c2d8']:
    ['#102d37','#255354','#45756c','#9fa177','#f4ce85']
   for(let j=0;j<3;j++){
    for(let i=0;i<w;i+=2+floor(rand()*(back?5:10))){
     const n=i/w
     const bank=back?.26+.12*sin(n*24)+.1*cos(n*54):
      sin(PI*n)**.73*(.58+.17*sin(n*9+index)+.13*sin(n*17+index*.7))
     const u=round((back?5:13)*bank)
     const th=round((.37+rand()*.79)*(h-9)*bank*(1-.24*j))
     c.fillStyle=colour[1];c.fillRect(i,base-u,12,u+1)
     if(th>3){
      const tw=round(th*(.39+.34*rand()))
      c.drawImage(pick(sprigs),i-round(tw*.5),base-th-u,tw,th+1)
     }
    }
    if(j<2){
     c.globalCompositeOperation='source-atop'
     c.fillStyle=night?'#0e397b65':j?'#09607745':'#245a907a'
     c.fillRect(0,0,w,h);c.globalCompositeOperation='source-over'
    }
   }
   for(let i=0;i<w;i+=4+floor(rand()*11)){
    const size=back?4+floor(rand()*11):round(6+sin(PI*i/w)*(11+rand()*32))
    const rock=plants[11+floor(rand()*3)]
    c.drawImage(rock,i-size/2,base-size*.52,size,size*.56)
    if(!back&&size>27){
     const bracken=plants[pick([0,4,6])]
     c.drawImage(bracken,i,base-size*.66,size*.71,size*.49)
    }
    c.fillStyle=colour[4];c.fillRect(i,base,1+round(rand()*7),1)
    c.fillStyle=colour[1];c.fillRect(i-1,base+1,size,1)
   }
   c.globalCompositeOperation='source-atop'
   c.fillStyle=night?'#0a204565':back?'#2d799aa6':'#11648137'
   c.fillRect(0,0,w,h);c.globalCompositeOperation='source-over'
   return {tile:c.canvas,base}
  }
  const banks=[rocks(2550,95,0),rocks(986,147,1),rocks(1104,159,2),rocks(796,174,3)]
  return {banks,water:water.canvas}
 }
 function reflect(g,tile,x,y,w,h,offset,t,amount,depth){
  const end=min(540-y,depth)
  const step=depth<55?1.5:2.25
  for(let j=0;j<end;j+=step){
   const src=offset-1-floor(j*tile.height/h*1.22+(sin(j*2.3+t*2)+.52*sin(j*.47-t*1.1))*(1.5+j*.056))
   if(src<0||src>=tile.height)continue
   const s=j/depth
   const wave=sin(j*1.7-t*1.6)+cos(j*.53+t*1.58)+.42*sin(j*2.73+t*2.6)
   const shift=wave*(1+16*s)
   g.globalAlpha=amount*(1-s)**1.35
   g.drawImage(tile,0,src,tile.width,1,snap(x+shift),snap(y+j),snap(w),step)
  }
  g.globalAlpha=1
 }
 function draw(g,art,view){
  const {w,cx,cy,cz,focal,mid,night,base,horizon,clock,sky}=view
  const {banks,water}=art
  const height=cy-ValleyFlight.water
  const lake=g.createLinearGradient(0,base,0,540)
  const colours=night?['#061331','#123368','#105595','#08264a']:['#2982be','#369fdf','#1faed9','#097c9b']
  colours.forEach((c,i)=>lake.addColorStop([0,.17,.48,1][i],c))
  g.fillStyle=lake;g.fillRect(0,base,w,541-base)
  reflect(g,sky,0,base,w,540,round(base*4/3),clock,.53,288)
  const bank=banks[0],bx=mid-1030-cz*1.16
  g.drawImage(bank.tile,bx,snap(base-bank.base*.81),2060,bank.tile.height*.81)
  reflect(g,bank.tile,bx,base,2060,bank.tile.height*.81,bank.base,clock,.89,49)
  // Compress ripples in the distance. Vary the phase within each crest
  // as well as with time so the surface moves in still air too.
  const wet=ValleyFlight.shore
  for(let row=base;row<540;row+=1.5){
   const k=(row-horizon)/height
   const d=focal/k
   const x=cx+d
   if(x<wet-7)break
   const v=floor(x*71-clock*1.5)&511
   const span=min(1024,62*w/k)
   const u=512+cz*62-span*.5+sin(v*.094+clock*1.8)*2
   const first=u-1024*floor(u/1024),a=min(span,1024-first)
   g.globalAlpha=.12+.2*clamp((row-base)/240)
   g.drawImage(water,first,v,a,1,0,row,w*a/span,1.5)
   if(a<span)g.drawImage(water,0,v,span-a,1,w*a/span,row,w*(span-a)/span,1.5)
  }
  g.globalAlpha=1
  // A broken path of light under the sun or moon. Each dash belongs
  // to one moving patch of water, so it slips beneath the camera.
  const sx=mid+min(69,w*.13)
  for(let i=0;i<620;i++){
   const d=1+(i*29.672-cx+clock*.07+800)%159
   if(cx+d<wet-5)continue
   const k=focal/d,y=horizon+height*k
   if(y>540||y<base)continue
   const dx=i*39.211+11*sin(i*47.86)-cz,delta=dx-48*floor(dx/48)-24
   const x=mid+delta*k
   if(x<0||x>w)continue
   const beam=clamp(1-abs(x-sx)/(33+(y-base)*.57))
   const a=sin(i*7.39+clock*2.4)*.53+.52
   if(a<.41-.29*beam)continue
   const width=clamp(k*(.13+i%8*.022),1.5,24)
   g.fillStyle=night?'#bfebff':'#fff7cb'
   g.globalAlpha=a*(.29+beam*.71)
   g.fillRect(snap(x),snap(y),snap(width),1.5)
   if(a*beam>.52){
    g.fillRect(snap(x-width*.17),snap(y-2.25),snap(width*.45),.75)
    g.fillRect(snap(x+width*.39),snap(y-width*.27),.75,snap(width*.63))
   }
  }
  g.globalAlpha=1
  for(const b of ValleyFlight.banks){
   if(b.x<=cx+2)continue
   const k=focal/(b.x-cx),span=k*b.width
   const x=mid+(b.z-cz)*k-span*.5
   if(x>=w||x+span<0)continue
   const y=snap(horizon+height*k)
   const {tile,base:line}=banks[b.i]
   const h=span*tile.height/tile.width
   if(y-h>540)continue
   reflect(g,tile,x,y,span,h,line,clock,.68,min(140,h*.92))
   const scale=clamp(((b.x-cx)-48)/200)
   g.globalAlpha=1-scale*.45
   g.imageSmoothingEnabled=span<tile.width*.88
   g.drawImage(tile,snap(x),snap(y-line*h/tile.height),snap(span),snap(h))
   g.imageSmoothingEnabled=false
   g.globalAlpha=1
  }
  g.globalAlpha=1
 }
 return {build,draw}
})()
