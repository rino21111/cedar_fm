const test=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')
const {visit}=require('./support/pitch.cjs')

function wildlife(id){
 const {W,a,s}=visit(id)
 const load=name=>runInNewContext(readFileSync(join(__dirname,'../js/'+name+'.js'),'utf8'),w)
 const w={window:{},Climb:{at:(p,x)=>W.surface(x,p.path[0][1]-50,p.path[0][1]+50)}}
 load('climber-pup');load('mountain-birds')
 const birds=w.window.MountainBirds.flock(id,W),dog=w.window.ClimberPup
 w.window[id[0].toUpperCase()+id.slice(1)+'Scene']=birds
 dog.begin()
 function tick(){
  birds.advance(1/60,s,a,[])
  return dog.advance(1/60,s,a)
 }
 return {W,a,tick,birds}
}

test('the dog notices swifts after topping out of the last chimney, even at rest',()=>{
 const {W,a,tick,birds}=wildlife('starhollow')
 const ledge=W.paths.find(p=>p.name==='wing')
 a.x=520;a.y=W.surface(a.x,ledge.path[0][1]-50,ledge.path[0][1]+50)
 for(let j=0;j<60;j++)tick()
 assert.equal(birds.interest,null)
 a.on=ledge
 let following=false
 for(let j=0;j<225;j++)if(tick().watch>.5)following=true
 assert.ok(following)
 assert.equal(birds.interest,null)
})

test('the pair of sandpipers flush once on the crossing, never during a rescue',()=>{
 const {a,tick,birds}=wildlife('sleepingstones')
 a.x=503;a.y=4019;a.mode='tug'
 for(let j=0;j<120;j++)tick()
 assert.equal(birds.interest,null)
 a.mode='ground'
 tick()
 const bird=birds.interest,x=bird.x,y=bird.y
 for(let j=0;j<30;j++)tick()
 assert.ok(bird.y<y&&bird.x>x)
 for(let j=0;j<350;j++)tick()
 assert.equal(birds.interest,null)
 a.mode='tug';tick();a.mode='ground';tick()
 assert.equal(birds.interest,null)
})
