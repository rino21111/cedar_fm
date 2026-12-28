// node --test tests/pancakes.cjs
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')
const window={}
runInNewContext(readFileSync(join(__dirname,'../js/pancakes.js'),'utf8'),{window})
const {bite,top,pictured,recipe:{fresh,ready,step,pour,turn,quality,nextSpot,begin,draw,drop,fruitOn}}=window.Pancakes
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
 const ctx={window:{...events},handWords:t=>t,document:{...events,createElement:()=>root},asset:noop,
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

// Lay a zigzag at (232,192), wait, then cover it with a medium ladleful.
function picture(lead){
 const q=bowl({phase:'pan'})
 wait(q,10);q.fat=1
 const line=begin(q)
 for(let i=0;i<=16;i++)draw(q,line,200+i*4,i%8<4?182:202)
 wait(q,lead)
 assert.ok(pour(q,232,192,1))
 wait(q,15)
 return q
}

test('lines laid first show darker, and waiting before the pour decides how dark',()=>{
 const [quick,good,late]=[0,4.5,16].map(lead=>picture(lead).pan[0])
 assert.ok(!pictured(quick))
 assert.ok(pictured(good))
 const contrast=c=>c.marks[0].crust-c.crust[0]
 assert.ok(contrast(quick)<contrast(good)&&contrast(good)<contrast(late))
 assert.ok(good.marks[0].crust<2.2,'a good line is brown')
 assert.ok(late.marks[0].crust>2.6,'a forgotten one is black')
})

test('a drawing leaves the cooking score alone and always leaves batter to cover it',()=>{
 const plain=bowl({phase:'pan'})
 wait(plain,14.5);plain.fat=.93;pour(plain,232,192,1);wait(plain,15)
 const drawn=picture(4.5)
 for(const q of [plain,drawn]){turn(q.pan[0],1);wait(q,8);q.stack=q.pan.splice(0)}
 assert.ok(Math.abs(quality(plain).score-quality(drawn).score)<.35)
 const q=bowl({phase:'pan'})
 for(let n=0;n<60;n++){const line=begin(q);for(let i=0;i<100;i++)draw(q,line,140+i*2,100+n*3)}
 assert.ok(q.left>=.4)
 assert.ok(pour(q,232,192,1))
})

test('a pool keeps the lines it touches as ears, and leaves the far ones in the pan',()=>{
 const q=bowl({phase:'pan'})
 const ear=begin(q),far=begin(q)
 for(let x=232;x<=320;x+=6)draw(q,ear,x,192)
 for(let x=130;x<=150;x+=5)draw(q,far,x,120)
 pour(q,232,192,1)
 const [c]=q.pan
 assert.equal(c.marks.length,1)
 const reach=Math.max(...c.marks[0].p.filter((_,i)=>i%2===0))
 assert.ok(reach>66&&reach<=93,'pokes past the rim, but only a little')
 assert.ok(q.marks.some(m=>m.p[0]===130))
 // Nothing drawn runs over a pancake already on the heat.
 assert.ok(!draw(q,begin(q),232,192))
})

test('fruit goes into wet batter only, sinks when early and changes by the day',()=>{
 const q=bowl({phase:'pan'})
 wait(q,10);pour(q,232,192,1)
 const [c]=q.pan
 assert.ok(drop(c,232,192))
 wait(q,8)
 assert.ok(drop(c,250,192))
 assert.ok(c.fruit[0][2]>c.fruit[1][2])
 for(let i=0;i<20;i++)drop(c,300,300)
 assert.equal(c.fruit.length,9)
 assert.ok(c.fruit.every(([x,y])=>Math.hypot(x,y)<56))
 wait(q,20);c.fruit=[]
 assert.ok(!drop(c,232,192))
 assert.equal(new Set([1,2,3].map(fruitOn)).size,3)
 assert.equal(fruitOn(4),fruitOn(1))
})

test('the dog answers to how a pancake was cooked, and the page is written once whoever finishes',()=>{
 const world={Pancakes:window.Pancakes,Discover:{add(){}}};world.window=world
 runInNewContext(readFileSync(join(__dirname,'../js/breakfast.js'),'utf8'),world)
 const {verdict,waiting,pose}=world.Breakfast
 assert.deepEqual(['sleep','sniff','happy','tilt'].map(pose),['sit','sit','happy','tilt'])
 const plain={dose:1,heat:1,crust:[1,.8],fold:0}
 const lines=[plain,{...plain,crust:[2.3,1]},{...plain,heat:.5},{...plain,dose:2.4},{...plain,fruit:[[0,0,1],[9,9,1],[5,5,1]]},
  {...plain,marks:[{p:[0,0,5,5,9,9,12,12],crust:1.6}]}].map(c=>verdict(c,'blueberry').line)
 assert.equal(new Set(lines).size,lines.length)
 const s={day:4,room:'kitchen',p:{seat:'kitchen'},dog:{room:'kitchen',couch:true},discover:{},pancakes:{...bake(),phase:'served',eaten:0}}
 assert.ok(waiting(s))
 const {stack}=s.pancakes
 assert.equal(top(s.pancakes),stack[2])
 assert.equal(bite(s,true),null)
 assert.equal(top(s.pancakes),stack[1])
 bite(s)
 assert.equal(bite(s,true).shared,2)
 assert.ok(!waiting(s))
 assert.equal(bite(s,true),null)
 assert.equal(top(s.pancakes),null)
})

test('the tasting note names whatever cost the most',()=>{
 const cake=changes=>({heat:1.05,crust:[1,.82],butter:.8,scorch:0,fold:0,set:.7,dose:1,...changes})
 const note=(cook,mix)=>quality(bowl({stack:[cake(cook)],...mix})).note
 // Slightly thick or thin, yet whisked well: the milk is at fault.
 assert.match(note({butter:0},{milk:80}),/splash of milk/)
 assert.match(note({butter:0},{milk:140}),/less milk/)
 assert.match(note({butter:0},{milk:104,whisk:9.5}),/Stop whisking/)
 assert.match(note({butter:0},{whisk:2}),/Flour pockets/)
 // One dark side outweighs a slightly pale one.
 assert.match(note({crust:[1.6,.15]}),/Toasted/)
 assert.match(note({crust:[.4,.9]}),/Pale/)
 assert.match(note({scorch:1},{whisk:2.8}),/Burnt butter/)
 // Dry edges stay about the butter, even after a flip a moment early.
 assert.match(note({butter:0,set:.52,fold:.07,crust:[.8,.7]},{whisk:3.2}),/butter helps/)
 assert.match(note({set:.3,fold:.56}),/first side tore/)
 assert.match(note({fold:.6}),/flick all the way/)
})
