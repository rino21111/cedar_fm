/* The two working ends of the hideaway. The tea notebook and wheel stay
   within TeaLife's interaction and foreground masks. Pots on the shelf,
   the pump lever, clock hands, light sources and embers remain live. */
window.TeaCraft=(()=>{
 'use strict'
 const {sin,cos,round}=Math
 const ink='#281722',shade='#491f20',wood='#94502a',amber='#ce7933',gold='#efa74d',butter='#ffd282',cream='#fff2bb'
 const glaze=['#371f22','#556049','#96954e','#687540','#485137','#352a26']
 const clay=['#3a1a1e','#984323','#f1a446','#ba6728','#85421e','#431d21']
 function wash(g,x,y,w,h,tones){
  const v=g.createLinearGradient(x,y,x+w,y+h)
  tones.forEach((color,i)=>v.addColorStop(i/(tones.length-1),color))
  return v
 }
 // A runner seen obliquely. Draw the weave flat and project each
 // course once. The fringe, banding and flowers share the same taper.
 function runner(g){
  const c=document.createElement('canvas')
  c.width=652;c.height=155
  const f=c.getContext('2d'),{box,line,dot,oval,noise}=SceneRaster.pens(f)
  const pen=SceneRaster.shape(f)
  const wool='#e49645',dyed='#a34327',sky='#517c6a'
  for(const [a,k] of [[0,shade],[3,wool],[5,shade],[7,dyed],[11,shade],[13,wool],[26,shade],[29,dyed],[33,wool],[35,shade],[37,'#17383d']]){
   box(28+a,a,596-a*2,155-a*2,k)
  }
  for(let i=0;i<37;i++){
   const x=38+16*i
   for(const y of [19,135]){
    const p=pen(x,y)
    p(shade,-8,0,-3,-4,3,-4,8,0,3,4,-3,4)
    p(dyed,-4,0,0,-4,4,0,0,4)
    dot(x-1,y,butter,3)
   }
  }
  for(const x of [47,604]){
   for(let y=32;y<=123;y+=15){
    oval(x,y,4,4,shade)
    oval(x,y,3,2,dyed);dot(x-1,y,butter,3)
   }
  }
  for(let y=0;y<155;y+=3){
   for(const s of [-1,1]){
    const x=s<0?28:623,k=x+s*(21+6*noise(x+y))
    line(x,y+2,k,y+2,shade,2)
    line(x,y,k,y+1,wool,2)
    if(y%4)line(x+s*7,y,k-s*3,y+1,butter)
    dot(x+(s<0?-6:1),y,dyed,5)
   }
  }
  // Alternating rows of rust blossoms, linked by little paired leaves.
  for(let j=0;j<2;j++)for(let i=0;i<8;i++){
   const x=92+i*61+j*30,y=58+j*38
   const p=pen(x,y)
   for(const d of [-1,1]){
    const s=pen(x,y,d,1)
    s(sky,16,5,23,6,30,1,26,1,21,2)
    s('#83a06d',17,-6,24,-6,29,-2,23,-2)
    s(amber,27,0,33,-3,37,0,33,3)
    s(dyed,1,-1,8,-10,16,-9,13,-3,7,-1,13,3,16,9,8,10,1,2)
    s(wool,4,0,8,-6,13,-7,10,-3,7,0,12,6,7,5)
   }
   p(wool,0,-13,4,-9,3,-3,0,0,3,3,4,9,0,13,-4,9,-3,3,0,0,-3,-3,-4,-9)
   oval(x,y,5,4,dyed);oval(x,y,3,2,butter)
  }
  for(let y=1;y<155;y+=2){
   const a=round(54-63*y/154),b=round(604+42*y/154)
   dot(30,y,y%4===1?'#49162a41':'#f9b95a13',592)
   g.drawImage(c,0,y-1,652,2,a,545+y,b-a,2)
  }
  // Deep contact under both legs, with a cooler shadow in between.
  const b=SceneRaster.pens(g)
  b.oval(262,623,213,40,'#1b132a66')
  b.oval(238,619,187,25,'#18102078')
  for(const u of [115,346])b.oval(u,662,35,6,'#191022ae')
 }
 function cushion(g,b){
  const {line,dot,oval}=b,p=SceneRaster.shape(g)(358,599)
  oval(439,668,92,16,'#1a0e20b9');oval(418,682,67,8,'#23132590')
  p(ink,-2,61,8,47,48,1,61,-2,153,13,171,20,182,35,180,43,142,86,133,91,119,92,17,79,4,75)
  p('#18333c',0,59,55,5,163,18,179,33,175,43,134,87,123,89,12,75)
  p('#224451',5,62,50,7,62,1,143,13,174,22,166,37,133,76,122,81)
  p(wash(g,400,600,10,75,['#58877b','#35696a','#264859']),2,59,19,39,41,13,57,2,85,6,147,14,168,20,157,32,137,60,130,77,116,76,45,68)
  p('#72a29693',10,51,40,12,54,5,46,18,61,10,79,9,55,14,38,25)
  p('#152e409d',8,60,38,55,55,58,39,60,64,64,122,69,132,64,129,77)
  p('#183641a9',164,23,142,25,127,32,138,31,112,39,145,34)
  p('#2343529b',40,22,55,27,80,28,61,31,37,28)
  for(const x of [24,103])for(const offset of [-6,0,6]){
   const k=x+offset
   p(offset?'#d59848':'#f6ce72',k,62+x*.13,k+5,46+x*.13,k+41,4+x*.13,k+44,4+x*.13,k+8,47+x*.13,k+3,62+x*.13)
   p('#aa652c',k,62+x*.13,k+3,62+x*.13,k+7,74+x*.13,k+4,74+x*.13)
  }
  line(361,659,485,676,ink,2);line(363,658,485,675,'#45636a')
  line(485,676,529,624,ink);line(479,687,485,676,ink)
  for(let i=0;i<8;i++)dot(392+i*8,666+i,'#7f947a',3)
 }
 // Restrained horizontal throwing rings turn with the piece. All bowls,
 // jars and pitchers are seated on a raised foot, with a visible lip.
 function vessel(g,b,x,y,w,h,palette=glaze){
  const {oval,dot,line}=b
  const p=SceneRaster.shape(g)(x,y,w,h)
  const reflection=wash(g,x-w,y,2*w,0,palette)
  oval(x,y+1,w*1.18,h*.095,'#1c0e1dae')
  oval(x,y-1,w*.66,h*.08,ink)
  oval(x,y-3,w*.64,h*.075,wood)
  p(ink,-.91,-.95,.91,-.95,1,-.56,.89,-.26,.56,-.04,-.58,-.04,-.88,-.23,-1,-.53)
  p(reflection,-.86,-.94,.86,-.94,.94,-.56,.8,-.25,.52,-.09,-.53,-.09,-.81,-.26,-.94,-.54)
  oval(x,y-h*.95,w*.96,h*.16,ink)
  oval(x,y-h*.95,w*.91,h*.14,gold)
  oval(x,y-h*.97,w*.84,h*.112,shade)
  oval(x,y-h*.951,w*.73,h*.081,'#694120')
  dot(x-w*.62,y-h*1.05,butter,w*.38)
  line(x-w*.69,y-h*.71,x-w*.63,y-h*.55,'#ffec936a',2)
  dot(x-w*.55,y-h*.65,cream,2)
  p('#ffc76451',-.85,-.43,-.47,-.38,.48,-.38,.85,-.43,.48,-.34,-.47,-.34)
  p('#39192487',-.80,-.32,-.49,-.24,.53,-.24,.83,-.32,.51,-.19,-.45,-.19)
 }
 function notebook(g,b){
  const {dot,line,oval}=b,p=SceneRaster.shape(g)(0,0)
  p('#25142298',177,588,223,527,398,526,359,596,274,591)
  p(ink,181,584,227,516,311,517,318,520,324,518,397,523,362,591,289,586,282,590,271,590,266,586)
  p(wood,185,582,228,518,308,518,318,522,324,520,394,524,360,588,287,584,276,588,266,583)
  // A waxed cotton ribbon drops down from the sewn binding.
  p(shade,273,576,282,579,272,599,271,616,264,611,259,614,262,598)
  p('#b74025',274,578,280,579,271,597,269,613,264,609,260,612,264,597)
  line(265,596,262,606,'#f48a3d')
  for(const [i,c] of ['#7a4425','#e0a555','#ad7337','#ffce76','#bf8947'].entries()){
   const q=SceneRaster.shape(g)(0,5-i)
   q(c,190,575,231,516,300,514,311,516,320,515,391,522,357,582,297,577,278,579,273,580,266,576)
  }
  p(wash(g,225,510,74,44,['#f0bb66','#ffdf91','#ffecac','#e5ae62','#ab6533']),190,574,229,515,285,513,300,514,310,518,275,580,266,575,252,573)
  p(wash(g,284,548,83,46,['#9f5329','#f0bd6e','#ffe49b','#edb762']),276,580,310,518,322,515,340,516,390,522,357,582,304,576,286,576)
  line(276,579,310,518,'#853d1e')
  line(278,577,311,519,'#ffdf85')
  function sprig(x,y,d,flower){
   const tip=x+d*26
   line(x,y,tip,y-39,'#594523',2)
   line(x+1,y,tip+1,y-37,'#809139')
   for(let i=0;i<(flower?3:8);i++){
    const a=i*(flower?9:4)+4,u=x+d*a*.667,v=y-a
    for(const s of [-1,1]){
     const q=SceneRaster.shape(g)(u,v,s*(1-i*.08),flower?1:.42)
     q(s===1?'#64792f':'#515c2c',0,0,6,-5,13,-8,18,-8,13,-3,5,-2)
     q('#a1a33c',3,-2,10,-7,18,-8,8,-5)
    }
   }
   if(flower)for(let j=0;j<6;j++){
    const u=tip+sin(j*1.04)*7,v=y-38+cos(j*1.04)*5
    oval(u,v,4,3,'#aa5023');dot(u-1,v-1,'#ee8726',4)
   }
   if(flower)oval(tip,y-38,4,3,'#e09e28')
  }
  sprig(235,566,.49,true);sprig(242,564,1.31,true)
  sprig(302,565,.78,false);sprig(333,568,.84,false)
  for(const x of [211,294,328]){
   dot(x,569,'#9d5c31',13);dot(x+15,569,'#9d5c31',8)
   dot(x+3,571,'#bc8241',12)
  }
 }
 function desk(g,b){
  const {box,dot,line,oval,noise}=b,p=SceneRaster.shape(g)(0,0)
  for(const x of [96,326]){
   box(x,609,43,56,ink)
   box(x+2,612,31,50,wash(g,x,0,32,0,['#76321c','#a65d29','#88451e','#74341f']))
   box(x+34,612,7,50,shade);box(x+3,620,1,39,amber)
   for(let i=0;i<6;i++)box(x+5+i*4,616+9*noise(i),1,10+25*noise(i+x),'#49162278')
   box(x+2,612,31,18,wash(g,x,613,0,16,['#2a1119d9','#39172900']))
   dot(x+2,661,wood,31)
  }
  p(ink,78,595,123,519,410,520,410,540,378,616,81,616)
  p(shade,378,594,408,523,408,539,378,611)
  line(380,602,408,537,wood,2)
  box(81,594,295,19,wash(g,0,594,0,19,[wood,'#a75123','#6b2f20','#4c211d']))
  for(let j=0;j<4;j++){
   const y=594-j*19,x=80+j*11,end=378+j*8
   p(['#b75e27','#c47230','#b16029','#a95125'][j],x,y,x+11,y-18,end+8,y-18,end,y)
   dot(x,y,gold,end-x)
   for(let i=0;i<10;i++){
    const seed=12*j+i
    dot(x+13+noise(seed)*245,y-3-noise(seed+9)*11,i%2?'#69301d94':'#ffb95685',7+noise(seed+13)*34)
   }
  }
  line(82,594,124,521,butter)
  line(376,594,409,520,gold)
  for(const x of [89,357]){
   for(const u of [x,x+12]){
    box(u,598,7,11,shade);box(u+1,599,5,8,wood)
    dot(u+1,599,amber,5)
   }
  }
  for(let i=0;i<10;i++)dot(122+noise(i)*192,599+noise(15+i)*11,'#5424227a',28)
  oval(190,542,34,7,'#45121bae')
  // The daisy stems terminate inside the little neck.
  vessel(g,b,193,544,22,34)
  oval(193,506,14,4,amber)
  oval(193,505,12,3,ink)
  for(const x of [186,190,195,199])line(x,500,x+1,505,'#687228',2)
  oval(147,574,35,10,'#38141dbf')
  for(const [y,w,k] of [[569,31,ink],[567,29,wood],[565,29,gold],[565,27,shade],[565,22,wood]]){
   oval(148,y,w,9,k)
  }
  vessel(g,b,148,566,24,39)
  dot(136,529,'#d97e26',21);dot(138,529,butter,6)
  notebook(g,b)
 }
 // The firebricks turn away from the light on the near shoulder.
 // Keep the active firing slots, brick arch, iron doors and daisies.
 function bricks(g,b){
  const {line,dot,box,noise}=b,p=SceneRaster.shape(g)(0,0)
  g.save()
  g.clip(new Path2D(`M128 236Q61 248 57 344V449L119 457H221V346H235Q238 253 170 236V242H128Z
   M113 391V348L114 338L119 329L128 321L140 315L153 310H167L180 315L192 321L201 329L206 338L207 348V391L193 383V388H128V383Z
   M131 414H191V444H131Z M170 459L173 444L192 439L194 448L211 445L217 458Z`),'evenodd')
  box(55,236,183,221,'#421e1c')
  const course=[238,249,264,278,293,308,323,338,353,368,383,397,411,426,442,457]
  const pigment=['#b45c2b','#c77936','#a35127','#b4602b','#c86a2b']
  for(let n=0;n<course.length-1;n++){
   const y=course[n],h=course[n+1]-y
   function corner(v,j){
    const u=sin(j*.224)
    const r=91*Math.sqrt(1-(Math.max(0,337-v)/104)**2)
    return [147+u*r,v-u*u*10]
   }
   for(let i=-7;i<=7;i++){
    const k=i-(n%2)*.5
    if(k<-7||k>=7)continue
    const a=corner(y,k),c=corner(y,k+1),d=corner(y+h,k+1),e=corner(y+h,k)
    const seed=23*n+i
    p(pigment[round(noise(seed)*4)],a[0]+2,a[1]+1,c[0]-1,c[1]+1,...d,e[0]+1,e[1])
    line(a[0]+2,a[1]+1,c[0]-1,c[1]+1,'#f9a84d')
    line(e[0]+2,e[1]-2,d[0]-1,d[1]-2,'#69232281')
    if(i%3&&i>-5&&i<5)dot(a[0]+4,a[1]+2,'#ffd98d',4+3*noise(seed))
    if(noise(seed+12)<.28){
     dot(a[0]+4,a[1]+5,'#702b2080',3)
     dot(a[0]+3,a[1]+6,'#ffb7598f',2)
    }
   }
  }
  box(55,238,183,222,wash(g,55,0,183,0,['#150e20a6','#4727366a','#88402019','#ff963530','#51241d64']))
  box(55,236,183,222,wash(g,0,236,0,222,['#6425199c','#ffc3582e','#3b122437','#0d102455']))
  g.restore()
 }
 function workshop(g,b){
  const {line,box,oval,dot}=b,p=SceneRaster.shape(g)(0,0)
  const metal='#523238'
  bricks(g,b)
  // Long ribs and pointed trimming tools in the stoneware crock.
  vessel(g,b,56,459,34,60)
  for(const [x,y,w] of [[21,339,3],[34,315,4],[51,304,4],[64,302,5],[79,317,3],[91,344,4]]){
   const k=54+round((x-55)*.39)
   line(k,403,x,y,ink,w+1);line(k+1,402,x+1,y,wood,w-1)
   line(k+1,401,x+1,y+2,gold)
   if(w>3){
    oval(x+2,y,w-1,w+2,shade);oval(x+2,y,w-2,w+1,amber)
    dot(x+1,y-w+1,butter,2)
   }
  }
  oval(56,399,24,5,shade)
  p(wash(g,33,0,51,0,[shade,wood,'#b36128',wood,shade]),32,389,41,392,72,392,79,388,77,398,84,407,74,413,55,416,33,410,35,400)
  p('#e397429c',43,398,57,398,54,402,48,402,41,411)
  line(33,389,41,391,gold);line(41,391,71,391,gold);line(71,391,79,389,amber)
  dot(42,393,butter,8);dot(43,397,amber,16)
  // A folded rim and a dark iron bail on the reclaim bucket.
  p(ink,245,395,298,395,294,451,289,457,254,457,248,454)
  p(wash(g,246,0,50,0,[shade,'#995328','#b6753e','#9c642e','#51241d']),247,396,296,396,292,450,287,455,255,455,250,452)
  for(const y of [417,444]){
   box(247,y,48,5,shade);box(248,y+1,46,3,metal)
   dot(249,y+1,amber,39);dot(257,y+1,butter,12)
  }
  oval(271,395,26,6,shade);oval(271,395,24,5,amber);oval(271,394,23,4,shade)
  dot(254,398,gold,17)
  line(247,413,257,427,ink,2);line(257,427,282,428,ink,2);line(282,428,294,415,ink,2)
  box(264,426,13,5,shade);dot(265,426,gold,10)
  // The worn top of the bench. A wedging board holds a lump of raw
  // clay, its cut face turned towards the lamp.
  p(ink,236,337,465,337,465,347,229,347)
  p(wash(g,0,338,0,8,['#7a3b20','#a55b2a']),236,338,464,338,464,346,230,346)
  for(const [x,y,w] of [[317,340,8],[398,341,9],[404,344,17],[447,340,13],[442,343,19],[236,341,7]]){
   dot(x,y,'#d9853a7a',w);dot(x+3,y+1,'#4d202370',w-3)
  }
  p(ink,317,340,329,331,395,331,399,335,399,341,391,346,317,346)
  p('#b9743a',319,339,330,332,394,332,397,335,389,339)
  p('#8a4c27',319,340,389,340,389,345,319,345)
  p('#6f3823',390,340,398,336,398,340,390,345)
  dot(319,339,butter,69);dot(327,335,'#dc9a52',26);dot(333,333,'#96562c',21);dot(340,337,'#96562c',18)
  dot(324,343,'#6f3823',29);dot(359,342,'#a9622f',22)
  p(ink,358,336,358,327,361,320,367,314,378,311,386,315,392,322,393,331,390,337,363,338)
  p('#8d6140',360,335,360,327,363,321,368,316,378,313,385,317,390,323,391,331,388,335,364,336)
  p('#c4945f',361,327,364,321,369,316,378,313,385,317,389,323,389,326,381,325,374,330,366,327)
  p('#e3b981',366,320,370,317,378,314,383,317,378,320,374,325,368,324)
  p('#a8794c',375,331,382,326,389,327,387,332,379,335)
  dot(371,317,'#fbdca4',7);dot(368,322,'#fbdca4',4);dot(366,331,'#6c4531',8);dot(383,322,'#a8794c',4);dot(379,329,'#d3a46b',6)
  // Bisque cups and a pot of brushes behind the player's fired work.
  vessel(g,b,293,340,24,31,clay)
  vessel(g,b,264,345,21,24,clay)
  line(286,343,350,320,shade,5);line(287,343,349,320,amber,3)
  line(290,342,348,321,butter)
  vessel(g,b,424,345,17,32,clay)
  for(const [i,x] of [401,414,426,438,447].entries()){
   const y=[281,286,291,278,290][i]
   line(x,y,415+4*i,313,shade,4)
   line(x+1,y,416+4*i,313,i%2?amber:gold,2)
   if(i%2===0){
    oval(x,y,3,5,'#78411e')
    oval(x+1,y-1,2,4,i?butter:'#f0d19b')
    box(x,y+2,3,5,metal);dot(x,y+2,cream,2)
   }
  }
  // Rebind the taller manuals. Leave the Half a Cup cover showing.
  for(const [x,y,w,k] of [[239,188,14,'#4a5034'],[253,190,15,wood],[268,181,13,'#a45a29'],[281,187,16,'#555734']]){
   box(x,y,w,239-y,ink);box(x+1,y+1,w-2,237-y,k)
   box(x+2,y+2,2,234-y,'#ffbc5b56')
   for(const j of [y+3,y+10,228,232])dot(x+2,j,gold,w-4)
   box(x+2,y+14,w-4,11,shade)
   for(const j of [y+16,y+19,y+22])dot(x+3,j,j%2?amber:butter,w-7)
  }
  // The last manual, one leaning on it, and four laid flat. A copy of
  // Half a Cup stands in front once it has been found.
  box(297,187,13,52,ink);box(298,188,11,50,wood);box(300,189,2,48,'#ffbc5b56')
  for(const y of [190,197,226,233])dot(300,y,gold,8)
  box(300,202,8,9,shade);dot(301,204,butter,5);dot(301,207,amber,5)
  p(ink,309,194,317,190,325,190,340,235,333,239,324,239)
  p('#3c4229',318,191,324,191,338,234,333,237)
  p('#555734',310,195,317,191,332,236,325,238)
  line(317,192,332,236,'#8d8246')
  for(const [x,y] of [[312,199],[314,204],[321,226],[323,231]])line(x,y,x+7,y-3,gold)
  p(shade,315,209,322,206,325,216,318,219)
  for(const [x,y,w,h,k,e] of [[340,215,42,6,'#a45a29',amber],[343,221,37,6,'#4a5034','#8d8246'],[339,227,44,6,wood,gold],[338,233,46,6,'#3c4229','#7d8246']]){
   box(x,y,w,h,ink);box(x+1,y+1,w-2,h-2,k);dot(x+1,y+1,e,w-2)
   box(x+5,y+1,2,h-2,gold);box(x+w-10,y+1,2,h-2,gold)
   dot(x+12,y+3,shade,13)
  }
 }
 function apron(g,b){
  const {line,box,oval,dot}=b,p=SceneRaster.shape(g)(0,0)
  // Waxed canvas hangs from a turned peg. A welted pocket keeps the
  // little boxwood modelling knife on the potter's left.
  oval(638,180,10,11,shade);oval(637,177,9,8,wood)
  oval(636,176,6,5,amber);dot(634,173,butter,6)
  for(const s of [-1,1]){
   const x=638+14*s
   line(636,184,x-2,243,shade,6)
   line(637,184,x-1,243,amber,3)
   line(637,184,x-1,243,gold)
  }
  p(ink,621,242,630,242,633,248,646,248,649,242,657,242,663,276,678,312,673,328,680,357,667,405,645,412,608,407,602,379,607,336,600,319,616,276)
  p(wash(g,604,0,70,0,['#6a2e19','#ab561d','#dc8832','#bf6324','#864522']),623,244,629,244,632,250,647,250,649,244,656,244,662,277,676,312,671,328,676,357,665,404,644,409,610,405,605,379,609,336,603,319,619,275)
  p('#71321da8',624,250,632,255,647,255,654,250,649,260,635,264,628,262)
  p('#a04a213c',646,261,650,260,642,275,637,306,636,282)
  p('#60251dc4',623,267,625,291,619,312,621,324,614,353,617,401,608,396,614,338,609,319,619,302)
  p('#76321cb9',654,255,651,288,661,313,660,333,662,342,654,394,666,370,665,336,671,311,661,298)
  for(const [x,y,w,h] of [[623,318,5,8],[631,307,4,3],[650,294,5,9],[640,314,7,5],[635,318,4,6],[635,294,2,3],[651,310,2,3]]){
   p('#ffce7682',x-w,y-h*.7,x+2,y-h,x+w,y,x+w-1,y+2,x-w*.5,y+h,x-w*.3,y+2,x-w,y)
   dot(x-w-1,y-3,'#ffdd89',w)
   dot(x+w,y+3,'#ffcc67',2)
  }
  p(shade,606,321,634,327,671,321,674,329,636,334,606,329)
  line(607,323,635,329,amber,3);line(635,329,669,324,amber,3)
  line(607,323,635,329,gold);line(635,329,669,324,gold)
  line(657,315,647,348,ink,6);line(658,315,648,348,'#e89541',3)
  oval(659,315,4,6,wood);oval(658,314,3,5,gold)
  p('#793220',618,334,657,335,655,375,637,379,619,374)
  p('#ae551e',620,335,655,336,652,373,639,376,621,373)
  line(620,335,653,336,gold,2)
  line(622,371,650,373,amber)
  p('#71351c',628,357,638,353,647,354,645,363,638,366,631,365)
  p('#efb455',630,357,646,355,644,358,635,360,639,365,632,363)
  for(let i=0;i<8;i++){
   dot(621+i*4,339,gold,2)
   box(623,342+4*i,1,2,gold)
   box(650,342+4*i,1,2,gold)
  }
  line(611,402,646,406,amber);line(646,406,663,401,gold)
 }
 function teaBar(g,b){
  const {box,dot,line,oval}=b,shape=SceneRaster.shape(g)
  const iron=['#271724','#5c4340','#997053','#614339','#3c2a2b','#231827']
  const bronze=['#371c21','#744322','#d88b37','#a45c22','#613921','#311820']
  // Brass sockets seat the green enamel shades. The filament lights up
  // at the lower lip in TeaLife, at the real centers of the two shades.
  for(const x of [1648,1907]){
   const p=shape(x,180)
   box(x-8,82,16,7,ink);box(x-6,83,12,4,wood);dot(x-4,84,gold,8)
   box(x-3,85,6,50,ink);box(x-1,88,2,46,'#9c7743')
   box(x-8,128,17,16,ink);box(x-7,129,15,14,wash(g,x-7,0,15,0,bronze))
   for(const y of [128,139]){
    box(x-9,y,19,4,shade)
    dot(x-7,y,gold,15);dot(x-4,y,cream,4)
   }
   p(ink,-36,-1,-32,-15,-24,-27,-11,-36,12,-36,24,-27,32,-16,36,-1)
   p(wash(g,x-34,0,68,0,['#332a21','#697047','#987f41','#596138','#464d2f','#2a251e']),-34,-2,-30,-15,-22,-26,-11,-35,11,-35,22,-26,30,-15,34,-2)
   p('#c1ad58',-30,-13,-23,-26,-12,-33,-7,-34,-19,-26)
   p('#ffea9580',-22,-11,-17,-21,-13,-23,-16,-16)
   line(x-21,153,x-11,146,butter)
   dot(x-16,160,cream,3);dot(x+6,169,wood,5);dot(x+9,167,amber,3)
   oval(x,179,36,5,ink);oval(x,178,35,4,'#bc7930')
   oval(x,180,34,3,'#372426');dot(x-20,175,butter,24)
  }
  // The lid and band carry the colour of the dry blend inside.
  for(const [i,x] of [1731,1780,1829].entries()){
   const c=[glaze,['#3b1421','#934123','#c6612f','#8e271b','#74261e','#351622'],['#271728','#275574','#428fa0','#266081','#19314a','#141a30']][i]
   const paint=wash(g,x-20,0,40,0,c)
   box(x-21,217,42,31,ink);box(x-19,217,38,30,paint)
   oval(x,218,21,7,ink);oval(x,217,19,6,paint)
   oval(x,211,18,6,shade);oval(x,210,17,5,wash(g,x-17,0,34,0,bronze))
   box(x-2,200,5,8,shade);oval(x,201,4,3,shade);oval(x,200,2,2,gold)
   dot(x-1,199,cream,2);dot(x-10,207,butter,8);dot(x-16,214,'#55271c',33)
   for(const y of [220,244]){
    dot(x-19,y,'#492622',38);dot(x-18,y+1,amber,36);dot(x-12,y+1,butter,14)
   }
   box(x-14,224,2,16,'#ffe5a662')
   if(i===0){
    shape(x,232)(butter,-8,6,-9,2,-5,-4,3,-6,8,-8,7,0,4,4,-3,6)
    line(x-8,239,x+4,230,'#735226')
   }else if(i===1){
    for(let u=0;u<5;u++)oval(x+5*sin(u*1.257),233-5*cos(u*1.257),3,3,butter)
    oval(x,233,3,3,'#844025');dot(x-1,232,gold,3)
   }else{
    oval(x,233,7,7,butter);oval(x+3,231,6,6,'#214761')
    dot(x+6,228,cream,5);box(x+8,226,1,5,cream)
   }
  }
  function lid(x,y,w,tone){
   oval(x,y,w,6,ink)
   oval(x,y-2,w-1,6,wash(g,x-w,0,w*2,0,tone))
   dot(x-w+4,y-2,'#ffda7a8a',w)
   oval(x,y-10,5,5,shade);oval(x-1,y-11,3,3,amber);dot(x-2,y-12,cream,3)
  }
  // A bent iron bail rests in two brass pivots. Keep the mouth of the
  // short spout at (1626,287), where the hot plume starts.
  const kettle=shape(1662,309)
  for(const side of [-1,1]){
   const p=shape(1662,309,side)
   p(ink,0,-51,14,-50,25,-42,31,-31,31,-21,23,-7,17,-5,16,-11,24,-21,25,-30,19,-40,9,-45,0,-45)
   p('#856143',0,-49,11,-48,21,-42,28,-31,28,-21,20,-10,25,-21,26,-31,18,-41,10,-46,0,-46)
   line(1662+side*8,261,1662+side*16,264,gold)
  }
  kettle(ink,-23,8,-41,-21,-39,-26,-31,-25,-15,-11)
  kettle('#655147',-24,2,-39,-21,-35,-23,-19,-9)
  line(1625,286,1639,299,'#bb9060',2)
  oval(1626,286,5,3,ink);dot(1623,284,gold,5)
  oval(1662,326,32,5,ink);oval(1662,326,28,4,'#8e4520')
  kettle(ink,-16,-16,18,-16,28,-6,32,5,28,15,20,18,-21,18,-29,14,-31,2,-26,-8)
  kettle(wash(g,1633,0,59,0,iron),-17,-15,18,-15,26,-6,30,5,26,14,19,16,-20,16,-27,13,-29,2,-24,-7)
  kettle('#37222b87',-26,1,-16,7,8,9,22,2,28,-1,28,9,21,15,-21,15,-26,10)
  kettle('#ffc8807f',-21,-4,-15,-10,-4,-10,-10,-7)
  dot(1646,302,butter,5);dot(1649,304,gold,2)
  for(const x of [1641,1683]){
   oval(x,297,4,4,ink);oval(x,297,3,3,'#885433');dot(x-2,295,gold,3)
  }
  lid(1662,293,20,iron)
  // A second handle leaves a finger-width opening in the small teapot.
  const pot=shape(1774,316)
  pot(ink,18,-18,26,-25,34,-25,41,-20,43,-11,40,-3,27,6,22,3,34,-6,37,-13,33,-19,29,-19,22,-12)
  pot('#bf772a',20,-18,27,-23,34,-23,39,-20,41,-11,38,-4,28,4,25,3,36,-5,39,-13,34,-21,28,-21,22,-14)
  dot(1801,293,butter,7)
  pot(shade,-22,10,-31,2,-37,-14,-40,-18,-37,-21,-30,-20,-19,-10)
  pot('#b56023',-23,5,-29,0,-35,-14,-38,-18,-33,-19,-21,-9)
  line(1739,297,1753,311,gold,2)
  vessel(g,b,1774,339,28,37,clay)
  lid(1774,298,21,bronze)
  vessel(g,b,1728,339,15,22,clay);vessel(g,b,1821,339,14,18,clay)
 }
 // A broad leaf is two folded planes. Fan the heart-shaped leaves out
 // from the same neck where the fern is watered in TeaLife.wetLeaves.
 function plants(g,b){
  const {line,dot,oval}=b,pen=SceneRaster.shape(g)
  function leaf(x,y,w,h,light){
   const p=pen(x,y,w,h)
   p('#20281f',0,0,.13,-.23,.39,-.26,.69,-.06,.92,.39,1,1,.65,.61,.32,.58,-.03,.37,-.12,.09)
   p(light?'#748523':'#405326',.03,.03,.18,-.17,.42,-.21,.67,-.01,.88,.43,.96,.88,.59,.51,.27,.49,0,.31,-.07,.1)
   p(light?'#b9bd2f':'#6b8328',0,.15,.09,-.12,.38,-.18,.58,-.06,.73,.16,.87,.48,.64,.22,.37,.08,.13,.06)
   p(light?'#eadb54':'#8e9c32',.02,.08,.22,-.16,.39,-.17,.24,-.08,.19,.09)
   p('#263d2a9f',.13,.06,.37,.05,.62,.19,.87,.54,.99,.97,.79,.53,.53,.2)
   p('#2237276b',.39,.12,.48,.32,.44,.46,.54,.46,.57,.28)
   if(light)dot(x+.23*w,y-.12*h,butter,3)
  }
  // The planter sits slightly forward of the brass cupboard hinge.
  for(const [x,y,w,h] of [[2104,469,34,54],[2047,336,26,37],[1651,248,23,22]]){
   vessel(g,b,x,y,w,h)
   const v=y-h-1,r=w/32
   oval(x,v,w*.78,4,shade)
   if(x!==1651){
    line(x,v,x-6,v-64,'#3c4a22',4)
    leaf(x-5,v-65,-36,16,true)
    leaf(x-6,v-64,34,23,false)
    leaf(x+2,v-53,22,-17,true)
   }
   for(const [i,[u,k,a,c]] of [
    [0,-46,-35,16],[-4,-42,24,20],[-4,-35,-53,11],[7,-39,43,14],
    [-2,-23,-43,23],[8,-25,41,25],[-10,-45,-48,20],[13,-45,39,21],[-3,-31,16,24],[-8,-22,-15,22]
   ].entries()){
    const j=x+round(u*r),l=v+round(k*r)
    line(x+u*.3,v,j,l,'#324023',3)
    line(x+u*.3,v,j,l,'#6c761f')
    leaf(j,l,a*r,c*r,i%3===0||i===5||i===7)
   }
  }
 }
 // Two strips of heart-shaped ivy frame the room. Follow the stem and
 // leave gaps, so the timber reads between overlapping leaf clusters.
 function ivy(g,b){
  const {line,dot,noise}=b,pen=SceneRaster.shape(g)
  function shoot(x,y,len,lean){
   let u=x,v=y
   for(let j=0;j<len;j++){
    const seed=x+j*17,t=j/len
    const a=round(x+t*lean+sin(j*1.2)*4)
    const h=round(11+(1-t)*6+6*noise(seed))
    const n=v+round(.57*h)
    if(j){line(u,v,a,n,'#21271e',3);line(u+1,v,a+1,n,'#777722')}
    for(const side of [-1,1]){
     if(j>len*.4&&noise(seed+side)<.36)continue
     const width=round(h*(.46+noise(seed+51*side)*.46))
     const l=pen(a,n,side*width,h)
     const light=noise(seed+side*73)>.66
     l('#1f241b',0,.15,.12,-.08,.48,-.12,.74,.02,.98,.46,1,1,.29,.67,-.07,.42,-.09,.23)
     l(light?'#8f9f22':'#4b6226',.04,.16,.15,-.02,.49,-.05,.72,.08,.94,.51,.95,.88,.31,.62,-.01,.38)
     l(light?'#c7c93c':'#838c24',.08,.18,.17,0,.46,-.04,.68,.1,.88,.43,.42,.17)
     l('#33422282',.19,.18,.43,.24,.84,.66,.43,.46)
     if(light)dot(a+side*width*.39,n,butter,2)
    }
    u=a;v=n
   }
  }
  for(const [x,y,h,d] of [
   [12,33,9,7],[87,42,11,9],[34,63,14,3],[71,69,9,-5],
   [21,43,5,17],[53,54,5,5],[85,47,3,-12],
   [194,79,7,5],[240,74,11,-16],[216,75,4,-12],[257,77,3,-6],
   [440,110,4,11],[454,123,13,6],[1844,125,8,30],
   [2134,23,12,5],[2110,39,19,7],[2126,51,5,0]
  ])shoot(x,y,h,d)
 }
 // Each frond grows from the lip of the shelf pot. The lower fronds
 // cross the shelf edge and cast a little shadow on the tea tins.
 function maidenhair(g,b){
  const {line,dot,oval}=b
  vessel(g,b,1771,177,26,31)
  vessel(g,b,1704,177,15,16,clay)
  for(const [dx,dy,bow,lit] of [
   [-64,-36,34,0],[72,-38,29,0],[-31,-54,16,0],[32,-62,12,1],
   [-82,-1,44,1],[80,-4,36,0],[61,31,41,1],
   [-47,25,39,1],[35,38,33,1],[-8,48,26,0]
  ]){
   let x=1770,y=147
   const steps=round(Math.hypot(dx,dy)*.18+5)
   for(let j=0;j<=steps;j++){
    const t=j/steps
    const a=round(1770+dx*t),v=round(147+dy*t-bow*4*t*(1-t))
    line(x,y,a,v,'#363e1b',3)
    line(x,y,a,v,lit?'#d0be3d':'#8f8b26')
    if(j>1){
     const angle=Math.atan2(v-y,a-x)
     const r=2+sin(t*3.14)*8
     for(const side of [-1,1]){
      const u=a+cos(angle+side*1.08)*r,k=v+sin(angle+side*1.08)*r
      line(a+1,v+1,u,k,'#29401e',3)
      line(a,v,u,k,lit?'#929a24':'#4c6624',2)
      line(a,v,u,k,lit?'#c6c531':'#7c8323')
      if(lit&&j%3===1)dot(u,k,'#f0d652',2)
     }
    }
    x=a;y=v
   }
   oval(x,y,1,2,'#738923')
  }
 }
 // Scalloped oxide bands on the larger pots, a tiny sprig on the cup.
 function slip(g,b){
  const {line,oval,dot}=b,shape=SceneRaster.shape(g)
  for(const [x,y,w,h] of [[56,433,34,60],[2104,446,34,54],[2047,319,26,36],[193,529,22,34]]){
   for(let j=-2;j<=2;j++){
    const k=round(x+j*w*.33),v=round(y-j*j*h*.016)
    const p=shape(k,v,w/34,h/54)
    p('#874221',-6,0,0,-6,6,0,0,6)
    p('#c87932',-4,0,0,-4,4,0,0,4)
    dot(k-1,v-1,butter,2)
    dot(k-2,v-8,gold,4)
   }
  }
  const p=shape(148,547)
  p('#d4cc74',-6,3,-5,-3,-1,-5,8,-7,6,-1,1,3,-3,4)
  line(142,552,152,543,'#48572e')
  dot(151,542,cream,4)
  dot(135,555,'#c9bb64',26)
  for(const x of [1763,1774,1785]){
   oval(x,317,4,3,'#833520')
   oval(x,316,3,2,'#f2b04a')
   dot(x,316,'#a84422')
  }
 }
 function fittings(g,b){
  const {dot,oval,box,line}=b,p=SceneRaster.shape(g)(0,0)
  // An enamel lantern with a removable oil reservoir. Its wick and
  // chimney line up with the lit and unlit overlays at (292,139).
  for(const [y,w] of [[101,11],[112,14],[156,14],[164,18]]){
   oval(292,y,w,4,ink)
   oval(292,y-1,w-1,3,wash(g,292-w,0,w*2,0,[shade,wood,gold,'#966733',shade]))
   dot(286,y-3,butter,9)
  }
  for(const s of [-1,1]){
   const a=292+s*17
   line(a,115,a+s*4,149,ink,3)
   line(a+1,115,a+s*4+1,149,'#a87335')
   line(292+s*8,116,292-s*14,147,'#a474408a')
  }
  // Three splayed legs, braced below the stool seat.
  for(const [a,k] of [[442,441],[453,471],[424,408]]){
   const y=a===442?447:465
   line(a,398,k,y,ink,8)
   line(a+1,398,k+1,y-1,wood,6)
   line(a+2,401,k+2,y-3,amber,2)
  }
  for(const [x,y,u,v] of [[416,449,439,436],[439,436,469,449],[416,449,469,449]]){
   line(x,y,u,v,ink,6);line(x+1,y+1,u+1,v+1,wood,4)
   line(x+2,y+1,u+2,v+1,amber)
  }
  oval(444,398,32,10,shade);oval(444,395,32,9,wood)
  oval(444,391,32,8,'#75331c');oval(444,390,30,7,'#cc7935')
  dot(424,387,butter,19);dot(446,392,'#8c4121',21);dot(433,395,gold,16)
  for(const x of [426,441,461])dot(x,390,shade,4)
  // Hard-wearing straps connect the wheel spindle to the treadle frame.
  for(const [a,k] of [[322,314],[374,381]]){
   p(ink,a,396,a+13,396,k+13,456,k,456)
   p('#56512e',a+2,396,a+11,396,k+11,454,k+2,454)
   line(a+2,402,k+2,451,'#a68a47',2)
   for(const y of [404,442]){
    const x=y===404?a:k
    oval(x+7,y,3,3,shade);dot(x+6,y-1,gold,3)
   }
  }
  box(342,398,24,20,ink);box(344,398,20,20,wash(g,344,0,20,0,['#392326','#886044','#38282b']))
  oval(354,418,18,6,ink);oval(354,417,16,4,'#684431')
  dot(341,416,'#b88141',11)
  // The pump rod passes through an iron collar. Keep the moving arm
  // and the space beneath the spout clear of these stationary highlights.
  const iron=wash(g,1911,0,27,0,['#251820','#7e5939','#4a302a','#382826','#1f1320'])
  box(1911,266,27,25,iron)
  box(1914,297,21,29,iron)
  box(1917,266,2,10,'#eeb16888');box(1918,301,1,12,'#eeb16888')
  box(1923,306,1,14,'#7f6544')
  for(const [y,w] of [[262,30],[295,29],[327,31]]){
   const x=1924-w/2
   box(x,y-3,w,7,ink);box(x+1,y-2,w-2,4,iron)
   dot(x+2,y-2,'#89542f',w-4);dot(x+5,y-2,gold,6)
  }
  p(ink,1880,295,1881,287,1886,281,1893,279,1913,277,1918,294,1896,294,1894,299,1880,299)
  p(wash(g,0,281,0,12,['#56362b','#925f3c','#583830','#301d26']),1882,295,1883,288,1888,282,1911,279,1913,292,1894,293,1892,297,1883,297)
  line(1888,282,1907,280,amber);line(1883,289,1887,283,'#c88b51')
  box(1879,294,17,5,ink);dot(1880,295,'#ad7046',14);dot(1883,295,gold,4)
  for(const x of [1907,1912]){
   line(x,278,x+2,293,ink,3)
   line(x+1,278,x+3,292,'#94613c')
  }
 }
 // The small inset splashback carries the original pump and its grain.
 // This is the same surface TeaLife restores when lifting the handle.
 function splashback(g,b){
  const {box,dot,oval}=b
  const art=Discover.art('teastudio')
  if(!art)return
  const scale=art.width/2160
  box(1868,216,149,117,ink)
  g.drawImage(art,1872*scale,220*scale,141*scale,111*scale,1872,220,141,111)
  // Boards from the far side close the gap where an old plant hung in.
  for(const [x,y,w,h,u,v] of [[1872,226,20,54,1993,228],[1872,232,20,14,1993,282],[1874,246,10,9,2003,296]]){
   g.drawImage(art,x*scale,y*scale,w*scale,h*scale,u,v,w,h)
  }
  box(1872,220,141,111,'#42222241')
  for(const x of [1869,2013]){
   box(x,218,3,113,wood);box(x,219,1,110,amber)
  }
  box(1866,213,153,10,ink);box(1867,214,151,7,wood)
  dot(1868,214,amber,149);dot(1914,214,gold,47)
  dot(1868,220,shade,149)
  for(const x of [1872,2013]){
   oval(x,217,2,2,ink)
   dot(x-1,216,gold,2)
  }
 }
 function collection(g,b){
  const {line,dot,box,oval}=b,p=SceneRaster.shape(g)(0,0)
  // The shed antler rests on two low feet beside a split geode.
  for(const x of [335,364]){
   box(x,151,7,14,shade);dot(x,152,amber,6);dot(x,163,gold,7)
  }
  p(shade,318,159,334,154,325,144,326,138,338,150,344,150,343,128,350,133,355,147,368,139,367,131,355,115,356,110,371,124,381,122,385,102,389,108,388,119,402,108,405,114,382,135,364,151,382,161,376,164,349,157,321,166)
  p('#ba6a30',320,159,337,155,326,142,338,152,346,152,345,132,352,149,365,145,371,137,369,129,356,112,373,126,383,122,386,105,387,122,403,111,396,121,380,133,360,151,381,162,352,155,322,164)
  p('#ffe39a',321,159,337,155,350,152,368,145,354,153,337,157)
  line(346,137,349,149,butter)
  line(360,117,371,127,butter);line(373,127,387,123,gold)
  line(387,123,401,114,butter)
  p('#321a20',392,154,408,139,431,131,445,139,450,157,438,165,397,165)
  p('#906040',394,154,409,140,431,132,443,141,447,156,435,163,398,163)
  p('#d09661',394,154,408,141,427,136,419,143,407,146)
  p('#5c4539',407,160,412,149,430,138,441,144,444,155,431,159)
  p('#dba16b',413,150,430,138,437,142,427,146,424,157,418,153)
  dot(419,148,butter,5);dot(438,153,gold,4)
  // A little listening shelf, with the field glasses beside the sleeve.
  for(const x of [399,418]){
   oval(x,208,8,4,ink);box(x-7,208,15,28,'#28212a')
   box(x-5,208,11,27,wash(g,x-5,0,11,0,['#453337','#836651','#3e2b2c','#241821']))
   for(const y of [214,233]){
    box(x-8,y,17,5,ink);dot(x-6,y+1,'#a16d45',12)
   }
   dot(x-3,207,butter,5)
  }
  box(405,216,7,8,ink);dot(406,217,'#87512b',5)
 }
 function paint(g){
  g.save()
  g.imageSmoothingEnabled=false
  const b=SceneRaster.pens(g)
  splashback(g,b)
  collection(g,b)
  teaBar(g,b)
  plants(g,b)
  maidenhair(g,b)
  ivy(g,b)
  workshop(g,b)
  apron(g,b)
  runner(g)
  desk(g,b)
  cushion(g,b)
  slip(g,b)
  fittings(g,b)
  g.restore()
 }
 return {paint}
})()
