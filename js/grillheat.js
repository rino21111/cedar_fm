/* A cut heats from both sides. The scorch on the grate is immediate,
   but energy at the surface takes time to reach the thickest part.
   These are game rates, not a temperature or a recipe. */
window.GrillHeat=(()=>{
 'use strict'
 const {abs,min,max,exp}=Math
 // Time for one side over the middle. A portion cut off a large fish
 // can cook faster than the same species dressed whole.
 function thickness(fish){
  const cm=fish.cm
  const seconds=cm>=88?9.6+min(1.6,(cm-88)*.055):cm>55?6.9+(cm-55)*.054:4.6+(cm-11)*.064
  return seconds+({bass:.62,perch:.13,lake:.44,catfish:.49,pike:-.19,bluegill:.34,pumpkinseed:.30,brook:-.11,kokanee:.42}[fish.id]||0)
 }
 function prepare(fish){
  const cook=fish.cook??={side:0,skin:[0,0],x:0,y:0,started:false}
  // A legacy grill had only two surface counters. Preserve each
  // face exactly, including on a paused or already plated catch.
  if(!cook.dose){
   cook.dose=cook.skin.slice()
   cook.stored=[0,0]
   cook.core=inside(cook.dose)
   if(fish.plated){cook.core=max(1,cook.core);cook.finished=true}
  }
  return cook
 }
 // The average matters most once the heat fronts meet. Giving the
 // cold side extra weight keeps a deeply burned face from masking it.
 const inside=([a,b])=>min(1.95,.35*(a+b)+.30*min(a,b))
 function intensity({x,y}){
  return 1-.64*min(1,x*x+y*y)
 }
 function advance(c,seconds,dt,lifted=false){
  if(c.finished)return
  const heat=lifted?0:intensity(c),side=c.side
  // Hot bars bronze the skin much faster than a smoky indirect fire.
  // Stored heat continues inwards when the fish moves, even in the air.
  const lag=seconds*.24,k=1-exp(-dt/lag)
  for(let i=0;i<2;i++){
   const contact=i===side
   const flux=heat**.73*(contact?.90:.10)/seconds
   const incoming=dt*flux
   const change=(lag*flux-c.stored[i])*k
   c.stored[i]+=change
   c.dose[i]=min(2.6,c.dose[i]+incoming-change)
   if(!contact||lifted)continue
   const sear=dt*heat**1.35/(6.26+.116*seconds)
   c.skin[i]=min(1.88,c.skin[i]+sear)
   if(c.toast)c.toast[i]=min(1.88,c.toast[i]+sear*(.46+1.16*heat**2))
   if(c.alder)c.alder[i]=min(1,c.alder[i]+dt*(.014+.141*(1-heat)))
  }
  c.core=inside(c.dose)
 }
 function finish(c){
  if(c.finished)return
  // Plate once. Resting distributes the heat still in the crust. If
  // the middle was cold, a covered finish cooks it through but costs
  // the crisp surface and cannot produce a tin of smoked fish.
  c.finished=true
  for(let i=0;i<2;i++){
   c.dose[i]+=c.stored[i]*.68
   c.stored[i]=0
  }
  c.core=inside(c.dose)
  c.covered=c.core<.95
  if(c.covered)c.core=1
  if(c.alder){
   c.savedSmoke=!c.covered&&min(...c.alder)>=.43&&max(...c.skin)<1.46&&c.core<1.47
  }
 }
 function taste(fish){
  const c=fish.cook,high=max(...c.skin),low=min(...c.skin)
  const cut=fish.cm>=88?'steak':fish.cm>55?'fillet':'fish'
  if(c.covered)return high>1.27?'The outside caught before the middle cooked. I finished it under cover.':
   'Off too soon. I steamed it through under cover and lost the crisp edge.'
  if(high>=1.46)return low<.65?'One side blackened while the other stayed pale.':'Blackened and bitter. Less time over the hot center next time.'
  if(c.toast&&max(...c.toast)>1.16)return 'The maple scorched. I’ll try the cooler rim for the glaze.'
  if(c.core>=1.47)return 'Dry through the middle. The '+cut+' kept cooking as it rested.'
  if(c.alder){
   if(!c.savedSmoke)return 'Cooked through, but hardly any alder came through. More time near the rim next time.'
   if(c.firstTin)return 'Sweet alder smoke. I saved some flakes for the pizza oven.'
   return low<.46?'Soft and smoky, with a pale edge.':'A thin bronze crust and a gentle alder finish.'
  }
  if(high-low>.47)return 'The '+cut+' browned unevenly. I’ll turn it sooner next time.'
  if(low<.48)return 'Tender but pale. A brief sear over the middle would help.'
  if(c.core>1.27)return 'A little dry at the edges. I’ll lift it off sooner next time.'
  if(c.toast)return 'Glossy maple, salty miso and just a little char.'
  if(high>1.21)return 'Crisp at the edges, with a little extra char.'
  if(cut==='steak')return 'Golden crust. The center comes away from the bone in big flakes.'
  if(cut==='fillet')return 'Crisp skin and tender flakes, right to the thick end.'
  return 'Crisp skin on both sides. The flesh lifts off the bones.'
 }
 return {prepare,advance,finish,taste,thickness,intensity}
})()
