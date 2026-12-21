/* Fired pots at home. Work from the saved clay each time the game opens.
   No second inventory and no ratings. Pieces from the older wheel retain
   their familiar behaviour, including the three sips in a cup. */
window.PotteryHome=(()=>{
 'use strict'
 const {max,min,round,sqrt,hypot}=Math
 const clamp=(v,lo=0,hi=1)=>min(hi,max(lo,v))
 const leaks=c=>!!c.pierced||c.crack>=.55
 const hasOutlet=c=>c.pierced||c.holes?.length
 function slot(c){
  if(!c)return null
  if(c.thrown&&c.stage==='fired'&&(
   (c.kind==='mug'&&(leaks(c)||c.open<17||c.depth<17))||
   (c.kind==='dripper'&&(!hasOutlet(c)||c.open<47))
  ))return 'pencil'
  return c.kind||'mug'
 }
 const words=['no','one','two','three','four','five','six','seven','eight','nine']
 function profile(c){
  if(!c?.thrown||!c.form?.length)return null
  const kind=slot(c)
  if(kind==='pencil'){
   const why=c.kind==='dripper'?'No room for a filter.':leaks(c)?'It won’t hold water.':'A tiny cup.'
   return {alt:kind,note:(c.kind==='dripper'&&!hasOutlet(c)?'No drain.':why)+' Pencils on the bedroom desk.'}
  }
  // Integrate the hollow over the interior height. A low spot in the
  // lip costs headroom all the way across the pot, even on a tall side.
  const form=c.form,base=form.at(-1),lip=c.open??form[0]-10
  const low=max(0,...(c.rim||[]).map(v=>-v))
  const height=max(12,c.h||100),depth=max(1,c.depth??height-12)
  const usable=max(1,depth-low-4)
  const widths=form.map((r,i)=>max(1,r-(c.wall?.[i]??10)))
  let hollow=0,mass=0
  for(let i=0;i<form.length;i++){
   const at=i*height/form.length
   const slice=max(0,min(depth,at+height/form.length)-max(at,low+4))
   hollow+=widths[i]**2*slice
   mass+=form[i]**2*height/form.length
  }
  const volume=hollow/1e6
  const thickness=clamp((mass-hollow)/max(1,mass),.08,.85)
  const support=max(4,c.footR||base)*(c.stuck?.8:1)
  const holes=(c.holes?.length||0)+Number(!!c.pierced)
  if(kind==='mug'){
   const sips=clamp(round(1.55+volume*2.75),2,5)
   // A wide mouth loses heat at the surface. A heavy wall warms up
   // slowly, then gives heat back during the walk down to the lake.
   const retention=clamp(sqrt(hollow/max(400,lip**2)/110)*(.75+thickness*.8),.52,1.68)
   const warm=round(76*retention*(.87+.13*(c.lined??1)))
   const feel=c.lostHandle?'A handleless cup.':warm<65?'Cools quickly.':warm>86?'Holds its warmth.':'Warm in my hands.'
   return {sips,warm,note:words[sips][0].toUpperCase()+words[sips].slice(1)+' sips. '+feel}
  }
  if(kind==='planter'){
   const porous=(c.body===0?.30:.08)*(1-(c.lined||0))+(c.fire===0?.07:0)
   const drain=clamp((holes?2.9+1.24*holes:.38)+porous*3+(c.crack||0),.3,8)
   const soil=clamp(.43+.64*volume,.65,1.55)
   const note=!holes?'No drain. Let the soil dry between drinks.':
    drain>=5.5?'Water runs freely into the saucer.':
    soil>1.15?'A deep bed. The roots stay damp longer.':'Water trickles out into the saucer.'
   return {drain,soil,drying:(1+porous)/soil,note}
  }
  if(kind==='dripper'){
   const cone=(lip-widths.at(-1))/max(12,depth)
   const offset=min(...(c.holes||[]).map(([x,z])=>hypot(x,z)),c.pierced?hypot(...(c.breach||[0,0])):base)
   // An outlet under the point draws cleanly. A rise at the foot,
   // off-centre hole or straight sides slow the path behind the paper.
   const flow=clamp(.97+.16*(holes-1)+.34*(cone-.54)-.38*offset/base+
    .06*(base-55)/40,.76,1.24)
   const bed=clamp(round(102+volume*61),114,170)
   const chill=clamp(1.2+thickness*3.6+.4*(1-(c.lined??1)),.9,4)
   const note=flow<.92?'A slower draw through the paper.':flow>1.06?'Coffee drains through quickly.':
    bed<132?'A shallow cone. Leave room for the bloom.':'A steady draw through the paper.'
   return {flow,bed,chill,note}
  }
  if(kind==='vase'){
   const neck=min(lip,...widths.slice(0,5))
   const stems=clamp(round((neck/19)**2*clamp(support/height*3.3,.45,1)),1,9)
   const note=leaks(c)?'For dry stems from the meadow.':stems===1?'Just enough room for a single stem.':
    'Room for '+words[stems]+' stems from the meadow.'
   return {stems,dry:leaks(c),note}
  }
  if(kind==='fruit'){
   const apples=clamp(round((min(lip,155)/74)**2*clamp(usable/80,.68,1.35)),1,5)
   return {apples,note:apples===1?'Room for a single apple.':'Room for '+words[apples]+' apples on the counter.'}
  }
  if(kind==='dog'){
   const spill=leaks(c)?.58:clamp(.80-support/max(lip,70)+low/140,0,.44)
   const laps=clamp(round((1.8+3.8*volume)*(1-spill)),2,7)
   return {laps,spill,leak:leaks(c),note:leaks(c)?'A slow leak. A quick drink for the pup.':
    spill>.12?'A little tippy when the pup drinks.':laps<4?'A shallow bowl for a quick drink.':'A steady bowl for a long drink.'}
  }
  return null
 }
 // Cache only the objects installed at home, never the work in progress.
 const installed=new WeakMap()
 function at(s,kind){
  const piece=kind==='mug'?window.Ceramics?.held?.(s):window.Ceramics?.fitted?.(s,kind)
  if(!piece?.thrown)return null
  if(!installed.has(piece))installed.set(piece,profile(piece))
  return installed.get(piece)
 }
 function pour(s){
  if(at(s,'mug'))s.cupFilled=s.elapsed
  else delete s.cupFilled
 }
 function drink(s){
  const pot=at(s,'mug')
  if(!pot)return null
  const age=max(0,s.elapsed-(s.cupFilled??s.elapsed))
  return {remaining:pot.sips-(s.sips||0),level:clamp(1-(s.sips||0)/pot.sips),hot:age<pot.warm}
 }
 // A failed drinking cup earns a second life beside the folding paper.
 // Draw the pencils through the mouth, clipped to the near side of the lip.
 const pencils=new WeakMap()
 function writing(g,s,night){
  const c=window.Ceramics?.fitted?.(s,'pencil')
  if(!c)return
  if(!pencils.has(c)){
   const tile=document.createElement('canvas')
   tile.width=46;tile.height=64
   const ctx=tile.getContext('2d'),{oval,line,dot}=SceneRaster.pens(ctx)
   oval(25,59,18,4,'#33142666');oval(23,58,10,3,'#210d2090')
   const rim=Ceramics.home(ctx,s,'pencil',23,59,31,27,{angle:.25})
   const {x,y,rx,ry}=rim
   ctx.save()
   ctx.beginPath();ctx.ellipse(x,y,max(1,rx),max(1,ry),0,0,Math.PI)
   ctx.lineTo(0,y-5);ctx.lineTo(0,0);ctx.lineTo(46,0);ctx.lineTo(46,y-5);ctx.closePath();ctx.clip()
   for(const [u,h,shade,light] of [[-9,18,'#ca472a','#ff8650'],[0,24,'#23514b','#77a77e'],[9,20,'#dc7120','#ffcb47']]){
    const bottom=x+.5*rx*u/9
    line(x+u,y-h,bottom,y+ry,'#3f2221',4)
    line(x+u,y-h,bottom,y+ry,shade,2)
    line(x+u-1,y-h,bottom-1,y-1,light)
    line(x+u,y-h-3,x+u,y-h,'#ffe2a2',2);dot(x+u,y-h-4,'#261620',2)
   }
   ctx.restore()
   const dusk=document.createElement('canvas')
   dusk.width=46;dusk.height=64
   const d=dusk.getContext('2d')
   d.drawImage(tile,0,0);d.globalCompositeOperation='source-atop'
   d.fillStyle='#301b48a1';d.fillRect(0,0,46,64)
   pencils.set(c,[tile,dusk])
  }
  SceneRaster.stamp(g,pencils.get(c)[+!!night],238,423,23,59)
 }
 window.Discover?.add?.({
  under(g,s,v,t,night){if(s.room==='bed')writing(g,s,night||s.lamps.bed===false)}
 })
 return {slot,profile,at,pour,drink}
})()
