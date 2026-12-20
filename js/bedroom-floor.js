/* Refined bedroom. The rug widens by 40px over 130px of depth.
   The two long edges meet near (611,-708) in the room's native pixels. */
window.BedroomFloor=(()=>{
 'use strict'
 const {round,abs,min,max,sin}=Math
 const back=312,focus=611,depth=1020
 const xAt=(u,y)=>round(focus+(u-focus)*(1+(y-back)/depth))
 const yAt=z=>round(back+z/(1-z/depth))
 // Project the window openings onto the rug and boards on one plane.
 // Lighting uses the same aperture in the walker's logical coordinates.
 const panes=[[466,486],[518,581],[635,663],[723,784],[823,853],[901,921]]
 const aperture=[234,-1.03,4/3/depth,panes.map(pair=>pair.map(u=>u*.75))]
 const project=(u,y)=>round(u+(-1.03+(u-350*4/3)/depth)*(y-back))
 const plank=47
 const stain=['#46182c1a','#ffe0920d','#f07b1c1a','#4c142627','#e692381e','#6523300f','#ffe4a016']
 function strip(g,u,w,y,end,ink){
  g.fillStyle=ink
  for(let v=y;v<end;v++){
   const left=xAt(u,v)
   g.fillRect(left,v,max(1,xAt(u+w,v)-left),1)
  }
 }
 function timber(g,u,z,length,i,night){
  const y=max(back,yAt(z)),end=min(720,yAt(z+length))
  if(y>=end)return
  const k=i%7
  strip(g,u,plank,y,end,stain[k])
  // Tongue and groove, then two end nails recessed into the wood.
  strip(g,u,1,y,end,night?'#120f2777':'#47212b99')
  strip(g,u+1,1,y,end,night?'#ffb35828':'#ffcc7a54')
  if(z>0){
   const left=xAt(u,y),width=xAt(u+plank,y)-left
   g.fillStyle='#311123ad';g.fillRect(left,y,width,1)
   g.fillStyle=night?'#fbad7528':'#ffd28578';g.fillRect(left+1,y+1,width-1,1)
   for(const off of [6,plank-7]){
    const x=xAt(u+off,y+5)
    g.fillStyle='#3a172999';g.fillRect(x,y+5,2,2)
    g.fillStyle='#ffdb836e';g.fillRect(x,y+7,2,1)
   }
  }
  // Grain follows each board's axis and turns around the heartwood.
  const center=yAt(z+length*.56),knot=u+11+3*k
  for(let j=0;j<6;j++){
   const a=(i*23+j*31)%101
   const top=max(y,yAt(z+length*(a*.007+.05)))
   const tail=min(end,top+12+(j*39+a)%58)
   const start=u+5+j*7+(a%4)
   g.fillStyle=j%3===0?'#ffce8150':'#42142838'
   for(let v=top;v<tail;v++){
    const curl=max(0,1-abs(v-center)/26)
    const x=xAt(start+sin(v*.058+i)*.7+(start<knot?-3:3)*curl*curl,v)
    g.fillRect(x,v,1,1)
   }
  }
  if(i%3===0&&center>y+17&&center<end-16){
   for(let v=-13;v<=13;v++){
    const x=xAt(knot,center+v)
    const w=round(4*(1-abs(v)/13))
    g.fillStyle='#380f246a';g.fillRect(x-w,center+v,1,1)
    g.fillStyle='#ffb45b54';g.fillRect(x+w,center+v,1,1)
    if(abs(v)<5){g.fillStyle='#41182a80';g.fillRect(x-1,center+v,2,1)}
   }
  }
 }
 function pool(g,x,y,w,h,ink){
  g.save();g.translate(x,y);g.scale(w,h)
  const glow=g.createRadialGradient(0,0,0,0,0,1)
  glow.addColorStop(0,ink);glow.addColorStop(1,ink.slice(0,7)+'00')
  g.fillStyle=glow;g.fillRect(-1,-1,2,2)
  g.restore()
 }
 function light(g,dawn,mat){
  const honey=g.createLinearGradient(0,back,0,720)
  honey.addColorStop(0,dawn?'#ffbd5b':'#ffd49d')
  honey.addColorStop(1,dawn?'#ff8126':'#ffa252')
  for(const [a,b] of panes){
   for(let y=mat?385:back;y<(mat?521:720);y++){
    const x=project(a,y),w=project(b,y)-x
    // Shorter shafts below the high cedar boughs outside the glass.
    const reach=a===635?461:a===901?400:a===466?505:830
    const lit=min(1,max(0,(reach-y)/64))
    if(!lit)break
    g.globalAlpha=lit
    g.fillStyle='#ffb64126';g.fillRect(x-6,y,w+12,1)
    g.fillStyle='#ffcf6a37';g.fillRect(x-2,y,w+4,1)
    g.globalAlpha=lit*(mat?.28:.86)
    g.fillStyle=honey;g.fillRect(x,y,w,1)
    g.globalAlpha=lit
    g.fillStyle='#fff0ae4a';g.fillRect(x,y,2,1)
    g.fillStyle='#b847283b';g.fillRect(x+w-2,y,2,1)
    if(!mat&&(y+a)%31===0){
     const q=(y*3+a)%min(23,w-10)
     g.fillStyle='#fff4b45c';g.fillRect(x+3+q,y,min(w-9-q,14+q),1)
    }
   }
  }
  g.globalAlpha=1
 }
 function shadows(g){
  // Feet, plinths and the rug lip block light on the same surface.
  g.fillStyle='#2e132b66'
  g.fill(new Path2D(`M60 439 H339 L310 468 H58 Z M412 515 H818 L804 530 H398 Z
   M341 535 H365 L357 655 L332 677 H138 V649 H341 Z
   M850 510 L868 640 H1250 V669 L1233 677 H852 L838 631 Z
   M363 305 H452 V319 L420 332 H341 Z M960 332 L1007 313 H1180 L1168 338 Z
   M342 437 L393 434 L374 460 L329 463 L324 452 Z`))
  g.fillStyle='#1d10289e'
  g.fill(new Path2D(`M58 434 H325 L304 457 H59 Z M413 516 H809 L806 524 H403 Z
   M145 654 H355 L342 668 H145 Z M854 633 H1246 L1234 660 H867 Z
   M355 301 H438 L429 322 H355 Z M988 323 H1170 L1164 332 H983 Z`))
  for(const [x,y,w,h] of [[165,450,163,23],[1017,329,45,8],[1140,330,46,9],[369,449,36,11],
   [885,666,31,7],[1031,666,31,7],[1065,664,29,8],[1236,663,23,8],[342,662,35,9]]){
   pool(g,x,y,w,h,'#120e25a1')
  }
 }
 function paint(g,key,mask,shade){
  const night=key==='bed-night',dawn=key==='bed'
  g.save();g.clip(mask,'evenodd')
  const cedar=g.createLinearGradient(0,back,0,720)
  cedar.addColorStop(0,night?'#312635':dawn?'#88402c':'#924631')
  cedar.addColorStop(.4,night?'#4a2630':dawn?'#ad5735':'#ae613e')
  cedar.addColorStop(1,night?'#2e1828':dawn?'#713331':'#84402e')
  g.fillStyle=cedar;g.fillRect(0,back,1280,720-back)
  if(night){
   for(const x of [548,657,761,830])pool(g,x,316,107,309,'#396dc089')
   for(const [x,y,w,h] of [[393,345,106,197],[142,461,145,131],[1050,320,146,173],[845,597,77,206],[1188,719,165,96]])
    pool(g,x,y,w,h,'#ff761685')
  }else if(!shade){
   pool(g,659,343,472,471,dawn?'#f990397d':'#ffbe805a')
   light(g,dawn,false)
  }
  for(let n=0;n<28;n++){
   const u=focus+(n-13.5)*plank
   let z=-((n*71+43)%160)
   for(let j=0;z<300;j++){
    const length=146+(n*37+j*13)%35
    timber(g,u,z,length,n*11+j+4,night)
    z+=length
   }
  }
  shadows(g)
  g.restore()
  bedroomRug(g,key,true)
  if(!night&&!shade){
   g.save();g.clip(new Path2D('M430 385 H788 L815 521 H408 Z'))
   light(g,dawn,true)
   g.restore()
  }
 }
 return {paint,project,aperture}
})()
