const test=require('node:test')
const assert=require('node:assert/strict')
const {runInNewContext}=require('node:vm')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const window={}
runInNewContext(readFileSync(join(__dirname,'../js/raster.js'),'utf8'),{
 window,asset:name=>'assets/'+name,setTimeout,clearTimeout
})
const {loadImage}=window.SceneRaster

test('a loaded sprite can be used without a separate image decoding promise',async()=>{
 const img={naturalWidth:1280,decode(){throw Error('Decode unavailable')}}
 const loading=loadImage(img,'cedar.png')
 img.onload()
 assert.equal(await loading,img)
})

test('a failed image gets a fresh URL and one retry',async()=>{
 const img={naturalWidth:0}
 const loading=loadImage(img,'bed.png')
 img.onerror()
 assert.match(img.src,/^assets\/bed\.png\?retry=/)
 img.naturalWidth=1280
 img.onload()
 assert.equal(await loading,img)
})

test('a permanent failure identifies the file and stops retrying',async()=>{
 const img={}
 const loading=loadImage(img,'pup-home.png')
 img.onerror()
 img.onerror()
 await assert.rejects(loading,/pup-home\.png/)
 assert.equal(img.onerror,null)
})

function resume(saved,returning=true){
 const game=readFileSync(join(__dirname,'../js/game.js'),'utf8')
 const init=game.slice(game.indexOf('const query='),game.indexOf('const roomWidth='))
 const CedarStart={returning,fail(message){this.failed=message}}
 const writes=[]
 const state=runInNewContext(init+'\ns',{
  URLSearchParams,location:{search:''},window:{},BedroomStyle:{labels:{original:'Original',refined:'Refined'}},
  CedarStart,names:{saddle:'High saddle',icefall:'Glasswater Grotto'},House:{beachChair:{x:0,y:0},homecoming:{p:{x:284,y:281},dog:{x:322,y:326}}},
  matchMedia:()=>({matches:false}),localStorage:{
   getItem:k=>saved[k],setItem:(...a)=>writes.push(a)
  }
 })
 assert.equal(writes.length,0,'never commit a location before rendering it')
 return {state,error:CedarStart.failed}
}

test('returning home is opt-in and keeps the visit, controls and discoveries from the usable save',()=>{
 const source={room:'icefall',minute:568,day:7,p:{x:682,y:407},dog:{room:'icefall',x:656,y:409},
  discover:{visits:['saddle','icefall'],binoculars:true,iceStop:{on:3,t:89}},
  keys:{use:'q'},skipBest:12}
 const saved={'cedarFM.house.1':'{','cedarFM.house.1.prev':JSON.stringify(source)}
 assert.equal(resume(saved,false).state.room,'icefall')
 const {state,error}=resume(saved)
 assert.equal(error,undefined)
 assert.equal(state.room,'bed')
 assert.equal(state.dog.room,'bed')
 assert.equal(state.p.seat,null)
 assert.equal(state.minute,568)
 assert.equal(state.day,7)
 assert.equal(state.keys.use,'q')
 assert.equal(state.skipBest,12)
 assert.deepEqual(JSON.parse(JSON.stringify(state.discover.visits)),source.discover.visits)
 assert.equal(state.discover.iceStop.on,3)
 assert.ok(state.discover.binoculars)
})

test('a recovery link opened in a different profile cannot start a replacement game',()=>{
 assert.match(resume({}).error,/No saved game/)
 assert.equal(resume({},false).error,undefined)
})
