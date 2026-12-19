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
