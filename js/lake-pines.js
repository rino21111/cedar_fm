/* Stands of cedar either side of the lake. The taller trees lean into
   the light. The shoreline and all the boughs share the reflection grid. */
window.LakePines=(()=>{
 'use strict'
 const {min,max,round,sin}=Math
 // Boughs, needles and stones use the same stepped edge, even when a
 // shape is flipped or drawn at a different depth in the stand.
 function stamp(g,x,y,w,h){
  return (ink,p)=>{
   const a=[]
   let top=172,foot=0
   for(let i=0;i<p.length;i+=2){
    const v=y+h*p[i+1]
    top=min(top,v);foot=max(foot,v)
    a.push(x+w*p[i],v)
   }
   g.fillStyle=ink
   for(let row=max(0,round(top));row<round(foot);row++){
    const cuts=[],v=row+.5
    for(let i=0,j=a.length-2;i<a.length;j=i,i+=2){
     if((a[i+1]>v)!==(a[j+1]>v))
      cuts.push(round(a[i]+(v-a[i+1])*(a[j]-a[i])/(a[j+1]-a[i+1])))
    }
    cuts.sort((m,n)=>m-n)
    for(let i=0;i<cuts.length;i+=2)g.fillRect(cuts[i],row,cuts[i+1]-cuts[i],1)
   }
  }
 }
 // Trunks, shade, reflected sky, foliage, sunward planes, yellow tips.
 const deep=['#102944','#07384b','#0b5159','#116959','#47864a','#94b83b','#ecd758']
 const green=['#102a43','#0d3d4e','#0c585c','#177563','#60913d','#b3c843','#ffe06d']
 const far=['#17456b','#155678','#146677','#247876','#478c70','#75a65e','#9dbf60']
 const firGreen=['#103151','#103b52','#104f60','#19666b','#248464','#6cac4b','#dedc70']
 const tips=[]
 function cedar(g,x,y,width,bend,palette,shape){
  const [ink,dark,teal,leaf,mid,lit,rim]=palette
  const h=(155-y)/150
  const top=stamp(g,x,y,width,h)
  top(ink,[0,0,2,22,bend+4,148,bend+6,154,bend-6,154,bend-3,142,-1,41])
  top('#633e3a',[0,54,bend+2,143,bend+3,152,bend-2,147])
  top('#c88043',[bend,104,bend+2,143,bend+1,150,bend,134])
  top(dark,[0,0,5,20,4,17,8,24,6,24,12,38,8,37,16,63,12,60,20,81,13,79,17,102,5,87,3,98,-4,78,-9,92,-11,72,-19,80,-12,54,-15,54,-7,31,-10,31,-4,17,-2,19])
  top(teal,[0,5,5,18,2,17,6,27,-4,21,-8,24,-2,16,-5,17,-1,10])
  top(mid,[1,4,4,10,3,10,9,17,5,16,2,13,3,16,0,12])
  top(lit,[1,8,5,11,8,13,10,11,9,15,6,15,3,12])
  for(const [v,l,r] of shape){
   for(const [side,span] of [[-1,l],[1,r]]){
    if(!span)continue
    const shift=1.5*sin(x+v)+2.5*side*sin(v)
    const u=x+bend*width*v/150,b=y+(v+shift)*h,sx=side*span*width/32,sy=h*(span/32*.6+.4)
    const a=stamp(g,u,b,sx,sy)
    const sun=side===1
    const droop=(span+v+x)%5<3
    const edge=(v+x)%5===0?leaf:lit
    // Mark the exposed side shoots while drawing their parent bough.
    if(sun&&width>.8&&span*width>20&&v<100&&edge===lit){
     const sign=g.getTransform().a<0?-1:1
     const anchor=round(u+24*sx)
     tips.push([sign>0?anchor:1280-anchor,round(b+(droop?9:6)*sy),sign,lit])
    }
    if((v+span*3+x)%6<2){
     a(ink,[-3,6,0,0,6,3,11,2,18,10,28,10,33,17,32,22,28,18,23,19,18,16,15,19,13,11,10,14,5,9])
     a(sun?leaf:teal,[0,0,3,-1,10,2,14,1,21,7,26,7,33,11,31,11,36,18,28,13,22,14,19,11,19,14,17,14,12,8,8,11,5,7,1,6])
     a(sun?mid:leaf,[5,0,10,1,14,0,21,6,27,6,32,10,27,9,25,12,22,9,16,8,16,10,10,5])
     if(sun)a(edge,[15,3,21,6,29,4,25,8,29,9,23,9,19,7,16,8])
    }else if(droop){
     a(ink,[0,1,8,3,14,7,22,8,27,14,31,15,34,22,30,19,29,24,25,20,21,17,19,21,15,14,13,19,7,12,4,13,-2,8])
     a(sun?leaf:teal,[0,0,8,2,11,5,18,5,23,10,28,11,33,18,25,15,25,18,17,12,14,13,10,9,7,12,3,7,-3,6])
     a(sun?mid:dark,[4,4,11,5,17,4,22,8,28,10,33,16,26,13,23,14,20,9,18,11,11,7,8,8])
     if(sun){
      a(edge,[6,2,14,3,17,2,23,7,29,9,33,15,26,11,25,12,18,6,16,9,13,5,9,6])
      a(rim,[15,2,17,1,22,5,18,4,14,5])
     }
    }else{
     a(ink,[-2,4,8,3,13,7,22,9,31,7,34,3,33,11,27,15,28,19,22,16,20,21,15,15,9,16,6,12,3,15,-2,10])
     a(sun?leaf:teal,[-3,0,6,0,11,4,16,2,21,7,30,6,35,2,33,8,30,9,29,13,26,11,23,15,17,11,16,14,10,8,5,10,1,5,-3,6])
     a(sun?mid:dark,[3,0,10,3,16,2,20,6,25,7,30,5,36,0,34,7,28,10,22,9,22,12,15,7,13,10,9,6,7,7])
     if(sun){
      a(edge,[10,1,15,0,19,3,23,5,28,5,36,0,34,4,29,7,22,8,18,5,14,6])
      a(rim,[24,5,28,4,34,1,30,5,26,6])
     }
    }
   }
  }
 }
 const fir=[[22,11,16],[32,16,12],[46,17,25],[62,26,19],[75,21,29],[96,32,34],[111,23,31]]
 const spruce=[[19,14,9],[30,13,18],[42,21,15],[56,17,23],[67,29,18],[82,22,30],[99,31,27],[117,30,34]]
 const hemlock=[[24,12,14],[34,9,19],[49,22,26],[69,25,25],[84,25,34],[102,0,27],[112,34,0]]
 const windswept=[[19,8,12],[27,11,15],[42,21,24],[57,19,16],[66,22,31],[88,31,39],[99,23,26],[114,26,32]]
 // Alder and huckleberry around the foot of each trunk. Keep the blue
 // outer faces in shade and turn the brighter leaves toward the inlet.
 function thicket(g,x,y,w,h,sun){
  const a=stamp(g,x,y,w/43,h/29)
  a('#092f45',[0,0,1,-8,6,-12,7,-18,9,-17,11,-23,15,-22,20,-28,25,-29,30,-26,32,-22,37,-20,39,-14,43,-8,43,1])
  a(sun?'#116050':'#0a4c56',[0,-2,2,-9,7,-10,9,-19,12,-18,16,-23,19,-22,22,-28,26,-28,30,-25,30,-20,37,-19,38,-14,42,-12,38,-9,35,-12,31,-7,28,-9,27,-3,18,-4,16,-9,12,-7,9,-8,8,-4,5,-6])
  a(sun?'#64933f':'#196967',[7,-14,12,-19,16,-19,18,-25,24,-29,28,-28,32,-23,30,-23,29,-19,37,-20,41,-14,37,-16,36,-13,30,-16,28,-11,25,-16,21,-14,17,-18,16,-14,13,-16])
  a(sun?'#aec53e':'#348364',[16,-24,23,-29,27,-28,31,-25,25,-26,27,-22,22,-24,22,-21,20,-23,18,-19,15,-21,13,-19])
  a(sun?'#dbd854':'#478a5c',[26,-19,33,-21,37,-20,41,-15,34,-18,32,-16,30,-18,27,-16])
  a(sun?'#77a549':'#247462',[13,-9,17,-14,22,-13,26,-10,20,-11,18,-8,17,-10])
 }
 function rocks(g,x,y,w,h,cool){
  const flip=x%3===0
  const a=stamp(g,flip?x+w:x,y,(flip?-w:w)/27,h/13)
  a('#182d46',[0,0,3,-6,9,-12,16,-13,22,-10,27,-2,25,0])
  a(cool?'#34516a':'#564354',[1,-1,4,-6,9,-11,16,-12,24,-4,20,-2,14,-4,11,-1])
  a(cool?'#6f8086':'#a46b54',[8,-1,11,-6,10,-8,15,-11,20,-10,26,-3,24,-1,18,-2,17,-4,15,-3])
  a(cool?'#a2a59c':'#efad73',[7,-9,12,-12,17,-12,20,-10,25,-4,21,-5,17,-8,15,-8,17,-6,13,-7,11,-10])
  if(!cool)a('#ffdf9d',[12,-12,17,-12,21,-9,16,-10,14,-9])
  g.fillStyle=cool?'#547da5':'#facb8a'
  g.fillRect(x+round(w*.32),y-1,round(w*.47),1)
 }
 function shore(g,east){
  // Continue the sky behind the cutouts in the new evergreen silhouettes.
  const sky=g.createLinearGradient(0,0,0,84)
  sky.addColorStop(0,'#1c7cd9');sky.addColorStop(1,'#8cd4ff')
  const a=stamp(g,0,0,1,1)
  a(sky,[0,0,119,0,160,19,209,56,213,76,226,81,245,85,258,108,281,121,0,133])
  if(east){
   a('#92baf2',[152,39,168,30,184,29,196,40,187,49,174,51,162,44])
   a('#88b2ed',[93,68,103,57,112,57,129,43,144,46,148,34,157,31,159,24,168,20,183,26,174,44,203,43,220,64,218,73,161,74])
   a('#a3c3f1',[89,74,110,53,134,55,133,49,142,41,150,43,160,53,162,61,175,56,181,47,189,44,194,48,196,55,207,51,217,54,219,63,227,66,226,74])
   a('#dae2f8',[148,38,150,29,156,27,159,22,164,20,173,23,171,26,164,28,167,30,157,32,154,37])
   a('#fff1db',[152,32,156,27,159,22,164,20,169,21,164,25,160,24,159,29])
   a('#dae2f8',[131,54,136,46,140,41,150,43,154,47,145,46,142,51,139,49,136,54])
   a('#dae2f8',[174,60,182,47,187,44,193,46,193,49,188,49,189,53,185,52,183,56])
   a('#dae2f8',[150,48,155,42,162,38,171,39,175,42,167,41,164,44,168,47,163,47,160,54,157,49])
   a('#fff1db',[151,46,157,40,165,38,170,40,163,40,162,42,159,41])
   a('#a4c5f3',[177,62,190,56,200,59,207,56,217,65,204,62,195,63,188,61])
  }else{
   a('#9dc6f8',[172,75,188,66,195,67,197,62,203,59,211,63,218,73])
   a('#dee7fd',[192,67,199,60,204,59,208,62,204,61,202,65,198,64])
  }
  a('#4183c5',[0,69,155,67,176,76,185,75,202,83,219,88,236,84,242,88,255,90,262,101,267,99,287,113,296,134,0,134])
  a('#195b81',[0,52,86,72,105,81,146,73,153,81,178,77,209,92,229,90,251,114,267,109,277,118,290,145,0,152])
  a('#144466',[0,99,86,78,132,97,184,89,247,119,269,135,280,122,298,159,0,164])
  a('#0c3647',[0,124,61,99,153,107,194,124,227,122,252,143,274,143,300,163,0,172])
  // The distant shoulder steps down behind the last trunks.
  for(let i=0;i<74;i++){
   const x=224+i,y=round(96+i*.42+4*sin(i*.22)+2*sin(i*1.93))
   g.fillStyle='#1e6490';g.fillRect(x,y,1,149-y)
   g.fillStyle='#1b5578';g.fillRect(x,y+9+round(6*sin(i*.1)),1,149-y)
  }
  const behind=east?[[100,27,.61],[146,38,.59],[186,61,.65],[218,71,.55],[245,94,.43],[256,80,.52],
   [272,110,.6],[286,103,.37],[295,113,.38],[313,119,.32]]:
   [[52,31,.76],[110,43,.66],[131,54,.53],[178,63,.62],[215,85,.64],[230,92,.49],[245,88,.58],[266,107,.49],[277,116,.44],[290,125,.34]]
  for(const [x,y,w] of behind)cedar(g,x,y,w,2,far,x%2?fir:spruce)
  const trees=east?[[149,72,.64,3,deep,hemlock],[241,89,.66,-4,firGreen,spruce],
   [205,68,.69,-2,green,fir],[181,53,.72,4,deep,spruce],[119,22,.95,-6,green,windswept],
   [82,38,.87,6,firGreen,hemlock],[51,-19,1.25,-6,deep,fir],[12,16,1.17,4,firGreen,windswept]]:
   [[254,112,.53,5,green,spruce],[225,94,.51,2,firGreen,fir],[198,58,.68,-4,green,spruce],
   [153,25,.82,6,deep,hemlock],[111,63,.66,2,deep,spruce],[73,-3,1.03,8,green,fir],
   [26,-26,1.26,-4,deep,spruce],[-2,29,.92,5,deep,hemlock]]
  for(const tree of trees)cedar(g,...tree)
  a('#133951',east?[250,154,275,143,301,150,312,152,320,161,317,164,249,164]:
   [250,149,268,150,284,148,292,151,299,159,299,163,250,164])
  for(const [x,y,w,h] of [[-6,158,46,42],[21,158,57,26],[64,158,36,18],[87,158,46,33],
   [115,160,42,29],[152,157,40,19],[180,158,32,22],[197,158,31,18],[223,160,39,15],[252,161,33,15],[277,160,19,10]]){
   thicket(g,x,y,w,h,false)
  }
  if(east)thicket(g,289,161,26,9,false)
  const light=east?[[-17,166,52,38],[3,159,33,21],[75,151,43,25],[106,163,32,16],[150,161,44,28],[188,162,35,15],[237,160,26,13]]:
   [[22,156,41,33],[50,163,44,29],[72,160,29,15],[115,159,43,24],[143,156,30,14],[199,158,27,14],[220,161,25,14],[265,162,19,11]]
  for(const bush of light)thicket(g,...bush,true)
  const bank=east?[[-7,171,41,13],[18,171,25,18],[37,171,31,10],[58,170,41,14],[89,169,36,11],[118,169,31,19],
   [142,168,24,9],[160,168,44,10],[176,167,24,13],[198,167,36,9],[218,166,29,15],[241,166,27,10],[264,165,19,6],
   [280,164,16,8],[288,164,24,5],[305,164,18,3]]:
   [[-7,171,26,15],[11,171,38,11],[34,170,43,19],[68,169,23,8],[78,169,36,14],[102,169,23,11],
   [117,168,29,8],[134,168,33,14],[162,167,31,6],[181,167,24,12],[196,166,35,9],[221,166,21,13],
   [237,165,31,9],[258,165,20,7],[269,164,17,8],[282,164,19,4]]
  for(const [x,y,w,h] of bank)rocks(g,x,y,w,h,x%5<2)
  for(const [x,y,w] of [[6,171,12],[33,171,18],[72,170,14],[89,169,7],[132,168,12],[177,167,10],[194,167,18],[241,165,11],[257,165,8]])rocks(g,x,y,w,round(w*.33),false)
 }
 // The water level, moonlight and collected items can each require
 // a fresh lake painting. Reuse the two narrow, unchanged banks.
 let banks
 function paint(g){
  const width=328,height=172
  if(!banks){
   banks=document.createElement('canvas')
   banks.width=width*2;banks.height=height
   const c=banks.getContext('2d')
   shore(c,false)
   c.translate(banks.width,0);c.scale(-1,1)
   shore(c,true)
  }
  g.drawImage(banks,0,0,width,height,0,0,width,height)
  g.drawImage(banks,width,0,width,height,1280-width,0,width,height)
 }
 // A breeze travels across the sunward boughs. Move only the ends of
 // the new shoots, leaving the large branches anchored in the painting.
 function sway(g,s,t,night){
  if(s.calm)return
  const daylight=night?0:max(0,min(1,(s.minute-325)/48,(1110-s.minute)/46))
  if(!daylight)return
  g.save();g.resetTransform()
  const sun=daylight*(1-.75*s.rain)
  const wind=1.45+s.rain*.85
  for(const [x,y,side,lit] of tips){
   const phase=t*wind-x*.02+y*.04
   const dy=round((sin(phase)+sin(phase*2.61)*.44)*(1+s.rain))
   g.globalAlpha=sun*(.66+.21*sin(phase+.8))
   g.fillStyle=lit
   g.fillRect(x,y,3*side,2)
   g.fillRect(x+2*side,y-1+round(dy*.5),4*side,2)
   g.fillRect(x+5*side,y-2+dy,3*side,2)
   g.fillStyle='#ffe679'
   g.fillRect(x+7*side,y-3+dy,2*side,1)
  }
  g.restore()
 }
 // Smaller trees on the opposite shore never register moving tips.
 function distant(g,x,base,h,index,back){
  const bend=index%5-2
  const ink=back?far:[green,deep,firGreen][index%3]
  g.save();g.translate(0,base-155)
  cedar(g,x,155-h,Math.min(.78,h/158),bend,ink,[fir,hemlock,spruce,windswept][index%4])
  g.restore()
 }
 return {paint,sway,distant}
})()
