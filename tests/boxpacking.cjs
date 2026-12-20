const test=require('node:test')
const assert=require('node:assert/strict')
const {runInNewContext}=require('node:vm')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')

const host={}
runInNewContext(readFileSync(join(__dirname,'../js/boxpacking.js'),'utf8'),{window:host})
const {read,preview,save}=host.BoxPacking
const copy=v=>JSON.parse(JSON.stringify(v))
const game=(id,w,h)=>({id,w,h})
const pos=(id,cell,x,y,turned=false)=>({id,cell,x,y,turned})
const start=[game('bannerfolk',3,10)]

test('an existing house starts with one upright box, leaving the guest save intact',()=>{
 const old={bannerfolk:{won:true,pieces:[[.25,.6,2]]},tableSlot:'test'}
 const s={discover:copy(old)}
 const layout=read(s,start,6)
 assert.deepEqual(copy(layout),[pos('bannerfolk',0,0,2)])
 assert.deepEqual(s.discover,old)
 const flat=preview(layout,start,6,'bannerfolk',5,8,true)
 assert.deepEqual(copy(flat),[pos('bannerfolk',5,2,9,true)])
 save(s,flat)
 flat[0].x=0
 assert.deepEqual(s.discover.bannerfolk,old.bannerfolk)
 assert.equal(s.discover.tableSlot,old.tableSlot)
 assert.deepEqual(copy(read(copy(s),start,6)),[pos('bannerfolk',5,2,9,true)])
})

test('dragging snaps to the nearest legal column and an invalid drop changes nothing',()=>{
 const games=[game('wall',4,12),game('small',3,6),game('full',12,12)]
 const layout=[pos('wall',0,4,0),pos('small',1,0,6),pos('full',2,0,0)]
 const before=copy(layout)
 const drag=(cell,x)=>preview(layout,games,3,'small',cell,x,false)
 assert.equal(drag(0,3)[1].x,1)
 assert.equal(drag(0,5)[1].x,8)
 assert.equal(drag(0,8.8)[1].x,9)
 assert.equal(drag(0,-7)[1].x,0)
 assert.equal(drag(2,1),null)
 assert.equal(drag(3,1),null)
 assert.equal(drag(0,NaN),null)
 assert.equal(preview(layout,games,3,'unknown',0,0,false),null)
 assert.deepEqual(layout,before)
})

test('lifting a box settles the stack without moving its neighbours sideways',()=>{
 const games=[game('lid',6,3),game('tray',7,3),game('base',8,4),game('book',3,12)]
 const layout=[pos('lid',0,1,2),pos('tray',0,0,5),pos('base',0,0,8),pos('book',0,9,0)]
 const moved=preview(layout,games,2,'base',1,7,true)
 assert.deepEqual(copy(moved),[pos('lid',0,1,6),pos('tray',0,0,9),pos('base',1,7,4,true),layout[3]])
 const s={}
 save(s,moved)
 assert.deepEqual(read(copy(s),games,2),moved)
})

test('a wide lid can span equal stacks but cannot teeter on a single corner',()=>{
 const games=[game('left',4,3),game('right',4,3),game('wide',12,2)]
 const base=[pos('left',0,0,9),pos('right',0,8,9),pos('wide',1,0,10)]
 const span=preview(base,games,2,'wide',0,0,false)
 assert.equal(span[2].y,7)
 assert.equal(preview(span,games,2,'left',1,0,false),null)
 const apart=preview(base,games,2,'left',1,0,false)
 assert.equal(preview(apart,games,2,'wide',0,0,false),null)
})

test('a new discovery can wait in hand until placed, including after a save',()=>{
 const games=[...start,{...game('new',4,7),waiting:true}]
 const s={}
 const first=read(s,games,2)
 assert.equal(first[1].cell,-1)
 const placed=preview(first,games,2,'new',0,5,true)
 save(s,placed)
 assert.deepEqual(read(copy(s),games,2),placed)
 const hand=preview(placed,games,2,'new',-1,0,true)
 assert.deepEqual(copy(hand[1]),pos('new',-1,0,0,true))
 save(s,hand)
 assert.deepEqual(read(copy(s),games,2),hand)
})

test('stale, malformed and duplicate rows cannot hide an owned box or move a valid one',()=>{
 const games=[game('slim',10,4),game('large',8,12),game('spare',3,5)]
 const rows=[null,pos('unknown',0,0,0),pos('slim',23,-2,1),pos('large',0,0,0),
  pos('large',0,1,0),{id:'spare',cell:0,x:'4'}]
 const s={discover:{gameShelf:rows}}
 const layout=read(s,games,1)
 assert.deepEqual(copy(layout),[pos('slim',0,8,2,true),pos('large',0,0,0),pos('spare',-1,0,0)])
 assert.deepEqual(copy(read({discover:{gameShelf:{}}},start,2)),[pos('bannerfolk',0,0,2)])
})
