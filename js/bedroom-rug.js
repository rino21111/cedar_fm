/* Reweave the centre of the rug on the room's pixel grid. Keep the painted
   knots, loose fringe and contact shadow around the outside. */
window.bedroomRug=(g,key,shade)=>{
 'use strict'
 const night=key==='bed-night',day=key==='bed-day'
 const [wool,rib,cream,hem,sun,gleam]=night?
  ['#573a1e','#674320','#af673d','#875333']:
  day?['#796b34','#877837','#ecbf8b','#b7975d','#c4a046','#d4b44f']:
  ['#79572f','#876334','#e19a64','#b27b48','#ca7c20','#de8e26']
 const {round}=Math
 g.save()
 for(let y=387;y<=516;y++){
  const row=y-387,t=row/129
  const left=445-round(20*t),right=778+round(19*t)
  const span=(x,end,color)=>{
   g.fillStyle=color
   g.fillRect(x,y,end-x,1)
  }
  // The weft shows through in short paired threads. Broader ribs run
  // across the selvage at each end without interrupting the trim.
  const band=row%16
  const raised=band===2||band===3||band===10
  span(left,right,raised?rib:wool)
  if(!night&&!shade){
   const a=706-round(147*t),b=736-round(110*t)
   span(a,b,raised?gleam:sun)
   span(a-2,a,'#f9b74450');span(b,b+2,'#f9b74450')
  }
  // Round the two edges independently so the diagonal stays straight.
  for(const sign of [-1,1])for(const offset of [124,139]){
   const a=round(611+sign*(offset+14*t))
   const b=round(611+sign*(offset+8+15*t))
   span(a-sign,b+sign,hem)
   span(a,b,cream)
   if(band%4===2)span(a,b,'#fff2b833')
  }
  if(band===4||band===12)span(left,right,'#28122224')
  if(band===6||band===14){
   for(let x=left+6+(band===6?0:11);x<right-6;x+=22){
    span(x,x+4,'#ffdf941d')
    span(x+4,x+6,'#30162720')
   }
  }
  if(row<26&&!shade){
   const end=527-3*row
   span(left,end,night?'#ff912a28':day?'#ffdf7845':'#ff961d5a')
  }
  if(row<2||row>126)span(left,right,'#2711204d')
  if(row===2||row===126)for(let x=left+1;x<right-3;x+=6)span(x,x+3,'#ffe7a35a')
 }
 g.restore()
}
