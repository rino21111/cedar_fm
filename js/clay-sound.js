// The motor coasts with the wheel. Only clay moving under a hand makes friction.
window.ClaySound=(()=>{
 'use strict'
 let grain
 function texture(ctx){
  if(grain)return grain
  grain=ctx.createBuffer(1,98304,24000)
  const a=grain.getChannelData(0)
  // Finger ridges catch and release in little clusters. Keep this in the
  // sample so there is no chatter from retriggering at the frame rate.
  let rough=0
  for(let i=0;i<a.length;i++){
   rough=.995*rough+.005*(Math.random()-.5)
   a[i]=(Math.random()*2-1)*Math.max(.1,Math.min(1,.58+rough*12))
  }
  return grain
 }
 function spin(ctx,out){
  const nodes=[]
  const add=node=>(nodes.push(node),node)
  const src=add(ctx.createBufferSource()),drive=add(ctx.createOscillator())
  src.buffer=texture(ctx)
  src.loop=true
  function gain(input){
   const g=add(ctx.createGain())
   g.gain.value=0
   input.connect(g)
   g.connect(out)
   return g.gain
  }
  function band(q){
   const filter=add(ctx.createBiquadFilter())
   filter.type='bandpass'
   filter.Q.value=q
   src.connect(filter)
   return {hz:filter.frequency,level:gain(filter)}
  }
  const motor=gain(drive),bearing=band(1.5),slip=band(2.2),drag=band(4.5)
  // Start at idle instead of sweeping down from the oscillator's default A4.
  drive.frequency.value=57
  src.start()
  drive.start()
  function update(v,p,water,wobble,phase){
   const now=ctx.currentTime
   const beat=Math.cos(phase),load=beat*wobble
   const dry=Math.max(0,1-water*2.1)
   const touch=p*Math.sqrt(v)*(1+.39*load+.06*beat)
   // The same high shoulder brushes the palm a little harder on each turn.
   const wet=1-dry
   src.playbackRate.setTargetAtTime(.75+.46*v,now,.055)
   // Only the pedal moves the motor pitch. A high spot changes the
   // pressure of the slip against the hand, even at a steady speed.
   drive.frequency.setTargetAtTime(57+69*v,now,.055)
   motor.setTargetAtTime(.009*v*(1+.12*load),now,.047)
   bearing.hz.setTargetAtTime(113+143*v,now,.042)
   bearing.level.setTargetAtTime(.127*v*(1+.23*load),now,.044)
   // Slippery clay has a soft, lower register. The rasp narrows and
   // climbs in pitch as the film of water between skin and clay runs out.
   slip.hz.setTargetAtTime(244+198*v+77*water+35*load,now,.027)
   slip.level.setTargetAtTime(touch*(.26+.13*wet),now,.022)
   drag.hz.setTargetAtTime(790+300*v+dry*(560+240*p)+load*72,now,.018)
   drag.level.setTargetAtTime(touch*(.044+.19*dry*dry),now,.015)
  }
  function stop(){
   const now=ctx.currentTime
   for(const param of [motor,bearing.level,slip.level,drag.level])param.setTargetAtTime(0,now,.014)
   src.onended=()=>nodes.forEach(n=>n.disconnect())
   for(const n of [src,drive])n.stop(now+.09)
  }
  return {update,stop}
 }
 function start(s){
  let wheel,closed=false,wasMoving=false
  function update(speed,pressure,water,wobble,phase){
   const sound=window.Sound,ctx=sound?.ctx
   // Reuse the room's effects channel and the game's audio unlock.
   if(closed||!sound?.effectsBus||ctx?.state!=='running')return
   const moving=speed>=.005
   if(!moving&&!wasMoving)return
   if(!wheel){
    if(document.hidden||s.muted||!s.fx||!s.volume)return
    wheel=spin(ctx,sound.effectsBus)
   }
   wasMoving=moving
   wheel.update(moving?speed:0,pressure,water,wobble,phase)
  }
  function destroy(){closed=true;wheel?.stop();wheel=null}
  return {update,destroy}
 }
 return {start}
})()
