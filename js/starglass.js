/* Station 04. The chart and the eyepiece use the same plate, down to
   the relative brightness of individual stars. */
window.StarGlass=(()=>{
 'use strict'
 const {abs,round,ceil,floor,min,max,sin,cos,PI}=Math
 const {width:W,delta,wrap}=SkyAtlas
 const tau=PI*2
 function seed(n){return ()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296)}
 function surface(w,h){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  return c.getContext('2d')
 }
 function dot(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(round(x),round(y),w,h)}
 function line(g,a,b,c,weight=1){
  g.strokeStyle=c;g.lineWidth=weight;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke()
 }
 function ring(g,x,y,r,c,w=1){
  g.beginPath();g.arc(x,y,r,0,tau);g.strokeStyle=c;g.lineWidth=w;g.stroke()
 }
 function ink(g,x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,tau);g.fill()}
 function glow(g,x,y,r,c){
  const grad=g.createRadialGradient(x,y,0,x,y,r)
  grad.addColorStop(0,c);grad.addColorStop(1,c.slice(0,7)+'00')
  dot(g,x-r,y-r,r*2,r*2,grad)
 }
 function glint(g,x,y,r,c){
  dot(g,x-r,y,r*2+1,1,c);dot(g,x,y-r,1,r*2+1,c)
  if(r>2)dot(g,x-1,y-1,3,3,c)
  if(r>4){dot(g,x-2,y-1,5,3,c);dot(g,x-1,y-2,3,5,c)}
 }
 function band(x){return 173-126*sin(tau*x/W*2-.92)+29*sin(tau*x/W*3)}
 function panorama(land){
  // Keep the painted snow and blue foothills from the observatory
  // window. Only the sky above the summits changes with the glass.
  const g=surface(W,750),r=seed(4612)
  const colors=g.createLinearGradient(0,0,0,380)
  ;['#050a22','#0b1738','#122959','#19417d','#225a95'].forEach((c,i)=>colors.addColorStop(i/4,c))
  dot(g,0,0,W,750,colors)
  function tile(x,y,d,c){
   glow(g,x,y,d,c)
   if(x<d||x>W-d)glow(g,x+(x<d?W:-W),y,d,c)
  }
  // One winding band, broken by dark dust lanes and small knots.
  for(let j=0;j<3;j++)for(let i=0;i<540;i++){
   const x=r()*W,y=band(x)+(r()-r())*(j===2?37:116)
   tile(x,y,10+r()*(j===2?28:72),j===2?'#050c201c':j?'#536fcd13':'#8f6aa21b')
  }
  for(let i=0;i<11900;i++){
   const x=floor(r()*W),y=floor(i%2?r()*360:band(x)+(r()-r())*94)
   const b=r()**7
   if(y<0||y>=360)continue
   g.globalAlpha=(.14+.77*b)*min(1,(360-y)/55)
   dot(g,x,y,b>.97?2:1,1,['#fcddbb','#bbe7fb','#dad1fb'][i%3])
  }
  g.globalAlpha=1
  // Mirror at the ends of the ridge, clear of the stars on every plate.
  const hills=surface(W,490)
  for(let i=0;i<2;i++){
   hills.drawImage(land,0,262,land.width,land.height-262,0,0,W/2,490)
   hills.translate(W,0);hills.scale(-1,1)
  }
  const fade=hills.createLinearGradient(0,0,0,87)
  fade.addColorStop(0,'#0000');fade.addColorStop(1,'#000')
  hills.globalCompositeOperation='destination-in';dot(hills,0,0,W,490,fade)
  g.drawImage(hills.canvas,-394,293);g.drawImage(hills.canvas,W-394,293)
  return g.canvas
 }
 function chart(g,c,bits,lead){
  const {width:w,height:h}=g.canvas
  g.clearRect(0,0,w,h)
  const xs=c.dots.map(p=>p[0]),ys=c.dots.map(p=>p[1])
  const cx=(min(...xs)+max(...xs))/2,cy=(min(...ys)+max(...ys))/2
  const scale=min((w-44)/(max(...xs)-min(...xs)),(h-40)/(max(...ys)-min(...ys)))
  const dots=c.dots.map(([x,y])=>({x:round(w/2+(x-cx)*scale),y:round(h/2+(y-cy)*scale)}))
  for(const [a,b] of c.lines){
   const marked=bits>>a&bits>>b&1
   line(g,dots[a],dots[b],marked?'#9b4022':'#42505b',marked?4:2)
  }
  dots.forEach(({x,y},i)=>{
   const p=c.stars[i],done=bits>>i&1,r=p.r*1.65
   if(lead===i)ring(g,x,y,r+6,'#9b4022',2)
   ink(g,x,y,r+2,'#f5e1b8')
   ink(g,x,y,r,done?'#a24220':p.tint>0?'#894b30':'#213654')
   if(done)ink(g,x,y,r*.45,'#fff4c4')
  })
 }
 function build(land){
  const background=panorama(land)
  const r=seed(848)
  const cluster=Array.from({length:112},()=>[(r()-r())*33,(r()-r())*26,r()])
  const flicker=Array.from({length:210},()=>[r()*W,r()*306,r()*tau])
  function draw(g,view,model,now,calm){
   const {points,groups,active,anchor,lead,spot,beat,miss,focus,bits}=model
   const {width:w,height:h}=g.canvas,k=view.k
   const {x,y,z}=view
   const time=calm?0:now/1000
   const px=u=>round(w/2+delta(u,x)*k),py=v=>round(h/2+(v-y)*k)
   const project=p=>({x:px(p.x),y:py(p.y)})
   const left=wrap(x-w/(2*k)),top=y-h/(2*k)
   g.imageSmoothingEnabled=false
   dot(g,0,0,w,h,'#050a21')
   const start=round(-left*k),end=round((W-left)*k)
   const dy=round(-top*k),dh=round(750*k)
   g.drawImage(background,start,dy,end-start,dh)
   if(end<w)g.drawImage(background,end,dy,round(W*k),dh)
   if(groups.northlight){
    const cx=px(0)
    if(cx>=-300*k&&cx<w+300*k)Aurora.sky(g,cx-258*k,py(26),516*k,258*k,time,.67)
   }
   for(const [u,v,phase] of flicker){
    const a=px(u)
    if(a<0||a>=w)continue
    const power=sin(phase+time*1.53)
    g.globalAlpha=.58+power*.36
    glint(g,a,py(v),power>.93?1:0,'#d8edff')
   }
   g.globalAlpha=1
   // At higher power the cloud in Orion's sword resolves into the
   // Trapezium. These specks and visual doubles share the primary hit.
   const power=max(0,min(1,(z-1)*1.4))
   const u=px(groups.orion.x+6),v=py(groups.orion.y+65)
   if(u>-100&&u<w+100){
    g.globalAlpha=.32+.65*power
    glow(g,u,v,27*k,'#9654ac99')
    glow(g,u-2*k,v-3*k,17*k,'#d97e8888')
    glow(g,u+8*k,v-6*k,9*k,'#171849b1')
    if(power>0){
     for(const [a,b,l] of cluster){
      g.globalAlpha=power*l*.55
      dot(g,u+a*k,v+b*k,1,1,l<.85?'#ffbbca':'#ebeeff')
     }
     g.globalAlpha=power
     for(const [a,b] of [[-2,0],[0,2],[2,-1],[-1,-2]])dot(g,u+a*k,v+b*k,2,2,'#e5e8ff')
    }
    g.globalAlpha=1
   }
   // Light skims the atmosphere briefly. This has no bearing on a find.
   const lap=floor(time/26)
   function meteor(p,origin,altitude,dx,dy){
    if(p<=0||p>=1)return
    g.globalAlpha=sin(p*PI)*.82
    for(let j=0;j<25;j++){
     g.globalAlpha*=.88
     const u=p-j*.013
     dot(g,origin*w+dx*u,altitude*h+dy*u,3,1,'#e7fefa')
    }
    g.globalAlpha=1
   }
   meteor((time%26-8)/1.2,lap%2?.67:.31,.08,lap%2?-180:180,90)
   // A short shower when the last diagram is inked. No extra prompt
   // or award, and the glass can still move while the last notes play.
   if(model.shower&&!calm){
    const elapsed=(now-model.shower)/1000
    for(let j=0;j<12;j++){
     const a=(j*7%12)/12
     meteor((elapsed-j*.31)/(.78+.07*(j%4)),.37+a*.36,.065+j%3*.05,(a-.56)*w*.64,h*(.17+a*.15))
    }
   }
   if(miss&&now<miss.until){
    const a=project(miss.a),b=project(miss.b)
    g.globalAlpha=(miss.until-now)/420
    if(abs(a.x-b.x)<w*.7)line(g,a,b,'#cfc9dc99',1)
    ring(g,b.x,b.y,12,'#f0ded5')
    g.globalAlpha=1
   }
   // Plates already identified leave a faint pencil line in the atlas.
   for(const c of Object.values(groups)){
    if(c===active||!model.notes[c.id])continue
    for(const [i,j] of c.lines){
     const a=project(c.stars[i]),b=project(c.stars[j])
     if(abs(a.x-b.x)<W*k/2)line(g,a,b,'#e6ca9c52',1)
    }
   }
   const lit=p=>p.id===active.id&&(bits>>p.index&1)
   for(const [a,b] of active.lines){
    const p=active.stars[a],q=active.stars[b]
    if(!lit(p)||!lit(q))continue
    const u=project(p),v=project(q)
    if(abs(u.x-v.x)>W*k/2)continue
    line(g,u,v,'#ed904441',4);line(g,u,v,'#ffd59cc9',1.6)
   }
   for(const point of points){
    const a=px(point.x),b=py(point.y)
    if(a< -44||a>w+44||b< -44||b>h+44)continue
    const set=lit(point),tint=point.tint
    const flashing=point===beat,ringed=point===lead||point===anchor
    const col=set?'#ffae4e':tint>0?'#ffa265':tint<0?'#72afff':'#98d4ff'
    const core=set?'#fff3c8':tint===2?'#ffb584':tint>0?'#ffdab2':tint<0?'#c8eaff':'#fbfbff'
    const n=point.r
    const rad=max(2,round((.67+.33*k)*n))+(flashing?3:0)
    g.globalAlpha=.92+.08*sin(point.x+time*2.06)
    glow(g,a,b,rad*4,col+(set||flashing?'b0':'60'))
    glow(g,a,b,rad*1.75,col+'bf')
    glint(g,a,b,rad,core)
    if(point.companion&&power>0){
     const bx=a+round(10*k),by=b-round(7*k)
     g.globalAlpha=power
     glow(g,bx,by,rad*2,'#6594ffb0')
     glint(g,bx,by,max(1,round(rad*.57)),'#bfdfff')
    }
    if(n>=5)dot(g,a,b,1,1,'#fff')
    if(set)ring(g,a,b,rad+3.5,'#ffcf86',1)
    g.globalAlpha=1
    if(flashing&&!calm)ring(g,a,b,rad+7,'#ffeaac9a',1.2)
    if(point===spot||point===focus||ringed){
     const R=point===lead?16+sin(time*3)*1.7:point===anchor?13:11
     ring(g,a,b,R,point===lead?'#a0ffe2':point===anchor?'#fff2c7':'#c5e4efab',1.3)
     if(point===anchor||point===focus){
      for(const d of [-1,1]){
       dot(g,a-1,b+R*d,3,1,'#fff0be');dot(g,a+R*d,b-1,1,3,'#fff0be')
      }
     }
    }
   }
   const vignette=g.createRadialGradient(w/2,h/2,min(w,h)*.31,w/2,h/2,Math.hypot(w,h)*.51)
   vignette.addColorStop(0,'#01030b00');vignette.addColorStop(1,'#0104178d')
   dot(g,0,0,w,h,vignette)
  }
  return draw
 }
 return {chart,build}
})()
