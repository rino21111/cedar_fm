/* Cedar FM · The day log is a short diary. The guide reads permanent
   collections, and keeps only the date and order of first finds in the
   book. A stored souvenir still belongs to the player. */
window.FieldCollections=(()=>{
 'use strict'
 const history={fork:'Lupine Switchbacks',highwire:'Rattleback Bridge',icefall:'Glasswater Grotto',crag:'The Prow'}
 const secretIds=new Set([
  'shoreAgate','mailBookmark','railMini','campDuck',
  'found-beat','found-sax',
  ...Object.keys(Expansion.cases).map(id=>'module-'+id),
  'mountainAir','summitSeal','peakCard','weatherGlass'
 ])
 const totals={
  activities:FieldActivities.total,
  get places(){return Object.keys(House.names).length},
  get birds(){return CedarBirds.birds.length},
  get fish(){return CedarFish.fish.length},
  get records(){return Object.values(Records.albums).filter(a=>!a.custom).length},
  get pantry(){return Pantry.ids.length},
  get books(){return CedarLibrary.ids.length},
  secrets:secretIds.size
 }
 const regular=id=>Object.hasOwn(Records.albums,id)&&!Records.albums[id].custom
 const find=id=>typeof id==='string'&&(secretIds.has(id)||id.startsWith('pantry-')||id.startsWith('volume-')||
  (id.startsWith('sleeve-')&&regular(id.slice(7))))
 function date(p){
  const d={}
  if(Number.isFinite(p?.day)&&p.day>0)d.day=p.day
  if(Number.isFinite(p?.minute))d.minute=Math.floor(p.minute)
  return d
 }
 function record(s,id){
  if(!find(id))return
  const first=s.discover.journal.finds??={}
  first[id]??=date(s)
 }
 // Some early transfers have the entry for a pickup but lack that
 // shelf's inventory. Only direct receipts can restore the missing item.
 function receipt(d,e){
  const id=e.id
  if(typeof id==='string'&&id.startsWith('harvest-')&&Pantry.ids.includes(id.slice(8))){
   ;(d.pantry??={})[id.slice(8)]??={room:e.room,day:e.day}
   return
  }
  if(!find(id))return
  const key=id.slice(7)
  if(id.startsWith('sleeve-')){
   const sleeves=d.sleeves??={}
   if(!Object.hasOwn(sleeves,key))sleeves[key]=e.day??null
  }else if(id.startsWith('pantry-')&&Pantry.ids.includes(key)){
   ;(d.pantry??={})[key]??={room:e.room,day:e.day}
  }else if(id.startsWith('volume-')&&CedarLibrary.ids.includes(key)){
   ;(d.library??={})[key]??={room:e.room,day:e.day}
  }else if(id.startsWith('module-')){
   ;(d.modules??={})[key]??=e.day||true
  }else if(id.startsWith('found-')){
   ;(d.instruments??={})[id.slice(6)]??=date(e)
  }else if(['campDuck','railMini','shoreAgate'].includes(id)){
   ;(d.keeps??={})[id]??=false
  }
 }
 // References in the diary can repair an incomplete earlier save. Never
 // overwrite a favorite, a larger catch or a lifetime count with recent data.
 function wildlife(s,b){
  const photos=(s.birding??={}).sightings??={},fish=(s.fishing??={}).best??={}
  const diary=b.days.concat(Object.values(b.archive||{}).reverse())
  for(const {id} of CedarBirds.birds){
   const page=photos[id]
   const shots=diary.map(e=>e.bird===id?e.shot:e.dive?.id===id?e.dive.shot:null).filter(Boolean)
   const best=page?.best||page?.favorite||page?.latest||
    shots.reduce((a,p)=>!a||p.rank>a.rank?p:a,null)
   if(!best)continue
   const seen=photos[id]??={}
   seen.best??=best
   if(!seen.count)seen.count=Math.max(new Set(shots.map(p=>p.id||p)).size,1)
   if(seen.first)continue
   // Shot IDs encode the photograph number. A later pinned or best
   // photograph must never rewrite the day the species was first seen.
   const first=[best,seen.latest,seen.favorite,...shots].find(p=>p?.id===id+'-1')||
    (seen.count===1&&!best.id?best:null)
   if(first?.day)seen.first=date(first)
  }
  for(const {id} of CedarFish.fish){
   const log=b.catches.filter(c=>c.id===id&&c.cm>0)
   if(!fish[id]){
    const kept=s.fishing.keeper?.id===id?s.fishing.keeper:null
    const big=log.reduce((a,c)=>!a||c.cm>a.cm?c:a,kept)
    if(!big?.cm)continue
    fish[id]={cm:big.cm,day:big.day,bait:big.bait,depth:big.depth,n:log.length||1,kept:kept?1:0}
   }
   const best=fish[id],first=log.find(c=>c.first)
   if(!best.first){
    if(first)best.first=date(first)
    else if(best.n===1&&best.day){
     best.first={day:best.day}
     const time=/^(\d\d):([0-5]\d)\b/.exec(best.when)
     if(time&&+time[1]<24)best.first.minute=Number(time[1])*60+Number(time[2])
    }
   }
   // Keep a link even if the diary and the catch log both roll over.
   // Only recorded pairings count. Two entries near in time aren't enough.
   if(!best.link){
    const dive=diary.find(e=>e.fish===id&&e.dive?.id)
    const hit=log.find(c=>c.bird)
    const same=dive&&hit&&dive.day===hit.day&&dive.minute===hit.minute&&dive.dive.id===hit.bird
    if(dive&&(!hit||same)){
     const shot=dive.dive.shot
     best.link={id:dive.dive.id,...date(dive),at:shot?.minute,shotId:shot?.id}
    }else if(hit)best.link={id:hit.bird,...date(hit)}
   }
  }
 }
 function sync(s){
  const d=s.discover??={},b=d.journal??={}
  b.days??=[];b.catches??=[];b.notes??={};b.places??=[]
  const visits=new Set(d.visits||[]),arrivals=new Map()
  for(const entry of [...b.days].reverse()){
   if(entry.id==='place-'+entry.room){
    visits.add(entry.room)
    arrivals.set(entry.room,entry)
   }else receipt(d,entry)
  }
  // Restore dated receipts before filling gaps from earlier harvests.
  Pantry.restore?.(d)
  for(const place of b.places){
   visits.delete(place.room)
   if(!place.day&&arrivals.has(place.room))Object.assign(place,date(arrivals.get(place.room)))
  }
  for(const room of visits)if(Object.hasOwn(House.names,room)||Object.hasOwn(history,room)){
   const arrival=arrivals.get(room)
   b.places.push({room,...date(arrival),...(arrival&&{rain:arrival.rain})})
  }
  wildlife(s,b)
  FieldActivities.recover(s)

  // Two earlier editions unlocked books before the bedroom shelf was
  // added. Mirror CedarLibrary's unlock rules without a new pickup event.
  if(d.cuckoo)(d.library??={}).gears??={room:'music'}
  if(d.crossings?.finished?.length)(d.library??={}).paths??={room:'kitchen'}
  for(const id of CedarLibrary.ids){
   if(!d.library?.[id])continue
   if(typeof d.library[id]!=='object')d.library[id]=date({day:d.library[id]})
   const page=d.library[id]
   page.page??=0;page.leaves??={};page.finished??=[]
  }
  // Early versions kept the only reference to a loose LP in the hand
  // or on the deck. Preserve it before reshelving. An already owned LP
  // can still have an unread insert in the world.
  for(const id of [s.recordHand,s.recordLoaded]){
   if(regular(id)&&!Records.owned({discover:d},id))(d.sleeves??={})[id]=null
  }
  const first=b.finds??={}
  const dayEntries=new Map(b.days.map((e,i)=>[e.id,{...date(e),order:b.days.length-i}]))
  const finds=Discover.keepsakes(s).filter(e=>find(e.id)&&!first[e.id]).map(e=>{
   const entry=dayEntries.get(e.id)
   return {id:e.id,...date(e),...entry}
  })
  // Sort only during migration. Unknown dates stay blank. Keys in this
  // small object retain insertion order even after the day log rolls over.
  finds.sort((a,c)=>(a.day||0)-(c.day||0)||(a.minute??-1)-(c.minute??-1)||
   (a.order||0)-(c.order||0))
  for(const item of finds)first[item.id]=date(item)
 }
 function album(s,id,insert){
  const a=Records.albums[id]
  const where=s.recordLoaded===id?'On the turntable.':s.recordHand===id?'In my hands.':'Filed on the hi-fi shelf.'
  // Only a collected insert can reveal its origin and liner notes.
  return {id:'sleeve-'+id,recordId:id,kind:'Record',title:a.title,
   room:'music',note:a.description+'  ·  '+where,...insert,
   paint(g){g.drawImage(Records.cover(id),14,2,84,84)}}
 }
 function catalog(s){
  const first=s.discover.journal?.finds||{}
  const order=new Map(Object.keys(first).map((k,i)=>[k,i]))
  const groups={records:[],pantry:[],books:[],secrets:[],other:[]}
  const sleeves=new Map()
  for(const entry of Discover.keepsakes(s)){
   const e={...entry,...first[entry.id]}
   if(!Number.isFinite(e.day))delete e.day
   if(e.kind==='Record'){
    e.recordId=e.id.slice(7)
    if(regular(e.recordId)){sleeves.set(e.recordId,e);continue}
   }
   if(e.kind==='Book'){
    e.solved=s.discover.library[e.id.slice(7)].finished.length
    groups.books.push(e)
   }else if(e.kind==='Pantry')groups.pantry.push(e)
   else if(secretIds.has(e.id))groups.secrets.push(e)
   else groups.other.push(e)
  }
  for(const id of Records.collection(s))if(regular(id))groups.records.push(album(s,id,sleeves.get(id)))
  for(const set of [groups.pantry,groups.books,groups.secrets])
   set.sort((a,b)=>(order.get(a.id)??order.size)-(order.get(b.id)??order.size))
  return groups
 }
 return {totals,sync,record,catalog,history}
})()
