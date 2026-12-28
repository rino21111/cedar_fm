// Runs in the guest frame. The parent keeps the suspended frame alive for
// an exact return to a fight. For a fresh page use Bannerfolk's own reset
// picture and March checkpoints, without serializing the simulation.
window.CedarFolkState=function CedarFolkState(connection){
 'use strict'
 const {saved,send}=connection
 const F=window.FO,w=F.world,march=F.march
 const figures=['babydragon','hydra','minotaur','wizard','valkyrie']
 const earned=new Set(Array.isArray(saved?.figures)?saved.figures.filter(id=>figures.includes(id)):[])
 let won=!!saved?.won,editor,last='',table='',waiting,paused=false,tooLarge=false
 const allowedSizes=[1400,2100,2800,4200]
 const inch=n=>Math.max(0,Math.min(1,Math.round(n*1000)/1000))

 // Draw a representative handful of soldiers from each side. Keep even
 // a lone survivor visible opposite an army of thousands.
 function miniature(){
  const teams=F.teams.map(()=>[]),pieces=[]
  for(const u of w.units)if(u.alive)teams[u.team]?.push(u)
  const count=teams.filter(t=>t.length).length
  const n=Math.floor(32/Math.max(count,1))
  teams.forEach((units,team)=>{
   for(let i=0;i<Math.min(n,units.length);i++){
    const u=units.length<=n?units[i]:units[Math.floor((i+.5)*units.length/n)]
    pieces.push([inch(u.x/F.W),inch(u.y/F.H),team])
   }
  })
  const board={pieces,won,figures:[...earned],special:[...earned].at(-1)||''}
  const key=JSON.stringify(board)
  if(table!==key){send('board',board);table=key}
 }
 function remember(unit){
  const def=unit.def
  const id=def.tree?.base==='hydraling'?'hydra':def.tree?.base||def.formOf||def.id
  if(figures.includes(id))earned.add(id)
 }

 // Both the terrain tiles and a generated map's biome map are byte arrays.
 // Convert those to plain lists before crossing the storage boundary.
 function deployment(){
  const board=w.mode!=='edit'&&w.snap?w.snap:w.snapshot()
  const field={width:F.W,height:F.H,mode:w.fightMode,board}
  // Vast fields support 20,000 pieces. Write each name once instead
  // of truncating an army to fit a save. Never edit the live reset data.
  if(board.units.length>=1000){
   const ids=new Map()
   const units=board.units.map(([id,...piece])=>{
    if(!ids.has(id))ids.set(id,ids.size)
    return [ids.get(id),...piece]
   })
   field.roster=[...ids.keys()]
   field.board={...board,units}
  }
  return JSON.parse(JSON.stringify(field,(key,value)=>value instanceof Uint8Array?Array.from(value):value))
 }
 function restore(field){
  if(!field)return false
  const {width,height,mode,board}=field,index=allowedSizes.indexOf(width)
  if(index<0||height!==width*880/1400||board?.tiles?.length!==width*height/F.TILE**2||
    !Array.isArray(board.units)||!Array.isArray(board.props))return false
  F.clearField()
  F.FIELD=[width,height]
  F.MAX_UNITS=[2500,5000,10000,20000][index]
  w.resize(width,height)
  F.setMode(mode)
  for(const ground of [board.ground,board.ground?.original]){
   if(Array.isArray(ground?.at))ground.at=Uint8Array.from(ground.at)
  }
  const units=field.roster?board.units.map(([i,...piece])=>[field.roster[i],...piece]):board.units
  w.restore({...board,units,tiles:Uint8Array.from(board.tiles)})
  w.rebuildGrid()
  if(index){
   const name=document.querySelector('#sizeBtn b'),detail=document.querySelector('#sizeBtn span')
   const names=['Normal','Big','Huge','Vast']
   if(name)name.textContent='Field: '+names[index]
   if(detail)detail.textContent=w.TC+' × '+w.TR+handWords(' tiles. Tap for ')+(names[index+1]?'a bigger field':'the usual size')
  }
  return true
 }
 function save(){
  if(paused)return
  clearTimeout(waiting)
  miniature()
  if(!march?.active)editor=deployment()
  const state={v:1,editor,march:!!march?.active&&march.phase!=='defeat',won,figures:[...earned]}
  const json=JSON.stringify(state)
  if(json===last)return
  if(json.length>4000000){
   if(!tooLarge)F.toast?.('Large field kept at the table for this visit only.')
   tooLarge=true
   return
  }
  tooLarge=false
  send('snapshot',state)
  last=json
 }
 function pending(){
  clearTimeout(waiting)
  if(!paused)waiting=setTimeout(save,400)
 }

 // March temporarily uses the same world. Retain the editor picture before
 // the campaign writes to it, including a deliberately cleared field.
 document.getElementById('marchBtn')?.addEventListener('click',()=>{
  if(!march.active)editor=deployment()
 },true)
 F.on('start',()=>{
  for(const u of w.units)remember(u)
  pending()
 })
 F.on('end',result=>{
  if(march?.active&&result.kind==='win'&&result.winnerTeam===1)won=true
  for(const u of w.units)remember(u)
  pending()
 })
 for(const action of ['reset','scenario'])F.on(action,pending)
 for(const action of ['keyup','click','pointerup','pointercancel'])addEventListener(action,pending,true)
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&!paused)save()})

 let opened=false
 if(saved?.v===1){
  try{opened=restore(saved.editor)}catch{opened=false}
  if(!opened)F.toast?.('Could not resume that field. Setting out The Crossing.')
 }
 if(!opened&&!march?.active){
  const crossing=F.scenarios?.find(s=>s.id==='crossing')
  if(crossing)F.loadScenario(crossing)
 }
 F.syncUI();F.fitView()
 editor=deployment()
 if(opened&&saved.march&&march){
  march.enter()
  // A locked field is replayed from Bannerfolk's own seed. Wait until
  // the player is actually at the table before beginning that rematch.
  if(march.phase==='fight')document.getElementById('marchFight')?.click()
 }
 save()
 return {
  save,
  pause(){save();paused=true},
  resume(){paused=false}
 }
}
