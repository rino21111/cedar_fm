/* Looking outward, from just above the deck rail. The relay, viaduct
   and train use the ordinary house view. Below it, project the ground
   and each tree into the same camera as the paper. */
window.ValleyChase=(()=>{
 'use strict'
 const {round,floor,min,max,sin,cos,PI,abs,atan2}=Math
 const clamp=(n,a=0,b=1)=>min(b,max(a,n))
 const snap=x=>round(x*4/3)*.75
 const {ground,trees,shore,columns,water}=window.ValleyFlight
 const mapWidth=1536,mul=10,sea=720
 let cached
 function surface(w,h){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  return c.getContext('2d')
 }
 // A strip of hillside unrolled along the direction of flight. Its trees
 // cast shadows here so they stay anchored when the camera turns.
 function paint(night,img,refined){
  const meadow=surface(mapWidth,mul*shore),lake=surface(mapWidth,sea)
  let seed=217
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const green=night?['#08203a','#0c3045','#0b4550','#115055','#166059','#257478','#346377','#465a76']:
   ['#103739','#144333','#346038','#577b34','#799633','#a4af38','#c1bb5c','#dbc47c']
  const path=x=>-10+12*sin(x*.086)+1.3*cos(x*.34)+11*sin(x*.021)
  const coast=surface(1,shore*mul)
  const beach=night?['#172843','#223e58','#38586e','#51718b']:['#976237','#d69d61','#eab778','#ffe6b3']
  for(let y=0;y<shore*mul;y++){
   const c=y>920?beach[2]:y>907?beach[1]:green[3]
   coast.fillStyle=c;coast.fillRect(0,y,1,1)
  }
  meadow.drawImage(coast.canvas,0,0,mapWidth,shore*mul)
  for(let i=0;i<68000;i++){
   const u=floor(rand()*mapWidth),v=floor(rand()*shore*mul),x=v/mul,z=(u-mapWidth/2)/mul
   const edge=10+6*sin(u*.023)+2*cos(u*.072)
   const w=i<15000?14+23*rand():1+6*rand()
   const leaf=sin(.5*z+.25*x)+.45*sin(x*.7-z*.26)+.32*cos(1.7*z+x)
   const grass=clamp(floor(2.2+2*rand()+leaf+.7*sin(.05*x)+x*.015-min(2,.045*abs(z))),0,7)
   const sand=v>909+edge||abs(path(x)-z)<1.25
   meadow.fillStyle=sand?beach[clamp(floor(rand()*3),0,3)]:green[grass]
   meadow.fillRect(u,v,round(w),round(w*(.21+rand()*.6)))
   if(!sand&&w<4&&x>18){
    meadow.fillStyle=night?'#88c6d8':rand()<.6?'#ffef91':'#ffbe83'
    meadow.fillRect(u,v,1+floor(2*rand()),1)
   }
  }
  for(const p of trees){
   const x=mapWidth*.5+p.z*mul,y=p.x*mul
   meadow.fillStyle=night?'#000c25a6':'#122d28a1'
   meadow.beginPath();meadow.ellipse(x-p.h*2.4,y+8,p.h*4.7,p.r*mul*.78,-.25,0,2*PI);meadow.fill()
  }
  // Cool blue reflected sky. Most of the lake stays quiet, with the
  // smallest ripples resolved at the shoreline, not magnified texels.
  const blue=night?['#0a2851','#0a3059','#0c3967','#0e406c','#144d78','#236296']:
   ['#14679d','#1375a6','#1680ad','#188cb6','#2295be','#43acd1']
  lake.fillStyle=blue[2];lake.fillRect(0,0,mapWidth,sea)
  for(let i=0;i<37100;i++){
   const x=rand()*mapWidth,y=rand()*sea
   const c=clamp(floor(rand()*2.5+1.35+sin(y*.048+x*.005)*.84+.55*sin(x*.028+y*.067)),0,5)
   lake.fillStyle=blue[c]
   lake.fillRect(round(x),round(y),round(3+rand()*53),1+floor(rand()*2))
  }
  const rail=surface(1110,132)
  rail.translate(-139,-257)
  DeckRail.paint(rail,night)
  const pine=!refined&&DeckValley.firs(img,night)
  const forest=Array.from({length:7},(_,i)=>{
   if(refined)return DeckTrees.crown(night,i)
   const c=surface(162,258)
   pine(c,i%2,81,0,(i%3?1:-1)*123,246)
   return c.canvas
  })
  const bank=surface(2200,150)
  bank.imageSmoothingEnabled=false
  // Windward and sheltered ends of a long rocky point. Draw the shore
  // right to the water, then break up its upside-down reflection.
  function outcrop(c,l,r,base,rise,light){
   const bark=night?'#081b37':light?'#123e42':'#12344a'
   const rock=night?'#18345a':light?'#536e64':'#2e5a68'
   const crest=night?'#325582':light?'#bbbb7f':'#709c93'
   const slope=n=>(.5+.5*sin(PI*(n-.5)*2+1.57))**.56
   const y=x=>base-round(slope((x-l)/(r-l))*rise*(1+.27*sin(x*.049)+.14*sin(x*.112)+.12*rand()))
   for(let x=l;x<r;x++){
    const top=y(x)
    c.fillStyle=bark;c.fillRect(x,top,1,base-top)
    c.fillStyle=rock;c.fillRect(x,base-1-round(rand()*3),1,3)
    if(rand()<.19){c.fillStyle=crest;c.fillRect(x,base-3,2+floor(4*rand()),1)}
   }
   for(let j=0;j<2;j++)for(let x=l+1;x<r-2;x+=round(3+rand()*7)){
    const k=slope((x-l)/(r-l)),h=round(k*(rise*(j?.4:.6)+rand()*rise*1.15))
    if(h<5)continue
    const w=round(h*.53)
    c.drawImage(forest[floor(rand()*7)],x-round(w*.5),min(base-1,y(x)+5)-h,w,h)
   }
   if(light){
    // A few tall firs break the skyline. Lower trees and shoreline
    // boulders catch the light in front of the deep forest.
    for(let i=0;i<86;i++){
     const x=l+round((r-l)*rand()),k=slope((x-l)/(r-l))
     const h=round(k*(9+rand()*(i<16?rise*2.5:rise*1.22)))
     if(h<6)continue
     const w=round(h*(.36+rand()*.27))
     c.drawImage(forest[floor(rand()*7)],x-round(w*.5),base-h-2,w,h)
    }
    for(let i=0;i<130;i++){
     const x=l+round(rand()*(r-l)),w=2+floor(rand()*10),b=base-floor(rand()*4)
     c.fillStyle=rock;c.fillRect(x,b-3,w,4)
     c.fillStyle=crest;c.fillRect(x,b-3,w-2,1)
     c.fillStyle=bark;c.fillRect(x,b-1,w-1,2)
    }
   }
   c.fillStyle=night?'#05174267':light?'#06525b38':'#24607e92'
   c.save();c.globalCompositeOperation='source-atop';c.fillRect(l,0,r-l,base);c.restore()
   c.fillStyle=night?'#64a2ce':'#aacfc9'
   for(let x=l;x<r;x+=3+floor(rand()*15))c.fillRect(x,base+round(rand()*3),round(3+rand()*11),1)
  }
  outcrop(bank,0,2200,92,14,false)
  outcrop(bank,0,1060,99,28,false)
  outcrop(bank,1090,2200,101,30,false)
  outcrop(bank,1140,1240,104,10,true)
  const spits=[[-1,181,92,40,33],[1,146,65,24,27],[-1,116,46,16,19]].map(([side,x,z,w,h])=>{
   const c=surface(376,180)
   c.imageSmoothingEnabled=false
   outcrop(c,5,372,166,h,true)
   return {x,z:side*z,w,tile:c.canvas}
  })
  return {img,refined,meadow:meadow.canvas,lake:lake.canvas,rail:rail.canvas,forest,bank:bank.canvas,spits}
 }
 function reflection(g,tile,x,y,w,h,base,t,scale=1){
  const top=y-base/tile.height*h
  g.drawImage(tile,snap(x),snap(top),snap(w),snap(h))
  for(let j=0;j<min(h*.5,100);j+=2.25){
   const sy=base-floor(j*tile.height/h*1.7)
   if(sy<=0)break
   const r=j/h
   g.globalAlpha=scale*(.58-r*1.15)
   const a=sin(j*1.68+t*1.6)*(.84+j*.11)+sin(j*.61-t*1.8)*1.5
   g.drawImage(tile,0,sy,tile.width,1,snap(x+a),snap(y+j),snap(w),2.25)
  }
  g.globalAlpha=1
 }
 function draw(g,img,s,v,p,q){
  const {flight:f,w,t,wind,angle,bearing,power,aim,dark,dusk}=q
  const refined=s.deckArt==='refined'
  if(!cached||cached.img!==img||cached.refined!==refined)cached=paint(dark,img,refined)
  const {meadow,lake,rail,forest,bank,spits}=cached
  const x=f?.x||0,z=f?.z||0,y=f?.y??1.32
  const clock=s.calm?0:t
  const away=clamp(x/6),fly=away*away*(3-2*away)
  const landed=f?.hit?clamp(q.age/.55):0
  const focal=clamp(w*.42,307,458)
  const centre=w/2,depth=focal/79
  const cx=x-depth,cz=z-clamp((f?.w||0)*.45,-w*.002,w*.002)
  const cy=y+1.68+clamp(y-ground(x),0,12)*.026
  const horizon=snap(185+(s.calm?0:clamp(f?.theta||0,-.55,.55)*36)-12*fly)
  const far=snap(horizon+min(122,(cy-water)*focal/max(75,244-cx)))
  const panel=max(1.44,w/973),pan=clamp(cz*2.6,-195,195)
  const phase=s.calm?1:t
  // Keep the central span and the far station in view. Use native
  // moving details, including the signal and railcars, at both scales.
  g.save()
  g.translate(centre,far);g.scale(panel,panel);g.translate(-1000-round(pan),-215)
  const eye={...v,optics:true,viewCenter:960+pan,t,time:t}
  DeckValley.draw(g,DeckValley.build(img,refined),s,eye,phase,dark,dusk,true)
  g.restore()
  // Invert the projection once per screen row. Each hillside section
  // is a straight grade. The last section is the horizontal lake.
  const beach=horizon+(cy-water)*focal/(shore-cx)
  const bend=horizon+(cy-ground(68.235))*focal/(68.235-cx)
  const lakeAir=dark?'#274376':'#a0d4e2'
  const wrap=n=>n-floor(n/mapWidth)*mapWidth
  const rowStep=1.5
  for(let row=far;row<541;row+=rowStep){
   const rise=(row+.75-horizon)/focal
   const wet=cx>=shore||row<beach
   let dist
   if(wet)dist=(cy-water)/rise
   else if(cx>=68.235||row<bend)dist=(cy+23.6+.1*cx)/(rise-.1)
   else dist=(cy+12+.27*cx)/(rise-.27)
   if(dist<=0)continue
   const along=cx+dist
   const pitch=wet?51:mul
   const pixels=dist*pitch/focal,span=min(mapWidth,w*pixels)
   const src=wet?lake:meadow
   const waterRow=along*27+clock*1.45
   const v=wet?floor(waterRow%sea):clamp(floor(along*mul),0,shore*mul-1)
   const u=wrap(mapWidth*.5+cz*pitch-span*.5+(wet?2.7*sin(v*.053+clock):0))
   const first=min(span,mapWidth-u)
   g.drawImage(src,u,v,first,1,0,row,w*first/span,rowStep)
   if(first<span)g.drawImage(src,0,v,span-first,1,w*first/span,row,w*(span-first)/span,rowStep)
  }
  const limit=cx<shore?min(540,beach):540
  const veil=g.createLinearGradient(0,far,0,far+min(300,limit-far+2))
  veil.addColorStop(0,dark?'#031e49':'#07587d')
  veil.addColorStop(.19,lakeAir+'76');veil.addColorStop(.62,lakeAir+'28')
  veil.addColorStop(1,dark?'#0b356399':'#08679270')
  g.fillStyle=veil;g.fillRect(0,far,w,limit-far)
  const scale=clamp(.83+x*.002,.83,1.3)
  g.save();g.beginPath();g.rect(0,0,w,limit);g.clip()
  reflection(g,bank,centre-1100*scale-pan*.55,far,2200*scale,150*scale,92,clock)
  for(const spit of spits){
   const d=spit.x-cx
   if(d<8)continue
   const k=focal/d,b=spit.w*k
   reflection(g,spit.tile,centre+(spit.z-cz)*k-b,horizon+(cy-water)*k,b*2,b,166,clock)
  }
  // The reflections of clouds flicker on the same swell as the paper.
  for(let i=0;i<370;i++){
   const u=(i*117.31)%w,r=round(far+((i*177.03)%363))
   if(r>limit||sin(clock*2.4+i*37-r*.033)<.4)continue
   g.fillStyle=dark?'#96caff69':i%10?'#bcf7ff84':'#fffbd79e'
   g.fillRect(snap(u+sin(clock+i)*3),r,2+(i%7)*1.65,1.5)
  }
  g.restore()
  if(cx<shore&&beach<542){
   g.fillStyle=dark?'#619fc6':'#d5ffff'
   for(let i=0;i<w;i+=3)g.fillRect(i,snap(beach+sin(i*.044+clock)*1.5+sin(i*.192)),3,1.5)
  }
  const floorY=horizon+(cy-ground(x))*79
  const px=centre+(z-cz)*79
  if(floorY<540&&f?.hit!=='water'){
   g.fillStyle=dark?'#03081a99':'#08253579'
   g.beginPath();g.ellipse(px,floorY,23,5,0,0,2*PI);g.fill()
  }
  // Each spire is placed at its actual collision height. Distant firs
  // get a thin layer of the same blue air as the railway embankment.
  for(let i=trees.length-1;i>=0;i--){
   const tree=trees[i],dist=tree.x-cx
   if(dist<1.1)continue
   const k=focal/dist,tx=centre+(tree.z-cz)*k,tw=tree.r*2.68*k
   if(tx+tw*.5<0||tx-tw*.5>w)continue
   const ty=horizon+(cy-tree.top)*k
   if(ty>541)continue
   const h=tree.h*k
   const cover=tree.x<x&&abs(tx-px)<tw*.52
   g.globalAlpha=cover?.2:1-.5*clamp((dist-22)/74)
   g.drawImage(forest[tree.i],snap(tx-tw*.5),snap(ty),snap(tw),snap(h))
  }
  g.globalAlpha=1
  if(!s.calm)for(const c of columns){
   for(let i=0;i<38;i++){
    const dist=c.x+sin(i*97)*6-cx
    if(dist<2)continue
    const k=focal/dist,sun=f?.wind.sun??wind.sun
    const tx=centre+(c.z-cz+cos(i*4.7)*4+sin(clock+i)*.34)*k
    const z=(clock*.26+i*.193)%1
    const ty=horizon+(cy-ground(c.x)-z*16)*k
    if(ty<0||ty>540)continue
    g.globalAlpha=(.17+sun*.76)*sin(PI*z)
    g.fillStyle=dark?'#80c9e6':'#fff5ae'
    g.fillRect(snap(tx),snap(ty),clamp(k*.09,1,5),clamp(k*.05,1,3))
   }
  }
  g.globalAlpha=1
  if(s.rain>.04){
   g.fillStyle=dark?'#b4cdee64':'#eefaff83'
   for(let i=0;i<w*s.rain*.4;i++){
    const r=(i*227+clock*383)%550
    g.fillRect(snap((i*73.6+r*.079)%w),snap(r),.75,6)
   }
  }
  if(!dark&&(dusk||s.minute>=1020)){g.fillStyle='#ee70201a';g.fillRect(0,0,w,540)}
  if(s.rain){g.fillStyle='rgba(35,54,94,'+s.rain*.26+')';g.fillRect(0,0,w,540)}
  if(away<1){
   const top=snap(397+182*fly),z=1.4+fly*.28
   g.drawImage(rail,snap(centre-555*z),top,1110*z,132*z)
   pennant(g,round(centre-min(235,w*.32)),top,wind,clock,dark)
  }
  const a=angle*PI/180
  const pitch=f?.theta??a,roll=f?.roll??0
  const yaw=f?atan2(f.w,max(1,f.u)):bearing*PI/180
  const py=horizon+79*(cy-y)+(1-fly)*15
  const sink=f?.hit==='water'?landed:0
  if(aim&&!f){
   for(let i=0;i<3+round(power*9);i++){
    const d=65+i*10
    g.fillStyle='#23141c82';g.fillRect(snap(px+d*sin(yaw))-2,snap(py-d*cos(yaw))-2,6,6)
    g.fillStyle='#ffeda6';g.fillRect(snap(px+d*sin(yaw))-1,snap(py-d*cos(yaw))-1,3,3)
   }
  }
  const span=min(149,w*.39)*(1-fly)+fly*clamp(w*.125,72,110)
  const bob=s.calm?0:sink*sin(clock*3)
  if(sink){
   const contact=g.createRadialGradient(px,py,0,px,py,span*.51)
   contact.addColorStop(0,dark?'#000c2ee0':'#032943ca')
   contact.addColorStop(1,'#05183200')
   g.fillStyle=contact;g.fillRect(px-span*.55,py-span*.5,span*1.1,span*1.1)
   g.strokeStyle=dark?'#6082bb':'#caebf4';g.lineWidth=1.5
   for(let i=0;i<2;i++){
    const step=(clock*.64+i*.5)%1
    g.globalAlpha=.59*(1-step)*sink
    g.beginPath();g.ellipse(px,py+span*.19,span*(.49+step*.44),span*(.18+step*.23),.08,.06,PI-.09);g.stroke()
   }
   g.globalAlpha=1
   if(!s.calm&&sink<.98){
    g.fillStyle=dark?'#98c7ee':'#e2fbff'
    for(let i=0;i<16;i++){
     const side=i%2?1:-1
     const dx=side*(28+sink*(24+i*2.4)),dy=(i%4)*3-(28+13*(i%6))*sink*(1-sink)*2
     g.fillRect(snap(px+dx),snap(py+dy),2,3)
    }
   }
   g.strokeStyle=dark?'#82c5de':'#ecfffe';g.lineWidth=1.5;g.globalAlpha=1-.85*sink
   g.beginPath();g.ellipse(px,py,23+sink*46,5+sink*11,0,0,PI*2);g.stroke();g.globalAlpha=1
  }
  const attitude=pitch*(1-sink)+.014*bob
  const bankAngle=atan2(sin(roll),cos(roll))*(1-landed)+.039*bob
  PlaneArt.chase(g,p,px,py+1.55*bob,attitude,bankAngle,dark,span,yaw,.41-.39*clamp(attitude,-.55,.37),sink)
 }
 function pennant(g,x,y,wind,t,dark){
  const {line,dot}=SceneRaster.pens(g)
  const right=wind.across,tail=wind.along
  g.save();g.translate(x,y);g.scale(.75,.75)
  line(0,-100,0,11,'#2b1821',6);line(1,-99,1,11,dark?'#896259':'#c7814e',3)
  dot(-4,-103,'#763f25',8);dot(-2,-102,'#ffdf83',4)
  for(let i=0;i<59;i++){
   const u=i/59,a=sin(i*.16-t*5.2)*u
   const dx=round(((right<0?-1:1)*24+right*27)*u+a*4),dy=round(-92+(18-19*tail)*u+a*5)
   line(dx,dy-1,dx,dy+14,'#55202a',3)
   line(dx,dy,dx,dy+12,(floor(i/12)%2?'#ffdf9e':'#ef562b'),3)
   dot(dx,dy,'#ffc777',2)
  }
  g.restore()
 }
 return {draw}
})()
