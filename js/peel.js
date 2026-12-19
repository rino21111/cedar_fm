/* Make straight cuts in peel coordinates. The board stays fixed when the
   dough turns. The scoring, wheel and exposed crumb all use the same rays. */
window.PizzaPeel=(()=>{
 'use strict'
 const T=PizzaTechnique,TAU=Math.PI*2,center={x:0,y:0}
 const cream='#fff7cd',dark='#4e2118'
 function line(c,x,y,X,Y,col,width,dash=[]){
  c.strokeStyle=col;c.lineWidth=width;c.setLineDash(dash)
  c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();c.setLineDash([])
 }
 function dot(c,x,y,r,color){
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()
 }
 // The pizza itself is never trimmed to this line. Use it to keep cut
 // marks off the board where the player has left hollows in the rim.
 // The baked outline is shared by six pieces, even as they slide apart.
 const paths=new WeakMap()
 function shapeOf(p){
  const d=p.dough
  if(!d)return null
  const saved=paths.get(d)
  if(d.rev!=null&&saved?.rev===d.rev&&saved.turns===p.turns)return saved.path
  const path=new Path2D(),points=T.outline(p,180)
  path.moveTo(points[0].x,points[0].y)
  for(const v of points)path.lineTo(v.x,v.y)
  path.closePath()
  if(d.rev!=null)paths.set(d,{path,rev:d.rev,turns:p.turns})
  return path
 }
 function mask(c,shape){
  if(shape)c.clip(shape)
  else{c.beginPath();c.arc(0,0,101,0,TAU);c.clip()}
 }
 function scoreLine(c,u,v){
  const len=T.distance(u,v)
  if(len<.05)return
  const nx=(v.y-u.y)/len,ny=(u.x-v.x)/len
  // Offset across the cut, not down the screen. This also lights
  // vertical passes and is independent of which end the wheel started on.
  const sign=ny-nx*.4<0?-1:1
  line(c,u.x+nx*sign,u.y+ny*sign,v.x+nx*sign,v.y+ny*sign,'#ffdc88da',1.8)
  line(c,u.x,u.y,v.x,v.y,'#742418',1.85)
  line(c,u.x,u.y,v.x,v.y,'#32131b',.78)
 }
 function cutter(c,p,drag,aim,finish){
  c.save()
  if(p.cuts.length||drag||aim!=null)mask(c,shapeOf(p))
  for(const a of p.cuts)scoreLine(c,T.tip(p,a+Math.PI),T.tip(p,a))
  let pos,a,roll=0
  if(drag){
   const u=drag.start,v=drag.pos
   a=Math.atan2(v.y-u.y,v.x-u.x)
   const off=drag.preview
   if(off&&!off.error){
    const start=T.tip(p,a+Math.PI,off.pivot),end=T.tip(p,a,off.pivot)
    const dx=end.x-start.x,dy=end.y-start.y
    const t=Math.max(0,Math.min(1,((v.x-start.x)*dx+(v.y-start.y)*dy)/(dx*dx+dy*dy)))
    pos={x:start.x+dx*t,y:start.y+dy*t}
    scoreLine(c,start,pos)
   }else{
    pos=v
    if(T.distance(u,v)>2)line(c,u.x,u.y,v.x,v.y,'#652518b0',1.4,[3,2])
   }
   roll=T.distance(u,v)/10
  }else if(finish){
   a=finish.angle
   const end=T.tip(p,a),travel=T.polar(a,finish.t*11)
   pos={x:end.x+travel.x,y:end.y+travel.y}
   roll=finish.t
  }else if(aim!=null){
   a=aim
   const u=T.tip(p,a+Math.PI),v=T.tip(p,a)
   line(c,u.x,u.y,v.x,v.y,dark,2.5,[4,3])
   line(c,u.x,u.y,v.x,v.y,cream,1.25,[4,3])
   pos=u
  }else{
   pos={x:-82,y:-76};a=-.48
  }
  c.restore()
  c.save();c.translate(pos.x,pos.y);c.rotate(a)
  if(finish&&!drag)c.globalAlpha*=1-finish.t
  PizzaRoller.draw(c,roll);c.restore()
 }
 function crumb(c,q,end,a,side){
  const shade=(Math.sin(a)+.54*Math.cos(a))*side>0
  line(c,q.x,q.y,end.x,end.y,shade?'#d27232':'#ffcf75',2.9)
  line(c,q.x,q.y,end.x,end.y,shade?'#5e2119':'#98401d',1.25)
  // A cut rim is light and porous, with a few browned crumbs.
  for(let i=1;i<7;i++){
   const f=.06+i*.125+.032*Math.cos(a+i*3.1)
   const x=q.x+(end.x-q.x)*f,y=q.y+(end.y-q.y)*f
   dot(c,x-Math.sin(a)*side*.74,y+Math.cos(a)*side*.74,.41,i%2?'#ffe89d':'#8d3e21')
  }
 }
 function slices(c,p,chip,t,part){
  const edges=T.edges(p),q=p.pivot||center,shape=shapeOf(p)
  const tips=shape?edges.map(a=>T.tip(p,a)):null
  for(let i=0;i<6;i++){
   const a=edges[i],b=edges[i+1],mid=(a+b)/2
   const gone=(p.eaten&(1<<i))!==0
   const lift=gone&&chip?.n===i?Math.min(1,(t-chip.at)*3)**2:gone?1:0
   if(gone){
    for(let j=0;j<14;j++){
     const {x,y}=T.tip(p,a+(b-a)*(j+.5)/14)
     const r=.21+.73*Math.abs(Math.sin(j*11+i))
     dot(c,q.x+(x-q.x)*r,q.y+(y-q.y)*r,j%3*.32+.45,j%3?'#a54020':'#ffd870')
    }
   }
   if(lift===1)continue
   const d=part*3+lift*80
   c.save()
   c.translate(Math.cos(mid)*d,Math.sin(mid)*d-lift*27)
   c.globalAlpha*=1-lift
   // Only the two radial edges cut the image. The arc is centered at
   // the junction and clears the farthest blister, even on a wide pie.
   c.beginPath();c.moveTo(q.x,q.y)
   c.arc(q.x,q.y,180,a,b);c.closePath();c.clip()
   c.save();c.rotate((p.turns||0)*Math.PI/2)
   PizzaPie.draw(c,p);c.restore()
   if(shape){
    mask(c,shape)
    crumb(c,q,tips[i],a,1);crumb(c,q,tips[i+1],b,-1)
   }
   c.restore()
  }
 }
 function bite(p,point){
  const edges=T.edges(p),q=p.pivot||center
  if(!p.dough){
   if(Math.hypot(point.x,point.y)>106)return -1
   const a=(Math.atan2(point.y-q.y,point.x-q.x)-edges[0]+TAU*2)%TAU+edges[0]
   return edges.findIndex((edge,i)=>i>0&&a<edge)-1
  }
  // Undo each slice's separation before testing both straight sides
  // and the actual outer edge. Empty board between slices stays empty.
  for(let i=0;i<6;i++){
   if(p.eaten&(1<<i))continue
   const a=edges[i],b=edges[i+1],shift=T.polar((a+b)/2,3)
   const x=point.x-shift.x,y=point.y-shift.y
   const rel=(Math.atan2(y-q.y,x-q.x)-a+TAU*2)%TAU
   if(rel>b-a)continue
   const r=PizzaDough.radius(p,Math.atan2(y,x)-(p.turns||0)*Math.PI/2)
   if(Math.hypot(x,y)<=r+3)return i
  }
  return -1
 }
 return {cutter,slices,bite}
})()
