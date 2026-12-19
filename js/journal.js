/* Cedar FM · The pocket book. A clipping points back to the original
   notebook, catch or print. Empty leaves never get destination metadata. */
window.Journal=(()=>{
 'use strict'
 const sections={days:'Days',places:'Places',birds:'Birds',fish:'Fish',finds:'Finds',pizza:'Pizza'}
 const siteName={home:'Home',trail:'Cedar trail',lake:'The lake',island:'One Pine Island',falls:'Fern Falls',saddle:'High saddle',
  yard:'Driveway',meadow:'Bluebell meadow',shed:'Signal works',halt:'Hollow Halt',haltline:'Hollow Halt',
  camp:'Camp Sundown',offshore:'Open water',summit:'Summit observatory',station:'Lower tram station',
  ravine:'Cedar Falls',fork:'Lupine Switchbacks',timberline:'Blue Tarn',highwire:'Rattleback Bridge',crag:'Above the clouds',crest:'Bellweather Peak'}
 const name=id=>House.names[id]||''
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
  ravine:'The spray came through the boards. He tried to catch it.',
  timberline:'One last larch, and a whole second lake tucked into the mountain.',
  saddle:'We found the first snow. He left four little prints for every two of mine.',
  crest:'Bellweather Peak, 2,846 m. The clouds moved beneath us.',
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
  return d.journal
 }
 function remember(s,id,note,extra={}){
  const b=paper(s)
  if(b.days.some(p=>p.id===id))return
  b.days.unshift({id,note,...stamp(s),...extra})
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
 function frame(s,v,canvas){
  // Keep the first view as a fallback. When a hike opens up, save the
  // actual crossing with its bridge, floes, dog and weather in frame.
  if(journey&&journey.room===s.room&&Discover.rooms[s.room].portrait(s,v)){
   pending=journey;journey.midway=true;journey=null
  }
  if(!pending||s.room!==pending.room||v.crossing||v.fade>.05)return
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
  if(shot.hunt)paper(s).dive={id,shot:{...shot},time:s.elapsed}
  const site=shot.site||s.room,verb=shot.behavior
  if(old&&old.site===site&&old.day===s.day&&old.verb===verb)return
  remember(s,['bird',id,s.day,site,verb].join('-'),q.note,{bird:id,verb,site,shot:{...shot}})
 }
 function catchFish(s,c){
  const b=paper(s),f=CedarFish.fish.find(f=>f.id===c.id),h=s.fishing.best[c.id]
  b.catches.unshift({...stamp(s),...c})
  if(b.catches.length>60)b.catches.pop()
  if(c.first||c.pb)h.day=s.day
  const q=c.bird&&names[c.bird]
  const note=q?'I cast where the '+q+' went in. A '+c.cm+' cm '+f.name.toLowerCase()+' took the '+CedarFish.bait[c.bait].toLowerCase()+'.':
   (c.pb?'My biggest yet. ':'')+CedarFish.sizeText(c.cm)+' on a '+CedarFish.bait[c.bait].toLowerCase()+(c.deep?', out on the boat.':', off the pier.')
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
 function postcard(parent,p){
  const holder=el(parent,'figure','fj-card')
  const img=el(holder,'img')
  img.alt=name(p.room)
  const url=placePrint(p.room)
  if(url?.startsWith('data:image/'))img.src=url
  else{
   const keys=Scene.lights[p.room]
   const key=keys[p.minute<325||p.minute>=1110?2:p.minute<510?0:1]
   const art=Scene.art(key)
   img.src=art?.src||asset(key+'.png')
  }
  el(holder,'figcaption','',name(p.room))
  const mark=el(holder,'aside','fj-stamp')
  mark.innerHTML=UI.icon('logo')
  el(mark,'small','','CEDAR')
 }
 function plate(parent,id,shot){
  const i=CedarBirds.birds.findIndex(b=>b.id===id)
  const holder=el(parent,'figure','fj-card fj-print')
  const g=canvas(holder,224,148)
  CedarBirds.photo(g,i,shot,224,148)

  el(holder,'figcaption','',[shot.behavior,siteName[shot.site]||name(shot.room)].filter(Boolean).join('  ·  ')||CedarBirds.birds[i].name)
 }
 function specimen(parent,id){
  const g=canvas(parent,320,144,'fj-specimen')
  g.fillStyle='#905f403d'
  for(let x=10;x<312;x+=5)g.fillRect(x,140,x%25?1:2,x%25?3:7)
  FishArt.draw(g,id,160,67,id==='bluegill'?205:268)
 }
 function trophy(parent,item){
  const g=canvas(parent,112,88,'fj-trophy')
  item.paint?.(g)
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
 function open(s,api,section='days',current){
  const b=paper(s)
  const favorites=b.pizzas??=[]
  let draft=section==='pizza'&&current==='new-print'&&s.pizza.phase==='result'?PizzaPrint.capture(s):null
  const tabs={...sections}
  if(!draft&&!favorites.length)delete tabs.pizza
  if(!Object.hasOwn(tabs,section))section='days'
  const rating=e=>(e.score/10).toFixed(1)+' / 10'
  if(!b.days.some(p=>p.day===s.day))remember(s,'d'+s.day,'',{place:true})
  api.fx('page',.58)
  api.page('Journal',host=>{
   const wrap=el(host,'div','fj')
   const shell=el(wrap,'article','fj-shell')
   const tabsBar=el(shell,'nav','fj-tabs')
   const spread=el(shell,'div','fj-spread')
   const left=el(spread,'section','fj-left'),right=el(spread,'section','fj-right')
   let entries=[],idx=0,side=!!current,artChoice='favorite'
   const indexTitle={days:'Field notes',places:'Places',birds:'Birds',fish:'Fishing log',finds:'Brought home',pizza:'Favorite pizzas'}
   const tabButtons={},bookmarks={}
   const compact=()=>matchMedia('(max-width: 650px) and (orientation:portrait), (max-width: 490px)').matches
   const sound=()=>api.fx('page',.44)
   const go=(key,id)=>{
    bookmarks[section]=entries[idx]?.id;section=key
    current=id||bookmarks[key];side=!!id;artChoice='favorite'
    sound();draw()
   }
   for(const [key,label] of Object.entries(tabs)){
    const bt=button(tabsBar,'fj-tab fj-'+key,label,()=>go(key))
    tabButtons[key]=bt
   }
   function data(){
    if(section==='pizza')return draft?[draft,...favorites]:favorites
    const items=Discover.keepsakes(s)
    const fish=CedarFish.fish,books=s.birding.sightings||{},fishBook=s.fishing.best||{}
    const title=p=>(p.pizza&&favorites.find(e=>e.id===p.pizza)?.title)||items.find(k=>k.id===p.id)?.title||CedarBirds.birds.find(q=>q.id===p.bird)?.name||fish.find(f=>f.id===p.fish)?.name||name(p.room)
    if(section==='days')return b.days.concat(Object.values(b.archive||{}).reverse()).map(p=>({...p,title:title(p)}))
    if(section==='places')return b.places.map(p=>({...p,id:p.room,title:name(p.room)}))
    if(section==='birds')return Object.keys(books).map(id=>{
     const q=CedarBirds.birds.find(q=>q.id===id)
     return q&&books[id]?.best&&{...books[id],id,q,title:q.name}
    }).filter(Boolean)
    if(section==='fish')return Object.keys(fishBook).map(id=>{
     const f=fish.find(f=>f.id===id)
     return f&&{...fishBook[id],id,f,title:f.name}
    }).filter(Boolean)
    const history=new Map(b.days.map((p,i)=>[p.id,i]))
    return items.slice().sort((a,c)=>(history.get(a.id)??1e4)-(history.get(c.id)??1e4))
   }
   function choose(i,show=true){
    if(i<0||i>=entries.length)return
    sound();idx=i;current=entries[i].id;side=show;artChoice='favorite';detail()
   }
   function draw(){
    entries=data()
    idx=Math.max(0,entries.findIndex(a=>a.id===current))
    for(const key in tabs)tabButtons[key].setAttribute('aria-pressed',key===section)
    left.replaceChildren()
    const head=el(left,'div','fj-head')
    el(head,'h2','',indexTitle[section])
    if(section==='days')el(head,'small','','Day '+s.day)
    else head.insertAdjacentHTML('beforeend',UI.icon('logo'))
    const list=el(left,'div','fj-list')
    let lastDay
    for(const [i,e] of entries.entries()){
     if(section==='days'&&lastDay!==e.day){
      if(lastDay)el(list,'div','fj-day','Day '+e.day)
      lastDay=e.day
     }
     const row=button(list,'fj-row','',()=>choose(i))
     const lead=section==='days'?UI.clock(e.minute):String(i+1).padStart(2,'0')
     el(row,'small','fj-number',lead)
     el(row,'span',e.pizza||section==='pizza'?'fj-pie-title':'',e===draft?'New photo':e.title)
     const sub=section==='pizza'?rating(e):section==='fish'?CedarFish.sizeText(e.cm):section==='birds'?e.count+'×':section==='finds'?e.kind:section==='places'&&e.day?'Day '+e.day:''
     if(sub)el(row,'small','fj-type',sub)
    }
    if(section==='places')for(let n=entries.length;n<Object.keys(House.names).length;n++)el(list,'div','fj-empty').setAttribute('aria-hidden','true')
    const foot=el(left,'div','fj-foot')
    foot.innerHTML=UI.icon('logo')
    el(foot,'span','','C E D A R   F M')
    if(!entries.length){
     el(list,'p','fj-empty-text',{birds:'No photographs yet.',fish:'No catches yet.',finds:'Nothing tucked away yet.',pizza:'No favorite pizzas yet.'}[section])
     sprig(list)
    }else if(section==='pizza'&&entries.length<5){
     sprig(list)
    }else if(entries.length<5&&section!=='places'){
     const g=canvas(list,166,85,'fj-signature')
     if(section==='days'){
      g.translate(60,46)
      g.scale(1.45,1.45)
      paintPoodle(g,0,21,{pose:'sit',dir:'right',t:1})
      for(let i=0;i<3;i++){
       g.save();g.translate(30+15*i,13-9*i);g.rotate(.72+.51*(i%2))
       g.globalAlpha=.38-.05*i
       g.fillStyle='#723211'
       for(const [x,y,w,h] of [[-4,-2,2,3],[-1,-4,2,3],[2,-3,2,3],[4,0,2,3],[-2,1,5,4]])g.fillRect(x,y,w,h)
       g.restore()
      }
     }else if(section==='birds')g.drawImage(CedarBirds.plumage(CedarBirds.birds.indexOf(entries[0].q)),25,-7,116,98)
     else if(section==='fish')FishArt.draw(g,entries[0].id,81,41,133)
     else{g.translate(30,0);entries[0].paint?.(g)}
    }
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
    el(page,'div','fj-fact fj-ingredients',PizzaPrint.ingredients(e).join(' · '))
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
      current=favorites[Math.min(idx,favorites.length-1)]?.id
      side=!!current;api.save();sound();draw()
     })
    })
   }
   function detail(){
    shell.classList.toggle('detail',side)
    const e=entries[idx],item=section==='days'?Discover.keepsakes(s).find(p=>p.id===e?.id):null
    const rows=left.querySelectorAll('.fj-row')
    rows.forEach((bt,i)=>bt.setAttribute('aria-current',String(i===idx)))
    const row=rows[idx]
    if(row){
     const list=row.parentNode,y=row.offsetTop
     if(y<list.scrollTop||y+row.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTop=y-list.clientHeight*.46
    }
    right.replaceChildren()
    if(!e){
     const blank=el(right,'div','fj-quiet')
     blank.innerHTML=UI.icon('logo')
     return
    }
    const top=el(right,'div','fj-meta')
    button(top,'fj-index','‹ '+tabs[section],()=>{side=false;detail()})
    const label=section==='birds'?e.count+(e.count===1?' photograph':' photographs'):section==='fish'?e.n+(e.n===1?' catch':' catches'):section==='finds'?e.kind:date(e)
    el(top,'small','',label)
    const prev=button(top,'fj-prev','‹',()=>choose(idx-1)),next=button(top,'fj-next','›',()=>choose(idx+1))
    prev.disabled=!idx;next.disabled=idx===entries.length-1
    prev.setAttribute('aria-label','Previous entry');next.setAttribute('aria-label','Next entry')
    const page=el(right,'div','fj-leaf')
    const title=t=>el(page,'h3','',t)
    const note=t=>t&&el(page,'p','fj-lines',t)
    const sub=t=>t&&el(page,'div','fj-fact',t)
    const commands=()=>el(page,'div','fj-actions')
    if(section==='pizza')pizzaPage(page,e)
    else if(section==='places'||section==='days'){
     const pizza=e.pizza&&favorites.find(a=>a.id===e.pizza)
     if(pizza)pizzaCard(page,pizza)
     else if(e.bird){plate(page,e.bird,e.shot);title(e.title)}
     else if(e.fish){
      if(e.dive){
       const together=el(page,'div','fj-pair')
       const snap=button(together,'fj-inset','',()=>go('birds',e.dive.id))
       snap.setAttribute('aria-label','View '+CedarBirds.birds.find(q=>q.id===e.dive.id).name)
       const g=canvas(snap,156,102)
       CedarBirds.photo(g,CedarBirds.birds.findIndex(q=>q.id===e.dive.id),e.dive.shot,156,102)
       specimen(together,e.fish)
      }else specimen(page,e.fish)
      title(e.title)
     }
     else if(item?.paint){trophy(page,item);title(e.title)}
     else postcard(page,e)
     note(e.note??lines[e.room])
     if(pizza)button(commands(),'','Favorite pizzas',()=>go('pizza',pizza.id))
     else if(section==='days'&&(item||e.bird||e.fish)){
      const a=commands()
      button(a,'',e.bird?'Photographs':e.fish?'Fishing log':'In my collection',()=>go(e.bird?'birds':e.fish?'fish':'finds',e.bird||e.fish||e.id))
      if(e.bird&&e.shot&&e.shot.id!==s.birding.sightings[e.bird]?.favorite?.id)
       button(a,'','Pin photo',()=>{s.birding.sightings[e.bird].favorite=e.shot;api.save();go('birds',e.bird)})
      el(a,'small','',name(e.room))
     }
     const key=section==='places'?'p-'+e.id:'d-'+e.day
     const input=el(page,'textarea','fj-write')
     input.placeholder=section==='places'?'A note about this place…':'A note for day '+e.day+'…'
     input.setAttribute('aria-label',input.placeholder);input.maxLength=240;input.rows=2;input.value=b.notes[key]||''
     input.oninput=()=>{if(input.value)b.notes[key]=input.value;else delete b.notes[key]}
     input.onchange=()=>api.save()
    }else if(section==='birds'){
     const same=(a,b)=>!!(a&&b&&(a===b||a.id&&a.id===b.id||!a.id&&!b.id&&a.x===b.x&&a.y===b.y&&a.rank===b.rank))
     const chosenId=e[artChoice]?artChoice:'best',selected=e[chosenId]
     plate(page,e.id,selected);title(e.title)
     const variants=commands()
     for(const [id,label] of [['favorite','Pinned'],['best','Best'],['latest','Latest']]){
      if(!e[id])continue
      const bt=button(variants,'',label,()=>{artChoice=id;detail()})
      bt.setAttribute('aria-pressed',String(id===chosenId))
     }
     if(!same(selected,e.favorite))button(variants,'','Pin',()=>{
      s.birding.sightings[e.id].favorite=selected;current=e.id;artChoice='favorite';api.save();draw()
     })
     if(same(selected,e.favorite))button(variants,'','Unpin',()=>{
      delete s.birding.sightings[e.id].favorite;current=e.id;artChoice='best';api.save();draw()
     })
     button(variants,'','Listen',()=>api.fx(e.id,1))
     const when=date(selected)||date(selected.sky||{})
     if(when)sub(when)
     note(e.q.note)
     const sites=Object.keys(e.sites||{}).map(id=>siteName[id]).filter(Boolean)
     if(sites.length>1)sub(sites.join('  ·  '))
     const acts=Object.keys(e.behaviors||{})
     if(acts.length>1)sub(acts.join('  ·  '))
     const joint=b.days.find(z=>z.dive?.id===e.id)
     if(joint)button(commands(),'','That catch',()=>go('days',joint.id))
    }else if(section==='fish'){
     specimen(page,e.id);title(e.title)
     const {bait,depth,massText,sizeText}=CedarFish
     sub('Best   '+sizeText(e.cm)+'  ·  '+massText(e.cm,e.f))
     sub([e.day?'Day '+e.day:'',e.when,bait[e.bait],depth[e.depth]].filter(Boolean).join('  ·  '))
     const kept=e.kept||0
     note([Math.max(0,e.n-kept)+' released',kept?kept+' kept':'',e.grilled?e.grilled+' grilled':''].filter(Boolean).join('  ·  '))
     const recent=b.catches.filter(a=>a.id===e.id)
     const joint=b.days.find(z=>z.fish===e.id&&z.dive)
     if(joint)button(commands(),'','With the '+names[joint.dive.id],()=>go('days',joint.id))
     if(recent.length>1||recent[0]?.cm!==e.cm)
      for(const p of recent.slice(0,8))sub(date(p)+'   /   '+sizeText(p.cm)+'   /   '+bait[p.bait]+'  ·  '+depth[p.depth]+(p.deep?'  ·  Boat':''))
    }else{
     if(e.paint)trophy(page,e)
     title(e.title)
     const logged=b.days.find(d=>d.id===e.id),room=e.room||logged?.room
     sub([date(logged||e),name(room)].filter(Boolean).join('  ·  '))
     note(e.note)
     if(e.controls?.length){
      const actions=commands()
      for(const c of e.controls)button(actions,'',c.label,()=>{
       current=e.id
       if(!c.run(s,api)){api.save();draw()}
      })
     }
    }
   }
   draw()
   return {destroy(){api.save()},key(e){
    if(e.target?.tagName==='TEXTAREA'||e.target?.tagName==='INPUT'){
     if(e.key==='Escape'){e.target.blur();return true}
     return false
    }
    const k=e.key.toLowerCase()
    if(k==='j'){if(!e.repeat)api.close();return true}
    if(k==='escape'&&side&&compact()){side=false;detail();return true}
    if(k==='arrowup'||k==='arrowdown'){choose(idx+(k==='arrowup'?-1:1),side);return true}
    if(k==='arrowright'||k==='arrowleft'){
     if(side&&compact()){if(k==='arrowleft'){side=false;detail()}return true}
     const keys=Object.keys(tabs)
     go(keys[(keys.indexOf(section)+(k==='arrowleft'?keys.length-1:1))%keys.length]);return true
    }
    return false
   }}
  },'journal')
 }
 return {arrive,frame,placePrint,freeCache,bird,catchFish,remember,open}
})()
