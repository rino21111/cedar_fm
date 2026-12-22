// node --test tests/pancakes.cjs
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')
const window={}
runInNewContext(readFileSync(join(__dirname,'../js/pancakes.js'),'utf8'),{window})
const {bite,recipe:{fresh,ready,step,pour,turn,quality,nextSpot}}=window.Pancakes
const bowl=changes=>({...fresh(),flour:90,milk:110,egg:true,whisk:4.5,...changes})
function wait(q,seconds,fps=60){
 for(let i=0;i<fps*seconds;i++)step(q,1/fps)
}
function bake(changes={},first=15,second=8,fps=60){
 const q=bowl({phase:'pan',...changes})
 wait(q,10,fps)
 q.fat=1
 for(let i=0;i<3;i++)assert.ok(pour(q,...nextSpot(q),1))
 wait(q,first,fps)
 for(const c of q.pan)turn(c,1)
 wait(q,second,fps)
 q.stack=q.pan.splice(0)
 return q
}

test('a workable batter needs all three ingredients and mixing',()=>{
 for(const key of ['flour','milk','egg','whisk'])assert.ok(!ready(bowl({[key]:0})))
 assert.ok(ready(bowl()))
})

test('a batch fits the skillet without overlapping or overspending the ladle',()=>{
 const q=bowl()
 for(let i=0;i<3;i++)assert.ok(pour(q,...nextSpot(q),1))
 const left=q.left
 assert.ok(!pour(q,...nextSpot(q),1))
 assert.equal(q.left,left)
 for(const a of q.pan){
  assert.ok(Math.hypot(a.x-232,a.y-192)+a.r<=147.001)
  for(const b of q.pan)if(a!==b)assert.ok(Math.hypot(a.x-b.x,a.y-b.y)>=a.r+b.r)
 }
})

test('preheating carries over and pouring cools the skillet',()=>{
 const q=bowl()
 wait(q,12)
 const hot=q.temp
 pour(q,...nextSpot(q),1)
 assert.ok(q.temp<hot)
 q.heat=0
 wait(q,1)
 assert.ok(q.temp>100)
 wait(q,60)
 assert.ok(q.temp<25)
})

test('toast, crumb and batter reflect cooking technique, independent of fps',()=>{
 const good=quality(bake()).score
 assert.ok(good>=9)
 assert.ok(Math.abs(quality(bake({},15,8,20)).score-good)<.3)
 assert.ok(quality(bake({},3,1)).score<4)
 assert.ok(quality(bake({heat:9})).score<5)
 assert.ok(quality(bake({whisk:16})).score<good-1)
 assert.ok(quality(bake({milk:65})).score<good-1)
})

test('bites survive a reload, finish exactly once and keep the best score',()=>{
 const served=q=>({...q,phase:'served',eaten:0})
 const s={day:4,pancakes:served(bake()),discover:{}}
 assert.equal(bite(s),null)
 s.pancakes=JSON.parse(JSON.stringify(s.pancakes))
 assert.equal(bite(s),null)
 const best=bite(s)
 assert.equal(best.day,4)
 assert.equal(s.discover.bestPancakes,best)
 assert.equal(bite(s),null)
 s.pancakes=served(bake({},3,1))
 bite(s);bite(s)
 assert.equal(bite(s),s.discover.lastPancakes)
 assert.equal(s.discover.bestPancakes,best)
})

test('a tap plates the cake intact, while a swipe, reversal or canceled lift leaves it on the skillet',()=>{
 const noop=()=>{}
 const events={addEventListener:noop,removeEventListener:noop}
 const nodes={}
 const root={...events,style:{setProperty:noop},dataset:{},
  querySelector:k=>nodes[k]??={getContext:noop,setAttribute:noop,focus:noop,setPointerCapture:noop,
   getBoundingClientRect:()=>({x:0,y:0,width:480,height:400})}}
 const ctx={window:{...events},document:{...events,createElement:()=>root},asset:noop,
  requestAnimationFrame:noop,cancelAnimationFrame:noop,Pantry:{has:()=>false}}
 runInNewContext(readFileSync(join(__dirname,'../js/pancakes.js'),'utf8'),ctx)
 const q=bake()
 q.pan=q.stack.splice(0)
 const [c]=q.pan
 const tool=ctx.window.Pancakes.open({appendChild:noop},{pancakes:q},{fx:noop,save:noop})
 const pointer=(type,dx=0)=>nodes['.v60-board']['onpointer'+type]({
  type:'pointer'+type,button:0,pointerId:4,clientX:c.x+dx,clientY:c.y,preventDefault:noop})
 pointer('down');pointer('up',32)
 pointer('down');pointer('move',36);pointer('up')
 pointer('down');pointer('cancel')
 assert.equal(q.pan.length,3)
 assert.equal(q.stack.length,0)
 pointer('down');pointer('up',2)
 assert.equal(q.pan.length,2)
 assert.equal(q.stack[0],c)
 tool.destroy()
})
