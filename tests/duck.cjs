const test=require('node:test')
const assert=require('node:assert/strict')
const vm=require('node:vm')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')

function room(){
 const world={Discover:{rooms:{},each(){}}}
 world.window=world
 vm.runInNewContext(readFileSync(join(__dirname,'../js/home.js'),'utf8'),world)
 return world.House
}

test('the passage behind the dresser stays open but a throw cannot land on the mirror',()=>{
 const h=room()
 for(const x of [650,684,705,742]){
  assert(h.coords('bed',x,319))
  const spot=h.toySpot('bed',x,319)
  assert(spot.y<281||spot.x<644||spot.x>751)
  assert(h.route('bed',{x:385,y:330},spot).length)
 }
 const initial=h.toySpot('bed',492,354)
 assert.equal(initial.x,492)
 assert.equal(initial.y,354)
})

test('returned ducks clear people, paws and visible furniture even in corners',()=>{
 const h=room()
 for(const [r,x,y,u,v] of [
  ['bed',73,359,118,359],['bed',706,318,660,313],['kitchen',73,274,118,274],
  ['music',73,274,98,293],['deck',120,315,170,315],['lake',470,410,515,410]
 ]){
  const p={x,y},dog={x:u,y:v}
  const toy=h.toySpot(r,(x+u)/2,Math.max(y,v)+28,p,dog)
  assert(h.toyClear(r,toy.x,toy.y),r)
  assert(Math.abs(toy.x-x)>45||toy.y>y+23,r)
  assert(Math.abs(toy.x-u)>45||toy.y>v+23||toy.y<v-55,r)
  assert(!h.pickupAt(r,toy.x,toy.y-10),r)
  assert(h.route(r,p,toy).length,r)
 }
})

test('bringing the saxophone home clears the new stand footprint',()=>{
 const h=room()
 assert(h.toyClear('music',363,432))
 h.saxStand(true)
 assert(!h.toyClear('music',363,432))
 const spot=h.toySpot('music',363,432)
 assert(h.toyClear('music',spot.x,spot.y))
})

test('the bowl has its own place clear of the doors, the toy and both snack positions',()=>{
 const h=room()
 const props=h.items({room:'kitchen',p:{x:112,y:310},open:{kitchen:true},duck:{},dog:{},lamps:{},discover:{}})
 const get=id=>props.find(o=>o.id===id)
 const {x,y,drink}=h.bowl
 const dish=get('bowl')
 assert(x>get('out').l+get('out').w&&x<get('fridge').l)
 assert(x>dish.l&&y>dish.t&&x<dish.l+dish.w&&y<dish.t+dish.h)
 assert(!h.coords('kitchen',x,y+10))
 assert(!h.toyClear('kitchen',x+20,y+21))
 assert(h.coords('kitchen',262,281))
 const route=[get('out'),dish,get('freezer'),get('fridge'),drink]
 for(const [i,pt] of route.entries()){
  assert(h.coords('kitchen',pt.x,pt.y))
  if(i)assert(h.route('kitchen',route[i-1],pt).length)
 }
})

test('teleporting home leaves the dog on the floor, able to follow',()=>{
 const h=room(),{p,dog}=h.homecoming
 for(const o of [p,dog])assert(h.coords('bed',o.x,o.y))
 assert(h.dist(p,dog)>45)
 assert(h.route('bed',dog,{x:535,y:281}).length)
})

test('a walker caught inside furniture steps out onto the floor and carries on',()=>{
 const h=room()
 for(const [r,x,y,u,v] of [['bed',210,314,535,281],['bed',850,400,400,330],['kitchen',750,420,400,300],['music',780,400,400,300]]){
  assert(!h.coords(r,x,y),r)
  const path=h.route(r,{x,y},{x:u,y:v})
  assert(path.length>0,r)
  assert(path.every(q=>h.coords(r,q.x,q.y)),r)
  assert(h.dist(path.at(-1),{x:u,y:v})<12,r)
 }
})
