const test=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const vm=require('node:vm')

function setup(){
 const g={House:{names:{lodge:'The rec hall'}},SceneRaster:{snap:x=>x},asset:x=>x,
  document:{createElement:()=>({style:{setProperty(){}},append(){},querySelector:()=>({})})}}
 g.window=g
 vm.createContext(g)
 for(const f of ['discover','activities','line'])
  vm.runInContext(readFileSync(join(__dirname,'../js/'+f+'.js'),'utf8'),g,{filename:f+'.js'})
 return g
}
function visit(g,discover){
 const s={room:'lodge',day:4,minute:600,discover:{journal:{activities:{}},...discover}}
 const shown=[]
 let saves=0
 const api={fx(){},save(){saves++},show(title,draw){
  const host={append(el){this.page=el}}
  draw(host);shown.push([title,host.page.innerHTML])
  g.FieldActivities.panel(s,title)
 }}
 const label=()=>{
  let found
  g.Discover.each('items',s,(id,text)=>{if(id==='photoPile')found=text})
  return found
 }
 return {s,shown,label,saves:()=>saves,open:()=>g.Discover.handle('use','photoPile',s,api)}
}

test('one look behind the camp photo gives up the timetable',()=>{
 const {s,shown,label,saves,open}=visit(setup(),{})
 assert.equal(label(),'Turn over the camp photo')
 open()
 assert.equal(s.discover.railTimetable,true)
 assert.equal(saves(),1)
 assert.equal(shown[0][0],'No. 8 timetable')
 assert.match(shown[0][1],/20:10.*20:32/)
 assert.equal(label(),'Read the timetable')
 open()
 assert.equal(saves(),1)
 assert.equal(shown.length,2)
})

test('a half-mended photo in an old save still leads to the timetable',()=>{
 const {s,open}=visit(setup(),{campStrips:[0,1,5,3,4,2]})
 open()
 assert.equal(s.discover.railTimetable,true)
 assert.equal('campStrips' in s.discover,false)
})

test('the retired puzzle leaves the activity list on new and old saves',()=>{
 const g=setup(),{s,open}=visit(g,{railTimetable:true})
 s.discover.journal.activities.photoPuzzle={room:'lodge',day:2,minute:480}
 open()
 assert.deepEqual(Array.from(g.FieldActivities.list(s)),[])
 // Keep the date for any note the player wrote on its page.
 assert.equal(s.discover.journal.activities.photoPuzzle.day,2)
})
