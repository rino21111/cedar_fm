/* The two clumps at the foot of the lake. Each frond has its own cel.
   Keep the pinnae in pairs along one arch, from the rhizome to the tip. */
window.LakeFerns=(()=>{
 'use strict'
 const {sin,round,min,max,abs,hypot}=Math
 const width=220,height=120
 const ink='#102936'
 const shades=[
  ['#0d3540','#165052','#296860','#56804f'],
  ['#103d43','#226051','#47854f','#92a54c'],
  ['#204c41','#488241','#8ab343','#dbce55'],
  ['#17423c','#32764a','#639e46','#b5c64c']
 ]
 function card(){
  const c=document.createElement('canvas')
  c.width=width;c.height=height
  const g=c.getContext('2d')
  g.imageSmoothingEnabled=false
  return g
 }
 // Ink a tapered blade in solid runs of pixels. The far side is folded
 // away from the sky, with only a short glint down the upper edge.
 function leaf(g,x,y,dx,dy,r,p,lit,gold=false){
  const len=hypot(dx,dy),n=Math.ceil(len*1.4)
  const nx=-dy/len,ny=dx/len
  const curve=dx>0?-1:1
  for(let pass=0;pass<3;pass++){
   g.fillStyle=pass===0?ink:pass===1?p[lit?2:1]:gold?'#ffe080':p[lit?3:2]
   for(let i=0;i<=n;i++){
    const u=i/n
    if(pass===2&&(u<.27||u>.86))continue
    const v=sin(u*Math.PI),d=curve*(v*r*.68+(pass===2?r*.45:0))
    const a=round(x+dx*u+nx*d),b=round(y+dy*u+ny*d)
    const half=pass===2?0:round(r*v*(1.17-.5*u))+(pass===0?1:0)
    g.fillRect(a-half,b-half,2*half+1,2*half+1)
   }
  }
 }
 function frond([base,cx,cy,tx,ty,count,size,tone],phase){
  const g=card(),p=shades[tone],root=height+5
  const at=(u,a,b,c)=>a*(1-u)**2+2*b*u*(1-u)+c*u*u
  const x=u=>at(u,base,cx,tx),y=u=>at(u,root,cy,ty)
  // Work from the end back to the root, pairing alternate leaflets
  // on opposite sides of the curved stem.
  for(let i=count-1;i>=0;i--)for(const sign of [-1,1]){
   const u=.08+.80*(i+(sign+1)*.15)/count
   const dx=x(u+.01)-x(u),dy=y(u+.01)-y(u),d=hypot(dx,dy)
   const reach=size*(.5+.5*sin((u+.2)*Math.PI))*(1+.08*sin(i*7+sign))
   const along=(.43+u*.48),across=sign*(.91-u*.44)
   const a=(dx*along-dy*across)*reach/d,b=(dy*along+dx*across)*reach/d
   leaf(g,x(u),y(u),a,b,reach*.14,p,sign<0||i%3===1,tone===2&&sign<0&&i>=count-4)
  }
  for(const [r,c] of [[1,p[0]],[0,p[3]]]){
   g.fillStyle=c
   for(let i=0;i<=166;i++){
    const u=i/180
    g.fillRect(round(x(u))-r,round(y(u))-r,2*r+1,2*r+1)
   }
  }
  leaf(g,x(.88),y(.88),tx-x(.88),ty-y(.88),size*.1,p,true,tone===2)
  return {art:g.canvas,base,tx,ty,phase}
 }
 // Base, control point, tip, pairs, length and palette. Coordinates run
 // inward from each corner. The two banks have different silhouettes.
 const left=[
  [11,1,70,-36,59,6,14,0],[25,30,51,6,16,10,13,1],
  [13,18,26,75,26,10,14,3],[62,68,68,109,70,6,11,0],
  [115,111,74,146,67,6,10,0],[139,154,100,198,113,5,9,1],
  [26,42,26,120,51,10,16,2],[45,81,58,144,88,9,15,3],
  [12,3,77,-30,74,6,12,1],[37,57,87,99,115,6,13,1]
 ]
 const right=[
  [11,6,76,-23,43,8,15,0],[19,16,44,30,21,9,13,1],
  [23,29,35,91,33,10,14,3],[68,67,81,130,81,7,11,0],
  [118,117,86,171,88,6,10,1],[133,164,97,194,116,6,9,0],
  [23,55,42,131,68,10,16,2],[14,-4,60,-39,63,6,13,1],
  [43,78,69,137,99,8,14,3],[23,32,103,80,119,5,11,1]
 ]
 // Small broad leaves beneath the stalks break up the shadow near
 // the ground. A few stems have only just started to unfurl.
 function roots(side){
  const g=card()
  for(let x=0;x<172;x+=7){
   const y=round(65+.32*x+4*sin(x+side))
   g.fillStyle=ink;g.fillRect(x,y,8,height-y)
   for(const k of [-1,1]){
    const len=9+3*sin(.48*x+k+side)
    leaf(g,x,y+4,k*len,-len*.8,2.6,shades[0],x%4===2)
   }
  }
  for(const [x,y] of side?[[150,97],[167,104]]:[[149,105],[156,89]]){
   g.fillStyle=ink;g.fillRect(x-1,y,3,116-y)
   g.fillRect(x-1,y-5,10,8);g.fillRect(x+1,y-6,6,10)
   g.fillStyle='#77a143';g.fillRect(x,y,1,116-y)
   g.fillRect(x,y-3,2,4);g.fillRect(x+2,y-4,5,2)
   g.fillRect(x+6,y-2,2,4);g.fillRect(x+4,y+1,3,2)
   g.fillStyle='#e6cf64';g.fillRect(x+1,y-4,4,1)
  }
  return g.canvas
 }
 const beds=[left,right],cache=[],layer=card()
 // A trail rhizome is planted in the middle of the drawing, while
 // the two lakeside stands grow in from a cropped edge.
 function stand(specs,phase=0){
  return {plants:specs.map((spec,i)=>frond(spec,i*1.73+phase))}
 }
 function render({bed,plants},s,t,night){
  const rain=s.rain||0
  const wind=s.calm?0:(2.35+rain*2.5)*(1-.68*(window.ValleyDay?.at(s).still||0))
  layer.clearRect(0,0,width,height)
  if(bed)layer.drawImage(bed,0,0)
  for(const {art,base,tx,ty,phase} of plants){
   // Shear in whole-pixel strips. The base stays planted and the tip
   // travels furthest. No resampling of the fine edges as the wind turns.
   const upright=abs(tx-base)<65
   const flex=wind*(upright?1:.68)*(.72*sin(t*1.4+phase)+.36*sin(t*2.6+phase*.3))
   const steps=round(abs(flex)),sign=Math.sign(flex)
   // On a left-reaching frond, work back from the right edge of the
   // cel. The two cuts still advance in the same direction as the stem.
   const left=tx<base,origin=upright?0:left?width-base:base
   const length=upright?height-ty:abs(tx-base)
   let edge=0
   for(let i=0;i<=steps;i++){
    const cut=i===steps?(upright?height:width):round(length*Math.sqrt((i+.5)/abs(flex))+origin)
    const size=cut-edge,shift=i*sign
    if(upright)layer.drawImage(art,0,height-cut,width,size,shift,height-cut,width,size)
    else{
     const x=left?width-cut:edge
     layer.drawImage(art,x,0,size,height,x,shift,size,height)
    }
    edge=cut
   }
  }
  layer.save();layer.globalCompositeOperation='source-atop'
  const m=s.minute,blue=night?1:min(1,max(0,(m-1064)/46,(373-m)/48))
  const gold=min(1,max(0,(505-m)/132,(m-971)/112))*(1-blue)
  layer.fillStyle='#ff852e';layer.globalAlpha=gold*(1-rain)*.22;layer.fillRect(0,0,width,height)
  layer.fillStyle='#0c163c';layer.globalAlpha=blue*.66+rain*(.24-blue*.17);layer.fillRect(0,0,width,height)
  // Under a wet sky the greens go as gray as the bank behind them.
  layer.fillStyle='#3d525c';layer.globalAlpha=rain*(1-blue)*.5;layer.fillRect(0,0,width,height)
  layer.restore()
  return layer.canvas
 }
 const bank=side=>cache[side]??={bed:roots(side),...stand(beds[side],side*3.1)}
 function paint(g,side,s,t,night,dawn){
  const group=bank(side)
  render(group,s,t,night)
  g.save()
  if(side){g.translate(1280,0);g.scale(-1,1)}
  for(let i=0;i<3;i++){
   g.fillStyle=['#38182b29','#24183248','#20122d6e'][i]
   for(let y=0;y<22-i*5;y++){
    const x=round((194-i*13)*Math.sqrt(1-(y/(22-i*5))**2)+5*sin(y*.5+side))
    g.fillRect(0,719-y,x,1)
   }
  }
  g.drawImage(layer.canvas,0,720-height)
  g.restore()
 }
 // One bank at a time. True when there was something to plant.
 function ahead(){
  const side=[0,1].find(i=>!cache[i])
  if(side===undefined)return false
  bank(side)
  return true
 }
 function draw(g,s,t,night,dawn){
  g.save();g.resetTransform();g.imageSmoothingEnabled=false
  for(let i=0;i<2;i++)paint(g,i,s,t,night,dawn)
  g.restore()
 }
 return {draw,stand,render,ahead}
})()
