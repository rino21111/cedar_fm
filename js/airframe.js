/* Measure the folded paper. Hidden layers still contribute weight and
   balance, while a wing only presents its outer skin to the air. All of
   the choices on the desk, including a free design, use the same model. */
window.Airframe=(()=>{
 'use strict'
 const {min,max,abs,round}=Math
 const clamp=(x,a=0,b=1)=>min(b,max(a,x))
 const memo=new WeakMap()

 // Area and first moment along the body, via the polygon centroid.
 function mass(poly){
  let area=0,y=0
  for(let j=0,i=poly.length-1;j<poly.length;i=j++){
   const a=poly[i],b=poly[j],d=a[0]*b[1]-b[0]*a[1]
   area+=d;y+=(a[1]+b[1])*d
  }
  return [abs(area)/2,Math.sign(area)*y/6]
 }
 // Intersect each convex layer with a transverse section. Merge intervals
 // rather than adding their widths, especially at the tucked nose.
 function slice(wing,y){
  const spans=[]
  for(const poly of wing){
   let lo=Infinity,hi=-Infinity
   for(let j=0,i=poly.length-1;j<poly.length;i=j++){
    const a=poly[i],b=poly[j]
    if((a[1]>y)===(b[1]>y))continue
    const x=a[0]+(y-a[1])*(b[0]-a[0])/(b[1]-a[1])
    lo=min(lo,x);hi=max(hi,x)
   }
   if(hi>lo)spans.push([lo,hi])
  }
  let edge=0,sum=0,last=-Infinity
  for(const [l,r] of spans.sort((a,b)=>a[0]-b[0])){
   sum+=max(0,r-max(l,last));last=max(last,r)
   edge=max(edge,abs(l),abs(r))
  }
  return [sum,edge]
 }
 function geometry(model,d,shape){
  const {left,right,body}=model.panels(d)
  let weight=0,moment=0
  for(const p of [...left,...right,...body]){
   const [a,y]=mass(p);weight+=a;moment+=y
  }
  // A fine section through each wing, in millimetres. The drawing,
  // launch and bench read the same section measurements.
  const nose=shape.nose,length=310-nose,n=96,dy=length/n
  const wing=(polys,sign)=>{
   let area=0,m=0,span=0
   const sections=[]
   for(let i=0;i<n;i++){
    const y=(i+.5)*dy
    const [w,e]=slice(polys,y+nose)
    area+=dy*w;m+=dy*w*y;span=max(span,e)
    sections.push(e)
   }
   const edge=sections.findIndex(e=>e>span*.92)
   const outline=[]
   for(let i=0;i<=12;i++){
    const y=length*i/12
    outline.push([sign*sections[min(n-1,i*8)]/10,y/10])
   }
   return {area,m,span,sweep:edge*dy,outline}
  }
  const a=wing(left,-1),b=wing(right,1),area=a.area+b.area
  return {length:length/10,root:length/10,span:(a.span+b.span)/10,
   keel:shape.keel/10,fins:shape.fins/10,area:area/100,
   sweep:(a.sweep+b.sweep)/20,tip:(length-(a.sweep+b.sweep)/2)/10,
   cg:(moment/weight-nose)/10,centroid:(a.m+b.m)/area/10,
   asymmetry:(a.area-b.area)/area,outline:{left:a.outline,right:b.outline}}
 }
 function profile(p){
  const model=window.PaperFold.model
  const old=memo.get(p)
  if(old&&old.folds===p.folds&&old.count===p.folds?.length&&old.shape===p.shape&&old.stock===p.stock&&old.design===p.design)return old.result
  const draft=p.folds?.length===model.order(p).length?p:model.ideal(p)
  const shape=model.shape(draft)
  const m=geometry(model,draft,shape)
  const weight=p.weight||({graph:1.16,news:.78}[p.stock]||1)
  // Dimensionless indices, calibrated to the small airspeeds that fit the
  // porch. The ratings describe tendencies, not measured world records.
  const aspect=m.span*m.span/max(1,m.area)
  const load=clamp((m.area/weight-322)/108,-.68,1.42)
  const broad=clamp((m.span/m.length-.59)/.42,-.4,1.48)
  const fin=m.fins/2,keel=(m.keel-2.2)/1.7
  const balance=clamp((m.centroid-m.cg)/m.length,-.3,.45)
  const rating=n=>clamp(round(n),1,10)
  const speed=rating(7.4-load*1.35-broad*2.45+keel*1.2-fin*1.2)
  const glide=rating(5.25+load*1.45+broad*1.95-keel*1.1-fin*.6)
  const accuracy=rating(6.5-load*.68-broad+keel*1.2-fin*.7)
  const stunt=rating(4+fin*5-broad*.5-keel)
  const result={...m,weight,aspect,load,broad,fin,balance,speed,glide,accuracy,stunt}
  memo.set(p,{result,folds:p.folds,count:p.folds?.length,shape:p.shape,stock:p.stock,design:p.design})
  return result
 }
 return {profile}
})()
