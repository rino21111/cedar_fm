/* The coffee corner is drawn on each original kitchen plate before
   sharpening. Keep the same sun, counter edge and window line at night. */
window.BrewStation=(()=>{
 'use strict'
 // The plate cache keys on this function. Suppress the painted pieces
 // only where a fitted ceramic will take their place in the live pass.
 const variations=Array.from({length:8},(_,i)=>art=>plate(art,i&1,i&2,i&4))
 function select(s){
  const away=s?.discover&&Mementos.kitchenCup(s)!=='white'
  const dish=!!s&&!!window.Ceramics?.fitted?.(s,'dog')
  const cone=!!s&&!!window.Ceramics?.fitted?.(s,'dripper')
  return variations[(away?1:0)+(dish?2:0)+(cone?4:0)]
 }
 function plate(art,clear,ownDish,ownCone){
  const c=document.createElement('canvas'),g=c.getContext('2d')
  c.width=art.naturalWidth;c.height=art.naturalHeight;g.drawImage(art,0,0)
  SpringPortrait.nook(g,art,ownDish)
  SpringPortrait.mount(g,art,Scene.art('spring-portrait'))
  const night=art.key==='kitchen-night'
  function sample(x,y,w,h,X,W){g.drawImage(art,x,y,w,h,X,y,W,h)}
  sample(653,201,54,47,559,95)
  sample(537,248,25,31,562,93)
  sample(537,279,19,29,555,99)
  // Rebuild the counter on the source grid. The cupboard edge and the
  // shadow under the toaster stay put when a cup changes or leaves.
  if(clear){
   g.drawImage(art,650,254,42,7,650,262,42,7)
   sample(681,269,1,7,650,42)
   sample(537,276,17,31,650,42)
   const shadow=g.createLinearGradient(666,0,692,0)
   shadow.addColorStop(0,'#42171100');shadow.addColorStop(.72,'#330f1638');shadow.addColorStop(1,'#330f160f')
   g.fillStyle=shadow;g.fillRect(666,276,26,27)
  }
  g.scale(c.width/960,c.height/540)
  const ink=night?'#1e111c':'#401a12'
  const hot=night?'#ffae44':'#fff1ab',light=night?'#ffd990':'#fff9dd'
  function line(points,fill,stroke,w=.95){
   g.beginPath()
   if(typeof points==='string'){
    const p=new Path2D(points)
    if(fill){g.fillStyle=fill;g.fill(p)}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke(p)}
    return
   }
   g.moveTo(points[0],points[1])
   for(let i=2;i<points.length;i+=2)g.lineTo(points[i],points[i+1])
   if(fill){g.fillStyle=fill;g.fill()}
   if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke()}
  }
  function oval(x,y,w,h,color,stroke,lw=.85){
   g.fillStyle=color;g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fill()
   if(stroke){g.strokeStyle=stroke;g.lineWidth=lw;g.stroke()}
  }
  function sheen(x,w,...cols){
   const a=g.createLinearGradient(x,0,x+w,0)
   cols.forEach((k,i)=>a.addColorStop(i/(cols.length-1),k))
   return a
  }
  g.lineJoin='round';g.lineCap='round'
  line([338,129,338,158],null,'#44171670',1)
  line([364,129,364,158],null,'#2c0e1161',.8)
  for(const [x,y,w] of [[340,162,9],[321,171,13],[356,172,14]]){
   oval(x+1.4,y-1,w+4,3.5,'#5d261f42')
   oval(x,y,w,2.5,'#3d14177d');oval(x,y,w*.8,1.85,'#35121ea5')
  }
  const brass=sheen(334,11,'#5d2414','#ffc96f','#ac5526','#d7904a','#6b3424','#3c1920')
  const coal=sheen(334,11,'#20171f','#766062','#393039','#1c1421','#3d2523')
  // Knurled hand mill and folding crank, placed against the backsplash.
  line('M334 141 H345 V161 Q340 164 334 161 Z',brass,ink)
  line('M334 143 H345 V155 Q339 156 334 155 Z',coal,ink)
  for(let x=335;x<345;x+=1.45)line([x,147,x,154],null,'#efb97250',.47)
  oval(339.5,141,5.6,1.4,coal,ink)
  line([334,146,345,146],null,hot,.63)
  line([339.5,141,339.5,138,330,136],null,ink,1.65)
  line([339.5,137.6,330,135.5],null,light,.61)
  oval(329.7,135.5,2.5,1.9,'#924325',ink)
  line([328.8,134.6,330,134.4],null,hot,.75)
  // Copper, with the stove reflected in the ribs and a black loop handle.
  const copper=sheen(311,21,'#683023','#ca6023',light,'#db722e','#974021','#6f2618','#df8431')
  line('M327 151 C340 143 341 150 336 157 L330 166',null,ink,3.2)
  line('M330 150 Q342 144 335 158',null,'#90625a',.75)
  line('M315 166 C303 165 311 153 301 154 Q303 151 306 153 C311 156 308 161 315 162Z','#b25527',ink)
  line('M302 153.5 C311 151 306 163 314 163',null,hot,.85)
  line('M315 151 Q312 158 311 165 V169 Q321 173 331 169 V165 L328 151Z',copper,ink,1.2)
  for(const [x,y,w] of [[314,156,15],[312.5,161,17.3],[311.7,166,18.9]]){
   line('M'+x+' '+y+'q'+w/2+' 3 '+w+' 0',null,'#521920bd',1.2)
   line('M'+x+' '+(y-.9)+'q'+w/2+' 3 '+w+' 0',null,'#ffce74c7',.63)
  }
  oval(321.5,151,7.1,1.8,copper,ink)
  line([316,150.6,318,150],null,light,1.1)
  oval(321.2,148.6,2.55,2.3,'#251621',ink)
  line([320.2,147.4,321.6,147.1],null,'#b78057')
  // The same left-handled glass server and fluted red dripper as the close-up.
  const glass=sheen(346,20,'#543037','#e48549','#ffe49b','#a27153','#733922','#d6a579','#512426')
  line('M350 155 Q336 151 342 162 Q345 165 348 165',null,ink,2.8)
  line('M342 157 Q341 153 347 155',null,'#97634b',.84)
  line('M350 152 H362 L366 165 Q367 172 362 172 H350 Q344 172 346 165Z',glass,ink,1.15)
  oval(356,169,9,2.7,'#5d161484')
  line([350,159,348,166,348.7,168],null,light,1.18)
  line([362,160,364,166],null,'#ffe89baf',.9)
  line([349,170,354,171,362,170.8],null,hot,.82)
  oval(356,153,8,2,ink,ink)
  if(!ownCone){
   const glaze=sheen(344,24,'#5b1415','#ee3e0f','#ff9344','#da270e','#831426','#55111a')
   line('M366 137 C378 134 374 146 362 147',null,ink,3.8)
   line('M366 137 C378 134 374 146 362 147',null,'#ed4717',2.2)
   line('M368 136.5 Q371 136 372 137.4',null,hot,.84)
   oval(356,151.3,10,1.96,glaze,ink)
   line([343.6,136,351,150,356,151,361,150,368.4,136],glaze,ink,1.1)
   for(let j=-2;j<=2;j++){
    const x=356+j*4.45
    line([x,138,x-j,143,354+j*2,148.4],null,'#761515a6')
    line([x+.9,139,x+.85-j,143,355+j*2,148],null,'#ff9f457a',.84)
   }
   oval(356,136,12.6,2.7,'#e94619',ink,1.12)
   oval(356,136,10.8,1.58,'#731615')
   line([345,135.8,349,134.8,354,134.3],null,light,.89)
   line([349,140,350,143],null,light,1.1)
  }
  if(night){
   const warmth=sheen(300,78,'#260c373c','#792a1425','#7416160e')
   g.fillStyle=warmth;g.fillRect(303,132,71,41)
  }
  return c
 }
 // Match the little brass sight glass on the hand mill, and the two
 // rings of green glaze on the white mug, at room scale.
 function details(g,s,night,q){
  const {box,dot,oval}=SceneRaster.pens(g)
  g.save();g.scale(.75,.75)
  if(night)g.globalAlpha*=.71
  box(453,195,6,9,'#220e1890')
  box(454,196,4,7,'#995135')
  box(454,196,1,6,'#d59953')
  dot(454,196,'#ffcd7c',4)
  box(455,197,2,5,'#2f2024')
  const level=q?Math.round(q.ground*(1-q.load)*5):0
  if(level>0)box(455,202-level,2,level,'#a1552a')
  dot(455,197,'#ffe6a4')
  if(Mementos.kitchenCup(s)==='white'){
   for(const y of [212,224]){
    dot(503,y-1,'#435648',3);dot(506,y,'#3e6052',11);dot(517,y-1,'#4d513d',3)
    dot(506,y,'#86a28b',2)
   }
   oval(514,218,3,3,'#bb4f26')
   for(let i=0;i<5;i++)dot(509-i,216+i,'#41695e',1+2*i)
   dot(509,216,'#fff2c1')
   dot(508,217,'#ffefb7',2)
   for(let i=0;i<4;i++)dot(515-i,217+i,'#335250',1+2*i)
   dot(515,217,'#ffdf81')
   dot(507,222,'#4a7567',8)
  }
  g.restore()
 }
 function fill(g,s,night){
  const q=s.discover.pourOver,refined=s.kitchenArt==='refined'
  if(refined)details(g,s,night,q)
  const rim=window.Ceramics?.home?.(g,s,'dripper',356,154.5,27,24,{angle:.23})
  if(!q&&s.coffee!=='ready')return false
  g.save()
  const {oval,dot}=SceneRaster.pens(g)
  if(refined&&!rim&&q&&['rinse','empty','load','level','pour','drain'].includes(q.phase)){
   // Folded paper standing just above the red rim.
   const paper=night?'#d6995c':'#f1daac'
   g.save();g.scale(.75,.75)
   for(let y=176;y<181;y++)dot(461+(y>178),y,paper,29-2*(y>178))
   oval(475,181,13,1,paper);oval(475,176,14,2,night?'#efb578':'#fff2cd')
   oval(475,176,12,1,night?'#976444':'#b98557')
   g.restore()
  }else if(rim){
   g.translate(rim.x,rim.y);g.scale(rim.rx/11,1);g.translate(-356,-136)
  }
  if((rim||!refined)&&q&&['rinse','empty','load','level','pour','drain'].includes(q.phase)){
   g.beginPath();g.moveTo(345,135.8);g.lineTo(346,132);g.quadraticCurveTo(355,129,366,131.85)
   g.lineTo(367,135.8);g.quadraticCurveTo(356,139,345,135.8)
   g.fillStyle=night?'#d6995c':'#f1daac';g.fill()
   g.beginPath();g.ellipse(356,132,9.2,1.5,0,0,Math.PI*2)
   g.fillStyle=night?'#976444':'#b98557';g.fill()
  }
  const water=refined&&(q?.phase==='rinse'||q?.phase==='empty')
  if(refined&&['level','pour','drain'].includes(q?.phase)){
   g.save();g.scale(.75,.75)
   oval(475,176,11,1,'#4e2418')
   for(let i=0;i<7;i++)dot(466+i*3,176+i%2,'#bb753c')
   g.restore()
  }
  g.restore()
  const fraction=water?Math.min(1,q.water/220):s.coffee==='ready'?1:Math.min(1,(q?.brewed||0)/220)
  if(fraction<=0)return false
  if(refined){
   // One row of pixels at a time, inside the server KitchenCounter draws.
   const top=227-Math.round(15*fraction)
   g.save();g.scale(.75,.75)
   for(let y=top;y<228;y++){
    const a=Math.min(12,7+Math.round((y-206)*.32))
    dot(475-a,y,water?'#60959fa8':'#3a110fe6',2*a+1)
    if(y===top)dot(475-a,y,water?'#cfe0cf':'#8a3a12',2*a+1)
    if(y>top+1&&y<224)dot(475-a+1,y,'#ffd18699',2)
   }
   g.restore()
   return s.calm?false:rim||true
  }
  const y=170-11*fraction,w=8.7-2*fraction
  g.fillStyle=water?'#60959f91':'#3a110fdb';g.beginPath();g.moveTo(356-w,y)
  g.lineTo(347.5,168);g.quadraticCurveTo(355,173,364.6,168);g.lineTo(356+w,y);g.fill()
  g.beginPath();g.ellipse(356,y,w,1.5,0,0,Math.PI*2)
  g.fillStyle=water?'#bacebe':'#762505';g.fill()
  g.fillStyle='#ffd186';g.fillRect(349.5,y,2.5,.85)
  return s.calm?false:rim||true
 }
 function apples(s){
  const dish=s.discover.fruitDish
  const capacity=window.PotteryHome?.at(s,'fruit')?.apples??3
  return dish&&dish.day===s.day?Math.min(capacity,dish.count):capacity
 }
 function dog(g,s,night,level,t,slop,duration=2.4){
  if(!window.Ceramics?.fitted?.(s,'dog'))return false
  const {x,y}=House.bowl
  g.save()
  const base=y+15
  g.beginPath();g.ellipse(x,base-3,20,5,0,0,Math.PI*2)
  g.fillStyle='#28112080';g.fill()
  const bowl=window.PotteryHome?.at(s,'dog')
  if(bowl&&bowl.spill>.12){
   // A narrow foot rocks away from the pup's nose. Keep one edge on
   // the floor as the water goes over the low side of the rim.
   const age=duration-slop
   const leak=s.bowlLeak&&s.bowlLeak>s.elapsed
   if((slop>0||leak)&&!s.calm){
    const spread=leak?Math.min(1,(s.elapsed+11-s.bowlLeak)/3):Math.min(1,age*4)
    g.save();g.globalAlpha*=leak?1:Math.min(1,slop*.95)
    const {oval,dot}=SceneRaster.pens(g)
    oval(x-16,base-2,spread*13,spread*2.6,night?'#41446c91':'#698c978f')
    if(spread>.5){
     dot(x-22,base-3,night?'#a7a3b9':'#ffefbf',4)
     dot(x-27,base-1,night?'#87869b':'#bfced2',2)
    }
    g.restore()
    if(age>=0&&age<.85&&!bowl.leak){
     g.translate(x-8,base)
     g.rotate(-bowl.spill*.46*Math.sin(age*14)*Math.exp(-age*4))
     g.translate(8-x,-base)
    }
   }
   if(slop>0&&!bowl.leak)level*=1-bowl.spill*Math.min(1,age*3)
  }
  const rim=Ceramics.home(g,s,'dog',x,base,37.5,23,{
   angle:.34,level,color:night?'#475a77':'#80a5b6'
  })
  if(level>.48){
   g.beginPath();g.ellipse(rim.x,rim.y,rim.rx,rim.ry,0,0,Math.PI*2);g.clip()
   g.fillStyle=night?'#abb5c0':'#fffce5'
   const u=rim.y+rim.ry*(1-level)*2
   g.fillRect(x-7,u,3,.75)
   g.fillRect(x+3+(s.calm?0:Math.round(Math.sin(t*2))),u-1.5,4,.75)
   g.fillRect(x-8,u-.75,1,.75)
  }
  g.restore()
  return true
 }
 function fruit(g,s,night,inHand=false){
  if(!window.Ceramics?.fitted?.(s,'fruit'))return
  g.save()
  g.beginPath();g.ellipse(676,171,18,3.3,0,0,Math.PI*2)
  g.fillStyle='#41202577';g.fill()
  const rim=Ceramics.home(g,s,'fruit',675,173,33,22,{angle:.27})
  g.translate(rim.x,rim.y)
  // Cut against the inner lip. The back row is warm in the afternoon sun.
  g.beginPath();g.ellipse(0,0,rim.rx,rim.ry,0,0,Math.PI)
  g.lineTo(-23,0);g.lineTo(-23,-24);g.lineTo(23,-24);g.lineTo(23,0);g.closePath();g.clip()
  // A lone apple can rest on the mouth of a narrow bowl.
  const n=apples(s)-Number(inHand),w=n===1?1:Math.max(.8,Math.min(1,rim.rx/13.5))
  g.scale(w,w)
  function apple(x,y,shaded){
   g.save();g.translate(x,y)
   const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
   const dark=night?'#361821':'#5c2014'
   box(-5,-2,11,6,dark);box(-4,-4,9,9,dark);box(-3,-5,7,11,dark)
   box(-4,-2,9,5,shaded?'#7d2113':'#ba3217');box(-3,-4,7,8,shaded?'#b92b13':'#df4117')
   box(-3,-4,4,5,shaded?'#f14c17':'#ff672a');box(-4,-2,4,3,shaded?'#ff7124':'#ff6022')
   box(-3,-3,2,1.5,'#ffe2a2');box(-1,-6,1,3,dark)
   box(0,-7,4,2,'#35471f');box(1,-7,2,1,'#88a030')
   if(night){box(-5,-2,11,6,'#52142744');box(-3,-5,7,3,'#52142744')}
   g.restore()
  }
  if(n>3){
   // A broad deep bowl holds another layer behind the front row.
   g.scale(.86,.86)
   if(n===5)apple(-5,-12,true)
   apple(7,-10,true)
  }
  if(n===1)apple(0,-Math.max(1,5-rim.rx),false)
  else if(n>1)apple(-6,-1,false)
  if(n>1)apple(5,-2,true)
  if(n>2)apple(0,-7,false)
  g.restore()
 }
 window.Discover?.add?.({items(s,A){
  if(s.room==='kitchen'&&window.Ceramics?.fitted?.(s,'fruit')&&apples(s))
   A('fruit','Take an apple',657,138,36,38,642,263,'right')
 }})
 return {select,fill,dog,fruit,apples}
})()
