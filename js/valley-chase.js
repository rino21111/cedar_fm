/* Chase camera. Metres along the hill and across it are shared by the
   projection, the leaves in each thermal, and the flight model. */
window.ValleyChase=(()=>{
 'use strict'
 const {round,floor,min,max,sin,cos,PI,abs,atan2}=Math
 const clamp=(n,a=0,b=1)=>min(b,max(a,n))
 const smooth=x=>{const t=clamp(x);return t*t*(3-2*t)}
 const snap=x=>round(x*4/3)*.75
 const {ground,coast,trees,shore,columns,water}=window.ValleyFlight
 // The whole set belongs to one visit, including unfinished layers
 // when WebKit cannot allocate a backing store partway through a build.
 const layers=[]
 const own=canvas=>{layers.push(canvas);return canvas}
 let cached,compact=false
 function clear(){
  cached=null;compact=false
  SceneRaster.release(...layers)
  layers.length=0
 }
 function surface(w,h){
  const c=own(document.createElement('canvas'))
  c.width=w;c.height=h
  const g=c.getContext('2d')
  g.imageSmoothingEnabled=false
  return g
 }
 // Average fine detail before foreshortening a distant surface. Retain
 // pixel edges at the final scale, without dropping whole trees or
 // making individual blades of grass flash as they pass the camera.
 function pyramid(tile){
  const stack=[tile]
  while(tile.width>=74){
   const c=surface(round(tile.width/2),round(tile.height/2))
   c.imageSmoothingEnabled=true
   c.drawImage(tile,0,0,c.canvas.width,c.canvas.height)
   stack.push(tile=c.canvas)
  }
  return stack
 }
 function paint(night){
  const sky=GlideSky.build(night,own)
  const {ground:field,plants}=Glade.paint(night,own)
  const mesh=field.getContext('2d')
  const treesNear=Array.from({length:7},(_,i)=>own(DeckTrees.crown(night,i)))
  const lake=FlightLake.build(night,treesNear,plants,own)
  const rail=surface(1110,132)
  rail.translate(-139,-257);DeckRail.paint(rail,night)
  let seed=5911
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const bank=night?['#142640','#19395b','#2b5372','#517e97','#85b4cf']:
      ['#ad714e','#dc9251','#f4b776','#ffda8d','#ffefb3']
  for(let u=0;u<2048;u++){
   const z=(u-1024)/16
   const rim=round((96-coast(z))*16),high=round(rim+56+sin(z*.55)*24+rand()*9)
   mesh.clearRect(u,0,1,rim)
   mesh.fillStyle=bank[2];mesh.fillRect(u,rim,1,high-rim)
   mesh.fillStyle=bank[0];mesh.fillRect(u,rim,1,6)
   mesh.fillStyle=bank[1];mesh.fillRect(u,rim+6,1,16+round(sin(z*1.7)*4+rand()*3))
   mesh.fillStyle=night?'#539acf':'#fffad5';mesh.fillRect(u,rim-2,1,round(2+rand()*3))
   for(let j=0;j<12;j++){
    mesh.fillStyle=bank[floor(rand()*5)]
    mesh.fillRect(u,rim+round(3+rand()*(high-rim)),round(rand()*6),1)
   }
  }
  const things=[]
  for(const p of trees){
   const x=1024+p.z*16,y=round((96-p.x)*16)
   const span=p.r*15
   mesh.fillStyle=night?'#000d2b70':'#0b284271'
   mesh.beginPath()
   mesh.moveTo(x,y-6)
   for(let i=0;i<=9;i++){
    const dx=i*.1*p.h*10
    mesh.lineTo(x-dx,y-dx*.38-span*(1-i*.085)*(.6+rand()*.78))
   }
   for(let i=9;i>=0;i--){
    const dx=i*.1*p.h*10
    mesh.lineTo(x-dx,y-dx*.38+span*(1-i*.085)*(.64+rand()*.78))
   }
   mesh.fill()
   things.push(p)
  }
  for(let i=0;i<2650;i++){
   const x=2+rand()*90,z=(rand()-.5)*min(102,34+x*.98)
   const d=abs(z-Glade.path(x))
   if(d<1.2||x>coast(z)-.4)continue
   const shaded=abs(z)>6+x*.12
   const stone=x>86||d>1.7&&rand()<.12
   const j=stone?11+floor(rand()*3):shaded?2+floor(rand()*5):rand()<.37?7+floor(rand()*4):floor(rand()*2)
   const h=stone?.13+rand()**2*.93:(shaded?.31:.11)+rand()*(shaded?.55:.32)
   const asset=plants[j]
   const u=1024+z*16,v=(96-x)*16
   mesh.fillStyle=night?'#02142667':'#152f3656'
   mesh.beginPath();mesh.ellipse(u-4*h,v-2*h,h*13,h*5,.27,0,PI*2);mesh.fill()
   things.push({x,z,h,art:asset,r:h*asset.width/asset.height/2,base:ground(x),stone})
  }
  things.sort((a,b)=>b.x-a.x)
  // Distant evergreens carry the blue of the gorge in their needles.
  const pines=treesNear.map(tile=>pyramid(tile))
  const grove=pines.map(a=>a.map(tile=>{
   const g=surface(tile.width,tile.height)
   g.drawImage(tile,0,0)
   g.globalCompositeOperation='source-atop';g.fillStyle=night?'#0c366b74':'#317aa77d'
   g.fillRect(0,0,tile.width,tile.height)
   return g.canvas
  }))
  return {night,sky,lake,rail:rail.canvas,grove,pines,things,
   meadow:pyramid(field),back:surface(1,720)}
 }
 function hillside(g,art,view){
  const {w,horizon,focal,cx,cy,cz,mid,clock,night}=view
  if(cx>=shore)return
  const beach=horizon+(cy-water)*focal/(shore-cx)
  if(beach>542)return
  const bend=horizon+(cy-ground(68.235))*focal/(68.235-cx)
  // Invert the two grades of the hill. The texture contains transparent
  // bays. They reveal the same moving water seen over the lake.
  for(let row=snap(beach);row<541;row+=.75){
   const slope=(row+.375-horizon)/focal
   const dist=cx>=68.235||row<bend?(cy+23.6+.1*cx)/(slope-.1):(cy+12+.27*cx)/(slope-.27)
   if(dist<=0)continue
   const along=cx+dist,span=16*dist*w/focal
   const n=clamp(floor(Math.log2(max(1,span/w*.92))),0,art.meadow.length-1)
   const source=art.meadow[n],s=1<<n
   const v=clamp(floor((96-along)*16/s),0,source.height-1)
   const u=(1024+cz*16-mid*span/w)/s
   const left=u-source.width*floor(u/source.width)
   const band=min(span/s,source.width)
   const a=min(band,source.width-left)
   g.drawImage(source,left,v,a,1,0,row,w*a/band,.75)
   if(a<band)g.drawImage(source,0,v,band-a,1,w*a/band,row,w*(band-a)/band,.75)
  }
  const veil=g.createLinearGradient(0,beach,0,beach+90)
  veil.addColorStop(0,night?'#11357342':'#80aab949');veil.addColorStop(1,'#99c8e100')
  g.fillStyle=veil;g.fillRect(0,beach,w,90)
  g.fillStyle=night?'#94c4f1':'#fff9d9'
  for(let i=0;i<260;i++){
   const z=cz+(i-130)*.36
   const x=coast(z)+.32*sin(clock*1.65+z*.84)+.38
   if(cx>=x)continue
   const k=focal/(x-cx),u=mid+(z-cz)*k
   if(u<0||u>w)continue
   const v=horizon+(cy-water)*k
   g.globalAlpha=.59+.33*sin(i*1.9+clock*2)
   g.fillRect(snap(u),snap(v),snap(k*.33),.75)
  }
  g.globalAlpha=1
 }
 function foliage(g,art,v,plane){
  const {w,horizon,mid,focal,cx,cy,cz,clock}=v
  for(const p of art.things){
   const depth=p.x-cx
   if(depth<.9)break
   const k=focal/depth,h=k*p.h
   const tx=mid+(p.z-cz)*k,tw=p.r*k*(p.art?2:2.45)
   if(tx+tw*.5<0||tx-tw*.5>w||h<2.5)continue
   const y=horizon+(cy-p.base)*k
   if(y-h>540||y<0)continue
   if(p.art){
    const move=p.stone?0:sin(clock*2+p.z)*.033*h
    g.drawImage(p.art,snap(tx-tw*.5+move),snap(y-h),snap(tw),snap(h))
   }else{
    const stack=(depth>56?art.grove:art.pines)[p.i]
    const tree=stack[clamp(floor(Math.log2(228/h)),0,stack.length-1)]
    // Once between camera and paper, crop a branch out of the shot
    // instead of letting an entire trunk flash across the flight.
    if(p.x<plane.x&&abs(tx-plane.px)<tw*.44&&y-h<plane.py)continue
    g.drawImage(tree,snap(tx-tw*.5),snap(y-h),snap(tw),snap(h*1.013))
   }
  }
 }
 function thermals(g,v){
  const {cx,cy,cz,w,mid,focal,clock,night,horizon}=v
  // Spiralling seed husks turn edge-on as they rise. The centre of
  // each spiral is also where this sheet picks up the most height.
  for(const c of columns){
   if(c.x<cx-3||c.x-cx>88)continue
   const y=ground(c.x)
   for(let j=0;j<88;j++){
    const p=(clock*.123+j*.618)%1
    const angle=j*3.21+clock*1.52+8*p
    const r=c.r*(.37+.59*sin(j*72)**2)
    const d=c.x+r*sin(angle)-cx
    if(d<1)continue
    const k=focal/d,tx=mid+(c.z-cz+r*cos(angle))*k
    const ty=horizon+(cy-y-p*clamp(c.x*.22+20,20,53))*k
    if(tx<0||tx>w||ty<0||ty>540)continue
    const size=snap(clamp(k*(.145+j%4*.044),1.5,19))
    const width=snap(size*(.49+.51*abs(cos(angle*2))))
    const a=snap(tx),b=snap(ty),dir=cos(angle)>0?1:-1
    g.globalAlpha=clamp(.48+k*.025)*clamp(min(p,1-p)*6)*clamp((88-d)/30)
    if(size>4.5){
     // A bright, turning leaf with two faces, a vein and a short stem.
     g.save()
     g.translate(a,b);g.rotate(1.03*sin(angle+j)+.54*dir)
     const r=size*.1
     g.scale(r,r)
     g.fillStyle=night?'#0a5995':'#8e4418';g.fillRect(-6,0,4,1);g.fillRect(-4,-1,8,3)
     g.fillStyle=night?'#429cee':j%4?'#ec9223':'#eb4a13'
     g.fillRect(-4,-1,7,2);g.fillRect(-3,1,5,2);g.fillRect(2,-2,3,2)
     g.fillStyle=night?'#cff8ff':'#fff08c';g.fillRect(-3,-2,5,2);g.fillRect(1,-3,4,2)
     g.restore()
    }else{
     g.fillStyle=night?'#3e91c4':'#a4490f'
     g.fillRect(a,b,width,max(.75,snap(size*.57)))
     g.fillStyle=night?'#b9fff6':j%4?'#fff388':'#ffaf31'
     g.fillRect(a,b-.75,width,max(1.5,snap(size*.37)))
     g.fillRect(a+snap(width*.55),b+dir*.75,snap(width*.62),.75)
    }
   }
  }
  g.globalAlpha=1
 }
 function draw(g,s,p,q){
  if(compact)return frame(g,s,p,q)
  try{
   if(!cached||cached.night!==q.dark){clear();cached=paint(q.dark)}
   frame(g,s,p,q)
  }catch(error){
   // Release the full set first. Reset any unbalanced clips before
   // drawing the same instant with just the visible canvas.
   clear();compact=true
   console.warn('Using lightweight valley scenery',error)
   g.canvas.width=g.canvas.width
   g.scale(4/3,4/3);g.imageSmoothingEnabled=false
   frame(g,s,p,q)
  }
 }
 // As the paper approaches the grass the distant spot resolves into
 // the outline of the actual wings. The tail rests one keel below them.
 function shadow(g,p,x,y,span,yaw,slope,clearance,dark){
  const near=clamp(1-clearance/2.6)
  g.save()
  g.translate(snap(x),snap(y))
  g.fillStyle=dark?'#020819':'#17271c'
  g.globalAlpha=.45*(1-near)
  g.beginPath();g.ellipse(0,0,23,5,0,0,2*PI);g.fill()
  if(near){
   const wing=Airframe.profile(p),k=span*.93/wing.span
   const drop=k*(wing.keel+1)
   g.translate(-span*.045,snap(drop))
   g.scale(k,k*sin(.41+.61*slope))
   g.rotate(yaw)
   g.translate(0,-wing.length*.54)
   const {left,right}=wing.outline
   g.beginPath()
   for(const [x,y] of left)g.lineTo(x,y)
   for(let i=right.length-1;i>=0;i--)g.lineTo(...right[i])
   g.closePath()
   g.lineJoin='round';g.lineWidth=1.6
   g.strokeStyle=g.fillStyle;g.globalAlpha=.16*near;g.stroke()
   g.globalAlpha=.6*near;g.fill()
  }
  g.restore()
 }
 function frame(g,s,p,q){
  const {flight:f,w,t,wind,reach=0,flex=0,dark,dusk,stick}=q
  const back=clamp(-reach),push=clamp(reach)
  // Coast briefly on the water. The log keeps the exact splash point.
  const landed=f?.hit?clamp(q.age/.55):0
  const sink=f?.hit==='water'?landed:0
  const skid=sink&&!s.calm?clamp(f.u*.21,0,1.75)*sink*(2-sink):0
  const x=(f?.x||0)+skid,z=f?.z||0,y=f?.y??1.32
  const clock=s.calm?0:t
  // The near rail clears ahead of the chase camera on a hard throw.
  // Keep the horizon stable while the sheet pulls away into the valley.
  const kick=s.calm?0:f?.kick||0
  const away=clamp(x/9),fly=away*away*(3-2*away)
  // Ease off the tail into a three-quarter view. Position and orientation
  // use the same viewing angle so the nose leads the paper around the arc.
  const loop=f?.pilot?.loop
  const arc=loop?.angle||0
  const pan=loop?smooth((arc-loop.entry)/(1.62-loop.entry))*smooth((2*PI-arc)/1.62)*(1-landed):0
  const azimuth=pan*1.08
  const side=sin(arc),rise=(1-cos(arc))*pan
  const depthShift=side*(1-cos(azimuth))
  const radius=loop?.radius||0
  const size=min(w*.296,clamp(radius*37+40,85,105))
  const look=.28
  const focal=clamp(w*.47,281,532)
  const centre=w/2,depth=focal/(78-31*fly)
  const track=s.calm?0:clamp((f?.w||0)*.16,-.84,.84)
  const pitch=f?.theta??(.055+.055*push-.05*back)
  const tilt=loop?atan2(sin(pitch),cos(pitch))*(1-pan):pitch
  const cx=x-depth-depthShift*radius,cz=z-track*depth*.38
  const pitchLead=s.calm?0:(f?.pilot.trim||0)*.06
  const follow=depth*(.32+.037*clamp((y-ground(x))/8)-pitchLead)
  const cy=y+follow-rise*radius
  const mid=centre-track*focal*.2
  const horizon=snap(186+(s.calm?0:clamp(f?tilt:0,-.55,.55)*27*fly)-10*fly)
  const base=snap(horizon+min(88,(cy-water)*focal/max(68,372-cx)))
  const view={w,cx,cy,cz,focal,mid,night:dark,base,horizon,clock}
  if(compact)ValleyCompact.landscape(g,view)
  else{
   const {back}=cached
   view.sky=back.canvas
   if(back.canvas.width!==round(w*4/3)){
    back.canvas.width=round(w*4/3);back.scale(4/3,4/3)
   }
   GlideSky.draw(back,cached.sky,{w,base,drift:clamp(cz+track*45,-98,98),t:clock,night:dark,rain:s.rain,dusk,calm:s.calm})
   g.drawImage(back.canvas,0,0,w,540)
   FlightLake.draw(g,cached.lake,view)
   hillside(g,cached,view)
  }
  const lead=s.calm?0:(28+30*kick)*(1-Math.exp(-x*(.85+.32*kick)))
  const lift=size*(rise*cos(look)+side*cos(azimuth)*sin(look)*pan)
  const py=horizon+focal*follow/depth-lift-(32-59*back+32*push+lead)*(1-fly)
  const px=mid+(z-cz)*focal/depth+(8+18*back)*(1-push)+size*sin(azimuth)*side
  const floorY=horizon+(cy-ground(x))*focal/depth
  const slope=atan2(ground(x+.5)-ground(x-.5),1)
  const yaw=f?atan2(f.w,max(1,loop?.speed||f.u))+azimuth:0
  const near=min(159,w*.39)*(1+.32*back-.13*push)
  const normal=near*(1-fly)/(1+x*(.26+.33*kick))+fly*clamp(w*.125,72,110)
  const span=normal*(1-.2*pan-.08*side*pan)
  if(floorY<543&&x<coast(z))shadow(g,p,px,floorY,span,yaw,slope,y-ground(x),dark)
  if(compact)ValleyCompact.foliage(g,view,{x,px,py})
  else foliage(g,cached,view,{x,px,py})
  thermals(g,view)
  if(s.rain>.04){
   g.fillStyle=dark?'#b4cdee64':'#eefaff83'
   for(let i=0;i<w*s.rain*.4;i++){
    const r=(i*227+clock*383)%550
    g.fillRect(snap((i*73.6+r*.079)%w),snap(r),.75,6)
   }
  }
  if(!dark&&(dusk||s.minute>=1020)){g.fillStyle='#ee70201a';g.fillRect(0,0,w,540)}
  if(s.rain){g.fillStyle='rgba(35,54,94,'+s.rain*.26+')';g.fillRect(0,0,w,540)}
  const pass=clamp(x/(9-4.4*kick))
  if(pass<1){
   const rail=pass*pass*(3-2*pass)
   const top=snap(397+238*rail+(s.calm?0:7*back)),z=1.4+rail*.28
   const left=snap(centre-555*z)
   if(compact){
    g.save();g.translate(left,top);g.scale(z,z)
    g.beginPath();g.rect(0,0,1110,132);g.clip()
    g.translate(-139,-257);DeckRail.paint(g,dark);g.restore()
   }else g.drawImage(cached.rail,left,top,1110*z,132*z)
   pennant(g,round(centre-min(235,w*.32)),top,wind,clock,dark)
  }
  const roll=f?.roll||0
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
  // Let the nose come to rest on the slope, even after a steep dive.
  const meadow=f?.hit==='meadow'?landed:0
  const settle=s.calm?0:sin(meadow*PI)*(1-meadow)
  const attitude=(loop?atan2(sin(pitch),cos(pitch)):pitch)*(1-sink-meadow)+
   meadow*slope+.12*settle+.014*bob
  const bankAngle=atan2(sin(roll),cos(roll))*(1-landed)+.039*bob
  const down=(.41-.39*clamp(attitude,-.55,.37))*(1-pan)+look*pan
  PlaneArt.chase(g,p,px,py+1.55*bob-6*settle,attitude,bankAngle,dark,span,yaw,down,sink,flex,kick?f:null)
  if(stick&&stick.travel>5){
   const r=stick.span*stick.scale
   const dx=stick.bank*r,dy=stick.nose*r
   g.strokeStyle='#ffedc897';g.fillStyle='#30232c6b';g.lineWidth=1.5
   g.beginPath();g.arc(stick.cx,stick.cy,r,0,PI*2);g.fill();g.stroke()
   g.beginPath();g.moveTo(stick.cx,stick.cy);g.lineTo(stick.cx+dx,stick.cy+dy);g.stroke()
   g.fillStyle='#ffedc8bb'
   g.beginPath();g.arc(stick.cx+dx,stick.cy+dy,7,0,PI*2);g.fill()
  }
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
 return {draw,clear}
})()
