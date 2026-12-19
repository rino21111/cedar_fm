/* A place shares the same walkers, input, renderer and save as the house.
   Doors in the original rooms are ordinary objects owned by the next place. */
window.Discover=(()=>{
 const scenes=[],rooms=Object.create(null)
 function add(scene){
  scenes.push(scene)
  for(const [id,spec] of Object.entries(scene.rooms||{})){
   if(rooms[id])throw new Error('Duplicate place '+id)
   rooms[id]=spec
  }
 }
 function each(name,...args){
  for(const scene of scenes)scene[name]?.(...args)
 }
 function handle(name,...args){
  return scenes.some(scene=>scene[name]?.(...args))
 }
 function paint(layer,c,s,v,t,night,dawn){
  for(const scene of scenes)if(scene[layer]){
   c.save()
   scene[layer](c,s,v,t,night,dawn)
   c.restore()
  }
 }
 return {add,each,handle,paint,rooms,keepsakes:s=>scenes.flatMap(scene=>scene.keepsakes?.(s)||[]),art:id=>window.Scene?.art?.(id)}
})()
