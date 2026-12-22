const test=require('node:test')
const assert=require('node:assert/strict')
const {runInNewContext}=require('node:vm')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const noop=()=>{}
const source=readFileSync(join(__dirname,'../js/session.js'),'utf8')

function room(kind){
 let session,take,saves=0
 const game={document:{addEventListener:noop},addEventListener:noop,
  Discover:{add(scene){session=scene}},Journal:{remember:noop},Spools:{recording:false},
  House:{saxStand:noop},Scene:{load:noop},CedarLoops:{leave:noop}}
 game.window=game
 runInNewContext(source,game)
 const s={room:kind==='beat'?'basement':'lodge',day:2,minute:460,p:{},discover:{}}
 const api={playHere(k,move){assert.equal(k,kind);take=move},save(){saves++},close:noop,fx:noop,toast:noop}
 const id='found-'+kind
 assert.ok(session.use(id,s,api))
 const frame=(pose,playing)=>{
  const player={pose,playing}
  session.tick(s,{player},api,.1)
  return player.playing
 }
 const items=()=>{
  const result=[]
  session.items(s,key=>result.push(key))
  return result
 }
 return {s,frame,items,id,session,take,saves:()=>saves}
}

for(const kind of ['beat','sax']){
 test(kind+' travels in hand without leaving another pickup or requiring a second save',()=>{
  const {s,frame,items,id,session,take,saves}=room(kind)
  assert.deepEqual(items(),[id])
  take()
  take()
  assert.equal(saves(),1)
  assert.equal(s.discover.instruments[kind].minute,460)
  assert.deepEqual(items(),[])
  const raised=frame('stand')
  assert.equal(raised.kind,kind)
  assert.ok(raised.pack>0&&raised.pack<1)
  for(let n=0;n<5;n++)assert.equal(frame('walk').portable,true)
  assert.equal(frame('stand').pack,1)
  s.room='music'
  session.enter(s)
  assert.equal(frame('walk'),undefined)
  assert.deepEqual(items(),[id])
 })
 test(kind+' yields to the next interaction and stays put afterwards',()=>{
  const {s,frame,take}=room(kind)
  s.calm=true
  take()
  assert.equal(frame('walk').pack,1)
  assert.equal(frame('reach'),undefined)
  assert.equal(frame('stand'),undefined)
 })
}
test('the handheld 808 yields to the couch pose',()=>{
 const {s,frame,take}=room('beat')
 assert.equal(typeof frame('stand',{kind:'beat'}).box,'function')
 take()
 assert.equal(typeof frame('stand').box,'function')
 s.room='music'
 s.p.seat='music'
 const seated={kind:'beat',machine:noop}
 assert.equal(frame('sit',seated),seated)
 assert.equal(seated.box,undefined)
 assert.equal(frame('stand'),undefined)
})
