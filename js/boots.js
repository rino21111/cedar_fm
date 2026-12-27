/* The walk to the lake. A pair of oiled leather hikers with wool cuffs.
   Each ankle pivot follows the corresponding cel, including the planted
   heel, push off, lifted toe, and the two different seated poses. */
window.Boots=(()=>{
 'use strict'
 const C={
  k:'#211922',d:'#3b2020',b:'#5d2a1f',p:'#743924',o:'#99512b',y:'#c17742',h:'#edb45e',
  r:'#ae3523',v:'#7b1e19',l:'#df683c',m:'#443d40',t:'#726459',
  z:'#85745b',w:'#d8bd8e',a:'#eddaab',g:'#474635'
 }
 function art(rows){
  const c=document.createElement('canvas'),g=c.getContext('2d')
  c.width=48;c.height=36
  rows.forEach(([left,row],y)=>{
   for(let x=0;x<row.length;x++){
    const key=row[x]
    if(!C[key])continue
    g.fillStyle=C[key]
    g.fillRect(18+left+x,y+2,1,1)
   }
  })
  // A separate, slightly darker cel for the far foot.
  const far=document.createElement('canvas'),f=far.getContext('2d')
  far.width=c.width;far.height=c.height
  f.drawImage(c,0,0)
  f.globalCompositeOperation='source-atop'
  f.fillStyle='#25193245';f.fillRect(0,0,far.width,far.height)
  return [c,far]
 }
 const sock=[
  [-7,'kkkddddddddddkk'],
  [-8,'kzzwwwwwaawaaawk'],
  [-8,'kzwwawwwawwaawwk'],
  [-8,'kgggggbgggggggzk'],
  [-8,'kzwwwawawwwawaak'],
  [-8,'kkzwwwwwwwawwwwk']
 ]
 const side=art([...sock,
  [-8,'ddkkkkkkkkkkkkkkk'],
  [-9,'kmmttttmmtttmmttmk'],
  [-9,'kmmmmmmmmmmdmmmdkk'],
  [-9,'kdkdkdddddddkrllvdk'],
  [-9,'kboooooyyyybklrbohk'],
  [-9,'kbpyyooooyhdrrrvddd'],
  [-10,'kdbpoopoopovryyyllok'],
  [-10,'kdbpooppppohdvrrrohhk'],
  [-10,'kdbpopppppoooolvrrrdkkk'],
  [-10,'kddbbbbpopppoyhbvlllloyk'],
  [-10,'kmdpbyybppppooopbrrvbyyykkkkk'],
  [-10,'kmdbooyybppppoooyhdvyooyyyyyyyk'],
  [-10,'kddbpopyoooppopoyppppooyhhhhyyyk'],
  [-10,'kdbbbbbpppopoooobpppppooyyyoooook'],
  [-10,'kdbbbbpbbbbpppppbpoooooooooppdddk'],
  [-10,'kpppbbbpbbbbbbbbbbbpbbbpppdddmmtmk'],
  [-10,'khyyyooooppbyyyyoyopooobdddmmmmmkk'],
  [-10,'kbdpoyyyoyyypbpppoyyyooooyyoyyyybk'],
  [-10,'kkddddddddddddddddddddddddddddddkk'],
  [-10,'ktmmmmmtmmmmmmmmmmmmmmttmmmtmmtkk'],
  [-10,'kmmkmmmkmmmkkkkkkmmkmmdkmmkmmkk'],
  [-10,'kkk kkk kkk      kk kkk kk kk']
 ])
 // Both front and back views flare very slightly toward the outside.
 const front=art([...sock,
  [-9,'kkkddddkkkkddddkkk'],
  [-9,'kmmttmmdkbkdmmtmtmk'],
  [-9,'kmmmbbdbyoybdppmmmk'],
  [-9,'kkpobhydrrrdhyppbkk'],
  [-9,'kbboobrllyllrboopbk'],
  [-9,'kbpoohdrrrrrdhoopbk'],
  [-9,'kbpooovlylylvoooppk'],
  [-9,'kbpopbhrrrrrrhoopbk'],
  [-9,'kbpoppbllylylrppobdk'],
  [-9,'kbpooophrrrrrdhopobk'],
  [-9,'kdbpppbyyylllyboopbk'],
  [-9,'kdbpbpohdvrrrvdbbpppk'],
  [-9,'kdbpbbpopyyyyyooopppk'],
  [-9,'kkbbpbooyhyyyyyyoopobk'],
  [-9,'kdbbppooyyhyyyyyoooobk'],
  [-9,'kdbbbpppooooooooppppdk'],
  [-9,'kmdppbbppppppppbbddmmk'],
  [-9,'kmmdmmddbbbbdddmmmtmmk'],
  [-9,'kddtmmmmmmttttmmmmmbdk'],
  [-9,'kbdyyyooyoyoyooyoyybk'],
  [-9,'kkbddddddddddddddddkk'],
  [-8,'ktmmmmmtmmtmmmtmmkk'],
  [-8,'kkmmkmmmkmmkmmdmkk'],
  [-7,'kk kkk kkk kk kk']
 ])
 const rear=art([...sock,
  [-9,'kkkdddkkkdddddkkk'],
  [-9,'kttmmmkoyhkmmtttmk'],
  [-9,'kmmmmmkpyykmmmmmmk'],
  [-9,'kkddddkpyokddddkkk'],
  [-9,'kbopyykpokkyyoyypk'],
  [-9,'kbbpookbbkkoooopbk'],
  [-9,'kbopyopbbppoyooobk'],
  [-9,'kbboyyoooopppoooobk'],
  [-9,'kbboyopppppooopypok'],
  [-9,'kdbppooyyyyoooppyok'],
  [-9,'kdbbyyyyyyyyyoobppok'],
  [-9,'kdbpbbooooopppboopyk'],
  [-9,'kbbppbbbbbbbbboopopk'],
  [-9,'kdbpppooyyyooobpoppbk'],
  [-9,'kdbbpopyoooooopbppbbdk'],
  [-9,'kkdbbooooooppppppbbddk'],
  [-9,'kmkdbbbppppbbbdddmmttk'],
  [-9,'kmmkddddddddmmmdkbmmdk'],
  [-9,'kybmmmmtmmtmmmmkoyybk'],
  [-9,'kpoyyoyyyoyyoyybdddk'],
  [-9,'kkkddddddddddddkmkk'],
  [-8,'ktmtmmmtmmtmmmtmkk'],
  [-8,'kmmkmmmkmmmkmmkmk'],
  [-7,'kk kkk kkk kk kk']
 ])
 const tread=art([...sock,
  [-8,'kmtmmkbyydkmmtmmk'],
  [-8,'kdoookdpbkboooobk'],
  [-9,'kbbyooooooyyooobk'],
  [-9,'kbbppoooooppppbbk'],
  [-9,'kdbbppbbbbbbbbbdk'],
  [-9,'kddbpoyyyyyooopbk'],
  [-9,'kykkddddddddddkkk'],
  [-9,'kkmmmtkmmmkmmmtkk'],
  [-9,'kmmmmkmmmtkmmmtmk'],
  [-9,'kkddkddkdddkdddkk'],
  [-9,'kkmmkmmmkmmkmmtkk'],
  [-9,'kmttdkmmkmdkmmmkk'],
  [-9,'kmmmddkkdddkmmmdk'],
  [-9,'kkdkmkdddkmkdddkk'],
  [-9,'kmmmkmmmkmmmkmmkk'],
  [-9,'kmmkdmttkmmdkmmmk'],
  [-9,'kkddkmdkkkmdkddkk'],
  [-9,'kmmmkmmmkmmmkmmkk'],
  [-8,'kttdkmmmtmmkdttk'],
  [-8,'kmmkddkkkddkkmmk'],
  [-7,'kmmmktmmmtkmmmk'],
  [-7,'kkmmkmmtmmkmmkk'],
  [-6,'kkkdkkmkkdkkk'],
  [-4,'kkkkkkkkk']
 ])
 // Pose entries run from the far foot to the near foot. Positions are
 // in native scene pixels relative to the player's foot registration.
 // x, y, shoe, degrees, width, cuff height.
 const S=side,F=front,B=rear,T=tread
 const walks=[
  [[-3,-12,S]],
  [[-31,-20,S,39,.91],[23,-13,S,-20]],
  [[-30,-25,S,75,.91],[10,-13,S]],
  [[34,-20,S,6,.9],[24,-13,S,6,.94]],
  [[-9,-12,F,0,-1],[9,-12,F]],
  [[-6,-23,F,1,-.92,.9],[5,-12,F,2]],
  [[6,-23,F,-1,.92,.9],[-5,-12,F,-2,-1]],
  [[-10,-12,F,0,-1],[8,-12,F]],
  [[-9,-12,B,0,-1],[9,-12,B]],
  [[-7,-23,B,0,-.9,.88],[5,-12,B]],
  [[-6,-16,B,2,-.9,.85],[1,-13,T,12,.95]],
  [[-7,-12,B,0,-1],[11,-12,B]],
  [[17,-12,S,3,.83,.84],[-22,-20,S,103,.81,.74]],
  [[-3,-12,S]],
  [[1,-12,S]],
  [[2,-12,S]],
  [[6,-38,S,48,.85,.83],[-16,-13,S,5]],
  [[-41,-20,S,30,.94],[33,-16,S,-29]],
  [[-25,-38,S,86,.92,.9],[0,-13,S]],
  [[-38,-20,S,33,.93],[23,-14,S,-24]],
  [[-5,-12,S,0,1.06]],
  [[-37,-20,S,33,.93],[29,-14,S,-24]],
  [[-10,-12,F,0,-1.09],[11,-12,F,0,1.09]],
  [[-12,-12,B,0,-1.06],[8,-12,B,0,1.06]],
  [[-3,-12,S,0,1.06]],
  [[-40,-20,S,33,.93],[29,-14,S,-24]],
  [[-9,-12,F,0,-1.07],[10,-12,F,0,1.07]],
  [[-18,-12,S,6,.95],[7,-12,S]],
  [[38,-17,S,7,.91],[25,-12,S,7,.94]],
  [[16,-12,S,2,.83,.84],[-30,-20,S,105,.83,.74]],
  [[0,-12,S,0,1.06]],
  [[1,-12,S,0,1.04]],
  // Extra profile, approaching and departing cels in walk-steps.png.
  [[-34,-20,S,37,.91],[23,-14,S,-13]],
  [[-31,-28,S,62,.91],[12,-13,S]],
  [[22,-14,S,-12,.92],[-18,-13,S,5]],
  [[20,-13,S,-5,.93],[-34,-23,S,44,.94]],
  [[-5,-12,S,0,.94],[-15,-32,S,67,.92,.9]],
  [[-26,-16,S,17,.92],[22,-22,S,-9,.96]],
  ...[F,B].flatMap(art=>[1,-1,-1,1].map((sign,i)=>[
   [-sign*8,i%2?-17:-20,art,0,-sign*.95,.95],[sign*8,-12,art,0,sign]
  ]))
 ]
 // Crop each underlying foot above the instep so that the old toe
 // never protrudes below a rolled heel. Leave low knees and hands intact.
 const cuts={
  1:[-21],2:[-26,-11,-26,-11,-17],3:[-21],
  5:[-24],6:[-24],9:[-24],10:[-23],
  12:[-19,-24,-19,-20,-14,-13,-10,-3,-4,6,1,11,1,19,-16],
  16:[-16,-2,-16,-1,-38],17:[-21,27,-21,42,-30],
  18:[-40,-21,-40,-21,-16],19:[-24,29,-24,43,-28],21:[-24,30,-24,43,-29],25:[-24,30,-24,43,-29],
  28:[-20],29:[-22,-31,-22,-27,-14,-20,-10,-9,-4,6,0,10,0,17,-14],
  32:[-23,0,-23,0,-18],33:[-30,-19,-30,-16,-18],34:[-19],
  35:[-24,0,-24,0,-19],36:[-33,-13,-33,-11,-18],37:[-19,0,-19,0,-25],
  38:[-22],39:[-21],40:[-22],41:[-21],42:[-22],43:[-21],44:[-22],45:[-21]
 }
 // In the two kneeling cels the reaching hand and the near knee
 // overlap the opposite hiking boot, all the way down to the sole.
 const knee={
  12:new Path2D('M20 -35V-23L16 -19L17 -15V-8L15 -4L10 1H48V-35Z'),
  29:new Path2D('M17 -35V-21L12 -15L13 -11L12 -6L7 1H48V-35Z')
 }
 // Dark wool leggings for the high country. They take the place of the
 // bare skin in each leg drawing and keep its folds and black outline, so
 // they always meet the shorts at the painted hem.
 const knit=new WeakMap()
 function region(g,index){
  g.beginPath()
  if(index===3)g.rect(9,-57,48,61)
  else if(index===12||index===29){
   // Trace around the resting fingers in the two crouch poses.
   const rim=index===12?[[-23,-18],[-9,-14],[-2,-22],[5,-24],[12,-19],[18,-21],[16,-27],[14,-35],[19,-47],[33,-47],[39,-8],[14,3],[-14,3]]:
    [[-21,-18],[-11,-14],[-4,-22],[0,-21],[6,-9],[17,-9],[16,-16],[12,-24],[7,-42],[25,-50],[34,-34],[28,-4],[-15,3]]
   for(const [x,y] of rim)g.lineTo(x,y)
   g.closePath()
  }else{
   // Stay below the swinging hands.
   g.rect(-65,-50,130,53)
   g.rect(-17,-53,34,4)
   if(index===16)g.rect(4,-66,35,22)
  }
 }
 function leggings(index,cel,a,d){
  const kept=knit.get(cel)
  if(kept?.a===a)return kept.canvas
  const canvas=document.createElement('canvas')
  canvas.width=140;canvas.height=74
  const g=canvas.getContext('2d',{willReadFrequently:true})
  g.save();g.translate(70,68)
  region(g,index);g.clip()
  g.setTransform(a,0,0,d,70,68);cel(g)
  g.restore()
  const tile=g.getImageData(0,0,140,74),p=tile.data
  let found=false
  for(let i=0;i<p.length;i+=4){
   const [r,v,b]=[p[i],p[i+1],p[i+2]]
   // Skin is redder than the khaki shorts, even on the shaded leg,
   // and nothing else down here is as bright.
   if(r<186&&(r<45||r<v*(r<96?1.7:r<150?1.42:1.34)||r-b<(r<96?24:44))){p[i+3]=0;continue}
   const light=.58+.5*(r*.3+v*.59+b*.11)/180
   p[i]=54*light;p[i+1]=57*light;p[i+2]=66*light
   found=true
  }
  if(!found)return null
  g.putImageData(tile,0,0)
  knit.set(cel,{a,canvas})
  return canvas
 }
 function draw(ctx,index,sheet,cel,cold=false){
  const {a,d,e,f}=ctx.getTransform()
  const scale=(sheet===3?.985:1)*Math.abs(a)/(1.30*SceneRaster.scale)
  ctx.save()
  ctx.imageSmoothingEnabled=false
  ctx.setTransform(Math.sign(a)*scale,0,0,Math.sign(d)*scale,Math.round(e),Math.round(f))
  ctx.save()
  const cut=cuts[index]||[-17]
  ctx.beginPath()
  ctx.moveTo(-100,-220);ctx.lineTo(-100,cut[0])
  for(let i=1;i<cut.length;i+=2)ctx.lineTo(cut[i],cut[i+1])
  ctx.lineTo(100,cut[cut.length-1]);ctx.lineTo(100,-220);ctx.clip()
  ctx.setTransform(a,0,0,d,e,f)
  cel(ctx)
  if(cold){
   const legs=leggings(index,cel,Math.abs(a),d)
   if(legs){
    // The drawings land on whole pixels. Lay the wool on the same ones.
    ctx.setTransform(Math.sign(a),0,0,1,Math.round(e),Math.round(f))
    ctx.drawImage(legs,-70,-68)
   }
  }
  ctx.restore()
  const pair=walks[index]
  for(let i=0;i<pair.length;i++){
   const [x,y,art,degrees=0,width=1,height=1]=pair[i]
   ctx.save()
   if(!i&&knee[index])ctx.clip(knee[index])
   ctx.translate(x,y)
   ctx.rotate(degrees*Math.PI/180)
   ctx.scale(width,height)
   ctx.drawImage(art[Number(i<pair.length-1)],-18,-20)
   ctx.restore()
  }
  ctx.restore()
 }
 return {draw}
})()
