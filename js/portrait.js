/* One print, in the original kitchen painting's coordinates. The room and
   the close-up share the paper, the amber magnet and the evening light. */
window.SpringPortrait=(()=>{
 'use strict'
 const x=449,y=212
 function hang(g,photo,night){
  g.save()
  g.translate(x,y)
  g.rotate(-.034)
  function rect(a,b,w,h,color){
   g.fillStyle=color
   g.fillRect(a,b,w,h)
  }
  function dot(a,b,r,color){
   g.fillStyle=color
   g.beginPath();g.arc(a,b,r,0,2*Math.PI);g.fill()
  }
  // The bottom of the paper curls just clear of the enamel.
  rect(-51,-35,105,76,'#46221953')
  rect(-49,-33,102,75,'#49211725')
  rect(-52.5,-37.5,105,77,night?'#704128':'#987549')
  rect(-52,-37,104,75.5,night?'#f3cc95':'#fff2d0')
  rect(-52,-37,104,.7,night?'#ffe4aa':'#fffae7')
  rect(-48.5,-33.5,97,65,night?'#ae7852':'#cda672')
  g.imageSmoothingEnabled=true
  g.imageSmoothingQuality='high'
  g.drawImage(photo,-48,-33,96,64)
  const wash=g.createLinearGradient(-44,30,46,-28)
  wash.addColorStop(0,night?'#d463162b':'#ea98261a')
  wash.addColorStop(1,night?'#521e2336':'#ffc99514')
  rect(-48,-33,96,64,wash)
  if(night)rect(-48,-33,96,64,'#3d1a2020')
  // Place the magnet over the blossoms, clear of both faces.
  g.translate(-23,-36)
  dot(1.6,2.6,6.8,'#53211252')
  dot(.2,.4,6.5,'#492016')
  dot(0,-.5,5.9,'#9c330e')
  dot(-.1,-1.1,5.4,night?'#d14e0b':'#f3650a')
  dot(-.2,-1.6,4.6,'#ff8a11')
  dot(-.4,-2,3.6,'#ffb122')
  dot(-1.3,-2.7,2.3,'#ffdc61')
  dot(-1.7,-3.1,1.5,'#fffadc')
  dot(2.8,-1.3,.7,'#ffd479')
  rect(-1.1,3.5,2.5,.65,'#ffba3e')
  rect(2,3,.8,.6,'#ffd479')
  g.restore()
 }
 function mount(g,art,photo,close=false){
  if(!photo)return
  // Continue the door enamel through both of the old painted snapshots.
  g.drawImage(art,417,166,22,4,417,170,22,11)
  g.drawImage(art,454,259,48,5,454,244,48,15)
  if(close){
   const edge=g.createRadialGradient(x,y,34,x,y,97)
   edge.addColorStop(0,'#35161300');edge.addColorStop(.55,'#2b131547');edge.addColorStop(1,'#170f18a3')
   g.fillStyle=edge;g.fillRect(0,0,art.width,art.height)
  }
  hang(g,photo,art.key==='kitchen-night')
 }
 function inspect(s,api){
  const night=s.minute>=1110||s.minute<325
  const door=api.art(night?'kitchen-night':'kitchen')||api.art(night?'kitchen':'kitchen-night')
  const photo=api.art('spring-portrait')
  if(!door||!photo)return
  api.fx('page',.42)
  api.show('Spring portrait',host=>{
   const c=document.createElement('canvas')
   c.setAttribute('role','img')
   c.setAttribute('aria-label','A woman in round glasses and a pink cap winks, holding the little red poodle under cherry blossoms by the water.')
   c.style.cssText='width:100%;height:100%;image-rendering:pixelated'
   host.append(c)
   const g=c.getContext('2d')
   function draw(){
    const w=host.clientWidth,h=host.clientHeight
    if(!w||!h)return
    const scale=Math.min(w/117,h/96)
    // Use a fixed pixel density for the close-up, including on high-DPI phones.
    c.width=Math.round(6*w/scale);c.height=Math.round(6*h/scale)
    const cx=Math.round(c.width/2),cy=Math.round(c.height/2)
    g.setTransform(6,0,0,6,cx-6*x,cy-6*y)
    g.imageSmoothingEnabled=false
    g.drawImage(door,0,0)
    mount(g,door,photo,true)
   }
   const resize=new ResizeObserver(draw)
   resize.observe(host)
   draw()
   return {destroy(){resize.disconnect()}}
  })
 }
 return {mount,inspect}
})()
