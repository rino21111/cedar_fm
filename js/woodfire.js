/* Split wood heats the air first. Stored heat in the floor cooks a second
   pizza even after the flames have died down. Units are °C and game seconds. */
window.PizzaFire=(()=>{
 'use strict'
 const clamp=n=>Math.min(1,Math.max(0,n))
 const cold=()=>({stone:22,fuel:0,flame:0})
 const action=f=>!f.fuel?'Light':f.fuel>.81?'Bank fire':'Add wood'
 function tend(f){
  const next=action(f)
  if(next==='Light')f.fuel=.695
  else if(next==='Add wood')f.fuel=Math.min(1,f.fuel+.30)
  else f.fuel=.43
  return next
 }
 function tick(f,dt){
  if(!f||(!f.fuel&&f.stone===22))return
  f.fuel=Math.max(0,f.fuel-(.0029+.0014*f.fuel)*dt)
  const burn=clamp(f.fuel*2.6)*(.52+f.fuel*.47)
  f.flame+=(burn-f.flame)*(1-Math.exp(-dt*(burn>f.flame?1.25:.74)))
  if(!f.fuel&&f.flame<.005)f.flame=0
  const target=22+492*f.flame
  f.stone+=(target-f.stone)*(1-Math.exp(-dt/(target>f.stone?9.7:28)))
  if(!f.flame&&f.stone<22.5)f.stone=22
 }
 // A pinch of flour has its own thermal history. Show the test directly
 // on the stone, from white grains to biscuit brown to smoking black.
 function flour(c,test,still){
  const {x,y,t,toast}=test
  const hash=i=>Math.sin(i*117.53)*.5+.5
  c.save()
  for(let i=0;i<138;i++){
   const r=hash(i+17)**.75,d=Math.sin(i*26.748)
   const fall=still?1:clamp(t*3.8-hash(i)*.55)
   const X=x+Math.cos(i*2.396)*r*54-24*(1-fall),Y=y+Math.sin(i*2.396)*r*14-85*(1-fall**2)
   const heat=toast*(.91+.33*d)
   c.fillStyle=heat<.36?'#fff3c7':heat<.65?'#ffc970':heat<1?'#b96024':heat<1.44?'#753217':'#30111a'
   c.fillRect(X,Y,i%3+1,1+i%2)
   if(!still&&heat>1.4&&i%6===0){
    const u=(t*.81+hash(i*4))%1
    c.fillStyle='#cdc6bb44';c.fillRect(X+7*Math.sin(u*8),Y-63*u,2+u*3,7)
   }
  }
  c.restore()
 }
 // Oven view under the lifted front lip. Each little pocket on the base
 // makes contact at a slightly different point in the bake.
 const skins=new WeakMap()
 function underside(c,p){
  const step=Math.round(p.sole*20)
  let old=skins.get(p)
  if(!old||old.step!==step){
   const canvas=document.createElement('canvas')
   canvas.width=canvas.height=224
   const g=canvas.getContext('2d')
   let seed=4238
   const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
   const shades=['#fff1bd','#ffdb94','#f8b964','#de8b41','#af542a','#79361d','#4d2218','#2d1113','#1f0b11']
   const heat=step/20
   g.translate(112,112);g.beginPath()
   for(let i=0;i<192;i++){
    const a=i*Math.PI/96,r=PizzaDough.radius(p,a)+1.2*Math.sin(5*a)
    g.lineTo(r*Math.cos(a),r*Math.sin(a))
   }
   g.closePath();g.strokeStyle='#451718';g.lineWidth=3;g.stroke();g.clip()
   const color=u=>shades[Math.max(0,Math.min(8,Math.floor(u)))]
   g.fillStyle=color(heat*3.2+Math.max(0,heat-1.1)*10)
   g.fillRect(-111,-111,222,222)
   for(let i=0;i<3400;i++){
    const x=rnd()*216-108,y=rnd()*216-108,n=rnd(),h=n**6*5
    const contact=Math.cos(x*.13)*Math.sin(y*.14)+Math.sin(x*.22-y*.09)*.7
    const level=heat*(3.1+contact+h*.65)+(rnd()-.58)*2.5+Math.max(0,heat-1.08)*10
    g.fillStyle=color(level);g.beginPath()
    g.ellipse(x,y,1.3+h,1+h*rnd(),rnd()*3.14,0,Math.PI*2);g.fill()
   }
   g.globalAlpha=.4
   for(let i=0;i<1250;i++){
    g.fillStyle=rnd()>.5?'#ffefa9':'#451b0e'
    g.fillRect(rnd()*210-105,rnd()*210-105,1+rnd(),1)
   }
   skins.set(p,old={step,canvas})
  }
  c.drawImage(old.canvas,-112,-112)
 }
 return {cold,action,tend,tick,flour,underside}
})()
