const {test}=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')
const window={}
runInNewContext(readFileSync(join(__dirname,'../js/ceramics.js'),'utf8'),{window})
const {fitted,held,selected,model:{blank,fit,seat,dimensions}}=window.Ceramics

test('legacy cups survive new firings and still respect the kitchen keepsake switch',()=>{
 const cup={glaze:4,fire:2,marks:[{ink:1,d:[12,34]}]}
 const p={cups:[cup],pick:0,home:[],using:{}},s={discover:{pottery:p,keeps:{coffeeCup:false}}}
 assert.equal(held(s),null)
 assert.equal(fitted(s,'mug'),null)
 assert.equal(selected(s),cup)
 s.discover.serving='tea'
 assert.equal(held(s),cup)
 s.discover.keeps.coffeeCup=true
 for(const kind of ['vase','fruit','planter','dripper','dog']){
  const c=blank(kind)
  seat(p,p.home.length,c)
  assert.equal(fitted(s,kind),c)
  assert.equal(fitted(s,'mug'),cup)
 }
 const mug=blank('mug')
 mug.grip={reach:50,bend:.08}
 seat(p,1,mug)
 assert.equal(p.home.length,5)
 assert.equal(p.cups[0],cup)
 assert.equal(fitted(s,'mug'),mug)
})

test('the installed piece follows its shelf slot through a save and replacement',()=>{
 const p={cups:[],pick:-1,home:[],using:{}},s={discover:{pottery:p}}
 const pot=blank('planter')
 pot.holes=[[13,7],[-14,6]]
 pot.marks.push({ink:1,w:4,d:[35,67,80,82]})
 seat(p,0,blank('planter'))
 seat(p,1,pot)
 seat(p,0,blank('dog'))
 assert.equal(fitted(s,'planter'),pot)
 const saved=JSON.parse(JSON.stringify(s))
 assert.deepEqual(fitted(saved,'planter').holes,pot.holes)
 assert.deepEqual(fitted(saved,'planter').marks[0].d,pot.marks[0].d)
 seat(p,1,blank('vase'))
 assert.equal(fitted(s,'planter'),null)
 assert.equal(fitted(s,'dog'),p.home[0])
 assert.equal(fitted(s,'vase'),p.home[1])
})

test('profile limits describe physical fit and never damage the starting forms',()=>{
 for(const [kind,index,radius,hint] of [
  ['vase',1,34,/neck/],['vase',11,40,/foot/],
  ['dripper',11,86,/flare/i],['dripper',5,125,/bulge/],
  ['planter',0,84,/root/],['fruit',0,114,/fruit/],
  ['dog',11,92,/base/],['dog',0,106,/muzzle/]
 ]){
  const c=blank(kind)
  c.form[index]=radius
  assert.match(fit(c),hint)
  assert.equal(fit(blank(kind)),'')
 }
})

test('even a tall vase with a flared lip stays on the raster when viewed from above',()=>{
 for(const kind of ['mug','planter','vase','fruit','dog','dripper']){
  const c=blank(kind)
  for(const angle of [.16,.26,.50,.63]){
   for(const foot of [0,1,2]){
    c.foot=foot
    assert.ok(dimensions(c,angle).rim>=4)
   }
  }
 }
 const vase=blank('vase')
 vase.foot=1
 vase.form=[137,123,109,95,81,67,53,44,58,72,86,100]
 assert.ok(dimensions(vase,.63).rim>=4)
})
