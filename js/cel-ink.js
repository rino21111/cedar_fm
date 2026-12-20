/* Path notation shared by the two walkers. Pairs make ink corners,
   bracketed controls make quadratic or cubic arcs between them. */
function CelInk(g){
 function trace(x,y,...points){
  g.beginPath()
  g.moveTo(x,y)
  for(let j=0;j<points.length;j++){
   const p=points[j]
   if(typeof p==='number')g.lineTo(p,points[++j])
   else if(p.length===4)g.quadraticCurveTo(...p)
   else g.bezierCurveTo(...p)
  }
 }
 function line(color,size,...points){
  trace(...points)
  g.lineWidth=size;g.strokeStyle=color;g.stroke()
 }
 function paint(color,...points){
  trace(...points);g.closePath();g.fillStyle=color;g.fill()
 }
 function shape(color,edge,size,...points){
  paint(color,...points)
  g.lineWidth=size;g.strokeStyle=edge;g.stroke()
 }
 // The positive local y axis follows the bone.
 function along(x,y,u,v){
  g.save()
  g.translate(x,y);g.rotate(Math.atan2(x-u,v-y))
  return Math.hypot(x-u,y-v)
 }
 return {line,paint,shape,along}
}
