const test=require('node:test')
const assert=require('node:assert/strict')
const {runInNewContext}=require('node:vm')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const world={};world.window=world
runInNewContext(readFileSync(join(__dirname,'../js/evenpixels.js'),'utf8'),world)
const {factor,span}=world.EvenPixels

test('only uneven enlargements take the extra step',()=>{
 for(const scale of [NaN,0,.54,1,2,2.001,3,3.5])assert.equal(factor(scale),0)
 assert.equal(factor(1.125),2)
 assert.equal(factor(1.5),2)
 assert.equal(factor(2.25),3)
})

test('every pan position fills the window from the matching source column',()=>{
 for(const [scale,width,total] of [[1.125,1440,1280],[1.5,1920,2560],[2.25,2880,1920],[1.6,390,1280]]){
  const end=total*scale-width
  for(let i=0;i<=40;i++){
   const scroll=end*i/40,{x,w,shift}=span(scroll,scale,width,total)
   assert.ok(x>=0&&x+w<=total)
   assert.ok(shift<=1e-6&&shift>-scale-1e-6)
   assert.ok(Math.abs(x*scale-shift-scroll)<1e-6)
   assert.ok(shift+w*scale>=width-1e-6)
  }
 }
})
