/* Intake 4, on the same grid as the sill. All the fixed castings live
   on the room plate. The four stems, water columns, dial hand and
   motor shaft take their positions from the working organ in passage. */
window.IntakeFinish=(()=>{
 'use strict'
 const {round,sin,cos,PI,abs,sqrt}=Math
 const ink='#201925',deep='#2d2730',oxide='#77412b',brass='#d58a39',sun='#ffd279',pale='#fff2b4'
 const stems=[869,959,1045,1129]
 const iron=['#18202a','#794936','#8e8a65','#4b6960','#375554','#284448','#24343b','#292633','#a66333','#161722']
 const bronze=[ink,'#9b5224','#e69335','#ffcc5e','#ac5723','#69301d','#4a2520','#a75b28','#dfa351',ink]
 const tube=[ink,'#743123','#c45e2b','#f4953d','#ab4726','#6e2d23','#582627','#783020','#ca6834',ink]

 function tools(g){
  const {box:r,line:l,oval:o,noise}=SceneRaster.pens(g)
  function label(x,y,text,c){
   g.save();g.fillStyle=c;g.textBaseline='middle';g.textAlign='center'
   PanelType.draw(g,text,x,y,10)
   g.restore()
  }
  function screw(x,y,small=false){
   if(small){
    r(x-2,y-2,5,6,ink);r(x-2,y-2,4,4,oxide)
    r(x-2,y-2,3,1,sun);r(x-2,y-1,1,2,brass)
    return
   }
   o(x,y+1,5,5,ink);o(x,y,4,4,'#995124');o(x-1,y-1,3,3,brass)
   r(x-3,y-2,2,2,sun);r(x-2,y-3,3,1,pale);l(x-2,y+2,x+2,y-2,'#592525')
  }
  return {r,l,o,noise,label,screw}
 }
 function paint(g,sunny=true){
  const {r,l,o,noise,label,screw}=tools(g)
  const shape=SceneRaster.shape(g),p=shape(0,0)
  function glow(x,y,rad,c){
   const h=g.createRadialGradient(x,y,0,x,y,rad)
   h.addColorStop(0,c);h.addColorStop(1,'#ff8c2500')
   r(x-rad,y-rad,rad*2,rad*2,h)
  }
  // Flat forged lip, two levels of bevel. Leave the middle cool.
  function casting(x,y,w,h,face='#335557'){
   r(x-2,y+2,w+5,h-4,ink);r(x+2,y-2,w-4,h+4,ink)
   r(x,y,w,h,'#573127');r(x+1,y+1,w-2,h-5,'#866039')
   r(x+3,y+3,w-6,h-8,face)
   r(x,y+2,1,h-6,'#d58747');r(x+3,y,w-6,1,brass)
   r(x+1,y+1,w/3,1,sun);r(x+w-4,y+3,2,h-6,'#1e3034')
   r(x+3,y+h-5,w-6,1,'#23333a');r(x+2,y+h-2,w-4,1,'#976332')
   for(let j=0;j<w/17;j++){
    const i=x+9+round(noise(j+x)*(w-18)),k=y+h-3
    r(i,k-1,2,2,oxide);r(i+1,k-4,2,3,'#aa552bb3')
   }
  }
  // Rolled plates on the roof, then a gusset at each pair of struts.
  function frame(){
   for(const [x,y,w,h] of [[222,0,39,475],[493,0,35,461],[758,0,35,453],[1246,0,35,322]]){
    casting(x,y,w,h,'#38434a')
    r(x+6,y,2,h-6,'#76513a');r(x+w-8,y,3,h-6,'#283137')
    casting(x-1,y+h-24,w+2,24,'#2f4147')
    casting(x-4,y+h-1,w+8,9,'#493533')
    for(const u of [x+8,x+w-8])screw(u,y+h-11)
    for(let j=0;j<12;j++){
     r(x+5+noise(j+x)*14,y+noise(j+4)*h,1,5+noise(x-j)*12,'#e27b3240')
    }
   }
   // A broad edge of reflected skylight on the window reveals.
   if(sunny){
    p('#e99e4b55',226,247,246,228,246,268,226,284)
    p('#f7c86955',235,302,255,280,255,290,235,315)
   }
   r(257,291,2,102,'#e59949')
   r(494,232,2,74,'#d7984b')
   for(const x of [240,510,775,1264]){
    const y=x===240?111:x===1264?42:125
    for(const dir of [-1,1]){
     if(x===1264&&dir===1)continue
     const b=shape(x,y,dir,1)
     g.save();g.beginPath();g.rect(0,24,1280,173);g.clip()
     b(ink,10,-4,10,11,23,8,125,-112,107,-121)
     b('#915333',13,1,23,4,126,-117,107,-117)
     b('#354147',17,-2,24,1,122,-115,112,-115)
     l(x+dir*24,y-1,x+dir*119,y-113,'#be7436',2)
     screw(x+dir*39,y-24,true)
     g.restore()
    }
    casting(x-17,y-10,34,23)
    for(const xx of [x-10,x+10])for(const yy of [y-4,y+6])screw(xx,yy,true)
   }
   casting(-4,21,1276,34,'#343d44')
   r(0,26,1262,2,'#1a2833');r(0,46,1258,2,'#7f4a30')
   for(let i=0;i<60;i++){
    const x=65+round(noise(i)*1140)
    r(x,24+noise(i+49)*22,3+noise(i+36)*18,1,'#96502b88')
    if(i%2===0)r(x,47,7,2,'#bb672ea6')
   }
   for(const x of [240,510,775,1264]){
    casting(x-22,19,44,37)
    for(const xx of [x-13,x+13])for(const yy of [28,46])screw(xx,yy)
   }
   if(sunny)for(const x of [224,276,295,334,411,580,612]){
    const w=round(noise(x)*36)+7
    g.globalCompositeOperation='color-dodge'
    p('#8c7a5c',x,49,x+26,24,x+26+w,24,x+w,49)
    g.globalCompositeOperation='source-over'
    r(x,47,w,2,'#ffb049c5');r(x+26,24,w,1,'#ffee9dab')
   }
  }
  // Draw the same cylindrical section horizontally and vertically.
  function run(x,y,len,w,colors,horizontal=false){
   for(let j=0;j<colors.length;j++){
    const off=w*(j/colors.length-.5),d=w/colors.length
    if(horizontal)r(x,y+off,len,d,colors[j])
    else r(x+off,y,d,len,colors[j])
   }
  }
  function band(x,y,w,h,colors=bronze,horizontal=false){
   const stripe=(i,j,a,b,c)=>horizontal?r(x+j,y+i,a,b,c):r(x+i,y+j,b,a,c)
   stripe(-w/2,-h/2,h+3,w,ink)
   if(horizontal)run(x-h/2+2,y,h-4,w,colors,true)
   else run(x,y-h/2+2,h-4,w,colors)
   stripe(-w/2+2,-h/2+1,1,w-4,brass)
   stripe(-w/2+4,-h/2+1,1,w*.33,sun)
   stripe(-w/2+2,h/2-2,1,w-4,'#89502f')
   if(w>=40)for(const i of [-w*.34,0,w*.34]){
    if(horizontal)screw(x,y+i,true)
    else screw(x+i,y,true)
   }
  }
  function casing(x,y,k){
   for(const [d,c] of [[0,ink],[2,'#74432a'],[4,'#e9ad51'],[5,'#916032'],[7,'#67725d'],[8,'#315054'],[13,'#3e6060'],[14,'#293b42']]){
    o(x,y,k-d,k-d,c)
   }
   for(let i=0;i<10;i++){
    const a=i*PI/5
    screw(x+round(sin(a)*(k-10)),y-round(cos(a)*(k-10)),true)
   }
  }
  function riser(x,y,rad){
   // A sweep cut from concentric stepped arcs. Both tangencies
   // share a highlight with the straight run on that side.
   const cx=x+rad,cy=y+rad
   const shades=[ink,oxide,'#af5729','#e07a31','#f89939','#bd5726','#8f3824','#642520','#532022','#713024','#ad5a33',ink]
   const w=42
   if(rad){
    run(cx,y,1280-cx,w,shades,true)
    band(1268,y,51,16,bronze,true)
    for(let j=0;j<rad+w/2;j++){
     let last=0
     for(let k=shades.length-1;k>=0;k--){
      const reach=rad+w/2-k*w/shades.length
      const step=round(sqrt(Math.max(0,reach*reach-j*j)))
      if(step>last)r(cx-step,cy-j-1,step-last,1,shades[k])
      last=step
     }
    }
    // A sliver of cold reflected daylight inside the warm bend.
    for(let i=0;i<34;i++){
     const a=i*.046
     const u=cx-round((rad+7)*cos(a)),v=cy-round((rad+7)*sin(a))
     r(u,v,2,2,i>=12&&i<21?pale:'#ffbf54')
     if(i>9&&i<25)r(u-2,v-2,2,2,'#fff0af')
     if(i>21)r(u+5,v+7,1,3,'#ffad5f')
    }
    r(cx,y-7,17,2,sun)
    band(cx+9,y,51,16,bronze,true)
    r(cx+30,y-7,37,1,'#ffe9ae')
    r(1170,y-9,56,2,'#ff9641')
    r(1202,y-8,26,1,'#ffcc75')
    r(1180,y+8,64,1,'#ae632d')
   }else{
    // C and D join the lower manifold with compression tees.
    band(x-24,y,50,11,bronze,true)
    band(x+24,y,50,11,bronze,true)
   }
   r(x+6,cy+10,25,322-cy,'#140e214d')
   run(x,cy,334-cy,w,shades)
   r(x-7,cy,2,23,sun)
   r(x-13,cy+6,1,30,'#ffd775')
   r(x+14,cy+12,1,66,'#f19254')
   r(x-8,180,3,105,'#ee8336');r(x-7,192,1,52,sun)
   r(x+12,210,1,73,'#f5a24b')
   for(let i=0;i<5;i++){
    const yy=cy+32+noise(i+x+2)*(247-cy)
    r(x-8,yy,3,5+noise(i+x)*10,'#ffce64')
    r(x-7,yy,1,4,pale)
    if(i%2===0)r(x-13,yy+4,1,9,'#ffc15a')
   }
   // Broken reflections of the window bars in the polished sides.
   for(const yy of [180,225,271]){
    l(x-16,yy+6,x+3,yy,'#ffb85170',2)
    l(x-15,yy+9,x-9,yy+7,'#ffda7b7d')
   }
   for(let j=0;j<9;j++){
    const yy=round(152+noise(j+x)*135)
    r(x+5+noise(yy)*6,yy,1,5+noise(x+yy)*14,'#441d2582')
   }
   if(!rad){
    casing(x,y,22);screw(x,y)
    r(x+2,y-18,6,2,sun)
   }
  }
  function header(){
   // Conduits and a narrow return line run behind the four risers.
   for(const [x,y,w] of [[554,217,189],[517,349,226],[536,379,232],[807,278,285],[1090,233,97],[1187,170,47],[768,194,100]]){
    run(x,y,w,10,tube,true)
    for(let i=x+13;i<x+w-6;i+=58)band(i,y,16,8,bronze,true)
   }
   for(const [x,y,b] of [[517,349,462],[535,379,462],[563,350,462],[768,194,380],[807,278,408],[911,129,363],[1090,233,354],[1187,170,316],[1234,129,170]]){
    run(x,y,b-y,12,tube)
    for(let i=y+6;i<b-4;i+=53)band(x,i,17,9)
    o(x,y,7,7,ink);o(x,y,5,5,oxide);r(x-4,y-4,6,2,sun)
   }
   // A low drain cock spills into the gap between the stone footings.
   run(807,406,13,10,tube,true);run(817,404,17,10,tube)
   band(817,420,13,7)
   for(const [x,y] of [[807,406],[768,379],[743,349],[554,217],[1187,233],[1234,170]]){
    o(x,y,10,10,ink);o(x,y,8,8,'#ad6332')
    screw(x,y)
   }
  }
  function gauge(){
   casting(582,183,142,278,'#3b6059')
   casting(590,191,126,262,'#34504b')
   p('#5c7660',594,196,711,196,711,236,594,274)
   p('#465e50',594,274,711,236,711,294,594,330)
   for(const x of [586,720])for(let y=195;y<450;y+=50)screw(x,y,true)
   for(const x of [601,705])for(const y of [203,322])screw(x,y)
   r(596,333,114,2,'#213334')
   r(597,335,112,1,'#87613d')
   casting(604,344,98,17,'#313835')
   label(653,353,'INTAKE  NO. 4',sun)
   for(const x of [596,696])casting(x,448,19,11)
   casting(616,370,74,83)
   casing(653,411,47)
   casing(653,411,29)
   o(653,411,12,12,ink);o(653,410,11,11,'#bb6e32')
   o(652,409,8,8,'#7d3920');screw(652,409)
   for(const x of [602,704])band(x,411,24,14,bronze,true)
   // Two rings of turned brass seat an ivory dial. A band of
   // reflected window light stays just inside the raised glass.
   o(656,272,64,64,'#2017239c')
   for(const [off,d,c] of [[0,63,ink],[0,61,oxide],[-1,60,'#eeb953'],[0,58,'#a75826'],[1,57,'#f7a13a'],[0,54,'#663127'],[0,52,'#412322'],[0,51,'#d89549'],[2,49,'#f6bf6d'],[4,47,'#ffdc8d']]){
    o(653,268+off,d,d,c)
   }
   for(let i=-37;i<=37;i++){
    const x=653+i,y=268-round(sqrt(60**2-i*i))
    r(x,y,1,2,abs(i)>24?sun:pale)
   }
   p('#ffefa7a8',606,260,639,225,654,225,606,276)
   p('#fff3baad',607,281,661,225,666,225,609,286)
   for(let j=0;j<=40;j++){
    const a=(j-20)*PI/28,b=j%5===0?39:44
    l(653+sin(a)*b,268-cos(a)*b,653+sin(a)*48,268-cos(a)*48,
     j>=35?'#bc3920':'#78402a',j%5===0?2:1)
    if(j%10===0)label(653+sin(a)*33,268-cos(a)*33,j/5,'#844022')
   }
   label(653,254,'HEAD','#a6562b')
   label(653,289,'m','#7c4428')
   r(643,300,20,1,'#b57339')
   band(653,326,20,13);run(653,332,13,12,bronze)
  }
  function regulator(){
   // A small feeder on one side and an open sight glass on the
   // other. The two hard white edges belong to the glass, not the water.
   for(const x of [554,743]){
    run(x,215,164,13,bronze)
    for(const y of [217,231,349,379])band(x,y,20,10)
   }
   o(554,295,20,32,ink);o(554,295,18,30,'#a55d2c')
   run(554,277,38,39,iron)
   r(542,280,24,32,ink)
   r(544,280,20,32,'#264042')
   r(544,290,20,22,'#175158');r(546,290,12,22,'#246b6e')
   r(544,289,20,2,'#63afa1');r(546,280,2,30,'#b7dbac')
   r(559,281,2,27,'#76a58d')
   for(const y of [277,315])band(554,y,44,9)
   run(743,244,79,32,bronze)
   r(735,248,17,71,ink)
   r(738,248,12,71,'#253238')
   for(const y of [247,320])band(743,y,35,15)
  }
  function lamp(){
   run(653,51,74,9,tube)
   run(595,84,109,7,bronze,true)
   run(595,85,17,7,tube);run(704,85,98,7,tube)
   run(510,103,89,7,bronze,true)
   band(510,103,14,10,bronze,true)
   for(const y of [73,84,107])band(653,y,16,10)
   glow(654,149,136,'#ff8d1c9c')
   o(654,144,25,34,'#481f22')
   o(654,144,22,31,'#db6e17')
   o(654,145,20,27,'#ffbf21')
   o(654,146,16,22,'#ffed73')
   o(654,147,10,14,'#ffffd7')
   o(654,127,23,15,ink);o(654,127,21,13,'#76331a')
   p('#b85320',635,125,640,117,647,115,661,115,667,119,672,125)
   p('#f29336',639,122,644,117,654,116,647,123)
   r(644,118,5,2,sun)
   band(654,129,56,8,bronze)
   for(const x of [635,647,660,672]){
    const y=x===635||x===672?162:170
    r(x,132,3,y-132,'#71331c')
    r(x,133,1,y-133,'#b15f21')
   }
   for(const y of [144,158]){
    r(632,y,44,3,'#753118');r(633,y,42,1,'#bd6b16')
   }
   band(654,175,14,7,bronze)
   glow(654,146,53,'#ffdc643b')
  }
  function motor(){
   // A barrel, with the flywheel running inside its split guard.
   casting(1166,426,91,60,'#4d4843')
   r(1171,433,79,6,'#362c31')
   for(let j=0;j<3;j++){
    r(1190+22*j,435,2,43,'#30292c');r(1192+22*j,435,1,43,'#a17a51')
   }
   casting(1165,411,88,16)
   run(1180,355,82,84,iron,true)
   for(let j=0;j<8;j++){
    r(1220,329+j*8,43,6,'#201d25')
    r(1220,329+j*8,42,1,'#d08d43')
   }
   band(1261,355,84,9,iron,true)
   casing(1183,377,72)
   casing(1190,387,54)
   o(1190,387,36,36,'#1d1824')
   o(1190,387,33,33,'#703525')
   o(1190,387,32,32,'#bb6e36')
   o(1190,387,30,30,'#492c29')
   o(1190,386,29,29,'#191822')
   r(1228,404,7,17,deep)
   casting(1229,381,44,17)
   for(const x of [1236,1264])screw(x,389,true)
   for(const x of [1222,1235])r(x,419,2,32,ink)
  }
  function valves(){
   riser(stems[0],128,35)
   riser(stems[1],72,37)
   riser(stems[2],128,0)
   riser(stems[3],128,0)
   // Hanger straps terminate on the flange of the tie beam.
   for(const x of [1087,1222]){
    band(x,72,47,10,iron,true)
    casting(x-7,29,14,24)
    screw(x,39)
   }
   for(const [j,x] of stems.entries()){
    for(const y of [172,216,303,324])band(x,y,53,14,y===324?iron:bronze)
    run(x,330,129,56,iron)
    r(x-14,389,3,43,'#78a59c')
    r(x+17,376,1,47,'#bf7446')
    band(x,425,61,8,iron)
    band(x,448,69,20,iron)
    band(x,458,79,6,iron)
    for(const u of [x-25,x+25]){
     r(u-3,431,7,7,ink);r(u-2,432,5,4,brass)
     r(u-2,432,3,1,sun)
    }
    // The stem sits proud of the pipe towards the operator.
    run(x-46,361,j===3?68:95,40,iron,true)
    band(x-39,361,49,10,iron,true)
    casing(x,361,36)
    o(x,364,33,33,ink);o(x,361,32,32,'#721521')
    o(x,359,31,31,'#dc361c');o(x,359,29,29,'#fc5723')
    o(x,360,27,27,'#a7211b');o(x,362,26,26,'#571624')
    o(x,361,24,24,'#253137')
    for(let i=-27;i<=26;i++){
     const y=360-round(sqrt(30*30-i*i))
     r(x+i,y-1,1,2,i>=-19&&i<=-6?'#fff8b3':'#ff9451')
     if(i>-18&&i<6)r(x+i,721-y-4,1,2,'#ff8144')
    }
    o(x,361,21,21,'#53372c')
    o(x,361,18,18,'#17252d')
    // Enamel identification letters match the sequence in the cabinet.
    const u=x-13
    r(u,397,27,19,ink);r(u+1,398,25,16,brass);r(u+2,399,23,14,'#39262a')
    label(x,406,'ABCD'[j],pale)
    for(const k of [u+4,u+21])r(k,405,2,2,sun)
   }
  }
  function footing(x,w){
   r(x,460,w,30,ink);r(x+2,462,w-4,25,'#79614d')
   r(x+1,465,w-2,20,'#524647');r(x+2,463,w-4,2,'#c58553')
   r(x+1,463,w-2,1,'#edbd74')
   for(let i=2;i<w;i+=85){
    r(x+i,461,3,26,deep)
    r(x+i+3,465,1,14,'#99694d')
    r(x+i+6,465,24,2,'#916749')
    if(i+68<w)p('#3e393f',x+i+46,485,x+i+50,480,x+i+57,480,x+i+59,475,x+i+62,475,x+i+68,485)
   }
   for(let j=0;j<16;j++){
    const u=x+3+noise(x+j)*(w-20)
    r(u,469+noise(j)*12,3+noise(j*7)*12,2,j%2?'#423639':'#736054')
    if(j%4===0)r(u,463,12,1,sun)
   }
  }
  frame()
  header()
  motor()
  valves()
  gauge()
  regulator()
  lamp()
  footing(502,307);footing(823,349)
 }
 // The gold index turns the same quarter-turn as in the West Gates
 // close-up. The red paint wears through at the upper contact edge.
 function motion(g,pressure,angle,turns,levels,target){
  const {r,l,o,screw}=tools(g)
  function spokes(x,y,count,angle,len,shade,base,light){
   for(let j=0;j<count;j++){
    const a=angle+j*2*PI/count
    const u=round(x+sin(a)*len),v=round(y-cos(a)*len)
    l(x-3,y-2,u-3,v-2,ink,7)
    l(x-2,y-1,u-2,v-1,shade,5)
    l(x-2,y-2,u-2,v-2,base,4)
    l(x-1,y-2,u-1,v-2,light,1)
   }
  }
  // The red witness pin follows the sequencer shaft even when it coasts.
  spokes(1190,387,8,angle,26,'#684027','#a9773f','#f9d389')
  const u=1190+round(sin(angle)*24),v=387-round(cos(angle)*24)
  o(u,v,3,3,'#832128');o(u,v-1,2,2,'#ff6936');r(u-1,v-2,2,1,pale)
  o(1190,387,14,14,ink);o(1190,386,12,12,'#dfaa53')
  o(1190,387,10,10,'#334a49');screw(1190,387)
  for(let j=0;j<4;j++){
   const x=stems[j],y=361,a=turns[j]
   spokes(x,y,6,a,24,'#941b1d','#d5361c','#ffac4e')
   o(x,y,10,10,ink);o(x,y-1,9,9,'#e29943')
   o(x,y,7,7,'#793222');screw(x,y)
   const u=x+round(sin(a)*28),v=y-round(cos(a)*28)
   o(u,v,4,4,'#7c2318');o(u,v-1,3,3,sun);r(u-1,v-3,2,2,pale)
   // Seven graduations and the brass target under each letter.
   const left=x-17
   r(left-1,430,36,7,ink)
   for(let i=0;i<7;i++){
    r(left+i*5,431,4,4,i<levels[j]?'#439695':'#523330')
    if(i<levels[j])r(left+i*5,431,4,1,'#a8dec2')
   }
   r(left-1+target[j]*5,428,2,9,sun)
  }
  const hx=round(653+sin(pressure)*44),hy=round(268-cos(pressure)*44)
  const bx=round(653-sin(pressure)*13),by=round(268+cos(pressure)*13)
  l(bx,by+2,hx,hy+2,'#b05a3455',3)
  l(bx-1,by-1,hx-1,hy-1,'#592026',3)
  l(bx,by,hx,hy,'#1e1721')
  o(bx,by,4,4,'#482029');o(653,268,8,8,'#4f251d');o(653,267,6,6,brass);screw(653,267)
  const height=Math.max(3,Math.min(51,round(32+pressure*17)))
  r(738,312-height,12,height,'#126271');r(741,312-height,6,height,'#228f8c')
  r(738,312-height,12,2,'#b8ebcf')
  r(738,257,1,53,'#fffbac99');r(749,257,1,53,'#95d4c889')
  for(let j=0;j<8;j++)r(746,260+j*7,3,1,'#edb463')
 }
 function animate(g,s,v,t){
  const {box:r}=SceneRaster.pens(g),on=s.discover.sluiceOpen
  const phase=s.calm?0:t
  for(let i=0;i<5;i++){
   const y=309-round((i*7+phase*(on?13:4))%17)
   r(554+sin(i+phase*3)*3,y,2,2,'#e3ffd9aa')
  }
 }
 return {paint,animate,motion}
})()
