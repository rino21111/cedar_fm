/* Each pass draws on the actual furnished source (including its alpha
   cutouts). Keep one variant per source, separate from live motion. */
window.RoomArt=(()=>{
 'use strict'
 const passes=new Map(),copies=new WeakMap()
 const styleKey={bed:'bedroom',lake:'beach',haltline:'halt'}
 function refined(s,room=s.room){
  return s[(styleKey[room]||room)+'Art']==='refined'
 }
 function add(room,pass){
  if(passes.has(room))throw Error('Duplicate room art: '+room)
  passes.set(room,pass)
 }
 function get(s){
  return refined(s)?passes.get(s.room):null
 }
 function plate(source,s,key){
  const pass=get(s)
  if(!pass?.paint)return source
  const hit=copies.get(source)
  if(hit?.pass===pass&&hit.key===key)return hit.canvas
  const canvas=document.createElement('canvas')
  canvas.width=source.width;canvas.height=source.height
  const g=canvas.getContext('2d')
  g.imageSmoothingEnabled=false
  g.drawImage(source,0,0)
  pass.paint(g,s,key)
  copies.set(source,{pass,key,canvas})
  return canvas
 }
 function animate(g,s,v,t,night,dawn){
  const pass=get(s)
  if(!pass?.animate)return
  g.save();g.resetTransform();g.imageSmoothingEnabled=false
  pass.animate(g,s,v,s.calm?1:t,night,dawn)
  g.restore()
 }
 return {add,get,refined,plate,animate}
})()
