// Same hands, breath and timing on the large case and in the room.
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')

function setup(mode){
 const window={},events=[],takes=[],drops=[]
 const s={room:'music',discover:{windSettings:{sax:{mode}}}}
 const api={react(){},save(){}}
 const ctx={currentTime:0}
 const reed={
  note(...args){events.push(['note',...args])},
  express(...args){events.push(['air',...args])},
  off(){events.push(['off'])},
  destroy(){events.push(['destroy'])}
 }
 const CedarSax={keys:[170,218,266,314,376,424,472,520].map(x=>({x,y:Math.round(147+(x-170)*.215)}))}
 runInNewContext(readFileSync(join(__dirname,'../js/performance.js'),'utf8'),{
  window,CedarSax,RoomArt:{refined:()=>false},Sound:{ctx,musicBus:{}},Spools:{recording:false},
  CedarBeat:{playing:()=>false,running:()=>false},CedarBreath:{create:()=>reed},
  CedarLoops:{onFinish(){},notes:()=>[],status:()=>({}),cancel:k=>drops.push(k),input:(k,d)=>takes.push([k,...d])}
 })
 return {window,open:()=>window.CedarPerformance.open(s,api),room:()=>window.CedarPerformance.room(s,api),events,takes,drops,s,keys:CedarSax.keys}
}

test('a first tenor fits the guitar, and a saved scale keeps its pitches in both views',()=>{
 const a=setup()
 assert.deepEqual(Array.from(a.room().state.notes),['D','E','F♯','A','B','D','E','F♯'])
 const b=setup(1)
 const player=b.room()
 assert.equal(player.state.scale,'D blues')
 player.octave();player.cycle()
 assert.equal(b.open().state.notes.join('/'),'D/E/F/G/A/B♭/C/D')
 assert.equal(b.open().state.high,true)
 assert.equal(setup(-1).room().state.scale,a.room().state.scale)
})

test('a finger can swell, slur and let the pitch fall without another tongue attack',()=>{
 const {room,takes,events}=setup()
 const p=room()
 p.press(23,0)
 p.slide(23,0,.07)
 p.slide(23,0,1.1)
 p.slide(23,1,1.1)
 p.slide(23,1,-2)
 p.release(23)
 assert.deepEqual(takes,[
  ['sax',50,.67,0,1],['sax',50,1,0,0],['sax',52,1,0,2],['sax',52,.28,-2,0],['sax',0]
 ])
 assert.deepEqual(events.filter(e=>e[0]==='note').map(e=>e[3]),[false,true])
 assert.equal(p.state.active,-1)
})

test('both a horizontal swipe and following the angled tenor pearls keep the jaw still',()=>{
 for(const diagonal of [true,false]){
  const {open,keys,takes}=setup()
  const p=open(),e={pointerId:4}
  p.down(keys[0].x,keys[0].y,e)
  for(const x of [194,195,194])p.move(x,keys[0].y,e)
  for(const {x,y} of keys.slice(1))p.move(x,diagonal?y:keys[0].y,e)
  p.up(-30,1000,e);p.release(e.pointerId)
  assert.equal(takes.length,9)
  assert.ok(takes.slice(0,8).every(([,m,f,b])=>m&&f===.67&&b===0))
 }
})

test('only the top finger sings, overlapping keys return to the original bend and release cleanly',()=>{
 const {room,takes}=setup()
 const p=room()
 p.press(1,2);p.press(2,3)
 p.slide(1,5,-1.5)
 assert.equal(p.state.active,3)
 p.release(2)
 assert.equal(p.state.active,5)
 assert.equal(p.state.bend,-.5)
 p.key({key:'ArrowRight'});p.key({key:'ArrowLeft'})
 p.keyup({key:'ArrowLeft'})
 assert.equal(p.state.bend,1)
 p.keyup({key:'ArrowRight'})
 assert.equal(p.state.bend,-.5)
 p.cancel();p.release(1)
 assert.equal(p.state.active,-1)
 assert.equal(takes.filter(x=>x[1]===0).length,1)
})

test('switching views releases the live reed and leaves the loop running',()=>{
 const {room,window,drops,events}=setup()
 const p=room()
 p.key({key:'A'})
 window.RoomMusic={switching:'sax'}
 p.destroy()
 assert.deepEqual(events.slice(-2),[['off'],['destroy']])
 assert.equal(drops.length,0)
 window.RoomMusic.switching=null
 room().destroy()
 assert.deepEqual(drops,['sax'])
})

test('playing the lit pearl during the study takes over in the same tuning and octave',()=>{
 const {room,events}=setup(4)
 const player=room()
 player.octave()
 player.listen()
 assert.equal(player.state.study,true)
 const first=events.find(e=>e[0]==='note')[1]
 assert.equal(first,69)
 player.key({key:'S'})
 assert.equal(player.state.study,false)
 assert.equal(events.filter(e=>e[0]==='note').at(-1)[1],first)
 assert.equal(player.state.scale,'G major')
})
