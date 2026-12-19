/* Enamel-handled pizza cutter. The axle sits at (0, 0), wheel radius 10.
   Travel is along local +x. Only the brushed steel rolls under the fork. */
window.PizzaRoller=(()=>{
 'use strict'
 const frames=[],count=32
 const steel=['#433344','#614951','#806468','#827986','#899ca6',
  '#aebec3','#ced7d2','#ffe0aa','#fff7d5','#fffef0']
 const ink='#341625'
 const palette={
  X:ink,z:'#672027',r:'#a21f1a',R:'#df3420',c:'#ff6327',p:'#ffac5c',
  w:'#fff6bf',b:'#975021',o:'#e5902a',y:'#ffce5b',
  a:steel[1],d:steel[3],l:steel[5],s:steel[6]
 }
 function frame(angle){
  const tile=document.createElement('canvas')
  tile.width=48;tile.height=30
  const g=tile.getContext('2d')
  g.translate(37,17)
  function point(x,y,col){
   g.fillStyle=col;g.fillRect(x,y,1,1)
  }
  // The warm wood reflects along the bevel. The darker lobes belong
  // to the fixed light source, and the polished streak rolls with the axle.
  for(let y=-10;y<13;y++)for(let x=-11;x<11;x++){
   const u=x+.5,v=y+.5,d=Math.hypot(u,v)
   if(d>10){
    const h=Math.hypot(u+1,v-2)
    if(h<11)point(x,y,h<10?'#35132288':'#511a252e')
    continue
   }
   const a=Math.atan2(v,u),sheen=Math.cos(a*2+1.5)
   const glint=Math.max(0,Math.cos(a-angle+.07*d))**24
   const tone=5.35+2*sheen+.7*Math.sin(a*4)+3.5*glint-.3*Math.sin(d*3)
   const edge=(u-v)/d
   const color=d>9.1?ink:d>8?steel[edge>0?9:edge>-.95?7:3]:
    d>7.2?steel[edge>.45?5:1]:steel[Math.min(9,Math.round(tone))]
   point(x,y,color)
  }
  // Brass rivets, flared finger guard and steel fork over the wheel.
  const grip=[
   '   XXXXX',
   '  XcppppXXX',
   ' XcpwwwpcccXXX',
   ' XcRRccpwwpcccXXX',
   ' XRrXXrRccpcppcccXXX     XX',
   ' XRrwyrrRRRRccRRcccXXXX XwsX',
   ' XrrobzrrrRRRRRRRRcpXywXXylX',
   '  XzXXzrrrRRRRrXXrRcXwyXXslX',
   '   XzrrzzzrrrRrwyrrRXyoXwsdX',
   '    XXXrrrzzzrzobzrrXobXssdX',
   '       XXXrrrzzXXzzzXobXsldXXX',
   '          XXXrrrzzrrXbaXsldXwwXXX',
   '             XXXrrrrXaXwldXlsswssXXXXXX',
   '                XXXXXXXsldXdddlllsXywybX',
   '                      XldaXXXXaaalXwyoaX',
   '                      XldX    XXXaXyobaX',
   '                      XdaX       XXobaXX',
   '                       XX          XXXX'
  ]
  for(let i=1;i<36;i++){
   const j=grip.findLastIndex(row=>palette[row[i]])
   g.fillStyle='#310f214c'
   g.fillRect(i-37,j-15,1,i<21?2:1)
  }
  grip.forEach((line,j)=>{
   for(let i=0;i<line.length;i++){
    if(palette[line[i]])point(i-37,j-16,palette[line[i]])
   }
  })
  return tile
 }
 function draw(ctx,roll=0){
  const n=Math.round(roll*count/(2*Math.PI))
  const k=(n%count+count)%count
  if(!frames[k])frames[k]=frame(k*Math.PI*2/count)
  ctx.save()
  ctx.imageSmoothingEnabled=false
  ctx.drawImage(frames[k],-37,-17)
  ctx.restore()
 }
 return {draw}
})()
