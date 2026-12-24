const test=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')

function visit(name,world){
 const window={},noop=()=>{}
 let rider
 const kit=()=>({begin:noop,common:noop,advance(dt,s,a){rider=a}})
 const clamp=x=>Math.min(1,Math.max(0,x))
 runInNewContext(readFileSync(join(__dirname,'../js/'+name.toLowerCase()+'-scene.js'),'utf8'),
  {window,ClimbPaint:{kit,clamp},...world})
 const scene=window[name+'Scene']
 scene.begin()
 return (a,events=[])=>{
  scene.advance(1/60,{calm:true},a,events)
  return !!rider.pup?.out
 }
}

test('the pup stays aboard until takeoff and catches a climber who ran past on the far bank',()=>{
 const tick=visit('Starhollow',{Starhollow:{stones:Array(8)}})
 const pup={out:1,at:-1,x:1690,from:null}
 const a={mode:'ground',pup,arrived:0,x:870}
 assert.equal(tick(a),false)
 pup.at=0
 assert.equal(tick(a),true)
 pup.at=7
 a.x=1850
 a.arrived=.1
 assert.equal(tick(a),true)
 for(let i=0;i<30;i++)tick(a)
 assert.equal(tick(a),false)
 assert.equal(pup.out,1)
 pup.out=0
 tick(a)
 pup.at=0
 pup.out=1
 a.arrived=0
 assert.equal(tick(a),true)
})

test('a hand passing overhead leaves the stone asleep until the boots land on its brow',()=>{
 const ledges=Array.from({length:10},()=>({l:0,r:10,y:0}))
 ledges[1]={l:960,r:1230,y:6630}
 const sounds=[]
 const tick=visit('Sleepingstones',{Sleepingstones:{ledges,breaths:[],palms:[]},Climb:{encounter(s,x){sounds.push(x)}}})
 const a={x:1100,y:6514,clock:1,old:{}}
 const land=()=>tick(a,[{type:'land',x:a.x,y:a.y}])
 land()
 assert.deepEqual(sounds,[])
 a.y=6629
 land()
 land()
 assert.deepEqual(sounds,[1095])
})
