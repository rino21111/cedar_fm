/* The rooms are painted with every lamp burning. For a lamp that is
   switched off, assets/unlit-*.png holds how much of each painted pixel's
   light is left: the pool of light is gone from the wall and the things in
   it, and the shade shows a dark lining and a cold bulb. Multiplying keeps
   the paint's own contrast, where a wash would lay fog over it. */
window.ColdLamp=(()=>{
 'use strict'
 // Top left corner on the 1280 × 720 room grid.
 const at={
  music:[1000,280],bed:[0,120],hybrid:[0,120],kitchen:[60,340],
  paint:[960,110],album:[960,430],floor:[960,60],
  fern:[268,112],boat:[230,178],coals:[1628,331]
 }
 // Lantern glass and embers that were painted alight all the way through. These
 // are whole pictures of the cold glass and the ash, laid in before the room takes on its evening.
 const glass={fern:true,boat:true,coals:true}
 const maps={}
 function load(name,hour){
  const file='unlit-'+name+(glass[name]?'':'-'+hour)+'.png'
  let m=maps[file]
  if(!m){
   const image=new Image()
   m=maps[file]={ok:false,image}
   m.ready=SceneRaster.loadImage(image,file).then(()=>{m.ok=true},error=>{
    console.warn('Cedar FM lamp art',error)
   })
  }
  return m
 }
 // A room entered with its lamp already off waits for the unlit art along
 // with its painting, or the lamp would be seen burning for a moment.
 function prepare(s,room){
  const night=s.minute>=1110||s.minute<325,d=s.discover||{}
  const off=room==='basement'?[s.lamps.album===false&&'album',d.floorDark&&'floor']:
   room==='sauna'?[s.lamps.fern===false&&'fern',!(d.stoveEnd>s.elapsed)&&'coals']:
   room==='boathouse'?[d.shedDark&&'boat']:
   room==='gameroom'?[s.lamps.paint===false&&'paint']:
   ['bed','kitchen','music'].includes(room)?[s.lamps[room]===false&&(room==='bed'&&s.bedroomArt==='hybrid'?'hybrid':room)]:[]
  const late=night||room==='basement'&&d.stars&&!d.hideStars
  const hour=late?'night':room==='bed'&&s.minute<510?'dawn':'day'
  return Promise.all(off.filter(Boolean).map(name=>load(name,hour).ready)).then(()=>true)
 }
 // Call while the lamp is still on, so that the art is there for the switch.
 const ready=(g,name,hour)=>{load(name,hour)}
 // sx and sy are the size of one room pixel in the caller's own units.
 function draw(g,name,hour,sx=.75,sy=.75){
  const {ok,image}=load(name,hour)
  if(!ok)return
  const [x,y]=at[name]
  g.save();if(!glass[name])g.globalCompositeOperation='multiply';g.imageSmoothingEnabled=false
  g.drawImage(image,x*sx,y*sy,image.width*sx,image.height*sy)
  g.restore()
 }
 return {prepare,ready,draw}
})()
