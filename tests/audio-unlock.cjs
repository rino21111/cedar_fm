// On iOS a finger going down cannot start sound. Only lifting it can.
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {runInNewContext}=require('node:vm')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const read=file=>readFileSync(join(__dirname,'../js',file),'utf8')

function game(allowed){
 const source=read('game.js'),from=source.indexOf('function unlock(){'),to=source.indexOf('function stopAlarm(){')
 assert.ok(from>0&&to>from)
 const heard={},alarms=[],Sound={ctx:null,starts:0,start(){
  this.starts++;this.ctx??={state:'suspended'}
  if(allowed.includes(now))this.ctx.state='running'
 }}
 let now=''
 runInNewContext('let ready=true,opened=false,alarmPlaying=false;'+source.slice(from,to),{
  Sound,s:{alarm:true,discover:{}},updateMix(){},sound:name=>alarms.push(name),
  document:{addEventListener(type,fn,options){assert.equal(options.capture,true);heard[type]=fn}}
 })
 return {Sound,alarms,fire(type){now=type;heard[type]?.()}}
}
const tap=['pointerdown','pointerup','touchend','click']

test('The first tap starts sound when only a lifted finger is allowed to',()=>{
 for(const allowed of [['touchend'],['pointerup'],['click']]){
  const g=game(allowed)
  g.fire('pointerdown');assert.equal(g.Sound.ctx.state,'suspended')
  for(const type of tap.slice(1))g.fire(type)
  assert.equal(g.Sound.ctx.state,'running',allowed[0])
  assert.deepEqual(g.alarms,['alarm'])
 }
})

test('A mouse starts sound on the way down and is left alone after that',()=>{
 const g=game(['pointerdown'])
 for(const type of tap)g.fire(type)
 assert.equal(g.Sound.starts,1)
})

test('A tap brings sound back after iOS interrupts it',()=>{
 const g=game(['touchend'])
 for(const type of tap)g.fire(type)
 g.Sound.ctx.state='interrupted'
 for(const type of tap)g.fire(type)
 assert.equal(g.Sound.ctx.state,'running')
})

test('Sound asks for media playback before opening the audio context',()=>{
 const audioSession={type:'auto'};let seen
 class AudioContext{constructor(){seen=audioSession.type;throw Error('stop here')}}
 const window={AudioContext,navigator:{audioSession}}
 runInNewContext(read('audio.js'),{window,document:{addEventListener(){}},console})
 window.Sound.start()
 assert.equal(seen,'playback')
})
