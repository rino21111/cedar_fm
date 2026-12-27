// A firing owns its own journal page, even when its shelf slot changes.
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const vm=require('node:vm')

function studio(){
 const scope={FieldCollections:{record(){}}}
 scope.window=scope
 vm.createContext(scope)
 for(const file of ['journal','pottery-home','ceramics','potterybook']){
  const path=join(__dirname,'../js',file+'.js')
  vm.runInContext(readFileSync(path,'utf8'),scope,{filename:path})
 }
 const p={pick:-1,cups:[],home:[],using:{}}
 const s={room:'sauna',discover:{pottery:p},day:7,minute:535.6}
 const {blank,seat}=scope.Ceramics.model
 const thrown=(kind='mug')=>Object.assign(blank(kind),{
  thrown:1,h:158,body:1,open:66,depth:140,wall:Array(12).fill(12),
  name:'Small hours',stage:'fired',coatNames:'Ash · Snow',firing:'Cone 6',
  stamp:{mark:'A5x_',rotation:.81,depth:.42,fade:.05},notes:['A bead of glaze at the rim.']
 })
 return {s,p,blank,seat,thrown,scope,...scope.PotteryBook}
}
test('old shelves keep their artwork and do not acquire invented dates',()=>{
 const {s,p,blank,thrown,seat,record,entries}=studio()
 const legacy=blank('mug')
 delete legacy.kind
 legacy.marks=[{ink:1,d:[10,44]}]
 seat(p,0,legacy)
 seat(p,0,blank('vase'))
 const newCup=thrown()
 seat(p,1,newCup)
 record(s,newCup)
 const pages=entries(s)
 assert.equal(pages.length,3)
 assert.equal(pages[0].id,'pot-3')
 assert.equal(pages[0].day,7)
 assert.equal(pages[1].day,undefined)
 assert.equal(pages[2].day,undefined)
 assert.equal(pages[2].piece,legacy)
 assert.equal(pages[2].title,'Celadon cup')
 assert.equal(pages[2].firing,'High fire')
 assert.equal(s.discover.journal.days.length,1)
 const before=JSON.stringify(s)
 entries(s)
 assert.equal(JSON.stringify(s),before)
})
test('only fired work is recorded and the first cup shares its diary entry',()=>{
 const {s,p,thrown,scope,seat,record,entries}=studio()
 const c=thrown()
 for(const stage of ['wet','leather','bisque','glaze']){
  c.stage=stage
  assert.equal(record(s,c),null)
 }
 assert.equal(entries(s).length,0)
 c.stage='fired'
 seat(p,0,c)
 scope.Journal.remember(s,'coffeeCup','My own glaze on my morning cup.')
 const e=record(s,c)
 assert.equal(e.title,'Small hours')
 assert.equal(e.body,'Buff stoneware')
 assert.equal(e.glaze,'Ash · Snow')
 assert.equal(e.minute,535)
 assert.match(e.use,/sips/)
 assert.equal(e.print,undefined)
 assert.equal(e.piece,undefined)
 assert.equal(s.discover.journal.days[0].pot,e.id)
 const copy=JSON.parse(JSON.stringify(s))
 record(copy,copy.discover.pottery.cups[0])
 assert.equal(copy.discover.journal.days.length,1)
 assert.equal(entries(copy).length,1)
})
test('retired pots retain a portrait, their seal, firing notes and links past the diary limit',()=>{
 const {s,p,thrown,scope,seat,record,entries}=studio()
 const c=thrown('dog')
 c.notes.push('The foot stuck to the shelf.')
 seat(p,0,c)
 const e=record(s,c)
 s.discover.journal.notes[e.id]='Leave more clay under the foot.'
 const thumb='data:image/webp;base64,UklGRg=='
 scope.document={createElement:()=>({toDataURL:()=>thumb,getContext(){
  const canvas=this
  return {canvas,drawImage(){},beginPath(){},ellipse(){},fill(){},putImageData(){},
   getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)})}
 }})}
 scope.Ceramics.still=()=>({box:{angle:.26}})
 scope.Ceramics.place=()=>({x:88,footY:93,footRadius:40})
 record(s,c,true)
 const next=thrown()
 next.crack=.9
 next.name='Leaky'
 seat(p,0,next)
 record(s,next)
 assert.equal(p.makers.length,1)
 next.stamp.fade=1
 for(let i=0;i<130;i++)scope.Journal.remember(s,'visit-'+i,'Outside.')
 const copy=JSON.parse(JSON.stringify(s))
 const [pencil,archived]=entries(copy)
 assert.equal(pencil.type,'Pencil cup')
 assert.equal(archived.type,'Water bowl')
 assert.equal(archived.piece,undefined)
 assert.equal(archived.print,thumb)
 assert.equal(archived.notes[1],'The foot stuck to the shelf.')
 assert.equal(c.stamp.rotation,.81)
 assert.equal(archived.stamp.rotation,undefined)
 assert.equal(archived.stamp.depth,.42)
 assert.equal(archived.stamp.fade,.05)
 assert.equal(archived.stamp.mark,c.stamp.mark)
 assert.equal(copy.discover.journal.notes[archived.id],'Leave more clay under the foot.')
 assert.ok(!copy.discover.journal.days.some(d=>d.pot===archived.id))
})
test('a blocked canvas export retains the actual contour without keeping a duplicate clay model',()=>{
 const {s,p,thrown,seat,record,entries}=studio()
 const c=thrown('fruit')
 c.form[0]=139
 c.relief=Array(384).fill(1)
 seat(p,0,c)
 record(s,c)
 record(s,c,true)
 seat(p,0,thrown('dog'))
 const old=entries(s).find(e=>e.id===c.potId)
 assert.equal(old.sketch.form[0],139)
 assert.equal(old.print,undefined)
 assert.equal(old.relief,undefined)
 assert.equal(old.piece,undefined)
})
