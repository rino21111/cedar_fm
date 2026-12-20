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
 // In the three-quarter views the laces cross the tongue towards the
 // toe. Turn the heel tab into view on the return leg of the path.
 const approach=art([...sock,
  [-8,'kkddddkkkddddddkk'],
  [-9,'kmmttmmmdrrdkmttmk'],
  [-9,'kmmmmmbklrlvkmmdkk'],
  [-9,'kdkkdkbyvdddyybbdk'],
  [-9,'kbyyoykhrllllvvhodk'],
  [-9,'kbppookordddrrhyobk'],
  [-10,'kdbpoopbhvllylohhobk'],
  [-10,'kdboppppyrvlrrdhhyodk'],
  [-10,'kdboppopyhrdddvrlyhbk'],
  [-10,'kdbbpoopphvllyllopohyk'],
  [-10,'kmdbyybppobdlvrrohhyoykk'],
  [-10,'kmdbooyybppoydrrlyooyhhyk'],
  [-10,'kdbbpopyoooppopyhyyyyhhhoyk'],
  [-10,'kdbbbbbppoobppopyyyoooyyyopk'],
  [-10,'kpbbpppbbbpppppppooooooopbbdk'],
  [-10,'koyyppppbbbbbbpppppppbbbdddkk'],
  [-10,'kkdoyyyyyopppppppbbbddddppmmtk'],
  [-10,'kmmkddpooyyyoyyyyyyyoyyymmmtmk'],
  [-10,'kkmmtmkdddbbbpoyyyyyyhyyykmmkk'],
  [-9,'kkmktmmktdddddddddddddkttmkk'],
  [-7,'kk kmkmmttmmmmmmmmmttmmmkk'],
  [-3,'kkk kmktmmmmtmmmmmmmkk'],
  [2,'kkk kkk kmkkmmkk'],
  [7,'kk kkk kk']
 ])
 const depart=art([...sock,
  [-8,'kkkddkdddkkkdddkk'],
  [-9,'kttmmkyhpkmtttmmmk'],
  [-9,'kmmmdkoypkmmmmmdkk'],
  [-9,'kkdddkppbkkdkdkkvdk'],
  [-9,'kboyykpokoyyoylryhk'],
  [-9,'kbpoobkbkooooyyvrodk'],
  [-10,'kdbpoyykbkyyppoyrvllok'],
  [-10,'kdbbpooyyooppoyhdrrryyk'],
  [-10,'kdbopooppyyoopoohvlloyykk'],
  [-10,'kdbbpoyyyyhooooobddyoyhyykk'],
  [-10,'kdbpbyoooyyyppppooyhhyyyyppkk'],
  [-10,'kmmbooooyyobpppooppoooooppbbpk'],
  [-10,'kmdbyyyooobbbbbbbppppbdddyohhk'],
  [-10,'kmdboopyyyyyyyybppppoooyyyddkk'],
  [-10,'kddbbbbbbbboooooooooyyddkkmtmk'],
  [-10,'kdpppbbppppppppooyyddkmmmtmmkk'],
  [-10,'kyhyooyyyyoyyydddkmttmmkmkkk'],
  [-10,'kpoyyyoyyyyyddkmmmtmmkmmkkk'],
  [-10,'kkddbbbdddkmtmmmmkkmkmkkk'],
  [-10,'kmtmttmtmmmmkmkmmmkmkk'],
  [-10,'kkmmkmmmkmmmmmkmmkkk'],
  [-9,'kkk kkkmkkmkmmkkk'],
  [-8,'kkk kkk kkk kkk'],
  [-6,'kkk kkk kk']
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
  [[1,-12,S,0,1.04]]
 ]
 // Crop each underlying foot above the instep so that the old toe
 // never protrudes below a rolled heel. Leave low knees and hands intact.
 const cuts={
  1:[-21],2:[-26,-11,-26,-11,-17],3:[-21],
  5:[-24],6:[-24],9:[-24],10:[-23],
  12:[-19,-24,-19,-20,-14,-13,-10,-3,-4,6,1,11,1,19,-16],
  16:[-16,-2,-16,-1,-38],17:[-21,27,-21,42,-30],
  18:[-40,-21,-40,-21,-16],19:[-24,29,-24,43,-28],21:[-24,30,-24,43,-29],25:[-24,30,-24,43,-29],
  28:[-20],29:[-22,-31,-22,-27,-14,-20,-10,-9,-4,6,0,10,0,17,-14]
 }
 // In the two kneeling cels the reaching hand and the near knee
 // overlap the opposite hiking boot, all the way down to the sole.
 const knee={
  12:new Path2D('M20 -35V-23L16 -19L17 -15V-8L15 -4L10 1H48V-35Z'),
  29:new Path2D('M17 -35V-21L12 -15L13 -11L12 -6L7 1H48V-35Z')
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
  cel(ctx);ctx.restore()
  if(cold){
   // Dark wool gaiters follow the outline and painted folds of each
   // lower leg. Draw beneath the boot laces, clear of the petting hand.
   ctx.save()
   ctx.globalCompositeOperation='source-atop'
   ctx.beginPath()
   if(index===3){
    ctx.rect(9,-54,48,58)
   }else if(index===12||index===29){
    // Trace around the resting fingers in the two crouch poses.
    const rim=index===12?[[-23,-18],[-9,-14],[-2,-22],[5,-24],[12,-19],[18,-21],[16,-27],[14,-35],[20,-43],[33,-43],[39,-8],[14,3],[-14,3]]:
     [[-21,-18],[-11,-14],[-4,-22],[0,-21],[6,-9],[17,-9],[16,-16],[12,-24],[7,-42],[25,-50],[34,-34],[28,-4],[-15,3]]
    for(const [x,y] of rim)ctx.lineTo(x,y)
    ctx.closePath()
   }else{
    ctx.rect(-65,-48,130,51)
    if(index===16){
     ctx.moveTo(4,-51);ctx.lineTo(16,-66);ctx.lineTo(39,-66);ctx.lineTo(39,-44);ctx.lineTo(4,-44)
    }
    if(index===5||index===6)ctx.rect(-17,-54,34,12)
   }
   ctx.clip()
   const wool=ctx.createLinearGradient(0,-59,0,-16)
   wool.addColorStop(0,'rgba(41,50,62,.85)')
   wool.addColorStop(.77,'rgba(25,38,51,.82)')
   wool.addColorStop(1,'rgba(17,21,38,.91)')
   ctx.fillStyle=wool
   ctx.fillRect(-65,-68,130,71)
   ctx.restore()
  }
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
 // The heel, tread, bevel and toe are successive contact points on
 // the side drawing. Roll around each corner until the next touches.
 function rocker(angle,boots=true,coat=false){
  const c=Math.cos(angle),s=Math.sin(angle)
  let x=angle<0?-10:19,y=10,travel=x
  if(boots){
   if(angle>Math.atan(.5)){x=23;y=8;travel+=Math.hypot(4,2)}
   if(angle>Math.PI/4){x=24;y=7;travel+=Math.SQRT2}
  }else{
   // The two barefoot cels have shorter, rounder toes and a lower heel.
   travel=x=angle<0?-8:coat?18:19
   y=coat?9:8
   if(angle>Math.PI/4){
    const edge=coat?4:2
    x+=edge;y-=edge;travel+=edge*Math.SQRT2
   }
  }
  return {x:travel-(x*c-y*s),y:-(x*s+y*c)}
 }
 // Register the sole to the ground, but point the cuff up the shin.
 // Overlap the two cuts through the flexible leather above the heel.
 function step(ctx,sideView,back,far,flex,pitch,calf){
  const tile=(sideView?S:back?B:F)[+far]
  ctx.save()
  ctx.rotate(flex)
  if(calf)ctx.scale(1,Math.min(1,Math.max(.52,(calf-3)/18)))
  ctx.drawImage(tile,0,0,30,19,-18,-20,30,19)
  ctx.restore()
  if(sideView){
   ctx.drawImage(tile,0,15,48,21,-18,-5,48,21)
   return
  }
  // Only reveal the underside when the sole tilts towards the viewer.
  const facing=back?pitch:-pitch
  const rows=Math.round(Math.max(0,facing)*(back?17:15))
  ctx.save()
  if(facing<0)ctx.scale(1,1+facing*.18)
  ctx.drawImage(tile,0,14,48,22,-18,-6,48,22)
  if(rows)ctx.drawImage(T[+far],0,32-rows,48,rows,-18,12-rows,48,rows)
  ctx.restore()
 }
 // Projection of the tread in the two diagonal views. At each corner
 // the load moves along the edge to the next lug. Measure its travel
 // along the tread so the pivot is continuous when the edge lies flat.
 const approaching=[[-7,9],[-3,10],[7,12],[16,12],[18,11],[19,10]]
 const departing=[[-6,12],[4,12],[7,11],[17,6],[20,4]]
 const bareFront=[[-8,6],[-5,8],[3,9],[13,9],[16,8],[17,6]]
 const bareBack=[[-6,9],[3,9],[13,5],[16,3]]
 function obliqueRock(pitch,back,boots=true){
  const points=boots?(back?departing:approaching):(back?bareBack:bareFront)
  const c=Math.cos(pitch),s=Math.sin(pitch)
  const flat=back?0:2
  let [x,y]=points[flat],track=x
  const step=pitch<0?-1:1
  for(let i=flat+step;points[i];i+=step){
   const [u,v]=points[i]
   if((u-x)*s+(v-y)*c<0)break
   track+=step*Math.hypot(u-x,v-y)
   x=u;y=v
  }
  return {x:track-(x*c-y*s),y:-(x*s+y*c)}
 }
 function oblique(ctx,back,far,shin,pitch,calf=24){
  const tile=(back?depart:approach)[+far]
  ctx.save()
  ctx.rotate(shin)
  // Shorten the visible cuff as the calf turns away from the viewer.
  // Its lower edge still meets the instep at the ankle pivot.
  ctx.scale(1,Math.min(1,Math.max(.55,(calf-4)/18)))
  ctx.drawImage(tile,0,0,30,19,-18,-20,30,19)
  ctx.restore()
  ctx.save()
  ctx.rotate(pitch)
  ctx.drawImage(tile,0,15,48,21,-18,-5,48,21)
  ctx.restore()
 }
 return {draw,step,rocker,obliqueRock,oblique}
})()
