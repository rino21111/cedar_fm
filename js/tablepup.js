/* Crokinole uses one pixel per board unit. Prepare the pup on that grid
   once, then place whole cels with the rail and discs as the anchors. */
window.TablePup=(()=>{
 'use strict'
 const atlas=new Image()
 atlas.src=asset('pup-fetch.png')
 const {sin,cos,round,hypot}=Math
 const clamp=v=>Math.max(0,Math.min(1,v))
 const smooth=v=>{const q=clamp(v);return q*q*(3-2*q)}
 const frames=new Map()
 function cut(area,w,h,outline,light){
  const c=document.createElement('canvas')
  c.width=area[2];c.height=area[3]
  const g=c.getContext('2d')
  g.clip(new Path2D(outline))
  g.drawImage(atlas,-area[0],-area[1])
  const tile=SceneRaster.prepare(c,w,h,[0,0,c.width,c.height],true)
  const ctx=tile.getContext('2d')
  // Keep warm clusters of curls, dark contours and catchlights. Sample
  // once so the highlights never crawl as the player moves a disc.
  let frame
  try{frame=ctx.getImageData(0,0,w,h)}catch(e){if(e.name==='SecurityError')return tile;throw e}
  const d=frame.data,src=d.slice(),night=light==='lamplight'
  for(let i=0;i<d.length;i+=4){
   if(src[i+3]<100){d[i+3]=0;continue}
   d[i+3]=255
   const edge=[-4,4,-4*w,4*w].some(n=>!(src[i+n+3]>90))
   const k=edge?.58:night?.91:light==='cloud'?.95:1
   for(let j=i;j<i+3;j++){
    const v=src[j]
    d[j]=round(((v-92)*1.16+92)*k/13)*13+(j===i+2?9:2)
   }
  }
  ctx.putImageData(frame,0,0)
  return tile
 }
 function prepare(light){
  if(frames.has(light))return frames.get(light)
  const head='M0 0H208V128H149L140 140L108 166H101L69 143L59 127H0Z'
  const watch=cut([86,644,208,168],76,62,head,light)
  const happy=cut([673,645,208,168],76,62,head,light)
  const tilt=cut([373,644,208,168],76,62,'M0 0H208V112H155L147 141L126 163L120 161L80 138H0Z',light)
  const paw=cut([135,210,60,57],21,20,'M4 28Q5 9 21 5L35 2L43 4L52 11L56 22V35L51 46L40 54H20L11 47Z',light)
  const leg=foreleg(light)
  const blink=document.createElement('canvas')
  blink.width=76;blink.height=62
  const g=blink.getContext('2d')
  g.drawImage(watch,0,0)
  // Replace only the eyelids. The muzzle, kerchief and ears stay still.
  const shut=cut([976,644,208,168],76,62,head,light)
  for(const x of [25,42])g.drawImage(shut,x,21,11,10,x,21,11,10)
  const set={watch,happy,tilt,blink,paw,leg}
  frames.set(light,set)
  return set
 }
 // A continuous strip of curls. Reveal more of it as the paw reaches
 // forward, keeping both the fur and the toes the same size.
 function foreleg(light){
  const strip=document.createElement('canvas')
  strip.width=16;strip.height=96
  const g=strip.getContext('2d')
  const colors=['#390e11','#6a2014','#923116','#b5481a','#d76427','#f08740','#ffa65a']
  for(let y=0;y<strip.height;y++){
   const inset=[5,3,2,1,1][y]??0
   const wave=round(sin(y*1.3)*.72)
   for(let x=inset;x<16-inset;x++){
    const edge=Math.min(x,15-x)-inset
    const tuft=(x+wave+Math.floor(y/5)*2)%5
    const curl=(y+(tuft===2?1:0))%5
    const shade=5.4-Math.abs(x-5)*.43+(curl===1?.9:curl===4?-1:0)
    g.fillStyle=colors[edge===0?0:Math.min(6,edge+1,Math.max(1,round(shade)))]
    g.fillRect(x,y,1,1)
   }
  }
  g.fillStyle=light==='lamplight'?'#320b2336':light==='cloud'?'#26162a22':'#47121b0c'
  g.globalCompositeOperation='source-atop'
  g.fillRect(0,0,16,strip.height)
  return strip
 }
 function shadow(c,x,y,w,h,alpha){
  c.save();c.translate(round(x),round(y));c.scale(w,h)
  const fill=c.createRadialGradient(0,0,0,0,0,1)
  fill.addColorStop(0,'#240f18');fill.addColorStop(.5,'#240f18b0');fill.addColorStop(1,'#240f1800')
  c.globalAlpha=alpha;c.fillStyle=fill;c.fillRect(-1,-1,2,2);c.restore()
 }
 // The two paws step separately around the circular rim. A shot starts
 // with the toes behind the blue disc, even on a sideways biscuit miss.
 function draw(c,{light,phase,t,plan,age,after,tracking,motion,treat,interrupted}){
  if(!atlas.naturalWidth)return
  const cel=prepare(light)
  const eating=treat!==null, u=treat||0
  const release=interrupted&&eating?1-smooth(u/.28):0
  if(release){plan=interrupted.plan;age=interrupted.age}
  const firing=plan&&after!==null
  const bearing=plan?Math.atan2(plan.x,-plan.y):0
  const side=plan&&Math.abs(bearing)>.12?Math.sign(bearing):plan&&sin(plan.angle)>0?-1:1
  const step=delay=>!plan?0:!motion?Number(age>=0&&(!firing||after<120)):
   firing?1-smooth((after-205-delay)/280):smooth((age-60-delay)/378)*(release||1)
  const stride=step(48),turn=(bearing-side*.113)*stride
  const reach=!plan?0:!motion?Number(age>=330&&(!firing||after<120)):
   firing?1-smooth((after-74)/225):smooth((age-560)/279)*(release||1)
  const wind=plan&&!firing&&motion?smooth((age-815)/60)*(1-smooth((age-875)/72)):0
  const push=!plan?0:!motion?1:firing?1+1.25*smooth(after/80):smooth((age-875)/72)
  const bite=eating&&motion?sin(Math.PI*smooth((u-.27)/.2))*4+sin(Math.PI*smooth((u-.48)/.15))*2:0
  const nod=motion?round(bite+reach*3+cos(t*2.9)*.65):0
  const lean=motion?round(4*tracking+reach*side*2):0
  const cx=round(181*sin(turn)),cy=round(-181*cos(turn))
  const hx=cx+lean,hy=cy-37+nod
  const blink=motion&&(t%5.7>5.56||t%5.7>2.1&&t%5.7<2.21)
  const face=eating?(u>.54?'happy':u>.32?'blink':'watch'):(!plan||firing&&after>340)&&phase==='happy'?'happy':
   phase==='tilt'&&!plan?'tilt':blink&&!reach?'blink':'watch'
  const feet=[]
  c.save();c.imageSmoothingEnabled=false
  shadow(c,cx+3,cy+8,43,19,.68)
  for(const sign of [-1,1]){
   const active=sign===side
   const pace=step(active?0:100),a=(bearing-side*.113)*pace+sign*.112
   const hop=motion?sin(Math.PI*pace)*4:0
   let x=161*sin(a),y=-161*cos(a)-hop
   if(active&&reach){
    const back=24+wind*3-9*push
    x+=(plan.x-sin(plan.angle)*back-x)*reach
    y+=(plan.y-cos(plan.angle)*back-y)*reach
   }
   x=round(x);y=round(y)
   shadow(c,x+1,y+6,13,6,hop?.42:.88)
   const shoulder=cx+sign*15
   const dx=x-shoulder,dy=y-(cy-3)
   // The forearm disappears up behind the head instead of stretching.
   c.save();c.translate(x,y);c.rotate(-Math.atan2(dx,dy))
   c.scale(-sign,1)
   const length=round(hypot(dx,dy))+6
   c.drawImage(cel.leg,0,0,16,length,-8,-length,16,length)
   c.restore()
   feet.push({sign,x,y})
  }
  // Occlude the chest behind the actual curved rail. Only paws cross it.
  c.save();c.beginPath();c.rect(-170,-236,340,236);c.moveTo(163,0);c.arc(0,0,163,0,Math.PI*2)
  c.clip('evenodd')
  c.translate(hx,hy)
  if(face==='tilt'&&tracking<0)c.scale(-1,1)
  c.drawImage(cel[face],-38,0)
  c.restore()
  for(const {sign,x,y} of feet){
   c.save();c.translate(x,y);c.scale(-sign,1)
   c.drawImage(cel.paw,-10,-10)
   c.restore()
  }
  if(eating&&motion&&u>.39&&u<.79){
   const v=(u-.39)/.4
   c.globalAlpha=1-smooth((v-.48)/.52)
   for(let i=0;i<7;i++){
    c.fillStyle=i%2?'#ffe99c':'#ef9230'
    c.fillRect(round(hx+(i-3)*(2+v*4)),round(hy+39+20*v*v-(i%3+1)*4*sin(Math.PI*v)),i%2+1,1)
   }
  }
  c.restore()
  return {x:hx,y:hy+36}
 }

 // Biscuit baked at table scale, including the toasted edge and dimples.
 function biscuit(g){
  const rows=[
   '....xxx...................xxx....',
   '..xxwwpxx...............xxpwwxx..',
   '.xwpppppyx.............xypppppwx.',
   '.xwpyyyypxxxxxxxxxxxxxxxpyyyypwx.',
   'xwpyycyyyppppwwwwwwwppppyyycyypyx',
   'xpcyyoyyyyyyyyyyyyyyyyyyyyyoyyypx',
   'xpyycyyycyycoyycoyycoyycyyycyyypx',
   '.xyyyyyyyyyypyyypyyypyyyyyyyyyyx.',
   '..xcyyyyyyyyyyyyyyyyyyyyyyyyycx..',
   '.xpyycyycyycoyycoyycoyycyycyyypx.',
   'xpyyoyyyyyyypyyypyyypyyyyyyoyyypx',
   'xpyyyyyyycccccccccccccccyyyyyycyx',
   'xycyyycocoooooooooooooooccyyyycxx',
   '.xcccccoxxxxxxxxxxxxxxxxxcccccox.',
   '.xooooxx.................xxoooox.',
   '..xxxxx...................xxxxx..'
  ]
  const colors={x:'#401619',o:'#a34418',c:'#db6d1a',y:'#ffac37',p:'#ffda72',w:'#fff2b1'}
  const tile=document.createElement('canvas')
  tile.width=33;tile.height=16
  const pen=tile.getContext('2d')
  rows.forEach((row,j)=>[...row].forEach((key,i)=>{
   if(colors[key]){pen.fillStyle=colors[key];pen.fillRect(i,j,1,1)}
  }))
  g.save();g.translate(24,23);g.rotate(-.37)
  g.imageSmoothingEnabled=false
  g.drawImage(tile,-16,-8)
  g.restore()
 }
 return {draw,biscuit}
})()
