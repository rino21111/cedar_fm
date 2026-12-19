/* Bannerfolk is published independently. Fetch the game's own entry point
   and its declared dependencies. Only the opaque guest runs that code. */
window.CedarTableLoader=(()=>{
 'use strict'
 const tags=/<script\s+src="(js\/[^"]+)"\s*><\/script\s*>|<link\s+rel="stylesheet"\s+href="(css\/[^"]+)"\s*\/?>/gi
 const images=/url\(\s*['"]?([\w.-]+\.(?:webp|svg|png))['"]?\s*\)/gi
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
   const timer=setTimeout(cancel,quick?4000:14000)
   signal.addEventListener('abort',cancel,{once:true})
   try{
    const r=await fetch(url,{signal:request.signal,credentials:'omit',referrerPolicy:'no-referrer',
     redirect:'error',cache:attempt||refresh?'reload':'default'})
    if(!r.ok)throw Error('HTTP '+r.status)
    if(image)return await dataURL(await r.blob())
    const text=await r.text()
    if(!text.trim()||path&&/^\s*<(?:!doctype|html)/i.test(text))throw Error('Invalid file')
    return text
   }catch(e){
    if(signal.aborted||quick||attempt>=2||navigator.onLine===false)throw e
   }finally{
    clearTimeout(timer)
    signal.removeEventListener('abort',cancel)
   }
   await wait(attempt?900:240)
  }
 }
 async function prepare(base,cached,signal,progress,refresh){
  if(!cached?.files||cached.url!==base||!cached.html)cached=null
  const age=cached?Date.now()-cached.time:Infinity
  if(!refresh&&age>=0&&age<300000)return cached
  try{
   const html=await download(base,'',signal,{quick:!!cached,refresh})
   if(!/<head[ >]/i.test(html)||html.length>1000000)throw Error('Invalid game page')
   if(!refresh&&cached&&html===cached.html&&age>=0&&age<86400000)return cached
   const list=[...new Set(Array.from(html.matchAll(tags),m=>m[1]||m[2]))]
   if(!list.some(path=>path.startsWith('js/'))||list.length>400)throw Error('Unexpected game layout')
   // Fetch with limited concurrency, then restore the original execution
   // order. A slow file can be retried before dependent code runs.
   let index=0,done=0
   const files=Object.create(null),options={refresh,quick:!!cached}
   const worker=async()=>{
    while(index<list.length){
     const path=list[index++]
     files[path]=await download(base,path,signal,options)
     progress(++done,list.length)
    }
   }
   await Promise.all(Array.from({length:Math.min(list.length,12)},worker))
   const artwork=new Set()
   for(const path of list)if(path.startsWith('css/')){
    for(const m of files[path].matchAll(images))artwork.add(m[1])
   }
   await Promise.all([...artwork].map(async name=>{
    const path='css/'+name
    try{files[path]=await download(base,path,signal,{image:true,quick:true})}
    catch{files[path]=base+path}
   }))
   return {html,files,url:base,time:Date.now()}
  }catch(e){
   if(signal.aborted)throw e
   if(cached)return cached
   throw e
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
