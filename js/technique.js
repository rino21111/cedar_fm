/* Every pizza is the player's own. Measure the work, never the recipe. */
window.PizzaTechnique=(()=>{
 'use strict'
 const TAU=2*Math.PI
 const clamp=x=>Math.max(0,Math.min(1,x))
 const precision=(error,tolerance,range)=>1-clamp((Math.abs(error)-tolerance)/range)
 function fresh(best=null){
  return {version:3,phase:'fire',fire:PizzaFire.cold(),radius:.47,
   sauce:false,cheese:false,toppings:[],turns:0,heat:[0,0,0,0],
   pivot:{x:0,y:0},
   cuts:[],eaten:0,best}
 }
 const polar=(a,r)=>({x:r*Math.cos(a),y:r*Math.sin(a)})
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
 function stretch(radius){return precision(radius-1,.057,.24)}
 // The flame is on the left. Only the quarter at the fire gets its full
 // heat, but all four edges warm a little from the stone.
 // Water evaporates before a pool can blister. A pile of cheese or
 // tomato on one side shields that part of the surface on every turn.
 function moisture(p){
  const weight=[0,0,0,0]
  function load(points,amount){
   for(const {x,y} of points||[]){
    const angle=(Math.atan2(y,x)*4/TAU+6)%4,i=angle|0
    const local=clamp(Math.hypot(x,y)/58)
    weight[i]+=local*(1-angle+i)*amount
    weight[(i+1)%4]+=local*(angle-i)*amount
   }
  }
  load(p.spoon,1/27);load(p.shreds,1/172)
  return weight.map(w=>Math.min(.16,Math.max(0,w-1.38)*.084))
 }
 function heat(p,dt,rotation=0,contact=1){
  // Golden sauce carries more water. Thin chips and needles take on
  // color quickly and moist flakes shelter the part of the pie below.
  // Keep the same target and grading tolerances for every recipe.
  const live=p.sole!=null&&!!p.fire
  const stone=live?Math.max(0,(p.fire.stone-115)/282):1
  const flame=live?p.fire.flame/.78*(180/(180+(p.shift||0)))**1.24:1
  const spread=p.dough?clamp((p.radius-.74)/.25):1
  // A smaller round puts the same amount of dough between the hot stone
  // and the sauce. The base lags behind the exposed upper crust.
  if(live){
   p.sole=Math.min(1.65,p.sole+contact*dt/12.7*stone**1.68*(.76+.24*spread))
   p.fire.stone-=contact*dt*1.25*stone
  }
  if(live)p.damp??=moisture(p)
  const gold=p.goldShare??=(p.heirloom&&p.sauce?
   p.spoon?.length?p.spoon.filter(d=>d.gold??p.heirloom).length/p.spoon.length:1:0)
  const gain=dt/(live?3.16:2.85)*(1-.11*gold)*(.88+.12*spread)
  const modifiers=[0,0,0,0]
  for(const {kind,x,y} of p.toppings||[]){
   const effect=kind==='trout'?-.084:kind==='rosemary'?.078:kind==='garlic'?.059:kind==='chili'?.035:0
   if(!effect)continue
   const a=(Math.atan2(y,x)*4/TAU+6)%4,i=Math.floor(a)
   const near=effect*clamp(Math.hypot(x,y)/55)
   modifiers[i]+=near*(1-a+i)
   modifiers[(i+1)%4]+=near*(a-i)
  }
  const exposure=live?[.604,.046,.008,.046]:[.8,.08,.04,.08]
  for(let i=0;i<4;i++){
   const a=(i+p.turns+rotation+4)%4,side=Math.floor(a)
   const direct=exposure[side]*(1-a+side)+exposure[(side+1)%4]*(a-side)
   const rate=live ? .074*stone+direct*flame : direct
   p.heat[i]=Math.min(1.6,p.heat[i]+gain*rate*(1-(p.damp?.[i]||0))*(1+Math.max(-.14,Math.min(.14,modifiers[i]))))
  }
 }
 const center={x:0,y:0}
 const normal=(a,q)=>Math.cos(a)*q.y-Math.sin(a)*q.x
 const along=(a,q)=>Math.cos(a)*q.x+Math.sin(a)*q.y
 // A bake may be turned, but the cuts live in peel coordinates. The
 // dough samples are always stored relative to the unturned pizza.
 const radius=(p,a)=>p.dough?PizzaDough.radius(p,a-(p.turns||0)*TAU/4):100
 const at=(p,q)=>radius(p,Math.atan2(q.y,q.x))
 const inset=(p,q)=>Math.hypot(q.x,q.y)/at(p,q)
 // Extend a straight swipe to the crust. Preserve the intersection of
 // the first two cuts so the last pass gives six pieces without slivers.
 function stroke(p,from,to){
  const angle=Math.atan2(to.y-from.y,to.x-from.x)
  const offset=normal(angle,from)
  const start=along(angle,from),end=along(angle,to)
  const short={error:'Swipe from crust to crust'}
  if(start>=0||end<=0||(!p.dough&&(start>-56||end<56)))return short
  const foot=polar(angle+Math.PI/2,offset)
  // The last cut targets an existing junction, even if a short side of
  // the dough puts that junction outside its normal aiming allowance.
  if((!p.dough||p.cuts.length<2)&&Math.abs(offset)>.38*at(p,foot))return {error:'Aim closer to the middle'}
  if(p.cuts.some(a=>Math.abs(Math.sin(angle-a))<.12))return {error:'Try a different angle'}
  let pivot=p.pivot||center
  if(!p.cuts.length)pivot=foot
  else if(p.cuts.length===1){
   const a=p.cuts[0]
   const shift=polar(a,(offset-normal(angle,pivot))/Math.sin(a-angle))
   pivot={x:pivot.x+shift.x,y:pivot.y+shift.y}
   if(inset(p,pivot)>.46)return {error:'Cross the first cut near the middle'}
  }else if(Math.abs(offset-normal(angle,pivot))>.27*at(p,foot))return {error:'Swipe through the intersection'}
  if(p.dough){
   // Judge each half of a swipe against its own extent. A small or
   // lopsided pizza can end well before the old 56-unit threshold.
   const left=along(angle,tip(p,angle+Math.PI,pivot))
   const right=along(angle,tip(p,angle,pivot))
   if(start>.56*left||end<.56*right)return short
  }
  return {angle,pivot}
 }
 function edges(p){
  // Older saves have ordered cuts with the first slice already numbered.
  if(!p.pivot)return [...p.cuts,...p.cuts.map(a=>a+Math.PI),p.cuts[0]+TAU]
  const a=p.cuts.map(n=>((n%Math.PI)+Math.PI)%Math.PI).sort((a,b)=>a-b)
  return [...a,...a.map(x=>x+Math.PI),a[0]+TAU]
 }
 // Intersection of a ray from the cut junction with the circular crust.
 function rim(q,a,r=100){
  const h=normal(a,q),d=Math.sqrt(r*r-h*h)-along(a,q)
  const v=polar(a,d)
  return {x:q.x+v.x,y:q.y+v.y}
 }
 // Use the outermost crossing, even where a rolled-in hollow makes
 // the cut leave and re-enter the dough. The pivot is inside the pie.
 function tip(p,a,q=p.pivot||center){
  if(!p.dough)return rim(q,a)
  if(Math.abs(q.x)+Math.abs(q.y)<1e-8)return polar(a,radius(p,a))
  const dx=Math.cos(a),dy=Math.sin(a)
  const point=d=>({x:q.x+dx*d,y:q.y+dy*d})
  let out=distance(q,rim(q,a,110)),inside=out
  while(inside>0&&inset(p,point(inside))>1){
   out=inside;inside=Math.max(0,inside-2)
  }
  for(let i=0;i<10;i++){
   const mid=(inside+out)/2
   if(inset(p,point(mid))>1)out=mid
   else inside=mid
  }
  return point((inside+out)/2)
 }
 function outline(p,n=360){
  return Array.from({length:n},(_,i)=>{
   const a=TAU*i/n
   return polar(a,radius(p,a))
  })
 }
 const cross=(a,b)=>a.x*b.y-a.y*b.x
 // Clip the outline against both sides of each wedge. The signed
 // shoelace sum also counts lobes beyond a hollow in the crust.
 function half(points,q,a,sign){
  const result=[],x=-Math.sin(a)*sign,y=Math.cos(a)*sign
  const side=v=>(v.x-q.x)*x+(v.y-q.y)*y
  let u=points.at(-1),d=side(u)
  for(const v of points){
   const f=side(v)
   if((d<0)!==(f<0)){
    const t=d/(d-f)
    result.push({x:u.x+t*(v.x-u.x),y:u.y+t*(v.y-u.y)})
   }
   if(f>=0)result.push(v)
   u=v;d=f
  }
  return result
 }
 const area=points=>points.reduce((sum,v,i)=>sum+cross(v,points[(i+1)%points.length]),0)
 function portions(p){
  const q=p.pivot||center,angles=edges(p)
  if(p.dough){
   const shape=outline(p),total=area(shape)
   return angles.slice(0,-1).map((a,i)=>area(half(half(shape,q,a,1),q,angles[i+1],-1))/total)
  }
  // Each piece is a circular sector plus two signed triangle areas.
  return angles.slice(0,-1).map((a,i)=>{
   const b=angles[i+1],u=rim(q,a),v=rim(q,b)
   const arc=(Math.atan2(v.y,v.x)-Math.atan2(u.y,u.x)+TAU)%TAU
   return (arc+(cross(q,u)-cross(q,v))/10000)/TAU
  })
 }
 function evenness(p){
  const parts=portions(p)
  const rms=Math.sqrt(parts.reduce((s,n)=>s+(6*n-1)**2,0)/6)
  return precision(rms,.025,.47)
 }
 function evaluate(p){
  const shape=p.dough&&PizzaDough.report(p)
  const base=shape?shape.score:stretch(p.radius)
  const spread=p.spoon||p.shreds?PizzaLadle.report(p):null
  const sauce=spread?spread.sauce:clamp(1-(p.loss||0))
  const cheese=spread?spread.cheese:1
  const hot=Math.max(...p.heat),cold=Math.min(...p.heat)
  // Slight char and a blonde crust are both fine. Judge the four
  // exposures separately so a burnt edge never cancels a raw one.
  const squared=n=>(1-n)**2
  const toast=n=>precision(n-1,.055,n<1?.51:.49)
  const rim=1-Math.sqrt(p.heat.reduce((sum,n)=>sum+squared(toast(n)),0)/4)
  const sole=p.sole==null?rim:toast(p.sole)
  const bake=1-Math.sqrt(.60*squared(rim)+.40*squared(sole))
  const cuts=evenness(p)
  const centre=Math.hypot(p.pivot?.x||0,p.pivot?.y||0)
  const sliceNote=cuts>.965?'Six even slices.':
   centre>5?'My cuts met off center. I’d move the first two closer in.':
   'One slice came out wider. I’d space the cuts more evenly.'
  const burnt=hot-1>1-cold
  const crust=hot<.72?'Still doughy. I pulled it too early.':
   cold>1.29?'The whole rim charred. I’d pull it earlier.':
   hot-cold>.35?'I’d turn it sooner. One edge got much darker than the other.':
   burnt?hot>1.29?'I left one edge in the fire too long.':'I’d turn that golden edge away from the fire a bit sooner.':
   'I’d give the pale edge a little longer by the fire.'
  const stone=p.sole>1?(p.sole>1.28?'The bottom caught. I’d let the stone cool a bit.':'I’d take it off the stone a little sooner.'):
   p.launch<365?'A pale base. Next time I’ll heat the stone longer.':'I’d give the base a few more seconds.'
  const notes={
   dough:shape?.thought||(base>.94?'An even, tender crust.':'I’d work around the rim more gently.'),
   sauce:spread?.sauceThought||'The tomato spread evenly.',
   cheese:spread?.cheeseThought||'The mozzarella melted evenly.',
   bake:bake>.97?'A crisp base and an even blush on the rim.':
    .4*squared(sole)>.6*squared(rim)?stone:crust,
   slices:sliceNote
  }
  // Weight by the visible result. A sizeable flaw is more noticeable
  // than a few small variations. No bonus for following a recipe or for
  // speed, and no fixed score ceilings. Redistribute omitted categories.
  const parts={dough:20,bake:40,slices:15}
  const spreadCount=Number(!!p.sauce)+Number(!!p.cheese)
  if(p.sauce)parts.sauce=25/spreadCount
  if(p.cheese)parts.cheese=25/spreadCount
  const grades={dough:base,sauce,cheese,bake,slices:cuts}
  let weight=0,error=0,worst=0,focus='bake'
  for(const [key,w] of Object.entries(parts)){
   const contribution=w*squared(grades[key])
   weight+=w;error+=contribution
   if(contribution>worst){worst=contribution;focus=key}
  }
  const score=Math.round(100*clamp(1-Math.sqrt(error/weight)))
  let thought=notes[focus]
  if(score>=97){
   thought=score===100?'That crunch. I wouldn’t change a thing.':'Crisp edges, soft middle. Just how I like it.'
   const has=k=>p.toppings.some(o=>o.kind===k)
   if(p.honey?.length&&has('chili'))thought='Honey first, then the heat of the chilies.'
   else if(p.honey?.length)thought='A little wildflower honey on that salty crust.'
   else if(has('trout')&&has('rosemary'))thought='Crisp rosemary over smoky flakes of trout.'
   else if(has('trout'))thought='The alder smoke comes through beautifully.'
   else if(has('garlic')&&has('mushroom'))thought='I love the sweet garlic with mushrooms.'
   else if(p.heirloom&&p.sauce)thought='Those golden tomatoes were worth the longer bake.'
   else if(has('rosemary'))thought='The rosemary goes crisp at the tips.'
   else if(has('garlic'))thought='The garlic turned golden and sweet.'
   else if(has('chili'))thought='Those tiny red rings pack a punch.'
   else if(!p.toppings.length)thought=p.cheese?(p.sauce?'Just tomato, melted mozzarella and a little char.':'A blanket of mozzarella, golden at the edges.'):p.sauce?'The tomatoes taste sweeter after the fire.':'Nothing but flour, salt and smoke.'
  }
  const marks=n=>Math.round(100*n)
  return {score,thought,notes,dough:marks(base),sauce:p.sauce?marks(sauce):null,cheese:p.cheese?marks(cheese):null,
   bake:marks(bake),rim:marks(rim),base:marks(sole),slices:marks(cuts)}
 }
 return {fresh,polar,distance,stretch,heat,stroke,edges,rim,tip,outline,portions,evenness,evaluate}
})()
