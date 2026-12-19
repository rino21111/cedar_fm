/* One board. Number strokes (not individual shreds) in the order in which
   the cook put them down. A move changes the position of the original
   piece, an undo puts the surface back exactly as it was. */
window.PizzaPrep=(()=>{
 'use strict'
 const dressing=stage=>['sauce','cheese','top','glaze'].includes(stage)
 const mode=kind=>kind==='red'||kind==='gold'?'sauce':kind==='cheese'?'cheese':kind==='honey'?'glaze':'top'
 const mint=p=>p.layerSeq=(p.layerSeq||0)+1
 const log=(p,edit)=>{(p.prepLog??=[]).push(edit)}
 function enter(p){
  // Old saves stored each kind separately. Their original stacking order
  // was tomato, mozzarella, then individual toppings. Leave bakes and
  // photographs alone. Only a board still being dressed needs a history.
  if(p.prepLog)return
  p.prepLog=[];p.layerSeq=0
  if(p.phase==='sauce')p.tool=p.heirloom?'gold':'red'
  else if(p.phase==='cheese')p.tool='cheese'
  else if(p.phase==='top')p.tool=p.toppings.at(-1)?.kind
  for(const [kind,key,strokes] of [['sauce','spoon','spoonStrokes'],['cheese','shreds','cheeseStrokes']]){
   const items=p[key]
   if(items?.length){
    const starts=p[strokes]?.slice()||[]
    if(starts[0]!==0)starts.unshift(0)
    for(let i=0;i<starts.length;i++){
     const start=starts[i],end=starts[i+1]??items.length
     if(end<=start)continue
     const z=mint(p)
     for(let j=start;j<end;j++){
      items[j].z=z
      if(key==='spoon')items[j].gold=!!p.heirloom
     }
     log(p,{key,start})
    }
   }else if(p[kind])log(p,{key,start:0})
   delete p[strokes]
  }
  p.toppings.forEach((piece,at)=>{
   piece.z=mint(p)
   log(p,{key:'toppings',at,count:1})
  })
 }
 function choose(p,kind){
  enter(p)
  p.tool=kind;p.phase=mode(kind)
  if(p.phase==='sauce')p.spoon??=[]
  if(p.phase==='cheese')p.shreds??=[]
 }
 function tag(p,stroke,key){
  const items=p[key]
  if(items.length<=stroke.before)return
  if(!stroke.z){
   stroke.z=mint(p)
   log(p,{key,start:stroke.before})
  }
  for(let i=stroke.tagged??stroke.before;i<items.length;i++){
   if(key==='honey')(p.honeyZ??=[])[i]=stroke.z
   else{
    items[i].z=stroke.z
    if(key==='spoon')items[i].gold=p.tool==='gold'
   }
  }
  stroke.tagged=items.length
  if(key==='spoon'){
   p.sauce=true
   p.heirloom=p.heirloom||p.tool==='gold'
  }else if(key==='shreds')p.cheese=true
 }
 function edit(p,at,remove,...pieces){
  for(const piece of pieces)piece.z=p.toppings[at]?.z??mint(p)
  const before=p.toppings.splice(at,remove,...pieces)
  log(p,{key:'toppings',at,count:pieces.length,before})
 }
 function undo(p){
  const event=p.prepLog?.pop()
  if(!event)return
  const {key,start,at,count,before}=event
  if(key==='toppings')p.toppings.splice(at,count,...(before||[]))
  else{
   if(p[key])p[key].length=start
   if(key==='spoon'){
    p.sauce=!!start;p.heirloom=p.spoon?.some(d=>d.gold)||false
   }else if(key==='shreds')p.cheese=!!start
   else if(key==='honey')p.honeyZ.length=start
  }
 }
 // The order of a hundred shreds from a single gesture fits in one pair.
 function runs(shreds){
  const out=[]
  for(let i=0;i<shreds.length;i++){
   if(!i||shreds[i].z!==shreds[i-1].z)out.push(i,shreds[i].z)
  }
  return out
 }
 function restore(shreds,runs=[]){
  for(let i=0;i<runs.length;i+=2)
   for(let j=runs[i],end=runs[i+2]??shreds.length;j<end;j++)shreds[j].z=runs[i+1]
  return shreds
 }
 return {dressing,mode,enter,choose,tag,edit,undo,runs,restore}
})()
