// node --test tests/darkroom.cjs
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')
const window={}
runInNewContext(readFileSync(join(__dirname,'../js/darkroom.js'),'utf8'),{window})
const {blank,bands,render,brush,repaint,readRecipe,timer,printSheet}=window.Darkroom.model
const mask=()=>new Int8Array(768*512)
function sample(time,stock=0,dose=0,value=128){
 const copy=new Uint8ClampedArray(4)
 render([value,value,value,255],copy,[dose],{time,stock},null,0,0,1,1)
 return [...copy]
}

test('The eight second contact setting is neutral. A longer timer darkens paper',()=>{
 const src=[32,84,130,255,255,253,7,255],copy=new Uint8ClampedArray(8)
 render(src,copy,[0,0],blank(),null,0,0,2,1)
 assert.deepEqual([...copy],src)
 assert.deepEqual([timer(-6),timer(0),timer(6)],['2 s','8 s','32 s'])
 for(let t=-6;t<6;t++)assert.ok(sample(t)[0]>sample(t+1)[0])
 const warm=sample(0,1)
 assert.ok(warm[0]>warm[1]&&warm[1]>warm[2])
 assert.ok(Math.abs(sample(0,2)[0]-sample(0,2)[2])<3)
 for(const stock of [0,1,2]){
  // Burning clipped highlights should never invert the tone curve.
  assert.ok(sample(6,stock,-96,255)[0]>=sample(6,stock,-96,220)[0])
 }
})

test('Each test strip contains the current exposure and matches the five possible prints',()=>{
 const film=new Uint8ClampedArray(768*4).fill(143),copy=film.slice(),density=mask()
 for(let t=-6;t<=6;t++){
  const strip=bands(t)
  assert.equal(strip.length,5)
  assert.ok(strip.includes(t))
  assert.ok(strip.every((n,i)=>n>=-6&&n<=6&&(!i||n>strip[i-1])))
  render(film,copy,density,{stock:1,time:t},strip,0,0,768,1)
  strip.forEach((n,i)=>{
   const j=Math.floor((i+.5)*768/5)*4
   assert.deepEqual([...copy.slice(j,j+4)],sample(n,1,0,143))
  })
 }
 assert.ok(film.every(n=>n===143))
})

test('A single sweep has the same exposure at different pointer rates. Separate passes build it up',()=>{
 const path=[80,4,112,644,112],slow=[80]
 for(let x=4;x<=644;x+=4)slow.push(x,112)
 const quick=mask(),many=mask(),base=mask()
 brush(quick,base,...path)
 repaint(many,[slow])
 assert.deepEqual(many,quick)
 const mid=112*768+240
 assert.ok(quick[mid]>quick[mid+50*768]&&quick[mid+50*768]>0)
 const first=quick[mid]
 repaint(many,[path,path])
 assert.equal(many[mid],2*first)
 repaint(many,[path,[-80,...path.slice(1)]])
 assert.deepEqual(many,base)
 repaint(many,[...Array(10).fill([-34,767,511])])
 assert.equal(many.at(-1),-96)
 assert.equal(many[0],0)
})

test('Opening a saved sheet reproduces the brushwork. Bad or oversized recipes fall back safely',()=>{
 const recipe={stock:2,time:-3,strokes:[[34,4,112,34,33],[-144,88,97]]}
 const read=readRecipe(JSON.stringify(recipe))
 assert.deepEqual(structuredClone(read),recipe)
 for(const invalid of [null,'garbage',' '.repeat(18001),...[
  {time:7},{stock:3},{strokes:Array(97).fill([80,0,0])},
  {strokes:[[34,0,512]]},{strokes:[[34,1]]},{strokes:[[34,-1,1]]},
  {strokes:[[-34,768,23]]},{strokes:[[142,120,300]]}
 ].map(v=>JSON.stringify({...recipe,...v}))]){
  assert.equal(readRecipe(invalid),undefined)
 }
})

test('A rejected print preserves the negative, working notes, last sheet and edition. Reprinting uses the same id',()=>{
 const frame={id:'1',edition:'Warm tone',fixed:true},recipe={...blank(),stock:2}
 const files={'1':'negative','1.paper':'old','1.work':'draft','1.settings':'previous'}
 const lab={erase:key=>delete files[key],stash:()=>false}
 const original={...files}
 for(const encode of [()=>{throw Error('canvas')},()=>'data:,',()=>'data:image/jpeg;base64,AAA']){
  assert.ok(printSheet(lab,frame,recipe,encode))
  assert.deepEqual(files,original)
  assert.equal(frame.edition,'Warm tone')
 }
 lab.stash=(key,value)=>{files[key]=value;return true}
 assert.equal(printSheet(lab,frame,recipe,()=>'data:image/jpeg;base64,AAA'),undefined)
 assert.equal(frame.edition,'Silver')
 assert.deepEqual(files,{'1':'negative','1.paper':'data:image/jpeg;base64,AAA','1.settings':JSON.stringify(recipe)})
 printSheet(lab,frame,blank())
 assert.deepEqual(files,{'1':'negative'})
 assert.deepEqual(frame,{id:'1',fixed:true})
})

test('long printing sessions retain every density value and can be worked on again',()=>{
 const {recipe}=window.Darkroom.model
 const sheet={...blank(),time:3,stock:1,strokes:Array(98).fill([34,100,100])}
 const original=mask(),copy=mask()
 repaint(original,sheet.strokes)
 original.set([-96,0,0,72,96],1000)
 original[original.length-1]=-90
 const saved=readRecipe(recipe(sheet,original))
 assert.ok(saved.layer)
 assert.equal(saved.stock,1)
 assert.equal(saved.time,3)
 repaint(copy,saved.strokes,saved.layer)
 assert.deepEqual(copy,original)
 const stroke=[-34,300,280]
 const next={...saved,strokes:[stroke]}
 repaint(copy,next.strokes,next.layer)
 brush(original,original.slice(),-34,300,280,300,280)
 const again=readRecipe(recipe(next,copy))
 copy.fill(0)
 repaint(copy,again.strokes,again.layer)
 assert.deepEqual(copy,original)
 for(const layer of [saved.layer.slice(1),saved.layer+'a','',false]){
  assert.equal(readRecipe(JSON.stringify({...saved,layer})),undefined)
 }
})
