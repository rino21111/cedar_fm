/* Interior trials are separate from the source paintings. The raster cache
   already tracks crockery, record sleeves, synth modules and patch cables. */
window.InteriorArt=(()=>{
 'use strict'
 const plates=new WeakMap()
 const active=(s,r=s.room)=>r==='music'?s.musicArt==='refined':r==='kitchen'&&s.kitchenArt==='refined'
 function plate(original,key,s){
  if(plates.has(original))return plates.get(original)
  const tile=document.createElement('canvas')
  tile.width=original.width;tile.height=original.height
  const g=tile.getContext('2d',{alpha:false})
  g.imageSmoothingEnabled=false
  g.drawImage(original,0,0)
  InteriorFloor.paint(g,key)
  if(key==='kitchen'||key==='kitchen-night'){
   KitchenCounter.paint(g,key)
   KitchenNook.paint(g,key)
   KitchenHerbs.paint(g,key)
  }else{
   MusicStudio.paint(g,key,s)
   MusicLounge.paint(g,key,s,original)
  }
  plates.set(original,tile)
  return tile
 }
 function animate(g,s,v,eye,t,night,dawn){
  g.save()
  g.resetTransform()
  g.imageSmoothingEnabled=false
  InteriorFloor.light(g,s,eye,t,night)
  if(s.room==='kitchen'){
   KitchenCounter.animate(g,s,v,t,night,dawn)
   KitchenNook.animate(g,s,v,t,night,dawn)
   KitchenHerbs.animate(g,s,v,t,night,dawn)
  }else{
   MusicStudio.animate(g,s,v,t,night,dawn)
   MusicLounge.animate(g,s,v,t,night,dawn)
  }
  g.restore()
 }
 return {active,plate,animate}
})()
