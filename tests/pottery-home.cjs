// A household fitting follows the clay and the shelf slot across saves.
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const vm=require('node:vm')
const game={}
game.window=game
vm.createContext(game)
for(const script of ['pottery-home','ceramics','brewstation']){
 const path=join(__dirname,'../js',script+'.js')
 vm.runInContext(readFileSync(path,'utf8'),game,{filename:path})
}
const {Ceramics,PotteryHome:home,BrewStation}=game
const {seat,blank}=Ceramics.model
const start=()=>({elapsed:10,day:1,minute:680,discover:{pottery:{pick:-1,cups:[],using:{},home:[]}}})
const reload=s=>JSON.parse(JSON.stringify(s))
function pot(kind,options={}){
 const piece=blank(kind)
 return Object.assign(piece,{stage:'fired',thrown:1,h:130,depth:110,open:piece.form[0]-12,
  wall:Array(12).fill(12),rim:Array(32).fill(0),lined:1,crack:0},options)
}
test('a cracked or pierced cup earns a place at the desk without taking a drinkable cup off the rack',()=>{
 const s=start(),p=s.discover.pottery
 const old=blank('mug')
 seat(p,0,old)
 const crack=pot('mug',{crack:.67})
 seat(p,0,crack)
 assert.equal(Ceramics.fitted(s,'pencil'),crack)
 assert.equal(Ceramics.fitted(s,'mug'),old)
 assert.equal(home.at(s,'mug'),null)
 assert.equal(home.slot(pot('mug',{pierced:true})),'pencil')
 assert.equal(home.slot(pot('mug',{crack:.24})),'mug')
 assert.equal(home.slot(pot('dripper',{stage:'wet'})),'dripper')
 assert.equal(home.slot(pot('dripper')),'pencil')
 seat(p,0,pot('fruit'))
 assert.equal(Ceramics.fitted(reload(s),'pencil'),null)
})
test('a low lip loses capacity and a shallow cup stops steaming sooner',()=>{
 const shallow=pot('mug',{depth:42,h:55}),deep=pot('mug',{depth:135,h:149})
 const cup=home.profile(deep),small=home.profile(shallow)
 assert.ok(cup.sips>small.sips)
 assert.ok(cup.warm>small.warm)
 assert.ok(home.profile({...deep,rim:[-24]}).sips<cup.sips)
 const s=start()
 seat(s.discover.pottery,0,shallow)
 home.pour(s);s.sips=1
 assert.equal(home.drink(s).remaining,small.sips-1)
 assert.equal(home.drink(s).hot,true)
 const back=reload(s)
 back.elapsed+=small.warm+1
 assert.equal(home.drink(back).hot,false)
 back.discover.keeps={coffeeCup:false}
 assert.equal(home.drink(back),null)
 back.discover.serving={name:'tea'}
 home.pour(back)
 assert.equal(home.drink(back).hot,true)
})
test('the position of the pierced outlet and the size of the cone change drawdown',()=>{
 const centered=pot('dripper',{holes:[[0,0]]})
 const offset=pot('dripper',{holes:[[17,16]]})
 const narrow=pot('dripper',{pierced:true,breach:[13,11],h:80,depth:60,open:85})
 assert.equal(home.slot(narrow),'dripper')
 assert.ok(home.profile(centered).flow>home.profile(offset).flow)
 assert.ok(home.profile(centered).bed>home.profile(narrow).bed)
 assert.ok(home.profile(narrow).flow>0)
})
test('a handmade planter remains fitted to the kitchen basil across saves',()=>{
 const s=start()
 seat(s.discover.pottery,0,pot('planter',{holes:[[12,6],[0,-15]]}))
 const back=reload(s)
 assert.equal(Ceramics.fitted(back,'planter'),back.discover.pottery.home[0])
 assert.match(home.at(back,'planter').note,/basil/)
 assert.equal(back.discover.garden,undefined)
})
test('a narrow vase holds fewer stems and a stable dog bowl retains more water',()=>{
 assert.equal(home.profile(pot('vase',{open:18})).stems,1)
 assert.ok(home.profile(pot('vase',{open:48})).stems>1)
 assert.equal(home.profile(pot('vase',{pierced:true})).dry,true)
 const narrow=home.profile(pot('dog',{footR:40})),broad=home.profile(pot('dog',{footR:131}))
 assert.ok(narrow.spill>broad.spill)
 assert.ok(narrow.laps<broad.laps)
 assert.equal(home.profile(pot('dog',{crack:.58})).leak,true)
})
test('fruit follows the volume of the fitted bowl without restocking on reload or replacement',()=>{
 const s=start(),p=s.discover.pottery
 seat(p,0,pot('fruit',{open:73}))
 assert.equal(BrewStation.apples(s),1)
 s.discover.fruitDish={day:1,count:0}
 seat(p,1,pot('fruit',{open:137}))
 assert.equal(BrewStation.apples(reload(s)),0)
 s.day++
 assert.ok(BrewStation.apples(s)>1)
 seat(p,1,blank('fruit'))
 assert.equal(BrewStation.apples(s),3)
})
test('a drink keeps its original shape, glaze and capacity while choosing the next cup',()=>{
 const s=start(),p=s.discover.pottery
 seat(p,0,pot('mug',{depth:45,glaze:1}))
 s.cup='hand'
 home.pour(s)
 const level=home.drink(s).remaining
 seat(p,1,pot('mug',{depth:135,glaze:3}))
 s.cup='deck'
 const saved=reload(s)
 assert.equal(Ceramics.selected(saved).glaze,3)
 assert.equal(Ceramics.held(saved).glaze,1)
 assert.equal(home.drink(saved).remaining,level)
 assert.equal(Ceramics.inUse(saved,0),true)
 assert.equal(Ceramics.inUse(saved,1),false)
 saved.cup=null
 assert.equal(Ceramics.inUse(saved,0),false)
 saved.cup='hand'
 home.pour(saved)
 assert.equal(Ceramics.held(saved).glaze,3)
})
test('the kettle does not replace a drink and restores stored coffee from old saves',()=>{
 game.Blends={assets:[]}
 game.House={names:{deck:'Deck'}}
 vm.runInContext(readFileSync(join(__dirname,'../js/tealife.js'),'utf8'),game)
 const s=start(),api={toast:()=>{},fx:()=>{},hold:()=>{}}
 s.room='sauna';s.p={dir:'up'}
 assert.equal(game.TeaLife.canBrew(s,api),true)
 game.TeaLife.served(s,api,{name:'Meadow'})
 assert.equal(s.p.dir,'left')
 assert.equal(game.TeaLife.canBrew(s,api),false)
 s.cup='deck'
 assert.equal(game.TeaLife.canBrew(s,api),false)
 s.discover.savedMug={place:'deck',sips:2,filled:8}
 s.cup=null
 game.TeaLife.finished(s)
 assert.equal(s.cup,'deck')
 assert.equal(s.sips,2)
 assert.equal(s.cupFilled,8)
 assert.equal(s.discover.savedMug,undefined)
})
