/* Inside face of the beach door. The normal and the handle reverse
   when seen from the slip. The threshold follows the return wall. */
window.BoathouseFrame=(()=>{
 'use strict'
 const {sin,cos,round,sqrt,PI}=Math
 const ink='#231722',rust='#713328',cedar='#ac512b',sun='#ffda81',gold='#ee9a42',cream='#ffebb2'
 function paint(g,sunny=true){
  const {box:r,line:l,oval:o,noise}=SceneRaster.pens(g)
  function pin(x,y){
   r(x-2,y-2,5,5,ink);r(x-1,y-2,3,4,'#996146')
   r(x-1,y-2,2,1,sun);r(x,y,2,1,'#502728')
  }
  // The edges of a plank are cut square to meet the adjoining posts.
  function beam(x,y,u,v,h,c){
   for(let a=x;a<=u;a++){
    const b=round(y+(v-y)*(a-x)/(u-x))
    r(a,b,1,h,ink)
    r(a,b+2,1,h-5,c)
    r(a,b+h-5,1,2,'#31192888')
   }
   l(x,y+2,u,v+2,'#ffb55b6e')
   l(x,y+h-4,u,v+h-4,'#f4803249')
  }
  function walls(){
   // Preserve both live lanterns and the folded chart on the top shelf.
   g.save()
   g.clip(new Path2D('M0 0H1280V495L1162 474H1130V130L1084 86H340L294 132V474H259L0 506Z M224 153L234 137L240 139L243 131L251 127L259 132L263 153L269 161V169L282 182L276 214L267 225H249L242 218L233 181L243 171L248 155L242 147L236 168H229Z M1175 168L1184 112L1195 105L1206 108L1212 117L1220 167L1214 182H1180Z M1222 183V136L1280 132V180Z'),'evenodd')
   r(0,0,1280,511,'#331c22')
   for(const [x,end,dx] of [[0,261,1],[1164,1280,-1]]){
    for(let i=x;i<end;i+=16){
     const k=i*3
     r(i+1,58,15,426,['#76362a','#90432b','#643029','#813c2b','#753429'][i%5])
     r(i+1,58,2,410,'#ff993945')
     for(let j=0;j<12;j++){
      const y=98+round(noise(j+k)*354)
      r(i+3+noise(k+j+90)*10,y,1+j%2,6+noise(k+j+51)*40,j%3?'#44212b61':'#fa92483b')
     }
    }
    for(let i=x;i<end;i++){
     // The sloping rail throws its shade down the boards, along its own line.
     const rail=round(dx>0?47+i*.323:113-(i-1161)*.314)
     r(i,rail-20,1,44,'#27162670')
     const y=448+round((dx>0?261-i:i-1164)*.146)
     r(i,y,1,24,ink);r(i,y+2,1,19,rust);r(i,y+2,1,2,gold);r(i,y+5,1,3,cedar)
    }
   }
   // Raking light through the gap at the left corner.
   for(let i=79;i<239;i++){
    const y=round(548-i*.98)
    if(y<451)r(i,y,1,Math.min(19,451-y),'#ffaf3d47')
    if(y<399)r(i,y+53,1,6,'#ffbf464d')
   }
   g.restore()
  }
  function roof(){
   r(0,0,1161,86,'#261821')
   // Leave the wall boards to meet the falling rail at the right.
   for(let x=1161;x<1280;x++)r(x,0,1,round(92-(x-1161)*.314),'#261821')
   // Soffits converge on the same point as the sloping side rails.
   // Leave the brackets and cage of the hanging lamp above its post.
   g.save()
   g.clip(new Path2D('M0 0H1280V475H0Z M254 131L264 151L268 165L282 182L275 215L265 224H251Z'),'evenodd')
   for(let x=0;x<1280;x++){
    const h=x<275?round(26+.32*x):x>1163?round(90-.33*(x-1163)):48
    for(let y=0;y<h;y++){
     const j=round(y-0.56*Math.abs(x-716)+450)
     const k=x<462||x>973?j:y
     const c=['#4f2824','#3a2022','#562922','#462320'][Math.floor(k/19)%4]
     r(x,y,1,1,k%19===0?ink:k%19===1?'#7f4027':k%19===16?'#321b20':c)
    }
   }
   for(const [x,y,u,v] of [[45,35,117,-20],[131,64,263,-20],[212,89,395,-20],[303,49,447,-16],[468,48,529,-18],[861,-17,924,46],[927,-19,1072,46],[1044,-20,1171,66],[1164,-20,1251,57]]){
    beam(x,y,u,v,24,'#6e3127')
    l(x,y+18,u,v+18,'#cc632f',2)
    l(x+5,y+6,u+5,v+6,'#481f22')
   }
   beam(0,18,266,104,29,rust);beam(1161,87,1279,50,26,rust)
   for(let i=0;i<25;i++){
    const x=round(noise(i+47)*202),y=round(21+.32*x+noise(i)*18)
    l(x,y,x+34,y+11,i%3?'#471d25':'#a74a2c')
   }
   // The dark return under the eave. Stop the planks at the sloping brace.
   for(let x=0;x<134;x++){
    const y=round(46+.32*x)
    r(x,y,1,round(83+x*.19)-y,x%23===0?'#632f2a':'#442126')
   }
   for(const x of [261,1130]){
    const left=x===261
    r(x,74,34,399,ink);r(x+2,81,30,390,'#703328')
    r(x+(left?19:3),81,12,389,'#ac5228')
    r(x+(left?28:2),88,3,376,gold)
    r(x+(left?13:16),88,2,374,'#472226')
    for(let j=0;j<19;j++)r(x+4+noise(x+j)*24,94+noise(x-j)*329,1,6+noise(j)*42,j%2?'#3517267a':'#ffd35765')
    for(const y of [88,454]){
     r(x,y,34,14,ink);r(x+1,y+1,32,10,'#4e3432')
     r(x+2,y+1,30,1,'#a97946');pin(x+8,y+6);pin(x+24,y+6)
    }
   }
   g.restore()
   beam(294,109,341,62,24,'#8b3e25');beam(1083,62,1129,108,24,'#914426')
   for(const x of [468,763,980]){
    r(x,0,30,47,ink);r(x+2,0,26,47,rust);r(x+2,0,8,45,cedar)
    r(x+3,0,2,38,'#db7932');r(x+22,0,5,44,'#4d2528')
    for(let i=0;i<10;i++)r(x+6+noise(x+i)*17,noise(x-i)*26,1,4+noise(i)*13,i%2?'#30152a77':'#d7793459')
    r(x+1,37,28,7,'#331e26');r(x+1,37,28,1,'#c88143')
    pin(x+8,41);pin(x+21,41)
   }
   beam(259,45,1164,45,41,'#884028')
   r(260,78,902,5,'#4e2223');r(261,76,901,2,'#e57d31')
   for(let j=0;j<92;j++)r(276+noise(j)*815,49+noise(j+33)*24,7+noise(j-66)*58,1+j%2,j%3?'#421b254e':'#de753437')
   // A few slashes of light across the bottom of the tie beam.
   if(sunny)for(const x of [351,374,513,676,701,816,840,1034]){
    const w=round(9+noise(x)*32)
    for(let y=47;y<78;y++)r(x+78-y,y,w+(y%9<3?3:0),1,'#ffab3e58')
    r(x,75,w+5,2,gold);r(x+5,76,w-8,1,sun)
   }
   for(const x of [261,466,761,978,1130]){
    r(x,45,34,29,ink);r(x+2,46,30,25,'#593534')
    r(x+3,47,28,2,'#a56a44');r(x+3,49,2,20,'#78504a')
    for(const u of [8,25])for(const y of [53,65])pin(x+u,y)
   }
  }
  function door(){
   // Half-height coordinates follow the same rail spacing as the outer leaf.
   for(let x=0;x<133;x++){
    const top=round(83+x*.19),bottom=round(502-x*.15)
    const y=top+27,h=bottom-y-9
    r(x,top,1,bottom-top,ink)
    r(x,top+2,1,18,'#8b432b');r(x,top+2,1,2,'#d06b2c')
    r(x,bottom-8,1,5,'#9c4525');r(x,bottom-8,1,2,gold)
    if(x<11||x>=117){
     r(x,top+22,1,bottom-top-31,x===5||x===120?cedar:'#663024')
     continue
    }
    r(x,y,1,h,'#255342')
    if(x<14||x>=114)r(x,y,1,h,'#162d2a')
    if(x>=24&&x<=103)for(const [a,b] of [[.065,.51],[.67,.94]]){
     const u=round(y+h*a),v=round(y+h*b),j=x-24
     r(x,u,1,v-u,'#11222a')
     if(j>1&&j<78){
      r(x,u+4,1,v-u-7,j%13===1?'#122a29':j%13===2?'#4e7649':j%26<13?'#194438':'#1f493d')
      r(x,v-3,1,2,'#779551')
     }
    }
    r(x,y,1,14,'#111a2382')
    if(x>31)r(x,508-x*.95,1,14,'#fdd45221')
    if(x>59)r(x,528-x*.95,1,6,'#fdd45222')
   }
   // Tangible grain interrupted at the rails. Worn edges catch light.
   for(const y of [315,357,455])for(let j=0;j<8;j++){
    const x=round(31+noise(j+y)*56)
    r(x,y+noise(j+y+16)*6,3+noise(j+20)*11,1,j%2?'#72964791':'#12322d99')
   }
   l(26,310,101,309,'#538447')
   l(28,451,101,442,'#66934a')
   l(15,117,15,490,'#54784b',2);l(111,140,111,474,'#48724c',2)
   for(let j=0;j<54;j++)r(18+noise(j)*92,155+noise(j+14)*288,1,3+noise(j+62)*24,j%3?'#12242b4f':'#74a25352')
   for(const y of [171,438]){
    r(112,y-14,10,29,ink);r(114,y-12,6,24,'#8f674c');r(115,y-9,2,20,gold)
    r(90,y-5,24,11,ink);r(94,y-7,20,14,ink);r(97,y-6,15,1,'#96604d')
    pin(96,y);pin(108,y)
   }
   // Escutcheon and handle, looking out.
   r(17,318,18,42,ink);r(19,320,14,37,'#a25527');r(20,321,3,32,gold)
   o(26,344,3,4,ink);r(24,344,4,8,ink)
   o(26,331,9,10,ink);o(26,330,7,8,'#dc7e2b');o(26,328,5,4,sun)
   r(25,328,25,9,ink);r(26,328,23,6,gold);r(27,328,20,2,cream)
   const x=64,y=214
   o(x-2,y+3,35,50,'#111522ab');o(x,y,34,49,ink);o(x,y,32,47,'#954426')
   o(x,y-2,31,44,'#d57725');o(x,y-2,30,42,gold);o(x,y,26,40,'#683726')
   for(let j=0;j<10;j++)pin(round(x+29*sin(j*PI/5)),round(y+43*cos(j*PI/5)))
   o(x,y,25,38,ink)
   for(let j=-35;j<=35;j++){
    const d=round(23*sqrt(1-j*j/36**2))
    r(x-d,y+j,d*2+1,1,j<-18?'#4697dc':j<-10?'#86cdee':j<0?'#bae7e8':j<5?'#316797':j<23?'#1876aa':'#11949a')
   }
   for(let i=-22;i<=22;i++){
    const h=round(9+5*sin(.15*i)+4*cos(.4*i))
    r(x+i,y+5-h,1,h,'#185362')
    r(x+i,y+5,1,1,'#75b9a9')
   }
   l(44,217,66,182,'#edfffe8e',3);l(47,222,71,184,'#ffffff77')
   // A few dark firs against the far edge of the water.
   for(const [u,h] of [[53,19],[59,13],[72,16],[78,23],[81,11]]){
    for(let i=0;i<h;i++){
     const w=round(.22*i+.4*sin(i))
     r(u-w,218-h+i,2*w+1,1,i%6?'#0b454c':'#186160')
    }
   }
   r(52,195,4,2,cream);r(49,231,13,1,'#7edfe1');r(67,224,8,1,cream)
  }
  function tackle(){
   // An oak rail holds the two ash paddles at different heights.
   r(180,221,59,17,ink);r(181,223,57,12,cedar);r(181,223,57,2,gold)
   pin(186,228);pin(233,228)
   for(const [x,y] of [[200,156],[221,163]]){
    for(let i=0;i<283;i++){
     const w=round(i<5?4+i*.7:i<20?7:i<30?7-(i-20)*.3:i<165?4:i<200?4+(i-165)*.16:i<275?10:10-(i-275)*.9)
     const hoop=i>217&&i<253&&i%19<9
     r(x-w+3,y+i+4,w*2+2,1,'#22122988')
     r(x-w-1,y+i,2*w+2,1,ink)
     if(!i)continue
     r(x-w,y+i,2*w-1,1,hoop?'#1b4940':i<190?'#be5922':'#d78a37')
     r(x-w+1,y+i,w,1,hoop?'#327365':i<190?'#dc7832':'#f5bc69')
     r(x+w-3,y+i,2,1,hoop?'#508c6a':sun)
    }
    o(x,y+10,2,3,ink);r(x-6,222,12,14,ink);r(x-5,223,10,10,'#704134');pin(x,228)
    r(x-4,y+257,1,20,'#ad642b');r(x+4,y+201,1,14,'#b16a33')
   }
   // Braided mooring line. Keep the pull switch clear of the coil.
   r(236,251,13,12,ink);pin(242,256)
   for(let j=0;j<4;j++){
    const x=239+j*3,y=322+j*3
    for(let i=0;i<190;i++){
     const a=PI*i/95,u=round(x+(9+j)*cos(a)),v=round(y+(49+j*2)*sin(a))
     r(u-4,v-3,7,7,'#341b20')
    }
    for(let i=0;i<190;i++){
     const a=PI*i/95,u=round(x+(9+j)*cos(a)),v=round(y+(49+j*2)*sin(a))
     r(u-2,v-2,4,4,'#a45128')
     r(u-1,v-1,3,2,i%4?'#e29448':'#6c3324')
     if(i%4===1)r(u,v-1,2,2,'#ffda81')
    }
   }
   l(242,258,236,274,ink,4);l(243,258,237,274,sun,2)
   // The red ring hangs by a short bridle. Model the painted bands
   // and the lip of its opening as one stepped silhouette.
   const x=162,y=258
   l(x,176,135,219,ink,5);l(x,176,185,217,ink,5)
   l(x,176,135,219,sun,2);l(x,176,185,217,sun,2);pin(x,175)
   l(135,293,163,329,ink,4);l(163,329,186,297,ink,4)
   l(135,293,163,329,gold,2);l(163,329,186,297,gold,2)
   const red=['#521e2d','#781f25','#a11f1c','#c32b17','#e54017','#fd6a26','#ff9f4a','#ffcd78']
   const canvas=['#85402c','#ad6135','#cf8847','#e49d54','#fcb864','#ffdb95','#ffebb0','#fffddd']
   for(let j=-59;j<=59;j++)for(let i=-38;i<=38;i++){
    const u=i*1.55,d=sqrt(u*u+j*j)
    if(d>59||d<29)continue
    const stripe=Math.abs(Math.abs(u)-Math.abs(j))<15
    // Shade the curved tube from the bay, allowing reflected light
    // to reach the bottom of the opening and the underside of the rope.
    const n=(d-44)/14
    const light=.56*sqrt(Math.max(0,1-n*n))+n*(u*.47-j*.68)/d-.16*j/59
    const k=Math.max(0,Math.min(7,round(light*4.7+1.2)))
    r(x+i,y+j,1,1,d<31||d>57?ink:(stripe?canvas:red)[k])
   }
   l(154,291,164,293,'#ff9338',2);r(165,292,6,1,sun)
   r(168,209,6,2,'#fff3c1');r(176,214,3,1,'#fff8ce');r(185,226,2,3,cream)
   l(136,237,131,251,'#ffb462');r(190,247,2,12,'#fa7437')
   for(const [u,v] of [[130,245],[130,271],[194,245],[194,271]]){
    o(u,v,3,4,ink);o(u,v-1,2,2,gold);r(u-1,v-2,2,1,cream)
   }
   for(const i of [-1,1])for(const j of [-1,1]){
    const u=x+i*27,v=y+j*38
    l(u,v,x+i*36,y+j*12,ink,4);l(u,v,x+i*36,y+j*12,sun,2)
   }
   r(198,181,1,29,gold);r(222,181,1,23,gold)
   for(const [u,v,a,b] of [[196,366,198,341],[204,378,204,363],[219,379,219,356],[226,433,226,407]]){
    l(u,v,a,b,'#a85f2a')
   }
   r(157,202,10,2,cream);r(175,222,3,5,cream)
  }
  function gear(){
   // Angle irons under two deep shelves. The live receiver supplies
   // the speaker, glass, knobs and antenna over this enamel housing.
   for(const y of [185,265]){
    l(1168,y+7,1189,y+40,ink,5);l(1168,y+7,1189,y+40,'#9f6844',2)
    r(1187,y+10,6,33,ink);pin(1189,y+32)
    beam(1156,y,1279,y-(y===185?6:1),13,'#ad4f25')
    l(1158,y+3,1279,y-(y===185?3:-2),gold,2)
    pin(1164,y+6);pin(1274,y+(y===185?1:5))
   }
   r(1194,210,34,16,ink);r(1195,211,32,14,'#b72e21')
   r(1198,214,26,10,ink);r(1197,211,22,1,sun)
   r(1176,224,65,41,ink);r(1181,221,56,7,ink)
   r(1178,226,60,36,'#922229');r(1182,222,53,14,'#cc3520')
   r(1183,224,42,2,'#ff7636');r(1179,229,3,27,'#fb6130')
   r(1231,226,6,35,'#70202a');r(1230,227,1,32,ink)
   r(1182,258,25,2,'#ee5428');r(1179,235,57,2,ink)
   r(1180,233,17,1,sun);r(1226,236,3,15,'#d3542a')
   // Galvanized pail.
   for(let j=0;j<32;j++){
    const x=1244+round(j*.14),w=2*(1264-x)
    r(x,231+j,w,1,ink);r(x+2,231+j,w-4,1,'#6a5c56')
    r(x+4,231+j,4,1,'#a18e76');r(x+6,231+j,2,1,'#edd2a0')
    r(x+12,231+j,4,1,'#8a7a6f')
   }
   o(1264,231,20,4,ink);o(1264,230,19,3,'#d6b992');o(1264,230,16,2,'#3d3032')
   l(1245,231,1253,244,ink,2);l(1253,244,1272,244,ink,2);l(1272,244,1278,233,ink,2)
   l(1245,231,1253,244,cream);l(1253,244,1271,244,'#b3a08d')
   // The vest's straps run continuously through the buckle and return
   // around the two foam pads. Its whistle hangs below the left loop.
   const x=1234
   o(x,285,5,7,ink);o(x,285,3,4,'#ad652f')
   for(const d of [-1,1]){
    l(x,291,x+d*29,311,ink,6);l(x,291,x+d*29,311,'#d58338',3)
    for(let j=0;j<110;j++){
     const a=round(j<27?13-j*.4:2),b=round(j<4?22+j*2:j<25?30:j<50?30+(j-25)*.4:40-Math.max(0,j-99)*.64)
     const u=d<0?x-b:x+a,w=b-a
     r(u+3,j+306,w+3,1,'#280e21a1')
     r(u-2,j+300,w+4,1,ink)
     if(j<2||j>106)continue
     // Each side is a separate pad. Roll the lit edge around its
     // shoulder and compress the ends where the webbing pulls tight.
     const seam=(j>54&&j<62)||(j>86&&j<93)||j>103
     const stripe=j>27&&j<35
     const roll=round(w*(.35+.04*sin(.36*j)))
     r(u,j+300,w,1,stripe?'#ae5432':'#942622')
     r(u+1,j+300,w-5,1,stripe?'#d48b4a':'#c43618')
     r(u+1,j+300,w-9,1,stripe?'#fed681':seam?'#cc3f18':d>0?'#ea5114':'#fe6e19')
     r(u+2,j+300,roll,1,stripe?'#fff5b8':seam?'#e45c1b':d>0?'#fd7419':'#ff8f21')
     r(u+1,j+300,2,1,seam?'#b33415':'#ffbe4d')
     if(j%4===0)r(u+w-6,j+300,1,2,'#ff9145')
    }
   }
   for(const y of [359,390]){
    r(1193,y,83,11,ink);r(1195,y+1,79,6,'#343041');r(1197,y+1,42,1,'#735650')
    r(1225,y-2,17,15,ink);r(1227,y,13,11,'#c99a6b');r(1229,y+2,9,7,ink);r(1233,y,2,8,'#fbd191')
   }
   l(1201,368,1206,380,ink,2);r(1200,378,10,11,ink);r(1202,379,6,9,gold);r(1204,380,3,3,ink)
   for(const d of [-1,1]){
    l(x+d*18,305,x+d*27,309,'#ffb654',2)
    l(x+d*22,311,x+d*15,314,'#d44516')
    l(x+d*9,340,x+d*18,338,'#a82e1a')
    l(x+d*9,341,x+d*18,339,'#ff9b2c')
    l(x+d*35,351,x+d*24,356,'#cd421a',2)
    l(x+d*14,302,x+d*7,317,'#ffb13f',2)
    l(x+d*12,303,x+d*20,305,'#fe8e23',2)
    l(x+d*36,377,x+d*22,370,'#c43e16',2)
    l(x+d*30,385,x+d*35,381,'#ff9c2c',2)
    l(x+d*13,384,x+d*5,384,'#b43415')
    l(x+d*24,387,x+d*6,386,'#ff8920')
    r(x+d*24,362,3,8,'#171722');r(x+d*24,394,3,7,ink)
   }
   r(1232,408,4,32,ink);r(1232,433,5,9,'#704134')
  }
  function sunlight(){
   // Broken streaks of sun running across several courses of wood.
   const canopy=SceneRaster.dapple(noise)
   for(const [left,top,w,h] of [[0,22,256,99],[266,46,896,32],[273,119,20,328],[1130,117,21,336],[43,372,186,102],[1160,184,111,10],[1160,265,120,10]]){
    for(let y=top;y<top+h;y++)for(let x=left;x<left+w;x++){
     if(left===0&&Math.abs(y-.32*x-32)>11)continue
     if(top===372&&y>481-x*.106)continue
     const u=x+y*1.52
     const fade=top===372?Math.min(1,(x-left)/20,(y-top)/20,(w+left-x)/15):1
     const f=fade*(canopy(u/37,y/29)+.54*canopy(u/11,y/8)+.24*canopy(x/4,y/4))
     if(f>.1)r(x,y,1,1,f>.36?'#ffd75b70':f>.21?'#ff9e314e':'#ff8f222d')
    }
   }
  }
  g.save()
  walls();roof();door();tackle();gear();if(sunny)sunlight()
  g.restore()
 }
 function animate(g,s,t,night,dawn,age=Infinity){
  const {box:r,line:l,oval:o}=SceneRaster.pens(g)
  const dark=s.discover.shedDark
  if(night){
   // A little of the open bay's blue on the inner edges, and lantern
   // light reflected in the bright varnish on the oars.
   r(291,146,2,118,'#5b86ae56');r(1131,156,1,114,'#6899c760')
   r(48,225,9,1,'#6ca7c28f');r(64,230,12,1,'#4087b17d')
   if(!dark){
    r(225,174,2,28,'#ffb35671');r(224,202,1,16,'#e4823d8c')
    l(177,212,189,224,'#ea7e395e',2)
    r(231,222,4,1,'#ffc36090');l(242,253,245,253,'#ffc3608c')
   }
   r(1180,225,15,1,'#ffb35689');r(1197,211,14,1,'#ffbd6289')
   r(1210,306,6,1,'#f399435e')
  }
  if(dark){
   for(let y=182;y<=216;y++){
    const w=round(19-(y-182)*.18)
    r(258-w,y,2*w,1,night?'#142239':'#45403e')
   }
   l(249,183,251,215,ink,2);l(265,183,264,215,ink,2)
   r(243,197,31,2,ink);r(249,185,15,1,'#8d6844')
  }
  // Pull straight down. The root stays fixed while the toggle settles.
  const turn=!s.calm&&age>=0&&age<1.75
  const x=258+(turn?round(5*sin(age*14)*Math.exp(-age*2.8)):0)
  const y=329+(turn?round(9*Math.max(0,1-Math.abs(age-.13)*6)):0)
  const shine=dark?(night?'#594646':'#886449'):night?'#ffb148':sun
  const bronze=dark?(night?'#282030':'#664633'):'#b45a22'
  l(258,222,x,y,ink,2)
  for(let i=0;i<19;i++){
   const u=round(258+(x-258)*i/19),v=round(225+(y-225)*i/19)
   r(u-1,v,4,4,ink);r(u,v,2,3,bronze);r(u,v,2,1,shine)
  }
  o(x,y+4,5,10,ink);o(x,y+4,3,8,bronze)
  r(x-2,y,2,8,shine);r(x-4,y-3,9,2,shine)
 }
 return {paint,animate}
})()
