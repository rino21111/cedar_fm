// node --test tests/ascent.cjs
const test=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const read=room=>readFileSync(join(__dirname,'../js/'+room+'.js'),'utf8')

test('each place on the climb hands him to the first lantern of the next',()=>{
 const way=['lanternwood','weepingstair','sleepingstones','starhollow','windward','crown']
 way.slice(0,-1).forEach((room,i)=>{
  const next=way[i+1],door=read(room).match(new RegExp(`go\\('${next}',(\\d+),(\\d+)`)),first=read(next).match(/camps=\[\[(\d+),(\d+)/)
  assert.deepEqual(door.slice(1,3),first.slice(1,3),room+' to '+next)
 })
})
