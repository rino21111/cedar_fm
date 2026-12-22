/* Company for the pancakes. He climbs onto the bench across the table while
   there is a stack on it, and what he makes of one depends on the cooking. */
window.Breakfast=(()=>{
 'use strict'
 const {sin,PI,round,max,min}=Math
 const bench=[229,404],floor=[302,422],plate=[196,392]
 const clamp=v=>max(0,min(1,v))
 const seated=s=>s.dog?.room==='kitchen'&&s.room==='kitchen'&&!!s.dog.couch
 const waiting=s=>seated(s)&&s.p.seat==='kitchen'&&s.pancakes?.phase==='served'
 // Whatever stands on the table behind the dish would frame his head like
 // a portrait. It steps aside once he has landed and returns when he hops off.
 let landed=false
 const settled=s=>landed&&seated(s)
 const flight={start:.3,length:.62}
 let now=0,calm=false,air=null,chin=null,hat=null,study=null,hiding=0
 // A picture gets looked at before it gets eaten.
 const landing=()=>calm?.5:flight.start+flight.length
 function toss(s,v){
  now=v.t;calm=!!s.calm
  air={cake:Pancakes.top(s.pancakes),fruit:s.pancakes.fruit,at:v.t}
  hat=null
 }
 const lifted=()=>!!air&&!calm&&now-air.at>=flight.start
 function caught(cake,v,mood){
  now=v.t
  if(cake.dose>=1.9&&!calm)hat={cake,fruit:air?.fruit,until:v.t+1.15}
  if(cake.fruit?.length>=3&&air?.fruit!=='banana')chin=air?.fruit||'blueberry'
  study=mood==='tilt'?v.t+1.4:null
  hiding=mood==='sniff'?v.t+3.4:0
  air=null
 }
 // With a stack in front of him he sits up. A nap or a sniff he was in
 // the middle of on the floor stays on the floor.
 function pose(mood){
  if(study&&now<study)return 'tilt'
  if(now<hiding)return 'sniff'
  return air||hat||mood==='sleep'||mood==='sniff'?'sit':mood
 }
 function verdict(c,fruit){
  const say=(line,mood)=>({line,mood})
  if(max(...c.crust)>1.82)return say('He took it politely and hid it behind the cushion.','sniff')
  if(c.heat<.78)return say('He licked out the wet middle and left me the edge.','tilt')
  if(c.dose>=1.9)return say('Too big to catch. He wore it first.','happy')
  if(Pancakes.pictured(c))return say('He looked at the picture. Then he ate the picture.','tilt')
  if(c.fruit?.length>=3)return say({banana:'He found every slice of banana.',raspberry:'Red all over his chin.'}[fruit]||'Blue all over his chin.','happy')
  if(c.fold>.32)return say('He doesn’t mind a torn one.','happy')
  if(c.dose<.6)return say('One small one, gone in one gulp. He’s looking at yours.','happy')
  return say('Caught it clean. He’s looking at yours.','happy')
 }
 function clip(g,s,x,y,pet){
  if(!pet||!seated(s)||x>262)return
  // The table hides everything below his collar.
  g.beginPath();g.rect(0,0,960,540)
  g.moveTo(96,388.5);g.lineTo(251,388.5);g.lineTo(247,464);g.lineTo(96,464);g.closePath()
  g.clip('evenodd')
 }
 function over(g,s,v){
  if(s.room!=='kitchen')return
  const [x,y]=[s.dog.x,s.dog.y],mouth=[x-11,y-29]
  if(air&&lifted()){
   const u=clamp((v.t-air.at-flight.start)/flight.length)
   const px=plate[0]+(mouth[0]-plate[0])*u,py=plate[1]+(mouth[1]-plate[1])*u-62*sin(PI*u)
   Pancakes.single(g,air.cake,air.fruit,round(px*2)/2,round(py*2)/2,27*clamp(air.cake.r/58),u*5.2,.62+.3*sin(u*9))
  }
  if(!seated(s))return
  if(hat&&v.t<hat.until)Pancakes.single(g,hat.cake,hat.fruit,x-4,y-44+sin(v.t*9)*.6,36,-.12,.46)
  if(chin&&v.pet?.x==null){
   g.fillStyle=chin==='raspberry'?'#a01f35':'#3b2a78'
   for(const [a,b,w] of [[-15,-27,3],[-13,-25.5,3],[-10,-26.5,2]])g.fillRect(x+a,y+b,w,1.5)
  }
 }
 // The same two buttons as the last bite of supper, for a stack to share.
 let bar,ready=0,act
 // Keep the name tag off his face for as long as he is up there.
 const asking=s=>!!bar&&!bar.hidden||waiting(s)
 function build(){
  bar=document.createElement('div');bar.id='breakfast';bar.hidden=true
  bar.setAttribute('role','group');bar.setAttribute('aria-label','The stack')
  ;[['stack','Take a bite'],['share','Give him one']].forEach(([id,label],i)=>{
   const b=document.createElement('button');b.type='button'
   b.setAttribute('aria-keyshortcuts',i+1)
   const cap=document.createElement('kbd');cap.textContent=i+1
   b.append(cap,label);b.onclick=()=>{b.blur();act?.(id)}
   bar.append(b)
  })
  document.querySelector('#game').append(bar)
  addEventListener('keydown',e=>{
   if(bar.hidden||e.repeat||e.altKey||e.ctrlKey||e.metaKey||!['1','2'].includes(e.key))return
   const b=bar.children[e.key-1]
   if(!b.hidden){e.preventDefault();e.stopPropagation();b.click()}
  },true)
 }
 function tick(s,v,api,dt){
  now=v.t;calm=!!s.calm
  if(air&&now-air.at>2)air=null
  if(hat&&now>=hat.until)hat=null
  if(!seated(s))chin=null
  landed=seated(s)&&v.pet?.x==null
  const open=s.room==='kitchen'&&s.p.seat==='kitchen'&&s.pancakes?.phase==='served'&&!air&&!document.querySelector('#modal[open]')&&v.player?.breakfast==null&&
   !document.querySelector('#flash')?.textContent
  ready=open?ready+dt:0
  if(!bar){if(!open)return;build()}
  act=id=>api.act(id)
  const hide=ready<.5
  if(bar.hidden!==hide)bar.hidden=hide
  const pass=bar.lastChild,away=!waiting(s)
  if(pass.hidden!==away)pass.hidden=away
 }
 window.Discover?.add({tick,clip,over})
 return {bench,floor,settled,waiting,toss,lifted,landing,caught,pose,verdict,asking}
})()
