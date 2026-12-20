/* Three places to work by hand. The rack belongs to the cedar siding,
   the kite stands on its wing tips, and the latest fold waits on the rail. */
window.Pastimes=(()=>{
 'use strict'
 const {sin,cos,round,min,max}=Math
 const latest=s=>window.PaperFold?.latest(s)
 function items(s,A){
  if(s.room==='yard'){
   A('bikestand','Tune the bicycle',228,120,115,57,282,312,'up')
   A('bikestand','Use the pump',356,205,24,97,364,325,'up')
  }
  if(s.room==='meadow')A('sportkite','Fly the two-line kite',790,303,150,87,870,400,'up')
  if(s.room==='bed')A('paperfold','Fold a plane',178,400,45,39,209,392,'down')
  if(s.room==='deck'&&latest(s))A('paperfold','Fly the paper plane',132,163,63,52,166,365,'up')
 }
 function use(id,s,api){
  if(id!=='paperfold'&&id!=='sportkite'&&id!=='bikestand')return false
  api.device(id,id==='paperfold'&&s.room==='deck'?'fly':undefined)
  return true
 }
 // Build each small piece directly on the 4:3 room lattice. This also
 // lets the pump and spanners go through the yard's moonlight pass.
 const tiles=new Map()
 function tile(key,w,h,paint){
  if(tiles.has(key))return tiles.get(key)
  const img=document.createElement('canvas')
  img.width=w;img.height=h
  const c=img.getContext('2d')
  c.imageSmoothingEnabled=false
  paint(c,SceneRaster.pens(c),SceneRaster.shape(c)(0,0))
  SceneRaster.settle(img,.17)
  tiles.set(key,img)
  return img
 }
 function workshop(g){
  // Two old coach screws, a length of hardwood and a row of cup hooks.
  const cel=tile('tools',242,264,(c,{box:b,dot:d,oval:o,line:l,noise},poly)=>{
   const ink='#321a20',rust='#793521',shade='#230f1b90',sun='#ffd583',nickel='#b18a69',cream='#fff1bb',dark='#4c3132'
   const brass=c.createLinearGradient(0,28,0,51)
   brass.addColorStop(0,'#9e421e');brass.addColorStop(.18,'#dc873e')
   brass.addColorStop(.35,'#96421f');brass.addColorStop(1,'#863718')
   poly('#29102352',24,35,161,35,169,61,30,61)
   b(23,28,139,26,ink);b(24,29,137,23,brass)
   b(24,51,137,2,'#4c2022')
   b(25,29,134,1,sun);b(26,30,131,1,'#ef994a')
   for(let n=0;n<74;n++)d(26+noise(n+53)*118,32+noise(n+303)*17,n%3?'#4720265d':'#feb15b62',1+noise(n*5)*11)
   for(const x of [29,154]){
    o(x,42,3,3,ink);o(x-1,41,2,2,nickel)
    l(x-2,42,x+1,40,dark);d(x-1,39,cream,2)
   }
   for(const x of [43,61,78,97]){
    o(x+1,40,4,4,shade);b(x-2,34,5,7,ink);b(x-1,34,2,5,nickel)
    d(x-1,34,cream,2)
   }
   // Ring spanners of three sizes. Leave the wall visible through the
   // ring, with one shadow under each polished facet.
   for(const [x,len,w] of [[43,43,8],[61,37,7],[78,31,6]]){
    const end=40+len
    for(const [a,k] of [[4,shade],[0,ink]]){
     o(x+a,41+a,5,5,k);b(x-3+a,43+a,7,len-6,k)
     o(x+a,end+a,w,w,k)
    }
    o(x,40,4,4,cream);o(x,41,3,3,'#726066');o(x,40,2,2,'#57281e')
    b(x-2,45,5,len-6,nickel);b(x-2,46,1,len-10,cream)
    b(x+1,46,1,len-9,'#e9ceb3');b(x,50,1,len-19,'#775454')
    o(x,end,w-1,w-1,nickel);o(x-1,end-1,w-2,w-2,'#dbb897')
    l(x-w+2,end-2,x-2,end-w+2,cream)
    poly('#51262a',x-3,end+1,x+1,end-3,x+4,end-1,x+w,end+3,x+3,end+w,x-2,end+w-3)
    l(x-3,end+1,x+1,end-3,'#817175')
    l(x-w+3,end+3,x-2,end+w-2,cream)
    d(x-2,end-w,cream,3)
   }
   // Bound set of Allen keys, with the short ends pointing right.
   o(98,44,5,5,ink);o(98,43,4,4,nickel);o(98,43,3,3,rust)
   for(let i=0;i<4;i++){
    const x=96+i*3,y=48+i*4
    l(x+2,y+2,x-2,80-i,shade,3)
    l(x,y,x+10,y,ink,3);l(x,y,x-4,78-i,ink,3)
    l(x+1,y+1,x+10,y+1,nickel);l(x+1,y+1,x-3,77-i,i%2?nickel:cream)
   }
   b(90,61,16,8,ink);b(91,62,14,5,'#224949');d(91,62,'#8bc3a1',13);d(95,65,'#7a9d86',5)
   // The drip tin and a folded shop cloth on the short shelf.
   b(116,53,43,5,shade);b(113,47,45,7,ink);b(114,48,43,4,rust);d(114,48,sun,42)
   poly(ink,117,47,117,33,122,30,125,16,128,16,128,30,133,34,133,47)
   b(118,34,14,12,'#af421e');b(120,34,4,11,'#f77625');b(121,34,1,10,'#ffc14b')
   b(119,37,12,6,'#eed393');b(124,38,3,4,'#783321')
   d(118,33,cream,11);l(126,17,124,30,sun);d(122,30,nickel,6)
   poly(ink,133,43,139,40,149,42,153,66,145,70,130,67)
   poly('#bf8257',134,44,139,41,148,43,151,65,145,68,131,66)
   poly('#efc58c',134,44,139,42,143,42,138,66,132,65)
   l(139,43,135,65,'#b43d22',2);l(146,44,148,65,'#9a3621')
   l(132,62,149,64,'#8d3130');d(134,44,cream,8)
   // A floor pump tucked between the back tyre and the charger.
   o(214,253,24,4,'#25192764');o(209,251,17,3,shade)
   b(193,246,33,6,ink);b(196,246,28,3,dark);d(198,246,nickel,24)
   for(const x of [196,219])for(let i=0;i<3;i++)b(x+2*i,247,1,2,'#271926')
   for(const [dx,k,width] of [[0,ink,4],[1,'#886156',1]]){
    let x=212,y=237
    for(let j=1;j<=24;j++){
     const a=j/24
     const u=round(213+14*sin(a*2.79)),v=round(237-70*a+14*sin(a*4.2))
     l(x+dx,y,u+dx,v,k,width);x=u;y=v
    }
    l(x+dx,y,215+dx,171,k,width)
   }
   b(211,166,7,12,ink);d(212,172,sun,5)
   b(206,147,6,40,ink);b(207,149,3,39,'#b19281');b(208,149,1,32,cream)
   b(200,147,20,8,ink);b(192,142,34,8,ink);b(193,143,32,5,'#914621')
   d(194,143,sun,30);d(196,145,'#c77432',24);b(206,149,6,4,'#6b4331')
   b(203,175,12,72,ink);b(204,177,9,67,'#8d2423');b(205,177,6,65,'#ce321c');b(206,179,2,61,'#ff7523')
   for(const y of [177,181,230,234])d(204,y,sun,9)
   b(204,193,9,16,'#e9b87b');b(207,196,3,10,'#a53125')
   o(209,228,8,8,ink);o(209,227,7,7,nickel);o(209,227,6,6,dark);o(209,227,5,5,cream)
   for(let i=0;i<9;i++)d(209-4*cos(i*.48-.37),227-4*sin(i*.48-.37),dark)
   l(209,227,206,225,'#932621',2);d(209,227,ink)
  })
  SceneRaster.stamp(g,cel,369,297,209,251)
 }
 function kite(g,s,night,gust){
  // The same sail as the flying model, with the bridles laid out in the
  // grass. Only the loose ends of the streamers catch the breeze here.
  const cel=tile('sail'+night,200,114,(c,{oval:o,line:l,dot:d,noise},poly)=>{
   o(98,93,92,9,'#2b163033');o(93,93,67,6,'#240f2638')
   o(20,89,18,4,'#250c2680');o(180,89,17,4,'#250c2680')
   window.SportKite.sail(c,100,49,160,0,night)
   for(const i of [-1,1]){
    const x=100+32*i,h=90+14*i
    l(x-15*i,48,x,65,'#1f2436');l(x+21*i,60,x,65,'#251c27')
    let a=x,b=65
    for(let j=1;j<=20;j++){
     const t=j/20,u=x+(h-x)*t-9*i*sin(t*3.14),v=65+34*t+9*sin(t*3.14)
     l(a,b,u,v,'#f7ebafc9');a=u;b=v
    }
    o(h,102,10,3,'#30142b72')
    l(h-6,101,h+6,98,'#211b2c',6)
    l(h-6,100,h+6,97,i<0?'#b53124':'#0a676b',4)
    l(h-5,99,h+5,96,i<0?'#ff9e52':'#73eab9')
    for(const k of [-1,1])l(h+5*k,98-k*1.3,h+5*k,100-k*1.3,'#f3c56d')
   }
   for(let j=0;j<95;j++){
    const x=6+noise(j+3)*189,y=90+noise(j+163)*13
    if(x>62&&x<121&&y>96)continue
    const dx=noise(j+402)*7-2,h=noise(j+283)*9+1
    l(x,y,x+dx,y-h,'#3f4d10',2)
    l(x+1,y-1,x+dx+1,y-h,j%2?'#819714':'#bdb71f')
    if(j%4===0)d(x+dx,y-h,'#ffea64')
   }
   if(night){c.globalCompositeOperation='source-atop';c.fillStyle='#081b3da9';c.fillRect(0,0,200,114)}
  })
  SceneRaster.stamp(g,cel,858,370,100,88)
  const {line}=SceneRaster.pens(g)
  for(let i of [-1,1]){
   let a=858+60*i,b=370
   for(let k=1;k<=19;k++){
    const x=a+i*1.3,y=370+6*(1-Math.exp(-k/3))+min(k/3,1)*sin(k*.62-3*gust)*1.3-5*Math.abs(gust)*k/19
    line(a,b,x,y,night?'#573345':'#8a391f',2)
    line(a,b-.75,x,y-.75,night?'#957858':'#ffd35a')
    a=x;b=y
   }
  }
 }
 function plane(stock,wide,night){
  return tile('plane'+stock+wide+night,70,34,(c,{oval:o,line:l},poly)=>{
   const edge='#663b30',news=stock==='news',mint=stock==='graph'
   const top=mint?'#dae7cb':news?'#e2c69b':'#fff0cb',far=mint?'#95ac9a':news?'#bfa071':'#efc389'
   const x=wide?9:2,y=wide?2:7,n=wide?61:68
   o(34,29,28,3,'#39133161')
   poly(edge,x,y,n,19,16,30,14,19)
   poly(far,x+3,y+2,n-6,18,16,18)
   l(x+2,y+1,n-6,18,top)
   poly(mint?'#678580':'#ab7352',16,17,n-4,19,16,28)
   poly(edge,15,17,n,19,x,26);poly(top,16,18,n-3,19,x+2,25)
   l(16,18,n-5,19,'#fffde4')
   if(mint||news)for(let j=0;j<6;j++){
    const u=17+6*j
    l(u,19,u-2,23-j*.6,mint?'#4a97976b':'#80504573')
    if(news)l(u-3,19,u-5,22-j*.6,'#80504573')
   }
   l(16,21,36,20,'#97503058');l(16,24,16,28,'#d49867')
   if(night){c.globalCompositeOperation='source-atop';c.fillStyle='#18254791';c.fillRect(0,0,70,34)}
  })
 }
 function rail(g,s,night){
  const p=latest(s)
  if(p)SceneRaster.stamp(g,plane(p.stock,p.design==='glider',night),164,197,35,29)
 }
 function writing(g,s){
  const cel=tile('sheets',65,36,(c,{box:b,line:l,oval:o},poly)=>{
   o(32,29,32,5,'#3610297a')
   for(const [x,y,h,d] of [[6,14,'#c68453','#89452e'],[9,12,'#cab276','#92502c'],[5,10,'#b9c6a3','#8b8562'],[6,7,'#ffdfad','#cc8855']]){
    poly('#572627',x,y+16,x+3,y,x+50,y,x+48,y+16)
    b(x+1,y+14,47,2,d)
    poly(h,x+1,y+13,x+4,y+1,x+49,y+1,x+47,y+13)
    b(x+1,y+13,47,1,h)
   }
   l(50,14,58,28,'#743021',3);l(50,13,58,27,'#ff9a32',2)
   l(50,14,52,17,'#c13422',3);l(57,25,58,27,'#ffe0a8')
  })
  SceneRaster.stamp(g,cel,198,430,32,30)
  const paper=plane('letter',false,false)
  g.save();g.translate(181,405);g.scale(.64,.64)
  SceneRaster.stamp(g,paper,0,0,0,0);g.restore()
 }
 Discover.add({items,use,
  under(g,s){if(s.room==='bed')writing(g,s)},
  furnishings(g,s,v,t,night){if(s.room==='deck')rail(g,s,night)}
 })
 return {workshop,kite,rail}
})()
