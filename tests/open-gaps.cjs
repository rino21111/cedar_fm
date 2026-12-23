// node --test tests/open-gaps.cjs
const test=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')

const window={}
runInNewContext(readFileSync(join(__dirname,'../js/raster.js'),'utf8'),{window,document:{}})
const {air,sweep}=window.SceneRaster

test('sky, haze and cloud count as open air; bark, needles and leaves do not',()=>{
 for(const c of [[20,110,235],[70,140,215],[250,240,238]])assert.ok(air(...c)>.8,c.join())
 for(const c of [[230,215,185],[96,60,40],[24,60,52],[225,220,50],[70,75,95]])assert.equal(air(...c),0,c.join())
})

test('loose crumbs of the old view go, while a branch and its soft edge stay',()=>{
 const width=12,height=8,data=new Uint8ClampedArray(width*height*4)
 const alpha=(x,y,a)=>{if(a!=null)data[4*(y*width+x)+3]=a;return data[4*(y*width+x)+3]}
 for(let x=0;x<5;x++)alpha(x,2,255) // joined to the left edge
 alpha(5,2,40)                      // antialiased tip
 alpha(8,4,255);alpha(9,5,255)      // two stray pixels
 alpha(8,1,40)                      // faint speck
 alpha(6,6,255)                     // outside the cleared region
 sweep({width,height,data},4,(x,y)=>y<6)
 assert.deepEqual([alpha(0,2),alpha(4,2),alpha(5,2)],[255,255,40])
 assert.deepEqual([alpha(8,4),alpha(9,5),alpha(8,1)],[0,0,0])
 assert.equal(alpha(6,6),255)
})
