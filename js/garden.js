/* The same plant lives in the room, on the potting bench and in the
   pantry. Changes run on the house clock, never on wall time. */
window.Garden=(()=>{
 'use strict'
 const {min,max,round,cos,sin,PI,hypot}=Math
 const clamp=(n,a=0,b=1)=>min(b,max(n,a))
 const kinds={bed:'fern',music:'monstera',basil:'basil',rosemary:'rosemary',deck:'flowers',pothos:'pothos',chili:'chili',mushroom:'mushroom'}
 const where={bed:'Bedroom',music:'Music room',pothos:'Kitchen',basil:'Kitchen',rosemary:'Kitchen',deck:'Deck',chili:'Kitchen',mushroom:'Deck bench',cutting:'Deck bench'}
 // Floor and ceiling of the preferred moisture range, water consumed and
 // shoots grown per game day. A stressed plant can always be nursed back.
 const guide={
  basil:['Sweet basil',.28,.79,.36,.26,'Pinch a soft tip above a pair of leaves. Two little shoots will fill the gap.'],
  rosemary:['Rosemary',.10,.53,.16,.12,'Let the earth dry between drinks. Cut only tender green ends.'],
  fern:['Bird’s nest fern',.35,.82,.29,.17,'Keep the compost lightly damp. Trim the tired fronds to make room for new ones.'],
  monstera:['Monstera',.18,.66,.22,.14,'Turn the pot as it leans toward the light. Take a stem with a node to grow a new plant.'],
  pothos:['Golden pothos',.17,.68,.23,.24,'Pinch the long vines to make them branch. One node in water can grow a new vine.'],
  flowers:['Daisies',.22,.73,.31,.18,'Snip the spent heads for a fresh flush of flowers. Rain helps water the planter.'],
  chili:['Red chilies',.20,.70,.27,.22,'Keep the roots evenly moist. The first flowers give way to little green peppers. Let them turn red.'],
  mushroom:['Oyster mushrooms',.38,.85,.32,.28,'Mist the block lightly. Pick when the caps fan out. More will follow in the same spot.']
 }
 const culinary=new Set(['basil','rosemary','chili','mushroom'])
 const canRoot=new Set(['basil','rosemary','monstera','pothos'])
 const damp=p=>p.water>=guide[p.kind][1]+.08
 const day=s=>(s.day||1)*1440+(s.minute||0)
 const harvested=(s,id)=>!!s.discover?.garden?.harvests[id]
 function seed(id,kind,growth,water){
  return {id,kind,growth,water,wilt:0,yellow:0,bush:0,lean:0,ripe:0,custom:false,pruned:{}}
 }
 function grow(p,minutes,sun,rain,pot){
  const [_,low,high,dry,speed]=guide[p.kind]
  const d=minutes/1440
  // Drain surplus more quickly than normal evaporation, especially through
  // a pierced stoneware planter. The yellow tips take longer to recover.
  const runoff=(pot?.drain??(p.custom?5:2.5))*max(0,p.water-high)
  const loss=dry*(.72+.45*sun)*(pot?.drying??1)
  p.water=clamp(p.water+d*((p.id==='deck'?rain*.38:0)-loss-runoff))
  const thirsty=clamp((low-p.water)/low)
  const boggy=clamp((p.water-high)/(1-high))
  const healthy=clamp(1-thirsty*1.6-boggy*1.45)
  // Leaves turned away from the window unfurl more slowly.
  const exposure=1-.35*clamp((-p.lean-.55)/.45)
  const light=p.kind==='mushroom'?1:(.45+.78*sun)*exposure
  p.wilt=clamp(p.wilt+d*(thirsty*1.4-healthy*3))
  p.yellow=clamp(p.yellow+d*(boggy*4-healthy*.52))
  const vitality=healthy*light*(1-.5*p.wilt-.45*p.yellow)
  const growth=d*speed*vitality
  p.growth=clamp(p.growth+growth-.05*d*(thirsty+boggy),.12,p.waiting ? .21 : 1)
  if(p.kind!=='mushroom')p.lean=clamp(p.lean-.25*d*sun,-1,1)
  // First flush is quick so the cook can see buds form during a walk.
  if(p.started&&!p.waiting){
   if(p.kind==='chili'||p.kind==='mushroom'){
    if(p.growth<.71)p.growth=min(.71,p.growth+minutes*vitality/120)
    p.ripe=clamp(p.ripe+minutes*vitality/(p.kind==='chili'?110:56))
   }else if(p.kind==='flowers')p.ripe=clamp(p.ripe+growth*4)
  }
  for(const i of Object.keys(p.pruned)){
   const change=min(p.pruned[i],growth*6)
   p.pruned[i]-=change
   if(p.kind==='basil'||p.kind==='pothos')p.bush=clamp(p.bush+change*.27)
   if(p.pruned[i]<=0)delete p.pruned[i]
  }
 }
 function sync(s){
  const found=s.discover??={}
  let a=found.garden
  const t=day(s)
  const pantry=found.pantry||{}
  if(!a){
   a=found.garden={stamp:t,beds:{},harvests:{}}
   if(found.legacyGarden){
    found.pantry=pantry
    pantry.mushroom??={room:'deck'}
    pantry.basil??={room:'kitchen'}
    for(const k of culinary)if(pantry[k])a.harvests[k]=s.day||1
    delete found.legacyGarden
   }
  }
  // Don't re-grow the same afternoon when the sky dial winds backwards.
  const dt=t-a.stamp
  if(dt>=1){
   if(a.jar)a.jar.roots=clamp(a.jar.roots+dt/100)
   const rain=clamp(s.rain||0),pot=window.PotteryHome?.at(s,'planter')
   for(let now=max(a.stamp,t-7*1440);now<t;){
    const n=min(30,t-now)
    const sun=clamp(sin(((now+n/2)%1440-320)*PI/800))*(1-.53*rain)
    for(const p of Object.values(a.beds))grow(p,n,sun,rain,p.custom?pot:null)
    now+=n
   }
   a.stamp=t
  }
  for(const [id,kind] of Object.entries(kinds)){
   if((id==='chili'||id==='mushroom')&&!pantry[id])continue
   let p=a.beds[id]
   if(!p){
    const [_,low,high]=guide[kind]
    const supply=harvested(s,id)
    const wet=s.watered?.[id==='rosemary'?'kitchen':id]===s.day
    const newCrop=!supply&&culinary.has(kind)
    p=a.beds[id]=seed(id,kind,newCrop?(id==='basil' ? .48 : .16):.68,wet?high:newCrop?low*.56:(low+high)/2)
    p.started=wet||!newCrop
    p.ripe=p.started&&id!=='basil'?1:0
    if(id==='rosemary'&&!supply)p.waiting=true
    if(!p.started)p.wilt=.21
   }
   if(p.waiting&&pantry.rosemary){
    delete p.waiting
    p.growth=.42
   }
  }
  // If an old pot is replaced on the kiln shelf by another form,
  // the plant goes back into its ordinary pot with ordinary drainage.
  const custom=window.Ceramics?.fitted(s,'planter')
  if(a.planter&&!custom)fit(a,undefined)
  if(a.planter===undefined&&custom){
   a.planter='basil'
   a.beds.basil.custom=true
  }
  return a
 }
 function get(s,id){
  const a=s.discover?.garden
  if(!a||(!a.beds[id]&&s.discover.pantry?.[id]))return sync(s).beds[id]
  return a.beds[id]
 }
 function water(p,amount,pot){
  if(p.custom&&pot)amount/=pot.soil
  p.water=clamp(p.water+amount)
  const [_,lo,hi]=guide[p.kind]
  if(p.water>=lo){
   p.started=true
   p.wilt=clamp(p.wilt-amount*1.8)
  }
  if(p.water>hi)p.yellow=clamp(p.yellow+amount*(p.water-hi)*1.8)
 }
 function inspect(p,cut){
  const [_,low]=guide[p.kind]
  if(p.waiting)return 'A very young sprig. Look for a stronger rosemary cutting by the spring.'
  if(p.water<low)return p.kind==='mushroom'?'Give the block a light mist first.':'The leaves need a drink first.'
  if(p.wilt>.48)return p.kind==='mushroom'?'It takes a little time to absorb the water.':'Give the limp leaves a little time to lift.'
  if(!p.started)return 'Give the roots a first drink.'
  if(p.water>.94)return p.kind==='mushroom'?'Let the block drain for a while.':'The roots need air. Let the soil drain for a while.'
  if(p.yellow>.72&&(cut||culinary.has(p.kind)))return p.kind==='mushroom'?'Give the block time to recover.':'Let the roots recover before picking a fresh tip.'
  if(cut&&!canRoot.has(p.kind))return 'This one won’t root in the glass.'
  if(p.kind==='mushroom'&&p.ripe<.84)return 'Let the caps open a little more.'
  if(p.kind==='chili'&&p.ripe<.84)return 'Wait for the peppers to turn red.'
  if(p.growth<(cut ? .37 : .32))return 'Leave these young shoots to grow a little longer.'
  return ''
 }
 function snip(s,p,i,cut){
  const a=s.discover.garden
  const reason=inspect(p,cut)
  if(reason)return {note:reason}
  if(p.pruned[i]>.52)return {note:'That stem has just been cut. Try another tip.'}
  if(cut&&(a.jar||a.beds.cutting))return {note:'There’s already a cutting on the bench.'}
  p.pruned[i]=1
  p.growth=clamp(p.growth-(cut ? .18 : .105))
  if(cut){
   a.jar={kind:p.kind,roots:0,source:p.id}
   return {cut:true,note:'A fresh cutting in water. Look for roots on the deck bench.'}
  }
  if(p.kind==='flowers')p.ripe=clamp(p.ripe-.29)
  if(p.kind==='chili'||p.kind==='mushroom')p.ripe=0
  if(culinary.has(p.kind)){
   const first=!a.harvests[p.kind]
   a.harvests[p.kind]??=s.day||1
   return {ok:true,harvest:first,note:first?guide[p.kind][0]+' for the pizza oven.':'Picked for the kitchen. The stems will grow back.'}
  }
  p.yellow=clamp(p.yellow-.22)
  return {ok:true,note:'A clean cut. Watch for fresh growth in the days ahead.'}
 }
 function fit(a,id){
  if(id&&(!a.beds[id]||id==='deck'||id==='mushroom'))return
  if(a.planter)a.beds[a.planter].custom=false
  a.planter=id
  if(id)a.beds[id].custom=true
 }
 function transplant(a,custom){
  if(!a.jar||a.jar.roots<1||a.beds.cutting)return false
  const {kind,source}=a.jar
  delete a.jar
  a.beds.cutting=seed('cutting',kind,.24,guide[kind][1]+.08)
  a.beds.cutting.started=true
  a.beds.cutting.source=source
  if(custom)fit(a,'cutting')
  return true
 }
 // Close-up tools are drawn at the same pixel pitch as the plant.
 function strokes(g){
  const ellipse=(x,y,w,h,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,PI*2);g.fill()}
  const path=(d,c,w=0)=>{
   const p=new Path2D(d)
   if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke(p)}
   else{g.fillStyle=c;g.fill(p)}
  }
  const grad=(x,X,...colors)=>{
   const m=g.createLinearGradient(x,0,X,0)
   colors.forEach((col,i)=>m.addColorStop(i/(colors.length-1),col))
   return m
  }
  return {ellipse,path,grad}
 }
 function jar(g,s,x,base,w,h){
  const cutting=s.discover.garden.jar
  const {ellipse,path,grad}=strokes(g)
  g.save();g.translate(x,base);g.scale(w/80,h/211)
  ellipse(5,-5,43,10,'#200b1759')
  const glass='M-31 -113Q-36 -110 -31 -95L-40 -82L-38 -12Q-36 8 34 -7L38 -14L40 -82L31 -95Q36 -110 31 -113Z'
  path(glass,'#2d697e76');path(glass,'#382327',2)
  ellipse(0,-112,32,8,'#2d3029c9')
  ellipse(0,-112,30,5,'#673429')
  ellipse(0,-19,37,11,'#56848876')
  path('M-37 -74L-35 -19Q-29 0 35 -16L37 -74Z','#47838fbf')
  ellipse(0,-74,37,9,'#a0c0b3cc')
  if(cutting){
   const {kind,roots}=cutting
   for(let i=0;i<9;i++){
    const k=clamp(roots*1.6-i*.075),x=7-i*1.2,y=-53+i*.75
    if(k<.02)continue
    const bend=i%2?1:-1,len=25+11*cos(i)
    const d='M'+x+' '+y+'q'+(k*bend*i*2.8)+' '+(k*14)+' '+(k*bend*len*.54)+' '+(k*len)
    path(d,'#7e6956',2.7);path(d,'#ffdf9e',1.35)
   }
   const stem='M7 -49L-3 -95L-2 -145L8 -164L4 -189'
   path(stem,'#1e211b',6);path(stem,'#597d22',4);path(stem,'#bcbd36',1.5)
   if(kind==='rosemary'){
    for(let i=0;i<18;i++){
     const y=-126-i*3.35
     const x=i<6?-2:i<12?i-7:7
     GardenArt.leaf(g,x,y,(i%2?1:-1)*(14+cos(i)*6),-13,5,i%3+4)
    }
   }else{
    const broad=kind==='monstera'
    const ivy=kind==='pothos'
    GardenArt.leaf(g,4,-186,-30,-9,16,5)
    GardenArt.leaf(g,6,-175,37,-8,19,5)
    GardenArt.leaf(g,6,-164,-52,broad?9:-3,broad?36:23,6,broad)
    GardenArt.leaf(g,-2,-146,49,ivy?22:5,broad?32:24,4,broad)
    GardenArt.leaf(g,-2,-144,-31,ivy?31:7,19,5)
   }
  }
  path(glass,grad(-40,40,'#255b6b99','#d3ffff4a','#f7dcac1a','#13102121','#133c5263','#973d3266','#ffcb8936'))
  ellipse(0,-9,36,6,'#17303b66')
  path('M-32 -111Q-26 -99 31 -110M-32 -97Q-15 -87 31 -96M-38 -74Q-16 -62 36 -73M-37 -13Q-16 3 34 -10','#ffe9bfbf',1.5)
  path('M-27 -20L-29 -80L-23 -90M-24 -110L-24 -100','#fff6ba8a',5)
  path('M-29 -24L-30 -52M-29 -68L-29 -81M-27 -112L-27 -107M-17 -107L-3 -106M32 -57L32 -30','#fff1c0',2)
  g.restore()
 }
 function shears(g,x,y,open){
  const {ellipse,path,grad}=strokes(g)
  g.save();g.translate(x,y)
  const blade=grad(-10,12,'#463536','#eac385','#fff1d3','#474344')
  for(const side of [-1,1]){
   g.save();g.scale(side,1);g.rotate(open*.13-.06)
   const steel='M-8 8L-2 3L0 -3L10 -27Q11 -3 3 2L-6 12Z'
   path(steel,'#27191b',2);path(steel,blade)
   path('M3 -6L9 -23','#fffacc',1)
   const handle='M-3 4Q-18 11 -17 29C-15 39 -2 33 -3 24L-5 15L0 6Z'
   path(handle,'#36161a',2);path(handle,grad(-17,-4,'#9f2a14','#f87724','#9b2411'))
   ellipse(-10,24,4,7,'#491f13')
   path('M-15 18Q-15 12 -10 10','#ffd472',1.7)
   g.restore()
  }
  ellipse(0,0,4,4,'#4d2820');ellipse(-.5,-1,2.6,2.6,'#f6c663')
  g.restore()
 }
 function wateringCan(g,x,y,tilt,t,amount,spray){
  const {ellipse,path,grad}=strokes(g)
  const spout='M34 17C56 7 58 -23 74 -33L81 -25Q70 -19 61 9L34 23Z'
  const handle='M-10 -10C-49 -36 -45 24 -11 12'
  const burn='#41241a',lit='#fff59a'
  g.save();g.translate(round(x),round(y));g.rotate(tilt*.82)
  for(const [w,c] of [[10,burn],[7,'#b36224'],[2,'#f4b644']])path(handle,c,w)
  path(spout,burn,3.7);path(spout,'#d2893d')
  path('M48 8Q56 -9 75 -31',lit,2)
  path('M42 17Q50 15 60 -6','#84401b',3)
  path('M71 -36L84 -24',burn,9);path('M71 -36L84 -24','#d98b36',6)
  path('M72 -37L85 -25',lit,1.5)
  const brass=grad(-23,39,'#813517','#ec8934','#ffd470','#c80','#953716','#783419','#d58f38')
  const barrel='M-15 -21Q7 -31 31 -21L38 22Q15 33 -22 22Z'
  path(barrel,burn,4);path(barrel,brass)
  path('M-15 -20Q1 -13 31 -20M-21 17Q9 23 36 17','#78441a',2)
  path('M-15 -19Q1 -12 31 -19M-21 16Q9 22 36 16M-22 22Q13 30 37 22','#ffe387',1.5)
  ellipse(8,-21,22,4,'#632d18');ellipse(10,-21,15,2,'#32171a')
  path('M-11 -19L-16 13','#ffd760',2.5);path('M-7 -14L-8 11',lit,1.7)
  ellipse(-5,-7,3,1,lit);ellipse(18,12,1,1,'#732511')
  g.restore()
  if(!amount)return
  const a=tilt*.82,ox=x+79*cos(a)+31*sin(a),oy=y+79*sin(a)-31*cos(a)
  for(let i=0;i<18;i++){
   const u=(t*3.2+i*.388)%1
   const target=spray?20:5
   const sx=ox+(157-ox)*u+sin(i*14)*target*u
   const sy=oy+(223-oy)*u*u
   g.fillStyle=i%3?'#ffeab7':'#80bfd1'
   g.fillRect(round(sx),round(sy),1.8,spray?2:4)
  }
 }
 function soil(p){
  const [_,lo,hi]=guide[p.kind]
  if(p.water>hi+.12)return 'Waterlogged'
  if(p.water>hi)return 'Wet through'
  if(p.water<lo*.46)return 'Dust dry'
  if(p.water<lo)return 'Dry'
  if(!damp(p))return 'Just moist'
  return 'Damp'
 }
 function status(p){
  if(p.waiting)return 'A small sprig'
  if(p.yellow>.25)return p.kind==='mushroom'?'Soggy block':'Yellow tips'
  if(p.kind==='chili')return p.ripe>=.84?'Ripe peppers':p.ripe>.34?'Green peppers':p.growth>.25?'In bloom':'Seedling'
  if(p.kind==='mushroom')return p.ripe>=.84?'Open caps':p.ripe>.2?'New caps':'Resting'
  if(p.wilt>.43)return 'Drooping'
  if(p.growth<.32)return 'Young shoots'
  if(p.lean<-.65)return 'Leaning'
  if(p.bush>.46)return 'Branching'
  return p.growth>.84?'Full grown':'Growing'
 }
 function guidance(p){
  const [_,lo,hi,,,hint]=guide[p.kind]
  if(p.waiting)return inspect(p)
  if(p.water>hi)return p.kind==='mushroom'?'The block glistens. Let it dry before misting again.':'The surface glistens. Let the roots breathe before adding any more.'
  if(p.water<lo)return p.kind==='mushroom'?'Mist the growing block until it darkens.':'The surface feels dry. Hold the can until the soil darkens.'
  if(p.yellow>.5)return p.kind==='mushroom'?'Give the block time to drain.':culinary.has(p.kind)?'Let the soil dry. New leaves will sprout green.':'Cut away the oldest yellowing tips to make room for new growth.'
  if(p.wilt>.48)return p.kind==='mushroom'?'The block is damp again. Watch for fresh caps.':'The soil is damp. Give the limp leaves a little time to lift.'
  if(p.lean<-.65)return 'One side is growing slowly in the shade. Turn it toward the light.'
  if(p.kind==='mushroom'&&p.ripe<.84)return 'Look for tiny pins on the growing block. Wait for the caps to fan out.'
  if(p.kind==='chili'&&p.ripe>=.84)return 'These red pods are ready for the kitchen. Pick them by the stem.'
  if(p.kind==='basil'&&p.growth<.32)return 'Leave a pair of leaves for the next shoots. They’ll fill in over a day or two.'
  return hint
 }
 function open(host,s,api,initial){
  const a=sync(s),pot=window.PotteryHome?.at(s,'planter')
  const roomVisited=r=>s.room===r||s.discover.journal?.places?.some(v=>v.room===r)
  const available=id=>id===initial||id==='cutting'||roomVisited(['music','bed','deck'].includes(id)?id:id==='mushroom'?'deck':'kitchen')
  const pages=()=>[...Object.keys(a.beds).filter(available),
   ...(!a.beds.cutting&&((a.jar?'cutting':'bench')===initial||a.jar||roomVisited('deck'))?[a.jar?'cutting':'bench']:[])]
  let id=initial==='bench'&&(a.jar||a.beds.cutting)?'cutting':initial
  if(!pages().includes(id))id='basil'
  let p=a.beds[id],tips=[],mode='',choice=0,pouring=false,watered=false,pointer=null
  let t=0,turnAt=-1,note='',until=0,lift=0,raf=0,last=0,fall=null
  const root=document.createElement('div')
  root.className='gr-bench'
  root.style.setProperty('--worktop','url("'+asset('worktop.png')+'")')
  root.innerHTML=`
   <div class="gr-stage">
    <canvas tabindex="0" width="396" height="366" aria-label="Tend a plant. Hold W to water. R turns the pot. H trims or picks, C takes a cutting. Choose a stem with arrows and press Enter."></canvas>
   </div>
   <section class="gr-book">
    <nav><button data-go="prev" aria-label="Previous plant">‹</button>
     <div><small></small><strong></strong></div>
     <button data-go="next" aria-label="Next plant">›</button></nav>
    <div class="gr-observe"></div>
    <p role="status"></p>
    <div class="gr-tools">
     <button data-go="water" title="Hold W">Hold to water</button>
     <button data-go="turn" title="R">Turn pot</button>
     <button data-go="trim" title="H"></button>
     <button data-go="root" title="C">Take cutting</button>
     <button data-go="pot"></button>
     <button data-go="clay">Clay pot</button>
     <button data-go="home">Join parent plant</button>
    </div>
   </section>`
  host.appendChild(root)
  const $=selector=>root.querySelector(selector)
  const canvas=$('canvas'),g=canvas.getContext('2d')
  const controls=Object.fromEntries([...root.querySelectorAll('button')].map(el=>[el.dataset.go,el]))
  const closeup=()=>canvas.focus({preventScroll:true})
  function say(text,seconds=3.5){note=text;until=t+seconds}
  function endWater(){
   if(!pouring)return
   pouring=false
   update()
   api.save()
  }
  function show(other){
   endWater()
   id=other;p=a.beds[id];mode='';choice=0;fall=null
   note='';lift=0;turnAt=-1
   tips=[]
   update();draw()
  }
  function switchBy(step){
   const all=pages()
   if(all.length<2)return
   show(all[(all.indexOf(id)+step+all.length)%all.length]);api.fx('page',.46)
  }
  const handmade=()=>!!window.Ceramics?.fitted(s,'planter')
  function update(){
   const glass=!p&&a.jar
   const kit=handmade()
   const txt=(el,v)=>{if(el.textContent!==v)el.textContent=v}
   txt($('small'),where[id]||'On the deck')
   txt($('strong'),p?guide[p.kind][0]:glass?guide[glass.kind][0]:'Potting bench')
   controls.next.disabled=controls.prev.disabled=pages().length<2
   const ready=glass&&glass.roots>=1
   txt($('.gr-observe'),p?soil(p)+' · '+status(p):ready?'Ready for soil':glass?glass.roots>.2?'New roots':'In water':'A clean glass')
   const advice=p?guidance(p):ready?'Bury the roots, keeping the stem above the soil.':glass?'Watch for roots in two game hours. Use the clock to skip ahead.':
    'Turn to a leafy plant with the arrows. Take a cutting to root it here.'
   const aim=mode==='root'?'Choose a leafy stem to root in water.':p?.kind==='mushroom'?'Choose an open cap.':p?.kind==='chili'?'Choose a ripe pepper.':'Choose a growing tip.'
   txt($('p'),until>t&&note?note:mode?aim+' Tap to snip or use arrows and Enter.':advice)
   controls.water.hidden=controls.trim.hidden=!p
   controls.turn.hidden=!p||p.kind==='mushroom'
   controls.root.hidden=!p||!canRoot.has(p.kind)||!!a.jar||!!a.beds.cutting||p.waiting
   controls.pot.hidden=p?!kit||p.kind==='mushroom'||id==='deck':!ready
   controls.clay.hidden=!ready||!kit
   controls.home.hidden=id!=='cutting'||!p||p.growth<.42
   txt(controls.water,p?.kind==='mushroom'?'Hold to mist':'Hold to water')
   txt(controls.trim,mode==='trim'?'Cancel':p&&culinary.has(p.kind)?p.kind==='mushroom'?'Pick caps':p.kind==='chili'?'Pick peppers':'Pick tips':'Trim')
   txt(controls.root,mode==='root'?'Cancel':'Take cutting')
   txt(controls.pot,p?p.custom?'Use plain pot':'Use handmade pot':'Pot in soil')
   controls.water.classList.toggle('active',pouring)
   controls.root.classList.toggle('active',mode==='root')
   controls.trim.classList.toggle('active',mode==='trim')
  }
  function startWater(){
   if(!p||pouring)return
   mode='';note='';pouring=true
   water(p,.065,pot)
   if(id===initial)watered=true
   api.fx(p.kind==='mushroom'?'drop':'water',.45)
   update()
  }
  function nearest(q){
   let best=Infinity,index=0
   tips.forEach(({x,y},i)=>{
    const e=hypot(q.x-x,q.y-y)
    if(e<best){index=i;best=e}
   })
   return {index,best}
  }
  function cut(i){
   if(!p||!tips[i])return
   const result=snip(s,p,i,mode==='root')
   const tip=tips[i]
   mode='';choice=0
   if(result.cut||result.ok){
    api.fx('snap',.35)
    if(!s.calm)fall={at:t,x:tip.x,y:tip.y,kind:p.kind}
    if(result.harvest)api.onHarvest?.(p.kind)
    if(result.cut)show('cutting')
    api.save()
   }
   say(result.note);update();draw()
  }
  function act(name){
   endWater()
   if(controls[name]?.hidden)return
   note=''
   if(name==='prev'||name==='next'){switchBy(name==='next'?1:-1);return}
   if(name==='water'){startWater();endWater();return}
   if(name==='trim'||name==='root'){
    if(mode===name){mode='';update();return}
    const issue=inspect(p,name==='root')||(tips.every((_,i)=>p.pruned[i]>.52)?'All the stems have been snipped. Give them time to grow back.':'')
    mode=issue?'':name
    choice=max(0,tips.findIndex((tip,i)=>!(p.pruned[i]>.52)))
    if(issue)say(issue)
    else api.fx('click',.35)
   }else if(name==='turn'){
    p.lean=-p.lean
    p.flipped=!p.flipped
    turnAt=t;mode=''
    api.fx('cloth',.5)
    say('The other side faces the light now.')
    api.save()
   }else if(name==='pot'||name==='clay'){
    if(p)fit(a,p.custom?null:id)
    else{
     if(!transplant(a,name==='clay'))return
     show('cutting')
    }
    mode=''
    api.fx('drop',.46)
    say(p.custom?pot?.note||'In my own planter. The drainage hole helps the roots breathe.':'Settled into fresh soil on the bench.')
    api.save()
   }else if(name==='home'){
    const mother=a.beds[p.source]
    mother.bush=clamp(mother.bush+.46)
    mother.growth=clamp(max(p.growth,mother.growth)+.06)
    if(p.custom)fit(a,p.source)
    delete a.beds.cutting
    show(p.source)
    api.fx('cloth',.58)
    say('The two stems share a pot now. The glass is free for another cutting.')
    api.save()
   }
   update();draw();closeup()
  }
  function draw(){
   g.clearRect(0,0,396,366)
   const {ellipse,path}=strokes(g)
   for(let i=0;i<8;i++)ellipse(217-i*2,299-i*.6,(p?104:72)-i*5,24-i*2,'#240d1625')
   if(!p){
    jar(g,s,198,301,114,269)
    return
   }
   g.save()
   const phase=clamp((t-turnAt)/.44)
   if(!s.calm&&phase<1)g.translate(0,-round(sin(phase*PI)*7))
   tips=GardenArt.draw(g,s,id,198,300,267,269,{t,wind:.9})
   g.restore()
   if(fall){
    const u=clamp((t-fall.at)/.74)
    g.save()
    g.translate(fall.x+sin(u*1.5)*18,fall.y+(325-fall.y)*u*u)
    g.rotate(4*u);g.globalAlpha=clamp((1-u)*4)
    path('M0 0Q-15 -12 1 -23Q12 -9 0 0',fall.kind==='chili'?'#ee4127':fall.kind==='mushroom'?'#f3ce8c':'#62952a')
    path('M0 1L1 -18','#c7d366',1)
    g.restore()
    if(u===1)fall=null
   }
   if(p.water>.83){
    g.save()
    g.globalAlpha=clamp((p.water-.83)*5)
    path('M146 218Q162 220 178 219M177 222L188 222M227 222L236 221','#ffd387',2)
    g.restore()
   }
   const mist=p.kind==='mushroom'
   g.save();g.globalAlpha=1-lift*.8
   ellipse(62,329,47,11,'#25101c66')
   g.restore()
   wateringCan(g,49+24*lift,305-166*lift,lift,t,pouring&&lift>.8,mist)
   if(mode&&tips.length){
    const q=tips[choice]||tips[0]
    for(const {x,y} of tips){
     g.strokeStyle='#fff1a9b8';g.lineWidth=1.3;g.beginPath();g.arc(x,y,8,0,PI*2);g.stroke()
    }
    g.save();g.translate(q.x+21,q.y+21);g.rotate(-.77);shears(g,0,0,1);g.restore()
   }else{
    ellipse(327,319,29,8,'#27141c66')
    g.save();g.translate(328,304);g.rotate(.63);shears(g,0,0,.1);g.restore()
   }
  }
  function coord(e){
   const b=canvas.getBoundingClientRect()
   return {x:(e.clientX-b.left)*396/b.width,y:(e.clientY-b.top)*366/b.height}
  }
  function down(e){
   if(!p||pointer||e.button!==0)return
   e.preventDefault()
   closeup()
   const q=coord(e)
   const pick=nearest(q)
   const tool=pick.best<27?'tip':q.y>255&&q.x<115?'water':q.y>259&&q.x>286?'shears':
    q.y>232&&q.x>116&&q.x<285?'turn':'tip'
   pointer={id:e.pointerId,tool}
   canvas.setPointerCapture(e.pointerId)
   if(tool==='water')startWater()
   else if(tool==='shears')act('trim')
   else if(tool==='tip'&&(pick.best<57||mode)){
    if(!mode)act('trim')
    choice=pick.index
   }
  }
  function move(e){
   if(!mode||!tips.length)return
   const q=nearest(coord(e))
   if(q.best<55)choice=q.index
  }
  function up(e){
   if(!pointer||e.pointerId!==pointer.id)return
   const {tool}=pointer
   pointer=null
   endWater()
   if(e.type!=='pointerup')return
   if(tool==='turn')act('turn')
   if(mode&&(tool==='tip'||tool==='shears')){
    const {best,index}=nearest(coord(e))
    if(best<55)cut(index)
   }
  }
  canvas.onpointerdown=down;canvas.onpointermove=move
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=up
  for(const [name,el] of Object.entries(controls)){
   el.onclick=e=>{if(name!=='water'||!e.detail)act(name)}
  }
  controls.water.onpointerdown=e=>{
   if(e.button!==0)return
   e.preventDefault()
   controls.water.setPointerCapture(e.pointerId)
   startWater()
  }
  controls.water.onpointerup=controls.water.onpointercancel=controls.water.onlostpointercapture=endWater
  function key(e){
   if(e.ctrlKey||e.altKey||e.metaKey)return false
   const k=e.key.toLowerCase()
   if(k==='escape'&&mode){mode='';update();return true}
   if(!['w','c','r','h','arrowleft','arrowright','arrowup','arrowdown','enter',' ','e'].includes(k))return false
   if(e.target?.tagName==='BUTTON'&&(k===' '||k==='enter'))return false
   if(e.repeat)return true
   if(k==='w')startWater()
   else if(k==='r')act('turn')
   else if(k==='c')act('root')
   else if(k==='h')act('trim')
   else if(k.startsWith('arrow')){
    const step=k==='arrowleft'||k==='arrowup'?-1:1
    if(mode&&tips.length)choice=(choice+step+tips.length)%tips.length
    else switchBy(step)
   }else if(mode)cut(choice)
   else if(p)act('trim')
   else if(a.jar?.roots>=1)act('pot')
   return true
  }
  function release(e){if(e.key.toLowerCase()==='w')endWater()}
  function blur(){pointer=null;endWater()}
  document.addEventListener('keyup',release)
  window.addEventListener('blur',blur)
  document.addEventListener('visibilitychange',blur)
  let nextCheck=0
  function frame(now){
   raf=requestAnimationFrame(frame)
   if(!root.isConnected||document.hidden){last=0;return}
   if(now-last<32)return
   const dt=last?min((now-last)*.001,.09):0
   t+=dt;last=now
   if(pouring&&p){
    water(p,dt*.385,pot)
    if(p.water>=1)endWater()
   }
   lift=s.calm?Number(pouring):clamp(lift+(pouring?1:-1)*dt*4.8)
   if(t>=nextCheck){update();nextCheck=t+(pouring ? .08 : .3)}
   draw()
  }
  update();draw();closeup()
  raf=requestAnimationFrame(frame)
  return {key,destroy(){
   cancelAnimationFrame(raf)
   document.removeEventListener('keyup',release)
   window.removeEventListener('blur',blur)
   document.removeEventListener('visibilitychange',blur)
   if(watered)api.waterRoom?.(initial)
   api.save();root.remove()
  }}
 }
 return {open,sync,get,harvested,jar,water,snip,transplant,fit,damp}
})()
