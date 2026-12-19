/* One physical seat and a single mounted game. New tables supply a URL,
   a self-contained guest adapter and their room-specific memento rules. */
window.BoardGames=(()=>{
 'use strict'
 const shelf=['babydragon','hydra','minotaur','wizard','valkyrie']
 const guests={
  bannerfolk:{
   title:'Bannerfolk',url:'https://rino21111.github.io/bannerfolk/',
   connect:()=>window.CedarFolkState,
   controls:()=>window.CedarTableView,
   style:[
    'html.fine{--ink:#ffeccb;--paper:#2b211f;--bg:#1b1615;--soft:#43332b;--rule:#5c4837;--deep:#1e1919;--sun:#ffcb73;--muted:#d0b99e;--hot:#ffc66c}',
    '.fine #arena::before,.fine #dock,.fine #dock.shut{background:linear-gradient(#352924,#251d1a);border-color:#82573a}',
    '.fine #dock .tools.edit-only .ibtn,.fine .unitcard:not([aria-pressed=true]){background:#372b26;border-color:#654b39;color:#f7e5ce}',
    '.fine #dock .tools.edit-only .ibtn[aria-pressed=true]{color:#ffe4ac;border-color:#de9d56}',
    '.fine #dock .actions .fight{background:#ffc271;color:#331e15;box-shadow:0 2px #98522d}',
    '.fine #dock .unitcard:hover{border-color:#e9ae63}',
    'html body #fps,html body #fpsGraph{display:none!important}',
    '@media(min-width:1030px) and (max-width:1160px){.fine #dock .tabs button{padding-inline:5px}.fine #dock{gap:10px}.fine #dock .teams{gap:5px}}',
    'html,body{overscroll-behavior:none}'
   ].join('\n'),
   update(s,b,api){
    const d=s.discover.bannerfolk??={}
    if(!Array.isArray(b?.pieces))return
    const pieces=b.pieces.slice(0,40).filter(q=>Array.isArray(q)&&q.length>=3&&
     Number.isFinite(q[0])&&Number.isFinite(q[1])&&Number.isInteger(q[2])).map(([x,y,t])=>
      [Math.max(0,Math.min(1,x)),Math.max(0,Math.min(1,y)),Math.max(0,Math.min(15,t))])
    if(JSON.stringify(pieces)!==JSON.stringify(d.pieces))d.pieces=pieces
    let changed=false
    if(!d.won&&b.won===true){
     d.won=true;changed=true
     Journal.remember(s,'bannerfolk-march','My first win on the March. A little trophy above the paintbrushes.')
    }
    const earned=(Array.isArray(b.figures)?b.figures.slice(0,5):[]).concat(b.special)
    for(const name of earned){
     if(!shelf.includes(name)||d.figures?.includes(name))continue
     ;(d.figures??=[]).push(name)
     d.special=name
     d.figure??=name
     if(d.figures.length===1)Journal.remember(s,'bannerfolk-figure','One of the little figures from the battlefield found a place above the paintbrushes.')
     changed=true
    }
    if(changed||!opened)api.save()
   }
  }
 }
 const token=()=>Array.from(crypto.getRandomValues(new Uint32Array(4)),n=>n.toString(36)).join('-')
 let active,opened=false,database
 const memory=new Map()
 // Table saves are scoped to this Cedar house. Never export local game
 // progress to the host of the embedded game.
 async function store(){
  if(!database)database=new Promise((resolve,reject)=>{
   const req=indexedDB.open('cedarFM.tables',1)
   req.onupgradeneeded=()=>req.result.createObjectStore('games')
   req.onsuccess=()=>resolve(req.result)
   req.onerror=()=>reject(req.error)
   req.onblocked=()=>reject(Error('storage busy'))
  })
  return database
 }
 async function load(k){
  if(memory.has(k))return memory.get(k)
  const db=await store()
  return new Promise((resolve,reject)=>{
   const req=db.transaction('games').objectStore('games').get(k)
   req.onsuccess=()=>resolve(req.result)
   req.onerror=()=>reject(req.error)
  })
 }
 async function save(app){
  memory.set(app.key,app.data)
  try{
   const db=await store()
   const tr=db.transaction('games','readwrite')
   tr.onabort=app.storageError
   tr.objectStore('games').put(app.data,app.key)
  }catch{app.storageError()}
 }
 // Keep one complete, known-good copy separate from save slots.
 // A broken update or storage quota error must never replace a save.
 async function cacheRuntime(key,bundle){
  try{
   const db=await store()
   db.transaction('games','readwrite').objectStore('games').put(bundle,key)
  }catch{}
 }
 function boot(app,bundle,s){
  const {spec,frame,data}=app,nonce=token(),id=token()
  const html=CedarTableLoader.documentFor(bundle,nonce)
  const options={token:id,host:location.origin==='null'?'*':location.origin,
    memory:data.memory||{},saved:data.snapshot||null,level:sound(s)}
  // This is the ONLY window message. Check the exact iframe, per-launch
  // token and sandbox origin. All gameplay data uses the private port.
  const handshake=e=>{
   if(e.source!==frame.contentWindow||e.origin!=='null'||e.data!==id||!e.ports[0])return
   removeEventListener('message',handshake)
   app.port=e.ports[0]
   app.port.onmessage=app.receive
  }
  addEventListener('message',handshake,{signal:app.stop.signal})
  const base=spec.url
  const lock="default-src 'none'; base-uri "+base+"; form-action 'none'; script-src 'nonce-"+nonce+"'; style-src 'unsafe-inline' "+base+"; font-src data: "+base+"; img-src data: blob: "+base+"; media-src blob: "+base+"; connect-src "+base
  const config=JSON.stringify(options).replaceAll('<','\\u003c')
  const init='('+TableGuest.toString()+')('+config+',('+spec.connect().toString()+'),('+spec.controls().toString()+'))'
  const header='<meta http-equiv="Content-Security-Policy" content="'+lock+'"><base href="'+base+'">'+
       '<script nonce="'+nonce+'">'+init+'<'+'/script>'
  // The remote document stays in an isolated browsing context. CSS,
  // images, scripts and updates are delivered by the game's own host.
  frame.srcdoc=html.replace(/\sautofocus(?=[\s>])/gi,'').replace(/<head[^>]*>/i,tag=>tag+header)
   .replace(/<\/head>/i,tag=>'<style>'+spec.style+'</style>'+tag)
 }
 function sound(s){return s.muted?0:Math.min(1,s.volume*s.fx*.86)}
 function dismiss(){
  if(!active)return
  active.stop.abort()
  active.port?.close()
  active.frame.remove()
  active=null
 }
 function create(id,s,api,view,refresh){
  const spec=guests[id],frame=document.createElement('iframe')
  const key=id+'-'+(s.discover.tableSlot??=token()),runtime='table-source-v1:'+id
  const stop=new AbortController()
  const app=active={key,id,spec,frame,stop,view,ready:false}
  frame.className='bf-field';frame.title=spec.title
  frame.setAttribute('sandbox','allow-scripts')
  frame.referrerPolicy='no-referrer'
  frame.setAttribute('allow',"camera 'none'; microphone 'none'; geolocation 'none'; payment 'none'; clipboard-write 'none'")
  frame.inert=true
  UI.modal.append(frame)
  api.save()
  let warned=false
  app.storageError=()=>{
   if(!warned&&app.view){warned=true;app.view.warn()}
  }
  app.receive=({data:m})=>{
   if(active!==app||!m)return
   if(m.type==='ready'){
    if(app.ready)return
    app.ready=true
    if(app.newRuntime)cacheRuntime(runtime,app.newRuntime)
    app.newRuntime=null
    if(opened)app.view?.reveal()
   }else if(m.type==='failed')app.view?.fail('start')
   else if(m.type==='leave'&&opened)api.close()
   else if(m.type==='board')spec.update(s,m.data,api)
   else if(m.type==='snapshot'||m.type==='memory'){
    if(!m.data||typeof m.data!=='object'||Array.isArray(m.data))return
    try{
     const json=JSON.stringify(m.data)
     if(json.length>4200000){app.storageError();return}
     app.data[m.type]=JSON.parse(json)
     save(app)
    }catch{app.storageError()}
   }
  }
  ;(async()=>{
   try{
    const [cached,record]=await Promise.all([
     refresh?null:load(runtime).catch(()=>null),
     load(key).catch(()=>{app.storageError()})
    ])
    if(active!==app)return
    app.data=record||{}
    const bundle=await CedarTableLoader.prepare(spec.url,cached,stop.signal,view.progress,refresh)
    if(active!==app)return
    if(bundle!==cached)app.newRuntime=bundle
    app.starting=true
    boot(app,bundle,s)
   }catch(e){
    if(!stop.signal.aborted){
     console.warn('Bannerfolk setup',e)
     app.view?.fail(app.starting?'start':'load')
    }
   }
  })()
  return app
 }
 function open(id,s,api){
  const spec=guests[id]
  if(!spec||opened)return
  api.show(spec.title,host=>{
   opened=true
   const modal=UI.modal
   modal.classList.add('bf-open');modal.classList.toggle('bf-calm',!!s.calm)
   host.innerHTML='<section class="bf-setup"><canvas width="128" height="60" aria-hidden="true"></canvas>'+
    '<span role="status">Setting out the pieces…</span>'+
    '<button type="button" hidden>Try again</button></section>'+
    '<span class="bf-storage" role="status" hidden>Game saved for this visit only.</span>'
   const setup=host.querySelector('.bf-setup')
   const again=setup.querySelector('button'),message=setup.querySelector('span')
   const warning=host.querySelector('.bf-storage')
   BannerTable.setup(setup.firstElementChild)
   let app,timer,showing,refresh=false
   function arm(){
    clearTimeout(timer)
    timer=setTimeout(()=>view.fail('timeout'),45000)
   }
   function resume(){
    if(!opened||!app?.ready||app!==active||document.hidden)return
    app.port.postMessage({type:'play',level:sound(s)})
   }
   const view={
    progress(n,total){
     if(!opened||app!==active||app.starting||app.ready)return
     arm()
     setup.style.setProperty('--ready',(n/total*100).toFixed(1)+'%')
    },
    reveal(){
     clearTimeout(timer)
     showing=setTimeout(()=>{
      if(!opened||app!==active)return
      setup.hidden=true
      app.frame.inert=false
      app.frame.classList.add('bf-live')
      app.frame.focus({preventScroll:true})
      resume()
      if(!s.calm)api.fx('disc',.38)
     },0)
    },
    fail(reason){
     clearTimeout(timer);clearTimeout(showing)
     dismiss()
     refresh=true
     setup.style.removeProperty('--ready')
     message.textContent=reason==='start'?'The board couldn’t start. Try loading a fresh copy.':
      reason==='timeout'?'The board stopped loading. Try again.':
      navigator.onLine===false?'Connect once to load Bannerfolk on this device.':
      'Some Bannerfolk files couldn’t load. Try again.'
     again.hidden=false
    },
    warn(){warning.hidden=false;setTimeout(()=>{warning.hidden=true},4200)}
   }
   function launch(){
    again.hidden=true
    message.textContent='Setting out the pieces…'
    if(active?.id!==id)dismiss()
    app=active||create(id,s,api,view,refresh)
    app.view=view
    if(app.ready)view.reveal()
    else arm()
   }
   again.onclick=launch
   launch()
   function suspend(){app.port?.postMessage({type:'pause'})}
   const visibility=()=>document.hidden?suspend():resume()
   document.addEventListener('visibilitychange',visibility)
   return {destroy(){
    opened=false
    modal.classList.remove('bf-open','bf-calm')
    document.removeEventListener('visibilitychange',visibility)
    clearTimeout(timer);clearTimeout(showing)
    app.view=null
    app.frame.classList.remove('bf-live')
    app.frame.inert=true
    if(!app.ready)dismiss()
    else suspend()
   }}
  })
 }
 return {open,get opened(){return opened}}
})()
