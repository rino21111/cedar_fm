const test=require('node:test')
const assert=require('node:assert/strict')
const vm=require('node:vm')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const source=readFileSync(join(__dirname,'../js/tableloader.js'),'utf8')
const pages='https://rino21111.github.io/bannerfolk/'
const html='<head><link rel="stylesheet" href="css/style.css"></head><script src="js/core.js?v=10"></script><script src="js/banners.js"></script>'
function setup(respond){
 const requests=[]
 const window={}
 const fetch=async(url,opts)=>{
  assert.equal(opts.credentials,'omit')
  requests.push(url)
  const text=respond(url)
  if(text===undefined)throw Error('unavailable')
  return {ok:true,text:async()=>text}
 }
 vm.runInNewContext(source,{window,fetch,URL,AbortController,TextDecoder,atob,
  navigator:{onLine:true},setTimeout,clearTimeout})
 const loader=window.CedarTableLoader
 const load=(cache,signal=new AbortController().signal)=>loader.prepare(pages,cache,signal,()=>{},false)
 return {load,requests,loader}
}
test('healthy opening uses only Pages and reuses a recent working copy',async()=>{
 const {load,requests}=setup(url=>url.href===pages?html:url.pathname)
 const bundle=await load()
 assert.equal(requests.length,4)
 assert.ok(requests.every(u=>u.href.startsWith(pages)))
 assert.equal(await load(bundle),bundle)
 assert.equal(requests.length,4)
})
test('a missing named script can be recovered by ID without losing execution order',async()=>{
 const sha='a'.repeat(40)
 const {load,loader,requests}=setup(url=>{
  if(url.href===pages||url.pathname.endsWith('/index.html'))return html
  if(url.pathname.endsWith('/banners.js'))return
  if(url.pathname.includes('/git/trees/'))return JSON.stringify({tree:[{path:'bannerfolk/js/banners.js',type:'blob',sha}]})
  if(url.pathname.endsWith('/blobs/'+sha))return JSON.stringify({sha,encoding:'base64',content:Buffer.from('flags ⚑').toString('base64')})
  return url.pathname
 })
 const doc=loader.documentFor(await load(),'test')
 assert.ok(doc.includes('core.js')&&doc.indexOf('flags ⚑')>doc.indexOf('core.js'))
 assert.equal(requests.filter(u=>u.pathname.endsWith('/core.js')).length,1)
})
test('a different recovery manifest gets its own styles and scripts',async()=>{
 const {load}=setup(url=>{
  if(url.href===pages)return html
  if(url.href.startsWith(pages))return url.pathname.endsWith('/banners.js')?undefined:'new'
  return url.pathname.endsWith('/index.html')?html.replace('v=10','v=9'):'old'
 })
 const {files}=await load()
 assert.equal(files['js/core.js?v=9'],'old')
 assert.equal(files['css/style.css'],'old')
 assert.equal(files['js/core.js?v=10'],undefined)
})
test('closing a table cancels loading before any fallback requests',async()=>{
 const {load,requests}=setup(()=>html)
 const controller=new AbortController()
 controller.abort()
 await assert.rejects(load(null,controller.signal),/Cancelled/)
 assert.equal(requests.length,0)
})
