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
 // Widths, reach and transmission from left to right, including the
 // small openings between folds on the right of the window.
 const panes=[
  [466,481,496,.58],[516,594,752,.91],[632,661,488,.68],
  [716,785,826,1],[825,868,711,.75],[888,904,497,.45],[915,921,398,.31]
 ]
 const aperture=[234,-1.03,4/3/depth,panes.map(([a,b])=>[a*.75,b*.75])]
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
 // Varnish rubbed pale where the slippers turn towards the end of
 // the bed. The exposed grain stays parallel to the board under it.
 function wear(g,night){
  pool(g,343,467,93,50,night?'#f7874229':'#ffc58235')
  const base=night?'#f1914929':'#ffcc8438'
  for(const [u,y,w,n] of [[347,450,4,22],[352,464,7,18],[357,455,2,23],[363,460,6,35],
   [371,449,4,28],[376,449,8,32],[380,483,3,13],[389,452,3,14],
   [392,465,3,25],[396,470,10,19],[404,474,6,17],[412,448,3,27],
   [389,407,2,14],[395,399,5,17],[404,405,4,15],[419,464,3,15]]){
   strip(g,u,w,y,y+n,base)
   strip(g,u+1,1,y+3,y+n-4,base)
   strip(g,u+w-1,1,y+n-6,y+n+3,'#54223342')
  }
  g.fillStyle='#51243062'
  g.fill(new Path2D('M307 477L325 470L321 473L313 476Z M350 478L364 472L356 477Z M365 464L372 462L378 462Z'))
  g.fillStyle='#ffd2967c'
  g.fillRect(312,477,5,1);g.fillRect(353,478,4,1);g.fillRect(371,464,6,1)
 }
 // Edge of the filtered light at a given depth. The folded cloth bows
 // across the mat. Farther left a few shaded needles cut into the beams.
 function edge(a,y){
  if(a===825)return round(7+5*sin((y-306)/38)+3*sin((y-315)/19))
  if(a===716)return y<355?max(0,round((355-y)*.34)):0
  if(a!==516&&a!==632)return 0
  const d=y-(a===516?376:425)
  return round(max(0,8-abs(d+21)*1.3,18-abs(d+11)*1.5,23-abs(d),16-abs(d-19)*1.1,7-abs(d-32)))
 }
 function light(g,dawn,mat){
  const honey=g.createLinearGradient(0,back,0,720)
  honey.addColorStop(0,dawn?'#ffbd5b':'#ffd49d')
  honey.addColorStop(1,dawn?'#ff8126':'#ffa252')
  for(const [a,b,reach,strength] of panes){
   for(let y=mat?385:back;y<(mat?521:720);y++){
    const x=project(a,y),w=project(b,y)-x-edge(a,y)
    const lit=strength*min(1,max(0,(reach-y)/125))
    if(!lit)break
    g.globalAlpha=lit
    g.fillStyle='#ffb64126';g.fillRect(x-6,y,w+12,1)
    g.fillStyle='#ffcf6a37';g.fillRect(x-2,y,w+4,1)
    g.globalAlpha=lit*(mat?.42:.86)
    g.fillStyle=honey;g.fillRect(x,y,w,1)
    g.globalAlpha=lit
    g.fillStyle='#fff0ae4a';g.fillRect(x,y,2,1)
    g.fillStyle='#b847283b';g.fillRect(x+w-2,y,2,1)
    if(a===825){
     // Cool silk over the last bright band, a warm slip of lining
     // between that fold and the next. Both continue over the border.
     const fold=project(887,y)+round(3*sin(y/29))
     g.fillStyle='#33204472';g.fillRect(x+w,y,fold-x-w,1)
     g.fillStyle='#3820445b';g.fillRect(x+w,y,4,1)
     g.fillStyle='#fdd38e8c';g.fillRect(fold-2,y,3,1)
    }
    if(!mat&&w>15&&(y+a)%31===0){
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
   M341 539 H352 L361 552 L358 652 L332 677 H138 V649 H341 Z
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
 // Loop a few courses of yarn through the binding. The ends have
 // been flattened underfoot, with loose stitches at either edge.
 function pile(g){
  const {dot,noise}=SceneRaster.pens(g)
  const edge=(u,y)=>round(focus+u*(1+(y-387)/1090))
  for(let j=0;j<16;j++){
   const y=388+8*j
   for(let u=-164;u<160;){
    const k=j*359+u,n=6+round(noise(k)*8),x=edge(u,y)
    const v=y+round(1.4*noise(k+8))
    dot(x,v+3,'#2d202c47',n-1)
    dot(x+1,v+2,'#ffd2893f',n-3)
    if(noise(k+27)>.26){
     dot(x+2,v+1,'#ffdc994d',3)
     dot(x,v,'#30122937',3)
    }
    if(n>10)dot(x+4,v+5,'#ffdd822a',n-7)
    u+=n
   }
  }
  for(let i=0;i<25;i++){
   const y=388+i*5
   for(const sign of [-1,1]){
    const x=edge(sign*166,y),w=4+round(noise(14*i+sign)*6)
    dot(sign<0?x-w:x,y+2,'#24112699',w)
    dot(sign<0?x-w:x,y,'#edbd7e85',w-1)
   }
  }
 }
 // Offcuts at the back wall and lengths between each pair of joints.
 const starts=[33,115,62,127,78,31,125,62,107,38,147,82,26,120,73,27,158,67,110,55,148,79,37,99,52,122,25,81]
 const stock=[181,131,217,161,142,198,181,159,208,143,176,166,196]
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
   for(const [x,y,w,h] of [[393,345,106,197],[142,461,145,131],[1050,320,146,173],[845,597,77,206],[1188,719,165,96],[1214,358,118,96]])
    pool(g,x,y,w,h,'#ff761685')
  }else if(!shade){
   pool(g,659,343,472,471,dawn?'#f990397d':'#ffbe805a')
   light(g,dawn,false)
  }
  wear(g,night)
  for(let n=0;n<starts.length;n++){
   const u=focus+(n-13.5)*plank
   let z=starts[n]-stock[n*4%stock.length]
   for(let j=0;z<300;j++){
    const length=stock[(n*4+j*3)%stock.length]
    timber(g,u,z,length,n*11+j+4,night)
    z+=length
   }
  }
  shadows(g)
  g.restore()
  bedroomRug(g,key,true)
  pile(g)
  if(!night&&!shade){
   g.save();g.clip(new Path2D('M430 385 H788 L815 521 H408 Z'))
   light(g,dawn,true)
   g.restore()
  }
 }
 return {paint,project,aperture}
})()
