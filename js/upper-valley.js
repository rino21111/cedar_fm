/* The distant plate is a single plane. Keep the moon, the pass below
   the eagle and the cirque rim at their surveyed heights while giving
   the open sky the same stepped cumulus as the lowlands. */
window.UpperValley=(()=>{
 'use strict'
 const {round,min,sin,cos}=Math
 const views=new WeakMap()
 // Traced at 654 x 218. Do not scale the moving foreground or the bird.
 const skylines={
  timberline:[0,62,46,60,91,64,166,65,228,61,261,57,284,57,294,50,308,53,319,48,329,48,
   342,38,358,44,368,42,375,44,384,41,395,45,413,37,423,38,431,32,448,30,453,32,464,25,480,31,
   487,28,495,31,504,30,515,35,527,36,538,30,546,33,556,31,568,33,586,30,598,30,606,25,617,29,632,27,654,32],
  saddle:[0,61,23,68,45,62,61,57,71,58,85,55,98,60,115,58,147,64,158,60,177,63,191,62,
   201,65,221,57,236,59,251,52,263,54,275,48,288,55,296,51,303,46,312,45,326,38,345,49,363,54,
   378,50,391,54,409,54,424,60,435,58,455,61,475,46,505,38,535,21,563,0,654,0],
  crest:[0,69,46,60,67,64,90,59,110,63,121,57,145,64,190,58,214,61,245,56,271,61,303,57,
   318,58,339,53,352,55,372,48,378,47,391,40,402,44,409,49,417,43,431,45,441,37,448,39,
   461,31,470,38,479,39,495,46,504,45,511,49,526,43,544,49,551,55,563,53,589,59,614,54,641,61,654,58]
 }
 const clouds={
  timberline:[[35,51,1.4],[175,34,2.8],[191,39,2.2],[259,14,4.1],[277,2,5.8],[303,25,2.7],[427,11,2.7],[551,9,2.6],[626,14,2.3]],
  saddle:[[18,21,3.5],[47,7,5],[76,25,3.5],[145,31,3.1],[266,26,2.7],[323,17,3.8],[347,2,5.1],[374,17,3.2],[424,26,2.9],[490,17,2.6]],
  crest:[[7,22,3.1],[51,32,3.5],[103,8,6.1],[133,20,4.2],[168,36,2.8],[222,47,1.3],[306,43,1.8],[402,31,1.7],[573,29,2.1],[596,22,3.3],[629,29,3.4]]
 }
 function finish(source,room){
  const outline=skylines[room]
  if(!outline)return source
  if(views.has(source))return views.get(source)
  // The saddle renders its source painting directly. Only a transparent
  // strip at the crests needs storage, shared with the binocular view.
  const plate=document.createElement('canvas')
  const w=plate.width=source?.width??654*3,h=plate.height=source?.height??80*3
  const g=plate.getContext('2d'),k=w/654
  if(!g||g.isContextLost?.()){SceneRaster.release(plate);return source||false}
  const {box,dot,noise}=SceneRaster.pens(g)
  const {wash,puff}=RidgeArt(g,round(78*k))
  g.imageSmoothingEnabled=false
  box(0,0,w,round(80*k),wash(0,63*k,room==='crest'?'#0944b9':'#0863d1','#9ddbff'))
  for(const [x,y,z] of clouds[room])puff(round(x*k),round(y*k),z*k/3.12,x<327?-1:1)
  for(let i=0;i<96;i++){
   const x=round((i*7-4)*k),s=(.52+1.19*noise(i))*(.77+.29*cos(i*.26))
   const y=round((61-8*s+4*sin(i)-min(21,i*.193)+4*cos(i*.26))*k)
   puff(x,y,s*k/3,i%2?-1:1)
   if(i%3===1)dot(x,y-11-23*noise(x),'#ddfaffac',7+31*noise(i))
  }
  if(room==='crest'){
   // The lunar disk sits behind the moving night sky at (1350,39).
   const x=round(k*545),y=round(k*15.75)
   const {oval}=SceneRaster.pens(g)
   oval(x,y,6*k,6*k,'#c1e7ff')
   for(let j=-5;j<=5;j++){
    const d=round(k*Math.sqrt(34-j*j))
    box(x-d,y+j*k,d*(1.2+.42*cos(.61*j)),k,'#fff9e5')
    if(j%2&&d>8)box(x-d+4,y+j*k,4+noise(j)*9,round(k*.6),'#92c8ef')
   }
  }
  // Lay a short ice cap on each prominent ridge, letting the shaded
  // gullies taper into the actual painted snowfields. Preserve the
  // cloud inversion and everything in the valley below the snow line.
  const edge=new Int16Array(w)
  g.save();g.beginPath()
  for(let i=2;i<outline.length;i+=2){
   const x0=round(outline[i-2]*k),x1=round(outline[i]*k)
   const a=outline[i-1],b=outline[i+1]
   for(let x=x0;x<x1;x++){
    const y=round(k*(a+(b-a)*(x-x0)/(x1-x0))+.74*sin(x*.7)+1.63*sin(x*.104))
    edge[x]=y
    g.rect(x,y,1,h-y)
   }
  }
  g.clip()
  if(source)g.drawImage(source,0,0)
  else g.clearRect(0,0,w,h)
  g.restore()
  for(let i=2;i<outline.length;i+=2){
   const x0=round(outline[i-2]*k),x1=round(outline[i]*k)
   const a=outline[i-1],b=outline[i+1]
   for(let x=x0;x<x1;x++){
    const y=edge[x]
    if(y<5||room==='saddle'&&x>470*k)continue
    const deep=(room==='timberline'&&x<245*k)
    const l=deep?1.6:1.3+1.67*noise(i)+2.1*Math.abs(sin(x*.039))
    box(x,y,1,k*l,(deep?'#80bded':a>b?'#d7edff':'#70adf4')+'80')
    box(x,y,1,deep?1:k*(a>b?.88:1.34),deep?'#9ddaf7':a>b?'#e1f4ff':'#5998e6')
   }
  }
  if(source)views.set(source,plate)
  return plate
 }
 return {finish,saddleSky:()=>finish(null,'saddle')}
})()
