/* Raking light under the gallery. The boards cross both bays in a single
   run. End cuts land over joists, and the shadows follow the rail. */
window.DeckBoards=(()=>{
 'use strict'
 const {min,max,sin,round}=Math
 // Openings between the posts, then reach and brightness. The trees
 // above the bench and barrel screen most of the light in the end bays.
 const gaps=[
  [98,177,112,.52],[201,238,76,.38],[298,408,141,.57],
  [458,479,119,.59],[489,555,202,.85],[591,644,133,.63],[675,702,95,.44],
  [734,845,228,.94],[882,922,207,.86],[935,976,132,.74],
  [1026,1108,151,.53],[1156,1257,190,.92],[1306,1407,116,.71],
  [1444,1517,133,.49],[1531,1552,88,.39],[1609,1673,161,.54],
  [1733,1836,240,.84],[1870,1926,191,.76],[1937,1958,91,.43],
  [2013,2114,137,.57],[2150,2174,209,.91],[2185,2213,176,.79],
  [2241,2265,101,.47],[2321,2401,198,.65],[2414,2454,152,.59]
 ]
 const aperture=[280,-.84,.00012,gaps.map(([u,v])=>[u*.75,v*.75])]
 const flecks=[]
 let sunlight,moonlight
 // Project a point on the handrail onto the floor in painting pixels.
 const ray=(x,y)=>round(x+(aperture[1]+(x*.75-350)*aperture[2])*(y-374))
 function paint(g,night){
  const {box:r,line,oval,noise}=SceneRaster.pens(g)
  const plank=night?['#272338','#2b253a','#312739','#30293e','#24243a']:
   ['#a75032','#a0482e','#b15731','#ac542e','#98432b']
  const under=night?'#0b102076':'#461e2b88',bevel=night?'#62557a6e':'#ffb06492'
  const cut=night?'#0b0c1a':'#421922',shine=night?'#8d7a89':'#ffd582'
  const end=(u,y)=>round(1280+u*(1+(y-374)*.00116))
  for(let y=374,n=0;y<720;n++){
   const h=round(11.7*(1+(y-374)*.00162)**2)
   r(0,y,2560,h,plank[(n*3+round(sin(n*4)*1.3))%5])
   r(0,y,2560,n>11?2:1,cut)
   r(0,y+(n>11?2:1),2560,1,bevel)
   r(0,y+h-2,2560,2,under)
   // Broken strokes along the grain rather than continuous stripes.
   for(let i=0;i<135;i++){
    const k=791*n+7*i,x=round(noise(k)*2560),u=y+3+round(noise(k+1)*(h-8))
    const w=round(5+noise(k+2)**2*68)
    r(x,u,w,1,noise(k+3)>.5?'#ffd78227':'#200c2229')
    if(i%6===0){
     r(x+w-1,u-1,w*.37,1,'#28102726');r(x,u+1,w*.38,1,'#ffcf722a')
    }
    if(i%47===12){
     r(x-8,u,24,1,under);r(x,u-1,12,3,under)
     r(x+2,u,7,1,cut);r(x+2,u+2,11,1,bevel)
     r(x+15,u+1,19,1,under);r(x-13,u-2,16,1,bevel)
    }
   }
   for(let j=-10+(n*3%5);j<=10;j+=5){
    const u=j*129+54,a=end(u,y),b=end(u,y+h)
    line(a,y,b,y+h,cut);line(a+2,y+1,b+2,y+h-2,bevel)
    for(const s of [-1,1])for(const k of [.3,.74]){
     const x=end(u,y+k*h)+s*(n<9?5:7)
     r(x,y+k*h,3,2,under);r(x,y+k*h,2,1,cut);r(x,y+k*h+2,2,1,bevel)
    }
   }
   y+=h
  }
  const tone=g.createLinearGradient(0,374,0,720)
  tone.addColorStop(0,night?'#090b23aa':'#1c1036a2')
  tone.addColorStop(.32,night?'#0a0e2726':'#33153846')
  tone.addColorStop(.6,night?'#30215016':'#81162705')
  tone.addColorStop(1,night?'#070f2966':'#48132e53')
  r(0,374,2560,346,tone)
  // Edge light pools from the copper lanterns at the ends.
  for(const x of [57,2508]){
   const glow=g.createRadialGradient(x,391,3,x,407,night?330:220)
   glow.addColorStop(0,night?'#ff942768':'#2c13396e')
   glow.addColorStop(.53,night?'#ff7e3028':'#27142949')
   glow.addColorStop(1,night?'#ff703000':'#1d0d2500')
   r(0,374,2560,346,glow)
  }
  // A few cedar needles have blown in through the slats.
  for(let i=0;i<66;i++){
   const x=round(noise(761*i)*2440+60),y=round(379+noise(i+91)**3*102)
   const u=x+round(6+noise(i+4)*7),v=y+round(sin(i)*5)
   line(x,y,u,v,under);line(x+2,y-1,u,v-1,night||i%3?bevel:shine)
   if(i%4===2)line(x,y,u-3,v-4,under)
  }
  oval(1281,376,26,3,under)
 }
 // Keep the beams separate so an approaching shower can cut the direct
 // light continuously without needing another copy of the entire porch.
 function beams(g,night){
  const {box:r,noise}=SceneRaster.pens(g)
  const canopy=SceneRaster.dapple(noise)
  if(!night){
   flecks.length=0
   // Sun reaching over the rail spreads out on the near boards. At
   // the two ends the overhanging crowns break it into smaller pools.
   for(let y=407;y<719;y+=2){
    const z=y-374
    for(let x=0;x<2560;x+=4){
     const u=x+.77*z
     const gap=canopy(u/103,z/65)+.72*canopy(u/30,z/20)+.4*canopy(u/11,z/7)
     const light=min(1,(y-407)/78,(719-y)/123)
     if(gap<-.23){
      g.globalAlpha=.21*light
      r(x,y,4,2,'#271331')
     }else if(gap>.04){
      g.globalAlpha=(gap>.38?.35:gap>.24?.24:.12)*light
      r(x,y,4,2,gap>.38?'#ffae4c':'#ff8d27')
     }
    }
   }
  }
  for(const [a,b,height,power] of gaps){
   const strength=night?.15:power
   // The rails cast three softer bars. Break the shafts into stepped
   // clusters of gold where the canopy interrupts the incoming light.
   // Openings at the two ends face low branches. Their light reaches
   // farther down the boards in small patches under the upper rail.
   const reach=night?height:min(338,height+(a<556||a>=2013?148:71))
   for(let y=377;y<377+reach;y+=2){
    const z=y-377,p=z/reach
    // The head of the centre post interrupts the light. At the edge
    // of either cedar, longer fingers dip across the high rail.
    const trim=a===1306?max(0,49-z):a===1733?max(0,34-Math.abs(z-82)*.85):0
    const notch=a===1156?max(0,28-z*.8):a===489?max(0,29-Math.abs(z-57)):0
    const u=ray(a+trim,y),v=ray(b-notch,y)
    const d=(z>22&&z<30||z>52&&z<60||z>82&&z<92)?.46:1
    const brightness=strength*(1-p*p)*d
    const opening=canopy(a/130,z/52)
    g.globalAlpha=brightness*(night?.29+opening*.47:.12)
    r(u,y,v-u,2,night?'#7190d9':'#ffa033')
    const rim=night?9:round(15+z*.13)
    for(let x=u-rim;x<v+rim;x+=3){
     const edge=min(x-u,v-x)
     const i=x+.77*z
     const sun=.35+opening*.56+canopy(i/34,y/26)*.91+canopy(i/13,y/9)*.75+canopy(i/6,y/4)*.38
       +min(.26,edge/(night?16:rim*1.65))
     if(sun<.27)continue
     const hot=sun>(night?.95:.89)
     g.globalAlpha=brightness*(hot?(night?.91:1):sun>.61?.66:.35)
     r(x,y,3,2,night?'#7ca7f6':hot?'#ffda70':sun>.61?'#ffa630':'#ff8023')
     if(!night&&hot&&noise(x+y*137)>.972)flecks.push([x,y,round(5+7*noise(a+z)),a])
    }
   }
  }
  g.globalAlpha=1
  if(!night)screens(g)
  // The center pier and deep objects screen the sun. The oven, chairs
  // and pots supply their own contact patches at the feet.
  if(!night)for(const [x,w,y,h] of [
   [433,21,375,103],[719,22,375,96],[1142,19,375,83],[1280,39,375,207],
   [1712,19,375,112],[1994,20,375,89],[2134,19,375,82],[2280,19,375,91],
   [194,151,404,39],[2442,76,406,56],[2364,54,404,34],[2242,72,400,33]
  ]){
   for(let j=0;j<h;j++){
    g.globalAlpha=.45*(1-j/h)
    r(ray(x,374+j)-w/2,y+j,w,1,'#170b2e')
   }
  }
  g.globalAlpha=1
 }
 // The oven and the picnic table stand in the sun. Take the light out of
 // the layer behind them and lay the shade there once, with a stepped
 // edge that softens as it leaves the feet.
 const solids=[
  // The oven: its stand, the dome above that and a short chimney.
  [1108,394,122,j=>j<54?79:j<100?79*Math.sqrt(1-((j-54)/48)**2):14],
  [1475,398,34,()=>33],[1628,396,48,()=>100]
 ]
 function screens(g){
  const r=(x,y,w,c)=>{g.fillStyle=c;g.fillRect(round(x/2)*2,y,round(w/2)*2,2)}
  for(const [x,top,h,half] of solids){
   for(let j=0;j<h;j+=2){
    const y=top+j,w=half(j),u=ray(x,y),soft=2+round(j/22)*2
    // Cut first. The shade below is the same tone as the pier's.
    g.globalCompositeOperation='destination-out'
    for(const [d,a] of [[soft,.5],[0,.94]]){g.globalAlpha=a;r(u-w-d,y,2*(w+d),'#000')}
    g.globalCompositeOperation='source-over'
    const a=.4*(1-j/h*.55)
    for(const [d,k] of [[soft,.4],[0,.6]]){g.globalAlpha=a*k;r(u-w-d,y,2*(w+d),'#170b2e')}
   }
  }
  g.globalAlpha=1
  for(let i=flecks.length-1;i>=0;i--){
   const [u,y]=flecks[i]
   if(solids.some(([x,top,h,half])=>y>=top&&y<top+h&&Math.abs(u-ray(x,y))<half(y-top)+6))flecks.splice(i,1)
  }
 }
 function layer(night){
  const floor=document.createElement('canvas')
  floor.width=2560;floor.height=346
  const g=floor.getContext('2d')
  g.translate(0,-374);paint(g,night)
  const sheet=document.createElement('canvas')
  sheet.width=2560;sheet.height=346
  const light=sheet.getContext('2d')
  light.translate(0,-374);beams(light,night)
  if(night)moonlight=sheet
  else sunlight=sheet
  return floor
 }
 // Neither light reaches the boards through rain cloud, nor the sun once
 // the valley is dark.
 const reach=s=>max(0,1-1.6*s.rain)*(1-WeatherArt.hour(s).night)
 function draw(g,floor,s,t,night){
  g.save();g.scale(.75,.75)
  g.drawImage(floor,0,374)
  if(night){
   const moon=WeatherArt.moonshine(s)
   g.globalAlpha*=moon
   if(moon)g.drawImage(moonlight,0,374)
  }else{
   const sun=reach(s)
   g.globalAlpha*=sun
   if(sun)g.drawImage(sunlight,0,374)
   animate(g,s,t)
  }
  g.restore()
 }
 function animate(g,s,t){
  if(s.calm||s.rain>.78)return
  const phase=Math.floor(t*9)/9
  for(const [x,y,w,a] of flecks){
   const v=sin(phase*1.4+a+y*.07)+.48*sin(phase*3.6-x*.025)
   if(v<.15)continue
   g.globalAlpha=.19*v*reach(s)
   g.fillStyle='#ffdb7b';g.fillRect(x+round(3*v),y,w,2)
  }
 }
 return {layer,draw,aperture}
})()
