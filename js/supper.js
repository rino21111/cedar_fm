/* The last forkful is worth a thought. Eat it, share it, or feed the lake.
   Each choice shows up somewhere else on a later visit. */
window.Supper=(()=>{
 'use strict'
 const near=s=>s.room==='lake'&&s.p.seat&&window.House&&Math.abs(s.p.x-House.beachChair.x)<30
 function plate(s){
  if(near(s))return s.fishing?.shore
  if(s.room==='deck'&&s.p.seat==='resting')return s.discover?.takeHome
  return null
 }
 function clear(s,fish){
  fish.bites=3
  if(s.fishing.shore===fish)delete s.fishing.shore
  if(s.discover.takeHome===fish)delete s.discover.takeHome
 }
 const ends={ate:'ate every bite',dog:'gave him the last bite',lake:'threw the last bite in by the pier'}
 function done(s,fish,how){
  const size=fish.cm?Math.round(fish.cm)+' cm ':''
  const bait=fish.live?' I caught on a '+fish.live.toLowerCase():''
  window.Journal?.remember(s,['supper',s.day,fish.id,Math.round(fish.cm||0)].join('-'),'Supper was the '+size+fish.name.toLowerCase()+bait+'. I '+ends[how]+'.')
 }
 function choose(how,s,api){
  const fish=plate(s)
  if(!fish||fish.bites!==2)return false
  if(how==='ate'){api.act(s.room==='lake'?'seat':'supper');return true}
  if(how==='lake'&&s.room!=='lake')return false
  clear(s,fish);done(s,fish,how)
  if(how==='dog'){
   s.discover.treat='ready'
   api.dog(s.p.x+(s.room==='lake'?-34:-8),s.p.y+(s.room==='lake'?12:47))
   api.fx('iceBite',.4);api.react('food')
   api.toast('He licked the plate clean. He’ll remember that on the trail.',4200)
  }else{
   s.fishing.chum=s.elapsed+240
   api.fx('splash',.5,.3)
   api.toast('Something big turned over by the pier.',4200)
  }
  api.save()
  return true
 }
 // Fish near the pier stay up and feed for a few minutes.
 const chummed=s=>(s.fishing?.chum||0)>s.elapsed
 let bar,ctx
 const asking=()=>!!bar&&!bar.hidden
 const names=[['ate','Last bite'],['dog','Give it to him'],['lake','Toss it in the lake']]
 function build(){
  bar=document.createElement('div');bar.id='supper';bar.hidden=true
  bar.setAttribute('role','group');bar.setAttribute('aria-label','The last bite')
  names.forEach(([how,label],i)=>{
   const b=document.createElement('button');b.type='button';b.dataset.how=how
   b.setAttribute('aria-keyshortcuts',i+1)
   const cap=document.createElement('kbd');cap.textContent=i+1
   b.append(cap,label);b.onclick=()=>{b.blur();if(ctx)choose(how,...ctx)}
   bar.append(b)
  })
  document.querySelector('#game').append(bar)
  addEventListener('keydown',e=>{
   if(bar.hidden||e.repeat||e.altKey||e.ctrlKey||e.metaKey||!['1','2','3'].includes(e.key))return
   const b=bar.children[e.key-1]
   if(!b.hidden){e.preventDefault();e.stopPropagation();b.click()}
  },true)
 }
 let ready=0
 function tick(s,v,api,dt){
  const fish=plate(s),open=fish?.bites===2&&!document.querySelector('#modal[open]')
  // Let the fork come back down before asking.
  ready=open?ready+dt:0
  if(!bar){if(!open)return;build()}
  ctx=[s,api]
  const hide=ready<1
  if(bar.hidden!==hide)bar.hidden=hide
  bar.lastChild.hidden=s.room!=='lake'
 }
 function under(g,s,v,t){
  if(s.room!=='lake'||!chummed(s))return
  // Rings and a dark back where the scraps went in.
  const x=196,y=252,u=s.calm?.4:t%4.6/4.6
  g.fillStyle='#0b2c4a'+(s.calm?'70':Math.round(110*Math.sin(u*Math.PI)).toString(16).padStart(2,'0'))
  g.beginPath();g.ellipse(x-24+u*46,y+3,19,3.4,0,0,Math.PI*2);g.fill()
  for(const k of [0,.28]){
   const r=u-k
   if(r<0)continue
   g.strokeStyle='rgba(235,250,246,'+(.62*(1-r)).toFixed(2)+')';g.lineWidth=.9
   g.beginPath();g.ellipse(x,y,5+r*34,1.6+r*8,0,0,Math.PI*2);g.stroke()
  }
 }
 window.Discover?.add({tick,under})
 return {plate,asking,choose,done,chummed}
})()
