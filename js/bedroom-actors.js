/* Bedroom portraits. The original walkers own foot placement, clothing and
   gestures. Cache only unlit drawings so that sunlight can still move. */
window.BedroomActors=(()=>{
 'use strict'
 const cache=new Map(),moving=[]

 // Narrow material ramps keep the small shapes readable on a lit floor.
 function palette(r,g,b,pet,hair){
  if(pet){
   if(g>.76*r&&g>55)return g>85?0x99ab43:0x657838
   return r<61?0x2a1a2a:r<118?0x85402d:r<169?0xb8552b:r<236?0xe4873e:0xffb567
  }
  if(r<46&&g<44&&b<44)return 0x21192f
  if(hair&&r>g&&r<150&&g<82)return r<82?0x382636:r<124?0x573632:0x925033
  if(b>=g&&b>r-6){
   const v=(r+g+b)/3
   return v<56?0x2a2441:v<82?0x463f5b:0x676481
  }
  if(g>r*.94&&g>b*1.18)return g<58?0x353639:g<89?0x515238:g<118?0x7c8039:0x9aa34f
  if(r>53&&g>b&&g>r*(r<166?.685:.785)){
   return r<74?0x795035:r<90?0x9e6d45:r<129?0xc78e53:r<179?0xe7b575:0xf3dda7
  }
  if(r<60)return 0x231a30
  if(g<r*.56||b<r*.31)return r<91?0x4a2730:r<126?0x76362e:r<157?0xa34b2e:r<190?0xcd6939:0xea9253
  return r<123?0x713531:r<168?0xad5636:r<205?0xd77745:r<246?0xf7a55f:0xffbc78
 }
 function ink(ctx,pet,pose){
  const {width:w,height:h}=ctx.canvas
  let image
  try{image=ctx.getImageData(0,0,w,h)}catch(e){
   // A raw file:// checkout may permit drawing but prevent pixel access.
   if(e.name==='SecurityError')return
   throw e
  }
  const dst=image.data,src=dst.slice(),offsets=[-4,4,-4*w,4*w]
  for(let i=0;i<src.length;i+=4){
   if(src[i+3]<24){dst[i+3]=0;continue}
   const weight=pet?1:2
   let r=src[i]*weight,g=src[i+1]*weight,b=src[i+2]*weight,n=weight
   // Soften stippling inside the silhouette without moving the ink outline.
   if(src[i]>57||src[i+2]>45)for(const offset of offsets){
    const j=i+offset
    if(src[j+3]>=128&&src[j]>=40){r+=src[j];g+=src[j+1];b+=src[j+2];n++}
   }
   const hair=i<w*4*(pose==='sit'?99:73)
   const rgb=palette(r/n,g/n,b/n,pet,hair)
   dst[i]=rgb>>16;dst[i+1]=(rgb>>8)&255;dst[i+2]=rgb&255
  }
  ctx.putImageData(image,0,0)
 }

 // The portraits meet the collar in scene pixels relative to the sole.
 // The two kneeling drawings lean forward by different amounts.
 const neck=new Path2D('M-55 -76H60V14H16L9 8L-3 0H-55Z')
 const level=new Path2D('M663 82H951V302L875 303L850 303L846 337L795 304H663Z')
 const down=new Path2D('M125 5H467V221L283 213L278 234L214 211H125Z')
 const scarf=new Path2D('M1300 84H1562V317L1513 322L1492 296L1455 308L1401 347L1358 319H1300Z')
 const fist=new Path2D('M-55 -70H60V-16H24L19 -10V3H7L4 -3H-55Z')
 const rim=new Path2D('M-55 -70H60V-15H25L19 -13V3H-55Z')
 const arm=new Path2D('M-56 -72H28V-11L18 -5L10 -1L-8 1L-16 2H-56Z')
 const grip=new Path2D('M-55 -70H60V0H29V4H11L7 0H-55Z')
 function person(g,{pose,duck,mug,record},frame,rise){
  const pet=pose==='kneel'||pose==='pet',look=pet||pose==='stand'
  const yawn=pose==='sit'&&frame,sip=pose==='drink'
  const carry=(duck||record||mug)&&!pet&&pose!=='sit'&&!sip
  if(pet)g.translate(frame?15:7,frame?-82:-81)
  else if(yawn)g.translate(4,-101)
  else if(sip)g.translate(1,-126)
  else if(carry)g.translate(mug?-3:0,-124+rise)
  else if(pose==='throw')g.translate(3,-121)
  else if(pose==='sit')g.translate(0,-92)
  else if(pose==='reach')g.translate(2,-125)
  else g.translate(pose==='walk'?1:0,-120+rise)
  g.save()
  if(pet)g.clip(neck)
  if(yawn)g.clip(fist)
  if(sip)g.clip(rim)
  if(pose==='throw')g.clip(arm)
  if(carry)g.clip(grip)
  g.clearRect(-40,-72,100,pet?86:carry||pose==='throw'?76:yawn||sip?75:73)
  g.restore()
  g.rotate(pet?.095:yawn?-.075:look||pose==='sit'||sip?0:.205)
  g.scale(.236,.236)
  g.translate(look?-247:-819,look?-211:-305)
  g.clip(look?down:level)
  g.drawImage(Scene.art('bedroom-portraits'),0,0)
  if(pose==='stand'&&frame){
   g.fillStyle='#fbb270';g.fillRect(308,136,26,27)
   g.fillStyle='#2c2037';g.fillRect(311,153,18,5)
  }else if(yawn||sip){
   g.fillStyle='#fbb270';g.fillRect(865,205,24,26)
   g.fillStyle='#2c2037';g.fillRect(867,220,19,5)
   if(yawn){g.fillStyle='#6c2932';g.fillRect(881,250,20,14)}
  }
 }
 function dog(g,{pose,duck},frame){
  if(duck){
   g.save();g.clip(new Path2D('M-9 -72H55V-20H8L-2 -32L-6 -36Z'))
   g.clearRect(-13,-74,100,60);g.restore()
   g.translate(12,-25+(pose==='walk'&&frame%2===0?-1:0));g.rotate(.61)
  }else if(pose==='sleep')return // Retain breathing and the occasional glance.
  else if(pose==='happy'&&frame===1){
   g.save();g.clip(new Path2D('M5 -49H53V-13L25 -14L18 -8H5Z'))
   g.clearRect(5,-49,53,42);g.restore()
   g.translate(13,-17);g.rotate(.55)
  }else if(pose==='sniff'){
   g.save();g.clip(new Path2D('M2 -16L9 -26L16 -32H70V0H12L8 -6Z'))
   g.clearRect(-5,-48,90,49);g.restore();g.clearRect(13,-2,34,4)
   g.translate(10,-16-frame*3);g.rotate(frame?1.17:1.35)
  }else if(pose==='sit'||pose==='tilt'||pose==='happy'&&!frame){
   g.clearRect(-27,-75,56,49)
   if(frame===2)g.clearRect(12,-28,22,7)
   g.translate(frame===2?1:4,-29);g.rotate(pose==='happy'?-.09:frame===1?.13:frame===2?-.14:0)
  }else{
   g.save();g.clip(new Path2D('M-9 -72H55V-21H8L-2 -32L-6 -36Z'))
   g.clearRect(-13,-74,100,60);g.restore()
   const walk=pose==='walk'
   g.translate(walk?16:14,walk?-26+frame%2:-27);g.rotate(walk?.33:.22)
  }
  g.scale(-.193,.193);g.translate(-1433,-271)
  g.clip(scarf);g.drawImage(Scene.art('bedroom-portraits'),0,0)
  if(!duck&&pose==='stand'&&frame===3){
   g.fillStyle='#ec9352';g.fillRect(1409,159,24,25)
   g.fillStyle='#302037';g.fillRect(1411,173,19,6)
  }
 }

 // These keys follow the frame boundaries in poodle.js and sprites.js.
 // Keep time, custom cups, sleeve art and other variable props out of the cache.
 const gait=[.105,.255,.5,.65,.82,1]
 const toy=new Path2D('M22 -29H26L30 -34H36L39 -30H43V-17H23L21 -24Z')
 function place(ctx,x,y,left){
  const {a,d,e,f}=ctx.getTransform()
  ctx.setTransform(left?-1:1,0,0,1,Math.round(a*x+e),Math.round(d*y+f))
 }
 function draw(ctx,x,y,o,pet){
  if(o.snack||o.dance||o.boots||o.listening)return false
  const {pose,dir,t=0,stride=0,calm}=o
  const side=dir==='left'||dir==='right'
  let frame=0,rise=0,shift=0
  if(pet&&o.duck){
   if(!side)return false
   if(pose==='walk')frame=Math.floor(o.stride==null?t/.082:stride*4)%4
  }else if(pet){
   const blink=t%6.8,beat=t%2.8
   if(pose==='walk')frame=Math.floor(o.stride==null?t/.105:stride*4)%4
   else if(pose==='sleep'){
    const d=t%31
    frame=d>27.1&&d<28.9?d>27.53&&d<28.47?2:3:t%3.7<1.8?0:1
   }else if(pose==='sniff'){
    const d=t%1.7
    frame=+(d<.35||d>.74&&d<1.18)
   }else if(!side){
    if(pose==='sit')frame=dir==='up'?(blink>6.2?2:blink>3.35?1:0):(blink>5.62&&blink<5.79?2:blink>3.1&&blink<3.9?1:0)
    else if(pose==='happy')frame=+(beat<(dir==='up'?.56:2.1))
    else if(pose!=='tilt'&&pose!=='stand')return false
   }else if(pose==='sit'&&t%23>20.2)return draw(ctx,x,y,{...o,pose:'stand',t:t%23-20.2},true)
   else if(pose==='sit')frame=blink>5.2&&blink<5.96?2:blink>2.1&&blink<2.67?1:0
   else if(pose==='tilt')frame=beat<1.55?1:beat<1.78?0:2
   else if(pose==='happy')frame=beat<1.7?0:beat<2.24?1:2
   else if(pose==='stand')frame=o.poised?4:blink>5.2&&blink<5.36?3:beat<1.1||beat>=2.15?0:beat<1.48||beat>=1.83?1:2
   else return false
  }else if(pose==='walk'){
   frame=side?gait.findIndex(end=>stride<end):+(stride%0.5>.245)+2*Number(stride>=.5)
   const tick=o.feet?Math.round(stride*6*o.gait)/(6*o.gait):stride
   rise=calm?0:Math.round(Math.cos(tick*Math.PI*4)*(o.feet?2.3*(o.settle??1):1))
   if(!side&&!calm)shift=Math.round(Math.sin(stride*Math.PI*2))
  }else if(pose==='stand')frame=+(!calm&&t%4.32>4.18)
  else if(pose==='sit')frame=+(o.bed&&!calm&&t%15>12.9&&t%15<14.3)
  else if(pose==='kneel')frame=1
  else if(pose==='pet')frame=+(!calm&&(o.patTime==null?t%1>.4:o.patTime%.74<.35))
  else if(pose!=='reach'&&pose!=='throw'&&pose!=='drink')return false

  // Keep the actual sleeve, glazed cup or toy and its grip. The live draw
  // preserves right-reading record art even when the actor faces left.
  if(!pet&&(o.record||o.mug||o.duck||o.watering||pose==='drink')){
   if(!side)return false
   Sprites.person(ctx,x,y,o)
   ctx.save();place(ctx,x,y,dir==='left')
   ctx.imageSmoothingEnabled=true
   ctx.imageSmoothingQuality='high'
   person(ctx,o,frame,rise)
   ctx.restore()
   return true
  }

  const key=[pet,pose,side?'right':dir,frame,rise,shift,!!o.jacket,!!o.duck,!!o.mallard].join(':')
  // A ground anchor can change on every frame. Reuse the scratch
  // surface without reusing the previous placement of a limb.
  const live=pose==='walk'&&o.feet
  let tile=live?moving[+pet]:cache.get(key)
  if(!tile||live){
   if(!tile){
    tile=document.createElement('canvas')
    tile.width=pet?104:180;tile.height=pet?84:204
   }
   const g=tile.getContext('2d',{willReadFrequently:true})
   g.resetTransform()
   if(live)g.clearRect(0,0,tile.width,tile.height)
   g.translate(tile.width/2,tile.height-12)
   g.save();g.scale(SceneRaster.scale,SceneRaster.scale)
   const options=side?{...o,dir:'right'}:o
   if(live&&dir==='left')options.feet=o.feet.map(f=>({...f,x:-f.x}))
   Sprites[pet?'dog':'person'](g,0,0,options)
   g.restore()
   ink(g,pet,pose)
   g.imageSmoothingQuality='high'
   if(side){
    g.save();(pet?dog:person)(g,o,frame,rise);g.restore()
    if(pet&&o.duck){
     g.save()
     if(pose==='walk'&&frame%2===0)g.translate(0,-1)
     g.clip(toy)
     if(pose==='walk'&&frame%2===0)g.translate(0,1)
     g.scale(SceneRaster.scale,SceneRaster.scale)
     Sprites.dog(g,0,0,options)
     g.restore()
    }
   }
   if(live)moving[+pet]=tile
   else cache.set(key,tile)
  }
  ctx.save()
  place(ctx,x,y,dir==='left')
  ctx.drawImage(tile,-tile.width/2,12-tile.height)
  ctx.restore()
  return true
 }
 return {draw}
})()
