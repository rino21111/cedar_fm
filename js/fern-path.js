/* Fern Falls. The damp lip of the pool meets a strip of warm cedar duff.
   Everything here is drawn on the same native grid as the moving shore. */
window.FernPath=(()=>{
 'use strict'
 const {abs,min,max,sin,round,floor}=Math
 const earth=['#512e39','#70403d','#8b4c42','#a25d49','#b56e52','#c47c58',
  '#d88b59','#ed9b58','#ffa956','#ffba64','#ffcb74','#ffdc8e']
 const flecks=[]
 // Run beneath the roots and the threshold. The log and the steps
 // cast their own shadows after the stones have been set.
 const bank=[[0,524],[84,523],[153,515],[237,514],[275,511],[339,520],
  [540,524],[730,518],[830,516],[936,525],[971,530],[1105,530],[1279,555]]
 function ground(g,rand,shaded){
  const light=SceneRaster.dapple(rand),edge=new Uint16Array(1280)
  // Light and grain share a two-pixel grid for the bottom 210 rows.
  const shade=new Uint8Array(640*105)
  // Keep the painted clay in the clearing, fading it out before the
  // replacement fern beds, cabin steps and boots at the edges.
  const colors=earth.map(c=>{
   const k=g.createLinearGradient(0,0,1280,0)
   k.addColorStop(.16,c);k.addColorStop(.24,c+'ca')
   k.addColorStop(.64,c+'ca');k.addColorStop(.75,c)
   return k
  })
  if(!shaded)flecks.length=0
  for(let i=1;i<bank.length;i++){
   const [a,y]=bank[i-1],[b,v]=bank[i]
   for(let x=a;x<=b;x++)edge[x]=round(y+(v-y)*(x-a)/(b-a)+1.3*sin(x*.19))
  }
  const pool=(u,c,w)=>max(0,1-abs(u-c)/w)
  const {box,dot,line,noise}=SceneRaster.pens(g)
  // Two openings in the canopy, with a crossing limb over the second.
  // The bright shapes run down to the left as in the far bank's light.
  for(let y=510;y<720;y+=2){
   const row=((y-510)>>1)*640
   let start=0,last=-1
   for(let x=0;x<1280;x+=2){
    let tone=-1
    const z=y-edge[x]
    if(z>=0){
     const u=x+(y-520)*1.64
     const crown=light(u/133,y/67)*.52+light(u/54,y/27)*.38
     const leaf=light((x+.71*y)/31,y/9)*.49+light(u/14,y/5)*.27
     const gap=.37*pool(u,190,73)+.76*pool(u,508,204)+.71*pool(u,1002,211)-
      .31*pool(u,945+(y-594)*.83,37)-.19*pool(u,658,90)+.19*pool(u,1264,94)
     const margin=max(0,(y-647)/76,(14-z)/20)
     const sun=crown+leaf+gap-.26-margin*.25
     const value=shaded?4.3+1.3*crown-1.92*margin+.5*leaf:4.45+1.5*crown-1.92*margin+min(1,max(-.24,sun+.22))*1.38+
      (sun>.24?4.78:sun>.1?4.12:sun>.015?3.14:sun>-.1?1.53:0)
     tone=min(11,max(0,round(value)))
     if(!shaded&&tone>=7&&tone<=9&&z>20&&x>138&&x<950&&noise(x+y*1280)<.006)flecks.push([x,y])
     shade[row+(x>>1)]=tone
    }
    if(last!==tone){
     if(last>=0)g.fillRect(start,y,x-start,2)
     if(tone>=0)g.fillStyle=colors[tone]
     last=tone;start=x
    }
   }
   if(last>=0)g.fillRect(start,y,1280-start,2)
  }
  // Compress the grain toward the water. The worn route under the
  // ball and the walkers has the fewest chips.
  const at=(x,y)=>shade[((y-510)>>1)*640+(x>>1)]
  for(let i=0;i<1050;i++){
   const x=floor(rand()*1279),y=floor(518+rand()*202)
   const d=y-edge[x]
   if(d<4||d>26&&y<662&&rand()<.55)continue
   const w=3+rand()*(y<563?6:13)
   const n=at(x,y)
   const c=earth[max(0,min(11,n+(i%2?1:-1)))]
   box(x,y,w,i%4?1:2,c)
   if(i%3===0)dot(x+w+3,y-1,c,w*.4)
  }
  // Undersides of the sword ferns shelter the soil by the trail sign.
  for(let i=0;i<37;i++){
   const x=round(i<23?noise(i)*180:1155+noise(i)*124)
   const y=round((i<23?536:607)+noise(i+2)*91)
   const w=round(4+noise(i+3)*8)
   dot(x,y,'#eaa16243',w)
   dot(x-6,y+1,'#682d3433',w*.52)
   if(i%3===1)dot(x+w+2,y-1,'#ffd07651',w*.7)
  }
  // Needles settle at the edge of the tread or against the step.
  for(let i=0;i<71;i++){
   const x=round(rand()*1265),y=round(i%3?edge[x]+6+rand()*21:678+rand()*41)
   const dx=round(5+9*rand()),dy=round(rand()*7)-3
   line(x-1,y+1,x+dx,y+dy,'#642e2ea1')
   line(x,y,x+dx,y+dy-1,at(x,y)>6?'#f6b153':'#ac6033')
   if(i%3)line(x,y,x+dx*.61,y+dy+3,'#873f29ab')
  }
 }
 // Small gaps in a low bough leave a handful of shafts of light
 // inside the deeper shadows at either end of the walk.
 function openings(g){
  const pen=SceneRaster.shape(g)
  // A few cooler breaks in the sun and scuffs in the compacted clay.
  for(const [x,y,r] of [[30,595,.65],[151,540,.63],[112,566,.73],[267,620,.7],
   [340,581,.46],[425,568,.53],[512,554,.82],[253,673,.87],[707,654,.45],[865,591,.84],
   [995,617,.51],[1038,599,.39],[1099,650,1],[1186,625,.65],[469,695,1.2]]){
   const a=pen(x,y,r,.56+.21*sin(x))
   a('#8c422839',-22,7,-16,4,-25,3,-6,0,-11,-1,6,-6,26,-6,11,-1,21,0,13,3,2,2,-1,5)
   a('#77253422',-16,4,-9,3,-15,1,-4,2,5,1,9,4,-7,4)
   a('#8a462e50',11,-10,30,-10,19,-8,16,-9)
  }
  for(const [x,y,r] of [[30,602,1],[106,574,.5],[150,607,.89],[123,648,.68],
   [67,666,.48],[230,578,.8],[241,570,.38],[324,668,.65],[351,660,.32],
   [516,626,.57],[587,585,.75],[583,596,.36],[674,548,.46],[540,663,.32],
   [822,691,.72],[908,644,.9],[918,652,.37],[1035,625,.67],[1004,662,.4],
   [1081,638,.65],[1145,658,.47],[1231,630,.95]]){
   const a=pen(x,y,r*(1+.26*sin(y)),r*(.81+.24*sin(x)))
   a('#fc984377',-32,9,-21,2,-27,1,-8,-3,-12,-6,9,-7,5,-9,32,-10,27,-6,13,-3,17,0,5,0,-1,5,-11,5,-19,9)
   a('#ffb44cbf',-22,5,-9,0,-13,-2,8,-3,15,-6,23,-6,9,-2,10,0,-5,2,-4,4)
   a('#ffda79cc',-14,4,-10,2,-1,2,-5,4)
   a('#ffcd6da2',-1,-2,4,-3,12,-3,8,-2)
  }
 }
 function scree(g,rand){
  const {oval,box,dot}=SceneRaster.pens(g)
  const pen=SceneRaster.shape(g)
  // The root knees and the sign post shade the loose stones below.
  const root=pen(0,0)
  root('#5523365c',0,523,151,515,260,514,242,520,198,522,185,526,149,526,131,531,112,529,78,539,32,537,17,541,0,541)
  root('#3518315b',0,521,100,518,138,518,126,523,103,525,82,524,68,528,47,528,43,531,0,530)
  root('#3d233550',0,543,12,536,31,536,79,513,89,515,43,536,56,536,39,544)
  // Damp slates under the sign and angular chips banked against the
  // uphill side of the step. Leave the worn center of the step free.
  for(const [cx,cy,r,h,count] of [[65,522,51,7,14],[147,535,32,6,6],
   [245,522,36,7,10],[323,536,18,5,5],[798,524,31,4,8],[902,544,54,9,16],
   [974,569,42,8,17],[1100,583,32,9,10],[1188,605,27,13,13],
   [260,707,30,9,7],[1090,673,24,6,5]]){
   for(let i=0;i<count;i++){
    const x=round(cx+r*(2*rand()-1)),y=round(cy+h*(2*rand()-1))
    const size=2+round(rand()**2*7)
    oval(x-1,y,size,1,'#4f23357f')
    box(x-size*.6,y-2,size*1.3,3,'#583435')
    box(x-size*.6+1,y-3,size,2,rand()<.47?'#927260':'#b26d41')
    dot(x,y-3,i%2?'#f2b667':'#fbd78c',size*.54)
   }
  }
  for(const [x,y,w,h] of [[25,534,8,5],[108,523,10,5],[213,521,13,7],[260,529,9,6],
   [300,543,7,4],[597,546,6,4],[801,527,8,4],[853,535,8,6],[931,550,13,7],
   [963,567,11,7],[983,576,7,5],[1126,591,7,5],[1177,602,9,6],[195,699,11,7],
   [217,701,7,4],[798,678,7,5],[1120,650,9,5]]){
   const p=pen(x,y,w/10,h/7)
   p('#4528348b',-14,0,-8,-3,8,-3,11,1,2,3,-10,2)
   p('#503541',-10,-2,-7,-6,1,-8,8,-6,10,-2,8,0,-7,0)
   p('#86635a',-9,-3,-6,-6,3,-7,8,-5,2,-2,-6,-1)
   p('#c79168',-7,-5,-2,-7,7,-6,4,-4,-1,-4)
   p('#ffe3a0',0,-7,5,-7,8,-6,5,-5,1,-6)
  }
 }
 // White wood sorrel tucked at the roots. The fronds move in front
 // of these low plants, leaving the roots and the gravel still.
 function sorrel(g){
  const {box,line,oval}=SceneRaster.pens(g)
  const pen=SceneRaster.shape(g)
  for(const [x,y,dir] of [[86,690,1],[132,717,1],[1180,709,-1]]){
   const p=pen(x,y,dir,1)
   p('#102936',-32,0,-22,-12,-5,-5,8,-21,19,-10,27,-13,20,-2,38,2,26,9,-28,8)
   for(const [u,v] of [[8,-31],[31,-18],[20,-9],[-5,-7]]){
    const a=pen(x+u*dir,y+v,dir,1)
    line(x,y+7,x+u*dir,y+v,'#16343b',3)
    line(x+1,y+7,x+u*dir+1,y+v,'#88a042')
    for(const side of [-1,1]){
     const b=pen(x+u*dir,y+v,dir*side,1)
     b('#143037',0,0,6,-7,12,-8,14,-5,12,-2,13,0,10,3,6,3)
     b('#4b8635',1,0,6,-6,12,-7,13,-5,10,-2,11,1,6,1)
     b('#9db63e',3,-1,6,-6,12,-7,9,-5)
    }
    a('#143037',0,1,-7,-8,-6,-13,-2,-14,0,-11,4,-14,7,-11,6,-7)
    a('#60933a',0,-1,-6,-8,-5,-12,-2,-12,0,-9,4,-12,6,-10,4,-7)
    a('#b5c34c',0,-1,-3,-10,0,-7)
   }
   for(const [u,v] of [[17,-41],[32,-29]]){
    const a=x+u*dir,b=y+v
    line(x+6,y+5,a,b,'#162f32',2);line(x+7,y+3,a+1,b,'#8aae42')
    for(const [l,h] of [[-4,0],[3,1],[2,-3],[-2,-3],[-1,3]]){
     oval(a+l,b+h,3,2,'#4d3a3c')
     oval(a+l,b+h-1,2,2,'#ecc59f')
     box(a+l-1,b+h-3,3,2,'#fff8d8')
    }
    oval(a,b-1,2,2,'#e68c29')
    box(a,b-3,2,2,'#ffe688')
   }
  }
 }
 function paint(g,shaded){
  let n=36172
  const rand=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)
  g.save()
  ground(g,rand,shaded)
  openings(g)
  scree(g,rand)
  sorrel(g)
  g.restore()
 }
 function animate(g,s,t,night,dawn){
  const rain=s.rain||0
  if(!night&&!s.calm&&rain<.8){
   const sun=min(1,max(0,(1110-s.minute)/65))*(1-rain)*(dawn?.22:.41)
   g.save()
   g.fillStyle='#ffe08a'
   for(const [x,y] of flecks){
    const a=sin(t*1.25+x*.008)+.39*sin(t*2.3+y*.041)
    if(a<=.35)continue
    const u=x+round(a*4)
    g.globalAlpha=(a-.35)*sun
    g.fillRect(u,y,12,2);g.fillRect(u-4,y+2,8,2)
    g.fillRect(u+4,y-1,5,1)
   }
   g.restore()
  }
  LakeFerns.draw(g,s,t,night,dawn)
 }
 return {paint,animate}
})()
