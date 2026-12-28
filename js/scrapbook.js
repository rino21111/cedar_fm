/* Personal pages reference the darkroom, cassettes and record shelf.
   No picture, label or audio is copied into the journal's save. */
window.Scrapbook=(()=>{
 'use strict'
 const minute=time=>{
  const match=/^(\d{1,2}):(\d{2})$/.exec(time)
  if(match&&+match[1]<24&&+match[2]<60)return 60*match[1]+Number(match[2])
 }
 let active=null
 // A single preview, independent of the transport controls. Turning the
 // page cancels a pending decode as well as an already audible recording.
 function play(s,read,onend){
  active?.stop()
  const take={stop}
  active=take
  let ctx,node,gain
  function finish(reason){
   if(active!==take)return
   active=null
   onend?.(reason)
  }
  function stop(){
   if(active!==take)return
   active=null
   if(!node)return
   const t=ctx.currentTime
   gain.gain.cancelScheduledValues(t)
   gain.gain.setTargetAtTime(0,t,.006)
   node.stop(t+.039)
  }
  async function start(){
   if(Tape.status().recording)return 'Finish recording before playing a clip.'
   if(s.muted||s.volume===0||s.music===0)return 'Turn up the sound in Settings to listen.'
   Sound.start()
   ctx=Sound.ctx
   if(!ctx||!Sound.playbackBus)return 'Audio isn’t available in this browser.'
   if(ctx.state==='suspended')await ctx.resume()
   if(active!==take)return
   const buffer=await read(ctx)
   if(active!==take)return
   if(!buffer)return 'I can’t play this recording.'
   if(Tape.status().playing)Tape.silence()
   node=ctx.createBufferSource()
   gain=ctx.createGain()
   node.buffer=buffer
   node.connect(gain)
   gain.connect(Sound.playbackBus)
   const t=ctx.currentTime,fade=Math.min(.024,buffer.duration*.2)
   gain.gain.setValueAtTime(0,t)
   gain.gain.linearRampToValueAtTime(.95*s.music,t+fade)
   gain.gain.setTargetAtTime(0,t+buffer.duration-2*fade,fade/2)
   node.onended=()=>{
    node.disconnect();gain.disconnect()
    finish()
   }
   node.start(t)
   take.audible=true
  }
  start().then(reason=>{if(reason)finish(reason)},()=>finish('I can’t play this recording.'))
  return stop
 }
 // Print the same jacket that sits beside the turntable, even after the
 // original photograph has been recycled. Repaint when the photo decodes.
 function jacket(g,id){
  const {width:w,height:h}=g.canvas,size=Math.min(w,h)
  Records.onPrint(id,cover=>{
   g.clearRect(0,0,w,h)
   g.drawImage(cover,(w-size)/2,(h-size)/2,size,size)
  })
 }
 // Use the actual recorder shell, with the cassette's own handwritten label.
 let shell
 function cassette(g,{t,face,color,still},s){
  const deck=still?.(s)
  if(!deck&&!shell){
   shell=new Image()
   const svg=face.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="430" height="262" ')
   shell.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
  }
  function draw(){
   const {width:w,height:h}=g.canvas,scale=Math.min(w/430,h/262)
   g.save()
   g.translate((w-430*scale)/2,(h-262*scale)/2)
   g.scale(scale,scale)
   g.imageSmoothingEnabled=true
   g.drawImage(deck||shell,0,0,430,262)
   g.fillStyle='#372c22';g.fillRect(36,36,37,30)
   g.fillStyle=color;g.fillRect(37,37,35,28)
   g.textAlign='center';g.fillStyle='#30281e';g.font='bold 20px Cedar,monospace'
   g.fillText(t.slot!=null?'★':'0'+(t.id+1),54,58)
   g.font='italic 23px Georgia,serif'
   g.fillText(t.name||'Cedar FM',227,58,290)
   g.font='bold 14px Cedar,monospace'
   g.fillStyle='#68482f'
   g.fillText(t.field?.stamp||'CEDAR FM',215,186,358)
   g.restore()
  }
  if(deck||shell.naturalWidth)draw()
  else shell.addEventListener('load',draw,{once:true})
 }
 function entries(s){
  const result=[]
  for(const frame of s.discover.frames?.length?CedarFilm.prints(s):[]){
   if(!frame.url.startsWith('data:image/'))continue
   const details=[frame.lens&&frame.lens+' mm',frame.edition,frame.self&&'Self-timer']
   result.push({id:'print-'+frame.id,kind:'Darkroom print',title:frame.caption?.trim()||CedarFilm.roomName(frame),
    src:frame.url,room:frame.room,day:frame.day,minute:minute(frame.time),note:details.filter(Boolean).join(' · ')})
  }
  for(const item of Tape.shelf()){
   const {t,room}=item
   const [place,day,time,weather]=String(t.field?.stamp||'').split(' · ')
   const details=[t.slot!=null?'Tape case':'Tape '+(t.id+1),!room&&place,weather,t.temporary&&'This visit only']
   result.push({id:'tape-'+t.id,title:t.name||details[0],kind:t.whole===false?'Sample':t.field?'Field recording':'Mix tape',
    room,day:/^Day \d+$/.test(day)?Number(day.slice(4)):undefined,minute:minute(time),duration:t.duration,
    note:details.filter(Boolean).join(' · '),paint:g=>cassette(g,item,s),
    // decodeAudioData takes ownership of its input. Leave the tape intact.
    play:end=>play(s,async ctx=>ctx.decodeAudioData(t.wave?t.wave.slice(0):(await CedarSampler.read(t.id)).wave),end)})
  }
  for(const side of Pressing.list()){
   result.push({id:'sleeve-'+side.id,title:side.title,kind:'Handmade record',
    room:side.room||'carriage',day:side.day,minute:side.minute,duration:side.duration,
    note:side.note||Records.albums[side.id]?.description,paint:g=>jacket(g,side.id),
    play:end=>play(s,()=>Pressing.ensure(side.id),end)})
  }
  return result
 }
 function watch(refresh){
  const tapes=Tape.onChange(refresh),shelf=Pressing.onChange(refresh)
  return ()=>{tapes();shelf();active?.stop()}
 }
 return {entries,watch,get listening(){return !!active?.audible}}
})()
