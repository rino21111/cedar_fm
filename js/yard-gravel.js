/* Warm packed aggregate under the trees. Work in bands of light, with
   the bigger chips and fallen needles along the undisturbed edges. */
window.YardGravel=(()=>{
 'use strict'
 const {round,floor,sin,min,max}=Math
 const sunspots=[]
 const chips=['#624450','#875657','#a76a4c','#c58254','#e8a666','#ffd187']
 const colors=['#574456','#694e57','#79575a','#966459','#ad7857','#bc8059','#ce905a','#df9f62','#ebb46e','#f9c67d']
 // `even` is the same ground with the sun behind cloud: every stone where
 // it was, and only a trace of the shade.
 function paint(g,even){
  const {box:r,line,oval}=SceneRaster.pens(g)
  let seed=489131
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  // Three scales of shade. The silhouettes of entire boughs fall on the
  // ground first, then the little gaps in the leaves catch the light.
  const cloud=SceneRaster.dapple(rand)
  if(!even)sunspots.length=0
  const rows=[]
  for(let y=389;y<720;y+=2){
   const row=new Uint8Array(640),z=y-389
   let first=0
   for(let x=0;x<1280;x+=2){
    const u=x-z*.59,v=z+.048*x
    const shade=cloud(u/147+2,v/68)+.55*cloud(u/58,v/22)+.44*cloud(u/22,v/10)+.18*cloud(u/9,v/5)
    const sunny=.31*sin(u*.009+.9)+.17*sin(u*.02-2.1)-.4*sin(u*.0043+.36)
    const w=shade+.56*sunny+.16*min(1,z/138)-max(0,(48-z)/100)-.24*max(0,(z-192)/120)
    const lit=4.35+3.1*w+3.2*max(-.54,min(.69,(w-.14)*7)),brightness=even?2.55+.16*(lit-4):lit
    const path=x>1140?min(1,z/16):1
    const tone=max(0,min(9,round(4+(brightness-4)*path)))
    if(!even&&tone===7&&y>438&&x>142&&x<1104&&(x*41+y*17)%162===0)sunspots.push([x,y])
    row[x/2]=tone
    if(x&&tone!==row[x/2-1]){
     r(first,y,x-first,2,colors[row[x/2-1]]);first=x
    }
   }
   r(first,y,1280-first,2,colors[row[639]])
   rows.push(row)
  }
  // Fine scuffs where the wheels meet the drive. Break up the arcs where
  // someone has turned the wheel on the loose stones by the trail.
  for(const [x,y] of [[632,413],[879,424]])for(let j=0;j<146;j++){
   const u=rand(),v=y+u*39+u*u*42
   const a=x+u*590+rand()*15
   r(a,v+rand()*5,7+rand()*18,1+rand()*2,j%4?'#48283b25':'#ffdf942b')
  }
  for(let i=0;i<5500;i++){
   const x=floor(rand()*1280),y=389+floor(rand()*330)
   const lit=rows[(y-389)>>1][x>>1]
   const n=rand(),z=.58+(y-388)/600
   const w=round((2+rand()*6)*z)
   if(n<.79){
    r(x,y,w,1+(i%5===0),colors[min(9,max(0,lit+(i%2?1:-1)))])
    if(i%4===0)r(x+w+3,y+1,w*.47,1,colors[max(0,lit-1)])
   }else{
    const a=floor(lit*.39)
    r(x-1,y+1,w+2,1,'#351f394d')
    r(x,y-1,w,2,chips[a]);r(x+1,y-2,max(1,w-2),2,chips[a+1])
    r(x+w*.44,y-2,max(1,w*.46),1,chips[a+2])
   }
  }
  for(let i=0;i<155;i++){
   const x=round(rand()*1280),y=round(400+rand()*320)
   if(y>452&&x>185&&x<1080&&rand()>.21)continue
   const dx=round(5+rand()*8),dy=round(rand()*7-4)
   line(x,y,x+dx,y+dy,'#562a35a4')
   line(x+2,y-1,x+dx,y+dy-1,i%2?'#eca54c':'#b86b31')
   if(i%3===0)line(x,y,x+dx-3,y+dy+3,'#784139')
  }
  // A planted verge under the tomato bush on the right. The larkspur
  // grows on the cooler side, with tiny white daisies on the sunnier bank.
  for(const side of [0,1]){
   g.save()
   if(side){g.translate(1280,0);g.scale(-1,1)}
   oval(30,724,220,48,'#3f293a76')
   for(let i=0;i<110;i++){
    const x=2*i
    const y=round((side?554:581)+x*(side?.72:.62)+9*sin(x*.082)+14*rand())
    r(x,y,4,720-y,'#16353e')
    for(const a of [-1,1]){
     const b=round(x+a*(6+rand()*11)),h=round(y-rand()*11)
     line(x,y+15,b,h,'#172839');line(x+1,y+16,b+1,h,'#396441')
     line(x+2,y+11,b+1,h,side?'#9cbc46':'#789943')
    }
   }
   for(let i=0;i<230;i++){
    const x=round(218*rand()),y=round((side?569:600)+rand()*81+x*.55)
    for(let j=0;j<7;j++){
     const w=min(j+1,7-j)
     r(x+j-w,y+j,2*w+1,1,'#0f3039')
     r(x+j-w+1,y+j,2*w-1,1,i%3?'#326449':'#72923d')
     if(j<5)r(x+j,y+j,w,1,i%3?'#588c44':'#d3cd60')
    }
   }
   for(let i=0;i<28;i++){
    const x=round(72+rand()*157),h=round(548+x*.6+rand()*49),dx=round(rand()*25-12)
    const w=x+dx
    line(x,h+70,w,h,'#13373a');line(x+1,h+70,w+1,h,'#9aa642')
    if(side){
     for(const [u,v] of [[-4,0],[1,-3],[3,2],[-2,2],[-3,-2]]){
      r(w+u,h+v,4,3,'#b98865');r(w+u,h+v,3,2,'#fff2cc')
     }
     r(w,h,3,2,'#f8a740')
    }else for(let j=0;j<7;j++){
     const a=w-round(dx*j*.05)+(j%2?2:-1)
     r(a-1,h+3*j,5,5,'#573660');r(a,h+3*j,4,3,'#976eb6')
     r(a+1,h+3*j,2,1,i%3?'#e8b5e0':'#ffdfe7')
    }
   }
   g.restore()
  }
 }
 // Move little gaps in the canopy in time with the shadows on the siding.
 function animate(g,s,t,night){
  const rain=s.rain||0
  if(night||s.calm||rain>=.8)return
  g.save()
  const sun=max(0,min(1,(s.minute-325)/48,(1110-s.minute)/46))
  g.fillStyle='#ffdf8c'
  for(const [x,y] of sunspots){
   const a=sin(1.34*t+.018*x-.024*y)+.39*sin(2.19*t)
   if(a<.14)continue
   g.globalAlpha=.26*a*sun*(1-rain)
   const u=x+round(a*3)
   g.fillRect(u+2,y-1,6,1);g.fillRect(u,y,10,2);g.fillRect(u-4,y+2,8,2)
  }
  g.restore()
 }
 return {paint,animate}
})()
