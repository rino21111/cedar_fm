/* The lower Bellweather trail. Paint on the masked near plane at 2160
   pixels across. The switchbacks use the same pitch up the whole hill. */
(()=>{
 'use strict'
 const {round,min,max,sin,cos,abs,floor,ceil}=Math
 const clamp=x=>min(1,max(0,x))
 const amber=['#763d3e','#8a4841','#a55a46','#b96848','#c97649','#d18550','#de8f4e','#ee9d54','#ffa955','#ffbc67','#ffce76','#ffdd8e']
 const duff=['#50283a','#70403d','#8b4c42','#a25d49','#b56e52','#c47c58','#d88b59','#ed9b58','#ffa956','#ffba64','#ffcb74','#ffdc8e']
 const seed=i=>abs(sin(i*121.723+68.11)*25712.597)%1
 // The same strip of worn clay bends around each turn. Accumulate
 // distances before painting so no end caps show through at a fork.
 function trail(g,room){
  const fork=room==='fork',tarn=room==='timberline',w=1080,h=g.canvas.height/2
  const coverage=new Uint8Array(w*h)
  function span(x,y,u,v,r,b){
   const dx=u-x,dy=v-y,len=dx*dx+dy*dy,reach=max(r,b)
   const left=max(0,floor((min(x,u)-reach)/2)),right=min(w,ceil((max(x,u)+reach)/2))
   const top=max(0,floor((min(y,v)-reach)/2)),bottom=min(h,ceil((max(y,v)+reach)/2))
   for(let j=top;j<bottom;j++)for(let i=left,k=j*w+left;i<right;i++,k++){
    const a=2*i-x,q=2*j-y,t=clamp((a*dx+q*dy)/len)
    const d=((a-t*dx)**2+(q-t*dy)**2)/(r+t*(b-r))**2
    if(d<1)coverage[k]=max(coverage[k],round(255*(1-d)))
   }
  }
  if(fork){
   const radius=y=>17+y*.023
   Fork.eachLane(({pts,steps})=>{
    if(steps)return
    for(let i=1;i<pts.length;i++){
     const a=pts[i-1],b=pts[i]
     span(a.x*4/3,a.y*4/3,b.x*4/3,b.y*4/3,radius(a.y),radius(b.y))
    }
   })
  }else{
   const {cross}=Alpine.rooms[room].trail
   // The path narrows into board ends on each abutment.
   for(let x=0;x<1620;x+=18){
    if(!tarn&&x>603&&x<972)continue
    const [y,r]=cross(x),[v,b]=cross(x+18)
    span(x*4/3,y*4/3,(x+18)*4/3,v*4/3,r*1.48+4,b*1.48+4)
   }
  }
  const {box,dot}=SceneRaster.pens(g)
  const dapple=SceneRaster.dapple(seed)
  const colors=room==='ravine'?duff:amber
  for(let y=0;y<h;y++){
   let start=0,prev=-1
   for(let x=0;x<=w;x++){
    const k=y*w+x
    let n=-1
    if(x<w&&coverage[k]){
     const u=x+y*1.75
     const edge=coverage[k]/255+.3*dapple(x/9,y/2.7)
     // Basalt and pine on either side break the long cast shadows.
     const gap=dapple(u/74,y/25)+.6*dapple(u/28,y/13)+.56*dapple(x/8,y/3)
     const light=clamp(.44+gap*1.7+.22*sin(.035*u))
     let color=round(2+edge*3+light*(fork?5:4)+dapple(x/12,y/6)+Number(tarn))
     if(room==='ravine'){
      // Two openings in the crowns and a narrow split in the shadow of
      // the big cedar. Sun falls to the left across the packed earth.
      const beam=u-437
      const spill=(mid,span)=>max(0,1-abs(beam-mid)/span)
      const sky=gap*.46+.72*spill(224,134)+.46*spill(367,37)+.71*spill(765,116)+.63*spill(998,86)-.4*spill(976,17)
      color=round(2.2+edge*2.6+clamp(.43+sky)*1.5+(sky>.54?4.2:sky>.39?3.3:sky>.24?2.1:sky>.15?.8:0))
     }
     if(edge>.05)n=(edge<.33?0:edge<.62?12:24)+min(11,color)
    }
    if(n!==prev){
     if(prev>=0){
      g.globalAlpha=prev<12?.19:prev<24?.46:room==='ravine'?.96:.81
      box(start*2,y*2,2*(x-start),2,colors[prev%12])
     }
     prev=n;start=x
    }
   }
  }
  g.globalAlpha=1
  // Little rakes of gravel at the verge. Keep the packed middle quiet.
  for(let j=0;j<h;j++)for(let i=0,k=j*w;i<w;i++,k++){
   const c=coverage[k]
   if(c<27||seed(k)>(c<135?.048:.016))continue
   const x=2*i,y=2*j,b=seed(k+31)*9+3
   if(c<121&&seed(k+42)<.19){
    box(x-2,y+1,b,2,'#7031397f')
    box(x,y-1,b*.6,3,'#805049')
    dot(x+1,y-1,'#ffc77b',b*.52)
   }else{
    dot(x,y,k%3?'#ffdb9f65':'#893c3647',b)
    if(!(j%3))dot(x+b+2,y-1,'#ffdc8791',b*.4)
   }
  }
 }

 // Short and long shoots in one fan, the dark stem left visible through
 // the forks. The larches at the tarn turn sideways in the high wind.
 const gold=['#242438','#184242','#4a6b31','#92a32e','#d0c83d','#ffe66e']
 function bough(g,x,y,length,height,colors){
  const p=SceneRaster.shape(g)(x,y,length/86,height/41)
  const [ink,dark,leaf,green,sun,rim]=colors
  p(ink,-2,-2,11,-5,23,7,39,7,62,18,79,21,89,35,81,31,76,34,74,29,64,29,64,37,56,32,51,24,46,31,36,25,31,32,23,25,20,18,16,22,12,14,0,9)
  p(dark,0,-1,11,-4,21,4,38,4,55,12,64,12,79,19,88,30,74,22,78,29,70,23,64,22,58,29,50,22,46,25,34,18,31,27,24,21,21,11,18,17,13,9,2,7)
  p(leaf,4,-3,15,-7,27,2,39,1,50,7,61,7,67,11,78,13,86,20,76,18,80,22,67,17,63,21,57,16,53,19,48,13,37,11,32,16,25,10,18,12,15,7,10,2)
  p(green,11,-6,21,-5,27,0,32,-2,47,3,55,2,62,6,70,5,80,12,90,15,82,16,66,12,63,16,53,10,42,11,38,7,29,8,26,5)
  p(sun,19,-6,31,-4,36,-6,47,1,52,0,59,5,47,4,40,2,41,5,28,1)
  p(sun,60,6,74,3,79,8,87,8,91,14,78,12,74,9,70,12)
  p(rim,66,4,74,2,80,7,74,6,71,8)
  p(rim,38,-5,44,-4,48,1,42,-2)
 }
 function spray(g,x,y,width,depth,colors){
  const {line,noise,box}=SceneRaster.pens(g)
  const sign=Math.sign(width),span=abs(width)
  const mid=f=>y+depth*(f*.67+.083*sin(f*6))
  for(let i=1;i<=8;i++){
   const a=(i-1)/8,b=i/8,u=x+a*width,v=x+b*width
   line(u,mid(a),v,mid(b),'#121c2a',i<5?6:3)
   line(u,mid(a)-1,v,mid(b)-1,i<6?'#6f3831':'#4e5a31',i<5?3:1)
  }
  const twigs=ceil(span/14)
  for(let i=twigs;i>0;i--){
   const f=i/(twigs+1),u=x+width*f,v=mid(f)
   const a=seed(i+x+2),b=seed(i+y+117),z=sign*(1-.43*f)
   const w=min(79,span*.5)*(a*.55+.58)*z,h=(27+27*b)*(colors===gold?.58:1)
   line(u,v,u+w*.63,v+h*.42,colors[0],3)
   bough(g,u,v,w,h,colors)
   bough(g,u+w*.36,v+h*.24,w*.65,h*.57,colors)
   if(i%3)bough(g,u+w*.5,v+h*.33,w*.54,-h*.42,colors)
   for(let j=0;j<8;j++){
    const r=noise(i*19+j),dx=u+w*(.35+r*.6),dy=v+h*(.3+r*.35)
    if(colors===gold){
     const u=dx+6*sign*noise(i+j),v=dy-4+4*sin(j*3)
     line(dx,dy,u,v,colors[3+j%2],2)
     box(u,v-1,3,2,colors[4+j%2])
    }else{
     line(dx,dy,dx+sign*5,dy+4+8*noise(i-j),colors[j%3],2)
     line(dx+2,dy,dx+sign*6,dy+4,colors[3+j%2])
    }
   }
  }
 }
 // Cedar Falls. Keep an open window through to the moving lake. Paint
 // this whole plane with the same rock, pine and leaf pens as Fern Falls.
 function grove(g,pen,p){
  const {pine,shade,valley,cedar}=FernGrove
  g.clearRect(0,0,g.canvas.width,g.canvas.height)
  p('#16465b',620,0,2160,0,2160,565,0,565,0,433,216,397,360,415,571,380)
  for(let i=0;i<17;i++){
   const x=i*38,h=42+abs(339-x)*.33+40*seed(i)
   pine(pen,x,443-h,h*.54,h,valley,false,4*sin(i))
  }
  for(const [x,y,w] of [[18,85,128],[72,137,118],[162,204,106],[193,263,62],[234,309,54],[304,353,42],[361,365,57],[426,324,64],[485,234,98],[534,169,104],[613,33,192]]){
   pine(pen,x,y,w,504-y,x<201||x>462?cedar:shade,x===162||x===485,5*sin(x))
  }
  for(const [start,end] of [[625,1130],[1547,2240]]){
   for(let x=start;x<end;x+=38){
    const y=91*seed(x)-123
    pine(pen,x,y,128+32*sin(x),401-y,shade,false,-6*cos(x))
   }
   for(let x=start;x<end;x+=76){
    const w=8+seed(x+23)*14,offset=11*sin(5*x)
    const a=pen(x+17*sin(x),0,w/15,1)
    a('#12263b',-7,387,offset-6,0,offset+6,0,11,364,20,382)
    a('#5a4040',-3,376,offset-3,1,offset+4,0,8,365,2,332)
    a('#976248',2,260,5,166,8,303,4,294,1,329)
    a('#d18d44',1,211,5,202,7,226,1,239)
    a('#193042',2,187,-25,145,-13,155,0,172,19,153,36,149,17,163)
    pine(pen,x,57*sin(x)-96,173+36*cos(x),217+84*seed(x),cedar,false,offset/2)
   }
  }
  // Light through the gap reaches the back of the wet rock only.
  const air=g.createLinearGradient(0,0,0,388)
  air.addColorStop(0,'#fffdb857');air.addColorStop(1,'#84dfff08')
  p(air,990,0,1082,0,832,426,710,402)
  p(air,1087,0,1103,0,864,422,839,450)
  p(air,1030,0,1054,0,769,413,740,396)
  p('#164454',848,249,892,273,923,311,927,381,836,420,826,343)
  pine(pen,884,201,85,194,shade,false,-6)
 }
 const bark=['#171b2f','#281d29','#412427','#552c28','#703629','#874629','#a75730','#cd7439','#f69a47','#ffc361','#ffdf8b']
 function redcedar(g,pen,x,y,w,bend){
  const {box}=SceneRaster.pens(g)
  // Follow the fluting all the way down to each buttress. Bands of
  // light cross several flutes together, then fade out at the roots.
  for(let j=0;j<y;j++){
   const v=j/y,heel=max(0,(v-.69)/.31)**2
   const m=x+bend*(1-v)+4*sin(6*v+x*.5)
   const half=w*(.42+.09*v+.53*heel)
   let a=round(m-half)
   for(let i=1;i<=16;i++){
    const u=i/16,d=sin(i*11+j*.019)+.42*cos(j*.052+i)+.18*sin(j*.13-i*2.3)
    const b=round(m+half*(2*u-1+.026*d))
    const z=j+m*.77+2.7*d+(u-.5)*w*.78-x*.77+45*cos(x)
    const sun=z>143&&z<173||z>191&&z<201||z>244&&z<254
    const k=round(1+u*3.6+sin(13.19*i+x)*1.3+d*.67+(sun&&u>.30?3.4:0)-heel*1.55)
    const tint=n=>bark[min(10,max(0,k+n))]
    box(a,j,b-a,1,tint(-2))
    if(b>a+2)box(a+2,j,b-a-2,1,tint(0))
    if(b>a+4&&d>.14)box(b-2,j,2,1,tint(1))
    if(b>a+6&&d>.81)box(a+3,j,1,1,tint(-2))
    a=b
   }
  }
  const p=pen(x,y,w/100,1)
  p(bark[1],-22,-103,-22,-149,-7,-200,-9,-166,-4,-153,-11,-121,-11,-152,-15,-158)
  p(bark[6],-21,-129,-16,-159,-7,-201,-10,-177,-15,-156)
  if(w===128){
   p(bark[1],25,-222,14,-259,21,-305,33,-288,34,-267)
   p(bark[4],25,-229,18,-258,22,-296,29,-285,30,-270)
   p(bark[2],25,-251,21,-263,23,-277,28,-270)
   p(bark[7],33,-261,32,-287,22,-306,35,-292)
  }
  for(const [dx,dy,z] of [[-43,-34,-1.21],[44,-28,1.04],[-8,-16,-.81],[9,-7,.77]]){
   const a=pen(x+dx*w/100,y+dy,z*w/138,1)
   a(bark[0],-13,10,-8,-39,11,-108,10,-76,32,-31,70,-8,136,16,108,19,80,11,61,16,28,18)
   a(bark[3],-9,4,0,-61,10,-100,10,-68,30,-30,64,-7,122,14,82,6,49,8,37,1,22,11)
   a(bark[5],1,-8,7,-82,19,-37,38,-24,63,-7,95,6,66,1,47,-11,33,-8,18,-27,10,-31)
   a(bark[7],10,-65,18,-39,33,-23,24,-27,15,-36)
   a(bark[1],4,1,12,-35,18,-26,21,-12,10,-18)
   a(bark[1],34,13,43,-8,57,-1,83,3,63,5,47,1)
   const u=x+dx*w/100+z*w*.54
   FernGrove.boulder(pen,round(u-18),y+dy+27,53,34,x===1696)
   FernGrove.moss(g,round(u-30),y+dy+10,49,19)
  }
 }
 function crowns(pen){
  const {spray,cedar,sun}=FernGrove
  // A single fork dips into the open sky. Expose the wood between
  // sprays and reserve the yellow tips for its sunward end.
  for(const [x,y,w,h] of [[60,65,241,73],[98,143,139,69],[132,-25,234,62],[656,54,-231,48],[704,122,185,59],[803,-23,155,54],[1687,49,-238,67],[1710,5,211,65],[1894,120,-131,39],[1899,80,187,47],[2161,14,-224,93]]){
   const p=pen(x,y,w/200,h/60)
   p(bark[0],-6,-19,6,-6,65,11,116,9,156,28,192,33,137,30,107,17,70,26,24,18,11,26,0,39)
   p(bark[4],0,-9,21,5,66,14,112,11,145,28,105,16,69,22,11,13,2,23)
   p(bark[6],18,3,51,10,83,13,54,14,27,10)
   p('#122834',68,22,101,47,130,52,92,48,57,22)
   for(const [i,u] of [.08,.16,.24,.32,.39,.53,.62,.76,.84,.94].entries()){
    const dx=x+w*u,dy=y+h*(.56*u+.086*sin(7*u))
    const size=abs(w)/192*(1.42-u*.6),dir=Math.sign(w)
    const spread=1.13+.38*sin(i*2.7+x),lift=.91+.51*cos(i*2.4+x)
    spray(pen(dx,dy+3,dir*size*spread,size*lift),cedar,3,i%3!==1)
    spray(pen(dx,dy-8*size,dir*size*1.18,-size*lift),cedar,3,i%3===0)
    if(i%3===0)spray(pen(dx,dy-2*size,-dir*size,.93*size),cedar,3,true)
    spray(pen(dx,dy-(7+6*sin(i*3+x))*size,dir*size*1.1,size*lift),cedar,4,i%2===0)
    if(i>6&&x<703)spray(pen(dx,dy-10*size,dir*size,size),sun,i===9?5:4,true)
    if(i%3!==1){
     const ux=dx+dir*size*spread*22,vy=dy+size*lift*14
     spray(pen(ux,vy,dir*.67,size*.72),cedar,3,i%2===1)
     spray(pen(ux+12*dir,vy+4,dir*.66,.53),cedar,4,false)
    }
    if(i%3!==2)spray(pen(dx+dir*size*17,dy-8*size-lift*size*7,dir*.8,-.83),cedar,3,false)
   }
   const q=pen(x+w*.49,y+h*.70,w/139,h/71)
   spray(q,cedar,4,true)
  }
  for(const [x,y,w,h,k] of [[134,68,1.52,2,4],[212,76,1.07,1.67,4],[239,106,.87,1.5,5],[302,26,1.27,1.15,4],[295,104,1.22,1,5],[518,75,-1.21,1.77,3],[483,71,-.94,.72,4],[559,58,-.9,1.46,4],[746,156,1.27,1.3,4],[830,174,1,.65,3],[1514,90,-1,.85,3],[1565,57,-1.6,2,4],[1692,20,1.44,.71,4],[1760,26,1.82,1.61,5],[1971,93,1.2,.9,4]]){
   spray(pen(x,y,w,h),k===5?sun:cedar,k,true)
  }
  for(const [x,y,b] of [[128,2,1],[201,19,1],[243,44,1],[264,23,1],[300,63,1],[266,117,1],[569,100,-1],[523,107,-1],[457,56,-1],[403,54,-1],[1503,85,-1],[1737,14,1]]){
   spray(pen(x,y,b,.81),cedar,3,true)
   spray(pen(x+26*b,y+7,b*.71,.82),cedar,4,false)
  }
 }
 // Runners of moss cling to the underside of wet shelves. Anchor
 // each shrub to a broken face instead of ending in a straight cut.
 function outcrop(pen,x,y,w,h,lit){
  const {shrub,sun,cedar}=FernGrove
  const p=pen(x,y,w/100,.86)
  p('#112d3c',-1,-15,32,-22,67,-18,98,-15,93,3,81,4,74,17,65,14,59,22,48,13,42,15,31,9,11,16,3,28)
  p('#365568',2,2,16,-6,37,3,22,6,12,12,5,22)
  p('#254756',50,3,83,-8,91,-3,75,14,62,7,58,20,46,11)
  p('#537185',24,2,41,1,69,7,52,13,50,8,41,10)
  shrub(pen,x,y,w,h,lit?4:3,lit?sun:cedar)
  const shoots=floor(3+w/12)
  for(let i=0;i<shoots;i++){
   const dx=x+w*(i+seed(y+i))/shoots
   const a=pen(dx,y-4,1+.58*cos(i),.14+seed(i+x)**2*(x%3===0?1.07:.63))
   a('#0d3740',-5,-2,3,2,6,11,2,7,3,16,0,21,-3,12,-5,13,-4,7,-8,5)
   a(lit?'#3c763d':'#0b4a48',-6,-4,4,-5,5,6,1,4,-1,17,-3,7,-5,9,-4,4)
   a(lit?'#94af39':'#1e6253',-7,-3,2,-4,3,-1,-1,4,-1,1,-5,6,-4,0)
  }
 }
 // Each step has a deep, wet face below a cap of moss. Keep the
 // buttresses under the two sheets dark enough to separate the water.
 function ledge(pen,x,y,w,h,lit){
  const p=pen(x%2?x+w:x,y,(x%2?-1:1)*w/96,h/160)
  p('#0e2b42',-7,142,1,67,-1,22,14,-6,67,-10,89,1,97,61,94,80,105,129,89,153,37,157,22,169)
  p('#274757',-3,139,4,82,1,24,14,-2,67,-8,87,4,96,54,78,80,93,111,91,146,26,158)
  p('#36556c',3,36,14,1,58,-5,42,19,34,56,27,43,17,50,6,69)
  p('#4d677a',9,23,17,7,32,1,45,9,29,29,17,35,11,55)
  p('#758891',11,15,17,1,37,2,35,12,30,9,18,20,12,33)
  p('#193b54',53,-4,37,25,33,59,40,54,34,79,23,94,31,88,27,145,42,147,51,103,46,78,56,45,54,26,61,4)
  p('#37586a',55,43,61,5,85,6,93,56,76,73,70,56,65,61,62,90,53,77)
  p('#526c7f',51,55,64,14,83,17,87,36,73,35,63,52,61,39)
  p('#182f4b',14,146,29,91,7,116,21,74,10,39,28,66,21,91,39,63,31,108,22,135)
  p('#3e5d70',33,144,46,96,77,69,86,73,61,92,70,116,57,110,49,152)
  p('#557083',45,95,76,67,77,56,82,67,75,79,70,75,61,92,55,87)
  p('#15344d',65,139,78,123,73,104,91,83,81,108,88,114,94,141)
  if(lit){
   p('#afab90',8,19,18,12,29,13,21,22,16,21,12,33)
   p('#f1cb7b',8,22,13,14,22,13,18,16,15,16)
   p('#a89c83',67,23,81,16,84,30,79,25,72,35)
  }
  // The fractured patches under the rim follow one of two slants.
  for(let i=0;i<6;i++){
   const x0=x+(.14+seed(x+3*i)*.68)*w,y0=y+(.12+.12*i)*h
   const a=pen(x0,y0,i%3===0?-.76:1,.72+seed(i+x))
   a('#2c475a',-5,-4,4,-10,11,-7,8,1,6,11,1,6,-4,10)
   a('#4d6977',-5,-3,4,-11,10,-7,4,-8,-1,1,-3,7)
   a(lit&&i===0?'#d1b17d':'#758893',-7,-4,1,-13,10,-8,4,-8,-4,-2)
  }
 }
 // One profile for the glassy core, the following crests and the stray
 // drops. A ribbon leaves the lip nearly level, then narrows as it
 // accelerates and finally tears open in the air above the pool.
 function chute(x,y,lip,u,end,fan,key){
  const h=end-y,lane=[],spray=[]
  for(let j=0;j<=h;j++){
   const f=j/h,a=(Math.sqrt(.0144+3.52*f)-.12)/1.76
   const center=x+(u-x)*a+sin(f*5+key)*sin(f*Math.PI)*1.2
   const w=lip*(1-.24*sin(Math.PI*a))+(fan-lip)*f*f
   const flutter=(.47+.84*f)*(sin(j*.15+key)+.34*sin(j*.77))
   lane.push([center-w/2+flutter,w-flutter+sin(j*.31-key)*.63])
  }
  const n=round((lip+fan)*.51)
  for(let i=0;i<n;i++){
   const k=i+43*key
   const q=seed(k+11)
   const color=i%6
   const a=i%8===2?-.07-.16*q:i%8===6?1.03+.18*q:q
   spray.push({a,phase:seed(2*k+1),rate:(.81+.47*seed(k+54))*Math.sqrt(247/h),
    len:(.026+.099*seed(k+22)),w:color===0||color===4?4+seed(k)*5:1+seed(k)*1.7,
    tone:color===0?'#3276b0':color===4?'#a4dfff':color===3?'#c8f6ff':'#ffffff',
    opacity:color===0?.47:color===4?.46:.58+.38*seed(k+3)})
  }
  return {x,y,lip,u,end,fan,h,key,lane,spray}
 }
 // A single long fall, split at the top by a notch and again halfway
 // down where the west side strikes a jutting skirt of wet granite.
 const plume={
  head:chute(1280,-34,48,1251,50,84,7),
  right:chute(1289,38,9,1232,416,18,3),
  main:chute(1251,44,62,1147,476,133,2),
  silver:chute(1229,53,13,1108,470,30,8),
  side:chute(1208,58,34,1118,243,52,4),
  thread:chute(1187,66,6,1091,239,14,5),
  fan:chute(1107,244,47,1024,474,102,6),
  tail:chute(1139,249,15,1063,474,22,9),
  spill:chute(1078,259,8,986,453,18,1),
  over:chute(1038,599,45,1046,635,72,2),
  swift:chute(1101,605,64,1133,650,87,6),
  rill:chute(967,595,15,955,626,19,9)
 }
 const tide=['#225182','#366fa6','#478dc1','#66afe1','#88cdf6','#afe5ff','#d3f3ff','#ecffff','#fff']
 // The short side of the lip is in shade. The broad sunlit folds
 // change width and split into smaller ones after they leave the lip.
 function pour(g,run){
  const {box}=SceneRaster.pens(g)
  const {y,h,key,lane,lip}=run
  const count=lip<13?5:lip<32?9:19
  for(let j=0;j<h;j++){
   const [x,w]=lane[j],f=j/h
   let l=round(x)
   for(let i=1;i<=count;i++){
    const drift=sin(i*5.23+key+f*7.3)+.48*sin(i*13+key+f*26)
    const r=round(x+w*i/count+drift*w*.021)
    if(r<=l)continue
    const a=(i-.5)/count
    const rim=abs(a-.5)*2
    const light=3.2+sin(a*11.5+key+f*2.7)*1.48+cos(a*23+3.1*f)*.91+
     sin(i*1.4+key+f*6.31)*.85+drift*.57+2.2*max(0,1-j/24)+1.2*f-rim**3*2.3
    const k=round(min(8,max(0,light)))
    g.globalAlpha=(lip<14?.45:.9)*(1-.91*rim**5)*(1-f*f*.26)
    if(rim<.85||j<17||sin(j*.23+i)+.43*sin(j*.9)>-.62)
     box(l,y+j,r-l,1,tide[k])
    l=r
   }
  }
  // A few of the folds pull clear of the curtain. Leave a distinct
  // sliver of the blue rock between a stray thread and its parent.
  for(let i=0;i<lip*.88;i++){
   const a=seed(23*i+key)*1.38-.19
   const j0=round(seed(61*i+key+4)*h*.87)
   const j1=min(h,j0+round((.12+.27*seed(i+4))*h))
   for(let j=j0;j<j1;j++){
    const [l,w]=lane[j]
    const u=(j-j0)/(j1-j0)
    const x=l+w*a+sin(u*5+i)*1.48
    g.globalAlpha=sin(u*Math.PI)*(a>1||a<0?.32:.27)
    if(a>0&&a<1||sin(i+j*.57)<.67)box(x,y+j,i%6?1:2,1,i%5?'#e5fcff':'#174d7a')
   }
  }
  g.globalAlpha=1
 }
 // Cold spray catches the sky. Keep the foam confined to the foot
 // of each fall, with a broken, low rim further out in the current.
 function boil(g,x,y,w,h){
  const {box,oval}=SceneRaster.pens(g)
  g.save();g.translate(x,y);g.scale(1,h/w)
  const fog=g.createRadialGradient(0,-w*.24,1,0,-w*.24,w*1.12)
  fog.addColorStop(0,'#cbf8ffd5');fog.addColorStop(.38,'#a4dcff83');fog.addColorStop(1,'#70cffb00')
  box(-w*1.13,-w*1.45,2.26*w,1.64*w,fog)
  g.restore()
  for(let i=0;i<w*.72;i++){
   const u=seed(i+x)*2-1,b=1-u*u
   const rx=seed(i+17)*w*.054+2
   const x0=x+u*w*.77,y0=y-b*seed(i+y)*h*.29
   oval(x0,y0,rx,2+rx*.43,i%4?'#c8f3ff9e':'#ecffffae')
   box(x0-rx,y+seed(64+i)*6,rx*1.73,1+i%2,'#f4ffff9e')
  }
 }
 function cascadeFace(g,pen,p){
  const {boulder,shrub,sun}=FernGrove
  p('#143751',854,406,944,253,967,170,1088,54,1176,23,1239,-8,1661,0,1650,488,915,543)
  for(const step of [
   [1004,111,147,207],[1087,80,96,193,1],[1131,72,82,229],
   [1180,51,125,253],[1264,18,141,292,1],[1370,-8,137,210],[1476,-6,165,230],
   [889,258,111,217],[947,189,105,208,1],[1021,210,104,220],
   [1234,162,125,257],[1331,118,108,240],[1409,104,124,205],[1486,61,127,306]
  ])ledge(pen,...step)
  // Two sloping tongues of forest. Allow the sheer faces between
  // them to read as one cliff instead of a staircase of platforms.
  p('#104849',874,309,885,245,934,205,970,126,1035,94,1087,44,1128,34,1174,42,1165,82,1114,73,1090,102,1083,135,1068,109,1029,141,1003,141,977,188,949,209,934,258,900,273)
  for(const [x,y,w,h,lit] of [
   [837,330,100,83],[918,241,72,69],[947,181,96,74],[991,141,75,64,1],[1015,108,104,37,1],[1071,74,81,32,1],[1103,69,74,26],
   [917,258,64,22],[1018,226,62,33],[1036,218,44,18,1],[1092,96,51,18],
   [1253,46,84,41,1],[1292,23,132,41,1],[1358,32,93,77],[1402,62,126,113],[1483,81,127,107],
   [1286,169,77,49],[1330,137,87,33,1],[1397,121,94,71]
  ])outcrop(pen,x,y,w,h,lit)
  p('#22415b',951,212,991,197,1028,208,1009,231,1012,256,991,247,978,266,966,239,946,263)
  p('#365771',955,219,987,201,1007,215,989,224,993,244,980,240,971,256,972,229,959,237)
  p('#4d677a',936,251,947,213,994,185,1034,200,1011,208,992,207,987,218,968,217,959,225,956,240)
  p('#9a987b',941,229,953,206,990,184,1024,193,1007,198,986,197,964,214,963,208)
  p('#e3c281',950,212,963,197,989,184,1009,190,985,190,974,200,963,200)
  p('#ffe596',963,198,990,184,976,197,973,193)
  p('#abac95',986,225,1001,208,1009,208,1003,216,1003,230,997,238,995,219)
  for(const step of [[1229,257,124,234,1],[1334,171,144,258],[1443,239,135,180],[957,336,94,130],[1016,356,95,103]]){
   ledge(pen,...step)
  }
  p('#386070',1322,323,1315,273,1321,231,1365,184,1397,151,1425,163,1386,203,1375,205,1350,289,1352,224)
  p('#69828a',1316,291,1320,230,1365,183,1380,178,1350,209,1338,242,1333,235)
  p('#a4a687',1337,212,1376,169,1383,179,1359,196,1351,212,1343,210,1338,224)
  p('#174042',1232,318,1237,257,1286,220,1330,191,1434,130,1495,126,1514,155,1428,178,1376,195,1363,208,1348,201,1297,265,1277,254,1263,271)
  for(const [x,y,w,h,lit] of [
   [911,411,72,68],[950,383,62,83],[984,358,62,45,1],[1246,259,47,34],[1271,243,66,34,1],[1312,209,82,55],[1370,183,63,41],
   [1410,179,126,75],[1499,218,113,97],[1353,337,93,46],[1417,315,138,103]
  ])outcrop(pen,x,y,w,h,lit)
  for(const [x,y,w,h] of [[845,366,75,33],[992,256,41,32],[903,233,64,31],[1458,283,91,64],[1365,226,66,32],[1276,72,53,38]]){
   const a=pen(x,y,w/45,h/40)
   a('#204356',1,11,3,-14,14,-23,24,-29,43,-35,32,-12,12,-9,11,6)
   a('#506d77',4,-10,12,-24,23,-28,37,-32,23,-19,11,-12)
   a('#88958d',8,-16,16,-26,27,-29,18,-20,16,-22)
  }
  // Cool recessed stone sits well behind the white water. An oblique
  // seam on either side joins the two halves of the broken wall.
  p('#102f46',976,474,1026,365,1060,251,1092,163,1149,78,1208,27,1302,5,1289,136,1242,275,1227,409,1211,491)
  p('#1d4462',1053,308,1070,241,1114,143,1097,217,1128,180,1091,303,1079,373,1068,342)
  p('#305a77',1084,221,1099,141,1115,96,1137,86,1118,125,1109,134,1112,139)
  p('#436783',1120,123,1133,96,1166,64,1157,94,1148,90,1136,101)
  p('#235278',1184,247,1235,129,1217,208,1191,264,1176,419,1156,404)
  p('#113d55',1261,307,1232,289,1230,233,1256,175,1265,89,1301,51,1286,171)
  p('#497285',1280,145,1297,94,1298,56,1313,26,1271,54,1268,121,1276,98)
  p('#648ca1',1263,185,1276,109,1270,120,1273,87,1287,52,1278,119)
  p('#8abdc9',1289,92,1290,64,1302,56,1295,72)
  p('#22506e',1220,362,1240,284,1244,270,1248,296,1242,325,1251,335,1246,399)
  p('#3f6678',1233,389,1237,353,1258,298,1252,342,1264,313,1254,369)
  p('#658695',1245,351,1257,300,1262,297,1255,343)
  p('#6992a2',1236,375,1240,340,1247,323,1240,369)
  p('#0b2c42',1196,371,1201,310,1219,265,1225,183,1244,138,1246,114,1267,56,1262,111,1248,184,1229,248,1241,240,1231,306)
  p('#1d4265',1206,342,1213,279,1227,254,1239,215,1236,253,1220,288,1218,321)
  p('#1c5172',1230,227,1238,160,1253,101,1254,166,1246,198)
  p('#417497',1233,189,1238,158,1249,126,1241,170,1242,194)
  p('#32648a',1203,312,1217,283,1217,295,1228,274,1223,300,1217,303,1210,327)
  p('#214967',1239,205,1258,138,1283,87,1289,96,1258,173,1269,189,1251,213)
  p('#6790a1',1238,201,1251,165,1267,152,1253,176,1248,175)
  p('#8bb0b8',1253,163,1265,150,1261,160)
  // A narrow flume disappears around the corner. The crest is
  // oblique, broken by a tooth at the right and a low spur at left.
  p('#193542',1096,102,1111,23,1198,-19,1284,-16,1251,18,1217,61,1181,91)
  p('#385a6a',1153,52,1187,7,1227,-9,1267,-1,1251,20,1225,13,1206,29,1195,21,1171,47)
  p('#527082',1191,28,1208,2,1236,2,1227,30,1218,21,1214,41)
  shrub(pen,1121,40,80,64,3)
  shrub(pen,1172,25,59,38,4,sun)
  pour(g,plume.head)
  p('#254969',1120,124,1132,66,1160,48,1214,26,1260,14,1215,56,1175,69,1141,117)
  p('#40657b',1136,94,1141,61,1168,49,1206,49,1174,67,1168,63,1151,77)
  p('#7c9ea2',1143,68,1149,52,1184,42,1217,40,1195,53,1159,56)
  shrub(pen,1125,59,65,37,4,sun)
  p('#256289',1170,72,1196,42,1230,46,1261,27,1297,27,1286,53,1214,74)
  boulder(pen,1265,49,70,46,false)
  shrub(pen,1281,14,71,37,4,sun)
  p('#75cfe7',1173,68,1196,52,1213,54,1228,40,1240,44,1257,32,1289,29,1293,43,1266,58,1208,72)
  p('#dcfcff',1177,68,1191,57,1203,58,1224,52,1218,56,1242,46,1261,47,1281,36,1293,43,1260,51,1213,62,1202,68)
  pour(g,plume.right)
  pour(g,plume.main)
  pour(g,plume.silver)
  pour(g,plume.side)
  pour(g,plume.thread)
  p('#143e50',1284,134,1292,76,1300,32,1320,26,1341,93,1322,121)
  p('#3f6270',1288,119,1296,62,1302,33,1311,29,1323,88,1314,99,1310,72,1303,92,1306,56)
  p('#628896',1297,81,1302,36,1312,30,1317,56,1310,42,1304,48)
  outcrop(pen,1287,37,48,19,true)
  p('#153b51',1265,248,1279,137,1293,107,1319,109,1306,152,1310,176,1290,216)
  p('#316071',1267,234,1273,168,1297,125,1290,153,1297,146,1289,185,1278,212)
  p('#5e8590',1271,192,1275,149,1293,118,1298,124,1284,141,1284,158)
  p('#7ca2a4',1275,168,1276,142,1289,125,1282,145)
  outcrop(pen,1282,119,48,24,false)
  boil(g,1240,49,39,28)
  // A wedge intercepts the shorter fall. Its shadow continues down
  // into the recess behind the long sheet on the right.
  p('#0e364d',941,451,1021,323,1034,257,1082,229,1114,235,1147,228,1155,250,1134,339,1091,414,1061,466)
  p('#234d68',1021,382,1041,272,1072,246,1102,241,1082,314,1072,297,1056,348,1048,325)
  p('#50819b',1028,317,1040,259,1084,233,1106,240,1055,259,1042,280)
  p('#90b5bf',1035,269,1050,250,1080,235,1105,237,1078,248,1060,247)
  p('#285881',1097,371,1112,283,1134,245,1154,244,1126,329,1128,310)
  p('#4b7b90',1101,335,1126,259,1148,246,1132,292,1123,287)
  p('#0e354b',1009,393,1020,337,1035,323,1056,303,1045,364,1024,379)
  p('#517482',1016,353,1023,312,1031,301,1028,337,1040,304,1048,311,1035,345)
  boulder(pen,1014,299,52,46,false)
  shrub(pen,1002,278,49,32,3)
  p('#52a7cb',1065,271,1080,241,1118,234,1148,237,1157,248,1127,260,1095,255)
  p('#abe6f6',1068,265,1085,242,1104,246,1134,236,1148,236,1155,250,1136,251,1126,250,1108,257,1093,253)
  pour(g,plume.fan)
  pour(g,plume.tail)
  pour(g,plume.spill)
  boil(g,1114,239,51,64)
  // A stone tooth breaks the white edge, pinning the spray to rock.
  p('#184265',1101,255,1112,242,1118,243,1124,248,1110,258,1106,276,1103,261)
  p('#5184a6',1103,258,1113,240,1120,244,1114,245,1111,253)
  p('#a6c9d4',1107,248,1113,241,1116,242)
  p('#103c56',1126,313,1134,278,1155,236,1162,240,1161,259,1157,289,1144,318,1148,295)
  p('#2c5f7c',1132,298,1148,252,1156,235,1160,244,1156,274,1148,266,1142,287)
  p('#7198a6',1140,278,1148,250,1156,236,1152,255,1145,260)
  p('#a4c4ca',1157,233,1162,232,1155,247,1154,241)
  p('#457696',1073,269,1081,243,1095,232,1084,264,1086,252)
  p('#71b7ca',1075,261,1080,243,1092,233,1084,245)
  outcrop(pen,1049,247,31,18,false)
  p('#173f55',950,417,988,316,1012,327,991,359,980,423)
  p('#365872',959,401,982,328,994,323,986,358,980,359,977,381)
  p('#74959b',964,373,977,349,983,355,975,363)
  shrub(pen,945,374,44,31,4,sun)
  // A darker foothill and a few half-submerged stones silhouette
  // the pale air at the bottom. The pool begins behind the bridge.
  p('#0c4563',906,463,973,447,1071,464,1177,451,1266,456,1285,518,916,508)
  p('#227d9b',930,483,1005,462,1077,472,1146,456,1204,450,1254,478,1183,485,1108,480,1015,493)
  p('#55b5c4',976,481,1010,468,1038,471,1131,455,1177,462,1198,472,1160,480,1083,484)
  boil(g,1140,473,127,143)
  boil(g,1029,469,95,93)
  boil(g,989,454,42,31)
  boil(g,1229,417,39,35)
  boulder(pen,1209,452,58,42,false)
  boulder(pen,1225,480,67,57,false)
  shrub(pen,1223,440,48,30,3)
  boulder(pen,930,458,57,65,false)
  boulder(pen,957,472,51,28,false)
  shrub(pen,933,421,38,22,4,sun)
  p('#b1edfc',976,472,1002,470,1014,472,993,475,973,474)
  p('#93ccee',1184,457,1225,451,1247,451,1216,455)
 }
 function brook(g,p,pen){
  const {box,oval}=SceneRaster.pens(g)
  const {boulder}=FernGrove
  const depth=g.createLinearGradient(0,483,0,720)
  for(const [z,c] of [[0,'#165785'],[.24,'#0d3c63'],[.52,'#08617e'],[.75,'#008d97'],[1,'#22ac9e']])depth.addColorStop(z,c)
  p(depth,882,483,1234,483,1450,720,655,720)
  p('#17426297',865,529,925,545,956,584,937,644,895,652,881,669,830,679,839,691,733,718,650,720)
  p('#103d5da3',1267,529,1215,564,1186,635,1224,636,1214,651,1306,669,1279,685,1391,716,1454,720)
  // Ragged columns of reflected sky reappear beyond the bridge shadow.
  for(const [x,y,w,h] of [[985,542,55,54],[1094,539,102,60],[994,643,67,84],[1127,652,126,73],[1223,667,68,60]]){
   for(let i=0;i<h;i++){
    const f=i/h
    const band=round(3+w*seed(x+i)*(.15+.34*(1-f)))
    const dx=round(w*(seed(y+i)-.5)*.56+sin(f*12+x)*9)
    g.globalAlpha=(1-f)*(.15+seed(y*13+i)*.34)
    box(x+dx-band*.5,y+i,band,1,i%3?'#8fdef6':'#e7fbff')
   }
  }
  g.globalAlpha=1
  // Break the reflected light into horizontal runs. Leave a breathing
  // space of jade under the little tumble below the trestles.
  for(let i=0;i<625;i++){
   const y=532+188*seed(i+11),w=118+(y-532)*.95
   const dx=seed(i+52)*2-1,x=1060+dx*w
   const reflect=abs(dx)<.4&&i%4===1
   const tone=reflect?'#b5e9ff65':i%3?'#0a35582c':'#65d9e048'
   box(x,y,3+seed(i+93)*27,1+i%2,tone)
  }
  for(let i=0;i<140;i++){
   const y=656+65*seed(i+38),x=1045+(seed(i+59)-.5)*(203+2.34*(y-652))
   const tint=i%2?'#d0ffff58':'#73ffe632'
   box(x,y,7+seed(i+3)*29,1,tint)
   if(i%3===1)box(x-4,y+1,9,2,tint)
  }
  // At the foot of the bridge the current gathers into a shallow tongue
  // over one diagonal shelf. A tilted stone turns its faster half.
  p('#14435c',897,606,996,596,1033,599,1118,606,1209,586,1224,628,1150,650,1076,641,1022,631,947,627)
  p('#0c7391',926,588,983,591,1038,596,1094,596,1149,603,1177,591,1216,603,1160,623,1112,609,1075,616,1010,600,951,599)
  p('#56adc7',944,597,978,591,1012,598,1057,592,1073,602,1112,598,1153,605,1138,613,1081,606,1052,608,990,603)
  p('#93dff0',949,596,987,593,1015,601,1061,596,1081,604,1131,600,1113,605,1088,609,1044,600,985,604)
  p('#145773',1133,604,1178,589,1200,590,1237,618,1207,643,1164,648)
  p('#257490',1145,605,1164,597,1177,597,1164,619)
  pour(g,plume.rill)
  pour(g,plume.swift)
  pour(g,plume.over)
  for(const [x,y,w,h] of [[966,631,54,37],[1059,640,37,28],[1164,659,89,58],[1226,671,53,32]]){
   oval(x+w*.46,y+2,w*.63,4,'#0b5162')
   boulder(pen,x,y,w,h,true)
   box(x+3,y,w*.62,2,'#b8ebff')
  }
  boil(g,1036,636,58,28)
  boil(g,1129,647,65,37)
  p('#084966',1052,651,1065,641,1110,650,1156,652,1174,661,1138,659,1142,666)
  p('#247a8a',1054,648,1088,643,1112,649,1131,649,1138,660,1113,655,1115,661)
  p('#7ac7c7',1058,651,1083,647,1127,656,1143,651,1155,653,1136,661,1104,657)
  p('#b4edf4',1046,644,1084,639,1092,644,1104,646,1121,642,1103,649,1085,645,1080,643)
  p('#cdfeff',1074,654,1104,649,1122,654,1111,652,1090,654,1083,653)
  for(const [x,y,w] of [[951,628,74],[1062,638,41],[1166,659,88],[946,635,69],[1134,652,41]]){
   for(let i=0;i<11;i++){
    const k=seed(x+y+i)
    box(x+k*w,y+sin(k*Math.PI)*3+seed(i)*4,min(3+w*.25,w*(1-k)),1,i%3?'#a1e2f1c1':'#c9f5ff')
   }
  }
 }
 // The timber bridge seats on two banks. Faces go down first, with
 // the end grain of the decking and both rows of spikes over them.
 function crossing(g){
  const {box,line,oval,dot,noise}=SceneRaster.pens(g),shape=SceneRaster.shape(g)
  const ink='#1b1826'
  const gap=g.createLinearGradient(0,527,0,592)
  gap.addColorStop(0,'#001329fc');gap.addColorStop(.48,'#012046b2');gap.addColorStop(1,'#04345600')
  shape(0,0)(gap,883,519,1255,519,1250,563,1222,582,1191,576,1173,586,977,573,899,589)
  for(const [x,dir] of [[875,1],[1259,-1]]){
   const p=shape(x,519,dir,1)
   p(ink,-20,-2,24,-2,27,65,17,77,-20,71)
   p('#432736',14,0,22,2,24,64,13,74)
   box(x-16,520,31,71,'#64352a');box(x-14,525,16,60,'#975737')
   box(x-14,526,5,45,'#cc7a48');box(x-15,529,2,38,'#e7a154')
   for(let j=0;j<22;j++)box(x-12+noise(x+j)*24,523+noise(187+j)*37,1,5+19*noise(j),j%2?'#3d1a235e':'#ffbc5f69')
   p(ink,6,31,43,3,83,4,17,52,9,51)
   p('#744031',11,33,44,6,73,6,14,48)
   p('#462536',16,43,72,3,78,4,16,49)
   p('#d48243',9,32,41,7,47,7,10,36)
   p('#462b35',23,30,36,19,48,14,31,26)
   for(const y of [527,562]){
    box(x-19,y,37,9,ink);box(x-17,y+1,33,5,'#4c4244')
    dot(x-16,y+1,'#c79053',20);dot(x-16,y+2,'#fbc271',7)
    for(const u of [x-11,x+10]){
     oval(u,y+4,3,3,ink);oval(u,y+3,2,2,'#81625b');dot(u-1,y+2,'#ffe28f',2)
    }
   }
   p('#103739',-29,73,-12,60,2,66,8,60,21,70,13,77,-10,78)
   p('#406334',-24,70,-13,60,-3,62,2,67,9,60,18,70,11,69,5,73,-7,69)
   p('#aab630',-22,68,-12,59,-5,61,-10,64,-11,66)
   for(let j=0;j<72;j++){
    const u=x-21+41*noise(j+x),v=582+noise(27+j)*13-2*sin(u*.35)
    const c=j%3?'#164328':'#122e32'
    box(u,v,3+noise(117+j)*6,3,c)
    box(u+2,v-1,4,2,j%3?'#596f2e':'#9aa731')
    if(j%4===0)dot(u+2,v-2,'#dac734',2)
   }
  }
  box(812,506,512,30,ink);box(815,515,505,18,'#542734');box(817,519,503,9,'#824332')
  box(817,517,504,3,'#281b26');box(819,529,501,2,'#b05e34')
  for(let i=0;i<126;i++){
   const x=818+round(noise(i)*474),y=518+floor(noise(i+1)*13)
   dot(x,y,i%3?'#331c25a8':'#db823a95',2+noise(i+23)*26)
  }
  for(const x of [833,875,919,1215,1259,1300]){
   oval(x,525,5,5,ink);oval(x,524,3,3,'#66545a')
   dot(x-2,522,'#ffca76',4);dot(x-2,523,'#ffe099',2)
  }
  const end=[810,835,854,879,900,923,940,961,985,1003,1022,1043,1067,1087,1110,1129,1153,1175,1193,1215,1238,1262,1281,1305,1325]
  const face=['#935337','#95503e','#a55c3d','#824436']
  const wood=['#d88b48','#dfa25e','#eeaa56','#efb15e','#d38849']
  for(let i=0;i<end.length-1;i++){
   const x=end[i],w=end[i+1]-x,u=(1067-x)*.1,y=506+round(noise(i)*2)
   const a=shape(x,y)
   a(ink,-1,10,-1,0,u-1,-18,u+w+2,-18,w+1,0,w+1,10)
   a(wood[i%5],0,-1,u,-16,u+w-3,-16,w-2,-1)
   a('#ffcb73',1,-2,u+1,-16,u+5,-16,6,-2)
   a('#aa522e',w-5,-2,u+w-6,-16,u+w-3,-16,w-3,-2)
   for(let j=0;j<9;j++){
    const z=round(noise(50+i*9+j)*(w-7))+3,v=round(noise(23*i+j)*10+2)
    line(x+z+u*v/16,y-v,x+z+u*(v+4)/16,y-v-4,j%2?'#ffe292aa':'#995331bb')
   }
   box(x,y-1,w-2,9,face[i%4]);box(x,y-2,w-2,2,'#ffca69')
   dot(x+1,y-2,'#ffe698',w*.48)
   for(const z of [4,w-6]){
    box(x+z,y+2,1,4,'#5d3231');dot(x+z+1,y+3,'#c27745',3)
    const a=x+z+u*.31
    box(a,y-6,3,2,'#452730');dot(a,y-7,'#ffecb9',2)
   }
   if(!(i%3))line(x+6,y+7,x+8,y+3,'#46202b')
  }
 }
 // Each crest stretches with speed. Carry the cut between neighbouring
 // folds down the very same paths as the stationary blue water.
 function falling(g,run,t){
  const {lane,spray,h,y,lip,key}=run
  // Broad, passing ribs of moving light change the shape of the
  // sheet. The dark cuts elongate just like the white ones.
  for(let i=0;i<lip*.32;i++){
   const k=key*41+i
   const age=(seed(k)+t*(.8+.31*seed(k+19))*Math.sqrt(237/h))%1
   const a=seed(k+96)
   const j0=round(h*age*(.12+.88*age))
   const len=round(2+(age*.21+.052)*h*(.6+.44*seed(k+34)))
   g.globalAlpha=(.34+.28*seed(k+7))*min(1,age*9,(1-age)*6)
   g.fillStyle=i%4===0?'#195d95':i%4===1?'#78caff':'#e4ffff'
   const shift=.056*sin(19*k+age*7)
   const breadth=(.054+seed(17+k)*.13)*(.61+age*.59)
   for(let j=0;j<len&&j<=j0;j+=3){
    const z=j/len
    const [l,w]=lane[j0-j]
    const r=w*breadth*(.17+3.3*z)*(1-z)
    const x=l+(a+z*shift)*w
    g.fillRect(round(x-r*.48),y+j0-j,max(1,round(r)),3)
   }
  }
  for(const crest of spray){
   const {phase,rate,len,a,tone,opacity,w}=crest
   const f=(phase+t*rate)%1
   const j0=round(h*f*(.12+.88*f))
   const length=2+round(h*len*(.11+.89*f))
   const fade=min(1,11*f,10*(1-f)),k=a<0||a>1
   g.globalAlpha=opacity*fade*(k?.65:1)
   g.fillStyle=tone
   const step=j0<h*.23?2:3
   for(let j=0;j<length;j+=step){
    const n=j0-j
    if(n<0)break
    const [l,span]=lane[n]
    const trail=j/length
    const x=l+a*span+sin(phase*46+f*7-trail)*min(5,f*lip*.2)
    const breadth=k?1:w*(1-trail)*(.45+.78*f)
    if(k&&j%5>2)continue
    g.fillRect(round(x),n+y,max(1,round(breadth)),step)
   }
  }
 }
 const foam=[
  // Across the wet spur, the plunge pool and the three tongues of the sill.
  [1118,240,43,53,51],[1141,471,90,94,92],[1030,469,59,68,68],[1226,417,21,18,13],
  [1037,634,26,13,16],[1125,646,42,20,25]
 ]
 // Stamp small overlapping lobes instead of drawing hundreds of
 // individual ellipses in the pool every frame.
 let puffs
 function puff(k){
  const c=document.createElement('canvas')
  c.width=58;c.height=36
  const {oval}=SceneRaster.pens(c.getContext('2d'))
  for(let i=0;i<15;i++){
   const x=9+seed(i+73*k)*39
   const y=16+seed(i+125*k+5)*11-7*(1-abs(x-28)/24)
   oval(x,y,6+4*seed(k+i),5+5*seed(k-i),i%3?'#cdf1ff7e':'#eaffff78')
  }
  return c
 }
 function cascade(g,s,v,t,night){
  const {box}=SceneRaster.pens(g)
  const wind=s.rain||0
  const white=night?'#b8ebff':'#f6ffff'
  puffs??=[puff(1),puff(2),puff(3),puff(4)]
  for(const run of Object.values(plume))falling(g,run,t)
  for(const [x,y,w,h,n] of foam){
   for(let j=0;j<n;j++){
    const i=j+x
    const phase=(seed(4*i+14)+t*(.95+1.42*seed(23*i))*Math.sqrt(36/h))%1
    const a=seed(i+y)*2-1
    const dx=a*(.52*w+phase*h*.97)
    const dy=4*phase*(1-phase)*h*seed(i*3)*(.23+.77*abs(a))
    g.globalAlpha=.91*(1-phase**2)
    box(x+dx,y-dy,1+j%2,1+3*abs(.5-phase),white)
   }
   for(let j=0;j<n/3;j++){
    const phase=(seed(y+j*23)+t*(.57+.69*seed(x+j)))%1
    const a=seed(x+4*j)*2-1
    const dx=a*w*(.69+phase*.39)
    const dy=phase*h*(.1+seed(27*j)*.76)*(1-a*a)
    const r=2+(h*.14+4)*phase
    g.globalAlpha=.32*sin(phase*Math.PI)
    g.drawImage(puffs[j%4],round(x+dx-r),round(y-dy-r),round(r*2.3),round(r*1.89))
    g.globalAlpha=.69*(1-phase)
    box(x+dx-3,y+2+8*phase,r*1.6,1+phase,white)
   }
  }
  // A few veils shed by the largest impact drift out over the low
  // shoulder. Their lee side tears away in the breeze.
  for(let i=0;i<8;i++){
   const f=(i*.61+t*(.24+seed(i)*.17))%1
   const x=1149-133*seed(i)-f*(53+31*wind),y=466-f*(38+41*seed(i+2))
   const r=34+f*41
   g.globalAlpha=(.13+.048*wind)*sin(f*Math.PI)
   g.drawImage(puffs[i%4],round(x-r),round(y-r*.63),round(r*2.2),round(r*1.34))
  }
  // The moving bars below the bridge approach the lip together,
  // split round the rocks, then widen on their way down the pool.
  for(let i=0;i<109;i++){
   const near=i<64
   const f=(seed(i)+t*(.47+seed(i+7)*.46))%1
   const a=seed(i*3+1)-.5
   const x=(near?1091:1077)+a*(near?163+157*f:182)+sin(f*7+i)*5
   const y=near?654+f*69+sin(a*9)*2:541+f*(58+12*a)
   g.globalAlpha=sin(f*Math.PI)*(near?.77:.51)*(.39+seed(i*13)*.64)
   box(x,y,(near?6:4)+seed(i+2)*15,1+i%2,near?'#bcf6f1':'#9ae0fd')
  }
  g.globalAlpha=1
 }
 function banks(g,pen,p){
  const {shrub,boulder,sun,cedar,shade}=FernGrove
  const {box}=SceneRaster.pens(g)
  p('#0c303b',0,417,345,457,602,400,760,376,838,419,934,448,958,485,897,543,940,622,846,663,782,687,728,720,0,720)
  p('#0a313e',1174,495,1278,445,1372,344,1474,254,1836,315,2160,226,2160,720,1386,720,1320,694,1289,649,1241,603)
  // The shorter trees fall away downhill. The dark pocket at the
  // bell keeps its rope and the player's reaching hand legible.
  for(const [x,y,w,h,lit] of [
   [0,490,159,93],[222,472,123,54],[330,504,137,77,1],[424,477,113,81,1],
   [515,459,81,53],[710,430,128,82],[782,444,120,89,1],[842,478,87,49],
   [1237,479,120,64],[1293,407,114,78],[1405,359,137,85,1],[1481,326,132,74],
   [1715,368,135,109],[1899,332,145,91,1],[2029,310,137,84]
  ])shrub(pen,x,y,w,h,lit?5:3,lit?sun:shade)
  for(const [x,y,w,h,b] of [[1846,284,51,287,24],[1895,306,84,310,-19],[104,517,107,530,-38],[673,463,128,467,22],[1696,381,159,389,4]]){
   redcedar(g,pen,x,y,w,b)
  }
  crowns(pen)
  const cross=Alpine.rooms.ravine.trail.cross,dapple=SceneRaster.dapple(seed)
  for(const [x,y,w,h,lit] of [[46,538,106,50],[139,534,154,78],[591,470,65,71],[654,466,94,54],[707,478,61,57],[1472,410,146,62],[1595,385,95,34,1],[1708,377,82,56],[1881,342,96,50]]){
   shrub(pen,x,y,w,h,lit?5:3,lit?sun:cedar)
  }
  for(const [left,right] of [[0,881],[1260,2160]]){
   for(let x=left-40;x<right;x+=67){
    const [y,w]=cross(x*.75),base=round((y-w)*4/3)
    const lit=x>=193&&x<530||x>=763&&x<850||x>=1480&&x<1621||x>=2016
    if(x<1249||x>1440)shrub(pen,x,base-7,88+15*sin(x),24+37*seed(x+1),lit?4:3,lit?sun:cedar)
    if(seed(x+4)>.30)boulder(pen,x+19,base+4,31+seed(x+9)*54,18+seed(x+55)*27,lit)
    boulder(pen,x-6,base+1,17+seed(x+120)*30,11+seed(x+15)*15,lit)
   }
   // Eroded earth along the downhill verge. Follow the actual grade
   // and taper it to nothing at the shoulders of the bridge.
   for(let x=left;x<right;x+=2){
    const [y,w]=cross(x*.75),base=(y+w)*4/3
    const end=base+13*dapple(x/19,2)+7*dapple(x/7,4)
    box(x,base-31,2,60+13*cos(x*.056),'#342b38')
    box(x,base-19,2,end-base+38,'#5d3a38')
    box(x,base-23,2,end-base+31,'#85513e')
    box(x,base-8,2,end-base+9,'#b16948')
    if(dapple(x/13,base/6)>.24)box(x,end+5,2,6,'#bc764d')
   }
   for(let x=left-23;x<right;x+=29){
    const [y,w]=cross(x*.75),base=(y+w)*4/3
    const k=seed(x+67)
    if(k>.36)shrub(pen,x,base+43,56,24+15*seed(x*7),k>.83?4:3,k>.83?sun:cedar)
    else boulder(pen,x,base+32,32+seed(x+3)*21,17+seed(x)*14,false)
   }
   // Stagger the fern beds along both banks. Leave the tops of some
   // rocks bare and in sun where the water has washed off the moss.
   for(let z=0;z<5;z++)for(let x=left-12;x<right;x+=85){
    const [y,w]=cross(x*.75),base=(y+w)*4/3
    const a=x+21*cos(11*z+x),b=round(base+63+53*z+29*seed(x-z))
    if(b>784||b>565&&(a>914-(b-561)*.96&&a<1130+(b-561)*1.34))continue
    const lit=sin(x*.02+b*.01)>.5
    if(seed(x+z*4)>.68)boulder(pen,a,b,102+27*seed(b),44+29*seed(x+5),lit)
    else shrub(pen,a,b,109,54+23*cos(a),lit?4:3,lit?sun:cedar)
   }
  }
  for(const [x,y,w,h,lit] of [[769,674,117,83,1],[817,636,85,55],[887,628,78,41],[876,591,45,36],[733,700,77,63],[648,727,114,79],[1217,610,69,41],[1251,620,115,62,1],[1287,670,130,83],[1345,707,77,62,1],[1392,725,161,120]]){
   boulder(pen,x,y,w,h,lit)
   if(lit)shrub(pen,x-12,y-h*.74,w*.59,h*.47,4,sun)
  }
  const wet=['#102b3e','#20394f','#25495a','#416982','#748487','#9a9776','#d8bf7e','#ffdc99']
  for(const [x,y,w,h] of [[214,694,89,27],[318,692,91,50],[369,666,51,46],[465,708,84,63],[714,705,79,39],[1515,660,112,79],[1582,620,84,53],[1678,664,64,63],[1802,598,86,44],[1973,676,91,49]]){
   boulder(pen,x,y,w,h,false,wet)
   if(x%2)shrub(pen,x-23,y-h*.65,w*.82,h*.51,3,cedar)
  }
  for(const [x,y,w,h] of [[74,682,99,46],[312,708,130,40],[485,643,63,36],[607,693,114,63],[697,728,85,55],[1257,596,93,29],[1410,635,65,22],[1534,704,134,36],[1583,585,43,15],[1637,573,84,37],[1780,660,72,39],[1931,697,73,41],[2070,610,115,76]]){
   shrub(pen,x,y,w,h,3,cedar)
  }
  for(const [x,y,w,h] of [[557,635,79,26],[281,681,56,24],[708,669,47,22],[1564,525,57,20],[1556,622,48,17],[1444,379,55,31],[1476,376,49,34],[1524,361,80,24],[1783,586,72,32],[2118,606,56,39]]){
   FernGrove.moss(g,x,y,w,h)
  }
  // Little stones settle in the eddies under larger ones. Wet lines
  // belong at their feet, never across the bank.
  for(const [x,y,w,h] of [[648,720,66,27],[703,711,67,35],[769,688,65,23],[831,677,57,30],[859,669,39,18],[900,641,53,24],[933,637,26,14],[1205,597,37,17],[1248,630,26,15],[1285,666,52,36],[1316,683,38,17],[1367,704,48,20]]){
   box(x-2,y,w+5,3,'#072e45')
   boulder(pen,x,y,w,h,h>19)
   box(x+w*.25,y,w*.4,1,'#8fdcd4')
  }
  // The two patches of lupine have spread into the gaps between roots.
  const {line}=SceneRaster.pens(g)
  for(const [x,y,h,k] of [[329,498,48,0],[344,501,68,1],[359,494,44,1],[371,490,54,0],[1950,332,59,0],[1970,330,43,1],[1913,657,45,0],[1927,656,76,1],[1949,672,58,0]]){
   line(x,y,x+4,y-h,'#142936',3)
   line(x+1,y-4,x+4,y-h,'#759339',1)
   const bloom=flower(k,round(h*.64))
   g.drawImage(bloom,x-4,y-h,16,bloom.height)
   shrub(pen,x-17,y,39,22,4,x<400?sun:cedar)
  }
  const {plants}=LakeFerns.stand([
   [103,31,23,9,51,10,15,1],[104,127,42,171,24,12,17,2],
   [111,109,65,61,13,10,14,3],[121,169,37,207,70,11,16,1],
   [115,36,43,30,105,12,13,2],[115,106,67,158,77,8,11,2]
  ])
  for(const [x,y,w] of [[-98,611,242],[126,469,129],[462,426,139],[563,617,217],[711,431,112],[1411,378,128],[1466,556,234],[1714,324,116],[1864,626,198],[2031,582,286]]){
   for(const {art} of plants)g.drawImage(art,x,y,w,round(w*.54))
  }
 }
 function dappling(g){
  // Let broad shadows hold, with broken colour where light filters
  // between the boughs. Keep the lake aperture and falls clear.
  const shade=SceneRaster.dapple(seed)
  const strips=[[0,0,857,517],[905,64,1112,335],[1271,0,2160,421],[0,517,858,720],[1405,427,2160,720]]
  g.save()
  g.globalCompositeOperation='source-atop'
  for(const [left,top,right,bottom] of strips){
   for(let y=top;y<bottom;y+=2){
    let last=0,start=left
    for(let x=left;x<=right+1;x+=2){
     const u=x+.83*y
     const fall=shade(u/58,y/34)+.61*shade(x/16,y/17)+.52*shade(x/5,y/4)
     const n=x>=right?0:fall>.56?2:fall>.21?1:fall<-.36?-1:0
     if(n===last)continue
     if(last){
      g.fillStyle=last===2?'#ffbe6031':last===1?'#ffe4a815':'#041b392b'
      g.fillRect(start,y,x-start,2)
     }
     last=n;start=x
    }
   }
  }
  g.restore()
 }
 function ravine(g){
  const pen=SceneRaster.shape(g),p=pen(0,0)
  grove(g,pen,p)
  cascadeFace(g,pen,p)
  brook(g,p,pen)
  banks(g,pen,p)
  dappling(g)
  trail(g,'ravine')
  // Chips soften the transition from the broad dirt path to the planks.
  for(const [x,y,w,h] of [[782,487,33,11],[802,493,21,11],[815,491,44,16],[831,492,13,11],[806,530,13,9],[1291,493,26,8],[1306,491,41,15],[1330,487,26,12],[1346,486,21,17],[1361,483,13,10],[1320,515,26,11]]){
   FernGrove.boulder(pen,x,y,w,h,x%3===0)
  }
  crossing(g)
 }
 RoomArt.add('ravine',{paint:ravine,animate:cascade})
 // Blue Tarn. The still reflection sits above a submerged shelf. Keep
 // the lichen and the lower stones visible through the lighter water.
 const shoreline=[[809,426],[884,421],[920,417],[969,408],[1048,403],[1141,407],[1229,410],[1286,425],[1324,431],[1297,445],[1290,460],[1255,462],[1240,473],[1195,476],[1154,486],[1122,490],[1031,489],[972,487],[933,480],[885,475],[822,455]]
 function water(g){
  const {box,noise,oval,line}=SceneRaster.pens(g)
  g.save()
  g.beginPath()
  for(const pt of shoreline)g.lineTo(...pt)
  g.closePath();g.clip()
  const dye=g.createLinearGradient(0,402,0,496)
  for(const [p,c] of [[0,'#132e5666'],[.28,'#115b959c'],[.51,'#118fc3cc'],[.75,'#0ec2c7ee'],[.93,'#6be2cfdc'],[1,'#bdf8d49c']])dye.addColorStop(p,c)
  box(808,400,548,98,dye)
  const p=SceneRaster.shape(g)(0,0)
  p('#12335589',1186,401,1361,418,1290,472,1258,453,1242,454,1222,438,1233,433,1207,425)
  p('#2043627a',812,421,928,398,1050,403,991,415,966,433,948,431,918,454,919,467,861,469)
  p('#0e57858b',974,404,1126,405,1107,413,1118,421,1089,432,1076,451,1062,446,1056,451,1042,443,1029,446)
  // Narrow glacial tributaries across the reflection of the cirque.
  for(const [x,y,w,h] of [[964,424,57,35],[1143,439,62,41],[1184,433,38,37],[1223,426,34,18],[1033,447,17,22]]){
   for(let j=0;j<h;j++){
    const f=j/h,b=round((.35+noise(y+j))*(1-f)*w*.6)
    const u=x-13*f+18*noise(x+j*2)
    box(u-b,y+j,b*2,1,j%5?'#affbff4a':'#e4fcff88')
    if(j%2)box(u-b*.7,y+j,b*.37,1,'#dbffff68')
   }
  }
  for(let i=0;i<300;i++){
   const x=803+noise(i)*549,y=404+noise(i+8)*87
   const c=i%3?'#0c466439':y>439?'#c3fff997':'#61dce960'
   const w=4+noise(i+45)*31
   box(x,y,w,1,c);if(i%3===0)box(x-3,y+1,w*.44,1,c)
  }
  for(let i=0;i<93;i++){
   const x=903+noise(i+137)*380,y=474+noise(i)*18+5*sin(x*.018)
   const k=1+4*noise(i+5)
   oval(x,y,k,1+i%2,'#14616492');box(x-1,y-2,k,1,'#bef2ca')
  }
  for(let i=1;i<shoreline.length;i++){
   const [x,y]=shoreline[i-1],[u,v]=shoreline[i]
   const s=i<=9?1:-1
   line(x,y+s,u,v+s,'#153c614a',2)
   for(let j=0;j<8;j++){
    const z=noise(i*23+j),a=x+z*(u-x),b=y+z*(v-y)+s*(3+noise(j)*5)
    box(a,b,4+13*noise(j),1,s>0?'#92bfb956':'#e7fff2b9')
   }
  }
  g.restore()
  for(const [x,y,d] of [[971,483,8],[1002,491,5],[1027,492,6],[1068,491,4],[1134,488,6],[1234,474,10],[1243,471,7],[1286,461,12],[1275,425,8],[1253,421,5],[1042,403,6],[1004,405,5],[928,416,6]]){
   oval(x,y+2,d+3,1,'#1954698c')
   oval(x,y,d,2,'#364860')
   box(x-d*.71,y-3,d,2,'#9f9788');box(x-d*.61,y-4,d*.73,1,'#f8e5ac')
   box(x-3,y+3,d,1,'#a6ece1')
  }
 }
 // The player's near hand is at (833,459), the heels at (878,490).
 // A natural split opens on the shaded face just left of the hand.
 function seat(g){
  const {box,line,noise,oval}=SceneRaster.pens(g),p=SceneRaster.shape(g)(0,0)
  oval(837,495,115,11,'#1226379a')
  p('#192c41',733,475,764,451,809,442,887,442,913,454,924,477,916,493,864,502,767,500)
  p('#4c5462',737,473,770,451,826,449,911,458,920,478,915,490,904,490,896,495,829,498,762,492)
  p('#737b83',770,469,791,455,809,458,802,488,793,494,758,490)
  p('#353b52',801,493,813,457,857,456,853,479,844,484,843,496)
  p('#82888c',816,464,872,455,864,484,854,490,852,497,841,496,845,486,824,488)
  p('#a4947e',858,496,884,459,911,457,918,475,914,490,902,490,898,480,885,481,878,496)
  p('#dfb37e',881,468,891,454,907,455,916,472,904,462,899,461,892,466,890,478)
  p('#aa9d8c',729,464,754,437,776,433,832,437,852,434,903,442,913,456,872,462,817,463,797,471)
  p('#f6d599',747,456,762,437,782,436,799,439,819,438,860,435,901,443,909,454,856,459,843,455,818,460,810,457,798,464,784,461,765,465)
  p('#fff1bc',775,438,790,437,830,440,853,435,879,440,867,444,847,442,831,445,827,443,796,449)
  p('#fff4d1',864,452,892,443,902,444,910,453,893,450,871,455)
  p('#836f6a',747,452,777,440,795,447,780,446,775,452,765,450,759,454)
  p('#4b4e56',783,471,791,456,787,451,805,442,796,451,800,455,794,458,794,466)
  p('#272f42',797,493,805,478,802,473,809,461,806,476,809,475,805,486)
  p('#474659',878,492,887,484,890,475,897,471,895,468,902,459,892,467,893,471,884,477)
  for(let i=0;i<178;i++){
   const x=765+noise(52+i)*137,y=441+noise(163+i)*43
   box(x,y,1+noise(i)*5,1,i%2?'#ffe3aa6b':'#43394850')
   if(i%4===1&&x<816)line(x,y,x-3,y+4,i%3?'#aba279':'#817c67',2)
  }
  for(const [x,y] of [[737,474],[752,471],[752,479],[768,485],[781,494],[810,499],[746,489],[905,495],[918,489],[924,491],[933,495]]){
   oval(x,y,15,5,'#123336');oval(x+1,y-2,12,5,'#4c722d')
   for(let i=0;i<9;i++){
    const a=x-10+noise(i+y)*20,b=y-2+noise(i+x)*6
    line(a,b,a-5+noise(i)*9,b-4-i%5,'#1f5037',3)
    line(a+1,b,a-3+noise(i)*9,b-5-i%5,i%2?'#83a52a':'#c3ca3c',2)
    if(i===2||i===6)box(a+2,b-10,3,3,'#ffe64f')
   }
  }
 }
 const trees=[[507,465,.59],[417,466,.96],[1714,356,.51],[1821,344,.75]],shoots=[]
 function larches(g){
  const {box,line}=SceneRaster.pens(g),shape=SceneRaster.shape(g)
  g.save();g.globalCompositeOperation='destination-out'
  shape(0,0)('#000',264,307,505,288,500,414,445,455,303,430,283,411)
  g.restore()
  shoots.length=0
  for(const [x,y,z] of trees){
   const p=shape(x,y,z,z)
   p('#182239',-43,8,-19,-8,-23,-36,-41,-79,-52,-109,-47,-145,-28,-178,-37,-144,-37,-110,-27,-71,-9,-50,2,-21,7,-6,27,8,-3,1)
   p('#764334',-31,4,-15,-6,-20,-38,-39,-78,-49,-109,-43,-146,-35,-157,-42,-112,-31,-75,-15,-51,-5,-21,1,-6,11,2,-8,-2)
   p('#d28847',-11,-5,-13,-24,-26,-57,-10,-36,-2,-16,-6,-13,1,-5)
   p('#ebb75d',-34,-71,-45,-98,-44,-124,-38,-96,-34,-88)
   for(const [x0,y0,w,h] of [[-41,-141,103,-36],[-44,-121,141,-18],[-33,-86,90,-26],[-17,-44,49,-15],[-36,-139,-45,-12],[-31,-167,65,-38],[-39,-98,-36,11]]){
    if(x===1714&&(w>100||w<0)||x===508&&w>120||x===424&&w===49)continue
    const u=x+z*x0,v=y+z*y0,q=z*(.85+.45*seed(x+w))
    line(u,v,u+w*z*.4,v+h*z*.7,'#272136',4)
    spray(g,u+z*w*.18,v+z*h*.32,w*q,h*z,gold)
    if(w>44)shoots.push([u+z*w*.18+w*q*.9,v+z*h*.89])
   }
   p('#1a3336',-55,6,-49,-13,-21,-21,-10,-8,6,-13,37,-11,69,4,59,17,4,14,-13,22,-39,20)
   p('#535d51',-54,6,-46,-12,-23,-17,-15,-7,-20,4,-5,14,-29,15)
   p('#bfb994',-54,1,-43,-13,-22,-18,-16,-8,-35,-9)
   p('#f7dda5',-44,-12,-29,-17,-21,-17,-25,-12)
   for(let j=0;j<114;j++){
    const a=x+z*(-67+seed(j)*140),b=y+z*(abs(a-x)*.12-4+seed(j+23)*19)
    box(a,b,4+seed(j+8)*8,4,'#16402b7d')
    line(a,b,a-5+seed(j+x)*10,b-8*seed(j+12),j%2?'#709427':'#acb435',2)
    if(j%5===0)box(a-3,b-6,3,2,j%2?'#fcd650':'#ffe8aa')
   }
  }
 }
 function breeze(g,s,v,t){
  if(s.calm)return
  const wind=AlpineAir.sound().wind||0
  const {box,line}=SceneRaster.pens(g)
  for(const [a,q] of shoots){
    const tip=q+round((2+wind*5)*sin(t*1.7+a*.04))
    line(a,q,a+9,tip,'#65832b',2)
    box(a+6,tip-1,8,2,'#e7cd3e');box(a+13,tip-2,3,1,'#ffe87e')
  }
  // One shimmer against each lit shoulder. The existing tarn sprites
  // handle moving drops and wavelets in the middle of the pool.
  for(let i=0;i<42;i++){
   const d=max(0,sin(i+1.8*t))
   if(d<.36)continue
   const x=(i%2?1159:964)+seed(i)*65-7*d,y=435+seed(i+2)*37
   box(x,y,d*11,1,'#d8fffac9')
   if(d>.94)box(x+5,y-1,2,3,'#f7fff8')
  }
 }
 RoomArt.add('timberline',{paint(g){trail(g,'timberline');water(g);seat(g);larches(g)},animate:breeze})
 // Lupines grow in banks just to the side of a turn. The palmate
 // leaves stay on the near plane. Each spire sways around a fixed stem.
 const heads=[],purple=[
  ['#302762','#52359a','#864fd1','#b58af5','#ffd8fc'],
  ['#242459','#3738a2','#6d6deb','#acafff','#f4eeff'],
  ['#4d295e','#733196','#a255ce','#de8ce9','#ffe4ef']
 ]
 function flower(hue,h){
  const c=document.createElement('canvas')
  c.width=21;c.height=h+5
  const {box,dot}=SceneRaster.pens(c.getContext('2d'))
  const a=purple[hue]
  box(9,2,3,h,a[0]);box(10,1,1,h,a[2])
  for(let y=h-1;y>0;y-=6)for(const dir of [1,-1]){
   const n=round(2+3*sin(2*y/h)+seed(y+dir)*2),u=dir>0?10:10-n,v=y+(dir===1?2:0)
   box(u-1,v-3,n+2,5,a[0]);box(u,v-4,n,4,a[dir>0?2:1])
   box(u,v-4,n-1,3,a[dir>0?3:2])
   box(u+1,v-5,n-2,2,a[dir>0||y<h*.4?4:3])
   dot(u+1,v-4,a[4],1)
  }
  box(9,1,3,4,a[3]);box(10,0,2,2,a[4])
  return c
 }
 function lupines(g,cx,cy,n,r,h,hue){
  const {noise,box,line,oval}=SceneRaster.pens(g)
  for(let j=0;j<n;j++){
   const a=(2*j+1)/n-1
   const x=round(cx+r*a+noise(j+cx)*11),y=round(cy+noise(j+cy)*15)
   const height=round(h*(1-.35*abs(a))*(.74+.42*noise(x+y)))
   const top=flower(j%4?hue:(hue+1)%3,round(height*.55))
   const lean=round(9*a-4+noise(x)*10)
   heads.push({x,y,height,top,lean})
   oval(x,y,12,3,'#1034348c')
   for(let i=-3;i<4;i++){
    const u=x+i*6+noise(i+x)*9-3,v=y-8-13*noise(j+i+30)
    line(x,y,u,v,'#0e3736',4)
    line(x,y-2,u,v,'#507e2d',3)
    line(x+i*3,y-6,u,v-3,i%2?'#85ab3a':'#bbc634')
    box(u-1,v-3,4,2,'#ede65b')
   }
   for(let i=0;i<16;i++){
    const u=x+noise(i+x)*42-21,v=y+noise(i+y)*8
    line(u,v,u+3*sin(i),v-4-noise(i)*6,i%3?'#406024':'#71962f',3)
    box(u-1,v-4,4,2,i%3?'#9aad25':'#e4dc4b')
   }
  }
 }
 function blossoms(g,s,v,t){
  const {line}=SceneRaster.pens(g),wind=s.calm?0:AlpineAir.sound().wind||0
  for(const {x,y,height,top,lean} of heads){
   const bend=wind*height*.09*(.58+sin(t*1.48+x*.029)+.34*cos(t*3.7+y))
   const u=round(x+lean-bend),q=y-height
   const a=round(x+(u-x)*.39)
   line(x,y-6,a,q+top.height-7,'#173136',3)
   line(x+1,y-6,a+1,q+top.height-7,'#8eaf40')
   line(a,q+top.height-7,u,q+top.height-11,'#6e9c3c',2)
   g.drawImage(top,u-10,q)
  }
 }
 // Three flights, each with a different rise and a worn center. Keep
 // the bronze of the path showing between the upper and lower runs.
 function stairs(g,x,y,w,index){
  const {box,line,noise}=SceneRaster.pens(g),shape=SceneRaster.shape(g)
  const split=round(w*(.29+.31*noise(y)))
  for(const [offset,b] of [[0,split],[split,w-split]]){
   const a=x+offset,d=y-round(noise(b)*3)
   const p=shape(a,d,b/48,1)
   p('#352737',-1,-8,4,-15,46,-16,49,-4,48,8,4,8,-1,5)
   p('#514652',0,-4,48,-4,47,6,3,7,0,5)
   p('#77605b',1,-4,43,-4,36,4,26,3,21,6,1,4)
   p('#b5865f',0,-6,18,-3,13,2,8,2,5,4,0,2)
   p('#dfa164',-1,-6,6,-14,46,-14,48,-7,31,-4,16,-6,4,-4)
   p(index%3?'#eec081':'#f5cc85',1,-8,6,-13,44,-13,46,-7,31,-6,22,-8,16,-7)
   p('#ffecb3',-1,-6,8,-10,19,-10,22,-8,40,-8,44,-6,26,-5,18,-7,2,-4)
   if(index%3!==1)line(a+b-8,d-7,a+b-13,d+3,'#644547')
   for(let j=0;j<13;j++){
    const u=a+noise(j+d)*b*.77,v=d+3-noise(j+a)*14
    box(u,v,1+5*noise(j),1,j%2?'#6042415f':'#ffe7a98c')
   }
   for(let i=0;i<12;i++){
    const u=offset?x+w-4:x+1,v=d-10+noise(i+x)*16
    const k=u+(offset?1:-1)*noise(i+y)*11
    line(k,v,k-4+noise(i)*8,v-6,noise(i+d)>.5?'#273634':'#72772b',2)
    if(i%3===0)box(k-2,v-5,4,2,'#b7be42')
   }
  }
 }
 // The old lower spur is a pocket in a wall of granite. A split slab
 // leans over the end of the tread, with no sunlit continuation behind it.
 function bluff(g){
  g.save()
  g.translate(22,0)
  const p=SceneRaster.shape(g)(1858,1062),{box,line,noise}=SceneRaster.pens(g)
  p('#172637',-10,25,12,-22,51,-45,90,-57,137,-94,181,-105,213,-96,233,-76,281,-58,318,-74,318,55,254,71,206,66,153,74,90,50,46,53)
  p('#444b5c',-5,23,17,-19,60,-46,81,-45,77,18,39,44)
  p('#72818a',-5,23,13,-14,41,-24,68,-47,91,-48,37,-2,25,29)
  p('#c49a6c',6,7,25,-24,47,-34,67,-43,65,-39,49,-31,23,-16)
  p('#314056',45,40,71,-31,94,-53,141,-94,167,-87,129,4,111,47)
  p('#596375',53,35,70,-17,82,-18,94,-46,120,-58,108,-32,90,-19,91,14,71,24,65,39)
  p('#89919a',73,-18,108,-71,159,-103,181,-94,155,-67,131,-69,113,-48,99,-46)
  p('#e1b67b',102,-59,142,-94,161,-101,174,-95,161,-91,147,-89,144,-80,122,-80)
  p('#ffdc9a',135,-90,166,-106,197,-99,183,-97,169,-100,153,-94)
  p('#5e626b',108,39,128,-20,178,-90,195,-99,217,-91,228,-52,217,30,166,50)
  p('#c5986b',117,31,138,-32,184,-91,207,-89,179,-65,164,-30,157,-32,136,14)
  p('#e6c28d',159,-32,182,-84,201,-93,215,-86,194,-80,185,-62)
  p('#3b4153',165,35,181,-10,202,-16,207,-33,211,3,200,41)
  p('#74615d',212,35,229,-60,248,-68,278,-49,318,-73,318,51,261,61)
  p('#3d4956',225,45,245,-43,267,-41,275,-24,301,-42,318,27,259,54)
  for(let i=0;i<283;i++){
   const x=1893+noise(i)*239,y=1009+noise(i+33)*87
   if(x+y<2947)continue
   const d=noise(i+57)*7
   line(x,y,x-d,y+1.6*d,i%4?'#081c3a55':'#ffeea578',1+i%2)
  }
  for(const [cx,cy,w] of [[1874,1086,29],[1926,1105,53],[2025,1112,72],[2138,1101,58],[1989,974,24],[1923,1021,33]]){
   for(let i=0;i<w;i++){
    const x=cx+noise(i+cy)*2*w-w,y=cy+noise(i+cx)*17
    box(x,y,8,6,'#193330')
    line(x,y,x+6,y-5,'#48612a',5)
    line(x,y-2,x+7,y-9,i%3?'#7f962e':'#c2c637',2)
   }
  }
  g.restore()
 }
 function bends(g){
  trail(g,'fork')
  for(const flight of [
   [[911,642,85],[882,665,82],[851,689,85],[824,712,81],[791,737,90],[756,764,94],[713,792,99],[676,819,94]],
   [[1493,934,92],[1479,957,87],[1469,981,88],[1418,1023,90],[1425,1046,92],[1464,1068,89]],
   [[1676,414,130],[1711,438,116],[1741,463,103],[1756,487,112],[1780,513,110],[1806,541,104],[1820,569,105]]
  ])flight.forEach(([x,y,w],i)=>stairs(g,x,y,w,i))
  bluff(g)
  heads.length=0
  for(const bank of [
   [219,716,5,47,60,1],[358,968,5,54,66,0],[539,790,4,33,54,2],
   [711,613,7,74,72,0],[839,791,3,27,43,1],[1143,829,6,63,81,2],
   [1411,807,8,81,89,1],[1640,981,4,45,59,0],[1884,1015,7,54,99,2],
   [1937,1129,5,46,62,0],[2097,1114,6,72,78,1],[1191,537,6,65,72,0],
   [1996,630,5,43,52,2],[2100,318,6,60,91,1],[1211,236,5,51,51,2],
   [1547,125,8,86,66,1],[708,1427,9,121,92,0],[1708,1436,8,109,111,2]
  ])lupines(g,...bank)
 }
 RoomArt.add('fork',{paint:bends,animate:blossoms})
})()
