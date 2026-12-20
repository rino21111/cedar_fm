/* The west end of the basement. The runner crosses the threshold in
   both views, in the lane immediately below the stairs. */
(()=>{
 'use strict'
 function items(s,A){
  if(s.room==='basement'){
   A('westHall','Game room',0,128,32,215,42,315,'left')
   A('westRug','Game room',32,291,57,47,42,315,'left')
  }
  if(s.room!=='gameroom')return
  A('eastHall','Hobby room',911,103,49,244,917,315,'right')
  A('eastRug','Hobby room',872,292,39,46,917,315,'right')
  A('darts','Play darts with the dog',817,363,106,135,774,463,'right')
 }
 function pass(west,s,api){
  const dir=west?'left':'right'
  s.p.dir=dir
  api.through(west?'gameroom':'basement',west?892:71,315,dir)
 }
 function use(id,s,api){
  if(id==='westHall'||id==='westRug'||id==='eastHall'||id==='eastRug')pass(id.startsWith('west'),s,api)
  else if(s.room==='gameroom'&&id==='darts'){
   api.dog(740,494)
   api.show('Basement darts',host=>CedarDarts.play(host,s,api))
  }else return false
  return true
 }
 function edge(s,api,dx,dy){
  const p=s.p
  if(s.room==='basement'&&p.x<=42&&dx<-.6&&p.y<345)pass(true,s,api)
  else if(s.room==='gameroom'&&p.x>=920&&dx>.6&&p.y<361)pass(false,s,api)
  else return false
  return true
 }
 function enter(s){
  if(s.room!=='basement'&&s.room!=='gameroom')return
  Scene.load('game-room')
  Scene.load('game-room-night')
 }
 function block(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function gradient(g,x,y,X,Y,...colors){
  const a=g.createLinearGradient(x,y,X,Y)
  colors.forEach((c,i)=>a.addColorStop(i/(colors.length-1),c))
  return a
 }
 function glow(g,x,y,r,c){
  const f=g.createRadialGradient(x,y,0,x,y,r)
  f.addColorStop(0,c);f.addColorStop(1,c.slice(0,7)+'00')
  block(g,x-r,y-r,r*2,r*2,f)
 }
 // Work at the resolution of the room paintings. The rug and the jambs
 // are sampled with the room, before shadows, weather and window light.
 function runner(g,east,night){
  // Counted threads on a brick-red ground with indigo and flax selvedges.
  const c=document.createElement('canvas')
  c.width=190;c.height=82
  const a=c.getContext('2d')
  let seed=1709
  const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  const ink='#382125',flax='#edbe81',blue='#35404a',clay='#b14b27',gold='#d88543'
  const band=[ink,gold,clay,ink,flax,flax,blue,blue,blue,gold,blue,blue,blue,flax,clay,ink]
  for(let y=0;y<82;y++){
   const v=Math.min(y,81-y)
   block(a,8,y,182,1,band[v]||clay)
   if(y%4<2){
    const n=4+Math.floor(rand()*5)
    block(a,9-n,y,n,1,y%4?'#ae7046':flax)
   }
   for(let x=8;x<190;x++){
    const u=x-8
    let thread
    if(u<16)thread=band[u]
    else if(v>=17){
     const dx=Math.abs((u-15)%56-28),dy=Math.abs(40.5-y)
     const d=Math.floor(dx/3)*3+Math.floor(dy/3)*3
     if(d<4)thread=flax
     else if(d<10)thread=blue
     else if(d<13)thread=gold
     else if(d<16)thread=ink
     else if(d<19)thread=flax
     else if(d<22)thread=ink
     else if(d>36)thread=gold
    }
    if(thread)block(a,x,y,1,1,thread)
   }
  }
  // Flecks and slightly uneven rows follow the weave, including fringe.
  a.globalCompositeOperation='source-atop'
  for(let y=0;y<82;y++){
   block(a,0,y,190,1,y%2?'#40132230':'#ffd98b0e')
   for(let x=0;x<190;x+=1+Math.floor(rand()*4)){
    block(a,x,y,1+Math.floor(rand()*3),1,rand()>.5?'#ffd38739':'#230c2137')
   }
  }
  g.save()
  // Both ends recede towards the centre of the room. The nearer jamb
  // masks the entire depth of the fabric, its fringes and contact shadow.
  g.beginPath()
  if(east)g.rect(1414,500,246,102)
  else g.rect(10,490,188,112)
  g.clip()
  if(east)g.transform(1,0,.37,1,1505,506)
  else g.transform(-1,0,-.36,1,173,506)
  g.save();g.globalAlpha=.52
  g.drawImage(c,0,3);g.restore()
  block(g,9,81,180,4,'#240f146e')
  g.drawImage(c,0,0)
  const shade=east?(night?
   ['#40202234','#28142598','#150e20be','#351b2090']:
   ['#54221d3d','#ffb35212','#35172168','#220e1ca9']):
   ['#ffb23816','#5b1f1336','#2f101952','#190b1bd0']
  block(g,8,0,182,82,gradient(g,8,0,164,0,...shade))
  if(east){
   // Falloff from the work lamp, strongest at the near end.
   glow(g,18,82,night?74:44,night?'#ff852858':'#ffb85b27')
   block(g,80,0,110,82,gradient(g,111,0,84,44,'#150c1c96','#220f1700'))
  }
  g.restore()
 }
 function hobbyHall(g,art){
  g.save()
  // The opening below the lamp looks onto the cedar on the opposite
  // wall. Use the original planks and a return of the stair moulding.
  g.drawImage(art,0,269,46,211,0,262,46,218)
  block(g,0,204,46,85,gradient(g,0,204,0,289,'#210e14','#421911','#57261900'))
  block(g,0,206,45,277,gradient(g,0,0,45,0,'#29112325','#1f0912ba'))
  block(g,0,481,54,30,gradient(g,0,481,0,511,'#190b0dca','#1c101500'))
  block(g,39,196,16,286,gradient(g,39,0,55,0,'#1f0b11','#572819','#b45c29','#471810','#281218'))
  block(g,44,216,1,251,'#ffb3586e')
  block(g,38,469,16,14,'#3e1813')
  block(g,38,469,16,2,'#884018')
  g.drawImage(art,0,14,57,28,0,195,57,28)
  block(g,0,221,40,40,gradient(g,0,221,0,261,'#1a0814c9','#1a081400'))
  runner(g,false,false)
  // Near edge of the casing. The same silhouette clips both walkers.
  block(g,0,222,10,383,gradient(g,0,0,10,0,'#442013','#773516','#421407','#1c090f'))
  block(g,0,222,10,102,gradient(g,0,222,0,324,'#210d10c7','#14081200'))
  block(g,0,594,12,12,'#341116')
  block(g,0,594,11,2,'#76351a')
  block(g,0,606,22,6,gradient(g,0,606,0,612,'#150714ab','#15071400'))
  g.restore()
 }
 function furnish(art){
  const c=document.createElement('canvas')
  c.width=art.naturalWidth;c.height=art.naturalHeight
  const g=c.getContext('2d')
  g.drawImage(art,0,0)
  const night=art.key==='game-room-night'
  // Beyond the opening, a sliver of the hobby room's panelled wall
  // and moss carpet. Keep the original door edges and sill in front.
  g.save()
  g.beginPath();g.moveTo(1620,201);g.lineTo(1660,233)
  g.lineTo(1660,572);g.lineTo(1617,500);g.lineTo(1620,500);g.closePath();g.clip()
  g.drawImage(Discover.art('hobby'),0,54,57,485,1619,185,43,334)
  block(g,1619,185,42,342,gradient(g,1619,0,1661,0,'#220d17ad','#2c11151a','#15091a97'))
  block(g,1619,185,42,322,gradient(g,0,185,0,507,'#140d1b77','#21111a22',night?'#12081a98':'#230d1430'))
  g.globalCompositeOperation='screen'
  glow(g,1643,259,38,'#ff9a2c8a')
  g.restore()
  // Bevel at the back of the opening, just above the wool.
  g.beginPath();g.moveTo(1616,500);g.lineTo(1620,500)
  g.lineTo(1625,507);g.lineTo(1620,507);g.closePath()
  g.fillStyle=night?'#2a1010':'#5c2917';g.fill()
  runner(g,true,night)
  return c
 }
 // The stand is in the foreground, clear of the runner between rooms.
 function over(g,s,v,t,night){
  if(s.room==='gameroom')CedarDarts.stand(g,night)
 }
 function clip(g,s,x,y){
  if(s.room==='gameroom'&&x>875&&y<350){
   g.beginPath();g.rect(0,0,960,540)
   g.moveTo(953,133);g.lineTo(960,139);g.lineTo(960,354);g.lineTo(953,346)
   g.closePath();g.clip('evenodd')
  }
  if(s.room==='basement'&&x<98&&y<346){
   g.beginPath();g.rect(6,0,954,540);g.clip()
  }
 }

 Discover.add({
  rooms:{gameroom:{title:'Game room',art:'game-room',lights:['game-room','game-room','game-room-night'],
   outside:false,houseWindows:true,furnish,needs:['hobby'],
   bounds:[55,300,925,510,[265,351,695,466],[796,367,960,540]],arrival:[892,315,'left']}},
  enter,edge,items,use,hobbyHall,clip,over
 })
})()
