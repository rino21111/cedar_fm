/* The two porch bays share a lintel and a through-bolted central post.
   Render the framing over transparent sky on the native 2560 × 720 grid. */
window.DeckRail=(()=>{
 'use strict'
 const {round,min}=Math
 const supports=[76,279,433,574,719,861,1000,1142,1280,1427,1571,1712,1852,1994,2134,2280,2484]
 function paint(g,night){
  const {box:r,line,oval,noise}=SceneRaster.pens(g)
  const [ink,deep,dark,base,face,edge,honey,sun,gleam]=night?
   ['#080d1c','#111022','#1c1a2b','#282336','#352c3a','#414159','#55618a','#6e85b8','#a7c8db']:
   ['#20111e','#361a25','#54252a','#72352a','#924424','#b4612c','#d77b36','#ffad46','#ffe39b']
  const glint=night?'#7294b040':'#ffd87940',cut='#210f235b'
  const iron=night?'#252030':'#48212a',steel=night?'#79665b':'#aa7345'
  function wash(x,y,w,h,a,b,vertical=false){
   const color=g.createLinearGradient(x,y,x+(vertical?0:w),y+(vertical?h:0))
   color.addColorStop(0,a);color.addColorStop(1,b)
   r(x,y,w,h,color)
  }
  function halo(x,y,rad,color){
   const fill=g.createRadialGradient(x,y,2,x,y,rad)
   fill.addColorStop(0,color);fill.addColorStop(1,color.slice(0,7)+'00')
   r(x-rad,y-rad,rad*2,rad*2,fill)
  }
  function peg(x,y){
   r(x-2,y-2,5,5,ink);r(x-1,y-2,3,4,steel)
   r(x-1,y-2,2,1,gleam);r(x-1,y,3,2,iron)
  }
  function pin(x,y){
   r(x-1,y-1,3,3,ink);r(x-1,y-1,2,2,steel);r(x-1,y-1,1,1,gleam)
  }
  function grain(x,y,w,h){
   for(let i=0;i<w/60;i++){
    const k=x*13+y+i*7
    const a=round(x+7+60*i+noise(k)*16)
    const b=round(y+2+(h-4)*noise(k+1))
    const width=min(11+round(noise(k+2)*36),x+w-a-2)
    if(width<5)continue
    r(a,b,width,1,cut);r(a+5,b+1,round(width*.65),1,glint)
   }
  }
  function upright(x,y,w,h){
   for(let i=0;i<h/34;i++){
    const u=round(x+3+noise(x+y+i)*(w-7)),v=y+4+i*34
    const len=min(10+round(noise(v)*34),h+y-v-2)
    if(len<3)continue
    r(u,v,1,len,i%2?cut:glint)
    if(len>20&&i%3===1){
     r(u+1,v+7,1,9,cut);r(u+2,v+9,1,5,cut);r(u+3,v+8,1,5,glint)
    }
   }
  }
  // Behind the uprights, three courses of cedar turn into the end
  // walls. Each rail has a visible top plane and a shaded lower bevel.
  function rail(x,y,w,h,cap=false){
   r(x,y,w,h,ink)
   r(x,y+1,w,h-3,cap?face:base)
   r(x,y+1,w,cap?4:2,cap?honey:edge)
   r(x,y+1,w,1,cap?sun:honey)
   r(x,y+h-4,w,2,dark);r(x,y+h-2,w,1,deep)
   for(let i=0;i<w/55;i++){
    const a=x+55*i,k=a+y
    const width=min(12+round(noise(k)*37),x+w-a)
    r(a,y+1,width,1,i%3?gleam:glint)
    if(noise(k+5)>.45)r(a,y+2,width,cap?3:1,glint)
    if(noise(k+4)>.58)r(a,y+1,width,cap?5:3,cut)
   }
   if(cap){
    // Intervals of open sky and smaller glints between the boughs.
    for(let u=x+14;u<x+w-53;u+=58){
     const a=u+round(15*noise(u)),width=13+round(19*noise(u+4))
     if(noise(u+7)>.27){
      r(a,y+3,width,1,night?'#a4b2db7d':'#ffe294c4')
      r(a+4,y+2,width-5,1,night?'#a4b2db48':'#ffde7dd4')
      if(!night){
       r(a+1,y+4,6,3,'#f097326b');r(a+4,y+6,1,5,'#ffa33380')
       r(a+7,y+4,width-9,1,'#ffce6773')
      }
     }
    }
   }
   grain(x,y+(cap?4:1),w,h-(cap?7:3))
  }
  const rails=[[292,12],[319,11],[345,11]]
  for(const [y,h] of rails)rail(67,y,2426,h)
  // Leave a thin step where the deck boards meet the edge.
  rail(67,369,2426,7)
  for(const x of supports){
   const w=19,u=x-9
   for(const [y,h] of rails)r(u+18,y,6,h,'#31112477')
   r(u,273,w,102,ink);r(u+1,275,w-2,98,base)
   wash(u+2,276,12,96,face,base,true)
   r(u+2,277,1,89,edge);r(u+14,276,1,97,deep)
   r(u+15,277,3,95,dark);r(u+1,274,17,9,'#180d2282')
   r(u+1,372,16,2,deep);upright(u+2,283,12,86)
   for(const [y] of rails)pin(x-1,y+6)
   r(u-2,275,w+4,5,ink);r(u,275,w,4,dark);r(u+1,275,w-2,1,face)
  }
  rail(65,260,2430,16,true)
  for(const x of [279,719,1142,1571,1994,2280]){
   line(x-4,261,x,264,dark);r(x,265,1,10,deep);r(x+1,265,1,8,edge)
   for(const u of [x-6,x+5])pin(u,269)
  }
  // The rafters grow more oblique at either end of the long porch.
  r(0,0,2560,34,ink)
  wash(0,11,2560,20,ink,dark,true)
  r(0,29,2560,1,base);r(0,31,2560,1,face)
  for(let i=0;i<21;i++){
   const x=round(1280+(i-10)*117),shift=round((10-i)*1.7)
   for(let y=8;y<34;y++){
    const a=x+round(shift*(y-8)/26)
    r(a-10,y,21,1,ink)
    r(a-8,y,17,1,y<20?dark:base)
    r(a+7,y,2,1,face)
    if(y>21)r(a-3,y,1,1,dark)
   }
   const u=x+shift-9
   r(u,33,19,14,ink);r(u+1,34,17,11,face)
   r(u+2,34,15,1,base);r(u+2,43,15,2,dark);r(u+3,44,13,1,edge)
   r(u+4,35,1,6,dark);r(u+7,37,1,6,glint)
   r(u+11,35,3,2,base);r(u+12,37,1,3,base)
  }
  r(0,0,2560,13,deep)
  r(0,0,2560,10,base);r(0,9,2560,2,dark);r(0,10,2560,1,edge)
  grain(0,0,2560,9)
  for(const x of [65,433,861,1280,1712,2134,2495]){
   line(x-9,0,x,9,deep);line(x-7,0,x+1,9,edge)
   for(const u of [x-12,x+7])pin(u,5)
  }
  // Mortised knee braces. Use one local drawing for all four joints.
  function brace(x,dir,n){
   g.save();g.translate(x,32);g.scale(dir,1)
   const joint=new Path2D()
   joint.rect(0,-2,n+6,n+8);g.clip(joint)
   for(let j=0;j<n;j++){
    const y=n-j-1
    const breadth=j<12?16-round(j/3):j>n-12?16-round((n-j)/3):12
    r(j,y-breadth,1,breadth+4,ink)
    r(j,y-breadth+2,1,breadth,dark)
    r(j,y-breadth+3,1,breadth-5,base)
    r(j,y-breadth+3,1,1,edge)
    if(j>10&&j<n-14)r(j,y-5,1,1,cut)
    if(j>4&&j<n-15)r(j,y-3,1,1,glint)
   }
   r(0,n-17,7,22,deep);r(1,n-16,4,19,face)
   r(n-17,-3,22,7,deep);r(n-16,-2,19,4,face)
   peg(9,n-14);peg(n-14,9)
   g.restore()
  }
  for(const dir of [-1,1])brace(1280+dir*16,dir,77)
  // The centre timber is seen head on. A band and bolts prevent
  // splitting at the footing and where the beam bears on the post.
  r(1261,10,38,366,ink)
  wash(1263,12,34,360,face,base)
  r(1264,18,2,345,edge);r(1292,18,1,343,dark)
  r(1293,18,4,344,deep);upright(1266,28,26,320)
  if(!night){
   for(const [x,y,h] of [[1265,103,23],[1265,120,8],[1268,189,20],[1265,235,27],[1276,256,13],[1265,265,38]]){
    for(let i=0;i<h;i++)r(x+round((h-i)*.24),y+i,4,1,'#ffb23e6e')
   }
  }
  for(const y of [12,350]){
   r(1260,y,40,23,ink);r(1262,y+2,36,18,iron)
   r(1262,y+2,36,1,steel);r(1263,y+3,1,17,base)
   r(1294,y+3,3,17,deep);r(1262,y+18,32,2,deep)
   for(const x of [1270,1290])peg(x,y+10)
  }
  // Narrow end walls turn towards the camera. Keep their two upper
  // slots clear for the passing trees and their foot above the decking.
  function end(east){
   g.save()
   if(east){g.translate(2560,0);g.scale(-1,1)}
   brace(63,1,46)
   for(let i=0;i<55;i++){
    const x=i+12,h=418-round(i*.68)
    r(x,0,1,h,ink)
    if(i===0||i===54||i===20)continue
    r(x,0,1,h-3,i<20?dark:base)
    if(i>20)r(x,23,1,h-31,face)
    if(i>21&&i<26)r(x,10,1,h-15,edge)
   }
   upright(12,290,19,97);upright(35,290,30,85)
   r(64,2,2,362,dark);r(60,38,1,315,cut)
   r(14,0,51,12,'#1b0c2670')
   for(let i=0;i<76;i++){
    const x=75-i
    for(const [y,h] of [[260,16],...rails,[369,7]]){
     const top=y+round(i*(.3+(y-260)*.0027))
     const thick=h+round(i*.046)
     r(x,top,1,thick,ink)
     r(x,top+2,1,thick-5,y===260?face:base)
     r(x,top+1,1,y===260?5:2,y===260?honey:edge)
     r(x,top+1,1,1,y===260?sun:honey)
     if(i>8&&i<41)r(x,top+7,1,1,cut)
     if(i>35&&i<65)r(x,top+thick-4,1,1,glint)
    }
   }
   // Bolt through the corner and anchor the return on a short newel.
   for(let x=15;x<=35;x++){
    const y=295-round((x-15)*.32)
    const bottom=426-round((x-15)*.73)
    r(x,y,1,bottom-y,ink)
    if(x>16&&x<34)r(x,y+2,1,bottom-y-4,x<24?base:dark)
   }
   r(25,294,1,123,edge);r(17,297,1,122,face)
   for(const y of [319,349,381,403])pin(23,y)
   pin(51,275)
   // Light the cedar and upper handrail, but preserve the empty sky.
   g.save();g.globalCompositeOperation='source-atop'
   wash(15,0,48,174,'#1b0f28af','#58151e00',true)
   halo(54,106,night?218:135,night?'#e34a1191':'#ee721142')
   halo(54,106,82,night?'#ffb022bf':'#ff9a245d')
   if(night){
    halo(58,253,155,'#b9471751')
    halo(84,266,205,'#f5861d5e')
   }else{
    for(const [x,y,w] of [[57,172,8],[42,199,15],[51,213,13],[34,246,22],[50,247,13]]){
     for(let i=0;i<w;i++)r(x-i*.44,y+i,6,1,'#ffd05562')
    }
   }
   g.restore()
   // Preserve the dark end grain and seams even near a lit lantern.
   r(13,11,2,267,'#1b102778');r(31,1,2,268,'#2310239f')
   r(33,24,1,239,night?'#fd832a91':'#f9973b94')
   r(64,8,2,251,'#30111d8f');r(61,49,2,207,'#ffbf4760')
   upright(14,25,16,236);upright(35,23,29,225)
   if(night){
    // Only the varnished top edge receives the long amber reflection.
    wash(76,261,248,4,'#f9b134de','#d46a1300')
    r(81,262,85,1,'#ffe28d');r(187,262,44,1,'#ffc158')
    line(0,284,75,262,'#ffaf41',2);line(31,276,74,263,'#ffdf78')
    for(const [y] of rails){
     wash(86,y+1,170,2,'#f7882a93','#d46a1300')
     r(87,y+1,21,1,'#ffb346cc')
    }
   }
   g.restore()
  }
  end(false);end(true)

  // A caged wall lantern with a faceted brass foot, hinge, hand loop,
  // fluted panes and the narrow shadow of each wire across the glass.
  function lantern(x){
   const brass='#b96925',rim='#f3a43b',lit='#ffe187'
   g.save();g.translate(x,105)
   oval(x===53?-4:4,3,16,32,'#22122199')
   r(-6,-34,13,71,ink);r(-4,-33,9,68,'#643328')
   for(const y of [-31,33])pin(0,y)
   oval(0,-33,4,6,ink);oval(0,-33,3,5,brass);oval(0,-33,2,4,deep)
   r(-1,-38,2,1,lit)
   r(-13,-15,27,37,ink);r(-12,-13,25,33,brass)
   r(-10,-12,21,31,rim)
   r(-9,-12,19,31,night?'#ffcf47':'#ffbd49')
   r(-7,-11,15,29,night?'#ffec87':'#ffdb77')
   r(-4,-10,9,26,night?'#fffddd':'#fff3a8')
   r(-2,-7,5,21,'#fffef3')
   r(-9,-9,1,22,lit);r(6,-8,2,17,'#fffec6')
   for(const u of [-11,9]){
    r(u,-14,3,35,ink);r(u,-13,2,33,brass);r(u,-10,1,24,lit)
   }
   for(const v of [-10,2,15]){
    r(-11,v,23,1,'#69212080');r(-10,v+1,21,1,'#ffce7280')
   }
   for(const side of [-1,1]){
    g.save();g.scale(1,side);g.translate(0,side===1?0:-5)
    oval(0,26,8,4,ink);oval(0,26,6,3,brass)
    for(let i=0;i<7;i++){
     const w=13-i
     r(-w,21+i,w*2+1,1,ink);r(-w+2,21+i,w*2-3,1,brass)
     r(-w+4,21+i,3,1,rim);r(3,21+i,2,1,'#6c311e')
    }
    r(-14,18,29,6,ink);r(-13,19,27,3,brass)
    r(-11,19,21,1,rim);r(-9,19,8,1,lit);r(7,19,3,1,lit)
    r(-2,29,5,2,ink)
    g.restore()
   }
   g.save();g.globalCompositeOperation='screen'
   halo(0,1,night?98:48,night?'#fe852d65':'#ff962930')
   halo(0,1,night?41:23,night?'#ffb02086':'#ffc9535e')
   g.restore();g.restore()
  }
  lantern(53);lantern(2510)

  // Closed links carry the wind chime and seed feeder. Their swinging
  // parts are painted separately by Perch and Terrace at the pivots.
  function hook(x,end){
   r(x-5,10,11,5,ink);r(x-4,11,9,2,steel);r(x-2,14,5,4,ink)
   for(let y=20;y<=end;y+=11){
    oval(x,y,4,6,ink);oval(x,y,3,5,'#b56c29');oval(x,y,2,4,deep)
    r(x-2,y-3,1,3,'#ffbf50');r(x-1,y+3,2,6,ink);r(x,y+3,1,5,steel)
   }
  }
  hook(132,43);hook(2391,31)
  for(let i=0;i<17;i++){
   const w=1+round(i*1.3)
   r(132-w,49+i,w*2+1,1,ink)
   if(w>2)r(134-w,49+i,w*2-3,1,night?dark:'#a24b23')
   if(w>5)r(134-w,49+i,w-4,1,night?'#573327':'#e07a2d')
  }
  line(132,50,127,65,deep);line(132,50,137,65,deep)
  line(131,51,126,65,'#e78d37')
  r(108,65,49,7,ink);r(110,66,45,4,'#a34f20');r(111,66,43,1,'#ffcf65')
  for(const x of [117,126,133,139,148])pin(x,69)
 }
 return {paint}
})()
