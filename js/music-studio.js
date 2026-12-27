/* Cedar trim, synth desk, record shelves and hi-fi. The patch rack and
   turntable still use the player's cables, modules and record label. */
window.MusicStudio=(()=>{
 'use strict'
 const {round,sqrt,min,max}=Math
 const ink='#1b121d'
 function rect(g,x,y,w,h,c){
  g.fillStyle=c;g.fillRect(x,y,w,h)
 }
 function disc(g,x,y,r,c){
  g.fillStyle=c
  for(let j=-r;j<=r;j++){
   const a=Math.floor(sqrt((r+.3)**2-j*j))
   g.fillRect(x-a,y+j,2*a+1,1)
  }
 }
 function paint(g,key,s){
  const night=key==='music'
  const r=(x,y,w,h,c)=>rect(g,x,y,w,h,c)
  const dot=(x,y,r,c)=>disc(g,x,y,r,c)
  function glow(x,y,radius,strength){
   const c=g.createRadialGradient(x,y,1,x,y,radius)
   c.addColorStop(0,'#ffae35'+strength);c.addColorStop(1,'#fa602100')
   r(x-radius,y-radius,radius*2,radius*2,c)
  }
  const [shade,dark,wood,cedar,light,edge,shine]=night?
   ['#1e1420','#35191d','#502323','#6e3423','#9d4b24','#cb7137','#f39f44']:
   ['#2b1720','#4b241d','#713622','#904523','#bc602a','#ec9145','#ffcb79']
  function patch(c,...p){
   const ys=p.filter((_,i)=>i%2),end=Math.ceil(max(...ys))
   g.fillStyle=c
   for(let y=Math.floor(min(...ys));y<end;y++){
    const cuts=[]
    for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
     const u=p[i+1],v=p[j+1]
     if((u>y+.5)!==(v>y+.5))cuts.push(round(p[i]+(p[j]-p[i])*(y+.5-u)/(v-u)))
    }
    cuts.sort((a,b)=>a-b)
    for(let i=0;i<cuts.length;i+=2)g.fillRect(cuts[i],y,cuts[i+1]-cuts[i],1)
   }
  }
  // Panels are shaded once. Recesses sit in shadow below the lintel.
  function panels(x,y,w,h){
   const wash=g.createLinearGradient(x,y,x,y+h)
   wash.addColorStop(0,wood);wash.addColorStop(.65,cedar);wash.addColorStop(1,wood)
   r(x,y,w,h,wash)
   r(x,y,w,9,'#190c1b66');r(x,y+9,w,7,'#190c1b27')
   for(let j=0;j<w-4;j+=19){
    r(x+j,y,1,h,dark);r(x+j+1,y,1,h,'#f3a46232')
    r(x+j+2,y,min(17,w-j-2),h,j%4?'#180e2409':'#ff873218')
    if(j+13<w){
     const v=y+15+j*5%(h-58)
     r(x+j+7,v,1,19,'#3612213b');r(x+j+8,v+19,1,7,'#3612213b')
     r(x+j+12,v+9,1,30,'#ffe1931a')
    }
   }
  }
  function rail(x,y,w,h){
   r(x,y,w,h,ink);r(x+2,y+1,w-4,h-3,dark)
   r(x+3,y+2,w-6,h-6,cedar);r(x+3,y+1,w-6,1,edge)
   r(x+6,y+2,round(w*.6),1,light)
   r(x+4,y+h-3,w-8,1,wood)
  }
  function post(x,y,w,h){
   r(x,y,w,h,ink);r(x+2,y,w-4,h,dark)
   r(x+3,y,w-6,h,wood);r(x+2,y,1,h,light)
   r(x+w-4,y,1,h,shade);r(x+3,y+7,1,round(.46*h),cedar)
   r(x+2,y+round(.71*h),1,round(.24*h),edge)
  }
  window.HouseEnds?.paint(g,night,'music')
  g.save()
  g.save()
  // Clear the whole left panel, except the footprint of the extra row
  // of modules. The expansion panel's left cheek overlaps the stile.
  const expanded=!!window.Expansion?.installed(s?.discover||{}).length
  if(expanded){
   g.clip(new Path2D('M0 0H1280V720H0Z M240 147H375V192H240Z'),'evenodd')
  }
  g.save()
  g.clip(new Path2D('M90 31H265V185H212V225H207V263H141L121 294V305H133V350H90Z M1023 31H1195V168H1092V270H1026V244L1023 238Z'))
  panels(90,31,175,320)
  panels(1023,31,170,240)
  r(1193,31,2,240,ink)
  const base=g.createLinearGradient(0,250,0,347)
  base.addColorStop(0,'#130e2400');base.addColorStop(1,'#170d1d96')
  r(90,250,100,100,base)
  // The worktop shades the boards between the wall and its front leg.
  r(122,305,12,45,'#140c1a8c')
  glow(77,102,110,night?'7e':'59')
  glow(1206,102,133,night?'9e':'69')
  glow(189,219,82,'89')
  // The bookcase and tall speaker shade the corner between them.
  r(1087,168,5,102,'#170d1d4d');r(1080,209,7,61,'#170d1d4d')
  g.restore()
  // Under the desk the same boards run on to one skirting board. Cut
  // around the stool, which stands in front with its first painting.
  g.save()
  g.clip(new Path2D(`M90 306H192V312H407V350H90Z
   M165 335L169 331L175 329L183 326H202L210 329L215 331L220 335V346L213 351H171L165 346Z`),'evenodd')
  const under=g.createLinearGradient(0,306,0,350)
  under.addColorStop(0,'#190c1be0');under.addColorStop(.5,'#190c1ba0');under.addColorStop(1,'#190c1b86')
  r(133,306,274,44,wood)
  for(let x=128;x<407;x+=19){
   r(x,306,1,34,dark);r(x+1,306,1,34,'#f3a46232')
   r(x+7,316+x%5,1,13,'#3612213b')
  }
  r(90,339,317,11,ink);r(90,340,317,8,wood);r(90,340,317,1,light);r(90,346,317,2,dark)
  for(let x=104;x<400;x+=37)r(x,342+x%3,13+x%11,1,'#3612215a')
  r(133,306,274,44,under)
  r(134,306,10,44,ink)
  const corner=g.createLinearGradient(90,0,133,0)
  corner.addColorStop(0,'#170d1d50');corner.addColorStop(1,'#170d1d90')
  r(90,339,43,11,corner)
  g.restore()
  // The window post, seen through the clear lid of the turntable.
  r(1006,207,12,18,'#4a1d1c73');r(1005,200,14,4,'#4a1d1c59')
  r(0,0,1280,8,night?'#201624':'#3a2324')
  for(const [x,w] of [[-3,64],[87,1111],[1219,65]]){
   rail(x,8,w,24)
   r(x+4,11,w-8,15,night?wood:cedar)
   for(let j=x+34;j<x+w-90;j+=138){
    const d=(j*11)%24
    r(j+d,15+d%4,43,1,'#2b17204b');r(j+42+d,16+d%4,22,1,'#2b17204b')
    r(j+15,23-d%3,32+d,1,'#ffb4652e')
   }
  }
  for(const [x,y,w,h] of [[265,32,18,152],[451,32,16,279],[619,32,12,279],[809,32,13,277],[1006,32,17,165]])post(x,y,w,h)
  g.restore()
  rail(461,297,158,15);rail(629,297,182,15)
  r(466,298,144,2,night?'#537693':'#ffd99a')
  r(634,298,171,2,night?'#4571a1':'#ffdda6')
  // A print of the pass beside the synth, sunset over the lake above
  // the records. The colours repeat the cloth patch notebook.
  function print(x,y,w,h,large){
   r(x+3,y+4,w+1,h,'#160b1766')
   r(x,y,w,h,ink);r(x+1,y+1,w-2,h-2,light);r(x+3,y+3,w-6,h-6,dark)
   r(x+5,y+5,w-10,h-10,night?'#935547':'#e7995e')
   const c=x+round(w*.6),horizon=y+h-26
   if(large){
    dot(c,horizon-25,20,night?'#bb3615':'#e6561f')
    for(let j=0;j<3;j++)r(c-19,horizon-16+4*j,38,1,night?'#935547':'#e7995e')
   }else{
    r(x+5,y+5,w-10,39,night?'#465572':'#6894aa')
    dot(x+19,y+20,7,night?'#c98a64':'#ffdb92')
    patch('#425272',x+5,y+40,x+19,y+28,x+23,y+31,x+34,y+15,x+53,y+39,x+53,y+47,x+5,y+47)
    patch('#ffebca',x+24,y+30,x+34,y+15,x+43,y+26,x+34,y+21,x+32,y+26,x+30,y+24)
   }
   patch('#654250',x+5,horizon-12,x+19,horizon-13,c,horizon-4,x+w-14,horizon-15,x+w-5,horizon-12,x+w-5,horizon+2,x+5,horizon+1)
   patch('#27324a',x+5,horizon-7,x+22,horizon-5,x+32,horizon,x+w-5,horizon-4,x+w-5,horizon+21,x+5,horizon+21)
   r(x+5,horizon+2,w-10,16,'#3c5067')
   for(let i=0;i<5;i++){
    const shift=i%2?2:-3
    r(c-9+i+shift,horizon+2+i*3,15-i*2,1,i<2?edge:light)
   }
   for(const [u,v] of [[8,3],[14,13],[17,7],[21,2]]){
    r(x+u,horizon-v,1,v+9,ink)
    for(let j=0;j<4;j++)r(x+u-j,horizon-v+3+j*2,j*2+1,2,ink)
   }
   r(x+7,y+10,13,1,'#ffe4ad76');r(x+13,y+9,5,1,'#ffe4adb0')
   if(night)r(x+5,y+5,w-10,h-10,'#090d2840')
  }
  print(106,130,58,75,false)
  print(1041,71,80,89,true)
  // The brass desk light and its two articulated arms.
  patch(ink,151,275,158,275,144,228,136,228)
  patch('#b43f0c',153,275,157,275,142,228,138,228)
  patch('#ffa127',155,275,157,275,142,228,140,228)
  patch(ink,138,226,142,231,189,191,184,186)
  patch('#cb5515',140,227,142,229,188,191,184,187)
  patch('#ffbf4f',141,226,143,226,185,189,184,189)
  for(const [x,y] of [[140,228],[186,189]]){
   dot(x,y,5,shade);dot(x,y,4,'#d76617');dot(x-1,y-1,2,'#ffca6f')
   dot(x,y,1,wood)
  }
  patch(ink,178,219,175,212,176,201,181,192,193,189,202,193,213,204,202,215)
  patch('#bb4b12',178,217,177,210,180,198,186,193,194,191,201,194,211,204)
  patch('#ff8b17',180,210,183,198,188,194,195,192,201,195,205,201,194,197,185,201)
  patch('#ffd66a',179,216,190,208,202,204,211,204,208,209,194,216)
  patch('#fff8d2',190,210,200,206,201,211,197,217,191,216)
  glow(197,211,30,night?'9e':'68')
  // Books and LP spines. Thick gatefolds interrupt the shorter single
  // sleeves. The last group leans against the outer side of each shelf.
  function spines(x,y,w,h,row){
   const jackets=['#235463','#ca5935','#d28c49','#663950','#385976','#803726','#d7b579','#273144','#568475','#ad5849']
   r(x,y,w,h,ink)
   for(let i=0,u=x+2;u<x+w-4;i++){
    const k=(i*7+row*3+i*i*11)%31
    const a=row?3+k%4:7+k%5
    const lean=u-x>w*.69?min(6,x+w-u-a-1):0
    if(u+a+lean>x+w)break
    const top=y+1+k%4
    function stripe(dx,dy,width,height,color){
     const left=j=>u+dx+round(lean*(1-j/(y+h-top)))
     if(!lean)r(u+dx,top+dy,width,height,color)
     else for(let j=dy;j<dy+height;j++)r(left(j),top+j,width,1,color)
    }
    stripe(0,0,a-1,y+h-top,jackets[k%jackets.length])
    stripe(0,0,1,y+h-top,'#ffdf904a')
    if(a>3){
     stripe(0,4,a-1,k%3===1?2:1,i%2?shade:'#ffd891')
     if(!row||k%2===0)stripe(0,h-10,a-1,1,shade)
     stripe(1,9,1,4+k%9,'#f6cf998a')
    }
    u+=a
   }
   r(x,y,w,4,'#120e1c6b');r(x,y+h-3,w,3,'#130d1e43')
   if(night)r(x,y,w,h,'#210b215a')
  }
  spines(96,36,158,41,0)
  rail(89,76,175,13)
  r(93,89,170,4,'#1f111b51')
  // Teardrop leaves with a lit fold and the curl of the underside.
  function vine(x,y,scale,shelf=false){
   const colors=night?['#161421','#25272a','#33402b','#5e692d','#899030','#c5bd50']:
    ['#151927','#173531','#395b34','#647f2d','#9fb734','#e5e45a']
   function blade(u,v,w,h,dir,k){
    if(shelf){
     if(u>12&&v>42)return
     u=-u;dir=-dir
     if(v>22&&u===0){h+=4;w-=2}
     if(u<0){k=3;w+=2}
    }
    const leaf=(c,...p)=>patch(colors[c],...p.map((n,i)=>i%2?round(y+scale*(v+n*h/18)):round(x+scale*(u+dir*n*w/16))))
    leaf(0,0,1,5,-2,11,0,16,9,16,18,9,16,1,12,-3,6)
    leaf(k-1,0,2,7,2,14,10,15,16,9,14,2,11,-1,6)
    leaf(k,1,1,6,-1,11,2,14,7,15,16,10,8,7,7)
    leaf(k+1,4,1,8,0,12,4,13,7,9,4,7,4)
    leaf(k-2,2,4,10,8,12,13,8,10)
   }
   const box=(u,v,w,h,c)=>r(round(x+u*scale),round(y+v*scale),round(w*scale),round(h*scale),c)
   box(-16,11,34,26,shade);box(-14,11,30,25,wood);box(-14,23,27,2,edge)
   box(-20,10,42,6,dark);box(-18,11,38,2,shine)
   for(const [u,v,h] of [[-21,19,56],[0,19,67],[18,23,41]])box(u,v,2,h,colors[1])
   for(const [u,v,w,h,d,k] of [
    [-4,-12,21,18,-1,3],[-2,-16,17,26,1,4],[10,-9,25,12,1,3],[-20,-3,13,19,-1,4],
    [10,1,25,16,1,4],[1,-3,19,17,-1,4],[-6,7,22,15,-1,3],[6,9,17,17,1,3],
    [-21,16,13,19,-1,3],[-20,22,13,17,1,4],[0,10,12,22,1,4],[0,19,13,21,-1,3],
    [18,23,12,17,1,4],[18,34,11,16,-1,3],[19,46,10,15,1,4],[20,56,6,13,-1,3],
    [-21,36,10,16,-1,4],[-20,44,11,17,1,3],[-21,56,9,15,-1,3],[-21,66,7,13,1,4],
    [1,32,12,18,1,3],[0,45,12,17,-1,4],[1,52,10,18,1,3],[0,63,8,15,-1,3],[0,74,9,16,1,4],[1,83,6,13,-1,4]
   ])blade(u,v,w,h,d,k)
  }
  vine(148,36,.96,true)
  // Sloped shelf top and front-loaded vinyl cabinet.
  patch(ink,1092,168,1190,168,1198,180,1198,329,1093,329)
  patch(light,1094,169,1189,169,1194,178,1100,178)
  r(1096,169,92,1,shine)
  patch(wood,1094,170,1099,180,1099,327,1094,320)
  r(1099,180,3,146,cedar);r(1100,181,1,144,edge)
  r(1191,179,5,147,wood);r(1191,180,1,146,light)
  for(let i=0;i<3;i++){
   const y=182+i*48
   spines(1103,y,87,44,i+1)
   rail(1100,y+44,96,6)
  }
  rail(1098,177,98,6)
  // Walnut receiver with cloth inserts and an amber tuning window.
  patch(ink,814,274,830,248,1082,248,1094,274)
  patch(cedar,817,272,830,249,1080,249,1091,272)
  patch(light,820,270,831,250,1079,250,1081,254,862,255,862,270)
  r(819,268,270,2,light)
  rail(814,270,280,60)
  r(817,274,274,52,dark)
  for(const [x,w] of [[819,65],[888,52],[1046,44]]){
   r(x,276,w,47,light);r(x+1,277,w-2,45,wood)
   for(let i=4;i<w-4;i+=3){
    r(x+i,279,1,41,dark)
    r(x+i+1,279,1,41,i%2?'#ffbb5e38':'#d9812842')
   }
   r(x+2,278,w-4,4,'#2a122555')
   r(x+1,321,w-2,1,shade)
  }
  for(const x of [934,1052]){
   dot(x,300,3,ink);dot(x,299,2,light);r(x-1,298,2,1,shine)
  }
  r(942,275,102,49,ink);r(944,277,98,46,wood);r(945,278,96,23,shade)
  r(949,281,88,18,ink);r(953,284,79,13,'#b63b13')
  r(955,286,75,9,'#ef650c');r(957,289,71,3,'#ffac31')
  for(let i=0;i<25;i++)r(957+3*i,287,1,i%4?2:5,'#ffeb99')
  r(958,293,70,1,'#ffe48a');r(994,285,1,11,'#fffecb')
  r(945,303,96,18,cedar);r(945,303,96,1,edge)
  for(const x of [956,975,993,1011,1030]){
   dot(x,314,6,shade);dot(x,313,5,'#985840')
   dot(x,312,4,'#c58b63');dot(x-1,311,3,'#e6b885')
   r(x-2,309,4,1,'#fff1c7');r(x,309,1,3,'#563327')
  }
  // Paper woofers with a foam surround and concentric brass trims.
  for(const x of [906,1061]){
   const u=x-17
   patch(ink,u-1,199,u+32,199,u+36,209,u+36,265,u-1,265)
   patch(light,u,200,u+30,200,u+34,209,u,209)
   r(u,200,31,1,shine);r(u,209,34,54,wood)
   r(u+1,210,32,52,cedar);r(u+1,210,32,1,edge)
   r(u+1,211,1,49,light);r(u+31,212,2,49,dark)
   for(const j of [u+3,u+29])for(const y of [213,259])r(j,y,1,1,shine)
   for(const [y,radius] of [[222,9],[245,13]]){
    dot(x,y+1,radius+1,dark);dot(x,y,radius+1,edge)
    dot(x,y,radius,ink);dot(x,y,radius-2,'#45323a')
    dot(x,y,radius-3,'#231e28');dot(x,y-1,radius-5,'#322932')
    dot(x,y,radius===9?3:5,'#110e1b')
    dot(x,y-1,radius===9?2:3,'#524346');r(x-1,y-2,2,1,'#f5cf8e')
    r(x-4,y+radius-2,7,1,'#916746')
   }
  }
  // Keep the original tonearm clear of the custom glass and cabinet.
  r(943,252,82,9,dark);r(943,252,82,1,edge);r(945,254,78,5,cedar)
  r(949,255,12,2,shade);r(967,255,4,2,shine)
  r(1006,255,3,2,'#b0bf6b')
  patch('#c6e9f742',947,199,967,199,957,228,943,228)
  patch('#ffeabb83',971,200,974,200,963,227,960,227)
  r(945,199,73,1,'#fff0ba');r(943,205,77,1,'#e3d1b2')
  r(945,207,1,17,'#d7f1ee83')
  vine(851,244,1.04)
  patch('#172127',849,334,855,334,856,341,852,346,849,344)
  patch(night?'#87952b':'#a9c43c',850,335,853,336,855,341,852,345,850,340)
  // Leave the rack, cords and expansion bay untouched. The new keyboard
  // angles towards the stool below their original sockets and meters.
  patch(dark,124,295,187,295,191,301,190,306,124,305)
  patch(cedar,124,296,186,296,191,300,190,304,124,302)
  r(124,296,64,1,edge)
  patch(ink,191,299,417,299,416,313,190,313)
  patch(cedar,193,300,416,300,415,310,192,310)
  r(194,301,219,1,edge);r(196,303,217,5,wood)
  r(200,304,18,1,cedar);r(376,305,26,1,cedar)
  patch(ink,238,280,332,280,322,308,226,308)
  patch('#4d2825',239,281,330,281,321,306,228,306)
  for(let i=0;i<15;i++){
   const x=240+6*i
   patch(night?'#f1bb7b':'#fff1cb',x,283,x+5,283,x-2,300,x-7,300)
   patch(night?'#a65628':'#cb8c59',x-7,300,x-2,300,x-2,303,x-7,303)
  }
  for(let i=1;i<15;i++){
   if(i%7===0||i%7===3)continue
   const x=238+6*i
   patch(ink,x,282,x+4,282,x,294,x-4,294)
   patch('#60454a',x+1,284,x+2,284,x-1,290,x-2,290)
  }
  for(const x of [135,409]){
   r(x,313,8,56,dark);r(x+1,313,5,52,cedar)
   r(x+1,315,1,49,light);r(x,313,8,6,shade)
  }
  // Small brass index strip above the synth, below the optional rack.
  if(!expanded){
   r(218,188,153,2,wood);r(219,188,151,1,edge)
  }
  for(const x of [216,374])r(x,192,1,33,light)
  glow(186,228,68,'4c')
  patch('#ffe28b',180,216,190,210,203,204,210,204,206,210,193,217)
  patch('#fff9c7',190,210,201,206,201,211,197,216,192,217)
  g.restore()
 }
 // The source lamps stay steady with reduced motion. Match record and
 // radio transients to the transport, and use the actual synth VCA for
 // the desk, including held notes played outside the sequence.
 function animate(g,s){
  const selected=['desk','fm','vinyl'].indexOf(s.source)
  for(let i=0;i<3;i++)rect(g,949+i*5,255,3,2,selected===i?'#ffdb69':'#51242a')
  if(s.source==='off'||s.calm||s.muted||!s.music||!s.volume)return
  const clock=Sound.danceClock(s)
  let level=clock?(1-clock.beats%1)**4:0
  if(s.source==='desk'&&Sound.rack)level=max(level,min(1,(Sound.rack.peak()+42)/36))
  if(level<=.04)return
  // The two strips sit in the glass under the printed frequency scale.
  const n=round(level*7)
  for(let i=0;i<n;i++){
   const color=i>4?'#fffbd7':'#ffdf82'
   rect(g,958+i*3,294,2,1,color)
   rect(g,1009+i*3,294,2,1,color)
  }
  const lift=round(level*2)
  if(!lift)return
  for(const x of [906,1061]){
   disc(g,x,245,5+lift,'#14121c')
   disc(g,x,245-lift,3+lift,'#51414a')
   disc(g,x,245-lift,2+lift,'#342b31')
   rect(g,x-2,242-lift,4,1,'#f2bd78')
   rect(g,x-4,253-lift,8,1,'#945e4a')
  }
 }
 return {paint,animate}
})()
