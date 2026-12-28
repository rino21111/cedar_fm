/* Cedar FM · The pocket book. A clipping points back to the original
   notebook, catch or print. Empty leaves never get destination metadata. */
window.Journal=(()=>{
 'use strict'
 const tabs={index:'Index',places:'Places',activities:'Activities',birds:'Birds',fish:'Fish',finds:'Finds',days:'Days'}
 const groups={secrets:'Secrets',records:'Records',pantry:'Pantry',books:'Books'}
 const titles={...tabs,...groups,index:'Field notes',books:'Puzzle books',secrets:'Secret items',saved:'Scrapbook',pottery:'Pottery'}
 const verbs={places:'visited',activities:'discovered',birds:'photographed',fish:'caught',records:'on the shelf',pantry:'brought home',books:'found',secrets:'found'}
 // Permanent plate numbers. New species follow the existing guide.
 const order='jay swallow chickadee nutcracker nuthatch eagle robin flicker raven bufflehead kingfisher hummingbird osprey loon bluebird harlequin dipper owl tanager pileated egret rosyfinch ptarmigan'.split(' ')
 const two=n=>String(n).padStart(2,'0')
 const siteName={home:'Home',trail:'Cedar trail',lake:'The lake',island:'One Pine Island',falls:'Fern Falls',saddle:'High Saddle',
  yard:'Driveway',meadow:'Bluebell meadow',shed:'Signal works',halt:'Hollow Halt',haltline:'Hollow Halt',
  camp:'Camp Sundown',offshore:'Open water',summit:'Summit observatory',station:'Lower tram station',
  ravine:'Cedar Falls',fork:'Lupine Switchbacks',timberline:'Blue Tarn',highwire:'Rattleback Bridge',crag:'Above the clouds',crest:'Bellweather Peak',ski:'The way down'}
 const name=id=>House.names[id]||FieldCollections.history[id]||''
 const date=p=>[p.day?'Day '+p.day:'',Number.isFinite(p.minute)?UI.clock(p.minute):''].filter(Boolean).join('  ·  ')
 const names={egret:'egret',loon:'loon',kingfisher:'kingfisher',osprey:'osprey'}
 const lines={
  passage:'A line of silt runs over the arch, just above my head.',
  bed:'He takes up half the bed. I always seem to wake up on the very edge.',
  kitchen:'He stands on the same square of tile every time I open the fridge.',
  music:'The floorboards hum under my bare feet when I turn the bass up.',
  deck:'Same ridge I see from bed. Out here I can hear the trees.',
  yard:'There’s a clean line in the gravel where the tires were.',
  trail:'I stopped to listen. He kept walking, then came back to see what I was doing.',
  lake:'Standing still on the boards, I could feel the water moving underneath.',
  boathouse:'The smell of wet rope. Everything here has a fine coat of lake dust.',
  spring:'The sound of the falls is still in my ears.',
  sauna:'The grain runs right through the knot in the low table. I traced it with my thumb.',
  fork:'Halfway up I could see the place we’d been, right below my boots.',
  highwire:'The bridge kept swaying for a while after we stepped off.',
  icefall:'I could see daylight deep inside the ice.',
  crag:'I felt him settle into the pack, chin on my shoulder.',
  lanternwood:'A dipper on the fallen cedar. It flew up the stream just ahead of us.',
  weepingstair:'The spray reached us halfway up the granite. He shook his ears dry in my pack.',
  sleepingstones:'From the far bank I could trace our route back across the stones.',
  starhollow:'A strip of pink sky between two walls of granite. Just enough room to kick across.',
  crown:'We could see the shadow of the mountain all the way across the valley.',
  windward:'At the foot of the ice he looked straight up and wagged his tail. I looked straight up and tied my boots.',
  ravine:'The spray came through the boards. He tried to catch it.',
  timberline:'One last larch, and a whole second lake tucked into the mountain.',
  saddle:'We found the first snow. He left four little prints for every two of mine.',
  crest:'Bellweather Peak, 2,846 m. The clouds moved beneath us.',
  ski:'It took us all day to climb. He faced backwards the whole way down and watched it go.',
  refuge:'Two bunks, an iron stove and a window on the whole range.',
  station:'Even with my eyes shut I could tell which way the cable went.',
  summit:'Even the clouds have shadows from up here.',
  gameroom:'Two little armies facing each other across a river. Even the windmill has tiny windows.',
  basement:'For a minute all I could hear was my own weight on the stairs.',
  island:'A whole stretch of water between us and the other shore.',
  camp:'The two of us have the place to ourselves.',
  lodge:'I love the way a note hangs in an empty hall.',
  shed:'The old timber still smells faintly of oil.',
  meadow:'I could hear the back wheel ticking even after I stopped pedaling.',
  halt:'We waited a while. He sat on my foot.',
  glasshouse:'Condensation on the glass. A little warmer with each step inside.',
  carriage:'The view changes so fast that I keep losing my place on the page.'
 }
 const stamp=s=>({room:s.room,day:s.day,minute:Math.floor(s.minute),rain:s.rain>.4})
 function paper(s){
  const d=s.discover
  if(!d.journal){
   // Only the old travel log can tell us which extra rooms were entered.
   // No guessed dates for earlier saves.
   const earlier=[...new Set(d.visits||[])].filter(name)
   d.journal={places:earlier.map(room=>({room})),days:[],notes:{},catches:[]}
  }
  const b=d.journal
  b.places??=[];b.days??=[];b.catches??=[];b.notes??={}
  return b
 }
 function remember(s,id,note,extra={}){
  const b=paper(s)
  if(b.days.some(p=>p.id===id))return
  b.days.unshift({id,note,...stamp(s),...extra})
  FieldCollections.record(s,id)
  if(b.days.length>120){
   const removed=b.days.pop()
   // Always keep a way into a day with a personal note.
   if(b.notes['d-'+removed.day]&&!b.days.some(p=>p.day===removed.day))
    (b.archive??={})[removed.day]={...removed,id:'day-'+removed.day,note:''}
  }
 }
 const cards=new Map(),prefix='cedarFM.postcard.'
 let pending=null,journey=null
 function placePrint(room){
  let url=cards.get(room)
  if(!url)try{url=localStorage.getItem(prefix+room)}catch{}
  return url?.startsWith('data:image/')?url:null
 }
 function arrive(s,from){
  const b=paper(s)
  let place=b.places.find(p=>p.room===s.room)
  if(!place){
   place=stamp(s)
   b.places.push(place)
   remember(s,'place-'+s.room,lines[s.room],{place:true})
  }else if(!b.days.some(p=>p.day===s.day)){
   remember(s,'d'+s.day,'',{place:true})
  }
  pending=place.photo?null:place
  journey=Discover.rooms[s.room]?.portrait&&!place.midway?place:null
 }
 // Save a thumbnail of the rendered room with its actual light and weather.
 // The optional postcard cache lives outside the save and its backup.
 function framing(s){return pending?.room===s.room}
 function frame(s,v,canvas,whole=true){
  // Keep the first view as a fallback. When a hike opens up, save the
  // actual crossing with its bridge, floes, dog and weather in frame.
  if(journey&&journey.room===s.room&&Discover.rooms[s.room].portrait(s,v)){
   pending=journey;journey.midway=true;journey=null
  }
  if(!pending||s.room!==pending.room||v.crossing||v.fade>.05||v.turn)return
  // The room beyond the screen's edge is painted from the next frame on.
  if(!whole)return
  const p=pending;pending=null
  try{
   const c=document.createElement('canvas')
   c.width=288;c.height=162
   const g=c.getContext('2d'),w=canvas.height*16/9
   const x=Math.max(0,Math.min(canvas.width-w,canvas.width*s.p.x/House.width(s.room)-w/2))
   g.imageSmoothingQuality='high'
   g.drawImage(canvas,x,0,w,canvas.height,0,0,288,162)
   const url=c.toDataURL('image/webp',.83)
   if(url.length>42000)return
   cards.set(p.room,url);localStorage.setItem(prefix+p.room,url)
   p.photo=true
  }catch{}
 }
 function freeCache(){
  for(const key in House.names)try{localStorage.removeItem(prefix+key)}catch{}
 }
 function bird(s,id,shot){
  const q=CedarBirds.birds.find(a=>a.id===id),old=paper(s).days.find(a=>a.bird===id)
  if(!q)return
  const log=s.birding.sightings[id]
  if(log?.count===1)log.first??={day:s.day,minute:Math.floor(s.minute)}
  if(shot.hunt)paper(s).dive={id,shot:{...shot},time:s.elapsed}
  const site=shot.site||s.room,verb=shot.behavior
  if(old&&old.site===site&&old.day===s.day&&old.verb===verb)return
  remember(s,['bird',id,s.day,site,verb].join('-'),q.note,{bird:id,verb,site,shot:{...shot}})
 }
 function catchFish(s,c){
  const b=paper(s),f=CedarFish.fish.find(f=>f.id===c.id),h=s.fishing.best[c.id]
  b.catches.unshift({...stamp(s),...c})
  if(b.catches.length>60)b.catches.pop()
  if(c.first)h.first??={day:s.day,minute:Math.floor(s.minute)}
  if(c.first||c.pb)h.day=s.day
  // Keep the connection even after the rolling catch and day logs turn over.
  if(c.bird&&names[c.bird])h.link={id:c.bird,day:s.day,minute:Math.floor(s.minute),at:b.dive?.id===c.bird?b.dive.shot?.minute:undefined,shotId:b.dive?.id===c.bird?b.dive.shot?.id:undefined}
  const q=c.bird&&names[c.bird]
  const memory={mirror:'A flash of gold in the silt.',tiger:'Two quick rolls, then a turn in midair.',ghost:'A white fin cut across the lake.',lantern:'Blue light trailed behind the line.'}
  const note=q?'I cast where the '+q+' went in. A '+c.cm+' cm '+f.name.toLowerCase()+' took the bait.':
   (c.pb?'My biggest yet. ':c.first&&memory[c.id]?memory[c.id]+' ':'')+CedarFish.sizeText(c.cm)+(c.live?' on a '+c.live.toLowerCase():'')+(c.deep?', out on the boat.':', off the pier.')
  if(q||c.first||c.pb||!b.days.some(p=>p.day===s.day&&p.fish===c.id))
   remember(s,'f'+(s.fishing.total||0)+'-'+s.day,note,{fish:c.id,dive:q&&b.dive?.id===c.bird?b.dive:null})
 }
 const el=(parent,tag,cls,text)=>{
  const node=document.createElement(tag);node.className=cls||''
  if(text!=null)node.textContent=text
  parent.append(node);return node
 }
 function button(parent,cls,text,run){
  const b=el(parent,'button',cls,text);b.type='button';b.onclick=run;return b
 }
 function canvas(parent,width,height,cls){
  const c=el(parent,'canvas',cls);c.width=width;c.height=height
  const g=c.getContext('2d');g.imageSmoothingEnabled=false;return g
 }
 function sprig(parent){
  const g=canvas(parent,92,50,'fj-sprig')
  const line=(x,y,a,b,c)=>{
   const n=Math.max(Math.abs(a-x),Math.abs(b-y))
   for(let i=0;i<=n;i++){
    g.fillStyle=c;g.fillRect(Math.round(x+(a-x)*i/n),Math.round(y+(b-y)*i/n),1,1)
   }
  }
  for(const [ox,oy,ax,ay] of [[19,44,77,11],[37,34,50,5],[54,24,80,27],[25,42,31,18]]){
   for(let k=.18;k<1;k+=.067)for(let j of [-1,1]){
    const x=ox+(ax-ox)*k,y=oy+(ay-oy)*k
    const a=Math.atan2(ay-oy,ax-ox)+j*(.76+.09*Math.sin(k*70))
    const l=(.8+Math.cos(k*3)*.28)*(7+Math.sin(k*35)*3)
    line(x,y,x+Math.cos(a)*l,y+Math.sin(a)*l,j===-1?'#7a823f':'#486045')
   }
   line(ox,oy,ax,ay,'#75552c')
  }
 }
 // Only the ink is cached. Photographs, catches, display choices and
 // recordings are always read from the same sources as their activities.
 const cutouts=new Map()
 function silhouette(q){
  if(cutouts.has(q.id))return cutouts.get(q.id)
  const raw=CedarBirds.plumage(CedarBirds.birds.indexOf(q))
  const {width:w,height:h}=raw,pixels=raw.getContext('2d').getImageData(0,0,w,h).data
  let l=w,t=h,r=0,b=0
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   if(pixels[4*(y*w+x)+3]<36)continue
   l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)
  }
  const c={raw,l:l-1,t:t-1,w:r-l+3,h:b-t+3}
  cutouts.set(q.id,c);return c
 }
 function birdInk(parent,q,seen){
  const {raw,l,t,w,h}=silhouette(q)
  const g=canvas(parent,w,h,seen?'':'fj-shade')
  g.drawImage(raw,l,t,w,h,0,0,w,h)
  if(!seen){
   g.globalCompositeOperation='source-in'
   g.fillStyle='#8d6036';g.fillRect(0,0,w,h)
  }
 }
 function fishInk(parent,id,seen,w,h,wide){
  const g=canvas(parent,w,h,seen?'':'fj-shade')
  // Deep fish are held by their height, so no fin is cut off.
  FishArt.draw(g,id,w/2,h/2,Math.min(wide,h*.91/FishArt.ratio(id)))
  if(!seen){
   g.globalCompositeOperation='source-in'
   g.fillStyle='#8d6036';g.fillRect(0,0,w,h)
  }
 }
 function signature(parent){
  const g=canvas(parent,166,85,'fj-signature')
  g.translate(60,46);g.scale(1.45,1.45)
  paintPoodle(g,0,21,{pose:'sit',dir:'right',t:1})
  for(let i=0;i<3;i++){
   g.save();g.translate(30+15*i,13-9*i);g.rotate(.72+.51*(i%2))
   g.globalAlpha=.38-.05*i;g.fillStyle='#723211'
   for(const [x,y,w,h] of [[-4,-2,2,3],[-1,-4,2,3],[2,-3,2,3],[4,0,2,3],[-2,1,5,4]])g.fillRect(x,y,w,h)
   g.restore()
  }
 }
 function photo(parent,p){
  const img=el(parent,'img')
  img.alt=name(p.room)
  const src=placePrint(p.room)
  if(src){img.src=src;return}
  const keys=Scene.lights[p.room]
  const key=keys?.[p.minute<325||p.minute>=1110?2:p.minute<510?0:1]||keys?.[0]
  if(key)img.src=Scene.art(key)?.src||asset(key+'.png')
 }
 function card(page,title,draw){
  const holder=el(page,'figure','fj-card')
  draw(holder)
  el(holder,'figcaption','',title)
  const mark=el(holder,'aside','fj-stamp')
  mark.setAttribute('aria-hidden','true')
  mark.innerHTML=UI.icon('logo')
  el(mark,'small','','CEDAR')
 }
 function plate(page,q,shot){
  card(page,q.name,holder=>{
   const g=canvas(holder,392,245)
   CedarBirds.photo(g,CedarBirds.birds.indexOf(q),shot)
  })
 }
 function renderItem(holder,e,small=false){
  if(e.recordId){
   const g=canvas(holder,160,160,'fj-sleeve')
   g.drawImage(Records.cover(e.recordId),0,0,160,160)
  }else if(e.src){
   const img=el(holder,'img')
   img.src=e.src;img.alt=e.title
  }else if(e.paint){
   // A photograph or a glazed cup holds more detail than the other finds.
   const fine=small?1:e.fine||1
   const g=e.play?canvas(holder,small?184:384,small?162:324):canvas(holder,112*fine,88*fine)
   if(fine>1)g.scale(fine,fine)
   const sheet=e.kind==='Module'?'fieldkits':e.sheet
   if(sheet&&!Scene.art(sheet)){
    Scene.load(sheet).then(()=>{if(g.canvas.isConnected)e.paint(g)})
   }else e.paint(g)
  }
 }
 function chevron(parent,prev=false){
  const mark=el(parent,'i','fj-chevron'+(prev?' fj-reverse':''))
  mark.setAttribute('aria-hidden','true')
 }
 function open(s,api,section='index',current){
  const b=paper(s),favorites=b.pizzas??=[]
  let draft=section==='pizza'&&current==='new-print'&&s.pizza.phase==='result'?PizzaPrint.capture(s):null
  const rating=e=>(e.score/10).toFixed(1)+' / 10'
  if(!b.days.some(p=>p.day===s.day))remember(s,'d'+s.day,'',{place:true})
  api.fx('page',.58)
  api.page('Journal',host=>{
   const wrap=el(host,'div','fj')
   const shell=el(wrap,'article','fj-shell')
   const tabsBar=el(shell,'nav','fj-tabs')
   tabsBar.setAttribute('aria-label','Journal sections')
   const spread=el(shell,'div','fj-spread')
   const left=el(spread,'section','fj-left'),right=el(spread,'section','fj-right')
   right.setAttribute('aria-live','polite')
   const tabButtons={},bookmarks={},scrolls={}
   const compact=()=>matchMedia('(max-aspect-ratio:11/10)').matches
   const sound=()=>api.fx('page',.44)
   const birdList=CedarBirds.birds,fishList=CedarFish.fish
   const species=new Map(birdList.map(q=>[q.id,q]))
   const birdOrder=[...new Set([...order,...species.keys()])].map(id=>species.get(id)).filter(Boolean)
   const totals={...FieldCollections.totals}
   totals.places+=b.places.filter(p=>FieldCollections.history[p.room]).length
   let shelves,items,linkedShot,entries=[],idx=0,side=!!current,artChoice='favorite',lastFind='secrets'
   let controls=[],stopPreview,disposed=false,waiting=false
   const isPizza=e=>e===draft||favorites.includes(e)
   const findItem=id=>items.get(id)
   const groupOf=id=>findItem(id)?.section
   const slotOf=(key,id)=>shelves[key].findIndex(v=>v?.id===id)
   const activeTab=()=>section in groups?'finds':section==='saved'||section==='pottery'?'days':section
   const logDay=e=>e.day||b.days.find(d=>d.id===e.id)?.day||0
   function refresh(){
    const cat=FieldCollections.catalog(s),sightings=s.birding.sightings||{},fishBook=s.fishing.best||{}
    const saved=[...(media??=Scrapbook.entries(s))]
    for(const item of cat.other)if(!saved.some(m=>m.id===item.id))saved.push(item)
    saved.push(...favorites)
    saved.sort((a,c)=>logDay(c)-logDay(a)||(c.minute||0)-(a.minute||0))
    if(draft)saved.unshift(draft)
    shelves={
     places:b.places.filter(p=>name(p.room)).map(p=>({...p,id:p.room,title:name(p.room)})),
     activities:FieldActivities.list(s),
     birds:birdOrder.map(q=>{
      const r=sightings[q.id]
      return r?.best?{...r,q,id:q.id,title:q.name}:null
     }),
     fish:fishList.map(f=>{
      const r=fishBook[f.id]
      return r?{...r,f,id:f.id,title:f.name}:null
     }),
     records:cat.records,pantry:cat.pantry,books:cat.books,secrets:cat.secrets,saved,
     pottery:window.PotteryBook?.entries(s)||[]
    }
    items=new Map()
    for(const key of [...Object.keys(groups),'saved','pottery']){
     for(const item of shelves[key])items.set(item.id,{section:key,item})
    }
    shelves.days=b.days.concat(Object.values(b.archive||{})).map(p=>{
     const q=species.get(p.bird),f=fishList.find(q=>q.id===p.fish)
     const title=findItem(p.pot||p.pizza||p.id)?.item.title||q?.name||f?.name||name(p.room)
     // An old pickup receipt shouldn't point back to an empty hook.
     if(p.id==='found-flute')return {...p,title,note:'The wind was singing past the refuge door.'}
     return {...p,title}
    })
    // Keep the player's own writing accessible under Days after the
    // activity retires. Its original note key and any day note stay separate.
    if(b.notes['a-flute']){
     const first=b.activities?.flute
     const stamp=first?.day?first:b.finds?.['found-flute']
     shelves.days.push({...stamp,id:'a-flute',title:'Panpipes',archivedActivity:'flute',note:''})
    }
    if(b.notes['a-photoPuzzle']){
     shelves.days.push({...b.activities?.photoPuzzle,id:'a-photoPuzzle',title:'Photo puzzle',archivedActivity:'photoPuzzle',note:''})
    }
    shelves.days.sort((a,c)=>(c.day||0)-(a.day||0))
   }
   function target(p){
    const key=p.bird?'birds':p.fish?'fish':p.place?'places':groupOf(p.pot||p.pizza||p.id)
    const id=p.bird||p.fish||p.pot||p.pizza||(p.place?p.room:p.id)
    const e=key&&shelves[key].find(v=>v?.id===id)
    return e&&{key,e}
   }
   function feature(){
    for(const p of shelves.days){
     const t=target(p)
     if(t&&(!p.place||p.id==='place-'+p.room))return t
    }
    return {key:'places',e:shelves.places.at(-1)}
   }
   function nav(parent,key,label,cls,fn){
    const bt=button(parent,cls,label,fn||(()=>go(key)))
    bt.dataset.section=key
    return bt
   }
   function go(key,id,shot){
    linkedShot=shot
    if(key==='finds')key=groupOf(id)||lastFind
    if(key==='pizza')key='saved'
    bookmarks[section]=entries[idx]?.id
    scrolls[section]=left.querySelector('.fj-list')?.scrollTop||0
    section=key
    current=id||bookmarks[key]
    side=!!id&&slotOf(key,id)>=0;artChoice='favorite'
    sound();draw()
   }
   for(const [key,label] of Object.entries(tabs))tabButtons[key]=nav(tabsBar,key,label,'fj-tab fj-'+key)
   function choose(i,show=true){
    if(!entries[i])return
    linkedShot=null;sound();idx=i;current=entries[i].id;side=show;artChoice='favorite';detail()
   }
   function index(){
    const list=el(left,'div','fj-contents')
    const rows=[...Object.keys(verbs),'saved']
    if(shelves.pottery.length)rows.push('pottery')
    for(const key of rows){
     const row=nav(list,key,'','fj-row'),mini=el(row,'span','fj-mini')
     const all=shelves[key].filter(Boolean),first=all[0]
     mini.setAttribute('aria-hidden','true')
     if(key==='saved')signature(mini)
     else if(key==='pottery')PotteryBook.paint(canvas(mini,88,68),first)
     else if(key==='activities')mini.innerHTML=UI.icon('paw')
     else if(key==='places'&&first){
      mini.classList.add('fj-land')
      photo(mini,all.at(-1))
     }else if(key==='birds')birdInk(mini,first?.q||birdOrder[0],!!first)
     else if(key==='fish')fishInk(mini,first?.id||'bluegill',!!first,220,106,186)
     else if(first)renderItem(mini,first,true)
     else if(key==='secrets')mini.classList.add('fj-mount')
     else mini.innerHTML=UI.icon(({books:'book',pantry:'mug'})[key])
     el(row,'span','fj-name',titles[key])
     if(key in verbs)el(row,'span','fj-tally',all.length+' / '+totals[key])
     else if(key==='pottery')el(row,'span','fj-tally',all.length)
     chevron(row)
    }
   }
   function subnav(menu){
    const strip=el(left,'nav','fj-sub')
    for(const [k,label] of Object.entries(menu)){
     const bt=nav(strip,k,label,'')
     bt.setAttribute('aria-pressed',String(k===section))
    }
   }
   function grid(){
    const key=section,all=shelves[key]
    const list=el(left,'div','fj-grid fj-grid-'+key)
    const cols=({birds:5,fish:3,secrets:4,records:3,books:2,pantry:2})[key]
    const count=Math.max(totals[key],all.length)
    list.style.setProperty('--cols',cols)
    list.style.setProperty('--rows',Math.ceil(count/cols))
    for(let i=0;i<count;i++){
     const entry=all[i],n=two(i+1),pos=controls.length
     const bt=button(list,'fj-slot','',()=>choose(pos))
     bt.setAttribute('aria-label',n+' · '+(entry?.title||'Undiscovered'))
     const holder=el(bt,'span','fj-art')
     holder.setAttribute('aria-hidden','true')
     if(entry)controls.push(bt)
     else bt.disabled=true
     if(key==='birds')birdInk(holder,birdOrder[i],!!entry)
     else if(key==='fish')fishInk(holder,fishList[i].id,!!entry,248,108,205)
     else if(!entry)holder.classList.add('fj-mount')
     else renderItem(holder,entry,true)
     el(bt,'span','fj-serial',n)
    }
    if(count%cols)sprig(list)
   }
   const potNumber=e=>'No. '+two(Number(e.id.slice(4)))
   function listEntries(){
    const list=el(left,'div','fj-list fj-list-'+section)
    const numbered=section==='places'||section==='activities'
    const pictures=section==='saved'||section==='pottery'
    let last
    for(const [i,e] of entries.entries()){
     if(section==='days'&&last!==e.day){
      last=e.day;el(list,'div','fj-day',e.day?'Day '+e.day:'Earlier')
     }
     const row=button(list,pictures?'fj-scrap':'fj-row','',()=>choose(i))
     controls.push(row)
     if(pictures){
      const holder=el(row,'span','fj-sample')
      if(section==='pottery'){
       const c=canvas(holder,88,68).canvas
       thumbs.set(c,e);lazy.observe(c)
      }else if(isPizza(e)){
       if(e===draft)holder.innerHTML=UI.icon('camera')
       else pizzaThumb(holder,e)
      }else renderItem(holder,e,true)
      const caption=el(row,'span','fj-sample-label')
      const tag=section==='pottery'?[e.type===e.title?potNumber(e):e.type,e.day&&'Day '+e.day].filter(Boolean).join(' · '):e.kind
      el(caption,'small','',isPizza(e)?'Favorite pizza':tag)
      el(caption,'span','',e===draft?'New photo':e.title)
      chevron(row)
     }else{
      const label=numbered?two(i+1):Number.isFinite(e.minute)?UI.clock(e.minute):'·'
      el(row,'small','fj-number',label)
      el(row,'span','fj-name',e.title||'Field notes')
      if(numbered&&e.day)el(row,'small','fj-type','Day '+e.day)
     }
    }
    if(numbered)for(let i=entries.length;i<totals[section];i++){
     const row=el(list,'div','fj-row fj-empty')
     el(row,'small','fj-number',two(i+1))
     el(row,'span')
    }
    if(!numbered&&entries.length&&entries.length<=3)signature(list)
    if(!numbered&&!entries.length){
     // One page at a time, there is no facing page to say so.
     const none=el(list,'div','fj-no-scraps')
     signature(none);el(none,'p','','No keepsakes yet.')
    }
    list.scrollTop=scrolls[section]||0
   }
   function draw(){
    lazy.disconnect();refresh()
    if(section==='pizza')section='saved'
    if(section==='finds')section=groupOf(current)||lastFind
    if(section in groups)lastFind=section
    if(section!=='index'&&!shelves[section])section='index'
    entries=shelves[section]?.filter(Boolean)||[]
    const chosen=entries.findIndex(a=>a.id===current)
    idx=chosen>=0?chosen:['places','activities'].includes(section)?Math.max(0,entries.length-1):0
    if(!entries.length||chosen<0)side=false
    for(const key in tabs)tabButtons[key].setAttribute('aria-pressed',String(key===activeTab()))
    controls=[];left.replaceChildren()
    const head=el(left,'div','fj-head')
    el(head,'h2','',titles[section])
    if(section in verbs){
     const total=el(head,'span','fj-total')
     el(total,'b','',entries.length+' / '+totals[section])
     total.append(' '+verbs[section])
    }else el(head,'small','','Day '+s.day)
    if(section in groups)subnav(groups)
    if(activeTab()==='days')subnav({days:'All days',saved:'Scrapbook',...(shelves.pottery.length&&{pottery:'Pottery'})})
    if(section==='index')index()
    else if(section==='places'||section==='activities'||activeTab()==='days')listEntries()
    else grid()
    const foot=el(left,'div','fj-foot'),brand=el(foot,'span','fj-brand')
    brand.innerHTML=UI.icon('logo');brand.append(' Cedar FM')
    if(section==='index')el(foot,'span','fj-folio','Vol. 01')
    else nav(foot,'index','‹ Index','fj-contents-link')
    detail()
   }

   function pizzaCard(page,e){
    const print=el(page,'figure','fj-card fj-pie')
    const g=canvas(print,816,604)
    g.canvas.setAttribute('role','img')
    g.canvas.setAttribute('aria-label',e.title||'Freshly sliced pizza')
    PizzaPrint.draw(g,e)
    const caption=el(print,'figcaption')
    el(caption,'span','',e===draft?'Oven fresh':e.title)
    el(caption,'strong','',rating(e))
   }
   function pizzaPage(page,e){
    page.classList.add('fj-recipe')
    pizzaCard(page,e)
    const form=el(page,'form','fj-pie-form')
    const edit=()=>{
     form.replaceChildren()
     const input=el(form,'input')
     input.setAttribute('aria-label','Pizza name')
     input.placeholder='Name this pizza…';input.maxLength=32;input.autocomplete='off'
     input.value=e.title||''
     const submit=el(form,'button','fj-keep','Save')
     submit.type='submit'
     form.onsubmit=event=>{
      event.preventDefault()
      if(!form.isConnected)return
      const title=input.value.trim()
      if(e===draft){
       b.nextPizza=(b.nextPizza||0)+1
       e.id='pie-'+b.nextPizza
       e.title=title||'Deck pizza '+b.nextPizza
       favorites.unshift(e)
       remember(s,e.id,e.thought,{pizza:e.id})
       s.pizza.print=e.id
       draft=null
      }else if(title)e.title=title
      current=e.id;side=true
      api.save();sound();draw()
     }
     if(e!==draft){
      button(form,'fj-cancel','Cancel',detail)
      input.focus();input.select()
     }else{
      input.oninput=()=>{e.title=input.value}
     }
    }
    if(e===draft)edit()
    el(page,'div','fj-fact fj-ingredients',PizzaPrint.ingredients(e).join('\u00a0· '))
    if(e.stone)el(page,"div","fj-fact",e.stone+"°C on the stone · "+e.turns+(e.turns===1?" turn":" turns"))
    if(e===draft)return
    const actions=el(page,'div','fj-actions')
    if(e.tasting?.length){
     const table=el(page,'div','fj-tasting')
     table.hidden=true
     const show=button(actions,'','Notes',()=>{
      table.hidden=!table.hidden
      show.setAttribute('aria-expanded',String(!table.hidden))
      if(!table.hidden)table.scrollIntoView({block:'nearest'})
     })
     show.setAttribute('aria-expanded','false')
     for(const {kind,mark,note} of e.tasting){
      const line=el(table,'div','fj-fact')
      el(line,'strong','',PizzaPrint.grades[kind]+' '+(mark/10).toFixed(1))
      el(line,'span','',note)
     }
    }
    button(actions,'','Rename',()=>{actions.replaceChildren();edit()})
    button(actions,'','Remove',()=>{
     actions.replaceChildren()
     button(actions,'','Cancel',detail)
     button(actions,'','Remove photo',()=>{
      favorites.splice(favorites.indexOf(e),1)
      if(s.pizza.print===e.id)delete s.pizza.print
      // Removing a print must never orphan a personal note for that day.
      b.days=b.days.filter(d=>d.pizza!==e.id)
      const archived=b.archive?.[e.day]
      if(archived?.pizza===e.id)delete b.archive[e.day]
      if(b.notes['d-'+e.day]&&!b.days.some(d=>d.day===e.day)&&!b.archive?.[e.day])
       (b.archive??={})[e.day]={day:e.day,minute:e.minute,room:'deck',place:true,id:'day-'+e.day,note:''}
      current=null
      side=false;api.save();sound();draw()
     })
    })
   }
   // One thumbnail per visible pie. Render on a full-sized peel so its
   // scale and cuts agree with the picture saved after the last bake.
   const thumbs=new WeakMap()
   const lazy=new IntersectionObserver(records=>{
    for(const rec of records)if(rec.isIntersecting){
     const g=rec.target.getContext('2d'),e=thumbs.get(rec.target)
     lazy.unobserve(rec.target)
     if(!e||!rec.target.isConnected)continue
     if(e.kind==='Pottery'){PotteryBook.paint(g,e);continue}
     const c=document.createElement('canvas')
     c.width=900;c.height=600
     PizzaPrint.draw(c.getContext('2d'),e).then(()=>{
      if(!rec.target.isConnected)return
      g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high'
      g.drawImage(c,0,0,150,100)
     })
    }
   })
   function pizzaThumb(parent,e){
    const c=canvas(parent,150,100).canvas
    thumbs.set(c,e);lazy.observe(c)
   }
   const metaText=(key,e)=>{
    if(key==='birds')return date(e[artChoice]||e.best)||e.count+(e.count===1?' photograph':' photographs')
    if(key==='fish')return e.n+(e.n===1?' catch':' catches')
    const recorded=date(e)||date(b.days.find(p=>p.id===e.id)||{})
    if(recorded)return recorded
    if(key==='pottery')return 'Earlier work'
    if(key in groups)return titles[key]+'  ·  '+two(slotOf(key,e.id)+1)
    return e.kind||titles[key]
   }
   function meta(key,e){
    const top=el(right,'div','fj-meta')
    if(section!=='index'){
     const back=button(top,'fj-index','',()=>{side=false;detail()})
     chevron(back,true);back.append(titles[section])
    }
    el(top,'small','',metaText(key,e))
    if(section==='index'){
     el(top,'small','fj-aside',key==='saved'?'From my scrapbook':'In my journal')
    }else{
     const arrows=el(top,'div','fj-arrows')
     for(const delta of [-1,1]){
      const bt=button(arrows,delta<0?'fj-prev':'fj-next','',()=>choose(idx+delta))
      bt.disabled=!entries[idx+delta]
      bt.setAttribute('aria-label',(delta<0?'Previous':'Next')+' entry')
      chevron(bt,delta<0)
     }
    }
   }
   function link(parent,label,key,id,shot){
    if(id&&slotOf(key,id)<0)return
    const bt=button(parent,'fj-link',label,()=>go(key,id,shot))
    chevron(bt);return bt
   }
   function caption(page,primary,secondary,room){
    const line=el(page,'div','fj-caption')
    if(room&&slotOf('places',room)>=0)link(line,primary,'places',room)
    else el(line,'span','',primary)
    if(secondary)el(line,'small','',secondary)
   }
   const note=(page,text)=>text&&el(page,'p','fj-lines',text)
   const actions=page=>el(page,'div','fj-actions')
   const sub=(page,text)=>text&&el(page,'div','fj-fact',text)
   const title=(page,t)=>el(page,'h3','',t)
   function fold(page,bar,label){
    const box=el(page,'div','fj-more')
    box.hidden=true
    const bt=button(bar,'',label,()=>{
     box.hidden=!box.hidden
     bt.setAttribute('aria-expanded',String(!box.hidden))
     if(!box.hidden)page.scrollTop=box.offsetTop-page.clientHeight*.6
    })
    bt.setAttribute('aria-expanded','false')
    return box
   }
   function editNote(page,e){
    const place=section==='places',activity=section==='activities'||e.archivedActivity,pot=section==='pottery'
    const id=pot||e.archivedActivity?e.id:activity?'a-'+e.id:place?'p-'+e.room:'d-'+e.day
    const input=el(page,'textarea','fj-write')
    input.placeholder=pot?'A note for next time…':activity?'A note about '+e.title+'…':place?'A note about this place…':'A note for day '+e.day+'…'
    input.setAttribute('aria-label',input.placeholder)
    input.maxLength=240;input.rows=2;input.value=b.notes[id]||''
    input.oninput=()=>{if(input.value)b.notes[id]=input.value;else delete b.notes[id]}
    UI.grow(input,page)
    input.onchange=()=>api.save()
   }
   function activityPage(page,e){
    const d=s.discover
    if(name(e.room)){
     card(page,e.title,h=>photo(h,e))
     caption(page,name(e.room),'No. '+two(idx+1),e.room)
    }else title(page,e.title)
    note(page,e.note)
    const best={pizza:s.pizza.best,coffee:d.bestBrew}[e.id]
    if(Number.isFinite(best))sub(page,'Personal best · '+rating({score:best}))
    if(e.id==='bike'&&d.coast){
     const rolls=[['to the halt',d.coast.east],['towards home',d.coast.west]].filter(r=>r[1])
     if(rolls.length)sub(page,'Farthest roll · '+rolls.map(([way,far])=>Math.round(far/10)+' m '+way).join(' · '))
    }
    if(e.id==='boat'&&d.drift){
     if(d.drift.kept?.length)sub(page,'Brought home from the water · '+d.drift.kept.length+' / '+Drift.keepsakes.length)
     if(d.drift.letters)sub(page,'Notes in bottles · '+d.drift.letters)
     if(d.drift.sits)sub(page,'Visits with the loon · '+d.drift.sits)
    }
    if(e.id==='bikestand'&&d.bikeStand?.jobs){
     sub(page,'Best tune-up · '+d.bikeStand.best.toFixed(1)+' / 10')
    }
    if(e.id==='clock'&&d.clockwork?.kept){
     const n=d.clockwork.kept
     sub(page,'Kept perfect time · '+n+(n===1?' day':' days'))
    }
    if(e.id==='sportkite'&&d.kite){
     const k=d.kite
     if(k.best)sub(page,'Most tricks in one flight · '+k.best)
     if(k.courseBest)sub(page,'Day '+k.courseDay+' · Five hoops in '+k.courseBest.toFixed(1)+' s')
    }
    if(e.id==='paperfold'&&d.paperPlanes?.flight){
     const b=d.paperPlanes.flight
     if(b.best)sub(page,'Deck distance · '+b.best.toFixed(2)+' m')
     if(b.time)sub(page,'Deck time aloft · '+b.time.toFixed(2)+' s')
     if(b.valleyBest)sub(page,'Valley distance · '+b.valleyBest.toFixed(2)+' m')
     if(b.valleyTime)sub(page,'Valley time aloft · '+b.valleyTime.toFixed(2)+' s')
     if(window.PlaneAwards)sub(page,'Extra plans · '+window.PlaneAwards.list(d.paperPlanes).length+' / '+window.PlaneAwards.total)
     if(b.spots?.length)sub(page,'Valley landings · '+b.spots.length+' / '+Object.keys(window.ValleyFlight?.places||{}).length)
     if(b.rolls)sub(page,'Rolls in one flight · '+b.rolls)
     if(b.valleyLoops)sub(page,'Loops in one flight · '+b.valleyLoops)
     if(b.updrafts)sub(page,'Updrafts in one flight · '+b.updrafts)
     if(b.streak)sub(page,'Best basket streak · '+b.streak)
    }
    const score={pinball:d.meteorScores?.[0]?.score,dusk:d.duskBest,stones:s.skipBest}[e.id]
    if(score>0)sub(page,'Personal best · '+score+(e.id==='stones'?' skips':' points'))
    if(e.id==='stones'&&s.skipSet>0)sub(page,'Best three in a row · '+s.skipSet+(s.skipSet===1?' skip':' skips'))
    const group={birds:'birds',fishing:'fish',grill:'fish',puzzles:'books',turntable:'records',pizza:'pantry'}[e.id]
    if(group&&shelves[group].some(Boolean))link(actions(page),titles[group],group)
    const keepsake={film:'print-',prints:'print-',tape:'tape-',lathe:'sleeve-'}[e.id]
    const sample=keepsake&&shelves.saved.find(p=>p.id?.startsWith(keepsake))
    if(sample)link(actions(page),'Scrapbook','saved',sample.id)
    if(e.id==='pottery'&&shelves.pottery.length)link(actions(page),'My pottery','pottery')
    editNote(page,e)
   }
   function placePage(page,e){
    card(page,e.title,h=>photo(h,e))
    if(section==='index')caption(page,'First visit','No. '+two(slotOf('places',e.room)+1))
    note(page,lines[e.room])
    const bar=actions(page)
    if(section==='index'){link(bar,'All places','places',e.room);return}
    // Link only observations already made here. Two windows on the same
    // landscape stay a single habitat in the bird book.
    const birds=shelves.birds.filter(v=>v&&(v.best.room===e.room||v.latest?.room===e.room||v.favorite?.room===e.room))
    const fromHere=[...items.values()].filter(o=>o.item.room===e.room&&o.item.day)
    if(birds.length)link(bar,birds[0].title,'birds',birds[0].id)
    if(e.room==='lake'&&shelves.fish.some(Boolean))link(bar,'Fishing log','fish')
    for(const {section:k,item} of fromHere.slice(0,2-bar.childElementCount))link(bar,item.title,k,item.id)
    const here=shelves.activities.filter(a=>a.room===e.room)
    if(here.length){
     const links=fold(page,bar,'Activities · '+here.length)
     for(const a of here)link(links,a.title,'activities',a.id)
    }
    editNote(page,e)
   }
   function dayPage(page,e){
    const t=target(e),q=species.get(e.bird)
    if(e.archivedActivity)title(page,e.title)
    else if(t?.key==='pottery')potteryArt(page,t.e)
    else if(t&&isPizza(t.e))pizzaCard(page,t.e)
    else if(q&&e.shot)plate(page,q,e.shot)
    else if(e.fish){
     if(e.dive?.shot&&species.has(e.dive.id)){
      const pair=el(page,'div','fj-pair')
      const snap=button(pair,'fj-inset','',()=>go('birds',e.dive.id,e.dive.shot))
      snap.setAttribute('aria-label','View '+species.get(e.dive.id).name)
      CedarBirds.photo(canvas(snap,156,102),birdList.indexOf(species.get(e.dive.id)),e.dive.shot)
      fishArt(pair,e.fish)
     }else fishArt(page,e.fish)
     title(page,e.title)
    }else if(t?.e.paint){
     renderItem(el(page,'div','fj-trophy'),t.e);title(page,e.title)
    }else card(page,name(e.room),h=>photo(h,e))
    note(page,e.note??lines[e.room])
    if(t){
     const bar=actions(page)
     const label=({birds:'Photographs',fish:'Fishing log',places:'Places',saved:'Scrapbook',pottery:'Pottery'})[t.key]||'In my collection'
     link(bar,label,t.key,t.e.id,t.key==='birds'?e.shot:null)
     if(q&&e.shot&&e.shot.id!==s.birding.sightings[e.bird]?.favorite?.id)
      button(bar,'','Pin photo',()=>{s.birding.sightings[e.bird].favorite=e.shot;api.save();go('birds',e.bird)})
    }
    editNote(page,e)
   }
   function soundButton(bar,label,run){
    const bt=button(bar,'fj-listen','',run)
    bt.innerHTML='<svg width="22" height="20" viewBox="0 0 22 20" aria-hidden="true"><path fill="currentColor" d="M1 8h2v4H1zM5 4h2v12H5zM9 1h2v18H9zM13 6h2v8h-2zM17 4h2v12h-2z"/></svg>'
    el(bt,'span','',label)
    return bt
   }
   function birdPage(page,e){
    const same=(a,c)=>!!(a&&c&&(a===c||a.id&&a.id===c.id||!a.id&&!c.id&&a.x===c.x&&a.y===c.y&&a.rank===c.rank))
    const key=e[artChoice]?artChoice:'best',shot=e[key]
    plate(page,e.q,shot)
    const place=siteName[shot.site]||name(shot.room)||'Photograph'
    caption(page,place,shot.behavior,shot.room)
    note(page,e.q.note)
    const bar=actions(page)
    soundButton(bar,'Hear call',()=>api.fx(e.id,1))
    if(section==='index'){link(bar,'Birds','birds',e.id);return}
    const pinned=same(shot,e.favorite)
    button(bar,'',pinned?'Unpin':'Pin',()=>{
     const saved=s.birding.sightings[e.id]
     if(pinned)delete saved.favorite
     else saved.favorite=shot
     current=e.id;artChoice=pinned?'best':'favorite';api.save();draw()
    })
    const pairs=shelves.fish.filter(a=>a?.link?.id===e.id)
    const joint=pairs.find(a=>a.link.shotId&&a.link.shotId===shot.id)||pairs[0]
    if(joint)link(bar,[joint.title,Number.isFinite(joint.link.minute)&&UI.clock(joint.link.minute)].filter(Boolean).join(' · '),'fish',joint.id)
    else if(findItem('module-field'))link(bar,'Field sampler','secrets','module-field')
    const variants=actions(page)
    variants.classList.add('fj-variants')
    for(const [id,label] of [['favorite','Pinned'],['best','Best'],['latest','Latest'],['linked','Linked']]){
     if(!e[id]||id==='latest'&&e.count===1&&same(e.best,e.latest))continue
     const bt=button(variants,'',label,()=>{artChoice=id;detail()})
     bt.setAttribute('aria-pressed',String(id===key))
    }
    const more=fold(page,variants,e.count+(e.count===1?' photo':' photos'))
    if(e.first)sub(more,'First photograph  ·  '+date(e.first))
    const sites=[...new Set(Object.keys(e.sites||{}).map(id=>siteName[id]).filter(Boolean))]
    sub(more,sites.join('  ·  '))
    sub(more,Object.keys(e.behaviors||{}).join('  ·  '))
    const event=b.days.find(z=>z.dive?.id===e.id)
    if(event)link(more,'That catch','days',event.id)
   }
   function fishArt(parent,id){
    const g=canvas(parent,320,144,'fj-specimen')
    FishArt.draw(g,id,160,67,Math.min(268,122/FishArt.ratio(id)))
    g.fillStyle='#795638b0'
    for(let x=10;x<312;x+=6)g.fillRect(x,141,1,(x-10)%30?-4:-10)
    g.fillRect(10,141,301,1)
   }
   function fishPage(page,e){
    fishArt(page,e.id)
    title(page,e.title)
    const {massText,sizeText}=CedarFish
    caption(page,sizeText(e.cm)+'  ·  '+massText(e.cm,e.f),'')
    sub(page,['Best catch',e.day?'Day '+e.day:'',e.when].filter(Boolean).join('  ·  '))
    note(page,CedarFish.catchCounts(e))
    const bar=actions(page)
    if(section==='index'){link(bar,'Fish','fish',e.id);return}
    const recent=b.catches.filter(a=>a.id===e.id)
    const joint=b.days.find(z=>z.fish===e.id&&z.dive)
    const pair=e.link||joint?.dive
    if(pair&&slotOf('birds',pair.id)>=0){
     // A personal best can replace the image on the bird page. Reopen
     // the actual diving shot when any surviving entry still holds it.
     const log=s.birding.sightings[pair.id]
     const shotId=pair.shotId||pair.shot?.id
     const shots=[log.favorite,log.best,log.latest,b.dive?.shot,
      ...shelves.days.map(p=>p.dive?.shot||p.shot)]
     const shot=shotId?shots.find(f=>f?.id===shotId):pair.shot
     const at=shot?.minute
     link(bar,[species.get(pair.id).name,Number.isFinite(at)&&UI.clock(at)].filter(Boolean).join(' · '),'birds',pair.id,shot)
    }else if(slotOf('places','lake')>=0)link(bar,name('lake'),'places','lake')
    if(e.first||recent.length||joint){
     const more=fold(page,bar,'Catch log')
     if(e.first)sub(more,'First catch  ·  '+date(e.first))
     if(joint)link(more,'That day','days',joint.id)
     for(const c of recent)sub(more,[date(c),sizeText(c.cm),c.live,c.deep?'Boat':''].filter(Boolean).join('  ·  '))
    }
   }
   function potteryArt(page,e){
    const art=el(page,'div','fj-trophy fj-pot')
    el(art,'small','',potNumber(e))
    const g=canvas(art,176,136)
    g.canvas.setAttribute('role','img')
    g.canvas.setAttribute('aria-label',e.type+' · '+e.glaze)
    PotteryBook.paint(g,e)
    if(e.stamp?.mark&&window.ClayTrim?.impression){
     const mark=canvas(art,72,72,'fj-seal')
     mark.canvas.setAttribute('role','img')
     mark.canvas.setAttribute('aria-label','Maker’s mark')
     ClayTrim.impression(mark,e.stamp,36,36,66)
    }
    title(page,e.title)
   }
   function potteryPage(page,e){
    potteryArt(page,e)
    caption(page,name(e.room),[e.type!==e.title&&e.type,e.body].filter(Boolean).join(' · '),e.room)
    sub(page,[e.glaze,e.firing].filter(Boolean).join(' · '))
    note(page,[...(e.notes||[]),e.use].filter(Boolean).join(' '))
    if(section==='index')link(actions(page),'My pottery','pottery',e.id)
    else editNote(page,e)
   }
   function itemPage(page,e){
    if(e.src)card(page,e.title,h=>renderItem(h,e))
    else{
     const art=el(page,'div','fj-trophy')
     if(e.recordId||e.kind==='Handmade record')art.classList.add('fj-record')
     renderItem(art,e)
     title(page,e.title)
    }
    const origin=e.room||b.days.find(d=>d.id===e.id)?.room
    const tag=Number.isFinite(e.solved)?e.solved+' of 10 solved':e.duration?Math.floor(e.duration/60)+':'+two(Math.floor(e.duration%60)):e.kind
    caption(page,name(origin)||e.kind,name(origin)?tag:tag===e.kind?'':tag,origin)
    note(page,Number.isFinite(e.solved)?e.note.replace(/ \d+ of 10 finished\.$/,''):e.note)
    const bar=actions(page)
    if(section==='index'){link(bar,titles[groupOf(e.id)],groupOf(e.id),e.id);return}
    if(e.play){
     const label=e.kind==='Handmade record'?'Play record':'Play tape'
     const bt=soundButton(bar,label,()=>{
      if(stopPreview){stopPreview();end();return}
      bt.setAttribute('aria-pressed','true');bt.lastChild.textContent='Stop'
      stopPreview=e.play(end)
     })
     function end(error){
      stopPreview=null;bt.setAttribute('aria-pressed','false');bt.lastChild.textContent=label
      if(error)api.toast(error)
     }
    }
    for(const c of e.controls||[])button(bar,'',c.label,()=>{
     current=e.id
     if(!c.run(s,api)){api.save();draw()}
    })
    if(e.id==='coffeeCup'){
     const cup=window.Ceramics?.selected(s)||s.discover.pottery?.cups?.[0]
     if(cup?.potId)link(bar,'Firing notes','pottery',cup.potId)
    }
    if(e.id==='module-field'){
     const bird=shelves.birds.find(Boolean)
     if(bird)link(bar,bird.title,'birds',bird.id)
    }
    if(e.kind==='Pantry'){
     const pizza=favorites.find(f=>uses(f,e.id))
     if(pizza)link(bar,pizza.title,'saved',pizza.id)
    }
   }
   function uses(p,id){
    const k=id.slice(7),pie=p.pie
    if(k==='tomato')return pie.heirloom||pie.spoon?.some(spoon=>spoon.gold)
    if(k==='honey')return !!pie.honey?.length
    return pie.toppings?.some(t=>t.kind===k)
   }
   function detail(){
    stopPreview?.();stopPreview=null
    shell.classList.toggle('detail',side)
    controls.forEach((bt,i)=>bt.setAttribute('aria-pressed',String(i===idx)))
    const row=controls[idx]
    if(row&&row.parentElement.classList.contains('fj-list')){
     const list=row.parentElement,y=row.offsetTop
     if(y<list.scrollTop||y+row.offsetHeight>list.scrollTop+list.clientHeight)
      list.scrollTop=y-Math.floor(list.clientHeight/row.offsetHeight*.55)*row.offsetHeight
    }
    right.replaceChildren()
    const {key,e}=section==='index'?feature():{key:section,e:entries[idx]}
    if(!e){
     const blank=el(right,'div','fj-quiet')
     signature(blank)
     const empty={activities:'Things I try will appear here.',birds:'No photographs yet.',fish:'No catches yet.',books:'No puzzle books yet.',pantry:'No ingredients collected yet.',secrets:'Nothing tucked away yet.',saved:'No keepsakes yet.'}
     el(blank,'p','',empty[section]||'')
     return
    }
    if(key==='birds'&&linkedShot){
     const match=['favorite','best','latest'].find(v=>e[v]&&e[v].id&&e[v].id===linkedShot.id)
     if(!match)e.linked=linkedShot
     if(artChoice==='favorite')artChoice=match||'linked'
     linkedShot=null
    }
    meta(key,e)
    const page=el(right,'div','fj-leaf')
    page.dataset.page=key
    if(key==='days')dayPage(page,e)
    else if(key==='places')placePage(page,e)
    else if(key==='activities')activityPage(page,e)
    else if(key==='birds')birdPage(page,e)
    else if(key==='fish')fishPage(page,e)
    else if(key==='pottery')potteryPage(page,e)
    else if(isPizza(e)){
     if(section==='index'){
      pizzaCard(page,e)
      caption(page,'Covered deck','Favorite pizza','deck')
      note(page,PizzaPrint.ingredients(e).join(', '))
      link(actions(page),'Scrapbook','saved',e.id)
     }else{
      pizzaPage(page,e)
      if(e!==draft){
       const used=shelves.pantry.filter(o=>uses(e,o.id))
       if(used.length){
        const pantry=actions(page)
        for(const o of used)link(pantry,o.title,'pantry',o.id)
       }
      }
     }
    }else itemPage(page,e)
   }
   function refreshShelf(){
    if(disposed)return
    if(right.contains(document.activeElement)&&document.activeElement.matches('input,textarea')){
     if(!waiting){
      waiting=true;document.activeElement.addEventListener('blur',()=>{
       waiting=false;setTimeout(refreshShelf,80)
      },{once:true})
     }
     return
    }
    media=null
    if(section==='saved'){
     current=entries[idx]?.id
     scrolls[section]=left.querySelector('.fj-list')?.scrollTop||0
     draw()
    }
   }
   let media
   draw()
   const unsubscribe=Scrapbook.watch(refreshShelf)
   return {destroy(){
    disposed=true;unsubscribe();stopPreview?.();lazy.disconnect();api.save()
   },key(e){
    if(e.target?.tagName==='TEXTAREA'||e.target?.tagName==='INPUT'){
     if(e.key==='Escape'){e.target.blur();return true}
     return false
    }
    const k=e.key.toLowerCase()
    if(k==='j'){if(!e.repeat)api.close();return true}
    if(k==='escape'&&side&&compact()){side=false;detail();return true}
    if(k==='arrowup'||k==='arrowdown'){
     const step=k==='arrowup'?-1:1
     if(section==='index'){
      const opts=[...left.querySelectorAll('.fj-contents button')],n=opts.indexOf(document.activeElement)
      opts[(n<0?0:(n+step+opts.length)%opts.length)].focus()
     }else choose(idx+step,side)
     return true
    }
    if(k==='arrowright'||k==='arrowleft'){
     if(side&&compact()){if(k==='arrowleft'){side=false;detail()}return true}
     const keys=Object.keys(tabs)
     go(keys[(keys.indexOf(activeTab())+(k==='arrowleft'?keys.length-1:1))%keys.length]);return true
    }
    return false
   }}
  },'journal')
 }
 return {arrive,frame,framing,placePrint,freeCache,bird,catchFish,remember,open}
})()
