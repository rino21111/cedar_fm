/* Printing paper. Film is stored as a positive scan. Invert its transmission
   before counting light on the easel. The latent image stays separate from
   the bath, so no amount of tray rocking can move a dodge mark. */
window.PhotoPaper=(()=>{
 'use strict'
 const W=768,H=512,C=24,R=16,N=C*R
 const {abs,min,max,round,exp,floor,ceil}=Math
 const limit=(n,a=0,b=1)=>min(b,max(a,n))
 const seconds=n=>round(80*2**(n/3))/10
 const radii=[38,82,145]
 const rate=temp=>2**((temp-20)/8)
 const fresh=()=>({version:2,stage:'setup',stock:0,time:0,grade:0,temp:20,size:1,x:384,
  elapsed:0,dodge:0,burn:0,path:[],test:false})
 const dose=()=>new Float32Array(W*H/4)
 // Shadow of a round card (negative radius) or an aperture (positive).
 // Integrate the sweep along the arc, not the number of pointer events.
 function move(map,dt,r,a,b,x,y){
  const radius=abs(r)*.5,n=max(1,ceil(Math.hypot(x-a,y-b)*10/abs(r)))
  const scale=1/(radius*radius),light=(r<0?-.975:1)*dt/n
  for(let t=0;t<n;t++){
   const f=(t+.5)/n,cx=(a+(x-a)*f)*.5,cy=(b+(y-b)*f)*.5
   const x0=max(0,floor(cx-radius)),x1=min(W/2,ceil(cx+radius))
   const y0=max(0,floor(cy-radius)),y1=min(H/2,ceil(cy+radius))
   for(let j=y0;j<y1;j++){
    const yy=(j+.5-cy)**2
    for(let i=x0;i<x1;i++){
     const k=(1-((i+.5-cx)**2+yy)*scale)*3.1
     if(k<=0)continue
     map[j*W/2+i]+=light*(k>=1?1:k*k*(3-2*k))
    }
   }
  }
 }
 // The trajectory is the single source of truth for both a new dip and
 // a resumed sheet. Rasterize once when the paper reaches developer.
 function pass(sheet,dt,r,a,b,x,y){
  const last=sheet.path.at(-1)
  if(last&&r===last[1]&&a===x&&b===y&&last[2]===x&&last[3]===y&&last[4]===x&&last[5]===y)last[0]+=dt
  else sheet.path.push([dt,r,a,b,x,y])
  if(r<0)sheet.dodge+=dt
  else sheet.burn+=dt
 }
 function replay(s){
  const map=dose()
  for(const p of s.path)move(map,...p)
  return map
 }
 const grades=[1,.76,1.34]
 // The slope of the characteristic curve depends on the contrast filter.
 // Finite base density and flare give the paper a toe and a shoulder.
 function coat(src,s,map,strip,stock){
  const out=new Uint8ClampedArray(src.length),power=grades[s.grade]*(s.stock===2?1.12:s.stock===1?.94:1)
  // Printing through a dense fast negative takes longer. Paper speed and
  // the harder filter change the exposure, even for the same middle gray.
  const transmission=stock==='Silver 1600'?.72:stock==='Daylight 100'?1.28:1
  const base=transmission*[1.12,.73,1.38][s.stock]*[1,.96,.76][s.grade]
  const light=seconds(s.time)/8
  const curve=Float64Array.from({length:256},(_,i)=>base*((258-i)/(i+3))**power)
  const values=strip?.map(t=>seconds(t)/8)
  for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i+=4){
   const col=floor(x*5/W)
   // Illumination falls off towards the corners of the enlarging lens.
   // Each wedge sees the same part of that field as the finished print.
   const u=strip?s.x-77+x-ceil(col*W/5):x,j=i+4*(u-x)
   const illumination=1/(1+.085*(((u-384)/384)**2+((y-256)/256)**2))**2
   const k=illumination*(strip?values[col]:max(.001,light+map[(y>>1)*(W/2)+(x>>1)]/8))
   const l=round(src[j]*.29+src[j+1]*.59+src[j+2]*.12)
   if(!s.stock){
    out[i]=3+251/(1+k*curve[src[j]])
    out[i+1]=3+250/(1+k*curve[src[j+1]])
    out[i+2]=4+247/(1+k*curve[src[j+2]])
   }else if(s.stock===1){
    const v=1/(1+k*curve[l])
    out[i]=10+245*v
    out[i+1]=6+236*v*v*.12+211*v
    out[i+2]=6+211*v*v*.24+171*v
   }else{
    const v=1/(1+k*curve[l])
    out[i]=3+244*v
    out[i+1]=4+245*v
    out[i+2]=6+245*v
   }
   out[i+3]=255
  }
  return out
 }
 const cells=(v=0)=>Array(N).fill(v)
 function bath(){
  return {age:0,tilt:0,flow:0,front:0,travel:0,rock:0,fix:0,stop:0,active:cells(1),dev:cells()}
 }
 // Small finite pools of developer over the emulsion. Dark areas consume
 // fresh developer more rapidly. A moving front replaces exhausted solution.
 function demand(coat){
  const load=cells()
  for(let y=0,i=0;y<H;y+=4,i+=W*16){
   for(let x=0;x<W;x+=4)load[(y>>5)*C+(x>>5)]+=(255-coat[i+4*x+1])/(255*64)
  }
  return load
 }
 function rock(b,aim,dt){
  const step=(aim-b.tilt)*(1-exp(-8*dt))
  b.tilt+=step
  b.flow=b.flow*exp(-3.4*dt)+step*.92
  b.front+=(b.tilt-b.front)*(1-exp(-3.1*dt))
  b.travel=min(1,b.travel*exp(-1.28*dt)+abs(step)*.41)
 }
 function bathe(b,dt,aim,stage,temp,load){
  rock(b,aim,dt)
  if(stage==='fixer'){
   b.fix=min(1,b.fix+dt*(.2+.18*b.travel))
   return
  }
  // Acid arrests the last developer carried on the wet paper.
  let speed=rate(temp)
  if(stage==='stop'){
   b.stop=min(1,b.stop+dt*(.8+.46*b.travel))
   speed*=.48*(1-b.stop)**3
  }else{
   b.age+=dt
   b.rock+=dt*b.travel
  }
  const q=dt*speed,wall=abs(b.tilt),crest=b.front*1.15
  for(let i=0;i<N;i++){
   const x=((i%C)+.5)/C*2-1,y=(floor(i/C)+.5)/R*2-1
   const wave=max(0,1-abs(x-crest)*.9)
   const pool=limit(1+.68*x*b.tilt-.12*wall,.18,1.2)
   const use=(.26+.49*load[i])*(1+.11*y*y)
   const renewal=.046+.068*(x*x+y*y)+(.23+abs(b.flow)*4.4+1.15*b.travel)*(.2+.8*wave)*min(1,b.travel*3.2)
   const a=b.active[i]
   b.active[i]=limit(a+dt*renewal*(1-a)-q*use*a)
   b.dev[i]+=q*pool*(.092+1.048*a)
  }
 }
 // Develop to completion. Dense areas appear first. Brief extra time is
 // benign. Extended development gradually fogs even unexposed paper.
 function blacks(t,tone){
  const d=limit((t-.62)/4.95)
  const k=1-(1-d)**(1.44+1.7*(1-tone/255))
  return 253-(253-tone)*k
 }
 const yieldAt=Float32Array.from({length:256},(_,k)=>blacks(k/40,128))
 function row(field,y,a){
  const v=(y+.5)/32-.5,i=floor(v),t=v-i
  const left=max(0,i)*C,right=min(R-1,i+1)*C
  for(let j=0;j<C;j++)a[j]=field[left+j]*(1-t)+field[right+j]*t
 }
 function emerge(coated,out,b,temp){
  const haze=1-b.fix,veil=limit((b.age*rate(temp)-18)/35,0,.54)
  const line=new Float32Array(C)
  for(let y=0,i=0;y<H;y++){
   row(b.dev,y,line)
   for(let x=0;x<W;x++,i+=4){
    const u=(x+.5)/32-.5,j=floor(u),f=u-j
    const t=line[max(0,j)]*(1-f)+line[min(C-1,j+1)]*f
    const k=limit((253-yieldAt[min(255,round(t*40))])/125)
    const mix=k+(1-k)*k*(.5-coated[i+1]/255)*.94
    const h=mix*(1-.16*haze)
    const base=253*(1-h)-veil*11
    for(let ch=0;ch<3;ch++)out[i+ch]=base+h*coated[i+ch]*(1-veil)
    out[i+3]=255
   }
  }
 }
 const range=(x,lo,hi)=>Number.isFinite(x)&&x>=lo&&x<=hi
 const integer=(x,lo,hi)=>Number.isInteger(x)&&range(x,lo,hi)
 const stages=['setup','select','expose','burn','developer','stop','fixer','view']
 function read(data){
  if(!data||data.length>200000)return
  try{
   const s=JSON.parse(data)
   if(!s||s.version!==2||!stages.includes(s.stage)||!integer(s.time,-6,6)||!integer(s.temp,16,26)||
      !integer(s.size,0,2)||!integer(s.stock,0,2)||!integer(s.grade,0,2)||!integer(s.x,77,691)||
      !range(s.elapsed,0,180)||!range(s.dodge,0,33)||!range(s.burn,0,33)||typeof s.test!=='boolean'||
      !Array.isArray(s.path)||s.path.length>2400)return
   let duration=0
   for(const p of s.path){
    if(!Array.isArray(p)||p.length!==6||!range(p[0],0,33)||!radii.includes(abs(p[1]))||
      !integer(p[2],0,W-1)||!integer(p[4],0,W-1)||!integer(p[3],0,H-1)||!integer(p[5],0,H-1))return
    duration+=p[0]
   }
   if(duration>65)return
   if(['developer','stop','fixer','view'].includes(s.stage)){
    const b=s.bath
    if(!b||!['age','rock','travel','fix','stop'].every(k=>range(b[k],0,181))||
       !['front','flow','tilt'].every(k=>range(b[k],-2,2)))return
    for(const key of ['dev','active'])if(!Array.isArray(b[key])||b[key].length!==N||!b[key].every(v=>range(v,0,450)))return
   }
   return s
  }catch{}
 }
 return {fresh,rate,seconds,radii,dose,move,pass,replay,coat,demand,bath,bathe,emerge,read}
})()
