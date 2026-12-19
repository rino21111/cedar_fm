/* Two small battery sets on 94.7. The one in the boathouse lives inside
   the red enamel carrying case painted into the shelf. The mountain set
   sits in the light across the end of the register table. */
(()=>{
 'use strict'
 const cache=new Map()
 function set(boat,on,darkness){
  const shade=Math.round(darkness*16)
  const key=Number(boat)*32+Number(on)*16+shade
  if(cache.has(key))return cache.get(key)
  const c=document.createElement('canvas')
  c.width=78;c.height=73
  const g=c.getContext('2d'),{box,line,oval,dot,noise}=SceneRaster.pens(g)
  if(!boat){
   // The back rail and distant snow light the top, stove left.
   oval(39,60,34,4,'#29143147');oval(41,60,28,2,'#190e1bb8')
   line(50,33,65,2,'#414052')
   line(49,33,63,3,'#f8cfa9')
   dot(64,2,'#553836',2)
   box(16,30,47,30,'#1f1722')
   box(18,28,44,4,'#322131');box(19,28,41,2,'#ffe3ad')
   box(17,31,44,27,'#955329');box(18,32,42,24,'#ecae61')
   line(17,31,17,54,'#ffde98');line(19,31,59,31,'#fff8bc')
   box(61,31,2,26,'#4a2721');line(60,33,60,53,'#b45e2b')
   box(20,56,12,2,'#3c1c1b');box(47,56,11,2,'#442221')
   box(19,59,7,2,'#321e22');box(54,59,6,2,'#261824')
   box(24,24,2,5,'#3c1d24');box(51,24,2,5,'#291723')
   box(25,22,27,3,'#73361d');box(26,22,25,1,'#ffd287')
   line(21,32,58,32,'#542221')
  }else{
   // Angled telescoping whip, tucked just under the shelf above.
   line(20,29,5,2,'#211320')
   line(19,28,5,2,'#d39262')
   dot(5,2,'#ffe59f',2);box(18,27,5,3,'#493338')
  }
  // Perforated cloth front and an inset glass scale over two milled dials.
  box(20,33,39,21,'#71311c');box(20,34,39,19,'#29191c')
  box(21,34,21,18,boat?'#8d4730':'#a36c41')
  for(let y=35;y<=51;y++){
   for(let x=21;x<=41;x++){
    const q=noise(y*67+x)
    dot(x,y,(x+y)%2?(q<.34?'#321a17b9':'#462421ed'):(q<.4?'#66291661':'#ffdb8e60'))
   }
  }
  box(21,34,21,1,'#5a2c22');box(21,52,21,1,'#d19550')
  box(42,34,1,19,'#e38746');box(44,35,14,7,'#130f16')
  box(45,36,12,4,on?'#ec7720':'#4e4538')
  for(let i=0;i<6;i++)box(45+i*2,36,1,i%2+1,on?'#ffe282':'#b99867')
  box(51,36,1,5,on?'#fffcb6':'#ac5944')
  dot(45,41,'#e7b77d',12)
  for(const x of [47,55]){
   oval(x,48,3,3,'#130f14');oval(x,47,3,3,'#9b6e50');oval(x,47,2,2,'#49383a')
   dot(x-1,44,'#ffe7b3',3);dot(x-1,46,'#dab483',2)
  }
  dot(23,36,on?'#fff6be':'#9b3626',2)
  // Dusk changes the colour of the set without letting the window
  // rail or the mountains show through the radio.
  g.globalCompositeOperation='source-atop'
  g.globalAlpha=shade/18
  g.fillStyle=boat?'#22182a':'#151b38'
  g.fillRect(0,0,c.width,c.height)
  cache.set(key,c)
  return c
 }
 const sets={
  boathouse:{id:'boatFM',x:902,y:185,stand:[848,390,'right']},
  refuge:{id:'refugeFM',x:596,y:260,stand:[637,345,'left']}
 }
 const keys=Object.values(sets).map(n=>n.id)
 Discover.add({
  items(s,A){
   const q=sets[s.room]
   if(!q)return
   A(q.id,s.discover[q.id]?'Turn off the radio':'Tune to 94.7 FM',q.x-23,q.y-22,46,39,...q.stand)
  },
  use(id,s,api){
   if(!keys.includes(id))return false
   const on=s.discover[id]=!s.discover[id]
   api.hold('reach',.4);api.fx('click',.65)
   if(on)api.toast('94.7 FM  ·  '+Summit.title(s.discover.broadcast),2400)
   api.save()
   return true
  },
  under(g,s,v,t,night){
   const q=sets[s.room]
   if(!q)return
   const boat=s.room==='boathouse',on=!!s.discover[q.id]
   const {x,y}=q
   const darkness=boat?(night?.46:s.discover.shedDark?.30:.1):.1+.64*(1-ValleyDay.at(s).daylight)+.08*s.rain
   SceneRaster.stamp(g,set(boat,on,darkness),x,y,39,44)
   if(on){
    g.globalCompositeOperation='screen'
    const dx=x+9,dy=y-4
    const glow=g.createRadialGradient(dx,dy,0,dx,dy,12)
    glow.addColorStop(0,'#ff882f92');glow.addColorStop(1,'#ff5e1600')
    g.fillStyle=glow;g.fillRect(dx-12,dy-12,24,24)
    g.fillStyle='#ffb64588';g.fillRect(dx-4,dy-1,8,2)
   }
  }
 })
})()
