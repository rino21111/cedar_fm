/* Bannerfolk is published independently. Fetch the game's own entry point
   and its declared dependencies. Only the opaque guest runs that code. */
window.CedarTableLoader=(()=>{
 'use strict'
 const tags=/<script\s+src="(js\/[^"]+)"\s*><\/script\s*>|<link\s+rel="stylesheet"\s+href="(css\/[^"]+)"\s*\/?>/gi
 const images=/url\(\s*['"]?([\w.-]+\.(?:webp|svg|png))['"]?\s*\)/gi
 // Only on failure, use a tested revision from the same publisher. The
 // live Pages version remains the default. Never run guest code here.
 const pages='https://rino21111.github.io/bannerfolk/'
 const revision='7a8c5a9d920022889e9f7abdb03df3ed53cff2ca'
 const raw='https://raw.githubusercontent.com/rino21111/rino21111.github.io/'+revision+'/bannerfolk/'
 const git='https://api.github.com/repos/rino21111/rino21111.github.io/git/'
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
 const dataURL=blob=>new Promise((resolve,reject)=>{
  const reader=new FileReader()
  reader.onload=()=>resolve(reader.result)
  reader.onerror=()=>reject(reader.error)
  reader.readAsDataURL(blob)
 })
 async function download(base,path,signal,{image=false,quick=false,refresh=false}={}){
  const url=new URL(path,base)
  if(!url.href.startsWith(base)||url.username||url.password)throw Error('Unexpected path')
  for(let attempt=0;;attempt++){
   if(signal.aborted)throw Error('Cancelled')
   const request=new AbortController(),cancel=()=>request.abort()
   const timer=setTimeout(cancel,quick?5000:9000)
   signal.addEventListener('abort',cancel,{once:true})
   try{
    const r=await fetch(url,{signal:request.signal,credentials:'omit',referrerPolicy:'no-referrer',
     redirect:'error',cache:attempt||refresh?'reload':'default'})
    if(!r.ok)throw Error('HTTP '+r.status)
    if(image)return await dataURL(await r.blob())
    const text=await r.text()
    if(!text.trim()||path&&path!=='index.html'&&/^\s*<(?:!doctype|html)/i.test(text))throw Error('Invalid file')
    return text
   }catch(e){
    if(signal.aborted||quick||attempt>=1||navigator.onLine===false)throw e
   }finally{
    clearTimeout(timer)
    signal.removeEventListener('abort',cancel)
   }
   await wait(350)
  }
 }
 function recovery(signal){
  let tree,reads=0
  const get=async path=>JSON.parse(await download(git,path,signal,{quick:true}))
  return async path=>{
   if(!/^(?:index\.html|(?:css|js)\/[\w./-]+\.(?:js|css|png|svg|webp))$/.test(path)||path.includes('..'))throw Error('Unexpected game file')
   const image=path.startsWith('css/')&&!path.endsWith('.css')
   try{return await download(raw,path,signal,{quick:true,image})}
   catch(error){
    // Some browsers refuse requests for particular filenames (e.g.
    // banners.js). Git also serves the exact same file by object ID.
    if(signal.aborted||image||++reads>8)throw error
    tree??=get('trees/'+revision+'?recursive=1')
    const file=(await tree).tree.find(f=>f.path==='bannerfolk/'+path&&f.type==='blob')
    if(!file||!/^[a-f0-9]{40}$/.test(file.sha))throw error
    const blob=await get('blobs/'+file.sha)
    if(blob.sha!==file.sha||blob.encoding!=='base64'||!blob.content)throw error
    return new TextDecoder().decode(Uint8Array.from(atob(blob.content),c=>c.charCodeAt(0)))
   }
  }
 }
 async function prepare(base,cached,signal,progress,refresh){
  if(!cached?.files||cached.url!==base||!cached.html)cached=null
  const age=cached?Date.now()-cached.time:Infinity
  if(!refresh&&age>=0&&age<300000)return cached
  const backup=recovery(signal)
  const options={refresh,quick:!!cached}
  const files=Object.create(null)
  let previous
  async function collect(recover){
   const html=recover?await backup('index.html'):await download(base,'',signal,options)
   if(!/<head[ >]/i.test(html)||html.length>1000000)throw Error('Invalid game page')
   if(!refresh&&cached&&html===cached.html&&age>=0&&age<86400000)return cached
   const list=[...new Set(Array.from(html.matchAll(tags),m=>m[1]||m[2]))]
   if(!list.some(path=>path.startsWith('js/'))||list.length>400)throw Error('Unexpected game layout')
   // Reuse completed work only for matching manifests. A changed entry
   // page must bring along its own entire set of scripts and styles.
   if(previous!==undefined&&previous!==html)for(const k of Object.keys(files))delete files[k]
   previous=html
   let index=0,done=0,misses=0,failure
   const worker=async()=>{
    while(misses<(recover||cached?1:3)&&index<list.length&&!signal.aborted){
     const path=list[index++]
     try{
      if(!files[path])files[path]=recover?await backup(path.split('?')[0]):await download(base,path,signal,options)
      progress(++done,list.length)
     }catch(e){
      misses++
      failure??=new Error('Could not load '+path,{cause:e})
     }
    }
   }
   await Promise.all(Array.from({length:Math.min(list.length,10)},worker))
   if(signal.aborted)throw Error('Cancelled')
   if(failure)throw failure
   const artwork=new Set()
   for(const path of list)if(path.startsWith('css/')){
    for(const m of files[path].matchAll(images))artwork.add(m[1])
   }
   await Promise.all([...artwork].map(async name=>{
    const path='css/'+name
    try{files[path]=recover?await backup(path):await download(base,path,signal,{image:true,quick:true})}
    catch{files[path]=base+path}
   }))
   return {html,files,url:base,time:Date.now()}
  }
  try{return await collect(false)}
  catch(e){
   if(signal.aborted)throw e
   if(cached)return cached
   if(base!==pages||navigator.onLine===false)throw e
   return collect(true)
  }
 }
 function documentFor({html,files},nonce){
  return html.replace(/<link\s+rel="icon"[^>]*>/gi,'').replace(tags,(_,js,css)=>{
   const body=files[js||css]
   if(typeof body!=='string')throw Error('Incomplete game')
   if(js)return '<script nonce="'+nonce+'">'+body.replace(/<\/script/gi,'<\\/script')+'\n<'+'/script>'
   return '<style>'+body.replace(images,(url,name)=>'url("'+files['css/'+name]+'")')
    .replace(/<\/style/gi,'<\\/style')+'</style>'
  })
 }
 return {prepare,documentFor}
})()
