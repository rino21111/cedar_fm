/* Two folds of light above the ridge. The lake samples the same curtains
   upside down, in short strips that break apart towards the near shore. */
window.Aurora=(()=>{
 'use strict'
 const {sin,cos,min,max,floor,round}=Math
 const W=512,H=92
 const clamp=x=>min(1,max(0,x))
 function layer(){
  const el=document.createElement('canvas')
  el.width=W;el.height=H
  const c=el.getContext('2d')
  return {el,c,image:c.createImageData(W,H)}
 }
 let sky,water,stamp
 function develop(time){
  // Use the same piece of sky for the whole frame, including reflections.
  const n=floor(time*9)
  if(stamp===n)return
  stamp=n
  if(!sky){
   sky=layer();water=layer()
  }
  const t=n/9,exp=sky.image.data
  exp.fill(0)
  // Fold back along the arc instead of drawing a single sine wave.
  // Rays converge slightly towards the zenith and alternate in color.
  for(let j=0;j<2;j++)for(let x=0;x<W;x++){
   const u=x/W
   const q=u*10+t*.095+j*3.75
   const f=q+.63*sin(1.85*q+.8)+.27*sin(3.75*q+t*.21)
   const y=39+j*21+14*sin(f+.1)+6*cos(q*2.3+.4*t)-.019*(x-256)+3*sin(q*4.9+t*.15)
   const h=31+7*sin(.19*x+.51*t)+4*sin(x*3.1)+7*cos(q*2.1)+8*j
   const beam=.71+.18*cos(.31*x+.75*t)+.09*sin(x*1.275)+.11*cos(x*2.81)+.17*sin(f*3.71-.41*t)
   const bright=.72+.37*cos(q*.82+t*.09+j*1.44)+.7*cos(q*3.9+t*.07)**6
   const strength=beam*bright*clamp(min(x,W-x)/90)
   for(let k=max(0,floor(y-h));k<=min(H-1,y+7);k++){
    const d=y-k,f=clamp(1-d/h)
    const u=x+(x-256)*.0013*(k-y),col=floor(u),w=u-col
    if(col<0||col>=W-1)continue
    const l=4*(k*W+col)
    const a=strength*(d>=0?f*f*.62+.14*f:clamp(1+d/7)**3*.76)
    const rose=sin(f*3.14)**2*(j?.20:.74)
    const r=a*(40+130*rose),g=a*((j?183:138)-89*rose),b=a*((j?133:194)+76*rose)
    exp[l]+=r*(1-w);exp[l+1]+=g*(1-w);exp[l+2]+=b*(1-w)
    exp[l+4]+=r*w;exp[l+5]+=g*w;exp[l+6]+=b*w
   }
  }
  // Bleed a little light into neighboring air without softening the rays.
  for(let ch=0;ch<3;ch++)for(let x=0;x<W;x++){
   let above=0
   for(let y=H-1;y>=0;y--){
    const k=4*(x+W*y)+ch
    above=above*.88+exp[k]*.045
    exp[k]+=above
   }
   let below=0
   for(let y=0;y<H;y++){
    const k=4*(x+W*y)+ch
    below=below*.78+exp[k]*.08
    exp[k]+=below
   }
  }
  for(let y=0;y<H;y++){
   const fade=clamp(min(y,H-1-y)/10)
   for(let x=0;x<W;x++){
    const k=4*(x+W*y),a=fade*clamp(min(x,W-1-x)/30)
    // An opaque black pixel contributes no light in screen mode.
    for(let c=0;c<3;c++)exp[k+c]=a*(exp[k+c]*.52+((exp[k-4+c]||0)+(exp[k+4+c]||0))*.24)
    exp[k+3]=255
   }
  }
  // Four clear stars echo the ones on the sleeve.
  sky.c.putImageData(sky.image,0,0)
  for(const [x,y,r] of [[86,23,2],[429,21,3],[324,37,3],[247,58,2]]){
   const g=sky.c
   // One bright pixel with thin rays. A bigger core reads as a plus sign.
   const lit=.66+.22*sin(t*1.1+x)
   g.fillStyle='#baffed';g.globalAlpha=lit*.3
   g.fillRect(x-r+1,y,2*r-1,1);g.fillRect(x,y-r+1,1,2*r-1)
   g.globalAlpha=lit*.45;g.fillRect(x-1,y,3,1);g.fillRect(x,y-1,1,3)
   g.globalAlpha=1;g.fillStyle='#ffffff';g.fillRect(x,y,1,1)
  }
  const out=water.image.data
  for(let y=0;y<H;y++){
   const offset=round(7*sin(y*1.27+t)+10*sin(y*3.44-t*.72))
   const bright=(.29+.23*cos(y*2+t*2.1)**4)*clamp(y/5)*clamp((H-y-1)/34)
   for(let x=0;x<W;x++){
    const q=sin(floor((x+offset)/(5+y/8))*16.23+y*2.73+t)
    const row=round(66-y*.37+7*q+offset*.4)
    const k=4*(min(W-1,max(0,x+offset+round(q*6)))+W*row)
    const b=bright*(.90+.21*q)*clamp(min(x,W-x)/72)
    const p=4*(x+W*y)
    out[p]=b*exp[k];out[p+1]=b*exp[k+1];out[p+2]=b*exp[k+2];out[p+3]=255
   }
  }
  water.c.putImageData(water.image,0,0)
 }
 function draw(wet,g,x,y,w,h,t,power=1){
  if(power<=0)return
  develop(t)
  g.save()
  g.imageSmoothingEnabled=false
  g.globalCompositeOperation='screen'
  g.globalAlpha=clamp(power)
  g.drawImage(wet?water.el:sky.el,x,y,w,h)
  g.restore()
 }
 // The driveway sky is painted into the plate up to the power lines.
 // Pick out the original daylight blue once to leave wires and boughs intact.
 let roof,mask,roofStamp
 function driveway(g,day,t,power){
  if(!mask){
   const w=day.width,h=150
   mask=document.createElement('canvas')
   mask.width=w;mask.height=h
   roof=document.createElement('canvas')
   roof.width=w;roof.height=h
   const ctx=mask.getContext('2d')
   const frame=day.getContext('2d').getImageData(0,0,w,h)
   for(let i=0;i<frame.data.length;i+=4){
    const x=i/4%w,y=floor(i/4/w)
    const r=frame.data[i],b=frame.data[i+2]
    const opening=x<254?clamp((h-1-y)/31):clamp((76-y)/5)
    frame.data[i+3]=255*opening*clamp((b-134)/72)*clamp((b-r+13)/54)
   }
   ctx.putImageData(frame,0,0)
  }
  if(roofStamp!==floor(t*9)){
   const c=roof.getContext('2d')
   c.clearRect(0,0,roof.width,roof.height)
   draw(false,c,7,-22,1159,108,t)
   c.globalCompositeOperation='destination-in'
   c.drawImage(mask,0,0)
   c.globalCompositeOperation='source-over'
   roofStamp=stamp
  }
  g.save()
  g.globalCompositeOperation='screen'
  g.globalAlpha=power*.73
  g.drawImage(roof,0,0,960,112.5)
  g.restore()
 }
 const active=(s,night)=>night&&(s.discover?.broadcast==='northlight'||s.look?.lights===true&&s.source==='vinyl'&&s.recordLoaded==='aurora')
 return {active,driveway,sky:draw.bind(null,false),water:draw.bind(null,true)}
})()
